// «Блэкаут» с.2 v25 — плоский кадр Толе би по фото 2026 (zakon.kz, 14.08.2026: автобус 99, оранжевая сетка вдоль раскопа LRT).
// Ночь блэкаута: фонари и светофоры мёртвые, светят только фары и салоны электробусов. Раскоп ночью пустой — работ нет
// (ночью перекрывали только разово под электросети; строить линию начнут во II кв. 2027).
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Person, Who } from '../../s1/rig';
import { hash, lerp } from '../kit';
import { Tree2 } from './street2';
import { NightSky } from './moon';
import { Shot } from './v24';
import { CarRF } from './persp';

const r = hash;
const VX = 600, VY = 880; // точка схода
// точка на линии от (x0, 1920) к точке схода, u — 0 у нас … 1 у горизонта
const ln = (x0: number, u: number): [number, number] => [lerp(x0, VX, u), lerp(1920, VY, u)];
const D = (y: number) => (y - VY) / (1920 - VY); // «масштаб глубины» по экранной высоте основания (1 — у нижнего края)

// электробус Yutong спереди: широкое лобовое, табло маршрута, «уши» зеркал; ночью — фары и холодный салон
const BusFront: React.FC<{ x: number; y: number; s: number; no: string; t: number; side?: number }> = ({ x, y, s, no, t, side = 0 }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <ellipse cx={0} cy={4} rx={190} ry={16} fill="#000" opacity={.6} />
  {side > 0 && <g><path d={`M150,-20 L${150 + side},-60 L${150 + side},-400 L150,-430Z`} fill="#1d7a3c" /><path d={`M150,-300 L${150 + side},-320 L${150 + side},-180 L150,-170Z`} fill="#0a1018" />
    <path d={`M150,-300 L${150 + side},-320 L${150 + side},-180 L150,-170Z`} fill="#bcd4ff" opacity={.12} /><path d={`M150,-430 L${150 + side},-400 L${150 + side},-60 L150,-20Z`} fill="#000" opacity={.3} /></g>}
  {/* кузов */}
  <path d="M-150,-14 L-150,-400 Q-150,-436 -112,-438 L112,-438 Q150,-436 150,-400 L150,-14Z" fill="#2a9a48" />
  <path d="M-150,-120 L150,-120 L150,-14 L-150,-14Z" fill="#1f7a3a" />
  {/* лобовое с салоном */}
  <path d="M-136,-130 L-140,-360 L140,-360 L136,-130Z" fill="#0c1422" />
  <path d="M-130,-140 L-132,-350 L132,-350 L130,-140Z" fill="#cfe0ff" opacity={.16} />
  <g opacity={.75}><Person who="drv" x={-60} y={-330} s={.16} t={t} L={{ dark: .55 }} noBody seed={5} /></g>
  {/* 2026-12-18: без «точек-пассажиров» в стекле (как в ч.2: силуэты в окнах — некачественно) */}
  <path d="M-136,-130 L-60,-360 L-20,-360 L-96,-130Z" fill="#fff" opacity={.06} />
  {/* табло маршрута */}
  <rect x={-136} y={-428} width={272} height={58} rx={6} fill="#07080c" />
  <text x={-116} y={-386} fontFamily="Mont" fontWeight={900} fontSize={38} fill="#ffb020">{no}</text>
  <rect x={-50} y={-414} width={170} height={30} rx={2} fill="#ff9a10" opacity={.22} />
  {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-46 + i * 18} y={-406} width={12} height={14} fill="#ffb020" opacity={.5 + .4 * r(i + 3)} />)}
  {/* «уши» зеркал */}
  {[-1, 1].map(d => <g key={d}><path d={`M${d * 146},-410 Q${d * 196},-420 ${d * 194},-350`} stroke="#14161c" strokeWidth={7} fill="none" /><rect x={d * 194 - 11} y={-352} width={22} height={52} rx={6} fill="#14161c" /></g>)}
  {/* фары, бампер, номер, логотип */}
  {[-1, 1].map(d => <g key={'h' + d}><path d={`M${d * 146},-90 L${d * 92},-78 L${d * 92},-62 L${d * 146},-70Z`} fill="#f4f8ff" /><circle cx={d * 120} cy={-74} r={150} fill="url(#fCold)" opacity={.85} /></g>)}
  <rect x={-150} y={-46} width={300} height={34} rx={8} fill="#14161c" /><rect x={-34} y={-40} width={68} height={18} fill="#e8eaee" />
  <path d="M-40,-104 L40,-104" stroke="#e8f0e8" strokeWidth={4} opacity={.5} />
  {[-1, 1].map(d => <rect key={'w' + d} x={d * 108 - 18} y={-20} width={36} height={22} rx={4} fill="#0a0a0c" />)}
  <path d="M-150,-14 L-150,-400 Q-150,-436 -112,-438 L112,-438 Q150,-436 150,-400 L150,-14Z" fill="#06102a" opacity={.32} />
</g>;

// оранжевая строительная сетка вдоль линии основания (x0 у нижнего края → точка схода), высота ~ глубине
const Fence: React.FC<{ x0: number; u0?: number; u1: number; h0: number; seed: number; t: number }> = ({ x0, u0 = 0, u1, h0, seed, t }) => {
  const pt = (u: number) => { const [x, y] = ln(x0, u); return [x, y, h0 * (1 - u)] as [number, number, number]; };
  const us: number[] = []; for (let u = u0; u < u1; u += .045 * (1 - u) + .004) us.push(u); us.push(u1);
  const top = us.map(u => { const [x, y, h] = pt(u); return [x, y - h + Math.sin(u * 40 + seed) * h * .012]; }); const bot = us.map(u => pt(u));
  const poly = 'M' + bot.map(p => `${p[0]},${p[1]}`).join(' L') + ' L' + [...top].reverse().map(p => `${p[0]},${p[1]}`).join(' L') + 'Z';
  const id = 'fm' + seed;
  return <g>
    <defs><clipPath id={id}><path d={poly} /></clipPath><pattern id={id + 'p'} width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={18} height={18} fill="none" stroke="#ff7020" strokeWidth={2.6} /></pattern></defs>
    <path d={poly} fill="#ff6a1a" opacity={.22} />
    <g clipPath={`url(#${id})`}><rect x={-200} y={0} width={1500} height={1920} fill={`url(#${id}p)`} opacity={.9} /></g>
    <path d={'M' + top.map(p => `${p[0]},${p[1]}`).join(' L')} stroke="#ff7a2a" strokeWidth={5} fill="none" />
    {us.map((u, i) => { const [x, y, h] = pt(u); if (i % 2) return null; return <g key={i}><line x1={x} y1={y + 4} x2={x} y2={y - h - 10 * (1 - u)} stroke="#2a2420" strokeWidth={Math.max(1.5, 12 * (1 - u))} />
      {i % 4 === 0 && u < .6 && <path d={`M${x},${y - h * .8} q${18 * (1 - u)},${8 * (1 - u)} ${10 * (1 - u)},${h * .5 + Math.sin(t * 3 + i) * 6}`} stroke="#f2f2f2" strokeWidth={6 * (1 - u)} fill="none" opacity={.8} />}</g>; })}
    {/* ночь: сетку видно только там, где светят фары */}
    <path d={poly} fill="#050814" opacity={.12} />
  </g>; };

const Walker: React.FC<{ x: number; y: number; s: number; who: Who; t: number; ph: number; back?: boolean }> = ({ x, y, s, who, t, ph, back }) => <g>
  <ellipse cx={x} cy={y} rx={150 * s} ry={20 * s} fill="#000" opacity={.4} />
  <Person who={who} x={x} y={y - 1000 * s} s={s} t={t + ph} L={{ dark: .7 }} backView={back} seed={ph * 10} /></g>;

export const TolebiFlat: React.FC<{ t: number }> = ({ t }) => {
  const stones = Array.from({ length: 140 }, (_, i) => { const u = Math.pow(r(i), 1.6) * .92; const [xa] = ln(310, u); const [xb, y] = ln(1500, u); const x = lerp(xa, xb, r(i + 50)); const k = 1 - u;
    return <ellipse key={i} cx={x} cy={y} rx={(6 + r(i + 7) * 14) * k} ry={(4 + r(i + 8) * 8) * k} fill={['#5a5048', '#4a4038', '#6a5e54', '#3e3630'][i % 4]} opacity={.85} />; });
  return <g>
    <NightSky t={t} id="tbSky" h={VY + 40} moon={[860, 250]} />
    {/* дальний конец улицы: кроны, силуэты домов, редкие фары */}
    {Array.from({ length: 12 }, (_, i) => <rect key={'b' + i} x={430 + i * 30 - (i > 5 ? -60 : 0)} y={VY - 60 - r(i) * 70} width={28} height={70 + r(i) * 70} fill="#141c36" />)}
    {/* 2026-12-18 (ч.4 как ч.2): вместо тёмных «пузырей» — дальние дома без окон и карагачи в дымке */}
    {[[150, 170, 300], [330, 120, 380], [700, 150, 340], [860, 130, 420], [1000, 160, 300]].map(([x, w, h], i) => <g key={'fb' + i}><rect x={x} y={VY - h} width={w} height={h} fill="#141c36" /><rect x={x} y={VY - h} width={w * .12} height={h} fill="#2a3458" opacity={.5} /></g>)}
    {[200, 330, 470, 760, 880, 1010].map((x, i) => <Tree2 key={'ft' + i} x={x} base={VY + 4} s={.3 + (i % 3) * .05} t={t} seed={i * 5 + 2} poplar={i === 2} leaves={.3} dark={.35} />)}
    <rect x={0} y={VY - 260} width={1080} height={262} fill="#2a3460" opacity={.25} />
    {/* земля: левая проезжая часть, тротуар, полоса бетона, раскоп */}
    <path d={`M-200,1920 L${VX - 40},${VY} L${VX + 60},${VY} L1280,${VY + 40} L1280,1920Z`} fill="#20222a" />
    <path d={`M-200,1920 L-200,${VY + 120} L${VX - 50},${VY} L-120,1920Z`} fill="#2c2c34" />
    <path d={`M${ln(300, 0)} L${ln(300, .985)} L${ln(1500, .985)} L1280,1100 L1280,1920Z`} fill="#3a3028" />
    <path d={`M${ln(380, 0)} L${ln(380, .985)} L${ln(1200, .985)} L${ln(1200, 0)}Z`} fill="#2e261e" opacity={.8} />
    {[0, 1].map(i => <path key={'tr' + i} d={`M${ln(700 + i * 260, 0)} Q${ln(760 + i * 240, .4)} ${ln(720 + i * 250, .95)}`} stroke="#1e1812" strokeWidth={18} fill="none" opacity={.5} />)}
    {stones}
    {/* бетонный бордюр раскопа (светлая полоса с тёмной гранью) */}
    <path d={`M${ln(40, 0)} L${ln(40, .99)} L${ln(300, .99)} L${ln(300, 0)}Z`} fill="#6e6e74" />
    <path d={`M${ln(250, 0)} L${ln(250, .99)} L${ln(300, .99)} L${ln(300, 0)}Z`} fill="#3a3a40" />
    {/* разметка левой полосы */}
    {Array.from({ length: 10 }, (_, i) => { const u0 = 1 - Math.pow(.78, i), u1 = u0 + .05 * Math.pow(.78, i); return <path key={'m' + i} d={`M${ln(-500, u0)} L${ln(-500, u1)}`} stroke="#c8c8c0" strokeWidth={12 * (1 - u0)} opacity={.4} />; })}
    {/* правая сторона за раскопом: стоп-сигналы встречки, люди переходят у дальних сеток */}
    {Array.from({ length: 8 }, (_, i) => { const y = VY + 6 + i * 3, x = 700 + i * 34; return <g key={'rl' + i}><circle cx={x} cy={y} r={8 + i * 1.5} fill="url(#fRed)" opacity={.7} /><rect x={x - 6 - i} y={y - 2} width={4 + i} height={3} fill="#ff3a2a" /><rect x={x + 2 + i} y={y - 2} width={4 + i} height={3} fill="#ff3a2a" /></g>; })}
    <Fence x0={1600} u0={.93} u1={.985} h0={500} seed={3} t={t} />
    {[[640, 935], [700, 940], [742, 932]].map(([x, y], i) => <Walker key={'f' + i} x={x} y={y} s={.05} who={(['c1', 'g2', 'c3'] as Who[])[i]} t={t} ph={i} />)}
    {[[612, 920, 9], [700, 925, 8]].map(([x, y, rr], i) => <g key={'ne' + i}><line x1={x} y1={y} x2={x} y2={y + 18} stroke="#222" strokeWidth={2} /><circle cx={x} cy={y} r={rr} fill="#c8282a" /><rect x={x - rr * .6} y={y - 2} width={rr * 1.2} height={4} fill="#fff" /></g>)}
    {[[-20, 1230, 'g4'], [40, 1190, 'c4'], [95, 1150, 'g1']].map(([x, y, w], i) => <g key={'p' + i}><Walker x={x as number} y={y as number} s={.15 - i * .02} who={w as Who} t={t} ph={i * .7} back={i === 1} />
      {i !== 1 && <circle cx={(x as number) + 14} cy={(y as number) - 120} r={50} fill="url(#fCold)" opacity={.6} />}</g>)}
    {/* дальние автобусы и машины в левой полосе — фары навстречу */}
    {[[520, 935, .17, '2'], [470, 965, .25, '32']].map(([x, y, s, no], i) => <BusFront key={'fb' + i} x={x as number} y={y as number} s={s as number} no={no as string} t={t} />)}
    {[[575, 925, .1], [430, 1010, .2]].map(([x, y, k], i) => <CarRF key={'fc' + i} x={x} y={y} k={k} kind="cross" col={['#c4c8d0', '#2a3450'][i]} front t={t} />)}
    {/* второй (сочленённый) автобус и машина у сетки */}
    <BusFront x={340} y={1080} s={.55} no="99" t={t} side={60} />
    <CarRF x={455} y={1110} k={.68} kind="camry" col="#e8e8ec" front t={t} />
    {/* главный: 99 */}
    <BusFront x={205} y={1185} s={.92} no="99" t={t} />
    {/* тротуар слева: столб, люди со светом телефонов */}
    <rect x={14} y={140} width={24} height={1140} fill="#5a5a60" /><rect x={30} y={140} width={8} height={1140} fill="#000" opacity={.3} />
    <path d="M38,300 L-100,260 M38,330 L1300,420 M38,360 L1300,470" stroke="#0a0c12" strokeWidth={3} fill="none" />
    {/* знак «пешеходный переход» на растяжке — над улицей, ночью без подсветки */}
    <path d="M38,330 Q380,300 1300,330" stroke="#0a0c12" strokeWidth={3} fill="none" />
    <g transform="translate(420,300)"><line x1={0} y1={0} x2={0} y2={24} stroke="#111" strokeWidth={3} /><rect x={-42} y={24} width={84} height={84} rx={4} fill="#1a3e8a" stroke="#d8d8d0" strokeWidth={4} />
      <path d="M-30,96 L30,36 L30,96Z" fill="#d8d8d0" /><circle cx={2} cy={50} r={8} fill="#141414" /><path d="M2,58 L-2,80 L-12,96 M-2,80 L10,94 M0,64 L14,72 M0,64 L-12,70" stroke="#141414" strokeWidth={5} fill="none" /><rect x={-42} y={24} width={84} height={84} fill="#050814" opacity={.45} /></g>
    {/* сетка вдоль раскопа — от нижнего края до горизонта, перед машинами */}
    <Fence x0={-80} u1={.985} h0={600} seed={1} t={t} />
    {/* большие карагачи по краям — аркой над улицей */}
    <Tree2 x={-10} base={1170} s={3.3} t={t} seed={4} leaves={.12} />
    <Tree2 x={1060} base={945} s={1.7} t={t} seed={9} leaves={.12} />
    <Tree2 x={930} base={925} s={1.15} t={t} seed={13} leaves={.12} />
    {/* свет фар на асфальте и на сетке */}
    <ellipse cx={220} cy={1260} rx={300} ry={70} fill="url(#fCold)" opacity={.35} style={{ mixBlendMode: 'screen' } as any} />
    <ellipse cx={380} cy={1170} rx={120} ry={50} fill="url(#fCold)" opacity={.35} style={{ mixBlendMode: 'screen' } as any} />
    {/* ночная тонировка и виньетка */}
    <rect width={1080} height={1920} fill="#06102a" opacity={.08} />
    <defs><radialGradient id="tfV" cx=".45" cy=".55" r=".8"><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".65" /></radialGradient></defs>
    <rect width={1080} height={1920} fill="url(#tfV)" />
  </g>; };

export const TolebiFlatShot: React.FC = () => { const t = useCurrentFrame() / 30; return <Shot t={t} id="tbf" hh={0}><TolebiFlat t={t} /></Shot>; };
export const _D = D;
export { AbsoluteFill };
