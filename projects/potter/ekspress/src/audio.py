"""«Экспресс»: голос + музыка (Kevin MacLeod, CC BY 4.0) + море и редкие звуки. python3 audio.py → render/mix.wav"""
import json, math, os, subprocess, sys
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
for k in V: x = load(f'{P}/assets/vo/v4/z_{k}.wav'); put(vo, x * (.17 / lufs(x)), V[k][0])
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
LES = 'oc-WINDVege_LightWindTreesBirds_LOOP_01'
for id_, lev, names in ((LES, .012, 'hp-gl-01 m0 most m4 opal svod a-most1 a-most2 a-most3 a-loshad a-gotlend1 goatland st1 st2 st3 f-hogsmid sentpankras v7 gos2 pus kol dug2 dolp yama opor a-most3 most-jac uamh4'), (VETER, .010, 'a-svalka5 wo-h4 wo-yard a-olton1 sverlo v9 f-volan'), (DOZHD, .014, 'f-dozhd f-dozhd3 f-dementor kupd'), (ZAL, .008, 'v8 m12 hp-hog-03')):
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
def ryad(f, *T): return lambda a: f(a + T[0])                                              # один удар на план: звуков ≤ 25 в минуту
# паровоз: «чух» — короткий выдох пара, гудок — три чистых тона с шипением (готовых звуков в библиотеках нет)
def shum_(d, lo, hi): k = int(d * SR); f = np.fft.rfft(R.randn(k)); q = np.fft.rfftfreq(k, 1 / SR); f *= np.exp(-(np.log(np.maximum(q, 1) / math.sqrt(lo * hi)) / math.log(hi / lo) * 1.9) ** 2); x = np.fft.irfft(f, k).astype('f4'); return x / np.abs(x).max()
def chuh(t, lev=.05, sil=1.): d = .30; x = shum_(d, 130, 1500) + .35 * shum_(d, 1500, 6000); u = np.linspace(0, 1, len(x)); x = x * np.minimum(1, u / .035) * np.exp(-u * 5.5); x = np.stack([x, np.roll(x, 37)], 1).astype('f4'); put(fx, x * (lev * sil / lufs(x)), t)
def chuhi(a, b, per=.30, lev=.040, razgon=0.):                                      # ряд выдохов, каждый четвёртый сильнее; razgon — ускорение к концу
    t, n = a + .05, 0
    while t < b - .1: chuh(t, lev, 1.25 if n % 4 == 0 else .9); u = (t - a) / (b - a); t += per * (1 + razgon * (1 - u)); n += 1
    ZV.append((round(a, 2), 'poezd'))
def gudok(t, d=1.0, lev=.035): k = int(d * SR); s = np.arange(k) / SR; v = 1 + .004 * np.sin(2 * np.pi * 5.5 * s); x = sum(g * np.sin(2 * np.pi * f * np.cumsum(v) / SR) for f, g in ((466, 1), (587, .8), (698, .7), (932, .25), (1174, .2))) + .5 * shum_(d, 900, 4000); e = np.minimum(1, s / .07) * np.minimum(1, (d - s) / .22); x = np.stack([x * e, np.roll(x * e, 300)], 1).astype('f4'); put(fx, x * (lev / lufs(x)), t); ZV.append((round(t, 2), 'gudok'))
par = lambda t, lev=.03, d=1.2: z('bsb-steam-hiss', t, lev, d, b=.5)
PL = {'v9': lambda a: (z('bsb-heavy-chain', a + .15, .022, .9), z('cinematic-slam-big', a + .9, .045, 1.3, b=.7)), 'v5': ryad(der, .3, .9), 'v8': lambda a: z(BUM, a + .4, .035, .5, sp=.6), 'dugi': lambda a: [mol(a + x, .016, .8) for x in (.25, .85, 1.45, 2.05)], 'v7': ryad(kam, .35, 1.), 'e3': lambda a: (mol(a + .2, .018, .8), z(BUM, a + .7, .05, .6, sp=.6)), 'koleso': lambda a: z('impact-medium-firm', a + .2, .03, .5, sp=.7), 'e7': lambda a: par(a + .3, .022), 'topka': lambda a: z('foley-fabric-touch', a + .3, .03, .27, sp=.6),
      'b1': lambda a: z('oc-CHAINMvmt_ChainsCreepy_OS_01', a + .2, .016, 1.2, b=.4), 'b2': lambda a: [mol(a + x, .018, 1.1) for x in (.3, .8)], 'b6': lambda a: shl(a + .4), 'zub': lambda a: pl_(a + .5), 'sverlo': lambda a: [mol(a + x, .016, 1.3) for x in (.2, .45, .7, .95, 1.2, 1.45)], 'opal': ryad(der, .3, .7, 1.1), 'svod': ryad(kam, .4, 1.1), 'm12': lambda a: (z(BUM, a + .25, .05, .7, sp=.5), z('oc-VOXWhsp_WhispersCreepy_OS_01', a + .6, .010, 1.2, b=.6)), 'st1': ryad(kam, .4, 1.2), 'gost': lambda a: z('foley-paper-slide', a + .6, .024, .4), 'kupe': lambda a: z('foley-paper-touch', a + .5, .022, .3),
      'pus': ryad(der, .3, .8), 'kol': lambda a: [mol(a + x, .015, .9) for x in (.2, .6, 1.0, 1.4)], 'dug2': lambda a: [mol(a + x, .016, .8) for x in (.25, .85, 1.45, 2.05)], 'tetiva': lambda a: z('oc-CHAINMvmt_ChainsCreepy_OS_01', a + .3, .012, 1.0, b=.4), 'okn': ryad(kam, .2, .6), 'gos2': ryad(kam, .35, 1.), 'ram': lambda a: (mol(a + .2, .018, .8), z(BUM, a + .7, .05, .6, sp=.6)), 'kotl': lambda a: (z('bsb-heavy-chain', a + .1, .020, .9), z(BUM, a + 1.0, .05, .6, sp=.5)), 'yama': ryad(der, .2, .7, 1.2), 'opor': ryad(der, .3, .7, 1.1),
      'kg0': lambda a: (z('foley-paper-touch', a + .1, .028, .3), z('foley-paper-slide', a + .45, .026, .5))}
_pr = {}
for n, q in enumerate(K):
    if q['src'][:3] == '3d:' and pl(q) in PL and q['a'] - _pr.get(pl(q), -99) > 6: PL[pl(q)](q['a']); _pr[pl(q)] = q['a']
    if q['tr'] == 'whip': z('whoosh-fast-soft', q['a'] - .08, .016, .25)
for q in K:                                                                            # поезд слышно там, где он едет; огонь — где горит
    k = pl(q)
    if k in ('kg1', 'kg2', 'm0', 'truba', 'most', 'st3', 'f-anglia', 'f-anglia2') and not (k == 'truba' and q['i'] == 'e6'): chuhi(q['a'], q['b'], .27, .030 if k != 'truba' else .045)
    if k == 'e8': chuhi(q['a'], q['b'], .46, .040)
    if k in ('topka', 'h1', 'a-pozhar'): ogon(q['a'], q['b'], .014, 12)
chuhi(C('e6', 2)['a'], C('e6', 2)['b'], .5, .060, -.5); par(C('e1', 0)['a'] + .5, .035); gudok(C('e1', 0)['a'] + .15, 1.1, .034); gudok(C('m1', 0)['a'] + .1, .8, .028); gudok(C('g2', 0)['a'] + .15, .9, .022); gudok(ww('e6', 'ожил') - .1, .9, .028); gudok(ww('f2', 'ехать') - .3, .9, .024); par(C('h1', 2)['a'] + .05, .035); shur(C('m7', 0)['a'])
q = C('i1', 0)['a']; k_ = 2.8 / 2.4; [z('impact-light-hard', q + (o + .085 * i) * k_, .014, .12, sp=.75 + .04 * (i % 3)) for o in (.22, .62) for i in range(5)]
[z('foley-footstep-hard' if 'foley-footstep-hard' in PATH else 'impact-light-firm', C('h1', 0)['a'] + .15 + .19 * i, .020, .15, sp=.9) for i in range(8)]; z('whoosh-fast-soft', ww('h1', 'стену') + .05, .035, .3)
z('impact-deep-firm', ww('w8', 'навсегда'), .06, .8, sp=.7); z('whoosh-fast-soft', C('w9', 2)['a'] + .5, .035, .3); z('cinematic-slam-big', ww('e9', 'лом'), .055, 1.4, b=.8)
z('oc-VOXWhsp_WhispersCreepyReverb_OS_01', C('e8', 3)['a'] + .5, .018, 1.5, b=.6); grom(C('e8', 4)['a'], .8); z(BUM, ww('m3', 'раздробим') + .1, .07, .8, sp=.6); z('cinematic-slam-big', ww('m3', '«бомбарда'), .05, 1.2, b=.7); [kam(ww('q8', 'камень') + .1, .04)]
p_ = ww('q7', 'пишите') + .24; [z(('keyboard-letter-soft', 'keyboard-letter-medium', 'keyboard-letter-firm')[n % 3], p_ + n * .058, .020, .12) for n in range(17)]
M_ = [q for q in ZV if 'keyboard' not in q[1] and not C('i1', 0)['a'] <= q[0] <= C('i1', 0)['b']]; print('звуков', len(M_), 'в минуту', round(len(M_) / D * 60, 1)); import collections; print('частые', [(k, max(sum(1 for t, n in M_ if n == k and a <= t < a + 60) for a in range(0, int(D) - 59, 10))) for k, _ in collections.Counter(n for _, n in M_).most_common(5)])
def mus(f, a, b, g, ss=0, fa=.4, fb=1.): x = load(f'{P}/assets/mus/{f}.mp3', ss, b - a); put(mu, fade(x, fa, fb) * (g * 1.5 / lufs(x)), a)
MUS = [('Crossing_the_Chasm', 'h1', .030, 64), ('Folk_Round', 'i1', .030, 40), ('Sugar_Plum_Fairy', 'a1', .025, 8), ('Through_the_Woods', 'w1', .026, 14), ('Pippin_the_Hunchback', 'w4', .025, 10), ('Fantasy_Overture', 'w7', .026, 60),
       ('Crossing_the_Chasm', 'e1', .028, 20), ('Achaidh_Cheide', 'e2', .026, 40), ('Magic_Forest', 'e8', .024, 20), ('Night_Vigil', 'e9', .025, 6), ('Skye_Cuillin', 'm1', .025, 10), ('Celtic_Impulse', 'm3', .025, 30), ('Thatched_Villagers', 'm6', .025, 44),
       ('Aquarium', 'm8', .024, 8), ('Folk_Round', 'g1', .025, 10), ('Fantasy_Overture', 'f1', .027, 92), ('Celtic_Impulse', 'q8', .026, 8)]
for n, (f, i, g, ss) in enumerate(MUS): a = max(0, C(i, 0)['a'] - .15 * (n > 0)); b = C(MUS[n + 1][1], 0)['a'] + .5 if n + 1 < len(MUS) else D; mus(f, a, b, g, ss, .05 if n == 0 else .3, .9)
e = np.abs(vo).max(1); k = int(.12 * SR); e = np.convolve(np.pad(e, k)[::48], np.ones(k // 24) / (k // 24), 'same'); e = np.interp(np.arange(N), (np.arange(len(e)) * 48) - k, e); duck = 1 - .74 * np.clip(e / .05, 0, 1); bg = (mu + fx * .8) * duck[:, None] * .9
h = SR // 100; rr = lambda x: np.sqrt(np.convolve((x[:N // h * h] ** 2).mean(1).reshape(-1, h).mean(1), np.ones(25) / 25, 'same')) + 1e-6; ev, eb = rr(vo), rr(bg)      # голос всегда громче фона хотя бы на 6 дБ
g = np.where(ev > .02, np.minimum(1, ev * .5 / eb), 1); g = np.convolve(np.pad(np.array([g[max(0, i - 4):i + 5].min() for i in range(len(g))]), 6, 'edge'), np.ones(13) / 13, 'valid'); bg *= np.interp(np.arange(N), np.arange(len(g)) * h + h / 2, g)[:, None]
L_ = [(20 * np.log10(ev[i] / eb[i] / g[i]), i / 100) for i in range(0, len(ev), 25) if ev[i] > .03]; print('голос над фоном, дБ: медиана', round(sorted(L_)[len(L_) // 2][0], 1), 'худшие', [(round(float(a), 1), b) for a, b in sorted(L_)[:4]]); m = vo + bg
import wave; m = np.clip(m / max(1, np.abs(m).max() / .97), -1, 1); os.makedirs(f'{P}/render', exist_ok=True); o = wave.open(f'{P}/render/mix.wav', 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((m * 32767).astype('<i2').tobytes()); o.close(); print('звук', round(D, 1), 'с')
