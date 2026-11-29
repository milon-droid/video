// Сюжет: 5 планов, ~9,3 с. Без голоса — крупные слова по центру (по одному, как в рефе), звук — отдельно (cues.json).
import { THREE, scene, camera, renderer, composer, grade, bloom, shadowAround, W, H, clamp, lerp, ss, eio, eo, back, hash, rng, U_TIME, noise1 } from './core.js';
import { HERD2_Z, END_Z, MOW, U_MOW, updateSparks, power } from './world.js';
import { makeCow, poseCow, farmer, drawFarmer, placeFarmer, mower } from './actors.js';

export const DURATION = 9.3;
export const SHOTS = [0, 2.0, 4.0, 6.2, 8.0, 9.3];
// слова: [время появления, текст]
const WORDS = [[0.08, 'cows'], [.6, 'point'], [1.12, 'north.'], [2.08, 'scientists'], [2.72, 'saw it'], [3.25, 'from space.'],
  [4.1, 'but'], [4.45, 'power lines'], [5.15, 'scramble'], [5.65, 'them.'], [6.28, 'even'], [6.7, 'the compass.'], ];
const WORD_END = [2.0, 4.0, 6.2, 8.0, 9.3];

// ---------- стада
const r = rng(11);
const herd1 = [], herd2 = [];
for (let i = 0; i < 14; i++) { const c = makeCow(i + 1); c.position.set(-10 + (i % 5) * 4.3 + (r() - .5) * 1.6, 0, -13.5 + Math.floor(i / 5) * 4.6 + (r() - .5) * 1.5); c.rotation.y = (r() - .5) * .1; scene.add(c); herd1.push(c); }
for (let i = 0; i < 12; i++) { const c = makeCow(i + 40); c.position.set(-10 + (i % 4) * 5.6 + (r() - .5) * 1.8, 0, HERD2_Z - 7 + Math.floor(i / 4) * 4.4 + (r() - .5) * 1.2);
  c.rotation.y = (r() - .5) * .1; c.userData.ry0 = c.rotation.y; c.userData.ry1 = (r() - .5) * 6.5; c.userData.td = 4.55 + r() * .9; scene.add(c); herd2.push(c); }
const SPIN = herd2[5]; // корова-«карусель» в плане 4
const endCows = [makeCow(90, { brown: false }), makeCow(91, { brown: true })];
endCows[0].position.set(-2.6, 0, END_Z - 4.6); endCows[1].position.set(2.6, 0, END_Z - 4.6); endCows.forEach(c => scene.add(c));

// ---------- 2D-оверлей: HUD спутника + слова
export const out = document.getElementById('c'); out.width = W; out.height = H; const ox = out.getContext('2d');
const K = W / 1080; // все размеры заданы для 1080×1920
function word(t) {
  let cur = null; for (let i = 0; i < WORDS.length; i++) if (t >= WORDS[i][0]) cur = i; if (cur === null) return;
  const [t0, s] = WORDS[cur]; const end = WORD_END.find(e => e > t0); if (t >= end - .02) return;
  const k = back(clamp((t - t0) / .16), 2.2); const sc = .55 + .45 * k;
  ox.save(); ox.translate(W / 2, H * .655); ox.scale(sc, sc);
  ox.font = `900 ${Math.round(96 * K)}px IB, Inter, sans-serif`; ox.textAlign = 'center'; ox.textBaseline = 'middle';
  ox.lineJoin = 'round'; ox.shadowColor = 'rgba(0,0,0,.55)'; ox.shadowBlur = 18 * K; ox.shadowOffsetY = 6 * K;
  ox.strokeStyle = '#111'; ox.lineWidth = 16 * K; ox.strokeText(s, 0, 0); ox.shadowColor = 'transparent';
  ox.fillStyle = '#fff'; ox.fillText(s, 0, 0); ox.restore();
}
const _v = new THREE.Vector3();
function proj(p) { _v.copy(p).project(camera); return [(_v.x * .5 + .5) * W, (-_v.y * .5 + .5) * H, _v.z]; }
function hud(t, a) { // a: 0..1 видимость
  if (a <= 0) return; ox.save(); ox.globalAlpha = a; const c = '#9dffcf';
  ox.strokeStyle = 'rgba(157,255,207,.18)'; ox.lineWidth = 1.5 * K; const step = 120 * K;
  for (let x = (t * 6) % step; x < W; x += step) { ox.beginPath(); ox.moveTo(x, 0); ox.lineTo(x, H); ox.stroke(); }
  for (let y = 0; y < H; y += step) { ox.beginPath(); ox.moveTo(0, y); ox.lineTo(W, y); ox.stroke(); }
  // рамки вокруг коров + стрелки «куда смотрит»
  herd1.forEach((cw, i) => { const ap = ss(2.95 + i * .04, 3.15 + i * .04, t); if (ap <= 0) return;
    const [x, y] = proj(_v.set(cw.position.x, .9, cw.position.z)); const [hx, hy] = proj(new THREE.Vector3(cw.position.x, .9, cw.position.z - 1.4));
    const s = 46 * K * (1.6 - .6 * ap); ox.strokeStyle = c; ox.lineWidth = 3 * K; ox.globalAlpha = a * ap;
    ox.beginPath(); for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ox.moveTo(x + dx * s, y + dy * s * .5); ox.lineTo(x + dx * s, y + dy * s); ox.lineTo(x + dx * s * .5, y + dy * s); } ox.stroke();
    ox.beginPath(); ox.moveTo(x, y); ox.lineTo(hx, hy); ox.stroke(); ox.fillStyle = c; ox.beginPath(); ox.arc(hx, hy, 5 * K, 0, 6.28); ox.fill(); });
  ox.globalAlpha = a;
  // роза ветров N
  ox.save(); ox.translate(W - 130 * K, 300 * K); ox.strokeStyle = c; ox.fillStyle = c; ox.lineWidth = 3 * K;
  ox.beginPath(); ox.arc(0, 0, 54 * K, 0, 6.28); ox.stroke(); ox.beginPath(); ox.moveTo(0, -44 * K); ox.lineTo(14 * K, 6 * K); ox.lineTo(-14 * K, 6 * K); ox.fill();
  ox.font = `800 ${34 * K}px IS, Inter, sans-serif`; ox.textAlign = 'center'; ox.fillText('N', 0, -70 * K); ox.restore();
  ox.font = `600 ${26 * K}px IS, Inter, monospace`; ox.textAlign = 'left'; ox.fillStyle = c;
  ox.fillText('SAT-IMG  49.82°N  10.21°E', 70 * K, 250 * K); ox.fillText(`ALT ${Math.round(lerp(4, 680, ss(2, 3.4, t)))} km   REC ●`, 70 * K, 290 * K);
  const ali = Math.round(ss(3.0, 3.7, t) * 97); ox.font = `800 ${40 * K}px IS, Inter, sans-serif`; ox.fillText(`N–S ALIGNED: ${ali}%`, 70 * K, 1520 * K);
  ox.restore();
}

// ---------- камера: путь по ключам
function look(p, tg, fov = 40, up = null) { camera.position.copy(p); camera.up.copy(up || new THREE.Vector3(0, 1, 0)); camera.lookAt(tg); camera.fov = fov; camera.updateProjectionMatrix(); }
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const L3 = (a, b, k) => a.clone().lerp(b, k);

export function renderFrame(t) {
  U_TIME.value = t; grade.uniforms.uT.value = t; grade.uniforms.uFlash.value = 0; grade.uniforms.uSatView.value = 0; bloom.strength = .35;
  const shot = SHOTS.findIndex((s, i) => t >= s && t < SHOTS[i + 1]); const lt = t - SHOTS[Math.max(0, shot)];
  herd1.forEach(c => c.visible = shot <= 1); herd2.forEach(c => c.visible = shot === 2 || shot === 3); endCows.forEach(c => c.visible = shot === 4);
  mower.visible = shot === 4; power.visible = shot === 2 || shot === 3; farmer.visible = shot === 0 || shot === 3;
  let hudA = 0; const bursts = [];

  if (shot === 0) { // хук: камера в траве, коровы разом поднимают головы — все смотрят на север
    const k = eio(lt / 2.0);
    look(L3(V(4.2, .8, 8.8), V(1.3, 1.1, 4.2), k), L3(V(-.8, 1.0, -3), V(-1.6, 1.3, -5), k), 42);
    shadowAround(V(0, 0, -2), 16);
    herd1.forEach((c, i) => { const up = ss(.45 + hash(i) * .2, .75 + hash(i) * .2, lt); poseCow(c, t, { graze: 1 - up, chew: 1 }); });
    placeFarmer(.5, -1.3, camera); drawFarmer({ t, mood: 'smug', needle: Math.sin(t * 3) * .06 * (1 - ss(.6, 1.2, lt)), spin: 0, blink: lt > 1.5 && lt < 1.6 });
  } else if (shot === 1) { // взлёт на орбиту: вид со спутника
    const k = eio(clamp(lt / 1.55)); const c = V(-.5, 0, -6.5);
    const el = lerp(.5, Math.PI / 2 - .001, k), d = lerp(12, 62, k * k);
    look(V(c.x, c.y + Math.sin(el) * d, c.z + Math.cos(el) * d), c, lerp(42, 30, k), V(0, .25, -1).normalize());
    shadowAround(c, 20);
    herd1.forEach(c2 => poseCow(c2, t, { graze: .2 }));
    grade.uniforms.uSatView.value = ss(.6, 1.1, lt); hudA = ss(.75, 1.05, lt);
  } else if (shot === 2) { // ЛЭП: гул, искры, коровы теряют направление
    const k = eio(lt / 2.2); const sh = noise1(t * 30) * .012 * ss(.3, 1, lt);
    const Z = HERD2_Z; look(L3(V(6.2, 1.15, Z + 9.2), V(5.1, 1.3, Z + 7.6), k).add(V(sh, sh, 0)), V(-15, 6.2 + sh * 10, Z - 1.5), 54);
    shadowAround(V(0, 0, HERD2_Z), 20);
    herd2.forEach((c, i) => { const u = c.userData; const p = ss(u.td, u.td + .9, t);
      c.rotation.y = lerp(u.ry0, u.ry1, eio(p)); poseCow(c, t, { walk: p > 0 && p < 1 ? 1 : 0, panic: ss(u.td - .2, u.td, t), look: Math.sin(t * 6 + i) * .4 * ss(u.td, u.td + .3, t), chew: 1 - p }); });
    bursts.push({ t0: 4.42, i: 1 }, { t0: 5.1, i: 3 }, { t0: 5.55, i: 0 });
    grade.uniforms.uFlash.value = .22 * (Math.exp(-(t - 4.42) * 18) * (t > 4.42) + Math.exp(-(t - 5.1) * 18) * (t > 5.1));
    bloom.strength = .55;
  } else if (shot === 3) { // крупно фермер: стрелка компаса крутится, корова-«карусель»
    const k = eio(lt / 1.8);
    const fp = V(2.6, 0, HERD2_Z + 8.5);
    look(L3(V(3.3, .95, fp.z + 3.9), V(3.0, 1.0, fp.z + 3.3), k), V(2.45, .55, fp.z), 40);
    shadowAround(V(1, 0, HERD2_Z + 2), 16);
    herd2.forEach((c, i) => { c.rotation.y = c.userData.ry1 + Math.sin(t * 2 + i) * .3; poseCow(c, t, { walk: .6, panic: 1, look: Math.sin(t * 5 + i) * .5 }); });
    SPIN.rotation.y = c0 + (t - 6.2) * 7.5; poseCow(SPIN, t, { walk: 1, panic: 1, tilt: .2 });
    placeFarmer(fp.x, fp.z, camera);
    drawFarmer({ t, mood: 'shock', needle: t * 26 + Math.sin(t * 9) * 2, spin: 1, blink: false, bob: .4 });
  } else { // заставка: вид сверху, косилка выкашивает «glean.»
    const k = eo(lt / 1.3);
    look(V(0, lerp(21, 22.5, k), END_Z + .01), V(0, 0, END_Z), 40, V(0, 0, -1));
    shadowAround(V(0, 0, END_Z), 12);
    const m = ss(.0, .82, lt); U_MOW.value = lerp(-.02, 1.02, m);
    mower.position.set(MOW.cx - MOW.w / 2 + MOW.w * m + .3, 0, END_Z + .2 + Math.sin(lt * 30) * .04); mower.rotation.y = -Math.PI / 2;
    endCows.forEach((c, i) => { c.rotation.y = 0; poseCow(c, t, { graze: .1 }); });
    grade.uniforms.uVig.value = .42;
  }
  updateSparks(t, bursts);
  composer.render();
  ox.clearRect(0, 0, W, H); ox.drawImage(renderer.domElement, 0, 0, W, H);
  hud(t, hudA); word(t);
  if (shot === 4) { const a = ss(8.75, 8.95, t); ox.save(); ox.globalAlpha = a; ox.font = `800 ${Math.round(46 * K)}px IS, Inter, sans-serif`; ox.textAlign = 'center';
    const y = H * .68 + (1 - a) * 20 * K; ox.lineJoin = 'round'; ox.strokeStyle = '#111'; ox.lineWidth = 10 * K; ox.strokeText('follow for more weird facts', W / 2, y); ox.fillStyle = '#fff'; ox.fillText('follow for more weird facts', W / 2, y); ox.restore(); }
}
const c0 = SPIN.userData.ry1;
export function grab() { return ox.getImageData(0, 0, W, H).data; }
