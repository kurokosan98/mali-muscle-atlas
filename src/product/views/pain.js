import { PAIN_POINTS, PAIN_MAP, REGION_MAP, REGIONS, MUSCLE_MAP, ISSUE_MAP, STRENGTH_ORDER, muscleName, INJURIES, REHAB, injuriesForPoint } from '../data/index.js';
import { pageHead, icon, esc, tag, strengthBadge, painDisclaimer, redFlagsBlock, credBar, emptyState } from '../ui.js';

function sideCN(side) { return side === 'front' ? '正面' : '背面'; }

function sidePoints(side) { return PAIN_POINTS.filter((p) => p.side === side); }
function pointNo(p) { return sidePoints(p.side).findIndex((x) => x.id === p.id) + 1; }

/** 人体点位图：底图直接使用 3D 模型截图（正面 / 背面），点位按模型坐标百分比叠加并编号 */
function mapStage(side) {
  const pts = sidePoints(side);
  return `<div class="map-stage map-${side}" role="group" aria-label="人体${sideCN(side)}点位图">
    <img class="map-body" src="./img/body-${side}.webp" alt="" aria-hidden="true" draggable="false" />
    <span class="map-side-tag">${sideCN(side)} · 模型截图</span>
    ${pts.map((p, i) => `<a class="pm-point${p.x < 31 ? ' lab-left' : ''}" href="#/pain/${p.id}" style="left:${p.x.toFixed(1)}%;top:${p.y.toFixed(1)}%" aria-label="点位 ${i + 1}：${esc(p.name)}" title="${esc(p.name)}">
      <span class="pm-dot">${i + 1}</span><span class="pm-label">${esc(p.name)}</span>
    </a>`).join('')}
  </div>`;
}

export function painView({ query }) {
  const side = query.view === 'back' ? 'back' : 'front';
  const pts = PAIN_POINTS.filter((p) => p.side === side);
  const byRegion = REGIONS.map((r) => ({ r, pts: PAIN_POINTS.filter((p) => p.region === r.id) })).filter((x) => x.pts.length);
  return `<div class="page pain-page">
    ${pageHead({
      crumbs: [{ label: '首页', href: '#/' }, { label: '疼痛位置查询' }],
      eyebrow: 'PAIN LOCATOR · 非诊断',
      title: '疼痛位置查询',
      lead: '在正面或背面的人体点位上选择你不适的位置，了解<strong>可能涉及的肌肉与常见问题</strong>，以及一般性观察角度与何时就医。本页不是诊断工具。',
    })}
    ${painDisclaimer()}
    <div class="pain-layout">
      <aside class="pain-side card">
        <div class="ps-title">${icon('locate')} 区域与点位</div>
        <div class="ps-scroll">
          ${byRegion.map(({ r, pts: pp }) => `<div class="ps-group">
            <div class="ps-region"><span class="rnum">${r.code}</span><span>${esc(r.zh)}</span></div>
            ${pp.map((p) => `<a class="ps-point" href="#/pain/${p.id}" title="${esc(p.name)}"><span class="ps-dot ${p.side}">${pointNo(p)}</span><span class="ps-name">${esc(p.name)}</span><span class="ps-side">${sideCN(p.side)}</span></a>`).join('')}
          </div>`).join('')}
        </div>
      </aside>

      <div class="pain-main">
        <div class="pain-map-card card">
          <div class="pm-head">
            <div>
              <h2>人体点位图</h2>
              <p>点击圆点查看该位置的可能相关肌肉与常见问题；也可以从左侧列表进入。</p>
            </div>
            <div class="side-seg">
              <a class="${side === 'front' ? 'active' : ''}" href="#/pain?view=front">正面</a>
              <a class="${side === 'back' ? 'active' : ''}" href="#/pain?view=back">背面</a>
            </div>
          </div>
          <div class="map-frame">${mapStage(side)}</div>
          <div class="pm-legend"><span><i class="lg-dot"></i>点位可点击</span><span><i class="lg-dot ring"></i>悬停查看名称</span><span>编号与左侧列表一一对应</span><span>当前：${sideCN(side)} · ${pts.length} 个点位</span></div>
        </div>
        <div class="result-explain card">
          <h3>${icon('info')} 结果说明</h3>
          <ul>
            <li><b>结果是可能性候选，不是结论。</b>点位结果列出的是「常被一并讨论」的肌肉与常见问题，不代表不适一定来自它们。</li>
            <li><b>不使用概率或评分。</b>我们不提供百分比、置信度或自测分级，关联强度只分为「常见 / 较常见 / 少见」三级。</li>
            <li><b>覆盖范围有限。</b>点位只覆盖常见体表位置，未列入或症状复杂的情况，请直接寻求专业医疗帮助。</li>
          </ul>
        </div>
      </div>

      <aside class="pain-guide card">
        <div class="ps-title">${icon('info')} 如何使用</div>
        <ol class="how-list">
          <li><span>1</span><div><b>先确认位置</b><p>对照正 / 背面图，选择与你实际不适最接近的点位；点位描述会帮你确认「是不是这里」。</p></div></li>
          <li><span>2</span><div><b>看候选清单</b><p>结果页会列出可能涉及的肌肉与常见问题，并说明每一项「为什么被列出」。</p></div></li>
          <li><span>3</span><div><b>留意红旗症状</b><p>如出现突然剧烈、外伤后、肢体麻木无力、发热等情况，请直接就医，不要继续比对点位。</p></div></li>
        </ol>
        <div class="guide-note">${icon('alert')}<p>本工具不提供输入症状自由描述后自动判断的服务，也不会给出诊断、用药或治疗建议。</p></div>
        <a class="btn btn-soft btn-block" href="#/about">阅读完整免责与就医建议 ${icon('arrowRight')}</a>
        ${credBar({ compact: true, entity: '疼痛位置查询' })}
      </aside>
    </div>

    <section class="pain-injury-entry card">
      <div class="pie-copy">${icon('alert')}<div>
        <h2>运动损伤与康复训练参考 <span class="pill">${INJURIES.length} 种损伤 · ${REHAB.length} 项康复训练</span></h2>
        <p>在点位结果之外，可按身体部位浏览常见运动损伤的表现、诱因、一般处理原则与参考恢复时间，以及配套的康复训练动作描述与要领；也可在下方点位结果中查看「可能相关的运动损伤」。内容参考《运动损伤解剖学：康复训练》整理改写，<b>仅作科普参考，不替代就医</b>。</p>
      </div></div>
      <div class="pie-actions"><a class="btn btn-primary" href="#/injuries">${icon('locate')} 按部位查看运动损伤</a><a class="btn btn-soft" href="#/rehab">${icon('train')} 康复训练速查</a></div>
    </section>
  </div>`;
}

export function painResultView({ params }) {
  const p = PAIN_MAP[params.id];
  if (!p) return emptyState('未找到该疼痛点位', '链接可能已过期，或点位名称有误。', '<a class="btn btn-primary" href="#/pain">返回点位图</a>');
  const r = REGION_MAP[p.region];
  const muscles = [...p.muscles].sort((a, b) => STRENGTH_ORDER[a.strength] - STRENGTH_ORDER[b.strength]);
  const issues = [...p.issues].sort((a, b) => STRENGTH_ORDER[a.strength] - STRENGTH_ORDER[b.strength]);
  const common = muscles.filter((m) => m.strength === '常见');
  const rest = muscles.filter((m) => m.strength !== '常见');

  const muscleItem = (m) => {
    const mm = MUSCLE_MAP[m.id];
    return `<div class="cand-item">
      <div class="cand-head"><a class="cand-name" href="#/muscle/${m.id}">${esc(muscleName(m.id))}</a>${strengthBadge(m.strength)}</div>
      <p class="cand-why">${esc(m.why)}</p>
      <div class="cand-meta"><span>${esc(REGION_MAP[mm.region].zh)} · ${esc(mm.group)}</span>
        <span class="cand-links"><a href="#/muscle/${m.id}">肌肉详情</a><a href="#/explore?muscle=${m.id}">在 3D 中查看</a></span></div>
    </div>`;
  };

  return `<div class="page pain-result-page">
    ${pageHead({
      crumbs: [{ label: '首页', href: '#/' }, { label: '疼痛位置查询', href: '#/pain' }, { label: p.name }],
      eyebrow: `PAIN POINT · ${r.code} ${r.zh} · ${sideCN(p.side)}`,
      title: p.name,
      lead: `${esc(p.desc)} <span class="lead-tag">${sideCN(p.side)}点位</span>`,
      actions: `<a class="btn btn-ghost" href="#/pain?view=${p.side}">${icon('arrowLeft')} 返回点位图</a>`,
    })}
    ${painDisclaimer()}
    ${redFlagsBlock()}

    <div class="result-grid">
      <section class="card block">
        <div class="block-head">
          <h2 class="block-title">${icon('body')} 可能涉及的肌肉</h2>
          <span class="pill">${muscles.length} 个候选</span>
        </div>
        <p class="block-lead">按关联强度排序，每项都说明为什么会被列在这里。候选不等于原因，也不代表排在前面的更「可能」。</p>
        <div class="cand-list">${common.map(muscleItem).join('')}</div>
        ${rest.length ? `<details class="more-cands" open><summary>更多可能涉及的肌肉（${rest.length}）</summary><div class="cand-list">${rest.map(muscleItem).join('')}</div></details>` : ''}
      </section>

      <section class="card block">
        <div class="block-head">
          <h2 class="block-title">${icon('info')} 常见问题</h2>
          <span class="pill">${issues.length} 个候选</span>
        </div>
        <p class="block-lead">以下是与该位置常被一并讨论的科普词条，点击展开摘要；每一项都可以进入完整词条页。</p>
        <div class="issue-cand-list">
          ${issues.map((it) => {
            const iss = ISSUE_MAP[it.id];
            return `<details class="issue-cand">
              <summary>
                <span class="ic-name">${esc(iss.zh)}</span>${strengthBadge(it.strength)}
                <span class="ic-chev">${icon('chevronDown')}</span>
              </summary>
              <div class="ic-body">
                <p class="ic-why">${esc(it.why)}</p>
                <p class="ic-what">${esc(iss.what)}</p>
                <h5>常见表现</h5><ul>${iss.signs.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
                <h5>一般性自我观察角度</h5><ul>${iss.observe.slice(0, 2).map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
                <a class="btn btn-soft btn-sm" href="#/issue/${iss.id}">查看完整词条与何时就医 ${icon('arrowRight')}</a>
              </div>
            </details>`;
          }).join('')}
        </div>
      </section>
    </div>

    ${(() => {
      const inj = injuriesForPoint(p.id);
      return `<section class="card block related-injuries">
        <div class="block-head">
          <h2 class="block-title">${icon('alert')} 可能相关的运动损伤（参考）</h2>
          <span class="pill">${inj.length} 个词条</span>
        </div>
        <p class="block-lead">以下损伤在书中的部位或表现与该点位相近，仅作科普延伸阅读；<b>不代表你存在这些损伤</b>，确诊需要医生检查。</p>
        ${inj.length ? `<div class="injury-mini-grid">${inj.map((x) => `<a class="injury-mini" href="#/injury/${x.id}"><b>${esc(x.zh)}</b><span>${esc(x.group)}${x.urgent ? ' · 尽快就医评估' : ''}</span>${icon('arrowRight')}</a>`).join('')}</div>` : `<p class="muted small">该点位暂未关联损伤词条，可前往「运动损伤与康复参考」按部位浏览。</p>`}
        <div class="block-foot"><a class="btn btn-soft btn-sm" href="#/injuries">查看全部 ${INJURIES.length} 种运动损伤与 ${REHAB.length} 项康复训练 ${icon('arrowRight')}</a></div>
      </section>`;
    })()}

    <section class="result-explain card">
      <h3>${icon('info')} 结果说明</h3>
      <ul>
        <li><b>为什么列出这些肌肉和问题？</b>基于公开解剖学与运动医学科普资料，整理出该位置常被一并讨论的肌肉与常见问题；排序只反映关联强度（常见 / 较常见 / 少见），不使用百分比、概率或评分。</li>
        <li><b>为什么不等于诊断？</b>同一位置的不适可能来自不同结构，也可能与邻近部位或全身因素有关。单凭位置无法判断具体原因，需要医生通过问诊与检查评估。</li>
        <li><b>覆盖范围与局限：</b>点位仅覆盖常见体表位置，未涵盖所有情况；如果症状持续、加重或伴随红旗症状，请及时就医，不确定时优先咨询专业人士。</li>
      </ul>
    </section>

    <div class="result-footer card">
      <div class="rf-copy">${icon('shield')}<div><b>来源与审校</b><p>内容依据公开解剖学教材、运动医学科普资料整理，经科普审校与编辑复核；更新于 2026-12-30。本页仅为科普认知，不替代医生、康复治疗师等专业判断。</p></div></div>
      <div class="rf-actions">
        <a class="btn btn-primary" href="#/about">就医建议与完整免责 ${icon('arrowRight')}</a>
        <button class="btn btn-soft" data-fix="疼痛点位：${esc(p.name)}">${icon('edit')} 内容纠错</button>
      </div>
    </div>
  </div>`;
}
