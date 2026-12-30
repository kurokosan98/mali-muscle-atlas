// 从真实 3D 模型截取定位图像素（透明底 PNG），供定位示意与疼痛点位图使用
// 前置：已构建并启动预览服务（默认 http://127.0.0.1:4173）
// usage: node tools/capture-assets.mjs [baseUrl]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const base = process.argv[2] || 'http://127.0.0.1:4173';
const outDir = path.resolve('public/img');
fs.mkdirSync(outDir, { recursive: true });
const exe = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const W = 720, H = 1400, DSF = 2;
const browser = await puppeteer.launch({
  executablePath: exe, headless: 'new',
  args: ['--no-sandbox', '--disable-gpu-sandbox', '--enable-webgl', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader', `--window-size=${W},${H}`],
});
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: DSF });
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
await page.goto(base + '/#/explore?mode=muscle', { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction(() => document.querySelector('#exLoader')?.classList.contains('done') && window.__explore?.ready, { timeout: 90000 });
await new Promise((r) => setTimeout(r, 1200));

// 过渡/提示层隐藏，舞台铺满视口，背景透明
await page.evaluate(() => {
  const st = document.createElement('style');
  st.id = 'cap-style';
  st.textContent = 'html,body,#app{background:transparent!important;} .explore{top:0!important;background:none!important;} .explore>*:not(#exCanvas){display:none!important;} #siteHeader,#siteFooter{display:none!important;}';
  document.head.appendChild(st);
  const e = window.__explore;
  e.resize();
  e.hooks.leftOpen = () => false;
  e._hover = () => {};
  e.rig.insets = { left: 0, right: 0, top: 0, bottom: 0 };
});

const shots = [
  { name: 'body-front.png', view: 'front', mode: 'muscle' },
  { name: 'body-back.png', view: 'back', mode: 'muscle' },
  { name: 'body-tendon-front.png', view: 'front', mode: 'tendon' },
];

for (const s of shots) {
  await page.evaluate(({ view, mode }) => {
    const e = window.__explore;
    e.clearSelection(true);
    e.applyMode(mode, true);
    e.rig.insets = { left: 0, right: 0, top: 0, bottom: 0 };
    e.shadow.visible = false; // 不烘焙地面阴影，页面用 CSS 投影，边缘更干净
    e.resetView(true);
    e.setView(view, true);
    e.rig.update(0.016);
  }, s);
  await new Promise((r) => setTimeout(r, 900));
  const file = path.join(outDir, s.name);
  const png = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: W, height: H }, encoding: 'base64' });
  // 转 WebP（保留透明通道）以压缩体积，页面只引用 .webp
  const webp = await page.evaluate(async (b64) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    c.getContext('2d').drawImage(img, 0, 0);
    return c.toDataURL('image/webp', 0.92).split(',')[1];
  }, png);
  const out = file.replace(/\.png$/, '.webp');
  fs.writeFileSync(out, Buffer.from(webp, 'base64'));
  console.log('saved', out, (fs.statSync(out).size / 1024).toFixed(0) + ' KB');
}
console.log(JSON.stringify({ errors: errs.slice(0, 5) }));
await browser.close();
