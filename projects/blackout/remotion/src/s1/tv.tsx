// «Блэкаут» с.1 v6 — содержимое телевизора (холст 1080×760): той-шоу, студия с диктором, видео очевидцев, карта фронта.
import { fit, textW } from './fit';
import GEO from './geo.json';
import React from 'react';
import { clamp, lerp, mix, noise, win, ease, io } from '../anim';
import { Person } from './rig';

const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const TVW = 1080, TVH = 760;

// v11: вечерний той по ТВ — банкетный зал: LED-стена с шаныраком и казахским орнаментом, гирлянды, тамада с микрофоном,
// невеста в белом с саукеле и вуалью, жених в золотом шапане и калпаке, гости танцуют у круглых столов, конфетти; логотип канала
const Orn: React.FC<{ x: number; y: number; s?: number; c: string }> = ({ x, y, s = 1, c }) => (<g transform={`translate(${x},${y}) scale(${s})`} fill="none" stroke={c} strokeWidth={5} strokeLinecap="round">
  <path d="M0,0 C-10,-30 -40,-34 -46,-12 C-50,4 -32,10 -24,0" /><path d="M0,0 C10,-30 40,-34 46,-12 C50,4 32,10 24,0" /><path d="M0,0 L0,30 M-12,30 L12,30" /></g>);
const Guest: React.FC<{ x: number; y: number; c: string; t: number; i: number; s?: number }> = ({ x, y, c, t, i, s = 1 }) => {
  const b = Math.abs(Math.sin(t * 5 + i * 1.7)) * 10, a = Math.sin(t * 5 + i) * 30;
  return (<g transform={`translate(${x},${y - b}) scale(${s})`}>
    <path d={`M-14,-70 L${-50},${-130 + a} M14,-70 L50,${-128 - a}`} stroke={c} strokeWidth={14} strokeLinecap="round" />
    <path d="M-26,-80 Q0,-92 26,-80 L34,10 L-34,10Z" fill={c} /><circle cy={-104} r={20} fill="#e0b48a" /><path d="M-20,-110 Q0,-132 20,-110 Q14,-122 0,-124 Q-14,-122 -20,-110Z" fill="#1a1012" /></g>);
};
// v11: накрытый стол — белая скатерть с бахромой, бешбармак, баурсаки горкой, фрукты, чайник с пиалами, сок/лимонад, бутылка, салфетки
const Dastarkhan: React.FC<{ x: number; y: number; v: number; t: number }> = ({ x, y, v }) => {
  const plate = (px: number, py: number, r: number, food: React.ReactNode) => <g transform={`translate(${px},${py})`}><ellipse rx={r} ry={r * .32} fill="#e8e2d8" /><ellipse rx={r * .78} ry={r * .24} fill="#fff" stroke="#3a6ad1" strokeWidth={1.5} />{food}</g>;
  const bes = <g><ellipse rx={30} ry={8} fill="#f0dca0" /><path d="M-22,-2 q8,-6 16,0 q8,-6 16,0 M-18,3 q8,-5 14,0 q8,-5 14,0" stroke="#d8bc70" strokeWidth={2} fill="none" /><ellipse cx={-6} cy={-6} rx={12} ry={7} fill="#8a4a2a" /><ellipse cx={10} cy={-5} rx={10} ry={6} fill="#a05a32" /><path d="M-14,-8 l6,-2 M6,-8 l6,-2" stroke="#3a8a3a" strokeWidth={2} /></g>;
  const baursak = <g>{[[-18, 0], [-6, 0], [6, 0], [18, 0], [-12, -8], [0, -8], [12, -8], [-6, -16], [6, -16], [0, -23]].map(([bx, by], i) => <g key={i}><rect x={bx - 7} y={by - 7} width={14} height={12} rx={5} fill="#d89a3a" /><rect x={bx - 5} y={by - 6} width={7} height={4} rx={2} fill="#f2c870" /></g>)}</g>;
  const fruit = <g><ellipse cx={-12} cy={-4} rx={10} ry={9} fill="#c42a2a" /><ellipse cx={-15} cy={-8} rx={3} ry={2} fill="#fff" opacity={.5} /><circle cx={8} cy={-5} r={9} fill="#f08a1a" />
    {[[20, -10], [26, -6], [22, -2], [28, -12], [24, -16]].map(([gx, gy], i) => <circle key={i} cx={gx} cy={gy} r={4} fill="#6a3a8a" />)}<path d="M-4,-12 q14,-10 26,-4" stroke="#3a7a2a" strokeWidth={2} fill="none" /></g>;
  const glass = (gx: number, col: string) => <g transform={`translate(${gx},-2)`}><path d="M-6,-24 L6,-24 L5,0 L-5,0Z" fill="#dfeaf2" opacity={.55} /><path d="M-5.5,-14 L5.5,-14 L5,0 L-5,0Z" fill={col} opacity={.85} /><path d="M-4,-22 L-4,-2" stroke="#fff" strokeWidth={1.5} opacity={.7} /></g>;
  const teapot = <g transform="translate(0,-4)"><ellipse rx={16} ry={14} fill="#f4f0ea" /><path d="M-4,-14 L4,-14 L3,-19 L-3,-19Z" fill="#3a6ad1" /><path d="M14,-4 q12,-4 14,-14" stroke="#f4f0ea" strokeWidth={4} fill="none" /><path d="M-15,-6 q-10,2 -6,10" stroke="#f4f0ea" strokeWidth={3} fill="none" /><path d="M-10,-2 q10,6 20,0" stroke="#3a6ad1" strokeWidth={2.5} fill="none" /><circle cx={0} cy={2} r={3} fill="#c4202e" /></g>;
  const piala = (px: number) => <g transform={`translate(${px},0)`}><path d="M-8,-8 L8,-8 Q7,2 0,2 Q-7,2 -8,-8Z" fill="#f4f0ea" /><path d="M-8,-6 L8,-6" stroke="#3a6ad1" strokeWidth={2} /></g>;
  const bottle = (bx: number, col: string) => <g transform={`translate(${bx},-4)`}><rect x={-7} y={-34} width={14} height={34} rx={4} fill={col} opacity={.9} /><rect x={-3} y={-46} width={6} height={13} fill={col} /><rect x={-7} y={-22} width={14} height={10} fill="#f4f0ea" /><path d="M-4,-32 L-4,-4" stroke="#fff" strokeWidth={1.5} opacity={.5} /></g>;
  return (<g transform={`translate(${x},${y})`}>
    <ellipse rx={150} ry={30} fill="#f7f1e6" /><path d="M-150,0 L-150,34 L150,34 L150,0 A150,30 0 0,1 -150,0Z" fill="#e2d6c2" />
    <path d={`M-150,34 ${Array.from({ length: 30 }, (_, k) => `L${-150 + k * 10 + 5},40 L${-150 + k * 10 + 10},34`).join(' ')}`} fill="#E8C060" />
    <path d="M-150,10 Q0,26 150,10" stroke="#c42a3a" strokeWidth={3} fill="none" opacity={.6} />
    {v === 1 ? <>{plate(0, 4, 56, bes)}{plate(-92, -6, 30, baursak)}{plate(92, -6, 30, fruit)}{glass(-50, '#e8601a')}{glass(52, '#c42a5a')}{bottle(124, '#2a7a3a')}{bottle(-124, '#d86a1a')}</>
      : v === 0 ? <>{plate(-50, 0, 40, baursak)}{plate(48, 0, 40, fruit)}{teapot}{piala(-110)}{piala(110)}{glass(-4, '#f0c040')}{bottle(130, '#c42a2a')}</>
      : <>{plate(-46, 2, 42, bes)}{plate(54, -2, 36, baursak)}<g transform="translate(120,-2)">{teapot}</g>{piala(-110)}{piala(-80)}{glass(8, '#e8601a')}{bottle(-128, '#2a5ac4')}</>}
    <path d="M-120,14 l14,-6 l4,8Z M100,16 l14,-6 l4,8Z" fill="#f4f0ea" opacity={.9} />
  </g>);
};

export const ToyShow: React.FC<{ t: number }> = ({ t }) => (<g>
  <defs><linearGradient id="tyBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a0a3a" /><stop offset=".6" stopColor="#5a1030" /><stop offset="1" stopColor="#1a0614" /></linearGradient>
    <radialGradient id="tyLed" cx=".5" cy=".45" r=".6"><stop offset="0" stopColor="#ffcf6a" /><stop offset=".55" stopColor="#d0602a" /><stop offset="1" stopColor="#5a1030" /></radialGradient>
    <linearGradient id="tyGold" x1="0" x2="1"><stop offset="0" stopColor="#8a5a14" /><stop offset=".5" stopColor="#ffe08a" /><stop offset="1" stopColor="#8a5a14" /></linearGradient>
    <radialGradient id="tySpot" cx=".5" cy="1" r=".8"><stop offset="0" stopColor="#fff6d8" stopOpacity={.55} /><stop offset="1" stopColor="#fff6d8" stopOpacity={0} /></radialGradient></defs>
  <rect width={TVW} height={TVH} fill="url(#tyBg)" />
  {/* LED-стена: шанырак (купол юрты) — круг со спицами, вращается медленно */}
  <rect x={220} y={40} width={640} height={400} rx={10} fill="url(#tyLed)" />
  <g transform={`translate(540,230) rotate(${t * 8})`}><circle r={150} fill="none" stroke="#ffe7a8" strokeWidth={14} opacity={.9} /><circle r={60} fill="none" stroke="#ffe7a8" strokeWidth={10} />
    {Array.from({ length: 8 }, (_, i) => { const q = i / 8 * Math.PI * 2; return <path key={i} d={`M${Math.cos(q) * 60},${Math.sin(q) * 60} L${Math.cos(q) * 150},${Math.sin(q) * 150}`} stroke="#ffe7a8" strokeWidth={8} />; })}
    {Array.from({ length: 4 }, (_, i) => <path key={'c' + i} d="M-60,0 Q0,-40 60,0 M-60,0 Q0,40 60,0" transform={`rotate(${i * 45})`} stroke="#ffe7a8" strokeWidth={5} fill="none" opacity={.7} />)}</g>
  {/* золотая рамка-орнамент по краям сцены */}
  <rect x={210} y={30} width={660} height={420} rx={14} fill="none" stroke="url(#tyGold)" strokeWidth={10} />
  {[260, 400, 540, 680, 820].map(x => <Orn key={x} x={x} y={470} s={.8} c="#e8c060" />)}
  {/* гирлянды-бокэ */}
  {Array.from({ length: 22 }, (_, i) => { const x = 20 + i * 50, y = 28 + Math.sin(i * .9) * 18 + (i % 2) * 14; return <g key={i}><circle cx={x} cy={y} r={14} fill="#ffd77a" opacity={.25 + .25 * Math.sin(t * 4 + i)} /><circle cx={x} cy={y} r={5} fill="#fff4c8" /></g>; })}
  {/* прожекторы */}
  {[0, 1, 2, 3].map(i => <path key={i} d={`M${150 + i * 260},0 L${60 + i * 260 + Math.sin(t * 1.6 + i) * 120},${TVH} L${260 + i * 260 + Math.sin(t * 1.6 + i) * 120},${TVH}Z`} fill={['#ff5ad1', '#ffd23a', '#5ad1ff', '#ffd23a'][i]} opacity={.1} />)}
  {/* сцена-подиум */}
  <path d={`M120,520 L960,520 L1020,600 L60,600Z`} fill="#3a0c22" /><rect x={60} y={600} width={960} height={14} fill="url(#tyGold)" />
  <ellipse cx={540} cy={560} rx={380} ry={50} fill="url(#tySpot)" />
  {/* v11: тамада, невеста в саукеле, жених в калпаке и гости — тем же ригом, что герои сериала */}
  <Person who="tamada" x={300} y={196} s={.34} t={t} expr="grin" talk seed={7} look={[.4, 0]} arms={[{ hand: [-120, 520], pose: 'relaxed' }, { hand: [118, 200 + Math.sin(t * 3) * 6], pose: 'remote_grip', hint: [1, .6], wrist: -30, item: <g transform="rotate(180)"><rect x={-16} y={-40} width={32} height={130} rx={12} fill="#1e1e24" /><rect x={-17} y={-40} width={34} height={14} fill="#c8c8cc" /><circle cy={-66} r={36} fill="#8a8a92" /><circle cy={-66} r={36} fill="none" stroke="#5a5a62" strokeWidth={4} /><path d="M-30,-66 L30,-66 M-22,-88 L22,-88 M-22,-44 L22,-44" stroke="#5a5a62" strokeWidth={3} /><circle cx={-12} cy={-80} r={9} fill="#fff" opacity={.5} /></g> }]} />
  <Person who="bride" x={540} y={196} s={.34} t={t} expr="smile" seed={8} look={[0, .2]} arms={[{ hand: [-60, 430], pose: 'relaxed' }, { hand: [60, 430], pose: 'relaxed' }]} />
  {/* пышное платье невесты колоколом */}<g transform="translate(540,196) scale(.34)"><path d="M-100,470 Q-150,800 -260,1160 Q0,1210 260,1160 Q150,800 100,470Z" fill="#fbf7f2" /><path d="M0,470 Q100,800 260,1160 Q120,1190 60,1180Z" fill="#e6dccf" />
    {[-150, -60, 40, 140].map(x => <circle key={x} cx={x} cy={1100} r={10} fill="#e8c060" />)}<path d="M-100,470 L100,470" stroke="#e8c060" strokeWidth={14} /></g>
  <Person who="groom" x={720} y={190} s={.35} t={t} expr="smile" seed={9} hx={-.2} look={[-.4, .1]} arms={[{ hand: [-110, 400], pose: 'relaxed' }, { hand: [130, 520], pose: 'relaxed' }]} />
  {/* гости у столов на переднем плане — по пояс, танцуют руками */}
  {(['g5', 'g2', 'g3', 'g4', 'g1', 'g6'] as const).map((w, i) => { const x = 90 + i * 180, up = Math.sin(t * 5 + i * 1.3); const bob = Math.abs(Math.sin(t * 5 + i)) * 10;
    return <Person key={i} who={w} x={x} y={560 - bob} s={.3} t={t} expr="grin" seed={20 + i} hx={(i % 2 ? .3 : -.3)} look={[0, -.3]}
      arms={[{ hand: [-160, -80 + up * 60], pose: 'open_palm', hint: [-1, .4] }, { hand: [160, -80 - up * 60], pose: 'open_palm', hint: [1, .4] }]} />; })}
  {[180, 540, 900].map((x, i) => <Dastarkhan key={x} x={x} y={740} v={i} t={t} />)}
  {/* конфетти */}
  {Array.from({ length: 40 }, (_, i) => { const p = (t * .35 + hash(i)) % 1; const x = hash(i + 9) * TVW + Math.sin(t * 3 + i) * 20; return <rect key={i} x={x} y={p * TVH} width={10} height={5} fill={['#ffd23a', '#ff5ad1', '#5ad1ff', '#fff'][i % 4]} transform={`rotate(${t * 200 + i * 40} ${x} ${p * TVH})`} opacity={.9} />; })}
  {/* логотип канала и плашка */}
  <g transform="translate(36,34)"><rect width={190} height={64} rx={12} fill="#000" opacity={.45} /><text x={95} y={44} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={fit('ТОЙ-ШОУ', 'Unb', 900, 34, 170, 'toy')} fill="url(#tyGold)">ТОЙ-ШОУ</text></g>
</g>);

// плашка «ЭКСТРЕННЫЙ ВЫПУСК» + бегущая строка
// v10: плашка «экстренно» с тревогой: пульс красного, бегущая «опасная» лента, блик, мигающий LIVE и «СРОЧНО»
// v14: panic — паника в графике: бегущая строка ×2,6, плашка мигает белым/красным, СРОЧНО чаще
export const Lower: React.FC<{ t: number; ticker?: string; title?: string; panic?: number }> = ({ t, ticker = 'АНОМАЛЬНЫЕ ГРОЗЫ · ОТКЛЮЧЕНИЯ СВЕТА В ЕВРОПЕ · ВОЛГОГРАД · ЮГ РОССИИ · КАВКАЗ · ', title = 'ЭКСТРЕННЫЙ ВЫПУСК', panic = 0 }) => {
  const pulse = .5 + .5 * Math.sin(t * (7 + panic * 12)); const sweep = ((t * (.45 + panic)) % 1.4) * TVW * 1.2 - 200; const blink = Math.floor(t * (2.5 + panic * 5)) % 2 === 0; const tsp = 220 * (1 + panic * 1.6);
  const fs = fit(title, 'Unb', 900, 52, TVW - 190 - 200 - 16, 'Lower'); // заголовок не вылезает за плашку
  return (<g>
    <defs><clipPath id="lwC"><rect y={560} width={TVW} height={110} /></clipPath><pattern id="lwHz" width={40} height={22} patternUnits="userSpaceOnUse" patternTransform={`translate(${-t * 80},0) skewX(-35)`}><rect width={20} height={22} fill="#ffd23a" /><rect x={20} width={20} height={22} fill="#111" /></pattern></defs>
    <rect y={538} width={TVW} height={22} fill="url(#lwHz)" />
    <rect y={560} width={TVW} height={110} fill="#c4161c" /><rect y={560} width={TVW} height={110} fill={panic && !blink ? '#fff' : '#ff3a3a'} opacity={panic && !blink ? .22 : .35 * pulse} />
    <g clipPath="url(#lwC)"><rect x={sweep} y={540} width={120} height={150} fill="#fff" opacity={.18} transform={`skewX(-20)`} /></g>
    <rect x={20} y={578} width={150} height={74} rx={8} fill={blink ? '#fff' : '#ffd23a'} /><text x={95} y={628} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={Math.min(26, fit('СРОЧНО', 'Unb', 900, 30, 126, 'srochno'))} textLength={122} lengthAdjust="spacingAndGlyphs" fill="#c4161c">СРОЧНО</text>
    <text x={190} y={634} fontFamily="Unb" fontWeight={900} fontSize={fs} fill="#fff">{title}</text>
    <rect x={TVW - 180} y={580} width={140} height={70} fill="#fff" /><circle cx={TVW - 152} cy={615} r={11} fill="#c4161c" opacity={blink ? 1 : .25} /><text x={TVW - 98} y={628} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={fit('LIVE', 'Unb', 900, 30, 80, 'live')} fill="#c4161c">LIVE</text>
    <rect y={670} width={TVW} height={90} fill="#0b0e18" /><rect x={60} y={676} width={140} height={60} rx={8} fill="#ffd23a" /><text x={130} y={718} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={32} fill="#0b0e18">20:02</text>
    <svg x={214} y={670} width={TVW - 214 - 60} height={90}><text x={TVW - (t * tsp) % 2600} y={60} fontFamily="Int" fontWeight={800} fontSize={44} fill="#ffd23a">{ticker + ticker}</text></svg>
  </g>); };

// студия: диктор за столом
export const Studio: React.FC<{ t: number; talk?: boolean; expr?: any; paper?: number; look?: [number, number]; sh?: number }> = ({ t, talk, expr = 'neutral', paper = 0, look, sh = 0 }) => (<g>
  <defs><radialGradient id="stBg" cx=".5" cy=".4" r=".8"><stop offset="0" stopColor="#2a4a9a" /><stop offset="1" stopColor="#060c24" /></radialGradient></defs>
  <rect width={TVW} height={TVH} fill="url(#stBg)" />
  {Array.from({ length: 9 }, (_, i) => <rect key={i} x={((i * 130 + t * 40) % 1170) - 40} y={0} width={4 + (i % 3) * 3} height={TVH} fill="#5a8aff" opacity={.12 + .06 * Math.sin(t * 2 + i)} />)}
  {/* тревога: красный пульс по краям студии, радар вращается */}
  <rect width={TVW} height={TVH} fill="url(#stAl)" opacity={.55 + .45 * Math.sin(t * 6)} />
  <defs><radialGradient id="stAl" cx=".5" cy=".45" r=".75"><stop offset=".55" stopColor="#ff1a2a" stopOpacity={0} /><stop offset="1" stopColor="#ff1a2a" stopOpacity={.45} /></radialGradient></defs>
  <g transform="translate(820,240)"><circle r={150} fill="none" stroke="#5a8aff" strokeWidth={6} opacity={.4} /><circle r={95} fill="none" stroke="#5a8aff" strokeWidth={3} opacity={.3} />
    <path d="M-120,0 L120,0 M0,-120 L0,120" stroke="#5a8aff" strokeWidth={3} opacity={.3} />
    <g transform={`rotate(${t * 120})`}><path d="M0,0 L150,0 A150,150 0 0 0 106,-106Z" fill="#5a8aff" opacity={.25} /></g>
    {[[60, -40], [-70, 50], [30, 90]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill="#ff4a4a" opacity={.5 + .5 * Math.sin(t * 5 + i * 2)} />)}</g>
  <Person who="anchor" x={430 + noise('as', t, 11) * 16 * sh} y={250 + noise('at', t, 11) * 8 * sh + Math.sin(t * 9) * 3 * sh} s={.8} t={t} talk={talk} expr={expr} look={look} L={{ tv: 0 }} seed={4}
    arms={[{ hand: [-110, 420], pose: 'relaxed', view: 'back' }, { hand: [lerp(120, 50, paper), lerp(430, 280, paper)], pose: paper > 0 ? 'paper_grip' : 'relaxed', view: paper > 0 ? undefined : 'back', item: paper > 0 ? 'paper' : undefined }]} />
  <path d="M0,520 L1080,520 L1080,760 L0,760Z" fill="#0d1a3a" /><path d="M0,520 L1080,520" stroke="#5a8aff" strokeWidth={4} opacity={.6} />
  {paper > 0 && paper < 1 && <g transform={`translate(${lerp(1100, 640, paper)},${lerp(300, 400, paper)})`}><rect x={-60} y={-80} width={120} height={160} fill="#f4f1ea" /><ellipse cx={80} cy={0} rx={60} ry={30} fill="#d8a080" /></g>}
</g>);

// видео очевидцев: тёмная улица европейского города, мигалки, зарево, бегущие силуэты, тряска
export const Footage: React.FC<{ t: number }> = ({ t }) => { const sx = noise('fx', t, 5) * 16, sy = noise('fy', t, 5) * 12; const fl = Math.sin(t * 12) > 0;
  return (<g>
    <g transform={`translate(${sx},${sy}) scale(1.05)`}>
      <rect x={-40} y={-40} width={TVW + 80} height={TVH + 80} fill="#0a0c14" />
      <ellipse cx={720} cy={420} rx={420} ry={260} fill="#ff6a1a" opacity={.35 + .15 * Math.sin(t * 7)} />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${i * 140 - 40},${TVH} L${i * 140 - 40},${200 + hash(i) * 150} L${i * 140 + 60},${160 + hash(i) * 150} L${i * 140 + 100},${200 + hash(i) * 150} L${i * 140 + 100},${TVH}Z`} fill="#06070b" />)}
      {Array.from({ length: 6 }, (_, i) => <path key={'s' + i} d={`M${700 + i * 20},${420 - ((t * 120 + i * 60) % 420)} q30,-20 60,0`} stroke="#555" strokeWidth={30} opacity={.3} fill="none" />)}
      <rect x={180} y={520} width={300} height={90} rx={20} fill="#1a1c22" /><circle cx={260} cy={512} r={18} fill={fl ? '#2a6aff' : '#ff2a2a'} /><circle cx={300} cy={512} r={18} fill={fl ? '#ff2a2a' : '#2a6aff'} />
      <circle cx={280} cy={510} r={260} fill={fl ? '#2a6aff' : '#ff2a2a'} opacity={.18} />
      {Array.from({ length: 5 }, (_, i) => { const x = ((i * 230 + t * 160) % 1200) - 60; return <g key={'p' + i} transform={`translate(${x},${640})`} fill="#030305"><circle cy={-120} r={18} /><path d="M-18,-100 L18,-100 L22,-20 L-22,-20Z" /><path d={`M-10,-20 L${-20 + Math.sin(t * 14 + i) * 18},40 M10,-20 L${20 - Math.sin(t * 14 + i) * 18},40`} stroke="#030305" strokeWidth={12} /></g>; })}
      <path d="M0,600 L1080,560" stroke="#e8e0c0" strokeWidth={10} strokeDasharray="60 40" opacity={.3} />
    </g>
    <rect x={70} y={50} width={textW('● ОЧЕВИДЕЦ', 'Int', 800, 30) + 32} height={56} rx={6} fill="rgba(0,0,0,.6)" /><text x={86} y={90} fontFamily="Int" fontWeight={800} fontSize={30} fill="#fff">● ОЧЕВИДЕЦ</text>
    <text x={TVW - 76} y={90} textAnchor="end" fontFamily="Int" fontWeight={700} fontSize={28} fill="#fff" opacity={.8}>Европа · 19:41</text>
  </g>); };

// v10: карта по реальной географии (Natural Earth через world-atlas, ISC; проекция равнопромежуточная, 48° с.ш.) — geo.json
// front 0…1 — где фронт темноты (с запада); города — реальные координаты
const RU: Record<string, string> = { Russia: 'РОССИЯ', Kazakhstan: 'КАЗАХСТАН', Ukraine: 'УКРАИНА', Uzbekistan: 'УЗБЕКИСТАН', Turkmenistan: 'ТУРКМЕНИЯ', Mongolia: 'МОНГОЛИЯ', China: 'КИТАЙ', Belarus: 'БЕЛАРУСЬ', Iran: 'ИРАН', Turkey: 'ТУРЦИЯ', Kyrgyzstan: 'КИРГИЗИЯ' };
const LBL: [string, number, number, number][] = [['Russia', 560, 130, 34], ['Kazakhstan', 720, 412, 40], ['Ukraine', 160, 300, 24], ['Uzbekistan', 640, 500, 20], ['Belarus', 120, 175, 20], ['Mongolia', 1010, 300, 22], ['China', 1000, 560, 24], ['Iran', 520, 700, 22], ['Turkey', 150, 600, 22], ['Kyrgyzstan', 850, 530, 18]];
const CITIES = GEO.cities as [string, number, number][];
const LEFT = new Set(['Алматы', 'Волгоград']);
export const MapNews: React.FC<{ t: number; front: number; lightning?: boolean; arrow?: number; labels?: string[]; highlight?: string; offList?: string[] }> = ({ t, front, lightning = true, arrow = 0, labels, highlight, offList }) => {
  const fx = lerp(40, 1120, front);
  return (<g>
    <defs><linearGradient id="mnSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1830" /><stop offset="1" stopColor="#071022" /></linearGradient>
      <linearGradient id="mnKZ" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3a6fb0" /><stop offset="1" stopColor="#24497e" /></linearGradient>
      <filter id="mnGlow"><feGaussianBlur stdDeviation={6} /></filter>
      <linearGradient id="mnDark" x1="0" x2="1"><stop offset="0" stopColor="#010205" stopOpacity={.9} /><stop offset=".85" stopColor="#010205" stopOpacity={.86} /><stop offset="1" stopColor="#010205" stopOpacity={0} /></linearGradient></defs>
    <rect width={TVW} height={TVH} fill="url(#mnSea)" />
    {/* градусная сетка */}
    <g stroke="#2a4a7a" strokeWidth={1.2} opacity={.45}>{[30, 40, 50, 60, 70, 80].map(lo => { const x = (lo - 22) * .669 * 24.4; return <path key={lo} d={`M${x},0 L${x},${TVH}`} />; })}
      {[35, 40, 45, 50, 55, 60].map(la => { const y = (62 - la) * 24.4; return <path key={la} d={`M0,${y} L${TVW},${y}`} />; })}</g>
    {GEO.countries.map((c: any) => <path key={c.id + c.name} d={c.d} fill={c.name === 'Kazakhstan' ? 'url(#mnKZ)' : '#1a2f52'} stroke={c.name === 'Kazakhstan' ? 'none' : '#3a5a8a'} strokeWidth={1.4} strokeLinejoin="round" />)}
    {(() => { const kz = GEO.countries.find((c: any) => c.name === 'Kazakhstan')!; return <><path d={kz.d} fill="none" stroke="#7fb2ff" strokeWidth={10} opacity={.35 + .15 * Math.sin(t * 3)} filter="url(#mnGlow)" /><path d={kz.d} fill="none" stroke="#a9ccff" strokeWidth={3.5} strokeLinejoin="round" /></>; })()}
    <text x={452} y={455} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={18} fill="#5f86c0" letterSpacing={3} transform="rotate(-80 452 455)">КАСПИЙ</text>
    {LBL.map(([n, x, y, fs]) => <text key={n} x={x} y={y} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={fs} letterSpacing={fs > 30 ? 6 : 3} fill={n === 'Kazakhstan' ? '#dbe9ff' : '#6f8fbf'} opacity={n === 'Kazakhstan' ? .95 : .7}>{RU[n]}</text>)}
    {/* темнота к западу от фронта: мягкий край, пульсирующая кромка */}
    {!offList && <><rect x={-20} y={0} width={fx + 20} height={TVH} fill="url(#mnDark)" />
      <rect x={fx - 30} y={0} width={30} height={TVH} fill="#9fc8ff" opacity={.18 + .12 * Math.sin(t * 8)} /><path d={`M${fx},0 L${fx},${TVH}`} stroke="#cfe2ff" strokeWidth={3} strokeDasharray="18 10" strokeDashoffset={-t * 60} opacity={.9} /></>}
    {lightning && Array.from({ length: 3 }, (_, i) => { const on = Math.sin(t * 9 + i * 2.1) > .85; const y = 120 + i * 200; return on ? <path key={i} d={`M${fx - 20},${y} l-30,40 l20,10 l-40,60`} stroke="#fff" strokeWidth={4} fill="none" /> : null; })}
    {CITIES.map(([n, x, y]) => { const off = offList ? offList.includes(n) : x < fx; const show = !labels || labels.includes(n); const big = n === 'Алматы' || n === 'Астана'; const hl = n === highlight;
      return (<g key={n} opacity={show ? 1 : .35}>
        {hl && <circle cx={x} cy={y} r={20 + ((t * 40) % 40)} fill="none" stroke="#ff4a4a" strokeWidth={4} opacity={1 - ((t * 40) % 40) / 40} />}
        <circle cx={x} cy={y} r={hl ? 13 : big ? 11 : 9} fill={off ? '#333a4a' : '#ffd23a'} stroke={hl ? '#ff4a4a' : '#0d1d3a'} strokeWidth={hl ? 5 : 3} />{!off && <circle cx={x} cy={y} r={24} fill="#ffd23a" opacity={.22} />}
        <text x={LEFT.has(n) ? x - 18 : x + 16} y={y - 12} textAnchor={LEFT.has(n) ? 'end' : 'start'} fontFamily="Int" fontWeight={800} fontSize={big ? 34 : 28} fill={off ? '#8a90a0' : '#fff'} style={{ paintOrder: 'stroke' } as any} stroke="#081426" strokeWidth={7}>{n}</text></g>); })}
    {arrow > 0 && <g opacity={arrow}>{[0, 1, 2].map(i => { const ph = ((t * 1.6 + i / 3) % 1); const x = fx + 20 + ph * 220 * arrow; return <path key={i} d={`M${x},420 l30,26 l-30,26`} fill="none" stroke="#ff4a4a" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={Math.sin(ph * Math.PI)} />; })}
</g>}
  </g>); };
// v10: выключение как у кинескопа — картинка сжимается в яркую полосу, полоса — в точку, точка гаснет (collapse 0…1)
// v11: тот же старый кинескопный телевизор, что на кухне (серебристый корпус, выпуклый экран со скруглёнными углами,
// панель с динамиком и ручками снизу, рожки-антенна) — при наезде телевизор не «меняется на новый»
export const TvFrame: React.FC<{ children: React.ReactNode; x: number; y: number; s: number; on?: number; collapse?: number }> = ({ children, x, y, s, on = 1, collapse = 0 }) => {
  const c = collapse; const sy = c <= 0 ? 1 : c < .35 ? 1 - (c / .35) * .994 : .006, sx2 = c < .35 ? 1 : c < .65 ? 1 - (c - .35) / .3 * .985 : .015;
  const dot = c >= .65 ? 1 - (c - .65) / .35 : 0; const W = TVW, H = TVH;
  return (<g transform={`translate(${x},${y}) scale(${s})`}>
    <defs><linearGradient id="crtCase" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a9acb3" /><stop offset=".12" stopColor="#8d9098" /><stop offset=".85" stopColor="#6a6d75" /><stop offset="1" stopColor="#4a4c53" /></linearGradient>
      <clipPath id="crtClip"><rect width={W} height={H} rx={70} /></clipPath>
      <radialGradient id="crtVig" cx=".5" cy=".5" r=".72"><stop offset=".6" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={.6} /></radialGradient>
      <linearGradient id="crtGl" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={.14} /><stop offset=".4" stopColor="#fff" stopOpacity={0} /></linearGradient></defs>
    {/* рожки антенны */}
    <ellipse cx={W / 2} cy={-70} rx={70} ry={22} fill="#2a2b30" />
    <path d={`M${W / 2 - 20},-80 L${W / 2 - 230},-330 M${W / 2 + 20},-80 L${W / 2 + 200},-350`} stroke="#c3c7cf" strokeWidth={9} strokeLinecap="round" />
    <circle cx={W / 2 - 230} cy={-330} r={10} fill="#c3c7cf" /><circle cx={W / 2 + 200} cy={-350} r={10} fill="#c3c7cf" />
    {/* корпус */}
    <rect x={-70} y={-70} width={W + 140} height={H + 250} rx={46} fill="url(#crtCase)" /><rect x={-70} y={-70} width={W + 140} height={12} rx={6} fill="#fff" opacity={.25} />
    <rect x={-36} y={-36} width={W + 72} height={H + 72} rx={88} fill="#1c1d22" /><rect x={-36} y={-36} width={W + 72} height={H + 72} rx={88} fill="none" stroke="#000" strokeWidth={4} opacity={.5} />
    {/* панель: решётка динамика, ручки каналов, лампочка */}
    <g transform={`translate(0,${H + 60})`}>{Array.from({ length: 6 }, (_, i) => <rect key={i} x={20} y={12 + i * 18} width={560} height={8} rx={4} fill="#3a3c42" />)}
      {[W - 250, W - 110].map(cx => <g key={cx}><circle cx={cx} cy={58} r={46} fill="#2a2b30" /><circle cx={cx} cy={58} r={36} fill="#55585f" /><rect x={cx - 5} y={26} width={10} height={30} rx={4} fill="#c9ccd3" /></g>)}
      <circle cx={W - 370} cy={58} r={10} fill={on > 0 && c < .65 ? '#ff3a2a' : '#401010'} /></g>
    <svg x={0} y={0} width={W} height={H} viewBox={`0 0 ${W} ${H}`}><g clipPath="url(#crtClip)"><rect width={W} height={H} fill="#060709" />
      {c < .65 && <g transform={`translate(${W / 2},${H / 2}) scale(${sx2},${sy}) translate(${-W / 2},${-H / 2})`} opacity={on}>{children}
        {c > 0 && <rect width={W} height={H} fill="#eaf2ff" opacity={Math.min(1, c / .35)} />}</g>}
      {c > .3 && c < .65 && <rect x={W / 2 - W * sx2 / 2} y={H / 2 - 3} width={W * sx2} height={6} fill="#fff" />}
      {c > .3 && c < .65 && <rect x={W / 2 - W * sx2 / 2} y={H / 2 - 20} width={W * sx2} height={40} fill="#bcd6ff" opacity={.35} />}
      {dot > 0 && <><circle cx={W / 2} cy={H / 2} r={8} fill="#fff" opacity={dot} /><circle cx={W / 2} cy={H / 2} r={40} fill="#bcd6ff" opacity={.3 * dot} /></>}
      {Array.from({ length: 76 }, (_, i) => <rect key={i} y={i * 10} width={W} height={3} fill="#000" opacity={.12} />)}
      <rect width={W} height={H} fill="url(#crtVig)" /><rect width={W} height={H} fill="url(#crtGl)" /></g></svg>
  </g>); };

// v14: сбой картинки в эфире — сдвинутые полосы, цветные расслоения, «снег»; k — сила 0…1
export const Glitch: React.FC<{ t: number; k: number }> = ({ t, k }) => { const f = Math.floor(t * 30); const on = k > 0 && (hash(f * .37) < .18 + .3 * k);
  if (!on) return null; return (<g>{Array.from({ length: 5 }, (_, i) => { const y = hash(f + i * 7.1) * TVH, h = 8 + hash(f * 3 + i) * 70, dx = (hash(f + i * 1.3) - .5) * 160 * k;
    return <g key={i}><rect x={dx} y={y} width={TVW} height={h} fill={i % 2 ? '#00e5ff' : '#ff2050'} opacity={.28} style={{ mixBlendMode: 'screen' } as any} /><rect x={-dx} y={y + h * .4} width={TVW} height={h * .3} fill="#fff" opacity={.2} /></g>; })}
    <rect width={TVW} height={TVH} fill="#fff" opacity={.05 + .08 * hash(f)} /></g>); };
