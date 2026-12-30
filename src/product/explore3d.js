// 产品层 3D 探索控制器：复用 human-atlas-3d 的 Atlas / CameraRig / Shader 渲染管线，
// 在其上实现「肌腱 / 肌肉 / 骨骼 / 全部」展示模式、区域聚焦、肌肉实体选中与产品化交互。
import * as THREE from 'three';
import { Atlas, SYSTEMS } from '../engine/atlas.js';
import { CameraRig } from '../engine/camera.js';
import { shadowVertex, shadowFragment } from '../engine/shaders.js';
import { MUSCLES, MUSCLE_MAP, REGION_MAP } from './data/index.js';

const ROW = 256;
const TENDON_RE = /calcaneal tendon|tendon|iliotibial|linea alba|retinaculum|aponeuros|fascia/i;
const VIEW_YAW = { front: 0, side: Math.PI / 2, back: Math.PI, iso: Math.PI / 4 };

const EXCLUDE_SKIN = ['integument'];
/** 选中高亮色：绿色（与肌肉红、肌腱蓝明确区分） */
export const SELECT_COLOR = '#2FA36B';

export const DISPLAY_MODES = {
  tendon: { zh: '肌腱', note: '以淡色骨骼为参照，蓝色层次呈现全身肌腱、韧带、腱膜与筋膜。' },
  muscle: { zh: '肌肉', note: '呈现全身浅深层肌肉与肌腱，隐藏皮肤、血管与内脏。' },
  skeleton: { zh: '骨骼', note: '保留骨骼与韧带、肌腱，便于观察起止连接与关节位置。' },
  all: { zh: '全部', note: '显示模型包含的 14 个解剖系统（不含皮肤层，避免遮挡）。' },
};

function hashf(i) { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function stripSide(s) { return s.replace(/^[左右]\s*/, ''); }
function matchKeyword(base, k) { return k.startsWith('=') ? base === k.slice(1) : base.includes(k); }

export class Explore3D {
  constructor(canvas, hooks = {}) {
    this.canvas = canvas;
    this.hooks = hooks;
    this.mode = 'tendon';
    this.sex = 'male';
    this.view = 'front';
    this.selected = null;        // { kind:'entity'|'piece', id }
    this.selPieces = [];
    this.hovered = -1;
    this.region = null;
    this.sysOn = {};
    this.active = false;
    this.ready = false;
    this.bySystem = {};
    this.entityPieces = new Map();
    this.pieceEntity = new Map();
    this.regionPieces = new Map();
  }

  async init() {
    const renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.renderer = renderer;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(26, 1, 10, 30000);
    const rig = new CameraRig(camera, this.canvas);
    this.scene = scene; this.camera = camera; this.rig = rig;

    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1300, 1300),
      new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: shadowVertex, fragmentShader: shadowFragment, transparent: true, depthWrite: false, uniforms: { uOpacity: { value: 0.55 } } }),
    );
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -2; shadow.renderOrder = -1;
    scene.add(shadow);
    this.shadow = shadow;

    const atlas = new Atlas(renderer);
    this.atlas = atlas;
    await atlas.load(this.dataUrl(), (f) => this.hooks.onProgress && this.hooks.onProgress(f));
    scene.add(atlas.group);
    // 选中态：直接整体着色为绿色高亮（不加描边 / 包围框），取消选中即恢复模型原色
    atlas.uniforms.uSelColor.value = new THREE.Color(SELECT_COLOR);
    this.#index();

    this.#bindPointer();
    this.resize();
    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);

    this.applyMode('tendon', true);
    rig.flyTo({ target: new THREE.Vector3(0, 880, 0), yaw: 0, pitch: 0.03, dist: this.#fitBodyDist() }, 0.01);
    rig.update(0.016);
    atlas.snap();
    renderer.compile(scene, camera);
    this.ready = true;
    this.#loop();
    this.hooks.onReady && this.hooks.onReady();
  }

  dataUrl() { return (import.meta.env.BASE_URL || '/') + 'data/'; }

  #index() {
    const P = this.atlas.pieces;
    for (const s of this.atlas.systems) this.bySystem[s] = [];
    for (const p of P) {
      p.idx = p.idx ?? P.indexOf(p);
      this.bySystem[p.s].push(p.idx);
      if (p.s === 'muscles') {
        const base = stripSide(p.zh);
        let found = null;
        for (const m of MUSCLES) {
          if (m.match.some((k) => matchKeyword(base, k))) { found = m; break; }
        }
        if (found) {
          p.entity = found.id;
          this.pieceEntity.set(p.idx, found.id);
          if (!this.entityPieces.has(found.id)) this.entityPieces.set(found.id, []);
          this.entityPieces.get(found.id).push(p.idx);
          if (!this.regionPieces.has(found.region)) this.regionPieces.set(found.region, []);
          this.regionPieces.get(found.region).push(p.idx);
        }
      }
    }
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.#updateInsets();
    this.camera.updateProjectionMatrix();
  }

  #updateInsets() {
    const w = window.innerWidth, narrow = w < 980;
    const ins = this.rig.insets;
    if (narrow) { ins.left = 0; ins.right = 0; ins.top = 84; ins.bottom = 140; return; }
    const leftOpen = !this.hooks.leftOpen || this.hooks.leftOpen();
    const rightOpen = !!this.selected;
    ins.left = leftOpen ? 336 : 24;
    ins.right = rightOpen ? (w < 1220 ? 344 : 392) : 72;
    ins.top = 24;
    ins.bottom = 104;
  }

  setLeftOpen() { this.#updateInsets(); }

  #fitBodyDist() { return this.rig.fitDistance(760, 1780, 0.92); }

  // ---------------------------------------------------------------- display modes & paint
  sysEnabled(mode, s) {
    if (mode === 'tendon') return s === 'skeleton' || s === 'ligaments';
    if (mode === 'muscle') return s === 'skeleton' || s === 'muscles' || s === 'ligaments';
    if (mode === 'skeleton') return s === 'skeleton' || s === 'ligaments';
    return !EXCLUDE_SKIN.includes(s);
  }

  #paint(mode) {
    const P = this.atlas.pieces;
    const C = new THREE.Color();
    const setColor = (i, hex, mat, vary = 1) => {
      C.set(hex);
      const o = (((i >> 8) * ROW * 8) + ((i & 255) << 3)) * 4;
      const d = this.atlas.dataData;
      d[o] = C.r * vary; d[o + 1] = C.g * vary; d[o + 2] = C.b * vary; d[o + 3] = mat;
    };
    for (const p of P) {
      if (mode === 'all') { // restore original palette
        if (p._orig) { const o = (((p.idx >> 8) * ROW * 8) + ((p.idx & 255) << 3)) * 4; const d = this.atlas.dataData; const c = p._orig; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = c[3]; }
        continue;
      }
      if (!p._orig) {
        const o = (((p.idx >> 8) * ROW * 8) + ((p.idx & 255) << 3)) * 4;
        p._orig = Array.from(this.atlas.dataData.subarray(o, o + 4));
      }
      const tendon = TENDON_RE.test(p.en.toLowerCase());
      if (p.s === 'skeleton') {
        setColor(p.idx, mode === 'muscle' ? '#E5DECF' : '#BFD0E4', 1.0, 0.97 + 0.05 * hashf(p.idx));
      } else if (p.s === 'ligaments') {
        if (mode === 'tendon') setColor(p.idx, tendon ? '#1760B8' : '#6E9ACB', tendon ? 0.3 : 0.45);
        else if (mode === 'skeleton') setColor(p.idx, tendon ? '#1B62B5' : '#9BB7D6', tendon ? 0.4 : 0.5);
        else setColor(p.idx, tendon ? '#2F6FBF' : '#D8C9A6', tendon ? 0.25 : 0.45);
      } else if (p.s === 'muscles') {
        setColor(p.idx, '#C98B7C', 0.0, 0.92 + 0.14 * hashf(p.idx));
      }
    }
    this.atlas.dataTex.needsUpdate = true;
  }

  applyMode(mode, snap = false) {
    this.mode = mode;
    for (const s of this.atlas.systems) this.sysOn[s] = this.sysEnabled(mode, s);
    this.#paint(mode);
    this.applyVisibility(snap);
    this.hooks.onMode && this.hooks.onMode(mode);
  }

  sexAllows(p) { return p.x === 1 ? this.sex === 'male' : p.x === 2 ? this.sex === 'female' : true; }

  applyVisibility(snap = false) {
    const a = this.atlas;
    let count = 0;
    const inRegion = this.region ? new Set(this.regionPieces.get(this.region) || []) : null;
    for (const p of a.pieces) {
      let v = this.sysOn[p.s] && this.sexAllows(p) ? 1 : 0;
      // 肌腱模式 / 骨骼模式：不显示皮肤与腺体等遮挡结构（已由 sysOn 控制）
      let dim = 0;
      if (inRegion) {
        if (p.s === 'muscles' && !inRegion.has(p.idx)) dim = 1;
        else if (p.s === 'skeleton') {
          const y = p.cM[1];
          const mm = this.#regionYRange(this.region);
          if (mm && (y < mm[0] - 40 || y > mm[1] + 40)) dim = 0.7;
        }
      }
      a.setTarget('vis', p.idx, v);
      a.setTarget('dim', p.idx, dim);
      if (v) count++;
    }
    if (snap) a.snap();
    this.visibleCount = count;
    this.hooks.onCount && this.hooks.onCount(count);
  }

  #regionYRange(rid) {
    const ids = this.regionPieces.get(rid);
    if (!ids || !ids.length) return null;
    let lo = Infinity, hi = -Infinity;
    for (const i of ids) { const p = this.atlas.pieces[i]; lo = Math.min(lo, p.bM[1]); hi = Math.max(hi, p.bM[4]); }
    const pad = Math.min(90, (hi - lo) * 0.18);
    return [lo - pad, hi + pad];
  }

  // ---------------------------------------------------------------- entity queries
  piecesForEntity(entityId) {
    const ids = this.entityPieces.get(entityId) || [];
    return ids.filter((i) => { const p = this.atlas.pieces[i]; return this.sysOn[p.s] && this.sexAllows(p); });
  }

  /** 选中肌肉实体；若当前模式下肌肉不可见，自动切到肌肉模式 */
  selectEntity(entityId, { focus = false, pieceIdx = null } = {}) {
    if (!this.entityPieces.has(entityId)) return;
    if (!this.sysOn.muscles) { this.applyMode('muscle'); }
    this.clearSelection(true);
    const ids = this.piecesForEntity(entityId);
    if (!ids.length) return;
    const main = pieceIdx != null && ids.includes(pieceIdx) ? pieceIdx : ids[0];
    for (const i of ids) this.atlas.setTarget('sel', i, 1);
    this.selPieces = ids;
    this.selected = { kind: 'entity', id: entityId };
    this.#updateInsets();
    const p = this.atlas.pieces[main];
    this.hooks.onSelect && this.hooks.onSelect({ kind: 'entity', entity: MUSCLE_MAP[entityId], piece: p, pieces: ids });
    if (focus) this.framePieces(ids);
  }

  selectPiece(idx) {
    this.clearSelection(true);
    this.atlas.setTarget('sel', idx, 1);
    this.selPieces = [idx];
    this.selected = { kind: 'piece', id: idx };
    this.#updateInsets();
    const p = this.atlas.pieces[idx];
    this.hooks.onSelect && this.hooks.onSelect({ kind: 'piece', piece: p, pieces: [idx] });
  }

  selectTendonByName(re) {
    // 肌腱常成对出现（左/右跟腱等）：命中同名的全部可见结构一起选中并取景
    const ids = [];
    for (const q of this.atlas.pieces) {
      if (q.s === 'ligaments' && re.test(q.en) && this.sysOn[q.s] && this.sexAllows(q)) ids.push(q.idx);
    }
    if (!ids.length) return;
    this.clearSelection(true);
    for (const i of ids) this.atlas.setTarget('sel', i, 1);
    this.selPieces = ids;
    const main = this.atlas.pieces[ids[0]];
    const base = main.zh.replace(/^[左右]/, '');
    this.selected = { kind: 'piece', id: ids[0] };
    this.#updateInsets();
    this.hooks.onSelect && this.hooks.onSelect({
      kind: 'piece', piece: main, pieces: ids,
      label: ids.length > 1 ? `${base}（左右共 ${ids.length} 个结构）` : main.zh,
    });
    this.framePieces(ids);
  }

  clearSelection(silent = false) {
    for (const i of this.selPieces) this.atlas.setTarget('sel', i, 0);
    this.selPieces = [];
    this.selected = null;
    if (!silent) { this.#updateInsets(); this.hooks.onSelect && this.hooks.onSelect(null); }
  }

  focusRegion(rid) {
    if (this.region === rid) { this.region = null; this.applyVisibility(); this.hooks.onRegion && this.hooks.onRegion(null); this.resetView(true); return; }
    this.region = rid;
    this.applyVisibility();
    this.hooks.onRegion && this.hooks.onRegion(rid);
    const ids = this.regionPieces.get(rid) || [];
    if (ids.length) {
      const box = new THREE.Box3(); const tmp = new THREE.Box3();
      for (const i of ids) { this.atlas.pieceBox(i, tmp, 0); box.union(tmp); }
      box.expandByScalar(60);
      this.rig.frameBox(box, { yaw: this.#frontBackYaw(), pitch: 0.05, fill: 0.68, duration: 1.0 });
      // 区域的正面/背面归属：按模型中心前后判断
      this.hooks.onRegionSide && this.hooks.onRegionSide(this.#regionSide(rid));
    }
  }

  #regionSide(rid) {
    const ids = this.regionPieces.get(rid) || [];
    let z = 0; for (const i of ids) z += this.atlas.pieces[i].cM[2];
    return z / Math.max(1, ids.length) > 88 ? 'back' : 'front';
  }

  #frontBackYaw() { return Math.abs(Math.sin(this.rig.goal.yaw)) > 0.7 ? VIEW_YAW.side : (Math.cos(this.rig.goal.yaw) < 0 ? VIEW_YAW.back : VIEW_YAW.front); }

  // ---------------------------------------------------------------- view & sex
  setView(v, immediate = false) {
    this.view = v;
    if (immediate) { this.rig.goal.yaw = VIEW_YAW[v]; this.rig.goal.pitch = v === 'iso' ? 0.16 : 0.03; this.rig.yaw = this.rig.goal.yaw; this.rig.pitch = this.rig.goal.pitch; }
    else this.rig.flyTo({ yaw: VIEW_YAW[v], pitch: v === 'iso' ? 0.16 : 0.03 }, 0.9);
    this.hooks.onView && this.hooks.onView(v);
  }

  resetView(immediate = false) {
    this.region = null;
    this.view = 'front';
    this.hooks.onRegion && this.hooks.onRegion(null);
    this.applyVisibility(true);
    const pose = { target: new THREE.Vector3(0, 880, 0), yaw: VIEW_YAW.front, pitch: 0.03, dist: this.#fitBodyDist() };
    if (immediate) {
      this.rig.anim = null;
      Object.assign(this.rig.goal, pose); this.rig.target.copy(pose.target); this.rig.yaw = pose.yaw; this.rig.pitch = pose.pitch; this.rig.dist = pose.dist;
    } else this.rig.flyTo(pose, 0.8);
    this.hooks.onView && this.hooks.onView(this.view);
  }

  framePieces(ids, opts = {}) {
    if (!ids.length) return;
    const box = new THREE.Box3(), tmp = new THREE.Box3();
    for (const i of ids) { this.atlas.pieceBox(i, tmp, 0); box.union(tmp); }
    const size = box.getSize(new THREE.Vector3());
    if (size.length() < 120) box.expandByScalar((120 - size.length()) / 2);
    // 前后视图选择：根据结构中心与当前视角
    const c = box.getCenter(new THREE.Vector3());
    const front = Math.cos(this.rig.goal.yaw) >= 0;
    let yaw = this.rig.goal.yaw;
    const mid = this.#bodyMidZ(c.y);
    if (c.z < mid - 25 && front) yaw = VIEW_YAW.back;
    else if (c.z > mid + 25 && !front) yaw = VIEW_YAW.front;
    this.rig.frameBox(box, { yaw, pitch: 0.06, fill: opts.fill ?? 0.56, duration: 0.9 });
  }

  #bodyMidZ(y) {
    if (!this._midZ) {
      const a = this.atlas, bins = new Map();
      for (const p of a.pieces) {
        if (p.s !== 'skeleton' && p.s !== 'muscles') continue;
        const b = Math.round(p.cM[1] / 100);
        const e = bins.get(b) || [1e9, -1e9];
        e[0] = Math.min(e[0], p.bM[2]); e[1] = Math.max(e[1], p.bM[5]);
        bins.set(b, e);
      }
      this._midZ = bins;
    }
    const e = this._midZ.get(Math.round(y / 100));
    return e ? (e[0] + e[1]) / 2 : 90;
  }

  setSex(sex) {
    if (sex === this.sex) return;
    this.sex = sex;
    this.morphTarget = sex === 'female' ? 1 : 0;
    if (this.selected?.kind === 'entity') {
      const ids = this.piecesForEntity(this.selected.id);
      if (!ids.length) this.clearSelection(); else { this.selPieces = ids; for (const i of ids) this.atlas.setTarget('sel', i, 1); }
    }
    this.applyVisibility();
    this.hooks.onSex && this.hooks.onSex(sex);
    if (!this.region) this.rig.flyTo({ yaw: this.rig.goal.yaw + 0.28, pitch: 0.04 }, 0.8).then(() => { if (!this.region) this.rig.flyTo({ yaw: VIEW_YAW[this.view] ?? 0, pitch: 0.03 }, 0.8); });
  }

  // ---------------------------------------------------------------- pointer
  #bindPointer() {
    const tip = document.getElementById('exTooltip');
    let lastMove = null;
    this.canvas.addEventListener('pointermove', (e) => { lastMove = e; });
    this.canvas.addEventListener('pointerup', (e) => {
      if (this.rig.dragged || e.button !== 0) return;
      const rect = this.canvas.getBoundingClientRect();
      const id = this.atlas.pick(this.camera, e.clientX - rect.left, e.clientY - rect.top, rect.width, rect.height);
      if (id >= 0) {
        const ent = this.pieceEntity.get(id);
        if (ent) this.selectEntity(ent, { pieceIdx: id });
        else this.selectPiece(id);
      } else if (this.selected) this.clearSelection();
    });
    this.rig.onInteract = () => { if (tip) tip.hidden = true; };
    this._hover = () => {
      if (!this.active || !lastMove || this.rig.pointers.size) return;
      const e = lastMove; lastMove = null;
      const rect = this.canvas.getBoundingClientRect();
      const id = this.atlas.pick(this.camera, e.clientX - rect.left, e.clientY - rect.top, rect.width, rect.height);
      this.setHover(id);
      if (id >= 0 && tip) {
        const p = this.atlas.pieces[id];
        const ent = this.pieceEntity.get(id);
        const name = ent ? MUSCLE_MAP[ent].zh : p.zh;
        // 实体名与部位名一致（如「腹外斜肌」/「右腹外斜肌」）时只显示一行，避免重复
        const sameName = name === p.zh.replace(/^[左右]/, '');
        tip.innerHTML = sameName ? `<b>${name}</b>` : `<b>${name}</b><span>${p.zh}</span>`;
        tip.style.left = (e.clientX - rect.left) + 'px';
        tip.style.top = (e.clientY - rect.top) + 'px';
        tip.hidden = false;
        this.canvas.style.cursor = 'pointer';
      } else if (tip) { tip.hidden = true; this.canvas.style.cursor = ''; }
    };
  }

  setHover(id) {
    if (id === this.hovered) return;
    if (this.hovered >= 0) this.atlas.setTarget('hover', this.hovered, 0);
    this.hovered = id;
    if (id >= 0) this.atlas.setTarget('hover', id, 1);
  }

  setActive(on) {
    this.active = on;
    if (on) { this.resize(); this.hooks.onMode && this.hooks.onMode(this.mode); }
  }

  // ---------------------------------------------------------------- loop
  #loop() {
    let last = performance.now();
    const tick = () => {
      requestAnimationFrame(tick);
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!this.active) return;
      // morph
      const u = this.atlas.uniforms;
      if (this.morphTarget !== undefined) {
        const md = this.morphTarget - (this.morph ?? 0);
        if (Math.abs(md) > 1e-4) { this.morph = (this.morph ?? 0) + md * (1 - Math.exp(-dt * 3.2)); }
        const m = this.morph ?? 0; u.uMorph.value = m * m * (3 - 2 * m);
      }
      this._hover && this._hover();
      this.rig.update(dt);
      this.atlas.update(dt);
      this.renderer.render(this.scene, this.camera);
    };
    requestAnimationFrame(tick);
  }

  dispose() {
    if (this._onResize) window.removeEventListener('resize', this._onResize);
  }
}
