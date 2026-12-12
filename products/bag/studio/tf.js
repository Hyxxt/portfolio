import lz4 from 'lz4js';
import bz2 from 'seek-bzip';

const decoder = new TextDecoder('utf-8', { fatal: true });
export const TF_CHUNK_BYTES = 64 * 1024 ** 2;
const MAX_TRANSFORMS = 500_000;
const MAX_EDGES = 512;
const MAX_OFFSET_EXAMPLES = 5;
const MAX_TRANSFORMS_PER_MESSAGE = 8192;

export function unpackChunk(codec, input, size) {
  if (size > TF_CHUNK_BYTES || input.length > TF_CHUNK_BYTES) throw new Error('压缩数据块超过 64 MiB。');
  if (codec === 'bz2') return bz2.decode(input, size);
  if (codec !== 'lz4') throw new Error('不支持此 TF 数据块压缩方式。');
  const output = new Uint8Array(size);
  const data = new DataView(input.buffer, input.byteOffset, input.byteLength);
  if (input.length < 11 || data.getUint32(0, true) !== 0x184d2204 || input[4] >> 6 !== 1 || input[4] & 3) {
    throw new Error('LZ4 帧头无效。');
  }
  const flags = input[4];
  let cursor = 7 + (flags & 8 ? 8 : 0);
  let written = 0;
  while (cursor + 4 <= input.length) {
    const word = data.getUint32(cursor, true);
    cursor += 4;
    if (!word) {
      if (written !== size || cursor + (flags & 4 ? 4 : 0) !== input.length) throw new Error('LZ4 解压长度不符。');
      return output;
    }
    const length = word & 0x7fffffff;
    const stop = cursor + length;
    if (!length || stop + (flags & 16 ? 4 : 0) > input.length) throw new Error('LZ4 数据块被截断。');
    if (word & 0x80000000) {
      if (written + length > size) throw new Error('LZ4 解压越界。');
      output.set(input.subarray(cursor, stop), written);
      written += length;
    } else {
      written = lz4.decompressBlock(input.subarray(cursor, stop), output, 0, length, written);
      if (written > size || !Number.isInteger(written)) throw new Error('LZ4 解压越界。');
    }
    cursor = stop + (flags & 16 ? 4 : 0);
  }
  throw new Error('LZ4 缺少结束记录。');
}

export function isTfType(connection) {
  return /(?:^|\/)tf(?:_static)?$/.test(connection.topic)
    && ['tf2_msgs/TFMessage', 'tf/tfMessage'].includes(connection.type);
}

export function decodeTf(bytes) {
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let at = 0;
  function uint() { const x = data.getUint32(at, true); at += 4; return x; }
  function frame() {
    const size = uint();
    if (size > 1024 || at + size > bytes.length) throw new Error('frame_id 字段无效。');
    const name = decoder.decode(bytes.subarray(at, at + size)).replace(/^\/+/, '');
    at += size;
    return name;
  }
  const count = uint();
  if (count > MAX_TRANSFORMS_PER_MESSAGE || count * 76 + 4 > bytes.length) throw new Error('TFMessage 长度错误。');
  const result = [];
  for (let i = 0; i < count; i++) {
    uint(); // Header.seq
    const sec = uint();
    const nanos = uint();
    const parent = frame();
    const child = frame();
    at += 56; // Translation and quaternion, seven float64 values.
    if (nanos >= 1e9 || at > bytes.length) throw new Error('TF 时间戳或记录长度无效。');
    result.push({ parent, child, stamp: sec * 1000 + nanos / 1e6 });
  }
  if (at !== bytes.length) throw new Error('TF 记录存在未识别字段。');
  return result;
}

const quantile = (values, q) => values.length ? values[Math.floor((values.length - 1) * q)] : null;

export function assessOffsetTrend(samples) {
  if (samples.length < 12) return { kind: 'insufficient' };
  const ordered = [...samples].sort((a, b) => a.recorded - b.recorded);
  if (ordered.at(-1).recorded - ordered[0].recorded < 1000) return { kind: 'insufficient' };
  const windows = Array.from({ length: 3 }, (_, i) => ordered
    .slice(Math.floor(i * ordered.length / 3), Math.floor((i + 1) * ordered.length / 3))
    .map(sample => sample.recorded - sample.stamp).sort((a, b) => a - b));
  const [early, middle, late] = windows.map(values => quantile(values, 0.5));
  const noise = Math.max(...windows.map(values => quantile(values, 0.75) - quantile(values, 0.25)));
  const change = late - early;
  const span = Math.max(...windows.map(values => quantile(values, 0.95))) - Math.min(...windows.map(values => quantile(values, 0.05)));
  let kind = 'undetermined';
  if (middle > early && late > middle && change >= Math.max(30, 2 * noise)) kind = 'rising';
  else if (Math.abs(middle) >= 50 && span <= 10) kind = 'constant';
  return { kind, early, middle, late, change, span };
}

export function createTfScan(connections) {
  const edges = new Map();
  const errors = new Map();
  let skipped = 0;
  let transforms = 0;
  let indexed = 0;
  let messages = 0;
  let capped = false;
  const expected = [...connections.values()].filter(isTfType).length;
  const unrecognized = [...connections.values()].filter(item => /(?:^|\/)tf(?:_static)?$/.test(item.topic) && !isTfType(item)).length;
  function skip(reason, count = 1) {
    skipped += count;
    if (errors.size < 20 || errors.has(reason)) errors.set(reason, (errors.get(reason) || 0) + count);
  }
  function sample(topic, data, recorded) {
    if (capped) return skip('达到 TF 样本或边数量上限。');
    const staticEdge = topic.endsWith('/tf_static') || topic === 'tf_static';
    try {
      const items = decodeTf(data);
      if (transforms + items.length > MAX_TRANSFORMS) { capped = true; return skip('达到 TF 样本或边数量上限。'); }
      const newEdges = new Set(items.filter(item => item.parent && item.child).map(item => JSON.stringify([item.parent, item.child, staticEdge])).filter(id => !edges.has(id)));
      if (edges.size + newEdges.size > MAX_EDGES) { capped = true; return skip('达到 TF 样本或边数量上限。'); }
      messages++;
      for (const { parent, child, stamp } of items) {
        if (!parent || !child) continue;
        const id = JSON.stringify([parent, child, staticEdge]);
        if (!edges.has(id)) edges.set(id, { parent, child, static: staticEdge, count: 0, unstamped: 0, samples: [] });
        const edge = edges.get(id);
        edge.count++;
        transforms++;
        if (!staticEdge && stamp > 0) edge.samples.push({ stamp, recorded });
        else if (!staticEdge) edge.unstamped++;
      }
    } catch { skip('TFMessage 记录格式错误。'); }
  }
  function finish(start, minGap) {
    const rows = [...edges.values()].map(({ samples, ...edge }) => {
      samples.sort((a, b) => a.stamp - b.stamp || a.recorded - b.recorded);
      const intervals = [];
      const offsets = [];
      let negative = 0;
      for (let i = 0; i < samples.length; i++) {
        const offset = samples[i].recorded - samples[i].stamp;
        offsets.push(offset);
        if (offset < 0) negative++;
        if (i && samples[i].stamp > samples[i - 1].stamp) intervals.push(samples[i].stamp - samples[i - 1].stamp);
      }
      intervals.sort((a, b) => a - b);
      offsets.sort((a, b) => a - b);
      const median = quantile(intervals, 0.5);
      const threshold = median === null ? null : Math.max(minGap * 1000, 3 * median);
      const gaps = [];
      let gapCount = 0;
      for (let i = 1; threshold !== null && i < samples.length; i++) {
        const before = samples[i - 1];
        const after = samples[i];
        const ms = after.stamp - before.stamp;
        if (ms <= threshold) continue;
        gapCount++;
        if (gaps.length < 12 || ms > gaps.at(-1).ms) {
          gaps.push({ before: (before.recorded - start) / 1000, after: (after.recorded - start) / 1000, fromStampMs: before.stamp, toStampMs: after.stamp, ms, estimatedMissing: Math.max(0, Math.round(ms / median) - 1) });
          gaps.sort((a, b) => b.ms - a.ms);
          if (gaps.length > 12) gaps.pop();
        }
      }
      return { ...edge, threshold, median, gapCount, gaps, offset: {
        samples: offsets.length, negative, p05: quantile(offsets, 0.05), p50: quantile(offsets, 0.5), p95: quantile(offsets, 0.95),
        trend: edge.static ? null : assessOffsetTrend(samples),
      } };
    }).sort((a, b) => b.gapCount - a.gapCount || a.parent.localeCompare(b.parent) || a.child.localeCompare(b.child));
    return { expected, unrecognized, indexed, messages, transforms, skipped, capped, errors: [...errors].slice(0, MAX_OFFSET_EXAMPLES), edges: rows };
  }
  return { sample, skip, finish, noteIndex: count => { indexed += count; }, get capped() { return capped; } };
}
