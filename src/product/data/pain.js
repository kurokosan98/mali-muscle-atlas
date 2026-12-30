// 疼痛点位 → 候选肌肉 / 常见问题 映射（PRD 9.2 / 9.3）。
// 全部为候选式表述，关联强度只用「常见 / 较常见 / 少见」三级，不使用任何数字概率。
// x / y 为点位在模型截图（public/img/body-*.webp，720×1400）上的百分比坐标（0–100）；side 表示该点位在正面或背面呈现。
export const PAIN_POINTS = [
  {
    id: 'P01', name: '颈后', region: 'R01', side: 'back', x: 50.0, y: 15.6,
    desc: '后脑勺下方、脖子后侧正中到两侧的区域，久坐低头后容易发紧。',
    muscles: [
      { id: 'trapezius', strength: '常见', why: '斜方肌上部从这里延伸到肩部，长时间低头时持续收紧。' },
      { id: 'semispinalis-capitis', strength: '常见', why: '头半棘肌位于颈后深层，负责把头向后稳住，久坐时容易疲劳。' },
      { id: 'splenius-capitis', strength: '常见', why: '头夹肌连接颈后与耳后，转头或仰头时反复使用。' },
      { id: 'levator-scapulae', strength: '较常见', why: '肩胛提肌起自上位颈椎，颈后偏侧的不适常与它有关。' },
      { id: 'splenius-cervicis', strength: '较常见', why: '颈夹肌在颈后深层协助后伸与同侧旋转。' },
      { id: 'sternocleidomastoid', strength: '少见', why: '胸锁乳突肌位于颈侧，部分人紧张时牵涉到颈后。' },
    ],
    issues: [
      { id: 'neck-shoulder-tension', strength: '常见', why: '颈后是颈肩肌筋膜紧张样不适最常被描述的位置。' },
    ],
  },
  {
    id: 'P02', name: '颈侧', region: 'R01', side: 'front', x: 43.5, y: 16.2,
    desc: '耳朵下方到锁骨上方的脖子侧面，转头时会有明显牵拉。',
    muscles: [
      { id: 'sternocleidomastoid', strength: '常见', why: '胸锁乳突肌斜穿颈侧，是转头动作最直接相关的浅层肌。' },
      { id: 'levator-scapulae', strength: '常见', why: '肩胛提肌上段位于颈侧深面，常与颈肩交界处紧绷一同出现。' },
      { id: 'splenius-cervicis', strength: '较常见', why: '颈夹肌在颈后偏侧，同侧转头时参与。' },
      { id: 'trapezius', strength: '较常见', why: '斜方肌上部覆盖颈侧后方，耸肩时明显参与。' },
    ],
    issues: [
      { id: 'neck-shoulder-tension', strength: '常见', why: '长时间头前伸、耸肩时颈侧肌群常持续紧张。' },
    ],
  },
  {
    id: 'P03', name: '肩前侧', region: 'R02', side: 'front', x: 34.5, y: 22.0,
    desc: '锁骨下方、肩关节前方靠近胸口的区域，推举、穿衣或背手时可能觉得不适。',
    muscles: [
      { id: 'deltoid', strength: '常见', why: '三角肌前束覆盖肩关节前方，推类动作中大量参与。' },
      { id: 'pectoralis-major', strength: '常见', why: '胸大肌止于肱骨上端，肩前侧与胸肌外侧相连。' },
      { id: 'subscapularis', strength: '较常见', why: '肩胛下肌位于肩胛骨前面，负责肩内旋与前方稳定。' },
      { id: 'biceps-brachii', strength: '较常见', why: '肱二头肌长头肌腱经过肩前方，提重物或弯举后可能不适。' },
      { id: 'pectoralis-minor', strength: '少见', why: '胸小肌止于喙突，圆肩时紧张可能影响肩前区域。' },
    ],
    issues: [
      { id: 'rotator-cuff-related', strength: '常见', why: '肩袖相关不适常出现在肩前外侧，尤其在上举或推举时。' },
      { id: 'chest-wall-muscular', strength: '较常见', why: '胸大肌拉伤样不适或推类训练后疲劳常涉及肩前与胸壁交界。' },
    ],
  },
  {
    id: 'P04', name: '肩外侧', region: 'R02', side: 'front', x: 27.2, y: 21.9,
    desc: '肩关节侧面、上臂外侧上方，手臂抬到一定角度时可能不舒服。',
    muscles: [
      { id: 'deltoid', strength: '常见', why: '三角肌中束是肩外侧最表浅的肌肉，负责把手臂向侧面抬起。' },
      { id: 'supraspinatus', strength: '常见', why: '冈上肌腱从肩峰下方穿过，外展到一定角度时空间变窄。' },
      { id: 'infraspinatus', strength: '较常见', why: '冈下肌位于肩后外侧，负责肩旋外与稳定。' },
      { id: 'teres-minor', strength: '少见', why: '小圆肌在肩后下方，部分人外旋时感觉肩外侧深部不适。' },
    ],
    issues: [
      { id: 'rotator-cuff-related', strength: '常见', why: '肩外侧是肩袖相关不适最常被提及的位置之一。' },
    ],
  },
  {
    id: 'P05', name: '肩后侧', region: 'R02', side: 'back', x: 29.4, y: 22.0,
    desc: '肩胛骨外上方、肩关节后方的区域，向后伸手、梳头或侧卧时可能不适。',
    muscles: [
      { id: 'infraspinatus', strength: '常见', why: '冈下肌位于肩胛骨冈下窝，负责肩旋外。' },
      { id: 'deltoid', strength: '常见', why: '三角肌后束覆盖肩关节后方，后伸与水平外展时参与。' },
      { id: 'teres-minor', strength: '较常见', why: '小圆肌位于冈下肌下方，协同肩旋外与后方稳定。' },
      { id: 'rhomboids', strength: '较常见', why: '菱形肌连接肩胛骨内侧缘，肩后侧深层酸胀常被提及。' },
      { id: 'trapezius', strength: '较常见', why: '斜方肌中上部覆盖肩胛区域，姿势性紧张时参与。' },
      { id: 'supraspinatus', strength: '少见', why: '冈上肌位于肩胛冈上方，肩后上方深部不适时可被提及。' },
    ],
    issues: [
      { id: 'rotator-cuff-related', strength: '常见', why: '冈下肌、小圆肌等肩袖后群与肩后侧不适关系密切。' },
      { id: 'neck-shoulder-tension', strength: '较常见', why: '肩胛区域是颈肩紧张样不适常牵涉的范围。' },
    ],
  },
  {
    id: 'P06', name: '上背', region: 'R04', side: 'back', x: 44.8, y: 24.8,
    desc: '两侧肩胛骨之间、脊柱上段周围的区域，久坐后容易觉得酸紧。',
    muscles: [
      { id: 'trapezius', strength: '常见', why: '斜方肌中部位于肩胛骨之间，负责肩胛骨后缩。' },
      { id: 'rhomboids', strength: '常见', why: '菱形肌连着肩胛骨内侧缘与脊柱，是上背酸紧常被提及的肌肉。' },
      { id: 'levator-scapulae', strength: '较常见', why: '肩胛提肌止于肩胛骨上角，靠近上背内侧。' },
      { id: 'erector-spinae', strength: '较常见', why: '竖脊肌胸段沿脊柱两侧上行，维持躯干直立。' },
      { id: 'serratus-posterior-superior', strength: '少见', why: '上后锯肌位于上背深层，参与提肋与呼吸。' },
    ],
    issues: [
      { id: 'neck-shoulder-tension', strength: '常见', why: '久坐伏案时上背与颈肩常一同出现紧张样不适。' },
      { id: 'rotator-cuff-related', strength: '少见', why: '肩胛骨周围肌群控制不佳时，肩部不适也可能牵涉上背。' },
    ],
  },
  {
    id: 'P07', name: '下背（腰部）', region: 'R04', side: 'back', x: 44.6, y: 38.6,
    desc: '两侧肋骨下方到骨盆上缘之间的腰背区域，弯腰、久坐或久站后容易酸胀。',
    muscles: [
      { id: 'erector-spinae', strength: '常见', why: '竖脊肌腰段沿脊柱两侧，是维持弯腰与直立的主力。' },
      { id: 'quadratus-lumborum', strength: '常见', why: '腰方肌位于腰部深层，连接骨盆与第12肋，侧弯或久坐时容易紧张。' },
      { id: 'latissimus-dorsi', strength: '较常见', why: '背阔肌起点覆盖下位胸椎与腰背筋膜，上举或划船后可能紧绷。' },
      { id: 'gluteus-maximus', strength: '较常见', why: '臀大肌通过胸腰筋膜与下背相连，久坐后臀肌发力不足时下背容易代偿。' },
      { id: 'transversus-abdominis', strength: '较常见', why: '腹横肌是深层核心稳定肌，耐力不足时腰椎周围负荷增加。' },
      { id: 'iliopsoas', strength: '少见', why: '髂腰肌起自腰椎侧面，久坐紧张时可能牵涉到下背。' },
    ],
    issues: [
      { id: 'low-back-strain-like', strength: '常见', why: '腰背肌疲劳样不适最常被描述在下背区域。' },
      { id: 'piriformis-gluteal-related', strength: '少见', why: '臀部深层不适有时会与下背紧邻出现，但两者需区分。' },
    ],
  },
  {
    id: 'P08', name: '胸前区', region: 'R03', side: 'front', x: 41.5, y: 26.2,
    desc: '胸廓前方的胸肌区域，扩胸、深呼吸或推类动作后可能觉得牵拉或酸胀。',
    muscles: [
      { id: 'pectoralis-major', strength: '常见', why: '胸大肌覆盖胸前壁，推类动作与扩胸时直接参与。' },
      { id: 'pectoralis-minor', strength: '较常见', why: '胸小肌位于胸大肌深面，圆肩时容易紧张。' },
      { id: 'serratus-anterior', strength: '较常见', why: '前锯肌贴附在胸廓侧面，推墙或剧烈咳嗽后可感到胸侧不适。' },
      { id: 'rectus-abdominis', strength: '少见', why: '腹直肌上端附着于肋软骨与剑突，少数人拉伸时感到胸廓下缘牵拉。' },
    ],
    issues: [
      { id: 'chest-wall-muscular', strength: '常见', why: '胸壁肌肉疲劳样不适常与近期推类训练或剧烈咳嗽有关。' },
    ],
  },
  {
    id: 'P09', name: '上臂前侧', region: 'R06', side: 'front', x: 31.3, y: 30.5,
    desc: '肩膀下方到肘窝之间的手臂前侧，提重物或弯举后容易发酸、发紧。',
    muscles: [
      { id: 'biceps-brachii', strength: '常见', why: '肱二头肌位于上臂前侧，屈肘与旋后时直接发力。' },
      { id: 'brachialis', strength: '常见', why: '肱肌位于肱二头肌深面，任何握位的屈肘都参与。' },
      { id: 'deltoid', strength: '较常见', why: '三角肌前束与上臂前侧相连，推举或前平举后可能紧绷。' },
      { id: 'coracobrachialis', strength: '少见', why: '喙肱肌位于上臂内侧深部，肩前屈内收时参与。' },
    ],
    issues: [
      { id: 'rotator-cuff-related', strength: '少见', why: '肩前侧肌腱负荷有时会牵涉到上臂前侧，需要专业区分。' },
    ],
  },
  {
    id: 'P10', name: '肘外侧', region: 'R07', side: 'front', x: 26.4, y: 37.0,
    desc: '肘关节外侧骨突周围，拧毛巾、提壶或握鼠标时可能酸痛。',
    muscles: [
      { id: 'extensor-carpi-radialis-longus', strength: '常见', why: '桡侧腕长伸肌起自肘外侧附近，伸腕时收缩。' },
      { id: 'extensor-digitorum', strength: '常见', why: '指伸肌与前臂伸肌群共同起于肘外侧，反复伸指伸腕时参与。' },
      { id: 'brachioradialis', strength: '常见', why: '肱桡肌沿前臂桡侧走行，肘部外侧紧邻其起点。' },
      { id: 'supinator', strength: '较常见', why: '旋后肌位于肘外侧深部，反复旋转前臂时参与。' },
    ],
    issues: [
      { id: 'tennis-elbow-like', strength: '常见', why: '肘外侧是伸肌总腱负荷相关不适最常被描述的位置。' },
    ],
  },
  {
    id: 'P11', name: '肘内侧', region: 'R07', side: 'front', x: 32.6, y: 37.6,
    desc: '肘关节内侧骨突周围，屈腕、提重物或挥拍后可能酸胀。',
    muscles: [
      { id: 'flexor-carpi-ulnaris', strength: '常见', why: '尺侧腕屈肌起自肱骨内上髁，屈腕与尺偏时参与。' },
      { id: 'pronator-teres', strength: '常见', why: '旋前圆肌起自内上髁，前臂旋前时发力。' },
      { id: 'flexor-carpi-radialis', strength: '较常见', why: '桡侧腕屈肌与上述肌肉共同起于肘内侧，屈腕时收缩。' },
      { id: 'biceps-brachii', strength: '较常见', why: '肱二头肌腱止于桡骨粗隆，靠近肘窝内侧，提重物后可能不适。' },
    ],
    issues: [
      { id: 'medial-elbow-like', strength: '常见', why: '肘内侧是前臂屈肌总腱负荷相关不适最常被描述的位置。' },
      { id: 'wrist-tendon-overload', strength: '少见', why: '腕部反复用力时，肘内侧肌群可能因代偿而疲劳。' },
    ],
  },
  {
    id: 'P12', name: '腕与手掌侧', region: 'R07', side: 'front', x: 23.0, y: 47.6,
    desc: '手腕掌侧到手掌拇指一侧的区域，长时间打字、玩手机或抓握后容易酸胀。',
    muscles: [
      { id: 'flexor-carpi-radialis', strength: '常见', why: '桡侧腕屈肌腱经过腕掌侧，屈腕时参与。' },
      { id: 'flexor-carpi-ulnaris', strength: '常见', why: '尺侧腕屈肌止于豌豆骨，位于腕掌侧小指侧。' },
      { id: 'flexor-digitorum-superficialis', strength: '常见', why: '指浅屈肌肌腱经腕部进入手掌，抓握时持续工作。' },
      { id: 'abductor-pollicis-brevis', strength: '较常见', why: '拇短展肌位于鱼际，长时间握手机或点屏幕时容易疲劳。' },
      { id: 'flexor-pollicis-longus', strength: '较常见', why: '拇长屈肌负责拇指末节屈曲，反复捏握时参与。' },
      { id: 'pronator-teres', strength: '少见', why: '旋前圆肌疲劳时，部分人会感到前臂至腕掌侧的牵涉感。' },
    ],
    issues: [
      { id: 'wrist-tendon-overload', strength: '常见', why: '腕掌侧是腕部肌腱负荷相关不适最常被描述的位置。' },
      { id: 'tennis-elbow-like', strength: '少见', why: '前臂伸肌负荷有时会向前臂与腕部牵涉。' },
    ],
  },
  {
    id: 'P13', name: '髋前侧', region: 'R08', side: 'front', x: 42.4, y: 46.3,
    desc: '腹股沟外侧、髋关节前方的区域，久坐后站起或抬腿时可能发紧。',
    muscles: [
      { id: 'iliopsoas', strength: '常见', why: '髂腰肌是最主要的屈髋肌，久坐后容易短缩，髋前侧发紧常与它有关。' },
      { id: 'quadriceps', strength: '常见', why: '股直肌跨越髋关节，既屈髋又伸膝，弓步拉伸时能感到髋前牵拉。' },
      { id: 'tensor-fasciae-latae', strength: '较常见', why: '阔筋膜张肌位于髋前外侧，屈髋并内旋髋关节。' },
      { id: 'sartorius', strength: '较常见', why: '缝匠肌起自髂前上棘，斜跨大腿前侧。' },
      { id: 'adductor-longus', strength: '较常见', why: '长收肌起自耻骨，靠近髋前内侧与腹股沟区域。' },
    ],
    issues: [
      { id: 'iliotibial-band-related', strength: '较常见', why: '髋外侧与大腿外侧紧张时常牵涉髋前外侧区域。' },
      { id: 'low-back-strain-like', strength: '较常见', why: '髋前肌群紧张时骨盆位置改变，可能伴随腰部紧绷。' },
    ],
  },
  {
    id: 'P14', name: '臀部', region: 'R08', side: 'back', x: 42.8, y: 46.8,
    desc: '臀部后方及深部区域，久坐、上楼或跑步后可能酸胀。',
    muscles: [
      { id: 'gluteus-maximus', strength: '常见', why: '臀大肌是臀部最表浅、体积最大的肌肉，负责伸髋。' },
      { id: 'gluteus-medius', strength: '常见', why: '臀中肌位于臀部外侧，单腿支撑与侧向稳定中持续参与。' },
      { id: 'piriformis', strength: '常见', why: '梨状肌位于臀部深层，久坐时受压，是臀深部不适常被提及的肌肉。' },
      { id: 'gluteus-minimus', strength: '较常见', why: '臀小肌位于臀中肌深面，协助髋外展与稳定。' },
      { id: 'erector-spinae', strength: '较常见', why: '竖脊肌下端附着于骶骨与髂嵴，可牵涉臀上区域。' },
      { id: 'biceps-femoris', strength: '较常见', why: '股二头肌长头起自坐骨结节，靠近臀部下方。' },
    ],
    issues: [
      { id: 'piriformis-gluteal-related', strength: '常见', why: '臀部深层酸胀常被一并讨论为梨状肌相关不适。' },
      { id: 'low-back-strain-like', strength: '常见', why: '臀肌与腰部在功能上紧密相连，久坐后常同时出现不适。' },
    ],
  },
  {
    id: 'P15', name: '大腿前侧', region: 'R09', side: 'front', x: 43.2, y: 57.2,
    desc: '大腿前面的区域，下蹲、上下楼或跑步后容易酸胀。',
    muscles: [
      { id: 'quadriceps', strength: '常见', why: '股四头肌占据大腿前侧，负责伸膝与部分屈髋。' },
      { id: 'sartorius', strength: '较常见', why: '缝匠肌斜跨大腿前侧，髋膝同时屈曲时参与。' },
      { id: 'iliopsoas', strength: '较常见', why: '髂腰肌止于股骨上端内侧，屈髋时参与并可能牵涉大腿前上方。' },
      { id: 'tensor-fasciae-latae', strength: '较常见', why: '阔筋膜张肌位于大腿前外侧上段，屈髋时参与。' },
      { id: 'adductor-longus', strength: '少见', why: '长收肌位于大腿内侧，起点靠近腹股沟，内收时参与。' },
    ],
    issues: [
      { id: 'patellofemoral-related', strength: '较常见', why: '股四头肌力量与膝前负荷相关，训练后大腿前侧与膝前常一并被提及。' },
      { id: 'iliotibial-band-related', strength: '少见', why: '大腿外侧紧张有时会扩散到前外侧区域。' },
    ],
  },
  {
    id: 'P16', name: '大腿后侧', region: 'R09', side: 'back', x: 43.2, y: 57.4,
    desc: '大腿后面的区域，跑步、弯腰前屈或久坐后可能紧绷或酸痛。',
    muscles: [
      { id: 'biceps-femoris', strength: '常见', why: '股二头肌位于大腿后外侧，屈膝并伸髋。' },
      { id: 'semitendinosus', strength: '常见', why: '半腱肌位于大腿后内侧，是腘绳肌群的重要组成部分。' },
      { id: 'semimembranosus', strength: '常见', why: '半膜肌位于半腱肌深面，与半腱肌共同负责屈膝伸髋。' },
      { id: 'adductor-magnus', strength: '较常见', why: '大收肌后部纤维协助伸髋，位于大腿内侧深部。' },
      { id: 'gluteus-maximus', strength: '较常见', why: '臀大肌下缘与大腿后侧上段相邻，久坐后臀肌与后侧同时紧张。' },
    ],
    issues: [
      { id: 'hamstring-strain-like', strength: '常见', why: '大腿后侧是腘绳肌拉伤样不适最常被描述的位置。' },
      { id: 'piriformis-gluteal-related', strength: '较常见', why: '臀部深层不适可能沿大腿后侧向下牵涉。' },
    ],
  },
  {
    id: 'P17', name: '膝前侧', region: 'R09', side: 'front', x: 43.3, y: 70.2,
    desc: '膝盖骨周围及下方区域，上下楼、下蹲或久坐后站起时可能酸软。',
    muscles: [
      { id: 'quadriceps', strength: '常见', why: '股四头肌通过髌骨与髌韧带控制膝关节，是膝前负荷的主要相关肌群。' },
      { id: 'tensor-fasciae-latae', strength: '较常见', why: '阔筋膜张肌经髂胫束影响髌骨外侧张力。' },
      { id: 'sartorius', strength: '较常见', why: '缝匠肌止于膝内侧鹅足，部分人膝内侧偏前不适与鹅足区域有关。' },
      { id: 'gastrocnemius', strength: '较常见', why: '腓肠肌起自股骨髁后方，跨越膝关节，参与膝屈曲与稳定。' },
    ],
    issues: [
      { id: 'patellofemoral-related', strength: '常见', why: '膝前是髌股相关不适最常被描述的位置。' },
      { id: 'iliotibial-band-related', strength: '较常见', why: '髂胫束止于胫骨外侧，膝外侧偏前的不适常被提及。' },
    ],
  },
  {
    id: 'P18', name: '膝后侧（腘窝）', region: 'R09', side: 'back', x: 43.3, y: 69.3,
    desc: '膝盖后方的腘窝区域，屈膝、下蹲或跑步后可能发紧。',
    muscles: [
      { id: 'gastrocnemius', strength: '常见', why: '腓肠肌内、外侧头起自股骨髁后方，构成腘窝下界。' },
      { id: 'biceps-femoris', strength: '较常见', why: '股二头肌止于腓骨头，构成腘窝外上界。' },
      { id: 'semitendinosus', strength: '较常见', why: '半腱肌与半膜肌构成腘窝内上界，屈膝时参与。' },
      { id: 'semimembranosus', strength: '较常见', why: '半膜肌止于胫骨内侧髁后方，紧邻腘窝内侧。' },
    ],
    issues: [
      { id: 'hamstring-strain-like', strength: '较常见', why: '腘绳肌远端负荷相关不适常涉及膝后区域。' },
      { id: 'calf-cramp-tightness', strength: '较常见', why: '腓肠肌起点的紧绷感可牵涉至膝后下方。' },
    ],
  },
  {
    id: 'P19', name: '小腿后侧', region: 'R10', side: 'back', x: 43.2, y: 76.0,
    desc: '小腿肚区域，跑跳、久站或爬楼后容易发紧、酸胀甚至抽筋。',
    muscles: [
      { id: 'gastrocnemius', strength: '常见', why: '腓肠肌是小腿肚最表浅的肌肉，蹬地与跳跃时发力。' },
      { id: 'soleus', strength: '常见', why: '比目鱼肌位于腓肠肌深面，久站与慢走时持续参与。' },
      { id: 'tibialis-posterior', strength: '较常见', why: '胫骨后肌位于小腿深层后方，参与跖屈与足弓支撑。' },
      { id: 'fibularis-longus', strength: '少见', why: '腓骨长肌位于小腿外侧，部分人外侧偏后不适会提到它。' },
    ],
    issues: [
      { id: 'calf-cramp-tightness', strength: '常见', why: '小腿后侧是抽筋样与紧绷样不适最常出现的位置。' },
      { id: 'achilles-load-related', strength: '较常见', why: '跟腱负荷增加时，小腿后侧肌肉常一并感到紧张。' },
    ],
  },
  {
    id: 'P20', name: '踝后侧（跟腱区）', region: 'R10', side: 'back', x: 43.2, y: 85.0,
    desc: '脚踝后方、跟腱走行的区域，跑跳增加或晨起时可能僵硬、酸胀。',
    muscles: [
      { id: 'soleus', strength: '常见', why: '比目鱼肌与腓肠肌汇合形成跟腱，是跟腱的主要组成部分。' },
      { id: 'gastrocnemius', strength: '常见', why: '腓肠肌向下移行为跟腱，踝后负荷与其密切相关。' },
      { id: 'tibialis-posterior', strength: '较常见', why: '胫骨后肌肌腱经内踝后方走行，与跟腱相邻。' },
      { id: 'fibularis-brevis', strength: '较常见', why: '腓骨短肌肌腱经外踝后方，踝后外侧不适时可被提及。' },
      { id: 'fibularis-longus', strength: '较常见', why: '腓骨长肌腱同样经外踝后方走行，参与踝外侧稳定。' },
    ],
    issues: [
      { id: 'achilles-load-related', strength: '常见', why: '踝后跟腱区域是跟腱负荷相关不适最常被描述的位置。' },
      { id: 'ankle-sprain-aftermath', strength: '较常见', why: '踝外侧扭伤后，外踝后方与周围区域可能残留不适。' },
    ],
  },
  {
    id: 'P21', name: '足底与足跟', region: 'R11', side: 'back', x: 43.9, y: 90.8,
    desc: '脚底足弓与足跟前方区域，晨起第一步或久站后可能酸痛。',
    muscles: [
      { id: 'flexor-digitorum-brevis', strength: '常见', why: '趾短屈肌位于足底浅层，维持足纵弓并屈趾。' },
      { id: 'abductor-hallucis', strength: '常见', why: '拇展肌位于足底内侧缘，支撑足内侧纵弓。' },
      { id: 'quadratus-plantae', strength: '较常见', why: '足底方肌位于足底深层，协助屈趾并稳定足底。' },
      { id: 'abductor-digiti-minimi', strength: '较常见', why: '小趾展肌位于足底外侧缘，参与足外侧纵弓稳定。' },
      { id: 'flexor-hallucis-brevis', strength: '较常见', why: '拇短屈肌位于前足底，步态推进时用力。' },
      { id: 'gastrocnemius', strength: '较常见', why: '小腿后侧紧张会限制踝背屈，间接增加足底负荷。' },
    ],
    issues: [
      { id: 'plantar-fascia-related', strength: '常见', why: '足跟底侧与足弓是足底筋膜相关不适最常被描述的区域。' },
      { id: 'calf-cramp-tightness', strength: '少见', why: '小腿后侧紧张有时会牵涉足底，尤其在晨起时。' },
    ],
  },
];

export const PAIN_MAP = Object.fromEntries(PAIN_POINTS.map((p) => [p.id, p]));

export const STRENGTH_LEVELS = ['常见', '较常见', '少见'];
export const STRENGTH_ORDER = { 常见: 0, 较常见: 1, 少见: 2 };

export const RED_FLAGS = [
  '症状突然发生且非常剧烈，或短时间内快速加重。',
  '明显外伤后出现，或受伤时听到响声、出现明显肿胀、变形、无法负重。',
  '伴随肢体麻木、明显无力、行走困难，或出现大小便控制异常。',
  '伴随发热、不明原因体重下降、夜间持续疼痛或痛醒。',
  '胸痛伴随胸闷、气短、出汗、恶心，或疼痛向左肩、下颌放射。',
  '疼痛部位明显红、肿、热，或伴随皮肤破损、感染表现。',
];
