# музыка прогрева: свои мелодии, синтез + Pedalboard. ~/.venvs/pg/bin/python muz.py <ролик|all> → assets/music/pg/<ролик>.wav (времена планов — pg-times.json)
import sys, json, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
from pedalboard import Pedalboard, Reverb, Delay, Chorus, LowpassFilter, HighpassFilter, Compressor, Distortion, Gain
SR = 48000; R = '/home/user/video/projects/blackout'; OUT = R + '/assets/music/pg/'; os.makedirs(OUT, exist_ok=True); rng = np.random.default_rng(7)
NT = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}
hz = lambda n: 440 * 2 ** ((NT[n[:-1]] + 12 * int(n[-1]) - 57) / 12)
T = json.load(open(R + '/progrev/pg-times.json'))
class M:
    def __init__(s, d): s.n = int(d * SR); s.d = d; s.b = {}
    def add(s, bus, t, x, g=1., pan=0.):
        b = s.b.setdefault(bus, np.zeros((2, s.n + SR * 4))); i = int(t * SR)
        if i < 0 or i >= s.n: return
        x = x[:b.shape[1] - i]; b[0, i:i + len(x)] += x * g * np.sqrt((1 - pan) / 2) * 1.3; b[1, i:i + len(x)] += x * g * np.sqrt((1 + pan) / 2) * 1.3
    def mix(s, name, fx, gains, fout=1.2, fin=.02, auto=None):
        y = sum(Pedalboard(fx.get(k, []))(v.astype(np.float32), SR) * gains.get(k, 1) for k, v in s.b.items())[:, :s.n]
        if auto is not None: y = y * np.interp(np.arange(s.n) / SR, *zip(*auto))
        a, b = int(fin * SR), int(fout * SR); y[:, :a] *= np.linspace(0, 1, a); y[:, -b:] *= np.linspace(1, 0, b) ** 1.5
        y = Pedalboard([HighpassFilter(55), Compressor(-18, 2.2, 10, 160)])(y.astype(np.float32), SR); y *= .5 / (np.sqrt((y ** 2).mean()) * 4 + 1e-9) ; y = np.tanh(y * 1.1) / 1.1; sf.write(OUT + name + '.wav', y.T, SR); print(name, round(s.d, 1), 'пик', round(float(np.abs(y).max()), 2))
t_ = lambda d: np.arange(int(d * SR)) / SR
def ks(f, d, br=.5, dec=.996, pick=.13):  # струна
    p = int(SR / f); x = rng.uniform(-1, 1, p); k = max(1, int((1 - br) * 9)); x = np.convolve(np.tile(x, 3), np.ones(k) / k, 'same')[p:2 * p]; x -= np.roll(x, int(p * pick)); n = int(d * SR); r = n // p + 2; out = np.zeros(r * p); y = x
    for i in range(r): out[i * p:(i + 1) * p] = y; y = dec * (.5 * y + .5 * np.roll(y, 1))
    e = np.ones(n); m = int(.03 * SR); e[-m:] = np.linspace(1, 0, m); return out[:n] * e / (np.abs(out).max() + 1e-9)
def ep(f, d, b=1.4):  # электропиано
    t = t_(d); return np.sin(2 * np.pi * f * t + b * np.exp(-t * 5) * np.sin(2 * np.pi * f * t) + .25 * np.exp(-t * 14) * np.sin(2 * np.pi * f * 14 * t)) * np.exp(-t * 1.6) * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .05)
def mar(f, d=.5): t = t_(d); return (np.sin(2 * np.pi * f * t) + .28 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 22)) * np.exp(-t * 8) * np.minimum(1, t / .002)
def pad(f, d, a=.8):
    t = t_(d); return sum(np.sin(2 * np.pi * f * h * (1 + dt) * t + h) / h ** 1.6 for h in (1, 2, 3, 4) for dt in (-.0025, .0025)) * np.minimum(1, t / a) * np.minimum(1, (d - t) / a) * .4
def bass(f, d): t = t_(d); return np.tanh(1.6 * (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t))) * np.exp(-t * 1.8) * np.minimum(1, t / .006) * np.minimum(1, (d - t) / .04)
def hat(d=.05, o=1): t = t_(d); return np.diff(rng.uniform(-1, 1, len(t) + 1)) * np.exp(-t * 70 / o) * .5
def snr(d=.18, br=0): t = t_(d); return (rng.uniform(-1, 1, len(t)) * np.exp(-t * (16 if br else 26)) + (0 if br else .5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30))) * .5
def kik(): t = t_(.16); return np.sin(2 * np.pi * (78 * t + 5 * (1 - np.exp(-t * 40)))) * np.exp(-t * 24)
def svist(notes, dt):  # свист: ноты [(нота, доли)], глиссандо и вибрато
    f = np.concatenate([np.full(int(d * dt * SR), hz(n)) for n, d in notes]); k = int(.05 * SR); f = np.convolve(np.pad(f, (k // 2, k - k // 2 - 1), 'edge'), np.ones(k) / k, 'valid'); t = np.arange(len(f)) / SR; f = f * 2 ** (.18 * np.sin(2 * np.pi * 5.6 * t) / 12); ph = 2 * np.pi * np.cumsum(f) / SR; a = np.ones(len(f)); i = 0
    for n, d in notes: m = int(d * dt * SR); q = np.arange(m) / m; a[i:i + m] = np.minimum(1, q / .07) * (1 - .45 * q) * np.minimum(1, (1 - q) / .06); i += m
    n_ = sosfilt(butter(2, [1500, 4200], 'band', fs=SR, output='sos'), rng.normal(0, 1, len(f))); return (np.sin(ph) + .05 * np.sin(2 * ph) + .05 * n_) * a
def bell(f, d=3.): t = t_(d); return sum(np.sin(2 * np.pi * f * q * t) * np.exp(-t * k) * a for q, k, a in ((.5, .8, .5), (1, 1.1, 1), (1.19, 1.5, .6), (1.5, 2, .4), (2, 2.4, .5), (2.74, 4, .25))) * np.minimum(1, t / .002) * .4
RV = lambda r, w, d=.8: Reverb(room_size=r, wet_level=w, dry_level=d, width=1.)
def ent(d):  # любопытная маримба + щипок
    m = M(d); b = 60 / 104; P = [['C4', 'E4', 'G4', 'A4'], ['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['G3', 'B3', 'D4', 'F4']]; pat = [0, 2, 1, 3, 2, 1, 3, 2]
    for i in range(int(d / b * 2) + 1):
        t = i * b / 2; bar = i // 8; c = P[bar % 4]
        if bar % 8 != 7 or i % 8 < 4: m.add('m', t + rng.uniform(0, .006), mar(hz(c[pat[i % 8]]) * (2 if (bar // 4) % 2 and i % 8 in (3, 6) else 1)), .5 + .18 * (i % 4 == 0), .3 * np.sin(i))
        if i % 8 in (0, 5): m.add('b', t, ks(hz(c[0]) / 2, .6, .25, .99), .7)
        if i % 4 == 2: m.add('h', t, snr(.09, 1), .16, .2)
        if i % 2 and bar % 2: m.add('h', t, hat(), .1, -.3)
    m.mix('ent', {'m': [RV(.3, .16)], 'b': [LowpassFilter(1400), RV(.2, .08)], 'h': [LowpassFilter(7000)]}, {}, 2.)
def blk(d):  # ночной минимализм: приглушённая струна, пэд; к финалу редеет
    m = M(d); b = 60 / 92; P = [['D3', 'A3', 'F4', 'E4'], ['A#2', 'F3', 'D4', 'A3'], ['G2', 'D3', 'A#3', 'F4'], ['A2', 'E3', 'C#4', 'G3']]; s = T['blk']; g1 = s['g1']; i1 = s['i1']
    for i in range(int(d / b * 2) + 1):
        t = i * b / 2; bar = i // 16; c = P[bar % 4]
        if t < i1: m.add('g', t, ks(hz(c[[0, 1, 2, 1, 3, 1, 2, 1][i % 8]]) * 2, .3, .55, .975), .42 + .15 * (i % 8 == 0), .35 * np.sin(i * .7))
        if i % 16 == 0:
            for k, n in enumerate(c): m.add('p', t, pad(hz(n), 8 * b + .8), .16, (-1) ** k * .4)
        if i % 8 == 0 and t < i1: m.add('b', t, bass(hz(c[0]), 1.4), .3)
        if s['c1'] < t < s['f1'] and i % 4 == 2: m.add('h', t, snr(.08, 1), .13)
        if g1 < t < s['h1'] and i % 4 == 0: m.add('e', t, ep(hz(c[(i // 4) % 4]) * 2, 1.6, .8), .2, .2)
    m.mix('blk', {'g': [LowpassFilter(3200), Delay(b * .75, .25, .22), RV(.5, .2)], 'p': [LowpassFilter(1500), Chorus(.4, .2), RV(.8, .3)], 'b': [LowpassFilter(700)], 'e': [Chorus(), RV(.6, .3)], 'h': [LowpassFilter(5000)]}, {}, .3)
def noch(d, vok=True):  # лоу-фай + домбра + казахский припев
    m = M(d); B = 60 / 78; P = [['A2', 'E3', 'G3', 'C4', 'E4'], ['F2', 'C3', 'E3', 'A3', 'C4'], ['C3', 'G3', 'B3', 'E4', 'G4'], ['G2', 'D3', 'F3', 'A3', 'D4']]; t0 = .15; bars = int(d / (4 * B)) + 1
    riff = [(0, 'A3'), (.5, 'C4'), (.75, 'D4'), (1.5, 'E4'), (2.5, 'D4'), (2.75, 'C4'), (3.5, 'A3')]; r2 = [(0, 'G3'), (.5, 'A3'), (1.5, 'C4'), (2, 'D4'), (3, 'C4'), (3.5, 'A3')]
    v, _ = sf.read(OUT + 'vok.wav') if vok and os.path.exists(OUT + 'vok.wav') else (None, 0)
    for k in range(bars):
        t = t0 + k * 4 * B; c = P[k % 4]; full = k >= 2
        for q, n in enumerate(c[1:]): [m.add('e', t + o * B + q * .012, ep(hz(n), 1.9, 1.1), g, (q - 1.5) * .22) for o, g in ((0, .3), (2.5, .2))]
        for o, n in (riff if k % 2 == 0 else r2): m.add('d', t + o * B, ks(hz(n) * 2, .7, .72, .99, .08), .3 if full else .4, -.25); m.add('d', t + o * B + .018, ks(hz(n), .7, .7, .99, .08), .16, -.15)
        if full:
            for o in (0, 2.25): m.add('k', t + o * B, kik(), .5)
            for o in (1, 3): m.add('s', t + o * B + .012, snr(), .34)
            for o in np.arange(0, 4, .5): m.add('h', t + (o + (.09 if o % 1 else 0)) * B, hat(), .12 + .06 * (o % 1 > 0), .3)
            m.add('b', t, bass(hz(c[0]), 1.5 * B), .5); m.add('b', t + 2.5 * B, bass(hz(c[0]) * (1.5 if k % 2 else 1), 1.2 * B), .4)
    if v is not None:
        for k in range(2, bars, 4): m.add('v', t0 + k * 4 * B, v, .8, 0); m.add('w', t0 + k * 4 * B + .016, v, .3, -.7); m.add('w', t0 + k * 4 * B + .024, v, .3, .7)
    n = sosfilt(butter(1, [900, 6000], 'band', fs=SR, output='sos'), rng.normal(0, .004, m.n)); cr = np.zeros(m.n); cr[rng.integers(0, m.n, int(d * 7))] = rng.uniform(-.12, .12, int(d * 7)); m.add('n', 0, n + cr, 1)
    m.mix('noch' if vok else 'noch-bez-golosa', {'e': [LowpassFilter(2600), Chorus(.8, .25), RV(.4, .16)], 'd': [LowpassFilter(5200), RV(.45, .2), Delay(B * .75, .22, .16)], 'k': [LowpassFilter(900)], 's': [LowpassFilter(4200), RV(.2, .1)], 'h': [LowpassFilter(7500)], 'b': [LowpassFilter(600)], 'v': [HighpassFilter(170), LowpassFilter(6200), Compressor(-22, 3), Delay(B * .75, .28, .2), RV(.7, .32)], 'w': [HighpassFilter(300), LowpassFilter(4200), Chorus(.6, .5), RV(.8, .5, .5)], 'n': []}, {}, 1.6)
def diy(d):  # звуки работы дают ритм (0,5 с), гитара подхватывает; на звёздах — светлый пэд
    m = M(d); s = T['diy']; c1 = s['c1']; f1 = s['f1'] + .5; b = .5; P = [['F2', 'C3', 'A3', 'C4', 'E4'], ['D2', 'A2', 'F3', 'A3', 'C4'], ['A#2', 'F3', 'A3', 'D4', 'F4'], ['C3', 'G3', 'A#3', 'D4', 'E4']]; off = c1 % b; pt = [0, 2, 3, 1, 4, 2, 3, 2]; i = 0; t = off
    while t < f1 - .2:
        c = P[(i // 8) % 4]; m.add('g', t, ks(hz(c[pt[i % 8]]) * 2, 1.0, .5, .994), .4 + .1 * (i % 4 == 0), .25 * np.sin(i * 1.3))
        if t > c1 and i % 4 == 2: m.add('h', t, snr(.07, 1), .16)
        i += 1; t += b / 2
    k = 0; t = f1 + .1
    while t < d:
        c = P[k % 4]; [m.add('p', t, pad(hz(n) * 2, 3.4, 1.), .2, (-1) ** q * .5) for q, n in enumerate(c[1:])]
        for q in range(6): m.add('m', t + q * .42 + .1, mar(hz(c[1 + (q * 3) % 4]) * 4, 1.4), .2, np.sin(q * 2.2) * .7)
        k += 1; t += 2.6
    m.mix('diy', {'g': [LowpassFilter(5000), RV(.35, .16)], 'p': [LowpassFilter(2400), RV(.9, .4)], 'm': [Delay(.42, .4, .3), RV(.9, .4)], 'h': [LowpassFilter(6000)]}, {}, .12)
def show(d):  # домашний свинг: контрабас, щётки, электропиано; на темноте обрывается
    m = M(d); s = T['show']; b = 60 / 126; W = [['C2', 'E2', 'G2', 'A2'], ['A1', 'C2', 'E2', 'G2'], ['D2', 'F2', 'A2', 'C3'], ['G1', 'B1', 'D2', 'F2']]; H = [['E3', 'A3', 'D4'], ['G3', 'C4', 'E4'], ['F3', 'C4', 'E4'], ['F3', 'B3', 'E4']]; end = T['show_dark']; i = 0
    while i * b < end:
        t = i * b; c = (i // 4) % 4; m.add('b', t, ks(hz(W[c][i % 4]) * 2, .5, .2, .988), .8); m.add('h', t, snr(.12, 1), .1 + .08 * (i % 2)); m.add('h', t + b * .66, hat(.04), .12, .3)
        if i % 4 == 1 or i % 8 == 6: [m.add('e', t + b * .66 * (i % 4 == 1), ep(hz(n), .55, 1.2), .24, .3 * q) for q, n in enumerate(H[c])]
        i += 1
    for o, ch in ((0, ['C4', 'E4', 'A4', 'D5']), (b * 1.66, ['D4', 'F4', 'B4', 'E5']), (b * 3, ['E4', 'G4', 'C5', 'G5'])): [m.add('f', .15 + o, ep(hz(n), .7, 2.4), .4) for n in ch]
    ml = [('E4', 0), ('G4', .8), ('A4', 1.5), ('G4', 2.4), ('E4', 3.0), ('C4', 3.8)]; [m.add('f', end + 3.4 + o, ep(hz(n), 1.5, .8), .3) for n, o in ml]
    x = s['a2']; m.mix('show', {'b': [LowpassFilter(1500), RV(.2, .08)], 'h': [LowpassFilter(8000), RV(.2, .1)], 'e': [Chorus(), RV(.3, .16)], 'f': [Chorus(), RV(.5, .22)]}, {}, 1., auto=[(0, 1.5), (1.0, 1.5), (1.8, .75), (end - .02, .75), (end, 0), (end + 3, 0), (end + 3.1, 1), (d, 1)])
def prod(d):
    m = M(d); s = T['prod']; b1, c1, d1, e1 = s['b1'], s['c1'], s['d1'], s['e1']; t = 0; k = 0
    P = [['D3', 'A3', 'F4'], ['A#2', 'F3', 'D4'], ['G2', 'D3', 'A#3'], ['A2', 'E3', 'C#4']]
    while t < b1 - .3: [m.add('l', t, pad(hz(n) * q, min(2.4, b1 - t + .3), .5), .2) for n in P[k % 4] for q in (1, 2)]; m.add('lp', t + .3, ep(hz(P[k % 4][2]) * 2, 2, .7), .35, .3); m.add('lp', t + 1.1, ep(hz(P[k % 4][1]) * 4, 2, .7), .2, -.3); k += 1; t += 1.9
    t = b1 + .1; i = 0; C = ['C4', 'G4', 'D5', 'G4', 'E4', 'B4', 'G4', 'D5']
    while t < c1 - .3:
        m.add('t', t, mar(hz(C[(i * 3) % 8]) * (1 + (i // 16) % 2), .3), .4, .5 * np.sin(i)); 
        if i % 4 == 0: m.add('k', t, kik(), .45); m.add('tp', t, pad(hz(['C3', 'A2', 'F2', 'G2'][(i // 16) % 4]) * 2, .5, .1), .2)
        if i % 4 == 2: m.add('t', t, hat(), .2)
        i += 1; t += 60 / 118 / 4 * 2 / 1
    t = c1 + .1; i = 0; W = [['G3', 'B3', 'D4', 'G4'], ['E3', 'B3', 'E4', 'G4'], ['C3', 'G3', 'C4', 'E4'], ['D3', 'A3', 'D4', 'F#4']]
    while t < d1 - .2: c = W[(i // 6) % 4]; m.add('w', t, ks(hz(c[[0, 2, 3, 1, 3, 2][i % 6]]), 1.6, .45, .996), .5, .2 * np.sin(i)); i % 6 == 0 and [m.add('wp', t, pad(hz(n) * 2, 2.4, .7), .12) for n in c[1:]]; i += 1; t += .33
    t = d1; i = 0; D = [['C4', 'E4', 'G4'], ['F4', 'A4', 'C5'], ['G4', 'B4', 'D5'], ['C4', 'E4', 'G4']]
    while t < e1 - .1: c = D[(i // 8) % 4]; (i % 2) and [m.add('d', t, ep(hz(n), .16, 3), .34) for n in c]; i % 2 == 0 and m.add('d', t, ks(hz(c[0]) / 2, .25, .4, .98), .7); i % 4 == 2 and m.add('d', t, snr(.1), .4); m.add('d', t, hat(), .2); i += 1; t += .172
    m.mix('prod', {'l': [LowpassFilter(3000), RV(.9, .4)], 'lp': [RV(.9, .5)], 't': [RV(.4, .2), Delay(.25, .2, .15)], 'tp': [LowpassFilter(1800)], 'w': [RV(.4, .2)], 'wp': [LowpassFilter(1800), RV(.7, .3)], 'd': [Distortion(4), LowpassFilter(7000)], 'k': [LowpassFilter(900)]}, {}, .3)
def kino(d):  # свист, гитара с пружинным ревером, колокол; на дуэли — только нарастающий бой
    m = M(d); s = T['kino']; b = .46; c1, d1, d2, e1 = s['c1'], s['d1'], s['d2'], s['e1']; mel = [('E5', 1), ('A5', 1.5), ('G5', .5), ('E5', 2), ('D5', 1), ('E5', 1), ('C5', 1), ('A4', 3)]
    m.add('s', .35, svist(mel, b), .3, .15); G = ['A2', 'E3', 'A3', 'C4', 'E4', 'C4', 'A3', 'E3']; F2 = ['F2', 'C3', 'F3', 'A3', 'C4', 'A3', 'F3', 'C3']; i = 0; t = 5.4
    while t < c1 - .1: g = (G if (i // 8) % 2 == 0 else F2)[i % 8]; m.add('g', t, ks(hz(g), .8, .8, .992, .07), .5, -.2); i % 16 == 0 and m.add('b', t, bell(220), .3); i += 1; t += b / 2
    m.add('s', max(7.4, s['b3'] - .2), svist([('A4', 1), ('C5', 1), ('E5', 2), ('D5', .5), ('C5', .5), ('A4', 2)], b), .2, -.2)
    t = c1; dt = .5; k = 0; n = 0
    while t < d1 - .05: m.add('g', t, ks(hz(['A2', 'A2', 'C3', 'A2', 'D3', 'A2', 'D#3', 'E3'][k % 8]), .5, .85, .99, .07), .5 + .03 * k, (-1) ** k * .3); m.add('h', t, snr(.1), .16 + .02 * k); m.add('p', t, pad(hz('A3') * 2 ** (k / 30), dt + .3, .05), .1 + .012 * k); t += dt; dt = max(.11, dt * .9); k += 1
    m.add('b', d1, bell(220, 3.4), .8); [m.add('g', d1 + o, ks(hz(n), 2, .8, .995, .07), .6) for o, n in ((.0, 'A2'), (.06, 'E3'), (.12, 'A3'), (.18, 'C#4'), (.24, 'E4'))]
    t = e1; i = 0; U = [['A3', 'C#4', 'E4'], ['D3', 'A3', 'F#4'], ['E3', 'G#3', 'E4'], ['A3', 'E4', 'A4']]
    while t < d - 1.4: c = U[(i // 4) % 4]; m.add('g', t, ks(hz(c[[0, 2, 1, 2][i % 4]]), .5, .55, .985), .34); i += 1; t += .23
    m.add('s', d - 1.35, svist([('E5', .5), ('C5', .5), ('A4', 1.8)], b), .3)
    m.mix('kino', {'s': [Delay(.28, .25, .2), RV(.85, .34)], 'g': [Distortion(6), LowpassFilter(3800), RV(.6, .26)], 'b': [RV(.95, .5)], 'p': [LowpassFilter(2500), RV(.8, .4)], 'h': [RV(.5, .2)]}, {}, .5)
if __name__ == '__main__':
    a = sys.argv[1]
    for k in (['ent', 'blk', 'noch', 'diy', 'show', 'prod', 'kino'] if a == 'all' else [a]): globals()[k](T[k]['_d'])
    if a in ('all', 'noch'): noch(T['noch']['_d'], False)
