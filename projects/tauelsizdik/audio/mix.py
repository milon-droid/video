"""Звук пробы ТӘУЕЛСІЗДІК (10 с): шумы из записей + домбра (синтез Карплуса-Стронга).
python3 projects/tauelsizdik/audio/mix.py → projects/tauelsizdik/audio/mix.wav"""
import subprocess, numpy as np
from pathlib import Path
SR = 48000; D = 10.0; N = int(SR * D)
HERE = Path(__file__).parent; LIB = Path('assets/sfx-library')
out = np.zeros((N, 2))

def load(p, start=0.0, dur=None):
    cmd = ['ffmpeg', '-v', 'quiet', '-ss', str(start), '-i', str(p)] + (['-t', str(dur)] if dur else []) + ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    a = np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).astype(float)
    return a / (np.abs(a).max() + 1e-9)

def put(a, t, vol=1.0, fin=.02, fout=.05, lp=None):
    a = a.copy()
    if lp:  # простой фильтр нижних частот
        k = np.exp(-2 * np.pi * lp / SR)
        for ch in range(2):
            y = 0.0; x = a[:, ch]
            r = np.empty_like(x)
            for i in range(len(x)): y = (1 - k) * x[i] + k * y; r[i] = y
            a[:, ch] = r
    n = len(a); fi = int(fin * SR); fo = int(fout * SR)
    if fi: a[:fi] *= np.linspace(0, 1, fi)[:, None]
    if fo: a[-fo:] *= np.linspace(1, 0, fo)[:, None]
    s = int(t * SR); e = min(N, s + n)
    if e > s: out[s:e] += a[:e - s] * vol

def env(a, pts):  # огибающая громкости по точкам (сек, множитель)
    t = np.arange(len(a)) / SR; xs, ys = zip(*pts)
    return a * np.interp(t, xs, ys)[:, None]

def pluck(f, dur=1.6, bright=.5, seed=0):  # струна домбры
    rng = np.random.default_rng(seed); L = int(SR / f); buf = rng.uniform(-1, 1, L)
    n = int(SR * dur); y = np.zeros(n)
    for i in range(n):
        v = buf[i % L]; nxt = buf[(i + 1) % L]
        buf[i % L] = .996 * (bright * v + (1 - bright) * .5 * (v + nxt)); y[i] = v
    body = np.convolve(y, np.exp(-np.arange(200) / 30) * np.sin(np.arange(200) * .35), 'same') * .4 + y
    body *= np.exp(-np.arange(n) / SR * 2.2)
    return np.stack([body * .9, body], 1)

# --- шумы ---
crowd = load(HERE / 'src/crowd.mp3', 8, 6)
put(env(crowd, [(0, .0), (.3, .55), (2.4, .55), (2.6, .8), (5.0, .9), (5.2, 0)]), 0, .7, .3, .1)
wind = load(LIB / 'bigsoundbank/0595.flac', 0, 10)
put(env(wind, [(0, .25), (2.6, .3), (2.7, .7), (5.2, .7), (5.25, .05), (7.6, .05), (7.7, .35), (10, .3)]), 0, .6, .2, .3)
put(load(LIB / 'bigsoundbank/3363.flac', 0, 2.6), 2.65, .7, .05, .3)            # шаги цепи по снегу
press = load(HERE / 'src/press.mp3', 3, 1.2)
for t in (0.0, 1.3, 2.6, 5.2, 7.6): put(press[:int(.35 * SR)], t, .45, .005, .1)  # «станок» на склейках полос
thud = load(LIB / 'sfx-kit/sounds/impacts/impact-heavy-soft.wav')
for t in (.15, .45, 2.65, 2.8, 5.25, 5.4): put(thud, t, .35, 0, .05)          # заголовки печатаются
put(load(LIB / 'sfx-kit/sounds/foley/foley-fabric-slide.wav'), 4.4, .5)
static = load(HERE / 'src/static.mp3', 2, 2.2)
put(env(static, [(0, .2), (1.5, .5), (1.85, .9), (1.9, 0), (2.2, 0)]), 5.3, .35, .1, .05)   # радио; в 7.2 — тишина
put(load(LIB / 'sfx-kit/sounds/digital/digital-radio.wav'), 5.7, .25)
put(load(LIB / 'bigsoundbank/2388.flac', 0, 1.5), 7.6, .8, .01, .3)              # окно
put(load(HERE / 'src/birds.mp3', 5, 2.4), 7.65, .5, .4, .4)
put(load(LIB / 'sfx-kit/sounds/impacts/impact-deep-soft.wav'), 8.55, .9, 0, .2)   # ТӘУЕЛСІЗДІК

# --- домбра: минор (ре) в 1986, пустота в 1991, мажор утром ---
D3, A3, F3, E3, G3, Fs3 = 146.8, 220.0, 174.6, 164.8, 196.0, 185.0
for i, (t, f) in enumerate([(0.0, D3), (.65, A3), (1.3, D3), (1.95, F3), (2.6, E3), (3.25, D3), (3.9, A3 / 2 * 1.0), (5.2, D3), (6.35, F3)]):
    put(pluck(f, 1.6, .5, i), t, .35, 0, .3)
    put(pluck(f * 1.5 if f < 200 else f, 1.6, .5, i + 50), t + .01, .15, 0, .3)
# утро: быстрый «қағыс» — аккорд ре мажор (D–A) с восьмыми
for k in range(11):
    t = 8.55 + k * .135
    for j, f in enumerate([D3, A3, Fs3 * 2]):
        put(pluck(f, 1.2, .55, 100 + k * 3 + j), t + j * .008, .22 * (1 if k % 4 == 0 else .7), 0, .2)
# низкий гул напряжения в сцене разгона
tt = np.arange(int(2.6 * SR)) / SR
drone = (np.sin(2 * np.pi * 55 * tt) + .4 * np.sin(2 * np.pi * 82.4 * tt)) * np.minimum(1, tt / 1.0)
put(np.stack([drone, drone], 1), 2.6, .12, .3, .3)

out /= np.abs(out).max() / .9
sw = HERE / 'mix.wav'
subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '2', '-i', '-', str(sw)], input=out.astype(np.float64).tobytes())
print('→', sw)
