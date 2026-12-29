"""Тайминг: голос → планы. python3 timeline.py → ui/timeline.js, src/timeline.json (устройство — как у ставней)"""
import json, os, re, subprocess
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; VO = f'{P}/assets/vo/ru'
from lines import L as LR
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
GAP = dict(h1=.10, h2=.12, m1=.18, m2=.18, g1=.22, b1=.22, b2=.20, b3=.20, b4=.20, d1=.25, d2=.18, r1=.25, k1=.28, k2=.18, w1=.35, w2=.20, w3=.22, w4=.20, w5=.18, q1=.35); t = 0; V = {}
for i, s, _ in LR: t += GAP[i]; d = dur(f'{VO}/{i}.wav'); V[i] = [round(t, 3), round(t + d, 3)]; t += d
W = json.load(open(f'{VO}/words.json')) if os.path.exists(f'{VO}/words.json') else {}
def w(i, k, fr=0):
    ws = next(s for j, s, _ in LR if j == i).split(); st = W.get(i); a, b = V[i]; n = next(x for x, q in enumerate(ws) if x >= fr and q.lower().startswith(k.lower())); q = [len(z) + 2 for z in ws]
    return a + (st[n] if st and len(st) == len(ws) else sum(q[:n]) / sum(q) * (b - a))
v0 = lambda k, o=-.12: V[k][0] + o
CUT = [('h1', v0('h2')), ('h2', v0('m1')), ('m1', v0('m2')), ('m2', v0('g1')), ('g1', v0('b1')), ('b1', w('b1', 'Вот') - .08), ('b0', v0('b2')), ('b2', v0('b3')), ('b3', v0('b4')), ('b4', v0('d1')), ('d1', w('d1', 'Пробили') - .08), ('d3', v0('d2')), ('d2', v0('r1')), ('r1', w('r1', 'работаем') - .25), ('b5', v0('k1')), ('pk', v0('k2')), ('pv', v0('w1')), ('w1', v0('w2')), ('w2', v0('w3')), ('w3', v0('w4')), ('w4', v0('w5')), ('w5', v0('q1')), ('q1', t + .9)]; S = {}; a = 0
for k, b in CUT: b = round(b * 30) / 30; S[k] = [round(a, 4), round(b, 4)]; a = b
KEY = re.compile(r'(?i)пятьдесят|ногой|не пробили|францию|нормандию|гайар|львиное|48 тысяч|1780|бутерброд|бетон|мотор|обедать|10 тысяч|мария|роза|сина|волной|кровь|работаем|шести|из масла|погиб|1203|за стену|больше половины|рухнула|курносый|туалетом|подожгли|третьи|одно окно|марией'); SM = set('и в на до с у к а не но по за из от для он она'.split()); caps = []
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
WD = {k: round(w(*q), 3) for k, q in dict(prob=('h1', 'пробили'), sto=('h1', 'Сто'), fr=('m1', 'Францию'), nor=('m1', 'Нормандию'), sen=('m1', 'Сена'), ska=('m1', 'скала'), leti=('m1', 'Летим'), zak=('m2', 'Заказчик'), dva=('g1', 'два'), t48=('g1', '48'), otk=('g1', 'Откуда'), soh=('g1', 'Сохранились'), kir=('b1', 'кирками'), vot=('b1', 'Вот'), n17=('b1', '1780'), kam=('b2', 'камень'), sch=('b2', 'щебень'), sno=('b2', 'снова'), sei=('b2', 'Сейчас'), kran=('b3', 'кран'), mot=('b3', 'Мотор'), ris=('b3', 'вот'), lud=('b4', 'люди'), des=('b4', '10'), ani=('d1', 'аниме'), mar=('d1', 'Мария'), roz=('d1', 'Роза'), sin=('d1', 'Сина'), inas=('d1', 'И', 5), pro=('d1', 'Пробили'), oth=('d1', 'отходим'), sos=('d2', 'соскользнёт'), luch=('d2', 'лучнику'), krov=('r1', 'кровь'), let=('r1', 'летописец'), rab=('r1', 'работаем'), zah=('k1', 'заходим'), ste=('k1', 'Стена'), kamn=('k1', 'Камин'), kro=('k1', 'Кровать'), vid=('k1', 'вид'), mas=('k2', 'масла'), god=('k2', 'Через'), pog=('k2', 'погиб'), y03=('w1', '1203'), tut=('w2', 'Тут'), bol=('w2', 'Больше'), ruh=('w3', 'Рухнула'), kur=('w4', 'Курносый'), okn=('w4', 'окно'), tua=('w4', 'туалетом'), pod=('w5', 'подожгли'), tre=('w5', 'третьи'), okno=('q1', 'одно'), gde=('q1', 'Где'), tut2=('q1', 'тут'), mar2=('q1', 'Марией')).items()}
TL = dict(dur=S['q1'][1], vo=V, shot=S, w=WD, caps=caps); json.dump(TL, open(f'{H}/timeline.json', 'w'), ensure_ascii=False, indent=0); open(f'{P}/ui/timeline.js', 'w').write('const TL=' + json.dumps(TL, ensure_ascii=False))
if __name__ == '__main__': print('всего', round(TL['dur'], 1)); print(' '.join(f'{k}:{b - a:.1f}' for k, (a, b) in S.items()))
