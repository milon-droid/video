// Интерфейс v2 «слово в сцене + стеклянное окно + живые 3D-предметы». Рисуем поверх кадра: кадр → слово → то, что перед словом (маска) → окна → подпись.
// window.CFG = {baza(t) → url, maska(t) → url|null, st: 1..5}. Вариант 1 — фильм; 2–5 — stili.js
const W = 1080, HH = 1920, c = document.getElementById('c').getContext('2d'), S = TL.shot, V = TL.vo, X = TL.w, P2 = Math.PI * 2;
const GR = '#ffd98a', KR = '#ff8f7a', ZL = '#8df0b4', SER = 'rgba(255,255,255,.84)', C_Z = '255,205,110', C_S = '120,175,255', C_K = '255,80,60', C_G = '90,230,150';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), io = x => { x = cl(x); return x * x * (3 - 2 * x) }, out = x => 1 - (1 - cl(x)) ** 3, back = x => { x = cl(x); return 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2 };
const num = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const G = f => { c.save(); f(); c.restore() }, A = (a, f) => { if (a > .003) G(() => { c.globalAlpha *= cl(a); f() }) }, ten = (b, y, col = 'rgba(0,0,0,.45)') => { c.shadowColor = col; c.shadowBlur = b; c.shadowOffsetY = y };
const grad = (y0, y1, a, b, x0 = 0, x1 = 0) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g }, put = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)) };
const fon = (x, y, w, h, r, col) => { put(x, y, w, h, r); c.fillStyle = col; c.fill() }, circ = (x, y, r, col, st, lw = 6) => { c.beginPath(); c.arc(x, y, r, 0, P2); if (col) { c.fillStyle = col; c.fill() } if (st) { c.strokeStyle = st; c.lineWidth = lw; c.stroke() } };
const ln = (P, col, w, p = 1) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; let R = 0; const Q = P.slice(1).map((q, i) => { const d = Math.hypot(q[0] - P[i][0], q[1] - P[i][1]); R += d; return d }); R *= p; c.beginPath(); c.moveTo(...P[0]); for (let i = 0; i < Q.length && R > 0; i++) { const k = Math.min(1, R / Q[i]); c.lineTo(P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k); R -= Q[i] } c.stroke() };
const T = (s, x, y, sz, col = '#fff', o = {}) => { let q = sz, ls = o.ls ?? -sz * .035; const set = () => { c.font = `${o.w || 900} ${q}px Onest`; c.letterSpacing = ls + 'px' }; set(); if (o.max) { const m = c.measureText(s).width; if (m > o.max) { ls *= o.max / m; q *= o.max / m; set() } } c.textAlign = o.a || 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = col; c.fillText(s, x, y); const w = c.measureText(s).width; c.letterSpacing = '0px'; return w };
const mal = (s, x, y, o = {}) => T(s, x, y, o.sz || 42, o.col || SER, { w: 600, ls: 0, ...o }), kr = (s, x, y, sz, o = {}) => T(s, x, y, sz, o.col || '#fff', { w: 800, ...o });
// ---------- живые предметы: 13 кадров поворота туда-обратно
const I = {}; for (const k of 'ben piz kol ferma detal fura kniga bashnya zakl bolt kruas baur chash golub yurta mon pesok remen znak pin kal kvadr treug molot gelik lom tvb pasport kaplya palma kacheli dom korona'.split(' ')) I[k] = Array.from({ length: 13 }, (_, i) => { const m = new Image(); m.src = `../assets/ik/${k}/${String(i).padStart(2, '0')}.webp`; return m });
let NOW = 0; const ik = (k, x, y, sz, o = {}) => { const u = o.u ?? 9, d = o.d ?? .08, p = (u - d) / .36; if (p <= 0) return; const f = 6 + 6 * Math.sin((NOW * (o.v || 1.5) + (o.f || 0)) + (1 - out((u - d) / 1.1)) * -2.4), im = I[k][Math.round(cl(f, 0, 12))], q = sz * back(p); G(() => { c.translate(x, y + 6 * Math.sin(NOW * 2.3 + x)); c.rotate((o.r || 0) + .4 * (1 - out(p))); ten(34, 24, o.ten || 'rgba(0,0,0,.42)'); c.drawImage(im, -q / 2, -q / 2, q, q); }) };
// ---------- стекло
const SN = document.createElement('canvas'); SN.width = 180; SN.height = 320; const sn = SN.getContext('2d'); let SNt = -1;
const snap = () => { if (SNt === NOW) return; SNt = NOW; sn.filter = 'blur(5px) saturate(1.5)'; sn.drawImage(c.canvas, -6, -10, 192, 340) };
const glass = (x, y, w, h, r, tint = 'rgba(14,20,32,.46)', al = C_Z) => { snap(); G(() => { ten(70, 30, 'rgba(0,0,0,.45)'); fon(x, y, w, h, r, 'rgba(0,0,0,.25)') });
  G(() => { const M = c.getTransform(); put(x, y, w, h, r); c.clip(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(SN, 0, 0, W, HH); c.setTransform(M); c.fillStyle = tint; c.fillRect(x, y, w, h); c.fillStyle = grad(y, y + h, `rgba(${al},.32)`, `rgba(${al},0)`, x, x + w * .55); c.fillRect(x, y, w, h); c.fillStyle = grad(y, y + h, 'rgba(255,255,255,.20)', 'rgba(255,255,255,.02)', x, x + w * .3); c.fillRect(x, y, w, h) });
  G(() => { put(x + 1.5, y + 1.5, w - 3, h - 3, r); c.strokeStyle = grad(y, y + h, 'rgba(255,255,255,.95)', 'rgba(255,255,255,.20)', x, x + w * .4); c.lineWidth = 3.5; c.stroke(); put(x + 9, y + 9, w - 18, h - 18, r - 9); c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = 10; c.stroke() }) };
// ---------- движение: журнал появлений идёт в звук (src/sobytia.js)
const EVT = {}, ev = (k, a) => { EVT[k + a.toFixed(2)] = [k, +a.toFixed(3)] };
const pop = (t, a, b, cx, cy, f, z = 'okno') => { ev(z, a); if (t < a || t > b) return; const p = (t - a) / .36, q = cl((b - t) / .14); A(cl(p * 2.6) * q, () => { c.translate(cx, cy + 90 * (1 - back(p)) - 30 * (1 - q)); c.transform(1, .06 * (1 - back(p)), 0, 1, 0, 0); const s = (.7 + .3 * back(p)) * (.94 + .06 * q); c.scale(s, s); c.translate(-cx, -cy); f(t - a) }) };
const slovo = (t, a, b, s, x, y, sz, o = {}) => { ev('slovo', a); if (t < a || t > b) return; const p = out((t - a) / .42), q = cl((b - t) / .14); A(cl((t - a) / .12) * q, () => { ten(50, 10, 'rgba(10,25,50,.42)'); T(s, x, y + (o.dy ?? 170) * (1 - p) + 4 * Math.sin(t * 1.3), sz * (1 + .025 * cl((t - a) / 3)), grad(y - sz * .75, y, o.c0 || '#fff', o.col || '#ffe3a8'), { a: 'center', max: 990, ...o }) }) };
const metka = (t, a, b, k, s, s2, x, y, px, py) => pop(t, a, b, x + 160, y + 52, u => { c.font = '700 50px Onest'; c.letterSpacing = '-1px'; const w1 = c.measureText(s).width, w2 = s2 ? c.measureText(s2).width + 22 : 0, L = k ? 124 : 44, w = w1 + w2 + L + 42, p = out((u - .08) / .3); c.letterSpacing = '0px'; if (p > 0) G(() => { ten(8, 2); const X0 = x + w / 2, Y0 = y + (py > y ? 104 : 0); ln([[X0, Y0], [X0 + (px - X0) * p, Y0 + (py - Y0) * p]], '#fff', 6); circ(X0 + (px - X0) * p, Y0 + (py - Y0) * p, 15, '#ffc24a', '#fff', 6) }); glass(x, y, w, 104, 52); if (k) ik(k, x + 56, y + 44, 170, { u }); T(s, x + L, y + 70, 50, '#fff', { w: 700, ls: -1 }); if (s2) T(s2, x + L + 22 + w1, y + 70, 50, GR, { w: 700, ls: -1 }) }, 'metka');
// обычное окно: предмет торчит наружу, мелкая строка, крупная, третья
const okno = (t, a, b, y, k, s0, s1, s2, o = {}) => pop(t, a, b, 540, y + 125, u => { const h = s2 ? 268 : 216, R = o.r; glass(60, y, 960, h, 64, o.tint, o.al); if (o.f) o.f(u, y, h); if (k) ik(k, R ? 885 : 196, y + h * .44, o.sz || 400, { u, r: o.rot ?? (R ? .06 : -.06) }); const x = R || !k ? 116 : 404, m = o.max || (!k ? 850 : R ? 600 : 570); mal(typeof s0 == 'function' ? s0(u) : s0, x, y + 80, { max: m }); kr(typeof s1 == 'function' ? s1(u) : s1, x - 3, y + 164, o.s1 || 86, { max: m }); if (s2) T(typeof s2 == 'function' ? s2(u) : s2, x, y + 222, 46, o.c2 || GR, { w: 600, ls: 0, max: m }) }, o.z);
const dva = (t, a, a2, b, y, h, L, R) => [[60, a, L], [555, a2, R]].forEach(([x, q, o]) => pop(t, q, b, x + 232, y + h / 2, u => { glass(x, y, 465, h, 58, o.tint, o.al); o.f(u, x, y, 465, h) }));
const shade = (y0, y1, a) => { c.fillStyle = grad(y0, y1, `rgba(8,14,24,${a})`, 'rgba(8,14,24,0)'); c.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)) };
const galka = (x, y, s, p, ok = true) => G(() => { ten(14, 6); circ(x, y, 40 * s * back(p * 1.2), ok ? '#2fbf71' : '#f0503c', '#fff', 6); if (p > .3) ok ? ln([[x - 17 * s, y + 1 * s], [x - 5 * s, y + 14 * s], [x + 19 * s, y - 14 * s]], '#fff', 9 * s, (p - .3) / .5) : (ln([[x - 14 * s, y - 14 * s], [x + 14 * s, y + 14 * s]], '#fff', 9 * s, (p - .3) / .3), ln([[x + 14 * s, y - 14 * s], [x - 14 * s, y + 14 * s]], '#fff', 9 * s, (p - .5) / .3)) });
// ---------- подпись: слова загораются вместе с голосом
const CY = { f_eif: 1580, f_lib: 1580, f_arka: 1510, f_lesa: 1560, f_rab: 1600, f_lus: 1655, n_kafe: 1330, n_instr: 1560, m_nemoe: 1310, m_karta: 1640, c_vopros: 1620, c_zhitel: 1620 };
const podpis = (t, y0) => { const q = TL.caps.find(p => t >= p.a && t < p.b); if (!q) return; const k = Object.keys(S).find(k => t < S[k][1]), y = y0 || CY[k] || 1470, sz = 80; c.font = `800 ${sz}px Onest`; c.letterSpacing = '-2px'; const Wd = q.w.map(w => c.measureText(w[0]).width), sp = 22, tot = Wd.reduce((a, b) => a + b, 0) + sp * (Wd.length - 1), z = Math.min(1, 980 / tot); c.letterSpacing = '0px'; let x = 540 - tot * z / 2; const e = out((t - q.a) / .14);
  q.w.forEach(([w, a], i) => { const on = t >= a - .04, p = out((t - a + .04) / .14); A(e, () => { ten(20, 5, 'rgba(0,0,0,.75)'); G(() => { c.translate(x + Wd[i] * z / 2, y - 8 * Math.sin(p * 3.14)); T(w, 0, 0, sz * z, on ? '#fff' : 'rgba(255,255,255,.55)', { w: 800, ls: -2 * z, a: 'center' }) }) }); x += (Wd[i] + sp) * z }) };
// ---------- капсула «день N из 60»
const DAY = [[S.s_nomer[0], 1], [S.s_kran[1], 14], [S.d_pust[1], 27], [S.a_rasshir[1], 28], [S.f_lesa[1], 33], [S.p_perekos[1], 35], [S.p_dyuny[1], 36], [S.e_poyas[1], 38], [S.z_bolt[1], 41], [S.g_yarus[1], 58], [V.v1[0] + .1, 59], [V.o1[0] - .05, 59], [V.o1[0], 60]];
const day = t => { let v = 1; for (let i = 1; i < DAY.length; i++) { const [a, x] = DAY[i - 1], [b, y] = DAY[i]; if (t >= a) v = x + (y - x) * cl((t - a) / Math.max(b - a, .01)) } return Math.floor(v + 1e-6) };
const kapsula = t => { if (PL(t)[0] == 'f') return; const a = S.s_nomer[0] + .1, b = S.o_stoit[1] - .1; ev('metka', a); if (t < a || t > b) return; const p = back((t - a) / .4), q = cl((b - t) / .2), d = day(t), red = t > S.v_idet[0] && t < S.v_skvoz[1]; A(q, () => { c.translate(540, 112 - 160 * (1 - p)); glass(-215, -46, 430, 92, 46, red ? 'rgba(150,20,10,.55)' : undefined, red ? C_K : C_S); const w = T('День', -180, 18, 46, SER, { w: 600, ls: 0 }); const w2 = T(d + '', -180 + w + 14, 20, 58, '#fff', { w: 800 }); T('из 60', 180, 18, 42, SER, { w: 500, ls: 0, a: 'right' }); G(() => { put(-190, 34, 380, 7, 4); c.clip(); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-190, 34, 380, 7); c.fillStyle = red ? KR : '#ffc24a'; c.fillRect(-190, 34, 380 * d / 60, 7) }) }) };
// ---------- фильм
const s0 = k => S[k][0], s1 = k => S[k][1], at = (k, q) => S[k][0] + q * (S[k][1] - S[k][0]);
const uved = (t, a, b, y, k, app, s, s2, tm = 'сейчас', al = C_S) => pop(t, a, b, 540, y + 100, u => { glass(50, y, 980, s2 ? 236 : 190, 60, 'rgba(20,26,40,.40)', al); G(() => { ten(16, 6); fon(84, y + 36, 118, 118, 30, '#fff') }); ik(k, 143, y + 92, 170, { u }); mal(app, 236, y + 72, { sz: 38 }); mal(tm, 990, y + 72, { sz: 34, a: 'right', w: 500 }); kr(s, 234, y + 138, 60, { max: 750, w: 700 }); if (s2) mal(s2, 236, y + 196, { sz: 44, max: 740 }) }, 'uved');
// когда звучит слово: сл('n2', 'Я')
const sl = (i, k) => { for (const p of TL.caps) for (const [x, a] of p.w) if (a >= V[i][0] - .02 && a <= V[i][1] && x.toLowerCase().startsWith(k.toLowerCase())) return a; console.log('НЕТ слова', i, k); return V[i][0] };
Object.assign(X, { lus: sl('hl', 'Люстиг'), lis: sl('s1', 'Лишних'), nom: sl('s1', 'номер'), dva: sl('hl', 'дважды'), met: sl('hl', 'металлолом'), zhe: sl('d1', 'Железа'), det: sl('d1', 'Деталей'), f365: sl('d1', '365'), fra: sl('d1', 'французском'), geu: sl('ef1', 'Инженер'), svo: sl('ef2', 'статуи'), avt: sl('k1', 'автобусе'), kva: sl('k4', 'Квадрат'), slo: sl('k4', 'сложится'), tre: sl('k4', 'Треугольник'), vet: sl('k5', 'ветер'), nak: sl('p1', 'наклонены'), les: sl('p1', 'леса'), odn: sl('p2', 'одна'), pya: sl('p2', '5'), pes: sl('p3', 'песком'), vyp: sl('p3', 'Выпустил'), t41: sl('z1', '41'), bol: sl('z2', 'болты'), sto60: sl('o1', 'стоит'), m330: sl('i1', '330'), zhar: sl('i1', 'жаре'), c15: sl('i1', '15'), gde: sl('c2', 'где'), c365: sl('c3', '365'), pov: sl('c5', 'Повесили'), pes2: sl('c4', 'песок'), ben: sl('e1x', 'Биг-Бен'), piz: sl('e1x', 'Пизу'), zda: sl('e1x', 'здание'), otp: sl('e1x', 'Пишите'), pish: sl('b4', 'Пишите'), dost: sl('b4', 'достопримечательности') });
function slova(t) {                                                             // за предметами
  slovo(t, X.pik0 - .03, X.pik1 + .35, 'ПИИИП', 540, 520, 340, { col: '#ff5a42', c0: '#ffe0d8', dy: 0 });
  slovo(t, X.otk - .1, s1('h_dver'), 'ОТКРЫТО', 540, 430, 260, { col: '#a8f0c0' });
  slovo(t, s0('m_vadi') + .1, s1('m_vadi'), 'НИЧЬЯ', 540, 560, 330);
  slovo(t, X.sto - .05, s1('g_plosh'), 'СТОП', 540, 520, 380, { col: '#ff5a42', c0: '#ffe0d8' });
  slovo(t, X.ukr - .12, s1('n_kafe'), 'УКРАЛИ', 540, 520, 300, { col: '#ffd27a' });
  slovo(t, Math.max(X.f365 - .35, s0('n_365') + .02), s1('n_365'), '365', 540, 600, 520, { col: '#ffb0a0' });
  slovo(t, s0('f_eif') + .06, s1('f_eif'), 'ЭЙФЕЛЬ', 540, 520, 330, { col: '#ffe3a8' });
  slovo(t, s0('f_lib') + .06, s1('f_lib'), 'СВОБОДА', 540, 480, 290, { col: '#ffe3a8' });
  slovo(t, s0('f_lesa') + .06, s1('f_lesa'), '1887', 540, 470, 400, { col: '#f0dcb4' });
  slovo(t, s0('n_tabun') + .25, s1('d_pust') - .2, '4 000 КМ', 540, 440, 260);
  slovo(t, X.odn, s1('p_perekos'), '+5 СМ', 540, 690, 330, { col: '#ff8a72' });
  slovo(t, X.sto60 - .1, s1('o_stoit'), 'СТОИТ', 540, 560, 330, { col: '#a8f0c0' });
  slovo(t, X.dva - .05, s1('f_lus'), 'ПРОДАНО', 540, 360, 280, { col: '#ff9c86' });
  slovo(t, X.vet - .05, s1('k_veter'), 'ВЕТЕР', 540, 560, 340, { col: '#bfe0ff' });
  slovo(t, X.c365 - .1, s1('c_fury'), '365 ФУР', 540, 480, 280, { col: '#ffb0a0' });
}
// ---------- архивные вставки: фон из фото, вырезанный человек перед словом, медленный наезд
const AF = {}; for (const k of 'd1 d2 k2 k3 k5 k7 arc arc3 kva rab libc eif_v libc_v lus6'.split(' ')) { const m = new Image(); m.src = `../assets/arh/${k}.webp`; AF[k] = m }
const cov = (i, o = {}) => { const s = Math.max(W / i.width, HH / i.height) * (o.k || 1), w = i.width * s, h = i.height * s; G(() => { c.filter = o.f || 'none'; c.drawImage(i, (W - w) * (o.x ?? .5), (HH - h) * (o.y ?? .5), w, h) }) };
const vyr = (i, x, y, h) => { const w = i.width / i.height * h; G(() => { ten(60, 20, 'rgba(0,0,0,.5)'); c.drawImage(i, x - w / 2, y - h, w, h) }) };
const dol = (t, k) => cl((t - S[k][0]) / (S[k][1] - S[k][0])), zern = (t, a = .10) => G(() => { c.globalAlpha = a; for (let i = 0; i < 26; i++) { const r = Math.sin((Math.floor(t * 15) + 1) * (i + 3) * 12.9898) * 43758.5453, q = r - Math.floor(r); fon((q * 7919) % W, ((q * 104729) % HH), 2 + q * 3, 2 + q * 5, 2, '#fff') } });
const BL = 'sepia(.45) brightness(.60) blur(6px)', AFON = {                          // план → фон (u — доля плана)
  f_eif: (u, t) => { cov(AF.d2, { k: 1.25 + .06 * u, f: BL }); shade(0, 700, .35) },
  f_lib: (u, t) => { cov(AF.libc, { k: 1.10 + .06 * u, f: 'brightness(.6) blur(7px)' }); shade(0, 700, .35) },
  f_arka: (u, t) => { u < .42 ? cov(AF.arc, { k: 1.02 + .10 * u, y: 0 }) : cov(AF.arc3, { k: 2.3 - .25 * u, y: .985 }) },
  f_lesa: (u, t) => cov(AF.k2, { k: 1.02 + .08 * u, x: .06 + .22 * u, f: 'sepia(.25) contrast(1.05)' }),
  f_lus: (u, t) => { cov(AF.lus6, { k: 1.02 + .07 * u, y: .30 }); shade(0, 560, .80); shade(HH, 1250, .85) },
  f_most: (u, t) => cov(AF.k3, { k: 1.14 - .08 * u, x: .5, f: 'sepia(.25) contrast(1.05)' }),
  f_rab: (u, t) => cov(AF.rab, { k: 1.45 - .10 * u, x: .28, y: .93, f: 'contrast(1.08)' }),
};
function arhiv(t, k) {                                                          // то, что стоит перед словом
  const u = dol(t, k);
  if (k == 'f_eif') { vyr(AF.eif_v, 540, 1925 + 60 * (1 - out((t - s0(k)) / .4)), 1380 + 60 * u); shade(HH, 1200, .75) }
  if (k == 'f_lib') { vyr(AF.libc_v, 540, 1910 + 70 * (1 - out((t - s0(k)) / .4)), 1370 + 60 * u); shade(HH, 1150, .6) }
  if (AFON[k] && k != 'f_arka') zern(t);
}
function okna(t) {
  okno(t, V.m3[0] + .1, X.raz - .1, 170, 'pin', 'Граница Египта и Судана', 'Чертили дважды', () => t > X.g02 - .1 ? '1902 год, другая' : t > X.g99 - .1 ? '1899 год' : ' ', { al: C_S, max: 560 });
  okno(t, X.raz - .05, s1('m_linii'), 170, 'znak', 'Линии', 'Не совпали', 0, { al: C_K });
  uved(t, sl('m4', 'Египет') + .1, s1('m_nemoe'), 110, 'pin', 'Египет', 'Бир-Тавиль не моё', 'смотрите карту 1899 года', 'с 1902 года', C_Z);
  uved(t, sl('m4', 'Судан') + .1, s1('m_nemoe'), 354, 'pin', 'Судан', 'И не моё', 'смотрите карту 1902 года', 'с 1902 года', C_S);
  dva(t, X.voz - .1, X.pot - .1, s1('m_more'), 160, 400, { al: C_Z, f: (u, x, y, w, h) => { ik('pesok', x + w / 2, y + 150, 380, { u }); kr('Пустыня', x + w / 2, y + h - 78, 60, { a: 'center' }); mal('ваша', x + w / 2, y + h - 28, { a: 'center' }) } }, { al: C_S, f: (u, x, y, w, h) => { ik('kaplya', x + w / 2, y + 150, 380, { u }); kr('Море', x + w / 2, y + h - 78, 60, { a: 'center' }); mal('уже нет', x + w / 2, y + h - 28, { a: 'center', col: KR }) } });
  okno(t, s0('m_flag') + .3, s1('m_flag'), 170, 'korona', 'Американец, 2014 год', () => t > sl('m6', 'дочка') - .1 ? 'Дочка-принцесса' : 'Поставил флаг', () => t > sl('m6', 'дочка') - .1 ? 'подарок на 7 лет' : 'и объявил королевство', { sz: 420 });
  uved(t, sl('b1', 'Подписался') - .05, s1('g_pasport'), 150, 'pasport', 'Свой город', 'Вам выдан паспорт', 'пункт 2: выбираете, что украсть', 'сейчас', C_Z);
  okno(t, sl('b2', 'вода') - .15, s1('g_bur'), 170, 'kaplya', 'Сначала', 'Вода', 0, { al: C_S, sz: 430, s1: 104 });
  okno(t, s0('g_kolodec') + .05, s1('g_kolodec'), 170, 'kaplya', 'Бир-Тавиль по-арабски', 'Глубокий колодец', 0, { al: C_S });
  okno(t, sl('b3', 'ЖК') - .1, s1('g_zhk'), 170, 'dom', 'Первый ЖК', '5 домов', 0, { sz: 430, s1: 104 });
  metka(t, sl('b4', 'парк') - .1, s1('g_park') - .55, 'palma', 'Парк', 'готов', 300, 430, 690, 1010);
  [['ben', 'Лондон', 40, C_S, X.dost], ['piz', 'Пиза', 380, C_K, X.dost + .35], ['kol', 'Рим', 720, C_Z, X.dost + .7]].forEach(([k, n, x, al, a0], i) => pop(t, a0, s1('g_sverhu'), x + 160, 420, u => { glass(x, 230, 320, 400, 56, undefined, al); ik(k, x + 160, 385, [450, 430, 400][i], { u, f: i * 2 }); T(n, x + 160, 590, 58, '#fff', { w: 800, a: 'center', max: 280 }) }));
  pop(t, X.pish - .06, s1('g_sverhu'), 540, 730, u => { glass(60, 670, 960, 130, 65, 'rgba(20,26,40,.46)', '255,255,255'); const s = 'Заберите наш мост!', n = Math.floor(cl((u - .25) / .9) * s.length), q = s.slice(0, n) || 'Ваш комментарий', w = T(q, 116, 752, 52, n ? '#fff' : SER, { w: 600, ls: -.5 }); if (Math.sin(t * 9) > -.3) fon(122 + c.measureText('').width + (window._w = (c.font = '600 52px Onest', c.letterSpacing = '-.5px', c.measureText(q).width)), 708, 5, 56, 2, '#fff'); c.letterSpacing = '0px'; circ(950, 735, 44, '#2f8dff'); ln([[950, 757], [950, 715]], '#fff', 8); ln([[932, 732], [950, 714], [968, 732]], '#fff', 8) }, 'uved');
  metka(t, X.gor - .05, X.sto - .08, 0, 'Горка', 'есть', 620, 330, 880, 900); metka(t, X.kac - .05, X.sto - .08, 'kacheli', 'Качели', 'есть', 60, 480, 190, 950);
  { const a = s0('a_dvor') + .15, b = s1('a_dvor'); pop(t, a, b, 540, 300, u => { const y = 150, e = t - sl('h2', 'Эйфель') + .1; glass(60, y, 960, 330, 64); ik('bashnya', 900, y + 60, 430, { u }); mal('Мы', 116, y + 84); kr('60 дней', 114, y + 150, 66); fon(400, y + 112, Math.max(30, 60 * out(u / .4)), 34, 17, '#ffc24a'); if (e > 0) A(cl(e / .15), () => { mal('Эйфель', 116, y + 222); kr(num(795 * out(e / 1.1)) + ' дней', 114, y + 288, 66); fon(400, y + 250, Math.max(34, 380 * out(e / 1.1)), 34, 17, 'rgba(255,255,255,.85)') }) }) }
  if (t > s0('k_veter') + .2 && t < s1('k_veter')) A(cl((t - s0('k_veter') - .2) / .3), () => { for (let i = 0; i < 16; i++) { const y = 720 + i * 48, x = ((t * (900 + 37 * i % 300) + i * 377) % 1700) - 350; ln([[x, y], [x + 120, y - 10], [x + 260, y + 8]], 'rgba(255,255,255,.55)', 5) } });
  okno(t, X.zhe - .1, s1('n_zhel'), 1010, 'ferma', 'Железо', u => num(7300 * out((u - .1) / .7)) + ' тонн', 'это 1 200 слонов', { sz: 460 });
  okno(t, X.det - .05, s1('n_vzryv'), 150, 'detal', 'Детали', u => num(18038 * out((u - .05) / .7)), 'двух одинаковых почти нет', { r: 1, al: C_S, max: 640 });
  okno(t, X.f365 + .15, s1('n_365'), 1130, 'fura', 'Груз на каждой', '20 тонн', 0, { sz: 400 });
  metka(t, X.fra - .05, s1('n_instr'), 0, 'Всё на французском', 0, 200, 190, 560, 620);
  okno(t, s0('k_nogi') + .12, s1('k_nogi'), 180, 'bashnya', 'Между ногами', '125 метров', () => t > X.avt - .1 ? '10 автобусов в длину' : ' ', { sz: 470, max: 600 });
  okno(t, s0('k_poyas') + .15, s1('k_poyas'), 170, 'remen', 'Первый этаж', 'Он же ремень', 'чтобы ноги не разъехались', { sz: 430 });
  okno(t, s0('f_arka') + .12, s1('f_arka'), 1120, 0, 'Настоящая арка', 'Просто украшение', 'башня держится без неё', {});
  dva(t, X.kva - .15, X.tre - .15, s1('k_resh'), 170, 440, { al: C_K, f: (u, x, y, w, h) => { const p = io((t - X.slo) / .4); G(() => { c.translate(x + w / 2, y + 300); c.transform(1, 0, -.55 * p, 1 - .42 * p, 0, 0); ik('kvadr', 0, -130, 400, { u }) }); kr('Квадрат', x + w / 2, y + h - 40, 62, { a: 'center' }); if (p > .5) galka(x + w - 62, y + 62, 1, (t - X.slo - .3) / .4, false) } }, { al: C_G, f: (u, x, y, w, h) => { const q = t - X.tre - .5, j = q > 0 && q < 1 ? 7 * Math.sin(q * 40) * (1 - q) : 0; ik('treug', x + w / 2 + j, y + 170, 400, { u }); kr('Треугольник', x + w / 2, y + h - 40, 62, { a: 'center' }); if (q > .3) galka(x + w - 62, y + 62, 1, (q - .3) / .4) } });
  okno(t, X.lis - .02, s1('s_kran'), 230, 'detal', 'Собрали, а в углу лежит', 'Лишняя деталь', 'ничего, постоит и так', { al: C_K, c2: KR });
  metka(t, X.nom - .1, X.lis - .12, 'detal', 'Деталь', '№ 1', 320, 300, 560, 900);
  metka(t, X.nak - .1, s1('p_nogi'), 0, 'Наклон', 'внутрь', 300, 280, 420, 760);
  okno(t, X.geu - .1, s1('f_eif'), 1190, 0, 'Инженер', 'Гюстав Эйфель', 'построил башню', {});
  okno(t, X.svo - .35, s1('f_lib'), 1190, 0, 'Каркас внутри', 'Тоже Эйфель', 'Париж, 1884', {});
  okno(t, X.les + .25, s1('f_lesa'), 1180, 'molot', 'Временно', 'Леса', 'как строил Эйфель', {});
  okno(t, X.lus - .25, s1('f_lus'), 1330, 'lom', 'Виктор Люстиг, 1925', () => t > X.met - .1 ? 'На металлолом' : 'Продал дважды', 0, { al: C_K, sz: 360 });
  okno(t, X.pya - .1, s1('p_perekos'), 220, 'znak', 'Нога № 3', 'Выше других', 0, { al: C_K, tint: 'rgba(70,14,10,.46)' });
  okno(t, X.pes - .1, s1('p_pesok'), 230, 'pesok', () => t > X.vyp - .1 ? 'Выпускаем песок' : 'Приём Эйфеля', () => t > X.vyp - .1 ? '+' + (5 * (1 - io((t - X.vyp) / 2))).toFixed(1).replace('.', ',') + ' см' : 'Ящик с песком', () => t > X.vyp + 1.9 ? 'ровно' : t > X.vyp - .1 ? 'нога садится' : 'под каждой ногой', { sz: 440, f: (u, y, h) => 0 });
  okno(t, V.e1[0] - .05, s1('e_poyas'), 230, 'remen', 'Ремень застёгнут', 'Стоит сама', 0, { al: C_G });
  pop(t, s0('f_rab') + .06, s1('f_rab'), 540, 1290, u => { const y = 1150; glass(60, y, 960, 330, 64); ik('zakl', 190, y + 130, 430, { u }); mal('Одна заклёпка', 392, y + 76); kr('4 человека', 389, y + 154, 80); ['греет', 'держит', 'бьют'].forEach((s, i) => { const p = back((u - .3 - i * .3) / .3), x = 392 + [0, 192, 406][i], w = [180, 202, 180][i]; if (u > .3 + i * .3) G(() => { c.translate(x + w / 2, y + 246); c.scale(p, p); fon(-w / 2, -36, w, 72, 36, '#ffc24a'); T(s, 0, 16, 46, '#1c2233', { w: 700, ls: -1, a: 'center' }) }) }) });
  okno(t, X.t41 - .15, X.bol - .1, 230, 'zakl', 'Заклёпок в день', u => num(41667 * out(u / .9)), 0, { al: C_K });
  dva(t, X.bol - .05, X.bol + .2, s1('z_bolt'), 240, 400, { al: C_K, f: (u, x, y, w, h) => { ik('zakl', x + w / 2, y + 150, 400, { u }); kr('Заклёпка', x + w / 2, y + h - 38, 60, { a: 'center' }); if (u > .3) galka(x + w - 62, y + 62, 1, (u - .3) / .4, false) } }, { al: C_G, f: (u, x, y, w, h) => { ik('bolt', x + w / 2, y + 150, 420, { u }); kr('Болт', x + w / 2, y + h - 38, 60, { a: 'center' }); if (u > .3) galka(x + w - 62, y + 62, 1, (u - .3) / .4) } });
  okno(t, X.sto60 + .3, s1('o_stoit'), 1080, 'bashnya', 'День 60', 'Успели', 0, { al: C_G, sz: 470 });
  okno(t, s0('g_yarus') + .1, s1('g_yarus'), 230, 'ferma', 'Высота', () => num(57 + 243 * io((t - s0('g_yarus')) / 1.7)) + ' м', 0, { al: C_S });
  metka(t, sl('a1', 'двор') - .1, s1('a_mesto'), 'pin', 'Сюда', 'во двор', 300, 230, 540, 900);
  okno(t, X.ras - .6, s1('a_rasshir'), 190, 'dom', 'Двор в ширину', u => num(176 + 124 * io(u / 1.1)) + ' м', 'дома подвинулись', { sz: 430 });
  okno(t, s0('p_dyuny') + .1, s1('p_dyuny'), 210, 'pesok', 'Песок', 'На складе много', 0, { sz: 430 });
  uved(t, sl('v1', 'песчаная') - .1, s1('v_okna'), 210, 'znak', 'Свой город', 'Песчаная буря', 'закройте окна', 'сейчас', C_K);
  okno(t, sl('v2', 'ветер') - .1, s1('v_skvoz'), 210, 'ferma', 'Почти всё тут дырки', 'Ветер пролетает', 0, { sz: 440, al: C_S });
  metka(t, X.m330 - .15, s1('o_verh'), 'bashnya', 'В Париже', '330 м', 60, 260, 540, 800);
  okno(t, X.zhar - .1, s1('i_lin'), 200, 'zakl', () => t > X.c15 - .3 ? 'Железо выросло' : 'Жара, железо растёт', () => '+' + Math.round(15 * io((t - X.zhar - .2) / (X.c15 - X.zhar + .1))) + ' см', 'башня стала выше', { sz: 400, al: C_K, s1: 104 });
  uved(t, sl('c1', 'первый') - .05, s1('c_zhitel'), 190, 'pasport', 'Свой город', 'Житель № 1', '6 лет, с чемоданом', 'сейчас', C_G);
  uved(t, X.gde - .15, s1('c_vopros'), 190, 'kacheli', 'Житель № 1', 'А где качели?', 0, 'сейчас', C_Z);
  okno(t, X.pov - .05, s1('c_kacheli'), 190, 'kacheli', 'Качели', 'Повесили', 'прямо на Эйфелеву башню', { sz: 440, al: C_G });
  uved(t, s0('c_parizh') + .1, X.pes2 - .3, 190, 'golub', 'Париж', 'Вы не видели башню?', 'стояла тут с 1889 года', '09:41'); uved(t, X.pes2 - .25, s1('c_parizh'), 190, 'pesok', 'Свой город', 'Держите песок', '7 300 тонн, всё честно', '09:42', C_Z);
  [['ben', 'Биг-Бен', 40, C_S, X.ben - .08], ['piz', 'Пиза', 380, C_K, X.piz - .08], ['pin', 'Ваш город', 720, C_Z, X.zda - .08]].forEach(([k, n, x, al, a0], i) => pop(t, a0, 1e3, x + 160, 420, u => { glass(x, 230, 320, 400, 56, undefined, al); ik(k, x + 160, 385, [450, 430, 400][i], { u, f: i * 2 }); T(n, x + 160, 590, 58, '#fff', { w: 800, a: 'center', max: 280 }) }));
  pop(t, X.otp - .06, 1e3, 540, 730, u => { glass(60, 670, 960, 130, 65, 'rgba(20,26,40,.46)', '255,255,255'); const s = 'Крадём Биг-Бен!', n = Math.floor(cl((u - .25) / .9) * s.length), q = s.slice(0, n) || 'Ваш комментарий', w = T(q, 116, 752, 52, n ? '#fff' : SER, { w: 600, ls: -.5 }); if (Math.sin(t * 9) > -.3) fon(122 + c.measureText('').width + (window._w = (c.font = '600 52px Onest', c.letterSpacing = '-.5px', c.measureText(q).width)), 708, 5, 56, 2, '#fff'); c.letterSpacing = '0px'; circ(950, 735, 44, '#2f8dff'); ln([[950, 757], [950, 715]], '#fff', 8); ln([[932, 732], [950, 714], [968, 732]], '#fff', 8) }, 'uved');
}
let bz = new Image(), ms = null; const gruz = u => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(Error('нет ' + u)); i.src = u });
// медленный наезд/отъезд поверх съёмки: ни один кадр не стоит на месте; на ударных словах короткий толчок
const NZ = { n_instr: [1, 1.03], k_nogi: [1, 1.12], k_poyas: [1.12, 1], k_resh: [1, 1.10], k_veter: [1.10, 1], s_nomer: [1, 1.10], s_kran: [1.10, 1], p_nogi: [1, 1.10], p_perekos: [1.02, 1.16], p_pesok: [1.12, 1], e_poyas: [1, 1.12], z_zak: [1, 1.10], z_bolt: [1.10, 1], g_yarus: [1, 1.08] }, UD = ['odn', 'tre', 'sto', 'sto60', 'pik0'];
// склейка внутри длинного плана: [доля плана, крупность, x, y]
const PUN = { k_resh: [[.52, 1.22, 540, 900]], p_pesok: [[.40, 1.38, 560, 1210], [.80, 1.0, 540, 900]], z_bolt: [[.55, 1.2, 540, 900]] };
const KZ = t => { const k = Object.keys(S).find(k => t < S[k][1] - 1e-6) || 'o_vecher', [a, b] = NZ[k] || [1, 1.03], u = cl((t - S[k][0]) / (S[k][1] - S[k][0])); let z = a + (b - a) * u; for (const q of UD) { const d = t - X[q]; if (d > 0 && d < .5) z *= 1 + .022 * (1 - out(d / .5)) } let fx = 540, fy = 900; for (const [q, m, x, y] of PUN[k] || []) if (u >= q) { z = (a + (b - a) * u) * m; fx = x; fy = y } return [z, 0, 0, z, fx * (1 - z), fy * (1 - z)] }, KAM = t => c.setTransform(...KZ(t));
const STILI = { 1: { slova, okna: t => { okna(t); kapsula(t); podpis(t) } } };
const PL = t => Object.keys(S).find(k => t < S[k][1] - 1e-6) || 'o_vecher';
window.renderFrame = async t => { NOW = t; const mu = AFON[PL(t)] ? null : CFG.maska(t);[bz, ms] = await Promise.all([AFON[PL(t)] ? null : gruz(CFG.baza(t)), mu ? gruz(mu) : null]); await document.fonts.ready; if (!window._ik) { await Promise.all(Object.values(I).flat().map(i => i.decode().catch(() => console.log('иконка?', i.src.slice(-20))))); window._ik = 1 } const s = STILI[CFG.st || 1]; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, HH); c.imageSmoothingQuality = 'high'; const ap = PL(t); if (AFON[ap]) { await Promise.all(Object.values(AF).map(i => i.decode())); AFON[ap](dol(t, ap), t) } else { KAM(t); c.drawImage(bz, 0, 0, W, HH) } c.setTransform(1, 0, 0, 1, 0, 0); if (CFG.st < 3 || !CFG.st) { shade(0, 620, .34); shade(HH, 1180, .5) } s.slova(t); if (AFON[ap]) arhiv(t, ap); if (ms) { ZK.setTransform(...KZ(t)); ZK.globalCompositeOperation = 'copy'; ZK.drawImage(ms, 0, 0, W, HH); ZK.globalCompositeOperation = 'source-in'; ZK.drawImage(bz, 0, 0, W, HH); G(() => c.drawImage(ZK.canvas, 0, 0)) } s.okna(t) };
const ZK = Object.assign(document.createElement('canvas'), { width: W, height: HH }).getContext('2d');
