"""Химэдзи: голос → монтажный лист из коротких кусков. python3 timeline4.py → ui/timeline4.js, src/timeline4.json
Кусок: (реплика, слово-якорь или сдвиг в секундах, источник, приметы). Источник: 3d:<план> | img:<файл в assets> | vid:<mp4 автора> | karta.
Приметы: f — какая часть съёмки (0..1), z — наезд от/до, p — точка внимания от/до, tr — вход: cut, whip, whip-, zoom, flash; card — широкий кадр карточкой; bw — чёрно-белый."""
import json, os, re, subprocess, wave, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; VO = f'{P}/assets/vo/v2'
from lines import L as LR
def dur(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout) if os.path.exists(f) else None
def kraya(f):                                                      # тишина в начале и в конце записи
    w_ = wave.open(f); x = np.frombuffer(w_.readframes(w_.getnframes()), '<i2').reshape(-1, w_.getnchannels()).astype(float).mean(1); h = w_.getframerate() // 100; e = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); v = np.where(e > max(60, e.max() * .03))[0]; return v[0] / 100, (len(e) - v[-1]) / 100
# слышимая пауза между репликами: .44, на поворотах .5 — больше полсекунды нельзя (отзыв на v7)
PAUZA = {i: .44 for i, _, _ in LR}; PAUZA.update({i: .50 for i in 'i1 m1 g1 c1 w1 o1 k1 q1 q4 q5 q6 q8 q7'.split()}); KR = {i: kraya(f'{VO}/z_{i}.wav') for i, _, _ in LR}; ID = [i for i, _, _ in LR]
GAP = {i: PAUZA[i] - KR[i][0] - KR[p][1] for p, i in zip(ID, ID[1:])}; GAP[ID[0]] = 0; t = 0; V = {}
W = json.load(open(f'{VO}/words.json')) if os.path.exists(f'{VO}/words.json') else {}
for i, s, _ in LR: t += GAP[i]; d = dur(f'{VO}/z_{i}.wav') or len(s) / 14.5; V[i] = [round(t, 3), round(t + d, 3)]; t += d
def starts(i):
    s = next(s for j, s, _ in LR if j == i).split(); st = W.get(i); a, b = V[i]
    if st and len(st) == len(s): return s, [a + x for x in st]
    q = [len(z) + 2 for z in s]; return s, [a + sum(q[:n]) / sum(q) * (b - a) for n in range(len(s))]
def w(i, k, nth=0):
    ws, st = starts(i); hits = [n for n, q in enumerate(ws) if (q.lower().strip('.,:!?') == k.lower() if len(k) < 4 else q.lower().startswith(k.lower()))]; assert len(hits) > nth, (i, k); return st[hits[nth]]
A = 'img:assets/anime/'; R = 'img:assets/arhiv/'; F = 'img:assets/foto/'
E5 = ((.5, .5), (.5, .5))
CUTS = [
 ('h1', 0., '3d:h1', dict(f=(.0, .52), z=(1.0, 1.06), p=((.5, .5), (.5, .45)))),
 ('h1', 'Бесконечный', '3d:h3', dict(f=(.0, .42), z=(1.0, 1.05), p=E5, tr='flash')),
 ('h1', 'Комнаты', A + 'nakime-1.jpg', dict(z=(1.0, 1.14), p=((.34, .5), (.62, .5)), tr='zoom')),
 ('h1', 'коридоры', '3d:h3', dict(f=(.45, 1.), z=(1.0, 1.05), p=E5, tr='cut')),
 ('h1', 'и@-0.1', A + 'tandziro.jpg', dict(z=(1.0, 1.16), p=((.40, .5), (.46, .5)), tr='zoom')),
 ('h2', -.15, F + 'temno.jpg', dict(z=(1.0, 1.10), p=E5, tr='fade')),
 ('h2', 'Веришь,', F + 'nebo.jpg', dict(z=(1.0, 1.12), p=E5, tr='fade')),
 ('h2', 'на@-0.1', '3d:e1', dict(f=(.0, .34), z=(1.0, 1.06), p=E5, tr='fade')),
 ('i1', -.40, '3d:it', dict(f=(.0, 1.), z=(1.0, 1.0), p=E5, tr='cut')),
 ('m1', V['i1'][0] - .40 + 2.8 - V['m1'][0], '3d:r1', dict(f=(.0, .62), z=(1.0, 1.06), p=E5, tr='cut')),
 ('m1', 'все', R + 'sekigahara.jpg', dict(z=(1.0, 1.30), p=((.30, .5), (.62, .55)), tr='fade')),
 ('m1', 'И', '3d:r1', dict(f=(.62, 1.), z=(1.6, 1.35), p=((.45, .60), (.5, .58)), tr='flash')),
 ('m2', -.15, R + 'ieyasu.jpg', dict(z=(1.0, 1.55), p=((.5, .42), (.5, .43)), tr='fade')),
 ('m2', 'Скоро', 'karta1', dict(tr='fade')),
 ('m3', -.15, 'karta2', dict(tr='fade')),
 ('m3', 'наследник', R + 'hideyori.jpg', dict(z=(1.0, 1.22), p=((.46, .5), (.46, .42)), tr='fade')),
 ('m4', -.15, R + 'sekigahara2.jpg', dict(z=(1.0, 1.10), p=((.25, .5), (.50, .5)), tr='fade')),
 ('m4', 'И', R + 'terumasa.jpg', dict(z=(1.0, 1.25), p=((.5, .5), (.52, .38)), tr='fade')),
 ('m4', 'строит', 'karta3', dict(tr='fade')),
 ('m5', -.30, '3d:g1', dict(f=(.0, .34), z=(1.0, 1.06), p=E5, tr='fade')),
 ('g1', -.36, '3d:g1', dict(f=(.34, 1.), z=(1.15, 1.0), p=((.5, .5), (.5, .5)), tr='cut')),
 ('b1', -.15, '3d:b1', dict(f=(.0, .55), z=(1.0, 1.06), p=E5, tr='fade')),
 ('b1', 'внизу', F + 'osnovanie.jpg', dict(z=(1.0, 1.12), p=((.5, .6), (.5, .42)), tr='fade')),
 ('b1', 'Демон', A + 'muzan-1.jpg', dict(z=(1.0, 1.12), p=((.46, .5), (.50, .5)), tr='zoom')),
 ('b1', 'Самурай', '3d:b1', dict(f=(.58, 1.), z=(1.35, 1.2), p=((.55, .58), (.52, .55)), tr='cut')),
 ('b2', -.15, '3d:b2', dict(f=(.0, .55), z=(1.0, 1.06), p=E5, tr='fade')),
 ('b2', 'На', '3d:b2', dict(f=(.55, 1.), z=(1.3, 1.1), p=((.5, .42), (.5, .45)), tr='cut')),
 ('b3', -.15, '3d:e1', dict(f=(.36, .62), z=(1.15, 1.1), p=((.5, .5), (.5, .5)), tr='fade')),
 ('b3', 'А', '3d:b3', dict(f=(.0, .60), z=(1.0, 1.05), p=E5, tr='shtor')),
 ('b3', 'Этот', '3d:b3', dict(f=(.60, 1.), z=(1.7, 1.5), p=((.5, .50), (.52, .42)), tr='cut')),
 ('b4', -.15, F + 'balki.jpg', dict(z=(1.0, 1.12), p=E5, tr='fade')),
 ('b4', 'Поэтому', '3d:b4', dict(f=(.0, 1.), z=(1.0, 1.06), p=E5, tr='fade')),
 ('c1', -.20, '3d:c1', dict(f=(.0, .62), z=(1.0, 1.06), p=E5, tr='fade')),
 ('c1', 'Верили,', F + 'ryby.jpg', dict(z=(1.0, 1.12), p=E5, tr='fade')),
 ('e1', -.15, '3d:f1', dict(f=(.0, .45), z=(1.0, 1.06), p=E5, tr='flash')),
 ('e1', 'И', '3d:e1', dict(f=(.62, 1.), z=(1.0, 1.06), p=E5, tr='fade')),
 ('w1', -.20, '3d:w1', dict(f=(.0, .95), z=(1.0, 1.05), p=E5, tr='fade')),
 ('w2', -.15, '3d:w2', dict(f=(.0, 1.), z=(1.0, 1.0), p=E5, tr='cut')),
 ('w3', -.15, A + 'nakime-2.jpg', dict(z=(1.0, 1.25), p=((.42, .5), (.52, .5)), tr='zoom')),
 ('w3', 'А', '3d:w4', dict(f=(.0, .42), z=(1.0, 1.05), p=E5, tr='fade')),
 ('w4', -.15, '3d:w4', dict(f=(.42, 1.), z=(1.05, 1.15), p=((.5, .5), (.5, .45)), tr='cut')),
 ('w4', 'А', '3d:w5', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='cut')),
 ('w5', -.15, '3d:w6', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='cut')),
 ('o1', -.30, F + 'mushkety.jpg', dict(z=(1.0, 1.10), p=E5, tr='fade')),
 ('o1', 'Только', '3d:q1', dict(f=(.0, .45), z=(1.0, 1.05), p=E5, tr='fade')),
 ('o1', 'Иэясу', R + 'osaka_bashnya.jpg', dict(z=(1.0, 1.35), p=((.5, .5), (.22, .30)), tr='flash')),
 ('o2', -.15, R + 'senhime.jpg', dict(z=(1.0, 1.45), p=((.44, .5), (.47, .36)), tr='fade')),
 ('o2', 'В', R + 'sen_honda.jpg', dict(z=(1.0, 1.25), p=((.40, .5), (.52, .5)), tr='fade')),
 ('o3', -.25, '3d:o3', dict(f=(.0, 1.), z=(1.0, 1.08), p=E5, tr='flash')),
 ('k1', -.25, '3d:k1', dict(f=(.0, 1.), z=(1.0, 1.06), p=E5, tr='myag')),
 ('k2', -.15, F + 'koridor.jpg', dict(z=(1.0, 1.12), p=E5, tr='fade')),
 ('k2', 'стала', '3d:k2', dict(f=(.0, 1.), z=(1.0, 1.08), p=((.5, .5), (.52, .48)), tr='fade')),
 ('k3', -.15, '3d:k3', dict(f=(.0, .72), z=(1.0, 1.10), p=((.5, .5), (.5, .5)), tr='myag')),
 ('k3', 'И', R + 'sen_yoshitoshi.jpg', dict(z=(1.0, 1.15), p=((.5, .40), (.5, .32)), tr='fade')),
 ('q1', -.40, '3d:q1', dict(f=(.45, 1.), z=(1.0, 1.05), p=E5, tr='myag')),
 ('q2', -.15, '3d:q2', dict(f=(.0, .75), z=(1.0, 1.06), p=E5, tr='flash')),
 ('q2', 'А', R + 'set1.jpg', dict(z=(1.0, 1.14), p=((.5, .55), (.55, .50)), tr='fade')),
 ('q3', -.15, '3d:q3', dict(f=(.0, 1.), z=(1.0, 1.04), p=E5, tr='fade')),
 ('q4', -.20, A + 'nakime-3.jpg', dict(z=(1.0, 1.14), p=((.5, .5), (.52, .45)), tr='fade')),
 ('q4', 'А', '3d:l1', dict(f=(.0, 1.), z=(1.0, 1.06), p=E5, tr='fade')),
 ('q5', -.12, '3d:b3', dict(f=(.10, .60), z=(1.25, 1.1), p=E5, tr='cut')),
 ('q8', -.12, '3d:b1', dict(f=(.10, .62), z=(1.0, 1.06), p=E5, tr='cut')),
 ('q8', 'Соберём', '3d:f1', dict(f=(.45, 1.), z=(1.0, 1.06), p=E5, tr='fade')),
 ('q7', -.15, '3d:f2', dict(f=(.0, 1.), z=(1.0, 1.10), p=((.5, .5), (.5, .55)), tr='myag')),
]
K = []
for i, a, src, o in CUTS:
    sh = 0
    if isinstance(a, str) and '@' in a: a, sh = a.split('@')[0], float(a.split('@')[1])                      # «слово@-0.3»: сдвиг от слова
    if isinstance(a, str): q, n = (a.split(':')[0], int(a.split(':')[1])) if re.search(r':\d$', a) else (a, 0); x = w(i, q, n) - .06 + sh
    else: x = max(0, V[i][0] + a)
    K.append(dict(a=round(round(x * 30) / 30, 4), i=i, src=src, **{'tr': 'cut', **o}))
_im = [q[2] for q in CUTS if q[2].startswith('img:')]; assert len(_im) == len(set(_im)), ('КАРТИНКА ДВАЖДЫ', [x for x in set(_im) if _im.count(x) > 1])      # просьба автора: одну картинку два раза не ставить
DUR = round((V['q7'][1] + 1.3) * 30) / 30
for p, q in zip(K, K[1:] + [dict(a=DUR)]): p['b'] = q['a']
SM = set('в и на не за с у а но под из для что её'.split()); caps = []; KEY = re.compile('xx')
for i, s, _ in LR:
    ws, st = starts(i); b = V[i][1]; ch = []
    for j, x in enumerate(ws):
        if ch and len(' '.join(ws[z] for z in ch[-1])) + 1 + len(x.rstrip('.,:!?')) <= 18 and len(ch[-1]) < 4 and not re.search(r'[.!?:,]$', ws[ch[-1][-1]]): ch[-1].append(j)
        else:
            c = [j]
            while ch and len(ch[-1]) > 1 and ws[ch[-1][-1]].lower() in SM: c.insert(0, ch[-1].pop())
            ch.append(c)
    for g, x in enumerate(ch): e = st[ch[g + 1][0]] if g + 1 < len(ch) else b + .15; caps.append(dict(a=round(st[x[0]], 3), b=round(e, 3), s=re.sub(r'[.,:]$', '', ' '.join(ws[z] for z in x)).upper(), k=False))
S = {k: [round(a, 3), round(b, 3)] for k, (a, b) in V.items()}
TL = dict(dur=DUR, vo=V, shot=S, w={}, caps=caps, cuts=K, W={i: [[x.lower(), round(y, 3)] for x, y in zip(*starts(i))] for i, _, _ in LR}); json.dump(TL, open(f'{H}/timeline4.json', 'w'), ensure_ascii=False, indent=0); open(f'{P}/ui/timeline4.js', 'w').write('const TL=' + json.dumps(TL, ensure_ascii=False))
if __name__ == '__main__':
    d = [q['b'] - q['a'] for q in K]; print('всего', round(DUR, 1), 'кусков', len(K), 'средний', round(sum(d) / len(d), 2), 'коротких', [(q['i'], q['src'][-12:], round(x, 2)) for q, x in zip(K, d) if x < .5], 'длинных', [(q['i'], q['src'][-12:], round(x, 1)) for q, x in zip(K, d) if x > 3])
    N = {}
    for q, x in zip(K, d):
        if q['src'][:3] == '3d:': N[q['src'][3:]] = max(N.get(q['src'][3:], 0), x * 30 / (q['f'][1] - q['f'][0]))
    N.pop('it', 0); q5 = next(q for q in K if q['i'] == 'q5'); open(f'{H}/vm.txt', 'w').write(f"{V['q6'][0] + KR['q6'][0] - q5['a']:.2f} {w('q6', 'заново') - q5['a']:.2f} {q5['b'] - q5['a']:.3f}"); print('заново:', open(f'{H}/vm.txt').read()); print('кадров после RIFE:', ' '.join(f'{k}:{int(v) + 1}' for k, v in N.items())); json.dump({k: int(v) + 1 for k, v in N.items()}, open(f'{H}/nuzhno.json', 'w'))
