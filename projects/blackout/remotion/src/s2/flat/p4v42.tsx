// с.2 ч.4 v42 (2026-12-21) — финал заново: ОДНО место (Назарбаева, W3), ОДНА ось (улица вдаль, +Z — оттуда едет КамАЗ), свет только от
// источников в кадре: аварийка брошенной машины (оранж., мигает) → фонарик Алихана (холодный) → фары КамАЗа (тёплый, растут).
// Почему так: 5 кругов точечных правок ч.4 не помогли — не было источника света, все стояли строем «руки в боки», место менялось между планами,
// было непонятно, кому и чем угрожает КамАЗ. Девочка стоит на зебре посреди дороги → опасность понятна без слов; зритель видит фары раньше героев.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Person, Who } from '../../s1/rig';
import { ShotP, tk } from '../common2';
import { D } from '../timeline.mjs';
import { ease, lerp, clamp, P, Cam, InWorld, shake } from '../kit';
import { W3, Q, Item, car } from './persp';
import { TruckFront, Cab3 } from './Shots';
import { Shot, vo, Blur } from './v24';

// ── место: зебра Z 3600–4000, девочка на середине дороги; брошенная машина с аварийкой — у зебры справа
export const KID: [number, number] = [-150, 3800]; const WRECK: [number, number] = [620, 4350];
const blinkHz = (T: number) => { const p = (T * 1.45) % 1; return p < .5 ? 1 - p * .5 : .1; };
const WARM = '#ffd28a', AMBER = '#ff9a3c', COLD = '#a9cdf5';

// контровой/боковой свет с нужной стороны (в RigDefs сторона зашита): dx>0 — свет слева, dx<0 — справа
export const Rim: React.FC<{ id: string; dx: number; dy: number; c: string; o?: number; soft?: number; dim?: number }> = ({ id, dx, dy, c, o = 1, soft = 2, dim }) =>
  <filter id={id} x="-15%" y="-10%" width="130%" height="120%" colorInterpolationFilters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius={1.6} result="dil" /><feFlood floodColor="#07070d" floodOpacity={.9} result="ink" /><feComposite in="ink" in2="dil" operator="in" result="outline" />
    <feOffset in="SourceAlpha" dx={dx} dy={dy} result="o1" /><feComposite in="SourceAlpha" in2="o1" operator="out" result="ra" /><feGaussianBlur in="ra" stdDeviation={soft} result="rb" />
    <feFlood floodColor={c} floodOpacity={o} /><feComposite in2="rb" operator="in" result="rc" /><feComposite in="rc" in2="SourceAlpha" operator="in" result="rim" />
    {dim != null && <feColorMatrix in="SourceGraphic" type="matrix" values={`${dim} 0 0 0 0 0 ${dim} 0 0 0 0 0 ${dim * 1.15} 0 0 0 0 0 1 0`} result="dm" />}
    <feMerge><feMergeNode in="outline" /><feMergeNode in={dim != null ? 'dm' : 'SourceGraphic'} /><feMergeNode in="rim" /></feMerge></filter>;
export const Glow: React.FC<{ x: number; y: number; r: number; c: string; o?: number; id: string }> = ({ x, y, r, c, o = 1, id }) => <g style={{ mixBlendMode: 'screen' } as any}>
  <defs><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity="1" /><stop offset=".25" stopColor={c} stopOpacity=".45" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient></defs><circle cx={x} cy={y} r={r} fill={`url(#${id})`} opacity={o} /></g>;
// ночь: всё темнее, кроме пятна света (cx,cy,r) — глаз идёт туда, где действие
export const Night: React.FC<{ id: string; x: number; y: number; r: number; o?: number }> = ({ id, x, y, r, o = .8 }) => <g><defs><radialGradient id={id} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r}>
  <stop offset="0" stopColor="#03050c" stopOpacity="0" /><stop offset=".45" stopColor="#03050c" stopOpacity={o * .3} /><stop offset="1" stopColor="#03050c" stopOpacity={o} /></radialGradient></defs><rect x={-60} y={-60} width={1200} height={2040} fill={`url(#${id})`} /></g>;
// настоящая тень: от источника L через ноги героя, дальше len
export const Shade: React.FC<{ c: Cam; L: [number, number]; at: [number, number]; len: number; w?: number; o?: number }> = ({ c, L, at, len, w = 34, o = .75 }) => { const dx = at[0] - L[0], dz = at[1] - L[1], d = Math.hypot(dx, dz) || 1; const ux = dx / d, uz = dz / d;
  const e: [number, number] = [at[0] + ux * len, at[1] + uz * len]; const w2 = w * (1 + len / d * .9);
  return <path d={Q(c, [[at[0] - uz * w, 0, at[1] + ux * w], [at[0] + uz * w, 0, at[1] - ux * w], [e[0] + uz * w2, 0, e[1] - ux * w2], [e[0] - uz * w2, 0, e[1] + ux * w2]])} fill="#020308" opacity={o} style={{ filter: 'blur(5px)' }} />; };
const wreck = (c: Cam, t: number, T: number): Item | null => { const it = car(c, WRECK[0], WRECK[1], 7, t, true, { kind: 'camry', col: '#6a7488' }); if (!it) return null; const [x, y, k] = P(c)(WRECK[0], -70, WRECK[1]); const b = blinkHz(T);
  return { z: it.z, el: <g key="wreck">{it.el}<Glow id="wrg" x={x} y={y} r={620 * k} c={AMBER} o={b * .75} />{[-1, 1].map(s => <circle key={s} cx={x + s * 78 * k} cy={y} r={15 * k} fill="#ffc070" opacity={b} />)}</g> }; };
const sad: any = { tear: 1, brow: -4, browR: 36, eyeK: 1.12 }; // v42: brow .8 затирал «грусть» — девочка выглядела злой
const kidEl = (c: Cam, t: number, T: number, o: { back?: boolean; rim?: string; dark?: number; expr?: any } = {}): Item => { const [x, y, k] = P(c)(KID[0], 0, KID[1]); const s = k * 118 / 1130;
  return { z: KID[1], el: <g key="kid"><ellipse cx={x} cy={y} rx={150 * s} ry={24 * s} fill="#000" opacity={.6} />
    <Person who="kid" x={x} y={y - 1000 * s} s={s} t={t} expr={o.expr ?? 'sad'} talk={tk('kid', T)} look={[Math.sin(t * 1.7) * .7, .05]} L={{ dark: o.dark ?? .3 }} seed={4} rimId={o.rim ?? 'rkR'} backView={o.back}
      arms={[{ hand: [-46, 215], pose: 'fist', hint: [-.2, 1] }, { hand: [46, 225], pose: 'fist', hint: [.2, 1] }]} bs={sad} /></g> }; };
const her = (c: Cam, w: Who, X: number, Z: number, t: number, o: any = {}): Item => ({ z: Z, el: <InWorld key={w} c={c} who={w} X={X} Z={Z} t={t} dark={.6} seed={w.length + X} rimId="rkR" {...o} /> });
export const Defs: React.FC = () => <defs><Rim id="rkR" dx={-7} dy={3} c={AMBER} /><Rim id="rkL" dx={7} dy={3} c={COLD} o={.85} /><Rim id="rkB" dx={-5} dy={6} c={WARM} soft={1.6} dim={.3} />
  <Rim id="cuR" dx={-13} dy={4} c={AMBER} soft={5} /><Rim id="cuL" dx={12} dy={4} c={COLD} soft={5} o={.8} /><Rim id="cuW" dx={-12} dy={8} c={WARM} soft={4} /><Rim id="cuWL" dx={13} dy={7} c={WARM} soft={4} /></defs>;
const headlights = (c: Cam, Z: number, X = -175) => { const [x, y, k] = P(c)(X, -80, Z); return { x, y, k }; };
// далёкие фары: две точки с ореолом — зритель видит их раньше героев
const Far: React.FC<{ c: Cam; Z: number; o?: number; id: string; X?: number }> = ({ c, Z, o = 1, id, X }) => { const h = headlights(c, Z, X); const g = 90 * h.k; return <g opacity={o}><Glow id={id} x={h.x} y={h.y} r={90 + 900 * h.k} c={WARM} o={.9} />
  {[-1, 1].map(s => <circle key={s} cx={h.x + s * g} cy={h.y} r={5 + 22 * h.k} fill="#fff6dc" />)}</g>; };

// 1. ОБСТАНОВКА: из-за спин наших — пустой проспект, посреди зебры в миганье аварийки маленькая девочка
export const Wide: React.FC<ShotP> = ({ t, T, dur }) => { const k = ease(t, 0, dur); const b = blinkHz(T);
  const c: Cam = { x: lerp(560, 470, k), y: -112, z: lerp(2700, 2820, k), f: lerp(1900, 2250, k), cx: 500, cy: 900, yaw: -.56 };
  const wk = { back: true, walk: .8, rimId: 'rkR', dark: .85 };
  const ex: (Item | null)[] = [wreck(c, t, T), kidEl(c, t, T), her(c, 'dias', lerp(330, 300, k), lerp(3230, 3330, k), t, { ...wk, ph: .4 }), her(c, 'alik', lerp(470, 440, k), lerp(3190, 3280, k), t, { ...wk, ph: .9, phone: 1 })];
  const [kx, ky, kk] = P(c)(KID[0], -60, KID[1]);
  return <Shot t={t} id="w42" hh={3}><Defs /><W3 c={c} t={t} extra={ex} />
    <Night id="w42n" x={kx} y={ky} r={1150} o={.82} /><Glow id="w42g" x={kx + 60} y={ky} r={330 * kk + 120} c={AMBER} o={.12 + .3 * b} />
    {/* передний план: плечо Беки и Нурсултана — рамка кадра, не в фокусе */}
    <g style={{ filter: 'blur(5px)' }}><Person who="beka" x={lerp(60, 20, k)} y={lerp(900, 930, k)} s={1.25} t={t} backView L={{ dark: .95 }} rimId="cuR" seed={2} /></g></Shot>; };

// 2. ДЕВОЧКА КРУПНО: снизу, на уровне её глаз; половина лица в миганье аварийки, половина в лунном холоде
export const Kid2: React.FC<ShotP> = ({ t, T, dur }) => { const k = t / dur, b = blinkHz(T); const c: Cam = { x: -160, y: -80, z: 3300, f: 1300, cx: 540, cy: 1000, yaw: .25 };
  return <Shot t={t} id="k42" hh={5}><Defs /><Blur b={10}><W3 c={c} t={t} extra={[wreck(c, t, T)]} /></Blur><Night id="k42n" x={600} y={860} r={1100} o={.8} />
    <g transform={`translate(540,800) scale(${lerp(1, 1.1, k)}) rotate(-2.5) translate(-540,-800)`}>
      <Person who="kid" x={530} y={820} s={1.55} t={t} expr="sad" talk={tk('kid', T)} look={[lerp(-.7, .7, ease(t, .3, 1.5)), -.05]} hx={lerp(-.25, .3, ease(t, .3, 1.5))} L={{ dark: lerp(.6, .25, b), dir: [.9, .1] }} seed={9} rimId="cuR" bs={sad}
        arms={[{ hand: [-50, 250], pose: 'fist', hint: [-.2, 1] }, { hand: [50, 262], pose: 'fist', hint: [.2, 1] }]} /></g>
    <Glow id="k42g" x={1080} y={900} r={900} c={AMBER} o={b * .42} /><Glow id="k42l" x={0} y={500} r={700} c="#4a6fb8" o={.22} /></Shot>; };

// 3. ЛИЦА: лесенкой в глубину, а не строем; Бека ближе всех и говорит, за ним остальные поворачиваются на плач
export const React4: React.FC<ShotP> = ({ t, T, dur }) => { const b = blinkHz(T), b6 = vo('b6', T, t); const c: Cam = { x: 500, y: -130, z: 1200, f: 1100, cx: 540, cy: 860, yaw: .5 }; const k = ease(t, 0, dur);
  const turn = (d: number) => ease(t, b6 + d, b6 + d + .25); const L = (d: number) => ({ dark: lerp(d, d - .3, b), dir: [.9, .05] as [number, number] });
  return <Shot t={t} id="r42" hh={4}><Defs /><Blur b={12}><W3 c={c} t={t} extra={[]} /></Blur><Night id="r42n" x={520} y={760} r={1100} o={.85} />
    <g transform={`translate(540,800) scale(${lerp(1, 1.07, k)}) translate(-540,-800)`}>
      <g style={{ filter: 'blur(1.6px)' }}><Person who="alish" x={905} y={600} s={.82} t={t} expr="focus" seed={4} look={[lerp(-.4, .8, turn(.35)), 0]} hx={lerp(-.2, .35, turn(.35))} L={L(.75)} rimId="rkR" />
        <Person who="dias" x={610} y={500} s={.88} t={t} expr="worried" seed={3} look={[lerp(-.5, .8, turn(.15)), 0]} hx={lerp(-.3, .3, turn(.15))} L={L(.7)} rimId="rkR" /></g>
      <Person who="alik" x={850} y={860} s={1.2} t={t} expr="worried" seed={1} look={[lerp(-.6, .7, turn(0)), 0]} hx={lerp(-.3, .3, turn(0))} L={L(.6)} rimId="cuR" />
      <Person who="beka" x={330} y={760} s={1.62} t={t} expr="worried" talk={tk('beka', T)} seed={2} look={[.75, 0]} hx={.3} L={L(.5)} rimId="cuR" arms={[undefined, { hand: [215, 215], pose: 'stop', hint: [1, .6] }]} /></g>
    <Glow id="r42g" x={1120} y={900} r={1000} c={AMBER} o={b * .34} /></Shot>; };

// 4. БЕГУТ НА НАС: камера у девочки, у самой земли; лица видны, ноги, фонарик
export const Run4: React.FC<ShotP> = ({ t, T, dur }) => { const k = t / dur, b = blinkHz(T); const c: Cam = { x: -420, y: lerp(-62, -70, k), z: 3790, f: 900, cx: 600, cy: 960, yaw: 1.28 };
  const [sx, sy] = [Math.sin(t * 21) * 5, Math.abs(Math.sin(t * 10.5)) * 9]; const go = (a: number, z: number) => lerp(a, a - 560, k);
  const r = (w: Who, X: number, Z: number, ph: number, o: any = {}) => her(c, w, go(X, Z), Z, t, { walk: 1.6, sp: 3.3, ph, look: [-.1, .1], expr: 'worried', rimId: 'rkL', dark: .55, ...o });
  const ex: (Item | null)[] = [r('alik', 330, 3860, 0, { phone: -1 }), r('beka', 430, 4000, .5, { expr: 'tense' }), r('dias', 520, 3730, .8), r('alish', 640, 3620, .3, { expr: 'focus' })];
  ex.forEach(e => { if (e) e.z = -Number(e.z); }); // ракурс вдоль X: ближе к камере — тот, кто бежит первым
  const order = ['alish', 'dias', 'beka', 'alik']; const ex2 = order.map((w, i) => ({ ...ex.find(e => (e!.el as any).key === w)!, z: 100 - i }));
  return <Shot t={t} id="u42" hh={2} sh={[sx, sy]}><Defs /><W3 c={c} t={t} extra={[]} /><Night id="u42n" x={600} y={900} r={1150} o={.72} />{ex2.map(e => e.el)}
    <Glow id="u42f" x={620} y={960} r={520 + 260 * k} c={COLD} o={.34} /><Glow id="u42g" x={0} y={1050} r={760} c={AMBER} o={b * .4} />
    {/* девочка спиной — край кадра */}<g style={{ filter: 'blur(4px)' }}><Person who="kid" x={105} y={820} s={1.0} t={t} backView L={{ dark: .92 }} rimId="cuL" seed={9} /></g></Shot>; };

// 5. РАЗГОВОР на зебре: через её плечо на Алихана → её лицо (за ней вдали зажглись две точки) → Бека присел рядом (точки ближе, никто не видит)
const deep = (t: number): Cam => ({ x: -160, y: -96, z: 3380 + t * 4, f: 1150, cx: 540, cy: 900 });
export const Talk4: React.FC<ShotP> = ({ t, T, dur }) => { const kid2 = vo('kid2', T, t), b7 = vo('b7', T, t), b = blinkHz(T); const ph = t < kid2 - .12 ? 0 : t < b7 - .1 ? 1 : 2;
  if (ph === 0) { const c: Cam = { x: 200, y: -110, z: 3700, f: 1000, cx: 540, cy: 880, yaw: 1.1 }; const k = t / kid2;
    return <Shot t={t} id="t42a" hh={4}><Defs /><Blur b={9}><W3 c={c} t={t} extra={[]} /></Blur><Night id="t42an" x={560} y={860} r={1050} o={.8} />
      <g transform={`translate(540,900) scale(${lerp(1, 1.06, k)}) translate(-540,-900)`}>
        <g style={{ filter: 'blur(2px)' }}><Person who="dias" x={250} y={420} s={.98} t={t} expr="worried" seed={3} look={[.35, .4]} L={{ dark: .72 }} rimId="rkR" /><Person who="alish" x={960} y={450} s={.96} t={t} expr="focus" seed={4} look={[-.7, .1]} L={{ dark: .78 }} rimId="rkR" /></g>
        <Person who="alik" pose="crouch" x={600} y={850} s={1.36} t={t} expr="worried" talk={tk('alik', T)} seed={1} look={[-.3, .2]} L={{ dark: .28, dir: [-.5, .9] }} rimId="cuR"
          arms={[{ hand: [-70, 330], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#dff0ff', hint: [-1, .8] }, undefined]} /></g>
      <Glow id="t42f" x={510} y={1330} r={640} c={COLD} o={.5} /><Glow id="t42g" x={1100} y={900} r={760} c={AMBER} o={b * .3} />
      <g style={{ filter: 'blur(7px)' }}><Person who="kid" x={70} y={960} s={1.35} t={t} backView L={{ dark: .97 }} rimId="cuL" seed={9} /></g></Shot>; }
  const c = deep(t); const Z = lerp(26000, 13000, ease(t, kid2 + 1.0, dur)); const vis = ease(t, kid2 + 1.0, kid2 + 1.5);
  if (ph === 1) { const k = (t - kid2) / Math.max(.1, b7 - kid2);
    return <Shot t={t} id="t42b" hh={4}><Defs /><Blur b={7}><W3 c={c} t={t} extra={[]} /></Blur><Night id="t42bn" x={540} y={900} r={1050} o={.72} /><g transform="translate(250,-120)"><Far c={c} Z={Z} o={vis} id="t42far" /></g>
      <g transform={`translate(520,820) scale(${lerp(1, 1.16, k)}) translate(-520,-820)`}>
        <Person who="kid" x={490} y={850} s={1.5} t={t} expr="sad" talk={tk('kid', T)} seed={9} look={[lerp(-.25, .15, k), -.12]} hx={-.1} L={{ dark: .22, dir: [-.6, .8] }} rimId="cuL" bs={sad}
          arms={[{ hand: [-48, 250], pose: 'fist', hint: [-.2, 1] }, { hand: [48, 262], pose: 'fist', hint: [.2, 1] }]} /></g>
      <Glow id="t42c" x={260} y={1250} r={760} c={COLD} o={.42} /><Glow id="t42d" x={1100} y={1000} r={640} c={AMBER} o={b * .26} /></Shot>; }
  const hand = ease(t, b7 + .05, b7 + .4);
  return <Shot t={t} id="t42e" hh={3}><Defs /><Blur b={5}><W3 c={c} t={t} extra={[]} /></Blur><Night id="t42en" x={540} y={950} r={1100} o={.7} /><g transform="translate(-60,-90)"><Far c={c} Z={Z} id="t42far2" /></g>
    <Two t={t} T={T} hand={hand} /><Glow id="t42h" x={200} y={1350} r={760} c={COLD} o={.36} /><Glow id="t42i" x={1100} y={1000} r={640} c={AMBER} o={b * .24} /></Shot>; };
const Two: React.FC<{ t: number; T: number; hand: number; look?: number; w?: number }> = ({ t, T, hand, look = 0, w = 0 }) => <g>
  <Person who="kid" x={330} y={870} s={1.08} t={t} expr={look > .5 ? 'shock' : 'sad'} talk={false} seed={9} look={[lerp(.6, .1, look), lerp(-.1, -.3, look)]} hx={lerp(.25, 0, look)} L={{ dark: .3, dir: [-.6, .7] }} rimId={w ? 'cuW' : 'cuL'} bs={look > .5 ? undefined : sad}
    arms={[{ hand: [-46, 240], pose: 'fist', hint: [-.2, 1] }, { hand: [46, 250], pose: 'fist', hint: [.2, 1] }]} />
  <Person who="beka" pose="crouch" x={735} y={760} s={1.32} t={t} expr="worried" talk={tk('beka', T)} seed={2} look={[lerp(-.6, .1, look), .1]} hx={lerp(-.3, 0, look)} L={{ dark: .42, dir: [-.7, .6] }} rimId={w ? 'cuW' : 'cuR'}
    arms={[{ hand: [lerp(-120, -232, hand), lerp(400, 262, hand)], pose: 'open_palm', view: 'back', hint: [-1, .6] }, { hand: [120, 470], pose: 'relaxed' }]} /></g>;

// 6. ГУДОК: Диас крупно, за спиной растут фары — контровой свет ложится на плечи раньше, чем он понял
export const Horn4: React.FC<ShotP> = ({ t, T, dur }) => { const k = ease(t, 0, dur), turn = ease(t, .25, .5); const c = deep(0); const Z = lerp(12500, 8800, k); const h = headlights(c, Z);
  return <Shot t={t} id="h42" hh={5}><Defs /><Blur b={8}><W3 c={c} t={t} extra={[]} /></Blur><Night id="h42n" x={540} y={860} r={1150} o={.66} />
    <g transform={`translate(${lerp(170, 215, k)},-210)`}><Far c={c} Z={Z} id="h42far" /><Glow id="h42w" x={h.x} y={h.y} r={lerp(300, 820, k)} c={WARM} o={lerp(.3, .8, k)} /></g>
    <g transform={`translate(480,760) scale(${lerp(1, 1.09, k)}) rotate(${lerp(0, 2.5, k)}) translate(-480,-760)`}>
      <Person who="dias" x={430} y={800} s={1.72} t={t} expr={turn > .5 ? 'tense' : 'worried'} talk={tk('dias', T)} seed={3} look={[lerp(-.5, .95, turn), lerp(.3, -.1, turn)]} hx={lerp(-.3, .45, turn)} L={{ dark: .55, dir: [.9, -.2] }} rimId="cuW" /></g></Shot>; };

// 7. КАМАЗ: камера у асфальта за спинами; фары слепят, настоящие тени бегут на нас. Девочка с Бекой — прямо на его пути
export const Truck4: React.FC<ShotP> = ({ t: tr }) => { const t = Math.max(0, tr - .5); const k = clamp(t / 2.7); const near = Math.pow(k, 1.5); const [sx, sy] = shake(t, .2, 3.2, 4 + 26 * near);
  const c: Cam = { x: -80, y: lerp(-64, -46, k), z: lerp(3395, 3440, k), f: 1080, cx: 540, cy: 1000, roll: 0 }; const X = lerp(-150, -20, k); const Z = 4090 + (12500 - 4090) * Math.pow(1 - k, 2.3);
  const swerve = Math.sin(t * 5) * 2.2 * ease(t, .9, 1.6); const [x, y, kk] = P(c)(X, 0, Z); const s = kk * 250 / 660; const L: [number, number] = [X, Math.max(Z - 100, 4010)]; const lit = .25 + .75 * Math.pow(k, .7);
  const G: [Who, number, number, any][] = [['alik', -262, 3930, { lean: -4 * near, arms: [{ hand: [-190, 330], pose: 'open_palm', hint: [-1, .4] }, { hand: [150, 440], pose: 'open_palm', hint: [1, .4] }] }], ['dias', 118, 3850, { lean: 3 * near, arms: [{ hand: [-120, 480], pose: 'relaxed' }, { hand: [40, lerp(480, -10, ease(t, 1.1, 1.5))], pose: 'open_palm', view: 'back', hint: [1, -.1] }] }], ['alish', 48, 3950, { arms: [{ hand: [-110, 485], pose: 'fist' }, { hand: [112, 485], pose: 'fist' }] }]];
  const ex: (Item | null)[] = [wreck(c, t, tr), { z: Z, el: <g key="kamaz"><g transform={`translate(${x},${y}) rotate(${swerve}) scale(${s})`}><ellipse cx={0} cy={50} rx={380} ry={36} fill="#000" opacity={.7} /><TruckFront t={t} /></g></g> }];
  const h = headlights(c, Z, X);
  return <Shot t={t} id="q42" hh={3} sh={[sx, sy]}><Defs /><W3 c={c} t={t} extra={ex} /><Night id="q42n" x={h.x} y={h.y + 60} r={lerp(560, 1250, k)} o={.86} />
    {/* свет по асфальту к нам */}<path d={Q(c, [[X - 110, 0, Z - 60], [X + 110, 0, Z - 60], [X + 900, 0, 3420], [X - 900, 0, 3420]])} fill="#ffe2a8" opacity={.34 * lit} style={{ filter: 'blur(26px)', mixBlendMode: 'screen' } as any} />
    {[...G.map(g => [g[1], g[2]] as [number, number]), KID, [-222, 3780] as [number, number]].map((p, i) => <Shade key={i} c={c} L={L} at={p} len={900} o={.8 * lit} w={i === 3 ? 18 : 30} />)}
    <Glow id="q42w" x={h.x} y={h.y} r={230 + 520 * h.k} c={WARM} o={.85} />{[-1, 1].map(d => <g key={d}><Glow id={'q42' + d} x={h.x + d * 90 * h.k} y={h.y + 10 * h.k} r={50 + 170 * h.k} c="#fff4d6" /><ellipse cx={h.x + d * 90 * h.k} cy={h.y + 10 * h.k} rx={120 + 560 * h.k} ry={3 + 5 * h.k} fill="#fff4d6" opacity={.35} style={{ filter: 'blur(3px)' }} /></g>)}
    {/* герои поверх света — силуэты с горячим контуром */}
    {G.map(([w, gx, gz, o]) => ({ z: gz, el: <InWorld key={w} c={c} who={w} X={gx} Z={gz} t={t} back dark={.97} rimId="rkB" seed={gx} {...o} /> })).concat(([{ z: 3800, el: <InWorld key="beka" c={c} who="beka" X={-222} Z={3785} t={t} back dark={.97} rimId="rkB" seed={2} pose="crouch" arms={[{ hand: [-100, 420], pose: 'relaxed' }, { hand: [215, 300], pose: 'open_palm', view: 'back', hint: [1, .5] }]} /> }, kidEl(c, t, 0, { back: true, rim: 'rkB', dark: .97 })]) as any).sort((a, b) => b.z - a.z).map(e => e.el)}
    <rect width={1080} height={1920} x={0} fill="#fff1cf" opacity={.42 * Math.pow(clamp((t - 2.3) / .7), 2)} style={{ mixBlendMode: 'screen' } as any} /></Shot>; };

// 8. КАБИНА: сначала крупно улика — перчатка на зеркале, рывок назад — водитель-силуэт (тот же рисунок Cab3, другая крупность)
export const Cab4: React.FC<ShotP> = p => { const { t } = p; const a = t < .85; const k = ease(t, .85, p.dur); const z = a ? lerp(2.5, 2.7, t / .85) : lerp(1.16, 1.34, k);
  const ox = a ? 775 : 560, oy = a ? 590 : 800; const cy = a ? 860 : lerp(800, 860, k);
  return <AbsoluteFill style={{ background: '#05060a', overflow: 'hidden' }}><AbsoluteFill style={{ transformOrigin: '0 0', transform: `translate(50%,${cy / 19.2}%) rotate(${a ? 5 : lerp(-3, -5, k)}deg) scale(${z}) translate(${-ox / 10.8}%,${-oy / 19.2}%)` }}><Cab3 {...p} /></AbsoluteFill>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
      {/* улица несётся в стекле */}{Array.from({ length: 5 }, (_, i) => { const u = ((t * 2.6 + i / 5) % 1); return <path key={i} d={`M${lerp(620, -200, u * u)},${lerp(560, 300, u)} l${-60 - 240 * u},${-30 - 60 * u} l${20 + 40 * u},${90 + 160 * u}Z`} fill="#8fb0e8" opacity={.1 * (1 - u) + .03} />; })}
      <Night id="c42n" x={560} y={a ? 820 : 860} r={1150} o={a ? .35 : .5} />
      {!a && <Glow id="c42g" x={560} y={1290} r={620} c="#ff9a4a" o={.34 + .06 * Math.sin(t * 40)} />}</svg></AbsoluteFill>; };

// 9. НУРСУЛТАН УЗНАЛ: свет фар ползёт по лицу снизу-сбоку, зрачки сужаются; он единственный не закрывается рукой
export const Know4: React.FC<ShotP> = ({ t, T, dur }) => { const k = ease(t, 0, dur); const c: Cam = { x: 300, y: -120, z: 1500, f: 1000, cx: 540, cy: 860, yaw: -.35 }; const fl = .92 + .08 * Math.sin(t * 37); const [sx, sy] = shake(t, 0, 2, 5);
  return <Shot t={t} id="n42" hh={3} sh={[sx, sy]}><Defs /><Blur b={13}><W3 c={c} t={t} extra={[]} /></Blur><Night id="n42n" x={560} y={760} r={lerp(1000, 1300, k)} o={.88} />
    <g transform={`translate(540,760) scale(${lerp(1, 1.2, k)}) translate(-540,-760)`}><Person who="alish" x={540} y={820} s={2.25} t={t} expr={k > .4 ? 'shock' : 'focus'} talk={tk('alish', T)} seed={4} look={[0, .02]} L={{ dark: lerp(.72, .12, k), dir: [-.95, .25] }} rimId="cuWL" bs={{ pupil: lerp(1, .62, k) }} /></g>
    <Glow id="n42g" x={lerp(-260, 60, k)} y={1050} r={lerp(700, 1250, k)} c={WARM} o={lerp(.15, .72, k) * fl} /></Shot>; };

// 10. ГЛАЗАМИ КАМАЗА: группа в пятне фар, вокруг чернота, тени уходят в улицу. Бека закрыл девочку собой
export const Freeze4: React.FC<ShotP> = ({ t, T }) => { const w = ease(t, 0, 2.2); const c: Cam = { x: -150, y: -150, z: lerp(3440, 3530, w * w), f: 1120, cx: 540, cy: 760 }; const [sx, sy] = shake(t, 0, 2.6, 5 + w * 14); const L: [number, number] = [-150, 3000];
  const G: [Who, number, number, any][] = [
    ['alik', -262, 3900, { expr: 'shock', lean: -5, look: [.2, -.1], arms: [{ hand: [-215, 300], pose: 'open_palm', hint: [-1, .4] }, { hand: [150, 250], pose: 'open_palm', view: 'palm', hint: [1, .4] }] }],
    ['dias', -38, 3890, { expr: 'shock', lean: 4, look: [-.2, -.1], arms: [{ hand: [-30, 60], pose: 'open_palm', view: 'palm', hint: [-1, .5] }, { hand: [120, 480], pose: 'relaxed' }] }],
    ['alish', -112, 3985, { expr: 'focus', look: [0, 0] }]];
  const ex = [...G.map(([w2, X, Z, o]) => her(c, w2, X, Z, t, { dark: .12, rimId: 'rimLit', talk: tk(w2, T), ...o })),
    her(c, 'beka', -196, 3800, t, { dark: .1, rimId: 'rimLit', pose: 'crouch', expr: 'shock', talk: tk('beka', T), look: [.1, -.2], arms: [{ hand: [-190, 300], pose: 'open_palm', view: 'palm', hint: [-1, .5] }, { hand: [205, 330], pose: 'open_palm', view: 'back', hint: [1, .5] }] }), kidEl(c, t, T, { dark: .1, rim: 'rimLit', expr: 'shock' })] as Item[];
  const [gx, gy] = P(c)(-150, 0, 3830);
  return <Shot t={t} id="f42" hh={3} sh={[sx, sy]}><Defs /><W3 c={c} t={t} extra={[]} zebra={[c.z + 60, 4000]} /><Night id="f42n" x={gx} y={gy - 180} r={1000} o={.93} />
    <ellipse cx={gx} cy={gy} rx={760} ry={210} fill="#ffe9bc" opacity={.4 + .2 * w} style={{ filter: 'blur(50px)', mixBlendMode: 'screen' } as any} />
    <defs><linearGradient id="f42b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#04050a" stopOpacity="0" /><stop offset=".55" stopColor="#04050a" stopOpacity=".88" /><stop offset="1" stopColor="#04050a" stopOpacity=".96" /></linearGradient></defs><rect x={-80} y={1300} width={1240} height={700} fill="url(#f42b)" />{/* низ уходит в темноту; зебра тянется под камеру (zebra от c.z), иначе её край режет кадр квадратом */}
    {ex.map((e, i) => { const p = i < 3 ? [G[i][1], G[i][2]] : i === 3 ? [-205, 3800] : KID; return <Shade key={i} c={c} L={L} at={p as [number, number]} len={420} w={i === 4 ? 14 : 22} o={.55} />; })}
    {ex.sort((a, b) => b.z - a.z).map(e => e.el)}
    {[-1, 1].map(d => <Glow key={d} id={'f42' + d} x={540 + d * 430} y={1900} r={lerp(620, 1250, w)} c="#fff0cc" o={lerp(.35, .85, w)} />)}</Shot>; };

// 11. ТИШИНА: кадр выгорает в чёрное, остаются две фары и гаснут по одной
export const White4: React.FC<ShotP> = ({ t, dur }) => { const o = (a: number) => 1 - ease(t, a, a + .22); return <AbsoluteFill style={{ background: '#030408' }}><svg viewBox="0 0 1080 1920" width="100%" height="100%">
  <rect width={1080} height={1920} fill="#fff4da" opacity={1 - ease(t, 0, .22)} />
  {[-1, 1].map(d => <g key={d} opacity={o(d < 0 ? dur - .52 : dur - .28)}><Glow id={'w4' + d} x={540 + d * 210} y={930} r={420} c={WARM} /><circle cx={540 + d * 210} cy={930} r={60} fill="#fff8e6" style={{ filter: 'blur(6px)' }} /></g>)}</svg></AbsoluteFill>; };

// переход: ответ Беки — крупно, в свете фар такси (раньше третий раз повторялся тот же общий план)
export const BekaAns: React.FC<{ t: number; T: number; t0: number; bg: React.ReactNode }> = ({ t, T, t0, bg }) => { const k = ease(t, t0, t0 + 2); return <Shot t={t} id="b42" hh={5}><Defs /><Blur b={9}>{bg}</Blur><Night id="b42n" x={560} y={800} r={1100} o={.72} />
  <g transform={`translate(540,800) scale(${lerp(1, 1.09, k)}) rotate(1.5) translate(-540,-800)`}><Person who="beka" x={575} y={790} s={1.72} t={t} expr="annoyed" talk={tk('beka', T)} seed={2} look={[-.75, .05]} hx={-.35} L={{ dark: .22, dir: [-.95, .3] }} rimId="cuL"
    arms={[undefined, { hand: [205, 235 + Math.sin(t * 8) * 14], pose: 'open_palm', view: 'palm', hint: [1, .5] }]} /></g>
  <Glow id="b42g" x={-60} y={1250} r={1100} c="#eaf0ff" o={.5} /></Shot>; };
export { D };
