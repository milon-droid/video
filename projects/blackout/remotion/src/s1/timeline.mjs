import { VO_DUR } from './vo-dur.mjs';
import { VO_ENV } from './vo-env.mjs';
// «Блэкаут» с.1 «Тень над Алматы» v6 (2026-12-03): 2.5D; v11b — озвучка ElevenLabs (assets/vo11, scripts/vo-eleven.py). Реплики — субтитрами с биркой имени,
// длительность реплики = время на чтение. Всё время в кадре (HUD, часы) — из одной функции clockAt.
// SPEC: [id плана, мин. длительность, [[реплика, сдвиг | AF(после реплики)]], [[сдвиг, звук, громкость, доп.]], {clock, net}]
export const NAME = { cred1: 'КРЕДИТОР', cred2: 'КРЕДИТОР', shopk: 'ПРОДАВЕЦ', shopw: 'ПРОДАВЩИЦА', apa: 'АПА', oper: 'ОПЕРАТОР', c3: 'ПОКУПАТЕЛЬ', asaba: 'АСАБА', g3: 'ГОСТЬЯ', singer: 'ПЕВЕЦ', seller: 'ПРОДАВЩИЦА', walker: 'ХОЗЯИН', sum: 'ЖАЗИРА', tom: 'ТИМУР', alikT: 'АЛИХАН · ПРО СЕБЯ', bekaT: 'БЕКА · ПРО СЕБЯ', diasT: 'ДИАС · ПРО СЕБЯ', gen: 'СОСЕД', neib: 'СОСЕДКА', aru: 'АРУЖАН', aruK: 'АРУЖАН', diasK: 'ДИАС', nurP: 'НУРСУЛТАН', nurKb: 'НУРСУЛТАН', nurK: 'НУРСУЛТАН', timur: 'ТИМУР', teach: 'УЧИТЕЛЬНИЦА', dias: 'ДИАС', beka: 'БЕКА', alik: 'АЛИХАН', anchor: 'ДИКТОР', nar: 'РАССКАЗЧИК', alish: 'НҰРСҰЛТАН', man: 'ВОДИТЕЛЬ', woman: 'ПРОХОЖАЯ', man2: 'МОЙЩИК', babu: 'БАБУШКА', drv: 'ВОДИТЕЛЬ', pas: 'ПАССАЖИРКА', pasm: 'ПАССАЖИР', tour1: 'ТУРИСТ', tour2: 'ТУРИСТКА', cond: 'КОНТРОЛЁР', zhen: 'ЖЕНЩИНА', dev: 'ДЕВУШКА', dad: 'ОТЕЦ', kid: 'РЕБЁНОК' }; // с.2: Алишер, водитель на перекрёстке
export const SPEAKER = {};
export const CAP = {
  // v16b: нарратор (пока без голоса — только субтитры): слов больше, чем у диалогов
  n1: ['nar', 'Девятнадцать пятьдесят восемь. Через пять минут весь Алматы {погаснет}.'], // V5
  n2: ['nar', 'Бека. {Шутит, даже когда не смешно.}'], // V7c: «Готовит только по телевизору» убрано
  n2b: ['nar', 'Сам он — {из Атырау}.'], // v18: новый текст, без голоса — «когда представишь Беку, скажи что он с Атырау»
  n3: ['nar', 'На звонки мамы у него {один ответ}.'],
  n4: ['nar', 'Алихан. Первый по {GPA} в КБТУ. У него всегда {есть план}.'], // V5
  n5: ['nar', 'Часы деда. Сорок лет безостановочно. {Запомните.}'], // V5
  n6: ['nar', 'Диас. Главный {красавчик потока}.'], // V5
  n6b: ['nar', 'Аружан он подводил {уже дважды}.'], // V5: на зуме двух его «не смогу»
  n7: ['nar', 'Признаться ей он {так и не решился}.'], // V5
  n8: ['nar', 'Никто в городе ещё не знал, что запад {уже молчит}.'],
  n9: ['nar', 'Ему ничего не грозило. Но тот, кто знает больше, {и боится больше.}'], // V7d: выбор пользователя; джей-кат — «Ему» над часами
  n9v: ['nar', 'Виду он {не подавал}.'], // V7d: на реакциях, у Алихана пульс
  n10: ['nar', 'Мама Беки живёт {в Атырау}.'],
  n11: ['nar', 'В двадцать ноль три тьма дошла до Алматы. {Ровной линией.}'],
  n12: ['nar', 'И впервые за два года он решился {написать правду}.'],
  // v17 (правка: «рассказчик не про все здания — общая инфа и напряжение»): w1, w2 — новый текст, без голоса (только субтитры)
  w1: ['nar', 'Город гас {квартал за кварталом}.'],
  w2: ['nar', 'Без вспышки. {Без звука.}'],
  a13: ['alik', 'Весь город во тьме. {Свет только от фар.}'],
  n13: ['nar', 'Первым погас {КБТУ}.'],
  n14: ['nar', 'Следом — {«Казахстан»}.'],
  n15: ['nar', 'Потом {собор}.'],
  n17: ['nar', 'Сеть появилась {на полсекунды}.'],
  n18: ['nar', 'В подъезде горела только {аварийная лампа}.'], // v18: новый текст, без голоса
  n16: ['nar', 'Ни света. Ни связи. Но кто-то {знал, куда стучать}.'],
  h0: ['anchor', 'Оставайтесь дома! {Не выходите на улицу!}'],
  h1: ['beka', 'Вы... кого-нибудь... {ждёте?}'], // 2026-12-05: одна фраза целиком (дубль, ближайший к эталону пользователя)
  h2: ['beka', '{ждёте?}'], // 2026-12-05: слитно шёпотом, через 0,3 после h1
  b0: ['beka', 'Ваш ужин готов. Как всегда — {шедевр}. Не благодарите.'],
  d9: ['dias', 'У меня свидание, какой {доширак}?'], // V7c: шутка перед «Бека. Шутит, даже когда не смешно»
  b12: ['beka', 'Зато мало {потратишься}.'],
  b2: ['beka', 'Мам, {потом}.'], // V5
  a1: ['alik', 'Не мешайте. У меня завтра {рубежка}.'],
  b3: ['beka', 'Кто вообще носит часы, которые {надо заводить?}'],
  a2: ['alik', 'Дедушкины. {Сорок лет} — ни разу не остановились.'],
  d1: ['dias', 'Ну {конечно}...'],
  b4: ['dias', '{Землетрясение?..}'],
  a3: ['alik', 'Не трясёт. {Гудит.}'],
  d2: ['beka', 'Это что {за хрень?!}'], // V5: говорит Бека
  b5: ['beka', 'Учения, наверное. Ща {чекну паблики}.'],
  a4: ['alik', 'Учения не летают так низко. {И без огней.}'],
  a5: ['alik', 'Военный. Без огней. На флайтрадаре его нет. А курс — {с запада}.'], // V5: «откуда он узнал, что с запада?» — по горам
  b6: ['nar', '{Вайфай лёг.} И сеть тоже.'], // V5: рассказчик
  a6: ['alik', '{Всё сразу?!}'],
  d3: ['dias', 'Давай же... {давай}...'],
  b7: ['beka', 'Мама... {ну возьми}...'],
  a7: ['alik', 'Так. {Новости.}'],
  t1: ['anchor', 'Внимание. {Экстренное сообщение.}'],
  t2: ['anchor', 'Свет отключился на юге России, в {Восточной Европе}, на Кавказе.'],
  t3: ['anchor', 'Очевидцы сообщают об {аномальных грозах}.'],
  a8: ['alik', 'Это не авария. Оно гаснет {не пятнами}.'],
  a9: ['alik', 'Это не авария. Оно {идёт}. {Ровной линией.}'],
  t4: ['anchor', 'Простите... Обесточены Орал, Актобе... {Атырау}...'],
  b8: ['beka', '{Атырау?..}'],
  t5: ['anchor', 'В Атырау погас свет. {Связи с городом н—}'],
  d4: ['dias', 'Она в такси. {Я пойду за ней.}'], // V5
  a10: ['alik', 'Куда? Связи нет. Ты её {даже не найдёшь.}'],
  d5: ['dias', 'Я её уже два раза подвёл. {Третьего не будет.}'],
  d6: ['dias', '...Как оно {дошло?}'],
  d7: ['dias', '{Кто это?..}'],
  a11: ['beka', 'Соседи так {не стучат}...'],
  b9: ['beka', 'Мама там... {в Атырау}.'],
  b10: ['beka', 'Приятного нам аппе... {тита}.'], // 2026-12-05: одна фраза целиком // V4: садится за стол, до гула — без голоса
  b11: ['beka', '{тита}.'], // V4: договаривает уже под тряску
  a12: ['alik', 'Тихо! {Слушайте.}'],
  d8: ['dias', 'Она {не отвечает}...'], // V5
  n19: ['nar', 'Связь исчезла полностью. Но {свет ещё оставался}.'], // V5: «был один источник»
  n21: ['nar', 'Что-то идёт {с запада}.'], // V6: на наезде к сообщению «с запада» (2:43)
  n20: ['nar', 'Темнота. Тишина. И в этой тишине — {шаги на лестнице}.'], // V5: тревога на чёрном
};
const nw = id => CAP[id][1].replace(/\(.*?\)/g, '').split(/\s+/).filter(w => w && w !== '—').length;
// время на чтение: 0,6 с + 0,33 с на слово (как ПОПАЛ с.3)
export const N19_CUT = 1.8; // V7e-2: кат на кадр с телевизором перед «…но свет ещё оставался» (n19 1,98 с)
export const TVON_LEAD = 1.75; // хвост n19 (≈1,6 с) на кадре TvOn до «Так. Новости»
export const N9_LEAD = .22; // V7d-2: сколько n9v звучит над часами до ката на реакции (джей-кат)
export const D = Object.fromEntries(Object.keys(CAP).map(id => [id, +(VO_DUR[id] ? VO_DUR[id] + .12 : 0.6 + 0.33 * nw(id)).toFixed(2)])); // не короче голоса; V7d-2: есть голос — по голосу (минимум по словам держал паузы после ускоренных реплик: «всё ещё медленно»)
const AF = (id, gap = .2) => ['after', id, gap];
// часы истории по планам (HUD «АЛМАТЫ · 19:58»), net: сеть есть / нет
export const SPEC = [
  ['hook', 8.1, [['h0', .05], ['h1', 4.4]], [[0, 'crackle', .16, { dur: 2.8 }], [0, 'digital-breach', .35], [.9, 'digital-corrupt', .3], [2.0, 'digital-corrupt', .32], [1.4, 'elec3', .5, { from: 2.0, dur: 1.5, fin: 1.1 }], [2.9, 'bsb-crt-off', .7], [2.91, 'click-rocker-firm', .4], [3.4, 'knock', 1.0], [3.58, 'knock', 1.0], [3.76, 'knock', 1.0], [3.94, 'knock', 1.0], [4.12, 'knock', 1.0], [4.3, 'bsb-heartbeat-slow', .28, { dur: 3.2 }], [5.6, 'creak', 1.8, {}], [5.88, 'flash', 1, {}], [7.6, 'arc', 1.6, {}], [7.63, 'boom', 1.7, {}], [7.65, 'impact-deep-hard', .7], [7.67, 'cinematic-thunder-big', .3]], { clock: '20:03', net: 0 }], // v17: выпуск → обрыв → тишина → стук → поворот к двери → «Вы кого-нибудь… ждёте?» → удар тока
  ['title', 4.0, [], [[0, 'hum50', .25, { dur: 1.7 }], [.2, 'hum50', .3, { dur: 1.4, attack: 1.2 }], [1.6, 'powerdown', .55, { dur: 1.1 }], [2.5, 'impact-deep-hard', .5], [2.55, 'cinematic-thunder-big', .25]], { clock: null, speed: 1.14 }] /* v18d: заставка 3,5 с (+1 с) */,
  ['facade', 3.9, [['n1', .4]] /* V7d-2: «первая реплика в адресном плане медленно» */, [[0, 'bsb-city-center', .45, { dur: 5.6 }], [.68, 'whoosh-fast-soft', .35], [.75, 'click-tap-firm', .5], [.6, 'bsb-bird-wings-flight', .5], [1.3, 'bsb-bird-wings-flight-2', .55], [2.4, 'bsb-bird-wings-flight', .45], [2.2, 'horn', .12, { dur: .4 }]], { clock: '19:58', net: 1 }],
  // v16: «после адресника — изысканная готовка сверху, зум-аут — доширак»; шутка про говядину убрана
  ['cook', 5.0, [['b0', 1.75, { l: 1 }]], [[.05, 'swish-hard', .5], [.25, 'swish-hard', .5], [.45, 'swish-hard', .5], [.65, 'swish-hard', .5], [.9, 'whoosh-fast-soft', .35], [1.0, 'transform-fill', .45], [1.7, 'whoosh-fast-soft', .35], [1.85, 'oc-CERMImpt_CeramicSmallImpact_OS_01', .35], [2.6, 'whoosh-fast-soft', .35], [2.7, 'click-tap-medium', .3], [2.95, 'click-tap-medium', .3], [3.6, 'tone-ding-high', .5]], { clock: '19:58', net: 1 }],
  ['dosh', 2.0, [['d9', .3], ['b12', AF('d9', .2)], ['n2', AF('b12', .35), { l: true }]], [[0, 'scratch', .6, { dur: .55 }], [.6, 'foley-glass-touch', .3], [1.3, 'foley-glass-touch', .25], [1.95, 'whoosh-fast-soft', .35]], { clock: '19:58', net: 1 }], // v18: наезд из общего в стакан → крупно → отъезд
  ['kitchen', +(D.n2 - .5 + .25).toFixed(2), [], [[0, 'bsb-apartment-closed-window', .35, { dur: 5.4 }]], { clock: '19:58', net: 1 }], // V7: кухня — до конца «Бека. Шутит…»
  ['bekaAt', 1.56, [['n2b', .2]] /* V7f-2: «пауза в полсекунды достаточно» — 0,5 с до n3 */, [[0, 'bsb-apartment-closed-window', .3, { dur: 1.5 }], [.1, 'whoosh-fast-soft', .25]], { clock: '19:58', net: 1 }], // V7: «Сам он — из Атырау» — крупно Бека
  ['watch', 3.0, [['n3', .2], ['b2', AF('n3', .2)]] /* V7e-2: «после „потом“ поменьше паузу» */, [[.2, 'phone-vibrate-hand', .7], [.6, 'phone-vibrate-hand', .7], [1.1, 'swipe-fast-soft', .6], [1.2, 'click-tap-firm', .5], [2.4, 'click-tap-medium', .4], [2.6, 'notification-message-out-clear', .3]], { clock: '19:58', net: 1 }],
  ['alik', 5.6, [['a1', .25], ['n4', AF('a1', .3)]], [[0, 'keyboard-letter-medium', .35], [.25, 'keyboard-letter-medium', .3], [.5, 'keyboard-letter-firm', .3], [1.0, 'keyboard-letter-medium', .3], [1.3, 'keyboard-letter-soft', .3]], { clock: '19:59', net: 1 }],
  ['grandpa', 4.05, /* V7f-2: «ровно 3:00» — хвост тишины */ [['n5', .5]], [[0, 'time-clock', .45, { dur: 5.8 }], [1.8, 'whoosh-fast-soft', .3], [2.15, 'click-clip-medium', .3], [2.39, 'click-clip-medium', .3], [2.63, 'click-clip-medium', .3], [2.87, 'click-clip-medium', .3], [3.11, 'click-clip-medium', .3], [3.35, 'click-clip-medium', .3]], { clock: '19:59', net: 1 }],
  ['iron', 3.2, [['n6', .3]], [[0, 'bsb-steam-hiss', .1, { dur: 1.2 }], [.9, 'phone-vibrate-table', .7], [1.8, 'notification-message-in-clear', .5]], { clock: '19:59', net: 1 }],
  ['chat', 9.2, [['n6b', .3], ['n7', 5.6]], [[.3, 'whoosh-fast-soft', .3], [2.65, 'whoosh-fast-soft', .25], [2.8, 'notification-message-in-soft', .45], [3.2, 'notification-message-in-clear', .5], [3.8, 'notification-message-in-clear', .5], ['type', 4.2, 5.7, .3], ['del', 6.0, 6.8, .25], ['type', 7.0, 7.9, .3], [8.1, 'notification-message-out-clear', .6]], { clock: '19:59', clockAt: [[8.1, '20:00']], net: 1, speed: 1.3 }],
  ['burn', 2.6, [['d1', .9]], [[0, 'bsb-steam-hiss', .2, { dur: 1.5 }], [.6, 'hiss', .1, { dur: 1 }]], { clock: '20:00', net: 1 }],
  // v16: Бека садится есть → стакан трясёт → бульон проливается (сначала доширак, потом «землетрясение»)
  ['eat', 3.3, [['b10', .3]], [[.1, 'foley-fabric-slide', .5], [.35, 'impact-light-soft', .4], [.9, 'foley-glass-touch', .3], [1.65, 'bass-rumble-short', .4], [1.75, 'tinkle', .3, { dur: 1.3 }]], { clock: '20:00', net: 1 }],
  ['ripple', 2.2, [], [[0, 'bass-rumble-short', .4], [.1, 'rattle', .3, { dur: 2.0 }], [.3, 'tinkle', .3, { dur: 1.2 }], [.55, 'props-splash', .6], [.9, 'props-splash', .45], [1.4, 'props-splash', .35]], { clock: '20:00', net: 1 }],
  ['under', 1.9, [['b4', .2]], [[0, 'rattle', .25, { dur: 3.2 }], [.2, 'foley-fabric-slide', .6], [.25, 'impact-light-soft', .5]], { clock: '20:00', net: 1 }],
  // v16: ещё кадр — истребитель проносится над всем городом
  ['jet', 2.8, [], [[0, 'bsb-airplane-pass-1', .7, { offset: 3.4, dur: 4.2 }], [.7, 'impact-heavy-hard', .25], [.8, 'leaves', .3, { dur: 1.6 }]], { clock: '20:01', net: 1 }], // V7b: «где кадр убрали — лучше заново добавь»
  ['jetCity', 2.6, [['n8', .2, { tail: .5 }]], [[0, 'jet', .6, { dur: 3.0, peak: .5 }], [.6, 'bass-rumble-medium', .22], [1.1, 'horn', .1, { dur: .4 }]], { clock: '20:01', net: 1 }], // V7d: «запад уже молчит — полсекунды и кат»
  ['shake', 2.2, [['d2', .25]], [[0, 'rattle', .4, { dur: 1.2 }], [0, 'tinkle', .4, { dur: 1.2 }], [.05, 'impact-medium-firm', .45], [.4, 'foley-glass-touch', .35]], { clock: '20:01', net: 1 }],
  ['window', 3.8, [['a5', .3]], [[.4, 'horn', .14, { dur: .5 }], [1.4, 'horn', .1, { dur: .3 }], [4.1, 'bass-rumble-medium', .3]] /* V7d-2: мин. было 5.0 — держал паузу после ускоренной a5 */, { clock: '20:01', net: 1 }],
  ['feed', 3.0, [['b6', 1.0]], [[.1, 'swipe-medium-soft', .45], [.5, 'swipe-medium-soft', .45], [1.0, 'digital-corrupt', .3], [1.4, 'oc-UIAlert_CasualPopsError_OS_01', .45]], { clock: '20:01', net: 0, netAt: .9 }],
  // v16b: ровный сплит — Диас пишет Аружан · часы деда встали · Бека звонит маме, не берёт (кадры dchat и mama убраны)
  // v17: сплит разбит на отдельные кадры: переписка → смарт-часы → часы деда встали → лица
  // v18d: «3 кадра отдельно не надо — всё в сплит-экран, потом в сплите их реакция»: переписка · часы-звонок маме · часы деда — одновременно
  ['trio', 2.0, [['d3', .3], ['b7', 2.1], ['n9', 3.9, { tail: .42 }], ['n9v', AF('n9', .08), { l: true }]], /* V7d-2: «4 с двух предложений — над часами, 1 с — на реакции»: n9v начинается за 0,22 с до ката (джей-кат) */ [['type', 0, .75, .3], [.85, 'notification-message-out-clear', .4], [1.3, 'oc-UIAlert_CasualPopsError_OS_01', .5], [1.9, 'tone', .16, { freq: 425, dur: .35 }], [2.6, 'tone', .16, { freq: 425, dur: .35 }], [3.3, 'tone', .16, { freq: 425, dur: .35 }], [3.75, 'oc-UIAlert_CasualPopsError_OS_01', .45], [3.9, 'time-clock', .5, { dur: 1.2 }], [5.15, 'impact-deep-soft', .45]], { clock: '20:02', net: 0 }],
  ['split', +(D.n9v - N9_LEAD + .3 + N19_CUT).toFixed(2), [['n19', +(D.n9v - N9_LEAD + .3).toFixed(2), { l: true }]], /* V7e-2: «Но свет ещё оставался» — уже на кадре с телевизором */ [[0, 'bsb-heartbeat-fast', .45, { dur: +(D.n9v - N9_LEAD + .5).toFixed(2) }]], /* V7d-2: хвост n9v на реакциях, у Алихана пульс */ { clock: '20:02', net: 0 }],
  ['tvOn', 5.6 + TVON_LEAD, [['a7', .3 + TVON_LEAD]], [[1.6 + TVON_LEAD, 'click-rocker-firm', .6], [1.7 + TVON_LEAD, 'bsb-tv-zapping', .4, { dur: .5 }], [2.6 + TVON_LEAD, 'bsb-tv-zapping', .35, { dur: .3 }], [2.9 + TVON_LEAD, 'celebration-applause-small', .25, { dur: 1.1 }], [4.0 + TVON_LEAD, 'digital-static', .6], [4.15 + TVON_LEAD, 'impact-deep-firm', .6]] /* V7e-2: первые TVON_LEAD с — хвост n19 над тёмным телевизором */, { clock: '20:02', net: 0 }],
  ['news', 5.6, [['t1', .15], ['t2', AF('t1', .15)]], [[0, 'bsb-tv-zapping', .1, { dur: .2 }], [2.2, 'siren', .3, { dur: 3.5, dist: .5 }], [2.2, 'crackle', .25, { dur: 4 }], [3.5, 'zap', .35]], { clock: '20:02', net: 0, speed: 1.3 }],
  ['map', 3.1, [['t3', .2]], [[.2, 'zap', .45], [1.4, 'cinematic-thunder-big', .3], [2.6, 'zap', .4], [3.2, 'digital-corrupt', .3]], { clock: '20:02', net: 0, speed: 1.3 }],
  ['line', 3.5, [['a9', .25]], [[2.0, 'bsb-heartbeat-slow', .45, { dur: 1.5 }], [2.5, 'digital-scan-subtle', .4], [3.5, 'impact-deep-firm', .55]] /* V7d-2: «идёт ровной линией — медленновата» */, { clock: '20:02', net: 0 }],
  ['paper', 6.0, [['t4', .5], ['b8', AF('t4', .3)], ['n10', AF('b8', .2)]], [[.2, 'foley-paper-slide', .6], [4.0, 'bsb-heartbeat-slow', .5, { dur: 2 }], [4.1, 'impact-deep-soft', .5]], { clock: '20:02', net: 0 }],
  ['final', 0, [['t5', .1, { tail: 0 }]] /* V7d-2: «после „Мама Беки живёт в Атырау“ много паузы» */, [[0, 'hum50', .3, { dur: 2.6, attack: 2.0 }], /* V7d-2: эфир рвётся после мамы */ [.58, 'digital-glitch-subtle', .4], [1.5, 'digital-interference', .35, { dur: .3 }], [1.55, 'digital-glitch-clear', .45], [2.02, 'digital-scramble', .32, { dur: .25 }], [2.3, 'digital-corrupt', .45], [2.4, 'digital-radio', .3, { dur: .35 }]], { clock: '20:02', clockAt: [[2.0, '20:03']], net: 0 }], // v14: обрыв на «н—», без паузы
  ['off', 4.0, [['a12', 1.6, { l: 1 }]], [[0, 'bsb-crt-off', .6],  [0, 'powerdown', .38, { dur: 1 }], [.8, 'click-rocker-firm', .7], [1.05, 'click-latch-firm', .6], [1.3, 'click-latch-medium', .55], [1.6, 'impact-deep-hard', .3], [3.6, 'time-clock', .5, { dur: 4.2 }]], { clock: '20:03', net: 0 }],
  ['wave', 9.0, [['w1', .4], ['w2', 3.0], ['n11', 5.6]], [[0, 'jet', .55, { dur: 1.5, peak: .5 }], [0, 'hum50', .16, { dur: 1.35 }], [1.3, 'impact-deep-soft', .4], [2.0, 'hum50', .16, { dur: .95 }], [2.9, 'impact-deep-soft', .42], [3.6, 'hum50', .18, { dur: .95 }], [4.5, 'impact-deep-soft', .45], [5.3, 'impact-deep-soft', 0.18], [5.66, 'impact-deep-soft', 0.21], [6.02, 'impact-deep-soft', 0.24], [6.38, 'impact-deep-soft', 0.27], [6.74, 'impact-deep-soft', 0.30], [7.1, 'impact-deep-soft', 0.33], [5.2, 'wind', .16, { dur: 4.6 }], [7.4, 'bass-rumble-long', .3], [8.6, 'impact-deep-soft', .4]], { clock: '20:03', net: 0 }],
  // v17 (правка: «один смотрит на улицу, что там тоже света нет, и отмечает в диалоге — Алихан»): новая реплика без голоса
  ['awin', 4.0, /* V7d: «2:28 очень медленно» */ [['a13', 1.2]], [[.4, 'horn', .1, { dur: .4 }], [1.0, 'whoosh-fast-soft', .2], [2.6, 'foley-fabric-touch', .3]], { clock: '20:03', net: 0 }],
  ['go', 5.0, /* V7d: «2:31 быстрее и без пауз до «Третьего не будет»» */ [['d8', .1], ['d4', 1.25], ['d5', 3.22, { tail: .35 }]] /* точные места: D по числу слов длиннее ускоренных реплик */, [[1.5, 'foley-fabric-slide', .8], [1.65, 'foley-fabric-touch', .6], [1.93, 'impact-light-soft', .4], [0, 'time-clock', .25, { dur: 6.8 }]] /* ×1/GO_K */, { clock: '20:03', net: 0 }],
  ['confess', 12.1, [['n12', .2], ['n17', 5.65], ['n21', 8.2]], [['type', .3, 2.4, .3], [2.6, 'notification-message-out-clear', .4], [3.2, 'oc-UIAlert_CasualPopsError_OS_01', .45], [5.6, 'charge', .5], [5.9, 'phone-vibrate-hand', .9], [6.0, 'notification-message-in-clear', .7], [7.4, 'notification-message-in-soft', .55], [7.9, 'whoosh-fast-soft', .3], [8.05, 'click-tap-firm', .35], [9.4, 'bsb-heartbeat-slow', .45, { dur: 3.0 }]], { clock: '20:03', net: 0, netFlash: [5.6, 8.4], speed: 1.2 }],
  ['black', 1.9, [['n20', .15]], [[.9, 'oc-FEETHmn_ShoeConcreteWalk_OS_01', .3], [1.5, 'oc-FEETHmn_ShoeConcreteWalk_OS_02', .38], [2.1, 'oc-FEETHmn_ShoeConcreteWalk_OS_03', .46], [2.7, 'oc-FEETHmn_ShoeConcreteWalk_OS_01', .55], [3.3, 'oc-FEETHmn_ShoeConcreteWalk_OS_02', .65], [0, 'bsb-heartbeat-slow', .45, { dur: 4.2 }]], { clock: null }], // v15: саспенс по теме — гул ЛЭП и треск тока нарастают, обрыв в стук
  ['door', 5.0, [['d7', 1.45], ['a11', AF('d7', .2)]], [[0, 'knock', .75, { n: 1 }], [.22, 'knock', .75], [.42, 'knock', .75], [.6, 'knock', .75], [.78, 'knock', .75], [.98, 'knock', .75], [1.15, 'knock', .75], [1.3, 'knock', .75], [1.5, 'knock', .75], [1.68, 'knock', .75], [1.0, 'click-latch-medium', .4], [3.0, 'knock', .2], [3.25, 'knock', .2], [3.5, 'knock', .2], [0, 'bass-rumble-long', .22, { dur: 7.2 }], [1.8, 'bsb-heartbeat-slow', .3, { dur: 2.6 }], [4.4, 'mechanical-latch-light', .7], [4.5, 'rattle', .3, { dur: .8 }], [4.4, 'bsb-heartbeat-fast', .55, { dur: 2.8 }], [5.6, 'time-clock', .45, { dur: 1.6 }]], { clock: '20:03', net: 0 }],
  ['peep', 5.4, [['n18', .1], ['n16', AF('n18', .15)]], [[0, 'time-clock', .18, { dur: 5.6 }], [.2, 'foley-fabric-touch', .25], [1.2, 'crackle', .16, { dur: 1.0 }], [2.2, 'arc', .9], [2.22, 'zap', .5], [2.9, 'crackle', .14, { dur: 2.4 }], [3.2, 'bsb-breathing-man-slow', .35, { dur: 1.6 }], [0, 'bsb-heartbeat-fast', .5, { dur: 5.6 }], [3.0, 'bass-rumble-short', .45]], { clock: '20:03', net: 0 }],
  ['end', 2.0, /* V7f-2: CTA-доска продолжает этот кадр */ [], [[.12, 'knock', .8], [.62, 'knock', .8], [1.12, 'knock', .8], [.12, 'impact-deep-hard', .6], [1.12, 'impact-deep-hard', .7], [1.2, 'bass-808-long', .4]], { clock: null }],
  ['cta', 5.50, [], [[0.45, 'click-clip-medium', .7], [0.47, 'foley-paper-touch', .5], [0.80, 'impact-light-soft', .5], [0.90, 'click-clip-medium', .7], [0.92, 'foley-paper-touch', .5], [1.25, 'impact-light-soft', .5], [1.35, 'click-clip-medium', .7], [1.37, 'foley-paper-touch', .5], [1.70, 'impact-light-soft', .5], [1.70, 'click-toggle-on-soft', .5], [1.63, 'whoosh-fast-soft', .12], [2.60, 'click-toggle-on-soft', .5], [2.53, 'whoosh-fast-soft', .12], [3.50, 'click-toggle-on-soft', .5], [3.43, 'whoosh-fast-soft', .12], [4.45, 'impact-light-soft', .45], [4.45, 'whoosh-fast-soft', .2], [0.40, 'click-clip-soft', .35], [0.55, 'click-clip-soft', .35], [0.75, 'click-clip-soft', .35], [1.00, 'click-clip-soft', .35], [1.20, 'click-clip-soft', .35], [0, 'whoosh-fast-soft', .15], [0, 'time-clock', .12, { dur: 5.5 }]], { clock: null }], // V7f-2: CTA — доска дела на двери (бирки приколоты, переписка, свет по биркам)
];

// v14: info.speed — план проигрывается быстрее (время внутри плана, звуки и сдвиги реплик делятся на speed); vo[2].l — L-склейка
// (реплика уходит в следующий план и не удлиняет текущий); vo[2].tail — хвост после голоса вместо паузы (обрыв на полуслове)
export const SPEED = {};
for (const r of SPEC) { const sp = (r[4] || {}).speed; if (!sp) continue; SPEED[r[0]] = sp; r[1] /= sp;
  r[2] = r[2].map(([v, o, op]) => [v, Array.isArray(o) ? o : o / sp, op]);
  r[3] = r[3].map(c => typeof c[0] === 'number' ? [c[0] / sp, c[1], c[2], c[3] && c[3].dur ? { ...c[3], dur: c[3].dur / sp } : c[3]] : [c[0], c[1] / sp, c[2] / sp, c[3]]);
  const i = r[4]; ['clockAt'].forEach(k => i[k] && (i[k] = i[k].map(([o, v]) => [o / sp, v]))); if (i.netFlash) i.netFlash = i.netFlash.map(x => x / sp); if (i.netAt) i.netAt /= sp; }
export const SHOTS = []; export const VO = []; let at = 0;
for (const [id, min, vo, cues, info] of SPEC) {
  const off = {}; vo.forEach(([v, o]) => { off[v] = Array.isArray(o) ? off[o[1]] + D[o[1]] + o[2] : o; });
  const tail = (v, op) => op && op.tail != null ? (VO_DUR[v] || D[v]) + op.tail : D[v] + .3;
  const end = Math.max(min, ...vo.filter(([, , op]) => !(op && op.l)).map(([v, , op]) => off[v] + tail(v, op)));
  const a = Math.round(at * 30) / 30, b = Math.round((at + end) * 30) / 30;
  SHOTS.push({ id, a, b, cues, info }); vo.forEach(([v, , op]) => VO.push({ id: v, t: +(a + off[v]).toFixed(3), d: D[v], who: CAP[v][0], l: !!(op && op.l) })); at = b; }
export const DUR = at;
export const SHOT = Object.fromEntries(SHOTS.map(s => [s.id, s]));
export const VO_AT = id => (VO.find(v => v.id === id) || { t: 0 }).t;
// говорит ли персонаж сейчас (рот двигается, пока висит его реплика)
/* V7f-2 липсинк: раскрытие рта 0…1 по огибающей голоса; null — герой сейчас не говорит */
export const mouth = (who, T) => { const v = VO.find(v => v.who === who && T >= v.t && T < v.t + (VO_DUR[v.id] || v.d)); if (!v || !VO_ENV[v.id]) return null; return VO_ENV[v.id][Math.floor((T - v.t) * 30)] ?? 0; };
export const talking = (who, T) => VO.some(v => v.who === who && T >= v.t && T < v.t + v.d - .25);

// часы и сеть — единая функция для HUD и экранов телефонов
export function clockAt(T) {
  const s = SHOTS.find(q => T >= q.a && T < q.b) || SHOTS[SHOTS.length - 1]; const i = s.info || {};
  let c = i.clock; (i.clockAt || []).forEach(([o, v]) => { if (T >= s.a + o) c = v; });
  let net = i.net ?? 1; if (i.netAt != null && T < s.a + i.netAt) net = 1;
  const flash = i.netFlash && T >= s.a + i.netFlash[0] && T < s.a + i.netFlash[1];
  return { clock: c, net, flash: !!flash };
}

// субтитры: {слово} — акцент; (текст в скобках) — перевод мелким; слова загораются равномерно
export const CAPS = [];
for (const v of VO) {
  const raw = CAP[v.id][1]; const tr = (raw.match(/\((.*?)\)/) || [])[1]; const body = raw.replace(/\s*\(.*?\)/, '');
  const toks = []; body.split(/\s+/).forEach(w => { if (w === '—' && toks.length) toks[toks.length - 1] += ' —'; else if (w !== '—') toks.push(w); }); let inA = false;
  const tw = i => v.t + i * (v.d - .45) / toks.length;
  const all = toks.map((r, i) => { if (r.startsWith('{') || r.startsWith('«{')) inA = true; const accent = inA; if (r.includes('}')) inA = false; return { text: r.replace(/[{}]/g, ''), t: tw(i), accent }; });
  const sents = []; let cur = []; all.forEach((w, i) => { cur.push(w); if (/[.?!…]$/.test(w.text) || i === all.length - 1) { sents.push(cur); cur = []; } });
  const chunks = []; for (const s of sents) { const n = s.length; if (n <= 5) { chunks.push(s); continue; } const k = Math.ceil(n / Math.ceil(n / 4)); for (let i = 0; i < n; i += k) chunks.push(s.slice(i, i + k)); }
  const merged = []; for (const c of chunks) { const l = merged[merged.length - 1]; if (l && (c.length === 1 || l.length === 1) && l.length + c.length <= 5) l.push(...c); else merged.push([...c]); }
  merged.forEach((c, i) => CAPS.push({ who: v.who, vo: v.id, tr: i === merged.length - 1 ? tr : undefined, a: c[0].t - .05, b: i < merged.length - 1 ? merged[i + 1][0].t - .06 : v.t + v.d + .2, words: c })); }
for (const c of CAPS) { if (VO.find(v => v.id === c.vo).l) continue; const sh = SHOTS.find(q => c.a + .06 >= q.a && c.a + .06 < q.b); if (sh) c.b = Math.min(c.b, sh.b - .02); }
for (let i = 0; i < CAPS.length - 1; i++) CAPS[i].b = Math.min(CAPS[i].b, CAPS[i + 1].a - .02);

// улики (сквозная фишка): появляются штампом, счётчик в углу; CTA спрашивает «сколько нашёл»
export const CLUES = [
  { shot: 'facade', at: 1.6, n: 1, text: 'Тысячи ворон разом улетают из города' },
  { shot: 'grandpa', at: 3.4, n: 2, text: 'Часы деда: 40 лет без остановки' },
  { shot: 'window', at: 6.2, n: 3, text: 'Истребитель без огней — с запада' },
  { shot: 'feed', at: 2.4, n: 4, text: 'Видео «вспышки над Актобе» не грузится' },
  { shot: 'line', at: 2.9, n: 5, text: 'Тьма идёт ровной линией' },
  { shot: 'confess', at: 6.6, n: 6, text: 'Сообщение пришло без сети' },
].filter(() => false) // v16: «убирай 6 улик» — улики выключены
  .map(c => ({ ...c, t: SHOT[c.shot].a + c.at / (SPEED[c.shot] || 1) }));
export const CLUE_TOTAL = CLUES.length;

// ── звук ──
export const CUES = [];
const S = id => SHOT[id].a, E = id => SHOT[id].b;
const M = 'projects/blackout/assets/music/';
const MUS = .5; // v12: «фоновая музыка очень громкая» — вся музыка −6 дБ
const music = (file, t0, t1, gain, from = 0, fade = .6) => CUES.push({ t: +t0.toFixed(2), type: 'file', path: M + file, gain: +(gain * MUS).toFixed(3), from, dur: +(t1 - t0).toFixed(2), fin: .3, fout: fade, voice: false });
music('m-deep.wav', S('hook'), S('hook') + 2.9, 1.7, 0, .02); CUES.push({ t: 0, type: 'drone', pitch: .7, gain: .5, dur: 2.9, attack: 2.5, release: .02 }); // V7e-2: «верни прежнюю версию хука» — как до правок по звуку хука (V7b)
music('m-horror01.wav', S('hook') + 4.3, S('hook') + 7.7, .45, 0, .02); // V7e-2: возвращено (How It Ends в хуке убран по просьбе)
//music('m-horror01.wav', S('hook') + 4.3, S('hook') + 7.7, .45, 0, .02); // v17: после обрыва — тишина и стук без музыки // v16c: «больше напряжённой музыки» в начале
music('m-badthing.wav', S('title'), S('facade') + .3, 2.4, 0);  // V5: «музыка заставки очень тихая» — +8 дБ (была .95)
//                // v13: хук — без музыки (ТВ → обрыв → тишина → стук)                      // хук и заставка: удар-саспенс
music('m-lofi.wav', S('cook'), S('dosh') + .05, .9, 30, .02);            // v18d: «пластинку сразу, когда крупно показали доширак»
//            // v16: вайб-песня под готовку шефа — обрыв «пластинкой»
music('m-lofi.wav', S('kitchen') + 1.2, S('ripple') + .4, .42, 6);          // мирная кухня
// V6: фон — треки пользователя (Sonogram — тревога от гула до блэкаута, Wasteland — мёртвый город). Удары — по разбору трейлера How It Ends:
// ~0.8 с тишины → саб-удар ~50 Гц с хвостом 2–3 с; между ударами — низкая пульсация. Генератор: projects/blackout/scripts/tension-sfx.py
// Отрывки выбраны по разбору громкости/плотности треков: Sonogram 17–25 с — нарастание к тишине перед ударом,
// 47 с… — ровная середина под разговоры, 118 с… — мощная часть под новости до блэкаута; Wasteland 33–65 с — тёмный басовый кусок с подъёмом.
music('u-sonogram.mp3', S('under') + 1.0, S('shake') + .4, .3, 17, .3);           // самолёт → нарастание к удару (тишину перед ударом убрали по отзыву)
music('u-sonogram.mp3', S('shake') + .4, S('tvOn'), .26, 47, 1.2);                // окно, лента, сплит — под разговоры
music('u-sonogram.mp3', S('tvOn'), E('final'), .2, 118, .04);                     // выпуск → карта → обрыв при блэкауте
const hitT = (file, t, gain, dur = 3.6) => CUES.push({ t: +t.toFixed(2), type: 'file', path: M + file, gain, from: 0, dur, fin: .005, fout: .4, voice: false });
hitT('t-braam.wav', S('shake'), .55);                                          // удар на толчке
hitT('t-pulse.wav', S('window') + .6, .2, S('trio') - S('window') - .6);       // пульс под окном и лентой
// (m-darkest заменён продолжением Sonogram — см. выше)
music('u-wasteland.mp3', S('wave') + .2, E('confess'), .3, 33);                // v15: вместо хоррор-трека — «мёртвый город» (тема блэкаута)
CUES.push({ t: +(S('door') + 1.8).toFixed(2), type: 'file', path: M + 'u-wasteland.mp3', gain: +(.3 * MUS).toFixed(3), from: 0, dur: +(S('cta') - .1 - S('door') - 1.8).toFixed(2), fin: .8, fout: 1.0, voice: false }); // V7f-2: «переход дверь → CTA плавнее» — уходит внахлёст // V6: «Day R 0–24 с 2:50 до 3:00» — кульминация                        // V6: «на 2:50 нужна фоновая» — тёмная тихая часть Sonogram под шаги, стук, глазок
CUES.push({ t: +(S('cta') - .8).toFixed(2), type: 'file', path: M + 'u-wasteland.mp3', gain: +(.3 * MUS).toFixed(3), from: 46.6, dur: +(DUR - S('cta') + .8).toFixed(2), fin: 1.4, fout: 1.5, voice: false }); // CTA-фон (понравился); наплыв из кульминации
/* V7f-2: резкий вжик перед CTA убран — переход плавный */ // звук перехода в CTA                            // V6: титр + CTA — подъём Wasteland (48–51 с)                   // финальный титр
// (m-badthing / m-blackout в конце заменены треками пользователя)                           // CTA
// стая ворон: гомон сотен птиц (собран из записи USGS, общественное достояние)
CUES.push({ t: +(S('facade') + .2).toFixed(2), type: 'file', path: 'projects/blackout/assets/sfx/crows-flock.wav', gain: .8, from: 0, dur: 5.3, fin: .3, fout: .8, voice: false });
// v11: звук из настоящих записей (Freesound, CC0 — см. assets/sfx/real/CREDITS.md) вместо синтеза: отзыв «видно, что клодовый»
const RW = 'projects/blackout/assets/sfx/real/'; // mp3-оригиналы (ffmpeg читает напрямую)
const LK = [.47, .665, .84, 1.015, 1.19, 1.365, 1.53, 1.7], DK = [.27, .515, .755, 1.01, 1.28, 1.535, 1.78]; let kn = 0;
const F = (file, gain, from, dur, fin = .03, fout = .08, dt = 0) => ({ type: 'file', path: RW + file, gain, from, dur: +dur.toFixed(2), fin, fout, voice: false, dt });
// v11b: пользователь — «верни прежний саунд»: эффекты как до живых записей (кроме листвы — новое событие)
export const OLD_SND = true;
const REAL = (shot, snd, g, ex) => {
  if (OLD_SND && !['leaves', 'knock', 'creak', 'flash', 'arc', 'boom', 'elec3', 'lines'].includes(snd)) return null; // v13: стук — настоящая запись в квартире (ТЗ)
  if (snd === 'knock') { kn++; return kn % 3 ? F('loud-knock-on-door-21adf7.mp3', g * 1.3, LK[kn % 8] - .012, .2) : F('door-knock-608a1d.mp3', g * 1.4, DK[kn % 7] - .012, .22); }
  if (snd === 'rattle') return shot === 'door' ? F('door-handle-rattling-b506ee.mp3', g * 2.2, .3, ex.dur || 1, .05, .2) : F('sounds-for-earthquakes-closet-shaking-2-a2ee68.mp3', g * 2.0, 1 + (kn++ % 4) * 1.7, ex.dur || 2, .15, .4);
  if (snd === 'hum50') return F('buzz-2-c3577d.mp3', g * 1.6, 2, ex.dur || 1.5, ex.attack || .15, .3);
  if (snd === 'powerdown') return F('power-cut-5dedd7.mp3', g * 3.5, 0, Math.max(ex.dur || 1.5, 2.6), .01, .4);
  if (snd === 'horn') return F('traffic-95e41e.mp3', g * 2.2, 12 + (kn++ % 5) * 3, (ex.dur || .5) + .8, .1, .5);
  if (snd === 'hiss') return F('steam-hiss-d25c16.mp3', g * 2.2, 0, ex.dur || 1, .05, .3);
  if (snd === 'leaves') return F('silencyo-cc-wind-mistral-strong-gusts-dry-branches-1a3e9f.mp3', g, 20, ex.dur || 2.4, .3, .8); // v11: листва от пролёта
  if (snd === 'jet') return F('jet-flyby-e97c04.mp3', g * 1.6, Math.max(0, 4.0 - (ex.peak || .5) * (ex.dur || 4)), ex.dur || 4, .4, .8);
  if (snd === 'siren') return F('180521-police-siren-distant-good-reflections-roof-fireworks--bcab33.mp3', g * 2.4, 2, ex.dur || 3.5, .8, 1.0);
  if (snd === 'crackle') return F('sizzle-26f3db.mp3', g * 1.5, 0, Math.min(1.9, ex.dur || 1.9), .1, .4);
  if (snd === 'wind') return F('howling-wind-7183a3.mp3', g * 2.2, 3, ex.dur || 4, .8, 1.0);
  // v15: «саспенс — по теме, не хоррор»: настоящие записи электричества (Freesound, CC0, CREDITS.md)
  if (snd === 'creak') return F('door-creak-02-83976a.mp3', g * 2.6, 0, 1.4, .02, .2);
  if (snd === 'flash') return F('flashlight-switch-99bec3.mp3', g * 9, 0, .5, .005, .05);
  if (snd === 'arc') return F('high-voltage-sparks-3x-0cf146.mp3', g * 1.6, 2.55, 1.3, .01, .5);
  if (snd === 'boom') return F('low-impact-a48224.mp3', g * 1.3, 0, 3.5, .005, 1.2);
  if (snd === 'elec3') return F('electricity-3-6b5ae3.mp3', g * 1.5, ex.from || 3, ex.dur || 2, ex.fin || .1, .3);
  if (snd === 'lines') return F('765-kilo-volt-transmission-lines-buzzing-and-crackling-ea0522.mp3', g * 2.2, ex.from || 16, ex.dur || 2, ex.fin || .5, .05);
  if (snd === 'tinkle') return { type: 'lib', id: 'foley-glass-slide', gain: g * 1.2 };
  if (snd === 'zap') return { type: 'lib', id: 'digital-interference', gain: g };
  return null; // tone (гудок 425 Гц — как настоящий), charge, lowbat — интерфейсные
};
// аккуратная печать: серия щелчков клавиш
SHOTS.forEach(s => s.cues.forEach(c => {
  if (c[0] === 'type' || c[0] === 'del') { const [k, a, b, g] = c; for (let x = s.a + a; x < s.a + b; x += k === 'del' ? .09 : .13) CUES.push({ t: +x.toFixed(3), type: 'lib', id: k === 'del' ? 'keyboard-letter-medium' : 'keyboard-letter-soft', gain: g * (0.8 + 0.4 * Math.abs(Math.sin(x * 13))) }); return; }
  const [o, snd, gain, ex] = c; if (!gain) return; const t = +((o < 0 ? s.b : s.a) + o).toFixed(3);
  if (snd.includes('-') || snd.startsWith('oc') || snd.startsWith('bsb')) return CUES.push({ t, type: 'lib', id: snd, gain, ...(ex || {}) });
  const r = REAL(s.id, snd, gain, ex || {}); CUES.push(r ? { t: +(t + (r.dt || 0)).toFixed(3), ...r, dt: undefined } : { t, type: snd, gain, ...(ex || {}) }); }));
// гул города — до блэкаута, обрывается вместе со светом (зритель должен заметить, что он пропал)
// V6: уличный фон «открытое окно» убран совсем («этот шум вообще убирай»)
// v11: фоновые слои — тишина кухни ночью и холодильник гудят до блэкаута и обрываются вместе со светом; после — ветер и далёкая сирена
{ // v11b: фоновые слои оставлены (пользователь: «дополнительные что не мешали»)
const OFF = S('off') + .05; // v13: быт обрывается вместе со светом
CUES.push({ t: S('kitchen'), ...F('room-tone-quiet-apartment-kitchen-night-nice-with-distant-ci-5e75e7.mp3', 1.6, 2, OFF - S('kitchen'), .8, .05), dt: undefined });
CUES.push({ t: S('kitchen'), ...F('refrigerator-humming-3777d8.mp3', .7, 0, Math.min(30, OFF - S('kitchen')), .8, .05), dt: undefined });
CUES.push({ t: +(S('kitchen') + 30).toFixed(2), ...F('refrigerator-humming-3777d8.mp3', .7, 0, OFF - S('kitchen') - 30, .3, .05), dt: undefined });
// убрано по отзыву «мешает, каша»: CUES.push({ t: +(OFF + .4).toFixed(2), ...F('howling-wind-7183a3.mp3', .28, 0, S('cta') - OFF - .4, 2.5, 1.5), dt: undefined });
{ const t0 = S('off') + 1.75, lead = S('wave') + 2 - t0; /* V7e-2: «одна мигалка — городская, с „Тихо!“, тише с нарастанием» */
  CUES.push({ t: +t0.toFixed(2), ...F('180521-police-siren-distant-good-reflections-roof-fireworks--bcab33.mp3', .6, Math.max(0, 10 - lead), 9 + lead, Math.min(5, lead + 1), 3), dt: undefined }); }
// землетрясение-гул: от «под столом» до конца тряски
// убрано по отзыву «мешает, каша»: CUES.push({ t: S('under'), ...F('quake1-ca2edf.mp3', 1.6, 2, E('shake') - S('under'), 1.0, 1.2), dt: undefined });
// ТВ: той (музыка свадьбы из телевизора), потом заставка экстренного выпуска
}
CUES.push({ t: +(S('tvOn') + 1.65).toFixed(2), type: 'file', path: 'projects/blackout/assets/film/film-tv.wav', gain: .7, from: .5, dur: .95, fin: .03, fout: .05, voice: false }); // V7: «кадр ног убери, только секунду» — с 0,5 с отрезка (11,5–12,5 с видео); v16c: «голос Ананди вылез на той» — звук сериала только пока он на экране (1.65–2.65)
CUES.push({ t: +(S('tvOn') + 2.66).toFixed(2), ...F('lebanese-wedding-zaffeh-haysa-1ef9de.mp3', .55, 20, 1.34, .03, .05), dt: undefined });
CUES.push({ t: +(S('tvOn') + 5.0).toFixed(2), ...F('in-other-news-758e3b.mp3', .6, 0, 3.2, .02, 1.0), dt: undefined });
// v11b: голос ElevenLabs — по началу реплики; микшер сам приглушает фон под голосом
export const VO_ON = true; // v16: «пока без озвучки» // v11b: пока без голоса (тайминг уже под голос — потом только пересвести звук и наложить)
const VOG = {}; // V7e-2: «шёпот слишком громкий» — громкость хука как в V7b
VO.forEach(v => VO_ON && VO_DUR[v.id] && CUES.push({ t: +v.t.toFixed(3), type: 'file', path: 'projects/blackout/assets/vo/s1/' + v.id + '-fit.wav', gain: VOG[v.id] || 1.0, from: 0, dur: VO_DUR[v.id], fin: .01, fout: .05, voice: true }));
// звон улики
// v12: «нет звукового сопровождения улик» — под анимацию карточки (ui.tsx Clues): падение → печать текста → штамп «УЛИКА» → улёт в счётчик
CLUES.forEach(c => { const L = (dt, id, gain) => CUES.push({ t: +(c.t + dt).toFixed(3), type: 'lib', id, gain });
  L(0, 'whoosh-medium-medium', .4); L(.12, 'foley-paper-touch', .5);
  for (let x = .35; x < 1.15; x += .09) L(x, 'keyboard-letter-firm', .22);
  L(.3, 'mechanical-shutter-heavy', .8); L(.31, 'impact-deep-soft', .4);
  L(1.9, 'whoosh-fast-soft', .35); L(2.05, 'click-clip-firm', .5); });
// v12: досье героев — вылет карточки + шкалы
[[S('alik'), [.3]], [S('watch'), [1.9]], [S('burn'), [.4]]].forEach(([t0, list]) => list.forEach(o => { /* v15: бирки на крупных планах */ CUES.push({ t: +(t0 + o).toFixed(3), type: 'lib', id: 'whoosh-fast-soft', gain: .35 }); CUES.push({ t: +(t0 + o + .08).toFixed(3), type: 'lib', id: 'click-clip-firm', gain: .35 }); }));
// v13: гул — объёмный, нарастающий: низкий дрон + рокот, от ряби до конца тряски, обрывается после пролёта
CUES.push({ t: +(S('ripple') - .8).toFixed(2), type: 'drone', pitch: .6, gain: .55, dur: +(E('shake') - S('ripple') + .8).toFixed(2), attack: 4.5, release: .6 });
CUES.push({ t: +S('under').toFixed(2), type: 'lib', id: 'bass-rumble-long', gain: .35, fin: 2.0 });
// v13: бытовые звуки — утюг ходит по ткани, посуда, шаги
[.2, 1.25, 2.3].forEach(o => CUES.push({ t: +(S('iron') + o).toFixed(2), type: 'lib', id: 'foley-fabric-slide', gain: .3 }));
[1.0, 3.4].forEach(o => CUES.push({ t: +(S('kitchen') + o).toFixed(2), type: 'lib', id: 'foley-glass-touch', gain: .3 }));
[2.4, 2.85, 3.3, 3.75].forEach(o => CUES.push({ t: +(S('go') + o).toFixed(2), type: 'step', gain: .35 }));
// v14: после блэкаута не пусто — низкий дрон и удар, когда гаснет последний свет
CUES.push({ t: +(S('off') + 1.3).toFixed(2), type: 'drone', pitch: .45, gain: .45, dur: +(S('wave') + 1.2 - S('off') - 1.3).toFixed(2), attack: 1.5, release: .8 });
CUES.push({ t: +(S('off') + 1.3).toFixed(2), type: 'lib', id: 'impact-deep-hard', gain: .55 }); CUES.push({ t: +(S('off') + 1.35).toFixed(2), type: 'lib', id: 'bsb-heartbeat-slow', gain: .35, dur: 2.6 });
[.1, .55, 1.0].forEach(o => CUES.push({ t: +(S('peep') + o).toFixed(2), type: 'step', gain: .22 }));
// v13: полароид мамы — шлепок фото, выцветание (глухой удар), «не доставлено»
[[4.2, 'foley-paper-touch', .6], [4.25, 'impact-light-soft', .35], [4.9, 'impact-deep-soft', .4], [5.9, 'oc-UIAlert_CasualPopsError_OS_01', .45]].forEach(([o, id, gain]) => CUES.push({ t: +(S('paper') + o).toFixed(3), type: 'lib', id, gain }));
export const MUSIC_DUCK = [[S('black'), S('door') + 1.8]]; // V6: Day R с 2:50 — кульминация, не глушить
