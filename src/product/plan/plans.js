// 个人训练计划 · 我的计划列表 与 训练日历（视图 + 交互挂载）
import { pageHead, icon, esc, tag, emptyState } from '../ui.js';
import {
  PLAN_SECTIONS, loadPlans, deletePlan, duplicatePlan, createSamplePlan, planItemCount, fmtClock, fmtDur, fmtDurShort,
  getActiveSession, clearActiveSession, sessionDoneCount, sessionItemTotal, todayStr, monthOf, shiftMonth, monthLabel,
  dateCN, historyForDate, historyForMonth, deleteHistoryRecord, metricBadge, pad2,
} from './store.js';

function tabs(active) {
  return `<nav class="plan-tabs" aria-label="训练计划模块">
    <a class="${active === 'plans' ? 'active' : ''}" href="#/plans">${icon('train')} 我的计划</a>
    <a class="${active === 'calendar' ? 'active' : ''}" href="#/calendar">${icon('clock')} 训练日历</a>
  </nav>`;
}

function liveBanner(active) {
  if (!active) return '';
  const done = sessionDoneCount(active), total = sessionItemTotal(active);
  return `<div class="live-banner card">
    <div class="lb-copy"><span class="lb-dot"></span><div><b>有一场训练正在进行：${esc(active.planName)}</b><small>开始于 ${fmtClock(active.startedAt)} · 已完成 ${done} / ${total} 项 · 点击继续或放弃</small></div></div>
    <div class="ef-actions" style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn btn-ghost btn-sm" data-discard-session="1">放弃本次训练</button>
      <a class="btn btn-primary btn-sm" href="#/plan/session/${active.planId}">${icon('play')} 继续训练</a>
    </div>
  </div>`;
}

function planCard(p) {
  const c = planItemCount(p);
  const preview = (key) => {
    const names = p.sections[key].map((it) => it.name);
    return names.length ? names.join('、') : '未安排';
  };
  return `<article class="plan-card card">
    <div class="pc-head"><h3 class="pc-name">${esc(p.name || '未命名计划')}</h3><span class="pc-updated">更新 ${esc((p.updatedAt || '').slice(0, 10))}</span></div>
    ${p.note ? `<p class="pc-note">${esc(p.note)}</p>` : ''}
    <div class="pc-stats">
      <div class="pc-stat"><b>${c.warmup}</b><span>热身</span></div>
      <div class="pc-stat"><b>${c.main}</b><span>主训练</span></div>
      <div class="pc-stat"><b>${c.stretch}</b><span>拉伸</span></div>
      <div class="pc-stat"><b>${c.sets}</b><span>总组数</span></div>
    </div>
    <div class="pc-preview">
      ${PLAN_SECTIONS.map((s) => `<div class="pc-sec"><em>${s.zh}</em><span>${esc(preview(s.key))}</span></div>`).join('')}
    </div>
    <div class="pc-actions">
      <a class="btn btn-primary" href="#/plan/session/${p.id}">${icon('play')} 开始训练</a>
      <a class="btn btn-soft" href="#/plan/edit/${p.id}">${icon('edit')} 编辑</a>
      <button class="btn btn-ghost" data-dup="${p.id}">复制</button>
      <button class="btn btn-ghost btn-danger" data-del="${p.id}">删除</button>
    </div>
  </article>`;
}

/** 我的计划列表 */
export function plansView() {
  const plans = loadPlans();
  const active = getActiveSession();
  return `<div class="page plan-page" id="planRoot">
    ${pageHead({
      crumbs: [{ label: '首页', href: '#/' }, { label: '训练计划' }],
      eyebrow: 'MY TRAINING PLANS',
      title: '个人训练计划',
      lead: '创建并保存自己的训练计划：每份计划包含<b>热身、主训练、拉伸</b>三部分，可添加多个动作、调整顺序与组数；开始训练后逐项打卡并实时计时，完成后自动写入训练日历。',
      actions: `<a class="btn btn-primary" href="#/plan/new">${icon('train')} 新建计划</a><a class="btn btn-ghost" href="#/calendar">${icon('clock')} 训练日历</a>`,
    })}
    ${tabs('plans')}
    ${liveBanner(active)}
    ${plans.length ? `<div class="plan-grid">${plans.map(planCard).join('')}</div>` : `<div class="plan-empty card">
      <div class="pe-ico">${icon('train')}</div>
      <h3>还没有训练计划</h3>
      <p>新建一份计划：从动作库挑选热身、主训练与拉伸动作，设置每个动作的组数、每组次数 / 保持时间、重量与组间歇，保存后即可开始训练。</p>
      <div class="pe-actions"><a class="btn btn-primary" href="#/plan/new">${icon('train')} 新建计划</a><button class="btn btn-soft" data-sample="1">恢复示例计划</button></div>
    </div>`}
    <p class="micro-disclaimer">${icon('info')} 训练计划与历史记录仅保存在当前浏览器本地（localStorage），不会上传服务器；清除浏览器数据会丢失记录。计划内容仅作个人记录与训练安排参考，不构成训练处方。</p>
  </div>`;
}

export function mountPlans(el, { app }) {
  const root = el.querySelector('#planRoot') || el;
  root.addEventListener('click', (e) => {
    const del = e.target.closest('[data-del]');
    if (del) {
      const p = loadPlans().find((x) => x.id === del.dataset.del);
      if (!p) return;
      if (!confirm(`确定删除计划「${p.name}」吗？删除计划不会删除已保存的训练历史。`)) return;
      deletePlan(p.id);
      app.navigate('#/plans', { replace: true, render: true });
      return;
    }
    const dup = e.target.closest('[data-dup]');
    if (dup) { duplicatePlan(dup.dataset.dup); app.navigate('#/plans', { replace: true, render: true }); return; }
    const sample = e.target.closest('[data-sample]');
    if (sample) { createSamplePlan(); app.navigate('#/plans', { replace: true, render: true }); return; }
    const discard = e.target.closest('[data-discard-session]');
    if (discard) {
      if (!confirm('放弃当前正在进行的训练？本次未结束的训练进度不会保存。')) return;
      clearActiveSession();
      app.navigate('#/plans', { replace: true, render: true });
    }
  });
}

// ================================================================ 训练日历
function dayCell(ym, day, today, selected, count) {
  const ds = `${ym}-${pad2(day)}`;
  const cls = ['cal-cell'];
  if (ds === today) cls.push('today');
  if (ds === selected) cls.push('selected');
  if (count > 0) cls.push('has-rec');
  return `<a class="${cls.join(' ')}" href="#/calendar?month=${ym}&date=${ds}" aria-label="${ds}${count ? ' 有 ' + count + ' 次训练记录' : ' 无训练记录'}">
    <span>${day}</span>
    ${count > 0 ? `<span class="cal-dots">${Array.from({ length: Math.min(count, 3) }).map(() => '<i></i>').join('')}</span>` : '<span class="cal-dots"></span>'}
  </a>`;
}

function logCard(r) {
  const secs = PLAN_SECTIONS.map((s) => {
    const items = (r.sections && r.sections[s.key]) || [];
    if (!items.length) return '';
    return `<div class="log-sec">
      <div class="log-sec-title">${icon(s.icon)} ${s.zh}<em>${items.length} 项</em></div>
      ${items.map((it) => `<div class="log-item">
        <div class="log-item-head">
          <b>${esc(it.name)}</b>
          <span class="ed-metric-badge ${it.metric === 'time' ? 'time' : ''}">${metricBadge(it.metric)}</span>
          <span class="${it.done ? 'log-done' : 'log-undone'}">${it.done ? '已完成' : '未完成'}</span>
        </div>
        <table class="log-sets">
          <thead><tr><th>组</th><th>${it.metric === 'time' ? '保持时间（秒）' : '次数'}</th><th>重量（kg）</th><th>组间歇（秒）</th></tr></thead>
          <tbody>${it.sets.map((st, i) => `<tr><td>第 ${i + 1} 组</td><td>${it.metric === 'time' ? st.value + ' 秒' : st.value + ' 次'}</td><td>${Number(st.weight) > 0 ? st.weight : '0（自重）'}</td><td>${st.rest} 秒</td></tr>`).join('')}</tbody>
        </table>
      </div>`).join('')}
    </div>`;
  }).join('');
  return `<article class="log-card" data-log="${r.id}">
    <div class="log-head"><b>${esc(r.planName)}</b><span class="log-time">${fmtClock(r.startedAt)}–${fmtClock(r.endedAt)} · 时长 ${fmtDurShort(r.durationSec)}（${fmtDur(r.durationSec)}）</span></div>
    <div class="log-meta">
      <span class="tag brand-soft">完成 ${r.doneItems}/${r.totalItems} 项</span>
      ${r.doneItems >= r.totalItems && r.totalItems > 0 ? tag('全部完成', 'soft') : tag('部分完成', 'soft')}
      <button class="log-del" data-del-log="${r.id}">${icon('close')} 删除记录</button>
    </div>
    ${secs || '<p class="muted small">本次训练没有记录到动作。</p>'}
  </article>`;
}

/** 训练日历 + 当日详情 */
export function calendarView({ query }) {
  const today = todayStr();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(query.date || '') ? query.date : today;
  const ym = /^\d{4}-\d{2}$/.test(query.month || '') ? query.month : monthOf(date);
  const [y, m] = ym.split('-').map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const firstDow = (new Date(y, m - 1, 1).getDay() + 6) % 7; // 周一为一周开始
  const byDate = {};
  for (const r of historyForMonth(ym)) (byDate[r.date] = byDate[r.date] || []).push(r);
  const recs = historyForDate(date);
  const prevYm = shiftMonth(ym, -1), nextYm = shiftMonth(ym, 1);
  const monthDays = Object.keys(byDate).length;
  const monthTotal = Object.values(byDate).reduce((a, v) => a + v.length, 0);
  const monthDur = Object.values(byDate).flat().reduce((a, r) => a + (r.durationSec || 0), 0);
  const cells = [];
  for (let i = 0; i < firstDow; i++) cells.push('<span class="cal-cell blank" aria-hidden="true"></span>');
  for (let d = 1; d <= daysInMonth; d++) cells.push(dayCell(ym, d, today, date, (byDate[`${ym}-${pad2(d)}`] || []).length));

  return `<div class="page plan-page" id="planRoot">
    ${pageHead({
      crumbs: [{ label: '首页', href: '#/' }, { label: '训练计划', href: '#/plans' }, { label: '训练日历' }],
      eyebrow: 'TRAINING CALENDAR',
      title: '训练日历',
      lead: '每次完成训练后，按日期自动记入日历。点击日历中的日期，可查看当天的热身、拉伸与各动作详情：组数、每组次数 / 保持时间、重量与组间歇。',
      actions: `<a class="btn btn-ghost" href="#/plans">${icon('arrowLeft')} 返回我的计划</a><a class="btn btn-primary" href="#/plan/new">${icon('train')} 新建计划</a>`,
    })}
    ${tabs('calendar')}
    ${query.saved === '1' ? `<div class="save-banner">${icon('check')} 本次训练已保存并记入 ${esc(date)} 的训练日历。</div>` : ''}
    <div class="cal-layout">
      <section class="cal-card card">
        <div class="cal-head">
          <h2>${monthLabel(ym)}</h2>
          <div class="cal-nav">
            <a href="#/calendar?month=${prevYm}&date=${date}" aria-label="上个月" title="上个月">${icon('chevronRight', 'flip')}</a>
            <a class="cal-today" href="#/calendar">回到今天</a>
            <a href="#/calendar?month=${nextYm}&date=${date}" aria-label="下个月" title="下个月">${icon('chevronRight')}</a>
          </div>
        </div>
        <div class="cal-week">${['一', '二', '三', '四', '五', '六', '日'].map((w) => `<span>${w}</span>`).join('')}</div>
        <div class="cal-grid">${cells.join('')}</div>
        <div class="cal-sum">
          <span><b>${monthDays}</b>训练天数</span>
          <span><b>${monthTotal}</b>训练次数</span>
          <span><b>${fmtDurShort(monthDur)}</b>本月总时长</span>
        </div>
      </section>

      <section class="cal-detail card" id="calDetail">
        <div class="cal-detail-head">
          <h2>${esc(dateCN(date))}${date === today ? '（今天）' : ''}</h2>
          <small>${esc(date)}${recs.length ? ` · ${recs.length} 次训练` : ''}</small>
        </div>
        ${recs.length ? recs.map(logCard).join('') : `<div class="cal-empty">
          <div class="ce-ico">${icon('clock')}</div>
          <p>这一天还没有训练记录。</p>
          <p>选择一份计划开始训练，完成后会自动记录在这里；也可以点击日历中的绿色日期查看历史详情。<br/><a href="#/plans">去我的计划开始训练 →</a></p>
        </div>`}
      </section>
    </div>
    <p class="micro-disclaimer">${icon('info')} 训练历史仅保存在当前浏览器本地；删除记录后无法恢复。</p>
  </div>`;
}

export function mountCalendar(el, { app }) {
  const root = el.querySelector('#planRoot') || el;
  root.addEventListener('click', (e) => {
    const del = e.target.closest('[data-del-log]');
    if (!del) return;
    if (!confirm('确定删除这条训练记录吗？删除后无法恢复。')) return;
    deleteHistoryRecord(del.dataset.delLog);
    app.navigate(location.hash || '#/calendar', { replace: true, render: true });
  });
}
