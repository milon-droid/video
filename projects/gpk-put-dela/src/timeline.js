// Единый таймлайн ролика «Путь дела в суде»: тексты, моменты событий и звуки.
// Его читают и сцена (ep1.html), и сборщик звука (make-sfx.cjs) — все времена из одного места.
(function (G) {
  const LEN = 7.5;   // длина сцены, с (3 такта по 2,5 с при 96 BPM)
  const SCENES = [
    { step: 0, hud: 'ГРАЖДАНСКИЙ ПРОЦЕСС · ГПК РК', chip: '№ 377-V ЗРК', big: '2016', plate: 'ГПК РК',
      sub: 'Гражданский процессуальный кодекс действует с 2016 года. Путь дела в суде — за минуту.',
      cam: [[0, 0, -30, 1.15], [3.7, 0, 0, 1]],  // камера: [время, фокус x, фокус y, зум] — крупно → общий план
      ev: { book: -0.15, cal1: 0.45, cal2: 2.1, path: 3.9, start: 6.0 } },
    { step: 1, hud: 'ШАГ 1 / 7 · КУДА ПОДАТЬ', chip: 'ГПК РК · ст. 29', big: 'Ответчик', plate: 'Куда подать',
      sub: 'Сначала выбираем суд: обычно по месту жительства ответчика, а для юрлица — по месту его нахождения.',
      cam: [[0, -170, -20, 1.2], [3.4, 0, 0, 1]],  // камера: [время, фокус x, фокус y, зум] — крупно → общий план
      ev: { map: 0.4, pin1: 1.6, lab1: 2.2, pin2: 3.6, lab2: 4.2, route: 5.3 } },
    { step: 2, hud: 'ШАГ 2 / 7 · ИСК', chip: 'ГПК РК · ст. 148', big: 'Ст. 148', plate: 'Иск',
      sub: 'Затем пишем иск. Что в нём указать — в статье 148. Подпись от руки или ЭЦП.',
      cam: [[0, -80, -40, 1.2], [3.7, 0, 0, 1]],  // камера: [время, фокус x, фокус y, зум] — крупно → общий план
      ev: { sheet: 0.4, c1: 1.4, c2: 2.0, c3: 2.6, c4: 3.2, sign: 4.0, ecp: 5.4 } },
    { step: 3, hud: 'ШАГ 3 / 7 · ПРОВЕРКА ИСКА', chip: 'ГПК РК · ст. 150–152', big: '5 дней', plate: 'Принять?',
      sub: 'Суд проверяет иск и решает: принять его, отказать в принятии или вернуть. На это — 5 рабочих дней.',
      cam: [[0, 0, -140, 1.25], [1.55, 0, 0, 1], [4.55, 0, 210, 1.15]],  // камера: [время, фокус x, фокус y, зум] — крупно → общий план
      ev: { sheet: 0.4, scan: 0.8, s1: 1.7, s2: 2.8, s3: 3.9, days: 4.8 } },
    { step: 4, hud: 'ШАГ 4 / 7 · ПРЕДСТАВИТЕЛЬ', chip: 'ГПК РК · ст. 57 ч. 1', big: 'Ст. 57', plate: 'Представитель',
      sub: 'Граждане вправе вести дела в суде лично или через представителей. Личное участие не лишает права иметь представителя.',
      cam: [[0, -200, 40, 1.25], [2.55, 0, 0, 1]],  // камера: [время, фокус x, фокус y, зум] — крупно → общий план
      ev: { solo: 0.6, or: 1.8, pair1: 2.8, pair2: 3.1, and: 4.6, both: 5.2 } },
    { step: 5, hud: 'ШАГ 5 / 7 · ДОКАЗАТЕЛЬСТВА', chip: 'ГПК РК · ст. 72, 76', big: 'Ст. 72', plate: 'Доказать',
      sub: 'Каждая сторона доказывает то, на что ссылается. Общеизвестное доказывать не нужно.',
      cam: [[0, -90, -20, 1.2], [3.9, 0, 0, 1]],  // камера: [время, фокус x, фокус y, зум] — крупно → общий план
      ev: { scales: 0.4, d1: 1.6, d2: 2.8, sun: 4.2, nope: 4.9 } },
    { step: 6, hud: 'ШАГ 6 / 7 · ЗАСЕДАНИЕ', chip: 'ГПК РК · ст. 192, 216', big: 'Прения', plate: 'Заседание',
      sub: 'В заседании свидетели ждут вне зала. В прениях можно ссылаться только на исследованные доказательства.',
      cam: [[0, 0, 0, 1], [1.3, 330, -20, 1.2], [3.7, 0, 0, 1]],  // камера: [время, фокус x, фокус y, зум] — крупно → общий план
      ev: { room: 0.4, walk: 1.5, door: 3.0, bubble: 4.0, ok: 4.5, bad: 5.2 } },
    { step: 7, hud: 'ШАГ 7 / 7 · АПЕЛЛЯЦИЯ', chip: 'ГПК РК · ст. 401, 403', big: '1 месяц', plate: 'Апелляция',
      sub: 'Решение, не вступившее в силу, стороны и другие участники дела могут обжаловать в апелляции в течение месяца.',
      cam: [[0, -240, -40, 1.2], [1.55, 0, 0, 1], [5.55, 255, -60, 1.25]],  // камера: [время, фокус x, фокус y, зум] — крупно → общий план
      ev: { doc: 0.4, tag: 1.0, month: 1.7, monthEnd: 4.1, send: 4.4, done: 5.8 } }
  ];
  const STEPS = ['Куда подать', 'Иск', 'Проверка', 'Представитель', 'Доказательства', 'Заседание', 'Апелляция'];
  const T = { big: 0.35, plate: 0.9, sub: 1.15, word: 0.16, swap: 0.25 }; // общие моменты внутри каждой сцены

  // Звуки: [локальное время, id из библиотеки, громкость]. Каждое событие в кадре — свой звук.
  function cues() {
    const out = [], L = (t, id, gain = 0.7, extra = {}) => out.push({ t: +Math.max(0.02, t).toFixed(3), type: 'lib', id, gain, ...extra });
    SCENES.forEach((s, i) => {
      const o = i * LEN, e = s.ev;
      if (i > 0) L(o - 0.2, 'foley-paper-slide', 0.55);            // карточка сцены уезжает, приходит новая
      L(o + (i ? T.big : 0.02), 'impact-medium-firm', 0.55);        // крупное слово
      L(o + T.plate, 'click-latch-soft', 0.5);                      // жёлтая плашка
      const add = {
        0: () => { L(o + e.book, 'foley-paper-touch', 0.6); L(o + e.cal1, 'appear-flip-slow', 0.7); L(o + e.cal2, 'appear-flip-slow', 0.75); L(o + e.cal2 + 0.2, 'impact-light-firm', 0.6);
          for (let k = 0; k < 7; k++) L(o + e.path + k * 0.18, 'pop-small-in', 0.55); L(o + e.start, 'notification-success-clear', 0.45); },
        1: () => { L(o + e.map, 'foley-paper-slide', 0.45); L(o + e.pin1, 'pop-medium-bubble', 0.7); L(o + e.pin1 + 0.18, 'impact-light-firm', 0.5); L(o + e.lab1, 'click-hover-firm', 0.5);
          L(o + e.pin2, 'pop-medium-bubble', 0.7); L(o + e.pin2 + 0.18, 'impact-light-firm', 0.5); L(o + e.lab2, 'click-hover-firm', 0.5); L(o + e.route, 'writing-pencil-write', 0.55); },
        2: () => { L(o + e.sheet, 'foley-paper-slide', 0.65); ['c1', 'c2', 'c3', 'c4'].forEach((k) => L(o + e[k], 'click-clip-soft', 0.7)); L(o + e.sign, 'writing-pen-write', 0.75); L(o + e.ecp, 'notification-success-clear', 0.55); },
        3: () => { L(o + e.sheet, 'foley-paper-touch', 0.6); ['s1', 's2', 's3'].forEach((k) => L(o + e[k], 'impact-heavy-firm', 0.8));
          for (let k = 0; k < 5; k++) L(o + e.days + k * 0.32, 'keyboard-letter-medium', 0.6); },
        4: () => { L(o + e.solo, 'pop-small-in', 0.6); L(o + e.or, 'click-hover-firm', 0.5); L(o + e.pair1, 'pop-small-in', 0.6); L(o + e.pair2, 'pop-small-in', 0.6);
          L(o + e.and, 'appear-flip-slow', 0.6); L(o + e.both, 'notification-success-chime', 0.45); },
        5: () => { L(o + e.scales, 'impact-light-firm', 0.5); L(o + e.d1, 'foley-paper-touch', 0.7); L(o + e.d1 + 0.25, 'impact-light-firm', 0.45); L(o + e.d2, 'foley-paper-touch', 0.7); L(o + e.d2 + 0.25, 'impact-light-firm', 0.45);
          L(o + e.sun, 'notification-success-clear', 0.45); L(o + e.nope, 'click-latch-firm', 0.6); },
        6: () => { L(o + e.room, 'foley-paper-slide', 0.4); for (let k = 0; k < 5; k++) out.push({ t: +(o + e.walk + 0.12 + k * 0.28).toFixed(3), type: 'step', gain: 0.45 });
          L(o + e.door, 'impact-medium-firm', 0.6); L(o + e.bubble, 'pop-small-in', 0.6); L(o + e.ok, 'click-clip-soft', 0.65); L(o + e.bad, 'click-latch-firm', 0.65); },
        7: () => { L(o + e.doc, 'foley-paper-touch', 0.6); L(o + e.tag, 'click-clip-soft', 0.6); L(o + e.month - 0.1, 'impact-light-firm', 0.45); L(o + e.month, 'time-clock-fast', 0.35, { dur: e.monthEnd - e.month }); L(o + e.monthEnd, 'impact-light-firm', 0.5);
          L(o + e.send, 'foley-paper-slide', 0.65); L(o + e.done, 'notification-success-chime', 0.55); }
      };
      add[i]();
    });
    return out.sort((a, b) => a.t - b.t);
  }
  const API = { LEN, SCENES, STEPS, T, cues, DURATION: LEN * SCENES.length };
  G.TL_DATA = API;
  if (typeof module !== 'undefined') module.exports = API;
})(typeof globalThis !== 'undefined' ? globalThis : window);
