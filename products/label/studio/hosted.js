import { devices, knowledge, publicKnowledge } from './kb.mjs';
import { handleReport } from './workflow.mjs';

const listeners = new Set();
const requests = new Map();
let worker;
let nextId = 0;
let status = 'loading';

function setStatus(value) {
  status = value;
  for (const listener of listeners) listener();
}

setStatus('unavailable');
async function selectInBrowser(report, candidates) {
  if (status !== 'ready') return { available: false };
  const id = ++nextId;
  const pairs = candidates.flatMap(entry => report.split('\n').filter(line => entry.match.test(line) || entry.hint.test(line))
    .map(line => ({ source: entry.id, line, title: entry.title, description: entry.description })));
  if (!pairs.length) return { available: true };

  const result = await new Promise(resolve => {
    const timeout = setTimeout(() => finish(), 3000);
    function finish(value) {
      clearTimeout(timeout);
      requests.delete(id);
      resolve(value);
    }
    requests.set(id, finish);
    worker.postMessage({ id, pairs });
  });
  return result ? { available: true, engine: 'semantic', ...result } : { available: false };
}

export function runReport(text, state) {
  return handleReport(text, state, { select: selectInBrowser });
}

export function getKnowledge() {
  return { devices, entries: knowledge.map(publicKnowledge) };
}

export function onModelStatus(listener) {
  listeners.add(listener);
}

export function getModelStatus() {
  if (status === 'ready') return { online: true, label: '浏览器模型就绪', title: 'BGE-small-zh-v1.5，在此浏览器执行语义匹配' };
  if (status === 'loading') return { online: false, label: '正在加载浏览器模型', title: '加载期间可以使用手册规则排查' };
  return { online: false, label: '手册规则模式', title: '浏览器模型暂不可用，可以继续使用结构化手册' };
}
