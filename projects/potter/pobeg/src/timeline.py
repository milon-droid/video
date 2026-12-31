"""«Побег Дурслей»: голос → монтажный лист из коротких кусков. python3 timeline.py → ui/timeline.js, src/timeline.json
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
SY = {tuple(q.split('@')[:2]): q for q in open(f'{H}/syomka.txt').read().split()}                              # план@камера → имя папки съёмки
def D(k, r='a'): return '3d:' + SY[(k, r)]
def A_(i, *L):                                                                     # реплика: (слово, источник, приметы…)
    for n, (a, src, *o) in enumerate(L): o = dict(o[0]) if o else {}; o = {'z': (1.0, 1.05) if src[:2] == '3d' else (1.0, 1.13), 'p': E5, 'tr': 'cut', **({'f': (0., 1.)} if src[:2] == '3d' else {}), **o}; CUTS.append((i, a, src, o))
F_ = lambda a, b, **k: dict(f=(a, b), **k)
A_('h1', (0., K_ + 'ks-009.jpg', dict(p=((.5, .5), (.55, .42)))), ('проклятой', D('m3'), F_(0, .5)), ('И', K_ + 'ks-066.jpg', dict(z=(1.0, 1.3), tr='flash')))
A_('h2', (-.15, D('h1')), ('влетел', D('h1b')), ('На', R + 'droits2.jpg', dict(tr='flash')))
A_('h3', (-.15, 'shir:assets/arhiv/dfas.jpg', dict(tr='fade')), ('рабочие', D('u3'), F_(.0, .5)), ('Уходи', D('t5'), F_(0, .45)))
A_('i1', (-.40, '3d:it'))
A_('p1', (V['i1'][0] - .40 + 2.8 - V['p1'][0], K_ + 'tr1-06-hogwarts-letter-cupboard.jpg'), ('И', K_ + 's1-08-hogwarts-letters-privet-drive.jpg', dict(tr='whip')), ('Для', K_ + 'f1-pisma.jpg', dict(tr='fade')))
A_('p2', (-.15, 'para:pf-pisma|ps-pisma', dict(tr='fade')), ('Актёр', K_ + 'ks-055.jpg', dict(tr='whip', p=((.6, .5), (.45, .5)))))
A_('p3', (-.15, D('d1a')), ('В', D('kt0'), F_(0, 1, tr='fade')), ('Построим', D('mf'), F_(.5, 1., tr='flash')))
A_('w1', (-.20, 'para:s2-otel|m-gostinica-r', dict(tr='fade')), ('В', D('o1')), ('Вокруг', R + 'bolota.jpg', dict(tr='fade', p=((.62, .5), (.7, .5)))))
A_('w2', (-.15, D('o1', 'c')), ('Открыл', D('s7')), ('А', D('s7', 'd'), F_(0, 1, tr='zoom')))
A_('w3', (-.15, K_ + 'ks-013.jpg', dict(tr='flash', z=(1.0, 1.15))), ('говорит', R + 'traktir.jpg', dict(tr='fade')), ('Дорогу', D('s6', 'c')), ('Вот', D('u7'), F_(0, .5)))
A_('w4', (-.15, D('u7', 'b'), F_(0, .5)))
A_('w5', (-.15, D('s1'), F_(0, 1, tr='flash')), ('Гранит', D('s1', 'c')), ('Его', D('s2')))
A_('w6', (-.15, D('s2', 'b')), ('Мелкие', D('s2', 'd')), ('Окна', D('s3', 'b')))
A_('w7', (-.15, D('s3')), ('Над', D('s3', 'd')), ('Она', D('s3', 'c')))
A_('w8', (-.15, D('c4')), ('Но', 'shir:assets/arhiv/whi_card.jpg', dict(tr='fade')), ('И:1', K_ + 'tv-03-hogwarts-castle-great-hall-aerial.jpg', dict(tr='flash')), ('сланец', D('s4')))
A_('w9', (-.15, D('s4', 'b')), ('В', D('s4', 'd')), ('Повесил', D('s4', 'c')))
A_('w10', (-.15, D('s4b')), ('Дождь', D('s4b', 'b')), ('падает', D('s4b', 'c')))
A_('w11', (-.15, D('s8')), ('Старый', D('s8', 'd')), ('И', D('s8', 'b')))
A_('w12', (-.15, D('s9')), ('Утром', R + 'ochag.jpg', dict(z=(1.75, 1.0), p=((.51, .58), (.5, .5)), tr='fade')))
A_('w13', (-.15, K_ + 'gp-kubok.jpg', dict(tr='zoom')), ('горел', D('kub')), ('А', D('s9', 'd'), F_(0, 1, tr='flash')))
A_('w14', (-.15, D('s6')), ('Еду', D('s6', 'd')))
A_('w15', (-.15, D('d1b')), ('Но', D('d1c', 'b')), ('Целая', K_ + 's1-07-harry-hogwarts-letter.jpg', dict(tr='flash')))
A_('k1', (-.20, D('kt1'), F_(0, 1, tr='fade')), ('рыбацкая', K_ + 'm-kadzhvit.jpg', dict(tr='fade')), ('Тут', K_ + 's2-vernon.jpg', dict(tr='whip')))
A_('k2', (-.15, R + 'kadg_vozd.jpg', dict(tr='fade')), ('Вода', D('kp'), F_(0, .5)), ('Это', R + 'kadg_lodki.jpg', dict(tr='zoom')))
A_('k3', (-.15, D('kp'), F_(.5, 1)), ('почти', K_ + 'gp-pir.jpg', dict(tr='flash')))
A_('k4', (-.15, D('c1')), ('Внизу', D('c1', 'd')), ('Его', D('c1', 'c')))
A_('k5', (-.15, D('c3')), ('Её', D('c2')), ('А', D('c2', 'b')))
A_('k6', (-.15, D('c3', 'b')), ('глина', D('c3', 'c')), ('Сверху', D('kb'), F_(.35, .62)))
A_('k7', (-.15, R + 'solom.jpg', dict(tr='fade')), ('Почему', D('c4', 'b')), ('Каменоломни', D('c2', 'c')))
A_('k8', (-.15, D('c4', 'd')), ('Прижимают', D('c5')), ('прошивают', K_ + 's2-chulan.jpg', dict(tr='fade')))
A_('k9', (-.15, D('kb'), F_(.62, 1)), ('что', D('kc')))
A_('k10', (-.15, K_ + 'f1-vernon.jpg', dict(tr='whip')), ('Письма', D('d1c')), ('он', K_ + 'dursli-krik.jpg', dict(tr='whip', p=((.10, .5), (.22, .5)))))
A_('k11', (-.15, D('l1')), ('Её', D('l1', 'c')), ('поливали', D('l1', 'd')))
A_('m1', (-.20, D('kt2'), F_(0, 1, tr='fade')), ('В', 'para:f1-hizhina|m-mayak', dict(tr='fade')), ('Тевеннек', R + 'shtorm2.jpg', dict(tr='flash')))
A_('m2', (-.15, R + 'shtorm3.jpg', dict(tr='fade')), ('Скалу', K_ + 'ks-060.jpg', dict(p=((.74, .5), (.86, .6)))), ('дронами', D('u1')), ('построили', D('u1', 'b')))
A_('m3', (-.15, D('t6')), ('Тысяча', R + 'droits1.jpg', dict(tr='fade')), ('Местные', R + 'dkrest.jpg', dict(tr='zoom')))
A_('m4', (-.15, K_ + 'gp-dementor.jpg', dict(tr='fade')), ('сюда', D('t5'), F_(.2, 1)), ('Это', R + 'dkrestn.jpg', dict(tr='fade')))
A_('m5', (-.15, R + 'shahta2.jpg', dict(tr='fade')), ('Всё', D('k3')))
A_('m6', (-.15, D('u2')), ('Волна', D('u2', 'd')))
A_('m7', (-.15, D('u3')), ('Они', D('u3', 'c')), ('А', D('u3', 'b')), ('бутовый', D('u3', 'd')))
A_('m8', (-.15, D('u4')), ('Волне', D('u4', 'c')))
A_('m9', (-.15, 'shir:assets/arhiv/dplan.jpg', dict(tr='fade')), ('спальня', D('u5')), ('И', D('u5', 'b')), ('Одна', D('m6')))
A_('m10', (-.15, D('u6', 'c')), ('Наверху', K_ + 's2-palochka.jpg', dict(tr='flash')), ('а', D('u6')), ('Она', D('u6', 'b')))
A_('m11', (-.15, D('m2')), ('маяк@-0.3', D('m4')), ('Не', R + 'shtorm4.jpg', dict(tr='flash')))
A_('m12', (-.15, D('m5a')), ('уходи', D('g1'), F_(0, .35)))
A_('m13', (-.15, R + 'dshtorm.jpg', dict(tr='fade')), ('Лодки', K_ + 'ks-048.jpg', dict(p=((.62, .5), (.68, .5)))), ('И', D('u7')), ('как', D('u7', 'b')))
A_('m14', (-.15, K_ + 'sr-mayak-ogon.jpg', dict(tr='fade')), ('И', D('m3')))
A_('m15', (-.15, D('m7')), ('И', K_ + 'ks-085.jpg', dict(tr='fade', z=(1.75, 1.05), p=((.34, .45), (.28, .45)))))
A_('m16', (-.15, D('g1'), F_(0, .4)), ('Волна', D('g1'), F_(.4, 1.)), ('камень', R + 'dudar.jpg', dict(tr='zoom')))
A_('g1', (-.20, D('mn'), F_(0, 1, tr='myag')), ('Сюда', K_ + 'm-mayak-r.jpg', dict(tr='fade', p=((.30, .5), (.36, .5)))))
A_('g2', (-.10, D('g2'), F_(0, .5)), ('Гарри', K_ + 'tr1-05-harry-short-hair.jpg'), ('Бум', D('g2'), F_(.5, 1.)))
A_('g3', (-.15, D('g3b')), ('А', K_ + 's1-09-hagrid-meets-harry.jpg', dict(tr='flash', p=((.36, .4), (.40, .35)))))
A_('e1', (-.20, K_ + 'sr-doroga.jpg', dict(tr='whip', p=((.44, .6), (.42, .6)))), ('Цепи', D('kc'), F_(.3, 1, tr='whip')), ('Даже', R + 'dnebo.jpg', dict(tr='whip')), ('Письмо', 'shir:assets/kadry/gp-adres.jpg', dict(tr='fade')), ('равно', K_ + 'm-hogvarts.jpg', dict(tr='myag')))
A_('q8', (-.12, D('kb'), F_(.10, 1., tr='fade')), ('Соберём', D('m2'), F_(.45, 1., tr='fade')))
A_('q7', (-.15, D('t6'), F_(0, 1, z=(1.75, 1.0), tr='myag')))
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
