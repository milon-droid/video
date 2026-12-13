// v6 (2026-12-13): новые планы — школа «вместе» (повод для валентинки), КБТУ «как друзья», приглашения + смена.
// Сценарий — projects/blackout/f-dias-scenario-v6.md.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FT } from './ftext';
import { Msg } from '../s1/ui';
import { KbtuDusk } from './vista';
import { Atrium, CafeIn, CafeTable } from './sets2';
import { SchoolYard } from './ext';
import { Leaves } from './fx';
import { Classroom } from './classroom';
import { Scene3, CamT, cam2, person, El } from './room3';
import { talking } from './timeline.mjs';
import { ShotP, ease, lerp, Svg, DAY, K, PEN, BagSvg, Title, walker, EVE, Chat } from './shots';

// предметы (единицы Person)
const Samsa: React.FC = () => <g transform="translate(0,-10)"><path d="M-46,22 L0,-40 L46,22Z" fill="#D89A4A" stroke="#9A5A22" strokeWidth={4} strokeLinejoin="round" />
  <path d="M-24,4 L24,4 M-12,-14 L12,-14" stroke="#B87A3A" strokeWidth={3} />{[[-10, 10], [8, -4], [14, 12]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.5} fill="#F4E0B0" />)}</g>;
const Paper: React.FC = () => <g transform="translate(-170,-250)"><rect width={340} height={240} rx={4} fill="#FBF8EE" stroke="#C8B89A" strokeWidth={3} />
  <rect x={0} y={0} width={340} height={56} fill="#2A6AB0" /><FT mw={300} x={170} y={40} textAnchor="middle" fontFamily="Rub" fontWeight={800} fontSize={30} fill="#fff">7 «Б» ЖАҢАЛЫҚ</FT>
  <circle cx={80} cy={130} r={42} fill="#F4C542" /><path d="M150,100 L300,100 M150,130 L280,130 M150,160 L300,160 M30,200 L310,200" stroke="#8A8A9A" strokeWidth={8} strokeLinecap="round" />
  <path d="M60,128 Q80,150 100,128" stroke="#8A4A1A" strokeWidth={5} fill="none" /></g>;
const Cup: React.FC<{ c?: string }> = ({ c = '#F4ECD8' }) => <g transform="translate(0,-20)"><path d="M-26,-40 L26,-40 L20,40 L-20,40Z" fill={c} /><rect x={-30} y={-52} width={60} height={14} rx={5} fill="#3A2A22" /><rect x={-24} y={-6} width={48} height={20} fill="#8A5A3A" /></g>;
const Book: React.FC<{ c?: string }> = ({ c = '#2A5A8A' }) => <g><rect x={-40} y={-54} width={80} height={108} rx={4} fill={c} /><rect x={-34} y={-48} width={68} height={96} fill="#00000022" /></g>;

// ── 5б. Школа, октябрь–февраль: «вместе» — самса пополам, стенгазета, её рюкзак до дома ──
const SamsaShot: React.FC<{ t: number; T: number }> = ({ t, T }) => { const give = ease(t, .1, .7);
  const kids = K(T, { aruK: { seat: [0, 0, 0] } }, true).filter(k => k.who !== 'aruK');
  const els = Classroom(t, kids);
  els.push(person('aruK', [-.95, 0, 3.45], { t, h: 1.5, face: -20, seed: 2, props: () => ({ expr: 'smile', L: DAY, hx: .45, look: [.6, .2],
    arms: [{ hand: [lerp(80, 230, give), lerp(330, 280, give)], pose: 'pinch', item: <g transform="scale(1.7)"><Samsa /></g>, itemUpright: true }, { hand: [-90, 330], pose: 'pinch', item: <Samsa />, itemUpright: true }] }) }));
  return <Svg bg="#3a2418"><Scene3 cam={cam2(-.6, 1.0, 3.7, 180, lerp(520, 545, t / 1.4), { front: 1.2, cy: 950 })} els={els} /></Svg>; };
const PaperShot: React.FC<{ t: number; T: number }> = ({ t, T }) => { const kids = K(T, { aruK: { seat: [1, 1, 1] } }, false).filter(k => k.who === 'diasK' || k.who === 'aruK');
  const els = Classroom(t, kids.map(k => ({ ...k, props: (b: boolean) => k.who === 'aruK'
    ? { expr: 'grin', L: { dark: .15, rim: '#ffcf8a' }, hx: -.4, look: [-.5, .1], arms: [{ hand: [-60, 230], pose: 'pinch', item: <Paper />, itemUpright: true }, { hand: [70, 280], pose: 'relaxed' }] }
    : { expr: 'smile', L: { dark: .15, rim: '#ffcf8a' }, hx: .5, look: [.6, 0], arms: [{ hand: [-90, 290], pose: 'relaxed' }, { hand: [90 + Math.sin(t * 12) * 12, 220], pose: 'pinch', item: PEN }] } })), { sun: .5 });
  return <Svg bg="#3a2418"><Scene3 cam={cam2(0, .95, 3.9, 180, lerp(560, 580, t / 1.4), { front: 1.3, cy: 950 })} els={els} /></Svg>; };
const BagShot: React.FC<{ t: number }> = ({ t }) => { const z = lerp(15.0, 14.5, t / 1.5);
  const els: El[] = [...SchoolYard(t, { wet: 0 }),
    walker('aruK', [-.35, 0, z], t, 180, 1.4, { h: 1.5, seed: 2, L: EVE, expr: 'grin', arms: [{ hand: [-100, 560], pose: 'relaxed' }, { hand: [90, 330], pose: 'open_palm' }] }),
    walker('diasK', [.35, 0, z + .1], t, 180, 1.4, { h: 1.52, seed: 1, L: EVE, expr: 'smile', arms: [{ hand: [-110, 560], pose: 'fist', item: <BagSvg c="#2A4A7A" /> }, { hand: [110, 560], pose: 'fist', item: <BagSvg /> }] })];
  return <Svg bg="#2a3040"><Scene3 cam={cam2(0, .95, 14.4, 0, 520, { front: 1.6, cy: 1000 })} els={els} /><Leaves t={t} n={14} /></Svg>; };
export const DSchool: React.FC<ShotP> = ({ t, T }) => <AbsoluteFill>{t < 1.4 ? <SamsaShot t={t} T={T} /> : t < 2.8 ? <PaperShot t={t - 1.4} T={T} /> : <BagShot t={t - 2.8} />}
  <Title t={t} a={.1} b={4.2} top={200}>ОКТЯБРЬ → ФЕВРАЛЬ</Title></AbsoluteFill>;

// ── 12б. КБТУ, 2024–2026: «как друзья» — библиотека (она смеётся над мемом, он смотрит на неё), вечер с кофе ──
const LibShot: React.FC<{ t: number; T: number }> = ({ t, T }) => { const L = { dark: .2, rim: '#ffe2b0' };
  const els: El[] = [...Atrium(t), CafeTable(.05, 4.6, 0),
    person('aru', [-.45, 0, 4.15], { t, h: 1.64, face: 0, pose: 'sit', seed: 2, props: () => ({ expr: 'grin', L, hx: .35, look: [.3, .4], tilt: Math.sin(t * 9) * 2,
      arms: [{ hand: [-40, 260], pose: 'phone_grip', item: 'phone', wrist: -20 }, { hand: [80, 300], pose: 'open_palm' }] }) }),
    person('dias', [.5, 0, 4.15], { t, h: 1.82, face: 0, pose: 'sit', seed: 1, props: () => ({ expr: 'smile', L, hx: -.45, look: [-.6, .1],
      arms: [{ hand: [-80, 300], pose: 'relaxed' }, { hand: [70, 290], pose: 'pinch', item: <Book />, itemUpright: true }] }) })];
  return <Svg bg="#E8E0D0"><Scene3 cam={cam2(.05, 1.0, 4.15, 180, lerp(470, 495, t / 1.8), { front: 1.4, cy: 950 })} els={els} /></Svg>; };
const CoffeeShot: React.FC<{ t: number }> = ({ t }) => { const pc: CamT = cam2(0, 1.0, 14, 0, 210, { front: 6, cy: 1250 }); const z = lerp(9.4, 9.0, t / 1.8);
  const els: El[] = [walker('aru', [-.32, 0, z], t, 180, 1.3, { h: 1.66, seed: 2, L: EVE, expr: 'grin', arms: [{ hand: [-90, 560], pose: 'relaxed' }, { hand: [70, 300], pose: 'cup_grip', item: <Cup /> }] }),
    walker('dias', [.32, 0, z + .05], t, 180, 1.3, { h: 1.82, seed: 1, L: EVE, expr: 'smile', arms: [{ hand: [-70, 300], pose: 'cup_grip', item: <Cup c="#2A2A30" /> }, { hand: [100, 560], pose: 'relaxed' }] })];
  return <Svg bg="#0e1424"><g transform="translate(540,1100) scale(1.06) translate(-540,-1100)"><KbtuDusk t={t} /></g><Scene3 cam={pc} els={els} /><Leaves t={t} n={12} /></Svg>; };
export const DFriends: React.FC<ShotP> = ({ t, T }) => t < 1.9 ? <LibShot t={t} T={T} /> : <CoffeeShot t={t - 1.9} />;

// ── 12в. Ноябрь: зовёт он; первая отмена — смена в кофейне (учится платно), объяснить ей стесняется ──
const INV: Msg[] = [{ side: 'out', text: ['Аружан, в пятницу кино? 🎬'], at: .1, time: '5 нояб.', st: 'read' }, { side: 'in', text: ['Давай! 🙂'], at: .7, time: '5 нояб.' }];
const INV2: Msg[] = [...INV.map(m => ({ ...m, at: -1 })), { side: 'out', text: ['Давай в другой раз 🙏'], at: .2, time: '8 нояб.', st: 'read', hl: true }];
const INV3: Msg[] = [...INV2.map(m => ({ ...m, at: -1, hl: false })), { side: 'out', text: ['Тогда 15-го? Кафе на Арбате ☕'], at: .1, time: '12 нояб.', st: 'read' }, { side: 'in', text: ['Ок 🙂'], at: .6, time: '12 нояб.' }];
const ShiftShot: React.FC<{ t: number; T: number }> = ({ t, T }) => { const L = { dark: .35, rim: '#ffb860' };
  const els: El[] = [...CafeIn(t), CafeTable(.1, 4.4, 0),
    person('dias', [.1, 0, 4.85], { t, h: 1.82, face: 0, seed: 1, props: () => ({ expr: 'sad', L, hx: 0, look: [0, .6], talk: talking('dias', T),
      arms: [{ hand: [-60 + Math.sin(t * 8) * 60, 470], pose: 'smooth_cloth', item: <rect x={-40} y={-14} width={80} height={28} rx={6} fill="#E8E4DC" /> }, { hand: [120, 470], pose: 'open_palm' }] }) })];
  return <AbsoluteFill><Svg bg="#120c0a"><Scene3 cam={cam2(.1, 1.15, 4.85, 180, lerp(380, 400, t / 2), { front: 1.6 })} els={els} />
    <g transform="translate(830,330)"><circle r={70} fill="#F4ECD8" stroke="#3A2A22" strokeWidth={8} /><line x1={0} y1={0} x2={-26} y2={-36} stroke="#222" strokeWidth={8} strokeLinecap="round" /><line x1={0} y1={0} x2={30} y2={36} stroke="#222" strokeWidth={6} strokeLinecap="round" /></g></Svg>
    <Title t={t} a={.05} b={2.0} top={200}>8 НОЯБРЯ · СМЕНА ДО 23:00</Title></AbsoluteFill>; };
export const DInvite: React.FC<ShotP> = ({ t, T }) => t < 1.5 ? <Chat t={t} msgs={INV} clock="21:12" net={3} title="Аружан" />
  : t < 3.5 ? <ShiftShot t={t - 1.5} T={T} />
  : t < 4.6 ? <Chat t={t - 3.5} msgs={INV2} clock="21:44" net={3} title="Аружан" />
  : <Chat t={t - 4.6} msgs={INV3} clock="22:05" net={3} title="Аружан" />;

export const MAP6: Record<string, React.FC<ShotP>> = { dschool: DSchool, dfriends: DFriends, dinvite: DInvite };

// ── парта сверху (DNote): открытая тетрадь, ручка, сложенный зонт, шоколадка-«спасибо», записка с ладонь. 1 px = 1 мм, 1240×520 ──
import { Note } from './fx';
export const DeskTop: React.FC = () => <g>
  <rect width={1240} height={520} fill="#C9A77C" />{Array.from({ length: 14 }, (_, i) => <path key={i} d={`M0,${18 + i * 37} Q400,${12 + i * 37 + (i % 3) * 4} 820,${20 + i * 37} T1240,${16 + i * 37}`} stroke="#A9855A" strokeWidth={2} fill="none" opacity={.45} />)}
  <rect width={1240} height={520} fill="none" stroke="#8A6646" strokeWidth={10} />
  {/* открытая тетрадь в клетку: слева классная работа, справа уравнение */}
  <g transform="translate(60,170) rotate(-4)"><rect x={6} y={8} width={340} height={210} rx={4} fill="#00000022" />
    {[0, 170].map(x => <g key={x}><rect x={x} y={0} width={170} height={205} fill="#F7F8F4" stroke="#C8CCD0" strokeWidth={1.5} />
      {Array.from({ length: 40 }, (_, i) => <line key={'v' + i} x1={x + 5 + i * 5 * (170 / 200)} y1={0} x2={x + 5 + i * 5 * (170 / 200)} y2={205} stroke="#B8D0E8" strokeWidth={.6} opacity={i % 1 ? 0 : .8} />)}
      {Array.from({ length: 40 }, (_, i) => <line key={'h' + i} x1={x} y1={4 + i * 5.1} x2={x + 170} y2={4 + i * 5.1} stroke="#B8D0E8" strokeWidth={.6} />)}
      <line x1={x + 150} y1={0} x2={x + 150} y2={205} stroke="#E86A6A" strokeWidth={1.4} /></g>)}
    <rect x={168} y={0} width={4} height={205} fill="#D8DCE0" />
    <g fill="#1D3FA8" fontFamily="HandC, HandL" fontWeight={600}><FT mw={120} x={14} y={26} fontSize={15}>Сынып жұмысы</FT><FT mw={120} x={14} y={52} fontSize={15}>3x + 7 = 22</FT>
      <FT mw={120} x={14} y={76} fontSize={15}>3x = 15</FT><FT mw={120} x={14} y={100} fontSize={15}>x = 5</FT><FT mw={120} x={184} y={26} fontSize={15}>Үй жұмысы</FT>
      <FT mw={120} x={184} y={52} fontSize={15}>№ 214, 215</FT><path d="M184,70 l40,0 M184,90 l70,0 M184,110 l55,0" stroke="#1D3FA8" strokeWidth={2} opacity={.6} /></g></g>
  {/* ручка */}
  <g transform="translate(420,330) rotate(-28)"><rect x={0} y={-5} width={140} height={10} rx={5} fill="#1D3FA8" /><path d="M140,-5 L158,0 L140,5Z" fill="#D8D8D0" /><rect x={8} y={-7} width={30} height={14} rx={4} fill="#14287A" /></g>
  {/* сложенный зонт: купол в складках, ремешок, ручка */}
  <g transform="translate(470,150) rotate(14)"><path d="M0,-24 Q150,-30 300,-8 L318,0 L300,8 Q150,30 0,24Z" fill="#22356E" />
    {[-14, 0, 14].map(y => <path key={y} d={`M10,${y} Q150,${y * .8} 300,${y * .3}`} stroke="#14204A" strokeWidth={3} fill="none" />)}
    <path d="M20,-22 Q160,-24 296,-6" stroke="#5A6AA0" strokeWidth={2} fill="none" opacity={.6} /><rect x={150} y={-27} width={16} height={54} rx={4} fill="#14204A" /><circle cx={158} cy={0} r={5} fill="#C8C8D0" />
    <rect x={318} y={-2} width={26} height={4} fill="#9A9AA0" /><rect x={-70} y={-14} width={74} height={28} rx={12} fill="#1E1E22" /><rect x={-64} y={-8} width={60} height={4} rx={2} fill="#3A3A40" /></g>
  {/* шоколадка: обёртка + фольга с краю */}
  <g transform="translate(560,300) rotate(-8)"><rect x={6} y={8} width={170} height={80} rx={3} fill="#00000025" /><rect width={170} height={80} rx={3} fill="#6A2A2A" /><rect x={130} width={40} height={80} fill="#D8D8DC" />
    {[136, 148, 160].map(x => <line key={x} x1={x} y1={0} x2={x} y2={80} stroke="#A8A8B0" strokeWidth={1.5} />)}<rect x={12} y={22} width={110} height={36} rx={6} fill="#E8C070" />
    <FT mw={100} x={67} y={47} textAnchor="middle" fontFamily="Int" fontWeight={800} fontSize={16} fill="#5A1E1E">ШОКОЛАД</FT></g>
  {/* записка ~78 мм — с ладонь */}
  <g transform="translate(720,240) rotate(8)"><rect x={-36} y={-34} width={80} height={80} fill="#00000020" /><Note s={.65} at="center" /></g>
</g>;
