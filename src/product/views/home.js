import { icon, esc } from '../ui.js';
import { MUSCLES, EXERCISES, PAIN_POINTS, ISSUES, INJURIES, REHAB } from '../data/index.js';

function heroFigure() {
  // 首页主视觉：真实 3D 肌腱模式模型渲染图（肌腱 / 韧带 / 筋膜为蓝色，骨骼为淡色参照）+ 结构标注
  return `<div class="hero-stage" role="img" aria-label="人体 3D 肌腱模型（肌腱模式正面）：高亮显示髂胫束、髌韧带、跟腱与足底筋膜等结构">
    <div class="hs-top">
      <span class="hs-badge"><i class="dot"></i>肌腱模式 · TENDON</span>
      <span class="hs-src">真实 3D 模型渲染</span>
    </div>
    <div class="hs-figure">
      <img src="./img/body-tendon-front.webp" alt="" draggable="false" decoding="async" />
      <span class="hs-dot" style="left:36.8%;top:54.5%"></span>
      <span class="hs-dot" style="left:41.3%;top:71.5%"></span>
      <span class="hs-dot" style="left:44.6%;top:84.0%"></span>
      <span class="hs-dot" style="left:41.8%;top:93.6%"></span>
      <span class="hs-tag t-left" style="top:54.5%">髂胫束<span>大腿外侧</span></span>
      <span class="hs-tag t-right" style="top:71.5%">髌韧带<span>膝前</span></span>
      <span class="hs-tag t-right" style="top:84.0%">跟腱<span>踝后</span></span>
      <span class="hs-tag t-left" style="top:93.6%">足底筋膜<span>足底</span></span>
    </div>
    <div class="hs-foot">
      <span class="hs-lg"><i class="tendon"></i>肌腱 / 韧带 / 筋膜</span>
      <span class="hs-lg"><i class="bone"></i>骨骼参照</span>
      <a class="hs-link" href="#/explore">打开 3D 探索 ${icon('arrowRight')}</a>
    </div>
  </div>`;
}

export function homeView() {
  const stats = [
    [11, '身体区域'], [MUSCLES.length, '肌肉词条'], [EXERCISES.length.toLocaleString('en-US'), '训练动作'], [PAIN_POINTS.length, '疼痛点位'],
  ];
  return `<div class="page home-page">
    <section class="hero">
      <div class="hero-copy">
        <div class="eyebrow"><span class="dot"></span>ANATOMY · MOVEMENT · UNDERSTANDING</div>
        <h1>看懂身体，<br/><em>再开始训练。</em></h1>
        <p class="hero-lead">「肌理」是一个人体 3D 肌肉科普与训练辅助工具。用肌腱与肌肉的 3D 模型认识身体构造，按区域与肌肉找到对应的训练动作，并在身体不适时了解<strong>可能涉及的肌肉与常见问题</strong>——只做科普认知，不做诊断。</p>
        <div class="hero-cta">
          <a class="btn btn-primary btn-lg" href="#/explore">${icon('body')} 进入 3D 肌肉探索 ${icon('arrowRight')}</a>
          <a class="btn btn-ghost btn-lg" href="#/about">了解内容边界</a>
        </div>
        <dl class="hero-stats">
          ${stats.map(([n, l]) => `<div><dt>${n}</dt><dd>${l}</dd></div>`).join('')}
        </dl>
      </div>
      <div class="hero-visual">
        ${heroFigure()}
        <div class="hero-caption">${icon('shield')}<span><b>专业、清晰、可信赖</b> · 所有内容标注来源与审校状态，疼痛模块保持非诊断边界。</span></div>
      </div>
    </section>

    <section class="section" aria-labelledby="entries-t">
      <div class="section-head">
        <div class="eyebrow">START HERE</div>
        <h2 id="entries-t">从哪里开始</h2>
        <p>三条核心路径，对应看构造、查训练、认知不适位置三种最常见的使用场景。</p>
      </div>
      <div class="entry-grid">
        <article class="entry-card card accent-brand">
          <div class="entry-ico">${icon('body')}</div>
          <h3>3D 肌肉探索</h3>
          <p>以肌腱模式查看全身肌腱、韧带与骨骼参照，也可以切换肌肉模式，点击任意肌肉查看名称、位置与功能。</p>
          <ul class="mini-list"><li>11 个身体区域导航，与模型联动</li><li>肌腱 / 肌肉 / 骨骼 / 全部 四种展示模式</li><li>正面、侧面、背面视角自由切换</li></ul>
          <a class="btn btn-primary" href="#/explore">${icon('body')} 进入 3D 模型 ${icon('arrowRight')}</a>
        </article>
        <article class="entry-card card accent-teal">
          <div class="entry-ico">${icon('train')}</div>
          <h3>训练动作库</h3>
          <p>按身体区域或肌肉筛选动作，查看目标肌群、动作步骤、训练要点、注意事项与常见错误四要素。</p>
          <ul class="mini-list"><li>${EXERCISES.length.toLocaleString('en-US')} 个动作（含开源数据集扩展），覆盖力量、稳定、拉伸、放松与有氧</li><li>每个动作标明主目标 / 协同 / 稳定肌与可用器械</li><li>演示 GIF + 中文步骤；精选动作另有要点与常见错误</li></ul>
          <a class="btn btn-primary" href="#/exercises">${icon('train')} 浏览训练动作 ${icon('arrowRight')}</a>
        </article>
        <article class="entry-card card accent-warn">
          <div class="entry-ico">${icon('locate')}</div>
          <h3>疼痛位置查询</h3>
          <p>在正面或背面人体点位图上选择不适位置，查看可能涉及的肌肉与常见问题，以及何时应该就医。</p>
          <ul class="mini-list"><li>${PAIN_POINTS.length} 个常见体表点位，覆盖全身</li><li>候选式清单 + 三级关联强度，不含概率数字</li><li>延伸：${INJURIES.length} 种运动损伤与 ${REHAB.length} 项康复训练参考</li></ul>
          <a class="btn btn-primary" href="#/pain">${icon('locate')} 查询疼痛位置 ${icon('arrowRight')}</a>
        </article>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <div class="eyebrow">HOW IT WORKS</div>
        <h2>你能在这里做什么</h2>
      </div>
      <div class="journey-grid">
        <article class="journey card">
          <span class="jnum">01</span>
          <h3>从肌腱到肌肉，看清结构关系</h3>
          <p>先以肌腱模式观察跟腱、髌韧带、髂胫束等结构的走向与连接，再切到肌肉模式看胸大肌、臀大肌等肌肉的位置与层次。</p>
          <a class="text-link" href="#/explore">打开 3D 探索 ${icon('arrowRight')}</a>
        </article>
        <article class="journey card">
          <span class="jnum">02</span>
          <h3>从肌肉到动作，知道为什么练</h3>
          <p>在肌肉详情页查看它的功能，再点开相关训练动作：主目标肌、动作步骤、常见错误与纠正提示一一对应。</p>
          <a class="text-link" href="#/exercises?muscle=gluteus-maximus">看一个例子：臀大肌 ${icon('arrowRight')}</a>
        </article>
        <article class="journey card">
          <span class="jnum">03</span>
          <h3>从不适位置到科普认知</h3>
          <p>选择「肩外侧」或「足底与足跟」等点位，了解常被一并讨论的肌肉与问题，同时获得明确的非诊断说明与就医提示。</p>
          <a class="text-link" href="#/pain/P04">看一个例子：肩外侧 ${icon('arrowRight')}</a>
        </article>
      </div>
    </section>

    <section class="section trust-section">
      <div class="trust-copy">
        <div class="eyebrow">TRUST &amp; BOUNDARY</div>
        <h2>可信，来自于说清楚边界</h2>
        <p>我们区分「科普认知」与「医疗判断」。所有肌肉与动作内容经过编辑整理并标注审校状态；疼痛相关内容只以候选式措辞呈现可能性，不给出诊断结论、概率数字或治疗建议。</p>
        <ul class="check-list">
          <li>${icon('check')}<span><b>内容依据</b>：公开解剖学教材、运动医学科普资料与 3D 模型结构数据（BodyParts3D / HRA，CC BY 4.0）。</span></li>
          <li>${icon('check')}<span><b>非诊断边界</b>：疼痛查询只展示可能涉及的肌肉与常见问题，不提供自测评分，也不做病因判定。</span></li>
          <li>${icon('check')}<span><b>安全提示</b>：红旗症状清单、就医建议与完整免责声明全站常驻可查。</span></li>
          <li>${icon('check')}<span><b>持续纠错</b>：每个内容页提供纠错入口，收集到的问题会进入编辑复核流程。</span></li>
        </ul>
        <a class="btn btn-ghost" href="#/about">阅读关于与免责声明 ${icon('arrowRight')}</a>
      </div>
      <div class="trust-card card">
        <div class="tc-head">${icon('shield')} 本产品的明确边界</div>
        <div class="tc-row"><span class="tc-no">不做</span><p>诊断疾病、判断病因、排除疾病</p></div>
        <div class="tc-row"><span class="tc-no">不做</span><p>给出概率、百分比或「自测结果」评分</p></div>
        <div class="tc-row"><span class="tc-no">不做</span><p>开具药物、治疗处方或康复手法指导</p></div>
        <div class="tc-row tc-yes"><span>只做</span><p>解剖结构科普、训练动作说明与不适位置的一般性认知</p></div>
      </div>
    </section>

    <section class="section faq-strip">
      <div class="faq-strip-in">
        <div>
          <h3>${ISSUES.length} 个常见问题词条，帮你把「这是什么感觉」说清楚</h3>
          <p>例如「颈肩肌筋膜紧张样不适」「髌股相关不适」「足底筋膜相关不适」。每个词条都包含通俗说明、常见诱因、一般性自我观察角度与何时就医。</p>
        </div>
        <a class="btn btn-primary" href="#/pain">从点位开始查询 ${icon('arrowRight')}</a>
      </div>
    </section>
  </div>`;
}
