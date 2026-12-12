// филлер «Одна галочка»: интерьер как 3D-сцена из плоских граней. Одна комната → любые ракурсы (общий и крупный план из ОДНОГО рисунка).
// Мир: X — вправо (м), Y — вверх (м), Z — вглубь. Камера {x,y,z,yaw,pitch,f}. Грани — многоугольники; люди — Person в точке пола.
import React from 'react';
import { Person, Who, LOOKS } from '../s1/rig';

export type V3 = [number, number, number];
export type CamT = { x: number; y: number; z: number; yaw?: number; pitch?: number; f?: number; cx?: number; cy?: number };
const NEAR = .12;
export const toCam = (c: CamT, p: V3): V3 => {
  const yaw = (c.yaw || 0) * Math.PI / 180, pit = (c.pitch || 0) * Math.PI / 180;
  let x = p[0] - c.x, y = p[1] - c.y, z = p[2] - c.z;
  const cs = Math.cos(yaw), sn = Math.sin(yaw); [x, z] = [x * cs - z * sn, x * sn + z * cs];
  const cp = Math.cos(pit), sp = Math.sin(pit); [y, z] = [y * cp - z * sp, y * sp + z * cp];
  return [x, y, z];
};
export const scr = (c: CamT, q: V3): [number, number] => { const f = c.f || 900; return [(c.cx ?? 540) + f * q[0] / q[2], (c.cy ?? 900) - f * q[1] / q[2]]; };
export const proj = (c: CamT, p: V3) => { const q = toCam(c, p); return q[2] > NEAR ? scr(c, q) : null; };
// отсечение по ближней плоскости
const clip = (pts: V3[]): V3[] => { const out: V3[] = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length];
  const ia = a[2] > NEAR, ib = b[2] > NEAR; if (ia) out.push(a);
  if (ia !== ib) { const k = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, NEAR]); } } return out; };

export type Face3 = { k: 'f'; pts: V3[]; fill: string; o?: number; stroke?: string; sw?: number; blur?: number; layer?: number; add?: boolean; depth?: number };
export type Sprite3 = { k: 's'; at: V3; h: number; node: (s: number, x: number, y: number, back: boolean, dist: number) => React.ReactNode; face?: number; layer?: number };
export type Group3 = { k: 'g'; at: V3; faces: (Face3 | Sprite3)[]; layer?: number };
export type El = Face3 | Sprite3 | Group3;

// глубина грани — средняя по вершинам (художник: дальнее раньше). layer: 0 стены/пол, 1 предметы и люди
const depthOf = (c: CamT, e: El): number => e.k === 'f' ? (e.depth ?? e.pts.reduce((s, p) => s + toCam(c, p)[2], 0) / e.pts.length) : toCam(c, e.at)[2];
const drawFace = (cam: CamT, e: Face3, i: number) => { const q = clip(e.pts.map(p => toCam(cam, p))); if (q.length < 3) return null; const d = q.map(p => scr(cam, p)).map(([x, y], j) => `${j ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('') + 'Z';
  return <path key={i} d={d} fill={e.fill} opacity={e.o ?? 1} stroke={e.stroke} strokeWidth={e.sw} strokeLinejoin="round" style={{ ...(e.blur ? { filter: `blur(${e.blur}px)` } : {}), ...(e.add ? { mixBlendMode: 'screen' as any } : {}) }} />; };
const drawSprite = (cam: CamT, e: Sprite3, i: number) => { const q = toCam(cam, e.at); if (q[2] < .4) return null; const [x, y] = scr(cam, q); const f = cam.f || 900;
  const yaw = ((cam.yaw || 0) - (e.face ?? 0)) % 360; const back = Math.cos(yaw * Math.PI / 180) > .3;
  return <g key={i}>{e.node(f / q[2], x, y, back, q[2])}</g>; };
const drawList = (cam: CamT, els: El[]): React.ReactNode[] => els.map((e, i) => ({ e, i, d: depthOf(cam, e) })).sort((a, b) => ((a.e.layer ?? 1) - (b.e.layer ?? 1)) || (b.d - a.d))
  .map(({ e, i }) => e.k === 'f' ? drawFace(cam, e, i) : e.k === 's' ? drawSprite(cam, e, i) : <g key={i}>{drawList(cam, e.faces)}</g>);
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
