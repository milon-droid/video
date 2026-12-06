// «Блэкаут» с.2 — мир по карте (2026-12-06, просьба: «с миром решим, с улицами… рисуй по карте, детально, с хорошей рисовкой по стилю»).
// Реальный перекрёсток Абая × Байтурсынова (Алматы) из OpenStreetMap (© OpenStreetMap contributors, ODbL) → src/s2/world/abay.json
// (scripts/osm2scene.py). Метры: x — восток, z — север, y — вверх; рельеф — подъём к горам на юг. Камера: yaw (0 = север, +π/2 = восток),
// pitch (+ вниз). Рисуем как в серии: ночь без света, луна с юго-востока, туман по глубине, свечи в редких окнах, вывески как в «Попал».
import React from 'react';
import { hash, mix, clamp } from './kit';
import { Sign, SIGNS, SignT, FOG } from './city3';
import DATA from './world/abay.json';

type XZ = number[];
type Bld = { id: string; p: XZ[]; lv: number; h: number; kind: string; roof: boolean; name: string; street: string; num: string };
type Road = { p: XZ[]; w: number; lanes: number; kind: string; oneway: boolean; name: string };
type SceneD = { buildings: Bld[]; roads: Road[]; paths: { p: XZ[]; kind: string; side: boolean; w?: number }[]; crossings: { p: XZ[] }[]; grass: { p: XZ[]; wood: boolean; kind: string }[]; ditches: { p: XZ[] }[]; trees: XZ[]; signals: XZ[]; stops: XZ[]; metro: XZ[]; shops: { p: XZ; t: string; k: string }[]; benches: XZ[]; fences: { p: XZ[] }[] };
import ARBAT from './world/arbat.json';
let D: SceneD = DATA as unknown as SceneD; let SCENE = '';

// Абай — бульвар: две проезжие части по 4 полосы, между ними газон ~4 м с молодыми деревьями и фонарями (по фото). В OSM оси стоят впритык —
// раздвигаем каждую одностороннюю ось вправо на 2.2 м.
const ABAY = (r: Road) => r.oneway && /Абай/.test(r.name) && r.kind === 'secondary';
export type WCam = { x: number; z: number; h: number; yaw: number; pitch: number; f: number; cx?: number; cy?: number; roll?: number };
// рельеф: Алматы поднимается к горам (на юг) ~2.2 %
export const gH = (_x: number, z: number) => -0.022 * z;
type V3 = [number, number, number];
const NEAR = .25;
const MOON: XZ = [.55, -.835]; // направление на луну по горизонтали (юго-восток)
const fogK = (d: number) => clamp(1 - Math.exp(-d / 560)) * .86;
const fogc = (col: string, d: number) => mix(col, FOG, fogK(d));
// ночная краска: lit от −1 (тень) до 1 (лицом к луне)
const nite = (col: string, lit: number, d: number, k = 0) => fogc(mix(mix(mix(col, '#1c2340', .67 - lit * .14), '#b8c8f0', clamp(lit) * .06), k > 0 ? '#ffffff' : '#000000', Math.abs(k)), d);

export const mkCam = (c: WCam) => {
  const y0 = gH(c.x, c.z) + c.h, sy = Math.sin(c.yaw), cy = Math.cos(c.yaw), sp = Math.sin(c.pitch), cp = Math.cos(c.pitch), CX = c.cx ?? 540, CY = c.cy ?? 960;
  const cam = (X: number, Y: number, Z: number): V3 => { const dx = X - c.x, dy = Y - y0, dz = Z - c.z; const xc = dx * cy - dz * sy, zf = dx * sy + dz * cy; return [xc, zf * sp + dy * cp, zf * cp - dy * sp]; };
  const scr = (v: V3): [number, number] => [CX + c.f * v[0] / v[2], CY - c.f * v[1] / v[2]];
  const P = (X: number, Y: number, Z: number) => { const v = cam(X, Y, Z); return v[2] < NEAR ? null : [...scr(v), c.f / v[2]] as V3; };
  // многоугольник в мире → путь SVG (отсечение по ближней плоскости), null если вне кадра
  const path = (w: V3[]): string | null => {
    const a = w.map(p => cam(p[0], p[1], p[2])); const o: V3[] = [];
    for (let i = 0; i < a.length; i++) { const p = a[i], q = a[(i + 1) % a.length], pi = p[2] >= NEAR, qi = q[2] >= NEAR; if (pi) o.push(p);
      if (pi !== qi) { const t = (NEAR - p[2]) / (q[2] - p[2]); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, NEAR]); } }
    if (o.length < 3) return null; let x0 = 1e9, x1 = -1e9, y1 = -1e9, y2 = 1e9; const s = o.map(v => { const q = scr(v); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); y2 = Math.min(y2, q[1]); return q; });
    if (x1 < -60 || x0 > 1140 || y1 < -60 || y2 > 1980) return null;
    return 'M' + s.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('L') + 'Z'; };
  const dist = (X: number, Z: number) => Math.hypot(X - c.x, Z - c.z);
  // отрезок → «M..L..» (с отсечением), '' если не виден
  const seg = (a: V3, b: V3) => { let p = cam(a[0], a[1], a[2]), q = cam(b[0], b[1], b[2]); if (p[2] < NEAR && q[2] < NEAR) return '';
    if (p[2] < NEAR) { const t = (NEAR - p[2]) / (q[2] - p[2]); p = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, NEAR]; } else if (q[2] < NEAR) { const t = (NEAR - q[2]) / (p[2] - q[2]); q = [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t, NEAR]; }
    const A = scr(p), B = scr(q); if (Math.max(A[0], B[0]) < -20 || Math.min(A[0], B[0]) > 1100 || Math.max(A[1], B[1]) < -20 || Math.min(A[1], B[1]) > 1940) return '';
    return `M${A[0].toFixed(1)},${A[1].toFixed(1)}L${B[0].toFixed(1)},${B[1].toFixed(1)}`; };
  return { c, y0, cam, scr, P, path, dist, seg, CX, CY };
};
type Ctx = ReturnType<typeof mkCam> & { t: number };
type Item = { d: number; el: React.ReactNode };

// ───────── земля: полоса вдоль ломаной (дороги, тротуары, арыки)
const strip = (p: XZ[], w0: number, w1: number): V3[][] => { const o: V3[][] = [];
  for (let i = 0; i + 1 < p.length; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1]; const L = Math.hypot(bx - ax, bz - az) || 1; const nx = (bz - az) / L, nz = -(bx - ax) / L;
    const e = .3 / L; const sx = ax - (bx - ax) * e, sz = az - (bz - az) * e, ex = bx + (bx - ax) * e, ez = bz + (bz - az) * e;
    o.push([[sx + nx * w0, gH(0, sz + nz * w0), sz + nz * w0], [ex + nx * w0, gH(0, ez + nz * w0), ez + nz * w0], [ex + nx * w1, gH(0, ez + nz * w1), ez + nz * w1], [sx + nx * w1, gH(0, sz + nz * w1), sz + nz * w1]]); }
  return o; };
const disc = (x: number, z: number, r: number, n = 10): V3[] => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; return [X, gH(X, Z), Z]; });
const flat = (p: XZ[], lift = 0): V3[] => p.map(q => [q[0], gH(q[0], q[1]) + lift, q[1]]);
const segD = (q: XZ, a: XZ, b: XZ) => { const dx = b[0] - a[0], dz = b[1] - a[1]; const L = dx * dx + dz * dz || 1; const f = clamp(((q[0] - a[0]) * dx + (q[1] - a[1]) * dz) / L); return Math.hypot(q[0] - a[0] - f * dx, q[1] - a[1] - f * dz); };
const segLen = (p: XZ[]) => p.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
// точки вдоль ломаной через шаг st: [x, z, dirx, dirz]
const along = (p: XZ[], st: number, off = 0) => { const o: number[][] = []; let acc = off;
  for (let i = 0; i + 1 < p.length; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1]; const L = Math.hypot(bx - ax, bz - az); if (!L) continue;
    while (acc <= L) { const f = acc / L; o.push([ax + (bx - ax) * f, az + (bz - az) * f, (bx - ax) / L, (bz - az) / L]); acc += st; } acc -= L; }
  return o; };

const Ground: React.FC<{ g: Ctx }> = ({ g }) => {
  const out: React.ReactNode[] = []; let k = 0; const { c } = g;
  const add = (w: V3[], fill: string, extra?: any) => { const d = g.path(w); if (d) out.push(<path key={k++} d={d} fill={fill} {...extra} />); };
  const dd = (X: number, Z: number) => g.dist(X, Z);
  const cen = (p: XZ[]) => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
  // основа: плитка/утоптанная земля дворов
  const R = 9000; add([[c.x - R, gH(0, c.z - R), c.z - R], [c.x + R, gH(0, c.z - R), c.z - R], [c.x + R, gH(0, c.z + R), c.z + R], [c.x - R, gH(0, c.z + R), c.z + R]], '#232733');
  // плитка у камеры: швы 1 м (дальше сливаются)
  { let d2 = ''; const gx = Math.round(c.x), gz = Math.round(c.z), N = 32; for (let i = -N; i <= N; i++) { d2 += g.seg([gx + i, gH(0, gz - N), gz - N], [gx + i, gH(0, gz + N), gz + N]) + g.seg([gx - N, gH(0, gz + i), gz + i], [gx + N, gH(0, gz + i), gz + i]); }
    if (d2) out.push(<path key="tile" d={d2} stroke="#141822" strokeWidth={1.2} fill="none" opacity={.8} />); }
  // газоны и скверы (поздняя осень: бурая трава, листва)
  D.grass.forEach((s, i) => { const [x, z] = cen(s.p); add(flat(s.p), fogc(s.wood ? '#141a16' : mix('#1e2a1e', '#2e2818', hash(i) * .6), dd(x, z))); });
  // тротуары: плитка
  D.paths.forEach((s, i) => { const w = s.w ?? (s.side ? 1.6 : s.kind === 'pedestrian' ? 3 : 1.1); const [x, z] = cen(s.p); const col = fogc('#2f3441', dd(x, z));
    strip(s.p, -w, w).forEach(q => add(q, col)); });
  // Арбат: гранитные бортовые полосы, полосы приствольных решёток, ряды светлой плитки поперёк, розетки-круги через 24 м
  if (ARB.length) { const cA = (x: number, z: number, c: string) => fogc(c, dd(x, z));
    [[-9, -8.2, '#3a3f4c'], [8.2, 9, '#3a3f4c'], [-6.1, -4.5, '#1b1e26'], [4.5, 6.1, '#1b1e26'], [-4.5, -4.2, '#4a5060'], [4.2, 4.5, '#4a5060'], [-6.4, -6.1, '#4a5060'], [6.1, 6.4, '#4a5060']].forEach(([a, b, c]) =>
      strip(ARB, a as number, b as number).forEach((q, i) => add(q, cA(ARB[i][0], ARB[i][1], c as string))));
    along(ARB, 1.2, 0).forEach(([x, z, ex, ez], j) => { const d0 = dd(x, z); if (d0 > 110) return; const col = cA(x, z, j % 2 ? '#333845' : '#2a2f3a'); const L = .3;
      [[-8.2, -6.4], [-4.2, 4.2], [6.4, 8.2]].forEach(([a, b]) => add([[x + ez * a, gH(0, z - ex * a), z - ex * a], [x + ez * b, gH(0, z - ex * b), z - ex * b], [x + ez * b + ex * L, gH(0, z - ex * b + ez * L), z - ex * b + ez * L], [x + ez * a + ex * L, gH(0, z - ex * a + ez * L), z - ex * a + ez * L]], col, { opacity: .7 })); });
    along(ARB, 24, 12).forEach(([x, z], j) => { if (dd(x, z) > 160) return; add(disc(x, z, 2.6, 40), cA(x, z, '#454c5a')); add(disc(x, z, 2.3, 40), cA(x, z, '#2a2f3a')); add(disc(x, z, 1.9, 32), cA(x, z, '#3a4050')); for (let m = 0; m < 8; m++) { const an = m / 8 * Math.PI * 2, cs = Math.cos(an), sn = Math.sin(an); add([[x + cs * .5, gH(0, z), z + sn * .5], [x + cs * 1.85 - sn * .25, gH(0, z), z + sn * 1.85 + cs * .25], [x + cs * 1.85 + sn * .25, gH(0, z), z + sn * 1.85 - cs * .25]], cA(x, z, j % 2 ? '#4a3c38' : '#262a34')); } add(disc(x, z, .5, 10), cA(x, z, '#2a2f3a')); });
    // решётки у деревьев
    along(ARB, 8.5, 2).forEach(([x, z, ex, ez], j) => [-1, 1].forEach(sd => { const X = x + ez * sd * 5.3, Z = z - ex * sd * 5.3; if (dd(X, Z) > 80) return; const c0 = cA(X, Z, '#11131a');
      add([[X - .8, gH(0, Z - .8), Z - .8], [X + .8, gH(0, Z - .8), Z - .8], [X + .8, gH(0, Z + .8), Z + .8], [X - .8, gH(0, Z + .8), Z + .8]], c0); })); }
  // арыки: тёмный жёлоб с бетонными кромками
  D.ditches.forEach(s => { const [x, z] = cen(s.p); strip(s.p, -.75, .75).forEach(q => add(q, fogc('#5a6070', dd(x, z)))); strip(s.p, -.5, .5).forEach(q => add(q, fogc('#07090f', dd(x, z)))); });
  // дороги: бордюр → асфальт (сначала все бордюры, потом асфальт, чтобы стыки не рвались)
  const RD = D.roads.filter(r => r.kind !== 'service' || segLen(r.p) > 0);
  RD.forEach(r => { const [x, z] = cen(r.p); const col = fogc('#4a5062', dd(x, z)); strip(r.p, -r.w / 2 - .35, r.w / 2 + .35).forEach(q => add(q, col));
    r.p.forEach(q => add(disc(q[0], q[1], r.w / 2 + .35), col)); });
  RD.forEach(r => { const [x, z] = cen(r.p); const col = fogc(r.kind === 'service' ? '#20242f' : '#1a1e29', dd(x, z)); strip(r.p, -r.w / 2, r.w / 2).forEach(q => add(q, col));
    r.p.forEach(q => add(disc(q[0], q[1], r.w / 2), col)); });
  // латки и трещины асфальта, мокрые пятна (луна)
  RD.filter(r => r.kind !== 'service').forEach((r, ri) => along(r.p, 23, 7).forEach(([x, z, ex, ez], j) => { if (dd(x, z) > 260) return; const hs = hash(ri * 31 + j);
    const o = (hs - .5) * r.w * .7; const X = x + ez * o, Z = z - ex * o; const a = 1.2 + hs * 2.4;
    add([[X - ex * a - ez, gH(0, Z), Z - ez * a + ex], [X + ex * a - ez * .6, gH(0, Z), Z + ez * a + ex * .6], [X + ex * a * .8 + ez, gH(0, Z), Z + ez * a * .8 - ex], [X - ex * a * .7 + ez * .8, gH(0, Z), Z - ez * a * .7 - ex * .8]],
      hs > .6 ? fogc('#2a3248', dd(x, z)) : fogc('#151821', dd(x, z)), { opacity: hs > .6 ? .55 : .8 }); }));
  // разметка: полосы (прерывистые), края (сплошные)
  RD.filter(r => r.lanes >= 2 && r.kind !== 'service').forEach((r, ri) => {
    for (let l = 1; l < r.lanes; l++) { const o = -r.w / 2 + r.w * l / r.lanes; const two = !r.oneway && l === r.lanes / 2;
      along(r.p, two ? 1.6 : 9, ri).forEach(([x, z, ex, ez]) => { if (dd(x, z) > 420) return; const L = two ? 1.65 : 3; [two ? -.12 : 0, two ? .12 : 0].filter((v, i) => two || i === 0).forEach(sh => {
        const X = x + ez * (o + sh), Z = z - ex * (o + sh); add([[X - ez * .07, gH(0, Z), Z + ex * .07], [X + ex * L - ez * .07, gH(0, Z), Z + ez * L + ex * .07], [X + ex * L + ez * .07, gH(0, Z), Z + ez * L - ex * .07], [X + ez * .07, gH(0, Z), Z - ex * .07]], fogc('#9aa2b4', dd(x, z)), { opacity: .5 }); }); }); } });
  // газон-разделитель Абая: бордюр + трава с листвой
  D.roads.filter(ABAY).forEach(r => { const [x, z] = cen(r.p); strip(r.p, -r.w / 2 - 2.25, -r.w / 2).forEach(q => add(q, fogc('#4a5062', dd(x, z)))); strip(r.p, -r.w / 2 - 2.25, -r.w / 2 - .3).forEach(q => add(q, fogc('#1c2418', dd(x, z)))); });
  // выделенная полоса для автобусов вдоль правого края Абая: толстый пунктир
  D.roads.filter(ABAY).forEach((r, ri) => along(r.p, 2, ri).forEach(([x, z, ex, ez]) => { if (dd(x, z) > 200) return; const o = r.w / 2 - 3.3; const X = x + ez * o, Z = z - ex * o;
    add([[X - ez * .12, gH(0, Z), Z + ex * .12], [X + ex - ez * .12, gH(0, Z), Z + ez + ex * .12], [X + ex + ez * .12, gH(0, Z), Z + ez - ex * .12], [X + ez * .12, gH(0, Z), Z - ex * .12]], fogc('#a8b0c0', dd(x, z)), { opacity: .55 }); }));
  // «зебры»: полосы поперёк перехода
  D.crossings.forEach(s => { for (let i = 0; i + 1 < s.p.length; i++) { const [ax, az] = s.p[i], [bx, bz] = s.p[i + 1]; const L = Math.hypot(bx - ax, bz - az); if (L < 2) continue; const ex = (bx - ax) / L, ez = (bz - az) / L;
    for (let u = .6; u < L - .4; u += 1.1) { const X = ax + ex * u, Z = az + ez * u; if (dd(X, Z) > 380) continue; const w = 2.1;
      add([[X - ez * w, gH(0, Z), Z + ex * w], [X - ez * w + ex * .55, gH(0, Z), Z + ex * w + ez * .55], [X + ez * w + ex * .55, gH(0, Z), Z - ex * w + ez * .55], [X + ez * w, gH(0, Z), Z - ex * w]], fogc('#c8cfdc', dd(X, Z)), { opacity: .62 }); } } });
  // люки
  RD.filter(r => r.kind !== 'service').forEach((r, ri) => along(r.p, 41, 13).forEach(([x, z, ex, ez], j) => { if (dd(x, z) > 160) return; const o = (hash(ri + j * 3) - .5) * r.w * .5;
    const X = x + ez * o, Z = z - ex * o; add(disc(X, Z, .42, 12), fogc('#0c0f16', dd(X, Z)), { stroke: fogc('#454c5e', dd(X, Z)), strokeWidth: 1 }); }));
  // лужи: отражают небо и луну
  for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const X0 = Math.floor(c.x / 9) * 9 + i * 9, Z0 = Math.floor(c.z / 9) * 9 + j * 9; const hs = hash(X0 * 1.31 + Z0 * 7.7); if (hs > .16) continue;
    const X = X0 + hash(X0 + Z0) * 7, Z = Z0 + hash(Z0 - X0) * 7, r = .5 + hash(X0 * Z0) * 1.1; if (g.dist(X, Z) > 55 || g.dist(X, Z) < 7) continue; const pts = disc(X, Z, r, 14).map((q, k) => [X + (q[0] - X) * (1 + .35 * Math.sin(k * 2.1 + hs * 40)), q[1] + .01, Z + (q[2] - Z) * (.7 + .3 * Math.cos(k * 1.7))] as V3);
    add(pts, fogc('#1c2540', g.dist(X, Z)), { opacity: .85 }); add(pts.slice(2, 6).map(q => [X + (q[0] - X) * .6, q[1] + .01, Z + (q[2] - Z) * .6] as V3), '#8fa8d8', { opacity: .1 }); }
  // опавшие листья (карагач, тополь): мелкие пятна у камеры
  { const L: string[] = ['', '', '']; const S = .8; for (let i = -28; i <= 28; i++) for (let j = -28; j <= 28; j++) { const X0 = Math.floor(c.x / S) * S + i * S, Z0 = Math.floor(c.z / S) * S + j * S; const hs = hash(X0 * 3.1 + Z0 * 1.7);
      if (hs > .3) continue; const X = X0 + hash(X0 - Z0) * S, Z = Z0 + hash(Z0 + X0 * 2) * S; const p = g.P(X, gH(X, Z), Z); if (!p || p[0] < -10 || p[0] > 1090 || p[1] > 1930) continue;
      const r = .07 * p[2], a = hs * 60; L[Math.floor(hs * 10) % 3] += `M${(p[0] - r * Math.cos(a)).toFixed(1)},${(p[1] - r * .35 * Math.sin(a)).toFixed(1)}L${(p[0] + r * Math.cos(a)).toFixed(1)},${(p[1] + r * .35 * Math.sin(a)).toFixed(1)}`; }
    ['#5a4420', '#3a2e18', '#6a5626'].forEach((col, i) => L[i] && out.push(<path key={'lf' + i} d={L[i]} stroke={col} strokeWidth={4} strokeLinecap="round" opacity={.7} />)); }
  return <g>{out}</g>; };

// ───────── здания
type Sty = 'stal' | 'panel' | 'low' | 'pub' | 'glass' | 'palace';
const PAL: Record<Sty, string[]> = { stal: ['#c9a77e', '#d2b48a', '#bfa080', '#c99a82', '#b8a88a', '#d4c09a'], panel: ['#9a9a94', '#a6a29a', '#8d929c'], low: ['#b0a490', '#8e8a84', '#a89880'], pub: ['#c8bfa8', '#d0c4a6'], glass: ['#16303c'], palace: ['#d8d2c4'] };
const ROOF = ['#3d4a44', '#4a3a36', '#3e4450', '#4c4a40'];
const roadNear = (x: number, z: number, R: number) => D.roads.some(r => r.kind !== 'service' && r.kind !== 'living_street' && r.p.some((q, i) => { if (i === 0) return false; const a = r.p[i - 1];
  const L2 = (q[0] - a[0]) ** 2 + (q[1] - a[1]) ** 2 || 1; const t = clamp(((x - a[0]) * (q[0] - a[0]) + (z - a[1]) * (q[1] - a[1])) / L2); return Math.hypot(a[0] + (q[0] - a[0]) * t - x, a[1] + (q[1] - a[1]) * t - z) < R + r.w / 2; }));
const SIGNBY: Record<string, SignT> = Object.fromEntries(SIGNS.map(s => [s.t1, s]));
const signFor = (t: string, i: number): SignT => SIGNBY[t] || { t1: t, t2: ['ДОБРО ПОЖАЛОВАТЬ', 'ЕЖЕДНЕВНО 9–21', 'ВХОД СО ДВОРА'][i % 3], bg: ['#1e4a8a', '#7a2a3a', '#2a5a4a', '#5a3a7a'][i % 4], fg: '#ffffff', ac: '#ffd23f', logo: 'cart' };
// заранее: стиль, цвет, витрины по каждому дому (детерминированно)
let FAR0 = 0; let ARB: XZ[] = []; let GTREES: XZ[] = []; let FARC: FarF[] = [];
type FarF = { x: number; z: number; t: number; w: number; dp: number; h: number; c: string };
const mkBINFO = () => D.buildings.map((b, i) => { const hs = hash(+b.id % 9973 + i);
  const sty: Sty = b.kind === 'palace' ? 'palace' : b.kind === 'glass' ? 'glass' : b.lv >= 6 ? 'panel' : b.kind === 'university' || b.kind === 'public' || b.name.includes('Спорт') ? 'pub' : b.lv <= 2 ? 'low' : 'stal';
  const pal = PAL[sty]; const cx = b.p.reduce((a, q) => a + q[0], 0) / b.p.length, cz = b.p.reduce((a, q) => a + q[1], 0) / b.p.length;
  const base = Math.max(...b.p.map(q => gH(q[0], q[1]))) + .3; let A = 0, Pm = 0; b.p.forEach((q, j) => { const r = b.p[(j + 1) % b.p.length]; A += q[0] * r[1] - r[0] * q[1]; Pm += Math.hypot(r[0] - q[0], r[1] - q[1]); });
  const convex = b.p.every((q, j) => { const a = b.p[(j - 1 + b.p.length) % b.p.length], c2 = b.p[(j + 1) % b.p.length]; return (q[0] - a[0]) * (c2[1] - q[1]) - (q[1] - a[1]) * (c2[0] - q[0]) >= -.5; });
  const hip = (sty === 'stal' || sty === 'pub') && convex && b.p.length <= 8 && !b.roof;
  const edges = b.p.map((q, j) => { const r = b.p[(j + 1) % b.p.length]; const mx = (q[0] + r[0]) / 2, mz = (q[1] + r[1]) / 2; return { shop: sty !== 'pub' && sty !== 'palace' && b.lv >= 2 && (i >= FAR0 ? hash(i + j) < .5 : roadNear(mx, mz, 16)) }; });
  // Дворец спорта: надпись на самом длинном фасаде к Абая
  let tEdge = -1, tL = 0; if (sty === 'palace') b.p.forEach((q, j) => { const r = b.p[(j + 1) % b.p.length]; const L = Math.hypot(r[0] - q[0], r[1] - q[1]); if (-(r[0] - q[0]) / L > .7 && L > tL) { tL = L; tEdge = j; } });
  return { tEdge, far: i >= FAR0, sty, col: pal[Math.floor(hs * pal.length)], cx, cz, base, top: base + b.h + (sty === 'stal' ? .6 : 0), A: A / 2, Pm, hip, edges, fh: sty === 'panel' ? 2.85 : sty === 'stal' ? 3.25 : 3.4, g0: sty === 'stal' ? 3.9 : sty === 'panel' ? 3.0 : 3.6 }; });
let BINFO: ReturnType<typeof mkBINFO> = [];
// деревья вдоль улиц (Алматы — город аллей: карагачи и тополя по арыкам с обеих сторон), в данных OSM их мало — досаживаем
const inB = (x: number, z: number) => D.buildings.some(b => { let c2 = false; for (let i = 0, j = b.p.length - 1; i < b.p.length; j = i++) { const [xi, zi] = b.p[i], [xj, zj] = b.p[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c2 = !c2; } return c2; });
// «ковёр» города до горизонта (для видов сверху): кварталы сетки Алматы — коробки домов и кроны, рисуются пачками по полосам дальности
const FarCity = (g: Ctx, items: Item[]) => { const B = 8; const bands: Record<string, string>[] = Array.from({ length: B }, () => ({ wl: '', ws: '', rf: '', tr: '', win: '' }));
  const ca = Math.cos(.077), sa = Math.sin(.077); const ux = ca, uz = sa, vx = -sa, vz = ca;
  FARC.forEach(f => { const d = g.dist(f.x, f.z); const v = g.cam(f.x, gH(f.x, f.z), f.z); if (v[2] < 30) return; const sx = g.CX + g.c.f * v[0] / v[2]; if (sx < -200 || sx > 1280) return; const bi = Math.min(B - 1, Math.floor((d - 300) / 300)); const b = bands[Math.max(0, bi)]; const y = gH(f.x, f.z);
    if (f.t === 1) { const p = g.P(f.x, y + f.h * .62, f.z); if (!p) return; const rx = f.w * p[2] * .5, ry = f.h * p[2] * .4; b.tr += `M${(p[0] - rx).toFixed(1)},${p[1].toFixed(1)}a${rx.toFixed(1)},${ry.toFixed(1)} 0 1 0 ${(2 * rx).toFixed(1)},0a${rx.toFixed(1)},${ry.toFixed(1)} 0 1 0 ${(-2 * rx).toFixed(1)},0`; return; }
    const pt = (a: number, c2: number, h: number): V3 => [f.x + ux * a + vx * c2, y + h, f.z + uz * a + vz * c2]; const W2 = f.w / 2, D2 = f.dp / 2;
    ([[W2, 0, ux, uz], [-W2, 0, -ux, -uz], [0, D2, vx, vz], [0, -D2, -vx, -vz]] as number[][]).forEach(([a, c2, nx, nz]) => { if ((g.c.x - f.x - nx * (Math.abs(a) + Math.abs(c2))) * nx + (g.c.z - f.z - nz * (Math.abs(a) + Math.abs(c2))) * nz <= 0) return;
      const ta = c2 ? W2 : 0, tc = a ? D2 : 0; const q = g.path([pt(a - ta, c2 - tc, 0), pt(a + ta, c2 + tc, 0), pt(a + ta, c2 + tc, f.h), pt(a - ta, c2 - tc, f.h)]); if (!q) return; const lit = nx * MOON[0] + nz * MOON[1]; if (lit > 0) b.wl += q; else b.ws += q; });
    if (g.y0 > y + f.h) { const q = g.path([pt(-W2, -D2, f.h), pt(W2, -D2, f.h), pt(W2, D2, f.h), pt(-W2, D2, f.h)]); if (q) b.rf += q; } });
  bands.forEach((b, i) => { const d = 300 + i * 300 + 300; items.push({ d: d + 140, el: <g key={'fc' + i}>{b.ws && <path d={b.ws} fill={nite('#b8a080', -.6, d)} />}{b.wl && <path d={b.wl} fill={nite('#c9a77e', .7, d)} />}{b.rf && <path d={b.rf} fill={fogc('#2a2e38', d)} />}{b.tr && <path d={b.tr} fill={fogc('#1e1a18', d)} opacity={.9} />}</g> }); }); };
// ───────── сцены: Абай × Байтурсынова, Арбат (Жибек Жолы). Подготовка один раз на сцену, переключение — по prop scene
const ll = (lat: number, lon: number, o: number[]) => ({ x: (lon - o[1]) * 111320 * Math.cos(o[0] * Math.PI / 180), z: (lat - o[0]) * 110540 });
let KZH = { x: 0, z: 0 }, KOK = { x: 0, z: 0, hill: 245 }, CIRC = { x: 0, z: 0 };
const PREP: Record<string, unknown[]> = {}; const SRC: Record<string, unknown> = { abay: DATA, arbat: ARBAT };
export const useScene = (key: string) => { if (SCENE === key) return; SCENE = key;
  if (PREP[key]) { [D, BINFO, GTREES, FARC, FAR0, KZH, KOK, CIRC, ARB] = PREP[key] as [SceneD, typeof BINFO, XZ[], FarF[], number, typeof KZH, typeof KOK, typeof CIRC, XZ[]]; return; }
  D = JSON.parse(JSON.stringify(SRC[key])) as SceneD; const o = (D as unknown as { origin: number[] }).origin;
  KZH = ll(43.2442, 76.9567, o); KOK = { ...ll(43.2316, 76.9764, o), hill: 245 }; CIRC = ll(43.2395, 76.9198, o);
  if (key === 'abay') {
  D.roads.forEach(r => { if (!ABAY(r)) return; r.p = r.p.map((q, i) => { const a = r.p[Math.max(0, i - 1)], b = r.p[Math.min(r.p.length - 1, i + 1)]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [q[0] + (b[1] - a[1]) / L * 2.2, q[1] - (b[0] - a[0]) / L * 2.2]; }); });
  // башня бизнес-центра «Байқоңыр» (стекло, ~17 этажей по фото; в OSM — 2 этажа)
  D.buildings.forEach(b => { if (b.name.includes('Байқоңыр')) { b.lv = 3; b.h = 3 * 3.6; b.kind = 'glass'; } if (b.name.includes('Шолақ')) { b.h = 15; b.kind = 'palace'; } });
  D.buildings.push({ id: '800000001', p: [[48, -52], [78, -50], [80, -24], [50, -26]], lv: 17, h: 17 * 3.6, kind: 'glass', roof: false, name: 'башня БЦ', street: '', num: '' });
  }
  // город за пределами карты: продолжаем Абая и Байтурсынова до 2.5 км (дома 4–12 этажей, аллеи), чтобы вдали не было пустоты
  FAR0 = D.buildings.length; if (SCENE === 'abay')
  ([[[0, 1.2], [1, .077], 30, 'Абай даңғылы'], [[0, 1.2], [-1, -.077], 30, 'Абай даңғылы'], [[3.3, -36.6], [.094, -1], 17, 'Байтұрсынұлы көшесі'], [[-6, 61.4], [-.094, 1], 14, 'Байтұрсынұлы көшесі']] as [number[], number[], number, string][]).forEach(([o, dv, w, name], ai) => {
    const L = Math.hypot(dv[0], dv[1]), ex = dv[0] / L, ez = dv[1] / L; D.roads.push({ p: [[o[0] + ex * 380, o[1] + ez * 380], [o[0] + ex * 2600, o[1] + ez * 2600]], w, lanes: w > 20 ? 8 : 4, kind: 'secondary', oneway: false, name });
    [-1, 1].forEach(sd => { let u = 430 + hash(ai * 7 + sd) * 30; let n = 0; while (u < 2400) { const hs = hash(ai * 1000 + n * 7 + sd * 3); const len = 18 + hs * 26, dep = 11 + hash(hs * 9) * 6, off = w / 2 + 16 + hash(hs * 5) * 18;
      const lv = hs < .1 ? 9 + Math.floor(hash(hs * 3) * 5) : 4 + Math.floor(hash(hs * 7) * 3); const nx = ez * sd, nz = -ex * sd; const ax = o[0] + ex * u + nx * off, az = o[1] + ez * u + nz * off;
      let pp = [[ax, az], [ax + ex * len, az + ez * len], [ax + ex * len + nx * dep, az + ez * len + nz * dep], [ax + nx * dep, az + nz * dep]]; const A2 = pp.reduce((a, q, j) => { const r = pp[(j + 1) % 4]; return a + q[0] * r[1] - r[0] * q[1]; }, 0); if (A2 < 0) pp = pp.reverse();
      D.buildings.push({ id: String(810000000 + ai * 10000 + n * 2 + (sd > 0 ? 1 : 0)), p: pp, lv, h: lv * 3.2, kind: lv >= 9 ? 'yes' : 'apartments', roof: false, name: '', street: '', num: '' }); u += len + 8 + hash(hs * 11) * 22; n++; } }); });
  // контуры — против часовой стрелки (x восток, z север): иначе нормали смотрят внутрь и видны изнанки стен
  D.buildings.forEach(b => { const A = b.p.reduce((a, q, j) => { const r = b.p[(j + 1) % b.p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0); if (A < 0) b.p.reverse(); });
  // Арбат: пешеходная Жибек Жолы шириной ~18 м (в OSM — линия), ЦУМ — стекло с буквами на крыше
  ARB = []; if (key === 'arbat') { const main = D.paths.find(s => s.kind === 'pedestrian' && segLen(s.p) > 300 && s.p.some(q => Math.hypot(q[0], q[1]) < 20));
    if (main) { ARB = main.p; D.paths.forEach(s => { if (s.kind !== 'pedestrian' || !(s === main || s.p.some(q => main.p.some(m => Math.hypot(m[0] - q[0], m[1] - q[1]) < 1)))) return;
      s.w = s === main || Math.abs(s.p[s.p.length - 1][1] - s.p[0][1]) < 8 ? 9 : 4; }); }
    D.buildings.forEach(b => { if (b.name === 'ЦУМ') { b.kind = 'glass'; b.h = 6 * 4.2; } });
    D.trees = D.trees.filter(q => !ARB.length || ARB.every((m, i) => i === 0 || segD(q, ARB[i - 1], m) > 8.5)); }
  BINFO = mkBINFO();
  GTREES = []; D.roads.filter(ABAY).forEach((r, ri) => along(r.p, 11, 3 + ri * 4).forEach(([x, z, ex, ez], j) => { const o = -(r.w / 2 + 1.1); const X = x + ez * o, Z = z - ex * o;
    if (Math.hypot(X, Z) > 470 || Math.hypot(X, Z) < 26 || D.crossings.some(c2 => c2.p.some(q => Math.hypot(q[0] - X, q[1] - Z) < 6)) || hash(ri * 5 + j) < .15) return; GTREES.push([X, Z, .5 + hash(j * 3 + ri) * .2]); }));
   D.roads.filter(r => r.kind === 'secondary' || r.kind === 'tertiary').forEach((r, ri) => along(r.p, 7.5, hash(ri) * 5).forEach(([x, z, ex, ez], j) => [-1, 1].forEach(sd => {
    const o = sd * (r.w / 2 + 2.3 + hash(ri + j * 7 + sd) * .8); const X = x + ez * o + ex * (hash(j + sd) - .5) * 2, Z = z - ex * o + ez * (hash(j * 3 + sd) - .5) * 2;
    const far = r.name && D.roads.indexOf(r) >= D.roads.length - 4; if (Math.hypot(X, Z) > (far ? 2000 : 470) || (far && Math.hypot(X, Z) < 400) || roadNear(X, Z, 1.2) || inB(X, Z) || D.crossings.some(c2 => c2.p.some(q => Math.hypot(q[0] - X, q[1] - Z) < 4)) || D.trees.some(q => Math.abs(q[0] - X) < 3 && Math.abs(q[1] - Z) < 3) || hash(ri * 17 + j * 3 + sd) < .12) return;
    GTREES.push([X, Z]); })));
  if (ARB.length) along(ARB, 8.5, 2).forEach(([x, z, ex, ez], j) => [-1, 1].forEach(sd => { const X = x + ez * sd * 5.3, Z = z - ex * sd * 5.3;
    if (roadNear(X, Z, 3) || hash(j * 7 + sd) < .08) return; GTREES.push([X, Z, .78 + hash(j + sd * 3) * .22]); }));
  FARC = []; { const ca = Math.cos(.077), sa = Math.sin(.077); for (let i = -45; i <= 45; i++) for (let j = -45; j <= 45; j++) { const u = i * 58, v = j * 58; const x = u * ca - v * sa, z = u * sa + v * ca; const r = Math.hypot(x, z);
    if (r < 430 || r > 2700) continue; if (SCENE === 'abay' && (Math.abs(z - x * .077) < 60 || Math.abs(x + z * .094) < 50)) continue; // вдоль продолжений Абая и Байтурсынова уже стоят дома
    const hs = hash(i * 131.7 + j * 17.3); if (hs < .5) { const lv = hs < .05 ? 9 + Math.floor(hash(i + j * 3) * 6) : 2 + Math.floor(hash(i * 3 + j) * 4); FARC.push({ x: x + (hash(i + j) - .5) * 14, z: z + (hash(j - i) - .5) * 14, t: 0, w: 14 + hash(i * j + 1) * 20, dp: 10 + hash(i - j * 7) * 8, h: lv * 3.2, c: PAL.stal[Math.floor(hash(i + 7 * j) * 6)] }); }
    for (let m = 0; m < 3; m++) if (hash(i * 7 + j * 3 + m) < .75) FARC.push({ x: x + (hash(i * 3 + m) - .5) * 50, z: z + (hash(j * 5 + m) - .5) * 50, t: 1, w: 7 + hash(i + m) * 5, dp: 0, h: 13 + hash(j + m) * 8, c: '' }); } }
  PREP[key] = [D, BINFO, GTREES, FARC, FAR0, KZH, KOK, CIRC, ARB]; };
const shopAt = (x: number, z: number) => D.shops.find(s => Math.hypot(s.p[0] - x, s.p[1] - z) < 14);

const Facade = (g: Ctx, b: Bld, I: typeof BINFO[0], j: number, bi: number, items: Item[]) => {
  const q0 = b.p[j], q1 = b.p[(j + 1) % b.p.length]; const ex0 = q1[0] - q0[0], ez0 = q1[1] - q0[1]; const L = Math.hypot(ex0, ez0); if (L < .8) return;
  const ex = ex0 / L, ez = ez0 / L, nx = ez, nz = -ex; // наружная нормаль (обход против часовой)
  const vx = g.c.x - q0[0], vz = g.c.z - q0[1]; if (vx * nx + vz * nz <= .05) return; // задняя грань
  const lit = nx * MOON[0] + nz * MOON[1]; const { sty, col, base, top, fh, g0 } = I; const ped = top - (sty === 'stal' ? .6 : 0);
  const W = (u: number, y: number, d = 0): V3 => [q0[0] + ex * u + nx * d, y, q0[1] + ez * u + nz * d];
  const Q = (u0: number, u1: number, y0: number, y1: number, d = 0) => g.path([W(u0, y0, d), W(u1, y0, d), W(u1, y1, d), W(u0, y1, d)]);
  const SQ = (u: number, y0: number, y1: number, d0: number, d1: number) => g.path([W(u, y0, d0), W(u, y0, d1), W(u, y1, d1), W(u, y1, d0)]); // торцевая грань выступа
  const BQ = (u0: number, u1: number, y: number, d0: number, d1: number) => g.path([W(u0, y, d0), W(u1, y, d0), W(u1, y, d1), W(u0, y, d1)]); // горизонталь выступа
  const bw0 = sty === 'panel' ? 3.0 : sty === 'pub' ? 4.2 : 3.4; const nb = Math.max(1, Math.round(L / bw0)), bw = L / nb;
  const rows = Math.max(1, Math.round((ped - base - g0) / fh) + 1); const shop = I.edges[j].shop;
  const CH = Math.max(1, Math.round(22 / bw)); // кусок фасада ≈ 22 м — отдельный объект для сортировки
  const sideU = (vx * ex + vz * ez); // где камера вдоль стены: для видимой стороны выступов
  for (let c0 = 0; c0 < nb; c0 += CH) { const c1 = Math.min(nb, c0 + CH); const ua = c0 * bw, ub = c1 * bw;
    const dA = g.dist(W(ua, 0)[0], W(ua, 0)[2]), dB = g.dist(W(ub, 0)[0], W(ub, 0)[2]); const dm = (dA + dB) / 2; const dKey = Math.max(dA, dB);
    const px = g.c.f * bw / Math.max(1, dm); // ширина пролёта в пикселях
    const flat: React.ReactNode[] = [], prot: { u: number; el: React.ReactNode }[] = []; let k = 0;
    const F = (d: string | null, fill: string, o?: number) => { if (d) flat.push(<path key={k++} d={d} fill={fill} opacity={o} />); };
    const PR = (u: number, d: string | null, fill: string, o?: number) => { if (d) prot.push({ u, el: <path key={'p' + k++} d={d} fill={fill} opacity={o} /> }); };
    const gA = gH(W(ua, 0)[0], W(ua, 0)[2]) - .4, gB = gH(W(ub, 0)[0], W(ub, 0)[2]) - .4;
    const wall = g.path([W(ua, gA), W(ub, gB), W(ub, top), W(ua, top)]); if (!wall) continue;
    F(wall, nite(col, lit, dm));
    // свет луны сверху, к земле темнее
    F(Q(ua, ub, base - 1, base + (top - base) * .38), '#000000', .26); F(Q(ua, ub, base - 1, base + 1.2), '#000000', .25);
    // цоколь
    F(g.path([W(ua, gA), W(ub, gB), W(ub, base + .7), W(ua, base + .7)]), nite(mix(col, '#5a5048', .6), lit, dm));
    if (px > 2.2) for (let bi2 = c0; bi2 < c1; bi2++) { const u0 = bi2 * bw, um = u0 + bw / 2; const hs0 = hash(+b.id % 7919 + bi2 * 13 + j * 101);
      // швы панелей / пилястры
      if (sty === 'panel' && px > 5) F(Q(u0 - .04, u0 + .04, base, ped), '#000000', .3);
      if (sty === 'stal' && bi2 % 2 === 0 && bi2 > 0 && px > 8) { PR(u0, Q(u0 - .28, u0 + .28, base + g0, ped - .5, .14), nite(col, lit, dm, .05)); }
      if (sty === 'palace') continue;
      if (sty === 'glass') { // витраж: этажные полосы, импосты, отражение неба и луны, редкие тёмные кабинеты
        if (px > 3) { let ln = ''; for (let r = 1; r < rows + 1; r++) { const y = base + g0 + (r - 1) * fh; if (y > ped) break; ln += g.seg(W(u0, y, .02), W(u0 + bw, y, .02)); } ln += g.seg(W(u0, base, .02), W(u0, ped, .02)) + g.seg(W(um, base + g0, .02), W(um, ped, .02));
          flat.push(<path key={k++} d={ln} stroke={nite('#5a7888', lit, dm)} strokeWidth={Math.max(.8, g.c.f * .09 / Math.max(1, dm))} fill="none" />); }
        if (px > 2) { let sp = ''; for (let r = 1; r < rows + 1; r++) { const y = base + g0 + (r - 1) * fh; if (y + .9 > ped) break; sp += g.path([W(u0, y, .015), W(u0 + bw, y, .015), W(u0 + bw, y + .9, .015), W(u0, y + .9, .015)]) || ''; } if (sp) flat.push(<path key={k++} d={sp} fill={fogc('#0a141a', dm)} opacity={.75} />); }
        F(g.path([W(u0, base + g0, .01), W(u0 + bw, base + g0, .01), W(u0 + bw * (hs0 > .5 ? .2 : .8), ped, .01)]), '#9ec0e0', .04 + hs0 * .04);
        continue; }
      for (let r = 0; r < rows; r++) { const isG = r === 0; const y0 = isG ? base + .7 : base + g0 + (r - 1) * fh; const yh = isG ? g0 - .7 : fh; if (y0 + yh > ped + .1) break;
        const hs = hash(+b.id % 7919 + bi2 * 7 + r * 131 + j * 17);
        if (isG && shop) { // витрина первого этажа
          const a0 = u0 + .25, a1 = u0 + bw - .25, v0 = y0 + .25, v1 = y0 + yh - .9;
          F(Q(a0 - .08, a1 + .08, v0 - .08, v1 + .08), nite('#3a3e48', lit, dm)); F(Q(a0, a1, v0, v1), fogc('#0a0d16', dm));
          if (px > 10) { F(g.path([W(a0, v1), W(a0 + (a1 - a0) * .55, v1), W(a0, v0 + (v1 - v0) * .3)]), '#7a96c8', .07 * (1 - fogK(dm)));
            F(Q(um - .04, um + .04, v0, v1), nite('#3a3e48', lit, dm)); if (hs < .3) F(Q(a0 + .1, a1 - .1, v0, v0 + .9), nite('#4a4f5a', lit, dm)); }
          continue; }
        const ww = sty === 'panel' ? .5 : sty === 'pub' ? .5 : sty === 'low' ? .62 : .42, wh = sty === 'pub' ? .66 : .55;
        const a0 = um - bw * ww / 2, a1 = um + bw * ww / 2, v0 = y0 + yh * (isG ? .3 : .24), v1 = v0 + yh * wh;
        const cand = hs < .028, ph = hs > .975; const fl = .75 + .25 * Math.sin(g.t * (6 + hs * 5) + bi2);
        if (px < 7) { F(Q(a0, a1, v0, v1), fogc(cand ? '#3a2410' : '#0b0f1c', dm)); continue; }
        // откос → стекло вглубь → створки
        F(Q(a0, a1, v0, v1), nite('#1a1c24', lit, dm, -.1));
        const dd = -.22; const rv = sideU < u0 ? .12 : 0, rv2 = sideU > u0 + bw ? .12 : 0;
        F(Q(a0 + rv, a1 - rv2, v0 + .02, v1 - .1, dd), cand ? '#1a120c' : ph ? '#121a2a' : fogc(hs > .6 ? '#101524' : '#0b0f1c', dm));
        if (!cand && !ph && px > 12) F(g.path([W(a0 + .1, v1 - .1, dd), W(a0 + (a1 - a0) * .5, v1 - .1, dd), W(a0 + .1, v0 + (v1 - v0) * .4, dd)]), '#8fa8d8', .1 * (1 - fogK(dm)));
        if (px > 12) { F(Q(um - .035, um + .035, v0, v1 - .1, dd + .02), nite('#d8ccb8', lit, dm), .55); F(Q(a0, a1, v1 - (v1 - v0) * .3 - .03, v1 - (v1 - v0) * .3 + .03, dd + .02), nite('#d8ccb8', lit, dm), .45);
          if (hs > .45 && hs < .6) F(Q(a0 + .05, a0 + (a1 - a0) * .3, v0 + .05, v1 - .12, dd + .01), nite('#6a5a48', lit, dm), .7); } // штора
        if (cand) { const p = g.P(...W(um, v0 + .35, -.25)); if (p) flat.push(<g key={k++}><circle cx={p[0]} cy={p[1]} r={Math.max(1.2, .55 * p[2])} fill="#ff9a3a" opacity={.25 * fl} style={{ filter: 'blur(3px)' }} /><circle cx={p[0]} cy={p[1]} r={Math.max(.7, .06 * p[2])} fill="#ffd890" opacity={.9 * fl} /></g>); }
        if (ph) { const p = g.P(...W(um + .1, v0 + .7, -.4)); if (p) flat.push(<circle key={k++} cx={p[0]} cy={p[1]} r={Math.max(1, .5 * p[2])} fill="#9ec4ff" opacity={.18} style={{ filter: 'blur(3px)' }} />); }
        // кондиционеры и тарелки — примета любого алматинского дома
        if (!isG && px > 10) { const h2 = hash(hs * 53); if (h2 < .16) { const ax = h2 < .08 ? a1 + .15 : a0 - .95; PR(ax + .4, BQ(ax, ax + .8, v0 - .05, 0, .32), nite('#8a8e96', lit, dm, -.3)); PR(ax + .4, SQ(sideU < ax ? ax : ax + .8, v0 - .05, v0 + .5, 0, .32), nite('#9a9ea6', lit, dm, -.2)); PR(ax + .41, Q(ax, ax + .8, v0 - .05, v0 + .5, .32), nite('#c4c6ca', lit, dm));
            const p = g.P(...W(ax + .4, v0 + .22, .33)); if (p && p[2] > 30) prot.push({ u: ax + .42, el: <circle key={'ac' + k++} cx={p[0]} cy={p[1]} r={.17 * p[2]} fill="none" stroke={nite('#5a5e66', lit, dm)} strokeWidth={Math.max(.5, .03 * p[2])} /> }); }
          else if (h2 > .95) { const p = g.P(...W(a1 + .45, v1 - .2, .35)); if (p) prot.push({ u: a1 + .45, el: <g key={'dh' + k++}><ellipse cx={p[0]} cy={p[1]} rx={.36 * p[2]} ry={.4 * p[2]} fill={nite('#b8bcc4', lit, dm)} /><ellipse cx={p[0] + .05 * p[2]} cy={p[1]} rx={.26 * p[2]} ry={.3 * p[2]} fill={nite('#9a9ea8', lit, dm)} /></g> }); } }
        // подоконник (выступ), наличник-арка у сталинок
        PR(um, Q(a0 - .1, a1 + .1, v0 - .1, v0, .1), nite(sty === 'stal' ? '#efe0c6' : '#b0b4bc', lit, dm, .08));
        if (sty === 'stal' && px > 14) { const A = g.P(...W(a0 - .1, v1 + .04, .06)), B = g.P(...W(um, v1 + .42, .06)), C = g.P(...W(a1 + .1, v1 + .04, .06));
          if (A && B && C) flat.push(<path key={k++} d={`M${A[0]},${A[1]} Q${B[0]},${B[1]} ${C[0]},${C[1]}`} stroke={nite('#efe0c6', lit, dm, .06)} strokeWidth={Math.max(.8, .09 * A[2])} fill="none" />); }
        // балконы: сталинка — через этаж по осям, панелька — лоджии
        const balc = !isG && ((sty === 'stal' && r % 2 === 1 && bi2 % 3 === 1 && nb >= 4) || (sty === 'panel' && bi2 % 2 === 0));
        if (balc && px > 9) { const b0 = a0 - .4, b1 = a1 + .4, bv0 = y0 - .05, bv1 = y0 + (sty === 'panel' ? 1.15 : .95), dep = sty === 'panel' ? 1.1 : .85; const bcol = sty === 'panel' ? '#9aa0aa' : mix(col, '#efe0c6', .3);
          PR(um, BQ(b0, b1, bv0, 0, dep), nite(col, lit, dm, -.45));
          PR(um, SQ(sideU < um ? b0 : b1, bv0, bv1, 0, dep), nite(col, lit, dm, -.3));
          PR(um + .01, Q(b0, b1, bv0, bv1, dep), nite(bcol, lit, dm, .04));
          if (sty === 'stal' && px > 16) for (let s = 1; s < 8; s++) PR(um + .02, Q(b0 + (b1 - b0) * s / 8 - .02, b0 + (b1 - b0) * s / 8 + .02, bv0 + .1, bv1 - .08, dep + .01), nite('#8a7050', lit, dm, -.2));
          // застеклённые балконы (у каждого жильца — своё остекление)
          if (hash(hs * 91) > .45 && px > 12) { const gy = bv1 + (sty === 'panel' ? 1.2 : 1.35); PR(um + .015, Q(b0, b1, bv1, gy, dep), fogc(hash(hs * 7) > .5 ? '#0e1424' : '#141a28', dm));
            PR(um + .016, BQ(b0, b1, gy, 0, dep + .05), nite('#6a6e78', lit, dm)); for (let s = 0; s <= 4; s++) PR(um + .017, Q(b0 + (b1 - b0) * s / 4 - .03, b0 + (b1 - b0) * s / 4 + .03, bv1, gy, dep + .01), nite(hash(hs * 3) > .5 ? '#d8d4cc' : '#7a5a3a', lit, dm), .8);
            PR(um + .018, g.path([W(b0 + .1, gy - .05, dep + .02), W(b0 + (b1 - b0) * .4, gy - .05, dep + .02), W(b0 + .1, bv1 + .5, dep + .02)]), '#8fa8d8', .1 * (1 - fogK(dm))); }
          if (hs > .7 && px > 14) PR(um + .02, Q(b0 + .2, b0 + .9, bv1, bv1 + .5, dep - .2), nite('#4a5a6a', lit, dm), .9); } // хлам на балконе
      }
      // водосточная труба
      if (bi2 % 5 === 4 && px > 10 && sty !== 'panel') PR(u0, Q(u0 - .06, u0 + .06, base, ped, .12), nite('#6a7480', lit, dm, -.1));
    }
    // Дворец спорта (по фото): каменный цоколь, тёмная лента витража, козырёк, белый фриз с надписью и баннерами
    if (sty === 'palace') { F(Q(ua, ub, base, base + 3.4), nite('#9a968c', lit, dm)); F(Q(ua, ub, base + 3.4, base + 8, -.4), fogc(mix('#0c2428', '#2a5258', clamp(lit * .5 + .3)), dm));
      let mu = ''; for (let u = ua; u <= ub; u += 1.6) mu += g.seg(W(u, base + 3.4, -.38), W(u, base + 8, -.38)); mu += g.seg(W(ua, base + 5.7, -.38), W(ub, base + 5.7, -.38)); if (mu) flat.push(<path key={k++} d={mu} stroke={fogc('#4a6a70', dm)} strokeWidth={1.2} fill="none" />);
      F(g.path([W(ua, base + 7.6, -.38), W(ua + (ub - ua) * .4, base + 7.6, -.38), W(ua, base + 4, -.38)]), '#9ec0e0', .07);
      PR(-1, BQ(ua, ub, base + 8, 0, 1.4), nite('#8a8680', lit, dm, -.4)); PR(-1, Q(ua, ub, base + 8, base + 8.5, 1.4), nite('#e0dcd0', lit, dm));
      if (j === I.tEdge && c0 === 0) { const o = g.P(...W(.5, top - 1.6, .05)), u = g.P(...W(L - .5, top - 1.6, .05)), v = g.P(...W(.5, top - 4.4, .05)); const o2 = g.P(...W(L - .5, top - 1.6, .05)), u2 = g.P(...W(.5, top - 1.6, .05)), v2 = g.P(...W(L - .5, top - 4.4, .05));
        if (o && u && v && o2 && u2 && v2) { const fl = u[0] < o[0]; const [O, U, V] = fl ? [o2, u2, v2] : [o, u, v]; prot.push({ u: L / 2, el: <g key={'pt' + k++} transform={`matrix(${(U[0] - O[0]) / 1000},${(U[1] - O[1]) / 1000},${(V[0] - O[0]) / 100},${(V[1] - O[1]) / 100},${O[0]},${O[1]})`}>
          <text x={500} y={45} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={40} fill="#262a34" textLength={960} lengthAdjust="spacingAndGlyphs">БАЛУАН ШОЛАҚ АТЫНДАҒЫ</text><text x={500} y={92} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={40} fill="#262a34" textLength={960} lengthAdjust="spacingAndGlyphs">СПОРТ КЕШЕНІ</text><rect width={1000} height={100} fill="#060914" opacity={.35 + fogK(dm) * .5} /></g> }); }
        [.12, .82].forEach((f, m) => PR(L * f, Q(L * f, L * f + 2.2, base + 8.8, top - .4, .1), fogc(m ? '#1e3c78' : '#24408a', dm))); } }
    // тяги, карниз, аттик
    if (sty === 'stal' || sty === 'pub') { PR(-1, Q(ua, ub, base + g0 - .18, base + g0, .16), nite('#efe0c6', lit, dm, .05));
      PR(-1, BQ(ua, ub, ped - .5, 0, .5), nite(col, lit, dm, -.55)); PR(-1, Q(ua, ub, ped - .5, ped, .5), nite('#efe0c6', lit, dm, .1));
      PR(-1, Q(ua, ub, ped, top, .2), nite(col, lit, dm, -.05)); }
    if (sty === 'panel') PR(-1, Q(ua, ub, ped - .35, ped, .05), nite('#6a707a', lit, dm));
    // вывески над витринами (реальные типы магазинов из OSM рядом, без брендов), маркизы
    if (shop && px > 4) for (let bi2 = c0; bi2 + 1 < c1 || bi2 === c0; bi2 += 2) { const u0 = bi2 * bw, u1 = Math.min(L, u0 + bw * 2); const hs = hash(+b.id % 3001 + bi2 * 5 + j);
      if (hs < .3 || u1 - u0 < 2) continue; const P0 = W(u0 + .4, 0); const near = shopAt(P0[0], P0[2]); const S = near ? signFor(near.t, bi2) : SIGNS[Math.floor(hash(bi2 + +b.id % 97) * SIGNS.length)];
      const sw = Math.min(4.6, u1 - u0 - .8), sh = sw * 170 / 600, sm = (u0 + u1) / 2, sy1 = base + g0 - .25;
      if (hs > .82) { for (let s = 0; s < 6; s++) { const a = sm - sw / 2 + sw * s / 6, b2 = a + sw / 6; PR(sm, g.path([W(a, sy1, .05), W(b2, sy1, .05), W(b2, sy1 - .9, 1.1), W(a, sy1 - .9, 1.1)]), fogc(mix(s % 2 ? '#e8e2d4' : S.bg, '#0a0e1c', .55), dm)); } continue; }
      // плашка читается слева направо, если смотреть на фасад снаружи
      const o = g.P(...W(sm - sw / 2, sy1, .14)), u = g.P(...W(sm + sw / 2, sy1, .14)), v = g.P(...W(sm - sw / 2, sy1 - sh, .14));
      const o2 = g.P(...W(sm + sw / 2, sy1, .14)), u2 = g.P(...W(sm - sw / 2, sy1, .14)), v2 = g.P(...W(sm + sw / 2, sy1 - sh, .14));
      if (o && u && v && o2 && u2 && v2) { // вывеска лежит в плоскости стены (нормаль наружу), оси: вдоль стены — e. Для зрителя снаружи «вправо» = −e? проверяем по экрану
        const flip = u[0] < o[0]; prot.push({ u: sm, el: <g key={'s' + k++}><Sign o={flip ? o2 : o} u={flip ? u2 : u} v={flip ? v2 : v} S={S} dim={.36 + fogK(dm) * .6} /></g> }); }
    }
    // номер дома на углу (сине-белая табличка, как в Алматы)
    if (c0 === 0 && b.num && px > 16 && j === BINFO[bi].edges.findIndex(e => e.shop)) { const pa = g.P(...W(.9, base + g0 + .4, .03)), pb = g.P(...W(2.0, base + g0 + .4, .03)), pc = g.P(...W(.9, base + g0 - .05, .03));
      const pa2 = g.P(...W(2.0, base + g0 + .4, .03)), pb2 = g.P(...W(.9, base + g0 + .4, .03)), pc2 = g.P(...W(2.0, base + g0 - .05, .03));
      if (pa && pb && pc && pa2 && pb2 && pc2) { const fl = pb[0] < pa[0]; const [o, u, v] = fl ? [pa2, pb2, pc2] : [pa, pb, pc]; const m = `matrix(${(u[0] - o[0]) / 220},${(u[1] - o[1]) / 220},${(v[0] - o[0]) / 90},${(v[1] - o[1]) / 90},${o[0]},${o[1]})`;
        const st = b.street.replace(/ (даңғылы|көшесі)$/, '').replace('Ахмет ', '').replace(/ көшесі$/, '');
        prot.push({ u: 1, el: <g key={'n' + k++} transform={m}><rect width={220} height={90} rx={8} fill="#1e3c78" stroke="#dfe6f0" strokeWidth={5} /><text x={110} y={38} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={22} fill="#e8eef8" textLength={190} lengthAdjust="spacingAndGlyphs">{st.toUpperCase()}</text><text x={110} y={78} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={36} fill="#ffffff">{b.num}</text><rect width={220} height={90} rx={8} fill="#060914" opacity={.5 + fogK(dm) * .4} /></g> }); } }
    // подъезд со двора: козырёк над дверью (на стенах без витрин)
    if (!shop && sty !== 'low' && px > 6) for (let bi2 = c0; bi2 < c1; bi2++) if ((bi2 + j) % 6 === 3) { const um = (bi2 + .5) * bw;
      F(Q(um - .6, um + .6, base, base + 2.2), fogc('#141820', dm)); F(Q(um - .55, um + .55, base, base + 2.1, -.05), nite('#3a3228', lit, dm));
      PR(um, BQ(um - .9, um + .9, base + 2.5, 0, 1.0), nite('#7a7a78', lit, dm, -.35)); PR(um, Q(um - .9, um + .9, base + 2.5, base + 2.7, 1.0), nite('#9a9890', lit, dm)); }
    prot.sort((a, b) => Math.abs(b.u - sideU) - Math.abs(a.u - sideU));
    items.push({ d: dKey, el: <g key={`f${b.id}-${j}-${c0}`}>{flat}{prot.map(p => p.el)}</g> }); }
};

// крыша: вальмовая жесть у старых домов, плоская с парапетом у остальных
const Roof = (g: Ctx, b: Bld, I: typeof BINFO[0], items: Item[]) => {
  const { top } = I; const n = b.p.length; const d0 = g.dist(I.cx, I.cz); if (top < g.y0 - 40 && false) return;
  if (I.hip) { const ins = clamp(Math.abs(I.A) / (I.Pm / 2) * .45, .5, 6); const rise = ins * .55;
    // внутренний контур: сдвиг вершин по биссектрисе
    const inner = b.p.map((q, j) => { const a = b.p[(j - 1 + n) % n], c2 = b.p[(j + 1) % n]; const e1 = [q[0] - a[0], q[1] - a[1]], e2 = [c2[0] - q[0], c2[1] - q[1]]; const l1 = Math.hypot(e1[0], e1[1]) || 1, l2 = Math.hypot(e2[0], e2[1]) || 1;
      const n1 = [-e1[1] / l1, e1[0] / l1], n2 = [-e2[1] / l2, e2[0] / l2]; const bx = n1[0] + n2[0], bz = n1[1] + n2[1]; const bl = Math.hypot(bx, bz) || 1; const cs = clamp((n1[0] * bx + n1[1] * bz) / bl, .35, 1);
      return [q[0] + bx / bl * ins / cs, q[1] + bz / bl * ins / cs]; });
    const rc = ROOF[Math.floor(hash(+b.id % 997) * ROOF.length)];
    b.p.forEach((q, j) => { const r = b.p[(j + 1) % n]; const iq = inner[j], ir = inner[(j + 1) % n]; const ex = r[0] - q[0], ez = r[1] - q[1]; const L = Math.hypot(ex, ez) || 1; const nx = ez / L, nz = -ex / L;
      const lit = nx * MOON[0] + nz * MOON[1]; const up = g.y0 > top + rise; const vis = up || (g.c.x - q[0]) * nx + (g.c.z - q[1]) * nz > 0; if (!vis) return;
      const pts: V3[] = [[q[0], top, q[1]], [r[0], top, r[1]], [ir[0], top + rise, ir[1]], [iq[0], top + rise, iq[1]]]; const d = g.path(pts); if (!d) return;
      const dd = Math.max(g.dist(q[0], q[1]), g.dist(r[0], r[1])) - .5; const tone = mix(rc, '#c8d4f0', clamp(lit * .5 + .1) * .45);
      const seams: React.ReactNode[] = []; if (g.c.f * L / Math.max(1, dd) > 40) for (let s = 1; s < Math.min(30, L / 1.2); s++) { const f = s / Math.ceil(L / 1.2); const A = g.P(q[0] + ex * f, top, q[1] + ez * f), B = g.P(iq[0] + (ir[0] - iq[0]) * f, top + rise, iq[1] + (ir[1] - iq[1]) * f); if (A && B) seams.push(<path key={s} d={`M${A[0]},${A[1]}L${B[0]},${B[1]}`} stroke="#000000" strokeOpacity={.25} strokeWidth={1} />); }
      items.push({ d: dd, el: <g key={`r${b.id}-${j}`}><path d={d} fill={fogc(mix(tone, '#0a0e1c', .45), dd)} />{seams}</g> }); });
    if (g.y0 > top + rise) { const d = g.path(inner.map(q => [q[0], top + rise, q[1]] as V3)); if (d) items.push({ d: d0 - 1, el: <path key={`rt${b.id}`} d={d} fill={fogc(mix(rc, '#0a0e1c', .4), d0)} /> }); }
  } else if (g.y0 > top) { const d = g.path(b.p.map(q => [q[0], top, q[1]] as V3)); if (d) items.push({ d: d0, el: <g key={`rf${b.id}`}><path d={d} fill={fogc('#2c303a', d0)} stroke={fogc('#5a6070', d0)} strokeWidth={2} />
    {(() => { const p = g.P(I.cx + 2, top, I.cz + 1); return p && p[2] > .4 ? <rect x={p[0] - p[2] * 1.5} y={p[1] - p[2] * 1.6} width={p[2] * 3} height={p[2] * 1.6} fill={fogc('#3a3f4a', d0)} /> : null; })()}</g> }); }
};

// ───────── деревья: карагач (раскидистый) и пирамидальный тополь — голые ветки, редкая жёлтая листва (поздняя осень)
const TreeW = (g: Ctx, X: number, Z: number, i: number, items: Item[], wind = 0, sc = 1) => {
  const p = g.P(X, gH(X, Z), Z); if (!p) return; const d = g.dist(X, Z); if (d < 1.2) return; const s = p[2]; // пикселей на метр
  const pop = sc === 1 && hash(i * 3.7) < .35, con = sc === 1 && !pop && hash(i * 5.3) < .14; const H = (pop ? 20 + hash(i) * 8 : con ? 12 + hash(i) * 8 : 14 + hash(i) * 7) * sc; if (p[1] - H * s > 1990 || p[0] < -H * s || p[0] > 1080 + H * s) return; // по фото KartaView: кроны 15–22 м, смыкаются над дорогой
  const sw = Math.sin(g.t * 1.1 + i) * .25 + wind * Math.sin(g.t * 8 + i) * .5; const tr = fogc('#17121a', d * .9), lf = ['#6a5222', '#4a3a1a', '#7a6430'];
  if (H * s < 30) { items.push({ d, el: <g key={'t' + i}><path d={`M${p[0]},${p[1]} L${p[0]},${p[1] - H * s * .4}`} stroke={tr} strokeWidth={Math.max(.6, .3 * s)} />
    <ellipse cx={p[0]} cy={p[1] - H * s * (pop ? .6 : .65)} rx={H * s * (pop ? .12 : .32)} ry={H * s * (pop ? .42 : .3)} fill={fogc('#1a1418', d)} opacity={.7} /></g> }); return; }
  // сосна / ель: зелёная и зимой — ярусы хвои, луна по правому краю
  if (con) { const spruce = hash(i * 9.1) < .5; const tiers = spruce ? 7 : 5; const el: React.ReactNode[] = []; const cg = fogc('#101a14', d), cl = fogc('#24382a', d);
    el.push(<path key="tr" d={`M${-.2 * s},0 L${-.1 * s},${-H * s * .9} L${.1 * s},${-H * s * .9} L${.2 * s},0Z`} fill={fogc('#2a1a14', d)} />);
    for (let k = 0; k < tiers; k++) { const f = k / tiers; const yb = -(spruce ? H * .12 + H * .8 * f : H * .45 + H * .45 * f), w2 = (spruce ? H * .3 * (1 - f) + .5 : H * .16 * (1 - Math.abs(f - .4))) + hash(i + k) * .8, yt = yb - H * (spruce ? .2 : .14);
      const jag = Array.from({ length: 7 }, (_, m) => `L${((-w2 + 2 * w2 * m / 6) * s).toFixed(1)},${((yb + (m % 2 ? -.4 : .25) * (spruce ? 1 : 1.6)) * s).toFixed(1)}`).join('');
      el.push(<path key={k} d={`M${(-w2 * s).toFixed(1)},${(yb * s).toFixed(1)}${jag}L${(w2 * s).toFixed(1)},${(yb * s).toFixed(1)}L${(sw * .3 * s).toFixed(1)},${(yt * s).toFixed(1)}Z`} fill={cg} />);
      el.push(<path key={'l' + k} d={`M${(sw * .3 * s).toFixed(1)},${(yt * s).toFixed(1)}L${(w2 * s).toFixed(1)},${(yb * s).toFixed(1)}L${(w2 * .4 * s).toFixed(1)},${((yb - .3) * s).toFixed(1)}Z`} fill={cl} opacity={.8} />); }
    items.push({ d, el: <g key={'t' + i} transform={`translate(${p[0].toFixed(1)},${p[1].toFixed(1)})`}><ellipse cx={0} cy={0} rx={1.4 * s} ry={.3 * s} fill="#000000" opacity={.4} />{el}</g> }); return; }
  // карагач/тополь: ствол с наклоном и изгибом → 2–3 главные ветви → неровная крона, тонкие прутья на концах (по фото — «сетка» веток)
  let sd = i * 131 + 7; const rnd = () => hash(sd++); const segs: string[][] = [[], [], [], [], [], []]; const leaves: React.ReactNode[] = []; const tips: number[][] = [];
  const near = H * s > 260; const maxD = near ? 5 : 4;
  const br = (x0: number, y0: number, a: number, l: number, dep: number) => { if (dep > maxD) { tips.push([x0, y0]); return; }
    const bend = (rnd() - .5) * .5; const xm = x0 + Math.cos(a + bend) * l * .5, ym = y0 + Math.sin(a + bend) * l * .5; const x1 = x0 + Math.cos(a) * l + sw * dep * .3, y1 = y0 + Math.sin(a) * l;
    segs[dep].push(`M${(x0 * s).toFixed(1)},${(y0 * s).toFixed(1)}Q${(xm * s).toFixed(1)},${(ym * s).toFixed(1)} ${(x1 * s).toFixed(1)},${(y1 * s).toFixed(1)}`);
    const n = pop ? (dep < 1 ? 3 : 2) : dep < 2 ? 3 : 2; const spr = pop ? .14 : .38 + dep * .04;
    for (let m = 0; m < n; m++) { if (dep > 1 && rnd() < .14) continue; const off = n === 3 ? (m - 1) * spr * 1.1 : (m ? 1 : -1) * spr; let na = a + off + (rnd() - .5) * .5;
      if (!pop) na = na * .85 + (-Math.PI / 2) * .15 + (dep > 2 ? .12 : 0) * Math.cos(na); br(x1, y1, na, l * (pop ? .78 : .62 + rnd() * .22), dep + 1); } };
  const lean = (rnd() - .5) * (pop ? .06 : .22); const th = pop ? H * .2 : H * (sc < 1 ? .4 : .26 + rnd() * .1); const tx = Math.sin(lean) * th, ty = -th;
  const limbs = pop ? 1 : 2 + (rnd() < .5 ? 1 : 0); for (let m = 0; m < limbs; m++) { const a = -Math.PI / 2 + lean + (limbs === 1 ? 0 : (m / (limbs - 1) - .5) * 1.0) + (rnd() - .5) * .3; br(tx, ty, a, H * (pop ? .3 : .2 + rnd() * .06), 0); }
  // листва: у каждого дерева своя густота (одни почти голые, другие ещё в жёлтом)
  const dens = pop ? .25 + hash(i * 1.7) * .35 : .15 + hash(i * 1.7) * .7;
  const lp: string[][] = [[], [], []]; tips.forEach((tp, l) => { for (let m = 0; m < 3; m++) { if (hash(i * 13 + l * 5 + m) > dens) continue; const lx = tp[0] + (hash(i + l * 3 + m) - .5) * 1.2, ly = tp[1] + (hash(i * 2 + l + m * 7) - .5) * 1.0; const r = Math.max(.6, (.09 + hash(l + m + i) * .1) * s);
    lp[(l + m) % 3].push(`M${(lx * s - r).toFixed(1)},${(ly * s).toFixed(1)}a${r.toFixed(1)},${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)},0a${r.toFixed(1)},${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)},0`); } });
  lp.forEach((d2, l) => leaves.push(<path key={l} d={d2.join('')} fill={fogc(lf[l], d)} opacity={.65} />));
  const tw = (pop ? .26 : .34) * (H / 16) * s, tw2 = tw * .6, cx2 = (tx * .4 + (rnd() - .5) * .4) * s;
  items.push({ d, el: <g key={'t' + i} transform={`translate(${p[0].toFixed(1)},${p[1].toFixed(1)})`}>
    <ellipse cx={0} cy={0} rx={1.1 * s} ry={.25 * s} fill="#000000" opacity={.35} />
    <path d={`M${-tw},0 Q${cx2 - tw * .8},${-th * s * .5} ${tx * s - tw2},${ty * s} L${tx * s + tw2},${ty * s} Q${cx2 + tw * .8},${-th * s * .5} ${tw},0Z`} fill={tr} />
    <path d={`M${tw * .2},0 Q${cx2 + tw * .3},${-th * s * .5} ${tx * s + tw2 * .3},${ty * s} L${tx * s + tw2},${ty * s} Q${cx2 + tw * .8},${-th * s * .5} ${tw},0Z`} fill="#8fa8d8" opacity={.07} />
    {near && <path d={`M${-tw * .3},${-th * s * .2}l${tw * .2},${-th * s * .15}M${tw * .1},${-th * s * .45}l${-tw * .25},${-th * s * .12}M${-tw * .5},${-th * s * .7}l${tw * .3},${-th * s * .1}`} stroke="#000000" strokeOpacity={.35} strokeWidth={Math.max(1, tw * .08)} fill="none" />}
    {sc === 1 && hash(i * 2.9) < .8 && <path d={`M${-tw * 1.02},0 L${-tw * .97},${-1.3 * s} L${tw * .97},${-1.3 * s} L${tw * 1.02},0Z`} fill={fogc(mix('#d8d8cc', '#1c2340', .76), d)} />}
    {segs.map((sg, k) => sg.length ? <path key={k} d={sg.join('')} stroke={tr} strokeWidth={Math.max(.4, [.26, .15, .09, .055, .032, .018][k] * (H / 16) * s)} strokeLinecap="round" fill="none" /> : null)}{leaves}</g> }); };

// машина: кузов-коробка, кабина-трапеция со стёклами, колёса; цвета как на фото (белые, серебро, чёрные)
const CARC = ['#d8dcdf', '#b8bcc0', '#1a1c22', '#e8e8e4', '#4a5058', '#6a2a2a', '#2a3a5a', '#c8c0b0'];
const CarW = (g: Ctx, X: number, Z: number, ex: number, ez: number, seed: number, d: number): Item => { const y = gH(X, Z); const nx = ez, nz = -ex; const big = hash(seed) < .3; const L = big ? 4.8 : 4.5, Wd = big ? 1.95 : 1.8;
  const col = CARC[seed % CARC.length]; const pt = (u: number, v: number, h: number): V3 => [X + ex * u + nx * v, y + h, Z + ez * u + nz * v]; const out: React.ReactNode[] = []; let k = 0;
  const box = (u0: number, u1: number, w0: number, w1: number, h0: number, h1: number, top: number, c: string, glass = false) => { // верх уже низа на top
    const F: [V3[], number, number][] = [[[pt(u1, -w0, h0), pt(u1, w0, h0), pt(u1 - top, w1, h1), pt(u1 - top * .4, -w1, h1)], ex, ez], [[pt(u0, w0, h0), pt(u0, -w0, h0), pt(u0 + top * .6, -w1, h1), pt(u0 + top * .6, w1, h1)], -ex, -ez],
      [[pt(u0, w0, h0), pt(u1, w0, h0), pt(u1 - top, w1, h1), pt(u0 + top * .6, w1, h1)], nx, nz], [[pt(u1, -w0, h0), pt(u0, -w0, h0), pt(u0 + top * .6, -w1, h1), pt(u1 - top * .4, -w1, h1)], -nx, -nz]];
    F.forEach(([w, fx, fz]) => { const cx = (w[0][0] + w[2][0]) / 2, cz = (w[0][2] + w[2][2]) / 2; if ((g.c.x - cx) * fx + (g.c.z - cz) * fz <= 0) return; const p = g.path(w); if (!p) return; const lit = fx * MOON[0] + fz * MOON[1];
      out.push(<path key={k++} d={p} fill={glass ? fogc(mix('#0a1020', '#3a4a6a', clamp(lit * .5 + .3)), d) : nite(c, lit, d)} />); });
    const tp = g.path([pt(u0 + top * .6, w1, h1), pt(u1 - top, w1, h1), pt(u1 - top * .4, -w1, h1), pt(u0 + top * .6, -w1, h1)]); if (tp && g.y0 > y + h1) out.push(<path key={k++} d={tp} fill={nite(c, .6, d, glass ? -.2 : .05)} />); };
  const sh = g.path([pt(-L / 2 - .2, -Wd / 2 - .3, .01), pt(L / 2 + .2, -Wd / 2 - .3, .01), pt(L / 2 + .2, Wd / 2 + .3, .01), pt(-L / 2 - .2, Wd / 2 + .3, .01)]); if (sh) out.push(<path key={k++} d={sh} fill="#000000" opacity={.5} />);
  const sd = (g.c.x - X) * nx + (g.c.z - Z) * nz > 0 ? 1 : -1; const hb = big ? 1.05 : .82, hc = big ? 1.75 : 1.4; const sideK = Math.abs((g.c.x - X) * nx + (g.c.z - Z) * nz) / Math.max(1, d);
  // бамперы, кузов, ниши колёс, колёса с дисками, кабина-стекло со стойками, лунный блик по поясу
  box(-L / 2 - .06, L / 2 + .06, Wd / 2 - .04, Wd / 2 - .06, .28, .5, 0, '#1e2026');
  box(-L / 2, L / 2, Wd / 2, Wd / 2 - .06, .34, hb, .12, col);
  [-L * .32, L * .32].forEach(u => { const c2 = g.P(...pt(u, sd * (Wd / 2 + .01), .36)); if (!c2) return; const rx = Math.max(.8, (.32 * sideK + .06) * c2[2]), ry = Math.max(.8, .32 * c2[2]);
    out.push(<ellipse key={k++} cx={c2[0]} cy={c2[1] - .04 * c2[2]} rx={rx * 1.18} ry={ry * 1.15} fill="#06070a" />, <ellipse key={k++} cx={c2[0]} cy={c2[1]} rx={rx} ry={ry} fill="#0c0d10" />,
      <ellipse key={k++} cx={c2[0]} cy={c2[1]} rx={rx * .5} ry={ry * .5} fill={fogc('#3a3e48', d)} />, <ellipse key={k++} cx={c2[0]} cy={c2[1]} rx={rx * .2} ry={ry * .2} fill="#1a1c22" />); });
  box(-L * .3, L * .2, Wd / 2 - .08, Wd / 2 - .22, hb, hc, big ? .3 : .75, col, true);
  { const pb = g.seg(pt(-L * .04, sd * (Wd / 2 - .12), hb + .02), pt(-L * .06, sd * (Wd / 2 - .2), hc - .03)); const pf = g.seg(pt(L * .2 - .1, sd * (Wd / 2 - .1), hb + .02), pt(L * .2 - (big ? .35 : .8), sd * (Wd / 2 - .22), hc - .02));
    const pr = g.seg(pt(-L * .3 + .05, sd * (Wd / 2 - .1), hb + .02), pt(-L * .3 + (big ? .2 : .45), sd * (Wd / 2 - .22), hc - .02)); const p0 = g.P(...pt(0, 0, hb)); const w = Math.max(.8, .09 * (p0 ? p0[2] : 10));
    if (pb + pf + pr) out.push(<path key={k++} d={pb + pf + pr} stroke={nite(col, .2, d)} strokeWidth={w} />);
    const belt = g.seg(pt(-L / 2 + .2, sd * (Wd / 2 + .005), hb - .1), pt(L / 2 - .3, sd * (Wd / 2 + .005), hb - .1)); if (belt) out.push(<path key={k++} d={belt} stroke="#c8d4f0" strokeOpacity={.25} strokeWidth={w * .6} />);
    const door = g.seg(pt(-L * .05, sd * (Wd / 2 + .005), .45), pt(-L * .05, sd * (Wd / 2 + .005), hb - .05)); if (door) out.push(<path key={k++} d={door} stroke="#000000" strokeOpacity={.4} strokeWidth={w * .5} />); }
  // фары/фонари — мёртвые, ловят луну
  [-1, 1].forEach(v => { const f2 = g.P(...pt(L / 2 + .01, v * (Wd / 2 - .3), .72)), r2 = g.P(...pt(-L / 2 - .01, v * (Wd / 2 - .3), .78)); if (f2) out.push(<ellipse key={k++} cx={f2[0]} cy={f2[1]} rx={Math.max(.5, .14 * f2[2])} ry={Math.max(.4, .06 * f2[2])} fill={fogc('#8a94a8', d)} />);
    if (r2) out.push(<rect key={k++} x={r2[0] - .12 * r2[2]} y={r2[1] - .05 * r2[2]} width={.24 * r2[2]} height={.1 * r2[2]} fill={fogc('#4a1414', d)} />); });
  return { d, el: <g key={`car${seed}-${X.toFixed(0)}`}>{out}</g> }; };
// столб (фонарь мёртвый / светофор): вертикальная «билбордная» отрисовка
const Lamp = (g: Ctx, X: number, Z: number, dx: number, dz: number, i: number, items: Item[]) => { const y = gH(X, Z); const a = g.P(X, y, Z), b = g.P(X, y + 9, Z), h = g.P(X + dx * 1.6, y + 9.1, Z + dz * 1.6); if (!a || !b || !h) return; const d = g.dist(X, Z);
  const col = fogc('#3a4050', d); items.push({ d, el: <g key={'l' + i}><path d={`M${a[0]},${a[1]}L${b[0]},${b[1]}`} stroke={col} strokeWidth={Math.max(.8, .16 * a[2])} /><path d={`M${b[0]},${b[1]}Q${(b[0] + h[0]) / 2},${b[1] - .5 * a[2]} ${h[0]},${h[1]}`} stroke={col} strokeWidth={Math.max(.6, .1 * a[2])} fill="none" />
    <ellipse cx={h[0]} cy={h[1] + .1 * a[2]} rx={Math.max(1, .45 * a[2])} ry={Math.max(.5, .14 * a[2])} fill={fogc('#2a2e38', d)} /><ellipse cx={h[0]} cy={h[1] + .18 * a[2]} rx={Math.max(.8, .3 * a[2])} ry={Math.max(.3, .06 * a[2])} fill={fogc('#6a7488', d)} /></g> }); };
const Signal = (g: Ctx, X: number, Z: number, i: number, items: Item[]) => { const y = gH(X, Z); const a = g.P(X, y, Z), b = g.P(X, y + 3.6, Z); if (!a || !b) return; const d = g.dist(X, Z); const s = a[2];
  items.push({ d, el: <g key={'s' + i}><path d={`M${a[0]},${a[1]}L${b[0]},${b[1]}`} stroke={fogc('#2e3440', d)} strokeWidth={Math.max(.8, .12 * s)} />
    <rect x={b[0] - .2 * s} y={b[1] - .1 * s} width={.4 * s} height={1.05 * s} rx={.06 * s} fill={fogc('#161a22', d)} stroke={fogc('#454c5c', d)} strokeWidth={Math.max(.4, .03 * s)} />
    {[0, 1, 2].map(k => <circle key={k} cx={b[0]} cy={b[1] + (.12 + k * .3) * s} r={Math.max(.5, .11 * s)} fill={fogc(['#3a1414', '#3a3014', '#123a20'][k], d)} />)}</g> }); };
// вход в метро «Байқоңыр»: павильон-спуск со стеклом и «М» на стойке
const Metro = (g: Ctx, X: number, Z: number, i: number, items: Item[]) => { const yaw = -.082; const ex = Math.cos(yaw), ez = Math.sin(yaw); const nx = -ez, nz = ex; const y = gH(X, Z);
  const pt = (u: number, v: number, h: number): V3 => [X + ex * u + nx * v, y + h, Z + ez * u + nz * v]; const d = g.dist(X, Z); const out: React.ReactNode[] = []; let k = 0;
  const F = (w: V3[], fill: string, o?: number) => { const p = g.path(w); if (p) out.push(<path key={k++} d={p} fill={fill} opacity={o} />); };
  const W = 3.4, Lh = 7; // ширина, длина вдоль улицы (север-юг)
  // стенки-парапеты гранитом, стекло, крыша
  const faces: [V3[], string, number][] = [];
  ([[-W / 2, -Lh / 2, W / 2, -Lh / 2], [W / 2, -Lh / 2, W / 2, Lh / 2], [W / 2, Lh / 2, -W / 2, Lh / 2], [-W / 2, Lh / 2, -W / 2, -Lh / 2]] as number[][]).forEach(([u0, v0, u1, v1]) => {
    const A = pt(u0, v0, 0), B = pt(u1, v1, 0); const mx = (A[0] + B[0]) / 2, mz = (A[2] + B[2]) / 2; const fx = mx - X, fz = mz - Z; if ((g.c.x - mx) * fx + (g.c.z - mz) * fz < 0) return;
    const open = v0 === Lh / 2 && v1 === Lh / 2; // северная сторона — вход, спуск по лестнице
    if (open) { faces.push([[A, B, pt(u1, v1, 2.3), pt(u0, v0, 2.3)], '#05070c', 0]); if (false) for (let s2 = 0; s2 < 6; s2++) faces.push([[pt(u0 + .2, v0 - .2 - s2 * .45, -s2 * .3 + .02), pt(u1 - .2, v1 - .2 - s2 * .45, -s2 * .3 + .02), pt(u1 - .2, v1 - .2 - s2 * .45, -s2 * .3 - .28), pt(u0 + .2, v0 - .2 - s2 * .45, -s2 * .3 - .28)], s2 % 2 ? '#3a3e48' : '#2a2e38', 0]); return; }
    faces.push([[A, B, pt(u1, v1, .9), pt(u0, v0, .9)], '#6a6560', 0]); faces.push([[pt(u0, v0, .9), pt(u1, v1, .9), pt(u1, v1, 2.7), pt(u0, v0, 2.7)], '#101a2c', 1]); });
  faces.forEach(([w, c2, gl]) => { F(w, fogc(c2, d)); if (gl) { F([w[0], w[1], [w[0][0] * .45 + w[1][0] * .55, w[2][1], w[0][2] * .45 + w[1][2] * .55]], '#8fa8d8', .1);
    const n = Math.max(2, Math.round(Math.hypot(w[1][0] - w[0][0], w[1][2] - w[0][2]) / 1.2)); let s3 = ''; for (let m = 0; m <= n; m++) { const f = m / n; s3 += g.seg([w[0][0] + (w[1][0] - w[0][0]) * f, w[0][1], w[0][2] + (w[1][2] - w[0][2]) * f], [w[0][0] + (w[1][0] - w[0][0]) * f, w[2][1], w[0][2] + (w[1][2] - w[0][2]) * f]); }
    s3 += g.seg([w[0][0], (w[0][1] + w[2][1]) / 2 + .3, w[0][2]], [w[1][0], (w[0][1] + w[2][1]) / 2 + .3, w[1][2]]); if (s3) out.push(<path key={k++} d={s3} stroke={fogc('#5a6274', d)} strokeWidth={1.6} />); } });
  // сводчатая крыша (жесть по рёбрам) + торцы-полукруги; над входом — табличка станции
  const RW = W / 2 + .35, vh = (u: number) => 2.7 + .9 * Math.sqrt(Math.max(0, 1 - (u / RW) ** 2)); const NS = 10; const roofF: [number, React.ReactNode][] = [];
  for (let m = 0; m < NS; m++) { const u0 = -RW + 2 * RW * m / NS, u1 = u0 + 2 * RW / NS; const q = g.path([pt(u0, -Lh / 2 - .4, vh(u0)), pt(u1, -Lh / 2 - .4, vh(u1)), pt(u1, Lh / 2 + .4, vh(u1)), pt(u0, Lh / 2 + .4, vh(u0))]); if (!q) continue;
    const um = (u0 + u1) / 2; const nxu = um / RW; const lit = (ex * MOON[0] + ez * MOON[1]) * nxu; const cdist = g.dist(...([pt(um, 0, 0)[0], pt(um, 0, 0)[2]] as [number, number]));
    roofF.push([cdist, <path key={'rf' + m} d={q} fill={fogc(mix('#3a4250', '#a8b4c8', clamp(.3 + lit * .4 + (1 - Math.abs(nxu)) * .2)), d)} stroke={fogc('#262c36', d)} strokeWidth={.8} />]); }
  roofF.sort((a2, b2) => b2[0] - a2[0]).forEach(r => out.push(r[1]));
  [-Lh / 2 - .4, Lh / 2 + .4].forEach(v => { const m = pt(0, v, 3); if ((g.c.x - m[0]) * (nx * Math.sign(v)) + (g.c.z - m[2]) * (nz * Math.sign(v)) <= 0) return; const arc: V3[] = []; for (let m2 = 0; m2 <= NS; m2++) { const u = -RW + 2 * RW * m2 / NS; arc.push(pt(u, v, vh(u))); } F([...arc, pt(RW, v, 2.7), pt(-RW, v, 2.7)], fogc('#4a5262', d)); });
  { const o = g.P(...pt(-1.3, Lh / 2 + .42, 2.62)), u = g.P(...pt(1.3, Lh / 2 + .42, 2.62)), v = g.P(...pt(-1.3, Lh / 2 + .42, 2.12)); const o2 = g.P(...pt(1.3, Lh / 2 + .42, 2.62)), u2 = g.P(...pt(-1.3, Lh / 2 + .42, 2.62)), v2 = g.P(...pt(1.3, Lh / 2 + .42, 2.12));
    const mm = pt(0, Lh / 2 + .42, 2.4); if (o && u && v && o2 && u2 && v2 && (g.c.x - mm[0]) * nx + (g.c.z - mm[2]) * nz > 0) { const fl = u[0] < o[0]; const [O, U, V] = fl ? [o2, u2, v2] : [o, u, v];
      out.push(<g key="pl" transform={`matrix(${(U[0] - O[0]) / 520},${(U[1] - O[1]) / 520},${(V[0] - O[0]) / 100},${(V[1] - O[1]) / 100},${O[0]},${O[1]})`}><rect width={520} height={100} rx={8} fill="#1d3f8a" stroke="#dfe6f0" strokeWidth={5} />
        <circle cx={55} cy={50} r={34} fill="#d8343a" /><text x={55} y={68} textAnchor="middle" fontFamily="Rub" fontWeight={900} fontSize={50} fill="#ffffff">M</text>
        <text x={110} y={68} fontFamily="Inter" fontWeight={900} fontSize={52} fill="#ffffff" textLength={390} lengthAdjust="spacingAndGlyphs">БАЙҚОҢЫР</text><rect width={520} height={100} rx={8} fill="#060914" opacity={.45 + fogK(d) * .5} /></g>); } }
  const a = g.P(...pt(-W / 2 - .8, -Lh / 2, 0)), b = g.P(...pt(-W / 2 - .8, -Lh / 2, 3.6)); if (a && b) { const s = a[2]; out.push(<g key="m"><path d={`M${a[0]},${a[1]}L${b[0]},${b[1]}`} stroke={fogc('#3a4050', d)} strokeWidth={Math.max(.8, .1 * s)} />
    <circle cx={b[0]} cy={b[1] - .45 * s} r={Math.max(2, .5 * s)} fill={fogc('#1d3f8a', d)} stroke={fogc('#c8d4f0', d)} strokeWidth={Math.max(.5, .05 * s)} />
    <text x={b[0]} y={b[1] - .27 * s} textAnchor="middle" fontFamily="Rub" fontWeight={900} fontSize={Math.max(2, .55 * s)} fill={fogc('#ffffff', d)}>M</text></g>); }
  items.push({ d, el: <g key={'m' + i}>{out}</g> }); };
// остановка: навес, задняя стенка, скамья
const Stop = (g: Ctx, X: number, Z: number, i: number, items: Item[]) => { const r = D.roads.reduce((best: [number, number, number], rd) => { rd.p.forEach((q, j) => { if (!j) return; const a = rd.p[j - 1]; const dd = Math.hypot((a[0] + q[0]) / 2 - X, (a[1] + q[1]) / 2 - Z); if (dd < best[0]) { const L = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1; best[0] = dd; best[1] = (q[0] - a[0]) / L; best[2] = (q[1] - a[1]) / L; } }); return best; }, [1e9, 1, 0] as [number, number, number]);
  const ex = r[1], ez = r[2]; const y = gH(X, Z); const pt = (u: number, v: number, h: number): V3 => [X + ex * u - ez * v, y + h, Z + ez * u + ex * v]; const d = g.dist(X, Z); const out: React.ReactNode[] = []; let k = 0;
  const F = (w: V3[], fill: string, o?: number) => { const p = g.path(w); if (p) out.push(<path key={k++} d={p} fill={fill} opacity={o} />); };
  F([pt(-2, .7, 0), pt(2, .7, 0), pt(2, .7, 2.4), pt(-2, .7, 2.4)], fogc('#121826', d), .85); F([pt(-2, .7, 0), pt(2, .7, 0), pt(2, .7, 2.4), pt(-2, .7, 2.4)], '#8fa8d8', .05);
  F([pt(-2.2, -.6, 2.45), pt(2.2, -.6, 2.45), pt(2.2, .9, 2.6), pt(-2.2, .9, 2.6)], fogc('#4a505e', d)); F([pt(-1.5, .3, .45), pt(1.5, .3, .45), pt(1.5, .6, .45), pt(-1.5, .6, .45)], fogc('#3a3028', d));
  [-2, 2].forEach(u => { const a = g.P(...pt(u, .7, 0)), b = g.P(...pt(u, .7, 2.5)); if (a && b) out.push(<path key={k++} d={`M${a[0]},${a[1]}L${b[0]},${b[1]}`} stroke={fogc('#5a6070', d)} strokeWidth={Math.max(.6, .08 * a[2])} />); });
  items.push({ d, el: <g key={'b' + i}>{out}</g> }); };

// ───────── символы Алматы вдали (координаты реальные): гостиница «Казахстан» с короной, телебашня на Кок-Тобе, цирк-«юрта»
const Landmarks = (g: Ctx, items: Item[]) => {
  // гостиница «Казахстан»: 26 этажей, сужается кверху, лоджии-рёбра, «корона» из шпилей
  { const { x: X, z: Z } = KZH; const d = g.dist(X, Z); const y = gH(X, Z); const ex = -Math.sin(.077), ez = Math.cos(.077); const nx = ez, nz = -ex; const H = 102; // длинный фасад смотрит на запад, к Достык
    const pt = (u: number, v: number, h: number): V3 => { const k = 1 - .14 * h / H; return [X + ex * u * k + nx * v * (1 - .1 * h / H), y + h, Z + ez * u * k + nz * v * (1 - .1 * h / H)]; };
    const out: React.ReactNode[] = []; let k = 0; const W2 = 24, D2 = 9;
    ([[-W2, -D2, W2, -D2, 0, -1], [W2, -D2, W2, D2, 1, 0], [W2, D2, -W2, D2, 0, 1], [-W2, D2, -W2, -D2, -1, 0]] as number[][]).forEach(([u0, v0, u1, v1, fu, fv]) => { const fx = ex * fu + nx * fv, fz = ez * fu + nz * fv;
      const m = pt((u0 + u1) / 2, (v0 + v1) / 2, 50); if ((g.c.x - m[0]) * fx + (g.c.z - m[2]) * fz <= 0) return; const lit = fx * MOON[0] + fz * MOON[1];
      const pth = g.path([pt(u0, v0, 0), pt(u1, v1, 0), pt(u1, v1, H), pt(u0, v0, H)]); if (!pth) return; out.push(<path key={k++} d={pth} fill={nite('#cfc8b8', lit, d * .22)} />);
      let rib = ''; const n = Math.round(Math.hypot(u1 - u0, v1 - v0) / 2.4); for (let r = 1; r < n; r++) { const f = r / n; rib += g.seg(pt(u0 + (u1 - u0) * f, v0 + (v1 - v0) * f, 6), pt(u0 + (u1 - u0) * f, v0 + (v1 - v0) * f, H - 2)); }
      if (rib) out.push(<path key={k++} d={rib} stroke={nite('#e8e2d4', lit + .3, d * .22)} strokeWidth={1} opacity={.7} />);
      let fl = ''; for (let h = 8; h < H - 3; h += 3.8) fl += g.seg(pt(u0, v0, h), pt(u1, v1, h)); if (fl) out.push(<path key={k++} d={fl} stroke="#0a0e1a" strokeWidth={1} opacity={.5} />);
      // корона: шпили по верху
      const ns = Math.round(Math.hypot(u1 - u0, v1 - v0) / 4.5); let cr = ''; for (let r = 0; r < ns; r++) { const f0 = r / ns, f1 = (r + 1) / ns, fm = (f0 + f1) / 2; const a = g.P(...pt(u0 + (u1 - u0) * f0, v0 + (v1 - v0) * f0, H)), b = g.P(...pt(u0 + (u1 - u0) * fm, v0 + (v1 - v0) * fm, H + 9)), c2 = g.P(...pt(u0 + (u1 - u0) * f1, v0 + (v1 - v0) * f1, H));
        if (a && b && c2) cr += `M${a[0].toFixed(1)},${a[1].toFixed(1)}L${b[0].toFixed(1)},${b[1].toFixed(1)}L${c2[0].toFixed(1)},${c2[1].toFixed(1)}Z`; } if (cr) out.push(<path key={k++} d={cr} fill={nite('#d8d2c4', lit + .2, d * .22)} />); });
    if (out.length) items.push({ d, el: <g key="kzh">{out}</g> }); }
  // Кок-Тобе: холм и телебашня 372 м (без света — тёмный силуэт, луна на бетоне)
  { const { x: X, z: Z, hill } = KOK; const d = g.dist(X, Z); const y = gH(X, Z); const hp: V3[] = []; for (let i = 0; i <= 50; i++) { const xx = X - 3000 + 6000 * i / 50; hp.push([xx, y + (hill + 8) * Math.exp(-(((xx - X) / 1100) ** 2)) + Math.sin(i * .9) * 6, Z]); }
    const hill2 = g.path([...hp, [X + 3000, y - 30, Z], [X - 3000, y - 30, Z]]); const out: React.ReactNode[] = []; if (hill2) out.push(<path key="h" d={hill2} fill={fogc('#121a2e', d * .3)} />);
    const a = g.P(X, y + hill, Z), b = g.P(X, y + hill + 300, Z), c2 = g.P(X, y + hill + 372, Z); if (a && b && c2) { const s = a[2]; const col = fogc('#8a92a6', d * .16);
      out.push(<path key="t" d={`M${a[0] - 11 * s},${a[1]}L${b[0] - 4 * s},${b[1]}L${b[0] + 4 * s},${b[1]}L${a[0] + 11 * s},${a[1]}Z`} fill={col} />, <path key="a" d={`M${b[0]},${b[1]}L${c2[0]},${c2[1]}`} stroke={col} strokeWidth={Math.max(1.5, 3 * s)} />);
      [.5, .62, .75].forEach((f, m) => { const q = g.P(X, y + hill + 300 * f + 20 * f, Z); if (q) out.push(<rect key={'p' + m} x={q[0] - (16 - m * 3) * s} y={q[1] - 5 * s} width={(32 - m * 6) * s} height={9 * s} fill={col} />); });
      for (let m = 0; m < 6; m++) { const q = g.P(X, y + hill + 310 + m * 10, Z); if (q && m % 2) out.push(<path key={'r' + m} d={`M${q[0]},${q[1]}l0,${-5 * s}`} stroke={fogc('#8a3a3a', d * .16)} strokeWidth={Math.max(1, 1.8 * s)} />); } }
    if (out.length) items.push({ d: d + 1500, el: <g key="kok">{out}</g> }); }
  // цирк: круглое здание с куполом-«шаныраком»
  { const { x: X, z: Z } = CIRC; const d = g.dist(X, Z); const y = gH(X, Z); const a = g.P(X, y, Z), b = g.P(X, y + 9, Z), c2 = g.P(X, y + 27, Z); if (a && b && c2) { const s = a[2], R = 33 * s; const col = '#c8bfa8';
      items.push({ d, el: <g key="circ"><path d={`M${a[0] - R},${a[1]}L${a[0] - R},${b[1]}L${a[0] + R},${b[1]}L${a[0] + R},${a[1]}Z`} fill={nite(col, .2, d)} />
        {Array.from({ length: 13 }, (_, m) => { const xx = a[0] - R + 2 * R * (m + .5) / 13; return <rect key={m} x={xx - R * .03} y={b[1] + (a[1] - b[1]) * .15} width={R * .06} height={(a[1] - b[1]) * .7} fill={fogc('#0e1420', d)} />; })}
        <path d={`M${a[0] - R * 1.02},${b[1]} Q${a[0] - R * .9},${c2[1] - (b[1] - c2[1]) * .1} ${a[0]},${c2[1]} Q${a[0] + R * .9},${c2[1] - (b[1] - c2[1]) * .1} ${a[0] + R * 1.02},${b[1]}Z`} fill={nite('#a8a8a0', .3, d)} />
        <path d={Array.from({ length: 11 }, (_, m) => { const f = (m + 1) / 12 * 2 - 1; return `M${a[0] + f * R * .25},${c2[1] + (b[1] - c2[1]) * .08}Q${a[0] + f * R * .8},${c2[1] + (b[1] - c2[1]) * .2} ${a[0] + f * R},${b[1]}`; }).join('')} stroke={fogc('#6a6a68', d)} strokeWidth={Math.max(.6, .3 * s)} fill="none" />
        <ellipse cx={a[0]} cy={c2[1] + 1.2 * s} rx={R * .26} ry={2.2 * s} fill={nite('#d8d2c4', .4, d)} /><path d={`M${a[0] - R * .1},${c2[1]}L${a[0]},${c2[1] - 4 * s}L${a[0] + R * .1},${c2[1]}Z`} fill={nite('#c8c0b0', .2, d)} /></g> }); } }
};

// горы Заилийского Алатау (реальное направление — юг), снег под луной; холмы-адыры ближе
const RIDGES = [{ z: -21000, h0: 2500, hv: 1100, n: 80, col: '#2a3860', snow: 2700 }, { z: -12500, h0: 1000, hv: 700, n: 64, col: '#1f2a4a', snow: 1650 }, { z: -6200, h0: 260, hv: 300, n: 50, col: '#161e36', snow: 99999 }];
const Mount: React.FC<{ g: Ctx }> = ({ g }) => { const out: React.ReactNode[] = [];
  RIDGES.forEach((R, ri) => { const pts: V3[] = []; const N = R.n * 3; for (let i = 0; i <= N; i++) { const u = i / N * 40; let n = 0, a = 1, f = 1; for (let o = 0; o < 5; o++) { n += a * (Math.abs(Math.sin(u * f * .37 + ri * 1.7 + o * 2.1)) * 2 - 1) * (o ? 1 : -1); a *= .5; f *= 2.13; }
      const x = -60000 + 120000 * i / N; pts.push([x, R.h0 + R.hv * clamp(.5 + .55 * n, 0, 1.2), R.z + Math.sin(i * .21) * 1200]); }
    const poly: V3[] = [...pts, [60000, -200, R.z], [-60000, -200, R.z]]; const d = g.path(poly); if (!d) return;
    out.push(<path key={'r' + ri} d={d} fill={R.col} />);
    if (R.snow < 9999) { const sn: V3[] = pts.map(p => [p[0], p[1], p[2]]); const bot: V3[] = pts.map((p, i) => [p[0], Math.min(p[1], R.snow + Math.sin(i * 3.3) * 160), p[2]]).reverse(); const d2 = g.path([...sn, ...bot]);
      if (d2) out.push(<path key={'s' + ri} d={d2} fill="#c8d4f0" opacity={ri === 0 ? .42 : .3} />); }
    // склоны: лунные грани
    // грани склонов: спуск вправо — к луне (светлее), подъём — тень; кулуары
    pts.forEach((p, i) => { if (i + 1 >= pts.length) return; const q = pts[i + 1]; const down = q[1] < p[1]; const lo = Math.min(p[1], q[1]) - R.hv * (.5 + hash(i + ri) * .5);
      const d3 = g.path([p, q, [(p[0] + q[0]) / 2 + (down ? 900 : -900), lo, (p[2] + q[2]) / 2]]); if (d3) out.push(<path key={'f' + ri + i} d={d3} fill={down ? '#c8d4f0' : '#000000'} opacity={down ? (ri === 0 ? .12 : .07) : .2} />); }); });
  return <g>{out}</g>; };

const Sky: React.FC<{ g: Ctx }> = ({ g }) => { const { c } = g; const hz = g.CY - c.f * Math.tan(c.pitch); const t = g.t;
  // луна: азимут юго-восток, высота 28°
  const mv: V3 = [Math.sin(2.55) * Math.cos(.49), Math.sin(.49), Math.cos(2.55) * Math.cos(.49)]; const mc = g.cam(c.x + mv[0] * 1e5, g.y0 + mv[1] * 1e5, c.z + mv[2] * 1e5); const ms = mc[2] > 0 ? g.scr(mc) : null;
  return (<g>
    <rect x={-100} y={-100} width={1280} height={2200} fill="#070b18" />
    <defs><linearGradient id="wsk" gradientUnits="userSpaceOnUse" x1={0} y1={hz - 1500} x2={0} y2={hz}><stop offset="0" stopColor="#070b18" /><stop offset=".55" stopColor="#111a33" /><stop offset="1" stopColor="#24305a" /></linearGradient></defs>
    <rect x={-100} y={-100} width={1280} height={Math.max(0, hz + 120)} fill="url(#wsk)" />
    {Array.from({ length: 70 }, (_, i) => { const a = hash(i) * Math.PI * 2, e = .08 + hash(i + 9) * .9; const v = g.cam(c.x + Math.sin(a) * Math.cos(e) * 1e5, g.y0 + Math.sin(e) * 1e5, c.z + Math.cos(a) * Math.cos(e) * 1e5); if (v[2] <= 0) return null; const s = g.scr(v);
      return <circle key={i} cx={s[0]} cy={s[1]} r={1 + hash(i + 3) * 1.6} fill="#ffffff" opacity={.2 + .35 * Math.max(0, Math.sin(t * 2 + i))} />; })}
    {ms && <g><circle cx={ms[0]} cy={ms[1]} r={170} fill="#dfe8ff" opacity={.08} /><circle cx={ms[0]} cy={ms[1]} r={90} fill="#dfe8ff" opacity={.1} /><circle cx={ms[0]} cy={ms[1]} r={34} fill="#eef2ff" /><circle cx={ms[0] + 8} cy={ms[1] - 6} r={30} fill="#dfe6fa" opacity={.6} /></g>}
  </g>); };

// ───────── сцена
// текст на плоскости в мире: O — левый верх, U — правый верх, V — левый низ (в экранных координатах), полотно W×H
const T3 = (O: number[], U: number[], V: number[], W: number, H: number, el: React.ReactNode, key: string) => { const fl = U[0] < O[0]; if (fl) return null;
  return <g key={key} transform={`matrix(${(U[0] - O[0]) / W},${(U[1] - O[1]) / W},${(V[0] - O[0]) / H},${(V[1] - O[1]) / H},${O[0]},${O[1]})`}>{el}</g>; };
// Арбат: фигурные фонари с шарами, скамейки у деревьев, киоски, буквы «ЦУМ» на крыше
const Arbat = (g: Ctx, items: Item[]) => {
  along(ARB, 16, 8).forEach(([x, z, ex, ez], j) => { const sd = j % 2 ? -1 : 1; const X = x + ez * sd * 2.9, Z = z - ex * sd * 2.9; const d = g.dist(X, Z); if (d > 240 || roadNear(X, Z, 2)) return; const y = gH(X, Z);
    const a = g.P(X, y, Z), b = g.P(X, y + 4.4, Z), m = g.P(X, y + .7, Z), r = g.P(X, y + 2.6, Z); if (!a || !b || !m || !r) return; const s = a[2]; const col = fogc('#2a2f3a', d), hi = fogc('#4a5264', d);
    const out: React.ReactNode[] = [<path key="b" d={`M${a[0]},${a[1]}L${m[0]},${m[1]}`} stroke={col} strokeWidth={Math.max(1.2, .32 * s)} />, <path key="p" d={`M${m[0]},${m[1]}L${b[0]},${b[1]}`} stroke={col} strokeWidth={Math.max(.8, .11 * s)} />,
      <ellipse key="r" cx={r[0]} cy={r[1]} rx={Math.max(.6, .12 * s)} ry={Math.max(.4, .07 * s)} fill={hi} />, <ellipse key="m" cx={m[0]} cy={m[1]} rx={Math.max(.8, .2 * s)} ry={Math.max(.4, .07 * s)} fill={hi} />];
    const glb = (q: number[] | null, k: string) => { if (!q) return; const R0 = Math.max(.8, .23 * q[2]); out.push(<g key={k}><circle cx={q[0]} cy={q[1]} r={R0} fill={fogc('#283040', d)} stroke={fogc('#1a1e28', d)} strokeWidth={Math.max(.3, R0 * .08)} />
      <circle cx={q[0] + R0 * .32} cy={q[1] - R0 * .3} r={R0 * .45} fill={fogc('#8a98b4', d)} opacity={.45} /><rect x={q[0] - R0 * .35} y={q[1] - R0 * 1.2} width={R0 * .7} height={R0 * .3} fill={col} /></g>); };
    [-1, 1].forEach(k => { const e = g.P(X + ex * k * .75, y + 4.05, Z + ez * k * .75); if (!e) return; out.push(<path key={'a' + k} d={`M${b[0]},${b[1] + .35 * s}Q${(b[0] + e[0]) / 2},${b[1] + .5 * s} ${e[0]},${e[1]}`} stroke={col} strokeWidth={Math.max(.6, .06 * s)} fill="none" />,
      <path key={'c' + k} d={`M${(b[0] * .6 + e[0] * .4)},${b[1] + .42 * s}a${.1 * s},${.1 * s} 0 1 1 ${.12 * s * k},${.1 * s}`} stroke={col} strokeWidth={Math.max(.4, .04 * s)} fill="none" />); glb(g.P(X + ex * k * .75, y + 4.3, Z + ez * k * .75), 'g' + k); });
    glb(g.P(X, y + 4.72, Z), 'gt'); items.push({ d, el: <g key={'ol' + j}>{out}</g> }); });
  // скамейки: лицом к середине, между деревьями
  along(ARB, 17, 12.5).forEach(([x, z, ex, ez], j) => [-1, 1].forEach(sd => { const X = x + ez * sd * 3.7, Z = z - ex * sd * 3.7; const d = g.dist(X, Z); if (d > 110 || roadNear(X, Z, 3)) return; const y = gH(X, Z);
    const pt = (u: number, v: number, h: number): V3 => [X + ex * u + ez * sd * v, y + h, Z + ez * u - ex * sd * v]; const F: React.ReactNode[] = []; let k = 0; const add = (w: V3[], c: string) => { const p = g.path(w); if (p) F.push(<path key={k++} d={p} fill={fogc(c, d)} />); };
    [-.8, .8].forEach(u => { add([pt(u - .05, -.2, 0), pt(u + .05, -.2, 0), pt(u + .05, -.2, .45), pt(u - .05, -.2, .45)], '#1a1d24'); add([pt(u - .05, .22, 0), pt(u + .05, .22, 0), pt(u + .05, .22, .9), pt(u - .05, .22, .9)], '#1a1d24'); });
    for (let sl = 0; sl < 4; sl++) add([pt(-1, -.25 + sl * .12, .45), pt(1, -.25 + sl * .12, .45), pt(1, -.16 + sl * .12, .47), pt(-1, -.16 + sl * .12, .47)], sl % 2 ? '#5a4634' : '#4e3c2c');
    for (let sl = 0; sl < 3; sl++) add([pt(-1, .24, .55 + sl * .13), pt(1, .24, .55 + sl * .13), pt(1, .24, .64 + sl * .13), pt(-1, .24, .64 + sl * .13)], sl % 2 ? '#5a4634' : '#4e3c2c');
    items.push({ d, el: <g key={`bn${j}-${sd}`}>{F}</g> }); }));
  // киоски: закрытые ставни, вывески по типу
  along(ARB, 46, 20).forEach(([x, z, ex, ez], j) => { const hs = hash(j * 13.1); if (hs > .6) return; const sd = hs < .3 ? -1 : 1; const X = x + ez * sd * 7.3, Z = z - ex * sd * 7.3; const d = g.dist(X, Z); if (d > 260 || roadNear(X, Z, 4)) return; const y = gH(X, Z);
    const pt = (u: number, v: number, h: number): V3 => [X + ex * u + ez * sd * v, y + h, Z + ez * u - ex * sd * v]; const F: React.ReactNode[] = []; let k = 0; const add = (w: V3[], c: string, o?: number) => { const p = g.path(w); if (p) F.push(<path key={k++} d={p} fill={fogc(c, d)} opacity={o} />); };
    const L = 1.3, Wd = .9, H = 2.5, body = ['#2e4a3a', '#4a3030', '#2e3a54', '#4a4230'][j % 4];
    const camU = (g.c.x - X) * ex + (g.c.z - Z) * ez; const eu = camU > 0 ? L : -L; add([pt(eu, -Wd, 0), pt(eu, Wd, 0), pt(eu, Wd, H), pt(eu, -Wd, H)], mix(body, '#000000', .35));
    add([pt(-L, -Wd, 0), pt(L, -Wd, 0), pt(L, -Wd, H), pt(-L, -Wd, H)], body);
    let rib = ''; for (let m = 1; m < 14; m++) rib += g.seg(pt(-L + .15, -Wd - .01, .3 + m * .12), pt(L - .15, -Wd - .01, .3 + m * .12)); add([pt(-L + .15, -Wd - .01, .3), pt(L - .15, -Wd - .01, .3), pt(L - .15, -Wd - .01, 1.95), pt(-L + .15, -Wd - .01, 1.95)], '#4a505c');
    if (rib) F.push(<path key={k++} d={rib} stroke={fogc('#2a2e38', d)} strokeWidth={1} />);
    add([pt(-L - .25, -Wd - .35, H), pt(L + .25, -Wd - .35, H), pt(L + .25, Wd + .1, H + .25), pt(-L - .25, Wd + .1, H + .25)], '#1a1e26');
    add([pt(-L - .25, -Wd - .35, H - .12), pt(L + .25, -Wd - .35, H - .12), pt(L + .25, -Wd - .35, H), pt(-L - .25, -Wd - .35, H)], '#2a2e38');
    const O = g.P(...pt(-L + .1, -Wd - .02, 2.4)), U = g.P(...pt(L - .1, -Wd - .02, 2.4)), V = g.P(...pt(-L + .1, -Wd - .02, 2.0)); const txt = ['КОФЕ', 'ЦВЕТЫ', 'ПРЕССА', 'МОРОЖЕНОЕ', 'СУВЕНИРЫ'][j % 5];
    if (O && U && V) { add([pt(-L + .1, -Wd - .02, 2.0), pt(L - .1, -Wd - .02, 2.0), pt(L - .1, -Wd - .02, 2.4), pt(-L + .1, -Wd - .02, 2.4)], '#d8d0bc');
      const t = T3(O, U, V, 400, 70, <text x={200} y={54} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={52} fill={mix(body, '#000000', .2)} textLength={360} lengthAdjust="spacingAndGlyphs" opacity={1 - fogK(d) * .8}>{txt}</text>, 'kt'); if (t) F.push(t); }
    items.push({ d: d + .5, el: <g key={'ks' + j}>{F}</g> }); });
  // «ЦУМ» на крыше: тёмные буквы на раме (свет погас), по грани, смотрящей на восток (на Арбат)
  D.buildings.forEach((b, i) => { if (b.name !== 'ЦУМ') return; const I = BINFO[i]; const sj = b.p.map((q, j) => { const r = b.p[(j + 1) % b.p.length]; return (r[0] - q[0]) / (Math.hypot(r[0] - q[0], r[1] - q[1]) || 1) > .7 ? j : -1; }).filter(j => j >= 0); if (!sj.length) return; // южный фасад — на Арбат
    const q = b.p[sj[0]], r = b.p[(sj[sj.length - 1] + 1) % b.p.length]; const bl = Math.hypot(r[0] - q[0], r[1] - q[1]); const mx = (q[0] + r[0]) / 2, mz = (q[1] + r[1]) / 2; const ux = (r[0] - q[0]) / bl, uz = (r[1] - q[1]) / bl; const d = g.dist(mx, mz); if (d > 900) return; const w2 = Math.min(16, bl * .2), y = I.top;
    const O = g.P(mx - ux * w2, y + 5.5, mz - uz * w2), U = g.P(mx + ux * w2, y + 5.5, mz + uz * w2), V = g.P(mx - ux * w2, y + .4, mz - uz * w2); const F: React.ReactNode[] = [];
    let fr = ''; for (let m = 0; m <= 8; m++) { const f = -1 + m / 4; fr += g.seg([mx + ux * w2 * f, y, mz + uz * w2 * f], [mx + ux * w2 * f, y + .5, mz + uz * w2 * f]); } fr += g.seg([mx - ux * w2, y + .4, mz - uz * w2], [mx + ux * w2, y + .4, mz + uz * w2]);
    if (fr) F.push(<path key="f" d={fr} stroke={fogc('#3a404c', d * .6)} strokeWidth={1.4} />);
    if (O && U && V) { const t = T3(O, U, V, 600, 200, <text x={300} y={190} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={250} fill={fogc('#5a1c1c', d * .6)} stroke={fogc('#8a3a34', d * .6)} strokeWidth={6} textLength={560} lengthAdjust="spacingAndGlyphs">ЦУМ</text>, 'cu'); if (t) F.push(t); }
    items.push({ d: d - 2, el: <g key={'cum' + i}>{F}</g> }); }); };
export const World: React.FC<{ c: WCam; t: number; wind?: number; scene?: string; children?: (g: Ctx) => Item[] }> = ({ c, t, wind = 0, scene = 'abay', children }) => { useScene(scene);
  const g: Ctx = { ...mkCam(c), t }; const items: Item[] = []; const R = 520;
  D.buildings.forEach((b, i) => { const I = BINFO[i]; if (g.dist(I.cx, I.cz) > (I.far ? 2600 : R + 60)) return; for (let j = 0; j < b.p.length; j++) Facade(g, b, I, j, i, items); Roof(g, b, I, items); });
  [...D.trees, ...GTREES].forEach((p, i) => { if (g.dist(p[0], p[1]) < 1700) TreeW(g, p[0], p[1], i, items, wind, p[2] ?? 1); });
  D.signals.forEach((p, i) => { if (g.dist(p[0], p[1]) < 200) Signal(g, p[0], p[1], i, items); });
  D.metro.forEach((p, i) => Metro(g, p[0], p[1], i, items));
  D.stops.forEach((p, i) => { if (g.dist(p[0], p[1]) < 220) Stop(g, p[0], p[1], i, items); });
  // фонари вдоль больших улиц (в данных их нет): по обеим сторонам через 33 м
  D.roads.filter(r => r.kind === 'secondary').forEach((r, ri) => along(r.p, 33, 8).forEach(([x, z, ex, ez], j) => [-1, 1].forEach(sd => { const o = sd * (r.w / 2 + .9); const X = x + ez * o, Z = z - ex * o; if (g.dist(X, Z) < 300) Lamp(g, X, Z, -ez * sd, ex * sd, ri * 1000 + j * 2 + (sd > 0 ? 1 : 0), items); })));
  // фонари на разделителе Абая: высокие, с двумя рожками (по фото)
  D.roads.filter(r => ABAY(r) && r.p[r.p.length - 1][0] < r.p[0][0]).forEach((r, ri) => along(r.p, 36, 15).forEach(([x, z, ex, ez], j) => { const o = -(r.w / 2 + 1.1); const X = x + ez * o, Z = z - ex * o; if (g.dist(X, Z) > 320) return;
    const y = gH(X, Z), d = g.dist(X, Z); const a = g.P(X, y, Z), b = g.P(X, y + 11, Z); if (!a || !b) return; const col = fogc('#3e4454', d); const out: React.ReactNode[] = [<path key="p" d={`M${a[0]},${a[1]}L${b[0]},${b[1]}`} stroke={col} strokeWidth={Math.max(.8, .2 * a[2])} />];
    [-1, 1].forEach(sd => { const h = g.P(X + ez * sd * 2.2, y + 11.3, Z - ex * sd * 2.2); if (!h) return; out.push(<path key={'a' + sd} d={`M${b[0]},${b[1]}Q${(b[0] + h[0]) / 2},${Math.min(b[1], h[1]) - .4 * a[2]} ${h[0]},${h[1]}`} stroke={col} strokeWidth={Math.max(.6, .1 * a[2])} fill="none" />,
      <ellipse key={'l' + sd} cx={h[0]} cy={h[1] + .12 * a[2]} rx={Math.max(1, .5 * a[2])} ry={Math.max(.4, .14 * a[2])} fill={fogc('#2a2e38', d)} />); });
    items.push({ d, el: <g key={`ml${ri}-${j}`}>{out}</g> }); }));
  // припаркованные машины у бордюров (так и остались стоять, когда погас свет): кузов, кабина со стёклами, колёса
  D.roads.filter(r => (r.kind === 'secondary' || r.kind === 'tertiary')).forEach((r, ri) => along(r.p, 6.2, ri * 1.7).forEach(([x, z, ex, ez], j) => {
    const hs = hash(ri * 37 + j * 1.3); if (hs > (ABAY(r) ? .55 : .3)) return; const o = r.w / 2 - 1.2; const X = x + ez * o, Z = z - ex * o; const d = g.dist(X, Z); if (d > 170 || d < 3) return;
    if (Math.abs(X) < 30 && Math.abs(Z) < 30 || D.crossings.some(c2 => c2.p.some(q => Math.hypot(q[0] - X, q[1] - Z) < 7))) return; items.push(CarW(g, X, Z, ex, ez, Math.floor(hs * 1000), d)); }));
  // столбики у переходов (оранжевые, со светоотражающей полосой)
  D.crossings.forEach((c2, ci) => c2.p.forEach((q, qi) => { if (qi && qi < c2.p.length - 1) return; const d = g.dist(q[0], q[1]); if (d > 120) return; const nb = c2.p[qi ? qi - 1 : 1]; if (!nb) return;
    const L = Math.hypot(nb[0] - q[0], nb[1] - q[1]) || 1; const ux = (nb[0] - q[0]) / L, uz = (nb[1] - q[1]) / L; [-2.6, 2.6].forEach((sd, k) => { const X = q[0] + ux * 1.2 - uz * sd, Z = q[1] + uz * 1.2 + ux * sd; const y = gH(X, Z);
      const a = g.P(X, y, Z), b = g.P(X, y + .75, Z), m = g.P(X, y + .58, Z); if (!a || !b || !m) return; const w = Math.max(1, .1 * a[2]); const dd2 = g.dist(X, Z);
      items.push({ d: dd2, el: <g key={`bo${ci}-${qi}-${k}`}><path d={`M${a[0]},${a[1]}L${b[0]},${b[1]}`} stroke={fogc('#8a3a1a', dd2)} strokeWidth={w} strokeLinecap="round" /><path d={`M${m[0]},${m[1]}L${m[0]},${m[1] - .1 * a[2]}`} stroke={fogc('#c8ccd4', dd2)} strokeWidth={w} /></g> }); }); }));
  // заборы (OSM): профлист / решётка; вдоль Байтурсынова на юге — стройка с баннером (по фото)
  D.fences.forEach((f, fi) => { for (let i = 0; i + 1 < f.p.length; i++) { const [ax, az] = f.p[i], [bx, bz] = f.p[i + 1]; const L = Math.hypot(bx - ax, bz - az); const n = Math.max(1, Math.ceil(L / 8)); for (let k = 0; k < n; k++) {
    const x0 = ax + (bx - ax) * k / n, z0 = az + (bz - az) * k / n, x1 = ax + (bx - ax) * (k + 1) / n, z1 = az + (bz - az) * (k + 1) / n; const d = Math.max(g.dist(x0, z0), g.dist(x1, z1)); if (d > 220) continue;
    const solid = hash(fi) < .5, H2 = solid ? 2.2 : 1.6; const y0 = gH(x0, z0), y1 = gH(x1, z1); const pth = g.path([[x0, y0, z0], [x1, y1, z1], [x1, y1 + H2, z1], [x0, y0 + H2, z0]]); if (!pth) continue;
    let bars = ''; if (!solid) for (let m = 0; m <= 24; m++) { const f2 = m / 24; bars += g.seg([x0 + (x1 - x0) * f2, y0, z0 + (z1 - z0) * f2], [x0 + (x1 - x0) * f2, y0 + H2, z0 + (z1 - z0) * f2]); }
    items.push({ d, el: <g key={`fe${fi}-${i}-${k}`}>{solid ? <path d={pth} fill={fogc(k % 2 ? '#3a4250' : '#363e4c', d)} /> : <path d={bars} stroke={fogc('#4a5060', d)} strokeWidth={1.2} />}
      {g.path([[x0, y0 + H2 - .08, z0], [x1, y1 + H2 - .08, z1], [x1, y1 + H2, z1], [x0, y0 + H2, z0]]) && <path d={g.path([[x0, y0 + H2 - .08, z0], [x1, y1 + H2 - .08, z1], [x1, y1 + H2, z1], [x0, y0 + H2, z0]])!} fill={fogc('#5a6070', d)} />}</g> }); } } });
  // контактная сеть троллейбуса (Абая, Байтурсынова): столбы по краям, растяжки поперёк, по 2 провода на направление
  D.roads.filter(r => r.kind === 'secondary' && /Абай|Байт/.test(r.name)).forEach((r, ri) => { const pts = along(r.p, 30, 4); pts.forEach(([x, z, ex, ez], j) => { if (g.dist(x, z) > 340) return;
    const hw = r.w / 2 + .9, yy = gH(x, z); const A = g.P(x + ez * hw, yy + 7.6, z - ex * hw), B = g.P(x - ez * hw, yy + 7.6, z + ex * hw); const out: React.ReactNode[] = []; const dk = g.dist(x, z);
    const wc = fogc('#5a6276', dk * .7);
    if (A && B) out.push(<path key="sp" d={`M${A[0]},${A[1]}Q${(A[0] + B[0]) / 2},${(A[1] + B[1]) / 2 + .5 * (A[2] + B[2]) / 2} ${B[0]},${B[1]}`} stroke={wc} strokeWidth={1} fill="none" />);
    const nx = pts[j + 1]; if (nx) { let d2 = ''; [-.32, -.18, .18, .32].forEach(f => { const o = f * r.w; const a = g.P(x + ez * o, yy + 6.1, z - ex * o), b = g.P(nx[0] + nx[3] * o, gH(nx[0], nx[1]) + 6.1, nx[1] - nx[2] * o);
      const m = g.P((x + nx[0]) / 2 + ez * o, (yy + gH(nx[0], nx[1])) / 2 + 5.75, (z + nx[1]) / 2 - ex * o); if (a && b && m) d2 += `M${a[0].toFixed(1)},${a[1].toFixed(1)}Q${(2 * m[0] - (a[0] + b[0]) / 2).toFixed(1)},${(2 * m[1] - (a[1] + b[1]) / 2).toFixed(1)} ${b[0].toFixed(1)},${b[1].toFixed(1)}`;
      else { const sgm = g.seg([x + ez * o, yy + 6.1, z - ex * o], [nx[0] + nx[3] * o, gH(nx[0], nx[1]) + 6.1, nx[1] - nx[2] * o]); d2 += sgm; } }); if (d2) out.push(<path key="w" d={d2} stroke={wc} strokeWidth={1.1} fill="none" />); }
    items.push({ d: Math.max(dk, nx ? g.dist(nx[0], nx[1]) : 0) + 1, el: <g key={`cw${ri}-${j}`}>{out}</g> }); }); });
  // рама над перекрёстком: светофоры и камеры (по фото)
  if (SCENE === 'abay') ([[-24, 0, 1, 0], [26, 1, 1, 0], [-1, 26, 0, 1], [3, -25, 0, 1]] as number[][]).forEach(([X, Z, ax, az], gi) => { const sx = az, sz = -ax; const half = ax ? 17 : 11; const y = gH(X, Z); const d = g.dist(X, Z); if (d > 300) return;
    const out: React.ReactNode[] = []; const col = fogc('#4a5262', d), dark = fogc('#1a1e28', d);
    const P1 = g.P(X - sx * half, y, Z - sz * half), P2 = g.P(X - sx * half, y + 6.8, Z - sz * half), P3 = g.P(X + sx * half, y + 6.8, Z + sz * half), P4 = g.P(X + sx * half, y, Z + sz * half), P5 = g.P(X - sx * half, y + 6.1, Z - sz * half), P6 = g.P(X + sx * half, y + 6.1, Z + sz * half);
    if (!P2 || !P3) return; const s = (P2[2] + P3[2]) / 2;
    if (P1) out.push(<path key="a" d={`M${P1[0]},${P1[1]}L${P2[0]},${P2[1]}`} stroke={col} strokeWidth={Math.max(1, .3 * P1[2])} />); if (P4) out.push(<path key="b" d={`M${P4[0]},${P4[1]}L${P3[0]},${P3[1]}`} stroke={col} strokeWidth={Math.max(1, .3 * P4[2])} />);
    out.push(<path key="c" d={`M${P2[0]},${P2[1]}L${P3[0]},${P3[1]}`} stroke={col} strokeWidth={Math.max(1, .14 * s)} />); if (P5 && P6) { out.push(<path key="d" d={`M${P5[0]},${P5[1]}L${P6[0]},${P6[1]}`} stroke={col} strokeWidth={Math.max(1, .1 * s)} />);
      let tr = ''; for (let k = 0; k <= 16; k++) { const f = k / 16, f2 = (k + .5) / 16; const a = g.P(X + sx * half * (2 * f - 1), y + 6.1, Z + sz * half * (2 * f - 1)), b = g.P(X + sx * half * (2 * f2 - 1), y + 6.8, Z + sz * half * (2 * f2 - 1)); if (a && b) tr += `M${a[0].toFixed(1)},${a[1].toFixed(1)}L${b[0].toFixed(1)},${b[1].toFixed(1)}`; }
      out.push(<path key="tr" d={tr} stroke={col} strokeWidth={Math.max(.6, .05 * s)} />); }
    [-.55, 0, .55].forEach((f, k) => { const h = g.P(X + sx * half * f, y + 6.0, Z + sz * half * f); if (!h) return; const q = h[2]; out.push(<g key={'h' + k}><rect x={h[0] - .2 * q} y={h[1]} width={.4 * q} height={1.0 * q} rx={.05 * q} fill={dark} stroke={col} strokeWidth={Math.max(.4, .03 * q)} />
      {[0, 1, 2].map(m => <circle key={m} cx={h[0]} cy={h[1] + (.18 + m * .32) * q} r={Math.max(.5, .11 * q)} fill={fogc(['#3a1414', '#3a3014', '#123a20'][m], d)} />)}</g>); });
    // синие указатели направлений («СПОРТ САРАЙЫ», стрелки по полосам)
    [-.85, -.25, .3].forEach((f, k) => { const w = k === 0 ? 3.2 : 1.8; const c0: V3 = [X + sx * half * f, y + 6.85, Z + sz * half * f], c1: V3 = [X + sx * (half * f + w), y + 6.85, Z + sz * (half * f + w)];
      const q = g.path([c0, c1, [c1[0], y + 5.6, c1[2]], [c0[0], y + 5.6, c0[2]]]); if (!q) return; out.push(<path key={'bs' + k} d={q} fill={fogc('#1a3c78', d)} stroke={fogc('#c8d0e0', d)} strokeWidth={1} />);
      const m = (a: number, b: number): V3 => [c0[0] + sx * w * a, y + 5.6 + 1.25 * b, c0[2] + sz * w * a]; const ar = k === 0 ? [[.12, .25, .12, .75], [.12, .75, .06, .6], [.12, .75, .18, .6]] : [[.35, .2, .35, .8], [.35, .8, .28, .65], [.35, .8, .42, .65], [.65, .2, .65, .8], [.65, .8, .58, .65], [.65, .8, .72, .65]];
      const ln = ar.map(([a, b, c3, e]) => g.seg(m(a, b), m(c3, e))).join(''); if (ln) out.push(<path key={'ba' + k} d={ln} stroke={fogc('#e8eef8', d)} strokeWidth={Math.max(.8, .1 * s)} strokeLinecap="round" />);
      if (k === 0) { let tl = ''; for (let r2 = 0; r2 < 2; r2++) tl += g.seg(m(.28, .68 - r2 * .3), m(.9, .68 - r2 * .3)); if (tl) out.push(<path key="bt" d={tl} stroke={fogc('#e8eef8', d)} strokeWidth={Math.max(.6, .14 * s)} opacity={.7} />); } });
    [-.3, .3].forEach((f, k) => { const h = g.P(X + sx * half * f, y + 7.0, Z + sz * half * f); if (h) out.push(<rect key={'cm' + k} x={h[0] - .25 * h[2]} y={h[1] - .2 * h[2]} width={.5 * h[2]} height={.2 * h[2]} fill={fogc('#c8ccd4', d)} opacity={.6} />); });
    items.push({ d: d + 2, el: <g key={'gt' + gi}>{out}</g> }); });
  // стриженые кусты вдоль тротуаров Байтурсынова (по фото) и щиты 3×6 на двух ногах (мёртвые, без брендов)
  D.roads.filter(r => /Байт/.test(r.name) && r.kind !== 'service').forEach((r, ri) => along(r.p, 6, 2).forEach(([x, z, ex, ez], j) => [-1, 1].forEach(sd => {
    const o = sd * (r.w / 2 + 4.6); const X = x + ez * o, Z = z - ex * o; const d = g.dist(X, Z); if (d > 160 || d < 4 || Math.abs(z) < 22 || hash(ri * 7 + j + sd) < .15 || inB(X, Z)) return; const y = gH(X, Z);
    const pt = (u: number, v: number, h: number): V3 => [X + ex * u + ez * v, y + h, Z + ez * u - ex * v]; const F: React.ReactNode[] = []; let k = 0;
    const add = (w: V3[], c: string) => { const p = g.path(w); if (p) F.push(<path key={k++} d={p} fill={fogc(c, d)} />); };
    const toCam = (g.c.x - X) * ez * sd + (g.c.z - Z) * -ex * sd; const fs = toCam > 0 ? -sd : sd; // сторона к камере
    add([pt(-2.6, .45 * fs * sd, 0), pt(2.6, .45 * fs * sd, 0), pt(2.6, .45 * fs * sd, .95), pt(-2.6, .45 * fs * sd, .95)], '#0f1611');
    add([pt(-2.6, -.45, .95), pt(2.6, -.45, .95), pt(2.6, .45, 1.0), pt(-2.6, .45, 1.0)], '#151e14');
    const camU = (g.c.x - X) * ex + (g.c.z - Z) * ez; const eu = camU > 0 ? 2.6 : -2.6; add([pt(eu, -.45, 0), pt(eu, .45, 0), pt(eu, .45, .95), pt(eu, -.45, .95)], '#0b110d');
    // живая кромка: шапки листвы по верху
    const cr = g.P(...pt(0, 0, 1)); if (cr && cr[2] > 25) { let bm = ''; for (let m = 0; m < 22; m++) { const q = g.P(...pt(-2.6 + 5.2 * m / 21, (hash(m + j) - .5) * .8, .95 + hash(m * 3 + j) * .12)); if (!q) continue; const r = (.12 + hash(m + j * 7) * .08) * q[2];
      bm += `M${(q[0] - r).toFixed(1)},${q[1].toFixed(1)}a${r.toFixed(1)},${(r * .8).toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)},0a${r.toFixed(1)},${(r * .8).toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)},0`; }
      F.push(<path key={k++} d={bm} fill={fogc('#151e14', d)} />); }
    if (cr && cr[2] > 25) { let dots = ''; for (let m = 0; m < 50; m++) { const q = g.P(...pt(-2.5 + 5 * hash(m * 3.1 + j), .46 * fs * sd, .05 + .85 * hash(m * 7.7 + j))); if (!q) continue; const r = (.05 + hash(m + j) * .05) * q[2];
      dots += `M${(q[0] - r).toFixed(1)},${q[1].toFixed(1)}a${r.toFixed(1)},${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)},0a${r.toFixed(1)},${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)},0`; } F.push(<path key={k++} d={dots} fill={fogc('#1c2a1a', d)} opacity={.9} />); }
    items.push({ d: d + 1.5, el: <g key={`hd${ri}-${j}-${sd}`}>{F}</g> }); })));
  if (SCENE === 'abay') ([[-14, 60, 0], [16, -60, 0], [60, 21, 1], [-70, -13, 1]] as number[][]).forEach(([X, Z, rot], bi) => { const d = g.dist(X, Z); if (d > 260) return; const y = gH(X, Z); const ex = rot ? 1 : 0, ez = rot ? .077 : 1;
    const pt = (u: number, h: number): V3 => [X + ex * u, y + h, Z + ez * u]; const F: React.ReactNode[] = []; let k = 0; const add = (w: V3[], c: string, o?: number) => { const p = g.path(w); if (p) F.push(<path key={k++} d={p} fill={c} opacity={o} />); };
    [-1.2, 1.2].forEach(u => add([pt(u - .12, 0), pt(u + .12, 0), pt(u + .12, 3), pt(u - .12, 3)], fogc('#3a404c', d)));
    add([pt(-3.2, 3), pt(3.2, 3), pt(3.2, 6.2), pt(-3.2, 6.2)], fogc('#2a2e38', d)); add([pt(-3, 3.2), pt(3, 3.2), pt(3, 6), pt(-3, 6)], fogc(['#3a4a6a', '#5a3a3a', '#3a5a4a', '#4a3a5a'][bi], d));
    add([pt(-3, 4.6), pt(0, 6), pt(-3, 6)], '#8fa8d8', .06);
    const o = g.P(...pt(-2.6, 5.4)), u = g.P(...pt(2.6, 5.4)), v = g.P(...pt(-2.6, 3.6)); if (o && u && v) { const fl = u[0] < o[0]; const [O, U, Vv] = fl ? [g.P(...pt(2.6, 5.4))!, g.P(...pt(-2.6, 5.4))!, g.P(...pt(2.6, 3.6))!] : [o, u, v];
      F.push(<g key="t" transform={`matrix(${(U[0] - O[0]) / 520},${(U[1] - O[1]) / 520},${(Vv[0] - O[0]) / 180},${(Vv[1] - O[1]) / 180},${O[0]},${O[1]})`}><text x={0} y={70} fontFamily="Rub" fontWeight={900} fontSize={70} fill="#e8e2d4" textLength={520} lengthAdjust="spacingAndGlyphs">{['ҚАЛА — БІЗДІҢ ҮЙ', 'БЕРЕГИТЕ ВОДУ', 'ПРОВЕРЬ ДАВЛЕНИЕ', 'ЗИМНИЕ ШИНЫ'][bi]}</text><text x={0} y={150} fontFamily="Inter" fontWeight={700} fontSize={44} fill="#e8e2d4" opacity={.8} textLength={420} lengthAdjust="spacingAndGlyphs">{['ГОРОД — НАШ ДОМ', 'СОЦИАЛЬНАЯ РЕКЛАМА', 'ЗДОРОВЬЕ ВАЖНО', 'СЕЗОННАЯ СКИДКА'][bi]}</text><rect width={520} height={180} fill="#060914" opacity={.45 + fogK(d) * .5} /></g>); }
    items.push({ d, el: <g key={'bb' + bi}>{F}</g> }); });
  if (ARB.length) Arbat(g, items);
  Landmarks(g, items); if (g.y0 - gH(g.c.x, g.c.z) > 12) FarCity(g, items);
  if (children) items.push(...children(g));
  items.sort((a, b) => b.d - a.d);
  return (<g><Sky g={g} /><Mount g={g} /><Ground g={g} />{items.map(it => it.el)}</g>); };
