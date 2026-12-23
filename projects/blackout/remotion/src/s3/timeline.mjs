// «Блэкаут» с.3 «Темнота внутри» — планы, реплики, звуки. Сценарий — ep3.md. Машинерия SPEC → SHOTS/VO/CAPS взята из s2/timeline.mjs.
// Главная логика серии: 20:03 — погасла сеть (с.1–2), 20:43 — вторая волна: умирает всё с электроникой. Поэтому после плана `watch` плашки времени и карты на экране нет.
import { VO_DUR } from './vo-dur.mjs';
import { VO_ENV } from './vo-env.mjs';
export const CAP = {
  dh: ['dias', '{В сторону!}'],
  bz: ['beka', 'Все {живы}?!'], az: ['alik', '{Живы}…'],
  n1: ['nar', 'В 20:03 погас свет. В 20:43 — {всё остальное}.'],
  dw: ['dias', 'Что это за {свист}?'],
  c1: ['alik', '{Раз}…'], c2: ['alik', '{Два}…'], c3: ['alik', '{Три}…'],
  dq: ['dias', 'Ты что {считаешь}?'],
  c6: ['alik', '{Шесть}…'], c7: ['alik', '{Семь}…'], c8: ['alik', '{Восемь}…'],
  af: ['alik', 'Девять секунд. {Три километра.}'], bf: ['beka', 'Там стадион… {Там наш дом}.'],
  bp: ['beka', 'Телефон {мёртвый}.'], np: ['alish', 'Пауэрбанк {полный был}. И он тоже.'],
  bw: ['beka', 'И часы {всё}.'], aw1: ['alik', 'Дедовы. Сорок лет {не вставали}.'], aw2: ['alik', 'Им розетка не нужна. {Почему они встали?}'],
  da: ['dias', '{Аружан.}'],
  n2: ['nar', 'До Арбата они {бежали молча}.'],
  dc: ['dias', 'Аружан! {Аружан!}'],
  n3: ['nar', 'Никого. {Ни следа.}'],
  k1: ['kid', 'Твоя тоже {потерялась}?'], dk: ['dias', 'Найдём. {Сначала твою маму.}'],
  aj: ['alik', 'Самолёт {не горел}. Он просто выключился. {Как телефон.}'], aj2: ['alik', 'Мои в Қызылорде… {там тоже так}?'],
  b1: ['beka', 'Апа знает один адрес — {нашу квартиру}. А там горит.'], d1: ['dias', 'Один {не дойдёшь}.'],
  b2: ['beka', 'Я ей весь вечер говорил {«потом»}. Хватит.'],
  n4: ['nar', 'А Нұрсұлтан всё это время {держал карман}.'],
  cr1: ['cred1', 'О, {чемпион}! Сам пришёл.'], cr2: ['cred2', 'Деньги {где}?'],
  e1: ['dias', 'Это же серёжки {твоей мамы}…'], e2: ['alik', 'В 20:03 ты был {не в метро}.'], e3: ['alish', 'Город рухнул! {Сейчас каждый за себя!}'],
  cr3: ['cred1', '{Держи его!}'],
  n5: ['nar', 'Правду он так {и не сказал}.'],
  p1: ['alik', 'Я к стадиону. Надо понять, {что упало}.'], p2: ['dias', 'А мы — {искать маму}. И Аружан.'],
  n6: ['nar', 'Из дома вышли вчетвером. {Дальше — каждый сам.}'],
  n7: ['nar', 'В ту же минуту погас {Өскемен}. Последний.'],
};
const nw = id => CAP[id][1].split(/\s+/).filter(w => w && w !== '—').length;
export const D = Object.fromEntries(Object.keys(CAP).map(id => [id, +(VO_DUR[id] ? VO_DUR[id] + .12 : 0.55 + 0.3 * nw(id)).toFixed(2)]));
const AF = (id, gap = .2) => ['after', id, gap];
const C = (clock, x = {}) => ({ clock, net: 0, ...x }), DEAD = { clock: null };
const FL0 = .12; /* вспышка внутри плана flash */ const FLD = 1.5; // от вспышки до ударной волны ровно 9 с: 3,04 км ÷ 340 м/с
// [план, мин. длительность, [[реплика, сдвиг | AF]], [[сдвиг, звук, громкость, доп.]], {clock}]
export const SPEC = [
  ['glare', 1.5, [['dh', .5]], [[0, 'truck', .95, { dur: 1.5, fin: .005 }], [0, 'truckHorn', .8, { dur: 1.4, fin: .005 }], [0, 'boom-drop-soft', .5]], C('20:43')],
  ['wheel', 1.3, [], [[0, 'powerdown', .8], [.12, 'click-latch-firm', .9], [.2, 'spark', .5], [.45, 'pedal', .9], [.8, 'click-latch-firm', .8], [0, 'skid', .5, { dur: 1.3 }]], C('20:43')],
  ['dodge', 1.5, [], [[0, 'skid', .95, { dur: 1.5, fin: .01 }], [0, 'whoosh-fast-medium', .6], [.5, 'run', .5, { dur: .8 }], [.95, 'foley-fabric-slide', .8], [1.0, 'impact-deep-soft', .5]], C('20:43')],
  ['tree', 1.9, [], [[0, 'skid', .7, { dur: .5, fin: .01 }], [.42, 'crash', 1.05], [.42, 'impact-deep-hard', .9], [.5, 'crash2', .7], [.75, 'glassBreak', .6], [.9, 'leaves', .6, { dur: 1.2 }], [1.1, 'airHiss', .8]], C('20:43')],
  ['title', 2.3, [], [[0, 'boom-drop-soft', .7], [.1, 'powerdown', .5]], DEAD],
  ['ground', 2.9, [['bz', .45], ['az', AF('bz', .2)]], [[0, 'breath', .5, { dur: 2.6 }], [.1, 'airHiss', .3], [.3, 'glassBits', .4]], C('20:43')],
  ['chain', 5.4, [['n1', .35]], [[.35, 'powerdown', .5], [1.1, 'skid', .5, { dur: 1.2 }], [1.9, 'crash', .7], [2.5, 'powerdown', .5], [2.9, 'crash2', .7], [3.5, 'skid', .4, { dur: 1 }], [4.1, 'crash', .5], [4.5, 'glassBreak', .45]], C('20:43')],
  ['whistle', 2.7, [['dw', 1.0]], [[0, 'jetFall', .5, { dur: 2.7, off: 0 }]], C('20:43')],
  ['jetfall', 2.6, [], [[0, 'jetFall', .95, { dur: 2.6, off: 2.7 }]], C('20:43')],
  ['flash', FLD, [], [[FL0, 'hum50', .2, { dur: 1.2 }]], C('20:43')],
  ['count', +(9 + FL0 - FLD).toFixed(2), [['c1', 1 + FL0 - FLD < .05 ? .05 : 1 + FL0 - FLD], ['c2', 2 + FL0 - FLD], ['c3', 3 + FL0 - FLD], ['dq', 3.75 + FL0 - FLD], ['c6', 6 + FL0 - FLD], ['c7', 7 + FL0 - FLD], ['c8', 8 + FL0 - FLD, { tail: 0 }]], [[0, 'heart', .3, { dur: 7.4 }], [0, 'night', .3, { dur: 7.4 }]], C('20:43')],
  ['wave', 2.0, [], [[0, 'explosion', 1.1, { dur: 2.0, fin: .003 }], [0, 'impact-deep-hard', .8], [.12, 'glassBreak', .9], [.4, 'glassBits', .8], [.2, 'leaves', .8, { dur: 1.8 }]], C('20:43')],
  ['fire', 5.0, [['af', .5], ['bf', AF('af', .3)]], [[0, 'fireFar', .6, { dur: 5 }], [0, 'explosion', .35, { dur: 2.5, off: 2 }]], C('20:43')],
  ['phones', 4.2, [['bp', .35], ['np', AF('bp', .25)]], [[0, 'fireFar', .25, { dur: 4.4 }], [.25, 'click-tap-firm', .6], [.55, 'click-tap-firm', .6], [.85, 'click-tap-firm', .5], [2.2, 'click-latch-firm', .5]], C('20:43', { capTop: 1610 })],
  ['watch', 6.4, [['bw', .25], ['aw1', AF('bw', .35)], ['aw2', AF('aw1', .3)]], [[0, 'fireFar', .18, { dur: 7 }], [.9, 'tick', .8, { dur: 1.3 }]], C('20:43', { die: 1, capTop: 1610 })],
  ['aru', 1.6, [['da', .35]], [[0, 'fireFar', .2, { dur: 1.6 }], [1.05, 'run', .7, { dur: .8 }]], DEAD],
  ['torun', 3.1, [['n2', .3]], [[0, 'run', .85, { dur: 2.6 }], [0, 'breath', .45, { dur: 3 }], [0, 'fireFar', .25, { dur: 3.2 }]], { ...DEAD, capTop: 1590 }],
  ['cafe', 3.6, [['dc', .8]], [[0, 'run', .4, { dur: .7 }], [0, 'wind', .3, { dur: 3.8 }], [.55, 'foley-glass-touch', .6]], DEAD],
  ['empty', 3.4, [['n3', .7]], [[0, 'wind', .3, { dur: 3.6 }], [2.6, 'chairRoll', .4]], { ...DEAD, capTop: 1590 }],
  ['girl', 5.4, [['k1', .5], ['dk', AF('k1', .7)]], [[0, 'wind', .2, { dur: 5.8 }], [0, 'kidSob', .14, { dur: 2, off: 5 }]], DEAD],
  ['alikj', 7.0, [['aj', .4], ['aj2', AF('aj', .45)]], [[0, 'fireFar', .3, { dur: 7.6 }], [0, 'wind', .2, { dur: 7.4 }]], DEAD],
  ['bekaq', 7.2, [['b1', .3], ['d1', AF('b1', .2)], ['b2', AF('d1', .25)]], [[0, 'fireFar', .25, { dur: 8 }], [0, 'wind', .18, { dur: 8 }]], DEAD],
  ['bekago', 2.8, [], [[0, 'steps1', .7, { dur: 2.8 }], [0, 'fireFar', .4, { dur: 3 }]], DEAD],
  ['pocket', 3.3, [['n4', .2]], [[0, 'wind', .2, { dur: 3.4 }], [1.9, 'coinSoft', .5], [2.2, 'foley-fabric-slide', .5]], DEAD],
  ['alley', 4.6, [['cr1', .9], ['cr2', AF('cr1', .3)]], [[0, 'steps1', .5, { dur: 1.0 }], [0, 'drip', .5], [.55, 'canKick', .6], [2, 'drip', .4]], DEAD],
  ['fight', 3.7, [], [[.35, 'whoosh-fast-soft', .6], [.5, 'punch', .9], [1.15, 'whoosh-fast-soft', .6], [1.3, 'punch', .9], [2.1, 'whoosh-fast-medium', .7], [2.3, 'punch', 1.1], [2.35, 'boom-drop-soft', .6], [2.9, 'foley-fabric-slide', .7]], DEAD],
  ['gold', 2.9, [], [[.55, 'coins', .9], [.95, 'coinSoft', .8], [1.35, 'coins', .6, { off: .4 }], [1.8, 'coinSoft', .5], [0, 'boom-drop-soft', .4]], { ...DEAD, capTop: 1590 }],
  ['truth', 7.4, [['e1', .5], ['e2', AF('e1', .35)], ['e3', AF('e2', .3)]], [[0, 'wind', .15, { dur: 8 }]], { ...DEAD, capTop: 1560 }],
  ['flee', 2.4, [['cr3', .75]], [[0, 'coins', .5], [.25, 'run', .9, { dur: 2.1 }]], DEAD],
  ['left', 3.6, [['n5', .7]], [[0, 'wind', .3, { dur: 3.8 }], [.3, 'coinSoft', .6]], { ...DEAD, capTop: 1590 }],
  ['part', 6.4, [['p1', .3], ['p2', AF('p1', .3)]], [[0, 'fireFar', .25, { dur: 7 }], [0, 'wind', .2, { dur: 7 }], [5.2, 'steps1', .5, { dur: 1.4 }]], { ...DEAD, capTop: 1600 }],
  ['aerial', 5.0, [['n6', .5]], [[0, 'wind', .24, { dur: 5.4 }], [0, 'fireFar', .3, { dur: 5.4 }]], { ...DEAD, capTop: 1590 }],
  ['osk', 4.4, [['n7', .5]], [[3.2, 'lightsOff', .7]], { ...DEAD, capTop: 1590 }],
  ['cta', 6.0, [], [[0, 'wind', .3, { dur: 6 }], ...[1.0, 1.7, 2.4].flatMap(a => [[a, 'impact-light-soft', .5], [a, 'foley-fabric-slide', .4]]), [3.2, 'pop-large-in', .3]], DEAD],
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
export const OFFSCREEN = {};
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

// ── звук ── cue-лист собирает sound.mjs (из SHOTS), чтобы таймлайн в кадре не тянул лишнего
