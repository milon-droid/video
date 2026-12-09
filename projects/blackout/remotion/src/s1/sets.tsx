// «Блэкаут» с.1 v6 — декорации 2.5D: слои с параллаксом (стена · герои · стол · передний план), свет люстры, жизнь фона.
import { CookTV } from './cook';
import React, { useId } from 'react';
import { clamp, lerp, mix, noise } from '../anim';
import { Wisps } from './props';
import { Almaty, CityP } from './almaty';
import { NoodleCup } from './props';
import { PImg, usePlates } from './plates';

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
const RX0 = 420, RX1 = 1760, RCY = -390, RFY = 1150, FB = .92, FF = 80;
const Sx = (v: View) => (X: number, Y: number, f: number): [number, number] => [540 + (v.dx || 0) * f + (X - v.cx) * v.z * f, 960 + (v.dy || 0) * f + (Y - v.cy) * v.z * f];
const pts = (a: [number, number][]) => 'M' + a.map(p => p.join(',')).join(' L') + 'Z';
// v10: рисунок «на боковой стене» X = const (вешаем календарь, часы, полку): локальные оси — вглубь (f) и вниз (y); 1 px ≈ .00045 f
const sideM = (v: View, X: number, y: number, f: number, kf = .00045) => { const S = Sx(v); const [ox, oy] = S(X, y, f), [ax, ay] = S(X, y, f + .01); const zf = v.z * f;
  return `matrix(${(ax - ox) / .01 * kf},${(ay - oy) / .01 * kf},0,${zf},${ox},${oy})`; };
// коробка мебели: передняя грань — плоскость f1 (рисуем как слой), видимые боковины/верх — по точкам
const Box: React.FC<{ v: View; x0: number; x1: number; y0: number; y1: number; f0: number; f1: number; side: string; top: string; front?: React.ReactNode; fill?: string; rot?: number }> = ({ v, x0, x1, y0, y1, f0, f1, side, top, front, fill }) => {
  const S = Sx(v); const L = S(x0, y0, f1)[0] > S(x0, y0, f0)[0], R = S(x1, y0, f1)[0] < S(x1, y0, f0)[0], T = S(x0, y0, f1)[1] > S(x0, y0, f0)[1];
  return (<g>
    {L && <path d={pts([S(x0, y0, f0), S(x0, y0, f1), S(x0, y1, f1), S(x0, y1, f0)])} fill={side} />}
    {R && <path d={pts([S(x1, y0, f0), S(x1, y0, f1), S(x1, y1, f1), S(x1, y1, f0)])} fill={side} />}
    {T && <path d={pts([S(x0, y0, f0), S(x1, y0, f0), S(x1, y0, f1), S(x0, y0, f1)])} fill={top} />}
    {fill && <path d={pts([S(x0, y0, f1), S(x1, y0, f1), S(x1, y1, f1), S(x0, y1, f1)])} fill={fill} />}
    {front && <Layer v={v} f={f1}>{front}</Layer>}
  </g>); };

const Room: React.FC<{ v: View; dk: (c: string) => string; id: string; dark: number; city: boolean }> = ({ v, dk, id, dark, city }) => {
  const S = Sx(v); const fs = [FB, .96, 1.01, 1.07, 1.15, 1.26, 1.42, 1.66, 2.05, 2.7, 4, 7];
  const wall = (X: number, sgn: number) => (<g>
    <path d={pts([S(X, RCY, FB), S(X, RFY, FB), S(X, RFY, FF), S(X, RCY, FF)])} fill={`url(#${id}side${sgn})`} />
    <path d={pts([S(X, 880, FB), S(X, RFY, FB), S(X, RFY, FF), S(X, 880, FF)])} fill={dk('#6a4230')} />
    <path d={`M${S(X, 880, FB)} L${S(X, 880, FF)}`} stroke={dk('#a8774f')} strokeWidth={8} />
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
    <path d={pts([S(650, RFY, 1.04), S(1650, RFY, 1.04), S(1650, RFY, 1.2), S(650, RFY, 1.2)])} fill={dk('#7a2a2a')} opacity={.85} />
    <path d={pts([S(690, RFY, 1.05), S(1610, RFY, 1.05), S(1610, RFY, 1.19), S(690, RFY, 1.19)])} fill="none" stroke={dk('#d9a85a')} strokeWidth={5} />
    <path d={pts([S(900, RFY, FB), S(1400, RFY, FB), S(1480, RFY, 1.2), S(820, RFY, 1.2)])} fill={city ? '#9fb8ff' : '#ffd9a0'} opacity={.07 * (1 - dark * .5)} />
    <path d={pts([S(600, RFY, .98), S(1700, RFY, .98), S(1800, RFY, 1.3), S(500, RFY, 1.3)])} fill="#ffcf8a" opacity={.1 * (1 - dark)} />
    {wall(RX0, -1)}{wall(RX1, 1)}
    <path d={`M${S(RX0, RCY, FB)} L${S(RX0, RFY, FB)} M${S(RX1, RCY, FB)} L${S(RX1, RFY, FB)}`} stroke="#1a0e08" strokeWidth={4} opacity={.45} />
  </g>);
};

// стол — коробка по точкам S: столешница с клеёнкой, кромка, ножки; дошираки стоят на столешнице
const TABLE = { x0: 720, x1: 1580, fb: 1.065, ff: 1.16, y: 760 }; // v16b: стол, стулья и коврик — на .04 вперёд («холодос не открыть»)
const Table3: React.FC<{ v: View; dk: (c: string) => string; id: string; t: number; boxes: number; spill: number; tr: number; under?: React.ReactNode; noPuddle?: boolean }> = ({ v, dk, id, t, boxes, spill, tr, under, noPuddle }) => {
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
    {under}{/* v17: предметы на столе за стаканами (записка Алихана) */}
    {Array.from({ length: boxes }, (_, i) => { const f = cupF[i % 3], X = cupX[i % 3]; const [bx0, by] = S(X, y - (spill ? Math.sin(t * 53 + i) * 2.5 * spill : 0), f); const bx = bx0 + (spill ? Math.sin(t * 47 + i * 2) * 5 * spill * v.z : 0); /* v18d: «не прыжок, а тряска» */ const k = v.z * f;
      const [, ty] = S(X, y - 10, f - .012); const rim = Math.max(4, Math.abs(by - ty) * 1.6);
      return (<g key={i} transform={`translate(${bx},${by - 50 * k})`}><NoodleCup t={t + i} k={k * .224} fork={i % 3 === 1} dk={dk} />{/* V4: вилка стоит в стакане Беки, в руке её нет */}</g>); })}
    {spill > 0 && !noPuddle && (() => { const [sx, sy] = S((x0 + x1) / 2, y, ff - .03); return <ellipse cx={sx} cy={sy} rx={90 * v.z} ry={20 * v.z} fill={dk('#e8c87a')} opacity={spill} />; })()}
  </g>);
};

export type KitchenP = { noPuddle?: boolean; noTv?: boolean; t: number; v: View; dark?: number; tvOn?: React.ReactNode; tvLight?: number; swing?: number; mid?: React.ReactNode; front?: React.ReactNode; fore?: React.ReactNode;
  noTable?: boolean; boxes?: number; jetShadow?: number; monitor?: boolean; ironOn?: number; routerRed?: boolean; city?: { wave?: number; jet?: number }; spill?: number; tremble?: number; noIron?: boolean; noBoard?: boolean; ironUp?: boolean; mt?: number; ironX?: number; under?: React.ReactNode };
// v16b: до переключения на новости по телику идёт кулинарное шоу (S1 выставляет время ролика)
export let KTV: number | null = null; export const setKtv = (x: number | null) => { KTV = x; };
export const Kitchen: React.FC<KitchenP> = ({ t, v: vOld, dark = 0, tvOn: tvOn0, tvLight: tvL0 = 0, swing = 0, mid, front, fore, noTable, boxes = 3, jetShadow = 0, monitor = true, ironOn = 1, routerRed, city, spill = 0, tremble = 0, noIron, noBoard, ironUp = true, noTv, mt, ironX, under, noPuddle }) => { usePlates(['city-lit.jpg', 'city-blackout.jpg']);
  const tvOn = tvOn0 ?? (KTV != null && dark < .5 ? <CookTV t={KTV} /> : undefined); const tvLight = tvOn0 ? tvL0 : tvOn ? Math.max(tvL0, .35) : tvL0;
  const id = useId().replace(/:/g, ''); const v = K2N(vOld); const dk = (c: string) => mix(c, '#04060c', dark * .9);
  const sw = Math.sin(t * 2.4) * swing; const tr = tremble ? Math.sin(t * 61) * tremble * v.z * 6 : 0;
  const W0 = 820, W1 = 1300, WY0 = -60, WY1 = 700; // окно
  return (<g>
    <defs>
      <Grad id={id + 'wall'} stops={[[0, dk('#d9ad80')], [1, dk('#a87a56')]]} />
      <pattern id={id + 'wp'} width={64} height={88} patternUnits="userSpaceOnUse"><path d="M32,8 q11,16 0,32 q-11,16 0,32" fill="none" stroke={dk('#b88a62')} strokeWidth={2.4} opacity={.7} /><circle cx={0} cy={44} r={4} fill={dk('#c49870')} /><circle cx={64} cy={44} r={4} fill={dk('#c49870')} /></pattern>
      <Grad id={id + 'lamp'} stops={[[0, '#ffd89a', .5 * (1 - dark)], [.5, '#ffb35a', .15 * (1 - dark)], [1, '#ff9a40', 0]]} r />
      <Grad id={id + 'table'} stops={[[0, dk('#eee8d8')], [1, dk('#c9bea6')]]} />
      <pattern id={id + 'oil'} width={70} height={70} patternUnits="userSpaceOnUse" patternTransform={`scale(${v.z * 1.07})`}><rect width={70} height={70} fill={`url(#${id}table)`} /><g opacity={(1 - dark * .8) * .55}><rect x={0} y={0} width={35} height={70} fill="#c9b48a" opacity={.35} /><rect x={0} y={0} width={70} height={35} fill="#c9b48a" opacity={.35} /><path d="M0,.5 L70,.5 M.5,0 L.5,70" stroke="#a8926a" strokeWidth={1.5} opacity={.5} /></g></pattern>
      <Grad id={id + 'tvl'} stops={[[0, '#8fb0ff', tvLight * .5], [1, '#8fb0ff', 0]]} r />
      <pattern id={id + 'rug'} width={90} height={90} patternUnits="userSpaceOnUse"><rect width={90} height={90} fill={dk('#7a1420')} /><path d="M45,8 L78,45 L45,82 L12,45Z" fill={dk('#b8322a')} /><path d="M45,24 L62,45 L45,66 L28,45Z" fill={dk('#e8c46a')} /><path d="M45,36 L54,45 L45,54 L36,45Z" fill={dk('#1a2a5a')} /></pattern>
    </defs>
    <Room v={v} dk={dk} id={id} dark={dark} city={!!city} />
    {/* задняя стена */}
    <Layer v={v} f={FB}>
      <rect x={RX0} y={RCY} width={RX1 - RX0} height={RFY - RCY} fill={`url(#${id}wall)`} /><rect x={RX0} y={RCY} width={RX1 - RX0} height={RFY - RCY} fill={`url(#${id}wp)`} />
      <rect x={RX0} y={RCY} width={RX1 - RX0} height={50} fill={dk('#efe3cc')} /><rect x={RX0} y={RCY + 50} width={RX1 - RX0} height={8} fill={dk('#7a5a40')} opacity={.5} />
      <rect x={RX0} y={880} width={RX1 - RX0} height={270} fill={dk('#7a4e36')} /><rect x={RX0} y={872} width={RX1 - RX0} height={16} fill={dk('#a8774f')} />
      {/* v11: филёнки только на задней стене, не вылезают за угол */}{Array.from({ length: 8 }, (_, i) => <rect key={'pn' + i} x={RX0 + 16 + i * 153} y={912} width={125} height={200} rx={5} fill="none" stroke={dk('#5e3a26')} strokeWidth={5} />)}
      <rect x={RX0} y={RFY - 30} width={RX1 - RX0} height={30} fill={dk('#3a2418')} />
      {/* окно: откос (глубина проёма), рама, город */}
      <path d={`M${W0 - 40},${WY0 - 40} L${W1 + 40},${WY0 - 40} L${W1},${WY0} L${W0},${WY0}Z`} fill={dk('#cfc2a8')} /><path d={`M${W0 - 40},${WY0 - 40} L${W0},${WY0} L${W0},${WY1} L${W0 - 40},${WY1 + 30}Z`} fill={dk('#e2d6bc')} />
      <path d={`M${W1 + 40},${WY0 - 40} L${W1},${WY0} L${W1},${WY1} L${W1 + 40},${WY1 + 30}Z`} fill={dk('#b8aa90')} />
      <svg x={W0} y={WY0} width={W1 - W0} height={WY1 - WY0} viewBox={`0 0 ${W1 - W0} ${WY1 - WY0}`}><CityView t={t} w={W1 - W0} h={WY1 - WY0} dark={city ? 0 : dark} wave={city?.wave ?? -1} jet={city?.jet ?? -1} pan={(v.dx || 0) * -.3 + (v.cx - 1150) * -.15} />{/* v16c: «две фотки одного окошка — в чём разница? Я уже говорил»: в кухонном окне тот же вид, что в кадре «смотрят в окно» (city-lit) */}
        {!city && <><PImg src="city-lit.jpg" w={W1 - W0} h={WY1 - WY0} o={1 - dark} x={0} y={0} /><PImg src="city-blackout.jpg" w={W1 - W0} h={WY1 - WY0} o={dark} /></>}</svg>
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
      {/* часы — над холодильником, у потолка, отдельно от шторы */}
      {/* v11b: настенные часы подробно — деревянный обод с фаской, циферблат с минутными рисками и цифрами, надпись, фигурные стрелки, красная секундная, стекло с бликом, тень на стене */}
      {(() => { const mn = 59 + t / 60, hr = 7 + mn / 60, sec = (t * 6) % 360; const hand = (deg: number, L: number, w: number, c: string) => <path transform={`rotate(${deg})`} d={`M${-w * .5},10 L${-w},${-L * .35} L0,${-L} L${w},${-L * .35} L${w * .5},10Z`} fill={c} />;
        return <g transform="translate(1628,-250)"><circle r={60} cx={6} cy={8} fill="#000" opacity={.25} />
          <circle r={60} fill={dk('#6a4430')} /><circle r={60} fill="none" stroke={dk('#8a5c40')} strokeWidth={4} /><circle r={52} fill={dk('#4a2c1c')} />
          <circle r={48} fill={dk('#f7f1e3')} /><circle r={48} fill="none" stroke={dk('#d8ccb4')} strokeWidth={2} />
          {Array.from({ length: 60 }, (_, i) => <path key={i} transform={`rotate(${i * 6})`} d={i % 5 ? 'M0,-44 L0,-41' : 'M0,-45 L0,-37'} stroke="#2a2420" strokeWidth={i % 5 ? 1 : 2.6} />)}
          {[12, 3, 6, 9].map((n, i) => { const q = i * Math.PI / 2; return <text key={n} x={Math.sin(q) * 29} y={-Math.cos(q) * 29 + 4.5} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={12} fill="#2a2420">{n}</text>; })}
          <text y={16} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={6} letterSpacing={1} fill="#8a1a1a">МАЯК</text>
          {hand(hr * 30, 24, 4, '#1e1a18')}{hand(mn * 6, 36, 3, '#1e1a18')}
          <g transform={`rotate(${sec})`}><path d="M0,10 L0,-40" stroke="#c42a2a" strokeWidth={1.4} /><circle cy={-30} r={2.2} fill="#c42a2a" /></g>
          <circle r={4} fill="#c9a050" /><circle r={1.6} fill="#fff" opacity={.8} />
          <path d="M-36,-26 A44,44 0 0,1 10,-44 A40,40 0 0,0 -30,-20Z" fill="#fff" opacity={.35} /><circle r={48} fill="#fff" opacity={.04} /></g>; })()}
      {/* свет люстры и телевизора на стене */}
      <ellipse cx={1150 + sw * 30} cy={200} rx={900} ry={800} fill={`url(#${id}lamp)`} />
      {tvLight > 0 && <ellipse cx={1650} cy={300} rx={800} ry={700} fill={`url(#${id}tvl)`} />}
    </Layer>
    {/* v11: ковёр на левой стене, в перспективе стены (каждая точка — на плоскости X=RX0), вплотную к стене; чуть левее прежнего */}
    {(() => { const S = Sx(v); const F0 = .99, F1 = 1.16, Y0 = -260, Y1 = 380; const M = (u: number, w: number) => S(RX0 + 1, lerp(Y0, Y1, w), lerp(F0, F1, u));
      const Q = (u0: number, w0: number, u1: number, w1: number) => pts([M(u0, w0), M(u1, w0), M(u1, w1), M(u0, w1)]);
      const Dm = (u: number, w: number, du: number, dw: number) => pts([M(u, w - dw), M(u + du, w), M(u, w + dw), M(u - du, w)]);
      return (<g>
        <path d={Q(0, 0, 1, 1)} fill={dk('#1a2a5a')} /><path d={Q(.05, .035, .95, .965)} fill={dk('#e8c46a')} /><path d={Q(.07, .05, .93, .95)} fill={dk('#8e1b24')} />
        {[.2, .5, .8].map(w => <g key={w}><path d={Dm(.5, w, .3, .12)} fill={dk('#1a2a5a')} /><path d={Dm(.5, w, .22, .085)} fill={dk('#e8c46a')} /><path d={Dm(.5, w, .12, .045)} fill={dk('#b3262e')} /></g>)}
        {Array.from({ length: 9 }, (_, i) => [.15, .85].map(u => <path key={i + '' + u} d={Dm(u, .1 + i * .1, .04, .02)} fill={dk('#e8c46a')} opacity={.8} />))}
        {Array.from({ length: 12 }, (_, i) => { const [x0, y0] = M(.06 + i * .08, 1), [x1, y1] = M(.06 + i * .08, 1.035); return <path key={'fr' + i} d={`M${x0},${y0} L${x1},${y1}`} stroke={dk('#e8d6a0')} strokeWidth={3} />; })}
        <path d={Q(0, 0, 1, 1)} fill="#000" opacity={.18} /></g>); })()}
    {/* v10: правый угол — боковая стена в перспективе: часы, календарь, полка с роутером */}
    {/* v11b: роутер на полке правой стены (старое место), передняя панель смотрит на зрителя */}
    {(() => { const S = Sx(v); const X = RX1, F0 = 1.0, F1 = 1.035, x0 = X - 130, x1 = X - 20, yT = 186, yB = 230;
      const noPower = dark > .6; const on = noPower ? '#2a2a2a' : routerRed ? '#ff3b3b' : '#3cff7a'; const lit = !noPower; // v11b: связь — зелёный, нет связи — красный, нет света — не горит
      return (<g>
        <path d={pts([S(X - 145, yB, .99), S(X, yB, .99), S(X, yB, 1.045), S(X - 145, yB, 1.045)])} fill={dk('#7a5236')} />
        <path d={pts([S(X - 145, yB, 1.045), S(X, yB, 1.045), S(X, yB + 10, 1.045), S(X - 145, yB + 10, 1.045)])} fill={dk('#5a3a26')} />
        <path d={pts([S(x0, yB, F0), S(x0, yB, F1), S(x0, yB + 14, F1)])} fill="none" />
        <path d={pts([S(x0 + 10, yB, F1), S(x1 + 6, yB, F1), S(x1 + 6, yB + 4, F1), S(x0 + 10, yB + 4, F1)])} fill="#000" opacity={.25} />
        {/* антенны сзади */}
        <path d={`M${S(x0 + 14, yT, F0 + .01)} L${S(x0 + 6, yT - 56, F0 + .01)} M${S(x1 - 14, yT, F0 + .01)} L${S(x1 - 6, yT - 56, F0 + .01)}`} stroke={dk('#d8d3c8')} strokeWidth={5 * v.z} strokeLinecap="round" />
        {/* верх, левый бок, перед */}
        <path d={pts([S(x0, yT, F0), S(x1, yT, F0), S(x1, yT, F1), S(x0, yT, F1)])} fill={dk('#ffffff')} />
        <path d={pts([S(x0, yT, F0), S(x0, yT, F1), S(x0, yB, F1), S(x0, yB, F0)])} fill={dk('#cfcabf')} />
        <path d={pts([S(x0, yT, F1), S(x1, yT, F1), S(x1, yB, F1), S(x0, yB, F1)])} fill={dk('#f1eee7')} />
        <path d={pts([S(x0, yT, F1), S(x1, yT, F1), S(x1, yT + 6, F1), S(x0, yT + 6, F1)])} fill="#fff" opacity={.5} />
        {[0, 1, 2, 3].map(i => { const [lx, ly] = S(x0 + 24 + i * 22, (yT + yB) / 2 + 4, F1); return <g key={i}><circle cx={lx} cy={ly} r={3.6 * v.z} fill={on} />{lit && <circle cx={lx} cy={ly} r={9 * v.z} fill={on} opacity={routerRed ? .25 + .15 * Math.sin(t * 6) : .3} />}</g>; })}
      </g>); })()}
    {/* у стены: стол Алихана с монитором, холодильник с телевизором */}
    <path d={pts([Sx(v)(430, 765, .926), Sx(v)(990, 765, .926), Sx(v)(990, 765, .95), Sx(v)(430, 765, .95)])} fill={dk('#8a5a38')} />
    <Layer v={v} f={.95}>
      <g transform="translate(430,765)">
        <rect x={0} y={0} width={560} height={28} fill={dk('#7a4e30')} /><rect x={0} y={28} width={560} height={8} fill={dk('#4a2e1c')} />
        <rect x={16} y={36} width={22} height={350} fill={dk('#4a3020')} /><rect x={522} y={36} width={22} height={350} fill={dk('#4a3020')} />
        <rect x={360} y={36} width={180} height={240} fill={dk('#6a4428')} /><rect x={372} y={56} width={156} height={90} rx={4} fill="none" stroke={dk('#4a2e1c')} strokeWidth={4} /><rect x={372} y={160} width={156} height={90} rx={4} fill="none" stroke={dk('#4a2e1c')} strokeWidth={4} />
        <rect x={90} y={-260} width={330} height={210} rx={12} fill="#15161b" /><rect x={102} y={-248} width={306} height={186} rx={4} fill={monitor ? '#dfe8f5' : '#07080b'} />
        {monitor && mt == null && <g fill="#3a4a6a" opacity={.85}>{Array.from({ length: 7 }, (_, i) => <rect key={i} x={118} y={-232 + i * 22} width={80 + hash(i) * 190} height={9} rx={3} />)}<text x={260} y={-80} fontFamily="JBM" fontSize={18} fill="#2b4a8a">∫ f(x)dx = F(b) − F(a)</text></g>}
        {/* v17: «монитор неанимированный»: пока Алихан работает (mt задан) — конспект прокручивается, печатается строка, мигает каретка, двигается курсор-стрелка */}
        {monitor && mt != null && (() => { const sc = (mt * 9) % 22, n = Math.floor(mt * 3); const typed = 40 + ((mt * 70) % 150); const cx = 330 + Math.sin(mt * .8) * 40, cy = -150 + Math.cos(mt * .6) * 30;
          return <g><clipPath id={`mon${id}`}><rect x={102} y={-226} width={306} height={164} /></clipPath>
            <rect x={102} y={-248} width={306} height={22} fill="#2b4a8a" /><circle cx={114} cy={-237} r={4} fill="#ff6b6b" /><circle cx={126} cy={-237} r={4} fill="#ffd25a" /><rect x={140} y={-242} width={120} height={10} rx={3} fill="#fff" opacity={.8} />
            <g clipPath={`url(#mon${id})`} fill="#3a4a6a" opacity={.85}>{Array.from({ length: 9 }, (_, i) => <rect key={i} x={118} y={-218 + i * 22 - sc} width={80 + hash(i + n) * 190} height={9} rx={3} />)}</g>
            <rect x={118} y={-84} width={typed} height={10} rx={3} fill="#1d3fa8" /><rect x={120 + typed} y={-88} width={3} height={18} fill="#111" opacity={Math.sin(mt * 12) > 0 ? 1 : 0} /></g>; })()}
        {monitor && <rect x={70} y={-280} width={370} height={250} fill="#cfe4ff" opacity={.08} />}
        <rect x={230} y={-50} width={50} height={50} fill="#15161b" /><rect x={140} y={-14} width={190} height={14} rx={6} fill="#22232a" />
        <path d="M520,0 L500,-170 L440,-210" fill="none" stroke={dk('#2a2a2a')} strokeWidth={10} /><path d="M410,-230 l60,-10 l10,40 l-60,10Z" fill={dk('#3a6a4a')} />
        {monitor && <path d="M440,-200 L380,0 L520,0Z" fill="#fff2c0" opacity={.15} />}
      </g>
    </Layer>
    {/* v10: холодильник и телевизор — коробки с боковиной и верхом */}
    <Box v={v} x0={1500} x1={1745} y0={430} y1={1150} f0={.925} f1={.985} side={dk('#bcb8ae')} top={dk('#f4f3ef')}
      front={<g transform="translate(1500,430) scale(.98,1)">
        <rect x={0} y={0} width={250} height={720} rx={18} fill={dk('#ecebe6')} /><rect x={0} y={0} width={20} height={720} rx={10} fill={dk('#d8d5cc')} /><rect x={0} y={260} width={250} height={8} fill={dk('#c6c2b8')} />
        <rect x={200} y={90} width={14} height={120} rx={7} fill={dk('#aaa59a')} /><rect x={200} y={300} width={14} height={170} rx={7} fill={dk('#aaa59a')} />
        <circle cx={190} cy={250} r={14} fill={dk('#5aa0e8')} /><rect x={60} y={430} width={40} height={50} fill={dk('#f4f4f4')} />
        <rect x={0} y={690} width={250} height={30} fill="#000" opacity={.12} />
        <g transform="translate(42,62) rotate(-3) scale(.95)"><rect width={130} height={160} fill={dk('#f7f3ea')} /><rect width={130} height={36} fill={dk('#c8202c')} /><text x={65} y={26} textAnchor="middle" fontFamily="Rub" fontWeight={800} fontSize={20} fill={dk('#fff')}>НОЯБРЬ</text>{/* v18d: в темноте не горит */}
          {Array.from({ length: 28 }, (_, i) => <rect key={i} x={10 + (i % 7) * 16} y={48 + Math.floor(i / 7) * 26} width={10} height={10} fill={dk(i === 20 ? '#c8202c' : '#999')} />)}<circle cx={65} cy={-4} r={9} fill={dk('#3a7bd5')} /></g></g>} />
    {/* v10: телевизор на угловой полке над холодильником (выше голов): коробка с боковиной */}
    <path d={pts([Sx(v)(1500, 70, .93), Sx(v)(1760, 70, .93), Sx(v)(1760, 70, 1.0), Sx(v)(1500, 70, 1.0)])} fill={dk('#7a5236')} />
    <Layer v={v} f={1.0}><rect x={1500} y={70} width={260} height={16} fill={dk('#5a3a26')} /></Layer>
    {/* v11: старый кинескопный телевизор — такой же, как на крупных планах: серебристый корпус, выпуклый экран, панель снизу, рожки */}
    {!noTv && <Box v={v} x0={1515} x1={1740} y0={-128} y1={70} f0={.92} f1={.975} side={dk('#4e5158')} top={dk('#8d9098')}
      front={<g transform="translate(1515,-128) scale(.995,1)">
        <path d="M113,-2 L-5,-52 M113,-2 L238,-56" stroke={dk('#b8bcc4')} strokeWidth={3} strokeLinecap="round" /><ellipse cx={113} cy={0} rx={18} ry={6} fill={dk('#2a2b30')} />
        <rect width={226} height={198} rx={12} fill={dk('#8a8d95')} /><rect width={226} height={4} rx={2} fill="#fff" opacity={.2} />
        <rect x={10} y={10} width={206} height={146} rx={20} fill={dk('#1c1d22')} /><rect x={17} y={16} width={192} height={134} rx={18} fill="#060709" />
        {tvOn && <svg x={17} y={16} width={192} height={134} viewBox="0 0 268 190" preserveAspectRatio="none"><defs><clipPath id={id + 'tvc'}><rect width={268} height={190} rx={24} /></clipPath></defs><g clipPath={`url(#${id}tvc)`}>{tvOn}</g></svg>}
        <rect x={17} y={16} width={192} height={134} rx={18} fill="#fff" opacity={.05} />
        {Array.from({ length: 4 }, (_, i) => <rect key={i} x={14} y={164 + i * 7} width={110} height={3} rx={1.5} fill={dk('#3a3c42')} />)}
        {[168, 200].map(cx => <circle key={cx} cx={cx} cy={177} r={10} fill={dk('#3a3c42')} />)}{tvOn && <circle cx={142} cy={177} r={11} fill="#ff2a1a" opacity={.45} style={{ filter: 'blur(3px)' }} />}<circle cx={142} cy={177} r={4.5} fill={tvOn ? '#ff4a32' : '#2a1616'} stroke={tvOn ? '#ffb0a0' : 'none'} strokeWidth={1} /></g>} />}
    {/* стул Алихана у стола */}
    <Layer v={v} f={.985}><g transform="translate(560,600)" fill={dk('#7a4a2c')}><rect x={10} y={0} width={20} height={550} /><rect x={210} y={0} width={20} height={550} /><rect x={0} y={20} width={240} height={150} rx={14} fill={dk('#8a5a3a')} />
      <rect x={0} y={300} width={240} height={22} rx={6} fill={dk('#9a6a44')} /><rect x={20} y={322} width={16} height={228} /><rect x={204} y={322} width={16} height={228} /><ellipse cx={120} cy={552} rx={150} ry={14} fill="#000" opacity={.25} /></g></Layer>
    <path d={pts([Sx(v)(560, 900, .985), Sx(v)(800, 900, .985), Sx(v)(800, 900, 1.02), Sx(v)(560, 900, 1.02)])} fill={dk('#a87650')} />
    <Layer v={v} f={1.02}><g fill={dk('#6a4026')}><rect x={560} y={900} width={240} height={20} rx={5} fill={dk('#8a5a3a')} /><rect x={572} y={920} width={18} height={230} /><rect x={770} y={920} width={18} height={230} /></g></Layer>
    {mid}
    {/* гладильная доска перед Диасом (по новой шкале: высота ≈ 0.9 м) */}
    <Layer v={v} f={1.03}>
      {!noBoard && <g transform="translate(1620,740)"><IronBoard t={t} dk={dk} ix={noIron ? null : ironX ?? (ironUp ? 95 : 190)} ironOn={ironOn > .5 && dark < .5 ? 1 : 0} up={ironUp ? 1 : 0} burn={ironUp ? 1 : 0} /></g>}
    </Layer>
    {!noTable && <Table3 v={v} dk={dk} id={id} t={t} boxes={boxes} spill={spill} tr={tr} under={under} noPuddle={noPuddle} />}{/* V4: noPuddle — «сразу растёкся, а в следующем кадре нет»: дрожь без лужи */}
    {front}
    {/* v11: люстра с объёмом — латунный купол, цепь, шар-корпус, три изогнутых рожка, матовые плафоны-тюльпаны с градиентом, хрусталь */}
    <Layer v={v} f={1.07}>
      <defs><linearGradient id={id + 'br'} x1="0" x2="1"><stop offset="0" stopColor={dk('#7a5a1e')} /><stop offset=".35" stopColor={dk('#f0d27a')} /><stop offset=".6" stopColor={dk('#c9a24a')} /><stop offset="1" stopColor={dk('#6a4a16')} /></linearGradient>
        <radialGradient id={id + 'sh'} cx=".5" cy=".75" r=".75"><stop offset="0" stopColor={dark < .5 ? '#fffbe8' : '#3a3e4a'} /><stop offset=".6" stopColor={dark < .5 ? '#ffe2a8' : '#262a34'} /><stop offset="1" stopColor={dark < .5 ? '#e8b870' : '#1a1d26'} /></radialGradient>
        <radialGradient id={id + 'gl'}><stop offset="0" stopColor="#ffe6a8" stopOpacity={.55} /><stop offset="1" stopColor="#ffb35a" stopOpacity={0} /></radialGradient></defs>
      <g transform={`translate(1150,${RCY})`}>
      <path d="M-34,0 Q0,-6 34,0 Q30,22 0,26 Q-30,22 -34,0Z" fill={`url(#${id}br)`} />
      <g transform={`rotate(${sw * 9})`}>
        {Array.from({ length: 11 }, (_, i) => <ellipse key={i} cx={0} cy={34 + i * 21} rx={i % 2 ? 3 : 6} ry={11} fill="none" stroke={dk(i % 2 ? '#b8923a' : '#d9b65a')} strokeWidth={4} />)}
        <path d="M-12,262 Q-30,280 -24,300 Q0,322 24,300 Q30,280 12,262Z" fill={`url(#${id}br)`} /><ellipse cx={0} cy={318} rx={46} ry={30} fill={`url(#${id}br)`} /><ellipse cx={-14} cy={308} rx={12} ry={7} fill="#fff" opacity={.35} />
        <path d="M-8,346 Q0,372 8,346Z" fill={`url(#${id}br)`} />
        {/* рожки: дальний (меньше, за корпусом) и два боковых */}
        {[[0, -1, .72], [-1, 1, 1], [1, 1, 1]].map(([side, front, k], i) => { const ex = side * 150 * k, ey = 300 - (front < 0 ? 20 : 0);
          const arm = `M${side * 30},${322} C${side * 80},${350} ${side * 140 * k},${350} ${ex},${ey}`;
          return (<g key={i} opacity={front < 0 ? .85 : 1}>
            <path d={arm} fill="none" stroke={dk('#5a4014')} strokeWidth={13 * k} strokeLinecap="round" /><path d={arm} fill="none" stroke={`url(#${id}br)`} strokeWidth={8 * k} strokeLinecap="round" />
            <g transform={`translate(${ex},${ey}) scale(${k})`}>
              <ellipse cx={0} cy={0} rx={18} ry={7} fill={`url(#${id}br)`} />
              {/* плафон-тюльпан раструбом вниз */}
              <path d="M-16,0 Q-26,20 -46,50 Q-30,62 -14,56 Q0,64 14,56 Q30,62 46,50 Q26,20 16,0Z" fill={`url(#${id}sh)`} stroke={dk('#c9a46a')} strokeWidth={1.5} />
              <path d="M-12,4 Q-22,22 -34,44" stroke="#fff" strokeWidth={5} opacity={.35} fill="none" strokeLinecap="round" />
              {dark < .5 && <ellipse cx={0} cy={54} rx={22} ry={6} fill="#fffbe8" opacity={.9} />}
              {dark < .5 && <circle cx={0} cy={40} r={110} fill={`url(#${id}gl)`} />}
              {[-30, 0, 30].map((dx, j) => <g key={j} transform={`translate(${dx * .9},${60 + Math.abs(dx) * .1}) rotate(${Math.sin(t * 2 + j + i) * 6 + sw * 12})`}><path d="M0,0 L0,10" stroke={dk('#e9e2f5')} strokeWidth={1.5} /><path d="M-5,10 L0,24 L5,10 L0,4Z" fill={mix('#f7f2ff', '#223', dark)} />
                {dark < .5 && <circle cx={-1} cy={14} r={2} fill="#fff" opacity={.5 + .5 * Math.sin(t * 6 + j * 2 + i)} />}</g>)}
            </g></g>); })}
      </g></g>
    </Layer>
    {fore}
    {dark > 0 && <rect x={-2000} y={-2000} width={6000} height={6000} fill="#03050b" opacity={dark * .35} />}
    <rect x={0} y={0} width={1080} height={1920} fill={`url(#${id}vig)`} />
    <defs><Grad id={id + 'vig'} stops={[[0, '#000', 0], [.6, '#000', .05], [1, '#000', .55]]} r rr={.75} cy={.42} /></defs>
  </g>);
};


// v10: гладильная доска с объёмом: верх (ткань 2 тона + кромка), X-ножки, рубашка (воротник, рукав свисает, складки), утюг, телефон плашмя.
// Координаты: (0,0) — задний левый угол верха, длина 440; ix — положение утюга по доске, phone — где лежит телефон
export const IronBoard: React.FC<{ t: number; dk?: (c: string) => string; ix?: number | null; ironOn?: number; phone?: { x: number; lit: number; vib: boolean } | null; shirt?: boolean; up?: number; burn?: number; noIron?: boolean }> = ({ t, dk = c => c, ix = 190, ironOn = 1, phone = null, shirt = true, up = 0, noIron = false, burn = 0 }) => {
  const smooth = ix == null ? 1 : ix; return (<g>
  <ellipse cx={215} cy={420} rx={240} ry={16} fill="#000" opacity={.28} />
  {/* ножки: дальняя пара темнее */}
  <g strokeLinecap="round"><path d="M110,40 L330,410 M320,40 L100,410" stroke={dk('#6c6f76')} strokeWidth={12} /><path d="M118,40 L338,410 M328,40 L108,410" stroke={dk('#a9adb5')} strokeWidth={5} opacity={.7} />
    <path d="M88,410 l28,0 M318,410 l28,0" stroke={dk('#24252a')} strokeWidth={10} /></g>
  {/* кромка (толщина) и верх */}
  <path d="M0,40 L392,36 Q456,30 452,20 L452,30 Q456,42 392,48 L0,52Z" fill={dk('#4f6f96')} />
  <path d="M0,0 L392,-4 Q462,10 452,20 Q456,30 392,36 L0,40 Q-8,20 0,0Z" fill={dk('#9ec0e2')} />
  <path d="M0,4 L392,0 Q440,8 446,16 L392,12 L0,14Z" fill="#fff" opacity={.22} />
  <path d="M10,36 L392,32" stroke={dk('#6f93bd')} strokeWidth={3} opacity={.7} />
  {shirt && <g>
    {/* рубашка: тело на доске, воротник слева, рукав свисает с передней кромки */}
    <path d="M20,6 L262,2 Q276,20 262,38 L20,42 Q6,24 20,6Z" fill={dk('#f3f5f8')} />
    <path d="M20,6 Q2,24 20,42 L44,42 Q32,24 44,6Z" fill={dk('#dfe4ec')} /><path d="M44,8 L44,40" stroke={dk('#c3cad6')} strokeWidth={3} />
    <path d="M110,38 Q104,90 118,150 L160,150 Q156,90 168,38Z" fill={dk('#e8ecf2')} /><path d="M118,150 L160,150 L161,166 L117,166Z" fill={dk('#cfd6e0')} />
    <path d="M128,60 Q132,100 128,140 M146,62 Q142,100 148,140" stroke={dk('#c9d0db')} strokeWidth={3} fill="none" />
    {[70, 120, 170, 220].map(x => <circle key={x} cx={x} cy={22} r={3} fill={dk('#c0c6d0')} />)}
    {/* неглаженая часть — складки справа от утюга */}
    {Array.from({ length: 6 }, (_, i) => { const x = 140 + i * 22; return x > smooth + 70 ? <path key={i} d={`M${x},10 q8,10 -2,18 q-8,8 4,14`} stroke={dk('#c6cdd8')} strokeWidth={3} fill="none" /> : null; })}
    {/* v11: прожог — силуэт подошвы утюга на рубашке: коричневый ореол, чёрная сердцевина, дырочки пара */}
    {burn > 0 && ix != null && <g opacity={burn} transform={`translate(${ix},0)`}>
      <path d="M-6,4 L132,1 Q168,18 134,38 L-6,40 Q-14,22 -6,4Z" fill={dk('#c08a4a')} opacity={.8} />
      <path d="M2,9 L126,7 Q152,20 126,33 L2,35 Q-4,22 2,9Z" fill={dk('#6a3410')} />
      <path d="M14,14 L112,13 Q130,21 112,28 L14,30Z" fill={dk('#2a1206')} />
      {[30, 55, 80, 100].map(x => <ellipse key={x} cx={x} cy={21} rx={3} ry={2} fill="#000" />)}
    </g>}
  </g>}
  {phone && <g transform={`translate(${phone.x + (phone.vib ? Math.sin(t * 90) * 2.5 : 0)},${8})`}>
    <ellipse cx={34} cy={34} rx={38} ry={6} fill="#000" opacity={.35} /><path d="M6,26 L62,24 L62,31 Q61,34 58,34 L9,36 Q6,36 6,33Z" fill="#2a2d36" /><path d="M8,32 L60,30" stroke="#6a7080" strokeWidth={1.2} opacity={.8} /><path d="M0,0 L54,-2 L62,24 L6,26Z" fill="#101114" stroke="#4a4f5c" strokeWidth={1.5} /><path d="M40,30.5 l6,-.2" stroke="#9aa0ad" strokeWidth={1.4} /><path d="M5,2 L50,0 L56,22 L10,23Z" fill={mix('#1a1d26', '#d6e9ff', phone.lit)} /><path d="M9,5 L48,4 L50,10 L11,11Z" fill="#3a7bd5" opacity={phone.lit} /><path d="M8,4 L30,3 L20,20 L11,21Z" fill="#fff" opacity={.12} />
    {phone.lit > 0 && <ellipse cx={30} cy={12} rx={60} ry={22} fill="#9cc8ff" opacity={.18 * phone.lit} />}</g>}
  {ix != null && !noIron && <g transform={`translate(${ix},-30) rotate(${-86 * up} 0 36) translate(0,${-4 * up})`}>
    {/* утюг: подошва, корпус, прозрачный бак, ручка, регулятор, провод */}
    <path d="M-30,10 Q-60,-30 -120,-60" stroke={dk('#2a2b30')} strokeWidth={5} fill="none" />
    <path d="M0,36 L128,36 Q146,30 150,22 L132,22Z" fill={dk('#c9ccd2')} /><path d="M0,30 L150,22 L150,26 Q146,34 128,40 L0,40Z" fill={dk('#8a8e96')} />
    <path d="M4,30 Q0,6 26,0 L96,-2 Q140,6 150,22 L4,30Z" fill={dk('#2f5fa8')} /><path d="M30,4 L94,2 Q122,8 134,18 L30,22Z" fill="#cfe6ff" opacity={.35} />
    <path d="M34,-2 Q44,-34 70,-36 L104,-36 Q112,-36 112,-26 L100,-2" fill="none" stroke={dk('#1f3f78')} strokeWidth={14} strokeLinecap="round" />
    <circle cx={46} cy={14} r={7} fill={dk('#e9edf3')} /><circle cx={62} cy={16} r={4} fill={ironOn > .5 ? '#ff7a3a' : '#331'} />
    {ironOn > .5 && <Wisps t={t} x={80} y={28} n={3} h={130} w={5} o={.4} speed={.7} />}
  </g>}
</g>); };


// v18: «рука не держит утюг» — утюг как предмет в кулаке (ручка в точке хвата), держит горизонт (itemUpright)
export const IronItem: React.FC<{ t: number; ironOn?: number; sc?: number; dk?: (c: string) => string }> = ({ t, ironOn = 1, sc = 1.36, dk = c => c }) => (<g transform={`scale(${sc}) translate(-72,30)`}>
    {/* утюг: подошва, корпус, прозрачный бак, ручка, регулятор, провод */}
    
    <path d="M0,36 L128,36 Q146,30 150,22 L132,22Z" fill={dk('#c9ccd2')} /><path d="M0,30 L150,22 L150,26 Q146,34 128,40 L0,40Z" fill={dk('#8a8e96')} />
    <path d="M4,30 Q0,6 26,0 L96,-2 Q140,6 150,22 L4,30Z" fill={dk('#2f5fa8')} /><path d="M30,4 L94,2 Q122,8 134,18 L30,22Z" fill="#cfe6ff" opacity={.35} />
    <path d="M34,-2 Q44,-34 70,-36 L104,-36 Q112,-36 112,-26 L100,-2" fill="none" stroke={dk('#1f3f78')} strokeWidth={14} strokeLinecap="round" />
    <circle cx={46} cy={14} r={7} fill={dk('#e9edf3')} /><circle cx={62} cy={16} r={4} fill={ironOn > .5 ? '#ff7a3a' : '#331'} />
    {ironOn > .5 && <Wisps t={t} x={80} y={28} n={3} h={130} w={5} o={.4} speed={.7} />}
</g>);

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
// v10: дверь с объёмом (откосы, тень ручки по свету фонаря), фонарь — реальный источник снизу справа (конус + пятно, мигает батарея),
// ручка дёргается (handle 0…1), удар — дверь вздрагивает; пыли минимум
export const Hallway: React.FC<{ t: number; hits: number[]; beam?: number; under?: number; handle?: number }> = ({ t, hits, beam = 1, under = 0, handle = 0 }) => {
  const id = useId().replace(/:/g, ''); const last = hits.filter(h => h <= t).pop() ?? -9; const k = Math.max(0, 1 - (t - last) * 6);
  const drop = noise('bat', t, 2.2) > .55 ? .45 : 1; const fl = beam * drop * (.94 + .06 * Math.sin(t * 31));
  const bx = 560 + Math.sin(t * 1.7) * 26 + noise('bm', t, 3) * 14, by = 900 + noise('bmy', t, 2) * 16;
  return (<g>
    <defs><Grad id={id + 'b'} stops={[[0, '#fff3d0', .8], [.35, '#ffe9b0', .3], [1, '#ffe9b0', 0]]} r />
      <linearGradient id={id + 'c'} x1="1" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#fff3d0" stopOpacity={.22} /><stop offset="1" stopColor="#fff3d0" stopOpacity={0} /></linearGradient>
      <linearGradient id={id + 'd'} x1="0" x2="1"><stop offset="0" stopColor="#2c1611" /><stop offset=".5" stopColor="#3a1d15" /><stop offset="1" stopColor="#24120e" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="#07080c" />
    {/* стена и откосы проёма (глубина) */}
    <path d="M200,330 L880,330 L850,360 L230,360Z" fill="#1c1a1f" /><path d="M200,330 L230,360 L230,1700 L200,1740Z" fill="#232127" /><path d="M880,330 L850,360 L850,1700 L880,1740Z" fill="#121116" />
    <g transform={`translate(540,1040) scale(${1 + k * .004}) translate(-540,-1040) translate(${k * 3 * Math.sin(t * 90)},0)`}>
      <rect x={250} y={380} width={580} height={1300} fill={`url(#${id}d)`} />
      {[[300, 440, 480, 520], [300, 1000, 480, 600]].map(([x, y, w, h], i) => <g key={i}><rect x={x} y={y} width={w} height={h} rx={6} fill="none" stroke="#1a0c08" strokeWidth={10} opacity={.6} /><path d={`M${x + 6},${y + h - 4} L${x + w - 4},${y + h - 4} L${x + w - 4},${y + 6}`} stroke="#5a3424" strokeWidth={4} fill="none" opacity={.5} /></g>)}
      <circle cx={540} cy={640} r={14} fill="#c9a24a" /><circle cx={540} cy={640} r={6} fill="#000" />
      {/* ручка: тень от фонаря — вверх-влево; рычаг поворачивается */}
      <g transform={`translate(785,1060) rotate(${-24 * handle})`}><rect x={-62} y={-24} width={70} height={20} rx={10} fill="#000" opacity={.45} transform="translate(-14,-16)" style={{ filter: 'blur(3px)' }} /><rect x={-62} y={-10} width={70} height={20} rx={10} fill="#c9a24a" /><rect x={-62} y={-10} width={70} height={7} rx={4} fill="#fff" opacity={.25} /></g>
      <rect x={765} y={980} width={40} height={150} rx={10} fill="#a8883a" /><circle cx={785} cy={1100} r={8} fill="#222" />
    </g>
    {under > 0 && <rect x={260} y={1676} width={560} height={10} fill="#ffe9b0" opacity={under} />}
    {/* фонарь: конус из руки снизу справа + пятно */}
    <path d={`M980,1920 L${bx - 330},${by - 280} L${bx + 360},${by + 300}Z`} fill={`url(#${id}c)`} opacity={fl * .6} style={{ mixBlendMode: 'screen', filter: 'blur(20px)' } as any} />
    {/* v17 (ТЗ: «убрать искусственный вид пятна на двери»): вместо круга — вытянутый мягкий отсвет телефонного фонаря снизу, неровный край */}
    <ellipse cx={bx + 40} cy={by + 160} rx={380} ry={640} fill={`url(#${id}b)`} opacity={fl * .5} style={{ mixBlendMode: 'screen', filter: 'blur(30px)' } as any} transform={`rotate(-12 ${bx} ${by})`} />
    {hits.filter(h => h <= t && t - h < .8).map((h, i) => Array.from({ length: 2 }, (_, j) => <circle key={i + '-' + j} cx={330 + hash(h * 10 + j) * 420} cy={420 + (t - h) * 200 + hash(j) * 120} r={2} fill="#d8c8b0" opacity={(1 - (t - h) / .8) * .5} />))}
  </g>);
};
