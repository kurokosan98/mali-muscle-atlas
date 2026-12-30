// 一级身体区域 R01–R11：与 PRD 7.2 一致，区域互斥且全集覆盖。
// 3D 分组、训练筛选、疼痛点位归属三处共用同一套区域标识。
// locator.y / h 为模型截图（720×1400）上的纵向范围比例（0–1）；sides 为区域范围主要呈现的模型面（正面 / 背面）。
export const REGIONS = [
  { id: 'R01', code: 'R01', zh: '头颈部', en: 'Head & Neck', short: '头颈', summary: '头、颈前、颈侧与颈后区域，涵盖控制抬头、转头与颈部姿态的浅深层肌群。', focus: '低头久坐、头前伸与快速转头动作，是颈肩紧绷相关讨论中最常出现的场景。', locator: { y: 0.05, h: 0.125, sides: ['front', 'back'] } },
  { id: 'R02', code: 'R02', zh: '肩部', en: 'Shoulder', short: '肩', summary: '肩带与肩关节周围，包括三角肌与深层的肩袖肌群，负责肩关节各方向的运动与稳定。', focus: '推举、过顶动作与投掷类动作中，肩袖的稳定与三角肌的力量同样重要。', locator: { y: 0.185, h: 0.075, sides: ['front', 'back'] } },
  { id: 'R03', code: 'R03', zh: '胸部', en: 'Chest', short: '胸', summary: '胸廓前侧与胸壁，包括胸大肌、胸小肌、前锯肌等，参与推、抱与呼吸辅助。', focus: '俯卧撑、卧推等水平推类动作的主要发力区，也与上身体态密切相关。', locator: { y: 0.195, h: 0.11, sides: ['front'] } },
  { id: 'R04', code: 'R04', zh: '背部', en: 'Back', short: '背', summary: '从项背到腰背，覆盖斜方肌、背阔肌、菱形肌、竖脊肌等，负责拉类动作与躯干伸展。', focus: '久坐伏案与拉类训练中都离不开背部肌群的参与，是维持挺拔姿态的重要力量。', locator: { y: 0.18, h: 0.245, sides: ['back'] } },
  { id: 'R05', code: 'R05', zh: '腹部与核心', en: 'Core', short: '核心', summary: '腹前壁、腹侧壁与深层核心，包括腹直肌、腹内外斜肌、腹横肌、腰方肌与膈肌。', focus: '核心不是只有腹肌线条，更是把力量从躯干传递到四肢的稳定中枢。', locator: { y: 0.30, h: 0.13, sides: ['front'] } },
  { id: 'R06', code: 'R06', zh: '上臂', en: 'Upper Arm', short: '上臂', summary: '肩至肘之间的上臂前群与后群，主导屈肘与伸肘，是日常提拉动作的主力。', focus: '弯举类动作关注肱二头肌与肱肌，臂屈伸类动作关注肱三头肌。', locator: { y: 0.245, h: 0.13, sides: ['front', 'back'] } },
  { id: 'R07', code: 'R07', zh: '前臂与手', en: 'Forearm & Hand', short: '前臂', summary: '肘至腕的前臂屈肌群、伸肌群与手部内在肌，控制握力、腕部活动与手指精细动作。', focus: '抓握、提重物与长时间键盘、手机操作，都会让前臂与手部肌肉持续参与。', locator: { y: 0.365, h: 0.18, sides: ['front', 'back'] } },
  { id: 'R08', code: 'R08', zh: '髋与臀', en: 'Hip & Glute', short: '臀部', summary: '骨盆周围与臀部，包括臀大肌、臀中肌、臀小肌、髂腰肌与梨状肌，是下肢发力的枢纽。', focus: '久坐使髋前侧紧张、臀部发力感下降，臀桥与髋外展是常见的入门练习。', locator: { y: 0.43, h: 0.115, sides: ['front', 'back'] } },
  { id: 'R09', code: 'R09', zh: '大腿', en: 'Thigh', short: '大腿', summary: '髋至膝之间的大腿前群、后群与内侧群，是人体力量最大、也是训练动作最丰富区域。', focus: '股四头肌负责伸膝，腘绳肌负责屈膝伸髋，内收肌群维持髋部侧向稳定。', locator: { y: 0.53, h: 0.155, sides: ['front', 'back'] } },
  { id: 'R10', code: 'R10', zh: '小腿', en: 'Lower Leg', short: '小腿', summary: '膝至踝之间的小腿前群、外侧群与后群，承担行走、跑跳中的蹬地与缓冲。', focus: '小腿后侧肌群通过跟腱把力量传递到足部，是跑跳人群最常关注的部位之一。', locator: { y: 0.685, h: 0.21, sides: ['front', 'back'] } },
  { id: 'R11', code: 'R11', zh: '足部', en: 'Foot', short: '足', summary: '踝以下足底与足背的主要肌群，维持足弓并参与步态平衡（概览级覆盖）。', focus: '足底内在肌与足底筋膜共同参与足弓稳定，站立、行走与跑步都会使用到。', locator: { y: 0.895, h: 0.075, sides: ['front', 'back'] } },
];

export const REGION_MAP = Object.fromEntries(REGIONS.map((r) => [r.id, r]));

export const LAYER_NOTE = {
  肌腱: '肌腱模式：以骨骼为淡色参照，蓝色层次显示全身肌腱、韧带、腱膜与筋膜。',
  肌肉: '肌肉模式：显示全身浅深层肌肉与肌腱，隐藏皮肤与内脏。',
  骨骼: '骨骼模式：只保留骨骼与韧带、肌腱，便于观察起止连接与关节位置。',
  全部: '全部系统：显示模型包含的全部 15 个系统。',
};
