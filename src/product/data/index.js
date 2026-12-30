import { REGIONS, REGION_MAP, LAYER_NOTE } from './regions.js';
import { MUSCLES, MUSCLE_MAP, musclesOfRegion } from './muscles.js';
import { EXERCISES as CURATED_EXERCISES, EXERCISE_TYPES, DIFFICULTIES, EQUIPMENTS } from './exercises.js';
import { DATASET_EXERCISES } from './datasetExercises.js';
import { EXERCISE_MEDIA, EXERCISE_MEDIA_SOURCE } from './exerciseMedia.js';
import { DATASET_NAME_ZH } from './datasetNameMap.js';
import { ISSUES, ISSUE_MAP } from './issues.js';
import { PAIN_POINTS, PAIN_MAP, STRENGTH_LEVELS, STRENGTH_ORDER, RED_FLAGS } from './pain.js';
import { INJURIES, INJURY_MAP, INJURY_GROUPS, injuriesOfRegion } from './injuries.js';
import { REHAB, REHAB_MAP, REHAB_GROUPS, rehabOfGroup } from './rehab.js';

export { REGIONS, REGION_MAP, LAYER_NOTE, MUSCLES, MUSCLE_MAP, musclesOfRegion, EXERCISE_TYPES, DIFFICULTIES, EQUIPMENTS, ISSUES, ISSUE_MAP, PAIN_POINTS, PAIN_MAP, STRENGTH_LEVELS, STRENGTH_ORDER, RED_FLAGS, CURATED_EXERCISES, DATASET_EXERCISES, EXERCISE_MEDIA, EXERCISE_MEDIA_SOURCE };
export { INJURIES, INJURY_MAP, INJURY_GROUPS, injuriesOfRegion, REHAB, REHAB_MAP, REHAB_GROUPS, rehabOfGroup };
export const INJURY_SOURCE = '参考《运动损伤解剖学：康复训练》（Leigh Brandon 著，人民邮电出版社，2017）相关章节整理改写，仅供科普参考，不构成诊断或治疗方案。';

/** 完整动作库：精选动作（本站整理审校，含要点、注意事项与常见错误）+ 数据集扩展动作（中文步骤 + 演示 GIF） */
export const EXERCISES = [...CURATED_EXERCISES, ...DATASET_EXERCISES];
export const EXERCISE_MAP = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
export const CURATED_COUNT = CURATED_EXERCISES.length;

/** 动作演示素材：精选动作查映射表（可能与数据集条目为相似变体），扩展动作直接使用自身 GIF/缩略图 */
export { DATASET_NAME_ZH };
/** 数据集动作编号 → 中文动作名（用于「相近动作」提示等） */
export function datasetNameZh(dsId, fallback = '') {
  return DATASET_NAME_ZH[dsId] || fallback;
}

export function exerciseMediaOf(ex) {
  if (!ex) return null;
  if (ex.dataset) return { dsId: ex.dsId, name: ex.name, gif: ex.gif, thumb: ex.thumb, variant: false, note: '' };
  return EXERCISE_MEDIA[ex.id] || null;
}

export const META = {
  version: 'V1.0',
  updated: '2026-12-30',
  reviewStatus: '科普审校 · 编辑复核',
  sourceNote: '内容依据公开解剖学教材、运动医学科普资料与模型结构数据整理，仅用于科普认知，不替代专业医疗判断。',
};

/** 肌肉 → 训练动作（按主目标 / 协同 / 稳定分组） */
export function exercisesForMuscle(muscleId) {
  const primary = [], secondary = [], stabilizer = [];
  for (const ex of EXERCISES) {
    if (ex.targets.primary.includes(muscleId)) primary.push(ex);
    else if (ex.targets.secondary.includes(muscleId)) secondary.push(ex);
    else if (ex.targets.stabilizer.includes(muscleId)) stabilizer.push(ex);
  }
  return { primary, secondary, stabilizer, all: [...primary, ...secondary, ...stabilizer] };
}

/** 肌肉 → 相关疼痛点位（按关联强度排序） */
export function painPointsForMuscle(muscleId) {
  const out = [];
  for (const p of PAIN_POINTS) {
    const hit = p.muscles.find((m) => m.id === muscleId);
    if (hit) out.push({ point: p, strength: hit.strength, why: hit.why });
  }
  return out.sort((a, b) => STRENGTH_ORDER[a.strength] - STRENGTH_ORDER[b.strength]);
}

/** 疼痛点位 → 可能相关的运动损伤（参考） */
export function injuriesForPoint(pointId) {
  return INJURIES.filter((x) => x.points.includes(pointId));
}

/** 康复训练 → 书中推荐该训练的相关损伤 */
export function injuriesForRehab(rehabId) {
  return INJURIES.filter((x) => x.rehabRefs.includes(rehabId));
}

/** 常见问题 → 关联点位 / 肌肉 */
export function pointsForIssue(issueId) {
  return PAIN_POINTS.filter((p) => p.issues.some((i) => i.id === issueId))
    .map((p) => ({ point: p, strength: p.issues.find((i) => i.id === issueId).strength, why: p.issues.find((i) => i.id === issueId).why }));
}

export function muscleName(id) { return MUSCLE_MAP[id]?.zh || id; }
export function issueName(id) { return ISSUE_MAP[id]?.zh || id; }
export function exerciseName(id) { return EXERCISE_MAP[id]?.name || id; }
export function regionName(id) { return REGION_MAP[id]?.zh || id; }

/** 归一化查询 */
function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ''); }

/** 全站搜索：肌肉 / 动作 / 常见问题 / 疼痛点位（P-09） */
export function searchAll(q) {
  const nq = norm(q);
  const empty = { q, muscles: [], exercises: [], issues: [], points: [], injuries: [], rehab: [] };
  if (!nq) return empty;
  const hit = (...fields) => fields.filter(Boolean).some((f) => norm(f).includes(nq));
  const muscles = MUSCLES.filter((m) => hit(m.zh, m.en, m.alias, m.group, REGION_MAP[m.region]?.zh, ...m.match.map((k) => k.replace('=', ''))));
  const exercises = EXERCISES.filter((e) => hit(e.name, e.nameEn, e.alias, e.summary, e.type, e.equipment, ...e.regions.map((r) => REGION_MAP[r]?.zh)));
  const issues = ISSUES.filter((i) => hit(i.zh, i.alias, i.what, i.signs.join(' '), i.triggers.join(' ')));
  const points = PAIN_POINTS.filter((p) => hit(p.name, p.desc, REGION_MAP[p.region]?.zh));
  const injuries = INJURIES.filter((x) => hit(x.zh, x.group, x.summary, x.symptoms.join(' '), x.causes.join(' ')));
  const rehab = REHAB.filter((r) => hit(r.zh, r.group, r.summary, r.desc.join(' ')));
  return { q, muscles, exercises, issues, points, injuries, rehab };
}

/** 术语建议：无结果时给出常见同义词 */
export const SEARCH_SUGGESTIONS = ['肩颈', '腰背', '膝盖', '跟腱', '足底', '胸大肌', '臀桥', '拉伸', '深蹲', '网球肘'];
