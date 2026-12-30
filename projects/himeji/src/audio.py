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
P1 = stamp = lambda *a: None                                     # окна и слова озвучивает журнал интерфейса (sobytia.json, конец файла)
# места
def steps(a, b, g, dt=.5):                                       # шаг колонны: много глухих шагов вразнобой
    t = a
    while t < b: [sfx('impact-light-firm', t + R.uniform(0, .10), g * R.uniform(.6, 1), .25, sp=R.uniform(.55, .8)) for _ in range(4)]; t += dt
def ogon(a, b, g, n=14):                                         # огонь: низкий гул и треск
    k = int((b - a) * SR); r = R.randn(k).astype('f4'); f = np.fft.rfft(r); q = np.fft.rfftfreq(k, 1 / SR); f *= (q > 60) / (1 + (q / 420) ** 1.6); r = np.fft.irfft(f, k).astype('f4'); r *= 1 + .35 * np.interp(np.arange(k), np.linspace(0, k, max(int((b - a) * 7), 3)), R.randn(max(int((b - a) * 7), 3))); r = np.stack([r, np.roll(r, 300)], 1); put(fx, fade(r * (g / lufs(r)), .3, .4), a)
    for _ in range(int((b - a) * n)): m = int(SR * R.uniform(.002, .009)); x = R.randn(m, 2).astype('f4') * np.exp(-np.linspace(0, 6, m))[:, None]; put(fx, x * g * R.uniform(.6, 2.4), R.uniform(a, b))
bed('bsb-wind-strong-outside', 0, s1('h2'), .012, .05); bed('oc-WINDVege_LightWindTreesBirds_LOOP_01', s0('m2'), s1('d2'), .010); bed('bsb-wind-strong-outside', s0('m1'), s1('m2'), .010); bed('oc-WATRFlow_River_LOOP_01', w['sen'] - .2, s1('m2'), .014)
hit = w['prob']; stamp(.35); sfx('bass-rumble-long', 1.5, .10, b=.8); sfx('boom-drop-strong', 1.9, .085, d=2.6, b=.8); sfx('bsb-steam-hiss', 2.1, .03, d=2.4, b=.9); [sfx('impact-heavy-firm', 1.62 + .1 * i, .10, sp=.55) for i in (0, 1)]; sfx('cinematic-thunder-massive', hit, .11); sfx('impact-heavy-firm', hit, .15, sp=.6); sfx('impact-deep-firm', hit + .04, .13, sp=.6); [sfx('impact-heavy-firm', hit + .12 + .10 * i, .06, sp=R.uniform(.6, 1.)) for i in range(7)]; [sfx(i, hit + .25 + .2 * j, .028) for j, i in enumerate(('oc-VOXScrm_FemaleScream_OS_01', 'oc-VOXScrm_MaleScream_OS_01'))]
sfx('whoosh-slow-soft', s0('h2'), .06); stamp(s0('h2') + .15); sfx('writing-pencil-write', s0('h2') + .5, .045, 1.4)
sfx('props-page-turn', s0('m1'), .06); sfx('whoosh-slow-hard', w['leti'], .055); P1(w['fr'] - .05, .07); sfx('whoosh-fast-soft', w['nor'] - .3, .05); P1(w['nor'] - .05, .07); sfx('whoosh-fast-soft', w['sen'] - .35, .05); sfx('whoosh-slow-soft', w['ska'] - .5, .05); sfx('impact-heavy-firm', w['ska'] + .2, .10); P1(w['ska'] + .22, .06)
stamp(s0('m2') + .1); sfx('foley-paper-slide', w['zak'] - .1, .05); sfx('money-coins-pour', w['t48'] - .1, .06, 1.6); P1(w['dva'] - .1); None
for u in (.17, .37, .55, .73): sfx('impact-heavy-firm', at('g1', u), .10, sp=.8); sfx('impact-deep-firm', at('g1', u), .07)
def kassa(t): sfx('money-coin-drop', t, .06); sfx('mechanical-shutter-heavy', t + .04, .035)
for i in range(3):                                                # кирки: удары совпадают с кадром (фаза .71 из 1.15 с)
    t = s0('b1') + ((.71 - i * .37) % 1) * 1.15
    while t < s1('b1'): sfx('oc-METLImpt_HammerAnvil_OS_01', t, .022, .25, sp=1.25 + .1 * i); sfx('impact-medium-firm', t, .050, .3, sp=1.2 + .1 * i); t += 1.15
P1(s0('b1') + .9); [sfx('impact-deep-firm', at('b0', .2 + .2 * i), .05, .5, sp=.8) for i in range(4)]
for i in range(12): sfx('impact-medium-firm' if i % 3 else 'impact-heavy-firm', at('b2', .05 + .078 * i), .050, sp=R.uniform(.8, 1.05))
[P1(w[k] - .08) for k in ('kam', 'sch', 'sno', 'sei')]
for q in (.04, .36, .68): sfx('oc-WOODFric_CreaksCreepy_OS_01', at('b3', q), .032, 1.8)
bed('bsb-heavy-chain', s0('b3'), s1('b3'), .012); P1(w['mot'] - .05); sfx('props-page-turn', 45.35, .06)
steps(s0('b4'), s1('b4'), .030, .34); stamp(w['des'] - .15)
sfx('props-page-turn', w['ani'] - .3, .07); [(sfx('writing-pencil-write', w[k] - .1, .05, .45), sfx('impact-deep-firm', w[k], .06, sp=.8 + .15 * i)) for i, k in enumerate(('mar', 'roz', 'sin'))]; sfx('impact-heavy-firm', w['pro'], .11, sp=.7); stamp(w['pro'] - .05)
hit = at('d2', .55); stamp(s0('d2') + .15); sfx('whoosh-fast-soft', hit - .45, .05); sfx('impact-heavy-firm', hit, .13); sfx('impact-deep-firm', hit, .10); P1(w['luch'] - .15); [sfx('whoosh-fast-soft', w['luch'] + i * .09, .030, .4, sp=1.5 + .06 * i) for i in range(4)]
sfx('cinematic-thunder-big', s0('r1') - .05, .12); bed('oc-RAINVege_ForestRain_LOOP_01', s0('r1'), s1('r1'), .034, .08, .3); bed('oc-RAIN_CityRain_LOOP_01', s0('r1'), s1('r1'), .020, .08, .3); sfx('foley-paper-slide', w['let'] - .9, .055); sfx('writing-pencil-write', w['let'], .05, .5)
[sfx('impact-deep-firm', at('b5', .02 + .11 * i), .06, .5, sp=.8 + .05 * i) for i in range(9)]; sfx('whoosh-slow-hard', s0('b5'), .05); [P1(at('b5', q)) for q in (.32, .68)]
sfx('bsb-door-creak-open', s0('pk') + .1, .05, 1.8); ogon(s0('pk') + .6, s1('pv'), .016, 9); [P1(w[k] - .1) for k in ('zah', 'ste', 'kamn', 'kro', 'vid')]; P1(s0('pv') + .3, .06); stamp(w['pog'] - .3)
bed('bsb-wind-strong-outside', s0('w1'), s1('w3'), .016); steps(s0('w1'), s1('w1'), .050, .42); sfx('oc-MUSCStngr_MarchingSnare_OS_01', s0('w1'), .040, 3.2); bed('oc-CLOTHFlp_FlagFlapping_LOOP_01', s0('w1'), s1('w1'), .014); sfx('oc-ANMLHors_HorseNeigh_OS_01', s0('w1') + 1.4, .030); stamp(w['y03'] - .05)
bed('bsb-wind-whistle-chimney', s0('w2'), s1('w2'), .022); ogon(s0('w2'), s1('w2'), .009, 6); bed('bsb-snow-footsteps-loop', s0('w2'), s0('w2') + 2.4, .016); P1(s0('w2') + .15); P1(w['tut'] - .1); sfx('impact-deep-firm', w['bol'], .09, sp=.7)
fall = at('w3', .50); sfx('cinematic-thunder-massive', fall, .085); sfx('impact-heavy-firm', fall + .05, .12, sp=.7); [sfx('impact-heavy-firm', fall + .15 + .13 * i, .045, sp=R.uniform(.7, 1.)) for i in range(6)]; stamp(w['ruh'])
bed('bsb-wind-from-inside', s0('w4'), s1('w4'), .014); [sfx('oc-CLOTHMvmt_MovementWithGear_OS_0%d' % (1 + i % 4), at('w4', .06 + .16 * i), .034, .7) for i in range(6)]; P1(w['kur'] - .05); P1(w['tua'] - .35)
ogon(s0('w5'), s1('w5'), .040, 26); [sfx('oc-VOXScrm_MaleScream_OS_02', s0('w5') + .5, .022), sfx('oc-WEAPSwrd_SwordClash_OS_01', at('w5', .45), .03), sfx('oc-WEAPSwrd_SwordClash_OS_01', at('w5', .75), .03, sp=1.1)]; stamp(at('w5', .5)); sfx('impact-heavy-firm', w['tre'], .13, sp=.65); stamp(w['tre'] + .05)
bed('bsb-wind-strong-outside', s0('q1'), D, .010, .3, 1.); [P1(s0('q1') + q) for q in (.15, .9)]; stamp(w['okno'] - .15); P1(w['gde'] - .1); P1(w['tut2'] - .1, .07); P1(w['mar2'] - .4, .07)
for z, t in sorted(json.load(open(f'{H}/sobytia.json')), key=lambda q: q[1]):     # каждое окно, слово, метка — свой звук
    if t > D - .3: continue
    if z == 'okno': sfx('whoosh-fast-soft', t - .06, .040, .4); sfx('pop-medium-in', t + .06, .060); sfx('pop-medium-in', t + .16, .030, sp=1.35)
    elif z == 'slovo': sfx('whoosh-slow-soft', t - .10, .045, .6); sfx('impact-deep-firm', t + .10, .085, sp=.85)
    elif z == 'metka': sfx('pop-medium-in', t, .050, sp=1.2)
    elif z == 'list': sfx('props-page-turn', t, .060); sfx('pop-medium-in', t + .1, .03)
    elif z == 'marker': sfx('writing-pencil-write', t, .045, .3)
    elif z == 'kassa': kassa(t)
    elif z == 'slom': sfx('impact-heavy-firm', t, .12, sp=1.25); sfx('impact-medium-firm', t + .05, .06, sp=.7)
def mus(f, a, b, g, ss=0, fa=.3, fb=.8): x = load(f'{P}/assets/mus/{f}', ss, b - a); put(mu, fade(x, fa, fb) * (g / lufs(x)), a)
mus('drums.mp3', 0, s0('m1') + .3, .052, 8, .03, .6); mus('lute.mp3', s0('m1') + .1, s0('r1') + .1, .034, 2, .5, .3); mus('drums.mp3', s0('r1'), s0('b5') + .2, .040, 60, .1, .4); mus('lute.mp3', s0('b5') + .1, s0('w1') + .1, .034, 40, .3, .5); mus('drums.mp3', s0('w1') - .1, D, .046, 30, .2, 1.4)
e = np.abs(vo).max(1); k = int(.12 * SR); e = np.convolve(np.pad(e, k)[::48], np.ones(k // 24) / (k // 24), 'same'); e = np.interp(np.arange(N), (np.arange(len(e)) * 48) - k, e); duck = 1 - .74 * np.clip(e / .05, 0, 1); bg = (mu + fx * .8) * duck[:, None] * .9
h = SR // 100; rr = lambda x: np.sqrt(np.convolve((x[:N // h * h] ** 2).mean(1).reshape(-1, h).mean(1), np.ones(25) / 25, 'same')) + 1e-6; ev, eb = rr(vo), rr(bg)      # голос всегда громче фона хотя бы на 6 дБ
g = np.where(ev > .02, np.minimum(1, ev * .5 / eb), 1); g = np.convolve(np.pad(np.array([g[max(0, i - 4):i + 5].min() for i in range(len(g))]), 6, 'edge'), np.ones(13) / 13, 'valid'); bg *= np.interp(np.arange(N), np.arange(len(g)) * h + h / 2, g)[:, None]
L_ = [(20 * np.log10(ev[i] / eb[i] / g[i]), i / 100) for i in range(0, len(ev), 25) if ev[i] > .03]; print('голос над фоном, дБ: медиана', round(sorted(L_)[len(L_) // 2][0], 1), 'худшие', [(round(float(a), 1), b) for a, b in sorted(L_)[:4]]); m = vo + bg
import wave; m = np.clip(m / max(1, np.abs(m).max() / .97), -1, 1); os.makedirs(f'{P}/render', exist_ok=True); o = wave.open(f'{P}/render/mix.wav', 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((m * 32767).astype('<i2').tobytes()); o.close(); print('звук', round(D, 1), 'с')
