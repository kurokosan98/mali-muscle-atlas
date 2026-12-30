import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const exe = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: ['--no-sandbox'] });
const p = await b.newPage();
for (const f of process.argv.slice(2)) {
  const data = 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
  const r = await p.evaluate(async (src) => {
    const img = new Image(); img.src = src; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let minX = c.width, maxX = -1, minY = c.height, maxY = -1;
    const rowMin = new Array(c.height).fill(-1), rowMax = new Array(c.height).fill(-1);
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const a = d[(y * c.width + x) * 4 + 3];
      if (a > 40) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; if (rowMin[y] < 0) rowMin[y] = x; rowMax[y] = x; }
    }
    const corner = [d[3], d[(c.width - 1) * 4 + 3], d[((c.height - 1) * c.width) * 4 + 3]];
    const samples = {};
    for (const fy of [0.05, 0.08, 0.12, 0.16, 0.2, 0.26, 0.3, 0.36, 0.42, 0.46, 0.5, 0.56, 0.62, 0.7, 0.78, 0.86, 0.92, 0.96]) {
      const y = Math.round(fy * (c.height - 1));
      samples[fy] = rowMin[y] < 0 ? null : [Math.round(rowMin[y] / c.width * 1000) / 10, Math.round(rowMax[y] / c.width * 1000) / 10];
    }
    return { w: c.width, h: c.height, corner, bbox: [minX, minY, maxX, maxY], bboxPct: [minX / c.width, minY / c.height, maxX / c.width, maxY / c.height].map(v => Math.round(v * 1000) / 10), samples };
  }, data);
  console.log(f, JSON.stringify(r));
}
await b.close();
