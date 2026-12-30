import { ISSUE_MAP, MUSCLE_MAP, REGION_MAP, pointsForIssue, muscleName } from '../data/index.js';
import { pageHead, icon, esc, tag, painDisclaimer, redFlagsBlock, strengthBadge, emptyState, credBar } from '../ui.js';

export function issueView({ params }) {
  const iss = ISSUE_MAP[params.id];
  if (!iss) return emptyState('未找到该常见问题词条', '链接可能已过期。', '<a class="btn btn-primary" href="#/pain">前往疼痛位置查询</a>');
  const pts = pointsForIssue(iss.id);

  return `<div class="page issue-page">
    ${pageHead({
      crumbs: [{ label: '首页', href: '#/' }, { label: '疼痛位置查询', href: '#/pain' }, { label: iss.zh }],
      eyebrow: 'COMMON CONCERN · 非诊断科普词条',
      title: iss.zh,
      lead: `${iss.alias ? '又称：' + esc(iss.alias) + '。' : ''}${esc(iss.what)}`,
      actions: `<a class="btn btn-ghost" href="#/pain">${icon('arrowLeft')} 返回点位图</a>`,
    })}
    ${painDisclaimer()}

    <div class="detail-grid">
      <aside class="detail-side">
        <div class="card side-card sticky">
          <div class="side-title">${icon('locate')} 关联点位</div>
          ${pts.length ? pts.map(({ point, strength, why }) => `
            <a class="rel-point" href="#/pain/${point.id}">
              <div class="rp-head"><b>${esc(point.name)}</b>${strengthBadge(strength, true)}</div>
              <small>${esc(REGION_MAP[point.region].zh)} · ${point.side === 'front' ? '正面' : '背面'}</small>
              <p>${esc(why)}</p>
            </a>`).join('') : `<p class="muted">暂未关联点位。</p>`}
          <div class="side-note">${icon('info')} 点位与词条是「常被一并讨论」的关系，不是因果或诊断关系。</div>
        </div>
      </aside>

      <div class="detail-main">
        <section class="card block">
          <h2 class="block-title">${icon('book')} 这是什么</h2>
          <p class="prose">${esc(iss.what)}</p>
        </section>
        <section class="card block">
          <h2 class="block-title">${icon('info')} 典型表现</h2>
          <ul class="cue-list plain">${iss.signs.map((s) => `<li>${icon('check')}<span>${esc(s)}</span></li>`).join('')}</ul>
        </section>
        <section class="card block">
          <h2 class="block-title">${icon('layers')} 常见诱因与相关活动</h2>
          <div class="two-col">
            <div><h3 class="sub-h">常见诱因</h3><ul class="dot-list">${iss.triggers.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>
            <div><h3 class="sub-h">常一并被提及的活动</h3><ul class="dot-list">${iss.activities.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>
          </div>
        </section>
        <section class="card block">
          <h2 class="block-title">${icon('search')} 一般性自我观察角度</h2>
          <p class="block-lead">以下只是帮助你就医时更清楚地描述情况的角度，<b>不是自测步骤或自诊清单</b>。</p>
          <ul class="feature-list">${iss.observe.map((s) => `<li><span class="fl-dot"></span><span>${esc(s)}</span></li>`).join('')}</ul>
        </section>
        <section class="card block">
          <h2 class="block-title">${icon('shield')} 一般性负荷与活动常识</h2>
          <p class="prose">${esc(iss.load)}</p>
          <div class="callout warn">${icon('alert')}<div>以上为通识性提醒，<b>不是治疗方案、康复处方或手法指导</b>。具体处理请咨询医生或康复治疗师。</div></div>
        </section>
        <section class="card block warn-block">
          <h2 class="block-title">${icon('alert')} 何时就医</h2>
          <p class="prose">${esc(iss.whenToSee)}</p>
          <p class="block-note">不确定时优先咨询专业人士；如出现下方红旗症状，请及时寻求医疗帮助。</p>
        </section>

        ${redFlagsBlock()}

        <section class="card block">
          <h2 class="block-title">${icon('body')} 相关候选肌肉</h2>
          <p class="block-lead">这些肌肉在该类不适的科普讨论中常被提及，点击可查看位置与功能。</p>
          <div class="muscle-chip-grid">${iss.relatedMuscles.map((id) => {
            const m = MUSCLE_MAP[id]; if (!m) return '';
            return `<a class="muscle-chip" href="#/muscle/${m.id}"><b>${esc(muscleName(id))}</b><small>${esc(REGION_MAP[m.region].zh)} · ${esc(m.group)}</small></a>`;
          }).join('')}</div>
        </section>

        ${credBar({ entity: iss.zh })}
        <p class="micro-disclaimer">${icon('info')} 本词条为科普内容，不构成诊断或医疗建议，也不提供用药、治疗或康复处方。</p>
      </div>
    </div>
  </div>`;
}
