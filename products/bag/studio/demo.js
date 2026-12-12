const bytes = input => new TextEncoder().encode(input);
function join(items) {
  const result = new Uint8Array(items.reduce((total, item) => total + item.length, 0));
  let at = 0;
  for (const item of items) { result.set(item, at); at += item.length; }
  return result;
}
function uint(value, size = 4) {
  const result = new Uint8Array(size);
  const data = new DataView(result.buffer);
  if (size === 8) data.setBigUint64(0, BigInt(value), true);
  else data.setUint32(0, value, true);
  return result;
}
const clock = ms => join([uint(1_700_000_000 + Math.floor(ms / 1000)), uint((ms % 1000 + 1000) % 1000 * 1e6)]);
function fields(values) {
  return join(Object.entries(values).map(([key, value]) => {
    const pair = join([bytes(`${key}=`), typeof value === 'string' ? bytes(value) : value]);
    return join([uint(pair.length), pair]);
  }));
}
function record(op, values, data) {
  const header = fields({ op: Uint8Array.of(op), ...values });
  return join([uint(header.length), header, uint(data.length), data]);
}

function transform(parent, child, stamp) {
  const rotation = new Uint8Array(56);
  new DataView(rotation.buffer).setFloat64(48, 1, true);
  const string = value => join([uint(bytes(value).length), bytes(value)]);
  return join([uint(0), clock(stamp), string(parent), string(child), rotation]);
}

export function demoBag(fault = false, withTf = false, customTimes = null) {
  const streams = customTimes ? [['/test', 1]] : [['/scan_tick', 100], ['/odom_tick', 40], ['/imu_tick', 20]];
  if (withTf) streams.push(['/tf', 100], ['/tf_static', 30000]);
  const magic = bytes('#ROSBAG V2.0\n');
  const fileHeader = index => record(3, { index_pos: uint(index, 8), conn_count: uint(streams.length), chunk_count: uint(1) }, new Uint8Array(4096));
  const chunkAt = magic.length + fileHeader(0).length;
  const connection = streams.map(([topic], id) => {
    const isTf = id >= 3;
    return record(7, { conn: uint(id), topic }, fields({
      topic, type: isTf ? 'tf2_msgs/TFMessage' : 'std_msgs/Float32',
      md5sum: isTf ? '94810edda583a504dfda3829e70d7eec' : '73fcbf46b49191e672908e50842a83d4',
      message_definition: isTf ? 'geometry_msgs/TransformStamped[] transforms\n' : 'float32 data\n',
      callerid: '/bag_doctor_demo', latching: id === 4 ? '1' : '0',
    }));
  });
  const payload = [...connection];
  let pos = payload.reduce((total, item) => total + item.length, 0);
  const indexRows = streams.map(() => []);
  for (const ms of customTimes || Array.from({ length: 1201 }, (_, i) => i * 20)) {
    streams.forEach(([, step], id) => {
      if (ms % step || fault && id === 0 && ms >= 8100 && ms <= 13200) return;
      let data = new Uint8Array(4);
      if (id === 3) {
        const records = [transform('map', 'odom', ms - 40)];
        if (!fault || ms < 8100 || ms > 13200) records.push(transform('odom', 'base_link', ms - (fault ? 180 : 40)));
        data = join([uint(records.length), ...records]);
      } else if (id === 4) data = join([uint(1), transform('base_link', 'laser', ms)]);
      const sample = record(2, { conn: uint(id), time: clock(ms) }, data);
      indexRows[id].push(join([clock(ms), uint(pos)]));
      payload.push(sample);
      pos += sample.length;
    });
  }
  const chunk = record(5, { compression: 'none', size: uint(pos) }, join(payload));
  const indexes = indexRows.map((rows, id) => record(4, { ver: uint(1), conn: uint(id), count: uint(rows.length) }, join(rows)));
  const indexAt = chunkAt + chunk.length + indexes.reduce((total, item) => total + item.length, 0);
  const summary = record(6, { ver: uint(1), chunk_pos: uint(chunkAt, 8), start_time: clock(customTimes?.[0] ?? 0), end_time: clock(customTimes?.at(-1) ?? 24000), count: uint(streams.length) }, join(indexRows.map((rows, id) => join([uint(id), uint(rows.length)]))));
  return new File([magic, fileHeader(indexAt), chunk, ...indexes, ...connection, summary], fault ? '合成示例-录制异常.bag' : '合成示例-正常基线.bag');
}
