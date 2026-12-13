// «Блэкаут» · филлер «Одна галочка» (Диас и Аружан, 7 «Б» → КБТУ → 20:03). Сценарий — projects/blackout/f-dias.md.
// Машинерия как в s2/filler.mjs: SPEC → SHOTS, VO, CAPS, CUES. v7: голос ElevenLabs, длительность реплик — по файлам озвучки.
import { REAL, S2 } from '../s2/timeline.mjs';
import { VO_DUR } from './vo-dur.mjs'; // v7: озвучка ElevenLabs (scripts/vo-fd.py)
export const CAP = { // v2 (2026-12-12): эхо смеха, записка «Спасибо, Диас», Нурсултан берёт позор
  n1: ['nar', 'Эту записку он носит {семь лет}.'],
  a0: ['aruK', 'Он почти {решил}.'],
  n0: ['nar', 'Смеялся весь класс. {Кроме неё.}'],
  n2: ['nar', 'Она первая сказала ему {спасибо}.'],
  t1: ['teach', 'Это Нурсултан. Приехал {из Узбекистана}.'],
  n3: ['nar', 'Так у Диаса появился {друг}.'],
  s1: ['nar', 'Самса пополам. Стенгазета. {Её рюкзак — до дома.}'],
  n4: ['nar', 'В феврале он решился {ответить}.'],
  m2: ['timur', '«Ты лучше всех»! {Кто этот лох, а?!}'],
  d1: ['diasK', 'Не моё.'],
  u1: ['nurK', 'Моё.'],
  u3: ['nurK', 'Забей. {Мне не привыкать.}'],
  n5: ['nar', 'С тех пор в нём жил один вопрос: {а если и она засмеётся?}'],
  u2: ['nurP', 'Иди, {тормоз!}'],
  n6: ['nar', 'Ради неё он поменял вуз. {А сказать три слова не может.}'],
  a1: ['aru', 'Диас?! {Ты тоже здесь?!}'],
  n7: ['nar', 'Для всех — уверенный. {Кроме неё.}'],
  n9: ['nar', 'Они виделись почти каждый день. {Как друзья.}'],
  n10: ['nar', 'Смену он взял, чтобы платить за учёбу. {Сказать ей — постеснялся.}'],
  n8: ['nar', 'Сегодня она ждёт его {в том же кафе}.'],
  d2: ['dias', 'В этот раз — {дойду}.'],
};
const nw = id => CAP[id][1].split(/\s+/).filter(w => w && w !== '—').length;
export const D = Object.fromEntries(Object.keys(CAP).map(id => [id, VO_DUR[id] || +(0.55 + 0.3 * nw(id)).toFixed(2)]));
const AF = (id, gap = .2) => ['after', id, gap];
// эхо смеха (фишка): [план, сдвиг, длина] — смех класса + серый кадр с лицами смеющихся
export const ECHO = [['dnotme', .2, 2.4], ['decho', .3, 2.6], ['dchat', 2.6, 1.3], ['dprom', 1.4, 1.2], ['darbat', 1.6, 1.4]];
// [план, мин. длительность, реплики, звуки, инфо]
export const SPEC = [
  ['dhook', 3.8, [['n1', 1.6]], [[0, 'room', .3, { dur: 3.8 }], [1.7, 'foley-paper', .5]], {}],
  ['dboard', 6.0, [['a0', 2.7], ['n0', AF('a0', .3)]], [[0, 'classroom', .3, { dur: 6 }], [.4, 'writing-chalk-write', .5], [1.1, 'writing-chalk-tick', .7], [1.3, 'crowdLaugh', .45, { dur: 1.5 }], [2.6, 'writing-chalk-write', .5], [3.4, 'writing-chalk-draw', .5]], {}],
  ['dyard', 6.0, [], [[0, 'rain', .6, { dur: 6 }], [0, 'thunder', .3], [2.2, 'umbrella', .6], [3.0, 'run', .5, { dur: 2.4 }]], {}],
  ['dnote', 4.2, [['n2', 1.6]], [[0, 'classroom', .3, { dur: 4.2 }], [.6, 'foley-paper', .6], [2.0, 'foley-paper', .4]], {}],
  ['dnew', 5.6, [['t1', .3], ['n3', AF('t1', .4)]], [[0, 'bell', .4], [.8, 'crowdLaugh', .25, { dur: 1.4 }], [3.6, 'foley-wood-scrape', .5]], {}],
  ['dschool', 4.2, [['s1', .3]], [[0, 'classroom', .3, { dur: 2.8 }], [.3, 'foley-paper', .4], [2.8, 'birds', .3, { dur: 1.4 }], [2.8, 'steps', .3, { dur: 1.4 }]], {}],
  ['dcard', 4.4, [['n4', .4]], [[.3, 'foley-scissors', .6], [.7, 'foley-scissors', .5], [1.9, 'foley-pen', .5], [3.2, 'erase', .6]], {}],
  ['dread', 5.0, [['m2', .3]], [[0, 'crowdLaugh', .5, { dur: 4.6 }], [1.8, 'whistle', .4]], {}],
  ['dnotme', 3.2, [['d1', 1.4]], [[0, 'heartbeat', .35, { dur: 3 }]], {}],
  ['dmine', 4.2, [['u1', .4]], [[.2, 'foley-wood-scrape', .4], [1.0, 'crowdLaugh', .5, { dur: 3 }]], {}],
  ['dtease', 4.8, [['u3', 2.6]], [[0, 'wind', .3, { dur: 4.8 }], [.25, 'foley-fabric-slide', .6], [.3, 'crowdLaugh', .35, { dur: 1.8 }], [1.4, 'whoosh-fast-soft', .5], [1.95, 'splash', .7], [2.7, 'props-splash', .3]], {}],
  ['decho', 5.6, [['n5', .3]], [[0, 'heartbeat', .45, { dur: 5.4 }], [0, 'bass-rumble-long', .5], [3.2, 'bass-rumble-medium', .4], [0, 'room', .35, { dur: 5.6 }]], {}], // v3 (разбор №12): гул и сердце под тишиной
  ['dchat', 6.2, [], [[.3, 'typing', .4, { dur: 2.1 }], [4.0, 'typing', .3, { dur: .4 }], [4.7, 'send', .5]], {}],
  ['dprom', 6.6, [['u2', 3.2]], [[0, 'crowdMurmur', .3, { dur: 6.6 }], [4.6, 'birdsDawn', .3, { dur: 2 }]], {}],
  ['dlist', 4.6, [['n6', .4]], [[.5, 'click-clip-medium', .5], [2.4, 'click-clip-medium', .5], [3.8, 'click-clip-medium', .5], [0, 'kettle', .25, { dur: 4 }]], {}],
  ['datrium', 6.6, [['a1', 3.0], ['n7', AF('a1', .4)]], [[0, 'traffic', .3, { dur: 1.5 }], [1.5, 'crowdMurmur', .3, { dur: 5 }], [1.55, 'crowdLaugh', .45, { dur: 1.3 }], [2.9, 'steps', .3, { dur: 2 }]], {}], // v3: круг смеётся → Аружан
  ['dfriends', 3.8, [['n9', .3]], [[0, 'crowdMurmur', .25, { dur: 1.9 }], [1.9, 'traffic', .3, { dur: 1.9 }], [.5, 'crowdLaugh', .2, { dur: .8 }]], {}],
  ['dinvite', 6.0, [['n10', 1.6]], [[.1, 'send', .4], [.7, 'notif', .4], [1.5, 'cups', .35, { dur: 2 }], [3.7, 'send', .4], [4.7, 'send', .4], [5.3, 'notif', .4]], {}],
  ['darbat', 6.6, [], [[0, 'rain', .5, { dur: 6.6 }], [.4, 'steps', .3, { dur: 1 }], [3.4, 'steps', .4, { dur: 1.6 }], [5.4, 'notif', .6]], {}],
  ['dnow', 8.4, [['n8', 1.0], ['d2', AF('n8', .5)]], [[0, 'room', .3, { dur: 7.3 }], [.6, 'foley-paper', .5], [3.6, 'foley-fabric-slide', .6], [3.9, 'zipper', .7], [6.1, 'foley-wood-scrape', .5], [7.2, 'click-toggle-soft', .9]], { clock: '20:04', net: 0 }],
];
// v7 («монтаж примитивный»): переходы на стыках эпох. w — вспышка в воспоминание, x — наплыв, b — через затемнение. [план, вид, длина]
export const TRANS = [['dboard', 'w', .5], ['dyard', 'x', .5], ['dschool', 'x', .6], ['dcard', 'b', .5], ['dchat', 'b', .6], ['dprom', 'x', .5], ['dlist', 'x', .5], ['datrium', 'x', .6], ['dfriends', 'x', .5], ['darbat', 'b', .5], ['dnow', 'w', .5]];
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
// звук: свои записи (assets/sfx/fd, CC0, CREDITS.md) + библиотека (lib). Музыка: тёплая lofi под флешбек, тема мира (blackout) — в настоящем.
const FD = 'projects/blackout/assets/sfx/fd/', M = 'projects/blackout/assets/music/';
const FILES = { wind: ['rain-heavy-close-to-window-to-05-3f1ee1.mp3', 20, 4, .3], traffic: ['people-talking-at-cafe-ambience-477037.mp3', 90, 2, .8], run: ['writing-on-paper-011678.mp3', 0, .1, 0], bell: ['school-bell-c4fd63.mp3', .3, 2.0, .5], crowdLaugh: ['r08-33-pre-teens-talking-and-laughing-101c58.mp3', 3, 3, 1.4], classroom: ['school-classroom-ambience-d12163.mp3', 10, 4, 1.0],
  cups: ['people-talking-at-cafe-ambience-477037.mp3', 30, 5, .9], crowdMurmur: ['people-talking-at-cafe-ambience-477037.mp3', 60, 4, 1.2], rain: ['rain-heavy-close-to-window-to-05-3f1ee1.mp3', 4, 5, .9],
  zipper: ['zipper-13df73.mp3', .2, 1.2, 1.2], 'foley-pen': ['writing-on-paper-011678.mp3', 2, 1.6, 1.4] };
const LIB = { room: 'oc-AMBHome_RoomTone_LOOP_01', 'foley-paper': 'writing-scribble', erase: 'writing-eraser', typing: 'keyboard-letter-soft', send: 'swipe-fast-soft', splash: 'props-splash', birdsDawn: 'oc-AMBForst_ForestBirds_OS_02', umbrella: 'foley-fabric-slide', thunder: 'cinematic-thunder-big', 'foley-paper-slide': 'writing-chalk-write', 'foley-scissors': 'props-scissors', 'foley-wood-scrape': 'foley-wood-slide', heartbeat: 'bsb-heartbeat-slow', whistle: 'swish-medium',
  notif: 'phone-vibrate-table', kettle: 'bsb-kettle-electric', birds: 'oc-AMBForst_ForestBirds_OS_01', steps: 'oc-FEETHmn_ShoeConcreteWalk_OS_01', 'oc-AMBRoom_RoomToneQuiet_OS_01': 'oc-AMBHome_RoomTone_LOOP_01' };
export const CUES = []; const S = id => SHOT[id].a;
const music = (file, t0, t1, gain, from = 0, fout = .8, fin = .4) => CUES.push({ t: +t0.toFixed(2), type: 'file', path: M + file, gain, from, dur: +(t1 - t0).toFixed(2), fin, fout, voice: false });
// v6 (2026-12-13, «музыка уебищная… под жанр каждый раз»): своя музыка под жанр — тихое фортепиано (ностальгическая драма), CC BY, см. ../music-credits-fd.md.
// хук — тишина комнаты; фортепиано входит, когда он достаёт записку; на насмешке класса обрывается (тишина + смех);
// годы и КБТУ — нарастающая тема; Арбат — уходит под дождь; «сейчас» — тёплая надежда.
music('m-fd-piano.mp3', 1.9, S('dread') + .3, .5, 0, .35, 1.2);
music('m-fd-rise.mp3', S('dchat'), S('darbat') + 2.0, .45, 0, 2.5, 1.5);
music('m-fd-hope.mp3', S('dnow') + .4, DUR, .5, 150, 1.2, 1.5);
// голос: реплики поверх всего (voice: true — под ним приглушается фон)
VO.forEach(v => VO_DUR[v.id] && CUES.push({ t: +v.t.toFixed(3), type: 'file', path: 'projects/blackout/assets/vo/fd/' + v.id + '.wav', gain: 1.0, from: 0, dur: VO_DUR[v.id], fin: .01, fout: .05, voice: true }));
// эхо смеха — тот же смех класса, громче и «в голове» (без фона)
ECHO.forEach(([id, o, d]) => CUES.push({ t: +(S(id) + o).toFixed(2), type: 'file', path: FD + 'r08-33-pre-teens-talking-and-laughing-101c58.mp3', gain: .9, from: 5, dur: d, fin: .3, fout: .4, voice: false }));
SHOTS.forEach(s => s.cues.forEach(([o, snd, gain, ex]) => { const t = +(s.a + o).toFixed(3); const d = ex?.dur;
  if (FILES[snd]) { const [f, from, len, k] = FILES[snd]; return CUES.push({ t, type: 'file', path: FD + f, gain: +(gain * k).toFixed(3), from, dur: d || len, fin: .05, fout: .3, voice: false }); }
  if (snd === 'run') return;
  CUES.push({ t, type: 'lib', id: LIB[snd] || snd, gain, ...(d ? { dur: d } : {}) }); }));
// школьный фон под всеми планами в классе
CUES.push({ t: S('dnote'), type: 'file', path: FD + FILES.classroom[0], gain: .25, from: 10, dur: +(S('dcard') - S('dnote')).toFixed(2), fin: .3, fout: .3, voice: false });
CUES.push({ t: S('dread'), type: 'file', path: FD + FILES.classroom[0], gain: .2, from: 40, dur: +(S('dtease') - S('dread')).toFixed(2), fin: .3, fout: .5, voice: false });
