// «Блэкаут» с.2 v2 (2026-12-06, отзыв «очень плоско, отстаёт от первой серии — глубину, рисовку»):
// дома с объёмом (карнизы, арки над окнами, балконы-коробки, пилястры, витрины первого этажа), воздушная перспектива (туман по глубине),
// лунный свет с одной стороны, асфальт с бордюром, арыком, люками и мокрыми отражениями фар.
import React from 'react';
import { Cam, P, poly, hash, mix, clamp } from './kit';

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
    const hs = hash(seed * 97 + r * 13 + k); const cand = hs < .07, phone = hs > .93; const fl2 = .75 + .25 * Math.sin(t * (6 + hs * 5) + k);
    // откос (глубина окна): видимая боковина — со стороны камеры
    out.push(<path key={`o${r}-${k}`} d={q(u0, u1, v0, v1, 0)} fill={night('#1a1c24', Z, -.1)} />);
    out.push(<path key={`r${r}-${k}`} d={q(u0 + 14, u1, v0, v1 - 10, -18)} fill={cand ? mix('#ffb24a', '#3a2410', 1 - fl2) : phone ? '#3a5a8a' : fog(c, '#0b0f1c', Z)} />);
    if (!cand && !phone) out.push(<path key={`gl${r}-${k}`} d={poly([pt(u0 + 14, v1 - 10, -18), pt(u1 - (u1 - u0) * .45, v1 - 10, -18), pt(u0 + 14, v0 + (v1 - v0) * .35, -18)])} fill="#8fa8d8" opacity={.08 * (1 - fogK(c, Z))} />);
    if (cand) out.push(<path key={`cg${r}-${k}`} d={q(u0 - 30, u1 + 30, v0 - 30, v1 + 20, 2)} fill="#ffb24a" opacity={.12 * fl2} style={{ filter: 'blur(6px)' }} />);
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
    if ((k + seed) % 2 === 0) { const [a, b] = [pt(u0, g0 - 70, 6), pt(u1, g0 - 20, 6)]; const s = a[2];
      out.push(<path key={'sg' + k} d={q(u0, u1, g0 - 75, g0 - 20, 8)} fill={fog(c, '#1a1e28', Z)} />);
      if (s > .12) out.push(<text key={'st' + k} x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2 + 6 * s} textAnchor="middle" fontFamily="Rub" fontWeight={800} fontSize={Math.max(6, 34 * s)} fill={fog(c, '#4a5266', Z)}
        transform={`skewY(${side * Math.atan2(b[1] - a[1], b[0] - a[0]) * 0})`}>{sh[(k + seed) % sh.length]}</text>); } }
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
export const Front3: React.FC<{ c: Cam; x0: number; x1: number; Z: number; h: number; type: BType; seed: number; t: number; col?: string; door?: number[] }> = ({ c, x0, x1, Z, h, type, seed, t, col, door = [] }) => {
  const p = P(c); const base = col || (type === 'stal' ? '#c9a77e' : '#8d929c'); const pt = (x: number, v: number, d = 0) => p(x, -v, Z - d);
  const q = (a: number, b: number, v0: number, v1: number, d = 0) => poly([pt(a, v0, d), pt(a, v1, d), pt(b, v1, d), pt(b, v0, d)]);
  const sh = (cc: string, k = 0) => fog(c, mix(mix(cc, '#2b3556', .66), k > 0 ? '#ffffff' : '#000000', Math.abs(k)), Z);
  const fl = type === 'stal' ? 380 : 290, g0 = type === 'stal' ? 420 : 320, ws = type === 'stal' ? 300 : 260; const rows = Math.floor((h - g0 - 100) / fl), cols = Math.floor((x1 - x0) / ws), off = ((x1 - x0) - cols * ws) / 2;
  const out: React.ReactNode[] = [<path key="w" d={q(x0, x1, 0, h)} fill={sh(base)} />, <path key="wd" d={q(x0, x1, 0, h * .45)} fill="#000" opacity={.3} />, <path key="wd2" d={q(x0, x1, 0, h * .2)} fill="#000" opacity={.2} />];
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const a = x0 + off + k * ws + ws * .27, b = a + ws * .46, v0 = g0 + r * fl + fl * .2, v1 = v0 + fl * .55;
    const hs = hash(seed * 53 + r * 11 + k), cand = hs < .1, ph = hs > .92; const f2 = .8 + .2 * Math.sin(t * (6 + hs * 4) + k);
    out.push(<path key={`o${r}${k}`} d={q(a, b, v0, v1)} fill={sh('#181a22', -.2)} />);
    out.push(<path key={`g${r}${k}`} d={q(a + 12, b - 12, v0 + 10, v1 - 12, -16)} fill={cand ? mix('#ffb24a', '#3a2410', 1 - f2) : ph ? '#3a5a8a' : '#0a0e1a'} />);
    if (cand) out.push(<path key={`cg${r}${k}`} d={q(a - 40, b + 40, v0 - 40, v1 + 30, 1)} fill="#ffb24a" opacity={.14 * f2} style={{ filter: 'blur(8px)' }} />);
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
