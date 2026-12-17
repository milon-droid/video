// 2026-12-17 (разбор §12.2–12.4, P1): новые города. Шымкент — продавец сам «накручивает» счётчик оплат ладонью
// (резинки по 30 ₸, 13 999 997 → 998 → 999 → свет гаснет под ладонью); Павлодар — апа случайно делает 14 000 000-ю оплату.
// Аппарат оплаты ладонью — по фото 2026 (digitalbusiness.kz, finratings.kz): красная коробка, слева вертикальный экран,
// справа квадратное окно камеры с голубым кольцом; рядом красный Smart POS с принтером. Логотипов и фирменных надписей НЕТ.
import React from 'react';
import { KShot } from './kzcities';
import { ShotP } from '../common2';
import { ease, lerp, clamp, hash } from '../kit';
import { Fig } from './street';
import { CloseArm } from '../../s1/arm';
import { LOOKS, lightOf } from '../../s1/rig';

const RED = '#e0302a', RED2 = '#a81e1a';
export const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

// ── аппарат оплаты ладонью (без лого): st — что на экране ──
export type PayState = 'idle' | 'sum' | 'scan' | 'ok' | 'off';
export const PalmPay: React.FC<{ x: number; y: number; s: number; st: PayState; t: number; sum?: string; item?: string; on?: number; scan?: number }> = ({ x, y, s, st, t, sum = '30 ₸', item = 'Резинка для волос', on = 1, scan = 0 }) => {
  const W = 300, H = 200; const lit = st !== 'off' ? on : 0; const ring = st === 'scan' ? .6 + .4 * Math.sin(t * 18) : st === 'ok' ? .4 : .7;
  return <g transform={`translate(${x},${y}) scale(${s})`}><defs><linearGradient id="ppShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".08" /><stop offset="1" stopColor="#000" stopOpacity=".25" /></linearGradient></defs>
    <ellipse cx={0} cy={H / 2 + 6} rx={W * .55} ry={16} fill="#000" opacity={.35} />
    <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={22} fill={RED} /><rect x={-W / 2} y={-H / 2} width={W} height={H} rx={22} fill="url(#ppShade)" />
    <rect x={-W / 2 + 4} y={-H / 2 + 3} width={W - 8} height={10} rx={5} fill="#fff" opacity={.18} />
    {/* экран слева (вертикальный) */}
    <rect x={-W / 2 + 14} y={-H / 2 + 12} width={104} height={H - 24} rx={12} fill="#0c0c10" />
    <g opacity={lit}><rect x={-W / 2 + 19} y={-H / 2 + 17} width={94} height={H - 34} rx={8} fill={st === 'ok' ? '#effaf0' : '#fafafa'} />
      {st === 'idle' && <g><path d="M-82,-30 q0,-22 10,-22 q8,0 8,16 l0,-24 q0,-10 8,-10 q8,0 8,10 l0,20 l0,-26 q0,-10 8,-10 q8,0 8,10 l0,28 l0,-18 q0,-9 8,-9 q8,0 8,9 l0,40 q0,26 -26,26 l-12,0 q-16,0 -26,-18Z" transform="translate(16,10) scale(.8)" fill="none" stroke={RED} strokeWidth={4} />
        <text x={-W / 2 + 66} y={52} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={13} fill="#222">Поднесите</text><text x={-W / 2 + 66} y={68} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={13} fill="#222">ладонь</text></g>}
      {(st === 'sum' || st === 'scan') && <g><text x={-W / 2 + 66} y={-40} textAnchor="middle" fontFamily="Int" fontWeight={600} fontSize={11} fill="#666">{item}</text>
        <text x={-W / 2 + 66} y={0} textAnchor="middle" fontFamily="Int" fontWeight={900} fontSize={34} fill="#111">{sum}</text>
        <text x={-W / 2 + 66} y={44} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={12} fill={st === 'scan' ? RED : '#444'}>{st === 'scan' ? 'Сканирование…' : 'Поднесите ладонь'}</text>
        {st === 'scan' && <rect x={-W / 2 + 30} y={56} width={72 * clamp(scan)} height={6} rx={3} fill={RED} />}</g>}
      {st === 'ok' && <g><circle cx={-W / 2 + 66} cy={-16} r={28} fill="#2bb24c" /><path d={`M${-W / 2 + 52},-16 l10,10 l18,-20`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x={-W / 2 + 66} y={34} textAnchor="middle" fontFamily="Int" fontWeight={800} fontSize={16} fill="#1a7a34">Оплачено</text><text x={-W / 2 + 66} y={54} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={13} fill="#333">{sum}</text></g>}
    </g>
    {/* окно камеры справа с голубым кольцом */}
    <rect x={10} y={-62} width={124} height={124} rx={30} fill="#08080c" />
    <rect x={20} y={-52} width={104} height={104} rx={24} fill="none" stroke="#5ab0ff" strokeWidth={5} opacity={lit * ring} style={{ filter: 'drop-shadow(0 0 8px #5ab0ff)' } as any} />
    <circle cx={72} cy={0} r={18} fill="#16161e" /><circle cx={72} cy={0} r={7} fill="#2a2a40" /><circle cx={66} cy={-6} r={3} fill="#fff" opacity={.4} />
    {/* значок бесконтакта (общий, не фирменный) */}<g transform="translate(72,80)" stroke="#fff" strokeWidth={3} fill="none" opacity={.7}><path d="M-6,-8 q6,8 0,16" /><path d="M0,-12 q9,12 0,24" /><path d="M6,-16 q12,16 0,32" /></g>
  </g>; };

// ── Smart POS: красный терминал с чековым принтером, экран с суммой (без лого) ──
export const SmartPos: React.FC<{ x: number; y: number; s: number; on?: number; line?: string }> = ({ x, y, s, on = 1, line = '30 ₸' }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <ellipse cx={0} cy={150} rx={110} ry={14} fill="#000" opacity={.35} />
  <path d="M-90,-150 Q-90,-170 -70,-170 L70,-170 Q90,-170 90,-150 L96,130 Q96,150 76,150 L-76,150 Q-96,150 -96,130Z" fill={RED} /><path d="M-90,-150 L-96,130" stroke="#fff" strokeWidth={4} opacity={.15} />
  <rect x={-74} y={-200} width={148} height={40} rx={10} fill={RED2} /><rect x={-60} y={-206} width={120} height={10} fill="#f4f0e6" />
  <rect x={-74} y={-150} width={148} height={200} rx={10} fill="#0c0c10" /><g opacity={on}><rect x={-68} y={-144} width={136} height={188} rx={6} fill="#f6f6f6" />
    <text x={0} y={-104} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={14} fill="#888">К оплате</text><text x={0} y={-60} textAnchor="middle" fontFamily="Int" fontWeight={900} fontSize={34} fill="#111">{line}</text>
    <rect x={-56} y={-10} width={112} height={34} rx={8} fill={RED} /><text x={0} y={13} textAnchor="middle" fontFamily="Int" fontWeight={800} fontSize={13} fill="#fff">Принять оплату</text></g>
  {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-60 + (i % 3) * 44} y={70 + Math.floor(i / 3) * 30} width={32} height={20} rx={6} fill={RED2} />)}
</g>;

// ── телефон со счётчиком оплат ладонью (раздел акции, без лого) ──
export const CounterPhone: React.FC<{ x: number; y: number; s: number; n: number; rot?: number; glow?: number; bonus?: string; pulse?: number }> = ({ x, y, s, n, rot = 0, glow = 1, bonus, pulse = 0 }) => <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
  <rect x={-110} y={-220} width={220} height={440} rx={32} fill="#111216" /><rect x={-102} y={-212} width={204} height={424} rx={26} fill="#f4f4f6" opacity={glow} />
  <g opacity={glow}><rect x={-102} y={-212} width={204} height={70} rx={26} fill={RED} /><rect x={-102} y={-170} width={204} height={28} fill={RED} />
    <text x={0} y={-168} textAnchor="middle" fontFamily="Int" fontWeight={800} fontSize={15} fill="#fff">Бонусы за оплату ладонью</text>
    <text x={0} y={-104} textAnchor="middle" fontFamily="Int" fontWeight={600} fontSize={13} fill="#777">Оплат ладонью по стране</text>
    <text x={0} y={-58} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={33} fill="#111" transform={`translate(0,-70) scale(${1 + pulse * .12}) translate(0,70)`}>{fmt(n)}</text>
    <text x={0} y={-20} textAnchor="middle" fontFamily="Int" fontWeight={600} fontSize={12} fill="#777">каждая 1 000 000-я —</text><text x={0} y={2} textAnchor="middle" fontFamily="Int" fontWeight={800} fontSize={15} fill={RED}>1 000 000 бонусов</text>
    {bonus ? <g><rect x={-86} y={34} width={172} height={64} rx={14} fill="#2bb24c" /><text x={0} y={62} textAnchor="middle" fontFamily="Int" fontWeight={900} fontSize={20} fill="#fff">{bonus}</text><text x={0} y={84} textAnchor="middle" fontFamily="Int" fontWeight={600} fontSize={12} fill="#eaffea">зачислено на бонусы</text></g>
      : <g><rect x={-86} y={38} width={172} height={10} rx={5} fill="#e2e2e6" /><rect x={-86} y={38} width={172 * (((n % 1e6) || 1e6) / 1e6)} height={10} rx={5} fill={RED} /><text x={0} y={72} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={12} fill="#444">до приза: {fmt(1e6 - (n % 1e6))}</text></g>}
  </g><rect x={-30} y={-204} width={60} height={12} rx={6} fill="#111216" /></g>;

// ── мелочи магазина ──
const Bot: React.FC<{ x: number; y: number; h: number; c: string; lab: string; cap?: string; w?: number }> = ({ x, y, h, c, lab, cap = '#e8e8e8', w = h * .3 }) => <g>
  <path d={`M${x - w / 2},${y} L${x - w / 2},${y - h * .62} Q${x - w / 2},${y - h * .78} ${x - w * .18},${y - h * .86} L${x - w * .18},${y - h} L${x + w * .18},${y - h} L${x + w * .18},${y - h * .86} Q${x + w / 2},${y - h * .78} ${x + w / 2},${y - h * .62} L${x + w / 2},${y}Z`} fill={c} />
  <rect x={x - w / 2} y={y - h * .5} width={w} height={h * .22} fill={lab} /><rect x={x - w * .2} y={y - h - 6} width={w * .4} height={8} rx={2} fill={cap} /><rect x={x - w / 2 + 3} y={y - h * .82} width={4} height={h * .78} fill="#fff" opacity={.3} /></g>;
const Jar: React.FC<{ x: number; y: number; c: string; lid: string }> = ({ x, y, c, lid }) => <g><rect x={x - 22} y={y - 50} width={44} height={50} rx={8} fill={c} /><rect x={x - 24} y={y - 60} width={48} height={12} rx={3} fill={lid} /><rect x={x - 18} y={y - 40} width={36} height={18} fill="#f4ecd8" opacity={.85} /><rect x={x - 18} y={y - 46} width={5} height={40} fill="#fff" opacity={.3} /></g>;
const Sack: React.FC<{ x: number; y: number; c: string; lab: string; w?: number }> = ({ x, y, c, lab, w = 64 }) => <g><path d={`M${x - w / 2},${y} Q${x - w / 2 - 6},${y - 50} ${x - w / 2 + 4},${y - 84} L${x + w / 2 - 4},${y - 84} Q${x + w / 2 + 6},${y - 50} ${x + w / 2},${y}Z`} fill={c} /><rect x={x - w / 2 + 8} y={y - 64} width={w - 16} height={30} rx={4} fill={lab} /><path d={`M${x - w / 2 + 4},${y - 84} L${x + w / 2 - 4},${y - 84}`} stroke="#000" strokeWidth={3} opacity={.25} /></g>;
const Box: React.FC<{ x: number; y: number; w: number; h: number; c: string; c2: string }> = ({ x, y, w, h, c, c2 }) => <g><rect x={x} y={y - h} width={w} height={h} fill={c} /><rect x={x + 4} y={y - h * .65} width={w - 8} height={h * .3} fill={c2} /><rect x={x + w} y={y - h + 4} width={6} height={h - 4} fill="#000" opacity={.3} /></g>;
const Tag: React.FC<{ x: number; y: number; p: string }> = ({ x, y, p }) => <g transform={`translate(${x},${y}) rotate(${(hash(x + y) - .5) * 8})`}><rect x={-30} y={-16} width={60} height={30} fill="#fffbe8" /><text x={0} y={6} textAnchor="middle" fontFamily="Caveat" fontWeight={600} fontSize={22} fill="#1a3a8a">{p}</text></g>;
// полки: каждая своя (бутылки, банки, крупы, коробки, пакеты) — v26 было «одинаковые коробочки рядами»
const SHELF_Y = [330, 520, 710, 900, 1090];
const ShopWall: React.FC<{ t: number }> = ({ t }) => { const out: React.ReactNode[] = [];
  SHELF_Y.forEach((y, r) => { let x = 30; let i = 0;
    while (x < 760) { const h = hash(r * 50 + i); const kind = (r + i) % 5; i++;
      if (r === 0) { out.push(<Bot key={`${r}${i}`} x={x + 18} y={y} h={120 + h * 40} c={['#2a6a3a', '#8a2a2a', '#d8a020', '#2a4a8a', '#e8e8e0'][i % 5]} lab={['#f0e0a0', '#fff', '#1a1a1a', '#e85a2a', '#3a8a5a'][i % 5]} />); x += 46; }
      else if (r === 1) { out.push(kind < 3 ? <Jar key={`${r}${i}`} x={x + 24} y={y} c={['#c84a2a', '#e8b040', '#6a8a2a'][kind]} lid={['#d8d8d0', '#c83a2a', '#2a5a2a'][kind]} /> : <Box key={`${r}${i}`} x={x} y={y} w={60} h={110} c={['#f0d8a0', '#2a6ab0'][kind - 3]} c2={['#c83a2a', '#f4f0e0'][kind - 3]} />); x += kind < 3 ? 54 : 70; }
      else if (r === 2) { out.push(<Sack key={`${r}${i}`} x={x + 34} y={y} c={['#f0ece0', '#e8d8b0', '#d8e0f0'][i % 3]} lab={['#c8302a', '#2a7a3a', '#2a4aa0'][i % 3]} />); x += 72; }
      else if (r === 3) { out.push(<Box key={`${r}${i}`} x={x} y={y} w={48 + h * 30} h={80 + h * 60} c={['#3a2a6a', '#e86a2a', '#f4e8c8', '#2a8a8a', '#a82a4a'][i % 5]} c2={['#f4d040', '#fff', '#c8302a', '#f4f0e0', '#f4c8a0'][i % 5]} />); x += 60 + h * 30; }
      else { out.push(<Bot key={`${r}${i}`} x={x + 30} y={y} h={170} w={56} c={['#d8e8f0', '#e8f0e0', '#f0e0d0'][i % 3]} lab={['#2a6ab0', '#2a8a3a', '#d84a2a'][i % 3]} cap="#2a5aa0" />); x += 66; }
    }
    out.push(<rect key={'s' + r} x={0} y={y} width={790} height={16} fill="#8a6a4a" />, <rect key={'sl' + r} x={0} y={y + 16} width={790} height={8} fill="#000" opacity={.3} />);
    out.push(<Tag key={'t' + r} x={90 + r * 130} y={y + 30} p={['450 ₸', '1 200', '690 ₸', '320 ₸', '280 ₸'][r]} />);
  });
  // подвешенные пакетики (семечки, сухарики) на ленте
  for (let i = 0; i < 6; i++) out.push(<g key={'hp' + i} transform={`translate(${70 + i * 42},${130}) rotate(${Math.sin(t * 2 + i) * 2})`}><rect x={-16} y={0} width={32} height={58} rx={4} fill={['#f4c020', '#d8302a', '#2a8a3a'][i % 3]} /><rect x={-12} y={14} width={24} height={16} fill="#fff" opacity={.6} /></g>);
  out.push(<rect key="hl" x={60} y={122} width={260} height={8} fill="#c8c0b0" />);
  return <g>{out}</g>; };

// весь магазин (общий план). L — свет ламп 0..1, pu — «студия миллионера» (фиолетовый), fan — скорость вентилятора
const ShopSet: React.FC<{ t: number; L: number; pu: number; fanA: number }> = ({ t, L, pu, fanA }) => <g>
  <defs><linearGradient id="shWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8d8b8" /><stop offset="1" stopColor="#c8b08a" /></linearGradient>
    <linearGradient id="shGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dfeef4" stopOpacity=".5" /><stop offset="1" stopColor="#9ab8c4" stopOpacity=".25" /></linearGradient>
    <radialGradient id="shLamp" cx=".5" cy="0" r="1"><stop offset="0" stopColor="#fff2c8" stopOpacity=".55" /><stop offset="1" stopColor="#fff2c8" stopOpacity="0" /></radialGradient></defs>
  <rect width={1080} height={1920} fill="url(#shWall)" />
  <ShopWall t={t} />
  {/* холодильник с напитками справа: светится изнутри */}
  <rect x={800} y={230} width={280} height={1120} rx={10} fill="#e8eaee" /><rect x={818} y={260} width={244} height={1040} fill={L > .3 ? '#cfe8f4' : '#1a2228'} />
  {[0, 1, 2, 3, 4].map(r => <g key={r}><rect x={818} y={460 + r * 200} width={244} height={8} fill="#aab4bc" />{Array.from({ length: 6 }, (_, i) => <Bot key={i} x={842 + i * 40} y={458 + r * 200} h={150} w={34} c={['#c8302a', '#f4a020', '#2a8a4a', '#3a3a3a', '#e8e8e8', '#2a5ab0'][(i + r) % 6]} lab={['#fff', '#2a5a2a', '#f4f0e0', '#c8302a', '#2a5ab0', '#f4f0e0'][(i + r) % 6]} />)}</g>)}
  <rect x={818} y={260} width={244} height={1040} fill="#fff" opacity={.12} /><rect x={836} y={270} width={18} height={1020} fill="#fff" opacity={.25} />
  {/* вентилятор на стене: крутится, на отключении замедляется */}
  <g transform="translate(640,250)"><rect x={-8} y={-60} width={16} height={60} fill="#d8d8d8" /><circle r={78} fill="none" stroke="#e8e8e8" strokeWidth={5} />{[0, 120, 240].map(a => <ellipse key={a} rx={60} ry={20} cx={34} fill="#f4f4f4" opacity={.85} transform={`rotate(${a + fanA})`} />)}<circle r={14} fill="#bcbcbc" />
    {[...Array(8)].map((_, i) => <line key={i} x1={0} y1={0} x2={Math.cos(i * .785) * 78} y2={Math.sin(i * .785) * 78} stroke="#e8e8e8" strokeWidth={2} />)}</g>
  {/* календарь и лампа под потолком */}
  <g transform="translate(470,160)"><rect x={-50} y={0} width={100} height={130} fill="#fff" /><rect x={-50} y={0} width={100} height={36} fill="#c8302a" /><text x={0} y={26} textAnchor="middle" fontFamily="Int" fontWeight={800} fontSize={18} fill="#fff">ЖЕЛТОҚСАН</text><text x={0} y={100} textAnchor="middle" fontFamily="Int" fontWeight={900} fontSize={52} fill="#222">17</text></g>
  <rect x={300} y={0} width={480} height={22} fill={L > .3 ? '#fff8e0' : '#3a3428'} /><rect x={300} y={0} width={480} height={700} fill="url(#shLamp)" opacity={L} />
</g>;
// прилавок: стеклянная витрина со сладостями, сверху весы с телефоном, стойка с резинками, аппараты
const Counter: React.FC<{ t: number; L: number; n: number; st: PayState; scan: number; on: number; ties: number; pulse: number }> = ({ t, L, n, st, scan, on, ties, pulse }) => <g>
  <rect x={0} y={1270} width={1080} height={650} fill="#6a4a30" /><rect x={30} y={1300} width={1020} height={420} fill="#2a2220" />
  {/* сладости в витрине */}{Array.from({ length: 22 }, (_, i) => <rect key={i} x={50 + (i % 11) * 92} y={1360 + Math.floor(i / 11) * 170} width={78} height={120} rx={6} fill={['#e8b040', '#c8302a', '#7a3a1a', '#f4e8d0', '#2a7a5a', '#d86aa0'][(i * 7) % 6]} />)}
  {Array.from({ length: 22 }, (_, i) => <rect key={'w' + i} x={58 + (i % 11) * 92} y={1380 + Math.floor(i / 11) * 170} width={62} height={30} fill="#fff" opacity={.5} />)}
  <rect x={30} y={1300} width={1020} height={420} fill="url(#shGlass)" /><path d="M60,1300 L200,1720" stroke="#fff" strokeWidth={14} opacity={.18} />
  <rect x={0} y={1240} width={1080} height={40} fill="#c8b8a0" /><rect x={0} y={1240} width={1080} height={8} fill="#fff" opacity={.4} />
  {/* весы, к ним прислонён телефон со счётчиком */}
  <g transform="translate(170,1240)"><rect x={-110} y={-40} width={220} height={40} rx={8} fill="#d8dce0" /><rect x={-90} y={-58} width={180} height={18} rx={6} fill="#b8bcc0" /><rect x={-60} y={-30} width={70} height={20} fill="#1a2a1a" /><text x={-25} y={-15} textAnchor="middle" fontFamily="JBM" fontSize={16} fill="#5aff7a" opacity={L}>0.000</text></g>
  <CounterPhone x={190} y={1110} s={.42} n={n} rot={-12} glow={1} pulse={pulse} />
  {/* тетрадь «долгов» */}<g transform="translate(330,1236) skewX(-20)"><rect x={-60} y={-14} width={120} height={14} fill="#2a5ab0" /><rect x={-56} y={-18} width={112} height={6} fill="#f4f0e6" /></g>
  <PalmPay x={762} y={1150} s={.62} st={st} t={t} on={on} scan={scan} />
  <SmartPos x={1010} y={1095} s={.62} on={on * (st === 'off' ? 0 : 1)} />
  {/* стойка с резинками на картонке: ties — сколько осталось */}
  <g transform="translate(905,1010)"><rect x={-6} y={0} width={12} height={230} fill="#8a8a8a" /><rect x={-62} y={-10} width={124} height={170} rx={6} fill="#f4ecd8" /><text x={0} y={14} textAnchor="middle" fontFamily="Int" fontWeight={800} fontSize={16} fill="#c8302a">30 ₸</text>
    {Array.from({ length: 6 }, (_, i) => i < ties ? <circle key={i} cx={-30 + (i % 3) * 30} cy={50 + Math.floor(i / 3) * 50} r={14} fill="none" stroke={['#e85a9a', '#2a2a2a', '#5a8ae8', '#e8b040', '#9a5ae8', '#2aa87a'][i]} strokeWidth={7} /> : null)}</g>
</g>;

// ── ШЫМКЕНТ: 10 с — общий → счётчик → раз → два → «Моя» → студия миллионера, ладонь в слоу-мо → затухание → «на ладони» → «Только наличные!» ──
export const SH = { A: 0, B: 1.3, C: 2.0, D: 3.1, E: 3.9, F: 4.5, G: 6.1, H: 6.9, I: 8.3, END: 10.0 };
export const SHOP2_OFF = SH.G + .3; // когда свет гаснет (для мини-карты)
export const KzShop2: React.FC<ShotP> = ({ t }) => { const c = SH;
  const n = t < c.C + .75 ? 13999997 : t < c.D + .45 ? 13999998 : 13999999; const pulse = Math.max(0, 1 - Math.abs(t - (c.C + .8)) * 6, 1 - Math.abs(t - (c.D + .5)) * 6);
  const L = t < c.G ? 1 : 1 - ease(t, c.G, c.G + .7); const pu = ease(t, c.F, c.F + .5) * (1 - ease(t, c.G, c.G + .6)); const fanA = t < c.G ? t * 900 : c.G * 900 + (1 - Math.exp(-(t - c.G) * 2)) * 260;
  const ties = t < c.C + .3 ? 3 : t < c.D + .2 ? 2 : 1;
  // что на экране аппарата
  const pay = (a: number): [PayState, number] => { const k = t - a; return k < .2 ? ['sum', 0] : k < .55 ? ['scan', (k - .2) / .35] : ['ok', 1]; };
  let st: PayState = 'idle', scan = 0; if (t >= c.C && t < c.D) [st, scan] = pay(c.C + .2); else if (t >= c.D && t < c.E) [st, scan] = pay(c.D + .1); else if (t >= c.F) { st = 'scan'; scan = .9; }
  const on = t < c.G + .5 ? 1 : t < c.G + .75 ? (Math.floor(t * 30) % 2 ? .4 : 0) : 0; if (t >= c.G + .75) st = 'off';
  const sh = t < c.B ? 'A' : t < c.C ? 'B' : t < c.E ? 'C' : t < c.F ? 'E' : t < c.H ? 'F' : t < c.I ? 'H' : 'I';
  const dark = lerp(.1, .85, 1 - L);
  // продавец: Fig за прилавком (ноги за витриной)
  const seller = (arms: any, expr: string, look: [number, number], hx = 0) => <Fig who="shopk" x={540} y={1942} s={1.35} /* локально: экран = (540 + x·1.35, 592 + y·1.35); прилавок 1240 = y 480 (пояс) */ t={t} yaw={0} seed={161} dark={dark} expr={expr} look={look} hx={hx} arms={arms} noTorch />;
  const REST = { hand: [-170, 470], pose: 'relaxed', view: 'back', hint: [-1, .4] }; // левая (дальняя от аппаратов) лежит на прилавке
  const fan = [REST, { hand: [150, -40 + Math.sin(t * 14) * 22], pose: 'fist', item: 'paper', hint: [1, .7] }];
  const grabPay = (a: number) => { const k = t - a; /* к стойке за резинкой → к сканеру ладонью */ const g = ease(k, 0, .3), p = ease(k, .35, .6);
    return [REST, { hand: [lerp(lerp(150, 268, g), 200, p), lerp(lerp(440, 345, g), 398, p)], pose: p > .5 ? 'open_palm' : 'pinch', view: p > .5 ? 'back' : undefined, hint: [1, .6] }]; };
  const purple = <rect width={1080} height={1920} fill="#3a1a7a" opacity={pu * .55} style={{ mixBlendMode: 'multiply' } as any} />;
  const spots = pu > 0 && <g opacity={pu}>{[-1, 1].map(k => <path key={k} d={`M${540 + k * 420},0 L${540 + k * 120},1920 L${540 + k * 330},1920Z`} fill="#b48aff" opacity={.18} style={{ mixBlendMode: 'screen' } as any} />)}</g>;
  return <KShot t={t} id={'shop2' + sh} hh={1.3}>
    {(sh === 'A' || sh === 'C' || sh === 'H' || sh === 'I') && (() => {
      const z = sh === 'A' ? lerp(1, 1.06, t / c.B) : sh === 'C' ? 1.35 + (t - c.C) * .04 : sh === 'H' ? 1.3 : 1.15; const fx = sh === 'C' ? 700 : 540, fy = sh === 'C' ? 1000 : 960;
      const arms = sh === 'A' ? fan : sh === 'C' ? (t < c.D ? grabPay(c.C) : grabPay(c.D - .1)) : sh === 'H' ? [REST, { hand: [110, 250], pose: 'pinch', hint: [1, .7] }] : [REST, { hand: [180, 470], pose: 'fist', view: 'back', hint: [1, .4] }];
      const expr = sh === 'A' ? 'neutral' : sh === 'C' ? 'focus' : sh === 'H' ? 'sad' : 'annoyed'; const look: [number, number] = sh === 'A' ? [-.5, .5] : sh === 'C' ? [.4, .6] : sh === 'H' ? [-.2, -.1] : [.6, -.1];
      return <g transform={`translate(${fx},${fy}) scale(${z}) translate(${-fx},${-fy})`}>
        <ShopSet t={t} L={L} pu={pu} fanA={fanA} />{seller(arms, expr, look)}<Counter t={t} L={L} n={n} st={st} scan={scan} on={on} ties={ties} pulse={pulse} />
        {/* рука, которая платит/берёт резинку, — ПЕРЕД аппаратом и стойкой (вторая отрисовка того же продавца, только над прилавком справа) */}
        {sh === 'C' && <g><defs><clipPath id="shHand"><rect x={706} y={880} width={374} height={360} /></clipPath></defs><g clipPath="url(#shHand)">{seller(arms, expr, look)}</g></g>}
        {sh === 'H' && <circle cx={190} cy={1110} r={260} fill="url(#kGl)" opacity={.35} style={{ mixBlendMode: 'screen' } as any} />}
        {/* дверь с покупателем: фонарик бьёт в камеру */}
        {sh === 'I' && <g><rect x={0} y={1270} width={1080} height={650} fill="#000" opacity={.3} /></g>}
      </g>; })()}
    {(sh === 'H' || sh === 'I') && <rect width={1080} height={1920} fill="#05060c" opacity={sh === 'H' ? .62 : .66} />}
    {sh === 'H' && <circle cx={260} cy={1030} r={300} fill="#cfe0ff" opacity={.14} style={{ filter: 'blur(30px)', mixBlendMode: 'screen' } as any} />}
    {sh === 'I' && <g>{/* покупатель в дверях — силуэт с фонарём, луч в лицо продавцу */}
      <path d="M140,820 L540,760 L560,1100 L160,1180Z" fill="#fff6dc" opacity={.12} style={{ filter: 'blur(14px)' } as any} />
      <Fig who="c3" x={90} y={1950} s={.95} t={t} yaw={30} seed={163} dark={.85} look={[.6, 0]} expr="neutral" arms={[{ hand: [190, 150], pose: 'phone_grip', item: 'phone', hint: [1, .5] }, { hand: [-60, 560], pose: 'relaxed' }]} noTorch />
      <circle cx={260} cy={960} r={60} fill="#fffbe8" opacity={.85} style={{ filter: 'blur(12px)' } as any} /></g>}
    {sh === 'B' && <g>{/* вставка: экран телефона со счётчиком */}<rect width={1080} height={1920} fill="#2a2218" /><rect width={1080} height={1920} fill="url(#shLamp)" opacity={.4} />
      <CounterPhone x={540} y={980} s={2.6} n={n} rot={-4 + (t - c.B) * 2} /></g>}
    {sh === 'E' && <g>{/* крупно: глаза продавца в свете экрана */}<ShopSet t={t} L={L} pu={0} fanA={fanA} /><rect width={1080} height={1920} fill="#000" opacity={.4} />
      <Fig who="shopk" x={540} y={3500} s={2.7} t={t} yaw={0} seed={161} dark={.35} expr="focus" look={[.15, .55]} hx={.05} noTorch talk={t > c.E + .1 && t < c.E + .5} />
      <rect x={0} y={1350} width={1080} height={570} fill="#fff" opacity={.08} style={{ mixBlendMode: 'screen' } as any} /></g>}
    {sh === 'F' && (() => { /* «студия миллионера»: слоу-мо, ладонь плывёт к сканеру, на ладони сетка; потом всё гаснет */ const k = ease(t, c.F, c.G + .1); const Ls = LOOKS.shopk;
      return <g><rect width={1080} height={1920} fill="#1a1028" /><g transform={`translate(540,1180) scale(${2.3 + (t - c.F) * .06}) translate(-752,-1150)`}><Counter t={t} L={L} n={n} st={st} scan={scan} on={on} ties={1} pulse={0} /></g>
        <g transform={`translate(${lerp(900, 820, k)},${lerp(420, 1060, k)})`}><CloseArm a={[620, -900]} w={[0, 0]} r={150} cuff={.42} sleeve={Ls.top} skin={Ls.skin} pose="open_palm" view="palm" flip={-1} lt={lightOf({ dark: .35 })} id="sh2p" /></g>
        {t < c.G + .5 && <g transform={`translate(${lerp(900, 820, k) - 154},${lerp(420, 1060, k) + 120})`} opacity={.55 + .3 * Math.sin(t * 20)}>{Array.from({ length: 7 }, (_, i) => <line key={'h' + i} x1={-120} y1={-110 + i * 34} x2={110} y2={-110 + i * 34} stroke="#7ac8ff" strokeWidth={3} />)}{Array.from({ length: 7 }, (_, i) => <line key={'v' + i} x1={-110 + i * 34} y1={-120} x2={-110 + i * 34} y2={110} stroke="#7ac8ff" strokeWidth={3} />)}</g>}
        {purple}{spots}<rect width={1080} height={1920} fill="#000" opacity={(1 - L) * .55} /></g>; })()}
    {(sh === 'A' || sh === 'C') && <>{purple}{spots}</>}
  </KShot>; };
