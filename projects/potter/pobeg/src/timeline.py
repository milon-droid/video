"""«Побег Дурслей»: голос → монтажный лист из коротких кусков. python3 timeline.py → ui/timeline.js, src/timeline.json
Кусок: (реплика, слово-якорь или сдвиг в секундах, источник, приметы). Источник: 3d:<план> | img:<файл в assets> | vid:<mp4 автора> | karta.
Приметы: f — какая часть съёмки (0..1), z — наезд от/до, p — точка внимания от/до, tr — вход: cut, whip, whip-, zoom, flash; card — широкий кадр карточкой; bw — чёрно-белый."""
import json, os, re, subprocess, wave, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; VO = f'{P}/assets/vo/v1'
from lines import L as L2
LR = [(i, s, '') for i, s in L2]
def dur(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout) if os.path.exists(f) else None
def kraya(f):                                                      # тишина в начале и в конце записи
    if not os.path.exists(f): return .05, .05
    w_ = wave.open(f); x = np.frombuffer(w_.readframes(w_.getnframes()), '<i2').reshape(-1, w_.getnchannels()).astype(float).mean(1); h = w_.getframerate() // 100; e = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); v = np.where(e > max(60, e.max() * .03))[0]; return v[0] / 100, (len(e) - v[-1]) / 100
# слышимая пауза между репликами: .44, на поворотах .5 — больше полсекунды нельзя (отзыв на v7)
PAUZA = {i: .44 for i, _, _ in LR}; PAUZA.update({i: .50 for i in 'i1 p1 w1 k1 t1 t6 m1 m4 g1 g2 e1 q8 q7'.split()}); KR = {i: kraya(f'{VO}/z_{i}.wav') for i, _, _ in LR}; ID = [i for i, _, _ in LR]
GAP = {i: PAUZA[i] - KR[i][0] - KR[p][1] for p, i in zip(ID, ID[1:])}; GAP[ID[0]] = 0; t = 0; V = {}
W = json.load(open(f'{VO}/words.json')) if os.path.exists(f'{VO}/words.json') else {}
for i, s, _ in LR: t += GAP[i]; d = dur(f'{VO}/z_{i}.wav') or len(s) / 14.5; V[i] = [round(t, 3), round(t + d, 3)]; t += d
def starts(i):
    s = next(s for j, s, _ in LR if j == i).split(); st = W.get(i); a, b = V[i]
    if st and len(st) == len(s): return s, [a + x for x in st]
    q = [len(z) + 2 for z in s]; return s, [a + sum(q[:n]) / sum(q) * (b - a) for n in range(len(s))]
def w(i, k, nth=0):
    ws, st = starts(i); hits = [n for n, q in enumerate(ws) if (q.lower().strip('.,:!?') == k.lower() if len(k) < 4 else q.lower().startswith(k.lower()))]; assert len(hits) > nth, (i, k); return st[hits[nth]]
K_ = 'img:assets/kadry/'; R = 'img:assets/arhiv/'
E5 = ((.5, .5), (.5, .5))
CUTS = [
 ('h1', 0., '3d:h1', dict(f=(.0, .42), z=(1.0, 1.06), p=E5)),
 ('h1', 'Военный', '3d:h1', dict(f=(.42, 1.), z=(1.35, 1.2), p=((.55, .5), (.5, .5)), tr='cut')),
 ('h1', 'На', '3d:h1b', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='cut')),
 ('h2', -.15, K_ + 'ks-066.jpg', dict(z=(1.0, 1.14), p=((.5, .4), (.5, .25)), tr='fade')),
 ('h2', 'спрячут', K_ + 's1-07-harry-hogwarts-letter.jpg', dict(z=(1.0, 1.10), p=((.55, .5), (.55, .42)), tr='fade')),
 ('h2', 'И', R + 'shtorm2.jpg', dict(z=(1.0, 1.10), p=((.36, .4), (.38, .4)), tr='flash')),
 ('i1', -.40, '3d:it', dict(f=(.0, 1.), z=(1.0, 1.0), p=E5, tr='cut')),
 ('p1', V['i1'][0] - .40 + 2.8 - V['p1'][0], K_ + 's1-08-hogwarts-letters-privet-drive.jpg', dict(z=(1.0, 1.12), p=((.46, .5), (.52, .5)), tr='cut')),
 ('p1', 'в', K_ + 'tr1-06-hogwarts-letter-cupboard.jpg', dict(z=(1.0, 1.12), p=((.52, .5), (.55, .5)), tr='fade')),
 ('p1', 'в:1', K_ + 'f1-pisma.jpg', dict(z=(1.0, 1.14), p=((.50, .4), (.52, .32)), tr='fade')),
 ('p2', -0.15, '3d:hz', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='flash')),
 ('p2', 'В', 'karta1', dict(tr='fade')),
 ('p2', 'И', '3d:dor', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='whip')),
 ('w1', 'гостиница', 'shir:assets/kadry/sr-doroga.jpg', dict(z=(1.0, 1.10), p=((.50, .5), (.5, .5)), tr='fade')),
 ('w1', 'пустоты', 'para:m-gostinica|m-gostinica-r', dict(tr='fade')),
 ('w1', 'трактир', '3d:w1b', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='fade')),
 ('w2', -0.15, '3d:w2a', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='shtor')),
 ('w2', 'Под', '3d:w2b', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='cut')),
 ('w2', 'где-то', R + 'shahta2.jpg', dict(z=(1.0, 1.14), p=((.35, .5), (.55, .5)), tr='fade')),
 ('w3', -.15, '3d:w3', dict(f=(.0, 1.), z=(1.0, 1.06), p=E5, tr='flash')),
 ('w4', -0.15, '3d:w4a', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='fade')),
 ('w4', 'Хозяин', '3d:w4', dict(f=(.0, 1.), z=(1.15, 1.0), p=((.55, .55), (.5, .5)), tr='cut')),
 ('w5', -0.15, '3d:w5a', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='fade')),
 ('w5', 'И', '3d:w5', dict(f=(.0, 1.), z=(1.0, 1.10), p=((.5, .5), (.42, .52)), tr='fade')),
 ('w6', -0.15, '3d:w6a', dict(f=(.0, 1.), z=(1.0, 1.08), p=E5, tr='fade')),
 ('w6', 'Вот', '3d:w6b', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='shtor')),
 ('k1', -.20, K_ + 'm-kadzhvit.jpg', dict(z=(1.0, 1.12), p=((.45, .5), (.60, .55)), tr='fade')),
 ('k1', 'деревня', R + 'dkadg.jpg', dict(z=(1.0, 1.10), p=((.55, .6), (.65, .7)), tr='shtor')),
 ('k1', 'Здесь', K_ + 'sr-bereg.jpg', dict(z=(1.0, 1.12), p=((.50, .5), (.50, .52)), tr='fade')),
 ('k2', -.15, R + 'u-shel.jpg', dict(z=(1.0, 1.14), p=((.75, .5), (.35, .5)), tr='fade')),
 ('k2', 'на', '3d:k2a', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='flash')),
 ('k3', -.15, '3d:k3', dict(f=(.0, 1.), z=(1.0, 1.06), p=E5, tr='fade')),
 ('k3', 'Спасли', '3d:k3b', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='cut')),
 ('k4', -.15, 'shir:assets/arhiv/u-polov.jpg', dict(z=(1.0, 1.10), p=((.70, .5), (.62, .5)), tr='fade')),
 ('k4', 'И', R + 'u-nos.jpg', dict(z=(1.0, 1.16), p=((.36, .5), (.42, .45)), tr='flash')),
 ('k4', 'Корма', 'shir:assets/arhiv/u-buks.jpg', dict(z=(1.0, 1.10), p=((.75, .5), (.28, .5)), tr='fade')),
 ('k5', -.15, R + 'u-remont.jpg', dict(z=(1.0, 1.14), p=((.42, .5), (.50, .5)), tr='fade')),
 ('t1', -.20, K_ + 'dursli-krik.jpg', dict(z=(1.0, 1.10), p=((.16, .5), (.80, .5)), tr='fade')),
 ('t1', 'меньше', '3d:t1m', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='cut')),
 ('t1', 'к', 'para:f1-hizhina|m-mayak', dict(tr='fade')),
 ('t2', -.15, 'karta2', dict(tr='fade')),
 ('t2', 'Та', '3d:t2b', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='fade')),
 ('t3', -0.15, '3d:t3a', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='fade')),
 ('t3', 'чтобы', 'karta3', dict(tr='fade')),
 ('t4', -.15, '3d:t4', dict(f=(.0, 1.), z=(1.0, 1.08), p=((.5, .5), (.45, .55)), tr='cut')),
 ('t4', 'Погибли', R + 'droits1.jpg', dict(z=(1.20, 1.34), p=((.48, .50), (.58, .53)), tr='fade')),
 ('t5', -.15, '3d:t5', dict(f=(.0, .40), z=(1.0, 1.06), p=E5, tr='myag')),
 ('t5', 'Сюда', '3d:t5', dict(f=(.40, 1.), z=(1.45, 1.6), p=((.40, .55), (.42, .55)), tr='cut')),
 ('t6', -.20, '3d:t6', dict(f=(.0, 1.), z=(1.0, 1.06), p=E5, tr='myag')),
 ('m1', -.20, '3d:m2', dict(f=(.0, .22), z=(1.25, 1.2), p=((.5, .45), (.5, .45)), tr='flash')),
 ('m1', 'Рабочие', '3d:m1', dict(f=(.0, 1.), z=(1.0, 1.08), p=((.5, .5), (.52, .5)), tr='cut')),
 ('m2', -.15, 'shir:assets/arhiv/dfas.jpg', dict(z=(1.0, 1.10), p=((.5, .5), (.5, .45)), tr='fade')),
 ('m2', 'Лестницу', '3d:m2', dict(f=(.10, 1.), z=(1.0, 1.05), p=E5, tr='shtor')),
 ('m3', -.15, 'shir:assets/arhiv/dplan.jpg', dict(z=(1.0, 1.10), p=((.55, .5), (.5, .5)), tr='fade')),
 ('m3', 'Обычный', '3d:m3a', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='fade')),
 ('m3', 'поставили', '3d:m3', dict(f=(.0, .60), z=(1.0, 1.05), p=E5, tr='flash')),
 ('m3', 'Волны', '3d:m3', dict(f=(.60, 1.), z=(1.5, 1.4), p=((.42, .38), (.42, .40)), tr='cut')),
 ('m4', -.20, '3d:m4', dict(f=(.0, 1.), z=(1.0, 1.08), p=((.5, .5), (.5, .45)), tr='myag')),
 ('m5', -0.15, '3d:m5a', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='fade')),
 ('m5', 'Поставили', R + 'dkrest.jpg', dict(z=(1.0, 1.16), p=((.45, .5), (.45, .42)), tr='shtor')),
 ('m5', 'Двадцать', K_ + 'ks-048.jpg', dict(z=(1.0, 1.30), p=((.62, .5), (.68, .5)), tr='fade')),
 ('m6', -.15, '3d:m6', dict(f=(.0, 1.), z=(1.0, 1.10), p=((.5, .5), (.55, .55)), tr='fade')),
 ('m6', 'Мама', '3d:m6b', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='cut')),
 ('m7', -.15, '3d:m7', dict(f=(.0, .5), z=(1.0, 1.05), p=E5, tr='fade')),
 ('m7', 'И', K_ + 'ks-060.jpg', dict(z=(1.0, 1.14), p=((.74, .5), (.78, .55)), tr='fade')),
 ('g1', -.20, '3d:g1', dict(f=(.0, 1.), z=(1.0, 1.14), p=E5, tr='fade')),
 ('g2', -.20, '3d:m7', dict(f=(.30, .45), z=(1.0, 1.02), p=E5, tr='fade')),
 ('g2', 0.5, '3d:g2n', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='shtor')),
 ('g2', 'Полночь.', K_ + 'sr-mayak-ogon.jpg', dict(z=(1.0, 1.12), p=((.42, .5), (.43, .40)), tr='flash')),
 ('g2', 'И', '3d:g2', dict(f=(.0, 1.), z=(1.0, 1.08), p=((.5, .5), (.5, .48)), tr='cut')),
 ('g3', -0.15, '3d:g3b', dict(f=(.0, 1.), z=(1.0, 1.05), p=E5, tr='fade')),
 ('g3', 'пришла', K_ + 's1-09-hagrid-meets-harry.jpg', dict(z=(1.0, 1.10), p=((.30, .5), (.32, .45)), tr='fade')),
 ('g3', 'Пришёл', K_ + 'ks-033.jpg', dict(z=(1.0, 1.10), p=((.70, .5), (.66, .45)), tr='zoom')),
 ('e1', -.20, '3d:w4', dict(f=(.45, 1.), z=(1.0, 1.05), p=E5, tr='fade')),
 ('e1', 'С', '3d:m7', dict(f=(.5, 1.), z=(1.15, 1.05), p=E5, tr='fade')),
 ('e1', 'А', K_ + 'tv-08-harry-looking-up-awe.jpg', dict(z=(1.0, 1.08), p=((.5, .5), (.5, .45)), tr='fade')),
 ('e1', 'Отсюда:1', K_ + 'm-hogvarts.jpg', dict(z=(1.0, 1.10), p=((.52, .5), (.55, .45)), tr='myag')),
 ('q8', -.12, '3d:w3', dict(f=(.30, 1.), z=(1.0, 1.06), p=E5, tr='fade')),
 ('q8', 'Соберём', '3d:m2', dict(f=(.45, 1.), z=(1.0, 1.06), p=E5, tr='fade')),
 ('q7', -.15, '3d:t6', dict(f=(.0, 1.), z=(1.10, 1.0), p=E5, tr='myag')),
]
K = []
for i, a, src, o in CUTS:
    sh = 0
    if isinstance(a, str) and '@' in a: a, sh = a.split('@')[0], float(a.split('@')[1])                      # «слово@-0.3»: сдвиг от слова
    if isinstance(a, str): q, n = (a.split(':')[0], int(a.split(':')[1])) if re.search(r':\d$', a) else (a, 0); x = w(i, q, n) - .06 + sh
    else: x = max(0, V[i][0] + a)
    K.append(dict(a=round(round(x * 30) / 30, 4), i=i, src=src, **{'tr': 'cut', **o}))
_im = [q[2] for q in CUTS if q[2][:4] in ('img:', 'shir', 'para')]; assert len(_im) == len(set(_im)), ('КАРТИНКА ДВАЖДЫ', [x for x in set(_im) if _im.count(x) > 1])      # просьба автора: одну картинку два раза не ставить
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
TL = dict(dur=DUR, vo=V, shot=S, w={}, caps=caps, cuts=K, W={i: [[x.lower(), round(y, 3)] for x, y in zip(*starts(i))] for i, _, _ in LR}); json.dump(TL, open(f'{H}/timeline.json', 'w'), ensure_ascii=False, indent=0); open(f'{P}/ui/timeline.js', 'w').write('const TL=' + json.dumps(TL, ensure_ascii=False))
if __name__ == '__main__':
    d = [q['b'] - q['a'] for q in K]; print('всего', round(DUR, 1), 'кусков', len(K), 'средний', round(sum(d) / len(d), 2), 'коротких', [(q['i'], q['src'][-12:], round(x, 2)) for q, x in zip(K, d) if x < .5], 'длинных', [(q['i'], q['src'][-12:], round(x, 1)) for q, x in zip(K, d) if x > 3])
    N = {}
    for q, x in zip(K, d):
        if q['src'][:3] == '3d:': N[q['src'][3:]] = max(N.get(q['src'][3:], 0), x * 30 / (q['f'][1] - q['f'][0]))
    N.pop('it', 0); print('кадров после RIFE:', ' '.join(f'{k}:{int(v) + 1}' for k, v in N.items())); json.dump({k: int(v) + 1 for k, v in N.items()}, open(f'{H}/nuzhno.json', 'w'))
