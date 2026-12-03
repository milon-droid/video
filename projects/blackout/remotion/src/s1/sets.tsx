// «Блэкаут» с.1 v6 — декорации 2.5D: слои с параллаксом (стена · герои · стол · передний план), свет люстры, жизнь фона.
import React, { useId } from 'react';
import { clamp, lerp, mix, noise } from '../anim';
import { Almaty, CityP } from './almaty';

const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export type View = { cx: number; cy: number; z: number; dx?: number; dy?: number; rot?: number };
// Слой мира: f — глубина (1 — плоскость героев, <1 дальше, >1 ближе); blur — расфокус
export const Layer: React.FC<{ v: View; f?: number; blur?: number; children: React.ReactNode; o?: number }> = ({ v, f = 1, blur = 0, children, o = 1 }) => {
  const k = v.z * f; return <g opacity={o} transform={`translate(${540 + (v.dx || 0) * f},${960 + (v.dy || 0) * f}) rotate(${v.rot || 0}) scale(${k}) translate(${-v.cx},${-v.cy})`} style={blur ? { filter: `blur(${blur}px)` } : undefined}>{children}</g>; };

export const Grad: React.FC<{ id: string; stops: [number, string, number?][]; x2?: number; y2?: number; r?: boolean; cx?: number; cy?: number; rr?: number }> = ({ id, stops, x2 = 0, y2 = 1, r, cx = .5, cy = .5, rr = .5 }) => r
  ? <radialGradient id={id} cx={cx} cy={cy} r={rr}>{stops.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />)}</radialGradient>
  : <linearGradient id={id} x1={0} y1={0} x2={x2} y2={y2}>{stops.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />)}</linearGradient>;

// ── вид из окна: Алматы (almaty.tsx) ──
export const CityView: React.FC<CityP & { dusk?: number }> = (p) => <Almaty {...p} />;
// стая ворон: молча летит на восток (вправо), быстро
export const Crows: React.FC<{ t: number; w: number; h: number; n?: number }> = ({ t, w, h, n = 34 }) => (<g fill="#0b0b10">{Array.from({ length: n }, (_, i) => {
  const sp = .26 + hash(i) * .1, x = ((hash(i + 3) * .9 - .6 + t * sp) % 1.4) * w, y = h * (.1 + hash(i + 7) * .3) + Math.sin(t * 2 + i) * 8, fl = Math.sin(t * 14 + i * 2) * 9, s = .6 + hash(i + 1) * .7;
  return <path key={i} transform={`translate(${x},${y}) scale(${s})`} d={`M-16,${fl} Q-8,${-4 + fl * .3} 0,0 Q8,${-4 + fl * .3} 16,${fl} Q8,3 0,4 Q-8,3 -16,${fl}Z`} />; })}</g>);

// ── КУХНЯ СТАЛИНКИ в 2.5D-перспективе (v7). Внутри — «настоящие» координаты: пол Y=1150, потолок Y=−390 (≈3 м),
// ширина 150…2150 (≈3,9 м). Слой f = обратная глубина (задняя стена .92, герои 1, стол 1.02…1.13). Пол, потолок,
// боковые стены и стол строятся по точкам S(X,Y,f) — при сдвиге камеры они «поворачиваются» как в объёме.
// Планы по-прежнему задают вид и героев в старых координатах (пол 1760, люди s≈1) — K2N переводит вид в новые.
const KS = .8, KO = 1150; // старое → новое: X' = (X−1150)·.8+1150, Y' = (Y−1760)·.8+1150
export const K2N = (v: View): View => ({ ...v, cx: (v.cx - KO) * KS + KO, cy: (v.cy - 1760) * KS + 1150, z: v.z / KS });
const RX0 = 150, RX1 = 2150, RCY = -390, RFY = 1150, FB = .92, FF = 80;
const Sx = (v: View) => (X: number, Y: number, f: number): [number, number] => [540 + (v.dx || 0) * f + (X - v.cx) * v.z * f, 960 + (v.dy || 0) * f + (Y - v.cy) * v.z * f];
const pts = (a: [number, number][]) => 'M' + a.map(p => p.join(',')).join(' L') + 'Z';

const Room: React.FC<{ v: View; dk: (c: string) => string; id: string; dark: number; city: boolean }> = ({ v, dk, id, dark, city }) => {
  const S = Sx(v); const fs = [FB, .96, 1.01, 1.07, 1.15, 1.26, 1.42, 1.66, 2.05, 2.7, 4, 7];
  const wall = (X: number, sgn: number) => (<g>
    <path d={pts([S(X, RCY, FB), S(X, RFY, FB), S(X, RFY, FF), S(X, RCY, FF)])} fill={`url(#${id}side${sgn})`} />
    <path d={pts([S(X, 880, FB), S(X, RFY, FB), S(X, RFY, FF), S(X, 880, FF)])} fill={dk('#6a4230')} />
    <path d={`M${S(X, 880, FB)} L${S(X, 880, FF)}`} stroke={dk('#a8774f')} strokeWidth={8} />
    {fs.slice(0, -1).map((f, i) => <path key={i} d={pts([S(X, 915, lerp(f, fs[i + 1], .12)), S(X, 1115, lerp(f, fs[i + 1], .12)), S(X, 1115, lerp(f, fs[i + 1], .88)), S(X, 915, lerp(f, fs[i + 1], .88))])} fill="none" stroke={dk('#4e2e1e')} strokeWidth={4} />)}
    <path d={pts([S(X, RCY, FB), S(X, RCY + 50, FB), S(X, RCY + 50, FF), S(X, RCY, FF)])} fill={dk('#efe3cc')} />
    <path d={pts([S(X, RFY - 30, FB), S(X, RFY, FB), S(X, RFY, FF), S(X, RFY - 30, FF)])} fill={dk('#3a2418')} />
  </g>);
  return (<g transform={`rotate(${v.rot || 0} 540 960)`}>
    <defs>
      <linearGradient id={id + 'side-1'} x1="0" x2="1"><stop offset="0" stopColor={dk('#9a6e4a')} /><stop offset="1" stopColor={dk('#c4956a')} /></linearGradient>
      <linearGradient id={id + 'side1'} x1="0" x2="1"><stop offset="0" stopColor={dk('#c4956a')} /><stop offset="1" stopColor={dk('#8a6040')} /></linearGradient>
      <linearGradient id={id + 'ceil'} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={dk('#efe4cc')} /><stop offset="1" stopColor={dk('#8a7a64')} /></linearGradient>
      <linearGradient id={id + 'flr'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={dk('#5a3a26')} /><stop offset=".3" stopColor={dk('#7a5034')} /><stop offset="1" stopColor={dk('#3e2618')} /></linearGradient>
    </defs>
    <path d={pts([S(RX0 - 2000, RCY, FB), S(RX1 + 2000, RCY, FB), S(RX1 + 2000, RCY, FF), S(RX0 - 2000, RCY, FF)])} fill={`url(#${id}ceil)`} />
    {/* лепная розетка над люстрой */}
    <path d={pts(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return S(1150 + Math.cos(a) * 140, RCY, 1.07 + Math.sin(a) * .04); }))} fill={dk('#f6eedc')} />
    <path d={pts([S(RX0 - 2000, RFY, FB), S(RX1 + 2000, RFY, FB), S(RX1 + 2000, RFY, FF), S(RX0 - 2000, RFY, FF)])} fill={`url(#${id}flr)`} />
    <g stroke={dk('#2a1810')} strokeWidth={3} opacity={.45}>{Array.from({ length: 30 }, (_, i) => { const X = RX0 + i * 70; return <path key={i} d={`M${S(X, RFY, FB)} L${S(X, RFY, FF)}`} />; })}
      {fs.map((f, i) => <path key={'c' + i} d={`M${S(RX0, RFY, f)} L${S(RX1, RFY, f)}`} />)}</g>
    {/* дорожка-палас у стола */}
    <path d={pts([S(650, RFY, 1.0), S(1650, RFY, 1.0), S(1650, RFY, 1.16), S(650, RFY, 1.16)])} fill={dk('#7a2a2a')} opacity={.85} />
    <path d={pts([S(690, RFY, 1.01), S(1610, RFY, 1.01), S(1610, RFY, 1.15), S(690, RFY, 1.15)])} fill="none" stroke={dk('#d9a85a')} strokeWidth={5} />
    <path d={pts([S(900, RFY, FB), S(1400, RFY, FB), S(1480, RFY, 1.2), S(820, RFY, 1.2)])} fill={city ? '#9fb8ff' : '#ffd9a0'} opacity={.07 * (1 - dark * .5)} />
    <path d={pts([S(600, RFY, .98), S(1700, RFY, .98), S(1800, RFY, 1.3), S(500, RFY, 1.3)])} fill="#ffcf8a" opacity={.1 * (1 - dark)} />
    {wall(RX0, -1)}{wall(RX1, 1)}
    <path d={`M${S(RX0, RCY, FB)} L${S(RX0, RFY, FB)} M${S(RX1, RCY, FB)} L${S(RX1, RFY, FB)}`} stroke="#1a0e08" strokeWidth={4} opacity={.45} />
  </g>);
};

// стол — коробка по точкам S: столешница с клеёнкой, кромка, ножки; дошираки стоят на столешнице
const TABLE = { x0: 720, x1: 1580, fb: 1.025, ff: 1.12, y: 760 };
const Table3: React.FC<{ v: View; dk: (c: string) => string; id: string; t: number; boxes: number; spill: number; tr: number }> = ({ v, dk, id, t, boxes, spill, tr }) => {
  const S0 = Sx(v), S = (X: number, Y: number, f: number) => { const p = S0(X, Y, f); return [p[0] + tr, p[1]] as [number, number]; }; const { x0, x1, fb, ff, y } = TABLE;
  const legs = [[x0 + 30, fb + .005], [x1 - 30, fb + .005], [x0 + 30, ff - .005], [x1 - 30, ff - .005]];
  const cupF = [ff - .045, ff - .06, ff - .045]; const cupX = [x0 + 220, (x0 + x1) / 2, x1 - 220];
  return (<g>
    {/* тень под столом */}
    <path d={pts([S(x0 - 40, RFY, fb - .005), S(x1 + 40, RFY, fb - .005), S(x1 + 60, RFY, ff + .01), S(x0 - 60, RFY, ff + .01)])} fill="#000" opacity={.3} />
    {legs.map(([X, f], i) => { const a = S(X - 16, y + 40, f), b = S(X + 16, y + 40, f), c = S(X + 16, RFY, f), d = S(X - 16, RFY, f); return <path key={i} d={pts([a, b, c, d])} fill={dk(i < 2 ? '#4a2e1c' : '#6a4428')} />; })}
    <path d={pts([S(x0, y, fb), S(x1, y, fb), S(x1, y, ff), S(x0, y, ff)])} fill={`url(#${id}oil)`} />
    <path d={pts([S(x0, y, ff), S(x1, y, ff), S(x1, y + 60, ff + .003), S(x0, y + 60, ff + .003)])} fill={dk('#e6dfcc')} />
    <path d={pts([S(x0, y + 60, ff + .003), S(x1, y + 60, ff + .003), S(x1, y + 66, ff + .003), S(x0, y + 66, ff + .003)])} fill={dk('#8a7a60')} />
    {S(x0, y, fb)[0] > S(x0, y, ff)[0] && <path d={pts([S(x0, y, fb), S(x0, y, ff), S(x0, y + 60, ff), S(x0, y + 60, fb)])} fill={dk('#cfc6b0')} />}
    {S(x1, y, fb)[0] < S(x1, y, ff)[0] && <path d={pts([S(x1, y, fb), S(x1, y, ff), S(x1, y + 60, ff), S(x1, y + 60, fb)])} fill={dk('#b9ae96')} />}
    {Array.from({ length: boxes }, (_, i) => { const f = cupF[i % 3], X = cupX[i % 3]; const [bx, by] = S(X, y - (spill ? Math.abs(Math.sin(t * 22 + i)) * 20 * spill : 0), f); const k = v.z * f;
      const [, ty] = S(X, y - 10, f - .012); const rim = Math.max(4, Math.abs(by - ty) * 1.6);
      return (<g key={i} transform={`translate(${bx},${by}) scale(${k * .42})`}><ellipse cx={0} cy={4} rx={80} ry={16} fill="#000" opacity={.3} /><path d="M-66,0 L66,0 L80,-120 L-80,-120Z" fill={dk('#c8202c')} /><path d="M-80,-120 L80,-120 L79,-106 L-79,-106Z" fill={dk('#f5d04a')} />
        <text x={0} y={-50} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={24} fill={dk('#ffe7a0')}>ДОШИРАК</text><path d="M-66,0 L-56,-120 L-80,-120Z" fill="#000" opacity={.15} />
        <ellipse cx={0} cy={-120} rx={78} ry={Math.min(40, rim / k / .42)} fill={dk('#e8c87a')} /><path d={`M-50,-122 q10,-6 20,0 q10,6 20,0 q10,-6 20,0 q10,6 20,0`} fill="none" stroke={dk('#f5e2a0')} strokeWidth={5} /></g>); })}
    {spill > 0 && (() => { const [sx, sy] = S((x0 + x1) / 2, y, ff - .03); return <ellipse cx={sx} cy={sy} rx={90 * v.z} ry={20 * v.z} fill={dk('#e8c87a')} opacity={spill} />; })()}
  </g>);
};

export type KitchenP = { t: number; v: View; dark?: number; tvOn?: React.ReactNode; tvLight?: number; swing?: number; mid?: React.ReactNode; front?: React.ReactNode; fore?: React.ReactNode;
  noTable?: boolean; boxes?: number; jetShadow?: number; monitor?: boolean; ironOn?: number; routerRed?: boolean; city?: { wave?: number; jet?: number }; spill?: number; tremble?: number; noIron?: boolean };
export const Kitchen: React.FC<KitchenP> = ({ t, v: vOld, dark = 0, tvOn, tvLight = 0, swing = 0, mid, front, fore, noTable, boxes = 3, jetShadow = 0, monitor = true, ironOn = 1, routerRed, city, spill = 0, tremble = 0, noIron }) => {
  const id = useId().replace(/:/g, ''); const v = K2N(vOld); const dk = (c: string) => mix(c, '#04060c', dark * .9);
  const sw = Math.sin(t * 2.4) * swing; const tr = tremble ? Math.sin(t * 61) * tremble * v.z * 6 : 0;
  const W0 = 900, W1 = 1400, WY0 = -60, WY1 = 700; // окно
  return (<g>
    <defs>
      <Grad id={id + 'wall'} stops={[[0, dk('#d9ad80')], [1, dk('#a87a56')]]} />
      <pattern id={id + 'wp'} width={64} height={88} patternUnits="userSpaceOnUse"><path d="M32,8 q11,16 0,32 q-11,16 0,32" fill="none" stroke={dk('#b88a62')} strokeWidth={2.4} opacity={.7} /><circle cx={0} cy={44} r={4} fill={dk('#c49870')} /><circle cx={64} cy={44} r={4} fill={dk('#c49870')} /></pattern>
      <Grad id={id + 'lamp'} stops={[[0, '#ffd89a', .5 * (1 - dark)], [.5, '#ffb35a', .15 * (1 - dark)], [1, '#ff9a40', 0]]} r />
      <Grad id={id + 'table'} stops={[[0, dk('#eee8d8')], [1, dk('#c9bea6')]]} />
      <pattern id={id + 'oil'} width={70} height={70} patternUnits="userSpaceOnUse" patternTransform={`scale(${v.z * 1.07})`}><rect width={70} height={70} fill={`url(#${id}table)`} /><g opacity={1 - dark * .8}><circle cx={18} cy={18} r={8} fill="#d9534f" /><circle cx={18} cy={18} r={3} fill="#f2c14e" /><circle cx={53} cy={53} r={8} fill="#4f7fd9" /><circle cx={53} cy={53} r={3} fill="#f2e14e" /><path d="M24,22 q10,5 14,16 M47,49 q-8,-6 -13,-14" stroke="#4a8f4a" strokeWidth={2.4} fill="none" /></g></pattern>
      <Grad id={id + 'tvl'} stops={[[0, '#8fb0ff', tvLight * .5], [1, '#8fb0ff', 0]]} r />
      <pattern id={id + 'rug'} width={90} height={90} patternUnits="userSpaceOnUse"><rect width={90} height={90} fill={dk('#7a1420')} /><path d="M45,8 L78,45 L45,82 L12,45Z" fill={dk('#b8322a')} /><path d="M45,24 L62,45 L45,66 L28,45Z" fill={dk('#e8c46a')} /><path d="M45,36 L54,45 L45,54 L36,45Z" fill={dk('#1a2a5a')} /></pattern>
    </defs>
    <Room v={v} dk={dk} id={id} dark={dark} city={!!city} />
    {/* задняя стена */}
    <Layer v={v} f={FB}>
      <rect x={RX0} y={RCY} width={RX1 - RX0} height={RFY - RCY} fill={`url(#${id}wall)`} /><rect x={RX0} y={RCY} width={RX1 - RX0} height={RFY - RCY} fill={`url(#${id}wp)`} />
      <rect x={RX0} y={RCY} width={RX1 - RX0} height={50} fill={dk('#efe3cc')} /><rect x={RX0} y={RCY + 50} width={RX1 - RX0} height={8} fill={dk('#7a5a40')} opacity={.5} />
      <rect x={RX0} y={880} width={RX1 - RX0} height={270} fill={dk('#7a4e36')} /><rect x={RX0} y={872} width={RX1 - RX0} height={16} fill={dk('#a8774f')} />
      {Array.from({ length: 13 }, (_, i) => <rect key={'pn' + i} x={RX0 + 16 + i * 153} y={912} width={125} height={200} rx={5} fill="none" stroke={dk('#5e3a26')} strokeWidth={5} />)}
      <rect x={RX0} y={RFY - 30} width={RX1 - RX0} height={30} fill={dk('#3a2418')} />
      {/* ковёр над столом Алихана — как в каждой алматинской квартире */}
      <g transform="translate(250,-250)"><rect width={560} height={620} rx={8} fill={`url(#${id}rug)`} /><rect x={14} y={14} width={532} height={592} fill="none" stroke={dk('#e8c46a')} strokeWidth={8} /><rect x={34} y={34} width={492} height={552} fill="none" stroke={dk('#1a2a5a')} strokeWidth={14} />
        {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${20 + i * 40},620 l0,22`} stroke={dk('#e8c46a')} strokeWidth={4} />)}<rect width={560} height={620} fill="url(#none)" /><rect width={560} height={620} fill="#000" opacity={.12} /></g>
      {/* окно: откос (глубина проёма), рама, город */}
      <path d={`M${W0 - 40},${WY0 - 40} L${W1 + 40},${WY0 - 40} L${W1},${WY0} L${W0},${WY0}Z`} fill={dk('#cfc2a8')} /><path d={`M${W0 - 40},${WY0 - 40} L${W0},${WY0} L${W0},${WY1} L${W0 - 40},${WY1 + 30}Z`} fill={dk('#e2d6bc')} />
      <path d={`M${W1 + 40},${WY0 - 40} L${W1},${WY0} L${W1},${WY1} L${W1 + 40},${WY1 + 30}Z`} fill={dk('#b8aa90')} />
      <svg x={W0} y={WY0} width={W1 - W0} height={WY1 - WY0} viewBox={`0 0 ${W1 - W0} ${WY1 - WY0}`}><CityView t={t} w={W1 - W0} h={WY1 - WY0} dark={city ? 0 : dark} wave={city?.wave ?? -1} jet={city?.jet ?? -1} pan={(v.dx || 0) * -.3 + (v.cx - 1150) * -.15} /></svg>
      <rect x={W0} y={WY0} width={W1 - W0} height={WY1 - WY0} fill="none" stroke={dk('#f2eee6')} strokeWidth={20} />
      <path d={`M${(W0 + W1) / 2},${WY0} L${(W0 + W1) / 2},${WY1} M${W0},${WY0 + 260} L${W1},${WY0 + 260}`} stroke={dk('#f2eee6')} strokeWidth={14} />
      <path d={`M${W0 + 30},${WY0 + 40} L${W0 + 120},${WY0 + 40} L${W0 + 40},${WY0 + 200}Z`} fill="#fff" opacity={.06} />
      {jetShadow > 0 && <rect x={W0} y={WY0} width={W1 - W0} height={WY1 - WY0} fill="#000" opacity={jetShadow * .85} />}
      <path d={`M${W0 - 60},${WY1 + 4} L${W1 + 60},${WY1 + 4} L${W1 + 80},${WY1 + 34} L${W0 - 80},${WY1 + 34}Z`} fill={dk('#f4f0e6')} /><rect x={W0 - 80} y={WY1 + 34} width={W1 - W0 + 160} height={10} fill={dk('#c9c0ac')} />
      {/* чугунная батарея */}
      <g transform={`translate(${W0 + 30},790)`}>{Array.from({ length: 10 }, (_, i) => <g key={i}><rect x={i * 44} y={0} width={38} height={200} rx={14} fill={dk('#ece6da')} /><rect x={i * 44 + 26} y={6} width={10} height={188} rx={5} fill={dk('#c9c0ae')} /></g>)}
        <rect x={-10} y={30} width={450} height={12} fill={dk('#d9d2c2')} /><rect x={-10} y={160} width={450} height={12} fill={dk('#d9d2c2')} /></g>
      {/* занавески с складками */}
      {[[W0 - 190, -1], [W1 + 40, 1]].map(([x, sx]) => <g key={x} transform={`translate(${x},${WY0 - 90})`}>{Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${i * 30},0 Q${i * 30 + 15 + Math.sin(t * .8 + i) * 4},400 ${i * 30 + (sx < 0 ? 6 : -6) * i},870 L${i * 30 + 30 + (sx < 0 ? 6 : -6) * i},870 Q${i * 30 + 15},400 ${i * 30 + 30},0Z`} fill={dk(i % 2 ? '#b8562e' : '#d06a38')} />)}</g>)}
      <rect x={W0 - 230} y={WY0 - 110} width={W1 - W0 + 460} height={20} rx={8} fill={dk('#6a4630')} />
      {/* часы и календарь */}
      <g transform="translate(1600,-120)"><circle r={60} fill={dk('#f5efe2')} stroke={dk('#5a3a28')} strokeWidth={10} /><path d={`M0,0 L0,-38 M0,0 L${Math.sin(t * .5) * 30},${-Math.cos(t * .5) * 30}`} stroke="#222" strokeWidth={5} strokeLinecap="round" /></g>
      <g transform="translate(1530,30)"><rect width={130} height={160} fill={dk('#f7f3ea')} /><rect width={130} height={36} fill={dk('#c8202c')} /><text x={65} y={26} textAnchor="middle" fontFamily="Rub" fontWeight={800} fontSize={20} fill="#fff">НОЯБРЬ</text>
        {Array.from({ length: 28 }, (_, i) => <rect key={i} x={10 + (i % 7) * 16} y={48 + Math.floor(i / 7) * 26} width={10} height={10} fill={dk(i === 20 ? '#c8202c' : '#999')} />)}</g>
      {/* полка с роутером */}
      <g transform="translate(1690,300)"><rect width={200} height={16} fill={dk('#6a4630')} /><path d="M20,16 l20,30 M180,16 l-20,30" stroke={dk('#6a4630')} strokeWidth={8} /><rect x={45} y={-44} width={110} height={44} rx={8} fill={dk('#ece9e2')} />
        <path d="M65,-44 l-10,-50 M135,-44 l10,-50" stroke={dk('#cfcabf')} strokeWidth={6} />{[0, 1, 2, 3].map(i => <circle key={i} cx={67 + i * 22} cy={-16} r={5} fill={routerRed ? (Math.sin(t * 9) > 0 ? '#ff3b3b' : '#3a0a0a') : '#3cff7a'} opacity={dark > .9 && !routerRed ? 0 : 1} />)}</g>
      {/* свет люстры и телевизора на стене */}
      <ellipse cx={1150 + sw * 30} cy={200} rx={900} ry={800} fill={`url(#${id}lamp)`} />
      {tvLight > 0 && <ellipse cx={2000} cy={300} rx={800} ry={700} fill={`url(#${id}tvl)`} />}
    </Layer>
    {/* у стены: стол Алихана с монитором, холодильник с телевизором */}
    <Layer v={v} f={.95}>
      <g transform="translate(250,765)">
        <rect x={0} y={0} width={560} height={28} fill={dk('#7a4e30')} /><rect x={0} y={28} width={560} height={8} fill={dk('#4a2e1c')} />
        <rect x={16} y={36} width={22} height={350} fill={dk('#4a3020')} /><rect x={522} y={36} width={22} height={350} fill={dk('#4a3020')} />
        <rect x={360} y={36} width={180} height={240} fill={dk('#6a4428')} /><rect x={372} y={56} width={156} height={90} rx={4} fill="none" stroke={dk('#4a2e1c')} strokeWidth={4} /><rect x={372} y={160} width={156} height={90} rx={4} fill="none" stroke={dk('#4a2e1c')} strokeWidth={4} />
        <rect x={90} y={-260} width={330} height={210} rx={12} fill="#15161b" /><rect x={102} y={-248} width={306} height={186} rx={4} fill={monitor ? '#dfe8f5' : '#07080b'} />
        {monitor && <g fill="#3a4a6a" opacity={.85}>{Array.from({ length: 7 }, (_, i) => <rect key={i} x={118} y={-232 + i * 22} width={80 + hash(i) * 190} height={9} rx={3} />)}<text x={260} y={-80} fontFamily="JBM" fontSize={18} fill="#2b4a8a">∫ f(x)dx = F(b) − F(a)</text></g>}
        {monitor && <rect x={70} y={-280} width={370} height={250} fill="#cfe4ff" opacity={.08} />}
        <rect x={230} y={-50} width={50} height={50} fill="#15161b" /><rect x={140} y={-14} width={190} height={14} rx={6} fill="#22232a" />
        <path d="M520,0 L500,-170 L440,-210" fill="none" stroke={dk('#2a2a2a')} strokeWidth={10} /><path d="M410,-230 l60,-10 l10,40 l-60,10Z" fill={dk('#3a6a4a')} />
        {monitor && <path d="M440,-200 L380,0 L520,0Z" fill="#fff2c0" opacity={.15} />}
      </g>
      <g transform="translate(1900,430)">
        <rect x={0} y={0} width={250} height={720} rx={24} fill={dk('#ecebe6')} /><rect x={0} y={0} width={34} height={720} rx={14} fill={dk('#cfcbc0')} /><rect x={0} y={260} width={250} height={8} fill={dk('#c6c2b8')} />
        <rect x={200} y={90} width={14} height={120} rx={7} fill={dk('#aaa59a')} /><rect x={200} y={300} width={14} height={170} rx={7} fill={dk('#aaa59a')} />
        <rect x={50} y={330} width={60} height={44} rx={6} fill={dk('#e8c25a')} transform="rotate(-6 80 352)" /><circle cx={150} cy={380} r={16} fill={dk('#5aa0e8')} /><rect x={60} y={150} width={40} height={50} fill={dk('#f4f4f4')} />
        <g transform="translate(-10,-230)"><rect width={270} height={220} rx={14} fill="#16171c" /><rect x={14} y={14} width={242} height={170} rx={6} fill="#060709" />
          {tvOn && <svg x={14} y={14} width={242} height={170} viewBox="0 0 268 190" preserveAspectRatio="none">{tvOn}</svg>}<circle cx={250} cy={204} r={5} fill={tvOn ? '#5f5' : '#a22'} /></g>
      </g>
    </Layer>
    {/* стул Алихана у стола */}
    <Layer v={v} f={.985}><g transform="translate(560,600)" fill={dk('#7a4a2c')}><rect x={10} y={0} width={20} height={550} /><rect x={210} y={0} width={20} height={550} /><rect x={0} y={20} width={240} height={150} rx={14} fill={dk('#8a5a3a')} />
      <rect x={0} y={300} width={240} height={22} rx={6} fill={dk('#9a6a44')} /><rect x={20} y={322} width={16} height={228} /><rect x={204} y={322} width={16} height={228} /><ellipse cx={120} cy={552} rx={150} ry={14} fill="#000" opacity={.25} /></g></Layer>
    {mid}
    {/* гладильная доска перед Диасом (по новой шкале: высота ≈ 0.9 м) */}
    <Layer v={v} f={1.03}>
      <g transform="translate(1440,740)"><path d="M0,0 L400,-8 Q446,4 400,30 L0,38 Q-30,20 0,0Z" fill={dk('#8fb3d9')} /><path d="M0,30 L400,24" stroke={dk('#6a8ab0')} strokeWidth={6} />
        <path d="M80,36 L330,460 M330,36 L80,460" stroke={dk('#9a9a9a')} strokeWidth={9} /><ellipse cx={205} cy={466} rx={230} ry={18} fill="#000" opacity={.25} />
        {!noIron && <g transform="translate(190,-30)"><path d="M0,34 L110,34 Q120,0 68,-6 L18,-6 Q-16,8 0,34Z" fill={dk('#e6e6ea')} /><path d="M34,-6 Q52,-36 86,-6" fill="none" stroke={dk('#5a7ab0')} strokeWidth={10} /><circle cx={26} cy={18} r={5} fill={ironOn > .5 && dark < .5 ? '#ff7a3a' : '#331'} /></g>}</g>
    </Layer>
    {!noTable && <Table3 v={v} dk={dk} id={id} t={t} boxes={boxes} spill={spill} tr={tr} />}
    {front}
    {/* люстра: висит с потолка над столом, качается */}
    <Layer v={v} f={1.07}>
      <g transform={`translate(1150,${RCY}) rotate(${sw * 9})`}>
        <path d="M0,0 L0,300" stroke={dk('#c9a24a')} strokeWidth={5} /><ellipse cx={0} cy={310} rx={100} ry={22} fill={dk('#c9a24a')} /><ellipse cx={0} cy={304} rx={100} ry={12} fill={dk('#e0bd6a')} />
        {[-84, -50, -17, 17, 50, 84].map((x, i) => <g key={i}><path d={`M${x},318 L${x * 1.1},370`} stroke={dk('#e9e2f5')} strokeWidth={3} /><path d={`M${x * 1.1 - 7},370 l7,22 l7,-22 l-7,-12Z`} fill={mix('#f7f2ff', '#223', dark)} opacity={.9} />
          {dark < .5 && <circle cx={x * 1.1} cy={376} r={4} fill="#fff" opacity={.5 + .5 * Math.sin(t * 6 + i * 2 + sw * 20)} />}</g>)}
        {[-60, 0, 60].map((x, i) => <g key={'b' + i}><path d={`M${x - 24},300 L${x + 24},300 L${x + 15},262 L${x - 15},262Z`} fill={dark < .5 ? '#fff2cc' : '#222632'} />{dark < .5 && <circle cx={x} cy={292} r={56} fill="#ffd27a" opacity={.25} />}</g>)}
      </g>
    </Layer>
    {fore}
    {dark > 0 && <rect x={-2000} y={-2000} width={6000} height={6000} fill="#03050b" opacity={dark * .35} />}
    <rect x={0} y={0} width={1080} height={1920} fill={`url(#${id}vig)`} />
    <defs><Grad id={id + 'vig'} stops={[[0, '#000', 0], [.6, '#000', .05], [1, '#000', .55]]} r rr={.75} cy={.42} /></defs>
  </g>);
};

// ── фасад сталинки на Абая — Байтурсынова: снизу вверх; tilt 0…1 — подъём камеры к окну 3 этажа ──
export const Facade: React.FC<{ t: number; tilt: number }> = ({ t, tilt }) => {
  const id = useId().replace(/:/g, ''); const y0 = lerp(-980, -170, tilt);
  return (<g>
    <defs><Grad id={id + 'f'} stops={[[0, '#d9b88e'], [1, '#a5825e']]} x2={1} y2={.2} /><Grad id={id + 'sky'} stops={[[0, '#2a3256'], [.7, '#7a5f74'], [1, '#c4887a']]} /><Grad id={id + 'smog'} stops={[[0, '#c9a08a', 0], [1, '#c9a08a', .55]]} /></defs>
    <svg x={0} y={0} width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill={`url(#${id}sky)`} />
      <g transform={`translate(0,${y0 * .25})`}><path d="M0,900 L180,680 L330,800 L520,560 L700,760 L880,620 L1080,780 L1080,1100 L0,1100Z" fill="#59618a" opacity={.55} />
        <path d="M480,600 L520,560 L565,610Z M850,650 L880,620 L915,660Z" fill="#e7ecff" opacity={.55} /><rect y={780} width={1080} height={300} fill={`url(#${id}smog)`} /></g>
      <g transform={`translate(${-tilt * 60},${y0 * .45})`}><Crows t={t} w={1300} h={900} n={46} /></g>
    </svg>
    <g transform={`translate(0,${y0})`}>
      {/* фасад в перспективе: левая стена */}
      <path d="M-40,40 L760,220 L760,2400 L-40,2400Z" fill={`url(#${id}f)`} />
      <path d="M-40,40 L760,220 L760,250 L-40,90Z" fill="#8a6a4c" /><path d="M-40,20 L780,205" stroke="#efe0c6" strokeWidth={18} />
      {[0, 1, 2, 3].map(fl => [0, 1, 2].map(c => { const x = 60 + c * 230, top = 330 + fl * 460 + c * 50 * (1 - fl * .05); const on = fl === 1 && c === 1 ? 1 : hash(fl * 7 + c) > .4 ? 1 : 0;
        return (<g key={fl + '-' + c}><path d={`M${x},${top} L${x + 150},${top + 34} L${x + 150},${top + 300} L${x},${top + 280}Z`} fill={on ? '#f2b34d' : '#2a2430'} opacity={.95} />
          {on && <path d={`M${x},${top} L${x + 150},${top + 34} L${x + 150},${top + 300} L${x},${top + 280}Z`} fill="#fff1c0" opacity={.25 + .1 * Math.sin(t * 2 + fl)} />}
          <path d={`M${x + 75},${top + 17} L${x + 75},${top + 290} M${x},${top + 110} L${x + 150},${top + 140}`} stroke="#efe0c6" strokeWidth={8} />
          <path d={`M${x - 10},${top + 290} L${x + 160},${top + 310} L${x + 160},${top + 326} L${x - 10},${top + 304}Z`} fill="#efe0c6" />
          <path d={`M${x - 14},${top - 18} Q${x + 75},${top - 70} ${x + 164},${top + 18}`} fill="none" stroke="#efe0c6" strokeWidth={10} /></g>); }))}
      {/* табличка */}
      <g transform="translate(150,1720) skewY(12)"><rect width={300} height={120} rx={10} fill="#1e4a8a" stroke="#fff" strokeWidth={6} /><text x={150} y={52} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={30} fill="#fff">пр. АБАЯ</text><text x={150} y={96} textAnchor="middle" fontFamily="Int" fontWeight={600} fontSize={24} fill="#cfe0ff">ул. Байтурсынова</text></g>
      {/* улица внизу: фары */}
      <rect x={-40} y={2050} width={1200} height={300} fill="#1a1820" />
      {Array.from({ length: 9 }, (_, i) => { const x = ((i * 170 + t * 90 * (i % 2 ? 1 : -1)) % 1300 + 1300) % 1300 - 110; return <g key={i}><circle cx={x} cy={2120 + (i % 2) * 60} r={14} fill={i % 2 ? '#fff6d0' : '#ff3a3a'} /><circle cx={x + 40} cy={2120 + (i % 2) * 60} r={14} fill={i % 2 ? '#fff6d0' : '#ff3a3a'} /><circle cx={x + 20} cy={2120 + (i % 2) * 60} r={80} fill={i % 2 ? '#fff0b0' : '#ff3a3a'} opacity={.12} /></g>; })}
    </g>
    {/* листья */}
    {Array.from({ length: 10 }, (_, i) => { const x = (hash(i) * 1200 + t * 60 * (1 + hash(i + 2))) % 1200 - 60, y = (hash(i + 5) * 1900 + t * 140) % 2000 - 40; return <ellipse key={i} cx={x} cy={y} rx={14} ry={7} fill={i % 2 ? '#c98a2a' : '#a85a1a'} transform={`rotate(${t * 200 + i * 40} ${x} ${y})`} opacity={.8} />; })}
  </g>);
};

// ── прихожая: дерматиновая дверь с пуговицами, луч фонарика ──
export const Hallway: React.FC<{ t: number; hits: number[]; beam?: number; under?: number }> = ({ t, hits, beam = 1, under = 0 }) => {
  const id = useId().replace(/:/g, ''); const last = hits.filter(h => h <= t).pop() ?? -9; const k = Math.max(0, 1 - (t - last) * 6); const bx = 540 + Math.sin(t * 7) * 12 * beam + noise('bm', t, 3) * 14;
  return (<g>
    <defs><Grad id={id + 'b'} stops={[[0, '#fff3d0', .85], [.35, '#ffe9b0', .35], [1, '#ffe9b0', 0]]} r /></defs>
    <rect width={1080} height={1920} fill="#07080c" />
    <g transform={`translate(${k * 4 * Math.sin(t * 90)},0)`}>
      <rect x={250} y={380} width={580} height={1300} fill="#24120e" /><rect x={230} y={360} width={620} height={1340} fill="none" stroke="#3a2a22" strokeWidth={30} />
      {Array.from({ length: 5 }, (_, r) => Array.from({ length: 3 }, (_, c) => <circle key={r + '-' + c} cx={340 + c * 200} cy={520 + r * 250} r={10} fill="#5a3a28" />))}
      <path d="M340,520 L540,770 L740,520 M340,770 L540,1020 L740,770 M340,1020 L540,1270 L740,1020 M340,1270 L540,1520 L740,1270" fill="none" stroke="#1a0c08" strokeWidth={5} opacity={.7} />
      <circle cx={540} cy={640} r={14} fill="#c9a24a" /><circle cx={540} cy={640} r={6} fill="#000" />
      <rect x={760} y={980} width={50} height={110} rx={10} fill="#a8883a" /><circle cx={785} cy={1060} r={10} fill="#222" />
    </g>
    {under > 0 && <rect x={260} y={1676} width={560} height={10} fill="#ffe9b0" opacity={under} />}
    <circle cx={bx} cy={900} r={520} fill={`url(#${id}b)`} opacity={beam} style={{ mixBlendMode: 'screen' }} />
    {/* пыль от ударов */}
    {hits.filter(h => h <= t && t - h < 1.2).map((h, i) => Array.from({ length: 6 }, (_, j) => <circle key={i + '-' + j} cx={300 + hash(h * 10 + j) * 480} cy={400 + (t - h) * 260 + hash(j) * 200} r={2 + hash(j + h) * 3} fill="#d8c8b0" opacity={(1 - (t - h) / 1.2) * .7} />))}
  </g>);
};
