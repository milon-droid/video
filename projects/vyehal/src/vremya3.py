"""Время v3: планы и реплики считаются от длины записанного голоса. Реплика: (id, с какой секунды плана). Снимаем 12 к/с, сдаём 24."""
import json, os, wave, numpy as np
FPS, KEY = 24, 12; VO = os.path.dirname(os.path.abspath(__file__)) + '/../assets/vo/v3/'; d = {**{k: 1.4 for k in ('05r', '05p', '06p', '06r', '07p', '07r', '08p', '09p', '09r')}, **json.load(open(VO + 'durations.json'))}
a4 = .30 + d['04r'] + .12; a5 = a4 + d['04p'] + .30; a5p = a5 + d['05r'] + .55; r2 = .85 + d['02r'] + .10; r3 = .30 + d['03r'] + .10; r6 = .30 + d['06p'] + .15
KP = 1.55                                                        # капля касается кнопки
PLAN = [('hrap', 3.0, []), ('kap', 2.5, []), ('glaz', .15 + d['01r'] + .55, [('01r', .15)]), ('kom', .10 + d['01p'] + .55, [('01p', .10)]),
 ('pol', r2 + d['02p'] + .40, [('02r', .85), ('02p', r2)]), ('shch', r3 + d['03p'] + .35, [('03r', .30), ('03p', r3)]), ('dush', a5p + d['05p'] + .45, [('04r', .30), ('04p', a4), ('05r', a5), ('05p', a5p)]),
 ('kart', r6 + d['06r'] + .15, [('06p', .30), ('06r', r6)]), ('got', .20 + d['07p'] + .45, [('07p', .20)]), ('dver', 1.5, []), ('lico', .30 + d['09p'] + .45, [('09p', .30)]), ('rkom', 1.9 + d['09r'] + 1.0, [('09r', 1.9)])]
SOL = (round((a5 + 1.2) * KEY) / KEY, 17 / 12)                        # вставка «солнце» внутри плана dush: когда и сколько
PLAN = [(k, round(round(x * KEY) / KEY, 4), r) for k, x, r in PLAN]; DUR = {k: x for k, x, _ in PLAN}; REP = {k: r for k, _, r in PLAN}; ORDER = [k for k, _, _ in PLAN]; ST = {}; END = 0
for k in ORDER: ST[k] = END; END = round(END + DUR[k], 4)
N = {k: int(round(DUR[k] * KEY)) + 1 for k in ORDER}; KOGO = {'r': 'R', 'p': 'F'}; _E = {}
def ogib(i):                                                     # огибающая голоса 0..1 по ключевым кадрам: рот открывается по звуку
    if i not in _E: w = wave.open(VO + i + '.wav'); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float).reshape(-1, w.getnchannels()).mean(1); n = int(w.getframerate() / KEY); e = np.array([np.sqrt((x[j:j + n] ** 2).mean()) for j in range(0, len(x), n)]); _E[i] = np.clip(e / np.percentile(e, 92), 0, 1.15) ** .7
    return _E[i]
def rot(p, who, t):
    for i, a in REP[p]:
        if KOGO[i[2]] == who:
            e = ogib(i); q = (t - a) * KEY
            if 0 <= q < len(e): return float(np.interp(q, range(len(e)), e))
    return 0.
govorit = lambda p, who, t: any(KOGO[i[2]] == who and a <= t <= a + d[i] for i, a in REP[p])
if __name__ == '__main__': print({k: DUR[k] for k in ORDER}, 'всего', END, 'ключевых', sum(N.values()))
