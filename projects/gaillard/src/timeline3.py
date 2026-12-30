"""v3: голос → монтажный лист из коротких кусков. python3 timeline3.py → ui/timeline.js, src/timeline3.json
Кусок: (реплика, слово-якорь или сдвиг в секундах, источник, приметы). Источник: 3d:<план> | img:<файл в assets> | vid:<mp4 автора> | karta.
Приметы: f — какая часть съёмки (0..1), z — наезд от/до, p — точка внимания от/до, tr — вход: cut, whip, whip-, zoom, flash; card — широкий кадр карточкой; bw — чёрно-белый."""
import json, os, re, subprocess
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; VO = f'{P}/assets/vo/v5'
from lines import L as LR
def dur(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout) if os.path.exists(f) else None
GAP = {i: .30 for i, _, _ in LR}; GAP.update(h1=.0, m1=.38, g1=.34, w1=.45, q1=.40, q2=.42); t = 0; V = {}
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
 ('h1', 'Люди', A + 'otryad.jpg', dict(z=(1.0, 1.10), p=((.42, .5), (.56, .5)), tr='fade')),
 ('h1', 'И', '3d:h1', dict(f=(.49, .84), z=(1.0, 1.10), p=((.5, .6), (.5, .62)), tr='flash')),
 ('h2', -.15, R + 'foto-1856.jpg', dict(z=(1.0, 1.10), p=((.62, .4), (.70, .4)), tr='fade')),
 ('h2', 'крепость', R + 'gravyura-2.jpg', dict(z=(1.0, 1.10), p=((.46, .5), (.54, .5)), tr='fade')),
 ('m1', -.2, R + 'richard.jpg', dict(z=(1.0, 1.9), p=((.5, .5), (.50, .27)), tr='fade')),
 ('m1', 'страшный', A + 'lico-koloss.jpg', dict(z=(1.0, 1.14), p=((.42, .5), (.50, .5)), tr='zoom')),
 ('m1', 'а', R + 'pechat-filipp.jpg', dict(z=(1.0, 1.14), p=((.5, .5), (.5, .42)), tr='fade')),
 ('m1', 'с', '3d:w1', dict(f=(.30, .75), z=(1.0, 1.10), p=((.5, .5), (.5, .5)), tr='cut')),
 ('m2', -.15, R + 'plan-1829.jpg', dict(z=(1.15, 1.35), p=((.52, .5), (.52, .5)), tr='fade')),
 ('m2', 'Три', '3d:d1', dict(f=(.10, .75), z=(1.0, 1.10), p=((.5, .55), (.5, .55)), tr='cut')),
 ('m2', 'Прямо', 'steny', dict(tr='fade')),
 ('m3', -.15, R + 'dron.jpg', dict(z=(1.0, 1.10), p=((.46, .5), (.54, .5)), tr='zoom')),
 ('m3', 'Давай', '3d:h2', dict(f=(.10, .95), z=(1.0, 1.10), p=((.5, .5), (.5, .5)), tr='fade')),
 ('g1', -.1, R + 'mesto-sena.jpg', dict(z=(1.0, 1.06), p=((.42, .5), (.45, .5)), tr='cut')),
 ('g1', 'скала', '3d:g0', dict(f=(.0, 1.), z=(1.0, 1.05), p=((.5, .5), (.5, .5)), tr='shtor')),
 ('g1', 'Такой', '3d:g1', dict(f=(.0, .52), z=(1.0, 1.05), p=((.5, .5), (.5, .5)), tr='fade')),
 ('g1', 'А', '3d:g1', dict(f=(.52, 1.), z=(1.25, 1.38), p=((.45, .45), (.45, .45)), tr='cut')),
 ('b1', -.15, '3d:b0', dict(f=(.10, .95), z=(1.0, 1.08), p=((.5, .5), (.5, .5)), tr='fade')),
 ('b1', 'Его', '3d:b1', dict(f=(.0, .75), z=(1.0, 1.15), p=((.5, .5), (.5, .55)), tr='cut')),
 ('b2', -.15, '3d:b2', dict(f=(.0, .25), z=(1.0, 1.06), p=((.5, .5), (.5, .5)), tr='cut')),
 ('b2', 'В', A + 'v_stene.jpg', dict(z=(1.0, 1.28), p=((.47, .5), (.47, .5)), tr='zoom')),
 ('b2', 'А', '3d:b2', dict(f=(.30, .95), z=(1.7, 1.25), p=((.45, .50), (.45, .48)), tr='fade')),
 ('b3', -.15, '3d:b3', dict(f=(.02, .40), z=(1.0, 1.10), p=((.5, .45), (.5, .5)), tr='cut')),
 ('b3', 'Поэтому', '3d:b3', dict(f=(.42, .75), z=(1.7, 1.9), p=((.30, .68), (.32, .68)), tr='zoom')),
 ('b3', 'как', '3d:hm', dict(f=(.0, 1.), z=(1.0, 1.05), p=((.5, .5), (.5, .5)), tr='cut')),
 ('d1', -.15, '3d:d1', dict(f=(.0, .30), z=(1.35, 1.15), p=((.5, .5), (.5, .5)), tr='fade')),
 ('d1', 'Пробили', A + 'pinok.jpg', dict(z=(1.0, 1.12), p=((.70, .5), (.78, .5)), tr='flash')),
 ('d1', 'бежим', '3d:d3', dict(f=(.10, .95), z=(1.0, 1.10), p=((.5, .5), (.5, .55)), tr='cut')),
 ('d1', 'Пробили:1', '3d:d1', dict(f=(.45, 1.), z=(1.15, 1.7), p=((.5, .5), (.5, .42)), tr='fade')),
 ('d2', -.15, '3d:d2', dict(f=(.0, .95), z=(1.0, 1.15), p=((.5, .5), (.55, .5)), tr='cut')),
 ('k2', -.15, R + 'pechat-krug.jpg', dict(z=(1.0, 1.10), p=((.5, .5), (.5, .45)), tr='fade')),
 ('k2', 'какая', '3d:pv', dict(f=(.05, .60), z=(1.0, 1.08), p=((.5, .5), (.5, .5)), tr='cut')),
 ('k2', 'Это', '3d:q1', dict(f=(.0, .35), z=(1.0, 1.06), p=((.5, .5), (.5, .5)), tr='fade')),
 ('k3', -.1, '3d:sk', dict(f=(.0, .55), z=(1.0, 1.05), p=((.5, .5), (.5, .5)), tr='cut')),
 ('k3', 'Со', '3d:sk', dict(f=(.55, 1.), z=(1.25, 1.4), p=((.55, .36), (.55, .36)), tr='zoom')),
 ('w1', -.2, '3d:w1', dict(f=(.0, .60), z=(1.25, 1.1), p=((.5, .62), (.5, .55)), tr='fade')),
 ('w1', 'окружил', '3d:d1', dict(f=(.10, .60), z=(1.0, 1.05), p=((.5, .5), (.5, .5)), tr='fade')),
 ('w2', -.15, A + 'sasha.jpg', dict(z=(1.0, 1.12), card=1, tr='cut')),
 ('w2', 'Помнишь,', A + 'lishnie.jpg', dict(z=(1.0, 1.12), p=((.44, .5), (.40, .5)), tr='fade')),
 ('w2', 'Здесь', '3d:w2', dict(f=(.0, .48), z=(1.0, 1.08), p=((.5, .5), (.5, .55)), tr='cut')),
 ('w2', 'Больше', '3d:w2', dict(f=(.50, 1.), z=(1.25, 1.1), p=((.5, .52), (.5, .5)), tr='fade')),
 ('w3', -.15, '3d:w3', dict(f=(.0, .28), z=(1.0, 1.08), p=((.5, .5), (.5, .5)), tr='cut')),
 ('w3', 'Колоссальному', A + 'nad-gorodom.jpg', dict(z=(1.0, 1.14), p=((.44, .5), (.50, .5)), tr='zoom')),
 ('w3', 'А', '3d:t1', dict(f=(.0, .72), z=(1.0, 1.06), p=((.5, .5), (.5, .5)), tr='fade')),
 ('w3', 'она', '3d:w3', dict(f=(.38, 1.), z=(1.0, 1.10), p=((.5, .5), (.5, .5)), tr='flash')),
 ('w4', -.15, '3d:w4', dict(f=(.0, .16), z=(1.0, 1.08), p=((.5, .4), (.5, .35)), tr='cut')),
 ('w4', 'Леви', A + 'levi.jpg', dict(z=(1.02, 1.14), p=((.30, .5), (.72, .5)), tr='zoom')),
 ('w4', 'А', '3d:w4', dict(f=(.18, .72), z=(1.0, 1.15), p=((.5, .6), (.42, .52)), tr='fade')),
 ('w4', 'И', '3d:w4', dict(f=(.74, 1.), z=(1.25, 1.5), p=((.46, .52), (.46, .52)), tr='cut')),
 ('w5', -.15, '3d:t1', dict(f=(.66, 1.), z=(1.35, 1.5), p=((.5, .5), (.5, .45)), tr='fade')),
 ('w5', 'И', '3d:w5', dict(f=(.0, .85), z=(1.0, 1.12), p=((.5, .5), (.5, .45)), tr='flash')),
 ('q1', -.2, '3d:q1', dict(f=(.40, .75), z=(1.0, 1.05), p=((.5, .5), (.5, .5)), tr='fade')),
 ('q1', 'ни', R + 'foto-1900.jpg', dict(z=(1.0, 1.08), p=((.46, .5), (.50, .5)), tr='shtor')),
 ('q2', -.15, '3d:b2', dict(f=(.10, .80), z=(1.0, 1.08), p=((.5, .5), (.5, .45)), tr='cut')),
 ('q2', 'Соберём', '3d:b5', dict(f=(.0, 1.), z=(1.0, 1.08), p=((.5, .5), (.5, .5)), tr='fade')),
]
K = []
for i, a, src, o in CUTS:
    if isinstance(a, str): q, n = (a.split(':')[0], int(a.split(':')[1])) if re.search(r':\d$', a) else (a, 0); x = w(i, q, n) - .06
    else: x = max(0, V[i][0] + a)
    K.append(dict(a=round(round(x * 30) / 30, 4), i=i, src=src, **{'tr': 'cut', **o}))
_im = [q[2] for q in CUTS if q[2].startswith('img:')]; assert len(_im) == len(set(_im)), ('КАРТИНКА ДВАЖДЫ', [x for x in set(_im) if _im.count(x) > 1])      # просьба автора: одну картинку два раза не ставить
DUR = round((V['q2'][1] + 1.3) * 30) / 30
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
    print('кадров после RIFE:', ' '.join(f'{k}:{int(v) + 1}' for k, v in N.items())); json.dump({k: int(v) + 1 for k, v in N.items()}, open(f'{H}/nuzhno.json', 'w'))
