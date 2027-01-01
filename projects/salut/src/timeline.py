"""«Салют»: голос → монтажный лист. python3 timeline.py → timeline.json, ../ui/timeline.js, plany.json (что снимать: план, длина, метки).
Кусок: (реплика, слово-якорь | сдвиг, источник, приметы). Источник: 3d:<план> — план идёт непрерывно с первого своего куска; vid:<ролик>@<с какой секунды>@<скорость>."""
import json, os, re, subprocess, wave, math, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; VO = f'{P}/assets/vo/v1'
from lines import L
def kraya(f): w_ = wave.open(f); x = np.frombuffer(w_.readframes(w_.getnframes()), '<i2').reshape(-1, w_.getnchannels()).astype(float).mean(1); h = w_.getframerate() // 100; e = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); v = np.where(e > max(60, e.max() * .03))[0]; return v[0] / 100, (len(e) - v[-1]) / 100, w_.getnframes() / w_.getframerate()
ID = [i for i, _ in L]; KR = {i: kraya(f'{VO}/z_{i}.wav') for i in ID}; W = json.load(open(f'{VO}/words.json')); PZ = {i: .36 for i in ID}; PZ.update({i: .50 for i in 'a1 b1 g1 c1 d1 e1 e3'.split()}); PZ['h3'] = .50; t = .0; V = {}
DOB = {'b3': .0, 'g1': .25, 'c4': .0}                                                      # добавка тишины там, где звучит взрыв
for p, i in zip([None] + ID, ID): t += (PZ[i] + DOB.get(i, 0) - KR[i][0] - KR[p][1]) if p else 0; V[i] = [round(t, 3), round(t + KR[i][2], 3)]; t += KR[i][2]
def starts(i): s = dict(L)[i].split(); return s, [V[i][0] + x for x in W[i]]
def w(i, k, nth=0): ws, st = starts(i); q = [n for n, x in enumerate(ws) if (x.lower().strip('.,:!?…') == k.lower() if len(k) < 4 else x.lower().startswith(k.lower()))]; assert len(q) > nth, (i, k); return st[q[nth]]
CUTS = []
def A_(i, *Q):
    for a, src, *o in Q: CUTS.append((i, a, src, dict(tr='fade', **(o[0] if o else {})) if not (o and 'tr' in o[0]) else dict(o[0])))
R, T, B = 'vid:Dau', 'vid:Dgq', 'vid:DU6'                                                     # восьмиступенчатая, «до Луны», шар 40 см
C = dict(tr='cut')
A_('h1', (0., B + '@24.72@.9', C), ('салюты', T + '@31.35@1'), ('А', T + '@.3@1.3'))
A_('h2', (-.1, B + '@42.95@1'), ('Вторая', T + '@18.45@1.5'), ('Третья', R + '@25.2@1.3', dict(z=(1.5, 1.9, .60, .58))))
A_('h3', (-.15, B + '@44.9@.8'), ('Сейчас', T + '@23.2@1.4', dict(z=(1.25, 1.5, .45, .55))))
A_('a1', (-.2, '3d:rez')); A_('a2', (0., '3d:rez', C), ('Без', B + '@17.@1'))
A_('a3', (-.15, '3d:truba')); A_('a4', (-.15, '3d:polet'), ('бах', '3d:nebo', C)); A_('a5', (0., '3d:nebo', C))
A_('b1', (-.25, B + '@2.5@.8'), ('Его', B + '@5.2@1')); A_('b2', (-.15, '3d:shkola')); A_('b3', (-.15, '3d:bashnya'))
A_('g1', (-.2, '3d:signal')); A_('g2', (-.05, '3d:signal2', C)); A_('g3', (-.1, '3d:signal3'))
A_('c1', (-.2, B + '@33.6@1'), ('Нужен', '3d:motor')); A_('c2', (-.15, T + '@2.3@1'), ('Она', '3d:palka'))
A_('c3', (-.15, T + '@18.2@1.25'), ('взрыв', '3d:telefon')); A_('c4', (0., '3d:telefon', C)); A_('c5', (-.15, '3d:burj')); A_('c6', (-.15, '3d:rekord'))
A_('d1', (-.2, '3d:stup')); A_('d2', (0., '3d:stup', C)); A_('d3', (-.15, R + '@2.6@1'), ('Парни', R + '@7.1@1'))
A_('d4', (-.15, R + '@15.6@2.2')); A_('d5', (-.15, R + '@24.1@1'), ('Но', '3d:duga')); A_('d6', (0., R + '@29.5@1.1', dict(z=(1.5, 1.7, .55, .52))), ('Моторы', '3d:duga')); A_('d7', (0., '3d:duga', C))
A_('e1', (-.15, '3d:sravn'), ('Мало', R + '@40.6@1', dict(z=(1.05, 1.35, .5, .6)))); A_('e2', (-.2, '3d:groza'), ('А', R + '@45.15@1', dict(z=(1.35, 1.5, .5, .62)))); A_('e3', (-.2, '3d:fin'))
K = []
for i, a, src, o in CUTS: x = V[i][0] + a if not isinstance(a, str) else w(i, a) - .05; K.append(dict(a=max(0, round(x * 30) / 30), i=i, src=src, **o))
DUR = round((V['e3'][1] + 1.5) * 30) / 30
for p, q in zip(K, K[1:] + [dict(a=DUR)]): p['b'] = q['a']
PL = {}
for q in K:
    if q['src'][:3] == '3d:': k = q['src'][3:]; PL.setdefault(k, [q['a'], q['b']]); PL[k][1] = q['b']
m = {}                                                                                      # метки планов: слово → секунда внутри плана
def M(k, **o): m[k] = {n: round((w(*v) if isinstance(v, tuple) else v) - PL[k][0], 3) for n, v in o.items()}
M('rez', zvezdy=('a1', 'звёзды'), razr=('a2', 'разрывной'), vysh=('a2', 'вышибной'), fit=('a2', 'фитиль')); M('truba', podzh=('a3', 'Поджигаем'), vylet=('a3', 'шар', 0) if 0 else w('a3', 'вылетает') - .1); M('polet', bah=('a4', 'бах')); M('nebo', kr=('a5', 'стронций'), ze=('a5', 'барий'), si=('a5', 'медь')); M('shkola', delo=('b2', 'деле')); M('bashnya', bah=('b3', 'почти'))
M('signal', volna=99., dat=99., oret=('g1', 'орут')); M('signal2', volna=('g2', 'бьёт'), dat=99., oret=99.); M('signal3', volna=-9., dat=('g3', 'датчик'), oret=('g3', 'Орёт')); M('motor', pusk=('c1', 'ракета')); M('palka', pusk=('c2', 'держит'), bez=('c2', 'полетит')); M('telefon', vsp=w('c3', 'взрыв') + .12, zv=('c4', 'дошёл')); M('burj', poloz=('c5', 'Бурдж')); M('rekord', rak=('c6', 'А')); M('stup', otval=('d2', 'ступень')); M('duga', vzlet=PL['duga'][0] + .05, hlop=('d7', 'Хлопок')); M('sravn', sravn=('e1', 'проиграли')); M('groza', moln=w('e2', 'молнией') + .05); m['fin'] = {}
TAIL = .4; json.dump({k: dict(a=a, D=round(b - a + TAIL, 3), M=m[k]) for k, (a, b) in PL.items()}, open(f'{H}/plany.json', 'w'), indent=0)
SM = set('в и на не за с у а но под из для что её по от до'.split()); caps = []
for i, s in L:
    ws, st = starts(i); b = V[i][1]; ch = []
    for j, x in enumerate(ws):
        if ch and len(' '.join(ws[z] for z in ch[-1])) + 1 + len(x.rstrip('.,:!?')) <= 18 and len(ch[-1]) < 4 and not re.search(r'[.!?:,…]$', ws[ch[-1][-1]]): ch[-1].append(j)
        else:
            c = [j]
            while ch and len(ch[-1]) > 1 and ws[ch[-1][-1]].lower() in SM: c.insert(0, ch[-1].pop())
            ch.append(c)
    for g, x in enumerate(ch): e = st[ch[g + 1][0]] if g + 1 < len(ch) else b + .1; caps.append(dict(a=round(st[x[0]], 3), b=round(e, 3), s=re.sub(r'[.,:]$', '', ' '.join(ws[z] for z in x))))
TL = dict(dur=DUR, vo=V, shot={k: [round(a, 3), round(b, 3)] for k, (a, b) in V.items()}, w={}, caps=caps, cuts=K, pl={k: v[0] for k, v in PL.items()}, m=m, W={i: [[x.lower(), round(y, 3)] for x, y in zip(*starts(i))] for i, _ in L}); json.dump(TL, open(f'{H}/timeline.json', 'w'), ensure_ascii=False, indent=0); open(f'{P}/ui/timeline.js', 'w').write('const TL=' + json.dumps(TL, ensure_ascii=False))
if __name__ == '__main__': print('всего', DUR, 'кусков', len(K)); print('3D:', {k: round(b - a, 1) for k, (a, b) in PL.items()}, 'сумма', round(sum(b - a for a, b in PL.values()), 1)); print('длинные', [(q['i'], q['src'], round(q['b'] - q['a'], 1)) for q in K if q['b'] - q['a'] > 5], 'короткие', [(q['i'], q['src'], round(q['b'] - q['a'], 2)) for q in K if q['b'] - q['a'] < .7])
