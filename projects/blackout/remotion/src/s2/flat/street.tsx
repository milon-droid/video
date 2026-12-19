// «Блэкаут» с.2 в 2D (2026-12-14, «как филлер: из 3D в 2D, детали с реальных фото»): улицы Алматы фронтально, слоями.
// Правила: фасады в ряд (без точки схода), глубина — масштабом и параллаксом слоёв; свет — только фары, телефоны, свечи, мигалки;
// окна и вывески не горят; люди — риг сериала (Person), у каждого своё дело.
// Детали с фото Алматы: побелённые стволы карагачей и тополей, бетонные арыки вдоль тротуаров, горы Алатау на юге со снегом,
// адресные таблички — синий фон, белые буквы, сверху казахский; остеклённые разноцветные балконы старых домов; троллейбусная сеть.
import { Foot } from '../../probe';
import React from 'react';
import { Person, Who, LOOKS } from '../../s1/rig';
import { walkRig, walkArms, hash, clamp, lerp } from '../kit';
import { motion, MotionName } from '../../char/motion';

export const W = 1080, H = 1920;
const r = (i: number) => hash(i);

// ── камера 2D: x — сдвиг (px на ближнем слое), z — наезд, y — подъём; слой p (0 — небо, 1 — ближний тротуар, >1 — передний план)
export type Cam2 = { x?: number; y?: number; z?: number; rot?: number };
export const Layer: React.FC<{ cam: Cam2; p: number; children: React.ReactNode; blur?: number; o?: number }> = ({ cam, p, children, blur, o }) => {
  const z = 1 + ((cam.z ?? 1) - 1) * p; const x = -(cam.x ?? 0) * p, y = -(cam.y ?? 0) * p;
  return <g opacity={o} transform={`translate(${540 + x},${960 + y}) scale(${z}) rotate(${(cam.rot ?? 0) * p}) translate(-540,-960)`} style={blur ? { filter: `blur(${blur}px)` } : undefined}>{children}</g>; };

export const FDefs: React.FC = () => <defs>
  <linearGradient id="fSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#070b1c" /><stop offset=".5" stopColor="#142044" /><stop offset=".85" stopColor="#2a3358" /><stop offset="1" stopColor="#3c3a58" /></linearGradient>
  <linearGradient id="fSnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dfe6f4" /><stop offset="1" stopColor="#8e9ab8" /></linearGradient>
  <linearGradient id="fAsph" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b1d26" /><stop offset="1" stopColor="#2b2c36" /></linearGradient>
  <linearGradient id="fPave" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3842" /><stop offset="1" stopColor="#4c4650" /></linearGradient>
  <radialGradient id="fWarm"><stop offset="0" stopColor="#ffd890" stopOpacity=".9" /><stop offset=".35" stopColor="#ffb860" stopOpacity=".35" /><stop offset="1" stopColor="#ff9a40" stopOpacity="0" /></radialGradient>
  <radialGradient id="fCold"><stop offset="0" stopColor="#e8f2ff" stopOpacity=".9" /><stop offset=".35" stopColor="#bcd4ff" stopOpacity=".3" /><stop offset="1" stopColor="#8ab0ff" stopOpacity="0" /></radialGradient>
  <radialGradient id="fRed"><stop offset="0" stopColor="#ff5a4a" stopOpacity=".9" /><stop offset="1" stopColor="#ff2a1a" stopOpacity="0" /></radialGradient>
  <radialGradient id="fBlue"><stop offset="0" stopColor="#5a8aff" stopOpacity=".95" /><stop offset="1" stopColor="#2a5aff" stopOpacity="0" /></radialGradient>
  <linearGradient id="fBeamR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff6dc" stopOpacity=".55" /><stop offset="1" stopColor="#fff0c8" stopOpacity="0" /></linearGradient>
  <linearGradient id="fBeamL" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#fff6dc" stopOpacity=".55" /><stop offset="1" stopColor="#fff0c8" stopOpacity="0" /></linearGradient>
  <linearGradient id="fBeamD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f8ff" stopOpacity=".55" /><stop offset="1" stopColor="#dfeaff" stopOpacity=".05" /></linearGradient>
  <linearGradient id="fTorch" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#f4f8ff" stopOpacity=".5" /><stop offset="1" stopColor="#dfeaff" stopOpacity="0" /></linearGradient>
  <linearGradient id="fGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3a4a6a" stopOpacity=".55" /><stop offset=".5" stopColor="#1a2238" stopOpacity=".35" /><stop offset="1" stopColor="#6a7a9a" stopOpacity=".5" /></linearGradient>
  <filter id="fNoise" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="5" /><feColorMatrix values="0 0 0 0 .08  0 0 0 0 .06  0 0 0 0 .05  0 0 0 .5 -.15" /></filter>
  <pattern id="fBrick" width="44" height="18" patternUnits="userSpaceOnUse"><path d="M0,.5H44M0,9.5H44M.5,0V9M22.5,9V18" stroke="#000" strokeWidth="1.4" opacity=".28" /></pattern>
  <pattern id="fPanel" width="120" height="62" patternUnits="userSpaceOnUse"><path d="M0,.5H120M.5,0V62" stroke="#000" strokeWidth="1.6" opacity=".22" /></pattern>
  <pattern id="fTile" width="60" height="30" patternUnits="userSpaceOnUse"><path d="M0,.5H60M.5,0V15M30.5,15V30M0,15.5H60" stroke="#15131a" strokeWidth="1.5" opacity=".5" /></pattern>
</defs>;

// ── небо, луна за облаком, горы Заилийского Алатау (на юге, снег под луной) ──
export const Sky: React.FC<{ t: number; h?: number }> = ({ t, h = 1100 }) => <g>
  <rect x={-400} y={-400} width={1880} height={h + 400} fill="url(#fSky)" />
  {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={-300 + r(i) * 1700} cy={-300 + r(i + 50) * 800} r={.8 + r(i + 9) * 1.6} fill="#e8eeff" opacity={.25 + .35 * Math.abs(Math.sin(t * .8 + i))} />)}
  <circle cx={830} cy={190} r={150} fill="url(#fCold)" opacity={.35} /><circle cx={830} cy={190} r={34} fill="#e8ecf4" opacity={.85} />
  {[0, 1, 2].map(i => <ellipse key={i} cx={(i * 520 + t * 14) % 1700 - 300} cy={150 + i * 90} rx={300} ry={46} fill="#1e2848" opacity={.75} />)}
</g>;
// пики: [x, y] вершины; снег — шапка до 40 % склона, тень на восточной стороне
const PEAKS: [number, number, number][] = [[-250, 40, 120], [40, -60, 150], [300, -110, 170], [560, -150, 190], [820, -90, 160], [1120, -70, 170], [1330, 10, 140]];
export const Alatau: React.FC<{ y: number; s?: number }> = ({ y, s = 1 }) => <g transform={`translate(540,${y}) scale(${s}) translate(-540,0)`}>
  <path d={'M-500,140 ' + PEAKS.map(([x, py, w]) => `L${x - w},${py + w * .9} L${x},${py} L${x + w},${py + w * .9}`).join(' ') + ' L1600,140 L1600,300 L-500,300Z'} fill="#27304f" />
  {PEAKS.map(([x, py, w], i) => <g key={i}><path d={`M${x},${py} L${x + w},${py + w * .9} L${x + w * .1},${py + w * .9}Z`} fill="#1c2440" opacity={.8} />
    <path d={`M${x - w * .38},${py + w * .34} L${x},${py} L${x + w * .4},${py + w * .36} L${x + w * .22},${py + w * .3} L${x + w * .08},${py + w * .42} L${x - w * .1},${py + w * .3} L${x - w * .24},${py + w * .4}Z`} fill="url(#fSnow)" opacity={.82} />
    <path d={`M${x},${py} L${x + w * .4},${py + w * .36} L${x + w * .22},${py + w * .3} L${x + w * .08},${py + w * .42} L${x + w * .02},${py + w * .1}Z`} fill="#6a7698" opacity={.6} /></g>)}
  <path d="M-500,190 L-180,130 L0,160 L220,100 L420,150 L640,90 L860,140 L1080,110 L1600,150 L1600,300 L-500,300Z" fill="#1a2240" />
  <path d="M-500,240 Q0,200 540,230 T1600,220 L1600,300 L-500,300Z" fill="#141a32" />
</g>;

// ── дома ──
// табличка как в «Попал»: рамка, круглый знак, 2 строки (НЕ горит)
export const Plaque: React.FC<{ x: number; y: number; w: number; h: number; l1: string; l2?: string; bg?: string; c?: string; lit?: number }> = ({ x, y, w, h, l1, l2, bg = '#2a3a5a', c = '#e8eef8', lit = 0 }) => <g>
  <rect x={x} y={y} width={w} height={h} rx={4} fill={bg} stroke="#0e1018" strokeWidth={3} /><rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} rx={3} fill="none" stroke={c} strokeOpacity={.25} strokeWidth={1.5} />
  <circle cx={x + h * .55} cy={y + h / 2} r={h * .32} fill={c} opacity={.75} /><circle cx={x + h * .55} cy={y + h / 2} r={h * .18} fill={bg} />
  <text x={x + h * 1.05} y={y + (l2 ? h * .48 : h * .64)} fontFamily="Mont" fontWeight={800} fontSize={h * (l2 ? .34 : .44)} fill={c} opacity={.82} textLength={Math.min(w - h * 1.25, l1.length * h * .26)} lengthAdjust="spacingAndGlyphs">{l1}</text>
  {l2 && <text x={x + h * 1.05} y={y + h * .8} fontFamily="Int" fontWeight={600} fontSize={h * .2} fill={c} opacity={.6}>{l2}</text>}
  <rect x={x} y={y} width={w} height={h} fill="#000" opacity={.35 - lit * .3} />
</g>;
const BALC = ['#c8d2c0', '#e8dcc0', '#9ab0c0', '#d8c8a8', '#b8b8b0', '#a8c0a0', '#e0e0d8', '#c0a890'];
// жилой дом фронтально: панель/кирпич, балконы застеклены кто во что горазд, окна тёмные, кое-где свеча или телефон
export const Block: React.FC<{ x: number; base: number; w: number; fl: number; col: string; seed: number; t: number; s?: number; brick?: boolean; shops?: { l1: string; l2?: string; bg?: string }[]; fh?: number; lit?: number }> =
  ({ x, base, w, fl, col, seed, t, s = 1, brick, shops = [], fh = 62, lit = .07 }) => {
  const fhs = fh * s, hgt = fl * fhs + 18 * s, top = base - hgt; const n = Math.max(2, Math.round(w / (64 * s))); const cw = w / n;
  return <g><Foot n="block" x={x + w / 2} y={base} />
    <rect x={x} y={top} width={w} height={hgt} fill={col} />
    <rect x={x} y={top} width={w} height={hgt} fill={brick ? 'url(#fBrick)' : 'url(#fPanel)'} />
    <rect x={x} y={top} width={w} height={hgt} filter="url(#fNoise)" opacity={.6} />
    <rect x={x - 6 * s} y={top - 10 * s} width={w + 12 * s} height={12 * s} fill="#1c1c24" />
    {r(seed) > .4 && <path d={`M${x + w * .3},${top - 10 * s} v${-40 * s} M${x + w * .3 - 18 * s},${top - 40 * s} h${36 * s} M${x + w * .7},${top - 10 * s} v${-28 * s} h${22 * s}`} stroke="#14161e" strokeWidth={3 * s} />}
    {Array.from({ length: fl }, (_, f) => Array.from({ length: n }, (_, c) => { const i = seed * 97 + f * 13 + c; const wx = x + c * cw + cw * .18, wy = top + 18 * s + f * fhs + fhs * .2, ww = cw * .64, wh = fhs * .56;
      if (f === fl - 1 && shops.length) return null; const balc = (c % 3 === 1) && f < fl - 1 && r(i + 3) > .25; const cand = r(i + 7) < lit; const ph = !cand && r(i + 11) < lit * .5;
      return <g key={f + '-' + c}>
        <rect x={wx} y={wy} width={ww} height={wh} fill="#0b0e18" /><rect x={wx} y={wy} width={ww} height={wh} fill="url(#fGlass)" opacity={.55} />
        <path d={`M${wx + ww / 2},${wy}V${wy + wh}M${wx},${wy + wh * .32}H${wx + ww}`} stroke={col} strokeWidth={2.4 * s} opacity={.8} />
        <rect x={wx - 3 * s} y={wy + wh} width={ww + 6 * s} height={4 * s} fill="#d8d0c0" opacity={.35} />
        {cand && <g><circle cx={wx + ww * (.3 + r(i) * .4)} cy={wy + wh * .7} r={12 * s} fill="url(#fWarm)" opacity={.6 + .3 * Math.sin(t * 9 + i)} /><circle cx={wx + ww * (.3 + r(i) * .4)} cy={wy + wh * .7} r={2.4 * s} fill="#fff0c0" /></g>}
        {ph && <rect x={wx + ww * .3} y={wy + wh * .4} width={ww * .3} height={wh * .5} fill="#cfe0ff" opacity={.18 + .1 * Math.sin(t * 3 + i)} />}
        {balc && <g><rect x={wx - cw * .1} y={wy + wh * .1} width={ww + cw * .2} height={fhs * .72} fill={BALC[(i >> 1) % BALC.length]} opacity={.92} />
          {Array.from({ length: 4 }, (_, k) => <rect key={k} x={wx - cw * .08 + k * (ww + cw * .16) / 4 + 2} y={wy + wh * .14} width={(ww + cw * .16) / 4 - 4} height={fhs * .36} fill="#0e1220" opacity={.85} />)}
          <rect x={wx - cw * .1} y={wy + wh * .1 + fhs * .4} width={ww + cw * .2} height={fhs * .32} fill="#000" opacity={.18} /></g>}
      </g>; }))}
    {shops.map((sh, k) => { const sw = w / shops.length, sx = x + k * sw, sy = base - fhs; return <g key={k}>
      <rect x={sx + 6} y={sy + fhs * .32} width={sw - 12} height={fhs * .68} fill="#0a0c14" /><rect x={sx + 6} y={sy + fhs * .32} width={sw - 12} height={fhs * .68} fill="url(#fGlass)" opacity={.7} />
      <Plaque x={sx + 10} y={sy + 2} w={sw - 20} h={fhs * .28} l1={sh.l1} l2={sh.l2} bg={sh.bg} /></g>; })}
    <rect x={x} y={top} width={w} height={hgt} fill="#0a1024" opacity={.35} />
    <rect x={x} y={base - 6 * s} width={w} height={6 * s} fill="#000" opacity={.4} />
  </g>; };

// Дворец спорта им. Балуана Шолака (Абая — Байтурсынова, с фото после реконструкции 2011): широкий низкий объём, по центру —
// лоджия со сплошным витражом, по бокам глухие стены в светлом граните, расширенный первый этаж с козырьком, буквы названия на крыше (не горят)
export const Palace: React.FC<{ x: number; base: number; s?: number; t: number }> = ({ x, base, s = 1, t }) => { const w = 900 * s, h = 300 * s, top = base - h;
  return <g><Foot n="palace" x={x + w / 2} y={base} />
    <rect x={x} y={top} width={w} height={h} fill="#8a8a92" /><rect x={x} y={top} width={w} height={h} filter="url(#fNoise)" opacity={.7} />
    {Array.from({ length: 18 }, (_, i) => <line key={i} x1={x} x2={x + w} y1={top + i * h / 18} y2={top + i * h / 18} stroke="#000" strokeOpacity={.12} />)}
    <rect x={x + w * .28} y={top + 30 * s} width={w * .44} height={h - 110 * s} fill="#0c1424" />
    {Array.from({ length: 16 }, (_, i) => <rect key={i} x={x + w * .28 + i * w * .44 / 16} y={top + 30 * s} width={3 * s} height={h - 110 * s} fill="#6a7486" />)}
    {Array.from({ length: 5 }, (_, i) => <rect key={i} x={x + w * .28} y={top + 30 * s + i * (h - 110 * s) / 5} width={w * .44} height={3 * s} fill="#6a7486" />)}
    <rect x={x + w * .28} y={top + 30 * s} width={w * .44} height={h - 110 * s} fill="url(#fGlass)" opacity={.6} />
    <rect x={x - 30 * s} y={base - 80 * s} width={w + 60 * s} height={14 * s} fill="#4a8a8c" /><rect x={x - 30 * s} y={base - 66 * s} width={w + 60 * s} height={8 * s} fill="#000" opacity={.4} />
    <rect x={x - 10 * s} y={base - 58 * s} width={w + 20 * s} height={58 * s} fill="#0c0e16" />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={x + i * w / 12 + 6 * s} y={base - 54 * s} width={w / 12 - 12 * s} height={50 * s} fill="url(#fGlass)" opacity={.6} />)}
    <text x={x + w / 2} y={top - 14 * s} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={46 * s} fill="#9aa4b8" opacity={.55} letterSpacing={6 * s}>БАЛУАН ШОЛАҚ</text>
    <rect x={x + w * .76} y={top + 40 * s} width={w * .18} height={110 * s} fill="#05070c" stroke="#2a2e3a" strokeWidth={4 * s} />
    <rect x={x} y={top} width={w} height={h} fill="#0a1024" opacity={.4} />
  </g>; };

// ── деревья: карагач/тополь с побелённым стволом (ноябрь — почти голые, жёлтые остатки) ──
export const Tree: React.FC<{ x: number; base: number; s?: number; t: number; seed?: number; poplar?: boolean; leaves?: number }> = ({ x, base, s = 1, t, seed = 0, poplar, leaves = .35 }) => {
  const sw = Math.sin(t * 1.1 + seed) * 4 * s; const hh = (poplar ? 520 : 380) * s;
  return <g><Foot n="tree" x={x} y={base} />
    <path d={`M${x - 10 * s},${base} L${x - 6 * s},${base - hh * .45} L${x + 6 * s},${base - hh * .45} L${x + 10 * s},${base}Z`} fill="#2a1e18" />
    <path d={`M${x - 10.5 * s},${base} L${x - 9 * s},${base - 70 * s} L${x + 9 * s},${base - 70 * s} L${x + 10.5 * s},${base}Z`} fill="#d8d6cc" opacity={.85} />
    {Array.from({ length: poplar ? 16 : 12 }, (_, k) => { const a = poplar ? -1.57 + (r(k + seed) - .5) * .7 : -2.7 + k * .2; const L = (poplar ? 200 + r(k + seed * 3) * 260 : 120 + r(k + seed) * 120) * s; const y0 = base - hh * (poplar ? .3 + r(k) * .4 : .45);
      return <path key={k} d={`M${x},${y0} q${Math.cos(a) * L * .4},${Math.sin(a) * L * .6} ${Math.cos(a) * L + sw},${Math.sin(a) * L}`} stroke="#241a16" strokeWidth={(poplar ? 4 : 5) * s} fill="none" strokeLinecap="round" />; })}
    {Array.from({ length: Math.round(30 * leaves) }, (_, k) => { const a = r(k * 5 + seed) * 6.28, rr = r(k * 7 + seed) * (poplar ? 90 : 140) * s;
      return <circle key={k} cx={x + Math.cos(a) * rr * (poplar ? .6 : 1.1) + sw} cy={base - hh * (poplar ? .7 : .78) + Math.sin(a) * rr * (poplar ? 2 : .6)} r={(5 + r(k) * 7) * s} fill={['#8a6a2a', '#a8822e', '#6a5424'][k % 3]} opacity={.8} />; })}
  </g>; };

// ── тротуар, арык, бордюр, дорога ──
export const Pave: React.FC<{ y0: number; y1: number }> = ({ y0, y1 }) => { const H2 = Math.min(y1, y0 + 1300) - y0; const rows = 16;
  return <g>
  <rect x={-500} y={y0} width={2080} height={y1 - y0} fill="url(#fPave)" /><rect x={-500} y={y0} width={2080} height={y1 - y0} filter="url(#fNoise)" opacity={.5} />
  {/* плитка в ракурсе: ряды ближе — выше, швы гуще вдали */}
  {Array.from({ length: rows }, (_, i) => { const u = i / rows, y = y0 + Math.pow(u, 1.7) * H2, hh = Math.pow((i + 1) / rows, 1.7) * H2 - Math.pow(u, 1.7) * H2; const step = 34 + u * 150;
    return <g key={i}><line x1={-500} x2={1580} y1={y} y2={y} stroke="#15131a" strokeWidth={1 + u * 2} opacity={.55} />
      {Array.from({ length: Math.ceil(2080 / step) + 1 }, (_, k) => { const x = -500 + k * step + (i % 2) * step / 2; return <line key={k} x1={x} y1={y} x2={x + (x - 540) * hh / 2600} y2={y + hh} stroke="#15131a" strokeWidth={1 + u * 1.5} opacity={.45} />; })}</g>; })}
  <rect x={-500} y={y0} width={2080} height={140} fill="#0a0c18" opacity={.35} />
  {Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${-400 + r(i) * 1900},${y0 + r(i + 3) * (y1 - y0)} l${8 + r(i + 4) * 10},${-4} l${6},${6}z`} fill={['#8a6a2a', '#a8822e', '#5a4a24'][i % 3]} opacity={.7} />)}
</g>; };
// дымка: дальний план тонет в ночном воздухе (атмосферная перспектива), гуще у земли
export const Haze: React.FC<{ y0: number; y1: number; o?: number }> = ({ y0, y1, o = .5 }) => <g><defs><linearGradient id={`hz${y0}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a3460" stopOpacity="0" /><stop offset=".7" stopColor="#2e3862" stopOpacity={o * .7} /><stop offset="1" stopColor="#343c64" stopOpacity={o} /></linearGradient></defs>
  <rect x={-600} y={y0} width={2280} height={y1 - y0} fill={`url(#hz${y0})`} /></g>;
// передний план: размытый ствол/столб/ветка у края кадра — даёт глубину (ближе камеры)
export const FgTrunk: React.FC<{ x: number; w?: number; blur?: number; kind?: 'tree' | 'post' | 'branch' }> = ({ x, w = 120, blur = 10, kind = 'tree' }) => <g style={{ filter: `blur(${blur}px)` }}>
  {kind === 'tree' && <g><path d={`M${x - w / 2},2000 L${x - w * .42},-100 L${x + w * .42},-100 L${x + w / 2},2000Z`} fill="#140e0c" /><path d={`M${x - w / 2},2000 L${x - w * .48},1500 L${x + w * .48},1500 L${x + w / 2},2000Z`} fill="#bcbab0" opacity={.55} /></g>}
  {kind === 'post' && <rect x={x - w / 4} y={-100} width={w / 2} height={2200} fill="#1a1c22" />}
  {kind === 'branch' && <path d={`M${x},-40 q${-200},${160} ${-420},${220} M${x - 160},${80} q-40,90 -160,150 M${x - 60},${30} q30,120 -20,240`} stroke="#0e0a08" strokeWidth={w / 4} fill="none" strokeLinecap="round" />}
</g>;

export const Aryk: React.FC<{ y: number; h?: number }> = ({ y, h = 34 }) => <g>
  <rect x={-500} y={y} width={2080} height={h} fill="#14141a" /><rect x={-500} y={y} width={2080} height={5} fill="#7a7680" /><rect x={-500} y={y + h - 5} width={2080} height={5} fill="#5a5660" />
  {Array.from({ length: 30 }, (_, i) => <ellipse key={i} cx={-480 + r(i + 40) * 2040} cy={y + h * .65} rx={6 + r(i) * 6} ry={3} fill={['#8a6a2a', '#6a5424'][i % 2]} opacity={.75} />)}
  {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-460 + i * 240} y={y - 2} width={44} height={h + 4} fill="#6a6670" />)}
</g>;
export const Curb: React.FC<{ y: number }> = ({ y }) => <g><rect x={-500} y={y} width={2080} height={14} fill="#8a8690" /><rect x={-500} y={y + 14} width={2080} height={6} fill="#000" opacity={.5} /></g>;
export const laneY = (u: number) => Math.pow(u, 1.35);
export const Road: React.FC<{ y0: number; y1: number; lanes?: number; zebra?: [number, number]; median?: boolean }> = ({ y0, y1, lanes = 3, zebra, median }) => { const h = y1 - y0;
  return <g>
    <rect x={-500} y={y0} width={2080} height={h} fill="url(#fAsph)" /><rect x={-500} y={y0} width={2080} height={h} filter="url(#fNoise)" opacity={.9} />
    {Array.from({ length: lanes * 2 - 1 }, (_, i) => { const y = y0 + laneY((i + 1) / (lanes * 2)) * h; const mid = i === lanes - 1;
      return mid ? (median ? <g key={i}><rect x={-500} y={y - 10} width={2080} height={20} fill="#6a6670" /><rect x={-500} y={y - 10} width={2080} height={4} fill="#9a96a0" /></g> : <g key={i}><rect x={-500} y={y - 4} width={2080} height={3} fill="#d8d4c8" opacity={.55} /><rect x={-500} y={y + 2} width={2080} height={3} fill="#d8d4c8" opacity={.55} /></g>)
        : <g key={i}>{Array.from({ length: 16 }, (_, k) => <rect key={k} x={-480 + k * 140} y={y - 2} width={70} height={4} fill="#d8d4c8" opacity={.4} />)}</g>; })}
    {zebra && Array.from({ length: 9 }, (_, k) => { const ya = y0 + laneY(k / 9) * h, yb = y0 + laneY((k + .55) / 9) * h; const g = (yy: number) => (yy - y0) / h * 40; return <path key={k} d={`M${zebra[0] - g(ya)},${ya} L${zebra[1] + g(ya)},${ya} L${zebra[1] + g(yb)},${yb} L${zebra[0] - g(yb)},${yb}Z`} fill="#e8e4d8" opacity={.55} />; })}
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${r(i + 70) * 1080},${y0 + r(i + 71) * h} l${30 + r(i) * 50},${8} l${20},${-6}`} stroke="#0c0c10" strokeWidth={2} fill="none" opacity={.6} />)}
  </g>; };

// ── столбы: фонарь (мёртвый), светофор (мёртвый — линзы чёрные), остановка ──
export const Lamp: React.FC<{ x: number; base: number; s?: number }> = ({ x, base, s = 1 }) => <g><Foot n="lamp" x={x} y={base} />
  <rect x={x - 5 * s} y={base - 520 * s} width={10 * s} height={520 * s} fill="#2a2c34" /><rect x={x - 9 * s} y={base - 60 * s} width={18 * s} height={60 * s} fill="#22242c" />
  <path d={`M${x},${base - 500 * s} q${60 * s},${-30 * s} ${130 * s},${-10 * s} M${x},${base - 500 * s} q${-60 * s},${-30 * s} ${-130 * s},${-10 * s}`} stroke="#2a2c34" strokeWidth={7 * s} fill="none" />
  {[-1, 1].map(k => <path key={k} d={`M${x + k * 112 * s},${base - 512 * s} h${k * 40 * s} l${-k * 6 * s},${12 * s} h${-k * 28 * s}z`} fill="#3a3c46" />)}
</g>;
export const TLight: React.FC<{ x: number; base: number; s?: number; hang?: number }> = ({ x, base, s = 1, hang = 0 }) => <g><Foot n="tlight" x={x} y={base} />
  <rect x={x - 6 * s} y={base - 420 * s} width={12 * s} height={420 * s} fill="#3a3c44" />
  {hang > 0 && <rect x={x} y={base - 420 * s} width={hang * s} height={10 * s} fill="#3a3c44" />}
  <g transform={`translate(${x + hang * s},${base - 410 * s})`}><rect x={-26 * s} y={0} width={52 * s} height={150 * s} rx={8 * s} fill="#1a1c22" stroke="#0a0a0e" strokeWidth={3 * s} />
    {[0, 1, 2].map(k => <g key={k}><circle cx={0} cy={(26 + k * 48) * s} r={17 * s} fill="#08090c" /><path d={`M${-20 * s},${(8 + k * 48) * s} h${40 * s} l${-6 * s},${10 * s} h${-28 * s}z`} fill="#2a2c34" /></g>)}</g>
  <rect x={x - 22 * s} y={base - 200 * s} width={44 * s} height={56 * s} rx={5 * s} fill="#1a1c22" /><circle cx={x} cy={base - 172 * s} r={14 * s} fill="#08090c" />
</g>;
// остановка: стеклянный павильон, лавка, схема маршрутов; broke 0…1 — стекло лопается и сыплется
export const Stop: React.FC<{ x: number; base: number; s?: number; broke?: number; t: number }> = ({ x, base, s = 1, broke = 0, t }) => { const w = 420 * s, h = 300 * s;
  return <g><Foot n="stop" x={x + w / 2} y={base} />
    <rect x={x} y={base - h - 16 * s} width={w + 20 * s} height={16 * s} fill="#2a2e3a" /><rect x={x + 6 * s} y={base - h} width={8 * s} height={h} fill="#3a3e4a" /><rect x={x + w + 6 * s} y={base - h} width={8 * s} height={h} fill="#3a3e4a" />
    {broke < .3 ? <rect x={x + 14 * s} y={base - h} width={w - 8 * s} height={h - 20 * s} fill="url(#fGlass)" opacity={.55} />
      : <g>{Array.from({ length: 18 }, (_, i) => { const fx = x + 14 * s + r(i) * w, fy = base - h + r(i + 5) * h * .8 + Math.pow(Math.max(0, broke - .3), 2) * 900 * r(i + 2); return <path key={i} d={`M${fx},${fy} l${12 * s},${-18 * s} l${10 * s},${20 * s}z`} fill="#9ab0d0" opacity={.5 * (1 - broke * .6)} />; })}
        <path d={`M${x + 14 * s},${base - h} l${w * .3},${h * .4} l${w * .2},${-h * .3} l${w * .3},${h * .5}`} stroke="#c8d8f0" strokeWidth={2 * s} fill="none" opacity={.5} /></g>}
    <rect x={x + w * .62} y={base - h + 30 * s} width={w * .3} height={h * .55} fill="#d8dce4" opacity={.5} /><rect x={x + w * .64} y={base - h + 40 * s} width={w * .26} height={10 * s} fill="#2a5aa8" opacity={.7} />
    {Array.from({ length: 6 }, (_, k) => <rect key={k} x={x + w * .65} y={base - h + (60 + k * 18) * s} width={w * (.1 + r(k) * .12)} height={5 * s} fill="#3a3e4a" opacity={.6} />)}
    <rect x={x + 30 * s} y={base - 110 * s} width={w * .5} height={12 * s} fill="#6a5a4a" /><rect x={x + 40 * s} y={base - 98 * s} width={8 * s} height={98 * s} fill="#3a3e4a" /><rect x={x + w * .5 + 10 * s} y={base - 98 * s} width={8 * s} height={98 * s} fill="#3a3e4a" />
    <rect x={x + w + 30 * s} y={base - 380 * s} width={8 * s} height={380 * s} fill="#3a3e4a" /><rect x={x + w + 10 * s} y={base - 380 * s} width={60 * s} height={60 * s} rx={30 * s} fill="#1a6ab8" stroke="#e8eef8" strokeWidth={4 * s} />
    <text x={x + w + 40 * s} y={base - 340 * s} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={34 * s} fill="#fff">A</text>
  </g>; };
// адресная табличка Алматы: синий фон, белые буквы; сверху на казахском, снизу на русском (как по дизайн-коду города)
export const AddrSign: React.FC<{ x: number; y: number; s?: number; kz: string; ru: string; no?: string }> = ({ x, y, s = 1, kz, ru, no }) => { const w = Math.max(kz.length, ru.length) * 17 * s + 60 * s;
  return <g><rect x={x} y={y} width={w + (no ? 90 * s : 0)} height={92 * s} rx={8 * s} fill="#1b4f9c" stroke="#e8eef8" strokeWidth={4 * s} />
    <text x={x + 24 * s} y={y + 40 * s} fontFamily="Mont" fontWeight={800} fontSize={30 * s} fill="#fff">{kz}</text>
    <text x={x + 24 * s} y={y + 74 * s} fontFamily="Int" fontWeight={600} fontSize={24 * s} fill="#dfe8f8">{ru}</text>
    {no && <><rect x={x + w} y={y + 10 * s} width={4 * s} height={72 * s} fill="#e8eef8" opacity={.7} /><text x={x + w + 46 * s} y={y + 64 * s} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={46 * s} fill="#fff">{no}</text></>}
    <rect x={x} y={y} width={w + (no ? 90 * s : 0)} height={92 * s} rx={8 * s} fill="#000" opacity={.25} /></g>; };

// ── машины в профиль: седан, такси, внедорожник, полиция; фары — конусом вперёд, стопы — красным ──
const CARC = { sedan: '#d8d8dc', grey: '#7a7e88', black: '#1e2028', red: '#8a2a2a', blue: '#2a3e6a', white: '#e8e8ec' };
export const Car: React.FC<{ x: number; y: number; s?: number; dir?: 1 | -1; col?: string; kind?: 'sedan' | 'taxi' | 'suv' | 'police'; lights?: number; brake?: number; t: number; driver?: Who; beam?: number; talk?: boolean; dlook?: [number, number] }> =
  ({ x, y, s = 1, dir = 1, col = CARC.sedan, kind = 'sedan', lights = 1, brake = 0, t, driver, beam = 1, talk, dlook }) => { const suv = kind === 'suv'; const hb = suv ? 20 : 0;
  const body = suv ? 'M-230,-40 L-230,-110 L-150,-120 L-100,-190 L120,-190 L170,-120 L230,-105 L232,-40Z' : 'M-240,-40 L-238,-95 L-160,-108 L-100,-165 L80,-168 L150,-112 L236,-98 L240,-40Z';
  return <g transform={`translate(${x},${y}) scale(${s * dir},${s})`}><Foot n="car" x={0} y={0} />
    {lights > 0 && beam > 0 && <path d="M232,-80 L1100,-220 L1100,90 L232,-50Z" fill="url(#fBeamR)" opacity={lights * beam * .9} />}
    <ellipse cx={0} cy={6} rx={250} ry={16} fill="#000" opacity={.55} />
    <path d={body} fill={col} /><path d={body} fill="url(#fNoise)" opacity={.25} />
    <path d={suv ? 'M-140,-125 L-92,-180 L0,-180 L0,-125Z M12,-125 L12,-180 L112,-180 L158,-125Z' : 'M-150,-110 L-96,-158 L-6,-158 L-6,-110Z M6,-110 L6,-158 L74,-160 L136,-112Z'} fill="#0c1220" />
    {driver && <g transform="translate(60,-124) scale(.115)"><path d="M-150,212 Q-150,150 0,140 Q150,150 150,212Z" fill="#2a2c34" /><Person who={driver} x={0} y={-140} s={1} t={t} expr="annoyed" talk={talk} look={dlook} L={{ dark: .6 }} noBody /></g>}
    <path d={suv ? 'M-140,-125 L-92,-180 L-60,-180 L-110,-125Z' : 'M-150,-110 L-96,-158 L-70,-158 L-122,-110Z'} fill="#fff" opacity={.08} />
    <path d="M-236,-70 H236" stroke="#000" strokeOpacity={.3} strokeWidth={3} /><path d="M-20,-100 v56 M-150,-100 v56" stroke="#000" strokeOpacity={.25} strokeWidth={2.5} />
    {kind === 'taxi' && <g><rect x={-40} y={-196 - hb} width={80} height={26} rx={5} fill="#f0c020" /><path d="M-36,-192 h12v9h-12z M-12,-192 h12v9h-12z M12,-192 h12v9h-12z M-24,-183 h12v9h-12z M0,-183 h12v9h-12z M24,-183 h12v9h-12z" fill="#1a1a1a" />
      <rect x={-130} y={-80} width={160} height={14} fill="#f0c020" /></g>}
    {kind === 'police' && <g><rect x={-60} y={-180 - hb} width={120} height={16} rx={4} fill="#1a1a24" /><rect x={-56} y={-178 - hb} width={52} height={12} fill={Math.sin(t * 18) > 0 ? '#ff3a2a' : '#5a1a1a'} /><rect x={4} y={-178 - hb} width={52} height={12} fill={Math.sin(t * 18) > 0 ? '#2a3a8a' : '#3a7aff'} />
      <rect x={-236} y={-82} width={472} height={18} fill="#1b4f9c" /><text x={0} y={-68} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={15} fill="#fff">ПОЛИЦИЯ</text></g>}
    {[-150, 150].map(wx => <g key={wx}><circle cx={wx} cy={-30} r={42} fill="#0a0a0e" /><circle cx={wx} cy={-30} r={22} fill="#5a5e68" /><circle cx={wx} cy={-30} r={8} fill="#2a2c34" /></g>)}
    <rect x={226} y={-92} width={16} height={18} rx={4} fill={lights > 0 ? '#fff6dc' : '#5a5a60'} />{lights > 0 && <circle cx={236} cy={-83} r={46} fill="url(#fWarm)" opacity={lights} />}
    <rect x={-244} y={-94} width={14} height={20} rx={3} fill={brake > 0 ? '#ff2a1a' : '#6a1a1a'} />{(brake > 0 || lights > 0) && <circle cx={-238} cy={-84} r={40 + brake * 30} fill="url(#fRed)" opacity={.35 + brake * .6} />}
  </g>; };

// троллейбус в профиль: штанги (up 0 — упали, искрят), окна, гармошка дверей
export const Trolleybus: React.FC<{ x: number; y: number; s?: number; t: number; down?: number }> = ({ x, y, s = 1, t, down = 1 }) => { const sp = down > .5 && Math.sin(t * 37) > .3;
  return <g transform={`translate(${x},${y}) scale(${s})`}><Foot n="trolley" x={0} y={0} />
    <ellipse cx={0} cy={6} rx={560} ry={18} fill="#000" opacity={.55} />
    <path d="M-560,-40 L-560,-330 Q-560,-360 -530,-360 L530,-360 Q570,-360 570,-320 L575,-40Z" fill="#e4e6e8" /><rect x={-560} y={-150} width={1135} height={40} fill="#1a7a6a" />
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-520 + i * 125} y={-320} width={110} height={150} rx={6} fill="#0c1220" />)}
    {[-380, 140].map((dx, i) => <g key={i}><rect x={dx} y={-318} width={90} height={270} fill="#0c1220" stroke="#9aa0a8" strokeWidth={4} /><line x1={dx + 45} y1={-318} x2={dx + 45} y2={-48} stroke="#9aa0a8" strokeWidth={3} /></g>)}
    <text x={400} y={-200} fontFamily="Mont" fontWeight={900} fontSize={40} fill="#1a7a6a">19</text>
    <rect x={-560} y={-40} width={1135} height={14} fill="#2a2c34" />
    {[-380, 360].map(wx => <g key={wx}><circle cx={wx} cy={-28} r={50} fill="#0a0a0e" /><circle cx={wx} cy={-28} r={24} fill="#5a5e68" /></g>)}
    <rect x={-300} y={-380} width={200} height={20} fill="#9aa0a8" />
    {[0, 1].map(k => { const a = lerp(-28, -4, down) + k * 3; return <g key={k}><line x1={-220} y1={-375} x2={-220 + Math.cos(a * Math.PI / 180) * 640} y2={-375 + Math.sin(a * Math.PI / 180) * 640} stroke="#2a2c34" strokeWidth={8} />
      {sp && k === 0 && <g transform={`translate(${-220 + Math.cos(a * Math.PI / 180) * 640},${-375 + Math.sin(a * Math.PI / 180) * 640})`}><circle r={60} fill="url(#fCold)" />{Array.from({ length: 7 }, (_, i) => <line key={i} x1={0} y1={0} x2={Math.cos(i + t * 40) * 70} y2={Math.sin(i + t * 40) * 70 + 20} stroke="#e8f4ff" strokeWidth={3} />)}</g>}</g>; })}
    <rect x={-560} y={-360} width={1135} height={320} fill="#0a1024" opacity={.35} />
  </g>; };
// контактная сеть троллейбуса — две нити поперёк кадра
export const Wires: React.FC<{ y: number }> = ({ y }) => <g stroke="#0c0e14" strokeWidth={3} fill="none"><path d={`M-500,${y} Q540,${y + 30} 1580,${y}`} /><path d={`M-500,${y + 20} Q540,${y + 50} 1580,${y + 20}`} /></g>;

// ── люди: фигура по стопам (x, y — точка пола), риг сериала. m — клип из записей (char/motion), walk — ходьба на месте,
//    phone: луч телефона-фонарика вверх-вперёд
export const Fig: React.FC<{ who: Who; x: number; y: number; s: number; t: number; m?: MotionName; yaw?: number; walk?: number; run?: boolean; phone?: 0 | 1 | -1; back?: boolean; expr?: any; look?: [number, number]; arms?: any; dark?: number; seed?: number; talk?: boolean; hx?: number; lean?: number; pose?: any; rim?: string; torch?: number; outfit?: any; folds?: number; flare?: number; bs?: any; noTorch?: boolean; beam?: 'up' | 'down'; beamDx?: number }> =
  ({ who, x, y, s, t, m, yaw = 20, walk = 0, run, phone = 0, back, expr, look, arms, dark = .7, seed = 1, talk, hx, lean, pose, rim = 'rimCold', torch = 0, outfit, folds, flare, bs, noTorch, beam = 'up', beamDx = 160 }) => {
  const sw = LOOKS[who].sw; const tt = t + seed * .37;
  let P: any = {};
  if (m) { const o = motion(m, tt, { yaw, sw, inPlace: true, loop: true }); P = { ...o.person }; if (o.expr && !expr) expr = o.expr; }
  else if (walk) { P = { rig: walkRig(tt, sw, run ? 3.2 : 1.9, seed, walk * (run ? 1.5 : 1)), arms: walkArms(tt, sw, run ? 3.2 : 1.9, seed, phone, walk * (run ? 1.6 : 1)) }; }
  else if (phone) P = { arms: walkArms(tt, sw, 1.9, seed, phone, .05) };
  if (arms) P.arms = arms; if (back !== undefined) P.backView = back;
  const tx = phone ? x + phone * 70 * s : x; const ty = y - 1000 * s + 300 * s;
  return <g>
    <ellipse data-shadow="1" cx={x} cy={y} rx={150 * s} ry={24 * s} fill="#000" opacity={.5} />
    {(phone || torch) && !noTorch && beam !== 'down' ? <path d={`M${tx},${ty} L${tx - 260 * s},${ty - 1400 * s} L${tx + 260 * s},${ty - 1400 * s}Z`} fill="url(#fTorch)" opacity={.55} style={{ mixBlendMode: 'screen' } as any} /> : null}
    {/* 2026-12-18 автор: «фонари наверх — не так»: луч фонарика вниз-вперёд, пятно света на земле */}
    {(phone || torch) && beam === 'down' ? <g style={{ mixBlendMode: 'screen' } as any}><path d={`M${tx - 14 * s},${ty} L${tx + 14 * s},${ty} L${tx + (beamDx + 300) * s},${y + 60 * s} L${tx + (beamDx - 300) * s},${y + 60 * s}Z`} fill="url(#fBeamD)" opacity={.5} />
      <ellipse cx={tx + beamDx * s} cy={y + 50 * s} rx={300 * s} ry={70 * s} fill="url(#fCold)" opacity={.55} /></g> : null}
    <Person who={who} x={x} y={y - 1000 * s} s={s} t={tt} expr={expr} look={look} L={{ dark }} seed={seed} talk={talk} hx={hx ?? P.hx} lean={lean} pose={pose} rimId={rim} outfit={outfit} folds={folds} flare={flare} bs={bs} {...P} />
    {(phone || torch) ? <circle cx={tx} cy={ty} r={110 * s} fill="url(#fCold)" opacity={.7} style={{ mixBlendMode: 'screen' } as any} /> : null}
  </g>; };

// 2026-12-18 автор (ч.2): «люди в массовке повторяются» — массовка из сгенерированных образов: лицо (кожа, челюсть, глаза), причёска, цвет волос,
// головной убор, очки, усы/борода, возраст, верх/низ/обувь — комбинация по номеру; номер = свой человек (в одном кадре номера не повторяются).
const SK = ['#F2D0B0', '#E6B892', '#D8A47C', '#C8926A', '#B8805A', '#E0AE88', '#CF9A72'];
const HR = ['#120E0C', '#1E1410', '#2A1A12', '#3A2418', '#4A2A16', '#5A3A24', '#8A8A84', '#B8B4AC'];
const TOP = ['#b83a3a', '#d8a83a', '#e8e4dc', '#3a7a5a', '#6a8ab8', '#8a3a6a', '#c87a3a', '#7a7a80', '#24242a', '#5a3a2a', '#c8b89a', '#2a4a8a', '#9a2a4a', '#4a8a8a', '#e0c070', '#6a5a8a', '#a0a8b0', '#3a5a2a'];  // 2026-12-18 автор: «массовка вся в одной будто одежде» → яркие и светлые тона, не только тёмные
const PANTS = ['#22242C', '#3a5a8a', '#1E2A3A', '#6a6a70', '#2A2A2A', '#5a4a34', '#8a7a60', '#2a3a5a'];
const FST = ['bob', 'braid', 'bun', 'scarf', 'wavy', 'slick'] as const, MST = ['crop', 'buzz', 'bald', 'slick', 'spiky', 'wavy'] as const;
const MASS = new Map<string, Who>();
export const massWho = (k: number): Who => { const key = 'mx' + k; if (MASS.has(key)) return MASS.get(key)!; const q = (j: number) => hash(k * 7.13 + j * 3.7);
  const fem = q(1) > .5, old = q(2) > .78, i = (j: number, n: number) => Math.floor(q(j) * n) % n; const hair = old ? HR[6 + i(3, 2)] : HR[i(3, 6)];
  const L: any = { skin: SK[i(4, SK.length)], hair, hair2: old ? '#E8E4DC' : HR[Math.min(7, i(3, 6) + 2)], iris: '#2A1A10', sw: fem ? 92 + q(5) * 16 : 112 + q(5) * 26, jaw: fem ? .74 + q(6) * .1 : .88 + q(6) * .16,
    fem, adult: q(7) > .2, old, glasses: q(8) > .78, style: fem ? FST[i(9, FST.length)] : MST[i(9, MST.length)], top: TOP[i(10, TOP.length)], top2: TOP[i(11, TOP.length)], sleeve: 'long',
    pants: PANTS[i(12, PANTS.length)], shoe: q(13) > .6 ? '#E8E8E4' : '#222', sole: '#111', puffer: q(14) > .55, scarf: q(15) > .7 ? TOP[i(16, TOP.length)] : undefined,
    hat: !fem && q(17) > .72 ? (q(18) > .5 ? 'beanie' : 'cap') : fem && q(17) > .85 ? 'beanie' : undefined,
    stache: !fem && q(19) > .7 ? hair : undefined, beard: !fem && old && q(20) > .5 ? hair : undefined, pretty: fem };
  // 19.12 автор: «одежда одинаковая у всех, добавь уникальности; контингент разный — старики, дети, молодёжь» →
  // возраст: ребёнок 14% / старик 20% / остальные; верх: пальто (длинное, поверх) / пуховик / куртка нараспашку / просто кофта; рюкзак у молодёжи
  const age = q(21); if (age < .14) { L.kid = true; L.adult = false; L.old = false; L.sw = fem ? 84 : 92; L.jaw = .7; L.stache = undefined; L.beard = undefined; L.glasses = false; L.hat = q(22) > .6 ? 'beanie' : undefined; }
  else if (age > .8) { L.old = true; L.adult = true; L.hair = HR[6 + i(3, 2)]; L.hair2 = '#E8E4DC'; }
  const COAT = ['#2a2a30', '#4a3a2e', '#5a5048', '#1e2a3a', '#6a3a2a', '#3a4a3a', '#8a7a64', '#2e2438'];
  const wear = q(23); if (L.old && wear < .55) { L.over = COAT[i(24, COAT.length)]; L.puffer = false; }   // старики — чаще в пальто
  else if (wear < .28) { L.over = COAT[i(24, COAT.length)]; L.puffer = false; } else if (wear < .55) L.puffer = true; else if (wear < .72) { L.over = TOP[i(25, TOP.length)]; L.puffer = false; } else L.puffer = false;
  L.pack = !L.old && q(26) > .7 ? COAT[i(27, COAT.length)] : undefined;
  (LOOKS as any)[key] = L; MASS.set(key, key as Who); return key as Who; };

// толпа на тротуаре: разные люди (свой образ, рост, шаг, дело), идут в обе стороны; surge — выплёскиваются вниз (на дорогу)
const CROWD: Who[] = ['c1', 'g2', 'c3', 'dad', 'g4', 'clerk', 'c2', 'g5', 'wash', 'c4', 'g1', 'melon', 'tour1', 'waiter', 'tour2', 'babu', 'thief', 'drv']; // v24: без «фиолетовых/жёлтых клонов» (g6, g3 — сплошной цвет с головы до ног)
export const Crowd: React.FC<{ y0: number; y1: number; n: number; t: number; s0: number; s1: number; seed?: number; surge?: number; speed?: number; x0?: number; x1?: number; dark?: number; skip?: (x: number) => boolean; keepY?: (y: number) => boolean; mix?: boolean; phones?: boolean; even?: boolean }> =
  ({ y0, y1, n, t, s0, s1, seed = 0, surge = 0, speed = 1, x0 = -150, x1 = 1230, dark = .78, skip, keepY, mix, phones = true, even }) => {
  const L = Array.from({ length: n }, (_, i) => { const k = (i + .5) / n; const row = r(i * 3 + seed); const y = lerp(y0, y1, even ? (i % 2) * .6 + row * .4 : row); const dir = even ? (seed % 2 ? 1 : -1) : r(i + seed * 7) > .5 ? 1 : -1; const v = even ? 0 * speed * dir : (40 + r(i + 11) * 50) * speed * dir;
    // even (правки v2, 19.12: «наложение сильное, распредели»): люди ряда — равными слотами, одна скорость на ряд → не налезают и не проходят сквозь друг друга
    const span = x1 - x0; let x = even ? x0 + ((k * span + (r(i + seed) - .5) * .3 * span / n + t * v) % span + span) % span : x0 + ((k * span + r(i + seed) * 120 + t * v) % span + span) % span; const sg = surge * (60 + r(i + 21) * 260) * (r(i + 4) > .25 ? 1 : 0);
    const xb = even ? x - t * v : x; // в even пропуск (skip) — по месту на старте, чтобы люди не исчезали на ходу
    return { i, x, xb, y: y + sg, s: lerp(s0, s1, row) * (.92 + r(i + 8) * .14), who: mix ? massWho(i + seed * 37) : CROWD[(i + seed) % CROWD.length], dir, ph: phones && r(i + 30) > .45 ? (dir as 1 | -1) : 0 }; })
    .filter(p => (!skip || !skip(p.xb)) && (!keepY || keepY(p.y))).sort((a, b) => a.y - b.y); // keepY — делить толпу по земле на «за предметом / перед ним»
  if (even) return <g>{L.map(p => { const L2 = (LOOKS as any)[p.who] || {}; const ss = p.s * (L2.kid ? .72 : L2.old ? .96 : 1);
    const act = r(p.i + seed + 90); // 19.12 автор: «кто-то двигается, кто-то смотрит в телефон, разные действия — но руками не играть»
    const walker = act < .3, phoner = !walker && act < .6; const dx = walker ? (r(p.i + 91) > .5 ? 1 : -1) * 38 * t : 0;
    const lk: [number, number] = phoner ? [0, .45] : [Math.sin(t * .9 + p.i * 1.7) * .6, -.1 + Math.sin(t * .5 + p.i) * .15]; // в телефон — вниз; остальные оглядываются
    return <Fig key={p.i} who={p.who} x={p.x + dx} y={p.y} s={ss} t={t} walk={walker ? .8 : 0} phone={phoner ? ((r(p.i + 92) > .5 ? 1 : -1) as 1 | -1) : 0} noTorch
      back={walker && r(p.i + 50) > .5} seed={p.i + seed} dark={mix ? Math.min(dark, .58) : dark} lean={walker ? 3 : 0} look={lk} />; })}</g>;
  return <g>{L.map(p => <Fig key={p.i} who={p.who} x={p.x} y={p.y} s={p.s} t={t} walk={surge > .2 ? 1 : .8} run={surge > .2} phone={p.ph as any} back={p.dir < 0 && r(p.i + 50) > .6} seed={p.i + seed} dark={mix ? Math.min(dark, .58) : dark} lean={p.dir * 3}
    /* 2026-12-17 (разбор: «толпа смотрит в одну сторону»): взгляды разные — к машинам, на тёмные окна, друг на друга */ look={([[0, 0], [.6, -.1], [-.5, -.35], [-.6, .05], [.3, .3]] as [number, number][])[Math.floor(r(p.i + seed + 77) * 5)]} />)}</g>; };

// ── звери ──
export const Dog: React.FC<{ x: number; y: number; s?: number; t: number; dir?: 1 | -1; col?: string; bark?: number }> = ({ x, y, s = 1, t, dir = 1, col = '#8a6a44', bark = 0 }) => { const b = bark ? Math.max(0, Math.sin(t * 14)) : 0; const st = Math.sin(t * 9) * 5;
  return <g transform={`translate(${x},${y}) scale(${s * dir},${s})`}><Foot n="dog" x={0} y={0} /><ellipse cx={0} cy={4} rx={110} ry={12} fill="#000" opacity={.45} />
    {[-70, -45, 50, 75].map((lx, i) => <path key={i} d={`M${lx},-70 L${lx + (i % 2 ? st : -st)},0`} stroke={col} strokeWidth={16} strokeLinecap="round" />)}
    <path d="M-95,-110 Q-100,-60 -60,-55 L70,-55 Q100,-60 100,-100 Q90,-130 40,-128 L-60,-128 Q-90,-128 -95,-110Z" fill={col} />
    <path d={`M-95,-115 q-40,${-20 - Math.sin(t * 12) * 15} -50,${-40}`} stroke={col} strokeWidth={14} fill="none" strokeLinecap="round" />
    <g transform={`translate(95,-120) rotate(${-b * 15})`}><path d="M-10,-10 Q10,-60 60,-40 L90,-20 Q95,0 70,5 L10,10Z" fill={col} /><path d="M5,-40 l-10,-40 l30,25z" fill="#3a2a1a" /><circle cx={50} cy={-28} r={5} fill="#0a0a0a" /><circle cx={92} cy={-18} r={7} fill="#0a0a0a" />
      {b > .3 && <path d={`M70,5 L95,${12 + b * 20} L60,12z`} fill="#5a1a1a" />}</g></g>; };
export const Cat: React.FC<{ x: number; y: number; s?: number; t: number; dir?: 1 | -1 }> = ({ x, y, s = 1, t, dir = 1 }) => <g transform={`translate(${x},${y}) scale(${s * dir},${s})`}><Foot n="cat" x={0} y={0} />
  <ellipse cx={0} cy={3} rx={60} ry={8} fill="#000" opacity={.4} />
  <path d="M-50,-30 Q-55,-60 -20,-62 L35,-62 Q55,-58 50,-30 L45,0 M-45,-30 L-48,0 M30,-30 L28,0 M-25,-30 L-28,0" stroke="#2a2a30" strokeWidth={10} fill="#2a2a30" strokeLinecap="round" />
  <path d={`M-50,-50 q-40,${-30 + Math.sin(t * 6) * 15} -30,-70`} stroke="#2a2a30" strokeWidth={9} fill="none" strokeLinecap="round" />
  <g transform="translate(50,-70)"><circle r={22} fill="#2a2a30" /><path d="M-18,-12 l-4,-24 l16,14z M8,-16 l10,-22 l6,22z" fill="#2a2a30" /><circle cx={8} cy={-2} r={4} fill="#d8e04a" /></g></g>;
export const Pigeons: React.FC<{ t: number; t0: number; x: number; y: number; n?: number; s?: number }> = ({ t, t0, x, y, n = 9, s = 1 }) => { const k = Math.max(0, t - t0);
  return <g>{Array.from({ length: n }, (_, i) => { const px = x + (r(i) - .5) * 300 * s + k * (200 + r(i + 3) * 300) * (r(i + 1) > .5 ? 1 : -1) * s, py = y - k * (260 + r(i + 4) * 220) * s + (k > 0 ? 0 : 0); const f = Math.sin(t * 30 + i) * (k > 0 ? 1 : .1);
    return <g key={i} transform={`translate(${px},${py}) scale(${s})`}><ellipse cx={0} cy={0} rx={14} ry={8} fill="#8a8e98" /><path d={`M-4,-2 q-20,${-24 * f} -34,${-6 * f} M4,-2 q20,${-24 * f} 34,${-6 * f}`} stroke="#9aa0aa" strokeWidth={6} fill="none" /><circle cx={12} cy={-4} r={5} fill="#6a6e78" /></g>; })}</g>; };

// мигалки полиции: синие/красные вспышки по краю кадра
export const Flashers: React.FC<{ t: number; x: number; y: number; o?: number; r0?: number }> = ({ t, x, y, o = 1, r0 = 500 }) => { const a = Math.sin(t * 16) > 0;
  return <g style={{ mixBlendMode: 'screen' } as any}><circle cx={x - 60} cy={y} r={r0} fill="url(#fRed)" opacity={(a ? .55 : .1) * o} /><circle cx={x + 60} cy={y} r={r0} fill="url(#fBlue)" opacity={(a ? .1 : .6) * o} /></g>; };
export { clamp, lerp };
