// 产品层交互回归脚本
// usage: node tools/regress.mjs [baseUrl]
import puppeteer from 'puppeteer-core';

const base = process.argv[2] || 'http://127.0.0.1:4173';
const exe = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await puppeteer.launch({
  executablePath: exe,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu-sandbox', '--enable-webgl', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1440,900'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message.slice(0, 200)));
page.on('dialog', (d) => d.accept().catch(() => {}));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
async function step(name, fn) {
  try {
    const detail = await fn();
    results.push({ name, ok: true, detail });
  } catch (e) {
    results.push({ name, ok: false, detail: String(e.message || e).slice(0, 240) });
  }
}
const go = async (hash, wait = 900) => {
  await page.goto(base + '/' + hash, { waitUntil: 'load', timeout: 60000 });
  await sleep(wait);
};
const click = async (sel, wait = 500) => {
  await page.waitForSelector(sel, { visible: true, timeout: 8000 });
  await page.click(sel);
  await sleep(wait);
};
const txt = (sel) => page.$eval(sel, (el) => el.textContent.replace(/\s+/g, ' ').trim()).catch(() => null);
const vis = (sel) => page.$eval(sel, (el) => !el.hidden && getComputedStyle(el).display !== 'none').catch(() => false);
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };

// ---------- 1. 3D 探索：区域树 / 肌肉选中 / 肌腱速查 / 模式 / 体型 / 视角 / 重置
await go('#/explore', 4200);
await step('explore.初始加载', async () => {
  const r = await page.evaluate(() => ({
    loaderDone: document.querySelector('#exLoader')?.classList.contains('done'),
    fallback: !document.querySelector('#exFallback')?.hidden,
    count: document.querySelector('#exVisibleCount')?.textContent,
    mode: document.querySelector('#exModeSeg .active')?.dataset.mode,
    view: document.querySelector('[data-view].active')?.dataset.view,
    sex: document.querySelector('[data-sex].active')?.dataset.sex,
  }));
  assert(r.loaderDone && !r.fallback, 'loader not done or fallback: ' + JSON.stringify(r));
  assert(r.mode === 'tendon' && r.view === 'front' && r.sex === 'male', 'wrong default state: ' + JSON.stringify(r));
  return r;
});
await step('explore.区域展开并聚焦 R08', async () => {
  await click('.rgroup[data-r="R08"] .rhead', 1600);
  const r = await page.evaluate(() => ({
    active: document.querySelector('.rgroup[data-r="R08"]')?.classList.contains('active'),
    expanded: document.querySelector('.rgroup[data-r="R08"] .rhead')?.getAttribute('aria-expanded'),
    clearShown: !document.querySelector('#exClearRegion')?.hidden,
    chips: document.querySelectorAll('.rgroup[data-r="R08"] .mchip').length,
  }));
  assert(r.active && r.expanded === 'true' && r.clearShown && r.chips > 0, 'region focus failed: ' + JSON.stringify(r));
  return r;
});
await step('explore.选中臀大肌（自动切肌肉模式）', async () => {
  await click('.mchip[data-m="gluteus-maximus"]', 2400);
  const r = await page.evaluate(() => ({
    inspShown: !document.querySelector('#exInspector')?.hidden,
    title: document.querySelector('.insp-title')?.textContent.trim(),
    mode: document.querySelector('#exModeSeg .active')?.dataset.mode,
    count: document.querySelector('#exVisibleCount')?.textContent,
    actions: document.querySelectorAll('.insp-ex').length,
  }));
  assert(r.inspShown && r.title === '臀大肌' && r.mode === 'muscle', 'select muscle failed: ' + JSON.stringify(r));
  return r;
});
await step('explore.关闭眉检', async () => {
  await click('[data-close-insp]', 700);
  const shown = await vis('#exInspector');
  assert(!shown, 'inspector still visible');
  return { inspectorHidden: !shown };
});
await step('explore.肌腱速查：跟腱', async () => {
  await click('#exModeSeg [data-mode="tendon"]', 700); // 肌腱速查仅在肌腱 / 骨骼模式显示
  await click('#exTendonChips [data-i="0"]', 2200);
  const r = await page.evaluate(() => ({
    inspShown: !document.querySelector('#exInspector')?.hidden,
    title: document.querySelector('.insp-title')?.textContent.trim(),
    eyebrow: document.querySelector('.insp-eyebrow')?.textContent.replace(/\s+/g, ' ').trim(),
  }));
  assert(r.inspShown && /跟腱/.test(r.title || ''), 'tendon shortcut failed: ' + JSON.stringify(r));
  return r;
});
await step('explore.切换骨骼模式', async () => {
  await click('#exModeSeg [data-mode="skeleton"]', 900);
  const r = await page.evaluate(() => ({
    mode: document.querySelector('#exModeSeg .active')?.dataset.mode,
    count: document.querySelector('#exVisibleCount')?.textContent,
    note: document.querySelector('#exModeNote')?.textContent.slice(0, 30),
    tendonQuickHidden: document.querySelector('#exTendonQuick')?.hidden,
  }));
  assert(r.mode === 'skeleton' && r.count && r.tendonQuickHidden === false, 'skeleton mode failed: ' + JSON.stringify(r));
  return r;
});
await step('explore.切换体型与视角并重置', async () => {
  await click('[data-sex="female"]', 500);
  await click('[data-view="back"]', 1200);
  const mid = await page.evaluate(() => ({
    sex: document.querySelector('[data-sex].active')?.dataset.sex,
    view: document.querySelector('[data-view].active')?.dataset.view,
  }));
  assert(mid.sex === 'female' && mid.view === 'back', 'sex/view switch failed: ' + JSON.stringify(mid));
  await click('#exReset', 1400);
  const end = await page.evaluate(() => ({
    view: document.querySelector('[data-view].active')?.dataset.view,
    inspHidden: document.querySelector('#exInspector')?.hidden,
    err: window.__app ? null : 'no app',
  }));
  assert(end.view === 'front' && end.inspHidden, 'reset failed: ' + JSON.stringify(end));
  return { mid, end };
});
await step('explore.清除区域聚焦', async () => {
  // 重新聚焦 R09 再清除
  await click('.rgroup[data-r="R08"] .rhead', 900);
  const activeBefore = await page.$eval('.rgroup[data-r="R08"]', (el) => el.classList.contains('active'));
  if (activeBefore) await click('#exClearRegion', 900);
  else { await click('.rgroup[data-r="R08"] .rhead', 900); await click('#exClearRegion', 900); }
  const r = await page.evaluate(() => ({
    active: document.querySelector('.rgroup[data-r="R08"]')?.classList.contains('active'),
    clearHidden: document.querySelector('#exClearRegion')?.hidden,
  }));
  assert(!r.active && r.clearHidden, 'clear region failed: ' + JSON.stringify(r));
  return r;
});
await step('explore.深链 ?region=R02&mode=muscle&view=back', async () => {
  await go('#/explore?region=R02&mode=muscle&view=back', 4200);
  const r = await page.evaluate(() => ({
    active: document.querySelector('.rgroup[data-r="R02"]')?.classList.contains('active'),
    mode: document.querySelector('#exModeSeg .active')?.dataset.mode,
    view: document.querySelector('[data-view].active')?.dataset.view,
    count: document.querySelector('#exVisibleCount')?.textContent,
  }));
  assert(r.active && r.mode === 'muscle' && r.view === 'back', 'deep link failed: ' + JSON.stringify(r));
  return r;
});
await step('explore.深链 ?muscle=gluteus-maximus', async () => {
  await go('#/explore?muscle=gluteus-maximus', 4200);
  const r = await page.evaluate(() => ({
    title: document.querySelector('.insp-title')?.textContent.trim(),
    mode: document.querySelector('#exModeSeg .active')?.dataset.mode,
    expanded: document.querySelector('.rgroup[data-r="R08"] .rhead')?.getAttribute('aria-expanded'),
  }));
  assert(r.title === '臀大肌' && r.mode === 'muscle', 'muscle deep link failed: ' + JSON.stringify(r));
  return r;
});

// ---------- 2. 训练动作筛选
await go('#/exercises?region=R09', 1000);
await step('exercises.区域筛选与下拉筛选联动', async () => {
  const before = await txt('.results-count');
  await page.select('[data-filter="difficulty"]', '入门');
  await sleep(900);
  const r = await page.evaluate(() => ({
    hash: location.hash,
    chips: [...document.querySelectorAll('.achip')].map((a) => a.textContent.replace(/\s+/g, ' ').trim()),
    count: document.querySelector('.results-count')?.textContent.replace(/\s+/g, ' ').trim(),
    selVal: document.querySelector('[data-filter="difficulty"]')?.value,
  }));
  assert(/difficulty=/.test(r.hash) && r.chips.some((c) => c.includes('难度：入门')), 'filter change failed: ' + JSON.stringify(r));
  assert(r.selVal === '入门', 'select value lost after re-render: ' + JSON.stringify(r));
  return { before, after: r };
});
await step('exercises.点击筛选 chip 移除条件', async () => {
  await click('.achip:last-child', 900);
  const r = await page.evaluate(() => ({
    hash: location.hash,
    hasDifficulty: /difficulty=/.test(location.hash),
    chips: [...document.querySelectorAll('.achip')].map((a) => a.textContent.replace(/\s+/g, ' ').trim()),
  }));
  assert(!r.hasDifficulty, 'chip remove failed: ' + JSON.stringify(r));
  return r;
});
await step('exercises.非法参数被忽略', async () => {
  await go('#/exercises?difficulty=beginner', 900);
  const r = await page.evaluate(() => ({
    count: document.querySelector('.results-count')?.textContent.replace(/\s+/g, ' ').trim(),
    chips: [...document.querySelectorAll('.achip')].map((a) => a.textContent.replace(/\s+/g, ' ').trim()),
  }));
  assert(/1,329\s*个动作/.test(r.count || '') && r.chips.length === 0, 'invalid query not sanitized: ' + JSON.stringify(r));
  return r;
});
await step('exercises.空态按钮', async () => {
  await go('#/exercises?region=R03&type=' + encodeURIComponent('有氧'), 900);
  const r = await page.evaluate(() => ({
    empty: !!document.querySelector('.empty-state, .empty'),
    count: document.querySelector('.results-count')?.textContent.replace(/\s+/g, ' ').trim(),
    buttons: [...document.querySelectorAll('.empty-actions a')].map((a) => a.textContent.trim()),
  }));
  assert(/0\s*个动作/.test(r.count || ''), 'empty state not shown: ' + JSON.stringify(r));
  return r;
});

await step('exercises.可用器械多选筛选', async () => {
  await go('#/exercises?gear=' + encodeURIComponent('哑铃,弹力带'), 1000);
  const r = await page.evaluate(() => ({
    chips: [...document.querySelectorAll('.achip')].map((a) => a.textContent.replace(/\s+/g, ' ').trim()),
    active: [...document.querySelectorAll('.gear-chip.active')].map((a) => a.textContent.replace(/\s+/g, ' ').trim()),
    count: document.querySelector('.results-count')?.textContent.replace(/\s+/g, ' ').trim(),
    note: document.querySelector('.context-note')?.textContent.replace(/\s+/g, ' ').trim(),
    eqs: [...document.querySelectorAll('#exList .ex-card .tagrow .tag')].map((t) => t.textContent.trim()),
  }));
  assert(r.chips.filter((c) => c.includes('可用器械')).length === 2, 'gear chips missing: ' + JSON.stringify(r));
  assert(r.active.length === 2 && /哑铃/.test(r.note || '') && /弹力带/.test(r.note || ''), 'gear filter note/active wrong: ' + JSON.stringify(r));
  const bad = r.eqs.filter((t) => !['哑铃', '弹力带', '徒手'].includes(t) && /^(哑铃|弹力带|徒手|杠铃|绳索|固定器械|壶铃|健身球)$/.test(t));
  assert(!bad.length, 'gear filter leaked other equipment: ' + JSON.stringify(bad));
  return { count: r.count, active: r.active, chips: r.chips };
});
await step('exercises.点击器械 chip 添加与取消', async () => {
  await go('#/exercises', 1000);
  const href = await page.evaluate(() => [...document.querySelectorAll('.gear-chip')].find((a) => /哑铃/.test(a.textContent))?.getAttribute('href'));
  assert(href && /gear=/.test(href), 'gear chip href missing: ' + href);
  await page.goto(base + '/' + href, { waitUntil: 'load' }); await sleep(900);
  const on = await page.evaluate(() => ({ hash: location.hash, active: document.querySelectorAll('.gear-chip.active').length, count: document.querySelector('.results-count')?.textContent.replace(/\s+/g, ' ').trim() }));
  assert(/gear=/.test(on.hash) && on.active === 1, 'gear toggle on failed: ' + JSON.stringify(on));
  const off = await page.evaluate(() => document.querySelector('.gear-chip.active')?.getAttribute('href'));
  await page.goto(base + '/' + off, { waitUntil: 'load' }); await sleep(900);
  const end = await page.evaluate(() => ({ hash: location.hash, active: document.querySelectorAll('.gear-chip.active').length, count: document.querySelector('.results-count')?.textContent.replace(/\s+/g, ' ').trim() }));
  assert(!/gear=/.test(end.hash) && end.active === 0, 'gear toggle off failed: ' + JSON.stringify(end));
  return { on, end };
});
await step('exercises.加载更多动作', async () => {
  await go('#/exercises', 1000);
  const before = await page.$$eval('#exList .ex-card', (els) => els.length);
  assert(before === 24, 'initial batch should be 24, got ' + before);
  const totalText = await txt('.results-count');
  await click('[data-more]', 1100);
  const after = await page.evaluate(() => ({ n: document.querySelectorAll('#exList .ex-card').length, hash: location.hash, more: !!document.querySelector('[data-more]') }));
  assert(after.n === 48 && /limit=48/.test(after.hash) && after.more, 'load more failed: ' + JSON.stringify(after) + ' before=' + before);
  return { before, after: { n: after.n, hash: after.hash }, totalText };
});
await step('exercise.精选动作演示卡片', async () => {
  await go('#/exercise/dumbbell-curl', 1200);
  const r = await page.evaluate(() => {
    const img = document.querySelector('.demo-card .demo-media img');
    return {
      title: document.querySelector('h1')?.textContent.trim(),
      hasDemo: !!document.querySelector('.demo-card'), gif: img?.getAttribute('src'), w: img?.naturalWidth, h: img?.naturalHeight,
      text: document.querySelector('.demo-card')?.textContent.replace(/\s+/g, ' ').trim(),
      mistakes: document.querySelectorAll('.mistake').length,
    };
  });
  assert(r.hasDemo && /0294\.gif$/.test(r.gif || '') && r.w === 180 && r.h === 180, 'curated demo failed: ' + JSON.stringify(r));
  assert(!/Gym visual|©|版权|演示取自/.test(r.text || '') && r.mistakes >= 2, 'demo card should be clean / mistakes wrong: ' + JSON.stringify({ ...r, text: (r.text || '').slice(0, 100) }));
  return r;
});
await step('exercise.数据集动作详情（演示+步骤）', async () => {
  await go('#/exercise/ds-0001', 1200);
  const r = await page.evaluate(() => {
    const img = document.querySelector('.demo-card .demo-media img');
    return {
      title: document.querySelector('h1')?.textContent.trim(),
      gif: img?.getAttribute('src'), w: img?.naturalWidth,
      steps: document.querySelectorAll('.step-list li').length,
      tags: [...document.querySelectorAll('.head-tags .tag')].map((t) => t.textContent.trim()),
      hasCues: !!document.querySelector('.cue-list'),
      related: document.querySelectorAll('.rel-ex-item').length,
      clean: !/Gym visual|©/.test(document.querySelector('.demo-card')?.textContent || ''),
    };
  });
  assert(r.title === '3/4 仰卧起坐' && /0001\.gif$/.test(r.gif || '') && r.w === 180 && r.steps >= 4, 'dataset detail failed: ' + JSON.stringify(r));
  assert(r.tags.includes('开源数据集') && r.clean, 'dataset tags or demo card cleanliness wrong: ' + JSON.stringify(r));
  return r;
});
await step('exercise.中文动作名与相近动作说明', async () => {
  await go('#/exercise/ds-0025', 1200);
  const a = await page.evaluate(() => ({
    h1: document.querySelector('h1')?.textContent.trim(),
    demo: document.querySelector('.demo-card')?.textContent.replace(/\s+/g, ' ').trim(),
    rel: [...document.querySelectorAll('.rel-ex-item b')].map((b) => b.textContent.trim()),
  }));
  assert(a.h1 === '杠铃卧推' && !/演示取自/.test(a.demo || ''), 'dataset zh name failed: ' + JSON.stringify(a).slice(0, 200));
  const badRel = a.rel.filter((n) => /[a-z]{3,}/.test(n));
  assert(!badRel.length, 'related names still english: ' + JSON.stringify(badRel));
  await go('#/exercise/clamshell', 1200);
  const v = await page.evaluate(() => ({ desc: document.querySelector('.demo-desc')?.textContent.replace(/\s+/g, ' ').trim() || '', h1: document.querySelector('h1')?.textContent.trim() }));
  assert(/仰卧弹力带髋外旋/.test(v.desc) && !/[a-z]{3,}/.test(v.desc), 'variant note should be Chinese: ' + JSON.stringify(v));
  return { dsH1: a.h1, rel: a.rel.slice(0, 3), variantDesc: v.desc.slice(0, 60) };
});
await step('search.中文动作名可检索', async () => {
  await go('#/search?q=' + encodeURIComponent('杠铃卧推'), 1000);
  const r = await page.evaluate(() => ({
    links: [...document.querySelectorAll('a')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()).filter((t) => /杠铃卧推/.test(t)).slice(0, 3),
    groups: document.querySelectorAll('.sr-group, .search-group').length,
  }));
  assert(r.links.length > 0, 'search zh exercise name failed: ' + JSON.stringify(r));
  return r;
});
await step('exercise.无演示动作占位', async () => {
  await go('#/exercise/wall-angels', 1100);
  const r = await page.evaluate(() => ({
    title: document.querySelector('h1')?.textContent.trim(),
    empty: !!document.querySelector('.demo-empty'),
    text: document.querySelector('.demo-empty')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 50),
    mistakes: document.querySelectorAll('.mistake').length,
  }));
  assert(r.empty && /暂无/.test(r.text || '') && r.mistakes >= 1, 'no-demo placeholder failed: ' + JSON.stringify(r));
  return r;
});
await step('home.主视觉模型截图与统计', async () => {
  await go('#/', 1200);
  const r = await page.evaluate(() => {
    const img = document.querySelector('.hero-stage .hs-figure img');
    return {
      w: img?.naturalWidth, h: img?.naturalHeight,
      tags: [...document.querySelectorAll('.hs-tag')].map((t) => t.textContent.replace(/\s+/g, ' ').trim()),
      stats: [...document.querySelectorAll('.hero-stats dt')].map((t) => t.textContent.trim()),
      status: document.querySelector('.hero-stage .hs-badge')?.textContent.replace(/\s+/g, ' ').trim(),
    };
  });
  assert(r.w > 500 && r.h > 1000 && r.tags.length === 4 && r.stats.includes('1,329'), 'home hero failed: ' + JSON.stringify(r));
  return r;
});

await step('locator.肌肉详情定位图绿色高亮', async () => {
  await go('#/muscle/gluteus-maximus', 1300);
  const r = await page.evaluate(() => {
    const img = document.querySelector('.body-locator.loc-one img');
    return { src: img?.getAttribute('src'), w: img?.naturalWidth, h: img?.naturalHeight, band: !!document.querySelector('.bl-band'), legend: document.querySelector('.bl-legend')?.textContent.trim(), side: document.querySelector('.bl-side-tag')?.textContent.trim(), caption: document.querySelector('.bl-note')?.textContent.replace(/\s+/g, ' ').trim() };
  });
  assert(r.src && /s-[0-9a-f]{8}\.webp$/.test(r.src) && r.w > 0 && !r.band, 'muscle locator wrong: ' + JSON.stringify(r));
  assert(/绿色/.test(r.legend || '') && /臀大肌/.test(r.caption || '') && r.side === '背面', 'muscle locator text wrong: ' + JSON.stringify(r));
  return r;
});
await step('locator.动作详情主目标肌群绿色高亮', async () => {
  await go('#/exercise/dumbbell-curl', 1300);
  const r = await page.evaluate(() => {
    const img = document.querySelector('.body-locator.loc-one img');
    return { w: img?.naturalWidth, src: img?.getAttribute('src'), caption: document.querySelector('.bl-note')?.textContent.replace(/\s+/g, ' ').trim(), band: !!document.querySelector('.bl-band') };
  });
  assert(r.w > 0 && !r.band && /主目标肌群/.test(r.caption || '') && /肱二头肌/.test(r.caption || ''), 'exercise locator wrong: ' + JSON.stringify(r));
  return r;
});
await step('locator.无目标肌群动作兜底图', async () => {
  await go('#/exercise/ds-1160', 1300);
  const r = await page.evaluate(() => ({ plain: !!document.querySelector('.body-locator.loc-plain'), imgs: [...document.querySelectorAll('.body-locator.loc-plain img')].map((i) => i.naturalWidth), caption: document.querySelector('.body-locator .bl-note')?.textContent.trim() }));
  assert(r.plain && r.imgs.length === 2 && r.imgs.every((w) => w > 0), 'plain locator fallback wrong: ' + JSON.stringify(r));
  return r;
});

await step('about.动作演示版权声明位于边界与声明', async () => {
  await go('#/about', 1000);
  const r = await page.evaluate(() => ({
    legal: document.querySelector('#about-disclaimer')?.textContent || '',
    data: document.querySelector('#about-data')?.textContent || '',
    footerLink: [...document.querySelectorAll('.ftr-col a')].map((a) => ({ t: a.textContent.trim(), h: a.getAttribute('href') })).find((x) => /动作演示版权/.test(x.t)),
  }));
  assert(/Gym visual/.test(r.legal) && /gymvisual\.com/.test(r.legal) && /Gym visual/.test(r.data), 'about copyright clause missing: ' + JSON.stringify(r).slice(0, 200));
  assert(r.footerLink && /about-data/.test(r.footerLink.h), 'footer copyright link missing: ' + JSON.stringify(r.footerLink));
  return { legalHasGym: /Gym visual/.test(r.legal), footerLink: r.footerLink };
});

await step('injuries.损伤列表、分组筛选与闭环链接', async () => {
  await go('#/injuries', 1200);
  const a = await page.evaluate(() => ({
    cards: document.querySelectorAll('.injury-card').length,
    filters: document.querySelectorAll('.injury-filter .ifl').length,
    teaser: document.querySelectorAll('.rehab-group-links .rgl').length,
    h1: document.querySelector('h1')?.textContent.trim(),
  }));
  assert(a.cards === 62 && a.filters === 14 && a.teaser === 5 && a.h1 === '运动损伤与康复参考', 'injuries list wrong: ' + JSON.stringify(a));
  await go('#/injuries?group=' + encodeURIComponent('膝部'), 900);
  const b = await page.evaluate(() => ({ cards: document.querySelectorAll('.injury-card').length, active: document.querySelector('.ifl.active')?.textContent.trim(), intro: document.querySelector('.group-intro')?.textContent || '' }));
  assert(b.cards === 9 && /膝部/.test(b.active || '') && /膝部韧带/.test(b.intro), 'injury group filter wrong: ' + JSON.stringify(b));
  return { total: a.cards, knee: b.cards };
});
await step('injury.损伤详情与关联训练', async () => {
  await go('#/injury/patellar-tendinopathy', 1100);
  const r = await page.evaluate(() => ({
    h1: document.querySelector('h1')?.textContent.trim(),
    blocks: document.querySelectorAll('.detail-main .block-title').length,
    refs: [...document.querySelectorAll('.rehab-ref')].map((x) => x.querySelector('b')?.textContent.trim()),
    points: [...document.querySelectorAll('.side-card a.link-tag[href^="#/pain/"]')].map((x) => x.textContent.trim()),
    source: /运动损伤解剖学/.test(document.querySelector('.source-note')?.textContent || ''),
  }));
  assert(r.h1 === '髌腱炎（跳跃膝）' && r.blocks >= 5 && r.refs.length === 3 && r.refs.includes('平衡板站立/深蹲'), 'injury detail wrong: ' + JSON.stringify(r));
  assert(r.points.includes('膝前侧') && r.source, 'injury detail relations/source wrong: ' + JSON.stringify(r));
  return { refs: r.refs, points: r.points };
});
await step('rehab.康复训练列表与详情', async () => {
  await go('#/rehab', 1200);
  const a = await page.evaluate(() => ({
    cards: document.querySelectorAll('.rehab-card').length,
    sections: [...document.querySelectorAll('.rehab-section')].map((s) => s.querySelectorAll('.rehab-card').length),
    h1: document.querySelector('h1')?.textContent.trim(),
  }));
  assert(a.cards === 38 && a.h1 === '康复训练参考' && a.sections.join(',') === '4,9,2,10,13', 'rehab list wrong: ' + JSON.stringify(a));
  await go('#/rehab/deadlift', 1100);
  const b = await page.evaluate(() => ({
    h1: document.querySelector('h1')?.textContent.trim(),
    steps: document.querySelectorAll('.step-list li').length,
    cues: document.querySelectorAll('.cue-list li').length,
    rows: document.querySelectorAll('.ana-table tbody tr').length,
    used: [...document.querySelectorAll('.injury-mini b')].map((x) => x.textContent.trim()),
  }));
  assert(b.h1 === '硬拉' && b.steps >= 2 && b.cues >= 2 && b.rows >= 1 && b.used.length >= 1, 'rehab detail wrong: ' + JSON.stringify(b));
  return { list: a.sections, detail: b };
});
await step('pain.点位结果关联运动损伤与入口', async () => {
  await go('#/pain/P17', 1100);
  const r = await page.evaluate(() => ({
    title: document.querySelector('h1')?.textContent.trim(),
    inj: [...document.querySelectorAll('.related-injuries .injury-mini b')].map((x) => x.textContent.trim()),
    more: document.querySelector('.related-injuries .btn')?.getAttribute('href'),
  }));
  assert(r.inj.length >= 5 && r.inj.includes('髌腱炎（跳跃膝）') && r.more === '#/injuries', 'pain result related injuries wrong: ' + JSON.stringify(r));
  await go('#/pain', 1000);
  const e = await page.evaluate(() => ({ entry: !!document.querySelector('.pain-injury-entry'), links: [...document.querySelectorAll('.pain-injury-entry a')].map((a) => a.getAttribute('href')) }));
  assert(e.entry && e.links.includes('#/injuries') && e.links.includes('#/rehab'), 'pain entry wrong: ' + JSON.stringify(e));
  return { injuries: r.inj.length, entry: e.links };
});
await step('search.损伤与康复训练可检索', async () => {
  await go('#/search?q=' + encodeURIComponent('跟腱'), 1000);
  const r = await page.evaluate(() => ({
    groups: [...document.querySelectorAll('.sr-group .block-title')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()),
    links: [...document.querySelectorAll('.sr-item')].map((a) => a.getAttribute('href')),
  }));
  assert(r.links.some((h) => /#\/injury\/achilles/.test(h || '')) && r.groups.some((g) => /运动损伤/.test(g)), 'search injuries failed: ' + JSON.stringify(r).slice(0, 200));
  return { groups: r.groups };
});

// ---------- 个人训练计划模块
await step('plan.示例计划与页签入口', async () => {
  await go('#/plans', 1200);
  const r = await page.evaluate(() => ({
    h1: document.querySelector('h1')?.textContent.trim(),
    navActive: document.querySelector('.main-nav a.active')?.textContent.trim(),
    cards: [...document.querySelectorAll('.plan-card')].map((c) => ({ name: c.querySelector('.pc-name')?.textContent.trim(), stats: [...c.querySelectorAll('.pc-stat b')].map((b) => b.textContent.trim()) })),
    tabs: [...document.querySelectorAll('.plan-tabs a')].map((a) => a.textContent.trim()),
  }));
  assert(r.h1 === '个人训练计划' && r.navActive === '训练计划', 'plans header/nav wrong: ' + JSON.stringify(r));
  assert(r.cards.length === 1 && /全身入门训练/.test(r.cards[0].name) && r.cards[0].stats.join('/') === '2/4/3/22', 'sample plan wrong: ' + JSON.stringify(r.cards));
  assert(r.tabs.length === 2, 'tabs missing');
  return { cards: r.cards, tabs: r.tabs };
});
await step('plan.新建计划、选择动作、设置组数与保存', async () => {
  await click('a[href="#/plan/new"]', 900);
  await page.type('#edName', '回归测试计划');
  // 主训练：添加两个动作（一力量一次数型 + 一稳定时间型）
  await click('[data-add-ex="main"]', 400);
  const maskOpen = await page.evaluate(() => !document.querySelector('#pickMask')?.hidden);
  assert(maskOpen, 'picker did not open');
  await page.evaluate(() => { const i = document.querySelector('#pkInput'); i.value = "深蹲"; i.dispatchEvent(new Event('input', { bubbles: true })); }); await sleep(350);
  const pick1 = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-pick]')].find((x) => x.textContent.includes('徒手深蹲')); if (!b) return null; b.click(); return b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30); });
  assert(pick1, 'search 深蹲 no result');
  await sleep(250);
  await page.evaluate(() => { const i = document.querySelector('#pkInput'); i.value = "平板"; i.dispatchEvent(new Event('input', { bubbles: true })); }); await sleep(350);
  const pick2 = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-pick]')].find((x) => x.textContent.includes('平板')); if (!b) return null; b.click(); return b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30); });
  assert(pick2, 'search 平板 no result');
  await sleep(250);
  await click('#pkDone', 300);
  // 热身：开合跳；拉伸：靠墙小腿拉伸
  await click('[data-add-ex="warmup"]', 350);
  await page.evaluate(() => { const i = document.querySelector('#pkInput'); i.value = "开合跳"; i.dispatchEvent(new Event('input', { bubbles: true })); }); await sleep(350);
  await page.evaluate(() => document.querySelector('[data-pick]')?.click()); await sleep(200); await click('#pkDone', 250);
  await click('[data-add-ex="stretch"]', 350);
  await page.evaluate(() => { const i = document.querySelector('#pkInput'); i.value = "靠墙小腿"; i.dispatchEvent(new Event('input', { bubbles: true })); }); await sleep(350);
  await page.evaluate(() => document.querySelector('[data-pick]')?.click()); await sleep(200); await click('#pkDone', 250);
  // 校验主训练两个动作的 metric 与顺序
  const meta = await page.evaluate(() => ({
    mainItems: [...document.querySelectorAll('[data-sec-block="main"] .ed-item')].map((it) => ({ name: it.querySelector('.ed-item-name')?.textContent.trim(), badge: it.querySelector('.ed-metric-badge')?.textContent.trim(), sets: it.querySelectorAll('.ed-set-row').length })),
    warmupItems: document.querySelectorAll('[data-sec-block="warmup"] .ed-item').length,
    stretchItems: document.querySelectorAll('[data-sec-block="stretch"] .ed-item').length,
  }));
  assert(meta.mainItems.length === 2 && /徒手深蹲/.test(meta.mainItems[0].name) && /按次数/.test(meta.mainItems[0].badge) && meta.mainItems[0].sets === 3, 'main item 1 wrong: ' + JSON.stringify(meta));
  assert(/平板支撑/.test(meta.mainItems[1].name) && /按保持时间/.test(meta.mainItems[1].badge), 'time metric wrong: ' + JSON.stringify(meta));
  assert(meta.warmupItems === 1 && meta.stretchItems === 1, 'warmup/stretch counts wrong: ' + JSON.stringify(meta));
  // 修改第一组数值 + 加一组 + 调整顺序（把平板支撑上移再下移回来）
  await page.evaluate(() => {
    const it = [...document.querySelectorAll('[data-sec-block="main"] .ed-item')].find((x) => x.textContent.includes('徒手深蹲'));
    const setInput = (field, v) => { const el = it.querySelector('input[data-field="' + field + '"]'); el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    setInput('value', 15); setInput('weight', 10); setInput('rest', 90);
  });
  await page.evaluate(() => { const it = [...document.querySelectorAll('[data-sec-block="main"] .ed-item')].find((x) => x.textContent.includes('徒手深蹲')); it.querySelector('[data-add-set]')?.click(); });
  await sleep(250);
  const setsAfter = await page.$$eval('[data-sec-block="main"] .ed-item', (its) => its.filter((x) => x.textContent.includes('徒手深蹲'))[0].querySelectorAll('.ed-set-row').length);
  assert(setsAfter === 4, 'add set failed: ' + setsAfter);
  // 上移第二项，再下移还原
  await page.evaluate(() => { const it = [...document.querySelectorAll('[data-sec-block="main"] .ed-item')][1]; it.querySelector('[data-move-up]')?.click(); });
  await sleep(250);
  const order1 = await page.$$eval('[data-sec-block="main"] .ed-item .ed-item-name', (els) => els.map((e) => e.textContent.trim()));
  assert(/平板支撑/.test(order1[0]), 'move up failed: ' + JSON.stringify(order1));
  await page.evaluate(() => { const it = [...document.querySelectorAll('[data-sec-block="main"] .ed-item')][0]; it.querySelector('[data-move-down]')?.click(); });
  await sleep(250);
  const order2 = await page.$$eval('[data-sec-block="main"] .ed-item .ed-item-name', (els) => els.map((e) => e.textContent.trim()));
  assert(/徒手深蹲/.test(order2[0]), 'move down failed: ' + JSON.stringify(order2));
  // 保存
  await click('[data-save]', 1100);
  const after = await page.evaluate(() => ({ hash: location.hash, names: [...document.querySelectorAll('.pc-name')].map((x) => x.textContent.trim()) }));
  assert(/#\/plans/.test(after.hash) && after.names.length === 2 && after.names.includes('回归测试计划'), 'save plan failed: ' + JSON.stringify(after));
  return { meta, setsAfter, after };
});
await step('plan.编辑计划并持久化', async () => {
  const editHref = await page.evaluate(() => { const c = [...document.querySelectorAll('.plan-card')].find((x) => x.textContent.includes('回归测试计划')); return c?.querySelector('a[href^="#/plan/edit/"]')?.getAttribute('href'); });
  assert(editHref, 'edit link missing');
  await page.goto(base + '/' + editHref, { waitUntil: 'load' }); await sleep(1100);
  const pre = await page.evaluate(() => ({ name: document.querySelector('#edName')?.value, sets: [...document.querySelectorAll('[data-sec-block="main"] .ed-set-row')].length }));
  assert(pre.name === '回归测试计划' && pre.sets === 7, 'edit preload wrong: ' + JSON.stringify(pre));
  await page.evaluate(() => { const i = document.querySelector('#edName'); i.value = '回归测试计划·改'; i.dispatchEvent(new Event('input', { bubbles: true })); });
  await click('[data-save]', 1100);
  await page.reload({ waitUntil: 'load' }); await sleep(1000);
  const names = await page.$$eval('.pc-name', (els) => els.map((e) => e.textContent.trim()));
  assert(names.includes('回归测试计划·改'), 'edit persist failed: ' + JSON.stringify(names));
  return { pre, names };
});
await step('plan.训练中流程：计时、打卡、结束保存', async () => {
  const sessHref = await page.evaluate(() => { const c = [...document.querySelectorAll('.plan-card')].find((x) => x.textContent.includes('回归测试计划·改')); return c?.querySelector('a[href^="#/plan/session/"]')?.getAttribute('href'); });
  await page.goto(base + '/' + sessHref, { waitUntil: 'load' }); await sleep(1200);
  const t0 = await txt('#sessionTimer');
  const total = await page.$$eval('.se-item', (els) => els.length);
  assert(/^\d{2}:\d{2}:\d{2}$/.test(t0 || ''), 'timer format wrong: ' + t0);
  assert(total === 4, 'session item count should be 4, got ' + total);
  await sleep(1300);
  const t1 = await txt('#sessionTimer');
  assert(t1 !== t0, 'timer not ticking: ' + t0 + ' -> ' + t1);
  // 标记第一项完成再取消
  await click('.se-item', 350);
  const p1 = await page.evaluate(() => ({ done: document.querySelectorAll('.se-item.done').length, text: document.querySelector('#sessionProgressText')?.textContent.trim(), sec: document.querySelector('[data-sec-count="main"]')?.textContent.trim() }));
  assert(p1.done === 1 && /^1 \/ 4/.test(p1.text || ''), 'toggle done failed: ' + JSON.stringify(p1));
  await click('.se-item', 350);
  const p0 = await page.evaluate(() => document.querySelectorAll('.se-item.done').length);
  assert(p0 === 0, 'un-toggle failed');
  // 全部标记完成
  await page.evaluate(() => { document.querySelectorAll('.se-item').forEach((b) => b.click()); });
  await sleep(400);
  const pAll = await page.evaluate(() => ({ done: document.querySelectorAll('.se-item.done').length, text: document.querySelector('#sessionProgressText')?.textContent.trim(), bar: document.querySelector('#sessionBar')?.style.width }));
  assert(pAll.done === 4 && /^4 \/ 4/.test(pAll.text || '') && pAll.bar === '100%', 'mark all failed: ' + JSON.stringify(pAll));
  const beforeFinish = await page.evaluate(() => ({ hash: location.hash }));
  await click('#sessionFinish', 1400);
  const fin = await page.evaluate(() => ({ hash: location.hash, banner: document.querySelector('.save-banner')?.textContent.trim(), logs: document.querySelectorAll('.log-card').length }));
  assert(/#\/calendar\?date=/.test(fin.hash) && /已保存/.test(fin.banner || '') && fin.logs >= 1, 'finish save failed: ' + JSON.stringify(fin) + ' prev=' + beforeFinish.hash);
  return { t0, t1, total, pAll, fin };
});
await step('plan.日历记录与当日详情（组数/次数或保持时间/重量/组间歇）', async () => {
  const r = await page.evaluate(() => {
    const log = document.querySelector('.log-card');
    const tables = [...document.querySelectorAll('.log-card .log-sets')];
    const rows = tables.map((t) => [...t.querySelectorAll('tbody tr')].map((tr) => [...tr.querySelectorAll('td')].map((td) => td.textContent.trim())));
    const heads = tables.map((t) => [...t.querySelectorAll('thead th')].map((th) => th.textContent.trim()));
    return {
      calRec: document.querySelectorAll('.cal-cell.has-rec').length,
      todayRec: document.querySelector('.cal-cell.today')?.classList.contains('has-rec'),
      name: log?.querySelector('.log-head b')?.textContent.trim(),
      meta: log?.querySelector('.log-meta')?.textContent.replace(/\s+/g, ' ').trim(),
      secTitles: [...document.querySelectorAll('.log-sec-title')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()),
      rows, heads,
      itemNames: [...document.querySelectorAll('.log-item-head b')].map((b) => b.textContent.trim()),
    };
  });
  assert(r.calRec >= 1 && r.todayRec, 'calendar record mark missing: ' + JSON.stringify({ calRec: r.calRec, todayRec: r.todayRec }));
  assert(r.name === '回归测试计划·改' && /完成 4\/4 项/.test(r.meta || ''), 'log card head wrong: ' + JSON.stringify({ name: r.name, meta: r.meta }));
  assert(r.itemNames.length === 4, 'log items wrong: ' + JSON.stringify(r.itemNames));
  assert(r.rows.flat().some((row) => row[1] === '15 次' && row[2] === '10' && row[3] === '90 秒'), 'edited set detail missing: ' + JSON.stringify(r.rows));
  assert(r.rows.flat().some((row) => row[1] === '30 秒'), 'time set detail missing: ' + JSON.stringify(r.rows.flat()));
  assert(r.heads.some((h) => h.includes('保持时间（秒）')) && r.heads.some((h) => h.includes('次数')) && r.heads.every((h) => h.includes('重量（kg）') && h.includes('组间歇（秒）')), 'table heads wrong: ' + JSON.stringify(r.heads));
  assert(r.secTitles.some((t) => /热身/.test(t)) && r.secTitles.some((t) => /主训练/.test(t)) && r.secTitles.some((t) => /拉伸/.test(t)), 'sections missing: ' + JSON.stringify(r.secTitles));
  // 点击一个无记录日期 → 空态
  const emptyDate = await page.evaluate(() => {
    const cells = [...document.querySelectorAll('.cal-cell:not(.blank)')];
    const t = cells.find((c) => !c.classList.contains('has-rec') && !c.classList.contains('selected'));
    return t?.getAttribute('href');
  });
  assert(emptyDate, 'no empty date cell');
  await page.goto(base + '/' + emptyDate, { waitUntil: 'load' }); await sleep(900);
  const empty = await page.evaluate(() => ({ empty: !!document.querySelector('.cal-empty'), text: document.querySelector('.cal-empty')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 30), selected: document.querySelectorAll('.cal-cell.selected').length }));
  assert(empty.empty && empty.selected === 1, 'empty date detail wrong: ' + JSON.stringify(empty));
  // 回到有记录的今天
  await go('#/calendar', 900);
  const back = await page.evaluate(() => ({ logs: document.querySelectorAll('.log-card').length, link: document.querySelector('.cal-empty a')?.getAttribute('href') }));
  assert(back.logs >= 1, 'today log lost');
  return { rows: r.rows, heads: r.heads, secTitles: r.secTitles };
});
await step('plan.复制与删除计划', async () => {
  await go('#/plans', 1000);
  const before = await page.$$eval('.plan-card', (els) => els.length);
  const dupHref = await page.evaluate(() => { const c = [...document.querySelectorAll('.plan-card')].find((x) => x.textContent.includes('全身入门训练')); return c?.querySelector('[data-dup]')?.getAttribute('data-dup'); });
  await page.evaluate((id) => document.querySelector('[data-dup="' + id + '"]')?.click(), dupHref);
  await sleep(900);
  const mid = await page.evaluate(() => ({ n: document.querySelectorAll('.plan-card').length, names: [...document.querySelectorAll('.pc-name')].map((x) => x.textContent.trim()) }));
  assert(mid.n === before + 1 && mid.names.some((n) => /副本/.test(n)), 'duplicate failed: ' + JSON.stringify(mid));
  // 删除副本
  await page.evaluate(() => { const c = [...document.querySelectorAll('.plan-card')].find((x) => /副本/.test(x.textContent)); c?.querySelector('[data-del]')?.click(); });
  await sleep(900);
  const end = await page.$$eval('.plan-card', (els) => els.length);
  assert(end === before, 'delete duplicate failed: ' + end + ' vs ' + before);
  return { before, mid: mid.n, end };
});

// ---------- 移动端：弹层 / 抽屉关闭兼容
await step('mobile.顶栏菜单开合与外部点击关闭', async () => {
  await page.setViewport({ width: 390, height: 844 });
  await go('#/', 900);
  await click('#hdrMenuBtn', 350);
  let r = await page.evaluate(() => ({ open: document.querySelector('.main-nav').classList.contains('open'), expanded: document.querySelector('#hdrMenuBtn').getAttribute('aria-expanded'), display: getComputedStyle(document.querySelector('.main-nav')).display }));
  assert(r.open && r.expanded === 'true' && r.display !== 'none', 'mobile menu open failed: ' + JSON.stringify(r));
  await page.mouse.click(330, 700); await sleep(350);
  r = await page.evaluate(() => ({ open: document.querySelector('.main-nav').classList.contains('open'), expanded: document.querySelector('#hdrMenuBtn').getAttribute('aria-expanded') }));
  assert(!r.open && r.expanded === 'false', 'mobile menu outside-close failed: ' + JSON.stringify(r));
  await page.setViewport({ width: 1440, height: 900 });
});
await step('mobile.3D 探索抽屉可关闭（X / 遮罩 / Esc）与眉检关闭', async () => {
  await page.setViewport({ width: 390, height: 844 });
  await go('#/explore', 4200);
  await click('#exLeftToggle', 550);
  let r = await page.evaluate(() => {
    const b = document.querySelector('#exLeftClose'); const rect = b.getBoundingClientRect();
    return { open: document.querySelector('#exLeft').classList.contains('open'), scrim: !document.querySelector('#exScrim').hidden, display: getComputedStyle(b).display, w: rect.width, h: rect.height, right: innerWidth - rect.right, top: rect.top };
  });
  assert(r.open && r.scrim && r.display !== 'none' && r.w >= 36 && r.h >= 36 && r.top >= 0 && r.right >= 0, 'drawer open/close-btn failed: ' + JSON.stringify(r));
  await click('#exLeftClose', 650);
  let c = await page.evaluate(() => ({ open: document.querySelector('#exLeft').classList.contains('open'), scrimHidden: document.querySelector('#exScrim').hidden }));
  assert(!c.open && c.scrimHidden, 'drawer close-btn failed: ' + JSON.stringify(c));
  await click('#exLeftToggle', 550); await page.mouse.click(365, 420); await sleep(450);
  c = await page.evaluate(() => ({ open: document.querySelector('#exLeft').classList.contains('open'), scrimHidden: document.querySelector('#exScrim').hidden }));
  assert(!c.open && c.scrimHidden, 'drawer scrim-close failed: ' + JSON.stringify(c));
  await click('#exLeftToggle', 550); await page.keyboard.press('Escape'); await sleep(450);
  c = await page.evaluate(() => ({ open: document.querySelector('#exLeft').classList.contains('open'), scrimHidden: document.querySelector('#exScrim').hidden }));
  assert(!c.open && c.scrimHidden, 'drawer Esc-close failed: ' + JSON.stringify(c));
  // 从抽屉选中肌肉后自动收起，眉检可通过关闭按钮关闭
  await click('#exLeftToggle', 550);
  await click('.rgroup[data-r="R08"] .rhead', 1100);
  await click('.mchip[data-m="gluteus-maximus"]', 2400);
  let s = await page.evaluate(() => ({ insp: !document.querySelector('#exInspector').hidden, drawer: document.querySelector('#exLeft').classList.contains('open'), scrimHidden: document.querySelector('#exScrim').hidden }));
  assert(s.insp && !s.drawer && s.scrimHidden, 'drawer auto close/inspector failed: ' + JSON.stringify(s));
  const closeRect = await page.evaluate(() => { const b = document.querySelector('#exInspector [data-close-insp]'); const r = b.getBoundingClientRect(); return { w: r.width, h: r.height, top: r.top, right: innerWidth - r.right, bottom: innerHeight - r.bottom }; });
  assert(closeRect.w >= 26 && closeRect.top >= 0 && closeRect.right >= 0, 'inspector close btn off-screen: ' + JSON.stringify(closeRect));
  await click('#exInspector [data-close-insp]', 800);
  s = await page.evaluate(() => document.querySelector('#exInspector').hidden);
  assert(s, 'inspector close failed');
  await page.setViewport({ width: 1440, height: 900 });
});
await step('mobile.纠错弹窗小屏可关闭且不被截断', async () => {
  await page.setViewport({ width: 390, height: 600 });
  await go('#/about', 900);
  await click('#siteHeader [data-fix]', 550);
  let r = await page.evaluate(() => {
    const m = document.querySelector('#fixModal'); const c = m.querySelector('.modal-close'); const b = c.getBoundingClientRect();
    return { shown: !m.hidden, locked: document.body.classList.contains('modal-open'), w: b.width, h: b.height, top: b.top, right: innerWidth - b.right, overflowY: getComputedStyle(m).overflowY };
  });
  assert(r.shown && r.locked && r.w >= 36 && r.h >= 36 && r.top >= 0 && r.right >= 0, 'fix modal small-screen failed: ' + JSON.stringify(r));
  await click('#fixModal .modal-close', 450);
  let c = await page.evaluate(() => ({ hidden: document.querySelector('#fixModal').hidden, locked: document.body.classList.contains('modal-open') }));
  assert(c.hidden && !c.locked, 'fix modal close failed: ' + JSON.stringify(c));
  // 提交后「我知道了」关闭
  await click('#siteHeader [data-fix]', 450);
  await page.type('#fixModal textarea', '移动端弹窗关闭测试');
  await click('#fixForm button[type="submit"]', 450);
  const done = await page.evaluate(() => { const b = document.querySelector('#fixDone [data-modal-close]'); const r = b.getBoundingClientRect(); return { shown: !document.querySelector('#fixDone').hidden, w: r.width, h: r.height, top: r.top }; });
  assert(done.shown && done.w > 0 && done.top < 600, 'fix done view not visible: ' + JSON.stringify(done));
  await page.evaluate(() => document.querySelector('#fixDone [data-modal-close]').click()); await sleep(350);
  c = await page.evaluate(() => document.querySelector('#fixModal').hidden);
  assert(c, 'fix done close failed');
  await page.setViewport({ width: 1440, height: 900 });
});
await step('mobile.训练计划动作选择弹层可关闭（X / 遮罩 / Esc）', async () => {
  await page.setViewport({ width: 390, height: 700 });
  await go('#/plan/new', 1000);
  await click('[data-add-ex="main"]', 500);
  const r = await page.evaluate(() => {
    const box = document.querySelector('.pick-box').getBoundingClientRect(); const c = document.querySelector('#pkClose').getBoundingClientRect(); const d = document.querySelector('#pkDone').getBoundingClientRect();
    return { open: !document.querySelector('#pickMask').hidden, boxTop: box.top, boxBottom: box.bottom, vh: innerHeight, closeW: c.width, closeH: c.height, closeTop: c.top, doneBottom: d.bottom };
  });
  assert(r.open && r.closeW >= 36 && r.closeH >= 36 && r.closeTop >= 0 && r.boxTop >= 0 && r.boxBottom <= r.vh + 1 && r.doneBottom <= r.vh + 1, 'picker mobile layout failed: ' + JSON.stringify(r));
  await click('#pkClose', 400);
  let c = await page.evaluate(() => ({ hidden: document.querySelector('#pickMask').hidden, overflow: document.body.style.overflow }));
  assert(c.hidden && c.overflow === '', 'picker close-btn failed: ' + JSON.stringify(c));
  await click('[data-add-ex="main"]', 450); await page.mouse.click(195, 8); await sleep(350);
  c = await page.evaluate(() => document.querySelector('#pickMask').hidden);
  assert(c, 'picker mask close failed');
  await click('[data-add-ex="main"]', 400); await page.keyboard.press('Escape'); await sleep(350);
  c = await page.evaluate(() => document.querySelector('#pickMask').hidden);
  assert(c, 'picker Esc close failed');
  await page.setViewport({ width: 1440, height: 900 });
});

// ---------- 3. 疼痛点位
await go('#/pain', 800);
await step('pain.点击人体点位跳转结果页', async () => {
  const before = await page.evaluate(() => location.hash);
  await click('.pm-point', 900);
  const r = await page.evaluate(() => ({ hash: location.hash, title: document.title, muscles: document.querySelectorAll('.pm-muscle, .cand-muscle, .mc-item').length, h1: document.querySelector('h1')?.textContent.trim() }));
  assert(/#\/pain\/P\d+/.test(r.hash), 'point click failed: ' + JSON.stringify(r) + ' before=' + before);
  return r;
});
await step('pain.正/背面切换', async () => {
  await go('#/pain?view=back', 800);
  const r = await page.evaluate(() => ({
    active: document.querySelector('.side-seg .active')?.textContent.trim(),
    points: document.querySelectorAll('.pm-point').length,
    now: document.querySelector('.pm-now, .map-now')?.textContent.trim(),
  }));
  assert(r.points > 0, 'back view empty: ' + JSON.stringify(r));
  return r;
});

// ---------- 4. 搜索
await step('search.顶栏搜索提交', async () => {
  await go('#/', 800);
  await page.type('#hdrSearchInput', '臀桥');
  await page.keyboard.press('Enter');
  await sleep(900);
  const r = await page.evaluate(() => ({
    hash: location.hash,
    h1: document.querySelector('h1')?.textContent.trim(),
    groups: [...document.querySelectorAll('.sr-group, .search-group')].length,
    total: document.querySelector('.search-total, .results-count')?.textContent.replace(/\s+/g, ' ').trim(),
    empty: !!document.querySelector('.empty-state, .empty'),
  }));
  assert(/^#\/search\?q=/.test(r.hash) && r.h1 === '搜索', 'header search failed: ' + JSON.stringify(r));
  return r;
});
await step('search.无结果空态', async () => {
  await go('#/search?q=' + encodeURIComponent('zzzz不存在的词'), 800);
  const r = await page.evaluate(() => ({
    h1: document.querySelector('h1')?.textContent.trim(),
    empty: !!document.querySelector('.empty-state, .empty'),
    text: document.querySelector('.empty-state, .empty')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 60),
  }));
  assert(r.empty, 'no empty state for search: ' + JSON.stringify(r));
  return r;
});

// ---------- 5. 关于页：锚点滚动 + 纠错模态
await go('#/about', 800);
await step('about.目录锚点滚动到数据来源', async () => {
  await click('a[href="#/about?sec=about-data"]', 1000);
  const r = await page.evaluate(() => {
    const el = document.querySelector('#about-data');
    const rect = el ? el.getBoundingClientRect() : null;
    return { hash: location.hash, scrollY: Math.round(window.scrollY), top: rect ? Math.round(rect.top) : null, scrollH: document.documentElement.scrollHeight };
  });
  assert(/sec=about-data/.test(r.hash) && r.scrollY > 300 && r.top !== null && r.top < 500, 'anchor scroll failed: ' + JSON.stringify(r));
  return r;
});
await step('about.纠错模态提交闭环', async () => {
  await click('[data-fix="整体内容"]', 400);
  const open = await vis('#fixModal');
  assert(open, 'modal did not open');
  await page.type('#fixModal textarea', '回归测试：示例反馈内容');
  await click('#fixForm button[type="submit"]', 500);
  const r = await page.evaluate(() => ({
    doneShown: !document.querySelector('#fixDone')?.hidden,
    id: document.querySelector('#fixDone .fix-id')?.textContent.trim(),
    entity: document.querySelector('#fixDone .fix-entity')?.textContent.trim(),
    stored: JSON.parse(localStorage.getItem('miali_feedback') || '[]').length,
  }));
  assert(r.doneShown && /^FB-/.test(r.id || '') && r.stored >= 1, 'fix submit failed: ' + JSON.stringify(r));
  await page.keyboard.press('Escape');
  await sleep(300);
  const closed = !(await vis('#fixModal'));
  assert(closed, 'modal did not close on Escape');
  return r;
});

// ---------- 6. 布局溢出检查
await step('layout.桌面无横向溢出', async () => {
  const out = [];
  for (const h of ['#/', '#/explore', '#/exercises', '#/exercises?muscle=gluteus-maximus', '#/exercise/glute-bridge', '#/muscle/gluteus-maximus', '#/pain', '#/pain/P04', '#/issue/rotator-cuff-related', '#/search?q=%E8%82%A9', '#/about', '#/injuries', '#/injury/patellar-tendinopathy', '#/rehab', '#/rehab/deadlift', '#/plans', '#/plan/new', '#/calendar']) {
    await go(h, 1100);
    const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    out.push({ h, overflow: r.sw - r.cw });
  }
  const bad = out.filter((x) => x.overflow > 2);
  assert(!bad.length, 'horizontal overflow: ' + JSON.stringify(bad));
  return out;
});
await step('layout.移动端 390 无横向溢出', async () => {
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
  const out = [];
  for (const h of ['#/', '#/explore', '#/exercises', '#/exercise/glute-bridge', '#/muscle/gluteus-maximus', '#/pain', '#/pain/P04', '#/issue/rotator-cuff-related', '#/search?q=%E8%82%A9', '#/about']) {
    await go(h, 1400);
    const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    out.push({ h, overflow: r.sw - r.cw });
  }
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  const bad = out.filter((x) => x.overflow > 2);
  assert(!bad.length, 'mobile horizontal overflow: ' + JSON.stringify(bad));
  return out;
});

console.log(JSON.stringify({ passed: results.filter((r) => r.ok).length, failed: results.filter((r) => !r.ok).length, errors: errors.slice(0, 12), results }, null, 1));
await browser.close();
