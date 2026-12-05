// Сборка данных DragonBones (формат 5.5) из частей parts.js: атлас-холст + скелет с мешами и весами.
import { BONES, PARTS } from './parts.js';

export const RES = 2; // текстуры в 2× для чёткости
const D2R = Math.PI / 180;
const boneIdx = Object.fromEntries(BONES.map((b, i) => [b.name, i]));
const byName = Object.fromEntries(BONES.map(b => [b.name, b]));

// ── атлас: каждая часть → растр, полочная упаковка ──
export async function buildAtlas() {
  const W = 1024 * RES; const pad = 4; let x = pad, y = pad, rowH = 0; const sub = [];
  const cv = document.createElement('canvas'); cv.width = W; cv.height = 1024 * RES; const g = cv.getContext('2d');
  for (const [name, p] of Object.entries(PARTS)) {
    const [bx, by, bw, bh] = p.box; const w = Math.ceil(bw * RES), h = Math.ceil(bh * RES);
    if (x + w + pad > W) { x = pad; y += rowH + pad; rowH = 0; }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${bx} ${by} ${bw} ${bh}">${p.svg}</svg>`;
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
    g.drawImage(img, x, y, w, h);
    sub.push({ name, x, y, width: w, height: h }); x += w + pad; rowH = Math.max(rowH, h);
  }
  return { canvas: cv, atlas: { name: 'dias', imagePath: 'tex.png', width: W, height: cv.height, scale: RES, SubTexture: sub } };
}

// ── мировая матрица кости в стойке ──
const mat = (b) => { const c = Math.cos(b.a * D2R), s = Math.sin(b.a * D2R); return [c, s, -s, c, b.p[0], b.p[1]]; };
const localTf = (b) => {
  if (!b.parent) return { x: b.p[0], y: b.p[1], skX: b.a, skY: b.a };
  const P = byName[b.parent]; const dx = b.p[0] - P.p[0], dy = b.p[1] - P.p[1]; const c = Math.cos(-P.a * D2R), s = Math.sin(-P.a * D2R);
  const r = b.a - P.a; return { x: dx * c - dy * s, y: dx * s + dy * c, skX: r, skY: r };
};
// картинка, нарисованная в координатах стойки → положение центра в системе кости
const imageTf = (part, bone) => {
  const [bx, by, bw, bh] = PARTS[part].box; const b = byName[bone]; const cx = bx + bw / 2 - b.p[0], cy = by + bh / 2 - b.p[1];
  const c = Math.cos(-b.a * D2R), s = Math.sin(-b.a * D2R); return { x: cx * c - cy * s, y: cx * s + cy * c, skX: -b.a, skY: -b.a };
};
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// меш вдоль вертикальной части: сетка cols×rows, вес по y между костями (стыки с плавной зоной)
// joints: [{y, from, to, w}] — в точке y вес переходит от кости from к to на полуширине w
const limbMesh = (part, chain, joints, { cols = 4, step = 9, dx = 0 } = {}) => {
  const [bx, by, bw, bh] = PARTS[part].box; const rows = Math.ceil(bh / step);
  const vertices = [], uvs = [], weights = [], triangles = [];
  for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
    const u = c / cols, v = r / rows; const x = bx + u * bw + dx, y = by + v * bh; vertices.push(x, y); uvs.push(u, v);
    // вес: идём по стыкам сверху вниз
    let w = { [chain[0]]: 1 };
    for (const j of joints) { const t = smooth(j.y - j.w, j.y + j.w, y); if (t <= 0) continue; const nw = {}; for (const k in w) nw[k] = w[k] * (1 - t); nw[j.to] = (nw[j.to] || 0) + t; w = nw; }
    const ent = Object.entries(w).filter(([, v]) => v > 1e-3); const sum = ent.reduce((s, [, v]) => s + v, 0);
    weights.push(ent.length); for (const [k, v] of ent) weights.push(boneIdx[k], +(v / sum).toFixed(4));
  }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = r * (cols + 1) + c, j = i + cols + 1; triangles.push(i, j, i + 1, i + 1, j, j + 1); }
  const used = [...new Set(chain.concat(joints.map(j => j.to)))];
  const bonePose = []; for (const n of used) bonePose.push(boneIdx[n], ...mat(byName[n]));
  return { type: 'mesh', name: part, width: Math.round(bw * RES), height: Math.round(bh * RES), vertices, uvs, triangles, weights, slotPose: [1, 0, 0, 1, 0, 0], bonePose };
};

const dark = { aM: 100, rM: 72, gM: 74, bM: 78 };
export function buildSkeleton() {
  const bone = BONES.map(b => ({ name: b.name, ...(b.parent ? { parent: b.parent } : {}), ...(b.len ? { length: b.len } : {}), transform: localTf(b) }));
  // порядок слоёв: дальняя рука и нога → ближняя нога → таз → корпус → голова → ближняя рука
  const slot = [
    { name: 'sleeveB', parent: 'hip', color: dark }, { name: 'handB', parent: 'handB', color: dark, displayIndex: 0 },
    { name: 'legB', parent: 'hip', color: dark }, { name: 'shoeB', parent: 'footB', color: dark },
    { name: 'legF', parent: 'hip' }, { name: 'shoeF', parent: 'footF' }, { name: 'pelvis', parent: 'hip' },
    { name: 'torso', parent: 'hip' }, { name: 'head', parent: 'head' }, { name: 'eye', parent: 'head' },
    { name: 'sleeveF', parent: 'hip' }, { name: 'handF', parent: 'handF' },
  ];
  const arm = (s) => limbMesh('sleeve', ['upper' + s], [{ y: -50, to: 'fore' + s, w: 20 }], { cols: 4 });
  const leg = (s) => limbMesh('leg', ['thigh' + s], [{ y: 136, to: 'shin' + s, w: 22 }], { cols: 4 });
  const hands = (b) => ['handRelax', 'handFlat', 'handCup'].map(n => ({ name: n, transform: imageTf(n, b) }));
  const skin = [{ name: '', slot: [
    { name: 'sleeveB', display: [arm('B')] }, { name: 'handB', display: hands('handB') },
    { name: 'legB', display: [leg('B')] }, { name: 'shoeB', display: [{ name: 'shoe', transform: imageTf('shoe', 'footB') }] },
    { name: 'legF', display: [leg('F')] }, { name: 'shoeF', display: [{ name: 'shoe', transform: imageTf('shoe', 'footF') }] },
    { name: 'pelvis', display: [{ name: 'pelvis', transform: imageTf('pelvis', 'hip') }] },
    { name: 'torso', display: [limbMesh('torso', ['neck'], [{ y: -194, to: 'spine', w: 10 }, { y: -40, to: 'hip', w: 30 }], { cols: 4, step: 10 })] },
    { name: 'head', display: [{ name: 'head', transform: imageTf('head', 'head') }] },
    { name: 'eye', display: [{ name: 'eyeOpen', transform: imageTf('eyeOpen', 'head') }, { name: 'eyeShut', transform: imageTf('eyeShut', 'head') }] },
    { name: 'sleeveF', display: [arm('F')] }, { name: 'handF', display: hands('handF') },
  ] }];
  return { frameRate: 30, name: 'dias', version: '5.5', compatibleVersion: '5.5',
    armature: [{ type: 'Armature', frameRate: 30, name: 'dias', aabb: { x: -100, y: -340, width: 200, height: 640 }, bone, slot, skin,
      animation: [{ name: 'idle', duration: 1, playTimes: 0 }], defaultActions: [{ gotoAndPlay: 'idle' }] }] };
}
