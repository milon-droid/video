// v16: «после адресника — детали сверху вниз, будто готовится что-то изысканное, Беку не показывать; потом "ваше блюдо готово" —
// зум-аут от изысканного блюда, а там доширак». Уточнение: доширак у нас сухой со специями, не рамен → изысканное блюдо готовит шеф
// в кулинарном шоу по телику; зум-аут из экрана — перед телевизором сухой доширак и надорванный пакетик приправы.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { clamp, ease, io, lerp, out, spr } from '../anim';
import { TvFrame } from './tv';

export const COOK = { m2: .9, m3: 1.7, m4: 2.6, card: 2.4, zoom: 99, zoomEnd: 100 };
// соус-мазок вокруг гнезда лапши (u 0..1)
const sauceAt = (u: number): [number, number] => { const a = u * 9, r = 140 - u * 120; return [Math.cos(a) * r, Math.sin(a) * r]; };
const saucePath = (p: number) => { const n = Math.max(2, Math.round(60 * p)); let d = ''; for (let i = 0; i <= n; i++) { const [x, y] = sauceAt(p * i / n); d += (i ? ' L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); } return d; };
const GREENS = Array.from({ length: 16 }, (_, i) => ({ x: Math.cos(i * 2.4) * (10 + (i * 37) % 60), y: Math.sin(i * 2.4) * (10 + (i * 53) % 60) - 6, r: i * 47, land: COOK.m3 + .05 + (i % 8) * .08 }));
const SESAME = Array.from({ length: 22 }, (_, i) => ({ x: Math.cos(i * 1.7) * (14 + (i * 29) % 70), y: Math.sin(i * 1.7) * (14 + (i * 41) % 70), r: i * 63, land: COOK.m3 + .1 + (i % 7) * .08 }));
const SAUCE_DOTS = [[-150, 90], [-120, 128], [-80, 150], [150, -40], [160, 10]];
const TOMS = [[118, 60, 0], [96, 96, 20], [64, 120, 40]];

// гнездо хрустящей лапши — без бульона
const Nest: React.FC = () => (<g>
  <ellipse cx={6} cy={10} rx={96} ry={90} fill="#000" opacity={.35} />
  {Array.from({ length: 34 }, (_, i) => { const r0 = 10 + (i * 37) % 82, a0 = i * 1.9, len = 1.8 + (i % 4) * .5;
    let d = ''; for (let j = 0; j <= 24; j++) { const a = a0 + len * j / 24, r = r0 + Math.sin(j * 1.6 + i) * 6; d += (j ? ' L' : 'M') + (Math.cos(a) * r).toFixed(1) + ',' + (Math.sin(a) * r).toFixed(1); }
    return <path key={i} d={d} fill="none" stroke={i % 3 ? '#e9c470' : '#c99a44'} strokeWidth={6} strokeLinecap="round" />; })}
  {Array.from({ length: 10 }, (_, i) => <path key={'h' + i} d={`M${Math.cos(i) * 50},${Math.sin(i * 1.3) * 50} q10,-6 18,2`} stroke="#fff3cc" strokeWidth={2.5} fill="none" opacity={.7} />)}
</g>);

// v16: удон как на фото пользователя — жареная толстая лапша в тёмной керамической миске: креветки, красный перец, зелёный лук,
// красный лук, кунжут; лапша блестит соусом. Появление: лапша падает в миску → соус льётся → начинка → лук и кунжут
const RND = (i: number) => { const x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x); };
const UDON = Array.from({ length: 70 }, (_, i) => { const a = RND(i) * 6.28, r = 10 + Math.sqrt(RND(i + 50)) * 160; const L = 90 + RND(i + 7) * 90;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r, a: RND(i + 99) * 360, d: `M${-L},0 C${-L * .4},${(RND(i + 3) - .5) * 220} ${L * .3},${(RND(i + 5) - .5) * 220} ${L},${(RND(i + 9) - .5) * 80}`, w: 13 + RND(i + 11) * 4 }; });
const SHRIMP = [[-120, -70, -30, 2.0], [110, -110, 40, 2.1], [130, 100, 150, 2.2], [-100, 120, 200, 2.3], [-20, 160, 260, 2.25]];
const PEPPER = Array.from({ length: 9 }, (_, i) => [Math.cos(i * 2.5) * (60 + RND(i) * 100), Math.sin(i * 2.5) * (60 + RND(i + 4) * 100), RND(i + 8) * 360, 2.05 + (i % 5) * .06]);
const ONION = Array.from({ length: 6 }, (_, i) => [Math.cos(i * 1.9 + 1) * (50 + RND(i + 20) * 90), Math.sin(i * 1.9 + 1) * (50 + RND(i + 21) * 90), RND(i + 22) * 360, 2.3 + i * .05]);
const SCALL = Array.from({ length: 30 }, (_, i) => { const a = RND(i + 30) * 6.28, r = 20 + RND(i + 31) * 130; return [Math.cos(a) * r - 10, Math.sin(a) * r - 10, RND(i + 32) * 360, 2.75 + (i % 10) * .05]; });
const Udon: React.FC<{ t: number; k: number; gloss: number }> = ({ t, k, gloss }) => (<g>
  {UDON.map((u, i) => { if (i / UDON.length > k) return null; const d = u.d;
    return <g key={i} transform={`translate(${u.x},${u.y}) rotate(${u.a})`}>
      <path d={d} stroke="#5a3214" strokeWidth={u.w + 4} fill="none" strokeLinecap="round" opacity={.6} transform="translate(2,4)" />
      <path d={d} stroke={i % 3 ? '#b8762e' : '#a0621f'} strokeWidth={u.w} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#e8b060" strokeWidth={u.w * .35} fill="none" strokeLinecap="round" transform={`translate(0,${-u.w * .22})`} opacity={.55 + .35 * gloss} /></g>; })}
</g>);
const Dish: React.FC<{ t: number; sauce: number; garnish: number }> = ({ t, sauce, garnish }) => {
  const fall = (land: number) => { const k = clamp((t - land + .35) / .35); return { o: garnish ? 1 : clamp(k * 2), s: garnish ? 1 : lerp(3.2, 1, out(k)), dy: garnish ? 0 : lerp(-260, 0, out(k)), on: garnish || t > land - .35 }; };
  const noodles = garnish ? 1 : clamp((t - COOK.m2 + .9) / .9);
  return (<g>
    {/* тёмная керамическая миска с широким бортом */}
    <circle r={262} fill="#000" opacity={.45} transform="translate(16,20)" /><circle r={262} fill="#3a3430" /><circle r={250} fill="#2a2522" /><circle r={214} fill="#1e1a18" />
    <path d="M-200,-150 Q-60,-250 120,-226" stroke="#fff" strokeWidth={10} opacity={.07} fill="none" strokeLinecap="round" />
    <g clipPath="url(#ckBowl)"><Udon t={t} k={noodles} gloss={sauce} />
      {/* соус: тёмная глазурь растекается по лапше */}
      {sauce > 0 && <circle r={190 * sauce} fill="#5a2a0a" opacity={.22} />}
      {sauce > 0 && sauce < 1 && <path d={saucePath(sauce)} stroke="#3a1806" strokeWidth={9} fill="none" strokeLinecap="round" opacity={.75} />}</g>
    {PEPPER.map(([x, y, r, at], i) => { const f = fall(at); if (!f.on) return null; return <g key={'p' + i} transform={`translate(${x},${y + f.dy}) scale(${f.s}) rotate(${r})`} opacity={f.o}>
      <path d="M-34,-8 Q0,-16 34,-8 L30,8 Q0,2 -30,8Z" fill="#d8301e" /><path d="M-30,-6 Q0,-12 30,-6" stroke="#ff8a6a" strokeWidth={3} fill="none" /></g>; })}
    {SHRIMP.map(([x, y, r, at], i) => { const f = fall(at); if (!f.on) return null; return <g key={'sh' + i} transform={`translate(${x},${y + f.dy}) scale(${f.s}) rotate(${r})`} opacity={f.o}>
      <path d="M-34,10 Q-40,-28 2,-32 Q38,-30 40,4 Q30,-10 4,-12 Q-22,-10 -22,14Z" fill="#f08a5a" />
      {[-24, -10, 4, 18].map(px => <path key={px} d={`M${px},${-26 + Math.abs(px) * .15} q4,8 2,16`} stroke="#ffd2b0" strokeWidth={3} fill="none" />)}
      <path d="M38,2 l16,-10 l2,18Z" fill="#e8502a" /><path d="M-30,6 Q-32,-20 0,-26" stroke="#ffe0c8" strokeWidth={3} fill="none" opacity={.7} /></g>; })}
    {ONION.map(([x, y, r, at], i) => { const f = fall(at); if (!f.on) return null; return <path key={'o' + i} d="M-30,0 Q0,-26 30,0" stroke="#b04a8a" strokeWidth={6} fill="none" strokeLinecap="round" transform={`translate(${x},${y + f.dy}) scale(${f.s}) rotate(${r})`} opacity={f.o} />; })}
    {SCALL.map(([x, y, r, at], i) => { const f = fall(at); if (!f.on) return null; return <g key={'sc' + i} transform={`translate(${x},${y + f.dy}) scale(${f.s}) rotate(${r})`} opacity={f.o}>
      <rect x={-14} y={-7} width={28} height={14} rx={4} fill={i % 3 ? '#4caf3a' : '#7ccc4a'} /><ellipse cx={14} cy={0} rx={3} ry={6} fill="#c8f0a0" /></g>; })}
    {SESAME.map((g, i) => { const f = fall(g.land + .9); if (!f.on) return null; return <ellipse key={'s' + i} cx={g.x * 2} cy={g.y * 2 + f.dy} rx={4 * f.s} ry={2.3 * f.s} fill={i % 4 ? '#f6ecd0' : '#2a2422'} transform={`rotate(${g.r} ${g.x * 2} ${g.y * 2 + f.dy})`} opacity={f.o} />; })}
  </g>);
};

// доска v17 (правка: «первый кадр с готовкой — лучше нарисованным и детальнее»): толстая торцевая доска с волокнами и сучками,
// глянцевый томат с семечками и соком, огурец с семенами, пучок зелёного лука, чеснок, креветки в миске, полотенце, соль; нож с бликом
const SEEDS = Array.from({ length: 9 }, (_, i) => [Math.cos(i * .7) * 18 * (i % 2 ? 1 : -1), -110 + i * 26]);
const Board: React.FC<{ t: number }> = ({ t }) => { const chop = Math.floor(t / .2), ph = (t % .2) / .2; const kx = -40 + chop * 34; const up = ph < .5 ? 1 - ph * 2 : (ph - .5) * 2; const hitK = Math.max(0, 1 - ph * 5);
  return (<g>
    <defs><linearGradient id="bdW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c48a52" /><stop offset=".5" stopColor="#b07a46" /><stop offset="1" stopColor="#8e5c30" /></linearGradient>
      <radialGradient id="bdTom" cx=".38" cy=".32" r=".75"><stop offset="0" stopColor="#ff6a4a" /><stop offset=".55" stopColor="#d22a1c" /><stop offset="1" stopColor="#7e120c" /></radialGradient>
      <radialGradient id="bdCut" cx=".5" cy=".5" r=".55"><stop offset="0" stopColor="#ff8a62" /><stop offset=".7" stopColor="#e2422c" /><stop offset="1" stopColor="#b01e14" /></radialGradient></defs>
    {/* столешница: тёмный камень по краям */}
    <rect x={-900} y={-1200} width={1800} height={2400} fill="#2a2522" />{Array.from({ length: 30 }, (_, i) => <circle key={i} cx={-880 + (i * 337) % 1760} cy={-1180 + (i * 211) % 2360} r={3 + i % 4} fill="#3a3430" />)}
    {/* полотенце в клетку слева снизу */}
    <g transform="translate(-560,560) rotate(-12)"><rect x={-220} y={-160} width={440} height={320} rx={16} fill="#efe8dc" />{[-120, -40, 40, 120].map(x => <rect key={x} x={x - 12} y={-160} width={24} height={320} fill="#c8302c" opacity={.55} />)}{[-80, 0, 80].map(y => <rect key={y} x={-220} y={y - 12} width={440} height={24} fill="#c8302c" opacity={.45} />)}</g>
    {/* доска: торец (толщина) + тень */}
    <rect x={-500} y={-690} width={1040} height={1440} rx={40} fill="#000" opacity={.45} transform="translate(26,34)" />
    <rect x={-520} y={-700} width={1040} height={1460} rx={40} fill="#6e4422" /><rect x={-520} y={-720} width={1040} height={1440} rx={40} fill="url(#bdW)" />
    <g opacity={.28}>{Array.from({ length: 30 }, (_, i) => <path key={i} d={`M-520,${-700 + i * 48} Q-200,${-690 + i * 48 + Math.sin(i * 1.3) * 26} 100,${-700 + i * 48 + Math.sin(i) * 14} T520,${-700 + i * 48}`} stroke="#5e3618" strokeWidth={i % 4 ? 2 : 4} fill="none" />)}</g>
    {[[-300, -480], [330, 420]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`} opacity={.5}><ellipse rx={34} ry={20} fill="#6a3c1a" /><ellipse rx={18} ry={10} fill="#4e2a10" /><ellipse rx={60} ry={34} fill="none" stroke="#6a3c1a" strokeWidth={3} /></g>)}
    {Array.from({ length: 14 }, (_, i) => <path key={'sc' + i} d={`M${-400 + (i * 173) % 800},${-500 + (i * 311) % 1000} l${30 + i % 3 * 20},${-6 + i % 5}`} stroke="#e9c08a" strokeWidth={2} opacity={.5} />)}
    <rect x={-520} y={-720} width={1040} height={18} rx={9} fill="#e0aa70" opacity={.6} />
    {/* огурец: целый + кружки с семенами */}
    <g transform="translate(-330,560) rotate(-14)"><rect x={-40} y={-200} width={120} height={330} rx={60} fill="#2a5e22" />{[-150, -90, -30, 30, 90].map(y => <circle key={y} cx={20 + (y % 60 ? 14 : -14)} cy={y} r={5} fill="#7ab040" />)}<path d="M-10,-170 L-10,100" stroke="#5a9a3a" strokeWidth={8} opacity={.5} /></g>
    {Array.from({ length: 6 }, (_, i) => <g key={i} transform={`translate(${-160 + i * 26},${360 + i * 10})`}><circle r={64} fill="#2f6e2a" /><circle r={57} fill="#cfe6a0" /><circle r={34} fill="#e8f4c8" />{Array.from({ length: 6 }, (_, j) => <ellipse key={j} cx={Math.cos(j) * 18} cy={Math.sin(j) * 18} rx={3} ry={6} fill="#f6fbe4" transform={`rotate(${j * 60} ${Math.cos(j) * 18} ${Math.sin(j) * 18})`} />)}<circle cx={-20} cy={-24} r={10} fill="#fff" opacity={.35} /></g>)}
    {/* пучок зелёного лука справа снизу */}
    <g transform="translate(330,520) rotate(24)">{Array.from({ length: 7 }, (_, i) => <g key={i}><path d={`M${i * 10 - 30},-260 L${i * 6 - 18},140`} stroke={i % 2 ? '#3e9a32' : '#58b440'} strokeWidth={14} strokeLinecap="round" /><path d={`M${i * 6 - 18},140 L${i * 5 - 15},210`} stroke="#f2f5e6" strokeWidth={16} strokeLinecap="round" /></g>)}<rect x={-40} y={110} width={60} height={20} rx={6} fill="#c8302c" /></g>
    {/* чеснок */}
    <g transform="translate(360,-470)"><path d="M0,-70 Q60,-60 70,10 Q60,70 0,74 Q-60,70 -70,10 Q-60,-60 0,-70Z" fill="#f6f0e2" />{[-34, 0, 34].map(x => <path key={x} d={`M${x},-60 Q${x + 14},0 ${x},70`} stroke="#d8ccb2" strokeWidth={3} fill="none" />)}<path d="M0,-70 l-6,-24 l12,0Z" fill="#c9b894" /></g>
    {/* миска с креветками слева сверху */}
    <g transform="translate(-340,-460)"><circle r={150} fill="#000" opacity={.35} transform="translate(14,18)" /><circle r={150} fill="#f2efe8" /><circle r={128} fill="#d9d4ca" />
      {[[-50, -30, -20], [40, -50, 40], [50, 40, 150], [-40, 50, 210], [0, 0, 90]].map(([x, y, r], i) => <g key={i} transform={`translate(${x},${y}) rotate(${r})`}><path d="M-34,10 Q-40,-28 2,-32 Q38,-30 40,4 Q30,-10 4,-12 Q-22,-10 -22,14Z" fill="#f08a5a" /><path d="M38,2 l16,-10 l2,18Z" fill="#e8502a" /><path d="M-30,6 Q-32,-20 0,-26" stroke="#ffe0c8" strokeWidth={3} fill="none" /></g>)}</g>
    {/* томат: глянец, плодоножка, сок */}
    <g transform="translate(160,-60)"><circle r={150} fill="#000" opacity={.3} transform="translate(16,20)" /><circle r={150} fill="url(#bdTom)" /><ellipse cx={-52} cy={-62} rx={46} ry={30} fill="#fff" opacity={.35} transform="rotate(-30 -52 -62)" /><circle cx={-20} cy={-90} r={10} fill="#fff" opacity={.6} />
      <path d="M0,-20 l-20,-30 M0,-20 l24,-26 M0,-20 l-30,6 M0,-20 l28,8" stroke="#3e8a2e" strokeWidth={10} strokeLinecap="round" /><circle cy={-20} r={10} fill="#2e6a22" /></g>
    {chop > 0 && <ellipse cx={-60} cy={40} rx={60 + Math.min(chop, 5) * 18} ry={30} fill="#d8301e" opacity={.22} />}
    {Array.from({ length: Math.min(chop, 5) }, (_, i) => <g key={'sl' + i} transform={`translate(${-120 - i * 70},${-60 + i * 12}) rotate(${-8 - i * 4})`}><ellipse rx={42} ry={148} fill="#a8160e" /><ellipse rx={34} ry={138} fill="url(#bdCut)" />
      <path d="M0,-120 L0,120" stroke="#ffc0a0" strokeWidth={6} opacity={.6} />{SEEDS.map(([x, y], j) => <ellipse key={j} cx={x} cy={y} rx={6} ry={9} fill="#ffe2b0" stroke="#e8a060" strokeWidth={1.5} />)}<ellipse cx={-12} cy={-80} rx={8} ry={30} fill="#fff" opacity={.25} /></g>)}
    {/* капли сока при ударе */}
    {chop > 0 && hitK > 0 && Array.from({ length: 5 }, (_, i) => <circle key={'d' + i} cx={kx + 20 - 30 + i * 16 - ph * 60 * (i - 2)} cy={-90 - ph * 160 + ph * ph * 300} r={5 + i % 2 * 3} fill="#e8402a" opacity={hitK} />)}
    {/* соль щепоткой */}
    {Array.from({ length: 30 }, (_, i) => <rect key={'s' + i} x={-60 + (i * 47) % 260} y={-250 + (i * 83) % 180} width={4} height={4} fill="#fff" opacity={.7} transform={`rotate(${i * 30} ${-60 + (i * 47) % 260} ${-250 + (i * 83) % 180})`} />)}
    {/* нож: рукоять с заклёпками, лезвие с бликом и фаской */}
    <g transform={`translate(${kx + 20},${-70}) scale(${1 + up * .12})`}><rect x={-18} y={-450} width={36} height={280} rx={14} fill="#000" opacity={.35} transform="translate(20,30)" />
      <rect x={-16} y={-440} width={32} height={270} rx={12} fill="#1e1a1a" />{[-400, -320, -240].map(y => <circle key={y} cy={y} r={6} fill="#c9c2b4" />)}<rect x={-20} y={-178} width={40} height={14} rx={4} fill="#9aa0a8" />
      <path d="M-18,-166 L18,-166 L28,240 Q0,286 -12,240Z" fill="#cfd5dc" /><path d="M-18,-166 L-6,-166 L-2,250 Q-10,250 -12,240Z" fill="#eef2f6" /><path d="M14,-160 L26,236" stroke="#fff" strokeWidth={4} opacity={.8} /></g>
    <rect x={-900} y={-1200} width={1800} height={2400} fill="url(#ckVig)" />
    <defs><radialGradient id="ckVig" cx=".5" cy=".5" r=".55"><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".6" /></radialGradient></defs>
  </g>); };

// макро-план блюда в кадре 1080×1920 (z — крупность)
const DishView: React.FC<{ t: number; z: number; cx: number; cy: number; rot: number; sauce: number; garnish: number; m: number }> = ({ t, z, cx, cy, rot, sauce, garnish, m }) => {
  const head = sauceAt(Math.max(.01, sauce));
  return (<g transform={`translate(540,960) scale(${z}) rotate(${rot}) translate(${-cx},${-cy})`}>
    <rect x={-900} y={-1300} width={1800} height={2600} fill="#3a2a22" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-900,${-1300 + i * 300} L900,${-1300 + i * 300 + 60}`} stroke="#2a1c16" strokeWidth={8} opacity={.5} />)}
    <Dish t={t} sauce={sauce} garnish={garnish} />
    {m >= 3 && t < COOK.card && (() => { const tw = [...SHRIMP.map(q => [q[0], q[1], q[3]])].find(q => t > (q[2] as number) - .35 && t < (q[2] as number) + .05);
      if (!tw) return null; const k = clamp((t - (tw[2] as number) + .35) / .35); const [x, y] = [tw[0] as number, (tw[1] as number) - (1 - k) * 160];
      return <g transform={`translate(${x},${y})`}><path d={`M-4,-6 L${-30 - (1 - k) * 10},-420 M4,-6 L${30 + (1 - k) * 10},-420`} stroke="#d8dde3" strokeWidth={6} strokeLinecap="round" /><path d="M-4,-6 L-30,-420" stroke="#fff" strokeWidth={2} opacity={.6} /></g>; })()}
    {m === 2 && sauce < 1 && <g transform={`translate(${head[0]},${head[1]}) scale(${1.6 / z})`}><circle r={30} fill="#000" opacity={.3} transform="translate(14,18)" /><circle r={26} fill="#f2f2f0" /><circle r={9} fill="#9e1e18" /></g>}
  </g>);
};

// сухой доширак сверху-спереди: брикет лапши, порошок приправы, надорванный пакетик
const DryCup: React.FC<{ t: number }> = ({ t }) => (<g>
  <ellipse cx={10} cy={250} rx={170} ry={36} fill="#000" opacity={.35} />
  <path d="M-150,0 L-112,240 A112,30 0 0 0 112,240 L150,0Z" fill="#c8202c" /><path d="M-138,70 A138,40 0 0 0 138,70 L128,150 A128,36 0 0 1 -128,150Z" fill="#f5c83a" />
  <text x={0} y={128} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={34} fill="#8a1016">ДОШИРАК</text>
  <ellipse rx={150} ry={42} fill="#f4efe6" /><ellipse rx={140} ry={35} fill="#d8d0c2" />
  {/* сухой брикет: сетка волнистой лапши, сверху рыжий порошок */}
  <ellipse cy={6} rx={126} ry={28} fill="#e8c878" />{Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${-110 + i * 6},${-6 + i * 4} q20,-10 40,0 t40,0 t40,0 t40,0 t40,0`} stroke="#c9a050" strokeWidth={3} fill="none" />)}
  {Array.from({ length: 40 }, (_, i) => <circle key={'p' + i} cx={Math.cos(i * 2.3) * (i % 9) * 11} cy={4 + Math.sin(i * 2.3) * (i % 9) * 2.4} r={3} fill={i % 3 ? '#d9661e' : '#a8401a'} />)}
  {/* пакетик приправы надорван, лежит рядом */}
  <g transform="translate(250,150) rotate(18)"><rect x={-60} y={-40} width={120} height={80} rx={6} fill="#f2f2ee" /><rect x={-60} y={-40} width={120} height={22} fill="#d42a30" />
    <path d="M60,-40 l-12,8 l10,6 l-10,8" stroke="#bbb" strokeWidth={3} fill="none" /><text x={0} y={22} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={18} fill="#c22">ПРИПРАВА</text>
    {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={70 + i * 9} cy={-20 + (i % 3) * 8} r={3} fill="#d9661e" />)}</g>
  {/* одноразовая вилка */}
  <g transform="translate(-230,170) rotate(-30)"><rect x={-6} y={-150} width={12} height={200} rx={5} fill="#f4f4f2" />{[-6, -2, 2, 6].map(x => <rect key={x} x={x - 1.5} y={-176} width={3} height={30} fill="#eee" />)}</g>
</g>);

const TV = { x: 150, y: 470, s: .72 }; const SW = 1080 * TV.s, SH = 760 * TV.s; const SCX = TV.x + SW / 2, SCY = TV.y + SH / 2;
export const Cook: React.FC<{ t: number; T: number; dur: number }> = ({ t }) => {
  const m = t < COOK.m2 ? 1 : t < COOK.m3 ? 2 : t < COOK.m4 ? 3 : 4;
  const zd = m === 2 ? lerp(4.6, 5.0, ease(t, COOK.m2, COOK.m3)) : m === 3 ? lerp(3.6, 3.8, ease(t, COOK.m3, COOK.m4)) : t < COOK.card ? lerp(3.0, 2.8, ease(t, COOK.m4, COOK.card)) : lerp(2.3, 2.15, ease(t, COOK.card, COOK.card + 1.4));
  const cx = m === 2 ? lerp(-150, -60, ease(t, COOK.m2, COOK.m3)) : m === 3 ? 10 : 0, cy = m === 2 ? lerp(40, 100, ease(t, COOK.m2, COOK.m3)) : m === 3 ? 0 : 0;
  const rot = m === 4 ? lerp(-10, 6, ease(t, COOK.m4, COOK.card + 1.4)) : 0;
  const sauce = m === 2 ? ease(t, COOK.m2 + .08, COOK.m3 - .12) : m > 2 ? 1 : 0; const garnish = m === 4 ? 1 : 0;
  const flash = Math.max(0, 1 - Math.abs(t - COOK.m2) * 12, 1 - Math.abs(t - COOK.m3) * 12, 1 - Math.abs(t - COOK.m4) * 12, 1 - Math.abs(t - COOK.card) * 12);
  const card = spr(t, COOK.card, { damping: 13, stiffness: 160 });
  const zoomed = t >= COOK.zoom; const zk = ease(t, COOK.zoom, COOK.zoomEnd, io); const Z0 = 1920 / SH; const zc = lerp(Z0, 1, zk);
  const ccx = lerp(SCX, 540, zk), ccy = lerp(SCY, 960, zk);
  const dish = <DishView t={t} z={zd} cx={cx} cy={cy} rot={rot} sauce={sauce} garnish={garnish} m={m} />;
  return (<AbsoluteFill style={{ background: '#121012' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <defs><radialGradient id="ckSpot" cx=".5" cy=".45" r=".6"><stop offset="0" stopColor="#fff2d8" stopOpacity=".14" /><stop offset="1" stopColor="#000" stopOpacity=".5" /></radialGradient></defs>
    {m === 1 ? <g transform={`translate(540,960) scale(${lerp(1.05, 1.18, ease(t, 0, COOK.m2))}) rotate(-6)`}><Board t={t} /></g>
      : !zoomed ? dish
      : <g transform={`translate(540,960) scale(${zc}) translate(${-ccx},${-ccy})`}>
        {/* кухня в полутьме: стена, ТВ на тумбе, стол на переднем плане с сухим дошираком */}
        <rect x={-600} y={-400} width={2280} height={2800} fill="#3a2418" /><rect x={-600} y={1180} width={2280} height={1400} fill="#5a3a26" />
        <rect x={60} y={1130} width={960} height={60} fill="#4a2e1c" />
        <TvFrame x={TV.x} y={TV.y} s={TV.s}><svg width={1080} height={760} viewBox="0 580 1080 760" preserveAspectRatio="xMidYMid slice"><DishView t={t} z={zd / (TV.s * Z0)} cx={0} cy={0} rot={rot} sauce={1} garnish={1} m={4} /></svg>
          <g transform="translate(40,600)"><rect width={560} height={110} rx={8} fill="#c9a45a" /><rect x={8} y={8} width={544} height={94} rx={6} fill="#120e0a" />
            <text x={30} y={50} fontFamily="Mont" fontWeight={800} fontSize={30} fill="#c9a45a" letterSpacing={4}>ШЕФ-ШОУ «ВКУСНО»</text><text x={30} y={88} fontFamily="Mont" fontStyle="italic" fontWeight={400} fontSize={30} fill="#f6ead2">Ваше блюдо готово</text></g></TvFrame>
        <ellipse cx={540} cy={820} rx={700} ry={520} fill="#9fc0ff" opacity={.08} />
        <rect x={-600} y={1420} width={2280} height={700} fill="#d8cfb8" /><rect x={-600} y={1420} width={2280} height={18} fill="#efe6d0" />
        <g transform="translate(520,1560) scale(1.1)"><DryCup t={t} /></g>
      </g>}
    <rect width={1080} height={1920} fill="url(#ckSpot)" />
    <rect width={1080} height={1920} fill="#fff" opacity={flash * .35} />
    {/* v16b: плашки «шеф-шоу / live» убраны — палят, что это передача */}
  </svg>
    {/* меню-карточка «ваше блюдо готово» — графика шоу; на зум-ауте уходит в плашку на экране ТВ */}
    {/* v16b: «Ваш ужин готов…» — слова Беки (субтитр b0), не надпись; удон стоит как есть */}
    {/* v16c: «Удон с креветкой, оставь надпись» — название блюда (без «шеф рекомендует») */}
    {t > COOK.card && !zoomed && <div style={{ position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', opacity: clamp(card * 1.5), transform: `translateY(${(1 - card) * 40}px)` }}>
      <div style={{ padding: '26px 54px 30px', background: 'rgba(10,8,6,.72)', border: '2px solid #c9a45a', textAlign: 'center' }}>
        <div style={{ fontFamily: 'Mont', fontStyle: 'italic', fontWeight: 300, fontSize: 60, color: '#f6ead2', lineHeight: 1.1 }}>Удон<br />с креветками</div>
        <div style={{ fontFamily: 'Mont', fontWeight: 500, fontSize: 26, color: '#c9a45a', marginTop: 10, letterSpacing: 2 }}>соус терияки · кунжут · зелёный лук</div></div></div>}
  </AbsoluteFill>);
};

// v16b: «по телику всё время идёт кулинарное шоу… не по кругу — каждый раз новое блюдо, движение не повторяется».
// t — время ролика (сек). С 21 с по 8 с на блюдо: удон (дегустация) → стейк → суши → блины → пицца → плов → торт → салат → шашлык.
const C = (x: number) => clamp(x);
const Steak: React.FC<{ u: number }> = ({ u }) => { const flip = ease(u, 3.6, 4.2, io); const fy = Math.cos(flip * Math.PI);
  return (<g transform="translate(540,960)"><circle r={330} fill="#1c1c20" /><circle r={300} fill="#2a2a30" /><rect x={300} y={-30} width={300} height={60} rx={20} fill="#151518" />
    {Array.from({ length: 16 }, (_, i) => { const a = i * 2.3 + u * 3, r = 120 + (i * 37) % 150, k = (u * 2 + i * .37) % 1; return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={4 + k * 6} fill="#fff" opacity={.35 * (1 - k)} />; })}
    <g transform={`scale(1,${Math.max(.08, Math.abs(fy))})`}><rect x={-160} y={-110} width={320} height={220} rx={90} fill={fy > 0 ? '#7a3a1e' : '#5a2a14'} />
      {[-60, 0, 60].map(x => <path key={x} d={`M${x - 70},-80 L${x + 40},80`} stroke="#2e140a" strokeWidth={14} opacity={fy > 0 ? 0 : .8} />)}<path d="M-120,-60 Q0,-100 120,-60" stroke="#f2d0a0" strokeWidth={10} fill="none" opacity={.5} /></g>
    {u > 4.6 && <g opacity={C((u - 4.6) * 2)}><ellipse cx={60} cy={-30} rx={lerp(40, 70, C((u - 4.6) / 3))} ry={lerp(30, 50, C((u - 4.6) / 3))} fill="#f7e08a" opacity={.85} /><path d="M-150,40 q60,-30 120,0 q60,30 120,-10" stroke="#3a6a2a" strokeWidth={10} fill="none" /></g>}
  </g>); };
const Sushi: React.FC<{ u: number }> = ({ u }) => { const roll = ease(u, .5, 3.4, io); const cuts = Math.floor(C((u - 4) / 3) * 6);
  return (<g transform="translate(540,960)"><rect x={-380} y={-260} width={760} height={520} fill="#c8a868" />{Array.from({ length: 19 }, (_, i) => <rect key={i} x={-380} y={-260 + i * 28} width={760} height={4} fill="#a8884a" />)}
    {roll < 1 ? <g><rect x={-300} y={lerp(-200, -40, roll)} width={600} height={lerp(400, 80, roll)} fill="#1e2a1e" /><rect x={-280} y={lerp(-170, -30, roll)} width={560} height={lerp(330, 60, roll)} fill="#f4f1ea" />
      {roll < .6 && <><rect x={-280} y={-20} width={560} height={30} fill="#ff8a5a" /><rect x={-280} y={20} width={560} height={24} fill="#7ab84a" /></>}</g>
      : Array.from({ length: 6 }, (_, i) => { const sep = i < cuts ? 30 : 0; return <g key={i} transform={`translate(${-250 + i * 100 + (i - 2.5) * sep * .6},0)`}>{i < cuts ? <><circle r={46} fill="#1e2a1e" /><circle r={38} fill="#f4f1ea" /><circle r={14} fill="#ff8a5a" /><circle cx={10} cy={8} r={8} fill="#7ab84a" /></> : <rect x={-50} y={-42} width={100} height={84} fill="#1e2a1e" />}</g>; })}
    {u > 4 && u < 7.2 && <path d={`M${-250 + cuts * 100 - 40},-200 L${-250 + cuts * 100 - 40},${-60 + Math.abs(Math.sin(u * 8)) * 80}`} stroke="#d8dde3" strokeWidth={16} strokeLinecap="round" />}
  </g>); };
const Pancakes: React.FC<{ u: number }> = ({ u }) => { const pour = C((u - 1) / 3.5); const n = Math.min(6, 2 + Math.floor(u));
  return (<g transform="translate(540,960)"><circle r={320} fill="#efe9dc" /><circle r={300} fill="#fbf8f2" />
    {Array.from({ length: n }, (_, i) => <circle key={i} cx={(i % 2) * 6} cy={-i * 6} r={200 - i * 2} fill={i % 2 ? '#d89a4a' : '#e6aa58'} stroke="#b87a34" strokeWidth={4} />)}
    <circle cx={0} cy={-30} r={50 + pour * 130} fill="#8a4a14" opacity={.8 * C(pour * 3)} />{[-1, 1].map(k => <path key={k} d={`M${k * (50 + pour * 125)},-30 q${k * 8},${30 + pour * 40} 0,${60 + pour * 60}`} stroke="#8a4a14" strokeWidth={22} strokeLinecap="round" fill="none" opacity={.8 * C((pour - .4) * 3)} />)}
    {u > 1 && u < 4.5 && <rect x={-8} y={-600} width={16} height={570} fill="#a85a1a" opacity={.9} />}
    {[[-60, -60], [40, -90], [70, 10], [-30, 40], [10, -20]].map(([x, y], i) => { const k = C((u - 5 - i * .35) / .35); return k > 0 && <circle key={i} cx={x} cy={y - 30 - (1 - k) * 300} r={22} fill={i % 2 ? '#3a2a8a' : '#c8202a'} />; })}
  </g>); };
const Pizza: React.FC<{ u: number }> = ({ u }) => { const sauce = ease(u, .3, 2), pull = ease(u, 5.2, 7.5, io);
  return (<g transform="translate(540,960)"><circle r={330} fill="#3a2a1e" /><circle r={300} fill="#e8c088" /><circle r={270 * sauce} fill="#c83a1e" />
    {Array.from({ length: 40 }, (_, i) => { const k = C((u - 2 - i * .03) * 3); const a = i * 2.4, r = (i * 53) % 240; return k > 0 && <ellipse key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} rx={26 * k} ry={18 * k} fill="#f8e6a0" />; })}
    {Array.from({ length: 9 }, (_, i) => { const k = C((u - 3.4 - i * .12) / .3); const a = i * 0.7, r = 80 + (i * 61) % 150; return k > 0 && <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r - (1 - k) * 260} r={34} fill="#a8241a" stroke="#7a1a10" strokeWidth={4} />; })}
    {pull > 0 && <g><path d={`M0,0 L300,-60 A305,305 0 0 1 280,120Z`} fill="#3a2a1e" transform={`translate(${pull * 160},${-pull * 40})`} opacity={0} />
      {[0, 1, 2, 3].map(i => <path key={i} d={`M${120 + i * 30},${-10 + i * 20} Q${160 + pull * 60 + i * 20},${30 + i * 10} ${140 + pull * 180 + i * 20},${-pull * 60 + i * 20}`} stroke="#f8e6a0" strokeWidth={8 - i} fill="none" />)}
      <path d={`M0,0 L300,-60 A305,305 0 0 1 280,120Z`} fill="#e8c088" stroke="#c83a1e" strokeWidth={30} transform={`translate(${pull * 180},${-pull * 60})`} /></g>}
  </g>); };
const Plov: React.FC<{ u: number }> = ({ u }) => { const st = u * 1.4;
  return (<g transform="translate(540,960)"><circle r={340} fill="#101012" /><circle r={310} fill="#1e1e22" /><circle r={280} fill="#e8b84a" />
    {Array.from({ length: 70 }, (_, i) => { const a = i * 2.39 + (u > 4 ? st * .3 : 0), r = (i * 47) % 260; return <ellipse key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} rx={14} ry={5} transform={`rotate(${i * 40},${Math.cos(a) * r},${Math.sin(a) * r})`} fill={i % 5 === 0 ? '#e8662a' : '#fff4d0'} />; })}
    {[[-60, -40], [80, 30], [10, 110]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`} opacity={C((u - 1 - i * .6) * 2)}><circle r={40} fill="#f0e6c8" /><path d="M-20,-10 Q0,-34 20,-10" stroke="#c8b888" strokeWidth={5} fill="none" /></g>)}
    <g transform={`rotate(${Math.sin(st) * 30})`}><rect x={-14} y={-560} width={28} height={420} rx={10} fill="#5a3a20" /><ellipse cx={0} cy={-120} rx={70} ry={50} fill="#9aa0a8" /></g>
    {[0, 1, 2, 3].map(i => { const k = (u * .5 + i * .25) % 1; return <path key={i} d={`M${-150 + i * 100},${-40 - k * 200} q30,-50 0,-100 q-30,-50 0,-100`} stroke="#fff" strokeWidth={14} fill="none" opacity={.25 * (1 - k)} />; })}
  </g>); };
const Cake: React.FC<{ u: number }> = ({ u }) => { const n = Math.floor(C(u / 4.5) * 16);
  return (<g transform="translate(540,960)"><circle r={330} fill="#e6dccc" /><circle r={280} fill="#f2b8c8" /><circle r={280} fill="none" stroke="#e898b0" strokeWidth={14} />
    {Array.from({ length: n }, (_, i) => { const a = i / 16 * 6.283; return <g key={i} transform={`translate(${Math.cos(a) * 230},${Math.sin(a) * 230})`}><circle r={30} fill="#fff6f0" /><path d="M-18,0 Q0,-24 18,0 Q0,24 -18,0" stroke="#f0d8d0" strokeWidth={4} fill="none" /></g>; })}
    {u < 4.6 && (() => { const a = (n / 16) * 6.283; return <g transform={`translate(${Math.cos(a) * 230},${Math.sin(a) * 230 - 40}) rotate(-20)`}><path d="M-20,0 L-90,-420 L90,-420 L20,0Z" fill="#fff" stroke="#ddd" strokeWidth={4} /></g>; })()}
    {Array.from({ length: 5 }, (_, i) => { const k = C((u - 4.8 - i * .4) / .35); const a = i * 1.26; return k > 0 && <g key={i} transform={`translate(${Math.cos(a) * 110},${Math.sin(a) * 110 - (1 - k) * 300})`}><path d="M0,-40 Q40,-30 30,10 Q0,50 -30,10 Q-40,-30 0,-40Z" fill="#d81e2a" /><path d="M-14,-40 L0,-56 L14,-40" fill="#3a8a2a" /></g>; })}
  </g>); };
const Salad: React.FC<{ u: number }> = ({ u }) => { const toss = u > 2.5 && u < 6 ? Math.sin((u - 2.5) * 5) : 0;
  return (<g transform="translate(540,960)"><circle r={340} fill="#f4f1ea" /><circle r={300} fill="#e8e2d4" />
    {Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, r = (i * 59) % 230, y = Math.sin(a) * r - Math.abs(toss) * (40 + (i % 4) * 30); return <ellipse key={i} cx={Math.cos(a) * r} cy={y} rx={60} ry={30} transform={`rotate(${i * 33 + toss * 20},${Math.cos(a) * r},${y})`} fill={['#4a9a3a', '#6ab84a', '#2e7a2a', '#8ac85a'][i % 4]} />; })}
    {Array.from({ length: 8 }, (_, i) => { const a = i * .8, r = 70 + (i * 37) % 160; return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r - Math.abs(toss) * 60} r={26} fill="#e8302a" opacity={C((u - .5 - i * .15) * 3)} />; })}
    {u > 6.2 && <path d={`M-260,-400 Q-120,-200 ${-60 + (u - 6.2) * 40},-60`} stroke="#d8c060" strokeWidth={12} fill="none" opacity={C((u - 6.2) * 3)} />}
    <g transform={`translate(${toss * 40},${-120 - Math.abs(toss) * 40})`}><path d="M-60,-460 L-30,0 M60,-460 L30,0" stroke="#c8ccd2" strokeWidth={18} strokeLinecap="round" /></g>
  </g>); };
const Shashlik: React.FC<{ u: number }> = ({ u }) => (<g transform="translate(540,960)"><rect x={-420} y={-280} width={840} height={560} fill="#1a1210" />
    {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={-380 + (i * 61) % 760} cy={180 + (i * 37) % 80} r={20 + (i % 3) * 8} fill="#ff6a1a" opacity={.4 + .4 * Math.sin(u * 9 + i)} style={{ filter: 'blur(6px)' }} />)}
    {[-150, 0, 150].map((y, j) => { const rot = (u * 1.2 + j) % 2 < 1; return <g key={j} transform={`translate(0,${y})`}><rect x={-400} y={-6} width={800} height={12} fill="#c8ccd2" />
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-300 + i * 100} y={-40} width={80} height={80} rx={18} fill={(i + (rot ? 1 : 0)) % 2 ? '#7a3a1a' : '#5a2a12'} stroke="#3a1a0a" strokeWidth={4} />)}
      {Array.from({ length: 2 }, (_, i) => <rect key={i} x={-250 + i * 300} y={-30} width={30} height={60} fill="#f2e2b0" opacity={.9} />)}</g>; })}
    {[0, 1, 2, 3, 4].map(i => { const k = (u * .45 + i * .2) % 1; return <path key={i} d={`M${-300 + i * 150},${-120 - k * 260} q40,-60 0,-120 q-40,-60 0,-120`} stroke="#ddd" strokeWidth={22} fill="none" opacity={.2 * (1 - k)} />; })}
  </g>);
const UdonTaste: React.FC<{ u: number }> = ({ u }) => { const lift = Math.sin(C(u / 3) * Math.PI) * 120 + (u > 3 ? Math.sin(C((u - 4) / 3) * Math.PI) * 100 : 0);
  return (<g><DishView t={COOK.card + 1} z={lerp(1.75, 1.95, u / 8)} cx={0} cy={0} rot={10 + u * 2} sauce={1} garnish={1} m={4} />
    <g transform={`translate(560,${900 - lift})`}><path d="M-10,0 Q-4,60 -14,140 M12,0 Q20,70 8,150" stroke="#f0d890" strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d="M-30,-10 L-170,-520 M14,-14 L-110,-530" stroke="#3a2416" strokeWidth={18} strokeLinecap="round" /></g>
    {[0, 1, 2].map(i => { const k = (u * .6 + i * .33) % 1; return <path key={i} d={`M${480 + i * 50},${820 - lift - k * 80} q20,-40 0,-80 q-20,-40 0,-80`} stroke="#fff" strokeWidth={10} fill="none" opacity={.2 * (1 - k)} />; })}</g>); };
const DISHES: [string, React.FC<{ u: number }>, string][] = [['ДЕГУСТАЦИЯ', UdonTaste, '#3a2a22'], ['СТЕЙК', Steak, '#2a2a2e'], ['РОЛЛЫ', Sushi, '#3a3020'], ['БЛИНЫ', Pancakes, '#4a3a2a'],
  ['ПИЦЦА', Pizza, '#2a1e16'], ['ПЛОВ', Plov, '#2a1a10'], ['ТОРТ', Cake, '#4a3a40'], ['САЛАТ', Salad, '#2a3a2a'], ['ШАШЛЫК', Shashlik, '#140e0c']];
export const CookTV: React.FC<{ t: number }> = ({ t }) => {
  const SEG = 8, T0 = 21; const k = Math.max(0, t - T0); const i = Math.min(DISHES.length - 1, Math.floor(k / SEG)); const u = k - i * SEG;
  const [name, D, bg] = DISHES[i];
  return (<svg width={268} height={190} viewBox="0 580 1080 760" preserveAspectRatio="xMidYMid slice"><rect x={0} y={580} width={1080} height={760} fill={bg} />
    <g transform={`translate(540,960) scale(${1 + u * .012}) rotate(${(i % 2 ? -1 : 1) * u * .6}) translate(-540,-960)`}><D u={u} /></g>
    <rect x={40} y={1220} width={420} height={70} rx={6} fill="#120e0a" opacity={.85} /><rect x={40} y={1220} width={10} height={70} fill="#c9a45a" />
    <text x={70} y={1268} fontFamily="Mont" fontWeight={800} fontSize={34} fill="#c9a45a" letterSpacing={3}>{name}</text>
    {u < .2 && <rect x={0} y={580} width={1080} height={760} fill="#fff" opacity={(.2 - u) * 3} />}</svg>);
};

// ── v17 (правка: «перед общим планом — детальнее доширак, его содержимое, зум-аут на общий»): стакан сверху, кипяток только залит —
// кудрявая лапша, кубики моркови, кольца лука, капуста, соевые кусочки, капли масла, перец; вилка; крышка отогнута. Камера отъезжает.
const DN = Array.from({ length: 26 }, (_, i) => { const a = RND(i + 200) * 6.28, r = 20 + Math.sqrt(RND(i + 210)) * 190, L = 70 + RND(i + 220) * 60, an = RND(i + 230) * 360;
  let d = ''; for (let j = 0; j <= 16; j++) { const x = -L + 2 * L * j / 16, y = Math.sin(j * 1.9 + i) * 9; d += (j ? ' L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); } return { x: Math.cos(a) * r, y: Math.sin(a) * r, an, d }; });
const BITS = Array.from({ length: 46 }, (_, i) => { const a = RND(i + 300) * 6.28, r = 20 + Math.sqrt(RND(i + 310)) * 200; return { x: Math.cos(a) * r, y: Math.sin(a) * r, k: i % 5, rot: RND(i + 320) * 360, s: .8 + RND(i + 330) * .5 }; });
// v18: «не сверху — зумом от общего, крупно и детальнее доширак, потом зум-аут; без листка и надписи». Стакан сбоку-сверху (3/4), без текста
const NOOD = Array.from({ length: 46 }, (_, i) => { const y0 = -80 + (i * 37 % 170), x0 = -300 + (i * 53 % 600), ph = i * 1.7, len = 120 + (i * 29 % 140);
  let d = ''; for (let k = 0; k <= 14; k++) { const u = k / 14, x = x0 + u * len * Math.cos(i), y = y0 + u * len * .32 * Math.sin(i * .7) + Math.sin(u * 9 + ph) * 12; d += (k ? ' L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); } return d; });
export const CupMacro: React.FC<{ t: number }> = ({ t }) => {
  const stir = t * 1.6; const lift = .5 + .5 * Math.sin(t * 2.2); const fx = 120 + Math.sin(stir) * 26, fy = -40 - lift * 30;
  const RX = 330, RY = 112, CY = 860, BY = 1480, BRX = 236;
  const body = `M${540 - RX},${CY} L${540 - BRX},${BY} A${BRX},64 0 0 0 ${540 + BRX},${BY} L${540 + RX},${CY}Z`;
  const wAt = (y: number) => lerp(RX, BRX, (y - CY) / (BY - CY)); const ryAt = (y: number) => lerp(RY, 64, (y - CY) / (BY - CY));
  const band = (y1: number, y2: number) => `M${540 - wAt(y1)},${y1} A${wAt(y1)},${ryAt(y1)} 0 0 0 ${540 + wAt(y1)},${y1} L${540 + wAt(y2)},${y2} A${wAt(y2)},${ryAt(y2)} 0 0 1 ${540 - wAt(y2)},${y2}Z`;
  return (<g>
    <defs>
      <linearGradient id="cmBody" x1="0" x2="1"><stop offset="0" stopColor="#5e0f0c" /><stop offset=".22" stopColor="#c72a1e" /><stop offset=".36" stopColor="#ee5a3e" /><stop offset=".55" stopColor="#c02418" /><stop offset="1" stopColor="#4a0a08" /></linearGradient>
      <linearGradient id="cmBand" x1="0" x2="1"><stop offset="0" stopColor="#7a5a08" /><stop offset=".3" stopColor="#f2c230" /><stop offset=".4" stopColor="#ffe27a" /><stop offset=".6" stopColor="#e2ae1c" /><stop offset="1" stopColor="#6a4c06" /></linearGradient>
      <radialGradient id="cmBroth" cx=".42" cy=".4" r=".7"><stop offset="0" stopColor="#f3b25a" /><stop offset=".6" stopColor="#d4862e" /><stop offset="1" stopColor="#8e4a14" /></radialGradient>
      <clipPath id="cmIn"><ellipse cx={540} cy={CY} rx={RX - 16} ry={RY - 8} /></clipPath>
      <linearGradient id="cmFoil" x1="0" x2="1"><stop offset="0" stopColor="#8d9096" /><stop offset=".5" stopColor="#eef0f2" /><stop offset="1" stopColor="#9a9da3" /></linearGradient>
    </defs>
    {/* тень на столе */}
    <ellipse cx={560} cy={BY + 20} rx={330} ry={70} fill="#000" opacity={.5} style={{ filter: 'blur(22px)' }} />
    {/* крышка-фольга: надорвана наполовину и отогнута назад, низкая (v18: «не стакан за стаканом») */}
    <path d={`M${540 - 40},${CY - 104} Q${540 + 120},${CY - 112} ${540 + 290},${CY - 50} L${540 + 330},${CY - 170} Q${540 + 160},${CY - 230} ${540 + 10},${CY - 200}Z`} fill="url(#cmFoil)" />
    <path d={`M${540 + 10},${CY - 198} Q${540 + 160},${CY - 228} ${540 + 330},${CY - 168} Q${540 + 345},${CY - 196} ${540 + 320},${CY - 206} Q${540 + 160},${CY - 258} ${540 + 4},${CY - 228}Z`} fill="#c9ccd1" />
    <path d={`M${540 + 20},${CY - 214} Q${540 + 160},${CY - 240} ${540 + 315},${CY - 190}`} stroke="#fff" strokeWidth={4} opacity={.6} fill="none" />
    {/* стакан */}
    <path d={body} fill="url(#cmBody)" />
    <path d={band(1010, 1150)} fill="url(#cmBand)" />
    <path d={band(1172, 1190)} fill="url(#cmBand)" opacity={.85} />
    <path id="cmArc" d={`M${540 - wAt(1119) * .85},${1119 + ryAt(1119) * .527} A${wAt(1119)},${ryAt(1119)} 0 0 0 ${540 + wAt(1119) * .85},${1119 + ryAt(1119) * .527}`} fill="none" />{/* v18c: надпись по центру жёлтой полосы и по её изгибу */}
    <text fontFamily="Unb" fontWeight={900} fontSize={66} fill="#8a1016" letterSpacing={3}><textPath href="#cmArc" startOffset="50%" textAnchor="middle">ДОШИРАК</textPath></text>
    <path d={band(1290, 1300)} fill="#2a0604" opacity={.35} />
    {/* рифление и капли конденсата */}
    {Array.from({ length: 9 }, (_, i) => { const u = (i + .5) / 9 - .5; return <line key={i} x1={540 + u * 2 * RX * .98} y1={CY + 30} x2={540 + u * 2 * BRX * .98} y2={BY - 10} stroke="#000" strokeOpacity={.08} strokeWidth={4} />; })}
    {Array.from({ length: 14 }, (_, i) => { const y = 930 + (i * 83 % 520), x = 540 + (((i * 67) % 100) / 100 - .5) * 2 * wAt(y) * .8; return <g key={i}><ellipse cx={x} cy={y} rx={6} ry={9} fill="#fff" opacity={.22} /><circle cx={x - 2} cy={y - 3} r={2} fill="#fff" opacity={.7} /></g>; })}
    {/* блик по стакану */}
    <path d={`M${540 - RX * .55},${CY + 20} L${540 - BRX * .55},${BY - 20}`} stroke="#fff" strokeWidth={22} strokeOpacity={.18} strokeLinecap="round" />
    {/* ободок */}
    <ellipse cx={540} cy={CY} rx={RX} ry={RY} fill="#f4ede2" />
    <ellipse cx={540} cy={CY} rx={RX - 10} ry={RY - 5} fill="#3a1608" />
    {/* содержимое */}
    <g clipPath="url(#cmIn)"><rect x={180} y={CY - 140} width={720} height={280} fill="url(#cmBroth)" />
      <g transform={`translate(540,${CY + 6}) scale(1,.62)`}>
        {NOOD.map((d, i) => <g key={i}><path d={d} stroke="#a8641e" strokeWidth={13} fill="none" strokeLinecap="round" opacity={.55} /><path d={d} stroke={i % 3 ? '#f6d58c' : '#efc670'} strokeWidth={9} fill="none" strokeLinecap="round" /><path d={d} stroke="#fff6d8" strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={.55} transform="translate(-2,-3)" /></g>)}
        {[[-180, -40], [-60, 70], [90, -70], [200, 40], [-240, 60], [40, 10], [150, 90]].map(([x, y], i) => <rect key={'c' + i} x={x} y={y} width={22} height={18} rx={4} fill="#ff8a2a" stroke="#c35a10" strokeWidth={2} transform={`rotate(${i * 37} ${x} ${y})`} />)}
        {[[-120, 20], [10, -90], [120, 30], [230, -40], [-210, -80], [-20, 100]].map(([x, y], i) => <circle key={'o' + i} cx={x} cy={y} r={13} fill="none" stroke="#5fae3a" strokeWidth={6} />)}
        {[[-90, -60], [170, -10], [-260, 0], [60, 80]].map(([x, y], i) => <path key={'k' + i} d={`M${x},${y} q20,-16 40,0 q-6,18 -40,0z`} fill="#d9e6b0" opacity={.9} />)}
        {[[-150, 90], [100, -30], [240, 80], [-30, -40]].map(([x, y], i) => <rect key={'s' + i} x={x} y={y} width={26} height={16} rx={6} fill="#7a4a22" />)}
        {[[-200, -20], [-40, 40], [130, -60], [210, 10], [0, -100], [-120, 110]].map(([x, y], i) => <g key={'d' + i}><ellipse cx={x} cy={y} rx={14 + i % 3 * 5} ry={10 + i % 2 * 4} fill="#ffcf6a" opacity={.6} /><ellipse cx={x - 4} cy={y - 3} rx={4} ry={2.5} fill="#fff" opacity={.8} /></g>)}
      </g>
      <ellipse cx={540} cy={CY - 70} rx={RX} ry={40} fill="#000" opacity={.35} style={{ filter: 'blur(14px)' }} />
    </g>
    {/* вилка: пластиковая, тусклая, утоплена в лапшу, едва поворачивается (v18: «вилка глаз колет») */}
    <g transform={`translate(${540 + 150 + Math.sin(stir) * 10},${CY - 10})`} opacity={.9}>
      <g transform={`rotate(${32 + Math.sin(stir) * 3})`}><rect x={-6} y={-230} width={12} height={220} rx={6} fill="#cbbfa8" /><rect x={-2} y={-222} width={3} height={200} fill="#e6dccb" opacity={.6} /></g>
      <ellipse cx={4} cy={6} rx={30} ry={12} fill="#e9c87a" opacity={.95} />
      <path d="M-24,4 q10,-12 22,-2 q12,-10 26,2" stroke="#f3d98e" strokeWidth={7} fill="none" strokeLinecap="round" />
    </g>
    {/* пар */}
    {Array.from({ length: 6 }, (_, i) => { const p = (t * .32 + i / 6) % 1; const x = 400 + i * 50 + Math.sin(p * 6 + i) * 40; return <path key={i} d={`M${x},${CY - 40 - p * 520} q${30},-70 0,-140 q-30,-70 0,-140`} stroke="#fff" strokeWidth={26 + p * 30} fill="none" strokeLinecap="round" opacity={.16 * Math.sin(p * Math.PI)} style={{ filter: 'blur(12px)' }} />; })}
  </g>);
};
export const DoshMacro: React.FC<{ t: number; T: number; dur: number; bg?: number }> = ({ t, dur, bg = 1 }) => {
  const z = lerp(1.06, 1, ease(t, 0, dur, io)); const dx = Math.sin(t * .8) * 10;
  return (<AbsoluteFill style={{ background: bg >= 1 ? '#160e0a' : 'transparent' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920} overflow="visible">
    <defs><radialGradient id="cmBg" cx=".5" cy=".38" r=".8"><stop offset="0" stopColor="#4a2e1c" /><stop offset="1" stopColor="#0e0806" /></radialGradient>
      <linearGradient id="cmTable" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6b4426" /><stop offset="1" stopColor="#2a180c" /></linearGradient></defs>
    <g opacity={bg}><rect width={1080} height={1920} fill="url(#cmBg)" />
    {[[180, 420, 70, '#ffcf8a'], [860, 300, 90, '#ffd9a0'], [720, 560, 50, '#8ab4ff'], [300, 700, 60, '#ffe0b0'], [960, 760, 40, '#ffb070']].map(([x, y, r, c], i) => <circle key={i} cx={x as number} cy={y as number} r={r as number} fill={c as string} opacity={.18} style={{ filter: 'blur(18px)' }} />)}
    <path d="M0,1380 L1080,1360 L1080,1920 L0,1920Z" fill="url(#cmTable)" />
    {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M0,${1420 + i * 52} Q540,${1400 + i * 54} 1080,${1410 + i * 50}`} stroke="#000" strokeOpacity={.12} strokeWidth={3} fill="none" />)}</g>
    <g transform={`translate(${540 + dx},960) scale(${z}) translate(-540,-1080)`}><CupMacro t={t} /></g>{/* v18b: жёлтая полоса — по центру кадра */}
    <rect width={1080} height={1920} fill="url(#cmBg)" opacity={.25 * bg} />
  </svg></AbsoluteFill>);
};
