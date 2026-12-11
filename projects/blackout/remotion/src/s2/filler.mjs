// «Блэкаут» с.2 — ФИЛЛЕР (сценарий пользователя ep2-scenario-v7.md, раздел «ФИЛЛЕР»): откуда бежал Нурсултан.
// Отдельный ролик. Машинерия — как в timeline.mjs (SPEC → SHOTS, VO, CAPS, CUES), голоса пока нет — длительность реплик по словам.
import { REAL, S2 } from './timeline.mjs';
export const CAP = {
  f1: ['dad', 'Стой, сукин сын! Куда бежишь?! {Убью тебя!}'],
  f2: ['nar', 'Семья кандасов, переехавших из Узбекистана. Скандалы и жестокость дома — {не новость}.'],
  f3: ['nar', 'Но на этот раз всё зашло {слишком далеко}.'],
  f4: ['nar', 'Он схватил это в пылу ссоры. Если вернётся — {отец его не пощадит}.'],
  f5: ['nar', 'Не домой, на запад. В центр, к «Байконуру» — {затеряться у друзей}.'],
  f6: ['nar', 'Блэкаут будто заметал следы. Но в тёмном тоннеле {страх только рос}.'],
  f7: ['nar', 'Маска: «просто вышел {из метро}».'],
};
const nw = id => CAP[id][1].split(/\s+/).filter(w => w && w !== '—').length;
export const D = Object.fromEntries(Object.keys(CAP).map(id => [id, +(0.55 + 0.3 * nw(id)).toFixed(2)]));
const AF = (id, gap = .2) => ['after', id, gap];
export const SPEC = [
  ['fhouse', 3.4, [], [[0, 'wind', .25, { dur: 3.6 }], [.2, 'oc-ANMLDog_DogBark_OS_02', .25], [.6, 'dish', .7], [1.3, 'crowdScream', .25, { dur: .9 }], [1.9, 'dish', .8], [2.3, 'oc-GLASBrk_GlassBottleBreak_OS_01', .5]], { clock: '19:41', net: 3 }],
  ['fout', 2.4, [], [[0, 'oc-DOORMetl_HatchOpen_OS_01', .6], [.1, 'impact-heavy-hard', .4], [.3, 'run', .7, { dur: 2.1 }], [.4, 'breath', .6, { dur: 2 }]], { clock: '19:41', net: 3 }],
  ['fdad', 2.4, [['f1', .3]], [[0, 'steps', .5, { dur: 1.5 }], [.2, 'impact-deep-firm', .4]], { clock: '19:41', net: 3 }],
  ['falley', 2.6, [['f2', .2], ['f3', AF('f2', .25)]], [[0, 'run', .6, { dur: 7 }], [0, 'breath', .7, { dur: 7 }], [.4, 'oc-ANMLDog_DogBark_OS_01', .2]], { clock: '19:44', net: 3 }],
  ['fcheck', 2.6, [['f4', .5]], [[.2, 'foley-fabric-slide', .6], [.6, 'foley-paper-touch', .5], [.9, 'shimmer-long-soft', .2], [.5, 'bsb-heartbeat-fast', .4, { dur: 3.5 }]], { clock: '19:46', net: 3 }],
  ['fsign', 2.8, [['f5', .3]], [[0, 'oc-FEETHmn_ShoeConcreteWalk_OS_01', .5, { dur: 1.2 }], [.3, 'train', .3, { dur: 3 }]], { clock: '19:52', net: 3 }],
  ['ftrain', 2.8, [], [[0, 'train', .55, { dur: 3 }], [.7, 'oc-TRNDoor_TrainDoorsClose_OS_01', .5], [1.8, 'impact-light-firm', .5], [.2, 'bsb-heartbeat-fast', .35, { dur: 2.6 }]], { clock: '20:01', net: 3 }],
  ['fbrake', 2.4, [], [[0, 'train', .6, { dur: 2.4 }], [.1, 'brake', .8], [.8, 'impact-heavy-hard', .4], [1.3, 'powerdown', .6], [1.5, 'crowdScream', .45, { dur: 1.2 }]], { clock: '20:03', net: 0 }],
  ['fpocket', 2.6, [['f6', .2]], [[0, 'crowdScream', .2, { dur: 3 }], [.4, 'foley-fabric-touch', .6], [.5, 'bsb-heartbeat-fast', .45, { dur: 3 }]], { clock: '20:03', net: 0 }],
  ['frun', 2.6, [], [[0, 'run', .7, { dur: 2.6 }], [0, 'breath', .6, { dur: 2.6 }], [.2, 'wind', .25, { dur: 2.4 }]], { clock: '20:04', net: 0 }],
  ['fdoor', 3.6, [['f7', 1.0]], [[.3, 'foley-fabric-slide', .5], [.8, 'breath', .5, { dur: 1.6 }], [2.7, 'knock', .8], [2.9, 'knock', .8], [3.1, 'knock', .8]], { clock: '20:05', net: 0 }],
  ['fend', 2.6, [], [[0, 'impact-deep-hard', .5], [.1, 'bass-808-long', .3]], { clock: null }],
];
export const SHOTS = []; export const VO = []; let at = 0;
for (const [id, min, vo, cues, info] of SPEC) {
  const off = {}; vo.forEach(([v, o]) => { off[v] = Array.isArray(o) ? off[o[1]] + D[o[1]] + o[2] : o; });
  const end = Math.max(min, ...vo.map(([v]) => off[v] + D[v] + .3));
  const a = Math.round(at * 30) / 30, b = Math.round((at + end) * 30) / 30;
  SHOTS.push({ id, a, b, cues, info }); vo.forEach(([v]) => VO.push({ id: v, t: +(a + off[v]).toFixed(3), d: D[v], who: CAP[v][0] })); at = b; }
export const DUR = at;
export const SHOT = Object.fromEntries(SHOTS.map(s => [s.id, s]));
export const clockAt = T => { const s = SHOTS.find(q => T >= q.a && T < q.b) || SHOTS[SHOTS.length - 1]; const i = s.info || {}; return { clock: i.clock, net: i.net ?? 0, flash: false }; };
export const CAPS = [];
for (const v of VO) {
  const toks = []; CAP[v.id][1].split(/\s+/).forEach(w => { if (w === '—' && toks.length) toks[toks.length - 1] += ' —'; else if (w !== '—') toks.push(w); }); let inA = false;
  const all = toks.map((r, i) => { if (r.startsWith('{') || r.startsWith('«{')) inA = true; const accent = inA; if (r.includes('}')) inA = false; return { text: r.replace(/[{}]/g, ''), t: v.t + i * (v.d - .45) / toks.length, accent }; });
  const chunks = []; let cur = []; all.forEach((w, i) => { cur.push(w); if (/[.?!…]$/.test(w.text) || cur.length >= 4 || i === all.length - 1) { chunks.push(cur); cur = []; } });
  chunks.forEach((c, i) => CAPS.push({ who: v.who, vo: v.id, a: c[0].t - .05, b: i < chunks.length - 1 ? chunks[i + 1][0].t - .06 : v.t + v.d + .2, words: c })); }
for (let i = 0; i < CAPS.length - 1; i++) CAPS[i].b = Math.min(CAPS[i].b, CAPS[i + 1].a - .02);
export const CUES = []; const S = id => SHOT[id].a;
const M = 'projects/blackout/assets/music/';
const music = (file, t0, t1, gain, from = 0, fade = .6, fin = .3) => CUES.push({ t: +t0.toFixed(2), type: 'file', path: M + file, gain: +(gain * .5).toFixed(3), from, dur: +(t1 - t0).toFixed(2), fin, fout: fade, voice: false });
music('u-sonogram.mp3', S('fout'), S('fbrake'), .3, 118, .4, .2);
music('m-horror01.wav', S('fbrake'), S('fend'), .35, 0, .3);
music('u-wasteland.mp3', S('fend'), DUR, .3, 46.6, 1.2, .3);
SHOTS.forEach(s => s.cues.forEach(([o, snd, gain, ex]) => { const t = +(s.a + o).toFixed(3);
  if (!(snd in S2) && (snd.includes('-') || snd.startsWith('oc') || snd.startsWith('bsb'))) return CUES.push({ t, type: 'lib', id: snd, gain, ...(ex || {}) });
  const r = REAL(s.id, snd, gain, ex || {}); if (r) CUES.push({ t, ...r }); }));
CUES.push({ t: +(S('frun')).toFixed(2), type: 'file', path: 'projects/blackout/assets/sfx/real/180521-police-siren-distant-good-reflections-roof-fireworks--bcab33.mp3', gain: .5, from: 4, dur: +(S('fend') - S('frun')).toFixed(2), fin: 1, fout: 1, voice: false });
