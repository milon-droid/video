// Сезон 2 «МиСайд» v3 (2026-12-19): комнаты Миты с глубиной и детализацией (отзыв: «детализации мало, рисовка 1-й серии лучше;
// хочется глубины и деталей до мелочей»). Перспектива: задняя стена меньше, боковые стены с окнами/дверями в перспективе,
// солнечные лучи из окна с пылинками, мягкие тени под мебелью, затемнение углов (AO), мелкий реквизит, виньетка.
import React from 'react';
import { Glow, Motes } from '../bg/Bg';
import { DFx, Mood, Garland, Poster, Stickies, Calendar, Plush, Pad, Cart, Shaft } from './Detail';

const L = (a: number, b: number, k: number) => a + (b - a) * k;
// задняя стена
const X0 = 110, X1 = 970, Y0 = 500, Y1 = 1250;
// точка на левой/правой стене: u — глубина (0 у камеры, 1 у задней стены), v — высота (0 потолок, 1 пол)
const LW = (u: number, v: number): [number, number] => { const x = L(-120, X0, u); return [x, L(L(100, Y0, u), L(2000, Y1, u), v)]; };
const RW = (u: number, v: number): [number, number] => { const x = L(1200, X1, u); return [x, L(L(100, Y0, u), L(2000, Y1, u), v)]; };
// пол: a — поперёк (0 лево, 1 право), u — глубина
const FL = (a: number, u: number): [number, number] => [L(L(-120, X0, u), L(1200, X1, u), a), L(2000, Y1, u)];
const q = (...p: [number, number][]) => 'M' + p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L') + ' Z';

const Fx: React.FC = () => (<defs>
  <filter id="r2Blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
  <filter id="r2Soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4" /></filter>
  <radialGradient id="r2Vig" cx=".5" cy=".45" r=".75"><stop offset=".6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#2a0a20" stopOpacity=".45" /></radialGradient>
  <linearGradient id="r2Beam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff6d8" stopOpacity=".55" /><stop offset="1" stopColor="#fff6d8" stopOpacity="0" /></linearGradient>
  <linearGradient id="r2AOv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5a2a3a" stopOpacity=".28" /><stop offset="1" stopColor="#5a2a3a" stopOpacity="0" /></linearGradient>
  <linearGradient id="r2AOh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a2a3a" stopOpacity="0" /><stop offset="1" stopColor="#5a2a3a" stopOpacity=".25" /></linearGradient>
  <linearGradient id="r2Wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8b47c" /><stop offset="1" stopColor="#c48450" /></linearGradient>
  <linearGradient id="r2Floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d89a62" /><stop offset="1" stopColor="#a86a3c" /></linearGradient>
  <pattern id="r2Dia" width="64" height="64" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0 L64,0 M0,0 L0,64" stroke="#fff" strokeWidth="3" opacity=".5" /><circle cx="32" cy="32" r="3.5" fill="#fff" opacity=".6" /><circle cx="0" cy="0" r="6" fill="#ff9ab8" opacity=".35" /></pattern>
  <pattern id="r2Str" width="40" height="40" patternUnits="userSpaceOnUse"><rect x="0" width="8" height="40" fill="#fff" opacity=".22" /><rect x="20" width="2" height="40" fill="#c8a080" opacity=".15" /></pattern>
  <pattern id="r2Tile" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="#fff" opacity=".0" /><path d="M0,0 L44,0 M0,0 L0,44" stroke="#c8b0a0" strokeWidth="2" opacity=".55" /></pattern>
</defs>);

// ── общая коробка комнаты: стены, потолок, пол-паркет с отражением, карниз, плинтус, AO ──
const Shell: React.FC<{ wall: [string, string]; side: [string, string]; ceil: string; pat: string; patO?: number; lamp?: boolean }> = ({ wall, side, ceil, pat, patO = 1, lamp = true }) => (<g>
  <defs><linearGradient id="r2W" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={wall[0]} /><stop offset="1" stopColor={wall[1]} /></linearGradient>
    <linearGradient id="r2SL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={side[1]} /><stop offset="1" stopColor={side[0]} /></linearGradient>
    <linearGradient id="r2SR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor={side[1]} /><stop offset="1" stopColor={side[0]} /></linearGradient></defs>
  <rect width={1080} height={1920} fill={ceil} />
  {/* потолок: лёгкий градиент к стене */}
  <path d={q([-120, 100], [1200, 100], [X1, Y0], [X0, Y0])} fill="#fff" opacity={.25} />
  {/* потолочный светильник-таблетка */}
  {lamp && <><ellipse cx={540} cy={300} rx={130} ry={26} fill="#fff" /><ellipse cx={540} cy={306} rx={118} ry={18} fill="#fffbe8" /><ellipse cx={540} cy={292} rx={130} ry={10} fill="#e8dcd0" opacity={.6} /></>}
  <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill="url(#r2W)" /><rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill={`url(#${pat})`} opacity={patO} />
  <path d={q(LW(0, 0), LW(1, 0), LW(1, 1), LW(0, 1))} fill="url(#r2SL)" /><path d={q(LW(0, 0), LW(1, 0), LW(1, 1), LW(0, 1))} fill={`url(#${pat})`} opacity={patO * .7} />
  <path d={q(RW(0, 0), RW(1, 0), RW(1, 1), RW(0, 1))} fill="url(#r2SR)" /><path d={q(RW(0, 0), RW(1, 0), RW(1, 1), RW(0, 1))} fill={`url(#${pat})`} opacity={patO * .7} />
  {/* панели-вагонка снизу стен (как в игре) */}
  <rect x={X0} y={L(Y0, Y1, .7)} width={X1 - X0} height={(Y1 - Y0) * .3} fill="#fff" opacity={.55} />
  {Array.from({ length: 16 }, (_, i) => <rect key={i} x={X0 + i * (X1 - X0) / 16} y={L(Y0, Y1, .7)} width={2} height={(Y1 - Y0) * .3} fill="#d8b8b8" opacity={.5} />)}
  <path d={q(LW(0, .7), LW(1, .7), LW(1, 1), LW(0, 1))} fill="#fff" opacity={.45} /><path d={q(RW(0, .7), RW(1, .7), RW(1, 1), RW(0, 1))} fill="#fff" opacity={.45} />
  <path d={`M${LW(0, .7).join(',')} L${LW(1, .7).join(',')} L${X1},${L(Y0, Y1, .7)} L${RW(0, .7).join(',')}`} stroke="#fff" strokeWidth={7} fill="none" />
  {/* пол: паркет в перспективу, поперечные стыки, блик */}
  <path d={q(FL(0, 0), FL(0, 1), FL(1, 1), FL(1, 0))} fill="url(#r2Floor)" />
  {Array.from({ length: 19 }, (_, i) => { const a = i / 18; return <path key={i} d={`M${FL(a, 1).join(',')} L${FL(a, 0).join(',')}`} stroke="#7a4a24" strokeWidth={2.5} opacity={.22} />; })}
  {Array.from({ length: 12 }, (_, j) => { const u = 1 - Math.pow(j / 11, 1.6); return Array.from({ length: 9 }, (_, i) => { const a0 = (i * 2 + (j % 2)) / 18, a1 = a0 + 1 / 18;
    return <path key={`${j}${i}`} d={`M${FL(a0, u).join(',')} L${FL(a1, u).join(',')}`} stroke="#7a4a24" strokeWidth={2} opacity={.2} />; }); })}
  <path d={q(FL(.3, .9), FL(.7, .9), FL(.85, 0), FL(.15, 0))} fill="#fff" opacity={.08} />
  {/* плинтус и карниз */}
  <path d={`M${LW(0, 1).join(',')} L${LW(1, 1).join(',')} L${X1},${Y1} L${RW(0, 1).join(',')}`} stroke="#fff6ec" strokeWidth={14} fill="none" />
  <path d={`M${LW(0, 0).join(',')} L${LW(1, 0).join(',')} L${X1},${Y0} L${RW(0, 0).join(',')}`} stroke="#e8c49a" strokeWidth={16} fill="none" />
  <path d={`M${LW(0, 0).join(',')} L${LW(1, 0).join(',')} L${X1},${Y0} L${RW(0, 0).join(',')}`} stroke="#fff" strokeWidth={4} fill="none" opacity={.6} transform="translate(0,8)" />
  {/* затемнение углов */}
  <rect x={X0} y={Y0} width={60} height={Y1 - Y0} fill="url(#r2AOv)" /><rect x={X1 - 60} y={Y0} width={60} height={Y1 - Y0} fill="url(#r2AOv)" transform={`rotate(180 ${X1 - 30} ${(Y0 + Y1) / 2})`} />
  <rect x={X0} y={Y1 - 70} width={X1 - X0} height={70} fill="url(#r2AOh)" />
</g>);

// ── окно на левой стене (в перспективе) со шторами в складку и солнечным лучом на пол ──
const SideWindow: React.FC<{ u0: number; u1: number; cur: [string, string]; night?: boolean; t: number }> = ({ u0, u1, cur, night, t }) => {
  const a = LW(u0, .22), b = LW(u1, .22), c = LW(u1, .62), d = LW(u0, .62); const mid = (k: number, v: number) => LW(L(u0, u1, k), L(.22, .62, v));
  return (<g>
    <defs><linearGradient id="r2Sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={night ? '#0e1640' : '#9fd8ff'} /><stop offset="1" stopColor={night ? '#2a2a6a' : '#e8f6ff'} /></linearGradient></defs>
    <path d={q(a, b, c, d)} fill="url(#r2Sky)" />
    {!night && <path d={q(mid(0, .7), mid(1, .62), mid(1, 1), mid(0, 1))} fill="#a8d890" />}
    {!night && <path d={q(mid(0, .55), mid(.35, .45), mid(.5, .7), mid(0, .8))} fill="#7ab878" />}
    {night && <circle cx={mid(.6, .3)[0]} cy={mid(.6, .3)[1]} r={14} fill="#fff6d8" />}
    <path d={q(a, b, c, d)} fill="none" stroke="#fff" strokeWidth={12} />
    <path d={`M${mid(.5, 0).join(',')} L${mid(.5, 1).join(',')} M${mid(0, .5).join(',')} L${mid(1, .5).join(',')}`} stroke="#fff" strokeWidth={8} />
    <path d={q(LW(u0 - .02, .62), LW(u1 + .02, .62), LW(u1 + .02, .645), LW(u0 - .02, .645))} fill="#fff" />{/* подоконник */}
    {/* шторы: полосы-складки */}
    {[[u0 - .07, u0 + .02], [u1 - .02, u1 + .06]].map(([s0, s1], k) => <g key={k}>{Array.from({ length: 5 }, (_, i) => { const k0 = L(s0, s1, i / 5), k1 = L(s0, s1, (i + 1) / 5), sway = Math.sin(t * .8 + i) * .004;
      return <path key={i} d={q(LW(k0, .17), LW(k1, .17), LW(k1 + sway, .7), LW(k0 + sway, .7))} fill={i % 2 ? cur[0] : cur[1]} />; })}</g>)}
    <path d={`M${LW(u0 - .09, .17).join(',')} L${LW(u1 + .08, .17).join(',')}`} stroke="#c89a6a" strokeWidth={9} strokeLinecap="round" />
    {/* луч на пол и пылинки */}
    {!night && <path d={q(mid(0, .1), mid(1, .1), [FL(.62, L(u0, u1, 1) * .7)[0], FL(.62, u1 * .7)[1]], [FL(.42, u0 * .6)[0], FL(.42, u0 * .6)[1]])} fill="url(#r2Beam)" opacity={.85} />}
    {!night && <path d={q(FL(.1, u1 * .9), FL(.32, u1 * .9), FL(.5, u0 * .5), FL(.24, u0 * .5))} fill="#fff4d0" opacity={.32} />}
    {!night && <Motes n={22} t={t} c="#fff6d8" seed={11} area={[60, 700, 500, 800]} />}
  </g>); };

// ── мелкий реквизит ──
const Plant: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (<g transform={`translate(${x},${y}) scale(${s})`}>
  <ellipse cx={0} cy={4} rx={40} ry={9} fill="#000" opacity={.15} />
  <path d="M-30,0 L30,0 L26,-56 L-26,-56 Z" fill="#f2f2f2" /><path d="M-30,-56 L30,-56 L30,-64 L-30,-64 Z" fill="#e0e0e0" /><path d="M-24,0 L-20,-56" stroke="#fff" strokeWidth={5} opacity={.7} />
  {Array.from({ length: 9 }, (_, i) => { const a = -70 + i * 17 + Math.sin(t + i) * 3, len = 70 + (i % 3) * 30;
    return <g key={i} transform={`translate(0,-60) rotate(${a})`}><path d={`M0,0 Q${-10},${-len / 2} 0,${-len}`} stroke="#3e7a44" strokeWidth={3} fill="none" />
      <ellipse cx={0} cy={-len} rx={12} ry={26} fill={i % 2 ? '#5aa860' : '#3e8a4a'} /><path d={`M0,${-len + 22} L0,${-len - 22}`} stroke="#2e6a34" strokeWidth={2} /></g>; })}
</g>);
const Books: React.FC<{ x: number; y: number; n?: number; seed?: number }> = ({ x, y, n = 8, seed = 1 }) => (<g>{Array.from({ length: n }, (_, i) => {
  const h = 46 + ((i * 37 + seed * 13) % 22), w = 12 + ((i * 7 + seed) % 8), c = ['#e46a6a', '#6aa0e4', '#f0c060', '#7ac080', '#c07ae0', '#e4906a', '#fff', '#ff9ab8'][(i + seed) % 8];
  const xx = x + Array.from({ length: i }, (_, j) => 14 + ((j * 7 + seed) % 8)).reduce((a, b) => a + b, 0);
  return <g key={i}><rect x={xx} y={y - h} width={w} height={h} fill={c} /><rect x={xx} y={y - h + 8} width={w} height={4} fill="#fff" opacity={.5} /><rect x={xx + w - 3} y={y - h} width={3} height={h} fill="#000" opacity={.12} /></g>; })}</g>);
const Frame: React.FC<{ x: number; y: number; w: number; h: number; art: string; rot?: number }> = ({ x, y, w, h, art, rot = 0 }) => (<g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}>
  <rect x={x + 4} y={y + 6} width={w} height={h} fill="#000" opacity={.12} /><rect x={x} y={y} width={w} height={h} fill="#fff" stroke="#e0b088" strokeWidth={5} />
  <rect x={x + 10} y={y + 10} width={w - 20} height={h - 20} fill={art} /><circle cx={x + w * .65} cy={y + h * .35} r={Math.min(w, h) * .12} fill="#fff" opacity={.8} />
  <path d={`M${x + 10},${y + h - 10} L${x + w * .4},${y + h * .5} L${x + w * .6},${y + h * .7} L${x + w - 10},${y + h * .45} L${x + w - 10},${y + h - 10} Z`} fill="#000" opacity={.18} /></g>);
const Clock: React.FC<{ x: number; y: number; r: number; t: number }> = ({ x, y, r, t }) => (<g transform={`translate(${x},${y})`}><circle r={r + 4} fill="#000" opacity={.12} transform="translate(3,4)" />
  <circle r={r} fill="#fff" stroke="#8ab8e0" strokeWidth={6} />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-1.5} y={-r + 6} width={3} height={7} fill="#5a6a8a" transform={`rotate(${i * 30})`} />)}
  <path d={`M0,0 L0,${-r * .55}`} stroke="#333" strokeWidth={4} strokeLinecap="round" transform="rotate(300)" /><path d={`M0,0 L0,${-r * .75}`} stroke="#333" strokeWidth={3} strokeLinecap="round" transform={`rotate(${t * 6})`} /><circle r={3} fill="#e44" /></g>);
const Outlet: React.FC<{ x: number; y: number }> = ({ x, y }) => (<g><rect x={x} y={y} width={22} height={30} rx={3} fill="#fff" stroke="#e0d0d0" strokeWidth={2} /><circle cx={x + 7} cy={y + 15} r={2} fill="#888" /><circle cx={x + 15} cy={y + 15} r={2} fill="#888" /></g>);
const Rug: React.FC<{ cx: number; cy: number; rx: number; ry: number; c: [string, string, string] }> = ({ cx, cy, rx, ry, c }) => (<g>
  <ellipse cx={cx} cy={cy + 6} rx={rx} ry={ry} fill="#000" opacity={.1} /><ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={c[0]} />
  <ellipse cx={cx} cy={cy} rx={rx * .86} ry={ry * .8} fill="none" stroke={c[1]} strokeWidth={10} /><ellipse cx={cx} cy={cy} rx={rx * .6} ry={ry * .52} fill={c[2]} />
  {Array.from({ length: 36 }, (_, i) => { const a = i / 36 * Math.PI * 2; return <path key={i} d={`M${cx + Math.cos(a) * rx},${cy + Math.sin(a) * ry} l${Math.cos(a) * 10},${Math.sin(a) * 6}`} stroke={c[0]} strokeWidth={3} />; })}</g>);
const Shadow: React.FC<{ cx: number; cy: number; rx: number; ry: number; o?: number }> = ({ cx, cy, rx, ry, o = .25 }) => <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#3a1a2a" opacity={o} filter="url(#r2Blur)" />;
const Vig: React.FC = () => <rect width={1080} height={1920} fill="url(#r2Vig)" />;

// ═════ СПАЛЬНЯ МИТЫ (v5, по 3D-уровню игры): скатный потолок из досок, 2 красные лампы-конуса и месяц, окно с прозрачными шторами,
// белая деревянная кровать с банкеткой, стол с монитором и розовым игровым креслом, белый шкаф с синей одеждой, обои в ромб с облаками ═════
export const MsPink: React.FC<{ t: number; night?: number }> = ({ t, night = 0 }) => {
  const RX = 540, RY = 330, eave = (k: number, s: number): [number, number] => s ? [L(1200, X1, k), L(100, Y0, k)] : [L(-120, X0, k), L(100, Y0, k)];
  return (<g>
  <Fx /><DFx /><Shell wall={['#ffd6e4', '#f8bcd0']} side={['#ffcadc', '#f0a8c0']} ceil="#fff0f4" pat="r2Dia" lamp={false} />
  {/* фронтон задней стены + скатный потолок из досок */}
  <path d={q([X0, Y0], [RX, RY], [X1, Y0])} fill="#ffd6e4" /><path d={q([X0, Y0], [RX, RY], [X1, Y0])} fill="url(#r2Dia)" />
  {[0, 1].map(s => <g key={s}><path d={q(eave(0, s), eave(1, s), [RX, RY], [RX, -400])} fill={s ? '#fbf3ee' : '#f2e6e0'} />
    {Array.from({ length: 13 }, (_, i) => { const k = (i + 1) / 14, [ex, ey] = eave(k, s); return <path key={i} d={`M${ex},${ey} L${RX},${L(-400, RY, k)}`} stroke="#d8c4bc" strokeWidth={2.5} opacity={.7} />; })}
    <path d={`M${eave(0, s).join(',')} L${eave(1, s).join(',')}`} stroke="#e8c49a" strokeWidth={14} /></g>)}
  <path d={`M${RX},-400 L${RX},${RY}`} stroke="#e0ccc0" strokeWidth={10} /><path d={`M${X0},${Y0} L${RX},${RY} L${X1},${Y0}`} stroke="#fff" strokeWidth={8} fill="none" />
  {/* облачка на обоях */}
  {[[230, 600], [790, 590], [180, 960], [470, 560], [660, 980]].map(([x, y], i) => <path key={i} d={`M${x - 30},${y} a16,16 0 0,1 20,-18 a20,20 0 0,1 36,0 a14,14 0 0,1 14,18 Z`} fill="#fff" opacity={.75} />)}
  {/* окно на задней стене: пересвет, прозрачные розовые шторы */}
  <g><rect x={505} y={615} width={190} height={270} fill="#fffaf0" /><Glow x={600} y={750} r={330} c="#fff4d8" o={.75 - night * .5} id="pkWin" />
    <rect x={505} y={615} width={190} height={270} fill="none" stroke="#fff" strokeWidth={14} /><path d="M600,615 L600,885 M505,750 L695,750" stroke="#fff" strokeWidth={8} />
    <rect x={492} y={885} width={216} height={12} fill="#fff" />{night > .5 && <><rect x={505} y={615} width={190} height={270} fill="#1a2050" /><circle cx={650} cy={680} r={16} fill="#fff6d8" /></>}
    {[[455, 545], [655, 745]].map(([a, b], k) => <g key={k}>{Array.from({ length: 5 }, (_, i) => { const x0 = L(a, b, i / 5), x1 = L(a, b, (i + 1) / 5), sw = Math.sin(t * .8 + i + k) * 4;
      return <path key={i} d={`M${x0},600 L${x1},600 L${x1 + sw},930 L${x0 + sw},930 Z`} fill={i % 2 ? '#ffc0d4' : '#ffd8e4'} opacity={.72} />; })}</g>)}
    <rect x={440} y={592} width={320} height={10} rx={5} fill="#e0b8c8" /></g>
  {/* две красные лампы-конуса и месяц на нитке */}
  {[[360, 250, 560], [770, 260, 610]].map(([x, y0, y1], i) => <g key={i}><path d={`M${x},${y0} L${x},${y1 - 50}`} stroke="#6a4a4a" strokeWidth={3} />
    <path d={`M${x - 46},${y1} L${x + 46},${y1} L${x + 10},${y1 - 56} L${x - 10},${y1 - 56} Z`} fill="#e8503a" /><path d={`M${x - 46},${y1} L${x + 46},${y1}`} stroke="#c83a2a" strokeWidth={5} />
    <ellipse cx={x} cy={y1 + 2} rx={30} ry={8} fill="#fff6d0" /><Glow x={x} y={y1 + 20} r={150} c="#ffd8a0" o={.45 + night * .3} id={`pkL${i}`} /></g>)}
  <path d="M600,300 L600,410" stroke="#8a7a6a" strokeWidth={2} /><path d="M588,410 a30,30 0 1,0 34,40 a24,24 0 1,1 -34,-40 Z" fill="#ffd84a" />
  {/* стол, монитор, клавиатура, полка над столом, кресло */}
  <Poster x={150} y={615} w={110} h={140} kind="cat" rot={-3} /><Stickies x={372} y={890} n={4} seed={2} />
  <rect x={145} y={860} width={260} height={12} fill="#fff" /><rect x={145} y={872} width={260} height={6} fill="#000" opacity={.08} />
  <Books x={152} y={860} n={6} seed={3} /><Plant x={360} y={858} s={.3} t={t} /><Plush x={290} y={858} s={.3} kind="bunny" c="#fff" />
  <Shadow cx={280} cy={1210} rx={170} ry={20} />
  <g><rect x={125} y={1046} width={320} height={16} rx={4} fill="#fff" /><rect x={135} y={1062} width={14} height={150} fill="#f4ece8" /><rect x={340} y={1062} width={95} height={150} fill="#ffd6e2" />
    {[0, 1, 2].map(i => <g key={i}><rect x={346} y={1070 + i * 46} width={83} height={40} rx={3} fill="#ffe4ec" /><rect x={378} y={1086 + i * 46} width={20} height={5} rx={2} fill="#e8a0b8" /></g>)}
    <rect x={262} y={1006} width={12} height={40} fill="#ddd" /><rect x={238} y={1040} width={60} height={8} rx={3} fill="#ddd" />
    <rect x={180} y={915} width={176} height={100} rx={6} fill="#2a2a34" /><rect x={186} y={921} width={164} height={88} fill="#3a3050" /><path d="M190,925 L250,925 L200,1005 L190,1005 Z" fill="#fff" opacity={.07} />
    {night > 0 && <Glow x={268} y={965} r={140} c="#8a7aff" o={night * .5} id="pkMon" />}
    <rect x={200} y={1036} width={110} height={10} rx={3} fill="#f8f4f6" /><ellipse cx={330} cy={1040} rx={9} ry={6} fill="#ffb8cc" /></g>
  <g transform="translate(300,1120)"><path d="M-60,-120 Q-62,-150 0,-152 Q62,-150 60,-120 L56,40 L-56,40 Z" fill="#ff9ab8" /><path d="M-30,-130 L30,-130 L24,30 L-24,30 Z" fill="#fff" opacity={.85} />
    <ellipse cx={0} cy={60} rx={76} ry={24} fill="#ff8aa8" /><rect x={-6} y={80} width={12} height={70} fill="#555" />{[-1, -.4, .4, 1].map((k, i) => <g key={i}><path d={`M0,150 L${k * 60},${170 + Math.abs(k) * -6}`} stroke="#555" strokeWidth={8} /><circle cx={k * 60} cy={174} r={8} fill="#333" /></g>)}
    <path d="M-76,40 L-84,0 M76,40 L84,0" stroke="#ff8aa8" strokeWidth={12} strokeLinecap="round" /></g>
  {/* кровать: белая деревянная, у окна, подушки, плед, банкетка в ногах */}
  <Shadow cx={630} cy={1300} rx={230} ry={30} />
  <g><path d="M450,1130 L450,990 Q620,940 790,990 L790,1130 Z" fill="#fff" /><path d="M470,1120 L470,1004 Q620,962 770,1004 L770,1120 Z" fill="none" stroke="#efe4e0" strokeWidth={5} />
    <path d="M450,1110 L790,1110 L840,1225 L400,1225 Z" fill="#fff" /><path d="M430,1160 L810,1160 L840,1225 L400,1225 Z" fill="#ffd0de" />
    {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={440 + i * 52} cy={1195} r={5} fill="#fff" opacity={.8} />)}
    <ellipse cx={555} cy={1118} rx={64} ry={20} fill="#fff" stroke="#f2e4e8" strokeWidth={3} /><ellipse cx={690} cy={1118} rx={64} ry={20} fill="#fff" stroke="#f2e4e8" strokeWidth={3} />
    <path d="M400,1225 L840,1225 L840,1280 L400,1280 Z" fill="#f4e8e0" /><rect x={404} y={1280} width={16} height={30} fill="#e0d0c4" /><rect x={820} y={1280} width={16} height={30} fill="#e0d0c4" />
    <rect x={470} y={1300} width={300} height={34} rx={8} fill="#f0d8b8" /><rect x={480} y={1334} width={14} height={34} fill="#c8a080" /><rect x={746} y={1334} width={14} height={34} fill="#c8a080" />
    <Plush x={760} y={1160} s={.4} kind="cat" c="#ffe0ea" rot={8} /><ellipse cx={600} cy={1140} rx={26} ry={10} fill="#ffcf4a" /></g>
  {/* белый шкаф с синей одеждой на дверце */}
  <Shadow cx={890} cy={1255} rx={100} ry={14} />
  <g><rect x={812} y={700} width={156} height={555} fill="#fbf8f6" /><rect x={804} y={690} width={172} height={16} fill="#fff" /><path d="M890,710 L890,1245" stroke="#e8dcd8" strokeWidth={4} />
    <rect x={878} y={930} width={5} height={60} rx={2} fill="#c8b8a8" /><rect x={897} y={930} width={5} height={60} rx={2} fill="#c8b8a8" /><rect x={812} y={1200} width={156} height={10} fill="#000" opacity={.05} />
    <g transform="translate(850,760)"><path d="M0,-12 q0,-10 8,-10" stroke="#aaa" strokeWidth={3} fill="none" /><path d="M-24,12 L0,-4 L24,12" stroke="#aaa" strokeWidth={3} fill="none" />
      <path d="M-26,12 L26,12 L34,170 L-34,170 Z" fill="#3a4ab8" /><path d="M-26,12 L-46,90 L-36,94 L-22,40 Z M26,12 L46,90 L36,94 L22,40 Z" fill="#3a4ab8" /><path d="M-10,12 L0,30 L10,12" fill="#fff" /><path d="M-30,150 L30,150" stroke="#fff" strokeWidth={4} opacity={.8} /></g></g>
  <Calendar x={720} y={640} s={.7} />
  {/* дверь на правой стене */}
  <path d={q(RW(.55, .32), RW(.82, .32), RW(.82, 1), RW(.55, 1))} fill="url(#r2Wood)" />
  <path d={q(RW(.58, .37), RW(.79, .37), RW(.79, .62), RW(.58, .62))} fill="#f0c090" opacity={.7} /><path d={q(RW(.58, .67), RW(.79, .67), RW(.79, .96), RW(.58, .96))} fill="#f0c090" opacity={.7} />
  <Outlet x={460} y={1150} />
  {/* круглый розовый ковёр с белым кольцом, геймпад и картриджи */}
  <Rug cx={560} cy={1560} rx={380} ry={120} c={['#ff8aa8', '#fff', '#ff8aa8']} />
  <g transform="translate(520,1360)"><ellipse cx={-16} cy={0} rx={22} ry={10} fill="#ff6a8a" /><ellipse cx={16} cy={2} rx={22} ry={10} fill="#ff6a8a" /></g>
  <Pad x={430} y={1590} s={1} rot={-14} c="#ff9ab8" cable={[460, 1170]} /><Cart x={650} y={1600} rot={22} /><Cart x={700} y={1625} rot={-12} c="#5a4a6a" /><Cart x={600} y={1650} rot={70} c="#3a4a5a" face={false} />
  <Plush x={960} y={1390} s={.62} kind="bear" c="#d8a070" rot={-4} />
  {night < .5 && <Shaft from={[[505, 640], [695, 640]]} to={[[860, 1720], [360, 1720]]} id="pkSh" />}
  {night < .5 && <Motes n={24} t={t} c="#fff6d8" seed={11} area={[380, 650, 440, 900]} />}
  <Mood id="pkM" wx={600} wy={800} />
  {night > 0 && <><rect width={1080} height={1920} fill="#1a1450" opacity={night * .6} style={{ mixBlendMode: 'multiply' }} /><Glow x={600} y={750} r={360} c="#6a7aff" o={night * .25} id="r2pN" />{[[360, 580], [770, 630]].map(([x, y], i) => <Glow key={i} x={x} y={y} r={160} c="#ffd0a0" o={night * .5} id={`r2pN${i}`} />)}</>}
  <Vig />
</g>); };

// ═════ ГОСТИНАЯ: кремовые стены в полоску, окно с салатовыми шторами, ТВ на тумбе, белый диван, вентилятор, лампа-торшер ═════
export const MsLiving: React.FC<{ t: number; night?: number }> = ({ t, night = 0 }) => (<g>
  <Fx /><Shell wall={['#fbf0dc', '#f0dcbc']} side={['#f4e2c4', '#e4c8a0']} ceil="#fbf2e4" pat="r2Str" lamp={false} />
  <SideWindow u0={.25} u1={.65} cur={['#d4e884', '#c0d870']} night={night > .5} t={t} />
  {/* потолочный вентилятор */}
  <g transform="translate(540,330)"><rect x={-5} y={-200} width={10} height={170} fill="#c89a6a" /><ellipse cx={0} cy={-20} rx={34} ry={20} fill="#f0dcc0" /><ellipse cx={0} cy={-6} rx={22} ry={10} fill="#fff8e8" />
    {[0, 1, 2, 3].map(i => <ellipse key={i} cx={0} cy={-20} rx={210} ry={16} fill="#d8b890" transform={`scale(1,.35) rotate(${i * 90 + t * 160}) translate(110,0)`} opacity={.9} />)}</g>
  {/* v5 по игре: потолок с нишей, два высоких окна с салатовыми шторами по бокам от ТВ, полка с колонками над ТВ, часы */}
  <path d="M260,190 L820,190 L760,330 L320,330 Z" fill="#fff8ec" /><path d="M260,190 L820,190 L760,330 L320,330 Z" fill="none" stroke="#e8c49a" strokeWidth={10} />
  {[[150, 330], [750, 930]].map(([a, b], k) => <g key={k}><rect x={a} y={640} width={b - a} height={370} fill="#fffaf0" /><Glow x={(a + b) / 2} y={820} r={240} c="#fff4d8" o={.6 - night * .45} id={`lvW${k}`} />
    {night > .5 && <rect x={a} y={640} width={b - a} height={370} fill="#1a2050" />}
    <rect x={a} y={640} width={b - a} height={370} fill="none" stroke="#fff" strokeWidth={12} /><path d={`M${a},825 L${b},825 M${(a + b) / 2},640 L${(a + b) / 2},1010`} stroke="#fff" strokeWidth={7} /><rect x={a - 10} y={1010} width={b - a + 20} height={12} fill="#fff" />
    {[[a - 40, a + 14], [b - 14, b + 40]].map(([c0, c1], j) => <g key={j}>{Array.from({ length: 4 }, (_, i) => <path key={i} d={`M${L(c0, c1, i / 4)},622 L${L(c0, c1, (i + 1) / 4)},622 L${L(c0, c1, (i + 1) / 4) + Math.sin(t + i) * 3},1040 L${L(c0, c1, i / 4)},1040 Z`} fill={i % 2 ? '#d4e884' : '#c0d870'} />)}</g>)}
    <rect x={a - 50} y={614} width={b - a + 100} height={9} rx={4} fill="#c89a6a" /></g>)}
  <rect x={400} y={770} width={280} height={14} fill="url(#r2Wood)" /><rect x={412} y={714} width={40} height={56} rx={5} fill="#3a3a44" /><circle cx={432} cy={734} r={9} fill="#555" /><circle cx={432} cy={756} r={5} fill="#555" />
  <rect x={628} y={714} width={40} height={56} rx={5} fill="#3a3a44" /><circle cx={648} cy={734} r={9} fill="#555" /><circle cx={648} cy={756} r={5} fill="#555" /><Books x={470} y={770} n={6} seed={4} /><Plant x={590} y={770} s={.28} t={t} />
  <Clock x={540} y={660} r={32} t={t} />
  {/* ТВ-тумба и телевизор с консолью */}
  <Shadow cx={540} cy={1185} rx={240} ry={22} />
  <g transform="translate(370,1050)"><rect x={0} y={0} width={340} height={130} rx={8} fill="url(#r2Wood)" /><rect x={10} y={14} width={150} height={100} rx={5} fill="#f0c890" /><rect x={180} y={14} width={150} height={100} rx={5} fill="#f0c890" />
    <rect x={70} y={60} width={30} height={6} rx={3} fill="#b88050" /><rect x={240} y={60} width={30} height={6} rx={3} fill="#b88050" />
    <rect x={30} y={-26} width={90} height={26} rx={6} fill="#2a2c34" /><circle cx={110} cy={-13} r={3} fill="#4af" /><rect x={240} y={-40} width={70} height={40} rx={6} fill="#e8e8f0" /><rect x={248} y={-34} width={54} height={6} rx={3} fill="#c8c8d8" /></g>
  <g transform="translate(400,840)"><rect x={0} y={0} width={280} height={180} rx={10} fill="#1e2028" /><rect x={10} y={10} width={260} height={160} fill="#2e3442" /><path d="M20,20 L110,20 L40,150 L20,150 Z" fill="#fff" opacity={.06} /><rect x={125} y={180} width={30} height={28} fill="#1e2028" /><rect x={95} y={204} width={90} height={8} rx={4} fill="#1e2028" /></g>
  {/* торшер справа */}
  <g transform="translate(900,1400)"><ellipse cx={0} cy={4} rx={50} ry={12} fill="#000" opacity={.15} /><rect x={-4} y={-520} width={8} height={520} fill="#8a7a6a" /><path d="M-70,-520 L70,-520 L44,-640 L-44,-640 Z" fill="#c8e070" /><path d="M-70,-520 L70,-520" stroke="#aac050" strokeWidth={6} /></g>
  <Glow x={900} y={880} r={260} c="#fff0c0" o={.35 + night * .5} id="r2lL" />
  {/* ковёр, журнальный столик с журналами и пультом, диван с подушками */}
  <Rug cx={540} cy={1520} rx={420} ry={130} c={['#f6e6e0', '#e8c8b8', '#fff4ee']} />
  <Shadow cx={540} cy={1470} rx={170} ry={26} />
  <g transform="translate(370,1350)"><rect x={0} y={0} width={340} height={30} rx={10} fill="url(#r2Wood)" /><rect x={14} y={30} width={14} height={90} fill="#b87a44" /><rect x={312} y={30} width={14} height={90} fill="#b87a44" />
    <rect x={40} y={-14} width={80} height={14} rx={3} fill="#ff8ab0" transform="rotate(-6 80 -7)" /><rect x={60} y={-20} width={70} height={12} rx={3} fill="#fff" transform="rotate(4 95 -14)" />
    <rect x={200} y={-12} width={60} height={12} rx={6} fill="#2a2c34" /><circle cx={212} cy={-6} r={2} fill="#e44" /><path d="M280,-6 a14,8 0 1,0 28,0 L304,-30 L284,-30 Z" fill="#fff" /><path d="M308,-18 q12,0 10,10" stroke="#fff" strokeWidth={4} fill="none" /></g>
  <Shadow cx={140} cy={1600} rx={200} ry={30} />
  <g transform="translate(-60,1340)"><rect x={0} y={0} width={360} height={150} rx={46} fill="#f8f4ee" /><rect x={-20} y={110} width={400} height={170} rx={46} fill="#efe8dc" />
    <path d="M30,150 Q180,130 340,150" stroke="#e0d6c6" strokeWidth={6} fill="none" /><rect x={40} y={30} width={110} height={96} rx={24} fill="#a8d070" transform="rotate(-8 95 78)" /><rect x={170} y={40} width={100} height={86} rx={22} fill="#fff" transform="rotate(6 220 83)" stroke="#f0e0d0" strokeWidth={3} />
    <rect x={-10} y={270} width={24} height={40} fill="#c89a6a" /><rect x={340} y={270} width={24} height={40} fill="#c89a6a" /></g>
    {/* v4 детали: консоль с огоньками, стопка картриджей, геймпад с проводом, игрушка на диване, календарь, постер, луч из окна */}
  <DFx /><Calendar x={345} y={1030} s={.45} />
  <g>{[0, 1, 2, 3].map(i => <Cart key={i} x={640 + (i % 2) * 6} y={1020 - i * 26} s={.7} rot={i % 2 ? 4 : -3} c={['#4a4a5a', '#6a3a4a', '#3a4a6a', '#4a5a4a'][i]} face={i === 3} />)}</g>
  <circle cx={490} cy={1037} r={4} fill="#4aff8a" /><circle cx={500} cy={1037} r={4} fill="#ff5a5a" />
  <Pad x={600} y={1328} s={.9} rot={10} c="#2a2c34" cable={[440, 1030]} />
  <Plush x={160} y={1460} s={.6} kind="cat" c="#ffd0a0" rot={-10} />
  <Shaft from={[[40, 700], [180, 660]]} to={[[820, 1640], [420, 1720]]} id="lvSh" />
  <Mood id="lvM" top="#3a2010" wx={300} wy={1000} />
  {night > 0 && <><rect width={1080} height={1920} fill="#141a48" opacity={night * .62} style={{ mixBlendMode: 'multiply' }} /><Glow x={540} y={930} r={260} c="#6a8aff" o={night * .35} id="r2lTv" /></>}
  <Vig />
</g>);

// ═════ КУХНЯ: бирюзовый холодильник, шкафы, плитка-фартук, плита с чайником, окно с розовыми шторами, лампа над столом ═════
export const MsKitchen: React.FC<{ t: number; fridgeOpen?: number; children?: React.ReactNode }> = ({ t, fridgeOpen = 0, children }) => (<g>
  <Fx /><Shell wall={['#fde8e0', '#f4d4c6']} side={['#f6d8cc', '#e8bcaa']} ceil="#fff2ea" pat="r2Str" patO={.6} lamp={false} />
  {/* фартук из плитки */}
  <rect x={X0 + 210} y={860} width={X1 - X0 - 210} height={150} fill="#fff" /><rect x={X0 + 210} y={860} width={X1 - X0 - 210} height={150} fill="url(#r2Tile)" />
  {/* верхние шкафы с ручками и стеклянной дверцей */}
  <g><rect x={460} y={600} width={370} height={210} rx={6} fill="url(#r2Wood)" />{[0, 1, 2].map(i => <g key={i}><rect x={472 + i * 120} y={612} width={110} height={186} rx={5} fill="#f0c890" />
    {i === 1 && <><rect x={484 + i * 120} y={624} width={86} height={162} rx={4} fill="#d8eef8" opacity={.8} /><rect x={490 + i * 120} y={660} width={74} height={4} fill="#fff" /><circle cx={505 + i * 120} cy={650} r={9} fill="#fff" /><circle cx={530 + i * 120} cy={650} r={9} fill="#ffb8cc" /></>}
    <rect x={520 + i * 120} y={780} width={18} height={6} rx={3} fill="#a87040" /></g>)}
    <rect x={460} y={810} width={370} height={10} fill="#000" opacity={.08} /></g>
  {/* окно над мойкой с розовыми шторами */}
  <g transform="translate(300,640)"><rect x={0} y={0} width={130} height={170} fill="#cfeeff" stroke="#fff" strokeWidth={10} /><path d="M65,0 L65,170 M0,85 L130,85" stroke="#fff" strokeWidth={6} />
    <path d="M-20,-10 L40,-10 Q20,90 30,190 L-20,190 Z" fill="#ffb8c8" /><path d="M150,-10 L90,-10 Q110,90 100,190 L150,190 Z" fill="#ffb8c8" /><rect x={-30} y={-18} width={190} height={10} rx={5} fill="#c89a6a" /></g>
  {/* столешница, нижние шкафы, плита, чайник, кастрюля, доска с овощами */}
  <Shadow cx={640} cy={1190} rx={220} ry={20} />
  <g><rect x={450} y={1010} width={380} height={24} fill="#f6ece0" /><rect x={450} y={1034} width={380} height={150} fill="url(#r2Wood)" />
    {[0, 1, 2].map(i => <g key={i}><rect x={462 + i * 124} y={1046} width={114} height={128} rx={5} fill="#f0c890" /><rect x={510 + i * 124} y={1060} width={18} height={6} rx={3} fill="#a87040" /></g>)}
    <rect x={690} y={996} width={130} height={16} rx={4} fill="#3a3c44" /><circle cx={725} cy={1004} r={14} fill="#555" /><circle cx={785} cy={1004} r={14} fill="#555" />
    <g transform="translate(725,985)"><path d="M-30,10 Q-34,-26 0,-30 Q34,-26 30,10 Z" fill="#e8ecf2" /><path d="M26,-6 Q48,-12 44,10" stroke="#c8ccd4" strokeWidth={7} fill="none" /><rect x={-6} y={-40} width={12} height={10} rx={4} fill="#333" /><path d="M-22,-4 Q0,-12 22,-4" stroke="#fff" strokeWidth={3} opacity={.6} /></g>
    {Array.from({ length: 3 }, (_, i) => <path key={i} d={`M${725 + i * 8 - 8},940 q${8},-20 0,-40`} stroke="#fff" strokeWidth={4} fill="none" opacity={.4 + .2 * Math.sin(t * 3 + i)} />)}
    <rect x={500} y={998} width={110} height={12} rx={4} fill="#f0d8b0" /><circle cx={530} cy={994} r={9} fill="#ff5a4a" /><rect x={560} y={988} width={36} height={10} rx={5} fill="#ff9a3a" transform="rotate(-10 578 993)" /></g>
  {/* бирюзовый холодильник (ретро) у левой стены */}
  <Shadow cx={330} cy={1250} rx={140} ry={24} o={.3} />
  <g transform="translate(220,690)"><rect x={0} y={0} width={230} height={560} rx={44} fill="#58c8b8" /><path d="M0,44 Q0,0 44,0 L60,0 L60,560 L44,560 Q0,560 0,516 Z" fill="#3aa898" opacity={.5} />
    <path d="M200,30 Q216,40 216,80 L216,480" stroke="#8ae8d8" strokeWidth={6} fill="none" opacity={.6} />
    <path d="M6,200 L224,200" stroke="#3a9a8c" strokeWidth={6} /><rect x={190} y={70} width={14} height={100} rx={7} fill="#e8f4f2" /><rect x={190} y={240} width={14} height={150} rx={7} fill="#e8f4f2" />
    {[[40, 50, '#ffd84a', -8], [90, 110, '#ff8ab0', 6], [130, 60, '#8ad0ff', -3], [50, 300, '#fff', 4]].map(([px, py, c, r], i) => <g key={i} transform={`rotate(${r} ${px} ${py})`}><rect x={+px} y={+py} width={46} height={46} fill={String(c)} /><circle cx={+px + 23} cy={+py + 6} r={5} fill="#e44" /></g>)}
    {fridgeOpen > 0 && <g><rect x={8} y={206} width={214} height={346} rx={18} fill="#eaf6ff" />
      {[0, 1, 2].map(r => <g key={r}><rect x={14} y={300 + r * 86} width={202} height={7} fill="#c8d8e8" />{[0, 1, 2].map(c => <g key={c} transform={`translate(${26 + c * 64},${244 + r * 86})`}>
        <rect x={0} y={0} width={52} height={56} rx={6} fill={['#4a4a5a', '#5a4a6a', '#3a4a5a'][(r + c) % 3]} /><rect x={8} y={7} width={36} height={26} rx={4} fill="#f8d8c0" />
        <circle cx={19} cy={17} r={3} fill="#222" /><circle cx={33} cy={17} r={3} fill="#222" /><path d={(r + c) % 2 ? 'M19,27 Q26,23 33,27' : 'M19,24 Q26,30 33,24'} stroke="#222" strokeWidth={2.5} fill="none" /><rect x={10} y={40} width={32} height={8} fill="#ddd" /></g>)}</g>)}
      <Glow x={115} y={380} r={220} c="#cfe8ff" o={.65} id="r2fr" />
      <path d={`M222,206 L${222 + 170 * fridgeOpen},180 L${222 + 170 * fridgeOpen},590 L222,552 Z`} fill="#4ab8a8" /></g>}
  </g>
    {/* v4: полка со специями с подписями, рейлинг с поварёшками, календарь-рецепт, травы на подоконнике */}
  <DFx /><rect x={600} y={846} width={230} height={8} fill="#c89a6a" />
  {['СОЛЬ', 'САХАР', 'ЧАЙ', 'КОФЕ'].map((n, i) => <g key={i}><rect x={606 + i * 56} y={800} width={44} height={46} rx={6} fill="#fff" opacity={.9} /><rect x={606 + i * 56} y={794} width={44} height={10} rx={3} fill={['#ff8ab0', '#8ad0ff', '#7ac080', '#c89a6a'][i]} /><text x={628 + i * 56} y={830} textAnchor="middle" fontSize={11} fontFamily="Inter" fontWeight={700} fill="#5a3a3a">{n}</text></g>)}
  <rect x={470} y={900} width={130} height={6} rx={3} fill="#9aa0a8" />{[0, 1, 2, 3].map(i => <g key={i}><path d={`M${484 + i * 32},906 l0,${40 + (i % 2) * 20}`} stroke="#9aa0a8" strokeWidth={4} /><ellipse cx={484 + i * 32} cy={950 + (i % 2) * 20} rx={9} ry={6} fill={i % 2 ? '#c89a6a' : '#b8bec8'} /></g>)}
  <Calendar x={860} y={620} s={.8} /><Poster x={118} y={600} w={96} h={210} kind="summer" bg="#ffe8c8" />
  {[320, 350, 380].map((x, i) => <g key={i}><rect x={x - 12} y={804} width={24} height={20} rx={4} fill="#e8906a" /><path d={`M${x},806 q-14,-22 -4,-36 M${x},806 q12,-20 6,-34 M${x},806 l0,-30`} stroke="#4a9a4a" strokeWidth={5} fill="none" /></g>)}
  {/* лампа над столом */}
  <path d="M560,140 L560,420" stroke="#555" strokeWidth={4} /><path d="M480,420 Q560,330 640,420 Z" fill="#c8a050" /><path d="M480,420 L640,420" stroke="#a88030" strokeWidth={5} /><ellipse cx={560} cy={424} rx={40} ry={8} fill="#fff6d0" />
  <Glow x={560} y={450} r={200} c="#fff0c8" o={.55} id="r2kL" /><path d="M480,420 L640,420 L840,1500 L280,1500 Z" fill="#fff6d8" opacity={.07} />
  {children}
  {/* стол в розовой скатерти на переднем плане */}
  <Shadow cx={540} cy={1620} rx={480} ry={40} o={.2} />
  <path d="M-40,1470 L1120,1470 L1120,1920 L-40,1920 Z" fill="#f6b8c8" /><path d="M-40,1470 L1120,1470" stroke="#ffd8e2" strokeWidth={12} />
  {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={(i * 97) % 1100} cy={1520 + ((i * 53) % 360)} r={7} fill="#fff" opacity={.55} />)}
  <path d="M-40,1478 Q60,1500 160,1478 Q260,1500 360,1478 Q460,1500 560,1478 Q660,1500 760,1478 Q860,1500 960,1478 Q1060,1500 1120,1478" stroke="#ff9ab8" strokeWidth={6} fill="none" />
    {/* v4: стол «ломится»: хлеб, салат, чайник, чашки, варенье с подписью, свечи, салфетки */}
  <g transform="translate(170,1540)"><ellipse cx={0} cy={14} rx={110} ry={26} fill="#000" opacity={.12} /><path d="M-90,0 Q-90,-50 0,-56 Q90,-50 90,0 Q0,24 -90,0 Z" fill="#d8904a" />{[-50, -10, 30, 70].map((x, i) => <path key={i} d={`M${x},-46 l-14,30`} stroke="#a8602a" strokeWidth={5} />)}</g>
  <g transform="translate(330,1600)"><ellipse cx={0} cy={0} rx={80} ry={24} fill="#fff" /><ellipse cx={0} cy={-8} rx={66} ry={16} fill="#7ac060" /><circle cx={-20} cy={-14} r={9} fill="#ff5a4a" /><circle cx={16} cy={-12} r={8} fill="#ff5a4a" /><circle cx={0} cy={-20} r={7} fill="#ffd84a" /></g>
  <g transform="translate(830,1540)"><ellipse cx={0} cy={10} rx={80} ry={18} fill="#000" opacity={.12} /><path d="M-60,0 Q-70,-90 0,-96 Q70,-90 60,0 Z" fill="#fff" /><path d="M-60,-40 Q0,-56 60,-40" stroke="#ff9ab8" strokeWidth={8} fill="none" /><path d="M58,-56 Q100,-70 96,-20" stroke="#fff" strokeWidth={12} fill="none" /><ellipse cx={0} cy={-100} rx={18} ry={8} fill="#ff9ab8" /><circle cx={0} cy={-110} r={8} fill="#ff9ab8" /></g>
  {[[700, 1640], [960, 1620]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><ellipse cx={0} cy={6} rx={44} ry={12} fill="#fff" /><path d="M-26,0 L26,0 L22,-46 L-22,-46 Z" fill="#fff" /><ellipse cx={0} cy={-46} rx={22} ry={7} fill="#a85a2a" /><path d="M24,-36 q20,0 16,20" stroke="#fff" strokeWidth={6} fill="none" /><path d="M-6,-60 q8,-16 0,-32" stroke="#fff" strokeWidth={4} fill="none" opacity={.5} /></g>)}
  <g transform="translate(990,1500)"><rect x={-30} y={-60} width={60} height={64} rx={10} fill="#c8283a" opacity={.85} /><rect x={-34} y={-72} width={68} height={16} rx={4} fill="#fff" /><path d="M-34,-64 l10,8 l10,-8 l10,8 l10,-8 l10,8 l10,-8" stroke="#ff5a7a" strokeWidth={3} fill="none" /><rect x={-24} y={-40} width={48} height={24} fill="#fff" /><text x={0} y={-23} textAnchor="middle" fontSize={11} fontFamily="Inter" fontWeight={700} fill="#c8283a">ВАРЕНЬЕ</text></g>
  {[60, 1020].map((x, i) => <g key={i}><rect x={x - 10} y={1420} width={20} height={70} fill="#fff8e8" /><path d={`M${x},1420 q-8,-16 0,-30 q8,14 0,30`} fill="#ffcf4a" /><Glow x={x} y={1400} r={80} c="#ffcf8a" o={.5} id={`kc${i}`} /></g>)}
  <path d="M440,1700 L540,1680 L600,1740 L500,1760 Z" fill="#fff" opacity={.9} /><path d="M450,1702 L590,1736" stroke="#ff9ab8" strokeWidth={3} />
  <Mood id="ktM" top="#3a1a10" wx={560} wy={600} wr={600} />
  <Vig />
</g>);
