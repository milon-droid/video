"""Вставить паузы по меткам: python3 rez.py <вход> <выход> сек:длина … (края по 8 мс сглажены)"""
import sys, wave, numpy as np
w = wave.open(sys.argv[1]); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float); O = []; a = 0; n = sr // 125
for q in sys.argv[3:] + ['999:0']:
    t, d = map(float, q.split(':')); s = x[a:int(t * sr)].copy(); a = int(t * sr)
    if O: s[:n] *= np.linspace(0, 1, n)
    if d: s[-n:] *= np.linspace(1, 0, n)
    O += [s, np.zeros(int(d * sr))]
y = np.concatenate(O).astype(np.int16); v = wave.open(sys.argv[2], 'wb'); v.setnchannels(1); v.setsampwidth(2); v.setframerate(sr); v.writeframes(y.tobytes()); print('паузы вставлены', round(len(y) / sr, 2))
