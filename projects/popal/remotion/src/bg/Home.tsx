// Квартира и кухня v3 (2026-12-01, отзыв к v14: «дом Бобика плосковат, город и небо плоские»,
// «холодильник наполни мусором, пустыми бутылками, просроченной едой, на стену что-то поставь»).
// Комната в перспективе (точка схода), окно с живым городом (City), свет: лампа, монитор, луна, LED-лента.
import React from 'react';
import { Glow } from './Bg';
import { CitySky, Skyline, winOn } from './City';
import { CatGirl } from '../chars/CatGirl';

const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const VX = 540, VY = 760; // точка схода комнаты
const BW = { l: 90, r: 990, t: 250, b: 1240 }; /* v16: задняя стена шире — комната просторнее */ // задняя стена
const ext = (x: number, y: number, k: number) => [VX + (x - VX) * k, VY + (y - VY) * k];
const poly = (p: number[][]) => 'M' + p.map(q => q.map(v => v.toFixed(1)).join(',')).join(' L') + ' Z';

// муха: летает по «восьмёрке» вокруг точки
export const Fly: React.FC<{ x: number; y: number; t: number; i: number; r?: number }> = ({ x, y, t, i, r = 60 }) => { const a = t * (5 + i) + i * 2;
  const fx = x + Math.sin(a) * r + Math.sin(a * 2.3) * r * .3, fy = y + Math.sin(a * 2) * r * .5;
  return <g transform={`translate(${fx},${fy})`}><ellipse cx={0} cy={0} rx={7} ry={5} fill="#14121c" /><ellipse cx={-4} cy={-6} rx={6} ry={3} fill="#cfe0ff" opacity={.6 * Math.abs(Math.sin(t * 90 + i))} /><ellipse cx={4} cy={-6} rx={6} ry={3} fill="#cfe0ff" opacity={.6 * Math.abs(Math.cos(t * 90 + i))} /></g>; };
// вонь: волнистые линии
const Stink: React.FC<{ x: number; y: number; t: number; c?: string }> = ({ x, y, t, c = '#9adf5a' }) => (<g>{[0, 1, 2].map(i => { const k = (t * .6 + i / 3) % 1;
  return <path key={i} d={`M${x + (i - 1) * 22},${y - k * 90} q10,-14 0,-28 q-10,-14 0,-28`} stroke={c} strokeWidth={5} fill="none" opacity={.7 * Math.sin(k * Math.PI)} strokeLinecap="round" />; })}</g>);

export const Apartment3: React.FC<{ t: number }> = ({ t }) => { const k0 = (BW.l - VX) / (0 - VX) > 0 ? (0 - VX) / (BW.l - VX) : 1; // множитель до левого края
  const kL = (-500 - VX) / (BW.l - VX), kR = (1580 - VX) / (BW.r - VX), kB = (2700 - VY) / (BW.b - VY); /* v16: стены и пол с запасом — комната вписана с отъездом камеры (шире, как в v14) */
  const TL = [BW.l, BW.t], TR = [BW.r, BW.t], BL = [BW.l, BW.b], BR = [BW.r, BW.b];
  const mon = .75 + .25 * Math.sin(t * 7) * Math.sin(t * 2.3);
  return (<g>
    <defs><linearGradient id="a3Back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#262044" /><stop offset="1" stopColor="#3a2c52" /></linearGradient>
      <linearGradient id="a3L" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#141028" /><stop offset="1" stopColor="#221a3a" /></linearGradient>
      <linearGradient id="a3R" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#1a1430" /><stop offset="1" stopColor="#2a2044" /></linearGradient>
      <linearGradient id="a3Fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2e2236" /><stop offset="1" stopColor="#120c1a" /></linearGradient>
      <linearGradient id="a3Beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b8d0ff" stopOpacity=".3" /><stop offset="1" stopColor="#b8d0ff" stopOpacity="0" /></linearGradient>
      <linearGradient id="a3Sofa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6a58a0" /><stop offset="1" stopColor="#3e3068" /></linearGradient>
      <linearGradient id="a3PstBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffb8d8" /><stop offset="1" stopColor="#b89aff" /></linearGradient><clipPath id="a3Win"><rect x={230} y={340} width={420} height={560} /></clipPath></defs>
    {/* потолок, стены, пол */}
    <rect x={-600} y={-700} width={2300} height={3500} fill="#0e0a18" />
    <path d={poly([TL, ext(TL[0], TL[1], kL), ext(BL[0], BL[1], kL), BL])} fill="url(#a3L)" />
    <path d={poly([TR, ext(TR[0], TR[1], kR), ext(BR[0], BR[1], kR), BR])} fill="url(#a3R)" />
    <path d={poly([BL, BR, ext(BR[0], BR[1], kB), ext(BL[0], BL[1], kB)])} fill="url(#a3Fl)" />
    <path d={poly([TL, TR, ext(TR[0], TR[1], kR), [1580, -600], [-500, -600], ext(TL[0], TL[1], kL)])} fill="#120e22" />
    <rect x={BW.l} y={BW.t} width={BW.r - BW.l} height={BW.b - BW.t} fill="url(#a3Back)" />
    {/* обои: вертикальные полосы на задней стене */}
    {Array.from({ length: 10 }, (_, i) => <rect key={i} x={BW.l + i * 78} y={BW.t} width={36} height={BW.b - BW.t} fill="#fff" opacity={.025} />)}
    {/* доски пола к точке схода */}
    {Array.from({ length: 13 }, (_, i) => { const x = BW.l + i * 65; const e = ext(x, BW.b, kB); return <path key={'fl' + i} d={`M${x},${BW.b} L${e[0]},${e[1]}`} stroke="#0c0812" strokeWidth={3} opacity={.7} />; })}
    {/* LED-лента под потолком (фиолетовая), тени в углах */}
    <path d={`M${TL[0]},${TL[1] + 6} L${TR[0]},${TR[1] + 6}`} stroke="#b46aff" strokeWidth={6} /><rect x={BW.l} y={BW.t} width={BW.r - BW.l} height={120} fill="#b46aff" opacity={.1} />
    <path d={`M${TL[0]},${TL[1]} L${ext(TL[0], TL[1], kL).join(',')}`} stroke="#b46aff" strokeWidth={5} opacity={.7} /><path d={`M${TR[0]},${TR[1]} L${ext(TR[0], TR[1], kR).join(',')}`} stroke="#b46aff" strokeWidth={5} opacity={.7} />
    {[BL, BR].map((c, i) => <path key={'ao' + i} d={`M${c[0]},${BW.t} L${c[0]},${BW.b}`} stroke="#000" strokeWidth={30} opacity={.25} />)}
    {/* окно: глубокий откос, живой город, луна, рама, подоконник, шторы */}
    <path d={poly([[210, 320], [670, 320], [650, 340], [230, 340]])} fill="#1a1430" /><path d={poly([[210, 320], [230, 340], [230, 900], [210, 920]])} fill="#2a2244" />
    <path d={poly([[670, 320], [670, 920], [650, 900], [650, 340]])} fill="#120e22" />
    <g clipPath="url(#a3Win)"><g transform="translate(230,340) scale(.39)"><CitySky t={t} h={1440} /><Skyline t={t} base={1440} scale={1.1} seed={7} /></g>
      <rect x={230} y={340} width={420} height={560} fill="#9ab8ff" opacity={.06} /><path d="M260,360 L360,360 L250,700 Z" fill="#fff" opacity={.06} /></g>
    <path d="M440,340 L440,900 M230,620 L650,620" stroke="#2a2440" strokeWidth={14} /><rect x={224} y={334} width={432} height={572} fill="none" stroke="#3a3256" strokeWidth={14} />
    <path d={poly([[196, 900], [684, 900], [710, 940], [170, 940]])} fill="#5a4a7a" /><rect x={170} y={940} width={540} height={14} fill="#2a2040" />
    <g transform="translate(250,900)"><path d="M-20,0 L20,0 L14,-40 L-14,-40 Z" fill="#c26a4a" />{[-.5, 0, .4].map((a, i) => <path key={i} d={`M0,-40 Q${a * 60},-90 ${a * 50 + 6},-120`} stroke="#4f9e64" strokeWidth={9} fill="none" strokeLinecap="round" />)}</g>
    {[[150, 250, 1], [690, 250, -1]].map(([x, y, sd]) => <path key={x} d={`M${x},${y} L${x + sd * 110},${y} Q${x + sd * (90 + Math.sin(t * .8) * 8)},600 ${x + sd * (110 + Math.sin(t * .8 + x) * 10)},980 L${x - sd * 10},980 Z`} fill="#5a3a6a" />)}
    {[[150, 1], [690, -1]].map(([x, sd]) => [0, 1, 2].map(i => <path key={x + '' + i} d={`M${x + sd * (24 + i * 30)},260 Q${x + sd * (20 + i * 28)},600 ${x + sd * (26 + i * 32)},980`} stroke="#3a2448" strokeWidth={6} fill="none" opacity={.6} />))}
    <rect x={110} y={236} width={620} height={18} rx={9} fill="#2a2036" />
    {/* лунный луч на пол (трапеция в перспективе) */}
    <path d={poly([[230, 940], [650, 940], [820, 1920], [-80, 1920]])} fill="url(#a3Beam)" />
    {/* правая стена: стол с монитором (синий свет), постер с кошкодевочкой (намёк!), полка */}
    {/* правая стена (v16: точки по перспективе стены): стол с монитором */}
    {(() => { const rw = (k: number, y: number) => [VX + (BW.r - VX) * k, VY + (y - VY) * k]; return (<g>
      <path d={poly([rw(1.02, 880), rw(1.7, 880), rw(1.7, 905), rw(1.02, 905)])} fill="#3a2e50" />
      <path d={poly([rw(1.08, 640), rw(1.4, 640), rw(1.4, 860), rw(1.08, 860)])} fill="#0a0e1a" stroke="#222" strokeWidth={4} />
      <path d={poly([rw(1.1, 652), rw(1.38, 652), rw(1.38, 848), rw(1.1, 848)])} fill="#2a6aff" opacity={mon} />
      {Array.from({ length: 6 }, (_, i) => { const y = 672 + i * 24; return <path key={'cd' + i} d={'M' + rw(1.13, y).join(',') + ' L' + rw(1.15 + hash(i) * .18, y).join(',')} stroke="#9ee8ff" strokeWidth={4} opacity={.7} />; })}</g>); })()}
    <Glow x={1000} y={780} r={360} c="#4a8aff" o={.45 * mon} id="a3Mon" />
    {/* v16: постер с кошкодевочкой — на задней стене, ровно по горизонту, рамка с паспарту и бликом стекла («фото котика неочень, по горизонту неправильно») */}
    <g><rect x={712} y={524} width={196} height={262} rx={6} fill="#000" opacity={.35} transform="translate(8,10)" /><rect x={712} y={524} width={196} height={262} rx={6} fill="#2a1a14" /><rect x={718} y={530} width={184} height={250} rx={4} fill="#5a3a26" />
      <rect x={730} y={542} width={160} height={226} fill="#f4ece0" /><clipPath id="a3Pst"><rect x={740} y={552} width={140} height={206} /></clipPath>
      <g clipPath="url(#a3Pst)"><rect x={740} y={552} width={140} height={206} fill="url(#a3PstBg)" />
        {Array.from({ length: 7 }, (_, i) => <path key={i} transform={`translate(${750 + hash(i + 40) * 120},${566 + hash(i + 50) * 170}) scale(${.5 + hash(i) * .5})`} d="M0,4 C-8,-6 -16,4 0,14 C16,4 8,-6 0,4 Z" fill="#fff" opacity={.55} />)}
        <CatGirl x={810} y={812} s={.82} t={t * .3} hair="#ff9ac8" dress="#3a2a5a" eyes="#7dffb0" />
        <text x={810} y={750} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={24} fill="#fff" stroke="#c23a7a" strokeWidth={6} paintOrder="stroke">NYA~</text></g>
      <path d="M740,552 L800,552 L740,660 Z" fill="#fff" opacity={.18} /><path d="M830,552 L850,552 L740,752 L740,716 Z" fill="#fff" opacity={.1} />
      <circle cx={810} cy={516} r={5} fill="#8a8a9a" /><path d="M714,528 L810,516 L906,528" stroke="#2a2440" strokeWidth={2} fill="none" /></g>
    {/* левая стена: полка с фигурками и гантелей-пылесборником, гирлянда */}
    <path d={poly([[20, 760], [BW.l - 10, 790], [BW.l - 10, 806], [20, 780]])} fill="#4a3a5a" />
    {[[40, 760, '#ffd23f'], [76, 768, '#7dffb0'], [110, 776, '#ff5a8a']].map(([x, y, c], i) => <rect key={i} x={x as number} y={(y as number) - 50} width={22} height={50} rx={6} fill={c as string} />)}
    {Array.from({ length: 9 }, (_, i) => { const x = 10 + i * 16, y = 300 + i * 14 + Math.sin(i) * 10; return <circle key={'gl' + i} cx={x} cy={y + 40} r={6} fill={['#ffd27a', '#ff6ad9', '#7dffb0'][i % 3]} opacity={.5 + .5 * Math.abs(Math.sin(t * 2 + i))} />; })}
    {/* часы над диваном (3 часа ночи) */}
    <g transform="translate(810,410) scale(.85)"><circle r={60} fill="#f4efe6" stroke="#2a2440" strokeWidth={10} />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-2.5} y={-52} width={5} height={10} fill="#2a2440" transform={`rotate(${i * 30})`} />)}
      <path d="M0,0 L0,-34" stroke="#2a2a3a" strokeWidth={7} strokeLinecap="round" /><path d="M0,0 L28,0" stroke="#2a2a3a" strokeWidth={8} strokeLinecap="round" /><path d="M0,0 L0,44" stroke="#e5383b" strokeWidth={3} transform={`rotate(${t * 36})`} /><circle r={6} fill="#2a2a3a" /></g>
    {/* торшер: тёплое пятно на стене */}
    <ellipse cx={900} cy={1000} rx={180} ry={260} fill="#ffb060" opacity={.12} />
    <rect x={960} y={960} width={12} height={420} fill="#1a1a2a" /><path d="M916,960 L1016,960 L990,880 L942,880 Z" fill="#ffd27a" />
    <Glow x={966} y={990} r={480} c="#ffb060" o={.55} id="a3L" />
    {/* ковёр в перспективе */}
    <path d={poly([[180, 1640], [900, 1640], [1080, 1900], [0, 1900]])} fill="#5a2a4a" /><path d={poly([[220, 1660], [860, 1660], [1020, 1880], [60, 1880]])} fill="none" stroke="#8a4a6a" strokeWidth={8} />
    {/* диван: спинка, подлокотники, сиденье с тенью */}
    <path d="M60,1560 L60,1260 Q60,1180 150,1180 L930,1180 Q1020,1180 1020,1260 L1020,1560 Z" fill="url(#a3Sofa)" />
    <path d="M80,1262 Q80,1200 150,1200 L930,1200 Q1000,1200 1000,1262" stroke="#8a78c0" strokeWidth={10} fill="none" />
    {[300, 540, 780].map(x => <path key={x} d={`M${x},1200 L${x},1350`} stroke="#3a2c60" strokeWidth={5} opacity={.6} />)}
    <rect x={40} y={1350} width={1000} height={250} rx={40} fill="#5a4a88" /><rect x={40} y={1350} width={1000} height={44} rx={22} fill="#7a68a8" /><rect x={40} y={1560} width={1000} height={40} rx={20} fill="#2a1e48" />
    <rect x={20} y={1260} width={110} height={330} rx={40} fill="#4a3a78" /><rect x={950} y={1260} width={110} height={330} rx={40} fill="#4a3a78" />
    <path d="M540,1360 L540,1580" stroke="#3a2c60" strokeWidth={6} />
    <rect x={130} y={1290} width={170} height={110} rx={30} fill="#ff8aa6" transform="rotate(-10 210 1345)" /><path d="M150,1310 L280,1380" stroke="#ffb8c8" strokeWidth={6} transform="rotate(-10 210 1345)" />
    <rect x={0} y={1600} width={1080} height={40} fill="#000" opacity={.25} />
    {/* бардак: коробка пиццы с куском, банки, носок, геймпад, провод */}
    <g transform="translate(830,1740) rotate(-8)"><path d="M-130,-30 L130,-30 L150,30 L-150,30 Z" fill="#d8b07a" stroke="#8a6a3a" strokeWidth={4} /><path d="M-60,-20 L40,-24 L-10,18 Z" fill="#ffcf5a" /><circle cx={-10} cy={-10} r={9} fill="#e5383b" /><circle cx={14} cy={-14} r={7} fill="#e5383b" /></g>
    {[[300, 1720, 20], [360, 1760, -80], [420, 1690, 5]].map(([x, y, r], i) => <g key={i} transform={`translate(${x},${y}) rotate(${r})`}><rect x={-18} y={-50} width={36} height={60} rx={8} fill={['#4ac0ff', '#7dffb0', '#ff5a8a'][i]} /><rect x={-18} y={-30} width={36} height={14} fill="#14121c" /><rect x={-12} y={-48} width={8} height={56} fill="#fff" opacity={.3} /></g>)}
    <path d="M120,1820 q30,-30 70,-10 q20,20 60,10" stroke="#e8e8f0" strokeWidth={22} fill="none" strokeLinecap="round" />
    <g transform="translate(620,1830) rotate(10)"><rect x={-60} y={-22} width={120} height={44} rx={22} fill="#2a2c38" /><circle cx={-30} cy={0} r={8} fill="#7dffb0" /><circle cx={30} cy={0} r={8} fill="#ff5a8a" /></g>
    <path d="M640,1810 C700,1700 980,1760 1040,1640" stroke="#14121c" strokeWidth={6} fill="none" />
  </g>); };

// ───── Кухня v3: холодильник-помойка, стена с календарём, часами, постером, полкой; мухи ─────
export const Fridge3: React.FC<{ t: number; open: number }> = ({ t, open }) => (<g>
  <defs><linearGradient id="f3Wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#16162c" /><stop offset="1" stopColor="#2a243c" /></linearGradient>
    <linearGradient id="f3Body" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#9aa2b8" /><stop offset=".3" stopColor="#e8ecf4" /><stop offset="1" stopColor="#aab2c4" /></linearGradient>
    <linearGradient id="f3In" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f8ff" /><stop offset="1" stopColor="#c8d8e8" /></linearGradient>
    <linearGradient id="f3Cone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#d8ecff" stopOpacity=".4" /><stop offset="1" stopColor="#d8ecff" stopOpacity="0" /></linearGradient>
    <linearGradient id="f3Glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3a8a4a" stopOpacity=".85" /><stop offset=".4" stopColor="#8ad89a" stopOpacity=".7" /><stop offset="1" stopColor="#2a6a3a" stopOpacity=".9" /></linearGradient>
    <linearGradient id="f3Brown" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5a2a0a" stopOpacity=".9" /><stop offset=".4" stopColor="#b8742a" stopOpacity=".75" /><stop offset="1" stopColor="#4a2008" stopOpacity=".9" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#f3Wall)" />
  {/* плитка-фартук с затиркой и бликами */}
  {Array.from({ length: 10 }, (_, r) => Array.from({ length: 6 }, (_, c) => <g key={`${r}-${c}`}><rect x={740 + c * 70 - (r % 2) * 35} y={880 + r * 70} width={66} height={66} rx={4} fill="#2c2c48" /><rect x={744 + c * 70 - (r % 2) * 35} y={884 + r * 70} width={30} height={6} fill="#fff" opacity={.06} /></g>))}
  {/* стена: отрывной календарь «2 ДЕКАБРЯ» (v16), часы, стикер, полка со специями, гирлянда-провод */}
  <g transform="translate(770,240) rotate(3)"><rect x={6} y={8} width={210} height={270} rx={8} fill="#000" opacity={.3} /><rect x={0} y={0} width={210} height={270} rx={8} fill="#fffaf0" />{[0, 1, 2].map(i => <path key={i} d={`M4,${262 + i * 4} L206,${262 + i * 4}`} stroke="#d8d0c0" strokeWidth={2} />)}<rect x={0} y={0} width={210} height={58} rx={8} fill="#e5383b" /><rect x={0} y={40} width={210} height={18} fill="#e5383b" /><text x={105} y={42} fontSize={30} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily="Unb">ДЕКАБРЬ</text>
    <text x={105} y={200} fontSize={150} fontWeight={900} textAnchor="middle" fill="#2a1a3a" fontFamily="Unb">2</text><text x={105} y={244} fontSize={26} fontWeight={800} textAnchor="middle" fill="#e5383b" fontFamily="Rub">СРЕДА</text>
    <ellipse cx={105} cy={150} rx={78} ry={84} fill="none" stroke="#e5383b" strokeWidth={5} transform="rotate(-8 105 150)" opacity={.85} />

    <circle cx={110} cy={-6} r={8} fill="#888" /></g>
  <g transform="translate(1010,600)"><circle r={50} fill="#f4efe6" stroke="#2a2440" strokeWidth={8} /><path d="M0,0 L0,-28" stroke="#2a2a3a" strokeWidth={6} strokeLinecap="round" /><path d="M0,0 L24,6" stroke="#2a2a3a" strokeWidth={7} strokeLinecap="round" /><path d="M0,0 L0,38" stroke="#e5383b" strokeWidth={3} transform={`rotate(${t * 36})`} /></g>
  <g transform="translate(40,140) rotate(-4)"><rect x={0} y={0} width={120} height={120} fill="#ffe27a" /><rect x={0} y={0} width={120} height={18} fill="#f4c94a" /><text x={60} y={58} fontSize={20} fontWeight={800} textAnchor="middle" fill="#3a2a1a" fontFamily="Rub">ПОЗВОНИТЬ</text><text x={60} y={86} fontSize={20} fontWeight={800} textAnchor="middle" fill="#3a2a1a" fontFamily="Rub">МАМЕ</text><path d="M16,98 L104,92" stroke="#e5383b" strokeWidth={4} /></g>
  <rect x={770} y={720} width={300} height={14} rx={5} fill="#4a3a5a" />
  {[0, 1, 2, 3, 4].map(i => <g key={i} transform={`translate(${790 + i * 54},720)`}><rect x={0} y={-56} width={36} height={56} rx={6} fill={['#e5383b', '#ffd23f', '#7dffb0', '#c8a8ff', '#ff9a4a'][i]} opacity={.85} /><rect x={-2} y={-66} width={40} height={14} rx={4} fill="#3a3650" /></g>)}
  {/* столешница, микроволновка, гора посуды в раковине, переполненное ведро */}
  <rect x={730} y={1330} width={400} height={40} fill="#3a3650" /><rect x={730} y={1370} width={400} height={560} fill="#221e32" />
  <g transform="translate(930,1330)"><rect x={-90} y={-130} width={180} height={130} rx={10} fill="#d8dce8" /><rect x={-80} y={-118} width={120} height={104} rx={6} fill="#14182a" /><text x={-20} y={-56} fontSize={30} fontWeight={900} textAnchor="middle" fill="#3aff8a" fontFamily="Mont" opacity={Math.sin(t * 4) > 0 ? 1 : .3}>0:00</text></g>
  {[0, 1, 2, 3, 4, 5].map(i => <ellipse key={i} cx={790 + (i % 2) * 18} cy={1320 - i * 14} rx={60} ry={12} fill={i % 2 ? '#e8e0d8' : '#d0c8c0'} stroke="#7a7068" strokeWidth={3} />)}
  <g transform="translate(70,1700)"><path d="M-70,0 L-60,-170 L60,-170 L70,0 Z" fill="#2a2e3a" /><path d="M-80,-170 Q-40,-260 10,-220 Q60,-280 90,-180 Z" fill="#1a1a24" /><rect x={-30} y={-250} width={90} height={60} fill="#d8b07a" transform="rotate(-18 15 -220)" /><Stink x={10} y={-260} t={t} /></g>
  <rect x={0} y={1500} width={1080} height={420} fill="#1a1626" />
  {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${i * 220 - 100},1500 L${i * 260 - 300},1920`} stroke="#120e1c" strokeWidth={4} />)}
  {/* холодильник */}
  <rect x={170} y={260} width={560} height={1300} rx={30} fill="url(#f3Body)" stroke="#5a6070" strokeWidth={6} />
  <rect x={190} y={290} width={520} height={1240} rx={20} fill={open > 0 ? 'url(#f3In)' : '#c8ccd8'} />
  {open > 0 && <g opacity={open}>
    <path d="M700,300 L1080,120 L1080,1920 L700,1530 Z" fill="url(#f3Cone)" />
    <path d="M190,1530 L710,1530 L900,1920 L0,1920 Z" fill="#d8ecff" opacity={.12} />
    <Glow x={450} y={800} r={900} c="#e6f4ff" o={.6} id="f3G" />
    {[560, 860, 1160].map(y => <g key={y}><rect x={200} y={y} width={500} height={12} fill="#b8c8d8" /><rect x={200} y={y + 12} width={500} height={6} fill="#ffffff" opacity={.7} /></g>)}
    {Array.from({ length: 10 }, (_, i) => <path key={'fr' + i} d={`M${200 + i * 52},300 l10,24 l12,-18`} stroke="#ffffff" strokeWidth={4} fill="none" opacity={.6} />)}
    {/* полка 1: пустые бутылки (стоят и лежат), просроченный йогурт */}
    {[[240, 560, 0, 'f3Glass'], [300, 560, 0, 'f3Brown'], [360, 560, 0, 'f3Glass']].map(([x, y, r, g], i) => <g key={'b' + i} transform={`translate(${x},${y})`}><path d="M-18,0 L-18,-110 Q-18,-130 -8,-140 L-8,-180 L8,-180 L8,-140 Q18,-130 18,-110 L18,0 Z" fill={`url(#${g})`} stroke="#1a2a1a" strokeWidth={2} /><rect x={-6} y={-174} width={4} height={150} fill="#fff" opacity={.4} /></g>)}
    <g transform="translate(480,548) rotate(-90)"><path d="M-18,0 L-18,-110 Q-18,-130 -8,-140 L-8,-180 L8,-180 L8,-140 Q18,-130 18,-110 L18,0 Z" fill="url(#f3Brown)" stroke="#1a1a0a" strokeWidth={2} /></g>
    <g transform="translate(620,560)"><path d="M-34,0 L-40,-70 L40,-70 L34,0 Z" fill="#fff" stroke="#9aa" strokeWidth={3} /><rect x={-40} y={-82} width={80} height={14} rx={4} fill="#c8d8ff" /><path d="M-40,-78 q20,-26 40,-6 q20,-20 40,0" fill="#fff" stroke="#9aa" strokeWidth={2} />
      <rect x={-34} y={-52} width={68} height={28} rx={4} fill="#ffd23f" /><text x={0} y={-32} fontSize={16} fontWeight={900} textAnchor="middle" fill="#e5383b" fontFamily="Mont">ДО 2019!</text><Stink x={0} y={-90} t={t + .4} /></g>
    {/* полка 2: заплесневелый сыр, почерневший банан, пустая коробка лапши с палочками */}
    <g transform="translate(290,860)"><path d="M-70,0 L70,0 L70,-60 L-70,-20 Z" fill="#f2d24a" stroke="#b8a020" strokeWidth={3} />{[[-40, -14], [10, -30], [40, -44], [-10, -8], [52, -20]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7 + (i % 3) * 3} fill="#6aa83a" opacity={.85} />)}<Stink x={0} y={-70} t={t + .8} /></g>
    <g transform="translate(450,850) rotate(-14)"><path d="M-80,-10 Q0,-60 80,-10 Q0,-30 -80,-10 Z" fill="#3a2a10" /><path d="M-60,-20 Q0,-44 50,-22" stroke="#6a5a1a" strokeWidth={6} fill="none" /></g>
    <g transform="translate(610,860)"><path d="M-46,0 L-58,-90 L58,-90 L46,0 Z" fill="#fffaf0" stroke="#c8b8a0" strokeWidth={3} /><path d="M-30,-60 Q0,-80 30,-60" stroke="#e5383b" strokeWidth={8} fill="none" /><path d="M10,-90 L40,-170 M24,-90 L60,-164" stroke="#d8a86a" strokeWidth={7} strokeLinecap="round" /></g>
    {/* полка 3: банка с одним огурцом, пустой кетчуп, лоток с одним треснутым яйцом */}
    <g transform="translate(270,1160)"><rect x={-44} y={-120} width={88} height={120} rx={14} fill="#bfe6c8" opacity={.55} stroke="#8ab8a0" strokeWidth={3} /><rect x={-48} y={-136} width={96} height={20} rx={5} fill="#c8a030" /><path d="M-10,-10 Q-20,-60 0,-100 Q14,-60 8,-10 Z" fill="#4a7a2a" /></g>
    <g transform="translate(420,1160) rotate(8)"><path d="M-22,0 L-26,-110 Q0,-124 26,-110 L22,0 Z" fill="#e5383b" opacity={.5} stroke="#a02020" strokeWidth={3} /><rect x={-10} y={-136} width={20} height={26} fill="#ffd23f" /><rect x={-22} y={-20} width={44} height={20} fill="#a02020" opacity={.8} /></g>
    <g transform="translate(590,1160)"><rect x={-90} y={-30} width={180} height={30} rx={6} fill="#c8b090" />{[0, 1, 2, 3, 4, 5].map(i => <ellipse key={i} cx={-75 + i * 30} cy={-30} rx={12} ry={8} fill="#8a7050" />)}<ellipse cx={45} cy={-46} rx={16} ry={20} fill="#fff6e8" /><path d="M34,-48 l6,6 l6,-8 l6,6" stroke="#8a7050" strokeWidth={3} fill="none" /></g>
    {/* дно: сиротливый лимон и записка */}
    <g transform="translate(330,1400)"><ellipse cx={0} cy={0} rx={40} ry={30} fill="#c8b440" stroke="#8a7a20" strokeWidth={3} /><path d="M-20,-10 q10,8 24,2" stroke="#8a7a20" strokeWidth={3} fill="none" /></g>
    <g transform="translate(560,1420) rotate(-6)"><rect x={-70} y={-40} width={140} height={80} fill="#fff6a0" /><text x={0} y={-4} fontSize={20} fontWeight={900} textAnchor="middle" fill="#2a2a3a" fontFamily="Mont">КУПИТЬ</text><text x={0} y={22} fontSize={20} fontWeight={900} textAnchor="middle" fill="#e5383b" fontFamily="Mont">КОЛУ!!!</text></g>
    {[0, 1, 2].map(i => <Fly key={i} x={[320, 600, 300][i]} y={[760, 470, 1060][i]} t={t} i={i} r={50 + i * 20} />)}
  </g>}
  {/* дверца с магнитами и записками */}
  <g transform={`translate(730,290) scale(${1 - open * .82},1)`}><rect x={-540} y={0} width={540} height={1240} rx={20} fill="url(#f3Body)" stroke="#5a6070" strokeWidth={5} /><rect x={-60} y={300} width={22} height={300} rx={11} fill="#8a90a0" />
    {[[-440, 120, '#ff5a8a'], [-360, 180, '#ffd23f'], [-460, 260, '#4ac0ff']].map(([x, y, c], i) => <g key={i}><rect x={x as number} y={y as number} width={60} height={46} rx={8} fill={c as string} /><rect x={(x as number) - 40} y={(y as number) + 50} width={120} height={90} fill="#fffaf0" transform={`rotate(${(i - 1) * 4} ${x} ${y})`} /></g>)}</g>
  <Fly x={900} y={1180} t={t} i={5} r={70} />
</g>);
