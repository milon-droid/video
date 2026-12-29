"""Тайминг: голос → планы. python3 timeline.py → ui/timeline.js, src/timeline.json"""
import json, os, re, subprocess
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; VO = os.environ.get('VO', f'{P}/assets/vo/ru')
from lines import L as LR
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
RATE = 15.2                                                                      # символов в секунду: пока голос не дочитан, длина прикидывается
GAP = dict(h1=.12, h2=.22, f1=.35, d1=.35, k1=.45, k1b=.15, k2=.35, k3=.35, k4=.35, k5=.30, s1=.45, s2=.40, a1=.45, a2=.35, p1=.45, p2=.40, p3=.40, e1=.75, z1=.45, z2=.40, g1=.45, v1=.75, v2=.55, o1=.70, i1=.90, i2=.50, c1=.75, c2=.35, c3=.55, c4=.60, e1x=.70)
t = 0; V = {}
for i, s, _ in LR: t += GAP[i]; d = dur(f'{VO}/{i}.wav') if os.path.exists(f'{VO}/{i}.wav') else len(s) / RATE; V[i] = [round(t, 3), round(t + d, 3)]; t += d
W = json.load(open(f'{VO}/words.json')) if os.path.exists(f'{VO}/words.json') else {}
def w(i, k):                                                                     # когда звучит слово (начало строки k в реплике i)
    ws = next(s for j, s, _ in LR if j == i).split(); st = W.get(i); a, b = V[i]; n = next((x for x, q in enumerate(ws) if q.startswith(k)), None); n = next(x for x, q in enumerate(ws) if q.lower().startswith(k.lower())) if n is None else n; q = [len(z) + 2 for z in ws]
    return a + (st[n] if st and len(st) == len(ws) else sum(q[:n]) / sum(q) * (b - a))
END = t + .9; v0 = lambda k, o=0: V[k][0] + o; v1 = lambda k, o=0: V[k][1] + o
# U* — целиком интерфейс, остальное — 3D (имена планов из plany.py)
CUT = [('h_net', w('h1', 'Она') - .08), ('h_fury', v0('h2', -.10)), ('h_rost', v0('f1', -.15)), ('U1', v0('d1', -.12)), ('d_sklad', v0('k1', -.20)), ('k_nogi', v0('k2', -.15)), ('k_poyas', v0('k3', -.15)), ('k_arka', v0('k4', -.12)), ('k_resh', v0('k5', -.12)), ('k_veter', v0('s1', -.20)),
       ('s_kran', w('s1', 'На') - .08), ('s_nomer', v0('s2', -.18)), ('s_fury', v0('a1', -.20)), ('a_mesto', w('a1', 'Монумент') - .08), ('a_mon', v0('a2', -.15)), ('a_prosp', v0('p1', -.20)), ('p_nogi', v0('p2', -.15)), ('p_perekos', v0('p3', -.15)), ('p_pesok', v0('e1', -.55)), ('e_poyas', v0('z1', -.20)),
       ('z_zak', v0('z2', -.15)), ('z_bolt', v0('g1', -.20)), ('g_yarus', v0('v1', -.45)), ('v_tryas', v0('v2', -.25)), ('v_kach', v0('o1', -.40)), ('o_stoit', v0('i1', -.35)), ('i_verh', v0('i2', -.20)), ('i_kassa', w('i2', 'Вместо') - .08), ('i_baur', v0('c1', -.40)),
       ('c_mest', v0('c2', -.12)), ('c_kopia', v0('c3', -.20)), ('c_fury', v0('c4', -.25)), ('c_paris', v0('e1x', -.30)), ('o_vecher', END)]
S = {}; a = 0
for k, b in CUT: b = round(b * 30) / 30; S[k] = [round(a, 4), round(b, 4)]; a = b
KEY = re.compile(r'(?i)башни нет|алматы|60 дней|1888|7300|18 тысяч|365|четыре ноги|ремень|красоты|треугольник|ветер|номер|внуки|километров|республики|под башней|с видом|леса|5 сантим|песком|сама|четверо|41 тысячу|болты|трясти|медленно|стоит!|276|баурсак|уже есть|400 метрах|20 метров|честно|у какой|следующим|французском|автобусе')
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
WD = {k: round(w(*q), 3) for k, q in dict(ona=('h1', 'Она'), net=('h1', 'башни'), shd=('h2', 'за'), eif=('h2', 'Эйфель'), bez=('f1', 'Без'), zhe=('d1', 'Железа'), det=('d1', 'Деталей'), fur=('d1', 'Фур'), ins=('d1', 'Инструкция'), fra=('d1', 'и'), nog=('k1', 'Снизу'), shi=('k1b', 'Расставлены'), avt=('k1b', 'как'), opr=('k1b', 'Так'), rem=('k2', 'как'), sty=('k2', 'Он'), kra=('k3', 'нужна'), kva=('k4', 'Квадрат'), slo=('k4', 'он'), tre=('k4', 'Треугольник'), vet=('k5', 'Сквозь'), nom=('s1', 'На'), per=('s1', 'Перепутаешь'), vnu=('s1', 'внуки'), sem=('s2', '7'), kol=('s2', 'Колонна'), pl=('a1', 'На'), mon=('a1', 'Монумент'), pod=('a1', 'он'), pro=('a2', 'Была'), sta=('a2', 'стала'), nak=('p1', 'Они'), les=('p1', 'поэтому'), odn=('p2', 'одна'), pya=('p2', 'На'), nel=('p2', 'Этаж'), pes=('p3', 'песком'), vyp=('p3', 'Выпустил'), opu=('p3', 'и'), sam=('e1', 'Теперь'), che=('z1', 'На'), g1_=('z1', 'один'), g2_=('z1', 'другой'), g3_=('z1', 'двое'), t41=('z2', '41'), bol=('z2', 'Ставим'), pro_=('z2', 'Эйфель'), vys=('g1', 'Чем'), dom=('v2', 'Низкий'), bas=('v2', 'А'), pbo=('v2', 'Главное'), m276=('i1', '276'), gor=('i1', 'Горы'), kas=('i2', 'касса'), kru=('i2', 'круассана'), bau=('i2', 'баурсак'), mes=('c1', 'Говорит:'), uzh=('c1', 'а'), m400=('c2', 'В'), g09=('c2', 'С'), m20=('c2', '20'), c365=('c3', '365'), vern=('c4', 'вернём'), otp=('e1x', 'Отправь'), kak=('e1x', 'Пусть'), sled=('e1x', 'А')).items()}
TL = dict(dur=a, vo=V, shot=S, w=WD, caps=caps); TL['dur'] = S['o_vecher'][1]
json.dump(TL, open(f'{H}/timeline.json', 'w'), ensure_ascii=False, indent=0); open(f'{P}/ui/timeline.js', 'w').write('const TL=' + json.dumps(TL, ensure_ascii=False))
if __name__ == '__main__': print('всего', round(TL['dur'], 1)); print(' '.join(f'{k}:{b - a:.1f}' for k, (a, b) in S.items()))
