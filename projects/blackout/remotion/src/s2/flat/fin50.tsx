// v50 (2026-12-23): хук и переход к девочке на Тулебаева у «Арасана». Девочка стоит у тротуара (X 455, бордюр 400); ребята выходят слева и переходят к ней дорогу по зебре.
import React from 'react'; import { AbsoluteFill } from 'remotion';
import { Person, Who } from '../../s1/rig'; import { ShotP } from '../common2'; import { ease, lerp, clamp, P, Cam, InWorld, runRig } from '../kit';
import { Item } from './persp'; import { Shot } from './v24'; import { Glow, Night, Defs, KidCry } from './p4v42'; import { Lights, Cast } from './p4v45'; import { RW } from './real'; import { car3 } from './ulica';
const AMBER = '#ff9a3c', WARM = '#ffd28a', COLD = '#a9cdf5';
export const KID5: [number, number] = [560, 3800]; const WR: [number, number] = [285, 4560];
export const hz = (T: number) => { const q = (T * 1.45) % 1; return q < .5 ? 1 - q * .5 : .1; };
/** брошенная машина с аварийкой у бордюра — единственный свет вокруг девочки */
export const wreckIt = (g: any) => [car3(g, 137.4 + WR[0] / 100, 386 + (WR[1] - 3800) / 100, 180, '#6a7488', { on: false })];
export const Haz: React.FC<{ c: Cam; T: number; id: string }> = ({ c, T, id }) => { const [x, y, k] = P(c)(WR[0], -72, WR[1] - 225), b = hz(T); return <g><Glow id={id} x={x} y={y} r={Math.max(90, 560 * k)} c={AMBER} o={b * .8} />{[-1, 1].map(s => <circle key={s} cx={x + s * 74 * k} cy={y} r={11 * k} fill="#ffc070" opacity={b} />)}</g>; };
const kid = (c: Cam, t: number, T: number, o: any = {}): Item => { const [x, y, k] = P(c)(KID5[0], 0, KID5[1]), s = k * 106 / 1130; return { z: 0, el: <g key="kid"><ellipse cx={x} cy={y} rx={150 * s} ry={24 * s} fill="#000" opacity={.6} /><KidCry x={x} y={y - 1000 * s} s={s} t={t} T={T} look={[-.4, -.1]} hx={-.2} L={{ dark: .14 }} rimId="rkR" {...o} /></g> }; };
const depth = (c: Cam, X: number, Z: number) => { const a = c.yaw ?? 0; return (X - c.x) * Math.sin(a) + (Z - c.z) * Math.cos(a); };
const her = (c: Cam, w: Who, X: number, Z: number, t: number, o: any = {}): Item => ({ z: depth(c, X, Z), el: <InWorld key={w} c={c} who={w} X={X} Z={Z} t={t} dark={.5} seed={w.length} rimId="rkR" {...o} /> });
const draw = (L: Item[]) => L.sort((a, b) => b.z - a.z).map((e, i) => <React.Fragment key={i}>{e.el}</React.Fragment>);

// 1. ВЫШЛИ НА ТУЛЕБАЕВА: из-за спин — дорога, на той стороне у бордюра маленькая девочка в миганье аварийки, за ней «Арасан»
export const Wide50: React.FC<ShotP> = ({ t, T, dur }) => { const k = ease(t, 0, dur), b = hz(T); const c: Cam = { x: lerp(-760, -700, k), y: -165, z: lerp(3310, 3350, k), f: lerp(1050, 1230, k), cx: 520, cy: 960, yaw: 1.02 };
  const wk = { back: true, walk: .8, rimId: 'rkR', dark: .72 }, [kx, ky] = P(c)(KID5[0], -60, KID5[1]);
  return <Shot t={t} id="w50" hh={3}><Defs /><RW loc="tul" c={c} t={t} it={wreckIt} moon={[250, 270]} /><Night id="w50n" x={kx} y={ky - 60} r={1250} o={.6} /><Haz c={c} T={T} id="w50h" /><Glow id="w50g" x={kx} y={ky} r={260} c={AMBER} o={.2 + .35 * b} />
    {draw([kid(c, t, T), her(c, 'dias', lerp(-420, -395, k), lerp(3800, 3802, k), t, { ...wk, ph: .4 }), her(c, 'alik', lerp(-450, -425, k), lerp(3625, 3630, k), t, { ...wk, ph: .9, phone: 1 })])}
    <g style={{ filter: 'blur(5px)' }}><Person who="beka" x={lerp(80, 30, k)} y={lerp(960, 985, k)} s={1.22} t={t} backView L={{ dark: .9 }} rimId="cuR" seed={2} /></g></Shot>; };

// 4. ПЕРЕХОДЯТ ДОРОГУ: общий сбоку — вся зебра в кадре, бегут слева направо к тротуару, где девочка. Видно откуда, куда и что дорога осталась позади
export const Run50: React.FC<ShotP> = ({ t, T, dur }) => { const k = clamp(t / dur), b = hz(T); const c: Cam = { x: lerp(-30, 270, ease(k, 0, .95)), y: -150, z: 2890, f: lerp(1120, 1720, ease(k, 0, .95)), cx: 540, cy: lerp(900, 860, k), yaw: .1 };
  const go = (d: number) => { const q = clamp(k * 1.12 - d), e = 1 - Math.pow(1 - q, 1.35); return e; };
  const run = (w: Who, x1: number, Z: number, d: number, ph: number, x0: number, expr: string): Item => { const e = go(d), X = lerp(x0, x1, e), [x, y, q] = P(c)(X, 0, Z), s = q * 175 / 1130, st = e > .97 && k > .9; const R = st ? {} : runRig(t, 2.9, ph, 1) as any; return { z: depth(c, X, Z), el: <g key={w}><ellipse cx={x} cy={y} rx={180 * s} ry={22 * s} fill="#000" opacity={.5} /><Person who={w} x={x} y={y - 1000 * s} s={s} t={t + w.length} {...R} hx={.8} look={[.8, .15]} L={{ dark: .22 }} rimId="lW" seed={w.length} expr={expr as any} /></g> }; };
  return <Shot t={t} id="u50" hh={2} sh={[Math.sin(t * 21) * 4, Math.abs(Math.sin(t * 10.5)) * 6]}><Defs /><Lights /><RW loc="tul" c={c} t={t} it={wreckIt} moon={[300, 250]} /><Night id="u50n" x={620} y={1000} r={1250} o={.5} /><Haz c={c} T={T} id="u50h" /><Glow id="u50g" x={760} y={1050} r={520} c={AMBER} o={b * .3} />
    {draw([kid(c, t, T), run('alik', 455, 3745, 0, 0, -230, 'worried'), run('beka', 425, 3910, .05, .5, -330, 'tense'), run('dias', 330, 3700, .1, .8, -400, 'worried'), run('alish', 235, 3850, .14, .3, -480, 'focus')])}</Shot>; };

// ХУК: стоят вместе у тротуара, за спиной «Арасан»; слева по улице накатывает свет — ползёт по камню, тени разворачиваются. Нурсултана в хуке нет (он тайна серии)
const G5: [Who, number, number, any][] = [['alik', 560, 3880, { expr: 'worried', arms: [{ hand: [-215, 120], pose: 'open_palm', view: 'palm', hint: [-1, .5] }, { hand: [128, 500], pose: 'relaxed', hint: [1, .3] }] }], ['beka', 555, 3715, { expr: 'shock', arms: [{ hand: [-128, 500], pose: 'fist', hint: [-1, .3] }, { hand: [128, 495], pose: 'fist', hint: [1, .3] }] }], ['dias', 590, 3645, { expr: 'shock', arms: [{ hand: [-190, 150], pose: 'stop', view: 'palm', hint: [-1, .5] }, { hand: [130, 498], pose: 'relaxed', hint: [1, .3] }] }]];
export const Hook50: React.FC<{ t: number; T: number; dur?: number }> = ({ t, T, dur = 1.2 }) => { const k = clamp(t / dur), w = k * k; const c: Cam = { x: lerp(-150, -95, k), y: -138, z: 3500, f: lerp(1500, 1660, k), cx: 520, cy: 1150, yaw: 1.12 }; const a = 3 + 15 * w, tr = ease(t, .12, .4), L: [number, number] = [lerp(200, 330, w), lerp(9000, 4700, k)];
  return <Shot t={t} id="hk50" hh={0} sh={[Math.sin(t * 57) * a, Math.cos(t * 49) * a]}><Defs /><Lights /><RW loc="tul" c={c} t={t} moon={[800, 230]} clean l={.62 + .34 * w} sweep={lerp(.05, .75, k)} />
    <Night id="hk5n" x={420} y={1050} r={1300} o={lerp(.62, .28, w)} /><path d="M-100,1130 L1200,1080 L1200,1420 L-100,1960Z" fill="#ffe2a8" opacity={lerp(.08, .55, w)} style={{ filter: 'blur(60px)', mixBlendMode: 'screen' } as any} />
    {G5.map(([n, X, Z, q], i) => <Cast key={n} id={'hk5' + i} c={c} L={L} at={[X, Z]} len={420} arms={q.arms} o={.25 + .55 * k} spread={.4} />)}
    {draw([...G5.map(([n, X, Z, q]) => her(c, n, X, Z, t, { dark: lerp(.4, .04, k), rimId: 'lWL', look: [lerp(.1, -.9, tr), -.05], hx: lerp(.1, -.55, tr), ...q })), { z: depth(c, 470, 3795), el: (() => { const [x, y, q] = P(c)(470, 0, 3795), s = q * 106 / 1130; return <g><ellipse cx={x} cy={y} rx={150 * s} ry={24 * s} fill="#000" opacity={.6} /><Person who="kid" x={x} y={y - 1000 * s} s={s} t={t} expr="shock" look={[-.8, -.1]} hx={lerp(0, -.5, tr)} L={{ dark: lerp(.3, .02, k) }} rimId="lWL" seed={9} arms={[{ hand: [-96, 250], pose: 'fist', hint: [-1, .6] }, { hand: [96, 250], pose: 'fist', hint: [1, .6] }]} /></g>; })() }])}
    <Glow id="hk5a" x={-60} y={1090} r={lerp(380, 1500, w)} c={WARM} o={lerp(.5, 1, k)} /><Glow id="hk5b" x={-20} y={1100} r={lerp(120, 760, w)} c="#fffbe8" o={lerp(.5, 1, k)} /><rect x={-80} y={-80} width={1240} height={2080} fill="#fff1cf" opacity={.8 * ease(t, dur - .28, dur)} style={{ mixBlendMode: 'screen' } as any} /></Shot>; };
void COLD; void AbsoluteFill;
