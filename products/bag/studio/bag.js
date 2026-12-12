import { createTfScan, isTfType, TF_CHUNK_BYTES, unpackChunk } from './tf.js';

const decoder = new TextDecoder();
const MAGIC = '#ROSBAG V2.0\n';
const MAX_INDEX = 10_000_000;
const MAX_TAIL = 48 * 1024 ** 2;
const view = bytes => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
const fail = message => { throw new Error(message); };

function field(fields, name, size) {
  const bytes = fields.get(name);
  if (!bytes || (size !== undefined && bytes.length !== size)) fail(`索引字段 ${name} 缺失或格式错误。`);
  return bytes;
}
function uint(fields, name) { return view(field(fields, name, 4)).getUint32(0, true); }
function offset(fields, name) {
  const raw = view(field(fields, name, 8)).getBigUint64(0, true);
  if (raw > BigInt(Number.MAX_SAFE_INTEGER)) fail('文件偏移超出支持范围。');
  return Number(raw);
}
function time(data, position = 0) {
  const nanos = data.getUint32(position + 4, true);
  if (nanos >= 1e9) fail('录制时间戳格式错误。');
  return data.getUint32(position, true) * 1000 + nanos / 1e6;
}
function parseHeader(bytes) {
  const fields = new Map();
  const data = view(bytes);
  for (let at = 0; at < bytes.length;) {
    if (at + 4 > bytes.length) fail('记录头被截断。');
    const size = data.getUint32(at, true);
    at += 4;
    if (!size || at + size > bytes.length) fail('记录头长度错误。');
    const raw = bytes.subarray(at, at + size);
    const split = raw.indexOf(61);
    if (split < 1) fail('记录头字段无法解析。');
    fields.set(decoder.decode(raw.subarray(0, split)), raw.subarray(split + 1));
    at += size;
  }
  return fields;
}
function record(bytes, at, dataRequired = true) {
  const data = view(bytes);
  if (at + 4 > bytes.length) fail('索引记录被截断。');
  const length = data.getUint32(at, true);
  const end = at + 4 + length;
  if (length > 1024 ** 2 || end + 4 > bytes.length) fail('记录头无效或被截断。');
  const fields = parseHeader(bytes.subarray(at + 4, end));
  const size = data.getUint32(end, true);
  const next = end + 4 + size;
  if (dataRequired && next > bytes.length) fail('记录内容被截断。');
  return { fields, op: field(fields, 'op', 1)[0], next, size, data: bytes.subarray(end + 4, next) };
}

function quantile(sorted, fraction) {
  return sorted[Math.floor((sorted.length - 1) * fraction)] ?? null;
}
function measurements(row, start, minGap) {
  row.stamps.sort();
  const stamps = row.stamps;
  const first = stamps[0];
  const last = stamps.at(-1);
  const duration = last - first;
  const stride = Math.max(1, Math.ceil(stamps.length / 60000));
  const intervals = [];
  for (let i = 1; i < stamps.length; i += stride) {
    const delta = stamps[i] - stamps[i - 1];
    if (delta > 0) intervals.push(delta);
  }
  intervals.sort((a, b) => a - b);
  const median = quantile(intervals, 0.5);
  const p95 = quantile(intervals, 0.95);
  const threshold = p95 === null ? null : Math.max(minGap * 1000, 3 * p95);
  let gapCount = 0;
  const gaps = [];
  for (let i = 1; threshold !== null && i < stamps.length; i++) {
    const delta = stamps[i] - stamps[i - 1];
    if (delta <= threshold) continue;
    gapCount++;
    if (gaps.length < 12 || delta > gaps.at(-1).ms) {
      gaps.push({ start: (stamps[i - 1] - start) / 1000, end: (stamps[i] - start) / 1000, ms: delta, estimatedMissing: Math.max(0, Math.round(delta / median) - 1) });
      gaps.sort((a, b) => b.ms - a.ms);
      if (gaps.length > 12) gaps.pop();
    }
  }
  return {
    name: row.name, types: [...row.types], count: row.count,
    first: first === undefined ? null : (first - start) / 1000,
    last: last === undefined ? null : (last - start) / 1000,
    hz: duration > 0 ? (stamps.length - 1) * 1000 / duration : null,
    median, p95, threshold, gapCount, gaps,
    sparseTimes: stamps.length > 0 && stamps.length <= 32 ? Array.from(stamps, stamp => (stamp - start) / 1000) : [],
  };
}

export async function analyzeBag(file, { minGap = 0.05, progress = () => {}, maxMessages = MAX_INDEX } = {}) {
  if (!Number.isFinite(minGap) || minGap < 0.01 || minGap > 60) fail('最小关注间隔请填 0.01 至 60 秒。');
  if (!Number.isSafeInteger(maxMessages) || maxMessages < 1 || maxMessages > 20_000_000) fail('详细分析消息上限需在 1 至 2,000 万之间。');
  const io = { readBytes: 0, peakSliceBytes: 0, timestampBytes: 0, maxMessages };
  const read = async (from, to) => {
    const data = new Uint8Array(await file.slice(from, to).arrayBuffer());
    io.readBytes += data.byteLength;
    io.peakSliceBytes = Math.max(io.peakSliceBytes, data.byteLength);
    return data;
  };
  const head = await read(0, Math.min(file.size, 8192));
  if (decoder.decode(head.subarray(0, MAGIC.length)) !== MAGIC) fail('文件格式不受支持。请选择已建立索引的 ROS1 V2.0 .bag。');
  const begin = record(head, MAGIC.length, false);
  if (begin.op !== 3) fail('找不到 Bag Header。');
  const indexAt = offset(begin.fields, 'index_pos');
  const chunkCount = uint(begin.fields, 'chunk_count');
  if (!indexAt) fail('这份日志没有索引。请在副本上完成 ROS1 reindex 后重试。');
  if (indexAt < begin.next || indexAt > file.size || file.size - indexAt > MAX_TAIL) fail('尾部索引偏移无效或索引区超过 48 MiB。');
  const tail = await read(indexAt, file.size);
  const connections = new Map();
  const chunks = [];
  for (let at = 0; at < tail.length;) {
    const item = record(tail, at);
    at = item.next;
    if (item.op === 7) {
      const id = uint(item.fields, 'conn');
      const topic = decoder.decode(field(item.fields, 'topic'));
      if (connections.has(id) || !topic) fail('话题连接索引存在冲突。');
      connections.set(id, { topic, type: decoder.decode(field(parseHeader(item.data), 'type')) });
    } else if (item.op === 6) {
      if (uint(item.fields, 'ver') !== 1) fail('不支持该 Chunk Info 版本。');
      const count = uint(item.fields, 'count');
      if (item.size !== count * 8) fail('Chunk Info 计数与数据长度不一致。');
      const data = view(item.data);
      const counts = new Map();
      for (let pos = 0; pos < item.size; pos += 8) {
        const conn = data.getUint32(pos, true);
        if (counts.has(conn)) fail('同一数据块的连接索引重复。');
        counts.set(conn, data.getUint32(pos + 4, true));
      }
      chunks.push({
        at: offset(item.fields, 'chunk_pos'), start: time(view(field(item.fields, 'start_time', 8))),
        end: time(view(field(item.fields, 'end_time', 8))), counts,
      });
    }
  }
  if (chunks.length !== chunkCount || connections.size !== uint(begin.fields, 'conn_count')) fail('文件头与尾部索引的计数不一致。');
  chunks.sort((a, b) => a.at - b.at);
  const topics = new Map();
  for (const { topic, type } of connections.values()) {
    if (!topics.has(topic)) topics.set(topic, { name: topic, types: new Set(), count: 0, stamps: new Float64Array(), written: 0 });
    topics.get(topic).types.add(type);
  }
  let count = 0;
  const tf = createTfScan(connections);
  let start = Infinity;
  let end = -Infinity;
  for (const chunk of chunks) {
    if (chunk.at < begin.next || chunk.at >= indexAt || chunk.end < chunk.start) fail('数据块索引越界。');
    for (const [conn, messages] of chunk.counts) {
      const row = topics.get(connections.get(conn)?.topic);
      if (!row) fail('索引引用了未知话题连接。');
      row.count += messages;
      count += messages;
      if (isTfType(connections.get(conn))) tf.noteIndex(messages);
    }
    start = Math.min(start, chunk.start);
    end = Math.max(end, chunk.end);
  }
  const detailed = count <= maxMessages;
  if (detailed) {
    for (const row of topics.values()) row.stamps = new Float64Array(row.count);
    io.timestampBytes = count * Float64Array.BYTES_PER_ELEMENT;
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const boundary = chunks[i + 1]?.at ?? indexAt;
      const prefix = await read(chunk.at, Math.min(boundary, chunk.at + 8192));
      const item = record(prefix, 0, false);
      const indexStart = chunk.at + item.next;
      if (item.op !== 5 || indexStart > boundary) fail(`第 ${i + 1} 个数据块边界有误。`);
      if (boundary - indexStart > MAX_TAIL) fail('单个数据块的索引区超过 48 MiB。');
      const entries = await read(indexStart, boundary);
      const found = new Set();
      const payloadSize = uint(item.fields, 'size');
      const codec = decoder.decode(field(item.fields, 'compression'));
      const payloadAt = indexStart - item.size;
      let tfPayload;
      let tfUnavailable;
      let windowAt = -1;
      let window;
      async function scanPayload(indexOffset, conn, stamp) {
        let message;
        if (codec === 'none') {
          if (item.size !== payloadSize) throw new Error('未压缩数据块的长度不一致。');
          const pos = payloadAt + indexOffset;
          if (window && pos >= windowAt && pos < windowAt + window.length) {
            try { message = record(window, pos - windowAt); } catch { /* Read from the exact record offset below. */ }
          }
          if (!message) {
            windowAt = pos;
            window = await read(pos, Math.min(indexStart, pos + 1024 ** 2));
            message = record(window, 0);
          }
        } else {
          if (tfUnavailable) throw new Error(tfUnavailable);
          if (!tfPayload) {
            try {
              if (item.size > TF_CHUNK_BYTES || payloadSize > TF_CHUNK_BYTES) fail('压缩 TF 数据块超过 64 MiB。');
              tfPayload = unpackChunk(codec, await read(payloadAt, indexStart), payloadSize);
            } catch (error) {
              tfUnavailable = error.message;
              throw error;
            }
          }
          message = record(tfPayload, indexOffset);
        }
        if (message.op !== 2 || uint(message.fields, 'conn') !== conn || time(view(field(message.fields, 'time', 8))) !== stamp) {
          throw new Error('TF 消息位置或时间与索引不一致。');
        }
        tf.sample(connections.get(conn).topic, message.data, stamp);
      }
      for (let at = 0; at < entries.length;) {
        const index = record(entries, at);
        at = index.next;
        if (index.op !== 4 || uint(index.fields, 'ver') !== 1) fail('消息索引记录格式错误。');
        const conn = uint(index.fields, 'conn');
        const messages = uint(index.fields, 'count');
        if (found.has(conn) || chunk.counts.get(conn) !== messages || index.size !== messages * 12) fail('消息索引与数据块的消息计数不一致。');
        found.add(conn);
        const row = topics.get(connections.get(conn).topic);
        const tfConnection = isTfType(connections.get(conn));
        const data = view(index.data);
        for (let pos = 0; pos < index.size; pos += 12) {
          const stamp = time(data, pos);
          const indexOffset = data.getUint32(pos + 8, true);
          if (indexOffset >= payloadSize || stamp < chunk.start || stamp > chunk.end) fail('消息偏移或时间超出数据块范围。');
          row.stamps[row.written++] = stamp;
          if (tfConnection) {
            if (tf.capped || tfUnavailable) tf.skip(tfUnavailable || '达到 TF 样本或边数量上限。');
            else {
              try { await scanPayload(indexOffset, conn, stamp); }
              catch (error) { tf.skip(error.message); }
            }
          }
        }
      }
      if (found.size !== chunk.counts.size) fail('部分话题缺少消息索引。');
      if (i % 20 === 0 || i === chunks.length - 1) progress((i + 1) / chunks.length);
    }
  }
  return {
    name: file.name, bytes: file.size, count, chunks: chunks.length, detailed,
    duration: chunks.length ? (end - start) / 1000 : 0, minGap, io,
    tf: { ...tf.finish(start, minGap), detailed },
    topics: [...topics.values()].sort((a, b) => a.name.localeCompare(b.name)).map(row => measurements(row, start, minGap)),
  };
}
