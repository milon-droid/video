const D = TL_DATA, { LEN, SCENES, T, VO } = D;
// режим кадра: вертикаль 9:16 (ep1.html) или горизонталь 16:9 (ep1-wide.html — для монитора на сайте)
const WIDE = !!window.WIDE, FW = WIDE ? 1920 : 1080, FH = WIDE ? 1080 : 1920;
window.SCENE = { duration: D.DURATION, fps: 30, width: FW, height: FH };
// честное разрешение: холст в пикселях устройства (render.mjs --scale = deviceScaleFactor: 0.6667 → 720p, 2 → 4K)
const DPR = window.devicePixelRatio || 1, cv = document.getElementById('c');
cv.width = Math.round(FW * DPR); cv.height = Math.round(FH * DPR); cv.style.width = FW + 'px'; cv.style.height = FH + 'px';
const ctx = cv.getContext('2d');
// палитра HTML-инструментов gpk-trainer
const C = { bg: '#050807', ink: '#d3e6dc', muted: '#7f998d', line: '#1d2c27', acc: '#6dffa0', accSoft: '#0f2519', bad: '#ff5a47',
  warn: '#ffb21e', blue: '#7cc4ff', yellow: '#ffd426', sheet: '#e6f0ea', sheetInk: '#0b1a12', sheetLine: '#b8c9bf', block: '#101b17' };
const F = { k: (s) => `900 ${s}px IX`, x: (s) => `800 ${s}px IX`, b: (s) => `700 ${s}px IX`, s: (s) => `600 ${s}px IX`, m: (s) => `600 ${s}px JBM` };
const cl = (x) => Math.max(0, Math.min(1, x)), P = (u, a, d) => cl((u - a) / d), lerp = (a, b, p) => a + (b - a) * p;
const eo = (p) => 1 - Math.pow(1 - p, 5);
const eio = (p) => (p < .5 ? 16 * p ** 5 : 1 - Math.pow(-2 * p + 2, 5) / 2);
const eb = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 + 3.2 * Math.pow(p - 1, 3) + 2.2 * Math.pow(p - 1, 2));
const CX = 490, CY = 690, CW = 860, CH = 600;   // карточка-иллюстрация (центр в безопасной зоне x 60–920)
// раскладка: card [центр x, y, масштаб], big/plate [центр x, y, ширина], sub [центр x, верх, ширина, высота], hud [y, x0, x1], lab [x, y, ширина]
// горизонталь: карточка слева, слово, плашка и субтитр — колонкой справа, дорожка шагов и подпись — сверху по центру
const LY = WIDE
  ? { card: [578, 622, 1.14], big: [1492, 396, 740], plate: [1492, 506, 720], sub: [1492, 622, 740, 280], hud: [86, 678, 1278], lab: [578, 130, 800], pan: 900 }
  : { card: [CX, CY, 1], big: [CX, 1098, 860], plate: [CX, 1190, 820], sub: [CX, 1291, 860, 222], hud: [238, 120, 860], lab: [60, 290, 860], pan: 620 };

/* ---------- примитивы ---------- */
const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
const txt = (s, x, y, w, h, o = {}) => drawBoxText(ctx, s, x, y, w, h, { font: o.font || F.b, size: o.size || 40, min: o.min, color: o.color || C.ink,
  align: o.align || 'center', pad: o.pad ?? .06, lines: o.lines ?? 2, lineH: o.lineH });
const fade = (a, fn) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= Math.min(1, a); fn(); ctx.restore(); };
const at = (x, y, s, fn, rot = 0) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore(); };
// появление: прозрачность + рост с 0.94 (спокойно) или «выстрел» с пружиной
const appear = (u, t0, x, y, fn, o = {}) => { const p = P(u, t0, o.d ?? .45); if (p <= 0) return;
  fade(cl(p * 2.2), () => at(x, y + (o.dy ?? 0) * (1 - eo(p)), o.pop ? eb(p) : lerp(.94, 1, eo(p)), fn, o.rot)); };

function sheet(w, h, title, o = {}) {
  rr(-w / 2, -h / 2, w, h, 14); ctx.fillStyle = C.sheet; ctx.fill();
  ctx.fillStyle = C.sheetLine;
  if (o.lines !== 0) for (let k = 0; k < (o.lines ?? 5); k++) { rr(-w / 2 + w * .12, -h / 2 + h * .32 + k * h * .11, w * (k % 2 ? .58 : .76), h * .035, 4); ctx.fill(); }
  if (title) txt(title, -w / 2, -h / 2 + h * .05, w, h * .2, { font: F.k, size: Math.round(h * .13), color: C.sheetInk, lines: 1 });
}
function person(o = {}) {   // фигура без рук (руки рисуются только ригом — здесь они не нужны)
  ctx.fillStyle = o.body || '#5f7a6d'; rr(-58, -72, 116, 140, [52, 52, 12, 12]); ctx.fill();
  ctx.fillStyle = o.head || '#e8c8a8'; ctx.beginPath(); ctx.arc(0, -118, 36, 0, 7); ctx.fill();
  ctx.fillStyle = '#1a1410'; ctx.beginPath(); ctx.arc(-12, -120, 4, 0, 7); ctx.arc(12, -120, 4, 0, 7); ctx.fill();
  ctx.fillStyle = o.hair || '#2b2420'; ctx.beginPath(); ctx.arc(0, -126, 37, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  if (o.tie) { ctx.fillStyle = '#f2f6f3'; ctx.beginPath(); ctx.moveTo(-26, -72); ctx.lineTo(0, -30); ctx.lineTo(26, -72); ctx.fill();
    ctx.fillStyle = '#0b2236'; ctx.beginPath(); ctx.moveTo(-7, -66); ctx.lineTo(7, -66); ctx.lineTo(10, -20); ctx.lineTo(0, -8); ctx.lineTo(-10, -20); ctx.fill(); }
}
function house(s = 1) { ctx.save(); ctx.scale(s, s); ctx.fillStyle = '#e6f0ea'; ctx.beginPath(); ctx.moveTo(-46, -10); ctx.lineTo(0, -52); ctx.lineTo(46, -10); ctx.fill();
  rr(-36, -12, 72, 56, 4); ctx.fill(); ctx.fillStyle = '#0d1714'; rr(-10, 14, 20, 30, 3); ctx.fill(); rr(14, 0, 14, 14, 2); ctx.fill(); ctx.restore(); }
function office(s = 1) { ctx.save(); ctx.scale(s, s); ctx.fillStyle = '#9fc6e6'; rr(-40, -80, 80, 130, 6); ctx.fill(); ctx.fillStyle = '#0d1714';
  for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { rr(-30 + c * 22, -70 + r * 22, 14, 14, 2); ctx.fill(); } ctx.restore(); }
function court(s = 1, col = '#e6f0ea') { ctx.save(); ctx.scale(s, s); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-70, -30); ctx.lineTo(0, -72); ctx.lineTo(70, -30); ctx.fill();
  rr(-70, -28, 140, 12, 2); ctx.fill(); for (let k = 0; k < 4; k++) { rr(-58 + k * 34, -12, 14, 54, 2); ctx.fill(); } rr(-76, 44, 152, 14, 3); ctx.fill(); ctx.restore(); }
function pin(col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, -52, 28, Math.PI * .82, Math.PI * 2.18); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#050807'; ctx.beginPath(); ctx.arc(0, -52, 11, 0, 7); ctx.fill(); }
function tick(p, s = 1, col = C.acc) { if (p <= 0) return; ctx.save(); ctx.scale(s, s); ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const pts = [[-14, 0], [-4, 11], [16, -12]], L1 = Math.hypot(10, 11), L2 = Math.hypot(20, 23), len = (L1 + L2) * p;
  ctx.beginPath(); ctx.moveTo(...pts[0]); if (len <= L1) ctx.lineTo(-14 + 10 * len / L1, 11 * len / L1); else { ctx.lineTo(...pts[1]); const q = (len - L1) / L2; ctx.lineTo(-4 + 20 * q, 11 - 23 * q); }
  ctx.stroke(); ctx.restore(); }
function cross(p, s = 1, col = C.bad) { if (p <= 0) return; ctx.save(); ctx.scale(s, s); ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.lineCap = 'round';
  const a = cl(p * 2), b = cl(p * 2 - 1); ctx.beginPath(); ctx.moveTo(-14, -14); ctx.lineTo(-14 + 28 * a, -14 + 28 * a); if (b > 0) { ctx.moveTo(14, -14); ctx.lineTo(14 - 28 * b, -14 + 28 * b); } ctx.stroke(); ctx.restore(); }
function stamp(w, h, text, col) { ctx.strokeStyle = col; ctx.lineWidth = 6; rr(-w / 2, -h / 2, w, h, 12); ctx.stroke(); ctx.lineWidth = 2.5; rr(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 7); ctx.stroke();
  txt(text, -w / 2 + 10, -h / 2 + 10, w - 20, h - 20, { font: F.k, size: 40, min: 24, color: col, lines: 1 }); }
function plate(text, x, y, o = {}) {   // плашка строится от текста (boxFor), текст — только внутри неё
  const font = o.font || F.b, size = o.size || 30, b = boxFor(ctx, text, { font, size, maxW: o.maxW || 420, pad: .12 });
  const w = Math.max(b.w, o.minW || 0), h = Math.max(b.h, size * 1.9);
  rr(x - w / 2, y - h / 2, w, h, 10); ctx.fillStyle = o.bg || 'rgba(5,8,7,.88)'; ctx.fill(); if (o.border !== false) { ctx.strokeStyle = o.border || C.line; ctx.lineWidth = 2; ctx.stroke(); }
  txt(text, x - w / 2, y - h / 2, w, h, { font, size, min: Math.round(size * .7), color: o.color || C.ink, lines: 2, pad: .1 }); return { w, h };
}
function dashLine(pts, p, col = C.acc) { if (p <= 0) return; let total = 0; const seg = [];
  for (let k = 1; k < pts.length; k++) { const l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); seg.push(l); total += l; }
  let left = total * p; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.setLineDash([14, 12]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...pts[0]);
  for (let k = 1; k < pts.length && left > 0; k++) { const q = Math.min(1, left / seg[k - 1]); ctx.lineTo(lerp(pts[k - 1][0], pts[k][0], q), lerp(pts[k - 1][1], pts[k][1], q)); left -= seg[k - 1]; }
  ctx.stroke(); ctx.restore(); }
function alongPath(pts, p) { let total = 0; const seg = []; for (let k = 1; k < pts.length; k++) { const l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); seg.push(l); total += l; }
  let left = total * p; for (let k = 1; k < pts.length; k++) { if (left <= seg[k - 1]) { const q = left / seg[k - 1]; return [lerp(pts[k - 1][0], pts[k][0], q), lerp(pts[k - 1][1], pts[k][1], q)]; } left -= seg[k - 1]; }
  return pts[pts.length - 1]; }

/* ---------- иллюстрации сцен (координаты от центра карточки, карточка ±430 × ±300) ---------- */
const ILL = [];
ILL[0] = (u, e) => {   // вступление: кодекс + календарь (принят → вводится в действие)
  appear(u, e.book, -190, -20, () => {
    rr(-115, -150, 230, 300, 14); ctx.fillStyle = C.accSoft; ctx.fill(); ctx.strokeStyle = C.acc; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = 'rgba(109,255,160,.25)'; ctx.fillRect(-95, -150, 4, 300);
    ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.moveTo(62, -150); ctx.lineTo(62, -96); ctx.lineTo(76, -108); ctx.lineTo(90, -96); ctx.lineTo(90, -150); ctx.fill();
    txt('ГПК', -85, -110, 170, 80, { font: F.k, size: 68, color: C.acc, lines: 1 });
    txt('РК', -85, -40, 170, 60, { font: F.k, size: 50, color: C.ink, lines: 1 });
    txt('Гражданский процессуальный кодекс', -88, 30, 176, 100, { font: F.s, size: 22, color: C.muted, lines: 3 });
  }, { dy: 30 });
  appear(u, e.cal1, 200, -40, () => {
    const flip = P(u, e.cal2 - .3, .55), second = flip >= .5, sy = Math.max(.02, Math.abs(Math.cos(flip * Math.PI)));
    ctx.fillStyle = '#3a4a43'; for (const x of [-60, 60]) { rr(x - 7, -142, 14, 34, 7); ctx.fill(); }
    ctx.save(); ctx.scale(1, flip > 0 && flip < 1 ? sy : 1);
    rr(-120, -125, 240, 250, 16); ctx.fillStyle = C.sheet; ctx.fill();
    ctx.save(); rr(-120, -125, 240, 250, 16); ctx.clip(); ctx.fillStyle = second ? '#1f7a48' : '#4a5a53'; ctx.fillRect(-120, -125, 240, 62); ctx.restore();
    const [m, d, y] = second ? ['ЯНВАРЬ', '1', '2016'] : ['ОКТЯБРЬ', '31', '2015'];
    txt(m, -120, -125, 240, 62, { font: F.x, size: 32, color: '#fff', lines: 1 });
    txt(d, -120, -60, 240, 120, { font: F.k, size: 104, color: C.sheetInk, lines: 1 });
    txt(y, -120, 62, 240, 56, { font: F.x, size: 36, color: second ? '#1f7a48' : '#4a5a53', lines: 1 });
    ctx.restore();
    txt(second ? 'вводится в действие' : 'принят', -170, 132, 340, 46, { font: F.s, size: 30, color: second ? C.acc : C.muted, lines: 1 });
  });
  appear(u, e.path, 0, 236, () => { const k = P(u, e.start, .5), nudge = Math.sin(k * Math.PI) * 18;
    txt('путь дела: 7 шагов →', -330 + nudge, -30, 660, 60, { font: F.m, size: k > 0 ? 34 + 4 * Math.sin(k * Math.PI) : 34, color: k > 0 ? C.yellow : C.acc, lines: 1 }); }, { dy: 16 });
};
ILL[1] = (u, e) => {   // шаг 1: карта, булавки у дома ответчика и у юрлица, маршрут к суду
  const pm = P(u, e.map, .9);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 640 * eo(pm), 0, 7); ctx.clip();
  ctx.fillStyle = '#0b1311'; ctx.fillRect(-430, -300, 860, 600);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { rr(-410 + c * 140, -270 + r * 140, 120, 120, 10); ctx.fillStyle = (r * 5 + c) % 4 === 0 ? '#14231d' : C.block; ctx.fill(); }
  ctx.restore();
  if (pm > .3) {
    fade(P(u, e.map + .3, .4), () => { at(-210, 70, 1, () => house(1)); at(210, -60, 1, () => office(.9)); at(-70, 205, 1, () => court(.62)); });
    fade(P(u, e.map + .3, .4), () => txt('суд', -140, 240, 140, 32, { font: F.s, size: 24, color: C.muted, lines: 1 }));
  }
  const drop = (t0, x, y, col) => { const p = P(u, t0, .45); if (p <= 0) return; const yy = lerp(y - 260, y, eb(p)); fade(cl(p * 3), () => at(x, yy, 1, () => pin(col))); };
  dashLine([[-210, 112], [-210, 140], [-140, 140], [-140, 205], [-112, 205]], eo(P(u, e.route, .9)));
  drop(e.pin1, -210, 18, C.acc); drop(e.pin2, 210, -138, C.blue);
  appear(u, e.lab1, -190, -130, () => plate('Гражданин — по месту жительства', 0, 0, { color: C.acc, border: '#1f5a3a', maxW: 380, size: 32 }), { dy: 12 });
  appear(u, e.lab2, 10, -235, () => plate('Юрлицо — по месту нахождения', 0, 0, { color: C.blue, border: '#1f3a52', maxW: 360, size: 32 }), { dy: 12 });
};
ILL[2] = (u, e) => {   // шаг 2: иск, пункты по ст. 148, подпись или ЭЦП
  const ps = P(u, e.sheet, .5); if (ps <= 0) return;
  fade(cl(ps * 2), () => at(-80, 10 + 80 * (1 - eo(ps)), 1, () => {
    sheet(380, 540, 'ИСК', { lines: 0 });
    ['Суд', 'Стороны', 'Требование', 'Обстоятельства'].forEach((name, k) => {
      const y = -108 + k * 72, pc = P(u, e['c' + (k + 1)], .3);
      ctx.strokeStyle = pc > 0 ? '#1f7a48' : '#8fa79b'; ctx.lineWidth = 3; rr(-160, y - 20, 40, 40, 8); ctx.stroke();
      txt(name, -108, y - 24, 260, 48, { font: F.s, size: 30, color: C.sheetInk, align: 'left', lines: 1, pad: .02 });
      at(-140, y, 1, () => tick(eo(pc), 1, '#1f7a48'));
    });
    ctx.strokeStyle = '#8fa79b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-150, 200); ctx.lineTo(150, 200); ctx.stroke();
    txt('подпись', -150, 206, 300, 38, { font: F.s, size: 26, color: '#6b8277', lines: 1 });
    const sp = P(u, e.sign, 1.2); if (sp > 0) { ctx.save(); ctx.strokeStyle = '#173a8a'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
      const N = 60; for (let k = 0; k <= N * sp; k++) { const q = k / N, x = -130 + 250 * q, y = 180 - 22 * Math.sin(q * 19) * (0.6 + 0.4 * Math.sin(q * 5)) - 8 * Math.sin(q * 3); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke(); ctx.restore(); }
  }));
  appear(u, e.ecp, 190, 190, () => txt('или', -40, -24, 80, 48, { font: F.s, size: 30, color: C.muted, lines: 1 }));
  appear(u, e.ecp, 315, 190, () => { ctx.strokeStyle = C.acc; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 72, 0, 7); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 58, 0, 7); ctx.stroke(); txt('ЭЦП', -56, -30, 112, 60, { font: F.k, size: 38, color: C.acc, lines: 1 }); }, { pop: true, d: .4 });
};
ILL[3] = (u, e) => {   // шаг 3: судья проверяет иск — принять / отказать / вернуть, 5 рабочих дней
  fade(1 - P(u, e.days - .5, .3), () => appear(u, e.sheet, 0, -140, () => sheet(190, 230, 'ИСК', { lines: 4 }), { dy: -20 }));   // перед наездом на дни лист гаснет — не режется краем
  const pscan = P(u, e.scan, .9); if (pscan > 0 && pscan < 1) fade(Math.sin(pscan * Math.PI) * 1.4, () => at(lerp(-60, 60, eio(pscan)), -130 + 30 * Math.sin(pscan * 6), 1, () => {
    ctx.strokeStyle = C.acc; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(28, 28); ctx.lineTo(58, 58); ctx.stroke(); }));
  const ST = [['ПРИНЯТЬ', C.acc, -245, -.08, 's1'], ['ОТКАЗАТЬ', C.bad, 0, .05, 's2'], ['ВЕРНУТЬ', C.warn, 245, -.04, 's3']];
  for (const [label, col, x, rot, k] of ST) {
    const p = P(u, e[k], .24); if (p <= 0) continue;
    fade(.35 * cl(p * 3), () => dashLine([[0, -20], [x * .6, 12], [x, 30]], 1, col));
    const sh = p >= 1 ? Math.max(0, 1 - (u - e[k] - .24) / .2) : 0;
    fade(cl(p * 3), () => at(x + Math.sin(u * 90) * 5 * sh, 85, lerp(1.8, 1, eo(p)), () => stamp(226, 92, label, col), rot));
  }
  for (let k = 0; k < 5; k++) { const p = P(u, e.days + k * .32, .2), x = -200 + k * 80;
    rr(x, 160, 64, 64, 10); ctx.fillStyle = p > 0 ? `rgba(109,255,160,${.22 * eo(p) + .04})` : 'rgba(255,255,255,.03)'; ctx.fill();
    ctx.strokeStyle = p > 0 ? C.acc : C.line; ctx.lineWidth = 3; ctx.stroke();
    txt(String(k + 1), x, 160, 64, 64, { font: F.m, size: 30, color: p > 0 ? C.acc : C.muted, lines: 1 }); }
  appear(u, e.days, -8, 254, () => txt('рабочих дней', -170, -26, 340, 52, { font: F.s, size: 32, color: C.ink, lines: 1 }));
};
ILL[4] = (u, e) => {   // шаг 4: лично ИЛИ через представителя → И то, и другое
  appear(u, e.solo, -270, 70, () => person({ body: '#5f7a6d' }), { pop: true });
  appear(u, e.solo + .2, -270, 195, () => txt('Лично', -140, -26, 280, 52, { font: F.b, size: 34, color: C.ink, lines: 1 }));
  appear(u, e.pair1, 150, 70, () => person({ body: '#5f7a6d', hair: '#4a3020' }), { pop: true });
  appear(u, e.pair2, 290, 70, () => person({ body: '#2c5f86', head: '#d9b593', hair: '#151515', tie: true }), { pop: true });
  appear(u, e.pair2 + .2, 220, 195, () => txt('Через представителя', -200, -26, 400, 52, { font: F.b, size: 32, color: C.blue, lines: 1 }));
  const po = P(u, e.or, .4); if (po > 0) {
    const pf = P(u, e.and - .2, .4), sy = pf > 0 && pf < 1 ? Math.max(.02, Math.abs(Math.cos(pf * Math.PI))) : 1, isAnd = pf >= .5;
    fade(eo(po), () => at(-45, 40, 1, () => { ctx.save(); ctx.scale(1, sy); rr(-70, -40, 140, 80, 40); ctx.fillStyle = isAnd ? C.acc : 'rgba(255,255,255,.06)'; ctx.fill();
      ctx.strokeStyle = isAnd ? C.acc : C.line; ctx.lineWidth = 3; ctx.stroke(); txt(isAnd ? 'И' : 'ИЛИ', -70, -40, 140, 80, { font: F.k, size: 40, color: isAnd ? C.bg : C.ink, lines: 1 }); ctx.restore(); }));
  }
  const pb = P(u, e.both, .6); if (pb > 0) {
    ctx.save(); ctx.strokeStyle = C.acc; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.globalAlpha = .9; const w = 700 * eo(pb);
    ctx.beginPath(); ctx.moveTo(-20 - w / 2, -110); ctx.lineTo(-20 - w / 2, -135); ctx.lineTo(-20 + w / 2, -135); ctx.lineTo(-20 + w / 2, -110); ctx.stroke(); ctx.restore();
    appear(u, e.both + .15, -20, -190, () => plate('Можно и так, и так', 0, 0, { bg: C.acc, border: false, color: C.bg, font: F.x, size: 32 }), { dy: 12 });
  }
};
ILL[5] = (u, e) => {   // шаг 5: весы — каждая сторона кладёт свои доказательства; общеизвестное не доказывается
  const ps = P(u, e.scales, .45); if (ps <= 0) return;
  const tilt = -.17 * eio(P(u, e.d1 + .25, .5)) + .17 * eio(P(u, e.d2 + .25, .5));
  const BX = -90, BY = -130, half = 190;
  fade(cl(ps * 2), () => at(0, 40 * (1 - eo(ps)), 1, () => {
    ctx.fillStyle = '#9fb8ac'; rr(BX - 10, BY, 20, 330, 6); ctx.fill(); rr(BX - 90, BY + 320, 180, 22, 8); ctx.fill();
    ctx.beginPath(); ctx.arc(BX, BY, 16, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(BX, BY); ctx.rotate(tilt); ctx.fillStyle = '#c9dcd2'; rr(-half - 10, -8, half * 2 + 20, 16, 8); ctx.fill(); ctx.restore();
    [-1, 1].forEach((side) => {
      const ex = BX + Math.cos(tilt) * half * side, ey = BY + Math.sin(tilt) * half * side, py = ey + 130;
      ctx.strokeStyle = '#7f998d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - 80, py); ctx.moveTo(ex, ey); ctx.lineTo(ex + 80, py); ctx.stroke();
      const k = side < 0 ? 'd1' : 'd2', pd = P(u, e[k], .35);
      if (pd > 0) { const dy = lerp(-330, 0, eb(pd)); fade(cl(pd * 3), () => at(ex, py - 48 + dy, 1, () => sheet(76, 92, '', { lines: 3 }))); }
      ctx.fillStyle = side < 0 ? C.acc : C.blue; ctx.beginPath(); ctx.ellipse(ex, py, 92, 30, 0, 0, Math.PI); ctx.fill();
      if (pd > 0) fade(P(u, e[k] + .2, .3), () => txt(side < 0 ? 'Истец' : 'Ответчик', ex - 120, py + 34, 240, 50, { font: F.b, size: 34, color: side < 0 ? C.acc : C.blue, lines: 1 }));
    });
  }));
  appear(u, e.sun, 290, -205, () => { const rot = u * .6; ctx.fillStyle = C.yellow; for (let k = 0; k < 10; k++) { ctx.save(); ctx.rotate(rot + k * Math.PI / 5); rr(-5, -78, 10, 22, 5); ctx.fill(); ctx.restore(); }
    ctx.beginPath(); ctx.arc(0, 0, 46, 0, 7); ctx.fill(); }, { pop: true });
  appear(u, e.sun + .25, 280, -108, () => txt('Общеизвестное', -135, -26, 270, 52, { font: F.b, size: 32, color: C.yellow, lines: 1 }));
  appear(u, e.nope, 288, -50, () => plate('не доказывается', 0, 0, { color: C.acc, border: '#1f5a3a', size: 25, maxW: 420 }), { pop: true, d: .35 });
};
ILL[6] = (u, e) => {   // шаг 6: зал — свидетель выходит; в прениях только исследованные доказательства
  const pr = P(u, e.room, .5); if (pr <= 0) return;
  const doorOpen = P(u, e.walk + .6, .35) * (1 - P(u, e.door - .15, .2));
  fade(eo(pr), () => {
    ctx.strokeStyle = '#2c4038'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(400, -60); ctx.lineTo(400, -270); ctx.lineTo(-400, -270); ctx.lineTo(-400, 270); ctx.lineTo(400, 270); ctx.lineTo(400, 60); ctx.stroke();
    ctx.save(); ctx.translate(400, -60); ctx.rotate(doorOpen * 1.2); ctx.strokeStyle = C.warn; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 120); ctx.stroke(); ctx.restore();
    rr(-90, -255, 300, 70, 12); ctx.fillStyle = '#16261f'; ctx.fill(); txt('Суд', -90, -255, 300, 70, { font: F.b, size: 32, color: C.ink, lines: 1 });
    rr(-340, 150, 210, 70, 12); ctx.fillStyle = '#14231d'; ctx.fill(); txt('Истец', -340, 150, 210, 70, { font: F.b, size: 30, color: C.acc, lines: 1 });
    rr(130, 150, 210, 70, 12); ctx.fillStyle = '#142130'; ctx.fill(); txt('Ответчик', 130, 150, 210, 70, { font: F.b, size: 30, color: C.blue, lines: 1 });
  });
  const pw = P(u, e.walk, e.door - e.walk - .1), wx = lerp(-20, 440, eio(pw)), out = P(u, e.door - .45, .4);
  if (pr > .5 && out < 1) fade(1 - out, () => { at(wx, 70 + Math.abs(Math.sin(pw * Math.PI * 5)) * -8, .62, () => person({ body: '#8a6d3b' }));
    fade(1 - cl((wx - 270) / 60), () => txt('Свидетель', Math.min(wx, 270) - 120, -64, 240, 46, { font: F.s, size: 30, color: C.warn, lines: 1 })); });
  appear(u, e.door, 270, 100, () => txt('ждёт вне зала', -130, -23, 260, 46, { font: F.s, size: 30, color: C.warn, lines: 1 }));
  const pb = P(u, e.bubble, .35); if (pb > 0) fade(cl(pb * 2), () => at(-150, -55, lerp(.9, 1, eo(pb)), () => {
    rr(-255, -110, 510, 195, 22); ctx.fillStyle = 'rgba(10,17,15,.96)'; ctx.fill(); ctx.strokeStyle = C.acc; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = 'rgba(10,17,15,.96)'; ctx.beginPath(); ctx.moveTo(-140, 83); ctx.lineTo(-110, 160); ctx.lineTo(-80, 83); ctx.fill(); ctx.beginPath(); ctx.moveTo(-140, 85); ctx.lineTo(-110, 160); ctx.lineTo(-80, 85); ctx.stroke();
    [[-122, 'исследовано', 'ok'], [122, 'не исследовано', 'bad']].forEach(([x, name, k]) => { const pk = P(u, e[k], .35); if (pk <= 0) return;
      fade(cl(pk * 2), () => { at(x, -38, 1, () => sheet(66, 84, '', { lines: 3 })); at(x + 36, -8, 1, () => (k === 'ok' ? tick : cross)(eo(P(u, e[k] + .15, .3)), 1));
        txt(name, x - 125, 16, 250, 50, { font: F.s, size: 30, color: k === 'ok' ? C.acc : C.bad, lines: 1 });
        if (k === 'bad') { const ps = P(u, e.bad + .35, .3); if (ps > 0) { ctx.strokeStyle = C.bad; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 110, 41); ctx.lineTo(x - 110 + 220 * eo(ps), 41); ctx.stroke(); } } }); });
  }));
};
ILL[7] = (u, e) => {   // шаг 7: решение не вступило в силу → месяц → апелляционная жалоба через суд
  const old = 1 - P(u, e.done - .3, .3);
  fade(old, () => { appear(u, e.doc, -240, -60, () => sheet(220, 270, 'РЕШЕНИЕ', { lines: 4 }), { dy: 20 });
  appear(u, e.tag, -240, 50, () => plate('не вступило в силу', 0, 0, { bg: C.warn, border: false, color: '#1a1000', font: F.x, size: 28, maxW: 300 }), { pop: true, rot: -.07, d: .35 }); });
  const done = P(u, e.done, .5);
  appear(u, e.month - .1, 255, -60, () => court(1.15, done > 0 ? '#bff5d3' : '#e6f0ea'), { pop: true });
  appear(u, e.month + .05, 255, 40, () => txt('Апелляция', -140, -26, 280, 52, { font: F.b, size: 32, color: C.acc, lines: 1 }));
  const pm = P(u, e.month, e.monthEnd - e.month);
  if (u >= e.month - .3) fade(P(u, e.month - .3, .3) * old, () => {
    rr(-390, 180, 780, 40, 20); ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.stroke();
    if (pm > 0) { rr(-390, 180, Math.max(40, 780 * pm), 40, 20); ctx.fillStyle = C.yellow; ctx.fill(); }
    txt('со дня решения в окончательной форме', -390, 122, 700, 52, { font: F.s, size: 30, color: C.muted, lines: 1, align: 'left', pad: .01 });
    txt(pm >= 1 ? '1 месяц' : `${Math.round(30 * pm)} дн.`, 150, 226, 240, 54, { font: F.m, size: 36, color: C.yellow, lines: 1, align: 'right', pad: .01 });
  });
  const path = [[-110, -70], [130, -70]];
  dashLine(path, eo(P(u, e.send, .5)));
  const pe = P(u, e.send + .1, .8); if (pe > 0 && pe < 1) { const [x, y] = alongPath(path, eio(pe)); fade(Math.sin(pe * Math.PI) * 2, () => at(x, y - 34, 1, () => {
    rr(-34, -22, 68, 44, 6); ctx.fillStyle = C.sheet; ctx.fill(); ctx.strokeStyle = '#8fa79b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-34, -22); ctx.lineTo(0, 4); ctx.lineTo(34, -22); ctx.stroke(); })); }
  appear(u, e.send + .2, 10, -125, () => txt('жалоба', -100, -24, 200, 48, { font: F.s, size: 32, color: C.ink, lines: 1 }));
  if (done > 0) at(330, -150, eb(done), () => { ctx.fillStyle = C.acc; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill(); tick(1, 1, C.bg); });
};

// ступенчатая камера внутри карточки: крупный план → общий (быстрый наезд 0,3 с), чтобы план не стоял дольше 4 с
function camAt(s, u) { let c = s.cam[0]; for (let j = 1; j < s.cam.length; j++) { const k = s.cam[j], p = eio(P(u, k[0], .3)); if (p > 0) c = [0, lerp(c[1], k[1], p), lerp(c[2], k[2], p), lerp(c[3], k[3], p)]; } return c; }

/* ---------- кадр сцены: карточка, иллюстрация, крупное слово, плашка, субтитр ---------- */
function card(s, u) {
  const x = CX - CW / 2, y = CY - CH / 2, g = ctx.createLinearGradient(0, y, 0, y + CH);
  g.addColorStop(0, 'rgba(14,24,20,.96)'); g.addColorStop(1, 'rgba(8,14,12,.96)');
  rr(x, y, CW, CH, 28); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.strokeStyle = C.acc; ctx.globalAlpha = .75; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 2, y + 40); ctx.lineTo(x - 2, y - 2); ctx.lineTo(x + 40, y - 2); ctx.moveTo(x + CW + 2, y + CH - 40); ctx.lineTo(x + CW + 2, y + CH + 2); ctx.lineTo(x + CW - 40, y + CH + 2); ctx.stroke(); ctx.restore();
  ctx.save(); rr(x, y, CW, CH, 28); ctx.clip(); ctx.translate(CX, CY); const z = 1 + .03 * eo(cl(u / LEN)); ctx.scale(z, z);
  const [, fx, fy, fz] = camAt(s, u); ctx.translate(fx, fy); ctx.scale(fz, fz); ctx.translate(-fx, -fy);
  ILL[SCENES.indexOf(s)](u, s.ev); ctx.restore();
  fade(P(u, .15, .4), () => { ctx.font = F.m(24); const w = ctx.measureText(s.chip).width + 34; rr(x + 24, y + 22, w, 44, 8); ctx.fillStyle = 'rgba(5,8,7,.9)'; ctx.fill();
    ctx.strokeStyle = '#1f4a33'; ctx.lineWidth = 2; ctx.stroke(); txt(s.chip, x + 24, y + 22, w, 44, { font: F.m, size: 24, color: C.acc, lines: 1, pad: .04 }); });
}
function words(s, u) {
  const pb = P(u, s.step === 0 ? -.12 : T.big, .4);   // в первой сцене слово есть с первого кадра (хук)
  if (pb > 0) fade(cl(pb * 2.5), () => at(LY.big[0], LY.big[1], lerp(1.25, 1, eo(pb)), () => { ctx.shadowColor = 'rgba(109,255,160,.5)'; ctx.shadowBlur = 34;
    txt(s.big, -LY.big[2] / 2, -76, LY.big[2], 152, { font: F.k, size: 150, min: 80, lines: 1, color: C.ink, pad: .02 }); }));
  const pp = P(u, T.plate, .35);
  if (pp > 0) { const b = boxFor(ctx, s.plate, { font: F.x, size: 52, maxW: LY.plate[2], pad: .1 }), w = b.w, h = 80, x = LY.plate[0] - w / 2, y = LY.plate[1];
    ctx.save(); rr(x, y, Math.max(1, w * eo(pp)), h, 10); ctx.clip(); rr(x, y, w, h, 10); ctx.fillStyle = C.yellow; ctx.fill();
    txt(s.plate, x, y, w, h, { font: F.x, size: 52, min: 36, lines: 1, color: '#151000', pad: .05 }); ctx.restore(); }
  const f = fitBox(ctx, s.sub, { w: LY.sub[2], h: LY.sub[3], font: F.s, size: 48, min: 34, pad: .03, lines: 4, lineH: 1.2 });
  ctx.save(); ctx.font = F.s(f.size); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const y0 = LY.sub[1] + LY.sub[3] / 2 - (f.lines.length - 1) * f.lineH / 2; let wi = 0;
  f.lines.forEach((line, li) => { let x = LY.sub[0] - ctx.measureText(line).width / 2;
    for (const w of line.split(' ')) { const vw = VO && VO.words[SCENES.indexOf(s)], p = P(u, vw ? vw[wi] : T.sub + wi * T.word, .2); /* слово — когда его говорит голос */ if (p > 0) { ctx.globalAlpha = eo(p); ctx.fillStyle = /\d/.test(w) ? C.yellow : C.ink; ctx.fillText(w, x, y0 + li * f.lineH + (1 - eo(p)) * 12); }
      x += ctx.measureText(w + ' ').width; wi++; } });
  ctx.restore();
}

/* ---------- верх: дорожка из 7 шагов (собирается во вступлении) и подпись шага ---------- */
function hud(t, i, u) {
  const [y, x0, x1] = LY.hud, step = (x1 - x0) / 6, e0 = SCENES[0].ev, cur = SCENES[i].step;
  const allDone = i === 7 && u >= SCENES[7].ev.done, rev = P(t, e0.path, 6 * .18 + .3);
  if (rev > 0) {
    ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = C.line; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x1, eo(rev)), y); ctx.stroke();
    const prev = i > 0 ? SCENES[i - 1].step : 0, k = i > 0 ? eio(P(u, 0, .6)) : 1;
    const fill = allDone ? 1 : cur >= 1 ? lerp(Math.max(prev - 1, 0), cur - 1, k) / 6 : 0;
    if (fill > 0) { ctx.strokeStyle = C.acc; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x1, fill), y); ctx.stroke(); }
    for (let n = 1; n <= 7; n++) { const pn = P(t, e0.path + (n - 1) * .18, .3); if (pn <= 0) continue;
      const x = x0 + (n - 1) * step, done = n < cur || allDone, active = (n === cur || (i === 0 && n === 1 && t >= e0.start)) && !allDone;
      at(x, y, eb(pn) * (active ? 1.12 + .05 * Math.sin(u * 5) : 1), () => {
        if (active) { ctx.fillStyle = 'rgba(109,255,160,.18)'; ctx.beginPath(); ctx.arc(0, 0, 38, 0, 7); ctx.fill(); }
        ctx.beginPath(); ctx.arc(0, 0, 25, 0, 7); ctx.fillStyle = done ? C.acc : active ? C.accSoft : C.bg; ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = done || active ? C.acc : '#2c4038'; ctx.stroke();
        txt(String(n), -25, -25, 50, 50, { font: F.m, size: 24, color: done ? C.bg : active ? C.acc : C.muted, lines: 1, pad: .02 }); });
    }
  }
}
function hudLabel(s, a, dx = 0) { fade(a, () => txt(s.hud, LY.lab[0] + dx, LY.lab[1], LY.lab[2], 54, { font: F.m, size: 32, color: C.acc, lines: 1, pad: .01 })); }

function bg(pan) {
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, FW, FH);
  let g = ctx.createRadialGradient(FW - 240, -150, 0, FW - 240, -150, 1150); g.addColorStop(0, 'rgba(14,42,29,1)'); g.addColorStop(1, 'rgba(14,42,29,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, FW, FH);
  g = ctx.createRadialGradient(-130, FH + 150, 0, -130, FH + 150, 950); g.addColorStop(0, 'rgba(42,12,8,.9)'); g.addColorStop(1, 'rgba(42,12,8,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, FW, FH);
  ctx.strokeStyle = 'rgba(109,255,160,.05)'; ctx.lineWidth = 2; const off = ((pan * .35) % 90 + 90) % 90;
  ctx.beginPath(); for (let x = -off; x < FW; x += 90) { ctx.moveTo(x, 0); ctx.lineTo(x, FH); } for (let y = 30; y < FH; y += 90) { ctx.moveTo(0, y); ctx.lineTo(FW, y); } ctx.stroke();
}

window.renderFrame = (t) => {
  globalThis.__T = t; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const i = Math.min(SCENES.length - 1, Math.floor(t / LEN)), u = t - i * LEN, W = LY.pan;
  let list;   // во время склейки рисуются обе сцены: старая уезжает влево, новая приезжает справа (движение «вперёд по пути»)
  if (u > LEN - T.swap && i < SCENES.length - 1) { const p = eio((u - (LEN - T.swap)) / (2 * T.swap)); list = [[i, u, -W * p, 1 - p], [i + 1, u - LEN, W * (1 - p), p]]; }
  else if (u < T.swap && i > 0) { const p = eio((u + T.swap) / (2 * T.swap)); list = [[i - 1, u + LEN, -W * p, 1 - p], [i, u, W * (1 - p), p]]; }
  else list = [[i, u, 0, 1]];
  const pan = list.length > 1 ? (list[0][0] + (-list[0][2] / W)) * W : i * W;
  bg(pan);
  for (const [k, uk, dx, a] of list) fade(a, () => { ctx.save(); ctx.translate(dx, 0); at(LY.card[0], LY.card[1], LY.card[2], () => { ctx.translate(-CX, -CY); card(SCENES[k], uk); }); words(SCENES[k], uk); ctx.restore(); hudLabel(SCENES[k], a * a, dx * .5); });
  hud(t, i, u);
};
window.READY = Promise.all(['900 40px IX', '800 40px IX', '700 40px IX', '600 40px IX', '600 40px JBM'].map((f) => document.fonts.load(f, 'АБВабв123')))
  .then(() => window.renderFrame(0));
