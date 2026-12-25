// «Блэкаут» · филлер «Одна галочка» v8: 50 планов ≤ 3,5 с, реплики перетекают через склейки. [план, длина, реплики [id, сдвиг], звуки [сдвиг, имя, громкость, {dur}]]
import { VO_DUR } from './vo-dur.mjs';
export const CAP = {
  n1: ['nar', 'Эту записку он носит {семь лет}.'], a0: ['aruK', 'Он почти {решил}.'], n0: ['nar', 'Смеялся весь класс. {Кроме неё.}'], n2: ['nar', 'Она первая сказала ему {спасибо}.'],
  t1: ['teach', 'Это Нурсултан. Приехал {из Узбекистана}.'], n3: ['nar', 'Так у Диаса появился {друг}.'], s1: ['nar', 'Самса пополам. Стенгазета. {Её рюкзак — до дома.}'], n4: ['nar', 'В феврале он решился {ответить}.'],
  m2: ['timur', '«Ты лучше всех»! {Кто этот лох, а?!}'], d1: ['diasK', 'Не моё.'], u1: ['nurK', 'Моё.'], u3: ['nurK', 'Забей. {Мне не привыкать.}'], n5: ['nar', 'С тех пор в нём жил один вопрос: {а если и она засмеётся?}'],
  u2: ['nurP', 'Иди, {тормоз!}'], n6: ['nar', 'Ради неё он поменял вуз. {А сказать три слова не может.}'], a1: ['aru', 'Диас?! {Ты тоже здесь?!}'], n7: ['nar', 'Для всех — уверенный. {Кроме неё.}'], n9: ['nar', 'Они виделись почти каждый день. {Как друзья.}'],
  n10: ['nar', 'Смену он взял, чтобы платить за учёбу. {Сказать ей — постеснялся.}'], n8: ['nar', 'Сегодня она ждёт его {в том же кафе}.'], d2: ['dias', 'В этот раз — {дойду}.'],
};
export const SPEC = [
  ['h1', 1.9, [], [[0, 'room', .3, { dur: 5 }], [.9, 'heartbeat', .3, { dur: 3 }]]],
  ['h2', 2.9, [['n1', .75]], [[.45, 'foley-fabric-slide', .4], [.75, 'foley-paper', .55]]],
  ['b1', 2.4, [], [[0, 'classroom', .3, { dur: 9 }], [.1, 'writing-chalk-write', .6], [1.5, 'crowdLaugh', .5, { dur: 4.2 }]]],
  ['b2', 1.5, [], [[0, 'writing-chalk-draw', .6], [.75, 'writing-chalk-tick', 1]]],
  ['b3', 1.9, [], []],
  ['b4', 3.1, [['a0', 1.8]], [[.4, 'writing-chalk-write', .7], [1.35, 'writing-chalk-tick', .6]]],
  ['b5', 2.6, [['n0', .2]], []],
  ['y1', 2.2, [], [[0, 'rain', .6, { dur: 6.6 }], [.1, 'thunder', .3], [.8, 'steps', .3, { dur: 1.2 }]]],
  ['y2', 2.2, [], [[.7, 'umbrella', .5]]],
  ['y3', 2.2, [], [[.1, 'run', .5, { dur: 2 }], [.4, 'props-splash', .4]]],
  ['n1', 2.0, [['n2', 1.2]], [[0, 'classroom', .25, { dur: 4.4 }], [1.1, 'foley-paper', .6]]],
  ['n2', 2.3, [], [[.3, 'foley-paper', .3]]],
  ['w1', 3.3, [['t1', .1]], [[0, 'bell', .35], [1.9, 'crowdLaugh', .2, { dur: 1.2 }]]],
  ['w2', 2.4, [['n3', .5]], [[.3, 'foley-fabric-slide', .5], [1.3, 'foley-wood-scrape', .5]]],
  ['s1', 1.7, [['s1', .3]], [[0, 'classroom', .22, { dur: 3.2 }], [.35, 'foley-paper', .4]]],
  ['s2', 1.7, [], [[.1, 'foley-pen', .4]]],
  ['s3', 2.2, [], [[0, 'birds', .35, { dur: 2.2 }], [0, 'steps', .35, { dur: 2.2 }]]],
  ['c1', 2.4, [['n4', .3]], [[.2, 'foley-scissors', .6], [.9, 'foley-scissors', .5], [1.6, 'foley-scissors', .5]]],
  ['c2', 2.5, [], [[.1, 'foley-pen', .5], [1.3, 'erase', .7]]],
  ['r1', 2.9, [['m2', .1]], [[0, 'classroom', .3, { dur: 4 }], [1.8, 'crowdLaugh', .6, { dur: 3.4 }]]],
  ['r2', 1.6, [], [[.3, 'whistle', .35]]],
  ['r3', 2.4, [['d1', 1.1]], [[0, 'heartbeat', .4, { dur: 2.3 }]]],
  ['m1', 2.1, [['u1', .75]], [[.1, 'foley-wood-scrape', .6], [1.3, 'crowdLaugh', .45, { dur: 2.2 }]]],
  ['m2', 1.7, [], []],
  ['t1', 2.0, [], [[0, 'wind', .3, { dur: 5 }], [.4, 'splash', .8], [.7, 'crowdLaugh', .3, { dur: 1.6 }]]],
  ['t2', 3.0, [['u3', .9]], [[.5, 'foley-fabric-slide', .4], [.2, 'props-splash', .25]]],
  ['e1', 2.9, [['n5', .2]], [[0, 'heartbeat', .4, { dur: 5 }], [0, 'crowdLaugh', .16, { dur: 5 }]]],
  ['e2', 2.2, [], [[.5, 'crowdLaugh', .3, { dur: 1.6 }]]],
  ['p1', 1.5, [], [[.2, 'typing', .4, { dur: 1.2 }]]],
  ['p2', 3.7, [], [[.25, 'typing', .45, { dur: 1.4 }], [2.1, 'typing', .4, { dur: .5 }], [3.1, 'send', .5]]],
  ['g1', 2.6, [], [[0, 'crowdMurmur', .35, { dur: 5.2 }]]],
  ['g2', 2.7, [['u2', .5]], [[.1, 'cups', .3, { dur: .7 }]]],
  ['g3', 2.0, [], [[0, 'birdsDawn', .4, { dur: 2 }], [0, 'steps', .3, { dur: 2 }]]],
  ['l1', 1.8, [['n6', .1]], [[0, 'room', .25, { dur: 4.6 }], [.6, 'click-clip-medium', .5]]],
  ['l2', 3.0, [], [[.9, 'click-clip-medium', .5], [2.1, 'click-clip-medium', .6]]],
  ['a1', 1.9, [], [[0, 'traffic', .3, { dur: 1.9 }], [0, 'steps', .3, { dur: 1.9 }]]],
  ['a2', 2.4, [['a1', .3]], [[0, 'crowdMurmur', .3, { dur: 5 }]]],
  ['a3', 2.8, [['n7', .2]], [[0, 'crowdLaugh', .3, { dur: 1.5 }]]],
  ['f1', 2.2, [['n9', .3]], [[0, 'room', .3, { dur: 2.2 }], [.5, 'foley-paper', .35]]],
  ['f2', 2.2, [], [[0, 'traffic', .25, { dur: 2.2 }]]],
  ['i1', 1.5, [], [[.1, 'send', .4], [.7, 'notif', .4]]],
  ['i2', 3.0, [['n10', .2]], [[0, 'cups', .35, { dur: 3 }], [1.2, 'writing-chalk-tick', .25]]],
  ['i3', 2.4, [], [[.2, 'send', .45], [1.3, 'send', .4], [1.75, 'notif', .35]]],
  ['k1', 2.1, [], [[0, 'rain', .5, { dur: 7 }], [0, 'steps', .35, { dur: 2 }]]],
  ['k2', 2.4, [], [[1.0, 'crowdLaugh', .32, { dur: 1.4 }]]],
  ['k3', 1.9, [], [[0, 'steps', .4, { dur: 1.9 }]]],
  ['k4', 2.5, [], [[0, 'cups', .25, { dur: 2.5 }], [.4, 'notif', .6]]],
  ['z1', 1.8, [['n8', .2]], [[0, 'room', .3, { dur: 6 }], [.1, 'foley-paper', .4]]],
  ['z2', 3.0, [['d2', 1.35]], []],
  ['z3', 4.6, [], [[.15, 'zipper', .7], [1.0, 'foley-fabric-slide', .4], [1.5, 'click-toggle-soft', 1]]],
];
// переходы: x — наплыв прошлого плана, w — тёплая вспышка, b — через затемнение
export const TRANS = [['b1', 'w', .5], ['y1', 'x', .4], ['n1', 'w', .4], ['s1', 'x', .4], ['s2', 'x', .3], ['s3', 'x', .35], ['c1', 'b', .5], ['e1', 'x', .5], ['p1', 'b', .5], ['g1', 'x', .5], ['g3', 'x', .4], ['l1', 'b', .4], ['a1', 'w', .4], ['f1', 'x', .4], ['f2', 'x', .4], ['k1', 'b', .5], ['z1', 'b', .5]];
/** эхо смеха: [план, сдвиг, длина] */
export const ECHO = [['r3', .1, 1.2], ['k2', .95, 1.35]];
const r30 = q => Math.round(q * 30) / 30;
export const D = Object.fromEntries(Object.keys(CAP).map(id => [id, VO_DUR[id] || +(.5 + .3 * CAP[id][1].split(/\s+/).filter(w => w !== '—').length).toFixed(2)]));
export const SHOTS = [], VO = []; let at = 0;
for (const [id, d, vo, cues] of SPEC) { const a = r30(at), b = r30(at + d); SHOTS.push({ id, a, b, cues }); vo.forEach(([v, o]) => VO.push({ id: v, t: +(a + o).toFixed(3), d: D[v], who: CAP[v][0] })); at = b; }
export const DUR = at; export const SHOT = Object.fromEntries(SHOTS.map(s => [s.id, s]));
export const talking = (who, T) => VO.some(v => v.who === who && T >= v.t + .04 && T < v.t + v.d - .08);
export const CAPS = [];
for (const v of VO) { const toks = []; CAP[v.id][1].split(/\s+/).forEach(w => { if (w === '—' && toks.length) toks[toks.length - 1] += ' —'; else toks.push(w); }); let inA = false;
  const all = toks.map((r, i) => { if (r.includes('{')) inA = true; const accent = inA; if (r.includes('}')) inA = false; return { text: r.replace(/[{}]/g, ''), t: v.t + i * (v.d - .2) / toks.length, accent }; });
  const ch = []; let cur = []; all.forEach((w, i) => { cur.push(w); if (/[.?!…:]$/.test(w.text) && cur.length > 1 || cur.length >= 4 || i === all.length - 1) { ch.push(cur); cur = []; } });
  ch.forEach((c, i) => CAPS.push({ who: v.who, vo: v.id, a: c[0].t - .05, b: i < ch.length - 1 ? ch[i + 1][0].t - .06 : v.t + v.d + .25, words: c })); }
for (let i = 0; i < CAPS.length - 1; i++) CAPS[i].b = Math.min(CAPS[i].b, CAPS[i + 1].a - .02);
// звук: свои записи (assets/sfx/fd, CREDITS.md) + библиотека; музыка — тихое фортепиано, CC BY 3.0 (../music-credits-fd.md)
const FD = 'projects/blackout/assets/sfx/fd/', M = 'projects/blackout/assets/music/';
const FILES = { wind: ['rain-heavy-close-to-window-to-05-3f1ee1.mp3', 20, 4, .3], traffic: ['people-talking-at-cafe-ambience-477037.mp3', 90, 2, .8], run: ['writing-on-paper-011678.mp3', 0, .1, 0], bell: ['school-bell-c4fd63.mp3', .3, 2.0, .5], crowdLaugh: ['r08-33-pre-teens-talking-and-laughing-101c58.mp3', 3, 3, 1.4], classroom: ['school-classroom-ambience-d12163.mp3', 10, 4, 1.0],
  cups: ['people-talking-at-cafe-ambience-477037.mp3', 30, 5, .9], crowdMurmur: ['people-talking-at-cafe-ambience-477037.mp3', 60, 4, 1.2], rain: ['rain-heavy-close-to-window-to-05-3f1ee1.mp3', 4, 5, .9],
  zipper: ['zipper-13df73.mp3', .2, 1.2, 1.2], 'foley-pen': ['writing-on-paper-011678.mp3', 2, 1.6, 1.4] };
const LIB = { room: 'oc-AMBHome_RoomTone_LOOP_01', 'foley-paper': 'writing-scribble', erase: 'writing-eraser', typing: 'keyboard-letter-soft', send: 'swipe-fast-soft', splash: 'props-splash', birdsDawn: 'oc-AMBForst_ForestBirds_OS_02', umbrella: 'foley-fabric-slide', thunder: 'cinematic-thunder-big', 'foley-paper-slide': 'writing-chalk-write', 'foley-scissors': 'props-scissors', 'foley-wood-scrape': 'foley-wood-slide', heartbeat: 'bsb-heartbeat-slow', whistle: 'swish-medium',
  notif: 'phone-vibrate-table', kettle: 'bsb-kettle-electric', birds: 'oc-AMBForst_ForestBirds_OS_01', steps: 'oc-FEETHmn_ShoeConcreteWalk_OS_01', 'oc-AMBRoom_RoomToneQuiet_OS_01': 'oc-AMBHome_RoomTone_LOOP_01' };
export const CUES = []; const S = id => SHOT[id].a;
const music = (file, t0, t1, gain, from = 0, fout = .8, fin = .4) => CUES.push({ t: +t0.toFixed(2), type: 'file', path: M + file, gain, from, dur: +(t1 - t0).toFixed(2), fin, fout, voice: false });
// фортепиано входит с запиской; на смехе класса обрывается — тишина держит «Не моё»; в годах и КБТУ нарастает; в темноте — надежда
music('m-fd-piano.mp3', S('h2') + .5, S('r1') + 1.7, .5, 0, .3, 1.0);
music('m-fd-piano.mp3', S('t2') + .2, S('e1') + .4, .34, 60, .8, .6);
music('m-fd-rise.mp3', S('p1'), S('k2') + .9, .45, 0, .6, 1.2);
music('m-fd-piano.mp3', S('k3'), S('z1') + .4, .4, 96, 1.2, .5);
music('m-fd-hope.mp3', S('z1') + .3, S('z3') + 1.5, .5, 150, .12, 1.0); // щелчок света обрывает музыку
music('m-fd-hope.mp3', S('z3') + 2.2, DUR, .4, 158, 1.4, .9);
VO.forEach(v => VO_DUR[v.id] && CUES.push({ t: v.t, type: 'file', path: 'projects/blackout/assets/vo/fd8/' + v.id + '.wav', gain: 1.0, from: 0, dur: VO_DUR[v.id], fin: .01, fout: .05, voice: true }));
ECHO.forEach(([id, o, d]) => CUES.push({ t: +(S(id) + o).toFixed(2), type: 'file', path: FD + 'r08-33-pre-teens-talking-and-laughing-101c58.mp3', gain: .7, from: 5, dur: d, fin: .3, fout: .4, voice: false }));
SHOTS.forEach(s => s.cues.forEach(([o, snd, gain, ex]) => { const t = +(s.a + o).toFixed(3), d = ex?.dur; if (snd === 'run') { [0, .32, .64, .96, 1.28, 1.6].forEach(q => CUES.push({ t: +(t + q).toFixed(3), type: 'lib', id: 'props-splash', gain: gain * .5 })); return; }
  if (FILES[snd]) { const [f, from, len, k] = FILES[snd]; CUES.push({ t, type: 'file', path: FD + f, gain: +(gain * k).toFixed(3), from, dur: d || len, fin: .05, fout: .3, voice: false }); return; }
  CUES.push({ t, type: 'lib', id: LIB[snd] || snd, gain, ...(d ? { dur: d } : {}) }); }));
