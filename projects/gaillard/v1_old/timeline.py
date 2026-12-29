"""Тайминг: голос → планы. python3 timeline.py → ui/timeline.js, src/timeline.json (устройство — как у ставней)"""
import json, os, re, subprocess
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; VO = f'{P}/assets/vo/ru'
from lines import L as LR
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
GAP = dict(h1=.12, h2=.15, i1=.30, b1=.25, b2=.20, b3=.25, b4=.25, b5=.25, b6=.30, d1=.35, d2=.25, d3=.25, a1=.40, s1=.35, s2=.45, s3=.40, q1=.45); t = 0; V = {}
for i, s, _ in LR: t += GAP[i]; d = dur(f'{VO}/{i}.wav'); V[i] = [round(t, 3), round(t + d, 3)]; t += d
W = json.load(open(f'{VO}/words.json')) if os.path.exists(f'{VO}/words.json') else {}
def w(i, k):
    ws = next(s for j, s, _ in LR if j == i).split(); st = W.get(i); a, b = V[i]; n = next(x for x, q in enumerate(ws) if q.lower().startswith(k.lower())); q = [len(z) + 2 for z in ws]
    return a + (st[n] if st and len(st) == len(ws) else sum(q[:n]) / sum(q) * (b - a))
v0 = lambda k, o=-.12: V[k][0] + o
CUT = [('h1', v0('h2')), ('h2', v0('i1')), ('i1', v0('b1')), ('b0', w('b1', 'Их') - .05), ('b1', v0('b2')), ('b2', v0('b3')), ('b3', v0('b4')), ('b4', v0('b5')), ('b5', v0('b6')), ('b6', v0('d1')), ('d1', v0('d2')), ('d2', v0('d3')), ('d3', v0('a1')), ('a1', v0('s1')), ('s1', v0('s2')), ('s2', v0('s3')), ('s3', v0('q1')), ('q1', t + .7)]; S = {}; a = 0
for k, b in CUT: b = round(b * 30) / 30; S[k] = [round(a, 4), round(b, 4)]; a = b
KEY = re.compile(r'(?i)титан|тремя|50 метр|взяли|рубеж|гайар|мелу|охран|бутерброд|хомяк|два года|англии|кровав|работаем|три двора|знакомо|волной|сверху|лопат|минус|туалет|140|совпадени|доказательств'); SM = set('и в на до с у к а не но по за из от для он она'.split()); caps = []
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
WD = {k: round(w(*q), 3) for k, q in dict(tri=('h1', 'тремя'), m50=('h1', '50'), y98=('h2', '1198'), tri2=('h2', 'Три'), vz=('h2', 'взяли'), rich=('i1', 'Ричард'), ska=('b1', 'белая'), rvy=('b1', 'рвы'), mel=('b1', 'мелу'), kam=('b2', 'Каменотёсы'), kuz=('b2', 'кузнецы'), vod=('b2', 'водоносы'), ohr=('b2', 'Даже'), kor=('b3', 'Две'), sch=('b3', 'щебень'), mot=('b4', 'Мотор'), hom=('b4', 'хомяки'), ten=('b5', 'десять'), two=('b5', 'два'), pot=('b5', 'потратил'), dozh=('b6', 'кровавый'), pan=('b6', 'Советники'), rab=('b6', 'работаем'), dv=('d1', 'Три'), pot2=('d1', 'Потерял'), zn=('d1', 'Знакомо'), vol=('d2', 'волной'), luch=('d2', 'лучник'), nav=('d3', 'навесные'), sv=('d3', 'получил'), tit=('a1', 'титан'), lop=('a1', 'лопат'), kop=('s1', 'копают'), pad=('s1', 'падает'), m1=('s1', 'Минус'), cha=('s2', 'через'), leg=('s2', 'По'), most=('s2', 'мост'), vor=('s3', 'ворота'), dat=('s3', '6'), ost=('s3', '140'), vd=('q1', 'Вдохновил'), dok=('q1', 'Доказательств'), sov=('q1', 'по-твоему')).items()}
TL = dict(dur=S['q1'][1], vo=V, shot=S, w=WD, caps=caps); json.dump(TL, open(f'{H}/timeline.json', 'w'), ensure_ascii=False, indent=0); open(f'{P}/ui/timeline.js', 'w').write('const TL=' + json.dumps(TL, ensure_ascii=False))
if __name__ == '__main__': print('всего', round(TL['dur'], 1)); print(' '.join(f'{k}:{b - a:.1f}' for k, (a, b) in S.items()))
