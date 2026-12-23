// «Блэкаут» с.2 «Хаос на улицах» (2026-12-05): сценарий ТЗ (brief.md, раздел 6), подогнанный под итог с.1 V7g.
// Машинерия — как в s1/timeline.mjs: SPEC → планы (SHOTS) и реплики (VO); длительность реплики — по голосу (VO_DUR) или по словам.
// Всё время в кадре (HUD, часы) — из clockAt.
import { VO_DUR } from './vo-dur.mjs';
import { VO_ENV } from './vo-env.mjs';
export { NAME } from '../s1/timeline.mjs';
export const CAP = { // v7 (2026-12-11): строго по сценарию пользователя ep2-scenario-v7.md («Хаос на улицах», расширенный)
  h1: ['alish', 'Пацаны... {откройте}...'],
  h2: ['beka', '{Нұрсұлтан?!}'],
  d1: ['dias', 'Ты откуда {такой}?'],
  al1: ['alish', 'Ехал с тренировки. У «Байқоңыр» поезд {резко затормозил}.'],
  al2: ['alish', 'И в тоннеле погас свет. {Весь.}'],
  al3: ['alish', 'Выбирались по путям. Светили {телефонами}.'],
  al5: ['alish', 'Я живу на окраине Калкамана. Туда {не добраться}.'],
  n1: ['nar', 'Кажется, Нұрсұлтан {что-то недоговаривал}.'],
  // 2026-12-15 v15: догадка Алихана — про себя; рассказчик проговаривает действия (саспенс); соседи и генератор
  n2: ['nar', 'Тот {отвёл глаза}…'],
  n3: ['nar', 'И слишком быстро {застегнул куртку}.'],
  gen: ['gen', 'Щиток {искрил}! Я сам видел!'],
  n0: ['nar', 'Нұрсұлтан. Одноклассник Диаса, {сокурсник по КБТУ}.'],
  n0c: ['nar', 'Одноклассник Диаса, {сокурсник по КБТУ}.'],
  rc1: ['nar', 'Всё началось {с истребителя}.'],
  rc1b: ['nar', 'Над городом. {Над КБТУ.}'],
  rc2: ['nar', 'Пропала сеть. Погас {свет}.'],
  rc3: ['nar', 'Погас {свет}.'],
  rc4: ['nar', 'Оборвалась связь {с родными}.'],
  rc5: ['nar', 'И вдруг — {стук}.'],
  rc6: ['nar', 'Кто-то знал, {куда стучать}.'],
  n0b: ['nar', 'Бывший боксёр. Бьёт первым — {рассказывает последним}.'],
  n5s: ['nar', 'Щиток на четвёртом {всё ещё искрил}.'],
  a2: ['alik', 'Сидеть в темноте — не вариант. {Идём вместе.}'],
  d4: ['dias', 'Я иду за Аружан. {Кафе на Арбате.}'],
  al6: ['alish', 'Я {с вами}.'],
  a3: ['alik', 'Двадцать ноль восемь. {Пошли.}'],
  n5t: ['nar', 'Они тоже {ничего не понимали}.'], // v18: рассказчик про соседей
  n4: ['nar', 'Вчетвером они спустились {в тёмный город}.'],
  n5: ['nar', 'И снова — {этот рёв}.'],
  // 2026-12-15 лифт — «500 дней лета» по-русски (без озвучки, субтитры)
  sm1: ['sum', 'Обожаю {The Smiths}.'],
  tm1: ['tom', '{Простите?}'],
  sm2: ['sum', 'Говорю, обожаю The Smiths. {У тебя хороший вкус.}'],
  n6: ['nar', 'Хаос в Алматы нарастал. Но не только здесь — {тьма шла с запада}.'], // 2026-12-18 автор: «рассказчик: хаос нарастал в Алматы, но не только» (озвучен)
  n7: ['nar', 'Город за городом — {вся страна во тьме}.'], // 2026-12-18 автор: «в конце пропала речь» — рассказчик на карте-волне (финал ч.3)
  bk2: ['oper', '{Поехали!}'], /* 2026-12-18 автор: «без счёта — слова „поехали“ хватит» */ // 2026-12-17 Байконур (§12.4)
  pv1: ['apa', 'Бонусы есть… {света нет}.'], pv0: ['apa', 'Ой… это что, {балансом ошиблись}?'], // 2026-12-17 Павлодар v2 (§12.3 А): апа — 14 000 000-я оплата // 2026-12-15: Павлодар, парк — хозяин успокаивает пса
  ty1: ['singer', '♪Ты моя {звезда}…♪'], ty3: ['g3', 'Он что… {под фанеру}?!'], ty4: ['asaba', '{Той жалғаса береді!}'], // 2026-12-17 Туркестан v2 (§12.1) // 2026-12-15: Туркестан, той — певец под фонограмму
  ty2: ['singer', '{♪Звезда-а-а-а!♪}'], // живой голос после отключения
  /* sh0 «Так…» убран (автор 2026-12-18) */ sh2: ['shopw', 'Раз…'], sh3: ['shopw', 'Два…'], sh4: ['shopw', '…и три.'] /* «Моя» убрать (автор) */, // 2026-12-17 Шымкент v2 (разбор §12.2): продавец накручивает счётчик
  sh6: ['c3', 'Картой можно?'],
  sh1: ['shopk', 'Только {наличные}!'], // 2026-12-15: Шымкент, магазин — терминал без связи // v20b: связка «города»
  kid: ['kid', 'Мама! {Мама, где ты?!}'], // v38: новый голос девочки, без визга
  tr: ['tour1', 'Excuse me… what is happening? No lights, no Wi-Fi… {is it normal?}'],
  cd: ['cond', 'Эй! {А за проезд кто платить будет?!}'],
  st1: ['zhen', 'Мама, {ну ответь же!}'],
  st2: ['dev', 'Ерлан не отвечает… {где он?!}'],
  // 2026-12-18 автор (ч.2): «Девушка ищет парня — оценка Диаса. Кто-то ищет маму — оценка Беки. В автобусе ругаются: видите же, нет связи,
  // слово за слово, хорошо озвучить. На эту ситуацию оценку Алихана». Контролёр требует оплату ДО того, как пассажир прикладывает карту.
  bm1: ['bekaT', 'Моя тоже молчит… А я ей — {«потом, потом»}.'],
  dm1: ['diasT', 'Аружан сейчас тоже одна… {и без связи}.'],
  p1: ['pasm', 'Да плачу я, {плачу}!'],
  p2: ['pasm', 'Видите же — {нет связи}!'],
  c2: ['cond', 'Тогда {выходи}!'],
  p3: ['pasm', 'Сама {выходи}!'],
  c3: ['cond', 'Ты как со мной {разговариваешь}?!'],
  a9: ['alikT', 'Без связи наши деньги — {просто цифры}.'],
  dt1: ['dias', 'Аружан?!… {Нет. Не она.}'],
  // v11 (2026-12-12): сценарий ep2-scenario-v10.md — герои действуют; улики Нурсултана; радио про Атырау; грабёж; бабушка; самосвал на тротуар
  // v51 (2026-12-23): реплики 2–4 одобрены автором
  fa1: ['alik', 'Ты как нас {нашёл}?'], fn1: ['alish', 'Вы {ближе всех}.'], fa2: ['alik', 'И сразу {сюда}?'], fn2: ['alish', '{Бегом.}'], fd1: ['dias', 'До Арбата минут сорок. {Не расходимся.}'],
  a5: ['alikT', 'В 20:03? Из тоннеля {за две минуты}?..'],
  b1: ['beka', 'Она же написала: {не выходи}!'],
  d7: ['dias', 'Поэтому {и иду}.'],
  b8: ['beka', 'Апа, ну возьми… {возьми}…'],
  nb1: ['nar', 'А Бека всё думал {о маме}.'], // 2026-12-18 автор: рассказчик на журнале звонков
  ws: ['neib', 'Ребята, что случилось? {Дочь не отвечает…}'],
  b9: ['beka', 'Ты даже {не пригнулся}.'],
  al8: ['alish', '{Привык.}'],
  d9: ['dias', '{Нет времени!}'],
  b6: ['beka', 'Слышите? {Ребёнок плачет!}'],
  wsh: ['man2', 'Эй! {Снимите нас кто-нибудь!}'],
  a6: ['alik', 'No. {It is not normal.}'],
  a4: ['alik', 'Светофоры мёртвые. {Перебегаем, пока стоят!}'],
  m1: ['drv', 'Куда прёшь?! {Светофор не видишь?!}'],
  b3: ['beka', '{Какой светофор?!}'],
  rd: ['anchor', '…связи с Атырау и Оралом нет с семи вечера… {не выходите из домов}…'],
  b4: ['beka', 'Атырау… {мама}.'],
  a7: ['alik', 'Полиция! {Сюда!}'],
  al10: ['alish', 'Не надо {к ним}!'],
  bb1: ['babu', '{Помогите!}'],
  d6: ['dias', '{Держи его!}'],
  a11: ['alik', 'Через дорогу — {бегом!}'],
  // v38 (2026-12-18, автор: «Остальное гоу»): нарратор на карте, водители Диасу, разговор с девочкой, сигнал
  n8: ['nar', 'Двадцать двенадцать. {Ни одного светофора} — а им через весь центр.'],
  rg1: ['drv', 'Сдай назад, {бл***!}'], rg2: ['drv', 'Сам сдай! {Глаза разуй!}'], rg5: ['drv', 'Вы чё встали, {бараны?!}'],
  hk1: ['drv', 'Э, {уйди с дороги!}'], hk2: ['drv', 'Ты чё {встал?!}'],
  a12: ['alik', 'Эй, ты чего одна? {Где мама?}'], kid2: ['kid', 'Мы в аптеку шли… свет погас… {и её нет…}'],
  b7: ['beka', 'Не плачь. {Найдём.}'], d9: ['dias', 'Это что {за сигнал?}'],
  b5: ['beka', 'Он что... {не тормозит}?!'],
};
const nw = id => CAP[id][1].split(/\s+/).filter(w => w && w !== '—').length;
export const D = Object.fromEntries(Object.keys(CAP).map(id => [id, +(VO_DUR[id] ? VO_DUR[id] + .12 : 0.55 + 0.3 * nw(id)).toFixed(2)]));
const AF = (id, gap = .2) => ['after', id, gap];
// границы шагов рекапа (с): истребитель | пропала сеть | город погас | мама не на связи | стук — по голосу
const _t2 = .1 + D.rc1 + .12, _t4 = _t2 + D.rc2 + .12, _t5 = _t4 + D.rc4 + .15;
export const REC_B = [0, _t2, +(_t2 + D.rc2 * .48).toFixed(2), _t4, _t5, +(_t5 + D.rc5 + .3).toFixed(2)];
// SPEC: [id плана, мин. длительность, [[реплика, сдвиг | AF]], [[сдвиг, звук, громкость, доп.]], {clock, net}]
export const SPEC = [
  // v16 (2026-12-15): рекап с.1 живыми кадрами (новости, самолёт, тряска, грозы, город гаснет, письмо Аружан, стук, глазок — лампа искрит) →
  // стук и лица пацанов (кто за дверью — тайна) → заставка на звук двери → от двери: Нурсултан → рассказчик его представляет
  // 2026-12-17 (разбор 2): хук-флешфорвард — КамАЗ в 20:42, потом «37 минут назад» и рекап с плашкой «Ранее»
  ['hook', 2.8, [], [[0, 'truck', .95, { dur: 1.5, fin: .005 }], [0, 'boom-drop-soft', .5], [.45, 'truckHorn', .95, { dur: 1.0, fin: .06 }], [.9, 'brake', .5] /* v56: один наезд — рык и гудок нарастают без перерыва */, [1.2, 'airHiss', .5], [1.46, 'impact-deep-hard', .6], [1.6, 'bsb-cassette-rewind', .5, { dur: .8 }], [2.38, 'click-latch-firm', .8], [2.4, 'boom-drop-soft', .35]], { clock: '20:42', net: 0, ff: 1 }],
  // 2026-12-18 автор: «после "погас свет" сразу "оборвалась связь с родными", пауза не нужна; озвучку не останавливай, картинка как успеем» —
  // реплики рекапа встык, шаги картинки (flat/open.tsx) подстраиваются под голос (REC_B)
  ['cold', 1, [['rc1', .1], ['rc2', AF('rc1', .12)], ['rc4', AF('rc2', .12)], ['rc5', AF('rc4', .15)]],
    [[0, 'jet', .32, { dur: REC_B[1] + .4, peak: .35 }], [REC_B[1], 'digital-static', .15], [REC_B[2], 'powerdown', .2], [REC_B[3], 'phone-vibrate-table', .2] /* 2026-12-18 v39: фон рекапа тише — голос рассказчика тонул (+6 дБ) */, [REC_B[4], 'zap', .25], [REC_B[4] + .35, 'knock', .5], [REC_B[4] + .7, 'knock', .5]], { clock: null, jump: 'РАНЕЕ В «БЛЭКАУТЕ»' }],
  ['knock', 1.25, [], [[.05, 'knock', .9], [.45, 'knock', .9], [.85, 'knock', .9]], { clock: '20:05', net: 0 }],
  // 2026-12-18 автор: «заставку как прежде дай полный» — 4 с, как в с.1 (волна гасит «БЛЭКАУТ» до конца, компас З→В), звуки с.1 + дверь
  ['title', 4.0, [], [[0, 'unlock', .55], [.35, 'creak', .65], [0, 'hum50', .25, { dur: 1.7 }], [.2, 'hum50', .3, { dur: 1.4, attack: 1.2 }], [1.6, 'powerdown', .55, { dur: 1.1 }], [2.5, 'impact-deep-hard', .5], [2.55, 'cinematic-thunder-big', .25]], { clock: null }],
  ['door', 1.9, [['h2', .2], ['fa1', AF('h2', .18)], ['fn1', AF('fa1', .22)]], [[0, 'breath', .6, { dur: 2.8 }], [.05, 'creak', .25]], { clock: '20:05', net: 0 , dark: 0.2}],
  ['tag', 3.2, [['n0', .1], ['d1', AF('n0', .1)]], [[.3, 'foley-paper-touch', .5], [.35, 'whoosh-fast-soft', .25], /* v51: школьное фото влетает, обводка маркером, улетает */ [1.95, 'whoosh-fast-soft', .3], [2.3, 'foley-paper-touch', .5], [2.68, 'foley-fabric-touch', .3], [3.62, 'whoosh-fast-soft', .22]], { clock: '20:05', net: 0 , dark: 0.22}],
  ['gloves', 3.4, [['n0b', .1]], [[0, 'zip', .5], [.15, 'foley-fabric-slide', .35], [.9, 'foley-fabric-touch', .3], [2.85, 'foley-paper-touch', .45]], { clock: '20:05', net: 0 , capTop: 1780, dark: 0.2}], // 2026-12-18: сумка битком (Ex.BagFull), в конце — купон внутри сумки (2026-12-19: без бокового кармана)
  ['metro', 3.1, [['al1', .1]], [[0, 'train', .6, { dur: 3.6 }], [2.2, 'brake', .8], [2.5, 'impact-heavy-hard', .35]], { clock: '20:03', net: 0, flash: 1 }],
  ['mreact', 1.1, [], [[0, 'brake', .6, { off: .6 }], [.05, 'foley-fabric-slide', .5], [.75, 'foley-fabric-touch', .4]], { clock: '20:03', net: 0, flash: 1 }],
  ['mdark', 2.2, [['al2', .15]], [[.05, 'powerdown', .15], [.9, 'murmur', .15, { dur: 1.8 }], [1.19, 'spark', .4] /* v51: линию метро рвёт */], { clock: '20:03', net: 0, flash: 1 , capTop: 1120}],
  ['tunnel', 3.0, [['al3', .1], ['n1', AF('al3', .12)]], [[0, 'drip', .4, { dur: 3.2 }], [.1, 'steps', .5, { dur: 3.2 }], [.6, 'murmur', .2, { dur: 2.2 }]], { clock: '20:04', net: 0, flash: 1 , dark: 0.12}],
  ['lie', 2.2, [['fa2', .1], ['fn2', AF('fa2', .2)], ['a5', AF('fn2', .4)]], [[0, 'time-clock', .55, { dur: 2.2 }], [.1, 'watchTap', .4]], { clock: '20:05', net: 0 , dark: 0.3}],
  ['think', 1.9, [['n2', .45]], [[0, 'bsb-heartbeat-fast', .3, { dur: 1.8 }], [0, 'whoosh-fast-soft', .3], [.1, 'whoosh-fast-soft', .2]], { clock: '20:05', net: 0 , dark: 0}],
  // 2026-12-18 автор: «слишком быстро застегнул куртку — убрать, глаза отвёл хватает»
  ['decide', 2.0, [['d4', .15], ['b1', AF('d4', .08)], ['d7', AF('b1', .08)], ['al6', AF('d7', .1)]], [[.1, 'foley-fabric-slide', .5], [2.3, 'foley-fabric-slide', .4]], { clock: '20:07', net: 0 , dark: 0}],
  // 2026-12-18 автор: вместо «Апа, ну возьми» — журнал звонков Беки интерфейсом: «Мама (9)» красным без ответа, его «Мама (5)» после отключения;
  // фонарик не показываем — только щелчок
  ['prep', 2.3, [['nb1', .15]], [[.05, 'flash', .55], [.35, 'click-tap-firm', .35], [.9, 'click-tap-firm', .35], [1.25, 'beep', .4, { dur: .35 }], [1.75, 'beep', .4, { dur: .35 }]], { clock: '20:07', net: 0, capTop: 1735 }],
  // соседи убраны (автор): щиток искрит, пока они спускаются
  ['neigh', 1.3, [], [[0, 'crackle', .18, { dur: 1.3 }], [.1, 'hiss', .12, { dur: 1.2 }], [.25, 'spark', .55], [.27, 'zap', .3], [.85, 'spark', .4], [.87, 'zap', .2]], { clock: '20:08', net: 0 , dark: 0.2}], // 2026-12-18 автор: без озвучки, просто деталь
  ['stairs', 3.0, [['n4', .1], ['fd1', AF('n4', .2)]], [[0, 'steps', .7, { dur: 5.8 }], [.3, 'spark', .25]], { clock: '20:08', net: 0 , dark: 0.25}],
  // v24 (2026-12-16, пользователь): сразу общий у Балуана Шолака — наши заходят и оглядываются → люди в беде крупно через спину героев →
  // автобус ближе → салон: заплатить нельзя (нет связи) → «по всему Казахстану»
  // 2026-12-18 автор (ч.2): «исправить с паузами и мелкими моментами» — между репликами на улице ~0,2 с вместо 0,45–0,65
  ['street', 3.0, [], [[0, 'crowd3', .5, { dur: 3.2 }], [.1, 'steps', .4, { dur: 2.2 }], [.2, 'murmur', .45, { dur: 3 }], [1.4, 'horn', .2, { dur: .5 }]], { clock: '20:10', net: 0 }],
  ['probA', 2.6, [['st1', .1, { tail: .12 }]], [[0, 'crowd3', .35, { dur: 2.6 }], [.1, 'murmur', .3, { dur: 2.4 }], [.55, 'whoosh-fast-soft', .25], [.95, 'beep', .3, { dur: .3 }], [1.35, 'digital-corrupt', .35]], { clock: '20:10', net: 0 }],
  ['bkA', 1.8, [['bm1', .1, { tail: .12 }]], [[0, 'crowd3', .3, { dur: 2.4 }]], { clock: '20:10', net: 0 }],
  ['probB', 2.4, [['st2', .1, { tail: .12 }]], [[0, 'crowd3', .35, { dur: 2.6 }], [.4, 'foley-fabric-slide', .3], [1.0, 'click-tap-firm', .2]], { clock: '20:10', net: 0 }],
  ['dsB', 1.8, [['dm1', .1, { tail: .12 }]], [[0, 'crowd3', .3, { dur: 2.4 }]], { clock: '20:10', net: 0 }],
  // автобус снаружи: толпы нет — из открытой двери слышно, как контролёр требует оплату (ругань слышна раньше, чем видна)
  ['bus', 2.0, [['cd', .15, { tail: .12 }]], [[0, 'crowd3', .3, { dur: 2.6 }], [.05, 'busAir', .5, { dur: 2.2 }]], { clock: '20:11', net: 0 }],
  // салон: «плачу» → карта → «НЕТ СВЯЗИ» → слово за слово
  ['busin', 3.0, [['p2', .75], ['c2', AF('p2', .05)], ['p3', AF('c2', .03)], ['c3', AF('p3', .03), { tail: .12 }]], [[0, 'murmur', .4, { dur: 7 }], [.35, 'terminal', .5], [.5, 'beep', .45, { dur: .35 }]], { clock: '20:11', net: 0, dark: 0.2 }],
  ['alA', 1.8, [['a9', .1, { tail: .15 }]], [[0, 'crowd3', .3, { dur: 2.4 }], [0, 'busIdle', .3, { dur: 2.2 }]], { clock: '20:11', net: 0 }],
  // 2026-12-18 автор: «переход неочень, у нас там была карта — так переходи, и чтобы зумаута не было» → улица, на ней проявляется карта
  // Казахстана, наезд на запад (S2.tsx MiniKz, режим входа)
  ['rise', 2.2, [['n6', .2]], [[0, 'crowd3', .35, { dur: 2.4 }], [.5, 'click-tap-firm', .25], [1.6, 'whoosh-fast-soft', .3]], { clock: '20:11', net: 0 }],
  // 2026-12-17 (разбор): города по времени — тьма идёт с запада на восток (с.1: «ровной линией с запада»); часы и порядок по долготе
  ['kzW', 1.6, [], [[0, 'digital-static', .5], [.6, 'digital-static', .45], [1.1, 'digital-corrupt', .35]], { clock: '19:46', net: 0, city: 'ЗАПАД' }],
  // 2026-12-17 Туркестан v2 (§12.1): тойхана по фото залов 2026; фонограмма тянется вниз на отключении — НАСТОЯЩИЙ звук даст автор (assets/music/u-toy.*), пока заглушка
  ['kzBaik', 3.9, [['bk2', 1.2]], [[0, 'whoosh-fast-soft', .2], [0, 'wind', .25, { dur: 2.4 }], [0, 'hiss', .12, { dur: 2.4 }], [0, 'hum50', .22, { dur: 2.45 }], [2.43, 'lightsOff', 1.0], [2.46, 'powerdown', .3], [2.6, 'boom-drop-soft', .35], [2.75, 'wind', .3, { dur: 1.2 }]], { clock: '19:49', net: 0, city: 'БАЙҚОҢЫР' }],
  ['kzTur', 7.9, [], [[0, 'whoosh-fast-soft', .2], [0, 'bajaPre', 1.0], [4.03, 'lightsOff', 1.0], [4.06, 'powerdown', .25], [4.3, 'murmur', .3, { dur: 1.4 }], [4.05, 'bajaPost', 1.15, { dur: 3.85, fout: .3 }], [5.75, 'murmur', .22, { dur: 2.1 }]], { clock: '19:51', net: 0, city: 'ШЫМКЕНТ', capTop: 1560 }], // 2026-12-18: сцена + стойка + колонки, звук «БАЖА — Айыптама мені» (запись автора), без асабы
  // 2026-12-17 Шымкент v2 (§12.2): 10 с, раскадровка flat/cities3.tsx SH; звук — кассовые «пик-динь», сердце, вентилятор замедляется
  ['kzAst', 4.4, [['wsh', .3]], [[0, 'wind', .35, { dur: 3.6 }], [.2, 'creak', .3], [.1, 'chain', .45, { dur: 2.4 }], [2.3, 'whoosh-fast-soft', .3]], { clock: '19:56', net: 0, city: 'АСТАНА' }],
  ['kzKar', 10.3, [['sm1', 2.6], ['tm1', 4.15], ['sm2', 4.95]], [] /* звук сцены — свой микс scripts/lift500-audio.py */, { clock: '19:59', net: 0, city: 'ҚАРАҒАНДЫ' }],
  // 2026-12-17 (правка автора): магазин с оплатой ладонью — Павлодар 20:03, последний перед Алматы; апа и свеча убраны
  ['term', 6.2, [['sh2', 1.95], ['sh3', 2.9], ['sh4', 3.45]], [[0, 'whoosh-fast-soft', .25], [0, 'hum50', .18, { dur: 4.35 }], [2.25, 'money-card-tap', .6], [2.7, 'notification-success-chime', .45], [3.15, 'money-card-tap', .6], [3.6, 'notification-success-chime', .45], [4.3, 'faller-2s-soft', .5], [4.33, 'lightsOff', .95], [4.37, 'powerdown', .25]], { clock: '20:03', net: 0, city: 'ПАВЛОДАР', capTop: 1780 }], // 2026-12-18: без бумаги и покупателя, «+1» на счётчике, свет гаснет на общем, реакция крупно
  ['wave', 2.6, [['n7', .15]], [[0, 'whoosh-slow-soft', .3], [0, 'boom-drop-soft', .3], [.3, 'faller-2s-soft', .35], [1.75, 'notification-alert-clear', .25]], { clock: '20:05', net: 0, wave: 1 }],
  ['map1', 1.3, [['n8', .35, { l: 1 }]], /* 2026-12-19 правки v2 §3.2.1: карта 2,4 с, не 4,2 — рассказчик договаривает на улице (stars) */ [[0, 'whoosh-slow-soft', .35], [.55, 'boom-drop-soft', .25], [1.0, 'powerdown', .2], [1.2, 'night', .2, { dur: 2.7 }]], { clock: '20:12', net: 0 }], // v38: зум с карты городов в Алматы, нарратор
  ['stars', 2.45, [], [[0, 'wind', .3, { dur: 2.4 }], [.2, 'night', .35, { dur: 2.2 }], [.3, 'creak', .3]], { clock: '20:12', net: 0 }], // мёртвый светофор — ровно под конец n8
  // v58 (двенадцатый отзыв): перебранка водителей одним полётом камеры, который сам приходит на зебру с нашими; улица и интершум — один общий слой walla-naz.wav (musicPlan), не по кадрам
  ['rug', 11.2, [['rg1', 2.35], ['rg2', 4.2], ['rg5', 6.6]], [[.5, 'hornLong', .3, { dur: .7 }], [.1, 'whoosh-fast-soft', .25], [1.75, 'whoosh-fast-soft', .25], [3.8, 'whoosh-fast-soft', .25], [3.75, 'hornLong', .25, { dur: .7 }], [6.15, 'whoosh-fast-soft', .25], [6.3, 'horn', .3, { dur: .5 }], [8.0, 'whoosh-slow-soft', .3], [8.9, 'hornLong', .2, { dur: .7 }], [9.9, 'carPass', .13, { dur: 2.2 }]], { clock: '20:13', net: 0, capTop: 1455 }],
  // v25: установочный — Толе би у Назарбаева по фото 2026: раскоп LRT пустой (ночью не работают), сетка звенит на ветру, автобусы стоят
  // v38: Толе би убран (кадр без героев — автор). ['tolebi', 2.0, [], [[0, 'night', .5, { dur: 2.4 }], [0, 'busIdle', .45, { dur: 2.2 }], [.2, 'fence', .4, { dur: 2.0 }], [.9, 'horn', .18, { dur: .5 }], [0, 'whoosh-fast-soft', .2]], { clock: '20:13', net: 0 }],
  ['cross', 2.0, [['m1', .7], ['b3', AF('m1', .15)]], [[.1, 'screech', .5], [.3, 'hornLong', .55, { dur: 1.0 }]], { clock: '20:14', net: 0, capTop: 1660 }],
  ['taxi', 4.2, [['dt1', .25], ['hk1', AF('dt1', .1)], ['hk2', AF('hk1', .05)], ['a4', AF('hk2', .5)]], [[.1, 'horn', .25, { dur: .4 }], [2.1, 'hornLong', .4, { dur: .45 }], [3.1, 'horn', .35, { dur: .35 }], [3.95, 'hornLong', .3, { dur: .4 }], [4.25, 'whoosh-fast-soft', .3], [4.3, 'wind', .3, { dur: 2.6 }], [5.6, 'horn', .2, { dur: .4 }], [6.3, 'hornLong', .18, { dur: .6 }]] /* v38: сигналы — перед руганью hk1/hk2, потом пролёт */, { clock: '20:16', net: 0, capTop: 1700 }],
  // 2026-12-19 правки v2 §3.2.6: вторая карта (map3) убрана — вместо неё плашка «+24 МИН · ОБХОД ПРОБКИ» на runner и затемнение
  // ['map3', 2.6, [], [[0, 'crowd', .22, { dur: 2.8 }], [0, 'wind', .3, { dur: 2.8 }], [.3, 'horn', .15, { dur: .4 }], [1.6, 'kidCry', .25, { dur: 1.0 }], [0, 'whoosh-fast-soft', .3], [.6, 'click-tap-firm', .3], [1.4, 'swipe-medium-soft', .3], [2.4, 'click-tap-firm', .25]], { clock: '20:40', net: 0, jump: '+24 МИН · ОБХОД ПРОБКИ' }],
  // v38 (автор 2026-12-18): обстановка → девочка крупно → лица наших → зебра → разговор с девочкой → далёкий сигнал → КамАЗ уже рядом
  ['runner', 2.2, [], [[0, 'night', .4, { dur: 2.4 }], [0, 'crowd', .1, { dur: 2.4 }], [.3, 'kidSob', .25, { dur: 1.9 }], [.5, 'click-rocker-soft', .12], [1.19, 'click-rocker-soft', .12], [1.88, 'click-rocker-soft', .12], [0, 'click-tap-firm', .25]], { clock: '20:42', net: 0, jump: '+24 МИН · ОБХОД ПРОБКИ' }],
  ['kidcu', 1.8, [['kid', .7]], [[0, 'night', .3, { dur: 2.4 }], [0, 'kidSob', .55, { dur: 2.4, off: 2 }], [.35, 'click-rocker-soft', .16], [1.04, 'click-rocker-soft', .16], [1.73, 'click-rocker-soft', .16]], { clock: '20:42', net: 0 }],
  ['react', 1.6, [['b6', .2]], [[0, 'night', .3, { dur: 1.8 }], [0, 'kidSob', .3, { dur: 1.8, off: 4.5 }]], { clock: '20:42', net: 0 }],
  ['run', 1.6, [['a11', .1]], [[0, 'run', .8, { dur: 1.15, fout: .08 }], [.6, 'kidSob', .25, { dur: 1.0, off: 6.5 }]], { clock: '20:42', net: 0 }],
  ['kidtalk', 2.0, [['a12', .2], ['kid2', AF('a12', .15)], ['b7', AF('kid2', .15)]], [[0, 'night', .3, { dur: 9 }], [0, 'kidSob', .18, { dur: 3, off: 1 }]], { clock: '20:42', net: 0, capTop: 1720 }],
  ['horn', 1.4, [['d9', .55]], [[0, 'truckHorn', .22, { dur: .9 }], [0, 'truck', .25, { dur: 2.0, off: -1 }], [1.0, 'truckHorn', .4, { dur: .6 }]], { clock: '20:42', net: 0, capTop: 1720 }],
  // v47 (автор 2026-12-22: «кадры хорошие, но медленные, три кадра в одном, больше тревоги»): 2,7 + 3,2 с вместо 3,7 + 4,5
  ['truck', 1.9, [['b5', .12]], [[0, 'truck', .95, { dur: 1.9, fin: .01 }], [0, 'truckHorn', .45, { dur: 1.2, fin: .005 }], [1.2, 'whoosh-fast-soft', .45], [1.2, 'truckHorn', .8, { dur: .7 }], [1.25, 'boom-drop-soft', .5]], { clock: '20:42', net: 0 }],
  // v48: внутри кабины время растянуто (таймер в углу: 0,6 с события за 2,1 с экрана) — поэтому люди не успевают
  ['cab', 2.1, [], [[0, 'boom-drop-soft', .6], [0, 'bsb-heartbeat-fast', .75, { dur: 2.1 }], [0, 'truck', .22, { dur: 2.1, off: 1.2 }], [.54, 'powerdown', .9], [.54, 'spark', .5], [.86, 'pedal', .95], [.9, 'airHiss', .6], [1.22, 'whoosh-fast-soft', .3], [1.4, 'pedal', .95], [1.72, 'boom-drop-soft', .55]], { clock: '20:42', net: 0 }],
  ['freeze', .8, [], [[0, 'truckHorn', .8, { dur: 2.4 }], [0, 'truck', .8, { dur: 2.4 }]], { clock: '20:42', net: 0 }],
  // 2026-12-17 (разбор): засветка фар без чистого белого → CTA «Дело № 02» (отдельная рисовка; лайк/коммент/подписка убраны)
  ['white', 1.0, [], [[0, 'hornCut', .5], [.75, 'whoosh-slow-soft', .3]], { clock: null }], // 2026-12-19 правки v2 §3.2.14: белое — гудок обрывается, 0,7 с полной тишины
  ['cta', 6.2, [], [[0, 'powerdown', .3], [0, 'night', .25, { dur: 6 }], ...[1.0, 1.75, 2.5].flatMap(a => [[a, 'spark', .3], [a + .1, 'click-latch-firm', .8], [a + .15, 'impact-light-soft', .5]]), [3.2, 'pop-large-in', .35], [5.7, 'truck', .35, { dur: .5 }]], { clock: null }], // v50: окна зажигаются буквами А, Б, В
];
export const SPEED = {};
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
/** v55 (автор: «в метро Нурс не должен говорить — он рассказывает дома»): в этих планах голос за кадром, губы закрыты */
export const OFFSCREEN = { alish: ['metro', 'mreact', 'mdark', 'tunnel'] };
export const mouth = (who, T) => { if (OFFSCREEN[who]?.some(i => SHOT[i] && T >= SHOT[i].a && T < SHOT[i].b)) return null; const v = VO.find(v => v.who === who && T >= v.t && T < v.t + (VO_DUR[v.id] || v.d)); if (!v || !VO_ENV[v.id]) return null; return VO_ENV[v.id][Math.floor((T - v.t) * 30)] ?? 0; };
export const talking = (who, T) => VO.some(v => v.who === who && T >= v.t && T < v.t + v.d - .25);
export function clockAt(T) {
  const s = SHOTS.find(q => T >= q.a && T < q.b) || SHOTS[SHOTS.length - 1]; const i = s.info || {};
  return { clock: i.clock, net: i.net ?? 0, flash: !!i.flash };
}
// субтитры: {слово} — акцент; фразы по 3–5 слов, слова загораются равномерно (как с.1)
export const CAPS = [];
for (const v of VO) {
  const raw = CAP[v.id][1]; const toks = []; raw.split(/\s+/).forEach(w => { if (w === '—' && toks.length) toks[toks.length - 1] += ' —'; else if (w !== '—') toks.push(w); }); let inA = false;
  const tw = i => v.t + i * (v.d - .45) / toks.length;
  const all = toks.map((r, i) => { if (r.startsWith('{') || r.startsWith('«{')) inA = true; const accent = inA; if (r.includes('}')) inA = false; return { text: r.replace(/[{}]/g, ''), t: tw(i), accent }; });
  const sents = []; let cur = []; all.forEach((w, i) => { cur.push(w); if (/[.?!…]$/.test(w.text) || i === all.length - 1) { sents.push(cur); cur = []; } });
  const chunks = []; for (const s of sents) { const n = s.length; if (n <= 5) { chunks.push(s); continue; } const k = Math.ceil(n / Math.ceil(n / 4)); for (let i = 0; i < n; i += k) chunks.push(s.slice(i, i + k)); }
  // v8 (разбор п.42): кусок не кончается предлогом/союзом — «Сидеть в» → «Сидеть / в темноте»
  const WEAK = /^(в|во|на|и|а|с|со|к|ко|по|за|не|ни|из|у|о|об|от|до|для|что|как|но|the|a|is|to|of)$/i;
  for (let i = 0; i < chunks.length - 1; i++) while (chunks[i].length > 1 && WEAK.test(chunks[i][chunks[i].length - 1].text)) chunks[i + 1].unshift(chunks[i].pop());
  const merged = []; for (const c of chunks) { const l = merged[merged.length - 1]; if (l && (c.length === 1 || l.length === 1) && l.length + c.length <= 5) l.push(...c); else merged.push([...c]); }
  merged.forEach((c, i) => CAPS.push({ key: v.id + '#' + i, who: v.who, vo: v.id, a: c[0].t - .05, b: i < merged.length - 1 ? merged[i + 1][0].t - .06 : v.t + v.d + .2, words: c })); }
for (const c of CAPS) { if (VO.find(v => v.id === c.vo).l) continue; const sh = SHOTS.find(q => c.a + .06 >= q.a && c.a + .06 < q.b); if (sh) c.b = Math.min(c.b, sh.b - .02); }
for (let i = 0; i < CAPS.length - 1; i++) CAPS[i].b = Math.min(CAPS[i].b, CAPS[i + 1].a - .02);
export const CLUES = []; export const CLUE_TOTAL = 0;

// ── звук ──
export const CUES = [];
const S = id => SHOT[id].a, E = id => SHOT[id].b;
export const WALLA = { a: S('stars') + .3, b: E('taxi') };
const M = 'projects/blackout/assets/music/';
const MUS = .5; // как с.1: музыка −6 дБ, голос громче фона ≈10 дБ
const music = (file, t0, t1, gain, from = 0, fade = .6, fin = .3) => CUES.push({ t: +t0.toFixed(2), type: 'file', path: M + file, gain: +(gain * MUS).toFixed(3), from, dur: +(t1 - t0).toFixed(2), fin, fout: fade, voice: false });
// музыка: темы мира с.1 (Sonogram — тревога, Day R «Wasteland» — мёртвый город). Пока треков пользователя нет на сервере — их
// временные замены из с.1 (m-darkest / m-blackout); прислал — build-s2.sh подставит настоящие.
// v19 (2026-12-15, «музыку на фоне хорошую по тематике»): своя тема у каждого куска, переходы внахлёст
const RW = 'projects/blackout/assets/sfx/real/', R2 = 'projects/blackout/assets/sfx/s2/';
const F = (path, gain, from, dur, fin = .03, fout = .08) => ({ type: 'file', path, gain, from, dur: +dur.toFixed(2), fin, fout, voice: false });
const LK = [.47, .665, .84, 1.015, 1.19, 1.365, 1.53, 1.7]; let kn = 0;
// свои записи серии: assets/sfx/s2/<имя>.mp3 (CC0, CREDITS.md рядом). Нет файла — звук берётся из запасного варианта.
export const S2 = { // [файл, с какой секунды, длина, усиление] — записи Freesound CC0 (assets/sfx/s2/CREDITS.md)
  hornLong: ['car-horn-ad0fe4.mp3', 4.0, 2.5, .7], horn: ['car-horn-beeps-eab7cb.mp3', 0, 1.2, 1.2], truckHorn: ['truck-horn-medium-length-97e79a.mp3', 0, 4.2, .8], hornCut: ['truck-horn-medium-length-97e79a.mp3', 1.5, .5, .8],
  screech: ['g26-15-car-crash-and-tire-squeals-4021fa.mp3', 20.6, 1.8, 1], crash: ['car-crash-edit-two-6fe536.mp3', 0, 1.5, .9], scrape: ['long-metal-scrape-03-77a31d.mp3', 0, 2.2, 1],
  crowd: ['traffic-and-waiting-crowd-street-corner-on-boulevard-nice-ac-740922.mp3', 40, 4, 1.3], crowdScream: ['crowd-screaming-a222b1.mp3', 2, 2.5, .6],
  train: ['md9trk2-d7685f.mp3', 24, 3.4, 1], brake: ['md9trk2-d7685f.mp3', 46, 1.6, 1], breath: ['heavy-breathing-4dec51.mp3', 0, 4.2, 2.4], steps: ['footsteps-stairs-2-e0bc2b.mp3', 0, 4, 1.2],
  gulp: ['gulping-liquid-8f886c.mp3', 1, 1.2, 2.5], unlock: ['door-unlocking-opening-ed3f1d.mp3', 1.5, 2, .8],
  catHiss: ['cathisses-6541f2.mp3', 0, 2.2, 1.6], catMeow: ['cat-meow-meowing-80bb1b.mp3', 0, 1.6, 2.2], kidCry: ['child-crying-904ab8.mp3', 11, 3, 1.2], kidSob: ['girl-sob.wav', 0, 8.5, 1], // v38: тихий плач (CC0, freesound MadamVicious 218184) — автор: «плач ребёнка не нрав»
  dish: ['breaking-big-dish-22fef5.mp3', 0, 1.4, 1.2], spark: ['electric-sparks-3e4031.mp3', 8.8, 1.6, 1.4], murmur: ['indoor-adult-murmur-couple-0b7d39.mp3', 2, 3, 1.6],
  pigeons: ['pigeons-flying-836af9.mp3', 0, 2.4, 1.2],
  toyPlay: ['toy-playback.wav', 0, 3, 1], bajaPre: ['baja-pre.wav', 0, 4.05, 1], bajaPost: ['baja-post.wav', .7, 4.6, 1], lightsOff: ['lights-off.wav', 0, 2.2, 1] /* 2026-12-18 автор: «характерного звука отключения света» — рубильник+искра+удар+гул 50 Гц вниз */ /* 2026-12-18 автор: начало после света (0,7 с) срезано */, // 2026-12-18: запись автора (не в git, scripts/baja-audio.sh)
  toyReal: ['toy-real-voice.wav', 0, 3.3, 1], // 2026-12-15 той: фонограмма и живой голос (CC0, CREDITS.md)
  // v8 (разбор п.28/29/32): разные толпы и аварии вместо одной записи 11 раз; машины на Абая; цепь люльки
  crowd2: ['140802-london-oxfordstside-r-b855dc.mp3', 20, 4, 1.5], crowd3: ['s30-05-crowd-in-a-speakeasy-during-a-raid-264984.mp3', 6, 4, 1.0],
  carPass: ['car-passing-by-32ddca.mp3', .8, 3.5, 1.3], crash2: ['s36-08-car-crash-metal-sweetener-47a669.mp3', 0, 2.2, 1.0], chain: ['chain-d13c2e.mp3', 1, 2.4, 1.1],
  // v25 (2026-12-17, разбор звука): вместо подмен — настоящие записи (CC0, CREDITS.md): КамАЗ, пневмотормоз, визг шин, бег группы, отказ карты, сетка на ветру
  truck: ['truck-trailer-pass-583300.mp3', 6.2, 3.4, 3.2], truckBrake: ['truck-brakes-192170.mp3', 0, 2.5, .9], skid: ['tire-squeal-71738.mp3', 5.6, 2.6, .8],
  airHiss: ['air-brake-801435.mp3', .8, 1.4, 1.6], busAir: ['bus-air-release-idle-454420.mp3', 0, 2.6, .9], busIdle: ['bus-air-release-idle-454420.mp3', 12, 4, 1.2],
  run: ['group-running-832004.mp3', 2.6, 2.6, 2.2], fence: ['fence-rattle-189220.mp3', 1.8, 6, 1.6], beep: ['card-reject-324248.mp3', 0, .9, .9],
  night: ['night-traffic-330427.mp3', 30, 8, 1.4], dogBark: ['dog-bark-260773.mp3', 0, 1.2, 1.2] };
export const REAL = (shot, snd, g, ex) => {
  const d = ex.dur;
  if (['crackle', 'zap', 'rattle', 'hiss'].includes(snd)) return { type: snd, gain: g, ...(d ? { dur: d } : {}) };
  if (snd === 'knock') { kn++; return F(RW + 'loud-knock-on-door-21adf7.mp3', g * 1.3, LK[kn % 8] - .012, .2); }
  if (snd === 'creak') return F(RW + 'door-creak-02-83976a.mp3', g * 2.6, 0, 1.4, .02, .2);
  if (snd === 'flash') return F(RW + 'flashlight-switch-99bec3.mp3', g * 9, 0, .5, .005, .05);
  if (snd === 'hum50') return F(RW + 'buzz-2-c3577d.mp3', g * 1.6, 2, d || 1.5, .15, .3);
  if (snd === 'powerdown') return F(RW + 'power-cut-5dedd7.mp3', g * 3.5, 0, 2.6, .01, .4);
  if (snd === 'horn') return F(RW + 'traffic-95e41e.mp3', g * 2.2, 12 + (kn++ % 5) * 3, (d || .5) + .8, .1, .5);
  if (snd === 'jet') return F(RW + 'jet-flyby-e97c04.mp3', g * 1.6, Math.max(0, 4.0 - (ex.peak || .5) * (d || 4)), d || 4, .4, .8);
  if (snd === 'wind') return F(RW + 'howling-wind-7183a3.mp3', g * 2.2, 3, d || 4, .8, 1.0);
  if (snd === 'leaves') return F(RW + 'silencyo-cc-wind-mistral-strong-gusts-dry-branches-1a3e9f.mp3', g, 20, d || 2.4, .3, .8);
  if (snd === 'tinkle') return { type: 'lib', id: 'foley-glass-slide', gain: g * 1.2 };
  if (S2[snd]) { const [file, from, len, k] = S2[snd]; return F(R2 + file, g * (k || 1), from + (ex.off || 0), d || len, ex.fin ?? .04, ex.fout ?? .25); }
  const FB = { night: 'oc-AMBForst_Night_LOOP_01', breath: 'bsb-breathing-man-slow', glass: 'foley-glass-touch', gulp: 'props-splash', train: 'oc-TRNSbwy_SubwayPassbyExit_OS_01', drip: 'props-drip', steps: 'oc-FEETHmn_ShoeConcreteWalk_OS_01',
    zip: 'foley-fabric-slide', crowd: 'celebration-applause-small', run: 'oc-FEETHmn_ShoeConcreteWalk_OS_02', knockGlass: 'foley-glass-touch', 'watchTap': 'click-tap-firm', carPass: 'whoosh-medium-soft', crowd2: 'celebration-applause-small', crowd3: 'celebration-applause-big', crash2: 'cinematic-metal-big', chain: 'money-coin-drop',
    scrape: 'cinematic-metal-big', crash: 'cinematic-metal-massive', truck: 'oc-VEHCar_CarEngineHigh_LOOP_01', hornLong: 'bsb-car-door-alarm', screech: 'whoosh-fast-medium', crowdScream: 'celebration-applause-big', pedal: 'click-latch-firm', beep: 'bsb-car-door-alarm', brake: 'cinematic-metal-big', hornCut: 'impact-deep-soft', dogBark: 'oc-ANMLDog_DogBark_OS_01', kettle: 'bsb-kettle-electric', terminal: 'money-card-tap' };
  if (FB[snd]) return { type: 'lib', id: FB[snd], gain: g, ...(d ? { dur: d } : {}) };
  return null;
};
// 2026-12-15 («музык твоих новых нихуя нет»): music() раньше вызывался до buildCues, который чистит CUES — музыка стиралась. Теперь внутри.
const musicPlan = () => {
  music('m-km-Long_Note_Four.wav', S('cold'), E('knock'), .3, 8, .05, .4); // v19: Kevin MacLeod (CC BY 4.0) — в титры
  music('m-badthing.wav', S('title'), S('door') + .4, 2.2, 0);
  music('m-km-Darkness_Speaks.wav', S('door'), S('metro') + .6, .4, 0, .8, .3);   // незнакомец у двери — тайна (Kevin MacLeod, CC BY 4.0)
  music('m-km-Gathering_Darkness.wav', S('metro'), S('lie') + .5, .42, 10, .8, .5); // метро и тоннель (Kevin MacLeod, CC BY 4.0)
  music('m-km-Echoes_of_Time_v2.wav', S('lie'), S('neigh') + .4, .32, 10, .8, .8);  // кухня — подозрение (Kevin MacLeod, CC BY 4.0)
  music('m-km-Lightless_Dawn.wav', S('neigh'), S('map1') + .3, .38, 5, .6, 1.0);            // подъезд и выход в мёртвый тёмный город
  // v25 (2026-12-17): вместо временных замен — Kevin MacLeod (CC BY 4.0): «Hitman» — ночной хаос на проспекте, «Volatile Reaction» — КамАЗ
  music('m-km-Hitman.wav', S('map1'), S('truck') - .5, .34, 49, .4, .08); // 2026-12-17: 0,5 с тишины перед КамАЗом       // проспект — хаос
  music('m-km-Volatile_Reaction.wav', S('truck') + .05, E('freeze'), .4, 132, .05, .15);   // КамАЗ — кульминация, обрыв перед тишиной
  music('u-wasteland.mp3', S('cta') + .1, DUR, .3, 46.6, 1.2, 1.2);              // титр + CTA (как в с.1)
};
export const buildCues = () => {
  CUES.length = 0; kn = 0;
  musicPlan();
  SHOTS.forEach(s => s.cues.forEach(c => { const [o, snd, gain, ex] = c; if (!gain) return; const t = +((o < 0 ? s.b : s.a) + o).toFixed(3);
    if (!(snd in S2) && (snd.includes('-') || snd.startsWith('oc') || snd.startsWith('bsb'))) return CUES.push({ t, type: 'lib', id: snd, gain, ...(ex || {}) });
    const r = REAL(s.id, snd, gain, ex || {}); if (r) CUES.push({ t, ...r }); }));
  // фон: квартира в темноте (тикают часы), улица — ветер и далёкая сирена
  // v19: тишина квартиры — только в квартире (у двери и на кухне), не под метро и тоннелем
  CUES.push({ t: +S('tag').toFixed(2), ...F(RW + 'room-tone-quiet-apartment-kitchen-night-nice-with-distant-ci-5e75e7.mp3', 1.0, 2, S('metro') - S('tag'), .8, .4) });
  CUES.push({ t: +S('lie').toFixed(2), ...F(RW + 'room-tone-quiet-apartment-kitchen-night-nice-with-distant-ci-5e75e7.mp3', 1.0, 20, S('neigh') - S('lie'), .8, .6) });
  // 2026-12-18 автор: «сигнализация всё ещё на фоне у всех» — сирена только на улице Алматы, под городами (kzW…wave) её нет
  CUES.push({ t: +(S('street') + .3).toFixed(2), ...F(RW + '180521-police-siren-distant-good-reflections-roof-fireworks--bcab33.mp3', .35, 4, S('kzW') - .3 - S('street') - .3, 2, .6) });
  CUES.push({ t: +(S('stars') + .2).toFixed(2), ...F(RW + '180521-police-siren-distant-good-reflections-roof-fireworks--bcab33.mp3', .35, 40, S('truck') - .8 - S('stars') - .2, 1.2, .1) });
  CUES.push({ noduck: true, t: +WALLA.a.toFixed(2), ...F(R2 + 'walla-naz.wav', .8, 0, WALLA.b - WALLA.a, .02, .05) }); // улица + интершум: от светофора до конца перехода (scripts/walla-naz.py)
  const VOG = { rc5: 1.24, rg5: 1.24, hk1: 1.14 }; /* тонули в фоне, vo-balance 23.12 */ VO.forEach(v => VO_DUR[v.id] && CUES.push({ t: +v.t.toFixed(3), type: 'file', path: 'projects/blackout/assets/vo/s2/' + v.id + '-fit.wav', gain: VOG[v.id] ?? 1, from: 0, dur: VO_DUR[v.id], fin: .01, fout: .05, voice: true }));
  return CUES; };
buildCues();
