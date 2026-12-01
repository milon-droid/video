// «DON'T BLINK» — планы, монтаж по голосу, взгляд героя (веки, слеза, размытые края), научный слой, скримеры, титры.
import { THREE, scene, camera, renderer, POST, renderFrameGL, look, W, H, K, clamp, lerp, win, sm, outE, inE, inoutE, ease, h1, noise, V3, canvasTex } from './core.js';
import { street, lamp, rim, under, amb, shadeM, setClock, updateSet, updateBlanket, blanketH, blanket, BODIES, BED, pillows, clockGlow } from './set.js';
import { makeHand, makeBody, makeMacroEye } from './people.js';
import { ready, makeScanHead } from './scan.js';
import { makeCreature, poseCreature, cSkin } from './creature.js';
import { anat, brain, setBody, anatState } from './anatomy.js';
import D from '../vo/durations.json';
import LJ from '../vo/lines.json';
import { SCI, OV, sciCtx, bg as sciBg, creatureLines } from './sci.js';

// ===== люди =====
const basisQ = (x, y, z) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
const cubeRT = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType });
const cubeCam = new THREE.CubeCamera(.02, 20, cubeRT); scene.add(cubeCam);
let noah, mia, strand, cf, miaFall;
const macroHair = new THREE.Group();
const NOAH_H = V3(-.42, .735, -2.12), NOAH_Q = basisQ(V3(1, 0, 0), V3(0, 0, -1), V3(0, 1, 0));
const MIA_H = V3(.40, .72, -2.1), MIA_Q = basisQ(V3(0, 1, 0), V3(0, 0, -1), V3(-1, 0, 0)).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), .12));
// длинные волосы Мии: пряди-трубки от скальпа, через затылок на подушку; передние пряди — на лицо (отводятся в T)
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
let miaFront = null;
function miaHair(h) {
  const back = [], front = []; const C0 = V3(0, .1, -.012), R = .1;
  for (let i = 0; i < 340; i++) {
    const th = h1(i * 3.1) * Math.PI * 2, ph = Math.acos(1 - h1(i * 7.7) * 1.25); const n = V3(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
    if (n.z > .55 && n.y < .55) continue; // лицо открыто
    const p0 = C0.clone().addScaledVector(n, R * 1.02); const pts = [p0];
    const outv = n.clone().multiplyScalar(.02); const flow = V3(-.35 - h1(i) * .5, .55 + h1(i + 1) * .4, -.6 - h1(i + 2) * .3).normalize(); // к подушке и за голову (локально: −x — вниз)
    let p = p0.clone().add(outv); pts.push(p.clone());
    const L = .22 + h1(i + 5) * .2; for (let k = 1; k <= 6; k++) { p = p.clone().addScaledVector(flow, L / 6); p.x = Math.max(p.x - .012 * k, -.085 - h1(i + k) * .01); p.y += (h1(i * 13 + k) - .5) * .015; p.z += (h1(i * 17 + k) - .5) * .015; pts.push(p); }
    back.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, .0011 + h1(i + 9) * .0009, 4));
  }
  for (let i = 0; i < 110; i++) { // пряди на лице: со лба вниз, через щёку
    const x0 = -.03 + h1(i * 5.3) * .1, pts = [V3(x0 * .4 + .03, .175, .065), V3(x0 * .5 + .01, .14, .1), V3(x0 - .01, .095, .11 + h1(i) * .01), V3(x0 - .05, .05, .1), V3(-.085, .01 + h1(i + 3) * .03, .07)];
    front.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .0009 + h1(i + 4) * .0006, 4));
  }
  const hm = new THREE.MeshPhysicalMaterial({ color: 0x2a1a12, roughness: .38, sheen: 1, sheenColor: new THREE.Color(0x9a6a48), sheenRoughness: .35, clearcoat: .2 });
  const bm = new THREE.Mesh(mergeGeometries(back), hm), fm = new THREE.Mesh(mergeGeometries(front), hm); bm.castShadow = fm.castShadow = true;
  h.head.add(bm); miaFront = new THREE.Group(); miaFront.add(fm); h.head.add(miaFront);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(R * 1.01, 32, 24, Math.PI, Math.PI), new THREE.MeshStandardMaterial({ color: 0x1a100a, roughness: .6 })); cap.position.copy(C0); cap.scale.set(1, 1, .98); h.head.add(cap); // база под прядями
}
function initHeads() {
  noah = makeScanHead('noah', { iris: ['#2a1c12', '#5e4028'], env: cubeRT.texture });
  mia = makeScanHead('mia', { iris: ['#26321f', '#5f6e44'], env: cubeRT.texture });
  scene.add(noah.head, mia.head);
  noah.head.position.copy(NOAH_H); noah.head.quaternion.copy(NOAH_Q);
  mia.head.position.copy(MIA_H); mia.head.quaternion.copy(MIA_Q);
  miaHair(mia);
  strand = new THREE.Group(); mia.head.add(strand); strand.position.set(.0, .12, .085);
  for (let i = 0; i < 0; i++) { const pts = [V3(0, 0, 0), V3(-.01 + i * .003, -.04, .012), V3(-.02 + i * .004, -.09, .018), V3(-.015 + i * .005, -.13, .01)].map(p => p.add(V3((i - 4) * .004, 0, 0))); const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .0007 + (i % 3) * .0003, 4), new THREE.MeshStandardMaterial({ color: 0x0a0605, roughness: .5 })); tb.castShadow = true; strand.add(tb); }
  cf = makeScanHead('creature'); scene.add(cf.head); cf.head.scale.setScalar(1.18);
  const face = makeScanHead('creature'); cr.headJ.add(face.head); face.head.scale.setScalar(1.18); face.head.position.set(0, 0, 0); cr.face = face;
}
const macroN = makeMacroEye({ iris: ['#2e1d10', '#6e4a2a'], env: cubeRT.texture }), macroM = makeMacroEye({ iris: ['#25331f', '#62724a'], env: cubeRT.texture, tone: 0xd9b6a6 });
scene.add(macroN.root, macroM.root); macroM.root.add(macroHair);
{ const hm = new THREE.MeshStandardMaterial({ color: 0x0b0706, roughness: .45 });
  for (let i = 0; i < 26; i++) { const y0 = (h1(i) - .5) * .03, pts = [V3(-.06, y0 + .02, .013), V3(-.02, y0 + .004 + h1(i + 1) * .006, .0165), V3(.02, y0 - .004, .0155), V3(.06, y0 - .02 - h1(i + 2) * .01, .012)];
    macroHair.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, .00035 + h1(i + 3) * .0002, 5), hm)); } }
function useMacro(h, M, op, ax = 0, ay = 0) { scene.updateMatrixWorld(); if (M === macroM) blanket.visible = false; h.head.visible = false; M.root.visible = true; M.root.position.copy(eyeW(h)); M.root.quaternion.copy(h.head.getWorldQuaternion(new THREE.Quaternion())); M.setOpen(op); M.look(ax, ay); return M; }
const hand = makeHand(0xb08068); scene.add(hand.hand);
const body = makeBody(0x2b3038, 0xb08068); scene.add(body.g);
const cr = makeCreature();
// слеза
const tear = new THREE.Mesh(new THREE.SphereGeometry(.0035, 16, 12), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, transmission: .9, thickness: .01, clearcoat: 1, envMap: cubeRT.texture, envMapIntensity: 3 })); tear.scale.set(1, 1.6, .7); scene.add(tear);
const eyeW = (h, i = 0) => h.eyes[i].getWorldPosition(new THREE.Vector3());
const faceN = h => V3(0, 0, 1).applyQuaternion(h.head.quaternion);
const upN = h => V3(0, 1, 0).applyQuaternion(h.head.quaternion);

function bodiesDefault(press = 0) {
  BODIES.length = 0;
  BODIES.push({ x: -.42, z: -1.94, rx: .3, rz: .12, h: .22 }, { x: .44, z: -1.94, rx: .26, rz: .13, h: .3 });
  BODIES.push({ x: -.42, z: -1.85, rx: .26, rz: .36, h: .16 - press * .07 }, { x: -.4, z: -1.35, rx: .22, rz: .28, h: .12 }, { x: -.36, z: -.85, rx: .2, rz: .38, h: .08 });
  BODIES.push({ x: .46, z: -1.88, rx: .2, rz: .34, h: .23 }, { x: .5, z: -1.35, rx: .22, rz: .3, h: .22 }, { x: .43, z: -.85, rx: .18, rz: .4, h: .14 });
}
// нервный путь Ноа (для научного слоя)
{
  const hp = NOAH_H.clone().add(V3(0, .085, -.01).applyQuaternion(NOAH_Q)), y = BED.top + .1;
  setBody(hp, NOAH_Q, [
    { pts: [V3(-.42, y + .02, -2.27), V3(-.42, y, -2.1), V3(-.42, y, -1.6), V3(-.42, y, -1.2)], a0: 0, a1: .5, r: .009 },
    ...[-1, 1].map(s => ({ pts: [V3(-.42, y, -1.95), V3(-.42 + s * .2, y, -1.9), V3(-.42 + s * .26, y, -1.6), V3(-.42 + s * .28, y - .02, -1.3)], a0: .2, a1: .75, r: .005 })),
    ...[-1, 1].map(s => ({ pts: [V3(-.42, y, -1.2), V3(-.42 + s * .1, y, -1.0), V3(-.42 + s * .11, y - .02, -.7), V3(-.42 + s * .1, y - .03, -.55)], a0: .5, a1: 1, r: .006 })),
  ]);
}

// ===== монтаж =====
// lines: реплики плана; lead: пауза до первой; tail: хвост; min: минимум
const SHOTS = [
  { id: 'X0', lines: [], min: .5 },
  { id: 'A', lines: ['l01'], lead: .5, tail: .4, min: 3.0 },
  { id: 'Q1', lines: ['s01'], lead: .1, tail: .3, min: 2.6 },
  { id: 'Q2', lines: ['s02'], lead: .1, tail: .5, min: 2.4 },
  { id: 'C1', lines: ['s03'], lead: .1, tail: .3, min: 3.4 },
  { id: 'C2', lines: ['s04'], lead: .1, tail: .3, min: 3 },
  { id: 'C3', lines: ['s05', 's06'], lead: .1, gap: .3, tail: .4, min: 5 },
  { id: 'C4', lines: ['s07'], lead: .1, tail: .4, min: 3 },
  { id: 'C5', lines: ['s08'], lead: .1, tail: .4, min: 3.5 },
  { id: 'C6', lines: ['s09'], lead: .1, tail: .4, min: 2.6 },
  { id: 'C7', lines: ['s10'], lead: .1, tail: .5, min: 4 },
  { id: 'C8', lines: ['s11'], lead: .1, tail: .4, min: 3.2 },
  { id: 'C9', lines: ['s12', 's13'], lead: .1, gap: .3, tail: .4, min: 5 },
  { id: 'C10', lines: ['s14'], lead: .1, tail: .6, min: 4 },
  { id: 'I', lines: ['l10'], lead: .3, tail: .7, min: 3.5 },
  { id: 'J0', lines: ['l11a', 'l11m'], lead: .3, gap: .4, tail: .4, min: 4 },
  { id: 'J', lines: ['l11b'], lead: .3, tail: .5, min: 3.5 },
  { id: 'Kb', lines: ['l12'], lead: .1, tail: .05, min: 2.6 },
  { id: 'L', lines: ['l13'], lead: .25, tail: .8, min: 2.6 },
  { id: 'M', lines: ['l14'], lead: .2, tail: .3, min: 2.2 },
  { id: 'N', lines: ['l14b'], lead: .1, tail: .4, min: 2.8 },
  { id: 'O', lines: [], min: 2.3 },
  { id: 'P', lines: ['l15'], lead: .9, tail: 1.6, min: 3.2 },
  { id: 'Q', lines: [], min: 1.1 },
  { id: 'R', lines: ['l16'], lead: .9, tail: .4, min: 4 },
  { id: 'S', lines: ['l17'], lead: .3, tail: .5, min: 3.2 },
  { id: 'T', lines: ['l18'], lead: 1.4, tail: .9, min: 3.4 },
  { id: 'U', lines: ['l19'], lead: .2, tail: .4, min: 3.8 },
  { id: 'V', lines: ['l20'], lead: .2, tail: .3, min: 3 },
  { id: 'Wq', lines: [], min: 2.2 },
  { id: 'Z', lines: [], min: 4.2 },
];
const TXT = Object.fromEntries(LJ.lines.map(l => [l.id, l.text]));
let T0 = 0; const VO = [];
for (const s of SHOTS) {
  let t = s.lead || 0;
  s.lines.forEach((l, k) => { if (k) t += s.gap ?? .3; VO.push({ id: l, t: T0 + t, d: D[l] || 2.5 }); t += D[l] || 2.5; });
  s.d = Math.max(s.min, t + (s.tail || 0)); s.t0 = T0; T0 += s.d;
}
const TOTAL = T0;
const SH = Object.fromEntries(SHOTS.map(s => [s.id, s]));
window.VO_TIMELINE = VO; window.SHOTS = SHOTS.map(s => ({ id: s.id, t0: s.t0, d: s.d }));
// подсознательные кадры (существо в углу на 2–3 кадра) и микросбои
const SUBL = [SH.C2.t0 + 2.2, SH.C7.t0 + 1.7];
const MICRO = [SH.I.t0 + 2.6, SH.J.t0 + 3.2, SH.N.t0 + 1.0, SH.S.t0 + 1.8, SH.U.t0 + 2.5];

// ===== позы =====
const CORNER = V3(-1.5, 0, 1.0), FOOT = V3(-.55, 0, -.05), SIDE = V3(-1.05, 0, -1.85);
const POV = V3(-.42, .86, -2.19);
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
function reset() {
  noah.head.visible = mia.head.visible = true; if (cf) { cf.head.visible = false; cf.jaw(0); cf.tilt(0); } macroN.root.visible = macroM.root.visible = false; macroHair.visible = false; blanket.visible = true; hand.hand.visible = false; body.g.visible = false; cr.root.visible = true; tear.visible = false; strand.visible = true;
  noah.open(0); mia.open(0); cr.face.jaw(0); noah.look(0, 0); mia.look(0, 0);
  street.intensity = 260; street.target.position.set(-1.6, .35, 1.25); street.color.set(0x8fb4ff);
  lamp.intensity = 0; shadeM.emissiveIntensity = 0; rim.intensity = 0; under.intensity = 0; amb.intensity = .32; clockGlow.intensity = .25;
  setClock('3:33'); cSkin.color.set(0x8c877c); cr.face.mat.color.set(0xb8b8b0); anatState({ k: 0 }); bodiesDefault();
  noah.head.position.copy(NOAH_H); noah.head.quaternion.copy(NOAH_Q);
}
const povLook = (tgt, t, fov = 62, amp = 1) => {
  const p = POV.clone().add(V3(noise(1, t * 1.3) * .004 * amp, noise(2, t * 1.1) * .004 * amp, 0));
  look(p, tgt.clone().add(V3(noise(3, t * .8) * .03 * amp, noise(4, t * .7) * .02 * amp, 0)), fov);
};
const stand = (pos, t, o = {}) => (cSkin.color.set(o.lit ? 0x8c877c : 0x2e2d2a), poseCreature)(cr, { pos, t, yaw: o.yaw ?? yawTo(pos, POV), tilt: o.tilt ?? 1.15, jaw: o.jaw || 0, reach: o.reach || 0, crouch: o.crouch || 0, lean: o.lean || 0, neck: o.neck, pitch: o.pitch, twitch: o.twitch ?? 1, curl: o.curl, turn: o.turn });
const onChest = (t, jaw = 0, o = {}) => poseCreature(cr, { pos: V3(-.42, BED.top - .2, -1.45), yaw: Math.PI, t, crouch: 1, tilt: o.tilt ?? .7, jaw, reach: .7, lean: .45, neck: .9, pitch: o.pitch ?? .25, twitch: 2, curl: .6 });
const blinkK = (u, at, d = .22) => { const k = (u - at) / d; return k < 0 || k > 1 ? 0 : Math.sin(k * Math.PI); };
// крупный план глаза
function eyeECU(h, u, dist, side = .006, fov = 28, roll = 0) {
  const e = eyeW(h, 0), f = faceN(h), up = upN(h);
  const right = new THREE.Vector3().crossVectors(up, f).normalize();
  const p = e.clone().add(f.clone().multiplyScalar(dist)).add(right.multiplyScalar(side)).add(up.clone().multiplyScalar(.004));
  camera.up.copy(up); camera.position.copy(p); camera.lookAt(e); if (roll) camera.rotateZ(roll); camera.fov = fov; camera.updateProjectionMatrix();
  rim.position.copy(e.clone().add(f.clone().multiplyScalar(.25)).add(up.clone().multiplyScalar(.12)));
}
const faceC = h => { scene.updateMatrixWorld(); return h.head.localToWorld(V3(0, .07, .075)); };
function lookUp(pos, tgt, up, fov) { camera.position.copy(pos); camera.up.copy(up); camera.lookAt(tgt); camera.fov = fov; camera.updateProjectionMatrix(); }
const sciFill = (k = 1) => { rim.position.set(-.2, 1.7, -1.6); rim.intensity = 1.6 * k; rim.distance = 3.5; rim.color.set(0x9fd8ff); amb.intensity = .45; };
function faceTo(cam) { scene.updateMatrixWorld(); cr.face.head.lookAt(cam); }
// поставить существо так, чтобы его лицо оказалось в точке tgt (лицо смотрит на from)
function placeFace(tgt, from) {
  scene.updateMatrixWorld(); const f = cr.face.head.localToWorld(V3(0, .08 / 1.18, .05 / 1.18).divideScalar(1));
  cr.root.position.add(tgt.clone().sub(f)); scene.updateMatrixWorld();
}
const faceW = () => { scene.updateMatrixWorld(); return cr.face.head.localToWorld(V3(0, .07, .04)); };
function lightFace(f, cam, k = 1) { under.position.copy(f).add(V3(0, -.35, 0)).addScaledVector(cam.clone().sub(f).normalize(), .25); under.target.position.copy(f); under.angle = .5; under.intensity = 3.5 * k; rim.position.copy(f).add(V3(.25, .35, -.3)); rim.intensity = .7 * k; rim.distance = 2; }
// крупная морда отдельно от тела: в точке cam+off, смотрит в камеру
function closeFace(cam, off, jaw = 0, tilt = 0, k = 1) { cf.head.visible = true; cr.root.visible = false; cf.head.position.copy(cam).add(off); cf.head.position.y -= .08 * 1.18; cf.head.lookAt(cam.clone().add(V3(0, -.08 * 1.18, 0))); cf.jaw(jaw); cf.tilt(tilt); scene.updateMatrixWorld(); const f = cf.head.localToWorld(V3(0, .07, .04)); lightFace(f, cam, k); return f; }
function cube(h, hide = []) { hide.forEach(o => o.visible = false); cubeCam.position.copy(eyeW(h, 0)); cubeCam.update(renderer, scene); hide.forEach(o => o.visible = true); }

const SHOT = {
  X0(u) { // скример-хук: морда в упор (флэш-форвард)
    noah.head.visible = false; const cam = POV.clone().add(V3(noise(5, u * 40) * .012, 0, 0));
    const f = closeFace(cam, V3(0, .04, .32), .95, .35, .6); look(cam, f, 58);
    return { grade: .0, scream: 1, flash: u < .07 ? 1 : 0, shake: .03, edge: .2, vol: .3 };
  },
  A(u, s) { // хук: глаз Ноа, дрожит, слеза; в роговице — угол комнаты
    stand(CORNER, u); useMacro(noah, macroN, 1, noise(7, u * 9) * .05, .04 + noise(8, u * 7) * .03);
    street.target.position.copy(eyeW(noah)); street.intensity = 70; 
    eyeECU(noah, u, lerp(.16, .12, ease(u, 0, s.d, inoutE)), .012, 30); rim.intensity = .25; rim.color.set(0x9ec4ff);
    tear.visible = true; const e = eyeW(noah); tear.position.copy(e).add(V3(.016, -.004 - ease(u, .4, s.d) * .02, .004));
    cube(noah, [macroN.root]);
    return { grade: 0, edge: .25, vol: 0, hook: 1, chrom: .6, exp: .75 };
  },
  Q1(u, s) { // глаз открывается в темноте + вопрос
    mia.head.visible = false; stand(CORNER, u); const op = ease(u, .7, .95); useMacro(noah, macroN, op, noise(7, u * 6) * .05 * op, .04);
    street.target.position.copy(eyeW(noah)); street.intensity = 70; eyeECU(noah, u, lerp(.15, .12, ease(u, 0, s.d)), .01, 30); rim.intensity = .2; cube(noah, [macroN.root]);
    return { grade: 0, edge: .2, vol: 0, exp: .7, ov: 'Q1' };
  },
  Q2(u, s) { // спальня ночью + заголовок
    mia.head.visible = false; cr.root.visible = false; const p = ease(u, 0, s.d, inoutE);
    look(V3(lerp(1.1, .9, p), lerp(1.9, 1.8, p), lerp(.9, .5, p)), V3(-.45, .6, -1.9), 58); sciFill(.9);
    return { grade: 0, vol: 1, ov: 'Q2' };
  },
  C1(u, s) { // спит (сверху) + гипнограмма
    mia.head.visible = false; cr.root.visible = false; sciFill(.7);
    look(V3(-.22, lerp(1.7, 1.55, ease(u, 0, s.d)), -1.25), V3(-.42, .66, -1.9), 50, -.1);
    return { grade: 0, vol: .5, ov: 'C1' };
  },
  C2(u, s) { // лицо спящего крупно + REM
    mia.head.visible = false; cr.root.visible = false; sciFill(.7);
    const f = faceC(noah); lookUp(f.clone().add(V3(.02, .38 - u * .02, .06)), f.clone().add(V3(0, 0, .1)), V3(0, 0, -1), 44);
    return { grade: 0, vol: .2, ov: 'C2' };
  },
  C4(u, s) { // дыхание и глаза светятся, остальное выключено
    mia.head.visible = false; cr.root.visible = false; sciFill(.6);
    look(V3(-.2, 1.5, -1.25), V3(-.42, .64, -1.75), 50, -.1);
    anatState({ k: .9, off: 1.05, eyes: ease(u, 1.6, 2.0), t: u }); bodiesDefault(-Math.sin(u * 2.4) * .35);
    return { grade: 0, vol: .3, ov: 'C4' };
  },
  C5(u, s) { // глаза распахиваются: мозг проснулся, тело нет
    mia.head.visible = false; stand(CORNER, u); const op = ease(u, .5, .65); sciFill(.8);
    noah.open(op); noah.look(noise(9, u * 6) * .1 * op, noise(10, u * 5) * .08 * op);
    const f = faceC(noah); lookUp(f.clone().add(V3(.02, .34 - u * .01, .02)), f, V3(0, 0, -1), 40);
    return { grade: 0, vol: .2, glitch: op > 0 && op < 1 ? .3 : 0, ov: 'C5' };
  },
  C6(u, s) { // часы на тумбочке: время идёт
    mia.head.visible = false; cr.root.visible = false; const k = ease(u, .2, s.d - .3); setClock(k < .5 ? '3:33' : k < .95 ? '3:34' : '3:35');
    look(V3(.75, .85, -1.75), V3(1.18, .6, -2.25), 34);
    return { grade: 0, vol: .4, ov: 'C6' };
  },
  C8(u, s) { // лежит на спине: факторы
    mia.head.visible = false; cr.root.visible = false; sciFill(.6);
    look(V3(.35, 1.45, -1.1), V3(-.42, .66, -1.85), 54, .05);
    return { grade: 0, vol: .5, ov: 'C8' };
  },
  C9(u, s) { // «все видят одно и то же»: дополненная реальность поверх комнаты
    mia.head.visible = false; const third = u > 2.1 + SH.C9.d * 0;
    stand(CORNER, u); cr.root.visible = false;
    if (u < s.d * .62) { noah.head.visible = false; povLook(V3(-1.3, 1.15, 1.0), u, 54); return { grade: 0, edge: .5, vol: 1, ar: 1 }; }
    sciFill(.5); const f = faceC(noah); look(V3(.4, 1.45, -1.2), V3(-.42, .66, -1.8), 50);
    return { grade: 0, vol: .4, ar: 2 };
  },
  C3(u, s) { return { sci: 'C3' }; },
  C7(u, s) { return { sci: 'C7' }; },
  C10(u, s) { return { sci: 'C10' }; },
  I(u, s) { // инфографика тает → тёмная комната, наезд к углу
    stand(CORNER, u, { tilt: 1.15 }); const f = ease(u, 0, 1.1);
    const p = ease(u, 0, s.d, inoutE);
    look(V3(lerp(-.4, -.55, p), lerp(1.7, 1.35, p), lerp(-1.7, -1.0, p)), V3(-1.5, 1.4, 1.0), 50);
    cr.root.visible = u > s.d - .9;   // фигура появляется в углу на последних кадрах
    return { grade: 0, vol: f, sciOver: 1 - f, glitch: u > s.d - .95 && u < s.d - .8 ? .8 : 0 };
  },
  J0(u, s) { // общий план: двое спят. Мия — длинные волосы на подушке
    cr.root.visible = false; const p = ease(u, 0, s.d, inoutE);
    look(V3(lerp(-.05, 0, p), lerp(1.95, 1.85, p), lerp(-.45, -.7, p)), V3(0, .7, -2.12), 60);
    street.target.position.set(0, .6, -2.0); street.intensity = 150; amb.intensity = .5; rim.position.set(.3, 1.9, -1.5); rim.intensity = 2.2; rim.distance = 3.5; rim.color.set(0x9fbfff);
    return { grade: 0, vol: .7 };
  },
  J(u, s) { // POV: оно в углу
    stand(CORNER, u, { tilt: 1.15 + Math.sin(u * .7) * .03 });
    noah.head.visible = false; const fw = faceW(); povLook(fw.clone().add(V3(.05, -.7, 0)), u, 50); lightFace(fw, POV, .35);
    return { grade: 0, edge: .8, vol: 1, pov: 1, red: 0 };
  },
  Kb(u, s) { // глаз крупно: моргает на «blink»
    stand(CORNER, u); const b = blinkK(u, s.d - .32, .3); useMacro(noah, macroN, 1 - b, noise(11, u * 8) * .05, .04);
    street.target.position.set(-.42, .6, -2.2); street.intensity = 120;
    eyeECU(noah, u, .12 - u * .006, .01, 30); rim.intensity = .25; cube(noah, [macroN.root]);
    return { grade: 0, edge: .25, vol: 0 };
  },
  L(u, s) { // после моргания: у изножья, пальцы на одеяле
    stand(FOOT, u, { reach: .25, tilt: 1.2, lean: .15, curl: .5 }); noah.head.visible = false;
    const fw = faceW(); povLook(fw.clone().add(V3(0, -.45, 0)), u, 56); lightFace(fw, POV, .35);
    return { grade: 0, edge: .8, vol: 1, pov: 1, lid: Math.max(0, 1 - u / .12) };
  },
  M(u, s) { // держит глаза: сохнут, слёзы, муть
    stand(FOOT, u, { reach: .25, tilt: 1.2, lean: .15, curl: .5 }); noah.head.visible = false;
    const fw = faceW(); povLook(fw.clone().add(V3(0, -.42, 0)), u, lerp(56, 50, ease(u, 0, s.d)), 1 + u * .8); lightFace(fw, POV, .35);
    return { grade: 0, edge: lerp(.8, 1.2, ease(u, 0, s.d)), vol: 1, pov: 1, wet: ease(u, .3, s.d), red: .2, lid: .08 + .05 * Math.sin(u * 30) * ease(u, 1, s.d) };
  },
  N(u, s) { // держит глаз открытым: дрожит, краснеет, слеза — «пошевели пальцем»
    stand(FOOT, u, { reach: .25, tilt: 1.2, lean: .15, curl: .5 });
    const tw = Math.max(0, Math.sin(u * 31)) * .05 * ease(u, .6, s.d);
    useMacro(noah, macroN, 1 - tw, noise(16, u * 18) * .02, .04 + noise(17, u * 15) * .015);
    street.target.copy ? street.target.position.copy(eyeW(noah)) : 0; street.intensity = 60;
    eyeECU(noah, u, lerp(.1, .075, ease(u, 0, s.d)), .008, 30, noise(18, u * 2) * .03); rim.intensity = .2; cube(noah, [macroN.root]);
    tear.visible = true; const e = eyeW(noah); tear.position.copy(e).add(V3(.015, -.004 - ease(u, .3, s.d) * .025, .01));
    return { grade: 0, edge: .4, vol: 0, wet: .25 + ease(u, 0, s.d) * .3, red: .3, exp: .75, shake: .002 * ease(u, 1, s.d) };
  },
  O(u, s) { // моргание → оно у самого лица
    stand(SIDE, u, { lit: 1, yaw: yawTo(SIDE, POV), lean: .75, neck: .9, tilt: 1.3, reach: .5, jaw: .12 + .05 * Math.sin(u * 3), pitch: .35 }); noah.head.visible = false;
    const g = ease(u, .5, 1.6); const fw = closeFace(POV, V3(-.3, .14, .22), .12 + .05 * Math.sin(u * 3), .6, .5);
    povLook(V3(-.6, 1.12, .1).lerp(fw, g), u, 60);
    return { grade: 0, edge: .9, vol: 1, pov: 1, lid: Math.max(0, 1 - u / .14), wet: .4, red: .2 };
  },
  P(u, s) { // моргание → пусто. Взгляд мечется. Тишина
    cr.root.visible = false; noah.head.visible = false;
    const k = [[0, V3(-1.05, 1.05, -1.35)], [.5, V3(-.6, 1.1, .1)], [1.2, V3(-1.4, 1.1, 1.8)], [2.0, V3(-.2, 1.25, .3)], [2.7, V3(-.55, 1.2, -.2)]];
    let tg = k[0][1]; for (let i = 1; i < k.length; i++) tg = tg.clone().lerp(k[i][1], ease(u, k[i][0], k[i][0] + .18));
    povLook(tg, u, 60);
    return { grade: 0, edge: .8, vol: 1, pov: 1, lid: Math.max(0, 1 - u / .14), wet: .3 };
  },
  Q(u, s) { // СКРИМЕР 2: оно на груди
    noah.head.visible = false; const cam = POV.clone().add(V3(noise(6, u * 50) * .012, noise(7, u * 50) * .008, 0)); const k = ease(u, 0, .15);
    const f = closeFace(cam, V3(0, lerp(.1, .04, k), lerp(.5, .3, k)), Math.min(1, u * 4) * .95, .25 + u * .2, .6); look(cam, f, 58);
    const on = u < .78;
    return { grade: 0, scream: on ? 1 : 0, flash: u < .06 ? 1 : 0, shake: on ? .035 : 0, edge: .3, vol: .3, fade: on ? 1 : 0 };
  },
  R(u, s) { // проснулся: рывок, лампа
    cr.root.visible = false; noah.head.visible = false; const up = ease(u, .35, 1.0, outE), lit = u > 1.35;
    body.g.visible = false; hand.hand.visible = u > .9 && u < 1.8;
    hand.hand.position.set(lerp(-.9, -1.2, ease(u, .9, 1.3)), .86, -2.2); hand.hand.rotation.set(0, -1.6, 0);
    const p = V3(-.42, lerp(BED.top + .2, BED.top + .62, up), lerp(-2.15, -1.95, up));
    const tg = u < 1.6 ? V3(lerp(-.42, -1.25, ease(u, .7, 1.1)), lerp(1.9, .9, up), lerp(1, -2.3, ease(u, .7, 1.1))) : V3(lerp(-1.25, -.6, ease(u, 1.6, 2.4)), lerp(.9, 1.1, ease(u, 1.6, 2.4)), lerp(-2.3, 1.5, ease(u, 1.6, 2.4)));
    look(p.add(V3(noise(1, u * 3) * .01, 0, 0)), tg, 62);
    if (lit) { lamp.intensity = 4.5; shadeM.emissiveIntensity = 2.2; }
    return { clean: 1, grade: lit ? 1 : 0, edge: lit ? .3 : .7, vol: lit ? .15 : 1, fade: u < .25 ? 0 : 1, exp: lit ? lerp(2.2, 1, ease(u, 1.35, 1.8)) : 1 };
  },
  S(u, s) { // Мия спит
    cr.root.visible = false; noah.head.visible = false; lamp.intensity = 4.5; shadeM.emissiveIntensity = 2.2;
    look(V3(-.42, 1.55, -1.75), MIA_H.clone().add(V3(.05, 0, .12)), 46 - u * 1.2); rim.position.set(-.2, 1.5, -1.6); rim.intensity = .5; rim.distance = 3; rim.color.set(0xffd2a8);
    return { clean: 1, grade: 1, edge: .3, vol: .15 };
  },
  T(u, s) { // «Mia?» — прядь сползает с лица: глаз открыт, не моргает
    cr.root.visible = false; noah.head.visible = false; lamp.intensity = 4.5; shadeM.emissiveIntensity = 2.2;
    const sw = ease(u, .7, 1.5, inoutE); macroHair.visible = true; macroHair.position.set(sw * .03, sw * .05, sw * .004);
    useMacro(mia, macroM, 1, .25 + noise(12, u * 8) * .01, .06);
    eyeECU(mia, u, lerp(.2, .15, ease(u, 0, s.d)), -.01, 30); rim.intensity = 0; cube(mia, [macroM.root]);
    return { clean: 1, grade: .55, edge: .35, vol: .1 };
  },
  U(u, s) { // глаз Мии крупно: в роговице — Ноа и ОНО за ним
    stand(V3(-1.25, 0, -1.6), u, { lit: 1, yaw: yawTo(V3(-1.25, 0, -1.6), MIA_H), tilt: 1.2, lean: .2, neck: .6, reach: 0, pitch: .2 });
    body.g.visible = true; body.g.position.set(-.42, .74, -1.97); body.g.rotation.set(0, Math.PI / 2, 0); noah.head.visible = true; noah.head.position.set(-.4, 1.1, -1.97); noah.head.quaternion.copy(basisQ(V3(0, 0, -1), V3(0, 1, 0), V3(1, 0, 0))); noah.open(1);
    lamp.intensity = 4.5; shadeM.emissiveIntensity = 2.2; useMacro(mia, macroM, 1, .25, .08 + noise(13, u * 9) * .015);
    eyeECU(mia, u, lerp(.085, .075, ease(u, 0, s.d)), -.005, 30); rim.intensity = 0;
    cube(mia, [macroM.root]);
    return { clean: 1, grade: .55, edge: .3, vol: 0, chrom: .5, refl: ease(u, .3, 1.2) };
  },
  V(u, s) { // её глаз дрожит, слеза
    stand(V3(-1.25, 0, -1.6), u, { lit: 1, yaw: yawTo(V3(-1.25, 0, -1.6), MIA_H), tilt: 1.25, lean: .25, neck: .65, reach: 0, pitch: .25 });
    body.g.visible = true; body.g.position.set(-.42, .74, -1.97); body.g.rotation.set(0, Math.PI / 2, 0); noah.head.visible = true; noah.head.position.set(-.4, 1.1, -1.97); noah.head.quaternion.copy(basisQ(V3(0, 0, -1), V3(0, 1, 0), V3(1, 0, 0))); noah.open(1);
    lamp.intensity = 4.5; shadeM.emissiveIntensity = 2.2; useMacro(mia, macroM, 1 - ease(u, 1.5, s.d) * .12, .25 + noise(14, u * 14) * .03, .08);
    eyeECU(mia, u, .075, -.004, 28, noise(15, u) * .02);
    tear.visible = true; const e = eyeW(mia); tear.position.copy(e).add(V3(-.005, -.012 - ease(u, .5, s.d) * .015, .01));
    cube(mia, [macroM.root]);
    return { clean: 1, grade: .55, edge: .35, vol: 0, chrom: .5, refl: 1 };
  },
  Wq(u, s) { // ложный покой → она моргает → лампа гаснет → СКРИМЕР 3 (резкий разворот)
    const blink = u > .95 && u < 1.2, dark = u > 1.18, scream = u > 1.42;
    stand(V3(-.95, 0, -1.55), u, { lit: 1, yaw: yawTo(V3(-.95, 0, -1.55), POV), tilt: .9, lean: .55, neck: 1.0, reach: .8, jaw: scream ? .95 : 0, pitch: .3, curl: .7 });
    body.g.visible = false;
    if (!scream) { useMacro(mia, macroM, blink ? 1 - Math.sin((u - .95) / .25 * Math.PI) : 1, .25, .08); eyeECU(mia, u, .075, -.004, 28); lamp.intensity = dark ? 0 : 4.5; shadeM.emissiveIntensity = dark ? 0 : 2.2; cube(mia, [macroM.root]); return { grade: 1, edge: .35, vol: 0, fade: dark ? 0 : 1, refl: 1 }; }
    const v = u - 1.42; noah.head.visible = false;
    const p = V3(-.42, BED.top + .62, -1.95);
    const cam = p.clone().add(V3(noise(6, v * 50) * .02, noise(7, v * 50) * .015, 0));
    const face = closeFace(cam, V3(-.2, .02, .14), .95, .3, .3); look(cam, face, 60);
    const on = v < .62;
    return { grade: 0, scream: on ? 1 : 0, flash: v < .05 ? 1 : 0, shake: on ? .04 : 0, fade: on ? 1 : 0, exp: .8, vol: 0 };
  },
  Z(u, s) { // финал: тёмная стена в полосах света, вопрос + лайк/коммент; в углу проступает лицо
    noah.head.visible = false; mia.head.visible = false; const p = ease(u, 0, s.d);
    look(V3(-.2, 1.15, -1.2 + p * .1), V3(-1.7, 1.25, 1.2), 52);
    stand(CORNER, u, { tilt: 1.25 + ease(u, s.d - .9, s.d) * .2 }); cr.root.visible = u > s.d - 1.0;
    if (cr.root.visible) lightFace(faceW(), camera.position, .25 * ease(u, s.d - 1.0, s.d - .3));
    return { grade: 0, vol: .8, end2: 1, exp: .8 };
  },
};

function DBG(T) { // отладочные виды
  const k = Math.round(T - 1000); amb.intensity = 2.5; street.intensity = 0; rim.intensity = 0;
  const key = (p, tg) => { rim.position.copy(p).add(V3(.2, .3, .1)); rim.intensity = 4; rim.distance = 5; };
  const front = (h, d, side = 0) => { const e = h.head.getWorldPosition(new THREE.Vector3()).add(V3(0, .08, 0).applyQuaternion(h.head.getWorldQuaternion(new THREE.Quaternion()))); const q = h.head.getWorldQuaternion(new THREE.Quaternion()); const f = V3(Math.sin(side), 0, Math.cos(side)).applyQuaternion(q); const up = V3(0, 1, 0).applyQuaternion(q); const p = e.clone().addScaledVector(f, d); camera.up.copy(up); camera.position.copy(p); camera.lookAt(e); camera.fov = 35; camera.updateProjectionMatrix(); key(p, e); };
  if (k === 0) { stand(CORNER, 0); look(V3(1.9, 2.3, 2.3), V3(-.6, .6, -1.2), 70); amb.intensity = 1; street.intensity = 260; }
  if (k === 1) { stand(V3(0, 0, 0), 0, { yaw: Math.PI / 2 }); look(V3(2.6, 1.2, 0), V3(0, 1.15, 0), 60); key(V3(2.6, 1.2, 0), V3(0, 1.2, 0)); }
  if (k === 2) { stand(V3(0, 0, 0), 0, { yaw: Math.PI / 2, jaw: 0, tilt: 0, neck: 0 }); scene.updateMatrixWorld(); front(cr.face, .9, .05); }
  if (k === 7) { stand(V3(0, 0, 0), 0, { yaw: Math.PI / 2, jaw: .9, tilt: 1, neck: 0 }); scene.updateMatrixWorld(); front(cr.face, .9, .5); }
  if (k === 3) { stand(V3(0, 0, 0), 0, { yaw: Math.PI / 2, jaw: 0, tilt: 0, neck: 0 }); scene.updateMatrixWorld(); front(cr.face, .9, .6); }
  if (k === 8) { stand(V3(0, 0, 0), 0, { yaw: Math.PI / 2, jaw: .9, tilt: 0, neck: 0 }); scene.updateMatrixWorld(); front(cr.face, .9, .5); }
  if (k === 9) { stand(V3(0, 0, 0), 0, { yaw: Math.PI / 2, jaw: 0, tilt: 1, neck: 0 }); scene.updateMatrixWorld(); front(cr.face, .9, .5); }
  if (k === 10) { SHOT.Q(.3, SH.Q); look(V3(.9, 1.4, -.9), POV, 60); const m = new THREE.Mesh(new THREE.SphereGeometry(.02), new THREE.MeshBasicMaterial({ color: 0xff0000 })); m.position.copy(POV); scene.add(m); }
  if (k === 11) { SHOT.O(1.5, SH.O); look(V3(.9, 1.4, -.9), POV, 60); }
  if (k === 12) { const cam = V3(0, 1.2, 0); const f = closeFace(cam, V3(0, 0, .6), 0, 0); look(cam, f, 40); }
  if (k === 13) { const cam = V3(0, 1.2, 0); const f = closeFace(cam, V3(0, 0, .6), .9, .9); look(cam, f, 40); }
  if (k === 14 || k === 15) { const st0 = k === 14 ? SHOT.U(2.5, SH.U) : SHOT.Wq(1.7, SH.Wq); const cp = camera.position.clone(); const m = new THREE.Mesh(new THREE.SphereGeometry(.015), new THREE.MeshBasicMaterial({ color: 0xff0000 })); m.position.copy(cp); scene.add(m); look(cp.clone().add(V3(.9, .7, .9)), cp, 50); }
  if (k === 16) { SHOT.Wq(1.7, SH.Wq); return { grade: 0, vol: 0 }; }
  if (k === 17) { const st0 = SHOT.Wq(1.7, SH.Wq); mia.head.visible = false; return st0; }
  if (k === 6) { mia.open(1); scene.updateMatrixWorld(); front(mia, .5); }
  if (k === 4) { noah.open(1); scene.updateMatrixWorld(); front(noah, .5); }
  if (k === 5) { stand(V3(0, 0, 0), 0, { yaw: Math.PI / 2, jaw: 0, tilt: 0, neck: 0 }); scene.updateMatrixWorld(); front(cr.face, .55, 1.3); }
  return { grade: 1, vol: 0 };
}
// ===== 2D-слой: титры, хук, подписи, таблички =====
const out = document.getElementById('out'); out.width = W; out.height = H; const ctx = out.getContext('2d');
function txt(str, x, y, size, o = {}) {
  ctx.save(); ctx.scale(K, K); ctx.font = `${o.weight || 700} ${size}px ${o.font || 'Inter'}`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  ctx.letterSpacing = (o.ls || 0) + 'px'; ctx.globalAlpha = o.alpha ?? 1;
  if (o.shadow !== false) { ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = o.blur ?? 14; }
  if (o.stroke) { ctx.lineWidth = o.stroke; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y); }
  ctx.fillStyle = o.color || '#fff'; ctx.fillText(str, x, y); ctx.restore();
}
function wrap(str, size, maxW, font = 'Inter', weight = 700) { ctx.save(); ctx.font = `${weight} ${size}px ${font}`; const ws = str.split(' '), ls = []; let cur = '';
  for (const w of ws) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { ls.push(cur); cur = w; } else cur = t; } if (cur) ls.push(cur); ctx.restore(); return ls; }
const proj = v => { const p = v.clone().project(camera); return [(p.x * .5 + .5) * 1080, (-p.y * .5 + .5) * 1920, p.z]; };
function subs(T, st) {
  const cur = VO.find(v => T >= v.t - .05 && T < v.t + v.d + .25); if (!cur) return;
  const a = clamp((T - cur.t + .05) / .12) * clamp((cur.t + cur.d + .25 - T) / .15);
  const ls = wrap(TXT[cur.id], 54, 860); const y0 = 1290 - (ls.length - 1) * 34;
  ls.forEach((l, i) => txt(l, 540, y0 + i * 68, 54, { alpha: a, stroke: 9, blur: 18, color: st.mode ? '#fff8e8' : '#ffffff' }));
}
function hookText(u, d) {
  const a = ease(u, .25, .55) * (1 - ease(u, d - .25, d)); if (a <= 0) return;
  const jit = (h1(Math.floor(u * 24)) - .5) * 3;
  txt('IF YOU BLINK,', 540 + jit, 330, 92, { font: 'Corm', weight: 700, ls: 6, alpha: a, blur: 30 });
  txt('IT GETS CLOSER.', 540 - jit, 430, 92, { font: 'Corm', weight: 700, ls: 6, alpha: a * ease(u, .9, 1.2), blur: 30, color: '#e8f0ff' });
}
function labels(ls) {
  for (const l of ls) { if (l.a <= 0) continue; const [x, y] = proj(l.at); const lx = x > 540 ? x - 330 : x + 330, ly = y - 230;
    ctx.save(); ctx.scale(K, K); ctx.globalAlpha = l.a; ctx.strokeStyle = l.red ? '#ff5a4a' : '#8fe6ff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lx, ly); ctx.lineTo(lx + (lx > x ? 160 : -160), ly); ctx.stroke(); ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); ctx.restore();
    const ax = lx + (lx > x ? 0 : -160);
    txt(l.txt, ax, ly - 34, 40, { font: 'Plex', align: 'left', alpha: l.a, color: l.red ? '#ff7a6a' : '#bff4ff', ls: 3 });
    txt(l.sub, ax, ly + 26, 30, { font: 'Plex', weight: 500, align: 'left', alpha: l.a * .9, color: '#e0f8ff' }); }
}
function stats(a) { if (a <= 0) return;
  const n1 = Math.round(8 * ease(a, 0, 1)), n2 = Math.round(28 * ease(a, 0, 1));
  txt(`${n1}%`, 300, 300, 120, { font: 'Plex', alpha: a, color: '#bff4ff' }); txt('of people', 300, 380, 32, { font: 'Plex', weight: 500, alpha: a });
  txt(`${n2}%`, 780, 300, 120, { font: 'Plex', alpha: a, color: '#bff4ff' }); txt('of students', 780, 380, 32, { font: 'Plex', weight: 500, alpha: a });
  txt('have woken up paralyzed', 540, 460, 34, { font: 'Plex', weight: 500, alpha: a * .9, color: '#e0f8ff' });
  txt('Sharpless & Barber, 2011', 540, 510, 24, { font: 'Plex', weight: 500, alpha: a * .55 });
}
function plate(p, a) { if (a <= 0) return;
  txt(p[0], 540, 250, 70, { font: 'Corm', ls: 14, alpha: a, color: '#2a1608', shadow: false });
  txt('— ' + p[1] + ' —', 540, 330, 54, { font: 'CormI', alpha: a, color: '#3a2410', shadow: false });
}
function reflection(a, t) {
  const e = macroM.eye.getWorldPosition(V3()), f = faceN(mia), up = upN(mia);
  const c = proj(e.clone().addScaledVector(f, .012)); const c2 = proj(e.clone().addScaledVector(f, .012).addScaledVector(up, .0062)); const r = Math.hypot(c2[0] - c[0], c2[1] - c[1]);
  ctx.save(); ctx.scale(K, K); ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, 7); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * .85;
  ctx.translate(c[0], c[1]); ctx.scale(-1, 1); ctx.filter = 'contrast(1.4) brightness(1.5)'; ctx.drawImage(reflCv, -r * 1.05, -r * 1.05, r * 2.1, r * 2.1);
  ctx.restore();
}
function heart(x, y, s, fill, a) { ctx.save(); ctx.scale(K, K); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 18); ctx.bezierCurveTo(-34, -6, -22, -34, 0, -16); ctx.bezierCurveTo(22, -34, 34, -6, 0, 18); ctx.closePath(); ctx.lineWidth = 4 / s; ctx.strokeStyle = '#fff'; ctx.fillStyle = '#ff3b4e'; if (fill) { ctx.shadowColor = '#ff3b4e'; ctx.shadowBlur = 25; ctx.fill(); } else ctx.stroke(); ctx.restore(); }
function bubble(x, y, s, dots, a) { ctx.save(); ctx.scale(K, K); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 4 / s; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, -4, 30, 23, 0, 0, 7); ctx.moveTo(-14, 16); ctx.lineTo(-22, 30); ctx.lineTo(-2, 18); ctx.stroke(); ctx.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { ctx.globalAlpha = a * clamp(dots * 3 - i); ctx.beginPath(); ctx.arc(-12 + i * 12, -4, 3.6, 0, 7); ctx.fill(); } ctx.restore(); }
function endCard2(u, d) {
  ctx.save(); ctx.scale(K, K); ctx.fillStyle = `rgba(0,0,0,${.35 * ease(u, 0, .5)})`; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
  const a1 = ease(u, .1, .6), a2 = ease(u, .45, .95);
  txt('Has this ever', 540, 600, 92, { font: 'Corm', alpha: a1, blur: 30 });
  txt('happened to you?', 540, 700, 92, { font: 'Corm', alpha: a2, blur: 30, color: '#dfe9ff' });
  // кнопки
  const b1 = ease(u, 1.0, 1.3), b2 = ease(u, 1.5, 1.8); const tap = clamp((u - 1.7) / .25), pulse = 1 + .35 * Math.sin(clamp(tap) * Math.PI);
  ctx.save(); ctx.scale(K, K);
  [[1180 / 2 - 230, 960, b1], [1180 / 2 - 230, 1110, b2]].forEach(([x, y, a], i) => { ctx.globalAlpha = a * .9; ctx.fillStyle = 'rgba(10,14,24,.75)'; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; const w = 720, h = 112; ctx.beginPath(); ctx.roundRect(540 - w / 2, y - h / 2, w, h, 56); ctx.fill(); ctx.stroke(); });
  ctx.restore();
  heart(540 - 270, 960, 1.3 * (u > 1.7 ? pulse : 1), u > 1.75, b1);
  txt('like if it happened to you', 540 + 40, 962, 40, { font: 'Inter', weight: 700, alpha: b1, shadow: false });
  bubble(540 - 270, 1112, 1.2 * (1 + .2 * Math.sin(clamp((u - 2.3) / .25) * Math.PI)), clamp((u - 2.3) / .6), b2);
  txt('what did YOU see?', 540 + 40, 1112, 40, { font: 'Inter', weight: 700, alpha: b2, shadow: false });
  if (u > 1.75 && u < 2.4) for (let i = 0; i < 9; i++) { const k = (u - 1.75) / .65, an = i / 9 * 6.28; ctx.save(); ctx.scale(K, K); ctx.globalAlpha = (1 - k) * b1; ctx.fillStyle = '#ff6b7a'; ctx.beginPath(); ctx.arc(270 + Math.cos(an) * 70 * k, 960 + Math.sin(an) * 70 * k, 6 * (1 - k) + 2, 0, 7); ctx.fill(); ctx.restore(); }
  txt('now look at the corner of your room.', 540, 1300, 36, { font: 'CormI', alpha: ease(u, d - 1.4, d - 1.0) * (1 - ease(u, d - .25, d)), color: '#9fb4d6' });
}
function arOverlay(mode, u, d) { // красные пометки «видений» прямо в комнате
  ctx.save(); ctx.scale(K, K); ctx.lineCap = ctx.lineJoin = 'round'; ctx.shadowColor = '#ff4d4d'; ctx.shadowBlur = 16; ctx.strokeStyle = '#ff4d4d'; ctx.fillStyle = '#ff4d4d';
  if (mode === 1) {
    const a = ease(u, .2, .6); const [x0, y0] = proj(CORNER.clone().add(V3(0, 2.25, 0))), [x1, y1] = proj(CORNER.clone().add(V3(0, 0, 0)));
    ctx.globalAlpha = a; ctx.setLineDash([14, 12]); ctx.lineWidth = 4; const h = y1 - y0, w = h * .32; ctx.strokeRect(x0 - w / 2 - 20, y0 - 20, w + 40, h + 40); ctx.setLineDash([]);
    ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x0 + w * .15, y0 + h * .07, w * .16, h * .055, .9, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x0, y0 + h * .13); ctx.lineTo(x0 - 6, y0 + h * .55); ctx.moveTo(x0 - 6, y0 + h * .55); ctx.lineTo(x0 - 30, y1); ctx.moveTo(x0 - 6, y0 + h * .55); ctx.lineTo(x0 + 20, y1); ctx.moveTo(x0, y0 + h * .2); ctx.lineTo(x0 - 50, y0 + h * .62); ctx.moveTo(x0, y0 + h * .2); ctx.lineTo(x0 + 46, y0 + h * .6); ctx.globalAlpha = a * ease(u, .5, 1.3); ctx.stroke();
    ctx.globalAlpha = a; ctx.shadowBlur = 0; ctx.font = '700 34px Plex'; ctx.textAlign = 'center'; ctx.fillText('A FIGURE IN THE ROOM', x0, y0 - 60);
    const b = ease(u, 1.25, 1.6); if (b > 0) { const [ex, ey] = proj(V3(.9, 1.7, 2.4)); const bl = (u * 2.7 % 1) < .07 ? .15 : 1; ctx.globalAlpha = b; ctx.shadowBlur = 30; ctx.beginPath(); ctx.ellipse(ex - 26, ey, 14, 9 * bl, 0, 0, 7); ctx.ellipse(ex + 26, ey, 14, 9 * bl, 0, 0, 7); ctx.fill(); ctx.shadowBlur = 0; ctx.fillText('SOMETHING WATCHING', ex, ey + 70); }
  } else {
    const [cx, cy] = proj(V3(-.42, .8, -1.75)); const a = ease(u, d * .62, d * .62 + .4); const pr = 1 + .05 * Math.sin(u * 5);
    ctx.globalAlpha = a * .45; ctx.beginPath(); ctx.ellipse(cx, cy, 150 * pr, 95 * pr, 0, 0, 7); ctx.fill(); ctx.globalAlpha = a; ctx.lineWidth = 4; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.ellipse(cx, cy, 170 * pr, 115 * pr, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.shadowBlur = 0; ctx.font = '700 36px Plex'; ctx.textAlign = 'center'; ctx.fillText('A WEIGHT ON YOUR CHEST', cx, cy - 160);
  }
  ctx.restore();
  txt('MOST PEOPLE SEE THE SAME THING', 540, 300, 42, { font: 'Inter', weight: 900, alpha: ease(u, 0, .4), stroke: 6 });
}
function endCard(u) {
  const a = ease(u, .1, .5);
  txt('Have you ever woken up', 540, 820, 64, { font: 'Corm', alpha: a });
  txt('and couldn’t move?', 540, 905, 64, { font: 'Corm', alpha: a * ease(u, .5, .9) });
  txt('glean.', 540, 1110, 76, { font: 'Inter', weight: 900, alpha: ease(u, 1.2, 1.5) });
}

const sciOff = document.createElement('canvas'); sciOff.width = W; sciOff.height = H;
// отражение в роговице Мии: настоящий рендер сцены из её глаза (Ноа склонился, за ним ОНО)
const reflCv = document.createElement('canvas'); reflCv.width = reflCv.height = 256; const reflCam = new THREE.PerspectiveCamera(70, 1, .02, 20);
function reflRender() {
  scene.updateMatrixWorld(); const e = eyeW(mia), f = faceN(mia), up = upN(mia);
  reflCam.position.copy(e).addScaledVector(f, .03); reflCam.up.set(0, 1, 0); reflCam.fov = 80; reflCam.updateProjectionMatrix(); reflCam.lookAt(noah.head.getWorldPosition(V3()).add(V3(-.15, .35, 0)));
  const vis = [macroM.root.visible, mia.head.visible, macroHair.visible]; macroM.root.visible = mia.head.visible = macroHair.visible = false;
  const oldW = renderer.domElement.width; renderer.setRenderTarget(null); renderer.setViewport(0, 0, 256, 256); renderer.render(scene, reflCam);
  const c = reflCv.getContext('2d'); c.clearRect(0, 0, 256, 256); c.drawImage(renderer.domElement, 0, renderer.domElement.height - 256, 256, 256, 0, 0, 256, 256);
  renderer.setViewport(0, 0, W, H); [macroM.root.visible, mia.head.visible, macroHair.visible] = vis;
}
// ===== кадр =====
window.SCENE = { duration: TOTAL, fps: 30, width: W, height: H };
let fontsReady = null;
setClock('3:33');
window.renderFrame = async T => {
  if (!fontsReady) fontsReady = Promise.all([
    ['Corm', 'cormorant-garamond-latin-700-normal', 'normal'], ['Corm', 'cormorant-garamond-cyrillic-700-normal', 'normal'], ['Corm', 'cormorant-garamond-cyrillic-ext-700-normal', 'normal'], ['CormI', 'cormorant-garamond-latin-700-italic', 'normal'],
    ['Inter', 'inter-latin-700-normal', '700'], ['Inter', 'inter-latin-900-normal', '900'], ['Plex', 'ibm-plex-mono-latin-700-normal', '700'], ['Plex', 'ibm-plex-mono-latin-500-normal', '500']
  ].map(([f, file, w]) => new FontFace(f, `url(fonts/${file}.woff2)`, { weight: w === 'normal' ? '700' : w }).load().then(ff => document.fonts.add(ff)))).then(() => setClock('3:33'));
  await fontsReady;
  if (!noah) { await ready; initHeads(); }
  let t = T;
  const sub = SUBL.find(x => T >= x && T < x + .1);
  const s = SHOTS.find(x => t >= x.t0 && t < x.t0 + x.d) || SHOTS[SHOTS.length - 1]; const u = t - s.t0;
  reset();
  let st = SHOT[s.id](u, s) || {};
  if (T >= 1000) st = DBG(T);
  if (sub) { stand(CORNER, T, { tilt: 1.4, jaw: .5 }); cr.root.visible = true; anatState({ k: 0 }); povLook(V3(-1.6, 1.25, 1.9), T, 50); noah.head.visible = false; st = { grade: 0, edge: .6, vol: 1, glitch: .6, exp: 1.3 }; }
  if (st.sci && !sub) { ctx.setTransform(K, 0, 0, K, 0, 0); ctx.globalAlpha = 1; sciCtx(ctx); SCI[st.sci](u, s.d); ctx.setTransform(1, 0, 0, 1, 0, 0); subs(T, st); return; }
  if (st.refl) reflRender();
  updateBlanket(); updateSet(T, st.vol ?? 1); scene.updateMatrixWorld();
  POST.uT.value = T; POST.uSeed.value = s.t0; POST.uGrade.value = st.grade ?? 0; POST.uEdge.value = st.clean ? 0 : (st.edge ?? 0); POST.uLid.value = clamp(st.lid || 0); POST.uWet.value = st.wet || 0;
  POST.uChrom.value = st.clean ? 0 : (st.chrom ?? .3); POST.uMode.value = st.mode || 0; POST.uScream.value = st.scream || 0; POST.uFlash.value = st.flash || 0; POST.uRed.value = st.red || 0;
  POST.uFade.value = st.fade ?? 1; POST.uExp.value = (st.exp ?? 1) * (st.mode ? 1.6 : 1); POST.uBloom.value = st.mode ? 0 : .35; POST.uGrain.value = st.clean ? 0 : (st.scream ? .05 : .022);
  let gl = st.glitch || 0; for (const m of MICRO) if (T >= m && T < m + .07) gl = Math.max(gl, .5); POST.uGlitch.value = gl;
  const sk = st.shake || 0; POST.uShake.value.set((h1(T * 91) - .5) * sk, (h1(T * 37) - .5) * sk);
  renderFrameGL();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(renderer.domElement, 0, 0);
  if (st.hook) hookText(u, s.d);
  if (st.ov) { ctx.save(); ctx.setTransform(K, 0, 0, K, 0, 0); sciCtx(ctx); OV[st.ov](u, s.d); ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0); }
  if (st.ar) arOverlay(st.ar, u, s.d);
  if (st.sciOver > 0) { const c2 = sciOff.getContext('2d'); c2.setTransform(K, 0, 0, K, 0, 0); sciCtx(c2); SCI.C10(99, SH.C10.d); ctx.save(); ctx.globalAlpha = st.sciOver; ctx.drawImage(sciOff, 0, 0); ctx.restore(); }
  if (st.refl) reflection(st.refl, T);
  if (st.labels) labels(st.labels);
  if (st.stats) stats(st.stats);
  if (st.plate) plate(st.plate, st.pa);
  if (st.end2) endCard2(u, s.d);
  if (st.end) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); endCard(u); }
  if (!st.scream && !st.end && !st.end2) subs(T, st);
};
