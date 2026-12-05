// Поза → кости DragonBones. Считаем мировые углы (FK + IK на 2 звена) в системе персонажа
// (таз в 0,0, смотрит вправо), затем переводим в offset.rotation каждой кости.
import { BONES } from './parts.js';
const D2R = Math.PI / 180;
const B = Object.fromEntries(BONES.map(b => [b.name, b]));
const rot = (x, y, a) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return [x * c - y * s, x * s + y * c]; };
// локальное смещение кости относительно родителя в стойке (в системе родителя)
const LOC = Object.fromEntries(BONES.map(b => { if (!b.parent) return [b.name, [0, 0]]; const P = B[b.parent]; return [b.name, rot(b.p[0] - P.p[0], b.p[1] - P.p[1], -P.a)]; }));
export const LEN = { upper: 110, fore: 110, thigh: 130, shin: 130 };
const norm = (a) => { while (a > 180) a -= 360; while (a < -180) a += 360; return a; };

// IK: из начала s к цели t, длины L1, L2. bend: +1 — колено (голень поворачивается «назад» относительно бедра),
// -1 — локоть. Сторона сустава выбирается по ЗНАКУ сгиба, а не по «полюсу»: колено физически не может вывернуться
// (урок 2026-12-04: при подъёме ног на стол выбор по полюсу перекидывал колено назад — «смертельная травма»).
const norm0 = (a) => { while (a > 180) a -= 360; while (a < -180) a += 360; return a; };
export function ik2(s, t, L1, L2, bend) {
  let dx = t[0] - s[0], dy = t[1] - s[1]; let d = Math.hypot(dx, dy); const dm = (L1 + L2) * 0.995;
  if (d > dm) { dx *= dm / d; dy *= dm / d; d = dm; } d = Math.max(d, Math.abs(L1 - L2) + 1);
  const base = Math.atan2(dy, dx) / D2R; const A = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))) / D2R;
  const cand = [1, -1].map(side => { const a1 = base + side * A; const j = [s[0] + Math.cos(a1 * D2R) * L1, s[1] + Math.sin(a1 * D2R) * L1];
    const a2 = Math.atan2(s[1] + dy - j[1], s[0] + dx - j[0]) / D2R; return { a1, a2, j, end: [s[0] + dx, s[1] + dy], rel: norm0(a2 - a1) }; });
  return cand.find(c => Math.sign(c.rel) === bend || Math.abs(c.rel) < 1e-6) || cand[0];
}
// проверка суставов: колено сгибается только «назад» (0..165°), локоть — только «вперёд» (−165..0°)
export function jointErrors(ang) {
  const e = []; for (const s of ['F', 'B']) {
    const k = norm0(ang['shin' + s] - ang['thigh' + s]); if (k < -2 || k > 165) e.push(`колено ${s}: ${k.toFixed(0)}°`);
    const el = norm0(ang['fore' + s] - ang['upper' + s]); if (el > 2 || el < -165) e.push(`локоть ${s}: ${el.toFixed(0)}°`); }
  return e;
}

// мировые координаты всех костей по набору мировых углов (FK)
export function fk(ang) {
  const W = {};
  for (const b of BONES) {
    const a = ang[b.name] ?? b.a;
    if (!b.parent) { W[b.name] = { p: [0, 0], a }; continue; }
    const P = W[b.parent]; const [lx, ly] = LOC[b.name]; const [rx, ry] = rot(lx, ly, P.a);
    W[b.name] = { p: [P.p[0] + rx, P.p[1] + ry], a };
  }
  return W;
}
// точка в системе кости (координаты стойки относительно начала кости) → мир персонажа
export const pointOn = (W, bone, lx, ly) => { const w = W[bone]; const b = B[bone]; const [x, y] = rot(lx - b.p[0], ly - b.p[1], w.a - b.a); return [w.p[0] + x, w.p[1] + y]; };

// P: { pelvis, spine, neck, head (мировые/относительные углы), armF/armB: {t:[x,y], hand, pole}, legF/legB: {t:[x,y], foot, pole} }
// цели t — в системе персонажа (таз 0,0). Возвращает мировые углы всех костей и FK.
export function solve(P) {
  const ang = { root: 0, hip: P.pelvis, spine: P.spine, neck: P.spine + (P.neck || 0), head: P.spine + (P.neck || 0) + (P.head || 0) };
  let W = fk(ang);
  for (const s of ['F', 'B']) {
    const L = P['leg' + s]; const hj = W['thigh' + s].p;
    const r = ik2(hj, L.t, LEN.thigh, LEN.shin, +1);
    ang['thigh' + s] = r.a1; ang['shin' + s] = r.a2; ang['foot' + s] = L.foot ?? 0;
  }
  W = fk(ang);
  for (const s of ['F', 'B']) {
    const A = P['arm' + s]; const sh = W['upper' + s].p;
    const t = typeof A.t === 'function' ? A.t(W) : A.t;
    const r = ik2(sh, t, 118, 110, -1);
    ang['upper' + s] = r.a1; ang['fore' + s] = r.a2; ang['hand' + s] = A.hand ?? r.a2 + (A.wrist || 0);
  }
  return { ang, W: fk(ang) };
}

// применить мировые углы к арматуре DragonBones
export function apply(armature, ang) {
  for (const b of BONES) {
    const bone = armature.getBone(b.name); if (!bone) continue;
    const pa = b.parent ? (ang[b.parent] ?? B[b.parent].a) : 0, pa0 = b.parent ? B[b.parent].a : 0;
    const a = ang[b.name] ?? b.a; const d = norm((a - pa) - (b.a - pa0));
    bone.offset.rotation = d * D2R; bone.invalidUpdate();
  }
  armature.advanceTime(0);
}
