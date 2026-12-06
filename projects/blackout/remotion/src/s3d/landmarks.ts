// Достопримечательности Алматы в 3D: гостиница «Казахстан» с золотой короной, телебашня на Кок-Тобе, Цирк, Дворец спорта
// Балуана Шолака (фриз с надписью, рёбра, стилобат), ЦУМ (аттик, козырёк). Стоят по настоящим координатам (lat/lon → метры сцены).
import * as THREE from 'three';
import { Data, Bld, V, ll, col, gH, FOG } from './geo';
import { facadeAtlas, plateTex, concreteTex, textTex } from './tex';

const lambert = (c: string, o: Partial<THREE.MeshLambertMaterialParameters> = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const box = (G: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material, shadow = true) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = shadow; b.receiveShadow = true; G.add(b); return b; };
// стекло с атласом: uv в метрах (пролёт × этаж)
const glassMat = (seed: number, bw: number, fh: number, w: number, h: number) => { const a = facadeAtlas('glass', seed); a.map.repeat.set(w / bw / 8, h / fh / 8); a.em.repeat.copy(a.map.repeat);
  return new THREE.MeshLambertMaterial({ map: a.map, emissiveMap: a.em, emissive: col('#ffb070'), emissiveIntensity: 1.2 }); };

// гостиница «Казахстан»: 26 этажей (~102 м), узкая пластина север–юг, частые белые рёбра на длинных фасадах, глухие торцы, корона из золотых арок
const hotel = (root: THREE.Group, x: number, z: number, y0: number) => { const G = new THREE.Group(); G.position.copy(V(x, y0, z)); const H = 100, L = 50, W = 17;
  const white = lambert('#f0ece4', { emissive: '#2a2c34' }), conc = new THREE.MeshLambertMaterial({ map: concreteTex(), color: '#dcd8ce' });
  box(G, W + 22, 8, L + 26, 0, 4, 0, glassMat(31, 4, 4, W + 22, 8)); box(G, W + 23, .8, L + 27, 0, 8.4, 0, white); // подиум
  { const gm = glassMat(32, 1.6, 3.6, L, H); gm.color = col('#9ab0d0'); box(G, W - .6, H, L - .6, 0, 8 + H / 2, 0, gm); }
  [-1, 1].forEach(s => { box(G, W, H + 2, 1.2, 0, 8 + H / 2 + 1, s * (L / 2 - .2), conc); // глухие торцы
    for (let u = -L / 2 + 1.5; u <= L / 2 - 1.4; u += 1.6) box(G, .9, H, .38, s * (W / 2), 8 + H / 2, u, white, false); }); // рёбра — по длинным фасадам (запад/восток)
  box(G, W + 1, 1.6, L + 1, 0, 8 + H + .8, 0, white); // венчающий карниз
  // корона: золотые арки поперёк и вдоль крыши, кольцо, шпиль
  const gold = new THREE.MeshPhongMaterial({ color: '#d0a438', specular: '#ffe2a0', shininess: 90, emissive: '#4a3210' }); const top = 8 + H + 1.6;
  for (let k = -3; k <= 3; k++) { const a = new THREE.Mesh(new THREE.TorusGeometry(W / 2 - 1, .35, 8, 24, Math.PI), gold); a.position.set(0, top, k * 5.6); a.scale.y = 1.9 - Math.abs(k) * .2; a.castShadow = true; G.add(a); }
  [-1, 1].forEach(s => { const a = new THREE.Mesh(new THREE.TorusGeometry(L / 2 - 4, .7, 8, 40, Math.PI), gold); a.rotation.y = Math.PI / 2; a.position.set(s * 3.5, top, 0); a.scale.y = .8; a.castShadow = true; G.add(a);
    for (let k = -4; k <= 4; k++) { const u = k * (L / 2 - 6) / 4.5; const hh = Math.sqrt(Math.max(0, 1 - (u / (L / 2 - 4)) ** 2)) * (L / 2 - 4) * .8; const t = new THREE.Mesh(new THREE.ConeGeometry(.9, 4, 6), gold); t.position.set(s * 3.5, top + hh + 1.6, u); G.add(t); } }); // зубцы короны
  const ring = new THREE.Mesh(new THREE.TorusGeometry(4, .3, 8, 32), gold); ring.rotation.x = Math.PI / 2; ring.position.y = top + 18; G.add(ring); box(G, .5, 10, .5, 0, top + 23, 0, gold);
  // огни ограждения (на батареях) — красные точки
  [[0, top + 28.5, 0], [W / 2, 8 + H + 1.8, L / 2], [-W / 2, 8 + H + 1.8, -L / 2]].forEach(([a, b, c]) => { const l = new THREE.Mesh(new THREE.SphereGeometry(.45, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff3020' })); l.position.set(a, b, c); G.add(l); });
  root.add(G); };

// телебашня Кок-Тобе: трёхгранная решётка, сужается к 300 м, выше — мачта до 372 м, площадки, красно-белая макушка, огни
const tower = (root: THREE.Group, x: number, z: number, y0: number) => { const G = new THREE.Group(); G.position.copy(V(x, y0, z)); const H0 = 300, R0 = 30, R1 = 3.2;
  const st = lambert('#c8ccd4'); const R = (h: number) => R0 + (R1 - R0) * Math.pow(h / H0, .75); const leg = (a: number, h: number) => new THREE.Vector3(Math.cos(a) * R(h), h, Math.sin(a) * R(h));
  const lines: number[] = []; const P = (v: THREE.Vector3) => lines.push(v.x, v.y, v.z);
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, b = a + Math.PI * 2 / 3; for (let h = 0; h < H0; h += 15) { const h1 = h + 15; const A = leg(a, h), B = leg(b, h), A1 = leg(a, h1), B1 = leg(b, h1);
    // ноги — цилиндры
    const c = new THREE.Mesh(new THREE.CylinderGeometry(.9 * (1 - h1 / 400), .9 * (1 - h / 400), A.distanceTo(A1), 6), st); c.position.copy(A).add(A1).multiplyScalar(.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), A1.clone().sub(A).normalize()); c.castShadow = true; G.add(c);
    P(A); P(B); P(A); P(B1); P(B); P(A1); } }
  const lat = new THREE.BufferGeometry(); lat.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3)); G.add(new THREE.LineSegments(lat, new THREE.LineBasicMaterial({ color: '#9aa2b2' })));
  [120, 205, 262].forEach(h => { const d = new THREE.Mesh(new THREE.CylinderGeometry(R(h) + 3, R(h) + 2, 3, 18), lambert('#a8b0be')); d.position.y = h; d.castShadow = true; G.add(d); });
  for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.6 - k * .18, 1.8 - k * .18, 10, 8), lambert(k % 2 ? '#e8e8e4' : '#b02a20')); m.position.y = H0 + 5 + k * 10; G.add(m); }
  [H0 + 72, 262, 205, 120].forEach(h => { const l = new THREE.Mesh(new THREE.SphereGeometry(1.6, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff3020' })); l.position.y = h + 2; G.add(l); });
  root.add(G); };

// Цирк: барабан с высокими окнами и купол-«шанырак» с рёбрами
const circus = (root: THREE.Group, x: number, z: number, y0: number) => { const G = new THREE.Group(); G.position.copy(V(x, y0, z)); const wh = lambert('#e0dccf');
  const dr = new THREE.Mesh(new THREE.CylinderGeometry(33, 33, 13, 48), glassMat(41, 3, 13, 210, 13)); dr.position.y = 6.5; dr.castShadow = dr.receiveShadow = true; G.add(dr);
  for (let k = 0; k < 32; k++) { const a = k / 32 * Math.PI * 2; box(G, 1.2, 13, .8, Math.cos(a) * 33.3, 6.5, Math.sin(a) * 33.3, wh).rotation.y = -a; }
  const dm = new THREE.Mesh(new THREE.SphereGeometry(36, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhongMaterial({ color: '#b8bcc4', specular: '#c8d4ec', shininess: 30 })); dm.scale.y = .42; dm.position.y = 13; dm.castShadow = true; G.add(dm);
  for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; const rib = new THREE.Mesh(new THREE.TorusGeometry(36.2, .5, 6, 24, Math.PI / 2), wh); rib.rotation.y = -a; rib.scale.set(1, .42, 1); rib.position.y = 13; G.add(rib); }
  const lan = new THREE.Mesh(new THREE.CylinderGeometry(5, 6, 3, 24), wh); lan.position.y = 13 + 36 * .42 + 1; G.add(lan); root.add(G); };

// Дворец спорта Балуана Шолака: стилобат со ступенями, стекло между частыми белыми рёбрами, бетонный фриз с надписью, нависающая крыша
const palace = (root: THREE.Group, b: Bld) => { const ys = b.p.map(q => gH(q[0], q[1])); const base = Math.min(...ys) - .3, top = Math.max(...ys) + b.h; const n = b.p.length; const wh = lambert('#e4e0d4'), fr = new THREE.MeshLambertMaterial({ map: concreteTex(), color: '#d8d2c2' });
  b.p.forEach((q, j) => { const r = b.p[(j + 1) % n]; const L = Math.hypot(r[0] - q[0], r[1] - q[1]); if (L < 2) return; const ex = (r[0] - q[0]) / L, ez = (r[1] - q[1]) / L, nx = ez, nz = -ex;
    const G = new THREE.Group(); G.position.copy(V(q[0], 0, q[1])); G.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(ez, ex)); // локальная x — вдоль стены, +z — наружу
    for (let u = 1.6; u < L - 1; u += 3.2) box(G, .55, top - base - 4.6, 1.1, u, base + 1.2 + (top - base - 4.6) / 2, .5, wh); // рёбра
    box(G, L + 1.6, 3.6, 1.6, L / 2, top - 1.8, .7, fr); box(G, L + 4, .5, 4.2, L / 2, top + .1, 1.6, lambert('#bdb8ac')); // фриз и козырёк крыши
    box(G, L + 6, 1.2, 6, L / 2, base + .6, 3, lambert('#5e5e62'), false); for (let s = 0; s < 3; s++) box(G, L + 6, .3, .5, L / 2, base + .15 + s * .3 + .15, 6.2 + (2 - s) * .5 - 1.2, lambert('#6a6a6e'), false); // стилобат и ступени
    root.add(G); });
  // надпись и баннеры — на самой длинной цепочке северных граней (контур в OSM дробный)
  const ch: number[][] = []; let cur: number[] = []; for (let j = 0; j < n; j++) { const q = b.p[j], r = b.p[(j + 1) % n]; const L = Math.hypot(r[0] - q[0], r[1] - q[1]); if (L > .5 && -(r[0] - q[0]) / L > .7) cur.push(j); else if (L > .5) { if (cur.length) ch.push(cur); cur = []; } } if (cur.length) ch.push(cur);
  const len = (c: number[]) => { const q = b.p[c[0]], r = b.p[(c[c.length - 1] + 1) % n]; return Math.hypot(r[0] - q[0], r[1] - q[1]); }; const best = ch.sort((a, c) => len(c) - len(a))[0]; if (!best) return;
  const q = b.p[best[0]], r = b.p[(best[best.length - 1] + 1) % n]; const L = len(best); const ex = (r[0] - q[0]) / L, ez = (r[1] - q[1]) / L;
  const G = new THREE.Group(); G.position.copy(V(q[0], 0, q[1])); G.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(ez, ex));
  const T = ['БАЛУАН ШОЛАҚ АТЫНДАҒЫ', 'СПОРТ КЕШЕНІ']; const t = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(L - 2, 60), 3), new THREE.MeshLambertMaterial({ map: plateTex(T, '#f4eedc', null, 2048, 200), transparent: true, emissive: '#ffffff', emissiveIntensity: .35, emissiveMap: plateTex(T, '#ffffff', null, 2048, 200) }));
  t.position.set(L / 2, top - 1.8, 1.7); G.add(t);
  [-1, 1].forEach(s => { const bn = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 7), new THREE.MeshLambertMaterial({ map: plateTex(['ТЕННИС', 'ВОЛЕЙБОЛ', 'БОКС'], '#f0ead8', '#7a2a3a', 256, 760) })); bn.position.set(L / 2 + s * (L / 2 - 5), top - 8, 1.25); G.add(bn); });
  root.add(G); };

// ЦУМ: светлый аттик над стеклом и козырёк над входами (южный фасад на Арбат)
const cum = (root: THREE.Group, b: Bld) => { const ys = b.p.map(q => gH(q[0], q[1])); const top = Math.max(...ys) + b.h; const n = b.p.length; const at = lambert('#dcd6c8');
  b.p.forEach((q, j) => { const r = b.p[(j + 1) % n]; const L = Math.hypot(r[0] - q[0], r[1] - q[1]); if (L < 2) return; const ex = (r[0] - q[0]) / L, ez = (r[1] - q[1]) / L;
    const G = new THREE.Group(); G.position.copy(V(q[0], 0, q[1])); G.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(ez, ex));
    box(G, L + .8, 3.2, .8, L / 2, top + .2, .2, at); if (ex > .7) box(G, L, .35, 3.2, L / 2, Math.min(...ys) + 5.2, 1.6, lambert('#5a606c')); root.add(G); }); };

// дальние ориентиры: без тумана сцены (он «съедает» всё за 1.5 км), своя лёгкая дымка по расстоянию — силуэт читается
const haze = (G: THREE.Object3D, d: number) => { const k = Math.min(.55, (1 - Math.exp(-d / 5000)) * .75); const F = col(FOG);
  const seen = new Set<THREE.Material>(); G.traverse(o => { const m = (o as THREE.Mesh).material as THREE.Material & { color?: THREE.Color; fog?: boolean }; if (!m || seen.has(m)) return; seen.add(m); m.fog = false; if (m.color) m.color.lerp(F, k); m.needsUpdate = true; }); };
export const landmarks = (root: THREE.Group, D: Data, ty: (x: number, z: number) => number) => { const o = D.origin; const zones: number[][] = [];
  const far = (fn: () => void) => { const n0 = root.children.length; fn(); root.children.slice(n0).forEach(G => haze(G, Math.hypot(G.position.x, G.position.z))); };
  const at = (lat: number, lon: number, r: number) => { const [x, z] = ll(lat, lon, o); zones.push([x, z, r]); return [x, z, ty(x, z)]; };
  { const [x, z, y] = at(43.2442, 76.9567, 70); far(() => hotel(root, x, z, y)); }
  { const [x, z, y] = at(43.2316, 76.9764, 60); far(() => tower(root, x, z, y - 2)); }
  { const [x, z, y] = at(43.2395, 76.9198, 60); far(() => circus(root, x, z, y)); }
  D.buildings.forEach(b => { if (b.kind === 'palace') palace(root, b); if (b.name === 'ЦУМ') cum(root, b); });
  return zones; };
export { textTex };
