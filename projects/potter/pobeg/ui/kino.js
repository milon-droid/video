// «Побег Дурслей»: монтаж из коротких кусков поверх общих помощников baza.js. Кадр → слово → окна → субтитры.
const WW = (i, k, n = 0) => { const h = TL.W[i].filter(([s]) => k.length < 4 ? s.replace(/[.,:!?]/g, '') == k : s.startsWith(k)); if (!h[n]) throw Error('нет слова ' + i + ' ' + k); return h[n][1] };
Object.assign(NAME, Object.fromEntries('Гарри Поттера Вернону Вернон Дурсли Дурслям Дартмура Кэджвит Франция Тевеннек Ирландии Англичане Седюизан «Седюизан» Хогвартс'.split(' ').flatMap(w => ['', '.', ',', '?', '!'].map(z => [w.toLowerCase() + z, w + z]))));
const PIC = {}, need = u => { if (!PIC[u]) { PIC[u] = new Image(); PIC[u].src = u } return PIC[u] };
for (const q of TL.cuts) if (q.src.startsWith('img:')) need('../' + q.src.slice(4)); for (const q of TL.cuts) if (q.src.startsWith('para:')) q.src.slice(5).split('|').forEach(n => need('../assets/kadry/' + n + '.jpg')); for (const q of TL.cuts) if (q.src.startsWith('shir:')) need('../' + q.src.slice(5)); for (const k of ['brit.jpg', 'manche.jpg']) need('../assets/karta/' + k);
const LC = {}; const grab = async u => { if (!u) return null; if (LC[u]) return LC[u]; for (const k in LC) delete LC[k]; const im = new Image(); im.src = u; try { await im.decode() } catch { return null } LC[u] = im; return im };
const CV = document.createElement('canvas'); CV.width = W; CV.height = HH; const cv = CV.getContext('2d');
const place = (g, im, z, px, py, bw) => { const s = Math.max(W / im.width, HH / im.height) * z, w = im.width * s, h = im.height * s, x = Math.min(0, Math.max(W - w, W / 2 - px * w)), y = Math.min(0, Math.max(HH - h, HH / 2 - py * h)); g.imageSmoothingQuality = 'high'; if (bw) g.filter = 'grayscale(1) contrast(1.1) brightness(.8)'; g.drawImage(im, x, y, w, h); g.filter = 'none' };
const mixn = (a, b, p) => a + (b - a) * p;
const cam3 = (q, t) => { const p = cl((t - q.a) / (q.b - q.a)), e = p * .72 + io(p) * .28, z = q.z || [1, 1], P = q.p || [[.5, .5], [.5, .5]], an = q.src.startsWith('img:'), sh = an ? .0022 : 0; return [mixn(z[0], z[1], e) + (an ? .012 : 0), mixn(P[0][0], P[1][0], e) + sh * Math.sin(t * 7.3), mixn(P[0][1], P[1][1], e) + sh * Math.cos(t * 5.9)] };

// ---------- карта: рельеф, точки, подписи
const MP = '../assets/karta/', tochka = (x, y, s, col, p, o = {}) => { if (p <= 0) return; G(() => { ten(20, 5, 'rgba(0,0,0,.6)'); circ(x, y, 24 * back(p), '#fff'); circ(x, y, 15 * back(p), col) }); A(cl(p * 2), () => { ten(26, 6, 'rgba(6,14,28,.85)'); T(s, x + (o.dx ?? 0), y + (o.dy ?? -52), o.sz || 96, '#fff', { a: o.a || 'center' }) }) };
const kart0 = (t, q, c0, z0, c1, z1, d, f) => { const p = io(cl((t - q.a) / ((q.b - q.a) * d))), z = Math.exp(Math.log(z0) + (Math.log(z1) - Math.log(z0)) * p) * (1 + .04 * cl((t - q.a) / (q.b - q.a))), mx = mixn(c0[0], c1[0], p), my = mixn(c0[1], c1[1], p), P = ([x, y]) => [540 + (x - mx) * z, 860 + (y - my) * z], B = KR.b1, K = KR.b2, im = (i, B) => { const [x, y] = P(B); c.drawImage(i, x, y, (B[2] - B[0]) * z, (B[3] - B[1]) * z) };
  c.fillStyle = '#1b3f5c'; c.fillRect(0, 0, W, HH); c.imageSmoothingQuality = 'high'; im(PIC[MP + 'brit.jpg'], B); const al = cl((z - 24000) / 16000); if (al > 0) A(al, () => im(PIC[MP + 'manche.jpg'], K)); f(P, p, z, im); const g = c.createRadialGradient(540, 860, 500, 540, 900, 1300); g.addColorStop(0, 'rgba(6,14,28,0)'); g.addColorStop(1, 'rgba(6,14,28,.6)'); c.fillStyle = g; c.fillRect(0, 0, W, HH) };
const puls = (x, y, t, col = '#ffd98a') => { const r = t * 1.4 % 1; A(1 - r, () => circ(x, y, 24 + 130 * r, null, col, 9)) };
const put_ = (a, b, u, h, n = 30, col = '#fff') => { for (let i = 1; i < n; i++) if (i / n < u) { const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k - h * Math.sin(k * Math.PI); G(() => { ten(10, 3); circ(x, y, 9, col) }) } };
const KARTA = {
  karta1(t, q) { const D_ = KR.t.dar, K = KR.t.kad, V_ = KR.t.tev, m = [(D_[0] + V_[0]) / 2 - .0004, (D_[1] + V_[1]) / 2]; kart0(t, q, [m[0], m[1] - .004], 26000, [m[0], m[1] + .0006], 76000, .55, P => { const w = [['Гостиница', D_, .5, 0], ['Деревня', K, .85, 0], ['Маяк', V_, 1.2, 0]]; w.forEach(([n, p, d]) => { const [x, y] = P(p); if (t - q.a > d) puls(x, y, t + d); tochka(x, y, n, '#cf432c', (t - q.a - d) / .3, { sz: 96, dy: 118 }) }) }) },
  karta2(t, q) { const K = KR.t.kad, V_ = KR.t.tev; kart0(t, q, K, 100000, [V_[0] + .0002, V_[1]], 170000, .62, P => { const a = P(K), b = P(V_); tochka(...a, 'Кэджвит', '#f0a020', 1, { sz: 80, dy: -46 }); put_(a, b, io(cl((t - q.a - .3) / 1.4)), 0, 34); if (t > q.a + 1.5) puls(...b, t); tochka(...b, 'Тевеннек', '#cf432c', (t - q.a - 1.4) / .3, { sz: 140, dy: 160 }) }) },
  karta3(t, q) { const B = KR.t.bre, L = KR.t.irl, V_ = KR.t.tev; kart0(t, q, [(B[0] + L[0]) / 2 + .002, (B[1] + L[1]) / 2 + .001], 42000, [V_[0] + .001, V_[1]], 150000, .95, P => { const b = P(B), l = P(L), v = P(V_), u = io(cl((t - q.a) / 1.3)); put_(b, l, u, 40, 40); tochka(...b, 'Брест', '#2f8dff', 1, { sz: 84, dy: -46 }); tochka(...l, 'Ирландия', '#3fae5a', (t - q.a - .5) / .3, { sz: 84, dy: -50, dx: 60 }); const o = WW('t3', 'ложные') - .1; if (t > o) for (let i = 0; i < 6; i++) { const a = i * 1.05 + 1, r = 150 + 60 * (i % 2), x = v[0] + r * Math.cos(a), y = v[1] + r * Math.sin(a), f = .6 + .4 * Math.sin(t * 9 + i * 2); G(() => { c.globalAlpha = cl((t - o - i * .08) * 5) * f; ten(50, 0, '#ffb040'); circ(x, y, 16, '#ffd27a'); circ(x, y, 9, '#fff6d8') }) } tochka(...v, 'Тевеннек', '#cf432c', (t - q.a - 1.6) / .3, { sz: 90, dy: 118 }) }) } };
const para = (q, t) => { const [a, b] = q.src.slice(5).split('|').map(n => need('../assets/kadry/' + n + '.jpg')), p = cl((t - q.a) / (q.b - q.a)), u = io(cl((t - q.a - .45) / .5)), h = HH / 2, H1 = mixn(HH, h, u);
  const pane = (im, y, h, z, px) => { cv.save(); cv.beginPath(); cv.rect(0, y, W, h); cv.clip(); const s = Math.max(W / im.width, h / im.height) * z, w = im.width * s, H_ = im.height * s; cv.imageSmoothingQuality = 'high'; cv.drawImage(im, Math.min(0, Math.max(W - w, W / 2 - px * w)), y + (h - H_) / 2, w, H_); cv.restore() };
  pane(b, H1, HH - H1 + 2, 1.02 + .08 * p, .30); pane(a, 0, H1, 1.04 + .06 * p, .60); cv.fillStyle = 'rgba(255,255,255,.95)'; if (u > 0) cv.fillRect(0, H1 - 5, W, 10) };
const shir = (q, t) => { const im = need('../' + q.src.slice(5)), p = cl((t - q.a) / (q.b - q.a)), e = p * .7 + io(p) * .3; cv.filter = 'blur(26px) brightness(.62)'; const s0 = Math.max(W / im.width, HH / im.height) * 1.15; cv.drawImage(im, (W - im.width * s0) / 2, (HH - im.height * s0) / 2, im.width * s0, im.height * s0); cv.filter = 'none';      // широкое фото целиком: снимок лежит на своём размытом фоне
  const s = Math.max(1000 / im.width, Math.min(1180 / im.width, 900 / im.height)) * (1 + .10 * e), w = im.width * s, h = im.height * s, x = (W - w) / 2 + 26 * (.5 - e), y = 850 - h / 2; cv.save(); cv.translate(W / 2, 850); cv.rotate(-.012 + .02 * e); cv.translate(-W / 2, -850); cv.shadowColor = 'rgba(0,0,0,.6)'; cv.shadowBlur = 60; cv.shadowOffsetY = 26; cv.fillStyle = '#f4ecd9'; cv.fillRect(x - 16, y - 16, w + 32, h + 32); cv.shadowColor = 'transparent'; cv.imageSmoothingQuality = 'high'; cv.drawImage(im, x, y, w, h); cv.restore() };
const sloi = async (q, t) => { cv.setTransform(1, 0, 0, 1, 0, 0); cv.globalAlpha = 1;
  if (KARTA[q.src]) { G(() => KARTA[q.src](t, q)); cv.drawImage(c.canvas, 0, 0); return } if (q.src.startsWith('para:')) return para(q, t); if (q.src.startsWith('shir:')) return shir(q, t); const [z, px, py] = cam3(q, t); if (q.src.startsWith('img:')) return place(cv, need('../' + q.src.slice(4)), z, px, py, q.bw);
  const k = q.src.slice(3), f = mixn(q.f[0], q.f[1], cl((t - q.a) / (q.b - q.a))), im = await grab(CFG3.kadr(k, f)); if (im) place(cv, im, z, px, py); else { cv.fillStyle = '#334'; cv.fillRect(0, 0, W, HH); cv.fillStyle = '#fff'; cv.font = '80px Onest'; cv.fillText(k, 100, 900) } };
// переходы: первые мгновения куска
const TR = { whip: .20, 'whip-': .20, zoom: .22, flash: .24, shtor: .8, fade: .30, myag: .62, cut: 0 };
const PRED = document.createElement('canvas'); PRED.width = W; PRED.height = HH; const pred = PRED.getContext('2d');
const pokaz = (q, t) => { const L = TR[q.tr] || 0, u = L ? cl((t - q.a) / L) : 1; if (u >= 1) return c.drawImage(CV, 0, 0); const r = (1 - u) ** 2.2;
  if (q.tr == 'shtor') { const x = W * io(u); c.drawImage(PRED, 0, 0); c.save(); c.beginPath(); c.rect(0, 0, x, HH); c.clip(); c.drawImage(CV, 0, 0); c.restore(); c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 30; c.fillRect(x - 5, 0, 10, HH); c.shadowBlur = 0; return }
  if (q.tr == 'fade' || q.tr == 'myag') { c.drawImage(PRED, 0, 0); c.globalAlpha = io(u); c.drawImage(CV, 0, 0); c.globalAlpha = 1; return }          // мягкое растворение
  if (q.tr.startsWith('whip')) { const s = q.tr == 'whip' ? 1 : -1, n = 12, L_ = 360 * r; for (let i = 0; i < n; i++) { c.globalAlpha = 1 / (i + 1); const x = s * (420 * r + L_ * (i / n - .5)); c.drawImage(CV, x, 0); if (x > 0) c.drawImage(CV, 0, 0, 2, HH, 0, 0, x + 1, HH); if (x < 0) c.drawImage(CV, W - 2, 0, 2, HH, W + x - 1, 0, -x + 1, HH) } c.globalAlpha = 1 }
  else if (q.tr == 'zoom') { const n = 10; for (let i = 0; i < n; i++) { c.globalAlpha = 1 / (i + 1); const s = 1 + .22 * r * (.55 + .45 * i / n); c.drawImage(CV, W / 2 * (1 - s), HH / 2 * (1 - s), W * s, HH * s) } c.globalAlpha = 1 }
  else { const s = 1 + .10 * r; c.drawImage(CV, W / 2 * (1 - s), HH / 2 * (1 - s), W * s, HH * s); c.fillStyle = `rgba(255,246,230,${.66 * (1 - u) ** 1.8})`; c.fillRect(0, 0, W, HH) } };
const uh = (t, a, k = 1) => { if (t < a) return; const p = (t - a) / .45; if (p < 1) c.translate(k * 18 * (1 - p) * Math.sin(t * 95), k * 15 * (1 - p) * Math.cos(t * 80)) };        // удар: кадр дрожит
const E3 = i => TL.vo[i][1], A3 = i => TL.vo[i][0], CU = (i, n) => TL.cuts.filter(q => q.i == i)[n];
TL.cuts.forEach((q, n) => q.n = n);
// ---------- слова
const sl = (t, i, n, m, s, y, sz, o = {}) => { const a = CU(i, n).a + (o.d ?? .08), b = CU(i, m).b; if (t > a - .1 && t < b) { shade(0, y + 260, (o.sh ?? .4) * io(cl(Math.min((t - a + .1) / .25, (b - t) / .25)))); slovo(t, a, b + .02, s, 540, y, sz, { dy: 80, ...o }) } else ev('slovo', a) };
const KR_ = '#ff8d70', na = (i, w, n, k = 0) => WW(i, w, k) - CU(i, n).a - .08;
const SLOVA = { h1(t) { sl(t, 'h1', 0, 0, 'ШТОРМ', 420, 330, { d: na('h1', 'шторм', 0) }); sl(t, 'h1', 2, 2, '1000', 400, 400, { d: na('h1', 'больше', 2), col: KR_ }); sl(t, 'h1', 2, 2, 'ЧЕЛОВЕК', 610, 220, { d: na('h1', 'тысячи', 2), sh: 0 }) },
  h2(t) { sl(t, 'h2', 1, 1, 'ГАРРИ', 380, 300, { d: na('h2', 'гарри', 1), col: GR }) },
  p1(t) { sl(t, 'p1', 0, 0, 'ПИСЬМА', 400, 270, { d: .1, col: GR }) },
  p2(t) { sl(t, 'p2', 0, 0, 'СПРЯТАТЬСЯ', 380, 170, { d: na('p2', 'нужно', 0) }); sl(t, 'p2', 1, 1, '3 МЕСТА', 290, 230, { d: na('p2', 'три', 1), col: GR }); sl(t, 'p2', 2, 2, 'НАСТОЯЩИЕ', 400, 185, { d: na('p2', 'настоящие', 2), col: GR }) },
  w2(t) { sl(t, 'w2', 0, 0, '18 ВЕК', 420, 300, { d: .1 }); sl(t, 'w2', 2, 2, 'ПИТЬ', 420, 340, { d: na('w2', 'пить', 2), col: GR }) },
  w3(t) { sl(t, 'w3', 0, 0, 'СТРОИМ!', 500, 250, { d: .05, col: GR }) },
  w4(t) { sl(t, 'w4', 0, 0, 'БЕСПЛАТНО', 400, 190, { d: na('w4', 'сами', 0), col: GR }); sl(t, 'w4', 1, 1, 'СБЕЖАЛ', 400, 290, { d: na('w4', 'сбежал', 1), col: KR_ }) },
  w5(t) { sl(t, 'w5', 0, 0, '1845', 400, 400, { d: .1 }) },
  k2(t) { sl(t, 'k2', 0, 0, '1907', 400, 400, { d: na('k2', '1907', 0) }); sl(t, 'k2', 1, 1, 'НА СКАЛЫ', 360, 240, { d: .1, col: KR_ }) },
  k3(t) { sl(t, 'k3', 0, 0, '4 ЛОДКИ', 400, 260, { d: na('k3', 'четыре', 0) }); sl(t, 'k3', 0, 0, '16 ЧАСОВ', 620, 230, { d: na('k3', 'шестнадцать', 0), sh: 0, col: '#cfe2ff' }) },
  k4(t) { sl(t, 'k4', 1, 1, 'ВЗРЫВ', 400, 330, { d: na('k4', 'динамитом', 1), col: KR_ }); sl(t, 'k4', 2, 2, 'ЗАДНИМ ХОДОМ', 400, 160, { d: na('k4', 'задним', 2) }) },
  t2(t) { sl(t, 't2', 1, 1, 'ТА САМАЯ', 380, 230, { d: .05, col: GR }) },
  t3(t) { sl(t, 't3', 0, 0, '1796', 400, 400, { d: .08 }) },
  t4(t) { sl(t, 't4', 0, 0, 'УДАР', 380, 360, { d: na('t4', 'налетает', 0), col: KR_ }) },
  t5(t) { sl(t, 't5', 0, 0, 'ЛЕГЕНДА', 400, 260, { d: na('t5', 'легенда', 0) }); sl(t, 't5', 1, 1, 'СМЕРТЬ', 420, 300, { d: na('t5', 'смерть', 1), col: '#b8ffe2' }) },
  t6(t) { sl(t, 't6', 0, 0, 'МАЯК', 400, 380, { d: na('t6', 'маяк', 0), col: GR }) },
  m1(t) { sl(t, 'm1', 1, 1, 'КРИКИ', 380, 310, { d: na('m1', 'крики', 1), col: KR_ }) },
  m2(t) { sl(t, 'm2', 1, 1, '11 МЕТРОВ', 470, 200, { d: na('m2', 'одиннадцать', 1), col: GR }) },
  m3(t) { sl(t, 'm3', 0, 0, 'ОШИБКА', 340, 250, { d: na('m3', 'ошибка', 0), col: KR_ }) },
  m4(t) { sl(t, 'm4', 0, 0, '1875', 380, 380, { d: .1, col: GR }) },
  m5(t) { sl(t, 'm5', 1, 1, 'НЕ ПОМОГЛО', 340, 180, { d: na('m5', 'не', 1), col: KR_ }) },
  m6(t) { sl(t, 'm6', 0, 0, '5 ЛЕТ', 360, 330, { d: na('m6', 'пять', 0), col: GR }) },
  m7(t) { sl(t, 'm7', 0, 0, '1910', 400, 400, { d: na('m7', '1910', 0) }); sl(t, 'm7', 1, 1, 'ПУСТО', 400, 320, { d: na('m7', 'опустел', 1), col: '#cfe2ff' }) },
  g1(t) { sl(t, 'g1', 0, 0, 'ЩЕЛЬ', 330, 330, { d: na('g1', 'щель', 0), col: GR }) },
  g2(t) { sl(t, 'g2', 2, 2, '00:00', 380, 340, { d: .05 }); sl(t, 'g2', 3, 3, 'БУМ', 420, 420, { d: na('g2', 'бум', 3), col: KR_ }) },
  g3(t) { sl(t, 'g3', 1, 1, 'НЕ СМЕРТЬ', 330, 200, { d: na('g3', 'смерть', 1) }) },
  e1(t) { sl(t, 'e1', 0, 0, 'СБЕЖАЛ', 400, 260, { d: .1, col: KR_ }); sl(t, 'e1', 1, 1, 'СБЕЖАЛИ', 400, 240, { d: .1, col: KR_ }); sl(t, 'e1', 2, 2, 'НЕ СБЕЖАЛ', 400, 200, { d: na('e1', 'не', 2), col: GR }); sl(t, 'e1', 3, 3, 'ХОГВАРТС', 400, 230, { d: na('e1', 'хогвартс', 3), col: GR }) },
  q8(t) { sl(t, 'q8', 0, 0, '1 ЛАЙК =', 330, 200, { d: .15 }); sl(t, 'q8', 0, 0, '1 КАМЕНЬ', 510, 200, { d: na('q8', 'один', 0, 1), sh: 0, col: GR }) } };
// ---------- окна (иконка нигде не повторяется, кроме счётчика стройки)
const vk = (t, i, n, m, y, icon, s0, s1, s2, o = {}) => vkl(t, CU(i, n).a + (o.d ?? .18), CU(i, m).b - .02, y, icon, s0, s1, s2 || '', o);
const polosa3 = (x, y, w, h, v, col) => { put(x, y, w, h, h / 2); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(); put(x, y, Math.max(h, w * v), h, h / 2); c.fillStyle = col; c.fill() };
const hudS = (t, i, v0, v1, k) => { const Q = TL.cuts.filter(q => q.i == i), n = Q.findIndex(q => t >= q.a && t < q.b); if (n < 0 || k && !k.includes(n)) return; const v = v0 + (v1 - v0) * cl((t - Q[0].a) / (Q[Q.length - 1].b - Q[0].a)), f = cl((t - Q[n].a) / .3); A(f, () => { okno(60, 150, 960, 190, {}); ic('kirka', 165, 245, 140, -.1, 1); kr('Построено', 270, 235, 54); kr(Math.round(v) + '%', 960, 235, 54, { a: 'right', col: GR }); polosa3(270, 265, 690, 38, v / 100, GR) }) };
const dve = (t, a, b, y, A1, A2, o = {}) => pop(t, a, b, 540, y + 200, u => { okno(60, y, 960, 400, { col: o.col }); [[A1, a + .15, 'rgba(255,255,255,.85)'], [A2, o.t2 ?? a + .6, GR]].forEach(([[s, v, k], q, col], i) => { if (t > q) A(cl((t - q) / .2), () => { const Y = y + 95 + i * 175; kr(s, 120, Y, 54); kr(v, 960, Y, 54, { a: 'right', col: i ? GR : '#fff' }); polosa3(120, Y + 27, 840, 46, k * out((t - q) / .7), col) }) }) });
const nazv = (t, a, b) => { if (t < a || t > b) return; A(1 - io(cl((t - b + .25) / .25)), () => { const g = c.createLinearGradient(0, 800, 0, 1300); g.addColorStop(0, 'rgba(15,20,34,0)'); g.addColorStop(1, 'rgba(15,20,34,.72)'); c.fillStyle = g; c.fillRect(0, 800, W, 1120); c.textAlign = 'center'; c.fillStyle = '#fff8e8'; c.font = '900 128px Montserrat7'; c.fillText('Побег Дурслей', 540, 1130); c.font = '700 46px Montserrat7'; c.fillStyle = '#ffd27a'; c.fillText('три настоящих убежища', 540, 1202); c.textAlign = 'left' }) };
const yarl = (t, i, n, s, col) => { const q = CU(i, n); pop(t, q.a + .08, q.b, 330, 120, () => { okno(60, 150, 540, 120, { r: 50, col }); kr(s, 330, 228, 54, { a: 'center', max: 480 }) }) };
const metki = (t, i, s1, s2, n = 0) => { const q = CU(i, n), a = q.a + .15; pop(t, a, q.b, 330, 120, () => { okno(60, 150, 460, 120, { r: 50 }); kr(s1, 290, 228, 54, { a: 'center', max: 400 }) }); pop(t, a + .75, q.b, 330, 1080, () => { okno(60, 1010, 620, 120, { r: 50, col: C_S }); kr(s2, 370, 1088, 54, { a: 'center', max: 560 }) }) };
const OKNA = { h2(t) { vk(t, 'h2', 2, 2, 1080, 'foto', 'Не компьютерная графика', 'Это фото', 'здесь снимали новый сериал', { d: .1 }) },
  p1(t) { nazv(t, CU('p1', 0).a, CU('p1', 0).a + .55); vk(t, 'p1', 1, 1, 1080, 'konvert', 'Кому', 'Г. Поттеру', 'чулан под лестницей', { d: .08 }); yarl(t, 'p1', 2, 'Фильм, 2001', C_K) },
  p2(t) { vk(t, 'p2', 0, 0, 1080, 'hizhina', 'Фильм 2001 года', 'Хижина на скале', 'декорация, построена в студии', { d: .3 }); vk(t, 'p2', 2, 2, 1080, 'znak', 'Есть и такой город', 'Дурсли', 'от него их фамилия', { d: .15, col: C_S }) },
  w1(t) { yarl(t, 'w1', 0, 'Кадр сериала', C_S); metki(t, 'w1', 'Сериал', 'Трактир сейчас', 1); vk(t, 'w1', 2, 2, 1130, 'snich', 'Тоже Дартмур, 1994', 'Финал по квиддичу', 'так в книгах Роулинг', { d: .1 }) },
  w2(t) { vk(t, 'w2', 2, 2, 1080, 'olovo', 'Шахты Корнуолла', 'Олово', 'фото 1890-х годов', { d: .1, col: C_S }) },
  w3(t) { hudS(t, 'w3', 0, 100) },
  w4(t) { vk(t, 'w4', 0, 0, 1080, 'kruzhka', 'Шахтёры', 'Наливают сами', '', { d: na('w4', 'наливать', 0) - .1 }) },
  w5(t) { vk(t, 'w5', 1, 1, 1130, 'ugli', 'По преданию', 'Угли несут', 'через дорогу, на лопате', { d: .25, col: C_K }) },
  w6(t) { vk(t, 'w6', 0, 0, 1080, 'koster', 'Тот самый огонь', 'Горит сейчас', 'по легенде, больше 175 лет', { d: .15, col: C_K }); vk(t, 'w6', 1, 1, 1080, 'truba', 'Город отеля в книге', 'Коукворт', 'тут росли мама Гарри и Снегг', { d: .15 }) },
  k1(t) { vk(t, 'k1', 0, 0, 1080, 'yakor', 'Кадр сериала', 'Кэджвит', 'графство Корнуолл', { d: .15, col: C_S }); yarl(t, 'k1', 1, 'Деревня сейчас'); yarl(t, 'k1', 2, 'Кадр сериала', C_S) },
  k2(t) { vk(t, 'k2', 1, 1, 1080, 'parohod', 'Лайнер', '«Суэвик»', '523 человека на борту', { d: na('k2', 'на', 1, 1) }) },
  k3(t) { vk(t, 'k3', 1, 1, 1080, 'vesla', 'Погибших', 'Ни одного', 'рекорд британских спасателей', { d: .15 }) },
  k4(t) { vk(t, 'k4', 1, 1, 1080, 'dinamit', 'Реальное фото', 'Корабль без носа', '', { d: .1, col: C_K }) },
  k5(t) { vk(t, 'k5', 0, 0, 1080, 'vint', 'Компания и верфь', 'Как у «Титаника»', 'он утонет через пять лет', { d: .5 }) },
  t1(t) { vk(t, 't1', 1, 1, 1080, 'shlyapa', 'Старое поверье', 'Вода спасёт', 'ведьмы её не пересекают', { d: .08, col: C_S }); metki(t, 't1', 'Фильм, 2001', 'Сериал', 2) },
  t3(t) { vk(t, 't3', 0, 0, 1080, 'pushka', 'Франция', 'Тайный флот', 'десятки кораблей', { d: na('t3', 'французский', 0) }) },
  t4(t) { vk(t, 't4', 0, 0, 1080, 'kolokol', 'Корабль', '«Седюизан»', '', { d: .3 }) },
  t5(t) { vk(t, 't5', 1, 1, 1130, 'cherep', 'Бретонское поверье', 'Чёрная лодка', '', { d: .4, col: C_S }) },
  m1(t) { vk(t, 'm1', 1, 1, 1130, 'molot', 'Говорят,', 'Сами ходят', 'инструменты на стройке', { d: na('m1', 'инструменты', 1) }) },
  m2(t) { hudS(t, 'm2', 0, 100, [1]); vk(t, 'm2', 0, 0, 1080, 'cirkul', 'Настоящий чертёж', 'Маяк Тевеннек', '19 век', { d: .15, col: C_S }) },
  m4(t) { vk(t, 'm4', 0, 0, 1130, 'lyustra', 'Тевеннек', 'Огонь зажжён', '', { d: na('m4', 'маяк', 0) }) },
  m5(t) { const a = WW('m5', 'двадцать') - .05, b = CU('m5', 2).b; pop(t, a, b, 540, 1200, () => { okno(60, 1060, 960, 270, { col: C_K }); const n = Math.min(1, (t - a) / 1.3), y = Math.min(1, (t - a) / 2.2); kr('Смотрителей', 120, 1165, 60); kr(String(Math.round(23 * n)), 960, 1175, 110, { a: 'right', col: GR }); kr('Лет', 120, 1280, 60); kr(String(Math.round(35 * y)), 960, 1285, 84, { a: 'right' }) }) },
  m6(t) { vk(t, 'm6', 0, 0, 1130, 'botalo', '1900–1905', 'Семья и корова', '', { d: na('m6', 'коровой', 0) - .15 }) },
  m7(t) { vk(t, 'm7', 0, 0, 1130, 'budilnik', 'Смотритель', 'Больше не нужен', '', { d: na('m7', 'сам', 0) }) },
  g1(t) { vk(t, 'g1', 0, 0, 1130, 'rakushka', 'Скала гудит', 'Как раковина', '', { d: na('g1', 'волна', 0) }) },
  g2(t) { vk(t, 'g2', 1, 2, 1080, 'kalend', 'День рождения Гарри', '31 июля', 'и самой Роулинг', { d: .05 }) },
  g3(t) { vk(t, 'g3', 0, 0, 1080, 'zont', 'Старое слово «хагрид»', '«Плохая ночь»', 'так объяснила Роулинг', { d: .15 }); vk(t, 'g3', 2, 2, 1080, 'tortik', 'Гарри Поттеру', '11 лет', '', { d: na('g3', 'тортом', 2) - .25 }) },
  q8(t) { const a = CU('q8', 0).a + .5; pop(t, a, CU('q8', 1).b, 540, 1200, u => { okno(60, 1090, 960, 220, {}); kr('До новой стройки', 120, 1175, 54); const n = Math.min(1, (t - a) / (CU('q8', 1).b - a - .5)); kr(Math.floor(1000 * n * n) + ' / 1000', 960, 1175, 48, { a: 'right', col: GR }); polosa3(120, 1215, 840, 46, n * n, GR) }) } };
for (const k of ['poezd', 'zal', 'bank']) for (let i = 0; i < 13; i++) need(`../assets/ik/${k}/${String(i).padStart(2, '0')}.webp`);
const ik3 = (k, x, y, sz, t, u, f0) => { const p = cl((u - .06) / .36); if (p <= 0) return; const f = 6 + 6 * Math.sin(t * 1.5 + f0 - 2.4 * (1 - cl(u / 1.1)) ** 3), q = sz * back(p); G(() => { c.translate(x, y + 6 * Math.sin(t * 2.3 + x)); c.rotate(.4 * (1 - p) ** 3); ten(34, 24, 'rgba(0,0,0,.42)'); c.drawImage(need(`../assets/ik/${k}/${String(Math.round(cl(f, 0, 12))).padStart(2, '0')}.webp`), -q / 2, -q / 2, q, q) }) };
OKNA.q7 = t => { const E = TL.dur + 1;                                              // призыв: карточка на своё слово, потом комментарий печатается сам
  [['poezd', 'Экспресс', 0, 40, C_K, 330], ['zal', 'Большой зал', .34, 380, C_Z, 330], ['bank', 'Гринготтс', .68, 720, C_S, 330]].forEach(([k, n, w, x, al, sz], i) => pop(t, TL.vo.q7[0] + .12 + w, E, x + 160, 420, u => { okno(x, 230, 320, 400, { r: 56, col: al }); ik3(k, x + 160, 378, sz, t, u, i * 2); T(n, x + 160, 590, 54, '#fff', { w: 800, a: 'center', max: 270 }) }));
  pop(t, WW('q7', 'пишите') - .06, E, 540, 730, u => { okno(60, 670, 960, 130, { r: 65, col: '255,255,255' }); const s = 'Строим Гринготтс!', n = Math.floor(cl((u - .25) / .95) * s.length), q = s.slice(0, n) || 'Ваш комментарий'; T(q, 116, 752, 52, n ? '#fff' : SER, { w: 600, ls: -.5 }); if (Math.sin(t * 9) > -.3) { const w = n ? c.measureText(q).width : -22; put(124 + w, 708, 5, 56, 2); c.fillStyle = '#fff'; c.fill() } c.beginPath(); c.arc(950, 735, 44, 0, P2); c.fillStyle = '#2f8dff'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(950, 757); c.lineTo(950, 715); c.moveTo(932, 732); c.lineTo(950, 714); c.lineTo(968, 732); c.stroke() }) };
const UDAR = () => [CU('k2', 1).a, CU('t4', 0).a + 1.0, WW('g2', 'бум'), WW('g2', 'бум', 1), CU('m3', 3).a];
window.renderFrame = async t => {
  if (!window.OK_) { await Promise.all([...Object.values(I), ...Object.values(PIC)].map(i => i.decode())); await document.fonts.load('900 100px Montserrat7', 'Побег'); await document.fonts.load('700 40px Montserrat7', 'Побег'); await document.fonts.ready; window.OK_ = 1 } NOW = t; SNt = -1;
  const q = TL.cuts.find(q => t >= q.a && t < q.b) || (t < TL.cuts[0].b ? TL.cuts[0] : TL.cuts[TL.cuts.length - 1]); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.shadowBlur = 0; if ((q.tr == 'shtor' || q.tr == 'fade' || q.tr == 'myag') && q.n && t - q.a < TR[q.tr]) { await sloi(TL.cuts[q.n - 1], q.a - .01); pred.drawImage(CV, 0, 0) } await sloi(q, t);
  G(() => { for (const a of UDAR()) uh(t, a, 1.2); c.save(); c.translate(W / 2, HH / 2); if (q.i != 'i1') c.scale(1.025, 1.025); c.translate(-W / 2, -HH / 2); pokaz(q, t); c.restore(); if (SLOVA[q.i]) G(() => SLOVA[q.i](t)) });
  if (OKNA[q.i]) G(() => OKNA[q.i](t)); if ((q.i != 'i1' || t > CU('i1', 0).a + 2.2) && !window.BEZ) titry(t) };
window.sobyt = async () => { for (const q of TL.cuts) { NOW = q.a + .02; for (const F of [SLOVA, OKNA]) if (F[q.i]) for (const u of [.02, .5]) G(() => F[q.i](q.a + (q.b - q.a) * u)) } return Object.values(EVT) };
