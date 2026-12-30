// 为 datasetExercises.js 中的全部扩展动作下载 180×180 演示 GIF 与缩略图（原样保存，不放大）
// 媒体素材 © Gym visual — https://gymvisual.com/ ，遵循原仓库 NOTICE 的署名与分辨率要求
// usage: node tools/fetch-dataset-media.mjs [concurrency=10]
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';

const CDN = 'https://cdn.jsdelivr.net/gh/hasaneyldrm/exercises-dataset@main';
const DS_JSON = '.tmp/exercises-ds.json';
const OUT_DIR = 'public/media/exercises';
const CONC = parseInt(process.argv[2], 10) || 10;

const D = JSON.parse(fs.readFileSync(DS_JSON, 'utf8'));
const mediaSrc = fs.readFileSync('src/product/data/exerciseMedia.js', 'utf8');
const mapped = new Set([...mediaSrc.matchAll(/dsId: '(\d+)'/g)].map((m) => m[1]));
fs.mkdirSync(OUT_DIR, { recursive: true });

const tasks = [];
for (const r of D) {
  if (mapped.has(r.id)) continue;
  tasks.push({ src: r.gif_url, dst: path.join(OUT_DIR, `${r.id}.gif`) });
  tasks.push({ src: r.image, dst: path.join(OUT_DIR, `${r.id}.jpg`) });
}
const todo = tasks.filter((t) => !fs.existsSync(t.dst) || fs.statSync(t.dst).size < 200);
console.log(`total ${tasks.length} files, missing ${todo.length}, concurrency ${CONC}`);

let ok = 0, fail = 0, bytes = 0;
const queue = todo.slice();
async function worker() {
  while (queue.length) {
    const t = queue.shift();
    let done = false;
    for (let attempt = 0; attempt < 3 && !done; attempt++) {
      try {
        await new Promise((res, rej) => {
          execFile('curl', ['-sL', '--retry', '2', '--retry-delay', '1', '-m', '60', '-o', t.dst, `${CDN}/${t.src}`], (err) => (err ? rej(err) : res()));
        });
        if (fs.existsSync(t.dst) && fs.statSync(t.dst).size >= 200) { ok++; bytes += fs.statSync(t.dst).size; done = true; }
      } catch (_) { /* retry */ }
    }
    if (!done) { fail++; console.log('FAILED', t.src); }
    if ((ok + fail) % 150 === 0) console.log(`progress ${ok + fail}/${todo.length} ok=${ok} fail=${fail}`);
  }
}
await Promise.all(Array.from({ length: CONC }, () => worker()));
console.log(JSON.stringify({ ok, fail, downloadedMB: (bytes / 1048576).toFixed(1) }));
