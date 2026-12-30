"""v3: голос → монтажный лист из коротких кусков. python3 timeline3.py → ui/timeline.js, src/timeline3.json
Кусок: (реплика, слово-якорь или сдвиг в секундах, источник, приметы). Источник: 3d:<план> | img:<файл в assets> | vid:<mp4 автора> | karta.
Приметы: f — какая часть съёмки (0..1), z — наезд от/до, p — точка внимания от/до, tr — вход: cut, whip, whip-, zoom, flash; card — широкий кадр карточкой; bw — чёрно-белый."""
import json, os, re, subprocess, wave, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; VO = f'{P}/assets/vo/v9'
from lines import L as LR
def dur(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout) if os.path.exists(f) else None
def kraya(f):                                                      # тишина в начале и в конце записи
    w_ = wave.open(f); x = np.frombuffer(w_.readframes(w_.getnframes()), '<i2').reshape(-1, w_.getnchannels()).astype(float).mean(1); h = w_.getframerate() // 100; e = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); v = np.where(e > max(60, e.max() * .03))[0]; return v[0] / 100, (len(e) - v[-1]) / 100
# слышимая пауза между репликами: .44, на поворотах .5 — больше полсекунды нельзя (отзыв на v7)
PAUZA = {i: .44 for i, _, _ in LR}; PAUZA.update({i: .50 for i in 'i1 m1 g1 c1 k1 w1 q1 q3 q5 q6 q2 q7'.split()}); KR = {i: kraya(f'{VO}/z_{i}.wav') for i, _, _ in LR}; ID = [i for i, _, _ in LR]
GAP = {i: PAUZA[i] - KR[i][0] - KR[p][1] for p, i in zip(ID, ID[1:])}; GAP[ID[0]] = 0; t = 0; V = {}
W = json.load(open(f'{VO}/words.json')) if os.path.exists(f'{VO}/words.json') else {}
for i, s, _ in LR: t += GAP[i]; d = dur(f'{VO}/z_{i}.wav') or len(s) / 14.5; V[i] = [round(t, 3), round(t + d, 3)]; t += d
def starts(i):
    s = next(s for j, s, _ in LR if j == i).split(); st = W.get(i); a, b = V[i]
    if st and len(st) == len(s): return s, [a + x for x in st]
    q = [len(z) + 2 for z in s]; return s, [a + sum(q[:n]) / sum(q) * (b - a) for n in range(len(s))]
def w(i, k, nth=0):
    ws, st = starts(i); hits = [n for n, q in enumerate(ws) if (q.lower().strip('.,:!?') == k.lower() if len(k) < 4 else q.lower().startswith(k.lower()))]; assert len(hits) > nth, (i, k); return st[hits[nth]]
A = 'img:assets/anime/'; R = 'img:assets/arhiv/'
CUTS = [
 ('h1', 0., '3d:h1', dict(f=(.0, .40), z=(1.0, 1.06), p=((.5, .42), (.5, .30)))),
 ('h1', 'Люди', A + 'otryad.jpg', dict(z=(1.0, 1.10), p=((.34, .5), (.62, .5)), tr='fade')),
 ('h1', 'И', '3d:h1', dict(f=(.49, .80), z=(1.0, 1.10), p=((.5, .6), (.5, .62)), tr='flash')),
 ('h1', 'одну', A + 'proboina.jpg', dict(z=(1.0, 1.18), p=((.40, .5), (.74, .5)), tr='zoom')),
 ('h2', -.15, A + 'eren.jpg', dict(z=(1.02, 1.12), p=((.36, .5), (.46, .5)), tr='fade')),
 ('h2', 'Веришь', R + 'foto-1856.jpg', dict(z=(1.0, 1.10), p=((.62, .4), (.70, .4)), tr='fade')),
 ('h2', 'крепость', R + 'gravyura-2.jpg', dict(z=(1.0, 1.10), p=((.46, .5), (.54, .5)), tr='fade')),
 ('i1', -.40, '3d:it', dict(f=(.0, 1.), z=(1.0, 1.0), p=((.5, .5), (.5, .5)), tr='cut')),
 ('m1', V['i1'][0] - .40 + 2.8 - V['m1'][0], R + 'richard.jpg', dict(z=(1.0, 2.0), p=((.5, .5), (.50, .27)), tr='cut')),
 ('m1', 'страшный', '3d:w1', dict(f=(.0, .30), z=(1.8, 1.6), p=((.45, .62), (.55, .62)), tr='flash')),
 ('m1', 'Не@-0.15', A + 'zver.jpg', dict(z=(1.0, 1.14), p=((.46, .5), (.50, .42)), tr='zoom')),
 ('m1', 'а', 'karta', dict(tr='fade')),
 ('m1', 'Франции', R + 'pechat-filipp.jpg', dict(z=(1.0, 1.14), p=((.5, .5), (.5, .42)), tr='fade')),
 ('m1', 'огромной', '3d:w1', dict(f=(.30, .75), z=(1.0, 1.10), p=((.5, .5), (.5, .5)), tr='cut')),
 ('m2', -.40, R + 'plan-1829.jpg', dict(z=(1.15, 1.35), p=((.52, .5), (.52, .5)), tr='fade')),
 ('m2', 'строит', '3d:b5', dict(f=(.0, 1.), z=(1.0, 1.08), p=((.5, .5), (.5, .5)), tr='fade')),
 ('m2', 'Три', '3d:d1', dict(f=(.10, .60), z=(1.0, 1.12), p=((.5, .55), (.5, .55)), tr='cut')),
 ('m2', 'Прямо', 'steny', dict(tr='fade')),
 ('m3', -.15, '3d:m2', dict(f=(.30, 1.), z=(1.0, 1.06), p=((.5, .5), (.5, .5)), tr='zoom')),
 ('m3', 'север', 'karta', dict(tr='fade')),
 ('m3', 'Но', 'karta2', dict(tr='cut')),
 ('m4', -.15, R + 'flot-1066.jpg', dict(z=(1.0, 1.06), card=1, tr='fade')),
 ('m4', 'захватил', R + 'konnica-1066.jpg', dict(z=(1.0, 1.06), card=1, tr='fade')),
 ('m5', -.36, '3d:h2', dict(f=(.02, .95), z=(1.0, 1.10), p=((.5, .5), (.5, .5)), tr='fade')),
 ('g1', -.36, '3d:g0', dict(f=(.0, 1.), z=(1.0, 1.08), p=((.5, .5), (.5, .5)), tr='fade')),
 ('g2', 'А@-0.15', '3d:b4v', dict(f=(.0, .95), z=(1.35, 1.2), p=((.45, .55), (.5, .5)), tr='fade')),
 ('g2', 'больше,', '3d:g1', dict(f=(.30, .95), z=(1.0, 1.10), p=((.5, .5), (.5, .5)), tr='cut')),
 ('b1', -.15, '3d:b0', dict(f=(.10, .95), z=(1.0, 1.08), p=((.5, .5), (.5, .5)), tr='fade')),
 ('b1', 'Титанов', A + 'verh.jpg', dict(z=(1.75, 1.45), p=((.18, .24), (.42, .30)), tr='fade')),
 ('b1', 'А', '3d:b1', dict(f=(.0, .34), z=(1.0, 1.10), p=((.5, .5), (.5, .55)), tr='cut')),
 ('b1', 'её', '3d:b1', dict(f=(.36, 1.), z=(1.9, 1.15), p=((.62, .62), (.5, .5)), tr='cut')),
 ('b2', -.15, '3d:b2', dict(f=(.0, .25), z=(1.0, 1.06), p=((.5, .5), (.5, .5)), tr='cut')),
 ('b2', 'В@-0.32', A + 'v_stene.jpg', dict(z=(1.0, 1.22), p=((.47, .5), (.47, .5)), tr='myag')),
 ('b2', 'А', '3d:b2', dict(f=(.30, .95), z=(1.7, 1.25), p=((.45, .50), (.45, .48)), tr='fade')),
 ('b3', -.15, '3d:b3', dict(f=(.02, .30), z=(1.8, 1.5), p=((.62, .42), (.60, .36)), tr='cut')),
 ('b3', 'а', '3d:b3', dict(f=(.30, .58), z=(1.0, 1.12), p=((.5, .5), (.42, .55)), tr='cut')),
 ('b3', 'внутри', R + 'kran-xiii.jpg', dict(z=(1.0, 1.14), p=((.40, .5), (.56, .5)), tr='fade')),
 ('b3', 'как', 'homyak', dict(tr='zoom')),
 ('b3', 'И', '3d:b3', dict(f=(.62, 1.), z=(1.0, 1.10), p=((.5, .45), (.5, .40)), tr='fade')),
 ('d1', -.15, '3d:d1n', dict(f=(.0, .30), z=(1.35, 1.15), p=((.5, .5), (.5, .5)), tr='fade')),
 ('d1', 'Пробили', A + 'pinok.jpg', dict(z=(1.0, 1.12), p=((.70, .5), (.78, .5)), tr='flash')),
 ('d1', 'бежим', '3d:d3', dict(f=(.10, .95), z=(1.0, 1.10), p=((.5, .5), (.5, .55)), tr='cut')),
 ('d1', 'Пробили:1', A + 'bron.jpg', dict(z=(1.0, 1.16), card=1, tr='fade')),
 ('d1', 'бежим:1', '3d:d1n', dict(f=(.55, 1.), z=(1.2, 1.7), p=((.5, .5), (.5, .42)), tr='cut')),
 ('d2', -.15, '3d:d2', dict(f=(.0, .40), z=(1.0, 1.32), p=((.5, .62), (.5, .40)), tr='cut')),
 ('d2', 'Камень', '3d:d2', dict(f=(.42, .95), z=(1.5, 1.12), p=((.42, .36), (.55, .56)), tr='cut')),
 ('c1', -.20, '3d:ch1', dict(f=(.0, .48), z=(1.0, 1.08), p=((.5, .5), (.5, .42)), tr='fade')),
 ('c1', 'Такие', '3d:ch3', dict(f=(.0, 1.), z=(1.0, 1.08), p=((.5, .45), (.5, .42)), tr='cut')),
 ('c2', -.15, '3d:ch2', dict(f=(.0, 1.), z=(1.0, 1.10), p=((.5, .5), (.5, .52)), tr='fade')),
 ('c2', 'А', '3d:ch1', dict(f=(.5, 1.), z=(1.45, 1.15), p=((.5, .38), (.5, .42)), tr='cut')),
 ('e1', -.15, '3d:q1', dict(f=(.0, .30), z=(1.0, 1.12), p=((.5, .5), (.5, .5)), tr='fade')),
 ('e1', 'Такой', '3d:g1', dict(f=(.0, .28), z=(1.12, 1.0), p=((.5, .5), (.5, .5)), tr='fade')),
 ('e1', 'А', '3d:m2', dict(f=(.0, .60), z=(1.0, 1.08), p=((.5, .5), (.5, .5)), tr='fade')),
 ('k1', -.15, '3d:pk', dict(f=(.0, .40), z=(1.0, 1.06), p=((.5, .5), (.5, .5)), tr='fade')),
 ('k1', 'Камин,@-0.42', '3d:pk', dict(f=(.48, .62), z=(1.9, 2.1), p=((.55, .60), (.55, .60)), tr='cut')),
 ('k1', 'кровать,@-0.05', '3d:pk', dict(f=(.70, .84), z=(1.5, 1.35), p=((.25, .5), (.30, .5)), tr='cut')),
 ('k1', 'вид', '3d:pv', dict(f=(.0, .26), z=(1.35, 1.2), p=((.6, .5), (.6, .48)), tr='fade')),
 ('k2', -.15, R + 'pechat-krug.jpg', dict(z=(1.0, 1.12), p=((.5, .5), (.5, .45)), tr='fade')),
 ('k2', 'я', '3d:pv', dict(f=(.28, .55), z=(1.0, 1.08), p=((.5, .5), (.5, .5)), tr='cut')),
 ('k2', 'даже', '3d:pv', dict(f=(.56, .85), z=(1.5, 1.7), p=((.36, .52), (.36, .50)), tr='cut')),
 ('k2', 'Но@-0.1', R + 'richard-1199.jpg', dict(z=(1.25, 2.1), p=((.42, .60), (.31, .715)), tr='fade')),
 ('w1', -.25, A + 'osnova.jpg', dict(z=(1.0, 1.12), p=((.42, .5), (.50, .5)), tr='fade')),
 ('w1', 'Вместо', '3d:w1', dict(f=(.30, .60), z=(1.0, 1.08), p=((.5, .5), (.5, .5)), tr='flash')),
 ('w1', 'французы.', '3d:w1', dict(f=(.62, 1.), z=(1.7, 1.4), p=((.5, .68), (.5, .62)), tr='cut')),
 ('w2', -.15, A + 'sasha.jpg', dict(z=(1.0, 1.12), card=1, tr='fade')),
 ('w2', 'Помнишь,', A + 'lishnie.jpg', dict(z=(1.0, 1.12), p=((.44, .5), (.40, .5)), tr='fade')),
 ('w2', 'выгнали', A + 'pohod.jpg', dict(z=(1.0, 1.10), p=((.40, .5), (.60, .5)), tr='fade')),
 ('w2', 'Здесь', '3d:w2', dict(f=(.0, .38), z=(1.0, 1.08), p=((.5, .5), (.5, .55)), tr='cut')),
 ('w2', 'Зимой.', '3d:w2', dict(f=(.40, .58), z=(1.7, 1.5), p=((.45, .58), (.5, .58)), tr='cut')),
 ('w2', 'Больше', '3d:w2', dict(f=(.60, 1.), z=(1.25, 1.1), p=((.5, .52), (.5, .5)), tr='fade')),
 ('w3', -.15, '3d:w3', dict(f=(.0, .28), z=(1.0, 1.08), p=((.5, .5), (.5, .5)), tr='cut')),
 ('w3', 'Колоссальному', A + 'koloss.jpg', dict(z=(1.25, 1.05), p=((.24, .4), (.34, .5)), tr='zoom')),
 ('w3', 'пинка.', A + 'nad-gorodom.jpg', dict(z=(1.0, 1.14), p=((.44, .5), (.50, .5)), tr='flash')),
 ('w3', 'за', '3d:t2', dict(f=(.0, 1.), z=(1.0, 1.06), p=((.5, .5), (.5, .5)), tr='cut')),
 ('w3', 'Под', '3d:t1', dict(f=(.0, .72), z=(1.0, 1.06), p=((.5, .5), (.5, .5)), tr='fade')),
 ('w3', 'она', '3d:w3', dict(f=(.38, 1.), z=(1.0, 1.10), p=((.5, .5), (.5, .5)), tr='flash')),
 ('w4', -.15, '3d:w4', dict(f=(.0, .16), z=(1.0, 1.08), p=((.5, .4), (.5, .35)), tr='cut')),
 ('w4', 'Леви', A + 'levi.jpg', dict(z=(1.02, 1.14), p=((.33, .5), (.42, .5)), tr='zoom')),
 ('w4', 'А', '3d:w4', dict(f=(.18, .72), z=(1.0, 1.15), p=((.5, .6), (.42, .52)), tr='fade')),
 ('w4', 'И', '3d:w4', dict(f=(.74, 1.), z=(1.25, 1.5), p=((.46, .52), (.46, .52)), tr='cut')),
 ('w5', -.15, '3d:t1', dict(f=(.66, 1.), z=(1.35, 1.5), p=((.5, .5), (.5, .45)), tr='fade')),
 ('w5', 'И', '3d:w5', dict(f=(.0, .85), z=(1.0, 1.12), p=((.5, .5), (.5, .45)), tr='flash')),
 ('q1', -.40, '3d:q1', dict(f=(.36, .75), z=(1.0, 1.05), p=((.5, .5), (.5, .5)), tr='myag')),
 ('q1', 'ни', R + 'foto-1900.jpg', dict(z=(1.0, 1.08), p=((.46, .5), (.50, .5)), tr='shtor')),
 ('q3', -.15, 'dva', dict(tr='fade')),
 ('q3', 'любая', R + 'ruiny-foto.jpg', dict(z=(1.0, 1.10), p=((.42, .5), (.52, .5)), tr='fade')),
 ('q4', -.15, '3d:b4v', dict(f=(.0, .95), z=(1.0, 1.10), p=((.5, .5), (.5, .5)), tr='fade')),
 ('q5', -.12, '3d:g1', dict(f=(.30, .95), z=(1.15, 1.0), p=((.5, .5), (.5, .5)), tr='cut')),
 ('q2', -.12, '3d:b2', dict(f=(.10, .80), z=(1.0, 1.08), p=((.5, .5), (.5, .45)), tr='cut')),
 ('q2', 'Соберём', '3d:b5', dict(f=(.0, 1.), z=(1.0, 1.08), p=((.5, .5), (.5, .5)), tr='fade')),
]
_a = V['q7'][0] - .15; _d = (V['q7'][1] + 1.0 - _a) / 4                             # варианты для новой стройки: кадр меняется на каждый
CUTS += [('q7', -.15 + k * _d, f'img:assets/varianty/{n}.jpg', dict(z=(1.04, 1.14), p=p, tr='fade')) for k, (n, p) in enumerate((('piramida', ((.50, .5), (.55, .5))), ('kolizey', ((.42, .5), (.50, .5))), ('stena', ((.45, .5), (.52, .5))), ('eyfel', ((.5, .5), (.5, .42)))))]
K = []
for i, a, src, o in CUTS:
    sh = 0
    if isinstance(a, str) and '@' in a: a, sh = a.split('@')[0], float(a.split('@')[1])                      # «слово@-0.3»: сдвиг от слова
    if isinstance(a, str): q, n = (a.split(':')[0], int(a.split(':')[1])) if re.search(r':\d$', a) else (a, 0); x = w(i, q, n) - .06 + sh
    else: x = max(0, V[i][0] + a)
    K.append(dict(a=round(round(x * 30) / 30, 4), i=i, src=src, **{'tr': 'cut', **o}))
_im = [q[2] for q in CUTS if q[2].startswith('img:')]; assert len(_im) == len(set(_im)), ('КАРТИНКА ДВАЖДЫ', [x for x in set(_im) if _im.count(x) > 1])      # просьба автора: одну картинку два раза не ставить
DUR = round((V['q7'][1] + 1.0) * 30) / 30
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
M = lambda i, k, n=0: round(w(i, k, n), 3)
WD = dict(leti=V['m1'][0] + 99, fr=1e4, nor=1e4, sen=1e4, ska=1e4, mar=M('m2', 'Мария'), roz=M('m2', 'Роза'), sin=M('m2', 'Сина'))
S = {k: [round(a, 3), round(b, 3)] for k, (a, b) in V.items()}; S['r1'] = [-9, -8]
for k in 'b0 b4 b5 d3 pk pv h2 m1'.split(): S.setdefault(k, [-9, -8])
TL = dict(dur=DUR, vo=V, shot=S, w=WD, caps=caps, cuts=K, W={i: [[x.lower(), round(y, 3)] for x, y in zip(*starts(i))] for i, _, _ in LR}); json.dump(TL, open(f'{H}/timeline3.json', 'w'), ensure_ascii=False, indent=0); open(f'{P}/ui/timeline3.js', 'w').write('const TL=' + json.dumps(TL, ensure_ascii=False))
if __name__ == '__main__':
    d = [q['b'] - q['a'] for q in K]; print('всего', round(DUR, 1), 'кусков', len(K), 'средний', round(sum(d) / len(d), 2), 'коротких', [(q['i'], q['src'][-12:], round(x, 2)) for q, x in zip(K, d) if x < .5], 'длинных', [(q['i'], q['src'][-12:], round(x, 1)) for q, x in zip(K, d) if x > 3])
    N = {}
    for q, x in zip(K, d):
        if q['src'][:3] == '3d:': N[q['src'][3:]] = max(N.get(q['src'][3:], 0), x * 30 / (q['f'][1] - q['f'][0]))
    N.pop('it', 0); q5 = next(q for q in K if q['i'] == 'q5'); open(f'{H}/vm.txt', 'w').write(f"{V['q6'][0] + KR['q6'][0] - q5['a']:.2f} {w('q6', 'заново') - q5['a']:.2f} {q5['b'] - q5['a']:.3f}"); print('заново:', open(f'{H}/vm.txt').read()); print('кадров после RIFE:', ' '.join(f'{k}:{int(v) + 1}' for k, v in N.items())); json.dump({k: int(v) + 1 for k, v in N.items()}, open(f'{H}/nuzhno.json', 'w'))
