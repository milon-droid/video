// филлер «Одна галочка»: интерьер как 3D-сцена из плоских граней. Одна комната → любые ракурсы (общий и крупный план из ОДНОГО рисунка).
// Мир: X — вправо (м), Y — вверх (м), Z — вглубь. Камера {x,y,z,yaw,pitch,f}. Грани — многоугольники; люди — Person в точке пола.
import React from 'react';
import { Person, Who, LOOKS } from '../s1/rig';

export type V3 = [number, number, number];
export type CamT = { x: number; y: number; z: number; yaw?: number; pitch?: number; f?: number; cx?: number; cy?: number };
let NEAR = .12; let CUR: any = null; const nearOf = () => CUR?._near ?? (FLAT.on ? (FLAT.k - 1) * FLAT.foc + .12 : .12);
// 2D-камера (2026-12-13): смотрим строго вдоль оси (dir 0 — к доске, +Z; 180 — к задней стене), точка [tx,ty,tz] — в центре кадра (cx, cy),
// ppm — пикселей на метр в этой точке. Камера далеко (D м) — перспектива почти плоская. front — сколько метров перед точкой ещё видно.
export const PPMK = 1.3; // общий «крупнее»: герои как в с.1, меньше пустого пола
export const cam2 = (tx: number, ty: number, tz: number, dir: 0 | 180, ppm: number, o: { cy?: number; cx?: number; front?: number; D?: number; tilt?: number } = {}): CamT => {
  // tilt — взгляд чуть сверху (°, как рисуют класс в 2D: задние ряды ступенькой над передними)
  const D = o.D ?? 14, s = dir === 0 ? 1 : -1, p = -(o.tilt ?? 0) * Math.PI / 180;
  return { x: tx, y: ty - D * Math.sin(p), z: tz - s * D * Math.cos(p), yaw: dir, pitch: -(o.tilt ?? 0), f: ppm * PPMK * D, cx: o.cx ?? 540, cy: (o.cy ?? 960) + 60, _flat: true, _near: D - (o.front ?? 2.5) } as any; };
// 2D (2026-12-13, «полный 2D, как с.1»): камера всегда анфас (yaw 0/180, без наклона) и длинный фокус — перспектива почти плоская,
// сцена читается слоями, как декорации с.1. FLAT_K — во сколько раз отъехать (размер героя в точке фокуса FOC м сохраняется).
export const FLAT = { on: false, k: 3.2, foc: 4 };
const flatCache = new WeakMap<CamT, CamT>();
export const flatCam = (c: CamT): CamT => { if (!FLAT.on || (c as any)._flat) return c; const h = flatCache.get(c); if (h) return h;
  const y0 = c.yaw || 0; const yaw = Math.abs(((y0 % 360) + 540) % 360 - 180) < 90 ? 180 : 0; const yr = yaw * Math.PI / 180; const back = (FLAT.k - 1) * FLAT.foc;
  const r: CamT = { ...c, yaw, pitch: Math.abs(c.pitch || 0) > 30 ? c.pitch : 0, x: c.x - Math.sin(yr) * back, z: c.z - Math.cos(yr) * back, f: (c.f || 900) * FLAT.k, _flat: true } as any;
  flatCache.set(c, r); return r; };
export const toCam = (c0: CamT, p: V3): V3 => { const c = flatCam(c0);
  const yaw = (c.yaw || 0) * Math.PI / 180, pit = (c.pitch || 0) * Math.PI / 180;
  let x = p[0] - c.x, y = p[1] - c.y, z = p[2] - c.z;
  const cs = Math.cos(yaw), sn = Math.sin(yaw); [x, z] = [x * cs - z * sn, x * sn + z * cs];
  const cp = Math.cos(pit), sp = Math.sin(pit); [y, z] = [y * cp - z * sp, y * sp + z * cp];
  return [x, y, z];
};
export const scr = (c0: CamT, q: V3): [number, number] => { const c = flatCam(c0); const f = c.f || 900; return [(c.cx ?? 540) + f * q[0] / q[2], (c.cy ?? 900) - f * q[1] / q[2]]; };
export const proj = (c: CamT, p: V3) => { CUR = c; NEAR = nearOf(); const q = toCam(c, p); return q[2] > NEAR ? scr(c, q) : null; };
// отсечение по ближней плоскости
const clip = (pts: V3[]): V3[] => { const out: V3[] = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length];
  NEAR = nearOf(); const ia = a[2] > NEAR, ib = b[2] > NEAR; if (ia) out.push(a);
  if (ia !== ib) { const k = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, NEAR]); } } return out; };

export type Face3 = { k: 'f'; pts: V3[]; fill: string; o?: number; stroke?: string; sw?: number; blur?: number; layer?: number; add?: boolean; depth?: number };
export type Sprite3 = { k: 's'; at: V3; h: number; node: (s: number, x: number, y: number, back: boolean, dist: number) => React.ReactNode; face?: number; layer?: number };
export type Group3 = { k: 'g'; at: V3; faces: (Face3 | Sprite3)[]; layer?: number };
// плоский рисунок на плоскости (стенд, плакат, цветок): o — левый верх, u — правый верх, v — левый низ (мир); w×h — единицы рисунка
export type Pic3 = { k: 'p'; o: V3; u: V3; v: V3; w: number; h: number; node: React.ReactNode; layer?: number; op?: number };
export type El = Face3 | Sprite3 | Group3 | Pic3;
export const pic = (o: V3, u: V3, v: V3, w: number, h: number, node: React.ReactNode, layer = 0): Pic3 => ({ k: 'p', o, u, v, w, h, node, layer });
// на стену z = const (вид со стороны +z → s=-1 отражает, чтобы читалось): x0..x1, y0..y1
export const picZ = (z: number, x0: number, x1: number, y0: number, y1: number, w: number, node: React.ReactNode, facing: 1 | -1 = -1, layer = 0): Pic3 => {
  const h = w * (y1 - y0) / (x1 - x0); return facing === -1 ? pic([x0, y1, z], [x1, y1, z], [x0, y0, z], w, h, node, layer) : pic([x1, y1, z], [x0, y1, z], [x1, y0, z], w, h, node, layer); };

// глубина грани — средняя по вершинам (художник: дальнее раньше). layer: 0 стены/пол, 1 предметы и люди
const depthOf = (c: CamT, e: El): number => e.k === 'p' ? toCam(c, [(e.u[0] + e.v[0]) / 2, (e.u[1] + e.v[1]) / 2, (e.u[2] + e.v[2]) / 2])[2] : e.k === 'f' ? (e.depth ?? e.pts.reduce((s, p) => s + toCam(c, p)[2], 0) / e.pts.length) : toCam(c, e.at)[2];
const drawFace = (cam: CamT, e: Face3, i: number) => { CUR = cam; const q = clip(e.pts.map(p => toCam(cam, p))); if (q.length < 3) return null; const d = q.map(p => scr(cam, p)).map(([x, y], j) => `${j ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('') + 'Z';
  return <path key={i} d={d} fill={e.fill} opacity={e.o ?? 1} stroke={e.stroke} strokeWidth={e.sw} strokeLinejoin="round" style={{ ...(e.blur ? { filter: `blur(${e.blur}px)` } : {}), ...(e.add ? { mixBlendMode: 'screen' as any } : {}) }} />; };
const drawSprite = (cam: CamT, e: Sprite3, i: number) => { CUR = cam; const q = toCam(cam, e.at); if (q[2] < nearOf() + .28) return null; const [x, y] = scr(cam, q); const fc = flatCam(cam); const f = fc.f || 900;
  const yaw = ((fc.yaw || 0) - (e.face ?? 0)) % 360; const back = Math.cos(yaw * Math.PI / 180) > .3;
  return <g key={i}>{e.node(f / q[2], x, y, back, q[2])}</g>; };
const drawPic = (cam: CamT, e: Pic3, i: number) => { const O = proj(cam, e.o), U = proj(cam, e.u), V = proj(cam, e.v); if (!O || !U || !V) return null;
  return <g key={i} opacity={e.op ?? 1} transform={`matrix(${(U[0] - O[0]) / e.w},${(U[1] - O[1]) / e.w},${(V[0] - O[0]) / e.h},${(V[1] - O[1]) / e.h},${O[0]},${O[1]})`}>{e.node}</g>; };
const drawList = (cam: CamT, els: El[]): React.ReactNode[] => els.map((e, i) => ({ e, i, d: depthOf(cam, e) })).sort((a, b) => ((a.e.layer ?? 1) - (b.e.layer ?? 1)) || (b.d - a.d))
  .map(({ e, i }) => e.k === 'p' ? drawPic(cam, e, i) : e.k === 'f' ? drawFace(cam, e, i) : e.k === 's' ? drawSprite(cam, e, i) : <g key={i}>{drawList(cam, e.faces)}</g>);
export const Scene3: React.FC<{ cam: CamT; els: El[] }> = ({ cam, els }) => <g>{drawList(cam, els)}</g>;

// ── строители граней ──
export const quad = (a: V3, b: V3, c: V3, d: V3, fill: string, x: Partial<Face3> = {}): Face3 => ({ k: 'f', pts: [a, b, c, d], fill, ...x });
// прямоугольник на плоскости: 'z' (стена фронтальная, z=const), 'x' (боковая стена, x=const), 'y' (пол/потолок/столешница)
export const rect = (pl: 'x' | 'y' | 'z', v: number, a0: number, a1: number, b0: number, b1: number, fill: string, x: Partial<Face3> = {}): Face3 => {
  const P = (a: number, b: number): V3 => pl === 'z' ? [a, b, v] : pl === 'x' ? [v, b, a] : [a, v, b];
  return quad(P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1), fill, x); };
// коробка (стол, шкаф): все 6 граней, тени граней — по направлению
export const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: { top: string; front: string; side: string; back?: string }, x: Partial<Face3> = {}): Face3[] => [
  rect('y', y1, x0, x1, z0, z1, c.top, x), rect('y', y0, x0, x1, z0, z1, c.side, x),
  rect('z', z0, x0, x1, y0, y1, c.front, x), rect('z', z1, x0, x1, y0, y1, c.back || c.front, x),
  rect('x', x0, z0, z1, y0, y1, c.side, x), rect('x', x1, z0, z1, y0, y1, c.side, x)];
export const group = (at: V3, faces: (Face3 | Sprite3)[]): Group3 => ({ k: 'g', at, faces });

// человек: рост h (м). Person: стоя стопа на y+1000·s, сидя — y+850·s; полный рост рисунка ≈ 1120 ед.
export const person = (who: Who, at: V3, o: { h?: number; face?: number; pose?: 'stand' | 'sit'; props?: (back: boolean) => any; t: number; seed?: number }): Sprite3 => ({
  k: 's', at, h: o.h ?? 1.55, face: o.face ?? 0, node: (ppm, x, y, back) => { const s = ppm * (o.h ?? 1.55) * (LOOKS[who].kid ? .86 : 1) / 1120; const sit = o.pose === 'sit';
    const P = o.props ? o.props(back) : {}; return <Person who={who} x={x} y={y - (sit ? 850 : 1000) * s} s={s} t={o.t} seed={o.seed ?? 1} pose={o.pose} backView={back} {...P} />; } });
