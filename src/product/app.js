import { icon, esc } from './ui.js';
import { homeView } from './views/home.js';
import { openExplore, leaveExplore, refreshExploreQuery } from './views/explore.js';
import { muscleView } from './views/muscle.js';
import { exercisesView, mountExercises } from './views/exercises.js';
import { exerciseView } from './views/exercise.js';
import { painView, painResultView } from './views/pain.js';
import { issueView } from './views/issues.js';
import { searchView, mountSearch } from './views/search.js';
import { aboutView } from './views/about.js';
import { injuriesView, injuryDetailView, rehabListView, rehabDetailView } from './views/injuries.js';
import { plansView, mountPlans, calendarView, mountCalendar, planEditorView, mountEditor, planSessionView, mountSession, leavePlan } from './plan/index.js';

const NAV = [
  { key: 'home', label: '首页', href: '#/' },
  { key: 'explore', label: '3D 肌肉探索', href: '#/explore' },
  { key: 'exercises', label: '训练动作', href: '#/exercises' },
  { key: 'plans', label: '训练计划', href: '#/plans' },
  { key: 'pain', label: '疼痛位置查询', href: '#/pain' },
  { key: 'about', label: '关于与免责声明', href: '#/about' },
];

function parseHash() {
  const raw = (location.hash || '#/').replace(/^#/, '') || '/';
  const [pathPart, queryPart = ''] = raw.split('?');
  const segs = pathPart.split('/').filter(Boolean).map((s) => decodeURIComponent(s));
  const query = {};
  for (const [k, v] of new URLSearchParams(queryPart)) query[k] = v;
  return { segs, query, path: '/' + segs.join('/') };
}

export class App {
  constructor() {
    this.header = document.getElementById('siteHeader');
    this.footer = document.getElementById('siteFooter');
    this.viewEl = document.getElementById('view');
    this.exploreRoot = document.getElementById('exploreRoot');
    this.modal = document.getElementById('fixModal');
    this.route = 'home';
    this.#renderShell();
    this.#bindGlobal();
    window.addEventListener('hashchange', () => this.render());
  }

  #renderShell() {
    this.header.innerHTML = `
      <div class="hdr-in">
        <a class="brand" href="#/" aria-label="肌理 Muscle Atlas 首页">
          <span class="brand-mark" aria-hidden="true">${icon('body')}</span>
          <span class="brand-txt"><b>肌理</b><small>Muscle Atlas</small></span>
        </a>
        <nav class="main-nav" id="mainNav" aria-label="主导航">
          ${NAV.map((n) => `<a href="${n.href}" data-nav="${n.key}">${esc(n.label)}</a>`).join('')}
        </nav>
        <div class="hdr-right">
          <form class="hdr-search" id="hdrSearch" role="search">
            ${icon('search')}
            <input type="search" id="hdrSearchInput" name="q" placeholder="搜索肌肉、动作或问题" autocomplete="off" aria-label="全站搜索" />
          </form>
          <button class="hdr-fix" data-fix="整体内容" title="内容纠错">${icon('edit')}<span>纠错</span></button>
          <button class="hdr-menu" id="hdrMenuBtn" aria-label="打开导航菜单" aria-expanded="false" aria-controls="mainNav">${icon('layers')}</button>
        </div>
      </div>`;

    this.footer.innerHTML = `
      <div class="ftr-in">
        <div class="ftr-brand">
          <a class="brand" href="#/">
            <span class="brand-mark" aria-hidden="true">${icon('body')}</span>
            <span class="brand-txt"><b>肌理</b><small>Muscle Atlas</small></span>
          </a>
          <p>人体 3D 肌肉科普与训练辅助工具。看懂结构，理解动作，理性看待身体不适。</p>
          <div class="ftr-badge">${icon('shield')} 内容仅供科普与认知参考，不构成医疗建议</div>
        </div>
        <div class="ftr-col">
          <h4>探索</h4>
          <a href="#/explore">3D 肌肉探索</a>
          <a href="#/explore?mode=tendon">肌腱模式</a>
          <a href="#/explore?mode=muscle">肌肉模式</a>
          <a href="#/explore?view=back">背面视角</a>
        </div>
        <div class="ftr-col">
          <h4>学习与支持</h4>
          <a href="#/exercises">训练动作库</a>
          <a href="#/plans">个人训练计划</a>
          <a href="#/calendar">训练日历</a>
          <a href="#/pain">疼痛位置查询</a>
          <a href="#/injuries">运动损伤与康复参考</a>
          <a href="#/rehab">康复训练速查</a>
          <a href="#/search">全站搜索</a>
          <a href="#/about?sec=about-update">内容更新与纠错</a>
        </div>
        <div class="ftr-col">
          <h4>边界与声明</h4>
          <a href="#/about?sec=about-disclaimer">完整免责声明</a>
          <a href="#/about?sec=about-data">动作演示版权与来源</a>
          <a href="#/about?sec=about-emergency">红旗症状与就医建议</a>
          <a href="#/about?sec=about-data">数据来源与致谢</a>
          <a href="#/about">关于「肌理」</a>
        </div>
      </div>
      <div class="ftr-bottom">
        <span>2026 肌理 Muscle Atlas · 内容更新 2026-12-30</span>
        <span>3D 数据：BodyParts3D / HRA（CC BY 4.0）· 渲染组件：human-atlas-3d（MIT）</span>
      </div>`;
  }

  #bindGlobal() {
    // 顶栏搜索
    const form = this.header.querySelector('#hdrSearch');
    const input = this.header.querySelector('#hdrSearchInput');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = input.value.trim();
      if (!q) return;
      input.blur();
      this.navigate('#/search?q=' + encodeURIComponent(q), { render: true });
    });
    // 移动端菜单
    const nav = this.header.querySelector('.main-nav');
    const menuBtn = this.header.querySelector('#hdrMenuBtn');
    const setMenu = (on) => { nav.classList.toggle('open', on); menuBtn.setAttribute('aria-expanded', on ? 'true' : 'false'); };
    menuBtn.addEventListener('click', (e) => { e.stopPropagation(); setMenu(!nav.classList.contains('open')); });
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('click', (e) => { if (nav.classList.contains('open') && !e.target.closest('.main-nav') && !e.target.closest('#hdrMenuBtn')) setMenu(false); });

    // 内容纠错（P-11）
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-fix]');
      if (btn) { e.preventDefault(); this.openFixModal(btn.dataset.fix || ''); }
    });
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal || e.target.closest('[data-modal-close]')) this.closeFixModal();
    });
    this.modal.querySelector('#fixForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.#submitFix();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.modal.hidden) this.closeFixModal();
      if (e.key === 'Escape' && nav.classList.contains('open')) setMenu(false);
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '') && this.route !== 'explore') {
        e.preventDefault(); input.focus();
      }
    });
  }

  openFixModal(entity) {
    this.modal.hidden = false;
    this.modal.scrollTop = 0;
    document.body.classList.add('modal-open');
    this.modal.querySelector('#fixEntity').value = entity || '未指定条目';
    this.modal.querySelector('#fixForm').hidden = false;
    this.modal.querySelector('#fixDone').hidden = true;
    this.modal.querySelector('textarea').value = '';
    this.modal.querySelector('select').value = '内容表述不准确';
    setTimeout(() => this.modal.querySelector('textarea').focus(), 30);
  }

  closeFixModal() { this.modal.hidden = true; document.body.classList.remove('modal-open'); }

  #submitFix() {
    const form = this.modal.querySelector('#fixForm');
    const data = {
      entity: form.querySelector('#fixEntity').value,
      type: form.querySelector('select').value,
      text: form.querySelector('textarea').value.trim(),
      at: new Date().toISOString(),
    };
    if (!data.text) { form.querySelector('textarea').focus(); return; }
    const id = 'FB-' + Date.now().toString(36).toUpperCase().slice(-6);
    try {
      const list = JSON.parse(localStorage.getItem('miali_feedback') || '[]');
      list.push({ id, ...data });
      localStorage.setItem('miali_feedback', JSON.stringify(list.slice(-50)));
    } catch (_) { /* 本地存储不可用时忽略 */ }
    form.hidden = true;
    const done = this.modal.querySelector('#fixDone');
    done.hidden = false;
    done.querySelector('.fix-id').textContent = id;
    done.querySelector('.fix-entity').textContent = data.entity;
  }

  navigate(hash, { replace = false, render = false } = {}) {
    if (replace) {
      history.replaceState(null, '', hash);
      if (render) this.render();
    } else {
      location.hash = hash;
    }
  }

  render() {
    leavePlan();
    const { segs, query } = parseHash();
    const [a, b] = segs;
    let route = 'home', html = '', mount = null, params = {};
    if (!a) route = 'home';
    else if (a === 'explore') route = 'explore';
    else if (a === 'muscle') { route = 'muscle'; params = { id: b || '' }; html = muscleView({ params, query }); }
    else if (a === 'exercises') { route = 'exercises'; html = exercisesView({ query }); mount = mountExercises; }
    else if (a === 'exercise') { route = 'exercise'; params = { id: b || '' }; html = exerciseView({ params, query }); }
    else if (a === 'pain') {
      if (b) { route = 'pain-point'; params = { id: b }; html = painResultView({ params, query }); }
      else { route = 'pain'; html = painView({ query }); }
    } else if (a === 'issue') { route = 'issue'; params = { id: b || '' }; html = issueView({ params, query }); }
    else if (a === 'injuries') { route = 'injuries'; html = injuriesView({ query }); }
    else if (a === 'injury') { route = 'injury'; params = { id: b || '' }; html = injuryDetailView({ params, query }); }
    else if (a === 'rehab') {
      if (b) { route = 'rehab-detail'; params = { id: b }; html = rehabDetailView({ params, query }); }
      else { route = 'rehab'; html = rehabListView(); }
    }
    else if (a === 'plans') { route = 'plans'; html = plansView({ query }); mount = mountPlans; }
    else if (a === 'calendar') { route = 'calendar'; html = calendarView({ query }); mount = mountCalendar; }
    else if (a === 'plan') {
      if (b === 'new') { route = 'plan-new'; html = planEditorView({ params: { id: '' } }); mount = mountEditor; }
      else if (b === 'edit') { route = 'plan-edit'; params = { id: segs[2] || '' }; html = planEditorView({ params, query }); mount = mountEditor; }
      else if (b === 'session') { route = 'plan-session'; params = { id: segs[2] || '' }; html = planSessionView({ params, query }); mount = mountSession; }
      else { route = 'plans'; html = plansView({ query }); mount = mountPlans; }
    }
    else if (a === 'search') { route = 'search'; html = searchView({ query }); mount = mountSearch; }
    else if (a === 'about') { route = 'about'; html = aboutView({ query }); }
    else { route = 'home'; }

    this.route = route;
    this.header.querySelector('.main-nav')?.classList.remove('open');
    this.header.querySelector('#hdrMenuBtn')?.setAttribute('aria-expanded', 'false');
    if (route === 'home') html = homeView();
    const isExplore = route === 'explore';
    document.body.classList.toggle('route-explore', isExplore);
    this.header.classList.toggle('on-stage', isExplore);

    // nav active
    const navKey = route === 'muscle' ? 'explore' : (route === 'exercise' || route === 'exercises') ? 'exercises' : (route === 'pain' || route === 'pain-point' || route === 'issue' || route === 'injuries' || route === 'injury' || route === 'rehab' || route === 'rehab-detail') ? 'pain' : route === 'about' ? 'about' : (route === 'plans' || route === 'plan-new' || route === 'plan-edit' || route === 'plan-session' || route === 'calendar') ? 'plans' : route === 'explore' ? 'explore' : 'home';
    for (const el of this.header.querySelectorAll('[data-nav]')) el.classList.toggle('active', el.dataset.nav === navKey);

    if (isExplore) {
      this.viewEl.hidden = true;
      this.exploreRoot.hidden = false;
      openExplore(this, query);
    } else {
      leaveExplore();
      this.exploreRoot.hidden = true;
      this.viewEl.hidden = false;
      this.viewEl.innerHTML = html;
      // 页脚锚点：等待下一帧滚动
      window.scrollTo(0, 0);
      if (route === 'about' && query.sec) {
        requestAnimationFrame(() => document.getElementById(query.sec)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      }
      if (mount) mount(this.viewEl, { app: this, query, params });
    }
    document.title = this.#title(route, query) + ' · 肌理 Muscle Atlas';
  }

  #title(route, query) {
    const map = { home: '首页', explore: '3D 肌肉探索', muscle: '肌肉详情', exercises: '训练动作库', exercise: '动作详情', pain: '疼痛位置查询', 'pain-point': '点位结果', issue: '常见问题词条', plans: '训练计划', 'plan-new': '新建训练计划', 'plan-edit': '编辑训练计划', 'plan-session': '正在训练', calendar: '训练日历', injuries: '运动损伤与康复参考', injury: '损伤详情', rehab: '康复训练参考', 'rehab-detail': '康复训练详情', search: '搜索', about: '关于与免责声明' };
    return map[route] || '肌理';
  }
}
