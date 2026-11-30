// Ленивец кодом v2 (сверено с фото трёхпалого ленивца): шерсть «слоями» (shell fur, пряди свисают вниз), без шеи — голова
// утоплена в шерсть; светлая морда, тёмные полосы от глаз назад, тёмная мордочка с большим носом и «улыбкой»;
// очень длинные тонкие передние лапы, длинные светлые когти. Лапы — двухзвенный IK к точкам хвата на стволе.
import { THREE, scene, mat, mesh, canvasTex, rng, fbm2, clamp, lerp } from './core.js';
import { R, trunkX } from './jungle.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const furTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#7d6f5e'; x.fillRect(0, 0, w, h); const r = rng(3);
  for (let i = 0; i < 6000; i++) { const v = r(); const c = v < .45 ? [168, 152, 128] : v < .8 ? [92, 80, 66] : [118, 122, 92]; x.strokeStyle = `rgba(${c},${.25 + r() * .4})`; x.lineWidth = 1 + r() * 2;
    const px = r() * w, py = r() * h, a = Math.PI / 2 + (r() - .5) * .5, L = 8 + r() * 20; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke(); }
  for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(105,125,70,.16)'; x.beginPath(); x.ellipse(r() * w, r() * h, 40 + r() * 60, 30 + r() * 40, r() * 3, 0, 6.28); x.fill(); } });
furTex.wrapS = furTex.wrapT = THREE.RepeatWrapping;
const fur = new THREE.MeshStandardMaterial({ map: furTex, roughness: 1, color: '#9c9c96' });
const face = mat('#a99f8f', { r: .95 }), muzzle = mat('#4a423b', { r: .8 }), dark = mat('#2a1e16', { r: .9 }), claw = mat('#ddd2bb', { r: .45 }), eyeM = mat('#120c09', { r: .1 }), white = mat('#f6f2ea', { r: .3 });
const sph = (r, ws = 32, hs = 24) => new THREE.SphereGeometry(r, ws, hs);
// ---- shell fur: N оболочек; в каждой — пряди (клетки uv), тоньше к концу, концы светлее, свисают вниз (гравитация в мире)
const NSH = 14;
function furSet(len, den, grav = .9, tint) { return Array.from({ length: NSH }, (_, i) => { const h = (i + 1) / NSH; const m = fur.clone(); if (tint) m.color.set(tint);
  m.onBeforeCompile = s => { s.uniforms.uH = { value: h }; s.uniforms.uLen = { value: len }; s.uniforms.uDen = { value: den }; s.uniforms.uG = { value: grav };
    s.vertexShader = 'uniform float uH,uLen,uG; varying vec2 vF;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vF=uv; mvPosition.xyz += normalize(transformedNormal)*uLen*uH + (viewMatrix*vec4(0.,-1.,0.,0.)).xyz*uLen*uG*uH*uH;
      gl_Position = projectionMatrix * mvPosition;`);
    s.fragmentShader = 'uniform float uH; uniform vec2 uDen; varying vec2 vF;\nfloat fh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { vec2 g=vF*uDen; vec2 id=floor(g); vec2 f=fract(g)-.5; float r1=fh(id), r2=fh(id+7.3); f-=vec2(r1-.5,r2-.5)*.3;
        float len=.45+.55*r2; if(uH>len) discard; if(length(f)>.55*(1.-uH/len)+.05) discard;
        diffuseColor.rgb *= mix(.45,1.15,uH/len)*(.85+.3*r1); }`); };
  m.customProgramCacheKey = () => 'fur'; return m; }); }
const FUR_BODY = furSet(.09, new THREE.Vector2(90, 60), 1.4), FUR_LIMB = furSet(.06, new THREE.Vector2(40, 34), 1.3), FUR_HEAD = furSet(.055, new THREE.Vector2(70, 46), .5, '#5e5245');
function addFur(m, set) { set.forEach(sm => { const s = new THREE.Mesh(m.geometry, sm); s.castShadow = false; s.receiveShadow = true; m.add(s); }); return m; }

export const sloth = new THREE.Group(); scene.add(sloth);
const torso = addFur(mesh(sph(1, 40, 30), fur), FUR_BODY); torso.scale.set(.21, .44, .19); sloth.add(torso);
const head = new THREE.Group(); head.position.set(0, .43, .05); sloth.add(head);
head.add(addFur(mesh(sph(.125, 36, 28), new THREE.MeshStandardMaterial({ map: furTex, roughness: 1, color: '#5e5245' })), FUR_HEAD));
// морда: светлый «диск» (лоб и щёки), тёмные полосы от глаз к ушам, тёмная выпуклая мордочка, крупный нос, улыбка
const mask = mesh(sph(.118, 32, 24), face); mask.scale.set(.98, .9, .62); mask.position.set(0, .0, .1); head.add(mask);
for (const s of [-1, 1]) { const b = mesh(sph(1, 20, 14), dark); b.scale.set(.068, .032, .03); b.position.set(s * .058, .018, .158); b.rotation.set(0, s * .5, s * -.15); head.add(b); }
const snout = mesh(sph(.062, 24, 18), muzzle); snout.scale.set(1.05, .82, .7); snout.position.set(0, -.035, .17); head.add(snout);
const eyes = [], scl = [], lids = [];
for (const s of [-1, 1]) { const w = mesh(sph(.024, 16, 12), white); w.position.set(s * .05, .02, .17); w.scale.setScalar(.001); head.add(w); scl.push(w);
  const e = mesh(sph(.019, 16, 12), eyeM); e.position.set(s * .05, .02, .178); head.add(e); eyes.push(e);
  const hl = new THREE.Mesh(sph(.005, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); hl.position.set(.006, .007, .015); e.add(hl);
  const l = mesh(sph(.022, 16, 12), mat('#3b2c22', { r: 1 })); l.position.set(s * .05, .026, .172); l.scale.set(1, .1, 1); head.add(l); lids.push(l); }
const nose = mesh(sph(.028, 16, 12), dark); nose.scale.set(1.4, .85, .8); nose.position.set(0, -.022, .213); head.add(nose);
const mouth = mesh(new THREE.TorusGeometry(.036, .005, 6, 20, Math.PI * .7), dark); mouth.position.set(0, -.052, .206); mouth.rotation.z = Math.PI + Math.PI * .15; head.add(mouth);
// лапы: [плечо (локально), длины, радиусы, передняя?] — передние почти вдвое длиннее
const LIMBS = [[V(-.15, .25, -.02), .44, .42, .036, true], [V(.15, .25, -.02), .44, .42, .036, true], [V(-.13, -.3, -.02), .25, .24, .045, false], [V(.13, -.3, -.02), .25, .24, .045, false]];
const capsule = (r, L) => { const g = new THREE.CapsuleGeometry(r, L, 6, 16); g.translate(0, L / 2, 0); return g; };
const limbs = LIMBS.map(([sh, a, b, r, front]) => { const u = addFur(mesh(capsule(r, a), fur), FUR_LIMB), l = addFur(mesh(capsule(r * .85, b), fur), FUR_LIMB); scene.add(u, l);
  const hand = new THREE.Group(); scene.add(hand); for (let i = 0; i < (front ? 3 : 3); i++) { const c = mesh(new THREE.TorusGeometry(front ? .08 : .06, .009, 6, 14, 1.9), claw); c.position.set((i - 1) * .022, 0, 0); c.rotation.y = Math.PI / 2; c.rotation.z = -.4; hand.add(c); }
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
