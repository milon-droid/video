/* ТӘУЕЛСІЗДІК — полная версия. Сцены: функция (c, t) рисует кадр в момент t (глобальное время). */
const SING = t => .35 + .45 * Math.abs(Math.sin(t * 4.2)) * (Math.sin(t * 1.3) > -.6 ? 1 : .3);
function blinkAt(t, times) { for (const b of times) { const d = t - b; if (d >= 0 && d < .16) return Math.sin(d / .16 * Math.PI); } return 0; }
function cam(c, z, cx = 540, cy = 960, dx = 0, dy = 0) { c.translate(cx + dx, cy + dy); c.scale(z, z); c.translate(-cx, -cy); }

// ---------- фон: площадь днём ----------
function squareDay(c, t, o = {}) {
  c.fillStyle = vgrad(c, 0, 1300, [[0, '#8fc3ea'], [.7, '#d9ecf7'], [1, '#f2f6f8']]); c.fillRect(-400, -400, 1900, 2800);
  // Алатау
  ink(c, c => { c.moveTo(-400, 820); c.lineTo(-100, 560); c.lineTo(120, 700); c.lineTo(360, 480); c.lineTo(560, 650); c.lineTo(800, 430); c.lineTo(1050, 640); c.lineTo(1500, 520); c.lineTo(1500, 900); c.lineTo(-400, 900); c.closePath(); }, '#9fb4cf', 0);
  ink(c, c => { c.moveTo(-100, 560); c.lineTo(-30, 620); c.lineTo(-150, 620); c.closePath(); c.moveTo(360, 480); c.lineTo(440, 550); c.lineTo(290, 545); c.closePath(); c.moveTo(800, 430); c.lineTo(890, 510); c.lineTo(710, 505); c.closePath(); }, '#ffffff', 0);
  // белое здание ЦК: длинное, узкие высокие окна
  ink(c, c => c.rect(-200, 700, 1500, 330), '#e9e6df', 6);
  ink(c, c => c.rect(150, 640, 780, 70), '#dcd8cf', 6);
  c.fillStyle = '#7d8ea3'; for (let i = 0; i < 26; i++) { c.fillRect(-170 + i * 58, 740, 26, 120); c.fillRect(-170 + i * 58, 890, 26, 110); }
  c.fillStyle = 'rgba(80,100,140,.18)'; c.fillRect(-200, 960, 1500, 70);
  // высотка-гостиница слева
  ink(c, c => c.rect(-120, 380, 230, 650), '#d8dde3', 6);
  c.fillStyle = '#8796ab'; for (let j = 0; j < 14; j++) c.fillRect(-100, 400 + j * 42, 190, 16);
  // площадь
  c.fillStyle = vgrad(c, 1020, 1900, [[0, '#e8f0f6'], [1, '#c4d4e3']]); c.fillRect(-400, 1020, 1900, 1500);
  // ели
  for (const [x, h] of o.firs || [[60, 260], [990, 300], [300, 200], [760, 220]]) {
    for (let k = 0; k < 3; k++) ink(c, c => { c.moveTo(x, 1040 - h + k * h * .28); c.lineTo(x - h * (.22 + k * .08), 1040 - h * .45 + k * h * .28); c.lineTo(x + h * (.22 + k * .08), 1040 - h * .45 + k * h * .28); c.closePath(); }, k % 2 ? '#2d5a45' : '#244a39', 5);
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x - 10, 1040 - h * .5, 20, 6, 0, 0, 6.28); c.fill();
  }
}
function crowdRows(c, t, rows, sing = 0, o = {}) {
  for (const [y, s, n, dx] of rows) for (let i = 0; i < n; i++) {
    const x = -60 + (i + (dx || 0)) * (1200 / n);
    person(c, x, y, s, i * 31 + y, Math.sin(t * 1.6 + i) * 4 * s, { sing: sing ? SING(t + i * .3) : 0, ...o });
  }
}

// S1 0–3: крупно Айгерим поёт
function S1(c, t) {
  const lt = t; c.save(); cam(c, 1.0 + .05 * lt, 540, 1000);
  c.save(); c.filter = 'blur(6px)'; cam(c, 1.35, 540, 900); squareDay(c, t); crowdRows(c, t, [[1060, .9, 9], [1180, 1.1, 7, .4]], 1); c.restore();
  c.fillStyle = 'rgba(255,250,240,.12)'; c.fillRect(0, 0, W, H);
  torso(c, 540, 930, 2.3, '#38507a');
  head(c, 540, 930, 2.3, { turn: .18, mouth: SING(t), blink: blinkAt(t, [1.7]), look: [.4, -.4], brow: .4, hat: 'knit', light: 1, rim: 'rgba(255,240,200,.9)' });
  breath(c, 600, 1110, t, .2, 1, 1.3);
  snow(c, t, 3, 40, 3, 40, 10, 'rgba(255,255,255,.8)');
  c.restore();
  caption(c, t, .15, 3.0, '17 ДЕКАБРЯ 1986 · АЛМА-АТА', 'Мы пели «Менің Қазақстаным».');
}

// S2 3–6: архив
function S2(c, t) {
  c.save(); c.filter = 'blur(10px) brightness(.55)'; cam(c, 1.1); squareDay(c, t); crowdRows(c, t, [[1060, .9, 9], [1220, 1.2, 6]], 1); c.restore();
  printPhoto(c, 'qalam-s2_1', t, 3.05, 540, 860, 900, -.035, 'Площадь Брежнева, 17.12.1986 · ЦГА КФДЗ');
  printPhoto(c, 'qalam-s2_6', t, 4.25, 560, 1250, 880, .03, 'Студенты держатся за руки · ЦГА КФДЗ');
  caption(c, t, 3.1, 6.0, null, 'Это было на самом деле.', 250, { size: 58 });
}

// S3 6–9: общий план, Айгерим и Ерлан за руки
function S3(c, t) {
  const lt = t - 6; c.save(); cam(c, 1.06 - .04 * lt / 3, 540, 960, -20 * lt, 0);
  squareDay(c, t); crowdRows(c, t, [[1070, .55, 14], [1130, .7, 11, .5], [1210, .85, 9], [1310, 1.0, 8, .5]], 1);
  // руки-цепочка между фигурами переднего ряда
  c.restore(); c.save(); cam(c, 1 + .03 * lt / 3, 540, 1300);
  torso(c, 330, 1120, 1.25, '#38507a', { light: 1 });
  head(c, 330, 1120, 1.25, { turn: .5, mouth: SING(t) * .8, look: [.8, -.2], hat: 'knit', blink: blinkAt(t, [7.4]) });
  torso(c, 760, 1100, 1.35, '#4a3a33', { scarf: false, light: -1 });
  head(c, 760, 1100, 1.35, { turn: -.45, mouth: SING(t + .5) * .8, look: [-.8, -.2], hat: 'fur', male: true, light: -1, blink: blinkAt(t, [8.1]) });
  mitten(c, 470, 1500, 1.0, -1.2, '#b8333a'); mitten(c, 610, 1510, 1.0, 1.25, '#6b4a2f', '#d8cdb8');
  c.restore();
  caption(c, t, 6.1, 9.0, null, 'Нас были тысячи. Мы держались за руки.');
}

// S4 9–12: вечер, солдаты; 10.8 — её лицо
function duskSky(c, k) {
  c.fillStyle = vgrad(c, 0, 1300, [[0, hexmix('#8fc3ea', '#1b2140', k)], [.7, hexmix('#d9ecf7', '#5a3a4a', k)], [1, hexmix('#f2f6f8', '#e0874a', k)]]); c.fillRect(-400, -400, 1900, 2800);
}
function S4(c, t) {
  const lt = t - 9;
  if (t < 10.8) {
    c.save(); cam(c, 1 + .1 * lt / 1.8, 540, 1100);
    duskSky(c, 1);
    ink(c, c => c.rect(-200, 700, 1500, 330), '#5d5a6e', 6);
    c.fillStyle = '#f0b25a'; for (let i = 0; i < 26; i++) if ((i * 7) % 3) c.fillRect(-170 + i * 58, 740, 26, 120);
    c.fillStyle = vgrad(c, 1020, 1900, [[0, '#5d6787'], [1, '#2c3150']]); c.fillRect(-400, 1020, 1900, 1500);
    for (const lx of [120, 960]) { ink(c, c => c.rect(lx - 7, 640, 14, 420), '#222', 4); glow(c, lx, 640, 260, 'rgba(255,180,90,.9)'); }
    const adv = eo(lt / 1.8);
    for (let i = 0; i < 6; i++) { const x = -40 + i * 220 + (i % 2) * 30, sc = lerp(.85, 1.25, adv) * (1 - (i % 2) * .1); soldier(c, x, lerp(1700, 1800, adv) - (i % 2) * 60, sc, t * 5 + i * 1.3, { shield: '#9aa6b4' }); }
    snow(c, t, 8, 60, 4, 120, -30, 'rgba(255,230,200,.85)');
    c.restore();
  } else {
    c.save(); cam(c, 1.1 + .04 * (t - 10.8), 540, 1000);
    duskSky(c, 1); glow(c, 900, 500, 700, 'rgba(255,160,80,.8)');
    torso(c, 520, 960, 2.4, '#38507a', { light: 1 });
    head(c, 520, 960, 2.4, { turn: .35, mouth: .15, look: [1, 0], brow: 1, hat: 'knit', light: 1, rim: 'rgba(255,170,80,1)' });
    breath(c, 590, 1140, t, 10.8, 1, 1.2);
    c.restore();
  }
  caption(c, t, 9.1, 12.0, null, 'Вечером пришли солдаты.');
}

// S5 12–14.5: руки растаскивают
function S5(c, t) {
  const lt = t - 12, tear = eo((lt - .9) / .5), sh = lt > .9 && lt < 1.3 ? Math.sin(lt * 80) * 10 : 0;
  c.save(); cam(c, 1.05, 540, 960, sh, 0);
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#2a2f55'], [1, '#6a4a5a']]); c.fillRect(-100, -100, 1300, 2200);
  glow(c, 540, 900, 700, 'rgba(255,170,90,.5)');
  // её шарф соскальзывает
  const sp = []; for (let i = 0; i <= 14; i++) { const u = i / 14; sp.push([lerp(100, 1100, u) + tear * 200, 1400 - u * 300 + Math.sin(u * 6 + lt * 6) * 60 + tear * 300 * u]); }
  LWS = 1; ribbon(c, sp, 130, 3, 7);
  mitten(c, lerp(400, 160, tear), lerp(760, 1500, tear), 2.6, lerp(-1.3, -.4, tear), '#b8333a');
  mitten(c, lerp(680, 1000, tear), lerp(740, 200, tear), 2.6, lerp(1.35, 2.4, tear), '#6b4a2f', '#d8cdb8');
  c.restore();
  caption(c, t, 12.1, 14.5, null, 'Нас растащили в разные стороны.');
}

// S6 14.5–17.5: шарф в снегу, сапоги; чья-то рука забирает
function S6(c, t) {
  const lt = t - 14.5;
  c.save(); cam(c, 1 + .04 * lt / 3);
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#3a3f66'], [.45, '#8a8fb0'], [1, '#c7cbe0']]); c.fillRect(-100, -100, 1300, 2200);
  glow(c, 800, 300, 800, 'rgba(255,175,95,.6)');
  const r = rng(5); c.fillStyle = 'rgba(70,74,110,.45)'; for (let i = 0; i < 30; i++) { c.beginPath(); c.ellipse(r() * 1080, 700 + r() * 1100, 60 + r() * 90, 14, 0, 0, 6.28); c.fill(); }
  const grab = eo((lt - 2.0) / .6);
  const sp = []; for (let i = 0; i <= 16; i++) { const u = i / 16; sp.push([lerp(150, 930, u) + grab * 300 * u * u, 1250 + Math.sin(u * 7) * 40 - grab * 900 * u * u]); }
  ribbon(c, sp, 150, 3, 7);
  c.fillStyle = 'rgba(255,255,255,.9)'; const r2 = rng(9); for (let i = 0; i < 70 * cl(lt / 1.5) * (1 - grab); i++) { c.beginPath(); c.arc(180 + r2() * 720, 1200 + r2() * 100, 4 + r2() * 8, 0, 6.28); c.fill(); }
  // сапоги проходят: штанина + кирзовый сапог с каблуком
  for (let i = 0; i < 2; i++) {
    const x = 1300 - ((lt * 800 + i * 700) % 1900), y = 1120 + i * 150, st = Math.max(0, Math.sin(lt * 9 + i * 2)) * -50;
    LWS = 1;
    ink(c, c => { c.moveTo(x - 20, y - 900 + st); c.lineTo(x + 170, y - 900 + st); c.lineTo(x + 150, y - 330 + st); c.lineTo(x - 10, y - 330 + st); c.closePath(); }, '#4d5440', 7);
    ink(c, c => { c.moveTo(x - 10, y - 360 + st); c.lineTo(x + 150, y - 360 + st); c.lineTo(x + 150, y - 60 + st); c.quadraticCurveTo(x + 150, y + st, x + 100, y + st); c.lineTo(x - 130, y + st); c.quadraticCurveTo(x - 160, y - 10 + st, x - 140, y - 50 + st); c.quadraticCurveTo(x - 80, y - 80 + st, x - 10, y - 90 + st); c.closePath(); }, '#17171b', 7);
    ink(c, c => c.rect(x + 70, y - 8 + st, 80, 22), '#0c0c0e', 5);
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x + 10, y - 340 + st, 22, 230);
    c.fillStyle = 'rgba(40,40,80,.35)'; c.beginPath(); c.ellipse(x, y + 30, 170, 24, 0, 0, 6.28); c.fill();
  }
  if (lt > 1.9) mitten(c, lerp(1250, 1000, eo((lt - 1.9) / .3)) + grab * 200, lerp(500, 1080, eo((lt - 1.9) / .3)) - grab * 800, 2.2, .9, '#6b4a2f', '#d8cdb8');
  snow(c, t, 12, 50, 5, 160, -40, 'rgba(255,235,210,.9)');
  c.restore();
  caption(c, t, 14.6, 17.5, null, 'Шарф остался на площади.');
}

// S7 17.5–20.5: ночное поле за городом
function S7(c, t) {
  const lt = t - 17.5;
  c.save(); cam(c, 1.12 - .08 * lt / 3, 540, 1100);
  c.fillStyle = vgrad(c, 0, 1100, [[0, '#0e1430'], [1, '#2f3d70']]); c.fillRect(-200, -200, 1500, 1400);
  const r = rng(2); c.fillStyle = '#fff'; for (let i = 0; i < 120; i++) { const s = r() * 2.4; c.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * 2 + i)); c.beginPath(); c.arc(r() * 1080, r() * 900, s, 0, 6.28); c.fill(); } c.globalAlpha = 1;
  glow(c, 820, 330, 200, 'rgba(230,235,255,.6)'); ink(c, c => c.arc(820, 330, 56, 0, 6.28), '#f4f1e6', 0);
  // город вдали
  c.fillStyle = '#f2b866'; const r2 = rng(7); for (let i = 0; i < 90; i++) c.fillRect(r2() * 1080, 1030 + r2() * 30, 3, 3);
  glow(c, 540, 1050, 600, 'rgba(255,170,90,.35)');
  c.fillStyle = vgrad(c, 1050, 1920, [[0, '#5b6a9e'], [1, '#c6cfee']]); c.fillRect(-200, 1050, 1500, 1000);
  // грузовик уезжает
  const tp = eo(lt / 3), tx = lerp(330, 230, tp), tsz = lerp(1, .55, tp);
  line(c, [[420, 1920], [tx - 30, 1065]], 14, 'rgba(60,70,110,.5)'); line(c, [[700, 1920], [tx + 30, 1065]], 14, 'rgba(60,70,110,.5)');
  LWS = 1; ink(c, c => { c.rect(tx - 70 * tsz, 1065 - 110 * tsz, 140 * tsz, 100 * tsz); }, '#1a1f3a', 4);
  ink(c, c => { c.moveTo(tx - 70 * tsz, 1065 - 110 * tsz); c.quadraticCurveTo(tx, 1065 - 150 * tsz, tx + 70 * tsz, 1065 - 110 * tsz); c.closePath(); }, '#2a3050', 4);
  glow(c, tx - 50 * tsz, 1050, 50 * tsz, 'rgba(255,40,30,.95)'); glow(c, tx + 50 * tsz, 1050, 50 * tsz, 'rgba(255,40,30,.95)');
  // она одна, обхватила себя — крупно
  const sx = 640, sy = 1180;
  c.fillStyle = 'rgba(30,35,70,.4)'; c.beginPath(); c.ellipse(sx + 60, 1760, 260, 40, 0, 0, 6.28); c.fill();
  LWS = 1; ink(c, c => { c.rect(sx - 70, 1500, 55, 250); c.rect(sx + 15, 1500, 55, 250); }, '#2a2f4a', 6);
  ink(c, c => { c.ellipse(sx - 50, 1755, 50, 24, 0, 0, 6.28); c.ellipse(sx + 50, 1755, 50, 24, 0, 0, 6.28); }, '#1a1a22', 5);
  torso(c, sx, sy, 1.05, '#38507a', { light: 1, scarf: false });
  head(c, sx, sy, 1.05, { turn: -.35, look: [-1, .1], brow: 1, hat: 'knit', light: 1, rim: 'rgba(200,215,255,.95)', tear: true, blink: blinkAt(t, [19.4]) });
  mitten(c, sx - 120, sy + 260, .85, -2.0, '#b8333a'); mitten(c, sx + 120, sy + 260, .85, 2.0, '#b8333a');
  breath(c, sx - 30, sy + 70, t, 17.6, -1, 1);
  snow(c, t, 21, 70, 3, 60, 40, 'rgba(255,255,255,.85)');
  c.restore();
  caption(c, t, 17.6, 20.5, null, 'Ночью нас вывезли за город и бросили в поле.');
}

// S8 20.5–23.5: газеты и цифры
function S8(c, t) {
  c.fillStyle = '#6b4a33'; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 4; for (let i = 0; i < 30; i++) { c.beginPath(); c.moveTo(0, i * 70 + Math.sin(i) * 20); c.bezierCurveTo(300, i * 70 + 30, 700, i * 70 - 20, 1080, i * 70 + 10); c.stroke(); }
  printPhoto(c, 'qalam-s4_4', t, 20.55, 330, 980, 470, -.06, null);
  printPhoto(c, 'qalam-s4_5', t, 20.9, 760, 1060, 470, .05, null);
  // штамп цифр
  const p = eo((t - 21.6) / .25);
  if (p > 0) {
    c.save(); c.translate(540, 1500); c.rotate(-.05); c.scale(lerp(1.4, 1, p), lerp(1.4, 1, p)); c.globalAlpha = p;
    c.fillStyle = '#f3ecdc'; c.fillRect(-420, -130, 840, 260); c.strokeStyle = '#c0281f'; c.lineWidth = 9; c.strokeRect(-400, -110, 800, 220);
    c.fillStyle = '#c0281f'; c.font = '64px Head'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('ЗАДЕРЖАНЫ: 2401', 0, -45); c.fillText('ОТЧИСЛЕНЫ: 270', 0, 50); c.restore();
  }
  c.fillStyle = '#f3ecdc'; c.font = '30px SerifI'; c.textAlign = 'center'; c.fillText('Официальные данные. Газеты 1986 г. · Нацбиблиотека РК', 540, 1680);
  caption(c, t, 20.6, 23.5, null, 'Меня отчислили из института.');
}

// кухня 1991
function kitchen(c, t, glowK) {
  c.fillStyle = vgrad(c, 0, 1920, [[0, '#3d2c2a'], [1, '#6a4a38']]); c.fillRect(-300, -300, 1700, 2500);
  // обои
  c.fillStyle = 'rgba(255,220,170,.07)'; for (let i = 0; i < 12; i++) c.fillRect(i * 100, 0, 40, 1300);
  // окно ночное
  ink(c, c => c.rect(90, 420, 420, 520), '#1a2140', 8); line(c, [[300, 420], [300, 940]], 10); line(c, [[90, 640], [510, 640]], 10);
  c.fillStyle = '#f2b866'; const r = rng(3); for (let i = 0; i < 20; i++) c.fillRect(100 + r() * 400, 700 + r() * 220, 6, 8);
  // абажур-свет
  glow(c, 700, 300, 900, `rgba(255,190,110,${.55})`);
  // стол
  ink(c, c => c.rect(-100, 1400, 1300, 600), '#8a5a3a', 8);
  // радио
  const rx = 640, ry = 1150;
  ink(c, c => c.roundRect(rx, ry, 400, 260, 30), '#6b3f22', 7);
  ink(c, c => c.rect(rx + 30, ry + 30, 190, 200), '#c9b48a', 5);
  c.strokeStyle = '#8a7652'; c.lineWidth = 4; for (let i = 1; i < 9; i++) { c.beginPath(); c.moveTo(rx + 30, ry + 30 + i * 22); c.lineTo(rx + 220, ry + 30 + i * 22); c.stroke(); }
  ink(c, c => c.rect(rx + 245, ry + 40, 130, 90), '#f2c66a', 5);
  glow(c, rx + 310, ry + 85, 220, `rgba(255,190,80,${.5 + .5 * glowK})`);
  line(c, [[rx + 250 + 110 * eo((t - 23.7) / 1.2), ry + 45], [rx + 250 + 110 * eo((t - 23.7) / 1.2), ry + 125]], 4, '#b01010');
  ink(c, c => { c.arc(rx + 280, ry + 195, 26, 0, 6.28); c.moveTo(rx + 370, ry + 195); c.arc(rx + 345, ry + 195, 26, 0, 6.28); }, '#2b1a0e', 4);
}
// S9 23.5–27: слушает радио
function S9(c, t) {
  const lt = t - 23.5, glowK = eo((lt - 1.6) / .5);
  c.save(); cam(c, 1 + .06 * lt / 3.5, 600, 1100);
  kitchen(c, t, glowK);
  torso(c, 380, 1000, 1.9, '#7a5a8a', { scarf: false, light: 1 });
  head(c, 380, 1000, 1.9, { turn: .55, look: [1, .2], brow: lt > 1.8 ? .9 : .2, mouth: lt > 2.2 ? .15 : 0, blink: blinkAt(t, [24.3]), light: 1, rim: 'rgba(255,200,120,1)', tear: lt > 2.4 });
  c.restore();
  if (t < 25.3) caption(c, t, 23.6, 25.3, '16 ДЕКАБРЯ 1991 · ВЕЧЕР', 'Пять лет спустя. Радио.');
  else caption(c, t, 25.3, 27.0, 'ЗАКОН О НЕЗАВИСИМОСТИ, СТАТЬЯ 1', '«Республика Казахстан — независимое, демократическое и правовое государство»', 250, { size: 52 });
}

// S10 27–30.5: в дверях Ерлан со шарфом; 29.2 — её лицо
function S10(c, t) {
  const lt = t - 27;
  if (t < 29.2) {
    const open = eo(lt / .6);
    c.save(); cam(c, 1.05 + .05 * lt / 2.2, 540, 1000);
    c.fillStyle = '#4a3a30'; c.fillRect(-100, -100, 1300, 2200);
    ink(c, c => c.rect(190, 300, 700, 1500), '#2a2e44', 8); // подъезд за дверью
    glow(c, 540, 420, 500, 'rgba(255,230,170,.6)');
    torso(c, 540, 860, 1.7, '#4a3a33', { scarf: false, light: -1 });
    head(c, 540, 860, 1.7, { turn: -.1, look: [0, .2], hat: 'fur', male: true, smile: .6, light: -1, rim: 'rgba(255,230,170,.9)', blink: blinkAt(t, [28.4]) });
    // шарф в руках
    LWS = 1; ribbon(c, [[300, 1480], [420, 1450], [540, 1440], [660, 1450], [780, 1480]], 150, 1, 7);
    mitten(c, 320, 1300, 1.3, -1.6, '#6b4a2f', '#d8cdb8'); mitten(c, 760, 1300, 1.3, 1.6, '#6b4a2f', '#d8cdb8');
    // створка двери уходит
    ink(c, c => c.rect(190 - 700 * open, 300, 700, 1500), '#7a4a2a', 8);
    c.restore();
  } else {
    c.save(); cam(c, 1.1 + .04 * (t - 29.2), 540, 1000);
    c.fillStyle = vgrad(c, 0, 1920, [[0, '#4a3a30'], [1, '#2a2e44']]); c.fillRect(-100, -100, 1300, 2200); glow(c, 300, 500, 700, 'rgba(255,220,160,.5)');
    torso(c, 540, 960, 2.3, '#7a5a8a', { scarf: false, light: -1 });
    head(c, 540, 960, 2.3, { turn: -.15, look: [-.2, -.1], smile: 1, tear: true, brow: .7, light: -1, rim: 'rgba(255,220,160,1)' });
    c.restore();
  }
  caption(c, t, 27.1, 30.5, null, t < 29.2 ? 'В дверь позвонили.' : 'Ерлан хранил его пять лет.');
}

// S11 30.5–34.5: утро 17.12.1991, рассвет, шарф
function S11(c, t) {
  const lt = t - 30.5;
  c.save(); cam(c, 1.08 - .06 * lt / 4, 540, 1000);
  c.fillStyle = vgrad(c, 0, 1300, [[0, '#6aa3d8'], [.55, '#f2b6a6'], [1, '#ffd98a']]); c.fillRect(-300, -300, 1700, 2500);
  glow(c, 760, 1000, 600, 'rgba(255,230,150,.9)');
  ink(c, c => c.arc(760, 1000 - 60 * eo(lt / 4), 110, 0, 6.28), '#fff1c2', 0);
  ink(c, c => { c.moveTo(-300, 1080); c.lineTo(-60, 840); c.lineTo(160, 960); c.lineTo(400, 760); c.lineTo(620, 930); c.lineTo(880, 720); c.lineTo(1100, 900); c.lineTo(1400, 800); c.lineTo(1400, 1300); c.lineTo(-300, 1300); c.closePath(); }, '#8a7fb0', 0);
  ink(c, c => { c.moveTo(400, 760); c.lineTo(470, 830); c.lineTo(330, 825); c.closePath(); c.moveTo(880, 720); c.lineTo(960, 795); c.lineTo(800, 790); c.closePath(); c.moveTo(-60, 840); c.lineTo(10, 900); c.lineTo(-130, 900); c.closePath(); }, '#fff6ea', 0);
  c.fillStyle = '#5b5486'; const r = rng(4); for (let x = -300; x < 1400; x += 80) { const h = 60 + r() * 160; c.fillRect(x, 1250 - h, 74, h + 900); }
  c.fillStyle = '#ffd27a'; const r2 = rng(6); for (let i = 0; i < 40; i++) c.fillRect(r2() * 1080, 1110 + r2() * 300, 8, 10);
  torso(c, 470, 1030, 2.2, '#7a5a8a', { light: 1 });
  head(c, 470, 1030, 2.2, { turn: .4, look: [.9, -.5], smile: 1, hat: 'knit', light: 1, rim: 'rgba(255,225,160,1)', blink: blinkAt(t, [31.6, 33.7]) });
  breath(c, 560, 1210, t, 30.6, 1, 1.2);
  c.restore();
  const p = eo((t - 32.2) / .3);
  if (p > 0) {
    c.save(); c.globalAlpha = p; c.translate(540, 330); c.scale(lerp(1.15, 1, p), lerp(1.15, 1, p));
    c.font = '132px Head'; c.textAlign = 'center'; c.textBaseline = 'middle'; fitFont(c, 'ТӘУЕЛСІЗДІК', 'Head', 132, 980);
    c.lineWidth = 14; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeText('ТӘУЕЛСІЗДІК', 0, 0); c.fillStyle = '#fff6e0'; c.fillText('ТӘУЕЛСІЗДІК', 0, 0);
    c.font = '50px SerifB'; c.lineWidth = 8; c.strokeText('Утро 17 декабря 1991', 0, 110); c.fillText('Утро 17 декабря 1991', 0, 110);
    c.restore();
  }
  caption(c, t, 30.6, 32.2, null, 'Утром я надела его снова.');
}

// S12 34.5–37.5: факт-финал на бумаге
function S12(c, t) {
  c.fillStyle = '#efe6d2'; c.fillRect(0, 0, W, H);
  LWS = 1; const sp = []; for (let i = 0; i <= 16; i++) { const u = i / 16; sp.push([lerp(-60, 1140, u), 1480 + Math.sin(u * 5 + 1) * 70]); } ribbon(c, sp, 170, 3, 7);
  const lines = [['Песню с площади —', 'SerifB', 64, 0], ['«Менің Қазақстаным» —', 'Head', 70, .2], ['в 2006 году сделали', 'SerifB', 64, .4], ['гимном Казахстана.', 'SerifB', 64, .55]];
  lines.forEach(([s, f, z, d], i) => { const p = eo((t - 34.6 - d) / .4); c.globalAlpha = p; c.fillStyle = i === 1 ? '#a3241f' : INK; c.font = `${z}px ${f}`; c.textAlign = 'center'; c.textBaseline = 'middle'; fitFont(c, s, f, z, 960); c.fillText(s, 540, 560 + i * 110 + (1 - p) * 30); });
  const p = eo((t - 35.6) / .4); c.globalAlpha = p; c.fillStyle = '#4a443d'; c.font = '38px SerifI';
  c.fillText('Айгерим и Ерлан — вымышлены.', 540, 1100); c.fillText('Площадь, даты, цифры и фото — настоящие.', 540, 1156);
  c.globalAlpha = 1;
}

const SCENES = [[0, S1], [3, S2], [6, S3], [9, S4], [12, S5], [14.5, S6], [17.5, S7], [20.5, S8], [23.5, S9], [27, S10], [30.5, S11], [34.5, S12]];
const CUTS = SCENES.map(s => s[0]).slice(1).concat([10.8, 29.2]);
