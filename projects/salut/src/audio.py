"""«Салют»: голос + музыка (Kevin MacLeod, CC BY 4.0) + настоящий звук съёмок + редкие звуки. python3 audio.py → render/mix.wav"""
import json, math, os, subprocess, sys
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
for k in V: x = load(f'{P}/assets/vo/{T['ver']}/z_{k}.wav'); put(vo, x * (.17 / lufs(x)), V[k][0])
R = np.random.RandomState(4); K = T['cuts']; W_ = T['W']; PL, M = T['pl'], T['m']; DL = sys.argv[1]; ZV = []                # DL — папка с роликами авторов
import glob
RL = {k: glob.glob(f'{DL}/{k}*.mp4')[0] for k in ('Dau', 'Dgq', 'DU6')}
def ww(i, k, n=0): return [t for s, t in W_[i] if s.strip('«(').startswith(k)][n]
def z(id_, t, lev, d=.6, **k): assert d <= 1.7, id_; ZV.append((round(t, 2), id_)); sfx(id_, t, lev, d=d, **k)
def rol(k, ss, d, t, lev, a=.01, b=.25, sp=1., imya=None): x = load(RL[k], ss, d, sp); x = fade(x, a, b); put(fx, x * (lev / lufs(x)), t); ZV.append((round(t, 2), imya or k))          # настоящий звук съёмки
def vozduh(a, b, g): k = int((b - a) * SR); f = np.fft.rfft(R.randn(k)); q = np.fft.rfftfreq(k, 1 / SR); f *= np.exp(-(np.log(np.maximum(q, 1) / 420) / 1.1) ** 2); x = np.fft.irfft(f, k).astype('f4'); x = np.stack([x, np.roll(x, 900)], 1); put(fx, fade(x * (g / lufs(x)), .3, 1.2), a)
def shum_(d, lo, hi): k = int(d * SR); f = np.fft.rfft(R.randn(k)); q = np.fft.rfftfreq(k, 1 / SR); f *= np.exp(-(np.log(np.maximum(q, 1) / math.sqrt(lo * hi)) / math.log(hi / lo) * 1.9) ** 2); x = np.fft.irfft(f, k).astype('f4'); return x / np.abs(x).max()
def bah(t, g=.10, low=1.):                                                              # удар: низкая волна + щелчок, хвост
    d = 1.5; s = np.arange(int(d * SR)) / SR; f = 72 * np.exp(-s * 5) + 34 * low; x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-s * 4.2) + .55 * shum_(d, 50, 900) * np.exp(-s * 5) + .35 * shum_(d, 800, 6000) * np.exp(-s * 26); x = np.stack([x, np.roll(x, 120)], 1).astype('f4'); put(fx, fade(x * (g / lufs(x)), .002, .4), t); ZV.append((round(t, 2), 'bah'))
def tresk(t, d=1.2, g=.02, n=70):                                                        # треск гаснущих звёзд
    for _ in range(int(d * n)): m = int(SR * R.uniform(.002, .007)); x = R.randn(m, 2).astype('f4') * np.exp(-np.linspace(0, 6, m))[:, None]; u = R.uniform(0, d); put(fx, x * g * R.uniform(.4, 2.) * (1 - u / d), t + u)
def shipit(a, b, g, lo=900, hi=7000): x = shum_(b - a, lo, hi); x = x * (1 + .3 * np.sin(np.arange(len(x)) / SR * 2 * np.pi * 13)); x = np.stack([x, np.roll(x, 211)], 1).astype('f4'); put(fx, fade(x * (g / lufs(x)), .05, .25), a); ZV.append((round(a, 2), 'shipit'))
def motor(a, b, g): x = shum_(b - a, 80, 700) + .5 * shum_(b - a, 700, 4000); x = np.stack([x, np.roll(x, 300)], 1).astype('f4'); put(fx, fade(x * (g / lufs(x)), .04, .35), a); ZV.append((round(a, 2), 'motor'))
def svist(a, b, g, f0=900, f1=2300): s = np.arange(int((b - a) * SR)) / SR; u = s / s[-1]; x = np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * u ** .7 + 25 * np.sin(s * 60)) / SR) + .5 * shum_(b - a, 1200, 5000)[:len(s)]; x = np.stack([x, x], 1).astype('f4'); put(fx, fade(x * (g / lufs(x)), .05, .12), a); ZV.append((round(a, 2), 'svist'))
def sirena(a, b, g):                                                                     # автосигнализация: три узнаваемых узора
    s = np.arange(int((b - a) * SR)) / SR; f = np.where(s % 1.2 < .6, np.where((s * 7) % 1 < .5, 1500, 1050), 800 + 1100 * ((s * 5) % 1)); x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .6; X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (q / 4200) ** 4); x = np.fft.irfft(X, len(x)); x = np.stack([x, np.roll(x, 400)], 1).astype('f4'); put(fx, fade(x * (g / lufs(x)), .01, .15), a); ZV.append((round(a, 2), 'sirena'))
vozduh(0, D, .0065); at = lambda p, k: PL[p] + M[p][k] if p in PL and abs(M[p].get(k, 99)) < 90 else 1e4
for q in K:                                                                              # у съёмки — её собственный звук
    if q['src'][:4] == 'vid:': k, ss, sp = q['src'][4:].split('@'); zr = q.get('zr', 0) or (1 if q['a'] < .1 else 0); rol(k, float(ss), (q['b'] - q['a'] + .15) * float(sp), q['a'], .25 if zr == 1 else .10 if zr else .055 if q['i'] in ('h1', 'h2') else .035, .03, .2, float(sp))
# под родной грохот — низ, которого нет у телефонного микрофона
ZB = [q['a'] for q in K if q.get('zr') == 1 and q['i'] in ('b2', 'b3')]; HZ = T['hl'] + 1.63; VZ = T['vsp'] + 2.67
bah(.05, .16); bah(ZB[0] + .40, .20, .8); bah(ZB[2] + .72, .24, .8); tresk(ZB[2] + 1.3, 1.6, .02); bah(next(q['a'] for q in K if q['i'] == 'c3' and '@17.85' in q['src']) + .50, .16); bah(VZ, .28, .7); bah(HZ, .20, .7)
bah(at('truba', 'vylet'), .12); shipit(at('truba', 'podzh'), at('truba', 'vylet') - .05, .022); shipit(PL['polet'] + .2, at('polet', 'bah') - .05, .014, 1500, 8000); bah(at('polet', 'bah'), .13, .8); tresk(at('polet', 'bah') + .7, 1.2, .016)
for k in ('kr', 'ze', 'si'): bah(at('nebo', k), .055, 1.1)
if 'shkola' in PL: svist(at('shkola', 'delo'), at('shkola', 'delo') + .9, .014); bah(at('shkola', 'delo') + .95, .06)
svist(at('bashnya', 'bah') - .6, at('bashnya', 'bah'), .012); bah(at('bashnya', 'bah'), .12, .8); tresk(at('bashnya', 'bah') + 1.2, 1.8, .016)
bah(at('signal2', 'volna'), .11, .7); z('impact-glass-light' if 'impact-glass-light' in PATH else 'impact-light-firm', at('signal2', 'volna') + .08, .02, .4); sirena(at('signal', 'oret') - .1, PL['signal2'] - .05, .020); sirena(at('signal3', 'oret'), T['cuts'][[q['i'] for q in K].index('c1')]['a'] - .02, .030)
motor(at('motor', 'pusk'), ww('c1', 'сама') + .5, .030)
if 'palka' in PL: motor(at('palka', 'pusk'), at('palka', 'pusk') + 1.1, .026)
if at('palka', 'bez') < 999: motor(at('palka', 'bez'), at('palka', 'bez') + 1.5, .030); svist(at('palka', 'bez'), at('palka', 'bez') + 1.3, .010, 1900, 1000)
[z('impact-light-firm', PL['stup'] + .05 + .24 * (i + 1), .027, .15, sp=.8 + .04 * i) for i in range(8)]
if at('stup', 'otval') < 999: motor(at('stup', 'otval'), at('stup', 'otval') + 2., .024)
motor(PL['vbok'] + .05, at('vbok', 'gas'), .028); svist(at('vbok', 'gas') + .2, at('vbok', 'vkl') - .1, .008, 1400, 500); bah(at('vbok', 'vkl'), .07); motor(at('vbok', 'vkl'), ww('d6', 'Моторы') - .1, .032)
svist(at('sravn', 'sravn'), at('sravn', 'sravn') + 1.1, .012); bah(at('sravn', 'sravn') + 1.1, .05)
for j in range(4): PL['fin'] + .1 + .8 * j < D - .5 and bah(PL['fin'] + .1 + .8 * j, .052, 1.1)
p_ = ww('e3', 'самолёт') + .2; [z(('keyboard-letter-soft', 'keyboard-letter-medium', 'keyboard-letter-firm')[n % 3], p_ + n * .065, .018, .12) for n in range(14)]
for a in [q[1] for q in json.load(open(f'{H}/sobytia.json')) if q[0] in ('cifra',)]: put(fx, fade(load(PATH['impact-light-firm'], 0, .12, 1.5), .002, .05) * .05, a)
M_ = [q for q in ZV if 'keyboard' not in q[1]]; print('звуков', len(M_), 'в минуту', round(len(M_) / D * 60, 1))
def mus(f, a, b, g, ss=0, fa=1.5, fb=1.5): x = load(f'{P}/assets/mus/{f}.mp3', ss, b - a); put(mu, fade(x, fa, fb) * (g * 1.35 / lufs(x)), a)
C0 = lambda i: next(q['a'] for q in K if q['i'] == i)
MUS = [('Movement_Proposition', 'h1', .030, 8), ('Spy_Glass', 'a1', .024, 12), ('Mischief_Maker', 'g1', .025, 6), ('Motherlode', 'c3', .025, 20), ('Mischief_Maker', 'd1', .025, 70), ('Rising_Tide', 'e1', .026, 60)]
for n, (f, i, g, ss) in enumerate(MUS): a = C0(i) - (1. if n else 0); b = C0(MUS[n + 1][1]) + .6 if n + 1 < len(MUS) else D; mus(f, max(0, a), b, g, ss, .05 if n == 0 else 1.5, 1.6)
# голос впереди: фон уходит и возвращается плавно (как в «Париже»), а не качается в каждой паузе
e = np.abs(vo).max(1); w = SR // 50; m_ = e[:N // w * w].reshape(-1, w).max(1) > .012; gg = np.zeros(len(m_)); k = 0.
for i, on in enumerate(m_): k += ((1. if on else 0.) - k) * (.35 if on else .035); gg[i] = k
G = np.interp(np.arange(N), np.arange(len(m_)) * w + w / 2, gg)[:, None].astype('f4'); ZM = np.ones(N, 'f4')
for a, b in [(q['a'], q['b']) for q in K if q.get('zr') == 1] + [(0, 1.3)]: ZM[int(max(0, a) * SR):int(b * SR)] = .12          # зрелище: музыка уступает грохоту
kz = int(.35 * SR); ZM = np.convolve(np.pad(ZM, kz // 2, 'edge'), np.ones(kz, 'f4') / kz, 'valid')[:N] if 0 else np.interp(np.arange(N), np.arange(0, N, 480), np.convolve(np.pad(ZM[::480], 17, 'edge'), np.ones(35) / 35, 'valid')).astype('f4')
bg = mu * ZM[:, None] * (1.0 - .55 * G) * 2.3 + fx * (1 - .45 * G) * 1.25
h = SR // 100; rr = lambda x: np.sqrt(np.convolve((x[:N // h * h] ** 2).mean(1).reshape(-1, h).mean(1), np.ones(25) / 25, 'same')) + 1e-6; ev, eb = rr(vo), rr(bg)      # голос всегда громче фона хотя бы на 6 дБ
g = np.where(ev > .02, np.minimum(1, ev * .5 / eb), 1); g = np.convolve(np.pad(np.array([g[max(0, i - 4):i + 5].min() for i in range(len(g))]), 6, 'edge'), np.ones(13) / 13, 'valid'); bg *= np.interp(np.arange(N), np.arange(len(g)) * h + h / 2, g)[:, None]
L_ = [(20 * np.log10(ev[i] / eb[i] / g[i]), i / 100) for i in range(0, len(ev), 25) if ev[i] > .03]; print('голос над фоном, дБ: медиана', round(sorted(L_)[len(L_) // 2][0], 1), 'худшие', [(round(float(a), 1), b) for a, b in sorted(L_)[:4]]); m = vo + bg
import wave; m = np.clip(m / max(1, np.abs(m).max() / .97), -1, 1); os.makedirs(f'{P}/render', exist_ok=True); o = wave.open(f'{P}/render/mix.wav', 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((m * 32767).astype('<i2').tobytes()); o.close(); print('звук', round(D, 1), 'с')
# слышно ли каждый звук с динамика телефона: полоса 300–8000 Гц, эффекты против музыки с голосом
if 'proverka' in sys.argv:
    def pol(x): X = np.fft.rfft(x.mean(1)); q = np.fft.rfftfreq(len(x), 1 / SR); X[(q < 300) | (q > 8000)] = 0; return np.fft.irfft(X, len(x))
    a, b = pol(fx), pol(mu); r = lambda x, t: 20 * math.log10(math.sqrt(float((x[int(t * SR):int((t + .35) * SR)] ** 2).mean())) + 1e-7)
    for t, n in sorted(ZV, key=str): 
        e, m = r(a, t), r(b, t)
        if e < -50 or e - m < 3: print(f'ТИХО {t} {n}: эффект {e:.0f} дБ, музыка {m:.0f} дБ')
