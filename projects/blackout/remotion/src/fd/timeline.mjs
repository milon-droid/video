// «Блэкаут» · филлер «Одна галочка» (Диас и Аружан, 7 «Б» → КБТУ → 20:03). Сценарий — projects/blackout/f-dias.md.
// Машинерия как в s2/filler.mjs: SPEC → SHOTS, VO, CAPS, CUES. Голоса пока нет — длительность реплик по словам.
import { REAL, S2 } from '../s2/timeline.mjs';
export const CAP = {
  n1: ['nar', 'Эти два предложения он носил в себе {с седьмого класса}.'],
  t1: ['teach', 'Это Нурсултан. Приехал {из Узбекистана}.'],
  m1: ['timur', 'Кандас…'],
  n2: ['nar', 'Так у Диаса появился {единственный друг}.'],
  n3: ['nar', 'А смотрел он всегда {в одну сторону}.'],
  n4: ['nar', 'Четырнадцатое февраля. {Без подписи.}'],
  m2: ['timur', 'О-о! «Ты лучше всех»! {Чей почерк, а?!}'],
  d1: ['diasK', 'Не моё.'],
  u1: ['nurK', 'Моё.'],
  n5: ['nar', 'С того дня он отвечал ей {одним словом}.'],
  u2: ['nurP', 'Иди, {тормоз!}'],
  n6: ['nar', 'Признаться не смог. Зато поступил {туда же, куда она}.'],
  n7: ['nar', 'Для всех он стал уверенным. {Кроме неё.}'],
  n8: ['nar', 'Сегодня она снова ждёт его {в том же кафе}.'],
  d2: ['dias', 'В этот раз — {дойду}.'],
};
const nw = id => CAP[id][1].split(/\s+/).filter(w => w && w !== '—').length;
export const D = Object.fromEntries(Object.keys(CAP).map(id => [id, +(0.55 + 0.3 * nw(id)).toFixed(2)]));
const AF = (id, gap = .2) => ['after', id, gap];
// [план, мин. длительность, реплики [[id, сдвиг]], звуки [[сдвиг, id, громкость, доп]], инфо]
export const SPEC = [
  ['dhook', 3.2, [['n1', .3]], [[0, 'oc-AMBRoom_RoomToneQuiet_OS_01', .3, { dur: 3.2 }], [.4, 'foley-paper-touch', .2]], { clock: '20:03', net: 0 }],
  ['dchalk', 2.2, [], [[.1, 'foley-paper-slide', .6], [1.4, 'bell', .5]], {}],
  ['dnew', 5.0, [['t1', .3], ['m1', AF('t1', .1)], ['n2', AF('m1', .3)]], [[0, 'crowdLaugh', .25, { dur: 1.2 }], [3.1, 'foley-wood-scrape', .5]], {}],
  ['dwin', 3.4, [['n3', .4]], [[0, 'birds', .2, { dur: 4 }], [.8, 'foley-paper-touch', .4]], {}],
  ['dcard', 3.6, [['n4', .5]], [[.3, 'foley-scissors', .6], [1.8, 'foley-pen', .5]], {}],
  ['dread', 4.6, [['m2', .3]], [[0, 'crowdLaugh', .45, { dur: 3 }], [1.6, 'whistle', .4]], {}],
  ['dnotme', 3.0, [['d1', .9]], [[0, 'heartbeat', .3, { dur: 2.5 }]], {}],
  ['dmine', 4.2, [['u1', .3]], [[.2, 'foley-wood-scrape', .4], [.9, 'crowdLaugh', .5, { dur: 2.6 }]], {}],
  ['dchat', 4.0, [['n5', .4]], [[.6, 'keyboard-letter-soft', .4], [1.6, 'keyboard-letter-soft', .4], [2.6, 'keyboard-letter-soft', .4]], {}],
  ['dprom', 4.2, [['u2', 2.2]], [[0, 'waltz', .25, { dur: 4.2 }], [0, 'crowdMurmur', .25, { dur: 4.2 }]], {}],
  ['dlist', 4.2, [['n6', .3]], [[.5, 'click-clip-medium', .5], [2.2, 'click-clip-medium', .5], [0, 'kettle', .25, { dur: 4 }]], {}],
  ['datrium', 3.6, [['n7', .3]], [[0, 'crowdMurmur', .3, { dur: 3.6 }], [.4, 'steps', .3, { dur: 2 }]], {}],
  ['dcafe', 4.8, [], [[0, 'rain', .4, { dur: 5.2 }], [.6, 'cups', .3], [3.9, 'notif', .5]], {}],
  ['dnow', 4.2, [['n8', .2], ['d2', AF('n8', .35)]], [[0, 'oc-AMBRoom_RoomToneQuiet_OS_01', .3, { dur: 4.2 }], [2.9, 'zipper', .6]], { clock: '20:04', net: 0 }],
];
export const SHOTS = []; export const VO = []; let at = 0;
for (const [id, min, vo, cues, info] of SPEC) {
  const off = {}; vo.forEach(([v, o]) => { off[v] = Array.isArray(o) ? off[o[1]] + D[o[1]] + o[2] : o; });
  const end = Math.max(min, ...vo.map(([v]) => off[v] + D[v] + .3));
  const a = Math.round(at * 30) / 30, b = Math.round((at + end) * 30) / 30;
  SHOTS.push({ id, a, b, cues, info }); vo.forEach(([v]) => VO.push({ id: v, t: +(a + off[v]).toFixed(3), d: D[v], who: CAP[v][0] })); at = b; }
export const DUR = at;
export const SHOT = Object.fromEntries(SHOTS.map(s => [s.id, s]));
export const talking = (who, T) => VO.some(v => v.who === who && T >= v.t && T < v.t + v.d - .25);
export const CAPS = [];
for (const v of VO) {
  const toks = []; CAP[v.id][1].split(/\s+/).forEach(w => { if (w === '—' && toks.length) toks[toks.length - 1] += ' —'; else if (w !== '—') toks.push(w); }); let inA = false;
  const all = toks.map((r, i) => { if (r.startsWith('{') || r.startsWith('«{')) inA = true; const accent = inA; if (r.includes('}')) inA = false; return { text: r.replace(/[{}]/g, ''), t: v.t + i * (v.d - .45) / toks.length, accent }; });
  const chunks = []; let cur = []; all.forEach((w, i) => { cur.push(w); if (/[.?!…]$/.test(w.text) || cur.length >= 4 || i === all.length - 1) { chunks.push(cur); cur = []; } });
  chunks.forEach((c, i) => CAPS.push({ who: v.who, vo: v.id, a: c[0].t - .05, b: i < chunks.length - 1 ? chunks[i + 1][0].t - .06 : v.t + v.d + .2, words: c })); }
for (let i = 0; i < CAPS.length - 1; i++) CAPS[i].b = Math.min(CAPS[i].b, CAPS[i + 1].a - .02);
export const CUES = []; // звук соберём после «ок» на кадры (ids проверить через tools/sfx-find.py)
