"""Провалы звука: места, где микс тише −45 дБ дольше 0,15 с, и резкие обрывы (падение > 22 дБ за 50 мс). python3 provaly.py [wav]"""
import wave, sys, numpy as np, os
w = wave.open(sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__)) + '/../render/mix.wav'); r = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, w.getnchannels()).mean(1) / 32768; q = r // 20
e = 20 * np.log10(np.sqrt((x[:len(x) // q * q].reshape(-1, q) ** 2).mean(1)) + 1e-6); n = 0; D = []
for i, v in enumerate(e):
    n = n + 1 if v < -45 else 0
    if n == 3: D.append(round((i - 2) * .05, 1))
O = [round(i * .05, 1) for i in range(1, len(e)) if e[i - 1] - e[i] > 22]
print('провалы', D[1:] if D and D[0] == 0 else D, 'обрывы', O, 'мин %.0f дБ' % e[4:-20].min())
