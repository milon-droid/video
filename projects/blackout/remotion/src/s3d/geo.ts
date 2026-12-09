// Общие помощники 3D: типы данных карты, построитель геометрии, ленты дорог, рельеф.
import * as THREE from 'three';

export type XZ = number[];
export type Bld = { id: string; p: XZ[]; lv: number; h: number; kind: string; name: string };
export type Road = { p: XZ[]; w: number; lanes: number; kind: string; name: string; oneway?: boolean };
export type Data = { origin: number[]; metro: XZ[]; stops: XZ[]; buildings: Bld[]; roads: Road[]; paths: { p: XZ[]; kind: string; side: boolean }[]; grass: { p: XZ[]; wood: boolean }[]; trees: XZ[]; shops: { p: XZ; t: string }[]; crossings: { p: XZ[] }[] };
export type Dem = { a: Int16Array; x0: number; z0: number; step: number; nx: number; nz: number; h0: number };
export const gH = (_x: number, z: number) => -.022 * z;
export const MOON = new THREE.Vector3(.55, .62, .835).normalize(); // юго-восток, ~38° над горизонтом (three: +z = юг)
export const FOG = '#1c2540';
export const BAKE = new THREE.Vector3(-.45, .75, -.5).normalize(); // запечённый свет на горах: сверху-с севера, чтобы склоны к городу читались

export const col = (h: string) => new THREE.Color(h);
export const segLen = (p: XZ[]) => p.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
export const segD = (q: XZ, a: XZ, b: XZ) => { const dx = b[0] - a[0], dz = b[1] - a[1]; const L = dx * dx + dz * dz || 1; const f = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dz) / L)); return Math.hypot(q[0] - a[0] - f * dx, q[1] - a[1] - f * dz); };
export const polyD = (q: XZ, p: XZ[]) => p.slice(1).reduce((m, b, i) => Math.min(m, segD(q, p[i], b)), 1e9);
export const along = (p: XZ[], st: number, off = 0) => { const o: number[][] = []; let acc = off;
  for (let i = 0; i + 1 < p.length; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1]; const L = Math.hypot(bx - ax, bz - az); if (!L) continue;
    while (acc <= L) { const f = acc / L; o.push([ax + (bx - ax) * f, az + (bz - az) * f, (bx - ax) / L, (bz - az) / L]); acc += st; } acc -= L; } return o; };

// построитель геометрии: позиции, нормали, uv, цвета
export class GB { p: number[] = []; n: number[] = []; uv: number[] = []; c: number[] = []; i: number[] = [];
  quad(a: THREE.Vector3, b: THREE.Vector3, c2: THREE.Vector3, d: THREE.Vector3, uv: number[], cl: THREE.Color) { const k = this.p.length / 3;
    const nn = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a)).normalize();
    [a, b, c2, d].forEach((v, j) => { this.p.push(v.x, v.y, v.z); this.n.push(nn.x, nn.y, nn.z); this.uv.push(uv[j * 2], uv[j * 2 + 1]); this.c.push(cl.r, cl.g, cl.b); });
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  tri(vs: THREE.Vector3[], idx: number[], cl: THREE.Color, nrm: THREE.Vector3, uvf?: (v: THREE.Vector3) => number[]) { const k = this.p.length / 3;
    vs.forEach(v => { this.p.push(v.x, v.y, v.z); this.n.push(nrm.x, nrm.y, nrm.z); const u = uvf ? uvf(v) : [0, 0]; this.uv.push(u[0], u[1]); this.c.push(cl.r, cl.g, cl.b); }); idx.forEach(j => this.i.push(k + j)); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; } }
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, -z);

// лента по ломаной (дорога, тротуар, полоса плитки): w0..w1 — смещение вправо от оси, uv: u — вдоль (м/su), v — поперёк (м/sv)
export const ribbon = (gb: GB, p: XZ[], w0: number, w1: number, lift: number, cl: THREE.Color, su = 1, sv = 1) => { let acc = 0;
  for (let i = 0; i + 1 < p.length; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1]; const L = Math.hypot(bx - ax, bz - az); if (L < .01) continue; const nx = (bz - az) / L, nz = -(bx - ax) / L;
    const e = Math.min(.3, L * .2) / L; const sx = ax - (bx - ax) * e, sz = az - (bz - az) * e, ex = bx + (bx - ax) * e, ez = bz + (bz - az) * e;
    const P = (x: number, z: number) => V(x, gH(x, z) + lift, z);
    gb.quad(P(sx + nx * w1, sz + nz * w1), P(ex + nx * w1, ez + nz * w1), P(ex + nx * w0, ez + nz * w0), P(sx + nx * w0, sz + nz * w0),
      [acc / su, w1 / sv, (acc + L) / su, w1 / sv, (acc + L) / su, w0 / sv, acc / su, w0 / sv], cl); acc += L; } };
export const polyFlat = (gb: GB, p: XZ[], lift: number, cl: THREE.Color) => { const v2 = p.map(q => new THREE.Vector2(q[0], q[1])); const tr = THREE.ShapeUtils.triangulateShape(v2, []);
  const vs = p.map(q => V(q[0], gH(q[0], q[1]) + lift, q[1])); const idx: number[] = []; tr.forEach(t => { const [a, b, c] = t; const ok = THREE.ShapeUtils.isClockWise([v2[a], v2[b], v2[c]]); idx.push(...(ok ? [a, c, b] : [a, b, c])); });
  gb.tri(vs, idx, cl, new THREE.Vector3(0, 1, 0)); };

export const boxC = (w: number, h: number, d: number, x: number, y: number, z: number, c: string) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); g.deleteAttribute('uv');
  const cl = col(c); const cs: number[] = []; for (let i = 0; i < g.getAttribute('position').count; i++) cs.push(cl.r, cl.g, cl.b); g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); return g.toNonIndexed(); };
// рельеф: у города — плоскость gH, с 1 до 2.5 км плавно переходит в DEM (высоты относительно точки сцены)
export const mkTerrain = (dem: Dem) => (x: number, z: number) => { const r = Math.hypot(x, z); const w = Math.max(0, Math.min(1, (r - 1000) / 1500)); const ws = w * w * (3 - 2 * w); if (!ws) return gH(x, z);
  const fx = (x - dem.x0) / dem.step, fz = (z - dem.z0) / dem.step; const ix = Math.max(0, Math.min(dem.nx - 2, Math.floor(fx))), iz = Math.max(0, Math.min(dem.nz - 2, Math.floor(fz))); const ax = fx - ix, az = fz - iz;
  const A = (i: number, j: number) => dem.a[j * dem.nx + i]; const h = (A(ix, iz) * (1 - ax) + A(ix + 1, iz) * ax) * (1 - az) + (A(ix, iz + 1) * (1 - ax) + A(ix + 1, iz + 1) * ax) * az;
  return gH(x, z) * (1 - ws) + (h - dem.h0) * ws; };
// широта/долгота → метры сцены
export const ll = (lat: number, lon: number, o: number[]) => [(lon - o[1]) * 111320 * Math.cos(o[0] * Math.PI / 180), (lat - o[0]) * 110540];
