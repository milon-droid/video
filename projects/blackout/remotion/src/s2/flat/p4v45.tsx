// с.2 ч.4 v45 (2026-12-22) — раскадровка: кадры, отмеченные автором в 3D/тушевой версиях, в НАШЕМ стиле (тот же риг, та же улица W3).
// Меняются камера, расстановка и свет, рисовка прежняя. lit=0 — тот же кадр без источников света (для сравнения «было/стало»).
import React from 'react';
import { Person, Who } from '../../s1/rig';
import { lerp, clamp, hash, P, Cam, InWorld, Mountains } from '../kit';
import { W3, Q, Item, car } from './persp';
import { TruckFront } from './Shots';
import { Moon } from './moon';
import { Shot, Blur, TaxiSedan, TxBack } from './v24';
import { Rim, Glow, Night, Shade, Defs, KID } from './p4v42';

const WARM = '#ffd28a', COLD = '#a9cdf5', RED = '#ff3a26', MOON = '#9db8f0';
type FP = { lit?: number };
const T0 = 1.3, INK = '#0b0a12';
const scr = { mixBlendMode: 'screen' } as any;

// ── свет в плоской рисовке: мокрый асфальт (отражение тянется вниз и дрожит), луч, лунная дорожка
const Lights: React.FC = () => <defs>
  <filter id="wet" x="-40%" y="-5%" width="180%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".004 .045" numOctaves={1} seed={5} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={34} xChannelSelector="R" yChannelSelector="G" /><feGaussianBlur stdDeviation="9 7" /></filter>
  <Rim id="lW" dx={-9} dy={5} c={WARM} soft={2.4} /><Rim id="lWL" dx={9} dy={5} c={WARM} soft={2.4} /><Rim id="lM" dx={-6} dy={8} c="#c4d6ff" soft={2} /><Rim id="lR" dx={9} dy={4} c={RED} soft={3} /><Rim id="cM" dx={-11} dy={11} c="#c4d6ff" soft={4} /><Rim id="cR" dx={12} dy={5} c={RED} soft={5} /><Rim id="cC" dx={0} dy={-13} c="#d8ecff" soft={6} />
  <linearGradient id="stk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="1" /><stop offset=".25" stopColor="#fff" stopOpacity=".6" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient><mask id="stkM" maskContentUnits="objectBoundingBox"><rect width={1} height={1} fill="url(#stk)" /></mask></defs>;
const Streak: React.FC<{ x: number; y: number; w: number; h: number; c: string; o?: number }> = ({ x, y, w, h, c, o = .6 }) => <g style={scr} opacity={o}><g filter="url(#wet)"><rect x={x - w / 2} y={y} width={w} height={h} rx={w / 2} fill={c} mask="url(#stkM)" /></g></g>;
const Mirror: React.FC<{ y: number; o?: number; children: React.ReactNode }> = ({ y, o = .3, children }) => <g opacity={o}><g filter="url(#wet)"><g transform={`translate(0,${2 * y}) scale(1,-1)`}>{children}</g></g></g>;
const her = (c: Cam, w: Who, X: number, Z: number, o: any = {}): Item => ({ z: Z, el: <InWorld key={w} c={c} who={w} X={X} Z={Z} t={T0} dark={.55} seed={w.length} rimId="lM" {...o} /> });
const kid = (c: Cam, X: number, Z: number, o: any = {}): Item => { const [x, y, k] = P(c)(X, 0, Z); const s = k * 118 / 1130; return { z: Z, el: <g key="kid"><ellipse cx={x} cy={y} rx={150 * s} ry={22 * s} fill="#000" opacity={.5} />
  <Person who="kid" x={x} y={y - 1000 * s} s={s} t={T0} expr="shock" seed={9} L={{ dark: .2 }} rimId="lW" arms={[{ hand: [-46, 215], pose: 'fist', hint: [-.2, 1] }, { hand: [46, 225], pose: 'fist', hint: [.2, 1] }]} {...o} /></g> }; };
const Peaks: React.FC<{ y: number; s?: number }> = ({ y, s = 1.1 }) => <Mountains y={y - 190 * s} s={s * 1.05} x={-40} o={1} />;

// 1. ГОРОД: сверху, пустой проспект до гор, четверо крошечных выходят на зебру. Свет: только луна
export const F01: React.FC<FP> = ({ lit = 1 }) => { const c: Cam = { x: 60, y: -620, z: 1500, f: 1250, cx: 520, cy: 800 };
  const H: [Who, number, number, any][] = [['alish', -330, 3420, {}], ['dias', -130, 3270, {}], ['beka', 70, 3360, {}], ['alik', 260, 3230, { phone: 1 }]];
  const ex = H.map(([w, X, Z, o], i) => her(c, w, X, Z, { back: true, walk: .9, ph: i * .37, dark: lit ? .5 : .62, rimId: lit ? 'lM' : 'rkL', ...o }));
  const [mx] = P(c)(500, 0, 5000);
  return <Shot t={T0} id="b1" hh={0}><Defs /><Lights /><W3 c={c} t={T0} extra={[]} back={<Peaks y={806} />} clouds={.55} moon={[800, 480]} zebra={[3700, 4300]} />
    {!!lit && <><path d={Q(c, [[250, 0, 40000], [900, 0, 40000], [760, 0, 2000], [-60, 0, 2000]])} fill={MOON} opacity={.2} style={{ filter: 'blur(70px)', ...scr }} /><Streak x={mx + 40} y={860} w={210} h={980} c="#cfdcff" o={.34} />
      {H.map(([w, X, Z]) => <Shade key={w} c={c} L={[X + 1500, Z + 2600]} at={[X, Z]} len={420} o={.7} w={26} />)}</>}
    {ex.map(e => e.el)}
    {!!lit && <><Glow id="b1m" x={800} y={180} r={900} c={MOON} o={.3} /><Glow id="b1p" x={P(c)(290, -110, 3200)[0]} y={P(c)(290, -110, 3200)[1]} r={90} c="#e4f0ff" o={.8} /></>}
    <Night id="b1n" x={540} y={1150} r={1300} o={lit ? .55 : .3} />{!!lit && <Moon x={800} y={180} r={52} />}</Shot>; };

// 2. ТАКСИ ТОРМОЗИТ: мы за машиной, стоп-сигналы заливают край кадра красным, наши — в свете её фар
const TaxiRear: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <defs><linearGradient id="trB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9bcc6" /><stop offset=".5" stopColor="#8f939f" /><stop offset="1" stopColor="#4a4d58" /></linearGradient><linearGradient id="trG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#33415e" /><stop offset=".5" stopColor="#10141f" /><stop offset="1" stopColor="#1c2436" /></linearGradient></defs>
  <ellipse cx={0} cy={4} rx={320} ry={26} fill="#000" opacity={.75} />{[-1, 1].map(d => <rect key={d} x={d * 215 - 42} y={-90} width={84} height={96} rx={16} fill="#08080c" />)}
  <path d="M-278,-60 L-286,-250 Q-284,-292 -250,-300 L-190,-450 Q-180,-474 -150,-476 L150,-476 Q180,-474 190,-450 L250,-300 Q284,-292 286,-250 L278,-60Z" fill="url(#trB)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  <path d="M-222,-306 L-172,-436 Q-166,-452 -148,-452 L148,-452 Q166,-452 172,-436 L222,-306Z" fill="url(#trG)" stroke={INK} strokeWidth={6} /><path d="M-222,-306 L-172,-436 L-90,-452 L-150,-306Z" fill="#fff" opacity={.08} />
  {[-96, 90].map(X => <g key={X}><rect x={X - 38} y={-372} width={76} height={66} rx={18} fill="#0b0d14" /><rect x={X - 12} y={-310} width={24} height={10} fill="#0b0d14" /></g>)}
  <g transform="translate(0,-476)"><path d="M-96,0 L-84,-54 L84,-54 L96,0Z" fill="#f2c230" stroke={INK} strokeWidth={5} /><text y={-14} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#1a1406">ТАКСИ</text></g>
  <path d="M-284,-228 L284,-228" stroke="#5a5e6a" strokeWidth={4} /><path d="M-262,-292 Q0,-312 262,-292" stroke="#e8ecf6" strokeWidth={4} fill="none" opacity={.5} />
  {Array.from({ length: 22 }, (_, i) => <rect key={i} x={-220 + i * 20} y={-218 + (i % 2) * 11} width={20} height={11} fill={'#14161c'} />)}{Array.from({ length: 22 }, (_, i) => <rect key={'y' + i} x={-220 + i * 20} y={-218 + ((i + 1) % 2) * 11} width={20} height={11} fill="#e8b820" />)}
  {[-1, 1].map(d => <g key={d}><path d={`M${d * 280},-280 L${d * 184},-272 L${d * 190},-196 L${d * 282},-190Z`} fill="#7a0f0c" stroke={INK} strokeWidth={5} /><path d={`M${d * 272},-272 L${d * 196},-264 L${d * 200},-232 L${d * 274},-228Z`} fill="#ff4a34" /><path d={`M${d * 262},-262 L${d * 210},-256 L${d * 212},-246 L${d * 264},-248Z`} fill="#ffd0b8" /></g>)}
  <rect x={-74} y={-186} width={148} height={36} rx={4} fill="#e8eaee" stroke={INK} strokeWidth={4} /><text y={-159} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={24} fill="#1a1a20">718 AVT 02</text>
  <path d="M-286,-130 L286,-130 L280,-62 Q0,-48 -280,-62Z" fill="#3c3f4a" stroke={INK} strokeWidth={5} /><path d="M-280,-124 L280,-124" stroke="#8a8e9a" strokeWidth={4} opacity={.6} /><rect x={150} y={-62} width={40} height={14} rx={6} fill="#1a1a20" /></g>;
export const F02: React.FC<FP> = ({ lit = 1 }) => { const c: Cam = { x: 40, y: -165, z: 2050, f: 1650, cx: 540, cy: 760 };
  const H: [Who, number, number, any][] = [['alish', 292, 3230, { expr: 'focus' }], ['dias', 212, 3090, { expr: 'shock', arms: [{ hand: [-120, 480], pose: 'relaxed' }, { hand: [60, -20], pose: 'open_palm', view: 'palm', hint: [1, .3] }] }], ['alik', 60, 3260, { expr: 'shock', lean: -4 }], ['beka', 120, 3010, { expr: 'tense', arms: [{ hand: [-210, 150], pose: 'stop', view: 'palm', hint: [-1, .5] }, { hand: [150, 440], pose: 'open_palm', hint: [1, .3] }] }]];
  const ex = H.map(([w, X, Z, o]) => her(c, w, X, Z, { dark: lit ? .16 : .5, rimId: lit ? 'lWL' : 'rkL', look: [-.4, .1], ...o }));
  return <Shot t={T0} id="b2" hh={0}><Defs /><Lights /><g transform="rotate(-3 540 960)"><W3 c={c} t={T0} extra={[]} back={<Peaks y={766} />} clouds={.7} moon={[330, 560]} zebra={[2960, 3360]} />
    {!!lit && <><Night id="b2n" x={720} y={960} r={1050} o={.66} /><path d={Q(c, [[-160, 0, 2760], [60, 0, 2760], [620, 0, 3900], [-420, 0, 3900]])} fill="#ffe6b4" opacity={.5} style={{ filter: 'blur(22px)', ...scr }} />
      {H.map(([w, X, Z]) => <Shade key={w} c={c} L={[-60, 2500]} at={[X, Z]} len={600} o={.7} w={24} />)}</>}
    {ex.sort((a, b) => b.z - a.z).map(e => e.el)}
    {!!lit && <><Glow id="b2w" x={560} y={1010} r={560} c={WARM} o={.3} /><Mirror y={1545} o={.45}><TaxiRear x={250} y={1545} s={1.28} /></Mirror><Streak x={-30} y={1420} w={150} h={620} c={RED} o={.95} /><Streak x={545} y={1420} w={150} h={620} c={RED} o={.95} /></>}
    <TaxiRear x={250} y={1545} s={1.28} />
    {!!lit && [-55, 552].map((x, i) => <Glow key={i} id={'b2r' + i} x={x} y={1240} r={360} c={RED} o={.75} />)}</g></Shot>; };

// 3. ВОДИТЕЛЬ: стекло опущено, он высунулся по плечи, локоть на двери. Камера на месте Беки
export const F03: React.FC<FP> = ({ lit = 1 }) => { const S = 2.35, X = 190, Y = 1560; const sill = Y - 240 * S;
  const OPEN = 'M20,-334 L66,-334 L168,-322 L262,-246 L20,-242Z';
  return <Shot t={T0} id="b3" hh={0}><Defs /><Lights /><g transform="rotate(2.5 540 960)"><Blur b={5}><TxBack t={T0} cam={{ x: 60, z: 1.35, y: 60 } as any} /></Blur>
    <rect x={-100} y={1420} width={1300} height={700} fill="#14161e" /><Night id="b3n" x={620} y={820} r={1150} o={lit ? .7 : .3} />
    {!!lit && <Mirror y={Y + 6} o={.3}><TaxiSedan x={X} y={Y} s={S} t={T0} /></Mirror>}
    <TaxiSedan x={X} y={Y} s={S} t={T0} />
    <g transform={`translate(${X},${Y}) scale(${S})`}><path d={OPEN} fill="#090c14" /><path d="M34,-242 L34,-300 Q36,-316 56,-316 L74,-316 Q88,-314 88,-298 L92,-242Z" fill="#1c212e" /><g transform="translate(206,-250) rotate(-16)"><ellipse rx={13} ry={34} fill="none" stroke="#2a2f3c" strokeWidth={7} /></g>
      <path d={OPEN} fill="none" stroke="#14161c" strokeWidth={8} strokeLinejoin="round" /><path d="M24,-246 L258,-249" stroke="#8fa6c8" strokeWidth={3} opacity={.8} /></g>
    <clipPath id="b3c"><path d={`M-200,-200 L1300,-200 L1300,${sill + 6} L-200,${sill + 14}Z`} /></clipPath>
    <g clipPath="url(#b3c)"><g transform={`rotate(13 560 ${sill})`}><Person who="c4" x={600} y={sill - 300} s={1.38} t={T0} expr="annoyed" talk seed={7} look={[.7, .05]} hx={.35} L={{ dark: lit ? .2 : .5, dir: [.9, .1] }} rimId={lit ? 'cuW' : 'cuL'} bs={{ jaw: .75 }} arms={[undefined, { hand: [330, 60], pose: 'open_palm', view: 'palm', hint: [1, .8] }]} /></g></g>
    <g transform={`translate(0,${sill})`}><path d="M392,-6 Q396,-62 470,-64 L650,-40 Q676,-34 676,-8 L672,30 Q560,44 440,38 Q394,36 392,-6Z" fill={lit ? '#26362b' : '#1a251e'} stroke={INK} strokeWidth={6} /><path d="M656,-38 Q720,-46 742,-20 Q756,8 736,26 Q700,38 664,28Z" fill="#b98760" stroke={INK} strokeWidth={6} /><path d="M700,-30 L738,-18 M702,-8 L744,2 M700,12 L740,18" stroke={INK} strokeWidth={3} opacity={.6} /></g>
    {!!lit && <><Glow id="b3a" x={X + 490 * S} y={Y - 188 * S} r={760} c={WARM} o={.75} /><Glow id="b3b" x={820} y={760} r={620} c={WARM} o={.3} /><Streak x={1010} y={1500} w={260} h={460} c={WARM} o={.7} /><Glow id="b3m" x={60} y={330} r={800} c={MOON} o={.22} /></>}</g>
    <g style={{ filter: 'blur(7px) brightness(.38)' }}><Person who="beka" x={1075} y={1010} s={1.75} t={T0} backView L={{ dark: .93 }} rimId="cuL" seed={2} /></g></Shot>; };

// 4. «НЕ ОНА»: мы внутри такси, на месте пассажирки. Диас наклонился к стеклу, лицо снизу освещает телефон
export const F04: React.FC<FP> = ({ lit = 1 }) => { const W = 'M150,520 Q170,440 260,428 L840,404 Q940,404 968,490 L1040,1180 L70,1180Z';
  return <Shot t={T0} id="b4" hh={0}><Defs /><Lights /><clipPath id="b4w"><path d={W} /></clipPath><rect x={-60} y={-60} width={1200} height={2040} fill="#0b0d14" />
    <g clipPath="url(#b4w)"><Blur b={7}><g transform="translate(0,-60)"><TxBack t={T0} cam={{ x: 160, z: 1.3, y: 80 } as any} /></g></Blur><rect width={1080} height={1300} fill="#04060d" opacity={lit ? .72 : .25} />
      {!!lit && <><Glow id="b4r" x={140} y={1040} r={520} c={RED} o={.7} /><Glow id="b4m" x={930} y={440} r={560} c={MOON} o={.45} /></>}
      {/* свет телефона = тот же герой дважды: тёмный и светлый, светлый виден только в пятне от экрана (чёрные волосы остаются чёрными) */}
      <defs><radialGradient id="b4L" gradientUnits="userSpaceOnUse" cx={330} cy={800} r={560}><stop offset="0" stopColor="#fff" /><stop offset=".45" stopColor="#fff" stopOpacity=".95" /><stop offset=".8" stopColor="#fff" stopOpacity=".3" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient><mask id="b4M" maskUnits="userSpaceOnUse" x={-200} y={0} width={1500} height={1500}><rect x={-200} y={0} width={1500} height={1500} fill="url(#b4L)" /></mask></defs>
      {(lit ? [.72, .02] : [.5]).map((d, i) => <g key={i} mask={i ? 'url(#b4M)' : undefined}><g transform="rotate(-5 540 900)"><Person who="dias" x={545} y={760} s={1.5} t={T0} expr="worried" talk look={[-.1, .5]} seed={3} L={{ dark: d, dir: i ? [-.9, .3] : undefined }} rimId={i ? 'cC' : 'cuL'} arms={[{ hand: [-128, 150], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#e8f4ff', hint: [-1, .8] }, { hand: [265, 120], pose: 'open_palm', view: 'palm', hint: [1, .9] }]} /></g></g>)}
      {!!lit && <><Glow id="b4p" x={285} y={815} r={300} c="#dcecff" o={.6} /></>}
      <path d="M260,428 L470,420 L250,1180 L70,1180Z" fill="#fff" opacity={.05} /><path d="M760,407 L820,405 L690,1180 L610,1180Z" fill="#fff" opacity={.045} /><ellipse cx={560} cy={1040} rx={150} ry={70} fill="#dfe8f6" opacity={.12} style={{ filter: 'blur(20px)' }} /></g>
    <path d={W} fill="none" stroke="#05060a" strokeWidth={34} strokeLinejoin="round" /><path d={W} fill="none" stroke="#2a3040" strokeWidth={6} strokeLinejoin="round" transform="translate(0,-14)" />
    {/* потолок с ручкой, дверь изнутри: подлокотник, ручка, кнопка стекла, шов */}
    <path d="M330,300 Q540,262 750,290" stroke="#232838" strokeWidth={30} fill="none" strokeLinecap="round" /><path d="M330,294 Q540,256 750,284" stroke="#3a4258" strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M40,1200 L1060,1200 L1090,1960 L-10,1960Z" fill="#141824" /><path d="M40,1206 L1060,1206" stroke="#38415a" strokeWidth={7} /><path d="M70,1440 Q540,1400 1010,1440 L1024,1540 Q540,1500 60,1540Z" fill="#202636" stroke="#05060a" strokeWidth={6} /><path d="M76,1444 Q540,1404 1006,1444" stroke="#48526e" strokeWidth={5} fill="none" />
    <rect x={640} y={1290} width={190} height={60} rx={24} fill="#0a0c12" /><rect x={656} y={1306} width={126} height={24} rx={12} fill="#6a7284" /><rect x={250} y={1452} width={70} height={30} rx={8} fill="#0a0c12" /><path d="M120,1640 L960,1640" stroke="#0a0c12" strokeWidth={6} /><circle cx={300} cy={1780} r={92} fill="#0c0f17" stroke="#262d3e" strokeWidth={5} />
    {!!lit && <><path d="M150,1200 L800,1200 L640,1430 L260,1430Z" fill="#cfe2ff" opacity={.13} style={{ filter: 'blur(18px)' }} /><Glow id="b4d" x={300} y={1200} r={520} c="#cfe2ff" o={.2} /></>}
    <g style={{ filter: 'blur(9px) brightness(.4)' }}><Person who="taxp" x={1010} y={1190} s={1.75} t={T0} backView L={{ dark: .94 }} rimId="cM" seed={9} /></g></Shot>; };

// 5. ПРОБКА: с высоты фонаря, фары и стопы до самых гор; наши бегут по единственному свободному проходу
export const F05: React.FC<FP> = ({ lit = 1 }) => { const c: Cam = { x: 0, y: -660, z: 250, f: 1250, cx: 540, cy: 560 }; const ex: (Item | null)[] = []; const r = hash;
  [[-490, 1], [-840, 1], [-1190, 1], [490, 0], [840, 0], [1190, 0]].forEach(([X, fr], li) => { for (let j = 0; j < 44; j++) { const Z = 760 + j * 590 + r(li * 40 + j) * 170; ex.push(car(c, X + (r(j * 3 + li) - .5) * 40, Z, li * 100 + j, T0, !!fr, li === 3 && j === 3 ? { kind: 'taxi', col: '#dfe2e8' } : {})); } });
  for (let j = 0; j < 32; j++) { ex.push(car(c, -155, 7600 + j * 600, 700 + j, T0, true)); ex.push(car(c, 160, 7300 + j * 600, 800 + j, T0, false)); }
  const run = (w: Who, X: number, Z: number, ph: number, o: any = {}) => ex.push(her(c, w, X, Z, { walk: 1.7, sp: 3.1, ph, dark: lit ? .22 : .5, rimId: lit ? 'lW' : 'rkL', expr: 'worried', look: [0, .2], ...o }));
  run('alik', -30, 1330, 0, { phone: -1 }); run('beka', 110, 1640, .45, { expr: 'tense' }); run('dias', -140, 1960, .8); run('alish', 40, 2380, .2, { expr: 'focus' });
  return <Shot t={T0} id="b5" hh={0}><Defs /><Lights /><W3 c={c} t={T0} extra={[]} back={<Peaks y={566} s={1.15} />} moon={[860, 700]} clouds={.6} zebra={[80000, 80100]} />
    {!!lit && <><Night id="b5n" x={540} y={760} r={1300} o={.7} />
      <path d={Q(c, [[-1400, 0, 1200], [-330, 0, 1200], [-60, 0, 30000], [-1400, 0, 30000]])} fill="#ffe2ae" opacity={.32} style={{ filter: 'blur(60px)', ...scr }} /><path d={Q(c, [[330, 0, 1200], [1400, 0, 1200], [1400, 0, 30000], [60, 0, 30000]])} fill={RED} opacity={.36} style={{ filter: 'blur(60px)', ...scr }} />
      {[[-490, 1], [-840, 1], [490, 0], [840, 0]].flatMap(([X, f]) => [1500, 2300, 3200, 4300].map(Z => { const [x, y, k] = P(c)(X, 0, Z - 130); return <Streak key={X + '-' + Z} x={x} y={y} w={190 * k} h={300 * k} c={f ? '#ffe9c0' : RED} o={.5} />; }))}</>}
    {(ex.filter(Boolean) as Item[]).sort((a, b) => b.z - a.z).map(e => e.el)}
    {!!lit && <><Glow id="b5h" x={440} y={590} r={420} c={WARM} o={.75} /><Glow id="b5g" x={680} y={600} r={380} c={RED} o={.6} /><Glow id="b5k" x={P(c)(-60, -100, 1310)[0]} y={P(c)(-60, -100, 1310)[1]} r={200} c="#e4f0ff" o={.45} /></>}</Shot>; };

// 6. КАМАЗ ПРОТИВ СВЕТА: силуэты, тени бегут на зрителя, мокрый асфальт горит
export const F06: React.FC<FP> = ({ lit = 1 }) => { const c: Cam = { x: 10, y: -92, z: 3180, f: 1240, cx: 540, cy: 900 }; const TX = 40, TZ = 4330; const [x, y, k] = P(c)(TX, 0, TZ); const s = k * 250 / 660; const d = lit ? .95 : .5; const rim = lit ? 'rkB' : 'rkL';
  const H: [Who, number, number, any][] = [['alik', -325, 4090, { arms: [{ hand: [-190, 330], pose: 'open_palm', hint: [-1, .4] }, { hand: [150, 440], pose: 'open_palm', hint: [1, .4] }] }], ['beka', -122, 3810, { arms: [{ hand: [-118, 505], pose: 'relaxed' }, { hand: [205, 330], pose: 'open_palm', view: 'back', hint: [1, .5] }] }], ['alish', 122, 4110, { arms: [{ hand: [-112, 500], pose: 'fist' }, { hand: [112, 500], pose: 'fist' }] }], ['dias', 186, 3760, { lean: 3, arms: [{ hand: [-120, 490], pose: 'relaxed' }, { hand: [40, -10], pose: 'open_palm', view: 'back', hint: [1, -.1] }] }]];
  const K: [number, number] = [10, 3840]; const L: [number, number] = [TX, TZ - 60]; const hx = [-1, 1].map(q => x + q * 240 * s), hy = y - 160 * s;
  return <Shot t={T0} id="b6" hh={0}><Defs /><Lights /><W3 c={c} t={T0} extra={[]} clouds={.7} zebra={[3640, 4020]} />
    {!!lit && <Night id="b6n" x={x} y={hy} r={1150} o={.84} />}
    <g transform={`translate(${x},${y}) scale(${s})`}><TruckFront t={T0} /></g>
    {!!lit && <><rect x={-60} y={-60} width={1200} height={2040} fill="#02030a" opacity={.12} /><path d={Q(c, [[TX - 130, 0, TZ - 60], [TX + 130, 0, TZ - 60], [TX + 620, 0, 3230], [TX - 620, 0, 3230]])} fill="#ffd894" opacity={.4} style={{ filter: 'blur(40px)', ...scr }} />
      {hx.map((X, i) => <Streak key={i} x={X + (i ? 22 : -22)} y={y - 10} w={120} h={950} c="#fff0cc" o={.95} />)}
      {[...H.map(h => [h[1], h[2]] as [number, number]), K].map((p, i) => <Shade key={i} c={c} L={L} at={p} len={640} o={.86} w={i === 4 ? 17 : 27} />)}
      <Glow id="b6g" x={x} y={hy} r={620} c={WARM} o={.6} />{hx.map((X, i) => <g key={i}><Glow id={'b6h' + i} x={X} y={hy} r={230} c="#fff6dc" /><ellipse cx={X} cy={hy} rx={520} ry={5} fill="#fff6dc" opacity={.5} style={{ filter: 'blur(3px)' }} /></g>)}</>}
    {[...H.map(([w, X, Z, o]) => her(c, w, X, Z, { back: true, dark: d, rimId: rim, ...o })), kid(c, K[0], K[1], { backView: true, L: { dark: d }, rimId: rim })].sort((a, b) => b.z - a.z).map(e => e.el)}</Shot>; };

// 7. КАМАЗ ОДИН: камера лежит на зебре, машина нависает, кабина тёмная — кто за рулём, не видно
export const F07: React.FC<FP> = ({ lit = 1 }) => { const c: Cam = { x: -60, y: -34, z: 3350, f: 900, cx: 540, cy: 1330 }; const s = 1.22, x = 560, y = 1440; const hx = [-1, 1].map(q => x + q * 240 * s), hy = y - 160 * s;
  return <Shot t={T0} id="b7" hh={0}><Defs /><Lights /><g transform="translate(540,1100) rotate(-5) scale(1.09) translate(-540,-1100)"><W3 c={c} t={T0} extra={[]} clouds={.8} zebra={[3420, 3900]} />{!!lit && <Night id="b7n" x={x} y={hy} r={1250} o={.75} />}
    {!!lit && <Mirror y={y + 46 * s} o={.45}><g transform={`translate(${x},${y}) scale(${s})`}><TruckFront t={T0} /></g></Mirror>}
    <g transform={`translate(${x},${y}) scale(${s})`}><ellipse cx={0} cy={50} rx={400} ry={36} fill="#000" opacity={.7} /><TruckFront t={T0} />{!!lit && <><path d="M-268,-646 L-10,-646 L-10,-430 L-276,-430Z M10,-646 L268,-646 L276,-430 L10,-430Z" fill="#03040a" opacity={.86} /><path d="M-268,-646 L-170,-646 L-250,-470 L-272,-470Z M10,-646 L70,-646 L26,-560 L10,-560Z" fill="#a8c0f0" opacity={.3} /><path d="M-300,-690 L300,-690 L304,-200 L-304,-200Z" fill="#05070f" opacity={.32} /></>}</g>
    {!!lit && <>{hx.map((X, i) => <g key={i}><Streak x={X} y={y - 20} w={210} h={620} c="#ffeec4" o={.95} /><Glow id={'b7h' + i} x={X} y={hy} r={620} c={WARM} o={.95} /><Glow id={'b7c' + i} x={X} y={hy} r={230} c="#fffaf0" /><ellipse cx={X} cy={hy} rx={760} ry={7} fill="#fff6dc" opacity={.5} style={{ filter: 'blur(4px)' }} /></g>)}
      {[-1, 0, 1].map(i => <Glow key={i} id={'b7t' + (i + 1)} x={x + i * 70 * s} y={y - 700 * s} r={90} c="#ffb040" o={.9} />)}<Glow id="b7m" x={900} y={120} r={700} c={MOON} o={.3} /></>}</g></Shot>; };

// ── кабина изнутри: перчатки на зеркале, рамка стекла, торпедо
const GLV = 'M-58,-150 L56,-154 Q66,-96 78,-60 Q126,-4 112,74 Q98,150 18,158 Q-66,162 -92,92 Q-104,44 -84,-10 Q-64,-60 -58,-150Z';
const Glove: React.FC<{ x: number; y: number; s: number; r: number; flip?: number }> = ({ x, y, s, r, flip = 1 }) => <g transform={`translate(${x},${y}) rotate(${r}) scale(${s * flip},${s})`}>
  <defs><radialGradient id="glR" cx=".36" cy=".3" r=".85"><stop offset="0" stopColor="#f0483c" /><stop offset=".45" stopColor="#c81f22" /><stop offset="1" stopColor="#5e0a16" /></radialGradient></defs>
  <path d={GLV} fill="url(#glR)" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M-86,0 Q-150,-10 -150,46 Q-146,104 -92,96 Q-66,70 -78,22Z" fill="#b01a20" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M-132,28 Q-126,10 -106,10" stroke="#ff9a88" strokeWidth={7} strokeLinecap="round" fill="none" />
  <path d="M-60,-150 L58,-154 L68,-92 L-64,-86Z" fill="#ece6dc" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M-22,-146 L18,-96 M18,-148 L-20,-94 M-22,-122 L20,-124" stroke="#8a2028" strokeWidth={6} strokeLinecap="round" />
  <path d="M-60,104 Q14,72 98,86 M-30,128 Q20,108 76,120" stroke="#5e0a16" strokeWidth={6} fill="none" strokeLinecap="round" /><path d="M-48,-52 Q-66,-8 -58,40" stroke="#ffb0a0" strokeWidth={12} strokeLinecap="round" fill="none" opacity={.85} /><path d="M92,20 Q96,76 66,112" stroke={WARM} strokeWidth={7} strokeLinecap="round" fill="none" opacity={.7} /></g>;
const Gloves45: React.FC<{ x: number; y: number; s: number; top: number }> = ({ x, y, s, top }) => <g><path d={`M${x},${top} L${x - 74 * s},${y - 150 * s} M${x + 5},${top} L${x + 92 * s},${y - 120 * s}`} stroke="#e8e2d6" strokeWidth={5} /><Glove x={x + 92 * s} y={y + 34 * s} s={s} r={-9} flip={-1} /><Glove x={x - 74 * s} y={y} s={s} r={7} /></g>;
const Road45: React.FC<{ c: Cam; lit: number; id: string }> = ({ c, lit, id }) => { const G: [Who, number, number, any][] = [['alik', -330, 4180, { expr: 'shock', lean: -4, arms: [{ hand: [-205, 300], pose: 'open_palm', hint: [-1, .4] }, { hand: [150, 440], pose: 'open_palm', hint: [1, .4] }] }], ['alish', 60, 4330, { expr: 'focus' }], ['beka', -170, 4060, { expr: 'shock', arms: [{ hand: [-118, 505], pose: 'relaxed' }, { hand: [205, 330], pose: 'open_palm', view: 'back', hint: [1, .5] }] }], ['dias', 170, 4160, { expr: 'shock', arms: [{ hand: [-20, 40], pose: 'open_palm', view: 'palm', hint: [-1, .5] }, { hand: [120, 490], pose: 'relaxed' }] }]];
  const [gx, gy] = P(c)(-40, 0, 4120); return <g><W3 c={c} t={T0} extra={[]} back={<Peaks y={(c.cy ?? 900) + 6} />} clouds={.7} zebra={[3960, 4400]} />{!!lit && <><Night id={id + 'n'} x={gx} y={gy - 90} r={760} o={.9} /><path d={Q(c, [[-260, 0, c.z + 350], [200, 0, c.z + 350], [900, 0, 5200], [-960, 0, 5200]])} fill="#ffe2ae" opacity={.5} style={{ filter: 'blur(26px)', ...scr }} />{[...G.map(g => [g[1], g[2]] as [number, number]), [-55, 4040] as [number, number]].map((p, i) => <Shade key={i} c={c} L={[-40, c.z]} at={p} len={700} o={.7} w={22} />)}</>}
    {[...G.map(([w, X, Z, o]) => her(c, w, X, Z, { dark: lit ? .1 : .5, rimId: lit ? 'lW' : 'rkL', look: [0, -.1], ...o })), kid(c, -55, 4040)].sort((a, b) => b.z - a.z).map(e => e.el)}</g>; };
const Wipers: React.FC<{ y: number }> = ({ y }) => <path d={`M190,${y} L560,${y - 74} M690,${y} L1010,${y - 70}`} stroke="#07080c" strokeWidth={13} strokeLinecap="round" />;

// 8. ПЕРЧАТКИ: крупно, качаются на зеркале; за ними люди в свете фар
export const F08: React.FC<FP> = ({ lit = 1 }) => <Shot t={T0} id="b8" hh={0}><Defs /><Lights /><g transform="rotate(4 540 960)"><Blur b={2}><Road45 c={{ x: -60, y: -235, z: 2750, f: 2150, cx: 690, cy: 800 }} lit={lit} id="b8" /></Blur>
  <path d="M-100,-100 L1200,-100 L1200,170 Q540,120 -100,170Z" fill="#0b0c12" /><path d="M-100,170 Q540,120 1200,170" stroke="#2c3140" strokeWidth={8} fill="none" /><path d="M-100,1560 Q540,1500 1200,1560 L1200,2100 L-100,2100Z" fill="#0d0e14" /><path d="M-100,1560 Q540,1500 1200,1560" stroke={lit ? '#7a5a34' : '#2c3140'} strokeWidth={8} fill="none" /><Wipers y={1540} />
  <path d="M540,130 L540,230" stroke="#0a0b10" strokeWidth={30} /><rect x={300} y={215} width={480} height={150} rx={40} fill="#0f1118" stroke={INK} strokeWidth={8} /><rect x={322} y={236} width={436} height={108} rx={28} fill="#26304a" /><path d="M350,330 L470,240 L560,240 L430,340Z" fill="#8aa4d8" opacity={.25} />
  <Gloves45 x={345} y={600} s={1.02} top={352} />{!!lit && <><Glow id="b8d" x={540} y={1700} r={760} c="#ff8a30" o={.34} /><Glow id="b8g" x={600} y={1080} r={520} c={WARM} o={.22} /></>}</g></Shot>;

// 9. ИЗ-ЗА СПИНЫ ВОДИТЕЛЯ: спина, руль, и прямо по ходу люди
export const F09: React.FC<FP> = ({ lit = 1 }) => { const W = 'M-60,470 Q540,400 1140,470 L1140,1150 Q540,1100 -60,1150Z';
  return <Shot t={T0} id="b9" hh={0}><Defs /><Lights /><rect x={-60} y={-60} width={1200} height={2040} fill="#0a0a10" /><clipPath id="b9w"><path d={W} /></clipPath>
    <g clipPath="url(#b9w)"><Road45 c={{ x: -50, y: -235, z: 2600, f: 1750, cx: 780, cy: 660 }} lit={lit} id="b9" /><path d="M180,430 L420,415 L120,1150 L-60,1150Z" fill="#fff" opacity={.045} /><Wipers y={1130} /></g>
    <path d={W} fill="none" stroke="#040509" strokeWidth={26} /><path d="M520,420 L520,1120" stroke="#07080c" strokeWidth={26} />
    {/* крыша с обивкой, полка, торпедо с приборами */}<path d="M-60,-60 L1140,-60 L1140,440 Q540,370 -60,440Z" fill="#17131a" />{[90, 200, 310].map((y, i) => <path key={i} d={`M-60,${y + 30} Q540,${y - 20} 1140,${y + 30}`} stroke="#251e26" strokeWidth={6} fill="none" />)}
    <path d="M-60,1160 Q540,1108 1140,1160 L1140,1980 L-60,1980Z" fill="#15141b" /><path d="M-60,1164 Q540,1112 1140,1164" stroke={lit ? '#8a6238' : '#2c3140'} strokeWidth={7} fill="none" /><path d="M610,1250 L1040,1270 L1050,1420 L600,1400Z" fill="#0c0c12" stroke="#28262f" strokeWidth={5} />{[0, 1, 2].map(i => <g key={i}><circle cx={690 + i * 120} cy={1335 + i * 5} r={44} fill="#07070b" stroke="#3a3844" strokeWidth={5} /><path d={`M${690 + i * 120},${1335 + i * 5} l${18 - i * 16},-28`} stroke="#ff8a30" strokeWidth={5} strokeLinecap="round" />{!!lit && <Glow id={'b9i' + i} x={690 + i * 120} y={1335 + i * 5} r={110} c="#ff8a30" o={.5} />}</g>)}
    <path d="M800,436 L800,480" stroke="#0a0b10" strokeWidth={20} /><rect x={660} y={470} width={280} height={86} rx={24} fill="#0f1118" stroke={INK} strokeWidth={6} /><rect x={674} y={484} width={252} height={58} rx={16} fill="#26304a" /><Gloves45 x={800} y={650} s={.4} top={554} />
    {/* руль лежит почти плашмя, водитель перед нами слева */}<g transform="translate(250,1330)"><ellipse rx={330} ry={120} fill="none" stroke="#050609" strokeWidth={44} /><ellipse rx={330} ry={120} fill="none" stroke="#3a3c48" strokeWidth={6} transform="translate(0,-16)" /><path d="M0,0 L-300,-20 M0,0 L300,-20 M0,0 L0,116" stroke="#050609" strokeWidth={34} /><ellipse rx={70} ry={34} fill="#12131a" /></g>
    <Person who="drv" x={212} y={920} s={1.7} t={T0} backView seed={7} L={{ dark: lit ? .8 : .5 }} rimId={lit ? 'cuW' : 'cuL'} arms={[{ hand: [-185, 235], pose: 'fist', hint: [-1, .5] }, { hand: [150, 262], pose: 'fist', hint: [1, .5] }]} />
    <g transform="translate(-85,10)"><path d="M-60,1500 Q-40,1390 120,1380 L480,1380 Q640,1390 660,1500 L690,1980 L-60,1980Z" fill="#1d1a22" stroke={INK} strokeWidth={7} /><path d="M10,1460 Q300,1420 590,1460" stroke="#383240" strokeWidth={6} fill="none" />{[130, 300, 470].map(x => <path key={x} d={`M${x},1440 L${x + (x - 300) * .12},1960`} stroke="#120f16" strokeWidth={7} />)}</g>
    {!!lit && <Glow id="b9g" x={620} y={1000} r={560} c={WARM} o={.24} />}</Shot>; };

// 10. ГЛАЗА В ЗЕРКАЛЕ: лица целиком нет, только взгляд; под зеркалом перчатка и люди на дороге
export const F10: React.FC<FP> = ({ lit = 1 }) => { const M = 'M96,430 Q540,404 984,430 Q1010,434 1008,470 L996,800 Q992,836 960,838 Q540,856 120,838 Q88,836 84,800 L72,470 Q70,434 96,430Z';
  return <Shot t={T0} id="b10" hh={0}><Defs /><Lights /><Blur b={3.5}><Road45 c={{ x: -60, y: -235, z: 2650, f: 1900, cx: 720, cy: 990 }} lit={lit} id="b10" /></Blur>
    <path d="M-100,-100 L1200,-100 L1200,330 Q540,270 -100,330Z" fill="#0b0c12" /><path d="M-100,330 Q540,270 1200,330" stroke="#2c3140" strokeWidth={8} fill="none" /><path d="M540,280 L540,420" stroke="#07080c" strokeWidth={56} />
    <path d={M} fill="#0c0d14" stroke={INK} strokeWidth={30} strokeLinejoin="round" /><clipPath id="b10m"><path d={M} transform="translate(540,632) scale(.955,.9) translate(-540,-632)" /></clipPath>
    <g clipPath="url(#b10m)"><rect x={0} y={380} width={1080} height={500} fill="#171a26" /><rect x={90} y={400} width={230} height={460} fill="#0e1019" /><rect x={760} y={400} width={300} height={460} fill="#232c44" /><g style={{ filter: 'blur(5px)' }}><path d="M780,840 L780,520 Q900,470 1010,520 L1010,840Z" fill="#33415f" /></g>
      <Person who="drv" x={540} y={660} s={3.5} t={T0} expr="focus" seed={7} look={[.05, .35]} L={{ dark: lit ? .3 : .45, dir: lit ? [0, 1] : undefined }} rimId={lit ? 'cuWL' : 'cuL'} noBody bs={{ squint: .22 }} />
      {!!lit && <><rect x={60} y={400} width={960} height={190} fill="#03040a" opacity={.5} style={{ filter: 'blur(26px)' }} /><path d="M60,640 L1020,600 L1020,720 L60,760Z" fill={WARM} opacity={.34} style={{ filter: 'blur(24px)', ...scr }} /></>}
      <path d="M140,860 L380,400 L470,400 L230,860Z" fill="#fff" opacity={.05} /></g>
    <path d={M} fill="none" stroke="#39415a" strokeWidth={5} transform="translate(540,632) scale(.985,.97) translate(-540,-632)" />
    <Gloves45 x={215} y={1070} s={.72} top={846} /><path d="M-100,1700 Q540,1650 1200,1700 L1200,2100 L-100,2100Z" fill="#0d0e14" /><path d="M-100,1700 Q540,1650 1200,1700" stroke={lit ? '#7a5a34' : '#2c3140'} strokeWidth={8} fill="none" />{!!lit && <Glow id="b10d" x={540} y={1840} r={700} c="#ff8a30" o={.3} />}</Shot>; };
export const BOARD: Record<string, React.FC<FP>> = { F01, F02, F03, F04, F05, F06, F07, F08, F09, F10 };
