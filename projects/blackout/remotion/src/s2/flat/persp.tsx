// «Блэкаут» с.2 v24 (2026-12-16) — локации 2 и 3 в честной перспективе (kit.P: см, Y вниз, Z вглубь), чтобы одно место снимать
// разными камерами: общий сверху, низкий у зебры, через лобовое, сбоку. Пользователь: «из-за одной плоскости один и тот же кадр».
// Локация 2 — перекрёсток Назарбаева × Толе би (2026: посреди Толе би раскоп под LRT, оранжевые сетки, рельсы трамвая сняты;
// трамваев в Алматы нет с 2015). Пробку держит троллейбус: света нет — встал посреди полосы, штанги сорваны.
// Локация 3 — Назарбаева выше Толе би: сталинки, огромные карагачи, узкие тротуары; девочка — на дальней стороне.
import React from 'react';
import { Person, Who } from '../../s1/rig';
import { ShotP, tk } from '../common2';
import { ease, lerp, clamp, hash, P, Cam, poly, InWorld, shake } from '../kit';
import { NightSky } from './moon';
import { Tree2, Car2, CARCOL, CARKIND, Kind, DeadLightBadge } from './street2';
import { Shot, vo } from './v24';
import { TruckFront } from './Shots';

const r = hash;
type V3 = [number, number, number];
export const Q = (c: Cam, pts: V3[]) => { const p = P(c); const sn = Math.sin(c.yaw ?? 0), cs = Math.cos(c.yaw ?? 0); const dep = (q: V3) => (q[0] - c.x) * sn + (q[2] - c.z) * cs;
  const out: V3[] = []; const n = pts.length; for (let i = 0; i < n; i++) { const A = pts[i], B = pts[(i + 1) % n]; const da = dep(A) - 20, db = dep(B) - 20; if (da >= 0) out.push(A); if ((da >= 0) !== (db >= 0)) { const u = da / (da - db); out.push([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u]); } }
  return out.length < 3 ? '' : poly(out.map(q => p(...q))); };

// ── машина сзади/спереди (единицы — см, масштаб k) ──
const HGT: Record<string, number> = { camry: 145, hatch: 150, cross: 165, suv: 185, minivan: 190, lada: 140, van: 235, pickup: 180, taxi: 145, police: 150 };
export const CarRF: React.FC<{ x: number; y: number; k: number; kind?: Kind; col?: string; front?: boolean; t: number; hz?: boolean; driver?: Who; talk?: boolean; seed?: number; brake?: number }> =
  ({ x, y, k, kind = 'camry', col = '#e8e8ec', front, t, hz, driver, talk, seed = 0, brake = 1 }) => { const h = HGT[kind] ?? 150; const w = kind === 'van' ? 200 : kind === 'suv' ? 192 : 180; const tw = kind === 'van' ? 196 : kind === 'suv' || kind === 'minivan' ? 160 : 130;
  const b = -h * .52; const blink = hz && Math.sin(t * 9 + seed) > 0;
  return <g transform={`translate(${x},${y}) scale(${k})`}>
    <ellipse cx={0} cy={2} rx={w * .62} ry={10} fill="#000" opacity={.55} />
    {[-1, 1].map(d => <rect key={d} x={d * w * .36 - 14} y={-26} width={28} height={26} rx={5} fill="#0a0a0c" />)}
    <path d={`M${-w / 2},-20 L${-w / 2},${b + 10} Q${-w / 2},${b} ${-w / 2 + 12},${b} L${w / 2 - 12},${b} Q${w / 2},${b} ${w / 2},${b + 10} L${w / 2},-20Z`} fill={col} />
    <path d={`M${-w / 2 + 10},${b} L${-tw / 2},${-h + 6} Q${-tw / 2 + 4},${-h} ${-tw / 2 + 14},${-h} L${tw / 2 - 14},${-h} Q${tw / 2 - 4},${-h} ${tw / 2},${-h + 6} L${w / 2 - 10},${b}Z`} fill={col} />
    <path d={`M${-w / 2 + 22},${b - 4} L${-tw / 2 + 8},${-h + 12} L${tw / 2 - 8},${-h + 12} L${w / 2 - 22},${b - 4}Z`} fill={front ? '#121a2a' : '#0a0f1a'} />
    {front && driver && <g transform={`translate(${w * .2},${b + 12}) scale(.13)`}><Person who={driver} x={0} y={-560} s={1} t={t} expr="annoyed" talk={talk} L={{ dark: .55 }} noBody seed={seed} /></g>}
    <path d={`M${-w / 2 + 22},${b - 4} L${-tw / 2 + 8},${-h + 12} L${-tw / 2 + 40},${-h + 12} L${-w / 2 + 50},${b - 4}Z`} fill="#fff" opacity={.08} />
    <path d={`M${-w / 2},-20 L${-w / 2},${b + 10} Q${-w / 2},${b} ${-w / 2 + 12},${b} L${w / 2 - 12},${b} Q${w / 2},${b} ${w / 2},${b + 10} L${w / 2},-20Z`} fill="url(#c2Shade)" />
    {kind === 'taxi' && <rect x={-30} y={-h - 18} width={60} height={18} rx={4} fill="#f0c020" />}
    {front ? <g>
      <rect x={-w * .22} y={b + 18} width={w * .44} height={22} rx={6} fill="#14161c" />
      {/* v38 фары (автор: «светят плоско, просто круг»): корпус-линза с отражателем, горячее ядро, ореол, горизонтальный блик, пятно света на асфальте */}
      {[-1, 1].map(d => { const hx = d * w * .3; return <g key={d}>
        <ellipse cx={hx} cy={b + 150} rx={150} ry={34} fill="url(#fCold)" opacity={.35} />
        <circle cx={hx} cy={b + 22} r={110} fill="url(#fCold)" opacity={.32} />
        <path d={`M${hx - 30},${b + 10} q30,-8 60,0 l-4,26 q-26,6 -52,0z`} fill="#3a4050" /><path d={`M${hx - 25},${b + 13} q25,-6 50,0 l-3,19 q-22,5 -44,0z`} fill="#dfe8ff" />
        <ellipse cx={hx + d * 6} cy={b + 22} rx={11} ry={7} fill="#fff" /><circle cx={hx} cy={b + 22} r={46} fill="url(#fCold)" opacity={.85} />
        <ellipse cx={hx} cy={b + 22} rx={170} ry={4} fill="#eef3ff" opacity={.45} /><ellipse cx={hx} cy={b + 22} rx={60} ry={2} fill="#fff" opacity={.8} /></g>; })}
      <rect x={-24} y={-40} width={48} height={14} fill="#e8eaee" />
    </g> : <g>
      {[-1, 1].map(d => <g key={d}><rect x={d * w * .38 - 18} y={b + 12} width={36} height={18} rx={4} fill={brake ? '#ff2a1a' : '#8a1a1a'} /><circle cx={d * w * .38} cy={b + 20} r={44 + brake * 20} fill="url(#fRed)" opacity={.35 + brake * .45} /></g>)}
      <rect x={-24} y={b + 30} width={48} height={14} fill="#e8eaee" />
    </g>}
    {blink && [-1, 1].map(d => <g key={d}><rect x={d * w * .44 - 12} y={b + 18} width={24} height={14} rx={4} fill="#ffc060" /><circle cx={d * w * .44} cy={b + 26} r={40} fill="#ffa030" opacity={.35} /><ellipse cx={d * w * .44} cy={b + 26} rx={70} ry={3} fill="#ffd090" opacity={.5} /></g>)}
    <rect x={-w / 2} y={-h} width={w} height={h} fill="#050814" opacity={.15} />
  </g>; };
// троллейбус сзади: зелёный, штанги сорваны (висят), аварийка
const TrolleyRear: React.FC<{ x: number; y: number; k: number; t: number; front?: boolean; bus?: string }> = ({ x, y, k, t, front, bus }) => <g transform={`translate(${x},${y}) scale(${k})`}>
  <ellipse cx={0} cy={2} rx={160} ry={12} fill="#000" opacity={.6} />
  <rect x={-127} y={-320} width={254} height={300} rx={14} fill="#1f8a4a" /><rect x={-127} y={-320} width={254} height={36} rx={10} fill="#e8eaee" />
  <rect x={-110} y={-270} width={220} height={130} rx={8} fill="#0a1018" /><rect x={-110} y={-270} width={220} height={130} rx={8} fill="url(#c2Win)" opacity={.4} />
  {front ? <rect x={-60} y={-312} width={120} height={22} fill="#0a0a0e" /> : <text x={0} y={-90} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={40} fill="#f4f0e4">{bus ?? '12'}</text>}
  {[-1, 1].map(d => <g key={d}><rect x={d * 100 - 14} y={-70} width={28} height={30} rx={4} fill={Math.sin(t * 9) > 0 ? '#ffa030' : '#5a3a10'} /><circle cx={d * 100} cy={-56} r={40} fill="#ffa030" opacity={Math.sin(t * 9) > 0 ? .5 : 0} /></g>)}
  <rect x={-127} y={-40} width={254} height={20} fill="#14603a" />{[-1, 1].map(d => <rect key={d} x={d * 90 - 18} y={-26} width={36} height={26} rx={5} fill="#0a0a0c" />)}
  {/* штанги: опущены набок, одна задралась в сторону от провода */}
  {!bus && <g><rect x={-60} y={-336} width={120} height={16} fill="#3a3e46" />
  <path d="M-30,-330 L-200,-470 M30,-330 L240,-380" stroke="#1a1c22" strokeWidth={7} strokeLinecap="round" /></g>}
  {bus && <rect x={-127} y={-300} width={254} height={14} fill="#c8e038" opacity={.8} />}
  <rect x={-127} y={-320} width={254} height={300} fill="#050814" opacity={.2} />
</g>;

// ── мир локации 2: Толе би (смотрим вдоль неё), поперёк — Назарбаева (Z 3000…5000) ──
export type Item = { z: number; el: React.ReactNode };
export const ROAD = 1400, WALK = 2150;
const STALIN_COLS = ['#a8906a', '#9a8a78', '#b09a74', '#8e8478', '#a48a6c', '#98806e'];
const SIGNS = ['ДӘРІХАНА', 'КОФЕ', 'БАНК', 'ӨНІМДЕР', 'ОПТИКА', 'ГҮЛДЕР', 'НОТАРИУС'];
const STREET_COLS = ['#8e7e6a', '#7e7062', '#968670', '#706862', '#887662', '#7c7468'];
export const Facade: React.FC<{ c: Cam; x: number; z0: number; z1: number; h: number; col: string; seed: number; t: number; shop?: string; stalin?: boolean; trim?: string }> = ({ c, x, z0, z1, h, col, seed, t, shop, stalin, trim = '#e4d8c0' }) => {
  const p = P(c); const sd = Math.sign(x); const fl = Math.floor(h / 320); const n = Math.max(1, Math.round((z1 - z0) / (stalin ? 420 : 340)));
  if (z1 < c.z + 50) return null; const za = Math.max(z0, c.z + 60); const far = z0 > 25000;
  const win: React.ReactNode[] = [];
  if (!far) for (let f = 0; f < fl; f++) for (let i = 0; i < n; i++) { const zz0 = z0 + (i + .28) * (z1 - z0) / n, zz1 = z0 + (i + .72) * (z1 - z0) / n; if (zz0 < c.z + 80) continue; const y0 = -(f * 320 + 110), y1 = y0 - (stalin ? 190 : 150); const id = seed * 131 + f * 17 + i;
    const balc = !stalin && i % 3 !== 1 && f > 0 && r(id) > .4; const cand = r(id + 5) < (stalin ? .1 : .05);
    win.push(<g key={f + '-' + i}>{stalin && <path d={Q(c, [[x - sd * 6, y0 + 28, zz0 - 34], [x - sd * 6, y1 - 40, zz0 - 34], [x - sd * 6, y1 - 40, zz1 + 34], [x - sd * 6, y0 + 28, zz1 + 34]])} fill={trim} opacity={.4} />}
      <path d={Q(c, [[x, y0, zz0], [x, y1, zz0], [x, y1, zz1], [x, y0, zz1]])} fill="#0a0e18" />
      <path d={Q(c, [[x, y0, zz0], [x, y1, zz0], [x, y1, zz1], [x, y0, zz1]])} fill="url(#fGlass)" opacity={.55} />
      {balc && <path d={Q(c, [[x - sd * 90, y0 + 30, zz0 - 40], [x - sd * 90, y1 + 50, zz0 - 40], [x - sd * 90, y1 + 50, zz1 + 40], [x - sd * 90, y0 + 30, zz1 + 40]])} fill={['#d8d2c0', '#b8c4c8', '#e0d4b8', '#a8b8a0'][id % 4]} opacity={.9} />}
      {cand && (() => { const [a, b, k] = p(x, (y0 + y1) / 2, (zz0 + zz1) / 2); return <circle cx={a} cy={b} r={Math.max(3, 40 * k)} fill="url(#fWarm)" />; })()}</g>); }
  return <g>
    <path d={Q(c, [[x, 0, za], [x, -h, za], [x, -h, z1], [x, 0, z1]])} fill={col} />
    <path d={Q(c, [[x, 0, za], [x, -h, za], [x, -h, z1], [x, 0, z1]])} fill={stalin ? 'url(#fPanel)' : 'url(#fPanel)'} opacity={.6} />
    {stalin && <path d={Q(c, [[x - sd * 60, -h, za], [x - sd * 60, -h - 60, za], [x - sd * 60, -h - 60, z1], [x - sd * 60, -h, z1]])} fill={col} />}
    {stalin && !far && Array.from({ length: fl }, (_, f) => <path key={'cr' + f} d={Q(c, [[x - sd * 20, -(f * 320 + 70), za], [x - sd * 20, -(f * 320 + 90), za], [x - sd * 20, -(f * 320 + 90), z1], [x - sd * 20, -(f * 320 + 70), z1]])} fill="#d8ccb4" opacity={.35} />)}
    {stalin && !far && Array.from({ length: n + 1 }, (_, i) => { const zz = z0 + i * (z1 - z0) / n; if (zz < c.z + 80) return null; return <path key={'pl' + i} d={Q(c, [[x - sd * 25, 0, zz - 30], [x - sd * 25, -h, zz - 30], [x - sd * 25, -h, zz + 30], [x - sd * 25, 0, zz + 30]])} fill="#000" opacity={.18} />; })}
    {stalin && !far && <path d={Q(c, [[x - sd * 10, 0, za], [x - sd * 10, -300, za], [x - sd * 10, -300, z1], [x - sd * 10, 0, z1]])} fill="#000" opacity={.22} />}
    {win}
    {shop && !far && <g><path d={Q(c, [[x, -20, za], [x, -260, za], [x, -260, z1], [x, -20, z1]])} fill="#0a0c14" /><path d={Q(c, [[x, -270, za], [x, -330, za], [x, -330, z1], [x, -270, z1]])} fill="#3a2a2a" />
      {shop.length > 1 && z0 > c.z + 300 && z0 < c.z + 16000 && <WallText c={c} x={x} y={-282} z={z0 + 250} L={Math.min(1600, (z1 - z0) * .6)} txt={shop} h={80} />}</g>}
    {/* торец к нам (угол квартала) */}
    {z0 > c.z + 60 && <path d={Q(c, [[x, 0, z0], [x, -h, z0], [x + sd * 1800, -h, z0], [x + sd * 1800, 0, z0]])} fill={col} />}
    {z0 > c.z + 60 && <path d={Q(c, [[x, 0, z0], [x, -h, z0], [x + sd * 1800, -h, z0], [x + sd * 1800, 0, z0]])} fill="#000" opacity={.25} />}
    {z0 > c.z + 60 && z0 < c.z + 9000 && Array.from({ length: fl * 5 }, (_, i) => { const f = Math.floor(i / 5), a0 = x + sd * (110 + (i % 5) * 340), a1 = a0 + sd * 170, y0 = -(f * 320 + 110), y1 = y0 - 190; return <g key={'te' + i}><path d={Q(c, [[a0 - sd * 26, y0 + 24, z0 - 2], [a0 - sd * 26, y1 - 30, z0 - 2], [a1 + sd * 26, y1 - 30, z0 - 2], [a1 + sd * 26, y0 + 24, z0 - 2]])} fill={trim} opacity={.3} /><path d={Q(c, [[a0, y0, z0 - 3], [a0, y1, z0 - 3], [a1, y1, z0 - 3], [a1, y0, z0 - 3]])} fill="#0f1626" /></g>; })}
    <path d={Q(c, [[x, 0, za], [x, -h - 80, za], [x, -h - 80, z1], [x, 0, z1]])} fill="#070b1c" opacity={.3 + Math.min(.4, z0 / 40000)} />
  </g>; };
export const Shop: React.FC<{ z0: number; el: React.ReactNode }> = ({ el }) => <>{el}</>; // витрина: z0 — для сортировки с домами
export const tree = (c: Cam, X: number, Z: number, t: number, seed: number, H = 900, poplar = false): Item | null => { const [x, y, k] = P(c)(X, 0, Z); if (Z < c.z + 500) return null;
  return { z: Z, el: <Tree2 key={'t' + seed} x={x} base={y} s={k * H / 520} t={t} seed={seed} poplar={poplar} leaves={.3} dark={Math.min(.5, Z / 30000)} /> }; };
const lamp = (c: Cam, X: number, Z: number): Item | null => { const p = P(c); if (Z < c.z + 80) return null; const [x, y, k] = p(X, 0, Z); const [, yt] = p(X, -900, Z); const d = -Math.sign(X);
  return { z: Z, el: <g key={'l' + X + Z}><line x1={x} y1={y} x2={x} y2={yt} stroke="#1c1e26" strokeWidth={Math.max(1, 14 * k)} /><line x1={x} y1={yt} x2={x + d * 180 * k} y2={yt + 20 * k} stroke="#1c1e26" strokeWidth={Math.max(1, 8 * k)} /><rect x={x + d * 180 * k - 30 * k} y={yt + 14 * k} width={60 * k} height={16 * k} fill="#2a2c34" /></g> }; };
export const car = (c: Cam, X: number, Z: number, i: number, t: number, front = false, over: Partial<{ kind: Kind; col: string; driver: Who; talk: boolean }> = {}): Item | null => { if (Z < c.z + 150) return null; const [x, y, k] = P(c)(X, 0, Z);
  return { z: Z, el: <CarRF key={'c' + i} x={x} y={y} k={k} kind={over.kind ?? CARKIND[(i * 7 + 3) % CARKIND.length]} col={over.col ?? CARCOL[(i * 5 + 1) % CARCOL.length]} front={front} t={t} hz={r(i + 2) > .65} seed={i} driver={over.driver} talk={over.talk} /> }; };
export const kidW = (c: Cam, X: number, Z: number, t: number, talk: boolean): Item => { const [x, y, k] = P(c)(X, 0, Z); const s = k * 118 / 1130;
  return { z: Z, el: <g key="kid"><circle cx={x} cy={y - 60 * k} r={190 * k} fill="url(#fCold)" opacity={.75} /><ellipse cx={x} cy={y} rx={160 * k} ry={30 * k} fill="url(#fCold)" opacity={.6} /><ellipse cx={x} cy={y} rx={150 * s} ry={22 * s} fill="#000" opacity={.45} />
    <Person who="kid" x={x} y={y - 1000 * s} s={s} t={t} expr="sad" talk={talk} look={[Math.sin(t * 1.5) * .6, .1]} L={{ dark: .6 }} seed={4} hx={.2}
      arms={[{ hand: [-30, 120], pose: 'fist', hint: [-1, .6] }, { hand: [30, 120], pose: 'fist', hint: [1, .6] }]} bs={{ tear: 1, brow: .8 }} /></g> }; };

// надпись на стене вдоль Z (аффинно по трём точкам) — вывески, без света: бледные
export const WallText: React.FC<{ c: Cam; x: number; y: number; z: number; L: number; txt: string; h?: number; col?: string; o?: number }> = ({ c, x, y, z, L, txt, h = 44, col = '#d8d0c0', o = .55 }) => {
  if (z < c.z + 100) return null; const p = P(c); const [ax, ay] = p(x, y, z), [bx, by] = p(x, y, z + L), [cx2, cy2] = p(x, y - h, z); const LL = txt.length * 30;
  return <text transform={`matrix(${(bx - ax) / LL},${(by - ay) / LL},${(ax - cx2) / 40},${(ay - cy2) / 40},${ax},${ay})`} x={0} y={0} fontFamily="Mont" fontWeight={900} fontSize={44} textLength={LL} lengthAdjust="spacingAndGlyphs" fill={col} opacity={o}>{txt}</text>; };
// коробка в мире: видимые грани (выпуклая — порядок не важен); x0<x1, yt<yb (Y вниз), z0<z1
type Box = [number, number, number, number, number, number];
export const boxF = (c: Cam, b: Box, col: string, key: string, sh = .28): React.ReactNode => { const [x0, x1, yt, yb, z0, z1] = b; const f: React.ReactNode[] = [];
  const face = (k: string, pts: V3[], o: number) => { const d = Q(c, pts); if (d) { f.push(<path key={k} d={d} fill={col} />); if (o) f.push(<path key={k + 's'} d={d} fill="#000" opacity={o} />); } };
  if (c.z < z0) face('f', [[x0, yb, z0], [x0, yt, z0], [x1, yt, z0], [x1, yb, z0]], sh * .4);
  if (c.z > z1) face('b', [[x0, yb, z1], [x0, yt, z1], [x1, yt, z1], [x1, yb, z1]], sh * .4);
  if (c.x < x0) face('l', [[x0, yb, z0], [x0, yt, z0], [x0, yt, z1], [x0, yb, z1]], sh);
  if (c.x > x1) face('r', [[x1, yb, z0], [x1, yt, z0], [x1, yt, z1], [x1, yb, z1]], sh);
  if (c.y < yt) face('t', [[x0, yt, z0], [x1, yt, z0], [x1, yt, z1], [x0, yt, z1]], -0);
  return <g key={key}>{f}</g>; };
// Здание Казпотребсоюза (1957, Толе би / Назарбаева): розовое, белые тяги, угловая башня в 3 яруса с балюстрадами и зелёным шпилем.
// sd — сторона улицы, zc — угол квартала (от перекрёстка). Ночью без света — розовый под луной, шпиль силуэтом на небе.
const PINK = '#a8848a', PINK2 = '#94727a', WHITE = '#cfc8c0', SPIRE = '#2e6a50';
export const Kazpotreb: React.FC<{ c: Cam; sd: number; zc: number }> = ({ c, sd, zc }) => { const xi = sd * (WALK + 50), W = 1150; const X = (a: number, b: number): [number, number] => { const u = xi + sd * a, v = xi + sd * b; return [Math.min(u, v), Math.max(u, v)]; };
  const tier = (ins: number, yt: number, yb: number, col: string, k: string) => { const [x0, x1] = X(ins, W - ins); return boxF(c, [x0, x1, yt, yb, zc + ins, zc + W - ins], col, k); };
  const p = P(c); const [cx0, cx1] = X(W / 2, W / 2); const cxm = (cx0 + cx1) / 2, czm = zc + W / 2;
  const top = p(cxm, -4500, czm); const base = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => p(cxm + a * 130, -3250, czm + b * 130)); const xs = base.map(q => q[0]);
  const win = (f: number, n: number, ins: number, yb: number, hh: number) => Array.from({ length: n }, (_, i) => { const z0 = zc + ins + (i + .3) * (W - 2 * ins) / n, z1 = zc + ins + (i + .7) * (W - 2 * ins) / n; const xx = xi + sd * ins - sd * 4;
    return <path key={'w' + f + i} d={Q(c, [[xx, yb, z0], [xx, yb - hh, z0], [xx, yb - hh - 30, (z0 + z1) / 2], [xx, yb - hh, z1], [xx, yb, z1]])} fill="#0a0e18" opacity={.9} />; });
  const winF = (f: number, n: number, ins: number, yb: number, hh: number) => Array.from({ length: n }, (_, i) => { const [x0, x1] = X(ins, W - ins); const a = x0 + (i + .3) * (x1 - x0) / n, b = x0 + (i + .7) * (x1 - x0) / n; const zz = zc + ins - 4;
    return <path key={'v' + f + i} d={Q(c, [[a, yb, zz], [a, yb - hh, zz], [(a + b) / 2, yb - hh - 30, zz], [b, yb - hh, zz], [b, yb, zz]])} fill="#0a0e18" opacity={.9} />; });
  return <g>
    {tier(0, -1700, 0, PINK, 't0')}{tier(-30, -1770, -1700, WHITE, 'c0')}
    {[0, 1, 2].map(f => <g key={f}>{win(f, 3, 0, -260 - f * 480, 260)}{winF(f, 3, 0, -260 - f * 480, 260)}</g>)}
    {tier(160, -2380, -1770, PINK2, 't1')}{win(5, 2, 160, -1950, 300)}{winF(5, 2, 160, -1950, 300)}
    {tier(130, -2450, -2380, WHITE, 'c1')}
    {tier(300, -2900, -2450, WHITE, 't2')}{win(6, 1, 300, -2560, 260)}{winF(6, 1, 300, -2560, 260)}
    {tier(280, -2950, -2900, WHITE, 'c2')}
    {tier(400, -3250, -2950, PINK2, 't3')}
    {/* пинакли по углам второго яруса */}
    {[[160, 160], [160, W - 160], [W - 160, 160], [W - 160, W - 160]].map(([a, b], i) => { const xx = xi + sd * a; const q0 = p(xx, -2450, zc + b), q1 = p(xx, -2700, zc + b); return <path key={'pn' + i} d={`M${q0[0] - 30 * q0[2]},${q0[1]} L${q1[0]},${q1[1]} L${q0[0] + 30 * q0[2]},${q0[1]}Z`} fill={SPIRE} />; })}
    {czm > c.z + 200 && <path d={`M${Math.min(...xs)},${Math.max(...base.map(q => q[1]))} L${top[0]},${top[1]} L${Math.max(...xs)},${Math.max(...base.map(q => q[1]))}Z`} fill={SPIRE} />}
    {czm > c.z + 200 && <path d={`M${top[0]},${top[1]} L${Math.max(...xs)},${Math.max(...base.map(q => q[1]))} L${(top[0] + Math.max(...xs)) / 2},${Math.max(...base.map(q => q[1]))}Z`} fill="#000" opacity={.3} />}
    {/* небо подсвечивает силуэт */}
    {czm > c.z + 200 && <circle cx={top[0]} cy={(top[1] + base[0][1]) / 2} r={600 * top[2]} fill="url(#fCold)" opacity={.18} />}
  </g>; };
// КБТУ (бывший Дом правительства) за Старой площадью: светлый, колоннада во всю высоту — видно только длинным фокусом вдоль Толе би
export const KBTU: React.FC<{ c: Cam; sd: number; z0: number }> = ({ c, sd, z0 }) => { const xi = sd * (WALK + 3600), L = 9000, H = 2700; const x0 = Math.min(xi, xi + sd * 3000), x1 = Math.max(xi, xi + sd * 3000);
  const cols = Array.from({ length: 12 }, (_, i) => { const z = z0 + 1800 + i * 470; return <path key={i} d={Q(c, [[xi - sd * 5, -300, z], [xi - sd * 5, -2250, z], [xi - sd * 5, -2250, z + 230], [xi - sd * 5, -300, z + 230]])} fill="#0c1020" opacity={.75} />; });
  return <g>{boxF(c, [x0, x1, -H, 0, z0, z0 + L], '#9a968e', 'kb')}{boxF(c, [x0 - 60, x1 + 60, -H - 120, -H, z0 - 60, z0 + L + 60], '#a8a49a', 'kbc')}{cols}
    {/* площадь перед ним: светлый гранит, фонари */}<path d={Q(c, [[sd * (WALK + 50), 0, z0 - 1500], [xi, 0, z0 - 1500], [xi, 0, z0 + L + 1500], [sd * (WALK + 50), 0, z0 + L + 1500]])} fill="#3a3a40" /></g>; };
// ель (вместо вырубленных в 2010–11 лиственных — на Назарбаева сажали ели)
export const fir = (c: Cam, X: number, Z: number, seed: number, H = 620): Item | null => { if (Z < c.z + 900) return null; const p = P(c); const [x, y, k] = p(X, 0, Z); const u = k * H / 800;
  const tiers = 7; const bough = (i: number) => { const yb = y - (70 + i * 100) * u, w = 210 * u * (1 - i / (tiers + 1.5)), hh = 150 * u; const n = 5; const pts: string[] = [`${x - w},${yb}`];
    for (let j = 1; j < n; j++) { const a = j / n; pts.push(`${x - w + a * w},${yb - a * hh + (j % 2 ? 10 : -6) * u + (r(seed + i * 9 + j) - .5) * 14 * u}`); }
    pts.push(`${x},${yb - hh}`); for (let j = n - 1; j >= 1; j--) { const a = j / n; pts.push(`${x + w - a * w},${yb - a * hh + (j % 2 ? 10 : -6) * u + (r(seed + i * 7 + j) - .5) * 14 * u}`); } pts.push(`${x + w},${yb}`);
    pts.push(`${x + w * .5},${yb - 14 * u}`, `${x},${yb + 6 * u}`, `${x - w * .5},${yb - 14 * u}`); return 'M' + pts.join(' L') + 'Z'; };
  return { z: Z, el: <g key={'fr' + seed}><rect x={x - 7 * k} y={y - 90 * u} width={14 * k} height={90 * u} fill="#1a1410" />
    {Array.from({ length: tiers }, (_, i) => <g key={i}><path d={bough(i)} fill={['#0f2219', '#132a1f', '#10251b'][(i + seed) % 3]} /><path d={bough(i)} fill="#9ab0d8" opacity={.06} transform={`translate(${-6 * u},${-4 * u})`} /></g>)}
    <path d={`M${x},${y - (70 + tiers * 100) * u} L${x},${y - 60 * u}`} stroke="#0a1610" strokeWidth={3 * u} /></g> }; };

// общий набор улицы: земля, раскоп LRT, фасады, деревья, фонари, провода; extra — машины/люди этой сцены
export const World2: React.FC<{ c: Cam; t: number; extra: (Item | null)[]; pit?: boolean; cross?: [number, number]; zebra?: [number, number]; badge?: number; tlight?: boolean; stalin?: boolean; wires?: boolean; kps?: number; aryk?: boolean; back?: React.ReactNode; clouds?: number; moon?: [number, number] }> =
  ({ c, t, extra, back, clouds, moon = [880, 330], pit = true, cross = [3000, 5000], zebra = [2400, 2900], tlight = true, stalin, wires = true, kps = pit ? -1 : 0, aryk = !!stalin }) => { const p = P(c); const ZF = 60000; const KZ = cross[1] + 100;
  const items: (Item | null)[] = [...extra];
  for (let z = 300; z < 30000; z += 1100) { if (z > cross[0] - 300 && z < cross[1] + 300) continue; items.push(tree(c, -ROAD - 350, z + 200, t, 200 + z / 100, stalin ? 1300 : 950, !stalin && (z / 1100) % 4 === 2)); items.push(tree(c, ROAD + 350, z + 700, t, 300 + z / 100, stalin ? 1250 : 900)); if (stalin && (z / 1100) % 2 === 1) { items.push(fir(c, -ROAD - 700, z + 750, z / 100)); if ((z / 1100) % 4 === 3) items.push(fir(c, ROAD + 700, z + 250, z / 100 + 7, 560)); } }
  for (let z = 800; z < 30000; z += 3300) { if (z > cross[0] - 300 && z < cross[1] + 300) continue; items.push(lamp(c, -ROAD - 120, z)); items.push(lamp(c, ROAD + 120, z + 1600)); }
  // светофор — один, на мачте у перекрёстка, все секции тёмные
  if (tlight) { const Z = cross[0] - 200, X = ROAD + 200; if (Z > c.z + 100) { const [x, y, k] = p(X, 0, Z), [, yt] = p(X, -620, Z); const [xa] = p(X - 900, -620, Z);
    items.push({ z: Z, el: <g key="tl"><line x1={x} y1={y} x2={x} y2={yt} stroke="#2a2c34" strokeWidth={Math.max(1, 22 * k)} /><line x1={x} y1={yt} x2={xa} y2={yt} stroke="#2a2c34" strokeWidth={Math.max(1, 14 * k)} />
      <rect x={xa - 30 * k} y={yt} width={60 * k} height={170 * k} rx={8 * k} fill="#14161c" />{[0, 1, 2].map(i => <circle key={i} cx={xa} cy={yt + (32 + i * 52) * k} r={18 * k} fill="#06070a" stroke="#2a2c34" strokeWidth={3 * k} />)}</g> }); } }
  const L = (items.filter(Boolean) as Item[]).sort((a, b) => b.z - a.z);
  const fac: React.ReactNode[] = []; let zz = 0; for (let i = 0; zz < 34000; i++) { const len = 2400 + r(i) * 2600; const z0 = zz, z1 = zz + len; zz = z1 + 120;
    if (z1 > cross[0] && z0 < cross[1]) { zz = cross[1] + 100; continue; }
    [-1, 1].forEach(sd => { if (kps && sd === kps && z1 > KZ && z0 < KZ + 28000) return; fac.push(<Facade key={i + '-' + sd} c={c} x={sd * (WALK + 50)} z0={z0} z1={z1} h={stalin ? 1500 + r(i + sd) * 300 : (r(i * 3 + sd) > .5 ? 2900 : 1700) + r(i + sd * 7) * 600} col={(stalin ? STALIN_COLS : STREET_COLS)[(i * 2 + (sd > 0 ? 1 : 0)) % STREET_COLS.length]} seed={i * 2 + sd} t={t} shop={i % 2 ? (stalin ? SIGNS[(i + (sd > 0 ? 3 : 0)) % SIGNS.length] : 'x') : undefined} stalin={stalin} />); }); }
  if (kps) { fac.push(<KBTU key="kbtu" c={c} sd={kps} z0={KZ + 15500} />); fac.push(<Facade key="kps" c={c} x={kps * (WALK + 50)} z0={KZ} z1={KZ + 11850} h={1700} col={PINK} seed={77} t={t} stalin trim={WHITE} shop="x" />); }
  const horizon = c.cy ?? 960;
  return <g>
    <g transform={`translate(0,${horizon - 1100})`}><NightSky t={t} id="w2Sky" h={1100} moon={moon} clouds={clouds} />{/* 2026-12-18 автор (ч.4 «не клеится»): эталонное небо ч.2–3 */}</g>
    {/* дальний город у горизонта */}
    {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-100 + i * 95} y={horizon - 40 - r(i) * 120} width={90} height={60 + r(i) * 120} fill="#121a30" />)}
    {back}
    <rect x={-200} y={horizon - 4} width={1480} height={1500} fill="#1a1c24" />
    <path d={Q(c, [[-WALK - 3000, 0, c.z + 20], [WALK + 3000, 0, c.z + 20], [WALK + 3000, 0, ZF], [-WALK - 3000, 0, ZF]])} fill="#2a2830" />
    <path d={Q(c, [[-ROAD, 0, c.z + 20], [ROAD, 0, c.z + 20], [ROAD, 0, ZF], [-ROAD, 0, ZF]])} fill="#1c1e26" />
    <path d={Q(c, [[-WALK - 3000, 0, cross[0]], [WALK + 3000, 0, cross[0]], [WALK + 3000, 0, cross[1]], [-WALK - 3000, 0, cross[1]]])} fill="#1c1e26" />
    {/* бордюры, разметка, зебра */}
    {[-ROAD, ROAD].map(x => <path key={x} d={Q(c, [[x - 15, 0, c.z + 20], [x + 15, 0, c.z + 20], [x + 15, 0, ZF], [x - 15, 0, ZF]])} fill="#8a8690" />)}
    {[-1050, -700, 700, 1050].map(x => Array.from({ length: 40 }, (_, i) => { const z = 200 + i * 700; if (z > cross[0] && z < cross[1]) return null; return <path key={x + '-' + i} d={Q(c, [[x - 8, 0, z], [x + 8, 0, z], [x + 8, 0, z + 300], [x - 8, 0, z + 300]])} fill="#c8c8c0" opacity={.5} />; }))}
    {Array.from({ length: 14 }, (_, i) => { const x = -ROAD + 50 + i * 200; return <path key={'zb' + i} d={Q(c, [[x, 0, zebra[0]], [x + 110, 0, zebra[0]], [x + 110, 0, zebra[1]], [x, 0, zebra[1]]])} fill="#e8e8e0" opacity={.75} />; })}
    {aryk && [-1, 1].map(sd => <g key={'ar' + sd}><path d={Q(c, [[sd * (ROAD + 90), 0, c.z + 20], [sd * (ROAD + 210), 0, c.z + 20], [sd * (ROAD + 210), 0, ZF], [sd * (ROAD + 90), 0, ZF]])} fill="#5a5a60" />
      <path d={Q(c, [[sd * (ROAD + 115), 0, c.z + 20], [sd * (ROAD + 185), 0, c.z + 20], [sd * (ROAD + 185), 0, ZF], [sd * (ROAD + 115), 0, ZF]])} fill="#08090e" />
      {Array.from({ length: 16 }, (_, j) => { const z = 1600 + j * 2200; if (z > cross[0] - 200 && z < cross[1] + 200) return null; return <path key={j} d={Q(c, [[sd * (ROAD + 70), 0, z], [sd * (ROAD + 230), 0, z], [sd * (ROAD + 230), 0, z + 160], [sd * (ROAD + 70), 0, z + 160]])} fill="#6a6a72" />; })}</g>)}
    {pit && <g>{[[Math.max(c.z + 1500, cross[1] + 400), ZF]].map(([a, b], i) => <g key={i}>
      <path d={Q(c, [[-340, 0, a], [340, 0, a], [340, 0, b], [-340, 0, b]])} fill="#4a3a2c" />
      <path d={Q(c, [[-200, 0, a], [200, 0, a], [200, 0, b], [-200, 0, b]])} fill="#2a2018" />
      {[-340, 340].map(x => <g key={x}><path d={Q(c, [[x, 0, a], [x, -180, a], [x, -180, b], [x, 0, b]])} fill="#ff7a1a" opacity={.55} /><path d={Q(c, [[x, 0, a], [x, -180, a], [x, -180, b], [x, 0, b]])} fill="url(#fenceMesh)" />
        {Array.from({ length: 40 }, (_, j) => { const z = a + 300 + j * 500; if (z > b) return null; const [px, py, k] = p(x, 0, z); const [, pt] = p(x, -190, z); return <line key={j} x1={px} y1={py} x2={px} y2={pt} stroke="#3a3a3a" strokeWidth={Math.max(1, 6 * k)} />; })}
        {/* v25: зелёные щиты стройки LRT с картинкой будущего трамвая (как на Толе би 2026) */}
        {Array.from({ length: 9 }, (_, j) => { const z = a + 1200 + j * 3100; if (z + 1400 > b || r(j + x) < .35) return null; const xx = x + Math.sign(x) * 4;
          return <g key={'h' + j}><path d={Q(c, [[xx, 0, z], [xx, -240, z], [xx, -240, z + 1400], [xx, 0, z + 1400]])} fill="#1c6a42" />
            <path d={Q(c, [[xx, -40, z + 150], [xx, -170, z + 150], [xx, -170, z + 1250], [xx, -40, z + 1250]])} fill="#cfe8e0" opacity={.55} />
            <path d={Q(c, [[xx, -60, z + 300], [xx, -140, z + 300], [xx, -140, z + 1100], [xx, -60, z + 1100]])} fill="#e8f0ec" opacity={.5} />
            <path d={Q(c, [[xx, 0, z], [xx, -240, z], [xx, -240, z + 1400], [xx, 0, z + 1400]])} fill="#050814" opacity={.35} /></g>; })}</g>)}
      {/* кучи песка в раскопе */}
      {Array.from({ length: 6 }, (_, j) => { const z = a + 900 + j * 2600; if (z > b) return null; const [px, py, k] = p(r(j + i) * 200 - 100, 0, z); return <ellipse key={j} cx={px} cy={py} rx={160 * k} ry={60 * k} fill="#7a6248" />; })}</g>)}
      <defs><pattern id="fenceMesh" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0,0 L10,10 M10,0 L0,10" stroke="#ffb060" strokeWidth=".8" opacity=".6" /></pattern></defs></g>}
    {/* фасады дальше → ближе */}
    {/* v38 (автор: «сзади должно быть по логике»): КБТУ и Казпотребсоюз рисовались поверх ближних фасадов — теперь все по дальности, дальние раньше */}
    {[...fac, kps ? <Kazpotreb key="kzp" c={c} sd={kps} zc={KZ + 11850} /> : null].filter(Boolean).sort((a: any, b: any) => (b.props.z0 ?? b.props.zc) - (a.props.z0 ?? a.props.zc))}
    {L.map(it => it.el)}
    {wires && [-700, -650, 650, 700].map(x => { const [a, b] = p(x, -680, c.z + 200), [cx2, cy2] = p(x, -680, ZF); return <line key={'w' + x} x1={a} y1={b} x2={cx2} y2={cy2} stroke="#0a0c12" strokeWidth={2} />; })}
    <rect x={-200} y={horizon - 300} width={1480} height={420} fill="url(#hz2)" />
    <defs><linearGradient id="hz2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a3458" stopOpacity="0" /><stop offset=".7" stopColor="#2a3458" stopOpacity=".55" /><stop offset="1" stopColor="#2a3458" stopOpacity="0" /></linearGradient></defs>
  </g>; };

// пробка: машины рядами во всех полосах; справа — от нас (видим стопы), слева — к нам (фары); троллейбус встал во второй полосе
export const jam = (c: Cam, t: number, z0: number, gapAt?: [number, number]): (Item | null)[] => { const out: (Item | null)[] = [];
  [[350 + 175, 0], [700 + 175, 0], [1050 + 175, 0], [-350 - 175, 1], [-700 - 175, 1], [-1050 - 175, 1], [175, 0], [-175, 1]].forEach(([X, fr], li) => { // v38: и центральные полосы (автор: «центр дороги пустой»)
    for (let j = 0; j < 26; j++) { const Z = z0 + j * 620 + r(li * 40 + j) * 180; if (gapAt && Z > gapAt[0] && Z < gapAt[1]) continue; if (li === 1 && j === 3) { const [x, y, k] = P(c)(X, 0, Z); out.push({ z: Z, el: <TrolleyRear key="tr" x={x} y={y} k={k} t={t} /> }); continue; }
      if ((li === 0 && j % 7 === 5) || (li === 4 && j % 8 === 2)) { const [x, y, k] = P(c)(X, 0, Z); out.push({ z: Z, el: <TrolleyRear key={'bs' + li + j} x={x} y={y} k={k} t={t} front={!!fr} bus={['99', '32', '2', '86'][j % 4]} /> }); continue; }
      out.push(car(c, X + (r(j + li) - .5) * 40, Z, li * 100 + j, t, !!fr)); } });
  return out; };
export const heroesW = (c: Cam, t: number, pts: [number, number][], o: { walk?: number; back?: boolean; look?: [number, number] } = {}): Item[] => (['alik', 'dias', 'beka', 'alish'] as Who[]).map((w, i) =>
  ({ z: pts[i][1], el: <InWorld key={w} c={c} who={w} X={pts[i][0]} Z={pts[i][1]} t={t} walk={o.walk} ph={i * .37} seed={i + 1} dark={.55} back={o.back} look={o.look} phone={w === 'alik' ? 1 : 0} expr="worried" /> }));
export const people = (c: Cam, t: number, n: number, seed: number, side: number): Item[] => Array.from({ length: n }, (_, i) => { const X = side * (ROAD + 250 + r(i + seed) * 450); const Z = 1500 + r(i * 3 + seed) * 9000; const w = massWho(700 + seed * 10 + i); // 2026-12-18 (ч.4 как ч.2): массовка разная и яркая
  return { z: Z, el: <InWorld key={'p' + seed + i} c={c} who={w} X={X + Math.sin(t * .6 + i) * 60} Z={Z} t={t} walk={1} ph={i * .3} seed={i + seed} dark={.45} phone={i % 3 === 0 ? 1 : 0} back={r(i + 9) > .5} /> }; });

// ── ЛОКАЦИЯ 2, кадр «cross»: низко у зебры. Наши переходят; встречная машина тормозит у самой зебры, водитель орёт через лобовое.
// m1 «Куда прёшь?! Светофор не видишь?!» → b3 «Какой светофор?!» — интерфейсом: светофоры не работают (стойка в кадре одна, не дублируем)
export const Cross24: React.FC<ShotP> = ({ t, T }) => { const m1 = vo('m1', T, t), b3 = vo('b3', T, t); const push = ease(t, m1 - .2, m1 + 1.2);
  const c: Cam = { x: lerp(450, -200, push), y: lerp(-165, -135, push), z: lerp(1750, 2250, push), f: lerp(1150, 1500, push), cx: 540, cy: lerp(1120, 1080, push), yaw: lerp(0, -.12, push) };
  const brake = ease(t, 0, .45); const carZ = lerp(4200, 3080, 1 - (1 - brake) * (1 - brake)); const [sx, sy] = shake(t, .3, .5, 8);
  const cross = [3200, 5200] as [number, number];
  const ex: (Item | null)[] = [car(c, -525, carZ, 7, t, true, { kind: 'cross', col: '#e8e8ec', driver: 'drv', talk: tk('drv', T) }),
    ...jam(c, t, 6200).filter(Boolean), ...people(c, t, 6, 3, -1), ...people(c, t, 5, 7, 1),
    ...heroesW(c, t, [[lerp(900, -250, ease(t, 0, 1.3)), 2700], [lerp(1100, -60, ease(t, 0, 1.3)), 2780], [lerp(1300, 120, ease(t, .05, 1.35)), 2660], [lerp(1500, 300, ease(t, .1, 1.4)), 2760]], { walk: t < 1.4 ? 1 : 0, look: t > m1 ? [-.6, 0] : [-.3, 0] })];
  if (t > m1 - .05 && t < b3 - .05) return <DriverCU t={t} T={T} c={c} ex={ex} cross={cross} />;
  return <Shot t={t} id="cx24" sh={[sx, sy]}><World2 c={c} t={t} extra={ex} cross={cross} zebra={[2500, 2950]} />
    <DeadLightBadge t={t} k={ease(t, b3 + .2, b3 + .5)} />
  </Shot>; };

// водитель через лобовое — крупно на его реплику (зритель видит, кто орёт); за стеклом в отражении — наши на зебре
export const DriverCU: React.FC<{ t: number; T: number; c: Cam; ex: (Item | null)[]; cross: [number, number]; bg?: React.ReactNode; hoodBg?: React.ReactNode }> = ({ t, T, c, ex, cross, bg, hoodBg }) => { const honk = Math.sin(t * 14) > .3;
  // 2026-12-18 автор (ч.4: «некачественная недетальная рисовка, слои»): было — пол-кадра пустой серый капот, стекло-трапеция без стоек,
  // рука водителя через стойку. Стало: лобовое во весь верх, стойки с уплотнителем, зеркало на ножке, торпедо и руль со спицами,
  // одна рука на руле, вторая машет внутри стекла; капот с объёмом, рёбрами и отражением улицы и луны; фары и решётка снизу.
  const WS = 'M140,430 Q540,395 940,430 L1030,1130 Q540,1160 50,1130Z';
  return <Shot t={t} id="cxdrv" hh={4}>
    <g style={{ filter: 'blur(6px)' }}>{bg ?? <World2 c={{ ...c, x: -500, z: 1400, cy: 760 }} t={t} extra={ex} cross={cross} zebra={[2500, 2950]} />}</g>
    <defs><clipPath id="dWS"><path d={WS} /></clipPath>
      <linearGradient id="dHood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c8ccd4" /><stop offset=".35" stopColor="#e6e8ee" /><stop offset="1" stopColor="#8a8e98" /></linearGradient>
      <linearGradient id="dHoodS" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity=".35" /><stop offset=".25" stopColor="#000" stopOpacity="0" /><stop offset=".75" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".4" /></linearGradient>
      <linearGradient id="dRoof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b8bcc4" /><stop offset="1" stopColor="#e2e4ea" /></linearGradient>
      <radialGradient id="dLamp" cx=".4" cy=".4" r=".7"><stop offset="0" stopColor="#fff" /><stop offset=".5" stopColor="#dfe8ff" /><stop offset="1" stopColor="#7a8ab0" /></radialGradient></defs>
    {/* крыша и стойки */}
    <path d="M60,330 Q540,290 1020,330 L1080,1180 L0,1180Z" fill="url(#dRoof)" />
    {/* v38: это такси — фонарь «ТАКСИ» на крыше с шашками и полоса шашек над стеклом */}
    <g transform="translate(540,300)"><path d="M-150,0 L-130,-90 L130,-90 L150,0Z" fill="#f2c230" stroke="#8a6a10" strokeWidth={4} /><path d="M-130,-90 L130,-90 L124,-70 L-124,-70Z" fill="#ffe27a" />
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-140 + i * 28} y={-30} width={14} height={14} fill={i % 2 ? '#111' : '#f2c230'} />)}{Array.from({ length: 10 }, (_, i) => <rect key={'b' + i} x={-126 + i * 28} y={-16} width={14} height={14} fill={i % 2 ? '#f2c230' : '#111'} />)}
      <text x={0} y={-40} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={40} fill="#1a1406">ТАКСИ</text><rect x={-170} y={0} width={340} height={14} rx={6} fill="#2a2c34" /></g>
    {Array.from({ length: 30 }, (_, i) => <rect key={'ch' + i} x={110 + i * 29} y={370 + (i % 2) * 12 - Math.abs(i - 15) * .9} width={13} height={12} fill="#14161c" opacity={i % 2 ? .9 : 0} />)}
    <path d={WS} fill="#0c1220" />
    <g clipPath="url(#dWS)"><rect x={0} y={380} width={1080} height={800} fill="#141a2a" />
      {/* салон: подголовник пассажира, задняя полка */}
      <rect x={0} y={560} width={1080} height={50} fill="#0a0e18" />
      {/* v38 (автор: «будто одноместная, не видно кто сзади — должна быть девушка»): задний диван и пассажирка между передними креслами,
          пустое пассажирское кресло слева, водитель справа (левый руль — от зрителя справа), руль перед ним */}
      <path d="M60,700 Q540,650 1020,700 L1020,860 L60,860Z" fill="#171b26" /><path d="M60,700 Q540,650 1020,700" stroke="#232838" strokeWidth={6} fill="none" />
      <Person who="taxp" x={455} y={735} s={.6} t={t} expr="shock" look={[.35, .15]} L={{ dark: .55 }} seed={9}
        arms={[{ hand: [-60, 330], pose: 'relaxed' }, { hand: [70, 260], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#dfe8ff' }]} />
      <circle cx={470} cy={800} r={120} fill="url(#fCold)" opacity={.35} />
      <path d="M150,760 Q160,700 250,690 Q340,700 350,760 L370,1010 L130,1010Z" fill="#1c202c" /><path d="M170,770 Q250,740 330,770" stroke="#2a3042" strokeWidth={4} fill="none" />
      <rect x={196} y={600} width={110} height={84} rx={30} fill="#20242f" /><rect x={236} y={680} width={10} height={20} fill="#3a3e48" /><rect x={258} y={680} width={10} height={20} fill="#3a3e48" />
      <Person who="drv" x={735} y={640} s={1.15} t={t} expr="annoyed" talk={tk('drv', T)} look={[-.35, .05]} L={{ dark: .4 }} seed={7} lean={-3}
        arms={[{ hand: [-150, 360 + (honk ? 20 : 0)], pose: 'fist', hint: [-1, .3] }, { hand: [175, 230 + Math.sin(t * 9) * 30], pose: 'open_palm', view: 'palm', hint: [1, .2] }]} />
      {/* торпедо и руль со спицами */}
      <path d="M0,1010 Q540,960 1080,1010 L1080,1180 L0,1180Z" fill="#14161c" /><path d="M0,1010 Q540,960 1080,1010" stroke="#2e323c" strokeWidth={6} fill="none" />
      <g transform="translate(720,1050)"><path d="M0,30 L-20,140" stroke="#0c0d10" strokeWidth={40} /><ellipse rx={200} ry={64} fill="none" stroke="#0c0d10" strokeWidth={28} /><ellipse rx={200} ry={64} fill="none" stroke="#2a2d36" strokeWidth={4} transform="translate(0,-10)" />
        <path d="M-56,0 L-190,10 M56,0 L190,10 M0,20 L0,62" stroke="#0c0d10" strokeWidth={22} /><ellipse rx={58} ry={28} fill="#1a1c22" /><ellipse rx={20} ry={10} fill="#2c2f38" /></g>
      {/* панель приборов за рулём, бардачок слева */}<path d="M600,980 Q720,950 840,980 L840,1000 L600,1000Z" fill="#0e0f13" />{[680, 760].map(x => <circle key={x} cx={x} cy={985} r={14} fill="none" stroke="#3a3e48" strokeWidth={3} />)}
      <path d="M170,1030 Q260,1016 360,1030 L360,1080 L170,1080Z" fill="#191b22" stroke="#24272f" strokeWidth={3} />
      <circle cx={620} cy={800} r={300} fill="url(#fCold)" opacity={.2} />
      {/* отражения в стекле: луна, ветки, фонарь */}
      <path d="M140,430 L440,415 L170,1130 L50,1130Z" fill="#fff" opacity={.08} /><path d="M700,410 L770,410 L600,1150 L540,1150Z" fill="#fff" opacity={.05} />
      <circle cx={830} cy={520} r={26} fill="#e8eeff" opacity={.25} />{[0, 1, 2].map(i => <path key={i} d={`M${880 - i * 40},430 q-30,60 -80,${90 + i * 30}`} stroke="#c8d0e0" strokeWidth={3} fill="none" opacity={.12} />)}</g>
    {/* уплотнитель и зеркало на ножке */}
    <path d={WS} fill="none" stroke="#0a0b0e" strokeWidth={16} strokeLinejoin="round" />
    <path d="M540,402 L540,452" stroke="#1a1c22" strokeWidth={12} /><rect x={470} y={450} width={140} height={46} rx={14} fill="#1a1c22" /><rect x={480} y={458} width={120} height={30} rx={9} fill="#3a4460" opacity={.8} />
    {/* дворники */}<path d="M210,1120 L520,1050 M610,1125 L910,1052" stroke="#0e0f12" strokeWidth={10} strokeLinecap="round" /><path d="M230,1112 L520,1046 M630,1117 L910,1048" stroke="#2a2c34" strokeWidth={3} />
    {/* капот: объём, рёбра, отражение улицы */}
    <path d="M0,1170 Q540,1140 1080,1170 L1080,1920 L0,1920Z" fill="url(#dHood)" /><path d="M0,1170 Q540,1140 1080,1170 L1080,1920 L0,1920Z" fill="url(#dHoodS)" />
    <path d="M0,1170 Q540,1140 1080,1170 L1080,1196 Q540,1166 0,1196Z" fill="#4a4e58" />
    <path d="M330,1200 Q300,1500 220,1920 M750,1200 Q780,1500 860,1920" stroke="#a4a8b2" strokeWidth={5} fill="none" /><path d="M336,1200 Q306,1500 228,1920 M744,1200 Q774,1500 852,1920" stroke="#fff" strokeWidth={2} fill="none" opacity={.5} />
    {/* отражение улицы в лаке капота: дома, деревья, луна — перевёрнуто и размыто */}
    <defs><clipPath id="dHoodC"><path d="M0,1196 Q540,1166 1080,1196 L1080,1920 L0,1920Z" /></clipPath></defs>
    <g clipPath="url(#dHoodC)" opacity={.32} style={{ mixBlendMode: 'multiply' } as any}><g transform="translate(0,2390) scale(1,-1)" style={{ filter: 'blur(9px)' }}>{hoodBg ?? <World2 c={{ ...c, x: -300, z: 1600, cy: 1000 }} t={t} extra={[]} cross={cross} zebra={[2500, 2950]} />}</g></g>
    <ellipse cx={720} cy={1300} rx={60} ry={14} fill="#e8eeff" opacity={.5} style={{ filter: 'blur(4px)' }} />
    {/* жиклёры омывателя, эмблема, капли и пыль */}
    {[400, 680].map(x => <ellipse key={x} cx={x} cy={1222} rx={14} ry={6} fill="#2a2c34" />)}
    <ellipse cx={540} cy={1700} rx={46} ry={30} fill="none" stroke="#c8ccd4" strokeWidth={6} /><ellipse cx={540} cy={1700} rx={30} ry={18} fill="none" stroke="#c8ccd4" strokeWidth={4} /><ellipse cx={640} cy={1260} rx={40} ry={10} fill="#e8eeff" opacity={.35} />
    {/* фары, решётка, номер — нижний край */}
    {[[150, 1760, 1], [930, 1760, -1]].map(([x, y, d], i) => <g key={i}><path d={`M${x - 150 * d},${y - 40} Q${x},${y - 90} ${x + 150 * d},${y - 50} L${x + 140 * d},${y + 40} Q${x},${y + 60} ${x - 150 * d},${y + 30}Z`} fill="#1a1c22" />
      <ellipse cx={x} cy={y - 10} rx={110} ry={46} fill="url(#dLamp)" /><ellipse cx={x - 30 * d} cy={y - 24} rx={30} ry={12} fill="#fff" opacity={.9} /><circle cx={x} cy={y} r={320} fill="url(#fCold)" opacity={.45} /></g>)}
    <path d="M330,1760 Q540,1730 750,1760 L740,1860 Q540,1880 340,1860Z" fill="#14161c" />{Array.from({ length: 4 }, (_, i) => <path key={i} d={`M350,${1775 + i * 22} Q540,${1750 + i * 22} 730,${1775 + i * 22}`} stroke="#3a3e48" strokeWidth={5} fill="none" />)}
    <rect width={1080} height={1920} fill="#050814" opacity={.16} />
  </Shot>; };
// ── «taxi»: крупно — Диас заглядывает в окно такси (в салоне девушка — не Аружан); отъезд-подъём над перекрёстком: мёртвая пробка до горизонта
export const Taxi24: React.FC<ShotP> = ({ t, T }) => { const dt1 = vo('dt1', T, t); const a4 = vo('a4', T, t); const cut = a4 - .35;
  const h1 = vo('hk1', T, t); if (t < cut && t > h1 - .3) return <CrossV2 t={t} T={T} dur={cut} honk />; // v38: сигналы и ругань водителей — общий план того же перехода
  if (t < cut) return <TaxiV2 t={t} T={T} dur={cut} k={t / cut} />; // 2026-12-18 автор: «такси стоит нелогично», «голова без тела», «как одноместное» → v24 TaxiV2
  const k = ease(t, cut, cut + 2.4); const c: Cam = { x: lerp(200, 0, k), y: lerp(-400, -1150, k), z: lerp(600, -2600, k), f: 1000, cx: 540, cy: lerp(820, 700, k) }; // v38: дрон ниже крыш (автор: «слой здания неправильный»), пробка и под камерой
  const ex = [...jam(c, t, -3400), ...jam(c, t, 1400), ...people(c, t, 7, 11, -1), ...people(c, t, 6, 13, 1), ...heroesW(c, t, [[1150, 1700], [1300, 1850], [1420, 1760], [1560, 1900]], { look: [-.4, -.3] })];
  return <Shot t={t} id="tx24b"><World2 c={c} t={t} extra={ex} pit={false} stalin cross={[24000, 26000]} zebra={[2400, 2900]} />{/* v38: за героями нет пустого перекрёстка — тот же сплошной дом */}{/* v38 (автор: «фон другой, в зумауте нет этого здания»): та же улица, что на переходе и у такси — сталинки, без раскопа */}
    <DeadLightBadge t={t} k={1} />
    <rect width={1080} height={1920} fill="#fff" opacity={Math.max(0, 1 - (t - cut) * 6) * .5} />
  </Shot>; };

// ── ЛОКАЦИЯ 3: Назарбаева выше Толе би — сталинки, старые карагачи, 2+2 полосы без раскопа, редкие машины.
// «runner»: наши на ближнем тротуаре слышат плач; девочка 6–7 лет — маленькая, на ДАЛЬНЕЙ стороне, у ствола, светит луной/телефонами
export const W3: React.FC<{ c: Cam; t: number; extra: (Item | null)[]; zebra?: [number, number]; back?: React.ReactNode; clouds?: number; moon?: [number, number] }> = ({ c, t, extra, zebra = [3600, 4000], back, clouds, moon }) => <World2 c={c} t={t} extra={extra} back={back} clouds={clouds} moon={moon} pit={false} stalin tlight={false} wires={false} cross={[9000, 10600]} zebra={zebra} />;
export const cars3 = (c: Cam, t: number, z0: number): (Item | null)[] => [[-875, 1], [875, 0], [-525, 1], [525, 0]].flatMap(([X, fr], li) => Array.from({ length: 4 }, (_, j) => { const Z = z0 + li * 1300 + j * 3800 + r(li + j * 9) * 800; return car(c, X, Z, 50 + li * 10 + j, t, !!fr); }));
export const Runner24: React.FC<ShotP> = ({ t, T }) => { const b6 = vo('b6', T, t); const go = ease(t, b6 + .5, b6 + 1.6); const kidEnd = b6 - .15;
  // v24b: сначала длинным фокусом — девочка одна на той стороне (маленькая, но в центре и в свете), отъезд — спины наших на переднем плане
  const zo = ease(t, kidEnd - .5, kidEnd + .5); const f = lerp(8200, 2600, zo);
  const yaw = lerp(-.92, -.98, ease(t, 0, 3.4)); const c: Cam = { x: 2000, y: -160, z: lerp(300, 420, ease(t, 0, 3.4)), f, cx: 540, cy: lerp(820, 900, zo), yaw };
  const sn = Math.sin(yaw), cs = Math.cos(yaw); const at = (o: number, d: number): [number, number] => [c.x + sn * d + cs * o, c.z + cs * d - sn * o];
  const H: [number, number][] = [at(-175, 700 + go * 500), at(-60, 980 + go * 500), at(105, 820 + go * 500), at(205, 1120 + go * 500)];
  const ex: (Item | null)[] = [kidW(c, -ROAD - 280, 3000, t, tk('kid', T)), ...cars3(c, t, 9000), ...people(c, t, 3, 21, -1),
    ...(f < 4600 ? heroesW(c, t, H, { walk: go > 0 && go < 1 ? 1 : 0, back: true, look: [-.3, -.1] }) : [])];
  return <Shot t={t} id="rn24"><W3 c={c} t={t} extra={ex} /></Shot>; };
// «run»: наши бегут через дорогу к девочке — камера сбоку рядом с ними, ведёт их; девочка впереди
export const Run24: React.FC<ShotP> = ({ t, T }) => { const k = t / 1.9;
  const c: Cam = { x: lerp(1150, -450, k), y: -140, z: 1650, f: 1100, cx: 540, cy: 900 };
  const ex: (Item | null)[] = [kidW(c, -ROAD - 280, 3400, t, false), ...cars3(c, t, 7000), ...people(c, t, 4, 75, 1),
    ...heroesW(c, t, [[lerp(1350, -350, k), 2300], [lerp(1550, -160, k), 2420], [lerp(1200, -520, k), 2520], [lerp(1700, 0, k), 2380]], { walk: 1.6, look: [-.6, 0] })];
  return <Shot t={t} id="ru24"><W3 c={c} t={t} extra={ex} /></Shot>; };
// «truck»: КамАЗ летит по Назарбаева, не может остановиться — проскакивает зебру, его ведёт на тротуар, к девочке и нашим
export const Truck24: React.FC<ShotP> = ({ t: tr }) => { const t = Math.max(0, tr - .5); /* 2026-12-19 правки v2 §3.2.10: первые 0,5 с — только фары в темноте и тишина, потом гудок и движение */ const [sx, sy] = shake(t, .2, 3, 6 + 14 * ease(t, 1.6, 3));
  const c: Cam = { x: -1300, y: -155, z: 2450, f: 1750, cx: 700, cy: 1000 }; // 2026-12-18: ближе — грузовик и люди крупно
  const k = clamp(t / 2.6); const Z = lerp(9500, 3150, Math.pow(k, .9)); const X = lerp(-525, -ROAD - 100, ease(t, 1.0, 2.3)); const yaw = ease(t, 1.1, 2.0) * -1;
  const [x, y, kk] = P(c)(X, 0, Z); const s = kk * 250 / 660;
  const skid = [0, 1].map(i => { const pts = Array.from({ length: 14 }, (_, j) => { const kz = j / 13; const zz = lerp(Math.max(Z + 400, 3300), 7000, kz); const xx = lerp(X, -525, clamp((zz - Z) / 5000)) + (i - .5) * 180; return P(c)(xx, 0, zz); });
    return <path key={i} d={'M' + pts.map(q => q[0].toFixed(0) + ',' + q[1].toFixed(0)).join(' L')} stroke="#050506" strokeWidth={10} fill="none" opacity={t > .8 ? .7 : 0} />; });
  const ex: (Item | null)[] = [kidW(c, -1480, 3560, t, false), ...cars3(c, t, 9000).filter((_, i) => i % 2), /* 2026-12-19 правки v2: люди в дымке читались «призраками» — убраны (и крик толпы в звуке) */
    ...heroesW(c, t, [[-1150, 3300], [-1450, 3420], [-1000, 3500], [-1680, 3360]], { back: true, look: [.4, 0] }),
    { z: Z, el: <g key="kamaz">{skid}<circle cx={x} cy={y - 140 * kk} r={260 * kk + 90} fill="url(#fWarm)" opacity={.85} /><g transform={`translate(${x},${y}) rotate(${yaw * 8}) scale(${s})`}><ellipse cx={0} cy={50} rx={380} ry={36} fill="#000" opacity={.6} /><TruckFront t={t} sx={1 - Math.abs(yaw) * .2} /></g></g> }];
  return <Shot t={t} id="tk24" sh={[sx, sy]}><W3 c={c} t={t} extra={ex} />
    <rect width={1080} height={1920} fill="#fff4dc" opacity={Math.max(0, ease(t, 2.55, 3.0) - .1) * .95} style={{ mixBlendMode: 'screen' } as any} /></Shot>; };

// фон для крупных планов в локации 3 (Нурсултан «Это же… он…»): та же улица, размыта, фары КамАЗа
import { FDefs, massWho } from './street';
import { CrossV2, TaxiV2 } from './v24';
import { C2Defs } from './street2';
export const Loc3Bg: React.FC<{ t: number }> = ({ t }) => { const c: Cam = { x: -1300, y: -160, z: 2600, f: 1100, cx: 540, cy: 900 };
  return <g><FDefs /><C2Defs /><g style={{ filter: 'blur(10px)' }}><W3 c={c} t={t} extra={[]} /></g>
    <circle cx={430} cy={900} r={300 + t * 90} fill="url(#fWarm)" opacity={.7} /><circle cx={650} cy={900} r={300 + t * 90} fill="url(#fWarm)" opacity={.7} /></g>; };
