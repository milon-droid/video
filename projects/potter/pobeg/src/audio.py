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
for k in V: x = load(f'{P}/assets/vo/v3/z_{k}.wav'); put(vo, x * (.17 / lufs(x)), V[k][0])
R = np.random.RandomState(4); K = T['cuts']; W_ = T['W']
def ogon(a, b, g, n=14):                                         # огонь: низкий гул и треск
    k = int((b - a) * SR); r = R.randn(k).astype('f4'); f = np.fft.rfft(r); q = np.fft.rfftfreq(k, 1 / SR); f *= (q > 60) / (1 + (q / 420) ** 1.6); r = np.fft.irfft(f, k).astype('f4'); r *= 1 + .35 * np.interp(np.arange(k), np.linspace(0, k, max(int((b - a) * 7), 3)), R.randn(max(int((b - a) * 7), 3))); r = np.stack([r, np.roll(r, 300)], 1); put(fx, fade(r * (g / lufs(r)), .3, .4), a)
    for _ in range(int((b - a) * n)): m = int(SR * R.uniform(.002, .009)); x = R.randn(m, 2).astype('f4') * np.exp(-np.linspace(0, 6, m))[:, None]; put(fx, x * g * R.uniform(.6, 2.4), R.uniform(a, b))

def C(i, n): return [q for q in K if q['i'] == i][n]
def ww(i, k, n=0): return [t for s, t in W_[i] if s.startswith(k)][n]
def pl(q): return q['src'].split(':')[1].split('@')[0].rsplit('/')[-1].split('.')[0]                       # имя плана или картинки
MORE, VETER, PTICY, DOZHD, ZAL = 'oc-WATRWave_OceanWaves_LOOP_01', 'bsb-wind-strong-outside', 'oc-WINDVege_LightWindTreesBirds_LOOP_01', 'oc-RAINInt_ForestCabinRain_LOOP_01', 'bsb-wind-whistle-chimney'
CAR = 'oc-VEHCar_CarEngineSlow_LOOP_01'; SNEG = 'bsb-snow-footsteps-loop'
FON = {}
for id_, lev, names in ((MORE, .017, 'h1 h1b t5 m3 g1 g2 g3b mn mf droits2 ks-066 shtorm2 shtorm3 shtorm4 dshtorm ks-060 l1 u1 m-mayak-r ks-048'), (MORE, .011, 't6 m2 m4 m5a m6 m7 k3 u2 u3 u4 kp kadg_lodki dkadg dnebo ks-085 dkrest m1 f1-hizhina|m-mayak droits1'), (VETER, .010, 's6 kc tuman dudar bolota sr-doroga dursli-krik traktir'), (PTICY, .008, 's1 s2 s3 s4 c1 c2 c3 c4 c5 kb kadg_vozd m-kadzhvit solom'), (DOZHD, .012, 's4b u7'), (ZAL, .009, 's7 kt0 u5 u6 ps-tort'), (CAR, .022, 'd1a d1b d1c o1 kt1')):
    for x in names.split(): FON[x] = (id_, lev)
i = 0
while i < len(K):                                                                      # места: тихий фон под голосом
    j = i; q = FON.get(pl(K[i]))
    while j + 1 < len(K) and q and FON.get(pl(K[j + 1])) == q: j += 1
    if q: bed(q[0], K[i]['a'], K[j]['b'] + .2, q[1], .3, .35)
    i = j + 1
ZV = []
def z(id_, t, lev, d=.6, **k): assert d <= 1.7, id_; ZV.append((round(t, 2), id_)); sfx(id_, t, lev, d=d, **k)
def grom(t, g=1.): z('cinematic-thunder-big', t, .075 * g, 1.6, b=.9)
AN = 'oc-METLImpt_HammerAnvil_OS_01'; BUM = 'impact-heavy-firm'
def kam(t, g=.050): z(BUM, t + .01, g, .4, sp=.7)                      # камень лёг
def mol(t, g=.013, s=1.2): z(AN, t, g, .22, sp=s)
def shur(t, g=.020): z('foley-paper-touch', t, g, .3); z('foley-paper-slide', t + .18, g * .9, .4)                    # письмо
def der(t, g=.026): z('impact-light-firm', t, g, .12, sp=.8)                                                           # колышек, рейка
def pl_(t, g=.020): z('props-splash', t, g, .6)
def shl(t, g=.018): z('foley-fabric-touch', t, g, .27, sp=.8); z('foley-paper-slide', t + .05, g * .6, .4, sp=.75)      # солома, глина
def skr(t, n=1, g=.024, d=1.2): z(f'oc-WOODFric_CreaksCreepy_OS_0{n}', t, g, d, b=.4)
def ryad(f, *T): return lambda a: f(a + T[0])                                              # один удар на план: звуков ≤ 25 в минуту
PL = {'h1': lambda a: grom(a + .45), 'h1b': lambda a: (z('cinematic-slam-big', a + .35, .06, 1.6, b=.8), skr(a + .5, 1)), 's1': lambda a: kam(a + .7), 's2': ryad(kam, .35, 1.2), 's3': lambda a: (skr(a + .1, 2, .020, .9), kam(a + .8, .032)), 's4': ryad(der, .3, .75, 1.2), 's4b': lambda a: (der(a + .35, .034), z('props-drip', a + .9, .014, 1.)), 's6': lambda a: z('bsb-snow-steps-quick', a + .15, .018, 1.4), 's7': lambda a: skr(a + .1, 1, .030, 1.4),
      'c1': ryad(kam, .4, 1.1), 'c2': ryad(pl_, .2, .8), 'c3': ryad(shl, .3, 1.), 'c4': ryad(shl, .25, .9), 'c5': ryad(shl, .3, .9), 'kc': lambda a: z('oc-CHAINMvmt_ChainsCreepy_OS_01', a + .1, .026, 1.4, b=.4), 'k3': lambda a: z('oc-BOATRow_RowboatOarRowing_OS_02', a + .2, .028, 1.5, b=.4), 'u2': lambda a: [mol(a + x, .013, .95) for x in (.3, .95)], 'u3': lambda a: (kam(a + .5), mol(a + 1.05)), 'u4': ryad(shl, .2, 1.),
      't5': lambda a: skr(a + .3, 2, .024, 1.3), 'm3': lambda a: grom(a + .5, .8), 'g1': lambda a: z('oc-WOODFric_CreaksCreepyReverb_OS_01', a + .5, .022, 1.6, b=.6), 'g3b': lambda a: z('oc-BOATRow_RowboatOarRowing_OS_04', a + .1, .026, .8, b=.3), 'l1': lambda a: pl_(a + .3, .026), 'u7': lambda a: shl(a + .5, .024), 'u6': lambda a: z('foley-glass-touch', a + .4, .020, .4), 'm4': lambda a: z('foley-glass-touch', a + .2, .022, .4, sp=.8), 'mn': lambda a: grom(a + .3, .6), 'd1c': lambda a: z('whoosh-medium-hard', a + .6, .022, .5), 'mf': lambda a: pl_(a + .3)}
_pr = {}
for n, q in enumerate(K):                                                             # у каждого плана свой звук; на переходах — взмах
    if q['src'][:3] == '3d:' and pl(q) in PL and q['a'] - _pr.get(pl(q), -99) > 6: PL[pl(q)](q['a']); _pr[pl(q)] = q['a']
    if q['tr'] == 'whip': z('whoosh-fast-soft', q['a'] - .08, .016, .25)
for i, n in (('s8', 0), ('s9', 0), ('kub', 0)):                                       # огонь: везде, где он горит
    L_ = [q for q in K if pl(q) == i]
    for q in L_: ogon(q['a'], q['b'], .009 if i != 'kub' else .013, 9)
q = C('i1', 0)['a']; k_ = 2.8 / 2.4; [z('impact-light-hard', q + (o + .085 * i) * k_, .014, .12, sp=.75 + .04 * (i % 3)) for o in (.22, .62) for i in range(5)]
[shur(C('p1', n)['a'] + .15) for n in range(3)]; z('bsb-bird-wings-flight', C('p2', 0)['a'] + .2, .020, .7); shur(ww('p2', 'порезался'), .024); shur(ww('w15', 'письма')); shur(ww('k10', 'письма') + .2); shur(ww('e1', 'письмо'), .026)
[kam(ww('p3', 'построим') + x, .045) for x in (0, .3, .6)]; z('oc-VOXWhsp_WhispersCreepyReverb_OS_01', ww('h3', 'голос'), .016, 1.4, b=.6); z('oc-VOXWhsp_WhispersCreepy_OS_01', ww('m4', 'анку'), .016, 1.3, b=.6)
z('cinematic-slam-big', ww('w2', 'мёртвый') - .05, .050, 1.5, b=.8); z('bsb-heavy-chain', ww('k9', 'цепями') - .1, .024, 1.); z('impact-deep-firm', ww('g3', 'выбил') + .15, .11, 1., sp=.7); z('cinematic-slam-big', ww('g3', 'выбил') + .16, .06, 1.6, b=.8)
grom(ww('m14', 'ураган'), .7); z('oc-WOODFric_CreaksCreepyReverb_OS_02', ww('m16', 'камень'), .024, 1.6, b=.6)
[(z(BUM, ww('g2', 'бум', n), .13, .8, sp=.62), z('impact-deep-firm', ww('g2', 'бум', n) + .01, .09, .7, sp=.7)) for n in (0, 1)]
[z('impact-medium-firm', C('e1', n)['a'] + .05, .034, .4, sp=.8) for n in (0, 1, 2)]; [kam(ww('q8', 'камень') + .1, .04)]
p_ = ww('q7', 'пишите') + .24; [z(('keyboard-letter-soft', 'keyboard-letter-medium', 'keyboard-letter-firm')[n % 3], p_ + n * .058, .020, .12) for n in range(17)]
M_ = [q for q in ZV if 'keyboard' not in q[1] and not C('i1', 0)['a'] <= q[0] <= C('i1', 0)['b']]; print('звуков', len(M_), 'в минуту', round(len(M_) / D * 60, 1)); import collections; print('частые', [(k, max(sum(1 for t, n in M_ if n == k and a <= t < a + 60) for a in range(0, int(D) - 59, 10))) for k, _ in collections.Counter(n for _, n in M_).most_common(5)])
def mus(f, a, b, g, ss=0, fa=.4, fb=1.): x = load(f'{P}/assets/mus/{f}.mp3', ss, b - a); put(mu, fade(x, fa, fb) * (g * 1.5 / lufs(x)), a)
MUS = [('Crossing_the_Chasm', 'h1', .030, 64), ('Folk_Round', 'i1', .030, 40), ('Sugar_Plum_Fairy', 'p1', .025, 8), ('Through_the_Woods', 'p3', .026, 14),      # хук · заставка · письма · погоня
       ('Night_Vigil', 'w1', .025, 70), ('Thatched_Villagers', 'w5', .025, 44), ('Pippin_the_Hunchback', 'w11', .025, 10), ('Through_the_Woods', 'w14', .026, 40),  # папаша · стройка трактира · очаг · снег и погоня
       ('Skye_Cuillin', 'k1', .025, 10), ('Folk_Round', 'k4', .025, 70), ('Crossing_the_Chasm', 'k9', .027, 20),                                                      # рыбаки · стройка дома · в море
       ('Aquarium', 'm1', .024, 8), ('Achaidh_Cheide', 'm5', .026, 40), ('Magic_Forest', 'm9', .024, 20), ('The_Snow_Queen', 'm11', .024, 32),                         # маяк · стройка · внутри · голос
       ('Danse_Macabre', 'g1', .025, 0), ('Fantasy_Overture', 'g3', .027, 92), ('Celtic_Impulse', 'q8', .026, 8)]                                                    # полночь · великан · призыв
for n, (f, i, g, ss) in enumerate(MUS): a = max(0, C(i, 0)['a'] - .15 * (n > 0)); b = C(MUS[n + 1][1], 0)['a'] + .5 if n + 1 < len(MUS) else D; mus(f, a, b, g, ss, .05 if n == 0 else .3, .9)
e = np.abs(vo).max(1); k = int(.12 * SR); e = np.convolve(np.pad(e, k)[::48], np.ones(k // 24) / (k // 24), 'same'); e = np.interp(np.arange(N), (np.arange(len(e)) * 48) - k, e); duck = 1 - .74 * np.clip(e / .05, 0, 1); bg = (mu + fx * .8) * duck[:, None] * .9
h = SR // 100; rr = lambda x: np.sqrt(np.convolve((x[:N // h * h] ** 2).mean(1).reshape(-1, h).mean(1), np.ones(25) / 25, 'same')) + 1e-6; ev, eb = rr(vo), rr(bg)      # голос всегда громче фона хотя бы на 6 дБ
g = np.where(ev > .02, np.minimum(1, ev * .5 / eb), 1); g = np.convolve(np.pad(np.array([g[max(0, i - 4):i + 5].min() for i in range(len(g))]), 6, 'edge'), np.ones(13) / 13, 'valid'); bg *= np.interp(np.arange(N), np.arange(len(g)) * h + h / 2, g)[:, None]
L_ = [(20 * np.log10(ev[i] / eb[i] / g[i]), i / 100) for i in range(0, len(ev), 25) if ev[i] > .03]; print('голос над фоном, дБ: медиана', round(sorted(L_)[len(L_) // 2][0], 1), 'худшие', [(round(float(a), 1), b) for a, b in sorted(L_)[:4]]); m = vo + bg
import wave; m = np.clip(m / max(1, np.abs(m).max() / .97), -1, 1); os.makedirs(f'{P}/render', exist_ok=True); o = wave.open(f'{P}/render/mix.wav', 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((m * 32767).astype('<i2').tobytes()); o.close(); print('звук', round(D, 1), 'с')
