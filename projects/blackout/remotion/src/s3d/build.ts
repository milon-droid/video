// 3D-город по карте OSM (данные из s2/world/*.json) + рельеф гор по DEM Copernicus. Координаты карты: x — восток, z — север (м);
// в three: (x, y, -z). Улицы, дома, деревья, фонари, машины — всё строится один раз на сцену.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { hash } from '../s2/kit';
import ARBAT from '../s2/world/arbat.json';
import ABAYJ from '../s2/world/abay.json';
import KBTUJ from '../s2/world/kbtu.json';
import HOTELJ from '../s2/world/hotel.json';
import ZENKOVJ from '../s2/world/zenkov.json';
const SRC: Record<string, unknown> = { abay: ABAYJ, arbat: ARBAT, kbtu: KBTUJ, hotel: HOTELJ, zenkov: ZENKOVJ };
import { prepAbay, medianTrees, street, ABAY } from './street';
import { landmarks } from './landmarks';
import { XZ, Bld, Data, Dem, gH, MOON, FOG, BAKE, col, segLen, segD, polyD, along, GB, V, ribbon, polyFlat, boxC, mkTerrain, ll } from './geo';
import { facadeAtlas, groundAtlas, signAtlas, tileTex, rosetteTex, dotTex, leafTex, textTex, moonTex, Sty, SIGN_T } from './tex';

// ───────── дерево: ветвящийся каркас (конусы) + листва точками с запечённым лунным светом
const treeVariant = (seed: number) => { const parts: THREE.BufferGeometry[] = []; const leaves: number[] = []; const lc: number[] = [];
  const LEAF = ['#c8902a', '#b07420', '#d8a840', '#8a5418', '#a88a30'].map(col);
  const up = new THREE.Vector3(0, 1, 0);
  const br = (s: THREE.Vector3, d: THREE.Vector3, len: number, r: number, depth: number, k: number) => { const e = s.clone().addScaledVector(d, len);
    const g = new THREE.CylinderGeometry(r * .68, r, len, depth > 2 ? 6 : 4, depth === 4 ? 8 : 1, true); g.translate(0, len / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d)); g.translate(s.x, s.y, s.z);
    const cs: number[] = []; const pos = g.getAttribute('position'); for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); const w = depth === 4 ? .8 * Math.max(0, Math.min(1, (1.4 - y) / .15)) : 0; const c = col('#3a2c26').lerp(col('#d8d4cc'), w); cs.push(c.r, c.g, c.b); }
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
const benchGeo = () => mergeGeometries([...[-.8, .8].flatMap(u => [boxC(.08, .45, .5, u, .22, 0, '#1a1d24'), boxC(.08, .5, .08, u, .7, .24, '#1a1d24')]),
  ...[0, 1, 2, 3].map(k => boxC(2, .05, .1, 0, .46, -.2 + k * .12, k % 2 ? '#6a5240' : '#5a4434')), ...[0, 1, 2].map(k => boxC(2, .1, .04, 0, .6 + k * .14, .26, k % 2 ? '#6a5240' : '#5a4434'))])!;
// машина: кузов — выдавленный боковой профиль со скруглением (капот, багажник, арки колёс), стеклянная «теплица», крыша, колёса с дисками, фары
const paint = (g: THREE.BufferGeometry, c: string) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const cl = col(c); const cs: number[] = []; for (let i = 0; i < g.getAttribute('position').count; i++) cs.push(cl.r, cl.g, cl.b); g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); return g; };
const ext = (pts: (s: THREE.Shape) => void, depth: number, bev: number, c: string) => { const s = new THREE.Shape(); pts(s); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -depth / 2); return paint(g, c); };
const carGeo = () => { const P: THREE.BufferGeometry[] = [];
  P.push(ext(s => { s.moveTo(-2.12, .3); s.lineTo(-2.18, .62); s.quadraticCurveTo(-2.2, .92, -1.92, .95); s.lineTo(1.25, .93); s.quadraticCurveTo(2.12, .9, 2.18, .7); s.lineTo(2.2, .42); s.quadraticCurveTo(2.18, .3, 2.0, .3);
    s.lineTo(1.78, .3); s.absarc(1.35, .3, .43, 0, Math.PI, false); s.lineTo(-.92, .3); s.absarc(-1.35, .3, .43, 0, Math.PI, false); s.lineTo(-2.12, .3); }, 1.56, .1, '#ffffff'));
  P.push(ext(s => { s.moveTo(-1.62, .9); s.lineTo(-1.12, 1.36); s.lineTo(.22, 1.4); s.quadraticCurveTo(.5, 1.38, 1.18, .91); s.lineTo(-1.62, .9); }, 1.34, .07, '#26304a'));
  P.push(ext(s => { s.moveTo(-1.1, 1.36); s.lineTo(.24, 1.4); s.lineTo(.2, 1.45); s.lineTo(-1.04, 1.42); s.lineTo(-1.1, 1.36); }, 1.36, .05, '#ffffff'));
  P.push(paint(new THREE.BoxGeometry(.09, .44, 1.5).translate(-.38, 1.15, 0), '#ffffff')); // средняя стойка
  [-1.35, 1.35].forEach(x => [-.8, .8].forEach(z => { P.push(paint(new THREE.CylinderGeometry(.33, .33, .24, 18).rotateX(Math.PI / 2).translate(x, .33, z), '#0a0a0c'));
    P.push(paint(new THREE.CylinderGeometry(.2, .2, .03, 14).rotateX(Math.PI / 2).translate(x, .33, z + Math.sign(z) * .125), '#6a707c')); }));
  [-.58, .58].forEach(z => { P.push(paint(new THREE.BoxGeometry(.06, .13, .36).translate(2.22, .7, z), '#d8dce4')); P.push(paint(new THREE.BoxGeometry(.06, .12, .34).translate(-2.22, .76, z), '#6a1414')); });
  P.push(paint(new THREE.BoxGeometry(.12, .16, 1.7).translate(2.24, .4, 0), '#1a1c22')); P.push(paint(new THREE.BoxGeometry(.12, .16, 1.7).translate(-2.2, .42, 0), '#1a1c22'));
  // скругление: в плане концы кузова сужаются, борта заваливаются внутрь кверху, стёкла — сильнее (иначе сзади «коробка»)
  const g = mergeGeometries(P)!; const ps = g.getAttribute('position');
  for (let i = 0; i < ps.count; i++) { const x = ps.getX(i), y = ps.getY(i), z = ps.getZ(i); if (Math.abs(z) < .2 || y < .2 && Math.abs(z) > .7) continue;
    const e = Math.max(0, (Math.abs(x) - 1.5) / .75); const plan = 1 - .16 * e * e; const tumble = y < .62 ? 1 : y < .95 ? 1 - .12 * ((y - .62) / .33) ** 2 : .88 - .2 * Math.min(1, (y - .95) / .5);
    ps.setZ(i, z * plan * tumble); }
  return g; };

export const build = (scene: string, dem: Dem) => {
  const D = JSON.parse(JSON.stringify(SRC[scene])) as Data; const root = new THREE.Group(); const ty = mkTerrain(dem); if (scene === 'abay') prepAbay(D);
  // ориентиры с собственными моделями: убрать их контуры из OSM, КБТУ — пометить (колоннада ставится в landmarks)
  { const H = ll(43.24482, 76.95746, D.origin); D.buildings = D.buildings.filter(b => { const cx = b.p.reduce((a, q) => a + q[0], 0) / b.p.length, cz = b.p.reduce((a, q) => a + q[1], 0) / b.p.length;
      return !(/Вознесен/.test(b.name) || (/Қонақ Үйі|Казахстан/.test(b.name) && Math.hypot(cx - H[0], cz - H[1]) < 90) || Math.hypot(cx - H[0], cz - H[1]) < 45); });
    D.buildings.forEach(b => { if (/Британ/.test(b.name)) { b.kind = 'kbtu'; b.lv = 4; b.h = 21; } }); }
  // Арбат — пешеходная Жибек Жолы
  const main = scene === 'arbat' ? D.paths.find(s => s.kind === 'pedestrian' && segLen(s.p) > 300 && s.p.some(q => Math.hypot(q[0], q[1]) < 20))! : null; const ARB: XZ[] = main ? main.p : [];
  const ARBX = !main ? [] : D.paths.filter(s => s.kind === 'pedestrian' && s !== main && s.p.some(q => ARB.some(m => Math.hypot(m[0] - q[0], m[1] - q[1]) < 1)) && Math.abs(s.p[s.p.length - 1][1] - s.p[0][1]) < 8).map(s => s.p);
  const onArb = (x: number, z: number, r: number) => (ARB.length > 0 && polyD([x, z], ARB) < r) || ARBX.some(p => polyD([x, z], p) < r);
  const roadD = (x: number, z: number) => D.roads.filter(r => r.kind !== 'service').reduce((m, r) => Math.min(m, polyD([x, z], r.p) - r.w / 2), 1e9);
  D.buildings.forEach(b => { let A = 0; b.p.forEach((q, j) => { const r = b.p[(j + 1) % b.p.length]; A += q[0] * r[1] - r[0] * q[1]; }); if (A < 0) b.p.reverse(); });

  // ── рельеф: у города — плоскость gH, дальше (2.5–5 км) — DEM; цвет по высоте и крутизне, дымка запечена по расстоянию
  { const { nx, nz, step, x0, z0, h0 } = dem; const g = new THREE.BufferGeometry(); const pos = new Float32Array(nx * nz * 3); const fogC = col(FOG);
    for (let iz = 0; iz < nz; iz++) for (let ix = 0; ix < nx; ix++) { const x = x0 + ix * step, z = z0 + iz * step; const y = ty(x, z) - .05; const k = (iz * nx + ix) * 3; pos[k] = x; pos[k + 1] = y; pos[k + 2] = -z; }
    const idx: number[] = []; for (let iz = 0; iz + 1 < nz; iz++) for (let ix = 0; ix + 1 < nx; ix++) { const i = iz * nx + ix; idx.push(i, i + 1, i + nx, i + 1, i + nx + 1, i + nx); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const nrm = g.getAttribute('normal');
    // порядок индексов даёт нормали вниз? проверим по первой вершине и при необходимости развернём
    if (nrm.getY(0) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } g.setIndex(idx); g.computeVertexNormals(); }
    const cs = new Float32Array(nx * nz * 3); for (let i = 0; i < nx * nz; i++) { const H = pos[i * 3 + 1] + h0, ny = g.getAttribute('normal').getY(i); const x = pos[i * 3], z = -pos[i * 3 + 2]; const r = Math.hypot(x, z);
      let c = col('#2a2e38'); if (r > 1100) { c = H > 3100 && ny > .55 ? col('#dfe6f6') : H > 2700 ? col('#6a7084').lerp(col('#dfe6f6'), ny > .6 ? .6 : .15) : H > 1500 ? col('#1a2420').lerp(col('#3a3e48'), (H - 1500) / 1200) : col('#262a30');
        c.lerp(col('#2a2e38'), 1 - Math.min(1, (r - 1100) / 2000)); }
      if (r > 1100) { const nn = new THREE.Vector3(g.getAttribute('normal').getX(i), ny, g.getAttribute('normal').getZ(i)); const dif = Math.max(0, nn.dot(BAKE)); c.multiplyScalar(.28 + dif * .95); } else c.multiplyScalar(.55);
      c.lerp(fogC, Math.min(.45, (1 - Math.exp(-r / 30000)) * .65)); cs[i * 3] = c.r; cs[i * 3 + 1] = c.g; cs[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(cs, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); m.userData.ground = true; root.add(m); }

  // ── земля: газоны, тротуары, дороги с бордюрами, Арбат с плиткой и розетками
  { const gb = new GB(); D.grass.forEach((s, i) => { if (s.p.length >= 3) polyFlat(gb, s.p, .03, col(s.wood ? '#1a221c' : ['#2a3424', '#3a3222', '#2e3020'][i % 3])); });
    D.paths.forEach(s => { if (s === main || ARBX.includes(s.p)) return; const w = s.side ? 1.6 : s.kind === 'pedestrian' ? 3 : 1.1; ribbon(gb, s.p, -w, w, .05, col('#5a5e68')); });
    D.roads.forEach(r => { ribbon(gb, r.p, -r.w / 2 - .35, r.w / 2 + .35, .07, col('#80848e')); });
    D.roads.filter(ABAY).forEach(r => { ribbon(gb, r.p, -r.w / 2 - 2.25, -r.w / 2, .2, col('#8a8e98')); ribbon(gb, r.p, -r.w / 2 - 2.0, -r.w / 2 - .25, .26, col('#2a3020')); }); // разделитель Абая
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
  const STY = (b: Bld): Sty => b.name === 'ЦУМ' || b.kind === 'palace' || b.kind === 'tower' || b.kind === 'glasshall' ? 'glass' : b.lv >= 6 ? 'panel' : b.kind === 'school' || b.kind === 'university' || b.kind === 'public' || b.kind === 'kbtu' ? 'pub' : b.lv <= 2 ? 'low' : 'stal';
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
  medianTrees(D).forEach(t => TP.push(t));
  // парки (OSM leisure=park): ели и лиственные по сетке внутри контура, мимо дорожек, домов и собора
  const SP: number[][] = []; { const inP = (x: number, z: number, p: XZ[]) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, zi] = p[i], [xj, zj] = p[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
    const CA = ll(43.25879, 76.95312, D.origin); (D.grass as unknown as { p: XZ[]; kind: string }[]).filter(g => g.kind === 'park' || g.kind === 'garden').forEach((g, gi) => { const xs = g.p.map(q => q[0]), zs = g.p.map(q => q[1]);
      for (let x = Math.min(...xs); x < Math.max(...xs); x += 7) for (let z = Math.min(...zs); z < Math.max(...zs); z += 7) { const X = x + (hash(x * 3.1 + z + gi) - .5) * 5, Z = z + (hash(z * 1.7 - x) - .5) * 5;
        if (Math.hypot(X, Z) > 330 || Math.hypot(X - CA[0], Z - CA[1]) < 34 || (X < CA[0] && Math.abs(Z - CA[1]) < 16) || segD([X, Z], [CA[0] - 62, CA[1] - 52], CA) < 13 || hash(X * .37 + Z * .11) < .3 || !inP(X, Z, g.p) || D.paths.some(pt => polyD([X, Z], pt.p) < 2.4) || roadD(X, Z) < 3 || D.buildings.some(b => inP(X, Z, b.p)) || near(X, Z)) continue;
        if (hash(X + Z * 7) < .55) SP.push([X, Z, .8 + hash(X * Z) * .5]); else TP.push([X, Z, .85 + hash(X - Z) * .3]); } }); }
  { const parts = [paint(new THREE.CylinderGeometry(.18, .3, 3, 6).translate(0, 1.5, 0), '#3a2c22')]; for (let k = 0; k < 6; k++) { const r = 3.4 - k * .5, y = 1.6 + k * 2.1; parts.push(paint(new THREE.ConeGeometry(r, 3.6, 9).translate(0, y + 1.8, 0), k % 2 ? '#1c3424' : '#18301f')); }
    const g = mergeGeometries(parts)!; const im = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), Math.max(1, SP.length));
    SP.forEach((t, i) => im.setMatrixAt(i, new THREE.Matrix4().compose(V(t[0], gH(t[0], t[1]), t[1]), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), hash(i) * 6), new THREE.Vector3(t[2], t[2] * (1 + hash(i * 3) * .3), t[2])))); im.count = SP.length; im.castShadow = im.receiveShadow = true; root.add(im); }
  D.trees.forEach(t => { if (!onArb(t[0], t[1], 8.5) && !near(t[0], t[1]) && Math.hypot(t[0], t[1]) < 900) TP.push([t[0], t[1], .8 + hash(t[0]) * .4]); });
  D.roads.filter(r => r.kind === 'secondary' || r.kind === 'tertiary').forEach((r, ri) => along(r.p, 7.5, hash(ri) * 5).forEach(([x, z, ex, ez], j) => [-1, 1].forEach(sd => {
    const o = sd * (r.w / 2 + 2.3); const X = x + ez * o, Z = z - ex * o; if (Math.hypot(X, Z) > 700 || roadD(X, Z) < 1 || onArb(X, Z, 9) || near(X, Z) || hash(ri * 17 + j * 3 + sd) < .12) return; TP.push([X, Z, .8 + hash(j * 3 + ri) * .3]); })));
  if (scene === 'abay') for (let i = TP.length - 1; i >= 0; i--) { const [x, z] = TP[i]; if ((x > -260 && x < -12 && z > -62 && z < -12) || (x > -150 && x < -15 && z > -62 && z < 22)) TP.splice(i, 1); } // площадь у Дворца Балуан Шолак открыта (фото)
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
      if (scene === 'arbat' && Math.hypot(X - 167, Z + 225) < 45) return; // с.2: у перекрёстка Назарбаева × Гоголя — место сцены с бабушкой и самосвалом, машины там 2D
      ms.push(new THREE.Matrix4().compose(V(X, gH(X, Z) + .1, Z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(ez, ex) + (hs < .15 ? Math.PI : 0) + (hash(j) - .5) * .08), new THREE.Vector3(1, 1, 1)));
      cs.push(col(CC[Math.floor(hash(hs * 99) * CC.length)])); }));
    const im = new THREE.InstancedMesh(carGeo(), new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: '#555a66' }), ms.length); ms.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, cs[i]); }); im.castShadow = im.receiveShadow = true; root.add(im); }

  street(root, D, scene); const zones = landmarks(root, D, ty);
  // ── дальний город: кварталы-коробки до 3.5 км (за туманом — силуэты)
  { const ms: THREE.Matrix4[] = [], cs: THREE.Color[] = []; const at = facadeAtlas('stal', 9); for (let i = -60; i <= 60; i++) for (let j = -60; j <= 60; j++) { const x = i * 58 + (hash(i + j) - .5) * 14, z = j * 58 + (hash(j - i) - .5) * 14; const r = Math.hypot(x, z);
    if (r < 470 || r > 3500 || zones.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2])) continue; const hs = hash(i * 131.7 + j * 17.3); if (hs > .55) continue; const lv = hs < .05 ? 9 + Math.floor(hash(i + j * 3) * 6) : 2 + Math.floor(hash(i * 3 + j) * 4); const h = lv * 3.2, w = 14 + hash(i * j + 1) * 22, dp = 10 + hash(i - j * 7) * 8;
    ms.push(new THREE.Matrix4().compose(V(x, ty(x, z) + h / 2 - .5, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), .095), new THREE.Vector3(w, h, dp))); cs.push(col(['#e8c89a', '#d4d0c4', '#dcbc98', '#c8c8c0'][Math.floor(hash(i + 7 * j) * 4)])); }
    const g = new THREE.BoxGeometry(1, 1, 1); at.map.repeat.set(.75, .6); const side = new THREE.MeshLambertMaterial({ map: at.map }), top = new THREE.MeshLambertMaterial({ color: '#3a3e48' }); const im = new THREE.InstancedMesh(g, [side, side, top, top, side, side], ms.length); ms.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, cs[i]); }); root.add(im);
    // кроны деревьев между кварталами: тёмные «облака» (дальний город в Алматы — сплошная зелень)
    const tm: THREE.Matrix4[] = []; for (let i = -70; i <= 70; i++) for (let j = -70; j <= 70; j++) { const x = i * 48 + (hash(i * 3 + j) - .5) * 40, z = j * 48 + (hash(j * 5 - i) - .5) * 40; const r = Math.hypot(x, z);
      if (r < 450 || r > 3400 || hash(i * 7.7 + j * 1.3) < .35 || zones.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2])) continue; const s = 6 + hash(i + j * 9) * 5;
      tm.push(new THREE.Matrix4().compose(V(x, ty(x, z) + s * .9, z), new THREE.Quaternion(), new THREE.Vector3(s, s * (.8 + hash(i * j) * .5), s))); }
    const tg = new THREE.IcosahedronGeometry(1, 1); const ti = new THREE.InstancedMesh(tg, new THREE.MeshLambertMaterial({ color: '#2a2a22', flatShading: true }), tm.length); tm.forEach((m, i) => ti.setMatrixAt(i, m)); root.add(ti); }

  // ── небо: градиент, звёзды, луна
  { const sky = new THREE.Mesh(new THREE.SphereGeometry(50000, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { a: { value: col('#030612') }, b: { value: col('#1a2546') }, c: { value: col('#2a3458') } },
      vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'uniform vec3 a,b,c; varying vec3 vp; void main(){ float h = clamp(vp.y,0.,1.); vec3 col = mix(c, b, smoothstep(0.,.12,h)); col = mix(col, a, smoothstep(.12,.7,h)); gl_FragColor = vec4(col,1.); }' }));
    sky.renderOrder = -10; sky.userData.sky = true; root.add(sky);
    const sp: number[] = []; for (let i = 0; i < 2500; i++) { const u = hash(i * 1.1), v = hash(i * 2.3) * .9 + .06; const a = u * Math.PI * 2, e = Math.asin(v); sp.push(Math.cos(a) * Math.cos(e) * 40000, Math.sin(e) * 40000, Math.sin(a) * Math.cos(e) * 40000); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); root.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, color: '#c8d4ff', map: dotTex(), transparent: true, opacity: .8, fog: false, depthWrite: false })));
    const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex(), fog: false, depthWrite: false })); moon.position.copy(MOON.clone().multiplyScalar(38000)); moon.scale.setScalar(2600); root.add(moon); }
  root.children.slice(-2).forEach(o => { o.userData.sky = true; }); // звёзды и луна
  // для 2,5Д-слоёв: «земля» — меши, все вершины которых лежат у поверхности города (асфальт, газоны, зебры, разметка)
  root.updateMatrixWorld(true); const v = new THREE.Vector3();
  root.traverse(o => { const m = o as THREE.Mesh; if (!m.isMesh || (m as any).isInstancedMesh || o.userData.sky || o.userData.ground) return; const p = m.geometry.getAttribute('position'); if (!p) return;
    const st = Math.max(1, Math.floor(p.count / 4000)); let n = 0, k = 0; for (let i = 0; i < p.count; i += st) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); n++; if (Math.abs(v.y - ty(v.x, -v.z)) < .5) k++; }
    if (k > n * .9) o.userData.ground = true; }); // бордюры и редкие столбики в слитом меше «земли» — допускаем
  return { root, ARB };
};
