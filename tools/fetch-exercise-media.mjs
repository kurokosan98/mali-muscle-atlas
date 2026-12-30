// 从 https://github.com/hasaneyldrm/exercises-dataset 拉取演示素材并生成本地映射表
// - 数据集 JSON（MIT）来自 jsDelivr 镜像；仅下载与本站动作对应的 GIF / 缩略图（180×180，原样保存）
// - 媒体素材 © Gym visual — https://gymvisual.com/，按 NOTICE.md 保留署名与原始分辨率
// usage: node tools/fetch-exercise-media.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

// 用系统 curl 下载（沿用系统代理设置；Node 内置 fetch 在部分网络环境会 ECONNRESET）
function curl(url, dst) {
  execFileSync('curl', ['-sL', '--retry', '3', '--retry-delay', '1', '-m', '90', '-o', dst, url], { stdio: 'pipe' });
  if (!fs.existsSync(dst) || fs.statSync(dst).size < 200) throw new Error('download failed: ' + url);
}

const CDN = 'https://cdn.jsdelivr.net/gh/hasaneyldrm/exercises-dataset@main';
const REPO = 'https://github.com/hasaneyldrm/exercises-dataset';
const DS_JSON = '.tmp/exercises-ds.json';
const OUT_DIR = 'public/media/exercises';
const DATA_OUT = 'src/product/data/exerciseMedia.js';

// 本站动作 id → 数据集条目（note 为「演示为相似变体」时的中文说明）
const MAP = {
  'bodyweight-squat': { ds: '3119', variant: false, note: '' },
  'lunge': { ds: '3470', variant: false, note: '' },
  'glute-bridge': { ds: '3013', variant: false, note: '' },
  'clamshell': { ds: '0984', variant: true, note: '演示为仰卧弹力带髋外旋，与蚌式同属屈髋位髋外旋、针对臀中肌，但体位为仰卧并加了弹力带。' },
  'band-hip-abduction': { ds: '0710', variant: true, note: '演示为徒手站姿侧抬腿，轨迹与本动作一致，只是不加弹力带。' },
  'romanian-deadlift': { ds: '1459', variant: false, note: '' },
  'band-hip-adduction': { ds: '3667', variant: true, note: '演示为侧卧髋内收（徒手版本），目标肌群相同，体位与本页坐姿弹力带版本不同。' },
  'standing-calf-raise': { ds: '1373', variant: false, note: '' },
  'push-up': { ds: '0662', variant: false, note: '' },
  'band-row': { ds: '3144', variant: false, note: '' },
  'pull-up': { ds: '0652', variant: false, note: '' },
  'band-face-pull': { ds: '1022', variant: true, note: '演示为弹力带站姿后束划船，同为肩后束与肩袖参与的拉类动作，轨迹与面拉接近但不完全相同。' },
  'overhead-press': { ds: '0405', variant: true, note: '演示为坐姿哑铃肩上推举，推举轨迹与站姿一致。' },
  'band-lateral-raise': { ds: '0334', variant: true, note: '演示为哑铃侧平举，动作轨迹相同，仅器械由弹力带换为哑铃。' },
  'plank': { ds: '2135', variant: true, note: '演示为负重平板支撑，前臂支撑体位与标准平板支撑一致。' },
  'dead-bug': { ds: '0276', variant: false, note: '' },
  'side-plank': { ds: '0705', variant: false, note: '' },
  'crunch': { ds: '0274', variant: false, note: '' },
  'dumbbell-curl': { ds: '0294', variant: false, note: '' },
  'overhead-triceps-extension': { ds: '0430', variant: true, note: '演示为站姿单臂哑铃颈后臂屈伸，轨迹与双臂版本一致。' },
  'wrist-curl': { ds: '0401', variant: false, note: '' },
  'wrist-extension': { ds: '0385', variant: false, note: '' },
  'neck-side-stretch': { ds: '1403', variant: false, note: '' },
  'doorway-chest-stretch': { ds: '1271', variant: true, note: '演示为站姿胸前与肩前拉伸，拉伸区域与门框胸大肌拉伸一致。' },
  'kneeling-hip-flexor-stretch': { ds: '1559', variant: true, note: '演示为健身球辅助半跪髋屈肌拉伸，目标肌群与半跪姿拉伸一致。' },
  'seated-hamstring-stretch': { ds: '1511', variant: true, note: '演示为站姿腘绳肌拉伸，目标肌群相同，体位与坐姿版本不同。' },
  'wall-calf-stretch': { ds: '1377', variant: false, note: '' },
};
// 数据集中没有对应条目的动作：band-ankle-eversion / band-ankle-dorsiflexion / wall-angels / bird-dog / plantar-roll

async function main() {
  fs.mkdirSync('.tmp', { recursive: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });
  if (!fs.existsSync(DS_JSON) || fs.statSync(DS_JSON).size < 17_000_000) {
    console.log('downloading dataset json via jsDelivr…');
    curl(`${CDN}/data/exercises.json`, DS_JSON);
  }
  const D = JSON.parse(fs.readFileSync(DS_JSON, 'utf8'));
  const byId = new Map(D.map((x) => [x.id, x]));
  const entries = [];
  let bytes = 0;
  for (const [exId, m] of Object.entries(MAP)) {
    const rec = byId.get(m.ds);
    if (!rec) throw new Error(`dataset id ${m.ds} not found for ${exId}`);
    const gifName = `${m.ds}.gif`;
    const thumbName = `${m.ds}.jpg`;
    for (const [src, name] of [[rec.gif_url, gifName], [rec.image, thumbName]]) {
      const dst = path.join(OUT_DIR, name);
      if (!fs.existsSync(dst) || fs.statSync(dst).size < 200) {
        curl(`${CDN}/${src}`, dst);
        bytes += fs.statSync(dst).size;
      }
    }
    entries.push({ exId, rec, ...m });
    console.log(exId.padEnd(28), '->', m.ds, rec.name, '|', rec.equipment, '|', rec.target);
  }
  const lines = entries.map(({ exId, rec, m, variant, note }) => {
    return `  '${exId}': { dsId: '${rec.id}', name: ${JSON.stringify(rec.name)}, equipment: ${JSON.stringify(rec.equipment)}, target: ${JSON.stringify(rec.target)}, gif: './media/exercises/${rec.id}.gif', thumb: './media/exercises/${rec.id}.jpg', variant: ${variant}, note: ${JSON.stringify(note)} },`;
  });
  const out = `// 本文件由 tools/fetch-exercise-media.mjs 自动生成，请勿手工修改。
// 动作演示数据来自开源项目 ${REPO}（数据 MIT 许可）；
// 演示 GIF 与缩略图为 180×180 原始规格，版权归 Gym visual 所有：© Gym visual — https://gymvisual.com/
// 使用与再分发须保留上述署名并遵守 Gym visual 使用条款，详见项目根目录 NOTICE.md。
export const EXERCISE_MEDIA_SOURCE = {
  repo: 'hasaneyldrm/exercises-dataset',
  url: '${REPO}',
  dataLicense: 'MIT',
  mediaAttribution: '© Gym visual — https://gymvisual.com/',
  mediaNote: '演示 GIF 与缩略图为 180×180 原始素材，版权归 Gym visual 所有，按原仓库许可与署名要求使用。',
};

/** 本站动作 id → 数据集演示条目；未收录的动作返回 null */
export const EXERCISE_MEDIA = {
${lines.join('\n')}
};

export function exerciseMedia(id) {
  return EXERCISE_MEDIA[id] || null;
}
`;
  fs.writeFileSync(DATA_OUT, out);
  console.log(`\nmapped ${entries.length} exercises, downloaded ${(bytes / 1024).toFixed(0)} KB, wrote ${DATA_OUT}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
