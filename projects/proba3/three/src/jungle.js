// Джунгли: гигантский ствол с контрфорсами и мхом, лианы, кроны из листовых карточек, подлесок (папоротники, монстеры),
// фоновые стволы в дымке, лучи света, пылинки, глаза ягуара в кустах.
import { THREE, scene, mat, mesh, at, canvasTex, rng, hash, fbm2, U_TIME, SUN_DIR } from './core.js';

// ---------- текстуры
const bark = canvasTex(512, 1024, (x, w, h) => {
  x.fillStyle = '#6b5a45'; x.fillRect(0, 0, w, h); const r = rng(5);
  for (let i = 0; i < 900; i++) { const px = r() * w, len = 40 + r() * 260, lw = 2 + r() * 9; const v = 60 + r() * 70;
    x.strokeStyle = `rgba(${v * .9},${v * .78},${v * .6},${.35 + r() * .5})`; x.lineWidth = lw; x.beginPath(); const y0 = r() * h; x.moveTo(px, y0);
    x.bezierCurveTo(px + (r() - .5) * 20, y0 + len * .3, px + (r() - .5) * 20, y0 + len * .6, px + (r() - .5) * 10, y0 + len); x.stroke(); }
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(30,22,14,${.2 + r() * .3})`; x.fillRect(r() * w, r() * h, 2 + r() * 4, 20 + r() * 80); }
});
bark.wrapS = bark.wrapT = THREE.RepeatWrapping; bark.repeat.set(3, 6);
function leafTex(kind) { return canvasTex(256, 512, (x, w, h) => {
  x.clearRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, w, 0);
  const [a, b] = kind === 2 ? ['#3f7d2a', '#6faa38'] : kind === 1 ? ['#2f6a2c', '#4f9a3a'] : ['#2d5f24', '#5c9a34'];
  g.addColorStop(0, a); g.addColorStop(.5, b); g.addColorStop(1, a); x.fillStyle = g;
  if (kind === 1) { // папоротник: стержень + листочки
    x.strokeStyle = '#3a6a22'; x.lineWidth = 6; x.beginPath(); x.moveTo(w / 2, h); x.lineTo(w / 2, 10); x.stroke();
    for (let i = 0; i < 26; i++) { const y = h - 20 - i * 18, L = (1 - i / 28) * 110 + 10; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(w / 2 + s * L * .5, y - 6, L * .5, 7, s * -.35, 0, 6.28); x.fill(); } }
  } else { // широкий лист: форма + жилки (+ прорези у монстеры)
    x.beginPath(); x.moveTo(w / 2, h - 4); x.bezierCurveTo(-30, h * .7, 10, h * .12, w / 2, 6); x.bezierCurveTo(w - 10, h * .12, w + 30, h * .7, w / 2, h - 4); x.fill();
    x.strokeStyle = 'rgba(200,235,150,.55)'; x.lineWidth = 5; x.beginPath(); x.moveTo(w / 2, h - 6); x.lineTo(w / 2, 14); x.stroke(); x.lineWidth = 2.5;
    for (let i = 1; i < 9; i++) { const y = h - i * h / 10; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2, y); x.quadraticCurveTo(w / 2 + s * 60, y - 20, w / 2 + s * 110, y - 60); x.stroke(); } }
    if (kind === 2) { x.globalCompositeOperation = 'destination-out'; for (let i = 1; i < 7; i++) { const y = h - i * h / 8; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(w / 2 + s * 88, y - 30, 34, 7, s * -.6, 0, 6.28); x.fill(); } } x.globalCompositeOperation = 'source-over'; }
    const sh = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, h * .55); sh.addColorStop(0, 'rgba(255,255,200,.10)'); sh.addColorStop(1, 'rgba(0,0,0,.18)'); x.globalCompositeOperation = 'source-atop'; x.fillStyle = sh; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over';
  } }); }
const LEAF = [leafTex(0), leafTex(1), leafTex(2)];
const leafMat = LEAF.map(t => new THREE.MeshStandardMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide, roughness: .55, metalness: 0 }));
// изогнутая карточка листа (длина 1, ширина .5), нормали «наружу-вверх» для мягкого света
function leafGeo(bend = .25) { const g = new THREE.PlaneGeometry(.5, 1, 2, 6); g.translate(0, .5, 0); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); p.setZ(i, -bend * y * y + Math.abs(x) * .25); }
  g.computeVertexNormals(); return g; }
const LG = leafGeo(.3), LGF = leafGeo(.45);
function scatterLeaves(n, m, geo, place, seed) { const im = new THREE.InstancedMesh(geo, m, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(); const r = rng(seed);
  for (let i = 0; i < n; i++) { const o = place(r, i); P.set(...o.p); e.set(o.rx, o.ry, o.rz || 0, 'YXZ'); q.setFromEuler(e); S.setScalar(o.s); M.compose(P, q, S); im.setMatrixAt(i, M);
    const c = .75 + r() * .45; im.setColorAt(i, new THREE.Color(c * (o.tint ?? 1), c, c * .9)); }
  im.castShadow = true; im.receiveShadow = true; scene.add(im); return im; }

// ---------- главный ствол: радиус R(y), контрфорсы у земли, мох на «северной» стороне
export const TREE_H = 34;
export const R = (y, a = 0) => { const base = .78 + .05 * Math.sin(y * .7), fl = Math.exp(-y / 1.1) * 1.4; const ridges = Math.exp(-y / .9) * (.7 * Math.max(0, Math.cos(a * 5 + .6)) ** 3); return base + fl + ridges; };
{ const g = new THREE.CylinderGeometry(1, 1, TREE_H, 64, 140, true); g.translate(0, TREE_H / 2, 0); const p = g.attributes.position; const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i); const a = Math.atan2(x, z); const rr = R(y, a) + .05 * (fbm2(a * 3, y * .8) - .5);
    const lean = y * y * .0006; p.setXYZ(i, Math.sin(a) * rr + lean, y, Math.cos(a) * rr);
    const moss = Math.max(0, fbm2(a * 2.2 + 9, y * .45) - .45) * 2.6 * (.6 + .4 * Math.max(0, -Math.cos(a - 2.4))); const k = Math.min(1, moss);
    col.set([1 - k * .55, 1 - k * .1, 1 - k * .65], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ map: bark, bumpMap: bark, bumpScale: 2.5, vertexColors: true, roughness: .95 });
  scene.add(mesh(g, m)); }
export const trunkX = y => y * y * .0006; // наклон ствола (для ленивца)
// ветка и крона главного дерева
const barkMat = new THREE.MeshStandardMaterial({ map: bark, bumpMap: bark, bumpScale: 2, roughness: .95, color: '#c9b79a' });
function branch(p0, p1, r0, r1) { const c = new THREE.CatmullRomCurve3([p0, p0.clone().lerp(p1, .5).add(new THREE.Vector3(0, .8, 0)), p1]);
  const g = new THREE.TubeGeometry(c, 30, 1, 12); const p = g.attributes.position, n = g.attributes.normal; // сужение
  for (let i = 0; i < p.count; i++) { const k = Math.floor(i / 13) / 30; const P = c.getPoint(k); const rr = r0 + (r1 - r0) * k; p.setXYZ(i, P.x + n.getX(i) * rr, P.y + n.getY(i) * rr, P.z + n.getZ(i) * rr); }
  g.computeVertexNormals(); scene.add(mesh(g, barkMat)); return c; }
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const BR = [branch(V(.3, 27, 0), V(-7, 31, 3), .55, .18), branch(V(.4, 29, .2), V(6.5, 33, -2), .5, .16), branch(V(.2, 25.5, .2), V(3, 28.5, 6.5), .38, .12), branch(V(.2, 31, -.2), V(-2, 34.5, -6), .4, .14)];
// крона: облака листьев вокруг концов веток и над стволом
const CROWN = [[-6, 31.5, 3, 4.5], [6, 33, -2, 4.5], [2.8, 29, 6, 3.4], [-1.8, 34.5, -5.5, 4], [0, 35.5, 0, 5], [-3, 30, -3, 3]];
const GAP = new THREE.Vector3(.9, 24.6, .7); // «окно» в кроне: луч солнца на ленивца
const inGap = (x, y, z) => { const d = new THREE.Vector3(x, y, z).sub(GAP); return d.normalize().dot(SUN_DIR) > .88; };
scatterLeaves(3600, leafMat[0], LG, (r, i) => { const c = CROWN[i % CROWN.length]; let P; for (let k = 0; k < 20; k++) { const u = r() * 2 - 1, a = r() * 6.28, s = Math.sqrt(1 - u * u), d = c[3] * (.55 + .45 * Math.cbrt(r()));
    P = [c[0] + s * Math.cos(a) * d, c[1] + u * d * .55, c[2] + s * Math.sin(a) * d]; if (!inGap(...P)) break; } const a = r() * 6.28;
  return { p: P, rx: -.6 + r() * 1.6, ry: a + (r() - .5), rz: (r() - .5) * .8, s: .7 + r() * .6 }; }, 21);
// эпифиты и листья на стволе (вдоль всей высоты — масштаб высоты)
scatterLeaves(260, leafMat[2], LG, (r) => { const y = 3 + r() * 24, a = r() * 6.28, rr = R(y, a) + .02;
  return { p: [Math.sin(a) * rr + trunkX(y), y, Math.cos(a) * rr], rx: .4 + r() * .7, ry: a + Math.PI, rz: (r() - .5) * .6, s: .45 + r() * .4 }; }, 22);
// лианы
const vineMat = mat('#4b5a2a', { r: .9 });
for (let i = 0; i < 16; i++) { const r = rng(40 + i); const a = r() * 6.28, d = 1.2 + r() * 9; const x0 = Math.sin(a) * d, z0 = Math.cos(a) * d; const top = 27 + r() * 6, sag = r() * 2;
  const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push(V(x0 + Math.sin(u * 5 + i) * .25 + u * sag, top - u * (top - .2 - r() * .1), z0 + Math.cos(u * 4 + i) * .25)); }
  if (d > 4 || i % 3 === 0) scene.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .035 + r() * .03, 5), vineMat)); }
// фоновые стволы (дымка даёт глубину)
const bgMat = new THREE.MeshStandardMaterial({ map: bark, roughness: 1, color: '#9b8c74' });
const bgR = rng(77); const BG = [];
for (let i = 0; i < 46; i++) { const a = bgR() * 6.28, d = 9 + bgR() * 55; const x = Math.sin(a) * d, z = Math.cos(a) * d; if (z > 4 && Math.abs(x) < 6) continue; const rr = .3 + bgR() * .8;
  const g = new THREE.CylinderGeometry(rr * .8, rr * 1.25, 40, 14); g.translate(0, 20, 0); scene.add(at(mesh(g, bgMat, false, true), x, 0, z)); BG.push([x, z, rr]); }
scatterLeaves(2600, leafMat[0], LG, (r, i) => { const b = BG[i % BG.length]; const u = r() * 2 - 1, a = r() * 6.28, s = Math.sqrt(1 - u * u), d = 3 + r() * 3;
  return { p: [b[0] + s * Math.cos(a) * d, 30 + u * 3 + (i % 5), b[1] + s * Math.sin(a) * d], rx: r() * 1.5 - .5, ry: a, s: 1 + r() * .8 }; }, 23);
// ---------- земля: подстилка из листьев
const litter = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#3e3220'; x.fillRect(0, 0, w, h); const r = rng(9);
  for (let i = 0; i < 2600; i++) { const v = r(); x.fillStyle = v < .4 ? `rgba(${110 + r() * 60},${70 + r() * 40},${30},.8)` : v < .7 ? `rgba(${70},${60 + r() * 40},${25},.8)` : `rgba(${60},${90 + r() * 40},${35},.7)`;
    x.beginPath(); x.ellipse(r() * w, r() * h, 6 + r() * 14, 3 + r() * 6, r() * 6.28, 0, 6.28); x.fill(); } });
litter.wrapS = litter.wrapT = THREE.RepeatWrapping; litter.repeat.set(40, 40);
{ const g = new THREE.PlaneGeometry(240, 240, 60, 60); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, (fbm2(p.getX(i) * .08, p.getZ(i) * .08) - .5) * .8 * Math.min(1, Math.hypot(p.getX(i), p.getZ(i)) / 6));
  g.computeVertexNormals(); scene.add(mesh(g, new THREE.MeshStandardMaterial({ map: litter, roughness: 1, color: '#d0c0a0' }), false, true)); }
// подлесок: розетки папоротника и монстеры (кроме площадки у ствола, где ленивец)
function rosette(n, kind, area, seed) { const pos = []; const r = rng(seed); while (pos.length < n) { const x = (r() - .5) * area, z = (r() - .5) * area; const d = Math.hypot(x, z); if (d < 2.4) continue; if (z > 1.5 && z < 9 && Math.abs(x - 1.5) < 2.6) continue; pos.push([x, z, .7 + r() * .9]); }
  const per = kind === 1 ? 9 : 6; return scatterLeaves(n * per, leafMat[kind], kind === 1 ? LGF : LG, (rr, i) => { const c = pos[Math.floor(i / per)], k = i % per; const a = k / per * 6.28 + c[0];
    return { p: [c[0], 0, c[1]], rx: .55 + rr() * .5, ry: a, s: c[2] * (kind === 1 ? 1.1 : .9) * (.8 + rr() * .4), tint: kind === 2 ? 1 : .9 }; }, seed + 1); }
rosette(170, 1, 60, 31); rosette(90, 2, 50, 33); rosette(60, 0, 40, 35);
// ---------- куст с глазами ягуара (передний план, слева)
export const BUSH = V(2.45, 0, 4.25);
{ const pos = [[-.25, -.1], [.2, -.2], [-.45, .2], [.1, .25], [-.1, -.4]]; scatterLeaves(pos.length * 9, leafMat[2], LG, (r, i) => { const c = pos[Math.floor(i / 9)], k = i % 9;
  return { p: [BUSH.x + c[0], 0, BUSH.z + c[1]], rx: .45 + r() * .5, ry: k / 9 * 6.28, s: .26 + r() * .2 }; }, 51); }
const eyeTex = canvasTex(128, 64, (x) => { for (const cx of [32, 96]) { const g = x.createRadialGradient(cx, 32, 2, cx, 32, 26); g.addColorStop(0, '#fff6a0'); g.addColorStop(.6, '#f0b020'); g.addColorStop(1, 'rgba(200,120,0,0)');
  x.fillStyle = g; x.beginPath(); x.ellipse(cx, 32, 26, 16, 0, 0, 6.28); x.fill(); x.fillStyle = '#100800'; x.beginPath(); x.ellipse(cx, 32, 3.5, 13, 0, 0, 6.28); x.fill(); } });
export const eyes = new THREE.Mesh(new THREE.PlaneGeometry(.26, .13), new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(2.2, 2.2, 2.2), fog: false }));
eyes.position.set(BUSH.x + .05, .3, BUSH.z - .2); scene.add(eyes);
// тень-«морда» за глазами: тёмный овал, чтобы глаза сидели в глубине куста
{ const m = new THREE.Mesh(new THREE.CircleGeometry(.24, 24), new THREE.MeshBasicMaterial({ color: '#0d0f06', transparent: true, depthWrite: false, alphaMap: canvasTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, '#ddd'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }, false) })); m.scale.set(1.3, .8, 1); m.position.set(BUSH.x + .05, .29, BUSH.z - .26); scene.add(m); eyes.userData.shade = m; }
// ---------- лучи света: косые полупрозрачные «столбы» по направлению солнца
const rayMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, uniforms: { uT: U_TIME, uA: { value: 1 } },
  vertexShader: `varying vec2 vU; varying vec3 vW; void main(){ vU=uv; vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
  fragmentShader: `uniform float uT,uA; varying vec2 vU; varying vec3 vW; void main(){ float e=sin(vU.x*3.14159); e*=e; float l=smoothstep(0.,.25,vU.y)*smoothstep(1.,.55,vU.y);
    float fl=.75+.25*sin(vW.x*1.3+uT*.7)*sin(vW.z*1.1-uT*.5); float d=length(vW-cameraPosition); float near=smoothstep(.5,4.,d);
    gl_FragColor=vec4(vec3(1.,.88,.6)*e*l*fl*.085*uA*near,1.); }` });
export const rays = new THREE.Group(); scene.add(rays);
{ const r = rng(61); const dir = SUN_DIR.clone(); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir);
  for (let i = 0; i < 26; i++) { const w = .6 + r() * 2.2, L = 45; const g = new THREE.PlaneGeometry(w, L); g.translate(0, L / 2, 0);
    for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(g, rayMat); m.quaternion.copy(q); m.rotateY(k * Math.PI / 2 + r()); const x = (r() - .5) * 34, z = (r() - .5) * 34 - 4; m.position.set(x, 0, z).addScaledVector(dir, -2); rays.add(m); } } }
// ---------- пылинки в лучах
const NM = 700; const mg = new THREE.BufferGeometry(); const mp = new Float32Array(NM * 3); { const r = rng(71); for (let i = 0; i < NM; i++) mp.set([(r() - .5) * 14, r() * 30, (r() - .5) * 14 + 3], i * 3); }
mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
const moteTex = canvasTex(32, 32, (x) => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(1, 'rgba(255,240,200,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); });
export const motes = new THREE.Points(mg, new THREE.PointsMaterial({ size: .045, map: moteTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#fff1c8' }));
motes.frustumCulled = false; scene.add(motes);
export function updateMotes(t) { const p = mg.attributes.position; const r = rng(71); for (let i = 0; i < NM; i++) { const bx = (r() - .5) * 14, by = r() * 30, bz = (r() - .5) * 14 + 3;
  p.setXYZ(i, bx + Math.sin(t * .3 + i) * .3, by + ((t * .08 + hash(i)) % 1) * .6, bz + Math.cos(t * .25 + i * 1.3) * .3); } p.needsUpdate = true; }
