// Существо: ~2,3 м, кости-веретёна со вздутыми суставами, рёбра, впалый живот, колени назад, пальцы ×1,5,
// вытянутый череп без носа, глазницы-ямы с мокрым чёрным блеском, нижняя челюсть открывается до груди.
import { THREE, scene, noiseTex, canvasTex, clamp, lerp, h1 } from './core.js';

const G = (x, s) => Math.exp(-(x * x) / (2 * s * s));
const skinT = noiseTex(256, 256, 5, 77, 90, 255);
const veinT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#888'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { let x = h1(i) * w, y = h1(i + 1) * h; g.strokeStyle = `rgba(40,40,40,${.3 + h1(i + 2) * .4})`; g.lineWidth = 1 + h1(i) * 1.5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (h1(i * 11 + k) - .5) * 30; y += 10 + h1(i * 5 + k) * 10; g.lineTo(x, y); } g.stroke(); } }, false);
export const cSkin = new THREE.MeshPhysicalMaterial({ color: 0x8c877c, roughness: .42, roughnessMap: skinT, bumpMap: veinT, bumpScale: 1.4, clearcoat: .35, clearcoatRoughness: .25, sheen: .4, sheenColor: new THREE.Color(0x9fb0a0) });
const black = new THREE.MeshBasicMaterial({ color: 0x000000 });
const wetBlack = new THREE.MeshPhysicalMaterial({ color: 0x020202, roughness: .05, clearcoat: 1, clearcoatRoughness: 0 });
const toothM = new THREE.MeshPhysicalMaterial({ color: 0xb8ad8e, roughness: .3, clearcoat: .6 });

// кость-веретено вдоль −y: тонкая середина, вздутые концы
function bone(len, r0, r1, knob = 1.5) {
  const pts = []; const N = 18;
  for (let i = 0; i <= N; i++) { const t = i / N; const r = lerp(r0, r1, t) * (1 + (knob - 1) * (G(t, .08) + G(t - 1, .08))) * (.8 + .2 * Math.sin(t * Math.PI)); pts.push(new THREE.Vector2(Math.max(r, .002), -t * len)); }
  pts[0].x = .001; pts[N].x = .001;
  const g = new THREE.LatheGeometry(pts, 20); const m = new THREE.Mesh(g, cSkin); m.castShadow = m.receiveShadow = true; return m;
}
const J = (par, x = 0, y = 0, z = 0) => { const j = new THREE.Group(); j.position.set(x, y, z); par.add(j); return j; };

function skull() {
  const g = new THREE.SphereGeometry(1, 160, 128), P = g.attributes.position, n = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) {
    n.fromBufferAttribute(P, i).normalize(); const { x, y, z } = n; const fr = Math.max(0, z);
    let d = 0;
    d -= .3 * G(Math.abs(x) - .36, .15) * G(y - .05, .13) * fr;             // глубокие глазницы
    d += .08 * G(y - .25, .06) * G(Math.abs(x) - .3, .22) * fr;            // надбровная дуга
    d -= .12 * G(Math.abs(x) - .55, .13) * G(y + .25, .16) * fr;           // впалые щёки
    d += .06 * G(Math.abs(x) - .6, .1) * G(y + .02, .08) * fr;             // скулы
    d -= .05 * G(Math.abs(x) - .06, .025) * G(y + .1, .06) * fr;           // щели вместо носа
    d += .03 * G(x, .5) * G(y - .75, .3);                                   // вытянутый купол
    if (y < -.3 && z > -.2) d -= .18 * clamp((-.3 - y) * 3, 0, 1);         // низ лица срезан (там челюсть)
    const v = n.clone().multiplyScalar(1 + d); v.x *= .095; v.y *= .16; v.z *= .12;
    P.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, cSkin); m.castShadow = m.receiveShadow = true; return m;
}
function teeth(n, w, len, par, y, z, down) {
  for (let i = 0; i < n; i++) { const t = i / (n - 1) - .5; const c = new THREE.Mesh(new THREE.ConeGeometry(.0045, len * (.7 + h1(i * 3) * .6), 6), toothM); c.position.set(t * w, y, z - t * t * .12); c.rotation.x = down ? Math.PI : 0; c.rotation.z = (h1(i) - .5) * .25; par.add(c); }
}

export function makeCreature() {
  const root = new THREE.Group(); scene.add(root);
  const hips = J(root, 0, 1.12, 0);
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(.1, 32, 20), cSkin); pelvis.scale.set(1.0, .6, .6); pelvis.castShadow = true; hips.add(pelvis);
  const spine = J(hips, 0, .05, 0);
  // торс: вытянутый, впалая талия, рёбра (тело вращения)
  const prof = [[0, .0], [.1, .02], [.085, .14], [.07, .26], [.09, .36], [.12, .44], [.135, .54], [.14, .62], [.12, .68], [.0, .7]].map(([r, y]) => new THREE.Vector2(r, y));
  const tg = new THREE.LatheGeometry(prof, 40); const tp = tg.attributes.position, n = new THREE.Vector3();
  for (let i = 0; i < tp.count; i++) { n.fromBufferAttribute(tp, i); const ang = Math.atan2(n.x, n.z); let r = 1;
    if (n.y > .34 && n.y < .64) r += .07 * Math.max(0, Math.sin(n.y * 95)) * Math.max(0, Math.cos(ang) * .5 + .6);
    if (Math.abs(ang) > 2.7) r += .05 * Math.max(0, Math.sin(n.y * 120));
    tp.setXYZ(i, n.x * r, n.y, n.z * r * .62); }
  tg.computeVertexNormals(); const torso = new THREE.Mesh(tg, cSkin); torso.castShadow = torso.receiveShadow = true; spine.add(torso);
  const chest = J(spine, 0, .62, 0);
  const neck = J(chest, 0, 0, 0);
  const headJ = J(chest, 0, .3, 0);
  const sk = null, jaw = null; // голова — скан (scan.js), крепится к headJ в main.js
  // руки
  const arms = [-1, 1].map(s => {
    const sh = J(chest, s * .165, .06, -.02);
    const up = J(sh); up.add(bone(.44, .028, .024, 1.6));
    const el = J(up, 0, -.44, 0); el.add(bone(.47, .022, .017, 1.5));
    const wr = J(el, 0, -.47, 0);
    const palm = new THREE.Mesh(new THREE.BoxGeometry(.05, .085, .018), cSkin); palm.position.y = -.04; palm.castShadow = true; wr.add(palm);
    const fingers = [];
    [-.021, -.007, .007, .021, -.03].forEach((x, i) => {
      let par = J(wr, x, i === 4 ? -.03 : -.085, 0); if (i === 4) par.rotation.z = s * .6; const segs = [];
      for (let k = 0; k < 3; k++) { const l = (i === 4 ? .05 : .075) * [1, .85, .7][k]; const j = J(par); j.add(bone(l, .0065 - k * .001, .005 - k * .001, 1.4)); segs.push(j); par = J(j, 0, -l, 0); }
      const nail = new THREE.Mesh(new THREE.ConeGeometry(.003, .016, 5), toothM); nail.rotation.x = Math.PI; nail.position.y = -.006; par.add(nail);
      fingers.push(segs);
    });
    return { sh, up, el, wr, fingers };
  });
  // ноги (колено назад)
  const legs = [-1, 1].map(s => {
    const hp = J(hips, s * .08, -.03, 0);
    const th = J(hp); th.add(bone(.56, .04, .03, 1.5));
    const kn = J(th, 0, -.56, 0); kn.add(bone(.56, .028, .02, 1.6));
    const an = J(kn, 0, -.56, 0); const ft = bone(.2, .022, .012, 1.3); ft.rotation.x = -Math.PI / 2; an.add(ft);
    return { hp, th, kn, an };
  });
  return { root, hips, spine, chest, neck, headJ, jaw, arms, legs, sk };
}

// p: pos, yaw, tilt (наклон головы набок), pitch, jaw 0..1, crouch 0..1, reach 0..1 (руки вперёд), lean, curl, t (время для дрожи)
export function poseCreature(c, p) {
  const t = p.t || 0, tw = (k, f) => Math.sin(t * f + k) * .5 + Math.sin(t * f * 2.7 + k * 3) * .5;
  c.root.position.copy(p.pos); c.root.rotation.set(0, p.yaw || 0, 0);
  const cr = p.crouch || 0;
  c.hips.position.y = lerp(1.12, .42, cr); c.hips.rotation.x = lerp(0, .5, cr);
  c.spine.rotation.x = (p.lean || 0) + lerp(.12, .55, cr); c.spine.rotation.z = .04 * tw(1, 1.3);
  c.chest.rotation.x = lerp(.15, .3, cr);
  c.neck.rotation.x = (p.neck ?? .35) + lerp(0, .5, cr);

  if (c.face) { c.face.jaw(p.jaw || 0); c.face.tilt(clamp((p.tilt ?? 1.15) / 1.15, 0, 1.3)); c.face.head.rotation.set((p.pitch || 0) * .5 + .05 * tw(3, 5) * (p.twitch || 0), p.turn || 0, 0); }
  const rc = p.reach || 0;
  c.arms.forEach((a, i) => { const s = i ? 1 : -1;
    a.sh.rotation.set(lerp(.1, -1.2, rc) - cr * .4, 0, s * lerp(.12, .25, rc));
    a.el.rotation.set(lerp(-.15, -.35, rc) - cr * .9, 0, 0); a.wr.rotation.set(lerp(.1, .6, rc), 0, 0);
    a.fingers.forEach((f, k) => f.forEach((j, q) => j.rotation.x = -(p.curl ?? .25) * (q + 1) * .35 - .05 * tw(k + i * 5, 2)));
  });
  c.legs.forEach((l, i) => { const s = i ? 1 : -1;
    l.hp.rotation.set(lerp(.05, -1.9, cr), 0, s * lerp(.04, .5, cr)); l.th.rotation.set(0, 0, 0);
    l.kn.rotation.x = lerp(-.12, 2.4, cr) * (cr > 0 ? 1 : 1); l.an.rotation.x = lerp(.15, -.6, cr);
  });
}
