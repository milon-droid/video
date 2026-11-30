// Научпоп «DON'T BLINK»: чистая инфографика (2D, сетка 1080×1920) — гипнограмма, атония, сетка людей,
// секундомер, карточки причин, три вида видений, «центр страха». Напряжение: тёмный фон, редкие сбои, силуэт на 2 кадра.
import { clamp, lerp, ease, sm, outE, inoutE, h1 } from './core.js';

const C = { bg0: '#060a12', bg1: '#0c1626', cy: '#6fe3ff', cy2: '#2b8fb3', wh: '#eef6ff', dim: '#5b6b82', red: '#ff4d4d', gold: '#ffd27a' };
let g = null; export function sciCtx(c) { g = c; }
const E = (u, a, b, f = sm) => ease(u, a, b, f);

export let NOBG = false;
export function bg(u, k = 1, dark = 0) {
  if (NOBG) return;
  const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, C.bg1); gr.addColorStop(1, C.bg0);
  g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
  g.save(); g.globalAlpha = .06 * k; g.strokeStyle = C.cy; g.lineWidth = 1;
  for (let x = 0; x <= 1080; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1920); g.stroke(); }
  for (let y = 0; y <= 1920; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(1080, y); g.stroke(); }
  g.restore();
  const v = g.createRadialGradient(540, 900, 300, 540, 960, 1150); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${.55 + dark * .4})`); g.fillStyle = v; g.fillRect(0, 0, 1080, 1920);
}
function T(s, x, y, size, o = {}) {
  g.save(); g.font = `${o.w || 800} ${size}px ${o.f || 'Inter'}`; g.textAlign = o.a || 'center'; g.textBaseline = 'middle'; g.globalAlpha = o.al ?? 1;
  g.letterSpacing = (o.ls || 0) + 'px'; if (o.glow) { g.shadowColor = o.c || C.cy; g.shadowBlur = o.glow; }
  g.fillStyle = o.c || C.wh; g.fillText(s, x, y); g.restore();
}
function typed(s, k) { return s.slice(0, Math.floor(s.length * clamp(k))); }
function line(pts, k, col = C.cy, w = 4, glow = 12) { // рисование ломаной «пером» до доли k
  if (k <= 0) return; let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let left = L * clamp(k); g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.shadowColor = col; g.shadowBlur = glow; g.beginPath(); g.moveTo(...pts[0]);
  for (let i = 1; i < pts.length && left > 0; i++) { const f = Math.min(1, left / seg[i - 1]); g.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); left -= seg[i - 1]; }
  g.stroke(); g.restore();
}
function chip(s, x, y, a, col = C.cy) { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '700 30px Plex'; const w = g.measureText(s).width + 36; g.strokeStyle = col; g.lineWidth = 2; g.fillStyle = 'rgba(10,20,35,.85)'; rr(x - w / 2, y - 26, w, 52, 26); g.fill(); g.stroke(); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 1); g.restore(); }
function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const pop = (u, a) => outE(E(u, a, a + .35)) * (1 + .12 * Math.sin(clamp((u - a) / .35) * Math.PI));

// --- человек лёжа (профиль), контур ---
function sleeper(x, y, s, col, k = 1, eye = 0) {
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = k; g.strokeStyle = col; g.lineWidth = 5 / s; g.lineCap = g.lineJoin = 'round'; g.shadowColor = col; g.shadowBlur = 10;
  g.beginPath(); g.moveTo(-360, 40); g.lineTo(420, 40); g.stroke(); // матрас
  g.beginPath(); g.ellipse(-300, -10, 70, 26, 0, 0, 7); g.stroke(); // подушка
  g.beginPath(); g.arc(-290, -62, 44, 0, 7); g.stroke(); // голова
  g.beginPath(); g.moveTo(-246, -50); g.bezierCurveTo(-120, -60, 40, -70, 180, -46); g.bezierCurveTo(260, -40, 330, -30, 380, -10); g.stroke(); // тело под одеялом
  g.beginPath(); g.moveTo(-250, -20); g.lineTo(390, -2); g.stroke();
  if (eye > 0) { g.fillStyle = C.wh; g.shadowColor = C.wh; g.shadowBlur = 20; g.beginPath(); g.ellipse(-272, -72, 9, 9 * eye, 0, 0, 7); g.fill(); }
  g.restore();
}
// --- голова в профиль с мозгом и стволом ---
function headProfile(x, y, s, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = C.dim; g.lineWidth = 4; g.beginPath(); g.moveTo(40, 230); g.bezierCurveTo(30, 170, 60, 150, 70, 120); g.lineTo(110, 90); g.lineTo(90, 60); g.bezierCurveTo(120, 20, 110, -40, 90, -80); g.bezierCurveTo(40, -190, -170, -200, -200, -60); g.bezierCurveTo(-215, 10, -170, 90, -120, 120); g.lineTo(-110, 230); g.stroke();
  // мозг
  g.save(); g.shadowColor = o.bc || C.cy; g.shadowBlur = 25 * (o.bk ?? 1); g.strokeStyle = o.bc || C.cy; g.globalAlpha = o.bk ?? 1; g.lineWidth = 4; g.beginPath(); g.ellipse(-50, -60, 120, 85, -.15, 0, 7); g.stroke();
  for (let i = 0; i < 9; i++) { g.beginPath(); const a = i * .7; g.arc(-50 + Math.cos(a) * 55, -60 + Math.sin(a) * 38, 22 + (i % 3) * 6, a, a + 2.4); g.stroke(); }
  g.restore();
  // ствол мозга
  g.save(); g.strokeStyle = o.sc || C.gold; g.shadowColor = o.sc || C.gold; g.shadowBlur = 20; g.globalAlpha = o.sk ?? 0; g.lineWidth = 14; g.beginPath(); g.moveTo(-40, 10); g.bezierCurveTo(-35, 60, -45, 110, -50, 240); g.stroke(); g.restore();
  // миндалина
  if (o.amy) { g.save(); const p = .7 + .3 * Math.sin(o.t * 18); g.fillStyle = C.red; g.shadowColor = C.red; g.shadowBlur = 40 * p; g.globalAlpha = o.amy; g.beginPath(); g.arc(-20, -20, 16 * p + 6, 0, 7); g.fill(); g.restore(); }
  if (o.eye) { g.save(); g.fillStyle = C.wh; g.shadowColor = C.wh; g.shadowBlur = 30; g.globalAlpha = o.eye; g.beginPath(); g.arc(70, -20, 12, 0, 7); g.fill(); g.restore(); }
  g.restore();
}
// --- тело лёжа «анатомия»: контур + нервы ---
function bodyNerves(off, o = {}) {
  const Y = 1040; g.save(); g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = C.dim; g.lineWidth = 4; g.beginPath(); g.ellipse(170, Y - 30, 60, 52, 0, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(230, Y - 60); g.bezierCurveTo(400, Y - 90, 600, Y - 85, 720, Y - 60); g.bezierCurveTo(820, Y - 50, 900, Y - 40, 990, Y - 30); g.moveTo(230, Y); g.bezierCurveTo(500, Y + 20, 800, Y + 10, 990, Y + 6); g.stroke();
  const nerves = [[[230, Y - 30], [450, Y - 34], [700, Y - 30], [980, Y - 14]], [[300, Y - 34], [380, Y - 4], [470, Y + 4]], [[300, Y - 40], [400, Y - 70], [520, Y - 76]], [[700, Y - 30], [840, Y - 30], [980, Y - 26]], [[700, Y - 30], [850, Y - 6], [985, Y]]];
  nerves.forEach((n, i) => { line(n, 1, C.cy2, 3, 0); const cut = clamp(off * 1.25 - i * .06); if (cut < 1) { g.save(); g.globalAlpha = 1 - cut; line(n, 1, C.cy, 5, 16); g.restore(); } });
  if (o.lungs) { g.save(); g.globalAlpha = o.lungs; g.fillStyle = C.cy; g.shadowColor = C.cy; g.shadowBlur = 40; const b = 1 + .08 * Math.sin(o.t * 2.4); g.beginPath(); g.ellipse(380, Y - 46, 70 * b, 24 * b, 0, 0, 7); g.fill(); g.restore(); T('BREATHING', 380, Y - 140, 34, { f: 'Plex', w: 700, c: C.cy, al: o.lungs }); }
  if (o.eye) { g.save(); g.globalAlpha = o.eye; g.fillStyle = C.wh; g.shadowColor = C.wh; g.shadowBlur = 30; g.beginPath(); g.arc(205, Y - 44, 10, 0, 7); g.fill(); g.restore(); T('EYES', 170, Y - 140, 34, { f: 'Plex', w: 700, c: C.wh, al: o.eye }); }
  g.restore();
}
// --- человечек (иконка) ---
function person(x, y, s, col, a = 1) { g.save(); g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.arc(x, y - 22 * s, 11 * s, 0, 7); g.fill(); rr(x - 14 * s, y - 8 * s, 28 * s, 34 * s, 10 * s); g.fill(); g.restore(); }
// --- силуэт существа (линии) ---
export function creatureLines(x, y, s, k, col = C.red, tilt = .9) {
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = 1; const L = (p, a, b) => line(p.map(([px, py]) => [x + px * s, y + py * s]), E(k, a, b), col, 4, 18);
  g.restore();
  L([[0, 300], [-8, 120], [-18, 0], [-10, -120], [0, -170]], 0, .4);
  L([[0, -170], [40, -200], [70, -260]], .25, .5);
  g.save(); g.translate(x + 70 * s, y - 300 * s); g.rotate(tilt); g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 18; g.lineWidth = 4; g.globalAlpha = E(k, .45, .7); g.beginPath(); g.ellipse(0, 0, 34 * s, 50 * s, 0, 0, 7); g.stroke();
  g.fillStyle = col; g.beginPath(); g.ellipse(-12 * s, -6 * s, 8 * s, 11 * s, 0, 0, 7); g.ellipse(12 * s, -6 * s, 8 * s, 11 * s, 0, 0, 7); g.fill(); g.restore();
  L([[-10, -120], [-60, -40], [-80, 80], [-86, 180]], .4, .8); L([[-10, -120], [50, -40], [70, 80], [76, 190]], .45, .85);
  L([[-86, 180], [-100, 230]], .8, .95); L([[-86, 180], [-88, 240]], .8, .95); L([[76, 190], [90, 240]], .8, .95);
}

// ===== планы научпопа: (u, d) → рисует кадр =====
export const SCI = {
  Q1(u, d) { bg(u, .6, .6); sleeper(540, 1050, 1.0, C.dim, E(u, 0, .5), E(u, 1.2, 1.35));
    T(typed('Have you ever woken up', E(u, .1, 1.1)), 540, 560, 74, { w: 900 }); T(typed("and couldn't move?", E(u, 1.2, 2.0)), 540, 650, 74, { w: 900, c: C.cy, glow: 20 }); },
  Q2(u, d) { bg(u, 1); const k = E(u, 0, .6, outE);
    T('SLEEP', 540, 760, 150, { w: 900, al: k, ls: 18 * (1 - k) + 6 }); T('PARALYSIS', 540, 910, 150, { w: 900, c: C.cy, glow: 30, al: E(u, .25, .8), ls: 6 });
    g.save(); g.globalAlpha = .7; g.fillStyle = C.cy; g.fillRect(540 - 380 * E(u, .4, 1.2, outE), 1010, 760 * E(u, .4, 1.2, outE), 4); g.restore();
    T('your brain wakes up — your body doesn’t', 540, 1080, 38, { f: 'Plex', w: 500, c: C.dim, al: E(u, .9, 1.4) }); },
  C1(u, d) { bg(u); T('ONE NIGHT OF SLEEP', 540, 330, 54, { w: 900, al: E(u, 0, .4), ls: 4 });
    const X0 = 140, X1 = 960, Y = [560, 680, 800, 920]; ['AWAKE', 'REM', 'LIGHT', 'DEEP'].forEach((s, i) => { T(s, X0 - 20, Y[i], 26, { f: 'Plex', w: 700, a: 'right', c: i === 1 ? C.red : C.dim, al: E(u, .1, .5) }); g.save(); g.globalAlpha = .15; g.strokeStyle = C.cy; g.setLineDash([6, 10]); g.beginPath(); g.moveTo(X0, Y[i]); g.lineTo(X1, Y[i]); g.stroke(); g.restore(); });
    const st = [0, 2, 3, 3, 2, 1, 2, 3, 2, 1, 2, 2, 1, 2, 1, 1, 0]; const pts = []; st.forEach((s, i) => { const x = lerp(X0, X1, i / (st.length - 1)); if (i) pts.push([x, pts[pts.length - 1][1]]); pts.push([x, Y[s]]); });
    line(pts, E(u, .3, d - .6, inoutE), C.cy, 5, 14);
    ['11 PM', '1 AM', '3 AM', '5 AM', '7 AM'].forEach((s, i) => T(s, lerp(X0, X1, i / 4), 990, 26, { f: 'Plex', w: 500, c: C.dim, al: E(u, .2, .6) }));
    const bx0 = lerp(X0, X1, 0), bx1 = lerp(X0, X1, 5 / 16); g.save(); g.globalAlpha = E(u, 1.6, 2.1); g.strokeStyle = C.gold; g.lineWidth = 3; g.beginPath(); g.moveTo(bx0, 480); g.lineTo(bx0, 465); g.lineTo(bx1, 465); g.lineTo(bx1, 480); g.stroke(); g.restore();
    T('≈ 90 min', (bx0 + bx1) / 2, 425, 40, { f: 'Plex', w: 700, c: C.gold, al: E(u, 1.7, 2.2) });
    T('one cycle', (bx0 + bx1) / 2, 385, 26, { f: 'Plex', w: 500, c: C.dim, al: E(u, 1.8, 2.3) }); },
  C2(u, d) { SCI.C1(10, 10); const X0 = 140, X1 = 960; [5, 9, 12, 14, 15].forEach((i, k) => { const a = pop(u, .2 + k * .28); if (a <= 0) return; const x = lerp(X0, X1, i / 16); g.save(); g.globalAlpha = clamp(a); g.fillStyle = C.red; g.shadowColor = C.red; g.shadowBlur = 25; g.beginPath(); g.arc(x, 680, 14 * a, 0, 7); g.fill(); g.restore(); });
    chip('REM = DREAMS', 540, 1070, E(u, 1.4, 1.8), C.red); T('×4–5', 540, 1500, 120, { w: 900, c: C.red, glow: 30, al: E(u, 1.6, 2) }); T('per night', 540, 1590, 40, { f: 'Plex', w: 500, c: C.dim, al: E(u, 1.7, 2.1) }); },
  C3(u, d) { bg(u); const sw = E(u, 1.0, 1.25); headProfile(540, 640, 1.25, { sk: E(u, .4, .8), sc: sw > .5 ? C.red : C.gold, bk: 1 });
    // выключатель
    g.save(); g.translate(760, 560); g.globalAlpha = E(u, .5, .8); g.strokeStyle = C.wh; g.lineWidth = 4; rr(-60, -32, 120, 64, 32); g.stroke(); g.fillStyle = sw > .5 ? C.red : C.cy; g.beginPath(); g.arc(lerp(-28, 28, sw), 0, 22, 0, 7); g.fill(); g.restore();
    T(sw > .5 ? 'MUSCLES: OFF' : 'MUSCLES: ON', 760, 640, 30, { f: 'Plex', w: 700, c: sw > .5 ? C.red : C.cy, al: E(u, .5, .8) });
    bodyNerves(E(u, 1.2, 3.0), { t: u }); chip('REM ATONIA', 540, 1480, E(u, 1.8, 2.2), C.gold);
    const dk = E(u, d * .62, d * .7); if (dk > 0) { g.save(); g.globalAlpha = dk; g.strokeStyle = C.cy; g.lineWidth = 4; g.shadowColor = C.cy; g.shadowBlur = 15; [[640, 880, 14], [690, 830, 22], [820, 720, 90]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }); g.restore();
      const rk = (u * 2.2) % 1; creatureFree(820, 720, rk, dk); T('in your dream: running', 820, 600, 30, { f: 'Plex', w: 500, c: C.cy, al: dk }); T('in bed: perfectly still', 600, 1490, 30, { f: 'Plex', w: 500, c: C.dim, al: dk }); } },
  C4(u, d) { bg(u); headProfile(540, 640, 1.25, { sk: 1, sc: C.red, bk: .8, eye: E(u, 1.6, 2.0) }); bodyNerves(1.2, { t: u, lungs: E(u, .5, 1.0), eye: E(u, 1.6, 2.0) });
    chip('✓ BREATHING', 330, 1470, E(u, .6, 1.0), C.cy); chip('✓ EYES', 750, 1470, E(u, 1.7, 2.1), C.wh); T('everything else: OFF', 540, 1560, 32, { f: 'Plex', w: 500, c: C.red, al: E(u, .9, 1.3) }); },
  C5(u, d) { bg(u, 1, .2); const fl = (u > 1.9 && u < 2.1) || (u > 2.4 && u < 2.5);
    g.save(); g.globalAlpha = .9; g.strokeStyle = C.dim; g.setLineDash([10, 12]); g.beginPath(); g.moveTo(540, 420); g.lineTo(540, 1400); g.stroke(); g.restore();
    headProfile(300, 800, .95, { bk: 1, eye: 1, sk: 0 }); T('MIND', 300, 1090, 60, { w: 900, c: C.cy, glow: 25 }); T('AWAKE', 300, 1160, 40, { f: 'Plex', w: 700, c: C.cy });
    g.save(); g.globalAlpha = .35; headProfile(780, 800, .95, { bk: .2, sk: 1, sc: C.red }); g.restore(); T('BODY', 780, 1090, 60, { w: 900, c: fl ? C.wh : C.red, glow: 25 }); T('STILL OFF', 780, 1160, 40, { f: 'Plex', w: 700, c: C.red });
    T(typed('you wake up mid-REM', E(u, .2, 1.2)), 540, 420, 44, { f: 'Plex', w: 700, c: C.wh }); },
  C6(u, d) { bg(u); const k = E(u, .2, d - .3, inoutE); const R = 260, cx = 540, cy = 860;
    g.save(); g.strokeStyle = 'rgba(111,227,255,.15)'; g.lineWidth = 26; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); g.strokeStyle = C.cy; g.shadowColor = C.cy; g.shadowBlur = 25; g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); g.stroke(); g.restore();
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2 - Math.PI / 2; g.save(); g.strokeStyle = i % 5 ? C.dim : C.wh; g.lineWidth = i % 5 ? 2 : 4; g.beginPath(); g.moveTo(cx + Math.cos(a) * (R - 50), cy + Math.sin(a) * (R - 50)); g.lineTo(cx + Math.cos(a) * (R - (i % 5 ? 64 : 76)), cy + Math.sin(a) * (R - (i % 5 ? 64 : 76))); g.stroke(); g.restore(); }
    const sec = Math.round(lerp(5, 120, Math.pow(k, 2.2))); T(`${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`, cx, cy, 130, { f: 'Plex', w: 700 });
    T('a few seconds', 300, 1480, 36, { f: 'Plex', w: 500, c: C.dim, al: E(u, .2, .6) }); T('→', 540, 1480, 40, { c: C.dim, al: E(u, .5, .9) }); T('up to minutes', 780, 1480, 36, { f: 'Plex', w: 700, c: C.cy, al: E(u, .9, 1.3) }); },
  C7(u, d) { bg(u); const ph = u > d * .5 ? 1 : 0; const n = ph ? Math.round(28 * E(u, d * .5, d * .5 + .9)) : Math.round(8 * E(u, .3, 1.2));
    T(ph ? 'STUDENTS' : 'PEOPLE', 540, 380, 50, { w: 900, ls: 6 }); T(`${n}%`, 540, 520, 160, { f: 'Plex', w: 700, c: ph ? C.gold : C.cy, glow: 30 });
    for (let i = 0; i < 100; i++) { const x = 216 + (i % 10) * 72, y = 660 + Math.floor(i / 10) * 52; const on = i < n; person(x, y, .78, on ? (ph ? C.gold : C.cy) : '#1d2a3c', E(u, .05 + i * .004, .3 + i * .004)); }
    T('Sharpless & Barber, Sleep Medicine Reviews, 2011', 540, 1480, 24, { f: 'Plex', w: 500, c: C.dim, al: .8 }); },
  C8(u, d) { bg(u); T('IT HITS MORE OFTEN IF YOU…', 540, 400, 46, { w: 900, al: E(u, 0, .4), ls: 2 });
    const cards = [['sleep on your back', 'back'], ['skip sleep', 'battery'], ['live under stress', 'bolt']];
    cards.forEach(([s, ic], i) => { const a = pop(u, .3 + i * .7); if (a <= 0) return; const y = 580 + i * 230; g.save(); g.globalAlpha = clamp(a); g.translate(540, y); g.scale(clamp(a, 0, 1.2), clamp(a, 0, 1.2)); g.fillStyle = 'rgba(14,28,48,.92)'; g.strokeStyle = C.cy2; g.lineWidth = 3; rr(-400, -95, 800, 190, 30); g.fill(); g.stroke();
      g.strokeStyle = C.cy; g.fillStyle = C.cy; g.lineWidth = 6; g.lineCap = 'round'; g.shadowColor = C.cy; g.shadowBlur = 14;
      if (ic === 'back') { g.beginPath(); g.arc(-290, -10, 22, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-262, -10); g.lineTo(-170, -10); g.moveTo(-320, 30); g.lineTo(-150, 30); g.stroke(); g.font = '700 30px Plex'; g.fillText('z', -230, -50); }
      if (ic === 'battery') { rr(-320, -36, 120, 72, 10); g.stroke(); g.fillRect(-196, -14, 10, 28); g.fillStyle = C.red; g.shadowColor = C.red; g.fillRect(-310, -26, 22, 52); }
      if (ic === 'bolt') { g.beginPath(); g.moveTo(-250, -60); g.lineTo(-290, 6); g.lineTo(-256, 6); g.lineTo(-276, 64); g.lineTo(-214, -14); g.lineTo(-248, -14); g.lineTo(-224, -60); g.closePath(); g.fill(); }
      g.restore(); T(s, 620, y, 50, { w: 800, al: clamp(a) }); }); },
  C9(u, d, s2) { // «все видят одно и то же»: три видения
    bg(u, .4, .9); const p1 = s2 ?? 0;
    T('MOST PEOPLE SEE THE SAME THING', 540, 360, 44, { w: 900, al: E(u, 0, .5), ls: 2 });
    const pan = [['a figure in the room', 0], ['something watching you', 1], ['a weight on your chest', 2]];
    pan.forEach(([s, k], i) => { const a = E(u, p1 + i * 1.05, p1 + i * 1.05 + .4); if (a <= 0) return; const y = 560 + i * 250; g.save(); g.globalAlpha = a; g.strokeStyle = 'rgba(255,77,77,.5)'; g.lineWidth = 2; rr(140, y - 115, 800, 230, 20); g.stroke(); g.restore();
      g.save(); g.beginPath(); rr(140, y - 115, 800, 230, 20); g.clip();
      if (k === 0) { g.globalAlpha = a; g.strokeStyle = C.dim; g.lineWidth = 4; g.strokeRect(570, y - 100, 130, 210); creatureLines(630, y + 60, .42, E(u, p1 + .1, p1 + 1), C.red); }
      if (k === 1) { const bl = (u * 3 % 1) < .08 ? .1 : 1; g.globalAlpha = a; g.fillStyle = C.red; g.shadowColor = C.red; g.shadowBlur = 30; g.beginPath(); g.ellipse(560, y - 10, 22, 14 * bl, 0, 0, 7); g.ellipse(660, y - 10, 22, 14 * bl, 0, 0, 7); g.fill(); }
      if (k === 2) { g.globalAlpha = a; sleeper(610, y + 40, .5, C.dim, 1, 1); g.fillStyle = 'rgba(255,77,77,.85)'; g.shadowColor = C.red; g.shadowBlur = 25; const pr = 1 + .05 * Math.sin(u * 5); g.beginPath(); g.ellipse(590, y - 20, 70 * pr, 46 * pr, 0, 0, 7); g.fill(); g.beginPath(); g.arc(600, y - 80, 26, 0, 7); g.fill(); }
      g.restore(); T(s, 540, y + 90, 32, { f: 'Plex', w: 700, c: C.wh, al: a }); }); },
  C10(u, d) { bg(u, .5, .7); headProfile(380, 720, 1.1, { bk: .7, amy: E(u, .3, .6), t: u }); T('FEAR CENTER', 380, 1000, 40, { f: 'Plex', w: 700, c: C.red, al: E(u, .5, .9) }); T('amygdala', 380, 1050, 30, { f: 'Plex', w: 500, c: C.dim, al: E(u, .6, 1) });
    line([[470, 720], [640, 720]], E(u, 1.2, 1.7), C.red, 4, 14); T('fires in the dark', 560, 680, 28, { f: 'Plex', w: 500, c: C.red, al: E(u, 1.3, 1.8) });
    creatureLines(800, 820, .85, E(u, 1.8, d - .3), C.red, 1.0 + Math.sin(u * 1.3) * .05); T('the brain paints a monster', 700, 1480, 34, { f: 'Plex', w: 700, c: C.wh, al: E(u, d - 1.2, d - .7) }); },
};
function creatureFree(x, y, k, a) { g.save(); g.globalAlpha = a; g.strokeStyle = C.cy; g.lineWidth = 5; g.lineCap = 'round'; const s = Math.sin(k * Math.PI * 2);
  g.beginPath(); g.arc(x, y - 50, 14, 0, 7); g.moveTo(x, y - 36); g.lineTo(x, y + 10); g.moveTo(x, y - 24); g.lineTo(x + 26 * s, y - 2); g.moveTo(x, y - 24); g.lineTo(x - 26 * s, y - 2); g.moveTo(x, y + 10); g.lineTo(x + 22 * s, y + 46); g.moveTo(x, y + 10); g.lineTo(x - 22 * s, y + 46); g.stroke(); g.restore(); }

// ===== оверлеи поверх 3D-кадра (стеклянные панели) =====
function glass(x, y, w, h, a) { g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(6,12,24,.62)'; g.strokeStyle = 'rgba(111,227,255,.35)'; g.lineWidth = 2; rr(x, y, w, h, 28); g.fill(); g.stroke(); g.restore(); }
function inPanel(fn, u, d, y0, sc, a) { NOBG = true; g.save(); g.globalAlpha = a; g.translate(540, y0); g.scale(sc, sc); g.translate(-540, -y0); fn(u, d); g.restore(); NOBG = false; }
export const OV = {
  Q1(u, d) { T(typed('Have you ever woken up', E(u, .1, 1.1)), 540, 330, 70, { w: 900, glow: 18, c: C.wh }); T(typed("and couldn't move?", E(u, 1.2, 2.0)), 540, 420, 70, { w: 900, c: C.cy, glow: 24 }); },
  Q2(u, d) { const k = E(u, 0, .6, outE); glass(120, 250, 840, 420, E(u, 0, .4) * .9);
    T('SLEEP', 540, 380, 130, { w: 900, al: k, ls: 18 * (1 - k) + 6 }); T('PARALYSIS', 540, 510, 130, { w: 900, c: C.cy, glow: 30, al: E(u, .25, .8), ls: 6 });
    T('your brain wakes up \u2014 your body doesn\u2019t', 540, 610, 34, { f: 'Plex', w: 500, c: '#a9bdd6', al: E(u, .9, 1.4) }); },
  C1(u, d) { const a = E(u, 0, .4); glass(70, 200, 940, 760, a); inPanel(SCI.C1, u, d, 300, .82, a); },
  C2(u, d) { glass(70, 200, 940, 760, 1); inPanel((uu) => { SCI.C1(10, 10); }, 0, 0, 300, .82, 1);
    const X0 = 140, X1 = 960; NOBG = true; g.save(); g.translate(540, 300); g.scale(.82, .82); g.translate(-540, -300);
    [5, 9, 12, 14, 15].forEach((i, k) => { const a = pop(u, .2 + k * .28); if (a <= 0) return; const x = lerp(X0, X1, i / 16); g.save(); g.globalAlpha = clamp(a); g.fillStyle = C.red; g.shadowColor = C.red; g.shadowBlur = 25; g.beginPath(); g.arc(x, 680, 14 * a, 0, 7); g.fill(); g.restore(); });
    g.restore(); NOBG = false; chip('REM = DREAMS', 330, 1050, E(u, 1.3, 1.7), C.red); T('\u00d74\u20135 per night', 760, 1050, 44, { w: 900, c: C.red, glow: 20, al: E(u, 1.6, 2) }); },
  C4(u, d) { chip('\u2713 BREATHING', 330, 330, E(u, .5, .9), C.cy); chip('\u2713 EYES', 750, 330, E(u, 1.6, 2.0), C.wh); T('everything else: OFF', 540, 420, 36, { f: 'Plex', w: 700, c: C.red, al: E(u, .9, 1.3), glow: 12 }); },
  C5(u, d) { const fl = (u > 1.9 && u < 2.05); T('MIND', 540, 300, 96, { w: 900, c: C.cy, glow: 30, al: E(u, .7, 1.0) }); T('AWAKE', 540, 385, 40, { f: 'Plex', w: 700, c: C.cy, al: E(u, .8, 1.1) });
    T('BODY', 540, 1520, 96, { w: 900, c: fl ? C.wh : C.red, glow: 30, al: E(u, 1.3, 1.6) }); T('STILL OFF', 540, 1605, 40, { f: 'Plex', w: 700, c: C.red, al: E(u, 1.4, 1.7) }); },
  C6(u, d) { const a = E(u, 0, .3); glass(250, 190, 580, 560, a); NOBG = true; g.save(); g.globalAlpha = a; g.translate(540, 450); g.scale(.6, .6); g.translate(-540, -860); SCI.C6(u, d); g.restore(); NOBG = false; },
  C8(u, d) { NOBG = true; g.save(); g.translate(540, 300); g.scale(.82, .82); g.translate(-540, -300); SCI.C8(u, d); g.restore(); NOBG = false; },
};
