// «ПОПАЛ», серия 2 «Не трогай уши» v4 (2026-12-02, сценарий v4 по отзыву) — единый модуль серии: планы, голос, субтитры, звук, табло STATS.
// Время плана = max(мин. длительность, реплики + 0,15 с) из durations.json, поэтому перемонтаж не ломает синхрон.
import D from '../data/ep2/durations.json' with { type: 'json' };
import WORDS from '../data/ep2/words.json' with { type: 'json' };
import { STATS_EP1 } from '../ep1/timeline.mjs';

const ROLE = { narrator: 'n', bobik: 'max', lira: 'lira', slime: 'slime', boss: 'imp', imp: 'imp2', sis1: 'elves', sis2: 'elves2', king: 'king', succ: 'succ' };
const LINES = { a1: 'narrator', a2: 'narrator', b1: 'bobik', c1: 'lira', c2: 'narrator', d1: 'bobik', d2: 'lira', d3: 'bobik', d4: 'lira', d5: 'slime',
  e1: 'bobik', e2: 'narrator', e3: 'lira', f1: 'bobik', f2: 'lira', f3: 'lira', g1: 'narrator', h1: 'lira', h2: 'bobik', h3: 'lira', h4: 'slime',
  i1: 'narrator', j1: 'lira', j2: 'bobik', j3: 'lira', k1: 'narrator', k2: 'imp', l1: 'bobik', l2: 'lira', m1: 'lira', m2: 'bobik', m3: 'lira',
  n1: 'boss', n2: 'bobik', o1: 'narrator', o2: 'narrator', p1: 'narrator', q1: 'sis1', q2: 'sis2', q3: 'lira', q4: 'slime', r1: 'narrator', r2: 'king',
  s1: 'succ', s2: 'bobik', s3: 'slime', s4: 'bobik', t1: 'slime', t2: 'slime' };
export const SPEAKER = Object.fromEntries(Object.entries(LINES).map(([k, r]) => [k, ROLE[r]]));
export const NAME = { lira: 'ЛИРА', slime: 'ЖЕЛЕ', imp: 'ГЛАВНЫЙ БЕС', imp2: 'БЕС', elves: 'СЕСТРА ЛИРЫ', elves2: 'СЕСТРА ЛИРЫ', king: 'КОРОЛЬ ДЕМОНОВ', succ: 'ЛИЛИАНА', max: 'БОБИК' };
// субтитры: {слово} — акцент (жёлтым), мат со звёздочкой; число слов = числу слов реплики (тире не считается)
export const CAP = { a1: 'Это {Бобик}. Через минуту он спасёт {трёх эльфиек}. {Случайно}.', a2: 'Вы выбрали {эльфиек}. Дракон {обиделся}.',
  b1: '{Эльфийки!} Наконец-то нормальный {исекай!}', c1: 'Чего уставился?! {Снимай} меня, {бл*ть!}', c2: 'Это {Лира}. Лучшая лучница леса. {Висит}.',
  d1: 'Ты как туда {попала?}', d2: 'Я не попалась. Я {в засаде}.', d3: '{Вниз головой?}', d4: 'Это {эльфийская} засада!', d5: '{Попалась}.',
  e1: '{Мягкая} посадка...', e2: 'Так Бобику {впервые дала} девушка. {По морде}. Минус {десять} ауры.', e3: 'Человек. Со {сковородкой}. Лучше бы {с мечом}.',
  f1: 'А уши {настоящие?}', f2: 'Не {трогай} уши!', f3: '...Ладно. {Ещё раз} тронь.',
  g1: 'Закон мира номер {четыре}: уши эльфиек чувствительнее {в сто раз}. Для Бобика это {рекорд}. Дальше {уха} он ещё не заходил.',
  h1: 'Бесы утащили моих {сестёр}. Пойдёшь {со мной}.', h2: 'А может... {утром?}', h3: '{Сейчас}.', h4: 'Герой {поневоле}.',
  i1: 'Лагерь {бесов}. Сорок бесов, три клетки и барабанщик {без слуха}.', j1: 'План: я {стреляю}, ты {отвлекаешь}.', j2: 'Я лучше тут {постою}.', j3: 'Просто {будь собой}.',
  k1: 'Бобик был собой. {Громко}.', k2: 'О! {Ужин} сам пришёл!', l1: '{Мама...}', l2: 'Не ной. {Бей}.', m1: '{Слева!}', m2: 'Где {лево?!}', m3: '{Должен} будешь.',
  n1: '{Человечишка!} Я сожру твою {сковородку!}', n2: '{Подавись!}', o1: 'Сковорода Судьбы {не промахивается}. Даже {изнутри}.', o2: '{Научился}.',
  p1: 'Аура — {двести пятьдесят}. Для Бобика — почти {слава}.', q1: 'Это нас спас... {он?}', q2: 'Он пахнет {супом}.', q3: 'Он со мной. {Временно}.', q4: 'Ну хоть не {по морде}.',
  r1: 'А тем временем в {землях демонов}...', r2: 'Гусь. Теперь бесы. {Сковородкой}. Лилиана — {приведи его}. Тихо.',
  s1: 'Привет, {сладкий}. Скучаешь? Пойдём со мной... {Одна ночь} — только ты и я.', s2: 'Со мной?! {Ночь?!}', s3: 'Это {ловушка}.', s4: '...Но {какая}.',
  t1: '{Согласиться} или {отказать}? Пишите в комментах!', t2: 'И {подпишитесь}, а то Лира {пристрелит}.' };

const wt = (id, i) => (WORDS[id] || [])[i] ?? i * D[id] / 8;
const AF = (id, gap = .25) => ['after', id, gap];
// [id плана, мин. длительность, [[реплика, сдвиг от начала плана]], [[сдвиг, звук, громкость, доп.]]]
// звук: строка с дефисом/oc-/bsb- — библиотека (tools/sfx-find.py), иначе — синтез tools/sfx.py; отрицательный сдвиг — от конца плана
const SPEC = [
  ['cold', 3.0, [['a1', .2]], [[0, 'riser-1s-soft', .35], [.1, 'time-clock', .5, { dur: 3 }], [.05, 'whoosh-medium-hard', .5], [.08, 'impact-heavy-hard', .5]]],
  ['fork', 2.6, [['a2', .15]], [[0, 'whoosh-medium-soft', .45], [.9, 'bsb-wind-foley', .25, { dur: 1.2 }], [1.6, 'impact-light-soft', .5], [1.62, 'foley-wood-touch', .5]]],
  ['hook', 3.6, [['b1', .7]], [[0, 'bsb-wind-foley', .2, { dur: 3.8 }], [.1, 'brush', .5, { dur: .8 }], [1.0, 'shimmer-medium-sparkle', .5], [1.6, 'pop-small-bubble', .4]]],
  ['net', 3.0, [['c1', .55]], [[0, 'brush', .6, { dur: .5 }], [.05, 'pop-large-out', .5], [.2, 'whoosh-fast-soft', .45], [.55, 'oc-CLOTHFlp_FlagFlapping_LOOP_01', .3, { dur: .8 }]]],
  ['dex', 3.4, [['c2', .35]], [[0, 'pop-medium-in', .55], [.25, 'digital-power-up', .4], [.6, 'pop-small-in', .45], [1.0, 'pop-small-in', .45], [1.4, 'pop-small-in', .45], [-1.0, 'impact-light-soft', .4]]],
  ['ping', 5.0, [['d1', .2], ['d2', AF('d1', .15)], ['d3', AF('d2', .12)], ['d4', AF('d3', .12)]], [[0, 'whoosh-fast-soft', .35]]],
  ['slimeP', 1.6, [['d5', .3]], [[0, 'pop-small-bubble', .45], [.2, 'oc-GORESqsh_BloodSquishSlimy_OS_01', .25]]],
  ['throw', 2.6, [], [[.3, 'foley-fabric-slide', .4], [.9, 'whoosh-medium-hard', .7], [1.35, 'cinematic-metal-big', .5, { bright: 2 }], [1.37, 'tone-ding-high', .5], [1.4, 'click-snap-firm', .8], [1.5, 'oc-CLOTHFlp_FlagFlapping_LOOP_01', .4, { dur: .6 }], [1.7, 'whoosh-slow-medium', .5], [2.15, 'impact-light-soft', .5]]],
  ['land', 2.6, [['e1', 1.2]], [[0, 'impact-light-soft', .6], [.05, 'foley-fabric-slide', .5], [.45, 'whoosh-slow-medium', .5], [.85, 'impact-heavy-soft', .9, { bright: 2 }]]],
  ['slap', 3.2, [['e2', .8]], [[.05, 'foley-fabric-slide', .4], [.4, 'whoosh-fast-soft', .5], [.5, 'impact-light-firm', .9], [.5, 'oc-GORESqsh_BloodSquishSlimy_OS_02', .15], [-1.2, 'data-decrease-short', .6]]],
  ['stand', 2.8, [['e3', .3]], [[0, 'foley-fabric-slide', .5], [.3, 'foley-fabric-slide', .3]]],
  ['ears', 2.8, [['f1', .3], ['f2', AF('f1', .15)]], [[.3, 'impact-light-soft', .5], [1.2, 'pop-small-bubble', .5], [1.6, 'whoosh-fast-soft', .5], [1.65, 'pop-medium-out', .5]]],
  ['earsYes', 2.4, [['f3', .75]], [[0, 'bsb-wind-foley', .15, { dur: 1 }], [.75, 'shimmer-medium-soft', .4], [.8, 'heartbeat', .5, { dur: 1.2 }]]],
  ['law', 5.0, [['g1', .3]], [[0, 'whoosh-medium-soft', .4], [.1, 'pop-small-in', .5], [.6, 'notification-alert-clear', .4]]],
  ['sisters', 4.0, [['h1', .3], ['h2', AF('h1', .3)], ['h3', AF('h2', .2)]], [[0, 'bass-rumble-medium', .3], [.4, 'bsb-heavy-chain', .3]]],
  ['drag', 2.0, [['h4', .6]], [[.1, 'foley-fabric-slide', .5], [.2, 'transform-stretch', .4], [.6, 'whoosh-fast-soft', .4]]],
  ['camp', 4.2, [['i1', .4]], [[0, 'crackle', .35, { dur: 4.4 }], [0, 'thud', .55], [.5, 'thud', .55], [1.0, 'thud', .55], [1.5, 'thud', .55], [2.0, 'thud', .55], [2.5, 'thud', .55], [3.0, 'thud', .55], [3.5, 'thud', .55]]],
  ['plan', 4.0, [['j1', .3], ['j2', AF('j1', .15)], ['j3', AF('j2', .15)]], [[0, 'crackle', .2, { dur: 5.6 }], [0, 'brush', .3, { dur: .8 }]]],
  ['oops', 4.2, [['k1', 1.05], ['k2', AF('k1', .3)]], [[.0, 'oc-FGHTImpt_Kick_OS_01', .7], [.2, 'click-snap-firm', .9], [.2, 'foley-wood-touch', .6], [.55, 'whoosh-fast-soft', .5], [.85, 'cinematic-metal-big', .8, { bright: 2 }], [.9, 'props-splash', .6], [1.15, 'boom-drop-strong', .4]]],
  ['backs', 2.8, [['l1', .35], ['l2', AF('l1', .2)]], [[0, 'props-splash', .5], [.05, 'whoosh-fast-soft', .5], [.4, 'impact-light-soft', .5], [.6, 'riser-2s-soft', .35], [1.0, 'sting-bold-short', .4]]],
  ['fight', 4.4, [['m1', 1.25], ['m2', AF('m1', .05)], ['m3', 3.6]], [[.2, 'foley-wood-touch', .5], [.6, 'swish-hard', .7], [.62, 'whoosh-fast-soft', .5], [.86, 'impact-light-firm', .8], [1.75, 'swish-hard', .6], [1.95, 'bonk', .9], [1.96, 'impact-medium-firm', .5], [2.55, 'swish-hard', .6], [2.75, 'bonk', .9], [2.76, 'impact-medium-firm', .5], [3.25, 'swish-hard', .7], [3.36, 'impact-light-firm', .8]]],
  ['boss', 4.0, [['n1', .45], ['n2', AF('n1', .2)]], [[0, 'bass-rumble-long', .4], [.3, 'impact-heavy-hard', .7, { bright: 2 }], [1.0, 'impact-heavy-hard', .6, { bright: 2 }]]],
  ['rico', 3.0, [['o1', 1.7]], [[.4, 'whoosh-slow-hard', .45], [.7, 'bonk', .7], [1.0, 'bonk', .7], [1.35, 'oc-GORESqsh_BloodSquishSlimy_OS_02', .5], [1.37, 'pop-large-in', .6], [1.75, 'bonk', .6], [2.0, 'cinematic-metal-massive', .6], [2.02, 'bonk', 1], [2.03, 'impact-heavy-hard', .9], [2.4, 'pop-medium-out', .6]]],
  ['catch', 2.2, [['o2', 1.15]], [[0, 'whoosh-medium-soft', .5], [.55, 'whoosh-fast-soft', .5], [.9, 'impact-light-firm', .7], [.92, 'tone-ding-high', .4]]],
  ['levelup', 3.6, [['p1', .5]], [[0, 'oc-MUSCStngr_LevelUpOrchestral_OS_01', .6], [.3, 'data-countup-medium', .5], [.2, 'shimmer-long-bright', .45]]],
  ['freed', 4.4, [['q1', .6], ['q2', AF('q1', .2)], ['q3', AF('q2', .25)]], [[0, 'mechanical-latch-heavy', .6], [.2, 'bsb-heavy-chain', .3], [.5, 'props-splash', .25]]],
  ['slimeQ', 1.8, [['q4', .3]], [[0, 'pop-small-bubble', .45]]],
  ['throne', 5.6, [['r1', .3], ['r2', AF('r1', .35)]], [[0, 'bass-rumble-long', .5], [0, 'crackle', .3, { dur: 5 }], [.2, 'cinematic-thunder-big', .3]]],
  ['campfire', 5.0, [['s1', .8]], [[0, 'crackle', .35, { dur: 5.2 }], [.3, 'reverse-whoosh-medium-strong', .45], [.6, 'shimmer-long-soft', .5]]],
  ['trap', 4.0, [['s2', .25], ['s3', AF('s2', .25)], ['s4', AF('s3', .35)]], [[0, 'crackle', .25, { dur: 4.2 }], [.25, 'pop-small-bubble', .4]]],
  ['ask', 3.4, [['t1', .35]], [[0, 'whoosh-medium-soft', .4], [.5, 'move-bounce', .5], [1.7, 'move-bounce', .4], [2.9, 'move-bounce', .4]]],
  ['split', 5.0, [['t2', 2.0]], [[0, 'whoosh-medium-medium', .5], [.15, 'pop-large-in', .5], [.4, 'pop-large-in', .5], [.7, 'impact-medium-firm', .5], [1.2, 'sting-bright-long', .4], [-1.6, 'whoosh-fast-soft', .6], [-1.4, 'impact-light-firm', .8], [-1.38, 'foley-wood-touch', .6]]],
];

export const SHOTS = []; export const VO = []; let at = 0;
for (const [id, min, vo, cues] of SPEC) {
  const off = {}; vo.forEach(([v, o]) => { off[v] = Array.isArray(o) ? off[o[1]] + D[o[1]] + o[2] : o; });
  const end = Math.max(min, ...vo.map(([v]) => off[v] + D[v] + .15));
  const a = Math.round(at * 30) / 30, b = Math.round((at + end) * 30) / 30;
  SHOTS.push({ id, a, b, cues }); vo.forEach(([v]) => VO.push({ id: v, t: +(a + off[v]).toFixed(3), d: D[v], who: SPEAKER[v] })); at = b; }
export const DUR = at;
export const SHOT = Object.fromEntries(SHOTS.map(s => [s.id, s]));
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
  merged.forEach((c, i) => CAPS.push({ who: v.who, vo: v.id, a: c[0].t - .05, b: i < merged.length - 1 ? merged[i + 1][0].t - .06 : v.t + v.d + .3, words: c })); }
for (const c of CAPS) { const sh = SHOTS.find(q => c.a + .06 >= q.a && c.a + .06 < q.b); if (sh) c.b = Math.min(c.b, sh.b - .02); }
for (let i = 0; i < CAPS.length - 1; i++) CAPS[i].b = Math.min(CAPS[i].b, CAPS[i + 1].a - .02);

// звук: голос, музыка по частям серии, эффекты из SPEC
export const CUES = [];
const S = id => SHOT[id].a, E = id => SHOT[id].b;
const GAIN = { n: 4.4, max: 4.4, lira: 4.6, slime: 4.6, imp: 4.6, imp2: 4.6, elves: 4.6, elves2: 4.6, king: 7.5, succ: 9 };
VO.forEach(v => CUES.push({ t: v.t, type: 'file', path: `projects/popal/assets/vo/ep2v4t/${v.id}.wav`, gain: GAIN[v.who] ?? 4.4 }));
const M = 'projects/popal/assets/music/';
const music = (file, t0, t1, gain, from = 0, fin = .05, fout = .4) => CUES.push({ t: +t0.toFixed(2), type: 'file', path: M + file, gain, from, fin, fout, dur: +(t1 - t0).toFixed(2), voice: false });
music('isekai.wav', 0, S('net'), .36);                                     // главная тема Эльдории (как в с.1)
music('calm.wav', S('net') + .1, S('sisters'), .3, 4);
music('dark.wav', S('sisters'), S('camp'), .3);
music('camp.wav', S('camp'), S('oops') + .85, .3);                     // «барабанщик без слуха» — обрывается на котле
music('m-fight.wav', S('backs') + .6, E('rico') - .9, .5, 2, .1, .3);  // бой — трек погони из с.1 («прям вау»); пауза перед КРИТ
music('isekai.wav', S('levelup') + .2, S('throne'), .36, 20);
music('m-king.wav', S('throne'), S('campfire'), .55, 0, .6, .8);       // Король — его тема из с.1
music('sultry.wav', S('campfire'), S('ask'), .32);
music('isekai.wav', S('ask'), DUR, .34, 40);
SHOTS.forEach(s => s.cues.forEach(([o, snd, gain, ex]) => { if (!gain) return; const t = +((o < 0 ? s.b : s.a) + o).toFixed(3);
  CUES.push(snd.includes('-') || snd.startsWith('oc') || snd.startsWith('bsb') ? { t, type: 'lib', id: snd, gain, ...(ex || {}) } : { t, type: snd === 'honk' ? 'horn' : snd, gain, ...(snd === 'honk' ? { dur: .35, pitch: 1.9 } : {}), ...(ex || {}) }); }));
CUES.push({ t: DUR - 2.5, type: 'wind', gain: .22, dur: 2.5 });
const FX = 'projects/popal/assets/sfx/', fx = (t, f, gain, dur) => CUES.push({ t: +t.toFixed(3), type: 'file', path: FX + f, gain, ...(dur ? { dur, fout: .3 } : {}) });
fx(S('earsYes') + .05, 'crickets.mp3', .5, .8);                         // пауза перед «Ладно»
fx(S('oops') + 1.4, 'crickets.mp3', .5, 1.0);                           // все бесы разом повернулись
fx(S('fork') + .8, 'dragon-roar-short.mp3', .25, 1.0);                  // обиженный вздох дракона (тихо)          // хвост до последнего кадра

// табло героя (v4: рост скромный — «1000 ауры много, это только начало»): 2 · 1 · 100 → −10 → 3 · 2 · 250
export const STATS_EP2 = { start: STATS_EP1.end, end: { str: 3, hp: 2, aura: 250 } };
const EV = () => [{ t: S('slap') + 1.6, aura: 90 }, { t: S('levelup') + .55, str: 3 }, { t: S('levelup') + .75, hp: 2 }, { t: S('levelup') + .95, aura: 250 }];
export function statsAt(t) { const s = { ...STATS_EP2.start, hit: -9, gain: -9, loss: -9 }; let prev = 0;
  for (const e of EV()) { if (t < e.t) break; if (e.str) { s.strGain = e.str - s.str; s.strAt = e.t; s.str = e.str; s.gain = e.t; } if (e.hp) { s.hpGain = e.hp - s.hp; s.hpAt = e.t; s.hp = e.hp; s.gain = e.t; } if (e.aura != null) { prev = s.aura; s.aura = e.aura; if (e.aura > prev) s.gain = e.t; else s.loss = e.t; s.auraFrom = prev; s.auraAt = e.t; } }
  return s; }
export const HUD_FROM = S('hook') + 1.2;                                   // табло без голоса — при входе в лес
export const HUD_HIDE = [[S('dex'), E('dex')], [S('law'), E('law')], [S('throne'), S('campfire')], [S('ask'), DUR + 1]];
export const CAP_TOP = id => id === 'cold' ? 1400 : id === 'dex' ? 1500 : id === 'law' ? 1500 : id === 'ask' ? 1580 : id === 'split' ? 1640 : 1290;
