"""Проверка: слышимые паузы между репликами и внутри них не больше полсекунды. python3 pauzy_test.py [.55]"""
import json, os, sys, wave, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); M = float(sys.argv[1]) if len(sys.argv) > 1 else .55; V = json.load(open(H + '/timeline3.json'))['vo']; pr = None; bad = 0; A = []
for i, (a, b) in sorted(V.items(), key=lambda q: q[1]):
    w = wave.open(f'{H}/../assets/vo/v8/z_{i}.wav'); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, w.getnchannels()).astype(float).mean(1); h = w.getframerate() // 100; e = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); v = np.where(e > max(60, e.max() * .03))[0]
    if pr is not None: A.append((i, round(a + v[0] / 100 - pr, 2)))
    d = np.diff(v); A += [(i + ' внутри', round(g / 100, 2)) for g in d if g > 30]; pr = a + v[-1] / 100
B = [q for q in A if q[1] > M]; print('✗ ДЛИННАЯ ПАУЗА' if B else '✓ паузы', B, 'самая длинная', max(q[1] for q in A), 'между репликами в среднем', round(np.mean([q[1] for q in A if ' ' not in q[0]]), 2)); sys.exit(bool(B))
