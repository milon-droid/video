"""Дыхание между фразами: python3 pauzy.py <вход> <выход> [конец=.55] [мин=.13] — каждая пауза в записи растягивается до «конец» секунд (комнатным шумом той же паузы)"""
import sys, wave, numpy as np
a, b = sys.argv[1:3]; T = float(sys.argv[3]) if len(sys.argv) > 3 else .55; M = float(sys.argv[4]) if len(sys.argv) > 4 else .13
w = wave.open(a); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()); h = sr // 100; n = len(x) // h
e = np.sqrt((x[:n * h].astype(float).mean(1).reshape(n, h) ** 2).mean(1)); q = e < max(60, e.max() * .025); O = []; i = 0; L = []
while i < n:
    j = i
    while j < n and q[j] == q[i]: j += 1
    s = x[i * h:j * h]; d = (j - i) / 100
    if q[i] and d >= M and i > 0 and j < n: L.append((round(i / 100, 2), round(d, 2))); k = int(max(0, T - d) * sr); m = len(s) // 2; O += [s[:m], np.zeros((k, x.shape[1]), np.int16), s[m:]]
    else: O.append(s)
    i = j
y = np.concatenate(O); v = wave.open(b, 'wb'); v.setnchannels(x.shape[1]); v.setsampwidth(2); v.setframerate(sr); v.writeframes(y.tobytes()); print(a[-6:-4], 'паузы', L, '→', round(len(y) / sr, 2), 'с')
