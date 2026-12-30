"""Паузы ВНУТРИ реплики длиннее MAX ужимаются до MAX (правило автора: пауза ≤ полсекунды). python3 uzhat.py <папка с z_*.wav> [.47]"""
import sys, glob, wave, numpy as np
D = sys.argv[1]; M = float(sys.argv[2]) if len(sys.argv) > 2 else .47
for f in sorted(glob.glob(D + '/z_*.wav')):
    w = wave.open(f); sr, ch = w.getframerate(), w.getnchannels(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, ch); h = sr // 100; e = np.sqrt((x[:len(x) // h * h].astype(float).mean(1).reshape(-1, h) ** 2).mean(1)); v = np.where(e > max(60, e.max() * .03))[0]; cut = [(v[i], v[i + 1]) for i in np.where(np.diff(v) > M * 100 + 1)[0]]
    if not cut: continue
    n = int(.012 * sr); O = []; p = 0; r = np.linspace(0, 1, n)[:, None]
    for a, b in cut:
        k = int(M * sr / 2); A, B = a * h + k, b * h - k; y = x[p:A + n].astype(float); y[-n:] = y[-n:] * (1 - r) + x[B:B + n] * r; O.append(y); p = B + n
    O.append(x[p:].astype(float)); y = np.concatenate(O).astype('<i2'); w = wave.open(f, 'wb'); w.setnchannels(ch); w.setsampwidth(2); w.setframerate(sr); w.writeframes(y.tobytes()); print(f[-6:-4], 'ужато', [round((b - a) / 100, 2) for a, b in cut])
