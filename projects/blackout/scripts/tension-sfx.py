"""Тревожные удары в стиле трейлера (разбор How It Ends): саб-удар ~50 Гц с хвостом 2–3 с,
низкая пульсация между ударами, обратный набег в удар. Пишет wav в assets/music/ (не в git)."""
import numpy as np, wave, os
SR = 44100; OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'music')
def save(name, x):
    x = x / (np.abs(x).max() + 1e-9) * .89
    st = np.stack([x, np.roll(x, 90)], 1)  # лёгкая ширина
    w = wave.open(os.path.join(OUT, name), 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close()
def lp(x, fc):  # однополюсный фильтр с меняющейся частотой среза
    y = np.zeros_like(x); a = 1 - np.exp(-2 * np.pi * np.asarray(fc) / SR) * np.ones_like(x); s = 0.
    for i in range(len(x)): s += a[i] * (x[i] - s); y[i] = s
    return y
def saw(f, t, ph=0): return 2 * ((f * t + ph) % 1) - 1
def braam(d=3.6, f0=55.):
    t = np.arange(int(d * SR)) / SR; rng = np.random.default_rng(7)
    env = np.minimum(t / .04, 1) * np.exp(-t / 1.1)
    sub = np.sin(2 * np.pi * (52 * t - 4 * t * t / d)) * np.exp(-t / 1.6)          # саб с лёгким падением тона
    cl = sum(saw(f0 * m * (1 + dt), t, rng.random()) for m, dt in [(1, 0), (1, .006), (1, -.005), (1.5, .003), (2, -.004), (2.38, .002)])
    cut = 180 + 1400 * np.exp(-t / .35)                                            # «рёв» открывается и гаснет
    br = np.tanh(2.2 * lp(cl, cut)) * env
    hit = lp(rng.standard_normal(len(t)), 900) * np.exp(-t / .05) * .8              # удар-транзиент
    return 1.0 * sub + .55 * br + hit
def pulse(d=8., bpm=84):
    t = np.arange(int(d * SR)) / SR; per = 60 / bpm; ph = t % per
    k = np.exp(-ph / .09) + .6 * np.exp(-np.maximum(ph - .18, 0) / .07) * (ph > .18)  # «тук-тук», как сердце
    return np.sin(2 * np.pi * 46 * t) * k * np.minimum(t / 2, 1) + .15 * lp(np.random.default_rng(3).standard_normal(len(t)), 120)
def swell(d=1.6):
    b = braam(d + .4)[:int(d * SR)][::-1]; t = np.arange(len(b)) / SR
    return b * (t / d) ** 2.2
save('t-braam.wav', braam()); save('t-braam-lo.wav', braam(4.5, 41.2)); save('t-pulse.wav', pulse()); save('t-swell.wav', swell())
print('ok')
