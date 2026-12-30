"""v5: голос + 4 темы (Kevin MacLeod, CC BY 4.0) + редкие звуки к месту. python3 audio5.py → render/mix.wav"""
import os
H = os.path.dirname(os.path.abspath(__file__)); s_ = open(H + '/audio.py').read(); a_ = s_.index("for k, (a, b) in V.items() if False"); exec(s_[:a_].replace('timeline.json', 'timeline3.json'))
for k in V: x = load(f'{P}/assets/vo/v9/z_{k}.wav'); put(vo, x * (.17 / lufs(x)), V[k][0])
R = np.random.RandomState(4); K = T['cuts']; W_ = T['W']; b_ = s_.index('def steps('); exec(s_[b_:s_.index("bed('bsb-wind-strong-outside', 0,")])
def C(i, n): return [q for q in K if q['i'] == i][n]
def ww(i, k, n=0): return [t for s, t in W_[i] if s.startswith(k)][n]
# ---- места: ветер и птицы, совсем тихо
VETER, PTICY = 'bsb-wind-strong-outside', 'oc-WINDVege_LightWindTreesBirds_LOOP_01'
FON = {'3d:h1': (VETER, .012), '3d:d1': (VETER, .007), '3d:h2': (PTICY, .008), '3d:g0': (PTICY, .008), '3d:g1': (PTICY, .008), '3d:b0': (PTICY, .008), '3d:b1': (PTICY, .008), '3d:b2': (PTICY, .008), '3d:b3': (PTICY, .008), '3d:hm': (PTICY, .008), '3d:w1': (VETER, .010), '3d:w2': ('bsb-wind-whistle-chimney', .014)}
FON['3d:it'] = FON['3d:ch1'] = FON['3d:ch2'] = FON['3d:ch3'] = FON['3d:h2']; FON['3d:q7n'] = FON['3d:h2']; FON['3d:d1n'] = FON['3d:d1']
i = 0
while i < len(K):
    j = i
    while j + 1 < len(K) and K[j + 1]['src'] in FON and FON.get(K[j + 1]['src']) == FON.get(K[i]['src']): j += 1
    q = FON.get(K[i]['src'])
    if q: bed(q[0], K[i]['a'], K[j]['b'] + .15, q[1], .25, .3)
    i = j + 1
# ---- звуки (просьба автора после v4: мало, коротко, к месту; ничего не тянется дольше 1,2 с, окна и слова — молча)
ZV = []
import json as _j; TLJ = _j.load(open(H + '/timeline3.json'))
def z(id_, t, lev, d=.6, **k): assert d <= 1.6, id_; ZV.append((round(t, 2), id_)); sfx(id_, t, lev, d=d, **k)
def obval(t, g=1.): z('impact-heavy-firm', t, .12 * g, .9, sp=.65); z('cinematic-thunder-big', t, .07 * g, 1.5, b=.9)
q = C('h1', 0); z('bass-rumble-long', q['a'] + .15, .075, 1.5, b=.8); obval(C('h1', 2)['a'], .6)
for i, n in (('h2', 2), ('k2', 3), ('m1', 0), ('m2', 0), ('m4', 0), ('b3', 2)): z('props-page-turn', C(i, n)['a'], .030, .5)
[z('oc-METLImpt_HammerAnvil_OS_01', C('b1', 3)['a'] + .15 + .5 * u, .013, .22, sp=1.2) for u in range(3)]
z('impact-medium-firm', C('b2', 0)['a'] + .35, .045, .4); z('impact-medium-firm', C('b2', 2)['a'] + .5, .040, .4, sp=.9)
z('oc-WOODFric_CreaksCreepy_OS_01', C('b3', 3)['a'] + .05, .020, .9, b=.3)                                   # колесо скрипнуло один раз
obval(C('d1', 1)['a'], .34); hit = C('d2', 1)['a'] + .35 * (C('d2', 1)['b'] - C('d2', 1)['a']); z('impact-heavy-firm', hit, .07, .6)
q = C('i1', 0)['a']; k_ = 2.8 / 2.4; z('props-page-turn', q + .02, .030, .5, sp=.8); [z('impact-light-hard', q + (.22 + .085 * i) * k_, .014, .12, sp=.75 + .04 * (i % 3)) for i in range(6)]; [z('impact-light-hard', q + (.62 + .085 * i) * k_, .028, .14, sp=.95 + .06 * (i % 3)) for i in (0, 1, 2, 4, 5)]; z('impact-medium-firm', q + 1.10 * k_, .055, .4, sp=.9)       # интро: буквы растут из земли, падают сверху, кран ставит колесо
ts, tw, _ = map(float, open('vm.txt').read().split()); q = C('q5', 0)['a']; [z('impact-light-hard', q + ts + .05 * i, .018, .12, sp=.9 + .05 * (i % 4)) for i in range(6)]; [z('impact-medium-firm', q + tw + .05 * i, .040 if i < 5 else .075, .3, sp=1.15 - .05 * i) for i in range(6)]   # «Строим вместе!»: буквы встают на землю
z('impact-deep-firm', C('k2', 3)['a'] + .1, .050, .5)
z('oc-METLImpt_HammerAnvil_OS_01', C('w3', 3)['a'] + .3, .013, .25, sp=.8)
obval(C('w3', 5)['a'], .65); z('zip-out-hard', C('w4', 1)['a'] + .3, .035, .5); obval(C('w5', 1)['a'], .8)
z('impact-medium-firm', C('q2', 0)['a'] + .25, .045, .4); z('impact-deep-firm', ww('q2', 'один', 1), .055, .4)
[z('impact-light-hard', C('c1', 1)['a'] + .25 + .55 * u, .022, .15, sp=1.25) for u in range(3)]; [z('impact-light-hard', C('c2', 1)['a'] + .2 + .5 * u, .020, .15, sp=1.2) for u in range(2)]; [z('impact-light-hard', T['vo']['q7'][0] + .16 + .34 * n, .026, .2, sp=1.1) for n in range(3)]
TLJ_p = next(q[1] for q in TLJ['W']['q7'] if q[0].startswith('пишите')) + .24; [z(('keyboard-letter-soft', 'keyboard-letter-medium', 'keyboard-letter-firm')[n % 3], TLJ_p + n * .058, .020, .12) for n in range(16)]
print('звуков', len(ZV), 'в минуту', round(len(ZV) / D * 60, 1))
def mus(f, a, b, g, ss=0, fa=.4, fb=1.): x = load(f'{P}/assets/mus/{f}.mp3', ss, b - a); put(mu, fade(x, fa, fb) * (g / lufs(x)), a)
A = lambda i: V[i][0]
mus('Strength_of_the_Titans', 0, A('m1') + .3, .034, 0, .02, .9); mus('Long_Road_Ahead', A('m1') - .3, A('g1') + .2, .026, 0, .8, .9); mus('Village_Consort', A('g1') - .2, A('w1') + .1, .021, 2, .5, .9); mus('The_Pyre', A('w1') - .1, A('q1') + 1.5, .026, 0, .8, 2.6); mus('Long_Road_Ahead', A('q1') - .9, D, .030, 60, 2.4, 1.4)
exec(s_[s_.index('e = np.abs(vo).max(1)'):])
