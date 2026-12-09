// «Блэкаут» с.2 «Хаос на улицах» (2026-12-05): сценарий ТЗ (brief.md, раздел 6), подогнанный под итог с.1 V7g.
// Машинерия — как в s1/timeline.mjs: SPEC → планы (SHOTS) и реплики (VO); длительность реплики — по голосу (VO_DUR) или по словам.
// Всё время в кадре (HUD, часы) — из clockAt.
import { VO_DUR } from './vo-dur.mjs';
import { VO_ENV } from './vo-env.mjs';
export { NAME } from '../s1/timeline.mjs';
export const CAP = {
  h1: ['alish', 'Пацаны... {откройте}...'],
  h2: ['beka', '{Алишер?!}'],
  d1: ['dias', 'Ты откуда {такой}?'],
  al1: ['alish', 'С Кок-Тобе. {Бегом.}'],
  al2: ['alish', 'Город гас кварталами. Не разом — {по очереди}.'],
  al3: ['alish', 'Как будто кто-то выключал {рубильники}.'],
  a1: ['alik', 'По очереди? Так {не бывает}.'],
  d2: ['dias', 'Значит, это {не авария}.'],
  al5: ['alish', 'Айдана на танцах. {У Арбата.}'],
  b1: ['alish', 'Ей одиннадцать. Трубку {не берёт}.'],
  n3: ['nar', 'А Диас думал только {об Аружан}.'],
  d3: ['dias', 'Аружан тоже {у Арбата}.'],
  a2: ['alik', 'До Арбата — {четыре с половиной километра}.'],
  d4: ['dias', 'Бегом — {полчаса}.'],
  b2: ['beka', 'Одного {не отпустим}.'],
  al6: ['alish', 'Я знаю дорогу. {Бегом.}'],
  a3: ['alik', 'Двадцать ноль пять. {Пошли.}'],
  n4: ['nar', 'Вчетвером они спустились {в тёмный город}.'],
  n5: ['nar', 'И снова — {этот гул}.'],
  n6: ['nar', 'Второй истребитель {за вечер}.'],
  nm: ['nar', 'Четыре с половиной километра. {Три улицы.}'],
  w1: ['woman', 'Есть у кого-нибудь {сеть}?!'],
  al7: ['alish', 'Девочку в красной куртке {не видели}?'],
  d7: ['dias', 'Одно деление... {ну же}.'],
  b4: ['beka', 'Мама бы сейчас сказала: {сиди дома}.'],
  m1: ['man', 'Куда прёшь?! {Глаза разуй!}'],
  b3: ['beka', 'Мы вообще-то {пешеходы}!'],
  d5: ['dias', 'Шеф! {До Арбата!}'],
  m2: ['drv', 'Куда лезешь?! {Занято!}'],
  pas: ['pas', '{Поехали уже!}'],
  al10: ['alish', 'Света нет, а машины {едут}.'],
  a6: ['alik', 'У машин свой ток. {Пока.}'],
  a10: ['alik', 'Она ждёт нас уже {двенадцать минут}.'],
  a7: ['alik', 'Полиция здесь. {Только им не до нас.}'],
  b7: ['beka', 'Может, {поможем}?'],
  a8: ['alik', 'Нам {к Аружан}. Не останавливаемся.'],
  bb1: ['babu', '{Помогите!}'],
  d6: ['dias', 'Эй! {Отпусти её!}'],
  a11: ['alik', '{Диас, стой!}'],
  n8: ['nar', 'И тут по улице погасли {фары}.'],
  ff: ['beka', 'Диас! {Беги!}'],
  n10: ['nar', 'Водитель жал на тормоз. Педаль {уходила в пол}.'],
  b5: ['beka', 'Он что... {не тормозит}?!'],
  n11: ['nar', 'Он {не тормозил}.'],
};
const nw = id => CAP[id][1].split(/\s+/).filter(w => w && w !== '—').length;
export const D = Object.fromEntries(Object.keys(CAP).map(id => [id, +(VO_DUR[id] ? VO_DUR[id] + .12 : 0.55 + 0.3 * nw(id)).toFixed(2)]));
const AF = (id, gap = .2) => ['after', id, gap];
// SPEC: [id плана, мин. длительность, [[реплика, сдвиг | AF]], [[сдвиг, звук, громкость, доп.]], {clock, net}]
export const SPEC = [
  // v6: начало со стука — на каждый удар вспышка памяти с.1, потом голос из-за двери и Алишер
  ['hook', 8.4, [['h1', 6.3], ['h2', AF('h1', 1.3)]], [[0.3, 'knock', .8], [0.32, 'digital-glitch-subtle', .35], [1.3, 'knock', .8], [1.32, 'digital-glitch-subtle', .35], [2.3, 'knock', .8], [2.32, 'digital-glitch-subtle', .35], [3.3, 'knock', .8], [3.32, 'digital-glitch-subtle', .35], [4.3, 'knock', .8], [4.32, 'digital-glitch-subtle', .35], [.3, 'breath', .5, { dur: 5 }],
    [5.5, 'knock', .8], [5.7, 'knock', .8], [5.9, 'knock', .8], [7.25, 'unlock', .5], [7.5, 'creak', .6], [7.6, 'flash', .5], [7.8, 'breath', .7, { dur: 3 }], [7.9, 'bsb-heartbeat-fast', .35, { dur: 2.5 }]], { clock: '20:04', net: 0 }],
  ['title', 3.3, [], [[0, 'hum50', .2, { dur: 1.5 }], [1.4, 'impact-deep-hard', .45], [1.45, 'cinematic-thunder-big', .2]], { clock: null }],
  ['tag', 2.4, [['d1', .5], ['al1', AF('d1', .2)]], [[0, 'breath', .55, { dur: 4 }], [.3, 'whoosh-fast-soft', .35], [.5, 'watchTap', .4]], { clock: '20:04', net: 0 }],
  ['kok', 4.2, [['al2', .3], ['al3', AF('al2', .25)]], [[0, 'breath', .5, { dur: 4.5 }], [0, 'wind', .25, { dur: 4.5 }], [.8, 'powerdown', .25], [1.8, 'powerdown', .2], [2.8, 'powerdown', .25]], { clock: '20:01', net: 0 }],
  ['alikK', 2.0, [['a1', .25], ['d2', AF('a1', .3)]], [[1.0, 'time-clock', .2, { dur: 4 }]], { clock: '20:04', net: 0 }],
  ['sad', 2.0, [['al5', .25], ['b1', AF('al5', .3)]], [[0, 'time-clock', .2, { dur: 4 }], [2.6, 'foley-fabric-touch', .4]], { clock: '20:05', net: 0 }],
  ['phone', 2.0, [['n3', .2], ['d3', AF('n3', .4)]], [[.2, 'click-tap-firm', .4], [1.0, 'swipe-medium-soft', .35]], { clock: '20:05', net: 0 }],
  ['decide', 2.0, [['a2', .2], ['d4', AF('a2', .15)], ['b2', AF('d4', .15)], ['al6', AF('b2', .15)]], [[.1, 'foley-fabric-slide', .6], [.35, 'zip', .4], [2.3, 'foley-fabric-slide', .5], [3.4, 'click-clip-medium', .4]], { clock: '20:05', net: 0 }],
  ['watch', 2.0, [['a3', .45]], [[0, 'time-clock', .55, { dur: 3 }]], { clock: '20:05', net: 0 }],
  ['stairs', 3.6, [['n4', .5]], [[0, 'steps', .7, { dur: 4 }], [.6, 'flash', .3], [1.9, 'creak', .25]], { clock: '20:06', net: 0 }],
  ['facade2', 2.6, [], [[0, 'oc-DOORMetl_HatchOpen_OS_01', .4], [.2, 'wind', .2, { dur: 3 }], [.4, 'steps', .4, { dur: 2.5 }], [1.2, 'horn', .12, { dur: .5 }]], { clock: '20:07', net: 0 }],
  ['yard', 4.2, [['n5', 2.0]], [[.3, 'wind', .2, { dur: 4.5 }], [1.5, 'bass-rumble-medium', .35], [1.6, 'jet', .45, { dur: 3.2, peak: 1 }]], { clock: '20:07', net: 0 }],
  ['jet', 3.0, [['n6', .7]], [[0, 'jet', .8, { dur: 4, peak: .3 }], [.2, 'impact-heavy-hard', .3], [.3, 'tinkle', .4], [.5, 'leaves', .35, { dur: 1.6 }], [.9, 'crowd', .5, { dur: 3 }]], { clock: '20:08', net: 0 }],
  ['map1', 4.0, [['nm', .7]], [[0, 'whoosh-fast-soft', .3], [.6, 'click-tap-firm', .3], [1.4, 'swipe-medium-soft', .3], [2.4, 'click-tap-firm', .25]], { clock: '20:08', net: 0, capTop: 1180 }],
  ['worry', 4.4, [['w1', .4], ['al7', AF('w1', .5)]], [[0, 'crowd', .35, { dur: 6 }], [0, 'steps', .45, { dur: 6 }], [.2, 'wind', .12, { dur: 6 }], [1.2, 'horn', .1, { dur: .4 }], [3.0, 'crowdScream', .08, { dur: 1 }]], { clock: '20:14', net: 0, street: 'bait', route: 1 }],
  ['signal', 2.8, [['d7', .6]], [[0, 'crowd', .2, { dur: 3 }], [.9, 'oc-UIAlert_CasualPopsError_OS_01', .2], [1.6, 'click-tap-firm', .35], [2.4, 'oc-UIAlert_CasualPopsError_OS_01', .35]], { clock: '20:15', net: 0, capTop: 1700 }],
  ['bwatch', 2.0, [['b4', .9]], [[0, 'crowd', .25, { dur: 4 }], [.2, 'watchTap', .4], [.4, 'oc-UIAlert_CasualPopsError_OS_01', .35], [.5, 'bsb-heartbeat-fast', .4, { dur: 2.6 }]], { clock: '20:15', net: 0 }],
  ['avenue', 3.4, [], [[0, 'crowd', .55, { dur: 4.2 }], [.3, 'horn', .3, { dur: .6 }], [1.1, 'hornLong', .25, { dur: .8 }], [1.9, 'horn', .22, { dur: .4 }], [2.6, 'screech', .2]], { clock: '20:22', net: 0, street: 'abay', route: 1 }],
  ['cross', 2.0, [['m1', .9], ['b3', AF('m1', .2)]], [[0, 'crowd', .45, { dur: 4.5 }], [.15, 'screech', .5], [.4, 'hornLong', .55, { dur: 1.0 }]], { clock: '20:23', net: 0, route: 1 }],
  ['taxi', 1.6, [['d5', .7]], [[0, 'crowd', .35, { dur: 3 }], [0, 'run', .6, { dur: .9 }], [.65, 'knockGlass', .6], [.85, 'knockGlass', .5]], { clock: '20:23', net: 0, capTop: 560 }],
  ['taxiIn', 2.4, [['m2', .1], ['pas', AF('m2', .15)]], [[0, 'knockGlass', .5], [.1, 'hornLong', .35, { dur: .6 }], [1.8, 'carPass', .5]], { clock: '20:23', net: 0, capTop: 1500 }],
  ['cars', 2.0, [['al10', .3], ['a6', AF('al10', .25)]], [[0, 'crowd', .2, { dur: 5 }], [.5, 'carPass', .35], [2.0, 'carPass', .3]], { clock: '20:24', net: 0, route: 1 }],
  ['rob', 4.0, [['a10', .3], ['a7', AF('a10', .3)], ['b7', AF('a7', .3)], ['a8', AF('b7', .15)]], [[0, 'crowd', .5, { dur: 5 }], [.3, 'tinkle', .6], [1.2, 'crash', .35], [2.0, 'tinkle', .4], [2.6, 'run', .4, { dur: 1.2 }]], { clock: '20:41', net: 0, street: 'gogol', capTop: 560, route: 1 }],
  ['babu', 2.6, [['bb1', .5], ['d6', AF('bb1', .25)]], [[0, 'crowd', .3, { dur: 3 }], [.3, 'foley-fabric-slide', .6], [.5, 'foley-fabric-slide', .5]], { clock: '20:42', net: 0 }],
  ['run', 1.6, [['a11', .1]], [[0, 'run', .8, { dur: 1.8 }], [.2, 'horn', .25, { dur: .5 }]], { clock: '20:42', net: 0 }],
  // v6: посреди зебры по улице квартал за кварталом гаснут фары и глохнут моторы; сверху тёмный самосвал катится без звука
  ['lights', 3.4, [['n8', .5]], [[0, 'crowd', .3, { dur: 1.2 }], [.4, 'powerdown', .3], [1.1, 'powerdown', .35], [1.8, 'powerdown', .4], [2.5, 'powerdown', .45], [2.6, 'wind', .2, { dur: 1.5 }]], { clock: '20:42', net: 0 }],
  ['truck', 3.4, [['ff', 1.9]], [[0, 'scrape', .5], [.6, 'bsb-heartbeat-fast', .55, { dur: 3 }], [1.0, 'crash', .4], [1.7, 'crowdScream', .5, { dur: 1.8 }], [2.2, 'scrape', .7]], { clock: '20:42', net: 0 }],
  ['cab', 3.6, [['n10', .25]], [[0, 'bsb-heartbeat-fast', .55, { dur: 4 }], [.6, 'pedal', .6], [1.3, 'pedal', .6], [.4, 'beep', .4, { dur: 3.2 }]], { clock: '20:42', net: 0 }],
  ['freeze', 2.0, [['b5', .5]], [[0, 'scrape', .7], [0, 'truck', .5, { dur: 2.4 }]], { clock: '20:42', net: 0 }],
  ['white', 2.4, [['n11', 1.05, { tail: .5 }]], [[0, 'wind', .12, { dur: 2.4 }]], { clock: null }],
  ['end', 2.4, [], [[.1, 'impact-deep-hard', .6], [.12, 'hornCut', .6], [1.0, 'bass-808-long', .35]], { clock: null }],
  ['cta', 6.0, [], [[0.45, 'click-clip-medium', .7], [0.47, 'foley-paper-touch', .5], [0.9, 'click-clip-medium', .7], [0.92, 'foley-paper-touch', .5], [1.35, 'click-clip-medium', .7], [1.37, 'foley-paper-touch', .5], [.75, 'props-tape', .4], [1.0, 'props-tape', .35], [1.15, 'props-tape', .35], [1.25, 'props-tape', .35]], { clock: null }],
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
export const mouth = (who, T) => { const v = VO.find(v => v.who === who && T >= v.t && T < v.t + (VO_DUR[v.id] || v.d)); if (!v || !VO_ENV[v.id]) return null; return VO_ENV[v.id][Math.floor((T - v.t) * 30)] ?? 0; };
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
  const merged = []; for (const c of chunks) { const l = merged[merged.length - 1]; if (l && (c.length === 1 || l.length === 1) && l.length + c.length <= 5) l.push(...c); else merged.push([...c]); }
  merged.forEach((c, i) => CAPS.push({ who: v.who, vo: v.id, a: c[0].t - .05, b: i < merged.length - 1 ? merged[i + 1][0].t - .06 : v.t + v.d + .2, words: c })); }
for (const c of CAPS) { if (VO.find(v => v.id === c.vo).l) continue; const sh = SHOTS.find(q => c.a + .06 >= q.a && c.a + .06 < q.b); if (sh) c.b = Math.min(c.b, sh.b - .02); }
for (let i = 0; i < CAPS.length - 1; i++) CAPS[i].b = Math.min(CAPS[i].b, CAPS[i + 1].a - .02);
export const CLUES = []; export const CLUE_TOTAL = 0;

// ── звук ──
export const CUES = [];
const S = id => SHOT[id].a, E = id => SHOT[id].b;
const M = 'projects/blackout/assets/music/';
const MUS = .5; // как с.1: музыка −6 дБ, голос громче фона ≈10 дБ
const music = (file, t0, t1, gain, from = 0, fade = .6, fin = .3) => CUES.push({ t: +t0.toFixed(2), type: 'file', path: M + file, gain: +(gain * MUS).toFixed(3), from, dur: +(t1 - t0).toFixed(2), fin, fout: fade, voice: false });
// музыка: темы мира с.1 (Sonogram — тревога, Day R «Wasteland» — мёртвый город). Пока треков пользователя нет на сервере — их
// временные замены из с.1 (m-darkest / m-blackout); прислал — build-s2.sh подставит настоящие.
music('m-horror01.wav', S('hook'), E('hook'), .45, 0, .05);
music('m-badthing.wav', S('title'), S('tag') + .3, 2.2, 0);
music('u-sonogram.mp3', S('tag') + .2, E('decide'), .24, 47, 1.0, 1.0);        // кухня — разговоры
music('u-wasteland.mp3', S('stairs'), S('jet'), .3, 33, .6);                  // выход в тёмный город
music('u-sonogram.mp3', S('map1'), S('avenue') + .4, .2, 80, 1.0, 1.0);          // v5: улица тревоги — тихая тревожная подложка
music('u-sonogram.mp3', S('avenue') + .4, S('lights') + 2.6, .24, 118, .3, 1.2);       // проспект — хаос
music('u-wasteland.mp3', S('lights') + 2.6, E('freeze'), .42, 47, .05, .2);           // самосвал — кульминация, обрыв перед тишиной
music('u-wasteland.mp3', S('end') + .2, DUR, .3, 46.6, 1.5, 1.2);              // титр + CTA (как в с.1)
const RW = 'projects/blackout/assets/sfx/real/', R2 = 'projects/blackout/assets/sfx/s2/';
const F = (path, gain, from, dur, fin = .03, fout = .08) => ({ type: 'file', path, gain, from, dur: +dur.toFixed(2), fin, fout, voice: false });
const LK = [.47, .665, .84, 1.015, 1.19, 1.365, 1.53, 1.7]; let kn = 0;
// свои записи серии: assets/sfx/s2/<имя>.mp3 (CC0, CREDITS.md рядом). Нет файла — звук берётся из запасного варианта.
export const S2 = { // [файл, с какой секунды, длина, усиление] — записи Freesound CC0 (assets/sfx/s2/CREDITS.md)
  hornLong: ['car-horn-ad0fe4.mp3', 4.0, 2.5, .7], horn: ['car-horn-beeps-eab7cb.mp3', 0, 1.2, 1.2], truckHorn: ['truck-horn-medium-length-97e79a.mp3', 0, 4.2, .8], hornCut: ['truck-horn-medium-length-97e79a.mp3', 1.5, .5, .8],
  screech: ['g26-15-car-crash-and-tire-squeals-4021fa.mp3', 20.6, 1.8, 1], crash: ['car-crash-edit-two-6fe536.mp3', 0, 1.5, .9], scrape: ['long-metal-scrape-03-77a31d.mp3', 0, 2.2, 1],
  crowd: ['traffic-and-waiting-crowd-street-corner-on-boulevard-nice-ac-740922.mp3', 40, 4, 1.3], crowdScream: ['crowd-screaming-a222b1.mp3', 2, 2.5, .6],
  train: ['md9trk2-d7685f.mp3', 24, 3.4, 1], brake: ['md9trk2-d7685f.mp3', 46, 1.6, 1], breath: ['heavy-breathing-4dec51.mp3', 0, 4.2, 2.4], steps: ['footsteps-stairs-2-e0bc2b.mp3', 0, 4, 1.2],
  gulp: ['gulping-liquid-8f886c.mp3', 1, 1.2, 2.5], unlock: ['door-unlocking-opening-ed3f1d.mp3', 1.5, 2, .8] };
const REAL = (shot, snd, g, ex) => {
  const d = ex.dur;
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
  const FB = { breath: 'bsb-breathing-man-slow', glass: 'foley-glass-touch', gulp: 'props-splash', train: 'oc-TRNSbwy_SubwayPassbyExit_OS_01', drip: 'props-drip', steps: 'oc-FEETHmn_ShoeConcreteWalk_OS_01',
    zip: 'foley-fabric-slide', crowd: 'celebration-applause-small', run: 'oc-FEETHmn_ShoeConcreteWalk_OS_02', knockGlass: 'foley-glass-touch', 'watchTap': 'click-tap-firm', carPass: 'whoosh-medium-soft',
    scrape: 'cinematic-metal-big', crash: 'cinematic-metal-massive', truck: 'oc-VEHCar_CarEngineHigh_LOOP_01', hornLong: 'bsb-car-door-alarm', screech: 'whoosh-fast-medium', crowdScream: 'celebration-applause-big', pedal: 'click-latch-firm', beep: 'bsb-car-door-alarm', brake: 'cinematic-metal-big', hornCut: 'impact-deep-soft' };
  if (FB[snd]) return { type: 'lib', id: FB[snd], gain: g, ...(d ? { dur: d } : {}) };
  return null;
};
export const buildCues = () => {
  CUES.length = 0; kn = 0;
  SHOTS.forEach(s => s.cues.forEach(c => { const [o, snd, gain, ex] = c; if (!gain) return; const t = +((o < 0 ? s.b : s.a) + o).toFixed(3);
    if (!(snd in S2) && (snd.includes('-') || snd.startsWith('oc') || snd.startsWith('bsb'))) return CUES.push({ t, type: 'lib', id: snd, gain, ...(ex || {}) });
    const r = REAL(s.id, snd, gain, ex || {}); if (r) CUES.push({ t, ...r }); }));
  // фон: квартира в темноте (тикают часы), улица — ветер и далёкая сирена
  CUES.push({ t: +S('tag').toFixed(2), ...F(RW + 'room-tone-quiet-apartment-kitchen-night-nice-with-distant-ci-5e75e7.mp3', 1.0, 2, S('stairs') - S('tag'), .8, .4) });
  CUES.push({ t: +(S('yard') + .3).toFixed(2), ...F(RW + '180521-police-siren-distant-good-reflections-roof-fireworks--bcab33.mp3', .35, 4, S('map1') - S('yard'), 2, 1.5) });
  CUES.push({ t: +(S('rob') + .1).toFixed(2), ...F(RW + '180521-police-siren-distant-good-reflections-roof-fireworks--bcab33.mp3', .6, 30, S('run') - S('rob'), .3, .8) });
  VO.forEach(v => VO_DUR[v.id] && CUES.push({ t: +v.t.toFixed(3), type: 'file', path: 'projects/blackout/assets/vo/s2/' + v.id + '-fit.wav', gain: 1.0, from: 0, dur: VO_DUR[v.id], fin: .01, fout: .05, voice: true }));
  return CUES; };
buildCues();
