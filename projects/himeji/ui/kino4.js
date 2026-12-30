// «Химэдзи»: монтаж из коротких кусков поверх общих помощников baza.js. Кадр → слово → окна → субтитры.
const WW = (i, k, n = 0) => { const h = TL.W[i].filter(([s]) => k.length < 4 ? s.replace(/[.,:!?]/g, '') == k : s.startsWith(k)); if (!h[n]) throw Error('нет слова ' + i + ' ' + k); return h[n][1] };
Object.assign(NAME, Object.fromEntries('Япония Токугава Иэясу Осаке Осаку Осака Хидэёри Химэдзи Накимэ Сэн Белой'.split(' ').flatMap(w => ['', '.', ',', '?', '!'].map(z => [w.toLowerCase() + z, w + z]))));
const PIC = {}, need = u => { if (!PIC[u]) { PIC[u] = new Image(); PIC[u].src = u } return PIC[u] };
for (const q of TL.cuts) if (q.src.startsWith('img:')) need('../' + q.src.slice(4)); for (const k of ['yap.jpg', 'kansai.jpg', 'yap_susha.webp']) need('../assets/karta/' + k);
const LC = {}; const grab = async u => { if (!u) return null; if (LC[u]) return LC[u]; for (const k in LC) delete LC[k]; const im = new Image(); im.src = u; try { await im.decode() } catch { return null } LC[u] = im; return im };
const CV = document.createElement('canvas'); CV.width = W; CV.height = HH; const cv = CV.getContext('2d');
const place = (g, im, z, px, py, bw) => { const s = Math.max(W / im.width, HH / im.height) * z, w = im.width * s, h = im.height * s, x = Math.min(0, Math.max(W - w, W / 2 - px * w)), y = Math.min(0, Math.max(HH - h, HH / 2 - py * h)); g.imageSmoothingQuality = 'high'; if (bw) g.filter = 'grayscale(1) contrast(1.1) brightness(.8)'; g.drawImage(im, x, y, w, h); g.filter = 'none' };
const mixn = (a, b, p) => a + (b - a) * p;
const cam3 = (q, t) => { const p = cl((t - q.a) / (q.b - q.a)), e = p * .72 + io(p) * .28, z = q.z || [1, 1], P = q.p || [[.5, .5], [.5, .5]], an = q.src.startsWith('img:'), sh = an ? .0022 : 0; return [mixn(z[0], z[1], e) + (an ? .012 : 0), mixn(P[0][0], P[1][0], e) + sh * Math.sin(t * 7.3), mixn(P[0][1], P[1][1], e) + sh * Math.cos(t * 5.9)] };

// ---------- карта: рельеф, точки, подписи
const MP = '../assets/karta/', tochka = (x, y, s, col, p, o = {}) => { if (p <= 0) return; G(() => { ten(20, 5, 'rgba(0,0,0,.6)'); circ(x, y, 24 * back(p), '#fff'); circ(x, y, 15 * back(p), col) }); A(cl(p * 2), () => { ten(26, 6, 'rgba(6,14,28,.85)'); T(s, x + (o.dx ?? 0), y + (o.dy ?? -52), o.sz || 96, '#fff', { a: o.a || 'center' }) }) };
const kart0 = (t, q, c0, z0, c1, z1, d, f) => { const p = io(cl((t - q.a) / ((q.b - q.a) * d))), z = Math.exp(Math.log(z0) + (Math.log(z1) - Math.log(z0)) * p) * (1 + .04 * cl((t - q.a) / (q.b - q.a))), mx = mixn(c0[0], c1[0], p), my = mixn(c0[1], c1[1], p), P = ([x, y]) => [540 + (x - mx) * z, 860 + (y - my) * z], B = KR.b1, K = KR.b2, im = (i, B) => { const [x, y] = P(B); c.drawImage(i, x, y, (B[2] - B[0]) * z, (B[3] - B[1]) * z) };
  c.fillStyle = '#1b3f5c'; c.fillRect(0, 0, W, HH); c.imageSmoothingQuality = 'high'; im(PIC[MP + 'yap.jpg'], B); const al = cl((z - 60000) / 40000); if (al > 0) A(al, () => im(PIC[MP + 'kansai.jpg'], K)); f(P, p, z, im); const g = c.createRadialGradient(540, 860, 500, 540, 900, 1300); g.addColorStop(0, 'rgba(6,14,28,0)'); g.addColorStop(1, 'rgba(6,14,28,.6)'); c.fillStyle = g; c.fillRect(0, 0, W, HH) };
const KARTA = {
  karta1(t, q) { const E = KR.t.edo, S_ = KR.t.sek; kart0(t, q, S_, 150000, [.8790, .3945], 44000, .6, (P, p, z, im) => { const u = io(cl((t - q.a - .35) / (q.b - q.a - .6))), [ex, ey] = P(E); A(.62, () => { c.beginPath(); c.arc(ex, ey, 1600 * u, 0, P2); c.clip(); im(PIC[MP + 'yap_susha.webp'], KR.b1) }); tochka(...P(S_), 'Сэкигахара', '#cf432c', 1, { sz: 62, dy: 92 }); tochka(ex, ey, 'Эдо', '#cf432c', (t - q.a - .3) / .3, { sz: 90, dy: -50 }) }) },
  karta2(t, q) { const O = KR.t.osa; kart0(t, q, [.8790, .3945], 44000, [O[0] + .0006, O[1]], 190000, .8, (P, p) => { const [x, y] = P(O), r = (t - q.a) * 1.4 % 1; A(1 - r, () => circ(x, y, 24 + 130 * r, null, '#ffd98a', 9)); tochka(x, y, 'Осака', '#f0a020', (t - q.a - .15) / .3, { sz: 150, dy: -70 }) }) },
  karta3(t, q) { const O = KR.t.osa, H = KR.t.him; kart0(t, q, [O[0] - .0002, O[1]], 210000, [(O[0] + H[0]) / 2, H[1]], 215000, .5, (P) => { const a = P(O), b = P(H), u = io(cl((t - q.a - .3) / .9)), n = 26; tochka(...a, 'Осака', '#f0a020', 1, { sz: 90, dy: 110 }); for (let i = 1; i < n; i++) if (i / n < u) { const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k - 120 * Math.sin(k * Math.PI); G(() => { ten(10, 3); circ(x, y, 9, '#fff') }) } tochka(...b, 'Химэдзи', '#cf432c', (t - q.a - .55) / .3, { sz: 132, dx: 60, dy: -70 }) }) } };
const sloi = async (q, t) => { cv.setTransform(1, 0, 0, 1, 0, 0); cv.globalAlpha = 1;
  if (KARTA[q.src]) { G(() => KARTA[q.src](t, q)); cv.drawImage(c.canvas, 0, 0); return } const [z, px, py] = cam3(q, t); if (q.src.startsWith('img:')) return place(cv, need('../' + q.src.slice(4)), z, px, py, q.bw);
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
const SLOVA = { h1(t) { sl(t, 'h1', 1, 1, 'БЕСКОНЕЧНЫЙ', 400, 170, { d: .05 }); sl(t, 'h1', 1, 1, 'ЗАМОК', 640, 300, { d: .3, sh: 0 }); sl(t, 'h1', 4, 4, 'ВЫХОДА НЕТ', 380, 200, { d: .25, col: KR_ }) },
  h2(t) { sl(t, 'h2', 1, 1, 'ВЕРИШЬ?', 400, 260) },
  m1(t) { sl(t, 'm1', 0, 0, '1600', 440, 400, { d: .1 }); sl(t, 'm1', 2, 2, 'БИТВА', 420, 330, { col: KR_, d: .2 }) },
  m4(t) { sl(t, 'm4', 2, 2, 'ЛОВУШКА', 330, 230, { d: na('m4', 'враг', 2), col: GR }) },
  m5(t) { sl(t, 'm5', 0, 0, 'ХИМЭДЗИ', 400, 240, { d: .02, col: GR }) },
  g1(t) { sl(t, 'g1', 0, 0, 'СНОСИМ!', 420, 260, { d: na('g1', 'сносим', 0), col: KR_ }) },
  b1(t) { sl(t, 'b1', 0, 0, 'КАМЕНЬ', 540, 270, { d: na('b1', 'камень', 0) }); sl(t, 'b1', 2, 2, 'ЗАЛЕЗЕТ', 400, 250, { col: KR_ }); sl(t, 'b1', 3, 3, 'НЕТ', 560, 400, { d: na('b1', 'нет', 3) }) },
  b2(t) { sl(t, 'b2', 0, 0, '2 СТОЛБА', 520, 230, { d: na('b2', 'два', 0) }) },
  b3(t) { sl(t, 'b3', 2, 2, 'ВРЁТ', 420, 380, { d: na('b3', 'врёт', 2), col: KR_ }) },
  b4(t) { sl(t, 'b4', 1, 1, 'БЕЛЫЙ', 520, 300, { d: na('b4', 'белую', 1) }) },
  c1(t) { sl(t, 'c1', 0, 0, 'РЫБЫ?', 520, 300, { d: na('c1', 'рыб', 0), col: GR }) },
  e1(t) { sl(t, 'e1', 0, 0, 'ГОТОВО', 400, 270, { d: .02, col: GR }); sl(t, 'e1', 0, 0, '8 ЛЕТ', 640, 250, { d: na('e1', 'восемь', 0), sh: 0 }) },
  w1(t) { sl(t, 'w1', 0, 0, 'ТЫ ВРАГ', 330, 250, { d: na('w1', 'враг', 0), col: KR_ }) },
  w4(t) { sl(t, 'w4', 0, 0, '84 ВОРОТ', 380, 230, { d: na('w4', 'восемьдесят', 0) }); sl(t, 'w4', 1, 1, '1000 БОЙНИЦ', 380, 180, { d: na('w4', 'тысяча', 1), col: KR_ }) },
  w5(t) { sl(t, 'w5', 0, 0, 'КАМНИ!', 380, 280, { d: na('w5', 'сверху', 0), col: KR_ }) },
  o1(t) { sl(t, 'o1', 0, 0, 'ВОЙНА', 400, 330, { col: KR_ }); sl(t, 'o1', 2, 2, '1615', 380, 380, { d: .1 }) },
  o3(t) { sl(t, 'o3', 0, 0, 'ОСАКА', 340, 300, { d: .1, col: '#ffb080' }) },
  k3(t) { sl(t, 'k3', 0, 0, '1626', 380, 340, { d: .3, col: '#cfe2ff' }) },
  q1(t) { sl(t, 'q1', 0, 0, '0 ШТУРМОВ', 380, 210, { d: na('q1', 'штурма', 0), col: GR }) },
  q2(t) { sl(t, 'q2', 0, 0, '1945', 380, 400, { d: na('q2', 'сорок', 0), col: '#ffb080' }) },
  q4(t) { sl(t, 'q4', 0, 0, 'ДЕМОН', 400, 300, { d: na('q4', 'демон', 0), col: KR_ }); sl(t, 'q4', 1, 1, 'ЛЮДИ', 420, 360, { d: na('q4', 'люди', 1), col: GR }) },
  q8(t) { sl(t, 'q8', 0, 0, '1 ЛАЙК =', 330, 200, { d: .15 }); sl(t, 'q8', 0, 0, '1 КАМЕНЬ', 510, 200, { d: na('q8', 'один', 0, 1), sh: 0, col: GR }) } };
// ---------- окна (иконка нигде не повторяется, кроме счётчика стройки)
const vk = (t, i, n, m, y, icon, s0, s1, s2, o = {}) => vkl(t, CU(i, n).a + (o.d ?? .18), CU(i, m).b - .02, y, icon, s0, s1, s2 || '', o);
const polosa3 = (x, y, w, h, v, col) => { put(x, y, w, h, h / 2); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(); put(x, y, Math.max(h, w * v), h, h / 2); c.fillStyle = col; c.fill() };
const hudS = (t, i, v0, v1, k) => { const Q = TL.cuts.filter(q => q.i == i), n = Q.findIndex(q => t >= q.a && t < q.b); if (n < 0 || k && !k.includes(n)) return; const v = v0 + (v1 - v0) * cl((t - Q[0].a) / (Q[Q.length - 1].b - Q[0].a)), f = i == 'b1' ? cl((t - Q[0].a) / .3) : 1; A(f, () => { okno(60, 150, 960, 190, {}); ic('kirka', 165, 245, 140, -.1, 1); kr('Построено', 270, 235, 54); kr(Math.round(v) + '%', 960, 235, 54, { a: 'right', col: GR }); polosa3(270, 265, 690, 38, v / 100, GR) }) };
const dve = (t, a, b, y, A1, A2, o = {}) => pop(t, a, b, 540, y + 200, u => { okno(60, y, 960, 400, { col: o.col }); [[A1, a + .15, 'rgba(255,255,255,.85)'], [A2, o.t2 ?? a + .6, GR]].forEach(([[s, v, k], q, col], i) => { if (t > q) A(cl((t - q) / .2), () => { const Y = y + 95 + i * 175; kr(s, 120, Y, 54); kr(v, 960, Y, 54, { a: 'right', col: i ? GR : '#fff' }); polosa3(120, Y + 27, 840, 46, k * out((t - q) / .7), col) }) }) });
const nazv = (t, a, b) => { if (t < a || t > b) return; A(1 - io(cl((t - b + .25) / .25)), () => { const g = c.createLinearGradient(0, 800, 0, 1300); g.addColorStop(0, 'rgba(15,20,34,0)'); g.addColorStop(1, 'rgba(15,20,34,.72)'); c.fillStyle = g; c.fillRect(0, 800, W, 1120); c.textAlign = 'center'; c.fillStyle = '#fff8e8'; c.font = '900 128px Montserrat7'; c.fillText('Химэдзи', 540, 1130); c.font = '700 46px Montserrat7'; c.fillStyle = '#ffd27a'; c.fillText('замок, который путает врага', 540, 1202); c.textAlign = 'left' }) };
const OKNA = { h2(t) { vk(t, 'h2', 1, 1, 1080, 'foto', 'Это реальное фото', 'Замок Химэдзи', 'Япония, стоит до сих пор', { d: .1 }) },
  m1(t) { nazv(t, CU('m1', 0).a, CU('m1', 0).a + .55); vk(t, 'm1', 1, 1, 1080, 'mechi', 'Старинная ширма', 'Сэкигахара', 'битва за всю Японию', { col: C_K, d: .1 }) },
  m2(t) { vk(t, 'm2', 0, 0, 1080, 'kabuto', 'Победитель', 'Токугава Иэясу', 'через 3 года станет сёгуном', { d: .15 }) },
  m3(t) { vk(t, 'm3', 1, 1, 1080, 'veer', 'Наследник', 'Хидэёри', 'портрет, где он уже взрослый', { col: C_S, d: .1 }) },
  m4(t) { vk(t, 'm4', 1, 1, 1080, 'tori', 'Зять Иэясу', 'Икэда Тэрумаса', '', { d: .1 }) },
  g1(t) { vk(t, 'g1', 0, 0, 1130, 'bashnya', 'Старый замок', '3 этажа', '', { d: .1 }) },
  b1(t) { hudS(t, 'b1', 0, 25, [0, 1, 3]) },
  b2(t) { hudS(t, 'b2', 25, 50); vk(t, 'b2', 0, 0, 1080, 'brevno', 'Каждый столб', '25 метров', '', { d: na('b2', 'восьми', 0), col: C_S }) },
  b3(t) { hudS(t, 'b3', 50, 68, [1]); dve(t, CU('b3', 0).a + .2, CU('b3', 1).b, 1010, ['Снаружи', '5 этажей', 5 / 7], ['Внутри', '7 этажей', 1], { t2: WW('b3', 'внутри') - .05 }) },
  b4(t) { hudS(t, 'b4', 68, 88, [1]); vk(t, 'b4', 0, 0, 1080, 'ogon', 'Внутри', 'Сплошное дерево', '', { col: C_K, d: .1 }) },
  c1(t) { hudS(t, 'c1', 88, 100, [0]); vk(t, 'c1', 1, 1, 1080, 'ryba', 'Сятихоко', 'Рыба с головой тигра', '', { d: .1 }) },
  e1(t) { vk(t, 'e1', 1, 1, 1080, 'caplya', 'Прозвище', 'Белая цапля', '', { d: na('e1', 'белой', 1) }) },
  w2(t) { dve(t, WW('w2', 'башня') - .1, CU('w2', 0).b, 1010, ['По прямой', '130 метров', .4], ['По дороге', '325 метров', 1], { col: C_K }) },
  w3(t) { vk(t, 'w3', 0, 0, 1080, 'biwa', 'Демон с лютней', 'Накимэ', 'ударит по струнам, и всё едет', { col: C_K, d: .15 }) },
  w5(t) { vk(t, 'w5', 0, 0, 1130, 'kamen', 'Люк над стеной', 'Для камней', '', { d: .15 }) },
  o1(t) { vk(t, 'o1', 2, 2, 1080, 'flag', 'Ширма 17 века', 'Осада Осаки', '', { col: C_K, d: .15 }) },
  o2(t) { vk(t, 'o2', 0, 0, 1080, 'cvetok', 'Внучка Иэясу', 'Принцесса Сэн', 'её настоящий портрет', { d: .15 }) },
  k1(t) { vk(t, 'k1', 0, 0, 1080, 'zont', '1616 год', 'Новая свадьба', 'муж: Хонда Тададоки', { d: .3 }) },
  k2(t) { vk(t, 'k2', 0, 0, 1080, 'fonar', 'Это реальное фото', 'Коридоры замка', '', { col: C_S, d: .1 }) },
  k3(t) { vk(t, 'k3', 1, 1, 1080, 'svecha', 'Гравюра 19 века', 'Сэн', 'вдова во второй раз, ей 29', { col: C_S, d: .1 }) },
  q2(t) { vk(t, 'q2', 1, 1, 1080, 'samolet', 'Фото военных лет', 'Замок спрятали', 'под маскировочной сетью', { col: C_S, d: .1 }) },
  q3(t) { vk(t, 'q3', 0, 0, 1080, 'molot', 'Большой ремонт', '1956–1964', '', { d: .3 }) },
  q8(t) { const a = CU('q8', 0).a + .5; pop(t, a, CU('q8', 1).b, 540, 1200, u => { okno(60, 1090, 960, 220, {}); kr('До новой стройки', 120, 1175, 54); const n = Math.min(1, (t - a) / (CU('q8', 1).b - a - .5)); kr(Math.floor(1000 * n * n) + ' / 1000', 960, 1175, 48, { a: 'right', col: GR }); polosa3(120, 1215, 840, 46, n * n, GR) }) } };
for (const k of ['tadzh', 'parf', 'stoun']) for (let i = 0; i < 13; i++) need(`../assets/ik/${k}/${String(i).padStart(2, '0')}.webp`);
const ik3 = (k, x, y, sz, t, u, f0) => { const p = cl((u - .06) / .36); if (p <= 0) return; const f = 6 + 6 * Math.sin(t * 1.5 + f0 - 2.4 * (1 - cl(u / 1.1)) ** 3), q = sz * back(p); G(() => { c.translate(x, y + 6 * Math.sin(t * 2.3 + x)); c.rotate(.4 * (1 - p) ** 3); ten(34, 24, 'rgba(0,0,0,.42)'); c.drawImage(need(`../assets/ik/${k}/${String(Math.round(cl(f, 0, 12))).padStart(2, '0')}.webp`), -q / 2, -q / 2, q, q) }) };
OKNA.q7 = t => { const E = TL.dur + 1;                                              // призыв: карточка на своё слово, потом комментарий печатается сам
  [['tadzh', 'Тадж-Махал', 0, 40, C_Z, 330], ['parf', 'Парфенон', .34, 380, C_K, 340], ['stoun', 'Стоунхендж', .68, 720, C_S, 360]].forEach(([k, n, w, x, al, sz], i) => pop(t, TL.vo.q7[0] + .12 + w, E, x + 160, 420, u => { okno(x, 230, 320, 400, { r: 56, col: al }); ik3(k, x + 160, 378, sz, t, u, i * 2); T(n, x + 160, 590, 54, '#fff', { w: 800, a: 'center', max: 270 }) }));
  pop(t, WW('q7', 'пишите') - .06, E, 540, 730, u => { okno(60, 670, 960, 130, { r: 65, col: '255,255,255' }); const s = 'Строим Парфенон!', n = Math.floor(cl((u - .25) / .95) * s.length), q = s.slice(0, n) || 'Ваш комментарий'; T(q, 116, 752, 52, n ? '#fff' : SER, { w: 600, ls: -.5 }); if (Math.sin(t * 9) > -.3) { const w = n ? c.measureText(q).width : -22; put(124 + w, 708, 5, 56, 2); c.fillStyle = '#fff'; c.fill() } c.beginPath(); c.arc(950, 735, 44, 0, P2); c.fillStyle = '#2f8dff'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(950, 757); c.lineTo(950, 715); c.moveTo(932, 732); c.lineTo(950, 714); c.lineTo(968, 732); c.stroke() }) };
const UDAR = () => [CU('g1', 0).a + na('g1', 'сносим', 0) + .08, CU('o3', 0).a, CU('q2', 0).a];
window.renderFrame = async t => {
  if (!window.OK_) { await Promise.all([...Object.values(I), ...Object.values(PIC)].map(i => i.decode())); await document.fonts.load('900 100px Montserrat7', 'Химэдзи'); await document.fonts.load('700 40px Montserrat7', 'Химэдзи'); await document.fonts.ready; window.OK_ = 1 } NOW = t; SNt = -1;
  const q = TL.cuts.find(q => t >= q.a && t < q.b) || (t < TL.cuts[0].b ? TL.cuts[0] : TL.cuts[TL.cuts.length - 1]); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.shadowBlur = 0; if ((q.tr == 'shtor' || q.tr == 'fade' || q.tr == 'myag') && q.n && t - q.a < TR[q.tr]) { await sloi(TL.cuts[q.n - 1], q.a - .01); pred.drawImage(CV, 0, 0) } await sloi(q, t);
  G(() => { for (const a of UDAR()) uh(t, a, 1.2); c.save(); c.translate(W / 2, HH / 2); if (q.i != 'i1') c.scale(1.025, 1.025); c.translate(-W / 2, -HH / 2); pokaz(q, t); c.restore(); if (SLOVA[q.i]) G(() => SLOVA[q.i](t)) });
  if (q.i == 'q5') { const im = await grab(CFG3.kadr('vm', (t - q.a) / (q.b - q.a))); if (im) { shade(0, 760, .3); c.drawImage(im, 0, 0, W, HH) } }
  const kq = TL.vo.q6[0] - .1; if (q.i == 'q5' && t > kq && t < kq + .3) shade(HH, 1240, .5 * (1 - (t - kq) / .3));
  if (OKNA[q.i]) G(() => OKNA[q.i](t)); if (!(q.i == 'q5' && t > kq) && (q.i != 'i1' || t > CU('i1', 0).a + 2.2) && !window.BEZ) titry(t) };
window.sobyt = async () => { for (const q of TL.cuts) { NOW = q.a + .02; for (const F of [SLOVA, OKNA]) if (F[q.i]) for (const u of [.02, .5]) G(() => F[q.i](q.a + (q.b - q.a) * u)) } return Object.values(EVT) };
