"""Тайминг: голос → планы. python3 timeline.py → ui/timeline.js, src/timeline.json (устройство — как у ставней)"""
import json, os, re, subprocess
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; VO = f'{P}/assets/vo/ru'
from lines import L as LR
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
GAP = dict(h1=.15, h2=.25, s1=.75, s2=.30, s3=.30, k1=.30, v1=.30, v2=.55, t1=.35, z1=.45, c1=.40, e1=.45, q1=.45); t = 0; V = {}
for i, s, _ in LR: t += GAP[i]; d = dur(f'{VO}/{i}.wav'); V[i] = [round(t, 3), round(t + d, 3)]; t += d
W = json.load(open(f'{VO}/words.json')) if os.path.exists(f'{VO}/words.json') else {}
def w(i, k):
    ws = next(s for j, s, _ in LR if j == i).split(); st = W.get(i); a, b = V[i]; n = next(x for x, q in enumerate(ws) if q.lower().startswith(k.lower())); q = [len(z) + 2 for z in ws]
    return a + (st[n] if st and len(st) == len(ws) else sum(q[:n]) / sum(q) * (b - a))
v0 = lambda k, o=-.12: V[k][0] + o
CUT = [('h1', v0('h2')), ('h2', v0('s1')), ('s1', v0('s2')), ('s2', v0('s3')), ('s3', v0('k1')), ('k1', v0('v1')), ('v1', v0('v2')), ('v2', v0('t1')), ('t1', v0('z1')), ('z1', v0('c1')), ('c1', v0('e1')), ('e1', v0('q1')), ('q1', t + .9)]; S = {}; a = 0
for k, b in CUT: b = round(b * 30) / 30; S[k] = [round(a, 4), round(b, 4)]; a = b
KEY = re.compile(r'(?i)ловушк|скал|бутерброд|три метра|хомяк|полтонн|улитк|полкилометр|скошен|гостей|зубц|один раз|город|домой|настоящ|план'); SM = set('и в на до с у к а не но по за из от для он она'.split()); caps = []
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
    for g, x in enumerate(ch): e = a + st[ch[g + 1][0]] if g + 1 < len(ch) else b + .15; s0 = re.sub(r'[.,:]$', '', ' '.join(ws[z] for z in x)).upper(); caps.append(dict(a=round(a + st[x[0]], 3), b=round(e, 3), s=s0, k=bool(KEY.search(s0))))
WD = {k: round(w(*q), 3) for k, q in dict(open=('h1', 'ворота'), trap=('h1', 'ловушка'), one=('h2', 'всего'), rew=('h2', 'Отмотаем'), rock=('s1', 'скалы'), clay=('s1', 'глину'), skin=('s2', 'Две'), core=('s2', 'щебень'), three=('s3', 'три'), deaf=('s3', 'Соседей'), two=('k1', 'два'), ham=('k1', 'хомяки'), half=('k1', 'полтонны'), ring=('v1', 'кольцо'), snail=('v1', 'закручиваем'), km=('v2', 'полкилометра'), look=('v2', 'сверху'), skew=('t1', 'скошенным'), drop=('t1', 'Бросил'), side=('t1', 'отскочил'), guest=('t1', 'Прямо'), hide=('z1', 'прячешься'), shoot=('z1', 'стреляешь'), once=('z1', 'один'), well=('c1', 'колодец'), store=('c1', 'склады'), roof=('c1', 'крыши'), siege=('c1', 'сидеть'), count=('e1', 'Посчитали'), home=('e1', 'домой'), real=('q1', 'настоящие'), you=('q1', 'Как')).items()}
TL = dict(dur=S['q1'][1], vo=V, shot=S, w=WD, caps=caps); json.dump(TL, open(f'{H}/timeline.json', 'w'), ensure_ascii=False, indent=0); open(f'{P}/ui/timeline.js', 'w').write('const TL=' + json.dumps(TL, ensure_ascii=False))
if __name__ == '__main__': print('всего', round(TL['dur'], 1)); print(' '.join(f'{k}:{b - a:.1f}' for k, (a, b) in S.items()))
