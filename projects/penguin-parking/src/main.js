// Penguin Parking — whole film in one scene. window.renderFrame(t) sets every object for time t (seconds).
// Timing comes only from config.json (shot frame ranges). Rendered by tools/render.mjs (Playwright + ffmpeg).
import * as THREE from 'three';
import cfg from '../config.json';
import { buildSet } from './set.js';
import { makeCar } from './cars.js';
import { CAST, HATCH, SUV, buildMotion, spiralPose, S0, SP, ORDER0 } from './layout.js';
import { TYPES } from './dims.js';
import { makeSnow, makeHaze, makeExhaust } from './fx.js';
import { makeOwner } from './owner.js';
import { clamp, lerp, smooth, ease, easeOut, win, keys, noise1 } from './util.js';

const W = cfg.output.width, H = cfg.output.height, FPS = cfg.fps;
window.SCENE = { duration: cfg.frames / FPS, fps: FPS, width: W, height: H };
const SHOTS = cfg.shots.map((s) => ({ ...s, t0: (s.from - 1) / FPS, t1: s.to / FPS, dur: (s.to - s.from + 1) / FPS }));
const shotAt = (t) => { const f = Math.floor(t * FPS + 1e-6) + 1; return SHOTS.find((s) => f >= s.from && f <= s.to) || SHOTS[SHOTS.length - 1]; };
const SH = (id) => SHOTS.find((s) => s.id === id);

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(window.devicePixelRatio || 1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, .1, 900);
const PX = renderer.getPixelRatio();

const S = buildSet(scene);
const motion = buildMotion(cfg);              // also fixes the huddle order (ORDER0) and slots (S0)
const cars = CAST.map((c) => { const car = makeCar(c.type, c.color, { battery: c.id === HATCH, id: c.id }); scene.add(car.root); return car; });
const owner = makeOwner(scene);
const snow = makeSnow(scene), haze = makeHaze(scene), exhaust = makeExhaust(scene);
const HC = new THREE.Vector3(SP.cx, 0, SP.cz);
const { info } = motion;
window.MOTION_INFO = { order: ORDER0, rollEnd: info.rollEndMax - info.T5, off: info.off, rate: info.RATE, hatchEdge: info.hatchEdge, hatchIn: info.hatchIn, hatchCentre: info.hatchCentre };

// ---------- tyre tracks: sampled once, drawn up to the visible moment ----------
const TRACK = CAST.map((c) => {
  const T = TYPES[c.type], pts = [];
  const push = (p, tt) => { const rx = Math.cos(p.h), rz = -Math.sin(p.h), off = T.W / 2 - .12, bx = p.x - Math.sin(p.h) * 1.1, bz = p.z - Math.cos(p.h) * 1.1;
    const last = pts[pts.length - 1]; if (last && Math.hypot(last.x - p.x, last.z - p.z) < .12) return;
    pts.push({ t: tt, x: p.x, z: p.z, L: [bx + rx * off, bz + rz * off], R: [bx - rx * off, bz - rz * off] }); };
  for (let tt = info.T5; tt <= info.rollEndMax + .1; tt += .06) push(motion.TL[c.id].pose(tt), tt);   // roll clock
  const waves = [];
  for (let tt = info.T7; tt <= info.T7e; tt += .05) { const p = motion.WTL[c.id].pose(tt); waves.push({ t: tt, p }); }
  return { roll: pts, waves, T };
});
let trackKey = '';
function drawTracks(t) {
  const shot = shotAt(t);
  let rc = -1, wt = -1;                                   // roll clock limit, wave time limit
  if (shot.id === 5) rc = info.rollClock(t);
  else if (shot.id >= 6 || shot.id === 1) rc = 1e9;
  if (shot.id === 7) wt = t; else if (shot.id >= 8 || shot.id === 1) wt = 1e9;
  const key = `${rc.toFixed(2)}|${wt.toFixed(2)}`; if (key === trackKey) return; trackKey = key;
  const dawn = shot.light === 'dawn', tracks = [];
  for (const tr of TRACK) {
    const r = tr.roll.filter((q) => q.t <= rc);
    if (r.length > 1) { tracks.push({ pts: r.map((q) => q.L), a: dawn ? .55 : .8 }); tracks.push({ pts: r.map((q) => q.R), a: dawn ? .55 : .8 }); }
    if (wt > 0) {
      const w = []; for (const q of tr.waves) { if (q.t > wt) break; const p = q.p, rx = Math.cos(p.h), rz = -Math.sin(p.h), off = tr.T.W / 2 - .12;
        const last = w[w.length - 1]; if (last && Math.hypot(last.x - p.x, last.z - p.z) < .12) continue;
        w.push({ x: p.x, z: p.z, L: [p.x - Math.sin(p.h) * 1.1 + rx * off, p.z - Math.cos(p.h) * 1.1 + rz * off], R: [p.x - Math.sin(p.h) * 1.1 - rx * off, p.z - Math.cos(p.h) * 1.1 - rz * off] }); }
      if (w.length > 1) { tracks.push({ pts: w.map((q) => q.L), a: dawn ? .45 : .7 }); tracks.push({ pts: w.map((q) => q.R), a: dawn ? .45 : .7 }); }
    }
  }
  S.drawGround(tracks);
}

// ---------- on-screen text ----------
const textEl = document.getElementById('caption');
const SAFE = cfg.safeArea;
const TEXT_Y = { 1: .17, 2: .66, 6: .17, 11: .18 };
function setText(t, shot) {
  const item = cfg.texts.find((x) => x.shot === shot.id);
  if (!item) { textEl.style.opacity = 0; return; }
  const u = t - shot.t0, last = shot.id === SHOTS[SHOTS.length - 1].id;
  const a = smooth(.25, .6, u) * (last ? 1 : 1 - smooth(shot.dur - .35, shot.dur - .05, u));
  const a2 = shot.id === 11 ? smooth(1.9, 2.3, u) : a;
  textEl.textContent = item.text.replace(/(\d) (AM|PM)/, '$1\u00a0$2');
  textEl.style.opacity = a2;
  textEl.style.top = `${TEXT_Y[shot.id] * H}px`;
  textEl.style.transform = `translate(-50%, ${(1 - easeOut(shot.id === 11 ? (u - 1.9) / .5 : (u - .25) / .45)) * 18}px)`;
  // the caption must stay inside the safe area (middle 60% of the width, clear of the app buttons)
  const r = textEl.getBoundingClientRect();
  if (a2 > .5 && (r.left < SAFE.x0 * W - 1 || r.right > SAFE.x1 * W + 1 || r.top < SAFE.y0 * H || r.bottom > SAFE.y1 * H)) {
    (globalThis.TEXT_ISSUES || (globalThis.TEXT_ISSUES = [])).push({ t, text: item.text, box: `${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}` });
  }
}

// ---------- car acting ----------
const rankFromSUV = CAST.map((c) => c.id).filter((id) => id !== SUV)
  .sort((a, b) => Math.hypot(CAST[a].x0 - CAST[SUV].x0, CAST[a].z0 - CAST[SUV].z0) - Math.hypot(CAST[b].x0 - CAST[SUV].x0, CAST[b].z0 - CAST[SUV].z0));
const blink2 = (u, a) => (u > a && u < a + .22) || (u > a + .42 && u < a + .64) ? 1 : 0;
function carState(id, t, shot) {
  const u = t - shot.t0, p = motion.pose(id, shot.id === 1 ? SH(9).t0 : t), c = CAST[id], hero = id === HATCH, ph = id * 1.37;   // shot 1 = the morning after
  const st = { x: p.x, z: p.z, heading: p.h, eyes: 0, lidL: 0, lidR: 0, hazard: 0, mirrors: 0, frost: .55, bodyFrost: .45, tail: 0, warm: 0, squash: 0, shiver: 0, wiper: 0, battery: null };
  const sleepy = () => { st.lidL = st.lidR = .55; };
  switch (shot.id) {
    case 1: st.mirrors = 1; st.frost = hero ? .12 : .3; st.bodyFrost = .15; break;
    case 2: sleepy(); st.shiver = (noise1(t * 3, id) > .78) ? t : 0; if (hero) { st.eyes = .12 + noise1(t * 9, 3) * .2; st.lidL = st.lidR = .4; } break;
    case 3:
      sleepy();
      if (hero) {
        st.frost = lerp(.3, .97, smooth(0, shot.dur, u)); st.bodyFrost = lerp(.5, .8, u / shot.dur);
        st.eyes = clamp(.1 + noise1(t * 14, 5) * .55 * (noise1(t * 3, 9) > .35 ? 1 : .2)); st.lidL = st.lidR = .38 + noise1(t * 2, 4) * .15;
        st.shiver = t; st.squash = Math.sin(t * 38) * .012;
        st.battery = { level: .12, on: Math.floor(u * 2.2) % 2 === 0 };
      }
      break;
    case 4: {
      if (id === SUV) { st.eyes = smooth(.1, .35, u) * .8; st.lidL = st.lidR = .55 * (1 - smooth(.1, .3, u)); st.hazard = blink2(u, .55) || blink2(u, 1.05) ? 1 : 0; st.hazard = (u > .55 && u < .8) || (u > 1.05 && u < 1.3) ? 1 : 0; st.tail = .4; }
      else {
        const k = rankFromSUV.indexOf(id), d = 1.55 + k * .11;
        st.eyes = (hero ? .45 + noise1(t * 10, 2) * .2 : .7) * smooth(d, d + .2, u); st.lidL = st.lidR = .55 * (1 - smooth(d, d + .2, u)) + (hero ? .2 : 0);
        st.hazard = blink2(u, d); st.tail = .35 * smooth(d, d + .2, u);
        if (hero) st.frost = .95; if (hero) st.shiver = t;
      }
      break;
    }
    case 5: {
      const rc = info.rollClock(t), rs = info.rollStart[id];
      st.eyes = hero ? .5 + noise1(t * 8, 1) * .2 : .75; st.tail = .4;
      st.mirrors = smooth(rs, rs + .5, rc); if (hero) st.frost = .9;
      break;
    }
    case 6: {
      const m = smooth(.6, 4.6, u);
      st.mirrors = 1; st.eyes = .38; st.warm = .85; st.lidL = st.lidR = .28; st.tail = .25;
      st.frost = lerp(hero ? .85 : .55, .04, m); st.bodyFrost = lerp(.45, .08, m);
      st.squash = Math.sin(t * 1.6 + ph) * .012;
      break;
    }
    case 7: {
      st.mirrors = 1; st.eyes = .42; st.warm = .8; st.lidL = st.lidR = .25; st.frost = .04; st.bodyFrost = .06; st.tail = .25;
      if (hero) {
        const cold = smooth(info.hatchEdge - .3, info.hatchEdge + .9, t) * (1 - smooth(info.hatchIn + .4, info.hatchCentre + .1, t));
        st.frost = lerp(.04, .88, cold); st.bodyFrost = lerp(.06, .6, cold); st.warm = lerp(.8, 0, cold);
        st.eyes = lerp(.42, .15 + noise1(t * 12, 7) * .25, cold); st.shiver = cold > .3 ? t : 0;
      }
      break;
    }
    case 8: {
      st.mirrors = 1; st.eyes = .32; st.warm = .85; st.lidL = st.lidR = .3; st.frost = .03; st.bodyFrost = .05; st.tail = .2;
      st.squash = Math.sin(t * 1.6 + ph) * .01;
      if (hero) {
        const lv = Math.floor(lerp(.18, 1, smooth(.25, 2.0, u)) * 20) / 20;
        st.battery = { level: lv, on: true };
        const steady = smooth(1.7, 2.1, u);
        st.eyes = lerp(.3 + noise1(t * 12, 7) * .25, 1, steady); st.warm = 1; st.lidL = st.lidR = lerp(.3, 0, steady);
        st.wiper = win(u, 2.2, 2.95, .35, .35); st.squash = Math.sin(clamp((u - 2.05) / .35) * Math.PI) * -.035;
      }
      break;
    }
    case 9: {
      const door = 1.0, frozen = u > door + .12;
      st.mirrors = 1; st.frost = hero ? .1 : .28; st.bodyFrost = .15; st.warm = .6;
      if (!frozen) { st.eyes = .3; st.lidL = st.lidR = .3; st.squash = Math.sin(t * 1.7 + ph) * .014; st.tail = .2;
        const j = Math.sin(t * 2.3 + ph) * .06; const fx = Math.sin(p.h), fz = Math.cos(p.h); st.x += fx * j; st.z += fz * j; }
      else { st.eyes = 0; st.lidL = st.lidR = 0; st.squash = u < door + .3 ? .02 * Math.sin((u - door - .12) / .18 * Math.PI) : 0; }
      break;
    }
    case 10: {
      st.mirrors = 1; st.frost = .28; st.bodyFrost = .15;
      if (hero) {
        const on = smooth(2.55, 2.7, u); st.eyes = on; st.tail = on * .9; st.warm = .5; st.frost = lerp(.12, 0, smooth(2.9, 3.6, u));
        st.squash = u > 2.55 && u < 3.3 ? Math.sin((u - 2.55) * 45) * .02 * (1 - (u - 2.55) / .75) : 0;
        st.wiper = win(u, 2.9, 3.7, .4, .4);
      }
      break;
    }
    case 11: {
      st.mirrors = 1; st.frost = .28; st.bodyFrost = .15;
      if (hero) { st.eyes = 1; st.tail = .9; st.warm = .5; st.frost = 0; }
      if (id === SUV) {
        const outer = suvOuterEye();
        const on = smooth(1.35, 1.5, u) * (1 - smooth(2.6, 2.85, u));
        const lid = smooth(1.72, 1.82, u) * (1 - smooth(1.94, 2.06, u));
        st.eyes = on * .5; if (outer === 0) { st.eyeL = 1; st.eyeR = .0; st.lidL = lid; } else { st.eyeR = 1; st.eyeL = .0; st.lidR = lid; }
        st.squash = lid * .02;
      }
      break;
    }
  }
  return st;
}
function suvOuterEye() {
  const p = spiralPose(S0[SUV]), rx = Math.cos(p.h), rz = -Math.sin(p.h), T = TYPES.suv;
  const dL = Math.hypot(p.x - rx * T.eyeX - HC.x, p.z - rz * T.eyeX - HC.z), dR = Math.hypot(p.x + rx * T.eyeX - HC.x, p.z + rz * T.eyeX - HC.z);
  return dL > dR ? 0 : 1;   // 0 = eye at local -x
}

// ---------- cameras ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const vlerp = (a, b, k) => a.clone().lerp(b, k);
function topDown(h, rot = 0) { return { pos: V(HC.x, h, HC.z + .001), look: HC.clone(), up: V(Math.sin(rot), 0, -Math.cos(rot)), fov: 36 }; }
function carFrame(id) {
  const p = spiralPose(S0[id]); const f = V(Math.sin(p.h), 0, Math.cos(p.h)), r = V(Math.cos(p.h), 0, -Math.sin(p.h));
  return { P: V(p.x, 0, p.z), f, r };
}
function cameraFor(t, shot) {
  const u = t - shot.t0, k = u / shot.dur;
  switch (shot.id) {
    case 1: return topDown(lerp(135, 76, easeOut(k)), lerp(-.35, 0, easeOut(k)));
    case 2: {   // thermometer close-up, then tilt down to reveal the rows under the streetlamp
      const th = S.thermoPos, m = ease(smooth(1.35, 2.75, u));
      const pos = vlerp(V(th.x + .13, th.y + .02, th.z + .98), V(th.x + .02, th.y + .02, th.z + .88), m);
      const look = vlerp(V(th.x + .13, th.y - .05, th.z - 1), V(th.x + .42, th.y - .4, th.z - 1), m);
      return { pos, look, fov: lerp(50, 54, m) };
    }
    case 3: { const c = CAST[HATCH]; return { pos: vlerp(V(c.x0 + 1.3, 1.45, c.z0 - 8.4), V(c.x0 + .8, 1.3, c.z0 - 7.0), ease(k)), look: V(c.x0 + .05, .85, c.z0 - 1.4), fov: 28 }; }
    case 4: { const s = CAST[SUV];
      return { pos: V(-9, 6.2, 9.5), look: vlerp(V(s.x0 - 1, .6, s.z0 + 1), V(-3, .4, -10), ease(smooth(1.0, 3.9, u))), fov: 36 }; }
    case 5: return topDown(lerp(98, 92, k));
    case 6: { const h = carFrame(HATCH), T = TYPES.hatch, nose = h.P.clone().add(h.f.clone().multiplyScalar(T.L / 2));
      const pos = nose.clone().add(h.f.clone().multiplyScalar(lerp(2.1, 1.7, ease(k)))).add(h.r.clone().multiplyScalar(-.5)).add(V(0, .55, 0));
      const look = nose.clone().add(h.f.clone().multiplyScalar(-2)).add(V(0, lerp(.9, 1.35, ease(k)), 0));
      return { pos, look, fov: 66 }; }
    case 7: return topDown(104);
    case 8: { const h = carFrame(HATCH), T = TYPES.hatch;
      const pos = h.P.clone().add(h.f.clone().multiplyScalar(lerp(5.2, 4.6, ease(k)))).add(V(0, lerp(11, 9.8, ease(k)), 0)).add(h.r.clone().multiplyScalar(.6));
      const look = h.P.clone().add(h.f.clone().multiplyScalar(.5)).add(V(0, .5, 0));
      return { pos, look, fov: 40 }; }
    case 9: return { pos: V(-.5, 13.5, -19), look: V(5, .2, 8.5), fov: 40 };
    case 10: { const o = ownerPose(u);
      return { pos: V(6.45, 6.0, 16.0), look: vlerp(V(5.25, 0, 8.1), V(5.2, 0, 7.8), ease(k)), fov: 56 }; }
    case 11: { const s = carFrame(SUV), T = TYPES.suv, oe = suvOuterEye() === 0 ? -1 : 1;
      const eye = s.P.clone().add(s.f.clone().multiplyScalar(T.L / 2 + .1)).add(s.r.clone().multiplyScalar(oe * T.eyeX)).add(V(0, T.eyeY, 0));
      const out = s.r.clone().multiplyScalar(oe);
      const pos = eye.clone().add(out.clone().multiplyScalar(lerp(3.4, 3.0, ease(k)))).add(s.f.clone().multiplyScalar(5.6)).add(V(0, .75, 0));
      return { pos, look: eye.clone().add(V(0, .05, 0)).add(out.clone().multiplyScalar(-1.1)).add(s.f.clone().multiplyScalar(-.6)), fov: 40 }; }
  }
}

// ---------- owner (shot 10 only) ----------
function ownerPose(u) {
  const z0 = 17.0, z1 = 12.4, wk = smooth(0, 2.05, u);
  const z = lerp(z0, z1, wk);
  return { x: 6.1, z, y: z > 15.7 ? .45 : 0 };
}
function setOwner(t, shot) {
  if (shot.id !== 10) { owner.set({ visible: false }); return; }
  const u = t - shot.t0, o = ownerPose(u), walking = u < 2.05;
  const yaw = keys(u, [[3.3, 0], [3.7, .9], [4.25, .9], [4.6, -.75], [5, -.75]]);
  owner.set({ visible: true, x: o.x, z: o.z, heading: Math.PI, walking, walk: (17 - o.z), armUp: win(u, 2.0, 3.2, .3, .35), led: u > 2.35 && u < 2.6 ? 1 : 0,
    headYaw: yaw, headPitch: u < 1.9 && u > 1.3 ? -.08 : 0, look: yaw > .3 ? -1 : yaw < -.3 ? 1 : 0, squint: smooth(3.2, 3.6, u) });
  owner.root.position.y = o.y;
}

// ---------- frame ----------
const tmpV = new THREE.Vector3();
window.renderFrame = (t) => {
  t = clamp(t, 0, window.SCENE.duration - 1e-4);
  const shot = shotAt(t), u = t - shot.t0;
  S.setLight(shot.light, shot.id === 7 ? lerp(-.5, .7, u / shot.dur) : 0);
  for (const c of cars) c.glassMat.color.set(shot.light === 'dawn' ? '#7d92b6' : '#16233a');
  renderer.toneMappingExposure = S.exposure;
  if ([1, 5, 7].includes(shot.id)) { scene.fog.density *= .22; if (shot.light === 'night') renderer.toneMappingExposure *= .78; }   // looking down from 90+ m
  S.setThermo(shot.id === 2 ? keys(u, [[.15, -14], [1.55, -32]]) : -32);
  S.setDoor(shot.id === 9 ? ease(smooth(1.0, 1.45, u)) : shot.id === 10 ? (u < 1.7 ? 1 : 1 - ease(smooth(1.7, 2.3, u))) : shot.id === 11 || shot.id === 1 ? 0 : 0);
  for (const c of CAST) cars[c.id].set(carState(c.id, t, shot));
  drawTracks(t);
  setOwner(t, shot);
  const cam = cameraFor(t, shot);
  camera.fov = cam.fov; camera.up.copy(cam.up || V(0, 1, 0)); camera.position.copy(cam.pos); camera.lookAt(cam.look); camera.updateProjectionMatrix();
  for (const c of CAST) { const g = cars[c.id].root, T = TYPES[c.type];   // a car the camera sits in would fill the frame with its insides
    g.visible = Math.hypot(g.position.x - cam.pos.x, g.position.z - cam.pos.z) > T.L / 2 + .6 || cam.pos.y > 2.6; }
  // particles
  const night = shot.light !== 'dawn';
  const snowAmt = { 1: .15, 2: .9, 3: .9, 4: .9, 5: .55, 6: .8, 7: 1, 8: .75, 9: .2, 10: .2, 11: .25 }[shot.id];
  snow.set(t * (shot.id === 7 ? 2.5 : 1), tmpV.copy(cam.look).setY(8), PX, snowAmt, night ? '#eaf2ff' : '#ffffff');
  const hz = shot.id === 6 ? smooth(.3, 2.2, u) : shot.id === 7 ? 1 : shot.id === 8 ? .9 : 0;
  haze.set(t * (shot.id === 7 ? 3 : 1), HC, 8.2, hz * (shot.id === 7 ? 3.2 : shot.id === 6 ? 2.2 : 2.6), shot.id === 6 ? PX * 3.5 : PX);
  if (shot.id === 10 || shot.id === 11) {
    const h = carFrame(HATCH), T = TYPES.hatch; const age = t - (SH(10).t0 + 2.6);
    exhaust.set(age, h.P.clone().add(h.f.clone().multiplyScalar(-T.L / 2 - .15)).add(h.r.clone().multiplyScalar(.45)).add(V(0, .35, 0)), h.f.clone().multiplyScalar(-1), PX);
  } else exhaust.set(-1, HC, V(0, 0, 1), PX);
  setText(t, shot);
  renderer.render(scene, camera);
};
window.READY = (async () => { await document.fonts.ready; window.renderFrame(0); })();
