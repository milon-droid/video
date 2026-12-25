// филлер «Одна галочка»: планы. Класс — одна комната (classroom.tsx), ракурсы — камеры.
import React from 'react';
import { FT } from './ftext';
import { AbsoluteFill, staticFile } from 'remotion';
import { RigDefs, Expr, Person, PhoneGlow, Who, lightOf } from '../s1/rig';
import { CloseArm } from '../s1/arm';
import { Kitchen } from '../s1/sets';
import { KbtuDusk, ArbatFront } from './vista';
import { handheld } from '../s2/kit';
import { ChatScreen, Msg, ARU_HIST } from '../s1/ui';
import { Bedroom, Hall, Atrium, CafeIn, CafeTable } from './sets2';
import { Sprite3, toCam } from './room3';
import { SchoolYard, schoolSign, KbtuFacade, ArbatOut, cafeSign } from './ext';
import { Rain, Leaves, Dust, PaperBits, Umbrella, Note, Notebooks, BeanieItem } from './fx';
import { walkRig, walkArms } from '../s2/kit';
import { LOOKS } from '../s1/rig';
import { Scene3, CamT, cam2, person, El, group, box, rect, Face3, V3, plane } from './room3';
import { Classroom, Kid, RD } from './classroom';
import { talking } from './timeline.mjs';
import { DeskTop } from './shots6';
import { Backpack, bagS } from './bag';
export type ShotP = { t: number; T: number; dur: number };
export const ease = (t: number, a: number, b: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const Svg: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = '#000' }) => (<AbsoluteFill style={{ background: bg }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
  <RigDefs rim="#ffe2b0" /><RigDefs id="rimWarm" rim="#ffd9a0" /><RigDefs id="rimCold" rim="#8fc8ff" />{children}</svg></AbsoluteFill>);
export const DAY = { dark: 0, rim: '#ffe2b0', dir: [-1, -.4] as [number, number] };
// рассадка 7 «Б»: [колонка 0 окно … 2 дверь, ряд 0 задний … 3 передний, место 0/1]
export const K = (T: number, o: Partial<Record<string, Partial<Kid> & { expr?: Expr; hx?: number; look?: [number, number]; P?: any }>> = {}, nurHere = true): Kid[] => {
  const base: (Kid & { expr?: Expr })[] = [
    { who: 'diasK', seat: [1, 1, 0], seed: 1 }, { who: 'aruK', seat: [0, 2, 1], seed: 2 }, { who: 'timur', seat: [2, 1, 0], seed: 3 },
    { who: 'k1', seat: [0, 0, 0], seed: 4 }, { who: 'k2', seat: [0, 1, 1], seed: 5 }, { who: 'k3', seat: [2, 2, 1], seed: 6 },
    { who: 'k4', seat: [2, 0, 1], seed: 7 }, { who: 'k5', seat: [1, 2, 0], seed: 8 }, { who: 'k6', seat: [1, 3, 1], seed: 9 }, { who: 'k2', seat: [2, 3, 0], seed: 10, h: 1.6 }];
  if (nurHere) base.push({ who: 'nurK', seat: [1, 1, 1], seed: 11, h: 1.6 });
  return base.map(k => { const x = o[k.who] || {}; const { expr, hx, look, ...rest } = x as any;
    const st = (rest.pose ?? k.pose) === 'stand';
    return { ...k, ...rest, props: (back: boolean) => ({ expr: expr ?? 'neutral', hx: hx ?? 0, look, talk: talking(k.who, T), L: DAY, ...(st ? {} : seatAct(k.seed ?? 1, T, expr ?? 'neutral')), ...(x as any).P }) }; }); };

// v3 (разбор №9 «сидят столбом, одинаковые позы»): у каждого сидящего — своё дело за партой по seed; смех — с движением тела и рук
export const PEN = <rect x={-3} y={-46} width={7} height={54} rx={3} fill="#1d3fa8" />;
export const seatAct = (seed: number, T: number, expr: Expr): any => { const ph = seed * 1.7, w = Math.sin(T * 2.2 + ph);
  if (expr === 'grin') { const b = Math.abs(Math.sin(T * 9 + ph)); const sh = Math.sin(T * 17 + ph) * 3; // смех: плечи трясутся, рука к животу / ко рту / в сторону Диаса / по парте
    const v = seed % 4; const arms = v === 0 ? [{ hand: [-45, 370 + b * 20], pose: 'open_palm' }, { hand: [80, 250 + b * 45], pose: 'open_palm' }]
      : v === 1 ? [{ hand: [-100, 300], pose: 'relaxed' }, { hand: [22, 70 + b * 15], pose: 'fist' }]
      : v === 2 ? [{ hand: [-210, 140 + b * 20], pose: 'point_side' }, { hand: [45, 380 + b * 15], pose: 'open_palm' }]
      : [{ hand: [-30, -20 + b * 20], pose: 'open_palm' }, { hand: [105, 285], pose: 'relaxed' }];
    return { arms, tilt: sh + (v === 2 ? -4 : 3), lean: .15 + b * .2 }; }
  // v7 («ученики пустоватые, без действий»): кто-то тянет руку, шепчется с соседом, подпёр щёку, листает учебник
  const v2 = seed % 10;
  if (v2 === 6) return { arms: [{ hand: [-60 + w * 6, -330], pose: 'open_palm' }, { hand: [90, 290], pose: 'relaxed' }], tilt: -3, hx: .1 };
  if (v2 === 7) return { arms: [{ hand: [-30, 40], pose: 'open_palm' }, { hand: [100, 300], pose: 'relaxed' }], hx: .7, talk: Math.sin(T * 3 + ph) > 0, tilt: 6, look: [.8, 0] };
  if (v2 === 8) return { arms: [{ hand: [10, 90], pose: 'fist' }, { hand: [100, 300], pose: 'relaxed' }], tilt: 7, look: [-.3, .3], expr: 'neutral' };
  if (v2 === 9) return { arms: [{ hand: [-90, 290], pose: 'relaxed' }, { hand: [60 + Math.abs(Math.sin(T * 1.3 + ph)) * 60, 250], pose: 'pinch' }], look: [.2, .8] };
  const v = seed % 6; const arms = v === 0 ? [{ hand: [-95, 275], pose: 'relaxed' }, { hand: [55 + Math.sin(T * 13 + ph) * 14, 255], pose: 'pinch', item: PEN }]
    : v === 1 ? [{ hand: [-100, 285], pose: 'relaxed' }, { hand: [18, 75 + w * 6], pose: 'fist' }]
    : v === 2 ? [{ hand: [-112, 285], pose: 'relaxed' }, { hand: [108, 292], pose: 'open_palm' }]
    : v === 3 ? [{ hand: [-70 + w * 18, 278], pose: 'smooth_cloth' }, { hand: [92, 252], pose: 'pinch' }]
    : v === 4 ? [{ hand: [-28, 45 + w * 5], pose: 'open_palm' }, { hand: [82, 282], pose: 'relaxed' }]
    : [{ hand: [-100, 292], pose: 'relaxed' }, { hand: [70, 238 + Math.abs(Math.sin(T * 5 + ph)) * 16], pose: 'pinch', item: PEN }];
  return { arms, tilt: w * 2 }; };

// рюкзак: в руке (единицы Person) и на стуле/полу (мир)
export const BagSvg: React.FC<{ c?: string }> = ({ c = '#7A2A30' }) => <g transform="translate(0,190) scale(.8)"><Backpack c={c} /></g>;
const bag3 = (x: number, y: number, z: number, c = '#7A2A30'): El => bagS([x, y, z], c, .42, { lean: y > .1 ? 0 : -6 });

// ── 3. Новенький: (а) с задних парт — учительница и Нурсултан у доски, класс хихикает; (б) спереди — Диас убирает рюкзак со стула, Нурсултан садится ──
// v3 (разбор №4): рюкзак лежит на соседнем стуле → Диас берёт его за лямку, переносит на пол со своей стороны; камера ближе и сбоку
export const DNew: React.FC<ShotP> = ({ t, T }) => { const B = t > 3.1; const tt = B ? t - 3.1 : t;
  const cam: CamT = B ? cam2(0, .9, 3.8, 180, lerp(400, 430, tt / 2.5), { front: 1.2, tilt: 12 }) : cam2(lerp(.75, .6, tt / 3.1), 1.1, 8.6, 0, lerp(290, 330, tt / 3.1), { front: 4.2, cy: 900, tilt: 8 });
  const reach = ease(tt, 0, .45), lift = ease(tt, .45, .8), swing = ease(tt, .8, 1.3), drop = ease(tt, 1.3, 1.55);
  const inHand = B && tt > .45 && tt <= 1.5, onFloor = B && tt > 1.5;
  const hand: [number, number] = tt < .45 ? [lerp(-96, -330, reach), lerp(520, 470, reach)] : tt < .8 ? [lerp(-330, -190, lift), lerp(470, -60, lift)] : tt < 1.3 ? [lerp(-190, 230, swing), lerp(-60, -30, swing) - Math.sin(swing * Math.PI) * 60] : [lerp(230, 260, drop), lerp(-30, 560, drop)];
  const nk = ease(tt, 1.5, 2.2); const nSit = B && tt > 2.2;
  const kids = K(T, { timur: { expr: 'grin', hx: .7 }, k4: { expr: 'smile', hx: -.5 }, k3: { expr: 'grin', hx: .5 }, k5: { expr: 'smile', hx: .4 },
    diasK: { expr: tt > 1.6 && B ? 'smile' : 'neutral', hx: B ? (tt < 1.4 ? lerp(-.4, .4, swing) : .55) : .1, look: B ? (tt < 1.4 ? [lerp(-.6, .5, swing), .3] : [.6, 0]) : undefined,
      P: B ? { arms: [{ hand, pose: inHand ? 'fist' : reach > .5 && !onFloor ? 'open_palm' : 'relaxed', item: inHand ? <g transform="translate(0,78)"><BagSvg /></g> : undefined, itemUpright: true }, { hand: [96, 300], pose: 'relaxed' }] } : undefined } }, nSit);
  const els: El[] = [...Classroom(t, kids)];
  if (!B) els.push(person('teach', [.25, 0, 8.7], { t, h: 1.66, face: 180, props: () => ({ expr: 'smile', talk: talking('teach', T), L: DAY, hx: .2, arms: [{ hand: [-100, 560], pose: 'relaxed' }, { hand: [lerp(120, 260, ease(t, .4, 1.0)), lerp(450, 230, ease(t, .4, 1.0)) + Math.sin(t * 5) * 12], pose: 'presenting' }] }) }),
    person('nurK', [1.05, 0, 8.55], { t, h: 1.6, face: 180, seed: 11, props: () => ({ expr: 'neutral', L: DAY, look: [lerp(.2, -.4, ease(t, 1.2, 1.8)), .3], hx: lerp(0, -.3, ease(t, 1.2, 1.8)), arms: [{ hand: [-80, 300], pose: 'fist' }, { hand: [100, 560], pose: 'relaxed' }] }) }), bag3(.3, .45, 3.7));
  else { if (!inHand) els.push(onFloor ? bag3(-.78, 0, 3.8) : bag3(.3, .45, 3.7)); if (!nSit) els.push(person('nurK', [lerp(1.15, .32, nk), 0, lerp(2.9, 3.75, nk)], { t, h: 1.6, face: lerp(60, 0, nk), seed: 11, props: () => ({ expr: 'neutral', L: DAY, hx: .5, look: [-.4, .1] }) })); }
  return <Svg bg="#3a2418"><Scene3 cam={cam} els={els} /></Svg>; };

// v3: сердце держат за верхнюю ложбинку (0,0) — тело уходит от кисти
export const Heart: React.FC<{ s?: number; sign?: number; text?: boolean; at?: 'grip' | 'center' }> = ({ s = 1, sign = 0, text = true, at = 'grip' }) => <g transform={`scale(${s}) ${at === 'grip' ? 'translate(0,54) ' : ''}rotate(-8)`}><path d="M0,40 C-70,-10 -60,-70 -18,-62 C-6,-60 0,-50 0,-42 C0,-50 6,-60 18,-62 C60,-70 70,-10 0,40Z" fill="#D8283A" stroke="#8A1020" strokeWidth={4} />
  <path d="M-30,-30 Q-10,-40 0,-20" stroke="#fff" strokeWidth={3} fill="none" opacity={.8} />{text && <g><FT mw={54} x={0} y={-8} textAnchor="middle" fontFamily="Rub" fontWeight={700} fontSize={13} fill="#fff">Ты лучше</FT><FT mw={54} x={0} y={8} textAnchor="middle" fontFamily="Rub" fontWeight={700} fontSize={13} fill="#fff">всех</FT>
  {sign > 0 && <FT mw={40} x={22} y={26} fontFamily="Rub" fontWeight={700} fontSize={14} fill="#fff" opacity={sign} style={{ fontStyle: 'italic' }}>— Д.</FT>}</g>}</g>;
export const Title: React.FC<{ t: number; a: number; b: number; children: React.ReactNode; top?: number }> = ({ t, a, b, children, top = 260 }) => { const k = ease(t, a, a + .4) * (1 - ease(t, b - .4, b));
  // v3 (разбор №10): крупнее, на тёмной плашке — читается на любом фоне
  return <div style={{ position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', opacity: k, transform: `translateY(${(1 - k) * 14}px)` }}>
    <div style={{ fontFamily: 'JBM', fontWeight: 800, fontSize: 50, letterSpacing: 5, color: '#fff', background: 'rgba(14,16,24,.72)', padding: '14px 30px', borderRadius: 14, boxShadow: '0 6px 24px #0006', borderLeft: '6px solid #F4C542' }}>{children}</div></div>; };

// ── 2. Мел по доске: «2 сентября 2019 · 7 «Б»» ──
export const DChalk: React.FC<ShotP> = ({ t }) => { const cam: CamT = { x: -.95, y: 1.5, z: lerp(7.7, 7.95, t / 2.2), yaw: 0, pitch: -4, f: 900, cy: 860 };
  const els = Classroom(t, [], { sun: .8 }); const w1 = ease(t, .05, .9), w2 = ease(t, .9, 1.5);
  return <AbsoluteFill><Svg bg="#3a2418"><Scene3 cam={cam} els={[...els, plane([-2.1, 2.02, RD - .07], [.3, 2.02, RD - .07], [-2.1, .95, RD - .07], 480, 214, <g>
      <defs><clipPath id="ch1"><rect x={0} y={0} width={800 * w1} height={110} /></clipPath><clipPath id="ch2"><rect x={0} y={110} width={800 * w2} height={110} /></clipPath></defs>
      <FT mw={440} x={30} y={78} fontFamily="Rub" fontWeight={500} fontSize={44} fill="#F4F4EC" opacity={.92} clipPath="url(#ch1)" style={{ fontStyle: 'italic' }}>Второе сентября</FT>
      <FT mw={440} x={30} y={170} fontFamily="Rub" fontWeight={500} fontSize={44} fill="#F4F4EC" opacity={.92} clipPath="url(#ch2)" style={{ fontStyle: 'italic' }}>Классная работа</FT></g>)]} />
    </Svg>
    <Title t={t} a={.5} b={2.2} top={1180}>7 «Б» · КАЛКАМАН · 2019</Title></AbsoluteFill>; };

// ── 4. Окно: Аружан на первом плане, Диас смотрит на неё; она оборачивается — он в тетрадь; она улыбается в свою ──
export const DWin: React.FC<ShotP> = ({ t, T }) => { const cam: CamT = cam2(-1.15, .9, 4.5, 180, lerp(320, 350, t / 3.4), { front: 1.4, tilt: 14 });
  const turn = ease(t, .9, 1.3) * (1 - ease(t, 1.9, 2.3)); const caught = t > 1.15;
  const kids = K(T, { aruK: { hx: lerp(-.1, .75, turn), expr: t > 2.2 ? 'smile' : 'neutral', look: [lerp(.1, .6, turn), lerp(.6, 0, turn)] }, diasK: { hx: caught ? .1 : -.55, look: caught ? [.1, .9] : [-.7, .1], expr: caught ? 'worried' : 'neutral' } });
  return <Svg bg="#3a2418"><Scene3 cam={cam} els={Classroom(t, kids)} /></Svg>; };

// ── 6. Тимур на стуле с валентинкой, класс воет ──
export const DRead: React.FC<ShotP> = ({ t, T }) => { const cam: CamT = cam2(1.0, 1.3, 4.0, 180, lerp(290, 330, t / 5), { front: 2.2, cy: 900, tilt: 12 });
  const shake = Math.sin(t * 9) * 30; const lk: any = { expr: 'grin', hx: .4 };
  const kids = K(T, { timur: { pose: 'stand', props: undefined, expr: 'grin', hx: -.2, P: { arms: [{ hand: [-170 + shake, -260], pose: 'fist', item: <Heart s={2.4} />, itemUpright: true }, { hand: [150, 300], pose: 'point_side' }] } } as any,
    k1: lk, k2: lk, k3: lk, k4: lk, k5: lk, k6: lk, aruK: { expr: 'worried', hx: .5 }, diasK: { expr: 'worried', hx: -.3, look: [0, .6] } });
  const tm = kids.find(k => k.who === 'timur')!; (tm as any).dx = 0;
  const els = Classroom(t, kids.filter(k => k.who !== 'timur'));
  els.push(person('timur', [1.95, .45, 3.75], { t, h: 1.55, face: 0, seed: 3, props: () => ({ expr: 'grin', talk: talking('timur', T), L: DAY, hx: -.2, arms: [{ hand: [-170 + shake, -260], pose: 'fist', item: <Heart s={2.4} />, itemUpright: true }, { hand: [150, 300], pose: 'point_side' }] }) }));
  return <Svg bg="#3a2418"><Scene3 cam={cam} els={els} /><PaperBits t={t} t0={1.6} /><PaperBits t={t} t0={2.6} n={10} /></Svg>; };

// ── 7. Сверхкрупно Диас: «Не моё.» ──
export const DNotMe: React.FC<ShotP> = ({ t, T }) => { const cam: CamT = cam2(-.3, 1.0, 3.82, 180, lerp(1350, 1500, t / 3), { front: .55, cy: 900 });
  const kids = K(T, { diasK: { expr: t < .8 ? 'shock' : 'sad', hx: 0, look: [0, t < .8 ? 0 : .5], P: { bs: { blush: 1, sweat: .5 } } } as any }, false);
  return <Svg bg="#3a2418"><Scene3 cam={cam} els={Classroom(t, kids)} /></Svg>; };

// ── 8. «Моё.» — v3 (разбор №2): план А — Нурсултан встаёт, подходит и забирает сердце у Тимура, «Моё.»; план Б — Аружан (первый план) смотрит не на него, а на Диаса ──
export const DMine: React.FC<ShotP> = ({ t, T }) => { const A = t < 1.7;
  const cam: CamT = A ? cam2(1.15, 1.2, 3.7, 180, lerp(330, 360, t / 1.7), { front: 1.9, cy: 900, tilt: 12 }) : cam2(-1.15, .9, 4.5, 180, lerp(330, 360, t / 4.2), { front: 1.4, tilt: 14 });
  const walk = ease(t, .15, .8), grab = ease(t, .8, 1.05), took = t > 1.05, low = ease(t, 1.1, 1.5); const shake = took ? 0 : Math.sin(t * 9) * 30;
  const lk: any = { expr: t > 1.3 ? 'grin' : 'shock', hx: .6 };
  const kids = K(T, { aruK: { hx: .85, expr: 'sad', look: [.7, .1] }, diasK: { expr: 'shock', hx: .5, look: [.6, -.3] }, k1: lk, k2: lk, k3: lk, k4: lk, k5: lk, k6: lk }, false).filter(k => k.who !== 'timur');
  const els = Classroom(t, kids);
  const nx = lerp(.32, 1.5, walk), nz = lerp(3.66, 3.55, walk);
  const nHand: [number, number] = !took ? [lerp(-100, -300, grab), lerp(560, -150, grab)] : [lerp(-300, -110, low), lerp(-150, 230, low)];
  els.push(person('nurK', [nx, 0, nz], { t, h: 1.6, face: 0, seed: 11, props: () => ({ expr: took ? 'annoyed' : 'neutral', talk: talking('nurK', T), L: DAY, hx: A ? -.45 : .2, look: A ? [-.5, -.4] : [.2, 0], tilt: walk > 0 && walk < 1 ? Math.sin(t * 16) * 3 : 0,
    arms: [{ hand: nHand, pose: took ? 'fist' : grab > .6 ? 'open_palm' : 'relaxed', item: took ? <Heart s={2.0} /> : undefined, itemUpright: true }, { hand: [100, 560], pose: 'relaxed' }] }) }));
  els.push(person('timur', [1.95, .45, 3.75], { t, h: 1.55, face: 0, seed: 3, props: () => ({ expr: took ? 'shock' : 'grin', L: DAY, hx: took ? .5 : .2, look: [.5, .1],
    arms: [{ hand: [-150, 300], pose: took ? 'relaxed' : 'point_side' }, { hand: took ? [120, -80] : [190 + shake * .5, -120], pose: took ? 'open_palm' : 'fist', item: took ? undefined : <Heart s={2.4} />, itemUpright: true }] }) }));
  return <Svg bg="#3a2418"><Scene3 cam={cam} els={els} /></Svg>; };

// ── телефон крупно + лицо Диаса в свете экрана (как в с.1, ShotsC) ──
const CONF: Msg[] = [...ARU_HIST.slice(-3), { side: 'out', text: ['Ты видела самолёт?', 'У вас нормально?'], at: -1, time: '20:01', st: 'fail' },
  { side: 'out', text: ['Я давно хотел сказать.', 'Ты мне очень нравишься'], at: -1, time: '20:03', st: 'one', hl: true }];
export const PhoneFace: React.FC<{ t: number; T: number; expr: Expr; look: [number, number]; jacket?: boolean; arms?: any; rise?: number; lamp?: number }> = ({ t, T, expr, look, jacket, arms, rise = 0, lamp = 1 }) => { const [hx, hy] = handheld(t, 2.5, 'pf');
  return (<Svg bg="#03050b"><g style={{ filter: 'blur(5px) brightness(1.5)' }} opacity={lamp}><Kitchen t={t} v={{ cx: 1700, cy: 800, z: 1.4 }} dark={.88} /></g>
    <g transform={`translate(${540 + hx},${700 + hy - rise}) scale(${lerp(1, 1.06, Math.min(1, t / 3))}) translate(-540,-700)`}>
      <Person who="dias" x={540} y={760} s={2.0} t={t} hx={-.05} expr={expr} talk={talking('dias', T)} seed={1} look={look} L={{ dark: .95 }} rimId="rimCold" outfit={jacket ? 'jacket' : 'base'}
        arms={arms || [{ hand: [-60, 470], pose: 'relaxed' }, { hand: [50, 330], pose: 'phone_grip', item: 'phone', wrist: -20 }]} /></g>
    <PhoneGlow x={600} y={1500} r={900} o={.55} /></Svg>); };
export const Chat: React.FC<{ t: number; msgs: Msg[]; clock: string; net: number; z?: number; zp?: [number, number]; title?: string; pan?: [number, number]; children?: React.ReactNode }> = ({ t, msgs, clock, net, z = 1, zp = [540, 900], title, pan = [0, 0], children }) => { const [hx, hy] = handheld(t, 3, 'ch');
  return (<Svg bg="#03050b"><g transform={`translate(${pan[0]},${pan[1]}) translate(${zp[0]},${zp[1]}) scale(${z}) translate(${-zp[0]},${-zp[1]})`}><g transform={`translate(${125 + hx},${-30 + hy}) scale(1.12)`}>
    <ChatScreen t={t} clock={clock} net={net} msgs={msgs} title={title} /></g></g>{children}</Svg>); };
// v3 (разбор №11): хук — наезд на «Ты мне очень нравишься», пульс серой одной галочки
export const HookChat: React.FC<{ t: number; zm?: number; py?: number }> = ({ t, zm = 1.7, py = -330 }) => { const k = ease(t, .15, 1.0), z = lerp(1, zm, k), pan: [number, number] = [lerp(0, -25, k), lerp(0, py, k)];
  const cx = 600 + (850 - 600) * z + pan[0], cy = 1330 + (1393 - 1330) * z + pan[1]; const pu = t > .9 ? (t - .9) / .3 % 1 : -1;
  return <Chat t={t} msgs={CONF} clock="20:03" net={0} z={z} zp={[600, 1330]} pan={pan}>
    {pu >= 0 && <g><circle cx={cx} cy={cy} r={22 + pu * 60} fill="none" stroke="#E4E7F0" strokeWidth={9 * (1 - pu)} opacity={1 - pu} />
      <circle cx={cx} cy={cy} r={22} fill="#C8CCD8" opacity={.18 + .12 * Math.sin(t * 20)} /></g>}</Chat>; };

// ── 1. ХУК: «Ты мне очень нравишься» — одна галочка; лицо Диаса в свете экрана ──
export const DHook: React.FC<ShotP> = ({ t, T }) => t < 1.5 ? <HookChat t={t} />
  : <PhoneFace t={t - 1.5} T={T} expr="sad" look={[-.3, .5]} arms={[{ hand: [lerp(-118, -150, ease(t, 1.9, 2.6)), lerp(600, 330, ease(t, 1.9, 2.6))], pose: 'pinch', item: t > 2.0 ? <Note s={.42} old text={false} /> : undefined, itemUpright: true }, { hand: [50, 330], pose: 'phone_grip', item: 'phone', wrist: -20 }]} />;

// ── 5. Ночь, 14 февраля: Диас вырезает сердце, пишет без подписи ──
// v3: ножницы держат за кольца (0,0 — между кольцами), лезвия — от кисти
const Scissors: React.FC = () => <g transform="rotate(-30) translate(16,0)"><path d="M0,0 L60,-8 L62,-2Z M0,0 L60,8 L62,2Z" fill="#C8C8D0" stroke="#888" strokeWidth={2} /><circle cx={-14} cy={-10} r={11} fill="none" stroke="#E83A4A" strokeWidth={6} /><circle cx={-14} cy={10} r={11} fill="none" stroke="#E83A4A" strokeWidth={6} /></g>;
export const DCard: React.FC<ShotP> = ({ t, T }) => { const cam: CamT = cam2(-.05, 1.25, 2.62, 180, lerp(400, 430, t / 3.6), { front: .9, cy: 900 });
  const cut = Math.sin(t * 10) * 12 * (t < 1.6 ? 1 : 0); const write = t > 1.7 && t < 2.3;
  const dias = person('diasK', [-.05, 0, 2.62], { t, h: 1.55, face: 0, props: () => ({ expr: write ? 'focus' : 'hope', look: [0, .8], L: { dark: .55, rim: '#ffd9a0', dir: [-1, -.6] }, rimId: 'rimWarm',
    arms: write ? [{ hand: [-90, 255], pose: 'relaxed', view: 'back' }, { hand: [60 + Math.sin(t * 14) * 20, 250], pose: 'pinch', item: <rect x={-3} y={-50} width={7} height={60} rx={3} fill="#1d3fa8" /> }]
      : [{ hand: [-80, 240], pose: 'fist', item: <Heart s={1.5} sign={ease(t, 2.4, 2.7) * (1 - ease(t, 3.2, 3.8))} />, itemUpright: true }, { hand: [80, 245 + cut], pose: 'fist', item: <Scissors /> }] }) });
  return <AbsoluteFill><Svg bg="#0a0a14"><Scene3 cam={cam} els={[...Bedroom(t), dias]} /></Svg><Title t={t} a={.1} b={3.4} top={200}>14 ФЕВРАЛЯ 2020</Title></AbsoluteFill>; };

// ── 9. Чат по годам: на всё — «ок», «не знаю», «спс» ──
const YEARS: Msg[] = [{ side: 'in', text: ['Идёшь на линейку? 🎒'], at: -1, time: '1 сентября', old: true }, { side: 'out', text: ['ок'], at: -1, time: '1 сентября', st: 'read', old: true },
  { side: 'in', text: ['С днём рождения! 🎂', 'Ты лучше всех 🙂'], at: .2, time: '12 марта', hl2: true }, { side: 'out', text: ['спс'], at: 4.75, time: '12 марта', st: 'read', hl: true }];
export const DChatY: React.FC<ShotP> = ({ t }) => { const [hx, hy] = handheld(t, 3, 'cy');
  return (<Svg bg="#03050b"><g transform={`translate(540,1000) scale(${lerp(1, 1.1, t / 6)}) translate(-540,-1000)`}><g transform={`translate(${125 + hx},${-30 + hy}) scale(1.12)`}>
    <ChatScreen t={t} clock="" net={3} msgs={YEARS} title="Аружан" hl2={ease(t, .4, .9)} typing={{ text: 'Аружан, та валентинка в 7 «Б» была моя. Я тогда…', a: .4, b: 2.5, del: [3.2, 3.9], text2: 'спс', a2: 4.05, b2: 4.4, clear: 4.7 }} /></g></g></Svg>); };

// ── 10. Выпускной: Аружан одна смотрит на него; Диас со стаканами делает шаг — и отдаёт стакан Нурсултану ──
export const DProm: React.FC<ShotP> = ({ t, T }) => { if (t > 4.7) return <DPorch t={t - 4.7} />; const B = t > 2.0; // (а) из-за плеча Диаса — Аружан одна ждёт; (б) обратный: Диас отдаёт стакан Нурсултану
  const cam: CamT = B ? cam2(-.9, 1.3, 3.8, 180, lerp(400, 430, (t - 2) / 2.2), { front: 2.4 }) : cam2(.3, 1.3, 6.6, 0, lerp(320, 350, t / 2), { front: 3.4 });
  const step = ease(t, .4, 1.3); const give = ease(t, 2.4, 3.0); const handed = t > 2.9;
  const dance = (a: Who, b: Who, x: number, z: number, i: number): El[] => { const r = Math.sin(t * 1.6 + i) * .25;
    const sw = Math.sin(t * 3.2 + i) * 20, v = i % 3; // пара в танце: на плечах / за руку / кружит
    const aA = v === 0 ? [{ hand: [-150, 330 + sw], pose: 'open_palm' }, { hand: [150, 330 - sw], pose: 'open_palm' }] : v === 1 ? [{ hand: [-210, 120 + sw], pose: 'fist' }, { hand: [120, 380], pose: 'open_palm' }] : [{ hand: [-100, 560], pose: 'relaxed' }, { hand: [90 + sw, -200], pose: 'pinch' }];
    const aB = v === 0 ? [{ hand: [-130, 120 + sw], pose: 'open_palm' }, { hand: [130, 120 - sw], pose: 'open_palm' }] : v === 1 ? [{ hand: [-120, 380], pose: 'relaxed' }, { hand: [210, 120 + sw], pose: 'fist' }] : [{ hand: [-160, 250], pose: 'open_palm' }, { hand: [80, -180 + sw], pose: 'pinch' }];
    return [person(a, [x + r, 0, z], { t, h: 1.72, face: 180, seed: i, props: () => ({ expr: 'smile', L: { dark: .45, rim: '#ff9ac8' }, arms: aA, tilt: sw * .15 }) }), person(b, [x + r + .05, 0, z + .35], { t, h: 1.62, face: 0, seed: i + 1, props: () => ({ expr: v === 2 ? 'grin' : 'smile', L: { dark: .45, rim: '#9ad8ff' }, arms: aB, tilt: -sw * .15 }) })]; };
  const els: El[] = [...Hall(t), ...dance('c4', 'c1', -2.0, 7.9, 1), ...dance('tour1', 'g5', 1.7, 8.8, 3), ...dance('clerk', 'c3', -.9, 10.6, 5), ...dance('waiter', 'g3', 2.6, 11.4, 7), ...dance('g1', 'c2', -2.9, 10.2, 9),
    // v3: обратный план — у задней стены одноклассники с пуншем, не пусто
    ...(B ? [person('k2P', [-3.4, 0, 1.4], { t, h: 1.7, face: 30, seed: 4, props: () => ({ expr: 'smile', L: { dark: .4, rim: '#ffd9a0' }, arms: [{ hand: [-100, 560], pose: 'relaxed' }, { hand: [60, 300], pose: 'cup_grip', item: 'cup' }] }) }),
      person('k3P', [-2.6, 0, 1.3], { t, h: 1.62, face: -20, seed: 6, props: () => ({ expr: 'grin', L: { dark: .4, rim: '#ffd9a0' }, arms: [{ hand: [-30, 80 + Math.sin(t * 9) * 10], pose: 'open_palm' }, { hand: [100, 560], pose: 'relaxed' }] }) }),
      person('k4P', [1.9, 0, 1.6], { t, h: 1.72, face: 10, seed: 8, props: () => ({ expr: 'smile', L: { dark: .4, rim: '#ffd9a0' }, arms: [{ hand: [-100, 560], pose: 'relaxed' }, { hand: [120, 120], pose: 'phone_grip', item: 'phone' }] }) })] : []),
    person('aruP', [.75, 0, 6.6], { t, h: 1.64, face: 180, seed: 2, props: () => ({ expr: B && t > 3.4 ? 'sad' : 'hope', look: [-.15, 0], hx: -.2, L: { dark: .3, rim: '#ffd9a0' } }) }),
    person('diasP', [-.55, 0, lerp(3.4, 3.75, step)], { t, h: 1.78, face: 0, seed: 1, props: (back: boolean) => back ? { expr: 'worried', L: { dark: .45, rim: '#ffd9a0' } } : ({ expr: 'worried', L: { dark: .45, rim: '#ffd9a0' }, hx: B ? lerp(0, .55, give) : 0, look: B ? [lerp(0, .6, give), .2] : [0, 0],
      arms: [{ hand: [lerp(-130, -330, give), lerp(310, 300, give)], pose: handed ? 'open_palm' : 'cup_grip', item: handed ? undefined : 'cup' }, { hand: [125, 330], pose: 'cup_grip', item: 'cup' }] }) }),
    person('nurPb', [-1.35, 0, 3.9], { t, h: 1.8, face: B ? 0 : 160, seed: 11, props: () => ({ expr: handed ? 'annoyed' : 'neutral', talk: talking('nurP', T), L: { dark: .4, rim: '#ffd9a0' }, hx: -.45,
      arms: [{ hand: [-100, 560], pose: 'relaxed' }, { hand: [lerp(100, 220, give), lerp(560, 310, give)], pose: handed ? 'cup_grip' : give > .5 ? 'open_palm' : 'relaxed', item: handed ? 'cup' : undefined }] }) })];
  return <AbsoluteFill><Svg bg="#120c18"><Scene3 cam={cam} els={[...els, ...(!B ? [plane([-1.75, 3.55, 13.68], [1.75, 3.55, 13.68], [-1.75, 3.05, 13.68], 1200, 171, <g><FT mw={1120} x={600} y={110} textAnchor="middle" fontFamily="Rub" fontWeight={800} fontSize={44} fill="#8A1420">ВЫПУСК 2024 · ЖОЛДАРЫҢ АШЫҚ БОЛСЫН!</FT></g>)] : [])]} /></Svg><Title t={t} a={.1} b={1.8} top={200}>ВЫПУСКНОЙ · 2024</Title></AbsoluteFill>; };

const DPorch: React.FC<{ t: number }> = ({ t }) => { const cam: CamT = cam2(lerp(-.25, -.1, t / 2), 1.5, 24.6, 0, lerp(300, 325, t / 2), { front: 5, D: 7, tilt: 3, cy: 1100 });
  // v7: не пустой кадр — она выходит одна на рассвете, в дверях остался Диас со стаканами (не пошёл); шарики у крыльца
  const DL = { dark: .45, rim: '#ffb08a' };
  const els: El[] = [...SchoolYard(t + 30, { wet: 0, dawn: 1 }), walker('aruP', [lerp(-.5, -.1, t / 2), 0, lerp(25.0, 23.0, t / 2)], t, 180, 1.3, { h: 1.64, L: DL, expr: 'sad', seed: 2, arms: [{ hand: [-100, 560], pose: 'relaxed' }, { hand: [110, 520], pose: 'fist', item: <Flowers />, itemUpright: true }] }),
    rect('z', 29.93, .2, 1.3, 0, 2.2, '#4A2E1E', { layer: 1 }), rect('z', 29.92, .3, 1.2, 0, 2.1, '#FFD9A0', { layer: 1 }), { k: 'f', pts: [[.0, 0, 29.9], [1.5, 0, 29.9], [1.5, 2.4, 29.9], [.0, 2.4, 29.9]], fill: '#FFC870', o: .35, blur: 30, add: true, layer: 2 } as any,
    person('diasP' as any, [.75, 0, 29.6], { t, h: 1.82, face: 180, seed: 1, props: () => ({ expr: 'sad', L: { dark: .7, rim: '#ffb08a' }, look: [-.4, .1], hx: -.3, arms: [{ hand: [-90, 330], pose: 'cup_grip', item: <rect x={-16} y={-40} width={32} height={46} rx={4} fill="#E8E4F0" /> }, { hand: [90, 330], pose: 'cup_grip', item: <rect x={-16} y={-40} width={32} height={46} rx={4} fill="#E8E4F0" /> }] }) }),
    ...[[-1.25, '#F4C542'], [-1.1, '#FFFFFF'], [1.1, '#E84A6A'], [1.3, '#8AC8FF']].map(([x, c], i) => ({ k: 's', at: [x as number, 0, 25.6], h: 1.8, node: (ppm: number, X: number, Y: number) => { const k = ppm / 100, sw = Math.sin(t * 2 + i) * 6 * k;
      return <g><path d={`M${X},${Y} Q${X + sw},${Y - 90 * k} ${X + sw * 1.5},${Y - 150 * k}`} stroke="#E8E4DC" strokeWidth={1.5 * k} fill="none" /><ellipse cx={X + sw * 1.5} cy={Y - 170 * k} rx={16 * k} ry={20 * k} fill={c as string} /><ellipse cx={X + sw * 1.5 - 5 * k} cy={Y - 176 * k} rx={4 * k} ry={6 * k} fill="#fff" opacity={.5} /></g>; } } as any))];
  return <Svg bg="#E8A88A"><defs><linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A4A7A" /><stop offset=".6" stopColor="#E8988A" /><stop offset="1" stopColor="#FFD8A0" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#dawn)" /><Scene3 cam={cam} els={els} /></Svg>; };

// ── 11. Утро, кухня: список зачисленных — «Сейтова Аружан — КБТУ»; Диас меняет вуз в заявлении ──
export const DList: React.FC<ShotP> = ({ t }) => { const [hx, hy] = handheld(t, 2, 'ls'); const sw = t > 2.0; const k = ease(t, 2.2, 2.9);
  const rows = ['Абдиев Ерлан', 'Ахметова Дана', 'Жумабаев Нурлан', 'Касымова Алия', 'Сейтова Аружан', 'Тлеуов Санжар', 'Омарова Мадина'];
  return (<Svg bg="#E8E0D0"><g style={{ filter: 'blur(9px) brightness(.8)' }}><image href={staticFile('fd8/l1_0.webp')} x={-54} y={-96} width={1188} height={2112} /></g>
    <g transform={`translate(${hx},${hy}) translate(540,980) scale(${lerp(1, 1.12, t / 4.2)}) translate(-540,-980)`}>
      <rect x={60} y={560} width={960} height={720} rx={30} fill="#1A1C22" /><rect x={90} y={590} width={900} height={640} rx={8} fill="#F6F7FA" />
      <path d="M0,1300 L1080,1300 L1000,1270 L80,1270Z" fill="#2A2C34" />
      {!sw ? <g><rect x={90} y={590} width={900} height={90} fill="#1E3A6E" /><FT mw={820} x={130} y={648} fontFamily="Int" fontWeight={800} fontSize={36} fill="#fff">Список зачисленных · КБТУ</FT>
        {rows.map((r, i) => { const hl = i === 4 && t > .8; return <g key={i}><rect x={110} y={700 + i * 74} width={860} height={62} rx={8} fill={hl ? '#FFE9A8' : i % 2 ? '#fff' : '#EEF1F6'} />
          <FT mw={620} x={140} y={742 + i * 74} fontFamily="Int" fontWeight={hl ? 800 : 500} fontSize={32} fill="#1A1C22">{i + 101}.  {r}</FT><FT mw={200} x={940} y={742 + i * 74} textAnchor="end" fontFamily="Int" fontWeight={700} fontSize={28} fill="#2A7A3A">зачислен(а)</FT></g>; })}</g>
        : <g><rect x={90} y={590} width={900} height={90} fill="#2A2C34" /><FT mw={820} x={130} y={648} fontFamily="Int" fontWeight={800} fontSize={36} fill="#fff">Заявление · выбор вуза</FT>
          <FT mw={760} x={140} y={780} fontFamily="Int" fontWeight={600} fontSize={34} fill="#555">1-й приоритет:</FT>
          <rect x={140} y={810} width={800} height={110} rx={14} fill="#fff" stroke={k > .5 ? '#2A7A3A' : '#C8CCD4'} strokeWidth={4} />
          <FT mw={720} x={180} y={882} fontFamily="Int" fontWeight={800} fontSize={44} fill="#1A1C22" opacity={1 - k}>КазНУ им. аль-Фараби</FT>
          <FT mw={720} x={180} y={882} fontFamily="Int" fontWeight={800} fontSize={44} fill="#1E3A6E" opacity={k}>КБТУ</FT>
          <FT mw={760} x={140} y={970} fontFamily="Int" fontWeight={700} fontSize={32} fill="#B8283A" opacity={k}>Грант: нет · платное отделение</FT>
          <line x1={170} y1={866} x2={lerp(170, 640, ease(t, 2.0, 2.4))} y2={866} stroke="#D8283A" strokeWidth={6} opacity={1 - k} />
          <rect x={620} y={1000} width={320} height={96} rx={48} fill="#1E3A6E" opacity={.4 + k * .6} /><FT mw={280} x={780} y={1062} textAnchor="middle" fontFamily="Int" fontWeight={800} fontSize={36} fill="#fff" opacity={.4 + k * .6}>Отправить</FT>
          <path d={`M${lerp(560, 760, ease(t, 3.2, 3.7))},${lerp(1180, 1060, ease(t, 3.2, 3.7))} l0,44 l12,-12 l14,26 l8,-4 l-14,-26 l18,0Z`} fill="#111" stroke="#fff" strokeWidth={3} /></g>}
      <rect x={90} y={590} width={900} height={640} rx={8} fill="#7A9AC8" opacity={.06} /></g></Svg>); };

// ── 12. Атриум КБТУ: Диас смеётся с Бекой и Алиханом; на лестнице машет Аружан — он деревенеет и неловко кивает ──
// v3 (разбор №6, №7): фасад → Диас шутит в кругу (Бека, Алихан, девчонки смеются) → «Диас?! Ты тоже здесь?!» — Аружан на лестнице → Диас замолкает
// смех стоя: за живот, хлопки, показывает на рассказчика, ладонь ко рту — у каждого своё, с тряской
export const standLaugh = (seed: number, T: number): any => { const b = Math.abs(Math.sin(T * 9 + seed)), c = Math.abs(Math.sin(T * 12 + seed)) * 30; const v = seed % 4;
  const arms = v === 0 ? [{ hand: [-10, 380 + b * 20], pose: 'open_palm' }, { hand: [45, 25 + b * 10], pose: 'fist' }]
    : v === 1 ? [{ hand: [-30 - c, 250], pose: 'open_palm' }, { hand: [30 + c, 250], pose: 'open_palm' }]
    : v === 2 ? [{ hand: [-215, 150 + b * 20], pose: 'point_side' }, { hand: [60, 400 + b * 15], pose: 'open_palm' }]
    : [{ hand: [-100, 560], pose: 'relaxed' }, { hand: [25, 55 + b * 12], pose: 'open_palm' }];
  return { arms, tilt: Math.sin(T * 17 + seed) * 3 + (v === 0 ? 5 : 0), lean: .1 + b * .2 }; };
export const DAtrium: React.FC<ShotP> = ({ t: t0, T }) => { if (t0 < 1.5) { const cam: CamT = cam2(0, 7, 34, 0, lerp(95, 102, t0 / 1.5), { front: 26, D: 40 });
    // v5c: фасад нарисован кодом (vista.tsx; картинки с.1 пользователь отверг), студенты идут по площади
    const pc: CamT = cam2(0, 1.0, 14, 0, 130, { front: 9, cy: 1430 }); const els: El[] = [walker('s1', [-2.6, 0, 17], t0, 0, 1.6, { h: 1.66, seed: 5 , L: EVE }), walker('s2', [2.4, 0, 15.5 - t0 * .8], t0, 180, 1.8, { h: 1.78, seed: 6 , L: EVE }), walker('s3', [.6, 0, 12.6 + t0 * .7], t0, 0, 1.7, { h: 1.62, seed: 7 , L: EVE }), walker('s4', [-1.5, 0, 11.4 + t0 * .6], t0, 0, 1.5, { h: 1.6, seed: 8 , L: EVE })];
    const z = lerp(1.0, 1.06, t0 / 1.5);
    return <AbsoluteFill><Svg bg="#0e1424"><g transform={`translate(540,1100) scale(${z}) translate(-540,-1100)`}><KbtuDusk t={t0} /></g><Scene3 cam={pc} els={els} /><Leaves t={t0} n={10} /></Svg><Title t={t0} a={.2} b={1.5} top={200}>КБТУ · ТОЛЕ БИ · 2024</Title></AbsoluteFill>; }
  const t = t0 - 1.5; const A = t < 1.35, B = !A && t < 3.4, C = t >= 3.4; const quiet = ease(t, 3.4, 4.0);
  const cam: CamT = A ? cam2(.05, 1.4, 4.3, 0, lerp(400, 430, t / 1.35), { front: 1.6 }) : B ? cam2(.6, 1.6, 17, 0, 220, { front: 3 }) : cam2(.05, 1.5, 4.6, 180, lerp(700, 760, (t - 3.4) / 3), { front: .9 });
  const DL = { dark: .05, rim: '#fff2d0' };
  const laugh = (seed: number, who: Who, at: V3x, face: number, h: number) => person(who, at, { t, h, face, seed, props: () => { const a = standLaugh(seed, T);
    return { expr: quiet > .5 ? 'smile' : 'grin', L: DL, hx: at[0] < 0 ? .4 : -.4, ...a, look: quiet > .5 ? [0, -.1] : undefined }; } });
  const g = Math.sin(t * 7);
  const diasArms = C ? [{ hand: [-100, 560], pose: 'relaxed' }, { hand: [lerp(150, 70, quiet), lerp(150, 330, quiet)], pose: quiet > .5 ? 'fist' : 'open_palm' }]
    : [{ hand: [-175 + g * 25, 300 + g * 30], pose: 'presenting' }, { hand: [175 - g * 30, 230 - Math.abs(g) * 70], pose: 'open_palm' }];
  const els: El[] = [...Atrium(t),
    laugh(0, 'beka', [-.9, 0, 4.3], 140, 1.8), laugh(1, 'alik', [1.0, 0, 4.4], 220, 1.77), laugh(2, 's1', [-.75, 0, 3.3], 30, 1.66), laugh(3, 's3', [.8, 0, 3.4], -30, 1.62),
    person('dias', [.05, 0, 4.6], { t, h: 1.82, face: C ? 0 : 180, seed: 1, props: () => ({ expr: C ? 'worried' : 'grin', talk: A, L: DL, hx: C ? .15 : 0, look: C ? [.1, -.2] : [0, 0], tilt: A ? g * 3 : 0, arms: diasArms }) }),
    walker('s4', [-1.9, lerp(0, 1.2, (t % 3) / 3), lerp(16, 18, (t % 3) / 3)], t, 0, 1.6, { h: 1.62, seed: 8 }), walker('s2', [2.0, lerp(1.4, .2, (t % 3) / 3), lerp(18.3, 16.3, (t % 3) / 3)], t, 180, 1.6, { h: 1.7, seed: 9 }),
    person('aru', [.75, .68, 17.0], { t, h: 1.66, face: 180, seed: 2, props: () => ({ expr: 'smile', talk: talking('aru', T), L: DL, hx: -.1, arms: [{ hand: [-180, Math.sin(t * 9) * 40 - 120], pose: 'open_palm' }, { hand: [100, 560], pose: 'relaxed' }] }) })];
  return <Svg bg="#E8E0D0"><Scene3 cam={cam} els={[...els, ...(B ? [plane([-2.1, 5.2, 21.97], [2.1, 5.2, 21.97], [-2.1, 4.2, 21.97], 840, 200, <g>
    <FT mw={800} x={420} y={80} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={56} fill="#FFC850">ДОБРО ПОЖАЛОВАТЬ</FT><FT mw={800} x={420} y={160} textAnchor="middle" fontFamily="JBM" fontWeight={700} fontSize={48} fill="#8FD0FF">1 КУРС</FT></g>)] : [])]} /></Svg>; };

// ── 13. Кафе, 15 ноября: Аружан ждёт; за стеклом Диас с цветами, в стекле — он же в 7 классе; уходит; у неё загорается телефон ──
export const Flowers: React.FC = () => <g><path d="M-10,0 L-30,-110 M0,0 L0,-120 M10,0 L30,-110" stroke="#3A7A3A" strokeWidth={6} />{[[-30, -120], [0, -132], [30, -120], [-15, -105], [15, -108]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={20} fill={i % 2 ? '#E84A6A' : '#F07A9A'} stroke="#A82A4A" strokeWidth={3} />)}
  <path d="M-34,-40 L34,-40 L10,20 L-10,20Z" fill="#F4ECD8" opacity={.9} /></g>;
export const DCafe: React.FC<ShotP> = ({ t, T }) => { const cam: CamT = cam2(-.1, 1.2, 4.6, 0, lerp(330, 350, t / 4.8), { front: 1.4 });
  const leave = ease(t, 2.4, 4.2); const goes = t > 2.3; const phone = t > 3.7 ? 1 : 0;
  const dOut: V3x = [lerp(.6, 2.6, leave), 0, 6.6];
  const refl: Sprite3 = { k: 's', at: [dOut[0], 0, 6.02], h: 1.5, face: 180, node: (ppm, x, y) => { const s = ppm * 1.5 / 1120; return <g opacity={.5 * (1 - ease(t, 1.6, 2.3))} style={{ mixBlendMode: 'screen' }}><Person who="aruK" x={x} y={y - 1000 * s} s={s} t={t * 3} expr="grin" talk L={{ dark: .2 }} arms={[{ hand: [-100, 560], pose: 'relaxed' }, { hand: [60, 330], pose: 'fist' }]} /></g>; }, layer: 2 };
  const els: El[] = [...CafeIn(t), CafeTable(-.85, 4.55, phone),
    person('aru', [-.85, 0, 3.95], { t, h: 1.64, face: 0, pose: 'sit', seed: 2, props: () => ({ arms: [{ hand: [-70, 290], pose: 'cup_grip' }, { hand: [85, 300], pose: 'open_palm' }], expr: 'sad', L: { dark: .45, rim: '#ffb860' }, hx: t > 1 && t < 2 ? .5 : 0 }) }),
    person('dias', dOut, { t, h: 1.82, face: goes ? 0 : 180, seed: 1, props: (back: boolean) => ({ expr: 'worried', L: { dark: .55, rim: '#8fc8ff' }, outfit: 'jacket',
      arms: goes ? [] : [{ hand: [-110, 420], pose: 'fist', item: <Flowers /> }, { hand: [lerp(120, 190, ease(t, .3, 1.0)), lerp(470, 430, ease(t, .3, 1.0))], pose: t < 1.9 ? 'fist' : 'open_palm' }] }) }), refl];
  return <AbsoluteFill><Svg bg="#120c0a"><Scene3 cam={cam} els={els} /></Svg>
    <div style={{ position: 'absolute', left: 140, top: 1150, width: 520, padding: '18px 22px', borderRadius: 22, background: 'rgba(30,32,40,.88)', color: '#fff', fontFamily: 'Int', fontSize: 30, lineHeight: 1.25, boxShadow: '0 0 40px #8fc8ff66', opacity: ease(t, 3.7, 3.95) }}>
      <div style={{ fontSize: 22, opacity: .7, marginBottom: 6 }}>Диас · сейчас</div>Прости, сегодня не смогу 😔</div>
    <Title t={t} a={.1} b={2} top={200}>15 НОЯБРЯ · АРБАТ</Title></AbsoluteFill>; };
export type V3x = [number, number, number];

// ── 14. Сейчас, 20:04: та же одна галочка → куртка → «В этот раз — дойду.» ──
// v3 (разбор №13): финал — надевает куртку, встаёт, щёлкает выключатель, свет гаснет (мост в с.2)
// крупно: старая записка в пальцах, свет экрана снизу (2026-12-13: «в будущем бумажку уже старую потрёпанную»)
const NoteClose: React.FC<{ t: number }> = ({ t }) => { const [hx, hy] = handheld(t, 2.2, 'nc'); const lt = lightOf({ dark: .55, rim: '#8fc8ff' });
  return <Svg bg="#06080f"><rect width={1080} height={1920} fill="url(#ncG)" /><defs><radialGradient id="ncG" cx=".5" cy=".85" r=".8"><stop offset="0" stopColor="#2a3a5a" /><stop offset="1" stopColor="#05070d" /></radialGradient></defs>
    <g transform={`translate(${hx},${hy}) translate(540,900) scale(${lerp(1, 1.08, t / 1.4)}) translate(-540,-900)`}>
      <g transform="translate(560,830) rotate(-5)"><Note s={2.0} old at="center" /></g>
      <CloseArm a={[250, 1980]} w={[520, 1330]} r={150} cuff={.5} sleeve={LOOKS.dias.top} skin={LOOKS.dias.skin} pose="pinch" view="back" flip={1} lt={lt} id="ncA" wrist={-8} /></g>
    <PhoneGlow x={540} y={1900} r={1100} o={.45} /></Svg>; };
export const DNow: React.FC<ShotP> = ({ t, T }) => { if (t > .3 && t < 1.7) return <NoteClose t={t - .3} />; if (t < 3.6) return <PhoneFace t={t} T={T} expr={t < 1.8 ? 'sad' : 'hope'} look={[-.3, .5]} arms={[{ hand: [lerp(-150, -60, ease(t, 2.6, 3.4)), lerp(330, 560, ease(t, 2.6, 3.4))], pose: 'pinch', item: t < 3.2 ? <Note s={.42} old text={false} /> : undefined, itemUpright: true }, { hand: [50, 330], pose: 'phone_grip', item: 'phone', wrist: -20 }]} />;
  const up = ease(t, 6.1, 6.9), off = ease(t, 7.25, 7.33), zip = ease(t, 3.8, 4.4);
  return <AbsoluteFill><PhoneFace t={t} T={T} expr={t > 5.9 ? 'focus' : 'neutral'} look={[0, lerp(0, -.3, up)]} jacket rise={up * 760 + Math.sin(up * Math.PI) * 40} lamp={1 - off}
    arms={t < 5.9 ? [{ hand: [lerp(-120, -60, zip), lerp(380, 560, zip)], pose: zip < 1 ? 'pinch' : 'relaxed' }, { hand: [lerp(-10, 12, zip), lerp(560, 250, zip)], pose: 'pinch' }]
      : [{ hand: [-80, 520], pose: 'relaxed' }, { hand: [lerp(12, 160, up), lerp(250, 120, up)], pose: up > .3 ? 'phone_grip' : 'pinch', item: up > .3 ? 'phone' : undefined, wrist: -20 }]} />
    <AbsoluteFill style={{ background: '#000', opacity: off * .96 }} /></AbsoluteFill>; };

export const walker = (who: Who, at: V3x, t: number, face: number, sp: number, o: any = {}): El => person(who, at, { t, h: o.h ?? 1.55, face, seed: o.seed ?? 1, props: (back: boolean) => ({ L: o.L, expr: o.expr ?? 'neutral', backView: back,
  rig: { ...walkRig(t, LOOKS[who].sw, sp, 0, 1), shadow: [0, 1022, LOOKS[who].sw * 1.5] }, arms: o.arms ?? walkArms(t, LOOKS[who].sw, sp, 0, 0, 1) }) });
export const WET = { dark: .35, rim: '#cfe0f0' };
export const EVE = { dark: .3, rim: '#ffcf8a' };
// ── 2. ЭКСТ. Школьный двор, ливень: Аружан у ворот без зонта → Диас суёт ей зонт и убегает под дождь ──
export const DYard: React.FC<ShotP> = ({ t }) => { const cam: CamT = cam2(-.5, 1.1, 12.5, 0, lerp(320, 340, t / 6), { front: 2.6, cy: 1000 });
  const come = ease(t, .6, 2.0), give = t > 2.3, run = ease(t, 2.9, 6.0); const dx = lerp(-2.4, -.7, come) + run * 6, dz = lerp(11.6, 12.6, come) - run * 1.5;
  const els: El[] = [...SchoolYard(t),
    person('aruK', [0, 0, 13.2], { t, h: 1.52, face: 180, seed: 2, props: () => ({ expr: give ? (t > 3.6 ? 'hope' : 'shock') : 'sad', L: WET, hx: give ? .5 : -.2, look: give ? [.6, 0] : [0, .3],
      arms: give ? [{ hand: [-80, 430], pose: 'fist', item: <Notebooks /> }, { hand: [110, 250], pose: 'fist', item: <Umbrella />, itemUpright: true } as any] : [{ hand: [-110, -40], pose: 'open_palm', item: <Notebooks at="center" /> }, { hand: [110, -40], pose: 'open_palm' }] }) }),
    run > 0 ? walker('diasK', [dx, 0, dz], t, -60, 3.2, { L: WET, expr: 'worried' }) :
      person('diasK', [dx, 0, dz], { t, h: 1.55, face: 150, seed: 1, props: () => ({ expr: 'worried', L: WET, hx: -.5, look: [-.4, .2], rig: come < 1 ? walkRig(t, LOOKS.diasK.sw, 1.9, 0, 1) : undefined,
        arms: give ? [{ hand: [-100, 560], pose: 'relaxed' }, { hand: [-60, 300], pose: 'open_palm' }] : [{ hand: [-100, 560], pose: 'relaxed' }, { hand: [60, 250], pose: 'fist', item: <Umbrella />, itemUpright: true } as any] }) })];
  return <AbsoluteFill><Svg bg="#5A6A80"><defs><linearGradient id="skyR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A5468" /><stop offset="1" stopColor="#8A98AC" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#skyR)" /><Scene3 cam={cam} els={[...els, schoolSign()]} /><Rain t={t} n={170} o={.6} /><Leaves t={t} n={8} /></Svg>
    <Title t={t} a={.3} b={2.4} top={200}>ОКТЯБРЬ · ЛИВЕНЬ</Title></AbsoluteFill>; };

// ── 3. Класс, утро: на парте — зонт и жёлтая записка «Спасибо, Диас 🙂»; он прячет её в пенал и улыбается, она у окна — тоже ──
export const DNote: React.FC<ShotP> = ({ t, T }) => { if (t < 1.7) { const cam: CamT = { x: lerp(-.02, .02, t / 1.7), y: lerp(1.26, 1.22, t / 1.7), z: lerp(3.98, 4.02, t / 1.7), yaw: 0, pitch: -64, f: lerp(1350, 1420, t / 1.7), cy: 760 };
    // v6 (2026-12-13, отзыв): тетрадь заполнена, ручка, рюкзак у парты, зонт как настоящий, к зонту — шоколадка, записка с ладонь
    return <AbsoluteFill><Svg bg="#3a2418"><Scene3 cam={cam} els={[...Classroom(t, []), bagS([-.5, 0, 4.02], '#7A2A30', .42, { lean: -6 }) /* его красный рюкзак — там же, где в сцене с Нурсултаном */, { ...plane([-.62, .772, 4.62], [.62, .772, 4.62], [-.62, .772, 4.1], 1240, 520, <DeskTop />), layer: 2 }]} />
      <Dust t={t} /></Svg></AbsoluteFill>; }
  const tt = t - 1.7; const cam: CamT = cam2(-1.15, .9, 4.5, 180, lerp(320, 370, tt / 2.5), { front: 1.4, tilt: 14 }); // v3: заметный наезд (videocheck: кадр стоял 2,4 с)
  const kids = K(T, { aruK: { hx: .35, expr: 'smile', look: [.3, .7] }, diasK: { hx: 0, look: [0, .7], expr: 'smile', P: { arms: [{ hand: [-40, 260], pose: 'pinch', item: <Note s={.42} text={false} />, itemUpright: true }, { hand: [96, 300], pose: 'relaxed' }] } } as any }, false);
  return <Svg bg="#3a2418"><Scene3 cam={cam} els={Classroom(t, kids)} /><Dust t={t} box={[0, 200, 600, 1200]} /></Svg>; };

// ── 9. ЭКСТ. Двор после уроков: Нурсултана дразнят «Ромео», его шапка летит в лужу; Диас в стороне; «Забей. Мне не привыкать.» ──
// v3 (разбор №3): А — крупнее: Тимур срывает шапку с головы Нурсултана, тот тянется, Диас рядом молчит; Б — шапка шлёпается в лужу (деталь);
// В — Нурсултан поднимает мокрую шапку: «Забей. Мне не привыкать.», Диас опускает глаза
const HatHeld: React.FC = () => <g transform="translate(-55,-18)"><BeanieItem /></g>;
export const DTease: React.FC<ShotP> = ({ t, T }) => { const DRY = { dark: .15, rim: '#f4e8d0' }; const P = t < 1.5 ? 0 : t < 2.2 ? 1 : 2;
  const cam: CamT = P === 0 ? cam2(.3, 1.15, 11.6, 0, lerp(360, 385, t / 1.5), { front: 2.4, D: 6, tilt: 6 })
    : P === 1 ? { x: -.6, y: .6, z: 9.75, yaw: 0, pitch: -22, f: 1600, cy: 900 } : cam2(lerp(.75, .5, (t - 2.2) / 2.6), 1.2, 11.9, 0, lerp(330, 360, (t - 2.2) / 2.6), { front: 3.6, D: 4.8, tilt: 7 }); // v7: из-за плеча Диаса — он на переднем плане, травля в глубине
  const snatch = ease(t, .2, .45), up = ease(t, .45, .8), throwK = ease(t, 1.35, 1.95), fallen = t > 1.95; const shake = Math.sin(t * 11) * 25 * up * (1 - throwK);
  const pick = ease(t, 2.5, 3.0) * (1 - ease(t, 3.2, 3.7)); const has = t > 3.25; const lost = t > .3;
  const hatX = lerp(.1, -.6, throwK), hatY = lerp(1.75, .03, throwK) + Math.sin(throwK * 3.14) * .6;
  const tHand: [number, number] = t < .45 ? [lerp(-100, -390, snatch), lerp(560, -130, snatch)] : throwK > 0 ? [lerp(-60, -240, throwK), lerp(-330, 120, throwK)] : [lerp(-390, -60, up) + shake, lerp(-130, -330, up)];
  const nHand: [number, number] = P === 0 ? [lerp(100, 250, ease(t, .4, .75)) + shake * .6, lerp(560, -260, ease(t, .4, .75))] : [lerp(100, 60, pick), lerp(560, 640, pick)];
  const els: El[] = [...SchoolYard(t, { wet: 1 }),
    person(lost && !has ? 'nurKb' : 'nurK', P === 0 ? [-.2, 0, 11.45] : [-.4, 0, 11.55], { t, h: 1.6, face: 180, seed: 11, props: () => ({ expr: P === 0 ? (lost ? 'shock' : 'neutral') : has ? 'neutral' : 'sad', talk: talking('nurK', T), L: DRY,
      tilt: P === 0 ? ease(t, .4, .75) * 7 : pick * 8, look: P === 0 ? [.5, -.5] : has ? [.6, 0] : [-.2, .6], hx: P === 0 ? .4 : has ? .4 : 0,
      arms: P === 0 ? [{ hand: [-100, 560], pose: 'relaxed' }, { hand: nHand, pose: 'open_palm' }] : [{ hand: [-nHand[0], nHand[1]], pose: pick > .5 ? 'fist' : 'relaxed', item: P === 2 && pick > .8 && !has ? <HatHeld /> : undefined, itemUpright: true }, { hand: [100, 560], pose: 'relaxed' }] }) }),
    person('timur', P === 0 ? [.42, 0, 11.2] : [.3, 0, 12.0], { t, h: 1.55, face: 190, seed: 3, props: () => ({ expr: 'grin', L: DRY, hx: -.4, look: [-.4, -.2], tilt: P === 0 ? Math.sin(t * 14) * 3 : 0,
      arms: [{ hand: P === 0 ? tHand : [-100, 560], pose: lost && throwK < .3 && P === 0 ? 'fist' : 'open_palm', item: P === 0 && lost && throwK < .3 ? <HatHeld /> : undefined, itemUpright: true }, { hand: [100, 560], pose: 'relaxed' }] }) }),
    person('k4', [.75, 0, 12.45], { t, h: 1.56, face: 200, seed: 7, props: () => ({ expr: 'grin', L: DRY, hx: -.5, arms: [{ hand: [-160, 200], pose: 'point_side' }, { hand: [100, 560], pose: 'relaxed' }] }) }),
    person('k2', [-1.15, 0, 12.25], { t, h: 1.58, face: 150, seed: 5, props: () => ({ expr: 'grin', L: DRY, hx: .3, arms: [{ hand: [-40, 380], pose: 'open_palm' }, { hand: [30, 80], pose: 'fist' }] }) }),
    person('k3', [-.35, 0, 12.75], { t, h: 1.55, face: 175, seed: 6, props: () => ({ expr: 'grin', L: DRY, hx: -.2, arms: [{ hand: [-30, 60], pose: 'open_palm' }, { hand: [100, 560], pose: 'relaxed' }] }) }),
    person('k5', [1.55, 0, 12.0], { t, h: 1.6, face: 230, seed: 8, props: () => ({ expr: 'grin', L: DRY, hx: -.5, arms: [{ hand: [-100, 560], pose: 'relaxed' }, { hand: [120, 300], pose: 'phone_grip', item: 'phone', wrist: -20 }] }) }),
    person('diasK', P === 0 ? [1.35, 0, 10.5] : [1.2, 0, 10.2], { t, h: 1.55, face: P === 2 ? 140 : 215, seed: 1, props: () => ({ expr: 'sad', L: DRY, hx: P === 2 && t > 3.6 ? -.6 : .4, look: P === 2 && t > 3.6 ? [-.6, .7] : [-.3, .5],
      arms: [{ hand: [-100, 560], pose: 'relaxed' }, { hand: [70, 330], pose: 'fist' }] }) })];
  if (throwK > 0 && !fallen) els.push({ k: 's', at: [hatX, hatY, 11.25], h: .2, node: (ppm: number, x: number, y: number) => <g transform={`translate(${x},${y}) scale(${ppm / 700}) rotate(${throwK * 400})`}><BeanieItem /></g> } as any);
  if (fallen && !(P === 2 && pick > .8)) { const sp = ease(t, 1.95, 2.4); els.push(group([-.6, .02, 11.15], [rect('y', .015, -.74, -.46, 11.05, 11.25, '#9A6020'), rect('y', .016, -.7, -.5, 11.09, 11.21, '#B8782A'),
    ...[0, 1, 2].map(k => ({ k: 'f', pts: Array.from({ length: 14 }, (_, j) => [-.6 + Math.cos(j / 14 * 6.28) * (.15 + sp * (.3 + k * .2)), .02, 11.15 + Math.sin(j / 14 * 6.28) * (.15 + sp * (.3 + k * .2)) * .55] as V3), fill: 'none', stroke: '#E8F0F8', sw: 3, o: (1 - sp) * .9 } as Face3))] as any)); }
  return <Svg bg="#8A98AC"><rect width={1080} height={1920} fill="#9AA6B8" /><Scene3 cam={cam} els={[...els, schoolSign()]} /><Leaves t={t} n={14} /></Svg>; };

// ── 10. Эхо: Диас 13 лет в серой тьме, вокруг смеющиеся лица → растворяется во взрослого Диаса ──
export const DEcho: React.FC<ShotP> = ({ t }) => { const k = ease(t, 2.8, 4.0);
  return (<Svg bg="#0c0d12"><g transform={`translate(540,800) scale(${lerp(1, 1.16, t / 5.6)}) rotate(${Math.sin(t * .9) * 1.2}) translate(-540,-800)`}><g opacity={1 - k}><Person who="diasK" x={540} y={620} s={2.1} t={t} expr="sad" look={[0, .4]} L={{ dark: .55 }} rimId="rimCold" /></g>
    <g opacity={k}><Person who="dias" x={540} y={600} s={2.0} t={t} expr="sad" look={[lerp(0, -.3, ease(t, 4.2, 5.2)), .4]} hx={lerp(0, -.2, ease(t, 4.2, 5.2))} L={{ dark: .6 }} rimId="rimCold" arms={[{ hand: [-100, 560], pose: 'relaxed' }, { hand: [lerp(100, 40, ease(t, 4.0, 4.8)), lerp(560, 300, ease(t, 4.0, 4.8))], pose: 'fist' }]} /></g></g>
    <g opacity={ease(t, .9, 1.4) * (1 - ease(t, 2.4, 2.9))} style={{ filter: 'grayscale(1) blur(.6px)' }}><Person who="aruK" x={790} y={330} s={1.5} t={t * 3} expr="grin" talk seed={2} noBody /></g>
    <FT mw={1000} x={540} y={1650} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={34} fill="#8a92a8" letterSpacing={6} opacity={ease(t, 3.2, 3.8)}>2020 → 2026</FT></Svg>); };

// ── 15. ЭКСТ. Арбат, дождь, 15 ноября: Диас с цветами у двери кафе, внутри ждёт Аружан; в стекле — он в 7 классе; уходит; у неё загорается телефон ──
// v5c: общий план Арбата кодом (vista.tsx), дождь, Диас с цветами идёт к кафе
const ArbatWide: React.FC<{ t: number }> = ({ t }) => { const pc: CamT = cam2(0, 1.0, 12, 0, 230, { front: 7, cy: 1290 });
  // Диас со спины идёт через улицу к кофейне (она на дальнем фасаде), навстречу — прохожий с зонтом
  const els: El[] = [walker('dias', [lerp(-.6, -.1, t / 1.2), 0, lerp(9.6, 10.4, t / 1.2)], t, 0, 1.5, { h: 1.82, L: WET, expr: 'sad', arms: [{ hand: [-110, 560], pose: 'fist', item: <g transform="rotate(170)"><Flowers /></g> }, { hand: [100, 560], pose: 'relaxed' }] }),
    walker('s2', [1.05, 0, 11.2 - t * .5], t, 180, 1.7, { h: 1.76, seed: 6, L: WET, arms: [{ hand: [-100, 560], pose: 'relaxed' }, { hand: [60, 250], pose: 'fist', item: <Umbrella />, itemUpright: true }] })];
  return <Svg bg="#0e1220"><g transform={`translate(540,1200) scale(${lerp(1.0, 1.04, t / 1.2)}) translate(-540,-1200)`}><ArbatFront t={t} /></g>
    <Scene3 cam={pc} els={els} /><Rain t={t} n={220} o={.6} /></Svg>; };
export const DArbat: React.FC<ShotP> = ({ t, T }) => { if (t > 5.0) return <DCafe t={t - 5.0 + 3.6} T={T} dur={4.8} />;
  if (t < 1.2) return <AbsoluteFill><ArbatWide t={t} /><Title t={t} a={.1} b={1.2} top={200}>15 НОЯБРЯ · АРБАТ</Title></AbsoluteFill>;
  const B = t > 3.1; const cam: CamT = B ? cam2(.6, 1.3, 7, 180, 250, { front: 4 }) : cam2(.3, 1.2, 6.6, 180, lerp(300, 340, t / 3.1), { front: 1.2 });
  const walk = ease(t, 3.1, 5.0); const dz = B ? lerp(6.9, 10.5, walk) : 6.75;
  const refl: Sprite3 = { k: 's', at: [.55, 0, 6.0], h: 1.5, face: 0, layer: 2, node: (ppm, x, y) => { const s = ppm * 1.5 / 1120; return <g opacity={.9 * ease(t, .8, 1.4) * (1 - ease(t, 2.6, 3.0))} style={{ mixBlendMode: 'screen' }}><Person who="aruK" x={x} y={y - 1000 * s} s={s} t={t * 3} expr="grin" talk L={{ dark: .2 }} arms={[{ hand: [-100, 560], pose: 'relaxed' }, { hand: [60, 330], pose: 'fist' }]} /></g>; } };
  const els: El[] = [...CafeIn(t), ...ArbatOut(t), CafeTable(-.85, 4.55, 0),
    person('aru', [-.85, 0, 3.95], { t, h: 1.64, face: 0, pose: 'sit', seed: 2, props: () => ({ arms: [{ hand: [-70, 290], pose: 'cup_grip' }, { hand: [85, 300], pose: 'open_palm' }], expr: 'sad', L: { dark: .2, rim: '#ffb860' }, hx: .4, look: [.3, .2] }) }),
    B ? walker('dias', [1.0, 0, dz], t, 0, 1.6, { h: 1.82, L: WET, expr: 'sad', arms: [{ hand: [-110, 560], pose: 'fist', item: <g transform="rotate(170)"><Flowers /></g> }, { hand: [100, 560], pose: 'relaxed' }] })
      : person('dias', [.55, 0, dz], { t, h: 1.82, face: t > 2.3 ? 0 : 180, seed: 1, props: (back: boolean) => ({ expr: t > 2.3 ? 'sad' : 'worried', L: WET, outfit: 'jacket', look: [.2, .5], hx: t > 2.3 ? .3 : 0, arms: [{ hand: [-100, 560], pose: 'fist', item: <g transform="rotate(170)"><Flowers /></g> }, { hand: [100, 560], pose: 'relaxed' }] }) }), refl];
  return <AbsoluteFill><Svg bg="#0e1220"><Scene3 cam={cam} els={[...els, cafeSign()]} /><Rain t={t} n={190} o={.55} /></Svg>
    </AbsoluteFill>; };

// ── 2. Почему он влюбился: Диас у доски замер, мел сломался, класс хихикает — Аружан выходит и спокойно дописывает: «Он почти решил.» ──
export const DBoard: React.FC<ShotP> = ({ t, T }) => { const R = t > 1.1 && t < 2.3; /* обратный план: класс ржёт */ const cam: CamT = R ? cam2(0, .9, 4.6, 180, lerp(215, 230, t - 1.1), { front: 3.0, cy: 900, tilt: 16 }) : cam2(.05, 1.05, 9.4, 0, lerp(430, 455, t / 6), { front: 1.5 });
  const B = t > 2.3, turn = t > 2.65; const lk: any = { expr: t > 1.1 && t < 3 ? 'grin' : 'neutral', hx: .3, P: { tilt: R ? Math.sin(t * 18) * 4 : 0 } };
  const kids = K(T, { diasK: { pose: 'stand', props: undefined } as any, aruK: { pose: 'stand' } as any, timur: { expr: t > 1.1 && t < 3 ? 'grin' : 'neutral', hx: -.6 }, k1: lk, k2: lk, k3: lk, k4: lk, k5: lk, k6: lk }, false)
    .filter(k => k.who !== 'diasK' && k.who !== 'aruK');
  const els: El[] = [...Classroom(t, kids, { sun: .8 }),
    person('diasK', [-.5, 0, 9.35], { t, h: 1.55, face: 180, seed: 1, props: () => ({ expr: B ? (turn ? 'hope' : 'shock') : 'worried', L: DAY, hx: B ? .55 : 0, look: B ? [.6, 0] : [0, .2], bs: { blush: t > 1.1 ? .8 : 0, sweat: t > 1 && t < 2.6 ? .6 : 0 },
      arms: [{ hand: [-100, 560], pose: 'relaxed' }, { hand: [120, t < 1.1 ? 200 : 330], pose: 'pinch', item: <rect x={-4} y={-30} width={8} height={t < 1.1 ? 40 : 18} rx={3} fill="#F4F4EC" /> }] }) })];
  if (B) els.push(person('aruK', [-.08, 0, 9.45], { t, h: 1.52, face: turn ? 180 : 0, seed: 2, props: (back: boolean) => ({ expr: 'smile', talk: talking('aruK', T), L: DAY, hx: turn ? -.5 : 0, look: [-.6, 0],
    arms: back ? [{ hand: [100, Math.sin(t * 14) * 15 + 60], pose: 'pinch' }, { hand: [-100, 560], pose: 'relaxed' }] : [{ hand: [-100, 560], pose: 'relaxed' }, { hand: [100, 560], pose: 'relaxed' }] }) }));
  const w1 = ease(t, .1, .9), w2 = ease(t, 2.3, 2.6);
  return <AbsoluteFill><Svg bg="#3a2418"><Scene3 cam={cam} els={[...els, ...(!R ? [plane([.14, 1.86, RD - .07], [.94, 1.86, RD - .07], [.14, 1.26, RD - .07], 440, 330, <g>
      <FT mw={420} x={10} y={62} fontFamily="Rub" fontWeight={500} fontSize={58} fill="#F4F4EC" style={{ fontStyle: 'italic' }}>3x + 7 = 22</FT>
      <defs><clipPath id="bw1"><rect width={430 * w1} height={448} /></clipPath><clipPath id="bw2"><rect width={430 * w2} height={448} /></clipPath></defs>
      <FT mw={420} x={10} y={142} fontFamily="Rub" fontWeight={500} fontSize={58} fill="#F4F4EC" clipPath="url(#bw1)" style={{ fontStyle: 'italic' }}>3x = 15</FT>
      <FT mw={420} x={10} y={222} fontFamily="Rub" fontWeight={500} fontSize={58} fill="#FFE9A8" clipPath="url(#bw2)" style={{ fontStyle: 'italic' }}>x = 5 ✓</FT></g>)] : [])]} />
    
    <Dust t={t} box={[0, 200, 500, 1200]} /></Svg><Title t={t} a={.2} b={2.2} top={200}>7 «Б» · КАЛКАМАН · 2019</Title></AbsoluteFill>; };

export const MAP: Record<string, React.FC<ShotP>> = { dboard: DBoard, dyard: DYard, dnote: DNote, dtease: DTease, decho: DEcho, darbat: DArbat, dhook: DHook, dcard: DCard, dchat: DChatY, dprom: DProm, dlist: DList, datrium: DAtrium, dcafe: DCafe, dnow: DNow, dchalk: DChalk, dnew: DNew, dwin: DWin, dread: DRead, dnotme: DNotMe, dmine: DMine };
