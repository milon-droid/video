// филлер «Одна галочка»: планы. Класс — одна комната (classroom.tsx), ракурсы — камеры.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { RigDefs, Expr, Person, PhoneGlow, Who } from '../s1/rig';
import { Kitchen } from '../s1/sets';
import { handheld } from '../s2/kit';
import { ChatScreen, Msg, ARU_HIST } from '../s1/ui';
import { Bedroom, Hall, Atrium, CafeIn, CafeTable } from './sets2';
import { Sprite3 } from './room3';
import { Scene3, CamT, person, El, group, box, rect } from './room3';
import { Classroom, Kid, OnPlane, RD } from './classroom';
import { talking } from './timeline.mjs';
export type ShotP = { t: number; T: number; dur: number };
const ease = (t: number, a: number, b: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const Svg: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = '#000' }) => (<AbsoluteFill style={{ background: bg }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
  <RigDefs rim="#ffe2b0" /><RigDefs id="rimWarm" rim="#ffd9a0" /><RigDefs id="rimCold" rim="#8fc8ff" />{children}</svg></AbsoluteFill>);
const DAY = { dark: 0, rim: '#ffe2b0', dir: [-1, -.4] as [number, number] };
// рассадка 7 «Б»: [колонка 0 окно … 2 дверь, ряд 0 задний … 3 передний, место 0/1]
const K = (T: number, o: Partial<Record<string, Partial<Kid> & { expr?: Expr; hx?: number; look?: [number, number]; P?: any }>> = {}, nurHere = true): Kid[] => {
  const base: (Kid & { expr?: Expr })[] = [
    { who: 'diasK', seat: [1, 1, 0], seed: 1 }, { who: 'aruK', seat: [0, 2, 1], seed: 2 }, { who: 'timur', seat: [2, 1, 0], seed: 3 },
    { who: 'k1', seat: [0, 0, 0], seed: 4 }, { who: 'k2', seat: [0, 1, 1], seed: 5 }, { who: 'k3', seat: [2, 2, 1], seed: 6 },
    { who: 'k4', seat: [2, 0, 1], seed: 7 }, { who: 'k5', seat: [1, 2, 0], seed: 8 }, { who: 'k6', seat: [1, 3, 1], seed: 9 }, { who: 'k2', seat: [2, 3, 0], seed: 10, h: 1.6 }];
  if (nurHere) base.push({ who: 'nurK', seat: [1, 1, 1], seed: 11, h: 1.6 });
  return base.map(k => { const x = o[k.who] || {}; const { expr, hx, look, ...rest } = x as any;
    return { ...k, ...rest, props: (back: boolean) => ({ expr: expr ?? 'neutral', hx: hx ?? 0, look, talk: talking(k.who, T), L: DAY, ...(x as any).P }) }; }); };

// рюкзак: в руке (единицы Person) и на стуле/полу (мир)
const BagSvg: React.FC<{ c?: string }> = ({ c = '#7A2A30' }) => <g><rect x={-95} y={-40} width={190} height={240} rx={40} fill={c} /><rect x={-70} y={80} width={140} height={100} rx={22} fill="#00000030" />
  <path d="M-60,-40 Q0,-110 60,-40" stroke="#3A1A1A" strokeWidth={16} fill="none" /><rect x={-95} y={20} width={190} height={14} fill="#4A1A1E" /><circle cx={0} cy={130} r={8} fill="#D8C070" /></g>;
const bag3 = (x: number, y: number, z: number, c = '#7A2A30'): El => group([x, y + .2, z], [...box(x - .16, x + .16, y, y + .38, z - .08, z + .08, { top: '#5A1E22', front: c, side: '#5E2024' }),
  rect('z', z - .081, x - .1, x + .1, y + .05, y + .2, '#5E2024')] as any);

// ── 3. Новенький: (а) с задних парт — учительница и Нурсултан у доски, класс хихикает; (б) спереди — Диас убирает рюкзак со стула, Нурсултан садится ──
export const DNew: React.FC<ShotP> = ({ t, T }) => { const B = t > 3.1; const tt = B ? t - 3.1 : t;
  const cam: CamT = B ? { x: 1.2, y: 1.45, z: 5.6, yaw: -139, pitch: -12, f: lerp(1250, 1330, tt / 3), cy: 880 } : { x: 1.0, y: 1.3, z: 1.4, yaw: -4, pitch: -2.5, f: lerp(2300, 2450, tt / 3), cy: 1000 };
  const reach = ease(tt, .1, .7), lift = ease(tt, .8, 1.5), onFloor = B && tt > 1.5, inHand = B && tt > .75 && tt <= 1.5;
  const nk = ease(tt, 1.7, 2.6); const nSit = B && tt > 2.6;
  const kids = K(T, { timur: { expr: 'grin', hx: .7 }, k4: { expr: 'smile', hx: -.5 }, k3: { expr: 'grin', hx: .5 }, k5: { expr: 'smile', hx: .4 },
    diasK: { expr: 'neutral', hx: B ? .3 : .1, look: B ? [-.5, .1] : undefined, P: B ? { arms: [{ hand: [lerp(-96, -400, reach) + lift * 120, lerp(545, 250, reach) + lift * 520], pose: inHand ? 'fist' : reach > .5 ? 'open_palm' : 'relaxed', item: inHand ? <BagSvg /> : undefined }, { hand: [96, 520], pose: 'relaxed' }] } : undefined } }, nSit);
  const els: El[] = [...Classroom(t, kids)];
  if (!B) els.push(person('teach', [.25, 0, 8.7], { t, h: 1.66, face: 180, props: () => ({ expr: 'smile', talk: talking('teach', T), L: DAY, hx: .2 }) }),
    person('nurK', [1.05, 0, 8.55], { t, h: 1.6, face: 180, seed: 11, props: () => ({ expr: 'neutral', L: DAY, look: [.2, .3] }) }), bag3(.3, .76, 4.32));
  else { if (!inHand) els.push(onFloor ? bag3(-.05, 0, 3.55) : bag3(.3, .76, 4.32)); if (!nSit) els.push(person('nurK', [lerp(1.05, .32, nk), 0, 3.75], { t, h: 1.6, face: 0, seed: 11, props: () => ({ expr: 'neutral', L: DAY, hx: .5 }) })); }
  return <Svg bg="#cfd9c8"><Scene3 cam={cam} els={els} /></Svg>; };

const Heart: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s}) rotate(-8)`}><path d="M0,40 C-70,-10 -60,-70 -18,-62 C-6,-60 0,-50 0,-42 C0,-50 6,-60 18,-62 C60,-70 70,-10 0,40Z" fill="#D8283A" stroke="#8A1020" strokeWidth={4} />
  <path d="M-30,-30 Q-10,-40 0,-20" stroke="#fff" strokeWidth={3} fill="none" opacity={.8} /><text x={0} y={-8} textAnchor="middle" fontFamily="Rub" fontWeight={700} fontSize={13} fill="#fff">Ты лучше</text><text x={0} y={8} textAnchor="middle" fontFamily="Rub" fontWeight={700} fontSize={13} fill="#fff">всех</text></g>;
const Title: React.FC<{ t: number; a: number; b: number; children: React.ReactNode; top?: number }> = ({ t, a, b, children, top = 260 }) => <div style={{ position: 'absolute', left: 0, right: 0, top, textAlign: 'center', fontFamily: 'JBM', fontWeight: 800, fontSize: 34, letterSpacing: 4, color: '#fff', textShadow: '0 2px 10px #000a', opacity: ease(t, a, a + .4) * (1 - ease(t, b - .4, b)) }}>{children}</div>;

// ── 2. Мел по доске: «2 сентября 2019 · 7 «Б»» ──
export const DChalk: React.FC<ShotP> = ({ t }) => { const cam: CamT = { x: -.95, y: 1.5, z: lerp(7.7, 7.95, t / 2.2), yaw: 0, pitch: -4, f: 900, cy: 860 };
  const els = Classroom(t, [], { sun: .8 }); const w1 = ease(t, .05, .9), w2 = ease(t, .9, 1.5);
  return <AbsoluteFill><Svg bg="#cfd9c8"><Scene3 cam={cam} els={els} />
    <OnPlane cam={cam} o={[-2.1, 2.02, RD - .07]} u={[.3, 2.02, RD - .07]} v={[-2.1, .95, RD - .07]} w={480} h={214}>
      <defs><clipPath id="ch1"><rect x={0} y={0} width={800 * w1} height={110} /></clipPath><clipPath id="ch2"><rect x={0} y={110} width={800 * w2} height={110} /></clipPath></defs>
      <text x={30} y={78} fontFamily="Rub" fontWeight={500} fontSize={44} fill="#F4F4EC" opacity={.92} clipPath="url(#ch1)" style={{ fontStyle: 'italic' }}>Второе сентября</text>
      <text x={30} y={170} fontFamily="Rub" fontWeight={500} fontSize={44} fill="#F4F4EC" opacity={.92} clipPath="url(#ch2)" style={{ fontStyle: 'italic' }}>Классная работа</text></OnPlane></Svg>
    <Title t={t} a={.5} b={2.2} top={1180}>7 «Б» · КАЛКАМАН · 2019</Title></AbsoluteFill>; };

// ── 4. Окно: Аружан на первом плане, Диас смотрит на неё; она оборачивается — он в тетрадь; она улыбается в свою ──
export const DWin: React.FC<ShotP> = ({ t, T }) => { const cam: CamT = { x: -2.85, y: 1.38, z: 7.7, yaw: 150, pitch: -7, f: lerp(1500, 1600, t / 3.4), cy: 800 };
  const turn = ease(t, .9, 1.3) * (1 - ease(t, 1.9, 2.3)); const caught = t > 1.15;
  const kids = K(T, { aruK: { hx: lerp(-.1, .75, turn), expr: t > 2.2 ? 'smile' : 'neutral', look: [lerp(.1, .6, turn), lerp(.6, 0, turn)] }, diasK: { hx: caught ? .1 : -.55, look: caught ? [.1, .9] : [-.7, .1], expr: caught ? 'worried' : 'neutral' } });
  return <Svg bg="#cfd9c8"><Scene3 cam={cam} els={Classroom(t, kids)} /></Svg>; };

// ── 6. Тимур на стуле с валентинкой, класс воет ──
export const DRead: React.FC<ShotP> = ({ t, T }) => { const cam: CamT = { x: .5, y: 1.5, z: 6.3, yaw: 150, pitch: -3, f: lerp(1450, 1550, t / 4.6), cy: 780 };
  const shake = Math.sin(t * 9) * 30; const lk: any = { expr: 'grin', hx: .4 };
  const kids = K(T, { timur: { pose: 'stand', props: undefined, expr: 'grin', hx: -.2, P: { arms: [{ hand: [-170 + shake, -260], pose: 'fist', item: <Heart s={2.4} /> }, { hand: [150, 300], pose: 'point_side' }] } } as any,
    k1: lk, k2: lk, k3: lk, k4: lk, k5: lk, k6: lk, aruK: { expr: 'worried', hx: .5 }, diasK: { expr: 'worried', hx: -.3, look: [0, .6] } });
  const tm = kids.find(k => k.who === 'timur')!; (tm as any).dx = 0;
  const els = Classroom(t, kids.filter(k => k.who !== 'timur'));
  els.push(person('timur', [1.95, .45, 3.75], { t, h: 1.55, face: 0, seed: 3, props: () => ({ expr: 'grin', talk: talking('timur', T), L: DAY, hx: -.2, arms: [{ hand: [-170 + shake, -260], pose: 'fist', item: <Heart s={2.4} /> }, { hand: [150, 300], pose: 'point_side' }] }) }));
  return <Svg bg="#cfd9c8"><Scene3 cam={cam} els={els} /></Svg>; };

// ── 7. Сверхкрупно Диас: «Не моё.» ──
export const DNotMe: React.FC<ShotP> = ({ t, T }) => { const cam: CamT = { x: -.32, y: 1.03, z: lerp(5.1, 4.95, t / 3), yaw: 180, pitch: 2, f: 2300, cy: 980 };
  const kids = K(T, { diasK: { expr: t < .8 ? 'shock' : 'sad', hx: 0, look: [0, t < .8 ? 0 : .5], P: { bs: { blush: 1, sweat: .5 } } } as any }, false);
  return <Svg bg="#cfd9c8"><Scene3 cam={cam} els={Classroom(t, kids)} /></Svg>; };

// ── 8. «Моё.» — Нурсултан встаёт; Аружан (первый план) смотрит не на него, а на Диаса ──
export const DMine: React.FC<ShotP> = ({ t, T }) => { const cam: CamT = { x: -2.45, y: 1.3, z: 6.35, yaw: 141, pitch: -4, f: lerp(1350, 1450, t / 4.2), cy: 830 }; const up = t > .35;
  const lk: any = { expr: t > 1 ? 'grin' : 'shock', hx: .6 };
  const kids = K(T, { aruK: { hx: .85, expr: 'sad', look: [.7, .1] }, diasK: { expr: 'shock', hx: .5, look: [.6, -.3] }, timur: lk, k1: lk, k2: lk, k3: lk, k4: lk, k5: lk, k6: lk }, !up);
  const els = Classroom(t, kids); if (up) els.push(person('nurK', [.32, 0, 3.66], { t, h: 1.6, face: 0, seed: 11, props: () => ({ expr: 'neutral', talk: talking('nurK', T), L: DAY, hx: 0, look: [-.1, 0] }) }));
  return <Svg bg="#cfd9c8"><Scene3 cam={cam} els={els} /></Svg>; };

// ── телефон крупно + лицо Диаса в свете экрана (как в с.1, ShotsC) ──
const CONF: Msg[] = [...ARU_HIST.slice(-3), { side: 'out', text: ['Ты видела самолёт?', 'У вас нормально?'], at: -1, time: '20:01', st: 'fail' },
  { side: 'out', text: ['Я давно хотел сказать.', 'Ты мне очень нравишься'], at: -1, time: '20:03', st: 'one', hl: true }];
const PhoneFace: React.FC<{ t: number; T: number; expr: Expr; look: [number, number]; jacket?: boolean; arms?: any }> = ({ t, T, expr, look, jacket, arms }) => { const [hx, hy] = handheld(t, 2.5, 'pf');
  return (<Svg bg="#03050b"><g style={{ filter: 'blur(12px)' }}><Kitchen t={t} v={{ cx: 1700, cy: 800, z: 1.4 }} dark={1} /></g>
    <g transform={`translate(${540 + hx},${700 + hy}) scale(${lerp(1, 1.06, Math.min(1, t / 3))}) translate(-540,-700)`}>
      <Person who="dias" x={540} y={760} s={2.0} t={t} hx={-.05} expr={expr} talk={talking('dias', T)} seed={1} look={look} L={{ dark: .95 }} rimId="rimCold" outfit={jacket ? 'jacket' : 'base'}
        arms={arms || [{ hand: [-60, 470], pose: 'relaxed' }, { hand: [50, 330], pose: 'phone_grip', item: 'phone', wrist: -20 }]} /></g>
    <PhoneGlow x={600} y={1500} r={900} o={.55} /></Svg>); };
const Chat: React.FC<{ t: number; msgs: Msg[]; clock: string; net: number; z?: number; zp?: [number, number]; title?: string }> = ({ t, msgs, clock, net, z = 1, zp = [540, 900], title }) => { const [hx, hy] = handheld(t, 3, 'ch');
  return (<Svg bg="#03050b"><g transform={`translate(${zp[0]},${zp[1]}) scale(${z}) translate(${-zp[0]},${-zp[1]})`}><g transform={`translate(${125 + hx},${-30 + hy}) scale(1.12)`}>
    <ChatScreen t={t} clock={clock} net={net} msgs={msgs} title={title} /></g></g></Svg>); };

// ── 1. ХУК: «Ты мне очень нравишься» — одна галочка; лицо Диаса в свете экрана ──
export const DHook: React.FC<ShotP> = ({ t, T }) => t < 1.9 ? <Chat t={t} msgs={CONF} clock="20:03" net={0} z={lerp(1, 1.35, ease(t, .2, 1.8))} zp={[700, 1250]} />
  : <PhoneFace t={t - 1.9} T={T} expr="sad" look={[0, .55]} />;

// ── 5. Ночь, 14 февраля: Диас вырезает сердце, пишет без подписи ──
const Scissors: React.FC = () => <g transform="rotate(-30)"><path d="M0,0 L60,-8 L62,-2Z M0,0 L60,8 L62,2Z" fill="#C8C8D0" stroke="#888" strokeWidth={2} /><circle cx={-14} cy={-10} r={11} fill="none" stroke="#E83A4A" strokeWidth={6} /><circle cx={-14} cy={10} r={11} fill="none" stroke="#E83A4A" strokeWidth={6} /></g>;
export const DCard: React.FC<ShotP> = ({ t, T }) => { const cam: CamT = { x: .45, y: 1.28, z: 3.45, yaw: 213, pitch: -9, f: lerp(1200, 1300, t / 3.6), cy: 760 };
  const cut = Math.sin(t * 10) * 12 * (t < 1.6 ? 1 : 0); const write = t > 1.7;
  const dias = person('diasK', [-.05, 0, 2.62], { t, h: 1.55, face: 0, props: () => ({ expr: write ? 'focus' : 'hope', look: [0, .8], L: { dark: .55, rim: '#ffd9a0', dir: [-1, -.6] }, rimId: 'rimWarm',
    arms: write ? [{ hand: [-90, 255], pose: 'relaxed', view: 'back' }, { hand: [60 + Math.sin(t * 14) * 20, 250], pose: 'pinch', item: <rect x={-3} y={-50} width={7} height={60} rx={3} fill="#1d3fa8" /> }]
      : [{ hand: [-80, 240], pose: 'fist', item: <Heart s={1.5} /> }, { hand: [80, 245 + cut], pose: 'fist', item: <Scissors /> }] }) });
  return <AbsoluteFill><Svg bg="#0a0a14"><Scene3 cam={cam} els={[...Bedroom(t), dias]} /></Svg><Title t={t} a={.1} b={3.4} top={200}>14 ФЕВРАЛЯ 2020</Title></AbsoluteFill>; };

// ── 9. Чат по годам: на всё — «ок», «не знаю», «спс» ──
const YEARS: Msg[] = [
  { side: 'in', text: ['С днём рождения! 🎂', 'Ты лучше всех 🙂'], at: .2, time: '12.03.2022' }, { side: 'out', text: ['спс'], at: .8, time: '12.03.2022', st: 'read', hl: true },
  { side: 'in', text: ['Идёшь на выпускной? 💃'], at: 1.6, time: '20.06.2024' }, { side: 'out', text: ['ок'], at: 2.1, time: '20.06.2024', st: 'read', hl: true },
  { side: 'in', text: ['Куда поступаешь?'], at: 2.8, time: '05.07.2024' }, { side: 'out', text: ['не знаю'], at: 3.3, time: '05.07.2024', st: 'read', hl: true }];
export const DChatY: React.FC<ShotP> = ({ t }) => <Chat t={t} msgs={YEARS} clock="" net={3} title="Аружан" z={lerp(1, 1.08, t / 4)} />;

// ── 10. Выпускной: Аружан одна смотрит на него; Диас со стаканами делает шаг — и отдаёт стакан Нурсултану ──
export const DProm: React.FC<ShotP> = ({ t, T }) => { const B = t > 2.0; // (а) из-за плеча Диаса — Аружан одна ждёт; (б) обратный: Диас отдаёт стакан Нурсултану
  const cam: CamT = B ? { x: -.95, y: 1.55, z: lerp(6.3, 6.1, (t - 2) / 2.2), yaw: 180, pitch: -3, f: 1500, cy: 820 } : { x: -.45, y: 1.62, z: lerp(1.9, 2.2, t / 2), yaw: 0, pitch: -3, f: 1500, cy: 800 };
  const step = ease(t, .4, 1.3); const give = ease(t, 2.4, 3.0); const handed = t > 2.9;
  const dance = (a: Who, b: Who, x: number, z: number, i: number): El[] => { const r = Math.sin(t * 1.6 + i) * .25;
    return [person(a, [x + r, 0, z], { t, h: 1.72, face: 180, seed: i, props: () => ({ expr: 'smile', L: { dark: .45, rim: '#ff9ac8' } }) }), person(b, [x + r + .05, 0, z + .35], { t, h: 1.62, face: 0, seed: i + 1, props: () => ({ expr: 'smile', L: { dark: .45, rim: '#9ad8ff' } }) })]; };
  const els: El[] = [...Hall(t), ...dance('c4', 'c1', -3.2, 8.5, 1), ...dance('tour1', 'g5', 2.8, 10.5, 3), ...dance('clerk', 'c3', -1.2, 11, 5), ...dance('waiter', 'g3', 4.2, 7.5, 7),
    person('aruP', [.75, 0, 6.6], { t, h: 1.64, face: 180, seed: 2, props: () => ({ expr: B ? 'sad' : 'hope', look: [-.15, 0], hx: -.2, L: { dark: .3, rim: '#ffd9a0' } }) }),
    person('diasP', [-.55, 0, lerp(3.4, 3.75, step)], { t, h: 1.78, face: 0, seed: 1, props: (back: boolean) => back ? { expr: 'worried', L: { dark: .45, rim: '#ffd9a0' } } : ({ expr: 'worried', L: { dark: .45, rim: '#ffd9a0' }, hx: B ? lerp(0, .55, give) : 0, look: B ? [lerp(0, .6, give), .2] : [0, 0],
      arms: [{ hand: [lerp(-90, -330, give), lerp(420, 380, give)], pose: 'fist', item: handed ? undefined : 'cup' }, { hand: [95, 420], pose: 'fist', item: 'cup' }] }) }),
    person('nurP', [-1.35, 0, 3.9], { t, h: 1.8, face: B ? 0 : 160, seed: 11, props: () => ({ expr: handed ? 'annoyed' : 'neutral', talk: talking('nurP', T), L: { dark: .4, rim: '#ffd9a0' }, hx: -.45,
      arms: [{ hand: [-90, 420], pose: 'relaxed' }, { hand: [lerp(90, 210, give), lerp(420, 380, give)], pose: give > .5 ? 'fist' : 'relaxed', item: handed ? 'cup' : undefined }] }) })];
  return <AbsoluteFill><Svg bg="#120c18"><Scene3 cam={cam} els={els} /></Svg><Title t={t} a={.1} b={1.8} top={200}>ВЫПУСКНОЙ · 2024</Title></AbsoluteFill>; };

// ── 11. Утро, кухня: список зачисленных — «Сейтова Аружан — КБТУ»; Диас меняет вуз в заявлении ──
export const DList: React.FC<ShotP> = ({ t }) => { const [hx, hy] = handheld(t, 2, 'ls'); const sw = t > 2.0; const k = ease(t, 2.2, 2.9);
  const rows = ['Абдиев Ерлан', 'Ахметова Дана', 'Жумабаев Нурлан', 'Касымова Алия', 'Сейтова Аружан', 'Тлеуов Санжар', 'Омарова Мадина'];
  return (<Svg bg="#E8E0D0"><g style={{ filter: 'blur(10px)' }}><Kitchen t={t} v={{ cx: 1500, cy: 900, z: 1.3 }} dark={0} /></g>
    <g transform={`translate(${hx},${hy}) translate(540,980) scale(${lerp(1, 1.12, t / 4.2)}) translate(-540,-980)`}>
      <rect x={60} y={560} width={960} height={720} rx={30} fill="#1A1C22" /><rect x={90} y={590} width={900} height={640} rx={8} fill="#F6F7FA" />
      <path d="M0,1300 L1080,1300 L1000,1270 L80,1270Z" fill="#2A2C34" />
      {!sw ? <g><rect x={90} y={590} width={900} height={90} fill="#1E3A6E" /><text x={130} y={648} fontFamily="Int" fontWeight={800} fontSize={36} fill="#fff">Список зачисленных · КБТУ · 2024</text>
        {rows.map((r, i) => { const hl = i === 4 && t > .8; return <g key={i}><rect x={110} y={700 + i * 74} width={860} height={62} rx={8} fill={hl ? '#FFE9A8' : i % 2 ? '#fff' : '#EEF1F6'} />
          <text x={140} y={742 + i * 74} fontFamily="Int" fontWeight={hl ? 800 : 500} fontSize={32} fill="#1A1C22">{i + 101}.  {r}</text><text x={940} y={742 + i * 74} textAnchor="end" fontFamily="Int" fontWeight={700} fontSize={28} fill="#2A7A3A">зачислен(а)</text></g>; })}</g>
        : <g><rect x={90} y={590} width={900} height={90} fill="#2A2C34" /><text x={130} y={648} fontFamily="Int" fontWeight={800} fontSize={36} fill="#fff">Заявление · выбор вуза</text>
          <text x={140} y={780} fontFamily="Int" fontWeight={600} fontSize={34} fill="#555">1-й приоритет:</text>
          <rect x={140} y={810} width={800} height={110} rx={14} fill="#fff" stroke={k > .5 ? '#2A7A3A' : '#C8CCD4'} strokeWidth={4} />
          <text x={180} y={882} fontFamily="Int" fontWeight={800} fontSize={44} fill="#1A1C22" opacity={1 - k}>КазНУ им. аль-Фараби</text>
          <text x={180} y={882} fontFamily="Int" fontWeight={800} fontSize={44} fill="#1E3A6E" opacity={k}>КБТУ</text>
          <line x1={170} y1={866} x2={lerp(170, 640, ease(t, 2.0, 2.4))} y2={866} stroke="#D8283A" strokeWidth={6} opacity={1 - k} />
          <rect x={620} y={1000} width={320} height={96} rx={48} fill="#1E3A6E" opacity={.4 + k * .6} /><text x={780} y={1062} textAnchor="middle" fontFamily="Int" fontWeight={800} fontSize={36} fill="#fff" opacity={.4 + k * .6}>Отправить</text>
          <path d={`M${lerp(560, 760, ease(t, 3.2, 3.7))},${lerp(1180, 1060, ease(t, 3.2, 3.7))} l0,44 l12,-12 l14,26 l8,-4 l-14,-26 l18,0Z`} fill="#111" stroke="#fff" strokeWidth={3} /></g>}
      <rect x={90} y={590} width={900} height={640} rx={8} fill="#7A9AC8" opacity={.06} /></g></Svg>); };

// ── 12. Атриум КБТУ: Диас смеётся с Бекой и Алиханом; на лестнице машет Аружан — он деревенеет и неловко кивает ──
export const DAtrium: React.FC<ShotP> = ({ t, T }) => { const B = t > 1.4 && t < 2.5; const C = t >= 2.5;
  const cam: CamT = B ? { x: .5, y: 1.75, z: 12.2, yaw: 2, pitch: 1, f: 1500, cy: 920 } : C ? { x: -.1, y: 1.6, z: 7.2, yaw: 180, pitch: -2, f: 2300, cy: 900 } : { x: 0, y: 1.6, z: lerp(6.6, 6.4, t / 1.4), yaw: 180, pitch: -3, f: 1500, cy: 860 };
  const DL = { dark: .05, rim: '#fff2d0' };
  const els: El[] = [...Atrium(t),
    person('beka', [-.75, 0, 4.6], { t, h: 1.8, face: 15, seed: 3, props: () => ({ expr: 'grin', L: DL, hx: .4 }) }), person('alik', [.85, 0, 4.4], { t, h: 1.77, face: -15, seed: 2, props: () => ({ expr: 'smile', L: DL, hx: -.4 }) }),
    person('dias', [.05, 0, 4.2], { t, h: 1.82, face: B ? 180 : 0, seed: 1, props: () => ({ expr: C ? 'worried' : 'grin', L: DL, hx: C ? .15 : 0, look: C ? [.1, -.2] : [0, 0], tilt: C ? Math.sin(Math.max(0, t - 2.9) * 9) * 4 * (t < 3.3 ? 1 : 0) : 0 }) }),
    person('c1', [-1.55, 0, 5.4], { t, h: 1.66, face: 120, seed: 5, props: () => ({ expr: 'smile', L: DL, hx: .6 }) }), person('c3', [1.6, 0, 5.6], { t, h: 1.62, face: -140, seed: 6, props: () => ({ expr: 'smile', L: DL, hx: -.5 }) }),
    person('aru', [.75, .68, 17.0], { t, h: 1.66, face: 180, seed: 2, props: () => ({ expr: 'smile', L: DL, hx: -.1, arms: [{ hand: [-180, Math.sin(t * 9) * 40 - 120], pose: 'open_palm' }, { hand: [90, 420], pose: 'relaxed' }] }) })];
  return <Svg bg="#E8E0D0"><Scene3 cam={cam} els={els} /></Svg>; };

// ── 13. Кафе, 15 ноября: Аружан ждёт; за стеклом Диас с цветами, в стекле — он же в 7 классе; уходит; у неё загорается телефон ──
const Flowers: React.FC = () => <g><path d="M-10,0 L-30,-110 M0,0 L0,-120 M10,0 L30,-110" stroke="#3A7A3A" strokeWidth={6} />{[[-30, -120], [0, -132], [30, -120], [-15, -105], [15, -108]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={20} fill={i % 2 ? '#E84A6A' : '#F07A9A'} stroke="#A82A4A" strokeWidth={3} />)}
  <path d="M-34,-40 L34,-40 L10,20 L-10,20Z" fill="#F4ECD8" opacity={.9} /></g>;
export const DCafe: React.FC<ShotP> = ({ t, T }) => { const cam: CamT = { x: -.75, y: 1.3, z: lerp(2.3, 2.6, t / 4.8), yaw: 9, pitch: -4, f: 1150, cy: 860 };
  const leave = ease(t, 2.4, 4.2); const goes = t > 2.3; const phone = t > 3.7 ? 1 : 0;
  const dOut: V3x = [lerp(.6, 2.6, leave), 0, 6.6];
  const refl: Sprite3 = { k: 's', at: [dOut[0], 0, 6.02], h: 1.5, face: 180, node: (ppm, x, y) => { const s = ppm * 1.5 / 1120; return <g opacity={.5 * (1 - ease(t, 1.6, 2.3))} style={{ mixBlendMode: 'screen' }}><Person who="diasK" x={x} y={y - 1000 * s} s={s} t={t} expr="worried" L={{ dark: .2 }} /></g>; }, layer: 2 };
  const els: El[] = [...CafeIn(t), CafeTable(-.85, 4.55, phone),
    person('aru', [-.85, 0, 3.95], { t, h: 1.64, face: 0, pose: 'sit', seed: 2, props: () => ({ expr: 'sad', L: { dark: .45, rim: '#ffb860' }, hx: t > 1 && t < 2 ? .5 : 0 }) }),
    person('dias', dOut, { t, h: 1.82, face: goes ? 0 : 180, seed: 1, props: (back: boolean) => ({ expr: 'worried', L: { dark: .55, rim: '#8fc8ff' }, outfit: 'jacket',
      arms: goes ? [] : [{ hand: [-110, 420], pose: 'fist', item: <Flowers /> }, { hand: [lerp(120, 190, ease(t, .3, 1.0)), lerp(470, 430, ease(t, .3, 1.0))], pose: t < 1.9 ? 'fist' : 'open_palm' }] }) }), refl];
  return <AbsoluteFill><Svg bg="#120c0a"><Scene3 cam={cam} els={els} /></Svg>
    <div style={{ position: 'absolute', left: 140, top: 1150, width: 520, padding: '18px 22px', borderRadius: 22, background: 'rgba(30,32,40,.88)', color: '#fff', fontFamily: 'Int', fontSize: 30, lineHeight: 1.25, boxShadow: '0 0 40px #8fc8ff66', opacity: ease(t, 3.7, 3.95) }}>
      <div style={{ fontSize: 22, opacity: .7, marginBottom: 6 }}>Диас · сейчас</div>Прости, сегодня не смогу 😔</div>
    <Title t={t} a={.1} b={2} top={200}>15 НОЯБРЯ · АРБАТ</Title></AbsoluteFill>; };
type V3x = [number, number, number];

// ── 14. Сейчас, 20:04: та же одна галочка → куртка → «В этот раз — дойду.» ──
export const DNow: React.FC<ShotP> = ({ t, T }) => t < 2.4 ? <PhoneFace t={t} T={T} expr="sad" look={[0, .55]} />
  : <PhoneFace t={t} T={T} expr="focus" look={[0, 0]} jacket arms={[{ hand: [-60, 470], pose: 'relaxed' }, { hand: [90, 460], pose: 'fist' }]} />;

export const MAP: Record<string, React.FC<ShotP>> = { dhook: DHook, dcard: DCard, dchat: DChatY, dprom: DProm, dlist: DList, datrium: DAtrium, dcafe: DCafe, dnow: DNow, dchalk: DChalk, dnew: DNew, dwin: DWin, dread: DRead, dnotme: DNotMe, dmine: DMine };
