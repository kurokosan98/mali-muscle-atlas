import puppeteer from 'puppeteer-core';
const exe = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: ['--no-sandbox','--disable-gpu-sandbox','--enable-webgl','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=swiftshader','--window-size=1440,1000'] });
const p = await b.newPage(); await p.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 2 });
for (const side of ['front', 'back']) {
  await p.goto('http://127.0.0.1:4173/#/pain' + (side === 'back' ? '?view=back' : ''), { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 1400));
  const el = await p.$('.pain-map-card');
  await el.screenshot({ path: 'shots/map-' + side + '.png' });
  // 悬停一个点位查看标签
  if (side === 'front') {
    const pt = await p.$('.pm-point[href="#/pain/P11"]');
    await pt.hover(); await new Promise(r => setTimeout(r, 500));
    await el.screenshot({ path: 'shots/map-hover.png' });
  }
}
await b.close();
