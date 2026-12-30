import { EXERCISES, EXERCISE_MAP, MUSCLE_MAP, REGION_MAP, exercisesForMuscle, exerciseMediaOf } from '../data/index.js';
import { pageHead, credBar, icon, esc, tag, emptyState, exerciseLocator } from '../ui.js';

function muscleGroup(title, ids, kind) {
  if (!ids.length) return '';
  return `<div class="tg-group">
    <div class="tg-title"><span class="role-badge r-${kind[0]}">${title}</span><span class="tg-count">${ids.length}</span></div>
    <div class="tg-list">${ids.map((id) => {
      const m = MUSCLE_MAP[id];
      if (!m) return '';
      return `<a class="tg-item" href="#/muscle/${m.id}"><span class="tg-name">${esc(m.zh)}<small>${esc(m.en)}</small></span><span class="tg-go">${icon('arrowRight')}</span></a>`;
    }).join('')}</div>
  </div>`;
}

/** 动作演示卡片：只展示 180×180 GIF 动画、演示徽标与中文动作名；仅「相近动作」时附一句中文说明 */
function demoBlock(ex) {
  const media = exerciseMediaOf(ex);
  if (!media) {
    return `<section class="card block demo-empty">
      <h2 class="block-title">${icon('play')} 动作演示</h2>
      <p class="block-lead">暂无与该动作完全对应的演示素材，本页不提供动画演示；请结合下方「动作步骤」「训练要点」与「常见错误与纠正」进行练习。</p>
    </section>`;
  }
  const desc = media.variant ? `<p class="demo-desc">${esc(media.note)}</p>` : '';
  return `<section class="demo-card card${desc ? '' : ' demo-solo'}">
    <div class="demo-media">
      <img src="${media.gif}" alt="${esc(ex.name)} 动作演示（GIF 动图）" width="180" height="180" loading="lazy" decoding="async" />
      <span class="demo-badge">${icon('play')} 演示</span>
    </div>
    <div class="demo-info">
      <div class="demo-eyebrow"><span class="dot"></span>动作演示 · GIF 循环播放</div>
      <h2 class="demo-title">${esc(ex.name)}</h2>
      ${desc}
    </div>
  </section>`;
}

export function exerciseView({ params }) {
  const ex = EXERCISE_MAP[params.id];
  if (!ex) return emptyState('未找到这个训练动作', '链接可能已过期，或该动作尚未收录。', '<a class="btn btn-primary" href="#/exercises">浏览训练动作库</a>');
  const primary = ex.targets.primary.map((id) => MUSCLE_MAP[id]).filter(Boolean);
  const regionEx = [...new Set(regionExercises(ex))].filter((e) => e.id !== ex.id).slice(0, 4);
  const isDataset = !!ex.dataset;
  const hasCues = Array.isArray(ex.cues) && ex.cues.length;
  const hasCautions = Array.isArray(ex.cautions) && ex.cautions.length;
  const hasMistakes = Array.isArray(ex.mistakes) && ex.mistakes.length;

  const targetsBlock = (ex.targets.primary.length || ex.targets.secondary.length || ex.targets.stabilizer.length)
    ? `${muscleGroup('主目标', ex.targets.primary, 'primary')}${muscleGroup('协同肌', ex.targets.secondary, 'secondary')}${muscleGroup('稳定肌', ex.targets.stabilizer, 'stabilizer')}`
    : `<div class="tg-empty">${icon('info')} 该动作为心肺 / 全身性训练，不针对单一肌肉，因此不标注主目标与协同肌。</div>`;

  return `<div class="page">
    ${pageHead({
      crumbs: [{ label: '首页', href: '#/' }, { label: '训练动作', href: '#/exercises' }, { label: ex.name }],
      eyebrow: isDataset ? 'EXERCISE · DATASET' : 'EXERCISE',
      title: ex.name,
      lead: `${ex.alias ? esc(ex.alias) + ' · ' : ''}${esc(ex.summary)}`,
      actions: `<a class="btn btn-ghost" href="#/exercises">${icon('arrowLeft')} 返回动作列表</a>`,
    })}
    <div class="tagrow big head-tags">${tag(ex.type, 'brand')}${tag(ex.difficulty, 'line')}${tag(ex.equipment, 'line')}${ex.regions.map((r) => tag(REGION_MAP[r].zh, 'soft')).join('')}${isDataset ? tag('开源数据集', 'soft') : tag('精选审校', 'brand-soft')}</div>

    <div class="detail-grid">
      <aside class="detail-side">
        <div class="card side-card sticky">
          <div class="side-title">${icon('body')} 目标肌群与定位</div>
          ${exerciseLocator(ex)}
          <div class="tg-wrap">${targetsBlock}</div>
          <div class="side-note">${icon('info')} 点击肌肉可查看其位置与功能；在 3D 探索中可定位到具体结构。</div>
        </div>
      </aside>

      <div class="detail-main">
        ${demoBlock(ex)}

        <div class="ex-summary-card card">
          <h2 class="block-title">${icon('info')} 动作简介</h2>
          <p class="prose">${esc(ex.summary)}</p>
          ${ex.breathing ? `<div class="callout brand">${icon('rotate')}<div><b>呼吸与节奏：</b>${esc(ex.breathing)}</div></div>` : ''}
          ${isDataset ? `<div class="callout brand">${icon('book')}<div><b>内容来源：</b>中文步骤、目标肌群与器械来自开源运动数据集 hasaneyldrm/exercises-dataset（数据 MIT 许可），中文名称为本站译名；分类、难度与肌群映射由本站按统一体系整理，仅供科普参考。</div></div>` : ''}
        </div>

        <section class="card block">
          <h2 class="block-title">${icon('check')} 动作步骤</h2>
          <ol class="step-list">${ex.steps.map((s) => `<li><span class="step-num"></span><p>${esc(s)}</p></li>`).join('')}</ol>
        </section>

        ${hasCues ? `<section class="card block">
          <h2 class="block-title">${icon('layers')} 训练要点</h2>
          <ul class="cue-list">${ex.cues.map((c) => `<li>${icon('check')}<span>${esc(c)}</span></li>`).join('')}</ul>
        </section>` : ''}

        ${hasCautions ? `<section class="card block warn-block">
          <h2 class="block-title">${icon('alert')} 注意事项</h2>
          <ul class="warn-list">${ex.cautions.map((c) => `<li>${icon('alert')}<span>${esc(c)}</span></li>`).join('')}</ul>
          <p class="block-note">本页不提供组数、次数、负荷等个性化运动处方；请结合自身情况量力而行，不适时停止并咨询专业人士。</p>
        </section>` : `<section class="card block warn-block">
          <h2 class="block-title">${icon('alert')} 注意事项</h2>
          <ul class="warn-list">
            <li>${icon('alert')}<span>本动作的步骤与演示来自开源运动数据集，本站未逐条进行医学审校；请先确认动作模式，必要时在专业指导下练习。</span></li>
            <li>${icon('alert')}<span>动作过程中如出现关节刺痛、麻木、头晕或明显不适，应立即停止，不要勉强完成。</span></li>
          </ul>
          <p class="block-note">本页不提供组数、次数、负荷等个性化运动处方；请结合自身情况量力而行，不适时停止并咨询专业人士。</p>
        </section>`}

        ${hasMistakes ? `<section class="card block">
          <div class="block-head">
            <h2 class="block-title">${icon('alert')} 常见错误与纠正</h2>
            <span class="pill">${ex.mistakes.length} 个常见错误</span>
          </div>
          <div class="mistake-list">
            ${ex.mistakes.map((m, i) => `<article class="mistake">
              <div class="mistake-head"><span class="mk-num">${String(i + 1).padStart(2, '0')}</span><h4>${esc(m.wrong)}</h4></div>
              <div class="mk-grid">
                <div class="mk-cell mk-cause"><span class="mk-label">常见原因</span><p>${esc(m.cause)}</p></div>
                <div class="mk-cell mk-result"><span class="mk-label">可能后果</span><p>${esc(m.result)}</p></div>
                <div class="mk-cell mk-fix"><span class="mk-label">纠正提示</span><p>${esc(m.fix)}</p></div>
              </div>
            </article>`).join('')}
          </div>
        </section>` : ''}

        ${regionEx.length ? `<section class="card block">
          <h2 class="block-title">${icon('train')} 相关或替代动作</h2>
          <p class="block-lead">同一身体区域的其他训练动作，可结合自身情况选择。</p>
          <div class="rel-ex">${regionEx.map((e) => `<a class="rel-ex-item" href="#/exercise/${e.id}"><span class="role-badge r-p">${esc(e.type)}</span><span><b>${esc(e.name)}</b><small>${esc(e.equipment)} · ${esc(e.difficulty)}</small></span>${icon('arrowRight')}</a>`).join('')}</div>
        </section>` : ''}

        ${credBar({ entity: `训练动作：${ex.name}` })}
        <p class="micro-disclaimer">${icon('info')} 训练内容仅作科普参考，不构成训练处方或医疗建议。如有伤病史、慢性疾病或处于孕期等特殊情况，请先咨询医生或康复治疗师。</p>
      </div>
    </div>
  </div>`;
}

function regionExercises(ex) {
  const set = new Set();
  for (const r of ex.regions) for (const mid of ex.targets.primary) {
    const m = MUSCLE_MAP[mid];
    if (m && m.region === r) for (const e of exercisesForMuscle(m.id).all) set.add(e);
  }
  // 心肺 / 全身类动作（无主目标肌）按同类型 + 同区域补充推荐
  if (!set.size && ex.dataset) {
    for (const e of EXERCISES) {
      if (e.id === ex.id) continue;
      if (e.type === ex.type && e.regions.some((r) => ex.regions.includes(r))) { set.add(e); if (set.size >= 6) break; }
    }
  }
  return [...set];
}
