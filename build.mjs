// 构建脚本：把静态站文件复制到 dist/，供帽子云等平台发布。
import { mkdir, readdir, readFile, writeFile, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';

const files = [
  'index.html',
  '作品集.html',
  'case.css',
  'portfolio.css',
  'resume.pdf',
  'robots.txt',
  'sitemap.xml',
  '_headers',
  'img',
  'atelier.css',
  'atelier.js',
  'cases.js',
  'cases.pdf',
  'covers',
  'eclipse.webp',
  'engine.js',
  'fixtures.js',
  'focus.css',
  'focus.js',
  'instrumentserif-OFL.txt',
  'instrumentserif.woff2',
  'inter-OFL.txt',
  'inter.woff2',
  'labs.js',
  'notoserifsc-OFL.txt',
  'notoserifsc.woff2',
  'products',
  'profile.css',
  'proof.js',
  'routes.js',
  'scene0.webp',
  'scene1.webp',
  'scene2.webp',
  'scene3.webp',
  'scene4.webp',
  'scene5.webp',
  'signal.css',
  'signal.js',
  'tour',
  'verify.css',
  'work.js',

  'beauty-ops',
  'qms',
  'luma',
  'labs',
  'ads-checker',
  'listing-review',
  'qc-report',
  'safety-eval',
  'ecom-report',
  'accessory-pipeline',
  'rpa',
  'coze-quote',
  'crawler',
  'workflow',
  'order-insights',
  'delivery-board',
  'booking',
];

async function copy(src, dest) {
  const info = await stat(src);
  if (info.isDirectory()) {
    await mkdir(dest, { recursive: true });
    for (const name of await readdir(src)) {
      await copy(join(src, name), join(dest, name));
    }
  } else {
    await writeFile(dest, await readFile(src));
  }
}

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });

for (const file of files) {
  await copy(file, `dist/${file}`);
}

console.log(`Built ${files.length} entries into dist/`);
