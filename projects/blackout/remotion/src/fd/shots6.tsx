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
import { Scene3, CamT, cam2, person, El, rect, box, picZ } from './room3';
import { Shelves } from './decor';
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
// v7: настоящая библиотека — стеллажи, большой стол со стенкой (ноги не торчат), спинки стульев, лампа, книги стопкой
const Library = (t: number): El[] => { const E: El[] = []; const L0 = (f: any) => ({ ...f, layer: 0 });
  E.push(L0(rect('y', 0, -3.2, 3.2, 0, 7, '#6A4A30', { tex: 'wood' })), L0(rect('z', 0, -3.2, 3.2, 0, 3.4, '#E8DCC8', { tex: 'plaster' })), L0(rect('y', 3.4, -3.2, 3.2, 0, 7, '#F4EEE2')));
  E.push(picZ(.06, -3.0, 3.0, 0, 3.9, 1600, <Shelves />, 1, 0));
  // стол
  E.push(...box(-1.15, 1.15, .72, .77, 4.4, 5.0, { top: '#8A5A34', front: '#6A4224', side: '#5A3A1E' }), ...box(-1.1, 1.1, 0, .72, 4.93, 4.98, { top: '#5A3A1E', front: '#6A4224', side: '#5A3A1E' }));
  // спинки стульев за ними
  [-.45, .5].forEach(x => E.push(...box(x - .24, x + .24, .45, 1.08, 3.78, 3.84, { top: '#4A2E1A', front: '#5A3A22', side: '#4A2E1A' })));
  // книги стопкой, открытая книга, ноутбук, зелёная лампа
  E.push(...box(-1.0, -.72, .77, .83, 4.55, 4.75, { top: '#2A4A7A', front: '#22406A', side: '#1A3058' }), ...box(-.98, -.74, .83, .88, 4.56, 4.74, { top: '#8A2A2A', front: '#7A2222', side: '#6A1C1C' }), ...box(-.96, -.76, .88, .92, 4.57, 4.73, { top: '#E8E0D0', front: '#D8D0C0', side: '#C8C0B0' }));
  E.push(rect('y', .772, .1, .5, 4.5, 4.78, '#F4F0E6'), rect('y', .773, .29, .31, 4.5, 4.78, '#C8C0B0'));
  E.push(...box(.85, 1.0, .77, .79, 4.6, 4.75, { top: '#2A2A2A', front: '#222', side: '#1A1A1A' }), ...box(.91, .94, .79, 1.05, 4.66, 4.69, { top: '#B8963A', front: '#A8862A', side: '#987A22' }),
    ...box(.78, 1.08, 1.05, 1.12, 4.58, 4.76, { top: '#1E6A4A', front: '#2A7A5A', side: '#1A5A3E' }));
  E.push({ k: 'f', pts: [[.2, .78, 4.45], [1.4, .78, 4.45], [1.4, .78, 5.0], [.2, .78, 5.0]], fill: '#FFE6A0', o: .35, blur: 26, add: true, layer: 2 } as any);
  return E; };
const LibShot: React.FC<{ t: number; T: number }> = ({ t, T }) => { const L = { dark: .25, rim: '#ffe2b0' };
  const els: El[] = [...Library(t),
    person('aru', [-.45, 0, 4.1], { t, h: 1.64, face: 0, pose: 'sit', seed: 2, props: () => ({ expr: 'grin', L, hx: .35, look: [.3, .4], tilt: Math.sin(t * 9) * 2,
      arms: [{ hand: [-40, 260], pose: 'phone_grip', item: 'phone', wrist: -20 }, { hand: [80, 300], pose: 'open_palm' }] }) }),
    person('dias', [.5, 0, 4.1], { t, h: 1.82, face: 0, pose: 'sit', seed: 1, props: () => ({ expr: 'smile', L, hx: -.45, look: [-.6, .1],
      arms: [{ hand: [-80, 300], pose: 'relaxed' }, { hand: [70, 290], pose: 'pinch', item: <Book />, itemUpright: true }] }) })];
  return <AbsoluteFill><Svg bg="#3a2418"><Scene3 cam={cam2(.05, 1.05, 4.2, 180, lerp(440, 470, t / 1.9), { front: 1.6, cy: 960 })} els={els} /></Svg>
    <Title t={t} a={.05} b={1.9} top={200}>КБТУ · БИБЛИОТЕКА · 2025</Title></AbsoluteFill>; };
const CoffeeShot: React.FC<{ t: number }> = ({ t }) => { const pc: CamT = cam2(0, 1.0, 14, 0, 210, { front: 6, cy: 1250 }); const z = lerp(9.4, 9.0, t / 1.8);
  const els: El[] = [walker('aru', [-.32, 0, z], t, 180, 1.3, { h: 1.66, seed: 2, L: EVE, expr: 'grin', arms: [{ hand: [-90, 560], pose: 'relaxed' }, { hand: [70, 300], pose: 'cup_grip', item: <Cup /> }] }),
    walker('dias', [.32, 0, z + .05], t, 180, 1.3, { h: 1.82, seed: 1, L: EVE, expr: 'smile', arms: [{ hand: [-70, 300], pose: 'cup_grip', item: <Cup c="#2A2A30" /> }, { hand: [100, 560], pose: 'relaxed' }] })];
  return <Svg bg="#0e1424"><g transform="translate(540,1100) scale(1.06) translate(-540,-1100)"><KbtuDusk t={t} /></g><Scene3 cam={pc} els={els} /><Leaves t={t} n={12} /></Svg>; };
export const DFriends: React.FC<ShotP> = ({ t, T }) => t < 1.9 ? <LibShot t={t} T={T} /> : <CoffeeShot t={t - 1.9} />;

// ── 12в. Ноябрь: зовёт он; первая отмена — смена в кофейне (учится платно), объяснить ей стесняется ──
export const INV: Msg[] = [{ side: 'out', text: ['Аружан, в пятницу кино? 🎬'], at: .1, time: '5 нояб.', st: 'read' }, { side: 'in', text: ['Давай! 🙂'], at: .7, time: '5 нояб.' }];
export const INV2: Msg[] = [...INV.map(m => ({ ...m, at: -1 })), { side: 'out', text: ['Давай в другой раз 🙏'], at: .2, time: '8 нояб.', st: 'read', hl: true }];
export const INV3: Msg[] = [...INV2.map(m => ({ ...m, at: -1, hl: false })), { side: 'out', text: ['Тогда 15-го? Кафе на Арбате ☕'], at: .1, time: '12 нояб.', st: 'read' }, { side: 'in', text: ['Ок 🙂'], at: .6, time: '12 нояб.' }];
const ShiftShot: React.FC<{ t: number; T: number }> = ({ t, T }) => { const L = { dark: .35, rim: '#ffb860' };
  // v7: он за барной стойкой — стойка с панелью, кофемашина, стопка стаканов, меню мелом на стене, лампы над стойкой
  const els: El[] = [...CafeIn(t),
    ...box(-1.3, 1.3, 0, 1.0, 5.25, 5.75, { top: '#3A2A22', front: '#9A6A44', side: '#7A5236' }), ...box(-1.35, 1.35, 1.0, 1.05, 5.2, 5.8, { top: '#D8C8B0', front: '#B8A890', side: '#A89880' }),
    ...box(-1.05, -.6, 1.05, 1.5, 5.3, 5.65, { top: '#B8BCC4', front: '#8A8E98', side: '#6A6E78' }), ...box(-1.0, -.65, 1.42, 1.47, 5.26, 5.3, { top: '#2A2A30', front: '#1A1A1E', side: '#1A1A1E' }),
    ...box(-.95, -.88, 1.15, 1.25, 5.22, 5.3, { top: '#222', front: '#2A2A2A', side: '#1A1A1A' }), ...box(-.77, -.7, 1.15, 1.25, 5.22, 5.3, { top: '#222', front: '#2A2A2A', side: '#1A1A1A' }),
    ...[0, 1, 2, 3].flatMap(i => box(.75, .85, 1.05 + i * .1, 1.15 + i * .1, 5.4, 5.5, { top: '#F4F0EA', front: '#EDE8E0', side: '#DCD6CC' })),
    ...box(.2, .32, 1.05, 1.16, 5.35, 5.47, { top: '#3A2214', front: '#F4F0EA', side: '#DCD6CC' }),
    picZ(.08, -2.1, -.1, 1.5, 2.7, 1000, <g><rect width={1000} height={600} rx={12} fill="#1E2420" stroke="#6A4A30" strokeWidth={24} /><FT mw={900} x={500} y={90} textAnchor="middle" fontFamily="HandC, HandL" fontSize={70} fill="#F4F0E6">МӘЗІР · МЕНЮ</FT>
      {[['Американо', '900 ₸'], ['Капучино', '1 200 ₸'], ['Латте', '1 300 ₸'], ['Какао', '1 000 ₸'], ['Самса', '600 ₸']].map(([a, b], i) => <g key={a}><FT mw={560} x={80} y={190 + i * 80} fontFamily="HandC, HandL" fontSize={52} fill="#E8E4D8">{a}</FT><FT mw={260} x={920} y={190 + i * 80} textAnchor="end" fontFamily="HandC, HandL" fontSize={52} fill="#F4C542">{b}</FT></g>)}</g>, 1, 0),
    ...Array.from({ length: 13 }, (_, i) => rect('z', 5.752, -1.28 + i * .2, -1.27 + i * .2, .04, .98, '#6A4428')), rect('z', 5.752, -1.3, 1.3, .9, .95, '#5A3A22'),
    ...box(-.3, .05, 1.05, 1.08, 5.35, 5.6, { top: '#E8E0D0', front: '#C8C0B0', side: '#B8B0A0' }), ...box(-.28, .03, 1.08, 1.3, 5.37, 5.58, { top: '#DDEAF2', front: '#CFE0EC', side: '#B8CCD8' }),
    ...[-.22, -.12, -.02].map(x => box(x, x + .08, 1.09, 1.13, 5.42, 5.5, { top: '#D89A4A', front: '#C0843A', side: '#A86E2A' })).flat(),
    { k: 'f', pts: [[-1.3, 1.06, 5.2], [1.3, 1.06, 5.2], [1.3, 1.06, 5.8], [-1.3, 1.06, 5.8]], fill: '#FFD28A', o: .3, blur: 22, add: true, layer: 2 } as any,
    person('dias', [.1, 0, 4.85], { t, h: 1.82, face: 0, seed: 1, props: () => ({ expr: 'sad', L, hx: 0, look: [0, .6], talk: talking('dias', T),
      arms: [{ hand: [-60 + Math.sin(t * 8) * 60, 440], pose: 'smooth_cloth', item: <rect x={-40} y={-14} width={80} height={28} rx={6} fill="#E8E4DC" /> }, { hand: [120, 470], pose: 'open_palm' }] }) })];
  return <AbsoluteFill><Svg bg="#120c0a"><Scene3 cam={cam2(-.1, 1.3, 5.1, 180, lerp(450, 480, t / 2), { front: 1.9, cy: 1000 })} els={els} />
    <g transform="translate(830,330)"><circle r={70} fill="#F4ECD8" stroke="#3A2A22" strokeWidth={8} /><line x1={0} y1={0} x2={-26} y2={-36} stroke="#222" strokeWidth={8} strokeLinecap="round" /><line x1={0} y1={0} x2={30} y2={36} stroke="#222" strokeWidth={6} strokeLinecap="round" /></g></Svg>
    <Title t={t} a={.05} b={2.0} top={200}>8 НОЯБРЯ · СМЕНА ДО 23:00</Title></AbsoluteFill>; };
export const DInvite: React.FC<ShotP> = ({ t, T }) => t < 1.5 ? <Chat t={t} msgs={INV} clock="21:12" net={3} title="Аружан" />
  : t < 3.5 ? <ShiftShot t={t - 1.5} T={T} />
  : t < 4.6 ? <Chat t={t - 3.5} msgs={INV2} clock="21:44" net={3} title="Аружан" />
  : <Chat t={t - 4.6} msgs={INV3} clock="22:05" net={3} title="Аружан" />;

export const MAP6: Record<string, React.FC<ShotP>> = { dschool: DSchool, dfriends: DFriends, dinvite: DInvite };

// ── парта сверху (DNote): открытая тетрадь, ручка, сложенный зонт, шоколадка-«спасибо», записка с ладонь. 1 px = 1 мм, 1240×520 ──
import { Note } from './fx';
// v7 (2026-12-13, «плоско и нереалистично, как навоз среди роз»): у каждого предмета тень, объём (градиент), блики; свет из окна слева
export const DeskTop: React.FC = () => <g>
  <defs><filter id="dkS" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="-10" dy="9" stdDeviation="6" floodColor="#2A1608" floodOpacity=".45" /></filter>
    <filter id="dkS2" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="-4" dy="4" stdDeviation="2.5" floodColor="#2A1608" floodOpacity=".5" /></filter>
    <linearGradient id="dkL" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF4D8" stopOpacity=".38" /><stop offset=".55" stopColor="#FFF4D8" stopOpacity="0" /><stop offset="1" stopColor="#3A2210" stopOpacity=".28" /></linearGradient>
    <linearGradient id="dkP" x1="0" x2="1"><stop offset="0" stopColor="#E8EAE4" /><stop offset=".12" stopColor="#FAFBF8" /><stop offset=".88" stopColor="#FAFBF8" /><stop offset="1" stopColor="#D8DCD6" /></linearGradient>
    <linearGradient id="dkU" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A55A0" /><stop offset=".45" stopColor="#22356E" /><stop offset="1" stopColor="#101A3A" /></linearGradient>
    <linearGradient id="dkC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8A3A34" /><stop offset=".5" stopColor="#6A2A2A" /><stop offset="1" stopColor="#4A1A1A" /></linearGradient>
    <linearGradient id="dkF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F4F4F8" /><stop offset=".4" stopColor="#B8B8C0" /><stop offset=".6" stopColor="#E8E8EE" /><stop offset="1" stopColor="#9A9AA4" /></linearGradient></defs>
  {/* столешница: лак, волокна, царапины, след от циркуля, надпись карандашом */}
  <rect width={1240} height={520} fill="#C9A77C" />{Array.from({ length: 26 }, (_, i) => <path key={i} d={`M0,${10 + i * 20} Q300,${6 + i * 20 + (i % 4) * 3} 640,${12 + i * 20} T1240,${8 + i * 20 + (i % 3) * 2}`} stroke={i % 3 ? '#B48E60' : '#A07A4E'} strokeWidth={i % 3 ? 1.4 : 2.4} fill="none" opacity={.45} />)}
  {[[180, 470, 80], [990, 90, 60], [1080, 430, 40]].map(([x, y, l], i) => <path key={i} d={`M${x},${y} l${l},${-l * .15}`} stroke="#E8D4B0" strokeWidth={1.5} opacity={.7} />)}
  <circle cx={1110} cy={300} r={26} fill="none" stroke="#8A6646" strokeWidth={1.2} opacity={.5} /><FT mw={120} x={1050} y={470} fontFamily="HandC, HandL" fontSize={20} fill="#6A6A70" opacity={.45} transform="rotate(-6 1050 470)">Д + ?</FT>
  {/* пенал */}
  <g filter="url(#dkS)" transform="translate(330,36) rotate(3)"><rect width={300} height={70} rx={30} fill="#3A8A6A" /><rect y={30} width={300} height={10} fill="#2A6A4E" /><path d="M14,35 L286,35" stroke="#C8C8CC" strokeWidth={2} strokeDasharray="3 3" /><rect x={270} y={28} width={8} height={22} rx={3} fill="#D8D8DC" /><path d="M20,12 Q150,2 280,12" stroke="#7AC8A8" strokeWidth={4} fill="none" opacity={.6} /></g>
  {/* открытая тетрадь: страницы выгибаются к корешку, тень в сгибе */}
  <g filter="url(#dkS)" transform="translate(300,150) rotate(-4)">
    <path d="M0,4 Q85,-6 172,8 L172,212 Q85,200 0,210Z" fill="url(#dkP)" /><path d="M172,8 Q259,-6 344,4 L344,210 Q259,200 172,212Z" fill="url(#dkP)" />
    {Array.from({ length: 34 }, (_, i) => <g key={i} opacity={.6}><line x1={4 + i * 5} y1={6} x2={4 + i * 5} y2={206} stroke="#B8D0E8" strokeWidth={.6} /><line x1={176 + i * 5} y1={6} x2={176 + i * 5} y2={206} stroke="#B8D0E8" strokeWidth={.6} /></g>)}
    {Array.from({ length: 40 }, (_, i) => <line key={'h' + i} x1={2} y1={8 + i * 5} x2={342} y2={8 + i * 5} stroke="#B8D0E8" strokeWidth={.6} opacity={.6} />)}
    <line x1={152} y1={4} x2={152} y2={208} stroke="#E86A6A" strokeWidth={1.4} /><line x1={322} y1={4} x2={322} y2={208} stroke="#E86A6A" strokeWidth={1.4} />
    <rect x={160} y={4} width={24} height={206} fill="#000" opacity={.08} /><rect x={168} y={4} width={8} height={206} fill="#000" opacity={.1} />
    <g fill="#1D3FA8" fontFamily="HandC, HandL" fontWeight={600}><FT mw={130} x={12} y={26} fontSize={15}>12 қазан. Сынып жұмысы</FT><FT mw={120} x={14} y={52} fontSize={16}>3x + 7 = 22</FT>
      <FT mw={120} x={14} y={76} fontSize={16}>3x = 15</FT><FT mw={120} x={14} y={100} fontSize={16}>x = 5</FT><path d="M10,106 l40,0" stroke="#1D3FA8" strokeWidth={1.4} /><FT mw={130} x={14} y={130} fontSize={14}>Тексеру: 15 + 7 = 22</FT>
      <FT mw={130} x={186} y={26} fontSize={15}>Үй жұмысы</FT><FT mw={120} x={186} y={52} fontSize={15}>№ 214, 215</FT><FT mw={120} x={186} y={78} fontSize={15}>2x − 4 = 10</FT></g>
    <FT mw={40} x={126} y={200} fontFamily="HandC" fontSize={26} fill="#D8283A" transform="rotate(-10 126 200)">5</FT></g>
  {/* ручка с тенью, колпачок отдельно */}
  <g filter="url(#dkS2)" transform="translate(640,380) rotate(-22)"><rect x={0} y={-6} width={140} height={12} rx={6} fill="#1D3FA8" /><rect x={0} y={-6} width={140} height={4} rx={2} fill="#4A6AD8" opacity={.7} /><path d="M140,-6 L160,0 L140,6Z" fill="#D8D8D0" /><circle cx={160} cy={0} r={1.6} fill="#222" /></g>
  <g filter="url(#dkS2)" transform="translate(600,440) rotate(-40)"><rect width={44} height={14} rx={5} fill="#14287A" /><rect x={30} y={-4} width={4} height={22} rx={2} fill="#14287A" /></g>
  {/* сложенный зонт: купол в складках, блик, хлястик с кнопкой, ручка-крюк */}
  <g filter="url(#dkS)" transform="translate(760,130) rotate(32)">
    <path d="M0,-26 Q150,-32 300,-9 L320,0 L300,9 Q150,32 0,26Z" fill="url(#dkU)" />
    {[-16, -5, 6, 16].map((y, i) => <path key={y} d={`M6,${y} Q150,${y * .8} 300,${y * .3}`} stroke={i % 2 ? '#0E1834' : '#4A62B0'} strokeWidth={i % 2 ? 3 : 1.6} fill="none" opacity={.8} />)}
    <path d="M18,-22 Q150,-26 290,-7" stroke="#8A9AD8" strokeWidth={3} fill="none" opacity={.55} />
    <path d="M132,-28 L176,-28 L176,28 L132,28Z" fill="#14204A" /><path d="M134,-24 L174,-24" stroke="#3A4A80" strokeWidth={2} /><circle cx={164} cy={0} r={6} fill="#D8D8E0" stroke="#7A7A88" strokeWidth={1.5} />
    <rect x={320} y={-2.5} width={28} height={5} rx={2} fill="#B8B8C0" /><circle cx={350} cy={0} r={4} fill="#1E1E22" />
    <path d="M-2,-13 L-60,-13 Q-92,-13 -92,14 Q-92,34 -70,34" stroke="#1E1E22" strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d="M-4,-19 L-60,-19 Q-84,-19 -86,4" stroke="#5A5A62" strokeWidth={3} fill="none" opacity={.6} /></g>
  {/* шоколадка-«спасибо»: молочный шоколад в фиолетовой глянцевой обёртке (своя упаковка), край фольги надорван */}
  <g filter="url(#dkS)" transform="translate(700,300) rotate(-14)">
    <defs><linearGradient id="dkW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6A3AA8" /><stop offset=".5" stopColor="#4A1E86" /><stop offset="1" stopColor="#2E1060" /></linearGradient></defs>
    <rect width={180} height={84} rx={3} fill="url(#dkW)" /><path d="M140,0 L180,0 L180,84 L140,84 Q146,62 138,42 Q146,20 140,0Z" fill="url(#dkF)" />
    {[[150, 10], [164, 34], [156, 60]].map(([x, y], i) => <path key={i} d={`M${x},${y} l8,6 l-6,8`} stroke="#8A8A94" strokeWidth={1.2} fill="none" />)}
    <path d="M8,64 Q30,46 52,58 Q74,70 96,54 Q114,42 132,52 L132,84 L8,84Z" fill="#F4F0E8" opacity={.95} />{/* молочная волна */}
    <path d="M22,62 L40,46 L52,56 L66,42 L86,62Z" fill="#E8C060" opacity={.7} />{/* горы золотом */}
    <FT mw={124} x={70} y={40} textAnchor="middle" fontFamily="Int" fontWeight={900} fontSize={24} fill="#F4D27A" style={{ fontStyle: 'italic' }}>Alpen Gold</FT><FT mw={110} x={70} y={78} textAnchor="middle" fontFamily="Int" fontWeight={800} fontSize={11} fill="#4A1E86">молочный шоколад</FT>
    <path d="M4,6 L134,6" stroke="#fff" strokeWidth={4} opacity={.3} /><path d="M4,12 L60,12" stroke="#fff" strokeWidth={2} opacity={.2} /></g>
  {/* записка с ладонь: угол чуть загнут */}
  <g filter="url(#dkS2)" transform="translate(890,330) rotate(10)"><Note s={.65} at="center" /></g>
  {/* свет из окна слева-сверху */}
  <rect width={1240} height={520} fill="url(#dkL)" />
</g>;
