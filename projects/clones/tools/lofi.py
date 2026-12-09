# Лоу-фай подложка под голос: родес-аккорды, мягкий бит, треск винила, без верхов. python3 lofi.py out.wav 52
import sys, numpy as np, wave
from scipy.signal import butter, lfilter
SR = 44100; out, dur = sys.argv[1], float(sys.argv[2]); BPM = 88; B = 60 / BPM; N = int(SR * (dur + 2))
L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(11)
def T(d): return np.arange(int(SR * d)) / SR
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, f): b, a = butter(2, f / (SR / 2)); return lfilter(b, a, x)
def add(t, s, g, p=0.):
    i = int(t * SR); j = min(N, i + len(s));
    if i < N: L[i:j] += s[:j - i] * g * (1 - max(0, p)); R[i:j] += s[:j - i] * g * (1 + min(0, p))
def rhodes(m, d):
    t = T(d); f = hz(m); s = np.sin(2 * np.pi * f * t + .8 * np.sin(2 * np.pi * f * t) * np.exp(-t * 3)) + .2 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 4)
    return s * np.exp(-t * 1.1) * np.minimum(1, t * 120) * (1 + .15 * np.sin(2 * np.pi * 4.5 * t))
def kick():
    t = T(.4); return np.sin(2 * np.pi * np.cumsum(50 + 70 * np.exp(-t * 30)) / SR) * np.exp(-t * 9)
def snare():
    t = T(.3); return lp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 16) * .6 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) * .3
def hat():
    t = T(.05); return lp(rng.standard_normal(len(t)), 5000) * np.exp(-t * 80) * .15
CH = [[52, 59, 62, 66, 67], [48, 55, 59, 62, 64], [45, 52, 55, 59, 60], [47, 54, 57, 59, 63]]  # Em9 Cmaj9 Am9 B7
bar = 4 * B; nb = int(dur / bar) + 1
for b in range(nb):
    t0 = b * bar; ch = CH[b % 4]
    add(t0, rhodes(ch[0] - 12, bar), .35)
    for k, m in enumerate(ch[1:]): add(t0 + k * .025, rhodes(m, bar * .95), .16, (k - 2) * .2)
    add(t0 + 2.5 * B, rhodes(ch[2] + 12, B * 1.2), .07, .3)
    for kk in (0, 1.75, 2.5): add(t0 + kk * B, kick(), .5)
    for kk in (1, 3): add(t0 + kk * B + .02, snare(), .35)
    for k in range(8): add(t0 + k * B / 2 + (.03 if k % 2 else 0), hat(), 1, .2)
cr = (rng.random(N) > .9993) * rng.standard_normal(N) * .5 + lp(rng.standard_normal(N), 1200) * .01
L += cr; R += cr
L = lp(L, 3800); R = lp(R, 3800)
end = int(SR * dur); fade = np.ones(end); fade[:int(SR * .5)] = np.linspace(0, 1, int(SR * .5)); fade[-int(SR * 2):] = np.linspace(1, 0, int(SR * 2))
st = np.stack([L[:end] * fade, R[:end] * fade], 1); st = st / np.abs(st).max() * .85
w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close(); print('ok')
