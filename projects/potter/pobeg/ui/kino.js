// «Побег Дурслей»: монтаж из коротких кусков поверх общих помощников baza.js. Кадр → слово → окна → субтитры.
const WW = (i, k, n = 0) => { const h = TL.W[i].filter(([s]) => k.length < 4 ? s.replace(/[.,:!?]/g, '') == k : s.startsWith(k)); if (!h[n]) throw Error('нет слова ' + i + ' ' + k); return h[n][1] };
Object.assign(NAME, Object.fromEntries('Гарри Поттера Вернону Вернон Дурсли Дурслям Дартмура Кэджвит Франция Тевеннек Ирландии Англичане Седюизан «Седюизан» Хогвартс Хогвартса Хогвартсе Тисовой Плакса Миртл'.split(' ').flatMap(w => ['', '.', ',', '?', '!'].map(z => [w.toLowerCase() + z, w + z]))));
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
  karta1(t, q) { const D_ = KR.t.dar, K = KR.t.kad, V_ = KR.t.tev, m = [(D_[0] + V_[0]) / 2 - .0004, (D_[1] + V_[1]) / 2]; kart0(t, q, [m[0], m[1] - .004], 26000, [m[0], m[1] + .0006], 76000, .55, P => { const w = [['Отель', D_, .5, 0], ['Деревня', K, .85, 0], ['Маяк', V_, 1.2, 0]]; w.forEach(([n, p, d]) => { const [x, y] = P(p); if (t - q.a > d) puls(x, y, t + d); tochka(x, y, n, '#cf432c', (t - q.a - d) / .3, { sz: 96, dy: 118 }) }) }) },
  karta2(t, q) { put2(t, q, KR.t.dar, KR.t.kad, 'Отель', 'Деревня', 'avto', 100000, 150000) },
  karta3(t, q) { put2(t, q, KR.t.kad, KR.t.tev, 'Деревня', 'Маяк', 'lodochka', 60000, 95000) } };
// перелёт по карте: машина или лодка едет по пунктиру, за ней стая писем
const put2 = (t, q, a_, b_, s1, s2, icon, z0, z1) => { const m = [(a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2]; kart0(t, q, a_, z0, [m[0] * .35 + b_[0] * .65, m[1] * .35 + b_[1] * .65], z1, .9, P => { const a = P(a_), b = P(b_), L = q.b - q.a, u = io(cl((t - q.a - .15) / Math.max(.6, L * .72))), at_ = v => { const x = mixn(a[0], b[0], v), y = mixn(a[1], b[1], v), h = 150 * Math.sin(v * Math.PI); return [x - h * .5, y - h * .35] }; G(() => { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 12; c.lineCap = 'round'; c.setLineDash([4, 30]); ten(12, 4); c.beginPath(); for (let i = 0; i <= 40 * u; i++) { const p = at_(i / 40); i ? c.lineTo(...p) : c.moveTo(...p) } c.stroke() }); tochka(...a, s1, '#f0a020', 1, { sz: 80, dy: a[1] < b[1] ? -46 : 110 }); if (u > .9) puls(...b, t); tochka(...b, s2, '#cf432c', (t - q.a - .3) / .3, { sz: 124, dy: a[1] < b[1] ? 150 : -60 }); for (let k = 0; k < 7; k++) { const v = u - .10 - .055 * k; if (v > 0) { const p = at_(v); ic('konvert', p[0] + 34 * Math.sin(t * 8 + k * 2), p[1] - 20 + 30 * Math.cos(t * 7 + k * 1.6), 96, .4 * Math.sin(t * 6 + k)) } } const p = at_(u); ic(icon, p[0], p[1] - 40, 270, .04 * Math.sin(t * 13)) }) };
const para = (q, t) => { const [a, b] = q.src.slice(5).split('|').map(n => need('../assets/kadry/' + n + '.jpg')), p = cl((t - q.a) / (q.b - q.a)), u = io(cl((t - q.a - .45) / .5)), h = HH / 2, H1 = mixn(HH, h, u);
  const pane = (im, y, h, z, px) => { cv.save(); cv.beginPath(); cv.rect(0, y, W, h); cv.clip(); const s = Math.max(W / im.width, h / im.height) * z, w = im.width * s, H_ = im.height * s; cv.imageSmoothingQuality = 'high'; cv.drawImage(im, Math.min(0, Math.max(W - w, W / 2 - px * w)), y + (h - H_) / 2, w, H_); cv.restore() };
  pane(b, H1, HH - H1 + 2, 1.02 + .08 * p, .30); pane(a, 0, H1, 1.04 + .06 * p, .60); cv.fillStyle = 'rgba(255,255,255,.95)'; if (u > 0) cv.fillRect(0, H1 - 5, W, 10) };
const shir = (q, t) => { const im = need('../' + q.src.slice(5)), p = cl((t - q.a) / (q.b - q.a)), e = p * .7 + io(p) * .3; cv.filter = 'blur(26px) brightness(.62)'; const s0 = Math.max(W / im.width, HH / im.height) * 1.15; cv.drawImage(im, (W - im.width * s0) / 2, (HH - im.height * s0) / 2, im.width * s0, im.height * s0); cv.filter = 'none';      // широкое фото целиком: снимок лежит на своём размытом фоне
  const s = Math.max(1000 / im.width, Math.min(1180 / im.width, 900 / im.height)) * (1 + .10 * e), w = im.width * s, h = im.height * s, x = (W - w) / 2 + 26 * (.5 - e), y = 850 - h / 2; cv.save(); cv.translate(W / 2, 850); cv.rotate(-.012 + .02 * e); cv.translate(-W / 2, -850); cv.shadowColor = 'rgba(0,0,0,.6)'; cv.shadowBlur = 60; cv.shadowOffsetY = 26; cv.fillStyle = '#f4ecd9'; cv.fillRect(x - 16, y - 16, w + 32, h + 32); cv.shadowColor = 'transparent'; cv.imageSmoothingQuality = 'high'; cv.drawImage(im, x, y, w, h); cv.restore() };
// яркость плана: показатель гаммы (<1 светлее тени, >1 темнее), 3D-планы без пересъёмки
const SVET = { h1: .62, h1b: .70, hz: .74, dor: .68, w1b: .80, w2b: [.74, .90, .95], w4a: [.62, .82, .90], w5: .74, d2: .62, d3: .66, w1f: .72, kn: .70, mn: .72, w6a: [1.35, 1.7, 1.7], k2a: .72, k3: .62, k3b: .62, t1m: .74, t3a: .66, t4: .64, t5: .90, m1: .68, m3: .68, m4: .72, g2: [.64, .82, .90], g2n: .72, g3b: .72 };
const svet = k => { const g = SVET[k]; if (!g) return 'none'; const id = 'sv' + k; if (!document.getElementById(id)) { const d = document.createElement('div'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; const u = '<feFunc'; d.innerHTML = `<svg width="0" height="0"><filter id="${id}" color-interpolation-filters="sRGB"><feComponentTransfer>${['R', 'G', 'B'].map((n, i) => `${u}${n} type="gamma" exponent="${g[i] ?? g}" amplitude="1" offset="0"/>`).join('')}</feComponentTransfer></filter></svg>`; document.body.append(d) } return `url(#${id})` };
const sloi = async (q, t) => { cv.setTransform(1, 0, 0, 1, 0, 0); cv.globalAlpha = 1;
  if (KARTA[q.src]) { G(() => KARTA[q.src](t, q)); cv.drawImage(c.canvas, 0, 0); return } if (q.src.startsWith('para:')) return para(q, t); if (q.src.startsWith('shir:')) return shir(q, t); const [z, px, py] = cam3(q, t); if (q.src.startsWith('img:')) return place(cv, need('../' + q.src.slice(4)), z, px, py, q.bw);
  const k = q.src.slice(3), f = mixn(q.f[0], q.f[1], cl((t - q.a) / (q.b - q.a))), im = await grab(CFG3.kadr(k, f)); if (im) { cv.filter = svet(k); place(cv, im, z, px, py) } else { cv.fillStyle = '#334'; cv.fillRect(0, 0, W, HH); cv.fillStyle = '#fff'; cv.font = '80px Onest'; cv.fillText(k, 100, 900) } };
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
const W1 = (i, n, s, y, sz, w = 0, col = GR, k = 0, o = {}) => t => sl(t, i, n, n, s, y, sz, { d: w ? na(i, w, n, k) : .06, col, ...o }), vse = (...F) => t => F.forEach(f => f(t));
const SLOVA = { h1: vse(W1('h1', 0, 'ШТОРМ', 420, 330, 'шторм', '#ffe3a8'), W1('h1', 2, '1000', 400, 400, 'больше', KR_), W1('h1', 2, 'ЧЕЛОВЕК', 610, 220, 'тысячи', '#ffe3a8', 0, { sh: 0 })),
  h2: W1('h2', 1, 'ГАРРИ', 380, 300, 'гарри'),
  p1: vse(W1('p1', 1, 'ЧУЛАН', 360, 300, 'чулан'), W1('p1', 2, 'В БЛЕНДЕР', 400, 210, 'блендер', KR_)),
  p2: W1('p2', 0, 'В ОКНА', 400, 300, 'окна'),
  p3: W1('p3', 0, 'БЕЖИМ!', 400, 290),
  p4: vse(W1('p4', 0, '3 МЕСТА', 290, 240, 'три'), W1('p4', 1, 'СТРОИМ 3', 360, 230, 'построим')),
  w1: vse(W1('w1', 0, '1', 470, 520), W1('w1', 0, 'УКРЫТИЕ', 640, 170, 'первое', '#fff', 0, { sh: 0 })),
  w3: vse(W1('w3', 0, 'СТРОИМ!', 590, 250), W1('w3', 1, 'КРЕПОСТЬ', 570, 220, 'крепость')),
  w4: vse(W1('w4', 0, 'СПРЯТАЛИСЬ?', 400, 190), W1('w4', 1, 'НЕТ!', 400, 380, 0, KR_), W1('w4', 3, 'СБЕЖАЛ', 400, 290, 'сбежал', KR_)),
  w5: vse(W1('w5', 1, '180 ЛЕТ', 400, 280, 'сто', KR_), W1('w5', 2, 'КУБОК ОГНЯ', 400, 180, 'кубок', '#a9dcff')),
  w6: W1('w6', 1, '100 ПИСЕМ', 360, 200, 'сотня'),
  r1: W1('r1', 1, 'ГОНИТ', 380, 320, 'гонит', KR_),
  k1: vse(W1('k1', 1, '2', 470, 520), W1('k1', 1, 'УКРЫТИЕ', 640, 170, 0, '#fff', 0, { sh: 0 })),
  k2: vse(W1('k2', 2, 'НА ЦЕПИ', 400, 250, 'цепями')),
  k3: vse(W1('k3', 0, 'СТРОИМ!', 590, 250), W1('k3', 1, 'СОЛОМА', 590, 260), W1('k3', 3, 'МЕТЛА', 400, 300, 'метла')),
  k4: vse(W1('k4', 1, '1907', 400, 400), W1('k4', 2, 'НА СКАЛЫ', 330, 240, 0, KR_), W1('k4', 4, 'СПАСЕНЫ', 360, 240, 'всех')),
  t1: vse(W1('t1', 0, 'НУЖНО МЕСТО', 360, 170), W1('t1', 1, 'НИКТО', 380, 330, 'никто'), W1('t1', 2, 'ДАЖЕ ВЕДЬМЫ', 360, 170), W1('t1', 4, 'В ЛОДКУ!', 330, 240)),
  m1: vse(W1('m1', 3, '3', 470, 520), W1('m1', 3, 'ТА САМАЯ', 650, 170, 'той', '#fff', 0, { sh: 0 })),
  m2: vse(W1('m2', 1, 'СМЕРТЬ', 420, 300, 'смерть', '#b8ffe2'), W1('m2', 2, 'ДЕМЕНТОР', 400, 220, 'дементоры', '#cfe2ff')),
  m4: vse(W1('m4', 0, 'СТРОИМ!', 330, 250), W1('m4', 3, 'ОКЕАН', 380, 320, 'океан', '#cfe2ff')),
  m5: vse(W1('m5', 1, '23', 420, 430, 0, KR_), W1('m5', 2, 'КРИЧИТ', 330, 270, 'кричит', KR_)),
  m6: vse(W1('m6', 1, 'ЩЕЛЬ', 420, 330, 'щель'), W1('m6', 2, 'МИРТЛ', 530, 300, 'миртл', '#a9f0ff')),
  g1: vse(W1('g1', 0, '00:00', 380, 340, 'полночь'), W1('g1', 1, '11 ЛЕТ', 400, 320, 'одиннадцать')),
  g2: vse(W1('g2', 0, 'БУМ', 420, 420, 'бум', KR_)),
  g3: vse(W1('g3', 0, 'ДОШЛО!', 400, 270)),
  e1: vse(W1('e1', 0, 'БОЛОТА', 400, 290, 0, '#dff0ff'), W1('e1', 1, 'ЦЕПИ', 400, 380, 0, '#dff0ff'), W1('e1', 2, 'ОКЕАН', 400, 320, 0, '#dff0ff'), W1('e1', 5, 'ВОЛШЕБНИК', 400, 190, 'волшебник')),
  q8(t) { sl(t, 'q8', 0, 0, '1 ЛАЙК =', 330, 200, { d: .15 }); sl(t, 'q8', 0, 0, '1 КАМЕНЬ', 510, 200, { d: na('q8', 'один', 0, 1), sh: 0, col: GR }) } };
// ---------- окна
const vk = (t, i, n, m, y, icon, s0, s1, s2, o = {}) => vkl(t, CU(i, n).a + (o.d ?? .12), CU(i, m).b - .02, y, icon, s0, s1, s2 || '', o);
const polosa3 = (x, y, w, h, v, col) => { put(x, y, w, h, h / 2); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(); put(x, y, Math.max(h, w * v), h, h / 2); c.fillStyle = col; c.fill() };
// счётчик стройки: пункт материала меняется под полосой
const hudS = (t, i, n, a, b, L) => { const A0 = CU(i, a).a, B0 = CU(i, b).b; if (t < A0 || t >= B0) return; const u = cl((t - A0) / (B0 - A0 - .25)), f = cl((t - A0) / .3); A(f, () => { okno(60, 150, 960, 210, {}); ic('kirka', 165, 255, 150, -.1, 1); kr(n, 270, 232, 54); kr(Math.round(100 * u) + '%', 960, 232, 54, { a: 'right', col: GR }); polosa3(270, 268, 690, 44, u, GR) }) };
const nazv = (t, a, b) => { if (t < a || t > b) return; A(1 - io(cl((t - b + .25) / .25)), () => { const g = c.createLinearGradient(0, 800, 0, 1300); g.addColorStop(0, 'rgba(15,20,34,0)'); g.addColorStop(1, 'rgba(15,20,34,.72)'); c.fillStyle = g; c.fillRect(0, 800, W, 1120); c.textAlign = 'center'; c.fillStyle = '#fff8e8'; c.font = '900 106px Montserrat7'; c.fillText('Побег Дурслей', 540, 1130); c.font = '700 46px Montserrat7'; c.fillStyle = '#ffd27a'; c.fillText('три настоящих убежища', 540, 1202); c.textAlign = 'left' }) };
const yarl = (t, i, n, s, col) => { const q = CU(i, n); pop(t, q.a + .08, q.b, 330, 120, () => { okno(60, 150, 540, 120, { r: 50, col }); kr(s, 330, 228, 54, { a: 'center', max: 480 }) }) };
const metki = (t, i, s1, s2, n = 0) => { const q = CU(i, n), a = q.a + .10; pop(t, a, q.b, 330, 120, () => { okno(60, 150, 500, 120, { r: 50, col: C_K }); kr(s1, 310, 228, 54, { a: 'center', max: 430 }) }); pop(t, a + .55, q.b, 330, 1080, () => { okno(60, 1010, 560, 120, { r: 50, col: C_S }); kr(s2, 340, 1088, 54, { a: 'center', max: 490 }) }) };
// письмо из Хогвартса: конверт влетает, адрес пишется зелёными чернилами (адреса — из книги)
const konv = (t, a, b, L, o = {}) => { ev('konvert', a); if (t < a || t > b) return; const u = t - a, p = out(u / .42), q = cl((b - t) / .2), y = (o.y ?? 1010) + 520 * (1 - p); A(q, () => { c.translate(540, y + 190); c.rotate(-.05 + .30 * (1 - p) + .008 * Math.sin(t * 2)); c.translate(-540, -(y + 190)); G(() => { ten(60, 30, 'rgba(0,0,0,.55)'); put(90, y, 900, 400, 14); const g = c.createLinearGradient(90, y, 990, y + 400); g.addColorStop(0, '#f6e9c6'); g.addColorStop(1, '#dfc892'); c.fillStyle = g; c.fill() });
  G(() => { c.strokeStyle = 'rgba(120,85,40,.30)'; c.lineWidth = 4; c.beginPath(); c.moveTo(94, y + 396); c.lineTo(430, y + 190); c.moveTo(986, y + 396); c.lineTo(650, y + 190); c.stroke() });
  let n = Math.floor(cl((u - .28) / (o.dl ?? .85)) * L.join('').length); L.forEach((s, i) => { const k = s.slice(0, Math.max(0, n)); n -= s.length; c.font = `600 ${i ? 92 : 104}px Caveat`; c.letterSpacing = '0px'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#0d5a34'; const m = c.measureText(s).width, z = Math.min(1, 640 / m); G(() => { c.translate(150, y + 118 + i * 100); c.scale(z, z); c.fillText(k, 0, 0) }) });
  ic('konvert', 875, y + 95, 170, .12, u, .15) }) };
// маршрут побега: дом → отель → деревня → маяк, за машиной летят письма
const MAR = ['Дом', 'Отель', 'Деревня', 'Маяк'];
const marsh = (t, a, b, p0, p1, icon, o = {}) => pop(t, a, b, 540, 260, u => { const y = o.y ?? 150; okno(50, y, 980, 280, { col: C_S }); const X = q => 140 + 800 * q, v = mixn(p0, p1, io(cl((t - a - .15) / Math.max(.5, b - a - .4)))), Y = y + 150; G(() => { c.lineCap = 'round'; c.lineWidth = 14; c.strokeStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(X(0), Y); c.lineTo(X(1), Y); c.stroke(); c.strokeStyle = GR; c.beginPath(); c.moveTo(X(0), Y); c.lineTo(X(v), Y); c.stroke() });
  MAR.forEach((s, i) => { const q = i / 3, on_ = v >= q - .02; circ(X(q), Y, 20, on_ ? GR : '#fff'); circ(X(q), Y, 10, on_ ? '#a33520' : '#5c6c88'); kr(s, X(q), y + 238, 46, { a: 'center', col: on_ ? GR : '#fff' }) });
  for (let k = 0; k < 4; k++) { const d = v - .085 - .062 * k + .012 * Math.sin(t * 9 + k * 2); if (d > -.04) ic('konvert', X(d), Y - 52 + 20 * Math.sin(t * 7 + k * 1.7), 74, .3 * Math.sin(t * 6 + k), u, .1 + .05 * k) } ic(icon, X(v), Y - 46, 190, .03 * Math.sin(t * 14), u) }, 'marsh');
const OKNA = { h2(t) { vk(t, 'h2', 2, 2, 1080, 'foto', 'Не компьютерная графика', 'Это фото', 'здесь снимали новый сериал', { d: .1 }) },
  p1(t) { nazv(t, CU('p1', 0).a, CU('p1', 0).a + .55); konv(t, CU('p1', 0).a + .62, CU('p1', 1).b, ['Г. Поттеру', 'Чулан под лестницей', 'Тисовая улица, 4'], { dl: 1.1 }); vk(t, 'p1', 2, 2, 1080, 'blender_', 'Новый сериал', 'Письмо № 1', 'дядя его перемолол', { d: .2, col: C_K }) },
  p2(t) { vk(t, 'p2', 0, 0, 1080, 'konvert', 'Писем уже', 'Двадцать четыре', 'в книге их прятали даже в яйца', { d: .5 }); metki(t, 'p2', 'Фильм, 2001', 'Сериал, 2026', 1) },
  p3(t) { marsh(t, CU('p3', 1).a + .05, CU('p3', 2).b, 0, .27, 'avto') },
  w1(t) { metki(t, 'w1', 'Сериал', 'В жизни', 1); yarl(t, 'w1', 2, 'Старая открытка', C_Z) },
  w3(t) { hudS(t, 'w3', 'Трактир', 0, 1) },
  w4(t) { vk(t, 'w4', 1, 1, 1080, 'olovo', 'Реальное фото', 'Шахтёры', 'копали олово, 1890-е', { d: .08, col: C_S }); vk(t, 'w4', 2, 2, 1080, 'kruzhka', 'Без всякой магии', 'Наливали сами', '', { d: -.05 }) },
  w5(t) { vk(t, 'w5', 1, 1, 1080, 'koster', 'Это реальное фото', 'Тот самый очаг', 'по преданию, горит с 1845', { d: .1, col: C_K }); yarl(t, 'w5', 2, 'Фильм, 2005', C_S) },
  w6(t) { konv(t, CU('w6', 1).a + .15, CU('w6', 1).b, ['Г. Поттеру', 'Комната 17', 'Отель «Рейлвью»']) },
  r1(t) { marsh(t, CU('r1', 0).a + .1, CU('r1', 0).b, .333, .46, 'avto'); marsh(t, CU('r1', 2).a, CU('r1', 2).b, .46, .62, 'avto') },
  k1(t) { vk(t, 'k1', 1, 1, 1080, 'yakor', 'Кадр сериала', 'Кэджвит', 'графство Корнуолл', { d: .12, col: C_S }); },
  k2(t) { yarl(t, 'k2', 0, 'Фильм, 2001', C_K); yarl(t, 'k2', 1, 'Кэджвит сейчас', C_S); vk(t, 'k2', 2, 2, 1080, 'cep', 'Против ветра', 'Цепь и камень', 'держат крышу за края', { d: .1 }) },
  k3(t) { hudS(t, 'k3', 'Деревня', 0, 1) },
  k4(t) { vk(t, 'k4', 1, 2, 1080, 'parohod', 'Реальное фото', '«Суэвик»', 'больше 500 человек', { d: .08 }); vk(t, 'k4', 3, 4, 1080, 'vesla', 'Открытые шлюпки', '16 часов на вёслах', '', { d: .05 }) },
  t1(t) { marsh(t, CU('t1', 0).a + .3, CU('t1', 1).b, .667, .72, 'avto'); vk(t, 't1', 3, 3, 1080, 'shlyapa', 'Старое поверье', 'Вода спасёт', 'ведьмы её не пересекают', { d: -.12, col: C_S }) },
  m1(t) { yarl(t, 'm1', 1, 'Фильм, 2001', C_K); metki(t, 'm1', 'Фильм, 2001', 'Сериал, 2026', 2); vkl(t, CU('m1', 3).a + .05, CU('m2', 0).b - .02, 1080, 'yakor', 'Франция', 'Маяк Тевеннек', 'скала с корабля из начала', { col: C_S }) },
  m2(t) { vkl(t, CU('m1', 3).a + .05, CU('m2', 0).b - .02, 1080, 'yakor', 'Франция', 'Маяк Тевеннек', 'скала с корабля из начала', { col: C_S }); vk(t, 'm2', 1, 1, 1130, 'cherep', 'Бретонское поверье', 'Чёрная лодка', '', { d: .4, col: C_S }) },
  m4(t) { hudS(t, 'm4', 'Маяк', 1, 1); yarl(t, 'm4', 2, 'Тисовая улица', C_S); vk(t, 'm4', 3, 3, 1080, 'lyustra', '1875 год', 'Маяк зажгли', '', { d: .02 }) },
  m5(t) { vk(t, 'm5', 1, 1, 1080, 'yakor', 'С 1875 по 1910 год', '23 смотрителя', 'в среднем по полтора года', { d: .04, col: C_K }) },
  m6(t) { vk(t, 'm6', 1, 1, 1130, 'rakushka', 'Скала гудит', 'Как раковина', '', { d: .05 }); yarl(t, 'm6', 2, 'Фильм, 2002', C_K) },
  g1(t) { vk(t, 'g1', 1, 1, 1080, 'kalend', 'День рождения Гарри', '31 июля', 'и самой Роулинг', { d: .12 }); konv(t, CU('g1', 2).a + .12, CU('g1', 2).b, ['Г. Поттеру', 'Пол, Хижина-на-Скале', 'Море'], { dl: .8 }) },
  g3(t) { vk(t, 'g3', 1, 1, 1080, 'zont', 'Старое слово «хагрид»', '«Плохая ночь»', 'так объяснила Роулинг', { d: .03 }); metki(t, 'g3', 'Фильм, 2001', 'Сериал, 2026', 2) },
  q8(t) { const a = CU('q8', 0).a + .5; pop(t, a, CU('q8', 1).b, 540, 1200, u => { okno(60, 1090, 960, 220, {}); kr('До новой стройки', 120, 1175, 54); const n = Math.min(1, (t - a) / (CU('q8', 1).b - a - .5)); kr(Math.floor(1000 * n * n) + ' / 1000', 960, 1175, 48, { a: 'right', col: GR }); polosa3(120, 1215, 840, 46, n * n, GR) }) } };
for (const k of ['poezd', 'zal', 'bank']) for (let i = 0; i < 13; i++) need(`../assets/ik/${k}/${String(i).padStart(2, '0')}.webp`);
const ik3 = (k, x, y, sz, t, u, f0) => { const p = cl((u - .06) / .36); if (p <= 0) return; const f = 6 + 6 * Math.sin(t * 1.5 + f0 - 2.4 * (1 - cl(u / 1.1)) ** 3), q = sz * back(p); G(() => { c.translate(x, y + 6 * Math.sin(t * 2.3 + x)); c.rotate(.4 * (1 - p) ** 3); ten(34, 24, 'rgba(0,0,0,.42)'); c.drawImage(need(`../assets/ik/${k}/${String(Math.round(cl(f, 0, 12))).padStart(2, '0')}.webp`), -q / 2, -q / 2, q, q) }) };
OKNA.q7 = t => { const E = TL.dur + 1;                                              // призыв: карточка на своё слово, потом комментарий печатается сам
  [['poezd', 'Экспресс', 0, 40, C_K, 330], ['zal', 'Большой зал', .34, 380, C_Z, 330], ['bank', 'Гринготтс', .68, 720, C_S, 330]].forEach(([k, n, w, x, al, sz], i) => pop(t, TL.vo.q7[0] + .12 + w, E, x + 160, 420, u => { okno(x, 230, 320, 400, { r: 56, col: al }); ik3(k, x + 160, 378, sz, t, u, i * 2); T(n, x + 160, 590, 54, '#fff', { w: 800, a: 'center', max: 270 }) }));
  pop(t, WW('q7', 'пишите') - .06, E, 540, 730, u => { okno(60, 670, 960, 130, { r: 65, col: '255,255,255' }); const s = 'Строим Гринготтс!', n = Math.floor(cl((u - .25) / .95) * s.length), q = s.slice(0, n) || 'Ваш комментарий'; T(q, 116, 752, 52, n ? '#fff' : SER, { w: 600, ls: -.5 }); if (Math.sin(t * 9) > -.3) { const w = n ? c.measureText(q).width : -22; put(124 + w, 708, 5, 56, 2); c.fillStyle = '#fff'; c.fill() } c.beginPath(); c.arc(950, 735, 44, 0, P2); c.fillStyle = '#2f8dff'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(950, 757); c.lineTo(950, 715); c.moveTo(932, 732); c.lineTo(950, 714); c.lineTo(968, 732); c.stroke() }) };
const UDAR = () => [CU('k4', 2).a, WW('g2', 'бум'), WW('g2', 'бум', 1), CU('m4', 3).a, CU('m5', 2).a];
window.renderFrame = async t => {
  if (!window.OK_) { await Promise.all([...Object.values(I), ...Object.values(PIC)].map(i => i.decode())); await document.fonts.load('900 100px Montserrat7', 'Побег'); await document.fonts.load('700 40px Montserrat7', 'Побег'); await document.fonts.load('600 90px Caveat', 'Поттеру 17'); await document.fonts.ready; window.OK_ = 1 } NOW = t; SNt = -1;
  const q = TL.cuts.find(q => t >= q.a && t < q.b) || (t < TL.cuts[0].b ? TL.cuts[0] : TL.cuts[TL.cuts.length - 1]); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.shadowBlur = 0; if ((q.tr == 'shtor' || q.tr == 'fade' || q.tr == 'myag') && q.n && t - q.a < TR[q.tr]) { await sloi(TL.cuts[q.n - 1], q.a - .01); pred.drawImage(CV, 0, 0) } await sloi(q, t);
  G(() => { for (const a of UDAR()) uh(t, a, 1.2); c.save(); c.translate(W / 2, HH / 2); if (q.i != 'i1') c.scale(1.025, 1.025); c.translate(-W / 2, -HH / 2); pokaz(q, t); c.restore(); if (SLOVA[q.i]) G(() => SLOVA[q.i](t)) });
  if (OKNA[q.i]) G(() => OKNA[q.i](t)); if ((q.i != 'i1' || t > CU('i1', 0).a + 2.2) && !window.BEZ) titry(t); else if (q.i == 'i1' && !window.BEZ && t < q.a + .4) { A(1 - io(cl((t - q.a) / .4)), () => tenCap(q.a - .04)) } };
window.sobyt = async () => { for (const q of TL.cuts) { NOW = q.a + .02; for (const F of [SLOVA, OKNA]) if (F[q.i]) for (const u of [.02, .5]) G(() => F[q.i](q.a + (q.b - q.a) * u)) } return Object.values(EVT) };
