"""Звук: голос + музыка + эффекты. python3 audio.py → render/mix.wav"""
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
P1 = lambda t, g=.05: sfx('pop-medium-in', t, g)
def stamp(t): sfx('impact-heavy-firm', t + .05, .10, sp=.9); sfx('mechanical-shutter-heavy', t + .05, .05)
# места: ветер в поле, птицы днём
bed('bsb-wind-strong-outside', 0, s1('h1'), .016, .05); bed('oc-AMBForst_ForestBirds_OS_01', s0('s1'), s1('k1'), .012); bed('bsb-wind-strong-outside', s0('v1'), s1('z1'), .012); bed('oc-AMBForst_ForestBirds_OS_02', s0('c1'), s1('c1'), .014); bed('bsb-wind-strong-outside', s0('e1'), D, .014, .3, 1.)
def steps(a, b, g, dt=.5):                                       # шаг колонны: много глухих шагов вразнобой
    t = a
    while t < b: [sfx('impact-light-firm', t + R.uniform(0, .10), g * R.uniform(.6, 1), .25, sp=R.uniform(.55, .8)) for _ in range(4)]; t += dt
steps(.05, s1('h1'), .040); steps(s0('e1'), s1('e1'), .034, .46)
P1(w['open'] - .05); stamp(w['trap']); P1(w['one'] - .1); sfx('whoosh-slow-hard', w['rew'] - .1, .07)
for i in range(12): sfx('impact-medium-firm', at('h2', .32 + .055 * i), .045, sp=1.3 - .05 * i)
for i in range(7): sfx('impact-deep-firm', at('s1', .06 + .12 * i), .045, .4, sp=1.15 + .05 * (i % 3))        # лопаты
P1(w['rock'] - .1); P1(w['clay'])
for i in range(13): sfx('impact-medium-firm' if i % 3 else 'impact-heavy-firm', at('s2', .05 + .07 * i), .055, sp=R.uniform(.8, 1.05))
P1(w['skin'] - .1); P1(w['core'] - .1); P1(w['three'] - .1); stamp(w['deaf'] + .2)
for q in (.04, .36, .66): sfx('oc-WOODFric_CreaksCreepy_OS_01', at('k1', q), .026, 1.7)
for i in range(int((s1('k1') - s0('k1')) / .42)): sfx('impact-light-firm', s0('k1') + .1 + i * .42, .035, .2, sp=.7)
P1(w['two'] - .1); P1(w['ham']); P1(w['half'] - .1)
for i in range(9): sfx('impact-deep-firm', at('v1', .12 + .09 * i), .05, .6, sp=.85 + .03 * i)
sfx('notification-error-clear', w['ring'], .04); P1(w['snail'] - .1)
sfx('whoosh-slow-soft', s0('v2'), .05); P1(w['km'] - .1); P1(w['look']); P1(w['skew'] - .1)
hit = at('t1', .52); sfx('whoosh-fast-soft', hit - .5, .05); sfx('impact-heavy-firm', hit, .13); sfx('impact-deep-firm', hit, .10); [sfx('impact-light-firm', hit + .12 + .09 * i, .05, sp=1.2 + .1 * i) for i in range(5)]; stamp(w['guest'] + .1)
P1(w['hide'] - .15); P1(w['shoot'] - .15); [sfx('whoosh-fast-soft', at('z1', .55 + .06 * i), .045, .5, sp=1.5 + .05 * i) for i in range(6)]; stamp(w['once'])
[P1(w[q]) for q in ('well', 'store', 'roof')]; P1(w['siege'] + .8); P1(w['count'] - .1); stamp(w['home']); P1(s0('q1') + .15); [P1(w['you'] + i * .16) for i in range(4)]
# музыка: стройка — лютня, армия — барабаны
def mus(f, a, b, g, ss=0, fa=.3, fb=.8): x = load(f'{P}/assets/mus/{f}', ss, b - a); put(mu, fade(x, fa, fb) * (g / lufs(x)), a)
mus('drums.mp3', 0, w['rew'], .055, 8, .03, .5); mus('lute.mp3', w['rew'] + .3, s0('e1') + .3, .038, 2, .6, .9); mus('drums.mp3', s0('e1') - .2, D, .045, 30, .4, 1.4)
e = np.abs(vo).max(1); k = int(.12 * SR); e = np.convolve(np.pad(e, k)[::48], np.ones(k // 24) / (k // 24), 'same'); e = np.interp(np.arange(N), (np.arange(len(e)) * 48) - k, e); duck = 1 - .45 * np.clip(e / .05, 0, 1); m = vo + (mu + fx * .8) * duck[:, None] * .9
import wave; m = np.clip(m / max(1, np.abs(m).max() / .97), -1, 1); os.makedirs(f'{P}/render', exist_ok=True); o = wave.open(f'{P}/render/mix.wav', 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((m * 32767).astype('<i2').tobytes()); o.close(); print('звук', round(D, 1), 'с')
