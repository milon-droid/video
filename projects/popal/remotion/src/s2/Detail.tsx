// Сезон 2 «МиСайд» v4 (2026-12-19): «уровень детализации» по разбору ПОПАЛ с.1 и городов Блэкаута.
// Принципы (s2-plan.md → «Уровень детализации»): свой источник света с цветом + тёмные углы; размытый передний план;
// мелочи «про героя» (гирлянды, постеры, стикеры, игрушки, хлам на полу); за окном живой мир; свет-лучи и пылинки.
import React from 'react';
import { Glow, Motes } from '../bg/Bg';

const L = (a: number, b: number, k: number) => a + (b - a) * k;
const r = (i: number, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

export const DFx: React.FC = () => (<defs>
  <filter id="dBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="11" /></filter>
  <filter id="dBlur2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" /></filter>
  <filter id="dGlow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="6" /></filter>
</defs>);

// ── свет и настроение: тёмный верх/углы, тёплое пятно, цветная заливка ──
export const Mood: React.FC<{ top?: string; o?: number; warm?: string; wx?: number; wy?: number; wr?: number; id: string }> = ({ top = '#3a1430', o = .38, warm = '#ffcf8a', wx = 540, wy = 1100, wr = 700, id }) => (<g style={{ pointerEvents: 'none' }}>
  <defs><linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} stopOpacity={o} /><stop offset=".35" stopColor={top} stopOpacity={o * .25} /><stop offset=".7" stopColor={top} stopOpacity="0" /><stop offset="1" stopColor={top} stopOpacity={o * .7} /></linearGradient>
    <radialGradient id={`${id}v`} cx=".5" cy=".5" r=".72"><stop offset=".55" stopColor={top} stopOpacity="0" /><stop offset="1" stopColor={top} stopOpacity={o * 1.4} /></radialGradient></defs>
  <rect width={1080} height={1920} fill={`url(#${id}t)`} style={{ mixBlendMode: 'multiply' }} />
  <rect width={1080} height={1920} fill={`url(#${id}v)`} style={{ mixBlendMode: 'multiply' }} />
  <Glow x={wx} y={wy} r={wr} c={warm} o={.22} id={`${id}w`} />
</g>);

// ── луч света из точки (окно/лампа) на пол ──
export const Shaft: React.FC<{ from: [number, number][]; to: [number, number][]; c?: string; o?: number; id: string }> = ({ from, to, c = '#fff2c8', o = .35, id }) => (<g style={{ mixBlendMode: 'screen' }}>
  <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="1" stopColor={c} stopOpacity="0" /></linearGradient></defs>
  <path d={`M${[...from, ...to].map(p => p.join(',')).join(' L')} Z`} fill={`url(#${id})`} filter="url(#dBlur2)" /></g>);

// ── гирлянда-нитка с лампочками (мерцает) ──
export const Garland: React.FC<{ x0: number; y0: number; x1: number; y1: number; sag?: number; n?: number; t: number; cols?: string[] }> = ({ x0, y0, x1, y1, sag = 60, n = 14, t, cols = ['#ffd27a', '#ff8ab0', '#8ae0ff', '#b8ff9a'] }) => {
  const P = (k: number): [number, number] => [L(x0, x1, k), L(y0, y1, k) + Math.sin(k * Math.PI) * sag];
  return (<g><path d={`M${x0},${y0} Q${(x0 + x1) / 2},${(y0 + y1) / 2 + sag * 2} ${x1},${y1}`} stroke="#4a3a3a" strokeWidth={2.5} fill="none" opacity={.7} />
    {Array.from({ length: n }, (_, i) => { const [x, y] = P((i + .5) / n), c = cols[i % cols.length], on = .55 + .45 * Math.sin(t * 3 + i * 1.7);
      return <g key={i}><circle cx={x} cy={y + 9} r={16} fill={c} opacity={on * .35} filter="url(#dGlow)" /><rect x={x - 3} y={y} width={6} height={5} fill="#555" /><ellipse cx={x} cy={y + 11} rx={5} ry={7} fill={c} opacity={.6 + on * .4} /><circle cx={x - 1.5} cy={y + 9} r={1.6} fill="#fff" opacity={.8} /></g>; })}</g>); };

// ── постер на скотче: kind = cat | heart | star | idol | game ──
export const Poster: React.FC<{ x: number; y: number; w: number; h: number; kind: string; bg?: string; rot?: number }> = ({ x, y, w, h, kind, bg = '#fff4f8', rot = 0 }) => {
  const cx = x + w / 2, cy = y + h * .45, s = Math.min(w, h) / 100;
  return (<g transform={`rotate(${rot} ${cx} ${y + h / 2})`}>
    <rect x={x + 4} y={y + 6} width={w} height={h} fill="#000" opacity={.13} /><rect x={x} y={y} width={w} height={h} fill={bg} />
    {kind === 'cat' && <g transform={`translate(${cx},${cy}) scale(${s})`}><path d="M-34,-10 L-30,-42 L-12,-26 Q0,-30 12,-26 L30,-42 L34,-10 Q36,26 0,28 Q-36,26 -34,-10 Z" fill="#ffb86a" /><circle cx={-12} cy={-4} r={5} fill="#333" /><circle cx={12} cy={-4} r={5} fill="#333" /><path d="M-5,8 Q0,13 5,8" stroke="#333" strokeWidth={2.5} fill="none" /><path d="M-40,4 L-20,6 M-40,12 L-20,10 M40,4 L20,6 M40,12 L20,10" stroke="#333" strokeWidth={1.6} /></g>}
    {kind === 'heart' && <g transform={`translate(${cx},${cy}) scale(${s})`}><path d="M0,30 L-32,0 Q-44,-30 -16,-34 Q-4,-34 0,-20 Q4,-34 16,-34 Q44,-30 32,0 Z" fill="#ff5a8a" /><path d="M-22,-20 Q-16,-28 -8,-26" stroke="#fff" strokeWidth={4} fill="none" opacity={.7} /></g>}
    {kind === 'star' && <g transform={`translate(${cx},${cy}) scale(${s})`}>{[0, 1, 2].map(i => <path key={i} transform={`translate(${(i - 1) * 26},${(i % 2) * 14 - 6}) scale(${.5 + (i % 2) * .2})`} d="M0,-30 L9,-9 L30,-9 L13,5 L19,28 L0,14 L-19,28 L-13,5 L-30,-9 L-9,-9 Z" fill={['#ffd84a', '#8ae0ff', '#ff8ab0'][i]} />)}</g>}
    {kind === 'idol' && <g transform={`translate(${cx},${cy + 6 * s}) scale(${s})`}><path d="M-30,40 Q-34,-6 0,-10 Q34,-6 30,40 Z" fill="#6a5aff" /><circle cx={0} cy={-22} r={18} fill="#ffe0cc" /><path d="M-22,-22 Q-24,-46 0,-44 Q24,-46 22,-22 L22,8 L14,-20 L-14,-20 L-22,8 Z" fill="#3a3aa8" /><circle cx={-7} cy={-20} r={3} fill="#3a3aa8" /><circle cx={7} cy={-20} r={3} fill="#3a3aa8" /><rect x={-34} y={-50} width={68} height={6} rx={3} fill="#ff5a8a" /></g>}
    {kind === 'summer' && <g><rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} fill="#bfe4f0" /><circle cx={cx} cy={y + h * .3} r={w * .16} fill="#ffe0cc" /><path d={`M${cx - w * .2},${y + h * .3} Q${cx - w * .22},${y + h * .08} ${cx},${y + h * .1} Q${cx + w * .22},${y + h * .08} ${cx + w * .2},${y + h * .3} L${cx + w * .22},${y + h * .5} L${cx - w * .22},${y + h * .5} Z`} fill="#3a3aa8" /><circle cx={cx} cy={y + h * .3} r={w * .16} fill="#ffe0cc" />
      <path d={`M${cx - w * .2},${y + h * .44} L${cx + w * .2},${y + h * .44} L${cx + w * .16},${y + h * .58} L${cx - w * .16},${y + h * .58} Z`} fill="#e8283a" /><path d={`M${cx - w * .16},${y + h * .58} L${cx + w * .16},${y + h * .58} L${cx + w * .2},${y + h * .8} L${cx - w * .2},${y + h * .8} Z`} fill="#4a6ab8" />
      <text x={cx} y={y + h * .92} textAnchor="middle" fontSize={w * .2} fontFamily="Inter" fontWeight={900} fill="#e8283a">SUMMER</text></g>}
    {kind === 'game' && <g transform={`translate(${cx},${cy}) scale(${s})`}><rect x={-38} y={-30} width={76} height={56} rx={8} fill="#2a2a3a" /><rect x={-30} y={-22} width={60} height={34} fill="#5ad0ff" /><circle cx={-16} cy={-6} r={6} fill="#ff5a8a" /><rect x={4} y={-12} width={18} height={18} fill="#ffd84a" /><rect x={-26} y={16} width={20} height={5} fill="#666" /></g>}
    <rect x={x + 8} y={y + h - 22} width={w * .6} height={5} rx={2} fill="#000" opacity={.25} /><rect x={x + 8} y={y + h - 13} width={w * .4} height={4} rx={2} fill="#000" opacity={.15} />
    <rect x={x - 8} y={y - 6} width={26} height={12} fill="#fff8d8" opacity={.8} transform={`rotate(-30 ${x + 5} ${y})`} /><rect x={x + w - 18} y={y - 6} width={26} height={12} fill="#fff8d8" opacity={.8} transform={`rotate(30 ${x + w - 5} ${y})`} />
  </g>); };

// ── стикеры-записки (с каракулями) ──
export const Stickies: React.FC<{ x: number; y: number; n?: number; seed?: number }> = ({ x, y, n = 4, seed = 1 }) => (<g>{Array.from({ length: n }, (_, i) => {
  const px = x + (i % 2) * 44 + r(i, seed) * 10, py = y + Math.floor(i / 2) * 46 + r(i + 9, seed) * 8, c = ['#fff27a', '#ff9ac0', '#9ae8ff', '#b8ff9a'][(i + seed) % 4];
  return <g key={i} transform={`rotate(${(r(i, seed) - .5) * 18} ${px + 19} ${py + 19})`}><rect x={px + 2} y={py + 3} width={38} height={38} fill="#000" opacity={.1} /><rect x={px} y={py} width={38} height={38} fill={c} />
    <path d={`M${px + 6},${py + 12} q8,-4 16,0 t12,0 M${px + 6},${py + 22} q6,3 12,0 M${px + 6},${py + 30} q10,-3 20,0`} stroke="#5a4a6a" strokeWidth={1.8} fill="none" opacity={.7} /></g>; })}</g>);

// ── календарь с отмеченным днём ──
export const Calendar: React.FC<{ x: number; y: number; s?: number; mark?: string }> = ({ x, y, s = 1, mark = '#ff3a6a' }) => (<g transform={`translate(${x},${y}) scale(${s})`}>
  <rect x={3} y={4} width={84} height={100} fill="#000" opacity={.12} /><rect width={84} height={100} fill="#fff" /><rect width={84} height={26} fill="#ff6a8a" />
  <circle cx={20} cy={0} r={4} fill="#888" /><circle cx={64} cy={0} r={4} fill="#888" /><path d="M16,13 L68,13" stroke="#fff" strokeWidth={4} />
  {Array.from({ length: 20 }, (_, i) => <rect key={i} x={6 + (i % 5) * 15.5} y={34 + Math.floor(i / 5) * 15} width={11} height={10} fill="#e8dce0" />)}
  <circle cx={53} cy={54} r={9} fill="none" stroke={mark} strokeWidth={3} /><path d="M46,50 l14,10 M60,50 l-14,10" stroke={mark} strokeWidth={2} opacity={.0} />
</g>);

// ── плюшевые игрушки ──
export const Plush: React.FC<{ x: number; y: number; s?: number; kind?: 'cat' | 'bunny' | 'bear'; c?: string; rot?: number }> = ({ x, y, s = 1, kind = 'cat', c = '#ffd0e0', rot = 0 }) => (<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
  <ellipse cx={0} cy={4} rx={46} ry={10} fill="#000" opacity={.15} />
  <ellipse cx={0} cy={-30} rx={38} ry={32} fill={c} /><ellipse cx={0} cy={-26} rx={22} ry={20} fill="#fff" opacity={.45} />
  {kind === 'bunny' && <><ellipse cx={-14} cy={-118} rx={10} ry={34} fill={c} /><ellipse cx={14} cy={-118} rx={10} ry={34} fill={c} /><ellipse cx={-14} cy={-116} rx={5} ry={24} fill="#ff9ab8" /><ellipse cx={14} cy={-116} rx={5} ry={24} fill="#ff9ab8" /></>}
  <circle cx={0} cy={-78} r={30} fill={c} />
  {kind === 'cat' && <><path d="M-28,-92 L-24,-118 L-8,-104 Z" fill={c} /><path d="M28,-92 L24,-118 L8,-104 Z" fill={c} /></>}
  {kind === 'bear' && <><circle cx={-24} cy={-102} r={11} fill={c} /><circle cx={24} cy={-102} r={11} fill={c} /></>}
  <path d="M-14,-80 q4,-5 8,0 M6,-80 q4,-5 8,0" stroke="#3a2a3a" strokeWidth={3} fill="none" /><path d="M-3,-70 q3,3 6,0" stroke="#3a2a3a" strokeWidth={2} fill="none" />
  <ellipse cx={-18} cy={-70} rx={6} ry={4} fill="#ff8ab0" opacity={.6} /><ellipse cx={18} cy={-70} rx={6} ry={4} fill="#ff8ab0" opacity={.6} />
  <ellipse cx={-30} cy={-6} rx={14} ry={10} fill={c} /><ellipse cx={30} cy={-6} rx={14} ry={10} fill={c} /><path d="M-10,-50 l10,8 l10,-8" stroke="#ff5a8a" strokeWidth={5} fill="none" />
</g>);

// ── геймпад с проводом и картридж ──
export const Pad: React.FC<{ x: number; y: number; s?: number; rot?: number; c?: string; cable?: [number, number] }> = ({ x, y, s = 1, rot = 0, c = '#f0f0f6', cable }) => (<g>
  {cable && <path d={`M${x},${y - 10 * s} C${x + 60},${y - 90} ${cable[0] - 80},${cable[1] + 40} ${cable[0]},${cable[1]}`} stroke="#3a3a44" strokeWidth={4} fill="none" />}
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}><ellipse cx={0} cy={18} rx={60} ry={10} fill="#000" opacity={.15} />
    <path d="M-50,-14 Q-30,-24 0,-18 Q30,-24 50,-14 Q66,20 50,24 Q36,26 26,8 L-26,8 Q-36,26 -50,24 Q-66,20 -50,-14 Z" fill={c} /><path d="M-40,-12 Q0,-22 40,-12" stroke="#fff" strokeWidth={3} opacity={.6} fill="none" />
    <path d="M-36,-4 h16 M-28,-12 v16" stroke="#4a4a5a" strokeWidth={5} /><circle cx={28} cy={-8} r={4} fill="#ff5a6a" /><circle cx={38} cy={0} r={4} fill="#5ad0ff" /><circle cx={20} cy={2} r={4} fill="#7ae07a" /></g></g>);
export const Cart: React.FC<{ x: number; y: number; s?: number; rot?: number; c?: string; face?: boolean }> = ({ x, y, s = 1, rot = 0, c = '#4a4a5a', face = true }) => (<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
  <rect x={-24} y={-30} width={48} height={52} rx={5} fill={c} /><rect x={-24} y={14} width={48} height={8} fill="#000" opacity={.25} />
  <rect x={-17} y={-24} width={34} height={24} rx={3} fill="#f8d8c0" />{face && <><circle cx={-7} cy={-15} r={2.4} fill="#222" /><circle cx={7} cy={-15} r={2.4} fill="#222" /><path d="M-6,-7 Q0,-3 6,-7" stroke="#222" strokeWidth={2} fill="none" /></>}
  <rect x={-17} y={4} width={34} height={6} fill="#ddd" opacity={.8} /></g>);

// ── размытый передний план (слой «у камеры») ──
export const Fg: React.FC<{ kind: 'leafL' | 'leafR' | 'curtainR' | 'curtainL' | 'lampTR' | 'plushBR'; t: number; c?: string; o?: number }> = ({ kind, t, c = '#2e5a3a', o = .92 }) => {
  const sw = Math.sin(t * .9) * 3;
  const leaf = (x: number, y: number, a: number, l: number, k: number) => <g key={k} transform={`translate(${x},${y}) rotate(${a + sw})`}><path d={`M0,0 Q${l * .45},${-l * .32} ${l},0 Q${l * .45},${l * .32} 0,0 Z`} fill={k % 2 ? c : '#3a6a46'} /><path d={`M0,0 L${l},0`} stroke="#1e3a28" strokeWidth={4} /></g>;
  return (<g filter="url(#dBlur)" opacity={o} style={{ pointerEvents: 'none' }}>
    {kind === 'leafL' && [leaf(-60, 1980, -60, 420, 0), leaf(-40, 1900, -30, 380, 1), leaf(-80, 1760, -8, 330, 2), leaf(-30, 2000, -82, 360, 3)]}
    {kind === 'leafR' && <g transform="translate(1080,0) scale(-1,1)">{[leaf(-60, 1980, -60, 420, 0), leaf(-40, 1900, -30, 380, 1), leaf(-80, 1760, -8, 330, 2)]}</g>}
    {(kind === 'curtainR' || kind === 'curtainL') && <g transform={kind === 'curtainL' ? 'translate(1080,0) scale(-1,1)' : ''}>{Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${940 + i * 34 + sw},-20 Q${930 + i * 34},960 ${950 + i * 34 + sw * 2},1940 L${984 + i * 34},1940 Q${966 + i * 34},960 ${974 + i * 34 + sw},-20 Z`} fill={i % 2 ? c : '#ffffff'} opacity={.85} />)}</g>}
    {kind === 'lampTR' && <g><path d="M820,-40 L1120,-40 L1080,180 L860,180 Z" fill={c} /><ellipse cx={970} cy={180} rx={110} ry={20} fill="#fff6d8" /></g>}
    {kind === 'plushBR' && <g transform="translate(940,2050) scale(4)"><circle cx={0} cy={-78} r={30} fill={c} /><path d="M-28,-92 L-24,-118 L-8,-104 Z M28,-92 L24,-118 L8,-104 Z" fill={c} /><ellipse cx={0} cy={-30} rx={38} ry={32} fill={c} /></g>}
  </g>); };

// ═════ КОРИДОР МИТЫ (одна точка схода): двери в обе стороны, бра с пятнами света, дорожка, картины, дверь в конце ═════
const VX = 540, VY = 880;
const dep = (z: number) => 1 / (1 + z * .55); // 1 у камеры → 0 вдали
const WL = (z: number, v: number): [number, number] => { const k = dep(z); return [L(VX - 130, -10, k), L(L(VY - 230, -40, k), L(VY + 150, 1960, k), v)]; };
const WR = (z: number, v: number): [number, number] => { const [x, y] = WL(z, v); return [2 * VX - x, y]; };
const pq = (...p: [number, number][]) => 'M' + p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L') + ' Z';
export const Corridor2: React.FC<{ t: number; red?: number }> = ({ t, red = 0 }) => {
  const wall = red ? ['#3a0e18', '#1a0408'] : ['#4a3a5a', '#241a30'], lampC = red ? "#ff3a4a" : "#ffcf8a", far = 7;
  return (<g><DFx />
    <defs><linearGradient id="c2W" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={wall[0]} /><stop offset="1" stopColor={wall[1]} /></linearGradient>
      <linearGradient id="c2F" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={red ? '#3a1410' : '#5a3a2a'} /><stop offset="1" stopColor="#100808" /></linearGradient>
      <pattern id="c2P" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M23,4 l6,12 l-6,12 l-6,-12 Z" fill="#fff" opacity=".05" /></pattern></defs>
    <rect width={1080} height={1920} fill="#08060c" />
    {/* потолок, пол, стены */}
    <path d={pq(WL(0, 0), WR(0, 0), WR(far, 0), WL(far, 0))} fill={red ? '#1a0608' : '#1a1424'} />
    <path d={pq(WL(0, 1), WR(0, 1), WR(far, 1), WL(far, 1))} fill="url(#c2F)" />
    {Array.from({ length: 14 }, (_, i) => { const a = i / 13; return <path key={i} d={`M${L(WL(0, 1)[0], WR(0, 1)[0], a)},${WL(0, 1)[1]} L${L(WL(far, 1)[0], WR(far, 1)[0], a)},${WL(far, 1)[1]}`} stroke="#000" strokeWidth={2} opacity={.35} />; })}
    {[WL, WR].map((W, s) => <g key={s}><path d={pq(W(0, 0), W(far, 0), W(far, 1), W(0, 1))} fill="url(#c2W)" /><path d={pq(W(0, 0), W(far, 0), W(far, 1), W(0, 1))} fill="url(#c2P)" />
      <path d={pq(W(0, .72), W(far, .72), W(far, 1), W(0, 1))} fill="#000" opacity={.22} /><path d={`M${W(0, .72).join(',')} L${W(far, .72).join(',')}`} stroke="#c8a080" strokeWidth={5} opacity={.35} />
      <path d={`M${W(0, .995).join(',')} L${W(far, .995).join(',')}`} stroke="#000" strokeWidth={10} opacity={.4} /></g>)}
    {/* ковровая дорожка */}
    <path d={pq([VX - 280, 1960], [VX + 280, 1960], [VX + 22, WL(far, 1)[1]], [VX - 22, WL(far, 1)[1]])} fill={red ? '#6a0a14' : '#7a2a3a'} />
    <path d={pq([VX - 240, 1960], [VX - 220, 1960], [VX - 18, WL(far, 1)[1]], [VX - 19, WL(far, 1)[1]])} fill="#e8b060" opacity={.5} /><path d={pq([VX + 240, 1960], [VX + 220, 1960], [VX + 18, WL(far, 1)[1]], [VX + 19, WL(far, 1)[1]])} fill="#e8b060" opacity={.5} />
    {/* двери, бра, картины — по сегментам */}
    {Array.from({ length: 6 }, (_, j) => { const z = .12 + j * .95; return [WL, WR].map((W, s) => { const d0 = z, d1 = z + .45, open = s === 1 && j === 2;
      return <g key={`${j}${s}`}>
        <path d={pq(W(d0 - .04, .3), W(d1 + .04, .3), W(d1 + .04, 1), W(d0 - .04, 1))} fill="#1a1010" />
        <path d={pq(W(d0, .34), W(d1, .34), W(d1, 1), W(d0, 1))} fill={open ? '#ffd8a0' : red ? '#4a1a14' : '#6a4a3a'} opacity={open ? .9 : 1} />
        {!open && <><path d={pq(W(L(d0, d1, .15), .4), W(L(d0, d1, .85), .4), W(L(d0, d1, .85), .62), W(L(d0, d1, .15), .62))} fill="#000" opacity={.2} /><path d={pq(W(L(d0, d1, .15), .68), W(L(d0, d1, .85), .68), W(L(d0, d1, .85), .94), W(L(d0, d1, .15), .94))} fill="#000" opacity={.2} />
          <circle cx={W(L(d0, d1, .82), .66)[0]} cy={W(L(d0, d1, .82), .66)[1]} r={9 * dep(z)} fill="#e8c070" /></>}
        {open && <Glow x={W(L(d0, d1, .5), .7)[0]} y={W(L(d0, d1, .5), .7)[1]} r={200 * dep(z)} c="#ffd8a0" o={.6} id={`c2o${j}`} />}
        {/* бра между дверями + пятно света */}
        {(() => { const zz = z + .88, [bx, by] = W(zz, .3), k = dep(zz), fl = .75 + .25 * Math.sin(t * (red ? 13 : 2) + j * 3 + s);
          return <g><ellipse cx={bx} cy={by + 60 * k} rx={150 * k} ry={260 * k} fill={lampC} opacity={.16 * fl} filter="url(#dBlur)" />
            <path d={`M${bx - 18 * k},${by} L${bx + 18 * k},${by} L${bx + 12 * k},${by + 30 * k} L${bx - 12 * k},${by + 30 * k} Z`} fill={lampC} opacity={fl} /><circle cx={bx} cy={by + 10 * k} r={40 * k} fill={lampC} opacity={.35 * fl} filter="url(#dGlow)" />
            {(() => { const [fx, fy] = W(L(zz, zz + .2, .5), 1); return <ellipse cx={L(fx, VX, .35)} cy={fy - 6 * k} rx={160 * k} ry={34 * k} fill={lampC} opacity={.13 * fl} filter="url(#dBlur2)" />; })()}
            {(() => { const a = W(zz - .25, .42), b = W(zz + .25, .42), c = W(zz + .25, .58), d = W(zz - .25, .58); return j % 2 === 0 ? <g transform={`rotate(${red ? (s ? 9 : -7) : (s ? 2 : -2)} ${(a[0] + c[0]) / 2} ${(a[1] + c[1]) / 2})`}><path d={pq(a, b, c, d)} fill="#c8a060" /><path d={pq(W(zz - .2, .45), W(zz + .2, .45), W(zz + .2, .55), W(zz - .2, .55))} fill={red ? '#3a0a10' : ['#8ac0e8', '#ffb8cc', '#c8e8a0'][j % 3]} /></g> : null; })()}
          </g>; })()}
      </g>; }); })}
    {/* дверь в конце */}
    {(() => { const [x0, y0] = WL(far, .3), [x1] = WR(far, .3), [, y1] = WL(far, 1), w = (x1 - x0) * .42, cx = VX;
      return <g><rect x={cx - w / 2} y={y0} width={w} height={y1 - y0} fill={red ? '#ff2a3a' : '#ffd8a0'} /><rect x={cx - w / 2 + 4} y={y0 + 6} width={w - 8} height={(y1 - y0) * .4} fill="#fff" opacity={.35} />
        <Glow x={cx} y={(y0 + y1) / 2} r={240} c={red ? '#ff2a3a' : '#ffcf8a'} o={.55 + .15 * Math.sin(t * 4)} id="c2End" /><path d={pq([cx - w / 2, y1], [cx + w / 2, y1], [cx + 150, 1500], [cx - 150, 1500])} fill={red ? '#ff2a3a' : '#ffd8a0'} opacity={.12} filter="url(#dBlur2)" /></g>; })()}
    {red > 0 && <>{Array.from({ length: 7 }, (_, i) => { const [x, y] = (i % 2 ? WR : WL)(.4 + i * .9, .55 + r(i) * .2); return <path key={i} d={`M${x},${y} l${(i % 2 ? -1 : 1) * 30},40 m-14,-20 l${(i % 2 ? -1 : 1) * 30},40 m-14,-20 l${(i % 2 ? -1 : 1) * 30},40`} stroke="#ff4a5a" strokeWidth={4} opacity={.5} />; })}
      <text x={WL(1.3, .5)[0] + 30} y={WL(1.3, .5)[1]} fill="#ff2a3a" fontSize={34} fontFamily="Inter" fontWeight={800} opacity={.55} transform={`rotate(-8 ${WL(1.3, .5)[0]} ${WL(1.3, .5)[1]})`}>НЕ УХОДИ</text></>}
    <Motes n={26} t={t} c={red ? '#ff8a8a' : '#ffd8a0'} seed={5} />
    <rect width={1080} height={1920} fill="url(#c2V)" /><defs><radialGradient id="c2V" cx=".5" cy=".46" r=".7"><stop offset=".5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".7" /></radialGradient></defs>
  </g>); };

// ═════ ПАЛАТА (ночь): жалюзи с полосами луны, город в окне, монитор, капельница, тумбочка с шаурмой и цветами ═════
export const Hospital2: React.FC<{ t: number }> = ({ t }) => { const beat = (t * 1.1) % 1;
  return (<g><DFx />
    <defs><linearGradient id="h2W" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1e3640" /><stop offset="1" stopColor="#2c4a52" /></linearGradient>
      <linearGradient id="h2Sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1030" /><stop offset="1" stopColor="#3a2a6a" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#h2W)" />
    {/* потолок в перспективе и лампа-панель (выключена) */}
    <path d="M0,0 L1080,0 L960,300 L120,300 Z" fill="#162a32" /><path d="M380,120 L700,120 L680,200 L400,200 Z" fill="#2a4a54" /><path d="M120,300 L960,300" stroke="#3a5a64" strokeWidth={6} />
    {/* стеновые панели, розетки, кислород */}
    <rect x={0} y={1000} width={1080} height={20} fill="#3a5a64" />
    <g transform="translate(40,860)"><rect width={420} height={70} rx={10} fill="#c8d8dc" opacity={.25} />{[0, 1, 2, 3].map(i => <g key={i}><rect x={20 + i * 100} y={16} width={60} height={38} rx={6} fill={['#4a8aff', '#3ac07a', '#e8e8e8', '#ffb84a'][i]} opacity={.6} /><circle cx={50 + i * 100} cy={35} r={7} fill="#0a1a20" /></g>)}</g>
    {/* окно с городом и луной, жалюзи */}
    <g transform="translate(560,360)"><rect x={-14} y={-14} width={448} height={528} fill="#4a6a74" /><rect width={420} height={500} fill="url(#h2Sky)" />
      <circle cx={320} cy={90} r={36} fill="#fff4d8" /><circle cx={320} cy={90} r={70} fill="#fff4d8" opacity={.15} />
      {Array.from({ length: 11 }, (_, i) => { const h = 140 + r(i, 3) * 220, w = 30 + r(i, 4) * 40, x = i * 40 - 10; return <g key={i}><rect x={x} y={500 - h} width={w} height={h} fill={i % 2 ? '#141a3a' : '#1c2248'} />
        {Array.from({ length: 12 }, (_, k) => r(k + i * 17, 6) > .55 ? <rect key={k} x={x + 5 + (k % 3) * 9} y={500 - h + 10 + Math.floor(k / 3) * 22} width={5} height={8} fill="#ffd27a" opacity={.8} /> : null)}</g>; })}
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={0} y={i * 31} width={420} height={14} fill="#a8c0c8" opacity={.55} />)}
      <path d="M210,0 L210,500" stroke="#4a6a74" strokeWidth={10} /><rect x={-24} y={-30} width={468} height={22} fill="#6a8a94" /></g>
    {/* полосы лунного света на стене/кровати */}
    <g style={{ mixBlendMode: 'screen' }} filter="url(#dBlur2)">{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M560,${400 + i * 52} L980,${400 + i * 52} L700,${1180 + i * 70} L120,${1180 + i * 70} Z`} fill="#9ab8ff" opacity={.07} />)}</g>
    {/* монитор */}
    <g transform="translate(110,430)"><rect x={60} y={200} width={16} height={340} fill="#4a5a64" /><rect width={300} height={210} rx={14} fill="#1a262e" /><rect x={14} y={14} width={272} height={150} fill="#04120c" />
      <path d={`M24,90 L${70 + beat * 40},90 l10,-52 l12,92 l10,-42 L276,90`} stroke="#4aff8a" strokeWidth={4} fill="none" /><text x={220} y={150} fill="#4aff8a" fontSize={26} fontFamily="Inter" fontWeight={700}>42</text>
      <text x={24} y={150} fill="#ffcf4a" fontSize={18} fontFamily="Inter">SpO2 97</text>{[0, 1, 2, 3].map(i => <circle key={i} cx={40 + i * 30} cy={188} r={7} fill={['#4a5a64', '#ff5a5a', '#4a5a64', '#4aff8a'][i]} />)}</g>
    <Glow x={260} y={510} r={260} c="#4aff8a" o={.18 + .08 * Math.sin(t * 7)} id="h2M" />
    {/* капельница */}
    <g transform="translate(470,330)"><rect x={-4} y={0} width={8} height={880} fill="#8a9aa4" /><path d="M-40,0 L40,0" stroke="#8a9aa4" strokeWidth={6} />
      <path d="M-34,14 L34,14 L30,140 Q0,160 -30,140 Z" fill="#cfe8ff" opacity={.5} /><path d="M-30,80 L30,80 L28,138 Q0,154 -28,138 Z" fill="#9ad0ff" opacity={.6} /><path d="M-20,30 L-16,120" stroke="#fff" strokeWidth={4} opacity={.6} />
      <rect x={-6} y={150} width={12} height={30} fill="#cfe8ff" opacity={.7} /><circle cx={0} cy={170 + (t * 60 % 20)} r={3} fill="#9ad0ff" />
      <path d="M0,180 Q60,500 120,820" stroke="#cfe8ff" strokeWidth={3} fill="none" opacity={.7} /><path d="M-60,880 L60,880" stroke="#6a7a84" strokeWidth={8} /></g>
    {/* кровать (геометрия прежняя: голова слева, Бобик на y≈1185) */}
    <rect x={40} y={960} width={44} height={480} rx={14} fill="#6a7a84" /><rect x={1000} y={1060} width={44} height={380} rx={14} fill="#6a7a84" />
    <rect x={60} y={1160} width={960} height={70} rx={20} fill="#c8d4dc" /><rect x={60} y={1230} width={960} height={120} fill="#4a5a64" /><rect x={60} y={1230} width={960} height={14} fill="#000" opacity={.2} />
    <ellipse cx={170} cy={1130} rx={110} ry={50} fill="#e8f0f4" /><path d="M260,1170 Q300,1040 700,1060 Q960,1070 990,1170 Z" fill="#b8c8e0" />
    {[0, 1, 2, 3].map(i => <path key={i} d={`M${380 + i * 140},1080 q40,40 20,90`} stroke="#8a9ab8" strokeWidth={4} fill="none" opacity={.6} />)}
    <rect x={80} y={1350} width={30} height={160} fill="#3a4a54" /><rect x={970} y={1350} width={30} height={160} fill="#3a4a54" /><circle cx={95} cy={1520} r={20} fill="#222" /><circle cx={985} cy={1520} r={20} fill="#222" />
    {/* медкарта на спинке */}
    <g transform="translate(1000,1250) rotate(4)"><rect x={-60} y={0} width={110} height={140} fill="#f0f0e8" /><rect x={-60} y={0} width={110} height={20} fill="#8a6a4a" /><text x={-50} y={46} fontSize={16} fontFamily="Inter" fontWeight={700} fill="#333">БОБИК</text>
      {[0, 1, 2, 3].map(i => <rect key={i} x={-50} y={60 + i * 16} width={70 - i * 10} height={5} fill="#888" />)}<text x={-50} y={130} fontSize={13} fontFamily="Inter" fill="#c33">кома</text></g>
    {/* пол и тумбочка: шаурма в фольге, цветы, открытка */}
    <rect x={0} y={1440} width={1080} height={480} fill="#1a2a30" />{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${i * 160 - 200},1920 L${540 + (i - 3.5) * 60},1440`} stroke="#0a1418" strokeWidth={3} />)}
    <path d="M0,1440 L1080,1440" stroke="#2e4a52" strokeWidth={8} />
    <ellipse cx={540} cy={1700} rx={500} ry={80} fill="#9ab8ff" opacity={.06} filter="url(#dBlur)" />
    <g transform="translate(840,1480)"><rect x={-110} y={0} width={220} height={200} rx={8} fill="#c8d0d4" /><rect x={-100} y={60} width={200} height={60} rx={5} fill="#b0b8bc" /><rect x={-20} y={84} width={40} height={8} rx={4} fill="#6a7a84" />
      <rect x={-120} y={-14} width={240} height={18} rx={6} fill="#dfe6ea" />
      <g transform="translate(-50,-20) rotate(-12)"><path d="M-40,0 L40,0 L36,-34 Q0,-44 -36,-34 Z" fill="#d8dce4" /><path d="M-30,-30 L30,-30 L26,-46 L-26,-46 Z" fill="#c89a5a" /><path d="M-24,-46 Q0,-56 24,-46" fill="#7ac060" /><path d="M-36,-20 L36,-26 M-38,-8 L38,-12" stroke="#fff" strokeWidth={3} opacity={.7} /></g>
      <rect x={40} y={-90} width={44} height={76} rx={10} fill="#dfefff" opacity={.6} />{[[-6, -150, '#ff5a7a'], [14, -164, '#ffd84a'], [30, -146, '#ff8ab0']].map(([x, y, c], i) => <g key={i}><path d={`M62,-30 Q${40 + +x},${+y + 50} ${50 + +x},${+y}`} stroke="#3a7a3a" strokeWidth={4} fill="none" /><circle cx={50 + +x} cy={+y} r={14} fill={String(c)} /><circle cx={50 + +x} cy={+y} r={5} fill="#fff6a0" /></g>)}
      <g transform="translate(-10,-36) rotate(8)"><rect x={-20} y={-24} width={50} height={34} fill="#fff" /><path d="M-20,-24 L5,-6 L30,-24" stroke="#ff5a7a" strokeWidth={2} fill="none" /><text x={-14} y={6} fontSize={9} fontFamily="Inter" fill="#c33">Выздоравливай</text></g></g>
    {/* стул с курьерской сумкой */}
    <g transform="translate(150,1560)"><rect x={-70} y={-130} width={14} height={260} fill="#3a4a54" /><rect x={-70} y={0} width={150} height={20} rx={6} fill="#4a5a64" /><rect x={60} y={0} width={14} height={130} fill="#3a4a54" /><rect x={-60} y={20} width={14} height={110} fill="#3a4a54" />
      <rect x={-50} y={-80} width={110} height={84} rx={10} fill="#5a2a9a" /><rect x={-50} y={-80} width={110} height={22} rx={8} fill="#7a4aca" /><text x={-34} y={-24} fontSize={18} fontFamily="Inter" fontWeight={800} fill="#ffd84a">ДОСТ.</text></g>
    <Glow x={560} y={500} r={360} c="#6a7aff" o={.18} id="h2Moon" />
    <rect width={1080} height={1920} fill="url(#h2V)" /><defs><radialGradient id="h2V" cx=".5" cy=".5" r=".72"><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".55" /></radialGradient></defs>
  </g>); };

// ═════ В ШКАФУ: щель света, вешалки с одинаковыми красными свитерами Миты (гэг), коробки, пыль ═════
export const Closet2: React.FC<{ t: number }> = ({ t }) => (<g><DFx />
  <rect width={1080} height={1920} fill="#140c14" />
  {/* задняя стенка из досок */}
  {Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 120} y={0} width={118} height={1920} fill={i % 2 ? '#24161e' : '#2a1a22'} />)}
  {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={i * 120 + 60} cy={200 + (i % 3) * 600} r={4} fill="#000" opacity={.4} />)}
  {/* штанга и свитера */}
  <rect x={0} y={292} width={1080} height={16} rx={8} fill="#8a7a6a" /><rect x={0} y={292} width={1080} height={5} fill="#c8b8a0" opacity={.6} />
  {[90, 230, 370, 710, 850, 990].map((x, i) => { const sw = Math.sin(t * 1.2 + i) * 2; return <g key={i} transform={`translate(${x},300) rotate(${sw})`}>
    <path d="M0,0 L0,-6 q0,-16 14,-16" stroke="#b8a890" strokeWidth={5} fill="none" /><path d="M-62,62 L0,22 L62,62" stroke="#b8a890" strokeWidth={6} fill="none" />
    <path d="M-66,60 Q-90,70 -110,330 L-80,340 L-64,150 L-58,470 L58,470 L64,150 L80,340 L110,330 Q90,70 66,60 L22,48 Q0,70 -22,48 Z" fill={i === 4 ? '#3a4ab8' : '#c8283a'} />
    <path d="M-22,48 Q0,70 22,48 L12,40 Q0,54 -12,40 Z" fill="#fff" opacity={.85} />{[0, 1].map(k => <rect key={k} x={-58} y={440 + k * 14} width={116} height={6} fill="#ffd0d8" opacity={.7} />)}
    <path d="M-40,90 Q-30,300 -44,460 M30,100 Q40,280 28,460" stroke="#000" strokeWidth={6} opacity={.2} fill="none" />
    {i === 4 && <text x={-50} y={250} fontSize={28} fontFamily="Inter" fontWeight={800} fill="#fff" opacity={.5}>?!</text>}</g>; })}
  {/* полка с коробками и бирками */}
  <rect x={0} y={1440} width={1080} height={20} fill="#5a4a3a" />
  {[[40, 200, 150, '#e8d8c0', 'ИГРОК 1'], [270, 180, 130, '#e8c8c8', 'ИГРОК 2'], [480, 160, 160, '#d8e0e8', 'ИГРОК 3'], [700, 200, 120, '#e8d8c0', '???']].map(([x, w, h, c, s], i) => <g key={i}>
    <rect x={+x} y={1440 - +h} width={+w} height={+h} fill={String(c)} opacity={.55} /><rect x={+x} y={1440 - +h} width={+w} height={14} fill="#000" opacity={.15} />
    <rect x={+x + 30} y={1440 - +h / 2 - 16} width={110} height={32} fill="#fff" opacity={.6} /><text x={+x + 38} y={1440 - +h / 2 + 7} fontSize={20} fontFamily="Inter" fontWeight={700} fill="#5a3a3a" opacity={.8}>{String(s)}</text></g>)}
  {/* туфли Миты внизу */}
  <rect x={0} y={1840} width={1080} height={80} fill="#0a060a" />
  {[120, 260, 820].map((x, i) => <g key={i} transform={`translate(${x},1830)`}><path d="M-40,0 Q-40,-30 0,-30 Q40,-30 44,0 Z" fill="#2a1a2a" /><path d="M-10,-28 L-6,-36 L10,-36" stroke="#2a1a2a" strokeWidth={6} fill="none" /></g>)}
  {/* щель двери: луч, пылинки, розовый свет */}
  <rect x={526} y={0} width={28} height={1920} fill="#ffe0ec" /><rect x={516} y={0} width={48} height={1920} fill="#ffc8dc" opacity={.4} filter="url(#dBlur2)" />
  <g style={{ mixBlendMode: 'screen' }}><path d="M554,0 L1080,-60 L1080,1980 L554,1920 Z" fill="#ff9ac0" opacity={.07} /><path d="M526,0 L0,-60 L0,1980 L526,1920 Z" fill="#ff9ac0" opacity={.05} /></g>
  <Glow x={540} y={900} r={340} c="#ffc8dc" o={.32} id="cl2Slit" /><Motes n={30} t={t} c="#ffe0ec" seed={8} area={[440, 0, 200, 1920]} />
  <rect width={1080} height={1920} fill="url(#cl2V)" /><defs><radialGradient id="cl2V" cx=".5" cy=".5" r=".7"><stop offset=".5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".6" /></radialGradient></defs>
</g>);
