"""«Побег Дурслей»: голос → монтажный лист из коротких кусков. python3 timeline.py → ui/timeline.js, src/timeline.json
Кусок: (реплика, слово-якорь или сдвиг в секундах, источник, приметы). Источник: 3d:<план> | img:<файл в assets> | vid:<mp4 автора> | karta.
Приметы: f — какая часть съёмки (0..1), z — наезд от/до, p — точка внимания от/до, tr — вход: cut, whip, whip-, zoom, flash; card — широкий кадр карточкой; bw — чёрно-белый."""
import json, os, re, subprocess, wave, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; VO = f'{P}/assets/vo/v4'
from lines import L as L2
LR = [(i, s, '') for i, s in L2]
def dur(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout) if os.path.exists(f) else None
def kraya(f):                                                      # тишина в начале и в конце записи
    if not os.path.exists(f): return .05, .05
    w_ = wave.open(f); x = np.frombuffer(w_.readframes(w_.getnframes()), '<i2').reshape(-1, w_.getnchannels()).astype(float).mean(1); h = w_.getframerate() // 100; e = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); v = np.where(e > max(60, e.max() * .03))[0]; return v[0] / 100, (len(e) - v[-1]) / 100
# слышимая пауза между репликами: .44, на поворотах .5 — больше полсекунды нельзя (отзыв на v7)
PAUZA = {i: .44 for i, _, _ in LR}; PAUZA.update({i: .50 for i in 'i1 p1 p3 w1 r1 k1 t1 m1 g1 g2 e1 q8 q7'.split()}); KR = {i: kraya(f'{VO}/z_{i}.wav') for i, _, _ in LR}; ID = [i for i, _, _ in LR]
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
CUTS = []
SY = {}
for q in open(f'{H}/syomka.txt').read().split(): SY.setdefault(tuple(q.split('@')[:2]), q)      # план@камера → имя папки съёмки
def D(k, r='a'): return '3d:' + SY[(k, r)]
def A_(i, *L):                                                                     # реплика: (слово, источник, приметы…)
    for n, (a, src, *o) in enumerate(L): o = dict(o[0]) if o else {}; o = {'z': (1.0, 1.05) if src[:2] == '3d' else (1.0, 1.13), 'p': E5, 'tr': 'cut', **({'f': (0., 1.)} if src[:2] == '3d' else {}), **o}; CUTS.append((i, a, src, o))
F_ = lambda a, b, **k: dict(f=(a, b), **k)
# v4 (отзыв №47): структура «Титанов»: вселенная с первого кадра, каждые 5–8 с её кадр, история — одна фраза
P_ = lambda a, b, y=.5, y2=None: dict(p=((a, y), (b, y if y2 is None else y2)))
A_('h1', (0., K_ + 'ks-009.jpg', dict(z=(1.0, 1.14), **P_(.52, .54))), ('Тысяча', K_ + 'n-f-pisma2.jpg', dict(tr='flash', z=(1.0, 1.14), **P_(.46, .50))), ('И', D('d1a')), ('проклятую', D('m3'), F_(.35, 1., tr='flash')))
A_('h2', (-.15, K_ + 'n-shram.jpg', dict(tr='fade', **P_(.62, .60))), ('Веришь', K_ + 'n-may1.jpg', dict(tr='fade', **P_(.32, .30))), ('была', R + 'shtorm3.jpg', dict(tr='flash')))
A_('i1', (-.40, '3d:it'))
A_('a1', (V['i1'][0] - .40 + 2.8 - V['a1'][0], K_ + 'n-chulan.jpg', P_(.50, .50)), ('И', K_ + 'n-f-sova.jpg', dict(tr='whip', **P_(.40, .34))), ('Хогвартса', K_ + 'n-f-adres.jpg', dict(tr='fade', **P_(.42, .48))))
A_('a2', (-.15, K_ + 'n-f-vernon.jpg', dict(tr='whip', **P_(.42, .46))), ('рвёт', K_ + 'n-dursli.jpg', P_(.50, .46)), ('А', K_ + 'n-pisma.jpg', dict(tr='flash', z=(1.2, 1.0), **P_(.42, .46))))
A_('a3', (-.15, K_ + 'n-rul.jpg', dict(tr='whip', **P_(.70, .62))), ('туда', D('mar0'), F_(0, 1, tr='fade')), ('Три', D('mar1'), F_(0, .42, tr='fade')))
A_('a4', (-.15, D('mf'), F_(.45, 1., tr='flash')))
A_('w1', (-.20, D('mar1'), F_(.42, 1., tr='fade')), ('Отель', K_ + 'n-relv2.jpg', dict(tr='fade', **P_(.80, .795))), ('В', D('znak'), F_(0, 1)), ('трактир', D('o1')))
A_('w2', (-.15, R + 'bolota.jpg', dict(tr='fade', **P_(.62, .70))), ('и', D('s1')))
A_('w3', (-.15, D('s2')), ('Дом', K_ + 'n-uizli.jpg', dict(tr='whip', **P_(.36, .42))), ('Крупные', D('s2', 'b')), ('мелкие', D('s2', 'd')))
A_('w4', (-.15, D('s4')), ('сам', D('s4', 'b')), ('В', D('s4', 'd')), ('Повесил', D('s4b')))
A_('w5', (-.15, D('trk'), F_(0, .50, tr='fade')), ('Кубок', K_ + 'n-kubok.jpg', dict(tr='flash', **P_(.44, .47))), ('А:1', D('trk'), F_(.50, 1.)), ('сто', R + 'ochag.jpg', dict(tr='fade', **P_(.50, .54))))
A_('w6', (-.15, D('s7')), ('А', D('s7', 'd'), F_(0, 1, tr='zoom')), ('Дорогу', D('s6')))
A_('w7', (-.15, K_ + 'm-gostinica-r2.jpg', dict(tr='fade', **P_(.42, .50))), ('Но', D('d1c', 'b'), F_(0, 1, tr='whip')), ('Целая', K_ + 'n-f-pisma.jpg', dict(tr='flash', **P_(.40, .44))))
A_('k1', (-.20, D('mar2'), F_(0, 1, tr='fade')), ('Кэджвит', K_ + 'n-kad1.jpg', dict(tr='fade', **P_(.40, .48))), ('Тут', K_ + 'n-kad2.jpg', dict(tr='fade', **P_(.48, .46))))
A_('k2', (-.15, D('c1')), ('выше', D('c3')), ('Её', D('c2')), ('А', '3d:c2@a@0.42@1.00'))
A_('k3', (-.15, D('c4')), ('Её', D('c4', 'd')), ('прошивают', D('c5')))
A_('k4', (-.15, K_ + 'n-iva.jpg', dict(tr='whip', **P_(.74, .70))), ('Гремучая', K_ + 'n-iva2.jpg', dict(tr='flash', **P_(.42, .52))), ('А', D('kb'), F_(.62, 1)), ('Такой', D('kc')))
A_('k5', (-.15, K_ + 'n-dursli-zoo.jpg', dict(tr='whip', **P_(.50, .48))), ('Письма', '3d:d1c@a@0.58@1.00'), ('И', K_ + 'ks-048.jpg', dict(tr='whip', **P_(.62, .66))), ('В', R + 'droits1.jpg', dict(tr='flash', **P_(.60, .68))))
A_('k6', (-.15, D('l1')), ('Её', D('l1', 'c')), ('поливали', D('l1', 'd')))
A_('m1', (-.20, D('mar3'), F_(0, 1, tr='fade')), ('В', K_ + 'n-f-hizh.jpg', dict(tr='fade', **P_(.52, .48))), ('А', K_ + 'n-may3.jpg', dict(tr='flash', **P_(.42, .44))), ('Тевеннек', R + 'shtorm2.jpg', dict(tr='flash')))
A_('m2', (-.15, D('u1')), ('И', D('t6'), F_(0, .5)))
A_('m3', (-.15, R + 'dkrest.jpg', dict(tr='fade')), ('сюда', D('t5'), F_(.15, .55)), ('Почти', K_ + 'n-dement.jpg', dict(tr='flash', **P_(.18, .24))), ('только', D('t5'), F_(.55, 1)))
A_('m4', (-.15, D('u2'), dict(z=(1.0, 1.32), p=[[.5, .60], [.5, .72]])), ('Волна', D('u2', 'd'), dict(z=(1.42, 1.08), p=[[.40, .78], [.55, .62]])))
A_('m5', (-.15, D('u3')), ('держат', D('u3', 'c')), ('А', D('u4')), ('чтобы', D('u4', 'c')))
A_('m6', (-.15, D('u6', 'c')), ('Люмос', K_ + 's2-palochka.jpg', dict(tr='flash')), ('Огонёк', D('u6')), ('но', D('u6', 'b')))
A_('m7', (-.15, D('kuh'), F_(0, .5, tr='fade')), ('Одна', D('kuh'), F_(.5, 1.)))
A_('m8', (-.15, D('m2')), ('Пять', D('m4')), ('И', R + 'shtorm4.jpg', dict(tr='flash')))
A_('m9', (-.15, K_ + 'n-golos.jpg', dict(tr='fade')), ('Смотритель', D('m5a')), ('Тут', D('m7'), F_(0, 1, tr='zoom')))
A_('m10', (-.15, K_ + 'n-vasil.jpg', dict(tr='flash', **P_(.40, .55))), ('Под', D('g1'), F_(0, .4)), ('Волна', D('g1'), F_(.4, 1.)))
A_('g1', (-.20, D('mn'), F_(0, 1, tr='myag')), ('Сюда', K_ + 'ks-066.jpg', dict(tr='fade', **P_(.50, .50))))
A_('g2', (-.10, D('g2'), F_(0, .5)), ('Гарри', K_ + 'n-garri.jpg', P_(.49, .49)), ('Бум', D('g2'), F_(.5, 1.)))
A_('g3', (-.15, D('g3b')), ('А', K_ + 'n-hagrid.jpg', dict(tr='flash', **P_(.40, .42))), ('выбил', K_ + 'n-hagrid2.jpg', dict(tr='whip', **P_(.68, .66))))
A_('e1', (-.20, D('o1', 'c'), F_(0, 1, tr='fade')), ('и', D('kb'), F_(.25, .60, tr='whip')), ('не', D('m3'), F_(0, .35, tr='whip')))
A_('e2', (-.15, K_ + 'n-f-chitaet.jpg', dict(tr='fade', **P_(.44, .48))), ('Можно:1', K_ + 'n-tis2.jpg', dict(tr='whip', **P_(.62, .74))))
A_('e3', (-.15, K_ + 'n-pismo-skala.jpg', dict(tr='fade', **P_(.56, .58))), ('своих', K_ + 'm-hogvarts.jpg', dict(tr='myag')))
A_('q8', (-.12, D('kb'), F_(.0, .25, tr='fade')), ('Соберём', D('m2'), F_(.45, 1., tr='fade')))
A_('q7', (-.15, D('t6'), F_(.5, 1, z=(1.75, 1.0), tr='myag')))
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
