"""Звук полной версии ТӘУЕЛСІЗДІК (37.5 с). Запуск из корня репо:
python3 projects/tauelsizdik/audio/mix_full.py → projects/tauelsizdik/audio/mix_full.wav
Записи: Freesound CC0 (crowd, truck, birds, static — audio/src/, не в git), sfx-kit и BigSoundBank (CC0). Домбра — синтез."""
import subprocess, numpy as np
from pathlib import Path
SR = 48000; D = 37.5; N = int(SR * D)
HERE = Path(__file__).parent; LIB = Path('assets/sfx-library')
out = np.zeros((N, 2)); mus = np.zeros((N, 2))

def load(p, start=0.0, dur=None):
    cmd = ['ffmpeg', '-v', 'quiet', '-ss', str(start), '-i', str(p)] + (['-t', str(dur)] if dur else []) + ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    a = np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).astype(float)
    return a / (np.abs(a).max() + 1e-9)
def put(a, t, vol=1.0, fin=.01, fout=.05, bus=None):
    bus = out if bus is None else bus; a = a.copy(); n = len(a)
    fi, fo = int(fin * SR), int(fout * SR)
    if fi: a[:fi] *= np.linspace(0, 1, fi)[:, None]
    if fo: a[-fo:] *= np.linspace(1, 0, fo)[:, None]
    s = int(t * SR); e = min(N, s + n)
    if e > s: bus[s:e] += a[:e - s] * vol
def env(a, pts):
    t = np.arange(len(a)) / SR; xs, ys = zip(*pts); return a * np.interp(t, xs, ys)[:, None]
def lib(rel): return load(LIB / rel)
def pluck(f, dur=1.8, bright=.5, seed=0):
    rng = np.random.default_rng(seed); L = int(SR / f); buf = rng.uniform(-1, 1, L)
    n = int(SR * dur); y = np.zeros(n)
    for i in range(n):
        v = buf[i % L]; nxt = buf[(i + 1) % L]; buf[i % L] = .996 * (bright * v + (1 - bright) * .5 * (v + nxt)); y[i] = v
    body = np.convolve(y, np.exp(-np.arange(200) / 30) * np.sin(np.arange(200) * .35), 'same') * .4 + y
    body *= np.exp(-np.arange(n) / SR * 2.0); return np.stack([body * .9, body], 1)
def note(t, f, v=.3, seed=0, bright=.5): put(pluck(f, 1.8, bright, seed), t, v, 0, .3, mus); put(pluck(f * 1.5, 1.8, bright, seed + 77), t + .012, v * .35, 0, .3, mus)

# ---------- атмосфера ----------
crowd = load(HERE / 'src/crowd.mp3', 4, 21)
put(env(crowd, [(0, .6), (2.9, .6), (3.0, .25), (5.9, .25), (6.0, .75), (9.0, .7), (10.5, .9), (12.9, 1), (14.5, .0)]), 0, .55, .05, .4)
wind = load(LIB / 'bigsoundbank/0595.flac', 0, 37.5)
put(env(wind, [(0, .2), (9, .25), (12, .45), (17.5, .55), (20.4, .6), (20.5, .0), (30.5, 0), (30.6, .25), (37.5, .2)]), 0, .5, .3, .5)
put(load(HERE / 'src/truck.mp3', 6, 3.2), 17.4, .6, .1, 1.2)                                      # грузовик уезжает
put(load(HERE / 'src/birds.mp3', 5, 7), 30.5, .45, .5, 1.0)
static = load(HERE / 'src/static.mp3', 2, 7)
put(env(static, [(0, .5), (1.4, .7), (1.6, .2), (7, .15)]), 23.5, .22, .1, .5)
put(lib('sfx-kit/sounds/digital/digital-radio.wav'), 23.7, .25)

# ---------- события ----------
for t in (3.05, 4.25): put(lib('sfx-kit/sounds/whooshes/whoosh-fast-soft.wav'), t - .05, .4); put(lib('sfx-kit/sounds/foley/foley-paper-slide.wav'), t + .3, .6); put(lib('sfx-kit/sounds/impacts/impact-light-firm.wav'), t + .42, .5)
steps = load(LIB / 'bigsoundbank/2890.flac', 0, 2.0)
thud = lib('sfx-kit/sounds/impacts/impact-heavy-soft.wav')
for k in range(9): t = 9.0 + k * .4; put(steps[:int(.3 * SR)], t, .55); put(thud, t, .35)   # цепь шагает
put(lib('bigsoundbank/1929.flac')[:int(3.6 * SR)], 10.8, .55, .05, .4)                    # сердце
put(lib('sfx-kit/sounds/whooshes/whoosh-medium-hard.wav'), 12.85, .8)
put(lib('sfx-kit/sounds/foley/foley-fabric-slide.wav'), 12.95, .9)
put(thud, 12.95, .7)
for k in range(5): put(thud, 14.6 + k * .42, .5); put(steps[:int(.25 * SR)], 14.6 + k * .42, .4)   # сапоги у шарфа
put(lib('sfx-kit/sounds/foley/foley-fabric-touch.wav'), 16.45, .9); put(lib('sfx-kit/sounds/whooshes/whoosh-fast-medium.wav'), 16.5, .6)
for t in (20.55, 20.9): put(lib('sfx-kit/sounds/foley/foley-paper-slide.wav'), t, .7); put(lib('sfx-kit/sounds/impacts/impact-light-firm.wav'), t + .35, .4)
put(thud, 21.6, .9); put(lib('sfx-kit/sounds/mechanical/mechanical-latch-heavy.wav') if (LIB / 'sfx-kit/sounds/mechanical/mechanical-latch-heavy.wav').exists() else thud, 21.62, .5)
put(lib('sfx-kit/sounds/everyday-props/props-doorbell.wav'), 26.95, .6)
put(lib('sfx-kit/sounds/impacts/impact-deep-soft.wav'), 32.2, .9, 0, .4)

# ---------- домбра ----------
D3, E3, F3, G3, A3, C4, D4, Fs3, B3 = 146.8, 164.8, 174.6, 196.0, 220.0, 261.6, 293.7, 185.0, 246.9
minor = [D3, A3, F3, A3, G3, F3, E3, D3]
for i in range(14): note(i * .65, minor[i % 8], .3, i)                       # площадь: ре минор, шаг 0.65 с
tt = np.arange(int(5.5 * SR)) / SR                                            # гул напряжения 9–14.5
dr = (np.sin(2 * np.pi * 55 * tt) + .5 * np.sin(2 * np.pi * 58.3 * tt)) * np.minimum(1, tt / 1.5)
put(np.stack([dr, dr], 1), 9.0, .14, .5, .4, mus)
for i, (t, f) in enumerate([(17.6, D4), (18.9, A3), (20.2, F3)]): note(t, f, .28, 30 + i, .35)   # поле: редкие ноты
for i, (t, f) in enumerate([(23.6, D3), (24.25, Fs3), (24.9, A3), (25.55, D4), (26.2, A3), (27.3, G3), (27.95, B3), (28.6, D4), (29.25, A3), (29.9, Fs3)]): note(t, f, .26, 40 + i, .45)
for k in range(16):                                                           # утро: қағыс ре мажор
    t = 32.2 + k * .14
    for j, f in enumerate([D3, A3, Fs3 * 2]): put(pluck(f, 1.2, .55, 100 + k * 3 + j), t + j * .008, .2 * (1 if k % 4 == 0 else .65), 0, .2, mus)
for i, (t, f) in enumerate([(34.6, D4), (35.25, A3), (35.9, Fs3), (36.55, D3)]): note(t, f, .3, 60 + i, .45)

# сведение: музыка под событиями, общий хвост
mix = out + mus * .9
fade = np.ones(N); fade[-int(.6 * SR):] = np.linspace(1, 0, int(.6 * SR)); mix *= fade[:, None]
mix /= np.abs(mix).max() / .9
sw = HERE / 'mix_full.wav'
subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '2', '-i', '-', str(sw)], input=mix.astype(np.float64).tobytes())
print('→', sw)
