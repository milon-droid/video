// «Блэкаут» — единая система рук (2026-12-03, ТЗ HAND_ANIMATION_FIX). Подробно: projects/blackout/hands.md
// ArmRig: плечо → локоть → запястье → кисть. Длины фиксированы на персонажа, локоть по направлению hint (без переворота),
// досягаемость ограничена (рука не выпрямляется в линию и не растягивается), запястье в пределах ±65° от предплечья.
// HandPose: кисть — маленькая 3D-модель (ладонь-коробка, 4 пальца × 2 фаланги, большой палец из ладони), проекция под ракурс.
// GripAnchor: где лежит предмет и на какой глубине; части кисти глубже предмета рисуются за ним, остальные — перед ним.
import { NoodleCup } from './props';
import React from 'react';
import { clamp, lerp, mix, noise } from '../anim';
import { Cel, LT } from './rig';
import { Hand2 } from './hand2';
import { Hand3, hasPeep } from './hand3';
import { Hand4, hasSprite } from './hand4';

export type HandPose = 'relaxed' | 'fist' | 'open_palm' | 'stop' | 'presenting' | 'point_up' | 'point_down' | 'point_side' | 'thumbs_up' | 'hip_rest'
  | 'phone_grip' | 'phone_tap' | 'paper_grip' | 'remote_grip' | 'cup_grip' | 'bowl_support' | 'watch_check' | 'pinch'
  | 'smooth_cloth' | 'tv_point' | 'watch_tap' | 'wave'; // v2 (hand2.tsx); в v1 — ближайшие старые позы
export type HandView = 'palm' | 'back' | 'side' | '3q' | number;
export type ItemKind = 'phone' | 'phoneScreen' | 'paper' | 'remote' | 'cup' | 'bowl';
export const HAND_POSES: HandPose[] = ['relaxed', 'fist', 'open_palm', 'stop', 'presenting', 'point_up', 'point_down', 'point_side', 'thumbs_up', 'hip_rest',
  'phone_grip', 'phone_tap', 'paper_grip', 'remote_grip', 'cup_grip', 'bowl_support', 'watch_check', 'pinch', 'smooth_cloth', 'tv_point', 'watch_tap', 'wave'];

// палец: [разведение°, сгиб 1-й фаланги°, сгиб 2-й°]; большой: ab — отведение от указательного°, op — к ладони°, c — сгиб 0…1
type F = [number, number, number];
type PoseDef = { f: [F, F, F, F]; th: { ab: number; op: number; c: number }; view: number; wrist?: number; grip?: { x: number; y: number; rot: number; z: number } };
const fist: F = [0, 88, 100];
export const POSES: Record<HandPose, PoseDef> = {
  relaxed: { f: [[-3, 22, 28], [0, 26, 32], [3, 30, 34], [7, 34, 36]], th: { ab: 22, op: 35, c: .3 }, view: 115 },
  fist: { f: [fist, fist, fist, fist], th: { ab: 8, op: 62, c: .85 }, view: 60 },
  open_palm: { f: [[-12, 4, 4], [-3, 2, 3], [5, 3, 4], [13, 5, 6]], th: { ab: 48, op: 12, c: .05 }, view: 0 },
  stop: { f: [[-6, 0, 0], [-1, 0, 0], [4, 0, 0], [9, 2, 2]], th: { ab: 30, op: 10, c: 0 }, view: 0, wrist: -10 },
  presenting: { f: [[-10, 12, 10], [-2, 14, 12], [6, 16, 14], [14, 18, 16]], th: { ab: 50, op: 0, c: .1 }, view: 25 },
  point_up: { f: [[0, 0, 0], fist, fist, fist], th: { ab: 10, op: 60, c: .8 }, view: 70 },
  point_down: { f: [[0, 0, 0], fist, fist, fist], th: { ab: 10, op: 60, c: .8 }, view: 110 },
  point_side: { f: [[0, 0, 0], fist, fist, fist], th: { ab: 10, op: 60, c: .8 }, view: 80 },
  thumbs_up: { f: [fist, fist, fist, fist], th: { ab: 88, op: -5, c: 0 }, view: 75 },
  hip_rest: { f: [[-4, 18, 20], [0, 20, 22], [4, 22, 24], [8, 24, 26]], th: { ab: 42, op: -20, c: .1 }, view: 180, wrist: 25 },
  // v11: как на фото пользователя — ладонь за телефоном, пальцы ложатся на край корпуса спереди, большой палец с другого края
  phone_grip: { f: [[-4, 38, 46], [-1, 40, 48], [2, 42, 50], [6, 46, 52]], th: { ab: 34, op: 60, c: .25 }, view: 180, grip: { x: .95, y: 1.5, rot: 90, z: -.5 } },
  phone_tap: { f: [[0, 8, 6], fist, fist, fist], th: { ab: 12, op: 60, c: .7 }, view: 150 },
  paper_grip: { f: [[-4, 14, 10], [0, 16, 12], [4, 18, 14], [8, 22, 16]], th: { ab: 30, op: 40, c: .15 }, view: 25, grip: { x: .15, y: 1.0, rot: 8, z: -.1 } },
  remote_grip: { f: [[-4, 38, 46], [-1, 40, 48], [2, 42, 50], [6, 46, 52]], th: { ab: 34, op: 60, c: .25 }, view: 180, grip: { x: .6, y: 1.18, rot: 90, z: -.5 } }, // v11: как телефон — кулак держит только нижний конец пульта
  cup_grip: { f: [[-2, 70, 60], [0, 72, 62], [2, 74, 64], [4, 76, 66]], th: { ab: 20, op: 45, c: .3 }, view: 95, grip: { x: -.05, y: .8, rot: 90, z: .45 } },
  bowl_support: { f: [[-6, 18, 14], [-2, 16, 12], [2, 18, 14], [6, 20, 16]], th: { ab: 40, op: 10, c: .1 }, view: 10, grip: { x: 0, y: .95, rot: 0, z: .6 } },
  watch_check: { f: [[-3, 24, 26], [0, 26, 28], [3, 30, 30], [6, 32, 32]], th: { ab: 25, op: 35, c: .25 }, view: 175, wrist: -12 },
  pinch: { f: [[0, 42, 34], [0, 70, 80], [2, 78, 86], [4, 84, 90]], th: { ab: 32, op: 52, c: .25 }, view: 45 },
  smooth_cloth: { f: [[-4, 10, 10], [0, 8, 8], [4, 10, 10], [8, 12, 12]], th: { ab: 36, op: 0, c: .05 }, view: 180 },
  tv_point: { f: [[0, 0, 0], fist, fist, fist], th: { ab: 10, op: 60, c: .8 }, view: 80 },
  watch_tap: { f: [[0, 8, 6], fist, fist, fist], th: { ab: 12, op: 60, c: .7 }, view: 100 },
  wave: { f: [[-12, 4, 4], [-3, 2, 3], [5, 3, 4], [13, 5, 6]], th: { ab: 48, op: 12, c: .05 }, view: 8 },
};
// v2-кисть (hand2.tsx) включается переключателем; по умолчанию серия рисуется v1, пока v2 не одобрена
export let HAND_V = 1; export const setHandV = (v: number) => { HAND_V = v; };
const viewDeg = (v: HandView | undefined, d: number) => v == null ? d : typeof v === 'number' ? v : { palm: 0, back: 180, side: 90, '3q': 45 }[v];

// ── кисть: 3D-модель → 2D. Начало — запястье, пальцы вдоль +y, большой палец со стороны +x (до зеркала), +z — сторона ладони ──
type P3 = [number, number, number];
type Part = { d: number; el: React.ReactNode };
export const Hand: React.FC<{ pose: HandPose; view?: HandView; flip: number; k: number; lt: LT; skin: string; item?: React.ReactNode; detail?: boolean; curlAdd?: number }> =
  ({ pose, view, flip, k, lt, skin, item, detail, curlAdd = 0 }) => {
  const P = POSES[pose]; const phi = viewDeg(view, P.view) / 57.3; const cs = Math.cos(phi), sn = Math.sin(phi);
  const W = 40 * k, L = 44 * k, T = 17 * k, fw = 10.5 * k;
  const pr = ([x, y, z]: P3): [number, number, number] => [flip * (x * cs + z * sn), y, -x * sn + z * cs]; // экран x, y, глубина (к зрителю +)
  const lit = lt.lit(skin), sh = lt.sh(skin), ink = mix(sh, '#120814', .45);
  const parts: Part[] = [];
  // ладонь: коробка → выпуклая оболочка проекции, края скруглены обводкой того же цвета
  const box: P3[] = []; // ладонь: сечения-эллипсы — у запястья уже, у костяшек шире, край у пальцев скруглён
  for (const [y, wf, tf] of [[-5 * k, .74, .8], [L * .45, .96, 1], [L - 4 * k, 1, .92], [L + 3 * k, .86, .7]] as [number, number, number][])
    for (let q = 0; q < 12; q++) { const a = q / 12 * Math.PI * 2; box.push([Math.cos(a) * W / 2 * wf, y, Math.sin(a) * T / 2 * tf]); }
  const hull = (pts: [number, number][]) => { const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo: [number, number][] = [], up: [number, number][] = []; for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (const q of [...p].reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); } return [...lo.slice(0, -1), ...up.slice(0, -1)]; };
  const ph = hull(box.map(b => { const [x, y] = pr(b); return [x, y]; }));
  const facing = cs; // >0 — видна ладонь, <0 — тыльная сторона
  parts.push({ d: 0, el: <g key="palm"><path d={`M${ph.map(p => p.join(',')).join(' L')}Z`} fill={lit} stroke={lit} strokeWidth={4 * k} strokeLinejoin="round" />
    <path d={`M${ph.map(p => p.join(',')).join(' L')}Z`} fill="none" stroke={ink} strokeWidth={1.6 * k} strokeLinejoin="round" opacity={.55} />
    {facing > .3 && <path d={`M${flip * W * .3 * cs},${L * .35} Q${flip * 2 * k * cs},${L * .6} ${-flip * W * .35 * cs},${L * .78}`} stroke={sh} strokeWidth={2 * k} fill="none" opacity={.6} />}
    {facing < -.3 && detail && [-.3, -.1, .1, .3].map((u, i) => <circle key={i} cx={flip * u * W * cs * -1} cy={L - 3 * k} r={2.2 * k} fill={sh} opacity={.5} />)}</g> });
  // пальцы
  const lens = [40, 44, 41, 33].map(v => v * k), xs = [.36, .12, -.12, -.36].map(v => v * W);
  P.f.forEach(([sp, c1d, c2d], i) => { const c1 = clamp(c1d + curlAdd, 0, 95) / 57.3, c2 = clamp(c2d + curlAdd, 0, 105) / 57.3, s = sp / 57.3; const l1 = lens[i] * .56, l2 = lens[i] * .44;
    const b: P3 = [xs[i], L - 2 * k, 0]; const dir1: P3 = [Math.sin(s) * Math.cos(c1), Math.cos(s) * Math.cos(c1), Math.sin(c1)];
    const j: P3 = [b[0] + dir1[0] * l1, b[1] + dir1[1] * l1, b[2] + dir1[2] * l1]; const c = c1 + c2; const dir2: P3 = [Math.sin(s) * Math.cos(c), Math.cos(s) * Math.cos(c), Math.sin(c)];
    const tp: P3 = [j[0] + dir2[0] * l2, j[1] + dir2[1] * l2, j[2] + dir2[2] * l2];
    const [bx, by, bd] = pr(b), [jx, jy, jd] = pr(j), [tx, ty, td] = pr(tp); const w = fw * (i === 3 ? .86 : 1);
    const seg = (ax: number, ay: number, cx: number, cy: number, ww: number, key: string) => <g key={key}><path d={`M${ax},${ay} L${cx},${cy}`} stroke={ink} strokeWidth={ww + 2.6 * k} strokeLinecap="round" />
      <path d={`M${ax},${ay} L${cx},${cy}`} stroke={lit} strokeWidth={ww} strokeLinecap="round" /></g>;
    parts.push({ d: (bd + jd) / 2 + .01 * i, el: seg(bx, by, jx, jy, w, 'f1' + i) });
    parts.push({ d: (jd + td) / 2 + .01 * i, el: <g key={'f2' + i}>{seg(jx, jy, tx, ty, w * .94, 'g' + i)}{detail && td > bd && <ellipse cx={tx - (tx - jx) * .25} cy={ty - (ty - jy) * .25} rx={w * .28} ry={w * .2} fill="#fff" opacity={.25} />}</g> });
  });
  // большой палец: растёт из ладони (основание — внутри ладони), две фаланги
  { const ab = P.th.ab / 57.3, op = P.th.op / 57.3; const b: P3 = [W * .42, 10 * k, T * .25]; const d1: P3 = [Math.sin(ab) * Math.cos(op), Math.cos(ab) * Math.cos(op), Math.sin(op)];
    const j: P3 = [b[0] + d1[0] * 22 * k, b[1] + d1[1] * 22 * k, b[2] + d1[2] * 22 * k]; const cc = P.th.c;
    let d2: P3 = [d1[0] - cc * .9, d1[1] + cc * .15, d1[2] + cc * .8]; const n = Math.hypot(...d2); d2 = [d2[0] / n, d2[1] / n, d2[2] / n];
    const tp: P3 = [j[0] + d2[0] * 18 * k, j[1] + d2[1] * 18 * k, j[2] + d2[2] * 18 * k]; const r0: P3 = [W * .2, 2 * k, T * .2];
    const [ax, ay] = pr(r0), [bx, by, bd] = pr(b), [jx, jy, jd] = pr(j), [tx, ty, td] = pr(tp);
    parts.push({ d: (bd + jd + td) / 3 + .02, el: <g key="th"><path d={`M${ax},${ay} L${bx},${by} L${jx},${jy} L${tx},${ty}`} stroke={ink} strokeWidth={fw * 1.25 + 2.6 * k} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M${ax},${ay} L${bx},${by} L${jx},${jy}`} stroke={lit} strokeWidth={fw * 1.45} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M${bx},${by} L${jx},${jy} L${tx},${ty}`} stroke={lit} strokeWidth={fw * 1.18} strokeLinecap="round" strokeLinejoin="round" fill="none" /></g> }); }
  // предмет в точке хвата
  if (item) { const g = P.grip || { x: 0, y: 1.1, rot: 0, z: .5 }; const [gx, gy, gd] = pr([g.x * W, g.y * L, g.z * T]);
    parts.push({ d: gd, el: <g key="item" transform={`translate(${gx},${gy}) rotate(${g.rot * flip})`}>{item}</g> }); }
  parts.sort((a, b) => a.d - b.d);
  // v11: телефон в кулаке — порядок слоёв как в жизни: ладонь и большой палец за корпусом, пальцы поверх края корпуса
  if ((pose === 'phone_grip' || pose === 'remote_grip') && item) { const rank = (el: any) => el.key === 'palm' ? 0 : el.key === 'th' ? 1 : el.key === 'item' ? 2 : 3;
    return <g>{parts.map(p => p.el).sort((a, b) => rank(a) - rank(b))}</g>; }
  return <g>{parts.map(p => p.el)}</g>;
};

export const HandVCtx = React.createContext<number | null>(null); // версия кисти для поддерева (сравнения «было/стало»)
const HandX: React.FC<React.ComponentProps<typeof Hand> & { abs?: number; fore?: [number, number, number, number] }> = ({ abs, fore, ...p }) => { const v = React.useContext(HandVCtx) ?? HAND_V;
  return v === 0 ? null : v === 6 ? <Hand2 {...p} one fore={fore} abs={abs} /> : v === 50 ? (hasSprite(p.pose, 5) ? <Hand4 {...p} abs={abs} set={5} ghost /> : null) : v >= 4 && hasSprite(p.pose, v) ? <Hand4 {...p} abs={abs} set={v} /> : v === 3 && hasPeep(p.pose) ? <Hand3 {...p} /> : v >= 2 ? <Hand2 {...p} /> : <Hand {...p} />; };

// ── сегмент руки: сужение к локтю и запястью, утолщение у дельты / мышцы предплечья ──
export const taper = (ax: number, ay: number, bx: number, by: number, ra: number, rm: number, rb: number, m = .32, capA = 1, capB = 1) => {
  const a = Math.atan2(by - ay, bx - ax), nx = -Math.sin(a), ny = Math.cos(a); const mx = lerp(ax, bx, m), my = lerp(ay, by, m);
  const c = (s: number) => [2 * (mx + nx * rm * s) - ((ax + nx * ra * s) + (bx + nx * rb * s)) / 2, 2 * (my + ny * rm * s) - ((ay + ny * ra * s) + (by + ny * rb * s)) / 2];
  const [c1x, c1y] = c(1), [c2x, c2y] = c(-1);
  return `M${ax + nx * ra},${ay + ny * ra} Q${c1x},${c1y} ${bx + nx * rb},${by + ny * rb} A${rb * capB},${rb} ${a * 57.2958} 0 0 ${bx - nx * rb},${by - ny * rb} Q${c2x},${c2y} ${ax - nx * ra},${ay - ny * ra} A${ra * capA},${ra} ${a * 57.2958} 0 0 ${ax + nx * ra},${ay + ny * ra}Z`; };

// ── IK: локоть выбирается по направлению hint; досягаемость ограничена ──
export const solveArm = (sx: number, sy: number, tx: number, ty: number, L1: number, L2: number, pole: [number, number]) => {
  let dx = tx - sx, dy = ty - sy; let d = Math.hypot(dx, dy) || 1; const dMax = (L1 + L2) * .965, dMin = Math.sqrt(L1 * L1 + L2 * L2 - 2 * L1 * L2 * Math.cos(.62));
  const dd = clamp(d, dMin, dMax); const wx = sx + dx / d * dd, wy = sy + dy / d * dd; const a = Math.atan2(dy, dx);
  const b = Math.acos(clamp((L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd), -1, 1));
  // сторона локтя — по hint, но без скачка: около линии переключения локоть плавно уходит «в глубину» (рука в ракурсе, предплечье короче в проекции)
  // локоть отворачивается от полюса. Полюс по умолчанию — сбоку от плеча со стороны тела (см. ArmRig): линия переключения —
  // рука, вытянутая горизонтально наружу (там обе стороны локтя естественны), а не опущенная/поднятая рука.
  const mx = (sx + wx) / 2 - pole[0], my = (sy + wy) / 2 - pole[1];
  const nx = -Math.sin(a), ny = Math.cos(a); const side = (nx * mx + ny * my) / (Math.hypot(mx, my) || 1);
  const sgn = Math.tanh(side / .3); const foot = lerp(dd * L1 / (L1 + L2), L1 * Math.cos(b), Math.abs(sgn)); const h = L1 * Math.sin(b) * sgn;
  const ux = Math.cos(a), uy = Math.sin(a); const e: [number, number] = [sx + ux * foot - uy * h, sy + uy * foot + ux * h];
  return { e, w: [wx, wy] as [number, number], reach: d / (L1 + L2) };
};

// ── предметы (в системе кисти: центр в точке хвата, длинная ось — вдоль y предмета) ──
export const Item: React.FC<{ kind: ItemKind; k: number; on?: number; glow?: string; lt: LT }> = ({ kind, k, on = 1, glow = '#bfe2ff', lt }) => {
  if (kind === 'phone') return <g><rect x={-27 * k} y={-55 * k} width={54 * k} height={110 * k} rx={9 * k} fill="#15171d" stroke="#3a3d46" strokeWidth={2 * k} />
    <rect x={-20 * k} y={-48 * k} width={16 * k} height={24 * k} rx={5 * k} fill="#22252e" /><circle cx={-12 * k} cy={-42 * k} r={4 * k} fill="#0a0b0f" /><circle cx={-12 * k} cy={-31 * k} r={4 * k} fill="#0a0b0f" />
    <rect x={-27 * k} y={-55 * k} width={54 * k} height={110 * k} rx={9 * k} fill="none" stroke={glow} strokeWidth={2.5 * k} opacity={.25 * on} /></g>;
  if (kind === 'phoneScreen') return <g><rect x={-27 * k} y={-55 * k} width={54 * k} height={110 * k} rx={9 * k} fill="#101218" stroke="#3a3d46" strokeWidth={2 * k} />
    <rect x={-23 * k} y={-50 * k} width={46 * k} height={100 * k} rx={6 * k} fill="#1a2236" /><rect x={-23 * k} y={-50 * k} width={46 * k} height={100 * k} rx={6 * k} fill={glow} opacity={.1 * on} /></g>;
  if (kind === 'paper') return <g><rect x={-62 * k} y={-30 * k} width={124 * k} height={164 * k} fill={lt.lit('#f4f1ea')} stroke={lt.sh('#d8d2c4')} strokeWidth={2 * k} />
    {[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x={-48 * k} y={(-10 + i * 20) * k} width={(i % 2 ? 70 : 92) * k} height={5 * k} fill="#9a968c" opacity={.6} />)}</g>;
  if (kind === 'remote') return <g transform={`translate(0,${-14 * k})`}><rect x={-14 * k} y={-70 * k} width={28 * k} height={130 * k} rx={10 * k} fill="#1c1d22" stroke="#3a3b42" strokeWidth={2 * k} />
    <circle cx={0} cy={-56 * k} r={5 * k} fill="#d23b3b" />{[0, 1, 2].map(i => <rect key={i} x={-8 * k} y={(-40 + i * 14) * k} width={16 * k} height={7 * k} rx={2 * k} fill="#4a4c55" />)}</g>;
  if (kind === 'cup') return <g><path d={`M${-30 * k},${-40 * k} L${30 * k},${-40 * k} L${25 * k},${40 * k} L${-25 * k},${40 * k}Z`} fill={lt.lit('#d8dde6')} stroke={lt.sh('#b8bdc6')} strokeWidth={2 * k} />
    <path d={`M${30 * k},${-22 * k} q${22 * k},0 ${20 * k},${26 * k} q${-2 * k},${16 * k} ${-22 * k},${14 * k}`} stroke={lt.lit('#d8dde6')} strokeWidth={7 * k} fill="none" /></g>;
  const b = k * .55; return <g transform={`translate(0,${-40 * b})`}><NoodleCup t={0} k={b * .43} fork={false} steam={false} /></g>;
};

// ── часы на запястье: ремешок огибает руку, корпус на тыльной стороне ──
export const Watch: React.FC<{ kind: 'smart' | 'classic'; r: number; k: number; face: number; on?: boolean }> = ({ kind, r, k, face, on }) => (<g>
  <rect x={-r - 1.5 * k} y={-8 * k} width={2 * r + 3 * k} height={16 * k} rx={4 * k} fill={kind === 'smart' ? '#101218' : '#5a3a22'} />
  {face > .15 && (kind === 'smart' ? <g transform={`scale(${face},1)`}><rect x={-20 * k} y={-17 * k} width={40 * k} height={34 * k} rx={9 * k} fill="#0d0f14" /><rect x={-15 * k} y={-12 * k} width={30 * k} height={24 * k} rx={6 * k} fill={on ? '#3b6dff' : '#1b2a55'} /></g>
    : <g transform={`scale(${face},1)`}><circle r={15 * k} fill="#d8c08a" stroke="#6a5030" strokeWidth={3 * k} /><circle r={11 * k} fill="#f6efe0" /><path d={`M0,0 L0,${-8 * k} M0,0 L${6 * k},${3 * k}`} stroke="#222" strokeWidth={1.6 * k} /></g>)}</g>);

export type ArmSpec = { hand: [number, number]; pose?: HandPose; view?: HandView; hint?: [number, number]; aim?: number; wrist?: number; item?: ItemKind | React.ReactNode; /** v11: поворот предмета в кисти (180 — телефон камерой вверх у уха) */ itemRot?: number;
  itemOn?: number; glow?: string; behind?: boolean; watch?: 'smart' | 'classic'; watchOn?: boolean; curlAdd?: number;
  /** устар.: grip/bend из старого рига — переводятся в pose/hint */ grip?: 'open' | 'fist' | 'phone' | 'hold' | 'point'; bend?: number };
const LEGACY: Record<string, HandPose> = { open: 'open_palm', fist: 'fist', phone: 'phone_grip', hold: 'relaxed', point: 'point_side' };

// ── рука целиком ──
export const ArmRig: React.FC<{ A: ArmSpec; sx: number; shoulder: [number, number]; L1: number; L2: number; r: number; sleeve: string; skin: string; skinArm?: boolean;
  lt: LT; k: () => string; t: number; seed: string; talk?: boolean; detail?: boolean }> = ({ A, sx, shoulder, L1, L2, r, sleeve, skin, skinArm, lt, k, t, seed, talk, detail }) => {
  const pose: HandPose = A.pose || (A.grip ? LEGACY[A.grip] : 'relaxed');
  const live = !/grip|support|tap|pinch/.test(pose); // кисть с предметом не «плавает»
  const jx = live ? noise('hx' + seed, t, .45) * 5 + (talk ? Math.sin(t * 5.3 + sx) * 5 : 0) : 0, jy = live ? noise('hy' + seed, t, .4) * 4 : 0;
  const [sX, sY] = shoulder; const raise = clamp((sY + 120 - A.hand[1]) / 300); const S: [number, number] = [sX + sx * raise * 6, sY - raise * 18];
  const hint: [number, number] = A.hint || (A.bend != null ? [sx * A.bend, .4] : [sx * .85, .9]);
  const pole: [number, number] = A.hint || A.bend != null ? [S[0] - hint[0] / Math.hypot(...hint) * 900, S[1] - hint[1] / Math.hypot(...hint) * 900] : [S[0] - sx * 520, S[1] - 40];
  const { e: [eX, eY], w: [wX, wY] } = solveArm(S[0], S[1], A.hand[0] + jx, A.hand[1] + jy, L1, L2, pole);
  const fa = Math.atan2(wY - eY, wX - eX) * 57.3; const P = POSES[pose];
  let ha = fa + (P.wrist || 0) * sx + (A.wrist || 0) + (live ? noise('wr' + seed, t, .5) * 6 : 0);
  if (A.aim != null) ha = A.aim; ha = fa + clamp(((ha - fa + 540) % 360) - 180, -65, 65);
  const kk = r / 28; const rw = r * .66;
  const item0 = A.item == null ? undefined : typeof A.item === 'string' ? <Item kind={A.item as ItemKind} k={kk * 1.05} on={A.itemOn} glow={A.glow} lt={lt} /> : A.item;
  // v11: телефон всегда камерой вверх (абсолютный угол корпуса в кадре), если поворот не задан явно
  const absAng = ((ha - 90 + (P.grip?.rot || 0) * sx) % 360 + 540) % 360 - 180;
  const iRot = A.itemRot ?? (A.item === 'phone' && pose === 'phone_grip' ? 180 : A.item === 'phone' && Math.abs(absAng) > 90 ? 180 : 0); // в кулаке камера — со стороны указательного (верх торчит над рукой)
  const item = item0 && iRot ? <g transform={`rotate(${iRot})`}>{item0}</g> : item0;
  // v4+: рисованная кисть начинается от запястья и закрыла бы часы — часы поверх кисти
  const hv = React.useContext(HandVCtx) ?? HAND_V; const one = hv === 6 && !skinArm; // v6: кисть + предплечье одной формой
  const watchTop = one || (hv >= 4 && hv < 6 && hasSprite(pose, hv));
  const watchEl = A.watch && <g transform={`translate(${lerp(eX, wX, one ? .86 : .95)},${lerp(eY, wY, one ? .86 : .95)}) rotate(${fa - 90})`}><Watch kind={A.watch} r={rw} k={one ? kk * .72 : kk} face={clamp(Math.abs(Math.cos(viewDeg(A.view, P.view) / 57.3 - Math.PI)) * 1.2)} on={A.watchOn} /></g>;
  const cuffT = .9; const cx = lerp(eX, wX, cuffT), cy = lerp(eY, wY, cuffT);
  return (<g>
    <Cel id={k()} lt={lt} c={skinArm ? skin : sleeve} d={taper(S[0], S[1], eX, eY, r * 1.12, r * 1.06, r * .86)} />
    <Cel id={k()} lt={lt} c={skinArm ? skin : sleeve} d={taper(eX, eY, skinArm ? wX : cx, skinArm ? wY : cy, r * .86, r * .92, skinArm ? rw : r * .78)} />
    {/* сгиб локтя: складка с внутренней стороны */}
    {!skinArm && <path d={`M${lerp(S[0], eX, .82)},${lerp(S[1], eY, .82)} Q${eX},${eY} ${lerp(eX, wX, .18)},${lerp(eY, wY, .18)}`} stroke={lt.sh(sleeve)} strokeWidth={4 * kk} fill="none" strokeLinecap="round" opacity={.8} />}
    {!skinArm && <>{!one && <Cel id={k()} lt={lt} c={skin} d={taper(cx, cy, wX, wY, rw * 1.02, rw, rw * .98, .5)} />}
      <path d={taper(lerp(eX, wX, .84), lerp(eY, wY, .84), cx, cy, r * .82, r * .82, r * .8, .5)} fill={lt.sh(sleeve)} /></>}
    {!watchTop && watchEl}
    <g transform={`translate(${wX},${wY}) rotate(${ha - 90})`}><HandX pose={pose} view={A.view} flip={sx} k={kk * .98} lt={lt} skin={skin} item={item} detail={detail} curlAdd={A.curlAdd} abs={ha - 90}
      fore={one ? (() => { const R = -(ha - 90) / 57.3, dx = cx - wX, dy = cy - wY; return [dx * Math.cos(R) - dy * Math.sin(R), dx * Math.sin(R) + dy * Math.cos(R), rw * 1.02, rw * .98] as [number, number, number, number]; })() : undefined} /></g>
    {watchTop && watchEl}
  </g>);
};

// ── крупный план: предплечье (рукав → манжета → кожа) + кисть из библиотеки; children — на запястье (часы и т.п.) ──
export const CloseArm: React.FC<{ a: [number, number]; w: [number, number]; r: number; sleeve: string; skin: string; cuff?: number; pose: HandPose; view?: HandView; flip?: number;
  lt: LT; id: string; item?: React.ReactNode; wrist?: number; children?: React.ReactNode; band?: string; curlAdd?: number }> =
  ({ a, w, r, sleeve, skin, cuff = .45, pose, view, flip = 1, lt, id, item, wrist = 0, children, band, curlAdd }) => {
  const [ax, ay] = a, [wx, wy] = w; const ang = Math.atan2(wy - ay, wx - ax) * 57.3; const cx = lerp(ax, wx, cuff), cy = lerp(ay, wy, cuff); const rw = r * .74;
  const mx = lerp(cx, wx, .58), my = lerp(cy, wy, .58);
  const one = (React.useContext(HandVCtx) ?? HAND_V) === 6; const ha = ang - 90 + wrist, R = -ha / 57.3;
  const fore: [number, number, number, number] = [(cx - wx) * Math.cos(R) - (cy - wy) * Math.sin(R), (cx - wx) * Math.sin(R) + (cy - wy) * Math.cos(R), r * .86, rw];
  const hand = <g transform={`translate(${wx},${wy}) rotate(${ha})`}><HandX pose={pose} view={view} flip={flip} k={r / 28 * .92} lt={lt} skin={skin} item={item} detail curlAdd={curlAdd} abs={ha} fore={one ? fore : undefined} /></g>;
  return (<g>
    {one ? hand : <Cel id={id + 's'} lt={lt} c={skin} d={taper(cx, cy, wx, wy, r * .86, r * .8, rw, .4)} />}
    {/* рукав: начало далеко за кадром, край манжеты — плоский овал (отверстие в ракурсе), а не шар */}
    <Cel id={id + 'f'} lt={lt} c={sleeve} d={taper(ax - Math.cos(ang / 57.3) * r * 4, ay - Math.sin(ang / 57.3) * r * 4, cx, cy, r * 1.05, r * 1.02, r * .98, .5, 1, .3)} />
    <path d={taper(lerp(ax, cx, .9), lerp(ay, cy, .9), cx, cy, r, r, r * .98, .5, .3, .3)} fill={lt.sh(sleeve)} />
    <ellipse cx={cx} cy={cy} rx={r * .28} ry={r * .97} transform={`rotate(${ang},${cx},${cy})`} fill="none" stroke={lt.sh(sleeve)} strokeWidth={r * .05} opacity={.8} />
    <g transform={`translate(${mx},${my}) rotate(${ang})`}>{band && <><rect x={-r * .42} y={-r * .9} width={r * .84} height={r * 1.8} rx={r * .2} fill={band} />
      <rect x={-r * .42} y={-r * .9} width={r * .84} height={r * .12} fill="#fff" opacity={.08} /></>}<g transform="rotate(-90)">{children}</g></g>
    {!one && hand}
  </g>); };
