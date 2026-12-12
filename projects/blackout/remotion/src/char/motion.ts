// Движения из записей живых людей (CMU Motion Capture) для Person (s1/rig.tsx).
// Данные — motions.json (tools/mocap-lib.py build, список — tools/mocap-clips.json). Подробно — knowledge/tools.md «Движения».
//
//   const m = motion('laugh', t - 2, { yaw: 25 });
//   <Person who="dias" x={540} y={600} s={.9} t={t} {...m.person} expr={m.expr ?? 'grin'} />
//   Последовательность с плавными переходами: motionSeq([{ name: 'idle', at: 0 }, { name: 'wave', at: 1.5 }, { name: 'idle', at: 3.8 }], t, { yaw: 20 })
//   Предмет / своя поза кисти: motion('drink', t, { R: { item: 'cup' } }) — R и L — правая и левая рука героя.
// Длины костей — из рисунка Person, так что клип подходит любому герою (sw — ширина плеч из LOOKS).
// Оси: X — вправо в кадре, Y — вверх, Z — к камере. yaw 0 — лицом в камеру, +90 — смотрит вправо, ±180 — спиной.
import LIB from './motions.json';
import type { BodyRig } from '../s1/rig';
import type { ArmSpec, HandPose } from '../s1/arm';
import type { Expr } from '../s1/rig';

export type MotionName = keyof typeof LIB.clips;
export const MOTIONS = Object.keys(LIB.clips) as MotionName[];
type V = [number, number, number];
type Pose3 = { pel: V; d: Record<string, V> };
const KEYS = LIB.keys as string[];
const FPS = LIB.fps;

// ── распаковка (один раз на клип) ──
const cache: Partial<Record<string, Float32Array>> = {};
const B = 3 + KEYS.length * 3; // чисел на кадр
const frames = (name: string): Float32Array => {
  if (cache[name]) return cache[name]!;
  const c = (LIB.clips as any)[name]; const bin = atob(c.data);
  const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const dv = new DataView(u.buffer); const out = new Float32Array(c.n * B); const step = 6 + KEYS.length * 3;
  for (let f = 0; f < c.n; f++) { const o = f * step;
    for (let k = 0; k < 3; k++) out[f * B + k] = dv.getInt16(o + k * 2, true);
    for (let k = 0; k < KEYS.length * 3; k++) out[f * B + 3 + k] = dv.getInt8(o + 6 + k) / 127; }
  return (cache[name] = out);
};
export const motionDur = (name: MotionName) => (LIB.clips as any)[name].n / FPS;
export const motionLoops = (name: MotionName) => !!(LIB.clips as any)[name].loop;

const nrm = (v: V): V => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cr = (a: number, b: number, c: number, d: number, u: number) => // Катмулл–Ром: плавно между кадрами 15 к/с
  b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
const LOOP_FADE = 8; // кадров склейки конца с началом у зацикленных клипов

const rawAt = (name: string, f: number): Pose3 => {
  const F = frames(name); const n = F.length / B; const at = (i: number, k: number) => F[Math.max(0, Math.min(n - 1, i)) * B + k];
  const i = Math.floor(f), u = f - i; const g = (k: number) => cr(at(i - 1, k), at(i, k), at(i + 1, k), at(i + 2, k), u);
  const d: Record<string, V> = {}; KEYS.forEach((key, j) => { d[key] = nrm([g(3 + j * 3), g(4 + j * 3), g(5 + j * 3)]); });
  return { pel: [g(0), g(1), g(2)], d };
};
const mixPose = (a: Pose3, b: Pose3, w: number): Pose3 => {
  const d: Record<string, V> = {}; for (const k of KEYS) d[k] = nrm([a.d[k][0] + (b.d[k][0] - a.d[k][0]) * w, a.d[k][1] + (b.d[k][1] - a.d[k][1]) * w, a.d[k][2] + (b.d[k][2] - a.d[k][2]) * w]);
  return { pel: [a.pel[0] + (b.pel[0] - a.pel[0]) * w, a.pel[1] + (b.pel[1] - a.pel[1]) * w, a.pel[2] + (b.pel[2] - a.pel[2]) * w], d };
};
/** поза клипа в момент t (с); зацикленный клип склеен без рывка, таз идёт дальше (ходьба не возвращается назад) */
const sample = (name: MotionName, t: number, loop?: boolean): Pose3 => {
  const n = (LIB.clips as any)[name].n; let f = Math.max(0, t * FPS);
  const lp = loop ?? motionLoops(name);
  if (!lp || n < LOOP_FADE * 3) return rawAt(name, Math.min(f, n - 1));
  const P = n - 1 - LOOP_FADE; const cyc = Math.floor(f / P); const g = f - cyc * P;
  let p = rawAt(name, g);
  if (g < LOOP_FADE && cyc > 0) { const w = 1 - g / LOOP_FADE; const q = rawAt(name, g + P); const dq: V = [q.pel[0] - p.pel[0], 0, q.pel[2] - p.pel[2]];
    p = mixPose(p, { ...q, pel: [q.pel[0] - dq[0], q.pel[1], q.pel[2] - dq[2]] }, w * w * (3 - 2 * w)); }
  const e = rawAt(name, P), s = rawAt(name, 0); // смещение таза за цикл
  return { ...p, pel: [p.pel[0] + cyc * (e.pel[0] - s.pel[0]), p.pel[1], p.pel[2] + cyc * (e.pel[2] - s.pel[2])] };
};

export type MotionOpts = {
  /** поворот героя, градусы (0 — в камеру, +90 — вправо, ±180 — спиной) */ yaw?: number;
  /** наклон камеры сверху (0 — строго сбоку, .25 — как в сериале) */ kz?: number;
  /** зеркально: левая и правая рука меняются (машет левой) */ mirror?: boolean;
  /** на месте: таз не уезжает по X/Z (ходьба «на дорожке») */ inPlace?: boolean;
  /** ширина плеч героя (LOOKS[who].sw), по умолчанию — Диас */ sw?: number;
  loop?: boolean; /** скорость клипа */ speed?: number;
  /** правая и левая рука героя: поза кисти, предмет и т.п. поверх записи */ R?: Partial<ArmSpec>; L?: Partial<ArmSpec>;
  /** насколько следовать записи (0 — стоит как без движения, 1 — полностью) — для «тихой» игры */ amount?: number;
};
export type MotionOut = { person: { rig: BodyRig; arms: [ArmSpec, ArmSpec]; hx: number; look: [number, number]; backView: boolean };
  expr?: Expr; /** таз в кадре (для тени и мебели) */ hip: [number, number]; /** глубина таза (Z) — порядок рисования */ z: number; sit: number };

const REST: Pose3 = (() => { const d: Record<string, V> = {}; for (const k of KEYS) d[k] = [0, -1, 0];
  d.spine = [0, 1, 0]; d.head = [0, 1, 0]; d.hfwd = [0, 0, 1]; d.plat = [1, 0, 0]; d.slat = [1, 0, 0]; d.footL = [.25, 0, .97]; d.footR = [-.25, 0, .97];
  d.uarmL = [.12, -1, 0]; d.uarmR = [-.12, -1, 0]; return { pel: [0, 440, 0], d }; })();

/** перевод позы в кадр: ракурс, ширина рисунка, руки и ноги для Person */
const project = (p0: Pose3, o: MotionOpts, hands: Record<string, HandPose>, expr?: Expr): MotionOut => {
  let p = p0;
  if (o.amount != null && o.amount < 1) p = mixPose(REST, p, Math.max(0, o.amount));
  if (o.mirror) { const d: Record<string, V> = {}; for (const k of KEYS) { const v = p.d[k]; const m: V = [-v[0], v[1], v[2]];
      const kk = k.endsWith('L') ? k.slice(0, -1) + 'R' : k.endsWith('R') ? k.slice(0, -1) + 'L' : k; d[kk] = (k === 'plat' || k === 'slat') ? [v[0], -v[1], -v[2]] as V : m; }
    p = { pel: [-p.pel[0], p.pel[1], p.pel[2]], d }; }
  const yaw = (o.yaw ?? 0) / 57.2958, cy = Math.cos(yaw), sy = Math.sin(yaw), KZ = o.kz ?? .25, sw = o.sw ?? 116;
  const rot = (v: V): V => [v[0] * cy + v[2] * sy, v[1], -v[0] * sy + v[2] * cy];
  const pel = rot(o.inPlace ? [0, p.pel[1], 0] : p.pel); const D: Record<string, V> = {}; for (const k of KEYS) D[k] = rot(p.d[k]);
  const add = (a: V, v: V, s: number): V => [a[0] + v[0] * s, a[1] + v[1] * s, a[2] + v[2] * s];
  const scr = (q: V): [number, number] => [q[0], 1000 - q[1] + KZ * q[2]];
  const neck3 = add(pel, D.spine, 400);
  const hipS = scr(pel), neckS = scr(neck3);
  // рисунок Person — анфас: ширина корпуса не меньше 0.78, ось ширины — поперёк корпуса на экране
  const fwd: V = nrm([D.plat[2] * -1, 0, D.plat[0]]); // вперёд тела = верх × ... (левый бок +X, вперёд +Z при yaw 0)
  const back = fwd[2] < -.2;
  const latC = Math.hypot(D.plat[0], D.plat[2]) > .01 ? Math.abs(D.plat[0]) / Math.hypot(D.plat[0], D.plat[2]) : 1;
  const ux = neckS[0] - hipS[0], uy = neckS[1] - hipS[1], ul = Math.hypot(ux, uy) || 1, wd = Math.max(latC, .78);
  const lat: [number, number] = [-uy / ul * wd, ux / ul * wd];
  // слот 0 (sx −1, левый край кадра) — правая рука/нога героя, если он лицом к нам; спиной — левая
  const sides: ('R' | 'L')[] = back ? ['L', 'R'] : ['R', 'L'];
  const sgn = (s: 'R' | 'L') => s === 'L' ? 1 : -1;
  const legs = sides.map((s, i) => { const sx = i === 0 ? -1 : 1;
    const h3 = add(pel, D.plat, sgn(s) * sw * .42), k3 = add(h3, D['thigh' + s], LEN.thigh), a3 = add(k3, D['shin' + s], LEN.shin), t3 = add(a3, D['foot' + s], 90);
    const hD: [number, number] = [hipS[0] + lat[0] * sx * sw * .42, hipS[1] + lat[1] * sx * sw * .42]; const hP = scr(h3); const dx = hD[0] - hP[0], dy = hD[1] - hP[1];
    const S = (q: V): [number, number] => { const v = scr(q); return [v[0] + dx, v[1] + dy]; };
    const a = S(a3), tt = S(t3); const vx = tt[0] - a[0], vy = tt[1] - a[1]; const r = Math.min(1, Math.abs(vx) / 80);
    const mir = Math.abs(vx) > 6 ? vx < 0 : (o.yaw ?? 0) < 0; let am = Math.atan2(vy, mir ? -vx : vx) * 57.3; am = ((am + 180) % 360 + 360) % 360 - 180;
    return { h: hD, k: S(k3), a, fr: am * r, mir, z: a3[2] }; });
  const torsoZ = pel[2];
  const arms = sides.map((s, i) => { const sx = i === 0 ? -1 : 1;
    const sh3 = add(add(neck3, D.spine, -18), D.slat, sgn(s) * sw * .84), e3 = add(sh3, D['uarm' + s], LEN.uarm), w3 = add(e3, D['farm' + s], LEN.farm);
    const shD: [number, number] = [neckS[0] + (hipS[0] - neckS[0]) * 18 / 400 + lat[0] * sx * sw * .84, neckS[1] + (hipS[1] - neckS[1]) * 18 / 400 + lat[1] * sx * sw * .84];
    const sP = scr(sh3); const S = (q: V): [number, number] => { const v = scr(q); return [v[0] - sP[0] + shD[0], v[1] - sP[1] + shD[1]]; };
    const e = S(e3), w = S(w3); const mx = (shD[0] + w[0]) / 2, my = (shD[1] + w[1]) / 2;
    const over = s === 'R' ? o.R : o.L;
    return { hand: w, hint: [e[0] - mx, e[1] - my] as [number, number], pose: hands[s] || 'relaxed', behind: w3[2] < torsoZ - 40, ...over } as ArmSpec; });
  // голова: наклон по направлению шея→макушка на экране, поворот — по «вперёд» головы
  const hd = scr(add(neck3, D.head, 100)); const tilt = Math.max(-40, Math.min(40, Math.atan2(hd[0] - neckS[0], neckS[1] - hd[1]) * 57.3));
  const hx = Math.max(-.85, Math.min(.85, D.hfwd[0] * .95)) * (back ? -1 : 1);
  const thighA = (s: string) => Math.acos(Math.max(-1, Math.min(1, -D['thigh' + s][1]))) * 57.3;
  const sit = Math.max(0, Math.min(1, ((thighA('L') + thighA('R')) / 2 - 35) / 35));
  const ground = Math.max(legs[0].a[1], legs[1].a[1]) + 22;
  const rig: BodyRig = { hip: hipS, neck: neckS, lat, tilt, sit, legs: legs.map(({ z, ...L }) => L),
    shadow: [(legs[0].a[0] + legs[1].a[0]) / 2, ground, sw * 1.5] };
  return { person: { rig, arms: arms as [ArmSpec, ArmSpec], hx, look: [D.hfwd[0] * .4, -D.hfwd[1] * .8], backView: back }, expr, hip: hipS, z: torsoZ, sit };
};
const LEN = LIB.len as Record<string, number>;
const clipHands = (name: MotionName) => ((LIB.clips as any)[name].hands || {}) as Record<string, HandPose>;
const clipExpr = (name: MotionName) => ((LIB.clips as any)[name].expr || undefined) as Expr | undefined;

/** одно движение в момент t (с от начала клипа) */
export const motion = (name: MotionName, t: number, o: MotionOpts = {}): MotionOut =>
  project(sample(name, t * (o.speed ?? 1), o.loop), o, o.mirror ? swapLR(clipHands(name)) : clipHands(name), clipExpr(name));
const swapLR = (h: Record<string, HandPose>) => ({ R: h.L, L: h.R }) as Record<string, HandPose>;

export type Seg = { name: MotionName; at: number; /** с какой секунды клипа */ from?: number; speed?: number; loop?: boolean; R?: Partial<ArmSpec>; L?: Partial<ArmSpec> };
/** цепочка движений: каждое начинается в at (с), переход — fade с (плавно, таз не прыгает назад) */
export const motionSeq = (seq: Seg[], t: number, o: MotionOpts = {}, fade = .35): MotionOut => {
  const S = [...seq].sort((a, b) => a.at - b.at); let i = 0; while (i + 1 < S.length && S[i + 1].at <= t) i++;
  // смещение таза: сумма пройденного в прошлых клипах
  const off: V[] = [[0, 0, 0]];
  for (let k = 1; k < S.length; k++) { const a = S[k - 1]; const loc = (S[k].at - a.at) * (a.speed ?? 1) + (a.from ?? 0);
    const e = sample(a.name, loc, a.loop), s = sample(a.name, a.from ?? 0, a.loop); off.push([off[k - 1][0] + e.pel[0] - s.pel[0], 0, off[k - 1][2] + e.pel[2] - s.pel[2]]); }
  const at = (k: number): Pose3 => { const g = S[k]; const loc = Math.max(0, t - g.at) * (g.speed ?? 1) + (g.from ?? 0); const p = sample(g.name, loc, g.loop);
    const s0 = sample(g.name, g.from ?? 0, g.loop); return { ...p, pel: [p.pel[0] - s0.pel[0] + off[k][0], p.pel[1], p.pel[2] - s0.pel[2] + off[k][2]] }; };
  let p = at(i); const w = fade > 0 ? Math.min(1, (t - S[i].at) / fade) : 1;
  if (i > 0 && w < 1) p = mixPose(at(i - 1), p, w * w * (3 - 2 * w));
  const g = S[i]; const hands = o.mirror ? swapLR(clipHands(g.name)) : clipHands(g.name);
  return project(p, { ...o, R: { ...o.R, ...g.R }, L: { ...o.L, ...g.L } }, hands, clipExpr(g.name));
};
