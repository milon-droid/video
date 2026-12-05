#!/usr/bin/env python3
"""Высота голоса (медиана F0, Гц) у mp3/wav. Просят «низкий/глубокий» — выбирать по замеру, не по описанию (2026-12-05).
Ориентир: < 85 Гц — низкий/бас, 85–110 — средний баритон, > 110 — обычный/высокий мужской.
  python3 tools/voice-pitch.py a.mp3 b.wav ..."""
import sys, subprocess, numpy as np
def f0(p):
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'quiet', '-i', p, '-t', '20', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(float)
    fs, n, r = 16000, 1024, []
    for i in range(0, len(a) - n, 512):
        x = a[i:i + n]
        if np.sqrt((x ** 2).mean()) < 500: continue
        x = x - x.mean(); c = np.correlate(x, x, 'full')[n - 1:]; lo, hi = fs // 300, fs // 55; k = lo + np.argmax(c[lo:hi])
        if c[k] > .4 * c[0]: r.append(fs / k)
    return round(float(np.median(r))) if len(r) > 20 else 0
for p in sys.argv[1:]: print(f0(p), 'Гц', p)
