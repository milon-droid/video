"""Звук: голос + музыка + эффекты + звук фильма (F2). python3 audio.py → render/mix.wav"""
import json, os, subprocess, sys
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; RT = P + '/../..'; T = json.load(open(f'{H}/timeline.json')); S, V, D = T['shot'], T['vo'], T['dur']; SR = 48000; N = int((D + .1) * SR)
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
for k, (a, b) in V.items() if False else [(k, v) for k, v in V.items() if isinstance(v, list)]: x = load(f'{P}/assets/vo/ru/{k}.wav'); put(vo, x * (.17 / lufs(x)), a)
s0, s1 = (lambda k: S[k][0]), (lambda k: S[k][1]); at = lambda k, q: s0(k) + (s1(k) - s0(k)) * q; w = T['w']; R = np.random.RandomState(4)
NB = '/tmp/claude-0/s/935394983640/scratchpad/nb'
# звук фильма: реплика Элли
x = load(f'{NB}/clip/x8yf718.mp4', 83.62, 2.02); x = fade(x, .05, .12); put(vo, x * (.15 / lufs(x)), s0('F2') + .08)
# места
bed('oc-AMBForst_ForestBirds_OS_01', s0('h3'), s1('h3'), .012); bed('oc-WATRFlow_River_LOOP_01', s0('p1'), s1('p2'), .010); bed('oc-AMBForst_ForestBirds_OS_02', s0('p1'), s1('v1'), .010); bed('bsb-wind-strong-tree', s0('p2'), s1('p2'), .030, .15, .2)
bed('bsb-wind-strong-outside', s0('w1'), s1('w2'), .055, .1, .3); bed('oc-AMBForst_ForestBirds_OS_03', s0('q1'), s1('m1'), .009); bed('oc-WATRFlow_River_LOOP_01', s0('m1'), s1('m1'), .007); bed('oc-WATRFlow_River_LOOP_01', s0('g1'), D, .012, .3, 1.); bed('oc-AMBForst_ForestBirds_OS_01', s0('g1'), D, .012, .3, 1.)
n = int((s1('w2') - s0('w1')) * SR); r = R.randn(n, 2).astype('f4'); r[1:] = r[1:] * .6 + r[:-1] * .4; put(fx, fade(r, .1, .3) * .016, s0('w1'))     # дождь
# молоток и доски
def ham(t, g=.08): sfx('impact-medium-firm', t, g, sp=1.15 + .12 * R.rand()); sfx('impact-light-hard' if 'impact-light-hard' in PATH else 'impact-light-firm', t, g * .7, sp=1.3)
for i in range(16): sfx('impact-light-firm', at('h3', .04 + .84 * i / 15), .06, sp=.8 + .03 * i)
sfx('whoosh-medium-hard', s0('h3') - .1, .07); sfx('impact-heavy-firm', at('h3', .90), .10); sfx('impact-heavy-firm', at('h3', .94), .10)
for i in range(6): sfx('impact-deep-firm', at('p1', .06 + .13 * i), .055, .5, sp=1. + .04 * i)
for i in range(5): sfx('impact-medium-firm', at('p2', .06 + .16 * i), .045)
for i in range(9): ham(at('f1', .06 + .095 * i), .065)
for i in range(5): sfx('impact-heavy-firm', at('f2', .1 + .15 * i), .06, sp=1.1)
sfx('oc-TOOLHand_WoodCutSaw_OS_01', s0('F5'), .06, s1('F5') - s0('F5')); sfx('bsb-water-splash' if 'bsb-water-splash' in PATH else 'oc-WATRFlow_River_LOOP_01', s0('F6'), .04, 1.6); sfx('oc-TOOLHand_WoodCutSaw_OS_01', at('F6', .55), .045, 2.4)
for i in range(12): sfx('impact-light-firm', at('c1', .05 + .055 * i), .05, sp=.9 + .02 * i)
[sfx('pop-small-bubble', w['dozd'] + i * .16, .04, sp=.9 + .07 * (i % 4)) for i in range(9)]
for i in range(5): ham(at('F8', .12 + .17 * i), .09)
for i in range(5): sfx('impact-medium-firm', at('r1', .08 + .16 * i), .06)
sfx('whoosh-slow-soft', w['sneg'] - .15, .06); sfx('oc-WOODFric_CreaksCreepy_OS_01', s0('v1') + .3, .022, 1.6)
# шторм: гром, сигнал, лист летит, ставни захлопнулись, удар
sfx('cinematic-thunder-big', s0('w1') - .05, .12); sfx('notification-error-clear', s0('w1') + .35, .05); sfx('whoosh-slow-hard', at('w2', .02), .06); sfx('cinematic-thunder-massive', at('w2', .50), .09)
SH = T.get('slam', at('w2', .27)); sfx('impact-heavy-firm', SH, .13); sfx('impact-heavy-firm', SH + .09, .13); sfx('mechanical-latch-heavy', SH + .28, .08); sfx('whoosh-fast-hard', at('w2', .53), .08); sfx('cinematic-slam-big', at('w2', .59), .13, 1.3)
sfx('writing-pencil-write', w['pol'], .05); sfx('writing-pencil-write', w['uzh'], .04); sfx('whoosh-medium-medium', at('q2', .52), .06); sfx('pop-large-in', at('q2', .54), .05); sfx('mechanical-latch-light', w['sever'] - .2, .05)
sfx('oc-WOODFric_CreaksCreepy_OS_02', at('g1', .1), .016, 1.5); sfx('writing-pencil-write', s0('g2') + .55, .06); sfx('whoosh-medium-soft' if 'whoosh-medium-soft' in PATH else 'whoosh-slow-soft', s0('g3') + .1, .05)
# интерфейс
def stamp(t): sfx('impact-heavy-firm', t + .05, .10, sp=.9); sfx('mechanical-shutter-heavy', t + .05, .05)
for t in (w['kras'], T['vo']['a2'][1] - 1.0, w['but'], w['sost'], w['isp'], w['poch'], w['zam'], w['vstr'], s0('U1') + 1.0, w['sneg'] + 1.0, at('w2', .60)): stamp(t)
for k in ('F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F9', 'F10', 'F11'): sfx('mechanical-shutter-light', s0(k) + .01, .05)
for k in ('o_w', 'o_s', 'o_v', 'o_r'): sfx('writing-pencil-write', w[k], .045, .7)
for i in range(4): sfx('notification-success-clear' if 'notification-success-clear' in PATH and i == 3 else 'pop-medium-in', w['chet'] + i * .33, .055)
for k in ('p1', 'f1', 'c1', 'r1', 'm1'): sfx('whoosh-fast-soft', s0(k), .04)
for q in (s0('F6') + 1.2, w['mebel'] - 1.1, w['mebel']): sfx('pop-medium-in', q, .045)
sfx('whoosh-slow-medium' if 'whoosh-slow-medium' in PATH else 'whoosh-slow-soft', w['sob'], .07); b_ = T['vo']['c1'][0] + .45 * (T['vo']['c1'][1] - T['vo']['c1'][0]); [sfx('pop-medium-in', b_ + .15 + i * .14, .05) for i in range(3)]
# музыка: рояль — фильм, веранда — стройка, барабаны — шторм
def mus(f, a, b, lev, ss=0, fa=.3, fb=.6): x = load(f'{P}/assets/mus/{f}.mp3', ss, b - a); x = fade(x, fa, fb); put(mu, x * (lev / lufs(x)), a)
PS, TM, DD = 'Porch_Swing_Days_-_slower', 'Touching_Moments_One_-_Pulse', 'Drums_of_the_Deep'
mus(TM, 0, s0('h3') + .2, .040, 2, .02, .3); mus(PS, s0('h3'), s0('w1') + .1, .042, 0, .1, .1); mus(DD, s0('w1'), s1('w2'), .055, 88, .05, .3); mus(PS, s0('q1'), s0('F9') + .2, .042, 78, .1, .4); mus(TM, s0('F9'), s0('g1') + .2, .036, 22, .2, .5); mus(PS, s0('g1'), D, .046, 150, .2, 1.4)
# голос впереди: приглушаем музыку и эффекты под речью
e = np.abs(vo).max(1); w = SR // 50; m = e[:N // w * w].reshape(-1, w).max(1) > .012; g = np.zeros(len(m)); k = 0.
for i, on in enumerate(m): k += ((1. if on else 0.) - k) * (.35 if on else .055); g[i] = k
G = np.interp(np.arange(N), np.arange(len(m)) * w + w / 2, g)[:, None].astype('f4'); bg = mu * (1 - .45 * G) + fx * (1 - .50 * G)
# громкие места (буря, удары): фон не ближе 9 дБ к голосу
from scipy.ndimage import uniform_filter1d as uf
q = 100; ln = N // q; en = lambda x, s_: np.sqrt(uf((x[:ln * q] ** 2).mean(1).reshape(-1, q).mean(1), int(s_ * SR / q)) + 1e-12); act = np.interp(np.arange(ln), np.arange(len(m)) * w / q, g) > .25
nd = np.where(act, np.clip(en(vo, .5) * 10 ** (-9 / 20) / en(bg, .25), .18, 1), 1); nd = uf(nd, int(.12 * SR / q)); bg = bg * np.interp(np.arange(N), np.arange(ln) * q, nd)[:, None].astype('f4'); mix = vo + bg; os.makedirs(P + '/render', exist_ok=True)
for n, x in (('mix', mix), ('vo', vo), ('bg', bg)): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', f'{P}/render/{n}.wav'], input=np.clip(x, -1, 1).astype('f4').tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x[G[:, 0] > .9] ** 2).mean()) + 1e-9); print('голос − фон под речью, дБ:', round(db(vo) - db(bg), 1))
