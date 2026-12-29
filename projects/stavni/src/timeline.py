"""Тайминг: голос → планы. python3 timeline.py → ui/timeline.js, src/timeline.json"""
import json, os, re, subprocess
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; VO = os.environ.get('VO', f'{P}/assets/vo/ru')
from lines import L as LR
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
GAP = dict(h1=.15, h2=.30, o1=.85, o2x=.30, fs1=.20, fs2=.10, fs3=.10, o3x=.30, m0=.40, s1=.40, s2=.35, s3=.35, k1=.40, s4=.40, s4b=.35, k2=.40, p1=.45, s5=.70, n1=.60, n2=.35, r1=1.6, e1=1.7, e2=.15, l1=2.2, c1=.40)
t = 0; V = {}
for i, s, _ in LR: t += GAP[i]; d = dur(f'{VO}/{i}.wav'); V[i] = [round(t, 3), round(t + d, 3)]; t += d
W = json.load(open(f'{VO}/words.json')) if os.path.exists(f'{VO}/words.json') else {}
def w(i, k):                                                                     # когда звучит слово (начало строки k в реплике i)
    ws = next(s for j, s, _ in LR if j == i).split(); st = W.get(i); a, b = V[i]; n = next(x for x, q in enumerate(ws) if q.lower().startswith(k.lower())); q = [len(z) + 2 for z in ws]
    return a + (st[n] if st and len(st) == len(ws) else sum(q[:n]) / sum(q) * (b - a))
END = t + 1.2; v0 = lambda k, o=0: V[k][0] + o; v1 = lambda k, o=0: V[k][1] + o
# F* — отрывок фильма или съёмка, U* — целиком интерфейс, остальное — 3D
CUT = [('F1', w('h1', 'А') - .05), ('F2', v0('h2', -.10)), ('h3', v0('o1', -.12)), ('F3', v0('fs1', -.12)), ('FS', v1('fs3', .08)), ('F5', v0('m0', -.12)), ('pl', v0('s1', -.10)), ('p1', w('s1', 'чтобы') - .05), ('p2', v0('s2', -.12)), ('f1', w('s2', 'Тогда') - .05), ('f2', v0('s3', -.10)),
       ('c1', v0('k1', -.12)), ('k1', v0('s4', -.12)), ('F6', v0('s4b', -.12)), ('r1', w('s4b', 'Кресло') - .10), ('v1', v0('k2', -.12)), ('k2', v0('p1', -.20)), ('w1', v0('s5', -.10)), ('w2', v0('n1', -.12)), ('n3', w('n1', 'Камин') - .05), ('n1', v0('n2', -.12)), ('n2', v1('n2', .06)), ('F8', v0('r1', -.10)), ('rv', w('r1', 'Мольберт') - .08), ('m1', v1('r1', .10)), ('FB', v0('e1', -.10)), ('F7', v1('e1', .05)), ('F9', v0('l1', -.10)), ('g1', w('l1', 'Совет') - .05), ('g2', v0('c1', -.10)), ('g3', END)]
S = {}; a = 0
for k, b in CUT: b = round(b * 30) / 30; S[k] = [round(a, 4), round(b, 4)]; a = b
KEY = re.compile(r'(?i)ставн|опор|каркас|крыш|веранд|шторм|обморок|пять|40|пол-окна|чешу|наклейк|синие|отмот|условия|смету|одно$|вжился|художниц|белый|голубые|рисовать|обещаю|тысяч|литров|километр|вопросом|красим|камин|один$|цветов|приезжает|галочк|другого|историей')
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
WD = {k: round(w(*q), 3) for k, q in dict(dr=('h1', 'Для'), five=('h2', 'пять'), otm=('h2', 'Отмотаем'), ist=('o1', 'дом'), o_w=('fs1', 'белый'), o_s=('fs1', 'голубые'), o_r=('fs1', 'комнату'), o_v=('fs2', 'опоясывала'), ok=('fs3', 'Обещаю'), smeta=('o3x', 'Смету'), m_k=('m0', 'Кирпича'), m_d=('m0', 'Доски'), m_g=('m0', 'Гвоздей'), m_n=('m0', 'Невеста'), m_p=('m0', 'и'), kuh=('s1', 'кухне'), sred=('s2', 'через'), par=('s2', 'За'), vn=('s3', 'внахлёст'), dozd=('s3', 'Дождь'), l45=('k1', '45'), rub=('k1', 'ещё'), bez=('s4', 'Без'), odno=('s4b', 'Одно'), gol=('k2', 'голубые'), sin=('k2', 'синие'), pya=('k2', 'Мужчины'), zah=('s5', 'Захлопнул'), vet=('s5', 'ветка'), kam=('n1', 'Камин'), ogn=('n1', 'огнём'), tru=('n1', 'трубой'), uzhin=('n2', 'Ужинает'), reka=('r1', 'комната'), molb=('r1', 'Мольберт'), kra=('r1', 'Краски'), net=('r1', 'Художницы'), foto=('e1', 'Она'), upa=('e1', 'И'), chet=('l1', 'Четыре'), sov=('l1', 'Совет'), next=('c1', 'А')).items()}
TL = dict(dur=a, vo=V, shot=S, w=WD, caps=caps); TL['dur'] = S['g3'][1]
json.dump(TL, open(f'{H}/timeline.json', 'w'), ensure_ascii=False, indent=0); open(f'{P}/ui/timeline.js', 'w').write('const TL=' + json.dumps(TL, ensure_ascii=False))
if __name__ == '__main__': print('всего', round(TL['dur'], 1)); print(' '.join(f'{k}:{b - a:.1f}' for k, (a, b) in S.items()))
