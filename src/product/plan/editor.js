// 个人训练计划 · 计划编辑器（新建 / 编辑、动作选择、组数与逐组参数）
import { pageHead, icon, esc, emptyState } from '../ui.js';
import { EXERCISES, EXERCISE_TYPES } from '../data/index.js';
import {
  PLAN_SECTIONS, SECTION_PICK_TYPES, createDraftPlan, getPlan, upsertPlan, itemFromExercise, defaultSets,
  metricBadge, metricLabel, metricUnit, planItemCount, planCleanups,
} from './store.js';

function numOr(v, fallback) { const n = Number(v); return Number.isFinite(n) ? n : fallback; }

function setRow(secKey, item, si, isOnly) {
  const st = item.sets[si];
  const unit = metricUnit(item.metric);
  const valLabel = item.metric === 'time' ? '秒' : '次';
  return `<div class="ed-set-row" data-set-row="${si}">
    <span class="set-no">第 ${si + 1} 组</span>
    <label class="ed-input-wrap"><input type="number" inputmode="numeric" min="1" max="999" step="1" value="${esc(st.value)}" data-field="value" data-sec="${secKey}" data-uid="${item.uid}" data-sidx="${si}" aria-label="第 ${si + 1} 组 ${metricLabel(item.metric)}" /><em>${valLabel}</em></label>
    <label class="ed-input-wrap"><input type="number" inputmode="decimal" min="0" max="999" step="0.5" value="${esc(st.weight)}" data-field="weight" data-sec="${secKey}" data-uid="${item.uid}" data-sidx="${si}" aria-label="第 ${si + 1} 组重量（kg）" /><em>kg</em></label>
    <label class="ed-input-wrap"><input type="number" inputmode="numeric" min="0" max="600" step="5" value="${esc(st.rest)}" data-field="rest" data-sec="${secKey}" data-uid="${item.uid}" data-sidx="${si}" aria-label="第 ${si + 1} 组间歇（秒）" /><em>秒</em></label>
    <button type="button" class="ed-set-del" data-del-set="1" data-sec="${secKey}" data-uid="${item.uid}" data-sidx="${si}" aria-label="删除第 ${si + 1} 组" ${isOnly ? 'disabled title="至少保留 1 组"' : ''}>${icon('close')}</button>
  </div>`;
}

function editorItem(secKey, item, idx, total) {
  return `<div class="ed-item" data-item="${item.uid}">
    <div class="ed-item-head">
      <span class="ed-order">
        <button type="button" class="ed-icobtn up" data-move-up="1" data-sec="${secKey}" data-uid="${item.uid}" aria-label="上移" ${idx === 0 ? 'disabled' : ''}>${icon('chevronRight')}</button>
        <button type="button" class="ed-icobtn down" data-move-down="1" data-sec="${secKey}" data-uid="${item.uid}" aria-label="下移" ${idx === total - 1 ? 'disabled' : ''}>${icon('chevronRight')}</button>
      </span>
      <span class="ed-item-name">${idx + 1}. ${esc(item.name)}</span>
      <span class="ed-item-tags">
        <span class="tag soft">${esc(item.type)}</span>
        ${item.equipment ? `<span class="tag line">${esc(item.equipment)}</span>` : ''}
        <span class="ed-metric-badge ${item.metric === 'time' ? 'time' : ''}">${metricBadge(item.metric)} · 每组填${item.metric === 'time' ? '保持时间' : '次数'}</span>
      </span>
      <button type="button" class="ed-icobtn ed-item-del" data-del-item="1" data-sec="${secKey}" data-uid="${item.uid}" aria-label="移除动作" title="移除动作">${icon('close')}</button>
    </div>
    <div class="ed-sets">
      <div class="ed-set-head"><span>组</span><span>${metricLabel(item.metric)}</span><span>重量（kg）</span><span>组间歇（秒）</span><span></span></div>
      ${item.sets.map((_, si) => setRow(secKey, item, si, item.sets.length === 1)).join('')}
    </div>
    <div class="ed-item-foot">
      <button type="button" class="ed-addset" data-add-set="1" data-sec="${secKey}" data-uid="${item.uid}">${icon('check')} 添加一组</button>
      <span class="ed-tip">共 ${item.sets.length} 组 · 每组可单独设置${item.metric === 'time' ? '保持时间' : '次数'}、重量与组间歇</span>
    </div>
  </div>`;
}

function editorSection(sec) {
  const items = state.sections[sec.key];
  return `<section class="ed-sec card" data-sec-block="${sec.key}">
    <div class="ed-sec-head">
      <span class="ed-sec-ico">${icon(sec.icon)}</span>
      <div class="ed-sec-title"><b>${sec.zh} <span class="h4-count">${items.length} 个动作</span></b><small>${sec.desc}</small></div>
      <button type="button" class="ed-add-btn" data-add-ex="${sec.key}">${icon('train')} 添加${sec.zh}动作</button>
    </div>
    <div class="ed-sec-body">
      ${items.length ? items.map((it, i) => editorItem(sec.key, it, i, items.length)).join('') : `<div class="ed-empty">尚未添加${sec.zh}动作，点击右上角「添加${sec.zh}动作」从动作库选择。</div>`}
    </div>
  </section>`;
}

// 模块级状态（仅编辑器使用）
let state = null;
let editingId = '';
let picker = { sec: 'main', q: '', type: '' };
let dirty = false;
let rootEl = null;
let appRef = null;
let savedCleanup = false;

function renderSections() {
  rootEl.querySelector('#edSections').innerHTML = PLAN_SECTIONS.map(editorSection).join('');
  const c = planItemCount(state);
  const info = rootEl.querySelector('#edInfo');
  if (info) info.textContent = `共 ${c.total} 个动作 · ${c.sets} 组（热身 ${c.warmup} / 主训练 ${c.main} / 拉伸 ${c.stretch}）`;
  refreshPreview();
}

function refreshPreview() {
  const box = rootEl.querySelector('#edPickList');
  if (!box || rootEl.querySelector('#pickMask').hidden) return;
  box.innerHTML = pickerListHTML();
  const cnt = rootEl.querySelector('#pkCount');
  if (cnt) cnt.textContent = pickerSummary();
}

function findItem(sec, itemUid) {
  const arr = state.sections[sec] || [];
  const i = arr.findIndex((x) => x.uid === itemUid);
  return { arr, i, item: i >= 0 ? arr[i] : null };
}

function pickerListHTML() {
  const q = picker.q.trim().toLowerCase();
  const pref = SECTION_PICK_TYPES[picker.sec] || EXERCISE_TYPES;
  const base = EXERCISES.filter((ex) => {
    if (picker.type) { if (ex.type !== picker.type) return false; }
    else if (!pref.includes(ex.type)) return false;
    if (!q) return true;
    return [ex.name, ex.nameEn, ex.equipment, ex.type].filter(Boolean).some((s) => String(s).toLowerCase().includes(q));
  });
  const list = base.slice(0, 40);
  if (!list.length) return `<div class="ed-empty">没有匹配的动作，试试其他关键词或切换动作类型。</div>`;
  return list.map((ex) => `<button type="button" class="pk-row" data-pick="${ex.id}">
    <span><span class="pk-name">${esc(ex.name)}</span><span class="pk-meta">${esc(ex.type)} · ${esc(ex.equipment)}${ex.difficulty ? ' · ' + esc(ex.difficulty) : ''}</span></span>
    <span class="pk-add">${icon('check')} 添加</span>
  </button>`).join('');
}
function pickerSummary() {
  const pref = SECTION_PICK_TYPES[picker.sec] || [];
  const typeTxt = picker.type ? `「${picker.type}」类型` : `推荐类型（${pref.join(' / ')}）`;
  return picker.q.trim() ? `按关键词搜索：${typeTxt}` : `未输入关键词时显示${typeTxt}，最多 40 个`;
}

function openPicker(sec) {
  picker = { sec, q: '', type: '' };
  const mask = rootEl.querySelector('#pickMask');
  mask.hidden = false;
  rootEl.querySelector('#pkTitle').textContent = `添加${SECTION_PICK_TYPES[sec] ? PLAN_SECTIONS.find((s) => s.key === sec).zh : ''}动作`;
  rootEl.querySelector('#pkInput').value = '';
  renderPickerTypes();
  document.body.style.overflow = 'hidden';
  refreshPreview();
  setTimeout(() => rootEl.querySelector('#pkInput')?.focus(), 30);
}
function closePicker() {
  const mask = rootEl.querySelector('#pickMask');
  if (mask) mask.hidden = true;
  document.body.style.overflow = '';
}
function renderPickerTypes() {
  const box = rootEl.querySelector('#pkTypes');
  if (!box) return;
  const chips = [`<button type="button" class="pk-type ${picker.type === '' ? 'on' : ''}" data-pk-type="">推荐</button>`]
    .concat(EXERCISE_TYPES.map((t) => `<button type="button" class="pk-type ${picker.type === t ? 'on' : ''}" data-pk-type="${t}">${t}</button>`));
  box.innerHTML = chips.join('');
}

function doSave(startAfter) {
  const name = (state.name || '').trim();
  const c = planItemCount(state);
  const errBox = rootEl.querySelector('#edError');
  const fail = (msg) => { errBox.hidden = false; errBox.innerHTML = `${icon('alert')} ${esc(msg)}`; errBox.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  if (!name) { fail('请填写计划名称。'); rootEl.querySelector('#edName')?.focus(); return; }
  if (!c.total) { fail('请至少添加一个训练动作（热身、主训练或拉伸均可）。'); return; }
  // 规范化数值
  for (const s of PLAN_SECTIONS) {
    for (const it of state.sections[s.key]) {
      it.sets = it.sets.map((st) => ({
        value: Math.min(999, Math.max(1, Math.round(numOr(st.value, it.metric === 'time' ? 30 : 10)))),
        weight: Math.min(999, Math.max(0, Math.round(numOr(st.weight, 0) * 100) / 100)),
        rest: Math.min(600, Math.max(0, Math.round(numOr(st.rest, 60)))),
      }));
    }
  }
  errBox.hidden = true;
  const saved = upsertPlan({ ...state, name });
  dirty = false;
  appRef.navigate(startAfter ? `#/plan/session/${saved.id}` : '#/plans');
}

function editorBodyHTML() {
  return `<div class="ed-error" id="edError" hidden></div>
    <div class="editor-name-card card">
      <label class="field"><span>计划名称 <em>*</em></span><input id="edName" type="text" maxlength="40" placeholder="例如：上肢推拉训练 / 周一全身训练" value="${esc(state.name)}" autocomplete="off" /></label>
      <label class="field"><span>备注（可选）</span><textarea id="edNote" rows="2" maxlength="120" placeholder="训练目标、注意事项等（最多 120 字）">${esc(state.note)}</textarea></label>
    </div>
    <div id="edSections">${PLAN_SECTIONS.map(editorSection).join('')}</div>
    <div class="editor-foot">
      <span class="ef-info" id="edInfo"></span>
      <div class="ef-actions">
        <a class="btn btn-ghost" href="#/plans" id="edCancel">取消</a>
        <button type="button" class="btn btn-soft" data-save-start="1">${icon('play')} 保存并开始训练</button>
        <button type="button" class="btn btn-primary" data-save="1">${icon('check')} 保存计划</button>
      </div>
    </div>

    <div class="pick-mask" id="pickMask" hidden>
      <div class="pick-box" role="dialog" aria-modal="true" aria-labelledby="pkTitle">
        <div class="pk-head"><b id="pkTitle">添加动作</b><small>来自动作库 · 按动作类型自动决定填次数或保持时间</small><button type="button" class="ed-icobtn" id="pkClose" aria-label="关闭">${icon('close')}</button></div>
        <div class="pk-search"><label class="pk-input">${icon('search')}<input id="pkInput" type="search" placeholder="搜索动作名称、器械或类型，例如：深蹲、拉伸、哑铃" autocomplete="off" /></label></div>
        <div class="pk-types" id="pkTypes"></div>
        <div class="pk-list" id="edPickList"></div>
        <div class="pk-foot"><span id="pkCount"></span><button type="button" class="btn btn-ghost btn-sm" id="pkDone">完成添加</button></div>
      </div>
    </div>`;
}

export function planEditorView({ params }) {
  editingId = params.id || '';
  const existing = editingId ? getPlan(editingId) : null;
  if (editingId && !existing) {
    return emptyState('未找到这个训练计划', '它可能已被删除。', '<a class="btn btn-primary" href="#/plans">返回我的计划</a>');
  }
  state = existing ? JSON.parse(JSON.stringify(existing)) : createDraftPlan();
  state.sections = state.sections || { warmup: [], main: [], stretch: [] };
  dirty = false;
  return `<div class="page plan-page" id="planEditor">
    ${pageHead({
      crumbs: [{ label: '首页', href: '#/' }, { label: '训练计划', href: '#/plans' }, { label: existing ? '编辑计划' : '新建计划' }],
      eyebrow: 'PLAN BUILDER',
      title: existing ? '编辑训练计划' : '新建训练计划',
      lead: '按「热身 → 主训练 → 拉伸」安排动作并调整顺序；每个动作可设多组，逐组填写次数或保持时间、重量与组间歇。动作类型决定填写方式：力量 / 有氧按次数，稳定 / 拉伸 / 放松按保持秒数。',
    })}
    ${editorBodyHTML()}
  </div>`;
}

export function mountEditor(el, { app }) {
  rootEl = el.querySelector('#planEditor') || el;
  appRef = app;
  const $ = (s) => rootEl.querySelector(s);
  renderSections();
  // 仅注册一次全局键盘监听（Esc 关闭弹层），每次挂载替换清理责任
  if (!savedCleanup) { savedCleanup = true; planCleanups.add(() => closePicker()); }
  const onKey = (ev) => {
    if (ev.key === 'Escape' && rootEl && rootEl.querySelector('#pickMask') && !rootEl.querySelector('#pickMask').hidden) { closePicker(); }
  };
  document.addEventListener('keydown', onKey);
  planCleanups.add(() => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; });

  // 名称 / 备注输入
  $('#edName').addEventListener('input', (e) => { state.name = e.target.value; dirty = true; });
  $('#edNote').addEventListener('input', (e) => { state.note = e.target.value; dirty = true; });

  // 逐组输入同步
  rootEl.addEventListener('input', (e) => {
    const inp = e.target.closest('input[data-field]');
    if (!inp) return;
    const { sec, uid: iu, sidx, field } = inp.dataset;
    const { item } = findItem(sec, iu);
    if (!item) return;
    const st = item.sets[Number(sidx)];
    if (!st) return;
    st[field] = field === 'weight' ? numOr(inp.value, 0) : numOr(inp.value, 0);
    dirty = true;
  });

  // 点击事件委托
  rootEl.addEventListener('click', (e) => {
    const t = e.target;
    const addEx = t.closest('[data-add-ex]');
    if (addEx) { openPicker(addEx.dataset.addEx); return; }
    const up = t.closest('[data-move-up]');
    if (up) {
      const { arr, i } = findItem(up.dataset.sec, up.dataset.uid);
      if (i > 0) { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; dirty = true; renderSections(); }
      return;
    }
    const down = t.closest('[data-move-down]');
    if (down) {
      const { arr, i } = findItem(down.dataset.sec, down.dataset.uid);
      if (i >= 0 && i < arr.length - 1) { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; dirty = true; renderSections(); }
      return;
    }
    const delItem = t.closest('[data-del-item]');
    if (delItem) {
      const { arr, i, item } = findItem(delItem.dataset.sec, delItem.dataset.uid);
      if (i >= 0) { arr.splice(i, 1); dirty = true; renderSections(); }
      return;
    }
    const addSet = t.closest('[data-add-set]');
    if (addSet) {
      const { item } = findItem(addSet.dataset.sec, addSet.dataset.uid);
      if (item) { const last = item.sets[item.sets.length - 1]; item.sets.push({ ...(last || defaultSets(item.metric)[0]) }); dirty = true; renderSections(); }
      return;
    }
    const delSet = t.closest('[data-del-set]');
    if (delSet) {
      if (delSet.disabled) return;
      const { item } = findItem(delSet.dataset.sec, delSet.dataset.uid);
      const si = Number(delSet.dataset.sidx);
      if (item && item.sets.length > 1 && si >= 0 && si < item.sets.length) { item.sets.splice(si, 1); dirty = true; renderSections(); }
      return;
    }
    // 保存 / 保存并开始
    if (t.closest('[data-save]')) { doSave(false); return; }
    if (t.closest('[data-save-start]')) { doSave(true); return; }
    if (t.closest('#edCancel')) {
      if (dirty && !confirm('放弃尚未保存的修改？')) { e.preventDefault(); }
      return;
    }
    // 选择器
    if (t.closest('#pkClose') || t.closest('#pkDone') || t === $('#pickMask')) { closePicker(); return; }
    const pkType = t.closest('[data-pk-type]');
    if (pkType) { picker.type = pkType.dataset.pkType; renderPickerTypes(); refreshPreview(); return; }
    const pick = t.closest('[data-pick]');
    if (pick) {
      const ex = EXERCISES.find((x) => x.id === pick.dataset.pick);
      if (!ex) return;
      state.sections[picker.sec].push(itemFromExercise(ex));
      dirty = true;
      renderSections();
      // 保持弹层打开，方便连续添加多个动作
      return;
    }
  });
  // 选择器搜索
  rootEl.addEventListener('input', (e) => {
    if (e.target.id === 'pkInput') { picker.q = e.target.value; refreshPreview(); }
  });
  // 选择器类型按钮在 openPicker 时已渲染
  renderSections();
}
