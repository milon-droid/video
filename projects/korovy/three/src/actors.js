// Актёры: корова (3D, ≥10 деталей: пятна, вымя, копыта, рога, уши, глаза с бликом, ноздри, ошейник с колокольчиком,
// хвост с кисточкой, жующая челюсть), фермер — 2D-человечек на холсте внутри 3D (как в рефе), газонокосилка.
import { THREE, scene, mat, mesh, grp, at, canvasTex, rng, clamp, lerp, hash } from './core.js';

// ---------- корова
function spotTex(seed, brown) {
  return canvasTex(512, 256, (x, w, h) => {
    const r = rng(seed); x.fillStyle = brown ? '#7a3d1c' : '#f4f1ea'; x.fillRect(0, 0, w, h);
    if (brown) { x.fillStyle = '#f4f1ea'; x.fillRect(0, h * .78, w, h); return; } // герефорд: рыжая, белое брюхо
    x.fillStyle = '#1d1a19';
    for (let i = 0; i < 9; i++) { const cx = r() * w, cy = h * .15 + r() * h * .6, rr = 22 + r() * 46; x.beginPath();
      for (let a = 0; a <= 24; a++) { const t = a / 24 * 6.28, q = rr * (.7 + .5 * hash(seed + i * 9 + a)); x.lineTo(cx + Math.cos(t) * q * 1.3, cy + Math.sin(t) * q); }
      x.fill(); if (cx < rr * 1.6) { x.save(); x.translate(w, 0); x.fill(); x.restore(); } }
  });
}
export function makeCow(seed, opt = {}) {
  const r = rng(seed * 13 + 1); const brown = opt.brown ?? hash(seed * 7.3) < .3;
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const hide = new THREE.MeshStandardMaterial({ map: spotTex(seed, brown), roughness: .78 });
  const white = mat(brown ? '#f1ece2' : '#f4f1ea', { r: .8 }), dark = mat('#1d1a19', { r: .7 }), pink = mat('#e9a1a0', { r: .55 }), hoof = mat('#2a2421', { r: .5 });
  // туловище: капсула вдоль z, чуть сплюснута, спина прогнута
  const torso = mesh(new THREE.CapsuleGeometry(.43, 1.15, 8, 18), hide); torso.rotation.x = Math.PI / 2; torso.scale.set(1, 1, 1.12); torso.position.y = 1.0; body.add(torso);
  body.add(at(mesh(new THREE.SphereGeometry(.4, 16, 12), hide), 0, 1.06, .52)); // круп
  const udder = at(mesh(new THREE.SphereGeometry(.17, 14, 10), pink), 0, .6, .45); udder.scale.set(1, .8, 1.1); body.add(udder);
  for (const [tx, tz] of [[-.07, .38], [.07, .38], [-.07, .52], [.07, .52]]) body.add(at(mesh(new THREE.CylinderGeometry(.022, .018, .1, 6), pink), tx, .5, tz));
  // ноги: бедро + голень + копыто, шарнир у туловища
  const legs = [];
  for (const [lx, lz] of [[-.24, -.55], [.24, -.55], [-.24, .6], [.24, .6]]) {
    const L = new THREE.Group(); L.position.set(lx, .82, lz);
    L.add(at(mesh(new THREE.CylinderGeometry(.11, .085, .5, 10), lz > 0 ? hide : white), 0, -.22, 0));
    L.add(at(mesh(new THREE.CylinderGeometry(.075, .07, .3, 10), white), 0, -.58, 0));
    L.add(at(mesh(new THREE.CylinderGeometry(.08, .095, .1, 10), hoof), 0, -.77, 0));
    body.add(L); legs.push(L);
  }
  // шея + голова
  const neck = at(mesh(new THREE.CylinderGeometry(.2, .3, .55, 12), hide), 0, 1.18, -.78); neck.rotation.x = -.9; body.add(neck);
  const head = new THREE.Group(); head.position.set(0, 1.3, -.98); body.add(head);
  const skull = mesh(new THREE.SphereGeometry(.24, 18, 14), brown ? white : mat('#f4f1ea')); skull.scale.set(.95, 1, 1.35); skull.position.z = -.12; head.add(skull);
  const jaw = new THREE.Group(); jaw.position.set(0, -.08, -.32); head.add(jaw);
  const muzzle = mesh(new THREE.SphereGeometry(.17, 16, 12), pink); muzzle.scale.set(1.05, .78, .8); jaw.add(at(muzzle, 0, 0, -.06));
  for (const s of [-1, 1]) jaw.add(at(mesh(new THREE.SphereGeometry(.03, 8, 6), mat('#4a2a2a')), .065 * s, .04, -.19));
  // глаза: белок + зрачок + блик
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(.17 * s, .08, -.2);
    e.add(mesh(new THREE.SphereGeometry(.055, 12, 10), mat('#ffffff', { r: .3 })), at(mesh(new THREE.SphereGeometry(.04, 12, 10), mat('#100c0b', { r: .15 })), .018 * s, 0, -.025),
      at(mesh(new THREE.SphereGeometry(.012, 6, 5), new THREE.MeshBasicMaterial({ color: '#ffffff' })), .03 * s, .02, -.06)); head.add(e); }
  // уши, рога, чёлка
  for (const s of [-1, 1]) { const ear = mesh(new THREE.SphereGeometry(.11, 10, 8), brown ? hide : white); ear.scale.set(1.5, .35, .7); ear.position.set(.29 * s, .12, 0); ear.rotation.z = -.4 * s; head.add(ear);
    const horn = mesh(new THREE.ConeGeometry(.04, .2, 8), mat('#efe3c4', { r: .4 })); horn.position.set(.17 * s, .26, .02); horn.rotation.z = -.9 * s; head.add(horn); }
  head.add(at(mesh(new THREE.SphereGeometry(.09, 8, 6), brown ? hide : dark), 0, .24, -.05));
  // ошейник + колокольчик
  const collar = mesh(new THREE.TorusGeometry(.25, .035, 8, 24), mat('#b8322a', { r: .6 })); collar.position.set(0, 1.1, -.86); collar.rotation.x = .7; body.add(collar);
  const bell = new THREE.Group(); bell.position.set(0, .87, -.98); body.add(bell);
  bell.add(mesh(new THREE.CylinderGeometry(.045, .075, .12, 12), mat('#d9a93a', { m: .9, r: .3 })), at(mesh(new THREE.SphereGeometry(.025, 8, 6), mat('#6b5016', { m: .8 })), 0, -.07, 0));
  // хвост
  const tail = new THREE.Group(); tail.position.set(0, 1.25, .98); body.add(tail);
  tail.add(at(mesh(new THREE.CylinderGeometry(.025, .018, .75, 6), hide), 0, -.37, 0), at(mesh(new THREE.SphereGeometry(.06, 8, 6), dark), 0, -.78, 0));
  const ph = r() * 6.28;
  g.userData = { legs, head, jaw, tail, bell, body, ph };
  return g;
}
// поза коровы во время t: walk — фаза шага (0 = стоит), turn — скорость разворота (для «паники»), graze — опустить голову
export function poseCow(c, t, o = {}) {
  const u = c.userData; const ph = u.ph;
  const walk = o.walk || 0, wp = t * 5.5 + ph;
  u.legs.forEach((L, i) => { L.rotation.x = walk * Math.sin(wp + (i === 0 || i === 3 ? 0 : Math.PI)) * .45; });
  u.body.position.y = walk * Math.abs(Math.sin(wp)) * .03;
  const graze = o.graze ?? 0;
  u.head.rotation.x = graze * .9 + Math.sin(t * .9 + ph) * .04; u.head.position.y = 1.3 - graze * .45;
  u.head.rotation.y = (o.look || 0) + Math.sin(t * .6 + ph * 2) * .05;
  u.head.rotation.z = o.tilt || 0;
  u.jaw.rotation.y = Math.sin(t * 7 + ph) * .12 * (o.chew ?? 1); u.jaw.position.x = Math.sin(t * 7 + ph) * .012 * (o.chew ?? 1);
  u.tail.rotation.z = Math.sin(t * 2.2 + ph) * .35 + (o.panic || 0) * Math.sin(t * 13) * .6; u.tail.rotation.x = .15;
  u.bell.rotation.x = Math.sin(t * 3 + ph) * .15 + (o.panic || 0) * Math.sin(t * 17) * .5;
}

// ---------- фермер: 2D-человечек, рисуется на холсте каждый кадр, стоит в 3D (плоскость к камере, тень по альфе)
const FW = 1024, FH = 2048;
const fc = document.createElement('canvas'); fc.width = FW; fc.height = FH; const fx = fc.getContext('2d');
const ftex = new THREE.CanvasTexture(fc); ftex.colorSpace = THREE.SRGBColorSpace; ftex.anisotropy = 8;
const fmat = new THREE.MeshBasicMaterial({ color: new THREE.Color(.86, .86, .86), map: ftex, transparent: true, alphaTest: .4, side: THREE.DoubleSide, toneMapped: false });
export const farmer = new THREE.Group();
const fplane = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.2), fmat); fplane.position.y = 1.1; fplane.castShadow = true;
fplane.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: ftex, alphaTest: .4 });
farmer.add(fplane); scene.add(farmer);
// мягкая контактная тень под ногами
const blob = new THREE.Mesh(new THREE.CircleGeometry(.32, 24), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .28, depthWrite: false }));
blob.rotation.x = -Math.PI / 2; blob.position.y = .02; blob.scale.set(1.3, .7, 1); farmer.add(blob);

const INK = '#141414';
function limb(pts, w = 22) { fx.strokeStyle = INK; fx.lineWidth = w; fx.lineCap = 'round'; fx.lineJoin = 'round'; fx.beginPath(); fx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) fx.lineTo(pts[i], pts[i + 1]); fx.stroke(); }
// p: {t, mood:'smug'|'shock', needle (рад), spin (0..1 — смазывание стрелки), blink, bob}
export function drawFarmer(p) {
  const t = p.t; fx.clearRect(0, 0, FW, FH);
  const bob = Math.sin(t * 2.4) * 6 * (p.bob ?? 1); const cx = FW / 2;
  // ноги
  if (p.sit) { // сидит: колени в стороны, стопы на подножках
    for (const s of [-1, 1]) { limb([cx + 40 * s, 1500, cx + 150 * s, 1640, cx + 135 * s, 1830]); fx.fillStyle = '#3a2a1e'; fx.beginPath(); fx.ellipse(cx + 150 * s, 1840, 56, 24, 0, 0, 6.28); fx.fill(); }
  } else { const sw = p.walk != null ? Math.sin(p.walk) : 0;
    for (const s of [-1, 1]) { const a = sw * .38 * s, lift = Math.max(0, -sw * s) * 40; const kx = cx + 50 * s + Math.sin(a) * 260, ky = 1760 - lift * .5, fx2 = cx + 60 * s + Math.sin(a) * 470, fy = 1985 - lift;
      limb([cx + 40 * s, 1500, kx, ky, fx2, fy]); fx.fillStyle = '#3a2a1e'; fx.beginPath(); fx.ellipse(fx2 + 22 * s, fy + 10, 58, 26, 0, 0, 6.28); fx.fill(); } }
  // туловище: джинсовый комбинезон поверх клетчатой рубашки
  const ty = 1080 + bob;
  fx.save(); fx.beginPath(); fx.roundRect(cx - 120, ty, 240, 450, 70); fx.clip();
  fx.fillStyle = '#c8402f'; fx.fillRect(cx - 130, ty, 260, 460);
  fx.fillStyle = 'rgba(255,240,220,.35)'; for (let i = 0; i < 9; i++) { fx.fillRect(cx - 130 + i * 34, ty, 10, 460); fx.fillRect(cx - 130, ty + i * 52, 260, 10); }
  fx.fillStyle = '#3d6fb3'; fx.fillRect(cx - 95, ty + 150, 190, 320); fx.fillRect(cx - 95, ty, 34, 170); fx.fillRect(cx + 61, ty, 34, 170);
  fx.fillStyle = '#e6c25a'; for (const s of [-1, 1]) { fx.beginPath(); fx.arc(cx + 78 * s, ty + 160, 13, 0, 6.28); fx.fill(); }
  fx.fillStyle = '#2e5893'; fx.fillRect(cx - 50, ty + 210, 100, 80);
  fx.restore(); fx.lineWidth = 12; fx.strokeStyle = INK; fx.beginPath(); fx.roundRect(cx - 120, ty, 240, 450, 70); fx.stroke();
  // руки держат компас перед грудью
  const hx = cx, hy = ty + 230; const shake = p.mood === 'shock' ? Math.sin(t * 40) * 6 : 0;
  const holds = p.compass !== false;
  if (holds || p.sit) { limb([cx - 115, ty + 70, cx - 190, ty + 220, hx - 95 + shake, hy + 10]); limb([cx + 115, ty + 70, cx + 190, ty + 220, hx + 95 + shake, hy + 10]); }
  else { const sw = p.walk != null ? Math.sin(p.walk) : 0; for (const s of [-1, 1]) limb([cx + 115 * s, ty + 70, cx + 175 * s - sw * 40 * s, ty + 250, cx + 165 * s - sw * 90 * s, ty + 420]); }
  // компас
  const R = 110; fx.save(); fx.translate(hx + shake, hy - 10); if (!holds) fx.globalAlpha = 0;
  fx.fillStyle = '#b8862f'; fx.beginPath(); fx.arc(0, 0, R + 16, 0, 6.28); fx.fill(); fx.lineWidth = 10; fx.strokeStyle = INK; fx.stroke();
  fx.fillStyle = '#f6efdc'; fx.beginPath(); fx.arc(0, 0, R, 0, 6.28); fx.fill();
  fx.fillStyle = INK; fx.font = '900 44px IB, Inter, sans-serif'; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.fillText('N', 0, -R + 30);
  fx.lineWidth = 4; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28; fx.beginPath(); fx.moveTo(Math.sin(a) * (R - 8), -Math.cos(a) * (R - 8)); fx.lineTo(Math.sin(a) * (R - (i % 4 ? 18 : 28)), -Math.cos(a) * (R - (i % 4 ? 18 : 28))); fx.stroke(); }
  const needle = a => { fx.save(); fx.rotate(a); fx.fillStyle = '#d8322a'; fx.beginPath(); fx.moveTo(0, -R + 22); fx.lineTo(18, 0); fx.lineTo(-18, 0); fx.fill();
    fx.fillStyle = '#e8e8e8'; fx.beginPath(); fx.moveTo(0, R - 22); fx.lineTo(18, 0); fx.lineTo(-18, 0); fx.fill(); fx.strokeStyle = INK; fx.lineWidth = 5; fx.stroke(); fx.restore(); };
  if (p.spin > 0) { fx.globalAlpha = .18; for (let k = 1; k <= 5; k++) needle(p.needle - k * .35 * p.spin); fx.globalAlpha = 1; }
  needle(p.needle); fx.fillStyle = INK; fx.beginPath(); fx.arc(0, 0, 12, 0, 6.28); fx.fill();
  fx.restore();
  fx.globalAlpha = 1;
  // кисти
  fx.fillStyle = '#fff'; fx.lineWidth = 10; fx.strokeStyle = INK;
  if (holds || p.sit) for (const s of [-1, 1]) { fx.beginPath(); fx.arc(hx + 105 * s + shake, hy + 10, 30, 0, 6.28); fx.fill(); fx.stroke(); }
  else { const sw = p.walk != null ? Math.sin(p.walk) : 0; for (const s of [-1, 1]) { fx.beginPath(); fx.arc(cx + 165 * s - sw * 90 * s, ty + 430, 30, 0, 6.28); fx.fill(); fx.stroke(); } }
  // голова
  const hy0 = 720 + bob * 1.3; const tilt = p.mood === 'shock' ? Math.sin(t * 9) * .04 : -.05;
  fx.save(); fx.translate(cx, hy0); fx.rotate(tilt);
  fx.fillStyle = '#ffffff'; fx.beginPath(); fx.ellipse(0, 0, 250, 235, 0, 0, 6.28); fx.fill(); fx.lineWidth = 16; fx.strokeStyle = INK; fx.stroke();
  // глаза
  const bl = p.blink ? .12 : 1;
  if (p.mood === 'shock') { for (const s of [-1, 1]) { fx.fillStyle = '#fff'; fx.beginPath(); fx.ellipse(78 * s, 10, 58, 66 * bl, 0, 0, 6.28); fx.fill(); fx.lineWidth = 10; fx.stroke();
      fx.fillStyle = INK; fx.beginPath(); fx.arc(78 * s + Math.sin(t * 14) * 10, 14, 15, 0, 6.28); fx.fill(); }
    fx.lineWidth = 12; fx.beginPath(); fx.ellipse(0, 130, 34, 44, 0, 0, 6.28); fx.stroke();
    // брови вверх + капля пота
    for (const s of [-1, 1]) { fx.beginPath(); fx.moveTo(40 * s, -86); fx.quadraticCurveTo(80 * s, -120, 130 * s, -96); fx.stroke(); }
    fx.fillStyle = '#7cc8ff'; fx.beginPath(); fx.moveTo(205, -60); fx.quadraticCurveTo(232, -10, 205, 5); fx.quadraticCurveTo(178, -10, 205, -60); fx.fill(); fx.lineWidth = 6; fx.stroke();
  } else {
    for (const s of [-1, 1]) { fx.fillStyle = INK; fx.beginPath(); fx.ellipse(74 * s, 6, 26, 38 * bl, 0, 0, 6.28); fx.fill(); fx.fillStyle = '#fff'; fx.beginPath(); fx.arc(74 * s + 8, -6, 8 * bl, 0, 6.28); fx.fill(); }
    fx.lineWidth = 12; fx.strokeStyle = INK; for (const s of [-1, 1]) { fx.beginPath(); fx.moveTo(30 * s, -70); fx.lineTo(118 * s, -58 + (s > 0 ? -18 : 0)); fx.stroke(); }
    fx.beginPath(); fx.moveTo(-44, 118); fx.quadraticCurveTo(10, 150, 64, 104); fx.stroke(); // ухмылка
  }
  // соломенная шляпа с лентой
  fx.fillStyle = '#e8c463'; fx.beginPath(); fx.ellipse(0, -170, 330, 62, 0, 0, 6.28); fx.fill(); fx.lineWidth = 12; fx.stroke();
  fx.beginPath(); fx.moveTo(-170, -175); fx.bezierCurveTo(-160, -360, 160, -360, 170, -175); fx.closePath(); fx.fill(); fx.stroke();
  fx.fillStyle = '#c8402f'; fx.beginPath(); fx.moveTo(-168, -190); fx.bezierCurveTo(-60, -205, 60, -205, 168, -190); fx.lineTo(166, -240); fx.bezierCurveTo(60, -258, -60, -258, -164, -240); fx.closePath(); fx.fill();
  fx.strokeStyle = 'rgba(150,110,30,.6)'; fx.lineWidth = 5; for (let i = -4; i <= 4; i++) { fx.beginPath(); fx.moveTo(i * 30, -280); fx.lineTo(i * 34, -200); fx.stroke(); }
  fx.restore();
  ftex.needsUpdate = true;
}
export function placeFarmer(x, z, cam) { farmer.position.set(x, 0, z); farmer.rotation.y = Math.atan2(cam.position.x - x, cam.position.z - z); }

// ---------- газонокосилка (заставка)
export const mower = (() => {
  const g = new THREE.Group(); const red = mat('#d23a2c', { r: .45, m: .2 }); const blk = mat('#1b1b1b', { r: .6 });
  g.add(at(mesh(new THREE.BoxGeometry(.7, .22, .9), red), 0, .2, 0), at(mesh(new THREE.BoxGeometry(.4, .18, .4), mat('#333', { m: .6 })), 0, .4, 0));
  for (const [x, z] of [[-.38, -.35], [.38, -.35], [-.38, .35], [.38, .35]]) { const w = mesh(new THREE.CylinderGeometry(.13, .13, .08, 14), blk); w.rotation.z = Math.PI / 2; g.add(at(w, x, .13, z)); }
  const h = mesh(new THREE.CylinderGeometry(.025, .025, 1.2, 6), blk); h.position.set(0, .7, .75); h.rotation.x = .75; g.add(h);
  g.visible = false; scene.add(g); return g;
})();
