/* Персонажи: Айгерим (19 → 24), Ерлан, солдаты, толпа. Голова — в своих координатах: лицо ~150×200, центр (0,0). */
const SKIN = '#eab58e', SKIN_SH = '#c98667', HAIR = '#1a1520', TURQ = '#1fb5d6', TURQ_SH = '#127f9e', GOLD = '#f2c230';

function horn(c, x, y, s, col = GOLD) { // қошқар мүйіз
  c.save(); c.strokeStyle = col; c.lineWidth = s * .2; c.lineCap = 'round';
  for (const k of [-1, 1]) {
    c.beginPath(); c.moveTo(x, y + s * .9); c.lineTo(x, y);
    c.bezierCurveTo(x + k * s * .1, y - s * .7, x + k * s * .95, y - s * .7, x + k * s * .85, y - s * .05);
    c.bezierCurveTo(x + k * s * .78, y + s * .3, x + k * s * .42, y + s * .22, x + k * s * .48, y - s * .12); c.stroke();
  }
  c.restore();
}

// лента-шарф по средней линии
function ribbon(c, pts, w, orn = 3, lw = 5) {
  const L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    L.push([pts[i][0] - dy * w / 2, pts[i][1] + dx * w / 2]); R.push([pts[i][0] + dy * w / 2, pts[i][1] - dx * w / 2]);
  }
  const path = c => { c.moveTo(...L[0]); for (const p of L) c.lineTo(...p); for (let i = R.length - 1; i >= 0; i--) c.lineTo(...R[i]); c.closePath(); };
  ink(c, path, TURQ, 0);
  shadeClip(c, path, () => {
    c.strokeStyle = TURQ_SH; c.lineWidth = w * .35; c.beginPath(); R.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke();
    if (orn) for (let i = 2; i < pts.length - 1; i += orn) horn(c, pts[i][0], pts[i][1] - w * .05, w * .3);
    c.strokeStyle = GOLD; c.lineWidth = w * .06;
    for (const side of [L, R]) { c.beginPath(); side.forEach((p, i) => { const q = pts[i]; const x = lerp(q[0], p[0], .78), y = lerp(q[1], p[1], .78); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }
  });
  ink(c, path, null, lw);
  const e = pts.length - 1, a = pts[e - 1], b = pts[e]; let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
  for (let k = 0; k <= 7; k++) { const p = [lerp(L[e][0], R[e][0], k / 7), lerp(L[e][1], R[e][1], k / 7)]; line(c, [p, [p[0] + dx * w * .3, p[1] + dy * w * .3]], Math.max(2, w * .05) * LWS, GOLD); }
}

// ГОЛОВА. o: turn(-1..1), mouth(0..1), blink(0..1), look[x,y], brow, hat:'knit'|'fur'|null, male, age, light(-1 слева..1 справа)
function head(c, x, y, s, o = {}) {
  const turn = o.turn || 0, mouth = o.mouth || 0, blink = o.blink || 0, look = o.look || [0, 0], brow = o.brow || 0, light = o.light ?? 1;
  const male = !!o.male; LWS = s;
  c.save(); c.translate(x, y); c.scale(s, s);
  const fx = turn * 14; // смещение черт при повороте
  // волосы сзади
  if (!male) ink(c, c => { c.moveTo(-82, -60); c.bezierCurveTo(-104, 40, -100, 150, -92, 190); c.lineTo(92, 190); c.bezierCurveTo(100, 150, 104, 40, 82, -60); c.closePath(); }, HAIR, 5);
  // шея
  ink(c, c => { c.rect(-30, 70, 60, 90); }, SKIN_SH, 5);
  // лицо
  const W2 = male ? 76 : 70;
  const face = c => { c.moveTo(-W2, -40); c.bezierCurveTo(-W2 - 2, 30, -46, male ? 96 : 92, fx * .3, 102); c.bezierCurveTo(46, male ? 96 : 92, W2 + 2, 30, W2, -40); c.bezierCurveTo(W2 - 4, -112, -W2 + 4, -112, -W2, -40); c.closePath(); };
  ink(c, face, SKIN, 0);
  shadeClip(c, face, () => {
    { const g = c.createLinearGradient(-light * 80, 0, -light * 20, 0); g.addColorStop(0, 'rgba(190,120,95,.75)'); g.addColorStop(1, 'rgba(190,120,95,0)'); c.fillStyle = g; c.fillRect(-120, -120, 240, 240); }
    glow(c, -36 + fx, 42, 32, 'rgba(235,110,110,.45)'); glow(c, 36 + fx, 42, 32, 'rgba(235,110,110,.45)');
    if (o.rim) { c.strokeStyle = o.rim; c.lineWidth = 9; c.beginPath(); c.ellipse(4 * light, 0, 70, 104, 0, light > 0 ? -1.2 : 1.9, light > 0 ? 1.2 : 4.3); c.stroke(); }
  });
  ink(c, face, null, 5);
  // уши (мужчине без шапки-ушанки)
  // глаза
  for (const side of [-1, 1]) {
    const ex = side * 33 + fx * (side * turn > 0 ? .8 : 1.2), ey = -6, ew = (male ? 20 : 25) - (side * turn < 0 ? Math.abs(turn) * 6 : 0);
    if (blink > .6) { line(c, [[ex - ew, ey], [ex, ey + 5], [ex + ew, ey]], 5 * s); }
    else {
      const op = 1 - blink;
      const eye = c => { c.moveTo(ex - ew, ey + 2); c.bezierCurveTo(ex - ew * .5, ey - 22 * op, ex + ew * .5, ey - 22 * op, ex + ew, ey - 3); c.bezierCurveTo(ex + ew * .4, ey + 14 * op, ex - ew * .5, ey + 14 * op, ex - ew, ey + 2); c.closePath(); };
      ink(c, eye, '#fbf7f0', 0);
      shadeClip(c, eye, () => {
        const ix = ex + look[0] * 7, iy = ey + look[1] * 4;
        c.fillStyle = '#4a2a18'; c.beginPath(); c.arc(ix, iy, 13, 0, 6.28); c.fill(); c.fillStyle = '#7a4a28'; c.beginPath(); c.arc(ix, iy + 4, 8, 0, 3.14); c.fill();
        c.fillStyle = '#0f0a0a'; c.beginPath(); c.arc(ix, iy, 6.5, 0, 6.28); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(ix + 4.5, iy - 5, 4, 0, 6.28); c.fill(); c.beginPath(); c.arc(ix - 4, iy + 4, 1.8, 0, 6.28); c.fill();
        if (o.tear) { c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(ix, iy + 7, 9, 3, 0, 0, 6.28); c.fill(); }
      });
      // верхнее веко — жирная линия, ресницы
      c.beginPath(); c.moveTo(ex - ew - 2, ey + 2); c.bezierCurveTo(ex - ew * .5, ey - 23 * op, ex + ew * .5, ey - 23 * op, ex + ew + 2, ey - 4);
      c.lineWidth = (male ? 4.5 : 6.5); c.strokeStyle = INK; c.stroke();
      if (!male) { const ox = side > 0 ? ex + ew : ex - ew; line(c, [[ox, side > 0 ? ey - 3 : ey + 2], [ox + side * 11, side > 0 ? ey - 11 : ey - 7]], 5 * s); }
    }
    // брови
    const by = ey - 32 - brow * 7;
    c.beginPath(); c.moveTo(ex - 20, by + 4 + (side > 0 ? brow * -3 : 0)); c.quadraticCurveTo(ex, by - 6, ex + 20, by + 3 + (side < 0 ? brow * -3 : 0));
    c.lineWidth = male ? 8 : 5.5; c.strokeStyle = HAIR; c.lineCap = 'round'; c.stroke();
  }
  // нос
  c.beginPath(); c.moveTo(fx + 2, 12); c.quadraticCurveTo(fx + 10 + turn * 6, 36, fx - 4, 40); c.lineWidth = 3.5; c.strokeStyle = '#8a5040'; c.stroke();
  // рот
  const my = 64, mw = (male ? 24 : 21) * (1 - Math.abs(turn) * .2);
  if (mouth > .05) {
    const mh = 4 + 24 * mouth;
    const mp = c => { c.moveTo(fx - mw, my); c.quadraticCurveTo(fx, my - 6, fx + mw, my); c.quadraticCurveTo(fx, my + mh * 1.3, fx - mw, my); c.closePath(); };
    ink(c, mp, '#5a1a22', 0); shadeClip(c, mp, () => { c.fillStyle = '#fff'; c.fillRect(fx - mw, my - 6, 2 * mw, 7); c.fillStyle = '#c0495a'; c.beginPath(); c.ellipse(fx, my + mh, mw * .6, mh * .4, 0, 0, 6.28); c.fill(); });
    ink(c, mp, null, 4);
  } else {
    c.beginPath(); c.moveTo(fx - mw, my); c.quadraticCurveTo(fx, my + 4 + (o.smile || 0) * 10, fx + mw, my - (o.smile || 0) * 3);
    c.lineWidth = 4; c.strokeStyle = '#6e2a30'; c.stroke();
    if (!male) { c.fillStyle = 'rgba(205,85,100,.7)'; c.beginPath(); c.ellipse(fx, my + 8, mw * .62, 6.5, 0, 0, 6.28); c.fill(); c.fillStyle = 'rgba(205,85,100,.45)'; c.beginPath(); c.ellipse(fx - 7, my - 3, 8, 3.5, 0, 0, 6.28); c.ellipse(fx + 7, my - 3, 8, 3.5, 0, 0, 6.28); c.fill(); }
  }
  // чёлка / причёска
  if (!male) ink(c, c => { c.moveTo(-76, -30); c.bezierCurveTo(-80, -100, 80, -110, 76, -30); c.lineTo(60, -42); c.lineTo(44, -28); c.lineTo(24, -44); c.lineTo(2, -30); c.lineTo(-20, -44); c.lineTo(-42, -30); c.lineTo(-60, -44); c.closePath(); }, HAIR, 5);
  else ink(c, c => { c.moveTo(-78, -40); c.bezierCurveTo(-80, -110, 80, -110, 78, -40); c.lineTo(50, -58); c.lineTo(-40, -55); c.closePath(); }, HAIR, 5);
  // шапки
  if (o.hat === 'knit') {
    const band = c => { c.moveTo(-90, -52); c.quadraticCurveTo(0, -78, 90, -52); c.lineTo(86, -88); c.quadraticCurveTo(0, -112, -86, -88); c.closePath(); };
    ink(c, c => { c.moveTo(-84, -86); c.bezierCurveTo(-84, -190, 84, -190, 84, -86); c.closePath(); }, '#f1ece2', 5);
    shadeClip(c, c => { c.moveTo(-84, -86); c.bezierCurveTo(-84, -190, 84, -190, 84, -86); c.closePath(); }, () => {
      c.fillStyle = '#cfc6b5'; c.beginPath(); c.ellipse(-light * 90, -110, 60, 90, 0, 0, 6.28); c.fill();
      c.strokeStyle = '#c9bfae'; c.lineWidth = 3; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 19, -88); c.quadraticCurveTo(i * 14, -150, i * 6, -175); c.stroke(); }
      c.fillStyle = '#c23a3a'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 22 - 7, -120); c.lineTo(i * 22, -130); c.lineTo(i * 22 + 7, -120); c.lineTo(i * 22, -110); c.fill(); }
    });
    ink(c, band, '#e6dfd2', 5);
    shadeClip(c, band, () => { c.strokeStyle = '#bdb3a2'; c.lineWidth = 3; for (let i = -9; i <= 9; i++) { c.beginPath(); c.moveTo(i * 10, -50); c.lineTo(i * 10, -110); c.stroke(); } });
    ink(c, c => c.arc(0, -184, 30, 0, 6.28), '#f4efe6', 5);
  } else if (o.hat === 'fur') {
    const fur = '#4a3226', fur2 = '#2f1f17';
    ink(c, c => { c.moveTo(-96, -40); c.lineTo(-100, 60); c.quadraticCurveTo(-88, 78, -74, 60); c.lineTo(-72, -40); c.closePath(); }, fur, 5);
    ink(c, c => { c.moveTo(96, -40); c.lineTo(100, 60); c.quadraticCurveTo(88, 78, 74, 60); c.lineTo(72, -40); c.closePath(); }, fur, 5);
    ink(c, c => { c.moveTo(-92, -50); c.bezierCurveTo(-96, -175, 96, -175, 92, -50); c.quadraticCurveTo(0, -78, -92, -50); c.closePath(); }, fur, 5);
    ink(c, c => { c.moveTo(-98, -48); c.quadraticCurveTo(0, -84, 98, -48); c.lineTo(94, -92); c.quadraticCurveTo(0, -122, -94, -92); c.closePath(); }, fur2, 5);
    c.strokeStyle = 'rgba(255,220,190,.25)'; c.lineWidth = 3; const r = rng(4);
    for (let i = 0; i < 40; i++) { const xx = -88 + r() * 176, yy = -150 + r() * 60; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + 4, yy + 10); c.stroke(); }
  }
  c.restore(); LWS = 1;
}

// плечи в пальто + шарф на шее. Координаты — как у головы (x,y центр лица, s)
function torso(c, x, y, s, coat = '#3b4a6b', o = {}) {
  LWS = s; c.save(); c.translate(x, y); c.scale(s, s);
  const body = c => { c.moveTo(-60, 120); c.bezierCurveTo(-170, 140, -230, 200, -250, 520); c.lineTo(250, 520); c.bezierCurveTo(230, 200, 170, 140, 60, 120); c.closePath(); };
  ink(c, body, coat, 6);
  shadeClip(c, body, () => { c.fillStyle = 'rgba(0,0,20,.28)'; c.beginPath(); c.ellipse(-(o.light ?? 1) * 230, 380, 150, 320, 0, 0, 6.28); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 160); c.lineTo(10, 520); c.stroke(); });
  if (o.scarf !== false) {
    ink(c, c => { c.ellipse(0, 132, 88, 34, 0, 0, 6.28); }, TURQ, 6);
    shadeClip(c, c => c.ellipse(0, 132, 88, 34, 0, 0, 6.28), () => { c.fillStyle = TURQ_SH; c.fillRect(-90, 140, 180, 30); for (let i = -2; i <= 2; i++) horn(c, i * 32, 126, 13); });
    LWS = s; ribbon(c, [[30, 150], [42, 210], [50, 270], [48, 330], [56, 390]], 62, 2, 6);
  }
  c.restore(); LWS = 1;
}

// варежка (кисть в варежке) — направление ang, крупно
function mitten(c, x, y, s, ang, col = '#b8333a', cuff = '#e9e2d4') {
  LWS = s; c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  ink(c, c => { c.rect(-40, -60, 80, 70); }, '#3b4a6b', 5); // рукав
  ink(c, c => { c.rect(-44, 0, 88, 34); }, cuff, 5);
  const m = c => { c.moveTo(-38, 30); c.bezierCurveTo(-46, 110, -30, 160, 0, 162); c.bezierCurveTo(32, 160, 44, 110, 38, 30); c.closePath(); };
  ink(c, m, col, 5);
  ink(c, c => { c.moveTo(34, 60); c.bezierCurveTo(70, 70, 74, 110, 50, 112); c.bezierCurveTo(40, 112, 38, 100, 36, 92); }, col, 5);
  shadeClip(c, m, () => { c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(-22 + i * 22, 70 + j * 26, 5, 0, 6.28); c.fill(); } });
  c.restore(); LWS = 1;
}

// солдат: каска с забралом, щит. x,y — низ ног; s — масштаб; walk — фаза шага
function soldier(c, x, y, s, walk = 0, o = {}) {
  LWS = s; c.save(); c.translate(x, y); c.scale(s, s);
  const st = Math.sin(walk) * 16, coat = o.coat || '#4d5440', dark = o.dark || '#2a2f24';
  ink(c, c => { c.rect(-50 + st, -260, 40, 260); }, dark, 6);
  ink(c, c => { c.rect(10 - st, -260, 40, 260); }, dark, 6);
  ink(c, c => { c.moveTo(-60 + st, -10); c.lineTo(-10 + st, -10); c.lineTo(-10 + st, 8); c.lineTo(-74 + st, 8); c.closePath(); }, '#111', 5);
  ink(c, c => { c.moveTo(-90, -250); c.lineTo(90, -250); c.lineTo(80, -560); c.quadraticCurveTo(0, -600, -80, -560); c.closePath(); }, coat, 6);
  ink(c, c => { c.arc(0, -640, 70, Math.PI * 1.05, Math.PI * 1.95); c.lineTo(70, -610); c.lineTo(-70, -610); c.closePath(); }, '#3c4234', 6);
  ink(c, c => { c.rect(-58, -630, 116, 70); }, o.face || 'rgba(40,40,50,1)', 6); // тёмное забрало
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-50, -626, 30, 10);
  // щит
  ink(c, c => { c.roundRect(-30, -560, 170, 330, 16); }, o.shield || '#8b96a3', 7);
  shadeClip(c, c => c.roundRect(-30, -560, 170, 330, 16), () => { c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-30, -560, 40, 330); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(100, -560, 40, 330); });
  ink(c, c => { c.rect(-20, -470, 150, 18); }, '#5b6470', 4);
  c.restore(); LWS = 1;
}

// фигура толпы (бюст), для дальних рядов
function person(c, x, y, s, seed, sway = 0, o = {}) {
  const r = rng(seed); LWS = s; c.save(); c.translate(x + sway, y); c.scale(s, s);
  const coats = o.coats || ['#3b4a6b', '#5a3b3b', '#2f4f4a', '#4a4a5a', '#6b5a3b'];
  const hats = o.hats || ['#f1ece2', '#4a3226', '#c23a3a', '#2b2b3a', '#d8b26a'];
  ink(c, c => { c.moveTo(-60, 40); c.bezierCurveTo(-100, 50, -110, 120, -112, 260); c.lineTo(112, 260); c.bezierCurveTo(110, 120, 100, 50, 60, 40); c.closePath(); }, coats[Math.floor(r() * coats.length)], 5);
  ink(c, c => c.ellipse(0, -10, 42, 52, 0, 0, 6.28), o.skin || SKIN, 5);
  const hc = hats[Math.floor(r() * hats.length)];
  ink(c, c => { c.moveTo(-46, -14); c.bezierCurveTo(-48, -90, 48, -90, 46, -14); c.quadraticCurveTo(0, -30, -46, -14); c.closePath(); }, hc, 5);
  if (o.face !== false) { c.fillStyle = INK; c.beginPath(); c.arc(-14, -6, 4, 0, 6.28); c.arc(14, -6, 4, 0, 6.28); c.fill(); if (o.sing) { c.beginPath(); c.ellipse(0, 20, 8, 4 + o.sing * 8, 0, 0, 6.28); c.fill(); } }
  c.restore(); LWS = 1;
}
