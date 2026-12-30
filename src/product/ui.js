import { LOCATOR_MAP } from './data/locatorMap.js';
import { locatorHash } from './data/locator.js';
import { MUSCLE_MAP } from './data/index.js';

// 产品层通用 UI 组件与格式化工具（纯字符串渲染，无框架依赖）
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ICONS = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  body: '<circle cx="12" cy="4.6" r="2.1"/><path d="M12 7v6.5M12 8.5L7.5 11M12 8.5l4.5 2.5M12 13.5l-3 6.5M12 13.5l3 6.5"/>',
  train: '<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>',
  locate: '<path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.5"/>',
  shield: '<path d="M12 3l7.5 3v5.4c0 4.6-3.1 8.2-7.5 9.6-4.4-1.4-7.5-5-7.5-9.6V6L12 3z"/><path d="M8.8 12.2l2.2 2.2 4.3-4.4"/>',
  alert: '<path d="M12 4l8.6 15H3.4L12 4z"/><path d="M12 10v4.2M12 16.6v.5"/>',
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  check: '<path d="M5 12.5l4.2 4.2L19 6.8"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/>',
  rotate: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v4h-4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
  bone: '<path d="M8.5 15.5l7-7M6.5 12.5a2.2 2.2 0 1 1 2.6-2.6 2.2 2.2 0 1 1 2.6-2.6l5.8 5.8a2.2 2.2 0 1 1-2.6 2.6 2.2 2.2 0 1 1-2.6 2.6L6.5 12.5z"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
  chevronDown: '<path d="M6 9l6 6 6-6"/>',
  chevronRight: '<path d="M9 6l6 6-6 6"/>',
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4v-9z"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5z"/>',
  male: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9 11l3-3 3 3"/>',
  female: '<circle cx="12" cy="10" r="6"/><path d="M12 16v5M9 19h6"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.2l6 3.8-6 3.8V8.2z"/>',
};

export function icon(name, cls = '') {
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

/** 面包屑：items = [{label, href}] */
export function crumbs(items) {
  return `<nav class="crumbs" aria-label="面包屑">${items.map((it, i) => {
    const last = i === items.length - 1;
    const node = last ? `<span aria-current="page">${esc(it.label)}</span>` : `<a href="${it.href}">${esc(it.label)}</a>`;
    return node + (last ? '' : `<span class="sep">/</span>`);
  }).join('')}</nav>`;
}

/** 页面头：面包屑 + 标题 + 副标题 + 可选右侧操作 */
export function pageHead({ crumbs: c, eyebrow, title, lead, actions = '' }) {
  return `<header class="page-head">
    ${c ? crumbs(c) : ''}
    <div class="page-head-row">
      <div>
        ${eyebrow ? `<div class="eyebrow">${esc(eyebrow)}</div>` : ''}
        <h1 class="page-title">${esc(title)}</h1>
        ${lead ? `<p class="page-lead">${lead}</p>` : ''}
      </div>
      ${actions ? `<div class="page-actions">${actions}</div>` : ''}
    </div>
  </header>`;
}

/** 可信度信息条 G5 */
export function credBar({ entity = '', compact = false } = {}) {
  const d = `<button class="cred-fix" data-fix="${esc(entity)}">${icon('edit')} 内容纠错</button>`;
  if (compact) {
    return `<div class="cred-bar compact"><span class="cred-item">${icon('shield')} 依据公开解剖与运动医学科普资料整理</span><span class="cred-item">科普审校 · 编辑复核</span><span class="cred-item">更新 2026-12</span>${d}</div>`;
  }
  return `<div class="cred-bar">
    <div class="cred-item">${icon('shield')}<span><b>来源类型</b> 公开解剖学教材、运动医学科普资料与 3D 模型结构数据（BodyParts3D / HRA，CC BY 4.0）</span></div>
    <div class="cred-item">${icon('check')}<span><b>审校状态</b> 科普审校 · 编辑复核</span></div>
    <div class="cred-item">${icon('clock')}<span><b>最近更新</b> 2026-12-30</span></div>
    ${d}
  </div>`;
}

/** 非诊断常驻免责条（疼痛模块，不可关闭） */
export function painDisclaimer({ compact = false } = {}) {
  return `<div class="pain-disclaimer" role="note">
    <div class="pd-main">${icon('alert')}<div><b>非诊断说明：</b>本页内容用于了解可能涉及的肌肉与常见问题，<strong>不是诊断</strong>，不能替代医生或康复治疗师的专业判断。${compact ? '' : '<a href="#/about">查看完整免责与就医建议 →</a>'}</div></div>
    <details class="pd-flags"><summary>${icon('alert')} 出现哪些情况应及时就医（红旗症状）</summary><ul>${RED_FLAGS_LIST.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></details>
  </div>`;
}

export const RED_FLAGS_LIST = [
  '症状突然发生且非常剧烈，或短时间内快速加重。',
  '明显外伤后出现，或受伤时听到响声、出现明显肿胀、变形、无法负重。',
  '伴随肢体麻木、明显无力、行走困难，或出现大小便控制异常。',
  '伴随发热、不明原因体重下降、夜间持续疼痛或痛醒。',
  '胸痛伴随胸闷、气短、出汗、恶心，或疼痛向左肩、下颌放射。',
  '疼痛部位明显红、肿、热，或伴随皮肤破损、感染表现。',
];

export function redFlagsBlock() {
  return `<section class="redflags" aria-label="红旗症状">
    <div class="redflags-head">${icon('alert')}<h3>出现以下情况请及时就医</h3></div>
    <ul>${RED_FLAGS_LIST.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
    <p class="redflags-foot">如出现上述情形，请不要再依赖点位比对，尽快寻求专业医疗帮助；不确定时优先咨询专业人士。</p>
  </section>`;
}

export function strengthBadge(level, small = false) {
  const cls = level === '常见' ? 'lv-common' : level === '较常见' ? 'lv-mid' : 'lv-rare';
  return `<span class="strength ${cls}${small ? ' sm' : ''}">${esc(level)}</span>`;
}

export function tag(text, kind = '') {
  return `<span class="tag ${kind}">${esc(text)}</span>`;
}

export function emptyState(title, desc, action = '') {
  return `<div class="empty-state"><div class="es-ico">${icon('info')}</div><h3>${esc(title)}</h3><p>${esc(desc)}</p>${action}</div>`;
}

const LOCATOR_SIDE = { front: '正面', back: '背面' };

/** 单张模型截图定位卡片：对应肌群已在 3D 模型中整块染成绿色，不再绘制任何高亮框 */
function locatorSolo(info, caption) {
  return `<figure class="body-locator loc-one" role="img" aria-label="定位示意：${esc(caption)}（3D 模型截图，目标肌群绿色高亮）">
    <div class="bl-frame bl-solo">
      <img src="${info.src}" alt="" loading="lazy" decoding="async" draggable="false" />
      <span class="bl-side-tag">${LOCATOR_SIDE[info.side] || '正面'}</span>
      ${info.isolated ? `<span class="bl-iso-tag">深层结构 · 隔离显示</span>` : ''}
      <span class="bl-legend"><i></i>绿色高亮 = 目标肌群</span>
    </div>
    <p class="bl-note"><i class="bl-mark"></i>${esc(caption)}</p>
    ${info.isolated ? `<p class="bl-note sub">该肌肉位置较深或被浅层肌肉覆盖，为便于辨认，图中仅保留骨骼参照与该肌肉（绿色）。</p>` : ''}
  </figure>`;
}

/** 兜底：正 / 背两张无高亮的模型截图（如心肺类动作没有单一目标肌群） */
function locatorPlain(caption) {
  return `<figure class="body-locator loc-plain" role="img" aria-label="定位示意：${esc(caption)}">
    <div class="bl-pair">
      <div class="bl-fig"><div class="bl-frame"><img src="./img/body-front.webp" alt="" loading="lazy" decoding="async" draggable="false" /><span class="bl-side-tag">正面</span></div></div>
      <div class="bl-fig"><div class="bl-frame"><img src="./img/body-back.webp" alt="" loading="lazy" decoding="async" draggable="false" /><span class="bl-side-tag">背面</span></div></div>
    </div>
    <p class="bl-note"><i class="bl-mark"></i>${esc(caption)}</p>
  </figure>`;
}

/**
 * 肌肉详情页定位示意：使用 3D 模型肌肉模式截图，把该肌肉整体染成绿色（与 3D 探索选中态同一套着色）。
 * @param {object} muscle 肌肉实体（需含 id / zh）
 */
export function muscleLocator(muscle) {
  if (!muscle) return locatorPlain('人体区域示意');
  const info = LOCATOR_MAP[locatorHash([muscle.id])];
  return info ? locatorSolo(info, `${muscle.zh} · 模型定位（绿色为该肌肉）`) : locatorPlain(`${muscle.zh} · 模型定位示意`);
}

/**
 * 动作详情页定位示意：把该动作的主目标肌群在 3D 模型截图中整体染成绿色。
 * 数据集动作的主目标组合只有有限几种，图片按肌肉集合哈希复用。
 */
export function exerciseLocator(ex) {
  const ids = ex?.targets?.primary || [];
  const names = ids.map((id) => MUSCLE_MAP[id]?.zh).filter(Boolean);
  if (ids.length) {
    const info = LOCATOR_MAP[locatorHash(ids)];
    if (info) {
      const ns = names.slice(0, 4).join('、') + (names.length > 4 ? ' 等' : '');
      return locatorSolo(info, `主目标肌群：${ns}（绿色高亮）`);
    }
  }
  return locatorPlain('心肺 / 全身参与，不针对单一肌群');
}
