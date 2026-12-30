"""«Побег»: голос + музыка (Kevin MacLeod, CC BY 4.0) + море и редкие звуки. python3 audio.py → render/mix.wav"""
import json, os, subprocess, sys
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; RT = P + '/../../..'; T = json.load(open(f'{H}/timeline.json')); S, V, D = T['shot'], T['vo'], T['dur']; SR = 48000; N = int((D + .1) * SR)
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
for k in V: x = load(f'{P}/assets/vo/v2/z_{k}.wav'); put(vo, x * (.17 / lufs(x)), V[k][0])
R = np.random.RandomState(4); K = T['cuts']; W_ = T['W']
def ogon(a, b, g, n=14):                                         # огонь: низкий гул и треск
    k = int((b - a) * SR); r = R.randn(k).astype('f4'); f = np.fft.rfft(r); q = np.fft.rfftfreq(k, 1 / SR); f *= (q > 60) / (1 + (q / 420) ** 1.6); r = np.fft.irfft(f, k).astype('f4'); r *= 1 + .35 * np.interp(np.arange(k), np.linspace(0, k, max(int((b - a) * 7), 3)), R.randn(max(int((b - a) * 7), 3))); r = np.stack([r, np.roll(r, 300)], 1); put(fx, fade(r * (g / lufs(r)), .3, .4), a)
    for _ in range(int((b - a) * n)): m = int(SR * R.uniform(.002, .009)); x = R.randn(m, 2).astype('f4') * np.exp(-np.linspace(0, 6, m))[:, None]; put(fx, x * g * R.uniform(.6, 2.4), R.uniform(a, b))

def C(i, n): return [q for q in K if q['i'] == i][n]
def ww(i, k, n=0): return [t for s, t in W_[i] if s.startswith(k)][n]
MORE, VETER, PTICY = 'oc-WATRWave_OceanWaves_LOOP_01', 'bsb-wind-strong-outside', 'oc-WINDVege_LightWindTreesBirds_LOOP_01'      # места: тихо, под голосом
FON = {'3d:' + k: (MORE, .017) for k in 'h1 k3 t4 m3 t5'.split()}; FON.update({'3d:' + k: (MORE, .010) for k in 't6 m2 m1 m4 m6 m7 g1'.split()}); FON.update({'3d:' + k: (PTICY, .008) for k in 'w3 w4'.split()})
FON.update({'img:assets/' + k + '.jpg': (MORE, .013) for k in 'kadry/ks-066 arhiv/shtorm2 arhiv/shtorm3 arhiv/shtorm4 kadry/dursli-krik kadry/m-mayak arhiv/dnebo kadry/ks-048 kadry/m-mayak-r kadry/ks-060'.split()}); FON['img:assets/arhiv/tuman.jpg'] = (VETER, .009)
FON.update({'3d:' + k: (MORE, .015) for k in 'h1b hz k2a k3b t1m t2b t3a g2n g3b'.split()}); FON.update({'3d:' + k: (MORE, .008) for k in 'm3a m5a m6b'.split()}); FON.update({'3d:' + k: (PTICY, .008) for k in 'w5a'.split()}); FON.update({'3d:' + k: (MORE, .012) for k in 'mf mn kp kb kn'.split()}); FON.update({'3d:' + k: (VETER, .011) for k in 'kc w1f'.split()}); FON.update({'3d:w2a': (VETER, .010), 'shir:assets/kadry/sr-doroga.jpg': (VETER, .010), 'para:f1-hizhina|m-mayak': (MORE, .013), 'img:assets/kadry/sr-bereg.jpg': (MORE, .009)})
i = 0
while i < len(K):
    j = i
    while j + 1 < len(K) and FON.get(K[i]['src']) and FON.get(K[j + 1]['src']) == FON.get(K[i]['src']): j += 1
    q = FON.get(K[i]['src'])
    if q: bed(q[0], K[i]['a'], K[j]['b'] + .2, q[1], .3, .35)
    i = j + 1
ZV = []
def z(id_, t, lev, d=.6, **k): assert d <= 1.7, id_; ZV.append((round(t, 2), id_)); sfx(id_, t, lev, d=d, **k)
def grom(t, g=1.): z('cinematic-thunder-big', t, .075 * g, 1.6, b=.9)
grom(C('h1', 0)['a'] + .75, 1.); z('oc-WOODFric_CreaksCreepy_OS_01', C('h1', 1)['a'] + .2, .022, 1.2, b=.3)
q = C('i1', 0)['a']; k_ = 2.8 / 2.4; [z('impact-light-hard', q + (.22 + .085 * i) * k_, .014, .12, sp=.75 + .04 * (i % 3)) for i in range(5)]; [z('impact-light-hard', q + (.62 + .085 * i) * k_, .014, .12, sp=.75 + .04 * (i % 3)) for i in range(5)]
AN = 'oc-METLImpt_HammerAnvil_OS_01'; BUM = 'impact-heavy-firm'; CAR = 'oc-VEHCar_CarEngineSlow_LOOP_01'; mol = lambda i, n, d=(.45, 1.07, 1.69), g=.012, s=1.2: [z(AN, C(i, n)['a'] + x, g, .22, sp=s) for x in d]; bum_ = lambda t, g=.08, s=.6: z(BUM, t, g, .9, sp=s)
def shur(t, g=.018): z('foley-paper-touch', t, g, .3); z('foley-paper-slide', t + .18, g * .9, .4)                                  # письмо: шорох бумаги
for i, n, d in (('p1', 0, .62), ('w6', 1, .15), ('g1', 3, .12)): shur(C(i, n)['a'] + d, .022)
z('bsb-bird-wings-flight', C('p2', 0)['a'] + .2, .020, .7); shur(C('p2', 1)['a'] + .2); z('impact-medium-firm', C('p1', 2)['a'] + .05, .030, .3)
q = C('p3', 0); bed(CAR, q['a'], C('p3', 2)['b'], .022, .15, .5); shur(q['a'] + .8); q = C('w1', 0); bed(CAR, q['a'], q['b'], .012, .4, .3); q = C('r1', 0); bed(CAR, q['a'], C('r1', 2)['b'], .024, .1, .4); shur(q['a'] + .5)
bum_(C('p4', 1)['a'] + .05, .06); mol('w2', 2, (.25, .85, 1.45), .013, 1.3); mol('w3', 0); bum_(C('w3', 1)['b'] - .25, .045)
q = C('w4', 1); ogon(q['a'], q['b'], .007, 8); [z('foley-glass-touch', q['a'] + .4 + .9 * u, .020, .4, sp=.9 + .1 * u) for u in range(2)]; z('oc-CREAHmn_GiantLaugh_OS_02', q['a'] + 1., .010, 1.3, sp=1.25, b=.5)
q = C('w5', 0); ogon(q['a'], q['b'], .009, 5); q = C('w5', 1); ogon(q['a'], C('w5', 2)['b'], .009, 10); [z(n, C('w6', 1)['a'] + d, .020, .5) for n, d in (('bsb-bird-wings-flight', .5), ('props-page-turn', 1.0))]
z('oc-METLImpt_HammerAnvil_OS_01', C('k2', 2)['a'] + .2, .014, .4, sp=.6); mol('k3', 0, (.5, 1.15, 1.8, 2.5), .012, 1.05); bum_(C('k3', 1)['b'] - .2, .045)
bum_(C('k4', 1)['a'] + .03, .085); z('oc-BOATRow_RowboatOarRowing_OS_02', C('k4', 2)['a'] + .2, .028, 1.5, b=.4); z('oc-BOATRow_RowboatOarRowing_OS_03', C('t1', 2)['a'] + .2, .028, 1.3, b=.4); z('bsb-bird-wings-flight', C('t1', 0)['a'] + .15, .018, .7)
bum_(C('m2', 0)['a'] + 1.0, .10, .55); z('oc-WOODFric_CreaksCreepy_OS_02', C('m2', 0)['a'] + 1.1, .028, 1.2, b=.5); z('oc-WOODFric_CreaksCreepyReverb_OS_01', C('m2', 1)['a'] + .5, .020, 1.6, b=.6)
mol('m3', 0, (.3, .8), .013); z('oc-WOODFric_CreaksCreepy_OS_01', C('m3', 1)['a'] + 1.6, .016, 1.2, b=.4); mol('m4', 0, (.3, .9, 1.4), .012, .95); bum_(C('m4', 2)['a'], .07); z(AN, C('m5', 2)['a'] + .3, .012, .22, sp=.9)
grom(C('g1', 0)['a'] + .1, .8); [(z(BUM, ww('g2', 'бум', n), .13, .8, sp=.62), z('impact-deep-firm', ww('g2', 'бум', n) + .01, .09, .7, sp=.7)) for n in (0, 1)]; z('oc-BOATRow_RowboatOarRowing_OS_04', C('g3', 0)['a'] + .1, .026, .8, b=.3)
[z('impact-medium-firm', C('e1', n)['a'] + .05, .034, .4, sp=.8) for n in (0, 1, 2)]; shur(C('e1', 3)['a'] + .2)
[z('impact-light-hard', T['vo']['q7'][0] + .16 + .34 * u, .020, .15, sp=1.2) for u in range(3)]
p_ = ww('q7', 'пишите') + .24; [z(('keyboard-letter-soft', 'keyboard-letter-medium', 'keyboard-letter-firm')[n % 3], p_ + n * .058, .020, .12) for n in range(17)]
print('звуков', len(ZV), 'в минуту', round(len(ZV) / D * 60, 1))
def mus(f, a, b, g, ss=0, fa=.4, fb=1.): x = load(f'{P}/assets/mus/{f}.mp3', ss, b - a); put(mu, fade(x, fa, fb) * (g * 1.5 / lufs(x)), a)
A = lambda i: V[i][0]
mus('Crossing_the_Chasm', 0, C('i1', 0)['a'] + .5, .030, 64, .05, .8)          # хук: шторм
mus('Folk_Round', C('i1', 0)['a'], A('p1') + .9, .030, 40, .1, 1.0)            # интро
mus('Sugar_Plum_Fairy', C('p1', 0)['a'] - .2, A('p3') + .3, .025, 8, .3, .6)     # письма: челеста, как в теме Букли
mus('Through_the_Woods', A('p3') - .1, A('w1') + .5, .026, 14, .2, 1.)         # погоня
mus('Thatched_Villagers', A('w1') - .1, A('w6') + .3, .025, 44, .5, .8)        # трактир
mus('Sugar_Plum_Fairy', A('w6') - .2, A('r1') + .2, .025, 22, .3, .4)          # письма догнали
mus('Through_the_Woods', A('r1') - .1, A('k1') + .3, .027, 40, .1, .8)         # погоня
mus('Skye_Cuillin', A('k1') - .3, A('t1') + .3, .025, 10, .6, 1.)              # рыбаки
mus('Night_Vigil', A('t1') - .3, A('m2') + .3, .026, 70, .5, 1.)               # море
mus('Aquarium', A('m2') - .2, A('m3') + .4, .024, 8, .5, .8)                   # чёрная лодка
mus('Achaidh_Cheide', A('m3') - .1, A('m6') + .3, .026, 40, .4, .9)            # стройка маяка
mus('The_Snow_Queen', A('m6') - .2, A('g1') + .2, .024, 32, .5, .8)            # скала кричит
mus('Danse_Macabre', A('g1') - .2, A('g3') + .1, .025, 0, .2, .4)              # полночь
mus('Fantasy_Overture', A('g3') - .1, A('q8') + .4, .027, 92, .2, 1.)          # великан, Хогвартс
mus('Celtic_Impulse', A('q8') - .2, D, .026, 8, .4, 1.2)                       # призыв
e = np.abs(vo).max(1); k = int(.12 * SR); e = np.convolve(np.pad(e, k)[::48], np.ones(k // 24) / (k // 24), 'same'); e = np.interp(np.arange(N), (np.arange(len(e)) * 48) - k, e); duck = 1 - .74 * np.clip(e / .05, 0, 1); bg = (mu + fx * .8) * duck[:, None] * .9
h = SR // 100; rr = lambda x: np.sqrt(np.convolve((x[:N // h * h] ** 2).mean(1).reshape(-1, h).mean(1), np.ones(25) / 25, 'same')) + 1e-6; ev, eb = rr(vo), rr(bg)      # голос всегда громче фона хотя бы на 6 дБ
g = np.where(ev > .02, np.minimum(1, ev * .5 / eb), 1); g = np.convolve(np.pad(np.array([g[max(0, i - 4):i + 5].min() for i in range(len(g))]), 6, 'edge'), np.ones(13) / 13, 'valid'); bg *= np.interp(np.arange(N), np.arange(len(g)) * h + h / 2, g)[:, None]
L_ = [(20 * np.log10(ev[i] / eb[i] / g[i]), i / 100) for i in range(0, len(ev), 25) if ev[i] > .03]; print('голос над фоном, дБ: медиана', round(sorted(L_)[len(L_) // 2][0], 1), 'худшие', [(round(float(a), 1), b) for a, b in sorted(L_)[:4]]); m = vo + bg
import wave; m = np.clip(m / max(1, np.abs(m).max() / .97), -1, 1); os.makedirs(f'{P}/render', exist_ok=True); o = wave.open(f'{P}/render/mix.wav', 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((m * 32767).astype('<i2').tobytes()); o.close(); print('звук', round(D, 1), 'с')
