// 个人训练计划 · 正在训练中（逐项展示、标记完成、实时计时、结束保存到日历）
import { pageHead, icon, esc, tag, emptyState } from '../ui.js';
import {
  PLAN_SECTIONS, getPlan, getActiveSession, startOrResumeSession, toggleSessionItem, finishSession, clearActiveSession,
  sessionDoneCount, sessionItemTotal, fmtClock, fmtDur, metricBadge, metricUnit, planCleanups,
} from './store.js';

function setChip(item, si) {
  const st = item.sets[si];
  const val = item.metric === 'time' ? `${st.value} 秒` : `${st.value} 次`;
  const wt = Number(st.weight) > 0 ? `${st.weight} kg` : '自重';
  return `<span class="se-set"><i>第 ${si + 1} 组</i><b>${val}</b><span>${wt} · 休 ${st.rest} 秒</span></span>`;
}

function sessionItem(item, done) {
  return `<button type="button" class="se-item ${done ? 'done' : ''}" data-toggle="${item.uid}" aria-pressed="${done ? 'true' : 'false'}">
    <span class="se-check">${icon('check')}</span>
    <span class="se-body">
      <span class="se-title-row">
        <span class="se-name">${esc(item.name)}</span>
        <span class="tag soft">${esc(item.type)}</span>
        <span class="ed-metric-badge ${item.metric === 'time' ? 'time' : ''}">${metricBadge(item.metric)}</span>
        <span class="se-state" data-state>${done ? '已完成' : '点击标记完成'}</span>
      </span>
      <span class="se-sets">${item.sets.map((_, i) => setChip(item, i)).join('')}</span>
    </span>
  </button>`;
}

function sectionHTML(sec, items, session) {
  const doneN = items.filter((it) => session.done[it.uid]).length;
  return `<section class="se-section card" data-sec-block="${sec.key}">
    <div class="se-sec-head">
      <span class="ed-sec-ico">${icon(sec.icon)}</span>
      <b>${sec.zh}</b>
      <span class="se-count ${items.length && doneN === items.length ? 'all' : ''}" data-sec-count="${sec.key}">${doneN} / ${items.length}</span>
      <span class="se-sec-progress">${items.length ? (doneN === items.length ? '本部分已完成' : '按顺序逐项完成，点击卡片标记完成') : ''}</span>
    </div>
    <div class="se-list">${items.length ? items.map((it) => sessionItem(it, !!session.done[it.uid])).join('') : `<div class="se-empty">本计划未安排${sec.zh}动作。</div>`}</div>
  </section>`;
}

export function planSessionView({ params }) {
  const plan = getPlan(params.id);
  if (!plan) return emptyState('未找到这个训练计划', '它可能已被删除。', '<a class="btn btn-primary" href="#/plans">返回我的计划</a>');
  const session = startOrResumeSession(plan);
  const total = sessionItemTotal(session), done = sessionDoneCount(session);
  const pct = total ? Math.round((done / total) * 100) : 0;
  return `<div class="page plan-page" id="sessionRoot" data-plan="${esc(plan.id)}">
    ${pageHead({
      crumbs: [{ label: '首页', href: '#/' }, { label: '训练计划', href: '#/plans' }, { label: '正在训练' }],
      eyebrow: 'WORKOUT IN PROGRESS',
      title: plan.name,
      lead: '按「热身 → 主训练 → 拉伸」逐项完成。点击动作卡片即可标记 / 取消完成；计时从本次训练开始时实时累计，结束时点击「结束训练并保存」写入训练日历。',
      actions: `<a class="btn btn-ghost" href="#/plans">${icon('arrowLeft')} 稍后再练（保留进度）</a>`,
    })}
    ${plan.note ? `<p class="pc-note" style="margin:-8px 0 12px">${esc(plan.note)}</p>` : ''}
    <div class="session-top card">
      <div class="st-timer-wrap">
        <span class="st-timer" id="sessionTimer">${fmtDur((Date.now() - session.startedAt) / 1000)}</span>
        <span class="st-timer-label"><b>本次训练时长</b><span>开始于 ${fmtClock(session.startedAt)} · ${esc(session.date)}</span></span>
      </div>
      <div class="st-progress">
        <div class="st-progress-row"><span>整体进度</span><b id="sessionProgressText">${done} / ${total} 项</b></div>
        <div class="st-bar"><i id="sessionBar" style="width:${pct}%"></i></div>
      </div>
      <div class="st-actions">
        <button type="button" class="btn btn-primary" id="sessionFinish">${icon('check')} 结束训练并保存</button>
        <button type="button" class="btn btn-ghost" id="sessionDiscard">放弃本次训练</button>
      </div>
    </div>
    <div id="sessionSections">
      ${PLAN_SECTIONS.map((s) => sectionHTML(s, session.snapshot[s.key] || [], session)).join('')}
    </div>
    <div class="session-foot">
      <span>${icon('info')} 训练进度与计时基于本机时间保存；中途可点击「稍后再练」退出，返回本页会继续同一次训练。</span>
      <span>共 ${total} 项 · 已完成 ${done} 项</span>
    </div>
    <p class="micro-disclaimer">${icon('info')} 训练计划与记录仅保存在当前浏览器本地；训练前请评估自身状态，如有疼痛、伤病或慢性疾病请先咨询医生或康复治疗师。</p>
  </div>`;
}

export function mountSession(el, { app, params }) {
  const plan = getPlan(params.id);
  const session = getActiveSession();
  if (!plan || !session) { app.navigate('#/plans', { render: true }); return; }
  const root = el.querySelector('#sessionRoot') || el;
  const timerEl = root.querySelector('#sessionTimer');
  const barEl = root.querySelector('#sessionBar');
  const pText = root.querySelector('#sessionProgressText');
  const tick = () => { if (timerEl) timerEl.textContent = fmtDur((Date.now() - session.startedAt) / 1000); };
  tick();
  const timer = setInterval(tick, 500);
  planCleanups.add(() => clearInterval(timer));

  const refreshProgress = () => {
    const total = sessionItemTotal(session), done = sessionDoneCount(session);
    pText.textContent = `${done} / ${total} 项`;
    barEl.style.width = (total ? Math.round((done / total) * 100) : 0) + '%';
    for (const s of PLAN_SECTIONS) {
      const items = session.snapshot[s.key] || [];
      const dn = items.filter((it) => session.done[it.uid]).length;
      const badge = el.querySelector(`[data-sec-count="${s.key}"]`);
      if (badge) { badge.textContent = `${dn} / ${items.length}`; badge.classList.toggle('all', !!items.length && dn === items.length); }
      const prog = el.querySelector(`[data-sec-block="${s.key}"] .se-sec-progress`);
      if (prog) prog.textContent = items.length ? (dn === items.length ? '本部分已完成' : '按顺序逐项完成，点击卡片标记完成') : '';
    }
    const foot = el.querySelector('.session-foot span:last-child');
    if (foot) foot.textContent = `共 ${total} 项 · 已完成 ${done} 项`;
  };

  root.addEventListener('click', (e) => {
    const itemBtn = e.target.closest('[data-toggle]');
    if (itemBtn) {
      const uid = itemBtn.dataset.toggle;
      toggleSessionItem(session, uid);
      const done = !!session.done[uid];
      itemBtn.classList.toggle('done', done);
      itemBtn.setAttribute('aria-pressed', done ? 'true' : 'false');
      const st = itemBtn.querySelector('[data-state]');
      if (st) st.textContent = done ? '已完成' : '点击标记完成';
      refreshProgress();
      return;
    }
    if (e.target.closest('#sessionFinish')) {
      const total = sessionItemTotal(session), done = sessionDoneCount(session);
      if (done < total && !confirm(`还有 ${total - done} 项未完成，仍要结束并保存本次训练吗？`)) return;
      const rec = finishSession(session);
      const back = app;
      back.navigate(`#/calendar?date=${encodeURIComponent(rec.date)}&saved=1`, { render: true });
      return;
    }
    if (e.target.closest('#sessionDiscard')) {
      if (!confirm('确定放弃本次训练吗？本次进度不会写入训练日历。')) return;
      clearActiveSession();
      app.navigate('#/plans', { render: true });
    }
  });
}
