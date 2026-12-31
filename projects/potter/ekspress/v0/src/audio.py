"""«Экспресс»: голос + музыка (Kevin MacLeod, CC BY 4.0) + звук на каждую склейку. python3 audio.py → render/mix.wav"""
import json, os, subprocess, sys
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; RT = P + '/../../..'; T = json.load(open(f'{H}/timeline.json')); V, D = T['vo'], T['dur']; SR = 48000; N = int((D + .1) * SR)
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
for k in V: x = load(f'{P}/assets/vo/v1/z_{k}.wav'); put(vo, x * (.17 / lufs(x)), V[k][0])
R = np.random.RandomState(4); K = T['cuts']
def chuh(a, b, g=.03, r0=3., r1=6.):                              # паровоз: пыхтение, чаще к концу
    t = a
    while t < b - .1:
        n = int(.2 * SR); x = R.randn(n, 2).astype('f4'); f = np.fft.rfft(x, axis=0); q = np.fft.rfftfreq(n, 1 / SR)[:, None]; x = np.fft.irfft(f * (q > 90) / (1 + (q / 900) ** 2), n, axis=0).astype('f4') * (np.linspace(0, 1, n) ** .15 * np.exp(-np.linspace(0, 5, n)))[:, None]
        put(fx, x * (g / lufs(x)), t); t += 1 / (r0 + (r1 - r0) * (t - a) / (b - a))
def gudok(a, d=.9, g=.03):                                        # гудок: три тона с дыханием
    n = int(d * SR); k = np.arange(n) / SR; x = sum(np.sin(2 * np.pi * f * k + .6 * np.sin(2 * np.pi * 5 * k)) for f in (440, 554, 659)) + .5 * R.randn(n); x = np.stack([x, x], 1).astype('f4'); put(fx, fade(x, .07, .3) * (g / lufs(x)), a)
def mus(f, a, b, g, ss=0, fa=.4, fb=1.): x = load(f'{RT}/projects/potter/pobeg/assets/mus/{f}.mp3', ss, b - a); put(mu, fade(x, fa, fb) * (g * 1.5 / lufs(x)), a)
z = lambda id_, t, g, d=None, **k: sfx(id_, t, g, d, **k)
for n, q in enumerate(K):
    a, b, s = q['a'], q['b'], q['src']
    if n: z('swish-medium', max(0, a - .06), .030, .25, sp=.9 + .1 * (n % 3))
    if q['sl']: z('impact-deep-firm', a + .08, .034, .5)
    if 'put' in s or 'zast' in s: chuh(a, b, .022, 5, 8)
    if 'parovoz' in s:
        for i in range(7): z('impact-medium-firm', a + (b - a) * i / 9 + .1, .035, .3, sp=1.1)
        chuh(a + (b - a) * .72, b, .034, 2.5, 5); z('bsb-steam-hiss', a + (b - a) * .6, .03, 1.2)
    if 'most' in s and 'shema' in s: [z('impact-medium-firm', a + (b - a) * i / 10.4 + .1, .034, .3, sp=.7) for i in range(7)]
    if 'vokzal' in s and 'shema' in s: [z('impact-light-hard', a + (b - a) * i / 14 + .05, .028, .2, sp=1.) for i in range(12)]
    if 'kamen' in s: [z('oc-METLImpt_HammerAnvil_OS_01', t, .022, .25, sp=1.2) for t in np.arange(np.ceil(a / (np.pi / 5)) * np.pi / 5, b, np.pi / 5)]
    if 'nomera' in s: [z('foley-paper-slide', a + (b - a) * (.42 + .15 * i), .04, .4) for i in (0, 1)]
    if 'birka' in s or 'zakryto' in s: z('impact-heavy-firm', a + .1, .06, .5)
    if 'rzhav' in s: z('oc-WOODFric_CreaksCreepy_OS_02', a + .1, .024, 1.4); 
    if s in ('most', 'olton', 'goatland', 'k-poezd'): chuh(a, b, .020, 4, 6)
C = lambda i, n: [q for q in K if q['i'] == i][n]; A = lambda i: V[i][0]
gudok(.05, .9, .03); gudok(C('e3', 1)['a'], .8, .034); gudok(C('f1', 4)['a'] + .1, 1., .03)
mus('Crossing_the_Chasm', 0, C('i1', 0)['a'] + .5, .030, 64, .05, .8)
mus('Folk_Round', C('i1', 0)['a'], A('p1') + .9, .030, 40, .1, 1.)
mus('Sugar_Plum_Fairy', A('p1') - .2, A('v4') + .3, .025, 8, .3, .8)
mus('Thatched_Villagers', A('v4') - .1, A('e1') + .3, .025, 44, .5, .8)
mus('Night_Vigil', A('e1') - .1, A('e3') + .2, .026, 70, .3, .6)
mus('Through_the_Woods', A('e3') - .1, A('m1') + .4, .027, 14, .1, 1.)
mus('Skye_Cuillin', A('m1') - .2, A('g1') + .3, .026, 10, .5, 1.)
mus('Magic_Forest', A('g1') - .1, A('q8') + .3, .026, 6, .4, 1.)
mus('Folk_Round', A('q8') - .1, D, .026, 40, .3, .5)
e = np.abs(vo).max(1); k = int(.12 * SR); e = np.convolve(np.pad(e, k)[::48], np.ones(k // 24) / (k // 24), 'same'); e = np.interp(np.arange(N), (np.arange(len(e)) * 48) - k, e); duck = 1 - .74 * np.clip(e / .05, 0, 1); bg = (mu + fx * .8) * duck[:, None] * .9
h = SR // 100; rr = lambda x: np.sqrt(np.convolve((x[:N // h * h] ** 2).mean(1).reshape(-1, h).mean(1), np.ones(25) / 25, 'same')) + 1e-6; ev, eb = rr(vo), rr(bg)      # голос всегда громче фона хотя бы на 6 дБ
g = np.where(ev > .02, np.minimum(1, ev * .5 / eb), 1); g = np.convolve(np.pad(np.array([g[max(0, i - 4):i + 5].min() for i in range(len(g))]), 6, 'edge'), np.ones(13) / 13, 'valid'); bg *= np.interp(np.arange(N), np.arange(len(g)) * h + h / 2, g)[:, None]
L_ = [(20 * np.log10(ev[i] / eb[i] / g[i]), i / 100) for i in range(0, len(ev), 25) if ev[i] > .03]; print('голос над фоном, дБ: медиана', round(sorted(L_)[len(L_) // 2][0], 1), 'худшие', [(round(float(a), 1), b) for a, b in sorted(L_)[:4]]); m = vo + bg
import wave; m = np.clip(m / max(1, np.abs(m).max() / .97), -1, 1); os.makedirs(f'{P}/render', exist_ok=True); o = wave.open(f'{P}/render/mix.wav', 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((m * 32767).astype('<i2').tobytes()); o.close(); print('звук', round(D, 1), 'с')
