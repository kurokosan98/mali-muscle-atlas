import puppeteer from 'puppeteer-core';
const exe = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: ['--no-sandbox','--disable-gpu-sandbox','--enable-webgl','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=swiftshader','--window-size=1440,900'] });
const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 });
p.on('dialog', d => d.accept());
const base = 'http://127.0.0.1:4173';
await p.goto(base + '/#/plans', { waitUntil: 'load' }); await new Promise(r => setTimeout(r, 1200));
// 开始示例计划
const href = await p.evaluate(() => document.querySelector('.plan-card a[href^="#/plan/session/"]')?.getAttribute('href'));
await p.goto(base + '/' + href, { waitUntil: 'load' }); await new Promise(r => setTimeout(r, 1500));
// 标记前 3 项
await p.evaluate(() => { [...document.querySelectorAll('.se-item')].slice(0, 3).forEach((el) => el.click()); });
await new Promise(r => setTimeout(r, 1300));
await p.screenshot({ path: 'shots/plan-session.png' });
// 全部完成并结束
await p.evaluate(() => { document.querySelectorAll('.se-item:not(.done)').forEach((el) => el.click()); });
await new Promise(r => setTimeout(r, 400));
await p.click('#sessionFinish'); await new Promise(r => setTimeout(r, 1500));
await p.screenshot({ path: 'shots/plan-calendar.png' });
// 导出编辑页与移动端
await p.goto(base + '/#/plan/new', { waitUntil: 'load' }); await new Promise(r => setTimeout(r, 900));
await p.evaluate(() => document.querySelector('[data-add-ex="main"]').click()); await new Promise(r => setTimeout(r, 500));
await p.type('#pkInput', '深蹲'); await new Promise(r => setTimeout(r, 600));
await p.screenshot({ path: 'shots/plan-picker.png' });
await p.setViewport({ width: 390, height: 844 });
await p.goto(base + '/#/plans', { waitUntil: 'load' }); await new Promise(r => setTimeout(r, 900));
await p.screenshot({ path: 'shots/m-plans.png', fullPage: false });
await p.goto(base + '/#/calendar', { waitUntil: 'load' }); await new Promise(r => setTimeout(r, 900));
await p.screenshot({ path: 'shots/m-calendar.png', fullPage: false });
await b.close();
