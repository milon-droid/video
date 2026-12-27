# свои короткие звуки прогрева → assets/sfx/pg/*.wav (синтез, без чужих файлов)
import numpy as np, soundfile as sf, os
from scipy.signal import butter, sosfilt
SR = 48000; O = '/home/user/video/projects/blackout/assets/sfx/pg/'; r = np.random.default_rng(3)
t = lambda d: np.arange(int(d * SR)) / SR
bp = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
no = lambda d: r.normal(0, 1, int(d * SR))
def put(o, x, at, g=1.): i = int(at * SR); x = x[:max(0, len(o) - i)]; o[i:i + len(x)] += x * g
def w(n, x, p=.8): sf.write(O + n + '.wav', x / np.abs(x).max() * p, SR); print(n, round(len(x) / SR, 2), end=' · ')
sn = lambda: bp(no(.2), 900, 9000) * np.exp(-t(.2) * 24) * .5 + np.sin(2 * np.pi * 205 * t(.2)) * np.exp(-t(.2) * 34)
rim = lambda: (np.sin(2 * np.pi * 820 * t(.09)) + .6 * np.sin(2 * np.pi * 1730 * t(.09))) * np.exp(-t(.09) * 70) + bp(no(.09), 2000, 8000) * np.exp(-t(.09) * 90) * .4
tom = lambda f: np.sin(2 * np.pi * f * (t(.4) + .02 * (1 - np.exp(-t(.4) * 25)))) * np.exp(-t(.4) * 11) + bp(no(.4), 400, 4000) * np.exp(-t(.4) * 60) * .15
cym = lambda d: bp(no(d), 5000, 15000) * np.exp(-t(d) * 3.2) * .35
o = np.zeros(int(1.7 * SR)); put(o, tom(165), 0, .8); put(o, sn(), .19, .7); put(o, cym(1.2), .44, 1.); put(o, tom(120), .44, .5); w('rimshot', o)
o = np.zeros(int(2.3 * SR)); [put(o, sn(), .06 * i, .25 + .5 * i / 16) for i in range(17)]; [put(o, tom(f), 1.08 + .11 * i, .8) for i, f in enumerate((230, 190, 150))]; put(o, cym(1.), 1.45, 1.1); w('drums', o)
o = np.zeros(4 * SR)
for c, f in ((0, 4300), (.35, 4750), (.6, 3950)):
    for k in np.arange(c, 3.9, .72 + c * .3): [put(o, np.sin(2 * np.pi * f * t(.022)) * np.hanning(int(.022 * SR)), k + .034 * j, .5) for j in range(6)]
w('crickets', o, .35)
o = np.zeros(int(1.6 * SR))
for i in range(46): d = r.uniform(.004, .03); f = r.uniform(1500, 7500); put(o, np.sin(2 * np.pi * f * t(d) * (1 + 2 * t(d))) * np.exp(-t(d) * 220) , r.uniform(0, 1.4) ** 1.15, r.uniform(.2, 1))
w('freeze', o, .7)
x = np.zeros(int(.5 * SR)); T = t(.5); put(x, sum(np.sin(2 * np.pi * f * T) * np.exp(-T * k) * a for f, k, a in ((610, 16, .8), (1490, 13, .7), (2710, 17, .5), (4230, 24, .35), (6100, 40, .3))), 0); put(x, bp(no(.03), 1200, 9000) * np.exp(-t(.03) * 160), 0, .7); w('nail', x)
o = np.zeros(int(1.1 * SR)); [put(o, bp(no(.17), 1400, 5200) * np.sin(np.pi * t(.17) / .17) ** 2, .22 * i, .7 + .1 * i) for i in range(4)]; put(o, rim(), .95, .4); w('vint', o, .55)   # отвёртка / лампочка в патрон
o = np.zeros(int(2.6 * SR))
for i in range(18):
    p = i * .14; put(o, bp(no(.11), 180, 900) * np.exp(-t(.11) * 40), p, .7); put(o, bp(no(.11), 1500, 5000) * np.exp(-t(.11) * 60), p + .012, .25)
w('begut', o, .7)
o = np.zeros(int(.42 * SR)); put(o, bp(no(.16), 130, 700) * np.exp(-t(.16) * 28), 0, 1); put(o, bp(no(.12), 2500, 7000) * np.exp(-t(.12) * 30) * .6 + sum(np.sin(2 * np.pi * f * t(.12)) * np.exp(-t(.12) * 26) * .12 for f in (3300, 5100)), .1, .7); w('sapog', o, .8)  # каблук со шпорой
o = np.zeros(int(.5 * SR)); [put(o, rim(), i * .085, .8 - .1 * i) for i in range(5)]; w('karandashi', o, .7)
o = np.zeros(int(1.6 * SR)); [put(o, sum(np.sin(2 * np.pi * f * h * t(.5)) / h for h in (1, 2, 3)) * np.exp(-t(.5) * 5) * np.minimum(1, t(.5) / .006), a, .5) for a, f in ((0, 392), (.0, 494), (.16, 587), (.32, 784))]; w('otbivka', o, .6)
o = np.zeros(int(.5 * SR)); d = .3; put(o, bp(no(d), 2200, 9000) * (np.repeat(r.uniform(0, 1, 60), int(d * SR / 60) + 1)[:int(d * SR)]) ** 2 * np.sin(np.pi * t(d) / d), 0, 1); put(o, bp(no(.2), 2000, 7000) * (np.repeat(r.uniform(0, 1, 40), int(.2 * SR / 40) + 1)[:int(.2 * SR)]) ** 2, .28, .5); w('paket', o, .75)
o = np.zeros(int(3.2 * SR)); [put(o, np.sin(2 * np.pi * (520 + 25 * np.sin(2 * np.pi * 6 * t(.5))) * t(.5)) * 0 + rim() [:1] * 0, 0) for _ in (0,)]; [(put(o, rim(), k, .5), put(o, rim() * .6, k + .5, .5)) for k in range(3)]; w('chasy', o, .4)
