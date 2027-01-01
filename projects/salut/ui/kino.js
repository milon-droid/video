// «Салют»: кадр основы (kadry.py) → слово за предметом → окна-стекло → субтитры
const NET = 1e6, WW = (i, k, n = 0) => { const h = (TL.W[i] || []).filter(([s]) => s.replace(/[.,:!?…]/g, '').startsWith(k)); if (!h[n]) return NET; return h[n][1] - .05 };
const PIC = {}, need = u => { if (!PIC[u]) { PIC[u] = new Image(); PIC[u].src = u } return PIC[u] }, mixn = (a, b, p) => a + (b - a) * p;
const CU = (i, n) => TL.cuts.filter(q => q.i == i)[n], E3 = i => (TL.vo[i] || [0, -1e6])[1], A3 = i => (TL.vo[i] || [1e6])[0];
for (const k of ['raketa', 'snos', 'molniya']) need(`../assets/ik/${k}.webp`);
let PT = {}; const pt = k => PT[k] || [-999, -999];
const KR_ = '#ff8d70', ZL = '#9ff0ae', BL = '#a9d4ff', C_G = '110,230,140';
// слово: за предметом, если у кадра есть маска
const W1 = (a, b, s, y, sz, o = {}) => t => { if (t > a - .1 && t < b) slovo(t, a, b, s, 540, y, sz, { dy: 90, col: GR, ...o }); else ev('slovo', a) };
// окно в одну строку / формула по частям
const chip = (a, b, s, y = 190, o = {}) => t => pop(t, a, b, o.x || 540, y + 60, () => { c.font = '800 58px Onest'; c.letterSpacing = '-2px'; const w = Math.min(960, c.measureText(s).width + 110); c.letterSpacing = '0px'; okno((o.x || 540) - w / 2, y, w, 124, { r: 58, col: o.col }); kr(s, o.x || 540, y + 82, 58, { a: 'center', max: 850, col: o.c }) }, 'metka');
const form = (a, b, y, P, sub, o = {}) => t => pop(t, a, b, 540, y + 140, u => { okno(50, y, 980, sub ? 270 : 210, { col: o.col || C_S }); if (sub) mal(sub, 540, y + 66, { a: 'center', sz: 42, max: 860 }); c.font = '900 104px Onest'; c.letterSpacing = '-3px'; const ws = P.map(p => c.measureText(p[0]).width), T_ = ws.reduce((x, y) => x + y, 0) + 26 * (P.length - 1), k = Math.min(1, 880 / T_); c.letterSpacing = '0px'; let x = 540 - T_ * k / 2; P.forEach(([s, at_, col], i) => { const p = back(cl((t - at_) / .3)); if (t > at_) { ev('cifra', at_); G(() => { c.translate(x + ws[i] * k / 2, y + (sub ? 190 : 140)); c.scale(k * (.7 + .3 * p), k * (.7 + .3 * p)); T(s, 0, 0, 104, col || '#fff', { a: 'center', ls: -3 }) }) } else ev('cifra', at_); x += (ws[i] + 26) * k }) });
// подпись с ниткой к точке предмета
const met = (a, b, k, s, x, y, o = {}) => t => pop(t, a, b, x, y + 50, u => { c.font = '800 54px Onest'; c.letterSpacing = '-1px'; const w = c.measureText(s).width + 84; c.letterSpacing = '0px'; const X = Math.min(1040 - w / 2, Math.max(40 + w / 2, x)), p = out((u - .05) / .3), [px, py] = typeof k == 'string' ? pt(k) : k, Y0 = py > y ? y + 108 : y; if (px > -900 && p > 0) { G(() => { ten(10, 2); ln([[X, Y0], [X + (px - X) * p, Y0 + (py - Y0) * p]], '#fff', 6); circ(X + (px - X) * p, Y0 + (py - Y0) * p, 14, o.c || GOLD, '#fff', 5) }) } okno(X - w / 2, y, w, 108, { r: 52, col: o.col }); kr(s, X, y + 72, 54, { a: 'center', ls: -1, col: o.c }) }, 'metka');
const razmer = (a, b, k1, k2, s, o = {}) => t => { ev('metka', a); if (t < a || t > b) return; const p = out((t - a) / .5), A_ = pt(k1), B_ = pt(k2), q = cl((b - t) / .2), dx = o.dx || 0, dy = o.dy || 0, Kx = x => Math.max(45, Math.min(1035, x + dx)), X0 = Kx(A_[0]), X1 = Kx(B_[0]), Xc = (X0 + X1) / 2, Yc = (A_[1] + B_[1]) / 2 + dy, P = [Xc + (X0 - Xc) * p, Yc + (A_[1] + dy - Yc) * p], Q = [Xc + (X1 - Xc) * p, Yc + (B_[1] + dy - Yc) * p]; A(q, () => { G(() => { ten(10, 2); ln([P, Q], '#fff', 7); const n = Math.atan2(Q[1] - P[1], Q[0] - P[0]) + Math.PI / 2; for (const z of [P, Q]) ln([[z[0] - 24 * Math.cos(n), z[1] - 24 * Math.sin(n)], [z[0] + 24 * Math.cos(n), z[1] + 24 * Math.sin(n)]], '#fff', 7) }); G(() => { ten(26, 5, 'rgba(0,0,0,.7)'); T(s, (P[0] + Q[0]) / 2 + (o.tx || 0), (P[1] + Q[1]) / 2 + (o.ty ?? -36), o.sz || 86, o.c || GR, { a: o.a || 'center' }) }) }) };
const shk = (a, b, y, s0, f, o = {}) => t => pop(t, a, b, 540, y + 100, () => { const [v, s1] = f(t); okno(60, y, 960, 200, { col: o.col }); mal(s0, 116, y + 78, { max: 480 }); kr(s1, 964, y + 88, 84, { a: 'right', col: o.c || GR }); put(116, y + 122, 848, 38, 19); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(); put(116, y + 122, Math.max(38, 848 * cl(v)), 38, 19); c.fillStyle = o.c || GR; c.fill() });
const z1 = x => x.toFixed(1).replace('.', ','), za = (x, a, b) => io(cl((x - a) / (b - a)));
const plit = (a, b, x, y, s1, s2, col, c_) => t => pop(t, a, b, x, y + 130, () => { okno(x - 155, y, 310, 300, { r: 50, col }); T(s1, x, y + 168, 150, c_, { a: 'center' }); mal(s2, x, y + 244, { a: 'center', sz: 46, col: '#fff', max: 260 }) });
const kol = (t, a, b, y, s, v, vs, col, mx, d) => { const p = out((t - a - d) / .9); if (p <= 0) return; mal(s, 110, y, { sz: 46, col: '#fff', max: 560 }); kr(Math.round(vs * p) + ' м', 970, y, 64, { a: 'right', col }); put(110, y + 26, 860, 44, 22); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(); put(110, y + 26, Math.max(44, 860 * v / mx * p), 44, 22); c.fillStyle = col; c.fill() };
const e = (i, n) => CU(i, n) ? CU(i, n).b - .03 : -NET, a_ = (i, n) => CU(i, n) ? CU(i, n).a + .1 : NET;
// счёт футбольными полями: шаги [когда, сколько полей], потом итог в метрах
const polya = (a, b, P, tm, itog, col) => t => pop(t, a, b, 540, 400, () => {
  okno(50, 170, 980, 440, { col: C_Z }); let n = 0; for (const [q, k] of P) if (t > q) n = k; mal(t > tm ? 'это' : '1 секунда звука = 3 поля', 540, 238, { a: 'center', sz: 48, col: '#fff', max: 880 });
  const N_ = P[P.length - 1][1], w = 92, g = 10, x0 = 540 - (N_ * w + (N_ - 1) * g) / 2;
  for (let i = 0; i < N_; i++) { const q = P.find(z => z[1] > i), pr = P[P.indexOf(q) - 1], j = i - (pr ? pr[1] : 0), p = back(cl((t - q[0] - j * .12) / .28)), x = x0 + i * (w + g); ev('cifra', q[0] + j * .12); put(x, 276, w, 148, 12); c.fillStyle = 'rgba(0,0,0,.30)'; c.fill(); if (p > 0) G(() => { c.translate(x + w / 2, 350); c.scale(p, p); put(-w / 2, -74, w, 148, 12); c.fillStyle = '#2fa84f'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; put(-w / 2 + 8, -66, w - 16, 132, 5); c.stroke(); c.beginPath(); c.moveTo(-w / 2 + 8, 0); c.lineTo(w / 2 - 8, 0); c.stroke(); c.beginPath(); c.arc(0, 0, 15, 0, P2); c.stroke(); c.strokeRect(-18, -66, 36, 18); c.strokeRect(-18, 48, 36, 18) }) }
  const u = back(cl((t - tm) / .3)); ev('cifra', tm); if (t > tm) G(() => { c.translate(540, 528); c.scale(.7 + .3 * u, .7 + .3 * u); T(itog, 0, 30, 108, col, { a: 'center', ls: -3, max: 880 }) }); else { const k = String(n); if (n) T(k + (n > 4 ? ' полей' : ' поля'), 540, 552, 84, '#fff', { a: 'center', ls: -2 }) } });
const SLOVA = {
  h1: [W1(A3('h1') + .1, e('h1', 0), 'НОВЫЙ ГОД', 400, 190), ], h2: [],
  a1: [W1(WW('a1', 'Внутри'.toLowerCase()), E3('a1'), 'ВНУТРИ', 420, 260)],
  a4: [W1(WW('a4', 'бах') + .02, WW('a4', 'бах') + .95, 'БАХ!', 760, 420, { dy: 30 })],
  g3: [W1(WW('g3', 'орёт'), E3('g3') + .3, 'ВИУ-ВИУ!', 400, 240, { col: KR_ })],
  g1: [W1(WW('g1', 'орут'), E3('g1') + .2, 'ЗА ЧТО?!', 400, 250)],
  d1: [W1(WW('d1', 'восемь'), E3('d1') + .1, '8 ШТУК', 420, 250)],
};
const ZG = A3('h3') - .05, vs = TL.vsp, zv = TL.vsp + 2.67, hl = TL.hl, hz = TL.hl + 1.63;
const put_ = (a, v, z, T_, n) => shk(a, z + .55, 190, 'Звук в пути', t => { const q = cl((t - v) / (z - v)); return [q, t > z ? 'БУМ!' : z1(n * q) + ' с'] }, { col: C_S });
const OKNA = {
  h1: [chip(a_('h1', 1), e('h1', 1), '@silentpyrotechnics', 190)],
  h2: [chip(a_('h2', 0), e('h2', 0), 'Салют: ? метров', 190), chip(a_('h2', 1), e('h2', 1), 'До Луны: ? метров', 190, { col: C_S }), chip(a_('h2', 2), e('h2', 2), 'Вбок: ? метров', 190, { col: C_K })],
  h3: [t => { const b = e('h3', 0); if (t < ZG || t > b) return; A(Math.min(cl((t - ZG) / .2), cl((b - t) / .15)), () => { shade(0, 900, .55); const p = out((t - ZG) / .4); ten(40, 8, 'rgba(0,0,0,.6)'); T('САЛЮТ', 540, 560 + 60 * (1 - p), 250, grad(380, 560, '#fff', '#ffd98a'), { a: 'center', max: 960 }); T('как это работает', 540, 660 + 60 * (1 - p), 84, '#fff', { a: 'center', w: 700, ls: -2 }) }) }],
  a1: [met(WW('a1', 'звёзды'), E3('a1') + .1, 'zvezdy', 'звёзды', 790, 560)],
  a2: [met(WW('a2', 'разрывной'), WW('a2', 'снизу'), 'razr', 'разрывной заряд', 540, 330, { col: C_K }), met(WW('a2', 'вышибной'), WW('a2', 'фитиль') - .05, 'vysh', 'вышибной заряд', 540, 330, { col: C_K }), met(WW('a2', 'фитиль'), e('a2', 0), 'fit', 'фитиль-замедлитель', 540, 330)],
  a3: [shk(WW('a3', 'вылетает') - .05, E3('a3') + .2, 190, 'Скорость', t => { const q = za(t, WW('a3', 'вылетает'), WW('a3', 'четырёхстах') + .3); return [q, Math.round(400 * q) + ' км/ч'] })],
  a4: [shk(WW('a4', 'пока'), WW('a4', 'бах') - .05, 190, 'До взрыва', t => { const q = cl((t - WW('a4', 'пока')) / (WW('a4', 'бах') - WW('a4', 'пока'))); return [1 - q, z1(6 * (1 - q)) + ' с'] }, { c: KR_ })],
  a5: [plit(WW('a5', 'красный'), E3('a5') + .2, 205, 190, 'Sr', 'стронций', C_K, '#ff8d7a'), plit(WW('a5', 'зелёный'), E3('a5') + .2, 540, 190, 'Ba', 'барий', C_G, ZL), plit(WW('a5', 'синий'), E3('a5') + .2, 875, 190, 'Cu', 'медь', C_S, BL)],
  b1: [chip(WW('b1', 'сорок') - .05, e('b1', 0), 'Ø 40 сантиметров', 190)],
  b2: [met(WW('b2', 'шестьсот') - .2, E3('b2') + .2, 'v640', 'без воздуха: 640 м', 540, 190, { col: C_S }), met(WW('b2', 'триста'), E3('b2') + .2, 'v366', 'с воздухом: 370 м', 540, 1180)],
  b3: [razmer(WW('b3', 'почти') + .35, E3('b3') + .3, 'lev', 'prav', '≈ 384 м', { ty: -400 * 1.0, sz: 120 }), met(WW('b3', 'эйфелева'), E3('b3') + .3, 'verh', 'Эйфелева: 330 м', 540, 1230)],
  g1: [], g2: [chip(WW('g2', 'громкий'), WW('g2', 'бьёт') - .1, 'звук = толчок воздуха', 190, { col: C_S })],
  g3: [met(WW('g3', 'датчик'), WW('g3', 'орёт') - .1, 'dat', 'датчик удара', 540, 420)],
  c1: [chip(WW('c1', 'шар'), WW('c1', 'ракета') - .1, 'шар: один толчок', 190), chip(WW('c1', 'ракета'), E3('c1') + .2, 'ракета: толкает всю дорогу', 1180, { col: C_K })],
  c2: [met(WW('c2', 'держит'), WW('c2', 'без'), 'a', 'с палкой', 330, 250, { c: ZL }), met(WW('c2', 'без'), E3('c2') + .2, 'b', 'без палки', 700, 250, { c: KR_ })],
  c3: [put_(vs + .05, vs, zv, 0, 2.7)],
  c4: [polya(a_('c4', 0) + .05, E3('c4') + .25, [[WW('c4', 'три') - .1, 3], [WW('c4', 'почти'), 6], [WW('c4', 'девять') - .1, 9]], WW('c4', 'девятьсот'), '≈ 900 метров', GR)],
  d1: [chip(WW('d1', 'улетит'), E3('d1') + .2, 'Космос, встречай!', 1180, { col: C_S })],
  d2: [shk(WW('d2', 'ступень'), E3('d2') + .2, 190, 'Вес ракеты', t => { const q = 1 - .78 * cl((t - WW('d2', 'ступень')) / (E3('d2') - WW('d2', 'ступень'))); return [q, Math.round(100 * q) + ' %'] }, { c: ZL, col: C_G })],
  d4: [shk(WW('d4', 'первая'), E3('d4') + .2, 190, 'Высота: 0 м', t => { const q = cl((t - WW('d4', 'первая')) / (E3('d4') - WW('d4', 'первая') - .4)); return [q, z1(9 * q) + ' с'] }, { c: KR_, col: C_K })],
  d5: [chip(a_('d5', 0), e('d5', 0), 'Взлёт!', 190)], d6: [chip(WW('d6', 'поле') - .25, E3('d6') + .15, '…в поле', 190, { col: C_K })],
  d7: [put_(hl + .05, hl, hz, 0, 1.6), polya(a_('d7', 1), E3('d7') + .3, [[WW('d7', 'полторы') - .1, 3], [WW('d7', 'пять'), 5]], WW('d7', 'пятьсот'), '≈ 550 метров', KR_)],
  e1: [t => pop(t, CU('e1', 0).a + .1, CU('e1', 0).b - .05, 540, 360, u => { okno(50, 170, 980, 330, { col: C_Z }); const a = CU('e1', 0).a; kol(t, a, 0, 262, '8 ступеней', 555, 555, KR_, 908, .15); kol(t, a, 0, 408, 'Ракета с палкой', 908, 908, ZL, 908, Math.min(WW('e1', 'проиграли') - a, .8)) }), chip(WW('e1', 'важно'), E3('e1') + .2, 'Важно направление', 190)],
  e2: [form(WW('e2', 'секунды') - .2, e('e2', 0), 170, [['сек', WW('e2', 'секунды')], ['× 340', WW('e2', 'триста') - .1], ['= метры', WW('e2', 'триста') + .35, GR]], 'до молнии'), chip(a_('e2', 0), E3('e2') + .2, 'Дома не повторяй!', 190, { col: C_K, c: KR_ })],
  e3: [...[['raketa', 'Ракета', 'ракету', 20, C_Z], ['snos', 'Снос', 'взрывают', 380, C_K], ['molniya', 'Молния', 'молния', 740, C_S]].map(([k, n, w, x, al]) => t => pop(t, WW('e3', w), TL.dur + 1, x + 160, 420, u => { okno(x, 230, 320, 400, { r: 56, col: al }); const p = back(cl((u - .06) / .36)), q = 300 * p; if (p > 0) G(() => { c.translate(x + 160, 378 + 6 * Math.sin(t * 2.3 + x)); ten(34, 24, 'rgba(0,0,0,.42)'); c.drawImage(need(`../assets/ik/${k}.webp`), -q / 2, -q / 2, q, q) }); T(n, x + 160, 590, 54, '#fff', { w: 800, a: 'center', max: 270 }) })),
    t => pop(t, WW('e3', 'самолёт'), TL.dur + 1, 540, 730, u => { okno(60, 670, 960, 130, { r: 65, col: '255,255,255' }); const s = 'Хочу про молнию!', n = Math.floor(cl((u - .25) / .9) * s.length), q = s.slice(0, n) || 'Ваш комментарий'; T(q, 116, 752, 52, n ? '#fff' : SER, { w: 600, ls: -.5 }); if (Math.sin(t * 9) > -.3) { const w = n ? c.measureText(q).width : -22; put(124 + w, 708, 5, 56, 2); c.fillStyle = '#fff'; c.fill() } c.beginPath(); c.arc(950, 735, 44, 0, P2); c.fillStyle = '#2f8dff'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(950, 757); c.lineTo(950, 715); c.moveTo(932, 732); c.lineTo(950, 714); c.lineTo(968, 732); c.stroke() })],
};
const UDAR = [[CU('h1', 0).a, 1.2], [WW('a3', 'вылетает') - .05, 1.3], [WW('a4', 'бах') + .03, 1.6], [WW('b3', 'почти') + .05, 1.3], [WW('g2', 'бьёт'), 1.2], [hz, 1.2], [zv, 1.6], [TL.cuts.find(q => q.zr && q.i[0] == 'b').a + .5, 1.6]];
const uh = t => { for (const [a, k] of UDAR) { const p = (t - a) / .5; if (p > 0 && p < 1) c.translate(k * 16 * (1 - p) ** 2 * Math.sin(t * 95), k * 14 * (1 - p) ** 2 * Math.cos(t * 80)) } };
const im_ = async (u, hard) => { const i = new Image(); i.src = u; try { await i.decode(); return i } catch (x) { if (hard) throw Error('НЕТ КАДРА ' + u); return null } };
window.renderFrame = async (t, R, P_) => {
  if (!window.OK_) { await Promise.all(Object.values(PIC).map(i => i.decode())); await document.fonts.load('900 100px Onest', 'Салют'); await document.fonts.load('600 40px Onest', 'Abc'); await document.fonts.ready; window.OK_ = 1 } NOW = t; SNt = -1;
  const n = String(Math.min(Math.round(TL.dur * 30) - 1, Math.round(t * 30))).padStart(5, '0'), q = [...TL.cuts].reverse().find(q => t >= q.a - .001) || TL.cuts[0], f = await im_(`${R}/${n}.jpg`, 1); PT = P_ || {}; const sl = SLOVA[q.i], has = q.src.startsWith('3d:'), m = sl && has ? await im_(`${R}/m/${n}.webp`) : null;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.shadowBlur = 0; c.imageSmoothingQuality = 'high';
  G(() => { c.translate(540, 960); c.scale(1.025, 1.025); c.translate(-540, -960); uh(t); c.drawImage(f, 0, 0, W, HH); if (sl) { for (const g of sl) G(() => g(t)); if (m) c.drawImage(m, 0, 0, W, HH) } });
  shade(0, 420, .28); for (const g of OKNA[q.i] || []) G(() => g(t)); if (!window.BEZ) titry(t) };
window.sobyt = () => { for (const i in TL.vo) for (const F of [SLOVA, OKNA]) for (const g of F[i] || []) for (let t = TL.vo[i][0] - .3; t < TL.vo[i][1] + .3; t += .1) { NOW = t; G(() => g(t)) } return Object.values(EVT) };
