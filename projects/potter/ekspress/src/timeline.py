"""«Хогвартс-экспресс»: голос → монтажный лист из коротких кусков. python3 timeline.py → ui/timeline.js, src/timeline.json
Кусок: (реплика, слово-якорь или сдвиг в секундах, источник, приметы). Источник: 3d:<план> | img:<файл в assets> | vid:<mp4 автора> | karta.
Приметы: f — какая часть съёмки (0..1), z — наезд от/до, p — точка внимания от/до, tr — вход: cut, whip, whip-, zoom, flash; card — широкий кадр карточкой; bw — чёрно-белый."""
import json, os, re, subprocess, wave, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; VO = f'{P}/assets/vo/v5'
from lines import L as L2
LR = [(i, s, '') for i, s in L2]
def dur(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout) if os.path.exists(f) else None
def kraya(f):                                                      # тишина в начале и в конце записи
    if not os.path.exists(f): return .05, .05
    w_ = wave.open(f); x = np.frombuffer(w_.readframes(w_.getnframes()), '<i2').reshape(-1, w_.getnchannels()).astype(float).mean(1); h = w_.getframerate() // 100; e = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); v = np.where(e > max(60, e.max() * .03))[0]; return v[0] / 100, (len(e) - v[-1]) / 100
# слышимая пауза между репликами: .44, на поворотах .5 — больше полсекунды нельзя (отзыв на v7)
PAUZA = {i: .44 for i, _, _ in LR}; PAUZA.update({i: .50 for i in 'i1 a1 w1 c1 w9 e1 e2 e8 m2 s1 s4 f1 q8 q7'.split()}); KR = {i: kraya(f'{VO}/z_{i}.wav') for i, _, _ in LR}; ID = [i for i, _, _ in LR]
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
C_ = lambda a, b, z0=1.0, z1=1.05, **k: dict(card=1, z=(z0, z1), p=((a, .5), (b, .5)), **{'tr': 'fade', **k})          # широкий снимок целиком: полоса во всю ширину, едем от a до b
def F(k): return K_ + k + '.jpg'
def AR(k): return R + k + '.jpg'
# Переходы (отзыв №50): обычный стык — мягкий с общим наездом; прямой — внутри одной сцены; пар паровоза — только на новую постройку; вспышка — только на удар
A_('h1', (0., F('f-telezhka'), dict(z=(1.0, 1.14), **P_(.55, .52))), ('в', D('v10', 'a', .35, .95), dict(tr='fade')), ('А', F('f-platforma'), dict(tr='flash', **P_(.30, .34))))
A_('h2', (-.15, F('hbo-harry-potter-boy-hogwarts-express-window'), dict(tr='fade', **P_(.50, .52))), ('этот', AR('ol-york12'), dict(tr='fade', **P_(.50, .54))))
A_('i1', (-.40, '3d:it'))
A_('a1', (V['i1'][0] - .40 + 2.8 - V['a1'][0], F('h_dyadya'), C_(.55, .45, tr='cut')), ('Гарри', F('h_lodki'), dict(tr='fade', **P_(.44, .50))), ('Поезд', F('h_perron'), dict(tr='fade', **P_(.50, .48))))
A_('a2', (-.15, D('kg1'), dict(tr='fade')), ('пять', AR('sentpankras'), dict(tr='fade', **P_(.50, .55))), ('построек', AR('a-most3'), C_(.2, .6)), ('почти', AR('a-svalka5'), dict(tr='fade', **P_(.50, .36))), ('чуть', D('st2', 'b', .3, .8), dict(tr='fade')))
A_('a3', (-.15, D('kol', 'c', .1, .7), dict(tr='fade')), ('И', F('h_bukl'), dict(tr='fade', **P_(.44, .48))))
A_('w1', (-.20, D('gos2', 'c', .55, .9), dict(tr='par')), ('В', F('h_dvoe'), C_(.5, .6)), ('Сент-Панкрас', AR('pank-bash'), dict(tr='fade', p=((.45, .62), (.50, .32)))))
A_('w2', (-.15, D('pus', 'a', 0, .25), dict(tr='fade')), ('Поезда', D('pus', 'a', .25, .6)), ('поэтому', D('pus', 'c', .55, .95)))
A_('w3', (-.15, D('kol', 'b', .02, .2), dict(tr='fade')), ('Ставим', D('kol', 'a', .05, .5)), ('На', D('kol', 'a', .5, 1.)))
A_('w4', (-.15, F('h_hizhina'), dict(tr='fade', **P_(.46, .46, .40))), ('подвал', D('v8', 'a', 0, .5), dict(tr='fade')), ('чтобы', D('v8', 'c', .6, 1)))
A_('w5', (-.15, D('dug2', 'a', 0, .55), dict(tr='fade')), ('и', D('dugi', 'c', .5, .9)))
A_('w6', (-.15, F('h_zal'), dict(tr='fade', **P_(.50, .50, .40, .30))), ('А', D('tet2', 'a', 0, .5), dict(tr='fade')), ('как', D('tet2', 'a', .5, 1.)))
A_('w7', (-.15, D('gos2', 'a', 0, .45), dict(tr='fade')), ('Прямо', F('m-hogvarts'), C_(.35, .75)), ('Но', D('bash', 'a', .0, .10), dict(tr='fade')))
A_('c1', (-.20, D('bash', 'b', .15, .42), dict(tr='par')), ('Часовая', D('bash', 'a', .12, .55)), ('Высотой', D('bash', 'c', .62, 1.)))
A_('c2', (-.15, AR('bashnya'), dict(tr='fade', z=(1.0, 1.12), **P_(.50, .50, .55, .45))), ('Но', D('kolok', 'a', 0, .48), dict(tr='fade')), ('Она', D('kolok', 'c', .15, .42)))
A_('c3', (-.15, D('kolok', 'a', .52, 1.), dict(tr='flash')), ('Гостиная', AR('gostinaya'), C_(.2, .55)), ('прямо', F('h-griff'), C_(.3, .6)))
A_('c4', (-.15, AR('zal-chasy'), dict(tr='fade', z=(1.0, 1.30), p=((.5, .5), (.5, .30)))), ('Их', D('chasv', 'a', 0, .42), dict(tr='fade')), ('уронили', D('chasv', 'a', .42, .80)), ('Вдребезги', D('chasv', 'c', .55, .80)))
A_('c5', (-.15, F('h-reparo'), dict(tr='fade', **P_(.34, .38))), ('А', D('chasv', 'b', .75, 1.), dict(tr='fade')), ('собрал', AR('hoggard'), C_(.0, 1.)))
A_('c6', (-.15, D('v9', 'a', .0, .5), dict(tr='fade')), ('Навсегда', D('v9', 'b', .3, .7)), ('Но', AR('bet1'), dict(tr='fade', p=((.5, .5), (.5, .36)))))
A_('w9', (-.15, D('zalz', 'd', .4, .7), dict(tr='fade')), ('Гарри', F('hp-pl05'), dict(tr='fade', z=(1.0, 1.05), **P_(.31, .35))), ('И:1', D('v10', 'c', .42, .95), dict(tr='cut')))
A_('e1', (-.15, D('e1', 'a', 0, .8), dict(tr='flash')), ('Хогвартс', F('f-platforma2'), C_(.5, .5)))
A_('e2', (-.20, F('hp-gl-01'), dict(tr='par', z=(1.0, 1.05), **P_(.34, .44))), ('Сначала', D('ram', 'a', 0, .22), dict(tr='fade')))
A_('e3', (-.15, D('ram', 'a', .28, .75)), ('Один', D('koleso', 'b', .3, .9)), ('шесть', D('koleso', 'c', .5, .9)))
A_('e4', (-.15, D('kotl', 'a', 0, .38), dict(tr='fade')), ('Внутри', D('e7', 'a', 0, .5)), ('По', D('e7', 'b', .4, .8)))
A_('e5', (-.15, F('h_drakon'), dict(tr='fade', p=((.5, .5), (.5, .42)))), ('А', D('topka', 'a', 0, .5), dict(tr='fade')), ('лопата', D('topka', 'b', .5, .8)))
A_('e6', (-.15, D('e8', 'a', 0, .55), dict(tr='fade')), ('поршень:1', D('e8', 'a', .55, 1.)), ('И', D('truba', 'a', 0, .5), dict(tr='flash')))
A_('e7', (-.15, D('kotl', 'c', .5, 1.), dict(tr='fade')), ('В', D('b6', 'a', 0, .5)), ('для', F('h_sosh'), C_(.35, .6)))
A_('e8', (-.20, D('kupe', 'a', 0, .45), dict(tr='fade')), ('Здесь', F('h_kupe'), C_(.45, .55)), ('скупил', D('kupe', 'a', .45, 1.), dict(tr='fade')), ('И', D('kupd', 'a', 0, .6), dict(tr='fade')), ('дементор', F('h_ruka'), dict(tr='fade', **P_(.62, .58))))
A_('e9', (-.15, AR('wo-h4'), C_(.6, .9)), ('Он', AR('wo-yard'), C_(.1, .7)), ('Просто', D('b1', 'a', .2, .8), dict(tr='fade')))
A_('m1', (-.20, D('kg2'), dict(tr='fade')), ('Та', F('f-anglia'), dict(tr='fade', **P_(.45, .50))), ('выпал', F('h_anglia'), C_(.5, .5)))
A_('m2', (-.20, AR('most'), dict(tr='par', **P_(.50, .50))), ('Вокруг', D('dolp', 'a', 0, .7), dict(tr='fade')), ('такая', D('sverlo', 'c', 0, .3), dict(z=(1.0, 1.24))))
A_('m3', (-.15, F('h_volan'), dict(tr='fade', z=(1.0, 1.05), **P_(.56, .52))), ('А', D('sverlo', 'a', 0, .55), dict(tr='fade')), ('раздробим', D('sverlo', 'a', .55, 1.)), ('сделаем', D('opal', 'c', .4, .6)))
A_('m5', (-.15, D('yama', 'a', 0, .5), dict(tr='fade')), ('форму', D('opal', 'a', 0, .4)), ('льют', D('opor', 'a', .1, .6)), ('Следы', AR('most-jac'), dict(tr='fade', z=(1.0, 1.12), **P_(.50, .58, .60))))
A_('m7', (-.15, AR('a-most1'), C_(.3, .7)), ('На', D('svod', 'a', 0, .5), dict(tr='fade')), ('Застыла', F('h_petr'), C_(.45, .55)), ('Дугу:1', D('svod', 'a', .5, 1.), dict(tr='fade')))
A_('m8', (-.15, D('m4', 'a', .3, .7), dict(tr='fade')), ('лошадь', F('h_fest'), C_(.4, 1.)), ('Её', D('opor', 'c', .5, .9), dict(tr='fade')), ('Только', AR('uamh4'), C_(.3, .7)))
A_('g1', (-.15, D('m0', 'a', 0, .5), dict(tr='fade', z=(1.0, 1.24))), ('Гарри', F('hp-pl04'), C_(.05, .35)))
A_('s1', (-.20, D('st1', 'a', 0, .22), dict(tr='par')), ('Хогсмид', F('h_hogs'), C_(.4, .5)), ('По-настоящему', AR('goatland'), dict(tr='fade', **P_(.50, .46))))
A_('s2', (-.15, D('st1', 'a', .22, .60), dict(tr='fade')), ('края', D('st1', 'c', .65, 1.)), ('С', D('st1', 'b', .70, 1.)), ('внутри', F('h_doma'), C_(.35, .5)))
A_('s3', (-.15, D('st2', 'a', 0, .6), dict(tr='fade')), ('рельсы', D('st2', 'c', .4, .9)))
A_('s4', (-.20, D('gost', 'a', 0, .6), dict(tr='fade')), ('И', D('st3', 'a', 0, .7), dict(tr='fade')))
A_('g2', (-.20, F('hp-hog-03'), dict(tr='fade', z=(1.0, 1.08), **P_(.38, .62))), ('и', F('h_hagtv'), dict(tr='fade', **P_(.50, .46))))
A_('f1', (-.20, D('gos2', 'a', .6, 1.), dict(tr='par')), ('Часы', D('bash', 'd', .8, 1.)), ('Паровоз', D('truba', 'c', .3, .9)), ('Станцию', D('st3', 'c', .5, .9)))
A_('f2', (-.15, D('m0', 'c', .4, .8), dict(tr='fade')), ('и', F('h_marsh'), C_(.35, .65)))
A_('q8', (-.12, D('m4', 'b', .1, .6), dict(tr='fade')), ('Соберём', D('dug2', 'c', .1, .7), dict(tr='fade')))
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
