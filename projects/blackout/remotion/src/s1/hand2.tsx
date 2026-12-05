// Кисть v2 (2026-12-04, отзыв: «хват деревянный, как ЛЕГО, непонятно что как держит»).
// Отличия от v1 (arm.tsx Hand): у пальцев 3 фаланги с сужением к кончику (одна форма на палец, не «сосиски»), большой палец —
// пястная кость + 2 фаланги, мышца у основания (тенар) сливается с ладонью; ладонь — сглаженный контур; cel-тень и контур на каждом пальце;
// ногти и складки на сгибах; слои предмета заданы явно: что за ним (ладонь), что перед ним (кончики пальцев, большой палец).
// Система кисти как в v1: начало — запястье, пальцы вдоль +y, большой палец со стороны +x (до зеркала), +z — сторона ладони.
import React, { useId } from 'react';
import { clamp, mix } from '../anim';
import { Cel, LT } from './rig';
import type { HandPose, HandView } from './arm';

type F4 = [number, number, number, number?]; // разведение°, сгиб у костяшки°, средний сустав°, у кончика° (по умолчанию 0.65 среднего)
type Th = { ab: number; op: number; c1: number; c2: number };
// front: какие части перед предметом — 'f' — фаланги пальцев с номера N (0..2), 't' — большой палец целиком/с фаланги N
// tt — куда кладётся кончик большого пальца (доли W, L, T) или 'idx' — к кончику указательного (щипок); без tt — по углам
export type Pose2 = { f: [F4, F4, F4, F4]; th: Th; tt?: [number, number, number] | 'idx'; view: number; wrist?: number; grip?: { x: number; y: number; rot: number; z: number }; front?: { f?: number; t?: number } };
const FIST: F4 = [0, 84, 98, 58];
const curled = (s: number, a = 0): F4 => [s, 78 + a, 92 + a, 54];
export const POSES2: Partial<Record<HandPose, Pose2>> = {
  relaxed: { tt: [.46, 1.12, 1.05], f: [[-4, 16, 24, 14], [0, 20, 28, 16], [4, 24, 32, 18], [9, 28, 36, 20]], th: { ab: 30, op: 32, c1: 10, c2: 14 }, view: 115 },
  fist: { tt: [.04, 1.0, 1.75], f: [FIST, FIST, [2, 86, 100, 60], [5, 88, 100, 60]], th: { ab: 12, op: 70, c1: 30, c2: 34 }, view: 60 },
  open_palm: { f: [[-13, 4, 4, 2], [-3, 2, 3, 2], [6, 3, 4, 2], [15, 5, 6, 3]], th: { ab: 52, op: 8, c1: 0, c2: 4 }, view: 0 },
  stop: { f: [[-6, 0, 2, 0], [-1, 0, 2, 0], [4, 0, 2, 0], [9, 2, 3, 0]], th: { ab: 34, op: 8, c1: 0, c2: 2 }, view: 0, wrist: -10 },
  presenting: { f: [[-10, 12, 10, 6], [-2, 14, 12, 8], [6, 16, 14, 8], [14, 18, 16, 10]], th: { ab: 54, op: 0, c1: 0, c2: 6 }, view: 25 },
  point_up: { tt: [.02, 1.04, 1.6], f: [[0, 2, 4, 2], curled(0), curled(3, 4), curled(6, 6)], th: { ab: 16, op: 58, c1: 26, c2: 22 }, view: 70 },
  point_down: { tt: [.02, 1.04, 1.6], f: [[0, 2, 4, 2], curled(0), curled(3, 4), curled(6, 6)], th: { ab: 16, op: 58, c1: 26, c2: 22 }, view: 110 },
  point_side: { tt: [.02, 1.04, 1.6], f: [[0, 2, 4, 2], curled(0), curled(3, 4), curled(6, 6)], th: { ab: 16, op: 58, c1: 26, c2: 22 }, view: 80 },
  thumbs_up: { f: [FIST, FIST, FIST, FIST], th: { ab: 86, op: -4, c1: 0, c2: 0 }, view: 75 },
  hip_rest: { f: [[-4, 18, 20, 10], [0, 20, 22, 12], [4, 22, 24, 12], [8, 24, 26, 14]], th: { ab: 44, op: -18, c1: 0, c2: 6 }, view: 180, wrist: 25 },
  // телефон: ладонь и основание большого пальца за корпусом, пальцы огибают край и ложатся кончиками на заднюю крышку
  phone_grip: { f: [[-3, 52, 62, 34], [-1, 56, 64, 36], [2, 60, 66, 38], [6, 64, 70, 40]], th: { ab: 26, op: 46, c1: 8, c2: 10 }, view: 180,
    grip: { x: .95, y: 1.5, rot: 90, z: -.5 }, front: { f: 1, t: 1 } },
  phone_tap: { tt: [.02, 1.04, 1.6], f: [[0, 10, 12, 6], curled(0), curled(3, 4), curled(6, 6)], th: { ab: 14, op: 58, c1: 22, c2: 20 }, view: 150 },
  paper_grip: { f: [[-4, 14, 12, 6], [0, 16, 14, 8], [4, 18, 16, 8], [8, 22, 18, 10]], th: { ab: 32, op: 40, c1: 6, c2: 8 }, view: 25, grip: { x: .15, y: 1.0, rot: 8, z: -.1 }, front: { t: 0 } },
  // пульт: кулак вокруг корпуса, большой палец сверху на кнопках
  remote_grip: { tt: [.18, 1.22, -.95], f: [[-2, 66, 74, 42], [0, 70, 78, 44], [3, 74, 80, 46], [6, 78, 84, 48]], th: { ab: 22, op: 34, c1: 4, c2: 6 }, view: 180,
    grip: { x: .55, y: 1.18, rot: 90, z: -.45 }, front: { f: 1, t: 0 } },
  cup_grip: { tt: [.3, 1.22, .55], f: [[-2, 70, 80, 40], [0, 74, 84, 44], [2, 78, 88, 46], [4, 82, 90, 48]], th: { ab: 22, op: 44, c1: 8, c2: 10 }, view: 95, grip: { x: .05, y: 1.08, rot: 90, z: .45 }, front: { f: 1, t: 0 } },
  bowl_support: { f: [[-6, 18, 14, 8], [-2, 16, 12, 6], [2, 18, 14, 8], [6, 20, 16, 8]], th: { ab: 42, op: 10, c1: 0, c2: 6 }, view: 10, grip: { x: 0, y: .95, rot: 0, z: .6 } },
  watch_check: { tt: [.44, 1.1, 1.0], f: [[-3, 22, 26, 14], [0, 24, 28, 16], [3, 28, 30, 16], [6, 30, 32, 18]], th: { ab: 26, op: 34, c1: 8, c2: 12 }, view: 175, wrist: -12 },
  pinch: { tt: 'idx', f: [[0, 40, 34, 18], [0, 68, 80, 46], [2, 76, 86, 50], [4, 82, 90, 52]], th: { ab: 34, op: 52, c1: 14, c2: 12 }, view: 45 },
  // новые: разгладить одежду / рука на груди (ладонь к телу), указать на телевизор, коснуться часов, помахать
  smooth_cloth: { f: [[-6, 8, 12, 6], [-2, 6, 10, 5], [2, 8, 11, 6], [7, 12, 14, 8]], th: { ab: 36, op: 0, c1: 0, c2: 4 }, view: 180 },
  tv_point: { tt: [.02, 1.04, 1.6], f: [[0, 4, 8, 4], [1, 62, 78, 44], [3, 74, 86, 50], [6, 80, 90, 54]], th: { ab: 20, op: 46, c1: 26, c2: 24 }, view: 80 },
  watch_tap: { tt: [.02, 1.04, 1.6], f: [[0, 16, 24, 10], curled(1, -6), curled(3), curled(6, 4)], th: { ab: 18, op: 50, c1: 22, c2: 20 }, view: 100 },
  wave: { f: [[-10, 6, 6, 3], [-2, 4, 5, 2], [6, 6, 6, 3], [13, 9, 9, 4]], th: { ab: 48, op: 6, c1: 0, c2: 4 }, view: 8 },
};
const viewDeg = (v: HandView | undefined, d: number) => v == null ? d : typeof v === 'number' ? v : { palm: 0, back: 180, side: 90, '3q': 45 }[v];
type P3 = [number, number, number];
const add3 = (a: P3, d: P3, l: number): P3 => [a[0] + d[0] * l, a[1] + d[1] * l, a[2] + d[2] * l];
const nrm3 = (d: P3): P3 => { const n = Math.hypot(...d) || 1; return [d[0] / n, d[1] / n, d[2] / n]; };
// капсула A(ra) → B(rb): прямые касательные + дуги
const capsule = (ax: number, ay: number, bx: number, by: number, ra: number, rb: number) => {
  const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy);
  if (d < Math.abs(ra - rb) + .5) { const r = Math.max(ra, rb), x = ra > rb ? ax : bx, y = ra > rb ? ay : by; return `M${x - r},${y} a${r},${r} 0 1 0 ${2 * r},0 a${r},${r} 0 1 0 ${-2 * r},0Z`; }
  const a = Math.atan2(dy, dx), b = Math.acos(clamp((ra - rb) / d, -1, 1)); const p = (cx: number, cy: number, r: number, t: number) => `${cx + r * Math.cos(t)},${cy + r * Math.sin(t)}`;
  return `M${p(ax, ay, ra, a + b)} L${p(bx, by, rb, a + b)} A${rb},${rb} 0 0 0 ${p(bx, by, rb, a - b)} L${p(ax, ay, ra, a - b)} A${ra},${ra} 0 1 0 ${p(ax, ay, ra, a + b)}Z`;
};
// сглаженный замкнутый контур (Catmull-Rom)
// v6: палец одной гладкой формой — края по смещениям от осей фаланг, круглый кончик; без бугров на суставах («сардельки»)
const fingerPath = (S: number[][], r: number[], tipRound = true, baseRound = false) => {
  const n = S.length, L: number[][] = [], R: number[][] = [];
  for (let i = 0; i < n; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    L.push([S[i][0] - dy * r[i], S[i][1] + dx * r[i]]); R.push([S[i][0] + dy * r[i], S[i][1] - dx * r[i]]); }
  const cap = (c: number[], rr: number, from: number[], dir: number) => { const out: number[][] = []; const a0 = Math.atan2(from[1] - c[1], from[0] - c[0]);
    for (let j = 1; j < 6; j++) { const a = a0 + dir * Math.PI * j / 6; out.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]); } return out; };
  const e = S[n - 1], b0 = S[0]; let dx = e[0] - S[n - 2][0], dy = e[1] - S[n - 2][1]; const sgn = Math.sign(dx * (L[n - 1][1] - e[1]) - dy * (L[n - 1][0] - e[0])) || 1;
  const pts = [...L, ...(tipRound ? cap(e, r[n - 1], L[n - 1], -sgn) : []), ...R.slice().reverse(), ...(baseRound ? cap(b0, r[0], R[0], -sgn) : [])];
  return smoothPath(pts); };
const smoothPath = (pts: number[][]) => { const n = pts.length, g = (i: number) => pts[(i + n) % n]; let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n; i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`; } return d + 'Z'; };
const hull = (pts: [number, number][]) => { const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [], up: [number, number][] = []; for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); } return [...lo.slice(0, -1), ...up.slice(0, -1)]; };

type Chunk = { d: number; key: string; el: React.ReactNode; front?: boolean; back?: boolean };
export const Hand2: React.FC<{ pose: HandPose; view?: HandView; flip: number; k: number; lt: LT; skin: string; item?: React.ReactNode; detail?: boolean; curlAdd?: number;
  /** v6 (2026-12-05, «кисть и рука отдельно — видно, что клеишь»): кисть и предплечье — одна форма; линии — тонкие складки, без чёрной обводки
   *  (внешний контур даёт фильтр фигуры); fore — манжета в системе кисти [x, y, радиус у манжеты, у запястья]; abs — угол кисти в кадре */
  one?: boolean; fore?: [number, number, number, number]; abs?: number }> =
  ({ pose, view, flip, k, lt, skin, item, detail, curlAdd = 0, one, fore, abs = 0 }) => {
  const uid = useId().replace(/:/g, '');
  const P = POSES2[pose] || POSES2.relaxed!; let phi = viewDeg(view, P.view) / 57.3;
  // v6 «держит дизлайком»: у кружки большой палец — сверху. Сторона ракурса выбирается так, чтобы ось большого пальца смотрела вверх в кадре
  if (one && pose === 'cup_grip') { const up = flip * Math.sign(Math.sin(phi)) * Math.sin(abs / 57.3); if (up > 0) phi = -phi; } const cs = Math.cos(phi), sn = Math.sin(phi);
  const W = 40 * k, L = 44 * k, T = 17 * k;
  const pr = ([x, y, z]: P3): [number, number, number] => [flip * (x * cs + z * sn), y, -x * sn + z * cs];
  const sh = lt.sh(skin), ink = mix(sh, '#120814', .5), crease = mix(sh, '#3a1420', .25);
  const chunks: Chunk[] = [];
  // форма с контуром: сначала обводка (под заливкой), потом cel-заливка
  const line = mix(sh, '#3a1420', .42);
  const shape = (d: string, key: string, off = 3.2, tone = 0) => one
    ? <g key={key}><path d={d} fill="none" stroke={line} strokeWidth={2.2 * k} strokeLinejoin="round" />
      {key === 'p' ? <Cel id={uid + key} lt={lt} c={skin} d={d} off={off * k} /> : <path d={d} fill={mix(lt.lit(skin), sh, tone * .6)} />}</g>
    : <g key={key}><path d={d} fill="none" stroke={ink} strokeWidth={Math.min(2.6 * k, 2 + k * .7) * (1 - tone * .45)} strokeLinejoin="round" />
    <Cel id={uid + key} lt={lt} c={tone ? mix(skin, sh, tone) : skin} d={d} off={off * k} /></g>;
  // ── большой палец (нужен и для тенара в ладони) ──
  const t = P.th, ab = t.ab / 57.3, op = t.op / 57.3; const TB: P3 = [W * .30, 2 * k, T * .12];
  const d0 = nrm3([Math.sin(ab) * Math.cos(op), Math.cos(ab) * Math.cos(op), Math.sin(op)]); const TM = add3(TB, d0, 20 * k);
  const q: P3 = nrm3([-1, .15, 1.1]); const bend = (d: P3, c: number): P3 => nrm3([d[0] * Math.cos(c) + q[0] * Math.sin(c), d[1] * Math.cos(c) + q[1] * Math.sin(c), d[2] * Math.cos(c) + q[2] * Math.sin(c)]);
  // фаланги большого пальца: по углам (FK) или двухзвенный IK к точке tt (считается после пальцев)
  let d1 = bend(d0, (t.c1 + 8) / 57.3), TI = add3(TM, d1, 15 * k), d2 = bend(d1, t.c2 / 57.3), TT = add3(TI, d2, 12 * k);
  const solveThumb = (tgt: P3) => { const L1 = 15 * k, L2 = 12 * k; let v: P3 = [tgt[0] - TM[0], tgt[1] - TM[1], tgt[2] - TM[2]]; let dd = Math.hypot(...v);
    const dm = (L1 + L2) * .98; if (dd > dm) { v = [v[0] / dd * dm, v[1] / dd * dm, v[2] / dd * dm]; dd = dm; } const u = nrm3(v);
    const a = (L1 * L1 - L2 * L2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const out: P3 = [.6, -.1, -1]; const dot = out[0] * u[0] + out[1] * u[1] + out[2] * u[2]; const pp = nrm3([out[0] - dot * u[0], out[1] - dot * u[1], out[2] - dot * u[2]]); // сустав — наружу/к тылу
    TI = [TM[0] + u[0] * a + pp[0] * h, TM[1] + u[1] * a + pp[1] * h, TM[2] + u[2] * a + pp[2] * h]; TT = [TM[0] + v[0], TM[1] + v[1], TM[2] + v[2]];
    d2 = nrm3([TT[0] - TI[0], TT[1] - TI[1], TT[2] - TI[2]]); };
  // ── ладонь + тенар одной формой ──
  const sec: P3[] = [];
  for (const [y, wf, tf] of [[-6 * k, .7, .78], [L * .3, .9, .95], [L * .62, .98, 1], [L - 3 * k, 1, .9], [L + 4 * k, .84, .66]] as [number, number, number][])
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; sec.push([Math.cos(a) * W / 2 * wf, y, Math.sin(a) * T / 2 * tf]); }
  const ph = hull(sec.map(b => { const [x, y] = pr(b); return [x, y]; }));
  { let ar = 0; for (let i = 0; i < ph.length; i++) { const p = ph[i], q2 = ph[(i + 1) % ph.length]; ar += p[0] * q2[1] - q2[0] * p[1]; } if (ar > 0) ph.reverse(); } // обход как у капсул, иначе перекрытие = дырка
  const [tbx, tby] = pr(TB), [tmx, tmy, tmd] = pr(TM), [t0x, t0y] = pr([W * .12, -4 * k, T * .1]);
  // v6: предплечье от манжеты входит в ту же форму, что ладонь, — шва на запястье нет
  const trap = (ax: number, ay: number, bx: number, by: number, ra: number, rb: number) => { const l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l, ny = (bx - ax) / l;
    return `M${ax + nx * ra},${ay + ny * ra} L${bx + nx * rb},${by + ny * rb} L${bx - nx * rb},${by - ny * rb} L${ax - nx * ra},${ay - ny * ra}Z`; }; // плоский срез у манжеты — без «шара» поверх рукава
  const foreD = one && fore ? trap(fore[0], fore[1], 0, -2 * k, fore[2], fore[3]) + ' ' + capsule(0, -2 * k, 0, 8 * k, fore[3], W * .42) + ' ' : '';
  const palmD = foreD + smoothPath(ph) + ' ' + capsule(t0x, t0y, tmx, tmy, 12 * k, 8.6 * k) + ' ' + capsule(tbx, tby, tmx, tmy, 11 * k, 8.2 * k);
  const facing = cs; // >0 — видна ладонь
  chunks.push({ d: 0, key: 'palm', back: true, el: <g key="palm">{shape(palmD, 'p', 4)}
    {facing > .35 && <path d={`M${flip * W * .28 * cs},${L * .3} Q${flip * 4 * k * cs},${L * .62} ${-flip * W * .1 * cs},${L * .86}`} stroke={crease} strokeWidth={1.8 * k} fill="none" opacity={.55} />}
    {facing > .35 && <path d={`M${-flip * W * .42 * cs},${L * .62} Q${0},${L * .55} ${flip * W * .2 * cs},${L * .66}`} stroke={crease} strokeWidth={1.5 * k} fill="none" opacity={.45} />}
    {facing < -.35 && detail && [.33, .11, -.11, -.33].map((u, i) => { const [x, y] = pr([u * W, L - 1 * k, -T * .45]); return <path key={i} d={`M${x - 3 * k},${y} q${3 * k},${-2.5 * k} ${6 * k},0`} stroke={crease} strokeWidth={1.6 * k} fill="none" opacity={.6} />; })}</g> });
  // ── пальцы: 3 фаланги, одна форма на палец; при предмете — части до/после предмета отдельно ──
  const lens = [42, 46, 43, 34].map(v => v * k), xs = [.36, .12, -.12, -.36].map(v => v * W), ky = [0, 2, 1, -3].map(v => v * k), wd = [11.5, 12, 11, 9.4].map(v => v * k);
  // дальние пальцы (сбоку и в ¾) чуть темнее и с тонким контуром — читается глубина, а не «стопка полосок»
  const fdepth = (i: number) => { const near = flip * sn > 0 ? 3 - i : i; return Math.abs(sn) > .4 ? clamp(Math.abs(sn) - .4) * .22 * (3 - near) / 3 : 0; };
  const frac = [.46, .3, .24], taperR = [1, .93, .86, .78]; const FP: P3[][] = [];
  P.f.forEach(([sp, a1, a2, a3], i) => {
    const s = sp / 57.3; const cv = [a1, a2, a3 ?? a2 * .65].map((v, j) => clamp(v + curlAdd * (j === 0 ? 1 : .8), -10, 105) / 57.3);
    const pts: P3[] = [[xs[i], L - 3 * k + ky[i], 0]]; let c = 0;
    for (let j = 0; j < 3; j++) { c += cv[j]; pts.push(add3(pts[j], [Math.sin(s) * Math.cos(c), Math.cos(s) * Math.cos(c), Math.sin(c)], lens[i] * frac[j])); }
    const S = pts.map(pr); const r = taperR.map(v => wd[i] / 2 * v); FP.push(pts);
    const split = P.front?.f; // фаланги с номера split — перед предметом
    const groups = item && split != null ? [[0, split], [split, 3]] : [[0, 3]];
    groups.forEach(([g0, g1], gi) => { if (g1 <= g0) return;
      let d = ''; if (one) { const rr = r.map((v, j) => v * (.9 - j * .05)); d = fingerPath(S.slice(g0, g1 + 1), rr.slice(g0, g1 + 1), g1 === 3, g0 > 0); }
      else for (let j = g0; j < g1; j++) d += capsule(S[j][0], S[j][1], S[j + 1][0], S[j + 1][1], r[j], r[j + 1]) + ' ';
      const dep = S.slice(g0, g1 + 1).reduce((a, p) => a + p[2], 0) / (g1 - g0 + 1);
      // ноготь: виден, когда тыльная сторона последней фаланги к зрителю
      const back: P3 = [Math.sin(s) * Math.sin(c), Math.cos(s) * Math.sin(c), -Math.cos(c)]; // тыльная нормаль последней фаланги
      const nv = pr(back)[2]; const showNail = detail && g1 === 3 && nv > .25;
      const nx = S[3][0] - (S[3][0] - S[2][0]) * .32, ny = S[3][1] - (S[3][1] - S[2][1]) * .32; const na = Math.atan2(S[3][1] - S[2][1], S[3][0] - S[2][0]) * 57.3;
      chunks.push({ d: dep + .01 * i + (gi ? .5 : 0), key: `f${i}${gi}`, front: gi === 1, back: groups.length > 1 && gi === 0, el: <g key={`f${i}${gi}`}>{shape(d, `f${i}${gi}`, 3.2, fdepth(i))}
        {/* складки на сгибе среднего сустава при согнутом пальце */}
        {cv[1] > .5 && g0 <= 1 && g1 >= 2 && <circle cx={S[2][0]} cy={S[2][1]} r={r[2] * .35} fill={crease} opacity={.25} />}
        {showNail && <ellipse cx={nx} cy={ny} rx={r[3] * .62} ry={r[3] * .48 * clamp(nv * 1.3)} transform={`rotate(${na + 90},${nx},${ny})`} fill={mix(skin, '#fff6f0', .45)} stroke={crease} strokeWidth={.9 * k} opacity={.9} />}
      </g> });
    });
  });
  // ── большой палец: фаланги (пястная — в тенаре) ──
  if (P.tt === 'idx') { const ip = FP[0][3]; solveThumb([ip[0] + 3 * k, ip[1] + 1 * k, ip[2] + 4 * k]); }
  else if (P.tt) solveThumb([P.tt[0] * W, P.tt[1] * L, P.tt[2] * T]);
  { const [mx, my, md] = [tmx, tmy, tmd], [ix, iy, id] = pr(TI), [ttx, tty, ttd] = pr(TT); const tf = P.front?.t;
    const d = one ? fingerPath([[mx, my], [ix, iy], [ttx, tty]], [8 * k, 7 * k, 5.8 * k], true, true) : capsule(mx, my, ix, iy, 8.6 * k, 7.6 * k) + ' ' + capsule(ix, iy, ttx, tty, 7.6 * k, 6.4 * k);
    chunks.push({ d: (md + id + ttd) / 3 + .02, key: 'th', front: item != null && tf != null, el: <g key="th">{shape(d, 'th')}
      {detail && pr(nrm3([-d2[2] * .2, 0, -1]))[2] > .3 && <ellipse cx={ttx - (ttx - ix) * .3} cy={tty - (tty - iy) * .3} rx={5 * k} ry={3.6 * k} transform={`rotate(${Math.atan2(tty - iy, ttx - ix) * 57.3 + 90},${ttx - (ttx - ix) * .3},${tty - (tty - iy) * .3})`} fill={mix(skin, '#fff6f0', .45)} opacity={.85} />}</g> }); }
  // ── предмет ──
  if (item) { const g = P.grip || { x: 0, y: 1.1, rot: 0, z: .5 }; const [gx, gy, gd] = pr([g.x * W, g.y * L, g.z * T]);
    // v6 кружка: пальцы в ручке, корпус — туда, куда смотрят пальцы, кружка вертикально в кадре
    const sg = Math.sign(-Math.sin(abs / 57.3)) || flip, ik = k * 1.07;
    const tr = one && pose === 'cup_grip' ? `translate(${gx},${gy}) rotate(${-abs}) translate(${sg * 42 * ik},${2 * ik}) scale(${sg > 0 ? -1 : 1},1)` : `translate(${gx},${gy}) rotate(${g.rot * flip})`;
    chunks.push({ d: gd, key: 'item', el: <g key="item" transform={tr}>{item}</g> }); }
  // порядок: при явной схеме слоёв — ладонь и «задние» части за предметом, «передние» — перед; иначе — по глубине
  if (item && P.front) {
    const rank = (c: Chunk) => c.key === 'item' ? 1 : c.front ? 2 : 0;
    chunks.sort((a, b) => rank(a) - rank(b) || a.d - b.d);
  } else chunks.sort((a, b) => a.d - b.d);
  return <g>{chunks.map(c => c.el)}</g>;
};
