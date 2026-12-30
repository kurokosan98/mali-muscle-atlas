// 产品层截图校验脚本
// usage: node tools/shot.mjs <url> <out.png> [w] [h] [waitMs] [full=0|1] [evalFile]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const [, , url, out, w = '1440', h = '900', wait = '2500', full = '0', evalFile] = process.argv;
const exe = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await puppeteer.launch({
  executablePath: exe,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu-sandbox', '--enable-webgl', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader', `--window-size=${w},${h}`],
});
const page = await browser.newPage();
await page.setViewport({ width: +w, height: +h, deviceScaleFactor: 1 });
const logs = [];
page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) logs.push(`[${m.type()}] ${m.text()}`); });
page.on('pageerror', (e) => logs.push('[pageerror] ' + e.message));
page.on('requestfailed', (r) => logs.push('[reqfail] ' + r.url() + ' ' + (r.failure()?.errorText || '')));
await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await new Promise((r) => setTimeout(r, +wait));
if (evalFile) {
  const src = fs.readFileSync(evalFile, 'utf8');
  const res = await page.evaluate(`(async () => { ${src} })()`).catch((e) => 'eval error: ' + e.message);
  logs.push('[eval] ' + JSON.stringify(res));
  await new Promise((r) => setTimeout(r, 1600));
}
await page.screenshot({ path: out, fullPage: full === '1' });
const info = await page.evaluate(() => ({
  title: document.title,
  route: document.body.className,
  scrollH: document.documentElement.scrollHeight,
  loaderDone: document.querySelector('#exLoader')?.classList.contains('done') ?? null,
  fallback: document.querySelector('#exFallback') ? !document.querySelector('#exFallback').hidden : null,
  visibleCount: document.querySelector('#exVisibleCount')?.textContent ?? null,
}));
console.log(JSON.stringify(info));
if (logs.length) console.log(logs.slice(0, 24).join('\n'));
await browser.close();
