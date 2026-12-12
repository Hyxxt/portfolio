import { env, pipeline } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';

env.allowLocalModels = false;
env.backends.onnx.wasm.numThreads = 1;

let extractor;
const cache = new Map();

function similarity(left, right) {
  return left.reduce((sum, value, index) => sum + value * right[index], 0);
}

async function match(pairs) {
  const lines = [...new Set(pairs.map(pair => pair.line))];
  const documents = [...new Map(pairs.map(pair => [pair.source, pair])).values()];
  const missing = documents.filter(doc => !cache.has(doc.source));
  const output = await extractor([...lines, ...missing.map(doc => `${doc.title}。${doc.description}`)], {
    pooling: 'cls', normalize: true,
  });
  const rows = output.tolist();
  missing.forEach((doc, index) => cache.set(doc.source, rows[lines.length + index]));
  const scores = pairs.map(pair => ({
    ...pair, score: similarity(rows[lines.indexOf(pair.line)], cache.get(pair.source)),
  })).sort((a, b) => b.score - a.score);
  const best = scores[0];
  const nextSource = scores.find(row => row.source !== best.source);
  const confident = best.score >= 0.43 && (!nextSource || best.score - nextSource.score >= 0.015);
  return confident ? { id: best.source, evidence: best.line } : { id: 'none', evidence: '' };
}

self.addEventListener('message', async ({ data }) => {
  if (!extractor) return;
  try {
    self.postMessage({ id: data.id, result: await match(data.pairs) });
  } catch {
    self.postMessage({ id: data.id });
  }
});

try {
  extractor = await pipeline('feature-extraction', 'Xenova/bge-small-zh-v1.5', {
    dtype: 'q8', device: 'wasm', revision: '75c43b0',
  });
  self.postMessage({ status: 'ready' });
} catch (error) {
  console.error('LabelCare 无法加载浏览器模型', error);
  self.postMessage({ status: 'unavailable' });
}
