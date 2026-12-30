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
  for (const h of ['#/', '#/explore', '#/exercises', '#/exercises?muscle=gluteus-maximus', '#/exercise/glute-bridge', '#/muscle/gluteus-maximus', '#/pain', '#/pain/P04', '#/issue/rotator-cuff-related', '#/search?q=%E8%82%A9', '#/about', '#/injuries', '#/injury/patellar-tendinopathy', '#/rehab', '#/rehab/deadlift']) {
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
