// Звук с.3: музыка, события из SPEC, голос. Словарь записей — из с.2 (S2/REAL), новое — assets/sfx/s3 (scripts/sfx-s3.py)
import { SHOTS, SHOT, VO, DUR } from './timeline.mjs'; import { VO_DUR } from './vo-dur.mjs'; import { S2, REAL } from '../s2/timeline.mjs';
const P = 'projects/blackout/assets/', S = id => SHOT[id].a, E = id => SHOT[id].b;
const F = (path, gain, from, dur, fin = .03, fout = .25) => ({ type: 'file', path, gain: +gain.toFixed(3), from, dur: +dur.toFixed(2), fin, fout, voice: false });
const L = (id, gain, ex = {}) => ({ type: 'lib', id, gain, ...ex });
let pn = 0, cn = 0;
const N3 = { // новые имена с.3
  jetFall: (g, x) => F(P + 'sfx/s3/jet-fall.wav', g, x.off || 0, x.dur, x.off ? .005 : .5, .03), explosion: (g, x) => F(P + 'sfx/s3/explosion.wav', g, x.off || 0, x.dur || 5, x.fin ?? .005, .4),
  fireFar: (g, x) => F(P + 'sfx/s3/fire-far.wav', g, 0, x.dur, .5, .5), canKick: g => F(P + 'sfx/s3/can-kick.wav', g, 0, 1.5, .005), punch: g => [F(P + 'sfx/s3/punch.wav', g, 0, .45, .002, .1), L('oc-FGHTImpt_PunchHarder_OS_0' + (1 + pn++ % 3), g * .8)],
  tick: (g, x) => L('time-clock', g, { dur: x.dur }), heart: (g, x) => L('bsb-heartbeat-slow', g, { dur: x.dur }), coins: g => [L('money-coins-pour', g), L('money-coin-spin', g * .4)], coinSoft: g => L(cn++ % 2 ? 'money-coin-spin' : 'money-coin-drop', g),
  glassBreak: g => REAL('', 'dish', g, {}), glassBits: g => L('foley-glass-slide', g), steps1: (g, x) => L('oc-FEETHmn_ShoeConcreteWalk_OS_01', g, { dur: x.dur }), drip: g => L('props-drip', g), chairRoll: g => L('oc-WOODFric_LargeWoodMetalDrag_OS_01', g, { dur: 1.2 }),
};
export const CUES = [];
const music = (file, t0, t1, gain, from = 0, fout = .6, fin = .3) => CUES.push({ t: +t0.toFixed(2), type: 'file', path: P + 'music/' + file, gain: +(gain * .5).toFixed(3), from, dur: +(t1 - t0).toFixed(2), fin, fout, voice: false });
music('m-km-Volatile_Reaction.wav', 0, S('tree') + .42, .42, 132, .04, .01);         // занос: доигрывает кульминацию с.2, обрыв в ударе
music('m-badthing.wav', S('title'), S('ground') + .5, 2.0);                          // заставка — как в с.1 и с.2
music('m-km-Gathering_Darkness.wav', S('chain'), S('whistle') + .2, .4, 10, .3, .5); // авария за аварией; к свисту — тишина
music('m-km-Lightless_Dawn.wav', S('fire') + .8, E('watch') - 1.6, .36, 5, 1.2, 1.0);// пожар; перед «почему они встали» музыка уходит
music('m-km-Hitman.wav', S('torun'), S('cafe') + .3, .32, 49, .5, .2);               // бег до Арбата
music('m-km-Echoes_of_Time_v2.wav', S('empty') + .2, S('pocket') + .3, .32, 10, 1.0, 1.0); // Арбат, девочка, уход Беки
music('m-km-Darkness_Speaks.wav', S('pocket'), S('fight') + .4, .4, 0, .1, .4);      // карман и переулок
music('m-km-Echoes_of_Time_v2.wav', S('truth') + .2, S('osk') + .5, .32, 70, 1.4, 1.0); // правда, расставание, город сверху
music('m-blackout.wav', S('cta') + .1, DUR, .3, 46.6, 1.2, 1.2);
const miss = new Set();
for (const s of SHOTS) for (const [o, snd, g, ex] of s.cues) { const t = +(s.a + o).toFixed(3), x = ex || {}; let r;
  if (N3[snd]) r = N3[snd](g, x); else if (!(snd in S2) && /-|^oc|^bsb/.test(snd)) r = L(snd, g, x); else r = REAL(s.id, snd, g, x);
  if (!r) miss.add(snd); else [r].flat().forEach(q => CUES.push({ t, ...q })); }
if (miss.size) console.log('НЕТ ЗВУКА:', [...miss].join(', '));
CUES.push({ t: +S('part').toFixed(2), ...REAL('', 'night', .3, { dur: E('part') - S('part') }) });
VO.forEach(v => VO_DUR[v.id] && CUES.push({ t: +v.t.toFixed(3), type: 'file', path: P + 'vo/s3/' + v.id + '-fit.wav', gain: 1, from: 0, dur: VO_DUR[v.id], fin: .01, fout: .03, voice: true }));
