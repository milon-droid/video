// Достопримечательности Алматы в 3D: гостиница «Казахстан» с золотой короной, телебашня на Кок-Тобе, Цирк, Дворец спорта
// Балуана Шолака (фриз с надписью, рёбра, стилобат), ЦУМ (аттик, козырёк). Стоят по настоящим координатам (lat/lon → метры сцены).
import * as THREE from 'three';
import { Data, Bld, V, ll, col, gH, FOG } from './geo';
import { facadeAtlas, plateTex, concreteTex, textTex, hotelTex, domeTex, flagTex, ornTex, panelTex } from './tex';

const lambert = (c: string, o: Partial<THREE.MeshLambertMaterialParameters> = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const box = (G: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material, shadow = true) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = shadow; b.receiveShadow = true; G.add(b); return b; };
// стекло с атласом: uv в метрах (пролёт × этаж)
const glassMat = (seed: number, bw: number, fh: number, w: number, h: number) => { const a = facadeAtlas('glass', seed); a.map.repeat.set(w / bw / 8, h / fh / 8); a.em.repeat.copy(a.map.repeat);
  return new THREE.MeshLambertMaterial({ map: a.map, emissiveMap: a.em, emissive: col('#ffb070'), emissiveIntensity: 1.2 }); };

// гостиница «Казахстан» (по кадру с.1 и фото): пластина север–юг, широкие фасады на запад/восток СУЖАЮТСЯ кверху (56 → 34 м), сетка лоджий,
// по верху — золотая корона из стрельчатых зубцов (выше к середине), белые торцы; внизу — стеклянный подиум с волнистым золотым козырьком
const arch = (w: number, h: number) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.quadraticCurveTo(-w / 2, h * .62, 0, h); s.quadraticCurveTo(w / 2, h * .62, w / 2, 0);
  s.lineTo(w * .3, 0); s.quadraticCurveTo(w * .3, h * .5, 0, h * .72); s.quadraticCurveTo(-w * .3, h * .5, -w * .3, 0); s.closePath(); return s; };
const hotel = (root: THREE.Group, x: number, z: number, y0: number) => { const G = new THREE.Group(); G.position.copy(V(x, y0, z));
  const P0 = 10, H = 96, B = 28, T = 17, Dp = 10; // подиум, высота башни, полуширина низ/верх (вдоль z), полутолщина (вдоль x)
  const ht = hotelTex(); const fm = new THREE.MeshLambertMaterial({ map: ht.map, emissiveMap: ht.em, emissive: col('#ffb070'), emissiveIntensity: 1.3 });
  const white = lambert('#eeece6'), gold = new THREE.MeshPhongMaterial({ color: '#d8a838', specular: '#fff0c0', shininess: 80, emissive: '#5a3c10' });
  // широкие фасады: трапеции, uv в ячейках (3.3 × 3.4 м) / 8
  const trap = (sx: number) => { const g = new THREE.BufferGeometry(); const v = [[sx * Dp, P0, -B], [sx * Dp, P0, B], [sx * Dp, P0 + H, T], [sx * Dp, P0 + H, -T]]; const o = sx > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3];
    g.setAttribute('position', new THREE.Float32BufferAttribute(v.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(v.flatMap(p => [p[2] / 3.3 / 8, (p[1] - P0) / 3.4 / 8]), 2)); g.setIndex(o); g.computeVertexNormals();
    const m = new THREE.Mesh(g, fm); m.castShadow = m.receiveShadow = true; G.add(m); };
  trap(1); trap(-1);
  // торцы (наклонные): белые, с узкой вертикальной полосой окон
  [-1, 1].forEach(sz => { const g = new THREE.BufferGeometry(); const v = [[-Dp, P0, sz * B], [Dp, P0, sz * B], [Dp, P0 + H, sz * T], [-Dp, P0 + H, sz * T]]; g.setAttribute('position', new THREE.Float32BufferAttribute(v.flat(), 3));
    g.setIndex(sz > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]); g.computeVertexNormals(); const m = new THREE.Mesh(g, white); m.castShadow = m.receiveShadow = true; G.add(m);
    const sl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, H - 6), lambert('#1a2232')); const ang = Math.atan2(B - T, H); sl.position.set(0, P0 + H / 2, sz * ((B + T) / 2 + .15)); sl.rotation.set(-sz * ang, sz > 0 ? 0 : Math.PI, 0); G.add(sl); });
  // белые рёбра по наклонным кромкам и вертикальные лопатки через 3 ячейки
  [-1, 1].forEach(sx => [-1, 1].forEach(sz => { const a = new THREE.Vector3(sx * (Dp + .3), P0, sz * B), b = new THREE.Vector3(sx * (Dp + .3), P0 + H, sz * T); const r = new THREE.Mesh(new THREE.BoxGeometry(1.4, a.distanceTo(b), 1.4), white);
    r.position.copy(a).add(b).multiplyScalar(.5); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); r.castShadow = true; G.add(r); }));
  [-1, 1].forEach(sx => { for (let u = -T + 3.3 * 1.5; u < T - 1; u += 9.9) { const r = box(G, .9, H, .7, sx * (Dp + .45), P0 + H / 2, u, white); r.castShadow = true; } });
  box(G, Dp * 2 + 2, 1.6, T * 2 + 2, 0, P0 + H + .8, 0, gold); // золотой пояс
  // корона: стрельчатые зубцы по периметру, к середине длинных сторон выше
  const top = P0 + H + 1.6; const ring = (sx: number, sz: number, u: number, along: 'z' | 'x', len: number) => { const hh = 7 + 7 * Math.cos(u / len * Math.PI / 2) ** 2; const g = new THREE.ExtrudeGeometry(arch(3.6, hh), { depth: .4, bevelEnabled: false });
    const m = new THREE.Mesh(g, gold); if (along === 'z') { m.rotation.y = Math.PI / 2; m.position.set(sx * (Dp + .5), top, u); } else m.position.set(u, top, sz * (T + .5)); m.castShadow = true; G.add(m); };
  [-1, 1].forEach(s => { for (let u = -T + 1.9; u <= T - 1.8; u += 3.7) ring(s, 0, u, 'z', T); for (let u = -Dp + 1.9; u <= Dp - 1.8; u += 3.7) ring(0, s, u, 'x', Dp * 2.5); });
  const mast = box(G, .4, 20, .4, 0, top + 10, 0, gold); mast.castShadow = false; const lt = new THREE.Mesh(new THREE.SphereGeometry(.5, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff3020' })); lt.position.set(0, top + 20.3, 0); G.add(lt);
  // подиум: стеклянный вестибюль, колонны, волнистый золотой козырёк на запад
  box(G, 40, P0, 74, 6, P0 / 2, 0, glassMat(33, 4, 5, 74, P0)); for (let u = -36; u <= 36; u += 6) box(G, .8, P0, .8, -14.5, P0 / 2, u, white);
  box(G, 42, .6, 76, 6, P0 + .3, 0, lambert('#c8c4ba'));
  { const N = 12, w = 74 / N; const pos: number[] = [], idx: number[] = []; const S = 10; for (let k = 0; k < N; k++) for (let i = 0; i <= S; i++) { const f = i / S; const u = -37 + (k + f) * w; const sag = Math.sin(f * Math.PI);
      const xo = -18.5 - 2.2 * sag, yb = P0 + 1.8 - 2.6 * sag, yt = P0 + 2.6; pos.push(xo, yb, u, xo + .3 * sag, yt, u); }
    for (let k = 0; k < N; k++) for (let i = 0; i < S; i++) { const a = (k * (S + 1) + i) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ color: '#d8a838', specular: '#fff0c0', shininess: 60, emissive: '#4a3010', side: THREE.DoubleSide })); m.castShadow = true; G.add(m);
    const roofC = new THREE.Mesh(new THREE.BoxGeometry(5, .4, 74), lambert('#b89030')); roofC.position.set(-17, P0 + 2.6, 0); G.add(roofC); }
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
// Дворец спорта Балуана Шолака — по фото пользователя (2026-12-11, assets/ref/abay): низ — красный гранит со стеклянными входами,
// над ним белый фриз-орнамент; выше — тёмная полоса и светло-серый металлический объём с надписью; слева на фасаде — большой
// LED-экран (в блэкаут — чёрный), справа от центра — дугой стеклянный бирюзовый козырёк на колоннах; на углу — тёмная башня
// с вертикальными полосами; перед фасадом — гранитная площадь со ступенями и парапетами.
const palace = (root: THREE.Group, b: Bld) => { const ys = b.p.map(q => gH(q[0], q[1])); const base = Math.min(...ys) - .3, top = Math.max(...ys) + b.h; const n = b.p.length; const H = top - base;
  const gran = lambert('#7c4e46'), dark = lambert('#262c32'), glass = new THREE.MeshPhongMaterial({ color: '#1c2a30', specular: '#6a8a9a', shininess: 60 });
  const pt = panelTex(); const metal = (w: number, h: number) => { const t = pt.clone(); t.needsUpdate = true; t.repeat.set(w / 8, h / 8); return new THREE.MeshLambertMaterial({ map: t }); };
  const orn = (w: number) => { const t = ornTex(); t.repeat.set(w / 8, 1); return new THREE.MeshLambertMaterial({ map: t }); };
  // облицовка всех стен (из контура OSM): гранит 0–6 м, орнамент 6–7, тёмная полоса 7–10, металл 10–верх
  b.p.forEach((q, j) => { const r = b.p[(j + 1) % n]; const L = Math.hypot(r[0] - q[0], r[1] - q[1]); if (L < .8) return; const ex = (r[0] - q[0]) / L, ez = (r[1] - q[1]) / L;
    const G = new THREE.Group(); G.position.copy(V(q[0], 0, q[1])); G.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(ez, ex));
    box(G, L + .6, 6, .5, L / 2, base + 3, .25, gran); box(G, L + .6, 1, .55, L / 2, base + 6.5, .27, orn(L)); box(G, L + .6, 3, .45, L / 2, base + 8.5, .22, dark);
    box(G, L + .6, H - 10 + .4, .5, L / 2, base + 10 + (H - 10 + .4) / 2, .25, metal(L, H - 10)); box(G, L + 1.2, .4, 1.2, L / 2, top + .4, .4, lambert('#c8ccd0'));
    root.add(G); });
  // главный (северный, к Абая) фасад — самая длинная цепочка граней, смотрящих на север
  const ch: number[][] = []; let cur: number[] = []; for (let j = 0; j < n; j++) { const q = b.p[j], r = b.p[(j + 1) % n]; const L = Math.hypot(r[0] - q[0], r[1] - q[1]); if (L > .5 && -(r[0] - q[0]) / L > .7) cur.push(j); else if (L > .5) { if (cur.length) ch.push(cur); cur = []; } } if (cur.length) ch.push(cur);
  const len = (c: number[]) => { const q = b.p[c[0]], r = b.p[(c[c.length - 1] + 1) % n]; return Math.hypot(r[0] - q[0], r[1] - q[1]); }; const best = ch.sort((a, c) => len(c) - len(a))[0]; if (!best) return;
  const q = b.p[best[0]], r = b.p[(best[best.length - 1] + 1) % n]; const L = len(best); const ex = (r[0] - q[0]) / L, ez = (r[1] - q[1]) / L;
  const G = new THREE.Group(); G.position.copy(V(q[0], 0, q[1])); G.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(ez, ex)); // x — вдоль фасада (с востока на запад), +z — наружу
  // стеклянные входы в граните
  for (let u = 8; u < L - 8; u += 7) box(G, 5, 3.6, .3, u, base + 1.9, .62, glass);
  // надпись на металле — без подсветки (света нет)
  const T = ['БАЛУАН ШОЛАҚ АТЫНДАҒЫ СПОРТ КЕШЕНІ']; const t = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(L - 30, 64), 3.0), new THREE.MeshLambertMaterial({ map: plateTex(T, '#4a3c2a', null, 2048, 128), transparent: true }));
  t.position.set(L / 2 + 4, top - 2.6, .55); G.add(t);
  // LED-экран у восточного края (слева, если смотреть с Абая): тёмный, тонкая рамка
  { const w = 14, h = 11, u = 10; box(G, w + .8, h + .8, 1.2, u, base + 5 + h / 2, 2.4, lambert('#1a1a1c')); const sc = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshPhongMaterial({ color: '#05070a', specular: '#2a3a4a', shininess: 90 })); sc.position.set(u, base + 5 + h / 2, 3.05); G.add(sc); }
  // бирюзовый стеклянный козырёк дугой на колоннах — правее центра (к западу)
  { const cu = L * .62, R = 15; const sh = new THREE.Shape(); sh.absarc(0, 0, R, Math.PI * .08, Math.PI * .92, false); sh.absarc(0, 0, R - 9, Math.PI * .92, Math.PI * .08, true);
    const cp = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .35, bevelEnabled: false }), new THREE.MeshPhongMaterial({ color: '#5aa8a0', transparent: true, opacity: .75, specular: '#c8f0e8', shininess: 80 }));
    cp.rotation.x = Math.PI / 2; cp.position.set(cu, base + 6.6, -R + 10); G.add(cp);
    for (let k = 0; k < 6; k++) { const a = Math.PI * (.12 + k * .152); box(G, .7, 6.2, .7, cu + Math.cos(a) * (R - 1), base + 3.1, Math.sin(a) * (R - 1) - R + 10, gran); } }
  // тёмная угловая башня с вертикальными полосами (западный край — справа с Абая)
  { box(G, 7, H + 1.5, 6, L - 3, base + (H + 1.5) / 2, 1.5, dark); for (let k = 0; k < 4; k++) box(G, .35, H - 2, .2, L - 5.4 + k * 1.4, base + H / 2 + .5, 4.55, lambert('#8a8e94')); }
  // площадь: гранитные ступени и парапеты
  for (let s = 0; s < 4; s++) box(G, L + 6, .3, 1, L / 2, base - .15 + s * .3, 12 - s * .9, lambert('#b8b0a6'), false);
  box(G, L + 6, .2, 30, L / 2, base - .25, 26, lambert('#c4bcb2'), false);
  [-1, 1].forEach(sd => box(G, 1.2, 1.1, 22, L / 2 + sd * (L / 2 - 4), base + .3, 20, gran));
  // флагштоки убраны: заслоняли кадр с Абая
  if (0)   for (let k = 0; k < 3; k++) { const fp = new THREE.Mesh(new THREE.CylinderGeometry(.12, .15, 14, 6), lambert('#8a8e94')); fp.position.set(22 + k * 3, base + 7, 14); G.add(fp); }
  root.add(G); };

// КБТУ (бывший Дом правительства): колоннада на южном фасаде (к Толе би), антаблемент, аттик, ступени, флаг на крыше
const kbtu = (root: THREE.Group, b: Bld) => { const ys = b.p.map(q => gH(q[0], q[1])); const base = Math.min(...ys) - .3, top = Math.max(...ys) + b.h; const n = b.p.length;
  const ch: number[][] = []; let cur: number[] = []; for (let j = 0; j < n; j++) { const q = b.p[j], r = b.p[(j + 1) % n]; const L = Math.hypot(r[0] - q[0], r[1] - q[1]); if (L > .5 && (r[0] - q[0]) / L > .7) cur.push(j); else if (L > .5) { if (cur.length) ch.push(cur); cur = []; } } if (cur.length) ch.push(cur);
  const len = (c: number[]) => { const q = b.p[c[0]], r = b.p[(c[c.length - 1] + 1) % n]; return Math.hypot(r[0] - q[0], r[1] - q[1]); }; const best = ch.sort((a, c) => len(c) - len(a))[0]; if (!best) return;
  const q = b.p[best[0]], r = b.p[(best[best.length - 1] + 1) % n]; const L = len(best); const ex = (r[0] - q[0]) / L, ez = (r[1] - q[1]) / L;
  const G = new THREE.Group(); G.position.copy(V(q[0], 0, q[1])); G.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(ez, ex)); // x — вдоль фасада, +z — наружу (юг)
  const cream = lambert('#efe2c4'), stone = lambert('#c8bea8'), dark = lambert('#7a7468'); const Hc = top - base - 5.2, cz = 3.2;
  for (let s = 0; s < 4; s++) box(G, L + 8 - s * 1.2, .32, 2.2 + (3 - s) * .9, L / 2, base + .16 + s * .32, cz + 4.2 - s * .9 + 1.1, stone, false); // ступени
  box(G, L + 2, .9, 7.5, L / 2, base + 1.35, cz - .2, stone);
  const nc = Math.max(6, Math.round((L - 6) / 4.4)); for (let k = 0; k < nc; k++) { const u = 3 + k * (L - 6) / (nc - 1); const c = new THREE.Mesh(new THREE.CylinderGeometry(.62, .74, Hc, 20), cream); c.position.set(u, base + 1.8 + Hc / 2, cz); c.castShadow = c.receiveShadow = true; G.add(c);
    box(G, 1.9, .5, 1.9, u, base + 2.05, cz, stone); box(G, 1.8, .45, 1.8, u, base + 1.8 + Hc - .2, cz, cream); }
  box(G, L + 1.5, 2.4, 8, L / 2, base + 1.8 + Hc + 1.2, cz - .6, cream); box(G, L + 2.2, .5, 8.6, L / 2, base + 1.8 + Hc + 2.6, cz - .6, stone); // антаблемент, карниз
  box(G, L * .55, 2.2, 1.2, L / 2, base + 1.8 + Hc + 4, cz - 3.6, cream); // аттик
  for (let k = 0; k < 3; k++) box(G, 3.4, 5.2, .3, L / 2 + (k - 1) * 6, base + 1.8 + 2.6, -.2, dark, false); // двери
  box(G, L * .9, .5, 5, L / 2, base + .25, cz + 14, lambert('#26301e'), false); // клумба перед входом
  // флаг на крыше: мачта и полотно с волной
  const fx = L / 2, fy = top + 1.5; box(G, .15, 9, .15, fx, fy + 4.5, -4, lambert('#c8ccd4')); const fg = new THREE.PlaneGeometry(4.2, 2.1, 12, 1); const p = fg.getAttribute('position');
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin((x + 2.1) * 1.6) * .25 * (x + 2.1) / 4.2); } fg.computeVertexNormals();
  const fl = new THREE.Mesh(fg, new THREE.MeshLambertMaterial({ map: flagTex(), side: THREE.DoubleSide })); fl.position.set(fx + 2.2, fy + 7.8, -4); G.add(fl);
  root.add(G); };

// Вознесенский собор (парк Панфиловцев): жёлтые стены с белыми карнизами, зелёные кровли, пёстрые луковичные купола с золотом, колокольня на западе
const onion = (R: number, H: number, mt: THREE.Material) => { const pr = [[0, 0], [1, 0], [1.08, .14], [1.2, .34], [1.14, .55], [.9, .74], [.52, .88], [.2, .97], [.07, 1.04], [0, 1.08]].map(([r, y]) => new THREE.Vector2(r * R, y * H));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pr, 32), mt); m.castShadow = true; return m; };
const cathedral = (root: THREE.Group, x: number, z: number, y0: number) => { const G = new THREE.Group(); G.position.copy(V(x, y0, z)); // локальная x — восток, z (three) — юг
  const at = facadeAtlas('stal', 51); const wall = (w: number, h: number) => { const t = at.map.clone(); t.repeat.set(w / 3.4 / 8, h / 3.4 / 8); t.needsUpdate = true; return new THREE.MeshLambertMaterial({ map: t, color: '#f2c862' }); };
  const wh = lambert('#f4f0e6'), green = lambert('#3a8a62'), goldM = new THREE.MeshPhongMaterial({ color: '#e0b040', specular: '#fff0c0', shininess: 90, emissive: '#4a3010' });
  const blk = (w: number, h: number, d: number, cx: number, cy: number, cz: number) => { const m = box(G, w, h, d, cx, cy + h / 2, cz, [wall(d, h), wall(d, h), lambert('#3a8a62'), wall(w, h), wall(w, h), wall(w, h)] as unknown as THREE.Material);
    box(G, w + .6, .7, d + .6, cx, cy + h - .35, cz, wh); box(G, w + .3, .9, d + .3, cx, cy + .45, cz, wh); [-1, 1].forEach(s => { box(G, .5, h, .5, cx + s * w / 2, cy + h / 2, cz + d / 2, wh); box(G, .5, h, .5, cx + s * w / 2, cy + h / 2, cz - d / 2, wh); }); return m; };
  const gable = (len: number, w: number, h: number, cx: number, cy: number, cz: number, alongX: boolean) => { const s = new THREE.Shape(); s.moveTo(-w / 2 - .5, 0); s.lineTo(0, h); s.lineTo(w / 2 + .5, 0); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: len + 1, bevelEnabled: false }); g.translate(0, 0, -(len + 1) / 2); const m = new THREE.Mesh(g, green); if (alongX) m.rotation.y = Math.PI / 2; m.position.set(cx, cy, cz); m.castShadow = true; G.add(m); };
  const cross = (cx: number, cy: number, cz: number, s = 1) => { box(G, .25 * s, 3 * s, .25 * s, cx, cy + 1.5 * s, cz, goldM, false); box(G, 1.4 * s, .22 * s, .22 * s, cx, cy + 2.2 * s, cz, goldM, false); };
  const dome = (cx: number, cz: number, y: number, r: number, hd: number, seed: number) => { const d = new THREE.Mesh(new THREE.CylinderGeometry(r * .82, r * .82, hd, 8), wall(r * 5, hd)); d.position.set(cx, y + hd / 2, cz); d.castShadow = true; G.add(d);
    box(G, r * 1.9, .5, r * 1.9, cx, y + hd + .25, cz, wh); const t = domeTex(seed); t.repeat.set(3, 1.2); const o = onion(r, r * 2.2, new THREE.MeshLambertMaterial({ map: t })); o.position.set(cx, y + hd + .5, cz); G.add(o);
    const k = new THREE.Mesh(new THREE.SphereGeometry(r * .18, 10, 8), goldM); k.position.set(cx, y + hd + .5 + r * 2.35, cz); G.add(k); cross(cx, y + hd + .5 + r * 2.4, cz, r / 3); };
  blk(32, 13, 14, 2, 0, 0); blk(12, 13, 30, 2, 0, 0); gable(32, 14, 5, 2, 13, 0, true); gable(30, 12, 5, 2, 13, 0, false); // неф и трансепт
  const ap = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 11, 20, 1, false, 0, Math.PI), wall(20, 11)); ap.position.set(18, 5.5, 0); ap.rotation.y = Math.PI / 2 * 0; G.add(ap); // апсида (полуцилиндр на восток)
  dome(2, 0, 16, 5.2, 7, 3); [[-5, -7], [-5, 7], [9, -7], [9, 7]].forEach(([a, c], i) => dome(a, c, 14, 2.2, 3.5, 4 + i)); // центральный и угловые купола
  blk(11, 17, 11, -20, 0, 0); blk(8, 8, 8, -20, 17, 0); blk(6, 6, 6, -20, 25, 0); // колокольня ярусами
  for (let k = -1; k <= 1; k += 2) [[0, 4.05], [4.05, 0]].forEach(([a, c]) => { const op = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 4.4), lambert('#141824')); op.position.set(-20 + a * k, 21, c * k); op.lookAt(op.position.clone().add(new THREE.Vector3(a * k, 0, c * k))); G.add(op); });
  [[-23.05, 0, -1], [-20, 3.05, 0]].forEach(([a, c]) => { const cl = new THREE.Mesh(new THREE.CircleGeometry(1.3, 24), lambert('#f4f0e6')); cl.position.set(a, 28, c); cl.lookAt(cl.position.clone().add(new THREE.Vector3(a + 20, 0, c))); G.add(cl); }); // часы
  dome(-20, 0, 31, 2.8, 4, 9); // купол колокольни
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
  { const [x, z, y] = at(43.24482, 76.95746, 80); far(() => hotel(root, x, z, y)); }
  { const [x, z, y] = at(43.2316, 76.9764, 60); far(() => tower(root, x, z, y - 2)); }
  { const [x, z, y] = at(43.2395, 76.9198, 60); far(() => circus(root, x, z, y)); }
  { const [x, z, y] = at(43.25879, 76.95312, 55); far(() => cathedral(root, x, z, y)); }
  D.buildings.forEach(b => { if (b.kind === 'palace') palace(root, b); if (b.name === 'ЦУМ') cum(root, b); if (b.kind === 'kbtu') kbtu(root, b); });
  return zones; };
export { textTex };
