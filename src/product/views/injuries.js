// 运动损伤与康复训练参考（疼痛位置查询模块的延伸内容）
// 内容依据《运动损伤解剖学：康复训练》整理改写，仅作科普参考，不构成诊断或治疗方案。
import {
  INJURIES, INJURY_MAP, INJURY_GROUPS, INJURY_SOURCE, REHAB, REHAB_MAP, REHAB_GROUPS, rehabOfGroup,
  REGION_MAP, MUSCLE_MAP, PAIN_MAP, injuriesForRehab,
} from '../data/index.js';
import { pageHead, icon, esc, tag, emptyState, redFlagsBlock } from '../ui.js';

const GROUP_DESC = {
  '足部': '足趾、跖骨与足底筋膜的常见劳损与外伤。',
  '踝与小腿': '跟腱、踝关节韧带、胫骨前肌与小腿内侧的劳损。',
  '膝部': '韧带、半月板、髌骨与髌腱相关损伤。',
  '大腿': '腘绳肌、股四头肌拉伤、挫伤与应力性骨折。',
  '腹股沟': '耻骨区、内收肌与腹股沟疝相关问题。',
  '臀部': '髋外侧滑囊、梨状肌、骶髂关节与坐骨神经相关疼痛。',
  '腰椎': '腰椎小关节、椎间盘与峡部相关问题。',
  '颈椎与胸椎': '颈部挥鞭伤、寰枢椎、脊柱炎与青年性后凸。',
  '胸腹部': '胸壁、胸肌、肋骨与腹壁疝。',
  '肩部': '肩锁关节、肩袖、盂唇、脱位与肩周炎。',
  '肘部': '肘内外侧肌腱病与神经卡压。',
  '腕部': '舟骨骨折与腕管综合征。',
  '环境与全身': '脱水、中暑、冻伤、失温与晒伤等环境相关损伤。',
};
const REHAB_GROUP_DESC = {
  '活动': '麦肯基俯卧撑与三组神经松动 / 肩关节活动，用于恢复关节与神经的活动。',
  '拉伸': '针对躯干与四肢主要肌群的静态拉伸。',
  '姿势训练': '以俯卧位的伸展与姿势控制，激活背部伸肌、伸展身体前侧。',
  '稳定性训练': '核心、肩袖、髋与颈部的稳定控制训练（含瑞士球、平衡板、拉力带）。',
  '力量训练': '以硬拉、弓步、实心球、缆绳和自由重量为主的力量训练。',
};
const groupAnchor = (g) => 'rehab-group-' + encodeURIComponent(g);
const injuryRegionText = (x) => (x.region === 'ENV' ? '环境与全身' : (REGION_MAP[x.region]?.zh || ''));

function injuryCard(x) {
  return `<a class="injury-card card" href="#/injury/${x.id}">
    <div class="ic-top"><span class="ic-name">${esc(x.zh)}</span>${x.urgent ? `<span class="ic-urgent">${icon('alert')}尽快就医评估</span>` : ''}</div>
    <p class="ic-summary">${esc(x.summary)}</p>
    <div class="ic-meta"><span class="tag soft">${esc(injuryRegionText(x))}</span>${x.rehabRefs.length ? `<span class="ic-rehabs">${icon('train')} 参考康复训练 ${x.rehabRefs.length} 项</span>` : ''}<span class="ic-go">详情 ${icon('arrowRight')}</span></div>
  </a>`;
}

function rehabCard(r) {
  return `<a class="rehab-card card" href="#/rehab/${r.id}">
    <div class="rc-top"><span class="tag brand-soft">${esc(r.group)}</span><span class="rc-name">${esc(r.zh)}</span></div>
    <p class="rc-summary">${esc(r.summary)}</p>
    <div class="rc-meta">${r.regions.map((id) => `<span class="tag soft">${esc(REGION_MAP[id]?.zh || '')}</span>`).join('')}<span class="rc-go">查看动作 ${icon('arrowRight')}</span></div>
  </a>`;
}

/** 损伤总览（按身体部位筛选） */
export function injuriesView({ query }) {
  const activeGroup = INJURY_GROUPS.includes(query.group) ? query.group : '';
  const list = activeGroup ? INJURIES.filter((x) => x.group === activeGroup) : INJURIES;
  const groups = INJURY_GROUPS.map((g) => ({ g, n: INJURIES.filter((x) => x.group === g).length }));

  return `<div class="page injuries-page">
    ${pageHead({
      crumbs: [{ label: '首页', href: '#/' }, { label: '疼痛位置查询', href: '#/pain' }, { label: '运动损伤与康复参考' }],
      eyebrow: 'SPORTS INJURIES · 科普参考',
      title: '运动损伤与康复参考',
      lead: `按身体部位整理了 <b>${INJURIES.length}</b> 种常见运动损伤与 <b>${REHAB.length}</b> 项康复训练，帮助你了解常见损伤的表现、诱因、处理原则与康复方向。内容为科普性整理，<b>不用于自我诊断或替代就医</b>。`,
      actions: `<a class="btn btn-ghost" href="#/pain">${icon('arrowLeft')} 返回疼痛位置查询</a>`,
    })}
    <div class="notice-card card">
      ${icon('shield')}
      <div>
        <b>阅读前请知悉</b>
        <p>本内容参考《运动损伤解剖学：康复训练》（Leigh Brandon 著，人民邮电出版社）整理改写，面向大众科普。文中「处理原则」「康复训练」均为一般性常识，<b>不是针对个人的诊断、用药或训练处方</b>；受伤后应先由医生或物理治疗师评估，再决定检查、治疗与康复计划。</p>
      </div>
    </div>

    <div class="injury-toolbar">
      <div class="injury-filter">
        <a class="ifl ${!activeGroup ? 'active' : ''}" href="#/injuries">全部 <em>${INJURIES.length}</em></a>
        ${groups.map(({ g, n }) => `<a class="ifl ${activeGroup === g ? 'active' : ''}" href="#/injuries?group=${encodeURIComponent(g)}">${esc(g)} <em>${n}</em></a>`).join('')}
      </div>
      <a class="btn btn-soft btn-sm" href="#/rehab">${icon('train')} 康复训练速查（${REHAB.length}）${icon('arrowRight')}</a>
    </div>

    ${activeGroup ? `<div class="group-intro card"><b>${esc(activeGroup)}</b><span>${esc(GROUP_DESC[activeGroup] || '')}</span><a class="mini-link" href="#/injuries">查看全部</a></div>` : ''}

    <div class="injury-grid">${list.map(injuryCard).join('')}</div>

    <section class="card block rehab-teaser">
      <div class="block-head">
        <h2 class="block-title">${icon('train')} 康复训练参考 <span class="h4-count">${REHAB.length} 项</span></h2>
        <a class="mini-link" href="#/rehab">查看全部康复训练 →</a>
      </div>
      <p class="block-lead">书中第三部分按「活动 / 拉伸 / 姿势训练 / 稳定性训练 / 力量训练」给出 38 项康复训练，每项包含动作描述、动作要领、起始姿势与运动分析。</p>
      <div class="rehab-group-links">${REHAB_GROUPS.map((g) => `<a class="rgl" href="#/rehab#${groupAnchor(g)}"><b>${esc(g)}</b><span>${rehabOfGroup(g).length} 项</span></a>`).join('')}</div>
    </section>
  </div>`;
}

/** 损伤详情 */
export function injuryDetailView({ params }) {
  const x = INJURY_MAP[params.id];
  if (!x) return emptyState('未找到该损伤词条', '链接可能已过期，或该词条尚未收录。', '<a class="btn btn-primary" href="#/injuries">浏览全部运动损伤</a>');
  const refs = x.rehabRefs.map((id) => REHAB_MAP[id]).filter(Boolean);
  const muscles = (x.muscles || []).map((id) => MUSCLE_MAP[id]).filter(Boolean);
  const points = (x.points || []).map((id) => PAIN_MAP[id]).filter(Boolean);

  return `<div class="page injury-page">
    ${pageHead({
      crumbs: [{ label: '首页', href: '#/' }, { label: '疼痛位置查询', href: '#/pain' }, { label: '运动损伤与康复参考', href: '#/injuries' }, { label: x.zh }],
      eyebrow: `SPORTS INJURY · ${x.group}`,
      title: x.zh,
      lead: esc(x.summary),
      actions: `<a class="btn btn-ghost" href="#/injuries">${icon('arrowLeft')} 返回损伤列表</a>`,
    })}
    <div class="tagrow big head-tags">
      ${tag(x.group, 'brand-soft')}${x.region !== 'ENV' ? tag(injuryRegionText(x), 'soft') : tag('环境与全身', 'soft')}
      ${tag('科普改写 · 非诊断', 'line')}
      ${x.urgent ? `<span class="tag urgent-tag">${icon('alert')} 建议尽快就医评估</span>` : ''}
    </div>

    ${x.urgent ? `<div class="notice-card urgent card">${icon('alert')}<div><b>何时应尽快就医</b><p>该损伤若处理不当可能加重或影响功能：出现明显畸形、剧烈疼痛、无法负重或活动、肢体麻木无力等情况时，请尽快前往医院骨科 / 运动医学科 / 急诊评估，不要只依赖本页信息自行处理。</p></div></div>` : ''}

    <div class="detail-grid">
      <aside class="detail-side">
        <div class="card side-card sticky">
          <div class="side-title">${icon('info')} 参考信息</div>
          <dl class="injury-facts">
            <div><dt>所属部位</dt><dd>${esc(x.group)}</dd></div>
            <div><dt>参考恢复时间</dt><dd>${esc(x.recovery)}</dd></div>
            <div><dt>参考康复训练</dt><dd>${refs.length ? refs.length + ' 项' : '书中未列出特定项目'}</dd></div>
          </dl>
          ${points.length ? `<div class="side-title" style="margin-top:14px">${icon('locate')} 相关疼痛点位</div><div class="tagrow">${points.map((p) => `<a class="tag soft link-tag" href="#/pain/${p.id}">${esc(p.name)}</a>`).join('')}</div>` : ''}
          ${muscles.length ? `<div class="side-title" style="margin-top:14px">${icon('body')} 涉及肌群</div><div class="tagrow">${muscles.map((m) => `<a class="tag soft link-tag" href="#/muscle/${m.id}">${esc(m.zh)}</a>`).join('')}</div>` : ''}
          <div class="side-note">${icon('info')} 恢复时间因损伤程度、治疗方式与个体差异而不同，仅作参考。</div>
          <a class="btn btn-soft btn-block" href="#/rehab">${icon('train')} 查看康复训练参考</a>
        </div>
      </aside>

      <div class="detail-main">
        <section class="card block">
          <h2 class="block-title">${icon('info')} 这是什么</h2>
          <p class="prose">${esc(x.summary)}</p>
        </section>

        <section class="card block">
          <h2 class="block-title">${icon('alert')} 常见表现（症状）</h2>
          <ul class="dot-list">${x.symptoms.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
          <p class="block-note">同一损伤在不同人身上表现差异较大，以上仅为常见情况；出现不适应由医生检查判断。</p>
        </section>

        <section class="card block">
          <h2 class="block-title">${icon('search')} 常见诱因</h2>
          <ul class="dot-list">${x.causes.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        </section>

        <section class="card block warn-block">
          <h2 class="block-title">${icon('shield')} 一般处理原则</h2>
          <ul class="warn-list">${x.care.map((s) => `<li>${icon('check')}<span>${esc(s)}</span></li>`).join('')}</ul>
          <p class="block-note">以上为一般性科普原则，不构成用药、固定、手术或康复处方；具体诊疗方案请遵医嘱。</p>
        </section>

        <section class="card block">
          <h2 class="block-title">${icon('train')} 康复方向与可参考训练</h2>
          <p class="prose">${esc(x.rehabFocus)}</p>
          ${refs.length ? `<div class="rehab-ref-list">${refs.map((r) => `<a class="rehab-ref" href="#/rehab/${r.id}">
            <span class="rr-top"><span class="tag brand-soft">${esc(r.group)}</span><b>${esc(r.zh)}</b></span>
            <span class="rr-sum">${esc(r.summary)}</span>
            <span class="rr-go">查看动作描述与要领 ${icon('arrowRight')}</span>
          </a>`).join('')}</div>` : `<p class="muted small">书中未针对该损伤列出特定的康复训练项目，康复方案请以医生或物理治疗师评估为准。</p>`}
          <p class="block-note">康复训练须在医生 / 物理治疗师评估后按阶段进行；本页不提供组数、次数与负荷处方。</p>
        </section>

        ${redFlagsBlock()}

        <div class="source-note card">${icon('book')}<p>${esc(INJURY_SOURCE)}</p></div>
        <p class="micro-disclaimer">${icon('info')} 疼痛与损伤相关内容仅作科普认知，不构成诊断、治疗或康复处方；症状持续、加重或伴红旗症状时请及时就医。</p>
      </div>
    </div>
  </div>`;
}

/** 康复训练列表（分组展示） */
export function rehabListView() {
  const sections = REHAB_GROUPS.map((g) => `<section class="rehab-section" id="${groupAnchor(g)}">
    <div class="rehab-section-head">
      <h2>${esc(g)} <span class="pill">${rehabOfGroup(g).length} 项</span></h2>
      <p>${esc(REHAB_GROUP_DESC[g] || '')}</p>
    </div>
    <div class="rehab-grid">${rehabOfGroup(g).map(rehabCard).join('')}</div>
  </section>`).join('');

  return `<div class="page rehab-page">
    ${pageHead({
      crumbs: [{ label: '首页', href: '#/' }, { label: '疼痛位置查询', href: '#/pain' }, { label: '运动损伤与康复参考', href: '#/injuries' }, { label: '康复训练参考' }],
      eyebrow: 'REHABILITATION · 科普参考',
      title: '康复训练参考',
      lead: `整理了书中第三部分的 <b>${REHAB.length}</b> 项康复训练：活动 ${rehabOfGroup('活动').length} 项、拉伸 ${rehabOfGroup('拉伸').length} 项、姿势训练 ${rehabOfGroup('姿势训练').length} 项、稳定性训练 ${rehabOfGroup('稳定性训练').length} 项、力量训练 ${rehabOfGroup('力量训练').length} 项。每项包含动作描述、动作要领、起始姿势与运动分析。`,
      actions: `<a class="btn btn-ghost" href="#/injuries">${icon('arrowLeft')} 返回损伤列表</a>`,
    })}
    <div class="notice-card card">
      ${icon('shield')}
      <div>
        <b>训练前请知悉</b>
        <p>康复训练应根据损伤类型与所处阶段选择，<b>须在医生或物理治疗师评估后进行</b>；本页不提供组数、次数、负荷与频次处方。训练中出现疼痛加重、麻木或明显不适时应立即停止并咨询专业人员。</p>
      </div>
    </div>
    <div class="rehab-toc">${REHAB_GROUPS.map((g) => `<a href="#/rehab#${groupAnchor(g)}"><b>${esc(g)}</b><em>${rehabOfGroup(g).length}</em></a>`).join('')}<a class="rtoc-alt" href="#/injuries">${icon('locate')} 按损伤查看推荐训练</a></div>
    ${sections}
    <div class="source-note card">${icon('book')}<p>${esc(INJURY_SOURCE)}</p></div>
  </div>`;
}

/** 康复训练详情 */
export function rehabDetailView({ params }) {
  const r = REHAB_MAP[params.id];
  if (!r) return emptyState('未找到该康复训练', '链接可能已过期，或该训练尚未收录。', '<a class="btn btn-primary" href="#/rehab">浏览全部康复训练</a>');
  const usedBy = injuriesForRehab(r.id);

  return `<div class="page rehab-detail-page">
    ${pageHead({
      crumbs: [{ label: '首页', href: '#/' }, { label: '疼痛位置查询', href: '#/pain' }, { label: '运动损伤与康复参考', href: '#/injuries' }, { label: '康复训练参考', href: '#/rehab' }, { label: r.zh }],
      eyebrow: `REHAB · ${r.group}`,
      title: r.zh,
      lead: esc(r.summary),
      actions: `<a class="btn btn-ghost" href="#/rehab">${icon('arrowLeft')} 返回康复训练列表</a>`,
    })}
    <div class="tagrow big head-tags">${tag(r.group, 'brand-soft')}${r.regions.map((id) => tag(REGION_MAP[id]?.zh || '', 'soft')).join('')}${tag('科普改写 · 非训练处方', 'line')}</div>

    <div class="detail-grid">
      <aside class="detail-side">
        <div class="card side-card sticky">
          <div class="side-title">${icon('train')} 训练信息</div>
          <dl class="injury-facts">
            <div><dt>分类</dt><dd>${esc(r.group)}</dd></div>
            <div><dt>目标区域</dt><dd>${r.regions.map((id) => esc(REGION_MAP[id]?.zh || '')).join('、') || '全身'}</dd></div>
            <div><dt>相关损伤</dt><dd>${usedBy.length ? usedBy.length + ' 种' : '—'}</dd></div>
          </dl>
          <div class="side-note">${icon('info')} 该训练的名称、动作描述、要领与运动分析改写自《运动损伤解剖学：康复训练》第三部分。</div>
          <a class="btn btn-soft btn-block" href="#/injuries">${icon('locate')} 查看运动损伤列表</a>
        </div>
      </aside>

      <div class="detail-main">
        <section class="card block">
          <h2 class="block-title">${icon('check')} 动作描述</h2>
          <ol class="step-list">${r.desc.map((s) => `<li><span class="step-num"></span><p>${esc(s)}</p></li>`).join('')}</ol>
        </section>

        <section class="card block">
          <h2 class="block-title">${icon('layers')} 动作要领</h2>
          <ul class="cue-list">${r.cues.map((c) => `<li>${icon('check')}<span>${esc(c)}</span></li>`).join('')}</ul>
        </section>

        <section class="card block">
          <h2 class="block-title">${icon('body')} 起始姿势${r.end && r.end.length ? '与结束姿势' : ''}</h2>
          <div class="${r.end && r.end.length ? 'two-col' : ''}">
            <div>${r.end && r.end.length ? '<h3 class="sub-h">起始姿势</h3>' : ''}<ul class="dot-list">${r.start.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>
            ${r.end && r.end.length ? `<div><h3 class="sub-h">结束姿势</h3><ul class="dot-list">${r.end.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}
          </div>
        </section>

        ${r.analysis && r.analysis.length ? `<section class="card block">
          <h2 class="block-title">${icon('bone')} 运动分析</h2>
          <div class="table-wrap"><table class="ana-table">
            <thead><tr><th>关节 / 部位</th><th>运动形式</th><th>主要训练肌肉</th></tr></thead>
            <tbody>${r.analysis.map((a) => `<tr><td>${esc(a.joint)}</td><td>${esc(a.motion)}</td><td>${esc(a.muscles)}</td></tr>`).join('')}</tbody>
          </table></div>
        </section>` : ''}

        <section class="card block warn-block">
          <h2 class="block-title">${icon('alert')} 注意事项</h2>
          <ul class="warn-list">
            <li>${icon('alert')}<span>康复训练须在医生或物理治疗师评估后按阶段进行，请勿在急性损伤期或疼痛明显时自行练习。</span></li>
            <li>${icon('alert')}<span>训练中如出现疼痛加重、麻木、头晕或明显不适，应立即停止并咨询专业人员。</span></li>
          </ul>
          <p class="block-note">本页不提供组数、次数、负荷与频次处方；请结合自身情况，由专业人员制定个体化康复计划。</p>
        </section>

        ${usedBy.length ? `<section class="card block">
          <h2 class="block-title">${icon('locate')} 书中推荐用该训练辅助康复的损伤 <span class="h4-count">${usedBy.length}</span></h2>
          <div class="injury-mini-grid">${usedBy.map((x) => `<a class="injury-mini" href="#/injury/${x.id}"><b>${esc(x.zh)}</b><span>${esc(x.group)}${x.urgent ? ' · 尽快就医评估' : ''}</span>${icon('arrowRight')}</a>`).join('')}</div>
        </section>` : ''}

        <div class="source-note card">${icon('book')}<p>${esc(INJURY_SOURCE)}</p></div>
        <p class="micro-disclaimer">${icon('info')} 康复训练内容仅作科普参考，不构成训练处方或医疗建议；如有伤病史、慢性疾病或处于孕期等特殊情况，请先咨询医生或康复治疗师。</p>
      </div>
    </div>
  </div>`;
}
