// Люди: голова-скульпт (сфера + черты лица), глаза (радужка, влажная роговица, веки), волосы, рука с пальцами,
// тело-торс для сидячей позы. Лица — только в полосах света и крупно; в общих планах тела под одеялом.
import { THREE, scene, canvasTex, noiseTex, clamp, lerp, V3, h1, sm } from './core.js';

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

// ===== МАКРО-ГЛАЗ: реальный масштаб (r = 12 мм), веко-оболочка с порами, ресницы, моргание =====
function irisTex(c1, c2) {
  return canvasTex(1024, 512, (g, w, h) => {
    const P = .055, I = .155, L = .175; // доли высоты: зрачок, радужка, лимб
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#000'); gr.addColorStop(P, '#000'); gr.addColorStop(P + .006, c1); gr.addColorStop((P + I) / 2, c2); gr.addColorStop(I, c1); gr.addColorStop(L - .008, '#1a120c'); gr.addColorStop(L + .01, '#bfb0a2'); gr.addColorStop(.5, '#b9a597'); gr.addColorStop(.85, '#c9a99c'); gr.addColorStop(1, '#a87a70');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const x = h1(i) * w, y0 = h * (P + .004 + h1(i + 3) * .03), y1 = h * (I - h1(i + 4) * .03); g.strokeStyle = `rgba(${h1(i + 1) > .55 ? '235,200,150' : '15,8,4'},${.06 + h1(i + 2) * .18})`; g.lineWidth = .5 + h1(i + 5) * 1.5; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + (h1(i + 6) - .5) * 14, (y0 + y1) / 2, x + (h1(i + 7) - .5) * 10, y1); g.stroke(); }
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(10,5,2,${.15 + h1(i + 9) * .2})`; g.beginPath(); g.ellipse(h1(i + 11) * w, h * (P + .03 + h1(i + 12) * .06), 4 + h1(i) * 8, 2 + h1(i + 1) * 4, 0, 0, 7); g.fill(); } // крипты
    g.fillStyle = 'rgba(200,140,60,.18)'; g.fillRect(0, h * (P + .006), w, h * .02); // ободок у зрачка
    for (let i = 0; i < 160; i++) { let x = h1(i + 50) * w, y = h * (.55 + h1(i + 51) * .45); g.strokeStyle = `rgba(${140 + h1(i) * 50},${20 + h1(i + 3) * 20},${25},${.18 + h1(i + 52) * .3})`; g.lineWidth = .4 + h1(i) * 1.3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (h1(i * 9 + k) - .5) * 30; y -= 6 + h1(i * 7 + k) * 13; g.lineTo(x, y); if (y < h * .2) break; } g.stroke(); }
  });
}
const poreT = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40000; i++) { const x = h1(i * 1.3) * w, y = h1(i * 2.7) * h, r = .4 + h1(i * 3.1) * .9; g.fillStyle = `rgba(0,0,0,${.12 + h1(i) * .2})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(0,0,0,${.05 + h1(i + 7) * .08})`; g.lineWidth = .7; const y = h1(i + 3) * h, x = h1(i + 5) * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 + h1(i) * 80, y + (h1(i + 1) - .5) * 10); g.stroke(); } // морщинки
}, false);
const skinColT = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#c99a86'; g.fillRect(0, 0, w, h);
  const rg = g.createRadialGradient(w / 2, h / 2, 30, w / 2, h / 2, 170); rg.addColorStop(0, 'rgba(170,70,70,.55)'); rg.addColorStop(1, 'rgba(170,70,70,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, h); // покраснение у век
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${120 + h1(i) * 60},${60 + h1(i + 1) * 30},${50},${.03 + h1(i + 2) * .04})`; g.beginPath(); g.arc(h1(i + 3) * w, h1(i + 4) * h, 1 + h1(i + 5) * 4, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(90,30,40,.12)'; for (let i = 0; i < 40; i++) { g.lineWidth = .6; let x = h1(i + 20) * w, y = h1(i + 21) * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (h1(i * 6 + k) - .5) * 30; y += (h1(i * 5 + k) - .5) * 30; g.lineTo(x, y); } g.stroke(); }
});
export function makeMacroEye(o = {}) {
  const r = .012, A = .0155, root = new THREE.Group();
  const eyeM = new THREE.MeshPhysicalMaterial({ map: irisTex(o.iris?.[0] || '#3a2616', o.iris?.[1] || '#7a5534'), roughness: .3, clearcoat: 1, clearcoatRoughness: .0, envMap: o.env || null, envMapIntensity: 2.2, sheen: .2 });
  eyeM.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vEP;\nvoid main() { vEP = position / 0.012;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying vec3 vEP;\nvoid main() {').replace('#include <map_fragment>', `#include <map_fragment>
      diffuseColor.rgb *= mix(.25, 1., smoothstep(.55, .97, vEP.z)) * mix(.45, 1., smoothstep(.75, .25, vEP.y));`); };
  const eye = new THREE.Mesh(new THREE.SphereGeometry(r, 96, 64).rotateX(Math.PI / 2), eyeM);
  const eyePiv = new THREE.Group(); eyePiv.add(eye); root.add(eyePiv);
  // роговица — прозрачный бугорок с бликами
  const corG = new THREE.SphereGeometry(r * .62, 64, 24, 0, Math.PI * 2, 0, .9).rotateX(Math.PI / 2); corG.translate(0, 0, r * .45);
  const cor = new THREE.Mesh(corG, new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .06, roughness: 0, clearcoat: 1, clearcoatRoughness: 0, envMap: o.env || null, envMapIntensity: 5, depthWrite: false }));
  eye.add(cor);
  // кожа вокруг: сетка, высота пересчитывается от раскрытия век
  const NX = 200, NY = 150, sg = new THREE.PlaneGeometry(.15, .11, NX, NY), SP = sg.attributes.position, base = SP.array.slice();
  const skinM = new THREE.MeshPhysicalMaterial({ map: skinColT, bumpMap: poreT, bumpScale: 2.2, roughnessMap: poreT, roughness: .48, sheen: .5, sheenColor: new THREE.Color(0xff9c88), sheenRoughness: .45, clearcoat: .04, clearcoatRoughness: .5, side: THREE.DoubleSide });
  if (o.tone) skinM.color.set(o.tone);
  const LU = { uOp: { value: 1 } };
  skinM.onBeforeCompile = sh => { sh.uniforms.uOp = LU.uOp;
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec2 vLoc;\nvoid main() { vLoc = position.xy;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', `varying vec2 vLoc; uniform float uOp;
      float tp(float x){ float f=max(0.,1.-pow(x/${A},2.)); return -.0012+uOp*.0088*pow(f,.75)+x*.03; }
      float bt(float x){ float f=max(0.,1.-pow(x/${A},2.)); return -.0012-(.0028+uOp*.0018)*pow(f,.9)+x*.02; }
      void main() {`).replace('#include <map_fragment>', `#include <map_fragment>
      { float x=vLoc.x, y=vLoc.y; float yt=tp(x), yb=bt(x);
        if(abs(x)<${A} && y<yt && y>yb) discard;
        float e=min(abs(y-yt),abs(y-yb)); float rim=abs(x)<${A}*1.02 ? smoothstep(.0012,.0,e) : 0.;
        diffuseColor.rgb=mix(diffuseColor.rgb, vec3(.09,.03,.03), rim*.8);
        float far=smoothstep(.03,.07,length(vec2(x,y*1.3))); diffuseColor.rgb*=1.-far*.75; }`);
  };
  const skin = new THREE.Mesh(sg, skinM); skin.castShadow = skin.receiveShadow = true; root.add(skin);
  // ресницы: инстансы изогнутой ворсинки
  const lashG = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(0, .0013, .0012), V3(0, .0026, .0018), V3(0, .0037, .0015), V3(0, .0044, .0009)]), 8, .00008, 4);
  const lashM = new THREE.MeshStandardMaterial({ color: 0x0a0605, roughness: .5 });
  const NU = 130, NL = 60; const lashU = new THREE.InstancedMesh(lashG, lashM, NU), lashL = new THREE.InstancedMesh(lashG, lashM, NL); root.add(lashU, lashL);
  const top = (x, op) => { const f = Math.max(0, 1 - (x / A) ** 2); return -.0012 + op * .0088 * Math.pow(f, .75) + x * .03; };
  const bot = (x, op) => { const f = Math.max(0, 1 - (x / A) ** 2); return -.0012 - (.0028 + op * .0018) * Math.pow(f, .9) + x * .02; };
  const R2 = r + .0011;
  const height = (x, y, op) => {
    const d2 = x * x + y * y, d = Math.sqrt(d2);
    let z = r * .6 + (R2 - r * .6) * Math.exp(-((d / (r * .85)) ** 2));
    if (d < R2) z = Math.max(z, Math.sqrt(R2 * R2 - d2));
    z += .0035 * Math.exp(-(((y - .017) / .006) ** 2)) * Math.exp(-((x / .03) ** 2));   // надбровье
    z -= .0018 * Math.exp(-(((y + .016) / .006) ** 2)) * Math.exp(-((x / .025) ** 2));  // под глазом
    z -= Math.abs(x) * .04 * clamp((Math.abs(x) - .012) / .02);
    return z;
  };
  let lastOp = -1;
  function setOpen(op, t = 0) {
    if (Math.abs(op - lastOp) < 1e-4) return; lastOp = op;
    for (let i = 0; i < SP.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1]; const yt = top(x, op), yb = bot(x, op);
      let z = height(x, y, op);
      LU.uOp.value = op;
      if (Math.abs(x) < A * 1.05) { const e = Math.min(Math.abs(y - yt), Math.abs(y - yb)); z += .0007 * Math.exp(-(e * e) / .0000006); } // толщина кромки
      SP.setXYZ(i, x, y, z);
    }
    SP.needsUpdate = true; sg.computeVertexNormals();
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < NU; i++) { const x = -A * .95 + 2 * A * .95 * (i + h1(i) * .5) / NU, y = top(x, op); const z = height(x, y + .0004, op) + .0004; const f = Math.max(0, 1 - (x / A) ** 2);
      q.setFromEuler(new THREE.Euler(-.15 + (1 - op) * 1.7 - h1(i + 3) * .35, 0, -x * 40 + (h1(i + 1) - .5) * .5)); sc.set(1, .5 + .7 * Math.sqrt(f) + h1(i + 2) * .25, 1); m.compose(V3(x, y, z), q, sc); lashU.setMatrixAt(i, m); }
    for (let i = 0; i < NL; i++) { const x = -A * .85 + 2 * A * .85 * (i + h1(i + 40) * .5) / NL, y = bot(x, op); const z = height(x, y - .0004, op) + .0003; const f = Math.max(0, 1 - (x / A) ** 2);
      q.setFromEuler(new THREE.Euler(Math.PI - .4 - h1(i + 43) * .3, 0, x * 30)); sc.set(1, .3 + .3 * Math.sqrt(f), 1); m.compose(V3(x, y, z), q, sc); lashL.setMatrixAt(i, m); }
    lashU.instanceMatrix.needsUpdate = lashL.instanceMatrix.needsUpdate = true;
  }
  setOpen(1);
  return { root, eye, eyePiv, skin, setOpen, look(ax, ay) { eyePiv.rotation.set(-ay, ax, 0); }, r };
}
