// «Блэкаут» с.1 v6 — содержимое телевизора (холст 1080×760): той-шоу, студия с диктором, видео очевидцев, карта фронта.
import React from 'react';
import { clamp, lerp, mix, noise, win, ease, io } from '../anim';
import { Person } from './rig';

const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const TVW = 1080, TVH = 760;

// вечерний той: сцена, огни, танцующие силуэты
export const ToyShow: React.FC<{ t: number }> = ({ t }) => (<g>
  <rect width={TVW} height={TVH} fill="#3a0f4a" />
  {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${100 + i * 150},0 L${60 + i * 150 + Math.sin(t * 3 + i) * 80},${TVH} L${140 + i * 150 + Math.sin(t * 3 + i) * 80},${TVH}Z`} fill={['#ff5ad1', '#ffd23a', '#5ad1ff'][i % 3]} opacity={.25} />)}
  <rect y={560} width={TVW} height={200} fill="#2a0a30" />
  {Array.from({ length: 6 }, (_, i) => { const x = 150 + i * 160, b = Math.abs(Math.sin(t * 6 + i)) * 20; return <g key={i} transform={`translate(${x},${540 - b})`} fill="#14061a"><circle cy={-150} r={34} /><path d="M-40,-110 L40,-110 L50,40 L-50,40Z" /><path d={`M-40,-100 L${-90},${-160 + Math.sin(t * 8 + i) * 40} M40,-100 L90,${-160 - Math.sin(t * 8 + i) * 40}`} stroke="#14061a" strokeWidth={22} strokeLinecap="round" /></g>; })}
  <text x={TVW / 2} y={110} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={80} fill="#ffd23a">ТОЙ-ШОУ</text>
</g>);

// плашка «ЭКСТРЕННЫЙ ВЫПУСК» + бегущая строка
export const Lower: React.FC<{ t: number; ticker?: string; title?: string }> = ({ t, ticker = 'АНОМАЛЬНЫЕ ГРОЗЫ · ОТКЛЮЧЕНИЯ СВЕТА В ЕВРОПЕ · ВОЛГОГРАД · ЮГ РОССИИ · КАВКАЗ · ', title = 'ЭКСТРЕННЫЙ ВЫПУСК' }) => (<g>
  <rect y={560} width={TVW} height={110} fill="#c4161c" /><text x={40} y={635} fontFamily="Unb" fontWeight={900} fontSize={52} fill="#fff">{title}</text>
  <rect x={TVW - 180} y={580} width={140} height={70} fill="#fff" /><text x={TVW - 110} y={628} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={34} fill="#c4161c">LIVE</text>
  <rect y={670} width={TVW} height={90} fill="#0b0e18" />
  <svg x={0} y={670} width={TVW} height={90}><text x={TVW - (t * 220) % 2600} y={60} fontFamily="Int" fontWeight={800} fontSize={44} fill="#ffd23a">{ticker + ticker}</text></svg>
</g>);

// студия: диктор за столом
export const Studio: React.FC<{ t: number; talk?: boolean; expr?: any; paper?: number; look?: [number, number] }> = ({ t, talk, expr = 'neutral', paper = 0, look }) => (<g>
  <defs><radialGradient id="stBg" cx=".5" cy=".4" r=".8"><stop offset="0" stopColor="#2a4a9a" /><stop offset="1" stopColor="#060c24" /></radialGradient></defs>
  <rect width={TVW} height={TVH} fill="url(#stBg)" />
  {Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 130 - 20} y={0} width={4} height={TVH} fill="#5a8aff" opacity={.15} />)}
  <circle cx={820} cy={240} r={150} fill="none" stroke="#5a8aff" strokeWidth={6} opacity={.4} /><path d="M700,240 L940,240 M820,120 L820,360" stroke="#5a8aff" strokeWidth={3} opacity={.3} />
  <Person who="anchor" x={430} y={250} s={.8} t={t} talk={talk} expr={expr} look={look} L={{ tv: 0 }} seed={4}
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
    <rect x={30} y={30} width={260} height={56} fill="rgba(0,0,0,.6)" /><text x={46} y={70} fontFamily="Int" fontWeight={800} fontSize={30} fill="#fff">● ОЧЕВИДЕЦ</text>
    <text x={TVW - 40} y={70} textAnchor="end" fontFamily="Int" fontWeight={700} fontSize={28} fill="#fff" opacity={.8}>Европа · 19:41</text>
  </g>); };

// карта: регионы гаснут ровной линией с запада, молнии, города; front 0…1 — где фронт
const CITIES: [string, number, number][] = [['Европа', 70, 250], ['Волгоград', 336, 292], ['Уральск', 434, 192], ['Атырау', 448, 356], ['Актобе', 518, 228], ['Алматы', 798, 512]];
const KZ = [[47, 50], [51, 51.5], [55, 51], [61, 54], [69, 55.4], [76, 54], [80, 51], [87, 49], [82, 45], [80, 42.5], [74, 42.8], [70, 41.5], [66, 43], [61, 44], [56, 41.5], [53, 42], [51, 44.5], [47, 47]].map(([lo, la]) => [(lo - 20) * 14 + 60, (56 - la) * 40 + 40]);
export const MapNews: React.FC<{ t: number; front: number; lightning?: boolean; arrow?: number; labels?: string[]; highlight?: string; offList?: string[] }> = ({ t, front, lightning = true, arrow = 0, labels, highlight, offList }) => {
  const fx = lerp(40, 1120, front);
  return (<g>
    <rect width={TVW} height={TVH} fill="#0d1d3a" />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 100},0 L${i * 100},${TVH}`} stroke="#2a4a7a" strokeWidth={1} opacity={.4} />)}
    <path d="M0,120 Q200,80 380,160 Q400,260 470,300 L470,430 Q300,520 160,560 L0,600Z" fill="#1f3a64" />
    <path d={`M${KZ.map(p => p.join(',')).join(' L')}Z`} fill="#2b5287" stroke="#7fb2ff" strokeWidth={4} />
    <path d="M440,300 Q460,380 440,450 Q400,470 380,420 Q370,360 400,300Z" fill="#0d1d3a" />
    {/* темнота к западу от фронта — ровная граница */}
    {!offList && <><rect x={0} y={0} width={fx} height={TVH} fill="#020308" opacity={.82} />
    <rect x={fx - 40} y={0} width={40} height={TVH} fill="#9fc8ff" opacity={.25} /><path d={`M${fx},0 L${fx},${TVH}`} stroke="#cfe2ff" strokeWidth={4} opacity={.8} /></>}
    {lightning && Array.from({ length: 3 }, (_, i) => { const on = Math.sin(t * 9 + i * 2.1) > .85; const y = 120 + i * 200; return on ? <path key={i} d={`M${fx - 20},${y} l-30,40 l20,10 l-40,60`} stroke="#fff" strokeWidth={4} fill="none" /> : null; })}
    {CITIES.map(([n, x, y]) => { const off = offList ? offList.includes(n) : x < fx; const show = !labels || labels.includes(n); return (<g key={n} opacity={show ? 1 : .35}>
      <circle cx={x} cy={y} r={n === highlight ? 16 : 11} fill={off ? '#333a4a' : '#ffd23a'} stroke={n === highlight ? '#ff4a4a' : 'none'} strokeWidth={5} />{!off && <circle cx={x} cy={y} r={26} fill="#ffd23a" opacity={.25} />}
      <text x={x + 18} y={y - 14} fontFamily="Int" fontWeight={800} fontSize={n === 'Алматы' ? 38 : 30} fill={off ? '#8a90a0' : '#fff'} style={{ paintOrder: 'stroke' } as any} stroke="#0d1d3a" strokeWidth={6}>{n}</text></g>); })}
    {arrow > 0 && <g opacity={arrow}><path d={`M${fx + 20},380 L${fx + 20 + 200 * arrow},380`} stroke="#ff4a4a" strokeWidth={14} /><path d={`M${fx + 200 * arrow},350 l40,30 l-40,30Z`} fill="#ff4a4a" /></g>}
  </g>); };
export const TvFrame: React.FC<{ children: React.ReactNode; x: number; y: number; s: number; on?: number; collapse?: number }> = ({ children, x, y, s, on = 1, collapse = 0 }) => {
  const sy = collapse > 0 ? Math.max(.004, 1 - collapse * 1.6) : 1, sx2 = collapse > .6 ? Math.max(0, 1 - (collapse - .6) * 2.5) : 1;
  return (<g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-60} y={-60} width={TVW + 120} height={TVH + 120} rx={40} fill="#111216" /><rect x={-20} y={-20} width={TVW + 40} height={TVH + 40} rx={14} fill="#040507" />
    <svg x={0} y={0} width={TVW} height={TVH} viewBox={`0 0 ${TVW} ${TVH}`}><g transform={`translate(${TVW / 2},${TVH / 2}) scale(${sx2},${sy}) translate(${-TVW / 2},${-TVH / 2})`} opacity={on}>{children}
      {collapse > 0 && <rect width={TVW} height={TVH} fill="#fff" opacity={Math.min(1, collapse * 2)} />}</g>
      {Array.from({ length: 76 }, (_, i) => <rect key={i} y={i * 10} width={TVW} height={3} fill="#000" opacity={.12} />)}</svg>
  </g>); };
