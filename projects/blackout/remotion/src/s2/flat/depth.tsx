// с.2 (2026-12-18, автор: «в окне здания и город — плоско очень»): объёмный ночной город в одноточечной перспективе.
// Дом = коробка: фасад + видимая боковая грань (к точке схода) + крыша, если она ниже линии горизонта; надстройки на крыше
// (машинное отделение лифта, бак, антенны), балконы-выступы, луна подсвечивает грани справа. Используется: улица (BsBack) и вид из окна подъезда.
import React from 'react';
import { hash } from '../kit';

type V2 = [number, number];
const toV = (V: V2, P: V2, z: number): V2 => [V[0] + (P[0] - V[0]) * (1 - z), V[1] + (P[1] - V[1]) * (1 - z)];
const lerp2 = (a: V2, b: V2, k: number): V2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const pts = (a: V2[]) => a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
// оттенок ночи: k < 1 темнее, > 1 светлее
const tone = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16); const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * k)));
  return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(c => c.toString(16).padStart(2, '0')).join(''); };
// смешать с цветом лунного света (грань к луне / крыша)
const moonlit = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16), m = [0x5a, 0x6c, 0xa8]; const c = [n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v + (m[i] - v) * k));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };

export type BoxOpt = { col: string; win?: [number, number]; lit?: number; seed?: number; rim?: number; balc?: boolean; t?: number };
// коробка: фасад (X,Y,W,H) на глубине z0, задняя стенка на z1 (доли пути к точке схода V)
export const Box3: React.FC<{ X: number; Y: number; W: number; H: number; z0?: number; z1: number; V: V2 } & BoxOpt> =
  ({ X, Y, W, H, z0 = 0, z1, V, col, win, lit = 0, seed = 1, rim = .5, balc, t = 0 }) => {
  const F: V2[] = [[X, Y], [X + W, Y], [X + W, Y + H], [X, Y + H]].map(p => toV(V, p as V2, z0));
  const B: V2[] = F.map(p => toV(V, p, (z1 - z0) / (1 - z0)));
  const out: React.ReactNode[] = [];
  const right = F[1][0] < V[0], left = F[0][0] > V[0], top = F[0][1] > V[1];
  const sideQ = (a: V2, b: V2, c: V2, d: V2, u0: number, u1: number, v0: number, v1: number): V2[] => { // u — вглубь, v — вниз
    const p = (u: number, v: number) => lerp2(lerp2(a, b, u), lerp2(d, c, u), v); return [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)]; };
  // боковая грань
  const side = right ? [F[1], B[1], B[2], F[2]] : left ? [F[0], B[0], B[3], F[3]] : null;
  if (side) { out.push(<polygon key="s" points={pts(side)} fill={right ? moonlit(col, .32) : tone(col, .5)} />);
    if (win) { const [cols, rows] = win; const dc = Math.max(1, Math.round(cols * (z1 - z0) * 2.2));
      for (let r = 0; r < rows; r++) for (let c = 0; c < dc; c++) { const q = sideQ(side[0], side[1], side[2], side[3], (c + .25) / dc, (c + .7) / dc, (r + .3) / rows, (r + .75) / rows);
        const L = hash(seed * 31 + r * 7 + c * 3 + 900) < lit * .6; out.push(<polygon key={`sw${r}-${c}`} points={pts(q)} fill={L ? '#e8a850' : '#070a14'} opacity={L ? .8 : .85} />); } } }
  // крыша (видна, если ниже горизонта)
  if (top) out.push(<polygon key="t" points={pts([F[0], F[1], B[1], B[0]])} fill={moonlit(col, .5)} />);
  // фасад
  out.push(<polygon key="f" points={pts(F)} fill={col} />);
  const fw = F[1][0] - F[0][0], fh = F[3][1] - F[0][1];
  if (win) { const [cols, rows] = win; const cw = fw / cols, rh = fh / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = seed * 97 + r * 13 + c; const L = hash(i + 7) < lit; const wx = F[0][0] + c * cw + cw * .22, wy = F[0][1] + r * rh + rh * .26, ww = cw * .56, wh = rh * .5;
      out.push(<rect key={`w${r}-${c}`} x={wx} y={wy} width={ww} height={wh} fill={L ? '#e8a850' : '#060912'} opacity={L ? .75 + .2 * Math.sin(t * 7 + i) : .9} />);
      if (!L && hash(i + 31) > .72) out.push(<rect key={`m${r}-${c}`} x={wx} y={wy} width={ww * .5} height={wh} fill="#7a8cc0" opacity={.1} />); // луна в стекле
      if (L) out.push(<circle key={`g${r}-${c}`} cx={wx + ww / 2} cy={wy + wh / 2} r={ww * 1.4} fill="#ffb860" opacity={.12} />);
      if (balc && c % 2 === 1 && r < rows - 1 && hash(i + 3) > .3) { // балкон-выступ: коробка перед фасадом
        const bx0 = F[0][0] + (c - .05) * cw, by0 = F[0][1] + (r + .55) * rh, bw = cw * 1.1, bh = rh * .45;
        out.push(<Box3 key={`b${r}-${c}`} X={bx0} Y={by0} W={bw} H={bh} z0={-.012} z1={0} V={V} col={tone(col, 1.15)} rim={0} />);
        out.push(<rect key={`bs${r}-${c}`} x={bx0} y={by0 + bh} width={bw} height={rh * .08} fill="#000" opacity={.35} />); } } }
  // свес кровли (парапет) и лунный кант на ребре со стороны луны (справа)
  out.push(<rect key="p" x={F[0][0] - fw * .01} y={F[0][1] - fh * .012} width={fw * 1.02} height={Math.max(1.5, fh * .014)} fill={tone(col, 1.7)} />);
  if (rim) out.push(<line key="r" x1={(right ? B : F)[1][0]} y1={(right ? B : F)[1][1]} x2={(right ? B : F)[2][0]} y2={(right ? B : F)[2][1]} stroke="#8a9ad0" strokeWidth={Math.max(1, fw * .008)} opacity={rim * .8} />);
  out.push(<rect key="ao" x={F[3][0]} y={F[3][1] - fh * .06} width={fw} height={fh * .06} fill="#000" opacity={.3} />); // тень у земли
  return <g>{out}</g>; };

// надстройки на крыше: машинное отделение, бак, антенны — коробки на глубине крыши
const Roof: React.FC<{ X: number; Y: number; W: number; H: number; z0: number; z1: number; V: V2; col: string; seed: number }> = ({ X, Y, W, H, z0, z1, V, col, seed }) => {
  const k = hash(seed + 5), out: React.ReactNode[] = [];
  const mw = W * (.18 + k * .14), mh = H * (.04 + hash(seed + 6) * .03), mx = X + W * (.15 + hash(seed + 7) * .5);
  const ze = z0 + (z1 - z0) * (.25 + hash(seed + 8) * .4); // на сколько отступ вглубь крыши
  out.push(<Box3 key="m" X={mx} Y={Y - mh} W={mw} H={mh} z0={ze} z1={Math.min(z0 + (z1 - z0) * .95, ze + (z1 - z0) * .3)} V={V} col={tone(col, .95)} rim={.4} />);
  if (hash(seed + 9) > .4) { const ax = toV(V, [X + W * (.2 + hash(seed + 10) * .6), Y], z0 + (ze - z0) * .6); const ah = H * (.06 + hash(seed + 11) * .08) * (1 - ze);
    out.push(<g key="a" stroke={tone(col, .7)} strokeWidth={Math.max(1, W * .006)}><line x1={ax[0]} y1={ax[1]} x2={ax[0]} y2={ax[1] - ah} /><line x1={ax[0] - ah * .25} y1={ax[1] - ah * .7} x2={ax[0] + ah * .25} y2={ax[1] - ah * .7} />
      <line x1={ax[0] - ah * .18} y1={ax[1] - ah * .45} x2={ax[0] + ah * .18} y2={ax[1] - ah * .45} /></g>);
    if (hash(seed + 12) > .6) out.push(<circle key="ar" cx={ax[0]} cy={ax[1] - ah} r={Math.max(1.2, W * .008)} fill="#ff3a2a" opacity={.0} />); } // блэкаут: огни на антеннах тоже погасли
  return <>{out}</>; };

export type Bspec = { x: number; w: number; h: number; d: number; fl: number; z: number };
export const mkRow = (seed: number, x0: number, x1: number, wMin: number, wMax: number, hMin: number, hMax: number, gap = .15, dMin = .08, dMax = .18, stag = .3): Bspec[] => {
  const out: Bspec[] = []; let x = x0, i = 0;
  while (x < x1) { const w = wMin + hash(seed + i * 3.1) * (wMax - wMin); const h = hMin + Math.pow(hash(seed + i * 5.7), 1.6) * (hMax - hMin);
    out.push({ x, w, h, d: dMin + hash(seed + i * 2.3) * (dMax - dMin), fl: Math.max(3, Math.round(h / (w * .2))), z: stag * hash(seed + i * 4.1) }); x += w * (1 + gap * hash(seed + i * 7.9)); i++; }
  return out; };

// ряд домов одной глубины: рисуются от краёв к точке схода — ближние к центру перекрывают боковые грани соседей
export const Skyline3: React.FC<{ row: Bspec[]; base: number; V: V2; col: string; lit?: number; seed: number; win?: boolean; balc?: boolean; t?: number; roofs?: boolean }> =
  ({ row, base, V, col, lit = .02, seed, win = true, balc, t = 0, roofs = true }) => {
  const ord = row.map((b, i) => ({ b, i })).sort((a, c) => (c.b.z - a.b.z) * 40 + Math.abs(c.b.x + c.b.w / 2 - V[0]) / 1000 - Math.abs(a.b.x + a.b.w / 2 - V[0]) / 1000); // дальние раньше, потом от краёв к центру
  return <g>{ord.map(({ b, i }) => { const c = tone(col, .85 + hash(seed + i) * .3); const cols = Math.max(2, Math.round(b.w / (b.h / b.fl) * .9));
    return <g key={i}>
      {roofs && <Roof X={b.x} Y={base - b.h} W={b.w} H={b.h} z0={b.z} z1={b.z + b.d} V={V} col={c} seed={seed + i * 11} />}
      <Box3 X={b.x} Y={base - b.h} W={b.w} H={b.h} z0={b.z} z1={b.z + b.d} V={V} col={c} win={win ? [cols, b.fl] : undefined} lit={lit} seed={seed + i} balc={balc} t={t} /></g>; })}</g>; };

// слой дымки между планами (воздушная перспектива)
export const Mist: React.FC<{ y0: number; y1: number; o: number; id: string; x0?: number; x1?: number; c?: string }> = ({ y0, y1, o, id, x0 = -800, x1 = 1900, c = '#2a3462' }) => <g>
  <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity={0} /><stop offset=".55" stopColor={c} stopOpacity={o * .6} /><stop offset="1" stopColor={c} stopOpacity={o} /></linearGradient></defs>
  <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={`url(#${id})`} /></g>;
