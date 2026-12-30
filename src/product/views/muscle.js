import { MUSCLE_MAP, REGION_MAP, musclesOfRegion, exercisesForMuscle, painPointsForMuscle, MUSCLES } from '../data/index.js';
import { pageHead, credBar, icon, esc, tag, strengthBadge, muscleLocator, emptyState } from '../ui.js';

function exCard(ex, role) {
  const roleCls = role === 'primary' ? 'r-p' : role === 'secondary' ? 'r-s' : 'r-t';
  return `<a class="ex-mini card" href="#/exercise/${ex.id}">
    <div class="ex-mini-top"><span class="role-badge ${roleCls}">${role === 'primary' ? '主目标' : role === 'secondary' ? '协同' : '稳定'}</span>
      <span class="ex-mini-meta">${esc(ex.type)} · ${esc(ex.difficulty)} · ${esc(ex.equipment)}</span></div>
    <h4>${esc(ex.name)}</h4>
    <p>${esc(ex.summary)}</p>
  </a>`;
}

export function muscleView({ params }) {
  const m = MUSCLE_MAP[params.id];
  if (!m) return emptyState('未找到这块肌肉', '链接可能已过期，或该词条尚未收录。', '<a class="btn btn-primary" href="#/explore">前往 3D 肌肉探索</a>');
  const r = REGION_MAP[m.region];
  const ex = exercisesForMuscle(m.id);
  const pts = painPointsForMuscle(m.id);
  const siblings = musclesOfRegion(m.region).filter((x) => x.id !== m.id);
  const regionExercises = [...new Set(siblings.flatMap((s) => exercisesForMuscle(s.id).all.map((e) => e.id)))];

  const body = `
    ${pageHead({
      crumbs: [{ label: '首页', href: '#/' }, { label: '3D 肌肉探索', href: '#/explore' }, { label: m.zh }],
      eyebrow: `MUSCLE · ${r.code} ${r.zh}`,
      title: m.zh,
      lead: `${esc(m.en)}${m.alias ? ' · 又称：' + esc(m.alias) : ''}`,
    })}
    <div class="detail-grid">
      <aside class="detail-side">
        <div class="card side-card sticky">
          <div class="side-title">${icon('body')} 定位示意</div>
          ${muscleLocator(m)}
          <p class="side-desc">${esc(r.zh)}：${esc(r.summary)}</p>
          <a class="btn btn-primary btn-block" href="#/explore?muscle=${m.id}">${icon('body')} 在 3D 模型中查看 ${icon('arrowRight')}</a>
          <a class="btn btn-soft btn-block" href="#/exercises?muscle=${m.id}">${icon('train')} 只看这块肌肉的训练动作</a>
          <div class="side-note">${icon('info')} 点击后将在 3D 探索中自动选中「${esc(m.zh)}」并聚焦。</div>
        </div>
      </aside>
      <div class="detail-main">
        <div class="tagrow big">
          ${tag(`${r.code} ${r.zh}`, 'brand')}${tag(m.group, 'soft')}${tag(m.layer, 'line')}
          ${m.functions.length ? tag('功能 ' + m.functions.length + ' 条', 'line') : ''}
        </div>
        <section class="card block">
          <h2 class="block-title">${icon('locate')} 位置</h2>
          <p class="prose">${esc(m.position)}</p>
        </section>
        <section class="card block">
          <h2 class="block-title">${icon('layers')} 主要功能</h2>
          <ul class="feature-list">${m.functions.map((f) => `<li><span class="fl-dot"></span><span>${esc(f)}</span></li>`).join('')}</ul>
        </section>
        <section class="card block">
          <h2 class="block-title">${icon('info')} 相关说明</h2>
          <p class="prose">${esc(m.notes)}</p>
          <div class="callout soft">${icon('info')}<div><b>层次与区域：</b>${esc(m.zh)}属于「${esc(r.zh)}」区域的「${esc(m.group)}」，位于${esc(m.layer)}层次。区域划分同时用于 3D 分组、训练筛选与疼痛点位归属。</div></div>
        </section>

        <section class="card block">
          <div class="block-head">
            <h2 class="block-title">${icon('train')} 相关训练动作</h2>
            <span class="pill">${ex.all.length} 个动作</span>
          </div>
          ${ex.all.length ? `
            ${ex.primary.length ? (() => { const list = ex.primary.slice(0, 6); return `<h3 class="sub-h">主目标肌 <small>动作的主要发力对象 · 共 ${ex.primary.length} 个</small></h3><div class="ex-mini-grid">${list.map((e) => exCard(e, 'primary')).join('')}</div>${ex.primary.length > list.length ? `<p class="block-note">仅展示前 ${list.length} 个主目标动作，<a href="#/exercises?muscle=${m.id}">查看全部 ${ex.primary.length} 个 →</a></p>` : ''}`; })() : ''}
            ${ex.secondary.length ? (() => { const list = ex.secondary.slice(0, 4); return `<h3 class="sub-h">协同肌 <small>动作中共同参与 · 共 ${ex.secondary.length} 个</small></h3><div class="ex-mini-grid">${list.map((e) => exCard(e, 'secondary')).join('')}</div>`; })() : ''}
            ${ex.stabilizer.length ? (() => { const list = ex.stabilizer.slice(0, 4); return `<h3 class="sub-h">稳定肌 <small>维持姿势与关节稳定 · 共 ${ex.stabilizer.length} 个</small></h3><div class="ex-mini-grid">${list.map((e) => exCard(e, 'stabilizer')).join('')}</div>`; })() : ''}
            <div class="block-foot"><a class="btn btn-soft" href="#/exercises?muscle=${m.id}">查看全部 ${ex.all.length} 个相关动作 ${icon('arrowRight')}</a></div>
          ` : `<p class="muted">该肌肉暂未关联训练动作。你可以<a href="#/exercises?region=${r.id}">查看 ${esc(r.zh)} 区域的其他动作</a>。</p>`}
        </section>

        <section class="card block">
          <h2 class="block-title">${icon('locate')} 常被一并讨论的不适点位</h2>
          ${pts.length ? `<p class="block-lead">以下点位常会提到这块肌肉，仅作认知跳转，不代表不适一定来自该肌肉。</p>
            <div class="point-list">${pts.slice(0, 6).map(({ point, strength, why }) => `
              <a class="point-item" href="#/pain/${point.id}">
                <span class="pi-name">${esc(point.name)} <small>${esc(REGION_MAP[point.region].zh)} · ${point.side === 'front' ? '正面' : '背面'}</small></span>
                ${strengthBadge(strength)}
                <span class="pi-why">${esc(why)}</span>
              </a>`).join('')}</div>
            <div class="block-foot"><a class="btn btn-soft" href="#/pain">前往疼痛位置查询 ${icon('arrowRight')}</a></div>`
            : `<p class="muted">该肌肉暂未关联到常见不适点位。</p>`}
        </section>

        <section class="card block">
          <h2 class="block-title">${icon('body')} 同区域的其他肌肉</h2>
          <div class="chip-wrap">${siblings.map((s) => `<a class="chip-link" href="#/muscle/${s.id}">${esc(s.zh)}<small>${esc(s.group)}</small></a>`).join('')}</div>
          ${regionExercises.length ? `<p class="muted small">该区域共关联 ${regionExercises.length} 个训练动作，<a href="#/exercises?region=${r.id}">查看 ${esc(r.zh)} 区域动作 →</a></p>` : ''}
        </section>

        ${credBar({ entity: m.zh })}
        <p class="micro-disclaimer">${icon('info')} 以上内容用于解剖与训练科普认知，不构成医疗建议；如存在持续疼痛或疾病情况，请咨询医生或康复治疗师。</p>
      </div>
    </div>`;
  return `<div class="page">${body}</div>`;
}
