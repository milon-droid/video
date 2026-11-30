// КОРОВЫ — полный ролик (~36 с). 6 сцен, камера по ключам с плавными переходами, смаз на быстрых движениях.
import { THREE, scene, camera, renderer, composer, renderPass, dof, grade, bloom, shadowAround, W, H, clamp, lerp, ss, eio, eo, ei, back, hash, rng, U_TIME, noise1, mat, mesh, at, canvasTex } from './core.js';
import { HERD2_Z, updateSparks, power } from './world.js';
import { farmer, drawFarmer, placeFarmer } from './actors.js';
import { makeAnimal, poseAnimal } from './animals.js';
import { MEADOW, PATH, pathAt, heading, paintMow, tractor, placeTractor, updateClippings } from './mow.js';
import { space, scam, earth, U_FIELD, PIN } from './space.js';

export const DURATION = 36;
const SH = [0, 4.2, 9.0, 15.0, 20.0, 28.0, 36];
const WORDS = [[.15, 'every cow'], [1.25, 'faces'], [2.1, 'the same way.'],
  [4.45, 'the farmer'], [5.35, 'checked.'], [7.05, 'north.'],
  [9.3, '2008:'], [10.2, '8,510 cows'], [12.55, 'on satellite photos.'], [13.85, 'same direction.'],
  [15.7, 'they may feel'], [16.95, "Earth's"], [17.55, 'magnetic field.'],
  [20.25, 'but under'], [21.0, 'power lines…'], [22.9, 'cows'], [23.5, 'lose it.'], [25.25, 'even the compass'], [26.4, 'breaks.']];
const WORD_END = [4.2, 9.0, 12.4, 15.0, 20.0, 22.6, 25.0, 28.0, 36];

// ---------- стада (CC0 модели)
const r = rng(11);
const herd1 = [];
for (let i = 0; i < 26; i++) { const row = Math.floor(i / 6), colI = i % 6;
  const a = makeAnimal('Cow', i + 1); a.position.set(-12 + colI * 4.6 + (r() - .5) * 1.4 + (row % 2) * 2, 0, -22 + row * 5.2 + (r() - .5) * 1.2); a.rotation.y = (r() - .5) * .08; herd1.push(a); }
const extras = [makeAnimal('Horse', 70), makeAnimal('Sheep', 71), makeAnimal('Sheep', 72)];
extras[0].position.set(-22, 0, -4); extras[0].rotation.y = .5; extras[1].position.set(18, 0, 6); extras[1].rotation.y = -2; extras[2].position.set(19.5, 0, 7.2); extras[2].rotation.y = -1.6;
const herd2 = [];
for (let i = 0; i < 14; i++) { const a = makeAnimal('Cow', i + 40); a.position.set(-12 + (i % 5) * 5.4 + (r() - .5) * 1.8, 0, HERD2_Z - 8 + Math.floor(i / 5) * 5 + (r() - .5) * 1.2);
  a.rotation.y = (r() - .5) * .08; a.userData.ry0 = a.rotation.y; a.userData.ry1 = (r() - .5) * 6.6; a.userData.td = 22.25 + r() * 1.1; herd2.push(a); }
const SPIN = herd2[7];
const endCows = []; for (let i = 0; i < 7; i++) { const a = makeAnimal('Cow', 90 + i); a.position.set(-12 + i * 4 + (r() - .5), 0, MEADOW.cz - MEADOW.h / 2 - 3.2 - r() * 1.5); endCows.push(a); }
const ALL = [...herd1, ...extras, ...herd2, ...endCows];

// ---------- 3D-компас на столбе
const POST = new THREE.Vector3(3.6, 0, -28.4);
const compass = new THREE.Group();
{ const post = mesh(new THREE.CylinderGeometry(.11, .13, 1.15, 10), mat('#7a5e41', { r: 1 })); post.position.set(POST.x, .575, POST.z); scene.add(post);
  const dial = canvasTex(512, 512, (x, w) => { x.fillStyle = '#f4ecd6'; x.fillRect(0, 0, w, w); x.translate(w / 2, w / 2); x.strokeStyle = '#1b1b1b'; x.fillStyle = '#1b1b1b';
    for (let i = 0; i < 72; i++) { const a = i / 72 * 6.28, L = i % 18 === 0 ? 46 : i % 6 === 0 ? 30 : 16; x.lineWidth = i % 6 === 0 ? 5 : 2; x.beginPath(); x.moveTo(Math.sin(a) * 236, -Math.cos(a) * 236); x.lineTo(Math.sin(a) * (236 - L), -Math.cos(a) * (236 - L)); x.stroke(); }
    x.font = '900 64px IB, Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; [['N', 0], ['E', 1], ['S', 2], ['W', 3]].forEach(([s, k]) => { const a = k * 1.5708; x.fillStyle = s === 'N' ? '#c8322a' : '#1b1b1b'; x.fillText(s, Math.sin(a) * 160, -Math.cos(a) * 160); }); });
  const brass = mat('#c4923e', { r: .3, m: .9 });
  compass.add(mesh(new THREE.CylinderGeometry(.13, .135, .05, 40), brass));
  const face = new THREE.Mesh(new THREE.CircleGeometry(.115, 48), new THREE.MeshStandardMaterial({ map: dial, roughness: .6 })); face.rotation.x = -Math.PI / 2; face.rotation.z = 0; face.position.y = .026; compass.add(face);
  const needle = new THREE.Group(); needle.position.y = .034; compass.add(needle);
  const half = (col, dir) => { const s = new THREE.Shape(); s.moveTo(0, .095 * dir); s.lineTo(.014, 0); s.lineTo(-.014, 0); s.closePath(); const m = mesh(new THREE.ExtrudeGeometry(s, { depth: .004, bevelEnabled: false }), mat(col, { r: .4 })); m.rotation.x = -Math.PI / 2; return m; };
  needle.add(half('#d23a2c', 1), half('#e9e9e9', -1), at(mesh(new THREE.CylinderGeometry(.01, .01, .012, 12), brass), 0, .004, 0));
  const glass = new THREE.Mesh(new THREE.CircleGeometry(.12, 48), new THREE.MeshPhysicalMaterial({ transparent: true, opacity: .18, roughness: .05, clearcoat: 1 })); glass.rotation.x = -Math.PI / 2; glass.position.y = .045; compass.add(glass);
  compass.userData.needle = needle; scene.add(compass); compass.visible = false; }

// ---------- линии поля над пастбищем (сцена 4)
const U_FL = { value: 0 };
const flMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U_TIME, uA: U_FL },
  vertexShader: `attribute float aS; varying float vS; void main(){ vS=aS; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform float uT,uA; varying float vS; void main(){ float d=.35+.65*smoothstep(.55,.95,fract(vS*9.-uT*.9)); float g=1.-smoothstep(uA*1.25-.25,uA*1.25,vS);
    gl_FragColor=vec4(vec3(.5,.9,1.)*1.5*d,g*.6); }` });
const fieldLines = new THREE.Group(); scene.add(fieldLines);
for (let i = 0; i < 9; i++) { const x = -16 + i * 4, pts = [];
  for (let k = 0; k <= 40; k++) { const u = k / 40; pts.push(new THREE.Vector3(x + Math.sin(u * 3 + i) * .4, .3 + Math.sin(u * Math.PI) * (5 + i % 3), 22 - u * 66)); }
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, .045, 5); const n = geo.attributes.position.count, aS = new Float32Array(n); for (let j = 0; j < n; j++) aS[j] = Math.floor(j / 6) / 160;
  geo.setAttribute('aS', new THREE.BufferAttribute(aS, 1)); fieldLines.add(new THREE.Mesh(geo, flMat)); }

// ---------- 2D-оверлей
export const out = document.getElementById('c'); out.width = W; out.height = H; const ox = out.getContext('2d');
const K = W / 1080;
function caption(s, t0, t, y = .655, size = 96) {
  const k = back(clamp((t - t0) / .16), 2.2); ox.font = `900 ${Math.round(size * K)}px IB, Inter, sans-serif`;
  const fit = Math.min(1, W * .74 / ox.measureText(s).width); const sc = (.55 + .45 * k) * fit; // не выходить за безопасную зону (x 60–920 из 1080)
  ox.save(); ox.translate(W / 2, H * y); ox.scale(sc, sc); ox.font = `900 ${Math.round(size * K)}px IB, Inter, sans-serif`; ox.textAlign = 'center'; ox.textBaseline = 'middle'; ox.lineJoin = 'round';
  ox.shadowColor = 'rgba(0,0,0,.55)'; ox.shadowBlur = 18 * K; ox.shadowOffsetY = 6 * K; ox.strokeStyle = '#111'; ox.lineWidth = 16 * K * size / 96; ox.strokeText(s, 0, 0);
  ox.shadowColor = 'transparent'; ox.fillStyle = '#fff'; ox.fillText(s, 0, 0); ox.restore();
}
function words(t) { let cur = -1; for (let i = 0; i < WORDS.length; i++) if (t >= WORDS[i][0]) cur = i; if (cur < 0) return; const [t0, s] = WORDS[cur]; const end = WORD_END.find(e => e > t0); if (t < end - .02) caption(s, t0, t); }
const _v = new THREE.Vector3();
const proj = p => { _v.copy(p).project(camera); return [(_v.x * .5 + .5) * W, (-_v.y * .5 + .5) * H, _v.z]; };
function hud(t, a, t0) {
  if (a <= 0) return; ox.save(); ox.globalAlpha = a; const c = '#9dffcf';
  ox.strokeStyle = 'rgba(157,255,207,.16)'; ox.lineWidth = 1.5 * K; const st = 120 * K;
  for (let x = (t * 8) % st; x < W; x += st) { ox.beginPath(); ox.moveTo(x, 0); ox.lineTo(x, H); ox.stroke(); }
  for (let y = 0; y < H; y += st) { ox.beginPath(); ox.moveTo(0, y); ox.lineTo(W, y); ox.stroke(); }
  herd1.forEach((cw, i) => { const ap = ss(t0 + .4 + i * .03, t0 + .6 + i * .03, t); if (ap <= 0) return;
    const [x, y] = proj(new THREE.Vector3(cw.position.x, .9, cw.position.z)); const [hx, hy] = proj(new THREE.Vector3(cw.position.x, .9, cw.position.z - 1.6));
    const s = 40 * K * (1.6 - .6 * ap); ox.strokeStyle = c; ox.lineWidth = 3 * K; ox.globalAlpha = a * ap;
    ox.beginPath(); for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ox.moveTo(x + dx * s, y + dy * s * .5); ox.lineTo(x + dx * s, y + dy * s); ox.lineTo(x + dx * s * .5, y + dy * s); } ox.stroke();
    ox.beginPath(); ox.moveTo(x, y); ox.lineTo(hx, hy); ox.stroke(); ox.fillStyle = c; ox.beginPath(); ox.arc(hx, hy, 5 * K, 0, 6.28); ox.fill(); });
  ox.globalAlpha = a; ox.save(); ox.translate(W - 130 * K, 300 * K); ox.strokeStyle = c; ox.fillStyle = c; ox.lineWidth = 3 * K;
  ox.beginPath(); ox.arc(0, 0, 54 * K, 0, 6.28); ox.stroke(); ox.beginPath(); ox.moveTo(0, -44 * K); ox.lineTo(14 * K, 6 * K); ox.lineTo(-14 * K, 6 * K); ox.fill();
  ox.font = `800 ${34 * K}px IS, Inter, sans-serif`; ox.textAlign = 'center'; ox.fillText('N', 0, -70 * K); ox.restore();
  ox.font = `600 ${26 * K}px IS, Inter, monospace`; ox.textAlign = 'left'; ox.fillStyle = c;
  ox.fillText('SAT-IMG 2008 · 308 PASTURES', 70 * K, 250 * K); ox.fillText(`COWS: ${Math.round(ss(t0 + .2, t0 + 2.2, t) * 8510).toLocaleString('en-US')}`, 70 * K, 290 * K);
  ox.font = `800 ${40 * K}px IS, Inter, sans-serif`; ox.fillText('N–S ALIGNED ●', 70 * K, 1540 * K); ox.restore();
}

// ---------- камера
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function look(p, tg, fov = 40, up) { camera.position.copy(p); camera.up.copy(up || V(0, 1, 0)); camera.lookAt(tg); camera.fov = fov; camera.updateProjectionMatrix(); }
// плавный путь по ключам [u, pos, target, fov] — Catmull-Rom (centripetal)
const PC = new Map();
function path(keys, u) { let c = PC.get(keys); if (!c) { c = [new THREE.CatmullRomCurve3(keys.map(k => k[1]), false, 'centripetal'), new THREE.CatmullRomCurve3(keys.map(k => k[2]), false, 'centripetal')]; PC.set(keys, c); }
  const n = keys.length; let i = 0; while (i < n - 2 && u > keys[i + 1][0]) i++; const k = clamp((u - keys[i][0]) / (keys[i + 1][0] - keys[i][0])); const g = (i + k) / (n - 1);
  return [c[0].getPoint(g), c[1].getPoint(g), lerp(keys[i][3] ?? 40, keys[i + 1][3] ?? 40, k)]; }
const K1 = [[0, V(.8, .3, -34.5), V(.6, .7, -24), 46], [.35, V(1.0, 1.3, -32.5), V(.4, 1.0, -21), 44], [.7, V(1.8, 3.6, -33), V(0, .3, -14), 42], [1, V(2.6, 6.2, -35.5), V(-.5, 0, -12), 40]];
const K2 = [[0, V(10.5, 1.7, -36.5), V(4.5, 1.0, -27), 40], [1, V(8.0, 1.6, -34.2), V(3.4, 1.0, -26.5), 38]];
const K4 = [[0, V(-.5, 62, -8.99), V(-.5, 0, -9), 30], [1, V(14, 1.6, 6), V(-2, 2.2, -10), 44]];

const mowS = t => { if (t < 28.6) return 0; if (t < 30.4) return (t - 28.6) * 2.4; const s0 = 1.8 * 2.4; return s0 + (PATH.len - s0) * eio((t - 30.4) / 3.4) + 4.5 * eo((t - 33.8) / 1.6); };
// после точки — отъезжает вправо с поднятой декой, чтобы не закрывать «.»
const mowPos = t => { const s = mowS(t); if (s > PATH.len) { const e = pathAt(PATH.len); const k = s - PATH.len; return { x: e.x + k, z: e.z + k * .35, ang: lerp(heading(PATH.len), Math.atan2(1, .35), clamp(k)), cut: false }; }
  const p = pathAt(s); return { ...p, ang: heading(s), cut: p.cut && t > 28.6 }; };

export function renderFrame(t) {
  U_TIME.value = t; const G = grade.uniforms; G.uT.value = t; G.uFlash.value = 0; G.uSatView.value = 0; G.uSmear.value.set(0, 0); G.uZoom.value = 0; G.uFade.value = 0; G.uVig.value = .32;
  bloom.strength = .35; dof.enabled = false; renderPass.scene = scene; renderPass.camera = camera; farmer.scale.setScalar(1);
  const sh = SH.findIndex((s, i) => t >= s && t < SH[i + 1]); const lt = t - SH[sh];
  ALL.forEach(a => a.visible = false); farmer.visible = false; compass.visible = false; power.visible = false; tractor.visible = false; fieldLines.visible = false; U_FL.value = 0;
  let hudA = 0, hud0 = 0; const bursts = []; let clipOn = false;
  const show = list => list.forEach(a => { a.visible = true; poseAnimal(a, t, { Idle: 1 }); });

  if (sh === 0) { // 1. вылет из травы через спину коровы → поле коров строго параллельно
    const [p, tg, f] = path(K1, eio(lt / 4.2)); look(p, tg, f); shadowAround(V(0, 0, -16), 22); show(herd1); show(extras);
    dof.enabled = lt < 1.6; dof.uniforms.focus.value = 9; dof.uniforms.aperture.value = .006; dof.uniforms.maxblur.value = .01;
  } else if (sh === 1) { // 2. фермер кладёт компас на столб → стрелка на север → наезд в циферблат
    show(extras); show(herd1); shadowAround(V(2, 0, -24), 16);
    const walkK = clamp(lt / 1.9); const fx = lerp(8.2, POST.x + .6, eo(walkK)), fz = lerp(-31.5, POST.z - .3, eo(walkK));
    farmer.visible = true; compass.visible = lt > 2.0; compass.position.set(POST.x, 1.175, POST.z);
    const settle = ss(2.1, 3.4, lt); compass.userData.needle.rotation.y = lerp(2.4, 0, settle) + Math.sin(lt * 14) * .5 * (1 - settle) * (lt > 2.1 ? 1 : 0);
    if (lt < 2.3) { const [p, tg, f] = path(K2, eio(lt / 2.3)); look(p, tg, f); }
    else { const k = eio((lt - 2.3) / 2.5); const top = V(POST.x, 1.2, POST.z); const dive = ei(ss(3.9, 4.8, lt));
      look(V(POST.x + lerp(.42, .05, k) * (1 - dive), 1.2 + lerp(.55, .5, k) - dive * .38, POST.z + lerp(.5, .15, k) * (1 - dive) + .02), top.clone().add(V(0, -.1 * (1 - dive), -.12 * (1 - dive))), lerp(38, 30, k));
      dof.enabled = true; dof.uniforms.focus.value = camera.position.distanceTo(top); dof.uniforms.aperture.value = .012; dof.uniforms.maxblur.value = .012; G.uZoom.value = dive * .22; }
    placeFarmer(fx, fz, camera); drawFarmer({ t, mood: 'smug', needle: 0, spin: 0, blink: lt > 3.6 && lt < 3.7, walk: walkK < 1 ? lt * 9 : null, compass: lt < 2.0, bob: walkK < 1 ? 1.6 : .6 });
  } else if (sh === 2) { // 3. Земля и поле → нырок → снимок со спутника
    if (lt < 3.2) { renderPass.scene = space; renderPass.camera = scam;
      const k = eo(lt / 2.4); const d = lerp(1.25, 6.2, k); const dir = PIN.clone().lerp(V(.3, .3, 1).normalize(), .4 * k).normalize();
      const dive = ei(ss(2.4, 3.2, lt)); const dd = lerp(d, 1.02, dive);
      scam.position.copy(dir.clone().multiplyScalar(dd)); scam.up.set(0, 1, 0); scam.lookAt(PIN.clone().multiplyScalar(dive * .9)); scam.fov = 30; scam.updateProjectionMatrix();
      earth.material.uniforms.uRot.value = t * .06; U_FIELD.value = ss(.2, 1.8, lt);
      G.uZoom.value = Math.max(.2 * (1 - ss(0, .45, lt)), dive * .3); G.uFlash.value = ss(2.95, 3.2, lt) * .5; bloom.strength = .6;
    } else { const k = eo((lt - 3.2) / 2.8); const c = V(-.5, 0, -9);
      look(V(c.x, lerp(80, 62, k), c.z + .01), c, 30, V(0, 0, -1)); shadowAround(c, 26); show(herd1);
      G.uSatView.value = 1; G.uFlash.value = .5 * (1 - ss(3.2, 3.6, lt)); G.uZoom.value = .25 * (1 - ss(3.2, 3.7, lt)); hudA = ss(3.3, 3.6, lt); hud0 = 12.2; }
  } else if (sh === 3) { // 4. снижение со спутника → линии поля над пастбищем → «вжух» вправо
    const sw = path(K4, eio(clamp(lt / 1.3))); const tr = eio(clamp((lt - 1.3) / 3.7));
    const p = lt < 1.3 ? sw[0] : V(lerp(14, 3, tr), lerp(1.6, 1.9, tr), lerp(6, 8, tr)), tg = lt < 1.3 ? sw[1] : V(lerp(-2, -9, tr), 2.6, -10);
    look(p, tg, lt < 1.3 ? sw[2] : 44, lt < .6 ? V(0, 0, -1).lerp(V(0, 1, 0), ss(0, .6, lt)).normalize() : null);
    shadowAround(V(0, 0, -6), 22); show(herd1); show(extras);
    G.uSatView.value = 1 - ss(0, .5, lt); fieldLines.visible = true; U_FL.value = ss(1.0, 2.6, lt); bloom.strength = .6;
    const wp = ss(4.4, 5.0, lt); G.uSmear.value.set(wp * wp * .12, 0); if (wp > 0) camera.rotateY(-wp * wp * .9);
  } else if (sh === 4) { // 5. ЛЭП: гул, искры, коровы теряют направление, фермер и компас
    const Z = HERD2_Z; power.visible = true;
    herd2.forEach((a, i) => { a.visible = true; const u = a.userData; const p = ss(u.td, u.td + 1.1, t);
      a.rotation.y = lerp(u.ry0, u.ry1, eio(p)) + (t > 25 ? Math.sin(t * 1.7 + i) * .4 : 0); const moving = p > 0 && p < 1;
      poseAnimal(a, t, moving ? { Walk: .6, Run: .4 } : t > u.td ? { WalkSlow: .6, Idle: .4 } : { Idle: 1 }, moving ? 1.2 : 1); });
    if (t >= 25) { SPIN.rotation.y = (t - 25) * 5.5; poseAnimal(SPIN, t, { Run: 1 }, 1.3); }
    bursts.push({ t0: 22.0, i: 1 }, { t0: 22.55, i: 3 }, { t0: 23.3, i: 0 }, { t0: 24.4, i: 2 });
    G.uFlash.value = .2 * [22.0, 22.55, 23.3].reduce((s, b) => s + (t > b ? Math.exp(-(t - b) * 16) : 0), 0); bloom.strength = .55;
    const shake = noise1(t * 30) * .015 * ss(21.8, 22.2, t);
    if (lt < 2.6) { const k = eio(lt / 2.6); const land = 1 - ss(0, .35, lt);
      look(V(lerp(6.4, 5.4, k) + shake, 1.6, Z + lerp(9.5, 8.2, k)), V(-15, 6.6 + shake * 8, Z - 1.5), 54); camera.rotateY(land * land * .9); G.uSmear.value.set(land * land * .12, 0); shadowAround(V(-4, 0, Z), 22);
    } else if (lt < 5.0) { const k = eio((lt - 2.6) / 2.4); look(V(lerp(12, 4, k) + shake, 2.4, Z + 13), V(lerp(2, -6, k), .6, Z - 2), 44); shadowAround(V(0, 0, Z), 20);
    } else { const k = eio((lt - 5.0) / 3); const fp = V(2.6, 0, Z + 9.5);
      look(V(lerp(3.3, 3.0, k), 1.45, fp.z + lerp(3.9, 3.3, k)), V(2.45, .95, fp.z), 40); shadowAround(V(1, 0, Z + 3), 16);
      farmer.visible = true; placeFarmer(fp.x, fp.z, camera); drawFarmer({ t, mood: 'shock', needle: t * 26 + Math.sin(t * 9) * 2, spin: 1, blink: false, bob: .4, compass: true });
      dof.enabled = true; dof.uniforms.focus.value = camera.position.distanceTo(V(fp.x, 1, fp.z)); dof.uniforms.aperture.value = .004; dof.uniforms.maxblur.value = .006; }
  } else { // 6. CTA: садовый трактор выкашивает «glean.» на поляне; дрон вверх
    endCows.forEach(a => { a.visible = true; a.rotation.y = 0; poseAnimal(a, t, { Idle: 1 }); });
    const s = mowS(t); paintMow(s); const mp = mowPos(t); tractor.visible = true;
    placeTractor(mp.x, mp.z, mp.ang, t, t < 28.6 ? .3 : t < 30.4 ? 1 : 3, mp.cut || t < 28.6);
    clipOn = mp.cut;
    if (lt < 2.4) { const k = eio(lt / 2.4); const fwd = V(Math.sin(mp.ang), 0, Math.cos(mp.ang)), side = V(-fwd.z, 0, fwd.x);
      look(V(mp.x - fwd.x * 4.4 + side.x * 2.8, lerp(1.2, 1.9, k), mp.z - fwd.z * 4.4 + side.z * 2.8), V(mp.x + fwd.x * 1.2, .55, mp.z + fwd.z * 1.2), 40); shadowAround(V(mp.x, 0, mp.z), 12);
      dof.enabled = true; dof.uniforms.focus.value = camera.position.distanceTo(tractor.position); dof.uniforms.aperture.value = .003; dof.uniforms.maxblur.value = .006;
    } else { const k = eio(clamp((lt - 2.4) / 3.2)); const h = lerp(4, 64, k);
      const c = V(lerp(mp.x, MEADOW.cx, k), 0, lerp(mp.z, MEADOW.cz - 2, k));
      look(V(c.x, h, c.z + lerp(5, .01, k)), c, lerp(46, 40, k), k > .5 ? V(0, 0, -1) : null); shadowAround(V(MEADOW.cx, 0, MEADOW.cz), lerp(14, 26, k)); }
    farmer.visible = true; farmer.scale.setScalar(.78); farmer.position.set(mp.x - Math.sin(mp.ang) * .5, .3, mp.z - Math.cos(mp.ang) * .5);
    farmer.rotation.y = Math.atan2(camera.position.x - farmer.position.x, camera.position.z - farmer.position.z);
    drawFarmer({ t, mood: 'smug', needle: 0, spin: 0, blink: false, sit: true, compass: false, bob: .3 });
    G.uFade.value = ss(35.6, 36, t);
  }
  updateSparks(t, bursts); updateClippings(t, mowPos, clipOn);
  dof.scene = renderPass.scene; dof.camera = renderPass.camera;
  composer.render();
  ox.clearRect(0, 0, W, H); ox.drawImage(renderer.domElement, 0, 0, W, H);
  hud(t, hudA, hud0); words(t);
  if (sh === 5) { const a = ss(33.9, 34.2, t) * (1 - ss(35.6, 36, t)); if (a > 0) { ox.save(); ox.globalAlpha = a; const y = H * .70 + (1 - a) * 20 * K;
    ox.font = `800 ${Math.round(48 * K)}px IS, Inter, sans-serif`; ox.textAlign = 'center'; ox.lineJoin = 'round'; ox.strokeStyle = '#111'; ox.lineWidth = 10 * K;
    ox.strokeText('follow for more weird facts', W / 2, y); ox.fillStyle = '#fff'; ox.fillText('follow for more weird facts', W / 2, y); ox.restore(); } }
}
export function grab() { return ox.getImageData(0, 0, W, H).data; }
