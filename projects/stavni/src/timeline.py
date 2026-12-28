"""Тайминг: голос → планы. python3 timeline.py → ui/timeline.js, src/timeline.json"""
import json, os, re, subprocess
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; VO = os.environ.get('VO', f'{P}/assets/vo/ru')
from lines import L as LR
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
GAP = dict(h1=.20, h2=2.35, h3=.30, o1=.55, o2=.25, s1=.45, s2=.40, s2b=.35, a1=.7, a2=.25, s3=.55, s4=3.1, s4b=.3, p1=.8, s5=.9, s5b=.7, s5c=.35, r1=.6, t1=.7, t2=.3, t3=.4, t4=.45, l1=.6, l2=.4, c1=.5)
t = 0; V = {}
for i, s, _ in LR: t += GAP[i]; d = dur(f'{VO}/{i}.wav'); V[i] = [round(t, 3), round(t + d, 3)]; t += d
W = json.load(open(f'{VO}/words.json')) if os.path.exists(f'{VO}/words.json') else {}
def w(i, k):                                                                     # когда звучит слово (начало строки k в реплике i)
    ws = next(s for j, s, _ in LR if j == i).split(); st = W.get(i); a, b = V[i]; n = next(x for x, q in enumerate(ws) if q.lower().startswith(k.lower())); q = [len(z) + 2 for z in ws]
    return a + (st[n] if st and len(st) == len(ws) else sum(q[:n]) / sum(q) * (b - a))
END = t + 1.6; v0 = lambda k, o=0: V[k][0] + o; v1 = lambda k, o=0: V[k][1] + o
# F* — отрывок фильма или съёмка, U* — целиком интерфейс, остальное — 3D
CUT = [('F1', v1('h1', .08)), ('F2', v0('h2', -.08)), ('F3', v1('h2', .15)), ('h3', v1('h3', .30)), ('F4', v1('o2', .2)), ('p1', w('s1', 'Сырость') - .05), ('p2', v1('s1', .2)), ('f1', w('s2', 'Тогда') - .05), ('f2', v1('s2', .15)), ('F5', v1('s2b', .35)), ('F6', v1('a1', .1)), ('F7', v1('a2', .30)),
       ('c1', v1('s3', .10)), ('F8', v0('s4', -1.15)), ('r1', w('s4', 'Летом') - .05), ('U1', v1('s4', .1)), ('v1', v1('s4b', .45)), ('w1', v0('s5', -.1)), ('w2', v1('s5', .35)), ('q1', v1('s5b', .15)), ('q2', v1('s5c', .3)), ('m1', v1('r1', .35)), ('F9', v0('t3', -.1)), ('F10', v1('t3', .2)), ('F11', v1('t4', .35)), ('g1', v1('l1', .2)), ('g2', v1('l2', .2)), ('g3', END)]
S = {}; a = 0
for k, b in CUT: b = round(b * 30) / 30; S[k] = [round(a, 4), round(b, 4)]; a = b
KEY = re.compile(r'(?i)ставн|опор|каркас|обшивк|крыш|веранд|шторм|броня|газет|обморок|нуля|40|29|115|пол-окна|север|секрет|услышал|галоч|чешу|бутафор|ремонт|бирюз|синие|шаг')
caps = []; SM = set('и в на до с у к а не но по за из от для её их же ни то «не'.split())
for i, s, _ in LR:
    ws = s.split(); n = len(ws); a, b = V[i]; st = W.get(i)
    if not st or len(st) != n: q = [len(x) + 2 for x in ws]; st = [sum(q[:j]) / sum(q) * (b - a) for j in range(n)]
    ch = []
    for j, x in enumerate(ws):
        if ch and len(' '.join(ws[z] for z in ch[-1])) + 1 + len(x.rstrip('.,:!?')) <= 18 and len(ch[-1]) < 4 and not re.search(r'[.!?:,]$', ws[ch[-1][-1]]): ch[-1].append(j)
        else:
            c = [j]
            while ch and len(ch[-1]) > 1 and ws[ch[-1][-1]].lower() in SM: c.insert(0, ch[-1].pop())
            ch.append(c)
    for g in range(len(ch) - 1, 0, -1):
        if len(ch[g]) == 1 and len(ws[ch[g][0]].rstrip('.,')) <= 6 and not re.search(r'[.!?:,]$', ws[ch[g - 1][-1]]) and len(' '.join(ws[z] for z in ch[g - 1] + ch[g])) <= 23: ch[g - 1] += ch.pop(g)
    for g, x in enumerate(ch): s0 = re.sub(r'[.,:]$', '', ' '.join(ws[z] for z in x)).upper().strip('«»'); s0 += '»' if s0.count('«') > s0.count('»') else ''; e = a + st[ch[g + 1][0]] if g + 1 < len(ch) else b + .15; caps.append(dict(a=round(a + st[x[0]], 3), b=round(e, 3), s=s0, k=bool(KEY.search(s0))))
WD = {k: round(w(*q), 3) for k, q in dict(o_w=('o1', 'Белый'), o_s=('o1', 'Синие'), o_v=('o1', 'Веранда'), o_r=('o1', 'И'), sred=('s2', 'примерно'), mebel=('a1', 'сам'), kras=('a2', '«не'), sneg=('s4', 'Зимой'), sost=('t1', 'Его'), isp=('t2', 'испортили'), poch=('t2', 'починили'), zam=('t3', 'заменить'), vstr=('t3', 'встречались'), sob=('t4', 'собрал'), pol=('s5b', 'ровно'), uzh=('s5b', 'Меньше?'), but=('s5b', 'бутафория'), chet=('l1', 'Четыре'), sluh=('l1', 'услышал'), sever=('r1', 'север'), vn=('s3', 'внахлёст'), dozd=('s3', 'Дождь')).items()}
TL = dict(dur=a, vo=V, shot=S, w=WD, caps=caps); TL['dur'] = S['g3'][1]
json.dump(TL, open(f'{H}/timeline.json', 'w'), ensure_ascii=False, indent=0); open(f'{P}/ui/timeline.js', 'w').write('const TL=' + json.dumps(TL, ensure_ascii=False))
if __name__ == '__main__': print('всего', round(TL['dur'], 1)); print(' '.join(f'{k}:{b - a:.1f}' for k, (a, b) in S.items()))
