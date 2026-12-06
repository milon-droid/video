// 3D-город по карте OSM (данные из s2/world/*.json) + рельеф гор по DEM Copernicus. Координаты карты: x — восток, z — север (м);
// в three: (x, y, -z). Улицы, дома, деревья, фонари, машины — всё строится один раз на сцену.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { hash } from '../s2/kit';
import ARBAT from '../s2/world/arbat.json';
import { facadeAtlas, groundAtlas, signAtlas, tileTex, rosetteTex, dotTex, leafTex, textTex, moonTex, Sty, SIGN_T } from './tex';

type XZ = number[];
type Bld = { id: string; p: XZ[]; lv: number; h: number; kind: string; name: string };
type Road = { p: XZ[]; w: number; lanes: number; kind: string; name: string };
type Data = { buildings: Bld[]; roads: Road[]; paths: { p: XZ[]; kind: string; side: boolean }[]; grass: { p: XZ[]; wood: boolean }[]; trees: XZ[]; shops: { p: XZ; t: string }[]; crossings: { p: XZ[] }[] };
export type Dem = { a: Int16Array; x0: number; z0: number; step: number; nx: number; nz: number; h0: number };
export const gH = (_x: number, z: number) => -.022 * z;
export const MOON = new THREE.Vector3(.55, .62, .835).normalize(); // юго-восток, ~38° над горизонтом (three: +z = юг)
export const FOG = '#1c2540';
const BAKE = new THREE.Vector3(-.45, .75, -.5).normalize(); // запечённый свет на горах: сверху-с севера, чтобы склоны к городу читались

const col = (h: string) => new THREE.Color(h);
const segLen = (p: XZ[]) => p.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
const segD = (q: XZ, a: XZ, b: XZ) => { const dx = b[0] - a[0], dz = b[1] - a[1]; const L = dx * dx + dz * dz || 1; const f = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dz) / L)); return Math.hypot(q[0] - a[0] - f * dx, q[1] - a[1] - f * dz); };
const polyD = (q: XZ, p: XZ[]) => p.slice(1).reduce((m, b, i) => Math.min(m, segD(q, p[i], b)), 1e9);
const along = (p: XZ[], st: number, off = 0) => { const o: number[][] = []; let acc = off;
  for (let i = 0; i + 1 < p.length; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1]; const L = Math.hypot(bx - ax, bz - az); if (!L) continue;
    while (acc <= L) { const f = acc / L; o.push([ax + (bx - ax) * f, az + (bz - az) * f, (bx - ax) / L, (bz - az) / L]); acc += st; } acc -= L; } return o; };

// построитель геометрии: позиции, нормали, uv, цвета
class GB { p: number[] = []; n: number[] = []; uv: number[] = []; c: number[] = []; i: number[] = [];
  quad(a: THREE.Vector3, b: THREE.Vector3, c2: THREE.Vector3, d: THREE.Vector3, uv: number[], cl: THREE.Color) { const k = this.p.length / 3;
    const nn = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a)).normalize();
    [a, b, c2, d].forEach((v, j) => { this.p.push(v.x, v.y, v.z); this.n.push(nn.x, nn.y, nn.z); this.uv.push(uv[j * 2], uv[j * 2 + 1]); this.c.push(cl.r, cl.g, cl.b); });
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  tri(vs: THREE.Vector3[], idx: number[], cl: THREE.Color, nrm: THREE.Vector3, uvf?: (v: THREE.Vector3) => number[]) { const k = this.p.length / 3;
    vs.forEach(v => { this.p.push(v.x, v.y, v.z); this.n.push(nrm.x, nrm.y, nrm.z); const u = uvf ? uvf(v) : [0, 0]; this.uv.push(u[0], u[1]); this.c.push(cl.r, cl.g, cl.b); }); idx.forEach(j => this.i.push(k + j)); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; } }
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, -z);

// лента по ломаной (дорога, тротуар, полоса плитки): w0..w1 — смещение вправо от оси, uv: u — вдоль (м/su), v — поперёк (м/sv)
const ribbon = (gb: GB, p: XZ[], w0: number, w1: number, lift: number, cl: THREE.Color, su = 1, sv = 1) => { let acc = 0;
  for (let i = 0; i + 1 < p.length; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1]; const L = Math.hypot(bx - ax, bz - az); if (L < .01) continue; const nx = (bz - az) / L, nz = -(bx - ax) / L;
    const e = Math.min(.3, L * .2) / L; const sx = ax - (bx - ax) * e, sz = az - (bz - az) * e, ex = bx + (bx - ax) * e, ez = bz + (bz - az) * e;
    const P = (x: number, z: number) => V(x, gH(x, z) + lift, z);
    gb.quad(P(sx + nx * w1, sz + nz * w1), P(ex + nx * w1, ez + nz * w1), P(ex + nx * w0, ez + nz * w0), P(sx + nx * w0, sz + nz * w0),
      [acc / su, w1 / sv, (acc + L) / su, w1 / sv, (acc + L) / su, w0 / sv, acc / su, w0 / sv], cl); acc += L; } };
const polyFlat = (gb: GB, p: XZ[], lift: number, cl: THREE.Color) => { const v2 = p.map(q => new THREE.Vector2(q[0], q[1])); const tr = THREE.ShapeUtils.triangulateShape(v2, []);
  const vs = p.map(q => V(q[0], gH(q[0], q[1]) + lift, q[1])); const idx: number[] = []; tr.forEach(t => { const [a, b, c] = t; const ok = THREE.ShapeUtils.isClockWise([v2[a], v2[b], v2[c]]); idx.push(...(ok ? [a, c, b] : [a, b, c])); });
  gb.tri(vs, idx, cl, new THREE.Vector3(0, 1, 0)); };

// ───────── дерево: ветвящийся каркас (конусы) + листва точками с запечённым лунным светом
const treeVariant = (seed: number) => { const parts: THREE.BufferGeometry[] = []; const leaves: number[] = []; const lc: number[] = [];
  const LEAF = ['#c8902a', '#b07420', '#d8a840', '#8a5418', '#a88a30'].map(col);
  const up = new THREE.Vector3(0, 1, 0);
  const br = (s: THREE.Vector3, d: THREE.Vector3, len: number, r: number, depth: number, k: number) => { const e = s.clone().addScaledVector(d, len);
    const g = new THREE.CylinderGeometry(r * .68, r, len, depth > 2 ? 6 : 4, 1, true); g.translate(0, len / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d)); g.translate(s.x, s.y, s.z);
    const cs: number[] = []; const pos = g.getAttribute('position'); for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); const w = y < 1.3 && depth === 4 ? .85 : 0; const c = col('#3a2c26').lerp(col('#d8d4cc'), w); cs.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); g.deleteAttribute('uv'); parts.push(g);
    if (depth === 0 || len < .7) { const n = depth === 0 ? 12 : 6; for (let m = 0; m < n; m++) { const h1 = hash(seed + k * 7.3 + m * 1.9), h2 = hash(seed + k * 3.1 + m * 5.3), h3 = hash(seed + k * 9.7 + m * 2.2);
      if (hash(seed + k + m * 11.1) < .5) continue; // поздняя осень: листвы мало
      const o = new THREE.Vector3((h1 - .5) * 2.2, (h2 - .3) * 1.4, (h3 - .5) * 2.2); const p = e.clone().add(o); leaves.push(p.x, p.y, p.z);
      const lit = Math.max(0, o.clone().normalize().dot(MOON)); const c = LEAF[Math.floor(hash(m * 3.3 + k + seed) * LEAF.length)].clone().multiplyScalar(.16 + lit * .34); lc.push(c.r, c.g, c.b); } return; }
    const nb = depth >= 3 ? 3 : 2; for (let b = 0; b < nb; b++) { const a = (b / nb) * Math.PI * 2 + hash(seed + k * 5 + b) * 1.8; const tilt = .38 + hash(seed + k * 2 + b * 7) * .45;
      const nd = d.clone().multiplyScalar(Math.cos(tilt)).add(new THREE.Vector3(Math.cos(a) * Math.sin(tilt), 0, Math.sin(a) * Math.sin(tilt))).normalize(); nd.y = Math.max(nd.y, .25); nd.normalize();
      br(e, nd, len * (.7 + hash(seed + k + b) * .15), r * .62, depth - 1, k * 3 + b + 1); } };
  const lean = new THREE.Vector3((hash(seed) - .5) * .18, 1, (hash(seed * 3) - .5) * .18).normalize(); br(new THREE.Vector3(0, -.2, 0), lean, 4.6 + hash(seed * 7) * 1.2, .26, 4, 1);
  const trunk = mergeGeometries(parts)!; trunk.computeVertexNormals();
  return { trunk, leaves: new Float32Array(leaves), lc: new Float32Array(lc) }; };

// ───────── фонарь Арбата: тумба, столб, кольцо, два рожка с шарами + верхний шар
const lampGeo = () => { const m: THREE.BufferGeometry[] = [];
  const cyl = (r0: number, r1: number, h: number, y: number, x = 0, rz = 0) => { const g = new THREE.CylinderGeometry(r1, r0, h, 10); g.translate(0, h / 2, 0); if (rz) g.rotateZ(rz); g.translate(x, y, 0); m.push(g); };
  cyl(.28, .2, .7, 0); cyl(.09, .07, 4.3, .6); cyl(.14, .14, .12, 2.6); cyl(.12, .12, .1, .7);
  [-1, 1].forEach(s => { cyl(.035, .035, .85, 4.0, 0, -s * 1.25); cyl(.05, .05, .12, 4.07, s * .75); }); cyl(.05, .05, .12, 4.6);
  const pole = mergeGeometries(m.map(g => { g.deleteAttribute('uv'); return g; }))!;
  const gl: THREE.BufferGeometry[] = []; [[-.75, 4.36], [.75, 4.36], [0, 4.9]].forEach(([x, y]) => { const s = new THREE.SphereGeometry(.24, 14, 10); s.translate(x, y, 0); s.deleteAttribute('uv'); gl.push(s); });
  return { pole, globes: mergeGeometries(gl)! }; };
const boxC = (w: number, h: number, d: number, x: number, y: number, z: number, c: string) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); g.deleteAttribute('uv');
  const cl = col(c); const cs: number[] = []; for (let i = 0; i < g.getAttribute('position').count; i++) cs.push(cl.r, cl.g, cl.b); g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); return g.toNonIndexed(); };
const benchGeo = () => mergeGeometries([...[-.8, .8].flatMap(u => [boxC(.08, .45, .5, u, .22, 0, '#1a1d24'), boxC(.08, .5, .08, u, .7, .24, '#1a1d24')]),
  ...[0, 1, 2, 3].map(k => boxC(2, .05, .1, 0, .46, -.2 + k * .12, k % 2 ? '#6a5240' : '#5a4434')), ...[0, 1, 2].map(k => boxC(2, .1, .04, 0, .6 + k * .14, .26, k % 2 ? '#6a5240' : '#5a4434'))])!;
const carGeo = () => { const w: THREE.BufferGeometry[] = [];
  [-1.35, 1.35].forEach(x => [-.82, .82].forEach(z => { const c = new THREE.CylinderGeometry(.32, .32, .22, 14); c.rotateX(Math.PI / 2); c.translate(x, .32, z); c.deleteAttribute('uv');
    const cs: number[] = []; for (let i = 0; i < c.getAttribute('position').count; i++) cs.push(.03, .03, .035); c.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); w.push(c.toNonIndexed()); }));
  return mergeGeometries([boxC(4.3, .62, 1.76, 0, .62, 0, '#ffffff'), boxC(2.2, .55, 1.56, -.2, 1.2, 0, '#2a3040'), boxC(2.3, .06, 1.6, -.2, 1.5, 0, '#ffffff'), boxC(.05, .16, 1.5, 2.16, .7, 0, '#d8d8d0'), ...w])!; };

export const build = (dem: Dem) => {
  const D = JSON.parse(JSON.stringify(ARBAT)) as Data; const root = new THREE.Group();
  // Арбат — пешеходная Жибек Жолы
  const main = D.paths.find(s => s.kind === 'pedestrian' && segLen(s.p) > 300 && s.p.some(q => Math.hypot(q[0], q[1]) < 20))!; const ARB = main.p;
  const ARBX = D.paths.filter(s => s.kind === 'pedestrian' && s !== main && s.p.some(q => ARB.some(m => Math.hypot(m[0] - q[0], m[1] - q[1]) < 1)) && Math.abs(s.p[s.p.length - 1][1] - s.p[0][1]) < 8).map(s => s.p);
  const onArb = (x: number, z: number, r: number) => polyD([x, z], ARB) < r || ARBX.some(p => polyD([x, z], p) < r);
  const roadD = (x: number, z: number) => D.roads.filter(r => r.kind !== 'service').reduce((m, r) => Math.min(m, polyD([x, z], r.p) - r.w / 2), 1e9);
  D.buildings.forEach(b => { let A = 0; b.p.forEach((q, j) => { const r = b.p[(j + 1) % b.p.length]; A += q[0] * r[1] - r[0] * q[1]; }); if (A < 0) b.p.reverse(); });

  // ── рельеф: у города — плоскость gH, дальше (2.5–5 км) — DEM; цвет по высоте и крутизне, дымка запечена по расстоянию
  { const { nx, nz, step, x0, z0, a, h0 } = dem; const g = new THREE.BufferGeometry(); const pos = new Float32Array(nx * nz * 3); const fogC = col(FOG);
    for (let iz = 0; iz < nz; iz++) for (let ix = 0; ix < nx; ix++) { const x = x0 + ix * step, z = z0 + iz * step; const r = Math.hypot(x, z); const w = Math.max(0, Math.min(1, (r - 2500) / 2500)); const ws = w * w * (3 - 2 * w);
      const y = gH(x, z) * (1 - ws) + (a[iz * nx + ix] - h0) * ws - .05; const k = (iz * nx + ix) * 3; pos[k] = x; pos[k + 1] = y; pos[k + 2] = -z; }
    const idx: number[] = []; for (let iz = 0; iz + 1 < nz; iz++) for (let ix = 0; ix + 1 < nx; ix++) { const i = iz * nx + ix; idx.push(i, i + 1, i + nx, i + 1, i + nx + 1, i + nx); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const nrm = g.getAttribute('normal');
    // порядок индексов даёт нормали вниз? проверим по первой вершине и при необходимости развернём
    if (nrm.getY(0) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } g.setIndex(idx); g.computeVertexNormals(); }
    const cs = new Float32Array(nx * nz * 3); for (let i = 0; i < nx * nz; i++) { const H = pos[i * 3 + 1] + h0, ny = g.getAttribute('normal').getY(i); const x = pos[i * 3], z = -pos[i * 3 + 2]; const r = Math.hypot(x, z);
      let c = col('#2a2e38'); if (r > 2600) { c = H > 3100 && ny > .55 ? col('#dfe6f6') : H > 2700 ? col('#6a7084').lerp(col('#dfe6f6'), ny > .6 ? .6 : .15) : H > 1500 ? col('#1a2420').lerp(col('#3a3e48'), (H - 1500) / 1200) : col('#262a30');
        c.lerp(col('#2a2e38'), 1 - Math.min(1, (r - 2600) / 2400)); }
      if (r > 2600) { const nn = new THREE.Vector3(g.getAttribute('normal').getX(i), ny, g.getAttribute('normal').getZ(i)); const dif = Math.max(0, nn.dot(BAKE)); c.multiplyScalar(.28 + dif * .95); } else c.multiplyScalar(.55);
      c.lerp(fogC, Math.min(.6, (1 - Math.exp(-r / 30000)) * .8)); cs[i * 3] = c.r; cs[i * 3 + 1] = c.g; cs[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(cs, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); root.add(m); }

  // ── земля: газоны, тротуары, дороги с бордюрами, Арбат с плиткой и розетками
  { const gb = new GB(); D.grass.forEach((s, i) => { if (s.p.length >= 3) polyFlat(gb, s.p, .03, col(s.wood ? '#1a221c' : ['#2a3424', '#3a3222', '#2e3020'][i % 3])); });
    D.paths.forEach(s => { if (s === main || ARBX.includes(s.p)) return; const w = s.side ? 1.6 : s.kind === 'pedestrian' ? 3 : 1.1; ribbon(gb, s.p, -w, w, .05, col('#7a7e8a')); });
    D.roads.forEach(r => { ribbon(gb, r.p, -r.w / 2 - .35, r.w / 2 + .35, .07, col('#80848e')); });
    D.roads.forEach(r => { ribbon(gb, r.p, -r.w / 2, r.w / 2, .09, col(r.kind === 'service' ? '#4a4e58' : '#3e424c')); });
    // разметка: полосы
    D.roads.filter(r => r.lanes >= 2 && r.kind !== 'service').forEach(r => { for (let l = 1; l < r.lanes; l++) { const o = -r.w / 2 + r.w * l / r.lanes; along(r.p, 9, 1).forEach(([x, z, ex, ez]) => {
      const p0 = [x, z], p1 = [x + ex * 3, z + ez * 3]; ribbon(gb, [p0, p1], o - .07, o + .07, .1, col('#b8bcc8')); }); } });
    // зебры
    D.crossings.forEach(s => { for (let i = 0; i + 1 < s.p.length; i++) { const [ax, az] = s.p[i], [bx, bz] = s.p[i + 1]; const L = Math.hypot(bx - ax, bz - az); if (L < 2) continue; const ex = (bx - ax) / L, ez = (bz - az) / L;
      for (let u = .6; u < L - .4; u += 1.1) { const X = ax + ex * u, Z = az + ez * u; ribbon(gb, [[X - ez * 2, Z + ex * 2], [X + ez * 2, Z - ex * 2]], -.25, .25, .11, col('#c8ccd4')); } } });
    const m = new THREE.Mesh(gb.geo(), new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; root.add(m);
    // Арбат: бортовой гранит, полосы решёток, плитка
    const ga = new GB(); [ARB, ...ARBX].forEach(p => { ribbon(ga, p, -9, 9, .12, col('#ffffff'), 2, 2); });
    const ma = new THREE.Mesh(ga.geo(), new THREE.MeshLambertMaterial({ vertexColors: true, map: tileTex() })); ma.receiveShadow = true; root.add(ma);
    const gs = new GB(); [ARB, ...ARBX].forEach(p => { ([[-9.1, -8.3, '#4a4e58'], [8.3, 9.1, '#4a4e58'], [-6, -4.6, '#2a2620'], [4.6, 6, '#2a2620'], [-6.2, -6, '#6a6e78'], [6, 6.2, '#6a6e78'], [-4.6, -4.4, '#6a6e78'], [4.4, 4.6, '#6a6e78']] as [number, number, string][])
      .forEach(([a, b, c]) => ribbon(gs, p, a, b, .14, col(c))); });
    const ms = new THREE.Mesh(gs.geo(), new THREE.MeshLambertMaterial({ vertexColors: true })); ms.receiveShadow = true; root.add(ms);
    const rt = rosetteTex(); const rg = new THREE.CircleGeometry(2.6, 48); rg.rotateX(-Math.PI / 2); const rm = new THREE.MeshLambertMaterial({ map: rt, transparent: true });
    along(ARB, 24, 12).forEach(([x, z]) => { if (Math.abs(x) > 600) return; const o = new THREE.Mesh(rg, rm); o.position.copy(V(x, gH(x, z) + .16, z)); o.receiveShadow = true; root.add(o); }); }

  // ── дома: стены с атласом окон, первый этаж — витрины, карниз, крыша, балконы; контуры «тушью»
  const STY = (b: Bld): Sty => b.name === 'ЦУМ' ? 'glass' : b.lv >= 6 ? 'panel' : b.kind === 'school' || b.kind === 'university' || b.kind === 'public' ? 'pub' : b.lv <= 2 ? 'low' : 'stal';
  const PAL: Record<Sty, string[]> = { stal: ['#e8c89a', '#f0d4a8', '#dcbc98', '#e8b8a0', '#d8c8a8', '#f0dcb4'], panel: ['#c8c8c0', '#d4d0c4', '#bcc0c8', '#d8d0bc'], low: ['#d8ccb4', '#b8b4ac', '#d0c0a4'], pub: ['#e8e0c8', '#f0e4c4'], glass: ['#ffffff'] };
  const FH: Record<Sty, number> = { stal: 3.3, panel: 2.85, low: 3.2, pub: 3.6, glass: 4.2 }, BW: Record<Sty, number> = { stal: 3.4, panel: 3.0, low: 3.4, pub: 4.2, glass: 2.4 };
  const gw: Record<Sty, GB> = { stal: new GB(), panel: new GB(), low: new GB(), pub: new GB(), glass: new GB() }; const g1 = new GB(), trim = new GB(), roof = new GB(), signs = new GB(); const ink: number[] = [];
  const balc: THREE.Matrix4[] = [], balcC: THREE.Color[] = [];
  D.buildings.forEach((b, bi) => { const sty = STY(b); const hs = hash(+b.id % 9973 + bi); const c = col(PAL[sty][Math.floor(hs * PAL[sty].length)]);
    const ys = b.p.map(q => gH(q[0], q[1])); const base = Math.min(...ys) - .6, top = Math.max(...ys) + Math.max(3, b.h); const g0 = sty === 'glass' ? 0 : sty === 'low' ? 0 : 4.2; const fh = FH[sty];
    const nP = b.p.length; const nearA = (x: number, z: number) => onArb(x, z, 16) || roadD(x, z) < 12;
    for (let j = 0; j < nP; j++) { const q0 = b.p[j], q1 = b.p[(j + 1) % nP]; const L = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]); if (L < .3) continue; const ex = (q1[0] - q0[0]) / L, ez = (q1[1] - q0[1]) / L, nx = ez, nz = -ex;
      const nb = Math.max(1, Math.round(L / BW[sty])); const k0 = Math.floor(hash(bi * 13 + j) * 8), r0 = Math.floor(hash(bi * 7 + j * 3) * 8); const mx = (q0[0] + q1[0]) / 2 + nx * 3, mz = (q0[1] + q1[1]) / 2 + nz * 3;
      const W = (u: number, y: number, d = 0) => V(q0[0] + ex * u + nx * d, y, q0[1] + ez * u + nz * d);
      const yb = base + g0; const shop = g0 > 0 && L > 5 && nearA(mx, mz);
      // этажи
      gw[sty].quad(W(0, yb), W(L, yb), W(L, top), W(0, top), [k0 / 8, r0 / 8, (k0 + nb) / 8, r0 / 8, (k0 + nb) / 8, (r0 + (top - yb) / fh) / 8, k0 / 8, (r0 + (top - yb) / fh) / 8], c);
      if (g0 > 0) { const vb = shop ? .5 : 0; g1.quad(W(0, base), W(L, base), W(L, yb), W(0, yb), [k0 / 8, vb, (k0 + nb) / 8, vb, (k0 + nb) / 8, vb + .5, k0 / 8, vb + .5], c.clone().lerp(col('#ffffff'), .3)); }
      // карниз и пояс над первым этажом: выступ, нижняя грань даёт тень
      const tc = c.clone().lerp(col('#ffffff'), .45); const ledge = (y0: number, y1: number, d: number) => { trim.quad(W(-d, y0, d), W(L + d, y0, d), W(L + d, y1, d), W(-d, y1, d), [0, 0, 1, 0, 1, 1, 0, 1], tc);
        trim.quad(W(-d, y0, d), W(0, y0, 0), W(L, y0, 0), W(L + d, y0, d), [0, 0, 1, 0, 1, 1, 0, 1], tc.clone().multiplyScalar(.7)); trim.quad(W(-d, y1, d), W(L + d, y1, d), W(L, y1, 0), W(0, y1, 0), [0, 0, 1, 0, 1, 1, 0, 1], tc); };
      if (sty === 'stal' || sty === 'pub') { ledge(top - .7, top, .45); if (g0) ledge(yb - .1, yb + .25, .18); }
      if (sty === 'panel' || sty === 'low') ledge(top - .1, top + .5, .06);
      if (sty === 'glass') { ledge(top - .4, top + .8, .3); for (let k = 0; k <= nb; k++) { const u = k * L / nb; trim.quad(W(u - .12, yb, .35), W(u + .12, yb, .35), W(u + .12, top, .35), W(u - .12, top, .35), [0, 0, 1, 0, 1, 1, 0, 1], col('#c8ccd4'));
        trim.quad(W(u - .12, yb, 0), W(u - .12, yb, .35), W(u - .12, top, .35), W(u - .12, top, 0), [0, 0, 1, 0, 1, 1, 0, 1], col('#8a909c')); trim.quad(W(u + .12, yb, .35), W(u + .12, yb, 0), W(u + .12, top, 0), W(u + .12, top, .35), [0, 0, 1, 0, 1, 1, 0, 1], col('#8a909c')); } }
      // балконы (панельные и сталинки), только у Арбата и ближе
      if ((sty === 'panel' || sty === 'stal') && Math.hypot(mx, mz) < 380) { const rows = Math.floor((top - yb) / fh); for (let k = 0; k < nb; k++) { if (sty === 'panel' ? (k + j) % 2 : (k % 3 !== 1 || nb < 4)) continue;
        for (let r = 1; r < rows - (sty === 'stal' ? 1 : 0); r++) { if (sty === 'stal' && r % 2 === 0) continue; const u = (k + .5) * L / nb; const y = yb + r * fh - .05; const p = W(u, y + .55, .55);
          const m = new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(ez, ex)), new THREE.Vector3(L / nb * .82, 1.1, 1.1)); balc.push(m);
          balcC.push(hash(bi + k * 3 + r) > .6 ? col('#5a6270') : c.clone().lerp(col('#ffffff'), .25)); } } }
      // вывески над витринами
      if (shop && onArb(mx, mz, 14)) for (let k = 0; k < nb; k += 3) { if (hash(bi * 3 + j * 5 + k) < .35) continue; const u0 = k * L / nb + .3, u1 = Math.min(L - .3, u0 + 3.6); if (u1 - u0 < 2) continue; const si = Math.floor(hash(bi + j * 7 + k * 13) * SIGN_T.length);
        const cu = (si % 2) * .5, cv0 = 1 - Math.floor(si / 2) / 8, cv1 = cv0 - 1 / 8; signs.quad(W(u0, yb - .95, .12), W(u1, yb - .95, .12), W(u1, yb - .1, .12), W(u0, yb - .1, .12), [cu, cv1, cu + .5, cv1, cu + .5, cv0, cu, cv0], col('#ffffff')); }
      // контуры: угол, низ крыши
      const A = W(0, base + .6), B = W(0, top), C2 = W(L, top); ink.push(A.x, A.y, A.z, B.x, B.y, B.z, B.x, B.y, B.z, C2.x, C2.y, C2.z); if (g0) { const E = W(0, yb), F = W(L, yb); ink.push(E.x, E.y, E.z, F.x, F.y, F.z); } }
    // крыша: плоская, тёмная, с парапетом (стены парапета — карниз выше)
    try { polyFlat(roof, b.p, 0, col('#3a3e48')); const k0 = roof.p.length / 3 - b.p.length; for (let i = k0; i < roof.p.length / 3; i++) roof.p[i * 3 + 1] = top + (sty === 'panel' || sty === 'low' ? .5 : 0) - .02; } catch { /* битый контур */ } });
  const fac: Record<Sty, ReturnType<typeof facadeAtlas>> = { stal: facadeAtlas('stal', 1), panel: facadeAtlas('panel', 2), low: facadeAtlas('low', 3), pub: facadeAtlas('pub', 4), glass: facadeAtlas('glass', 5) };
  (Object.keys(gw) as Sty[]).forEach(s => { const m = new THREE.Mesh(gw[s].geo(), new THREE.MeshLambertMaterial({ vertexColors: true, map: fac[s].map, emissiveMap: fac[s].em, emissive: col('#ffb070'), emissiveIntensity: 1.4 })); m.castShadow = m.receiveShadow = true; root.add(m); });
  [[g1, groundAtlas()], [trim, null], [roof, null]].forEach(([gb, t]) => { const m = new THREE.Mesh((gb as GB).geo(), new THREE.MeshLambertMaterial({ vertexColors: true, map: t as THREE.Texture | null })); m.castShadow = m.receiveShadow = true; root.add(m); });
  { const m = new THREE.Mesh(signs.geo(), new THREE.MeshLambertMaterial({ map: signAtlas(), vertexColors: true })); m.receiveShadow = true; root.add(m); }
  { const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), balc.length); balc.forEach((m, i) => { bm.setMatrixAt(i, m); bm.setColorAt(i, balcC[i]); }); bm.castShadow = bm.receiveShadow = true; root.add(bm); }
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ink, 3)); root.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#0a0d16', transparent: true, opacity: .45 }))); }
  // «ЦУМ» на крыше: рама и буквы над южным фасадом
  D.buildings.forEach(b => { if (b.name !== 'ЦУМ') return; const sj = b.p.map((q, j) => { const r = b.p[(j + 1) % b.p.length]; return (r[0] - q[0]) / (Math.hypot(r[0] - q[0], r[1] - q[1]) || 1) > .7 ? j : -1; }).filter(j => j >= 0);
    const q = b.p[sj[0]], r = b.p[(sj[sj.length - 1] + 1) % b.p.length]; const mx = (q[0] + r[0]) / 2, mz = (q[1] + r[1]) / 2; const top = Math.max(...b.p.map(p => gH(p[0], p[1]))) + b.h;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(30, 7.5), new THREE.MeshLambertMaterial({ map: textTex('ЦУМ', '#a02420', '#e8d8c8'), transparent: true, alphaTest: .3, side: THREE.DoubleSide }));
    pl.position.copy(V(mx, top + 4.6, mz + 1)); pl.rotation.y = Math.atan2(r[1] - q[1], r[0] - q[0]); pl.castShadow = true; root.add(pl);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(30, .25, .25), new THREE.MeshLambertMaterial({ color: '#3a404c' })); fr.position.copy(V(mx, top + 1.0, mz + 1.2)); fr.rotation.y = pl.rotation.y; root.add(fr); });

  // ── деревья: данные OSM + два ряда на Арбате + аллеи вдоль улиц
  const TP: number[][] = []; const near = (x: number, z: number) => TP.some(t => Math.abs(t[0] - x) < 3 && Math.abs(t[1] - z) < 3);
  along(ARB, 8.5, 2).forEach(([x, z, ex, ez], j) => [-1, 1].forEach(sd => { const X = x + ez * sd * 5.3, Z = z - ex * sd * 5.3; if (roadD(X, Z) < 3 || hash(j * 7 + sd) < .06) return; TP.push([X, Z, .85 + hash(j + sd * 3) * .3]); }));
  D.trees.forEach(t => { if (!onArb(t[0], t[1], 8.5) && !near(t[0], t[1]) && Math.hypot(t[0], t[1]) < 900) TP.push([t[0], t[1], .8 + hash(t[0]) * .4]); });
  D.roads.filter(r => r.kind === 'secondary' || r.kind === 'tertiary').forEach((r, ri) => along(r.p, 7.5, hash(ri) * 5).forEach(([x, z, ex, ez], j) => [-1, 1].forEach(sd => {
    const o = sd * (r.w / 2 + 2.3); const X = x + ez * o, Z = z - ex * o; if (Math.hypot(X, Z) > 700 || roadD(X, Z) < 1 || onArb(X, Z, 9) || near(X, Z) || hash(ri * 17 + j * 3 + sd) < .12) return; TP.push([X, Z, .8 + hash(j * 3 + ri) * .3]); })));
  { const VAR = [11, 23, 37, 51].map(treeVariant); const lp: number[] = [], lcol: number[] = []; const per: THREE.Matrix4[][] = VAR.map(() => []);
    TP.forEach((t, i) => { const v = Math.floor(hash(i * 3.7) * VAR.length); const s = t[2]; const m = new THREE.Matrix4().compose(V(t[0], gH(t[0], t[1]), t[1]), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), hash(i) * 6.28), new THREE.Vector3(s, s * (.9 + hash(i * 5) * .25), s));
      per[v].push(m); const L = VAR[v].leaves, C = VAR[v].lc; const p = new THREE.Vector3(); for (let k = 0; k < L.length; k += 3) { p.set(L[k], L[k + 1], L[k + 2]).applyMatrix4(m); lp.push(p.x, p.y, p.z); lcol.push(C[k], C[k + 1], C[k + 2]); } });
    const tm = new THREE.MeshLambertMaterial({ vertexColors: true }); VAR.forEach((v, k) => { const im = new THREE.InstancedMesh(v.trunk, tm, per[k].length); per[k].forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = im.receiveShadow = true; root.add(im); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(lcol, 3));
    root.add(new THREE.Points(g, new THREE.PointsMaterial({ size: .24, vertexColors: true, map: leafTex(), alphaTest: .5, transparent: false, sizeAttenuation: true }))); }

  // ── фонари, скамейки, киоски на Арбате; машины у бордюров
  { const L = lampGeo(); const ms: THREE.Matrix4[] = []; along(ARB, 16, 8).forEach(([x, z, ex, ez], j) => { const sd = j % 2 ? -1 : 1; const X = x + ez * sd * 2.9, Z = z - ex * sd * 2.9; if (roadD(X, Z) < 2) return;
      ms.push(new THREE.Matrix4().compose(V(X, gH(X, Z) + .1, Z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(ez, ex)), new THREE.Vector3(1, 1, 1))); });
    const a = new THREE.InstancedMesh(L.pole, new THREE.MeshLambertMaterial({ color: '#2a2f3a' }), ms.length), b = new THREE.InstancedMesh(L.globes, new THREE.MeshPhongMaterial({ color: '#4a5266', specular: '#a8b8d8', shininess: 70 }), ms.length);
    ms.forEach((m, i) => { a.setMatrixAt(i, m); b.setMatrixAt(i, m); }); a.castShadow = b.castShadow = true; root.add(a, b); }
  { const ms: THREE.Matrix4[] = []; along(ARB, 17, 12.5).forEach(([x, z, ex, ez]) => [-1, 1].forEach(sd => { const X = x + ez * sd * 3.7, Z = z - ex * sd * 3.7; if (roadD(X, Z) < 3) return;
      ms.push(new THREE.Matrix4().compose(V(X, gH(X, Z) + .12, Z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(ez, ex) + (sd > 0 ? 0 : Math.PI)), new THREE.Vector3(1, 1, 1))); }));
    const im = new THREE.InstancedMesh(benchGeo(), new THREE.MeshLambertMaterial({ vertexColors: true }), ms.length); ms.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = im.receiveShadow = true; root.add(im); }
  { const kg = mergeGeometries([boxC(2.6, 2.5, 1.8, 0, 1.25, 0, '#ffffff'), boxC(3.1, .2, 2.5, 0, 2.6, .2, '#22262e')])!; const ms: THREE.Matrix4[] = [], cs: THREE.Color[] = [];
    along(ARB, 46, 20).forEach(([x, z, ex, ez], j) => { const hs = hash(j * 13.1); if (hs > .6) return; const sd = hs < .3 ? -1 : 1; const X = x + ez * sd * 7.3, Z = z - ex * sd * 7.3; if (roadD(X, Z) < 4) return;
      ms.push(new THREE.Matrix4().compose(V(X, gH(X, Z) + .1, Z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(ez, ex) + (sd > 0 ? Math.PI : 0)), new THREE.Vector3(1, 1, 1))); cs.push(col(['#2e5a44', '#6a3434', '#2e4064', '#6a5a30'][j % 4])); });
    const im = new THREE.InstancedMesh(kg, new THREE.MeshLambertMaterial({ vertexColors: true }), ms.length); ms.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, cs[i]); }); im.castShadow = im.receiveShadow = true; root.add(im); }
  { const ms: THREE.Matrix4[] = [], cs: THREE.Color[] = []; const CC = ['#c8ccd4', '#2a2e36', '#8a1c1c', '#e8e8e4', '#3a4a6a', '#6a6e78', '#1a1c20', '#5a4a3a'];
    D.roads.filter(r => r.kind === 'secondary' || r.kind === 'tertiary').forEach((r, ri) => along(r.p, 6.2, ri * 1.7).forEach(([x, z, ex, ez], j) => { const hs = hash(ri * 37 + j * 1.3); if (hs > .3) return;
      const o = r.w / 2 - 1.2; const X = x + ez * o, Z = z - ex * o; if (Math.hypot(X, Z) > 600 || D.crossings.some(c2 => c2.p.some(q => Math.hypot(q[0] - X, q[1] - Z) < 7))) return;
      ms.push(new THREE.Matrix4().compose(V(X, gH(X, Z) + .1, Z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(ez, ex) + (hs < .15 ? Math.PI : 0) + (hash(j) - .5) * .08), new THREE.Vector3(1, 1, 1)));
      cs.push(col(CC[Math.floor(hash(hs * 99) * CC.length)])); }));
    const im = new THREE.InstancedMesh(carGeo(), new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: '#555a66' }), ms.length); ms.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, cs[i]); }); im.castShadow = im.receiveShadow = true; root.add(im); }

  // ── дальний город: кварталы-коробки до 3.5 км (за туманом — силуэты)
  { const ms: THREE.Matrix4[] = [], cs: THREE.Color[] = []; const at = facadeAtlas('stal', 9); for (let i = -60; i <= 60; i++) for (let j = -60; j <= 60; j++) { const x = i * 58 + (hash(i + j) - .5) * 14, z = j * 58 + (hash(j - i) - .5) * 14; const r = Math.hypot(x, z);
    if (r < 470 || r > 3500) continue; const hs = hash(i * 131.7 + j * 17.3); if (hs > .55) continue; const lv = hs < .05 ? 9 + Math.floor(hash(i + j * 3) * 6) : 2 + Math.floor(hash(i * 3 + j) * 4); const h = lv * 3.2, w = 14 + hash(i * j + 1) * 22, dp = 10 + hash(i - j * 7) * 8;
    ms.push(new THREE.Matrix4().compose(V(x, gH(x, z) + h / 2 - .5, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), .095), new THREE.Vector3(w, h, dp))); cs.push(col(['#e8c89a', '#d4d0c4', '#dcbc98', '#c8c8c0'][Math.floor(hash(i + 7 * j) * 4)])); }
    const g = new THREE.BoxGeometry(1, 1, 1); const im = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ map: at.map }), ms.length); ms.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, cs[i]); }); root.add(im); }

  // ── небо: градиент, звёзды, луна
  { const sky = new THREE.Mesh(new THREE.SphereGeometry(50000, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { a: { value: col('#030612') }, b: { value: col('#1a2546') }, c: { value: col('#2a3458') } },
      vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'uniform vec3 a,b,c; varying vec3 vp; void main(){ float h = clamp(vp.y,0.,1.); vec3 col = mix(c, b, smoothstep(0.,.12,h)); col = mix(col, a, smoothstep(.12,.7,h)); gl_FragColor = vec4(col,1.); }' }));
    sky.renderOrder = -10; root.add(sky);
    const sp: number[] = []; for (let i = 0; i < 2500; i++) { const u = hash(i * 1.1), v = hash(i * 2.3) * .9 + .06; const a = u * Math.PI * 2, e = Math.asin(v); sp.push(Math.cos(a) * Math.cos(e) * 40000, Math.sin(e) * 40000, Math.sin(a) * Math.cos(e) * 40000); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); root.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, color: '#c8d4ff', map: dotTex(), transparent: true, opacity: .8, fog: false, depthWrite: false })));
    const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex(), fog: false, depthWrite: false })); moon.position.copy(MOON.clone().multiplyScalar(38000)); moon.scale.setScalar(2600); root.add(moon); }
  return { root, ARB };
};
