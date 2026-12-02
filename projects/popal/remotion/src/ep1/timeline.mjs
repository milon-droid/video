// «ПОПАЛ», серия 1 v4 — единый модуль серии: планы, голос, субтитры, звук, табло STATS.
// v4 (правки пользователя): нарратор-рассказчик (Vosk TTS, диктор 26), спокойный темп (планы 3–6 с), начало с донером и колой,
// без «других избранных», «додеп», инфографика автомата, гусь из пруда, новый Король демонов (бык, гачи), выбор — чиби-Желе.
// Время каждого плана считается от длины реплик (durations.json), поэтому перемонтаж не ломает синхрон.
import D from '../data/durations.json' with { type: 'json' };
import WORDS from '../data/words.json' with { type: 'json' };

// n — нарратор (за кадром, рот закрыт), остальные — в кадре (рот по голосу)
export const SPEAKER = { a1: 'n', a3: 'max', b1: 'n', c1: 'courier', c2: 'courier', d1: 'n', s1: 'max', e1: 'n', f1: 'lumina', f2: 'max', f3: 'lumina', g1: 'n', g2: 'n',
  h1: 'lumina', h2: 'n', h3: 'lumina', h4: 'max', h4a: 'max', h4b: 'max', h4c: 'max', h5: 'lumina', l1a: 'n', l1b: 'n', i1: 'n', i2: 'n', j1: 'slime', j2: 'max', k1: 'n', k2: 'slime', k3: 'n', k4: 'slime',
  l1: 'n', l2: 'max', l3: 'slime', m1: 'n', m2: 'king', m3: 'succ', m4: 'king', w1: 'max', w2: 'slime', n2: 'slime', x1: 'slime' };
export const NAME = { courier: 'КУРЬЕР', lumina: 'БОГИНЯ ЛЮМИНА', slime: 'ЖЕЛЕ', king: 'КОРОЛЬ ДЕМОНОВ', succ: 'ЛИЛИАНА', max: 'БОБИК' };
// субтитры: {слово} — акцент (жёлтым), мат со звёздочкой; число слов = числу слов реплики (тире не считается)
const CAP = { a1: 'Это {Бобик}. Через минуту он {умрёт}. Из-за {шавухи!}',
  a3: 'Колы нет. {Всухомятку} я её есть не буду.',
  b1: 'А навстречу летел {курьер}. С его же {шавухой}.',
  c1: 'Ваш заказ {прибыл}.',
  c2: '{Избранный} доставлен.',
  d1: 'Так Бобик и сдох... {девственником}.',
  s1: 'Стоп. Я что, {умер?!} А {шавуха?!}',
  e1: 'На том свете — {очередь}. Но Бобик — {избранный}. Небеса, видимо... {ё*нулись}.',
  f1: 'Перерождение. Мир — {Эльдория}. Вопросы?',
  f2: 'А можно мир, где {кошки-девушки}?',
  f3: 'Кошки — {по подписке}.',
  g1: 'Сила — {один}. Здоровье — {один}. {Аура} — {ноль}.',
  g2: 'Сила и здоровье растут с {опытом}. Аура — только от {побед}.',
  h1: 'Теперь — {дар!} Крути.',
  h2: 'Меч выпадает {раз из ста}. Сковородка — {девяносто семь} из ста.',
  h3: '{Сковорода Судьбы}. Не промахивается.',
  h4a: 'Не-не-не, это {кринж}. {Додеп!}',
  h4b: 'Дай ещё {прокрутку!}',
  h4c: '{Ну?}',
  h5: '{Пошёл на*уй}.',
  i1: 'Так Бобик попал в {Эльдорию}. Две луны, летающие острова...',
  i2: '...и {пруд}.',
  j1: 'Ты как сюда {упал}?',
  j2: 'Желе разговаривает. Всё, {п*здец}. {Кукуха} поехала.',
  k1: 'А в пруду жил {гусь}.',
  k2: 'Это не простой гусь. Это {вражеский моб!}',
  k3: '{Адский гусь}. Разведчик {Короля демонов}. Один щипок — и {конец}.',
  k4: 'Используй {сковородку!}',
  l1a: 'Первая {победа!}',
  l1b: '{Ну, почти.}',
  l2: 'А-а-а! Мои {яйца!}',
  l3: '{Минус} аура. И {минус дети}.',
  m1: 'А тем временем в {землях демонов}...',
  m2: 'Это что за {идиот} посмел убить моего {гуся?!}',
  m3: 'Мне им {заняться}, повелитель?',
  m4: '{Найти}. {Привести}.',
  w1: 'Желе... а {куда} мы идём?',
  w2: 'Впереди {развилка}.',
  n2: '{Эльфийки} или {дракон}? Пишите в комментах!',
  x1: 'И не забудьте {подписаться}, чтобы помочь Бобику потерять {девственность!}' };

const wt = (id, i) => (WORDS[id] || [])[i] ?? i * D[id] / 8;
const HIT_W = wt('b1', 4), HIT = Math.max(3.0, .3 + HIT_W - .12); /* улица ≥ 3 с: курьер успевает подъехать; удар — на «С его же шавухой» */ // удар — перед «С его же шавухой»
// [id плана, мин. длительность, [[реплика, сдвиг от начала плана]], [[сдвиг, звук, громкость, доп.]]]
// звук: строка с дефисом/oc-/bsb- — библиотека (tools/sfx-find.py), иначе — синтез tools/sfx.py
export const SLIME_K = .9, SLIME_GROUND = 1.3; /* на земле — крупнее и перед травой, иначе незаметен */
export const SLIME_K0 = .9; /* Желе всегда 0,9 от масштаба Бобика (на голове и рядом) — один размер во всех сценах */
export const NAH_T = +(.45 + (D.h5 ?? .8) + .15).toFixed(2); /* портал под Бобиком — после «Пошёл на*уй» (пауза перед ответом .8 с) */
export const SLOT_H2 = 2.0, SLOT_STOP = +(SLOT_H2 + wt('h2', 6) + .1).toFixed(2); /* барабаны встают на словах «девяносто семь» */
const AF = (id, gap = .25) => ['after', id, gap]; // реплика сразу после другой реплики этого же плана
const SPEC = [
  ['room', 4.4, [['a1', .3]], [[0, 'hum', .15, { dur: 7 }], [1.6, 'wah', .45, { dur: .9, pitch: .6 }], [2.8, 'notification-message-in-clear', .6], [3.4, 'click-tap-soft', .5], [3.8, 'notification-success-chime', .55]]],
  ['fridge', 4.0, [['a3', .4]], [[0, 'foley-wood-slide', .4], [.25, 'mechanical-latch-light', .6], [.3, 'hum50', .2, { dur: 3 }], [3.4, 'bsb-door-creak-close', .4]]],
  ['street', HIT, [['b1', +(HIT - HIT_W + .12).toFixed(3), true]], [[0, 'engine', .45, { dur: HIT }], [.1, 'bsb-wind-foley', .25, { dur: HIT }], [HIT - 2.3, 'notification-message-in-clear', .5], [HIT - 2.3, 'whoosh-slow-medium', .25], [HIT - .9, 'riser-1s-strong', .55], [HIT - .35, 'horn', .7]]],
  ['freeze', 3.4, [], [[0, 'impact-heavy-hard', 1, { bright: 2 }], [0, 'oc-GLASBrk_GlassBottleBreak_OS_01', .4], [.05, 'whoosh-slow-medium', .6], [1.35, 'cinematic-slam-big', .8, { bright: 2 }], [1.4, 'sting-bold-short', .5], [1.4, 'pop-large-in', .5], [1.48, 'pop-medium-in', .45], [1.56, 'pop-medium-in', .45], [1.64, 'pop-large-in', .45], [1.72, 'pop-medium-in', .45], [1.65, 'shimmer-short-sparkle', .5], [1.95, 'impact-light-firm', .5]]],
  ['courier', 2.8, [['c1', .3]], [[0, 'foley-paper-slide', .6], [.1, 'siren', .1, { dur: 2.9 }]]],
  ['visor', 4.6, [['c2', .8]], [[0, 'digital-scan-clear', .5], [.6, 'digital-radio', .3], [2.6, 'appear-materialise', .7], [2.8, 'engine', .35, { dur: 1.2 }], [3.5, 'reverse-whoosh-medium-strong', .7], [3.6, 'whoosh-medium-hard', .6], [4.0, 'pop-large-in', .8], [4.02, 'impact-medium-firm', .6]]], /* v16: въезд в портал и схлопывание */
  ['soul', 4.4, [['d1', .2], ['s1', AF('d1', .2)]], [[0, 'shimmer-long-soft', .45], [.2, 'reverse-whoosh-long-soft', .35], [-1.1, 'riser-2s-soft', .5], [-1.0, 'shimmer-long-bright', .5]]],
  ['hall', 4.4, [['e1', .2]], [[0, 'murmur', .2, { dur: 6 }], [1.1, 'shimmer-medium-bright', .5], [3.6, 'notification-success-ding-ding', .7]]],
  ['window', 3.2, [['f1', .2]], [[0, 'keyboard-typing-quick-medium', .3], [1.6, 'swipe-fast-soft', .5], [2.2, 'swipe-fast-firm', .5]]],
  ['catsAsk', 2.0, [['f2', .15]], [[0, 'foley-fabric-slide', .4]]],
  ['catsNo', 2.0, [['f3', .2]], [[1.9, 'click-snap-medium', .4]]],
  ['system', 3.4, [['g1', .3]], [[.15, 'impact-medium-firm', .8], [.4, 'digital-power-up', .5], [.7, 'pop-medium-in', .6], [1.65, 'pop-medium-in', .6], [2.6, 'pop-medium-in', .6]]],
  ['slot', 6.0, [['h1', .2], ['h2', SLOT_H2]], [[1.6, 'mechanical-latch-heavy', .8], [1.75, 'rattle', .3, { dur: SLOT_STOP - 1.75 }], [1.75, 'time-clock-fast', .4], [SLOT_H2, 'data-chart-reveal', .4], [SLOT_STOP - .1, 'data-bar-grow', .4], [SLOT_STOP, 'mechanical-switch-heavy', .6], [SLOT_STOP + .18, 'mechanical-switch-heavy', .6], [SLOT_STOP + .36, 'mechanical-switch-heavy', .6], [SLOT_STOP + .45, 'money-coins-pour', .45], [SLOT_STOP + .45, 'notification-failure-wobble', .4]]],
  ['item', 2.6, [['h3', .1]], [[0, 'shimmer-long-bright', .55], [.1, 'cinematic-metal-big', .25, { bright: 2 }]]],
  /* v16: «додеп» — пинг-понг реакций: Бобик → Люмина (очки) → Бобик выпрашивает → наезд на Люмину → Бобик ждёт, «НУ?» → тишина → «пошёл» */
  ['dodep', 2.6, [['h4a', .1]], [[.1, 'foley-fabric-slide', .4], [1.85, 'impact-light-firm', .6]]],
  ['lumA', .8, [], [[.1, 'foley-glass-slide', .6], [.3, 'oc-TOONBoing_BounceCartoony_OS_01', .3]]],
  ['dodep2', 2.0, [['h4b', .05]], [[0, 'whoosh-fast-hard', .4], [.1, 'shimmer-short-sparkle', .4]]],
  ['lumZoom', .9, [], [[0, 'whoosh-slow-hard', .45], [.05, 'bass-rumble-medium', .35]]],
  ['wait', 1.8, D.h4c ? [['h4c', 1.0]] : [], [[.95, 'whoosh-fast-hard', .35]]],
  ['nah', NAH_T + 1.1, [['h5', .45]], [[NAH_T + .05, 'swipe-medium-firm', .7], [NAH_T + .15, 'reverse-whoosh-medium-strong', .6], [NAH_T + .35, 'faller-2s-strong', .6]]],
  ['fall', 3.4, [['i1', .15]], [[0, 'bsb-wind-strong-outside', .5, { dur: 4.5 }], [3.4, 'cinematic-thunder-big', .2], [-2.0, 'faller-2s-strong', .75], [-1.0, 'whoosh-slow-hard', .6]]],
  ['splash', 1.3, [['i2', .35]], [[.1, 'impact-heavy-soft', .9, { bright: 2 }], [.12, 'props-splash', 1, { rate: .7 }], [.16, 'props-splash', .9], [.3, 'oc-WATRBubl_WaterBubbles_LOOP_01', .45, { dur: 1.3 }], [.8, 'props-drip', .5]]],
  ['slime', 4.7, [['j1', .3], ['j2', AF('j1', .2)]], [[0, 'oc-GORESqsh_BloodSquishSlimy_OS_02', .4], [.4, 'pop-small-bubble', .5], [1.7, 'props-drip', .3]]],
  ['gooseUp', 3.8, [['k1', .3]], [[0, 'props-drip', .3], [1.8, 'bass-rumble-medium', .4], [2.4, 'oc-CLOTHFlp_FlagFlapping_LOOP_01', .5, { dur: 1 }], [3.0, 'honk', 1], [3.0, 'impact-heavy-soft', .7, { bright: 2 }]]],
  ['chase', 3.4, [['k2', .2]], [[0, 'honk', .6], [1.0, 'click-snap-medium', .7], [1.05, 'whoosh-medium-soft', .4], [1.9, 'honk', .5], [2.55, 'click-snap-medium', .7], [2.6, 'whoosh-medium-soft', .4]]],
  ['lore3', 4.1, [['k3', .3]], [[0, 'props-book-close', .5], [.4, 'props-page-turn', .5], [3.2, 'notification-alert-clear', .5]]],
  ['corner', 2.75, [['k4', .25]], [[0, 'impact-light-firm', .5], [.8, 'shimmer-short-sparkle', .6], [2.2, 'foley-fabric-slide', .5], [2.36, 'whoosh-medium-hard', .8]]],
  ['throw', 2.5, [], [[0, 'whoosh-slow-hard', .8], [.55, 'cinematic-metal-big', .5, { bright: 2 }], [.55, 'tone-ding-high', .5], [.95, 'cinematic-metal-big', .45, { bright: 2 }], [.95, 'tone-ding-mid', .5], [1.4, 'bonk', 1], [1.42, 'impact-heavy-hard', .9], [2.0, 'impact-deep-soft', .7], [2.35, 'impact-light-soft', .5]]],
  ['levelup', 2.0, [['l1a', .45]], [[0, 'oc-MUSCStngr_LevelUpOrchestral_OS_01', .4], [.3, 'data-countup-medium', .5], [.2, 'shimmer-long-bright', .3]]],
  ['groin', 2.8, [['l1b', .49], ['l2', AF('l1b', .05)], ['l3', AF('l2', .15)]], /* v16: «Ну, почти» — ровно на сковороде и пластинке */ [[0, 'whoosh-medium-hard', .6], [.55, 'cinematic-metal-massive', .3], [.58, 'bonk', .4], [1.05, 'cinematic-metal-big', .3, { bright: 2 }], [1.7, 'data-decrease-short', .6]]],
  ['hellWide', 3.2, [['m1', .4]], [[0, 'bass-rumble-long', .5], [0, 'crackle', .3, { dur: 3.2 }], [1.6, 'cinematic-thunder-big', .4]]], /* v16: адресный план земель демонов */
  ['throne', 3.4, [['m2', .3]], [[0, 'bass-rumble-long', .5], [0, 'crackle', .3, { dur: 4.5 }], [.2, 'cinematic-thunder-big', .3]]],
  ['succ', 2.2, [['m3', .2]], [[0, 'shimmer-medium-soft', .4], [.1, 'foley-fabric-slide', .3]]],
  ['eyes', 3.2, [['m4', .2]], [[.15, 'boom-drop-strong', .7], [1.9, 'cinematic-thunder-massive', .5], [1.9, 'cinematic-drum-massive', .6]]],
  ['walk', 4.4, [['w1', .5], ['w2', AF('w1', .2)]], [[0, 'bsb-wind-foley', .25, { dur: 4.5 }], [.05, 'digital-scan-clear', .35], [.3, 'oc-GORESqsh_BloodSquishSlimy_OS_02', .45], [.75, 'pop-small-bubble', .5], [.99, 'pop-small-bubble', .5], [1.23, 'pop-small-bubble', .5], [1.5, 'data-countup-medium', .4], [2.45, 'pop-large-in', .5], [2.47, 'oc-TOONBoing_BounceCartoony_OS_02', .4], [-.55, 'props-drip', .5]] /* v17: окно-желе */],
  ['forkAsk', 3.4, [['n2', .4]], [[0, 'whoosh-medium-soft', .4], [.5, 'move-bounce', .5], [1.7, 'move-bounce', .4], [2.9, 'move-bounce', .4]]],
  ['split', 4.6, [], /* v17: окно выбора снова на 2 с короче */ [[0, 'whoosh-medium-medium', .5], [.15, 'pop-large-in', .5], [.4, 'pop-large-in', .5], [.7, 'impact-medium-firm', .5], [1.2, 'sting-bright-long', .45], [2.2, 'pop-medium-in', .5]]],
  ['cta', 7.0, [['x1', .9]], [[0, 'whoosh-medium-hard', .5], [1.3, 'pop-large-in', .6], [2.4, 'oc-TOONBoing_BounceCartoony_OS_03', .45], [2.45, 'whoosh-slow-medium', .4], [3.85, 'click-tap-soft', .9], [3.9, 'notification-success-chime', .6], [4.4, 'whoosh-fast-hard', .4], [5.15, 'whoosh-medium-hard', .6], [5.4, 'shimmer-long-bright', .5]]], /* v16: Бобик сверху жмёт «подписаться», Желе смывает его огнетушителем, белый экран */
];

export const SHOTS = []; export const VO = []; let at = 0;
for (const [id, min, vo, cues] of SPEC) {
  const off = {}; vo.forEach(([v, o]) => { off[v] = Array.isArray(o) ? off[o[1]] + D[o[1]] + o[2] : o; });
  const end = Math.max(min, ...vo.filter(q => !q[2]).map(([v]) => off[v] + D[v] + .15));
  const a = Math.round(at * 30) / 30, b = Math.round((at + end) * 30) / 30;
  SHOTS.push({ id, a, b, cues }); vo.forEach(([v]) => VO.push({ id: v, t: +(a + off[v]).toFixed(3), d: D[v], who: SPEAKER[v] })); at = b; }
export const DUR = at;
export const SHOT = Object.fromEntries(SHOTS.map(s => [s.id, s]));
export const HIT_AT = HIT;
// абсолютное время реплики и её i-го слова (для событий, привязанных к голосу)
export const VO_AT = id => (VO.find(v => v.id === id) || { t: 0 }).t;
export const WORD_AT = (id, i) => VO_AT(id) + wt(id, i);

// фразы субтитров: по предложениям, длинные — пополам; слова загораются по голосу
export const CAPS = [];
for (const v of VO) {
  const toks = []; CAP[v.id].split(/\s+/).forEach(w => { if (w === '—' && toks.length) toks[toks.length - 1] += ' —'; else if (w !== '—') toks.push(w); }); const tm = WORDS[v.id] || []; let inA = false;
  const tw = i => v.t + (tm[i] ?? (i * v.d / toks.length));
  const all = toks.map((raw, i) => { if (raw.startsWith('{')) inA = true; const accent = inA; if (raw.includes('}')) inA = false; return { text: raw.replace(/[{}]/g, ''), t: tw(i), accent }; });
  const sents = []; let cur = []; all.forEach((w, i) => { cur.push(w); if (/[.?!…]$/.test(w.text) || i === all.length - 1) { sents.push(cur); cur = []; } });
  const chunks = []; for (const s of sents) { const n = s.length; if (n <= 5) { chunks.push(s); continue; } const k = Math.ceil(n / Math.ceil(n / 4)); for (let i = 0; i < n; i += k) chunks.push(s.slice(i, i + k)); }
  const merged = []; for (const c of chunks) { const l = merged[merged.length - 1]; if (l && (c.length === 1 || l.length === 1) && l.length + c.length <= 4) l.push(...c); else merged.push([...c]); }
  merged.forEach((c, i) => CAPS.push({ who: v.who, vo: v.id, noName: v.id === 'f1' || v.id === 'm3', /* имя уже на плашке знакомства */ a: c[0].t - .05, b: i < merged.length - 1 ? merged[i + 1][0].t - .06 : v.t + v.d + .3, words: c })); }
for (const c of CAPS) { const sh = SHOTS.find(q => c.a + .06 >= q.a && c.a + .06 < q.b); if (sh && c.vo !== 'b1') c.b = Math.min(c.b, sh.b - .02); }
for (let i = 0; i < CAPS.length - 1; i++) CAPS[i].b = Math.min(CAPS[i].b, CAPS[i + 1].a - .02);

// звук: голос, музыка по частям серии, эффекты из SPEC
export const CUES = [];
const S = id => SHOT[id].a;
const GAIN = { n: 4.4, max: 4.4, lumina: 4.6, slime: 4.6, courier: 4.4, king: 7.5, succ: 9 };
VO.forEach(v => CUES.push({ t: v.t, type: 'file', path: `projects/popal/assets/vo/ep1v19/${v.id}.wav`, gain: (GAIN[v.who] ?? 4.4) * (v.id === 'l1a' ? 1.7 : v.id === 'l1b' ? 2.3 : 1) })); /* v19: «Первая победа / Ну, почти» тонули в музыке победы */
const M = 'projects/popal/assets/music/';
const music = (file, t0, t1, gain, from = 0, fin = .05, fout = .4) => CUES.push({ t: t0, type: 'file', path: M + file, gain, from, fin, fout, dur: +(t1 - t0).toFixed(2), voice: false });
/* v15 (2026-12-01, «музыки между собой несвязаны и отвлекают»): одна главная тема (приключение) на весь другой мир — Эльдория,
   победа, финал; меньше смен, тише под голосом. Погоня — та же (понравилась). Король — тёмный гул как старый dark.wav (m-king).
   Победа — обычной громкости и «зажёвывается» (stop) ровно на сковороде в пах + скретч пластинки. get-music.sh собирает m-*.wav. */
const GROIN_HIT = S('groin') + .55;
music('calm.wav', 0, S('street') + .1, .32, 0, .05, .3);                    // v16: как в v13 («до Oculus»): квартира — спокойная тема
music('street.wav', S('street'), S('freeze'), .4, 0, .2, .06);              // улица — синтвейв, обрыв на ударе
music('calm.wav', S('hall') - .6, S('slot') + .3, .34, 6, 1.2, .4);        // v16: тот свет — прежняя тема (v13)
music('m-casino.wav', S('slot'), S('nah') + .7, .42, 0, .3, .7);         // v16: казино на прокрутке и «додепе», стихает на Люмине
music('isekai.wav', S('fall') + .3, S('gooseUp') + 2.6, .4, 0, .6, .5);   // v16: Эльдория до боя — прежняя тема (v13)
music('m-fight.wav', S('gooseUp') + 2.9, S('corner') + .3, .55, 2, .1, .3); // погоня (оставить как было)
CUES.push({ t: S('throw') + 1.4, type: 'file', path: M + 'isekai.wav', gain: .3, noduck: true, from: 30, fin: .1, dur: +(GROIN_HIT - S('throw') - 1.4 + .75).toFixed(2), stop: .75, voice: false }); // победа → зажёвывается
CUES.push({ t: GROIN_HIT - .05, type: 'file', path: 'projects/popal/assets/sfx/record-scratch-4.mp3', gain: .4, dur: 1.2, fout: .3 });
music('m-king.wav', S('hellWide'), S('walk') + .3, .55, 0, .6, .8);          // Король: низкий гул (как было)
music('isekai.wav', S('walk') + .1, S('split') + 3.15, .42, 24, .8, .12);   // главная тема возвращается — обрыв на выстреле дракона
SHOTS.forEach(s => s.cues.forEach(([o, snd, gain, ex]) => { if (!gain) return; const t = +((o < 0 ? s.b : s.a) + o).toFixed(3);
  CUES.push(snd.includes('-') || snd.startsWith('oc') || snd.startsWith('bsb') ? { t, type: 'lib', id: snd, gain, ...(ex || {}) } : { t, type: snd === 'honk' ? 'horn' : snd, gain, ...(snd === 'honk' ? { dur: .35, pitch: 1.9 } : {}), ...(ex || {}) }); }));
/* v15: облачко мыслей (кошки гладят, целуют) и подписка «КОШКОДЕВОЧКИ+» — Freesound CC0 (music-credits.md) */
const FX = 'projects/popal/assets/sfx/', fx = (t, f, gain, dur) => CUES.push({ t: +t.toFixed(3), type: 'file', path: FX + f, gain, ...(dur ? { dur, fout: .3 } : {}) });
fx(S('cta') + .25, 'extinguisher.mp3', .8, 2.3); fx(S('cta') + 4.6, 'extinguisher.mp3', .9, 1.6);
fx(S('wait') + .05, 'crickets.mp3', .7, 1.0); fx(S('nah') + .05, 'crickets.mp3', .5, .5); /* v16: неловкая пауза */
fx(S('catsAsk') + .12, 'kitten-meow.mp3', .5); CUES.push({ t: S('catsAsk') + .15, type: 'lib', id: 'pop-large-bubble', gain: .5 });
fx(S('catsAsk') + .3, 'cat-purr.mp3', .7, 2.2); fx(S('catsAsk') + 1.0, 'kisses.mp3', .8); fx(S('catsAsk') + 1.9, 'kiss-short.mp3', .8);
CUES.push({ t: S('catsNo') + .35, type: 'lib', id: 'pop-medium-in', gain: .5 }, { t: S('catsNo') + .6, type: 'lib', id: 'money-register', gain: .5 }, { t: S('catsNo') + 1.35, type: 'lib', id: 'digital-denied', gain: .6 });
/* v15: финал — дракон рычит, набирает огонь и стреляет на весь экран (Shots3 FIRE_AT = 3.1) */
fx(S('split') + 2.3, 'dragon-roar-short.mp3', .9); fx(S('split') + 3.05, 'dragon-fire.mp3', 1.0, 2.3); fx(S('split') + 3.1, 'flamethrower.mp3', .7, 2.2);
music('calm.wav', S('cta') + .5, DUR, .32, 20, .6, .8);                      // CTA: тема начала — рамка серии
CUES.push({ t: S('split') + 3.1, type: 'lib', id: 'boom-drop-strong', gain: .8 }, { t: S('split') + 3.12, type: 'lib', id: 'impact-heavy-hard', gain: .6 });
['fridge', 'dodep', 'dodep2', 'nah', 'gooseUp', 'chase', 'groin', 'eyes', 'walk'].forEach(id => CUES.push({ t: +(SHOT[id].b - .14).toFixed(3), type: 'lib', id: 'whoosh-medium-hard', gain: .45 })); /* v14: звук склеек «вжух» (Ep1.tsx WHIP) */          // хвост комнаты до последнего кадра

// табло героя (одна функция на весь сериал): серии 2–5 начинаются с итога этой
export const STATS_EP1 = { start: { str: 1, hp: 1, aura: 0 }, end: { str: 2, hp: 1, aura: 100 } };
const EV = () => [{ t: SHOT.levelup.a + .35, str: 2 }, { t: SHOT.levelup.a + .45, aura: 120 }, { t: SHOT.groin.a + 1.7, aura: 100 }];
export function statsAt(t) { const s = { ...STATS_EP1.start, hit: -9, gain: -9, loss: -9 }; let prev = 0;
  for (const e of EV()) { if (t < e.t) break; if (e.str) { s.str = e.str; s.gain = e.t; } if (e.aura != null) { prev = s.aura; s.aura = e.aura; if (e.aura > prev) s.gain = e.t; else s.loss = e.t; s.auraFrom = prev; s.auraAt = e.t; } }
  return s; }
export const HUD_FROM = SHOT.system.a + .55; // табло появляется у богини («СИСТЕМА ПОДКЛЮЧЕНА»)
export const HUD_HIDE = [[SHOT.hellWide.a, SHOT.walk.a], [SHOT.split.a, DUR + 1]]; // в землях демонов табло Макса нет
// v17: высота полосы субтитров по плану — ОДИН источник для Ep1.tsx и автопроверки cap-cover.mjs (раньше копия разошлась → «опять таблички прикрыл»)
export const CAP_TOP = id => id === 'lore3' ? 1440 : id === 'slot' ? 1540 : id === 'forkAsk' ? 600 : id === 'cta' ? 1080 : 1290;
