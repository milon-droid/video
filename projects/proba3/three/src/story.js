// ПРОБА 3 «Ленивец» — 10 с. Раз в неделю ленивец спускается с дерева в туалет — самый опасный час его недели.
// 1 крупно на высоте · 2 взгляд вниз + нырок вдоль ствола · 3 земля: спуск, облегчение, глаза в кустах · 4 вверх с рывком камеры · 5 крона, «glean.»
import { THREE, scene, camera, renderer, composer, renderPass, dof, grade, bloom, shadowAround, W, H, clamp, lerp, ss, eio, eo, ei, back, U_TIME } from './core.js';
import { eyes, BUSH, updateMotes, rays } from './jungle.js';
import { sloth, poseSloth, surf, slothHead } from './sloth.js';

export const DURATION = 10;
const SH = [0, 2.3, 4.4, 7.2, 8.7, 10];
const WORDS = [[.12, 'this sloth'], [.8, 'risks'], [1.3, 'its life'], [2.45, 'once'], [2.95, 'a week…'],
  [4.5, 'just'], [4.95, 'to poop.'], [5.95, 'most'], [6.3, 'dangerous'], [6.75, 'hour.'], [7.3, 'then'], [7.7, 'back up.'], [8.9, 'glean.']];
const WORD_END = [2.3, 4.4, 5.8, 7.2, 8.7, 10];
const PHI = .9;

// ---------- 2D-оверлей
export const out = document.getElementById('c'); out.width = W; out.height = H; const ox = out.getContext('2d');
const K = W / 1080;
function caption(s, t0, t, y = .655, size = 96) {
  const k = back(clamp((t - t0) / .16), 2.2); ox.font = `900 ${Math.round(size * K)}px IB, Inter, sans-serif`;
  const fit = Math.min(1, W * .74 / ox.measureText(s).width); const sc = (.55 + .45 * k) * fit; // не выходить за безопасную зону (x 60–920 из 1080)
  ox.save(); ox.translate(W / 2, H * y); ox.scale(sc, sc); ox.font = `900 ${Math.round(size * K)}px IB, Inter, sans-serif`; ox.textAlign = 'center'; ox.textBaseline = 'middle'; ox.lineJoin = 'round';
  ox.shadowColor = 'rgba(0,0,0,.55)'; ox.shadowBlur = 18 * K; ox.shadowOffsetY = 6 * K; ox.strokeStyle = '#111'; ox.lineWidth = 16 * K * size / 96; ox.strokeText(s, 0, 0);
  ox.shadowColor = 'transparent'; ox.fillStyle = s === 'glean.' ? '#d9f27a' : '#fff'; ox.fillText(s, 0, 0); ox.restore();
}
function words(t) { let cur = -1; for (let i = 0; i < WORDS.length; i++) if (t >= WORDS[i][0]) cur = i; if (cur < 0) return; const [t0, s] = WORDS[cur]; const end = WORD_END.find(e => e > t0); if (t < end - .02) caption(s, t0, t); }
// счётчик дней недели (время идёт, ленивец висит)
function days(t, a) { if (a <= 0) return; ox.save(); ox.globalAlpha = a; const n = clamp(Math.floor(1 + (t - 2.35) / 1.75 * 7), 1, 7); const y = 330 * K, x0 = W / 2 - 3 * 64 * K;
  ox.font = `800 ${Math.round(44 * K)}px IS, Inter, sans-serif`; ox.textAlign = 'center'; ox.lineJoin = 'round'; ox.strokeStyle = 'rgba(0,0,0,.6)'; ox.lineWidth = 9 * K; ox.fillStyle = '#fff';
  ox.strokeText(`DAY ${n}`, W / 2, y); ox.fillText(`DAY ${n}`, W / 2, y);
  for (let i = 0; i < 7; i++) { const on = i < n; ox.beginPath(); ox.arc(x0 + i * 64 * K, y + 56 * K, (on ? 13 : 9) * K, 0, 6.28); ox.fillStyle = on ? (i === 6 ? '#ffd24a' : '#fff') : 'rgba(255,255,255,.35)'; ox.fill(); }
  ox.restore(); }

// ---------- камера
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const OUT = V(Math.sin(PHI), 0, Math.cos(PHI)), SIDE = V(Math.cos(PHI), 0, -Math.sin(PHI));
function look(p, tg, fov = 40) { camera.position.copy(p); camera.up.set(0, 1, 0); camera.lookAt(tg); camera.fov = fov; camera.updateProjectionMatrix(); }
const headAt = y => surf(y, PHI, .2).add(V(0, .47, 0)).addScaledVector(OUT, .04);
// поворот головы к точке (локально тела: +z наружу)
function yawTo(p, y) { const c = surf(y, PHI, .2); const d = p.clone().sub(c); const lx = d.dot(SIDE), lz = d.dot(OUT); return clamp(Math.atan2(lx, lz), -1.9, 1.9); }
const _pp = new THREE.Vector3();
function focusOn(p, ap = .006, mb = .01) { dof.enabled = true; dof.uniforms.focus.value = camera.position.distanceTo(p); dof.uniforms.aperture.value = ap; dof.uniforms.maxblur.value = mb; }

export function renderFrame(t) {
  U_TIME.value = t; const G = grade.uniforms; G.uT.value = t; G.uFlash.value = 0; G.uSmear.value.set(0, 0); G.uZoom.value = 0; G.uFade.value = 0; G.uVig.value = .38;
  bloom.strength = .45; dof.enabled = false; eyes.visible = false; eyes.userData.shade.visible = false;
  let sh = 0; while (sh < SH.length - 2 && t >= SH[sh + 1]) sh++; const lt = t - SH[sh]; let dayA = 0;
  if (sh === 0) { // крупно: висит высоко, поворачивает голову к нам, моргает
    const y = 24.4 - lt * .05; const H0 = headAt(y);
    const cam = H0.clone().addScaledVector(OUT, lerp(2.6, 2.1, eio(lt / 2.3))).addScaledVector(SIDE, 1.1).add(V(0, -.05, 0));
    look(cam, H0.clone().add(V(0, -.12, 0)), 38); const yw = lerp(-.9, yawTo(cam, y), eio((lt - .35) / .55));
    poseSloth({ y, phi: PHI, d: lt * .05, yaw: yw, pitch: -.05, blink: ss(1.55, 1.62, lt) * (1 - ss(1.7, 1.8, lt)) });
    focusOn(H0, .008, .012); shadowAround(H0, 5); G.uFade.value = 1 - ss(0, .12, t);
  } else if (sh === 1) { // взгляд вниз: под ним 25 м; нырок вдоль ствола, дни идут
    const y = 23.6; const H0 = headAt(y); const k = eio((lt - .55) / 1.55);
    const p0 = H0.clone().addScaledVector(OUT, .7).addScaledVector(SIDE, .35).add(V(0, 1.7, 0));
    const p1 = surf(2.4, PHI, 2.6).addScaledVector(SIDE, 1.1);
    const cam = p0.clone().lerp(p1, k); const tg0 = surf(0, PHI, 1.6), tg1 = surf(.8, PHI, .3);
    look(cam, tg0.clone().lerp(tg1, ss(.6, 1, k)).add(V(0, 0, 0)), lerp(48, 42, k));
    poseSloth({ y, phi: PHI, d: lt * .04, yaw: lerp(.4, .9, ss(0, 1.2, lt)), pitch: .55, blink: 0 });
    G.uZoom.value = Math.sin(clamp((lt - .55) / 1.55) * Math.PI) * .09; dayA = ss(.05, .25, lt) * (1 - ss(1.9, 2.1, lt));
    shadowAround(cam.clone().lerp(surf(cam.y, PHI, 0), .5), 10);
  } else if (sh === 2) { // земля: спуск → облегчение → глаза в кустах → испуг
    const y = lt < .9 ? lerp(2.4, .72, eio(lt / .9)) : .72; const d = (2.4 - y);
    const cam = V(3.35, .62, 5.7).add(V(-.15, .05, -.25).multiplyScalar(eio(lt / 2.8)));
    const H0 = headAt(y); const E = V(BUSH.x + .05, .3, BUSH.z - .2);
    const shock = ss(1.95, 2.1, lt); const pz = eo((lt - 2.0) / .22);
    look(cam, V(1.25, .95, 1.25).lerp(H0, pz), lerp(40, 20, pz)); const relief = ss(1.0, 1.15, lt) * (1 - ss(1.4, 1.5, lt));
    poseSloth({ y, phi: PHI, d, yaw: shock > 0 ? lerp(yawTo(cam, y), yawTo(E, y), ss(1.9, 2.15, lt)) : yawTo(cam, y) * ss(.6, 1.0, lt) + .2 * (1 - ss(.6, 1, lt)), pitch: -.1, blink: relief, shock, smile: 1 + relief * .6 });
    eyes.visible = eyes.userData.shade.visible = lt > 1.35; eyes.lookAt(cam); eyes.userData.shade.lookAt(cam);
    const eo2 = ss(1.35, 1.5, lt) * (1 - (lt > 2.2 && lt < 2.32 ? 1 : 0)); eyes.material.opacity = eo2; eyes.scale.set(1, Math.max(.05, eo2), 1);
    // перевод фокуса: ленивец → глаза → ленивец
    const fk = ss(1.35, 1.6, lt) * (1 - ss(1.95, 2.15, lt)); focusOn(H0.clone().lerp(E, fk), .012, .014);
    shadowAround(V(1.5, 0, 2.5), 6);
  } else if (sh === 3) { // рывок вверх: лезет обратно (ускоренно), камера летит с ним
    const y = lerp(.9, 15, ei(lt / 1.5) * .35 + eio(lt / 1.5) * .65); const d = -(y - .9);
    const H0 = headAt(y); const cam = H0.clone().addScaledVector(OUT, 2.1).addScaledVector(SIDE, 1.1).add(V(0, .35, 0));
    look(cam, H0.clone().add(V(0, -.25, 0)), 42);
    poseSloth({ y, phi: PHI, d: d * 1.0, yaw: yawTo(cam, y) * .5, pitch: -.2, blink: 0, shock: 1 - ss(0, .5, lt) });
    const v = Math.sin(clamp(lt / 1.5) * Math.PI); G.uSmear.value.set(0, .05 * v); shadowAround(H0, 6);
  } else { // крона: снова наверху, довольный
    const y = 25; const H0 = headAt(y); const k = eio(lt / 1.3);
    const cam = H0.clone().addScaledVector(OUT, lerp(2.4, 3.6, k)).addScaledVector(SIDE, lerp(1.3, 1.9, k)).add(V(0, lerp(-.6, -1.2, k), 0));
    look(cam, H0.clone().add(V(0, lerp(-.1, .4, k), 0)), 40);
    poseSloth({ y, phi: PHI, d: lt * .03, yaw: yawTo(cam, y), pitch: -.15, blink: ss(.35, .42, lt) * (1 - ss(.55, .62, lt)), smile: 1.4 });
    focusOn(H0, .005, .008); shadowAround(H0, 6); G.uFade.value = ss(9.7, 10, t);
  }
  // вспышки-склейки: короткий белый щелчок на резких переходах
  for (const c of [2.3, 4.4, 7.2, 8.7]) G.uFlash.value = Math.max(G.uFlash.value, .22 * (1 - ss(c, c + .1, t)) * (t >= c ? 1 : 0));
  updateMotes(t);
  dof.scene = renderPass.scene; dof.camera = renderPass.camera;
  composer.render();
  ox.clearRect(0, 0, W, H); ox.drawImage(renderer.domElement, 0, 0, W, H);
  days(t, dayA); words(t);
}
export function grab() { return ox.getImageData(0, 0, W, H).data; }
