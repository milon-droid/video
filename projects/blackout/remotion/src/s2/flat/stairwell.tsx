// 2026-12-15 v15: ОДНА модель подъезда советской панельки на все планы (вид от двери, спуск по маршу, соседи с генератором).
// Единицы — сантиметры мира, Y вниз (+ ниже пола площадки), Z — вглубь от камеры. Камера — kit.P (одноточечная перспектива).
// Реализм по фото подъездов Алматы: нижняя половина стен крашена (зелёная масляная), верх — побелка, разделительная полоса;
// пол — мелкая коричневая плитка; марш из 9 ступеней с металлическими балясинами и деревянным поручнем; электрощиток;
// двери квартир — металлические/дерматин с номерами; окно на межэтажной площадке; провода, облупленная краска.
import React from 'react';
import { P, Cam, poly, mix, clamp, hash } from '../kit';
import { FT } from '../../fd/ftext';

export type Light = { X: number; Y: number; Z: number; r: number; k?: number; warm?: boolean };
// освещённость точки мира: фонари телефонов/свеча/лампа генератора; без света — почти чёрное
export const lum = (L: Light[], X: number, Y: number, Z: number) => clamp(L.reduce((a, l) => a + (l.k ?? 1) * Math.max(0, 1 - Math.hypot(X - l.X, Y - l.Y, Z - l.Z) / l.r) ** 1.4, .06));
export const shade = (col: string, v: number, warm = false) => mix(warm ? mix(col, '#ffcf8a', .12) : col, '#04050a', 1 - Math.min(1, v));

// палитра — как в глазке с.1: приглушённая побелка, сине-зелёная масляная краска, тёмная плитка, бетонные ступени
const PAINT = '#3a5a52', PAINT_D = '#22382f', WHITE = '#a8a092', TILE = '#5a4a3c', TILE2 = '#4c3e32', STEP = '#7a756c', RAIL = '#6a5236';

type QP = [number, number, number][];
export const Q: React.FC<{ c: Cam; pts: QP; col: string; L: Light[]; warm?: boolean; o?: number; stroke?: string }> = ({ c, pts, col, L, warm, o, stroke }) => {
  if (pts.some(q => q[2] - c.z < 5)) return null; const p = P(c); const m = pts.reduce((a, q) => [a[0] + q[0] / 4, a[1] + q[1] / 4, a[2] + q[2] / 4], [0, 0, 0]);
  return <path d={poly(pts.map(q => p(...q)))} fill={shade(col, lum(L, m[0], m[1], m[2]), warm)} opacity={o} stroke={stroke} strokeWidth={stroke ? 1.2 : undefined} />; };

// дверь квартиры на стене Z=const (лицом к камере) или X=const (боком)
export const AptDoor: React.FC<{ c: Cam; L: Light[]; x0: number; Z: number; no: string; open?: number; col?: string; side?: boolean; X?: number; z0?: number }> = ({ c, L, x0, Z, no, open = 0, col = '#4a2a1c', side, X = 0, z0 = 0 }) => {
  const p = P(c); const W = 90, H = 205;
  if (side) { const pts: QP = [[X, 0, z0], [X, -H, z0], [X, -H, z0 + W], [X, 0, z0 + W]];
    return <g><Q c={c} pts={pts} col="#0a0806" L={L} /><Q c={c} pts={[[X, 0, z0], [X, -H, z0], [X + open * 70, -H, z0 + W * (1 - open * .7)], [X + open * 70, 0, z0 + W * (1 - open * .7)]]} col={col} L={L} />
      {(() => { const a = p(X, -H - 22, z0 + W * .5); return <FT mw={60 * a[2]} x={a[0]} y={a[1]} fontFamily="Mont" fontWeight={800} fontSize={Math.max(6, 16 * a[2])} fill={shade('#d8d0c0', lum(L, X, -H, z0 + 45))} textAnchor="middle">{no}</FT>; })()}</g>; }
  const pts: QP = [[x0, 0, Z], [x0, -H, Z], [x0 + W, -H, Z], [x0 + W, 0, Z]]; const v = lum(L, x0 + 45, -100, Z);
  const a = p(x0, -H, Z), b = p(x0 + W, 0, Z); const w = b[0] - a[0], h = b[1] - a[1];
  return <g><Q c={c} pts={[[x0 - 6, 6, Z + 1], [x0 - 6, -H - 6, Z + 1], [x0 + W + 6, -H - 6, Z + 1], [x0 + W + 6, 6, Z + 1]]} col="#2a2420" L={L} />
    <path d={poly(pts.map(q => p(...q)))} fill="#050403" />
    <rect x={a[0]} y={a[1]} width={w * (1 - open * .75)} height={h} fill={shade(col, v)} />
    {open < .3 && Array.from({ length: 12 }, (_, i) => <circle key={i} cx={a[0] + w * (.22 + (i % 3) * .28)} cy={a[1] + h * (.1 + Math.floor(i / 3) * .22)} r={Math.max(.8, 2.4 * a[2])} fill={shade('#c8a060', v)} />)}
    {open < .3 && <><circle cx={a[0] + w * .5} cy={a[1] + h * .3} r={Math.max(1, 3 * a[2])} fill={shade('#c8c0a0', v)} /><rect x={a[0] + w * .82} y={a[1] + h * .5} width={Math.max(2, 4 * a[2])} height={Math.max(4, 12 * a[2])} fill={shade('#a8a090', v)} /></>}
    <rect x={a[0] + w * .3} y={a[1] - h * .13} width={w * .4} height={h * .1} rx={2} fill={shade('#e0dace', v)} /><FT mw={w * .36} x={a[0] + w * .5} y={a[1] - h * .05} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={Math.max(6, h * .07)} fill={shade('#1a1a20', v)}>{no}</FT></g>; };

// стена лицом к камере (Z = const), окрашенная снизу и побелённая сверху, с облупленной краской и проводом
export const WallZ: React.FC<{ c: Cam; L: Light[]; x0: number; x1: number; Z: number; y0?: number; top?: number; seed?: number }> = ({ c, L, x0, x1, Z, y0 = 0, top = -280, seed = 1 }) => {
  const p = P(c); const n = Math.max(2, Math.round((x1 - x0) / 60));
  return <g>{Array.from({ length: n }, (_, i) => { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n;
    return <g key={i}><Q c={c} pts={[[a, y0, Z], [a, y0 - 150, Z], [b, y0 - 150, Z], [b, y0, Z]]} col={PAINT} L={L} /><Q c={c} pts={[[a, y0 - 150, Z], [a, top, Z], [b, top, Z], [b, y0 - 150, Z]]} col={WHITE} L={L} /></g>; })}
    <Q c={c} pts={[[x0, y0 - 150, Z - .5], [x0, y0 - 154, Z - .5], [x1, y0 - 154, Z - .5], [x1, y0 - 150, Z - .5]]} col={PAINT_D} L={L} />
    {Array.from({ length: 4 }, (_, i) => { const X = x0 + (x1 - x0) * hash(seed * 7 + i), Y = y0 - 60 - hash(seed + i * 3) * 160; const q = p(X, Y, Z - 1); const v = lum(L, X, Y, Z);
      return <path key={i} d={`M${q[0]},${q[1]} l${18 * q[2]},${-5 * q[2]} l${9 * q[2]},${12 * q[2]} l${-22 * q[2]},${4 * q[2]}z`} fill={shade(Y > y0 - 150 ? '#8a8a78' : '#9a9486', v)} />; })}
    {(() => { const a = p(x0, top + 14, Z - 1), b = p(x1, top + 18, Z - 1); return <path d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke="#0c0c0e" strokeWidth={Math.max(1, 2 * a[2])} />; })()}</g>; };
// стена сбоку (X = const)
export const WallX: React.FC<{ c: Cam; L: Light[]; X: number; z0: number; z1: number; y0?: number; y1?: number; top?: number }> = ({ c, L, X, z0, z1, y0 = 0, y1, top = -280 }) => {
  const n = Math.max(2, Math.round((z1 - z0) / 50)); const yb = (f: number) => y0 + ((y1 ?? y0) - y0) * f;
  return <g>{Array.from({ length: n }, (_, i) => { const a = z0 + (z1 - z0) * i / n, b = z0 + (z1 - z0) * (i + 1) / n, fa = i / n, fb = (i + 1) / n;
    return <g key={i}><Q c={c} pts={[[X, yb(fa), a], [X, yb(fa) - 150, a], [X, yb(fb) - 150, b], [X, yb(fb), b]]} col={PAINT} L={L} />
      <Q c={c} pts={[[X, yb(fa) - 150, a], [X, top, a], [X, top, b], [X, yb(fb) - 150, b]]} col={WHITE} L={L} /></g>; })}</g>; };
// пол из мелкой плитки
export const Floor: React.FC<{ c: Cam; L: Light[]; x0: number; x1: number; z0: number; z1: number; Y?: number }> = ({ c, L, x0, x1, z0, z1, Y = 0 }) => {
  const nx = Math.round((x1 - x0) / 40), nz = Math.round((z1 - z0) / 40); const out: React.ReactNode[] = [];
  for (let j = nz - 1; j >= 0; j--) for (let i = 0; i < nx; i++) { const a = x0 + i * 40, b = a + 40, za = z0 + j * 40, zb = za + 40;
    out.push(<Q key={i + '-' + j} c={c} pts={[[a, Y, za], [b, Y, za], [b, Y, zb], [a, Y, zb]]} col={(i + j) % 2 ? TILE : TILE2} L={L} stroke="#2a1a12" />); }
  return <g>{out}</g>; };
// марш лестницы: n ступеней от (x0..x1) начиная с Z=z0 на высоте Y=y0, каждая ступень — dz вглубь и dy (+ вниз / − вверх)
export const Flight: React.FC<{ c: Cam; L: Light[]; x0: number; x1: number; z0: number; y0: number; n?: number; dz?: number; dy?: number; railX?: number; railSide?: 1 | -1 }> = ({ c, L, x0, x1, z0, y0, n = 9, dz = 28, dy = 16, railX, railSide = -1 }) => {
  const p = P(c); const steps: React.ReactNode[] = [];
  const order = Array.from({ length: n }, (_, i) => i); const far = (i: number) => z0 + i * dz; order.sort((a, b) => Math.abs(far(b) + dz / 2 - c.z) - Math.abs(far(a) + dz / 2 - c.z));
  order.forEach(i => { const z = far(i), y = y0 + i * dy; // проступь и подступёнок (подступёнок смотрит к камере, если ступени идут вниз от неё — виден край)
    steps.push(<g key={i}><Q c={c} pts={[[x0, y, z], [x1, y, z], [x1, y, z + dz], [x0, y, z + dz]]} col={STEP} L={L} />
      <Q c={c} pts={[[x0, y, z + (dy > 0 ? dz : 0)], [x1, y, z + (dy > 0 ? dz : 0)], [x1, y + Math.abs(dy), z + (dy > 0 ? dz : 0)], [x0, y + Math.abs(dy), z + (dy > 0 ? dz : 0)]]} col="#5e5a52" L={L} />
      <Q c={c} pts={[[x0, y, z], [x1, y, z], [x1, y + 2, z], [x0, y + 2, z]]} col="#2a2824" L={L} /></g>); });
  const rail = railX ?? (railSide < 0 ? x0 : x1);
  const top = (i: number) => p(rail, y0 + i * dy - 92, far(i) + dz * .5);
  return <g>{steps}
    {Array.from({ length: n }, (_, i) => { const a = p(rail, y0 + i * dy, far(i) + dz * .5), b = top(i); const v = lum(L, rail, y0 + i * dy - 50, far(i));
      return <line key={'b' + i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={shade('#2a2c30', v + .1)} strokeWidth={Math.max(1, 2.4 * a[2])} />; })}
    {(() => { const a = top(0), b = top(n - 1); const v = lum(L, rail, y0 - 90, z0 + n * dz * .5); return <><path d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke={shade(RAIL, v + .1)} strokeWidth={Math.max(2, 7 * a[2])} strokeLinecap="round" />
      <path d={`M${a[0]},${a[1] + 3 * a[2]} L${b[0]},${b[1] + 3 * b[2]}`} stroke={shade('#8a5a32', v)} strokeWidth={Math.max(1, 2 * a[2])} opacity={.6} /></>; })()}</g>; };
// окно на межэтажной площадке: ночь, луна, рама с облезлой краской
export const Window: React.FC<{ c: Cam; L: Light[]; x0: number; Z: number; y0: number; w?: number; h?: number }> = ({ c, L, x0, Z, y0, w = 120, h = 140 }) => {
  const p = P(c); const a = p(x0, y0 - h, Z), b = p(x0 + w, y0, Z); const W = b[0] - a[0], H = b[1] - a[1];
  return <g><rect x={a[0]} y={a[1]} width={W} height={H} fill="#0b1328" /><circle cx={a[0] + W * .7} cy={a[1] + H * .25} r={W * .07} fill="#dfe6f2" opacity={.8} />
    <rect x={a[0]} y={a[1] + H * .72} width={W} height={H * .28} fill="#06080e" />{[.15, .4, .6].map((f, i) => <rect key={i} x={a[0] + W * f} y={a[1] + H * (.6 - i * .05)} width={W * .12} height={H * (.12 + i * .05)} fill="#0a0d16" />)}
    <rect x={a[0]} y={a[1]} width={W} height={H} fill="none" stroke={shade('#c8c0ae', lum(L, x0, y0 - h / 2, Z) + .15)} strokeWidth={Math.max(2, 6 * a[2])} />
    <line x1={a[0] + W / 2} y1={a[1]} x2={a[0] + W / 2} y2={a[1] + H} stroke={shade('#c8c0ae', .25)} strokeWidth={Math.max(1, 4 * a[2])} />
    <path d={`M${a[0] + W * .5},${a[1] + H} L${a[0] - W * .6},${a[1] + H * 3.2} L${a[0] + W * 1.3},${a[1] + H * 3.2}Z`} fill="#9ab0e0" opacity={.06} /></g>; };
// электрощиток в стене
export const Panel: React.FC<{ c: Cam; L: Light[]; x0: number; Z: number }> = ({ c, L, x0, Z }) => <g>
  <Q c={c} pts={[[x0, -110, Z - 1], [x0, -200, Z - 1], [x0 + 70, -200, Z - 1], [x0 + 70, -110, Z - 1]]} col="#6a6c66" L={L} />
  <Q c={c} pts={[[x0 + 6, -116, Z - 2], [x0 + 6, -194, Z - 2], [x0 + 64, -194, Z - 2], [x0 + 64, -116, Z - 2]]} col="#565852" L={L} /></g>;
