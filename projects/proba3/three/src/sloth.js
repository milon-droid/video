// Ленивец кодом: пушистое тело (смещённые вершины = клочки шерсти), маска морды с тёмными полосами у глаз, улыбка,
// длинные лапы с когтями. Лапы — двухзвенный IK к точкам хвата на стволе, походка «по диагонали».
import { THREE, scene, mat, mesh, canvasTex, rng, fbm2, clamp, lerp } from './core.js';
import { R, trunkX } from './jungle.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const furTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#8a7860'; x.fillRect(0, 0, w, h); const r = rng(3);
  for (let i = 0; i < 5000; i++) { const v = r(); const c = v < .5 ? [150, 130, 100] : v < .8 ? [95, 82, 62] : [120, 128, 88]; x.strokeStyle = `rgba(${c},${.25 + r() * .35})`; x.lineWidth = 1 + r() * 2.5;
    const px = r() * w, py = r() * h, a = Math.PI / 2 + (r() - .5) * .6, L = 6 + r() * 16; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke(); }
  for (let i = 0; i < 18; i++) { x.fillStyle = 'rgba(110,130,70,.18)'; x.beginPath(); x.ellipse(r() * w, r() * h, 30 + r() * 60, 20 + r() * 40, r() * 3, 0, 6.28); x.fill(); } });
furTex.wrapS = furTex.wrapT = THREE.RepeatWrapping;
const fur = new THREE.MeshStandardMaterial({ map: furTex, bumpMap: furTex, bumpScale: 3, roughness: 1, color: '#d8ccb6' });
const face = new THREE.MeshStandardMaterial({ map: furTex, roughness: 1, color: '#fff3dc' });
const dark = mat('#2b1d14', { r: .9 }), claw = mat('#d9cdb4', { r: .5 }), eyeM = mat('#0a0706', { r: .15 }), white = mat('#f6f2ea', { r: .3 });
function furry(geo, amp = .07, f = 3) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const n = v.clone().normalize();
  const k = 1 + amp * (fbm2(n.x * f + n.z * 2 + 5, n.y * f * 1.4 + n.z) - .5) * 2; p.setXYZ(i, v.x * k, v.y * k, v.z * k); } geo.computeVertexNormals(); return geo; }
const sph = (r, ws = 32, hs = 24) => new THREE.SphereGeometry(r, ws, hs);

export const sloth = new THREE.Group(); scene.add(sloth);
const torso = mesh(furry(sph(1, 48, 36), .09, 3.5), fur); torso.scale.set(.25, .46, .22); sloth.add(torso);
const head = new THREE.Group(); head.position.set(0, .47, .04); sloth.add(head);
head.add(mesh(furry(sph(.165, 40, 30), .1, 4), fur));
const mask = mesh(sph(.135, 32, 24), face); mask.scale.set(1, .86, .62); mask.position.set(0, -.012, .085); head.add(mask);
for (const s of [-1, 1]) { const b = mesh(sph(1, 20, 14), dark); b.scale.set(.05, .022, .026); b.position.set(s * .056, .022, .158); b.rotation.z = s * -.32; head.add(b); }
const eyes = [], scl = [], lids = [];
for (const s of [-1, 1]) { const w = mesh(sph(.026, 16, 12), white); w.position.set(s * .052, .024, .168); w.scale.setScalar(.001); head.add(w); scl.push(w);
  const e = mesh(sph(.017, 16, 12), eyeM); e.position.set(s * .052, .024, .178); head.add(e); eyes.push(e);
  const hl = new THREE.Mesh(sph(.005, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); hl.position.set(.006, .007, .014); e.add(hl);
  const l = mesh(sph(.022, 16, 12), mat('#c9b28e', { r: 1 })); l.position.set(s * .052, .03, .172); l.scale.set(1, .1, 1); head.add(l); lids.push(l); }
const nose = mesh(sph(.03, 16, 12), dark); nose.scale.set(1.35, .9, .8); nose.position.set(0, -.032, .208); head.add(nose);
const mouth = mesh(new THREE.TorusGeometry(.04, .006, 6, 20, Math.PI * .8), dark); mouth.position.set(0, -.058, .19); mouth.rotation.z = Math.PI + Math.PI * .1; head.add(mouth);
// лапы: [плечо (локально), длины, радиусы, передняя?]
const LIMBS = [[V(-.19, .27, -.03), .4, .38, .055, true], [V(.19, .27, -.03), .4, .38, .055, true], [V(-.16, -.3, -.03), .24, .23, .07, false], [V(.16, -.3, -.03), .24, .23, .07, false]];
const capsule = (r, L) => { const g = furry(new THREE.CapsuleGeometry(r, L, 6, 16), .12, 5); g.translate(0, L / 2, 0); return g; };
const limbs = LIMBS.map(([sh, a, b, r, front]) => { const u = mesh(capsule(r, a), fur), l = mesh(capsule(r * .85, b), fur); scene.add(u, l);
  const hand = new THREE.Group(); scene.add(hand); for (let i = 0; i < (front ? 3 : 3); i++) { const c = mesh(new THREE.TorusGeometry(.075, .011, 6, 14, 1.9), claw); c.position.set((i - 1) * .028, 0, 0); c.rotation.y = Math.PI / 2; c.rotation.z = -.4; hand.add(c); }
  return { sh, a, b, u, l, hand, front }; });
const _q = new THREE.Quaternion(), UP = V(0, 1, 0);
function seg(m, p0, p1) { m.position.copy(p0); _q.setFromUnitVectors(UP, p1.clone().sub(p0).normalize()); m.quaternion.copy(_q); }
function ik(S, T, a, b, pole) { const D = T.clone().sub(S); let d = clamp(D.length(), .02, a + b - .002); const dir = D.normalize(); const T2 = S.clone().addScaledVector(dir, d);
  const ca = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), sa = Math.sqrt(1 - ca * ca); const n = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
  return [S.clone().addScaledVector(dir, a * ca).addScaledVector(n, a * sa), T2]; }
export const surf = (y, a, off = 0) => { const rr = R(y, a) + off; return V(Math.sin(a) * rr + trunkX(y), y, Math.cos(a) * rr); };
// поза на стволе: y — высота центра тела, phi — сторона ствола, d — пройдено вниз (м, для походки),
// yaw/pitch головы, blink 0..1, shock 0..1, ground — высота земли (ступни не ниже)
export function poseSloth({ y, phi, d = 0, yaw = 0, pitch = 0, blink = 0, shock = 0, smile = 1, roll = 0 }) {
  const out = V(Math.sin(phi), 0, Math.cos(phi)); const C = surf(y, phi, .2); sloth.position.copy(C); sloth.rotation.set(0, phi, 0);
  const stride = .34, k0 = d / stride; sloth.rotation.z = Math.sin(k0 * Math.PI * 2) * .04 + roll; sloth.position.y += Math.abs(Math.sin(k0 * Math.PI)) * .02;
  head.rotation.set(pitch, yaw, -Math.sin(k0 * Math.PI * 2) * .05, 'YXZ'); sloth.updateMatrixWorld(true);
  eyes.forEach((e, i) => { e.scale.setScalar(lerp(1, .7, shock)); scl[i].scale.setScalar(Math.max(.001, shock)); lids[i].scale.y = lerp(.1, 1.15, blink); lids[i].position.y = lerp(.044, .024, blink); });
  mouth.scale.set(lerp(1, .55, shock), lerp(smile, -.6, shock), 1); mouth.position.y = lerp(-.058, -.07, shock);
  limbs.forEach((L, i) => { const S = sloth.localToWorld(L.sh.clone()); const side = i % 2 ? 1 : -1; const o = (i === 0 || i === 3) ? 0 : .5;
    const hy = L.front ? 1.0 : -.15; const k = k0 + o, n = Math.floor(k), f = k - n; const sw = .35;
    // якорь неподвижен в мире: относительно тела ползёт вверх (f−1.5)·шаг; на f∈[0,sw] лапа переносится на шаг вниз
    const ya = y + hy + (f - 1.5) * stride, yb = y + hy + (f - .5) * stride; let ty = ya, lift = 0;
    if (f < sw) { const e = f / sw, e2 = e * e * (3 - 2 * e); ty = lerp(yb, ya, e2); lift = Math.sin(e * Math.PI) * .1; }
    const ang = phi + side * (L.front ? .62 : .5); let T = surf(Math.max(.06, ty), ang, .03 + lift);
    if (ty < .06) T.addScaledVector(out, .12);
    const pole = out.clone().multiplyScalar(1).add(V(0, L.front ? -.4 : .5, 0)).add(new THREE.Vector3(Math.cos(phi), 0, -Math.sin(phi)).multiplyScalar(side * .6));
    const [E, T2] = ik(S, T, L.a, L.b, pole); seg(L.u, S, E); seg(L.l, E, T2);
    L.hand.position.copy(T2); L.hand.lookAt(T2.clone().add(T2.clone().sub(E))); L.hand.rotateX(Math.PI / 2); });
}
export const slothHead = head;
