// Люди: голова-скульпт (сфера + черты лица), глаза (радужка, влажная роговица, веки), волосы, рука с пальцами,
// тело-торс для сидячей позы. Лица — только в полосах света и крупно; в общих планах тела под одеялом.
import { THREE, scene, canvasTex, noiseTex, clamp, lerp, V3, h1 } from './core.js';

const G = (x, s) => Math.exp(-(x * x) / (2 * s * s));
// черты на единичной сфере: n — нормаль (x вправо, y вверх, z вперёд), возвращает смещение по радиусу
function faceDisp(n, f) {
  const { x, y, z } = n; const fr = Math.max(0, z);
  let d = 0;
  d += -.07 * G(x - .36, .13) * G(y - .1, .1) * fr - .07 * G(x + .36, .13) * G(y - .1, .1) * fr;        // глазницы
  d += .045 * G(y - .27, .06) * G(Math.abs(x) - .3, .2) * fr;                                             // надбровья
  const nose = G(x, .075 + (.2 - y) * .12) * clamp((.24 - y) / .4, 0, 1) * G(y + .1, .2) * fr;           // нос
  d += (f.female ? .17 : .21) * nose * Math.pow(fr, 2);
  d += .035 * (G(x - .09, .04) + G(x + .09, .04)) * G(y + .14, .04) * fr;                                 // крылья носа
  d += .045 * G(Math.abs(x) - .52, .14) * G(y + .02, .12) * fr;                                           // скулы
  d += -.03 * G(Math.abs(x) - .45, .12) * G(y + .3, .12) * fr * (f.gaunt || 1);                         // щёки
  d += (f.female ? .055 : .04) * G(x, .17) * G(y + .36, .035) * fr;                                      // верхняя губа
  d += (f.female ? .05 : .035) * G(x, .15) * G(y + .45, .04) * fr;                                       // нижняя губа
  d += -.022 * G(x, .2) * G(y + .405, .012) * fr;                                                         // щель рта
  d += .05 * G(x, .16) * G(y + .66, .09) * fr;                                                            // подбородок
  return d;
}
const skinT = noiseTex(256, 256, 6, 21, 120, 255);
export function skinMat(tone = 0xb88a72) { return new THREE.MeshPhysicalMaterial({ color: tone, roughness: .5, roughnessMap: skinT, bumpMap: skinT, bumpScale: .5, sheen: .35, sheenColor: new THREE.Color(0xff9a80), sheenRoughness: .5, clearcoat: .08 }); }

// радужка/белок на текстуре сферы (полюс = зрачок)
function eyeTex(iris) {
  return canvasTex(512, 256, (g, w, h) => {
    const sc = g.createLinearGradient(0, 0, 0, h); sc.addColorStop(0, '#000'); sc.addColorStop(.06, '#000'); sc.addColorStop(.065, iris[0]); sc.addColorStop(.13, iris[1]); sc.addColorStop(.17, '#2a1a10'); sc.addColorStop(.19, '#d9d0c6'); sc.addColorStop(.5, '#cdbfb5'); sc.addColorStop(1, '#a07070');
    g.fillStyle = sc; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 380; i++) { const x = h1(i) * w; g.strokeStyle = `rgba(${h1(i + 1) > .5 ? '255,220,180' : '20,10,5'},${.15 + h1(i + 2) * .25})`; g.lineWidth = 1 + h1(i + 3) * 2; g.beginPath(); g.moveTo(x, h * .065); g.lineTo(x + (h1(i + 4) - .5) * 8, h * .165); g.stroke(); }
    for (let i = 0; i < 70; i++) { let x = h1(i + 50) * w, y = h * (.6 + h1(i + 51) * .4); g.strokeStyle = `rgba(150,20,20,${.25 + h1(i + 52) * .35})`; g.lineWidth = .6 + h1(i) * 1.2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (h1(i * 9 + k) - .5) * 26; y -= 8 + h1(i * 7 + k) * 14; g.lineTo(x, y); } g.stroke(); }
  });
}
export function makeEye(r, iris, env) {
  const g = new THREE.SphereGeometry(r, 64, 48); g.rotateX(Math.PI / 2);
  const mat = new THREE.MeshPhysicalMaterial({ map: eyeTex(iris), roughness: .35, clearcoat: 1, clearcoatRoughness: .02, envMap: env || null, envMapIntensity: 2.5 });
  const m = new THREE.Mesh(g, mat);
  const cor = new THREE.Mesh(new THREE.SphereGeometry(r * .55, 48, 24, 0, Math.PI * 2, 0, Math.PI * .32), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .12, roughness: 0, clearcoat: 1, envMap: env || null, envMapIntensity: 4 }));
  cor.geometry.rotateX(Math.PI / 2); cor.position.z = r * .5; m.add(cor);
  return m;
}
// веко: сферическая шапка чуть больше глаза, вращается вокруг оси x
function lidGeom(r, upper) { return new THREE.SphereGeometry(r * 1.13, 48, 16, 0, Math.PI * 2, upper ? 0 : Math.PI / 2, Math.PI / 2); }

// --- голова ---
export function makeHead(o = {}) {
  const f = { female: !!o.female, gaunt: o.gaunt || 1 };
  const R = .1, g = new THREE.SphereGeometry(1, 192, 160), P = g.attributes.position, n = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) {
    n.fromBufferAttribute(P, i).normalize();
    let rr = 1 + faceDisp(n, f);
    const v = n.clone().multiplyScalar(rr);
    v.x *= .78 * (n.y < 0 ? 1 - .26 * Math.pow(-n.y, 1.6) * (f.female ? 1.1 : .9) : 1); v.y *= 1.12; v.z *= .98 - (n.z < 0 ? .05 : 0);
    if (n.y < -.55) v.z += .03 * (-n.y - .55);
    P.setXYZ(i, v.x * R, v.y * R, v.z * R);
  }
  g.computeVertexNormals();
  const skin = skinMat(o.tone);
  const head = new THREE.Group();
  const mesh = new THREE.Mesh(g, skin); mesh.castShadow = mesh.receiveShadow = true; head.add(mesh);
  // уши
  [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(.03, 16, 12), skin); e.scale.set(.35, 1, .7); e.position.set(s * .077, .0, -.005); e.castShadow = true; head.add(e); });
  // шея
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.045, .055, .16, 24), skin); neck.position.set(0, -.13, -.02); neck.rotation.x = .25; neck.castShadow = true; head.add(neck);
  // глаза
  const er = .0122, eyes = [], lids = [];
  [-1, 1].forEach(s => {
    const pivot = new THREE.Group(); pivot.position.set(s * .03, .011, .0765); head.add(pivot);
    const e = makeEye(er, o.iris || ['#3d2a1c', '#6b4a30'], o.env); pivot.add(e); eyes.push(e);
    const up = new THREE.Mesh(lidGeom(er, true), skin), lo = new THREE.Mesh(lidGeom(er, false), skin); up.castShadow = lo.castShadow = false;
    pivot.add(up, lo); lids.push({ up, lo });
  });
  // брови
  const browM = new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 1 });
  [-1, 1].forEach(s => { const b = new THREE.Mesh(new THREE.CapsuleGeometry(.0035, .028, 4, 8), browM); b.rotation.z = Math.PI / 2 + s * .12; b.position.set(s * .034, .033, .086); head.add(b); });
  // волосы
  const hairT = canvasTex(256, 256, (gg, w, h) => { gg.fillStyle = '#100a07'; gg.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { gg.strokeStyle = `rgba(${60 + h1(i) * 40},${40 + h1(i) * 25},20,.35)`; const x = h1(i * 3) * w; gg.beginPath(); gg.moveTo(x, 0); gg.bezierCurveTo(x + 10, h * .3, x - 10, h * .6, x + (h1(i) - .5) * 30, h); gg.stroke(); } });
  const hairM = new THREE.MeshStandardMaterial({ map: hairT, roughness: .55, color: 0xffffff, side: THREE.DoubleSide });
  const capG = new THREE.SphereGeometry(1, 64, 48, 0, Math.PI * 2, 0, Math.PI * (o.female ? .62 : .5)); const cp = capG.attributes.position;
  for (let i = 0; i < cp.count; i++) { n.fromBufferAttribute(cp, i); const fr = Math.max(0, n.z) * Math.max(0, n.y - .3); cp.setXYZ(i, n.x * .084, n.y * .118 + .006, n.z * .102 - fr * .01 - .004); }
  capG.computeVertexNormals();
  const cap = new THREE.Mesh(capG, hairM); cap.rotation.x = -.35; cap.position.set(0, .004, -.008); cap.castShadow = true; head.add(cap);
  let spread = null;
  if (o.female) { // длинные волосы, рассыпанные по подушке (плоскость с прядями)
    const sg = new THREE.PlaneGeometry(.34, .36, 30, 30); const sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, Math.sin(sp.getX(i) * 30) * .006 + h1(i) * .004);
    sg.computeVertexNormals(); spread = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ map: hairT, roughness: .6, transparent: true, alphaMap: canvasTex(128, 128, (gg, w, h) => { const r = gg.createRadialGradient(w / 2, h * .35, 5, w / 2, h * .4, w * .55); r.addColorStop(0, '#fff'); r.addColorStop(.7, '#bbb'); r.addColorStop(1, '#000'); gg.fillStyle = r; gg.fillRect(0, 0, w, h); }, false), side: THREE.DoubleSide }));
    spread.position.set(0, .05, -.1); spread.rotation.x = -1.2; head.add(spread);
  }
  return { head, mesh, eyes, lids, skin, hairM, spread, look(ax, ay) { eyes.forEach(e => e.rotation.set(-ay, ax, 0)); }, open(k, kl = 1) {
    lids.forEach(l => { l.up.rotation.x = lerp(.4, -.62, k); l.lo.rotation.x = lerp(.28, .6, Math.min(k, kl)); });
  } };
}

// --- кисть с пальцами (для крупного «пошевелить пальцем») ---
export function makeHand(tone) {
  const skin = skinMat(tone), hand = new THREE.Group(), fingers = [];
  const palm = new THREE.Mesh(new THREE.BoxGeometry(.085, .022, .095, 4, 2, 4), skin); palm.geometry.translate(0, 0, .0475); palm.castShadow = palm.receiveShadow = true; hand.add(palm);
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(.03, .034, .14, 20), skin); wrist.rotation.x = Math.PI / 2; wrist.position.z = -.06; wrist.scale.set(1.25, 1, .7); hand.add(wrist);
  const L = [.045, .052, .055, .05, .038];
  [-.032, -.012, .009, .029, -.05].forEach((x, i) => {
    let par = new THREE.Group(); par.position.set(x, 0, i === 4 ? .02 : .095); if (i === 4) par.rotation.y = -.7; hand.add(par); const segs = [];
    for (let k = 0; k < 3; k++) { const l = L[i] * [.45, .32, .26][k]; const s = new THREE.Mesh(new THREE.CapsuleGeometry(.0085 - k * .001, l, 4, 10), skin); s.rotation.x = Math.PI / 2; s.position.z = l / 2; s.castShadow = true; const j = new THREE.Group(); j.add(s); par.add(j); segs.push(j); const nx = new THREE.Group(); nx.position.z = l; j.add(nx); par = nx; }
    fingers.push(segs);
  });
  return { hand, fingers, curl(i, a) { fingers[i].forEach((j, k) => j.rotation.x = a * (k ? 1.1 : .8)); } };
}

// --- тело для сидячих/лежачих планов: торс в футболке, плечи, руки ---
export function makeBody(shirt = 0x2b3038, tone) {
  const g = new THREE.Group(), cloth = new THREE.MeshStandardMaterial({ color: shirt, roughness: .95 }), skin = skinMat(tone);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.16, .34, 8, 24), cloth); torso.scale.set(1.15, 1, .65); torso.castShadow = torso.receiveShadow = true; g.add(torso);
  const arms = [-1, 1].map(s => { const sh = new THREE.Group(); sh.position.set(s * .2, .2, 0); g.add(sh);
    const up = new THREE.Mesh(new THREE.CapsuleGeometry(.045, .24, 6, 16), cloth); up.position.y = -.14; up.castShadow = true; sh.add(up);
    const el = new THREE.Group(); el.position.y = -.28; sh.add(el); const fo = new THREE.Mesh(new THREE.CapsuleGeometry(.036, .24, 6, 16), skin); fo.position.y = -.13; fo.castShadow = true; el.add(fo);
    return { sh, el }; });
  return { g, torso, arms };
}
