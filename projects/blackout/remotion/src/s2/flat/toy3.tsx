// 2026-12-18 правка автора (Шымкент): без асабы и без зала гостей. Только сцена с глубиной: LED-экран, фермы, колонки,
// певец у микрофона на стойке. Звук — запись автора «БАЖА — Айыптама мені» (assets/sfx/s2/baja-pre.wav: 9:10 → «сенің»;
// baja-post.wav: с 19:24, только голос певца — разделение demucs). Свет гаснет сразу после «сенің»; певец продолжает петь
// живьём, уже плохо; ответ — один столик гостей, которые негодуют, песня идёт дальше.
import React from 'react';
import { KShot } from './kzcities';
import { ShotP } from '../common2';
import { ease, lerp, hash } from '../kit';
import { Fig } from './street';

export const TY3 = { B: 2.2, OFF: 4.05, D: 5.7, END: 7.9 }; // 2026-12-18 v31: после света −0,7 с (автор: «начальные 0,5–1 с можно резать») // 2026-12-18: «подсократи, не ускоряя» — живой голос 4,55 с
// микрофон на стойке: тренога, штанга, держатель, капсюль (по фото сценических стоек Shure/K&M — без логотипов)
const MicStand: React.FC<{ x: number; y: number; h: number; s: number; lit: number }> = ({ x, y, h, s, lit }) => { const m = lit ? '#2a2a30' : '#0a0a0c', c = lit ? '#b8bcc4' : '#1a1a1e';
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    {[-1, 0, 1].map(k => <line key={k} x1={0} y1={-40} x2={k * 90} y2={k ? 0 : 6} stroke={m} strokeWidth={8} strokeLinecap="round" />)}
    <rect x={-6} y={-h} width={12} height={h - 30} fill={m} /><rect x={-9} y={-h * .55} width={18} height={26} rx={4} fill={c} opacity={.6} />
    <rect x={-7} y={-h - 70} width={14} height={78} rx={6} fill="#111" /><path d="M-9,-h" fill="none" />
    {/* 2026-12-23 автор: микрофон — как в кадре-открывашке: ретро, с решёткой; певец его не держит */}<g transform={`translate(0,${-h - 96}) rotate(-8) scale(.098)`}><path d="M-90,330 H90 L60,460 H-60Z" fill={lit ? '#4a4e56' : '#141618'} stroke="#050706" strokeWidth={14} /><rect x={-190} y={-380} width={380} height={730} rx={170} fill={lit ? '#5a5f68' : '#111315'} stroke="#050706" strokeWidth={20} />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-172,${-250 + i * 60} H172`} stroke={lit ? '#c8ced8' : '#24282a'} strokeWidth={24} />)}{[-90, 0, 90].map(x => <path key={x} d={`M${x},-350 V320`} stroke="#101214" strokeWidth={24} />)}<rect x={-190} y={-66} width={380} height={84} fill={lit ? '#8a909c' : '#1a1d20'} stroke="#050706" strokeWidth={12} /><path d="M-160,-180 Q-150,-330 -20,-340" stroke="#fff" strokeWidth={26} fill="none" opacity={lit ? .8 : .08} strokeLinecap="round" /></g>
  </g>; };
// колонка (линейный массив на стойке-треноге или сабвуфер): чёрный корпус с фаской, решётка, динамики, светодиод
const Speaker: React.FC<{ x: number; y: number; w: number; h: number; lit: number; t: number; woof?: number }> = ({ x, y, w, h, lit, t, woof = 2 }) => <g transform={`translate(${x},${y})`}>
  <rect x={-w / 2} y={-h} width={w} height={h} rx={10} fill="#141416" /><rect x={-w / 2 + 6} y={-h + 6} width={w - 12} height={h - 12} rx={6} fill="url(#tyGrill)" />
  <rect x={w / 2 - 10} y={-h + 8} width={10} height={h - 16} fill="#000" opacity={.45} /><rect x={-w / 2} y={-h} width={w} height={6} fill="#3a3a40" />
  {Array.from({ length: woof }, (_, i) => { const cy = -h + h * (i + .5) / woof, r = Math.min(w, h / woof) * .36, p = lit ? 1 + .03 * Math.sin(t * 40 + i) : 1;
    return <g key={i}><circle cx={0} cy={cy} r={r * 1.08} fill="#0a0a0c" /><circle cx={0} cy={cy} r={r * p} fill="url(#tyCone)" /><circle cx={0} cy={cy} r={r * .26} fill="#26262a" /></g>; })}
  <circle cx={-w / 2 + 16} cy={-14} r={4} fill={lit ? '#3aff6a' : '#103010'} /></g>;
// ── ПРАЗДНИЧНЫЙ СТОЛ (18.12: «больше еды, неплоские, детальные»; в темноте ничего не горит — затемняется ВСЁ, включая бутылки) ──
const FeastDefs = () => <defs>
  <radialGradient id="fsRice" cx=".45" cy=".3" r=".75"><stop offset="0" stopColor="#f4d890" /><stop offset=".6" stopColor="#d8a050" /><stop offset="1" stopColor="#9a6a2a" /></radialGradient>
  <radialGradient id="fsMeat" cx=".4" cy=".3" r=".8"><stop offset="0" stopColor="#a86a40" /><stop offset="1" stopColor="#4a2a14" /></radialGradient>
  <radialGradient id="fsBaur" cx=".4" cy=".3" r=".8"><stop offset="0" stopColor="#f0c070" /><stop offset=".7" stopColor="#c88a38" /><stop offset="1" stopColor="#8a5420" /></radialGradient>
  <radialGradient id="fsPlate" cx=".5" cy=".4" r=".6"><stop offset="0" stopColor="#ffffff" /><stop offset=".8" stopColor="#e8e4dc" /><stop offset="1" stopColor="#b8b0a4" /></radialGradient>
  <radialGradient id="fsDough" cx=".45" cy=".35" r=".7"><stop offset="0" stopColor="#f8f0dc" /><stop offset="1" stopColor="#d8c8a0" /></radialGradient>
  <radialGradient id="fsFruit" cx=".35" cy=".3" r=".75"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset=".35" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".35" /></radialGradient>
  <linearGradient id="fsCloth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f0ea" /><stop offset="1" stopColor="#d8d0c4" /></linearGradient>
  <linearGradient id="fsSkirt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#c8c0b4" /><stop offset=".45" stopColor="#eeeae4" /><stop offset="1" stopColor="#b0a89c" /></linearGradient>
  <linearGradient id="fsGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0e2a16" /><stop offset=".35" stopColor="#2a5a34" /><stop offset="1" stopColor="#0a1e10" /></linearGradient></defs>;
const Plate: React.FC<{ x: number; y: number; r: number; rim?: string }> = ({ x, y, r, rim = '#2a5aa8' }) => <g>
  <ellipse cx={x} cy={y + r * .12} rx={r * 1.02} ry={r * .36} fill="#000" opacity={.25} /><ellipse cx={x} cy={y} rx={r} ry={r * .34} fill="url(#fsPlate)" />
  <ellipse cx={x} cy={y} rx={r * .86} ry={r * .28} fill="none" stroke={rim} strokeWidth={r * .05} strokeDasharray={`${r * .08} ${r * .06}`} opacity={.8} /><ellipse cx={x} cy={y + r * .02} rx={r * .66} ry={r * .2} fill="#e0dad0" /></g>;
const Plov: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x},${y}) scale(${s})`}><Plate x={0} y={0} r={110} />
  <path d="M-80,4 Q-70,-58 0,-66 Q70,-58 80,4 Q0,26 -80,4Z" fill="url(#fsRice)" />
  {Array.from({ length: 70 }, (_, i) => { const a = hash(i) * Math.PI, rr = hash(i + 40) * .95; const gx = Math.cos(a) * 76 * rr, gy = -Math.sin(a) * 60 * rr * (1 - rr * .2) + 2;
    return <ellipse key={i} cx={gx} cy={gy} rx={3.4} ry={1.6} transform={`rotate(${hash(i + 9) * 180} ${gx} ${gy})`} fill={hash(i + 3) > .7 ? '#e87a2a' : '#fbe8b0'} opacity={.9} />; })}
  {[[-30, -38], [6, -50], [34, -30], [-6, -22]].map(([a, b], i) => <g key={i}><ellipse cx={a} cy={b} rx={15} ry={10} fill="url(#fsMeat)" /><ellipse cx={a - 4} cy={b - 4} rx={5} ry={3} fill="#c89060" opacity={.7} /></g>)}
  <g transform="translate(0,-60)"><ellipse cx={0} cy={0} rx={14} ry={12} fill="#efe6d4" /><path d="M-10,-4 Q0,-16 10,-4 M0,-12 L0,6" stroke="#c8b898" strokeWidth={2} fill="none" /></g>
  {[[46, -8], [56, 0], [-50, -4]].map(([a, b], i) => <ellipse key={i} cx={a} cy={b} rx={7} ry={5.5} fill="#f4ecdc" stroke="#c8b8a0" strokeWidth={1} />)}</g>;
const Besh: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x},${y}) scale(${s})`}><Plate x={0} y={0} r={120} rim="#a8742a" />
  {Array.from({ length: 12 }, (_, i) => { const gx = -70 + (i % 4) * 46 + (Math.floor(i / 4) % 2) * 20, gy = -24 + Math.floor(i / 4) * 18; return <path key={i} d={`M${gx - 22},${gy} q8,-10 22,-8 q16,2 22,8 q-10,8 -22,8 q-14,0 -22,-8Z`} fill="url(#fsDough)" stroke="#c8b488" strokeWidth={1} />; })}
  {Array.from({ length: 8 }, (_, i) => { const gx = -54 + i * 16, gy = -46 + Math.sin(i * 1.7) * 8; return <g key={i}><ellipse cx={gx} cy={gy} rx={13} ry={9} fill="url(#fsMeat)" /><ellipse cx={gx - 3} cy={gy - 3} rx={4} ry={2.4} fill="#d09868" opacity={.6} /></g>; })}
  {/* казы кружками: жир по краю, мясо внутри */}{[[-58, 10], [-36, 16], [44, 12], [66, 6], [22, 18]].map(([a, b], i) => <g key={i}><ellipse cx={a} cy={b} rx={11} ry={7} fill="#f4ead8" /><ellipse cx={a} cy={b} rx={7} ry={4.5} fill="#7a2a20" /></g>)}
  {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={-30 + i * 11} cy={-58 + (i % 2) * 4} rx={7} ry={3} fill="none" stroke="#f0ecd8" strokeWidth={2} />)}</g>;
const Baursak: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x},${y}) scale(${s})`}><Plate x={0} y={0} r={74} rim="#b03a2a" />
  {Array.from({ length: 16 }, (_, i) => { const row = i < 7 ? 0 : i < 12 ? 1 : i < 15 ? 2 : 3; const n = [7, 5, 3, 1][row]; const k = i - [0, 7, 12, 15][row]; const gx = (k - (n - 1) / 2) * 17, gy = -4 - row * 13;
    return <g key={i}><rect x={gx - 10} y={gy - 9} width={20} height={17} rx={7} fill="url(#fsBaur)" /><ellipse cx={gx - 3} cy={gy - 4} rx={4} ry={2} fill="#fff4d0" opacity={.5} /></g>; })}</g>;
const Salad: React.FC<{ x: number; y: number; s: number; kind: 'tom' | 'oliv' | 'kor' }> = ({ x, y, s, kind }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <ellipse cx={0} cy={10} rx={58} ry={18} fill="#000" opacity={.25} /><path d="M-54,0 Q-48,34 0,36 Q48,34 54,0Z" fill="#e8f0f4" /><path d="M-54,0 Q-48,34 0,36 Q48,34 54,0Z" fill="url(#fsFruit)" />
  <ellipse cx={0} cy={0} rx={54} ry={16} fill="#d8e4ea" /><ellipse cx={0} cy={-2} rx={46} ry={12} fill={kind === 'tom' ? '#c8302a' : kind === 'oliv' ? '#e8dcb0' : '#e8882a'} />
  {Array.from({ length: 22 }, (_, i) => { const gx = (hash(i + 7) - .5) * 80, gy = (hash(i + 17) - .5) * 18 - 2; return kind === 'tom' ? (i % 3 ? <circle key={i} cx={gx} cy={gy} r={6} fill="#e84a3a" stroke="#f4a090" strokeWidth={1.2} /> : <path key={i} d={`M${gx - 6},${gy} q6,-5 12,0`} stroke="#f4f0e4" strokeWidth={2} fill="none" />)
    : kind === 'oliv' ? <rect key={i} x={gx - 3} y={gy - 3} width={6} height={5} fill={i % 4 ? '#f4ecc8' : '#6aa83a'} /> : <path key={i} d={`M${gx - 8},${gy} l16,-2`} stroke="#f49a3a" strokeWidth={2.4} />; })}</g>;
const Fruits: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <ellipse cx={0} cy={44} rx={40} ry={10} fill="#000" opacity={.25} /><rect x={-6} y={14} width={12} height={28} fill="#c8d4dc" /><ellipse cx={0} cy={42} rx={26} ry={7} fill="#b8c4cc" />
  <path d="M-78,-6 Q-70,22 0,24 Q70,22 78,-6Z" fill="#d8e4ec" /><ellipse cx={0} cy={-6} rx={78} ry={16} fill="#c8d4dc" />
  {[[-44, -20, 22, '#e8a020'], [40, -22, 22, '#c8302a'], [-14, -40, 21, '#a8c83a'], [22, -48, 20, '#e86a2a'], [-34, -54, 18, '#c8302a'], [0, -70, 19, '#e8c020']].map(([a, b, r, c], i) =>
    <g key={i}><circle cx={a as number} cy={b as number} r={r as number} fill={c as string} /><circle cx={a as number} cy={b as number} r={r as number} fill="url(#fsFruit)" /></g>)}
  {/* виноград гроздью */}{Array.from({ length: 16 }, (_, i) => { const row = Math.floor(i / 4); const gx = 50 + (i % 4) * 9 - row * 3, gy = -40 + row * 10; return <g key={i}><circle cx={gx} cy={gy} r={6} fill="#5a2a6a" /><circle cx={gx - 2} cy={gy - 2} r={1.8} fill="#fff" opacity={.35} /></g>; })}</g>;
const Nan: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x},${y}) scale(${s})`}><ellipse cx={0} cy={6} rx={50} ry={16} fill="#000" opacity={.25} />
  <ellipse cx={0} cy={0} rx={48} ry={15} fill="#b8743a" /><ellipse cx={0} cy={-3} rx={46} ry={13} fill="url(#fsBaur)" /><ellipse cx={0} cy={-3} rx={24} ry={6.5} fill="#e8c890" />
  {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={-18 + (i % 5) * 9} cy={-6 + Math.floor(i / 5) * 5} r={1.3} fill="#7a4a1a" />)}</g>;
const Tea: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <ellipse cx={0} cy={30} rx={40} ry={9} fill="#000" opacity={.25} /><path d="M-30,30 Q-38,-6 0,-10 Q38,-6 30,30Z" fill="#f4f0ea" /><path d="M-30,30 Q-38,-6 0,-10 Q38,-6 30,30Z" fill="url(#fsFruit)" />
  <path d="M30,8 Q52,0 56,-16" stroke="#e8e2d8" strokeWidth={7} fill="none" /><path d="M-30,6 Q-48,6 -44,22" stroke="#e8e2d8" strokeWidth={6} fill="none" /><ellipse cx={0} cy={-12} rx={14} ry={4} fill="#d8d0c4" /><circle cx={0} cy={-18} r={5} fill="#2a5aa8" />
  {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={-20 + i * 8} cy={12} r={2.4} fill="#2a5aa8" />)}</g>;
const Kese: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x},${y}) scale(${s})`}><path d="M-14,0 Q-12,14 0,15 Q12,14 14,0Z" fill="#f4f0ea" /><ellipse cx={0} cy={0} rx={14} ry={4} fill="#8a4a1a" /><path d="M-13,5 L13,5" stroke="#2a5aa8" strokeWidth={2} /></g>;
const Bottle: React.FC<{ x: number; y: number; s: number; c?: string }> = ({ x, y, s, c = 'url(#fsGlass)' }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <path d="M-13,0 L-13,-80 Q-13,-96 -5,-104 L-5,-128 L5,-128 L5,-104 Q13,-96 13,-80 L13,0Z" fill={c} /><rect x={-6} y={-134} width={12} height={8} fill="#c8a040" />
  <rect x={-13} y={-62} width={26} height={30} fill="#d8ccb0" /><rect x={-13} y={-62} width={26} height={6} fill="#8a2a2a" /><rect x={-9} y={-96} width={3} height={60} fill="#fff" opacity={.12} /></g>;
const Jug: React.FC<{ x: number; y: number; s: number; c: string }> = ({ x, y, s, c }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <path d="M-20,0 L-24,-70 Q-24,-80 -14,-84 L14,-84 Q24,-80 24,-70 L20,0Z" fill="#dfe8ee" opacity={.5} /><path d="M-20,0 L-23,-50 L23,-50 L20,0Z" fill={c} opacity={.85} />
  <path d="M24,-70 Q40,-62 36,-30 Q34,-18 22,-16" stroke="#dfe8ee" strokeWidth={5} fill="none" opacity={.6} /><path d="M-18,-80 L-14,-8" stroke="#fff" strokeWidth={3} opacity={.2} /></g>;
export const FeastTable: React.FC<{ x: number; y: number; s: number; dim?: number }> = ({ x, y, s, dim = .55 }) => <g transform={`translate(${x},${y}) scale(${s})`} style={{ filter: `brightness(${1 - dim}) saturate(${1 - dim * .5})` } as any}>
  <ellipse cx={0} cy={0} rx={360} ry={92} fill="url(#fsCloth)" /><path d="M-360,0 L-372,172 Q0,236 372,172 L360,0 Q0,92 -360,0Z" fill="url(#fsSkirt)" />
  {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${-330 + i * 55},${70 + Math.sin(i) * 4} Q${-334 + i * 56},130 ${-340 + i * 57},${195 + Math.sin(i * 1.3) * 6}`} stroke="#a89e90" strokeWidth={2.5} fill="none" opacity={.5} />)}
  <path d="M-372,172 Q0,236 372,172" stroke="#9a9084" strokeWidth={4} fill="none" />
  <ellipse cx={0} cy={0} rx={300} ry={70} fill="none" stroke="#c8a040" strokeWidth={3} opacity={.5} />
  {/* дальний ряд — повыше, ближний — пониже (перспектива) */}
  <Jug x={-250} y={-14} s={.9} c="#e8a020" /><Bottle x={-170} y={-26} s={.9} /><Tea x={210} y={-30} s={.85} /><Bottle x={268} y={-10} s={.85} c="#3a1a1a" />
  <Besh x={-110} y={-28} s={.8} /><Fruits x={60} y={-44} s={.85} /><Baursak x={175} y={8} s={.8} />
  <Plov x={-10} y={30} s={.95} /><Salad x={-230} y={30} s={.8} kind="tom" /><Salad x={-150} y={56} s={.72} kind="kor" /><Salad x={150} y={58} s={.75} kind="oliv" />
  <Nan x={265} y={44} s={.8} /><Nan x={-290} y={52} s={.7} />
  {[[-320, 14], [-60, 72], [90, 74], [320, 20], [230, 70]].map(([a, b], i) => <Kese key={i} x={a} y={b} s={1.1} />)}
</g>;

export const KzToy3: React.FC<ShotP> = ({ t }) => { const c = TY3; const lit = t < c.OFF ? 1 : 0;
  const flick = t >= c.OFF && t < c.OFF + .25 ? (Math.sin(t * 140) > .2 ? .5 : 0) : 0; const L = Math.max(lit, flick);
  const sh = t < c.B ? 'A' : t < c.D ? 'B' : 'D';
  const phone = ease(t, c.OFF + .35, c.OFF + .7); // гости светят телефонами на певца
  const singing = true; // поёт всё время: до тьмы — под фонограмму, после — живьём (уже плохо)
  const bad = t > c.OFF + .3; const wob = bad ? Math.sin(t * 9) * 6 : 0;
  const defs = <defs>
    <linearGradient id="tyGrill" x1="0" x2="1"><stop offset="0" stopColor="#1e1e22" /><stop offset=".4" stopColor="#2c2c32" /><stop offset="1" stopColor="#101012" /></linearGradient>
    <radialGradient id="tyCone"><stop offset="0" stopColor="#3a3a40" /><stop offset=".7" stopColor="#18181c" /><stop offset="1" stopColor="#050506" /></radialGradient>
    <linearGradient id="tyFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a1e2a" /><stop offset="1" stopColor="#120c14" /></linearGradient>
    <linearGradient id="tyBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
    <linearGradient id="tyLed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2a0a4a" /><stop offset=".5" stopColor="#8a1a5a" /><stop offset="1" stopColor="#1a2a7a" /></linearGradient>
    <radialGradient id="tyPh"><stop offset="0" stopColor="#eaf2ff" stopOpacity=".7" /><stop offset="1" stopColor="#eaf2ff" stopOpacity="0" /></radialGradient>
    <filter id="tyHaze"><feGaussianBlur stdDeviation="18" /></filter>
    <filter id="tyLedGlow" filterUnits="userSpaceOnUse" x={170} y={520} width={740} height={420}><feGaussianBlur stdDeviation="9" /></filter>
    <clipPath id="tyLedClip"><rect x={170} y={520} width={740} height={420} /></clipPath></defs>;
  // сцена: задник LED, боковые фермы, потолочная ферма с «головами», пол сцены в перспективе, колонки по краям
  const stage = (k: number) => { const z = sh === 'A' ? 1.56 + .05 * t : 2.7 + .04 * (t - c.B); const cy = sh === 'A' ? 520 : 760;
    return <g transform={`translate(540,${sh === 'A' ? 480 : 820}) scale(${z}) translate(-540,-${cy})`} style={{ filter: L ? undefined : 'brightness(.42) saturate(.6)' } as any}>
      <rect x={-300} y={-300} width={1680} height={2400} fill="#050407" />
      {/* задник LED с орнаментом и именами */}<g opacity={L} clipPath="url(#tyLedClip)"><rect x={170} y={520} width={740} height={420} fill="url(#tyLed)" />
        {Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283 + t * .5; return <path key={i} transform={`translate(${540 + Math.cos(a) * 280},${730 + Math.sin(a) * 150}) rotate(${a * 57.3})`} d="M0,0 C-20,-30 -50,-10 -36,10 C-26,24 -10,14 -14,4 M0,0 C20,-30 50,-10 36,10 C26,24 10,14 14,4" stroke="#f4d070" strokeWidth={5} fill="none" opacity={.5} />; })}
        {/* 2026-12-19 правки v2 §2.2 (1:28): CSS drop-shadow на тексте при наезде Chromium рисовал плитками («сел & Дәурсел & Дәур») →
            свечение — размытая SVG-копия под текстом, всё внутри маски экрана */}
        <text x={540} y={700} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={64} fill="#ff9ad8" opacity={.8} filter="url(#tyLedGlow)">Әсел & Дәурен</text>
        <text x={540} y={700} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={64} fill="#fff">Әсел & Дәурен</text>
        <text x={540} y={756} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={30} letterSpacing={6} fill="#f4d070">ҮЙЛЕНУ ТОЙЫ</text></g>
      {L < 1 && <g>{Array.from({ length: 70 }, (_, i) => <rect key={i} x={170 + (i % 10) * 74} y={520 + Math.floor(i / 10) * 60} width={72} height={58} fill={hash(i) > .5 ? '#101016' : '#0c0c12'} stroke="#22222a" strokeWidth={2} />)}
        <path d="M170,520 L520,520 L240,940 L170,940Z" fill="#fff" opacity={.05} /></g>}
      <rect x={170} y={520} width={740} height={420} fill="none" stroke="#1a1a1e" strokeWidth={8} />
      {flick > 0 && Array.from({ length: 10 }, (_, i) => <rect key={i} x={170} y={520 + i * 42} width={740} height={42} fill={hash(i + Math.floor(t * 30)) > .5 ? '#000' : '#fff'} opacity={.5} />)}
      {/* фермы: боковые башни и верхняя, решётка */}{[[120, 1], [960, -1]].map(([x], i) => <g key={i}><rect x={x - 24} y={380} width={48} height={720} fill="none" stroke="#8a8e96" strokeWidth={5} />
        {Array.from({ length: 14 }, (_, j) => <path key={j} d={`M${x - 24},${380 + j * 51} L${x + 24},${431 + j * 51}`} stroke="#6a6e76" strokeWidth={3} />)}</g>)}
      <rect x={96} y={380} width={888} height={40} fill="none" stroke="#8a8e96" strokeWidth={5} />{Array.from({ length: 18 }, (_, j) => <path key={j} d={`M${96 + j * 49},380 L${145 + j * 49},420`} stroke="#6a6e76" strokeWidth={3} />)}
      {/* лучи «голов» в дыму */}{L > 0 && [200, 380, 700, 880].map((x, i) => { const a = Math.sin(t * 1.3 + i * 1.7) * 18; return <g key={i}><rect x={x - 16} y={420} width={32} height={34} rx={6} fill="#222" />
        <path transform={`rotate(${a},${x},454)`} d={`M${x - 10},454 L${x - 120},1150 L${x + 120},1150 L${x + 10},454Z`} fill={['#c08aff', '#ff8ad8', '#8ad8ff', '#ffd08a'][i]} opacity={.14 * L} style={{ mixBlendMode: 'screen' } as any} /></g>; })}
      {/* пол сцены в перспективе, край с подсветкой, дым */}<path d="M150,940 L930,940 L1120,1130 L-40,1130Z" fill="url(#tyFloor)" />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={150 + i * 97.5} y1={940} x2={-40 + i * 145} y2={1130} stroke="#000" strokeWidth={2} opacity={.4} />)}
      {/* глянцевый пол зала: отражение экрана и лучей, дымка */}<rect x={-300} y={1170} width={1680} height={500} fill="#0c080e" /><ellipse cx={540} cy={1290} rx={520} ry={110} fill="#a02a7a" opacity={.28 * L} filter="url(#tyHaze)" />
      {L > 0 && [300, 540, 780].map((x, i) => <ellipse key={i} cx={x} cy={1240 + i % 2 * 30} rx={90} ry={18} fill={['#c08aff', '#ff8ad8', '#8ad8ff'][i]} opacity={.22} filter="url(#tyHaze)" />)}
      <rect x={-40} y={1130} width={1160} height={40} fill="#1a1218" /><rect x={-40} y={1130} width={1160} height={5} fill="#f4c070" opacity={.8 * L} />
      <ellipse cx={540} cy={1110} rx={620} ry={60} fill="#fff" opacity={.14 * L + .03} filter="url(#tyHaze)" />
      {/* клавишные на стойке (слева) и пульт диджея (справа) */}
      {/* по росту певца (~1,75 м ≈ 325 ед.): клавишные на стойке ~0,9 м, длина 1,3 м; диджейский стол ~1 м, ширина 1,4 м */}
      <g transform="translate(370,1010)"><path d="M-80,-150 L-50,0 M80,-150 L50,0 M-80,0 L80,-150 M80,0 L-80,-150" stroke="#2a2a30" strokeWidth={6} />
        <rect x={-120} y={-172} width={240} height={26} rx={4} fill="#18181c" /><rect x={-112} y={-160} width={224} height={11} fill="#f4f0ea" />
        {Array.from({ length: 21 }, (_, i) => [1, 2, 4, 5, 6].includes(i % 7) ? <rect key={i} x={-110 + i * 10.6} y={-160} width={6} height={7} fill="#111" /> : null)}
        {[-96, -82, -68, 70, 84].map((x, i) => <circle key={i} cx={x} cy={-166} r={3} fill="#666" />)}<rect x={-30} y={-170} width={50} height={7} fill={L ? '#3a8aff' : '#1a1a20'} /></g>
      <g transform="translate(730,1000)"><path d="M-130,-150 L130,-150 L118,0 L-118,0Z" fill="#141418" /><rect x={-134} y={-166} width={268} height={20} rx={3} fill="#22222a" />
        {[-80, 80].map((x, i) => <g key={i}><ellipse cx={x} cy={-158} rx={40} ry={9} fill="#0a0a0c" stroke="#3a3a44" strokeWidth={2} /><circle cx={x} cy={-158} r={4} fill="#888" /></g>)}
        <rect x={-24} y={-166} width={48} height={18} fill="#1a1a20" />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={-20 + (i % 4) * 11} y={-163 + Math.floor(i / 4) * 8} width={6} height={5} fill={L ? ['#ff5a3a', '#5aff7a', '#6ab0ff', '#ffd040'][i % 4] : '#2a2a30'} />)}
        <path d="M-118,-110 L118,-110" stroke="#24242c" strokeWidth={3} /><text x={0} y={-50} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={30} fill="#2a2a32">DJ</text></g>
      {/* певец у стойки — поёт; после тьмы — живьём, шатается */}
      <Fig who="sher" x={540 + wob * .3} y={1085} s={.3} t={t} yaw={0} seed={180} dark={.12} talk={singing} expr={bad ? 'focus' : 'grin'} look={bad ? [0, -.35] : [0, -.1]}
        arms={[{ hand: [-150, 400], pose: 'open_palm', hint: [-1, .4] }, { hand: [172, 250], pose: 'open_palm', hint: [1, .4] }]} noTorch />
      <MicStand x={548} y={1088} h={402} s={.45} lit={1} />
      {/* ближе певца: край сцены — цветы (мониторы-«уши» убраны: непонятная «чёрная штучка») (18.12: были под певцом — слои перепутаны) */}
      {/* цветочные композиции: белые и розовые розы в вазонах по краю сцены */}{[[205, 1118, 1], [875, 1118, -1], [450, 1126, .7], [630, 1126, .7]].map(([x, y, k], i) => <g key={'fl' + i} transform={`translate(${x},${y}) scale(${Math.abs(k)})`}>
        <path d="M-26,0 L-20,-40 L20,-40 L26,0Z" fill="#d8c8a8" /><rect x={-24} y={-46} width={48} height={8} rx={3} fill="#e8dcc0" />
        {Array.from({ length: 11 }, (_, j) => { const a = (j / 10 - .5) * 2.6, rr = 34 + hash(j + i * 13) * 12; const fx = Math.sin(a) * rr, fy = -60 - Math.cos(a) * rr * .8;
          return <g key={j}><path d={`M0,-44 Q${fx * .4},${fy + 20} ${fx},${fy}`} stroke="#3a6a3a" strokeWidth={2} fill="none" /><circle cx={fx} cy={fy} r={10} fill={j % 3 ? '#f4eef0' : '#f0a8c0'} /><circle cx={fx} cy={fy} r={5} fill={j % 3 ? '#e0d4d8' : '#d87898'} />
            <path d={`M${fx - 12},${fy + 6} q-8,4 -10,12 M${fx + 12},${fy + 6} q8,4 10,12`} stroke="#4a8a4a" strokeWidth={3} fill="none" /></g>; })}</g>)}
      {/* колонки: линейные массивы на треногах и сабы */}{[[205, 1], [875, -1]].map(([x], i) => <g key={i}>{/* 18.12: ниже и по краям — не закрывают надпись на экране */}<path d={`M${x},1012 L${x},1070 M${x - 34},1090 L${x},1060 L${x + 34},1090`} stroke="#1a1a1e" strokeWidth={7} fill="none" /><Speaker x={x} y={1016} w={84} h={180} lit={L} t={t} woof={2} />
        <Speaker x={x + (i ? 40 : -40)} y={1250} w={150} h={110} lit={L} t={t} woof={1} /></g>)}
    </g>; };
  const table = <g>{/* ответ зала: один столик, гости негодуют; свет — только телефоны */}
    <rect width={1080} height={1920} fill="#060508" />
    {/* зал тойханы в темноте (18.12, «фон дополни»): драпировки по стенам, люстры без света, дальние столы с силуэтами гостей,
        у многих в руках фонарики телефонов — от них блики на скатертях и лицах; на заднем плане тёмная сцена */}
    <defs><filter id="tyBg" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5" /></filter></defs>
    <g filter="url(#tyBg)">{/* задний план в расфокусе */}
    {Array.from({ length: 14 }, (_, i) => <path key={'dr' + i} d={`M${i * 80 - 20},0 Q${i * 80 + 20},420 ${i * 80 - 10},860 L${i * 80 + 70},860 Q${i * 80 + 50},420 ${i * 80 + 60},0Z`} fill={i % 2 ? '#141018' : '#1a141e'} />)}
    <rect x={0} y={860} width={1080} height={1060} fill="#0a080c" />
    <g opacity={.8}><rect x={300} y={560} width={480} height={240} rx={6} fill="#0c0a10" stroke="#2a2030" strokeWidth={3} /><text x={540} y={700} textAnchor="middle" fontFamily="Int" fontWeight={900} fontSize={54} fill="#1e1624">Әсел & Дәурен</text></g>
    {[[170, 330, .9], [540, 290, 1.1], [910, 330, .9]].map(([x, y, k], i) => <g key={'ch' + i} transform={`translate(${x},${y}) scale(${k})`}><line x1={0} y1={-200} x2={0} y2={0} stroke="#2a2430" strokeWidth={3} />
      <path d="M-90,10 Q0,70 90,10 L70,40 Q0,90 -70,40Z" fill="#2a2430" />{Array.from({ length: 9 }, (_, j) => <path key={j} d={`M${-80 + j * 20},40 l-4,46 l8,0Z`} fill="#4a4250" opacity={.7} />)}
      </g>)}
    {/* дальние столы (18.12: «людей нормально, без фонарей»): обычные гости за столами в полутьме — оглядываются, переговариваются */}
    {[[0, 1000, .42, [['g1', -150, 'focus'], ['g4', 0, 'annoyed'], ['g6', 150, 'shock']], [180, 900]], [1, 1080, .5, [['g2', -170, 'annoyed'], ['groom', 0, 'shock'], ['g3', 170, 'focus']], [540]]].map(([r, ty, k, ppl, xs]: any) =>
      <g key={'row' + r}>{xs.map((tx: number, j: number) => <g key={j}>
        {ppl.map(([w, dx, ex]: any, i: number) => <Fig key={w + j} who={w} x={tx + dx * k * 1.6} y={ty + 40} s={k * .5} t={t + i + j} yaw={(dx > 0 ? -20 : dx < 0 ? 20 : 0) + Math.sin(t * 1.5 + i + j * 3) * 6} seed={330 + i + j * 5 + r * 20} dark={.3} expr={ex}
          look={[Math.sin(t * .9 + i + j) * .4, -.2]} talk={Math.sin(t * 3 + i * 2 + j) > .3} arms={[{ hand: [-70, 470], pose: 'relaxed', view: 'back', hint: [-1, .15] }, { hand: [70, 470], pose: 'relaxed', view: 'back', hint: [1, .15] }]} noTorch />)}
        <FeastTable x={tx} y={ty} s={k * .95} dim={.72} />
        </g>)}</g>)}
    </g>
    {([['g3', 250, 1540, -25, 'annoyed', [{ hand: [-102, 540], pose: 'relaxed', view: 'back', hint: [-1, .1] }, { hand: [102, 540], pose: 'relaxed', view: 'back', hint: [1, .1] }]],
      ['g7', 540, 1500, 0, 'shock', [{ hand: [-102, 540], pose: 'relaxed', view: 'back', hint: [-1, .1] }, { hand: [102, 540], pose: 'relaxed', view: 'back', hint: [1, .1] }]],
      ['g5', 830, 1540, 25, 'annoyed', [{ hand: [-102, 540], pose: 'relaxed', view: 'back', hint: [-1, .1] }, { hand: [40, -10], pose: 'open_palm', view: 'back', hint: [1, .9] }]]] as any[]).map(([w, x, y, yaw, ex, arms], i) =>
      <Fig key={w} who={w} x={x} y={y} s={.62} t={t + i * .3} yaw={yaw + Math.sin(t * 2 + i) * 4} seed={300 + i} dark={.3} expr={ex} look={[(540 - x) / 900, -.25]} arms={arms} talk={i !== 1 && Math.sin(t * 3 + i * 2) > 0} noTorch />)}
    <FeastDefs /><FeastTable x={540} y={1400} s={1.4} dim={.5} />
    {/* в зале темно: всё приглушено одинаково, ничего не «светится» */}<rect width={1080} height={1920} fill="#05040a" opacity={.5} />
    <rect x={0} y={1000} width={1080} height={920} fill="#05040a" opacity={.12} />
  </g>;
  return <KShot t={t} id={'toy3' + sh} hh={sh === 'D' ? 1.6 : bad ? 1.8 : .8}>{defs}{sh === 'D' ? <g transform={`translate(540,900) scale(${1.02 + .055 * (t - c.D)}) translate(-540,-900)`}>{table}</g> /* наезд: план стоял 2 с */ : stage(0)}</KShot>; };
