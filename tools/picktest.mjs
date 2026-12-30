import puppeteer from 'puppeteer-core';
const exe = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: ['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=swiftshader','--window-size=1440,900'] });
const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
await p.goto('http://127.0.0.1:4173/#/explore?mode=muscle', { waitUntil: 'load' });
await new Promise(r => setTimeout(r, 4200));
const box = await p.$eval('#exCanvas', el => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
// 在躯干/大腿区域扫描若干点，找首个能拾取到的位置
let hit = null;
for (const [fx, fy] of [[0.47, 0.33], [0.5, 0.36], [0.46, 0.42], [0.52, 0.30], [0.49, 0.45]]) {
  const x = box.x + box.w * fx, y = box.y + box.h * fy;
  await p.mouse.move(x, y); await new Promise(r => setTimeout(r, 500));
  const tip = await p.$eval('#exTooltip', el => ({ hidden: el.hidden, text: el.textContent.trim() }));
  if (!tip.hidden && tip.text) { hit = { fx, fy, tip }; await p.mouse.click(x, y); await new Promise(r => setTimeout(r, 1400)); break; }
}
const after = await p.evaluate(() => ({
  inspShown: !document.querySelector('#exInspector')?.hidden,
  title: document.querySelector('#exInspector .insp-title')?.textContent.trim(),
  eyebrow: document.querySelector('#exInspector .insp-eyebrow')?.textContent.replace(/\s+/g,' ').trim(),
}));
console.log(JSON.stringify({ hit, after, errs }));
await b.close();
