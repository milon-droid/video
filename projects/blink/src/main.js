// «DON'T BLINK» — планы, монтаж по голосу, взгляд героя (веки, слеза, размытые края), научный слой, скримеры, титры.
import { THREE, scene, camera, renderer, POST, renderFrameGL, look, W, H, K, clamp, lerp, win, sm, outE, inE, inoutE, ease, h1, noise, V3, canvasTex } from './core.js';
import { street, lamp, rim, under, amb, shadeM, setClock, updateSet, updateBlanket, blanketH, blanket, BODIES, BED, pillows, clockGlow } from './set.js';
import { makeHand, makeBody, makeMacroEye } from './people.js';
import { ready, makeScanHead } from './scan.js';
import { makeCreature, poseCreature, cSkin } from './creature.js';
import { anat, brain, setBody, anatState } from './anatomy.js';
import D from '../vo/durations.json';

// ===== люди =====
const basisQ = (x, y, z) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
const cubeRT = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType });
const cubeCam = new THREE.CubeCamera(.02, 20, cubeRT); scene.add(cubeCam);
let noah, mia, strand, cf, miaFall;
const macroHair = new THREE.Group();
const NOAH_H = V3(-.42, .735, -2.12), NOAH_Q = basisQ(V3(1, 0, 0), V3(0, 0, -1), V3(0, 1, 0));
const MIA_H = V3(.40, .72, -2.1), MIA_Q = basisQ(V3(0, 1, 0), V3(0, 0, -1), V3(-1, 0, 0)).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), .12));
function initHeads() {
  noah = makeScanHead('noah', { iris: ['#2a1c12', '#5e4028'], env: cubeRT.texture });
  mia = makeScanHead('mia', { iris: ['#26321f', '#5f6e44'], env: cubeRT.texture });
  scene.add(noah.head, mia.head);
  noah.head.position.copy(NOAH_H); noah.head.quaternion.copy(NOAH_Q);
  mia.head.position.copy(MIA_H); mia.head.quaternion.copy(MIA_Q);
  { const hairT = canvasTex(256, 256, (c, W2, H2) => { c.fillStyle = '#070504'; c.fillRect(0, 0, W2, H2); for (let i = 0; i < 2500; i++) { c.strokeStyle = `rgba(${40 + h1(i) * 30},${26 + h1(i) * 18},14,${.2 + h1(i + 1) * .3})`; c.lineWidth = .7; const x = h1(i * 3) * W2; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 15, H2 * .3, x - 15, H2 * .6, x + (h1(i) - .5) * 30, H2); c.stroke(); } });
    const hm = new THREE.MeshStandardMaterial({ map: hairT, color: 0x777777, roughness: .55 });
    const mass = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), hm); mass.scale.set(.11, .13, .1); mass.position.set(0, .1, -.04); mia.head.add(mass); mass.castShadow = true;
    const fall = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), hm); fall.scale.set(.075, .1, .028); fall.position.set(.0, .09, .095); fall.rotation.z = .2; mia.head.add(fall); miaFall = fall; }
  strand = new THREE.Group(); mia.head.add(strand); strand.position.set(.0, .12, .085);
  for (let i = 0; i < 0; i++) { const pts = [V3(0, 0, 0), V3(-.01 + i * .003, -.04, .012), V3(-.02 + i * .004, -.09, .018), V3(-.015 + i * .005, -.13, .01)].map(p => p.add(V3((i - 4) * .004, 0, 0))); const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .0007 + (i % 3) * .0003, 4), new THREE.MeshStandardMaterial({ color: 0x0a0605, roughness: .5 })); tb.castShadow = true; strand.add(tb); }
  cf = makeScanHead('creature'); scene.add(cf.head); cf.head.scale.setScalar(1.18);
  const face = makeScanHead('creature'); cr.headJ.add(face.head); face.head.scale.setScalar(1.18); face.head.position.set(0, 0, 0); cr.face = face;
}
const macroN = makeMacroEye({ iris: ['#2e1d10', '#6e4a2a'], env: cubeRT.texture }), macroM = makeMacroEye({ iris: ['#25331f', '#62724a'], env: cubeRT.texture, tone: 0xe0c2b4 });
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
  BODIES.push({ x: -.42, z: -1.97, rx: .3, rz: .14, h: .2 }, { x: .5, z: -1.97, rx: .2, rz: .15, h: .24 });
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
  { id: 'A', lines: ['l01'], lead: .5, tail: .5, min: 3.0 },
  { id: 'B', lines: ['l02'], lead: .2, tail: .3, min: 3.6 },
  { id: 'C', lines: ['l03', 'l04'], lead: .1, gap: .35, tail: .3, min: 5 },
  { id: 'D', lines: ['l05'], lead: .15, tail: .4, min: 4.5 },
  { id: 'E', lines: ['l06'], lead: .15, tail: .3, min: 3.5 },
  { id: 'F', lines: ['l07'], lead: .1, tail: .2, min: 2.4 },
  { id: 'G', lines: ['l07b', 'l08'], lead: .1, gap: .3, tail: .5, min: 4 },
  { id: 'H', lines: ['l09'], lead: .15, tail: .3, min: 3.4 },
  { id: 'I', lines: ['l10'], lead: .2, tail: .7, min: 3.5 },
  { id: 'J', lines: ['l11'], lead: .4, tail: .5, min: 4.5 },
  { id: 'Kb', lines: ['l12'], lead: .1, tail: .05, min: 2.6 },
  { id: 'L', lines: ['l13'], lead: .25, tail: .8, min: 2.6 },
  { id: 'M', lines: ['l14'], lead: .2, tail: .3, min: 2.2 },
  { id: 'N', lines: ['l14b'], lead: .1, tail: .4, min: 2.8 },
  { id: 'O', lines: [], min: 2.3 },
  { id: 'P', lines: ['l15'], lead: .9, tail: 1.6, min: 3.2 },
  { id: 'Q', lines: [], min: 1.1 },
  { id: 'R', lines: ['l16'], lead: .9, tail: .4, min: 4 },
  { id: 'S', lines: ['l17'], lead: .2, tail: .4, min: 3 },
  { id: 'T', lines: ['l18'], lead: 1.4, tail: .9, min: 3.4 },
  { id: 'U', lines: ['l19'], lead: .2, tail: .4, min: 3.8 },
  { id: 'V', lines: ['l20'], lead: .2, tail: .3, min: 3 },
  { id: 'Wq', lines: [], min: 2.2 },
  { id: 'Z', lines: [], min: 2.8 },
];
const TXT = { l01: "If you blink... it gets closer.", l02: "Every night, your brain paralyzes you. On purpose.", l03: "So you don't act out your dreams.", l04: "Only two things stay yours. Your breath... and your eyes.", l05: "Sometimes you wake up too early. Your mind is awake. Your body isn't.", l06: "And almost everyone sees the same thing. Someone in the room.", l07: "In Japan, it's kanashibari.", l07b: "In Kazakhstan... kara basu.", l08: "The black one that presses.", l09: "Doctors say it's just your fear center, misfiring in the dark.", l10: "That's what doctors say. They've never seen mine.", l11: "It started in March. I wake up. I can't move. And it's there.", l12: "It never moves while I'm watching. But every time I blink...", l13: "...it gets closer.", l14: "So I don't blink.", l14b: "Just move one finger. Just one.", l15: "...It was gone.", l16: "Then I could move. Light on. It was over.", l17: "Mia was still asleep. Thank God.", l18: "Mia?", l19: "She couldn't move. She was looking at something behind me.", l20: "And she was trying so hard... not to blink." };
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
const SUBL = [SH.B.t0 + 2.1, SH.D.t0 + 1.4, SH.H.t0 + 2.0];
const MICRO = [SH.C.t0 + 1.2, SH.E.t0 + .6, SH.I.t0 + 2.6, SH.J.t0 + 3.2, SH.N.t0 + 1.0, SH.S.t0 + 1.8, SH.U.t0 + 2.5];

// ===== позы =====
const CORNER = V3(-1.5, 0, 1.0), FOOT = V3(-.55, 0, -.05), SIDE = V3(-1.05, 0, -1.85);
const POV = V3(-.42, .86, -2.19);
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
function reset() {
  noah.head.visible = mia.head.visible = true; if (cf) { cf.head.visible = false; cf.jaw(0); cf.tilt(0); } macroN.root.visible = macroM.root.visible = false; macroHair.visible = false; blanket.visible = true; hand.hand.visible = false; body.g.visible = false; cr.root.visible = true; tear.visible = false; strand.visible = true;
  noah.open(0); mia.open(0); cr.face.jaw(0); noah.look(0, 0); mia.look(0, 0);
  street.intensity = 260; street.target.position.set(-1.6, .35, 1.25); street.color.set(0x8fb4ff);
  lamp.intensity = 0; shadeM.emissiveIntensity = 0; rim.intensity = 0; under.intensity = 0; amb.intensity = .32; clockGlow.intensity = .25;
  cSkin.color.set(0x8c877c); cr.face.mat.color.set(0xb8b8b0); anatState({ k: 0 }); bodiesDefault();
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
  B(u, s) { mia.head.visible = false; // наука: сверху над спящим, мозг загорается
    stand(CORNER, u); const k = ease(u, .1, 1.2); sciFill();
    look(V3(-.22, lerp(1.75, 1.5, ease(u, 0, s.d)), -1.45), V3(-.42, .7, -1.95), 44, -.12);
    anatState({ k, off: -1, t: u });
    return { grade: 2, vol: .4, labels: [{ at: brain.getWorldPosition(V3()), txt: 'REM SLEEP', sub: 'brain: wide awake', a: ease(u, .8, 1.3) }] };
  },
  C(u, s) { mia.head.visible = false; // тело «выключено»: свет гаснет вниз по нервам; глаза и дыхание остаются
    stand(CORNER, u); const off = ease(u, .2, 2.4) * 1.05; sciFill();
    const p = ease(u, 0, s.d, inoutE);
    look(V3(lerp(-.15, -.28, p), lerp(1.4, 1.2, p), lerp(-.9, -1.55, p)), V3(-.42, .65, -1.3).lerp(faceC(noah), p), 46, -.12);
    anatState({ k: 1, off, eyes: ease(u, s.d * .55, s.d * .7), t: u });
    bodiesDefault(-Math.sin(u * 1.6) * .3);
    return { grade: 2, vol: .4, labels: [{ at: V3(-.42, BED.top + .1, -1.3), txt: 'REM ATONIA', sub: 'muscles: OFF', a: ease(u, .6, 1.1) }] };
  },
  D(u, s) { mia.head.visible = false; // глаза распахиваются в выключенном теле
    stand(CORNER, u); const op = ease(u, .6, .75); sciFill(.8);
    noah.open(op); noah.look(noise(9, u * 6) * .1 * op, noise(10, u * 5) * .08 * op);
    const f = faceC(noah); lookUp(f.clone().add(V3(.02, .34 - u * .01, .02)), f, V3(0, 0, -1), 38);
    anatState({ k: .06, off: 1.1, eyes: 0, t: u });
    return { grade: lerp(2, 1.6, op), vol: .2, stats: ease(u, 1.4, 2.0), glitch: op > 0 && op < 1 ? .3 : 0 };
  },
  E(u, s) { // гравюра «Европа»: оно у кровати склоняется над спящим (профиль)
    mia.head.visible = false; const nf = faceC(noah);
    stand(V3(-1.12, 0, -1.8), u, { lit: 1, yaw: Math.PI / 2, lean: .75, neck: .9, tilt: 1.0, reach: .45, pitch: .45 }); faceTo(nf); placeFace(nf.clone().add(V3(-.2, .38, .05)), nf);
    look(V3(1.35 - u * .04, 1.0, -1.65), V3(-.75, 1.05, -1.9), 46);
    lamp.intensity = 3; amb.intensity = .9; rim.position.set(-1.9, 1.9, -1.4); rim.intensity = 4; rim.distance = 4;
    return { mode: 1, grade: 1, vol: 0, plate: ['EUROPE', 'the Night Hag'], pa: ease(u, .2, .6) };
  },
  F(u, s) { // укиё-э «Япония»: оно заглядывает через изголовье
    mia.head.visible = false; const nf = faceC(noah);
    stand(V3(-.42, 0, BED.z0 - .2), u, { lit: 1, yaw: 0, lean: .8, neck: 1.0, tilt: .6, reach: .3, pitch: .5 }); faceTo(nf); placeFace(nf.clone().add(V3(.02, .4, -.1)), nf);
    look(V3(-.3, 1.55 - u * .04, -.55), V3(-.42, 1.0, -2.25), 46);
    lamp.intensity = 2.5; amb.intensity = .9; rim.position.set(-.4, 2.3, -2.4); rim.intensity = 4; rim.distance = 4;
    return { mode: 2, grade: 1, vol: 0, plate: ['JAPAN', 'kanashibari'], pa: ease(u, .2, .6) };
  },
  G(u, s) { // «Казахстан»: чёрная фигура давит на грудь
    mia.head.visible = false; const press = ease(u, 1.4, 2.6); const nf = faceC(noah);
    stand(V3(-1.05, 0, -1.6), u, { yaw: Math.PI / 2, lean: .95, neck: .8, tilt: .25, reach: 1, pitch: .5, curl: .8 }); cSkin.color.set(0x050505); cr.face.mat.color.set(0x0c0c0c);
    faceTo(nf); placeFace(nf.clone().add(V3(-.1, .3, .2 - press * .04)), nf); bodiesDefault(press * 1.3);
    look(V3(1.3 + u * .03, .95, -1.2), V3(-.7, .95, -1.8), 46);
    lamp.intensity = 3; amb.intensity = .9; rim.position.set(-1.9, 1.9, -1.4); rim.intensity = 3; rim.distance = 4;
    return { mode: 1, grade: 1, vol: 0, plate: ['KAZAKHSTAN', 'қара басу'], pa: ease(u, .2, .6) };
  },
  H(u, s) { mia.head.visible = false; // миндалина: «центр страха»
    stand(CORNER, u); noah.head.visible = false; sciFill(.3);
    const c = brain.getWorldPosition(V3()); const a = -.6 + u * .25;
    look(c.clone().add(V3(Math.sin(a) * .3, .2, Math.cos(a) * .3)), c, 36);
    const fire = ease(u, .7, 1.0) * (.75 + .25 * Math.sin(u * 22));
    anatState({ k: .7, off: 1.1, amy: fire, t: u });
    return { grade: 2, vol: 0, labels: [{ at: c, txt: 'AMYGDALA', sub: u > 2.2 ? 'false alarm?' : 'threat detected', a: ease(u, .9, 1.3), red: 1 }], exp: .9 };
  },
  I(u, s) { // научный слой гаснет — тёмная комната, наезд к углу
    stand(CORNER, u, { tilt: 1.15 }); const f = ease(u, 0, 1.2);
    anatState({ k: (1 - f) * .5, off: 1.1, t: u });
    const p = ease(u, 0, s.d, inoutE);
    look(V3(lerp(-.4, -.55, p), lerp(1.7, 1.35, p), lerp(-1.7, -1.0, p)), V3(-1.5, 1.4, 1.0), 50);
    cr.root.visible = u > s.d - .9;   // фигура появляется в углу на последних кадрах
    return { grade: lerp(2, 0, f), vol: f, glitch: u > s.d - .95 && u < s.d - .8 ? .8 : 0 };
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
    return { grade: lit ? 1 : 0, edge: lit ? .3 : .7, vol: lit ? .15 : 1, fade: u < .25 ? 0 : 1, exp: lit ? lerp(2.2, 1, ease(u, 1.35, 1.8)) : 1 };
  },
  S(u, s) { // Мия спит
    cr.root.visible = false; noah.head.visible = false; lamp.intensity = 4.5; shadeM.emissiveIntensity = 2.2;
    look(V3(-.25, 1.3, -1.75), V3(1.15, .6, -2.24), 32 - u * .8);
    return { grade: 1, edge: .3, vol: .15 };
  },
  T(u, s) { // «Mia?» — прядь сползает с лица: глаз открыт, не моргает
    cr.root.visible = false; noah.head.visible = false; lamp.intensity = 4.5; shadeM.emissiveIntensity = 2.2;
    const sw = ease(u, .7, 1.5, inoutE); macroHair.visible = true; macroHair.position.set(sw * .03, sw * .05, sw * .004);
    useMacro(mia, macroM, 1, .25 + noise(12, u * 8) * .01, .06);
    eyeECU(mia, u, lerp(.2, .15, ease(u, 0, s.d)), -.01, 30); rim.intensity = 0; cube(mia, [macroM.root]);
    return { grade: 1, edge: .35, vol: .1 };
  },
  U(u, s) { // глаз Мии крупно: в роговице — Ноа и ОНО за ним
    stand(V3(-1.25, 0, -1.6), u, { lit: 1, yaw: yawTo(V3(-1.25, 0, -1.6), MIA_H), tilt: 1.2, lean: .2, neck: .6, reach: 0, pitch: .2 });
    body.g.visible = true; body.g.position.set(-.42, .74, -1.97); body.g.rotation.set(0, Math.PI / 2, 0); noah.head.visible = true; noah.head.position.set(-.4, 1.1, -1.97); noah.head.quaternion.copy(basisQ(V3(0, 0, -1), V3(0, 1, 0), V3(1, 0, 0))); noah.open(1);
    lamp.intensity = 4.5; shadeM.emissiveIntensity = 2.2; useMacro(mia, macroM, 1, .25, .08 + noise(13, u * 9) * .015);
    eyeECU(mia, u, lerp(.085, .075, ease(u, 0, s.d)), -.005, 30); rim.intensity = 0;
    cube(mia, [macroM.root]);
    return { grade: 1, edge: .3, vol: 0, chrom: .5, refl: ease(u, .3, 1.2) };
  },
  V(u, s) { // её глаз дрожит, слеза
    stand(V3(-1.25, 0, -1.6), u, { lit: 1, yaw: yawTo(V3(-1.25, 0, -1.6), MIA_H), tilt: 1.25, lean: .25, neck: .65, reach: 0, pitch: .25 });
    body.g.visible = true; body.g.position.set(-.42, .74, -1.97); body.g.rotation.set(0, Math.PI / 2, 0); noah.head.visible = true; noah.head.position.set(-.4, 1.1, -1.97); noah.head.quaternion.copy(basisQ(V3(0, 0, -1), V3(0, 1, 0), V3(1, 0, 0))); noah.open(1);
    lamp.intensity = 4.5; shadeM.emissiveIntensity = 2.2; useMacro(mia, macroM, 1 - ease(u, 1.5, s.d) * .12, .25 + noise(14, u * 14) * .03, .08);
    eyeECU(mia, u, .075, -.004, 28, noise(15, u) * .02);
    tear.visible = true; const e = eyeW(mia); tear.position.copy(e).add(V3(-.005, -.012 - ease(u, .5, s.d) * .015, .01));
    cube(mia, [macroM.root]);
    return { grade: 1, edge: .35, vol: 0, chrom: .5, refl: 1 };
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
  Z(u, s) { return { fade: 0, end: 1 }; },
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
function reflection(a, t) { // отражение в роговице Мии: Ноа и за ним ОНО (рисуется поверх зрачка)
  const e = macroM.eye.getWorldPosition(V3()), f = faceN(mia), up = upN(mia);
  const c = proj(e.clone().addScaledVector(f, .012)), r = Math.hypot(...proj(e.clone().addScaledVector(f, .012).addScaledVector(up, .0058)).slice(0, 2).map((v, i) => v - c[i]));
  ctx.save(); ctx.scale(K, K); ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, 7); ctx.clip(); ctx.globalAlpha = a * .62; ctx.filter = `blur(${(r / 70).toFixed(1)}px)`;
  const g = ctx.createRadialGradient(c[0] - r * .2, c[1] - r * .3, 1, c[0], c[1], r); g.addColorStop(0, 'rgba(255,190,120,.55)'); g.addColorStop(1, 'rgba(60,30,10,0)'); ctx.fillStyle = g; ctx.fillRect(c[0] - r, c[1] - r, 2 * r, 2 * r);
  const sx = c[0] - r * .1, sy = c[1] + r * .15, k = r / 60;
  ctx.fillStyle = 'rgba(10,6,4,.95)'; ctx.beginPath(); ctx.ellipse(sx, sy - 18 * k, 9 * k, 11 * k, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(sx, sy + 14 * k, 22 * k, 16 * k, 0, Math.PI, 0); ctx.fill(); // Ноа
  const bx = sx + 20 * k + Math.sin(t * .7) * k, by = sy - 34 * k; ctx.save(); ctx.translate(bx, by); ctx.rotate(1.0);
  ctx.fillStyle = 'rgba(205,210,200,.9)'; ctx.beginPath(); ctx.ellipse(0, 0, 6 * k, 9 * k, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,.9)'; ctx.beginPath(); ctx.arc(-2.2 * k, -1 * k, 1.6 * k, 0, 7); ctx.arc(2.2 * k, -1 * k, 1.6 * k, 0, 7); ctx.fill(); ctx.restore(); // бледное лицо над плечом
  ctx.fillStyle = 'rgba(15,12,10,.85)'; ctx.beginPath(); ctx.moveTo(bx - 4 * k, by + 8 * k); ctx.lineTo(bx + 5 * k, by + 8 * k); ctx.lineTo(bx + 9 * k, by + 60 * k); ctx.lineTo(bx - 7 * k, by + 60 * k); ctx.fill();
  ctx.restore();
}
function endCard(u) {
  const a = ease(u, .1, .5);
  txt('Have you ever woken up', 540, 820, 64, { font: 'Corm', alpha: a });
  txt('and couldn’t move?', 540, 905, 64, { font: 'Corm', alpha: a * ease(u, .5, .9) });
  txt('glean.', 540, 1110, 76, { font: 'Inter', weight: 900, alpha: ease(u, 1.2, 1.5) });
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
  updateBlanket(); updateSet(T, st.vol ?? 1); scene.updateMatrixWorld();
  POST.uT.value = T; POST.uSeed.value = s.t0; POST.uGrade.value = st.grade ?? 0; POST.uEdge.value = st.edge ?? 0; POST.uLid.value = clamp(st.lid || 0); POST.uWet.value = st.wet || 0;
  POST.uChrom.value = st.chrom ?? .3; POST.uMode.value = st.mode || 0; POST.uScream.value = st.scream || 0; POST.uFlash.value = st.flash || 0; POST.uRed.value = st.red || 0;
  POST.uFade.value = st.fade ?? 1; POST.uExp.value = (st.exp ?? 1) * (st.mode ? 1.6 : 1); POST.uBloom.value = st.mode ? 0 : .35; POST.uGrain.value = st.mode ? .02 : (st.scream ? .14 : .07);
  let gl = st.glitch || 0; for (const m of MICRO) if (T >= m && T < m + .07) gl = Math.max(gl, .5); POST.uGlitch.value = gl;
  const sk = st.shake || 0; POST.uShake.value.set((h1(T * 91) - .5) * sk, (h1(T * 37) - .5) * sk);
  renderFrameGL();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(renderer.domElement, 0, 0);
  if (st.hook) hookText(u, s.d);
  if (st.refl) reflection(st.refl, T);
  if (st.labels) labels(st.labels);
  if (st.stats) stats(st.stats);
  if (st.plate) plate(st.plate, st.pa);
  if (st.end) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); endCard(u); }
  if (!st.scream && !st.end) subs(T, st);
};
