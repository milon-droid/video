"""Тайминг: голос → планы. python3 timeline.py → ui/timeline.js, src/timeline.json"""
import json, os, re, subprocess
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; VO = os.environ.get('VO', f'{P}/assets/vo/ru')
from lines import L as LR
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
RATE = 15.2                                                                      # символов в секунду: пока голос не дочитан, длина прикидывается
GAP = dict(h1=.10, hl=.30, h2=.42, d1=.22, ef1=.34, ef2=.22, k1=.40, k2=.24, k3=.22, k4=.24, k5=.24, s1=.32, s2=.28, a1=.42, a2=.26, p1=.32, p2=.26, p3=.26, e1=.42, z1=.32, z2=.28, g1=.36, v1=.50, v2=.42, o1=.42, i1=.50, c1=.45, c2=.28, c3=.36, c4=.40, e1x=.50)
for q in 'hl ef1 ef2 k1 k2 k3 k4 k5 s1 a1 a2 p1 p3 e1 z2 v1 o1 i1 c3 c4 e1x'.split(): GAP[q] = max(.05, GAP[q] - .19)          # у чисто нарезанных реплик (golos.py) тишина по краям уже внутри файла
t = 0; V = {}
for i, s, _ in LR: t += GAP[i]; d = dur(f'{VO}/{i}.wav') if os.path.exists(f'{VO}/{i}.wav') else len(s) / RATE; V[i] = [round(t, 3), round(t + d, 3)]; t += d
W = json.load(open(f'{VO}/words.json')) if os.path.exists(f'{VO}/words.json') else {}
def w(i, k):                                                                     # когда звучит слово (начало строки k в реплике i)
    ws = next(s for j, s, _ in LR if j == i).split(); st = W.get(i); a, b = V[i]; n = next((x for x, q in enumerate(ws) if q.startswith(k)), None); n = next(x for x, q in enumerate(ws) if q.lower().startswith(k.lower())) if n is None else n; q = [len(z) + 2 for z in ws]
    return a + (st[n] if st and len(st) == len(ws) else sum(q[:n]) / sum(q) * (b - a))
END = t + .95; v0 = lambda k, o=0: V[k][0] + o; v1 = lambda k, o=0: V[k][1] + o
# U* — целиком интерфейс, остальное — 3D (имена планов из plany.py)
CUT = [('n_kafe', v1('h1', -.10)), ('n_vverh', w('hl', 'Аферист') - .10), ('f_lus', v0('h2', -.16)), ('n_kol', w('h2', 'соберём') - .05), ('n_almat', v0('d1', -.10)), ('n_zhel', w('d1', 'Деталей') - .10), ('n_vzryv', w('d1', 'Фур') - .10), ('n_365', w('d1', 'Инструкция') - .10), ('n_instr', v0('ef1', -.16)),
       ('f_eif', v0('ef2', -.10)), ('f_lib', v0('k1', -.20)), ('k_nogi', v0('k2', -.12)), ('k_poyas', v0('k3', -.10)), ('k_arka', w('k3', 'нужна') - .05), ('f_arka', v0('k4', -.10)), ('k_resh', v0('k5', -.10)), ('k_veter', v0('s1', -.16)), ('s_nomer', w('s1', 'Лишних') - .10), ('s_kran', v0('s2', -.14)), ('n_tabun', w('s2', '7') + .55), ('n_vozd', v0('a1', -.15)),
       ('a_mesto', w('a1', 'Монумент') - .08), ('n_voin', w('a1', 'он') - .08), ('n_mon', v0('a2', -.12)), ('n_prosp', v0('p1', -.16)), ('p_nogi', w('p1', 'поэтому') - .06), ('f_lesa', v0('p2', -.12)), ('p_perekos', v0('p3', -.12)), ('p_pesok', v0('e1', -.42)), ('e_poyas', w('e1', 'Теперь') - .10), ('f_most', v0('z1', -.14)),
       ('z_zak', w('z1', 'На') - .08), ('f_rab', v0('z2', -.12)), ('z_bolt', v0('g1', -.18)), ('g_yarus', v0('v1', -.30)), ('n_tryas', w('v1', 'И') + .15), ('n_tryas2', v0('v2', -.20)), ('v_kach', v0('o1', -.25)), ('o_stoit', v0('i1', -.25)), ('i_verh', w('i1', 'Телебашня') - .10), ('n_tv', w('i1', 'выше') - .10), ('n_dve', v0('c1', -.22)),
       ('i_plosh', w('c1', 'а') - .10), ('c_mest', v0('c2', -.12)), ('c_kopia', v0('c3', -.18)), ('n_stoyat', v0('c4', -.20)), ('n_yurta', v0('e1x', -.25)), ('o_vecher', END)]
S = {}; a = 0
for k, b in CUT: b = round(b * 30) / 30; S[k] = [round(a, 4), round(b, 4)]; a = b
KEY = re.compile(r'(?i)украли|алматы|60 дней|1888|7300|18 тысяч|365|четыре ноги|ремень|красоты|треугольник|ветер|номер|внуки|километров|республики|под башней|с видом|леса|5 сантим|песком|сама|четверо|41 тысячу|болты|трясти|медленно|стоит!|276|баурсак|уже есть|400 метрах|20 метров|юрту|у какой|следующим|французском|автобусе')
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
    for g, x in enumerate(ch): s0 = re.sub(r'[.,:]$', '', ' '.join(ws[z] for z in x)); e = a + st[ch[g + 1][0]] if g + 1 < len(ch) else b + .15; caps.append(dict(a=round(a + st[x[0]], 3), b=round(e, 3), s=s0, w=[[re.sub(r'[.,:]$', '', ws[z]), round(a + st[z], 3)] for z in x]))
WD = {k: round(w(*q), 3) for k, q in dict(ukr=('h1', 'украли'), shd=('h2', '60'), sob=('h2', 'соберём'), alm=('h2', 'Алматы'), eif=('h2', 'Эйфель'), bol2=('h2', 'больше'), zhe=('d1', 'Железа'), t73=('d1', '7300'), det=('d1', 'Деталей'), t18=('d1', '18'), fur=('d1', 'Фур'), f365=('d1', '365'), ins=('d1', 'Инструкция'), fra=('d1', 'и'), nog=('k1', 'Ноги'), avt=('k1', 'как'), sty=('k2', 'стягивает'), geu=('ef1', 'Инженер'), svo=('ef2', 'статуи'), lis=('s1', 'Лишних'), don=('a1', 'он'), lus=('hl', 'Люстиг'), met=('hl', 'металлолом'), dva=('hl', 'Дважды'), nes=('i1', 'Но'), vet=('k5', 'Сквозь'), vys=('i1', 'выше'), m371=('i1', '371'), dne=('e1', 'Теперь'), rem=('k2', 'как'), kra=('k3', 'нужна'), kva=('k4', 'Квадрат'), slo=('k4', 'сложится'), tre=('k4', 'Треугольник'), nom=('s1', 'пишем'), sem=('s2', '7'), pl=('a1', 'На'), resp=('a1', 'Республики'), mon=('a1', 'Монумент'), pod=('a1', 'под'), pro=('a2', 'Была'), sta=('a2', 'стала'), nak=('p1', 'Они'), les=('p1', 'поэтому'), odn=('p2', 'одна'), pya=('p2', 'На'), pes=('p3', 'песком'), vyp=('p3', 'Выпустил'), opu=('p3', 'и'), sam=('e1', 'Теперь'), che=('z1', 'На'), t41=('z2', '41'), bol=('z2', 'Ставим'), pro_=('z2', 'Эйфель'), try_=('v1', 'начинает'), dom=('v2', 'Низкий'), bas=('v2', 'А'), sto=('o1', 'Башня'), m330=('i1', '330'), mes=('c1', 'И'), uzh=('c1', 'а'), m400=('c2', 'В'), m20=('c2', 'метров'), c365=('c3', '365'), spr=('c3', 'просто'), yurt=('c4', 'юрту'), chto=('e1x', 'Что'), ben=('e1x', 'Биг-Бен'), piz=('e1x', 'Пизу'), kol=('e1x', 'Колизей'), otp=('e1x', 'Пишите')).items()}
TL = dict(dur=a, vo=V, shot=S, w=WD, caps=caps); TL['dur'] = S['o_vecher'][1]
json.dump(TL, open(f'{H}/timeline.json', 'w'), ensure_ascii=False, indent=0); open(f'{P}/ui/timeline.js', 'w').write('const TL=' + json.dumps(TL, ensure_ascii=False))
if __name__ == '__main__': print('всего', round(TL['dur'], 1)); print(' '.join(f'{k}:{b - a:.1f}' for k, (a, b) in S.items()))
