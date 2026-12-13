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

export type Face3 = { k: 'f'; pts: V3[]; fill: string; o?: number; stroke?: string; sw?: number; blur?: number; layer?: number; add?: boolean; depth?: number; noShade?: boolean; tex?: 'brick' | 'plaster' | 'wp' | 'tile' | 'wood' | 'asph'; texO?: number };
export type Sprite3 = { k: 's'; at: V3; h: number; node: (s: number, x: number, y: number, back: boolean, dist: number) => React.ReactNode; face?: number; layer?: number };
export type Group3 = { k: 'g'; at: V3; faces: (Face3 | Sprite3)[]; layer?: number };
// плоский рисунок на плоскости (стенд, плакат, цветок): o — левый верх, u — правый верх, v — левый низ (мир); w×h — единицы рисунка
export type Pic3 = { k: 'p'; o: V3; u: V3; v: V3; w: number; h: number; node: React.ReactNode; layer?: number; op?: number; flat?: boolean };
export type El = Face3 | Sprite3 | Group3 | Pic3;
export const pic = (o: V3, u: V3, v: V3, w: number, h: number, node: React.ReactNode, layer = 0): Pic3 => ({ k: 'p', o, u, v, w, h, node, layer });
// на стену z = const (вид со стороны +z → s=-1 отражает, чтобы читалось): x0..x1, y0..y1
// надпись/рисунок на плоскости (доска, вывеска, табло) — элемент сцены, сортируется по глубине вместе с людьми (не поверх них)
export const plane = (o: V3, u: V3, v: V3, w: number, h: number, node: React.ReactNode): Pic3 => ({ k: 'p', o, u, v, w, h, node, layer: 1, flat: true });
export const picZ = (z: number, x0: number, x1: number, y0: number, y1: number, w: number, node: React.ReactNode, facing: 1 | -1 = -1, layer = 1): Pic3 => {
  const h = w * (y1 - y0) / (x1 - x0); return facing === -1 ? pic([x0, y1, z], [x1, y1, z], [x0, y0, z], w, h, node, layer) : pic([x1, y1, z], [x0, y1, z], [x1, y0, z], w, h, node, layer); };

// глубина грани — средняя по вершинам (художник: дальнее раньше). layer: 0 стены/пол, 1 предметы и люди
const depthOf = (c: CamT, e: El): number => e.k === 'p' ? toCam(c, [(e.u[0] + e.v[0]) / 2, (e.u[1] + e.v[1]) / 2, (e.u[2] + e.v[2]) / 2])[2] : e.k === 'f' ? (e.depth ?? e.pts.reduce((s, p) => s + toCam(c, p)[2], 0) / e.pts.length) : toCam(c, e.at)[2];
const drawFace = (cam: CamT, e: Face3, i: number) => { CUR = cam; const q = clip(e.pts.map(p => toCam(cam, p))); if (q.length < 3) return null; const d = q.map(p => scr(cam, p)).map(([x, y], j) => `${j ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('') + 'Z';
  const base = <path key={i} d={d} fill={e.fill} opacity={e.o ?? 1} stroke={e.stroke} strokeWidth={e.sw} strokeLinejoin="round" style={{ ...(e.blur ? { filter: `blur(${e.blur}px)` } : {}), ...(e.add ? { mixBlendMode: 'screen' as any } : {}) }} />;
  // светотень как в с.1: вертикальные грани — свет сверху, темнее к полу; горизонтальные — темнее к краям
  const tx = e.tex && SHADE.on ? <path d={d} fill={`url(#r3t-${e.tex})`} opacity={(e.texO ?? 1) * (e.o ?? 1)} style={{ pointerEvents: 'none' }} /> : null;
  if (!SHADE.on || e.add || e.blur || (e.o ?? 1) < .95 || e.noShade || e.pts.length < 3) return base;
  const [a, b, c] = e.pts; const n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])];
  const L = Math.hypot(n[0], n[1], n[2]) || 1; const up = Math.abs(n[1]) / L;
  return <g key={i}>{base}{tx}<path d={d} fill={up > .7 ? 'url(#r3shH)' : 'url(#r3shV)'} opacity={SHADE.k * (e.o ?? 1)} style={{ pointerEvents: 'none' }} /></g>; };
export const SHADE = { on: true, k: 1 };
const ShadeDefs = () => <defs>
  <linearGradient id="r3shV" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff2d8" stopOpacity={.16} /><stop offset={.35} stopColor="#fff" stopOpacity={0} /><stop offset={.75} stopColor="#000" stopOpacity={.08} /><stop offset={1} stopColor="#140a04" stopOpacity={.3} /></linearGradient>
  <radialGradient id="r3shH" cx={.5} cy={.6} r={.75}><stop offset={0} stopColor="#fff2d8" stopOpacity={.08} /><stop offset={.55} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#140a04" stopOpacity={.32} /></radialGradient>
  {/* фактуры (экранные, под фронтальные камеры 2D): кирпич, штукатурка, обои с узором, плитка, доски, асфальт */}
  <pattern id="r3t-brick" width={64} height={28} patternUnits="userSpaceOnUse"><rect width={64} height={28} fill="#000" opacity={0} /><path d="M0,.5H64M0,14.5H64M.5,0V14M32.5,14V28" stroke="#1a0c06" strokeWidth={2} opacity={.28} /><rect x={3} y={3} width={24} height={4} fill="#fff" opacity={.05} /><rect x={36} y={17} width={22} height={4} fill="#fff" opacity={.05} /><rect x={8} y={18} width={18} height={8} fill="#000" opacity={.07} /></pattern>
  <filter id="r3noise" x={0} y={0} width={1} height={1}><feTurbulence type="fractalNoise" baseFrequency={.9} numOctaves={2} seed={3} /><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .06  0 0 0 0 .03  0 0 0 .55 -.18" /></filter>
  <filter id="r3blot" x={0} y={0} width={1} height={1}><feTurbulence type="fractalNoise" baseFrequency={.012} numOctaves={3} seed={7} /><feColorMatrix values="0 0 0 0 .12  0 0 0 0 .07  0 0 0 0 .03  0 0 0 .9 -.32" /></filter>
  <pattern id="r3t-plaster" width={540} height={540} patternUnits="userSpaceOnUse"><rect width={540} height={540} filter="url(#r3blot)" opacity={.3} /><rect width={540} height={540} filter="url(#r3noise)" opacity={.35} /></pattern>
  <pattern id="r3t-asph" width={300} height={300} patternUnits="userSpaceOnUse"><rect width={300} height={300} filter="url(#r3noise)" /><rect width={300} height={300} filter="url(#r3blot)" opacity={.7} /></pattern>
  <pattern id="r3t-wp" width={60} height={84} patternUnits="userSpaceOnUse"><path d="M30,8 q10,15 0,30 q-10,15 0,30" fill="none" stroke="#5a3418" strokeWidth={2.2} opacity={.16} /><circle cx={0} cy={42} r={3.5} fill="#5a3418" opacity={.14} /><circle cx={60} cy={42} r={3.5} fill="#5a3418" opacity={.14} /></pattern>
  <pattern id="r3t-tile" width={56} height={22} patternUnits="userSpaceOnUse"><path d="M0,.5H56M.5,0V11M28.5,11V22M0,11.5H56" stroke="#000" strokeWidth={1.6} opacity={.3} /><rect x={4} y={3} width={18} height={3} fill="#fff" opacity={.05} /></pattern>
  <pattern id="r3t-wood" width={180} height={24} patternUnits="userSpaceOnUse"><path d="M0,.5H180M.5,0V24M90.5,12V24M0,12.5H180" stroke="#1a0c06" strokeWidth={1.6} opacity={.3} /><path d="M10,6 q40,-3 70,1 M100,18 q30,3 70,-1" stroke="#1a0c06" strokeWidth={1} fill="none" opacity={.14} /><rect x={92} y={13} width={86} height={10} fill="#fff" opacity={.04} /></pattern>
  <radialGradient id="r3cs"><stop offset={0} stopColor="#000" stopOpacity={.55} /><stop offset={.6} stopColor="#000" stopOpacity={.22} /><stop offset={1} stopColor="#000" stopOpacity={0} /></radialGradient>
</defs>;
const drawSprite = (cam: CamT, e: Sprite3, i: number) => { CUR = cam; const q = toCam(cam, e.at); if (q[2] < nearOf() + .28) return null; const [x, y] = scr(cam, q); const fc = flatCam(cam); const f = fc.f || 900;
  const yaw = ((fc.yaw || 0) - (e.face ?? 0)) % 360; const back = Math.cos(yaw * Math.PI / 180) > .3;
  const ppm = f / q[2];
  return <g key={i}>{SHADE.on && <ellipse cx={x} cy={y} rx={ppm * .42} ry={ppm * .1} fill="url(#r3cs)" />}{e.node(ppm, x, y, back, q[2])}</g>; };
const drawPic = (cam: CamT, e: Pic3, i: number) => { const O = proj(cam, e.o), U = proj(cam, e.u), V = proj(cam, e.v); if (!O || !U || !V) return null;
  const sc = Math.hypot(U[0] - O[0], U[1] - O[1]) / e.w; const px = (k: number) => (k / sc).toFixed(2); // тень предмета на стене (в пикселях экрана)
  return <g key={i} opacity={e.op ?? 1} transform={`matrix(${(U[0] - O[0]) / e.w},${(U[1] - O[1]) / e.w},${(V[0] - O[0]) / e.h},${(V[1] - O[1]) / e.h},${O[0]},${O[1]})`} style={SHADE.on && !e.flat ? { filter: `drop-shadow(${px(3)}px ${px(6)}px ${px(5)}px rgba(20,10,4,.38))` } : undefined}>{e.node}</g>; };
// автопроверка слоёв (2026-12-13, «элементы не по слою впереди»): ближний предмет не должен оказаться ПОД дальним из-за layer.
// Пишет в лог LAYER <ближний> под <дальний>; ловит scripts/layercheck.mjs (в precheck).
const nameOf = (e: El): string => { const n: any = (e as any).node; const nm = (x: any): string => x?.type?.displayName || x?.type?.name || (typeof x?.type === 'string' ? nm(Array.isArray(x.props?.children) ? x.props.children[0] : x.props?.children) || '' : '');
  return e.k === 'p' ? (e as any).tag || nm(n) || 'pic' : e.k === 's' ? (e as any).tag || 'person' : e.k === 'f' ? `грань ${(e as any).fill}` : (e as any).tag || 'group'; };
const bboxOf = (c: CamT, e: El): number[] | null => { let pts: ([number, number] | null)[] = [];
  if (e.k === 'p') { const w: V3 = [e.u[0] + e.v[0] - e.o[0], e.u[1] + e.v[1] - e.o[1], e.u[2] + e.v[2] - e.o[2]]; pts = [proj(c, e.o), proj(c, e.u), proj(c, e.v), proj(c, w)]; }
  else if (e.k === 's') { const q = toCam(c, e.at); if (q[2] < .3) return null; const [x, y] = scr(c, q); const ppm = (flatCam(c).f || 900) / q[2]; return [x - ppm * .3, y - ppm * e.h, x + ppm * .3, y]; }
  else if (e.k === 'f') pts = e.pts.map(p => proj(c, p));
  else if (e.k === 'g') e.faces.forEach(f => { if (f.k === 'f') f.pts.forEach(p => pts.push(proj(c, p))); });
  const ok = pts.filter(Boolean) as [number, number][]; if (ok.length < 2) return null;
  return [Math.min(...ok.map(p => p[0])), Math.min(...ok.map(p => p[1])), Math.max(...ok.map(p => p[0])), Math.max(...ok.map(p => p[1]))]; };
const seenL = new Set<string>();
const layerCheck = (cam: CamT, list: { e: El; d: number }[]) => { const L = list.filter(x => x.e.k !== 'f' ? (x.e.layer ?? 1) < 2 : (x.e.layer ?? 1) === 2 && !x.e.add && !x.e.blur && (x.e.o ?? 1) >= .5).map(x => ({ ...x, b: bboxOf(cam, x.e), l: x.e.layer ?? 1 }))
    .filter(x => x.b && (x.b[2] - x.b[0]) * (x.b[3] - x.b[1]) < 1080 * 1920 * .3 && x.b[2] > 0 && x.b[0] < 1080 && x.b[3] > 0 && x.b[1] < 1920);
  for (const a of L) for (const b of L) { if (a.l >= b.l || a.d > b.d - .6) continue; // a нарисован раньше (ниже), но a БЛИЖЕ b
    const ox = Math.min(a.b![2], b.b![2]) - Math.max(a.b![0], b.b![0]), oy = Math.min(a.b![3], b.b![3]) - Math.max(a.b![1], b.b![1]); if (ox < 12 || oy < 12) continue;
    const m = `LAYER ${nameOf(a.e)} (${a.d.toFixed(1)} м) под ${nameOf(b.e)} (${b.d.toFixed(1)} м)`; if (!seenL.has(m)) { seenL.add(m); console.warn(m); } } };
const drawList = (cam: CamT, els: El[]): React.ReactNode[] => { const list = els.map((e, i) => ({ e, i, d: depthOf(cam, e) })).sort((a, b) => ((a.e.layer ?? 1) - (b.e.layer ?? 1)) || (b.d - a.d)); layerCheck(cam, list); return list
  .map(({ e, i }) => e.k === 'p' ? drawPic(cam, e, i) : e.k === 'f' ? drawFace(cam, e, i) : e.k === 's' ? drawSprite(cam, e, i) : <g key={i}>{drawList(cam, e.faces)}</g>); };
export const Scene3: React.FC<{ cam: CamT; els: El[] }> = ({ cam, els }) => <g><ShadeDefs />{drawList(cam, els)}</g>;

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
