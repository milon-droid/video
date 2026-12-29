"""Тайминг: длительности голоса → план монтажа. python3 timeline.py ru|kz → ui/timeline.js, src/timeline_<яз>.json"""
import json, os, re, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; LG = sys.argv[1] if len(sys.argv) > 1 else 'ru'; VO = f'{P}/assets/vo/{LG}'
from lines import L as LR
if LG == 'kz': from lines_kz import L as LR
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
GAP = dict(h1=.25, h2=.12, h3=.35, f1=.35, f2=.15, d1=.55, d2=.2, k1=.4, k2=.12, k3=.75, b1=.35, s1=.75, s2=.2, s3=2.0, u1=.35, u2=.15, u3=.2, w1=.45, w2=.2, w3=.3, z1=1.9, z2=1.9, i1=3.0, i2=1.75, i3=.35, m1=.45, m2=.15, o1=.45, e1=.55, e2=.3, e3=.35)
t = 0; V = {}
for i, s, _ in LR: t += GAP[i]; d = dur(f'{VO}/{i}.wav'); V[i] = [round(t, 3), round(t + d, 3)]; t += d
END = t + 2.0; v0 = lambda k, o=0: V[k][0] + o; v1 = lambda k, o=0: V[k][1] + o; mid = lambda k, q: V[k][0] + (V[k][1] - V[k][0]) * q
CUT = [('x1', 1.0), ('a1', v0('h2', -.05)), ('a2', v1('h2', .2)), ('a3', v1('h3', .2)), ('P1', v1('f1', .08)), ('P2', v1('f2', .4)), ('d1', v1('d1', .1)), ('W', v1('d2', .25)), ('k1', v0('k2')), ('k2', v0('k3', -.08)), ('k3', mid('k3', .66)), ('k4', v1('k3', .25)), ('b1', v1('b1', .65)), ('s1', v0('s2')), ('s2', v1('s3', .25)), ('u1', v0('u2', -.05)), ('u2', v0('u3', -.05)), ('u3', v1('u3', .35)), ('w1', v0('w2', -.05)), ('w2', v0('w3', -.1)), ('w3', v0('z1', -.15)), ('z1', v0('z2', -.1)), ('Q', v1('z2', .15)), ('z2', v0('i1', -.35)), ('i1', mid('i1', .62)), ('i2', v1('i1', .85)), ('i5', v0('i2', -.05)), ('i3', v1('i2', .2)), ('i4', v1('i3', .3)), ('m1', mid('m1', .30)), ('m2', v1('m2', .3)), ('o1', v1('o1', .35)), ('e1', v0('e2', -.1)), ('G', v1('e2', .25)), ('e3', END)]
S = {}; a = 0
for k, b in CUT: b = round(b * 30) / 30; S[k] = [round(a, 4), round(b, 4)]; a = b
D = a; cnt = [v0('z1'), mid('z1', .38), mid('z1', .74)]
timer = [[S['d1'][0], 30], [v0('b1', 1.35), 22], [v0('b1', 1.75), 14], [v0('w1', -.3), 4.05], [v0('z1', -.05), .05], [v1('z1', .1), 0], [D, 0]]
apchi = S['s2'][0] + .34 * (S['s2'][1] - S['s2'][0]) - .25; sl = S['s2']
W = {}
wf = f'{VO}/words.json'
if os.path.exists(wf): W = json.load(open(wf))
KEY = re.compile(r'(?i)кереге|шаңырақ|уық|киіз|төр|юрт|киіз|минут|полчас|буря|войлок|столб|фундамент|дверь|1911|триста|верёвк|ипотек|ноль|герб|шерсть|три|два|один|дауыл|есік|іргетас|тіреу|арқан|жарты сағат|нөл')
caps = []
for i, s, _ in LR:
    ws = s.split(); n = len(ws); a, b = V[i]; st = W.get(i)
    if not st or len(st) != n: q = [len(w) + 2 for w in ws]; T = sum(q); st = [sum(q[:j]) / T * (b - a) for j in range(n)]
    ch = []; SM = set('и в на до с у к а не но по за из от для её их же ни қара самого ал да мен бір'.split())
    for j, w in enumerate(ws):
        if ch and len(' '.join(ws[z] for z in ch[-1])) + 1 + len(w.rstrip('.,:!?')) <= 18 and len(ch[-1]) < 4 and not re.search(r'[.!?:,]$', ws[ch[-1][-1]]): ch[-1].append(j)
        else:
            c = [j]
            while ch and len(ch[-1]) > 1 and ws[ch[-1][-1]].lower() in SM: c.insert(0, ch[-1].pop())   # предлог уходит к своему слову
            ch.append(c)
    for g in range(len(ch) - 1, 0, -1):                       # короткий хвост («штук») — к соседу
        if len(ch[g]) == 1 and len(ws[ch[g][0]].rstrip('.,')) <= 6 and not re.search(r'[.!?:,]$', ws[ch[g - 1][-1]]) and len(' '.join(ws[z] for z in ch[g - 1] + ch[g])) <= 23: ch[g - 1] += ch.pop(g)
    for g, x in enumerate(ch):
        s0 = re.sub(r'[.,:]$', '', ' '.join(ws[z] for z in x)).upper().strip('«»'); e = a + st[ch[g + 1][0]] if g + 1 < len(ch) else b + .15; caps.append(dict(a=round(a + st[x[0]], 3), b=round(e, 3), s=s0, k=bool(KEY.search(s0))))
i3w = [mid('i3', q) for q in ((.38, .58, .78) if LG == 'ru' else (.38, .58, .78))]
TL = dict(dur=D, vo={**V, 'z2m': mid('z2', .52)}, shot=S, timer=timer, timerOn=[S['d1'][0] + .1, S['z1'][1]], parts=[['door', v0('k1', .7)], ['ker', S['k4'][1] - .35], ['sha', S['u1'][0] + .1], ['uyk', S['u1'][1] - .2], ['kiz', S['w3'][0] + .9 * (S['w3'][1] - S['w3'][0])]], count=cnt, apchi=apchi, i3w=i3w, ipo=mid('o1', .74), caps=caps)
json.dump(TL, open(f'{H}/timeline_{LG}.json', 'w'), ensure_ascii=False, indent=0); open(f'{P}/ui/timeline.js', 'w').write(f'const LANG="{LG}",TL=' + json.dumps(TL, ensure_ascii=False))
if __name__ == '__main__': print('всего', round(D, 1)); print(' '.join(f'{k}:{b - a:.1f}' for k, (a, b) in S.items()))
