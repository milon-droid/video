// v3: монтаж из коротких кусков. База (съёмка/кадр аниме/архив/карта) с наездом и переходом → слово → передний план → окна → субтитры.
// CFG3 = { kadr(план, доля 0..1) → url, maska(план, доля) → url|null }
const WW = (i, k, n = 0) => { const h = TL.W[i].filter(([s]) => k.length < 4 ? s.replace(/[.,:!?]/g, '') == k : s.startsWith(k)); if (!h[n]) throw Error('нет слова ' + i + ' ' + k); return h[n][1] };
Object.assign(NAME, { 'титанов': 'титанов', 'франции': 'Франции', 'ричарда': 'Ричарда', 'англии': 'Англии', 'леви': 'Леви', 'эрен': 'Эрен', 'мария?': 'Мария?', 'мария,': 'Мария,' });
const PIC = {}, need = u => { if (!PIC[u]) { PIC[u] = new Image(); PIC[u].src = u } return PIC[u] };
for (const q of TL.cuts) if (q.src.startsWith('img:')) need('../' + q.src.slice(4)); need('../assets/anime/garnizon.jpg');
// один слой: картинка на весь экран с наездом z вокруг точки (px, py)
const CV = document.createElement('canvas'); CV.width = W; CV.height = HH; const cv = CV.getContext('2d');
const place = (g, im, z, px, py, bw) => { const s = Math.max(W / im.width, HH / im.height) * z, w = im.width * s, h = im.height * s, x = Math.min(0, Math.max(W - w, W / 2 - px * w)), y = Math.min(0, Math.max(HH - h, HH / 2 - py * h)); g.imageSmoothingQuality = 'high'; if (bw) g.filter = 'grayscale(1) contrast(1.1) brightness(.8)'; g.drawImage(im, x, y, w, h); g.filter = 'none' };
const mixn = (a, b, p) => a + (b - a) * p;
const cam3 = (q, t) => { const p = cl((t - q.a) / (q.b - q.a)), e = p * .72 + io(p) * .28, z = q.z || [1, 1], P = q.p || [[.5, .5], [.5, .5]], an = q.src.startsWith('img:'), sh = an ? .0022 : 0; return [mixn(z[0], z[1], e) + (an ? .012 : 0), mixn(P[0][0], P[1][0], e) + sh * Math.sin(t * 7.3), mixn(P[0][1], P[1][1], e) + sh * Math.cos(t * 5.9)] };
const karta3 = t => { const q = TL.cuts.find(q => q.src == 'karta' && t >= q.a && t < q.b), sec = q.i == 'm3'; S.m1 = [q.a, q.b]; const d = q.b - q.a; Object.assign(X, sec ? { leti: q.a, fr: q.a + d * .06, nor: q.a + d * .38, sen: 1e4, ska: 1e4 } : { leti: q.a + d * .2, fr: q.a + d * .3, nor: 1e4, sen: 1e4, ska: 1e4 }); if (sec) { X.sen = q.b + .9; X.ska = q.b + 2 } karta(t) };
const sloi = async (q, t) => { cv.setTransform(1, 0, 0, 1, 0, 0); cv.globalAlpha = 1;                  // база куска → CV
  if (q.src == 'karta') { G(() => karta3(t)); cv.drawImage(c.canvas, 0, 0); return null } if (q.src == 'dva') { dvaF(t, q); return null }
  const [z, px, py] = cam3(q, t); if (q.card) { const im = need('../' + q.src.slice(4)); cv.filter = 'blur(26px) brightness(.55) saturate(1.2)'; const k = HH / im.height * 1.15; cv.drawImage(im, W / 2 - im.width * k / 2, -140, im.width * k, im.height * k); cv.filter = 'none'; const s = 760 * z / im.height, w = im.width * s, h = im.height * s; cv.save(); cv.shadowColor = 'rgba(0,0,0,.6)'; cv.shadowBlur = 60; cv.fillStyle = '#fff'; cv.fillRect(-20, 860 - 392, W + 40, 784); cv.shadowBlur = 0; cv.beginPath(); cv.rect(0, 860 - 384, W, 768); cv.clip(); const x = -(w - W) * mixn(.32, .68, cl((t - q.a) / (q.b - q.a))); cv.drawImage(im, x, 860 - h / 2, w, h); cv.restore(); return null }
  if (q.src.startsWith('img:')) { place(cv, need('../' + q.src.slice(4)), z, px, py, q.bw); return null }
  const k = q.src.slice(3), p = cl((t - q.a) / (q.b - q.a)), f = mixn(q.f[0], q.f[1], p), im = await grab(CFG3.kadr(k, f)); if (im) place(cv, im, z, px, py); else { cv.fillStyle = '#334'; cv.fillRect(0, 0, W, HH); cv.fillStyle = '#fff'; cv.font = '80px Onest'; cv.fillText(k, 100, 900) }
  const mu = CFG3.maska(k, f), m = mu && SW[q.n] ? await grab(mu) : null; return m ? g => place(g, m, z, px, py) : null };
// последний кадр: замок слева, стена из аниме справа, доли сходятся
const dvaF = (t, q) => { const p = out((t - q.a) / .35), im = PIC.zam3, st = need('../assets/anime/garnizon.jpg'); cv.fillStyle = '#0b1220'; cv.fillRect(0, 0, W, HH); const g = 7, zz = 1 + .05 * (t - q.a);
  [[im, 0, 0, .5, .52, 1.55], [st, 1, 1, .46, .5, 1]].forEach(([im, s, r, px, py, z]) => { cv.save(); cv.beginPath(); const y0 = s ? 960 + g : 0, h = 960 - g, dx = (s ? 1 : -1) * W * (1 - p); cv.rect(0, y0, W, h); cv.clip(); if (im) { const k = Math.max(W / im.width, h / im.height) * zz, w = im.width * k, hh = im.height * k; cv.drawImage(im, W / 2 - px * w + dx, y0 + h / 2 - py * hh, w, hh) } cv.restore() }) };
// переходы: первые мгновения куска
const TR = { whip: .20, 'whip-': .20, zoom: .22, flash: .20, cut: 0 };
const pokaz = (q, t) => { const L = TR[q.tr] || 0, u = L ? cl((t - q.a) / L) : 1; if (u >= 1) return c.drawImage(CV, 0, 0); const r = (1 - u) ** 2.2;
  if (q.tr.startsWith('whip')) { const s = q.tr == 'whip' ? 1 : -1, n = 12, L_ = 360 * r; for (let i = 0; i < n; i++) { c.globalAlpha = 1 / (i + 1); const x = s * (420 * r + L_ * (i / n - .5)); c.drawImage(CV, x, 0); if (x > 0) c.drawImage(CV, 0, 0, 2, HH, 0, 0, x + 1, HH); if (x < 0) c.drawImage(CV, W - 2, 0, 2, HH, W + x - 1, 0, -x + 1, HH) } c.globalAlpha = 1 }
  else if (q.tr == 'zoom') { const n = 10; for (let i = 0; i < n; i++) { c.globalAlpha = 1 / (i + 1); const s = 1 + .42 * r * (.55 + .45 * i / n); c.drawImage(CV, W / 2 * (1 - s), HH / 2 * (1 - s), W * s, HH * s) } c.globalAlpha = 1 }
  else { const s = 1 + .10 * r; c.drawImage(CV, W / 2 * (1 - s), HH / 2 * (1 - s), W * s, HH * s); c.fillStyle = `rgba(255,246,230,${.92 * (1 - u) ** 1.6})`; c.fillRect(0, 0, W, HH) } };
const uh = (t, a, k = 1) => { if (t < a) return; const p = (t - a) / .45; if (p < 1) c.translate(k * 18 * (1 - p) * Math.sin(t * 95), k * 15 * (1 - p) * Math.cos(t * 80)) };        // удар: кадр дрожит
const E3 = i => TL.vo[i][1], A3 = i => TL.vo[i][0], CU = (i, n) => TL.cuts.filter(q => q.i == i)[n];
TL.cuts.forEach((q, n) => q.n = n);
// ---------- слова в сцене: [номер куска в реплике …]. shade затемняет верх
const sl = (t, i, n, m, s, y, sz, o = {}) => { const a = CU(i, n).a + (o.d ?? .08), b = CU(i, m).b; if (t > a - .1 && t < b) { shade(0, y + 260, o.sh ?? .4); slovo(t, a, b + .02, s, 540, y, sz, o) } else ev('slovo', a) };
const SLOVA = { h1(t) { sl(t, 'h1', 0, 0, 'АТАКА', 1010, 330, { d: .02, sh: .12, col: '#ffd6c4', dy: 70 }); sl(t, 'h1', 0, 0, 'ТИТАНОВ', 1240, 250, { d: .28, sh: 0, col: '#ff8d70', dy: 70 }); sl(t, 'h1', 1, 2, '100 ЛЕТ', 520, 300); sl(t, 'h1', 3, 3, '50 МЕТРОВ', 1240, 230); sl(t, 'h1', 4, 5, 'ПРОБИЛИ', 430, 250, { d: 0, col: '#ff6a4d', dy: 0 }) },
  h2(t) { sl(t, 'h2', 1, 3, 'ВЕРИШЬ?', 420, 270, { dy: 80 }) },
  m1(t) { sl(t, 'm1', 3, 3, 'НЕ ТИТАН', 430, 240, { col: KRA }); sl(t, 'm1', 5, 5, 'АРМИЯ', 420, 330) },
  m2(t) { sl(t, 'm2', 2, 3, '3 СТЕНЫ', 420, 280, { col: GR }) },
  m3(t) { sl(t, 'm3', 0, 0, 'ШАТО', 440, 320, { d: .05, col: '#e9dfc9' }); sl(t, 'm3', 0, 0, 'ГАЙАР', 725, 320, { d: .22, col: '#d9ccb0', sh: 0 }); sl(t, 'm3', 2, 2, 'СТРОИМ', 420, 270) },
  g1(t) { sl(t, 'g1', 0, 0, 'СКАЛА', 430, 340); sl(t, 'g1', 1, 1, '2 ГОДА', 640, 320, { col: GR }) },
  b1(t) { sl(t, 'b1', 0, 0, 'РОВ', 430, 420); sl(t, 'b1', 1, 1, 'ВЫСОТА', 430, 270, { col: '#cfe2ff' }); sl(t, 'b1', 2, 2, 'ЯМА', 330, 300, { col: GR }) },
  b2(t) { sl(t, 'b2', 1, 2, 'ТИТАНЫ', 430, 280, { col: KRA }); sl(t, 'b2', 5, 5, 'БУТЕРБРОД', 380, 210, { col: GR }) },
  b3(t) { sl(t, 'b3', 1, 1, 'МОТОРА НЕТ', 360, 200, { col: '#ffe9c2' }) },
  d2(t) { const a = WW('d2', 'волной') - .05, b = CU('d2', 1).b; shade(0, 420, .3); [...'ВОЛНА'].forEach((s, i) => { const q = a + i * .07; if (t > q && t < b) A(cl((t - q) / .14), () => { ten(26, 8, 'rgba(60,40,10,.5)'); T(s, 180 + i * 180, 800 + 46 * Math.sin(t * 3.2 - i * .95) + 90 * (1 - out((t - q) / .35)), 260, 'rgba(255,252,242,.97)', { a: 'center' }) }) }) },
  k2(t) { sl(t, 'k2', 2, 2, 'ИЗ МАСЛА?', 420, 230, { col: '#ffe06a' }); sl(t, 'k2', 3, 3, '1199', 1330, 380, { col: KRA }) },
  w1(t) { sl(t, 'w1', 1, 1, '1203', 520, 380, { d: .15 }) },
  w2(t) { sl(t, 'w2', 0, 0, 'ГОЛОД', 420, 320, { col: GR }); sl(t, 'w2', 4, 4, 'ЗИМА', 440, 360, { col: '#dff0ff' }) },
  w3(t) { sl(t, 'w3', 1, 1, '1 ПИНОК', 440, 280, { col: KRA }); sl(t, 'w3', 3, 3, 'ЛОПАТА', 400, 290, { col: GR }); sl(t, 'w3', 5, 5, 'РУХНУЛА', 360, 240, { col: '#ffc9b8' }) },
  w4(t) { sl(t, 'w4', 1, 1, 'ТРОСЫ', 440, 320, { col: '#cfe2ff' }) },
  w5(t) { sl(t, 'w5', 1, 1, 'ПАЛА', 440, 400, { col: KRA }) },
  q1(t) { sl(t, 'q1', 0, 1, '3 СТЕНЫ', 420, 290, { col: GR }); if (t > CU('q1', 5).a) { ten(40, 10, 'rgba(0,0,0,.6)'); const u = back((t - CU('q1', 5).a - .1) / .3); if (u > 0) { T('ЗДЕСЬ', 540, 240, 150 * u, '#fff', { a: 'center' }); T('ЗА МАРИЕЙ', 540, 1200, 150 * u, GR, { a: 'center' }); at(540, 960, 1 + .06 * Math.sin(t * 7), () => { circ(0, 0, 118 * u, '#fff'); T('?', 0, 62, 180 * u, '#1b2436', { a: 'center' }) }) } } } };
const SW = {}; TL.cuts.forEach((q, n) => { if (q.src.startsWith('3d:') && ['m3', 'w1', 'w3', 'w5', 'q1', 'm2'].includes(q.i)) SW[n] = 1 });       // где слово уходит за предмет
// ---------- окна
const vk = (t, i, n, m, y, icon, s0, s1, s2, o = {}) => vkl(t, CU(i, n).a + (o.d ?? .18), CU(i, m).b - .02, y, icon, s0, s1, s2 || '', o);
const OKNA = { h2(t) { vk(t, 'h2', 1, 1, 1080, 'vopros', 'Это реальное фото', '1856 год', '', {}) },
  m1(t) { vk(t, 'm1', 0, 1, 1080, 'korona', 'Рисунок 13 века', 'Король Ричард', 'по прозвищу Львиное Сердце', {}); vk(t, 'm1', 5, 5, 1080, 'strela', 'Враг', 'Король Франции', '', { col: C_S }) },
  m2(t) { vk(t, 'm2', 1, 1, 1080, 'kirka', 'Стройка', '1196–1198', '', {}); const a = X.mar - .1, b = CU('m2', 4).b; if (t > a - .4) schit3(t, CU('m2', 4).a + .05, b) },
  m3(t) { vk(t, 'm3', 0, 0, 1130, 'korona', 'Крепость Ричарда', 'Три стены', '', {}); vk(t, 'm3', 1, 1, 1080, 'okoshko', 'Север Франции', 'Нормандия', '', { col: C_S }) },
  g1(t) { dengi(t, WW('g1', 'больше') - .1, E3('g1') + .3) },
  b1(t) { vk(t, 'b1', 3, 4, 200, 'kirka', 'Никакой техники', 'Только кирки', '', { r: 1 }) },
  b2(t) { vk(t, 'b2', 3, 3, 1080, 'kamen', 'Внутри стены', 'Битый камень', '', {}); vk(t, 'b2', 4, 4, 1080, 'vedro', 'Клей того времени', 'Известь', '', {}) },
  b3(t) { vk(t, 'b3', 2, 2, 200, 'dvoe', 'Вместо мотора', 'Два человека', '', {}); vk(t, 'b3', 3, 3, 1080, 'svitok', 'Рисунок 13 века', 'То же колесо', '', { col: C_S }) },
  d1(t) { schity(t, CU('d1', 1).a + .1, CU('d1', 2).b, 1000, 1, CU('d1', 1).a + .4); schity(t, CU('d1', 3).a + .05, CU('d1', 4).b, 1000, 2, CU('d1', 3).a + .35) },
  d2(t) { vk(t, 'd2', 1, 1, 170, 'kamen', 'Камень', 'Соскользнёт', '', {}) },
  k1(t) { vk(t, 'k1', 0, 0, 170, 'korona', 'Реконструкция', 'Покои короля', '', {}); vk(t, 'k1', 1, 1, 1080, 'ogon', 'Чтобы не мёрз', 'Камин', '', {}); vk(t, 'k1', 2, 2, 1080, 'krovat', 'Занавес от сквозняка', 'Кровать', '', { r: 1 }) },
  k2(t) { vk(t, 'k2', 0, 0, 1080, 'korona', 'Печать Ричарда', 'Хвастун', '', {}); vk(t, 'k2', 2, 2, 1080, 'maslo', '«Удержу её»', 'Даже из масла', '', {}); },
  w1(t) { vk(t, 'w1', 2, 2, 1080, 'strela', 'Осада', 'Полгода', '', { col: C_K }) },
  w2(t) { vk(t, 'w2', 3, 3, 1080, 'hleb', 'Между стеной и врагом', 'Еды нет', '', { col: C_S }); bolshe(t, CU('w2', 5).a + .1, CU('w2', 5).b) },
  w3(t) { vk(t, 'w3', 3, 3, 1080, 'lopata', 'Вместо титана', 'Лопата', '', {}); vk(t, 'w3', 4, 4, 170, 'kirka', 'Под башней', 'Тоннель', '', { r: 1 }); schity(t, CU('w3', 5).a + .1, CU('w3', 5).b, 1080, 1, CU('w3', 5).a + .35) },
  w4(t) { vk(t, 'w4', 3, 3, 1080, 'dvoe', 'Вместо тросов', 'Плечи друга', '', {}); schity(t, CU('w4', 4).a + .1, CU('w4', 4).b, 190, 2, CU('w4', 4).a + .4) },
  w5(t) { schity(t, CU('w5', 1).a + .1, CU('w5', 1).b, 1080, 3, CU('w5', 1).a + .3) } };
const schit3 = (t, a, b) => pop(t, a, b, 540, 1230, u => { okno(60, 1080, 960, 300, { col: C_S }); ['Мария', 'Роза', 'Сина'].forEach((s, j) => { const x = 220 + j * 320, q = [X.mar, X.roz, X.sin][j] - .08; if (t > q) { const p = t - q; ic('shit' + (j + 1), x, 1115, 210, 0, p + .1); kr(s, x, 1330, 62, { a: 'center' }) } }) });
const dengi = (t, a, b) => pop(t, a, b, 540, 1230, u => { okno(60, 1060, 960, 340, {}); ic('moneta', 900, 1070, 200, .1, u); mal('Сколько потратил Ричард', 112, 1130, { max: 640 }); [['Эта крепость', 12, GR], ['Все замки Англии', 7, 'rgba(255,255,255,.75)']].forEach(([s, v, col], i) => { const y = 1190 + i * 100, p = out((u - .25 - i * .2) / .5); T(s, 112, y + 6, 38, '#fff', { w: 700, ls: 0 }); put(112, y + 18, 780 * v / 12 * p + 1, 34, 17); c.fillStyle = col; c.fill() }) });
const bolshe = (t, a, b) => pop(t, a, b, 540, 380, u => { okno(60, 190, 960, 380, { col: C_K }); mal('Не дожили до весны', 540, 270, { a: 'center' }); for (let i = 0; i < 10; i++) { const x = 140 + i * 89, off = i < 6 && u > .35 + i * .09, al = off ? .28 : 1; A(al, () => { circ(x, 350, 26, off ? '#9fb0c8' : GR); put(x - 24, 384, 48, 92, 22); c.fillStyle = off ? '#9fb0c8' : GR; c.fill() }) } kr('Больше половины', 540, 545, 62, { a: 'center' }) });
const sneg = t => { S.w2 = [t - 1, t + 1]; osadki(t); S.w2 = TL.shot.w2 };
const UDAR = () => [CU('h1', 4).a, CU('w3', 2).a, CU('d1', 1).a, CU('d1', 3).a, CU('w3', 5).a, CU('w5', 1).a, CU('w3', 1).a];
window.renderFrame = async t => {
  if (!window.OK_) { await Promise.all([...Object.values(IM), ...Object.values(I), ...Object.values(PIC)].map(i => i.decode())); PIC.zam3 = await grab(CFG3.kadr('m2', .8)); delete LC[Object.keys(LC)[0]]; await document.fonts.ready; window.OK_ = 1 } NOW = t; SNt = -1;
  const q = TL.cuts.find(q => t >= q.a && t < q.b) || TL.cuts[TL.cuts.length - 1]; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.shadowBlur = 0; const m = await sloi(q, t);
  G(() => { for (const a of UDAR()) uh(t, a, 1.3); c.save(); c.translate(W / 2, HH / 2); c.scale(1.025, 1.025); c.translate(-W / 2, -HH / 2); pokaz(q, t); c.restore();
    if (SLOVA[q.i]) G(() => SLOVA[q.i](t)); if (m && t - q.a > (TR[q.tr] || 0)) { fgc.globalCompositeOperation = 'copy'; fgc.fillStyle = 'rgba(0,0,0,0)'; fgc.clearRect(0, 0, W, HH); fgc.globalCompositeOperation = 'source-over'; m(fgc); fgc.globalCompositeOperation = 'source-in'; fgc.drawImage(CV, 0, 0); c.save(); c.translate(W / 2, HH / 2); c.scale(1.025, 1.025); c.translate(-W / 2, -HH / 2); c.drawImage(FG, 0, 0); c.restore() } });
  if (q.src == '3d:w2') sneg(t); if (OKNA[q.i]) G(() => OKNA[q.i](t)); if (q.src != 'dva') titry(t) };
window.sobyt = async () => { const L = []; for (const q of TL.cuts) { NOW = q.a + .02; for (const F of [SLOVA, OKNA]) if (F[q.i]) for (const u of [.02, .5]) G(() => F[q.i](q.a + (q.b - q.a) * u)) } return Object.values(EVT) };
