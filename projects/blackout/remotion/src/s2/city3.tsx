// «Блэкаут» с.2 v2 (2026-12-06, отзыв «очень плоско, отстаёт от первой серии — глубину, рисовку»):
// дома с объёмом (карнизы, арки над окнами, балконы-коробки, пилястры, витрины первого этажа), воздушная перспектива (туман по глубине),
// лунный свет с одной стороны, асфальт с бордюром, арыком, люками и мокрыми отражениями фар.
import React from 'react';
import { Cam, P, poly, hash, mix, clamp } from './kit';

// ── вывески как в «Попал» (2026-12-06): плашка с рамкой, лого, две строки; света нет — краски приглушены, ловят лунный блик
export type SignT = { t1: string; t2: string; bg: string; fg: string; ac: string; logo: 'cross' | 'cart' | 'cup' | 'flower' | 'cur' | 'phone' | 'bread' };
export const SIGNS: SignT[] = [
  { t1: 'АПТЕКА', t2: '24 / 7 · ДӘРІХАНА', bg: '#1f7a46', fg: '#ffffff', ac: '#7dffb0', logo: 'cross' },
  { t1: 'ПРОДУКТЫ', t2: 'МАГАЗИН У ДОМА', bg: '#b0282c', fg: '#ffffff', ac: '#ffd23f', logo: 'cart' },
  { t1: 'КОФЕ', t2: 'С СОБОЙ · ВЫПЕЧКА', bg: '#5a3420', fg: '#f6e6cc', ac: '#e0a060', logo: 'cup' },
  { t1: 'ЦВЕТЫ', t2: 'БУКЕТЫ · ДОСТАВКА', bg: '#a83a6a', fg: '#ffffff', ac: '#ffc0dc', logo: 'flower' },
  { t1: 'ОБМЕН', t2: 'USD · EUR · RUB', bg: '#1e4a8a', fg: '#ffffff', ac: '#ffd23f', logo: 'cur' },
  { t1: 'САЛОН СВЯЗИ', t2: 'ТЕЛЕФОНЫ · РЕМОНТ', bg: '#e0b020', fg: '#1a1a1a', ac: '#ffffff', logo: 'phone' },
  { t1: 'НАН', t2: 'ПЕКАРНЯ · ЛЕПЁШКИ', bg: '#c86a20', fg: '#fff4dc', ac: '#ffe0a0', logo: 'bread' },
];
const Logo: React.FC<{ k: SignT['logo']; c: string }> = ({ k, c }) => k === 'cross' ? <path d="M-14,-40 L14,-40 L14,-14 L40,-14 L40,14 L14,14 L14,40 L-14,40 L-14,14 L-40,14 L-40,-14 L-14,-14Z" fill={c} />
  : k === 'cart' ? <g stroke={c} strokeWidth={8} fill="none" strokeLinejoin="round"><path d="M-40,-28 L-26,-28 L-12,22 L30,22 L40,-12 L-20,-12" /><circle cx={-6} cy={36} r={6} fill={c} /><circle cx={26} cy={36} r={6} fill={c} /></g>
  : k === 'cup' ? <g fill={c}><path d="M-30,-16 L22,-16 L16,34 L-24,34Z" /><path d="M22,-6 Q42,-6 38,12 Q34,24 18,22" stroke={c} strokeWidth={7} fill="none" /><path d="M-14,-40 Q-6,-30 -14,-22 M4,-40 Q12,-30 4,-22" stroke={c} strokeWidth={5} fill="none" /></g>
  : k === 'flower' ? <g fill={c}>{[0, 1, 2, 3, 4].map(i => <ellipse key={i} cx={Math.cos(i * 1.256) * 20} cy={Math.sin(i * 1.256) * 20 - 6} rx={13} ry={13} />)}<circle cx={0} cy={-6} r={10} fill="#ffd23f" /><path d="M0,14 L0,42" stroke={c} strokeWidth={6} /></g>
  : k === 'cur' ? <text x={0} y={20} textAnchor="middle" fontFamily="Rub" fontWeight={900} fontSize={66} fill={c}>₸</text>
  : k === 'phone' ? <g><rect x={-20} y={-40} width={40} height={78} rx={8} fill="none" stroke={c} strokeWidth={7} /><circle cx={0} cy={28} r={4} fill={c} /></g>
  : <g fill={c}><ellipse cx={0} cy={0} rx={38} ry={30} /><ellipse cx={0} cy={0} rx={18} ry={13} fill="#000000" opacity={.25} />{[-1, 0, 1].map(i => <circle key={i} cx={i * 10} cy={0} r={2.5} fill="#000000" opacity={.4} />)}</g>;
// вывеска в локальных координатах плашки 600×170, укладывается на фасад аффинно по трём точкам (лев-верх, прав-верх, лев-низ)
export const Sign: React.FC<{ o: number[]; u: number[]; v: number[]; S: SignT; dim?: number }> = ({ o, u, v, S, dim = .5 }) => {
  const W = 600, H = 170; const m = `matrix(${(u[0] - o[0]) / W},${(u[1] - o[1]) / W},${(v[0] - o[0]) / H},${(v[1] - o[1]) / H},${o[0]},${o[1]})`;
  if (Math.abs(u[0] - o[0]) < 8) return null;
  return (<g transform={m}>
    <rect x={8} y={10} width={W} height={H} rx={22} fill="#000000" opacity={.5} />
    <rect x={0} y={0} width={W} height={H} rx={22} fill={S.bg} stroke="#e8eef6" strokeWidth={7} />
    <rect x={12} y={12} width={W - 24} height={H - 24} rx={14} fill="none" stroke={S.ac} strokeWidth={3} opacity={.7} />
    <g transform="translate(92,85)"><circle r={58} fill="#000000" opacity={.15} /><Logo k={S.logo} c={S.ac} /></g>
    <text x={170} y={92} fontFamily="Rub" fontWeight={900} fontSize={72} fill={S.fg} textLength={400} lengthAdjust="spacingAndGlyphs">{S.t1}</text>
    <text x={172} y={136} fontFamily="Inter" fontWeight={800} fontSize={28} fill={S.ac} textLength={396} lengthAdjust="spacingAndGlyphs">{S.t2}</text>
    <path d={`M14,10 L${W * .55},10 L${W * .35},${H - 10} L14,${H - 10}Z`} fill="#bcd0ff" opacity={.1} />
    <rect x={0} y={0} width={W} height={H} rx={22} fill="#060914" opacity={dim} />
  </g>); };

export const FOG = '#1c2540';
export const fogK = (c: Cam, Z: number) => Math.pow(clamp((Z - c.z) / 13000), .75) * .82;
export const fog = (c: Cam, col: string, Z: number) => mix(col, FOG, fogK(c, Z));

export type BType = 'stal' | 'panel' | 'mod';
// дом вдоль улицы: плоскость X = const, от z0 до z1, высота h; side = -1 слева (фасад смотрит вправо), +1 справа
export const Facade3: React.FC<{ c: Cam; X: number; z0: number; z1: number; h: number; type: BType; seed: number; t: number; col?: string; shops?: string[] }> = ({ c, X, z0, z1, h, type, seed, t, col, shops }) => {
  const p = P(c); const side = X < c.x ? -1 : 1; const toward = -side; // смещение «к улице» = -side по X
  const pt = (u: number, v: number, d = 0) => p(X + toward * d, -v, z0 + u);
  const L = z1 - z0; if (z1 - c.z < 30) return null;
  const base = col || (type === 'stal' ? '#c9a77e' : type === 'panel' ? '#8d929c' : '#6f7a8c');
  const lit = side < 0 ? .0 : -.25; // левая сторона ловит луну, правая — в тени
  const night = (cc: string, Z: number, k = 0) => fog(c, mix(mix(cc, '#2b3556', .58 - lit * .6), k > 0 ? '#ffffff' : '#000000', Math.abs(k)), Z);
  const q = (u0: number, u1: number, v0: number, v1: number, d: number) => poly([pt(u0, v0, d), pt(u0, v1, d), pt(u1, v1, d), pt(u1, v0, d)]);
  const zm = (u: number) => z0 + u;
  const fl = type === 'stal' ? 380 : 290, g0 = type === 'stal' ? 480 : 360; const rows = Math.max(1, Math.floor((h - g0 - 120) / fl));
  const ws = type === 'stal' ? 300 : type === 'panel' ? 270 : 240; const cols = Math.max(1, Math.floor(L / ws)); const off = (L - cols * ws) / 2;
  const out: React.ReactNode[] = [];
  // стена: градиент сверху (лунный свет) вниз (темнота)
  out.push(<path key="w" d={q(0, L, 0, h, 0)} fill={night(base, zm(L * .5))} />);
  out.push(<path key="wg" d={q(0, L, 0, h * .45, 0)} fill="#000" opacity={.28} />);
  // пилястры / швы панелей
  for (let i = 0; i <= cols; i++) { const u = off + i * ws; if (type === 'panel') out.push(<path key={'s' + i} d={q(u - 3, u + 3, 0, h, 0)} fill="#000" opacity={.25} />);
    else if (type === 'stal' && i % 2 === 0) { out.push(<path key={'pl' + i} d={q(u - 22, u + 22, g0, h - 60, 14)} fill={night(base, zm(u), .06)} />); out.push(<path key={'ps' + i} d={poly([pt(u - 22, g0, 0), pt(u - 22, h - 60, 0), pt(u - 22, h - 60, 14), pt(u - 22, g0, 14)])} fill={night(base, zm(u), -.25)} />); } }
  // окна
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const u0 = off + k * ws + ws * .28, u1 = off + (k + 1) * ws - ws * .28, v0 = g0 + r * fl + fl * .22, v1 = v0 + fl * (type === 'stal' ? .55 : .5); const Z = zm(u0);
    const hs = hash(seed * 97 + r * 13 + k); const cand = hs < .035, phone = hs > .95; const fl2 = .75 + .25 * Math.sin(t * (6 + hs * 5) + k);
    // откос (глубина окна): видимая боковина — со стороны камеры
    out.push(<path key={`o${r}-${k}`} d={q(u0, u1, v0, v1, 0)} fill={night('#1a1c24', Z, -.1)} />);
    out.push(<path key={`r${r}-${k}`} d={q(u0 + 14, u1, v0, v1 - 10, -18)} fill={cand ? '#1a120c' : phone ? '#121a2a' : fog(c, '#0b0f1c', Z)} />);
    if (!cand && !phone) out.push(<path key={`gl${r}-${k}`} d={poly([pt(u0 + 14, v1 - 10, -18), pt(u1 - (u1 - u0) * .45, v1 - 10, -18), pt(u0 + 14, v0 + (v1 - v0) * .35, -18)])} fill="#8fa8d8" opacity={.08 * (1 - fogK(c, Z))} />);
    if (cand) { const f0 = pt((u0 + u1) / 2, v0 + 28, -20); out.push(<g key={`cg${r}-${k}`}><circle cx={f0[0]} cy={f0[1]} r={Math.max(1, 46 * f0[2])} fill="#ff9a3a" opacity={.22 * fl2} style={{ filter: 'blur(4px)' }} /><circle cx={f0[0]} cy={f0[1]} r={Math.max(.6, 5 * f0[2])} fill="#ffd890" opacity={.9 * fl2} /></g>); }
    out.push(<path key={`f${r}-${k}`} d={q((u0 + u1) / 2 - 4, (u0 + u1) / 2 + 4, v0, v1 - 10, -16)} fill={night('#d8ccb8', Z)} opacity={.6} />);
    // подоконник и наличник
    out.push(<path key={`sl${r}-${k}`} d={q(u0 - 16, u1 + 16, v0 - 14, v0, 14)} fill={night(type === 'stal' ? '#efe0c6' : '#b0b4bc', Z, .1)} />);
    if (type === 'stal') { const [a] = [pt(u0 - 14, v1 + 6, 8)], b = pt((u0 + u1) / 2, v1 + 60, 8), d2 = pt(u1 + 14, v1 + 6, 8);
      out.push(<path key={`ar${r}-${k}`} d={`M${a[0]},${a[1]} Q${b[0]},${b[1]} ${d2[0]},${d2[1]}`} stroke={night('#efe0c6', Z, .08)} strokeWidth={Math.max(1, 9 * a[2])} fill="none" />); }
    // балкон-коробка (сталинка — через этаж по центральным осям; панелька — лоджии)
    if ((type === 'stal' && r > 0 && r % 2 === 1 && k % 3 === 1) || (type === 'panel' && k % 2 === 0)) {
      const b0 = u0 - 40, b1 = u1 + 40, bv0 = v0 - 30, bv1 = v0 + (type === 'panel' ? 110 : 90), dep = type === 'panel' ? 110 : 80;
      out.push(<path key={`bs${r}-${k}`} d={poly([pt(b0, bv0, 0), pt(b0, bv1, 0), pt(b0, bv1, dep), pt(b0, bv0, dep)])} fill={night(base, Z, -.3)} />);
      out.push(<path key={`bb${r}-${k}`} d={poly([pt(b0, bv0, 0), pt(b1, bv0, 0), pt(b1, bv0, dep), pt(b0, bv0, dep)])} fill={night(base, Z, -.45)} />);
      out.push(<path key={`bf${r}-${k}`} d={q(b0, b1, bv0, bv1, dep)} fill={night(type === 'panel' ? '#9aa0aa' : '#d4b88e', Z, .04)} />);
      if (type === 'stal') for (let j = 1; j < 8; j++) { const a = pt(b0 + (b1 - b0) * j / 8, bv0 + 10, dep + 1), b = pt(b0 + (b1 - b0) * j / 8, bv1 - 10, dep + 1); out.push(<path key={`bl${r}-${k}-${j}`} d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke={night('#8a7050', Z, -.2)} strokeWidth={Math.max(.5, 6 * a[2])} />); }
    }
  }
  // междуэтажные тяги и карниз
  if (type === 'stal') { out.push(<path key="tg" d={q(0, L, g0 - 20, g0, 20)} fill={night('#efe0c6', zm(L * .4), .05)} />);
    out.push(<path key="crn" d={q(0, L, h - 70, h, 60)} fill={night('#efe0c6', zm(L * .4), .1)} />); out.push(<path key="crnb" d={poly([pt(0, h - 70, 0), pt(L, h - 70, 0), pt(L, h - 70, 60), pt(0, h - 70, 60)])} fill={night(base, zm(L * .4), -.5)} />);
    out.push(<path key="crnS" d={poly([pt(0, h - 70, 0), pt(0, h, 0), pt(0, h, 60), pt(0, h - 70, 60)])} fill={night(base, zm(0), -.3)} />); }
  if (type === 'panel') out.push(<path key="att" d={q(0, L, h - 40, h, 6)} fill={night('#6a707a', zm(L * .4))} />);
  // первый этаж: витрины (мёртвые вывески), дверь
  const sh = shops || ['АПТЕКА', 'ПРОДУКТЫ', 'КОФЕ', 'ЦВЕТЫ', 'ОБМЕН'];
  for (let k = 0; k < cols; k++) { const u0 = off + k * ws + 26, u1 = off + (k + 1) * ws - 26, Z = zm(u0);
    out.push(<path key={'sh' + k} d={q(u0, u1, 40, g0 - 90, 0)} fill={fog(c, '#0a0d16', Z)} />);
    out.push(<path key={'shg' + k} d={poly([pt(u0, g0 - 90, -1), pt(u0 + (u1 - u0) * .5, g0 - 90, -1), pt(u0, 140, -1)])} fill="#7a96c8" opacity={.07 * (1 - fogK(c, Z))} />);
    const S = SIGNS[(k + seed * 3) % SIGNS.length]; const sv1 = g0 - 30, sv0 = sv1 - (u1 - u0) * 170 / 600;
    if ((k + seed) % 3 !== 2) out.push(<Sign key={'sg' + k} o={pt(side > 0 ? u1 : u0, sv1, 10)} u={pt(side > 0 ? u0 : u1, sv1, 10)} v={pt(side > 0 ? u1 : u0, sv0, 10)} S={S} dim={.38 + fogK(c, Z) * .6} />);
    else for (let j = 0; j < 6; j++) { const a0 = u0 + (u1 - u0) * j / 6, a1 = u0 + (u1 - u0) * (j + 1) / 6; // маркиза полосками
      out.push(<path key={`aw${k}-${j}`} d={poly([pt(a0, g0 - 40, 4), pt(a1, g0 - 40, 4), pt(a1, g0 - 130, 120), pt(a0, g0 - 130, 120)])} fill={fog(c, mix(j % 2 ? '#e8e2d4' : S.bg, '#0a0e1c', .55), Z)} />); }
  }
  // торец дома, видимый с камеры (ближний край): даёт объём
  if (z0 - c.z > 120) out.unshift(<path key="end" d={poly([pt(0, 0, 0), pt(0, h, 0), pt(0, h, -900), pt(0, 0, -900)])} fill={night(base, zm(0), -.4)} />);
  return <g>{out}</g>; };

// асфальт, бордюр (с высотой), тротуар плиткой, арык с водой, люки, мокрые блики фар
export const Road3: React.FC<{ c: Cam; w: number; walk: number; z0: number; z1: number; zebraZ?: number; lights?: { X: number; Z: number; r?: number }[]; t: number }> = ({ c, w, walk, z0, z1, zebraZ, lights = [], t }) => {
  const p = P(c); const N = 26; const out: React.ReactNode[] = [];
  const zz = (i: number) => z0 + (z1 - z0) * Math.pow(i / N, 1.9);
  for (let i = N - 1; i >= 0; i--) { const za = zz(i), zb = zz(i + 1); const qd = (xa: number, xb: number, y = 0) => poly([p(xa, y, za), p(xa, y, zb), p(xb, y, zb), p(xb, y, za)]);
    out.push(<path key={'a' + i} d={qd(-w, w)} fill={fog(c, '#1b202c', za)} stroke={fog(c, '#1b202c', za)} strokeWidth={1} />);
    [-1, 1].forEach(s => { out.push(<path key={'k' + s + i} d={poly([p(s * w, 0, za), p(s * w, 0, zb), p(s * w, -16, zb), p(s * w, -16, za)])} fill={fog(c, '#4a5064', za)} />);
      out.push(<path key={'sw' + s + i} d={qd(s * w, s * (w + walk), -16)} fill={fog(c, i % 2 ? '#2a2f3c' : '#272c38', za)} stroke={fog(c, '#20242e', za)} strokeWidth={.8} />);
      out.push(<path key={'ar' + s + i} d={qd(s * (w + 20), s * (w + 70), -16)} fill={fog(c, '#0c1018', za)} />); }); }
  // разметка
  for (let z = z0 + 200; z < Math.min(z1, 25000); z += 900) out.push(<path key={'d' + z} d={poly([p(-8, 0, z), p(-8, 0, z + 400), p(8, 0, z + 400), p(8, 0, z)])} fill={fog(c, '#a8b0c4', z)} opacity={.6} />);
  [-1, 1].forEach(s => { for (let z = z0 + 500; z < 20000; z += 1300) out.push(<path key={'l' + s + z} d={poly([p(s * w * .5 - 6, 0, z), p(s * w * .5 - 6, 0, z + 300), p(s * w * .5 + 6, 0, z + 300), p(s * w * .5 + 6, 0, z)])} fill={fog(c, '#8a92a6', z)} opacity={.4} />); });
  if (zebraZ) for (let x = -w + 40; x < w; x += 110) out.push(<path key={'z' + x} d={poly([p(x, 0, zebraZ), p(x, 0, zebraZ + 380), p(x + 60, 0, zebraZ + 380), p(x + 60, 0, zebraZ)])} fill={fog(c, '#c8d0e0', zebraZ)} opacity={.55} />);
  // люки и лужи
  [[-250, 1800], [300, 3600], [-120, 6200]].forEach(([X, Z], i) => { if (Z < z0) return; const a = p(X, 0, Z); out.push(<ellipse key={'m' + i} cx={a[0]} cy={a[1]} rx={40 * a[2]} ry={9 * a[2]} fill="#0e1118" stroke="#3a4050" strokeWidth={Math.max(.5, 3 * a[2])} />); });
  // мокрый асфальт: от каждого источника света — вертикальная дорожка отражения к камере
  lights.forEach((L, i) => { if (L.Z - c.z < 60) return; const a = p(L.X, 0, L.Z), b = p(L.X, 0, Math.max(c.z + 40, L.Z - 2200)); const r = (L.r || 70) * a[2];
    out.push(<path key={'rf' + i} d={`M${a[0] - r},${a[1]} L${a[0] + r},${a[1]} L${b[0] + r * 4},${Math.min(2400, b[1])} L${b[0] - r * 4},${Math.min(2400, b[1])}Z`} fill="#fff1d0" opacity={.09 + .03 * Math.sin(t * 3 + i)} style={{ filter: 'blur(10px)', mixBlendMode: 'screen' } as any} />);
    out.push(<ellipse key={'pl' + i} cx={(a[0] + b[0]) / 2} cy={(a[1] + Math.min(2400, b[1])) / 2} rx={r * 6} ry={r * 2.4} fill="#fff1d0" opacity={.07} style={{ filter: 'blur(20px)', mixBlendMode: 'screen' } as any} />); });
  return <g>{out}</g>; };

// дымка у горизонта и над асфальтом — отделяет планы
export const Haze: React.FC<{ y: number; h?: number; o?: number }> = ({ y, h = 420, o = .55 }) => (<g>
  <defs><linearGradient id="hz3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={FOG} stopOpacity="0" /><stop offset=".55" stopColor="#3a4870" stopOpacity={o} /><stop offset="1" stopColor={FOG} stopOpacity="0" /></linearGradient></defs>
  <rect x={-200} y={y - h / 2} width={1480} height={h} fill="url(#hz3)" /></g>);

// дом торцом к камере (плоскость Z = const): окна с откосами, балконы-коробки к камере, козырёк подъезда, свечи в окнах
export const Front3: React.FC<{ c: Cam; x0: number; x1: number; Z: number; h: number; type: BType; seed: number; t: number; col?: string; door?: number[]; g0o?: number }> = ({ c, x0, x1, Z, h, type, seed, t, col, door = [], g0o }) => {
  const p = P(c); const base = col || (type === 'stal' ? '#c9a77e' : '#8d929c'); const pt = (x: number, v: number, d = 0) => p(x, -v, Z - d);
  const q = (a: number, b: number, v0: number, v1: number, d = 0) => poly([pt(a, v0, d), pt(a, v1, d), pt(b, v1, d), pt(b, v0, d)]);
  const sh = (cc: string, k = 0) => fog(c, mix(mix(cc, '#2b3556', .66), k > 0 ? '#ffffff' : '#000000', Math.abs(k)), Z);
  const fl = type === 'stal' ? 380 : 290, g0 = g0o ?? (type === 'stal' ? 420 : 320), ws = type === 'stal' ? 300 : 260; const rows = Math.floor((h - g0 - 100) / fl), cols = Math.floor((x1 - x0) / ws), off = ((x1 - x0) - cols * ws) / 2;
  const out: React.ReactNode[] = [<path key="w" d={q(x0, x1, 0, h)} fill={sh(base)} />, <path key="wd" d={q(x0, x1, 0, h * .45)} fill="#000" opacity={.3} />, <path key="wd2" d={q(x0, x1, 0, h * .2)} fill="#000" opacity={.2} />];
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const a = x0 + off + k * ws + ws * .27, b = a + ws * .46, v0 = g0 + r * fl + fl * .2, v1 = v0 + fl * .55;
    const hs = hash(seed * 53 + r * 11 + k), cand = hs < .04, ph = hs > .95; const f2 = .8 + .2 * Math.sin(t * (6 + hs * 4) + k);
    out.push(<path key={`o${r}${k}`} d={q(a, b, v0, v1)} fill={sh('#181a22', -.2)} />);
    out.push(<path key={`g${r}${k}`} d={q(a + 12, b - 12, v0 + 10, v1 - 12, -16)} fill={cand ? '#1a120c' : ph ? '#121a2a' : '#0a0e1a'} />);
    if (cand) { const f0 = pt((a + b) / 2, v0 + 26, -18); out.push(<g key={`cg${r}${k}`}><circle cx={f0[0]} cy={f0[1]} r={Math.max(1, 50 * f0[2])} fill="#ff9a3a" opacity={.22 * f2} style={{ filter: 'blur(4px)' }} /><circle cx={f0[0]} cy={f0[1]} r={Math.max(.6, 5 * f0[2])} fill="#ffd890" opacity={.9 * f2} /></g>); }
    out.push(<path key={`x${r}${k}`} d={q((a + b) / 2 - 4, (a + b) / 2 + 4, v0 + 10, v1 - 12, -14)} fill={sh('#d8ccb8')} opacity={.6} />);
    out.push(<path key={`s${r}${k}`} d={q(a - 14, b + 14, v0 - 12, v0, 12)} fill={sh('#e8dcc4', .1)} />);
    if (r % 2 === 1 && k % 2 === 0) { const B0 = a - 40, B1 = b + 40, bv0 = v0 - 30, bv1 = v0 + 100, d = 100;
      out.push(<path key={`bl${r}${k}`} d={poly([pt(B0, bv0, 0), pt(B0, bv0, d), pt(B1, bv0, d), pt(B1, bv0, 0)])} fill={sh(base, -.5)} />);
      out.push(<path key={`bsL${r}${k}`} d={poly([pt(B0, bv0, 0), pt(B0, bv1, 0), pt(B0, bv1, d), pt(B0, bv0, d)])} fill={sh(base, -.3)} />);
      out.push(<path key={`bsR${r}${k}`} d={poly([pt(B1, bv0, 0), pt(B1, bv1, 0), pt(B1, bv1, d), pt(B1, bv0, d)])} fill={sh(base, -.35)} />);
      out.push(<path key={`bf${r}${k}`} d={q(B0, B1, bv0, bv1, d)} fill={sh(type === 'stal' ? '#d4b88e' : '#9aa0aa', .05)} />); } }
  door.forEach((x, i) => { out.push(<path key={'d' + i} d={q(x - 90, x + 90, 0, 230)} fill="#06080c" />);
    out.push(<path key={'cv' + i} d={poly([pt(x - 150, 250, 0), pt(x + 150, 250, 0), pt(x + 170, 250, 200), pt(x - 170, 250, 200)])} fill={sh('#3a3e4a', .1)} />);
    out.push(<path key={'cf' + i} d={q(x - 170, x + 170, 236, 252, 200)} fill={sh('#2a2e3a')} />);
    out.push(<path key={'st' + i} d={poly([pt(x - 160, 0, 0), pt(x + 160, 0, 0), pt(x + 170, 0, 160), pt(x - 170, 0, 160)])} fill={sh('#4a4e58', .05)} />); });
  if (type === 'stal') out.push(<path key="crn" d={q(x0, x1, h - 70, h, 50)} fill={sh('#e8dcc4', .05)} />);
  return <g>{out}</g>; };
