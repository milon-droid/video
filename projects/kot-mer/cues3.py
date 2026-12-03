# v3: старые звуки (cues-v2.json) переносятся на новый тайминг голоса + новые: шторки кот↔ты, собака, 9 жизней,
# карта, вставка-файтинг (свой техно-бит в духе 90-х, не мелодия MK) и «flawless victory» в момент надписи.
# python3 projects/kot-mer/cues3.py → cues.json + assets/music/mk-techno.wav
import json, os
import numpy as np, soundfile as sf

D = os.path.dirname(os.path.abspath(__file__)); R = 'projects/kot-mer'
old = json.load(open(f'{D}/vo/timeline-orig.json')); new = json.load(open(f'{D}/remotion/src/timeline.json'))
import difflib, re
nz = lambda w: re.sub(r'[^a-z0-9]', '', str(w).lower())
ow = [w for l in old['lines'] for w in l['words']]; nw = [w for l in new['lines'] for w in l['words']]
xo, xn = [0.0], [0.0]
for blk in difflib.SequenceMatcher(None, [nz(w[0]) for w in ow], [nz(w[0]) for w in nw], autojunk=False).get_matching_blocks():
  for k in range(blk.size): xo += [ow[blk.a + k][1], ow[blk.a + k][2]]; xn += [nw[blk.b + k][1], nw[blk.b + k][2]]
xo += [old['end']]; xn += [new['end']]
remap = lambda t: float(np.interp(t, xo, xn)) if t > 0 else t
L = {l['id']: l for l in new['lines']}
def at(i, w, e=1): return next(x[e] for x in L[i]['words'] if str(x[0]).lower().startswith(w))
T = lambda i: L[i]['t']

C = json.load(open(f'{D}/cues-v2.json'))
out = []
for c in C:
  if c.get('type') == 'file' and 'flawless' in c['path']: continue          # финальный FLAWLESS убран
  if c.get('type') == 'roar': continue                                      # синт-«рык» заменён живой собакой
  if c.get('type') == 'file' and 'funked_up' in c['path']: continue         # музыку раскладываем заново
  if c['t'] > old['lines'][-1]['words'][-1][2] + .05: continue          # старый финал (молоток/плашка) — заменён табло-призывом
  c = dict(c); c['t'] = round(remap(c['t']), 3); out.append(c)

mk0 = T('m1'); ko = at('m1', 'zero', 2) + .05; arena = ko + .45; fv = ko + .95; s6 = T('s6')
M = f'{R}/assets/music/funked_up.mp3'
out += [{'t': 0, 'type': 'file', 'path': M, 'from': 2.0, 'dur': mk0 - .1, 'fin': .05, 'fout': .35, 'gain': .2},
        {'t': s6 + 3.4, 'type': 'file', 'path': M, 'from': 30.0, 'dur': new['end'] - s6 - 3.4, 'fin': .05, 'fout': 1.2, 'gain': .22}]
lib = lambda t, i, g, **k: out.append({'t': round(t, 3), 'type': 'lib', 'id': i, 'gain': g, **k})

# ── шторки «кот ↔ ты»: шорох-взмах + «ты» — низкий «бвомп», «кот» — светлый звоночек ──
SW = [(T('h3'), 1), (T('s1'), 0), (at('s3', 'meanwhile'), 1), (T('s4'), 0), (at('s4', 'you') - .2, 1), (T('s5'), 0), (at('s5', 'and'), 1), (T('s7'), 1)]
for a, you in SW:
  lib(a - .12, 'whoosh-fast-hard', .35)
  if you: lib(a + .02, 'notification-failure-deflate', .22, rate=.8)
  else: lib(a + .02, 'props-shop-bell', .15)

# ── собака: рычание на входе, лай по ударам челюсти, лапы-шлепки ──
dog = at('s4', 'dog'); u0 = dog - .2
for i, b in enumerate([.15, .75]):
  lib(u0 + b - .03, 'oc-ANMLDog_DogBark_OS_0' + str(1 + i), .25, rate=.9)
lib(u0, 'whoosh-fast-hard', .45)
# ── 9 жизней: каждая потеря — щелчок-«минус», последняя — сердцебиение; выжил — 7 «плюсов» вверх ──
bad = at('s4', 'bad'); surv = at('s4', 'he')
for i in range(8): lib(dog + .25 + i * (bad + .5 - dog - .25) / 7, 'digital-signal-drop', .22, rate=1.2 - i * .06)
lib(bad + .5, 'bsb-heartbeat-fast', .45)
for j in range(7): lib(surv + j * .07, 'pop-small-bubble', .2, rate=1 + j * .08)
lib(surv + .5, 'digital-power-up', .35)
# ── карта: дуги-перелёты ──
tour = at('s3', 'tourists')
lib(tour, 'digital-scan-clear', .3)
for i in range(0, 13, 2): lib(tour + .35 + i * .1, 'whoosh-fast-soft', .12, rate=1.3)

# ── вставка-файтинг ──
lib(mk0, 'reverse-whoosh-long-strong', .4)                     # зум в табло
lib(ko, 'impact-heavy-firm', .7); lib(ko, 'oc-FGHTImpt_Kick_OS_01', .5)   # K.O.
lib(arena - .02, 'impact-deep-hard', .7); lib(arena, 'cinematic-thunder-massive', .25)
lib(arena + .05, 'swipe-medium-firm', .3)                     # HUD въезжает
lib(arena + .45, 'impact-heavy-firm', .45)                    # STUBBS WINS
out.append({'t': round(fv, 3), 'type': 'file', 'path': f'{R}/assets/sfx/flawless-victory.mp3', 'gain': .6, 'fin': .01, 'fout': .3})
lib(fv + .06, 'impact-deep-firm', .35); lib(fv + .9, 'impact-deep-firm', .3)

# свой техно-бит 140 BPM, ля минор (кик «четыре в пол», бас 16-ми, стабы на слабые доли, гонг на входе)
sr = 44100; bpm = 140; b = 60 / bpm; dur = s6 + .4 - (mk0 - .25); n = int(dur * sr); x = np.zeros(n); tt = np.arange(n) / sr
def put(sig, t0):
  i = int(t0 * sr); j = min(n, i + len(sig)); x[i:j] += sig[:j - i]
def saw(f, d, det=0):
  t = np.arange(int(d * sr)) / sr; return sum(2 * ((t * f * (1 + dd)) % 1) - 1 for dd in (-det, 0, det)) / 3
k_t = np.arange(int(.35 * sr)) / sr; kick = np.sin(2 * np.pi * (45 * k_t + 105 / 30 * (1 - np.exp(-30 * k_t)))) * np.exp(-k_t * 9)
rng = np.random.default_rng(3); hat = rng.standard_normal(int(.06 * sr)) * np.exp(-np.arange(int(.06 * sr)) / sr * 60); hat = np.diff(hat, prepend=0)
bass = [45, 45, 57, 45, 45, 45, 55, 45, 43, 43, 55, 43, 48, 48, 52, 50]
st = 0.0; i = 0
while st < dur:
  if i % 4 == 0: put(kick * .9, st)
  if i % 4 == 2: put(hat * .25, st)
  f = 440 * 2 ** ((bass[i % 16] - 69) / 12); s = saw(f, b / 4 * .9) * np.exp(-np.arange(int(b / 4 * .9 * sr)) / sr * 10); put(s * .28, st)
  if i % 8 == 6:
    ch = sum(saw(440 * 2 ** ((m - 69) / 12), .22, .006) for m in (69, 72, 76)) / 3; put(ch * np.exp(-np.arange(len(ch)) / sr * 7) * .22, st)
  st += b / 4; i += 1
g_t = np.arange(int(2.5 * sr)) / sr; gong = sum(np.sin(2 * np.pi * f * g_t) * a for f, a in ((82, .5), (131, .35), (197, .3), (263, .2), (311, .15))) * np.exp(-g_t * 1.6)
put(gong * .5, arena - (mk0 - .25))
env = np.minimum(1, tt / .25) * np.minimum(1, (dur - tt) / .4); x *= env
sf.write(f'{D}/assets/music/mk-techno.wav', (x / np.abs(x).max() * .8).astype(np.float32), sr)
out.append({'t': round(mk0 - .25, 3), 'type': 'file', 'path': f'{R}/assets/music/mk-techno.wav', 'gain': .32, 'fin': .2, 'fout': .4})

# ── призыв «отыграй очко»: табло въезжает, +1 на like / comment / follow, 4:3, «STILL LOSING TO A CAT» ──
c1 = T('c1'); lib(c1, 'whoosh-medium-hard', .4); lib(c1 + .25, 'impact-deep-firm', .35)
for i, w in enumerate(['like', 'comment', 'follow']):
  tw = at('c1', w); lib(tw, 'pop-large-in', .35); lib(tw + .05, 'money-coin-drop', .3, rate=1 + i * .12)
lib(at('c1', 'four'), 'impact-heavy-firm', .4)
lib(at('c1', 'still'), 'notification-failure-fall', .4); lib(at('c1', 'still'), 'impact-deep-hard', .35)

# ── архивные фото: затвор + шорох бумаги ──
kept = next(x[1] for x in L['s5']['words'] if str(x[0]).lower() == 'he')
for tp in [T('s1') - .05, T('s1') + .3, T('s3') - .05, at('s3', 'tourists') - .05, kept - .05]:
  lib(tp, 'mechanical-shutter-heavy', .45); lib(tp + .05, 'foley-paper-slide', .3); lib(tp + .02, 'whoosh-fast-soft', .2)
lw = [x for x in L['c1']['words'] if str(x[0]).lower().startswith('loser')]
if lw: lib(lw[0][1], 'impact-heavy-firm', .55); lib(lw[0][1] + .02, 'oc-FGHTImpt_Kick_OS_01', .4)

out.sort(key=lambda c: c['t'])
json.dump(out, open(f'{D}/cues.json', 'w'), ensure_ascii=False, indent=0)
print(len(out), 'cues; mk0', round(mk0, 2), 'end', new['end'])
