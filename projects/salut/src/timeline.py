"""«Салют»: голос → монтажный лист. python3 timeline.py → timeline.json, ../ui/timeline.js, plany.json (что снимать: план, длина, метки).
Кусок: (реплика, слово-якорь | сдвиг, источник, приметы). Источник: 3d:<план> — план идёт непрерывно с первого своего куска; vid:<ролик>@<с какой секунды>@<скорость>."""
import json, os, re, subprocess, wave, math, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; VO = f'{P}/assets/vo/v1'
import sys
VER = os.environ.get('VER', 'v4'); VO = f'{P}/assets/vo/{VER}'; L = json.load(open(VO + '/lines_v.json')); K12 = 1.
def kraya(f): w_ = wave.open(f); x = np.frombuffer(w_.readframes(w_.getnframes()), '<i2').reshape(-1, w_.getnchannels()).astype(float).mean(1); h = w_.getframerate() // 100; e = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); v = np.where(e > max(60, e.max() * .03))[0]; return v[0] / 100, (len(e) - v[-1]) / 100, w_.getnframes() / w_.getframerate()
ID = [i for i, _ in L]; KR = {i: kraya(f'{VO}/z_{i}.wav') for i in ID}; W = json.load(open(f'{VO}/words.json')); DL = dict(L)
PZ = {i: .17 for i in ID}; PZ.update({i: .28 for i in 'k1 k3 k6 k7 n1 n5'.split()})
# ЗРЕЛИЩЕ: диктор молчит, звучит сама съёмка. Тишина перед репликой, с
ZR = dict(v1=1.7, v4=3.0, v5=2.25, v6=1.3, k3=4.4, k8=2.6, n1=1.5, n2=2.3, n3=2.2, n4=.3)
V = {}; t = 0.
def slovo0(i, k): return next(x for s, x in zip(DL[i].split(), W[i]) if s.lower().startswith(k))
for p, i in zip([None] + ID, ID):
    t += (PZ[i] - KR[i][0] - KR[p][1] if p else 0) + ZR.get(i, 0)
    if i == 'k9': VSP = V['k8'][0] + slovo0('k8', 'вспышка'); t = VSP + 2.67 + 1.0                          # настоящая задержка: вспышка → 2,67 с → хлопок, и только потом голос
    V[i] = [round(t, 3), round(t + KR[i][2], 3)]; t += KR[i][2]
def starts(i): s = DL[i].split(); return s, [V[i][0] + x for x in W[i]]
def w(i, k, nth=0): ws, st = starts(i); q = [n for n, x in enumerate(ws) if (x.lower().strip('.,:!?…') == k.lower() if len(k) < 4 else x.lower().startswith(k.lower()))]; assert len(q) > nth, (i, k); return st[q[nth]]
CUTS = []
def A_(i, *Q):
    for a, src, *o in Q: CUTS.append((i, a, src, dict(tr='fade', **(o[0] if o else {})) if not (o and 'tr' in o[0]) else dict(o[0])))
R, T, B = 'vid:Dau', 'vid:Dgq', 'vid:DU6'                                                     # восьмиступенчатая, «до Луны», шар 40 см
C = dict(tr='cut'); F = .6                                                                    # F — длинный наплыв вступления
# вступление: кто эти люди и три их номера, замедленно (исходник 60 к/с), по 3–6 с на видео
A_('v1', (-ZR['v1'], B + '@27.85@.6', C), ('А', B + '@36.0@.6', dict(f=F, z=(1.2, 1.35, .5, .3))))
A_('v2', (-.25, B + '@1.6@.75', dict(f=F)), ('Пиротехники', T + '@2.1@.6', dict(f=F)))
A_('v3', (-.25, B + '@3.45@.7', dict(f=F))); A_('v4', (-ZR['v4'] - .1, B + '@42.9@.6', dict(f=.3, zr=1)), (-.2, T + '@18.1@.7', dict(f=F, z=(1.1, 1.4, .55, .45))))
A_('v5', (-ZR['v5'] - .1, T + '@30.85@.6', dict(f=.3, zr=1, z=(1.15, 1.3, .47, .53))), (-.2, R + '@1.4@.8', dict(f=F))); A_('v6', (-ZR['v6'] - .5, R + '@27.5@.6', dict(f=F, zr=1, z=(1.6, 1.9, .55, .56))), (-.15, B + '@45.0@.6', dict(f=F)))
A_('k1', (-.2, '3d:rez')); A_('k2', (-.15, '3d:truba'), ('Фитиль', '3d:polet'), ('бах', '3d:nebo', C))
# кульминация шара: столб огня → подъём → взрыв целиком
Z3 = -ZR['k3'] - .05
A_('k3', (Z3 + .55, B + '@27.75@1', dict(zr=1)), (Z3 + 2.05, B + '@36.6@1', dict(zr=1, z=(1.25, 1.35, .5, .3))), (Z3 + 2.65, B + '@42.75@1', dict(zr=1, tr='cut')), ('Есть', '3d:shkola'), ('По-простому', B + '@34.6@1.1', dict(z=(1.15, 1.3, .5, .2)))); A_('k4', (-.1, '3d:shkola')); A_('k5', (-.15, '3d:bashnya'))
A_('k6', (-.2, '3d:signal'), ('звук', '3d:signal2', C), ('датчик', '3d:signal3')); A_('k7', (-.2, '3d:motor'))
# кульминация «до Луны»: пуск → полёт → вспышка → настоящий хлопок через 2,67 с
A_('k8', (-ZR['k8'] - .05, T + '@17.85@1', dict(zr=1)), (-.05, T + f"@{31.03 - (VSP - V['k8'][0]) - .05:.2f}@1", dict(zr=1, z=(1.35, 1.6, .45, .55))))
A_('k9', ('Триста', '3d:telefon')); A_('m1', (-.15, T + '@19.0@1.1', dict(z=(1.2, 1.5, .55, .45))), ('Триста', '3d:lunadisk')); A_('m2', (-.2, '3d:stol'))
A_('n1', (-.25, R + '@5.9@.9', dict(f=.45)), ('Логика', '3d:stup')); A_('n2', (-ZR['n2'], R + '@24.0@1', dict(zr=1, z=(1.1, 1.5, .55, .58))), (-.1, '3d:vbok'), ('всё', R + '@41.@1', dict(zr=.6, z=(1.3, 1.5, .5, .6))))
A_('n3', (-ZR['n3'] - .05, R + '@45.3@1', dict(zr=1, z=(1.5, 1.8, .5, .66))), (-.05, '3d:duga', C), ('та', R + '@36.3@1', dict(z=(1.5, 1.8, .55, .56)))); HL = V['n3'][0] - ZR['n3'] - .05 + .40
A_('n4', (-.3, B + '@45.95@.8')); A_('n5', (-.2, '3d:fin'))
K = []
for i, a, src, o in CUTS: x = V[i][0] + a if not isinstance(a, str) else w(i, a) - .05; K.append(dict(a=max(0, round(x * 30) / 30), i=i, src=src, **o))
DUR = round((V['n5'][1] + .55) * 30) / 30
for p, q in zip(K, K[1:] + [dict(a=DUR)]): p['b'] = q['a']
PL = {}
for q in K:
    if q['src'][:3] == '3d:': k = q['src'][3:]; PL.setdefault(k, [q['a'], q['b']]); PL[k][1] = q['b']
m = {}                                                                                      # метки планов: слово → секунда внутри плана
def M(k, **o):
    if k in PL: m[k] = {n: 99. if v is None else round((w(*v) if isinstance(v, tuple) else v) - PL[k][0], 3) for n, v in o.items() if not isinstance(v, tuple) or v[0] in ID}
M('rez', zvezdy=('k1', 'звёзды'), razr=('k1', 'заряд')); m['rez'].update(vysh=99., fit=99.)
M('truba', vylet=w('k2', 'выбивает') + .05, podzh=w('k2', 'выбивает') - 2.28); M('polet', bah=('k2', 'бах')); M('nebo', kr=None, ze=None, si=None); M('shkola', delo=('k4', 'мешает')); M('bashnya', bah=('k5', 'раскрылся'))
M('signal', volna=None, dat=None, oret=('k6', 'орут')); M('signal2', volna=('k6', 'бьёт'), dat=None, oret=None); M('signal3', volna=-9., dat=w('k6', 'датчик'), oret=('k6', 'угоняют')); M('motor', pusk=('k7', 'она')); M('telefon', vsp=VSP, zv=VSP + 2.67)
M('stup', otval=None); M('vbok', gas=('n2', 'догорела'), vkl=('n2', 'включилась')); M('duga', vzlet=PL['duga'][0] - 9., hlop=HL); m['fin'] = {}; m['stol'] = {}; m['lunadisk'] = dict(kon=PL['lunadisk'][1] - PL['lunadisk'][0] + .3)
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
for p_, n_ in zip(caps, caps[1:]): p_['b'] = min(p_['b'], n_['a'])                            # субтитры соседних фраз не наезжают друг на друга
TL = dict(ver=VER, vsp=VSP, hl=HL, dur=DUR, vo=V, shot={k: [round(a, 3), round(b, 3)] for k, (a, b) in V.items()}, w={}, caps=caps, cuts=K, pl={k: v[0] for k, v in PL.items()}, m=m, W={i: [[x.lower(), round(y, 3)] for x, y in zip(*starts(i))] for i, _ in L}); json.dump(TL, open(f'{H}/timeline.json', 'w'), ensure_ascii=False, indent=0); open(f'{P}/ui/timeline.js', 'w').write('const TL=' + json.dumps(TL, ensure_ascii=False))
if __name__ == '__main__': print('всего', DUR, 'кусков', len(K)); print('3D:', {k: round(b - a, 1) for k, (a, b) in PL.items()}, 'сумма', round(sum(b - a for a, b in PL.values()), 1)); print('длинные', [(q['i'], q['src'], round(q['b'] - q['a'], 1)) for q in K if q['b'] - q['a'] > 5], 'короткие', [(q['i'], q['src'], round(q['b'] - q['a'], 2)) for q in K if q['b'] - q['a'] < .7])
