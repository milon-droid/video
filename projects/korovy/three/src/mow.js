// Покос «glean.»: садовый трактор-газонокосилка едет по рукописному пути Hershey одним росчерком.
// Маска выкошенного (холст) → земля светлее, «полоса газона», трава в маске короче. Цвет — та же трава.
import { THREE, scene, mat, mesh, grp, at, canvasTex, clamp, lerp, hash, rng } from './core.js';
import { SCRIPT } from './hershey.js';

export const MEADOW = { cx: 0, cz: 40, w: 34, h: 17 }; // поляна (м): маска покрывает этот прямоугольник
const MW = 2048, MH = 1024;
const mc = document.createElement('canvas'); mc.width = MW; mc.height = MH; const mx = mc.getContext('2d');
export const mowTex = new THREE.CanvasTexture(mc); mowTex.colorSpace = THREE.NoColorSpace; mowTex.generateMipmaps = true; mowTex.minFilter = THREE.LinearMipmapLinearFilter;
export const U_MOWTEX = { value: mowTex };
export const U_MOWRECT = { value: new THREE.Vector4(MEADOW.cx, MEADOW.cz, MEADOW.w, MEADOW.h) };

// ---------- путь: штрихи букв в метрах (x вправо, z вниз = на юг), между штрихами — переезд с поднятой декой
const WORD = 'glean.', UNIT = .27, DECK = 1.0; // м на единицу шрифта, ширина деки
function buildPath() {
  const strokes = []; let pen = 0;
  for (const ch of WORD) { const g = SCRIPT[ch.charCodeAt(0) - 33]; let mxx = -1e9;
    for (const part of g[0].split('M').filter(Boolean)) { const pts = part.replace('L', ' ').trim().split(/\s+/).map(p => p.split(',').map(Number));
      strokes.push(pts.map(([x, y]) => [x + pen, y])); pts.forEach(([x]) => mxx = Math.max(mxx, x)); }
    pen += mxx - .5 + (ch === 'n' ? 2.5 : .8); }
  // центрирование: ширина pen, высота 1..34 (базовая линия 22)
  const ox = -pen / 2, oy = -17;
  const segs = []; // {a:[x,z], b:[x,z], cut}
  let prev = null;
  for (const s of strokes) { const P = s.map(([x, y]) => [MEADOW.cx + (x + ox) * UNIT, MEADOW.cz + (y + oy) * UNIT]);
    if (prev) segs.push({ a: prev, b: P[0], cut: false });
    for (let i = 1; i < P.length; i++) segs.push({ a: P[i - 1], b: P[i], cut: true }); prev = P[P.length - 1]; }
  // сгладить: каждый сегмент → подточки (Catmull-Rom внутри штриха)
  let len = 0; for (const s of segs) { s.l0 = len; s.len = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]); len += s.len; }
  return { segs, len };
}
export const PATH = buildPath();
// въезд на поляну: трактор приезжает слева к началу первого штриха
export function pathAt(s) { // s в метрах вдоль пути → {x, z, ang, cut}
  const S = PATH.segs; s = clamp(s, 0, PATH.len - 1e-4);
  let i = 0; while (i < S.length - 1 && S[i].l0 + S[i].len < s) i++;
  const g = S[i], k = g.len > 0 ? (s - g.l0) / g.len : 0;
  return { x: lerp(g.a[0], g.b[0], k), z: lerp(g.a[1], g.b[1], k), ang: Math.atan2(g.b[0] - g.a[0], g.b[1] - g.a[1]), cut: g.cut, i };
}
// сглаженный курс: средний по окну пути (без рывков на изломах)
export function heading(s, win = 1.6) { let sx = 0, sz = 0; for (let k = -3; k <= 3; k++) { const p = pathAt(s + k * win / 3); sx += Math.sin(p.ang); sz += Math.cos(p.ang); } return Math.atan2(sx, sz); }

const W2P = (x, z) => [((x - MEADOW.cx) / MEADOW.w + .5) * MW, ((z - MEADOW.cz) / MEADOW.h + .5) * MH];
export function paintMow(s) { // нарисовать выкошенное до длины s
  mx.fillStyle = '#000'; mx.fillRect(0, 0, MW, MH);
  mx.strokeStyle = '#fff'; mx.lineCap = 'round'; mx.lineJoin = 'round'; mx.lineWidth = DECK / MEADOW.w * MW;
  for (const g of PATH.segs) { if (g.l0 >= s) break; if (!g.cut) continue; const k = clamp((s - g.l0) / g.len);
    const a = W2P(...g.a), b = W2P(lerp(g.a[0], g.b[0], k), lerp(g.a[1], g.b[1], k)); mx.beginPath(); mx.moveTo(...a); mx.lineTo(...b); mx.stroke(); }
  mowTex.needsUpdate = true;
}
paintMow(0);

// ---------- садовый трактор-газонокосилка (≈ 1,8 × 1,1 м): капот с решёткой и фарами, руль, сиденье, крылья, протекторы, дека, выброс травы
export const tractor = (() => {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const paint = mat('#2f8a3e', { r: .35, m: .25 }), yellow = mat('#f2c230', { r: .45 }), blk = mat('#191919', { r: .7 }), grey = mat('#5c6166', { r: .45, m: .6 }), chrome = mat('#d9dde0', { r: .2, m: 1 });
  // рама и дека
  body.add(at(mesh(new THREE.BoxGeometry(.62, .12, 1.6), grey), 0, .28, 0));
  const deck = mesh(new THREE.CylinderGeometry(.58, .6, .16, 28), grey); deck.scale.set(1.0, 1, .75); body.add(at(deck, 0, .17, -.05));
  body.add(at(mesh(new THREE.BoxGeometry(.28, .12, .34), grey), .68, .18, -.05)); // выбросной лоток справа
  // капот: скруглённый, наклон вперёд
  const hood = mesh(new THREE.CapsuleGeometry(.3, .55, 6, 16), paint); hood.rotation.x = Math.PI / 2; hood.scale.set(1.0, 1, .72); body.add(at(hood, 0, .58, -.48));
  body.add(at(mesh(new THREE.BoxGeometry(.5, .26, .06), blk), 0, .54, -.93)); // решётка
  for (let i = 0; i < 5; i++) body.add(at(mesh(new THREE.BoxGeometry(.44, .018, .02), grey), 0, .45 + i * .045, -.965));
  for (const s of [-1, 1]) { const l = mesh(new THREE.CylinderGeometry(.05, .05, .04, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.5, 1.2), toneMapped: false })); l.rotation.x = Math.PI / 2; body.add(at(l, .16 * s, .66, -.9)); }
  for (const s of [-1, 1]) body.add(at(mesh(new THREE.BoxGeometry(.012, .05, .9), yellow), .3 * s, .6, -.48)); // полосы
  // приборная стойка, руль
  body.add(at(mesh(new THREE.BoxGeometry(.42, .32, .18), paint), 0, .72, -.05));
  const col = mesh(new THREE.CylinderGeometry(.02, .02, .42, 8), blk); col.rotation.x = -.5; body.add(at(col, 0, .95, -.02));
  const wheel = mesh(new THREE.TorusGeometry(.15, .018, 8, 24), blk); wheel.rotation.x = Math.PI / 2 - .5; body.add(at(wheel, 0, 1.14, .08));
  // крылья, сиденье со спинкой, подножки
  for (const s of [-1, 1]) { const f = mesh(new THREE.CylinderGeometry(.36, .36, .26, 20, 1, false, 0, Math.PI), paint); f.rotation.z = Math.PI / 2; f.rotation.y = Math.PI / 2; body.add(at(f, .38 * s, .42, .52)); }
  body.add(at(mesh(new THREE.BoxGeometry(.7, .06, .48), paint), 0, .66, .52));
  body.add(at(mesh(new THREE.BoxGeometry(.4, .09, .36), blk), 0, .74, .5), at(mesh(new THREE.BoxGeometry(.42, .34, .08), blk), 0, .92, .7));
  for (const s of [-1, 1]) body.add(at(mesh(new THREE.BoxGeometry(.16, .03, .5), blk), .34 * s, .34, .05));
  const ex = mesh(new THREE.CylinderGeometry(.025, .025, .22, 8), chrome); body.add(at(ex, -.24, .86, -.18));
  // колёса: протектор — грани по ободу
  const wheels = [];
  const mkWheel = (r, w) => { const W = new THREE.Group(); const tire = mesh(new THREE.CylinderGeometry(r, r, w, 28), blk); tire.rotation.z = Math.PI / 2; W.add(tire);
    const rim = mesh(new THREE.CylinderGeometry(r * .55, r * .55, w + .01, 18), yellow); rim.rotation.z = Math.PI / 2; W.add(rim);
    const lugs = new THREE.InstancedMesh(new THREE.BoxGeometry(w * .9, .03, .05), blk, 22); const m = new THREE.Matrix4();
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.28; m.makeRotationX(a).setPosition(0, Math.cos(a) * r, Math.sin(a) * r); lugs.setMatrixAt(i, m); } lugs.castShadow = true; W.add(lugs);
    return W; };
  for (const [x, z, r, w] of [[-.42, .52, .3, .22], [.42, .52, .3, .22], [-.36, -.68, .19, .14], [.36, -.68, .19, .14]]) { const W = mkWheel(r, w); W.position.set(x, r, z); W.userData.r = r; body.add(W); wheels.push(W); }
  g.userData = { body, wheels, deck };
  scene.add(g); g.visible = false; return g;
})();

// ---------- обрезки травы: зелёные частицы из лотка + выхлоп
const NCL = 500; const clGeo = new THREE.BufferGeometry(); const clPos = new Float32Array(NCL * 3); clGeo.setAttribute('position', new THREE.BufferAttribute(clPos, 3));
const clTex = canvasTex(32, 32, (x, w) => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(16, 16, 14, 5, .6, 0, 6.28); x.fill(); });
export const clippings = new THREE.Points(clGeo, new THREE.PointsMaterial({ size: .09, map: clTex, alphaTest: .4, color: '#7fae3a' }));
clippings.frustumCulled = false; scene.add(clippings);
// emit(t): выброс за последние 0,8 с по истории положения (функция posAt(t) → {x,z,ang,cut})
export function updateClippings(t, posAt, on) {
  let n = 0;
  if (on) for (let i = 0; i < NCL; i++) { const age = (i / NCL) * .8; const t0 = t - age; const p = posAt(t0); if (!p || !p.cut) { clPos[i * 3 + 1] = -99; continue; }
    const h1 = hash(i * 1.7 + Math.floor(t0 * 30)), h2 = hash(i * 3.3), h3 = hash(i * 5.9);
    const side = [-Math.cos(p.ang), Math.sin(p.ang)]; // вправо от курса (там лоток)
    const v = 2.2 + h1 * 1.5; const ox = p.x + side[0] * .7, oz = p.z + side[1] * .7;
    clPos[i * 3] = ox + side[0] * v * age + (h2 - .5) * .6 * age; clPos[i * 3 + 2] = oz + side[1] * v * age + (h3 - .5) * .6 * age;
    clPos[i * 3 + 1] = Math.max(.02, .2 + 1.6 * age - 5 * age * age); n++; }
  else for (let i = 0; i < NCL; i++) clPos[i * 3 + 1] = -99;
  clGeo.attributes.position.needsUpdate = true;
}
// поставить трактор: s — длина пути, t — время (для колёс и вибрации)
export function placeTractor(x, z, ang, t, speed = 1, deckDown = true) {
  tractor.position.set(x, 0, z); tractor.rotation.y = ang + Math.PI; // модель смотрит в −z; ang — курс по +z
  const u = tractor.userData; u.body.position.y = Math.sin(t * 38) * .006 * speed; u.body.rotation.z = Math.sin(t * 23) * .006 * speed;
  u.wheels.forEach(W => W.rotation.x = -t * speed * 2.2 / W.userData.r); u.deck.position.y = deckDown ? .17 : .25;
}
