// 2026-12-15 v15: ОДНА модель подъезда советской панельки на все планы (вид от двери, спуск по маршу, соседи с генератором).
// Единицы — сантиметры мира, Y вниз (+ ниже пола площадки), Z — вглубь от камеры. Камера — kit.P (одноточечная перспектива).
// Реализм по фото подъездов Алматы: нижняя половина стен крашена (зелёная масляная), верх — побелка, разделительная полоса;
// пол — мелкая коричневая плитка; марш из 9 ступеней с металлическими балясинами и деревянным поручнем; электрощиток;
// двери квартир — металлические/дерматин с номерами; окно на межэтажной площадке; провода, облупленная краска.
import React from 'react';
import { P, Cam, poly, mix, clamp, hash } from '../kit';
import { FT } from '../../fd/ftext';
import { NightSky } from './moon';
import { Skyline3, mkRow, Mist, Box3 } from './depth';
const NV_FAR = mkRow(5, -200, 1000, 70, 130, 200, 460, .12, .12, .24), NV_MID = mkRow(17, -150, 950, 110, 190, 120, 240, .45, .14, .26);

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
// v20 (2026-12-15, «вид из окна плоская хуетень»; реф пользователя assets/ref-s2/marsh-okno.jpg): вид за окном слоями с параллаксом —
// небо со звёздами, месяц с ореолом, Заилийский Алатау со снегом, панельки с балконами (тёмные, пара окон со свечой), голые деревья
const hs = (i: number) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
export const NightView: React.FC<{ x: number; y: number; W: number; H: number; px?: number; id: string }> = ({ x, y, W, H, px = 0, id }) => {
  const u = (f: number) => x + W * f, v = (f: number) => y + H * f; const sh = (k: number) => px * k * W;
  const bld = (bx: number, by: number, bw: number, bh: number, cols: number, rows: number, col: string, k: number, seed: number) => {
    const X = u(bx) + sh(k), Y = v(by), BW = W * bw, BH = H * bh; const out: React.ReactNode[] = [<rect key="b" x={X} y={Y} width={BW} height={BH} fill={col} />];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const lit = false; /* блэкаут: окна домов тёмные, как на улице */ const wx = X + BW * (c + .25) / cols, wy = Y + BH * (r + .3) / rows;
      out.push(<rect key={r + '-' + c} x={wx} y={wy} width={BW * .5 / cols} height={BH * .42 / rows} fill={lit ? '#e8a850' : '#0a0e18'} opacity={lit ? .85 : .9} />);
      if (r % 1 === 0 && c % 2 === 0) out.push(<rect key={'bl' + r + '-' + c} x={wx - BW * .08 / cols} y={wy + BH * .42 / rows} width={BW * .66 / cols} height={Math.max(1, BH * .06 / rows)} fill="#1c2232" />); }
    return <g key={'bd' + seed}>{out}</g>; };
  return <g><defs><clipPath id={id + 'c'}><rect x={x} y={y} width={W} height={H} /></clipPath>
    <linearGradient id={id + 's'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1430" /><stop offset=".6" stopColor="#16244a" /><stop offset="1" stopColor="#24305a" /></linearGradient>
    <radialGradient id={id + 'm'}><stop offset="0" stopColor="#e8eef8" stopOpacity={.5} /><stop offset="1" stopColor="#e8eef8" stopOpacity={0} /></radialGradient></defs>
    <g clipPath={`url(#${id}c)`}>
      <rect x={x} y={y} width={W} height={H} fill={`url(#${id}s)`} />
      {/* 2026-12-18 автор: «небо через окно — как на улице»: то же небо NightSky, что на улице и в других городах (общая луна moon.tsx), силуэты высоток вместо гор */}
      <g transform={`translate(${x + sh(.02)},${y}) scale(${W / 760})`}><NightSky t={0} id={id + 'ns'} h={1000} moon={[330, 250]} /></g>
      {/* 2026-12-18 автор: «в окне здания — плоско очень» → объёмный город (depth.tsx): вид с 4-го этажа, линия глаз на середине окна —
          крыши низких домов видны сверху, у высоток — боковые грани к точке схода; три плана с дымкой и параллаксом */}
      <g transform={`translate(${x + sh(.06)},${y}) scale(${W / 760})`}><Skyline3 row={NV_FAR} base={640} V={[380 - px * 300, 500]} col="#121a34" seed={81} lit={.01} /><Mist y0={380} y1={660} o={.6} id={id + 'm1'} x0={-200} x1={1000} /></g>
      <g transform={`translate(${x + sh(.14)},${y}) scale(${W / 760})`}><Skyline3 row={NV_MID} base={760} V={[380 - px * 300, 500]} col="#172040" seed={52} lit={.015} /><Mist y0={560} y1={780} o={.5} id={id + 'm2'} x0={-200} x1={1000} /></g>
      <g transform={`translate(${x + sh(.26)},${y}) scale(${W / 760})`}>
        <Box3 X={-120} Y={520} W={330} H={560} z1={.26} V={[380 - px * 300, 500]} col="#1e2640" win={[4, 8]} lit={.02} seed={11} balc />
        <Box3 X={540} Y={600} W={360} H={500} z1={.26} V={[380 - px * 300, 500]} col="#1a2238" win={[4, 7]} lit={.02} seed={29} balc /></g>
      {/* голые деревья перед домами */}
      {[[.4, .98, .34], [.55, .98, .26], [.95, .98, .3]].map(([a, b, hh], i) => { const X = u(a) + sh(.35), Y = v(b), T = H * hh;
        return <g key={'tr' + i} stroke="#070a12" strokeLinecap="round" fill="none"><path d={`M${X},${Y} L${X},${Y - T}`} strokeWidth={Math.max(1.5, W * .012)} />
          {[.35, .55, .72, .86].map((f, j) => <path key={j} d={`M${X},${Y - T * f} q${(j % 2 ? -1 : 1) * W * .06},${-T * .12} ${(j % 2 ? -1 : 1) * W * .1},${-T * .2}`} strokeWidth={Math.max(1, W * .006)} />)}</g>; })}
    </g></g>; };
export const Window: React.FC<{ c: Cam; L: Light[]; x0: number; Z: number; y0: number; w?: number; h?: number }> = ({ c, L, x0, Z, y0, w = 120, h = 140 }) => {
  const p = P(c); const a = p(x0, y0 - h, Z), b = p(x0 + w, y0, Z); const W = b[0] - a[0], H = b[1] - a[1]; const v = lum(L, x0 + w / 2, y0 - h / 2, Z);
  const fr = shade('#d8d2c4', v + .25), frD = shade('#8a8476', v + .1); const tw = Math.max(3, W * .055); const px = clamp((c.x - (x0 + w / 2)) / 600, -1, 1) * -.25;
  const ty = a[1] + H * .3; // импост: форточка сверху, две створки снизу
  return <g>
    {/* откос и подоконник */}<rect x={a[0] - W * .06} y={a[1] - H * .04} width={W * 1.12} height={H * 1.08} fill={shade('#9a948a', v)} />
    {/* 2026-12-18 (автор: «плоско»): окно утоплено в стену — откосы и верх проёма в перспективе (камера ниже окна и сбоку), рама и вид — в глубине */}
    {(() => { const k = .86, gx = a[0] + W * (1 - k) / 2 + px * W * .55, gy = a[1] + H * (1 - k) * .75; const G = [[gx, gy], [gx + W * k, gy], [gx + W * k, gy + H * k], [gx, gy + H * k]], O = [[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]];
      const q = (i: number[]) => i.map(j => (j < 4 ? O[j] : G[j - 4]).join(',')).join(' ');
      return <g><polygon points={q([0, 1, 5, 4])} fill={shade('#7a746a', v * .8)} /><polygon points={q([0, 4, 7, 3])} fill={shade('#8a8478', v * (px > 0 ? 1.05 : .7))} />
        <polygon points={q([1, 2, 6, 5])} fill={shade('#8a8478', v * (px > 0 ? .7 : 1.05))} /><polygon points={q([3, 7, 6, 2])} fill={shade('#a8a296', v)} />
        <g transform={`translate(${gx},${gy}) scale(${k}) translate(${-a[0]},${-a[1]})`}>
    <NightView x={a[0]} y={a[1]} W={W} H={H} px={px} id={'nv' + Math.round(x0) + Math.round(Z)} />
    {/* блик и пыль на стекле */}<path d={`M${a[0] + W * .08},${a[1] + H * .95} L${a[0] + W * .32},${a[1] + H * .35} L${a[0] + W * .4},${a[1] + H * .35} L${a[0] + W * .16},${a[1] + H * .95}Z`} fill="#c8d4f0" opacity={.06} />
    {/* рама: наружная, импост, средник, форточка */}
    <rect x={a[0]} y={a[1]} width={W} height={H} fill="none" stroke={fr} strokeWidth={tw} />
    <line x1={a[0]} y1={ty} x2={b[0]} y2={ty} stroke={fr} strokeWidth={tw * .8} /><line x1={a[0] + W * .62} y1={ty} x2={a[0] + W * .62} y2={b[1]} stroke={fr} strokeWidth={tw * .8} />
    <rect x={a[0] + W * .62 + tw * .6} y={ty + tw * .6} width={W * .38 - tw * 1.2} height={b[1] - ty - tw * 1.2} fill="none" stroke={frD} strokeWidth={tw * .35} />
    {/* облезлая краска и ручка */}{[[.1, .02], [.5, .3], [.95, .7], [.3, .98]].map(([fx, fy], i) => <rect key={i} x={a[0] + W * fx - tw * .4} y={a[1] + H * fy - tw * .4} width={tw * .8} height={tw * .5} fill={frD} />)}
    <rect x={a[0] + W * .66} y={ty + (b[1] - ty) * .45} width={tw * .35} height={tw * 1.1} fill={shade('#c8c0a8', v + .2)} />
    <rect x={a[0] - W * .1} y={b[1]} width={W * 1.2} height={Math.max(3, H * .05)} fill={shade('#c8c2b4', v + .2)} /><rect x={a[0] - W * .1} y={b[1] + H * .05} width={W * 1.2} height={Math.max(2, H * .02)} fill={shade('#5a564e', v)} />
    {/* v20b («окно постарее, фактурности нет»): грязь по углам стёкол, потёки, трещина, сколы краски до дерева, ржавчина на ручке, пятна на подоконнике */}
    {[[0, 0, .62, .3], [0, .3, .62, .7], [.62, .3, .38, .7], [.62, 0, .38, .3]].map(([fx, fy, fw, fh], i) => <g key={'g' + i}>
      <rect x={a[0] + W * fx} y={a[1] + H * fy} width={W * fw} height={H * fh} fill="none" stroke="#3a3428" strokeWidth={tw * 1.6} opacity={.35} style={{ filter: `blur(${tw * .6}px)` }} />
      <rect x={a[0] + W * fx} y={a[1] + H * (fy + fh * .82)} width={W * fw} height={H * fh * .18} fill="#4a4232" opacity={.22} /></g>)}
    {[.15, .33, .48, .78, .9].map((fx, i) => <path key={'st' + i} d={`M${a[0] + W * fx},${a[1] + H * (i % 2 ? .3 : .02) + tw} q${W * .01},${H * .08} 0,${H * (.12 + hs(i + 40) * .15)}`} stroke="#5a5040" strokeWidth={Math.max(1, tw * .25)} opacity={.35} fill="none" />)}
    <path d={`M${a[0] + W * .8},${a[1] + H * .35} l${-W * .06},${H * .12} l${W * .03},${H * .05} l${-W * .05},${H * .1}`} stroke="#c8d4e8" strokeWidth={Math.max(1, tw * .1)} opacity={.22} fill="none" />
    {Array.from({ length: 22 }, (_, i) => { const side = i % 4; const f = hs(i + 70); const X = side < 2 ? a[0] + W * f : side === 2 ? a[0] : b[0]; const Y = side === 0 ? a[1] : side === 1 ? b[1] : side === 2 ? a[1] + H * f : ty + (b[1] - ty) * f;
      return <g key={'ch' + i}><rect x={X - tw * .5} y={Y - tw * .35} width={tw * (.3 + hs(i) * 1.4)} height={tw * (.2 + hs(i + 5) * .3)} fill="#7a7060" opacity={.6} /></g>; })}
    {[.2, .5, .62].map((fx, i) => <line key={'cr' + i} x1={a[0] + W * fx} y1={ty - tw * .3} x2={a[0] + W * fx + tw * .6} y2={ty + tw * .4} stroke={frD} strokeWidth={Math.max(1, tw * .12)} />)}
    <rect x={a[0] + W * .66} y={ty + (b[1] - ty) * .45 + tw * .7} width={tw * .35} height={tw * .4} fill="#7a4a24" />
    {[.1, .45, .85].map((fx, i) => <ellipse key={'sp' + i} cx={a[0] + W * fx} cy={b[1] + H * .025} rx={W * .05} ry={H * .01} fill="#6a6252" opacity={.5} />)}
    </g></g>; })()}
    <path d={`M${a[0] + W * .5},${a[1] + H} L${a[0] - W * .6},${a[1] + H * 3.2} L${a[0] + W * 1.3},${a[1] + H * 3.2}Z`} fill="#9ab0e0" opacity={.06} /></g>; };
// электрощиток в стене
export const Panel: React.FC<{ c: Cam; L: Light[]; x0: number; Z: number }> = ({ c, L, x0, Z }) => <g>
  <Q c={c} pts={[[x0, -110, Z - 1], [x0, -200, Z - 1], [x0 + 70, -200, Z - 1], [x0 + 70, -110, Z - 1]]} col="#6a6c66" L={L} />
  <Q c={c} pts={[[x0 + 6, -116, Z - 2], [x0 + 6, -194, Z - 2], [x0 + 64, -194, Z - 2], [x0 + 64, -116, Z - 2]]} col="#565852" L={L} /></g>;
