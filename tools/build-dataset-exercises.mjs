// 依据开源数据集 hasaneyldrm/exercises-dataset 生成扩展动作库（中文步骤、器械、目标肌群映射到本站体系）
// 用法：node tools/build-dataset-exercises.mjs（需先有 .tmp/exercises-ds.json，可由 fetch-exercise-media.mjs 下载）
import fs from 'node:fs';
import { MUSCLES } from '../src/product/data/muscles.js';
import { REGIONS } from '../src/product/data/regions.js';
import { execFileSync } from 'node:child_process';
import { translateExerciseName } from './exercise-zh.mjs';

const DS_JSON = '.tmp/exercises-ds.json';
if (!fs.existsSync(DS_JSON) || fs.statSync(DS_JSON).size < 17_000_000) {
  fs.mkdirSync('.tmp', { recursive: true });
  console.log('downloading dataset json via jsDelivr…');
  execFileSync('curl', ['-sL', '-m', '120', '-o', DS_JSON, 'https://cdn.jsdelivr.net/gh/hasaneyldrm/exercises-dataset@main/data/exercises.json'], { stdio: 'pipe' });
}
const D = JSON.parse(fs.readFileSync(DS_JSON, 'utf8'));
const mediaSrc = fs.readFileSync('src/product/data/exerciseMedia.js', 'utf8');
const mappedDsIds = new Set([...mediaSrc.matchAll(/dsId: '(\d+)'/g)].map((m) => m[1]));

// 全部 1,324 条数据集动作的中文名（含被精选动作引用的 27 条，供「相近动作」说明复用）
const unknownTokens = new Set();
const NAME_ZH = {};
for (const r of D) NAME_ZH[r.id] = translateExerciseName(r.name, unknownTokens);
const NAME_MAP_OUT = `// 本文件由 tools/build-dataset-exercises.mjs 自动生成，请勿手工修改。
// 数据集动作编号 → 中文动作名（由 tools/exercise-zh.mjs 术语表翻译；原始英文名见 datasetExercises.js 的 nameEn）
export const DATASET_NAME_ZH = ${JSON.stringify(NAME_ZH)};
`;
fs.writeFileSync('src/product/data/datasetNameMap.js', NAME_MAP_OUT);

const MUSCLE_ZH = Object.fromEntries(MUSCLES.map((m) => [m.id, m.zh]));
const REGION_ZH = Object.fromEntries(REGIONS.map((r) => [r.id, r.zh]));

// 数据集肌肉词 → 本站肌肉实体
const FOREARM = ['brachioradialis', 'flexor-carpi-radialis', 'flexor-carpi-ulnaris', 'extensor-carpi-radialis-longus', 'extensor-digitorum'];
const HAM = ['biceps-femoris', 'semitendinosus', 'semimembranosus'];
const MMAP = {
  'abs': ['rectus-abdominis', 'external-oblique', 'internal-oblique', 'transversus-abdominis'],
  'abdominals': ['rectus-abdominis'],
  'lower abs': ['rectus-abdominis', 'transversus-abdominis'],
  'obliques': ['external-oblique', 'internal-oblique'],
  'core': ['transversus-abdominis', 'rectus-abdominis', 'internal-oblique', 'external-oblique'],
  'pectorals': ['pectoralis-major'],
  'upper chest': ['pectoralis-major'],
  'chest': ['pectoralis-major'],
  'biceps': ['biceps-brachii', 'brachialis'],
  'brachialis': ['brachialis'],
  'triceps': ['triceps-brachii'],
  'glutes': ['gluteus-maximus', 'gluteus-medius'],
  'delts': ['deltoid'],
  'deltoids': ['deltoid'],
  'shoulders': ['deltoid'],
  'rear deltoids': ['deltoid'],
  'upper back': ['trapezius', 'rhomboids'],
  'lats': ['latissimus-dorsi'],
  'latissimus dorsi': ['latissimus-dorsi'],
  'back': ['latissimus-dorsi', 'trapezius', 'erector-spinae'],
  'calves': ['gastrocnemius', 'soleus'],
  'soleus': ['soleus'],
  'quads': ['quadriceps'],
  'quadriceps': ['quadriceps'],
  'forearms': FOREARM,
  'wrist flexors': ['flexor-carpi-radialis', 'flexor-carpi-ulnaris'],
  'wrist extensors': ['extensor-carpi-radialis-longus', 'extensor-digitorum'],
  'wrists': ['flexor-carpi-radialis', 'extensor-carpi-radialis-longus'],
  'hands': ['flexor-digitorum-superficialis', 'abductor-pollicis-brevis'],
  'grip muscles': ['flexor-digitorum-superficialis', 'flexor-carpi-radialis'],
  'hamstrings': HAM,
  'spine': ['erector-spinae'],
  'traps': ['trapezius'],
  'trapezius': ['trapezius'],
  'adductors': ['adductor-magnus', 'adductor-longus', 'gracilis'],
  'inner thighs': ['adductor-longus', 'adductor-magnus', 'gracilis'],
  'groin': ['adductor-longus', 'adductor-magnus', 'gracilis'],
  'serratus anterior': ['serratus-anterior'],
  'abductors': ['gluteus-medius', 'gluteus-minimus', 'tensor-fasciae-latae'],
  'levator scapulae': ['levator-scapulae'],
  'hip flexors': ['iliopsoas', 'sartorius'],
  'lower back': ['erector-spinae', 'quadratus-lumborum'],
  'rhomboids': ['rhomboids'],
  'rotator cuff': ['supraspinatus', 'infraspinatus', 'teres-minor', 'subscapularis'],
  'ankles': ['tibialis-anterior', 'fibularis-longus', 'fibularis-brevis'],
  'ankle stabilizers': ['fibularis-longus', 'fibularis-brevis', 'tibialis-posterior'],
  'feet': ['flexor-digitorum-brevis', 'abductor-hallucis', 'quadratus-plantae'],
  'shins': ['tibialis-anterior'],
  'sternocleidomastoid': ['sternocleidomastoid'],
  'cardiovascular system': [], // 有氧类动作不绑定单块肌肉，前端显示为「心肺 / 全身」
};

const EQUIP_ZH = {
  'body weight': '徒手', 'dumbbell': '哑铃', 'barbell': '杠铃', 'olympic barbell': '杠铃', 'ez barbell': '杠铃', 'trap bar': '杠铃',
  'cable': '绳索', 'band': '弹力带', 'resistance band': '弹力带', 'kettlebell': '壶铃',
  'leverage machine': '固定器械', 'smith machine': '固定器械', 'sled machine': '固定器械', 'hammer': '固定器械', 'rope': '固定器械',
  'stationary bike': '固定器械', 'elliptical machine': '固定器械', 'stepmill machine': '固定器械', 'skierg machine': '固定器械', 'upper body ergometer': '固定器械',
  'stability ball': '健身球', 'bosu ball': '波速球', 'medicine ball': '药球', 'roller': '泡沫轴', 'wheel roller': '健腹轮',
  'weighted': '负重', 'assisted': '辅助', 'tire': '其他器械',
};
const CAT_ZH = { 'upper arms': '上臂', 'upper legs': '下肢', 'back': '背部', 'waist': '腰腹', 'chest': '胸部', 'shoulders': '肩部', 'lower legs': '小腿', 'lower arms': '前臂', 'cardio': '有氧', 'neck': '颈部' };

const uniq = (a) => [...new Set(a)];

function mapMuscles(tokens) {
  const out = [];
  for (const t of tokens) for (const id of (MMAP[t] || [])) out.push(id);
  return uniq(out);
}

function regionsFor(r) {
  const t = `${r.target || ''} ${r.muscle_group || ''} ${(r.secondary_muscles || []).join(' ')}`;
  switch (r.category) {
    case 'neck': return ['R01'];
    case 'shoulders': return ['R02'];
    case 'chest': return ['R03'];
    case 'back': return ['R04'];
    case 'waist': return /spine|lower back|lats/.test(r.target || '') && r.target !== 'abs' ? ['R04', 'R05'] : ['R05'];
    case 'upper arms': return ['R06'];
    case 'lower arms': return ['R07'];
    case 'lower legs': return /ankle|foot|feet|shin/.test(t) ? ['R10', 'R11'] : ['R10'];
    case 'upper legs': {
      const regs = new Set();
      if (/glute|abduct/.test(t)) regs.add('R08');
      if (/adduct|hamstring|quad/.test(t)) regs.add('R09');
      if (/hip flexor/.test(t)) { regs.add('R08'); regs.add('R09'); }
      if (/spine|lower back/.test(t)) regs.add('R04');
      if (!regs.size) { regs.add('R08'); regs.add('R09'); }
      return [...regs].sort();
    }
    case 'cardio': return ['R05', 'R09'];
    default: return ['R05'];
  }
}

function typeFor(r, equipZh) {
  if (r.category === 'cardio') return '有氧';
  if (/stretch/i.test(r.name)) return '拉伸';
  if (equipZh === '泡沫轴' || /^roller\b|roller .*stretch|foam roll/i.test(r.name)) return '放松';
  if (/plank|bridge|dead bug|bird|balance|wall sit|isometric|\bhold\b|hollow|march|single leg stance|hip hinge/i.test(r.name)) return '稳定';
  return '力量';
}

function diffFor(r) {
  if (r.category === 'cardio') return /walk|stationary bike|elliptical|stepmill|treadmill|incline|jump rope|cycle/i.test(r.name) ? '入门' : '进阶';
  const ADV = /barbell|olympic|clean|snatch|jerk|muscle up|handstand|planche|pistol|archer|one arm|single leg|single-arm|jump|plyo|explosive|turkish|windmill|flag|weighted|sled|smith|lever|tire|nordic|sissy|zercher|jefferson|overhead squat|thruster|burpee|clap|box jump|deficit|dragon|front lever|back lever|hanging|inverted|towel|walking|skater|bear crawl|kipping|butterfly|tuck|v-up|jack knife|swing 360|pull over|run\b|sprint/i;
  return ADV.test(r.name) || ADV.test(r.equipment) ? '进阶' : '入门';
}

function checkTokenCoverage() {
  const miss = new Set();
  for (const r of D) {
    for (const t of [r.target, r.muscle_group, ...(r.secondary_muscles || [])]) if (t && !MMAP[t]) miss.add(t);
    if (!EQUIP_ZH[r.equipment]) miss.add('EQUIP:' + r.equipment);
  }
  return [...miss];
}
const missing = checkTokenCoverage();
if (missing.length) { console.error('未映射词条：', missing); process.exit(1); }

const entries = [];
let skipped = 0;
for (const r of D) {
  if (mappedDsIds.has(r.id)) { skipped++; continue; }
  const equipZh = EQUIP_ZH[r.equipment];
  const primary = mapMuscles([r.target]);
  const secondary = mapMuscles([r.muscle_group]).filter((x) => !primary.includes(x));
  const stabilizer = mapMuscles(r.secondary_muscles || []).filter((x) => !primary.includes(x) && !secondary.includes(x));
  const regions = regionsFor(r);
  const type = typeFor(r, equipZh);
  const difficulty = diffFor(r);
  const steps = (r.instruction_steps?.zh || []).map((s) => String(s).trim()).filter(Boolean);
  if (!steps.length) steps.push(String(r.instructions?.zh || '').trim());
  const primZh = primary.map((id) => MUSCLE_ZH[id]).filter(Boolean);
  const regZh = regions.map((id) => REGION_ZH[id]).filter(Boolean);
  const summary = `${equipZh === '徒手' ? '徒手' : equipZh}动作，${primZh.length ? `主目标：${primZh.slice(0, 3).join('、')}${primZh.length > 3 ? '等' : ''}` : '提升心肺耐力与全身协调'}；归入${regZh.join('、')}区域。中文步骤来自开源运动数据集。`;
  entries.push({
    id: `ds-${r.id}`, dsId: r.id, name: NAME_ZH[r.id], nameEn: r.name, alias: '', type, difficulty, equipment: equipZh, regions,
    targets: { primary, secondary, stabilizer }, summary, steps,
    dataset: true, gif: `./media/exercises/${r.id}.gif`, thumb: `./media/exercises/${r.id}.jpg`,
  });
}

// 数据集动作按数据集编号排序（编号越小越经典）；按 力量→稳定→拉伸→放松→有氧 分组排序便于浏览
const TYPE_ORDER = { '力量': 0, '稳定': 1, '拉伸': 2, '放松': 3, '有氧': 4 };
entries.sort((a, b) => (TYPE_ORDER[a.type] - TYPE_ORDER[b.type]) || (parseInt(a.dsId, 10) - parseInt(b.dsId, 10)));

const header = `// 本文件由 tools/build-dataset-exercises.mjs 自动生成，请勿手工修改。
// 动作数据来自开源项目 hasaneyldrm/exercises-dataset（数据与说明文本 MIT 许可）；
// 演示 GIF / 缩略图为 180×180 原始素材：© Gym visual — https://gymvisual.com/ ，详见项目根目录 NOTICE.md。
// 共 ${entries.length} 条数据集动作（已排除与本站精选动作重复的 ${skipped} 条），与 32 条精选动作合并后构成完整动作库。
`;
const out = header + 'export const DATASET_EXERCISES = ' + JSON.stringify(entries) + ';\n';
fs.writeFileSync('src/product/data/datasetExercises.js', out);
const noPrimary = entries.filter((e) => !e.targets.primary.length).length;
const dup = new Map();
for (const e of entries) { if (!dup.has(e.name)) dup.set(e.name, []); dup.get(e.name).push(e.nameEn); }
const dups = [...dup.entries()].filter(([, v]) => v.length > 1).length;
console.log(JSON.stringify({ total: D.length, imported: entries.length, skipped, noPrimary, dups, unknownTokens: [...unknownTokens], bytes: out.length, byType: entries.reduce((m, e) => (m[e.type] = (m[e.type] || 0) + 1, m), {}) }));
