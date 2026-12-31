import { Explore3D, DISPLAY_MODES } from '../explore3d.js';
import { REGIONS, REGION_MAP, MUSCLES, MUSCLE_MAP, musclesOfRegion, exercisesForMuscle } from '../data/index.js';
import { icon, esc, tag } from '../ui.js';

const TENDON_SHORTCUTS = [
  { label: '跟腱', re: /calcaneal tendon/i },
  { label: '髌韧带', re: /patellar ligament/i },
  { label: '股四头肌腱', re: /quadriceps tendon/i },
  { label: '髂胫束', re: /iliotibial tract/i },
  { label: '足底筋膜', re: /plantar fascia/i },
  { label: '腕屈肌支持带', re: /flexor retinaculum of .*wrist/i },
  { label: '白线', re: /linea alba/i },
];

const VIEWS = [
  { id: 'front', label: '正面', key: 'F' },
  { id: 'side', label: '侧面', key: 'S' },
  { id: 'back', label: '背面', key: 'B' },
  { id: 'iso', label: '立体', key: '¾' },
];

let engine = null;
let root = null;
let domBuilt = false;
let hooks = null;
let expanding = new Set();

function buildDom() {
  root = document.getElementById('exploreRoot');
  root.innerHTML = `
    <canvas id="exCanvas" aria-label="3D 人体肌腱与肌肉模型"></canvas>
    <div class="ex-grid" aria-hidden="true"></div>
    <div class="ex-scrim" id="exScrim" hidden></div>

    <aside class="ex-left" id="exLeft" aria-label="探索导航">
      <div class="ex-left-head">
        <button type="button" class="ex-left-close" id="exLeftClose" aria-label="关闭导航面板">${icon('close')}</button>
        <div class="eyebrow"><span class="dot"></span>3D EXPLORER</div>
        <h1>3D 肌肉探索</h1>
        <p>以肌腱模式查看全身肌腱与骨骼参照，或切换到肌肉模式点击任意肌肉。</p>
      </div>
      <div class="ex-left-scroll">
        <section class="ex-sec">
          <div class="ex-sec-title"><span>${icon('layers')} 展示模式</span><span class="ex-count" id="exVisibleCount">—</span></div>
          <div class="mode-seg" id="exModeSeg" role="tablist" aria-label="展示模式">
            ${Object.entries(DISPLAY_MODES).map(([k, v]) => `<button role="tab" data-mode="${k}">${esc(v.zh)}</button>`).join('')}
          </div>
          <p class="mode-note" id="exModeNote"></p>
        </section>

        <section class="ex-sec" id="exTendonQuick">
          <div class="ex-sec-title"><span>${icon('bone')} 主要肌腱速查</span></div>
          <div class="quick-chips" id="exTendonChips">
            ${TENDON_SHORTCUTS.map((t, i) => `<button data-i="${i}">${esc(t.label)}</button>`).join('')}
          </div>
        </section>

        <section class="ex-sec">
          <div class="ex-sec-title"><span>${icon('body')} 身体区域</span><button class="mini-link" id="exClearRegion" hidden>清除聚焦</button></div>
          <div class="region-tree" id="exRegionTree">
            ${REGIONS.map((r) => `
              <div class="rgroup" data-r="${r.id}">
                <button class="rhead" data-r="${r.id}" aria-expanded="false">
                  <span class="rnum">${r.code}</span>
                  <span class="rname">${esc(r.zh)}<small>${esc(r.en)}</small></span>
                  <span class="rchev">${icon('chevronDown')}</span>
                </button>
                <div class="rmuscles" hidden>
                  ${musclesOfRegion(r.id).map((m) => `<button class="mchip" data-m="${m.id}">${esc(m.zh)}<small>${esc(m.group)}</small></button>`).join('')}
                </div>
              </div>`).join('')}
          </div>
        </section>
      </div>
      <div class="ex-left-foot">${icon('shield')}<span>模型：BodyParts3D + HRA · CC BY 4.0<br/>内容仅供科普认知，不构成医疗建议。</span></div>
    </aside>

    <button class="ex-left-toggle card" id="exLeftToggle" aria-label="展开或收起导航">${icon('layers')} 模式与区域</button>

    <aside class="ex-inspector card" id="exInspector" hidden aria-live="polite"></aside>

    <div class="ex-toolbar card" role="toolbar" aria-label="视图控制">
      <div class="vt-group">
        <span class="vt-label">视角</span>
        ${VIEWS.map((v) => `<button class="vt-btn" data-view="${v.id}" title="${v.label}（${v.key}）">${v.label}</button>`).join('')}
      </div>
      <span class="vt-sep"></span>
      <div class="vt-group">
        <span class="vt-label">体型</span>
        <button class="vt-btn" data-sex="male">男性</button>
        <button class="vt-btn" data-sex="female">女性</button>
      </div>
      <span class="vt-sep"></span>
      <button class="vt-icon" id="exReset" title="重置视角与聚焦">${icon('reset')}</button>
    </div>

    <div class="ex-hints" aria-hidden="true">
      <span>${icon('rotate')} 拖动旋转</span><span>滚轮缩放</span><span>右键 / Shift 拖动平移</span><span>单击选中 · 双击聚焦</span>
    </div>
    <div class="ex-tooltip" id="exTooltip" hidden></div>

    <div class="ex-loader" id="exLoader">
      <div class="ex-loader-in">
        <div class="eyebrow"><span class="dot"></span>LOADING ANATOMY MODEL</div>
        <h2>正在加载 3D 人体模型</h2>
        <div class="ex-loadbar"><div id="exLoadFill"></div></div>
        <p id="exLoadText">正在读取肌腱、骨骼与肌肉结构…</p>
      </div>
    </div>

    <div class="ex-fallback" id="exFallback" hidden>
      <div class="ex-fallback-in card">
        <div class="ex-empty-ico">${icon('alert')}</div>
        <h2>3D 模型暂时无法加载</h2>
        <p id="exFallbackMsg">你的浏览器或设备可能不支持 WebGL2。你仍然可以通过区域与肌肉列表查阅内容，或前往肌肉详情页了解各个结构。</p>
        <div class="ex-fallback-actions">
          <a class="btn btn-primary" href="#/exercises">浏览训练动作</a>
          <a class="btn btn-ghost" href="#/">返回首页</a>
        </div>
        <div class="ex-fallback-list" id="exFallbackList"></div>
      </div>
    </div>
  `;
  domBuilt = true;

  // ---------------- bindings
  root.querySelector('#exModeSeg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-mode]');
    if (b && engine && engine.ready) engine.applyMode(b.dataset.mode);
  });
  root.querySelector('#exTendonChips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]');
    if (b && engine && engine.ready) { engine.selectTendonByName(TENDON_SHORTCUTS[+b.dataset.i].re); closeLeftOnMobile(); }
  });
  const tree = root.querySelector('#exRegionTree');
  tree.addEventListener('click', (e) => {
    const m = e.target.closest('.mchip');
    if (m && engine && engine.ready) {
      engine.selectEntity(m.dataset.m, { focus: true });
      closeLeftOnMobile();
      return;
    }
    const h = e.target.closest('.rhead');
    if (h) {
      const g = h.closest('.rgroup');
      const r = h.dataset.r;
      // 第一次点击标题：聚焦区域；再次点击或点箭头：展开肌肉列表
      if (expanding.has(r) && !h.classList.contains('just-focused')) {
        expanding.delete(r);
        g.querySelector('.rmuscles').hidden = true;
        h.setAttribute('aria-expanded', 'false');
        // 收起分组时若该区域正处于聚焦状态，一并解除聚焦，避免高亮与列表状态不一致
        if (engine && engine.region === r) engine.focusRegion(r);
      } else {
        expanding.add(r);
        g.querySelector('.rmuscles').hidden = false;
        h.setAttribute('aria-expanded', 'true');
        if (engine && engine.ready) engine.focusRegion(r);
      }
      return;
    }
  });
  root.querySelector('#exClearRegion').addEventListener('click', () => {
    if (engine && engine.region) engine.focusRegion(engine.region);
  });
  root.querySelector('.ex-toolbar').addEventListener('click', (e) => {
    const v = e.target.closest('[data-view]');
    if (v && engine) { engine.setView(v.dataset.view); return; }
    const s = e.target.closest('[data-sex]');
    if (s && engine) { engine.setSex(s.dataset.sex); return; }
    if (e.target.closest('#exReset') && engine) { engine.resetView(); engine.clearSelection(); }
  });
  root.querySelector('#exInspector').addEventListener('click', (e) => {
    if (e.target.closest('[data-close-insp]') && engine) engine.clearSelection();
    const t = e.target.closest('[data-select-muscle]');
    if (t && engine) engine.selectEntity(t.dataset.selectMuscle, { focus: true });
  });
  root.querySelector('#exLeftToggle').addEventListener('click', () => {
    const open = root.querySelector('#exLeft').classList.contains('open');
    if (open) closeLeftOnMobile(); else openLeftOnMobile();
  });
  root.querySelector('#exLeftClose').addEventListener('click', () => closeLeftOnMobile());
  root.querySelector('#exScrim').addEventListener('click', () => closeLeftOnMobile());
  document.getElementById('exCanvas').addEventListener('dblclick', () => { closeLeftOnMobile(); });
  if (!escBound) {
    escBound = true;
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && root && !root.hidden && root.querySelector('#exLeft.open')) closeLeftOnMobile();
    });
    window.addEventListener('resize', () => { if (window.innerWidth >= 980 && root && root.querySelector('#exLeft.open')) closeLeftOnMobile(); });
  }
}

let escBound = false;

function openLeftOnMobile() {
  const el = root.querySelector('#exLeft'), sc = root.querySelector('#exScrim');
  el.classList.add('open');
  if (sc) sc.hidden = false;
}

function closeLeftOnMobile() {
  const el = root.querySelector('#exLeft'), sc = root.querySelector('#exScrim');
  el.classList.remove('open');
  if (sc) sc.hidden = true;
}

function renderRegionTree() {
  for (const g of root.querySelectorAll('.rgroup')) {
    const r = g.dataset.r;
    const open = expanding.has(r);
    g.querySelector('.rmuscles').hidden = !open;
    g.querySelector('.rhead').setAttribute('aria-expanded', String(open));
    g.classList.toggle('open', open);
  }
}

function syncModeUi(mode) {
  for (const b of root.querySelectorAll('#exModeSeg [data-mode]')) b.classList.toggle('active', b.dataset.mode === mode);
  root.querySelector('#exModeNote').textContent = DISPLAY_MODES[mode].note;
  root.querySelector('#exTendonQuick').hidden = !(mode === 'tendon' || mode === 'skeleton');
}

function syncViewUi(v) {
  for (const b of root.querySelectorAll('[data-view]')) b.classList.toggle('active', b.dataset.view === v);
}

function syncSexUi(sex) {
  for (const b of root.querySelectorAll('[data-sex]')) b.classList.toggle('active', b.dataset.sex === sex);
}

function systemKind(p) {
  if (p.s === 'skeleton') return '骨骼';
  if (p.s === 'ligaments') return /tendon|aponeuros|retinaculum|fascia|iliotibial|linea alba/i.test(p.en) ? '肌腱 / 腱膜 / 筋膜' : '韧带 / 软骨 / 椎间盘';
  return '解剖结构';
}

function renderInspector(sel) {
  const insp = root.querySelector('#exInspector');
  if (!sel) { insp.hidden = true; insp.innerHTML = ''; if (engine) engine.setLeftOpen(); return; }
  if (sel.kind === 'entity') {
    const m = sel.entity;
    const r = REGION_MAP[m.region];
    const ex = exercisesForMuscle(m.id);
    const pieceName = sel.piece ? sel.piece.zh.replace(/^[左右]/, '') : '';
    const showPart = pieceName && pieceName !== m.zh;
    insp.innerHTML = `
      <button class="insp-close" data-close-insp aria-label="关闭详情">${icon('close')}</button>
      <div class="insp-eyebrow"><span class="dot brand"></span>肌肉 · ${esc(r.code)} ${esc(r.zh)}</div>
      <h2 class="insp-title">${esc(m.zh)}</h2>
      <div class="insp-sub">${esc(m.en)}${showPart ? `<span class="insp-part">当前部位：${esc(pieceName)}</span>` : ''}</div>
      <div class="tagrow">${tag(m.group, 'soft')}${tag(m.layer, 'line')}${sel.pieces.length > 1 ? tag('左右共 ' + sel.pieces.length + ' 个结构', 'line') : ''}</div>
      <div class="insp-scroll">
        <h4>位置</h4>
        <p>${esc(m.position)}</p>
        <h4>主要功能</h4>
        <ul class="dot-list">${m.functions.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
        <h4>相关训练动作 <span class="h4-count">${ex.all.length}</span></h4>
        ${ex.all.length ? `<div class="insp-ex-list">${ex.all.slice(0, 4).map((e) => `
          <a class="insp-ex" href="#/exercise/${e.id}">
            <span class="ie-role ${ex.primary.includes(e) ? 'r-p' : ex.secondary.includes(e) ? 'r-s' : 'r-t'}">${ex.primary.includes(e) ? '主目标' : ex.secondary.includes(e) ? '协同' : '稳定'}</span>
            <span class="ie-name">${esc(e.name)}</span>
            <span class="ie-meta">${esc(e.type)} · ${esc(e.difficulty)}</span>
          </a>`).join('')}</div>` : `<p class="muted">暂未关联训练动作。</p>`}
        <p class="insp-note">${icon('info')} 结构名称与位置描述来自模型数据匹配，内容仅供科普学习，不构成医疗建议。</p>
      </div>
      <div class="insp-actions">
        <a class="btn btn-primary" href="#/muscle/${m.id}">查看完整肌肉详情 ${icon('arrowRight')}</a>
        <a class="btn btn-soft" href="#/exercises?muscle=${m.id}">在训练动作中筛选（${ex.all.length}）</a>
      </div>`;
  } else {
    const p = sel.piece;
    const sysName = ({ skeleton: '骨骼系统', ligaments: '韧带 / 肌腱系统', muscles: '肌肉系统' })[p.s] || p.s;
    insp.innerHTML = `
      <button class="insp-close" data-close-insp aria-label="关闭详情">${icon('close')}</button>
      <div class="insp-eyebrow"><span class="dot" style="background:#1B62B5"></span>${esc(systemKind(p))}</div>
      <h2 class="insp-title">${esc(sel.label || p.zh)}</h2>
      <div class="insp-sub">${esc(p.en)}</div>
      <div class="tagrow">${tag(sysName, 'soft')}${sel.pieces && sel.pieces.length > 1 ? tag('左右成对 · 已同时选中', 'line') : ''}${p.fma ? tag(p.fma, 'line') : ''}</div>
      <div class="insp-scroll">
        <h4>结构说明</h4>
        <p>该结构以 3D 模型数据中的解剖名称识别，属于<strong>${esc(systemKind(p))}</strong>。${p.s === 'ligaments' ? '肌腱与韧带连接骨骼与肌肉，把力量从肌肉传递到骨骼，并协助维持关节稳定。' : p.s === 'skeleton' ? '骨骼构成人体支架，为肌肉提供附着点，并保护内脏与维持体形。' : '可结合骨骼参照观察其位置与走行。'}</p>
        <h4>在 3D 中观察</h4>
        <ul class="dot-list">
          <li>使用视角按钮切换<strong>正面 / 侧面 / 背面</strong>，对照骨骼参照观察起止走向。</li>
          <li>切换到「肌腱」模式可突出显示全身肌腱、韧带、腱膜与筋膜。</li>
          <li>双击结构或在左侧选择对应区域，可让镜头聚焦到该部位。</li>
        </ul>
        <h4>模型来源</h4>
        <p>BodyParts3D（DBCLS）与 Human Reference Atlas（NIH HuBMAP），遵循 CC BY 4.0 许可；部分结构为依据解剖学文献构建的示意性模型。</p>
        <p class="insp-note">${icon('info')} 模型结构信息用于科普认知，不构成医疗建议。</p>
      </div>
      <div class="insp-actions">
        <a class="btn btn-primary" href="#/muscle/${nearestMuscleForPiece(p)}">查看附近肌肉详情 ${icon('arrowRight')}</a>
      </div>`;
  }
  insp.hidden = false;
  if (engine) engine.setLeftOpen();
}

function nearestMuscleForPiece(p) {
  // 找到同一区域中线附近最近的肌肉实体（仅作为探索入口）
  let best = MUSCLES[0], bd = Infinity;
  for (const m of MUSCLES) {
    const dx = Math.abs(REGION_MAP[m.region].locator.y + REGION_MAP[m.region].locator.h / 2 - (p.cM[1] / 1800 || 0));
    if (dx < bd) { bd = dx; best = m; }
  }
  return best.id;
}

function showFallback(msg) {
  root.querySelector('#exLoader').classList.add('done');
  const fb = root.querySelector('#exFallback');
  fb.hidden = false;
  if (msg) root.querySelector('#exFallbackMsg').textContent = msg;
  root.querySelector('#exFallbackList').innerHTML = REGIONS.map((r) => `<div class="fbr"><b>${r.code} ${esc(r.zh)}</b>${musclesOfRegion(r.id).map((m) => `<a href="#/muscle/${m.id}">${esc(m.zh)}</a>`).join('')}</div>`).join('');
}

async function ensureEngine() {
  if (engine) return true;
  const canvas = document.getElementById('exCanvas');
  hooks = {
    onProgress: (f) => { const el = document.getElementById('exLoadFill'); if (el) el.style.width = Math.round(f * 100) + '%'; },
    onReady: () => {
      root.querySelector('#exLoader').classList.add('done'); root.classList.add('ready');
      root.querySelector('#exVisibleCount').textContent = (engine.visibleCount || 0) + ' 个结构';
    },
    onCount: (n) => { const el = root.querySelector('#exVisibleCount'); if (el) el.textContent = n + ' 个结构'; },
    onMode: (m) => syncModeUi(m),
    onView: (v) => syncViewUi(v),
    onSex: (s) => syncSexUi(s),
    onSelect: (sel) => renderInspector(sel),
    onRegion: (rid) => {
      for (const g of root.querySelectorAll('.rgroup')) g.classList.toggle('active', g.dataset.r === rid);
      root.querySelector('#exClearRegion').hidden = !rid;
      if (rid) { expanding.add(rid); renderRegionTree(); }
      root.querySelector('#exClearRegion').textContent = rid ? '清除聚焦' : '';
    },
    leftOpen: () => window.innerWidth >= 980,
  };
  engine = new Explore3D(canvas, hooks);
  // 调试与离线素材截取（tools/capture-assets.mjs）使用
  window.__explore = engine;
  try {
    await engine.init();
    return true;
  } catch (err) {
    console.error('[explore] init failed', err);
    engine = null;
    showFallback('3D 模型加载失败：' + (err && err.message ? err.message : '未知错误') + '。你仍可通过下方列表或肌肉详情页查阅内容。');
    return false;
  }
}

export async function openExplore(app, query) {
  if (!domBuilt) buildDom();
  root.classList.remove('fallback');
  closeLeftOnMobile();
  syncViewUi('front'); syncSexUi('male');
  syncModeUi('tendon');
  renderRegionTree();
  const ok = await ensureEngine();
  root.hidden = false;

  if (!ok) { root.classList.add('fallback'); return; }

  engine.setActive(true);
  // 处理深链
  if (query.mode && DISPLAY_MODES[query.mode]) engine.applyMode(query.mode);
  if (query.view && ['front', 'side', 'back', 'iso'].includes(query.view)) engine.setView(query.view, true); else engine.setView('front', true);
  if (query.region && REGION_MAP[query.region]) {
    expanding.add(query.region); renderRegionTree();
    if (engine.region !== query.region) engine.focusRegion(query.region);
  }
  if (query.muscle && MUSCLE_MAP[query.muscle]) {
    engine.selectEntity(query.muscle, { focus: true });
    expanding.add(MUSCLE_MAP[query.muscle].region); renderRegionTree();
  } else if (!engine.selected) {
    renderInspector(null);
  } else {
    if (engine.selected.kind === 'entity') engine.selectEntity(engine.selected.id); else engine.selectPiece(engine.selected.id);
  }
  requestAnimationFrame(() => engine && engine.resize());
}

export function leaveExplore() {
  if (engine) engine.setActive(false);
}

export function refreshExploreQuery(query) {
  // 从详情页返回等场景下的轻量同步
  if (engine && engine.ready && query.muscle && MUSCLE_MAP[query.muscle]) {
    if (!engine.selected || engine.selected.id !== query.muscle) engine.selectEntity(query.muscle, { focus: true });
  }
}
