// 生成「定位示意」模型截图：对每个肌肉实体、每个动作的主目标肌群组合，
// 在 3D 肌肉模式下把对应肌肉整块染成绿色（与 3D 探索选中态同一套着色），
// 自动挑选绿色像素更多的一面（正/背）输出透明底 WebP（480×933）到 public/img/locator/s-<hash>.webp，
// 并生成 src/product/data/locatorMap.js。
// 前置：已构建并启动预览服务（默认 http://127.0.0.1:4173）
// usage: node tools/capture-locators.mjs [baseUrl]
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { MUSCLES } from '../src/product/data/muscles.js';
import { EXERCISES } from '../src/product/data/index.js';
import { locatorHash } from '../src/product/data/locator.js';

const base = process.argv[2] || 'http://127.0.0.1:4173';
const OUT_DIR = 'public/img/locator';
const MAP_OUT = 'src/product/data/locatorMap.js';
const W = 480, H = 933;
const WEAK_GREEN = 40; // 220×428 统计尺度下的绿色像素阈值，低于此视为深层/被遮挡，改用「仅骨骼 + 该肌」隔离视图

fs.mkdirSync(OUT_DIR, { recursive: true });

const sets = new Map();
function addSet(ids, from) {
  const uniq = [...new Set(ids)].filter(Boolean).sort();
  if (!uniq.length) return;
  const key = locatorHash(uniq);
  if (!sets.has(key)) sets.set(key, { key, ids: uniq, from: [] });
  sets.get(key).from.push(from);
}
for (const m of MUSCLES) addSet([m.id], 'muscle:' + m.id);
for (const ex of EXERCISES) addSet(ex.targets.primary, 'exercise:' + ex.id);
console.log('sets to capture:', sets.size);

const exe = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await puppeteer.launch({
  executablePath: exe, headless: 'new',
  args: ['--no-sandbox', '--disable-gpu-sandbox', '--enable-webgl', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader', `--window-size=${W},${H}`],
});
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
const pageErrors = [];
page.on('pageerror', (e) => pageErrors.push(e.message));
await page.goto(base + '/#/explore?mode=muscle', { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction(() => document.querySelector('#exLoader')?.classList.contains('done') && window.__explore?.ready, { timeout: 90000 });
await new Promise((r) => setTimeout(r, 800));

await page.evaluate(() => {
  const e = window.__explore;
  e.active = false;            // 停掉 rAF 循环，由脚本手动渲染并直接读取画布，速度快且像素确定
  e.hooks.leftOpen = () => false;
  e._hover = () => {};
  e.shadow.visible = false;
  e.rig.insets = { left: 0, right: 0, top: 0, bottom: 0 };
});

/** 在页面内完成：设置可见性与选中态 → 手动渲染 → 统计绿色像素 → 导出 WebP（base64） */
async function capture(ids, side, isolate) {
  return page.evaluate(({ ids, side, isolate }) => {
    const e = window.__explore;
    e.clearSelection(true);
    e.applyMode('muscle', true);
    e.resetView(true);
    e.setView(side, true);
    e.rig.insets = { left: 0, right: 0, top: 0, bottom: 0 };
    const set = new Set();
    for (const mid of ids) for (const i of (e.entityPieces.get(mid) || [])) set.add(i);
    // 普通视图沿用「肌肉模式」自身的可见性（不含皮肤）；仅隔离视图才手动隐藏其余肌肉
    if (isolate) {
      for (const p of e.atlas.pieces) {
        const on = p.s === 'skeleton' || set.has(p.idx);
        e.atlas.setTarget('vis', p.idx, on ? 1 : 0);
      }
    }
    for (const p of e.atlas.pieces) e.atlas.setTarget('sel', p.idx, set.has(p.idx) ? 1 : 0);
    e.atlas.snap();
    e.atlas.update(0.016);   // snap 只改目标值，需 update 才把状态写入纹理并上传
    e.rig.update(0.016);
    e.renderer.render(e.scene, e.camera);
    // 统计绿色像素（缩小到 220×428）
    const w = 220, h = 428;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(e.canvas, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data;
    let green = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] > 200 && d[i + 1] > d[i] * 1.22 && d[i + 1] > d[i + 2] * 1.06 && d[i + 1] > 85) green++;
    }
    const url = e.canvas.toDataURL('image/webp', 0.9);
    return { webp: url.slice(url.indexOf(',') + 1), green };
  }, { ids, side, isolate });
}

const manifest = {};
let done = 0, isoCount = 0;
for (const s of sets.values()) {
  const front = await capture(s.ids, 'front', false);
  const back = await capture(s.ids, 'back', false);
  let side = back.green > front.green ? 'back' : 'front';
  let res = side === 'back' ? back : front;
  let isolated = false;
  if (res.green < WEAK_GREEN) {
    // 深层/被覆盖：隔离视图中正背两面各截一张，取绿色可见面积更大的一面
    isolated = true; isoCount++;
    const f2 = await capture(s.ids, 'front', true);
    const b2 = await capture(s.ids, 'back', true);
    side = b2.green > f2.green ? 'back' : 'front';
    res = side === 'back' ? b2 : f2;
  }
  const file = `s-${s.key}.webp`;
  fs.writeFileSync(path.join(OUT_DIR, file), Buffer.from(res.webp, 'base64'));
  manifest[s.key] = { side, src: `./img/locator/${file}`, ids: s.ids, isolated };
  done++;
  if (done % 10 === 0 || done === sets.size) console.log(`progress ${done}/${sets.size} isolated=${isoCount} last=${s.ids.join('+')} side=${side} green=${res.green}`);
}

const keys = Object.keys(manifest).sort();
const out = `// 本文件由 tools/capture-locators.mjs 自动生成，请勿手工修改。
// 键为肌肉 id 集合的 locatorHash(ids)；side 为该肌肉在模型上更清晰的一面，isolated 表示深层/被覆盖肌肉采用「仅骨骼 + 该肌」隔离视图。
// 图片：public/img/locator/s-<key>.webp（3D 肌肉模式模型截图，透明底，480×933；选中肌肉以绿色高亮）
export const LOCATOR_MAP = ${JSON.stringify(Object.fromEntries(keys.map((k) => [k, manifest[k]])))};
`;
fs.writeFileSync(MAP_OUT, out);
console.log(JSON.stringify({ captured: done, isolated: isoCount, errors: pageErrors.slice(0, 5) }));
await browser.close();
