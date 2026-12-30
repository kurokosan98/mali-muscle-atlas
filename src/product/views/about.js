import { icon, esc, pageHead, redFlagsBlock, credBar } from '../ui.js';
import { META, MUSCLES, EXERCISES, ISSUES, PAIN_POINTS, REGIONS } from '../data/index.js';

export function aboutView() {
  return `<div class="page about-page">
    ${pageHead({
      crumbs: [{ label: '首页', href: '#/' }, { label: '关于与免责声明' }],
      eyebrow: 'ABOUT · DISCLAIMER',
      title: '关于「肌理」与免责声明',
      lead: '专业、清晰、可信赖——前提是把能做什么、不能做什么说清楚。本页说明产品定位、内容依据、审校与更新机制，以及完整免责声明与就医建议。',
    })}

    <div class="about-grid">
      <aside class="about-toc card">
        <div class="ps-title">${icon('book')} 本页目录</div>
        <a href="#/about?sec=about-boundary">产品定位与边界</a>
        <a href="#/about?sec=about-content">内容依据与审校</a>
        <a href="#/about?sec=about-update">更新与纠错机制</a>
        <a href="#/about?sec=about-disclaimer">完整免责声明</a>
        <a href="#/about?sec=about-emergency">红旗症状与就医建议</a>
        <a href="#/about?sec=about-data">数据来源与致谢</a>
      </aside>

      <div class="about-main">
        <section class="card block" id="about-boundary">
          <h2 class="block-title">${icon('info')} 产品定位与边界</h2>
          <p class="prose">「肌理」是一个人体 3D 肌肉科普与训练辅助工具：用交互式 3D 模型帮助用户认识人体肌腱、韧带、骨骼与肌肉结构，按身体区域或肌肉查找训练动作，并在身体不适时了解可能涉及的肌肉与常见问题。</p>
          <div class="about-two">
            <div class="ab-do">
              <h3>${icon('check')} 我们做什么</h3>
              <ul>
                <li>以 3D 模型（肌腱 / 肌肉 / 骨骼 / 全部模式）呈现人体结构，支持区域聚焦与肌肉点选。</li>
                <li>提供 ${MUSCLES.length} 个肌肉词条、${REGIONS.length} 个身体区域的科普说明。</li>
                <li>提供 ${EXERCISES.length.toLocaleString('en-US')} 个训练动作（中文审校精选 + 开源运动数据集扩展）：标注目标肌群、可用器械，附演示 GIF 与中文步骤。</li>
                <li>提供 ${PAIN_POINTS.length} 个疼痛点位与 ${ISSUES.length} 个常见问题词条的候选式科普查询。</li>
              </ul>
            </div>
            <div class="ab-dont">
              <h3>${icon('close')} 我们明确不做</h3>
              <ul>
                <li>诊断疾病、判断病因、排除疾病，或给出「你可能是 XX」式结论。</li>
                <li>使用概率、百分比、置信度、准确率或「自测评分 / 分级」等量化诊断暗示。</li>
                <li>提供药物、治疗处方、康复手法指导，或暗示「无需就医」「保证改善」。</li>
                <li>根据用户输入症状自由描述后给出推断式回答。</li>
                <li>提供组数、次数、负荷等个性化运动处方。</li>
              </ul>
            </div>
          </div>
        </section>

        <section class="card block" id="about-content">
          <h2 class="block-title">${icon('shield')} 内容依据与审校</h2>
          <div class="about-facts">
            <div><label>内容版本</label><span>${esc(META.version)}</span></div>
            <div><label>最近更新</label><span>${esc(META.updated)}</span></div>
            <div><label>审校状态</label><span>${esc(META.reviewStatus)}</span></div>
            <div><label>覆盖范围</label><span>${REGIONS.length} 区域 · ${MUSCLES.length} 肌肉 · ${EXERCISES.length} 动作 · ${PAIN_POINTS.length} 点位 · ${ISSUES.length} 词条</span></div>
          </div>
          <p class="prose">${esc(META.sourceNote)}</p>
          <ul class="dot-list">
            <li><b>肌肉与解剖内容：</b>参考公开解剖学教材与标准解剖学名词，结构名称（中文 / 英文 / FMA 编号）与 3D 模型数据对齐；左右成对结构按同一肌肉实体呈现，在模型中以左右侧结构分别显示。</li>
            <li><b>训练动作内容：</b>依据运动解剖学与常见训练实践整理，区分主目标 / 协同 / 稳定肌；常见错误按「错误表现 → 常见原因 → 可能后果 → 纠正提示」四要素组织。</li>
            <li><b>疼痛与常见问题内容：</b>依据公开运动医学科普资料整理，采用候选式措辞，仅标注「常见 / 较常见 / 少见」三级关联强度，不建立「点位 = 某疾病」的确定关系。</li>
            <li><b>审校流程：</b>内容经科普审校与编辑复核后发布；涉及红旗症状、就医建议与免责措辞的部分按安全优先原则处理，并纳入定期复审。</li>
          </ul>
        </section>

        <section class="card block" id="about-update">
          <h2 class="block-title">${icon('clock')} 更新与纠错机制</h2>
          <ul class="dot-list">
            <li>内容按版本管理，更新时在页面「可信度信息条」与页脚同步刷新最近更新日期。</li>
            <li>每个内容页提供「内容纠错」入口，可提交条目标识、问题类型与描述；纠错信息仅用于内容改进，不用于咨询症状或寻求诊断。</li>
            <li>收到涉及安全性、措辞合规或引用失效的反馈时，优先进入复核；复核结果可能调整候选排序、关联强度或词条内容。</li>
            <li>红旗症状、就医建议与免责声明属于强制展示内容，不因用户操作或内容更新而隐藏。</li>
          </ul>
          <button class="btn btn-soft" data-fix="整体内容">${icon('edit')} 提交内容纠错</button>
        </section>

        <section class="card block" id="about-disclaimer">
          <h2 class="block-title">${icon('alert')} 完整免责声明</h2>
          <div class="legal">
            <p><b>一、科普性质。</b>本产品提供的所有内容，包括但不限于 3D 人体模型、解剖结构说明、肌肉功能描述、训练动作、常见错误、疼痛点位与常见问题词条，均为一般性科普信息，仅用于帮助公众增进对人体结构与运动常识的理解，<b>不构成医疗诊断、治疗建议、用药指导或康复处方</b>，也不能替代执业医师、康复治疗师等专业人员的面诊与评估。</p>
            <p><b>二、关于疼痛查询。</b>疼痛位置查询展示的肌肉与常见问题清单均为「可能涉及 / 常被一并讨论」的候选信息，不代表因果关系，更不是对任何疾病或病因的判断。不同个体的表现差异很大，相同位置的不适可能来自不同结构或全身性因素。本产品不使用也不提供任何概率、百分比、置信度或自测评分。</p>
            <p><b>三、关于训练内容。</b>训练动作与注意事项为一般性运动常识，不针对任何个体的健康状况、体能水平或伤病史。开始新的训练计划前，尤其是存在心血管疾病、骨关节疾病、既往手术或外伤、妊娠等情况时，请先咨询医生或康复治疗师。训练中如出现疼痛、头晕、胸闷、气促等不适，应立即停止并寻求专业帮助。</p>
            <p><b>四、关于 3D 模型。</b>模型基于公开人体结构数据构建，其中部分结构为依据解剖学文献制作的示意性模型，个体之间在肌肉形态、血管神经走行与器官位置上存在正常变异，模型比例、颜色与显示范围不代表真实人体的全部细节。模型不可用于手术规划、穿刺定位或任何临床操作参考。</p>
            <p><b>五、关于内容准确性。</b>我们尽力保证内容准确并定期复核，但不可避免存在疏漏或滞后。如发现错误，欢迎通过「内容纠错」入口反馈。在法律允许的范围内，本产品不对因使用或依赖本产品内容而导致的任何直接或间接后果承担责任。</p>
            <p><b>六、紧急情况。</b>如出现突发剧烈疼痛、胸闷胸痛、呼吸困难、意识改变、肢体麻木无力、大小便控制异常、严重外伤等情况，请立即拨打急救电话（中国大陆：120）或前往最近的急诊机构，不要依赖本产品进行判断或等待。</p>
            <p><b>七、第三方素材与版权。</b>动作演示 GIF 与缩略图的版权归 <b>Gym visual</b> 所有（© Gym visual — <a href="https://gymvisual.com/" target="_blank" rel="noopener">gymvisual.com</a>），本产品依原开源数据集的许可与署名要求，以 180×180 原始规格用于动作科普演示；动作名称原文与中文步骤来自开源项目 <a href="https://github.com/hasaneyldrm/exercises-dataset" target="_blank" rel="noopener">hasaneyldrm/exercises-dataset</a>（MIT）；3D 模型数据来自 BodyParts3D 与 Human Reference Atlas（CC BY 4.0）。上述权利归各自权利人所有，本产品不主张对第三方素材的所有权；如权利人认为使用方式不当，可通过「内容纠错」入口联系我们，我们将及时核实处理。</p>
          </div>
        </section>

        ${redFlagsBlock()}

        <section class="card block" id="about-emergency">
          <h2 class="block-title">${icon('locate')} 就医建议</h2>
          <ul class="dot-list">
            <li><b>可咨询的专业角色：</b>全科医生、骨科、运动医学科、康复医学科、疼痛科、物理治疗师（PT）、作业治疗师（OT）等。具体科室根据不适部位与伴随表现选择，不确定时先咨询全科医生。</li>
            <li><b>就诊时可准备的信息：</b>不适开始的时间与诱因、具体位置与性质、哪些动作加重或缓解、是否伴随麻木无力或肿胀、既往伤病史与近期活动量变化。</li>
            <li><b>何时应尽快就医：</b>出现本页红旗症状中的任意一项，或症状持续不缓解、夜间痛醒、明显影响日常生活与活动能力时。</li>
            <li><b>本产品不做的替代：</b>不提供在线问诊、处方、康复计划或「是否需要就医」的判断结论；不确定时请优先咨询专业人士。</li>
          </ul>
        </section>

        <section class="card block" id="about-data">
          <h2 class="block-title">${icon('shield')} 数据来源与致谢</h2>
          <ul class="dot-list">
            <li><b>3D 解剖数据：</b>BodyParts3D，Database Center for Life Science（DBCLS），采用 CC BY 4.0 许可；Human Reference Atlas（HRA）3D Reference Organs，NIH HuBMAP，采用 CC BY 4.0 许可。</li>
            <li><b>第三方 3D 渲染组件：</b>本项目在 3D 模型渲染部分使用了开源项目 <a href="https://github.com/wangzh12023/human-atlas-3d" target="_blank" rel="noopener">human-atlas-3d</a>（MIT License，基于 three.js、meshoptimizer 与 WebGL2）的渲染引擎模块，保留其原始许可与署名；产品界面、内容与交互均为独立实现，与上游项目无隶属关系。</li>
            <li><b>动作演示与扩展动作数据：</b>开源项目 <a href="https://github.com/hasaneyldrm/exercises-dataset" target="_blank" rel="noopener">hasaneyldrm/exercises-dataset</a>（数据集结构、动作名称原文与 10 种语言步骤为 MIT 许可；动作中文名称由本站术语表翻译整理）。其中动作演示 GIF 与缩略图为 <b>© Gym visual — <a href="https://gymvisual.com/" target="_blank" rel="noopener">gymvisual.com</a></b> 的 180×180 原始素材，按该仓库 NOTICE 要求保留署名与分辨率使用；如需再分发媒体素材，请自行确认 Gym visual 的使用条款。</li>
            <li><b>运动损伤与康复科普内容：</b>参考《运动损伤解剖学：康复训练》（Leigh Brandon 著，James Berrange 绘，王震宇、司佳卉译，人民邮电出版社，2017）相关章节整理改写，非逐字复制；包含 62 种常见运动损伤的症状、诱因、处理原则与参考恢复时间，以及 38 项康复训练的动作描述、要领与运动分析，仅作科普参考，不构成诊断、治疗或训练处方。</li>
            <li><b>字体与图标：</b>Inter（SIL Open Font License）；界面图标为自绘线性图标，遵循统一 1.7px 线宽规范。</li>
            <li><b>使用边界：</b>请勿将模型与内容用于任何医疗诊疗、法律鉴定或商业培训中的专业判断依据。</li>
          </ul>
        </section>

        ${credBar({ entity: '关于与免责声明' })}
      </div>
    </div>
  </div>`;
}
