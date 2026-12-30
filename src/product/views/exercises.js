import { EXERCISES, EXERCISE_MAP, REGIONS, REGION_MAP, MUSCLE_MAP, musclesOfRegion, EXERCISE_TYPES, DIFFICULTIES, EQUIPMENTS, exerciseMediaOf } from '../data/index.js';
import { pageHead, icon, esc, tag, emptyState } from '../ui.js';

const BATCH = 24;
const GEAR_OPTIONS = EQUIPMENTS.filter((g) => g !== '徒手');

function roleOf(ex, muscleId) {
  if (!muscleId) return null;
  if (ex.targets.primary.includes(muscleId)) return 'primary';
  if (ex.targets.secondary.includes(muscleId)) return 'secondary';
  if (ex.targets.stabilizer.includes(muscleId)) return 'stabilizer';
  return null;
}

function qs(params) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== '' && v !== undefined && v !== null && v !== false) p.set(k, v);
  const s = p.toString();
  return '#/exercises' + (s ? '?' + s : '');
}

/** 解析「可用器械」多选参数（逗号分隔；徒手不需要器械、始终包含，因此不进入集合） */
function parseGear(query) {
  const raw = Array.isArray(query.gear) ? query.gear.join(',') : String(query.gear || '');
  const out = [];
  for (const g of raw.split(',').map((s) => s.trim())) {
    if (g && g !== '徒手' && EQUIPMENTS.includes(g) && !out.includes(g)) out.push(g);
  }
  return out;
}

function sanitize(query) {
  return {
    type: EXERCISE_TYPES.includes(query.type) ? query.type : '',
    difficulty: DIFFICULTIES.includes(query.difficulty) ? query.difficulty : '',
    gear: parseGear(query),
    sort: query.sort === 'name' ? 'name' : '',
  };
}

function filterExercises(query) {
  const fq = sanitize(query);
  const muscleId = MUSCLE_MAP[query.muscle] ? query.muscle : '';
  const regionId = REGION_MAP[query.region] ? query.region : '';
  let list = EXERCISES.map((ex) => ({ ex, role: roleOf(ex, muscleId) }));
  if (muscleId) list = list.filter((x) => x.role);
  else if (regionId) list = list.filter((x) => x.ex.regions.includes(regionId));
  if (fq.type) list = list.filter((x) => x.ex.type === fq.type);
  if (fq.difficulty) list = list.filter((x) => x.ex.difficulty === fq.difficulty);
  if (fq.gear.length) {
    const gs = new Set(fq.gear);
    list = list.filter((x) => x.ex.equipment === '徒手' || gs.has(x.ex.equipment));
  }
  const order = { primary: 0, secondary: 1, stabilizer: 2 };
  if (muscleId && fq.sort !== 'name') list.sort((a, b) => order[a.role] - order[b.role]);
  else if (fq.sort === 'name') list.sort((a, b) => a.ex.name.localeCompare(b.ex.name, 'zh-Hans-CN'));
  return { list, muscleId, regionId, fq };
}

function exCardHTML({ ex, role }) {
  const media = exerciseMediaOf(ex);
  const prim = ex.targets.primary.map((id) => MUSCLE_MAP[id]?.zh).filter(Boolean);
  const sec = [...ex.targets.secondary, ...ex.targets.stabilizer].map((id) => MUSCLE_MAP[id]?.zh).filter(Boolean);
  const thumb = media?.thumb
    ? `<a class="ex-thumb" href="#/exercise/${ex.id}" tabindex="-1" aria-hidden="true"><img src="${media.thumb}" alt="" width="56" height="56" loading="lazy" decoding="async" /></a>`
    : `<span class="ex-thumb ph" aria-hidden="true">${icon('train')}</span>`;
  return `<article class="ex-card card">
    <div class="ex-card-head">
      <div class="ex-card-lead">
        ${thumb}
        <div class="ex-card-title">
          <h3><a href="#/exercise/${ex.id}">${esc(ex.name)}</a>${ex.alias ? `<small>${esc(ex.alias)}</small>` : ''}</h3>
          <div class="tagrow">
            ${role ? `<span class="role-badge r-${role[0]}">${role === 'primary' ? '主目标' : role === 'secondary' ? '协同' : '稳定'}</span>` : ''}
            ${tag(ex.type, 'brand-soft')}${tag(ex.difficulty, 'line')}${tag(ex.equipment, 'line')}${ex.dataset ? tag('数据集', 'soft') : ''}
          </div>
        </div>
      </div>
      <a class="btn btn-soft btn-sm" href="#/exercise/${ex.id}">动作详情 ${icon('arrowRight')}</a>
    </div>
    <p class="ex-summary">${esc(ex.summary)}</p>
    <div class="ex-targets">
      <div class="et-row"><span class="et-label">主目标</span>${prim.length ? prim.map((n) => `<span class="et-muscle primary">${esc(n)}</span>`).join('') : `<span class="et-muscle primary">心肺 / 全身</span>`}</div>
      ${sec.length ? `<div class="et-row"><span class="et-label">协同 / 稳定</span>${sec.slice(0, 5).map((n) => `<span class="et-muscle">${esc(n)}</span>`).join('')}${sec.length > 5 ? `<span class="et-more">+${sec.length - 5}</span>` : ''}</div>` : ''}
    </div>
  </article>`;
}

export function exercisesView({ query }) {
  const { list, muscleId, regionId, fq } = filterExercises(query);
  const muscle = muscleId ? MUSCLE_MAP[muscleId] : null;
  const region = regionId ? REGION_MAP[regionId] : (muscle ? REGION_MAP[muscle.region] : null);
  const gear = fq.gear;
  const activeOpts = { region: region && !muscle ? region.id : '', muscle: muscleId, type: fq.type, difficulty: fq.difficulty, gear: gear.join(','), sort: fq.sort };

  const chips = [];
  if (muscle) chips.push({ label: `肌肉：${muscle.zh}`, href: qs({ ...activeOpts, muscle: '', region: muscle.region }) });
  else if (region) chips.push({ label: `区域：${region.code} ${region.zh}`, href: qs({ ...activeOpts, region: '' }) });
  for (const [key, label] of [['type', '类型'], ['difficulty', '难度']]) {
    if (fq[key]) chips.push({ label: `${label}：${fq[key]}`, href: qs({ ...activeOpts, [key]: '' }) });
  }
  for (const g of gear) chips.push({ label: `可用器械：${g}`, href: qs({ ...activeOpts, gear: gear.filter((x) => x !== g).join(',') }) });
  const hasFilter = chips.length > 0;

  const regionOptions = REGIONS.map((r) => `<a class="flink ${region && region.id === r.id && !muscle ? 'active' : ''}" href="${qs({ ...activeOpts, region: r.id, muscle: '' })}"><span class="rnum">${r.code}</span><span>${esc(r.zh)}</span><span class="cnt">${EXERCISES.filter((e) => e.regions.includes(r.id)).length}</span></a>`).join('');
  const muscleRegion = muscle ? REGION_MAP[muscle.region] : region;
  const muscleChips = muscleRegion ? musclesOfRegion(muscleRegion.id).map((m) => {
    const n = EXERCISES.filter((e) => roleOf(e, m.id)).length;
    const active = m.id === muscleId;
    return `<a class="mfilter ${active ? 'active' : ''}" href="${active ? qs({ ...activeOpts, muscle: '', region: muscleRegion.id }) : qs({ ...activeOpts, region: '', muscle: m.id })}">${esc(m.zh)}<span>${n}</span></a>`;
  }).join('') : '';

  const gearChips = GEAR_OPTIONS.map((g) => {
    const on = gear.includes(g);
    const next = on ? gear.filter((x) => x !== g) : [...gear, g];
    const count = EXERCISES.filter((e) => e.equipment === g).length;
    return `<a class="gear-chip ${on ? 'active' : ''}" role="checkbox" aria-checked="${on}" href="${qs({ ...activeOpts, gear: next.join(',') })}"><i class="gc-box">${on ? icon('check') : ''}</i><span>${esc(g)}</span><em>${count}</em></a>`;
  }).join('');

  const select = (name, label, options, current) => `<label class="field"><span>${label}</span><select data-filter="${name}">
    <option value="">全部</option>${options.map((o) => `<option value="${esc(o)}" ${o === current ? 'selected' : ''}>${esc(o)}</option>`).join('')}
  </select></label>`;

  const empty = emptyState('当前筛选组合下没有匹配的动作', `可以清除部分筛选条件，或查看 ${region ? '「' + region.zh + '」区域的所有动作' : '全部训练动作'}。`,
    `<div class="empty-actions"><a class="btn btn-primary" href="${region ? qs({ region: region.id }) : '#/exercises'}">${region ? '查看该区域全部动作' : '查看全部动作'}</a><a class="btn btn-ghost" href="#/exercises">清除全部筛选</a></div>`);

  const reqLimit = parseInt(query.limit, 10);
  const limit = Math.min(list.length || BATCH, Math.max(BATCH, Number.isFinite(reqLimit) ? reqLimit : BATCH));
  const shown = list.slice(0, limit);
  const rest = list.length - shown.length;

  return `<div class="page">
    ${pageHead({
      crumbs: [{ label: '首页', href: '#/' }, { label: '训练动作' }],
      eyebrow: 'EXERCISE LIBRARY',
      title: '训练动作库',
      lead: `共 <b>${EXERCISES.length.toLocaleString('en-US')}</b> 个动作：包括中文审校的精选动作（含要点、注意事项与常见错误），以及来自开源运动数据集的扩展动作（中文步骤 + 动作演示 GIF）。按区域、肌肉或你手头的器械筛选。`,
    })}
    <div class="list-layout">
      <aside class="filter-panel card">
        <div class="filter-head">${icon('filter')} <span>筛选条件</span>${hasFilter ? `<a class="mini-link" href="#/exercises">全部清除</a>` : ''}</div>
        <div class="filter-sec">
          <div class="fs-title">身体区域</div>
          <div class="flist">${regionOptions}</div>
        </div>
        <div class="filter-sec">
          <div class="fs-title">${muscle ? `肌肉 · ${esc(REGION_MAP[muscle.region].zh)}` : '肌肉（先选区域）'}<small>${muscle ? '当前：' + esc(muscle.zh) : '可按单块肌肉收窄'}</small></div>
          ${muscleChips ? `<div class="mfilter-wrap">${muscleChips}</div>` : `<p class="filter-tip">选择一个区域后，这里会列出该区域可筛选的肌肉。</p>`}
        </div>
        <div class="filter-sec">
          <div class="fs-title">可用器械<small>可多选 · 徒手动作始终包含</small></div>
          <div class="gear-grid">${gearChips}</div>
          ${gear.length ? `<a class="mini-link gear-clear" href="${qs({ ...activeOpts, gear: '' })}">清除器械选择</a>` : ''}
        </div>
        <div class="filter-sec">
          <div class="fs-title">动作属性</div>
          ${select('type', '动作类型', EXERCISE_TYPES, fq.type)}
          ${select('difficulty', '难度', DIFFICULTIES, fq.difficulty)}
        </div>
      </aside>

      <div class="list-main">
        <div class="results-bar card">
          <div>
            <span class="results-count"><b>${list.length.toLocaleString('en-US')}</b> 个动作</span>
            ${hasFilter ? `<div class="active-chips">${chips.map((c) => `<a class="achip" href="${c.href}">${esc(c.label)} ${icon('close')}</a>`).join('')}</div>` : `<span class="results-hint">当前展示全部动作</span>`}
          </div>
          <label class="sortsel"><span>排序</span><select data-filter="sort">
            <option value="" ${!fq.sort ? 'selected' : ''}>${muscle ? '相关度优先' : '推荐顺序'}</option>
            <option value="name" ${fq.sort === 'name' ? 'selected' : ''}>名称</option>
          </select></label>
        </div>
        ${muscle ? `<div class="context-note">${icon('info')} 当前按「${esc(muscle.zh)}」筛选：<b>主目标</b>动作排在前面，其后是协同与稳定肌参与的动作。</div>` : ''}
        ${gear.length ? `<div class="context-note">${icon('info')} 已启用可用器械筛选：展示 <b>${gear.map(esc).join(' / ')}</b> 以及徒手即可完成的动作。</div>` : ''}
        ${list.length ? `<div class="ex-list" id="exList">${shown.map(exCardHTML).join('')}</div>
          ${rest > 0
            ? `<div class="load-more"><a class="btn btn-soft" data-more href="${qs({ ...activeOpts, limit: limit + BATCH })}">加载更多动作（还有 ${rest.toLocaleString('en-US')} 个）</a><span>已显示 ${shown.length} / ${list.length.toLocaleString('en-US')}</span></div>`
            : (list.length > BATCH ? `<div class="load-more"><span>已显示全部 ${list.length.toLocaleString('en-US')} 个动作</span></div>` : '')}`
          : empty}
        <p class="micro-disclaimer">${icon('info')} 训练内容仅供参考，请量力而行；如有疼痛、伤病或慢性疾病，请先咨询医生或康复治疗师。扩展动作的步骤与演示素材来自开源运动数据集，详见「关于与免责声明」中的数据来源说明。</p>
      </div>
    </div>
  </div>`;
}

export function mountExercises(el, { app, query }) {
  el.addEventListener('change', (e) => {
    const sel = e.target.closest('[data-filter]');
    if (!sel) return;
    const key = sel.dataset.filter;
    const next = { region: '', muscle: '', type: '', difficulty: '', gear: '', sort: '', ...query, [key]: sel.value };
    if (key === 'type' && !EXERCISE_TYPES.includes(next.type)) next.type = '';
    if (key === 'difficulty' && !DIFFICULTIES.includes(next.difficulty)) next.difficulty = '';
    if (key === 'sort' && next.sort !== 'name') next.sort = '';
    delete next.limit;
    if (!next.region && !next.muscle) delete next.region;
    if (!next.muscle) delete next.muscle;
    app.navigate(qs(next), { replace: true, render: true });
  });
  // 加载更多：保留当前位置，只追加下一批动作
  el.addEventListener('click', (e) => {
    const more = e.target.closest('[data-more]');
    if (!more) return;
    e.preventDefault();
    const cur = Math.max(BATCH, parseInt(query.limit, 10) || BATCH);
    try { sessionStorage.setItem('miali_ex_anchor', String(cur + 1)); } catch (_) { /* ignore */ }
    const next = { region: '', muscle: '', type: '', difficulty: '', gear: '', sort: '', ...query, limit: cur + BATCH };
    if (!next.region && !next.muscle) delete next.region;
    if (!next.muscle) delete next.muscle;
    app.navigate(qs(next), { replace: true, render: true });
  });
  try {
    const anchor = sessionStorage.getItem('miali_ex_anchor');
    if (anchor) {
      sessionStorage.removeItem('miali_ex_anchor');
      const card = el.querySelector(`#exList .ex-card:nth-child(${Number(anchor)})`);
      if (card) requestAnimationFrame(() => card.scrollIntoView({ block: 'center' }));
    }
  } catch (_) { /* ignore */ }
}
