// 个人训练计划模块 · 数据层（localStorage 持久化，模块内自包含）
// 计划：{ id, name, note, createdAt, updatedAt, sections: { warmup:[item], main:[item], stretch:[item] } }
// item：{ uid, exId, name, type, equipment, metric:'reps'|'time', sets:[{ value, weight, rest }] }
// 组：value=次数或保持秒数；weight=重量(kg)；rest=组间歇(秒)
const K_PLANS = 'miali_plans_v1';
const K_SESSION = 'miali_plan_session_v1';
const K_HISTORY = 'miali_plan_history_v1';
const K_SEED = 'miali_plans_seeded_v1';

export const PLAN_SECTIONS = [
  { key: 'warmup', zh: '热身', icon: 'rotate', desc: '训练前 5–10 分钟的活动与动态热身，让关节与肌肉进入状态。' },
  { key: 'main', zh: '主训练', icon: 'train', desc: '本次计划的主体训练内容，按顺序逐项完成。' },
  { key: 'stretch', zh: '拉伸', icon: 'body', desc: '训练后的放松与静态拉伸。' },
];
export const PLAN_SECTION_MAP = Object.fromEntries(PLAN_SECTIONS.map((s) => [s.key, s]));

/** 各分区在「添加动作」弹层中默认推荐的动作类型 */
export const SECTION_PICK_TYPES = {
  warmup: ['有氧', '稳定', '拉伸', '放松', '力量'],
  main: ['力量', '有氧', '稳定'],
  stretch: ['拉伸', '放松'],
};

/** 模块级清理回调（计时器 / 键盘监听 / 弹层滚动锁等），路由离开时统一执行 */
export const planCleanups = new Set();
export function leavePlan() {
  for (const fn of planCleanups) { try { fn(); } catch (_) { /* ignore */ } }
  planCleanups.clear();
}

/** 按动作类型决定每组填「次数」还是「保持时间」：力量 / 有氧按次数；稳定 / 拉伸 / 放松按保持秒数 */
export function metricForType(type) {
  return (type === '稳定' || type === '拉伸' || type === '放松') ? 'time' : 'reps';
}
export function metricLabel(metric) { return metric === 'time' ? '保持时间（秒）' : '次数'; }
export function metricShort(metric) { return metric === 'time' ? '保持' : '次数'; }
export function metricUnit(metric) { return metric === 'time' ? '秒' : '次'; }
export function metricBadge(metric) { return metric === 'time' ? '按保持时间' : '按次数'; }

export function uid(prefix = 'id') {
  return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function clone(o) { return JSON.parse(JSON.stringify(o)); }

// ---------------------------------------------------------------- 基础存储（容错）
function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const v = JSON.parse(raw);
    return v ?? fallback;
  } catch (_) { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; }
}

// ---------------------------------------------------------------- 计划
export function defaultSets(metric) {
  if (metric === 'time') return [{ value: 30, weight: 0, rest: 60 }, { value: 30, weight: 0, rest: 60 }, { value: 30, weight: 0, rest: 60 }];
  return [{ value: 10, weight: 0, rest: 60 }, { value: 10, weight: 0, rest: 60 }, { value: 10, weight: 0, rest: 60 }];
}

/** 由动作库条目生成计划项（按动作类型确定 metric 与默认组） */
export function itemFromExercise(ex) {
  const metric = metricForType(ex.type);
  return { uid: uid('it'), exId: ex.id, name: ex.name, type: ex.type, equipment: ex.equipment, metric, sets: defaultSets(metric) };
}

export function createDraftPlan() {
  return { id: uid('plan'), name: '', note: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), sections: { warmup: [], main: [], stretch: [] } };
}

function normalizeItem(it) {
  const metric = it.metric === 'time' ? 'time' : 'reps';
  const sets = (Array.isArray(it.sets) ? it.sets : []).map((s) => ({
    value: Number(s.value) > 0 ? Number(s.value) : (metric === 'time' ? 30 : 10),
    weight: Number.isFinite(Number(s.weight)) ? Math.max(0, Number(s.weight)) : 0,
    rest: Number.isFinite(Number(s.rest)) ? Math.max(0, Number(s.rest)) : 60,
  }));
  if (!sets.length) sets.push(...defaultSets(metric));
  return { uid: it.uid || uid('it'), exId: it.exId || '', name: it.name || '未命名动作', type: it.type || '力量', equipment: it.equipment || '', metric, sets };
}
function normalizePlan(p) {
  const secs = p && p.sections ? p.sections : {};
  const sections = {};
  for (const s of PLAN_SECTIONS) sections[s.key] = (Array.isArray(secs[s.key]) ? secs[s.key] : []).map(normalizeItem);
  return { id: p.id || uid('plan'), name: String(p.name || ''), note: String(p.note || ''), createdAt: p.createdAt || new Date().toISOString(), updatedAt: p.updatedAt || new Date().toISOString(), sections };
}

export function planItemCount(plan) {
  const c = { warmup: 0, main: 0, stretch: 0, total: 0, sets: 0 };
  for (const s of PLAN_SECTIONS) { const n = (plan.sections[s.key] || []).length; c[s.key] = n; c.total += n; c.sets += (plan.sections[s.key] || []).reduce((a, it) => a + it.sets.length, 0); }
  return c;
}

/** 首次使用时预置一份可编辑 / 删除的示例计划（仅一次） */
function samplePlan() {
  const mk = (ex, sets) => normalizeItem({ ...itemFromExercise(ex), sets });
  const warmup = [
    mk({ id: 'ds-3224', name: '开合跳', type: '有氧', equipment: '徒手' }, [{ value: 20, weight: 0, rest: 30 }, { value: 20, weight: 0, rest: 30 }]),
    mk({ id: 'bodyweight-squat', name: '徒手深蹲', type: '力量', equipment: '徒手' }, [{ value: 10, weight: 0, rest: 45 }, { value: 10, weight: 0, rest: 45 }]),
  ];
  const main = [
    mk({ id: 'bodyweight-squat', name: '徒手深蹲', type: '力量', equipment: '徒手' }, [{ value: 12, weight: 0, rest: 60 }, { value: 12, weight: 0, rest: 60 }, { value: 12, weight: 0, rest: 60 }]),
    mk({ id: 'push-up', name: '俯卧撑', type: '力量', equipment: '徒手' }, [{ value: 8, weight: 0, rest: 60 }, { value: 8, weight: 0, rest: 60 }, { value: 8, weight: 0, rest: 60 }]),
    mk({ id: 'glute-bridge', name: '臀桥', type: '力量', equipment: '瑜伽垫' }, [{ value: 12, weight: 0, rest: 60 }, { value: 12, weight: 0, rest: 60 }, { value: 12, weight: 0, rest: 60 }]),
    mk({ id: 'plank', name: '平板支撑', type: '稳定', equipment: '瑜伽垫' }, [{ value: 30, weight: 0, rest: 45 }, { value: 30, weight: 0, rest: 45 }, { value: 30, weight: 0, rest: 45 }]),
  ];
  const stretch = [
    mk({ id: 'wall-calf-stretch', name: '靠墙小腿拉伸', type: '拉伸', equipment: '徒手' }, [{ value: 30, weight: 0, rest: 15 }, { value: 30, weight: 0, rest: 15 }]),
    mk({ id: 'doorway-chest-stretch', name: '门框胸大肌拉伸', type: '拉伸', equipment: '徒手' }, [{ value: 30, weight: 0, rest: 15 }, { value: 30, weight: 0, rest: 15 }]),
    mk({ id: 'kneeling-hip-flexor-stretch', name: '弓步髂腰肌拉伸', type: '拉伸', equipment: '瑜伽垫' }, [{ value: 30, weight: 0, rest: 15 }, { value: 30, weight: 0, rest: 15 }]),
  ];
  return normalizePlan({ name: '全身入门训练（示例）', note: '示例计划：可编辑、复制或删除。热身 → 主训练 → 拉伸，共约 30 分钟。', sections: { warmup, main, stretch } });
}

export function createSamplePlan() { const p = samplePlan(); const list = loadPlans(); list.unshift(p); savePlans(list); return p; }

export function loadPlans() {
  let list = read(K_PLANS, null);
  if (!Array.isArray(list)) {
    if (!read(K_SEED, false)) { list = [samplePlan()]; write(K_PLANS, list); write(K_SEED, true); }
    else list = [];
  }
  return list.map(normalizePlan);
}
export function savePlans(list) { write(K_PLANS, list); return list; }
export function getPlan(id) { return loadPlans().find((p) => p.id === id) || null; }
export function upsertPlan(plan) {
  const list = loadPlans();
  const p = normalizePlan({ ...plan, updatedAt: new Date().toISOString() });
  const i = list.findIndex((x) => x.id === p.id);
  if (i >= 0) list[i] = p; else list.unshift(p);
  savePlans(list);
  return p;
}
export function deletePlan(id) { savePlans(loadPlans().filter((p) => p.id !== id)); }
export function duplicatePlan(id) {
  const src = getPlan(id); if (!src) return null;
  const copy = normalizePlan({ ...clone(src), id: uid('plan'), name: src.name + '（副本）', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  const list = loadPlans(); list.unshift(copy); savePlans(list);
  return copy;
}

// ---------------------------------------------------------------- 训练会话（进行中）
export function snapshotPlan(plan) {
  const out = {};
  for (const s of PLAN_SECTIONS) out[s.key] = (plan.sections[s.key] || []).map((it) => normalizeItem(clone(it)));
  return out;
}
export function sessionItemTotal(session) {
  let total = 0;
  for (const s of PLAN_SECTIONS) total += (session.snapshot[s.key] || []).length;
  return total;
}
export function sessionDoneCount(session) {
  let n = 0;
  for (const s of PLAN_SECTIONS) for (const it of (session.snapshot[s.key] || [])) if (session.done[it.uid]) n++;
  return n;
}
export function getActiveSession() {
  const s = read(K_SESSION, null);
  if (!s || !s.planId || !s.snapshot) return null;
  s.done = s.done || {};
  return s;
}
export function saveActiveSession(session) { write(K_SESSION, session); }
export function clearActiveSession() { try { localStorage.removeItem(K_SESSION); } catch (_) { /* ignore */ } }

/** 开始或继续今天的该计划训练（同计划同日已有未结束会话则继续） */
export function startOrResumeSession(plan) {
  const today = todayStr();
  const cur = getActiveSession();
  if (cur && cur.planId === plan.id && cur.date === today) return cur;
  const session = { id: uid('sess'), planId: plan.id, planName: plan.name, date: today, startedAt: Date.now(), snapshot: snapshotPlan(plan), done: {} };
  saveActiveSession(session);
  return session;
}
export function toggleSessionItem(session, itemUid) {
  if (session.done[itemUid]) delete session.done[itemUid]; else session.done[itemUid] = true;
  saveActiveSession(session);
}

// ---------------------------------------------------------------- 历史记录
export function loadHistory() {
  const list = read(K_HISTORY, []);
  return Array.isArray(list) ? list : [];
}
export function saveHistory(list) { write(K_HISTORY, list); return list; }
export function finishSession(session) {
  const endedAt = Date.now();
  const durationSec = Math.max(1, Math.round((endedAt - session.startedAt) / 1000));
  const sections = {};
  for (const s of PLAN_SECTIONS) {
    sections[s.key] = (session.snapshot[s.key] || []).map((it) => ({ ...clone(it), done: !!session.done[it.uid] }));
  }
  const record = {
    id: uid('log'), planId: session.planId, planName: session.planName || '未命名计划', date: session.date,
    startedAt: session.startedAt, endedAt, durationSec,
    totalItems: sessionItemTotal(session), doneItems: sessionDoneCount(session),
    sections,
  };
  const list = loadHistory(); list.push(record); saveHistory(list);
  clearActiveSession();
  return record;
}
export function historyForDate(date) { return loadHistory().filter((r) => r.date === date).sort((a, b) => a.startedAt - b.startedAt); }
export function historyForMonth(ym) { return loadHistory().filter((r) => String(r.date || '').startsWith(ym + '-')); }
export function deleteHistoryRecord(id) { saveHistory(loadHistory().filter((r) => r.id !== id)); }

// ---------------------------------------------------------------- 日期与格式
export function pad2(n) { return String(n).padStart(2, '0'); }
export function todayStr(d = new Date()) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
export function toDateStr(d) { return todayStr(d); }
export function parseDateStr(s) { const [y, m, d] = String(s || '').split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); }
export function monthOf(dateStr) { return String(dateStr || todayStr()).slice(0, 7); }
export function shiftMonth(ym, delta) {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
}
export function monthLabel(ym) { const [y, m] = ym.split('-').map(Number); return `${y} 年 ${m} 月`; }
export function shiftDateStr(dateStr, delta) {
  const d = parseDateStr(dateStr); d.setDate(d.getDate() + delta); return toDateStr(d);
}
export function weekdayCN(dateStr) { return '周' + '日一二三四五六'[parseDateStr(dateStr).getDay()]; }
export function dateCN(dateStr) { const d = parseDateStr(dateStr); return `${d.getMonth() + 1} 月 ${d.getDate()} 日 ${weekdayCN(dateStr)}`; }
export function fmtClock(ms) {
  const d = new Date(ms); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
export function fmtDur(sec) {
  const s = Math.max(0, Math.round(sec || 0));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return `${pad2(h)}:${pad2(m)}:${pad2(x)}`;
}
export function fmtDurShort(sec) {
  const s = Math.max(0, Math.round(sec || 0));
  if (s < 60) return `${s} 秒`;
  const m = Math.floor(s / 60), x = s % 60;
  if (m < 60) return x ? `${m} 分 ${x} 秒` : `${m} 分钟`;
  const h = Math.floor(m / 60), mm = m % 60;
  return mm ? `${h} 小时 ${mm} 分` : `${h} 小时`;
}
export function fmtSetValue(metric, value) { return metric === 'time' ? `${value} 秒` : `${value} 次`; }
export function fmtWeight(w) { const n = Number(w) || 0; return n > 0 ? `${n} kg` : '自重'; }
export function setsSummary(item) {
  const first = item.sets[0];
  if (!first) return '无组';
  return `${item.sets.length} 组 × ${fmtSetValue(item.metric, first.value)}` + (Number(first.weight) > 0 ? ` · ${first.weight} kg` : '');
}
