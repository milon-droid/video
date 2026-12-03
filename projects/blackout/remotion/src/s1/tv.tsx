// «Блэкаут» с.1 v6 — содержимое телевизора (холст 1080×760): той-шоу, студия с диктором, видео очевидцев, карта фронта.
import { fit } from './fit';
import GEO from './geo.json';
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
// v10: плашка «экстренно» с тревогой: пульс красного, бегущая «опасная» лента, блик, мигающий LIVE и «СРОЧНО»
export const Lower: React.FC<{ t: number; ticker?: string; title?: string }> = ({ t, ticker = 'АНОМАЛЬНЫЕ ГРОЗЫ · ОТКЛЮЧЕНИЯ СВЕТА В ЕВРОПЕ · ВОЛГОГРАД · ЮГ РОССИИ · КАВКАЗ · ', title = 'ЭКСТРЕННЫЙ ВЫПУСК' }) => {
  const pulse = .5 + .5 * Math.sin(t * 7); const sweep = ((t * .45) % 1.4) * TVW * 1.2 - 200; const blink = Math.floor(t * 2.5) % 2 === 0;
  const fs = fit(title, 'Unb', 900, 52, TVW - 190 - 200 - 16, 'Lower'); // заголовок не вылезает за плашку
  return (<g>
    <defs><clipPath id="lwC"><rect y={560} width={TVW} height={110} /></clipPath><pattern id="lwHz" width={40} height={22} patternUnits="userSpaceOnUse" patternTransform={`translate(${-t * 80},0) skewX(-35)`}><rect width={20} height={22} fill="#ffd23a" /><rect x={20} width={20} height={22} fill="#111" /></pattern></defs>
    <rect y={538} width={TVW} height={22} fill="url(#lwHz)" />
    <rect y={560} width={TVW} height={110} fill="#c4161c" /><rect y={560} width={TVW} height={110} fill="#ff3a3a" opacity={.35 * pulse} />
    <g clipPath="url(#lwC)"><rect x={sweep} y={540} width={120} height={150} fill="#fff" opacity={.18} transform={`skewX(-20)`} /></g>
    <rect x={20} y={578} width={150} height={74} rx={8} fill={blink ? '#fff' : '#ffd23a'} /><text x={95} y={628} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={fit('СРОЧНО', 'Unb', 900, 30, 130, 'srochno')} fill="#c4161c">СРОЧНО</text>
    <text x={190} y={634} fontFamily="Unb" fontWeight={900} fontSize={fs} fill="#fff">{title}</text>
    <rect x={TVW - 180} y={580} width={140} height={70} fill="#fff" /><circle cx={TVW - 152} cy={615} r={11} fill="#c4161c" opacity={blink ? 1 : .25} /><text x={TVW - 98} y={628} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={fit('LIVE', 'Unb', 900, 30, 80, 'live')} fill="#c4161c">LIVE</text>
    <rect y={670} width={TVW} height={90} fill="#0b0e18" /><rect y={670} width={170} height={90} fill="#ffd23a" /><text x={85} y={728} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={34} fill="#0b0e18">20:02</text>
    <svg x={170} y={670} width={TVW - 170} height={90}><text x={TVW - (t * 220) % 2600} y={60} fontFamily="Int" fontWeight={800} fontSize={44} fill="#ffd23a">{ticker + ticker}</text></svg>
  </g>); };

// студия: диктор за столом
export const Studio: React.FC<{ t: number; talk?: boolean; expr?: any; paper?: number; look?: [number, number] }> = ({ t, talk, expr = 'neutral', paper = 0, look }) => (<g>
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
export const TvFrame: React.FC<{ children: React.ReactNode; x: number; y: number; s: number; on?: number; collapse?: number }> = ({ children, x, y, s, on = 1, collapse = 0 }) => {
  const c = collapse; const sy = c <= 0 ? 1 : c < .35 ? 1 - (c / .35) * .994 : .006, sx2 = c < .35 ? 1 : c < .65 ? 1 - (c - .35) / .3 * .985 : .015;
  const dot = c >= .65 ? 1 - (c - .65) / .35 : 0;
  return (<g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-60} y={-60} width={TVW + 120} height={TVH + 120} rx={40} fill="#111216" /><rect x={-20} y={-20} width={TVW + 40} height={TVH + 40} rx={14} fill="#040507" />
    <svg x={0} y={0} width={TVW} height={TVH} viewBox={`0 0 ${TVW} ${TVH}`}>
      {c < .65 && <g transform={`translate(${TVW / 2},${TVH / 2}) scale(${sx2},${sy}) translate(${-TVW / 2},${-TVH / 2})`} opacity={on}>{children}
        {c > 0 && <rect width={TVW} height={TVH} fill="#eaf2ff" opacity={Math.min(1, c / .35)} />}</g>}
      {c > .3 && c < .65 && <rect x={TVW / 2 - TVW * sx2 / 2} y={TVH / 2 - 3} width={TVW * sx2} height={6} fill="#fff" />}
      {c > .3 && c < .65 && <rect x={TVW / 2 - TVW * sx2 / 2} y={TVH / 2 - 20} width={TVW * sx2} height={40} fill="#bcd6ff" opacity={.35} />}
      {dot > 0 && <><circle cx={TVW / 2} cy={TVH / 2} r={8} fill="#fff" opacity={dot} /><circle cx={TVW / 2} cy={TVH / 2} r={40} fill="#bcd6ff" opacity={.3 * dot} /></>}
      {Array.from({ length: 76 }, (_, i) => <rect key={i} y={i * 10} width={TVW} height={3} fill="#000" opacity={.12} />)}</svg>
  </g>); };
