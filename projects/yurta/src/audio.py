"""Звук: голос + музыка + эффекты по таймингу. python3 audio.py ru|kz → render/mix_<яз>.wav"""
import json, os, subprocess, sys
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; RT = P + '/../..'; LG = sys.argv[1]; T = json.load(open(f'{H}/timeline_{LG}.json')); S, V, D = T['shot'], T['vo'], T['dur']; SR = 48000; N = int((D + .1) * SR)
IDX = json.load(open(RT + '/assets/sfx-library/index.json')); IDX = IDX if isinstance(IDX, list) else IDX.get('sounds', list(IDX.values()))
PATH = {x['id']: x.get('path') or x.get('file') for x in IDX}
def load(f, ss=0, d=None, sp=1.):
    f = f if os.path.exists(f) else (RT + '/' + f if os.path.exists(RT + '/' + f) else RT + '/assets/sfx-library/' + f); a = ['ffmpeg', '-v', 'error', '-ss', str(ss)] + (['-t', str(d)] if d else []) + ['-i', f, '-af', f'asetrate=48000*{sp},aresample=48000' if sp != 1 else 'anull', '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-']
    if sp != 1: a[a.index('-af') + 1] = f'aresample=48000,asetrate={int(48000 * sp)},aresample=48000'
    return np.frombuffer(subprocess.run(a, capture_output=True, check=True).stdout, 'f4').reshape(-1, 2).copy()
def lufs(x):
    if len(x) < SR // 10: return max(float(np.abs(x).max()) * .7, 1e-5)
    e = np.sqrt((x ** 2).mean(1)); w = SR // 20; m = e[:len(e) // w * w].reshape(-1, w).max(1); return max(np.percentile(m, 90), 1e-5)
fx, mu, vo = [np.zeros((N, 2), 'f4') for _ in range(3)]
def put(bus, x, t, g=1.):
    i = int(t * SR); j = max(-i, 0); i = max(i, 0); n = min(len(x) - j, N - i)
    if n > 0: bus[i:i + n] += x[j:j + n] * g
def fade(x, a=.01, b=.08): n, m = int(a * SR), min(int(b * SR), len(x) // 2); x[:n] *= np.linspace(0, 1, n)[:, None]; x[-m:] *= np.linspace(1, 0, m)[:, None]; return x
def sfx(id_, t, lev=.10, d=None, ss=0, sp=1., b=.12, a=.004): x = load(PATH[id_], ss, d, sp); x = fade(x, a, b); put(fx, x * (lev / lufs(x)), t)
def bed(id_, a, b, lev, fa=.4, fb=.5, sp=1.):       # фон с повтором
    x = load(PATH[id_], 0, None, sp); L = int((b - a) * SR); y = x
    while len(y) < L: k = min(SR // 2, len(x) // 3); r = np.linspace(0, 1, k)[:, None]; y = np.concatenate([y[:-k], y[-k:] * (1 - r) + x[:k] * r, x[k:]])
    y = fade(y[:L].copy(), fa, fb); put(fx, y * (lev / lufs(x)), a)
for k, (a, b) in V.items() if False else [(k, v) for k, v in V.items() if isinstance(v, list)]: x = load(f'{P}/assets/vo/{LG}/{k}.wav'); put(vo, x * (.17 / lufs(x)), a)
s0, s1 = (lambda k: S[k][0]), (lambda k: S[k][1]); at = lambda k, q: s0(k) + (s1(k) - s0(k)) * q
# ветер: растёт к удару, внутри глухо, утром легко
bed('bsb-wind-strong-outside', 0, s1('a2'), .050, .05, .1); sfx('bass-rumble-medium', at('a2', .1), .07); sfx('boom-hit-soft', s1('a2') - .1, .09)
sfx('bsb-cassette-rewind', s0('a3'), .06, s1('a3') - s0('a3'), b=.1)
bed('bsb-wind-strong-tree', s0('d1'), s0('b1'), .016); bed('bsb-wind-strong-outside', s0('b1'), s1('b1') + .4, .040); bed('bsb-wind-strong-tree', s1('b1'), s0('w3'), .020); bed('bsb-wind-strong-outside', s0('w3'), s1('z1'), .046); bed('bsb-wind-strong-tree', s1('z1'), s1('Q'), .012); bed('bsb-wind-strong-outside', s0('z2'), s0('z2') + 1.5, .055, .05, .5); sfx('bsb-door-creak-open', s0('z2') + .12, .06, 1.4)
bed('bsb-wind-from-inside', s0('z2') + 1.1, s1('i4'), .010, .1, .3); bed('oc-AMBForst_ForestBirds_OS_01', s0('m1'), s1('m2'), .012); bed('bsb-wind-strong-tree', s0('m2'), s1('o1'), .009)
r = np.random.RandomState(3)                         # огонь: треск из мелких щелчков + тихий гул
for a, b, g in ((s0('z2') + 1.0, s1('i4'), 1.), (s0('e1'), s1('e1'), .8), (s0('e3'), s1('e3'), .45)):
    n = int((b - a) * SR); y = np.zeros(n, 'f4')
    for _ in range(int((b - a) * 15)): i = r.randint(0, n - 4000); L = r.randint(120, 1500); y[i:i + L] += (r.randn(L) * np.exp(-np.linspace(0, 7, L)) * r.rand() ** 3 * .22).astype('f4')
    b_ = np.cumsum(r.randn(n)); b_ -= np.convolve(b_, np.ones(2400) / 2400, 'same'); y += (b_ / np.abs(b_).max() * .020).astype('f4'); put(fx, fade(np.stack([y, np.roll(y, 90)], 1), .05, .2) * g * .8, a)
# события
sfx('mechanical-shutter-light', s0('P1') + .02, .06); sfx('mechanical-shutter-heavy', V['f2'][0] + 2.62, .10)
sfx('foley-fabric-slide', s0('d1') + .1, .05)
for i in range(6): sfx('pop-small-in', V['d1'][0] + .45 + i * .16, .045)
sfx('notification-failure-fall', V['d1'][1] - 1.2, .05)
for i in range(2): sfx('pop-medium-in', V['d2'][0] + 2.2 + i * .35, .05)
for i in range(4): sfx('impact-light-firm', V['d2'][1] - 1.05 + i * .13, .09)
sfx('oc-WOODFric_CreaksCreepy_OS_01', at('k1', .35), .035, 1.6); sfx('cinematic-slam-big', at('k2', .37), .13, 1.4); sfx('impact-heavy-firm', at('k2', .37), .12)
for i in range(13): sfx('impact-light-firm', at('k3', .10 + .72 * (i / 12) ** .8), .045 + .01 * (i % 3), sp=1.1 + .05 * (i % 4))
for i in range(6): sfx('impact-medium-firm', at('k4', .08 + i * .15), .06)
sfx('cinematic-thunder-big', V['b1'][0] - .15, .085); sfx('notification-error-clear', V['b1'][0] + 1.35, .06)
sfx('oc-WOODFric_CreaksCreepy_OS_02', s0('s1') + .3, .032, 2.); sfx('faller-1s-soft', at('s2', .34), .06); sfx('cinematic-slam-big', at('s2', .60), .13); sfx('impact-deep-firm', at('s2', .60), .12); sfx('impact-heavy-firm', at('s2', .74), .06)
if 0 and os.path.exists(f'{P}/assets/vo/apchi.wav'): x = load(f'{P}/assets/vo/apchi.wav'); put(fx, x * (.20 / lufs(x)), T['apchi'])
for i in range(20): sfx('impact-light-firm', at('u1', .10 + .80 * i / 19), .055, sp=.85 + .02 * i)
sfx('pop-large-in', V['u2'][0] + .2, .04); sfx('whoosh-slow-soft', s0('u3'), .04)
sfx('oc-ANMLFarm_Sheep_OS_01', s0('w1') + .10, .10, 1.4); sh = s0('w1') + .46 * (s1('w1') - s0('w1')); [sfx('props-scissors', sh - .30 + i * .16, .09) for i in range(2)]; [sfx('pop-medium-in', sh + .05 + i * .08, .035) for i in range(8)]; sfx('oc-ANMLFarm_Sheep_OS_02', sh + .45, .07, 1.2); sfx('pop-large-in', sh + 2.0, .06)
sfx('foley-fabric-slide', at('w2', .1), .06, sp=.7); sfx('foley-fabric-slide', at('w2', .5), .06, sp=.6)
bed('oc-CLOTHFlp_FlagFlapping_LOOP_01', at('w3', .05), at('w3', .70), .075, .05, .1); sfx('whoosh-fast-hard', at('w3', .04), .07); [sfx('mechanical-latch-heavy', at('w3', .72 + .09 * i), .06) for i in range(3)]
for i, c in enumerate(T['count']): sfx('cinematic-drum-big', c, .10 + .02 * i)
hit = at('z1', .42); sfx('cinematic-thunder-massive', hit - .1, .12); sfx('boom-hit-soft', hit, .12); sfx('whoosh-slow-hard', hit - .5, .08)
sfx('bsb-hot-water-mug', at('i2', .0), .035, 1.6, a=.1); [sfx('pop-medium-in', q, .04) for q in T['i3w']]
sfx('mechanical-latch-light', s0('m2') + .7, .05); sfx('whoosh-slow-soft', s0('m2') + .8, .035); sfx('props-shop-bell', V['m2'][1] - .35, .05)
sfx('pop-large-in', T['ipo'], .05); sfx('whoosh-slow-soft', s0('G'), .04); sfx('oc-ANMLHors_HorseNeigh_OS_01', at('m1', .25), .014, 1.5)
# музыка: лютня — тема мира; барабаны — гонка и удар; тихая лютня — внутри и в конце
def mus(f, a, b, lev, ss=0, fa=.3, fb=.6): x = load(f'{P}/assets/mus/{f}.mp3', ss, b - a); x = fade(x, fa, fb); put(mu, x * (lev / lufs(x)), a)
mus('Drums_of_the_Deep', 0, s1('a2'), .055, 20, .02, .1); mus('Suonatore_di_Liuto', s0('P1'), s0('b1') + .2, .042, 0, .1, .4); mus('Drums_of_the_Deep', s0('b1'), s0('z1') + .1, .046, 40, .1, .3); mus('Drums_of_the_Deep', s0('z1'), hit + 1.6, .060, 88, .1, 1.); mus('Drums_of_the_Deep', s0('Q'), s1('z2'), .034, 60, .2, .1)
mus('Suonatore_di_Liuto', s0('i1') + .6, s1('i4'), .024, 60, .8, .5); mus('Suonatore_di_Liuto', s0('m1'), s1('o1') + .2, .044, 12, .1, .6); mus('Suonatore_di_Liuto', s0('e1'), D, .034, 96, .5, 1.6)
# голос впереди: приглушаем музыку и эффекты под речью
e = np.abs(vo).max(1); w = SR // 50; m = e[:N // w * w].reshape(-1, w).max(1) > .012; g = np.zeros(len(m)); k = 0.
for i, on in enumerate(m): k += ((1. if on else 0.) - k) * (.35 if on else .055); g[i] = k
G = np.interp(np.arange(N), np.arange(len(m)) * w + w / 2, g)[:, None].astype('f4'); bg = mu * (1 - .45 * G) + fx * (1 - .50 * G)
# громкие места (буря, удары): фон не ближе 9 дБ к голосу
from scipy.ndimage import uniform_filter1d as uf
q = 100; ln = N // q; en = lambda x, s_: np.sqrt(uf((x[:ln * q] ** 2).mean(1).reshape(-1, q).mean(1), int(s_ * SR / q)) + 1e-12); act = np.interp(np.arange(ln), np.arange(len(m)) * w / q, g) > .25
nd = np.where(act, np.clip(en(vo, .5) * 10 ** (-9 / 20) / en(bg, .25), .18, 1), 1); nd = uf(nd, int(.12 * SR / q)); bg = bg * np.interp(np.arange(N), np.arange(ln) * q, nd)[:, None].astype('f4'); mix = vo + bg; os.makedirs(P + '/render', exist_ok=True)
for n, x in (('mix', mix), ('vo', vo), ('bg', bg)): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', f'{P}/render/{n}_{LG}.wav'], input=np.clip(x, -1, 1).astype('f4').tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x[G[:, 0] > .9] ** 2).mean()) + 1e-9); print('голос − фон под речью, дБ:', round(db(vo) - db(bg), 1))
