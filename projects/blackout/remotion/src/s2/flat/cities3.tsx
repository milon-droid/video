// 2026-12-17 (разбор §12.2–12.4, P1): новые города. Шымкент — продавец сам «накручивает» счётчик оплат ладонью
// (резинки по 30 ₸, 13 999 997 → 998 → 999 → свет гаснет под ладонью); Павлодар — апа случайно делает 14 000 000-ю оплату.
// Аппарат оплаты ладонью — по фото 2026 (digitalbusiness.kz, finratings.kz): красная коробка, слева вертикальный экран,
// справа квадратное окно камеры с голубым кольцом; рядом красный Smart POS с принтером. Логотипов и фирменных надписей НЕТ.
import { Moon } from './moon';
import React from 'react';
import { KShot, ToyTable, MIC } from './kzcities';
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
      {st === 'idle' && <g><path d="M-82,-30 q0,-22 10,-22 q8,0 8,16 l0,-24 q0,-10 8,-10 q8,0 8,10 l0,20 l0,-26 q0,-10 8,-10 q8,0 8,10 l0,28 l0,-18 q0,-9 8,-9 q8,0 8,9 l0,40 q0,26 -26,26 l-12,0 q-16,0 -26,-18Z" transform="translate(-84,-14) scale(.6) translate(54,20)" fill="none" stroke={RED} strokeWidth={5} />
        <text x={-W / 2 + 66} y={52} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={13} fill="#222">Поднесите</text><text x={-W / 2 + 66} y={68} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={13} fill="#222">ладонь</text></g>}
      {(st === 'sum' || st === 'scan') && <g>{/* 2026-12-18: название в две строки — не вылезает за экран */}{item.split(' ').reduce((L: string[], w) => { const l = L[L.length - 1]; if (l && (l + ' ' + w).length <= 9) L[L.length - 1] = l + ' ' + w; else L.push(w); return L; }, []).map((l, i) => <text key={i} x={-W / 2 + 66} y={-52 + i * 14} textAnchor="middle" fontFamily="Int" fontWeight={600} fontSize={12} fill="#666">{l}</text>)}
        <text x={-W / 2 + 66} y={0} textAnchor="middle" fontFamily="Int" fontWeight={900} fontSize={34} fill="#111">{sum}</text>
        {(st === 'scan' ? ['Сканиро-', 'вание…'] : ['Поднесите', 'ладонь']).map((w, i) => <text key={i} x={-W / 2 + 66} y={40 + i * 14} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={12} fill={st === 'scan' ? RED : '#444'}>{w}</text>)}{/* 2026-12-18 автор: «лезет в край» — по словам, ≤ 9 букв в строке */}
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
// 2026-12-18 автор: «поставь телефон на подставку» — настольная подставка: основание на прилавке, стойка, полочка под телефоном
const PhoneStand: React.FC<{ x: number; y: number; front?: boolean }> = ({ x, y, front }) => front
  ? <g transform={`translate(${x},${y}) rotate(-10)`}><rect x={-66} y={104} width={132} height={16} rx={6} fill="#2a2c32" /><rect x={-66} y={104} width={132} height={4} rx={2} fill="#5a5e68" /></g>
  : <g><path d={`M${x - 20},${y + 40} L${x + 34},${y + 40} L${x + 26},${y + 166} L${x - 4},${y + 166}Z`} fill="#24262c" />
    <ellipse cx={x + 10} cy={y + 170} rx={78} ry={12} fill="#1a1b20" /><rect x={x - 68} y={y + 156} width={156} height={14} rx={7} fill="#2e3038" /><rect x={x - 68} y={y + 156} width={156} height={3} rx={1.5} fill="#5a5e68" /></g>;
export const CounterPhone: React.FC<{ x: number; y: number; s: number; n: number; rot?: number; glow?: number; bonus?: string; pulse?: number }> = ({ x, y, s, n, rot = 0, glow = 1, bonus, pulse = 0 }) => <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
  <rect x={-110} y={-220} width={220} height={440} rx={32} fill="#111216" /><rect x={-102} y={-212} width={204} height={424} rx={26} fill="#f4f4f6" opacity={glow} />
  <g opacity={glow}><rect x={-102} y={-212} width={204} height={70} rx={26} fill={RED} /><rect x={-102} y={-170} width={204} height={28} fill={RED} />
    <text x={0} y={-168} textAnchor="middle" fontFamily="Int" fontWeight={800} fontSize={12} fill="#fff">Бонусы за оплату ладонью</text>
    <text x={0} y={-104} textAnchor="middle" fontFamily="Int" fontWeight={600} fontSize={11} fill="#777">Оплат ладонью по стране</text>
    <text x={0} y={-58} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={27} fill="#111" transform={`translate(0,-70) scale(${1 + pulse * .12}) translate(0,70)`}>{fmt(n)}</text>
    <text x={0} y={-20} textAnchor="middle" fontFamily="Int" fontWeight={600} fontSize={11} fill="#777">каждая 1 000 000-я —</text><text x={0} y={2} textAnchor="middle" fontFamily="Int" fontWeight={800} fontSize={13} fill={RED}>1 000 000 бонусов</text>
    {bonus ? <g><rect x={-86} y={34} width={172} height={64} rx={14} fill="#2bb24c" /><text x={0} y={62} textAnchor="middle" fontFamily="Int" fontWeight={900} fontSize={16} fill="#fff">{bonus}</text><text x={0} y={84} textAnchor="middle" fontFamily="Int" fontWeight={600} fontSize={12} fill="#eaffea">зачислено на бонусы</text></g>
      : <g><rect x={-86} y={38} width={172} height={10} rx={5} fill="#e2e2e6" /><rect x={-86} y={38} width={172 * (((n % 1e6) || 1e6) / 1e6)} height={10} rx={5} fill={RED} /><text x={0} y={72} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={11} fill="#444">до приза: {fmt(1e6 - (n % 1e6))}</text></g>}
  </g><rect x={-30} y={-204} width={60} height={12} rx={6} fill="#111216" /></g>;

// ── мелочи магазина ──
const Bot: React.FC<{ x: number; y: number; h: number; c: string; lab: string; cap?: string; w?: number }> = ({ x, y, h, c, lab, cap = '#e8e8e8', w = h * .3 }) => <g>
  <path d={`M${x - w / 2},${y} L${x - w / 2},${y - h * .62} Q${x - w / 2},${y - h * .78} ${x - w * .18},${y - h * .86} L${x - w * .18},${y - h} L${x + w * .18},${y - h} L${x + w * .18},${y - h * .86} Q${x + w / 2},${y - h * .78} ${x + w / 2},${y - h * .62} L${x + w / 2},${y}Z`} fill={c} />
  <rect x={x - w / 2} y={y - h * .5} width={w} height={h * .22} fill={lab} /><rect x={x - w * .2} y={y - h - 6} width={w * .4} height={8} rx={2} fill={cap} /><rect x={x - w / 2 + 3} y={y - h * .82} width={4} height={h * .78} fill="#fff" opacity={.3} /></g>;
const Jar: React.FC<{ x: number; y: number; c: string; lid: string }> = ({ x, y, c, lid }) => <g><rect x={x - 22} y={y - 50} width={44} height={50} rx={8} fill={c} /><rect x={x - 24} y={y - 60} width={48} height={12} rx={3} fill={lid} /><rect x={x - 18} y={y - 40} width={36} height={18} fill="#f4ecd8" opacity={.85} /><rect x={x - 18} y={y - 46} width={5} height={40} fill="#fff" opacity={.3} /></g>;
const Sack: React.FC<{ x: number; y: number; c: string; lab: string; w?: number }> = ({ x, y, c, lab, w = 64 }) => <g><path d={`M${x - w / 2},${y} Q${x - w / 2 - 6},${y - 50} ${x - w / 2 + 4},${y - 84} L${x + w / 2 - 4},${y - 84} Q${x + w / 2 + 6},${y - 50} ${x + w / 2},${y}Z`} fill={c} /><rect x={x - w / 2 + 8} y={y - 64} width={w - 16} height={30} rx={4} fill={lab} /><path d={`M${x - w / 2 + 4},${y - 84} L${x + w / 2 - 4},${y - 84}`} stroke="#000" strokeWidth={3} opacity={.25} /></g>;
const Box: React.FC<{ x: number; y: number; w: number; h: number; c: string; c2: string }> = ({ x, y, w, h, c, c2 }) => <g><rect x={x} y={y - h} width={w} height={h} fill={c} /><rect x={x + 4} y={y - h * .65} width={w - 8} height={h * .3} fill={c2} /><rect x={x + w} y={y - h + 4} width={6} height={h - 4} fill="#000" opacity={.3} /></g>;
const Tag: React.FC<{ x: number; y: number; p: string }> = ({ x, y, p }) => <g transform={`translate(${x},${y}) rotate(${(hash(x + y) - .5) * 8})`}><rect x={-30} y={-16} width={60} height={30} fill="#fffbe8" /><text x={0} y={6} textAnchor="middle" fontFamily="HandC" fontWeight={600} fontSize={22} fill="#1a3a8a">{p}</text></g>;
// полки (2026-12-18 правка автора «нет разнообразия, плоско»): по фото павлодарских «магазинов у дома» — на каждой полке вперемешку
// чай, макароны, консервы, крупы, чипсы, шоколад, бытовая химия, лотки яиц; у товаров блики и тени, ценники под каждой группой,
// полка — с кромкой и тенью, задняя стенка темнеет к углам (объём).
const Can: React.FC<{ x: number; y: number; c: string; c2: string }> = ({ x, y, c, c2 }) => <g><rect x={x - 17} y={y - 52} width={34} height={52} rx={4} fill={c} /><rect x={x - 17} y={y - 36} width={34} height={18} fill={c2} /><ellipse cx={x} cy={y - 52} rx={17} ry={4} fill="#c8ccd4" /><rect x={x - 13} y={y - 50} width={5} height={46} fill="#fff" opacity={.3} /><rect x={x + 9} y={y - 50} width={6} height={46} fill="#000" opacity={.2} /></g>;
const Chips: React.FC<{ x: number; y: number; c: string; c2: string }> = ({ x, y, c, c2 }) => <g><path d={`M${x - 26},${y} L${x - 30},${y - 96} L${x - 22},${y - 104} L${x + 22},${y - 104} L${x + 30},${y - 96} L${x + 26},${y}Z`} fill={c} /><ellipse cx={x} cy={y - 56} rx={18} ry={14} fill={c2} /><rect x={x - 26} y={y - 100} width={52} height={8} fill="#000" opacity={.15} /><path d={`M${x - 20},${y - 90} L${x - 18},${y - 8}`} stroke="#fff" strokeWidth={4} opacity={.3} /></g>;
const Tea: React.FC<{ x: number; y: number; c: string; c2: string }> = ({ x, y, c, c2 }) => <g><rect x={x - 28} y={y - 74} width={56} height={74} fill={c} /><rect x={x + 28} y={y - 70} width={10} height={70} fill={c} /><rect x={x + 28} y={y - 70} width={10} height={70} fill="#000" opacity={.3} /><circle cx={x} cy={y - 42} r={14} fill={c2} /><rect x={x - 22} y={y - 66} width={44} height={6} fill="#fff" opacity={.5} /></g>;
const Pasta: React.FC<{ x: number; y: number }> = ({ x, y }) => <g><path d={`M${x - 22},${y} L${x - 24},${y - 110} Q${x},${y - 122} ${x + 24},${y - 110} L${x + 22},${y}Z`} fill="#f4f0e4" opacity={.9} />{Array.from({ length: 6 }, (_, i) => <line key={i} x1={x - 14 + i * 6} y1={y - 100} x2={x - 14 + i * 6} y2={y - 6} stroke="#e8c070" strokeWidth={3} />)}<rect x={x - 24} y={y - 60} width={48} height={22} fill="#2a5ab0" /></g>;
const Eggs: React.FC<{ x: number; y: number }> = ({ x, y }) => <g><rect x={x - 50} y={y - 22} width={100} height={22} fill="#b8a888" />{Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={x - 40 + i * 20} cy={y - 26} rx={9} ry={11} fill="#f4e8d0" />)}<rect x={x - 50} y={y - 46} width={100} height={22} fill="#b8a888" opacity={.9} />{Array.from({ length: 5 }, (_, i) => <ellipse key={'b' + i} cx={x - 40 + i * 20} cy={y - 50} rx={9} ry={11} fill="#f0e0c4" />)}</g>;
const Choc: React.FC<{ x: number; y: number; c: string }> = ({ x, y, c }) => <g>{Array.from({ length: 4 }, (_, i) => <g key={i}><rect x={x - 26} y={y - 18 - i * 18} width={52} height={16} rx={2} fill={c} /><rect x={x - 26} y={y - 14 - i * 18} width={20} height={8} fill="#f4e8c8" opacity={.8} /></g>)}</g>;
const SHELF_Y = [330, 520, 710, 900, 1090];
const ShopWall: React.FC<{ t: number }> = ({ t }) => { const out: React.ReactNode[] = [];
  out.push(<defs key="d"><radialGradient id="shBack" cx=".45" cy=".4" r=".75"><stop offset="0" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".35" /></radialGradient>
    <linearGradient id="shEdge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b08a5a" /><stop offset="1" stopColor="#6a4a2a" /></linearGradient></defs>);
  out.push(<rect key="bk" x={0} y={200} width={800} height={920} fill="#d8c8a4" />);
  const P = ['#c8302a', '#2a6ab0', '#e8b020', '#2a8a4a', '#7a2a7a', '#e86a2a', '#1a1a1a', '#f4f0e4'];
  SHELF_Y.forEach((y, r) => { let x = 24, i = 0;
    while (x < 760) { const h = hash(r * 50 + i), k = Math.floor(hash(r * 17 + i * 3) * 8), c = P[(r * 3 + i) % 8], c2 = P[(r * 5 + i * 3 + 2) % 8]; i++; let w = 56;
      if (k === 0) { out.push(<Bot key={`${r}-${i}`} x={x + 18} y={y} h={110 + h * 60} c={c} lab={c2} />); w = 42; }
      else if (k === 1) { out.push(<Jar key={`${r}-${i}`} x={x + 24} y={y} c={c} lid={c2} />); w = 52; }
      else if (k === 2) { out.push(<Can key={`${r}-${i}a`} x={x + 18} y={y} c={c} c2={c2} />, <Can key={`${r}-${i}b`} x={x + 54} y={y} c={c} c2={c2} />); w = 76; }
      else if (k === 3) { out.push(<Chips key={`${r}-${i}`} x={x + 32} y={y} c={c} c2={c2} />); w = 66; }
      else if (k === 4) { out.push(<Tea key={`${r}-${i}`} x={x + 30} y={y} c={c} c2={c2} />); w = 72; }
      else if (k === 5) { out.push(<Pasta key={`${r}-${i}`} x={x + 26} y={y} />); w = 54; }
      else if (k === 6) { out.push(r % 2 ? <Eggs key={`${r}-${i}`} x={x + 52} y={y} /> : <Sack key={`${r}-${i}`} x={x + 34} y={y} c="#f0ece0" lab={c} />); w = r % 2 ? 106 : 72; }
      else { out.push(<Choc key={`${r}-${i}`} x={x + 28} y={y} c={c} />); w = 60; }
      if (i % 3 === 1) out.push(<Tag key={`t${r}-${i}`} x={x + 28} y={y + 30} p={['450', '1 200', '690', '320', '280', '540', '890', '160'][(r + i) % 8] + ' ₸'} />);
      x += w + 6; }
    out.push(<rect key={'s' + r} x={0} y={y} width={790} height={16} fill="url(#shEdge)" />, <rect key={'sh' + r} x={0} y={y} width={790} height={3} fill="#fff" opacity={.3} />, <rect key={'sl' + r} x={0} y={y + 16} width={790} height={14} fill="#000" opacity={.28} />);
  });
  out.push(<rect key="vig" x={0} y={200} width={800} height={920} fill="url(#shBack)" />);
  for (let i = 0; i < 6; i++) out.push(<g key={'hp' + i} transform={`translate(${70 + i * 42},${130}) rotate(${Math.sin(t * 2 + i) * 2})`}><rect x={-16} y={0} width={32} height={58} rx={4} fill={['#f4c020', '#d8302a', '#2a8a3a'][i % 3]} /><rect x={-12} y={14} width={24} height={16} fill="#fff" opacity={.6} /></g>);
  out.push(<rect key="hl" x={60} y={122} width={260} height={8} fill="#c8c0b0" />);
  return <g>{out}</g>; };

// весь магазин (общий план). L — свет ламп 0..1, pu — «студия миллионера» (фиолетовый), fan — скорость вентилятора
export const ShopSet: React.FC<{ t: number; L: number; pu: number; fanA: number }> = ({ t, L, pu, fanA }) => <g>
  <defs><linearGradient id="shWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8d8b8" /><stop offset="1" stopColor="#c8b08a" /></linearGradient>
    <linearGradient id="shGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dfeef4" stopOpacity=".5" /><stop offset="1" stopColor="#9ab8c4" stopOpacity=".25" /></linearGradient>
    <radialGradient id="shLamp" cx=".5" cy="0" r="1"><stop offset="0" stopColor="#fff2c8" stopOpacity=".55" /><stop offset="1" stopColor="#fff2c8" stopOpacity="0" /></radialGradient></defs>
  <rect width={1080} height={1920} fill="url(#shWall)" />
  <ShopWall t={t} />{/* 2026-12-23 автор: лампа на фоне, маленькая — потом крупно (L103) */}<g transform="translate(250,0) scale(.2)"><path d="M0,-40 V470" stroke="#2a2622" strokeWidth={22} /><path d="M-72,570 H72 Q100,690 290,850 Q326,884 320,930 H-320 Q-326,884 -290,850 Q-100,690 -72,570Z M-54,470 H54 L72,570 H-72Z" fill="#2f6a5c" stroke="#1a1614" strokeWidth={18} /><ellipse cy={930} rx={320} ry={48} fill={L > .5 ? '#fff0c4' : '#26302e'} stroke="#1a1614" strokeWidth={16} /><circle cy={1040} r={92} fill={L > .5 ? '#fff4cc' : '#59606a'} stroke="#1a1614" strokeWidth={12} /></g>{L > .3 && <circle cx={250} cy={206} r={170} fill="#ffe2a0" opacity={.32 * L} style={{ filter: 'blur(36px)' }} />}
  {/* холодильник с напитками справа: светится изнутри */}
  <rect x={800} y={230} width={280} height={1120} rx={10} fill="#e8eaee" /><rect x={818} y={260} width={244} height={1040} fill={L > .3 ? '#cfe8f4' : '#1a2228'} />
  {[0, 1, 2, 3, 4].map(r => <g key={r}><rect x={818} y={460 + r * 200} width={244} height={8} fill="#aab4bc" />{Array.from({ length: 6 }, (_, i) => <Bot key={i} x={842 + i * 40} y={458 + r * 200} h={150} w={34} c={['#c8302a', '#f4a020', '#2a8a4a', '#3a3a3a', '#e8e8e8', '#2a5ab0'][(i + r) % 6]} lab={['#fff', '#2a5a2a', '#f4f0e0', '#c8302a', '#2a5ab0', '#f4f0e0'][(i + r) % 6]} />)}</g>)}
  <rect x={818} y={260} width={244} height={1040} fill="#fff" opacity={.12} /><rect x={836} y={270} width={18} height={1020} fill="#fff" opacity={.25} />
  {/* вентилятор на стене: крутится, на отключении замедляется */}
  <g transform="translate(640,250)"><rect x={-8} y={-60} width={16} height={60} fill="#d8d8d8" /><circle r={78} fill="none" stroke="#e8e8e8" strokeWidth={5} />{[0, 120, 240].map(a => <ellipse key={a} rx={60} ry={20} cx={34} fill="#f4f4f4" opacity={.85} transform={`rotate(${a + fanA})`} />)}<circle r={14} fill="#bcbcbc" />
    {[...Array(8)].map((_, i) => <line key={i} x1={0} y1={0} x2={Math.cos(i * .785) * 78} y2={Math.sin(i * .785) * 78} stroke="#e8e8e8" strokeWidth={2} />)}</g>
  {/* календарь и лампа под потолком */}
  <rect x={300} y={0} width={480} height={22} fill={L > .3 ? '#fff8e0' : '#3a3428'} /><rect x={300} y={0} width={480} height={700} fill="url(#shLamp)" opacity={L} />
</g>;
// прилавок: стеклянная витрина, весы, телефон со счётчиком, аппараты; карточка «Резинки для волос» на крючке — много резинок,
// купленные продавцом лежат кучкой у аппарата (он так уже давно); plus — «+1» летит от аппарата к телефону
const Tie: React.FC<{ x: number; y: number; c: string; r?: number; rot?: number }> = ({ x, y, c, r = 14, rot = 0 }) => <g transform={`translate(${x},${y}) rotate(${rot}) scale(1,.8)`}><circle r={r} fill="none" stroke={c} strokeWidth={r * .5} /><circle r={r} fill="none" stroke="#fff" strokeWidth={r * .12} opacity={.35} strokeDasharray="3 5" /></g>;
const TIE_C = ['#e85a9a', '#2a2a2a', '#5a8ae8', '#e8b040', '#9a5ae8', '#2aa87a', '#e84a3a', '#f4f0e4'];
// витрина у кассы: на каждой полке — свой ряд разных товаров (шоколад, соки, печенье, жвачка, банки с конфетами, спички, батарейки)
const GOODS: [string, number][][] = [
  [['choc', 110], ['juice', 70], ['juice2', 70], ['jar', 120], ['gum', 60], ['cookie', 140], ['match', 60], ['choc2', 110], ['juice', 70], ['batt', 90]],
  [['cookie2', 150], ['jar2', 120], ['choc', 100], ['wafer', 130], ['gum2', 60], ['juice2', 70], ['candy', 150], ['match', 60], ['choc2', 110]]];
const Good: React.FC<{ k: string; x: number; y: number; w: number }> = ({ k, x, y, w }) => { const b = y; // y — полка (низ товара)
  switch (k.replace(/\d$/, '')) {
    case 'choc': { const c = k === 'choc' ? '#5a2a8a' : '#c8302a'; return <g>{[0, 1, 2].map(j => <g key={j}><rect x={x} y={b - 44 - j * 22} width={w} height={20} rx={3} fill={c} /><rect x={x + w * .32} y={b - 44 - j * 22} width={w * .36} height={20} fill="#f4e8d0" opacity={.85} /></g>)}</g>; }
    case 'juice': { const c = k === 'juice' ? '#f08a1a' : '#3aa84a'; return <g><rect x={x + 6} y={b - 120} width={w - 12} height={120} rx={4} fill={c} /><path d={`M${x + 6},${b - 120} L${x + w / 2},${b - 136} L${x + w - 6},${b - 120}Z`} fill={c} /><circle cx={x + w / 2} cy={b - 70} r={16} fill="#fff" opacity={.8} /><rect x={x + 10} y={b - 30} width={w - 20} height={10} fill="#fff" opacity={.5} /></g>; }
    case 'jar': { const c = k === 'jar' ? ['#e85a9a', '#e8b040', '#5a8ae8'] : ['#c8302a', '#f4f0e4', '#2aa87a']; return <g><rect x={x + 8} y={b - 110} width={w - 16} height={110} rx={14} fill="#cfe4ea" opacity={.35} />{Array.from({ length: 14 }, (_, j) => <circle key={j} cx={x + 22 + (j % 5) * (w - 44) / 4} cy={b - 14 - Math.floor(j / 5) * 22} r={9} fill={c[j % 3]} />)}<rect x={x + 14} y={b - 126} width={w - 28} height={18} rx={4} fill="#8a6a4a" /></g>; }
    case 'gum': return <g>{[0, 1, 2, 3].map(j => <rect key={j} x={x + 4} y={b - 18 - j * 18} width={w - 8} height={16} rx={3} fill={k === 'gum' ? '#3ab8e8' : '#e8e04a'} stroke="#fff" strokeOpacity={.4} />)}</g>;
    case 'cookie': return <g><path d={`M${x},${b} Q${x - 6},${b - 45} ${x},${b - 90} L${x + w},${b - 90} Q${x + w + 6},${b - 45} ${x + w},${b}Z`} fill={k === 'cookie' ? '#d8a040' : '#2a5aa8'} /><ellipse cx={x + w / 2} cy={b - 45} rx={w * .26} ry={22} fill="#7a4a1a" /><rect x={x + 8} y={b - 88} width={w - 16} height={12} fill="#fff" opacity={.4} /></g>;
    case 'wafer': return <g>{[0, 1].map(j => <g key={j}><rect x={x} y={b - 34 - j * 36} width={w} height={32} rx={4} fill="#e8d4a0" /><rect x={x + 10} y={b - 30 - j * 36} width={w * .5} height={24} fill="#c8302a" /></g>)}</g>;
    case 'match': return <g>{[0, 1, 2].map(j => <g key={j}><rect x={x + 4} y={b - 26 - j * 28} width={w - 8} height={26} fill="#f4e8d0" /><rect x={x + 10} y={b - 22 - j * 28} width={w - 20} height={18} fill="#2a5aa8" /></g>)}</g>;
    case 'batt': return <g><rect x={x} y={b - 130} width={w} height={130} rx={6} fill="#1a1a1e" /><rect x={x + 6} y={b - 124} width={w - 12} height={30} fill="#e8b040" />{[0, 1, 2, 3].map(j => <rect key={j} x={x + 10 + j * (w - 20) / 4} y={b - 80} width={(w - 20) / 4 - 4} height={60} rx={4} fill="#c8c8cc" />)}</g>;
    default: return <g>{Array.from({ length: 9 }, (_, j) => <path key={j} d={`M${x + 12 + (j % 5) * 28},${b - 12 - Math.floor(j / 5) * 22} l-10,-6 l0,12z M${x + 12 + (j % 5) * 28},${b - 12 - Math.floor(j / 5) * 22} l10,-6 l0,12z`} fill={TIE_C[j % 8]} />)}<rect x={x} y={b - 4} width={w} height={4} fill="#8a6a4a" /></g>;
  } };
const ShowcaseGoods: React.FC = () => <g>{GOODS.map((row, r) => { let x = 50; const y = 1510 + r * 190;
  return <g key={r}><rect x={30} y={y} width={1020} height={8} fill="#cfe4ea" opacity={.35} />{row.map(([k, w], i) => { const el = <Good key={i} k={k} x={x} y={y} w={w} />; x += w + 14; return el; })}</g>; })}</g>;
const Counter: React.FC<{ t: number; L: number; n: number; st: PayState; scan: number; on: number; ties: number; pulse: number; bought?: number; plus?: number }> = ({ t, L, n, st, scan, on, ties, pulse, bought = 0, plus = -1 }) => <g>
  <rect x={0} y={1270} width={1080} height={650} fill="#6a4a30" /><rect x={30} y={1300} width={1020} height={420} fill="#2a2220" />
  {/* правки v2 (19.12): вместо сетки одинаковых коробок — разные товары витрины у кассы, две полки */}
  <ShowcaseGoods />
  <rect x={30} y={1300} width={1020} height={420} fill="url(#shGlass)" /><path d="M60,1300 L200,1720" stroke="#fff" strokeWidth={14} opacity={.18} />
  <rect x={0} y={1240} width={1080} height={40} fill="#c8b8a0" /><rect x={0} y={1240} width={1080} height={8} fill="#fff" opacity={.4} />
  <g transform="translate(170,1240)"><rect x={-110} y={-40} width={220} height={40} rx={8} fill="#d8dce0" /><rect x={-90} y={-58} width={180} height={18} rx={6} fill="#b8bcc0" /><rect x={-60} y={-30} width={70} height={20} fill="#1a2a1a" /><text x={-25} y={-15} textAnchor="middle" fontFamily="JBM" fontSize={16} fill="#5aff7a" opacity={L}>0.000</text></g>
  <PhoneStand x={200} y={1090} />  <CounterPhone x={200} y={1090} s={.5} n={n} rot={-10} glow={1} pulse={pulse} /><PhoneStand x={200} y={1090} front />
  {/* купленные резинки — кучка у аппарата */}{Array.from({ length: 9 + bought }, (_, i) => <Tie key={'b' + i} x={540 + (hash(i + 5) - .5) * 120} y={1232 - hash(i + 9) * 14 - (i > 8 ? 6 : 0)} c={TIE_C[i % 8]} r={13} rot={hash(i) * 180} />)}
  {/* карточка на стойке: «Резинки для волос 30 ₸», резинки рядами */}
  <g transform="translate(880,860)"><rect x={-4} y={0} width={8} height={380} fill="#8a8a8a" /><rect x={-26} y={-6} width={52} height={10} rx={4} fill="#aaa" />
    <rect x={-84} y={0} width={168} height={260} rx={8} fill="#f4ecd8" /><rect x={-84} y={0} width={168} height={44} rx={8} fill="#e85a9a" />
    <text x={0} y={20} textAnchor="middle" fontFamily="Int" fontWeight={800} fontSize={13} fill="#fff">РЕЗИНКИ ДЛЯ ВОЛОС</text><text x={0} y={38} textAnchor="middle" fontFamily="Int" fontWeight={900} fontSize={15} fill="#fff">30 ₸</text>
    {Array.from({ length: 20 }, (_, i) => i < ties ? <Tie key={i} x={-60 + (i % 5) * 30} y={72 + Math.floor(i / 5) * 46} c={TIE_C[i % 8]} r={12} /> : <circle key={i} cx={-60 + (i % 5) * 30} cy={72 + Math.floor(i / 5) * 46} r={3} fill="#bbb" />)}</g>
  {/* «+1» от аппарата к телефону */}{plus >= 0 && plus <= 1 && (() => { const x = lerp(700, 220, plus), y = lerp(1040, 960, plus) - Math.sin(plus * Math.PI) * 160;
    return <g transform={`translate(${x},${y}) scale(${1 + Math.sin(plus * Math.PI) * .3})`} opacity={plus < .85 ? 1 : (1 - plus) / .15}><circle r={46} fill="#2bb24c" /><text y={15} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={42} fill="#fff">+1</text></g>; })()}
  {/* 2026-12-18 автор: «каспи алақан наперёд» — аппарат поверх карточки с резинками */}
  <PalmPay x={720} y={1150} s={.62} st={st} t={t} on={on} scan={scan} />
</g>;

// ── ПАВЛОДАР (2026-12-18 по правкам автора): без бумаги и без покупателя; продавец сам платит ладонью за резинки и «накручивает»
// счётчик: каждый раз видно «+1» на телефоне. Третья оплата — на общем плане, свет гаснет под ладонью; потом его лицо крупно.
export const SH = { A: 0, B: 1.0, C: 1.6, D: 2.6, F: 3.6, G: 4.35, H: 4.9, END: 6.2 }; // 2026-12-18: кат на 0:35 части (без «Миллион…»)
export const SHOP2_OFF = SH.G; // когда свет гаснет (для мини-карты)
export const KzShop2: React.FC<ShotP> = ({ t }) => { const c = SH;
  const P1 = c.C + .65, P2 = c.D + .55; // моменты оплаты (ладонь у сканера)
  const n = t < P1 + .45 ? 13999997 : t < P2 + .45 ? 13999998 : 13999999; const pulse = Math.max(0, 1 - Math.abs(t - (P1 + .5)) * 6, 1 - Math.abs(t - (P2 + .5)) * 6);
  const plus = t > P1 && t < P1 + .55 ? (t - P1) / .5 : t > P2 && t < P2 + .55 ? (t - P2) / .5 : -1;
  const L = t < c.G ? 1 : t < c.G + .2 ? (Math.floor(t * 30) % 2 ? .5 : 0) : 0; const fanA = t < c.G ? t * 900 : c.G * 900 + (1 - Math.exp(-(t - c.G) * 2)) * 260;
  const ties = t < c.C + .3 ? 14 : t < c.D + .3 ? 13 : t < c.F + .2 ? 12 : 11, bought = t < c.C + .6 ? 0 : t < c.D + .6 ? 1 : 2;
  const pay = (a: number): [PayState, number] => { const k = t - a; return k < .2 ? ['sum', 0] : k < .55 ? ['scan', (k - .2) / .35] : ['ok', 1]; };
  let st: PayState = 'idle', scan = 0; if (t >= c.C && t < c.D) [st, scan] = pay(c.C + .1); else if (t >= c.D && t < c.F) [st, scan] = pay(c.D + .0); else if (t >= c.F) { st = 'scan'; scan = clamp((t - c.F - .3) / .6) * .95; }
  const on = t < c.G ? 1 : t < c.G + .2 ? (Math.floor(t * 30) % 2 ? .4 : 0) : 0; if (t >= c.G + .2) st = 'off';
  const sh = t < c.B ? 'A' : t < c.C ? 'B' : t < c.H ? 'C' : 'H';
  const dark = lerp(.1, .85, 1 - L);
  const seller = (arms: any, expr: string, look: [number, number]) => <Fig who="shopw" x={540} y={1942} s={1.35} t={t} yaw={0} seed={161} dark={dark} expr={expr} look={look} arms={arms} noTorch />;
  const REST = { hand: [-170, 470], pose: 'relaxed', view: 'back', hint: [-1, .4] };
  // берёт резинку с карточки (справа, x≈880) → ладонь к сканеру (x≈760)
  const grabPay = (a: number) => { const k = t - a; const g = ease(k, 0, .28), p = ease(k, .32, .55), back = ease(k, .8, 1.0);
    return [REST, { hand: [lerp(lerp(lerp(150, 250, g), 178, p), 150, back), lerp(lerp(lerp(395, 300, g), 290, p), 395, back)] /* 2026-12-18 автор «рука проваливается»: покой — ладонь на прилавке (y 395), не ниже края */, pose: p > .5 && back < .5 ? 'open_palm' : 'pinch', view: p > .5 ? 'back' : undefined, hint: [1, .6] }]; };
  const arms = sh === 'A' ? [{ hand: [-150, 395], pose: 'relaxed', view: 'back', hint: [-1, .4] }, { hand: [270, 395], pose: 'relaxed', view: 'back', hint: [1, .4] }] /* 2026-12-18 автор «почему два телефона?» — в руке телефона нет, счётчик только на телефоне на прилавке */
    : t < c.D ? grabPay(c.C) : t < c.F ? grabPay(c.D - .1) : (() => { const k = ease(t, c.F, c.F + .4); return [REST, { hand: [lerp(150, 178, k), lerp(395, 290, k)], pose: 'open_palm', view: 'back', hint: [1, .6] }]; })();
  const expr = sh === 'A' ? 'focus' : t < c.F ? 'grin' : t < c.G + .1 ? 'focus' : 'shock'; const look: [number, number] = sh === 'A' ? [-.2, .7] : [.5, .5];
  return <KShot t={t} id={'shop2' + sh} hh={1.2}>
    {(sh === 'A' || sh === 'C') && (() => { const z = sh === 'A' ? lerp(1, 1.05, t / c.B) : 1.1 + (t - c.C) * .015; const fx = 540, fy = 1000;
      return <g transform={`translate(${fx},${fy}) scale(${z}) translate(${-fx},${-fy})`}>
        <ShopSet t={t} L={L} pu={0} fanA={fanA} />{seller(arms, expr, look)}<Counter t={t} L={L} n={n} st={st} scan={scan} on={on} ties={ties} pulse={pulse} bought={bought} plus={plus} />
        {(sh === 'A' || sh === 'C') && <g><defs><clipPath id="shHand"><rect x={700} y={760} width={380} height={500} /></clipPath></defs><g clipPath="url(#shHand)">{seller(arms, expr, look)}</g></g>}
        {L < 1 && <rect x={-200} y={-200} width={1480} height={2400} fill="#04050a" opacity={.78 * (1 - L)} />}
        {L < 1 && <g><circle cx={200} cy={1090} r={190} fill="#cfe0ff" opacity={.16} style={{ filter: 'blur(30px)', mixBlendMode: 'screen' } as any} /><PhoneStand x={200} y={1090} /><CounterPhone x={200} y={1090} s={.5} n={n} rot={-10} glow={1} pulse={pulse} /><PhoneStand x={200} y={1090} front /></g>}
      </g>; })()}
    {sh === 'B' && <g>{/* 18.12 «заполнение»: телефон на прилавке, за ним — полки магазина в расфокусе */}
      <g style={{ filter: 'blur(12px) brightness(.8)' } as any} transform="translate(540,700) scale(1.5) translate(-540,-700)"><ShopSet t={t} L={1} pu={0} fanA={t * 900} /></g>
      <path d="M-40,1240 L1120,1240 L1120,1920 L-40,1920Z" fill="#c8b8a0" /><rect x={-40} y={1240} width={1160} height={10} fill="#fff" opacity={.4} /><rect x={-40} y={1240} width={1160} height={680} fill="url(#shLamp)" opacity={.3} />
      <ellipse cx={560} cy={1555} rx={260} ry={34} fill="#000" opacity={.3} />
      <CounterPhone x={540} y={980} s={2.6} n={n} rot={-4 + (t - c.B) * 2} /></g>}
    {sh === 'H' && <g>{/* его реакция крупно: в темноте, снизу свет экрана телефона; за ним — тёмные полки в расфокусе */}<rect width={1080} height={1920} fill="#05060c" />
      <g style={{ filter: 'blur(10px) brightness(.32) saturate(.6)' } as any} transform="translate(540,600) scale(1.7) translate(-540,-600)"><ShopSet t={t} L={1} pu={0} fanA={SH.G * 900} /></g>
      <ellipse cx={540} cy={1500} rx={520} ry={700} fill="#cfe0ff" opacity={.12} style={{ filter: 'blur(40px)' } as any} />
      <Fig who="shopw" x={540} y={3650} s={3.0} t={t} yaw={0} seed={161} dark={.5} expr={t < c.H + .9 ? 'shock' : 'sad'} look={[.05, t < c.H + .9 ? -.1 : .5]} noTorch talk={false} /></g>}
  </KShot>; };

// ── ПАВЛОДАР 19:53: апа платит ладонью за хлеб → 14 000 000-я оплата → «+1 000 000 бонусов» (разбор §12.3, вариант А) ──
export const PV = { A: 0, B: 1.6, C: 2.5, END: 4.0 };
const Snow: React.FC<{ t: number; x: number; y: number; w: number; h: number; n?: number }> = ({ t, x, y, w, h, n = 40 }) => <g>{Array.from({ length: n }, (_, i) => { const sx = x + hash(i) * w + Math.sin(t * 1.3 + i) * 10; const sy = y + ((hash(i + 7) * h + t * (40 + hash(i + 3) * 60)) % h); return <circle key={i} cx={sx} cy={sy} r={2 + hash(i + 9) * 3} fill="#fff" opacity={.8} />; })}</g>;
const Loaf: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = '#c8843a' }) => <g transform={`translate(${x},${y}) scale(${s})`}><path d="M-60,0 Q-64,-44 -20,-50 L20,-50 Q64,-44 60,0Z" fill={c} /><path d="M-60,0 Q-64,-44 -20,-50 L20,-50 Q64,-44 60,0Z" fill="url(#ppShade)" />{[-30, -6, 18].map(k => <path key={k} d={`M${k},-46 q10,8 14,30`} stroke="#8a5a2a" strokeWidth={4} fill="none" />)}<rect x={-58} y={-4} width={116} height={6} fill="#000" opacity={.2} /></g>;
const PavShop: React.FC<{ t: number }> = ({ t }) => <g>
  <defs><linearGradient id="pvWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a8a88" /><stop offset="1" stopColor="#5a6a68" /></linearGradient><linearGradient id="ppShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".08" /><stop offset="1" stopColor="#000" stopOpacity=".25" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#pvWall)" />
  {/* окно в морозных узорах: снаружи ночь, снег, фонарь */}
  <rect x={40} y={250} width={420} height={640} fill="#e8eef2" /><rect x={56} y={266} width={388} height={608} fill="#1a2a4a" /><circle cx={330} cy={420} r={120} fill="#ffd890" opacity={.25} style={{ filter: 'blur(20px)' } as any} />
  <Snow t={t} x={56} y={266} w={388} h={608} /><rect x={56} y={266} width={388} height={608} fill="url(#pvFrost)" />
  <defs><radialGradient id="pvFrost" cx=".5" cy=".5" r=".7"><stop offset=".55" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#f4f8ff" stopOpacity=".8" /></radialGradient></defs>
  <rect x={246} y={266} width={8} height={608} fill="#e8eef2" /><rect x={56} y={560} width={388} height={8} fill="#e8eef2" />
  {/* хлебные полки за кассой */}
  {[520, 720, 920].map((y, r) => <g key={r}><rect x={540} y={y} width={540} height={14} fill="#a87a4a" />{Array.from({ length: 5 }, (_, i) => <Loaf key={i} x={600 + i * 100} y={y} s={.8} c={['#c8843a', '#a8642a', '#d8a050'][(i + r) % 3]} />)}</g>)}
  <g transform="translate(810,330)"><rect x={-120} y={-40} width={240} height={70} rx={8} fill="#2a5a3a" /><text x={0} y={10} textAnchor="middle" fontFamily="Int" fontWeight={900} fontSize={38} fill="#f4f0e0">ХЛЕБ</text></g>
  <Tag x={700} y={560} p="140 ₸" /><Tag x={900} y={760} p="160 ₸" />
</g>;
const PavCounter: React.FC<{ t: number; st: PayState; scan: number }> = ({ t, st, scan }) => <g>
  <rect x={520} y={1240} width={560} height={680} fill="#4a3424" /><rect x={520} y={1240} width={560} height={30} fill="#c8b8a0" /><rect x={520} y={1240} width={560} height={6} fill="#fff" opacity={.4} />
  <rect x={540} y={1300} width={520} height={400} fill="#3a281c" /><rect x={560} y={1320} width={480} height={360} fill="#2a1c14" opacity={.6} />
  <PalmPay x={720} y={1150} s={.62} st={st} t={t} scan={scan} sum="140 ₸" item="Хлеб пшеничный" />
</g>;
export const KzPay: React.FC<ShotP> = ({ t }) => { const c = PV; const sh = t < c.B ? 'A' : t < c.C ? 'B' : 'C';
  const k = t - .5; const st: PayState = k < 0 ? 'sum' : k < .45 ? 'scan' : 'ok'; const reach = ease(t, .15, .55);
  // апа: x 430, s 1.25 → экран = (430 + x·1.25, 650 + y·1.25); камера аппарата (765,1150) = локально (268, 400)
  const apaArms = [{ hand: [-110, 470], pose: 'fist', hint: [-1, .4], item: <Loaf x={0} y={30} s={.55} /> }, { hand: [lerp(120, 262, reach), lerp(470, 395, reach)], pose: reach > .5 ? 'open_palm' : 'relaxed', view: reach > .5 ? 'back' : undefined, hint: [1, .6] }];
  return <KShot t={t} id={'pay' + sh} hh={1.2}>
    {sh === 'A' && <g transform={`translate(540,1100) scale(${1 + t * .03}) translate(-540,-1100)`}><PavShop t={t} />
      <Fig who="c2" x={900} y={1916} s={1.3} t={t} yaw={-15} seed={171} dark={.15} expr="neutral" look={[-.5, .4]} arms={[{ hand: [-150, 470], pose: 'relaxed', view: 'back', hint: [-1, .4] }, { hand: [120, 470], pose: 'relaxed', view: 'back', hint: [1, .4] }]} noTorch />
      <PavCounter t={t} st={st} scan={clamp(k / .45)} />
      <Fig who="apa" x={430} y={1900} s={1.25} t={t} yaw={-25} seed={172} dark={.12} expr="neutral" look={[.6, .4]} arms={apaArms} noTorch />
      {/* пар изо рта — холодно */}<ellipse cx={520 + (t % 1) * 40} cy={520 - (t % 1) * 30} rx={30 + (t % 1) * 30} ry={18} fill="#fff" opacity={.25 * (1 - (t % 1))} style={{ filter: 'blur(6px)' } as any} /></g>}
    {sh === 'B' && <g><rect width={1080} height={1920} fill="#3a3430" /><CounterPhone x={540} y={980} s={2.6} n={14000000} rot={3} bonus="+1 000 000" pulse={Math.max(0, 1 - (t - c.B) * 3)} />
      {/* конфетти-искры */}{Array.from({ length: 24 }, (_, i) => { const a = hash(i) * 6.28, r = (t - c.B) * (300 + hash(i + 5) * 500); return <rect key={i} x={540 + Math.cos(a) * r} y={700 + Math.sin(a) * r + (t - c.B) * (t - c.B) * 400} width={14} height={8} fill={['#f4c020', '#2bb24c', RED, '#fff'][i % 4]} transform={`rotate(${i * 40} ${540 + Math.cos(a) * r} ${700 + Math.sin(a) * r})`} />; })}</g>}
    {sh === 'C' && <g><PavShop t={t} /><rect width={1080} height={1920} fill="#000" opacity={.2} />
      <Fig who="apa" x={540} y={3300} s={2.5} t={t} yaw={-8} seed={172} dark={.1} expr={t < c.C + .4 ? 'shock' : 'smile'} look={[-.1, .5]} talk={t > c.C + .1 && t < c.END - .3}
        arms={[undefined, { hand: [80, 300], pose: 'phone_grip', item: 'phone', hint: [.4, 1] }]} noTorch /></g>}
  </KShot>; };

// ── ПАВЛОДАР 20:03: та же апа дома — щелчок, темно; свеча: «Бонусы есть… света нет» ──
export const PAV2_OFF = .35;
export const KzCandle: React.FC<ShotP> = ({ t }) => { const off = PAV2_OFF; const L = t < off ? 1 : 0; const cn = ease(t, 1.0, 1.5); const fl = 1 + Math.sin(t * 23) * .06 + Math.sin(t * 9) * .05;
  return <KShot t={t} id="candle" hh={1}>
    <rect width={1080} height={1920} fill={L ? '#b8a890' : '#0a0a10'} />
    {L ? <g><rect x={640} y={300} width={360} height={560} fill="#1a2a4a" /><Snow t={t} x={640} y={300} w={360} h={560} n={20} /><rect x={0} y={1500} width={1080} height={420} fill="#6a5040" /></g>
      : <g><rect x={640} y={300} width={360} height={560} fill="#0e1424" /><Snow t={t} x={640} y={300} w={360} h={560} n={20} /></g>}
    {/* часы на стене — встали */}<g transform="translate(240,420)" opacity={L ? 1 : .35 + cn * .4}><circle r={90} fill="#f4f0e6" stroke="#5a4a3a" strokeWidth={10} /><line x1={0} y1={0} x2={0} y2={-60} stroke="#222" strokeWidth={8} /><line x1={0} y1={0} x2={18} y2={-4} stroke="#222" strokeWidth={10} /></g>
    <Fig who="apa" x={540} y={3150} s={2.4} t={t} yaw={-5} seed={172} dark={L ? .1 : lerp(.95, .45, cn)} expr={t < off + .3 ? 'shock' : 'sad'} look={[0, .1]} talk={t > 1.5 && t < 2.8}
      arms={[{ hand: [-110, 250], pose: 'fist', hint: [-.4, 1], itemUpright: true, item: <g><rect x={-14} y={-110} width={28} height={110} rx={4} fill="#f4ecd8" /><line x1={0} y1={-110} x2={0} y2={-122} stroke="#222" strokeWidth={3} />{cn > 0 && <ellipse cx={0} cy={-140} rx={10 * fl} ry={22 * fl} fill="#ffd060" opacity={cn} />}</g> }, { hand: [110, 380], pose: 'phone_grip', item: 'phone', hint: [.4, 1] }]} noTorch />
    {cn > 0 && <circle cx={300} cy={900} r={520 * fl} fill="#ffb860" opacity={.22 * cn} style={{ mixBlendMode: 'screen', filter: 'blur(30px)' } as any} />}
  </KShot>; };

// ── ТУРКЕСТАН (разбор §12.1): современная тойхана 2026 — LED-стена с именами и датой, хрустальные люстры, головы-прожекторы,
// танцпол, круглые столы в белом, стулья в чехлах. Ковров и «восточных» обоев НЕТ, национальное — в орнаменте на экране.
// Гэг «фанера поехала»: питание садится — фонограмма тянется вниз (звук даст автор), певец ещё секунду поёт в тишине, зал
// поворачивается; гость: «Он что, под фанеру?!»; асаба в темноте: «Той жалғаса береді!», гости поднимают фонарики.
export const TY = { OFF: 1.0, SLOW: 1.0, DEAD: 1.85, MOUTH: 2.55, Q: 2.75, ASABA: 3.55, END: 5.2 };
const Chand: React.FC<{ x: number; y: number; s: number; on: number; t: number }> = ({ x, y, s, on, t }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <line x1={0} y1={-400} x2={0} y2={-60} stroke="#c8b070" strokeWidth={4} />
  {[0, 1, 2].map(r => <g key={r}>{Array.from({ length: 9 + r * 4 }, (_, i) => { const a = i / (9 + r * 4) * Math.PI * 2 + r * .2, R = 60 + r * 50, cx = Math.cos(a) * R, cy = -40 + r * 45 + Math.sin(a) * R * .22;
    return <g key={i}><line x1={cx} y1={cy - 40} x2={cx} y2={cy} stroke="#dfeaf2" strokeWidth={2} opacity={.6} /><path d={`M${cx - 7},${cy} L${cx},${cy + 26 + (i % 2) * 10} L${cx + 7},${cy}Z`} fill="#eaf4ff" opacity={.55 + .45 * on * (.6 + .4 * Math.sin(t * 5 + i + r))} /></g>; })}</g>)}
  <ellipse cx={0} cy={-40} rx={70} ry={16} fill="#d8c080" />
  {on > 0 && <circle cx={0} cy={20} r={230} fill="url(#kGl)" opacity={.7 * on} />}</g>;
const Head: React.FC<{ x: number; y: number; a: number; on: number; col: string }> = ({ x, y, a, on, col }) => <g transform={`translate(${x},${y})`}>
  {on > 0 && <path d={`M0,0 L${Math.sin(a) * 1400 - 90},${Math.cos(a) * 1400} L${Math.sin(a) * 1400 + 90},${Math.cos(a) * 1400}Z`} fill={col} opacity={.16 * on} style={{ mixBlendMode: 'screen' } as any} />}
  <rect x={-22} y={-30} width={44} height={36} rx={8} fill="#1a1a20" /><circle cx={0} cy={10} r={16} fill={on ? col : '#222'} /></g>;
// LED-стена: имена, дата, анимированный орнамент (казахский — на экране, не на стенах). dead: гаснет полосами
const LedWall: React.FC<{ t: number; on: number; dead: number }> = ({ t, on, dead }) => { const bands = 14;
  return <g><rect x={60} y={230} width={960} height={520} fill="#050508" />
    <g opacity={on}><defs><linearGradient id="ledBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2a0a4a" /><stop offset=".5" stopColor="#7a1a5a" /><stop offset="1" stopColor="#1a2a6a" /></linearGradient>
      <clipPath id="ledClip"><rect x={60} y={230} width={960} height={520} /></clipPath></defs>
      <g clipPath="url(#ledClip)"><rect x={60} y={230} width={960} height={520} fill="url(#ledBg)" />
        {/* орнамент «қошқар мүйіз» — бегущий по кругу */}{Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.283 + t * .5; return <path key={i} transform={`translate(${540 + Math.cos(a) * 380},${490 + Math.sin(a) * 200}) rotate(${a * 57.3}) scale(1.4)`} d="M0,0 C-20,-30 -50,-10 -36,10 C-26,24 -10,14 -14,4 M0,0 C20,-30 50,-10 36,10 C26,24 10,14 14,4" stroke="#f4d070" strokeWidth={5} fill="none" opacity={.55} />; })}
        <text x={540} y={380} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={84} fill="#fff" style={{ filter: 'drop-shadow(0 0 18px #ff9ad8)' } as any}>Әсел & Дәурен</text>
        <text x={540} y={450} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={40} letterSpacing={8} fill="#f4d070">ҮЙЛЕНУ ТОЙЫ · 17.12.2026</text>
        {/* помехи и полосы при отключении */}{dead > 0 && Array.from({ length: bands }, (_, i) => <rect key={i} x={60} y={230 + i * 520 / bands} width={960} height={520 / bands} fill={hash(i + Math.floor(t * 20)) > .5 ? '#000' : '#fff'} opacity={hash(i * 3 + Math.floor(t * 30)) * dead * .8} />)}</g></g>
    <rect x={60} y={230} width={960} height={520} fill="none" stroke="#222" strokeWidth={6} /></g>; };
export const KzToy2: React.FC<ShotP> = ({ t }) => { const c = TY;
  // люстры гаснут волной от сцены (центр) к краям; LED — последним, с полосами
  const chOn = (i: number) => 1 - ease(t, c.OFF + i * .12, c.OFF + i * .12 + .15); const led = t < c.OFF ? 1 : t < c.DEAD ? 1 - ease(t, c.DEAD - .2, c.DEAD) * .8 : 0; const dead = t > c.OFF && t < c.DEAD ? ease(t, c.OFF, c.DEAD - .3) : 0;
  const heads = t < c.OFF ? 1 : 1 - ease(t, c.OFF, c.OFF + .08); const D = t < c.OFF ? 0 : ease(t, c.OFF, c.OFF + .5);
  const mouth = t < c.MOUTH; /* певец «поёт» в старом темпе и после отключения: в этом и шутка */ const froze = t > c.MOUTH; const turn = ease(t, c.DEAD - .2, c.DEAD + .3);
  const phones = Array.from({ length: 16 }, (_, i) => t > c.ASABA + .25 + hash(i + 40) * 1.0 ? 1 : 0);
  const pz = ease(t, c.DEAD, c.MOUTH + .2) * (1 - ease(t, c.ASABA - .05, c.ASABA)); const z = lerp(1 + .02 * t, 3.6, pz); const fx = 540, fy = lerp(1000, 545, pz);
  const asabaShot = t >= c.ASABA;
  const dk = (b: number) => lerp(b, .82, D) - (asabaShot ? .25 : 0);
  const guests: [Who3, number, number, number][] = [['g3', 140, 960, .3], ['g5', 330, 1010, .32], ['groom', 760, 990, .31], ['bride', 880, 960, .29], ['c1', 1000, 1030, .33]];
  return <KShot t={t} id="toy2" hh={1.4}><g transform={`translate(540,${fy}) scale(${z}) translate(${-fx},${-fy})`}>
    {/* зал: высокий потолок, светлые стены с подсветкой, без ковров */}
    <rect x={-200} y={-200} width={1480} height={1300} fill={D > .5 ? '#0c0a10' : '#d8ccc0'} /><rect x={-200} y={-200} width={1480} height={1300} fill="#000" opacity={D * .85} />
    <rect x={-200} y={-200} width={1480} height={120} fill="#f4efe8" opacity={1 - D} /><rect x={-200} y={-80} width={1480} height={8} fill="#f4c070" opacity={(1 - D) * .8} />
    <Head x={160} y={120} a={Math.sin(t * 1.6) * .5 + .2} on={heads} col="#b48aff" /><Head x={920} y={120} a={-Math.sin(t * 1.4) * .5 - .2} on={heads} col="#ff8ad8" /><Head x={540} y={110} a={Math.sin(t * 2) * .3} on={heads} col="#8ad8ff" />
    <LedWall t={t} on={led} dead={dead} />
    {/* сцена и танцпол */}<rect x={-200} y={750} width={1480} height={60} fill="#2a2228" /><rect x={-200} y={750} width={1480} height={6} fill="#f4c070" opacity={1 - D} />
    <rect x={-200} y={810} width={1480} height={500} fill="#3a3038" /><rect x={-200} y={810} width={1480} height={500} fill="url(#kGl)" opacity={.25 * heads} />
    {/* дым у сцены */}<ellipse cx={540} cy={800} rx={700} ry={50} fill="#fff" opacity={.12 * (1 - D * .6)} style={{ filter: 'blur(20px)' } as any} />
    {/* синтезаторщик справа, певец по центру с микрофоном */}
    <Fig who="c2" x={860} y={790} s={.22} t={t} yaw={-20} seed={181} dark={dk(.15)} expr={froze ? 'shock' : 'neutral'} look={froze ? [-.7, 0] : [0, .5]} arms={[{ hand: [-60, 420], pose: 'relaxed', view: 'back' }, { hand: [80, 420], pose: 'relaxed', view: 'back' }]} noTorch />
    <rect x={800} y={700} width={120} height={14} rx={4} fill="#111" /><rect x={805} y={702} width={110} height={7} fill="#f4f4f4" opacity={.9} />
    <Fig who="tamada" x={540} y={800} s={.25} t={t} yaw={0} seed={180} dark={dk(.1)} talk={mouth} expr={froze ? 'shock' : 'grin'} look={froze ? [.2, -.1] : [0, -.2]}
      arms={[{ hand: [-110, 470 + (mouth ? Math.sin(t * 6) * 30 : 0)], pose: 'open_palm', hint: [-1, .4] }, { hand: [60, 30], pose: 'fist', item: MIC, hint: [1, .8] }]} noTorch />
    {/* гости на танцполе: танцуют → замерли и повернулись к певцу */}
    {guests.map(([w, x, y, s], i) => <Fig key={w} who={w} x={x} y={y} s={s} t={t} yaw={lerp(i % 2 ? 20 : -20, x < 540 ? -40 : 40, turn)} seed={190 + i} dark={dk(.2)} expr={turn > .5 ? 'shock' : 'smile'} look={turn > .5 ? [(540 - x) / 400, -.1] : [0, .3]}
      arms={turn > .5 ? undefined : [{ hand: [-120, 120 + Math.sin(t * 6 + i) * 40], pose: 'open_palm', hint: [-1, .3] }, { hand: [120, 120 + Math.cos(t * 6 + i) * 40], pose: 'open_palm', hint: [1, .3] }]} noTorch />)}
    {/* люстры над залом (ближе к камере) */}
    {[[540, 130, .7, 0], [200, 150, .8, 1], [880, 150, .8, 1], [-40, 200, 1.1, 2], [1120, 200, 1.1, 2]].map(([x, y, s, i], k) => <Chand key={k} x={x} y={y} s={s} on={chOn(i)} t={t} />)}
    {/* передний план: круглые столы в белом, стулья в чехлах */}
    {[[120, 1150, .42], [540, 1180, .44], [960, 1150, .42]].map(([x, y, k], i) => <ToyTable key={i} x={x} y={y} s={k} d={D * .8} />)}
    <ToyTable x={230} y={1520} s={.9} d={D * .8} /><ToyTable x={880} y={1560} s={.95} d={D * .8} />
    {/* фонарики телефонов — после асабы */}{phones.map((p, i) => p ? <g key={i}><circle cx={60 + hash(i + 7) * 960} cy={900 + hash(i + 8) * 700} r={10} fill="#fff" /><circle cx={60 + hash(i + 7) * 960} cy={900 + hash(i + 8) * 700} r={70} fill="url(#kGl)" opacity={.6} /></g> : null)}
  </g>
    {asabaShot && <g>{/* асаба крупнее слева, в свете телефона снизу */}<rect width={1080} height={1920} fill="#000" opacity={.25} />
      <Fig who="asaba" x={300} y={2900} s={2.0} t={t} yaw={15} seed={185} dark={.5 - phones.filter(Boolean).length * .015} talk={t > c.ASABA + .1 && t < c.END - .4} expr="grin" look={[.4, -.1]}
        arms={[{ hand: [-80, 60], pose: 'fist', item: MIC, hint: [-1, .8] }, { hand: [190, -40], pose: 'open_palm', view: 'palm', hint: [1, .4] }]} noTorch />
      <ellipse cx={300} cy={1500} rx={300} ry={500} fill="#dfe8ff" opacity={.1} style={{ filter: 'blur(40px)', mixBlendMode: 'screen' } as any} /></g>}
  </KShot>; };
type Who3 = 'g3' | 'g5' | 'groom' | 'bride' | 'c1';

// ── БАЙКОНУР 19:49 (разбор §12.4): обратный отсчёт «Три… два… один… Пое—» — тьма (отсылка к «Поехали!»). «Союз» на стартовом
// столе по фото: светлый корпус, четыре боковых блока с конусами, кабель-мачты и фермы обслуживания, газоотводный лоток, прожекторные мачты.
export const BK = { B: 1.3, OFF: 2.45, C: 2.45, D: 3.15, END: 3.9 }; // 2026-12-18 автор: «реакция до осознания, что свет выключился; как фото» — сначала гаснут прожекторы на ракете (C), потом реакция оператора в темноте (D); камера всё время движется
// 2026-12-18 правка автора «плосковато, бери реальные запуски»: по ночным фото стартов «Союза» с Гагаринского старта —
// объём градиентами (цилиндр), ферма между 2-й и 3-й ступенью, САС-игла, конусные боковые блоки с рулями, иней на баках,
// белые струи дренажа кислорода, опорные фермы «тюльпан», газоотводный лоток, прожекторные мачты вдали, степь с горизонтом.
const BkDefs: React.FC<{ lit: number }> = ({ lit }) => <defs>
  <linearGradient id="bkCyl" x1="0" x2="1">{(lit ? ['#7a8290', '#dfe4ea', '#ffffff', '#c8ced6', '#5a6270'] : ['#0a0c12', '#2a2e38', '#3a3e48', '#22262e', '#06080c']).map((c, i) => <stop key={i} offset={[0, .3, .45, .7, 1][i]} stopColor={c} />)}</linearGradient>
  <linearGradient id="bkGrey" x1="0" x2="1">{(lit ? ['#3a3e46', '#8a929c', '#a8b0ba', '#6a727c', '#2a2e36'] : ['#05060a', '#14161c', '#1a1c22', '#101216', '#040508']).map((c, i) => <stop key={i} offset={[0, .3, .45, .7, 1][i]} stopColor={c} />)}</linearGradient>
  <linearGradient id="bkSky" x1="0" y1="0" x2="0" y2="1">{(lit ? ['#02040e', '#0a1430', '#1a2a4a', '#3a3a50'] : ['#010208', '#03050c', '#05070e', '#07080e']).map((c, i) => <stop key={i} offset={[0, .45, .75, 1][i]} stopColor={c} />)}</linearGradient>
  <linearGradient id="bkGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={lit ? '#2a2a2e' : '#06070a'} /><stop offset="1" stopColor={lit ? '#0e0e12' : '#020203'} /></linearGradient>
  <radialGradient id="bkGlow"><stop offset="0" stopColor="#fff2d0" stopOpacity={.5 * lit} /><stop offset="1" stopColor="#fff2d0" stopOpacity={0} /></radialGradient>
  <filter id="bkBlur"><feGaussianBlur stdDeviation="14" /></filter>
</defs>;
const Soyuz: React.FC<{ x: number; y: number; s: number; lit: number; t: number }> = ({ x, y, s, lit, t }) => { const W = 'url(#bkCyl)', G = 'url(#bkGrey)';
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    {/* САС — игла системы спасения и обтекатель */}<rect x={-4} y={-1250} width={8} height={90} fill={G} /><path d="M-14,-1160 L14,-1160 L20,-1110 L-20,-1110Z" fill={G} />
    <path d="M-20,-1110 L-38,-1010 L-38,-880 L38,-880 L38,-1010 L20,-1110Z" fill={W} /><rect x={-38} y={-960} width={76} height={8} fill={G} opacity={.7} />
    {/* третья ступень (тёмная) и открытая ферма-переходник */}<rect x={-34} y={-880} width={68} height={150} fill={G} /><rect x={-34} y={-880} width={68} height={6} fill="#000" opacity={.4} />
    <g>{Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-34 + i * 13.6},-730 L${-34 + (i + 1) * 13.6},-690 M${-34 + (i + 1) * 13.6},-730 L${-34 + i * 13.6},-690`} stroke={lit ? '#6a7078' : '#16181e'} strokeWidth={3} />)}
      {lit > 0 && <path d="M-26,-728 L26,-728 L30,-692 L-30,-692Z" fill="#ffcf80" opacity={.25 + .1 * Math.sin(t * 7)} />}</g>
    {/* центральный блок: шире сверху, сужается к низу (как у «Семёрки»), иней на баке кислорода */}
    <path d="M-42,-690 L42,-690 L42,-420 L30,-30 L-30,-30 L-42,-420Z" fill={W} />
    {lit > 0 && <g opacity={.55}>{Array.from({ length: 14 }, (_, i) => <rect key={i} x={-40 + hash(i) * 70} y={-660 + hash(i + 3) * 200} width={4 + hash(i + 7) * 10} height={2} fill="#fff" />)}</g>}
    {/* боковые блоки: конус сверху, расширяются книзу, тёмный пояс, решётчатые рули */}
    {[-1, 1].map(k => <g key={k}>
      <path d={`M${k * 40},-440 Q${k * 52},-410 ${k * 64},-330 L${k * 112},-40 L${k * 40},-40Z`} fill={W} />
      <path d={`M${k * 44},-360 L${k * 72},-300 L${k * 78},-264 L${k * 42},-264Z`} fill={G} opacity={.85} />
      <path d={`M${k * 104},-90 L${k * 132},-60 L${k * 132},-40 L${k * 104},-40Z`} fill={G} />
      <path d={`M${k * 40},-40 L${k * 112},-40 L${k * 104},-12 L${k * 46},-12Z`} fill={G} /></g>)}
    {/* ближний (фронтальный) блок — даёт объём «пакету» */}<path d="M-26,-430 Q0,-460 26,-430 L52,-40 L-52,-40Z" fill={W} /><path d="M-24,-350 L24,-350 L30,-270 L-30,-270Z" fill={G} opacity={.85} />
    <path d="M-52,-40 L52,-40 L44,-10 L-44,-10Z" fill={G} />
    {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${-88 + i * 44},-10 l-14,30 l28,0z`} fill="#0e0f12" />)}
    {/* дренаж кислорода: белые струи пара с боков */}
    {lit > 0 && [[-1, -560], [1, -620], [-1, -300], [1, -250]].map(([k, yy], i) => <g key={i}>{Array.from({ length: 5 }, (_, j) => { const q = (t * .9 + j / 5 + hash(i) * .3) % 1;
      return <ellipse key={j} cx={k * (50 + q * 170)} cy={yy + q * 260} rx={14 + q * 60} ry={10 + q * 34} fill="#fff" opacity={(1 - q) * .45} filter="url(#bkBlur)" />; })}</g>)}
  </g>; };
const Pad: React.FC<{ t: number; lit: number; steam: number }> = ({ t, lit, steam }) => <g>
  {/* степь до горизонта, огни дальних площадок, бетонный стол и газоотводный лоток */}
  <rect x={-200} y={1090} width={1480} height={900} fill="url(#bkGround)" />
  {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={hash(i + 40) * 1080} cy={1096 + hash(i + 41) * 14} r={2 + hash(i + 42) * 2} fill={lit ? '#ffd890' : '#000'} opacity={lit ? .7 : 0} />)}
  <path d="M-200,1380 L1280,1380 L1280,1990 L-200,1990Z" fill={lit ? '#4a4a50' : '#0c0d10'} /><path d="M80,1380 L1000,1380 L1180,1600 L-100,1600Z" fill={lit ? '#5a5a62' : '#0e0f12'} />
  {Array.from({ length: 7 }, (_, i) => <line key={'sl' + i} x1={-200} y1={1480 + i * i * 12} x2={1280} y2={1480 + i * i * 12} stroke="#000" strokeWidth={3} opacity={.35} />)}{Array.from({ length: 11 }, (_, i) => <line key={'sv' + i} x1={540 + (i - 5) * 90} y1={1460} x2={540 + (i - 5) * 300} y2={1990} stroke="#000" strokeWidth={3} opacity={.3} />)}
  <path d="M330,1380 L750,1380 L820,1460 L260,1460Z" fill="#000" opacity={.85} /><path d="M330,1380 L750,1380" stroke={lit ? '#8a8a90' : '#18181c'} strokeWidth={8} />
  {/* кабель-заправочная мачта справа и отведённые фермы обслуживания */}
  {[-1, 1].map(k => <g key={k}><path d={`M${540 + k * 150},1380 L${540 + k * 250},560`} stroke={lit ? '#a83a22' : '#2a1a18'} strokeWidth={22} />
    {Array.from({ length: 9 }, (_, i) => <line key={i} x1={540 + k * (150 + i * 11)} y1={1380 - i * 91} x2={540 + k * (162 + i * 11)} y2={1380 - (i + 1) * 91} stroke={lit ? '#d8d0c0' : '#1a1a20'} strokeWidth={5} />)}</g>)}
  <g><rect x={790} y={380} width={46} height={1000} fill={lit ? '#7a7e86' : '#14161a'} />{Array.from({ length: 20 }, (_, i) => <path key={i} d={`M790,${380 + i * 50} L836,${430 + i * 50} M836,${380 + i * 50} L790,${430 + i * 50}`} stroke={lit ? '#3a3e46' : '#0a0b0e'} strokeWidth={3} />)}
    <path d="M790,700 Q700,720 640,780" stroke={lit ? '#2a2e36' : '#08090c'} strokeWidth={8} fill="none" />{lit > 0 && <circle cx={813} cy={372} r={8} fill="#ff3020" opacity={.6 + .4 * Math.sin(t * 6)} />}</g>
  {/* пар у основания */}{Array.from({ length: 12 }, (_, i) => { const k = (t * .4 + hash(i)) % 1; return <ellipse key={i} cx={540 + (hash(i + 3) - .5) * 520 + (hash(i + 3) - .5) * k * 320} cy={1380 - k * 220} rx={80 + k * 150} ry={40 + k * 60} fill="#fff" opacity={steam * (1 - k) * (lit ? .38 : .12)} filter="url(#bkBlur)" />; })}
</g>;
// 2026-12-18 автор: «фон подетальнее, фонари получше, небо получше» — решётчатые прожекторные мачты с панелью ламп, ореол и
// объёмный луч с затуханием; небо: Млечный Путь, звёзды разной яркости, подсвеченная снизу дымка, горизонт с МИКом и дальними стартами.
const Floods: React.FC<{ on: number }> = ({ on }) => <g>
  <defs><radialGradient id="bkHalo"><stop offset="0" stopColor="#fffbea" stopOpacity=".9" /><stop offset=".25" stopColor="#ffe9b0" stopOpacity=".35" /><stop offset="1" stopColor="#ffe0a0" stopOpacity="0" /></radialGradient>
    {[1, -1].map(d => <linearGradient key={d} id={'bkBeam' + (d > 0 ? 'R' : 'L')} x1={d > 0 ? 0 : 1} y1="0" x2={d > 0 ? 1 : 0} y2=".6"><stop offset="0" stopColor="#fff4d0" stopOpacity=".32" /><stop offset=".55" stopColor="#fff0c8" stopOpacity=".08" /><stop offset="1" stopColor="#fff0c8" stopOpacity="0" /></linearGradient>)}</defs>
  {([[90, 500, 1, 1], [990, 500, -1, 1], [250, 900, 1, .62], [840, 910, -1, .62]] as const).map(([x, y, d, k], i) => { const H = (1395 - y) * (i > 1 ? .55 : 1), w = 34 * k, st = on ? '#4a4c54' : '#111216';
    return <g key={i} opacity={i > 1 ? .8 : 1}>
      {/* луч к ракете — объёмный, затухает */}{on > 0 && <path d={`M${x},${y} L${540 - d * 40},300 L${540 - d * 10},1400 L${x + d * 40},${y + 60}Z`} fill={`url(#bkBeam${d > 0 ? 'R' : 'L'})`} style={{ mixBlendMode: 'screen' } as any} />}
      {/* решётчатая мачта: сужается кверху, раскосы */}<path d={`M${x - w},${y + H} L${x - w * .35},${y + 30} M${x + w},${y + H} L${x + w * .35},${y + 30}`} stroke={st} strokeWidth={5 * k} />
      {Array.from({ length: 12 }, (_, j) => { const a = j / 12, b = (j + 1) / 12, wa = w * (1 - .65 * (1 - a)), wb = w * (1 - .65 * (1 - b)); const ya = y + 30 + (H - 30) * (1 - a), yb = y + 30 + (H - 30) * (1 - b);
        return <path key={j} d={`M${x - wa},${ya} L${x + wb},${yb} M${x + wa},${ya} L${x - wb},${yb} M${x - wb},${yb} L${x + wb},${yb}`} stroke={st} strokeWidth={2.2 * k} />; })}
      {/* площадка и панель прожекторов 4×3 */}<rect x={x - 62 * k} y={y - 50 * k} width={124 * k} height={80 * k} rx={4} fill={on ? '#26282e' : '#0a0b0e'} />
      {Array.from({ length: 12 }, (_, j) => <rect key={j} x={x - 56 * k + (j % 4) * 29 * k} y={y - 44 * k + Math.floor(j / 4) * 24 * k} width={24 * k} height={19 * k} rx={3 * k} fill={on ? '#fffbe8' : '#16171b'} />)}
      <rect x={x - 66 * k} y={y + 30 * k} width={132 * k} height={5 * k} fill={st} />
      {on > 0 && <><ellipse cx={x} cy={y - 10 * k} rx={230 * k} ry={190 * k} fill="url(#bkHalo)" style={{ mixBlendMode: 'screen' } as any} />
        <rect x={x - 300 * k} y={y - 12 * k} width={600 * k} height={3} fill="#fff6dc" opacity={.35} filter="url(#bkBlur)" /></>}
    </g>; })}</g>;
const BkSky: React.FC<{ t: number; lit: number }> = ({ t, lit }) => <g>
  <defs><linearGradient id="bkSky2" x1="0" y1="0" x2="0" y2="1">{(lit ? ['#010311', '#06102a', '#14214a', '#3a3a58', '#6a5048'] : ['#010208', '#02040c', '#04060e', '#06070d', '#08080c']).map((c, i) => <stop key={i} offset={[0, .35, .7, .9, 1][i]} stopColor={c} />)}</linearGradient></defs>
  <rect x={-200} y={-200} width={1480} height={1300} fill="url(#bkSky2)" />
  {/* Млечный Путь — диагональная дымка с плотными звёздами */}<g transform="rotate(-32 540 500)" opacity={lit ? .55 : .9}><ellipse cx={540} cy={500} rx={900} ry={110} fill="#9fb0e0" opacity={.12} filter="url(#bkBlur)" /><ellipse cx={560} cy={510} rx={700} ry={42} fill="#d8e0ff" opacity={.1} filter="url(#bkBlur)" />
    {Array.from({ length: 160 }, (_, i) => <circle key={i} cx={-300 + hash(i + 300) * 1700} cy={500 + (hash(i + 301) - .5) * 200 * (hash(i + 302) + .2)} r={.6 + hash(i + 303) * 1.3} fill="#eef2ff" opacity={.35 + .5 * hash(i + 304)} />)}</g>
  {Array.from({ length: 170 }, (_, i) => { const r = hash(i + 5); const big = r > .93; return <circle key={i} cx={hash(i) * 1080} cy={hash(i + 99) * 1000} r={big ? 2.6 : .7 + r * 1.6} fill={['#fff', '#dfe8ff', '#fff2d8'][i % 3]} opacity={(lit ? .45 : .95) * (big ? 1 : .55 + .45 * Math.sin(t * (2 + r * 3) + i))} />; })}
  {/* подсвеченная снизу дымка у горизонта (прожекторы и дальние площадки) */}{lit > 0 && Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={(hash(i + 70) * 1300 - 110 + t * 8 * (i % 2 ? 1 : -1))} cy={880 + hash(i + 71) * 170} rx={260 + hash(i + 72) * 220} ry={26 + hash(i + 73) * 22} fill="#c8a890" opacity={.12} filter="url(#bkBlur)" />)}
  {/* горизонт: монтажно-испытательный корпус, дальние стартовые башни и огни */}
  <g fill={lit ? '#0c0e16' : '#030406'}><path d="M-200,1092 L1280,1092 L1280,1100 L-200,1100Z" />
    <path d="M40,1092 L40,1040 L120,1040 L120,1020 L250,1020 L250,1092Z" /><path d="M930,1092 L930,1050 L1000,1050 L1000,1092Z" />
    {[[400, 990], [640, 1010], [1040, 1000]].map(([x, y], i) => <g key={i}><path d={`M${x - 6},1092 L${x - 3},${y} L${x + 3},${y} L${x + 6},1092Z`} />{lit > 0 && <circle cx={x} cy={y - 4} r={3} fill="#ff4030" opacity={.5 + .5 * Math.sin(t * 5 + i * 2)} />}</g>)}</g>
  {lit > 0 && <g>{Array.from({ length: 14 }, (_, i) => <rect key={i} x={50 + (i % 7) * 28} y={1028 + Math.floor(i / 7) * 22} width={10} height={6} fill="#ffd890" opacity={.5 + .4 * hash(i + 90)} />)}
    <ellipse cx={540} cy={1092} rx={760} ry={40} fill="#ffcf90" opacity={.18} filter="url(#bkBlur)" /></g>}
</g>;
// ── ПУЛЬТОВАЯ Байконура (18.12, «плоский фон, полоски»): по фото пультовых космодрома/ЦУП — зал в глубину, ряды пультов с людьми,
//    на стене большой экран с картой и трассой выведения, слева телеметрия (таблица по-русски), справа видео со стартового стола.
const TEL: [string, string][] = [['ДАВЛ. БАК О', '2.41 атм'], ['ДАВЛ. БАК Г', '2.38 атм'], ['ТЕМП. О2', '−182.6 °C'], ['ЗАПРАВКА', '100 %'], ['ПИТАНИЕ', 'БОРТ'], ['КАБ.-МАЧТА', 'ОТВЕДЕНА'], ['ГОТОВН. СУ', 'ДА']];
const ControlRoom: React.FC<{ t: number; lit: number; digits: number }> = ({ t, lit, digits }) => { const VY = 760; /* линия горизонта зала */
  const scr = (x: number, y: number, w: number, h: number, body: React.ReactNode, title: string) => <g>
    <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx={6} fill="#07090c" stroke="#2a3038" strokeWidth={2} />
    <g opacity={lit}><rect x={x} y={y} width={w} height={h} fill="#06121c" /><rect x={x} y={y} width={w} height={24} fill="#0e2a40" />
      <text x={x + 10} y={y + 17} fontFamily="JBM" fontWeight={700} fontSize={14} fill="#9fd4ff">{title}</text>{body}
      <rect x={x} y={y} width={w} height={h} fill="url(#crGlass)" /></g></g>;
  return <g>
    <defs><linearGradient id="crWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1c232e" /><stop offset="1" stopColor="#262f3c" /></linearGradient>
      <linearGradient id="crFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1f28" /><stop offset="1" stopColor="#0c0f14" /></linearGradient>
      <linearGradient id="crGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".08" /><stop offset=".4" stopColor="#fff" stopOpacity="0" /></linearGradient>
      <linearGradient id="crDesk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a5260" /><stop offset=".15" stopColor="#2c323c" /><stop offset="1" stopColor="#14181e" /></linearGradient>
      <radialGradient id="crSpill" cx=".5" cy=".3" r=".7"><stop offset="0" stopColor="#4a8ac8" stopOpacity=".28" /><stop offset="1" stopColor="#4a8ac8" stopOpacity="0" /></radialGradient></defs>
    {/* потолок в перспективе с панелями света, стена, пол */}
    <rect width={1080} height={1920} fill="url(#crWall)" />
    <path d={`M0,0 L1080,0 L900,140 L180,140Z`} fill="#141920" />
    {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M${120 + i * 250},10 L${300 + i * 250},10 L${290 + i * 190 - 30},120 L${190 + i * 190},120Z`} fill={lit ? '#cfe0f0' : '#0c0e12'} opacity={lit ? .55 : 1} />)}
    <rect x={0} y={VY} width={1080} height={1920 - VY} fill="url(#crFloor)" />
    {Array.from({ length: 9 }, (_, i) => <line key={i} x1={540} y1={VY} x2={-1400 + i * 480} y2={1920} stroke="#000" strokeWidth={2} opacity={.25} />)}
    {/* стена-экран: телеметрия | карта с трассой | видео со старта */}
    {scr(24, 170, 250, 330, <g>{TEL.map(([k, v], i) => <g key={i}><text x={34} y={226 + i * 38} fontFamily="JBM" fontSize={14} fill="#7ab8e0">{k}</text>
      <text x={264} y={226 + i * 38} textAnchor="end" fontFamily="JBM" fontWeight={700} fontSize={15} fill={v === 'ДА' || v === 'ОТВЕДЕНА' ? '#6aff9a' : '#e8f4ff'}>{v}</text>
      <line x1={34} y1={234 + i * 38} x2={264} y2={234 + i * 38} stroke="#1e3a52" strokeWidth={1} /></g>)}</g>, 'ТЕЛЕМЕТРИЯ  РН')}
    {scr(300, 160, 480, 300, <g>
      {/* материки контуром + сетка + синусоида трассы, точка Байконура */}
      {Array.from({ length: 7 }, (_, i) => <line key={'v' + i} x1={300 + i * 80} y1={184} x2={300 + i * 80} y2={460} stroke="#12324a" strokeWidth={1} />)}
      {Array.from({ length: 4 }, (_, i) => <line key={'h' + i} x1={300} y1={220 + i * 60} x2={780} y2={220 + i * 60} stroke="#12324a" strokeWidth={1} />)}
      <path d="M330,250 Q360,215 420,225 Q470,215 520,232 Q600,215 680,240 Q740,250 760,280 Q720,300 690,330 Q640,320 600,345 Q560,330 530,300 Q480,310 440,290 Q380,300 350,285Z" fill="#163a54" stroke="#3a7aa8" strokeWidth={1.5} />
      <path d="M370,330 Q400,320 420,345 Q430,400 400,440 Q380,400 370,330Z M640,380 Q690,370 720,400 Q700,430 660,425Z" fill="#163a54" stroke="#3a7aa8" strokeWidth={1.5} />
      <path d={Array.from({ length: 49 }, (_, i) => `${i ? 'L' : 'M'}${300 + i * 10},${322 - Math.sin(i / 48 * Math.PI * 2 + .9) * 95}`).join(' ')} stroke="#ffd04a" strokeWidth={2} fill="none" strokeDasharray="6 5" />
      <circle cx={560} cy={262} r={7} fill="#ff4a3a" opacity={.6 + .4 * Math.sin(t * 8)} /><text x={572} y={258} fontFamily="Mont" fontWeight={700} fontSize={13} fill="#ffb0a0">БАЙҚОҢЫР</text>
      <text x={772} y={452} textAnchor="end" fontFamily="JBM" fontSize={13} fill="#7ab8e0">ТРАССА ВЫВЕДЕНИЯ · ВИТОК 1</text></g>, 'НАЗЕМНЫЙ КОМПЛЕКС УПРАВЛЕНИЯ')}
    {scr(806, 170, 250, 330, <g>
      <rect x={806} y={194} width={250} height={306} fill="#0a1018" /><ellipse cx={931} cy={300} rx={60} ry={130} fill="#cfe0ff" opacity={.18} />
      <path d="M922,460 L922,260 L931,230 L940,260 L940,460Z" fill="#d8dde6" /><path d="M912,460 L922,360 L922,460Z M950,460 L940,360 L940,460Z" fill="#b8c0cc" />
      <line x1={880} y1={470} x2={870} y2={250} stroke="#c8502a" strokeWidth={4} /><line x1={982} y1={470} x2={992} y2={250} stroke="#c8502a" strokeWidth={4} />
      <rect x={806} y={460} width={250} height={40} fill="#1a1e24" />
      <circle cx={822} cy={214} r={5} fill="#ff3a2a" opacity={Math.sin(t * 6) > 0 ? 1 : .2} /><text x={832} y={219} fontFamily="JBM" fontSize={12} fill="#ffb0a0">ТВ-1  ПУ №31</text></g>, 'ВИДЕО  СТАРТ')}
    {/* табло отсчёта под большим экраном */}
    <g transform="translate(540,540)"><rect x={-200} y={-58} width={400} height={104} rx={8} fill="#060607" stroke="#2a3038" strokeWidth={2} />
      <text x={0} y={-30} textAnchor="middle" fontFamily="JBM" fontWeight={700} fontSize={14} fill={lit ? '#ff9a8a' : '#140808'}>ОТСЧЁТ ДО КОНТАКТА ПОДЪЁМА</text>
      <text x={0} y={34} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={66} fill={lit ? '#ff3a2a' : '#1a0a0a'}>{`T−00:0${digits}`}</text></g>
    {/* ряды пультов в глубине — без людей (автор 2026-12-18: «люди на заднем не нужны») */}
    {[[VY + 40, .55, 7], [VY + 150, .78, 5]].map(([y, sc, n], r) => <g key={r}>{Array.from({ length: n }, (_, i) => { const x = 540 + (i - (n - 1) / 2) * 300 * sc;
      return <g key={i} transform={`translate(${x},${y}) scale(${sc})`}>
        <rect x={-130} y={-60} width={110} height={70} rx={4} fill="#0a0c10" /><rect x={20} y={-60} width={110} height={70} rx={4} fill="#0a0c10" />
        <g opacity={lit}><rect x={-124} y={-54} width={98} height={58} fill={i % 2 ? '#0a2a44' : '#0a3a2a'} /><rect x={26} y={-54} width={98} height={58} fill={i % 2 ? '#0a3a2a' : '#0a2a44'} />
          {[0, 1, 2].map(k => <g key={k}><text x={-118} y={-38 + k * 17} fontFamily="JBM" fontSize={11} fill="#9fe8c0">{['ДАВЛ 2.4', 'Т −182', 'НОРМА'][k]}</text><text x={32} y={-38 + k * 17} fontFamily="JBM" fontSize={11} fill="#9fd4ff">{['КАН 3', 'ОК', 'СВЯЗЬ'][k]}</text></g>)}</g>
        <path d="M-160,10 L160,10 L180,60 L-180,60Z" fill="url(#crDesk)" /><rect x={-180} y={60} width={360} height={90} fill="#10141a" /></g>; })}</g>)}
    {lit > 0 && <rect width={1080} height={1920} fill="url(#crSpill)" />}
    {/* свой пульт на переднем плане: наклонная панель с кнопками и тумблерами */}
    <path d="M-40,1520 L1120,1520 L1160,1920 L-80,1920Z" fill="url(#crDesk)" />
    {Array.from({ length: 22 }, (_, i) => { const x = 60 + (i % 11) * 92, y = 1580 + Math.floor(i / 11) * 80; return <g key={i}><rect x={x - 26} y={y - 18} width={52} height={36} rx={5} fill="#0c0e12" />
      <rect x={x - 20} y={y - 12} width={40} height={24} rx={3} fill={lit ? ['#ff5a3a', '#5aff7a', '#ffd040', '#6ab0ff'][i % 4] : '#16181c'} opacity={lit ? (i === 7 ? .5 + .5 * Math.sin(t * 9) : .85) : 1} /></g>; })}
    <text x={540} y={1760} textAnchor="middle" fontFamily="JBM" fontWeight={700} fontSize={18} fill={lit ? '#9aa4b2' : '#1a1c20'}>ПУСК · ПРОТЯЖКА · ЗАЖИГАНИЕ · ПРЕДВ. · ГЛАВНАЯ</text>
  </g>; };

// 2026-12-18 автор: «луны не было до отключения и появилась после; луну получше, а не просто как свет» — одна луна во всех планах,
// с морями, кратерами и терминатором; при прожекторах тусклее (засветка), в темноте ярче, с ореолом.
export const KzBaik: React.FC<ShotP> = ({ t }) => { const c = BK;
  // свет гаснет не мгновенно: два мигания прожекторов, потом тьма
  const lit = t < c.OFF ? 1 : t < c.OFF + .25 ? (Math.floor((t - c.OFF) * 24) % 2 ? .6 : 0) : 0;
  const sh = t < c.B ? 'A' : t < c.C ? 'B' : t < c.D ? 'C' : 'D';
  const digits = t < c.B ? 3 : t < c.B + .45 ? 2 : t < c.OFF - .25 ? 1 : 0;
  const shake = sh === 'C' && t < c.OFF + .35 ? Math.sin(t * 90) * 6 * (1 - (t - c.OFF) / .35) : 0;
  // камера: A — медленный подъём и наезд; C — толчок при отключении и медленный отъезд
  const cam = sh === 'A' ? `translate(540,1100) scale(${1 + t * .05}) translate(-540,${-1100 + t * 40})` : `translate(${540 + shake},1100) scale(${1.1 - (t - c.C) * .04}) translate(-540,-1100)`;
  const react = clamp((t - c.D - .25) / .3); // в темноте оператор сначала замирает (не понял), потом реагирует
  return <KShot t={t} id={'baik' + sh} hh={sh === 'B' || sh === 'D' ? 1.2 : .6}>
    {(sh === 'A' || sh === 'C') && <g transform={cam}>
      <BkDefs lit={lit} /><BkSky t={t} lit={lit} />
      <Floods on={lit} /><Pad t={t} lit={lit} steam={1} /><Soyuz x={540} y={1420} s={1.02} lit={lit} t={t} />
      {lit > 0 && <ellipse cx={540} cy={900} rx={300} ry={640} fill="url(#bkGlow)" />}
      <Moon x={180} y={300} r={50} dim={lit} /></g>}
    {(sh === 'B' || sh === 'D') && <g transform={sh === 'B' ? `translate(540,1300) scale(${1 + (t - c.B) * .06}) translate(-540,-1300)` : `translate(540,1300) scale(${1.07 + (t - c.D) * .03}) translate(-540,-1300)`}>{/* пультовая: оператор в гарнитуре, экраны и табло отсчёта */}
      <ControlRoom t={t} lit={sh === 'B' ? 1 : 0} digits={digits} />
      <Fig who="oper" x={540} y={3000} s={2.0} t={t} yaw={0} seed={201} dark={sh === 'B' ? .2 : .92} expr={sh === 'B' ? 'focus' : react > .5 ? 'shock' : 'focus'} look={sh === 'B' ? [0, -.2] : [lerp(0, .35, react), lerp(-.2, -.45, react)]} talk={sh === 'B' && t > c.B + .05}
        arms={[{ hand: [-170, 520], pose: 'relaxed', view: 'back', hint: [-1, .4] }, { hand: [170, lerp(520, 420, react)], pose: react > .5 ? 'open_palm' : 'fist', view: 'back', hint: [1, .4] }]} noTorch /></g>}
  </KShot>; };

// ── КАРТА-ВОЛНА (разбор §12.5, 12.4): тьма идёт по Казахстану с запада на восток, города гаснут; Өскемен — последний со светом (крючок на S3) ──
export const KzWave: React.FC<ShotP & { kz: string }> = ({ t, kz }) => { const S = 1.32, X0 = 540 - 735 * S, Y0 = 880 - 350 * S;
  const front = lerp(430, 965, ease(t, .15, 1.7)); const CT: [string, string, number, number, number, number][] = [['ЗАПАД', '19:46', 500, 320, 0, -16], ['БАЙҚОҢЫР', '19:49', 677, 400, 0, 26], ['ШЫМКЕНТ', '19:51', 778, 481, -40, 26], ['АСТАНА', '19:56', 807, 264, -50, -12],
    ['ҚАРАҒАНДЫ', '19:59', 834, 298, 0, 26], ['АЛМАТЫ', '20:03', 896, 458, 30, 26], ['ПАВЛОДАР', '20:03', 896, 237, 0, -16], ['ӨСКЕМЕН', '', 988, 294, 0, 0]];
  const osk = ease(t, 1.75, 2.1);
  return <div style={{ position: 'absolute', inset: 0, background: '#04060e' }}><svg viewBox="0 0 1080 1920" width="100%" height="100%">
    <defs><linearGradient id="wvFront" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#04060e" stopOpacity=".92" /><stop offset=".85" stopColor="#04060e" stopOpacity=".92" /><stop offset="1" stopColor="#04060e" stopOpacity="0" /></linearGradient>
      <clipPath id="wvKz"><path d={kz} /></clipPath><radialGradient id="wvGl"><stop offset="0" stopColor="#ffd77a" stopOpacity=".8" /><stop offset="1" stopColor="#ffd77a" stopOpacity="0" /></radialGradient></defs>
    {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={hash(i) * 1080} cy={hash(i + 31) * 1920} r={1 + hash(i + 2) * 2} fill="#fff" opacity={.3} />)}
    <g transform={`translate(${X0},${Y0}) scale(${S})`}>
      <path d={kz} fill="#2a2414" stroke="rgba(244,241,234,.8)" strokeWidth={1.6} />
      <g clipPath="url(#wvKz)"><rect x={300} y={100} width={800} height={500} fill="#ffcf6a" opacity={.22} /><rect x={300} y={100} width={front - 300 + 40} height={500} fill="url(#wvFront)" /></g>
      {CT.map(([n, tm, x, y, dx, dy], i) => { const lit = x > front; const just = !lit && front - x < 40;
        return <g key={n}>{lit && <circle cx={x} cy={y} r={26} fill="url(#wvGl)" />}<circle cx={x} cy={y} r={n === 'ӨСКЕМЕН' ? 7 : 5} fill={lit ? '#ffe6a0' : '#2a2e38'} stroke={lit ? 'none' : '#ff5a4a'} strokeWidth={1.6} />
          {just && <circle cx={x} cy={y} r={8 + (40 - (front - x)) * .5} fill="none" stroke="#ff5a4a" strokeWidth={2} opacity={(front - x) / 40} />}
          {n !== 'ӨСКЕМЕН' && !lit && <text x={x + dx} y={y + dy} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={13} fill="#f4f1ea" opacity={.85}>{n} <tspan fill="#ff7a6a">{tm}</tspan></text>}</g>; })}
    </g>
    {/* крючок на S3 */}<g opacity={osk} transform={`translate(${X0 + 988 * S},${Y0 + 294 * S})`}><circle r={60 + 10 * Math.sin(t * 6)} fill="none" stroke="#ffd77a" strokeWidth={4} opacity={.7} />
      <line x1={0} y1={-60} x2={-60} y2={-260} stroke="#ffd77a" strokeWidth={3} /></g>
    <g opacity={osk}><text x={540} y={430} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={70} fill="#ffd77a">ӨСКЕМЕН</text>
      <text x={540} y={500} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={40} letterSpacing={3} fill="#f4f1ea">СВЕТ ЕЩЁ ЕСТЬ… <tspan fill="#ff5a4a">ПОКА</tspan></text></g>
    {/* «ТЬМА ИДЁТ С ЗАПАДА» убрано: это теперь говорит рассказчик (n6), не дублировать */}
  </svg></div>; };
