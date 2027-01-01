"""Тайминг: голос → планы. python3 timeline.py → ui/timeline.js, src/timeline.json"""
import json, os, re, subprocess
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; VO = os.environ.get('VO', f'{P}/assets/vo/ru')
from lines import L as LR
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
RATE = 15.2                                                                      # символов в секунду: пока голос не дочитан, длина прикидывается
GAP = {k: .10 for k, *_ in LR}                                                 # v6 (30.12): лишних пауз нет, слышимая пауза между репликами ≈0,2 с (края реплик .04 + .10)
GAP.update(n1=.06, n3=.10, m2=.34, b1=.32, b4=.16, hl=.22, h2=.16, d1=.16, ef1=.42, k1=.18, s1=.14, a1=.40, p1=.14, z1=.12, v1=.24, i1=.14, c1=.24, c5=.22, c4=.20, e1x=.24)
t = 0; V = {}
for i, s, _ in LR: t += GAP[i]; d = dur(f'{VO}/{i}.wav') if os.path.exists(f'{VO}/{i}.wav') else len(s) / RATE; V[i] = [round(t, 3), round(t + d, 3)]; t += d
W = json.load(open(f'{VO}/words.json')) if os.path.exists(f'{VO}/words.json') else {}
def w(i, k):                                                                     # когда звучит слово (начало строки k в реплике i)
    ws = next(s for j, s, _ in LR if j == i).split(); st = W.get(i); a, b = V[i]; n = next((x for x, q in enumerate(ws) if q.startswith(k)), None); n = next(x for x, q in enumerate(ws) if q.lower().startswith(k.lower())) if n is None else n; q = [len(z) + 2 for z in ws]
    return a + (st[n] if st and len(st) == len(ws) else sum(q[:n]) / sum(q) * (b - a))
END = t + 1.3; v0 = lambda k, o=0: V[k][0] + o; v1 = lambda k, o=0: V[k][1] + o
# U* — целиком интерфейс, остальное — 3D (имена планов из plany.py)
CUT = [('h_tv1', w('n1', 'Израиль') - .08), ('h_tv2', w('n1', 'Россия') - .08), ('h_tv3', v0('n2', -.08)), ('h_pik', w('n2', 'Я') - .10), ('h_uhod', w('n3', 'Двери') - .30), ('h_dver', v0('m2', -.12)),
       ('m_vadi', w('m2', 'Бир') - .12), ('m_karta', v0('m3', -.12)), ('m_linii', v0('m4', -.10)), ('m_nemoe', v0('m5', -.10)), ('m_more', v0('m6', -.10)), ('m_flag', v0('b1', -.20)),
       ('g_kontur', w('b1', 'Подписался?') - .10), ('g_pasport', v0('b2', -.10)), ('g_bur', w('b2', 'глубокий') - .14), ('g_kolodec', v0('b3', -.10)), ('g_zhk', w('b3', 'домов') + .02), ('g_park', w('b4', 'достоприм') + .55), ('g_oblet', w('b4', 'Пишите') - .12), ('g_sverhu', v0('b5', -.10)), ('g_plosh', w('b5', 'если') - .05),
       ('n_kafe', v1('b5', .02)), ('n_vverh', w('hl', 'Аферист') - .10), ('f_lus', v0('h2', -.12)), ('a_dvor', v0('d1', -.10)), ('n_zhel', w('d1', 'Деталей') - .10), ('n_vzryv', w('d1', 'Фур') - .10), ('n_365', w('d1', 'Инструкция') - .18), ('n_instr', v0('ef1', -.16)),
       ('f_eif', v0('ef2', -.10)), ('f_lib', v0('k1', -.20)), ('k_nogi', v0('k2', -.12)), ('k_poyas', v0('k3', -.10)), ('k_arka', w('k3', 'нужна') - .05), ('f_arka', v0('k4', -.10)), ('k_resh', v0('k5', -.10)), ('k_veter', v0('s1', -.16)), ('s_nomer', w('s1', 'Лишних') - .10), ('s_kran', v0('s2', -.14)), ('n_tabun', w('s2', 'километров') - .05), ('d_pust', v0('a1', -.12)),
       ('a_mesto', w('a1', 'Двор') - .10), ('a_rasshir', v0('p1', -.14)), ('p_nogi', w('p1', 'поэтому') - .06), ('f_lesa', v0('p2', -.12)), ('p_perekos', v0('p3', -.12)), ('p_pesok', w('p3', 'Ну') - .12), ('p_dyuny', v0('e1', -.12)), ('e_poyas', v0('z1', -.14)),
       ('z_zak', w('z1', 'А') - .08), ('f_rab', v0('z2', -.12)), ('z_bolt', v0('g1', -.18)), ('g_yarus', v0('v1', -.20)), ('v_idet', v0('v2', -.14)), ('v_okna', w('v2', 'А') - .10), ('v_skvoz', v0('o1', -.20)), ('o_stoit', v0('i1', -.16)), ('o_verh', w('i1', 'На') - .10), ('i_lin', v0('c1', -.18)),
       ('c_zhitel', v0('c2', -.10)), ('c_vopros', v0('c3', -.12)), ('c_fury', w('c3', 'А') - .10), ('c_kacheli', v0('c4', -.16)), ('c_parizh', v0('e1x', -.20)), ('o_vecher', END)]
S = {}; a = 0
for k, b in CUT: b = round(b * 30) / 30; S[k] = [round(a, 4), round(b, 4)]; a = b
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
WD = {k: round(w(*q), 3) for k, q in dict(pik0=('n2', '***'), otk=('n3', 'Двери'), g99=('m3', '1899'), g02=('m3', '1902'), raz=('m3', 'По-разному'), nem=('m4', 'не'), voz=('m5', 'Возьмёшь'), pot=('m5', 'потеряешь'), der=('b1', 'Держи'), gor=('b5', 'Горка'), kac=('b5', 'качели'), sto=('b5', 'Хотя'), ukr=('b5', 'украсть'), ras=('a1', 'расширить')).items()}
WD['pik1'] = round(w('n2', 'что') - .04, 3)
TL = dict(dur=a, vo=V, shot=S, w=WD, caps=caps); TL['dur'] = S['o_vecher'][1]
json.dump(TL, open(f'{H}/timeline.json', 'w'), ensure_ascii=False, indent=0); open(f'{P}/ui/timeline.js', 'w').write('const TL=' + json.dumps(TL, ensure_ascii=False))
if __name__ == '__main__': print('всего', round(TL['dur'], 1)); print(' '.join(f'{k}:{b - a:.1f}' for k, (a, b) in S.items()))
