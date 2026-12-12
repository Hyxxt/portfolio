export function compareTopics(report, baseline, rateDrop = 30) {
  const current = new Map(report.topics.map(topic => [topic.name, topic]));
  const previous = new Map((baseline?.topics || []).map(topic => [topic.name, topic]));
  return [...new Set([...current.keys(), ...previous.keys()])].map(name => {
    const topic = current.get(name);
    const reference = previous.get(name);
    const change = topic?.hz != null && reference?.hz > 0 ? (topic.hz / reference.hz - 1) * 100 : null;
    const findings = [];
    if (!topic) findings.push('当前日志缺少话题');
    if (baseline && topic && !reference) findings.push('基线无此话题');
    if (topic && reference && [...topic.types].sort().join(',') !== [...reference.types].sort().join(',')) findings.push('消息类型变化');
    if (change !== null && change < -rateDrop) findings.push('记录频率下降');
    if (topic?.gapCount) findings.push('记录间隔过长');
    return { name, topic, reference, change, findings };
  }).sort((a, b) => b.findings.length - a.findings.length || a.name.localeCompare(b.name));
}

export function compareTf(current, baseline) {
  const id = edge => JSON.stringify([edge.parent, edge.child, edge.static]);
  const left = new Map(current.edges.map(edge => [id(edge), edge]));
  const right = new Map((baseline?.edges || []).map(edge => [id(edge), edge]));
  return [...new Set([...left.keys(), ...right.keys()])].map(key => {
    const edge = left.get(key);
    const reference = right.get(key);
    const missing = !edge && current.detailed && current.skipped === 0 && current.unrecognized === 0;
    return { edge, reference, missing };
  }).sort((a, b) => Number(b.missing) - Number(a.missing) || (b.edge?.gapCount || 0) - (a.edge?.gapCount || 0));
}

export function summarizeReport(report, baseline, topics, tfRows) {
  const continuity = topics.filter(row => row.findings.some(finding => finding !== '基线无此话题')).length;
  const tfGaps = tfRows.filter(row => row.missing || row.edge?.gapCount).length;
  const offsets = tfRows.filter(row => ['constant', 'rising'].includes(row.edge?.offset.trend?.kind)).length;
  const penalty = continuity * 5 + tfGaps * 8 + offsets * 5;
  const hasEvidence = report.topics.some(topic => topic.threshold != null);
  const partial = [report, baseline].filter(Boolean).some(item => !item.detailed || item.tf.skipped || item.tf.unrecognized);
  const score = !hasEvidence || partial ? null : Math.max(0, 100 - penalty);
  const findings = [continuity && `${continuity} 个话题有记录或结构提示`, tfGaps && `${tfGaps} 条 TF 边有断段或缺失提示`, offsets && `${offsets} 条 TF 边有偏移趋势`].filter(Boolean).join('，');
  const conclusion = [findings || '已检查项目未触发告警', score === null && '当前覆盖或样本不足，暂不评分', !report.tf.expected && '当前未覆盖 TF'].filter(Boolean).join('，') + '。';
  return { score, conclusion, continuity, tfGaps, offsets, basis: '从 100 分起，每个提示话题扣 5 分，每条断段或缺失 TF 边扣 8 分，每条偏移提示边扣 5 分，最低 0 分。' };
}
