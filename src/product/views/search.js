import { searchAll, SEARCH_SUGGESTIONS, REGION_MAP, MUSCLE_MAP, ISSUE_MAP, MUSCLES, EXERCISES, ISSUES, PAIN_POINTS, INJURIES, REHAB } from '../data/index.js';
import { icon, esc, tag, strengthBadge, emptyState } from '../ui.js';

export function searchView({ query }) {
  const q = (query.q || '').trim();
  const res = q ? searchAll(q) : null;
  const total = res ? res.muscles.length + res.exercises.length + res.issues.length + res.points.length + res.injuries.length + res.rehab.length : 0;

  const group = (title, iconName, items, render, allHref) => `<section class="card block sr-group">
    <div class="block-head"><h2 class="block-title">${icon(iconName)} ${title} <span class="h4-count">${items.length}</span></h2>${items.length ? `<a class="mini-link" href="${allHref}">查看全部 →</a>` : ''}</div>
    ${items.length ? `<div class="sr-list">${items.slice(0, 6).map(render).join('')}</div>` : `<p class="muted small">没有匹配的${title}。</p>`}
  </section>`;

  return `<div class="page search-page">
    <header class="page-head">
      <nav class="crumbs" aria-label="面包屑"><a href="#/">首页</a><span class="sep">/</span><span aria-current="page">搜索</span></nav>
      <div class="eyebrow">SEARCH</div>
      <h1 class="page-title">搜索</h1>
      <form class="search-hero card" id="searchPageForm" role="search">
        ${icon('search')}
        <input id="searchPageInput" name="q" type="search" value="${esc(q)}" placeholder="搜索肌肉、训练动作、常见问题或点位，例如「肩袖」「臀桥」「足底」" autocomplete="off" />
        <button class="btn btn-primary" type="submit">搜索</button>
      </form>
      <div class="search-sugs"><span>试试：</span>${SEARCH_SUGGESTIONS.map((s) => `<a href="#/search?q=${encodeURIComponent(s)}">${esc(s)}</a>`).join('')}</div>
    </header>

    ${!q ? `<div class="search-blank card">
      <div class="es-ico">${icon('search')}</div>
      <h3>输入关键词开始搜索</h3>
      <p>可以搜索肌肉名称、别名或所属区域，也可以搜索训练动作、常见问题词条与身体点位。当前已收录 ${MUSCLES.length} 块肌肉、${EXERCISES.length} 个动作、${ISSUES.length} 个常见问题词条、${PAIN_POINTS.length} 个点位、${INJURIES.length} 条运动损伤与 ${REHAB.length} 项康复训练。</p>
      <div class="three-entries">
        <a class="btn btn-soft" href="#/explore">${icon('body')} 3D 肌肉探索</a>
        <a class="btn btn-soft" href="#/exercises">${icon('train')} 训练动作</a>
        <a class="btn btn-soft" href="#/pain">${icon('locate')} 疼痛位置查询</a>
      </div>
    </div>` : total === 0 ? emptyState(`没有找到与「${q}」相关的内容`, '可以尝试更通用的术语，例如部位名称（肩、腰、膝）、肌肉名称或动作名称；也可以从三个入口继续浏览。',
      `<div class="empty-actions"><a class="btn btn-primary" href="#/explore">3D 肌肉探索</a><a class="btn btn-soft" href="#/exercises">训练动作</a><a class="btn btn-soft" href="#/pain">疼痛位置查询</a></div>`) : `
      <div class="sr-summary">找到 <b>${total}</b> 条与「${esc(q)}」相关的内容</div>
      <div class="search-grid">
        ${group('肌肉', 'body', res.muscles, (m) => `<a class="sr-item" href="#/muscle/${m.id}"><span class="sr-name">${esc(m.zh)}<small>${esc(m.en)}</small></span><span class="sr-meta">${esc(REGION_MAP[m.region].zh)} · ${esc(m.group)}</span>${icon('arrowRight')}</a>`, '#/explore')}
        ${group('训练动作', 'train', res.exercises, (e) => `<a class="sr-item" href="#/exercise/${e.id}"><span class="sr-name">${esc(e.name)}<small>${esc(e.type)} · ${esc(e.equipment)} · ${esc(e.difficulty)}</small></span><span class="sr-meta">${e.regions.map((r) => REGION_MAP[r].zh).join(' / ')}</span>${icon('arrowRight')}</a>`, '#/exercises')}
        ${group('常见问题词条', 'info', res.issues, (i) => `<a class="sr-item" href="#/issue/${i.id}"><span class="sr-name">${esc(i.zh)}<small>${esc(i.what.slice(0, 46))}…</small></span><span class="sr-meta">非诊断科普</span>${icon('arrowRight')}</a>`, '#/pain')}
        ${group('疼痛点位', 'locate', res.points, (p) => `<a class="sr-item" href="#/pain/${p.id}"><span class="sr-name">${esc(p.name)}<small>${p.side === 'front' ? '正面' : '背面'} · ${esc(p.desc.slice(0, 40))}…</small></span><span class="sr-meta">${esc(REGION_MAP[p.region].zh)}</span>${icon('arrowRight')}</a>`, '#/pain')}
        ${group('运动损伤', 'alert', res.injuries, (x) => `<a class="sr-item" href="#/injury/${x.id}"><span class="sr-name">${esc(x.zh)}<small>${esc(x.summary.slice(0, 44))}…</small></span><span class="sr-meta">${esc(x.group)}</span>${icon('arrowRight')}</a>`, '#/injuries')}
        ${group('康复训练', 'train', res.rehab, (r) => `<a class="sr-item" href="#/rehab/${r.id}"><span class="sr-name">${esc(r.zh)}<small>${esc(r.summary.slice(0, 44))}…</small></span><span class="sr-meta">${esc(r.group)}</span>${icon('arrowRight')}</a>`, '#/rehab')}
      </div>`}
  </div>`;
}

export function mountSearch(el, { app }) {
  const form = el.querySelector('#searchPageForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = form.querySelector('input').value.trim();
    app.navigate(q ? '#/search?q=' + encodeURIComponent(q) : '#/search', { render: true });
  });
}
