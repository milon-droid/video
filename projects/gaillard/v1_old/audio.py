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
# места
bed('bsb-wind-strong-outside', 0, s1('i1'), .014, .05); bed('oc-AMBForst_ForestBirds_OS_01', s0('b0'), s1('b4'), .012); bed('oc-WATRFlow_River_LOOP_01', s0('i1'), s1('i1'), .012); bed('bsb-wind-strong-outside', s0('b5'), s1('d3'), .010); bed('bsb-wind-strong-outside', s0('a1'), s1('s1'), .014); bed('bsb-wind-strong-outside', s0('s2'), D, .010, .3, 1.)
def steps(a, b, g, dt=.5):                                       # шаг колонны: много глухих шагов вразнобой
    t = a
    while t < b: [sfx('impact-light-firm', t + R.uniform(0, .10), g * R.uniform(.6, 1), .25, sp=R.uniform(.55, .8)) for _ in range(4)]; t += dt
steps(.05, s1('h1'), .040); steps(s0('s3'), s1('s3'), .022, .6)
[P1(w['tri'] - .15 + i * .22) for i in range(3)]; sfx('whoosh-slow-soft', w['m50'] - .1, .045); stamp(w['y98'] - .05); P1(w['tri2']); stamp(w['vz'] - .05); P1(s0('i1') + .15); P1(w['rich'] - .1); P1(w['ska'] - .1); P1(w['rvy'] - .1)
sfx('whoosh-slow-hard', s0('i1') - .1, .05)
for i in range(5): sfx('impact-deep-firm', at('b0', .2 + .15 * i), .045, .5, sp=.8 + .05 * i)
for i in range(6): sfx('impact-medium-firm', at('b1', .08 + .15 * i), .05, .3, sp=1.35 + .06 * (i % 3))
for i in range(9): sfx('impact-light-hard' if 'impact-light-hard' in PATH else 'impact-medium-firm', at('b2', .05 + .1 * i), .045, .3, sp=1.5 + .1 * (i % 3))
[sfx('writing-pencil-write', w[q], .040, .6) for q in ('kam', 'kuz', 'vod', 'ohr')]
for i in range(11): sfx('impact-medium-firm' if i % 3 else 'impact-heavy-firm', at('b3', .06 + .08 * i), .055, sp=R.uniform(.8, 1.05))
P1(w['kor'] - .1); P1(w['sch'] - .1)
for q in (.04, .5): sfx('oc-WOODFric_CreaksCreepy_OS_01', at('b4', q), .028, 1.8)
P1(w['mot'] - .1); P1(w['hom'] - .1)
for i in range(8): sfx('impact-deep-firm', at('b5', .08 + .10 * i), .05, .6, sp=.85 + .03 * i)
P1(w['ten'] - .2); P1(w['two'] - .1); P1(w['pot'] - .1); P1(w['pot'] + .4)
sfx('cinematic-thunder-big', s0('b6') - .05, .10); n = int((s1('b6') - s0('b6')) * SR); r = R.randn(n, 2).astype('f4'); r[1:] = r[1:] * .6 + r[:-1] * .4; put(fx, fade(r, .1, .3) * .014, s0('b6')); P1(w['pan']); stamp(w['rab'] - .05)
[P1(w['dv'] - .1 + i * .3) for i in range(3)]; sfx('whoosh-fast-soft', w['pot2'], .05); stamp(w['zn'])
hit = at('d2', .55); sfx('whoosh-fast-soft', hit - .45, .05); sfx('impact-heavy-firm', hit, .13); sfx('impact-deep-firm', hit, .10); P1(w['vol'] - .1); [sfx('whoosh-fast-soft', w['luch'] + i * .07, .030, .4, sp=1.5 + .06 * i) for i in range(5)]
P1(w['nav'] - .1); [sfx('impact-medium-firm', at('d3', .55 + .08 * i), .05, sp=.8 + .06 * i) for i in range(5)]; stamp(w['sv'])
P1(w['tit'] - .15); P1(w['lop'] - .15); [sfx('impact-deep-firm', at('a1', .1 + .2 * i), .04, .4, sp=1.2) for i in range(4)]
P1(s0('s1') + .1); fall = at('s1', .50); sfx('cinematic-thunder-massive', fall, .085); sfx('impact-heavy-firm', fall + .05, .11, sp=.7); [sfx('impact-heavy-firm', fall + .15 + .13 * i, .045, sp=R.uniform(.7, 1.)) for i in range(6)]; stamp(w['m1'])
[sfx('impact-light-firm', at('s2', .1 + .16 * i), .030, .2, sp=1.1) for i in range(5)]; P1(w['cha'] - .1); P1(w['leg']); sfx('oc-WOODFric_CreaksCreepy_OS_01', w['most'] - .5, .035, 1.); sfx('impact-heavy-firm', w['most'] + .35, .10, sp=.8); stamp(w['most'])
stamp(w['vor']); sfx('impact-deep-firm', w['vor'] - .05, .11, sp=.7); P1(w['dat'] - .1); P1(w['ost'] - .2)
P1(s0('q1') + .15); stamp(w['dok']); [P1(w['sov'] - .1 + i * .2) for i in range(3)]
def mus(f, a, b, g, ss=0, fa=.3, fb=.8): x = load(f'{P}/assets/mus/{f}', ss, b - a); put(mu, fade(x, fa, fb) * (g / lufs(x)), a)
mus('drums.mp3', 0, s0('i1') + .3, .055, 8, .03, .5); mus('lute.mp3', s0('i1') + .1, s0('a1') + .2, .036, 2, .6, .7); mus('drums.mp3', s0('a1') - .1, D, .048, 30, .3, 1.4)
e = np.abs(vo).max(1); k = int(.12 * SR); e = np.convolve(np.pad(e, k)[::48], np.ones(k // 24) / (k // 24), 'same'); e = np.interp(np.arange(N), (np.arange(len(e)) * 48) - k, e); duck = 1 - .74 * np.clip(e / .05, 0, 1); m = vo + (mu + fx * .8) * duck[:, None] * .9
import wave; m = np.clip(m / max(1, np.abs(m).max() / .97), -1, 1); os.makedirs(f'{P}/render', exist_ok=True); o = wave.open(f'{P}/render/mix.wav', 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((m * 32767).astype('<i2').tobytes()); o.close(); print('звук', round(D, 1), 'с')
