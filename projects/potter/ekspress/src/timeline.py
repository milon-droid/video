"""«Хогвартс-экспресс»: голос → монтажный лист из коротких кусков. python3 timeline.py → ui/timeline.js, src/timeline.json
Кусок: (реплика, слово-якорь или сдвиг в секундах, источник, приметы). Источник: 3d:<план> | img:<файл в assets> | vid:<mp4 автора> | karta.
Приметы: f — какая часть съёмки (0..1), z — наезд от/до, p — точка внимания от/до, tr — вход: cut, whip, whip-, zoom, flash; card — широкий кадр карточкой; bw — чёрно-белый."""
import json, os, re, subprocess, wave, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; VO = f'{P}/assets/vo/v3'
from lines import L as L2
LR = [(i, s, '') for i, s in L2]
def dur(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout) if os.path.exists(f) else None
def kraya(f):                                                      # тишина в начале и в конце записи
    if not os.path.exists(f): return .05, .05
    w_ = wave.open(f); x = np.frombuffer(w_.readframes(w_.getnframes()), '<i2').reshape(-1, w_.getnchannels()).astype(float).mean(1); h = w_.getframerate() // 100; e = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); v = np.where(e > max(60, e.max() * .03))[0]; return v[0] / 100, (len(e) - v[-1]) / 100
# слышимая пауза между репликами: .44, на поворотах .5 — больше полсекунды нельзя (отзыв на v7)
PAUZA = {i: .44 for i, _, _ in LR}; PAUZA.update({i: .50 for i in 'i1 p1 v1 v6 v14 e1 e4 e13 e12 b1 m1 m6 m13 g9 g2 f1 q8 q7'.split()}); KR = {i: kraya(f'{VO}/z_{i}.wav') for i, _, _ in LR}; ID = [i for i, _, _ in LR]
GAP = {i: PAUZA[i] - KR[i][0] - KR[p][1] for p, i in zip(ID, ID[1:])}; GAP[ID[0]] = 0; t = 0; V = {}
W = json.load(open(f'{VO}/words.json')) if os.path.exists(f'{VO}/words.json') else {}
for i, s, _ in LR: t += GAP[i]; d = dur(f'{VO}/z_{i}.wav') or len(s) / 14.5; V[i] = [round(t, 3), round(t + d, 3)]; t += d
def starts(i):
    s = next(s for j, s, _ in LR if j == i).split(); st = W.get(i); a, b = V[i]
    if st and len(st) == len(s): return s, [a + x for x in st]
    q = [len(z) + 2 for z in s]; return s, [a + sum(q[:n]) / sum(q) * (b - a) for n in range(len(s))]
def w(i, k, nth=0):
    ws, st = starts(i); hits = [n for n, q in enumerate(ws) if (q.lower().strip('.,:!?') == k.lower() if len(k) < 4 else q.lower().startswith(k.lower()))]; assert len(hits) > nth, (i, k); return st[hits[nth]]
K_ = 'img:assets/kadry/'; R = 'img:assets/f/'
E5 = ((.5, .5), (.5, .5))
CUTS = []
def D(k, r='a', a=0., b=1.): return f'3d:{k}@{r}@{a:.2f}@{b:.2f}'                       # план, камера, часть съёмки
def A_(i, *L):                                                                     # реплика: (слово, источник, приметы…)
    for n, (a, src, *o) in enumerate(L): o = dict(o[0]) if o else {}; o = {'z': (1.0, 1.05) if src[:2] == '3d' else (1.0, 1.13), 'p': E5, 'tr': 'cut', **({'f': (0., 1.)} if src[:2] == '3d' else {}), **o}; CUTS.append((i, a, src, o))
F_ = lambda a, b, **k: dict(f=(a, b), **k)
P_ = lambda a, b, y=.5, y2=None: dict(p=((a, y), (b, y if y2 is None else y2)))
A_('h1', (0., K_ + 'f-telezhka.jpg', dict(z=(1.0, 1.14), **P_(.55, .52))), ('в', D('v10', 'a', .35, .95), dict(tr='whip')), ('А', K_ + 'f-platforma.jpg', dict(tr='flash', **P_(.30, .34))))
A_('h2', (-.15, K_ + 'hbo-harry-potter-boy-hogwarts-express-window.jpg', dict(tr='fade', **P_(.50, .52))), ('настоящий', R + 'olton.jpg', dict(tr='flash', **P_(.42, .46))), ('И', D('b2', 'a', .1, .7), dict(tr='whip')))
A_('i1', (-.40, '3d:it'))
A_('p1', (V['i1'][0] - .40 + 2.8 - V['p1'][0], K_ + 's1-07-harry-hogwarts-letter.jpg', P_(.52, .54)), ('Впереди', D('kg0', 'a', 0, .6), dict(tr='fade')), ('мост', K_ + 'f-anglia2.jpg', dict(tr='flash', **P_(.42, .48))))
A_('p2', (-.15, K_ + 'hp-gl-01.jpg', dict(tr='fade', **P_(.50, .42))), ('И', D('v9', 'a', 0, .5), dict(tr='flash')))
A_('p3', (-.15, D('e3', 'a', .35, .75)), ('И', K_ + 'hp-pl02.jpg', dict(tr='whip', **P_(.60, .56))))
A_('v1', (-.20, D('kg1'), dict(tr='fade')), ('Гарри', D('v1', 'a', 0, .8), dict(tr='fade')), ('три', K_ + 'f-platforma2.jpg', dict(tr='flash', **P_(.56, .52))))
A_('v2', (-.15, K_ + 'hp-pl01.jpg', dict(tr='fade', **P_(.50, .52))), ('Писала', K_ + 'k-vokzal.jpg', dict(tr='whip', **P_(.40, .50))), ('а', 'shir:assets/f/a-euston2.jpg', dict(tr='whip', **P_(.40, .50))))
A_('v3', (-.15, R + 'a-platf.jpg', dict(tr='whip', **P_(.45, .52))), ('нет', K_ + 'hp-pl03.jpg', dict(tr='fade', **P_(.52, .50))), ('Там', D('v4')))
A_('v4', (-.15, K_ + 'f-uizli.jpg', dict(tr='whip', **P_(.42, .38))), ('Просто', D('v5')))
A_('v6', (-.20, D('v8', 'a', 0, .5), dict(tr='fade')), ('И', 'shir:assets/f/a-pivo1.jpg', dict(tr='fade', **P_(.42, .56))))
A_('v7', (-.15, 'shir:assets/f/a-pivo2.jpg', dict(tr='whip', **P_(.60, .50))), ('Поэтому', D('v8', 'b', .3, .6)), ('чтобы', D('v8', 'c', .6, 1)))
A_('v9', (-.15, D('dugi', 'a', 0, .7)), ('и', D('dugi', 'c', .5, .9)), ('Самый', R + 'a-pankras1.jpg', dict(tr='flash', **P_(.46, .54))))
A_('v11', (-.15, D('v7', 'a', 0, .5), dict(tr='fade')), ('Красный', D('v7', 'b', .3, .6)), ('хотя', D('v7', 'd', .55, .9)), ('Это', R + 'sentpankras.jpg', dict(tr='flash', **P_(.50, .55))))
A_('v13', (-.15, D('v7', 'c', .7, 1)), ('Прямо', K_ + 'm-hogvarts.jpg', dict(tr='flash', **P_(.56, .52))))
A_('v14', (-.15, K_ + 'f-kontroler2.jpg', dict(tr='whip', **P_(.55, .50))), ('А', D('v9', 'a', .5, 1), dict(tr='flash')), ('Оставалось', D('v9', 'b', .3, .7)))
A_('v15', (-.15, R + 'a-betcheman.jpg', dict(tr='fade', **P_(.50, .50))), ('Поднял', D('zalz', 'c', .5, 1.)))
A_('v16', (-.15, D('zalz', 'd', .4, .7)), ('Гарри', K_ + 'hp-pl05.jpg', dict(tr='whip', **P_(.40, .55))), ('И', D('v10', 'b', .5, .95), dict(tr='zoom')))
A_('e1', (-.15, D('e1', 'a', 0, .8), dict(tr='flash')), ('Хогвартс', K_ + 'k-poezd.jpg', dict(tr='fade', **P_(.46, .40))))
A_('e4', (-.15, R + 'a-olton3.jpg', dict(tr='fade', **P_(.62, .56))), ('Олтон-холл', D('tabl', 'a', 0, .8), dict(tr='zoom')), ('Строим', D('e3', 'a', 0, .35), dict(tr='whip')))
A_('e6', (-.15, K_ + 'hbo-harry-potter-students-hogwarts-express-platform.jpg', dict(tr='whip', **P_(.40, .45))), ('выше', D('koleso', 'a', .1, .6)), ('Один', D('koleso', 'b', .3, .9)), ('шесть', D('koleso', 'c', .5, .9)))
A_('e7', (-.15, D('e3', 'b', .2, .6)), ('Внутри', D('e7', 'a', 0, .5)), ('По', D('e7', 'b', .4, .8)))
A_('e8', (-.15, D('topka', 'a', 0, .5)), ('Пар', D('e8', 'a', 0, .55)), ('толкает', D('e8', 'a', .55, 1.)))
A_('e10', (-.15, D('truba', 'a', 0, .5)), ('Это', D('truba', 'c', .3, .9)), ('Огонь', D('topka', 'b', .5, .8), dict(tr='flash')))
A_('e13', (-.20, D('kupe', 'a', 0, .45), dict(tr='fade')), ('Тут', D('kupe', 'a', .45, 1.)))
A_('e14', (-.15, D('kupd', 'a', 0, .6), dict(tr='fade')), ('дементор', D('kupd', 'a', .6, 1.)), ('Дверь', K_ + 'f-dementor.jpg', dict(tr='flash', **P_(.50, .55))))
A_('e12', (-.20, R + 'a-olton4.jpg', dict(tr='fade', **P_(.55, .45))), ('А', 'shir:assets/f/a-biching3.jpg', dict(tr='whip', **P_(.40, .46))), ('И', R + 'a-svalka5.jpg', dict(tr='flash', **P_(.40, .46))))
A_('b1', (-.20, D('b1', 'a', 0, .5), dict(tr='fade')), ('Сюда', R + 'a-svalka2.jpg', dict(tr='fade', **P_(.42, .56))), ('Хозяин', D('b2', 'a', 0, .5)))
A_('b2', (-.15, D('b2', 'b', .3, .6)), ('Их', D('b2', 'a', .5, 1.)), ('Паровозы', D('b1', 'c', .5, 1.)))
A_('b3', (-.15, R + 'a-svalka4.jpg', dict(tr='fade', **P_(.45, .55))), ('Двести', D('b1', 'a', .5, 1.)))
A_('b4', (-.15, R + 'a-olton1.jpg', dict(tr='fade', **P_(.30, .42))), ('Медь', D('b1', 'd', .3, .7)))
A_('b5', (-.15, D('e3', 'a', .75, 1.)), ('И', D('b6', 'c', .0, .3)), ('А', K_ + 'hp-pl04.jpg', dict(tr='flash', **P_(.50, .50))))
A_('b6', (-.15, D('b6', 'a', 0, .5)), ('Почему', D('b6', 'b', .4, .7)), ('когда', R + 'a-olton5.jpg', dict(tr='fade', **P_(.55, .50))))
A_('m1', (-.20, D('kg2'), dict(tr='fade')), ('Мост', K_ + 'f-anglia.jpg', dict(tr='flash', **P_(.45, .50))))
A_('m2', (-.15, D('m0', 'a', 0, .5), dict(tr='fade')), ('и', D('sverlo', 'c', 0, .3)))
A_('m3', (-.15, D('zub', 'a', 0, .55)), ('бормашину', D('zub', 'b', .4, .9)))
A_('m4', (-.15, D('sverlo', 'a', 0, .55), dict(tr='fade')), ('И', D('sverlo', 'd', .4, .7)), ('Вчетверо', D('sverlo', 'b', .5, .9)))
A_('m5', (-.15, K_ + 'f-volan.jpg', dict(tr='flash', **P_(.50, .55))), ('А', R + 'a-most2.jpg', dict(tr='fade', **P_(.42, .55))), ('раздробим', D('sverlo', 'a', .55, 1.)), ('сделаем', D('opal', 'c', .4, .6)))
A_('m6', (-.15, R + 'a-most1.jpg', dict(tr='fade', **P_(.45, .60))), ('Строим', D('opal', 'a', 0, .4)))
A_('m7', (-.15, D('opal', 'b', .4, .65)), ('Доски', D('opal', 'a', .65, 1.)))
A_('m8', (-.15, D('svod', 'a', 0, .5)), ('На', D('svod', 'b', .35, .6)), ('Застыла', D('svod', 'a', .5, 1.)))
A_('m17', (-.15, K_ + 'tr2-01-great-hall-wide-sorting.jpg', dict(tr='flash', **P_(.45, .55))), ('А', D('m0', 'd', .2, .5), dict(tr='fade')), ('Железа', D('svod', 'd', .6, .9)))
A_('m16', (-.15, R + 'most.jpg', dict(tr='fade', **P_(.50, .50))), ('Прямо', D('m0', 'c', .4, .8), dict(tr='whip')), ('Рон', K_ + 'n-uizli.jpg', dict(tr='flash', **P_(.36, .42))))
A_('m11', (-.15, D('m4', 'a', .3, .7), dict(tr='fade')), ('лошадь', D('m12', 'a', 0, .5), dict(tr='zoom')))
A_('m12', (-.15, D('m12', 'b', .4, .6)), ('А', R + 'a-loshad.jpg', dict(tr='whip', **P_(.40, .55))), ('И', D('m12', 'a', .5, 1.), dict(tr='zoom')))
A_('m13', (-.15, D('truba', 'd', .3, .7), dict(tr='fade')), ('искра', D('h1', 'c', 0, .3), dict(tr='flash')), ('пожар', D('h1', 'a', 0, .6), dict(tr='flash')))
A_('m14', (-.15, R + 'a-pozhar.jpg', dict(tr='fade', **P_(.72, .76))), ('Тушили', 'shir:assets/f/a-vertolet.jpg', dict(tr='whip', **P_(.52, .50))), ('А', K_ + 'f-dozhd.jpg', dict(tr='flash', **P_(.55, .62))))
A_('m15', (-.15, K_ + 'f-dozhd3.jpg', dict(tr='fade', **P_(.45, .52))), ('Теперь', D('h1', 'b', .5, .9), dict(tr='whip')))
A_('g9', (-.20, K_ + 'hp-hog-03.jpg', dict(tr='fade', **P_(.38, .62))), ('и', K_ + 'f-hagrid.jpg', dict(tr='whip', **P_(.55, .60))))
A_('g1', (-.15, K_ + 'f-hogsmid.jpg', dict(tr='flash', **P_(.55, .50))), ('А', R + 'a-gotlend1.jpg', dict(tr='fade', **P_(.48, .52))))
A_('g2', (-.20, D('st1', 'a', 0, .5), dict(tr='fade')), ('половина', D('st1', 'b', .4, .8)))
A_('g5', (-.15, R + 'a-biching2.jpg', dict(tr='flash', **P_(.50, .55))), ('Последний', D('st2', 'a', 0, 1.)))
A_('g6', (-.15, D('gost', 'a', 0, .6), dict(tr='fade')), ('у', D('gost', 'c', .4, .6)), ('И', D('gost', 'b', .5, .9)))
A_('g7', (-.15, R + 'a-otchet2.jpg', dict(tr='fade', **P_(.42, .50))), ('Через', D('st3', 'a', 0, .7), dict(tr='flash')))
A_('g8', (-.15, R + 'goatland.jpg', dict(tr='fade', **P_(.50, .46))), ('Поттера', K_ + 'f1-hagrid.jpg', dict(tr='fade', **P_(.50, .56))), ('это', K_ + 'hp-hog-04.jpg', dict(tr='fade', **P_(.40, .58))))
A_('f1', (-.20, D('v7', 'a', .7, 1.), dict(tr='fade')), ('Паровоз', D('b6', 'a', .6, 1.), dict(tr='whip')), ('Станцию', D('st3', 'c', .5, .9), dict(tr='whip')))
A_('f2', (-.15, K_ + 'tr1-19-harry-express-window.jpg', dict(tr='fade', **P_(.38, .42))), ('и', D('m0', 'a', .5, 1.), dict(tr='flash')))
A_('q8', (-.12, D('m4', 'b', .1, .6), dict(tr='fade')), ('Соберём', D('st1', 'd', .1, .9), dict(tr='fade')))
A_('q7', (-.15, D('kg0', 'b', .3, .9), dict(tr='myag')))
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
    N.pop('it', 0); open(f'{H}/syomka.txt', 'w').write(' '.join(N)); print('кадров после RIFE:', ' '.join(f'{k}:{int(v) + 1}' for k, v in N.items())); json.dump({k: int(v) + 1 for k, v in N.items()}, open(f'{H}/nuzhno.json', 'w'))
