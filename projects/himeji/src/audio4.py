"""Химэдзи: голос + 6 восточных тем (Kevin MacLeod, CC BY 4.0) + редкие звуки к месту. python3 audio4.py → render/mix.wav"""
import os
H = os.path.dirname(os.path.abspath(__file__)); s_ = open(H + '/audio.py').read(); a_ = s_.index("for k, (a, b) in V.items() if False"); exec(s_[:a_].replace("T['shot'], ", "T['shot'], ").replace('timeline.json', 'timeline4.json'))
for k in V: x = load(f'{P}/assets/vo/v2/z_{k}.wav'); put(vo, x * (.17 / lufs(x)), V[k][0])
R = np.random.RandomState(4); K = T['cuts']; W_ = T['W']; b_ = s_.index('def steps('); exec(s_[b_:s_.index("bed('bsb-wind-strong-outside', 0,")])
def C(i, n): return [q for q in K if q['i'] == i][n]
def ww(i, k, n=0): return [t for s, t in W_[i] if s.startswith(k)][n]
VETER, PTICY = 'bsb-wind-strong-outside', 'oc-WINDVege_LightWindTreesBirds_LOOP_01'                 # места: еле слышно
FON = {'3d:' + k: (PTICY, .008) for k in 'e1 g1 b1 b2 b3 b4 c1 f1 f2 k1 k2 l1 q3 w4 it'.split()}; FON.update({'3d:' + k: (VETER, .009) for k in 'r1 q1 w1 w2 w5 w6 k3'.split()})
i = 0
while i < len(K):
    j = i
    while j + 1 < len(K) and FON.get(K[i]['src']) and FON.get(K[j + 1]['src']) == FON.get(K[i]['src']): j += 1
    q = FON.get(K[i]['src'])
    if q: bed(q[0], K[i]['a'], K[j]['b'] + .15, q[1], .25, .3)
    i = j + 1
ZV = []
def z(id_, t, lev, d=.6, **k): assert d <= 1.6, id_; ZV.append((round(t, 2), id_)); sfx(id_, t, lev, d=d, **k)
def obval(t, g=1.): z('impact-heavy-firm', t, .12 * g, .9, sp=.65); z('cinematic-thunder-big', t, .07 * g, 1.5, b=.9)
z('bass-rumble-long', .1, .070, 1.5, b=.8); z('oc-WOODFric_CreaksCreepy_OS_01', C('h1', 2)['a'] + .1, .020, .9, b=.3)
q = C('i1', 0)['a']; k_ = 2.8 / 2.4; [z('impact-light-hard', q + (.22 + .085 * i) * k_, .014, .12, sp=.75 + .04 * (i % 3)) for i in range(6)]; [z('impact-light-hard', q + (.62 + .085 * i) * k_, .014, .12, sp=.75 + .04 * (i % 3)) for i in range(6)]
ts, tw, _ = map(float, open(H + '/vm.txt').read().split()); q = C('q5', 0)['a']; [z('impact-light-hard', q + ts + .05 * i, .018, .12, sp=.9 + .05 * (i % 4)) for i in range(6)]; [z('impact-medium-firm', q + tw + .05 * i, .040 if i < 5 else .075, .3, sp=.9) for i in range(6)]
z('oc-WEAPSwrd_SwordClash_OS_01', C('m1', 2)['a'] + .1, .018, .6)                                          # битва: один звон
obval(ww('g1', 'сносим') + .08, .8)                                                                          # старую башню снесли
[z('oc-METLImpt_HammerAnvil_OS_01', C('b1', 3)['a'] + .12 + .5 * u, .013, .22, sp=1.2) for u in range(2)]
z('impact-medium-firm', C('b2', 0)['a'] + .5, .045, .4); z('impact-medium-firm', C('b2', 1)['a'] + .4, .040, .4, sp=.9)
z('impact-deep-firm', C('e1', 0)['a'] + .05, .050, .5)
z('oc-WOODFric_CreaksCreepy_OS_01', C('w1', 0)['a'] + .15, .018, .9, b=.3)
[z('impact-heavy-firm', C('w5', 0)['a'] + .5 + .28 * u, .050, .5, sp=.8 + .1 * u) for u in range(3)]
obval(C('o3', 0)['a'], .75); q = C('o3', 0); ogon(q['a'], q['b'], .010, 12)
obval(C('q2', 0)['a'], .8); q = C('q2', 0); ogon(q['a'], q['b'], .008, 8)
[z('impact-light-hard', C('q3', 0)['a'] + .9 + .35 * u, .020, .15, sp=.9 + .06 * u) for u in range(5)]
[z('impact-light-hard', T['vo']['q7'][0] + .16 + .34 * u, .020, .15, sp=1.2) for u in range(3)]
p_ = ww('q7', 'пишите') + .24; [z(('keyboard-letter-soft', 'keyboard-letter-medium', 'keyboard-letter-firm')[n % 3], p_ + n * .058, .020, .12) for n in range(16)]
print('звуков', len(ZV), 'в минуту', round(len(ZV) / D * 60, 1))
def mus(f, a, b, g, ss=0, fa=.4, fb=1.): x = load(f'{P}/assets/mus/{f}.mp3', ss, b - a); put(mu, fade(x, fa, fb) * (g * 1.5 / lufs(x)), a)
A = lambda i: V[i][0]
mus('Big_Mojo', 0, A('m1') + .2, .032, 30, .02, .9)                      # хук: барабаны
mus('Mountain_Emperor', A('m1') - .2, A('g1') + .3, .025, 0, .6, 1.)     # битва и политика
mus('Ishikari_Lore', A('g1') - .3, A('w1') + .2, .024, 45, .6, 1.)       # стройка
mus('Asian_Drums', A('w1') - .2, A('o1') + .2, .030, 28, .3, .9)         # ловушка
mus('Mountain_Emperor', A('o1') - .2, A('k1') + .3, .026, 62, .3, 1.2)   # Осака
mus('Senbazuru', A('k1') - .3, A('q1') + .6, .022, 0, .8, 1.6)           # Сэн
mus('Finding_Movement', A('q1') - .2, A('q4') + .2, .023, 0, .8, 1.)     # не пришёл, 1945, ремонт
mus('Big_Mojo', A('q4') - .2, D, .028, 62, .4, 1.2)                      # финал и призыв
exec(s_[s_.index('e = np.abs(vo).max(1)'):])
