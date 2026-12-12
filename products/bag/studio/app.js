// public/compare.js
function compareTopics(report, baseline, rateDrop2 = 30) {
  const current = new Map(report.topics.map((topic) => [topic.name, topic]));
  const previous = new Map((baseline?.topics || []).map((topic) => [topic.name, topic]));
  return [.../* @__PURE__ */ new Set([...current.keys(), ...previous.keys()])].map((name) => {
    const topic = current.get(name);
    const reference = previous.get(name);
    const change = topic?.hz != null && reference?.hz > 0 ? (topic.hz / reference.hz - 1) * 100 : null;
    const findings = [];
    if (!topic) findings.push("\u5F53\u524D\u65E5\u5FD7\u7F3A\u5C11\u8BDD\u9898");
    if (baseline && topic && !reference) findings.push("\u57FA\u7EBF\u65E0\u6B64\u8BDD\u9898");
    if (topic && reference && [...topic.types].sort().join(",") !== [...reference.types].sort().join(",")) findings.push("\u6D88\u606F\u7C7B\u578B\u53D8\u5316");
    if (change !== null && change < -rateDrop2) findings.push("\u8BB0\u5F55\u9891\u7387\u4E0B\u964D");
    if (topic?.gapCount) findings.push("\u8BB0\u5F55\u95F4\u9694\u8FC7\u957F");
    return { name, topic, reference, change, findings };
  }).sort((a, b) => b.findings.length - a.findings.length || a.name.localeCompare(b.name));
}
function compareTf(current, baseline) {
  const id = (edge) => JSON.stringify([edge.parent, edge.child, edge.static]);
  const left = new Map(current.edges.map((edge) => [id(edge), edge]));
  const right = new Map((baseline?.edges || []).map((edge) => [id(edge), edge]));
  return [.../* @__PURE__ */ new Set([...left.keys(), ...right.keys()])].map((key) => {
    const edge = left.get(key);
    const reference = right.get(key);
    const missing = !edge && current.detailed && current.skipped === 0 && current.unrecognized === 0;
    return { edge, reference, missing };
  }).sort((a, b) => Number(b.missing) - Number(a.missing) || (b.edge?.gapCount || 0) - (a.edge?.gapCount || 0));
}
function summarizeReport(report, baseline, topics, tfRows2) {
  const continuity = topics.filter((row) => row.findings.some((finding) => finding !== "\u57FA\u7EBF\u65E0\u6B64\u8BDD\u9898")).length;
  const tfGaps = tfRows2.filter((row) => row.missing || row.edge?.gapCount).length;
  const offsets = tfRows2.filter((row) => ["constant", "rising"].includes(row.edge?.offset.trend?.kind)).length;
  const penalty = continuity * 5 + tfGaps * 8 + offsets * 5;
  const hasEvidence = report.topics.some((topic) => topic.threshold != null);
  const partial = [report, baseline].filter(Boolean).some((item) => !item.detailed || item.tf.skipped || item.tf.unrecognized);
  const score = !hasEvidence || partial ? null : Math.max(0, 100 - penalty);
  const findings = [continuity && `${continuity} \u4E2A\u8BDD\u9898\u6709\u8BB0\u5F55\u6216\u7ED3\u6784\u63D0\u793A`, tfGaps && `${tfGaps} \u6761 TF \u8FB9\u6709\u65AD\u6BB5\u6216\u7F3A\u5931\u63D0\u793A`, offsets && `${offsets} \u6761 TF \u8FB9\u6709\u504F\u79FB\u8D8B\u52BF`].filter(Boolean).join("\uFF0C");
  const conclusion = [findings || "\u5DF2\u68C0\u67E5\u9879\u76EE\u672A\u89E6\u53D1\u544A\u8B66", score === null && "\u5F53\u524D\u8986\u76D6\u6216\u6837\u672C\u4E0D\u8DB3\uFF0C\u6682\u4E0D\u8BC4\u5206", !report.tf.expected && "\u5F53\u524D\u672A\u8986\u76D6 TF"].filter(Boolean).join("\uFF0C") + "\u3002";
  return { score, conclusion, continuity, tfGaps, offsets, basis: "\u4ECE 100 \u5206\u8D77\uFF0C\u6BCF\u4E2A\u63D0\u793A\u8BDD\u9898\u6263 5 \u5206\uFF0C\u6BCF\u6761\u65AD\u6BB5\u6216\u7F3A\u5931 TF \u8FB9\u6263 8 \u5206\uFF0C\u6BCF\u6761\u504F\u79FB\u63D0\u793A\u8FB9\u6263 5 \u5206\uFF0C\u6700\u4F4E 0 \u5206\u3002" };
}

// public/demo.js
var bytes = (input) => new TextEncoder().encode(input);
function join(items) {
  const result = new Uint8Array(items.reduce((total, item) => total + item.length, 0));
  let at = 0;
  for (const item of items) {
    result.set(item, at);
    at += item.length;
  }
  return result;
}
function uint(value, size = 4) {
  const result = new Uint8Array(size);
  const data = new DataView(result.buffer);
  if (size === 8) data.setBigUint64(0, BigInt(value), true);
  else data.setUint32(0, value, true);
  return result;
}
var clock = (ms) => join([uint(17e8 + Math.floor(ms / 1e3)), uint((ms % 1e3 + 1e3) % 1e3 * 1e6)]);
function fields(values) {
  return join(Object.entries(values).map(([key, value]) => {
    const pair = join([bytes(`${key}=`), typeof value === "string" ? bytes(value) : value]);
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
  const string = (value) => join([uint(bytes(value).length), bytes(value)]);
  return join([uint(0), clock(stamp), string(parent), string(child), rotation]);
}
function demoBag(fault = false, withTf = false, customTimes = null) {
  const streams = customTimes ? [["/test", 1]] : [["/scan_tick", 100], ["/odom_tick", 40], ["/imu_tick", 20]];
  if (withTf) streams.push(["/tf", 100], ["/tf_static", 3e4]);
  const magic = bytes("#ROSBAG V2.0\n");
  const fileHeader = (index) => record(3, { index_pos: uint(index, 8), conn_count: uint(streams.length), chunk_count: uint(1) }, new Uint8Array(4096));
  const chunkAt = magic.length + fileHeader(0).length;
  const connection = streams.map(([topic], id) => {
    const isTf = id >= 3;
    return record(7, { conn: uint(id), topic }, fields({
      topic,
      type: isTf ? "tf2_msgs/TFMessage" : "std_msgs/Float32",
      md5sum: isTf ? "94810edda583a504dfda3829e70d7eec" : "73fcbf46b49191e672908e50842a83d4",
      message_definition: isTf ? "geometry_msgs/TransformStamped[] transforms\n" : "float32 data\n",
      callerid: "/bag_doctor_demo",
      latching: id === 4 ? "1" : "0"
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
        const records = [transform("map", "odom", ms - 40)];
        if (!fault || ms < 8100 || ms > 13200) records.push(transform("odom", "base_link", ms - (fault ? 180 : 40)));
        data = join([uint(records.length), ...records]);
      } else if (id === 4) data = join([uint(1), transform("base_link", "laser", ms)]);
      const sample = record(2, { conn: uint(id), time: clock(ms) }, data);
      indexRows[id].push(join([clock(ms), uint(pos)]));
      payload.push(sample);
      pos += sample.length;
    });
  }
  const chunk = record(5, { compression: "none", size: uint(pos) }, join(payload));
  const indexes = indexRows.map((rows2, id) => record(4, { ver: uint(1), conn: uint(id), count: uint(rows2.length) }, join(rows2)));
  const indexAt = chunkAt + chunk.length + indexes.reduce((total, item) => total + item.length, 0);
  const summary2 = record(6, { ver: uint(1), chunk_pos: uint(chunkAt, 8), start_time: clock(customTimes?.[0] ?? 0), end_time: clock(customTimes?.at(-1) ?? 24e3), count: uint(streams.length) }, join(indexRows.map((rows2, id) => join([uint(id), uint(rows2.length)]))));
  return new File([magic, fileHeader(indexAt), chunk, ...indexes, ...connection, summary2], fault ? "\u5408\u6210\u793A\u4F8B-\u5F55\u5236\u5F02\u5E38.bag" : "\u5408\u6210\u793A\u4F8B-\u6B63\u5E38\u57FA\u7EBF.bag");
}

// public/app.js
var $ = (selector) => document.querySelector(selector);
var escape = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
var format = new Intl.NumberFormat("zh-CN");
var decimal = (value, places = 2) => Number.isFinite(value) ? value.toFixed(places) : "\u2014";
var percent = (value) => value == null ? "\u2014" : `${value > 0 ? "+" : ""}${decimal(value, 1)}%`;
var seconds = (value) => `${decimal(value)} s`;
var estimatedLoss = (gap) => `\u7EA6\u4E22 ${format.format(gap.estimatedMissing)} \u5E27\uFF08\u6309\u4E2D\u4F4D\u95F4\u9694\u4F30\u7B97\uFF09`;
var pageSize = 25;
var files = { current: null, baseline: null };
var coverage = "\u8BDD\u9898\u9891\u7387\u4F7F\u7528 bag \u8BB0\u5F55\u65F6\u95F4\u3002TF \u65AD\u6BB5\u4F7F\u7528 header.stamp \u7684\u76F8\u90BB\u95F4\u9694\uFF1B\u62A5\u544A\u5C55\u793A\u5BF9\u5E94\u5F55\u5236\u524D\u540E\u70B9\u3002bag_time \u2212 header.stamp \u662F\u65F6\u949F\u504F\u79FB\u4E0E\u5F55\u5236\u5EF6\u8FDF\u7684\u5408\u6210\u89C2\u6D4B\uFF0C\u4E0D\u80FD\u5355\u72EC\u7528\u4F5C\u7AEF\u5230\u7AEF\u5EF6\u8FDF\u6216\u6839\u56E0\u3002";
var worker;
var output;
var page = 1;
var selected = "";
function notice(text, failed = false) {
  $("#notice").textContent = text;
  $("#notice").classList.toggle("error", failed);
  $("#notice").hidden = !text;
}
function refreshInputs() {
  for (const side of Object.keys(files)) {
    const fallback = side === "current" ? "\u9009\u62E9\u9700\u8981\u5206\u6790\u7684 .bag \u6587\u4EF6" : "\u9009\u62E9\u4E00\u4EFD\u6B63\u5E38\u5F55\u5236\u7528\u4E8E\u5BF9\u6BD4";
    const file = files[side];
    $(`#${side}-name`).textContent = file ? `${file.name} \xB7 ${decimal(file.size / 1024 ** 2)} MiB` : fallback;
    $(`[data-side="${side}"]`).classList.toggle("ready", Boolean(file));
  }
  $("#remove-baseline").hidden = !files.baseline;
  $("#run").disabled = !files.current || Boolean(worker);
  $("#cancel").hidden = !worker;
  $("#process").hidden = !worker;
}
function clearReport() {
  output = null;
  selected = "";
  $("#report").hidden = true;
  $("#empty").hidden = false;
  $("#detail").hidden = true;
}
function stopAnalysis() {
  worker?.terminate();
  worker = null;
  refreshInputs();
}
function useFile(side, file) {
  if (!file) return;
  if (!/\.bag$/i.test(file.name)) return notice("\u8BF7\u9009\u62E9 ROS1 .bag \u6587\u4EF6\u3002", true);
  stopAnalysis();
  files[side] = file;
  clearReport();
  notice("");
  refreshInputs();
}
for (const side of Object.keys(files)) {
  const input = $(`#${side}`);
  const card = $(`[data-side="${side}"]`);
  $(`[data-select="${side}"]`).addEventListener("click", () => input.click());
  input.addEventListener("change", () => {
    useFile(side, input.files?.[0]);
    input.value = "";
  });
  card.addEventListener("dragover", (event) => {
    event.preventDefault();
    card.classList.add("drag");
  });
  card.addEventListener("dragleave", () => card.classList.remove("drag"));
  card.addEventListener("drop", (event) => {
    event.preventDefault();
    card.classList.remove("drag");
    useFile(side, event.dataTransfer.files[0]);
  });
}
$("#remove-baseline").addEventListener("click", () => {
  stopAnalysis();
  files.baseline = null;
  clearReport();
  notice("\u5DF2\u79FB\u9664\u57FA\u7EBF\u3002\u53EF\u4EE5\u5355\u72EC\u5206\u6790\u5F85\u68C0\u65E5\u5FD7\u3002");
  refreshInputs();
});
$("#cancel").addEventListener("click", () => {
  stopAnalysis();
  notice("\u5206\u6790\u5DF2\u53D6\u6D88\u3002");
});
$("#min-gap").addEventListener("change", () => {
  stopAnalysis();
  clearReport();
  notice("\u4F7F\u7528\u65B0\u9608\u503C\u91CD\u65B0\u5206\u6790\u3002");
});
function rateDrop() {
  const value = $("#rate-drop").valueAsNumber;
  return Number.isFinite(value) && value >= 1 && value <= 99 ? value : null;
}
function run() {
  if (!files.current || worker) return;
  if (!$("#min-gap").checkValidity() || !$("#min-gap").value) return $("#min-gap").reportValidity() || notice("\u6700\u5C0F\u5173\u6CE8\u95F4\u9694\u8BF7\u586B 0.01 \u81F3 60 \u79D2\u3002", true);
  if (rateDrop() === null) return notice("\u57FA\u7EBF\u9891\u7387\u4E0B\u964D\u9608\u503C\u8BF7\u586B 1 \u81F3 99%\u3002", true);
  clearReport();
  $("#progress").value = 0;
  notice("\u6B63\u5728\u8BFB\u53D6\u65E5\u5FD7\u7D22\u5F15\u2026");
  const job = new Worker("./worker.js", { type: "module" });
  worker = job;
  refreshInputs();
  const started = performance.now();
  job.onmessage = ({ data }) => {
    if (worker !== job) return;
    if (data.progress !== void 0) {
      $("#progress").value = data.progress;
      notice(`\u6B63\u5728\u5206\u6790\u7D22\u5F15 \xB7 ${Math.round(data.progress * 100)}%`);
      return;
    }
    stopAnalysis();
    if (data.error) return notice(data.error, true);
    output = { ...data, elapsedMs: Math.round(performance.now() - started) };
    $("#search").value = "";
    $("#only").checked = false;
    page = 1;
    render();
    const reduced = !data.report.detailed || data.reference && !data.reference.detailed;
    notice(reduced ? "\u8D85\u8FC7 1,000 \u4E07\u6761\u6D88\u606F\u7684\u65E5\u5FD7\u4EC5\u663E\u793A\u5143\u6570\u636E\u3002\u8BE6\u7EC6\u65F6\u5E8F\u548C TF \u68C0\u67E5\u53EF\u7528\u672C\u5730 CLI \u6216\u5206\u6BB5\u5206\u6790\u3002" : `\u5206\u6790\u5B8C\u6210 \xB7 ${format.format(output.elapsedMs)} ms`);
    $("#results").scrollIntoView({ block: "start" });
  };
  job.onerror = () => {
    if (worker !== job) return;
    stopAnalysis();
    notice("\u6D4F\u89C8\u5668\u5206\u6790\u8FDB\u7A0B\u4E2D\u6B62\u3002\u53EF\u4EE5\u91CD\u65B0\u5206\u6790\u6216\u5C1D\u8BD5\u8F83\u5C0F\u7684\u65E5\u5FD7\u3002", true);
  };
  job.postMessage({ ...files, minGap: $("#min-gap").valueAsNumber });
}
$("#run").addEventListener("click", run);
$("#demo").addEventListener("click", () => {
  stopAnalysis();
  files.current = demoBag(true, true);
  files.baseline = demoBag(false, true);
  $("#min-gap").value = "0.05";
  $("#rate-drop").value = "20";
  refreshInputs();
  run();
});
function rows() {
  return compareTopics(output.report, output.reference, rateDrop() ?? 20);
}
function summary() {
  return summarizeReport(output.report, output.reference, rows(), compareTf(output.report.tf, output.reference?.tf));
}
function summaryHtml(result) {
  return `<div class="score-number"><strong>${result.score ?? "\u2014"}</strong><span> / 100</span></div><div><h3>\u65E5\u5FD7\u4F53\u68C0\u5206</h3><p>${escape(result.conclusion)}</p><small>${escape(result.basis)}</small></div>`;
}
function offsetEvidence(trend) {
  if (!trend || trend.kind === "insufficient") return "<br><small>\u6837\u672C\u4E0D\u8DB3\uFF0C\u6682\u4E0D\u5224\u8BFB\u8D8B\u52BF</small>";
  const evidence = `\u4E09\u6BB5\u4E2D\u4F4D\u6570 ${decimal(trend.early)} \u2192 ${decimal(trend.middle)} \u2192 ${decimal(trend.late)} ms`;
  if (trend.kind === "constant") return `<br><small>${evidence}<br>\u504F\u79FB\u8FD1\u4F3C\u6052\u5B9A\uFF0C\u4F18\u5148\u6838\u5BF9\u65F6\u949F\u662F\u5426\u540C\u6E90\uFF0C\u518D\u68C0\u67E5\u56FA\u5B9A\u94FE\u8DEF\u5EF6\u8FDF\u3002</small>`;
  if (trend.kind === "rising") return `<br><small>${evidence}<br>\u504F\u79FB\u6301\u7EED\u4E0A\u5347\uFF0C\u4F18\u5148\u68C0\u67E5\u5F55\u5236\u7F13\u51B2\u79EF\u538B\uFF0C\u5E76\u6392\u67E5\u65F6\u949F\u6F02\u79FB\u3002</small>`;
  return `<br><small>${evidence}<br>\u672A\u8FBE\u5230\u6052\u5B9A\u504F\u79FB\u6216\u6301\u7EED\u4E0A\u5347\u7684\u5224\u65AD\u6761\u4EF6\u3002</small>`;
}
function tfRows({ report, reference }) {
  return compareTf(report.tf, reference?.tf).map(({ edge, reference: prior, missing }) => {
    const current = edge || prior;
    const offset = edge?.offset;
    const gaps = edge?.gaps || [];
    const list = gaps.map((gap) => `<li>${seconds(gap.before)} \u2192 ${seconds(gap.after)} \xB7 header \u95F4\u9694 ${seconds(gap.ms / 1e3)} \xB7 ${estimatedLoss(gap)}</li>`).join("");
    const evidence = missing ? '<span class="pill">\u5F53\u524D\u672A\u89C2\u5BDF\u5230</span>' : !edge ? "\u5F53\u524D\u8986\u76D6\u4E0D\u8DB3" : edge.static ? "\u9759\u6001\u8FB9" : !edge.threshold ? "\u6709\u6548\u65F6\u95F4\u6233\u4E0D\u8DB3" : gaps.length ? `<details><summary>${edge.gapCount} \u5904 \xB7 ${seconds(gaps[0].before)} \u2192 ${seconds(gaps[0].after)}</summary><ul>${list}</ul></details>` : "\u65E0\u8D85\u9608\u95F4\u9694";
    const delta = offset?.samples ? `${decimal(offset.p50)} / ${decimal(offset.p95)} ms <small>\uFF08${format.format(offset.samples)} \u6837\u672C \xB7 \u8D1F\u504F\u79FB ${offset.negative}\uFF09</small>${offsetEvidence(offset.trend)}` : "\u2014";
    return `<tr><th scope="row">${escape(current.parent)} \u2192 ${escape(current.child)}</th><td>${current.static ? "\u9759\u6001" : "\u52A8\u6001"}</td><td>${evidence}</td><td>${delta}</td><td>${prior?.offset.samples ? `${decimal(prior.offset.p50)} ms` : "\u2014"}</td></tr>`;
  }).join("");
}
function tfSummary(report) {
  const tf = report.tf;
  if (!tf.detailed) return "\u5F53\u524D\u5F55\u5236\u4EC5\u5206\u6790\u5143\u6570\u636E\uFF0CTF \u6B63\u6587\u672A\u68C0\u67E5\u3002";
  if (!tf.expected) return tf.unrecognized ? "\u53D1\u73B0 TF \u8BDD\u9898\uFF0C\u6D88\u606F\u7C7B\u578B\u672A\u8BC6\u522B\u3002" : "\u5F53\u524D\u5F55\u5236\u6CA1\u6709\u53EF\u8BFB\u53D6\u7684 TF \u8BDD\u9898\u3002";
  const failures = tf.errors.map(([reason, count]) => `${reason}\uFF08${format.format(count)} \u6761\uFF09`).join(" ");
  return `TF \u6D88\u606F ${format.format(tf.messages)} / ${format.format(tf.indexed)} \u5DF2\u89E3\u6790\uFF0C\u53D1\u73B0 ${tf.edges.length} \u6761\u8FB9\u3002${tf.skipped || tf.unrecognized ? ` \u8986\u76D6\u4E0D\u5B8C\u6574\u3002${failures}${tf.unrecognized ? ` \u542B ${tf.unrecognized} \u4E2A\u672A\u8BC6\u522B\u8FDE\u63A5\u3002` : ""}` : ""}`;
}
function lane(topic, duration) {
  if (topic?.first == null || topic.last == null || duration <= 0) return "\u2014";
  const pos = (stamp) => Math.max(0, Math.min(100, stamp * 100 / duration));
  const segment = (start, end) => `left:${pos(start)}%;width:${Math.max(0, pos(end) - pos(start))}%`;
  return `<div class="lane" aria-label="${escape(`\u8BB0\u5F55 ${seconds(topic.first)} \u81F3 ${seconds(topic.last)}\uFF0C${topic.gapCount} \u5904\u957F\u95F4\u9694`)}"><i style="${segment(topic.first, topic.last)}"></i>${topic.gaps.map((gap) => `<b title="${seconds(gap.start)}\u2013${seconds(gap.end)}" style="${segment(gap.start, gap.end)}"></b>`).join("")}</div><span class="lane-note">${seconds(topic.first)} \u2013 ${seconds(topic.last)}</span>`;
}
function render() {
  if (!output) return;
  const { report, reference } = output;
  const all = rows();
  const alerts = all.filter((row) => row.findings.length).length;
  $("#report").hidden = false;
  $("#empty").hidden = true;
  $("#report-name").textContent = `${report.name} \xB7 ${reference ? `\u57FA\u7EBF ${reference.name}\uFF08${seconds(reference.duration)}\uFF09` : "\u5355\u65E5\u5FD7\u5206\u6790"}`;
  $("#score").innerHTML = summaryHtml(summary());
  const metric = [["\u5F53\u524D\u8BDD\u9898", report.topics.length], ["\u5F53\u524D\u7D22\u5F15\u6D88\u606F", report.count], ["\u5F53\u524D\u5F55\u5236\u65F6\u957F", seconds(report.duration)], ["\u6709\u63D0\u793A\u7684\u8BDD\u9898", alerts]];
  $("#metrics").innerHTML = metric.map(([label, value], index) => `<div class="panel metric${index === 3 && alerts ? " alert" : ""}"><span>${label}</span><strong>${typeof value === "number" ? format.format(value) : value}</strong></div>`).join("");
  $("#tf-summary").textContent = tfSummary(report) + (reference ? ` \u57FA\u7EBF\uFF1A${tfSummary(reference)}` : "");
  $("#tf-rows").innerHTML = tfRows(output) || '<tr><td colspan="5">\u6CA1\u6709\u53EF\u4EE5\u5C55\u793A\u7684 TF \u8FB9\u3002</td></tr>';
  $("#tf-io").textContent = `\u5F53\u524D\u8BFB\u53D6 ${decimal(report.io.readBytes / 1024 ** 2)} MiB \xB7 \u6700\u5927\u5355\u6B21\u8BFB\u53D6 ${decimal(report.io.peakSliceBytes / 1024 ** 2)} MiB \xB7 ${coverage}`;
  const query = $("#search").value.trim().toLowerCase();
  const filtered = all.filter((row) => row.name.toLowerCase().includes(query) && (!$("#only").checked || row.findings.length));
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  page = Math.min(page, pages);
  $("#topics").innerHTML = filtered.slice((page - 1) * pageSize, page * pageSize).map((row) => `<tr class="${row.name === selected ? "selected" : ""}">
    <td><button class="topic" data-topic="${escape(row.name)}">${escape(row.name)}</button></td>
    <td>${row.topic ? format.format(row.topic.count) : "\u2014"}</td><td>${decimal(row.topic?.hz)}</td><td>${decimal(row.reference?.hz)}</td><td>${percent(row.change)}</td>
    <td>${lane(row.topic, report.duration)}</td><td>${row.findings.map((item) => `<span class="pill">${item}</span>`).join("") || "\u2014"}</td></tr>`).join("") || '<tr><td colspan="7">\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u8BDD\u9898\u3002</td></tr>';
  $("#page-bar").hidden = pages < 2;
  $("#page-status").textContent = `\u7B2C ${page} / ${pages} \u9875\uFF0C\u5171 ${filtered.length} \u6761`;
  $("#prev").disabled = page <= 1;
  $("#next").disabled = page >= pages;
  renderDetail(all.find((row) => row.name === selected));
}
function suggestions(row) {
  const notes = [];
  if (!row.topic) notes.push("\u6838\u5BF9\u5F55\u5236\u8BDD\u9898\u767D\u540D\u5355\u3001\u8282\u70B9\u8F93\u51FA\u53CA\u4EFB\u52A1\u662F\u5426\u5904\u4E8E\u540C\u4E00\u6267\u884C\u9636\u6BB5\u3002");
  if (row.findings.includes("\u6D88\u606F\u7C7B\u578B\u53D8\u5316")) notes.push("\u6838\u5BF9\u4E24\u6B21\u5F55\u5236\u7684\u6D88\u606F\u5B9A\u4E49\u3001\u8F6F\u4EF6\u7248\u672C\u53CA\u8BDD\u9898\u914D\u7F6E\u3002");
  if (row.topic?.gapCount || row.findings.includes("\u8BB0\u5F55\u9891\u7387\u4E0B\u964D")) notes.push("\u590D\u6838\u5F02\u5E38\u65F6\u6BB5\u7684\u8282\u70B9\u548C\u5F55\u5236\u5668\u65E5\u5FD7\uFF0C\u4F18\u5148\u68C0\u67E5\u961F\u5217\u79EF\u538B\u3001\u78C1\u76D8\u5199\u5165\u53CA\u6570\u636E\u6E90\u53D1\u5E03\u662F\u5426\u540C\u65F6\u6CE2\u52A8\u3002");
  return notes;
}
function renderDetail(row) {
  $("#detail").hidden = !row;
  if (!row) return;
  const { topic, reference } = row;
  $("#detail").innerHTML = `<h3>${escape(row.name)}</h3>
    <p>\u6D88\u606F\u7C7B\u578B ${escape((topic || reference).types.join(" / "))} \xB7 \u5F53\u524D\u4E2D\u4F4D\u95F4\u9694 ${decimal(topic?.median)} ms \xB7 P95 ${decimal(topic?.p95)} ms</p>
    <p>\u5F53\u524D\u957F\u95F4\u9694 ${topic?.threshold != null ? topic.gapCount : "\u2014"} \xB7 \u57FA\u7EBF\u957F\u95F4\u9694 ${reference?.threshold != null ? reference.gapCount : "\u2014"} \xB7 \u5F53\u524D\u5224\u65AD\u9608\u503C ${decimal(topic?.threshold)} ms\uFF08\u6700\u5C0F\u5173\u6CE8\u95F4\u9694\u4E0E 3 \u500D P95 \u53D6\u5927\uFF09</p>
    ${topic?.sparseTimes.length ? `<p>\u5168\u90E8\u8BB0\u5F55\u65F6\u523B\uFF08\u76F8\u5BF9\u5F55\u5236\u8D77\u70B9\uFF09 ${topic.sparseTimes.map(seconds).join(" \xB7 ")}</p>` : ""}
    ${topic?.gaps.length ? `<p>\u5F53\u524D\u65F6\u95F4\u6BB5\uFF08\u6700\u957F\u7684 ${topic.gaps.length} \u5904\uFF09</p><ul>${topic.gaps.map((gap) => `<li>${seconds(gap.start)} \u2192 ${seconds(gap.end)} \xB7 \u95F4\u9694 ${seconds(gap.ms / 1e3)} \xB7 ${estimatedLoss(gap)}</li>`).join("")}</ul>` : ""}
    ${suggestions(row).map((note) => `<p>${escape(note)}</p>`).join("")}<p>${coverage}</p>`;
}
$("#topics").addEventListener("click", (event) => {
  const button = event.target.closest("[data-topic]");
  if (!button) return;
  selected = button.dataset.topic;
  $("#topics").querySelectorAll("tr").forEach((row) => row.classList.toggle("selected", row.contains(button)));
  renderDetail(rows().find((row) => row.name === selected));
  $("#detail").scrollIntoView({ block: "nearest" });
});
for (const id of ["#search", "#only"]) $(id).addEventListener("input", () => {
  page = 1;
  render();
});
$("#rate-drop").addEventListener("change", () => {
  if (rateDrop() === null) {
    $("#rate-drop").value = "20";
    notice("\u9891\u7387\u4E0B\u964D\u9608\u503C\u5E94\u4ECB\u4E8E 1 \u81F3 99%\uFF0C\u5DF2\u6062\u590D\u4E3A 20%\u3002", true);
  }
  page = 1;
  render();
});
$("#prev").addEventListener("click", () => {
  page--;
  render();
});
$("#next").addEventListener("click", () => {
  page++;
  render();
});
function saveFile(body, type, name) {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 5e3);
}
$("#json").addEventListener("click", () => {
  const snapshot = { schemaVersion: 3, ...output, rateDrop: rateDrop() ?? 20, coverage, summary: summary(), comparison: rows(), tfComparison: compareTf(output.report.tf, output.reference?.tf) };
  saveFile(JSON.stringify(snapshot, null, 2), "application/json", "Bag-Doctor-\u62A5\u544A.json");
});
$("#html").addEventListener("click", () => {
  const content = rows().map((row) => {
    const gaps = row.topic?.gaps.map((gap) => `${seconds(gap.start)}\u2013${seconds(gap.end)} \xB7 ${estimatedLoss(gap)}`).join("\uFF1B");
    const samples = row.topic?.sparseTimes.length ? `\u5168\u90E8\u5F55\u5236\u65F6\u523B ${row.topic.sparseTimes.map(seconds).join("\u3001")}` : "";
    return `<tr><th scope="row">${escape(row.name)}</th><td>${row.topic?.count ?? "\u2014"}</td><td>${decimal(row.topic?.hz)}</td><td>${decimal(row.reference?.hz)}</td><td>${percent(row.change)}</td><td>${row.findings.join("\uFF1B") || "\u2014"}</td><td>${[gaps, samples].filter(Boolean).join("<br>") || "\u2014"}</td></tr>`;
  }).join("");
  const notes = rows().filter((row) => row.findings.length).map((row) => `<li><strong>${escape(row.name)}</strong> ${suggestions(row).map(escape).join(" ")}</li>`).join("");
  const report = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>Bag Doctor \u4F53\u68C0\u62A5\u544A</title><style>body{font:14px/1.6 system-ui,sans-serif;color:#173023;max-width:1050px;margin:32px auto;padding:0 15px}table{border-collapse:collapse;width:100%;overflow-wrap:anywhere}th,td{text-align:left;border:1px solid #bdccbf;padding:7px}thead{background:#eff5ef}.score{padding:12px;border:1px solid #bdccbf;display:flex;align-items:center;gap:16px}.score strong{font-size:28px;color:#106243}.score h3,.score p{margin:0}@media print{tr{break-inside:avoid}} </style><h1>Bag Doctor \u4F53\u68C0\u62A5\u544A</h1><p>\u5F85\u68C0\u65E5\u5FD7 ${escape(output.report.name)} \xB7 ${format.format(output.report.count)} \u6761\u7D22\u5F15\u6D88\u606F \xB7 ${seconds(output.report.duration)}</p>${output.reference ? `<p>\u6B63\u5E38\u57FA\u7EBF ${escape(output.reference.name)} \xB7 ${seconds(output.reference.duration)}</p>` : ""}<p>\u6700\u5C0F\u5173\u6CE8\u95F4\u9694 ${seconds(output.report.minGap)} \xB7 \u57FA\u7EBF\u9891\u7387\u4E0B\u964D\u9608\u503C ${rateDrop() ?? 20}%</p><p>${coverage} \u957F\u95F4\u9694\u5217\u5217\u51FA\u6BCF\u4E2A\u8BDD\u9898\u6700\u957F\u7684 12 \u5904\uFF0C\u65F6\u95F4\u6309\u5404\u81EA\u5F55\u5236\u8D77\u70B9\u8BA1\u7B97\u3002</p><table><thead><tr><th>\u8BDD\u9898</th><th>\u6D88\u606F\u6570</th><th>\u5F53\u524D Hz</th><th>\u57FA\u7EBF Hz</th><th>\u53D8\u5316</th><th>\u63D0\u793A</th><th>\u5F53\u524D\u957F\u95F4\u9694</th></tr></thead><tbody>${content}</tbody></table>${notes ? `<h2>\u5EFA\u8BAE\u590D\u6838</h2><ul>${notes}</ul>` : ""}</html>`;
  const tfHtml = `<h2>TF \u8FB9\u4E0E\u65F6\u95F4\u6233\u8BC1\u636E</h2><p>${escape(tfSummary(output.report))}</p><table><thead><tr><th>\u7236\u5E27 \u2192 \u5B50\u5E27</th><th>\u7C7B\u578B</th><th>\u65AD\u6BB5\u8BC1\u636E</th><th>\u5F53\u524D\u504F\u79FB P50 / P95</th><th>\u57FA\u7EBF\u504F\u79FB P50</th></tr></thead><tbody>${tfRows(output).replaceAll("<details>", "<details open>") || '<tr><td colspan="5">\u6CA1\u6709\u53EF\u4EE5\u5C55\u793A\u7684 TF \u8FB9\u3002</td></tr>'}</tbody></table>`;
  saveFile(report.replace("</h1>", `</h1><div class="score">${summaryHtml(summary())}</div>`).replace("\u5F53\u524D\u957F\u95F4\u9694</th>", "\u65F6\u95F4\u8BC1\u636E</th>").replace("</html>", `${tfHtml}</html>`), "text/html;charset=utf-8", "Bag-Doctor-\u62A5\u544A.html");
});
refreshInputs();
