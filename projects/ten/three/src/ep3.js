// «SHADOW QUIT», серия 3 «Without Them» (финал): бой за тень Mia на силе 9 комментов, свидание без теней. Голова — копия ep2.js (герои, сеты, арена, Брэд), новые планы — в конце.
import { out as OUTC, K as KS_, THREE, renderer, camera, composite, ctx, clamp, lerp, ease, sm, back, h1, noise, spring, G, clay, mesh, glow, skyTex, W, H, TEX_REDRAW, canvasTex } from './core.js';
import { makeToy, applyPose, walk, keys, POSE, makeShade, placeShade, setFade, LOOK, blendPose } from './toy.js';
import { scene, useSet, night, hall, day, kitchen, makeCat, poseCat, reg, building, roof, plaza } from './sets.js';
import { cafe, front } from './cafe.js';
import { narr, shadowSay, stamp, shadowWipe, motes, rr } from './overlay.js';
import { build } from './ep3-lines.js';
import DURS from './ep3-durs.json';
import TEXT from './ep3-text.json';

// ---- реплики: время из общего монтажа ----
const { AT, starts, TOTAL, shots: SHOTS } = build(DURS);
const line = id => [AT[id], AT[id] + DURS[id]];
let SHOT0 = 0; // начало текущего плана (глобально)
const talkG = (T, ...ids) => { for (const id of ids) { const [a, b] = line(id); if (T > a && T < b) return clamp(.45 + .55 * Math.sin((T - a) * 16) * Math.sin((T - a) * 5.1 + 1)); } return 0; };
const lt = id => (id in AT ? AT[id] : 1e4) - SHOT0; // время реплики в координатах плана
const wrapS = (s, n = 20) => { const o = []; let c = ''; for (const w of s.split(' ')) { if ((c + ' ' + w).trim().length > n && c) { o.push(c); c = w; } else c = (c + ' ' + w).trim(); } if (c) o.push(c); return o; };
const kind = id => TEXT[id][0] === 'shadow2_en' || TEXT[id][0] === 'mshadow_en' ? 's' : TEXT[id][0] === 'narrator_en' ? 'n' : 'p';
const NEXT = {}; { const ids = Object.keys(AT).sort((x, y) => AT[x] - AT[y]); ids.forEach((id, i) => { const nx = ids.slice(i + 1).find(j => kind(j) === kind(id)); NEXT[id] = nx ? AT[nx] : 1e9; }); }
function drawLines(T, opt = {}) {
  for (const id in AT) { const [a, b] = line(id); const [role, text] = TEXT[id]; const o = opt[id] || {}; if (o.hide) continue; const t1 = Math.min(b + (o.hold ?? .35), NEXT[id] - .06);
    if (T < a - .05 || T > t1) continue;
    const SHTAG = { shadow2_en: ["SAM'S SHADOW", '#e8eef8'], mshadow_en: ["MIA'S SHADOW", '#ffc8e4'], ex_en: ["BRAD'S SHADOW", '#ff7a6a'], shmacho_en: ["SAM'S SHADOW", '#e8eef8'] }[role];
    if (SHTAG && !o.noTag) { const ka = clamp((T - a + .05) / .15) * (1 - clamp((T - t1 + .15) / .15)); const yy = (o.y ?? 400) - (o.size ?? 88) * 1.05; ctx.save(); ctx.globalAlpha = ka; pill(540, yy, '◐ ' + SHTAG[0], { size: 24, padX: 22, padY: 12, fg: SHTAG[1], bg: 'rgba(5,5,10,.8)', r: 16, maxW: 600 }); ctx.restore(); }
    if (role === 'shadow2_en') shadowSay(T, a, t1, o.lines || wrapS(text, o.n || 20), { y: o.y ?? 400, size: o.size ?? 84 });
    else if (role === 'shmacho_en') shadowSay(T, a, t1, o.lines || wrapS(text, o.n || 20), { y: o.y ?? 400, size: o.size ?? 96, glowC: 'rgba(255,170,90,.95)' });
    else if (role === 'mshadow_en') shadowSay(T, a, t1, o.lines || wrapS(text, o.n || 20), { y: o.y ?? 400, size: o.size ?? 90, glowC: 'rgba(255,190,225,.95)' });
    else if (role === 'narrator_en') { if (o.show) narr(T, a, t1 + .6, text, { y: o.y ?? 1450, size: 64, n: o.n ?? 20, accent: ['never', 'start.', 'hi'] }); }
    else if (role === 'ex_en') shadowSay(T, a, t1, o.lines || wrapS(text, o.n || 18), { y: o.y ?? 400, size: o.size ?? 90, glowC: 'rgba(255,70,70,.95)' });
    else narr(T, a, t1, text, { y: o.y ?? 1460, size: o.size ?? 68, n: o.n ?? 18, who: o.who || { mia_en: 'MIA', dude_en: 'JOGGER', dad_en: 'MIA’S DAD', ex_en: 'HER EX' }[role] || 'SAM', accent: o.accent || [], color: role === 'mia_en' ? '#ffe4f0' : role === 'dad_en' || role === 'dude_en' || role === 'ex_en' ? '#d8f0ff' : '#fff' }); }
}

// ---- герои ----
const hero = makeToy(LOOK.senya, { uniq: true }); scene.add(hero.root);
const GIRL = { skin: '#f2c9ad', hair: '#3a2018', top: '#e8508a', top2: '#c03a6a', pants: '#2a2e44', shoes: '#ffffff', hood: false, eye: '#1a1210', blush: .6 };
const mia = makeToy(GIRL, { uniq: true }); scene.add(mia.root);
{ const hm = clay(GIRL.hair); const tl = new THREE.Group(); mia.head.add(tl); tl.position.set(0, .16, -.14); [[0, 0, 0, .1], [0, -.1, -.09, .085], [0, -.21, -.13, .072], [0, -.32, -.14, .058]].forEach(([x, y, z, r]) => { const m = mesh(G.sph(r, 12), hm); m.position.set(x, y, z); tl.add(m); }); mia.tail = tl;
  const sk = mesh(new THREE.ConeGeometry(.26, .3, 20, 1, true), clay('#2a2e44')); sk.position.y = -.12; mia.hips.add(sk);
  const bow = mesh(G.sph(.045, 10), clay('#ffd36a')); bow.scale.set(1.6, .8, .8); bow.position.set(0, .16, -.17); mia.head.add(bow); }
const shade = makeShade(); scene.add(shade.holder);
const miaSh = makeShade({ female: true }); scene.add(miaSh.holder);
// аксессуары тени: цилиндр и бабочка (чёрные, сплющиваются вместе с тенью)
const ink = new THREE.MeshBasicMaterial({ color: '#05050a', transparent: true, opacity: .92 });
const hat = new THREE.Group(); hat.add(mesh(G.cyl(.3, .3, .03, 24), ink, false, false)); { const tp = mesh(G.cyl(.17, .18, .34, 24), ink, false, false); tp.position.y = .18; hat.add(tp); } hat.position.set(0, .26, 0); hat.rotation.z = -.12; shade.head.add(hat);
const tie = new THREE.Group(); [-1, 1].forEach(s => { const w = mesh(new THREE.ConeGeometry(.07, .12, 12), ink, false, false); w.rotation.z = s * Math.PI / 2; w.position.x = s * .06; tie.add(w); }); tie.add(mesh(G.sph(.03, 8), ink, false, false)); tie.position.set(0, .36, .16); shade.spine.add(tie);
// цветок в руке Sam
const flower = new THREE.Group(); { const st = mesh(G.cyl(.008, .008, .3, 6), clay('#3a8a4a')); st.position.y = .12; flower.add(st); [[0, .29, 0], [.03, .27, .02], [-.03, .27, .02], [0, .27, -.03]].forEach(([x, y, z]) => { const p = mesh(G.sph(.035, 10), clay('#ff4a6a')); p.position.set(x, y, z); flower.add(p); }); flower.position.set(0, -.06, .03); hero.aR.hand.add(flower); }
const barista = cafe.barista; const tray = cafe.tray;

const V = new THREE.Vector3();
const toScreen = (x, y, z) => { V.set(x, y, z).project(camera); return [(V.x + 1) / 2 * 1080, (1 - V.y) / 2 * 1920]; };
const wpos = o => { o.updateWorldMatrix(true, false); return o.getWorldPosition(new THREE.Vector3()); };
let CAM = [0, 0, 0, 0, 0, 0, 34, 0];
function cam(px, py, pz, lx, ly, lz, fov = 34, roll = 0) { CAM = [px, py, pz, lx, ly, lz, fov, roll]; camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(px, py, pz); camera.up.set(0, 1, 0); camera.lookAt(lx, ly, lz); if (roll) camera.rotateZ(roll); camera.updateMatrixWorld(); }
const hh = (t, amp = .02, seed = 1) => [noise(seed, t * .8) * amp, noise(seed + 5, t * .7) * amp];
function put(T, x, z, yaw, pose, t, face = {}, y = 0, seed = 1) { T.root.visible = true; T.root.position.set(x, y, z); T.root.rotation.set(0, yaw, 0); applyPose(T, pose, t, face, seed); }
// поцелуй теней взасос: головы качаются в разные стороны, руки гуляют по спинам, нога-«поп», прижимаются
function kissPair(t, cx, y, z, { sc = 1.0, gap = .1, dip = 0, heat = 1 } = {}) {
  const r = Math.sin(t * 4.5) * .3 * heat, r2 = Math.sin(t * 4.5 + 1.2) * .28 * heat, hand = Math.sin(t * 5) * .5 * heat, sq = Math.abs(Math.sin(t * 3.5)) * .06 * heat;
  const P = { ...POSE.stand, aL: [1.3 + hand * .4, .7, 1.1 - hand * .5], aR: [1.0 - hand * .3, -.4, 1.5 + hand * .4], lean: .28 + sq, headX: -.05, headZ: r, headY: r * .3, hipsZ: -r * .2 };
  applyPose(shade, P, t, { mood: 'happy', look: 1, open: .05 }, 3);
  applyPose(miaSh, { ...P, lean: .2 - dip * .7 + sq, headX: -.32, headZ: r2, headY: -r2 * .3, aL: [1.6 - hand * .3, .3, 1.9], aR: [1.5 + hand * .3, -.3, 1.9], lL: [dip * .5, dip * .6], lR: [-.3, 1.4] }, t, { mood: 'happy', look: -1, open: .05 }, 7);
  placeShade(shade, { x: cx - gap + Math.sin(t * 3.5) * .01, z: z + .004, rise: 1, scale: sc, turn: Math.PI / 2, op: 1 }); placeShade(miaSh, { x: cx + gap + dip * .05, z, rise: 1, scale: sc, turn: -Math.PI / 2, op: 1 });
  shade.holder.position.y = y; miaSh.holder.position.y = y + .02 - dip * .1; miaSh.tail.rotation.x = -.6 - dip * .5 + Math.sin(t * 2.4) * .08; }
// «стыдоба» поверх поцелуя: пульсирующие сердца, пар, «smooch»-лопающиеся пузыри
function kissFX(t, x, y, k = 1) { heartsFloat(t, x, y - 20, .9 * k, 260, 14); ctx.save();
  for (let i = 0; i < 3; i++) { const ph = (t * 2.2 + i / 3) % 1; ctx.globalAlpha = (1 - ph) * k; ctx.font = `800 ${34 + ph * 20}px Unb`; ctx.textAlign = 'center'; ctx.lineWidth = 8; ctx.strokeStyle = '#140a1e'; ctx.fillStyle = '#ff6a9a'; const tx = x + (i - 1) * 150 + Math.sin(ph * 6) * 20, ty = y - 60 - ph * 120; ctx.strokeText(i % 2 ? 'SMOOCH' : 'MWAH', tx, ty); ctx.fillText(i % 2 ? 'SMOOCH' : 'MWAH', tx, ty); }
  for (let i = 0; i < 6; i++) { const ph = (t * 1.5 + i / 6) % 1; ctx.globalAlpha = (1 - ph) * .5 * k; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + (h1(i) - .5) * 160, y - ph * 200, 14 + ph * 30, 0, 7); ctx.fill(); } ctx.restore(); }
{ const rim = new THREE.DirectionalLight('#ffd6a0', 1.6); rim.position.set(1.5, 3.0, -3.5); rim.target.position.set(0, .6, -.5); cafe.g.add(rim, rim.target);
  const rim2 = new THREE.PointLight('#9ab8ff', 2.5, 6, 1.5); rim2.position.set(2.2, 2.0, -1.2); night.g.add(rim2); }
const cake = new THREE.Group(); { cake.add(at0(mesh(G.cyl(.09, .09, .008, 20), clay('#ffffff')), 0, .004, 0)); const sl = mesh(new THREE.CylinderGeometry(.065, .065, .06, 16, 1, false, 0, Math.PI * .45), clay('#f6d8b8')); sl.position.y = .04; cake.add(sl);
  const cr = mesh(new THREE.CylinderGeometry(.067, .067, .015, 16, 1, false, 0, Math.PI * .45), clay('#ff9ab8')); cr.position.y = .077; cake.add(cr); cake.add(at0(mesh(G.sph(.014, 10), clay('#e8203a')), .03, .09, .025)); cake.add(at0(mesh(G.rbox(.004, .004, .08, .002), clay('#c8c8d0', { metalness: .8 })), -.06, .012, .02));
  cake.position.set(.02, .44, cafe.TZ + .02); cafe.g.add(cake); cake.userData.slice = [sl, cr]; }
function at0(m, x, y, z) { m.position.set(x, y, z); return m; }
const coffee = (cup, k) => { const d = cup.children[1]; d.visible = k > .04; d.position.y = .03 + .048 * k; d.scale.setScalar(lerp(.85, 1, k)); };
const eatCake = k => { cake.userData.slice.forEach(m => m.scale.set(1, 1, 1)); cake.userData.slice.forEach(m => { m.scale.x = m.scale.z = lerp(1, .15, k); m.visible = k < .97; }); };
const extraCups = [[-.12, .02], [.25, -.05], [-.25, -.12], [.05, -.25]].map(([x, z]) => { const c = cafe.cupM.clone(); c.position.set(x, .44, cafe.TZ + z); c.rotation.set(0, 0, 0); cafe.g.add(c); c.visible = false; return c; });
const hideAll = () => { if (typeof arena !== 'undefined') { arena.visible = false; cloneA.holder.visible = false; cloneB.holder.visible = false; hat2.visible = false; shade.root.rotation.z = 0; exMan.root.visible = false; } if (typeof carFill !== 'undefined') carFill.intensity = 0; if (typeof exMan !== 'undefined') exMan.root.visible = false; if (typeof car !== 'undefined') { car.visible = false; headL.intensity = 0; } if (typeof exSh !== 'undefined') exSh.holder.visible = false; if (typeof neighbors !== 'undefined') neighbors.forEach(n => n.root.visible = false); extraCups.forEach(c => c.visible = false); if (typeof jogSh !== 'undefined') jogSh.holder.visible = false; cafe.barista.root.visible = true; cafe.barista.root.position.set(2.5, 0, -1.25); cafe.barista.root.rotation.set(0, 0, 0); applyPose(cafe.barista, POSE.stand, 0, {}, 11); cafe.tray.position.set(2.2, .67, -.85); cafe.tray.rotation.set(0, 0, 0); miaSh.tail.scale.setScalar(1); if (typeof dad !== 'undefined') { dad.root.visible = false; dadSh.holder.visible = false; babySh.holder.visible = false; phone2.visible = false; } if (typeof jogger !== 'undefined') jogger.root.visible = false; if (typeof catHat !== 'undefined') { catHat.visible = false; pix2.g.visible = false; } miaSh.aL.sh.scale.y = 1; cafe.cupS.visible = true; cafe.cupS.position.set(.24, .44, cafe.TZ + .08); cafe.cupS.rotation.set(0, 0, 0); cafe.cupM.rotation.z = 0; cafe.cupM.position.set(-.2, .44, cafe.TZ + .1); cafe.spill.visible = false; cafe.spill.position.set(-.08, .439, cafe.TZ + .12); cafe.cupM.visible = true; if (typeof cake !== 'undefined') { cake.visible = true; coffee(cafe.cupM, 1); coffee(cafe.cupS, 1); eatCake(0); }  shade.aR.sh.scale.y = 1; if (typeof sunDisc !== 'undefined') sunDisc.visible = false; [hero.root, mia.root].forEach(r => r.visible = false); shade.holder.visible = false; miaSh.holder.visible = false; hat.visible = false; tie.visible = false; flower.visible = false; };
setFade(hero, 1, 1, false); setFade(mia, 1, 1, false);
let FX = {};
// сидя: бёдра вперёд, колени вниз; SY — опускание корня до сиденья
const SY = -.135;
const SIT = { lL: [1.5, 1.35], lR: [1.5, 1.35], aL: [.7, .1, 1.3], aR: [.7, -.1, 1.3] };
const sit = (o = {}) => ({ ...SIT, ...o });

// ---- 2D-эффекты ----
function heart(x, y, s, col = '#ff5a9a') { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + s * .7); ctx.bezierCurveTo(x - s * 1.4, y - s * .4, x - s * .8, y - s * 1.4, x, y - s * .6); ctx.bezierCurveTo(x + s * .8, y - s * 1.4, x + s * 1.4, y - s * .4, x, y + s * .7); ctx.fill(); }
function heartsFloat(t, x, y, k, spread = 900, n = 16) { ctx.save(); for (let i = 0; i < n; i++) { const ph = (t * .5 + h1(i)) % 1, hx = x + (h1(i + 2) - .5) * spread + Math.sin(t * 2 + i) * 30, hy = y - ph * 700, s = (14 + h1(i + 4) * 22) * k;
  ctx.globalAlpha = (1 - ph) * .9 * clamp(k); heart(hx, hy, s, i % 3 ? '#ff5a9a' : '#ffffff'); } ctx.restore(); }
// глаза-сердечки тени: поверх светящихся глаз
function heartEyes(sh, k, t) { if (k <= 0) return; sh.eyes.forEach(e => { const p = wpos(e.children[0]); const [x, y] = toScreen(p.x, p.y, p.z); const s = (26 + Math.sin(t * 12) * 4) * k; ctx.save(); ctx.shadowColor = '#ff8ab8'; ctx.shadowBlur = 20; heart(x, y + 6, s, '#ff4a8a'); ctx.restore(); }); }
function burst(dt, x, y, color, n = 14, v0 = 380) { const life = .55; if (dt < 0 || dt > life) return; const k = dt / life; ctx.save(); ctx.fillStyle = color; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + i, v = v0 * (.5 + h1(i) * .7); ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(x + Math.cos(a) * v * dt, y + Math.sin(a) * v * dt * .8, 12 * (1 - k) + 2, 0, 7); ctx.fill(); } ctx.restore(); }
function sparks(t, x, y, k) { if (k <= 0) return; ctx.save(); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + t * 2, r = 30 + ((t * 120 + h1(i) * 90) % 90); ctx.globalAlpha = k * (1 - r / 130); ctx.fillStyle = i % 2 ? '#fff6c8' : '#ffd36a'; ctx.save(); ctx.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.rotate(.785); ctx.fillRect(-6, -6, 12, 12); ctx.restore(); } ctx.restore(); }
function notes(t, x, y, k) { if (k <= 0) return; ctx.save(); ctx.font = '700 64px Cav'; ctx.textAlign = 'center'; for (let i = 0; i < 4; i++) { const ph = (t * .9 + i / 4) % 1; ctx.globalAlpha = k * (1 - ph); ctx.fillStyle = '#07060c'; ctx.strokeStyle = 'rgba(255,240,215,.9)'; ctx.lineWidth = 8; const px = x + 40 + ph * 120 + Math.sin(ph * 9) * 14, py = y - ph * 170; ctx.strokeText(i % 2 ? '♪' : '♫', px, py); ctx.fillText(i % 2 ? '♪' : '♫', px, py); } ctx.restore(); }
// плашка с текстом: размер по замеру текста + поля (padX/padY) — текст никогда не касается краёв
function pill(cx, cy, text, { size = 40, weight = 900, padX = 40, padY = 24, bg = 'rgba(7,6,12,.85)', fg = '#ffd36a', r = 22, maxW = 1000 } = {}) {
  ctx.save(); ctx.font = `${weight} ${size}px Unb`; let w = ctx.measureText(text).width; if (w + padX * 2 > maxW) { size = Math.floor(size * (maxW - padX * 2) / w); ctx.font = `${weight} ${size}px Unb`; w = ctx.measureText(text).width; }
  const W2 = w + padX * 2, H2 = size + padY * 2; ctx.fillStyle = bg; rr(cx - W2 / 2, cy - H2 / 2, W2, H2, r); ctx.fill(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, cx, cy + size * .06); ctx.restore(); return W2; }
function sweat(x, y, k) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#9ad8ff'; ctx.strokeStyle = '#1a3a5a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y - 26); ctx.quadraticCurveTo(x + 18, y, x, y + 10); ctx.quadraticCurveTo(x - 18, y, x, y - 26); ctx.fill(); ctx.stroke(); ctx.restore(); }
function warmGlow(a, col = '255,170,90') { const g = ctx.createRadialGradient(540, 700, 200, 540, 900, 1200); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); }

// ===== ПЛАНЫ =====
const S = {};
// 1. ХУК: Sam струсил у двери кафе — его тень хватает его и вталкивает внутрь
S.S1 = (t, T) => { useSet('front'); hideAll(); flower.visible = true;
  const WZ = front.wallZ + .03, DX = front.doorX;
  const A = lt('p4') - .1, TURN = A + .35, GRAB = A + 1.1, PUSH = lt('p2') + .3, IN = PUSH + .75;
  // Sam: мнётся у двери → разворачивается и уходит влево → рывок назад (тень тянет за капюшон) → толчок → влетает в дверь
  let x, z = -.6, yaw, pose, face;
  const x1 = DX - .05 - (GRAB - TURN) * .8;
  if (t < A) { const k = ease(t, 0, A - .2, sm); x = lerp(DX - 3.4, DX - .05, k); yaw = lerp(Math.PI / 2, Math.PI * .9, ease(t, A - .5, A)); pose = k < 1 ? walk(k * 6, .6 * (1 - k), { aR: [.3, -.1, 1.6] }) : { ...POSE.stand, aR: [.3, -.1, 1.6] }; face = { expr: 'calm', smile: .3, lookY: .5 }; }
  else if (t < TURN) { x = DX - .05; yaw = Math.PI * .9; pose = { ...POSE.stand, aR: [.3, -.1, 1.6], headX: .25, lean: -.05, headY: Math.sin(t * 8) * .1 }; face = { expr: 'scared', smile: 0, lookY: -.6 }; }
  else if (t < GRAB) { const d = (t - TURN) * .8; x = DX - .05 - d; yaw = lerp(Math.PI * .9, -Math.PI / 2, ease(t, TURN, TURN + .25)); pose = walk(d * 1.6, 0, { aR: [.4, -.1, 1.4] }); face = { expr: 'calm', smile: .2, lookX: -.3 }; }
  else if (t < PUSH) { const k = ease(t, GRAB + .15, PUSH - .2, sm); x = lerp(x1, DX - .35, k) + Math.exp(-(t - GRAB) * 9) * Math.sin((t - GRAB) * 30) * .04; yaw = -Math.PI / 2;
    pose = { ...POSE.stand, lean: -.4, crouch: .04, aL: [-.7, .6, .4], aR: [-.3, -.7, 1.2], lL: [-.3, .2], lR: [.25, .1], headX: -.2 }; face = { expr: 'surprised', mouth: .8, wide: true }; }
  else { const k = ease(t, PUSH, IN, sm); x = lerp(DX - .35, DX + .02, k); z = lerp(-.6, -1.25, ease(t, PUSH + .3, IN + .2, sm)); yaw = lerp(-Math.PI / 2, Math.PI, ease(t, PUSH, PUSH + .35, sm)); pose = { ...walk(k * 3, 1), lean: .45, aL: [1.4, .4, .2], aR: [1.2, -.5, .3] }; face = { expr: 'scared', mouth: .9, wide: true }; }
  const inside = t > IN + .3; if (!inside) put(hero, x, z, yaw, pose, t, face);
  front.door.rotation.y = -lerp(0, 1.5, ease(t, PUSH + .05, PUSH + .3)) * (1 - ease(t, IN + .5, IN + 1.0, sm));
  // тень (солнце слева — тень правее Sam): копирует → остаётся, вытягивает руку-резину, хватает → тащит → обегает и толкает двумя руками
  let sx, sPose, turn, mood = 'calm', stretch = 0;
  if (t < A) { sx = x + .85; sPose = { ...pose, aR: t > lt('s4') ? [1.5, -.3, .05] : pose.aR }; turn = Math.PI / 2; mood = 'happy'; }
  else if (t < TURN) { sx = x + .85; sPose = pose; turn = Math.PI * .9 - Math.PI / 2; mood = 'calm'; }
  else if (t < GRAB) { const k = ease(t, TURN + .2, GRAB, sm); sx = lerp(DX + .8, x + .55, ease(t, TURN, TURN + .5, sm)); sPose = { ...POSE.stand, aR: [lerp(.1, 1.5, k), -.05, .1], lean: k * .1, headY: -.3 }; turn = -Math.PI / 2; mood = 'angry'; }
  else if (t < PUSH) { sx = x + .55; sPose = { ...POSE.stand, aR: [1.5, -.05, .1], lean: -.3, lL: [.35, .1], lR: [-.3, .1] }; turn = -Math.PI / 2; mood = 'angry'; }
  else { sx = x - .35; sPose = { ...POSE.stand, aL: [1.5, .1, .1], aR: [1.5, -.1, .1], lean: .35, lL: [.5, .2], lR: [-.4, .2] }; turn = Math.PI / 2; mood = 'angry'; }
  applyPose(shade, sPose, t, { mood: t > IN ? 'happy' : mood, look: -1 }, 3);
  shade.aR.sh.scale.y = 1;
  placeShade(shade, { x: inside ? DX + .1 : sx, z: WZ, rise: 1, scale: 1.15, turn: t > IN + .3 ? 0 : turn, op: 1 - ease(t, IN + .1, IN + .45) });
  shade.holder.position.y = -.02;
  const [jx, jy] = hh(t, .03); const pk = spring(t, PUSH, 2.5, 6) * .12;
  const est = 1 - ease(t, .3, A, sm); cam(lerp(DX + .2, DX - .7, est) + jx, lerp(1.15, 1.9, est) + jy, lerp(4.9, 7.4, est) - pk, lerp(DX + .25, DX - .7, est), lerp(.9, 1.55, est), -1.2, 36, -.03 * (1 - est) + pk * .2);
  FX = { fy: .5, fw: .3, blur: 6, bloom: .2, warm: .06 };
  return () => { if (t > GRAB && t < GRAB + .5) { const [bx, by] = toScreen(x + .1, 1.0, z); burst(t - GRAB, bx, by, '#07060c', 10, 300); }
    if (t > IN && t < IN + .55) { const [bx, by] = toScreen(DX, 1.0, WZ); burst(t - IN, bx, by, '#ffd36a', 16, 420); }
    if (t > IN + .4) { const [ex, ey] = toScreen(DX + .1, 1.5, WZ); heartsFloat(t - IN, ex, ey, .5, 300, 6); }
    drawLines(T, { s4: { y: 1150, size: 100 }, p4: { y: 1440 }, p2: { y: 380, size: 110, n: 14 } }); };
};
// H. ХОЛОДНОЕ НАЧАЛО: на стене кафе тени целуются взасос, а хозяева сидят деревянно и не смотрят друг на друга
S.H = (t, T) => { useSet('cafe'); hideAll(); coffee(cafe.cupM, .1); coffee(cafe.cupS, .1); eatCake(1);
  // держатся за руки через стол (иначе тени не могут) — сгорают со стыда; тени целуются взасос; бариста и посетитель пялятся
  const HOLD = { aR: [1.35, .35, .15] }, HOLDM = { aL: [1.35, -.35, .15] };
  seatSam(t, sit({ ...HOLD, lean: .12, headY: -.6, headX: .25 + Math.sin(t * 2) * .03 }), { expr: 'scared', smile: 0, lookX: -.9, lookY: -.6, mouth: 0, wide: true });
  seatMia(t, sit({ ...HOLDM, lean: .12, headY: .6, headX: .3, aR: [1.1, -.3, 2.3] }), { expr: 'scared', smile: 0, lookX: .9, lookY: -.7, lid: .3 });
  kissPair(t, .05, .42, WZc, { sc: 1.0 });
  barista.root.visible = false; if (0) put(barista, 1.25, -.05, -Math.PI / 2 + .5, { ...POSE.stand, aR: [1.2, -.1, 1.6], lean: -.08 }, t, { expr: 'surprised', wide: true, mouth: .8, lookX: -.9 }, 0, 11);
  const hp = wpos(barista.aR.hand); tray.position.set(hp.x, hp.y + .02, hp.z + .08); tray.rotation.set(0, 0, 0);
  const RW = SHOTS.find(x => x[0] === 'H')[1] - .6; const rw = ease(t, RW, RW + .4);
  const [jx, jy] = hh(t, .012); cam(lerp(.05, 0, ease(t, 0, 4)) + jx, lerp(1.15, 1.3, ease(t, 0, 4)) + jy, lerp(3.0, 3.7, ease(t, 0, 4, sm)), .02, lerp(.95, 1.0, ease(t, 0, 4)), -1.0, 36, rw * .05);
  FX = { fy: .42, fw: .36, blur: 6, warm: .12, bloom: .3 };
  return () => { const p = wpos(shade.head), q = wpos(miaSh.head); const [x1, y1] = toScreen((p.x + q.x) / 2, p.y, p.z); kissFX(t, x1, y1, .8);
    [hero, mia].forEach((c, i) => { const h = wpos(c.head); const [hx, hy] = toScreen(h.x, h.y, h.z); sweat(hx + (i ? 60 : -60), hy - 60 + (t % 1) * 20, 1); ctx.save(); ctx.globalAlpha = .7; ctx.fillStyle = '#ff5a7a'; ctx.beginPath(); ctx.ellipse(hx, hy + 10, 40, 14, 0, 0, 7); ctx.fill(); ctx.restore(); });
    if (0) { const h = wpos(barista.head); const [bx, by] = toScreen(h.x, h.y, h.z); ctx.save(); ctx.font = '900 70px Unb'; ctx.fillStyle = '#ffd36a'; ctx.strokeStyle = '#140a1e'; ctx.lineWidth = 12; ctx.textAlign = 'center'; ctx.strokeText('!!', bx, by - 90); ctx.fillText('!!', bx, by - 90); ctx.restore(); }
    band(shade, hero, t, .8); band(miaSh, mia, t, .8);
    drawLines(T, { h1: { y: 1500, accent: ['making'], who: 'SAM · VOICE-OVER' } });
    if (rw > 0) { ctx.save(); ctx.globalAlpha = rw * .5; for (let i = 0; i < 14; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#000'; ctx.fillRect(0, ((i * 160 + t * 2400) % 1920), 1080, 14 + h1(i) * 30); } ctx.restore();  } };
};
// FB. ФЛЭШБЕК «LAST NIGHT»: тень увидела тень Mia — и трусливо удрала
S.FB = (t, T) => { nightDoor(1, false); hideAll();
  const W0 = night.wallZ + .02, RUN = lt('fb2') - .2;
  const gx = lerp(3.0, .6, ease(t, 0, 2.2, sm)) - Math.max(0, t - 3.0) * .6; put(mia, gx, 1.3, -Math.PI / 2, walk((3 - gx) * 1.6), t, { expr: 'happy', smile: 1 }, 0, 8); mia.tail.rotation.x = Math.sin(t * 6) * .25;
  applyPose(miaSh, t > 1.6 && t < 2.6 ? { ...POSE.wave } : walk((3 - gx) * 1.6), t, { mood: t > 1.6 ? 'sly' : 'happy', look: -1 }, 7); placeShade(miaSh, { x: gx + .3, z: W0, rise: 1, scale: 1.3, turn: t > 1.6 && t < 2.6 ? 0 : -Math.PI / 2, op: 1 });
  put(hero, -.9, .9, .3, POSE.stand, t, { expr: 'calm', lookX: .9 });
  const run = ease(t, RUN, RUN + 1.0, k => k); const sx = lerp(-.6, -4.0, run);
  applyPose(shade, t < RUN - .5 ? { ...POSE.stand, aR: [0, -2.4, .9] } : t < RUN ? { ...POSE.scared, lean: -.15 } : walk(run * 9, 1), t, { mood: t > RUN - .5 ? 'wide' : 'happy', look: 1 }, 3);
  placeShade(shade, { x: sx, z: W0 + .005, rise: 1, scale: 1.3, turn: t >= RUN ? -Math.PI / 2 : 0, op: 1 });
  const [jx, jy] = hh(t, .02); cam(-.1 + jx, 1.6 + jy, 7.2, -.1, 1.4, -1.8, 38);
  FX = { fy: .5, fw: .35, blur: 5, bloom: .3, warm: .15 };
  return () => { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,.75)'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(200,150,90,.6)'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
    if (t > RUN) { ctx.save(); ctx.strokeStyle = '#fff'; for (let i = 0; i < 14; i++) { const p = wpos(shade.head); const [x, y] = toScreen(p.x, p.y, p.z); ctx.globalAlpha = .6 * (1 - run); ctx.lineWidth = 4; const yy = y - 120 + i * 24; ctx.beginPath(); ctx.moveTo(x + 60, yy); ctx.lineTo(x + 220 + h1(i) * 160, yy); ctx.stroke(); } ctx.restore(); }
    ctx.save(); ctx.font = '800 44px Unb'; ctx.textAlign = 'center'; ctx.fillStyle = '#f6efe0'; ctx.fillText('LAST NIGHT', 540, 330); ctx.restore();
    drawLines(T, { fb1: { y: 1470 }, fb2: { y: 1470, accent: ['bitch'] } }); };
};
// SS. Поиск: тень тащит Sam вдоль улицы и проверяет тени на стенах — хвост кота Пикселя, метла — и хвостик в окне кафе
const pixel = makeCat(); pixel.g.traverse(o => { if (o.isMesh) o.castShadow = true; }); pixel.g.scale.setScalar(1.1); pixel.g.position.set(-5.05, 0, -.95); pixel.g.rotation.y = .5; front.g.add(pixel.g);
const broom = new THREE.Group(); { const st = mesh(G.cyl(.018, .018, 1.2, 8), clay('#b07a4a')); st.position.y = .6; broom.add(st); const br = mesh(new THREE.ConeGeometry(.13, .28, 12), clay('#d8b860')); br.position.y = .1; broom.add(br); broom.position.set(-3.75, 0, -1.08); broom.rotation.z = -.32; broom.traverse(o => { if (o.isMesh) o.castShadow = true; }); front.g.add(broom); }
const winSil = mesh(G.plane(2.1, 1.4), new THREE.MeshBasicMaterial({ transparent: true, map: (() => { const c = document.createElement('canvas'); c.width = 420; c.height = 280; const g = c.getContext('2d');
  g.fillStyle = 'rgba(20,12,16,.85)'; g.beginPath(); g.arc(250, 120, 34, 0, 7); g.fill(); g.beginPath(); g.ellipse(214, 112, 16, 34, .9, 0, 7); g.fill(); g.beginPath(); g.ellipse(196, 140, 12, 26, .5, 0, 7); g.fill();
  g.beginPath(); g.moveTo(215, 160); g.quadraticCurveTo(250, 145, 290, 160); g.lineTo(305, 280); g.lineTo(200, 280); g.fill(); g.fillStyle = 'rgba(255,200,120,.0)';
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; })() }), false, false);
winSil.position.set(-1.7, 1.25, -1.265); front.g.add(winSil);
const jogger = makeToy({ skin: '#e8b898', hair: '#5a3a24', top: '#3ab07a', top2: '#2a8a5a', pants: '#2a2e44', shoes: '#ffcf4a', hood: false, eye: '#1a1210', blush: .3 }); jogger.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); front.g.add(jogger.root);
{ const hm = clay('#5a3a24'); const tl = new THREE.Group(); jogger.head.add(tl); tl.position.set(0, .14, -.15); [[0, 0, 0, .09], [0, -.1, -.08, .08], [0, -.2, -.11, .07], [0, -.3, -.12, .055]].forEach(([x, y, z, r]) => { const m = mesh(G.sph(r, 12), hm); m.position.set(x, y, z); m.castShadow = true; tl.add(m); }); jogger.tail = tl;
  const beard = mesh(G.sph(.17, 16), hm); beard.scale.set(1, .8, .7); beard.position.set(0, -.13, .1); jogger.head.add(beard); const band = mesh(G.cyl(.24, .24, .04, 20), clay('#ff4a6a')); band.position.y = .12; jogger.head.add(band); }
jogger.root.traverse(o => { if (o.isMesh) o.castShadow = false; });
const jogSh = makeShade(); scene.add(jogSh.holder); jogSh.holder.visible = false; { const tl = new THREE.Group(); jogSh.head.add(tl); tl.position.set(0, .14, -.15); [[0, 0, 0, .09], [0, -.1, -.08, .08], [0, -.2, -.11, .07], [0, -.3, -.12, .055]].forEach(([x, y, z, r]) => { const m = mesh(G.sph(r, 12), ink, false, false); m.position.set(x, y, z); tl.add(m); }); jogSh.tail = tl; }
pixel.g.visible = false; broom.visible = false;
S.SS = (t, T) => { useSet('front'); hideAll(); pixel.g.visible = false; broom.visible = false; jogger.root.visible = true;
  const s5 = lt('s9') + DURS.s9 - .15, s6 = lt('s6'), s8 = 1e4, AWK0 = s6 + DURS.s6 + .1, s11 = lt('s11'), COOL = s11 + DURS.s11 + .1, RUNJ = s11 + .3, jg = RUNJ - .2, GUNS = COOL + .8;
  // крупно стена: тень Sam видит тень с хвостиком (бегун тянется у стены), подкатывает → отъезд камеры: там бородач
  const yank = ease(t, s5 + .3, s5 + .6, back); const X = -6.25 + yank * .3; put(hero, X, -.55, Math.PI / 2 - .4, yank > 0 && t < s5 + 1.0 ? { ...POSE.stand, lean: .3, aR: [1.2, -.3, .2], lL: [.4, .2] } : { ...POSE.stand, aR: [.6, -.4, .3], headY: .3 }, t, { expr: t > s6 ? 'surprised' : 'calm', lookX: t > AWK0 ? -.6 : .7, lookY: t > AWK0 ? .3 : 0, smile: t > s6 ? 0 : .2, wide: t > s6 && t < s8, mouth: 0, noBlink: t > AWK0 && t < s8 });
  const jx = -4.75; const turnJ = ease(t, s6 - .35, s6 - .05);
  const run = 0; const jxx = jx; const scr = t > COOL + .2;
  put(jogger, jxx, -.45, -Math.PI / 2 + turnJ * (Math.PI / 2 + .25), scr ? { ...POSE.stand, aR: [.5, -.9, 2.7 + Math.sin(t * 14) * .15], aL: [.1, .2, .3], headY: -.5, headZ: .12 } : t > AWK0 ? { ...POSE.stand, aL: [.2, .5, .3], aR: [.2, -.5, .3], headY: -.4 } : { ...POSE.stand, aL: [0, 2.7, .3], aR: [0, -2.7, .3], hipsZ: Math.sin(t * 2) * .12 * (1 - turnJ), lean: -.05 }, t, { expr: t > AWK0 ? 'surprised' : 'calm', smile: t > AWK0 ? .1 : .6, lid: t > AWK0 ? .2 : .45, lookX: t > AWK0 ? -.9 : 0, mouth: talkG(T, 's6') }, 0, 21);
  jogger.tail.rotation.x = Math.sin(t * 2) * .2;
  applyPose(jogSh, scr ? { ...POSE.stand, aR: [.5, -.9, 2.7 + Math.sin(t * 14) * .15], aL: [.1, .2, .3], headZ: .12 } : t > AWK0 ? { ...POSE.stand } : { ...POSE.stand, aL: [0, 2.7, .3], aR: [0, -2.7, .3], hipsZ: Math.sin(t * 2) * .12 * (1 - turnJ) }, t, { mood: 'calm', look: -1 }, 23); placeShade(jogSh, { x: jxx - .45, z: front.wallZ + .02, rise: 1, scale: 1.15, turn: t > AWK0 ? Math.PI / 2 : -Math.PI / 2 + turnJ * Math.PI / 2, op: 1 }); jogSh.holder.position.y = -.02; jogSh.tail.rotation.x = -.3 + Math.sin(t * 2) * .2;
  const sl = ease(t, .2, s5 - .1, sm), bk2 = ease(t, s8, s8 + .5);
  applyPose(shade, t < s5 + .9 ? { ...walk(sl * 2.5), ...(t > s5 - .2 ? { aL: [.3, .9, 2.2], aR: [.9, -.4, .4], hipsZ: .25, headZ: .15, lean: .15 } : {}) } : t < s8 ? { ...POSE.stand, aL: [.3, .9, 2.2], aR: [.9, -.4, .4], hipsZ: .2 } : t > s8 ? { ...POSE.scared, lean: -.3 } : t > 1e4 ? { ...POSE.stand, aR: [1.5, -.1, .15 + Math.max(0, Math.sin((t - GUNS) * 12)) * .3], aL: [1.5, .1, .15 + Math.max(0, Math.sin((t - GUNS) * 12 + 1)) * .3], lean: -.05, headZ: .15 } : t > COOL ? { ...POSE.stand, aL: [.3, .6, 2.2], aR: [.3, -.6, 2.2], headY: -.6, headX: -.2, hipsZ: Math.sin(t * 4) * .06 } : { ...POSE.stand, aL: [.3, .9, 2.2], aR: [.9, -.4, .4], hipsZ: .2, lean: -.12 * ease(t, AWK0, COOL) }, t, { mood: t > s8 ? 'wide' : t > COOL ? 'sly' : t > s6 ? 'wide' : 'happy', look: t > COOL && t < GUNS ? -1 : 1 }, 3);
  const snap = t > s8 ? 1 - Math.exp(-(t - s8) * 6) * Math.cos((t - s8) * 14) : 0; placeShade(shade, { x: lerp(lerp(X + .1, jx - .9, sl) + .12 * ease(t, RUNJ, COOL + .3, sm), X + .25, snap), z: front.wallZ + .03, rise: 1, scale: 1.15, turn: t > COOL ? 0 : Math.PI / 2, op: 1 }); shade.holder.position.y = -.02;
  const zo = ease(t, s5 + .5, s6 - .2, sm); const [cx, cy] = hh(t, .015);
  const cx0 = jx - .78;
  const aw = ease(t, AWK0, AWK0 + 3.5, sm);
  cam(lerp(lerp(cx0, jx - .8, zo), jx - .55, aw) + cx, lerp(lerp(1.15, 1.1, zo), 1.2, aw) + cy, lerp(lerp(2.5, 5.0, zo), 3.9, aw), lerp(lerp(cx0, jx - .8, zo), jx - .75, aw), lerp(lerp(1.05, .85, zo), 1.35, aw), -1.28, 36);
  FX = { fy: lerp(.4, .5, zo), fw: .32, blur: 6, bloom: .2, warm: .06 };
  return () => { if (t > s5 - .3 && t < s6) { const p = wpos(shade.head); const [x, y] = toScreen(p.x, p.y, p.z); heartsFloat(t, x, y, .6, 200, 8); }
    band(shade, hero, t);
    drawLines(T, { s11: { y: 380, size: 120 }, s9: { y: 380, size: 100 }, s6: { y: 1480, size: 90 }, s10: { y: 380, size: 130 } });
    if (t > COOL) { const p = wpos(shade.head); const [x, y] = toScreen(p.x, p.y, p.z); sweat(x + 70, y - 50 + ((t - COOL) % .8) * 40, 1); if (true) { ctx.save(); ctx.font = '700 52px Cav'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#140a1e'; ctx.lineWidth = 8; ctx.translate(x - 120, y - 140 - Math.sin(t * 6) * 8); ctx.rotate(-.1); ctx.strokeText('*whistles*', 0, 0); ctx.fillText('*whistles*', 0, 0); ctx.restore(); } }
    if (t > COOL - .1) { ctx.save(); ctx.globalAlpha = ease(t, AWK0 + .2, AWK0 + .5) * .9; ctx.font = '700 46px Cav'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#140a1e'; ctx.lineWidth = 8; ctx.strokeText('*cricket noises*', 540, 1600); ctx.fillText('*cricket noises*', 540, 1600); ctx.restore(); } };
};
// 2. Утро, кухня: Sam троллит тень за вчерашний побег — тень ломается и стесняется (смена ракурсов на каждую реплику)
S.S2 = (t, T) => { useSet('kitchen'); hideAll();
  const b17 = lt('b17'), b9 = lt('b19'), b12 = lt('b12'), b11 = lt('b12') + DURS.b12 + .1; const KZ = -1.68;
  kitchen.steam.forEach((m, i) => { const ph = (t * .45 + i / kitchen.steam.length) % 1; m.position.set(1.27 + Math.sin(ph * 6 + i) * .06 + ph * .12, 1.24 + ph * .9, -1.35); m.scale.setScalar(.6 + ph * 2.2); m.material.opacity = .5 * (1 - ph); });
  kitchen.steamSh.forEach(m => m.visible = false); poseCat(kitchen.cat, t, 0);
  put(hero, -.75, .1, .45, keys(t, [[0, { ...POSE.stand, aR: [1.3, -.3, 2.3] }], [b17 + .2, { ...POSE.stand, aR: [1.3, -.3, 2.3], aL: [.9, .3, .3], headZ: .1 }], [b12, { ...POSE.stand, aR: [.6, -1.1, .2], aL: [.5, .3, 2.0], lean: .1, headZ: .1, headY: .3 }], [b12 + 1.4, { ...POSE.stand, aL: [.9, .3, 2.0], aR: [.9, -.3, 2.0], lean: -.15 }]]), t,
    { expr: 'happy', smile: 1, lookX: .7, lookY: .3, mouth: Math.max(talkG(T, 'b12', 'b17'), t > b12 + 1.4 && t < b11 ? .5 + .4 * Math.sin(t * 18) : 0) });
  // тень мечтает: обнимает себя, покачивается, сердечки → смущается и отворачивается
  const dream = { ...POSE.stand, aL: [.9, .5, 2.3], aR: [.9, -.5, 2.3], headZ: .25 * Math.sin(t * 2), hipsZ: .1 * Math.sin(t * 2), headX: -.15 };
  const shy = { ...POSE.stand, aL: [-.5, .2, 1.4], aR: [-.5, -.2, 1.4], headX: .35, headZ: .15, lL: [.15 + Math.max(0, Math.sin(t * 5)) * .25, .4], lean: .1, headY: -.6 };
  const cross = { ...POSE.stand, aL: [.9, .5, 2.3], aR: [.9, -.5, 2.3], headX: -.2, headY: .3, lean: -.05 };
  applyPose(shade, t < b17 + .6 ? dream : t < b12 + .3 ? cross : shy, t, { mood: t < b17 + .6 ? 'happy' : t < b12 + .3 ? 'angry' : 'sad', look: -1 }, 3);
  placeShade(shade, { x: -.05, z: KZ, rise: 1, scale: 1.1, turn: t > b11 ? -.5 : 0, op: 1 }); shade.holder.position.y = .02;
  const [jx, jy] = hh(t, .015);
  if (t < b9) cam(lerp(.4, .2, ease(t, 0, b9)) + jx, 1.4 + jy, lerp(3.6, 3.0, ease(t, 0, b9)), -.2, 1.15, -1.0, 36);
  else if (t < b12) cam(.25 + jx, 1.3 + jy, 1.8, -.05, 1.25, KZ, 30);
  else if (t < b11) cam(-1.25 + jx, 1.1 + jy, 2.4, -.75, .95, .1, 32);
  else cam(.25 + jx, 1.3 + jy, lerp(1.9, 1.6, ease(t, b11, b11 + 2)), -.05, 1.25, KZ, 30);
  FX = { fy: .45, fw: .3, blur: 6, warm: .1, bloom: .25 };
  return () => { const p = wpos(shade.head); const [x, y] = toScreen(p.x, p.y, p.z);
    if (t < b17 + .6) heartsFloat(t, x, y - 30, .6, 240, 8);
    if (t > b11) { ctx.save(); ctx.globalAlpha = .85; ctx.fillStyle = '#ff6a9a'; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.ellipse(x + sd * 40, y + 22, 22, 9, 0, 0, 7); ctx.fill(); }); ctx.restore(); sweat(x + 90, y - 60, 1); }
    drawLines(T, { b17: { y: 1480, n: 19, accent: ['speedy.'] }, b19: { y: 420, size: 100 }, b12: { y: 1480, n: 19, accent: ['crush'] }, b11: { y: 420, n: 20 } }); };
};
function paintNote(c, stampK) { const x = 400, y = 320, w = 360, h = 250; c.save(); c.translate(x, y); c.rotate(-.06); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-w / 2 + 10, -h / 2 + 12, w, h); c.fillStyle = '#fbf3e2'; c.fillRect(-w / 2, -h / 2, w, h);
  c.fillStyle = 'rgba(255,236,170,.85)'; c.fillRect(-35, -h / 2 - 16, 70, 30); c.textAlign = 'center'; c.fillStyle = '#e8333f'; c.font = '700 54px Cav'; c.fillText('Term #5:', 0, -60); c.fillStyle = '#0b0a12'; c.font = '700 44px Cav'; c.fillText('introduce me ♥', 0, -8);
  if (stampK > 0) { c.save(); c.translate(0, 64); c.rotate(-.08); c.globalAlpha = stampK; c.font = '900 34px Unb'; const tw = c.measureText('DUE TODAY').width; const bw = Math.min(w - 40, tw + 36); const sc = Math.min(1, (bw - 30) / tw);
    c.strokeStyle = '#e8333f'; c.lineWidth = 6; c.strokeRect(-bw / 2, -30, bw, 60); c.fillStyle = '#e8333f'; c.textBaseline = 'middle'; c.save(); c.scale(sc, 1); c.fillText('DUE TODAY', 0, 2); c.restore(); c.restore(); }
  c.restore(); }
// 2b. Ответка: Term #5 — Sam негодует, тень посылает
S.S2B = (t, T) => { useSet('hall'); hideAll();
  const sk = ease(t, lt('b13') + .9, lt('b13') + 1.1); const nk = t > lt('b13') + .2; hall.paint(c => { if (nk) paintNote(c, sk > 0 ? 1 : 0); }); // карточка на холсте стены
  put(hero, -.55, .55, .35, keys(t, [[0, { ...POSE.stand, headX: -.15 }], [lt('b18'), { ...POSE.stand, headX: -.25 }], [lt('b18') + .25, { ...POSE.shrug, aL: [.4, 1.2, 1.2], aR: [.4, -1.2, 1.2], lean: .1 }], [lt('b18') + 1.4, { ...POSE.shrug }], [lt('b5'), { ...POSE.reach, aR: [1.2, -.4, .3] }], [lt('b6') + .4, { ...POSE.stand, headX: .2 }], [lt('b7') + .3, POSE.facepalm]]), t, { expr: t < lt('b15') ? 'angry' : t > lt('b7') ? 'sad' : 'calm', lookY: .8, lookX: .4, mouth: talkG(T, 'b18') });
  // тень на стене: стучит пальцем по записке
  const tap = Math.max(0, Math.sin(t * 9)) * (t > .6 && t < 2.6 ? 1 : 0);
  applyPose(shade, t > lt('b15') ? keys(t, [[lt('b15'), POSE.stand], [lt('b15') + .3, { ...POSE.stand, aL: [1.2, .6, 2.0], aR: [1.2, -.6, 2.0], headX: .3, lean: .1 }]]) : keys(t, [[0, POSE.stand], [.5, { ...POSE.stand, aR: [0, -2.2, .7 + tap * .4] }], [2.6, { ...POSE.stand, aR: [0, -2.2, .7] }], [lt('b18'), { ...POSE.stand, aL: [.6, .9, 1.9], aR: [.6, -.9, 1.9], lean: .1 }]]), t, { mood: t > lt('b15') ? 'sad' : t > lt('b13') ? 'sly' : 'calm', look: -1, finger: t < 2.8 }, 3);
  placeShade(shade, { x: .45, z: -1.47, rise: 1, scale: 1.1, turn: 0, op: 1 }); shade.holder.position.y = 0;
  const [jx, jy] = hh(t, .02); const b3 = lt('b18'), b4 = lt('b15'), b14 = lt('b15'), b15 = lt('b15');
  if (t < b3) cam(lerp(.2, 0, ease(t, 0, 2)) + jx, 1.5 + jy, lerp(5.0, 4.6, ease(t, 0, 2)), 0, 1.35, -1.4, 34);
  else if (t < b4) cam(-1.0 + jx, 1.15 + jy, 2.6, -.55, 1.0, .5, 32);
  else if (t < b14) cam(.55 + jx, 1.6 + jy, 1.7, .45, 1.45, -1.47, 32);
  else if (t < b15) cam(-1.0 + jx, 1.15 + jy, 2.5, -.55, 1.0, .5, 30);
  else cam(lerp(.6, .5, ease(t, b15, b15 + 2)) + jx, 1.5 + jy, lerp(2.0, 1.7, ease(t, b15, b15 + 2)), .45, 1.4, -1.47, 30);
  FX = { fy: .4, fw: .3, blur: 6, warm: .08, bloom: .15 };
  return () => { if (t > lt('b13') + .9 && t < lt('b13') + 1.4) { const [bx, by] = toScreen(.1, 1.75, -1.47); burst(t - lt('b13') - .9, bx, by, '#e8333f', 12, 260); } if (t > lt('b13') + .2 && t < lt('b13') + .7) { const [nx, ny] = toScreen(-.1, 2.6, -1.47); burst(t - lt('b13') - .2, nx, ny, '#fff6c8', 12, 300); }
    drawLines(T, { b13: { y: 660, n: 24, size: 76 }, b18: { y: 1480, n: 18, accent: ['another'] }, b15: { y: 360, n: 17, size: 80 } }); };
};
// 3. Тень примеряет цилиндр и бабочку; «Black is slimming»
S.S3 = (t, T) => { useSet('hall'); hideAll(); hall.paint(c => paintNote(c, 1));
  const c1 = lt('c1'), c2 = lt('c2'), c3 = lt('c5');
  hat.visible = t > c1 + .1 && t < c2 + .6 || t > c3 - .4; tie.visible = t > c2 + .9;
  const hk = spring(t, c1 + .1, 2.5, 6); hat.scale.setScalar(hat.visible ? clamp(hk, 0, 1.2) : 0);
  const pose = t < c2 ? keys(t, [[c1, POSE.stand], [c1 + .4, { ...POSE.stand, aR: [0, -2.8, 1.6], headZ: .2 }], [c1 + 1.2, { ...POSE.stand, aL: [.2, .6, 1.8], aR: [0, -2.6, 1.5], hipsZ: .15, headZ: -.15 }]])
    : t < c3 ? keys(t, [[c2, { ...POSE.stand, aL: [.2, .6, 1.8], aR: [0, -2.6, 1.5] }], [c2 + .9, { ...POSE.stand, aL: [.9, .4, 2.3], aR: [.9, -.4, 2.3], headX: -.2 }], [c3 - .2, { ...POSE.stand, aL: [.3, .3, 2.0], aR: [.9, -.4, 2.3] }]])
    : keys(t, [[c3, { ...POSE.stand, aL: [.3, .3, 2.0], aR: [.9, -.4, 2.3] }], [c3 + .35, { ...POSE.stand, aL: [.2, .7, 2.2], aR: [0, -2.7, .2], hipsZ: -.2, headZ: .2, lean: -.1 }]]);
  applyPose(shade, pose, t, { mood: t > c3 ? 'sly' : t > c2 + .9 ? 'happy' : 'calm', look: t < c2 ? 1 : 0 }, 3);
  placeShade(shade, { x: .2, z: -1.47, rise: 1, scale: 1.2, turn: t > c2 && t < c3 ? .4 : 0, op: 1 }); shade.holder.position.y = -.05;
  put(hero, -.45, .3, .45, keys(t, [[0, POSE.stand], [c2 + .2, { ...POSE.shrug }], [c3 - .3, POSE.stand], [c3 + .5, POSE.facepalm]]), t, { expr: t > c3 ? 'sad' : 'calm', lookY: .9, lookX: .6, mouth: talkG(T, 'c2'), smile: .1 });
  const [jx, jy] = hh(t, .02); cam(lerp(.6, .3, ease(t, 0, 6)) + jx, 1.55 + jy, lerp(4.5, 4.2, ease(t, 0, 6)), .1, 1.4, -1.4, 34);
  FX = { fy: .4, fw: .3, blur: 6, warm: .08, bloom: .15 };
  return () => { if (hat.visible && t < c1 + .6) { const [bx, by] = toScreen(.2, 2.1, -1.47); burst(t - c1 - .1, bx, by, '#fff6c8', 12, 300); }
    if (t > c2 + .9 && t < c2 + 1.4) { const [bx, by] = toScreen(.2, 1.4, -1.47); burst(t - c2 - .9, bx, by, '#fff6c8', 10, 260); }
    drawLines(T, { c1: { y: 380 }, c2: { y: 1440, n: 19 }, c5: { y: 380, size: 86 } }); };
};
function thought(x, y, k, t) { ctx.save(); ctx.globalAlpha = k; ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = '#140a1e'; ctx.lineWidth = 6;
  [[-150, 150, 14], [-115, 105, 22]].forEach(([cx, cy, r]) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.stroke(); });
  ctx.beginPath(); [[-60, 0, 70], [0, -40, 80], [70, -10, 75], [60, 50, 60], [-20, 60, 70]].forEach(([cx, cy, r]) => { ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, 7); }); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fffaf0'; [[-60, 0, 66], [0, -40, 76], [70, -10, 71], [60, 50, 56], [-20, 60, 66]].forEach(([cx, cy, r]) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); });
  // тень Mia: голова, хвостик, юбка; рядом — тень в цилиндре, сердце
  ctx.fillStyle = '#07060c'; ctx.beginPath(); ctx.arc(45, -15, 20, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(66, -8, 7, 18, -.5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(30, 8); ctx.lineTo(60, 8); ctx.lineTo(72, 60); ctx.lineTo(18, 60); ctx.fill();
  ctx.beginPath(); ctx.arc(-35, -10, 20, 0, 7); ctx.fill(); ctx.fillRect(-52, 10, 34, 50); ctx.fillRect(-55, -42, 40, 6); ctx.fillRect(-47, -70, 24, 30);
  heart(5, -60 - Math.sin(t * 8) * 6, 16, '#ff4a8a'); ctx.restore(); }
// резинка-«жвачка»: тень приклеена к пяткам хозяина; чем дальше тянется, тем тоньше и дрожит (правило №2)
function band(sh, owner, t, k = 1) { return; const a = wpos(sh.lL.ft).add(wpos(sh.lR.ft)).multiplyScalar(.5), b = wpos(owner.lL.ft).add(wpos(owner.lR.ft)).multiplyScalar(.5);
  const [ax, ay] = toScreen(a.x, a.y, a.z), [bx, by] = toScreen(b.x, b.y + .02, b.z); const d = Math.hypot(ax - bx, ay - by); if (d < 30) return;
  const w = clamp(26 - d / 22, 4, 22), wob = Math.sin(t * 40) * clamp(d / 400, 0, 1) * 6;
  ctx.save(); ctx.globalAlpha = .92 * k; ctx.strokeStyle = '#07060c'; ctx.lineCap = 'round'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + bx) / 2 + wob, Math.max(ay, by) + 40 - d * .04, bx, by); ctx.stroke();
  ctx.lineWidth = w * .3; ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.stroke(); ctx.restore(); }
// CAT. Гэг на выходе: тень надевает цилиндр — Пиксель прыгает на стену, сбивает его и сидит с цилиндром на своей тени
const pix2 = makeCat(); pix2.g.traverse(o => { if (o.isMesh) o.castShadow = true; }); pix2.g.scale.setScalar(1.2); hall.g.add(pix2.g);
const catHat = new THREE.Group(); catHat.add(mesh(G.cyl(.3, .3, .03, 24), ink, false, false)); { const tp = mesh(G.cyl(.17, .18, .34, 24), ink, false, false); tp.position.y = .18; catHat.add(tp); } catHat.scale.setScalar(.42); scene.add(catHat); catHat.visible = false;
const LAMP_H = new THREE.Vector3(-.3, 3.2, .8);
const onWall = (P, zw = -1.46) => { const k = (zw - LAMP_H.z) / (P.z - LAMP_H.z); return LAMP_H.clone().add(P.clone().sub(LAMP_H).multiplyScalar(k)); };
S.CAT = (t, T) => { useSet('hall'); hideAll(); hall.paint(c => paintNote(c, 1)); pix2.g.visible = true;
  const POP = .15, EYE = .7, JUMP = 1.45, HIT = 1.75, LAND = 2.15, c2 = lt('ct2');
  hat.visible = t < HIT; hat.scale.setScalar(clamp(spring(t, POP, 2.5, 6), 0, 1.2));
  // кот: смотрит вверх → виляет попой → прыжок к стене → приземляется → гордо сидит
  const jk = clamp((t - JUMP) / (LAND - JUMP)); const cx = lerp(1.0, .7, jk), cy = t > JUMP && t < LAND ? Math.sin(jk * Math.PI) * 1.05 : 0, cz = lerp(-.7, -1.15, Math.sin(jk * Math.PI));
  pix2.g.position.set(cx, cy, cz); pix2.g.rotation.set(0, Math.PI / 2 + .3, t > JUMP && t < LAND ? -jk * .9 + .5 : 0);
  poseCat(pix2, t, t > EYE && t < JUMP ? .25 + Math.sin(t * 30) * .1 : t > c2 ? .15 : 0); pix2.head.rotation.z = t > EYE && t < LAND ? .6 : t > LAND ? .2 : 0;
  // тень: позирует в цилиндре → «ай!» → орёт на кота
  const pose = t < HIT ? keys(t, [[POP, POSE.stand], [POP + .35, { ...POSE.stand, aR: [0, -2.8, 1.6], headZ: .2, hipsZ: .15 }], [EYE + .3, { ...POSE.stand, aL: [.3, .3, 2.0], aR: [.9, -.4, 2.3], hipsZ: -.15 }]])
    : keys(t, [[HIT, { ...POSE.scared, lean: -.2 }], [c2 - .1, { ...POSE.scared }], [c2 + .2, { ...POSE.stand, aL: [.6, .9, 1.9], aR: [1.3, -.2, .1], lean: .2 }]]);
  applyPose(shade, pose, t, { mood: t > HIT ? 'angry' : 'sly', look: t > EYE && t < HIT ? 1 : 0, finger: t > c2 }, 3);
  placeShade(shade, { x: .2, z: -1.47, rise: 1, scale: 1.2, turn: t > c2 ? .5 : 0, op: 1 }); shade.holder.position.y = -.05;
  // цилиндр тени слетает по стене и садится на тень кота
  scene.updateMatrixWorld(true); const hp0 = wpos(shade.head).add(new THREE.Vector3(0, .32, 0)); const ch = onWall(wpos(pix2.head)).add(new THREE.Vector3(0, .2, 0));
  if (t > HIT) { catHat.visible = true; const head = wpos(pix2.head).add(new THREE.Vector3(0, .12, 0)); const fall = ease(t, HIT, LAND + .15, k => k * k);
    catHat.position.set(lerp(hp0.x, head.x, fall), lerp(hp0.y, head.y, fall) + Math.sin(fall * Math.PI) * .25, lerp(-1.4, head.z, fall)); catHat.rotation.set(0, 0, (1 - fall) * 6 - .25); catHat.scale.setScalar(lerp(1.0, .42, fall)); }
  put(hero, -.55, .55, .35, t < c2 ? { ...POSE.stand, headX: -.1 } : { ...POSE.stand, aL: [.9, .3, 2.0], aR: [.9, -.3, 2.0], lean: -.1 }, t, { expr: 'happy', smile: 1, lookY: .8, lookX: .6, mouth: t > LAND ? .5 + .4 * Math.sin(t * 18) : 0 });
  const [jx, jy] = hh(t, .02); cam(lerp(.4, .5, ease(t, 0, 4)) + jx, 1.35 + jy, lerp(4.4, 4.0, ease(t, 0, 4)), .35, 1.15, -1.4, 34);
  FX = { fy: .45, fw: .32, blur: 6, warm: .08, bloom: .15 };
  return () => { if (t > HIT && t < HIT + .5) { const [x, y] = toScreen(hp0.x, hp0.y, -1.46); burst(t - HIT, x, y, '#07060c', 12, 300); }
    if (t > LAND) { const p = wpos(pix2.head); const [x, y] = toScreen(p.x, p.y, p.z); ctx.save(); ctx.globalAlpha = ease(t, LAND, LAND + .2); ctx.font = '800 40px Unb'; ctx.fillStyle = '#ffd36a'; ctx.strokeStyle = '#140a1e'; ctx.lineWidth = 9; ctx.textAlign = 'center'; ctx.strokeText('MINE.', x, y - 80); ctx.fillText('MINE.', x, y - 80); ctx.restore(); }
    { const bk = ease(t, POP + .2, POP + .45) * (1 - ease(t, HIT - .1, HIT)); if (bk > 0) { const p = wpos(shade.head); const [x, y] = toScreen(p.x, p.y, p.z); thought(x + 190, y - 210, bk, t); } }
    drawLines(T, { ct2: { y: 1640, size: 96, n: 16 } }); };
};
// 4. Окно-правило №2 (рассказчик)
function rule2(t, a, out) {
  if (t < a) return; const o = 1 - ease(t, out, out + .25); if (o <= 0) return; ctx.save(); ctx.globalAlpha = o;
  const k = spring(t, a, 1.6, 6.5), sc = lerp(.4, 1, clamp(k, 0, 1.15)); ctx.translate(540, 880 + ease(t, out, out + .25) * 700); ctx.rotate(lerp(-.25, .025, clamp(k))); ctx.scale(sc, sc);
  const Wd = 900, Hh = 960; ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(-Wd / 2 + 18, -Hh / 2 + 22, Wd, Hh);
  ctx.fillStyle = '#f6efe0'; ctx.fillRect(-Wd / 2, -Hh / 2, Wd, Hh); ctx.fillStyle = '#1a1424'; ctx.fillRect(-Wd / 2, -Hh / 2, Wd, 150);
  ctx.textAlign = 'center'; ctx.fillStyle = '#f6efe0'; ctx.font = '800 60px Unb'; ctx.fillText('LAW OF SHADOWS', 0, -Hh / 2 + 95);
  ctx.fillStyle = '#ffcf4a'; ctx.font = '600 26px Unb'; ctx.fillText('RULE #2', 0, -Hh / 2 + 132);
  const b = a + .3; ctx.fillStyle = '#0b0a12'; ctx.font = '700 54px Unb'; ctx.globalAlpha = o * ease(t, b, b + .25); ctx.fillText('A shadow is glued', 0, -200); ctx.fillText('to its owner.', 0, -136); ctx.globalAlpha = o;
  const k2 = ease(t, b + .5, b + .75, back); ctx.save(); ctx.scale(k2, k2); ctx.fillStyle = '#e8333f'; ctx.font = '900 66px Unb'; ctx.fillText('STRETCHES', 0, -52); ctx.fillText('1 STEP. MAX.', 0, 22); ctx.restore();
  // две схемы: далеко — тени тянутся и не достают ✗; близко — тени целуются ♥
  const fig = (x, y, col, eyes, sc = 1, arm = 0) => { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(0, -60, 22, 0, 7); ctx.fill(); ctx.fillRect(-20, -36, 40, 58); ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-10, 22); ctx.lineTo(-12, 64); ctx.moveTo(10, 22); ctx.lineTo(12, 64); ctx.stroke(); if (arm) { ctx.beginPath(); ctx.moveTo(arm > 0 ? 18 : -18, -26); ctx.lineTo(arm * 70, -30); ctx.stroke(); }
    if (eyes) { ctx.fillStyle = '#fff'; [-8, 8].forEach(ex => { ctx.beginPath(); ctx.ellipse(ex, -62, 6, 2.5, 0, 0, 7); ctx.fill(); }); } ctx.restore(); };
  const p1 = ease(t, b + 1.0, b + 1.3), p2 = ease(t, b + 1.6, b + 1.9);
  ctx.globalAlpha = o * p1; ctx.fillStyle = 'rgba(0,0,0,.06)'; ctx.fillRect(-410, 60, 390, 320);
  fig(-370, 330, '#8e96a8', false, .8); fig(-70, 330, '#c86a8a', false, .8); const st = Math.sin(t * 9) * 4;
  fig(-320, 260, '#0b0a12', true, .9, 1.1 + st * .01); fig(-120, 260, '#0b0a12', true, .9, -1.1 - st * .01);
  ctx.strokeStyle = '#0b0a12'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-320, 316); ctx.quadraticCurveTo(-345, 350, -370, 384); ctx.moveTo(-120, 316); ctx.quadraticCurveTo(-95, 350, -70, 384); ctx.stroke();
  ctx.strokeStyle = '#e8333f'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-245, 120); ctx.lineTo(-185, 180); ctx.moveTo(-185, 120); ctx.lineTo(-245, 180); ctx.stroke();
  ctx.globalAlpha = o * p2; ctx.fillStyle = 'rgba(0,0,0,.06)'; ctx.fillRect(20, 60, 390, 320);
  fig(130, 330, '#8e96a8', false, .8); fig(300, 330, '#c86a8a', false, .8); fig(190, 260, '#0b0a12', true, .9, 0); fig(240, 260, '#0b0a12', true, .9, 0);
  ctx.globalAlpha = o * ease(t, b + 2.0, b + 2.3); ctx.fillStyle = '#6a5a7a'; ctx.font = '600 28px Unb'; ctx.fillText('*unless it quits (see rule #1)', 0, 425); ctx.globalAlpha = o * p2;
  ctx.fillStyle = '#ff4a8a'; const hs = 22 + Math.sin(t * 8) * 4; ctx.beginPath(); ctx.moveTo(215, 140 + hs * .7); ctx.bezierCurveTo(215 - hs * 1.4, 140 - hs * .4, 215 - hs * .8, 140 - hs * 1.4, 215, 140 - hs * .6); ctx.bezierCurveTo(215 + hs * .8, 140 - hs * 1.4, 215 + hs * 1.4, 140 - hs * .4, 215, 140 + hs * .7); ctx.fill();
  ctx.globalAlpha = o;
  ctx.restore();
}
S.S4 = (t, T) => { useSet('cafe'); hideAll(); const d2 = lt('d4');
  cam(.2, 1.0, 3.6, .2, .9, -1.2, 34); FX = { fy: .5, fw: 0, blur: 14, warm: .1 };
  return () => { ctx.fillStyle = 'rgba(12,8,20,.55)'; ctx.fillRect(0, 0, 1080, 1920); rule2(t, .1, 99);
    if (t > d2) stamp(t, d2, 'GET CLOSE.', { x: 560, y: 1440, size: 76, rot: -.06 }); };
};
// 5. Кафе: Mia у окна с книгой; на стене её тень с хвостиком. Тень Sam влюбилась
const WZc = cafe.wallZ + .07;
function seatMia(t, pose, face, opt = {}) { put(mia, cafe.TX + .52, cafe.TZ, -Math.PI / 2, pose, t, face, SY, 8); mia.tail.rotation.x = Math.sin(t * 2.2) * .12 + (opt.tail || 0); }
function seatSam(t, pose, face) { put(hero, cafe.TX - .52, cafe.TZ, Math.PI / 2, pose, t, face, SY, 1); }
// тень сидящего: тот же риг на стене, правее и выше хозяина (свет из окна слева)
function wallShade(Sh, ownerX, pose, t, face, seed, { dx = .3, y = .42, turn = 0, sc = 1.0, op = 1 } = {}) { applyPose(Sh, pose, t, face, seed); placeShade(Sh, { x: ownerX + dx, z: WZc + (Sh === shade ? .004 : 0), rise: 1, scale: sc, turn, op }); Sh.holder.position.y = y; }
const READ = sit({ aL: [.9, .3, 1.6], aR: [.9, -.3, 1.6], headX: .3 });
S.S5 = (t, T) => { useSet('cafe'); hideAll(); cafe.cupM.visible = false; cake.visible = false;
  seatMia(t, { ...READ, headY: t > 4.8 ? -.3 : 0 }, { expr: 'calm', smile: .5, lookY: -.8 });
  wallShade(miaSh, cafe.TX + .52, READ, t, { mood: 'calm', look: 0 }, 7, { turn: -Math.PI / 2 }); miaSh.tail.rotation.x = Math.sin(t * 2.2) * .12;
  // Sam у входа (справа на переднем плане, спиной) и его тень входит в кадр по стене
  put(hero, 1.35, 1.1, Math.PI + .4, keys(t, [[0, { ...POSE.stand, aR: [.2, -.1, 1.5] }], [lt('e2'), { ...POSE.stand, aR: [.2, -.1, 1.5], headY: -.3 }]]), t, { expr: 'calm', mouth: talkG(T, 'e2') }); flower.visible = true;
  const sx = 1.7; const e4 = lt('e4'); const melt = ease(t, .6, 1.1);
  const reach = ease(t, lt('e3') + .3, e4 + .1, sm) * (1 - ease(t, e4 + .5, e4 + .75)); const snap = t > e4 + .5 ? spring(t, e4 + .5, 3, 6) : 0;
  applyPose(shade, reach > 0 ? { ...POSE.stand, aR: [1.55, -.05, .05], lean: .3 * reach, lL: [.3, .1], lR: [-.3, .1] } : keys(t, [[0, POSE.stand], [.7, { ...POSE.stand, aL: [.9, .3, 2.2], aR: [.9, -.3, 2.2], lean: -.1, headZ: .2 }], [e4 + .6, { ...POSE.stand, aL: [.6, .9, 1.9], aR: [.6, -.9, 1.9] }]]), t, { mood: t > e4 ? 'angry' : 'happy', look: -1 }, 3);
  shade.aR.sh.scale.y = 1; placeShade(shade, { x: sx + snap * .03, z: WZc + .004, rise: 1, scale: 1.15, turn: reach > 0 ? -Math.PI / 2 : -.4, op: 1 }); shade.holder.position.y = .02;
  const [jx, jy] = hh(t, .015);
  cam(lerp(1.6, 1.1, ease(t, 0, 6)) + jx, 1.35 + jy, lerp(4.8, 4.3, ease(t, 0, 6)), lerp(.7, .55, ease(t, 0, 6)), .95, -1.0, 36);
  FX = { fy: .45, fw: .3, blur: 6, warm: .1, bloom: .25 };
  return () => { heartEyes(shade, melt * (t < lt('e4') ? 1 : 0), t); if (t > .8 && t < lt('e3')) { const p = wpos(shade.head); const [x, y] = toScreen(p.x, p.y, p.z); heartsFloat(t - 1.2, x, y - 40, .6, 260, 8); }
    motes(t, { x: 400, y: 700, w: 700, h: 900, n: 30, a: .5 });
    drawLines(T, { e1: { y: 380, n: 18 }, e5: { y: 380, size: 110 } }); };
};
// 6. Sam подходит и садится; тени на стене робко косятся
S.S6 = (t, T) => { useSet('cafe'); hideAll(); cafe.cupM.visible = false; cake.visible = false; const f1 = lt('f1'), f2 = lt('f2'), SITT = f2 + .9;
  const lookUp = ease(t, f1 + .6, f1 + 1.0);
  seatMia(t, { ...READ, headX: lerp(.3, -.05, lookUp), headY: lerp(0, .25, lookUp), aL: [lerp(.9, .6, lookUp), .3, 1.6] }, { expr: t > f2 ? 'happy' : 'surprised', smile: t > f2 ? 1 : .3, lookX: -lookUp * .8, mouth: talkG(T, 'f2') });
  wallShade(miaSh, cafe.TX + .52, t > f2 + .1 && t < f2 + 1.2 ? { ...READ, aR: [.3, -2.6, 2.2], headZ: -.25, headY: .25 } : { ...READ, headY: lerp(0, .25, lookUp) }, t, { mood: t > f2 ? 'happy' : 'calm', look: 0 }, 7, { turn: -Math.PI / 2 });
  if (t > f2 + .1 && t < f2 + 1.2) miaSh.tail.rotation.x = -.8 * Math.sin(ease(t, f2 + .1, f2 + 1.2) * Math.PI);
  // Sam: идёт к столу → стоит, мнётся → садится
  const sx = lerp(1.25, -.52, ease(t, 0, f1 - .1, sm)), sz = lerp(.9, cafe.TZ + .05, ease(t, 0, f1 - .1, sm));
  let pose, yaw, y = 0; const sk = ease(t, SITT, SITT + .5, sm);
  if (t < f1 - .1) { pose = walk(t * 1.1, 0, { aR: [.3, -.1, 1.5] }); yaw = Math.atan2(-1.77, -.85); }
  else { pose = blendPose({ ...POSE.stand, aL: [.2, .1, .5], aR: [.4, -.1, 1.7], headZ: -.1 }, sit({ aR: [.6, -.1, 1.6] }), sk); yaw = lerp(Math.PI * .65, Math.PI / 2, ease(t, f1 - .1, f1 + .3)); y = SY * sk; }
  put(hero, t < f1 - .1 ? sx : lerp(-.52, -.52, 1), t < f1 - .1 ? sz : lerp(cafe.TZ + .05, cafe.TZ, sk), yaw, pose, t, { expr: 'scared', smile: .2, mouth: talkG(T, 'f1'), lookX: .5 }, y); flower.visible = true;
  const shp = t < f1 - .1 ? pose : pose; const hx = hero.root.position.x;
  const pump = t > f2 + .2 ? Math.max(0, Math.sin((t - f2 - .2) * 9)) * (1 - ease(t, f2 + 1.0, f2 + 1.3)) : 0;
  wallShade(shade, hx, t > f2 + .2 && t < f2 + 1.3 ? { ...shp, aR: [.2, -2.4 - pump * .4, 1.4 - pump] } : shp, t, { mood: t > f2 ? 'happy' : 'calm', look: t > SITT + .3 ? (Math.sin(t * 2) > 0 ? 1 : 0) : 1 }, 3, { turn: t < f1 - .1 ? -Math.PI / 2 : Math.PI / 2, y: .42 + y });
  if (t > SITT + .3) { miaSh.eyes.forEach(e => e.position.x += Math.sin(t * 2 + 1) > 0 ? -.03 : 0); }
  const [jx, jy] = hh(t, .015); cam(lerp(.6, .1, ease(t, 0, 5.6)) + jx, 1.35 + jy, lerp(4.6, 4.2, ease(t, 0, 5.6)), .15, .95, -1.0, 36);
  FX = { fy: .45, fw: .3, blur: 6, warm: .1, bloom: .25 };
  return () => { if (t > SITT + .3) { const p = wpos(shade.head), q = wpos(miaSh.head); const [x1, y1] = toScreen(p.x, p.y, p.z), [x2, y2] = toScreen(q.x, q.y, q.z); ctx.save(); ctx.globalAlpha = .7; heart((x1 + x2) / 2, Math.min(y1, y2) - 90 - Math.sin(t * 3) * 10, 22); ctx.restore(); }
    drawLines(T, { f1: { y: 1480 }, f2: { y: 1480 } }); };
};
// 7. «Lean in. Closer…» — локоть сбивает чашку
S.S7 = (t, T) => { useSet('cafe'); hideAll(); const g1 = lt('g7'), g2 = lt('g8'), KNOCK = lt('g3') - .45, AWKC = g2 + DURS.g8 + .2, TOUCH = KNOCK - .4, REACH0 = TOUCH - .7; const tk = ease(t, REACH0, TOUCH, sm) * (1 - ease(t, KNOCK - .12, KNOCK + .2, sm));
  const lean = ease(t, g1 + .4, g1 + 1.2, sm) * .2 + ease(t, g2 + .3, g2 + 1.0, sm) * .22 - ease(t, KNOCK + .2, KNOCK + .6) * .42;
  const samP = sit({ lean: lean + tk * .1, aR: [lerp(.7, 1.35, tk), lerp(-.1, .35, tk), lerp(1.3, .15, tk)], aL: [.75, .1, 1.3] });
  seatSam(t, t > KNOCK + .2 ? keys(t, [[KNOCK + .2, samP], [KNOCK + .5, sit({ aL: [1.2, .3, 1.8], aR: [1.2, -.3, 1.8], lean: -.1 })]]) : samP, { expr: t > KNOCK ? 'scared' : lean > .3 ? 'determined' : 'calm', smile: .3, mouth: talkG(T, 'g3'), lookX: .8, wide: t > KNOCK });
  const laugh = ease(t, KNOCK + .5, KNOCK + .8);
  const odd = ease(t, g2 + .5, AWKC, sm) * (1 - ease(t, KNOCK, KNOCK + .3));
  seatMia(t, sit({ lean: laugh * .1 + Math.sin(t * 14) * .03 * laugh - odd * .12 + tk * .1, aL: tk > 0 ? [lerp(.8, 1.35, tk), lerp(.3, -.35, tk), lerp(1.8, .15, tk)] : [.8 + laugh * .5, .3, 1.8], aR: [.7, -.1, 1.3], headX: -laugh * .15 - odd * .05, headZ: odd * .15 }), { expr: laugh > 0 ? 'happy' : odd > .3 ? 'surprised' : 'calm', smile: laugh > 0 ? 1 : .3 - odd * .3, mouth: laugh * (.5 + .4 * Math.sin(t * 18)), lookX: -.8, lid: odd * .35 });
  // тень Sam тайком тянет руку по стене к тени чашки и толкает её — «Oops.»; тень Mia видит и показывает «класс»
  const reachM = ease(t, g1 + .3, g1 + 1.0, sm) * (1 - ease(t, AWKC + .2, REACH0, sm)); const flick = ease(t, KNOCK - .35, KNOCK, sm) * (1 - ease(t, KNOCK + .3, KNOCK + .7, sm));
  wallShade(shade, -.52, t > KNOCK + .5 ? sit({ aL: [.3, .2, 2.4], aR: [.9, -.6, .6], headX: .2 }) : flick > 0 ? sit({ aR: [1.0 + flick * .5, -.1, .4 - flick * .3], lean: .1 }) : sit({ aR: [1.5, -.05, .05 + Math.sin(t * 9) * .08 * reachM], aL: [.7, .1, 1.3], lean: lean + reachM * .35, headX: -.1 * reachM }), t, { mood: t > KNOCK + .4 ? 'happy' : t > AWKC ? 'angry' : 'sly', look: t > KNOCK + .4 && t < KNOCK + 1.6 ? 0 : 1 }, 3, { turn: Math.PI / 2, dx: .3 + reachM * .1 + tk * .38 });
  shade.aR.sh.scale.y = 1;
  wallShade(miaSh, .52, tk > 0 ? sit({ aL: [lerp(.8, 1.4, tk), .1, lerp(1.6, .1, tk)] }) : t > KNOCK + .9 ? sit({ aR: [1.3, -.3, 1.9], headZ: .2 }) : sit({}), t, { mood: t > KNOCK + .3 ? 'happy' : tk > .5 ? 'happy' : 'calm', look: -1 }, 7, { turn: -Math.PI / 2, dx: .3 - tk * .38 });
  // чашка Sam падает со стола, пятно
  const ck = ease(t, KNOCK, KNOCK + .35); const cup = cafe.cupM; cup.rotation.z = -ck * 1.6; cup.position.set(-.2 + ck * .06, .44, cafe.TZ + .1); cafe.spill.visible = t > KNOCK + .2; cafe.spill.scale.setScalar(ease(t, KNOCK + .2, KNOCK + .6));
  const [jx, jy] = hh(t, .012); const push = ease(t, 0, KNOCK, sm), aw2 = ease(t, AWKC - .2, KNOCK - .1, sm) * (1 - ease(t, KNOCK - .1, KNOCK + .15, sm));
  cam(lerp(lerp(.1, 0, push), -.25, aw2) + jx, lerp(lerp(1.35, 1.25, push), 1.05, aw2) + jy, lerp(lerp(4.2, 3.6, push), 2.4, aw2), lerp(.05, -.35, aw2), lerp(.95, .9, aw2), -1.0, 36);
  FX = { fy: .45, fw: .3, blur: 6, warm: .1, bloom: .25 };
  return () => { if (t > KNOCK && t < KNOCK + .6) { const [bx, by] = toScreen(.1, .5, cafe.TZ + .1); burst(t - KNOCK, bx, by, '#7a4a2a', 16, 360); }
    if (t > KNOCK) { const p = wpos(hero.head); const [x, y] = toScreen(p.x, p.y, p.z); sweat(x - 70, y - 60 + (t - KNOCK) * 30, 1 - ease(t, KNOCK + 1.4, KNOCK + 1.8)); }
    band(shade, hero, t); band(miaSh, mia, t, .7);
    drawLines(T, { g7: { y: 380, size: 100 }, g8: { y: 380, size: 100 }, g3: { y: 1480 } });
    if (t > TOUCH - .05 && t < TOUCH + .45) { const p = wpos(hero.aR.hand); const [x, y] = toScreen(p.x + .05, p.y, p.z); burst(t - TOUCH, x, y, '#ffd36a', 14, 220); const q = wpos(shade.aR.hand); const [x2, y2] = toScreen(q.x + .1, q.y, q.z); burst(t - TOUCH, x2, y2, '#ffffff', 12, 200); }
    if (t > AWKC + .1 && t < REACH0) { ctx.save(); ctx.globalAlpha = ease(t, AWKC + .1, AWKC + .4) * .9; ctx.font = '700 46px Cav'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#140a1e'; ctx.lineWidth = 8; ctx.strokeText('*awkward silence*', 540, 1560); ctx.fillText('*awkward silence*', 540, 1560); ctx.restore(); }
    if (t > KNOCK + .9 && t < KNOCK + 2.4) { const q = wpos(miaSh.aR.hand); const [x, y] = toScreen(q.x, q.y, q.z); ctx.save(); ctx.globalAlpha = ease(t, KNOCK + .9, KNOCK + 1.1) * (1 - ease(t, KNOCK + 2.0, KNOCK + 2.4)); ctx.strokeStyle = '#ffd36a'; ctx.lineWidth = 6; for (let r = 0; r < 8; r++) { const a2 = r / 8 * 6.28; ctx.beginPath(); ctx.moveTo(x + Math.cos(a2) * 26, y - 30 + Math.sin(a2) * 26); ctx.lineTo(x + Math.cos(a2) * 46, y - 30 + Math.sin(a2) * 46); ctx.stroke(); } ctx.restore(); } };
};
// 8. «Now. Her hand.» — руки ползут; на стене ладони теней касаются — искры; у людей — оба отдёрнули
S.S8 = (t, T) => { useSet('cafe'); hideAll(); cafe.spill.visible = true; cafe.spill.scale.setScalar(1); cafe.cupM.rotation.z = -1.6;
  const TOUCH = 2.9, JERK = 3.25;
  const reach = ease(t, .9, TOUCH, sm) * (1 - ease(t, JERK, JERK + .2));
  const samP = sit({ aR: [lerp(.7, 1.35, reach), lerp(-.1, .35, reach), lerp(1.3, .15, reach)], lean: reach * .12 });
  const miaP = sit({ aL: [lerp(.7, 1.35, reach), lerp(.1, -.35, reach), lerp(1.3, .15, reach)], lean: reach * .12 });
  const jerk = t > JERK ? keys(t, [[JERK, sit()], [JERK + .25, sit({ aL: [1.3, .4, 2.2], aR: [1.3, -.4, 2.2], lean: -.15 })]]) : null;
  seatSam(t, jerk || samP, { expr: t > JERK ? 'surprised' : 'determined', smile: .3, lookX: .8, wide: t > JERK, lookY: t < TOUCH ? -.5 : 0 });
  seatMia(t, jerk || miaP, { expr: t > JERK ? 'surprised' : 'calm', smile: .6, lookX: -.8, wide: t > JERK });
  // тени не отдёргивают руки — держатся
  const shR = reach;
  wallShade(shade, -.52, sit({ aR: [lerp(.7, 1.45, shR), lerp(-.1, .2, shR), lerp(1.3, .05, shR)], lean: shR * .2 }), t, { mood: t > TOUCH ? 'happy' : 'sly', look: 1 }, 3, { turn: Math.PI / 2 });
  wallShade(miaSh, .52, sit({ aL: [lerp(.7, 1.45, shR), lerp(.1, -.2, shR), lerp(1.3, .05, shR)], lean: shR * .2 }), t, { mood: 'happy', look: -1 }, 7, { turn: -Math.PI / 2 });
  const [jx, jy] = hh(t, .01); cam(.05 + jx, 1.25 + jy, lerp(3.7, 3.2, ease(t, 0, TOUCH, sm)), .1, .95, -1.1, 36);
  FX = { fy: .45, fw: .3, blur: 6, warm: .12, bloom: .3 };
  return () => { if (t > TOUCH - .1) { const p = wpos(shade.aR.hand), q = wpos(miaSh.aL.hand); const [x1, y1] = toScreen(p.x, p.y, p.z), [x2, y2] = toScreen(q.x, q.y, q.z); sparks(t, (x1 + x2) / 2, (y1 + y2) / 2, ease(t, TOUCH - .1, TOUCH + .2)); heartsFloat(t - TOUCH, (x1 + x2) / 2, (y1 + y2) / 2 - 40, .6, 300, 8); }
    if (t > JERK && t < JERK + .5) { const p = wpos(hero.aR.hand); const [x, y] = toScreen(p.x, p.y, p.z); burst(t - JERK, x + 30, y, '#ffffff', 10, 260); }
    drawLines(T, {}); };
};
// 9. ПОВОРОТ: Mia шипит на свою тень; «Did yours?»; оба смотрят на стену — тени притворяются и насвистывают
S.S9 = (t, T) => { useSet('cafe'); hideAll(); cafe.spill.visible = true; cafe.cupM.rotation.z = -1.6; cafe.cupM.position.x = -.14;
  const i1 = lt('i1'), i2 = lt('i2'), i3 = lt('i3'), LOOK2 = i3 + DURS.i3 + .2;
  const turnM = t < i2 ? ease(t, i1 - .2, i1 + .1) : 1 - ease(t, i2 - .3, i2);
  const both = ease(t, LOOK2, LOOK2 + .3);
  seatMia(t, sit({ headY: -turnM * .9 - both * .9, headX: -.1 + both * -.2, aL: t < i2 ? [.9, .5, 2.0] : [.8, .3, 1.8] }), { expr: t < i2 ? 'angry' : t < i3 + .2 ? 'scared' : 'happy', smile: t > i3 ? .6 : 0, mouth: talkG(T, 'i1', 'i3'), lookX: t < i2 ? .9 : -.8 });
  seatSam(t, sit({ headY: both * .9, headX: -both * .2, lean: t > i2 && t < i3 ? .1 : 0 }), { expr: t > i2 - .2 && t < i3 + .5 ? 'surprised' : 'calm', mouth: talkG(T, 'i2'), lookX: t > LOOK2 ? -.6 : .8, wide: t > i1 + .3 && t < i3 });
  // тень Mia: руками «давай-давай» → застывает, копирует; тень Sam тоже
  const freeze = both > 0;
  const mP = freeze ? sit({ headY: -.9, headX: -.3 }) : keys(t, [[0, sit({ aL: [.9, 1.2, .6], aR: [.9, -1.2, .6] })], [i1, sit({ aL: [1.2, .9, 1.4], aR: [.4, -.2, 1.2], lean: .15 })], [i2, sit({ aL: [.9, 1.2, .6], aR: [.9, -1.2, .6], headX: .2 })]]);
  wallShade(miaSh, .52, mP, t, { mood: freeze ? 'calm' : t < i2 ? 'sly' : 'wide', look: freeze ? 0 : -1, open: freeze ? lerp(1, .15, ease(t, LOOK2 + .3, LOOK2 + .6)) : 1 }, 7, { turn: -Math.PI / 2 });
  const sP = freeze ? sit({ headY: .9, headX: -.3 }) : sit({ aR: [1.1, -.9, .5], headZ: .15 });
  wallShade(shade, -.52, sP, t, { mood: freeze ? 'calm' : 'happy', look: freeze ? 0 : 1, open: freeze ? lerp(1, .15, ease(t, LOOK2 + .3, LOOK2 + .6)) : 1 }, 3, { turn: Math.PI / 2 });
  const [jx, jy] = hh(t, .012);
  if (t < i2) cam(.35 + jx, .95 + jy, 2.2, .45, .8, -1.0, 34); // крупно Mia
  else if (t < LOOK2) cam(-.4 + jx, .95 + jy, 2.2, -.45, .8, -1.0, 34); // крупно Sam
  else cam(.05 + jx, 1.35 + jy, lerp(4.0, 4.3, ease(t, LOOK2, 7.6)), .1, 1.0, -1.2, 36); // оба смотрят на стену
  FX = { fy: t > LOOK2 ? .35 : .45, fw: .3, blur: 6, warm: .1, bloom: .2 };
  return () => { if (freeze) { const p = wpos(miaSh.head), q = wpos(shade.head); const [x1, y1] = toScreen(p.x, p.y, p.z), [x2, y2] = toScreen(q.x, q.y, q.z); notes(t, x1, y1 - 40, both); notes(t + .5, x2 - 120, y2 - 40, both); }
    drawLines(T, { i1: { y: 1480 }, i2: { y: 1480, n: 19 }, i3: { y: 1480 } }); };
};
// 10. Смех и знакомство; на стене тени обнимаются и кружатся — бариста роняет поднос
// 10. Знакомство: «I'm Mia.» «Sam.» «So… your shadow does that too?» «Every. Single. Day.» — смеются
S.S10 = (t, T) => { useSet('cafe'); hideAll(); cafe.spill.visible = true; cafe.cupM.rotation.z = -1.6; cafe.cupM.position.x = -.14;
  const laugh = ease(t, lt('j6') + .5, lt('j6') + .8);
  seatSam(t, sit({ lean: .05 + laugh * .08 * Math.sin(t * 15), headX: -laugh * .1 }), { expr: 'happy', smile: 1, mouth: Math.max(talkG(T, 'j4', 'j6'), laugh * (.5 + .4 * Math.sin(t * 17))), lookX: .8 });
  seatMia(t, sit({ lean: .05 + laugh * .08 * Math.sin(t * 16), aL: [.9, .3, 1.9], headX: -laugh * .12 }), { expr: 'happy', smile: 1, mouth: Math.max(talkG(T, 'j3', 'j5'), laugh * (.5 + .4 * Math.sin(t * 18))), lookX: -.8 });
  wallShade(shade, -.52, sit({ aR: [.9, -.6, .6 + Math.sin(t * 6) * .3] }), t, { mood: 'happy', look: 1 }, 3, { turn: Math.PI / 2 });
  wallShade(miaSh, .52, sit({ aL: [.9, .6, .6 + Math.sin(t * 6 + 1) * .3] }), t, { mood: 'happy', look: -1 }, 7, { turn: -Math.PI / 2 });
  const [jx, jy] = hh(t, .012); const side = t < lt('j4') ? .35 : t < lt('j5') ? -.4 : t < lt('j6') ? .35 : 0;
  cam(side + jx, 1.2 + jy, lerp(3.2, 3.6, ease(t, 0, 6)), side * 1.1, .85, -1.0, 34);
  FX = { fy: .45, fw: .3, blur: 6, warm: .12, bloom: .25 };
  return () => drawLines(T, { j3: { y: 1480 }, j4: { y: 1480, size: 80 }, j5: { y: 1480, n: 18 }, j6: { y: 1480, size: 76, accent: ['single.'] } });
};
S.S10B = (t, T) => { useSet('cafe'); hideAll(); { const k = ease(t, .2, 3.6); coffee(cafe.cupM, lerp(1, .12, k)); coffee(cafe.cupS, lerp(1, .1, k)); eatCake(k); }
  // знакомство → рукопожатие (касание!) → тени срываются в поцелуй → Sam и Mia смотрят на стену → пауза → на бариста → «…Wow.»
  const MONT = 3.6, SHAKE = MONT + .25, KISS = SHAKE + .45, LOOK = KISS + .6, BACK = LOOK + 1.6, DROP = BACK + .4, AWK = lt('k7') + DURS.k7 + .3;
  const mt = t < MONT ? Math.floor(t / .6) : -1; // 6 быстрых кадров «прошло время»
  extraCups.forEach(c => c.visible = false);
  if (mt >= 0) { const u = t - mt * .6, fl = Math.sin(t * 22), lg = .5 + .4 * Math.sin(t * 19);
    // 0: Sam бурно рассказывает; 1: тени разыгрывают вчерашний побег; 2: Mia прыскает кофе; 3: Sam изображает курицу; 4: часы и чашки; 5: оба хохочут, вечер
    seatSam(t, mt === 0 ? sit({ aL: [.4, 1.6 + fl * .4, .5], aR: [.4, -1.6 - fl * .4, .5], lean: .1 }) : mt === 3 ? sit({ aL: [.2, 1.0 + fl * .8, 2.2], aR: [.2, -1.0 - fl * .8, 2.2], headX: Math.sin(t * 16) * .15 }) : mt === 5 ? sit({ lean: -.25, headX: -.35 }) : sit({ aR: [.9, -.3, 1.6] }),
      { expr: 'happy', smile: 1, mouth: mt === 0 || mt === 3 || mt === 5 ? lg : .1, lookX: .8 });
    seatMia(t, mt === 2 ? sit({ aR: [1.2, -.3, 2.4], lean: -.15 + Math.max(0, Math.sin(u * 9)) * .1 }) : mt === 3 ? sit({ aL: [1.1, .5, 1.6 + fl * .4], aR: [1.1, -.5, 1.6 - fl * .4] }) : mt === 5 ? sit({ lean: -.25, headX: -.35 }) : sit({ aL: [.9, .3, 2.0], lean: .05 + Math.sin(t * 14) * .05 }),
      { expr: 'happy', smile: 1, mouth: mt === 0 || mt === 2 || mt === 5 ? lg : .2, lookX: -.8, wide: mt === 2 });
    if (mt === 1) { const run = { ...walk(t * 9, 1), aL: [.3, 1.2 + fl * .6, 1.5], aR: [.3, -1.2 - fl * .6, 1.5], lean: .2 }; applyPose(shade, run, t, { mood: 'wide', look: 1 }, 3); placeShade(shade, { x: -.25 + Math.sin(t * 6) * .05, z: WZc + .004, rise: 1, scale: 1.0, turn: -Math.PI / 2, op: 1 }); shade.holder.position.y = .42;
      applyPose(miaSh, { ...POSE.stand, lean: .45 + Math.sin(t * 14) * .08, aL: [.9, .3, 2.2], aR: [.9, -.3, 2.2] }, t, { mood: 'happy', look: -1 }, 7); placeShade(miaSh, { x: .55, z: WZc, rise: 1, scale: 1.0, turn: -Math.PI / 2, op: 1 }); miaSh.holder.position.y = .42; }
    else { wallShade(shade, -.52, sit({ aR: [.9, -.8, .5 + fl * .3] }), t, { mood: 'happy', look: 1 }, 3, { turn: Math.PI / 2 }); wallShade(miaSh, .52, sit({ aL: [.9, .8, .5 - fl * .3] }), t, { mood: 'happy', look: -1 }, 7, { turn: -Math.PI / 2 }); }
    const [jx, jy] = hh(t, .02), push = u * .25;
    if (mt === 0) cam(-.1 + jx, 1.1 + jy, 2.9 - push, -.15, .85, -1.0, 34); else if (mt === 1) cam(.15 + jx, 1.55 + jy, 2.8 - push, .15, 1.45, -1.6, 34); else if (mt === 2) cam(-.35 + jx, 1.05 + jy, 1.35 - push * .5, .45, .8, cafe.TZ, 34);
    else if (mt === 3) cam(.35 + jx, 1.05 + jy, 1.35 - push * .5, -.45, .8, cafe.TZ, 34); else if (mt === 4) cam(.0 + jx, 1.65 + jy, 1.7, .0, .45, -.55, 42); else cam(.05 + jx, 1.3 + jy, 3.8 + push, .05, .9, -1.0, 36, Math.sin(t * 3) * .02);
    FX = { fy: .45, fw: .32, blur: 6, warm: .12 + mt * .04, bloom: .3 };
    return () => { const sm2 = 1 - clamp(u / .12); if (sm2 > 0 && mt > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = `blur(${Math.round(24 * KS_ * sm2)}px)`; ctx.globalAlpha = .8 * sm2; ctx.drawImage(OUTC, (mt % 2 ? 1 : -1) * 120 * KS_ * sm2, 0); ctx.restore(); }
      warmGlow(.06 + mt * .05);
      if (mt === 2 && u > .15 && u < .55) { const h = wpos(mia.head); const [x, y] = toScreen(h.x, h.y, h.z); burst(u - .15, x - 50, y + 30, '#7a4a2a', 18, 420); }
      if (mt === 1) { ctx.save(); ctx.font = '800 54px Unb'; ctx.fillStyle = '#ffd36a'; ctx.strokeStyle = '#140a1e'; ctx.lineWidth = 10; ctx.textAlign = 'center'; ctx.strokeText('*CHICKEN NOISES*', 540, 1500); ctx.fillText('*CHICKEN NOISES*', 540, 1500); ctx.restore(); }
      if (mt === 4) { const cx = 790, cy = 420, r = 120; ctx.save(); ctx.fillStyle = '#fbf3e2'; ctx.strokeStyle = '#140a1e'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineCap = 'round';
        const a1 = u * 40, a2 = u * 4; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(a1) * r * .8, cy - Math.cos(a1) * r * .8); ctx.stroke(); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(a2 + 2) * r * .5, cy - Math.cos(a2 + 2) * r * .5); ctx.stroke(); ctx.restore(); }
      if (mt === 5) { ctx.save(); ctx.font = '700 70px Cav'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff6e0'; ctx.strokeStyle = '#140a1e'; ctx.lineWidth = 10; ctx.strokeText('…2 hours later', 540, 330); ctx.fillText('…2 hours later', 540, 330); ctx.restore(); } };
  }
  const shk = ease(t, SHAKE - .25, SHAKE + .15) * (1 - ease(t, AWK, AWK + .3)); const awk = ease(t, AWK, AWK + .3); const bob = Math.sin(t * 12) * .12 * shk * (1 - ease(t, KISS, KISS + .3));
  const lookW = ease(t, LOOK, LOOK + .3) * (1 - ease(t, BACK, BACK + .3)), lookB = ease(t, BACK, BACK + .3);
  seatSam(t, sit({ aR: [lerp(.7, 1.35, shk), lerp(-.1, .35, shk), lerp(1.3, .15, shk) + bob], lean: shk * .12 + (mt >= 0 ? Math.sin(t * 9) * .06 : 0), aL: awk > 0 ? [.9, .4, 2.3] : [.7, .1, 1.3], headY: lookW * .7 + lookB * -.2 - awk * .5, headX: -lookW * .45 + awk * .3 }), { expr: awk > .5 ? 'scared' : lookW > .5 || lookB > .5 ? 'surprised' : 'happy', smile: awk > .5 ? .3 : lookW > .5 ? .2 : 1, wide: t > LOOK, mouth: Math.max(talkG(T, 'k7'), mt >= 0 && mt % 2 === 0 ? .4 + .4 * Math.sin(t * 16) : 0), lookX: lookB > .5 ? .9 : .8, lookY: lookW * .9 });
  seatMia(t, sit({ aL: [lerp(.7, 1.35, shk), lerp(.1, -.35, shk), lerp(1.3, .15, shk) - bob], lean: shk * .12 + (mt >= 0 ? Math.sin(t * 8 + 1) * .06 : 0), aR: awk > 0 ? [1.1, -.3, 2.3] : [.7, -.1, 1.3], headY: -lookW * .7 + lookB * .9 * (1 - awk) + awk * .5, headX: -lookW * .45 + awk * .3 }), { expr: awk > .5 ? 'scared' : lookW > .5 ? 'surprised' : 'happy', smile: awk > .5 ? .4 : lookW > .5 ? .2 : 1, wide: t > LOOK, mouth: mt >= 0 && mt % 2 === 1 ? .4 + .4 * Math.sin(t * 16) : 0, lookX: lookB > .5 ? .9 : -.8, lookY: lookW * .9 });
  if (t < KISS) { wallShade(shade, -.52, sit({ aR: [lerp(.7, 1.45, shk), -.1, lerp(1.3, .05, shk)] }), t, { mood: 'happy', look: 1 }, 3, { turn: Math.PI / 2 }); wallShade(miaSh, .52, sit({ aL: [lerp(.7, 1.45, shk), .1, lerp(1.3, .05, shk)] }), t, { mood: 'happy', look: -1 }, 7, { turn: -Math.PI / 2 }); }
  else kissPair(t, 0, .34, WZc, { heat: 1.2 });

  // бариста подходит с подносом, видит — роняет
  const bk = ease(t, DROP, DROP + .25); const bx = lerp(2.3, 1.45, ease(t, LOOK - .5, DROP - .3, sm)); put(barista, bx, -.15, -Math.PI / 2 + .3, t < DROP - .3 ? { ...walk((2.3 - bx) * 1.6), aR: [1.2, -.1, 1.6] } : t < DROP ? { ...POSE.stand, aR: [1.2, -.1, 1.6] } : keys(t, [[DROP, { ...POSE.stand, aR: [1.2, -.1, 1.6] }], [DROP + .2, { ...POSE.scared, lean: -.15 }]]), t, { expr: t > DROP ? 'surprised' : 'calm', wide: t > DROP, mouth: t > DROP ? .8 : 0, lookX: -.8 }, 0, 11);
  const hp = wpos(barista.aR.hand); tray.position.set(hp.x + bk * .2, t < DROP ? hp.y + .02 : Math.max(.02, hp.y + .02 - (t - DROP) ** 2 * 9), hp.z + .08); tray.rotation.set(bk * 1.2, 0, bk * .8);
  const up = ease(t, LOOK - .1, LOOK + .5, sm) * (1 - ease(t, BACK - .2, BACK + .3, sm)), pan = ease(t, BACK, BACK + .6, sm);
  const [jx, jy] = hh(t, .012);
  const backC = ease(t, AWK - .4, AWK + .1, sm); const pn = pan * (1 - backC);
  if (mt === 0) cam(.4 + jx, 1.0 + jy, 2.2, .45, .82, -1.0, 32); else if (mt === 1) cam(-.4 + jx, 1.0 + jy, 2.2, -.45, .82, -1.0, 32); else if (mt === 2) cam(.1 + jx, 1.5 + jy, 2.6, .1, 1.3, -1.6, 34); else if (mt === 3) cam(.0 + jx, 1.6 + jy, 1.9, .0, .45, -.55, 40);
  else cam(lerp(.05, 1.0, pn) + jx, lerp(1.3, 1.6, up) + jy, lerp(4.0, 3.6, up) + pn * .6 - backC * .9, lerp(.1, 1.2, pn), lerp(.92, 1.35, up) - backC * .1, -1.1, 36);
  FX = { fy: lerp(.42, .32, up), fw: .3, blur: 6, warm: .12, bloom: .3 };
  return () => { if (t > KISS) { const p = wpos(shade.head), q = wpos(miaSh.head); const [kx, ky] = toScreen((p.x + q.x) / 2, p.y, p.z); kissFX(t, kx, ky, 1 - pan * .5 * (1 - backC)); }
    if (t > DROP + .15 && t < DROP + .8) { const [qx, qy] = toScreen(tray.position.x, .05, tray.position.z); burst(t - DROP - .15, qx, qy, '#ffffff', 16, 420); }
    if (mt >= 0) { ctx.save(); ctx.globalAlpha = .9; ctx.font = '700 64px Cav'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff6e0'; ctx.strokeStyle = '#140a1e'; ctx.lineWidth = 10; const lab = ['10 min later', '40 min later', '1 hour later', '2 hours later'][mt]; ctx.strokeText(lab, 540, 330); ctx.fillText(lab, 540, 330); ctx.restore(); }
    if (awk > 0) { [hero, mia].forEach((c, i) => { const h = wpos(c.head); const [hx, hy] = toScreen(h.x, h.y, h.z); ctx.save(); ctx.globalAlpha = .75 * awk; ctx.fillStyle = '#ff5a7a'; ctx.beginPath(); ctx.ellipse(hx, hy + 12, 46, 15, 0, 0, 7); ctx.fill(); ctx.restore(); sweat(hx + (i ? 70 : -70), hy - 60, awk); }); }
    if (t > KISS && t < AWK) { band(shade, hero, t, .7); band(miaSh, mia, t, .7); }
    drawLines(T, { k7: { y: 1480, size: 96 } }); };
};
// 11. Закат, прогулка: люди идут на расстоянии; их длинные тени на асфальте держатся за руки и кружатся
const sunsetSky = skyTex([[0, '#3a4a9a'], [.45, '#e87a8a'], [.75, '#ffb070'], [1, '#ffe0a0']]);
const sunDisc = mesh(G.sph(2.2, 32), glow('#ffd8a0', 1.6), false, false); sunDisc.position.set(-2, 3.2, -45); day.g.add(sunDisc); sunDisc.visible = false;
S.S11 = (t, T) => { useSet('day'); hideAll(); scene.background = sunsetSky; scene.fog = new THREE.Fog('#f0a088', 16, 60); sunDisc.visible = true;
  day.sun.color.set('#ffa860'); day.sun.intensity = 3.0; day.bus.visible = false; day.fence.visible = false;
  // хозяева идут к камере плечом к плечу (близко — иначе теням не дотянуться), солнце позади: тени лежат впереди и отрываются по полной
  const Z = -1.2 + t * .45, Xs = -1.82, Xm = -1.08; const wk = t * .45 * 1.6;
  put(hero, Xs, Z, 0, walk(wk, 0, { headY: .45, aR: [.15, -.75, .1] }), t, { expr: 'happy', smile: 1, mouth: Math.max(talkG(T, 'k6'), .3 * Math.abs(Math.sin(t * 9)) * (Math.sin(t * 2.5) > .2 ? 1 : 0)), lookX: .7 });
  put(mia, Xm, Z, 0, walk(wk + .7, 0, { headY: -.45, aL: [.15, .75, .1] }), t, { expr: 'happy', smile: 1, mouth: .3 * Math.abs(Math.sin(t * 8)) * (Math.sin(t * 2.5 + 2) > .3 ? 1 : 0), lookX: -.7 }, 0, 8); mia.tail.rotation.x = Math.sin(t * 3) * .08;
  day.sun.position.set(-1.45, 1.5, Z - 9); day.sun.target.position.set(-1.45, 0, Z + 1);
  // фазы: за руку → кружит её → танец → дип и поцелуй → вальс-вращение → танго-рывок → долгий поцелуй
  const u = t / .72; const ph = u < 1.4 ? 0 : u < 2.8 ? 1 : u < 4.6 ? 2 : u < 6.0 ? 3 : u < 7.4 ? 4 : u < 8.6 ? 5 : 6;
  const dz = Z + .03; let sp, mp, sTurn = Math.PI, mTurn = Math.PI, sYaw = 0, mYaw = 0, sx = Xs, mx = Xm;
  const KS = { ...POSE.stand, aL: [1.3, .5, 1.0], aR: [1.3, -.5, 1.0], lean: .35 }, KM = (k) => ({ ...POSE.stand, aL: [1.0, .5, 1.6], aR: [1.0, -.5, 1.6], lean: -.6 * k, lL: [.7 * k, .9 * k] });
  if (ph === 0) { sp = { ...walk(wk), aL: [.2, 1.3, .15] }; mp = { ...walk(wk + .7), aR: [.2, -1.3, .15] }; }
  else if (ph === 1) { const k = (u - 1.4) / 1.4; sp = { ...POSE.stand, aR: [.3, -2.6, .3] }; mp = { ...POSE.stand, aL: [.2, 2.6, .2], aR: [0, -.6, .3], hipsZ: .15 }; mTurn = Math.PI + k * Math.PI * 4; }
  else if (ph === 2) { const b = Math.sin(t * 10); sp = { ...POSE.stand, aL: [.3, 1.6 + b * .6, .5], aR: [.3, -1.6 + b * .6, .5], hipsZ: b * .25, lL: [Math.max(0, b) * .7, .5], lR: [Math.max(0, -b) * .7, .5], crouch: .04 + Math.abs(b) * .05 };
    mp = { ...POSE.stand, aL: [.2, 2.7, .2 + Math.abs(b) * .6], aR: [.2, -2.7, .2 + Math.abs(b) * .6], hipsZ: -b * .3, lL: [Math.max(0, -b) * .6, .4], lR: [Math.max(0, b) * .6, .4] }; sTurn = Math.PI + b * .5; mTurn = Math.PI - b * .5; }
  else if (ph === 3 || ph === 6) { const k = ease(u, ph === 3 ? 4.6 : 8.6, (ph === 3 ? 4.6 : 8.6) + .4); const r = Math.sin(t * 7) * .3; sp = { ...KS, lean: .35 * k, headZ: r }; mp = { ...KM(k), headZ: -r };
    sTurn = Math.PI + Math.PI / 2 * k; mTurn = Math.PI - Math.PI / 2 * k; sx = lerp(Xs, -1.56, k); mx = lerp(Xm, -1.34, k); }
  else if (ph === 4) { const a = (u - 6.0) * 4.5; sp = { ...KS, lean: .1 }; mp = { ...KS, lean: .1 }; const cxw = -1.45, r = .13; sx = cxw - Math.cos(a) * r; mx = cxw + Math.cos(a) * r; sTurn = Math.PI + Math.PI / 2 + a; mTurn = Math.PI - Math.PI / 2 + a; }
  else { const k = ease(u, 7.4, 7.7); sp = { ...POSE.stand, aL: [1.5, .3, .1], aR: [.2, -1.6, .2], lean: .4 * k, lL: [.6 * k, .2] }; mp = { ...POSE.stand, aR: [1.5, -.3, .1], aL: [.2, 2.6, .3], lean: -.2, lR: [-.4, .2] }; sTurn = Math.PI + Math.PI / 2; mTurn = Math.PI - Math.PI / 2; sx = -1.62; mx = -1.3; }
  applyPose(shade, sp, t, { mood: 'happy' }, 3); applyPose(miaSh, mp, t, { mood: 'happy', open: ph === 3 || ph === 6 ? .12 : 1 }, 7);
  placeShade(shade, { x: sx, z: dz, rise: 0, len: 1.6, yaw: sYaw, scale: .9, turn: sTurn, op: .9 });
  placeShade(miaSh, { x: mx, z: dz, rise: 0, len: 1.6, yaw: mYaw, scale: .9, turn: mTurn, op: .9 }); miaSh.tail.rotation.x = Math.sin(t * 2.6) * .1;
  const [jx, jy] = hh(t, .02); const kc = ease(t, .3, 4.5, sm); cam(-1.4 + lerp(1.1, 0, kc) + jx, lerp(.75, 3.5, kc) + jy, Z + lerp(3.4, 4.4, kc), -1.45, lerp(.7, .2, kc), Z + lerp(1.2, .6, kc), lerp(48, 40, kc));
  FX = { fy: .6, fw: .38, blur: 6, warm: .2, bloom: .5 };
  return () => { warmGlow(.3); const [px, py] = toScreen(-1.45, 0, Z + 1.3); if (ph >= 2) heartsFloat(t, px, py, ph === 3 || ph === 6 ? 1 : .6, 400, 12);
    if (ph === 3 || ph === 6) { ctx.save(); ctx.globalAlpha = .9; ctx.font = '800 56px Unb'; ctx.textAlign = 'center'; ctx.lineWidth = 12; ctx.strokeStyle = '#140a1e'; ctx.fillStyle = '#ff6a9a'; ctx.strokeText('MWAH', px + 150, py - 60); ctx.fillText('MWAH', px + 150, py - 60); ctx.restore(); }
    drawLines(T, { k6: { y: 1700, size: 62, who: 'SAM · VOICE-OVER', n: 20 }, k8: { y: 1700, size: 62, who: 'SAM · VOICE-OVER', n: 20 } }); };
};
// ---- ночь у двери Mia ----
// дверь Mia: светлая (на ней читаются тени), фонарик-бра, ступеньки; правее неоновой двери, между окнами
const DX2 = 2.6, WN = night.wallZ + .02;
const doorGlow = new THREE.MeshStandardMaterial({ color: '#ffd89a', emissive: '#ffbf6a', emissiveIntensity: .6 });
const hallMat = new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(256, 520, (g, w, h) => {
  const wg = g.createLinearGradient(0, 0, 0, h); wg.addColorStop(0, '#e8b878'); wg.addColorStop(.75, '#c8885a'); wg.addColorStop(1, '#6a4030'); g.fillStyle = wg; g.fillRect(0, 0, w, h);
  g.fillStyle = '#8a5a3a'; g.beginPath(); g.moveTo(0, h); g.lineTo(60, h * .72); g.lineTo(w - 60, h * .72); g.lineTo(w, h); g.fill();           // пол
  g.fillStyle = 'rgba(160,40,60,.8)'; g.beginPath(); g.moveTo(70, h * .97); g.lineTo(95, h * .8); g.lineTo(w - 95, h * .8); g.lineTo(w - 70, h * .97); g.fill(); // коврик
  g.fillStyle = '#5a3424'; for (let i = 0; i < 7; i++) g.fillRect(w - 70 + i * 2, h * .72 - i * 26, 70 - i * 2, 10);                                 // лестница
  g.fillRect(w - 74, h * .3, 6, h * .42);
  g.fillStyle = '#3a2418'; g.fillRect(36, h * .32, 6, h * .4); g.beginPath(); g.arc(39, h * .32, 10, 0, 7); g.fill(); g.fillStyle = '#c03a6a'; g.beginPath(); g.ellipse(50, h * .38, 16, 30, .3, 0, 7); g.fill(); // вешалка, шарф
  g.fillStyle = '#4a2a20'; g.fillRect(96, h * .22, 64, 48); g.fillStyle = '#f2d8a8'; g.fillRect(102, h * .22 + 6, 52, 36); g.fillStyle = '#e8708a'; g.beginPath(); g.arc(128, h * .22 + 24, 10, 0, 7); g.fill(); // картина
  const lg = g.createRadialGradient(w / 2, 40, 4, w / 2, 40, 160); lg.addColorStop(0, 'rgba(255,240,200,.9)'); lg.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = lg; g.fillRect(0, 0, w, 220);
  g.fillStyle = '#ffe8b0'; g.beginPath(); g.arc(w / 2, 34, 12, 0, 7); g.fill(); }) });
const mdoor = new THREE.Group(); mdoor.visible = false; night.g.add(mdoor);
{ const A = (m, x, y, z) => { m.position.set(x, y, z); mdoor.add(m); return m; };
  A(mesh(G.rbox(1.12, 2.12, .08, .02), clay('#3a2a22'), false, true), DX2, 1.06, -2.16);
  // открытая дверь: за ней — нарисованная прихожая (2D), створка распахнута внутрь
  A(mesh(G.plane(.96, 2.0), hallMat, false, false), DX2, 1.0, -2.135);
  A(mesh(G.plane(.5, .5), doorGlow, false, false), DX2, 1.45, -2.085);
  A(mesh(G.sph(.035), clay('#d8b860', { metalness: .6, roughness: .3 })), DX2 + .36, .95, -2.07);
  [0, 1].forEach(k => A(mesh(G.rbox(1.4 - k * .25, .1, .5 - k * .15, .02), clay('#7a6a8a'), false, true), DX2, .05 + k * .1, -1.95 + k * .07));
  A(mesh(G.rbox(.3, .2, .04, .01), new THREE.MeshStandardMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 80; const g = c.getContext('2d'); g.fillStyle = '#f6efe0'; g.fillRect(0, 0, 128, 80); g.fillStyle = '#c03a6a'; g.font = '700 40px serif'; g.textAlign = 'center'; g.fillText('12', 64, 54); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; })() })), DX2 + .75, 1.75, -2.1);
  A(mesh(G.cap(.015, .16), clay('#1a1622')), DX2 - .78, 2.2, -2.05); }
const lanternBulb = mesh(G.sph(.1, 16), glow('#ffe2a8', 1.8), false, false); lanternBulb.position.set(DX2 - .78, 2.05, -1.98); mdoor.add(lanternBulb);
const porch = new THREE.PointLight('#ffcf8a', 7, 9, 1.2); porch.position.set(DX2 - .1, 1.7, -.2); porch.castShadow = false; mdoor.add(porch);
const benchN = night.g.children.find(o => o.isGroup && Math.abs(o.position.x - 3.2) < .01 && Math.abs(o.position.z + 1.7) < .01);
let nightBulb = []; { const lp = new THREE.Vector3(night.lampX, 3.1, night.lampZ); night.g.children.forEach(o => { if (o.position.distanceTo(lp) < .02) nightBulb.push(o); }); }
const hemi = night.g.children.find(o => o.isHemisphereLight);
function nightDoor(lampOn, door = true, winOn = true) { useSet('night'); (night.g.userData.wins || []).forEach(m => m.visible = winOn); doorGlow.emissiveIntensity = winOn ? .6 : 0; hallMat.color.setScalar(winOn ? 1 : .12); night.hyd.visible = true; night.neon.visible = false; mdoor.visible = door; if (benchN) benchN.visible = !door;
  porch.intensity = 7 * lampOn; lanternBulb.visible = lampOn > .5; night.sp.intensity = door ? 30 : 95; hemi.intensity = lerp(.1, .7, lampOn); }
// 12. Тени тянутся поцеловаться — хозяевам надо наклониться… фонарь гаснет
S.S12 = (t, T) => { hideAll(); const OFF = lt('l2') - .45, ON = ['Q', 'R', 'QE', 'RE'].includes(window.EP2_PART) ? 1e9 : lt('l2') + DURS.l2 + .2;
  const fl = t > OFF - .5 && t < OFF ? (Math.sin(t * 60) > .2 ? 1 : .3) : 1; const lamp = t < OFF ? fl : t > ON ? (t < ON + .3 ? (Math.sin(t * 50) > 0 ? 1 : .3) : 1) : 0; nightDoor(lamp, true, lamp > .5);
  const lean = ease(t, lt('l4') + .5, OFF, sm); mia.tail.rotation.x = Math.sin(t * 1.5) * .05; miaSh.tail.rotation.x = -.2 + Math.sin(t * 1.5) * .04;
  put(hero, DX2 - .6, -1.3, Math.PI / 2 - .3, { ...POSE.stand, lean: lean * .35, headX: -lean * .1, aL: [.1, .2, .3], aR: [.1, -.2, .3] }, t, { expr: t > ON ? 'surprised' : 'calm', wide: t > ON, smile: t > ON ? 0 : .6, lookX: .7, lid: t > ON ? 0 : lean * .6, mouth: t > ON ? .5 : 0 });
  put(mia, DX2 + .1, -1.8, -Math.PI / 2 + .4, { ...POSE.stand, lean: lean * .3, crouch: 0, headX: -lean * .15, aL: [.4, .1, 1.6], aR: [.4, -.1, 1.6] }, t, { expr: 'happy', smile: .8, lookX: -.7, lid: t > ON ? 0 : lean * .7, wide: t > ON }, .2, 8);
  // тени на стене: тень Sam тянется сильнее хозяина
  const sl = ease(t, 0, lt('l4'), sm);
  applyPose(shade, { ...POSE.stand, lean: .2 + lean * .4, aR: [1.2, -.3, .4], aL: [.3, .2, .3] }, t, { mood: 'happy', look: 1, open: lerp(1, .2, lean) }, 3);
  applyPose(miaSh, { ...POSE.stand, lean: lean * .4, aL: [.4, .1, 1.6], aR: [.4, -.1, 1.6] }, t, { mood: 'happy', look: -1, open: lerp(1, .2, lean) }, 7);
  const op = t < OFF || t > ON ? 1 : .02;
  placeShade(shade, { x: lerp(DX2 - .85, DX2 - .55 + lean * .12, sl), z: WN + .03, rise: 1, scale: 1.3, turn: Math.PI / 2, op });
  placeShade(miaSh, { x: DX2 + .2 - lean * .15, z: WN + .07, rise: 1, scale: 1.3, turn: -Math.PI / 2, op }); shade.holder.position.y = .1; miaSh.holder.position.y = .3;
  if (t > OFF) { [shade, miaSh].forEach(s => applyPose(s, t > ON ? { ...POSE.scared } : { ...POSE.stand }, t, { mood: 'wide', look: t > ON ? (s === shade ? 1 : -1) : Math.sin(t * 7) }, s === shade ? 3 : 7)); }
  const [jx, jy] = hh(t, .015); cam(lerp(DX2 + .2, DX2 - .1, ease(t, 0, OFF)) + jx, 1.35 + jy, lerp(4.6, 3.7, ease(t, 0, OFF, sm)), DX2 - .15, 1.15, -1.8, 36);
  FX = { fy: .45, fw: .3, blur: 6, bloom: t < OFF ? .45 : .1, warm: -.02 };
  return () => { if (t < OFF && lean > .3) { const [x, y] = toScreen(DX2 - .2, 1.6, WN); heartsFloat(t, x, y, lean * .6, 300, 8); }
    if (t > OFF && t < ON) { ctx.fillStyle = 'rgba(0,0,8,.55)'; ctx.fillRect(0, 0, 1080, 1920); }
    if (t < OFF || t > ON) { band(shade, hero, t); band(miaSh, mia, t, .7); }
    drawLines(T, { l4: { y: 380, size: 96 }, l2: { y: 380, size: 96 } }); };
};
// 13. Конец основной части: «Sam? Next time… …without them.» — Mia уходит в дом; тень: «Without who?»; Sam сияет
S.S13 = (t, T) => { hideAll(); const m1 = lt('m1'), m2 = lt('m2'), m4 = lt('m4');
  const lamp = t < .5 ? (Math.sin(t * 50) > 0 ? 1 : .2) : 1; nightDoor(lamp);
  const glance = ease(t, m2 - .2, m2 + .2) * (1 - ease(t, m2 + 1.0, m2 + 1.3));
  const GO = m2 + DURS.m2 + .1, goIn = ease(t, GO, GO + .9, sm), gone = t > GO + .9;
  put(hero, DX2 - .6, -1.3, Math.PI / 2 - .3, keys(t, [[0, { ...POSE.stand, lean: -.1 }], [m1 + .3, POSE.stand], [GO + 1.0, { ...POSE.stand, aL: [.3, .3, .5], aR: [0, -2.6, .3] }]]), t, { expr: t > m2 + .5 ? 'happy' : 'surprised', smile: t > m2 + .5 ? 1 : .2, lookX: .7 });
  if (!gone) put(mia, lerp(DX2 + .1, DX2, goIn), lerp(-1.8, -2.08, goIn), lerp(-Math.PI / 2 + .4, Math.PI, ease(t, GO, GO + .3)), goIn > 0 ? walk(goIn * 2) : { ...POSE.stand, aL: [.4, .1, 1.6], aR: [.3, -.2, 1.2], headY: glance * 1.2, headZ: -glance * .1 }, t, { expr: 'happy', smile: 1, lookX: glance > .5 ? .9 : -.7, mouth: talkG(T, 'm1', 'm2') }, .2, 8);
  applyPose(miaSh, goIn > 0 ? walk(goIn * 2) : { ...POSE.stand, headY: glance * 1.2 }, t, { mood: 'sly', look: -1 }, 7); placeShade(miaSh, { x: lerp(DX2 + .2, DX2, goIn), z: WN + .07, rise: 1, scale: 1.3, turn: goIn > 0 ? 0 : -Math.PI / 2, op: 1 - goIn }); miaSh.holder.position.y = .3;
  applyPose(shade, t > m4 ? { ...POSE.shrug, headZ: .2 } : { ...POSE.stand, lean: .1 }, t, { mood: t > m4 ? 'wide' : 'happy', look: 1 }, 3);
  placeShade(shade, { x: DX2 - .85, z: WN + .03, rise: 1, scale: 1.3, turn: t > m4 ? 0 : Math.PI / 2, op: 1 }); shade.holder.position.y = .1;
  const [jx, jy] = hh(t, .015); cam(DX2 - .1 + jx, 1.3 + jy, lerp(3.4, 3.8, ease(t, 0, 5)), DX2 - .2, 1.15, -1.8, 34);
  FX = { fy: .45, fw: .3, blur: 6, bloom: .45, warm: -.02 };
  return () => { drawLines(T, { m1: { y: 1480 }, m2: { y: 1480 }, m4: { y: 420, size: 100 } }); };
};
// ===== ВАРИАНТЫ КЛИФФХЭНГЕРА =====
const dad = makeToy({ skin: '#e8b898', hair: '#3a2a22', top: '#5a4a6a', top2: '#3a2a4a', pants: '#2a2a34', shoes: '#1a1a1a', hood: false, eye: '#1a1210', blush: .2 }); scene.add(dad.root); dad.root.visible = false;
{ const st = mesh(G.sph(.12, 12), clay('#3a2a22')); st.scale.set(1.4, .5, .6); st.position.set(0, -.07, .2); dad.head.add(st); } // усы
const dadSh = makeShade(); scene.add(dadSh.holder); dadSh.holder.visible = false; { const mu = mesh(G.sph(.12, 12), ink, false, false); mu.scale.set(1.6, .45, .6); mu.position.set(0, -.06, .2); dadSh.head.add(mu); [-1, 1].forEach(sd => { const m2 = mesh(G.sph(.07, 10), ink, false, false); m2.position.set(sd * .17, -.1, .17); dadSh.head.add(m2); }); dadSh.spine.scale.set(1.35, 1, 1.2); }
const babySh = makeShade({ female: true }); scene.add(babySh.holder); babySh.holder.visible = false;
const phone2 = new THREE.Group(); phone2.add(mesh(G.rbox(.07, .13, .015, .01), clay('#15161e', { roughness: .3 }))); { const sc = mesh(G.plane(.058, .112), glow('#9ac8ff', .9), false, false); sc.position.z = .009; phone2.add(sc); } phone2.position.set(0, -.04, .05); phone2.rotation.x = -.3; hero.aR.hand.add(phone2); phone2.visible = false;
function endCard(t, T, title, sub = 'Tell us in the comments') { const g = ctx.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#07060c'); g.addColorStop(1, '#2a0e18'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  const b1 = Math.abs(Math.sin(t * 1.3)) > .08 ? 1 : .1, b2 = Math.abs(Math.sin(t * 1.1 + 1)) > .08 ? 1 : .1;
  ctx.save(); ctx.fillStyle = '#f4f8ff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 30; [[-120, b1], [120, b2]].forEach(([x, b]) => [-1, 1].forEach(s => { ctx.beginPath(); ctx.ellipse(540 + x + s * 45, 700, 30, 13 * b, s * -.15, 0, 7); ctx.fill(); })); ctx.restore(); heart(540, 690 - Math.sin(t * 3) * 8, 26);
  narr(t, .2, 9, title, { y: 1000, size: 72, n: 16 }); narr(t, 1.4, 9, sub, { y: 1330, size: 58, n: 26, accent: ['comments'] });
  ctx.save(); ctx.globalAlpha = ease(t, .8, 1.2); ctx.textAlign = 'center'; ctx.font = '600 40px Unb'; ctx.fillStyle = '#d8b6c8'; ctx.fillText('FINAL EPISODE · tomorrow', 540, 1560); ctx.restore(); }
// A. «Папа»: дверь снова открывается — огромный отец Mia; его тень на стене хрустит кулаками; тень Sam: «Run.»
S.XA = (t, T) => { hideAll(); nightDoor(1); const x1 = lt('x1'), x2 = lt('x2'), x3 = lt('x3'), RUN = x3 + DURS.x3 + .1;
  const app = ease(t, .4, .9); const run = ease(t, RUN, RUN + 1.0, k => k);
  put(hero, DX2 - .6 - run * 3.5, -1.3, run > 0 ? -Math.PI / 2 : Math.PI / 2 - .3, run > 0 ? walk(run * 10, 1) : keys(t, [[0, { ...POSE.stand, aL: [.3, .3, .5], aR: [0, -2.6, .3] }], [.7, { ...POSE.scared, crouch: .06 }], [x2, { ...POSE.stand, aR: [1.0, -.3, 1.4], aL: [.2, .2, .3] }], [x2 + 1.0, { ...POSE.scared, crouch: .08 }]]), t, { expr: 'scared', wide: true, mouth: talkG(T, 'x2'), lookX: .8 });
  dad.root.visible = app > 0; dad.root.position.set(DX2 + .05, .2, -1.95); dad.root.rotation.y = -.35; dad.root.scale.setScalar(lerp(1.2, 1.5, app));
  const knuck = t > x1 + 1.0 ? Math.sin(t * 10) * .3 : 0; applyPose(dad, { ...POSE.stand, aL: [1.0, .5, 2.0 + knuck], aR: [1.0, -.5, 2.0 - knuck], lean: .05, headX: .05 }, t, { expr: 'angry', smile: 0, mouth: talkG(T, 'x1'), lookX: -.6 }, 31);
  applyPose(dadSh, { ...POSE.stand, aL: [1.0, .5, 2.0 + knuck], aR: [1.0, -.5, 2.0 - knuck] }, t, { mood: 'angry', look: -1 }, 33); placeShade(dadSh, { x: DX2 + .75, z: WN + .09, rise: 1, scale: 1.75 * app, turn: -.4, op: 1 }); dadSh.holder.position.y = .05; dadSh.holder.visible = app > .01;
  // тень Sam прячется за Sam (сжимается), потом удирает первой
  applyPose(shade, run > 0 ? walk(run * 12, 1) : { ...POSE.scared, crouch: .1, lean: -.2 }, t, { mood: 'wide', look: 1 }, 3); placeShade(shade, { x: DX2 - 1.0 - run * 5, z: WN + .03, rise: 1, scale: lerp(1.3, .9, ease(t, .7, 1.2)), turn: run > 0 ? -Math.PI / 2 : Math.PI / 2, op: 1 }); shade.holder.position.y = .05;
  const [jx, jy] = hh(t, .02); cam(DX2 - .1 + jx, 1.5 + jy, lerp(4.8, 4.3, ease(t, 0, 4)), DX2 + .05, 1.45, -1.8, 36);
  FX = { fy: .4, fw: .35, blur: 6, bloom: .5, warm: -.02 };
  return () => { if (t > .4 && t < 1.0) { const [x, y] = toScreen(DX2, 1.2, -2.0); burst(t - .4, x, y, '#ffe2a8', 18, 500); }
    if (t > RUN) { ctx.save(); ctx.strokeStyle = '#fff'; ctx.globalAlpha = .6; for (let i = 0; i < 12; i++) { const yy = 900 + i * 40; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(600 + h1(i) * 200, yy); ctx.lineTo(1000, yy); ctx.stroke(); } ctx.restore(); }
    drawLines(T, { x1: { y: 1440, n: 20, size: 62 }, x2: { y: 1480 }, x3: { y: 420, size: 120 } }); };
};
S.CA = (t, T) => { useSet('night'); hideAll(); FX = { skip: true }; return () => endCard(t, T, 'Will Sam survive her dad?'); };
// B. «Малыш»: утро, тень приходит домой виноватая — из-за ног выглядывает крошечная тень с хвостиком
S.XB = (t, T) => { useSet('kitchen'); hideAll(); const y1 = lt('y1'), y2 = lt('y2'), y3 = lt('y3'); const KZ = -1.68; poseCat(kitchen.cat, t, t > y2 ? .8 : 0);
  kitchen.steamSh.forEach(m => m.visible = false);
  const spit = ease(t, y2 - .15, y2);
  put(hero, -1.25, .3, .35, keys(t, [[0, { ...POSE.stand, aR: [1.3, -.3, 2.3], headX: .1 }], [y2 - .2, { ...POSE.stand, aR: [1.3, -.3, 2.3] }], [y2, { ...POSE.armsUp, lean: -.15 }], [y2 + 1.2, { ...POSE.facepalm }]]), t, { expr: t > y2 - .2 ? 'surprised' : 'calm', wide: t > y2 - .2, mouth: talkG(T, 'y2'), lookX: .7, lookY: .3 });
  const ent = ease(t, 0, 1.0, sm); applyPose(shade, t < 1.0 ? walk(ent * 3) : { ...POSE.stand, aL: [-.4, .2, 1.3], aR: [-.4, -.2, 1.3], headX: .3, lL: [.15 + Math.max(0, Math.sin(t * 5)) * .2, .4] }, t, { mood: t > y3 ? 'sly' : 'sad', look: -1 }, 3);
  placeShade(shade, { x: lerp(-1.6, -.35, ent), z: KZ, rise: 1, scale: 1.1, turn: t < 1.0 ? Math.PI / 2 : 0, op: 1 }); shade.holder.position.y = .02;
  const peek = ease(t, y1 + DURS.y1 + .2, y1 + DURS.y1 + .7); babySh.holder.visible = peek > 0;
  applyPose(babySh, t > y3 + .3 ? { ...POSE.wave } : { ...POSE.stand, headZ: .3, lean: -.1 }, t, { mood: 'happy', look: 1 }, 41);
  placeShade(babySh, { x: lerp(-.35, -.62, peek), z: KZ + .01, rise: 1, scale: .42, turn: 0, op: 1 }); babySh.holder.position.y = .02;
  const [jx, jy] = hh(t, .015);
  if (t < y2 - .3) cam(-.3 + jx, 1.15 + jy, lerp(3.4, 2.8, ease(t, 0, y2)), -.4, .9, KZ, 34);
  else if (t < y3) cam(-1.25 + jx, 1.1 + jy, 2.4, -.75, .95, .1, 32);
  else cam(-.45 + jx, .75 + jy, 1.9, -.5, .55, KZ, 32);
  FX = { fy: .45, fw: .3, blur: 6, warm: .1, bloom: .25 };
  return () => { if (spit > 0 && t < y2 + .6) { const h = wpos(hero.head); const [x, y] = toScreen(h.x, h.y, h.z); burst(t - y2 + .1, x + 60, y + 30, '#7a4a2a', 18, 420); }
    if (peek > 0) { const p = wpos(babySh.head); const [x, y] = toScreen(p.x, p.y, p.z); heartsFloat(t, x, y - 20, .4, 120, 5); }
    drawLines(T, { y1: { y: 420 }, y2: { y: 1480 }, y3: { y: 420, size: 100 } }); };
};
S.CB = (t, T) => { useSet('night'); hideAll(); FX = { skip: true }; return () => endCard(t, T, 'Sam’s shadow is a… DAD?!'); };
// C. «Обмен»: утром у тени Sam хвостик — тени поменялись хозяевами; звонок Mia
S.XC = (t, T) => { useSet('hall'); hideAll(); hall.paint(() => {}); const z1 = lt('z1'), z2 = lt('z2'), z3 = lt('z3'); phone2.visible = t > z1 + DURS.z1 + .2;
  const ring = t > z1 + DURS.z1 && t < z2;
  put(hero, -.55, .55, .35, keys(t, [[0, { ...POSE.stand, aL: [.2, .2, .4], aR: [1.3, -.2, 2.4], headX: .1 }], [.9, { ...POSE.stand, headY: .4 }], [z1, { ...POSE.shrug, aL: [.4, 1.2, 1.2], aR: [.4, -1.2, 1.2] }], [z1 + DURS.z1 + .2, { ...POSE.phone, aR: [1.3, -.3, 2.4], headX: .1 }]]), t, { expr: t > z1 - .2 ? 'surprised' : 'calm', wide: t > z1 - .2, mouth: talkG(T, 'z1'), lookY: .8, lookX: .4 });
  // на стене — тень Mia (хвостик, юбка): кокетничает
  applyPose(miaSh, t > z3 ? keys(t, [[z3, POSE.stand], [z3 + .3, { ...POSE.stand, aR: [1.3, -.4, 2.6], aL: [.3, .9, 2.2], hipsZ: .2, headZ: .15 }]]) : { ...POSE.stand, aL: [.3, .9, 2.2], hipsZ: .15 + Math.sin(t * 3) * .05, headZ: .1 }, t, { mood: t > z3 ? 'sly' : 'happy', look: -1 }, 7);
  placeShade(miaSh, { x: .45, z: -1.47, rise: 1, scale: 1.15, turn: -.75, op: 1 }); miaSh.holder.position.y = 0; miaSh.tail.rotation.x = -.9 + Math.sin(t * 4) * .3; miaSh.tail.scale.setScalar(1.8);
  const [jx, jy] = hh(t, .02); cam(lerp(.2, 0, ease(t, 0, 7)) + jx + (ring ? Math.sin(t * 60) * .005 : 0), 1.5 + jy, lerp(4.8, 4.2, ease(t, 0, 7)), 0, 1.35, -1.4, 34);
  FX = { fy: .4, fw: .3, blur: 6, warm: .08, bloom: .15 };
  return () => { if (ring) { const p = wpos(hero.aR.hand); const [x, y] = toScreen(p.x, p.y, p.z); ctx.save(); ctx.strokeStyle = '#ffd36a'; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { const r = 30 + ((t * 120 + i * 30) % 90); ctx.globalAlpha = 1 - r / 120; ctx.beginPath(); ctx.arc(x, y, r, -1, 1); ctx.stroke(); } ctx.restore(); }
    if (t > z3) { const p = wpos(miaSh.head); const [x, y] = toScreen(p.x, p.y, p.z); heartsFloat(t - z3, x, y, .6, 220, 8); }
    drawLines(T, { z1: { y: 1480 }, z2: { y: 1480, n: 20 }, z3: { y: 400, size: 96 } }); };
};
S.CC = (t, T) => { useSet('night'); hideAll(); FX = { skip: true }; return () => endCard(t, T, 'Their shadows swapped owners.', 'Swap back — or keep it? Comments'); };

// ===== НОВЫЕ КЛИФФХЭНГЕРЫ (отрезок с момента, когда снова зажёгся свет) =====
function doorBase(t, { lean = 1, miaGone = 0 } = {}) { nightDoor(1);
  put(hero, DX2 - .6, -1.3, Math.PI / 2 - .3, { ...POSE.stand, lean: lean * .35, aL: [.1, .2, .3], aR: [.1, -.2, .3] }, t, { expr: 'surprised', wide: true, mouth: .3, lookX: .7 });
  if (!miaGone) put(mia, DX2 + .1, -1.8, -Math.PI / 2 + .4, { ...POSE.stand, lean: lean * .3, aL: [.4, .1, 1.6], aR: [.4, -.1, 1.6] }, t, { expr: 'surprised', wide: true, lookX: -.7 }, .2, 8); }
const lipC = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 40; const g = c.getContext('2d'); g.fillStyle = '#ff3a7a'; g.beginPath(); g.ellipse(20, 20, 16, 9, -.3, 0, 7); g.fill(); g.beginPath(); g.ellipse(44, 20, 16, 9, .3, 0, 7); g.fill(); g.fillStyle = '#c0204a'; g.fillRect(8, 19, 48, 2); return c; })();
function kissMark(sh, t) { const p = wpos(sh.head); const [x, y] = toScreen(p.x + .1, p.y - .05, p.z); ctx.save(); ctx.translate(x + 30, y + 20); ctx.rotate(-.3); ctx.shadowColor = '#ff6ab0'; ctx.shadowBlur = 20; ctx.drawImage(lipC, -48, -30, 96, 60); ctx.restore(); }
function blackCard(t, T, dark = 0) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1080, 1920); if (t < dark) return;
  ctx.save(); ctx.globalAlpha = ease(t, dark, dark + .3); ctx.textAlign = 'center'; ctx.font = '800 64px Unb'; ctx.fillStyle = '#fff'; ctx.fillText('FINAL EPISODE', 540, 920); ctx.font = '600 44px Unb'; ctx.fillStyle = '#d8b6c8'; ctx.fillText('tomorrow', 540, 1000);
  const b = Math.abs(Math.sin(t * 1.3)) > .08 ? 1 : .1; ctx.fillStyle = '#f4f8ff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 30; [-1, 1].forEach(s => { ctx.beginPath(); ctx.ellipse(540 + s * 45, 760, 30, 13 * b, s * -.15, 0, 7); ctx.fill(); }); ctx.restore(); }
// D. «Next time… without them.» — тени поворачиваются: «What the f—» → РЕЗКО в чёрное
S.XD = (t, T) => { hideAll(); const m1 = lt('m1'), m2 = lt('m2'), wf = lt('wf1');
  const back = ease(t, .2, .8, sm), glance = ease(t, m2 - .2, m2 + .2);
  nightDoor(1); put(hero, DX2 - .6, -1.3, Math.PI / 2 - .3, { ...POSE.stand, lean: (1 - back) * .35 }, t, { expr: t > m2 + .6 ? 'happy' : 'surprised', smile: t > m2 + .6 ? 1 : .2, lookX: .7, wide: t < m1 });
  put(mia, DX2 + .1, -1.8 - back * .15, -Math.PI / 2 + .4, { ...POSE.stand, aL: [.4, .1, 1.6], aR: [.3, -.2, 1.2], headY: glance * 1.1 }, t, { expr: 'happy', smile: 1, lookX: glance > .5 ? .9 : -.7, mouth: talkG(T, 'm1', 'm2') }, .2, 8);
  const turn = ease(t, wf - .35, wf - .05);
  applyPose(shade, t > wf - .3 ? { ...POSE.stand, aL: [.3, .9, 1.4], aR: [.3, -.9, 1.4], lean: -.1 } : { ...POSE.stand, lean: .15 * (1 - back) }, t, { mood: t > m2 + .3 ? 'wide' : 'happy', look: 1 }, 3);
  applyPose(miaSh, t > wf - .3 ? { ...POSE.stand, aL: [.3, .9, 1.4], aR: [.3, -.9, 1.4], lean: -.1 } : { ...POSE.stand, headY: glance * 1.1 }, t, { mood: t > m2 + .3 ? 'wide' : 'happy', look: -1 }, 7);
  placeShade(shade, { x: DX2 - .8, z: WN + .03, rise: 1, scale: 1.3, turn: lerp(Math.PI / 2, 0, turn), op: 1 }); shade.holder.position.y = .1;
  placeShade(miaSh, { x: DX2 + .2, z: WN + .07, rise: 1, scale: 1.3, turn: lerp(-Math.PI / 2, 0, turn), op: 1 }); miaSh.holder.position.y = .3;
  const push = ease(t, wf - .4, wf + .2, sm); const [jx, jy] = hh(t, .015);
  cam(lerp(DX2 - .1, DX2 - .3, push) + jx, lerp(1.3, 1.6, push) + jy, lerp(3.8, 2.6, push), lerp(DX2 - .15, DX2 - .3, push), lerp(1.15, 1.55, push), -1.8, 34);
  FX = { fy: .45, fw: .3, blur: 6, bloom: .45, warm: -.02 };
  return () => drawLines(T, { m1: { y: 1480 }, m2: { y: 1480 }, wf1: { y: 420, size: 130, hold: .02 } });
};
S.KD = (t, T) => { useSet('night'); hideAll(); FX = { skip: true }; return () => blackCard(t, T, .6); };
// E. Соседи всё видели: аплодисменты с балконов, телефоны; вирусное видео — «Oh no. Not again.»
const neighbors = [[DX2 - 1.0, 4.3 - .75, 1], [DX2 + 1.0, 4.3 - .75, 2], [DX2 - 1.0, 6.4 - .75, 3], [DX2 + 1.0, 6.4 - .75, 4]].map(([x, y, i]) => { const n = makeToy({ skin: ['#f2c9ad', '#c88a64', '#e8b898', '#8a5a3a'][i - 1], hair: ['#c8c8c8', '#1a1214', '#e8b04a', '#0e0c0c'][i - 1], top: ['#6a7ab8', '#e8705a', '#3ab07a', '#c8a050'][i - 1], top2: '#333', pants: '#2a2a34', shoes: '#222', hood: false, eye: '#1a1210', blush: .3 }); n.root.position.set(x, y + .05, -1.75); n.root.scale.setScalar(.8); n.root.visible = false; night.g.add(n.root); const ph = new THREE.Group(); ph.add(mesh(G.rbox(.07, .13, .015, .01), clay('#15161e'))); const sc = mesh(G.plane(.058, .112), glow('#cfe6ff', 1.2), false, false); sc.position.z = .009; ph.add(sc); ph.position.set(0, -.04, .05); n.aR.hand.add(ph); return n; });
S.XE = (t, T) => { hideAll(); doorBase(t, { lean: 1 - ease(t, 1.0, 1.6) });
  [shade, miaSh].forEach((sh, i) => { applyPose(sh, { ...POSE.scared }, t, { mood: 'wide', look: i ? -1 : 1 }, i ? 7 : 3); placeShade(sh, { x: i ? DX2 + .2 : DX2 - .75, z: WN + (i ? .07 : .03), rise: 1, scale: 1.3, turn: i ? -Math.PI / 2 : Math.PI / 2, op: 1 }); sh.holder.position.y = i ? .3 : .1; });
  neighbors.forEach((n, i) => { n.root.visible = true; const cl = Math.max(0, Math.sin(t * 14 + i)); applyPose(n, i % 2 ? { ...POSE.stand, aR: [1.3, -.2, 1.9], aL: [.6, .3, .4] } : { ...POSE.stand, aL: [1.1, .4, 1.4 + cl * .5], aR: [1.1, -.4, 1.4 + cl * .5] }, t, { expr: 'happy', smile: 1, mouth: .5 }, 40 + i); });
  const up = ease(t, .3, 1.8, sm), down = ease(t, 2.9, 3.3, sm); const [jx, jy] = hh(t, .02);
  cam(lerp(DX2, DX2 - .3, down) + jx, lerp(lerp(1.3, 3.2, up), 1.3, down) + jy, lerp(lerp(3.8, 7.0, up), 3.0, down), lerp(DX2 - .1, DX2 - .6, down), lerp(lerp(1.15, 3.6, up), 1.0, down), -1.8, lerp(34, 40, up * (1 - down)));
  FX = { fy: .45, fw: .4, blur: 5, bloom: .45, warm: -.02 };
  return () => { if (t > 1.4 && t < 3.2) { ctx.save(); ctx.globalAlpha = ease(t, 1.4, 1.7) * (1 - ease(t, 2.9, 3.2)); const x = 540, y = 1250, w = 520, h = 300; ctx.fillStyle = '#111'; rr(x - w / 2 - 14, y - h / 2 - 14, w + 28, h + 28, 30); ctx.fill(); ctx.fillStyle = '#1e1a2e'; rr(x - w / 2, y - h / 2, w, h, 20); ctx.fill();
      ctx.fillStyle = '#07060c'; ctx.beginPath(); ctx.arc(x - 40, y - 20, 34, 0, 7); ctx.arc(x + 40, y - 20, 34, 0, 7); ctx.fill(); ctx.fillStyle = '#ff4a8a'; heart(x, y - 80, 20); ctx.fillStyle = '#fff'; ctx.font = '800 30px Unb'; ctx.textAlign = 'center'; ctx.fillText('SHADOWS KISSING 🔥', x, y + 70); ctx.font = '600 26px Unb'; ctx.fillStyle = '#ffd36a'; ctx.fillText('2.1M views · 3 min ago', x, y + 110); ctx.restore(); }
    drawLines(T, { nn1: { y: 1500, size: 80 } }); };
};
S.KE = S.KD;
// F. Помада: у тени Sam на щеке след поцелуя тени Mia. Утром — не оттирается
S.XF = (t, T) => { hideAll(); const lp2 = lt('lp2'), lp1 = lt('lp1'), MORN = lp2 + DURS.lp2 + .5;
  if (t < MORN) { const run = ease(t, .3, 1.3, sm); doorBase(t, { lean: 1 - ease(t, .1, .5), miaGone: run > .95 });
    if (run < .95) put(mia, lerp(DX2 + .1, DX2, run), lerp(-1.8, -2.08, run), lerp(-Math.PI / 2 + .4, Math.PI, ease(t, .3, .5)), walk(run * 3, .5), t, { expr: 'happy', smile: 1 }, .2, 8);
    applyPose(miaSh, walk(run * 3, .5), t, { mood: 'happy', look: -1 }, 7); placeShade(miaSh, { x: lerp(DX2 + .2, DX2, run), z: WN + .07, rise: 1, scale: 1.3, turn: 0, op: 1 - run }); miaSh.holder.position.y = .3;
    applyPose(shade, { ...POSE.stand, aL: [.6, .5, 2.4], headZ: .2 + Math.sin(t * 3) * .1, hipsZ: .1 }, t, { mood: 'happy', look: 1, open: .4 }, 3); placeShade(shade, { x: DX2 - .8, z: WN + .03, rise: 1, scale: 1.3, turn: 0, op: 1 }); shade.holder.position.y = .1;
    const push = ease(t, 1.4, 2.2, sm); const [jx, jy] = hh(t, .015); cam(lerp(DX2 - .1, DX2 - .75, push) + jx, lerp(1.3, 1.85, push) + jy, lerp(3.8, 2.0, push), lerp(DX2 - .15, DX2 - .78, push), lerp(1.15, 1.75, push), -2.0, 34);
    FX = { fy: .4, fw: .32, blur: 6, bloom: .45, warm: -.02 };
    return () => { if (t > .2) kissMark(shade, t); heartsFloat(t, 540, 900, .5, 400, 8); drawLines(T, { lp2: { y: 1480, size: 76, n: 18 } }); }; }
  // утро, коридор: Sam яростно трёт стену губкой — след на щеке тени не сходит
  useSet('hall'); hall.paint(() => {}); const u = t - MORN; const scrub = Math.sin(t * 18);
  put(hero, .05, -1.05, Math.PI, { ...POSE.stand, aR: [1.6, -.2 + scrub * .3, .3], aL: [.3, .3, .4], lean: .1 }, t, { expr: 'angry', mouth: talkG(T, 'lp1') }, 0, 1);
  applyPose(shade, { ...POSE.stand, aL: [.6, .5, 2.4], headZ: .2, hipsZ: .1 }, t, { mood: 'happy', look: 1, open: .4 }, 3); placeShade(shade, { x: .45, z: -1.47, rise: 1, scale: 1.1, turn: 0, op: 1 }); shade.holder.position.y = 0;
  const [jx, jy] = hh(t, .02); cam(.5 + jx, 1.4 + jy, lerp(3.6, 3.2, ease(u, 0, 2)), .3, 1.25, -1.4, 34);
  FX = { fy: .4, fw: .3, blur: 6, warm: .08, bloom: .15 };
  return () => { if (u < .5) { ctx.fillStyle = `rgba(255,255,255,${1 - u * 2})`; ctx.fillRect(0, 0, 1080, 1920); }
    kissMark(shade, t); ctx.save(); ctx.font = '700 60px Cav'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff6e0'; ctx.strokeStyle = '#140a1e'; ctx.lineWidth = 10; ctx.strokeText('next morning', 540, 330); ctx.fillText('next morning', 540, 330); ctx.restore();
    for (let i = 0; i < 6; i++) { const ph = (t * 1.5 + i / 6) % 1; ctx.save(); ctx.globalAlpha = (1 - ph) * .7; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(560 + (h1(i) - .5) * 200, 1000 - ph * 200, 10 + ph * 20, 0, 7); ctx.fill(); ctx.restore(); }
    drawLines(T, { lp1: { y: 1480, size: 80 } }); };
};
S.KF = S.KD;
// G. Чужая тень: пока было темно, к Sam прилепилась тень папы Mia. Из окна: «WHERE IS MY SHADOW?!»
S.XG = (t, T) => { hideAll(); doorBase(t, { lean: 1 - ease(t, .2, .6) }); const dd1 = lt('dd1'), dd2 = lt('dd2');
  const turnD = ease(t, dd1 + DURS.dd1 + .2, dd1 + DURS.dd1 + 1.0, sm), knuck = t > dd1 + DURS.dd1 + 1.0 ? Math.sin(t * 10) * .3 : 0;
  applyPose(dadSh, { ...POSE.stand, aL: [1.0, .5, 2.0 + knuck], aR: [1.0, -.5, 2.0 - knuck], lean: .05 }, t, { mood: turnD > .5 ? 'angry' : 'calm', look: 1 }, 33);
  placeShade(dadSh, { x: DX2 - .3, z: WN + .1, rise: 1, scale: 1.6, turn: lerp(Math.PI / 2, 0, turnD), op: 1 }); dadSh.holder.position.y = .05; dadSh.holder.visible = true;
  applyPose(miaSh, { ...POSE.scared }, t, { mood: 'wide', look: -1 }, 7); placeShade(miaSh, { x: DX2 + .5, z: WN + .07, rise: 1, scale: 1.3, turn: -Math.PI / 2, op: 1 }); miaSh.holder.position.y = .3;
  const win = ease(t, dd1 - .3, dd1); const [jx, jy] = hh(t, .02);
  cam(DX2 - .25 + jx, 1.75 + jy, lerp(4.8, 4.2, ease(t, 0, 6)), DX2 - .25, 1.65, -1.8, 36);
  FX = { fy: .4, fw: .35, blur: 6, bloom: .5, warm: -.02 };
  return () => { if (win > 0) { const [x, y] = toScreen(3.6, 2.4, -2.05); ctx.save(); ctx.globalAlpha = win * (.7 + .3 * Math.sin(t * 25)); const g = ctx.createRadialGradient(x, y, 10, x, y, 220); g.addColorStop(0, 'rgba(255,220,150,.9)'); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(x - 260, y - 260, 520, 520); ctx.restore(); }
    drawLines(T, { dd1: { y: 400, size: 76, n: 16 }, dd2: { y: 1480, size: 90 } }); };
};
S.KG = S.KD;

// ===== КЛИФФХЭНГЕРЫ v3: ставка + вопрос зрителю =====
// N. «Next time… without them.» → тени переглядываются → заставка, которую «пишут» тени
S.XN = (t, T) => { hideAll(); const m1 = lt('m1'), m2 = lt('m2'), GO = m2 + DURS.m2 + .2;
  const back = ease(t, .2, .8, sm), glance = ease(t, m2 - .2, m2 + .2) * (1 - ease(t, GO, GO + .3)), goIn = ease(t, GO, GO + .9, sm);
  nightDoor(1); put(hero, DX2 - .6, -1.3, Math.PI / 2 - .3, t > GO + 1.0 ? { ...POSE.stand, aL: [.3, .3, .5], aR: [0, -2.6, .3] } : { ...POSE.stand, lean: (1 - back) * .35 }, t, { expr: t > m2 + .5 ? 'happy' : 'surprised', smile: t > m2 + .5 ? 1 : .2, lookX: .7 });
  if (goIn < .95) put(mia, lerp(DX2 + .1, DX2, goIn), lerp(-1.95, -2.08, goIn), lerp(-Math.PI / 2 + .4, Math.PI, ease(t, GO, GO + .3)), goIn > 0 ? walk(goIn * 2) : { ...POSE.stand, aL: [.4, .1, 1.6], aR: [.3, -.2, 1.2], headY: glance * 1.1 }, t, { expr: 'happy', smile: 1, lookX: glance > .5 ? .9 : -.7, mouth: talkG(T, 'm1', 'm2') }, .2, 8);
  // тени: остаются на стене (тень Mia тоже — её хозяйка у двери), медленно переглядываются, глаза сужаются
  const look = ease(t, GO + .9, GO + 1.4); const sly = t > GO + 1.6;
  applyPose(shade, { ...POSE.stand, headY: look * .6 }, t, { mood: sly ? 'sly' : t > m2 + .3 ? 'wide' : 'happy', look: 1, open: sly ? .5 : 1 }, 3);
  applyPose(miaSh, { ...POSE.stand, headY: -look * .6 }, t, { mood: sly ? 'sly' : t > m2 + .3 ? 'wide' : 'happy', look: -1, open: sly ? .5 : 1 }, 7);
  placeShade(shade, { x: DX2 - .8, z: WN + .03, rise: 1, scale: 1.3, turn: Math.PI / 2 * (1 - look * .3), op: 1 }); shade.holder.position.y = .1;
  placeShade(miaSh, { x: DX2 - .25, z: WN + .07, rise: 1, scale: 1.3, turn: -Math.PI / 2 * (1 - look * .3), op: 1 }); miaSh.holder.position.y = .1;
  const push = ease(t, GO + .8, GO + 2.0, sm); const [jx, jy] = hh(t, .015);
  cam(lerp(DX2 - .1, DX2 - .52, push) + jx, lerp(1.3, 1.85, push) + jy, lerp(3.8, 2.3, push), lerp(DX2 - .15, DX2 - .52, push), lerp(1.15, 1.75, push), -1.8, 34);
  FX = { fy: lerp(.45, .35, push), fw: .3, blur: 6, bloom: .45, warm: -.02 };
  return () => { drawLines(T, { m1: { y: 1480 }, m2: { y: 1480 } }); if (t > GO + 1.6) { ctx.fillStyle = `rgba(0,0,0,${ease(t, SHOTS[0][1] - .4, SHOTS[0][1])})`; ctx.fillRect(0, 0, 1080, 1920); } };
};
// заставка: темнота, глаза теней; тени «пишут» мелом FINAL EPISODE; «Without us? …Cute.»; NO SHADOWS ALLOWED → перечёркнуто тенью; вопрос зрителю
S.KN = (t, T) => { useSet('night'); hideAll(); FX = { skip: true }; const cw = lt('cw2');
  return () => { ctx.fillStyle = '#05040a'; ctx.fillRect(0, 0, 1080, 1920);
    const eyes = (x, y, k, sly) => { const b = Math.abs(Math.sin(t * 1.2 + x)) > .06 ? 1 : .1; ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#f4f8ff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 30; [-1, 1].forEach(s => { ctx.beginPath(); ctx.ellipse(x + s * 46, y, 32, (sly ? 7 : 14) * b, s * (sly ? .25 : -.15), 0, 7); ctx.fill(); }); ctx.restore(); };
    const sly = t > cw + .9; eyes(380, 640, ease(t, .1, .5), sly); eyes(700, 640, ease(t, .3, .7), sly);
    // мел: FINAL EPISODE проявляется слева направо
    const wr = ease(t, .4, 1.4); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 160 + wr * 800, 1920); ctx.clip(); ctx.font = '700 120px Cav'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff6e8'; ctx.shadowColor = 'rgba(255,255,255,.4)'; ctx.shadowBlur = 12; ctx.fillText('Final Episode', 540, 900); ctx.restore();
    const ns = ease(t, cw + 1.2, cw + 1.5, back); if (ns > 0) { ctx.save(); ctx.translate(540, 1080); ctx.rotate(-.05); ctx.scale(ns, ns); ctx.textAlign = 'center'; ctx.font = '900 76px Unb'; ctx.fillStyle = '#ff3d5a'; ctx.fillText('NO SHADOWS', 0, 0); ctx.fillText('ALLOWED', 0, 84); ctx.restore(); }
    // тень-рука перечёркивает табличку
    const sc = ease(t, cw + 2.0, cw + 2.4); if (sc > 0) { ctx.save(); ctx.strokeStyle = '#000'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(240, 1150); ctx.lineTo(240 + 600 * sc, 990); ctx.stroke(); ctx.restore(); }
    drawLines(T, { cw2: { y: 470, size: 92 } });
    narr(t, cw + 2.5, 99, 'Can Sam do it ALONE?', { y: 1380, size: 70, n: 16, accent: ['alone?'] });
    narr(t, cw + 3.1, 99, 'Comment below', { y: 1560, size: 52, n: 20, accent: ['comment'] }); };
};
// O. «Бывший»: к тени Mia подкатывает накачанная тень; «Hands off my girl, shorty.» — «Sam. Hold my hat.»
const EXINK = new THREE.MeshBasicMaterial({ color: '#3a0710', transparent: true, opacity: .95 });
const exSh = makeShade(); scene.add(exSh.holder); exSh.holder.visible = false; { exSh.spine.scale.set(1.5, 1.1, 1.3); [exSh.aL, exSh.aR].forEach(a => a.sh.scale.set(1.5, 1, 1.5)); for (let k = 0; k < 5; k++) { const sp = mesh(new THREE.ConeGeometry(.05, .16, 8), ink, false, false); sp.position.set(-.16 + k * .08, .24, 0); sp.rotation.z = (k - 2) * .25; exSh.head.add(sp); } }
S.XO = (t, T) => { hideAll(); doorBase(t, { lean: 1 - ease(t, .1, .6) }); const ms = lt('ms1'), ex = lt('ex1'), sh = lt('sh1');
  const slide = ease(t, .6, 1.6, sm); exSh.holder.visible = true;
  applyPose(exSh, t < 1.6 ? walk(slide * 4, .2) : { ...POSE.stand, aR: [.3, -1.4, .3], aL: [1.0, .6, 2.0], lean: -.05, headX: -.15 }, t, { mood: 'sly', look: -1 }, 51);
  placeShade(exSh, { x: lerp(DX2 + 2.2, DX2 + .55, slide), z: WN + .08, rise: 1, scale: 1.55, turn: t < 1.6 ? -Math.PI / 2 : 0, op: 1 }); exSh.holder.position.y = .05;
  applyPose(miaSh, { ...POSE.stand, aL: [.2, .3, .5], headZ: .15 }, t, { mood: t > ms ? 'sad' : 'wide', look: 1 }, 7); placeShade(miaSh, { x: DX2 + .2, z: WN + .07, rise: 1, scale: 1.3, turn: 0, op: 1 }); miaSh.holder.position.y = .3;
  const hatOff = t > sh + .4; hat.visible = hatOff; hat.scale.setScalar(1); 
  applyPose(shade, t > sh ? keys(t, [[sh, POSE.stand], [sh + .4, { ...POSE.stand, aR: [0, -2.8, 1.6] }], [sh + .9, { ...POSE.stand, aR: [1.4, -.3, .2], aL: [.9, .5, 2.2] }]]) : t > ex ? { ...POSE.stand, aL: [.9, .5, 2.1], aR: [.9, -.5, 2.1], lean: .1 } : { ...POSE.stand }, t, { mood: t > ex ? 'angry' : 'wide', look: 1 }, 3);
  placeShade(shade, { x: DX2 - .8, z: WN + .03, rise: 1, scale: 1.3, turn: t > ex ? 0 : Math.PI / 2, op: 1 }); shade.holder.position.y = .1;
  const [jx, jy] = hh(t, .02); const cl = ease(t, sh - .3, sh + .2, sm);
  cam(lerp(DX2 - .05, DX2 - .7, cl) + jx, lerp(1.55, 1.7, cl) + jy, lerp(4.6, 2.9, cl), lerp(DX2 - .05, DX2 - .75, cl), lerp(1.5, 1.55, cl), -1.8, 36);
  FX = { fy: .4, fw: .35, blur: 6, bloom: .45, warm: -.02 };
  return () => { if (t > ex - .2 && t < sh) { const p = wpos(exSh.head); const [x, y] = toScreen(p.x, p.y, p.z); ctx.save(); ctx.globalAlpha = .9; ctx.font = '900 60px Unb'; ctx.fillStyle = '#ff3d5a'; ctx.textAlign = 'center'; ctx.fillText('💪', x + 130, y - 40); ctx.restore(); }
    drawLines(T, { ms1: { y: 400, n: 18 }, ex1: { y: 1440, size: 76, n: 16 }, sh1: { y: 400, size: 100 } }); };
};
S.KO = (t, T) => { useSet('night'); hideAll(); FX = { skip: true };
  return () => { ctx.fillStyle = '#05040a'; ctx.fillRect(0, 0, 1080, 1920); const k = ease(t, .1, .35, back);
    ctx.save(); ctx.translate(540, 820); ctx.scale(k, k); ctx.rotate(-.06); ctx.textAlign = 'center'; ctx.font = '900 120px Unb'; ctx.fillStyle = '#ff3d5a'; ctx.shadowColor = '#ff3d5a'; ctx.shadowBlur = 40; ctx.fillText('SHADOW', 0, 0); ctx.fillText('FIGHT', 0, 130); ctx.restore();
    ctx.save(); ctx.globalAlpha = ease(t, .4, .7); ctx.textAlign = 'center'; ctx.font = '600 42px Unb'; ctx.fillStyle = '#d8b6c8'; ctx.fillText('FINAL EPISODE · tomorrow', 540, 1080); ctx.restore();
    narr(t, .8, 99, 'Team Shadow or Team Ex?', { y: 1330, size: 64, n: 14, accent: ['shadow', 'ex?'] }); narr(t, 1.6, 99, 'Comment below', { y: 1560, size: 52, n: 20, accent: ['comment'] }); };
};
// P. «Тени сбежали»: утро — на стене пусто, записка; Mia звонит: «our shadows eloped»; рука Sam просвечивает, таймер до заката
S.XP = (t, T) => { useSet('hall'); hideAll(); const mp = lt('mp1'), sp = lt('sp1'); phone2.visible = t > mp - .6;
  hall.paint(c => { c.save(); c.translate(400, 330); c.rotate(-.05); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-170, -100, 350, 230); c.fillStyle = '#fbf3e2'; c.fillRect(-180, -112, 350, 230); c.fillStyle = '#0b0a12'; c.textAlign = 'center'; c.font = '700 40px Cav'; c.fillText('Ran away with her.', -5, -50); c.fillText('Back by sunset.', -5, 0); c.fillStyle = '#e8333f'; c.font = '700 44px Cav'; c.fillText('Probably. ♥', -5, 56); c.restore(); });
  const fade = ease(t, sp + .6, sp + 2.4); setFade(hero, 1 - fade * .5, 1 - fade * .45, false);
  put(hero, -.55, .55, .35, keys(t, [[0, { ...POSE.stand, aR: [1.3, -.3, 2.3] }], [1.0, { ...POSE.stand, aR: [1.3, -.3, 2.3], headY: .3, headX: -.2 }], [mp - .5, { ...POSE.phone, aR: [1.3, -.3, 2.4], headX: .1 }], [sp, { ...POSE.scared, aR: [1.3, -.3, 2.4] }], [sp + .9, { ...POSE.stand, aL: [1.2, .2, 1.0], headX: .4 }]]), t, { expr: t > sp - .2 ? 'scared' : t > 1.0 ? 'surprised' : 'calm', wide: t > 1.0, mouth: talkG(T, 'sp1'), lookY: t > sp + .9 ? -.8 : .8, lookX: .4 });
  const [jx, jy] = hh(t, .02); const cl = ease(t, sp + .8, sp + 1.5, sm);
  cam(lerp(.1, -.75, cl) + jx, lerp(1.5, 1.05, cl) + jy, lerp(4.8, 1.9, cl), lerp(0, -.6, cl), lerp(1.35, .85, cl), lerp(-1.4, .4, cl), 34);
  FX = { fy: .42, fw: .3, blur: 6, warm: .08, bloom: .15 };
  return () => { if (t > 1.0 && t < 2.4) { ctx.save(); ctx.globalAlpha = ease(t, 1.0, 1.3) * (1 - ease(t, 2.1, 2.4)); ctx.font = '800 54px Unb'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd36a'; ctx.strokeStyle = '#140a1e'; ctx.lineWidth = 10; ctx.strokeText('…wait. Where’s my shadow?', 540, 1500); ctx.fillText('…wait. Where’s my shadow?', 540, 1500); ctx.restore(); }
    if (t > sp + .6) { const k = ease(t, sp + .6, sp + .9, back); const left = Math.max(0, 9 * 3600 + 12 * 60 - (t - sp - .6) * 37); const hh2 = String(Math.floor(left / 3600)).padStart(2, '0'), mm = String(Math.floor(left / 60) % 60).padStart(2, '0'), ss = String(Math.floor(left) % 60).padStart(2, '0');
      ctx.save(); ctx.translate(540, 360); ctx.scale(k, k); ctx.fillStyle = 'rgba(20,10,30,.8)'; rr(-330, -70, 660, 140, 30); ctx.fill(); ctx.strokeStyle = '#ffb84a'; ctx.lineWidth = 6; rr(-330, -70, 660, 140, 30); ctx.stroke(); ctx.textAlign = 'center'; ctx.font = '600 28px Unb'; ctx.fillStyle = '#ffb84a'; ctx.fillText('TILL SUNSET', 0, -22); ctx.font = '900 64px Unb'; ctx.fillStyle = '#fff'; ctx.fillText(`${hh2}:${mm}:${ss}`, 0, 46); ctx.restore(); }
    drawLines(T, { mp1: { y: 1480, n: 18 }, sp1: { y: 1480, size: 96 } }); };
};
S.KP = (t, T) => { useSet('night'); hideAll(); FX = { skip: true };
  return () => { const g = ctx.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#2a0e18'); g.addColorStop(1, '#05040a'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
    const sun = 560 + t * 40; ctx.save(); ctx.fillStyle = '#ff8a4a'; ctx.shadowColor = '#ffb070'; ctx.shadowBlur = 80; ctx.beginPath(); ctx.arc(540, sun, 130, Math.PI, 0); ctx.fill(); ctx.restore(); ctx.fillStyle = '#05040a'; ctx.fillRect(0, 560, 1080, 300);
    ctx.save(); ctx.globalAlpha = ease(t, .2, .5); ctx.textAlign = 'center'; ctx.font = '900 92px Unb'; ctx.fillStyle = '#fff'; ctx.fillText('TILL SUNSET', 540, 960); ctx.font = '600 42px Unb'; ctx.fillStyle = '#d8b6c8'; ctx.fillText('FINAL EPISODE · tomorrow', 540, 1040); ctx.restore();
    narr(t, .7, 99, 'Will they find them in time?', { y: 1330, size: 62, n: 16, accent: ['time?'] }); narr(t, 1.5, 99, 'Comment below', { y: 1560, size: 52, n: 20, accent: ['comment'] }); };
};

// ===== SHADOW FIGHT (части R/RE): темнота → бас и фары лоурайдера → Брэд (бывший Mia) → его тень уводит тень Mia (Mia тает)
// → тень Sam перестаёт удирать (как в 1-й серии) → «Hold my hat» → бой теней на закате (дань играм-файтингам с тенями) → стоп-кадр
const at = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
const car = new THREE.Group(), carBody = new THREE.Group(); car.add(carBody); const wheels = [];
{ const red = clay('#d0182e', { roughness: .2, metalness: .35 }), chrome = clay('#eef1f8', { roughness: .1, metalness: 1 }), tyre = clay('#141418', { roughness: .9 }),
    glass = clay('#0b1322', { roughness: .04, metalness: .7 }), white = clay('#f4efe6', { roughness: .35 }), dark = clay('#0a0a0e', { roughness: .6 }), B = carBody;
  B.add(at(mesh(G.rbox(2.3, .36, 1.02, .15), red), 0, .42, 0));                       // кузов
  B.add(at(mesh(G.rbox(.8, .1, .9, .05), red), -.72, .62, 0));                         // капот
  B.add(at(mesh(G.rbox(.5, .08, .92, .04), red), .86, .62, 0));                        // багажник
  B.add(at(mesh(G.rbox(1.05, .38, .9, .17), red), .14, .8, 0));                        // кабина
  B.add(at(mesh(G.rbox(.98, .07, .88, .035), white), .16, 1.0, 0));                    // белая крыша
  B.add(at(mesh(G.rbox(.04, .36, .8, .02), glass), -.39, .81, 0, 0, 0, -.55));         // лобовое
  B.add(at(mesh(G.rbox(.04, .3, .8, .02), glass), .68, .8, 0, 0, 0, .6));              // заднее
  [-1, 1].forEach(s => { B.add(at(mesh(G.rbox(.3, .25, .02, .01), glass), .47, .83, s * .455));                // заднее боковое
    B.add(at(mesh(G.rbox(2.05, .045, .02, .01), white), 0, .5, s * .515));                                  // полоса
    B.add(at(mesh(G.rbox(1.1, .02, .02, .01), chrome), -.1, .58, s * .515));                                // молдинг
    B.add(at(mesh(G.sph(.05, 12), chrome), -.36, .72, s * .5));                                             // зеркало
    const ring = at(mesh(G.cyl(.095, .095, .05, 20), chrome), -1.15, .5, s * .34, 0, 0, Math.PI / 2); B.add(ring);
    B.add(at(mesh(G.rbox(.03, .08, .2, .02), glow('#ff2238', 2.2), false, false), 1.16, .52, s * .34)); });  // стопы
  B.add(at(mesh(G.rbox(.12, .13, 1.1, .05), chrome), -1.19, .32, 0)); B.add(at(mesh(G.rbox(.12, .13, 1.1, .05), chrome), 1.19, .32, 0)); // бамперы
  B.add(at(mesh(G.rbox(.04, .17, .5, .02), dark), -1.165, .48, 0)); [.42, .48, .54].forEach(y => B.add(at(mesh(G.rbox(.05, .014, .5, .005), chrome), -1.17, y, 0)));
  B.add(at(mesh(G.cyl(.035, .035, .2, 10), chrome), 1.25, .24, .3, 0, 0, Math.PI / 2));   // выхлоп
  B.add(at(mesh(G.rbox(.4, .3, .7, .08), dark), .25, .62, 0));                            // сиденье (видно в открытую дверь)
  // пушистые кубики на зеркале — видно сквозь боковое окно
  [-.04, .05].forEach((dz, i) => { const d = at(mesh(G.rbox(.07, .07, .07, .02), clay('#ff7ac0')), -.22, .74 - i * .03, dz, .3 * i, .5, .2); B.add(d); });
  car.userData.lights = [-1, 1].map(s => { const b = mesh(G.sph(.075, 14), glow('#fff6dc', 3), false, false); b.position.set(-1.17, .5, s * .34); B.add(b); return b; });
  const door = new THREE.Group(); door.position.set(-.33, 0, .5); door.add(at(mesh(G.rbox(.64, .4, .045, .03), red), .32, .45, 0)); door.add(at(mesh(G.rbox(.56, .25, .02, .01), glass), .33, .83, 0));
  door.add(at(mesh(G.rbox(.62, .045, .03, .01), white), .32, .5, .02)); door.add(at(mesh(G.rbox(.1, .025, .03, .01), chrome), .5, .58, .035)); B.add(door); car.userData.door = door;
  [-.74, .74].forEach(x => [-.47, .47].forEach(z => { const w = new THREE.Group(); w.position.set(x, .22, z); w.add(at(mesh(G.cyl(.22, .22, .18, 26), tyre), 0, 0, 0, Math.PI / 2));
    w.add(at(mesh(G.cyl(.14, .14, .19, 20), chrome), 0, 0, 0, Math.PI / 2)); [0, 1, 2].forEach(k => w.add(at(mesh(G.rbox(.24, .03, .2, .01), chrome), 0, 0, 0, 0, 0, k * Math.PI / 3)));
    car.add(w); wheels.push(w); }));
  car.traverse(o => { if (o.isMesh) o.castShadow = true; }); car.visible = false; night.g.add(car); }
// Брэд: широкий, кожанка нараспашку, белая майка, цепь, кок, очки ночью, квадратная челюсть, зубочистка
const exMan = makeToy({ skin: '#e6ad8a', hair: '#141016', top: '#231c22', top2: '#f4f2ee', pants: '#2b3a5c', shoes: '#121212', hood: false, eye: '#1a1210', blush: .05 });
{ const X = exMan, lth = clay('#231c22', { roughness: .35, metalness: .15 }), gold = clay('#ffc23a', { roughness: .2, metalness: 1 }), hairM = clay('#141016', { roughness: .25 }), blk = clay('#050505', { roughness: .05, metalness: .6 });
  X.root.scale.setScalar(1.45); X.spine.scale.set(1.38, 1.05, 1.2); [X.aL, X.aR].forEach(a => a.sh.scale.set(1.45, 1.05, 1.45)); [X.lL, X.lR].forEach(l => l.hp.scale.set(1.2, 1, 1.2));
  X.spine.add(at(mesh(G.rbox(.13, .22, .02, .01), clay('#f4f2ee')), 0, .24, .128));                                   // майка в вырезе
  [-1, 1].forEach(s => { X.spine.add(at(mesh(G.rbox(.07, .26, .03, .015), lth), s * .085, .24, .13, 0, 0, s * .18));    // лацканы
    X.spine.add(at(mesh(G.rbox(.1, .09, .03, .015), lth), s * .1, .41, .06, -.4, 0, s * .5)); });                     // поднятый воротник
  X.spine.add(at(mesh(new THREE.TorusGeometry(.085, .012, 8, 28), gold), 0, .33, .1, 1.25));                           // цепь
  X.head.add(at(mesh(G.sph(.15, 20), hairM), 0, .21, .1, 0, 0, 0)); X.head.children.at(-1).scale.set(1.15, .75, 1.35); // кок
  X.head.add(at(mesh(G.sph(.12, 16), clay('#e6ad8a')), 0, -.13, .1)); X.head.children.at(-1).scale.set(1.35, .55, .8); // челюсть
  [-1, 1].forEach(s => X.head.add(at(mesh(G.rbox(.12, .075, .03, .025), blk), s * .078, .025, .228)));                // очки
  X.head.add(at(mesh(G.rbox(.05, .015, .02, .005), blk), 0, .04, .235));
  X.head.add(at(mesh(G.cyl(.006, .006, .11, 6), clay('#e8d2a0')), .05, -.1, .24, 0, 0, 1.25));                         // зубочистка
  X.root.traverse(o => { if (o.isMesh) o.castShadow = false; }); X.root.visible = false; night.g.add(X.root); }
// его тень — с коком и красными глазами
{ exSh.head.children.filter(o => o.geometry && o.geometry.type === 'ConeGeometry').forEach(o => o.visible = false);
  const pomp = mesh(G.sph(.15, 16), ink, false, false); pomp.position.set(0, .21, .1); pomp.scale.set(1.15, .75, 1.35); exSh.head.add(pomp);
  exSh.eyes.forEach(e => e.children.forEach(c => c.material = glow('#ff3030', 2.2)));
  const exInk = EXINK; exSh.root.traverse(o => { if (o.isMesh && o.material.color && o.material.color.r < .1 && o.material.color.g < .1) o.material = exInk; }); }
const carFill = new THREE.PointLight('#8aa0ff', 3, 6, 1.5); night.g.add(carFill); const carKey = new THREE.PointLight('#ffb0d0', 0, 9, 1.4), brKey = new THREE.PointLight('#a8b8ff', 0, 4, 1.5); night.g.add(carKey, brKey);
const headL = new THREE.SpotLight('#fff2d8', 0, 18, .6, .45, 1.1); headL.castShadow = false; night.g.add(headL, headL.target);
const hat2 = hat.clone(); hat2.visible = false; scene.add(hat2);
const cloneA = makeShade(), cloneB = makeShade(); [cloneA, cloneB].forEach(C => { scene.add(C.holder); C.holder.visible = false; const m = new THREE.MeshBasicMaterial({ color: '#2a1050', transparent: true, opacity: .85 }); C.root.traverse(o => { if (o.isMesh && o.material.color && o.material.color.r < .1 && o.material.color.b < .1) o.material = m; }); C.eyes.forEach(e => e.children.forEach(c => c.material = glow('#d58aff', 2.4))); });
const FIGHT_POSE = { aL: [1.25, .35, 2.3], aR: [1.0, -.3, 2.5], lL: [.45, .55], lR: [-.35, .35], crouch: .07, lean: .12 };
S.XQ = (t, T) => { hideAll(); EXINK.color.set('#3a0710'); nightDoor(0, true, false); night.hyd.visible = false; mia.tail.rotation.x = .05; miaSh.tail.rotation.x = -.2; setFade(mia, 1, 1, false); car.visible = true;
  const mb = lt('mb1'), sb1 = lt('sb1'), ms = lt('ms2'), sb2 = lt('ms2') + DURS.ms2 + .25 + .45 + 1.1 + 1.3 + 1.3 + 1.3, ex1 = lt('ex1'), ex2 = lt('ex2'), sh = lt('lg1'), sb3 = lt('ex4'), sh2 = lt('sh3');
  const DO = ms + DURS.ms2 + .25, BS = DO + .45, BR = BS + 1.1, FZ0 = BR, FZ1 = FZ0 + 1.3, G0 = FZ1, G1 = G0 + 1.3;
  const tf = t > FZ0 && t < FZ1 ? FZ0 : t;                                    // стоп-кадр: всё замирает
  // ── машина: въезжает слева направо по улице, разворачивается фарами на пару, прыгает на гидравлике
  const STOP = 1.9, drive = ease(t, .4, STOP, k => 1 - Math.pow(1 - k, 2.2));
  const cx = lerp(DX2 + 7.5, DX2 + 2.5, drive), cz = lerp(2.2, .9, drive); car.position.set(cx, 0, cz); car.rotation.y = lerp(0, -.62, ease(t, 1.2, STOP));
  wheels.forEach(w => w.children.forEach(c => { if (c.geometry.type !== 'CylinderGeometry') c.rotation.z = drive * 30; }));
  const hop = t > STOP ? .2 * Math.abs(Math.sin((tf - STOP) * 7.5)) * Math.exp(-(tf - STOP) * 1.1) : 0, thump = .015 * Math.abs(Math.sin(tf * 8.4));
  carBody.position.y = hop + thump; carBody.rotation.z = Math.sin((tf - STOP) * 7.5) * hop * .5;
  car.userData.door.rotation.y = -ease(t, DO, DO + .35, back) * 1.15;
  const lit = ease(t, .45, .85); car.userData.lights.forEach(b => b.visible = lit > .3);
  const hl = wpos(car.userData.lights[0]); headL.position.copy(hl); headL.intensity = 85 * lit;
  headL.target.position.set(lerp(DX2 + 4, DX2 - .6, ease(t, .45, STOP + .2, sm)), 1.0, -2.1);
  carFill.position.set(cx + 1.0, 2.2, cz + 1.4); carFill.intensity = 2.5; night.sp.intensity = 0; carKey.position.set(cx + 1.6, 2.0, cz + 2.6); carKey.intensity = 9; hemi.intensity = .06 + .1 * lit;
  // ── Sam и Mia: щурятся в свете фар, поворачиваются к машине
  const turn = ease(t, .8, 1.3, sm), fadeM = ease(t, ex2 + .3, ex2 + 1.2) * (1 - ease(t, sh + 1.0, sh + 2.2) * .2);
  const samHat = t > sh + 1.15;
  put(hero, DX2 - .6, -1.3, lerp(Math.PI / 2 - .3, .9, turn), keys(tf, [[0, { ...POSE.stand }], [1.3, { ...POSE.stand, aR: [1.3, -.25, 2.4], lean: -.08 }], [sb1 - .1, { ...POSE.shrug, aR: [1.2, -.4, 1.6] }], [sb1 + 1.0, POSE.stand], [sb2 - .2, { ...POSE.stand, aR: [1.5, -.2, .1], lean: .15 }], [sb2 + 1.1, POSE.stand],
    [sh + .2, { ...POSE.scared }], [sh2 + .4, POSE.scared]]), tf,
    { expr: t > sb3 - .2 ? 'scared' : t > sb2 - .2 && t < sb2 + 1.2 ? 'angry' : t > 1.3 ? 'surprised' : 'calm', wide: t > 1.3, lid: t > 1.3 && t < 2.6 ? .55 : 0, lookX: t > sb2 - .3 && t < sb2 + 1.2 ? -.9 : .8, mouth: talkG(T, 'sb1', 'sb2', 'sb3') });
  put(mia, DX2 + .1, -1.8, lerp(-Math.PI / 2 + .4, .7, turn), keys(tf, [[0, POSE.stand], [1.3, { ...POSE.stand, aL: [1.3, .25, 2.4] }], [mb - .2, { ...POSE.stand, aL: [1.1, .2, 2.5], aR: [1.1, -.2, 2.5] }], [mb + 1.2, POSE.scared], [ex2 + .6, { ...POSE.stand, aR: [1.0, -.3, 1.6], headX: .4 }], [sh + .6, POSE.scared]]), tf,
    { expr: t > mb - .2 ? 'scared' : 'surprised', wide: true, lookX: t > ex2 + .5 && t < sh ? .3 : .8, lookY: t > ex2 + .5 && t < sh ? -.7 : 0, mouth: talkG(T, 'mb1') }, .2, 8);
  if (fadeM > .01) setFade({ root: mia.aR.el }, 1 - fadeM, 1 - fadeM * .8, false);
  // ── тени на стене: фары справа → тени крупные и левее хозяев
  const sOp = .05 + .95 * lit;
  const sneak = ease(t, G1 - .3, sb2, sm) * (1 - ease(t, sh - .2, sh + .6, sm) * .0), brave = ease(t, sh - .3, sh + .5, sm);
  const sX = lerp(lerp(DX2 - 1.25, DX2 - 1.95, sneak), DX2 - 1.0, ease(t, sh2, sh2 + .6, sm)), sS = lerp(lerp(1.55, 1.3, ease(t, G0, G1)), 1.85, ease(t, sh2, sh2 + .6));
  const sPose = t > sh2 ? keys(tf, [[sh2, FIGHT_POSE], [sh2 + .5, { ...FIGHT_POSE, aR: [1.1, -.3, 2.6], headZ: .25 }], [sh2 + .9, { ...FIGHT_POSE, headZ: -.25 }]])
    : t > sh - .2 ? keys(tf, [[sh - .2, POSE.stand], [sh + .3, { ...POSE.stand, aR: [1.55, -.05, .05], lean: .15 }], [sb3 - .1, { ...POSE.stand, aR: [1.55, -.05, .05], lean: .15 }], [sb3 + .3, { ...POSE.stand, aL: [.3, .3, .3], aR: [.3, -.3, .3], headX: -.1 }]])
    : t > G1 - .3 && t < sb2 + .3 ? walk(sneak * 2.4, 0, { crouch: .1, lean: .25, aL: [.6, .4, 1.5], aR: [.6, -.4, 1.5] })
    : t > sb2 + .3 ? { ...POSE.scared, headY: .6 } : t > 1.3 ? { ...POSE.scared } : POSE.stand;
  applyPose(shade, sPose, tf, { mood: t > sh - .2 ? 'angry' : t > 1.0 ? 'wide' : 'calm', look: t > G1 - .3 && t < sb2 + .5 ? -1 : 1 }, 3);
  placeShade(shade, { x: sX, z: WN + .03, rise: 1, scale: sS, turn: t > sh - .2 ? Math.PI / 2 * (1 - brave) + 0 : t > G1 - .3 && t < sb2 + .3 ? -Math.PI / 2 : Math.PI / 2, op: sOp }); shade.holder.position.y = .05;
  hat.visible = false;
  // шляпа: тень снимает и бросает — Sam ловит настоящую
  hat2.visible = false; if (false) { const a = wpos(shade.head), b = wpos(hero.aR.hand), k = ease(t, sh + .55, sh + 1.15, sm);
    hat2.position.set(lerp(a.x, b.x + .02, k), lerp(a.y + .5, b.y + .12, k) + Math.sin(k * Math.PI) * .5, lerp(WN + .2, b.z, k)); hat2.rotation.set(0, k * 6, lerp(-.3, .25, k)); hat2.scale.setScalar(lerp(sS * .9, .55, k)); }
  const drag = ease(t, ex2 + .2, ex2 + 1.4, sm), hide = ease(t, ms - .2, ms + .6, sm) * (1 - drag);
  const mX = lerp(lerp(DX2 - .45, DX2 - 1.0, hide), DX2 + .15, drag);
  applyPose(miaSh, t > ex2 + .2 ? { ...POSE.reach, aR: [1.5, -.3, .1], aL: [1.2, .4, .5], lean: -.25, lL: [-.3, .2], lR: [.4, .3] } : t > ms - .2 ? { ...POSE.scared, headY: -.5 } : t > 1.3 ? POSE.scared : POSE.stand, tf,
    { mood: t > ex2 ? 'sad' : t > 1.0 ? 'wide' : 'calm', look: t > ex2 ? -1 : 1 }, 7);
  placeShade(miaSh, { x: mX, z: WN + .07, rise: 1, scale: 1.5, turn: t > ex2 + .2 ? -Math.PI / 2 : t > ms - .2 ? Math.PI / 2 : -Math.PI / 2, op: sOp }); miaSh.holder.position.y = .22;
  // ── Брэд: нога из двери → встаёт (стоп-кадр с титром) → к стене, хрустит шеей
  car.updateMatrixWorld(true); const CL = (x, y, z) => car.localToWorld(new THREE.Vector3(x, y, z)); const dp = CL(-.05, 0, 1.0), out = ease(t, BS, BR, sm), walkK = ease(t, G0, G1 - .2, sm);
  exMan.root.visible = t > BS - .1;
  if (exMan.root.visible) { const bx = lerp(dp.x, DX2 + 1.55, walkK), bz = lerp(dp.z, -.35, walkK);
    put(exMan, bx, bz, lerp(car.rotation.y, -2.0, ease(t, G0, G0 + .5, sm)), t < BR ? { ...POSE.stand, crouch: lerp(.3, 0, out), lean: lerp(.6, 0, out), lR: [lerp(1.2, 0, out), lerp(1.0, 0, out)], aL: [.3, .5, .4], aR: [.3, -.5, .4] }
      : t < G1 - .2 ? walk(walkK * 3.2, .1, { aL: [.2, .25, .5], aR: [.2, -.25, .5] })
      : t > ex2 - .1 ? { ...POSE.stand, aR: [1.4, -.2, .2 + Math.sin(t * 9) * .4 * (t < ex2 + 1.2 ? 1 : 0)], aL: [.9, .5, 2.1] }
      : { ...POSE.stand, aL: [.9, .5, 2.1], aR: [.9, -.5, 2.1], headZ: Math.sin(Math.max(0, t - G1) * 6) * .3 * (t < G1 + .9 ? 1 : 0), headX: -.1 }, tf,
      { expr: 'angry', smile: .55, mouth: 0, lid: .2 }, 0, 61); exMan.root.position.y = 0; const kp = t < FZ1 ? CL(-1.2, 1.6, 2.3) : new THREE.Vector3(bx + .6, 1.9, bz + 1.4); brKey.position.copy(kp); brKey.intensity = t < FZ1 ? 14 : 6; }
  const grow = ease(t, G0, G1, back); exSh.holder.visible = grow > .01;
  applyPose(exSh, t > sb3 - .1 && t < sb3 + DURS.ex4 + .2 ? { ...POSE.stand, aL: [.6, .6, 2.2], aR: [.6, -.6, 2.2], headX: -.35 + Math.sin(t * 16) * .08, lean: -.15 + Math.sin(t * 16) * .04 } : t > ex2 - .1 ? { ...POSE.stand, aR: [1.55, -.15, .1], aL: [.9, .5, 2.1], lean: -.1 } : t > G1 ? { ...POSE.stand, aL: [.9, .5, 2.1], aR: [.9, -.5, 2.1], headZ: Math.sin(Math.max(0, t - G1) * 6) * .3 * (t < G1 + .9 ? 1 : 0), headX: -.12 } : walk(walkK * 3.2, .1), tf, { mood: 'angry', look: -1 }, 51);
  placeShade(exSh, { x: lerp(DX2 + .9, DX2 + 1.05, drag), z: WN + .1, rise: 1, scale: lerp(.6, 2.35, grow), turn: -Math.PI / 2, op: grow > .01 ? 1 : 0 }); exSh.holder.position.y = .02;
  // ── камера: общий → двое → низко у двери (нога, подъём) → стоп-кадр → стена-гигант → Sam → стена → тень Sam → Sam → глаза
  const [jx, jy] = hh(tf, .02);
  if (t < mb - .25) cam(lerp(DX2 + 4.1, DX2 + 3.7, ease(t, 0, mb, sm)) + jx, 1.0 + jy, lerp(4.9, 4.5, ease(t, 0, mb)), DX2 + 1.0, .95, -1.2, 50);
  else if (t < DO - .1) cam(DX2 - .25 + jx, 1.45 + jy, lerp(4.4, 3.9, ease(t, mb, DO)), DX2 - .6, 1.55, -2.1, 48);
  else if (t < FZ1) { const up = ease(tf, BS + .2, BR, sm); const c = CL(-1.0, lerp(.45, .6, up), 3.1), l = CL(-.05, lerp(.75, 1.5, up), 1.0); cam(c.x, c.y, c.z, l.x, l.y, l.z, 40, -.08 * up); }
  else if (t < sb2 - .15) cam(DX2 + .3 + jx, 1.7 + jy, lerp(6.6, 6.1, ease(t, G0, sb2)), DX2 + .3, 1.9, -2.1, 52);
  else if (t < ex1 - .15) cam(DX2 + .45 + jx, 1.22 + jy, .55, DX2 - .75, 1.15, -1.4, 36);
  else if (t < sh - .15) cam(DX2 + .45 + jx, 1.7 + jy, lerp(6.6, 5.8, ease(t, ex1, sh)), DX2 + .35, 1.9, -2.1, 52);
  else if (t < sb3 - .15) { const hp = wpos(shade.head); cam(hp.x + .5 + jx, hp.y - .1 + jy, lerp(3.4, 2.9, ease(t, sh, sb3)), hp.x + .1, hp.y - .35, WN, 42); }
  else if (t < sh2 - .1) cam(DX2 + .2 + jx, 1.75 + jy, lerp(6.2, 5.6, ease(t, sb3, sh2)), DX2 + .1, 1.95, -2.1, 52);
  else { const z = ease(t, sh2, sh2 + 1.2, sm); cam(sX + .3 + jx * .5, 1.3 + jy * .5, lerp(3.8, 2.4, z), sX, 1.25, WN, 40); }
  FX = { fy: t > DO - .1 && t < FZ1 ? .5 : .42, fw: .36, blur: 5, bloom: .55, warm: -.04 };
  return () => { if (t < .5) { ctx.fillStyle = `rgba(0,0,8,${.6 - .2 * ease(t, .3, .5)})`; ctx.fillRect(0, 0, 1080, 1920); }
    if (lit > 0) car.userData.lights.forEach(b => { const p = wpos(b); const [x, y] = toScreen(p.x, p.y, p.z); if (y < -200 || y > 2100) return; const g = ctx.createRadialGradient(x, y, 3, x, y, 150); g.addColorStop(0, `rgba(255,248,220,${.95 * lit})`); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.fillRect(x - 160, y - 160, 320, 320); });
    // басы: кольца-волны от машины, пока стоит
    if (t > .7 && t < DO) { const p = car.position; const [x, y] = toScreen(p.x, .6, p.z); ctx.save(); for (let i = 0; i < 2; i++) { const k = ((tf * 1.4 + i * .5) % 1); ctx.globalAlpha = (1 - k) * .35; ctx.strokeStyle = '#ff7ab0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x, y, 80 + k * 260, 30 + k * 90, 0, 0, 7); ctx.stroke(); } ctx.restore(); }
    // стоп-кадр: представление бойца
    if (t > FZ0 && t < FZ1) { const k = (t - FZ0) / (FZ1 - FZ0), inn = ease(t, FZ0, FZ0 + .18, back);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'grayscale(.75) contrast(1.35) brightness(.9)'; ctx.drawImage(OUTC, 0, 0); ctx.restore();
      if (k < .06) { ctx.fillStyle = `rgba(255,255,255,${1 - k / .06})`; ctx.fillRect(0, 0, 1080, 1920); }
      ctx.save(); ctx.translate(lerp(-1200, 0, inn), 0); ctx.fillStyle = '#ff4a1c'; ctx.beginPath(); ctx.moveTo(0, 1190); ctx.lineTo(1080, 1060); ctx.lineTo(1080, 1330); ctx.lineTo(0, 1460); ctx.fill();
      ctx.fillStyle = '#07060c'; ctx.beginPath(); ctx.moveTo(0, 1460); ctx.lineTo(1080, 1330); ctx.lineTo(1080, 1352); ctx.lineTo(0, 1482); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(lerp(1400, 560, ease(t, FZ0 + .08, FZ0 + .3, back)), 1290); ctx.rotate(-.12); ctx.textAlign = 'center'; ctx.font = '900 210px Unb'; ctx.lineWidth = 20; ctx.strokeStyle = '#07060c'; ctx.strokeText('BRAD', 0, 0); ctx.fillStyle = '#fff'; ctx.fillText('BRAD', 0, 0); ctx.restore();
      ctx.save(); ctx.globalAlpha = ease(t, FZ0 + .35, FZ0 + .5); ctx.translate(560, 1392); ctx.rotate(-.12); ctx.textAlign = 'center'; ctx.font = '800 40px Unb'; ctx.fillStyle = '#07060c'; ctx.fillText('HER EX  ·  6′4″  ·  2 BRAIN CELLS', 0, 0); ctx.restore();
      ctx.save(); ctx.globalAlpha = ease(t, FZ0 + .55, FZ0 + .7); ctx.translate(560, 1000); ctx.rotate(-.12); ctx.textAlign = 'center'; ctx.font = '900 64px Unb'; ctx.lineWidth = 12; ctx.strokeStyle = '#07060c'; ctx.strokeText('DANGER: ★★★★★', 0, 0); ctx.fillStyle = '#ffd36a'; ctx.fillText('DANGER: ★★★★★', 0, 0); ctx.restore(); }
    // тень Mia тает вместе с хозяйкой: искры по контуру Mia
    if (fadeM > .05) { const p = wpos(mia.aR.hand); const [x, y] = toScreen(p.x, p.y, p.z); ctx.save(); for (let i = 0; i < 14; i++) { const k = (t * .8 + h1(i)) % 1; ctx.globalAlpha = (1 - k) * .9 * fadeM; ctx.fillStyle = '#d8ccff'; ctx.beginPath(); ctx.arc(x + (h1(i + 3) - .5) * 70, y + 20 - k * 160, 6, 0, 7); ctx.fill(); } ctx.restore(); }
    // глаза тени Sam загораются
    if (t > sh2 + .3) { const p = wpos(shade.head); const [x, y] = toScreen(p.x, p.y, p.z); const g = ctx.createRadialGradient(x, y, 10, x, y, 260); g.addColorStop(0, `rgba(255,190,60,${.55 * ease(t, sh2 + .3, sh2 + .8)})`); g.addColorStop(1, 'rgba(255,90,30,0)'); ctx.fillStyle = g; ctx.fillRect(x - 280, y - 280, 560, 560); }
    drawLines(T, { mb1: { y: 1500, n: 16 }, sb1: { y: 1500, n: 16 }, ms2: { y: 420, n: 16 }, sb2: { y: 1500, n: 16, size: 78 }, ex1: { y: 420, size: 92, n: 16 }, ex2: { y: 420, size: 92, n: 16 }, lg1: { y: 420, size: 100 }, ex4: { y: 420, size: 92, n: 16 }, sh3: { y: 420, size: 120 } }); };
};

// ===== арена: та же улица силуэтами на закате (слои с дымкой → глубина), бойцы — объёмные тени =====
const arena = new THREE.Group(); arena.position.set(60, 0, 0); arena.visible = false; scene.add(arena);
{ const basic = (tex, o = {}) => new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false, ...o });
  const sky = canvasTex(512, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); [[0, '#0a1e24'], [.3, '#1e4a52'], [.5, '#5a8e90'], [.64, '#a8cfc8'], [.7, '#d8eee4'], [.76, '#8ab8b0'], [1, '#3a6a6a']].forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const sx = 256, sy = 600; const sg = g.createRadialGradient(sx, sy, 10, sx, sy, 300); sg.addColorStop(0, 'rgba(250,255,245,1)'); sg.addColorStop(.3, 'rgba(235,248,235,1)'); sg.addColorStop(.33, 'rgba(200,235,225,.55)'); sg.addColorStop(1, 'rgba(160,210,200,0)'); g.fillStyle = sg; g.fillRect(0, 280, w, 640);
    g.fillStyle = 'rgba(40,80,84,.35)'; for (let i = 0; i < 5; i++) g.fillRect(0, 560 + i * 26, w, 3 + i * 2); });
  const skyM = mesh(G.plane(50, 70), basic(sky, { transparent: false }), false, false); skyM.position.set(0, 14, -24); arena.add(skyM);
  // слой: рисуем в метрах (y вверх), 64 px на метр
  const PX = 64; const layer = (z, w, h, col, draw, y = 0) => { const tx = canvasTex(Math.round(w * PX), Math.round(h * PX), (g, W2, H2) => { g.fillStyle = col; g.strokeStyle = col; g.translate(W2 / 2, H2); g.scale(PX, -PX); draw(g, w / 2, h); }); const m = mesh(G.plane(w, h), basic(tx), false, false); m.position.set(0, y + h / 2, z); arena.add(m); return m; };
  const R = (g, x, y, w, h) => g.fillRect(x, y, w, h), C = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  layer(-18, 50, 7, '#7aa8a6', (g, X, H2) => { g.beginPath(); g.moveTo(-X, 0); for (let x = -X; x <= X; x += .25) g.lineTo(x, 2.2 + Math.sin(x * .7) * .8 + Math.sin(x * 2.3) * .3); g.lineTo(X, 0); g.fill(); }, -.2);
  layer(-11, 36, 7, '#3e6e72', (g, X) => { let x = -X, i = 0; while (x < X) { const bw = .9 + h1(i) * 1.6, bh = 1.2 + h1(i + 9) * 2.6; R(g, x, 0, bw, bh); if (h1(i + 4) > .6) R(g, x + bw * .4, bh, .06, .8); x += bw; i++; }
    R(g, 3.2, 3.2, 1.0, .8); R(g, 3.3, 2.2, .08, 1.0); R(g, 4.0, 2.2, .08, 1.0); g.beginPath(); g.moveTo(3.1, 4.0); g.lineTo(3.7, 4.5); g.lineTo(4.3, 4.0); g.fill();
    const cx = -2.6, cy = 3.6; R(g, -4, 0, 3, 3.3); g.beginPath(); g.ellipse(cx, cy, .28, .38, 0, 0, 7); g.fill(); C(g, cx, cy + .48, .2); g.beginPath(); g.moveTo(cx - .17, cy + .55); g.lineTo(cx - .12, cy + .8); g.lineTo(cx - .02, cy + .62); g.moveTo(cx + .17, cy + .55); g.lineTo(cx + .12, cy + .8); g.lineTo(cx + .02, cy + .62); g.fill();
    g.lineWidth = .09; g.beginPath(); g.moveTo(cx + .2, cy - .3); g.quadraticCurveTo(cx + .7, cy - .4, cx + .6, cy + .1); g.stroke(); }, -.1);
  layer(-5.5, 26, 5, '#1c3a40', (g, X) => { R(g, -7.5, 0, 5.2, 3.6); R(g, -2.3, 0, 3.2, 2.6); R(g, 5.5, 0, 4.5, 3.9); g.beginPath(); g.moveTo(-7.7, 3.6); g.lineTo(-4.9, 4.4); g.lineTo(-2.1, 3.6); g.fill();
    g.save(); g.fillStyle = 'rgba(255,200,120,.55)'; [[-7, 2.2], [-5.6, 2.2], [-3.6, 2.2], [-7, .9], [6.1, 2.4], [7.9, 2.4]].forEach(([x, y]) => R(g, x, y, .8, .9)); g.fillStyle = 'rgba(255,210,130,.45)'; R(g, -5.3, 0, .9, 1.7); g.restore();
    R(g, 3.6, 0, .12, 3.6); g.beginPath(); g.ellipse(3.66, 3.6, .3, .14, 0, 0, 7); g.fill();
    g.lineWidth = .04; g.beginPath(); for (let x = -2.3; x <= .9; x += .1) g.lineTo(x, 2.5 - Math.sin((x + 2.3) / 3.2 * Math.PI) * .35); g.stroke(); g.save(); g.fillStyle = 'rgba(255,224,150,.95)'; for (let x = -2.2; x < .9; x += .32) C(g, x, 2.42 - Math.sin((x + 2.2) / 3.2 * Math.PI) * .35, .06); g.restore();
    // лоурайдер
    const cxr = 1.4; g.beginPath(); g.moveTo(cxr, .25); g.lineTo(cxr + 3.6, .25); g.lineTo(cxr + 3.6, .85); g.lineTo(cxr + 2.7, .9); g.lineTo(cxr + 2.3, 1.45); g.lineTo(cxr + 1.0, 1.45); g.lineTo(cxr + .7, .9); g.lineTo(cxr, .85); g.fill(); [cxr + .7, cxr + 2.9].forEach(x => C(g, x, .32, .32));
    // зрители: Sam со шляпой в руке, Mia, Брэд (руки в боки)
    const person = (x, s, f) => { g.save(); g.translate(x, 0); g.scale(s, s); C(g, 0, 1.38, .24); R(g, -.25, .6, .5, .62); R(g, -.2, 0, .16, .62); R(g, .04, 0, .16, .62); f && f(); g.restore(); };
    person(-1.2, 1);
    person(-.4, .95, () => { g.beginPath(); g.ellipse(.2, 1.55, .12, .24, .6, 0, 7); g.fill(); g.beginPath(); g.moveTo(-.3, .65); g.lineTo(.3, .65); g.lineTo(.42, .25); g.lineTo(-.42, .25); g.fill(); });
    person(5.0, 1.3, () => { R(g, -.4, .7, .8, .55); g.beginPath(); g.ellipse(.06, 1.6, .26, .13, 0, 0, 7); g.fill(); g.lineWidth = .12; g.beginPath(); g.moveTo(-.25, 1.1); g.lineTo(-.55, .85); g.lineTo(-.25, .7); g.moveTo(.25, 1.1); g.lineTo(.55, .85); g.lineTo(.25, .7); g.stroke(); }); }, -.02);
  [[-8, 2.2, .35], [-4.2, 1.2, .28]].forEach(([z, hgt, a]) => { const tx = canvasTex(16, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(220,240,235,0)'); gr.addColorStop(.6, `rgba(220,240,235,${a})`); gr.addColorStop(1, 'rgba(220,240,235,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); const m = mesh(G.plane(60, hgt * 2), basic(tx), false, false); m.position.set(0, hgt * .6, z); arena.add(m); });
  const ground = mesh(G.plane(80, 30), new THREE.MeshBasicMaterial({ color: '#060a0b', toneMapped: false }), false, false); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, 0); arena.add(ground);
  layer(3.0, 12, .9, '#050205', (g, X, H2) => { for (let i = 0; i < 46; i++) { const x = (h1(i) - .5) * 2 * X, s = .2 + h1(i + 5) * .5; g.beginPath(); g.moveTo(x - s * .3, 0); g.lineTo(x + (h1(i + 8) - .5) * .2, s * (1 + h1(i + 2))); g.lineTo(x + s * .3, 0); g.fill(); } R(g, -X, 0, 2 * X, .1); }, 0); }
function col0(g) { return g.fillStyle; }
// финал: НЕ бой — представление бойцов (как перед боем в UFC) на арене в духе файтингов-теней: лунная ночь, силуэты слоями в дымке, круглые портреты
S.KQ = (t, T) => { useSet('night'); hideAll(); EXINK.color.set('#3a0710'); night.g.visible = false; arena.visible = true; scene.background = new THREE.Color('#0e2a30'); scene.fog = null;
  const A1 = lt('an1'), A2 = lt('an2'), TPL = .8, TPR = TPL + .6, TP1 = TPR + .6, LUN = A2 + .1, FZ = LUN + .5; const tf = Math.min(t, FZ); const ax = arena.position.x;
  const lk = ease(tf, LUN, FZ, k => k * k); const sx = lerp(-1.3, -.5, lk), ex = lerp(1.3, .55, lk);
  const sp = tf > LUN ? { ...POSE.stand, lean: .45, aR: [1.7, -.1, 0], aL: [.4, .6, 1.8], lL: [1.0, .6], lR: [-.5, .3] } : { ...FIGHT_POSE, bob: Math.abs(Math.sin(tf * 5)) * .025 };
  const ep = tf > LUN ? { ...POSE.stand, lean: .4, aR: [1.7, -.1, 0], aL: [.5, .6, 1.8], lL: [.9, .6], lR: [-.5, .3] } : { ...FIGHT_POSE, aL: [1.2, .3, 2.0], aR: [.9, -.3, 2.4], bob: Math.abs(Math.sin(tf * 4.3 + 1)) * .025, headZ: tf > TPR && tf < TP1 ? Math.sin(tf * 5) * .2 * (tf < TPR + 1 ? 1 : 0) : 0 };
  applyPose(shade, sp, tf, { mood: 'angry', look: 1 }, 3); placeShade(shade, { x: ax + sx, z: 0, rise: 1, scale: 1.05, turn: Math.PI / 2, op: 1 }); shade.flat.scale.z = 1; shade.holder.position.y = 0; hat.visible = false; tie.visible = false;
  applyPose(exSh, ep, tf, { mood: 'angry', look: -1 }, 51); placeShade(exSh, { x: ax + ex, z: 0, rise: 1, scale: 1.45, turn: -Math.PI / 2, op: 1 }); exSh.flat.scale.z = 1.4; exSh.holder.position.y = 0;
  const [jx, jy] = hh(tf, .02, 4);
  if (tf < TPL) cam(ax + lerp(-2.2, 0, ease(tf, 0, TPL, sm)) + jx, 1.3 + jy, lerp(8.0, 6.8, ease(tf, 0, TPL)), ax, 1.4, 0, 44);
  else if (tf < TPR) { const k = ease(tf, TPL, TPR, sm); cam(ax - 1.3 + lerp(1.0, .7, k) + jx, lerp(.9, 1.1, k) + jy, lerp(3.8, 3.1, k), ax - 1.05, 1.1, 0, 40, .03); }
  else if (tf < TP1) { const k = ease(tf, TPR, TP1, sm); cam(ax + 1.3 - lerp(1.1, .8, k) + jx, lerp(.8, 1.0, k) + jy, lerp(4.4, 3.6, k), ax + 1.0, 1.45, 0, 42, -.03); }
  else if (tf < LUN) cam(ax + jx, 1.25 + jy, lerp(7.2, 6.4, ease(tf, TP1, LUN)), ax, 1.35, 0, 46);
  else { const k = ease(tf, LUN, FZ, sm); cam(ax + lerp(0, .2, k) + jx, lerp(1.25, 1.0, k) + jy, lerp(6.4, 3.4, k), ax, lerp(1.35, 1.3, k), 0, lerp(46, 40, k), lerp(0, -.06, k)); }
  FX = { fy: .5, fw: .42, blur: 4, bloom: .6, warm: -.08 };
  return () => { const inK = ease(t, 0, .4, sm), BEI = '#f2e2c0';
    ctx.save(); for (let i = 0; i < 30; i++) { const d = .4 + h1(i) * .9, x = ((h1(i + 1) * 1300 + tf * 40 * d) % 1300) - 110, y = ((h1(i + 2) * 2000 - tf * 30 * d + 4000) % 2000) - 40; ctx.globalAlpha = (.3 + .5 * Math.sin(tf * 3 + i)) * d; ctx.fillStyle = i % 3 ? '#d8ffe8' : '#ffd88a'; ctx.beginPath(); ctx.arc(x, y, 3.5 * d, 0, 7); ctx.fill(); } ctx.restore();
    // HUD: круглые портреты с подсветкой, имена, тонкие полоски, таймер
    ctx.save(); ctx.translate(0, lerp(-320, 0, inK));
    const port = (x, big) => { ctx.save(); const g = ctx.createRadialGradient(x, 200, 30, x, 200, 96); g.addColorStop(0, big ? '#ffd0c0' : '#d8f0e8'); g.addColorStop(1, big ? '#8a2a2a' : '#5a8a88'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, 200, 90, 0, 7); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(x, 200, 86, 0, 7); ctx.clip(); ctx.fillStyle = big ? '#120406' : '#07090a';
      if (big) { ctx.beginPath(); ctx.moveTo(x - 95, 300); ctx.lineTo(x - 70, 236); ctx.lineTo(x + 70, 236); ctx.lineTo(x + 95, 300); ctx.fill(); ctx.beginPath(); ctx.arc(x, 196, 44, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + 10, 154, 46, 20, -.15, 0, 7); ctx.fill();
        ctx.fillStyle = '#ff2a2a'; ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 16; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(x + sd * 6, 192); ctx.lineTo(x + sd * 30, 182); ctx.lineTo(x + sd * 28, 196); ctx.fill(); }); }
      else { ctx.beginPath(); ctx.ellipse(x, 300, 66, 62, 0, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.arc(x, 198, 38, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 12; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.ellipse(x + sd * 14, 196, 9, 4, 0, 0, 7); ctx.fill(); }); }
      ctx.restore(); ctx.lineWidth = 8; ctx.strokeStyle = '#1a2a2c'; ctx.beginPath(); ctx.arc(x, 200, 90, 0, 7); ctx.stroke(); ctx.restore(); };
    port(130, false); port(950, true);
    const bar = (x0, dir, name) => { ctx.save(); ctx.fillStyle = '#e8642a'; ctx.fillRect(dir > 0 ? x0 : x0 - 230, 168, 230, 16); ctx.fillStyle = '#2a1a14'; for (let i = 0; i < 3; i++) ctx.fillRect(dir > 0 ? x0 + 60 + i * 58 : x0 - 110 - i * 58, 196, 46, 10); ctx.fillStyle = '#e8642a'; ctx.fillRect(dir > 0 ? x0 : x0 - 50, 196, 50, 10);
      ctx.font = '900 34px Unb'; ctx.fillStyle = BEI; ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 6; ctx.textAlign = dir > 0 ? 'left' : 'right'; ctx.strokeText(name, x0, 150); ctx.fillText(name, x0, 152); ctx.restore(); };
    bar(240, 1, 'SHADOW'); bar(840, -1, 'BRAD');
    ctx.font = '900 92px Unb'; ctx.textAlign = 'center'; ctx.fillStyle = BEI; ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 8; ctx.strokeText('99', 540, 210); ctx.fillText('99', 540, 210);
    ctx.fillStyle = 'rgba(120,150,150,.75)'; ctx.beginPath(); ctx.arc(540, 285, 36, 0, 7); ctx.fill(); ctx.fillStyle = '#2a3a3a'; ctx.fillRect(526, 268, 9, 34); ctx.fillRect(545, 268, 9, 34); ctx.restore();
    // «таблица бойцов»: строки появляются по одной
    const fit = (txt, font, size, maxW) => { ctx.font = `${font} ${size}px Unb`; const w = ctx.measureText(txt).width; if (w > maxW) ctx.font = `${font} ${Math.floor(size * maxW / w)}px Unb`; };
    const rec = (x, align, t0, big, small, col) => { if (t < t0 || t > FZ) return; const k = ease(t, t0, t0 + .25, back); ctx.save(); ctx.globalAlpha = clamp(k); ctx.textAlign = align; ctx.lineWidth = 10; ctx.strokeStyle = '#07090a';
      fit('RECORD', '800', 30, 380); ctx.fillStyle = '#9fc0bd'; ctx.strokeText('RECORD', x, 1660); ctx.fillText('RECORD', x, 1660); fit(big, '900', 84, 380); ctx.fillStyle = col; ctx.strokeText(big, x, 1750); ctx.fillText(big, x, 1750);
      if (small) { fit(small, '700', 30, 380); ctx.fillStyle = '#fff'; ctx.strokeText(small, x, 1800); ctx.fillText(small, x, 1800); } ctx.restore(); };
    rec(70, 'left', TPL, '0 – 1', 'lost to Pixel (cat)', '#7af0e0'); rec(1010, 'right', TPR, '27 – 0', '', '#ff5a4a');
    // ROUND 1 / FIGHT!
    if (t > A1 - .1 && t < A2) { const k = ease(t, A1 - .1, A1 + .1, back); ctx.save(); ctx.translate(540, 900); ctx.scale(k, k); ctx.textAlign = 'center'; ctx.font = '900 140px Unb'; ctx.lineWidth = 16; ctx.strokeStyle = '#1a1208'; ctx.strokeText('ROUND 1', 0, 0); ctx.fillStyle = BEI; ctx.fillText('ROUND 1', 0, 0); ctx.restore(); }
    if (t > A2 - .05 && t < FZ + .1) { const k = ease(t, A2 - .05, A2 + .12, back); ctx.save(); ctx.translate(540, 900); ctx.scale(k * 1.15, k * 1.15); ctx.rotate(-.05); ctx.textAlign = 'center'; ctx.font = '900 180px Unb'; ctx.lineWidth = 22; ctx.strokeStyle = '#1a1208'; ctx.strokeText('FIGHT!', 0, 0); ctx.fillStyle = '#e8642a'; ctx.fillText('FIGHT!', 0, 0); ctx.restore(); }
    // рывок → стоп-кадр за миг до удара
    if (t > LUN && t < FZ) { const k = ease(t, LUN, FZ); ctx.save(); ctx.globalAlpha = .3 + .4 * k; ctx.strokeStyle = '#fff'; for (let i = 0; i < 36; i++) { const a = h1(i) * 6.28, r0 = 300 + h1(i + 9) * 200 * (1 - k); ctx.lineWidth = 2 + h1(i + 3) * 5; ctx.beginPath(); ctx.moveTo(540 + Math.cos(a) * r0, 980 + Math.sin(a) * r0); ctx.lineTo(540 + Math.cos(a) * 1400, 980 + Math.sin(a) * 1400); ctx.stroke(); } ctx.restore(); }
    if (t > FZ) { const k = t - FZ;
      if (k > .1) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'grayscale(.6) contrast(1.3) brightness(.9)'; ctx.globalAlpha = ease(t, FZ + .1, FZ + .35); ctx.drawImage(OUTC, 0, 0); ctx.restore(); }
      if (k < .14) { ctx.fillStyle = `rgba(255,255,255,${1 - k / .14})`; ctx.fillRect(0, 0, 1080, 1920); }
      // постер фильма: чернильные мазки, кистевой титул, слоган, «титры»; призыв — комментарии заряжают силу тени
      ctx.save(); ctx.globalAlpha = ease(t, FZ + .15, FZ + .4) * .55; ctx.fillStyle = '#05080a'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
      const sw = ease(t, FZ + .2, FZ + .5, sm); ctx.save(); ctx.fillStyle = '#9a1a14'; ctx.globalAlpha = .9; ctx.beginPath(); ctx.moveTo(90, 1110); for (let i = 0; i <= 20; i++) { const x = 90 + i * 45 * sw; ctx.lineTo(x, 1102 - Math.sin(i * 1.7) * 10 - i * .8); } for (let i = 20; i >= 0; i--) { const x = 90 + i * 45 * sw; ctx.lineTo(x, 1140 + Math.cos(i * 2.1) * 8 + i * .6); } ctx.fill(); ctx.restore();
      const tk = ease(t, FZ + .25, FZ + .55, back); ctx.save(); ctx.translate(540, 960); ctx.scale(tk, tk); ctx.rotate(-.04); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
      ctx.font = '170px Brush'; ctx.lineWidth = 28; ctx.strokeStyle = '#05080a'; ctx.strokeText('SHADOW', 0, -30); ctx.strokeText('FIGHT', 20, 130); ctx.fillStyle = '#f2e2c0'; ctx.fillText('SHADOW', 0, -30); ctx.fillText('FIGHT', 20, 130); ctx.restore();
      if (t > FZ + 1.0) { const kk = ease(t, FZ + 1.0, FZ + 1.3, back); ctx.save(); ctx.translate(540, 1530); ctx.scale(kk, kk); pill(0, 0, 'YOUR COMMENTS = HIS SHADOW POWER', { size: 34, padX: 36, padY: 22, fg: '#e8c8ff', maxW: 980 }); ctx.restore();
        const pw = .03 + .09 * ease(t, FZ + 1.4, FZ + 3.0); ctx.save(); ctx.fillStyle = 'rgba(7,6,12,.85)'; rr(140, 1610, 800, 44, 22); ctx.fill(); const pg = ctx.createLinearGradient(140, 0, 940, 0); pg.addColorStop(0, '#8a4aff'); pg.addColorStop(1, '#e070ff'); ctx.fillStyle = pg; rr(146, 1616, Math.max(30, 788 * pw), 32, 16); ctx.fill();
        ctx.font = '800 24px Unb'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(`SHADOW POWER  ${Math.round(pw * 100)}%`, 160, 1700); ctx.textAlign = 'right'; ctx.fillStyle = '#ff5a4a'; ctx.fillText('BRAD 100%', 940, 1700); ctx.restore();
        narr(t, FZ + 1.6, 99, 'Charge him up in the comments', { y: 1790, size: 46, n: 30, accent: ['charge'] }); } }
    drawLines(T, { an1: { hide: true }, an2: { hide: true } }); };
};

// ===== дерзкий монтаж начала (как в концовке): стоп-кадры с титрами, шкала «достоинства», повтор-разбор, красные флаги, счёт =====
const slashCard = (t, t0, title, sub, { y = 1290, col = '#ff4a1c', size = 170 } = {}) => { const inn = ease(t, t0, t0 + .18, back);
  ctx.save(); ctx.translate(lerp(-1200, 0, inn), 0); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, y - 100); ctx.lineTo(1080, y - 230); ctx.lineTo(1080, y + 40); ctx.lineTo(0, y + 170); ctx.fill();
  ctx.fillStyle = '#07060c'; ctx.beginPath(); ctx.moveTo(0, y + 170); ctx.lineTo(1080, y + 40); ctx.lineTo(1080, y + 62); ctx.lineTo(0, y + 192); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(lerp(1400, 560, ease(t, t0 + .06, t0 + .28, back)), y); ctx.rotate(-.12); ctx.textAlign = 'center'; ctx.font = `900 ${size}px Unb`; ctx.lineWidth = 20; ctx.strokeStyle = '#07060c'; ctx.strokeText(title, 0, 0); ctx.fillStyle = '#fff'; ctx.fillText(title, 0, 0);
  ctx.globalAlpha = ease(t, t0 + .3, t0 + .45); ctx.font = '800 40px Unb'; ctx.fillStyle = '#07060c'; ctx.fillText(sub, 0, 102); ctx.restore(); };
const freezeFX = (t, t0) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'grayscale(.7) contrast(1.3) brightness(.92)'; ctx.drawImage(OUTC, 0, 0); ctx.restore(); const k = t - t0; if (k < .1) { ctx.fillStyle = `rgba(255,255,255,${1 - k / .1})`; ctx.fillRect(0, 0, 1080, 1920); } };
const tag = (t, t0, x, y, tx, ty, text, col = '#ffd36a') => { const k = ease(t, t0, t0 + .2, back); if (k <= 0) return; ctx.save(); ctx.globalAlpha = clamp(k); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(lerp(tx, x, k), lerp(ty, y, k)); ctx.stroke();
  ctx.translate(tx, ty); ctx.scale(k, k); ctx.rotate(-.06); ctx.font = '900 46px Unb'; ctx.textAlign = 'center'; const w = ctx.measureText(text).width + 40; ctx.fillStyle = '#07060c'; ctx.fillRect(-w / 2, -40, w, 62); ctx.fillStyle = col; ctx.fillText(text, 0, 6); ctx.restore(); };
const hudBar = (t, x, y, label, k, ghost) => { const w = 560; ctx.save(); ctx.fillStyle = 'rgba(7,6,12,.85)'; ctx.fillRect(x - 8, y - 8, w + 16, 58); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w * ghost, 42); ctx.fillStyle = k < .3 && Math.sin(t * 20) > 0 ? '#ff2a3a' : '#ffd36a'; ctx.fillRect(x, y, w * k, 42);
  ctx.font = '800 30px Unb'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(label, x, y - 18); ctx.textAlign = 'right'; ctx.fillText(Math.round(k * 100) + '%', x + w, y - 18); ctx.restore(); };
{ // FB: шкала «достоинства» тени сливается в ноль → K.O.
  const _FB = S.FB; S.FB = (t, T) => { const f = _FB(t, T); const RUN = lt('fb2') - .2; return () => { f && f(); if (t < RUN - .3) return; const k = 1 - ease(t, RUN, RUN + .9), gh = 1 - ease(t, RUN + .35, RUN + 1.3);
    if (t > RUN + 1.0) stamp(t, RUN + 1.0, 'K.O.', { y: 760, size: 170, color: '#ff2a3a', rot: -.1 }); }; }; }
{ // S2: повтор-разбор «TACTICAL retreat» — замедленный флэшбек с маркером, как в спорте
  const _S2 = S.S2; S.S2 = (t, T) => { const W0 = lt('b19') + .3, W1 = W0 + 1.6; if (t < W0 || t > W1) return _S2(t, T);
    const keep = SHOT0; SHOT0 = starts.FB; const RUNf = lt('fb2') - .2; const tr = RUNf - .4 + (t - W0) * .5; S.FB(tr, SHOT0 + tr); SHOT0 = keep; const hp = wpos(shade.head);
    return () => { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,.8)'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(200,150,90,.6)'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
      if (t - W0 < .08) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(0, 0, 1080, 1920); }
      ctx.save(); ctx.fillStyle = '#ff2a3a'; if (Math.sin(t * 8) > -.3) { ctx.beginPath(); ctx.arc(110, 250, 20, 0, 7); ctx.fill(); } ctx.font = '900 54px Unb'; ctx.fillStyle = '#fff'; ctx.fillText('REPLAY  ×0.5', 150, 270); ctx.restore();
      const [x, y] = toScreen(hp.x, hp.y - .25, hp.z); const k = ease(t, W0 + .2, W0 + .6); ctx.save(); ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(x, y, 150, 220, -.2, -1.6, -1.6 + k * 6.6); ctx.stroke();
      if (t > W0 + .6) { ctx.font = '700 78px Cav'; ctx.fillStyle = '#ffe14a'; ctx.textAlign = 'center'; ctx.save(); ctx.translate(x + 40, y - 300); ctx.rotate(-.1); ctx.fillText('“tactical”', 0, 0); ctx.restore(); } ctx.restore();
      drawLines(T, { b19: { y: 1500 } }); }; }; }
{ // CAT: счёт как в файтинге
  const _CAT = S.CAT; S.CAT = (t, T) => { const f = _CAT(t, T); return () => { f && f(); if (t < 1.75) return; const k = ease(t, 1.8, 2.0, back);
    ctx.save(); ctx.translate(810, 175); ctx.scale(k, k); pill(0, 0, 'PIXEL 1 : 0 SHADOW', { size: 34, padX: 40, padY: 26, maxW: 460 }); ctx.restore();
    }; }; }

{ // монтаж «восьмёркой» с плавным переводом камеры: к говорящему (или к теням) и обратно — проезд 0,45 с, внутри — лёгкий наезд
  const ANG = { S6: { f1: 'sam', f2: 'mia' }, S9: { i1: 'wall', i2: 'sam', i3: 'mia' }, S10: { j3: 'mia', j4: 'sam' }, S2B: { b13: 'push', b18: 'sam', b15: 'shade' } };
  const target = (cur, t, a) => { const push = ease(t, a, a + 2.5, sm) * .25;
    if (cur === 'sam' || cur === 'mia') { const c = cur === 'sam' ? hero : mia, sd = cur === 'sam' ? 1 : -1; const p = wpos(c.head); return [p.x + sd * .75, p.y + .05, p.z + 2.3 - push, p.x + sd * .12, p.y - .22, p.z, 34, 0]; }
    if (cur === 'wall') { const p = wpos(shade.head), q = wpos(miaSh.head); const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2; return [mx, my - .25, p.z + 3.4 - push, mx, my - .45, p.z, 40, 0]; }
    const p = wpos(shade.head); return [p.x - .45, p.y - .3, p.z + 3.4 - push, p.x - .3, p.y - .55, p.z, 40, 0]; };
  for (const id in ANG) { const _f = S[id]; S[id] = (t, T) => { const f = _f(t, T); let C = CAM.slice(), any = false;
    for (const lid in ANG[id]) { const a = lt(lid), b = lt(lid) + DURS[lid] + .35; const w = ease(t, a - .4, a + .05, sm) * (1 - ease(t, b, b + .45, sm)); if (w <= 0) continue; any = true;
      const G2 = ANG[id][lid] === 'push' ? (() => { const q = CAM.slice(), k = ease(t, a, a + DURS[lid] + .5, sm); q[0] = lerp(q[0], q[3], .35 * k); q[1] = lerp(q[1], q[4], .35 * k); q[2] = lerp(q[2], q[5], .38 * k); return q; })() : target(ANG[id][lid], t, a); C = C.map((v, i) => lerp(v, G2[i], w)); }
    if (any) { const [jx, jy] = hh(t, .006, 7); cam(C[0] + jx, C[1] + jy, C[2], C[3], C[4], C[5], C[6], C[7]); FX.fy = .43; }
    return f; }; } }
{ const _f = S.S10B; S.S10B = (t, T) => { const f = _f(t, T); const mt = t < 3.6 ? Math.floor(t / .6) : -1;
  const sip = (who, A, cup, sd) => { A.sh.rotation.set(-1.2, 0, sd * .4); A.el.rotation.set(-2.35, 0, 0); who.root.updateMatrixWorld(true); const p = cafe.g.worldToLocal(wpos(A.hand).clone()); cup.position.set(p.x, p.y - .06, p.z + .02); cup.rotation.set(0, 0, sd * .9); };
  if (mt === 1) sip(mia, mia.aL, cafe.cupS, 1); if (mt === 4) sip(hero, hero.aR, cafe.cupM, -1); return f; }; }

// ======================================================================================
// ===================== СЕРИЯ 3: новые планы ===========================================
// ======================================================================================
const AX = 60;
// реквизит тени: телефон-тень (экран светится) и сковородка «из ничего»
const shPhone = new THREE.Group(); { shPhone.add(mesh(G.rbox(.1, .18, .018, .015), ink, false, false)); const sc = mesh(G.plane(.085, .155), glow('#bfe4ff', 1.6), false, false); sc.position.z = .011; shPhone.add(sc); shPhone.userData.sc = sc; }
shade.aR.hand.add(shPhone); shPhone.position.set(0, -.07, .05); shPhone.rotation.set(-.4, 0, 0); shPhone.visible = false;
const pan = new THREE.Group(); { const d = mesh(G.cyl(.2, .17, .05, 28), ink, false, false); d.position.y = .42; pan.add(d); const hd = mesh(G.rbox(.05, .34, .03, .015), ink, false, false); hd.position.y = .12; pan.add(hd);
  const rim = mesh(new THREE.TorusGeometry(.2, .018, 8, 32), glow('#ffb86a', 1.4), false, false); rim.rotation.x = Math.PI / 2; rim.position.y = .445; pan.add(rim); pan.userData.rim = rim; }
shade.aR.hand.add(pan); pan.position.set(0, -.05, 0); pan.rotation.set(Math.PI / 2, 0, 0); pan.visible = false;
const popcorn = new THREE.Group(); { const b = mesh(G.cyl(.13, .1, .26, 20), ink, false, false); b.position.y = .13; popcorn.add(b); for (let i = 0; i < 9; i++) { const p = mesh(G.sph(.045, 8), ink, false, false); p.position.set((h1(i) - .5) * .18, .27 + h1(i + 4) * .05, (h1(i + 8) - .5) * .12); popcorn.add(p); } }
scene.add(popcorn); popcorn.visible = false;
const hide3 = () => { shPhone.visible = false; pan.visible = false; popcorn.visible = false; shade.root.rotation.z = 0; exSh.root.rotation.z = 0; shade.flat.scale.z = 1; [hero, mia].forEach(c => c.root.rotation.set(0, 0, 0)); };

// позы боя
const LUNGE = { ...POSE.stand, lean: .45, aR: [1.7, -.1, 0], aL: [.4, .6, 1.8], lL: [1.0, .6], lR: [-.5, .3] };
const LUNGE_B = { ...POSE.stand, lean: .4, aR: [1.7, -.1, 0], aL: [.5, .6, 1.8], lL: [.9, .6], lR: [-.5, .3] };
const LOUNGE = { ...POSE.stand, lean: -.25, lL: [1.45, 1.2], lR: [1.3, 1.5], aL: [.3, .9, 1.6], aR: [.9, -.25, 1.9], headX: .25 };
const JAB_R = { ...FIGHT_POSE, aR: [1.65, -.1, 0], lean: .32 }, JAB_L = { ...FIGHT_POSE, aL: [1.65, .1, 0], aR: [1.0, -.3, 2.5], lean: .32 };
const UPPER = { ...FIGHT_POSE, aR: [2.9, -.1, .15], lean: -.15, crouch: 0, lL: [.2, .2] }, KICK = { ...FIGHT_POSE, lR: [1.7, .05], lL: [-.2, .3], lean: -.35, aL: [.6, .9, 1.5], aR: [.6, -.9, 1.5] };
const RECOIL = { ...POSE.stand, lean: -.4, aL: [.9, 1.0, .5], aR: [.9, -1.0, .5], headX: -.45, lL: [-.2, .3], lR: [.4, .2] };
const EARS = { ...POSE.stand, aL: [.6, .6, 2.3], aR: [.6, -.6, 2.3], headX: -.15, crouch: .05 };
const SWING = { ...FIGHT_POSE, aR: [2.2, -1.1, .2], lean: .3, twist: -.6 };

function arenaSet() { useSet('night'); hideAll(); hide3(); EXINK.color.set('#3a0710'); night.g.visible = false; arena.visible = true; scene.background = new THREE.Color('#0e2a30'); scene.fog = null; hat.visible = false; tie.visible = false; }
function fighter(Sh, x, pose, t, face, seed, { sc = 1.05, y = 0, turn = Math.PI / 2, rotZ = 0, depth = 1 } = {}) {
  applyPose(Sh, pose, t, face, seed); placeShade(Sh, { x: AX + x, z: 0, rise: 1, scale: sc, turn, op: 1 }); Sh.flat.scale.z = depth; Sh.holder.position.y = y; Sh.root.rotation.z = rotZ; }
const SAM_F = (x, pose, t, face = {}, o = {}) => fighter(shade, x, pose, t, { mood: 'angry', look: 1, ...face }, 3, { sc: 1.05, ...o });
const BRAD_F = (x, pose, t, face = {}, o = {}) => fighter(exSh, x, pose, t, { mood: 'angry', look: -1, ...face }, 51, { sc: 1.45, turn: -Math.PI / 2, depth: 1.4, ...o });
const headPx = Sh => { const p = wpos(Sh.head); return toScreen(p.x, p.y, p.z); };

// ---- 2D: заморозка, удар, HUD боя, карточка комментария ----
function frozenLook(t) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'grayscale(.92) contrast(1.15) brightness(.88)'; ctx.drawImage(OUTC, 0, 0); ctx.restore();
  ctx.save(); ctx.globalAlpha = .07; ctx.fillStyle = '#fff'; for (let y = (t * 140) % 8; y < 1920; y += 8) ctx.fillRect(0, y, 1080, 2); ctx.restore();
  ctx.save(); if (Math.sin(t * 6) > -.2) { ctx.fillStyle = '#fff'; ctx.fillRect(70, 96, 18, 56); ctx.fillRect(100, 96, 18, 56); } ctx.font = '800 44px Unb'; ctx.fillStyle = '#fff'; ctx.fillText('PAUSED', 140, 142); ctx.restore(); }
function impact(t, t0, x = 540, y = 900, col = '#fff') { const d = t - t0; if (d < 0 || d > .5) return;
  if (d < .07) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'invert(1) grayscale(1) contrast(2)'; ctx.drawImage(OUTC, 0, 0); ctx.restore(); }
  const k = d / .5; ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = col; ctx.lineWidth = 14 * (1 - k); ctx.beginPath(); ctx.arc(x, y, 60 + k * 420, 0, 7); ctx.stroke();
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + h1(i) * .3, r0 = 80 + k * 200, r1 = r0 + 120 * (1 - k); ctx.lineWidth = 8 * (1 - k); ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.stroke(); } ctx.restore(); }
function shakeCam(t, t0, amp = .06) { const d = t - t0; return d > 0 && d < .35 ? amp * Math.exp(-d * 10) * Math.sin(d * 70) : 0; }
const BEI = '#f2e2c0';
function fightHud(t, hpS, hpB, { inK = 1, ghostS = hpS, ghostB = hpB } = {}) { ctx.save(); ctx.translate(0, lerp(-300, 0, inK));
  const bar = (x0, dir, name, hp, gh) => { const w = 430; ctx.fillStyle = 'rgba(7,6,12,.85)'; ctx.fillRect(dir > 0 ? x0 - 6 : x0 - w - 6, 174, w + 12, 40); ctx.fillStyle = '#fff'; ctx.fillRect(dir > 0 ? x0 : x0 - w * gh, 180, w * gh, 28);
    ctx.fillStyle = hp < .25 && Math.sin(t * 22) > 0 ? '#ff2a3a' : '#e8642a'; ctx.fillRect(dir > 0 ? x0 : x0 - w * hp, 180, w * hp, 28);
    ctx.font = '900 38px Unb'; ctx.fillStyle = BEI; ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 7; ctx.textAlign = dir > 0 ? 'left' : 'right'; ctx.strokeText(name, x0, 156); ctx.fillText(name, x0, 156); };
  bar(70, 1, 'SHADOW', hpS, ghostS); bar(1010, -1, 'BRAD', hpB, ghostB);
  ctx.font = '900 64px Unb'; ctx.textAlign = 'center'; ctx.fillStyle = BEI; ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 8; ctx.strokeText('∞', 540, 222); ctx.fillText('∞', 540, 222); ctx.restore(); }
const COM = {
  c1: ['MehmetCosar2016', 'YouTube', '2 days ago', 'He ran Like a little bit##', '#8a8f9a'],
  c2: ['NatiaRtveliashvili33', 'YouTube', '2 days ago', 'No bad words, youtube might ban you', '#5a4ad8'],
  c3: ['sashiforever23883', 'YouTube', '2 days ago', 'Hey', '#2f9a5a'],
  c4: ['sashiforever23883', 'YouTube', '2 days ago', 'You are using bad words', '#2f9a5a'],
  c4r: ['PhilippeRoebroeck', 'YouTube', '2 days ago', 'Go to youtube kids then', '#c88a4a'],
  c4s: ['homo_sapien-r4e', 'YouTube', '2 days ago', 'We don’t care', '#4a6ad8'],
  dn: ['Donny', 'TikTok', '1d ago', 'Since the shadow was able to make a top-hat out of nowhere… he should be able to create anything like weapons, tools, vehicles, etc', '#d84a7a'],
  bf: ['blue_firesckull', 'Instagram', '2 d · 6 likes', 'His power is to beat anyone with the same name he sets for 24 hours. For example he can beat anyone named Brad…', '#d8742a'],
};
const PLAT = { YouTube: '#ff3a3a', TikTok: '#25f4ee', Instagram: '#e15aa8' };
function wrapPx(text, maxW) { const o = []; let c = ''; for (const w of text.split(' ')) { const tt = (c + ' ' + w).trim(); if (ctx.measureText(tt).width > maxW && c) { o.push(c); c = w; } else c = tt; } if (c) o.push(c); return o; }
// карточка: k — появление (0…1), hi — подсветка (тень читает её), reply — отступ как у ответа
function ccard(id, x, y, k, { w = 900, hi = 0, reply = false, like = 0, size = 40 } = {}) { if (k <= 0) return 0; const [nick, plat, ago, text, col] = COM[id];
  ctx.save(); const ox = reply ? 70 : 0; ctx.font = `600 ${size}px Unb`; const ls = wrapPx(text, w - ox - 170); const h = 120 + ls.length * size * 1.3;
  ctx.globalAlpha = clamp(k); ctx.translate(x + ox + lerp(260, 0, clamp(k)), y); ctx.rotate(-.015 * (1 - hi));
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 30; ctx.fillStyle = '#1c1c20'; rr(0, 0, w - ox, h, 28); ctx.fill(); ctx.shadowBlur = 0;
  if (hi > 0) { ctx.strokeStyle = `rgba(255,211,106,${hi})`; ctx.lineWidth = 6; rr(0, 0, w - ox, h, 28); ctx.stroke(); }
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(64, 66, 38, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 38px Unb'; ctx.textAlign = 'center'; ctx.fillText(nick[0].toUpperCase(), 64, 80);
  ctx.textAlign = 'left'; ctx.font = '700 28px Unb'; ctx.fillStyle = '#d8d8de'; const nk = (plat === 'YouTube' ? '@' : '') + nick; ctx.fillText(nk, 126, 58); const nw = ctx.measureText(nk).width;
  ctx.font = '500 24px Unb'; ctx.fillStyle = '#8a8a94'; ctx.fillText(ago, 126 + nw + 18, 58);
  ctx.font = '800 20px Unb'; const pw = ctx.measureText(plat.toUpperCase()).width + 26; ctx.fillStyle = PLAT[plat]; rr(w - ox - pw - 24, 24, pw, 36, 18); ctx.fill(); ctx.fillStyle = plat === 'TikTok' ? '#07060c' : '#fff'; ctx.fillText(plat.toUpperCase(), w - ox - pw - 11, 49);
  ctx.font = `600 ${size}px Unb`; ctx.fillStyle = '#fff'; ls.forEach((l, i) => ctx.fillText(l, 126, 112 + i * size * 1.3));
  if (like > 0) { ctx.save(); ctx.translate(w - ox - 70, h - 46); ctx.scale(like, like); heart(0, 0, 22, '#ff3a5a'); ctx.restore(); }
  ctx.restore(); return h; }
const cardK = (t, a, b = 1e9) => ease(t, a - .25, a + .05, back) * (1 - ease(t, b, b + .2));

// 1. ХУК: стоп-кадр прыжка из финала 2-й серии; тень «выходит» из паузы — «Wait. Wait, wait, wait.»
S.O1 = (t, T) => { arenaSet(); const w = lt('w1'), tu = ease(t, w - .1, w + .6, sm);
  BRAD_F(.62, LUNGE_B, 0, { open: 1 });
  SAM_F(-.5, blendPose(LUNGE, { ...POSE.stand, aR: [1.45, -.35, .35], aL: [.2, .5, .4], lL: [.3, .4], lR: [-.1, .3], headY: .2 }, tu), t, { mood: t > w ? 'wide' : 'angry', look: lerp(1, 0, tu) }, { y: .5 - .08 * tu, turn: lerp(Math.PI / 2, .35, tu) });
  const [jx, jy] = hh(t, .01, 4); const k = ease(t, 0, 2.6, sm);
  cam(AX + lerp(.2, -.2, k) + jx, lerp(1.25, 1.35, k) + jy, lerp(6.0, 4.4, k), AX + lerp(0, -.3, k), lerp(1.3, 1.3, k), 0, 42, lerp(-.05, 0, k));
  FX = { fy: .45, fw: .4, blur: 4, bloom: .5, warm: -.08 };
  return () => { frozenLook(t); if (t < .1) { ctx.fillStyle = `rgba(255,255,255,${1 - t / .1})`; ctx.fillRect(0, 0, 1080, 1920); }
    if (t < 1.0) { ctx.save(); ctx.globalAlpha = 1 - ease(t, .6, 1.0); ctx.font = '900 56px Unb'; ctx.textAlign = 'center'; ctx.fillStyle = BEI; ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 10; ctx.strokeText('LAST TIME…', 540, 1640); ctx.fillText('LAST TIME…', 540, 1640); ctx.restore(); }
    drawLines(T, { w1: { y: 1500, size: 100 } }); };
};
// 2. Телефон-тень: шкала силы от комментов — 7 + 1 + 1 = 9 → «And you gave me… NINE.»
S.O2 = (t, T) => { arenaSet(); const w = lt('w2'), dn = ease(t, 0, .8, sm);
  BRAD_F(.62, LUNGE_B, 0, { open: 1 });
  SAM_F(-.5, blendPose({ ...POSE.stand, aR: [1.45, -.35, .35], aL: [.2, .5, .4], lL: [.3, .4], lR: [-.1, .3] }, LOUNGE, dn), t, { mood: t > w + DURS.w2 - .5 ? 'angry' : 'calm', look: .2 }, { y: lerp(.42, .3, dn) + Math.sin(t * 2) * .02, turn: lerp(.35, .55, dn) });
  shPhone.visible = t > .25; shPhone.scale.setScalar(ease(t, .25, .5, back));
  const [jx, jy] = hh(t, .01, 5); const hp = wpos(shade.head); const z = ease(t, w + DURS.w2 - .6, w + DURS.w2, back) * .5;
  cam(hp.x + .6 + jx, hp.y - .1 + jy, lerp(3.9, 3.5, ease(t, 0, 4)) - z, hp.x + .15, hp.y - .4, 0, 40);
  FX = { fy: .32, fw: .35, blur: 5, bloom: .5, warm: -.08 };
  return () => { frozenLook(t);
    const pk = ease(t, .4, .75, back); if (pk > 0) { ctx.save(); ctx.translate(540, 1240); ctx.scale(pk, pk); ctx.fillStyle = 'rgba(10,8,18,.9)'; rr(-440, -150, 880, 560, 36); ctx.fill(); ctx.strokeStyle = '#8a4aff'; ctx.lineWidth = 5; rr(-440, -150, 880, 560, 36); ctx.stroke();
      ctx.font = '900 46px Unb'; ctx.textAlign = 'center'; ctx.fillStyle = '#e8c8ff'; ctx.fillText('SHADOW POWER', 0, -80);
      [['YouTube', 7, .8], ['Instagram', 1, 1.15], ['TikTok', 1, 1.45]].forEach(([p, n, t0], i) => { const kk = ease(t, t0, t0 + .2, back); if (kk <= 0) return; ctx.save(); ctx.globalAlpha = clamp(kk); ctx.translate(lerp(80, 0, clamp(kk)), 0);
        ctx.fillStyle = PLAT[p]; ctx.beginPath(); ctx.arc(-330, -2 + i * 78, 22, 0, 7); ctx.fill(); ctx.textAlign = 'left'; ctx.font = '700 40px Unb'; ctx.fillStyle = '#fff'; ctx.fillText(p, -290, 12 + i * 78);
        ctx.textAlign = 'right'; ctx.font = '900 46px Unb'; ctx.fillStyle = '#ffd36a'; ctx.fillText('+' + Math.round(n * ease(t, t0, t0 + .25)), 360, 14 + i * 78); ctx.restore(); });
      const fk = ease(t, 1.8, 2.3); const pw = .09 * fk; ctx.fillStyle = '#1a1424'; rr(-360, 250, 720, 52, 26); ctx.fill(); const pg = ctx.createLinearGradient(-360, 0, 360, 0); pg.addColorStop(0, '#8a4aff'); pg.addColorStop(1, '#e070ff'); ctx.fillStyle = pg; rr(-356, 254, Math.max(40, 712 * pw), 44, 22); ctx.fill();
      ctx.textAlign = 'center'; ctx.font = '900 40px Unb'; ctx.fillStyle = '#fff'; ctx.fillText(t > 1.8 ? `${Math.round(fk * 9)} COMMENTS  ·  ${Math.round(fk * 9)}%` : '', 0, 370); ctx.restore(); }
    drawLines(T, { w2: { y: 420, size: 92, n: 18 } }); };
};
// 3. Тень читает комменты (мир на паузе), каждая карточка — свой ракурс; ответы — дерзкие
const C_ANG = [ // [смещение камеры от головы тени], сменяются на c1a, c2a, c3a, c4a
  (hp, k) => [hp.x + .6, hp.y - .1, 3.6 - k * .3, hp.x + .15, hp.y - .45, 0, 40, 0],
  (hp, k) => [AX + .05, 1.3, 6.4 - k * .5, AX, 1.15, 0, 46, -.03],
  (hp, k) => [hp.x - .4, hp.y - .55, 3.0 - k * .25, hp.x + .05, hp.y - .55, 0, 42, .06],
  (hp, k) => [hp.x + .9, hp.y + .3, 3.8 - k * .35, hp.x + .1, hp.y - .45, 0, 38, 0]];
S.C = (t, T) => { arenaSet(); const A = ['c1a', 'c2a', 'c3a', 'c4a'].map(lt), B = ['c1b', 'c2b', 'c3b', 'c4b', 'c4c'].map(lt); const S4 = lt('c4c') + DURS.c4c + .15;
  BRAD_F(.62, LUNGE_B, 0, { open: 1 });
  const P = t > S4 ? { ...LOUNGE, aL: [1.5, .5, .3], headX: 0 } : t > B[4] ? { ...LOUNGE, aL: [.6, .7, 1.2], headX: .1 } : t > B[3] ? { ...LOUNGE, aL: [1.5, .2, .1], headX: -.1 } : t > B[2] ? { ...LOUNGE, headX: .35 }
    : t > B[1] ? { ...LOUNGE, aL: [1.2, .4, 2.4], headX: .1 } : t > B[0] ? { ...LOUNGE, aL: [1.0, 1.4, .4], lean: -.05, headX: -.15 } : LOUNGE;
  SAM_F(-.5, P, t, { mood: t > S4 ? 'happy' : t > B[4] ? 'happy' : t > B[3] ? 'angry' : t > B[2] ? 'calm' : t > B[1] ? 'sly' : t > B[0] ? 'angry' : 'calm', look: t > B[3] && t < B[4] ? 0 : .2 }, { y: .3 + Math.sin(t * 2) * .02, turn: t > B[3] && t < B[4] ? .15 : .55 });
  shade.aL.fing && (shade.aL.fing.visible = false); shPhone.visible = true; shPhone.scale.setScalar(1);
  let ai = 0; A.forEach((a, i) => { if (t > a - .3) ai = i; }); const hp = wpos(shade.head); const c = C_ANG[ai](hp, ease(t, A[ai] - .3, A[ai] + 3, sm)); const [jx, jy] = hh(t, .008, 6);
  cam(c[0] + jx, c[1] + jy, c[2], c[3], c[4], c[5], c[6], c[7]);
  FX = { fy: .4, fw: .4, blur: 4, bloom: .5, warm: -.08 };
  return () => { frozenLook(t);
    ccard('c1', 90, 240, cardK(t, A[0], A[1] - .3), { hi: ease(t, A[0], A[0] + .3) * (1 - ease(t, B[0], B[0] + .3)) });
    if (t > B[0] && t < A[1] - .3) stamp(t, B[0] + .2, 'TACTICAL', { x: 700, y: 560, size: 90, color: '#ff3a3a', rot: -.12 });
    ccard('c2', 90, 240, cardK(t, A[1], A[2] - .3), { hi: ease(t, A[1], A[1] + .3) * (1 - ease(t, B[1], B[1] + .3)) });
    if (t > B[1] + .7 && t < A[2] - .3) { const k = ease(t, B[1] + .7, B[1] + 1.6); ctx.save(); ctx.translate(560, 560); ctx.fillStyle = 'rgba(10,8,18,.9)'; rr(-300, 0, 600, 300, 24); ctx.fill();
      ctx.strokeStyle = '#555'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-250, 40); ctx.lineTo(-250, 250); ctx.lineTo(260, 250); ctx.stroke(); ctx.strokeStyle = '#3aff7a'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath();
      for (let i = 0; i <= 20 * k; i++) { const x = -240 + i * 24, y = 240 - Math.pow(i / 20, 2.2) * 190; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
      ctx.font = '800 26px Unb'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('SWEARS →', 0, 290); ctx.save(); ctx.translate(-275, 140); ctx.rotate(-Math.PI / 2); ctx.fillText('COMMENTS →', 0, 0); ctx.restore(); ctx.restore(); }
    ccard('c3', 90, 240, cardK(t, A[2], A[3] - .3), { hi: ease(t, A[2], A[2] + .3) * (1 - ease(t, B[2], B[2] + .3)) });
    const h4 = ccard('c4', 90, 200, cardK(t, A[3]), { hi: ease(t, A[3], A[3] + .3) * (1 - ease(t, B[3], B[3] + .3)) });
    const h5 = ccard('c4r', 90, 200 + h4 + 16, cardK(t, B[4] + .1), { reply: true, hi: ease(t, B[4] + .1, B[4] + .4), like: ease(t, B[4] + DURS.c4c - .3, B[4] + DURS.c4c, back) });
    ccard('c4s', 90, 200 + h4 + h5 + 32, cardK(t, S4), { reply: true, like: ease(t, S4 + .5, S4 + .8, back) });
    if (t > S4 + .5) { const [x, y] = headPx(shade); heartsFloat(t, x + 60, y, .5, 200, 6); }
    drawLines(T, { c1a: { hide: true }, c2a: { hide: true }, c3a: { hide: true }, c4a: { hide: true }, c1b: { y: 1560, size: 96 }, c2b: { y: 1500, size: 84, n: 22 }, c3b: { y: 1560, size: 90 }, c4b: { y: 1560, size: 104 }, c4c: { y: 1500, size: 84, n: 22 } }); };
};
// 4. Тень — в камеру: «Nine comments… My owner's CAT gets more attention.» → вставка: кот Пиксель в лайках
S.CT = (t, T) => { arenaSet(); BRAD_F(.62, LUNGE_B, 0, { open: 1 }); const c5 = lt('c5');
  SAM_F(-.5, { ...LOUNGE, aL: [1.0, .9, 1.2], aR: [.5, -.4, 1.4], lean: .1, headX: 0 }, t, { mood: 'angry', look: 0 }, { y: .3, turn: 0 }); shPhone.visible = true;
  const hp = wpos(shade.head); const z = ease(t, 0, 3.5, sm); const [jx, jy] = hh(t, .008, 8); cam(hp.x + jx, hp.y - .1 + jy, lerp(2.9, 2.2, z), hp.x, hp.y - .4, 0, 38);
  FX = { fy: .35, fw: .35, blur: 5, bloom: .5, warm: -.08 };
  return () => { frozenLook(t); drawLines(T, { c5: { y: 1380, size: 88, n: 20 } }); };
};
S.KT = (t, T) => { useSet('kitchen'); hideAll(); hide3(); const C = kitchen.cat; C.g.visible = true; poseCat(C, t, 0); C.head.rotation.y = Math.sin(t * 2) * .1 + .3;
  C.g.updateWorldMatrix(true, true); const p = C.head.getWorldPosition(new THREE.Vector3()); const [jx, jy] = hh(t, .01, 9); cam(p.x + .7 + jx, p.y + .35 + jy, p.z + 2.0 - t * .2, p.x, p.y - .05, p.z, 34);
  FX = { fy: .45, fw: .3, blur: 6, bloom: .3, warm: .06 };
  return () => { const [x, y] = toScreen(p.x, p.y + .5, p.z); heartsFloat(t, x, y, 1, 700, 22);
    const k = ease(t, .05, .3, back); ctx.save(); ctx.translate(540, 360); ctx.scale(k, k); pill(0, 0, 'PIXEL (CAT)  ·  ♥ 48.2K', { size: 46, padX: 44, padY: 28, fg: '#ffd36a', maxW: 900 }); ctx.restore();
    ctx.save(); ctx.globalAlpha = ease(t, .55, .7); ctx.font = '700 90px Cav'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#140a1e'; ctx.lineWidth = 14; ctx.strokeText('*mrrp*', 540, 1500); ctx.fillText('*mrrp*', 540, 1500); ctx.restore(); };
};

// ---- БОЙ ----
const HP = { S: 1, B: 1 };
const hpAt = (t, list, v0 = 1) => { let v = v0, g = v0; for (const [t0, v1] of list) { if (t > t0) { g = v; v = v1; } } const last = list.filter(([t0]) => t > t0).pop(); const gk = last ? ease(t, last[0] + .25, last[0] + .9) : 1; return [v, lerp(g, v, gk)]; };
const GRAB = { ...POSE.stand, aR: [2.0, -.1, .25], aL: [.5, .5, 1.6], lean: -.05, headX: -.1 };
// 5. Пауза снята: Брэд держит тень за шкирку — «You done?» — «One sec.»
S.F1 = (t, T) => { arenaSet(); const f1 = lt('f1'), f2 = lt('f2');
  BRAD_F(.55, t < .35 ? blendPose(LUNGE_B, GRAB, ease(t, 0, .35)) : GRAB, t, { mood: 'angry' });
  const bh = wpos(exSh.aR.hand); SAM_F(0, { ...LOUNGE, lL: [.3 + Math.sin(t * 4) * .25, .5], lR: [.1 - Math.sin(t * 4) * .25, .6], aL: [.2, .6, .3], aR: [1.0, -.25, 1.9], headX: .3 }, t, { mood: t > f2 ? 'calm' : 'wide', look: .2 }, { y: Math.max(.25, bh.y - 1.15), turn: .5 });
  shade.holder.position.x = bh.x - .3; shPhone.visible = true;
  const [jx, jy] = hh(t, .012, 10); cam(AX + .25 + jx, 1.4 + jy, lerp(5.6, 5.0, ease(t, 0, 3)), AX + .25, 1.35, 0, 44);
  FX = { fy: .4, fw: .4, blur: 4, bloom: .6, warm: -.08 };
  return () => { if (t < .18) { ctx.fillStyle = `rgba(255,255,255,${1 - t / .18})`; ctx.fillRect(0, 0, 1080, 1920); }
    if (t < .7) { ctx.save(); ctx.globalAlpha = 1 - ease(t, .4, .7); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(70, 96); ctx.lineTo(118, 124); ctx.lineTo(70, 152); ctx.fill(); ctx.font = '800 44px Unb'; ctx.fillText('PLAY', 140, 142); ctx.restore(); }
    drawLines(T, { f1: { y: 420, size: 96 }, f2: { y: 1560, size: 96 } }); };
};
// 6. Коммент Donny: «может создать что угодно» → «I did make a hat out of nothing» → сковородка → БОНК
S.F2 = (t, T) => { arenaSet(); const f3 = lt('f3'), f4 = lt('f4'), PAN = f4 + DURS.f4 - .2, BK = PAN + .55;
  const fly = ease(t, BK, BK + .5, outE => outE), drop = ease(t, BK, BK + .45, k => k * k);
  BRAD_F(lerp(.55, 1.05, fly), t > BK ? RECOIL : GRAB, t, { mood: t > BK ? 'wide' : 'angry' }, { rotZ: -.25 * Math.sin(fly * Math.PI) });
  const bh = wpos(exSh.aR.hand); const sw = ease(t, BK - .25, BK, k => k * k);
  SAM_F(t > BK ? -.1 : 0, t > PAN ? blendPose({ ...LOUNGE, aR: [1.6, -1.2, .5], headX: 0 }, SWING, sw) : { ...LOUNGE, lL: [.3 + Math.sin(t * 4) * .25, .5], lR: [.1 - Math.sin(t * 4) * .25, .6], aR: [1.0, -.25, 1.9], headX: .3 }, t,
    { mood: t > PAN ? 'angry' : t > f4 ? 'sly' : 'calm', look: .4 }, { y: t > BK ? lerp(.8, 0, drop) : Math.max(.25, bh.y - 1.15), turn: t > PAN ? Math.PI / 2 : .5 });
  if (t <= BK) shade.holder.position.x = bh.x - .3; else shade.holder.position.x = AX - .1;
  shPhone.visible = t < PAN; pan.visible = t > PAN; pan.scale.setScalar(ease(t, PAN, PAN + .3, back) * 1.2);
  const sh = shakeCam(t, BK, .09); const [jx, jy] = hh(t, .012, 11);
  if (t < BK - .3) cam(AX + .25 + jx, 1.4 + jy, lerp(5.0, 4.4, ease(t, 0, BK)), AX + .25, 1.35, 0, 44);
  else cam(AX - .1 + jx + sh, 1.2 + jy + sh, 4.4, AX + .45, 1.3, 0, 46, -.06);
  FX = { fy: .4, fw: .4, blur: 4, bloom: .7, warm: -.08 };
  return () => { ccard('dn', 90, 240, cardK(t, f3, PAN), { hi: ease(t, f3, f3 + .3) * (1 - ease(t, f4, f4 + .3)), size: 36 });
    if (t > PAN && t < BK) { const [x, y] = headPx(shade); sparks(t, x + 120, y + 60, ease(t, PAN, PAN + .2)); }
    if (t > BK) { const [x, y] = headPx(exSh); impact(t, BK, x, y, '#ffd36a'); stamp(t, BK + .05, 'BONK!', { x: 640, y: 640, size: 170, color: '#ffd36a', rot: -.15 });
      const [hb, gb] = hpAt(t, [[BK, .85]]); fightHud(t, 1, hb, { inK: ease(t, BK, BK + .3, back), ghostB: gb }); }
    drawLines(T, { f3: { hide: true }, f4: { y: 1520, size: 84, n: 22 } }); };
};
// 7. «That's cheating!» — «Comments say it's legal.» (тень показывает телефон)
S.F3 = (t, T) => { arenaSet(); const f5 = lt('f5'), f6 = lt('f6');
  BRAD_F(.75, { ...POSE.stand, aR: [1.55, -.1, 0], aL: [.9, .5, 2.4], lean: .1, headX: -.1 + Math.sin(t * 9) * .04 * (t < f5 + DURS.f5 ? 1 : 0) }, t, { mood: 'angry' });
  SAM_F(-.45, t > f6 - .2 ? { ...FIGHT_POSE, aR: [1.7, -.2, .2], lean: .05, headY: -.2 } : FIGHT_POSE, t, { mood: t > f6 ? 'sly' : 'angry' }); shPhone.visible = t > f6 - .3; shPhone.rotation.set(-1.4, 0, 0);
  const [jx, jy] = hh(t, .01, 12); if (t < f6 - .15) cam(AX + 1.4 + jx, 1.25 + jy, 4.2, AX + .5, 1.4, 0, 42, .04); else cam(AX - 1.2 + jx, 1.15 + jy, 3.8, AX - .3, 1.1, 0, 42, -.03);
  FX = { fy: .42, fw: .4, blur: 4, bloom: .6, warm: -.08 };
  return () => { fightHud(t, 1, .85); if (t > f6 + .3) stamp(t, f6 + .3, '✓ LEGAL', { x: 360, y: 760, size: 100, color: '#3aff7a', rot: -.1 });
    drawLines(T, { f5: { y: 420, size: 100 }, f6: { y: 1560, size: 92, n: 20 } }); };
};
// 8. Мат = удар: «FUCK— THIS— SHIT!» (комбо ×3) → «No bad words!» — «Go to YouTube Kids!» (вертушка)
S.F4 = (t, T) => { arenaSet(); const H = ['f7', 'f8', 'f9'].map(id => lt(id) + .05), f10 = lt('f10'), KK = lt('f11') + DURS.f11 - .25;
  const kb = ease(t, KK, KK + .5); const up = ease(t, H[2], H[2] + .25) * (1 - ease(t, H[2] + .35, H[2] + .7, k => k * k));
  const bPose = t > KK ? RECOIL : t > f10 - .2 ? EARS : t > H[0] && t < f10 - .2 ? RECOIL : FIGHT_POSE;
  BRAD_F(lerp(.6, 1.6, kb) + (t > H[0] ? .08 : 0), bPose, t, { mood: t > f10 - .2 && t < KK ? 'sad' : 'wide', open: t > f10 - .2 && t < KK ? .3 : 1 }, { y: up * .35 + Math.sin(kb * Math.PI) * .3, rotZ: -kb * .6 });
  const sP = t > KK - .2 ? KICK : t > H[2] - .05 ? UPPER : t > H[1] - .05 ? JAB_L : t > H[0] - .05 ? JAB_R : FIGHT_POSE;
  SAM_F(lerp(-.4, .05, ease(t, 0, H[0])), sP, t, { mood: 'angry' });
  let sh = 0; H.forEach(h => sh += shakeCam(t, h, .06)); sh += shakeCam(t, KK, .1); const [jx, jy] = hh(t, .012, 13);
  if (t < f10 - .25) cam(AX + .2 + jx + sh, 1.3 + jy + sh, lerp(4.8, 4.3, ease(t, 0, f10)), AX + .2, 1.3, 0, 44, Math.sin(t * 3) * .03);
  else if (t < KK - .2) { const bp = wpos(exSh.head); cam(bp.x - .9 + jx, bp.y - .2 + jy, 4.6, bp.x - .2, bp.y - .7, 0, 40, .05); }
  else cam(AX + .4 + jx + sh, 1.2 + jy + sh, 5.8, AX + .7, 1.2, 0, 48, -.05);
  FX = { fy: .42, fw: .4, blur: 4, bloom: .7, warm: -.08 };
  return () => { const [hb, gb] = hpAt(t, [[H[0], .7], [H[1], .55], [H[2], .38], [KK, .18]], .85); fightHud(t, 1, hb, { ghostB: gb });
    const [bx, by] = headPx(exSh); H.forEach(h => impact(t, h, bx, by)); impact(t, KK, bx, by, '#ff7a3a');
    const n = H.filter(h => t > h).length; if (n && t < f10 - .2) { const k = ease(t, H[n - 1], H[n - 1] + .15, back); ctx.save(); ctx.translate(800, 760); ctx.rotate(-.1); ctx.scale(k, k); ctx.textAlign = 'center';
      ctx.font = '900 52px Unb'; ctx.lineWidth = 10; ctx.strokeStyle = '#07060c'; ctx.strokeText('SWEAR COMBO', 0, 0); ctx.fillStyle = BEI; ctx.fillText('SWEAR COMBO', 0, 0);
      ctx.font = '900 170px Unb'; ctx.lineWidth = 18; ctx.strokeText('×' + n, 0, 160); ctx.fillStyle = '#e8642a'; ctx.fillText('×' + n, 0, 160); ctx.restore(); }
    if (t > KK) stamp(t, KK + .05, 'KIDS MODE: OFF', { x: 540, y: 760, size: 92, color: '#ff3a3a', rot: -.12 });
    drawLines(T, { f7: { y: 1500, size: 150 }, f8: { y: 1500, size: 150 }, f9: { y: 1500, size: 170 }, f10: { y: 420, size: 84, n: 18 }, f11: { y: 1540, size: 96, n: 20 } }); };
};
// 9. Ответка Брэда: кулак-таран → тень на земле, HP 3% → Sam: «Get up!» — «…One more comment.»
S.F5 = (t, T) => { arenaSet(); const HT = .55, f12 = lt('f12'), f13 = lt('f13');
  const lu = ease(t, .15, HT, k => k * k); BRAD_F(lerp(1.0, .1, lu), t > .15 ? (t > HT + .3 ? { ...POSE.stand, aL: [.3, .4, .3], aR: [.6, -.3, .5], headX: -.2 } : LUNGE_B) : FIGHT_POSE, t, { mood: 'angry' });
  const fl = ease(t, HT, HT + .5); SAM_F(lerp(-.2, -1.7, fl), t > HT ? { ...POSE.stand, aL: [.4, 1.3, .3], aR: t > f13 - .1 ? [2.4, -.2, .4] : [.4, -1.3, .3], lL: [.3, .2], lR: [-.1, .2], headX: .3 } : FIGHT_POSE, t, { mood: t > HT ? (t > f13 ? 'sad' : 'wide') : 'angry', open: t > HT && t < f12 ? .35 : 1, look: 0 }, { y: t > HT ? .12 + Math.sin(fl * Math.PI) * .5 : 0, rotZ: lerp(0, Math.PI / 2 * .94, fl), turn: lerp(Math.PI / 2, 0, fl) });
  shPhone.visible = t > f13 - .1; shPhone.rotation.set(-.4, 0, 0);
  const sh = shakeCam(t, HT, .12); const [jx, jy] = hh(t, .008, 14); const sp = wpos(shade.head);
  if (t < HT + .4) cam(AX - .3 + jx + sh, 1.25 + jy + sh, 5.0, AX + .1, 1.25, 0, 46);
  else cam(sp.x + .5 + jx, .25 + jy, lerp(2.5, 2.2, ease(t, HT, 4)), sp.x + .5, .42, 0, 62, .04);
  FX = { fy: .55, fw: .3, blur: 6, bloom: .5, warm: -.12 };
  return () => { if (t > HT + .2) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'grayscale(.75) contrast(1.15)'; ctx.drawImage(OUTC, 0, 0); ctx.restore(); const hb = .5 + .5 * Math.sin(t * 7); const g = ctx.createRadialGradient(540, 960, 300, 540, 960, 1150); g.addColorStop(0, 'rgba(160,0,0,0)'); g.addColorStop(1, `rgba(160,0,0,${.35 + .2 * hb})`); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); }
    const [x, y] = headPx(shade); impact(t, HT, x, y, '#ff3a3a'); const [hs, gs] = hpAt(t, [[HT, .03]]); fightHud(t, hs, .18, { ghostS: gs });
    drawLines(T, { f12: { y: 1400, size: 84, who: 'SAM (OFF-SCREEN)' }, f13: { y: 520, size: 92, n: 20 } }); };
};
// 10. Последний коммент (Instagram): BRAD SLAYER на 24 часа → «What's your name?» — «…Brad.» — «Wrong answer.» → K.O.
S.F6 = (t, T) => { arenaSet(); const f14 = lt('f14'), f15 = lt('f15'), f16 = lt('f16'), f17 = lt('f17'), ON = f14 + DURS.f14, KO = f17 + DURS.f17 + .15, an = lt('an3');
  const tf = Math.min(t, KO + .3); const rise = ease(t, ON, ON + .7, sm), wk = ease(t, f15, f16, sm), ko = ease(tf, KO, KO + .3);
  BRAD_F(lerp(.75, 2.4, ko), t > KO ? RECOIL : t > f16 - .2 ? { ...POSE.stand, aL: [.3, .3, .3], aR: [.6, -.4, 2.2], headZ: .25 } : { ...POSE.stand, aL: [.9, .5, 2.1], aR: [.9, -.5, 2.1], headX: -.12 }, tf, { mood: t > f16 - .2 ? 'wide' : 'angry' }, { y: ko * .6, rotZ: -ko * .9 });
  const P = t > KO - .1 ? JAB_R : t > f15 ? FIGHT_POSE : { ...POSE.stand, aL: [.4, 1.3, .3], aR: [2.4, -.2, .4], headX: .3 };
  SAM_F(lerp(-1.7, lerp(-1.6, .1, wk), rise), t > ON ? blendPose({ ...POSE.stand, aR: [2.4, -.2, .4] }, P, rise) : P, tf, { mood: t > ON ? 'angry' : 'sad', look: rise > .5 ? 1 : 0 }, { y: lerp(.12, 0, rise), rotZ: lerp(Math.PI / 2 * .94, 0, rise), turn: lerp(0, Math.PI / 2, rise) });
  shPhone.visible = t < ON + .4;
  [cloneA, cloneB].forEach((C, i) => { if (t < KO - .25 || t > KO + .3) return; fighter(C, lerp(-1.0, .1, ease(tf, KO - .25, KO)) - (i + 1) * .28, JAB_R, tf, { mood: 'angry', look: 1 }, 20 + i, { sc: 1.05, y: (i ? -.05 : .08) }); });
  const [jx, jy] = hh(t, .01, 15); const sh = shakeCam(t, KO, .14); const sp = wpos(shade.head);
  if (t < ON + .2) { const q = wpos(shade.head); cam(q.x + .5 + jx, .25 + jy, 2.3, q.x + .5, .42, 0, 62, .04); }
  else if (t < f16 - .15) cam(AX - .5 + jx, 1.1 + jy, lerp(5.2, 4.4, ease(t, ON, f16)), AX - .2, 1.15, 0, 46, .04);
  else if (t < KO - .3) { const bp = wpos(exSh.head); cam(bp.x - .7 + jx, bp.y - .3 + jy, 3.2, bp.x, bp.y - .55, 0, 38); }
  else cam(AX + .3 + jx + sh, 1.2 + jy + sh, 5.6, AX + .7, 1.2, 0, 50, -.06);
  FX = { fy: .45, fw: .4, blur: 4, bloom: .8, warm: -.05 };
  return () => { ccard('bf', 90, 240, cardK(t, f14, ON + .4), { hi: ease(t, f14, f14 + .3), size: 36 });
    if (t > ON) { const k = ease(t, ON, ON + .3, back), left = Math.max(0, 24 * 3600 - (t - ON) * 977); const hh2 = String(Math.floor(left / 3600)).padStart(2, '0'), mm = String(Math.floor(left % 3600 / 60)).padStart(2, '0'), ss = String(Math.floor(left % 60)).padStart(2, '0');
      ctx.save(); ctx.translate(540, 360); ctx.scale(k, k); pill(0, 0, `BRAD SLAYER  ·  ${hh2}:${mm}:${ss}`, { size: 44, padX: 40, padY: 26, fg: '#ffb84a', bg: 'rgba(40,10,4,.9)', maxW: 960 }); ctx.restore();
      if (t < KO + .3) { const [x, y] = headPx(shade); const g = ctx.createRadialGradient(x, y + 160, 20, x, y + 160, 420); g.addColorStop(0, `rgba(255,150,40,${.45 * rise})`); g.addColorStop(1, 'rgba(255,90,20,0)'); ctx.fillStyle = g; ctx.fillRect(x - 440, y - 300, 880, 900); } }
    const [hb] = hpAt(t, [[KO, 0]], .18); fightHud(t, lerp(.03, .03 + .6 * rise, 1), hb, { inK: t > ON - .5 ? 1 : 0 });
    if (t > KO - .25 && t < KO) { ctx.save(); ctx.globalAlpha = .6; ctx.strokeStyle = '#fff'; for (let i = 0; i < 30; i++) { const y = h1(i) * 1920; ctx.lineWidth = 3 + h1(i + 2) * 6; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y + 40); ctx.stroke(); } ctx.restore(); }
    if (t > KO) { if (t > KO + .3) freezeFX(t, KO + .3); const [bx, by] = headPx(exSh); impact(t, KO, bx, by, '#ffb84a'); if (t > KO + .3) slashCard(t, KO + .3, 'K.O.', 'BRAD SLAYER  ·  1 BRAD DOWN', { col: '#e8642a', size: 220 }); }
    drawLines(T, { f14: { hide: true }, f15: { y: 1500, size: 84, n: 20 }, f16: { y: 420, size: 110 }, f17: { y: 1500, size: 110 }, an3: { hide: true } }); };
};

// ---- ПОСЛЕ БОЯ: улица ----
// 11. Брэд уезжает; его тень (в нокауте) волочится за бампером, как коврик — «Brad! Your shadow!» — «Keep it!»
S.N1 = (t, T) => { hideAll(); hide3(); EXINK.color.set('#3a0710'); nightDoor(1, true, true); night.hyd.visible = false; car.visible = true; const n1 = lt('n1'), GO = .9;
  const dr = ease(t, GO, GO + 5.2, k => k * k * k); const cx = lerp(DX2 + 2.5, DX2 - 10, dr); car.position.set(cx, 0, .9); car.rotation.y = lerp(-.62, 0, ease(t, GO, GO + .8, sm));
  wheels.forEach(w => w.children.forEach(c => { if (c.geometry.type !== 'CylinderGeometry') c.rotation.z = -dr * 40; })); carBody.position.y = .01 * Math.sin(t * 30) * (t > GO ? 1 : 0); car.userData.door.rotation.y = 0;
  car.userData.lights.forEach(b => b.visible = true); headL.intensity = 0; carFill.intensity = 0;
  car.updateMatrixWorld(true); const rear = car.localToWorld(new THREE.Vector3(1.25, .05, 0));
  applyPose(exSh, { ...POSE.stand, aL: [2.8, .2, .1], aR: [2.8, -.2, .1], lL: [.1, .1], lR: [-.1, .1], headX: Math.sin(t * 5) * .15 }, t, { mood: 'sad', look: 0, open: .3 }, 51);
  placeShade(exSh, { x: rear.x - .05, z: rear.z + .1, rise: 0, len: 1.2, yaw: -Math.PI / 2 + (t < GO ? -.62 : lerp(-.62, 0, ease(t, GO, GO + .8))), scale: 1.6, op: 1 }); exSh.holder.position.y = .01 + Math.abs(Math.sin(t * 9)) * .03 * (t > GO ? 1 : 0);
  put(hero, DX2 - .6, -1.3, lerp(.9, 1.4, ease(t, GO, n1)), t > n1 - .1 && t < n1 + DURS.n1 + .3 ? { ...POSE.stand, aR: [2.4, -.3, .3], lean: .1 } : POSE.stand, t, { expr: 'surprised', mouth: talkG(T, 'n1'), lookX: .8 });
  put(mia, DX2 + .1, -1.8, .7, { ...POSE.stand, aL: [.7, .2, 2.2] }, t, { expr: 'surprised', wide: true, lookX: .8 }, .2, 8); setFade({ root: mia.aR.el }, .2, .35, false);
  applyPose(shade, { ...POSE.wave, aR: [0, -2.4 + Math.sin(t * 9) * .4, .9] }, t, { mood: 'happy', look: 1 }, 3); placeShade(shade, { x: DX2 - 1.0, z: WN + .03, rise: 1, scale: 1.3, turn: .3, op: 1 }); shade.holder.position.y = .1;
  applyPose(miaSh, POSE.scared, t, { mood: 'wide', look: 1 }, 7); placeShade(miaSh, { x: DX2 + 1.4, z: WN + .07, rise: 1, scale: 1.3, turn: -Math.PI / 2, op: .95 }); miaSh.holder.position.y = .3;
  const [jx, jy] = hh(t, .012, 16); const fx = Math.max(DX2 - 3.5, Math.min(DX2 + 2.2, (car.position.x + DX2 - .3) / 2)); cam(fx + jx, 2.1 + jy, 7.4, fx - .2, .9, -1.0, 50);
  FX = { fy: .5, fw: .35, blur: 5, bloom: .55, warm: -.02 };
  return () => { car.userData.lights.forEach(b => { const p = wpos(b); const [x, y] = toScreen(p.x, p.y, p.z); const g = ctx.createRadialGradient(x, y, 3, x, y, 130); g.addColorStop(0, 'rgba(255,248,220,.9)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.fillRect(x - 140, y - 140, 280, 280); });
    { const p = wpos(exSh.head); const [x, y] = toScreen(p.x, p.y + .1, p.z); ctx.save(); ctx.font = '900 44px Unb'; ctx.fillStyle = '#ffd36a'; ctx.textAlign = 'center'; for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; ctx.fillText('★', x + Math.cos(a) * 60, y - 40 + Math.sin(a) * 20); } ctx.restore(); }
    drawLines(T, { n1: { y: 1500, size: 80 }, n2: { y: 1500, size: 96, who: 'BRAD (FROM THE CAR)' } }); };
};
// 12. Тень Mia возвращается к хозяйке — Mia снова плотная: «I'm solid. I'm… I'm SOLID!» — тени обнимаются
S.N2 = (t, T) => { hideAll(); hide3(); nightDoor(1, true, true); night.hyd.visible = false; const n3 = lt('n3'), BK = .8, HUG = n3 + DURS.n3 - .2;
  const back2 = ease(t, 0, BK, sm), solid = ease(t, BK, BK + .5), hug = ease(t, HUG, HUG + .5, sm);
  setFade({ root: mia.aR.el }, lerp(.2, 1, solid), lerp(.35, 1, solid), false);
  const jump = t > n3 + DURS.n3 * .55 && t < HUG ? Math.abs(Math.sin((t - n3) * 9)) * .12 : 0;
  put(hero, lerp(DX2 - .6, DX2 - .35, hug), -1.3, Math.PI / 2 - .3, hug > .1 ? { ...POSE.stand, aL: [1.2, .3, 1.2], aR: [1.2, -.3, 1.2], lean: .1 } : POSE.stand, t, { expr: 'happy', smile: 1, lookX: .7 });
  put(mia, lerp(DX2 + .1, DX2 - .1, hug), lerp(-1.8, -1.45, hug), -Math.PI / 2 + .4 - hug * .2, hug > .1 ? { ...POSE.stand, aL: [1.3, .3, 1.0], aR: [1.3, -.3, 1.0], lean: .1 } : t > n3 ? { ...POSE.stand, aR: [1.6, -.2, .5], aL: [.3, .3, .3] } : { ...POSE.stand, aR: [1.0, -.1, 1.4], headX: .35 }, t,
    { expr: t > n3 ? 'happy' : 'surprised', wide: t > BK, smile: 1, mouth: talkG(T, 'n3'), lookX: t > n3 ? -.6 : .2, lookY: t < n3 ? -.6 : 0 }, .2 + jump, 8);
  applyPose(miaSh, hug > .1 ? { ...POSE.stand, aL: [1.3, .3, 1.0], aR: [1.3, -.3, 1.0], lean: .15 } : walk(back2 * 2.2, .2), t, { mood: 'happy', look: -1 }, 7);
  placeShade(miaSh, { x: lerp(lerp(DX2 + 1.8, DX2 + .2, back2), DX2 - .1, hug), z: WN + .07, rise: 1, scale: 1.3, turn: -Math.PI / 2, op: 1 }); miaSh.holder.position.y = .3 + jump;
  applyPose(shade, hug > .1 ? { ...POSE.stand, aL: [1.2, .3, 1.2], aR: [1.2, -.3, 1.2], lean: .15 } : { ...POSE.stand, aR: [2.6, -.2, .2] }, t, { mood: 'happy', look: 1 }, 3); placeShade(shade, { x: lerp(DX2 - .85, DX2 - .4, hug), z: WN + .03, rise: 1, scale: 1.3, turn: Math.PI / 2, op: 1 }); shade.holder.position.y = .1;
  const [jx, jy] = hh(t, .012, 17); cam(DX2 + .1 + jx, 1.3 + jy, lerp(4.4, 3.6, ease(t, 0, 4, sm)), DX2 - .2, 1.2, -1.8, 38);
  FX = { fy: .45, fw: .3, blur: 6, bloom: .5, warm: .02 };
  return () => { if (t > BK - .1 && t < BK + 1.2) { const p = wpos(mia.aR.hand); const [x, y] = toScreen(p.x, p.y, p.z); burst(t - BK, x, y, '#ffe8a0', 18, 420); sparks(t, x, y, 1 - ease(t, BK + .6, BK + 1.2)); }
    if (hug > .3) { const [x, y] = toScreen(DX2 - .25, 2.2, WN); heartsFloat(t, x, y, hug * .8, 360, 10); }
    drawLines(T, { n3: { y: 1500, size: 80 } }); };
};

// ---- КРЫША НОЧЬЮ: «без них» ----
const starTex = canvasTex(720, 1280, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); [[0, '#03040e'], [.55, '#0b1030'], [.8, '#1c1a48'], [1, '#3a2a5a']].forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.save(); g.translate(w * .5, h * .4); g.rotate(-.5); const mw = g.createLinearGradient(0, -120, 0, 120); mw.addColorStop(0, 'rgba(160,150,255,0)'); mw.addColorStop(.5, 'rgba(190,180,255,.22)'); mw.addColorStop(1, 'rgba(160,150,255,0)'); g.fillStyle = mw; g.fillRect(-900, -120, 1800, 240); g.restore();
  for (let i = 0; i < 900; i++) { const x = h1(i) * w, y = h1(i + 1e3) * h * .85, r = h1(i + 2e3) < .03 ? 2.2 : h1(i + 3e3) * 1.2 + .3; g.fillStyle = `rgba(255,${230 + h1(i + 5) * 25},${210 + h1(i + 6) * 45},${.4 + h1(i + 4e3) * .6})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
const roofN = (() => { const g = new THREE.Group();
  const hemiN = new THREE.HemisphereLight('#7a8aff', '#2a1a40', 1.1); g.add(hemiN); const moon = new THREE.DirectionalLight('#9ab0ff', 1.6); moon.position.set(3, 5, 4); g.add(moon);
  const tar = mesh(G.plane(40, 30), clay('#1c1826'), false, true); tar.rotation.x = -Math.PI / 2; g.add(tar);
  const para = mesh(G.rbox(16, .55, .3, .05), clay('#2a2436')); para.position.set(0, .27, -2.6); g.add(para);
  const stair = mesh(G.rbox(.4, 2.0, 4.2, .05), clay('#b8a8b8', { roughness: 1 })); stair.position.set(-1.75, 1.0, -.3); g.add(stair);
  const blanket = mesh(G.plane(1.9, 1.5), new THREE.MeshStandardMaterial({ roughness: 1, map: canvasTex(128, 128, (c) => { c.fillStyle = '#c8344a'; c.fillRect(0, 0, 128, 128); c.fillStyle = 'rgba(255,240,220,.55)'; for (let i = 0; i < 128; i += 32) { c.fillRect(i, 0, 8, 128); c.fillRect(0, i, 128, 8); } c.fillStyle = 'rgba(40,10,20,.35)'; for (let i = 16; i < 128; i += 32) { c.fillRect(i, 0, 4, 128); c.fillRect(0, i, 128, 4); } }) }), false, true);
  blanket.rotation.x = -Math.PI / 2; blanket.position.set(0, .01, 0); g.add(blanket);
  const lantern = new THREE.Group(); lantern.add(mesh(G.rbox(.16, .26, .16, .03), clay('#2a2020'))); const lb = mesh(G.sph(.07, 14), glow('#ffd08a', 2.4), false, false); lb.position.y = .02; lantern.add(lb); lantern.position.set(1.05, .13, .15); g.add(lantern);
  const lampL = new THREE.PointLight('#ffb870', 6, 6, 1.4); lampL.position.set(1.05, .4, .2); g.add(lampL);
  const flash = new THREE.PointLight('#cfe0ff', 0, 12, 1.0); flash.position.set(1.6, 3.5, -1.0); g.add(flash);
  for (let i = 0; i < 50; i++) { const x = -45 + h1(i + 70) * 90, z = -12 - h1(i + 71) * 50, hgt = 6 + h1(i + 72) * 18; building(g, x, z, 2 + h1(i + 73) * 3, hgt, 2 + h1(i + 74) * 2, '#141224', '#ffcf7a', 400 + i, .3).position.y = hgt / 2 - 22; }
  for (let i = 0; i < 6; i++) { const ant = mesh(G.cyl(.02, .03, 1.6), clay('#0e0c16')); ant.position.set(-6 + i * 2.6, .8, -3 - h1(i) * 2); g.add(ant); }
  reg('roofN', g, starTex, new THREE.Fog('#0b0c24', 30, 90)); return { g, lb, lampL, flash, hemiN, lantern, stair };
})();
const WX = -1.75 + .21, SITF = { lL: [1.45, .05], lR: [1.45, .25], aL: [.4, .5, .4], aR: [.4, -.5, .4], lean: -.15, headX: -.25 };
// тень на боковой стене (лицом к +x): u — вдоль стены, y — высота
function wallPlace(Sh, u, y, { sc = 1, turn = Math.PI / 2, op = 1 } = {}) { placeShade(Sh, { x: 0, z: 0, rise: 1, scale: sc, turn, op }); Sh.holder.position.set(WX + .02, y, u); Sh.holder.rotation.y = Math.PI / 2; }
function roofBase(t, { lamp = 1, flash = 0 } = {}) { useSet('roofN'); hideAll(); hide3(); roofN.lampL.intensity = 6 * lamp; roofN.lb.visible = lamp > .5; roofN.flash.intensity = 60 * flash; roofN.hemiN.intensity = 1.1 + .9 * flash; }
const seatPair = (t, { lean = 0, look = 0, kiss = 0, faceS = {}, faceM = {} } = {}) => {
  put(hero, -.28 + lean * .08, .05, Math.PI + .25 - kiss * .9, { ...SITF, lean: -.15 + kiss * .3, headX: -.25 - look * .2 + kiss * .2, headY: -kiss * .3, aR: [.5 + kiss * .7, -.3, .8] }, t, { expr: 'happy', smile: .7, lookY: .6 * look, ...faceS }, -.3, 1);
  put(mia, .28 - lean * .08, .05, Math.PI - .25 + kiss * .9, { ...SITF, lean: -.15 + kiss * .3, headX: -.25 - look * .2 + kiss * .2, headY: kiss * .3, aL: [.5 + kiss * .7, .3, .8] }, t, { expr: 'happy', smile: .8, lookY: .6 * look, ...faceM }, -.28, 8); mia.tail.rotation.x = .1; };
// 13. Крыша, фонарик: тени на стене рядом → Sam гасит: «Zero light.» — «Zero shadows.» — «Finally. Just us.»
S.R1 = (t, T) => { const r1 = lt('r1'), OFF = r1 + .1; const lamp = t < OFF ? 1 : 0; roofBase(t, { lamp });
  seatPair(t, { look: ease(t, OFF + .5, OFF + 1.5), faceS: { mouth: talkG(T, 'r1'), lookX: t > OFF ? 0 : .6 }, faceM: { mouth: talkG(T, 'r2', 'r3'), lookX: t > lt('r3') ? -.7 : 0 } });
  if (t > r1 - .5 && t < OFF + .2) applyPose(hero, { ...SITF, aR: [1.2, -.9, .3], lean: .1 }, t, { expr: 'happy', smile: .6, mouth: talkG(T, 'r1') }, 1);
  [[shade, -.75, 3], [miaSh, .25, 7]].forEach(([Sh, u, s]) => { applyPose(Sh, { ...SITF, lean: -.1 }, t, { mood: 'calm', look: s === 3 ? 1 : -1 }, s); wallPlace(Sh, u, .05, { sc: 1.25, turn: Math.PI / 2, op: lamp }); });
  const [jx, jy] = hh(t, .01, 18);
  if (t < r1 - .3) { const k = ease(t, 0, r1, sm); cam(lerp(1.8, 1.4, k) + jx, lerp(2.2, 1.7, k) + jy, lerp(3.6, 3.0, k), -.5, .5, -.3, 46); }
  else cam(.15 + jx, 1.15 + jy, lerp(2.3, 2.0, ease(t, r1, 6)), -.1, 1.2, -6, 54);
  FX = { fy: .55, fw: .3, blur: 5, bloom: .7, warm: lamp ? .04 : -.06 };
  return () => { if (t > OFF && t < OFF + .08) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, 1080, 1920); }
    if (t > OFF + .6) motes(t, { x: 540, y: 500, w: 1000, h: 700, n: 20, color: '255,250,230', a: .5, size: 3 });
    drawLines(T, { r1: { y: 1560, size: 76 }, r2: { y: 1560, size: 76 }, r3: { y: 1560, size: 76 } }); };
};
// 14. Тянутся поцеловаться → болид освещает стену: тени сидят рядом с попкорном и смотрят — «Seriously?!» — «Don't mind us.»
S.R2 = (t, T) => { const M0 = 1.0, r4 = lt('r4'), r5 = lt('r5'); const fl = ease(t, M0, M0 + .3) * (1 - ease(t, r5 + DURS.r5 + .3, r5 + DURS.r5 + 1.0)); roofBase(t, { lamp: 0, flash: fl });
  const lean = ease(t, .1, M0, sm) * (1 - ease(t, M0 + .1, M0 + .5, sm) * .8);
  seatPair(t, { kiss: lean, faceS: { mouth: talkG(T, 'r4'), expr: t > M0 + .2 ? 'surprised' : 'happy', wide: t > M0 + .2, lookX: t > M0 + .3 ? 1 : 0, lid: lean * .7 }, faceM: { expr: t > M0 + .2 ? 'surprised' : 'happy', lookX: t > M0 + .3 ? 1 : 0, lid: lean * .7 } });
  if (t > M0 + .3) { hero.root.rotation.y = Math.PI - .6; mia.root.rotation.y = Math.PI - .4; }
  const munch = Math.sin(t * 11) * .5 + .5;
  applyPose(shade, { ...SITF, aR: [1.0 + munch * .5, -.2, 2.2], aL: [.6, .5, 1.6] }, t, { mood: t > r5 ? 'sly' : 'wide', look: 1 }, 3); wallPlace(shade, -.4, .05, { sc: 1.25, turn: Math.PI / 2 - .6, op: fl });
  applyPose(miaSh, { ...SITF, aL: [.9 + (1 - munch) * .4, .2, 2.2] }, t, { mood: 'wide', look: -1 }, 7); wallPlace(miaSh, .25, .05, { sc: 1.25, turn: Math.PI / 2 - .4, op: fl });
  popcorn.visible = fl > .05; popcorn.position.set(WX + .03, .25, -.08); popcorn.rotation.set(0, Math.PI / 2, 0); popcorn.scale.set(1.1, 1.1, .05);
  const [jx, jy] = hh(t, .01, 19);
  if (t < M0 + .5) cam(1.0 + jx, .95 + jy, -2.4, -.05, .5, .05, 38);
  else cam(2.6 + jx, 1.2 + jy, lerp(-2.2, -1.9, ease(t, M0, 4)), -.7, .65, -.1, 44, .03);
  FX = { fy: .5, fw: .3, blur: 5, bloom: .6 + fl * .3, warm: -.1 };
  return () => { if (t > M0 - .1 && t < M0 + 1.2) { const k = ease(t, M0 - .1, M0 + 1.2); ctx.save(); const x = lerp(1100, -100, k), y = lerp(80, 520, k); const g = ctx.createLinearGradient(x, y, x + 360, y - 140); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.2, 'rgba(180,210,255,.8)'); g.addColorStop(1, 'rgba(120,160,255,0)'); ctx.strokeStyle = g; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 360, y - 140); ctx.stroke(); ctx.restore(); }
    if (fl > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(120,150,255,${.12 * fl})`; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); }
    drawLines(T, { r4: { y: 1560, size: 92 }, r5: { y: 420, size: 96 } }); };
};
// 15. Смеются, целуются; второй болид — тени на стене тоже целуются; кран вверх, в звёзды
S.R3 = (t, T) => { const M1 = 1.6, fl = ease(t, M1, M1 + .3) * (1 - ease(t, 3.4, 4.2)); roofBase(t, { lamp: 0, flash: fl });
  const kiss = ease(t, .5, 1.4, sm); seatPair(t, { kiss, faceS: { expr: 'happy', smile: 1, lid: kiss * .9 }, faceM: { expr: 'happy', smile: 1, lid: kiss * .9 } });
  kissPair(t, 0, .05, 0, { sc: 1.2, gap: .12, heat: .7 }); [[shade, -.12], [miaSh, .12]].forEach(([Sh, u]) => { const y = Sh.holder.position.y; placeShade(Sh, { x: 0, z: 0, rise: 1, scale: 1.2, turn: Sh === shade ? Math.PI / 2 : -Math.PI / 2, op: fl }); Sh.holder.position.set(WX + .02, y, -.2 - u); Sh.holder.rotation.y = Math.PI / 2; });
  const up = ease(t, 2.6, 4.2, sm); const [jx, jy] = hh(t, .008, 20);
  cam(lerp(2.4, .3, up) + jx, lerp(1.1, 2.4, up) + jy, lerp(-2.2, 2.6, up), lerp(-.6, -.2, up), lerp(.6, 4.5, up), lerp(-.1, -8, up), lerp(42, 50, up));
  FX = { fy: lerp(.5, .7, up), fw: .3, blur: 5, bloom: .7, warm: -.06 };
  return () => { if (kiss > .5 && t < 3) { const p = wpos(hero.head), q = wpos(mia.head); const [x, y] = toScreen((p.x + q.x) / 2, (p.y + q.y) / 2 + .2, (p.z + q.z) / 2); heartsFloat(t, x, y, .8, 260, 10); }
    if (t > M1 - .1 && t < M1 + 1.0) { const k = ease(t, M1 - .1, M1 + 1.0); ctx.save(); ctx.strokeStyle = 'rgba(230,240,255,.95)'; ctx.lineWidth = 12; ctx.lineCap = 'round'; const x = lerp(-60, 1140, k), y = lerp(160, 420, k); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 300, y - 70); ctx.stroke(); ctx.restore(); }
    if (fl > .3) { const p = wpos(shade.head); const [x, y] = toScreen(p.x, p.y, p.z); heartsFloat(t, x, y - 40, fl * .7, 200, 8); } };
};
// 16. ФИНАЛ: звёзды, рукописное THE END, спасибо 9 легендам, «Comment more. I'll swear more.»
S.END = (t, T) => { roofBase(t, { lamp: 0 }); seatPair(t, { kiss: 1 }); const [jx, jy] = hh(t, .006, 21); cam(.3 + jx, 2.4 + jy + t * .05, 2.6, -.2, 4.6 + t * .1, -8, 50); FX = { fy: .7, fw: .3, blur: 5, bloom: .7, warm: -.06 };
  const e1 = lt('e1');
  return () => { ctx.save(); ctx.fillStyle = 'rgba(3,4,14,.35)'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
    const wk = ease(t, .2, 1.4); ctx.save(); ctx.translate(540, 560); ctx.rotate(-.05); ctx.textAlign = 'center'; ctx.font = '700 230px Cav'; ctx.lineJoin = 'round'; const s = 'The End'; const vis = s.slice(0, Math.ceil(wk * s.length));
    ctx.shadowColor = 'rgba(255,240,215,.95)'; ctx.shadowBlur = 40; ctx.lineWidth = 34; ctx.strokeStyle = 'rgba(255,240,215,.95)'; ctx.strokeText(vis, 0, 0); ctx.shadowBlur = 0; ctx.fillStyle = '#07060c'; ctx.fillText(vis, 0, 0); ctx.restore();
    const ck = ease(t, 1.3, 1.7, back); if (ck > 0) { ctx.save(); ctx.translate(540, 760); ctx.scale(ck, ck); pill(0, 0, 'POWERED BY 9 LEGENDS', { size: 40, padX: 40, padY: 24, fg: '#e8c8ff', maxW: 980 }); ctx.restore(); }
    const names = ['MehmetCosar2016', 'NatiaRtveliashvili33', 'Eduardoignaci0', 'sashiforever23883', 'PhilippeRoebroeck', 'homo_sapien-r4e', 'Donny', 'blue_firesckull'];
    names.forEach((n, i) => { const k = ease(t, 1.7 + i * .12, 2.0 + i * .12); if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; ctx.font = '700 34px Unb'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#07060c'; ctx.lineWidth = 7; const x = 540 + (i % 2 ? 230 : -230), y = 880 + Math.floor(i / 2) * 62; ctx.strokeText(n, x, y); ctx.fillText(n, x, y); ctx.restore(); });
    drawLines(T, { e1: { y: 1440, size: 100, n: 16 } }); };
};


// ======================================================================================
// ===================== СЕРИЯ 3, v2 (по отзыву 2026-12-02) =============================
// ======================================================================================
// HUD в стиле файтинга теней (как в финале 2-й серии): круглые портреты, имена, полоски, таймер
function sfHud(t, { inK = 1, hpS = 1, hpB = 1, gS = hpS, gB = hpB, timer = '99' } = {}) { ctx.save(); ctx.translate(0, lerp(-340, 0, inK));
  const port = (x, big) => { ctx.save(); const g = ctx.createRadialGradient(x, 200, 30, x, 200, 96); g.addColorStop(0, big ? '#ffd0c0' : '#d8f0e8'); g.addColorStop(1, big ? '#8a2a2a' : '#5a8a88'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, 200, 90, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(x, 200, 86, 0, 7); ctx.clip(); ctx.fillStyle = big ? '#120406' : '#07090a';
    if (big) { ctx.beginPath(); ctx.moveTo(x - 95, 300); ctx.lineTo(x - 70, 236); ctx.lineTo(x + 70, 236); ctx.lineTo(x + 95, 300); ctx.fill(); ctx.beginPath(); ctx.arc(x, 196, 44, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + 10, 154, 46, 20, -.15, 0, 7); ctx.fill();
      ctx.fillStyle = '#ff2a2a'; ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 16; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(x + sd * 6, 192); ctx.lineTo(x + sd * 30, 182); ctx.lineTo(x + sd * 28, 196); ctx.fill(); }); }
    else { ctx.beginPath(); ctx.ellipse(x, 300, 66, 62, 0, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.arc(x, 198, 38, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 12; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.ellipse(x + sd * 14, 196, 9, 4, 0, 0, 7); ctx.fill(); }); }
    ctx.restore(); ctx.lineWidth = 8; ctx.strokeStyle = '#1a2a2c'; ctx.beginPath(); ctx.arc(x, 200, 90, 0, 7); ctx.stroke(); ctx.restore(); };
  port(130, false); port(950, true);
  const bar = (x0, dir, name, hp, gh) => { const w = 300; ctx.save(); ctx.fillStyle = 'rgba(20,12,8,.8)'; ctx.fillRect(dir > 0 ? x0 : x0 - w, 168, w, 18); ctx.fillStyle = '#fff'; ctx.fillRect(dir > 0 ? x0 : x0 - w * gh, 168, w * gh, 18);
    ctx.fillStyle = hp < .25 && Math.sin(t * 22) > 0 ? '#ff2a3a' : '#e8642a'; ctx.fillRect(dir > 0 ? x0 : x0 - w * hp, 168, w * hp, 18);
    ctx.font = '900 34px Unb'; ctx.fillStyle = BEI; ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 6; ctx.textAlign = dir > 0 ? 'left' : 'right'; ctx.strokeText(name, x0, 150); ctx.fillText(name, x0, 152); ctx.restore(); };
  bar(240, 1, 'SHADOW', hpS, gS); bar(840, -1, 'BRAD', hpB, gB);
  ctx.font = '900 92px Unb'; ctx.textAlign = 'center'; ctx.fillStyle = BEI; ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 8; ctx.strokeText(timer, 540, 210); ctx.fillText(timer, 540, 210); ctx.restore(); }
// кистевой логотип SHADOW FIGHT (иконка серии): мазок + надпись, k — появление
function sfLogo(t, t0, { y = 900, sc = 1, sub = '' } = {}) { const k = ease(t, t0, t0 + .25, back); if (k <= 0) return; const sw = ease(t, t0, t0 + .3, sm);
  ctx.save(); ctx.translate(540, y); ctx.scale(sc, sc); ctx.fillStyle = '#9a1a14'; ctx.globalAlpha = .92; ctx.beginPath(); ctx.moveTo(-450, 40);
  for (let i = 0; i <= 20; i++) ctx.lineTo(-450 + i * 45 * sw, 32 - Math.sin(i * 1.7) * 10 - i * .8); for (let i = 20; i >= 0; i--) ctx.lineTo(-450 + i * 45 * sw, 76 + Math.cos(i * 2.1) * 8 + i * .6); ctx.fill(); ctx.globalAlpha = 1;
  ctx.scale(k, k); ctx.rotate(-.04); ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.font = '170px Brush'; ctx.lineWidth = 28; ctx.strokeStyle = '#05080a'; ctx.strokeText('SHADOW', 0, -100); ctx.strokeText('FIGHT', 20, 60);
  ctx.fillStyle = '#f2e2c0'; ctx.fillText('SHADOW', 0, -100); ctx.fillText('FIGHT', 20, 60);
  if (sub) { ctx.font = '96px Brush'; ctx.lineWidth = 20; ctx.strokeText(sub, 30, 190); ctx.fillStyle = '#ff4a1c'; ctx.fillText(sub, 30, 190); } ctx.restore(); }
// маркерная пометка (как «“tactical”» в повторе 2-й серии)
function marker(t, t0, x, y, rx, ry, text, tx, ty) { const k = ease(t, t0, t0 + .35); if (k <= 0) return; ctx.save(); ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, -.15, -1.6, -1.6 + k * 6.6); ctx.stroke();
  if (text && t > t0 + .3) { ctx.font = '700 76px Cav'; ctx.fillStyle = '#ffe14a'; ctx.textAlign = 'center'; ctx.save(); ctx.translate(tx, ty); ctx.rotate(-.08); ctx.strokeStyle = 'rgba(7,6,12,.8)'; ctx.lineWidth = 10; ctx.strokeText(text, 0, 0); ctx.fillText(text, 0, 0); ctx.restore(); } ctx.restore(); }
function arrow(t, t0, x0, y0, x1, y1) { const k = ease(t, t0, t0 + .3); if (k <= 0) return; const x = lerp(x0, x1, k), y = lerp(y0, y1, k), a = Math.atan2(y1 - y0, x1 - x0); ctx.save(); ctx.strokeStyle = '#ffe14a'; ctx.fillStyle = '#ffe14a'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke(); if (k > .9) { ctx.beginPath(); ctx.moveTo(x1 + Math.cos(a) * 10, y1 + Math.sin(a) * 10); ctx.lineTo(x1 - Math.cos(a - .5) * 50, y1 - Math.sin(a - .5) * 50); ctx.lineTo(x1 - Math.cos(a + .5) * 50, y1 - Math.sin(a + .5) * 50); ctx.fill(); } ctx.restore(); }
const hpBlink = (t, t0) => t > t0 && t < t0 + .08;
// 1. ХУК: логотип SHADOW FIGHT → прыжок тени зависает в воздухе (шкала силы: 9 комментов) → истерика с матом → кулак Брэда
S.H = (t, T) => { arenaSet(); const h1 = lt('h1'), h2 = lt('h2'), h3 = lt('h3'), HIT = h3 + DURS.h3 - .3; const hit = ease(t, HIT, HIT + .35);
  const tap = Math.abs(Math.sin(t * 7)) * .25;
  BRAD_F(lerp(.75, .1, ease(t, HIT - .15, HIT, k => k * k)), t > HIT - .15 ? LUNGE_B : t > h2 ? { ...POSE.stand, aL: [.9, .5, 2.1], aR: [.9, -.5, 2.1], lR: [tap, tap * .5], headX: -.1 } : FIGHT_POSE, t, { mood: 'angry', look: -1 });
  const rant = t > h3 ? Math.sin(t * 26) : 0;
  const P = t > HIT ? RECOIL : t > h3 ? { ...POSE.stand, aL: [2.6 + rant * .4, .4, .3], aR: [2.6 - rant * .4, -.4, .3], lL: [.4 + rant * .3, .5], lR: [.2 - rant * .3, .6], headX: -.2 } : t > h2 ? { ...POSE.stand, aR: [1.6, -.1, .05], aL: [.4, .6, 2.0], lean: .2, lL: [.5, .6], lR: [-.2, .4] } : t > h1 ? { ...LUNGE, aR: [1.0, -.3, 1.9], aL: [.4, .6, 1.8], headX: .2 } : LUNGE;
  SAM_F(lerp(-.5, -3.5, hit), P, t, { mood: t > h1 ? 'wide' : 'angry', look: t > h2 && t < HIT ? 0 : 1 }, { y: lerp(.55, 1.2, hit) + (t > h3 ? Math.sin(t * 13) * .03 : 0), turn: t > h2 && t < HIT ? lerp(Math.PI / 2, .2, ease(t, h2, h2 + .25)) : Math.PI / 2, rotZ: hit * 2.5 });
  shPhone.visible = t > h1 - .2 && t < h2; shPhone.rotation.set(-1.2, 0, 0);
  const [jx, jy] = hh(t, .012, 22); const sh = shakeCam(t, HIT, .12) + (t > h3 && t < HIT ? Math.sin(t * 40) * .01 : 0); const hp = wpos(shade.head);
  if (t < h1 - .3) cam(AX + lerp(-.2, .1, ease(t, 0, h1)) + jx, 1.25 + jy, lerp(6.2, 5.2, ease(t, 0, h1)), AX, 1.3, 0, 44, -.04);
  else if (t < h2 - .1) cam(hp.x + .8 + jx, hp.y - .05 + jy, 3.8, hp.x + .15, hp.y - .5, 0, 40, .04);
  else if (t < HIT - .2) cam(hp.x + .1 + jx + sh, hp.y + jy + sh, lerp(3.4, 2.8, ease(t, h2, HIT)), hp.x, hp.y - .45, 0, 40, -.05);
  else cam(AX - .6 + jx + sh, 1.3 + jy + sh, 4.6, AX - .3, 1.25, 0, 50, -.08);
  FX = { fy: .45, fw: .4, blur: 4, bloom: .6, warm: -.08 };
  return () => { if (t < .5) sfLogo(t, 0, { y: 900, sc: lerp(1.15, 1, ease(t, 0, .5)) }); if (t > .35 && t < .5) { ctx.fillStyle = `rgba(255,255,255,${1 - (t - .35) / .15})`; ctx.fillRect(0, 0, 1080, 1920); }
    sfHud(t, { inK: ease(t, .4, .7, back), hpS: 1, hpB: 1, timer: '99' });
    // шкала силы от комментов: заряжается — и застревает на 9 %
    const pk = ease(t, .55, .8, back); if (pk > 0 && t < HIT) { const fk = ease(t, .7, h1 + .4); const pw = .09 * fk; ctx.save(); ctx.translate(540, 1640); ctx.scale(pk, pk);
      ctx.fillStyle = 'rgba(7,6,12,.85)'; rr(-400, -30, 800, 50, 25); ctx.fill(); const pg = ctx.createLinearGradient(-400, 0, 400, 0); pg.addColorStop(0, '#8a4aff'); pg.addColorStop(1, '#e070ff'); ctx.fillStyle = pg; rr(-396, -26, Math.max(30, 792 * pw), 42, 21); ctx.fill();
      ctx.font = '800 30px Unb'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(`SHADOW POWER  ${Math.round(pw * 100)}%`, -390, 70); ctx.textAlign = 'right'; ctx.fillStyle = '#e8c8ff'; ctx.fillText(`${Math.round(9 * fk)} COMMENTS`, 400, 70);
      if (t > h1 && Math.sin(t * 18) > 0) { ctx.fillStyle = '#ff3a3a'; ctx.font = '900 40px Unb'; ctx.textAlign = 'center'; ctx.fillText('LOW POWER', 0, -60); } ctx.restore(); }
    if (t > HIT) { const [bx, by] = headPx(shade); impact(t, HIT, 540, 900, '#ff4a1c'); stamp(t, HIT + .03, 'BAM!', { x: 560, y: 820, size: 220, color: '#ff4a1c', rot: -.18 }); }
    drawLines(T, { h1: { y: 1380, size: 104 }, h2: { y: 1340, size: 92, n: 18 }, h3: { y: 1340, size: 100, n: 16 } }); };
};
// 2. Избиение: склейки-удары с разных сторон, счётчик комбо, «Brutal!», стоп-кадр: рекорд 0–2 → «Stay down, shorty.»
const BEAT = [[0, 'u'], [.45, 'j'], [.8, 'k'], [1.2, 'j'], [1.5, 'u'], [1.85, 'k'], [2.3, 'slam']];
S.B = (t, T) => { arenaSet(); const a4 = lt('an4'), b1 = lt('b1'), FZ = a4 - .05, F1 = FZ + 1.15;
  const tf = t > FZ && t < F1 ? FZ : t; let bi = 0; BEAT.forEach(([b], i) => { if (tf >= b) bi = i; }); const [b0, kind] = BEAT[bi]; const d = tf - b0;
  const down = tf > 2.3; const bP = kind === 'u' ? UPPER : kind === 'k' ? KICK : kind === 'slam' ? { ...POSE.stand, aL: [2.6, .3, .2], aR: [2.6, -.3, .2], lean: .4 } : JAB_R;
  BRAD_F(down ? .2 : .45, t > b1 - .3 ? { ...POSE.stand, aL: [.9, .5, 2.1], aR: [.9, -.5, 2.1], lean: .2, headX: .3 } : blendPose(FIGHT_POSE, bP, ease(d, 0, .08)), tf, { mood: 'angry' }, { rotZ: 0 });
  const air = kind === 'u' ? Math.sin(clamp(d / .45) * Math.PI) * .7 : kind === 'k' ? .2 : 0;
  SAM_F(down ? -.45 : -.25 - (kind === 'k' ? d * .6 : d * .2), down ? { ...POSE.stand, aL: [.4, 1.3, .3], aR: [.4, -1.3, .3] } : RECOIL, tf, { mood: 'wide', open: .4, look: 1 }, { y: down ? .1 : air, rotZ: down ? Math.PI / 2 * .94 : kind === 'u' ? d * 6 : .3, turn: down ? 0 : Math.PI / 2 });
  const [jx, jy] = hh(t, .01, 23); const sh = shakeCam(tf, b0, .09); const side = bi % 2 ? 1 : -1;
  if (t > b1 - .3) { const bp = wpos(exSh.head); cam(AX - .1 + jx, .35 + jy, 3.0, AX + .1, 1.4, 0, 52, .06); }
  else if (!down) cam(AX + side * 1.4 + jx + sh, 1.0 + jy + sh + bi * .05, 3.6 + bi * .15, AX - .1, 1.2, 0, 46, side * .08);
  else cam(AX - .2 + jx + sh, 1.6 + jy + sh, 4.8, AX - .1, .6, 0, 46);
  FX = { fy: .45, fw: .4, blur: 4, bloom: .6, warm: -.08 };
  const hits = Math.min(27, Math.floor(tf * 11));
  return () => { const [x, y] = headPx(shade); if (d < .25) impact(tf, b0, x, y, bi % 2 ? '#ffd36a' : '#fff');
    sfHud(t, { hpS: lerp(1, .02, ease(tf, 0, 2.4)), gS: lerp(1, .02, ease(tf, .3, 2.8)), hpB: 1, timer: '98' });
    if (t < b1 - .3) { ctx.save(); ctx.translate(820, 640); ctx.rotate(-.1); ctx.textAlign = 'center'; ctx.font = '900 48px Unb'; ctx.lineWidth = 10; ctx.strokeStyle = '#07060c'; ctx.strokeText('BRAD COMBO', 0, 0); ctx.fillStyle = BEI; ctx.fillText('BRAD COMBO', 0, 0);
      const pz = 1 + .25 * Math.exp(-(tf % .09) * 30); ctx.scale(pz, pz); ctx.font = '900 150px Unb'; ctx.lineWidth = 18; ctx.strokeText('×' + hits, 0, 150); ctx.fillStyle = '#ff4a1c'; ctx.fillText('×' + hits, 0, 150); ctx.restore(); }
    if (t > FZ && t < F1) { freezeFX(t, FZ); slashCard(t, FZ, 'BRUTAL!', 'RECORD: 0 – 2  ·  LOST TO: PIXEL (CAT), BRAD', { col: '#ff4a1c', size: 150 }); }
    drawLines(T, { an4: { hide: true }, b1: { y: 420, size: 96 } }); };
};
// ---- улица: хитрость со светом ----
const samPhone = new THREE.Group(); { samPhone.add(mesh(G.rbox(.07, .13, .012, .01), clay('#15161e', { roughness: .3 }))); const fl = mesh(G.sph(.018, 10), glow('#ffffff', 3), false, false); fl.position.set(.02, .05, -.01); samPhone.add(fl); samPhone.userData.fl = fl; }
hero.aR.hand.add(samPhone); samPhone.position.set(0, -.06, .03); samPhone.visible = false;
const phoneL = new THREE.PointLight('#f4f8ff', 0, 7, 1.2); night.g.add(phoneL);
const pix3 = makeCat(); pix3.g.traverse(o => { if (o.isMesh) o.castShadow = false; }); pix3.g.scale.setScalar(1.15); night.g.add(pix3.g); pix3.g.visible = false;
const hide3b = () => { samPhone.visible = false; phoneL.intensity = 0; pix3.g.visible = false; };
function carParked(lit = 1) { car.visible = true; car.position.set(DX2 + 2.5, 0, .9); car.rotation.y = -.62; carBody.position.y = .012 * Math.abs(Math.sin(T_ * 8.4)) * lit; car.userData.door.rotation.y = 0;
  car.userData.lights.forEach(b => b.visible = lit > .3); const hl = wpos(car.userData.lights[0]); headL.position.copy(hl); headL.intensity = 85 * lit; headL.target.position.set(DX2 - .6, 1.0, -2.1);
  carFill.position.set(DX2 + 3.5, 2.2, 2.3); carFill.intensity = 2.5 * lit; carKey.position.set(DX2 + 4.1, 2.0, 3.5); carKey.intensity = 9 * lit; night.sp.intensity = 0; hemi.intensity = .06 + .1 * lit; }
let T_ = 0;
const BRAD_STAND = { ...POSE.stand, aL: [.9, .5, 2.1], aR: [.9, -.5, 2.1], headX: -.1 };
function streetCast(t, { lit = 1, bradSc = 2.35, samSc = 1.3, samX = DX2 - 1.6, sPose, bPose, miaHeld = 1 } = {}) {
  put(exMan, DX2 + 1.55, -.35, -2.0, BRAD_STAND, t, { expr: 'angry', smile: .55, mouth: 0, lid: .2 }, 0, 61); exMan.root.position.y = 0;
  applyPose(exSh, bPose || { ...POSE.stand, aR: [1.55, -.15, .1], aL: [.9, .5, 2.1], lean: -.1 }, t, { mood: 'angry', look: -1 }, 51);
  placeShade(exSh, { x: DX2 + 1.05, z: WN + .1, rise: 1, scale: bradSc, turn: -Math.PI / 2, op: 1 }); exSh.holder.position.y = .02;
  applyPose(miaSh, miaHeld > .5 ? { ...POSE.reach, aR: [1.5, -.3, .1], aL: [1.2, .4, .5], lean: -.25, lL: [-.3, .2], lR: [.4, .3] } : POSE.stand, t, { mood: 'sad', look: -1 }, 7);
  placeShade(miaSh, { x: DX2 + .15, z: WN + .07, rise: 1, scale: 1.5, turn: -Math.PI / 2, op: 1 }); miaSh.holder.position.y = .22;
  applyPose(shade, sPose || { ...POSE.tired, headX: -.5 }, t, { mood: 'sad', look: 1, open: .5 }, 3); placeShade(shade, { x: samX, z: WN + .03, rise: 1, scale: samSc, turn: Math.PI / 2, op: 1 }); shade.holder.position.y = .05; }
// 3. Реальный мир: та же драка — на стене в свете фар. Sam замечает: тень Брэда огромная, потому что близко к свету
S.L = (t, T) => { hideAll(); hide3(); hide3b(); T_ = t; EXINK.color.set('#3a0710'); nightDoor(0, true, false); night.hyd.visible = false; carParked(1); const l1 = lt('l1'), l2 = lt('l2'), MK = l1 + DURS.l1 + .05, MK1 = MK + 1.0;
  streetCast(t); const tf = t > MK && t < MK1 ? MK : t;
  put(hero, DX2 - .6, -1.3, t > l1 - .2 ? .95 : .4, t > l2 - .1 ? { ...POSE.stand, aR: [1.55, -.5, .05], lean: .05 } : { ...POSE.stand, aL: [.3, .2, .3] }, tf, { expr: t > l1 ? 'surprised' : 'scared', wide: t > l1, lookX: t > l1 - .2 ? 1 : -.5, mouth: talkG(T, 'l1', 'l2') });
  put(mia, DX2 + .1, -1.8, .7, { ...POSE.scared }, tf, { expr: 'scared', wide: true, lookX: .6, mouth: 0 }, .2, 8); setFade({ root: mia.aR.el }, .25, .4, false);
  const [jx, jy] = hh(t, .012, 24);
  if (t < l1 - .2) cam(DX2 + .3 + jx, 1.7 + jy, lerp(6.6, 6.0, ease(t, 0, l1)), DX2 + .3, 1.8, -2.1, 52);
  else if (t < MK) { const hp = wpos(hero.head); cam(hp.x + .35 + jx, hp.y + .1 + jy, hp.z + 1.7, hp.x + .05, hp.y - .15, hp.z, 36); }
  else cam(DX2 + 1.3 + jx * (t > MK1 ? 1 : 0), 1.9, 8.2, DX2 + .9, 1.5, -1.5, 52);
  FX = { fy: .45, fw: .36, blur: 5, bloom: .55, warm: -.04 };
  return () => { car.userData.lights.forEach(b => { const p = wpos(b); const [x, y] = toScreen(p.x, p.y, p.z); if (y < -200 || y > 2100) return; const g = ctx.createRadialGradient(x, y, 3, x, y, 150); g.addColorStop(0, 'rgba(255,248,220,.95)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.fillRect(x - 160, y - 160, 320, 320); });
    if (t > MK && t < MK1) { freezeFX(t, MK); const lp = wpos(car.userData.lights[0]); const [lx, ly] = toScreen(lp.x, lp.y, lp.z); const bp = wpos(exSh.head); const [bx, by] = toScreen(bp.x, bp.y, bp.z);
      marker(t, MK + .05, lx, ly, 90, 70, 'LIGHT', lx, ly - 120); arrow(t, MK + .3, lx - 60, ly - 40, bx + 90, by + 60); marker(t, MK + .5, bx, by + 160, 200, 300, 'close = HUGE', bx - 60, by - 200); }
    drawLines(T, { l1: { y: 1500, size: 70, n: 20 }, l2: { y: 1500, size: 84 } }); };
};
// 4. Mia гасит фары → тень Брэда сдувается до крохи; Sam включает фонарик у своей тени → тень Sam — великан. «Hi, little guy.» → щелчок пальцем
S.L2 = (t, T) => { hideAll(); hide3(); hide3b(); T_ = t; EXINK.color.set('#3a0710'); const l3 = lt('l3'), l4 = lt('l4'), l5 = lt('l5'), l6 = lt('l6'), OFF = l3 + DURS.l3 + .05, ON = l4 + DURS.l4 * .6, FL = l6 + DURS.l6 + .25;
  const lit = t < OFF ? 1 : 0; nightDoor(t < OFF ? 0 : 1, true, false); night.hyd.visible = false; carParked(lit); if (t > OFF) { night.sp.intensity = 30; }
  const shrink = spring(t, OFF, 3, 6), grow = spring(t, ON, 2.5, 5), fl = ease(t, FL, FL + .7);
  const bSc = lerp(2.35, .55, clamp(shrink, 0, 1.2)), sSc = lerp(1.3, 4.1, clamp(grow, 0, 1.15));
  streetCast(t, { bradSc: bSc, samSc: sSc, samX: lerp(DX2 - 1.6, DX2 - 1.1, ease(t, ON, ON + .5)),
    sPose: t > ON ? (t > FL - .3 ? { ...POSE.stand, aR: [1.5, -.3, t > FL ? .1 : 1.4], lean: .35, headX: .35 } : t > l6 - .1 ? { ...POSE.stand, lean: .35, headX: .4, aL: [.3, .3, .3], aR: [.3, -.3, .3] } : { ...POSE.stand, aL: [.5, 1.2, 2.2], aR: [.5, -1.2, 2.2] }) : undefined,
    bPose: t > l5 - .1 ? { ...POSE.scared, headX: -.4 } : t > OFF ? { ...POSE.stand, headX: -.3, aL: [.2, .5, .2], aR: [.2, -.5, .2] } : undefined, miaHeld: t > OFF + .4 ? 0 : 1 });
  if (fl > 0) { exSh.holder.position.x = DX2 + 1.05 + fl * 5; exSh.holder.position.y = .02 + Math.sin(fl * Math.PI) * 1.6; exSh.root.rotation.z = -fl * 9; }
  if (t > ON - .5) { shade.eyes.forEach(e => e.children.forEach(c => c.scale.multiplyScalar(1))); }
  // Mia бежит к машине и гасит фары; Sam поднимает фонарик
  const run = ease(t, 0, .7, sm); put(mia, lerp(DX2 + .1, DX2 + 1.75, run), lerp(-1.8, .35, run), t < .7 ? 1.0 : 1.9, t < .7 ? walk(run * 2.6, .8) : { ...POSE.reach, aR: [1.4, -.2, .3] }, t, { expr: 'angry', mouth: talkG(T, 'l3'), lookX: -.6 }, .0, 8);
  setFade({ root: mia.aR.el }, t > OFF + .4 ? 1 : .25, t > OFF + .4 ? 1 : .4, false);
  car.userData.door.rotation.y = t > OFF - .3 && t < OFF ? -.4 : 0;
  samPhone.visible = t > l4 - .2; samPhone.userData.fl.visible = t > ON;
  put(hero, DX2 - .6, -1.3, t > l4 - .2 ? -.2 : .95, t > l4 - .2 ? { ...POSE.stand, aR: [1.7, -.6, .1], lean: -.05 } : POSE.stand, t, { expr: t > ON ? 'determined' : 'surprised', smile: t > ON ? .8 : 0, mouth: talkG(T, 'l4'), lookX: -.6 });
  if (t > ON) { const pp = wpos(samPhone); phoneL.position.copy(pp); phoneL.intensity = 14; }
  const [jx, jy] = hh(t, .012, 25); const sh = shakeCam(t, OFF, .04) + shakeCam(t, FL, .06);
  if (t < OFF + .15) cam(DX2 + 2.6 + jx, 1.3 + jy, 3.4, DX2 + 1.9, 1.0, .2, 44);
  else if (t < l5 - .15) cam(DX2 - .1 + jx + sh, 1.6 + jy + sh, lerp(7.6, 8.4, ease(t, OFF, l5)), DX2 - .1, 2.1, -2.1, 56);
  else if (t < l6 - .1) { const bp = wpos(exSh.head); cam(bp.x - .3 + jx, .7 + jy, bp.z + 2.6, bp.x - .5, 1.0, bp.z, 50); }
  else cam(DX2 + .2 + jx + sh, 1.1 + jy + sh, 6.0, DX2 - .3, 2.8, -2.1, 64, .05);
  FX = { fy: .45, fw: .36, blur: 5, bloom: .6, warm: -.04 };
  return () => { if (lit) car.userData.lights.forEach(b => { const p = wpos(b); const [x, y] = toScreen(p.x, p.y, p.z); if (y < -200 || y > 2100) return; const g = ctx.createRadialGradient(x, y, 3, x, y, 150); g.addColorStop(0, 'rgba(255,248,220,.95)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.fillRect(x - 160, y - 160, 320, 320); });
    if (t > ON) { const p = wpos(samPhone); const [x, y] = toScreen(p.x, p.y, p.z); const g = ctx.createRadialGradient(x, y, 4, x, y, 220); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(220,235,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - 230, y - 230, 460, 460); }
    if (t > OFF && t < OFF + .5) { const p = wpos(exSh.head); const [x, y] = toScreen(p.x, p.y, p.z); ctx.save(); ctx.font = '700 70px Cav'; ctx.fillStyle = '#ffe14a'; ctx.textAlign = 'center'; ctx.fillText('*pfffft*', x, y - 60); ctx.restore(); }
    if (t > ON && t < ON + .5) { const p = wpos(shade.head); const [x, y] = toScreen(p.x, p.y, p.z); impact(t, ON, x, y, '#fff'); }
    if (t > FL) { const p = wpos(exSh.head); const [x, y] = toScreen(p.x, p.y, p.z); impact(t, FL, x, y, '#ffd36a'); ctx.save(); ctx.font = '700 90px Cav'; ctx.fillStyle = '#ffe14a'; ctx.textAlign = 'center'; ctx.globalAlpha = 1 - ease(t, FL + .4, FL + .7); ctx.fillText('*flick*', 540, 760); ctx.restore(); }
    drawLines(T, { l3: { y: 1500, size: 84 }, l4: { y: 1500, size: 90 }, l5: { y: 1360, size: 70 }, l6: { y: 380, size: 120 } }); };
};
// 5. Крошечная тень Брэда шлёпается на тротуар — кот Пиксель ловит её, как мышь, и уносит. Брэд без тени бежит следом
S.PX = (t, T) => { hideAll(); hide3(); hide3b(); T_ = t; EXINK.color.set('#3a0710'); nightDoor(1, true, false); night.hyd.visible = false; car.visible = false; const p1 = lt('p1');
  const X0 = DX2 + 1.2, Z0 = .6, JP = .9, LAND = 1.35; const jk = ease(t, JP, LAND, sm), go = Math.max(0, t - LAND - .35);
  pix3.g.visible = true; const cx = t < JP ? X0 - 1.6 : t < LAND ? lerp(X0 - 1.6, X0 - .15, jk) : X0 - .15 + go * 1.6; pix3.g.position.set(cx, t > JP && t < LAND ? Math.sin(jk * Math.PI) * .45 : 0, Z0);
  pix3.g.rotation.set(0, Math.PI, t > JP && t < LAND ? lerp(.4, -.4, jk) : 0); poseCat(pix3, t, t < JP ? .25 : 0); pix3.body.position.x = t < JP ? Math.sin(t * 30) * .015 : 0;
  // тень Брэда — плоская крошка на асфальте: лежит в звёздах → в зубах у кота
  applyPose(exSh, t > LAND ? { ...POSE.stand, aL: [2.6, .5, .3], aR: [2.6, -.5, .3], lL: [Math.sin(t * 14) * .5, .3], lR: [-Math.sin(t * 14) * .5, .3] } : { ...POSE.stand, aL: [.3, 1.3, .3], aR: [.3, -1.3, .3] }, t, { mood: t > LAND ? 'wide' : 'sad', look: 0, open: t > LAND ? 1 : .3 }, 51);
  const hx = t > LAND ? cx + .42 : X0; placeShade(exSh, { x: hx, z: Z0 + .05, rise: 1, len: 1, yaw: 0, scale: .5, turn: t > LAND ? 0 : -.4, op: 1 }); exSh.holder.position.y = t > LAND ? .62 + Math.sin(t * 12) * .02 : .01; exSh.root.rotation.z = t > LAND ? Math.PI + Math.sin(t * 9) * .2 : Math.sin(t * 5) * .15;
  const brun = ease(t, p1 - .4, p1 + 2.0); exMan.root.visible = true; put(exMan, lerp(DX2 - 1.0, DX2 + 3.5, brun), -.2, brun > 0 ? -Math.PI / 2 + Math.PI : -1.2, brun > 0 ? walk(brun * 6, 1, { aR: [1.4, -.2, .2] }) : { ...POSE.stand, aL: [.6, .4, 1.8], headX: .3 }, t, { expr: 'scared', wide: true, mouth: talkG(T, 'p1') }, 0, 61);
  exMan.root.rotation.y = brun > 0 ? Math.PI / 2 : -1.2;
  const [jx, jy] = hh(t, .01, 26);
  if (t < p1 - .3) cam(X0 - .7 + jx, .45 + jy, Z0 + 2.6, X0 - .9, .2, Z0, 50);
  else cam(DX2 + .8 + jx, 1.2 + jy, 5.4, DX2 + 1.5, .7, -.5, 48);
  FX = { fy: .5, fw: .3, blur: 6, bloom: .4, warm: 0 };
  return () => { if (t < JP + .2) { const p = wpos(exSh.root); const [x, y] = toScreen(X0, .1, Z0); ctx.save(); ctx.font = '900 40px Unb'; ctx.fillStyle = '#ffd36a'; ctx.textAlign = 'center'; for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; ctx.fillText('★', x + Math.cos(a) * 70, y - 70 + Math.sin(a) * 18); } ctx.restore(); }
    if (t > LAND) { const k = ease(t, LAND + .1, LAND + .35, back); ctx.save(); ctx.translate(540, 330); ctx.scale(k, k); pill(0, 0, 'PIXEL 2 : 0', { size: 70, padX: 50, padY: 34, maxW: 700 }); ctx.restore();
      ctx.save(); ctx.globalAlpha = ease(t, LAND + .35, LAND + .5); ctx.font = '800 34px Unb'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#07060c'; ctx.lineWidth = 8; ctx.strokeText('(CAT)  ·  UNDEFEATED', 540, 440); ctx.fillText('(CAT)  ·  UNDEFEATED', 540, 440); ctx.restore(); }
    drawLines(T, { p1: { y: 1500, size: 84, who: 'BRAD' } }); };
};
// ---- «без них»: утро, таймлапс, закат ----
// таймер «до заката»: одна функция на всю серию (глобальное время)
const SUN_T = () => [[starts.D + 1.2, 10 * 3600 + 42 * 60], [starts.TL + .4, 10 * 3600 + 20 * 60], [starts.S, 4 * 60 + 12], [lt0('s1') + .8, 0]];
const lt0 = id => AT[id] ?? 1e4;
function sunLeft3(T) { const K = SUN_T(); if (T <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (T < K[i][0]) { const k = (T - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return lerp(K[i - 1][1], K[i][1], k); } return 0; }
function sunPill(T, k = 1, y = 330) { if (k <= 0) return; const s = Math.max(0, Math.round(sunLeft3(T))); const txt = `☀ TILL SUNSET  ${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  ctx.save(); ctx.translate(540, y); ctx.scale(k, k); pill(0, 0, txt, { size: 40, padX: 40, padY: 24, fg: s < 60 && Math.sin(T * 14) > 0 ? '#ff4a3a' : '#ffd36a', maxW: 900 }); ctx.restore(); }
// 6. Утро: «Day off. Stay home.» — «No shadow, you fade at sunset, genius.» — «Then we've got till sunset.» Sam уходит; тень щурится и сползает следом
S.D = (t, T) => { useSet('hall'); hideAll(); hide3(); hide3b(); hall.paint(() => {}); const d1 = lt('d1'), d2 = lt('d2'), d3 = lt('d3'), GO = d3 + DURS.d3 + .1;
  const wk = ease(t, GO, GO + 1.0); put(hero, lerp(-.55, 1.6, wk), .55, wk > 0 ? Math.PI / 2 : .35, wk > 0 ? walk(wk * 3, .3) : t > d1 - .1 && t < d2 ? { ...POSE.stand, aR: [1.5, -.4, .1] } : t > d3 - .1 ? { ...POSE.shrug } : POSE.stand, t,
    { expr: t > d3 - .1 ? 'happy' : 'determined', smile: t > d3 ? 1 : .3, mouth: talkG(T, 'd1', 'd3'), lookX: .5, lookY: .3 });
  const sly = ease(t, GO + .6, GO + 1.0); applyPose(shade, t > d2 - .1 && t < GO ? { ...POSE.stand, aL: [.6, .9, 1.9], aR: [.6, -.9, 1.9], lean: .1 } : POSE.stand, t, { mood: t > GO + .5 ? 'sly' : t > d2 ? 'angry' : 'calm', look: t > GO ? 1 : -1 }, 3);
  placeShade(shade, { x: lerp(.45, 1.9, ease(t, GO + 1.0, GO + 1.6, k => k * k)), z: -1.47, rise: 1, scale: 1.1, turn: t > GO + .95 ? Math.PI / 2 : 0, op: 1 }); shade.holder.position.y = 0; hat.visible = true;
  const [jx, jy] = hh(t, .015, 27);
  if (t < d2 - .15) cam(-.5 + jx, 1.25 + jy, 3.3, -.4, 1.05, .4, 36); else if (t < d3 - .1) cam(.55 + jx, 1.6 + jy, 2.0, .45, 1.4, -1.47, 34); else cam(.4 + jx, 1.5 + jy, lerp(4.4, 4.0, ease(t, d3, GO + 2)), .5, 1.3, -1.4, 36);
  FX = { fy: .42, fw: .3, blur: 6, warm: .1, bloom: .15 };
  return () => { sunPill(T, ease(t, 1.0, 1.3, back)); if (t > GO + .6) { const [x, y] = headPx(shade); ctx.save(); ctx.globalAlpha = ease(t, GO + .6, GO + .8); ctx.font = '700 64px Cav'; ctx.fillStyle = '#ffe14a'; ctx.textAlign = 'center'; ctx.fillText('*sneaks out*', x, y - 140); ctx.restore(); }
    drawLines(T, { d1: { y: 1500, size: 84 }, d2: { y: 400, size: 84, n: 18 }, d3: { y: 1500, size: 80, n: 20 } }); };
};
// 7. Таймлапс «без них»: Sam без тени, у Mia тень есть; часы летят. reveal=1 — повтор со вспышкой: тени всё это время целовались на фоне
const TLS = ['day', 'bus', 'plaza', 'cafe', 'cafe2', 'fount', 'sunset', 'roof'];
function tlShot(kind, t, reveal = 0) { const pr = (Sh, x, y, z, sc = .85) => { kissPair(t, 0, y, z, { sc, gap: .1, heat: 1 }); [shade, miaSh].forEach(s => { s.holder.position.x += x; s.root.traverse(o => { if (o.isMesh && o.material.transparent && o.material.color && o.material.color.r < .1) o.material.opacity = reveal; }); s.holder.visible = reveal > .01; }); };
  hideAll(); hide3(); hide3b(); let wallSpot;
  const miaGround = (x, z, yaw) => { applyPose(miaSh, walk(t * 2.2, .2), t, { mood: 'happy', look: 1 }, 7); placeShade(miaSh, { x, z, rise: 0, len: 1.4, yaw, scale: 1, op: 1 }); };
  if (kind === 'day' || kind === 'bus' || kind === 'sunset') { useSet('day'); day.bus.visible = kind === 'bus'; day.fence.visible = false; if (kind === 'sunset') { scene.background = sunsetSky; scene.fog = new THREE.Fog('#f0a088', 16, 60); sunDisc.visible = true; day.sun.color.set('#ffa860'); } else { day.sun.color.set('#fff0d0'); }
    const Z = .4, x0 = -2 + t * 1.2; put(hero, x0, Z, Math.PI / 2, walk(t * 1.6, .2, { aL: [.15, .75, .1] }), t, { expr: 'happy', smile: 1, lookX: .7 }); put(mia, x0 + .55, Z + .05, Math.PI / 2, walk(t * 1.6 + .7, .2, { aR: [.15, -.75, .1] }), t, { expr: 'happy', smile: 1, lookX: -.7, mouth: .3 * Math.abs(Math.sin(t * 9)) }, 0, 8);
    if (kind === 'bus') { day.bus.position.set(lerp(6, -6, t / .9), 0, -1.6); }
    miaGround(x0 + .9, Z - .1, -Math.PI / 2 - .5); cam(x0 + .3, 1.1, 4.2, x0 + .3, .9, 0, 40, kind === 'bus' ? .04 : 0); wallSpot = [x0 + 1.8, .5, -4.85, 1.2]; }
  if (kind === 'plaza' || kind === 'fount') { useSet('plaza'); plaza.sun.position.set(6, 3.6, -.8); plaza.sun.target.position.set(0, 0, 0); plaza.dancers.forEach((d, i) => { d.root.visible = kind === 'plaza'; d.root.position.set([-1.6, 1.5, 2.2][i], 0, -1.4); applyPose(d, { ...POSE.armsUp, bob: Math.abs(Math.sin(t * 8 + i)) * .04 }, t, { expr: 'happy' }, 10 + i); });
    plaza.crowd.forEach(d => d.root.visible = false);
    const sp = kind === 'fount' ? t * 5 : 0; put(hero, -.35, .6, .4 + sp, kind === 'plaza' ? { ...POSE.armsUp, bob: Math.abs(Math.sin(t * 8)) * .05 } : { ...POSE.stand, aR: [1.6, -.4, .2] }, t, { expr: 'happy', smile: 1, mouth: .5 }); put(mia, .35, .6, -.4 + sp, kind === 'plaza' ? { ...POSE.armsUp, bob: Math.abs(Math.sin(t * 8 + 1)) * .05 } : { ...POSE.stand, aL: [1.6, .4, .2] }, t, { expr: 'happy', smile: 1, mouth: .6 }, 0, 8);
    miaGround(.8, .4, Math.atan2(-6, .8)); cam(0, 1.6, kind === 'fount' ? 3.8 : 4.8, 0, .9, -.5, 40, kind === 'fount' ? -.05 : .03); wallSpot = [1.3, .4, plaza.facadeZ + .17, 1.0]; }
  if (kind === 'cafe' || kind === 'cafe2') { const keep = SHOT0; S.S10B(kind === 'cafe' ? .3 : 3.3, 0); SHOT0 = keep; shade.holder.visible = false; wallSpot = [-1.4, .5, WZc, .9]; }
  if (kind === 'xcafe') { useSet('cafe'); coffee(cafe.cupM, kind === 'cafe' ? .8 : .2); coffee(cafe.cupS, kind === 'cafe' ? .8 : .2); eatCake(kind === 'cafe' ? .2 : .8);
    seatSam(t, sit({ aR: [1.0, -.2, 1.8], headX: kind === 'cafe2' ? -.2 : .1 }), { expr: 'happy', smile: 1, mouth: kind === 'cafe' ? .5 * Math.abs(Math.sin(t * 9)) : 0 }); seatMia(t, sit({ aL: [1.0, .2, 1.8], headX: kind === 'cafe2' ? -.25 : .15 }), { expr: 'happy', smile: 1, mouth: kind === 'cafe2' ? .6 : 0 });
    applyPose(miaSh, sit(), t, { mood: 'happy', look: -1 }, 7); placeShade(miaSh, { x: cafe.TX + .82, z: WZc, rise: 1, scale: 1.0, turn: -Math.PI / 2, op: 1 }); miaSh.holder.position.y = .42;
    cam(kind === 'cafe' ? .1 : -.3, 1.25, kind === 'cafe' ? 3.0 : 2.4, 0, .85, -1.0, 36); wallSpot = [-1.4, .5, WZc, .9]; }
  if (kind === 'roof') { useSet('roof'); roof.vent.visible = true; roof.fill.intensity = 3; roof.paint(() => {}); put(hero, -.6 + t * .6, .6, -.2, walk(t * 1.5, .2), t, { expr: 'happy', smile: 1 }); put(mia, -.05 + t * .6, .55, -.2, walk(t * 1.5 + .7, .2), t, { expr: 'happy', smile: 1 }, 0, 8);
    miaGround(.3 + t * .6, 1.2, Math.PI * .95); cam(.2, 1.4, 5.2, .5, 1.0, -1.0, 40); wallSpot = null; }
  if (wallSpot) pr(null, wallSpot[0], wallSpot[1], wallSpot[2], wallSpot[3] * .7); else { kissPair(t, 0, .1, 0, { sc: .8 }); ventPlace(-.3); [shade, miaSh].forEach(s => { s.holder.visible = reveal > .01; s.root.traverse(o => { if (o.isMesh && o.material.transparent && o.material.color && o.material.color.r < .1) o.material.opacity = reveal; }); }); }
  if (reveal < .01) { shade.holder.visible = false; miaSh.holder.visible = true; } else { miaSh.holder.visible = true; }
  FX = { fy: .45, fw: .3, blur: 6, bloom: .3, warm: kind === 'sunset' || kind === 'roof' ? .12 : .04 }; }
// тени на грани вентшахты на крыше (лицом к камере под углом)
const VNT = { x: 2.6 + Math.sin(-.5) * .63, z: -.8 + Math.cos(-.5) * .63, ux: Math.cos(-.5), uz: -Math.sin(-.5) };
function ventPlace(u0 = 0) { [shade, miaSh].forEach(s => { const u = s.holder.position.x + u0; s.holder.position.set(VNT.x + VNT.ux * u, s.holder.position.y, VNT.z + VNT.uz * u); s.holder.rotation.y = -.5; }); }
const TLD = .82;
S.TL = (t, T) => { const i = Math.min(TLS.length - 1, Math.floor(t / TLD)), tt = t - i * TLD; tlShot(TLS[i], tt, 0); const [jx, jy] = hh(t, .01, 28); camera.position.x += jx; camera.position.y += jy;
  return () => { sunPill(T, 1); const s = Math.round(sunLeft3(T)); ctx.save(); ctx.font = '900 64px Unb'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#07060c'; ctx.lineWidth = 12; ctx.textAlign = 'center'; const lab = ['10:42 AM', '11:30 AM', '1:15 PM', '3:05 PM', '4:40 PM', '5:50 PM', '7:20 PM', '7:58 PM'][i];
    ctx.strokeText(lab, 540, 1560); ctx.fillText(lab, 540, 1560); ctx.restore(); if (tt < .07) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(0, 0, 1080, 1920); }
    if (i === 0 && tt < .6) { ctx.save(); ctx.globalAlpha = 1 - ease(tt, .4, .6); ctx.font = '700 90px Cav'; ctx.textAlign = 'center'; ctx.fillStyle = '#07060c'; ctx.shadowColor = 'rgba(255,240,215,.95)'; ctx.shadowBlur = 30; ctx.fillText('…without them.', 540, 700); ctx.restore(); } };
};
// 8. Закат на крыше: «I should be fading…» — «Selfie!» — ВСПЫШКА: на стене тени целуются — «…Surprise?»
function roofSun(t) { useSet('roof'); hideAll(); hide3(); hide3b(); roof.vent.visible = true; roof.fill.intensity = 3; roof.paint(() => {}); roof.sunDisk.position.y = lerp(4, 1.2, ease(T_, 0, 1)); }
S.S = (t, T) => { T_ = 1; roofSun(t); const s1 = lt('s1'), s2 = lt('s2'), s3 = lt('s3'), FLS = s2 + DURS.s2 + .1, PH = FLS + .08, PH1 = PH + .9;
  const tf = t > PH && t < PH1 ? PH : t; const caught = t > PH1 ? ease(t, PH1, PH1 + .4) : 0;
  put(hero, .75, .2, -.35, t < s2 ? { ...POSE.stand, aL: [1.2, .5, 1.4], aR: [1.2, -.5, 1.4], headX: .35 } : { ...POSE.stand, aR: [1.4, -.5, 1.2] }, tf, { expr: t > PH1 ? 'surprised' : t > s1 ? 'surprised' : 'calm', wide: t > PH1, lookY: t < s2 ? -.8 : 0, lookX: t > PH1 ? 1 : 0, mouth: talkG(T, 's1') });
  put(mia, 1.35, .3, -.6, t > s2 - .3 ? { ...POSE.stand, aR: [2.5, -.4, .6], headZ: .2 } : POSE.stand, tf, { expr: 'happy', smile: 1, mouth: talkG(T, 's2'), lookX: t > PH1 ? 1 : 0 }, 0, 8);
  // тени на шахте: в момент вспышки — целуются; потом отрываются друг от друга
  if (t > FLS) { if (t < PH1 + .1) kissPair(tf, 0, .1, 0, { sc: .82, gap: .1, heat: 1.2 }); else { applyPose(shade, { ...POSE.stand, aR: [1.4, -.3, .6], headX: .2 }, t, { mood: 'happy', look: 0 }, 3); applyPose(miaSh, { ...POSE.stand, aL: [1.2, .6, 2.0] }, t, { mood: 'happy', look: 0 }, 7);
      placeShade(shade, { x: -.32, z: 0, rise: 1, scale: .82, turn: .4, op: 1 }); placeShade(miaSh, { x: .32, z: 0, rise: 1, scale: .82, turn: -.4, op: 1 }); shade.holder.position.y = .1; miaSh.holder.position.y = .12; } ventPlace(-.1); }
  const [jx, jy] = hh(t, .012, 29);
  if (t < s2 - .2) { const hp = wpos(hero.head); cam(hp.x + .1 + jx, hp.y + .05 + jy, hp.z + 1.6, hp.x - .05, hp.y - .25, hp.z, 34); }
  else cam(lerp(-.4, -.8, ease(t, PH1, PH1 + 2)) + jx, 1.35 + jy, lerp(4.6, 4.1, ease(t, s2, PH1 + 2)), 1.6, 1.15, -.6, 42);
  FX = { fy: .45, fw: .3, blur: 6, bloom: .5, warm: .14 };
  return () => { sunPill(T, 1 - ease(t, s2, s2 + .3)); if (t > s1 + .3 && t < s2) { const p = wpos(hero.aR.hand); const [x, y] = toScreen(p.x, p.y, p.z); ctx.save(); ctx.font = '700 62px Cav'; ctx.fillStyle = '#ffe14a'; ctx.textAlign = 'center'; ctx.fillText('100% solid?!', x, y - 140); ctx.restore(); }
    if (t > FLS && t < PH) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1080, 1920); }
    if (t > PH && t < PH1) { freezeFX(t, PH); ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 44; ctx.strokeRect(40, 240, 1000, 1300); ctx.fillStyle = '#fff'; ctx.fillRect(18, 1530, 1044, 200); ctx.font = '700 70px Cav'; ctx.fillStyle = '#07060c'; ctx.textAlign = 'center'; ctx.fillText('best day ever ♥', 540, 1650); ctx.restore();
      const p = wpos(shade.head); const [x, y] = toScreen(p.x, p.y, p.z); marker(t, PH + .2, x + 40, y + 60, 190, 230, '??!', x + 260, y - 160); }
    drawLines(T, { s1: { y: 1500, size: 74, n: 20 }, s2: { y: 1500, size: 96 }, s3: { y: 400, size: 110 } }); };
};
// 9. ◀◀ ПЕРЕМОТКА со вспышкой: в каждом кадре таймлапса тени тайком целовались. «All day?!» — «Every. Single. Stop.» — «You're welcome.»
const RWK = ['sunset', 'cafe2', 'fount', 'bus', 'day'];
S.RW = (t, T) => { const RD = .62, RN = RWK.length * RD; const s4 = lt('s4'), s5 = lt('s5'), s6 = lt('s6');
  if (t < RN) { const i = Math.floor(t / RD), tt = RD - (t - i * RD); tlShot(RWK[i], tt * 1.2, 1); camera.position.z -= .3;
    return () => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'saturate(.55) contrast(1.2) hue-rotate(-12deg)'; ctx.drawImage(OUTC, 0, 0); ctx.restore();
      ctx.save(); ctx.globalAlpha = .1; ctx.fillStyle = '#fff'; for (let y = (t * 900) % 12; y < 1920; y += 12) ctx.fillRect(0, y, 1080, 3); ctx.restore();
      const sy = (t * 800) % 1920; ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(0, sy, 1080, 26);
      ctx.save(); ctx.font = '900 64px Unb'; ctx.fillStyle = '#fff'; ctx.fillText('◀◀ REWIND', 70, 170); ctx.restore();
      const ti = t - Math.floor(t / RD) * RD; if (ti < .08) { ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(0, 0, 1080, 1920); }
      const p = wpos(shade.head), q = wpos(miaSh.head); const [x, y] = toScreen((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); marker(t, Math.floor(t / RD) * RD + .1, x, y + 30, 140, 170, ['still kissing', 'in the café', 'in the fountain', 'on the bus', 'from 10:42'][Math.floor(t / RD)], x, y - 210); }; }
  T_ = 1; roofSun(t);
  put(hero, .75, .2, -.35, t < s4 + DURS.s4 ? { ...POSE.stand, aL: [.8, .8, .4], aR: [.8, -.8, .4], lean: -.1 } : POSE.stand, t, { expr: 'surprised', wide: true, mouth: talkG(T, 's4'), lookX: 1 });
  put(mia, 1.35, .3, -.6, { ...POSE.stand, aL: [1.2, .3, 2.2] }, t, { expr: 'happy', smile: 1, lookX: 1, lid: .3 }, 0, 8);
  applyPose(shade, t > s6 ? { ...POSE.stand, aR: [1.2, -.4, 1.6], aL: [.3, .5, .3], lean: .1 } : { ...POSE.stand, aR: [1.4, -.3, .6] }, t, { mood: t > s6 ? 'sly' : 'happy', look: 0 }, 3);
  applyPose(miaSh, t > s5 - .1 ? { ...POSE.stand, aL: [1.2, .6, 2.0], aR: [.4, -.3, 1.6], hipsZ: .15 } : POSE.stand, t, { mood: 'sly', look: 0 }, 7);
  placeShade(shade, { x: -.32, z: 0, rise: 1, scale: .82, turn: .4, op: 1 }); placeShade(miaSh, { x: .32, z: 0, rise: 1, scale: .82, turn: -.4, op: 1 }); shade.holder.position.y = .1; miaSh.holder.position.y = .12; ventPlace(-.1); miaSh.tail.rotation.x = -.3;
  const [jx, jy] = hh(t, .012, 30);
  if (t < s5 - .15) { const hp = wpos(hero.head); cam(hp.x - .5 + jx, hp.y + .05 + jy, hp.z + 1.5, hp.x, hp.y - .1, hp.z, 34); }
  else { const p = wpos(t < s6 - .1 ? miaSh.head : shade.head); cam(p.x - .5 + jx, p.y - .1 + jy, p.z + 2.0, p.x, p.y - .3, p.z, 38); }
  FX = { fy: .42, fw: .3, blur: 6, bloom: .5, warm: .14 };
  return () => { drawLines(T, { s4: { y: 1500, size: 110 }, s5: { y: 420, size: 96 }, s6: { y: 420, size: 80, n: 20 } }); };
};
// 10. Поцелуй на закате: люди целуются, тени на шахте — тоже (и не стесняются)
S.KS = (t, T) => { T_ = 1; roofSun(t); const k = ease(t, .2, 1.0, sm);
  put(hero, lerp(.75, .95, k), .25, lerp(-.35, -1.2, k), { ...POSE.stand, aL: [1.2, .5, 1.2], aR: [1.2, -.5, 1.2], lean: .15 * k }, t, { expr: 'happy', smile: 1, lid: k * .9 }); put(mia, lerp(1.35, 1.25, k), .3, lerp(-.6, 1.9, k), { ...POSE.stand, aL: [1.3, .5, 1.0], aR: [1.3, -.5, 1.0], lean: .1 * k }, t, { expr: 'happy', smile: 1, lid: k * .9 }, 0, 8);
  kissPair(t, 0, .1, 0, { sc: .82, gap: .1, heat: 1.3, dip: ease(t, 1.2, 2) }); ventPlace(-.1);
  const [jx, jy] = hh(t, .01, 31); cam(lerp(-.2, -1.2, ease(t, 0, 3.2, sm)) + jx, lerp(1.2, 1.6, ease(t, 0, 3.2)) + jy, lerp(3.6, 4.6, ease(t, 0, 3.2, sm)), 1.5, 1.1, -.6, 42);
  FX = { fy: .45, fw: .3, blur: 6, bloom: .6, warm: .16 };
  return () => { const p = wpos(hero.head); const [x, y] = toScreen(p.x + .15, p.y + .2, p.z); heartsFloat(t, x, y, k * .8, 300, 10); const q = wpos(shade.head); const [x2, y2] = toScreen(q.x, q.y, q.z); heartsFloat(t, x2, y2 - 40, k * .7, 220, 8); };
};
// 11. КЛИФФХЭНГЕР: ночь, машина Брэда брошена; Брэд без тени выцветает — и сам становится тенью. Рядом — его старая тень (покусанная котом). «Miss me, shorty?»
S.K = (t, T) => { hideAll(); hide3(); hide3b(); T_ = 0; EXINK.color.set('#3a0710'); nightDoor(0, false, false); night.hyd.visible = false; night.sp.intensity = 40; car.visible = true; car.position.set(DX2 + 2.5, 0, .9); car.rotation.y = -.62; car.userData.door.rotation.y = -1.1; car.userData.lights.forEach(b => b.visible = false);
  const k1 = lt('k1'), FADE = ease(t, .2, 1.8), RISE = ease(t, 1.2, 2.2, sm), TWO = ease(t, 1.9, 2.5, sm);
  exMan.root.visible = FADE < .99; put(exMan, DX2 + .4, -1.2, .3, { ...POSE.tired, crouch: .2, lean: .6, headX: .4 }, t, { expr: 'sad', lid: .5 }, 0, 61); setFade(exMan, 1 - FADE, 1 - FADE * .95, false);
  applyPose(exSh, t > k1 ? { ...POSE.stand, aL: [.9, .5, 2.1], aR: [.9, -.5, 2.1], headX: -.15 } : POSE.stand, t, { mood: 'angry', look: 0 }, 51); placeShade(exSh, { x: DX2 + .2, z: WN + .1, rise: RISE, len: 1.2, scale: 2.0, turn: 0, op: RISE > .02 ? 1 : 0 }); exSh.holder.position.y = .02;
  applyPose(jogSh, { ...POSE.stand, aL: [.9, .5, 2.1], aR: [.9, -.5, 2.1] }, t, { mood: 'angry', look: 0 }, 52); jogSh.holder.visible = TWO > .01; placeShade(jogSh, { x: lerp(DX2 + 3.5, DX2 + 1.4, TWO), z: WN + .12, rise: 1, scale: 1.7, turn: 0, op: TWO }); jogSh.holder.position.y = .02;
  jogSh.eyes.forEach(e => e.children.forEach(c => c.material = exSh.eyes[0].children[0].material)); jogSh.root.traverse(o => { if (o.isMesh && o.material.color && o.material.color.r < .1 && o.material.color.g < .1 && o.material !== EXINK && o.material.transparent) o.material = EXINK; });
  const [jx, jy] = hh(t, .01, 32); const z = ease(t, 2.4, 4.4, sm);
  cam(DX2 + .8 + jx, lerp(1.2, 2.0, z) + jy, lerp(6.0, 3.6, z), DX2 + .8, lerp(1.2, 2.3, z), -2.1, 46);
  FX = { fy: .42, fw: .3, blur: 6, bloom: .7, warm: -.1 };
  return () => { ctx.save(); ctx.font = '800 40px Unb'; ctx.fillStyle = '#ff6a5a'; ctx.globalAlpha = 1 - ease(t, 1.6, 2.0); ctx.textAlign = 'center'; ctx.fillText('MEANWHILE · AFTER SUNSET', 540, 330); ctx.restore();
    if (FADE > .1 && FADE < .99) { const p = wpos(exMan.head); const [x, y] = toScreen(p.x, p.y, p.z); ctx.save(); for (let i = 0; i < 16; i++) { const kk = (t * .8 + h1(i)) % 1; ctx.globalAlpha = (1 - kk) * .8; ctx.fillStyle = '#ff8a7a'; ctx.beginPath(); ctx.arc(x + (h1(i + 3) - .5) * 160, y + 200 - kk * 300, 6, 0, 7); ctx.fill(); } ctx.restore(); }
    drawLines(T, { k1: { y: 1480, size: 110 } }); };
};
// 12. Постер нового сезона: SHADOW FIGHT · SEASON 2
S.POST = (t, T) => { arenaSet(); const tf = Math.min(t, .9);
  SAM_F(-.6, FIGHT_POSE, tf, { mood: 'angry' }); BRAD_F(.55, FIGHT_POSE, tf, { mood: 'angry' }); fighter(cloneA, 1.15, FIGHT_POSE, tf, { mood: 'angry', look: -1 }, 21, { sc: 1.3, turn: -Math.PI / 2 }); cloneA.holder.visible = true;
  const [jx, jy] = hh(t, .006, 33); cam(AX + .2 + jx, 1.1 + jy, lerp(6.2, 5.6, ease(t, 0, 4)), AX + .2, 1.4, 0, 46);
  FX = { fy: .45, fw: .4, blur: 4, bloom: .6, warm: -.08 };
  return () => { if (t > .6) freezeFX(t, .6); ctx.save(); ctx.globalAlpha = ease(t, .6, .9) * .5; ctx.fillStyle = '#05080a'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
    sfLogo(t, .7, { y: 900, sub: 'SEASON 2' });
    const k = ease(t, 1.4, 1.7, back); if (k > 0) { ctx.save(); ctx.translate(540, 1420); ctx.scale(k, k); pill(0, 0, '2 BRADS · 1 SHADOW · 1 CAT', { size: 40, padX: 40, padY: 24, fg: '#ffd36a', maxW: 980 }); ctx.restore(); }
    if (t > 2.0) narr(t, 2.0, 99, 'Team Shadow or Team Brad?', { y: 1600, size: 54, n: 30, accent: ['shadow', 'brad?'] });
    drawLines(T, { an5: { hide: true } }); };
};

// ---- монтаж ----
const PUNCH = ['h1', 'h2', 'h3', 'b1', 'l2', 'l5', 'l6', 'p1', 'd2', 's3', 's4', 's6', 'k1'];
const WHIPS = ['B', 'L', 'L2', 'PX', 'S', 'KS'].filter(id => id in starts).map(id => starts[id]);
const WIPES = ['N2', 'D', 'TL', 'K', 'POST'].filter(id => id in starts && starts[id] > 0).map(id => starts[id]);
window.SCENE = { duration: TOTAL, fps: 30, width: W, height: H };
window.SHOT_STARTS = SHOTS.map(([id]) => [id, starts[id]]);
let fontsOk = false;
window.renderFrame = async T => {
  if (!fontsOk) { await Promise.all(['800 40px Unb', '900 40px Unb', '600 40px Unb', '700 40px Unb', '500 40px Unb', '700 40px Cav', '40px Brush'].map(f => document.fonts.load(f))); fontsOk = true; TEX_REDRAW.forEach(f => f()); }
  let i = SHOTS.length - 1; for (let j = 0; j < SHOTS.length; j++) if (T < starts[SHOTS[j][0]] + SHOTS[j][1]) { i = j; break; }
  const id = SHOTS[i][0]; SHOT0 = starts[id]; const t = T - SHOT0; FX = {};
  scene.fog = null; const over = S[id](t, T);
  if (!FX.skip) { scene.updateMatrixWorld(true); try { renderer.render(scene, camera); } catch (e) { scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); renderer.render(scene, camera); } }
  composite({ t: T, tilt: FX.skip ? 0 : 1, fy: FX.fy ?? .5, fw: FX.fw ?? .24, blur: FX.blur ?? 7, bloom: FX.bloom ?? 0, warm: FX.warm ?? 0, vign: .45, grain: .05 });
  { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'contrast(1.07) saturate(1.12)'; ctx.drawImage(OUTC, 0, 0); ctx.restore(); }
  over && over();
  for (const w of WIPES) { const k = (T - (w - .38)) / .76; if (k > 0 && k < 1) shadowWipe(sm(k), 1, true); }
  for (const id of PUNCH) { if (!(id in AT)) continue; const d = T - AT[id]; if (d > 0 && d < .45) { const z = 1 + .07 * Math.exp(-d * 9) * Math.cos(d * 12); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(OUTC.width / 2, OUTC.height * .45); ctx.scale(z, z); ctx.translate(-OUTC.width / 2, -OUTC.height * .45); ctx.drawImage(OUTC, 0, 0); ctx.restore(); } }
  for (const w of WHIPS) { const k = (T - (w - .2)) / .4; if (k > 0 && k < 1) { const amp = Math.sin(k * Math.PI); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.filter = `blur(${Math.round(30 * KS_ * amp)}px)`; ctx.globalAlpha = .85 * amp; const dx = (k < .5 ? -1 : 1) * 160 * KS_ * amp; ctx.drawImage(OUTC, dx, 0); ctx.filter = 'none';
    ctx.globalAlpha = .35 * amp; ctx.fillStyle = '#fff'; for (let i = 0; i < 24; i++) { const y = h1(i + Math.floor(T * 30)) * OUTC.height; ctx.fillRect(0, y, OUTC.width, 2 * KS_); } ctx.restore(); } }
};
