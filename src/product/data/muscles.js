// 肌肉实体库：每个实体归属唯一一级区域与唯一肌群（PRD 7.2 / 7.3）。
// match：用于与 3D 模型 manifest 的中文结构名（去除「左/右」前缀后）做包含匹配。
// 左右成对的结构在模型中自动聚合为同一实体。
export const MUSCLES = [
  // ------------------------------------------------------------ R01 头颈部
  {
    id: 'sternocleidomastoid', zh: '胸锁乳突肌', en: 'Sternocleidomastoid', alias: '颈侧条索状肌', region: 'R01', group: '颈部浅层肌群', layer: '浅层', match: ['胸锁乳突肌'],
    position: '位于颈部前外侧，起自胸骨柄前面和锁骨内侧端，斜向后上方止于颞骨乳突。把头转向对侧并稍抬下巴时，可在颈侧摸到这条明显的条索。',
    functions: ['单侧收缩：让头向同侧倾斜，同时把脸转向对侧。', '双侧收缩：协助低头或抬头，并在用力吸气时辅助提胸廓。'],
    notes: '长时间低头看屏幕、头前伸时，胸锁乳突肌常处于缩短位置。它与斜方肌上部共同维持头部姿态，紧张时可能伴随颈侧牵拉感。',
  },
  {
    id: 'splenius-capitis', zh: '头夹肌', en: 'Splenius Capitis', alias: '', region: 'R01', group: '颈后深层肌群', layer: '深层', match: ['头夹肌'],
    position: '位于颈后部深层、斜方肌上部的深面，起自项韧带与上位胸椎棘突，止于乳突与枕骨。',
    functions: ['双侧收缩：使头向后仰。', '单侧收缩：使头向同侧旋转并侧屈。'],
    notes: '长时间伏案后颈后发紧，常与头夹肌、颈夹肌等颈后肌群持续做功有关。',
  },
  {
    id: 'splenius-cervicis', zh: '颈夹肌', en: 'Splenius Cervicis', alias: '', region: 'R01', group: '颈后深层肌群', layer: '深层', match: ['颈夹肌'],
    position: '位于头夹肌下方，起自第3–6胸椎棘突，止于上位颈椎横突后结节。',
    functions: ['双侧收缩：协助颈部后伸。', '单侧收缩：使颈部向同侧旋转与侧屈。'],
    notes: '常与头夹肌一同被归入颈后伸肌群，在转头、仰头动作中持续参与。',
  },
  {
    id: 'semispinalis-capitis', zh: '头半棘肌', en: 'Semispinalis Capitis', alias: '', region: 'R01', group: '颈后深层肌群', layer: '深层', match: ['头半棘肌'],
    position: '位于颈后深层、头夹肌深面，起自上位胸椎与下位颈椎横突，止于枕骨上项线与下项线之间。',
    functions: ['双侧收缩：使头后伸，是维持头部直立的重要肌。', '单侧收缩：协助头转向对侧。'],
    notes: '长期头前伸姿势下，头半棘肌需要持续对抗重力，是颈后紧绷常被提及的肌肉之一。',
  },

  // ------------------------------------------------------------ R02 肩部
  {
    id: 'deltoid', zh: '三角肌', en: 'Deltoid', alias: '肩部外侧的三角形肌肉', region: 'R02', group: '肩部浅层肌群', layer: '浅层', match: ['三角肌'],
    position: '覆盖在肩关节前方、外侧与后方的三角形肌肉，分为锁骨部（前束）、肩峰部（中束）和肩胛冈部（后束）。',
    functions: ['锁骨部（前束）：使肩前屈并内旋，像推门、前平举时发力。', '肩峰部（中束）：使上臂向体侧抬起，是肩外展的主要力量。', '肩胛冈部（后束）：使肩后伸并旋外，参与向后拉、水平外展的动作。'],
    notes: '三个部分功能不同甚至相反，训练时需要分角度刺激。肩部外展到一定角度时感觉不适，可能与肩峰下空间及肩袖状态有关。',
  },
  {
    id: 'supraspinatus', zh: '冈上肌', en: 'Supraspinatus', alias: '', region: 'R02', group: '肩袖肌群', layer: '深层', match: ['冈上肌'],
    position: '位于肩胛骨背侧的冈上窝内，肌腱从肩峰下方穿过，止于肱骨大结节上部。',
    functions: ['启动肩外展最初约 15°，并帮助三角肌完成后续外展。', '把肱骨头向内下方压入肩胛盂，保持肩关节稳定。'],
    notes: '冈上肌肌腱是肩袖中最常被讨论的结构之一。肩外展到 60°–120° 区间出现不适时，常会一并提到肩袖与肩峰下空间。',
  },
  {
    id: 'infraspinatus', zh: '冈下肌', en: 'Infraspinatus', alias: '', region: 'R02', group: '肩袖肌群', layer: '深层', match: ['冈下肌'],
    position: '位于肩胛骨冈下窝，肌腱止于肱骨大结节中部。',
    functions: ['使肩关节旋外，是肩旋外的主要力量。', '协同稳定肱骨头，防止其在前方与上方过度滑动。'],
    notes: '投掷、挥拍后的减速阶段会大量使用冈下肌；肩后外侧深层酸胀时常被提及。',
  },
  {
    id: 'teres-minor', zh: '小圆肌', en: 'Teres Minor', alias: '', region: 'R02', group: '肩袖肌群', layer: '深层', match: ['小圆肌'],
    position: '位于冈下肌下方，沿肩胛骨外侧缘走行，止于肱骨大结节下部。',
    functions: ['使肩关节旋外，并协助较弱的内收。', '作为肩袖的一部分，帮助稳定肩关节后下方。'],
    notes: '常与冈下肌作为一个功能整体来讨论，共同负责肩关节的旋外与后方稳定。',
  },
  {
    id: 'subscapularis', zh: '肩胛下肌', en: 'Subscapularis', alias: '', region: 'R02', group: '肩袖肌群', layer: '深层', match: ['肩胛下肌'],
    position: '位于肩胛骨前面（肋面）的肩胛下窝，肌腱经肩关节前方止于肱骨小结节。',
    functions: ['使肩关节内旋，是肩旋外肌群的拮抗者。', '从前方稳定肱骨头，协助肩袖整体力偶平衡。'],
    notes: '肩胛下肌位于身体较深处，体表难以直接触及，常通过内旋抗阻动作感受其参与。',
  },
  {
    id: 'teres-major', zh: '大圆肌', en: 'Teres Major', alias: '', region: 'R02', group: '肩部浅层肌群', layer: '浅层', match: ['大圆肌'],
    position: '起自肩胛骨下角背面，肌束行向前上，止于肱骨小结节嵴。',
    functions: ['使肩关节内收、内旋并后伸。', '在攀爬、划船、引体向上等拉的动作中协助背阔肌发力。'],
    notes: '大圆肌常被称为「背阔肌的小帮手」，二者功能相近，腋后壁处可触及。',
  },

  // ------------------------------------------------------------ R03 胸部
  {
    id: 'pectoralis-major', zh: '胸大肌', en: 'Pectoralis Major', alias: '胸肌', region: 'R03', group: '胸部浅层肌群', layer: '浅层', match: ['胸大肌'],
    position: '覆盖胸前壁的宽厚扇形肌，分为锁骨部、胸肋部与腹部三部分，向外止于肱骨大结节嵴。',
    functions: ['使上臂内收、内旋，是推门、拥抱动作的主要发力肌。', '锁骨部使肩前屈，胸肋部使上臂从抬高位置向下拉。', '在用力吸气时协助提肋，辅助呼吸。'],
    notes: '长时间圆肩含胸时胸大肌容易处于缩短位置。训练卧推、俯卧撑时可改变角度侧重锁骨部或胸肋部。',
  },
  {
    id: 'pectoralis-minor', zh: '胸小肌', en: 'Pectoralis Minor', alias: '', region: 'R03', group: '胸部深层肌群', layer: '深层', match: ['胸小肌'],
    position: '位于胸大肌深面，起自第3–5肋前面，斜向外上方止于肩胛骨喙突。',
    functions: ['下拉并前引肩胛骨，使肩胛骨向前倾。', '在肩胛骨固定时上提肋骨，辅助吸气。'],
    notes: '圆肩姿势下胸小肌容易紧张，可能影响肩胛骨上回旋与肩部上举。',
  },
  {
    id: 'serratus-anterior', zh: '前锯肌', en: 'Serratus Anterior', alias: '锯齿肌', region: 'R03', group: '胸壁肌群', layer: '深层', match: ['前锯肌'],
    position: '贴附在胸廓侧面，起自上位 8–9 肋的外面，止于肩胛骨内侧缘。',
    functions: ['使肩胛骨前引并紧贴胸壁，避免肩胛骨内侧缘翘起。', '使肩胛骨上回旋，配合肩外展和上举超过 90°。', '推类动作（推墙、俯卧撑）末端的重要发力肌。'],
    notes: '前锯肌薄弱时，肩胛骨内侧缘可能翘起，俗称「翼状肩胛」。',
  },

  // ------------------------------------------------------------ R04 背部
  {
    id: 'trapezius', zh: '斜方肌', en: 'Trapezius', alias: '项背三角形肌', region: 'R04', group: '背部浅层肌群', layer: '浅层', match: ['斜方肌'],
    position: '覆盖项背部的大块三角形肌肉，分降部（上部）、横部（中部）和升部（下部），三部分起止点与拉力方向不同。',
    functions: ['降部（上部）：上提肩胛骨与锁骨，并在固定时使头后伸。', '横部（中部）：使肩胛骨后缩，把肩膀向后夹。', '升部（下部）：下拉肩胛骨，三部共同使肩胛骨上回旋、辅助手臂上举。'],
    notes: '上部紧张、中下部薄弱是常见的肩颈不适相关组合。耸肩与长期伏案时，上部斜方肌容易过度代偿。',
  },
  {
    id: 'latissimus-dorsi', zh: '背阔肌', en: 'Latissimus Dorsi', alias: '背阔', region: 'R04', group: '背部浅层肌群', layer: '浅层', match: ['背阔肌'],
    position: '位于背下部与胸廓侧面的宽大阔肌，起自下位胸椎、腰骶部、髂嵴和胸腰筋膜，止于肱骨结节间沟。',
    functions: ['使肩关节内收、内旋并后伸，是引体向上、划船、游泳划水的主力。', '与胸大肌、大圆肌协同，像一把扇子把上臂向后下方拉。'],
    notes: '背阔肌过紧可能限制肩部完全上举，并伴随腰椎代偿性前凸。',
  },
  {
    id: 'rhomboids', zh: '菱形肌', en: 'Rhomboids', alias: '大菱形肌、小菱形肌', region: 'R04', group: '背部深层肌群', layer: '深层', match: ['菱形肌'],
    position: '位于斜方肌中部的深面，连接上位胸椎棘突与肩胛骨内侧缘（分为大菱形肌与小菱形肌）。',
    functions: ['使肩胛骨后缩并上提，把肩胛骨拉向脊柱。', '协同前锯肌把肩胛骨贴靠胸壁，维持肩胛骨位置。'],
    notes: '长时间圆肩时菱形肌常被拉长，因此肩胛骨之间的「酸」不一定代表肌肉过紧，也可能与耐力不足有关。',
  },
  {
    id: 'erector-spinae', zh: '竖脊肌', en: 'Erector Spinae', alias: '骶棘肌', region: 'R04', group: '背部深层肌群', layer: '深层', match: ['胸最长肌', '颈最长肌', '头最长肌', '胸髂肋肌', '腰髂肋肌', '颈髂肋肌', '胸棘肌', '腰棘间肌', '胸棘间肌'],
    position: '沿脊柱两侧纵行排列的肌柱，由内侧的棘肌、中间的最长肌和外侧的髂肋肌组成，从骨盆一直延伸到颈部与颅底。',
    functions: ['双侧收缩：伸展脊柱，维持直立姿态。', '单侧收缩：使脊柱向同侧侧屈，并协助后伸。', '弯腰时离心收缩，控制躯干缓慢前屈。'],
    notes: '搬重物时弯腰弓背，竖脊肌需要承受较大张力，容易出现腰背疲劳样不适。',
  },
  {
    id: 'levator-scapulae', zh: '肩胛提肌', en: 'Levator Scapulae', alias: '', region: 'R04', group: '背部深层肌群', layer: '深层', match: ['肩胛提肌'],
    position: '起自上位颈椎横突，斜向后下方止于肩胛骨上角，位于胸锁乳突肌与斜方肌深面。',
    functions: ['上提肩胛骨，并使肩胛骨下回旋。', '肩胛骨固定时，单侧收缩使颈向同侧侧屈。'],
    notes: '长期耸肩、夹电话、头前伸时肩胛提肌容易紧张，是颈肩交界处酸胀常被提及的肌肉。',
  },
  {
    id: 'serratus-posterior-superior', zh: '上后锯肌', en: 'Serratus Posterior Superior', alias: '', region: 'R04', group: '背部深层肌群', layer: '深层', match: ['上后锯肌'],
    position: '位于斜方肌与菱形肌深面，起自颈胸交界处棘突，斜向外下止于第2–5肋。',
    functions: ['上提第2–5肋，协助吸气并扩张胸廓。', '参与稳定上胸部与肩胛骨内侧区域。'],
    notes: '呼吸模式浅快、长期伏案时，上背部深层常有紧绷感，上后锯肌常被一并讨论。',
  },
  {
    id: 'serratus-posterior-inferior', zh: '下后锯肌', en: 'Serratus Posterior Inferior', alias: '', region: 'R04', group: '背部深层肌群', layer: '深层', match: ['下后锯肌'],
    position: '起自下位胸椎与上位腰椎棘突，斜向外上止于下4肋。',
    functions: ['下拉下部肋骨，协助强制呼气。', '协助稳定胸腰交界区域。'],
    notes: '与膈肌、肋间肌共同参与呼吸时的胸廓运动。',
  },

  // ------------------------------------------------------------ R05 腹部与核心
  {
    id: 'rectus-abdominis', zh: '腹直肌', en: 'Rectus Abdominis', alias: '腹肌「六块」', region: 'R05', group: '腹前壁肌群', layer: '浅层', match: ['腹直肌'],
    position: '位于腹前壁正中线两侧，包裹在腹直肌鞘内，被数条腱划分隔，起自耻骨联合，止于胸骨剑突与第5–7肋软骨。',
    functions: ['屈曲躯干（把胸廓拉向骨盆），如卷腹动作。', '后倾骨盆，并协助增加腹内压。'],
    notes: '腹直肌与深层腹横肌功能不同：前者擅长产生屈曲动作，后者更擅长稳定躯干。',
  },
  {
    id: 'external-oblique', zh: '腹外斜肌', en: 'External Oblique', alias: '', region: 'R05', group: '腹外侧壁肌群', layer: '浅层', match: ['腹外斜肌'],
    position: '腹前外侧壁最浅层的阔肌，起自下位肋骨外面，肌纤维斜向内下方，止于髂嵴与腹白线。',
    functions: ['双侧收缩：屈曲躯干并增加腹压。', '单侧收缩：使躯干向对侧旋转，同时使同侧侧屈。'],
    notes: '腹外斜肌与对侧腹内斜肌纤维方向相连，共同构成躯干旋转的动力链。',
  },
  {
    id: 'internal-oblique', zh: '腹内斜肌', en: 'Internal Oblique', alias: '', region: 'R05', group: '腹外侧壁肌群', layer: '中层', match: ['腹内斜肌'],
    position: '位于腹外斜肌深面，起自髂嵴与腹股沟韧带，肌纤维斜向内上方，止于下位肋骨与腹白线。',
    functions: ['单侧收缩：使躯干向同侧旋转并侧屈。', '双侧收缩：屈曲躯干并增加腹内压。'],
    notes: '与腹外斜肌互为对角协作肌，是核心旋转训练的重点之一。',
  },
  {
    id: 'transversus-abdominis', zh: '腹横肌', en: 'Transversus Abdominis', alias: '', region: 'R05', group: '腹壁深层肌群', layer: '深层', match: ['腹横肌'],
    position: '腹壁最深层的一层扁肌，肌纤维横向环绕腹腔，起自肋软骨内面、腰背筋膜与髂嵴，止于腹白线。',
    functions: ['像天然束腹带一样收紧腹壁、增加腹内压，稳定腰椎与骨盆。', '在四肢发力前与盆底肌、膈肌协同预先收缩。'],
    notes: '腹横肌不直接产生大幅躯干运动，低负荷、配合呼吸的训练更容易感受到它。',
  },
  {
    id: 'quadratus-lumborum', zh: '腰方肌', en: 'Quadratus Lumborum', alias: '', region: 'R05', group: '腹后壁肌群', layer: '深层', match: ['腰方肌'],
    position: '位于腹后壁、腰椎两侧，连接髂嵴、腰椎横突与第12肋，处于竖脊肌深面。',
    functions: ['单侧收缩：使躯干向同侧侧屈，并上提同侧骨盆。', '双侧收缩：协助伸展腰椎并稳定腰椎与第12肋。'],
    notes: '单侧腰方肌紧张常与骨盆侧倾、长短腿样姿态或习惯性单侧背包一并讨论。',
  },
  {
    id: 'diaphragm', zh: '膈肌', en: 'Diaphragm', alias: '横膈', region: 'R05', group: '深层核心肌群', layer: '深层', match: ['膈肌'],
    position: '分隔胸腔与腹腔的穹窿状扁肌，起自胸廓下口周缘与腰椎前面，止于中心腱。',
    functions: ['最主要的吸气肌：收缩时穹窿下降，胸腔容积增大。', '与腹横肌、盆底肌协同调节腹内压，参与核心稳定。'],
    notes: '应激或久坐时容易出现浅快的胸式呼吸。膈式呼吸训练是核心稳定与放松的基础环节。',
  },

  // ------------------------------------------------------------ R06 上臂
  {
    id: 'biceps-brachii', zh: '肱二头肌', en: 'Biceps Brachii', alias: '二头肌', region: 'R06', group: '上臂前群', layer: '浅层', match: ['肱二头肌'],
    position: '位于上臂前侧，分长头与短头：长头起自肩胛骨盂上结节，短头起自喙突，共同止于桡骨粗隆。',
    functions: ['屈曲肘关节，是弯举动作的主要发力肌。', '在前臂旋后时力量最大：把掌心从朝下转为朝上。', '长头协助肩前屈，并参与稳定肩关节前方。'],
    notes: '肘前侧（肘窝附近）肌腱负荷较大时可能出现不适，常与反复提重物、弯举过多一并讨论。',
  },
  {
    id: 'triceps-brachii', zh: '肱三头肌', en: 'Triceps Brachii', alias: '三头肌', region: 'R06', group: '上臂后群', layer: '浅层', match: ['肱三头肌'],
    position: '位于上臂后侧，分长头、外侧头和内侧头，三头汇合后止于尺骨鹰嘴。',
    functions: ['伸肘关节，是俯卧撑、臂屈伸的主动发力肌。', '长头跨越肩关节，协助肩后伸并参与肩关节稳定。'],
    notes: '手臂后侧松弛感常被归因于肱三头肌力量不足，但体脂分布同样影响外观。',
  },
  {
    id: 'brachialis', zh: '肱肌', en: 'Brachialis', alias: '', region: 'R06', group: '上臂前群', layer: '深层', match: ['=肱肌'],
    position: '位于肱二头肌深面，起自肱骨下半前面，止于尺骨粗隆。',
    functions: ['在任意前臂旋前或旋后位置都能屈曲肘关节。', '是纯粹的屈肘肌，被称为肘关节的「主力工」。'],
    notes: '锤式弯举（掌心相对）时肱肌参与更明显，肱二头肌的相对参与会减少。',
  },
  {
    id: 'coracobrachialis', zh: '喙肱肌', en: 'Coracobrachialis', alias: '', region: 'R06', group: '上臂前群', layer: '深层', match: ['喙肱肌'],
    position: '起自肩胛骨喙突，与肱二头肌短头伴行，止于肱骨内侧中部。',
    functions: ['使肩关节前屈并内收上臂。', '协助稳定肱骨头，防止其向下脱位。'],
    notes: '上臂内侧靠近腋窝处的深层肌肉，体表不易单独触及。',
  },

  // ------------------------------------------------------------ R07 前臂与手
  {
    id: 'brachioradialis', zh: '肱桡肌', en: 'Brachioradialis', alias: '', region: 'R07', group: '前臂外侧群', layer: '浅层', match: ['肱桡肌'],
    position: '位于前臂桡侧（拇指侧）浅层，起自肱骨外上髁上方，止于桡骨茎突。',
    functions: ['在前臂半旋前（拇指朝上）位置屈曲肘关节。', '协助前臂由旋前或旋后回到中立位。'],
    notes: '锤式弯举、引体向上（反握或对握）时参与明显；前臂桡侧酸胀常被提及。',
  },
  {
    id: 'pronator-teres', zh: '旋前圆肌', en: 'Pronator Teres', alias: '', region: 'R07', group: '前臂前群屈肌', layer: '浅层', match: ['旋前圆肌'],
    position: '起自肱骨内上髁与尺骨冠突，斜向外下止于桡骨外侧面中部，构成肘窝的内侧界。',
    functions: ['使前臂旋前（掌心转向下）。', '协助屈曲肘关节。'],
    notes: '反复拧毛巾、拧门把手、长时间前臂旋前操作鼠标时，可能感到前臂内侧靠近肘部处疲劳。',
  },
  {
    id: 'flexor-carpi-radialis', zh: '桡侧腕屈肌', en: 'Flexor Carpi Radialis', alias: '', region: 'R07', group: '前臂前群屈肌', layer: '浅层', match: ['桡侧腕屈肌'],
    position: '起自肱骨内上髁，沿前臂前侧下行，止于第2掌骨底。',
    functions: ['屈曲腕关节。', '与桡侧腕伸肌协同使腕向拇指侧偏（桡偏）。'],
    notes: '腕弯举的主要目标之一；腕掌侧靠近拇指侧的肌腱在握拳屈腕时可见。',
  },
  {
    id: 'flexor-carpi-ulnaris', zh: '尺侧腕屈肌', en: 'Flexor Carpi Ulnaris', alias: '', region: 'R07', group: '前臂前群屈肌', layer: '浅层', match: ['尺侧腕屈肌'],
    position: '起自肱骨内上髁与尺骨后面，止于豌豆骨，位于前臂内侧浅层。',
    functions: ['屈曲腕关节并使腕向小指侧偏（尺偏）。', '在握持与挥拍动作中稳定腕部。'],
    notes: '其起点与旋前圆肌等共同附着于肱骨内上髁。反复屈腕用力后，肘内侧区域不适常被一并讨论。',
  },
  {
    id: 'flexor-digitorum-superficialis', zh: '指浅屈肌', en: 'Flexor Digitorum Superficialis', alias: '', region: 'R07', group: '前臂前群屈肌', layer: '中层', match: ['指浅屈肌'],
    position: '位于前臂前群中层，起自肱骨内上髁与桡骨前缘，肌腱经腕管止于第2–5指中节指骨。',
    functions: ['屈曲第2–5指的近侧指间关节。', '协助屈腕，是抓握动作的主要肌群之一。'],
    notes: '握力训练、攀岩、提重物时会大量参与。手部过度使用时前臂内侧可能有紧绷感。',
  },
  {
    id: 'extensor-carpi-radialis-longus', zh: '桡侧腕长伸肌', en: 'Extensor Carpi Radialis Longus', alias: '', region: 'R07', group: '前臂后群伸肌', layer: '浅层', match: ['桡侧腕长伸肌'],
    position: '起自肱骨外上髁上方，沿前臂桡侧下行，止于第2掌骨底背侧。',
    functions: ['伸展腕关节，并使腕向拇指侧偏。', '在抓握时稳定腕关节，防止腕过度屈曲。'],
    notes: '与桡侧腕短伸肌等共同起自肱骨外上髁附近。长时间用鼠标、反复腕背伸后，肘外侧区域不适常被提及。',
  },
  {
    id: 'extensor-digitorum', zh: '指伸肌', en: 'Extensor Digitorum', alias: '', region: 'R07', group: '前臂后群伸肌', layer: '浅层', match: ['指伸肌'],
    position: '位于前臂后群浅层，起自肱骨外上髁，肌腱止于第2–5指。',
    functions: ['伸展第2–5指。', '协助伸展腕关节，在松开握拳时参与。'],
    notes: '长时间打字、弹琴后前臂背侧胀感常被提及；前臂后群在腕背伸位拉伸时更易有牵拉感。',
  },
  {
    id: 'supinator', zh: '旋后肌', en: 'Supinator', alias: '', region: 'R07', group: '前臂后群深层', layer: '深层', match: ['旋后肌'],
    position: '位于前臂后群深层，环绕桡骨近端，起自肱骨外上髁与尺骨，止于桡骨上部。',
    functions: ['使前臂旋后（掌心转向上）。', '在缓慢、无阻力的旋后动作中起主要作用。'],
    notes: '快速或抗阻旋后时，肱二头肌会接手成为主力，旋后肌更多承担精细控制。',
  },
  {
    id: 'flexor-pollicis-longus', zh: '拇长屈肌', en: 'Flexor Pollicis Longus', alias: '', region: 'R07', group: '前臂前群屈肌', layer: '深层', match: ['拇长屈肌', '姆长屈肌'],
    position: '位于前臂前群深层，起自桡骨前面与骨间膜，肌腱经腕管止于拇指远节指骨底。',
    functions: ['屈曲拇指指间关节。', '协助屈曲腕关节，参与捏持与抓取。'],
    notes: '拇指反复捏握（长时间玩手机、使用工具）后，拇指掌侧深层疲劳常被提及。',
  },
  {
    id: 'abductor-pollicis-brevis', zh: '拇短展肌', en: 'Abductor Pollicis Brevis', alias: '', region: 'R07', group: '手部鱼际肌群', layer: '浅层', match: ['拇短展肌'],
    position: '位于手掌拇指侧鱼际浅层，起自屈肌支持带与舟骨，止于拇指近节指骨底。',
    functions: ['使拇指外展（离开手掌平面）。', '参与拇指对掌与捏持动作的起始稳定。'],
    notes: '长时间拇指滑动屏幕、抓握手机时，鱼际肌持续做功。腕掌侧及拇指、食指麻胀感需要专业评估，不宜自行判断。',
  },

  // ------------------------------------------------------------ R08 髋与臀
  {
    id: 'gluteus-maximus', zh: '臀大肌', en: 'Gluteus Maximus', alias: '臀肌', region: 'R08', group: '臀部浅层肌群', layer: '浅层', match: ['臀大肌'],
    position: '位于骨盆后外侧、臀部最浅层，起自髂骨翼外面与骶尾骨背面，止于髂胫束和股骨臀肌粗隆。',
    functions: ['使髋关节后伸并旋外，是人体最强大的伸髋肌。', '从坐位站起、上楼梯、爬坡与冲刺时大量发力。', '通过髂胫束协助稳定伸展的膝关节。'],
    notes: '久坐时髋前侧长期处于屈曲位，臀大肌容易「找不到发力感」。臀桥、臀推与硬拉是常见的激活方式。',
  },
  {
    id: 'gluteus-medius', zh: '臀中肌', en: 'Gluteus Medius', alias: '', region: 'R08', group: '臀外侧肌群', layer: '中层', match: ['臀中肌'],
    position: '位于臀大肌深面、髂骨翼外上方，止于股骨大转子。',
    functions: ['使髋关节外展，是髋外展的主要力量。', '前部纤维协助髋内旋，后部纤维协助外旋。', '单腿站立或行走支撑期稳定骨盆，防止对侧骨盆下沉。'],
    notes: '臀中肌力量不足时，下蹲或落地可能出现膝内扣；单腿站立时骨盆侧倾也常与其耐力相关。',
  },
  {
    id: 'gluteus-minimus', zh: '臀小肌', en: 'Gluteus Minimus', alias: '', region: 'R08', group: '臀外侧肌群', layer: '深层', match: ['臀小肌'],
    position: '位于臀中肌深面，起自髂骨翼外面，止于股骨大转子前缘。',
    functions: ['协助髋外展与内旋。', '与臀中肌协同稳定股骨头在髋臼内的位置。'],
    notes: '臀小肌位置较深，通常与臀中肌作为「髋外展稳定肌群」一并讨论。',
  },
  {
    id: 'iliopsoas', zh: '髂腰肌', en: 'Iliopsoas', alias: '腰大肌与髂肌', region: 'R08', group: '髋前深层肌群', layer: '深层', match: ['腰大肌', '髂肌'],
    position: '由腰大肌和髂肌组成，分别起自腰椎侧面与髂窝，经腹股沟韧带深面止于股骨小转子。',
    functions: ['使髋关节屈曲，是最主要的屈髋肌。', '下肢固定时协助躯干前屈与维持腰椎生理前凸。'],
    notes: '久坐时髂腰肌长期缩短，站立时可能出现骨盆前倾与腰部紧绷感。弓步髋前侧拉伸较易感受到它。',
  },
  {
    id: 'piriformis', zh: '梨状肌', en: 'Piriformis', alias: '', region: 'R08', group: '臀深层外旋肌群', layer: '深层', match: ['梨状肌'],
    position: '起自骶骨前面，穿过坐骨大孔止于股骨大转子，位于臀大肌深面。',
    functions: ['使髋关节旋外，并在髋屈曲位协助外展。', '协助稳定股骨头与髋关节后方。'],
    notes: '臀部深层酸胀常被提及与梨状肌有关，但该区域的不适也可能来自腰椎等其他来源，需要专业人员评估区分。',
  },
  {
    id: 'tensor-fasciae-latae', zh: '阔筋膜张肌', en: 'Tensor Fasciae Latae', alias: '', region: 'R08', group: '髋外侧肌群', layer: '浅层', match: ['阔筋膜张肌'],
    position: '位于髋前外侧，起自髂前上棘，向下移行为髂胫束，止于胫骨外侧髁。',
    functions: ['使髋关节屈曲、内旋，并协助外展。', '通过髂胫束稳定髋关节与膝关节外侧。'],
    notes: '髋外侧紧张或长跑后大腿外侧紧绷时，阔筋膜张肌与髂胫束常被一并讨论。',
  },

  // ------------------------------------------------------------ R09 大腿
  {
    id: 'quadriceps', zh: '股四头肌', en: 'Quadriceps Femoris', alias: '股直肌、股外侧肌、股内侧肌、股中间肌', region: 'R09', group: '大腿前群', layer: '浅层', match: ['股直肌', '股外侧肌', '股内侧肌', '股中间肌'],
    position: '占据大腿前侧的强大肌群，由股直肌、股外侧肌、股内侧肌和股中间肌组成，共同经股四头肌腱、髌骨与髌韧带止于胫骨粗隆。',
    functions: ['伸展膝关节，是下蹲、上下楼、坐站转换与蹬腿的主要发力肌。', '股直肌跨越髋关节，同时协助屈髋。', '股内侧肌与股外侧肌协同稳定髌骨在股骨滑车内的轨迹。'],
    notes: '膝前区域不适常与股四头肌负荷、髌骨轨迹及髋部力量一并讨论，而不只是「膝盖本身」的问题。',
  },
  {
    id: 'biceps-femoris', zh: '股二头肌', en: 'Biceps Femoris', alias: '腘绳肌外侧', region: 'R09', group: '大腿后群（腘绳肌）', layer: '浅层', match: ['股二头肌'],
    position: '位于大腿后外侧，长头起自坐骨结节，短头起自股骨粗线，共同止于腓骨头。',
    functions: ['屈曲膝关节。', '长头使髋关节后伸，并在屈膝位使小腿旋外。'],
    notes: '冲刺、突然加速或踢腿时，大腿后侧拉伤样不适常发生于股二头肌长头。',
  },
  {
    id: 'semitendinosus', zh: '半腱肌', en: 'Semitendinosus', alias: '腘绳肌内侧', region: 'R09', group: '大腿后群（腘绳肌）', layer: '浅层', match: ['半腱肌'],
    position: '位于大腿后内侧，起自坐骨结节，止于胫骨上端内侧（鹅足）。',
    functions: ['使髋关节后伸并屈曲膝关节。', '在屈膝位使小腿旋内，协助稳定膝关节内侧。'],
    notes: '搬重物屈髋时与臀大肌协同伸髋；坐位体前屈时大腿后侧紧绷感常来自整个腘绳肌群。',
  },
  {
    id: 'semimembranosus', zh: '半膜肌', en: 'Semimembranosus', alias: '', region: 'R09', group: '大腿后群（腘绳肌）', layer: '浅层', match: ['半膜肌'],
    position: '位于半腱肌深面，起自坐骨结节，止于胫骨内侧髁后面。',
    functions: ['伸髋并屈膝，使小腿旋内。', '协助稳定膝关节后内侧。'],
    notes: '与半腱肌、股二头肌长头共同构成腘绳肌群，起点相同、分工略有差异。',
  },
  {
    id: 'adductor-magnus', zh: '大收肌', en: 'Adductor Magnus', alias: '', region: 'R09', group: '大腿内侧群', layer: '深层', match: ['大收肌'],
    position: '位于大腿内侧深层，起自坐骨与耻骨下支，止于股骨粗线与收肌结节。',
    functions: ['使髋关节内收，是内收肌群中力量最大的一块。', '后部纤维协助伸髋，前部纤维协助屈髋。'],
    notes: '急停、变向、踢球时内收肌群承受较大负荷，大腿内侧靠近腹股沟处拉伤样不适常被提及。',
  },
  {
    id: 'adductor-longus', zh: '长收肌', en: 'Adductor Longus', alias: '', region: 'R09', group: '大腿内侧群', layer: '浅层', match: ['长收肌'],
    position: '位于大腿内侧浅层，起自耻骨体前面，止于股骨粗线内侧。',
    functions: ['使髋关节内收并协助屈曲。', '在双腿夹紧、变向与踢球时参与。'],
    notes: '腹股沟内侧不适常被讨论与长收肌有关，但也需要与腹股沟其他来源区分。',
  },
  {
    id: 'sartorius', zh: '缝匠肌', en: 'Sartorius', alias: '', region: 'R09', group: '大腿前群', layer: '浅层', match: ['缝匠肌'],
    position: '人体最长的肌肉，起自髂前上棘，斜跨大腿前侧止于胫骨上端内侧（鹅足）。',
    functions: ['同时屈髋、外展并旋外髋关节。', '屈曲膝关节并使小腿内旋（盘腿坐姿的典型组合）。'],
    notes: '鹅足区域（膝内侧偏下）的不适有时会一并讨论缝匠肌、股薄肌与半腱肌的共同附着点。',
  },
  {
    id: 'gracilis', zh: '股薄肌', en: 'Gracilis', alias: '', region: 'R09', group: '大腿内侧群', layer: '浅层', match: ['股薄肌'],
    position: '位于大腿最内侧的细长肌，起自耻骨下支，止于胫骨上端内侧。',
    functions: ['使髋关节内收。', '屈曲膝关节并在屈膝位使小腿旋内。'],
    notes: '与缝匠肌、半腱肌共同止于鹅足，是髋内收与膝内侧稳定的协同肌。',
  },

  // ------------------------------------------------------------ R10 小腿
  {
    id: 'gastrocnemius', zh: '腓肠肌', en: 'Gastrocnemius', alias: '小腿肚', region: 'R10', group: '小腿后群浅层', layer: '浅层', match: ['腓肠肌'],
    position: '位于小腿后侧浅层，分内侧头与外侧头，起自股骨内、外侧髁后方，向下与比目鱼肌汇合成跟腱。',
    functions: ['屈曲膝关节，并跖屈踝关节（踮脚、蹬地）。', '在跑跳、急停与上下楼梯时提供爆发性推进力。'],
    notes: '夜间或运动中的小腿抽筋样不适常与腓肠肌疲劳有关；跟腱区域不适时它也被一并讨论。',
  },
  {
    id: 'soleus', zh: '比目鱼肌', en: 'Soleus', alias: '', region: 'R10', group: '小腿后群深层', layer: '深层', match: ['比目鱼肌'],
    position: '位于腓肠肌深面，起自腓骨头与胫骨后面上部，向下汇入跟腱。',
    functions: ['跖屈踝关节，是维持站立与行走的耐力型肌。', '抵抗踝背屈，防止身体向前倾倒；也协助静脉回流。'],
    notes: '膝关节屈曲时腓肠肌被缩短，跖屈更多由比目鱼肌承担，因此坐姿提踵更容易强调它。',
  },
  {
    id: 'tibialis-anterior', zh: '胫骨前肌', en: 'Tibialis Anterior', alias: '', region: 'R10', group: '小腿前群', layer: '浅层', match: ['胫骨前肌'],
    position: '位于小腿前外侧，紧贴胫骨外侧面，起自胫骨外侧面，止于内侧楔骨与第1跖骨底。',
    functions: ['使踝关节背屈（抬起足尖），并使足内翻。', '行走摆动期抬起足尖，脚跟着地时离心控制足掌下落。'],
    notes: '长距离下坡、快走或穿硬底鞋后小腿前侧酸胀常被提及。',
  },
  {
    id: 'tibialis-posterior', zh: '胫骨后肌', en: 'Tibialis Posterior', alias: '', region: 'R10', group: '小腿后群深层', layer: '深层', match: ['胫骨后肌'],
    position: '位于小腿后群深层，起自胫腓骨后面与骨间膜，肌腱经内踝后下方止于足舟骨等。',
    functions: ['使踝关节跖屈并使足内翻。', '维持足内侧纵弓，是足弓动态稳定的重要肌肉。'],
    notes: '内踝后方至足内侧不适常被提及与胫骨后肌有关，需要专业评估以区分其他来源。',
  },
  {
    id: 'fibularis-longus', zh: '腓骨长肌', en: 'Fibularis Longus', alias: '腓骨肌', region: 'R10', group: '小腿外侧群', layer: '浅层', match: ['腓骨长肌'],
    position: '位于小腿外侧，起自腓骨头与腓骨上部，肌腱绕过外踝后方止于第1跖骨底与内侧楔骨。',
    functions: ['使足外翻并协助跖屈。', '从足底斜行支撑足横弓，稳定步态。'],
    notes: '踝外侧反复扭伤后，腓骨肌群的耐力与反应常被提及需要关注。',
  },
  {
    id: 'fibularis-brevis', zh: '腓骨短肌', en: 'Fibularis Brevis', alias: '', region: 'R10', group: '小腿外侧群', layer: '深层', match: ['腓骨短肌'],
    position: '位于腓骨长肌深面，止于第5跖骨粗隆。',
    functions: ['使足外翻并协助跖屈。', '在踝关节外侧稳定中参与抵抗内翻。'],
    notes: '踝内翻扭伤时，第5跖骨基底部可能因腓骨短肌牵拉而出现疼痛，需要与骨折等情况区分。',
  },

  // ------------------------------------------------------------ R11 足部
  {
    id: 'flexor-digitorum-brevis', zh: '趾短屈肌', en: 'Flexor Digitorum Brevis', alias: '', region: 'R11', group: '足底浅层肌群', layer: '浅层', match: ['=趾短屈肌'],
    position: '位于足底内侧浅层，起自跟骨结节，止于第2–5趾中节指骨。',
    functions: ['屈曲第2–5趾，帮助脚趾抓地。', '与足底腱膜共同维持足纵弓。'],
    notes: '足底筋膜样不适常与足底内在肌力量不足、负荷突然增加一并讨论。',
  },
  {
    id: 'quadratus-plantae', zh: '足底方肌', en: 'Quadratus Plantae', alias: '', region: 'R11', group: '足底深层肌群', layer: '深层', match: ['足底方肌'],
    position: '位于足底深层，起自跟骨下面，止于趾长屈肌腱的外侧缘。',
    functions: ['协助趾长屈肌屈曲第2–5趾。', '把趾长屈肌的拉力方向拉回足长轴，使屈趾更稳定。'],
    notes: '行走与站立时默默参与足底稳定，通常与足底其他内在肌一并训练。',
  },
  {
    id: 'abductor-hallucis', zh: '拇展肌', en: 'Abductor Hallucis', alias: '', region: 'R11', group: '足底内侧肌群', layer: '浅层', match: ['拇展肌', '姆展肌'],
    position: '位于足底内侧缘浅层，起自跟骨结节，止于拇趾近节指骨底。',
    functions: ['使拇趾外展，帮助拇趾稳定。', '协助维持足内侧纵弓。'],
    notes: '足底内侧足弓处的酸胀常与拇展肌、足底筋膜一并被讨论。',
  },
  {
    id: 'abductor-digiti-minimi', zh: '小趾展肌', en: 'Abductor Digiti Minimi', alias: '', region: 'R11', group: '足底外侧肌群', layer: '浅层', match: ['小趾展肌'],
    position: '位于足底外侧缘浅层，起自跟骨，止于小趾近节指骨底。',
    functions: ['使小趾外展。', '协助维持足外侧纵弓与足底外侧稳定。'],
    notes: '足底外侧缘、靠近足跟处的不适常与足底外侧肌群及足底筋膜一并讨论。',
  },
  {
    id: 'flexor-hallucis-brevis', zh: '拇短屈肌', en: 'Flexor Hallucis Brevis', alias: '', region: 'R11', group: '足底深层肌群', layer: '深层', match: ['拇短屈肌'],
    position: '位于足底第1跖骨下方，起自骰骨与楔骨，止于拇趾近节指骨底。',
    functions: ['屈曲拇趾跖趾关节。', '在步态推进期稳定拇趾跖骨头。'],
    notes: '跑步或长时间行走后前足内侧、拇趾根部酸胀常被提及。',
  },
  {
    id: 'flexor-digiti-minimi-brevis', zh: '小趾短屈肌', en: 'Flexor Digiti Minimi Brevis', alias: '', region: 'R11', group: '足底外侧肌群', layer: '浅层', match: ['=足小趾短屈肌'],
    position: '位于足底外侧，起自第5跖骨底，止于小趾近节指骨底。',
    functions: ['屈曲小趾跖趾关节。', '协助维持足外侧纵弓。'],
    notes: '经常穿窄鞋或前足外侧受压时，小趾周围的不适感可能与此区域肌群有关。',
  },
];

export const MUSCLE_MAP = Object.fromEntries(MUSCLES.map((m) => [m.id, m]));

export function musclesOfRegion(rid) {
  return MUSCLES.filter((m) => m.region === rid);
}
