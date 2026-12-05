#!/usr/bin/env python3
"""Настоящий шёпот из обычной записи (LPC-вокодер: форманты/артикуляция — из записи, голосовые связки → шум дыхания).
Для голосов, которые не шепчут по тегу [whispers] (Бека/Jusup, 2026-12-05).  python3 tools/whisperize.py in.wav out.wav [--mix 0.15]
--mix — доля исходного голоса (0 = чистый шёпот)."""
import sys, subprocess, argparse, numpy as np
p = argparse.ArgumentParser(); p.add_argument('src'); p.add_argument('out'); p.add_argument('--mix', type=float, default=0.0); a = p.parse_args()
sr = 44100
x0 = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', a.src, '-ac', '1', '-ar', str(sr), '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(float) / 32768
x = np.append(x0[0], x0[1:] - .95 * x0[:-1])  # предыскажение: LPC лучше ловит верхние форманты
# 2026-12-05: «как робот» — была примесь голоса 12 % и шаг 256; теперь чистый шум, шаг 128, предыскажение
N, H, P = 1024, 128, 36; w = np.hanning(N); y = np.zeros(len(x) + N); rng = np.random.default_rng(1)
def lpc(f):
    r = np.correlate(f, f, 'full')[N - 1:N + P]; r[0] *= 1.0001
    if r[0] < 1e-9: return None, 0
    A = np.array([[r[abs(i - j)] for j in range(P)] for i in range(P)]); c = np.linalg.solve(A, r[1:P + 1])
    return np.concatenate([[1], -c]), r[0] - c @ r[1:P + 1]
for i in range(0, len(x) - N, H):
    f = x[i:i + N] * w; c, g = lpc(f)
    if c is None: continue
    e = rng.standard_normal(N) * np.sqrt(max(g, 0) / N)
    Hs = 1 / np.fft.rfft(c, N); out = np.fft.irfft(np.fft.rfft(e) * Hs, N) * w
    y[i:i + N] += out
from scipy.signal import lfilter; y = lfilter([1], [1, -.95], y[:len(x)]); x = x0; y *= np.sqrt((x ** 2).mean() / max((y ** 2).mean(), 1e-12)); y = (1 - a.mix) * y + a.mix * x
y = y / max(1e-9, np.abs(y).max()) * .8
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', 'highpass=f=350:p=1,highshelf=f=3000:g=18,equalizer=f=900:t=q:w=1.2:g=-7,equalizer=f=2200:t=q:w=1:g=-5', a.out], input=(y * 32767).astype(np.int16).tobytes(), check=True)
