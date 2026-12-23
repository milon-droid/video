// factcheck: факты серии, которые автор уже поправлял (2026-12-17).
// 1) год рождения героев — ровесники 2007–2009 (Нурс «96 года» — ошибка);
// 2) в автобусе Алматы нет наличных: ни «автомата для денег», ни купюр у валидатора; валидатор без связи — «НЕТ СВЯЗИ»;
// 3) в блэкаут в автобусе не горит потолочный свет (плафоны #e8f4ff);
// 4) хук (Hook в case.tsx) не показывает Нурсултана (hideAlish).
import fs from 'fs';
const R = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const err = [];
const ex = R('src/s2/flat/ep2extra.tsx');
for (const m of ex.matchAll(/\b\d\d\.\d\d\.(19\d\d|20\d\d)\b/g)) { const y = +m[1]; if (y < 2007 || y > 2009) if (!/17\.12\.2026/.test(m[0])) err.push(`ep2extra: дата ${m[0]} — герои 2007–2009 г.р.`); }
// 5) правило размера вещей в сумке (автор 2026-12-17): у каждой вещи KNOLL — реальная ширина в см из справочника ±20 %
const REAL = { gl: 20, wr: 5, md: 6.5, hd: 33, te: 25, so: 25, tw: 25, sn: 11, pp: 8.8, id: 8.56, cs: 14.4, pb: 7, ky: 3, tk: 15 };
const kn = [...ex.matchAll(/\[[.\d]+, '(\w+)'\]/g)].map(m => m[1]);
const sz = Object.fromEntries([...ex.matchAll(/(\w+): \[(\d+), ([\d.]+)\]/g)].map(m => [m[1], +m[3]]));
for (const id of kn) { if (!(id in sz)) err.push(`сумка: у «${id}» нет размера в KN_SZ`); else if (!(id in REAL)) err.push(`сумка: «${id}» нет в справочнике REAL (factcheck)`); else if (Math.abs(sz[id] / REAL[id] - 1) > .2) err.push(`сумка: «${id}» ${sz[id]} см, в жизни ≈${REAL[id]} см`); }
if (/BOXING/.test(ex)) err.push('сумка: одежда повседневная, без боксёрских надписей');
const v = R('src/s2/flat/v24.tsx');
const bi = v.slice(v.indexOf('const BusInside'), v.indexOf('const Validator'));
if (/#e8f4ff/i.test(bi)) err.push('BusInside: горит потолочный свет (#e8f4ff) — в блэкаут свет выключен');
const vd = v.slice(v.indexOf('const Validator'), v.indexOf('export const BusIn'));
if (!/НЕТ СВЯЗИ/.test(vd)) err.push('Validator: нет надписи «НЕТ СВЯЗИ»');
if (/налич|купюр|cash/i.test(vd)) err.push('Validator: в автобусах Алматы наличные не принимают');
const cs = R('src/s2/flat/case.tsx');
const v52 = fs.readFileSync('src/s2/flat/v52.tsx', 'utf8'), h52 = v52.slice(v52.indexOf('export const Hook52'), v52.indexOf('export const Rev52'));
if (!/<Hook52/.test(cs) || !/Road45[^>]*hide="alish"/.test(h52)) err.push('case.tsx Hook: в хуке не показывать Нурсултана');
if (!/<F07/.test(h52)) err.push('хук: КамАЗ должен быть виден в кадре (автор 2026-12-23)');
// v55 (девятый отзыв): рассказ за кадром — губы закрыты; радар стоит, пока стоят герои; табличка вмещает текст; машины на улице — один угловатый движок; баня круглая со всех сторон
{ const tl = await import('../src/s2/timeline.mjs'); for (const i of ['metro', 'mreact', 'mdark', 'tunnel']) { const q = tl.SHOT[i]; for (let T = q.a; T < q.b; T += .05) if (tl.mouth('alish', T) !== null) { err.push(i + ': Нурсултан рассказывает дома — в метро губы закрыты'); break; } }
  const mp = fs.readFileSync('src/s2/Map2.tsx', 'utf8'); for (const i of ['stars', 'cross']) if (!new RegExp(i + ': \\[AT_TOLE, AT_TOLE,').test(mp)) err.push('радар: в плане ' + i + ' герои стоят — метры не меняются');
  const ul = fs.readFileSync('src/s2/flat/ulica.tsx', 'utf8'); if (!/fontSize=\{plateFs\(t\[0\]\)\}/.test(ul)) err.push('табличка улицы: кегль — через plateFs (текст вылезал за край)');
  const s2 = fs.readFileSync('src/s2/flat/street2.tsx', 'utf8'); if (!/car3\(/.test(s2)) err.push('street2 Car2: машины — через car3 (один дизайн на всю улицу)');
  const zd = fs.readFileSync('src/s2/flat/zdania.tsx', 'utf8'), ar = zd.slice(zd.indexOf('export const ArasanRound')); if (!/\/ N\) \* 2 \* Math\.PI/.test(ar.slice(0, 1500))) err.push('«Арасан»: корпус рисуется полным кругом, а не половиной'); }
// v54 (восьмой отзыв): КамАЗ не заезжает на зебру раньше времени; порядок на лестнице = порядок теней; у двери впереди те же двое, что спиной
{ const p5 = fs.readFileSync('src/s2/flat/p4v45.tsx', 'utf8'), stop = +(p5.match(/F07_STOP = (\d+)/) || [])[1]; if (!(stop > 630)) err.push('F07: КамАЗ стоит на зебре (дальний край 630 см от камеры)');
  const row = (f, re) => [...((fs.readFileSync(f, 'utf8').match(re) || [''])[0]).matchAll(/\['(\w+)', (-?[\d.]+)/g)].map(m => [m[1], +m[2]]); /* лестница — слева направо по дорожкам, тени — отзеркалены, слева направо по убыванию */ const a = row('src/s2/flat/stairs.tsx', /const HER5[^\n]*/).sort((x, y) => x[1] - y[1]).map(q => q[0]).join(), b = row('src/s2/flat/kino12.tsx', /const F: \[Who, number, number\]\[\][^\n]*/).sort((x, y) => y[1] - x[1]).map(q => q[0]).join(); if (!a || a !== b) err.push(`лестница ${a} ≠ тени ${b}`);
  const rv = fs.readFileSync('src/s2/flat/v52.tsx', 'utf8').split('export const Rev52')[1].split('\n// ──')[0], sz = w => +(rv.match(new RegExp(`who="${w}"[^>]*? s=\\{([\\d.]+)`)) || [])[1]; if (!(sz('beka') > sz('alik') && sz('dias') > sz('alik'))) err.push('Rev52: впереди должны быть Бека и Диас, Алихан за ними'); if (!/<Kit /.test(rv)) err.push('Rev52: фон — наша квартира (Kit), не придуманная'); }
{ const op = fs.readFileSync('src/s2/flat/open.tsx', 'utf8'); if (!/export const Tag8[^\n]*<DoorScene/.test(op)) err.push('Tag8: проём двери — тот же рисунок DoorScene, что в Door (автор: «дёргается, другая рисовка»)'); for (const n of ['DoorScene']) { const b = op.slice(op.indexOf('const ' + n + ':')).split('\nexport ')[0]; if (!/zoomNurs\(T\)/.test(b) || /handheld\(/.test(b)) err.push(n + ': наезд на Нурсултана — одна камера zoomNurs без тряски (автор: «дёрганный»)'); } }
{ const tl = fs.readFileSync('src/s2/timeline.mjs', 'utf8'); for (const [k, w] of [['bm1', 'bekaT'], ['dm1', 'diasT'], ['a9', 'alikT']]) if (!tl.includes(`${k}: ['${w}'`)) err.push(k + ': на улице герои говорят про себя (' + w + ')'); }
// 6) города (автор 2026-12-18): запад без сети не раньше 19:40 (мама Беки звонила в 19:58); в лифте свет не включается снова
//    (аварийная лампа emg = 0); у тоя нет асабы, звук — запись автора; наушники на шее рисуются поверх рук (phonesEl после front-arms)
const tl = R('src/s2/timeline.mjs');
const w = tl.match(/\['kzW'[^\n]*clock: '(\d\d):(\d\d)'/); if (/'ЗАПАД', '1[0-8]:|'ЗАПАД', '19:[0-3]/.test(R('src/s2/flat/cities3.tsx'))) err.push('карта-волна: у запада время раньше 19:40');
if (w && +w[1] * 60 + +w[2] < 19 * 60 + 40) err.push(`kzW: запад без сети в ${w[1]}:${w[2]} — мама Беки звонила в 19:58, ставить ≥ 19:40`);
const kc = R('src/s2/flat/kzcities.tsx'); const lift = kc.slice(kc.indexOf('export const KzLift'), kc.indexOf('// ── ТҮРКІСТАН: кухня'));
if (/const emg = ease/.test(lift)) err.push('KzLift: аварийная лампа загорается после отключения — читается как «свет снова дали»');
if (/'kzTur'[^\n]*asaba|'kzTur'[^\n]*'ty4'/.test(tl)) err.push('kzTur: асаба не нужен (правка автора)');
if (!/'kzTur'[^\n]*bajaPre/.test(tl)) err.push('kzTur: звук тоя — запись автора «БАЖА — Айыптама мені» (bajaPre/bajaPost)');
if (/'kzBaik'[^\n]*time-countdown/.test(tl)) err.push('kzBaik: звук «сигнализации» (time-countdown) убран по просьбе автора');
const rg = R('src/s1/rig.tsx'); if (!/phonesNeck \|\| 0\) > 0 && <g transform=\{hT\}>\{phonesEl\(\)\}/.test(rg)) err.push('rig: наушники на шее должны рисоваться ПОВЕРХ рук (иначе «проваливаются»)');
// 18.12, правки автора по части 3
if (!/phonesBack\(\)/.test(rg) || !/rx: lerp\(1\d, 1\d, n\)/.test(rg)) err.push('rig: наушники — дужка всегда видна (phonesBack за головой) и чашки узкие, с ребра (не круглые)');
const c3 = R('src/s2/flat/cities3.tsx'); if (/<SmartPos x/.test(c3)) err.push('Павлодар: на прилавке только один аппарат (Алақан), SmartPos убран');
if (/ЖЕЛТОҚСАН/.test(c3)) err.push('Павлодар: календарь убран по просьбе автора');
if (!/<ControlRoom /.test(c3)) err.push('Байконур: пультовая с глубиной и информативными экранами (ControlRoom), не плоский фон с полосками');
const ty3 = R('src/s2/flat/toy3.tsx'); if (/'bride'/.test(ty3)) err.push('Шымкент: за столиком мужчина в костюме вместо невесты, без рук у лица');
const kzc = R('src/s2/flat/kzcities.tsx'); if (!/<Sky2 t=\{t\} h=\{1500\} clouds=\{false\}/.test(kzc) || !/asCl0/.test(kzc)) err.push('Астана: облака объёмные (feTurbulence asCl), плоские облака Sky2 выключены');
if (!/clipPath id="shHand"><rect x=\{7[0-9]\d\}/.test(c3)) err.push('Павлодар: поверх прилавка дорисовывается только рука (правее тела), иначе тело перекрывает аппарат — «слои провалились»');
if (!/translate\(-84,-14\) scale\(\.6\) translate\(54,20\)/.test(c3)) err.push('Павлодар: значок ладони на экране «Алақан» внутри экрана, не вылезает за край');
if (!/L < 1 && <g><circle cx=\{200\}[^\n]*<CounterPhone/.test(c3)) err.push('Павлодар: телефон на батарее — после отключения света экран продолжает светить (рисуется поверх затемнения)');
if (!/зал тойханы в темноте/.test(ty3)) err.push('Шымкент: за столиком фон зала (драпировки, люстры, дальние столы с фонариками), не пустая чернота');
if (/const ph = hash/.test(ty3) || !/всё приглушено одинаково/.test(ty3)) err.push('Шымкент: гости за дальними столами — обычные фигуры без фонарей; передний стол не «светится», весь зал приглушён одинаково');
if (!/filter="url\(#tyBg\)"/.test(ty3) || /pose: 'open_palm', view: 'palm', hint: \[-1, \.3\] \}, \{ hand: \[120, 330\]/.test(ty3)) err.push('Шымкент: задний план в расфокусе, у гостей руки в обычном положении (рука у головы — только у гостьи справа)');
if (!/<FeastTable x=\{540\}[^\n]*dim=\{\.[4-9]/.test(ty3) || /<ToyTable/.test(ty3)) err.push('Шымкент: стол — FeastTable (много объёмной еды), затемнён целиком вместе с бутылками; задние столы тоже без света');
if (/\[400, 680\]\.map/.test(ty3) || !/\[\[205, 1\], \[875, -1\]\]/.test(ty3) || ty3.indexOf('цветочные композиции') < ty3.indexOf('<MicStand x={548}')) err.push('Шымкент сцена: колонки по краям не закрывают надпись, цветы перед певцом (слой), «чёрных» мониторов на полу нет');
if (!/по росту певца/.test(ty3)) err.push('Шымкент сцена: клавишные и диджейский стол в масштабе роста певца');
if (!/ночной Атырау/.test(R('src/s2/flat/Shots.tsx'))) err.push('Запад: под помехами ночной город (Урал, мост, мечеть, факел), не пустой шум');
if (/<Fig who="shopk"/.test(c3) || !/sh2: \['shopw'/.test(tl)) err.push('Павлодар: за прилавком продавщица (shopw, уроженка Павлодара), не мужчина');
if (!/по фото набережной Урала 2024/.test(R('src/s2/flat/Shots.tsx')) || /мечеть: купол/.test(R('src/s2/flat/Shots.tsx'))) err.push('Запад: фон по свежим фото (набережная Урала 2024, мосты), без придуманных мечети и завода');
// 2026-12-18 автор: «это уже не наш стиль» — голова певца слепком с фото; «прям похожим сделай» — певец на тое = Шерхан (рисованный вариант 2)
{ const rg = fs.readFileSync(new URL('../src/s1/rig.tsx', import.meta.url), 'utf8'), ty = fs.readFileSync(new URL('../src/s2/flat/toy3.tsx', import.meta.url), 'utf8');
  if (/sherHead|SHER_HEAD/.test(rg)) err.push('rig.tsx: голова-слепок с фото (автор: «не наш стиль»)');
  if (!/<Fig who="sher" x=\{540 \+ wob/.test(ty)) err.push('toy3: певец на сцене должен быть who="sher" (Шерхан)');
  if (!/sher: \{ skin:[^\n]*style: 'crop'/.test(rg)) err.push('rig.tsx: у Шерхана своя причёска crop'); }
{ const tl2 = R('src/s2/timeline.mjs'), s2 = R('src/s2/S2.tsx'), ex = R('src/s2/flat/ep2extra.tsx'), c3b = R('src/s2/flat/cities3.tsx'); // 2026-12-18 правки автора, часть 3 v31
  if (/'КАРАГАНДА'|'БАЙКОНУР'|>БАЙКОНУР</.test(tl2 + s2 + c3b)) err.push('Города: по-казахски — Қарағанды, Байқоңыр');
  if (!/NowPlaying[^]*?left: 34, top: 228/.test(ex)) err.push('Плашка песни — слева, где была (автор 2026-12-18: «песню оставь где было»)');
  if ((tl2.match(/'lightsOff'/g) || []).length < 3) err.push('Отключение света: фирменный звук lightsOff в каждом городе');
  if (/sh5:|bsb-heartbeat-slow/.test(tl2)) err.push('Павлодар: после «Моя» текста нет, пульса нет');
  if (!/<CityCard /.test(s2) || !/<MiniKz /.test(s2)) err.push('Города: крупное название + мини-карта Казахстана на весь блок');
  if (/bk1:|Два… Один…/.test(tl2) || !/bk2: \['oper', '\{Поехали!\}'\]/.test(tl2)) err.push('Байқоңыр: без отсчёта, только «Поехали!» (автор 2026-12-18)');
  if (/sh0: \['shopw'|shopw', '[^']*Моя/.test(tl2.replace(/\/\*[^]*?\*\//g, ''))) err.push('Павлодар: только «Раз… Два… …и три.», без «Так…» и «Моя»');
  { const m = c3b.match(/id="shHand"><rect x=\{(\d+)\} y=\{(\d+)\} width=\{(\d+)\} height=\{(\d+)\}/); if (!m || +m[1] > 700 || +m[2] + +m[4] < 1250) err.push('Павлодар: рука продавщицы всегда поверх аппарата (маска руки x≤700, до края прилавка ≥1250)'); }
  { const sh = R('src/s2/flat/Shots.tsx'), s2k = R('src/s2/flat/street2.tsx'); if (!/<Moon x=\{180\}/.test(c3b) || !/<Moon /.test(sh) || !/<Moon /.test(s2k) || /fill="url\(#(wMoon|s2Moon)\)"/.test(sh + s2k)) err.push('Луна одна для всех городов (компонент Moon из flat/moon.tsx), во всех планах Байқоңыра'); }
  { const kz = R('src/s2/flat/kzcities.tsx'); if (!/<Fig who="wash" x=\{110\}[^\n]*talk=/.test(kz)) err.push('Астана: кричит партнёр в кепке (wash), не дед (автор 2026-12-18)'); if (!/#fbfcff/.test(R('src/s2/flat/moon.tsx'))) err.push('Луна — эталон Астаны (полная, холодная, ореол)'); }
  { const kz = R('src/s2/flat/kzcities.tsx'); if (!/<Sky2 t=\{t\} h=\{1500\} clouds=\{false\} dark \/>/.test(kz) || /torch=\{1\}|фонарик мойщика|<Phones y0=\{1775\}/.test(kz)) err.push('Астана: темнота как в Байқоңыре, без фонаря наверху (автор 2026-12-18)'); }
  { const kz = R('src/s2/flat/kzcities.tsx'); const m = kz.match(/const TORCH = [^]*?L-70,(\d+) /); if (!m || +m[1] > 300 || !/item: TORCH, itemRot: -90/.test(kz)) err.push('Астана: фонарь в кулаке деда (item рига), светит вниз, луч короткий (автор: «в ладонях сжимать», «не наверх», «не так далеко»)'); }
  if (!/\['wave', 2\.6, \[\['n[67]'/.test(tl2)) err.push('Финал городов: рассказчик озвучивает карту (n6), автор 2026-12-18');
  if (!/BK = \{ B: 1\.3, OFF: 2\.45, C: 2\.45, D: 3\.15/.test(c3b)) err.push('Байқоңыр: сначала гаснут прожекторы на ракете, потом реакция оператора (не до отключения)');
  if (/lerp\(470, 300, g\)|, 470, back\)/.test(c3b)) err.push('Павлодар: рука в покое на прилавке, не проваливается ниже края');
  if (/sh === 'A' \? \[\{ hand: \[-40, 330\], pose: 'phone_grip', item: 'phone'/.test(c3b)) err.push('Павлодар: один телефон — на прилавке, в руке продавщицы телефона нет');
  if ((c3b.match(/<PhoneStand x=\{200\} y=\{1090\} \/>/g) || []).length < 2) err.push('Павлодар: телефон на подставке, стоит на прилавке, не висит в воздухе');
  if (/police-siren/.test((tl2.match(/\['kzW'[^]*?\['wave'[^\n]*/) || [''])[0])) err.push('Под городами нет сирены/сигнализации'); }
{ // v57–v58 (11-й и 13-й отзывы): водитель в пролёте — объёмный (driver3), СИДИТ в машине: голова целиком в проёме (между дверью и крышей), лицом к рулю, наружу только рука
  const q = fs.readFileSync('src/s2/flat/rugan.tsx', 'utf8'), A = q.slice(q.indexOf('export const RugA'), q.indexOf('// ── 2.')), d3 = fs.readFileSync('src/s2/flat/drv3d.tsx', 'utf8'), tl = fs.readFileSync('src/s2/timeline.mjs', 'utf8');
  if (/leaner\(|[^3]driver\(/.test(A) || (A.match(/driver3\(/g) || []).length < 3 || !/const wheel/.test(q)) err.push('Пролёт: водители — только объёмные, driver3()');
  if (!/h\.roof\(f1\) - h\.sill\(f1\)/.test(d3) || !/rf - \.02 - 128 \* U/.test(d3) || (A.match(/on: 'wheel'/g) || []).length < 3) err.push('Пролёт: водитель сидит — голова в проёме ниже крыши, дальняя рука на руле');
  const p1 = q.match(/const P1 = \[(.*?)\];/s)[1]; if (!/\[RUG_END, \.1, 7\.4, -33\.5/.test(p1) || !/V7B = \(\) => <RugA/.test(fs.readFileSync('src/s2/flat/kino12.tsx', 'utf8'))) err.push('Ругань → зебра: один полёт, V7B — продолжение RugA');
  if (/\['(?:rug|cross|taxi)'[^\n]*'crowd'/.test(tl) || !/walla-naz\.wav/.test(tl)) err.push('Звук перекрёстка: один слой walla-naz.wav, без покадрового crowd'); if (/ cross: '(whip|flash)'/.test(fs.readFileSync('src/s2/S2.tsx', 'utf8').match(/const TRANS[^\n]*/)[0])) err.push('cross: эффект перехода рвёт полёт'); }
{ // v56 (десятый отзыв): «машины одни и те же, а не меняются» — перекрёсток Назарбаева берёт машины только из NAZ_CARS; у улицы Абая общее время
  const R = f => fs.readFileSync('src/s2/flat/' + f, 'utf8'); const p47 = R('p4v47.tsx'), k12 = R('kino12.tsx'), rl = R('real.tsx'), rg = R('rugan.tsx');
  if (!/jam9 = nazCars/.test(p47) || !/nazCars\(/.test(k12) || !/nazCars\(/.test(rl) || !/nazCars\(/.test(rg)) err.push('Перекрёсток: во всех планах машины из общего списка NAZ_CARS');
  if (/<TxBack/.test(R('p4v45.tsx') + R('p4v46.tsx'))) err.push('Перекрёсток: фон — NazBg, а не старый TxBack с другими машинами');
  if (!/ROADT\.v = SHOT\.street/.test(fs.readFileSync('src/s2/S2.tsx', 'utf8'))) err.push('Абая: общее время потока (ROADT), иначе машины прыгают на склейке');
  if (/\bMaw\b/.test(R('v52.tsx'))) err.push('Хук: один непрерывный наезд, без рубленых кусков'); }
if (err.length) { console.log('factcheck: ОШИБКА\n' + err.join('\n')); process.exit(1); }

console.log('factcheck: ок');
