"""v3: голос + 4 темы (Kevin MacLeod, CC BY 4.0) + звук каждого куска. python3 audio3.py → render/mix.wav"""
import os
H = os.path.dirname(os.path.abspath(__file__)); s_ = open(H + '/audio.py').read(); a_ = s_.index("for k, (a, b) in V.items() if False"); exec(s_[:a_].replace('timeline.json', 'timeline3.json'))
for k in V: f = f'{P}/assets/vo/v3/z_{k}.wav'; x = load(f if os.path.exists(f) else f'{P}/assets/vo/v3/{k}.wav'); put(vo, x * (.17 / lufs(x)), V[k][0])
R = np.random.RandomState(4); K = T['cuts']; W_ = T['W']; b_ = s_.index('def steps('); exec(s_[b_:s_.index("bed('bsb-wind-strong-outside', 0,")])
def C(i, n): return [q for q in K if q['i'] == i][n]
def ww(i, k, n=0): return [t for s, t in W_[i] if s.startswith(k)][n]
# ---- места: фон своего куска (коротко и тихо)
VETER, PTICY = 'bsb-wind-strong-outside', 'oc-WINDVege_LightWindTreesBirds_LOOP_01'
FON = {'3d:h1': (VETER, .014), '3d:m2': (VETER, .010), '3d:d1': (VETER, .010), '3d:h2': (PTICY, .012), '3d:b0': (PTICY, .010), '3d:g0': (PTICY, .012), '3d:b1': (PTICY, .010), '3d:b2': (PTICY, .010), '3d:b3': (PTICY, .010), '3d:b4v': (PTICY, .010), '3d:g1': (PTICY, .010), '3d:d2': (VETER, .010), '3d:w1': (VETER, .014), '3d:w2': ('bsb-wind-whistle-chimney', .022), '3d:w3': (VETER, .014), '3d:w4': ('bsb-wind-from-inside', .014), '3d:q1': (VETER, .010), '3d:b5': (VETER, .010), '3d:pv': ('oc-WATRFlow_River_LOOP_01', .008)}
i = 0
while i < len(K):
    j = i
    while j + 1 < len(K) and K[j + 1]['src'] == K[i]['src']: j += 1
    q = FON.get(K[i]['src'])
    if q: bed(q[0], K[i]['a'], K[j]['b'] + .15, q[1], .12, .2)
    i = j + 1
# ---- хук и удары титана
def pinok(t, g=1.): sfx('cinematic-thunder-massive', t, .11 * g, d=2.4, b=1.); sfx('impact-heavy-firm', t, .15 * g, sp=.6); sfx('impact-deep-firm', t + .04, .13 * g, sp=.6); [sfx('impact-heavy-firm', t + .14 + .11 * z, .05 * g, sp=R.uniform(.7, 1.)) for z in range(5)]
def obval(t): sfx('cinematic-thunder-big', t, .09, d=2.2, b=.8); sfx('impact-heavy-firm', t + .04, .12, sp=.7); [sfx('impact-heavy-firm', t + .15 + .13 * z, .045, sp=R.uniform(.7, 1.)) for z in range(6)]
q = C('h1', 0); sfx('bass-rumble-long', 0, .11, d=2.2, b=.7); [sfx('impact-heavy-firm', .10 + .12 * z, .12, sp=.55) for z in (0, 1)]; sfx('bsb-steam-hiss', .15, .035, d=1.8, b=.6); sfx('oc-CREAHmn_GiantEffort_OS_01', .45, .055, sp=.55); pinok(C('h1', 4)['a']); sfx('bsb-steam-hiss', C('h1', 5)['a'], .025, d=.8)
sfx('oc-CREAHmn_GiantHurt_OS_02', C('m1', 2)['a'], .05, d=1.1, sp=.55); pinok(C('d1', 1)['a'], .8); sfx('oc-CREAHmn_GiantEffort_OS_01', C('d1', 3)['a'], .06, d=1.2, sp=.6); sfx('impact-heavy-firm', C('d1', 3)['a'], .12, sp=.6); sfx('oc-CREAHmn_GiantDeath_OS_02', C('w1', 0)['a'] + .1, .05, d=1.6, sp=.5); sfx('bass-rumble-long', C('b2', 1)['a'], .07, d=1.8, b=.5); sfx('oc-CREAHmn_GiantHurt_OS_01', C('b2', 2)['a'], .040, d=1., sp=.5)
sfx('bsb-steam-hiss', C('w3', 1)['a'], .03, d=1.2); pinok(C('w3', 2)['a']); obval(C('w3', 5)['a']); obval(C('w5', 1)['a'])
# ---- бумага и архив
for n, q in enumerate(K):
    if 'arhiv' in q['src']: sfx('props-page-turn', q['a'] - .04, .055)
    elif q['src'] == 'karta': sfx('foley-paper-slide', q['a'], .05)
    elif 'anime' in q['src'] and q['i'] in ('h2', 'm2', 'w2', 'q1', 'b1'): sfx('impact-deep-firm', q['a'], .06, d=.6, sp=.8)
# ---- стройка
def metal(a, b, d, sp=1.25, g=1.):
    t = a + .15
    while t < b - .05: sfx('oc-METLImpt_HammerAnvil_OS_01', t, .022 * g, .25, sp=sp + R.uniform(-.05, .1)); sfx('impact-medium-firm', t, .050 * g, .3, sp=1.2); t += d
for i, n in (('g1', 2), ('g1', 4), ('b2', 0), ('b2', 5)): metal(C(i, n)['a'], C(i, n)['b'], .62)
for n in (2, 3, 4): metal(C('b1', n)['a'], C('b1', n)['b'], .48, 1.15, 1.1)
def zemlya(a, b, d=.62):                                         # лопата: вошла в землю — комья
    t = a + .08
    while t < b - .05: sfx('oc-WEAPSwrd_SwordScrape_OS_01', t, .030, .22, sp=.75); sfx('impact-medium-firm', t + .02, .075, .25, sp=.8); [sfx('impact-light-firm', t + .24 + .05 * z, .030, .15, sp=R.uniform(.6, .9)) for z in range(4)]; t += d
for i, n in (('w3', 3), ('w3', 4), ('w5', 0)): zemlya(C(i, n)['a'], C(i, n)['b'])
[sfx('impact-deep-firm', C('b1', 0)['a'] + .12 + .28 * z, .06, .5, sp=.8) for z in range(3)]; [sfx('impact-deep-firm', C('m2', 1)['a'] + .11 * z, .055, .4, sp=.8 + .06 * z) for z in range(8)]; [sfx('impact-medium-firm', C('b2', n)['a'] + .1 + .22 * z, .045, sp=R.uniform(.8, 1.05)) for n in (3, 5) for z in range(3)]
a, b = C('b3', 0)['a'], C('b3', 5)['b']; bed('bsb-heavy-chain', a, b, .012); [sfx('oc-WOODFric_CreaksCreepy_OS_01', C('b3', n)['a'] + .05, .034, 1.4) for n in (0, 1, 2, 4, 5)]
steps(C('g1', 3)['a'], C('g1', 3)['b'], .026, .36); steps(C('d1', 2)['a'], C('d1', 2)['b'], .040, .22)
hit = C('d2', 1)['a'] + .28; sfx('impact-heavy-firm', hit, .13); sfx('impact-deep-firm', hit, .10); [sfx('impact-medium-firm', hit + .15 + .12 * z, .05, sp=.9) for z in range(3)]
# ---- покои, король
sfx('bsb-door-creak-open', C('k1', 0)['a'] + .05, .05, 1.6); ogon(C('k1', 0)['a'] + .3, C('k1', 2)['b'], .020, 10); sfx('foley-paper-slide', C('k1', 2)['a'], .04, sp=.8); sfx('impact-deep-firm', C('k2', 3)['a'], .12, sp=.6); sfx('oc-WEAPSwrd_Sword_OS_01', C('k2', 3)['a'] + .05, .035)
# ---- осада
for i, n in (('m1', 1), ('m1', 5), ('w1', 1), ('w1', 2)): steps(C(i, n)['a'], C(i, n)['b'], .050, .40)
sfx('oc-MUSCStngr_MarchingSnare_OS_01', C('w1', 1)['a'], .034, 2.6, b=.5); sfx('oc-ANMLHors_HorseNeigh_OS_01', C('w1', 2)['a'], .030); bed('bsb-snow-footsteps-loop', C('w2', 3)['a'], C('w2', 3)['b'], .016, .1, .2); sfx('impact-deep-firm', C('w2', 5)['a'], .09, sp=.7)
q = C('w4', 1); sfx('zip-out-hard', q['a'], .07); sfx('oc-WEAPSwrd_SwordScrape_OS_02', q['a'] + .12, .035, .7); sfx('zip-in-hard', q['a'] + .55, .05); [sfx('oc-CLOTHMvmt_MovementWithGear_OS_0%d' % (1 + z % 4), C('w4', 2)['a'] + .1 + .55 * z, .036, .6) for z in range(5)]
ogon(C('w5', 1)['a'], C('w5', 1)['b'], .040, 26); sfx('impact-deep-firm', C('q1', 5)['a'], .11, sp=.7); sfx('pop-medium-in', C('q1', 5)['a'] + .12, .06)
# ---- окна и слова: тихо, только щелчок (без «вжух»)
for z, t in sorted(json.load(open(f'{H}/sobytia3.json')), key=lambda q: q[1]):
    if t > D - .3 or t < .1: continue
    if z == 'okno': sfx('pop-medium-in', t + .05, .040)
    elif z == 'slovo': sfx('impact-deep-firm', t + .06, .055, .5, sp=.95)
    elif z == 'slom': sfx('impact-heavy-firm', t, .10, sp=1.25); sfx('impact-medium-firm', t + .05, .05, sp=.7)
# ---- музыка: у каждой части своя
def mus(f, a, b, g, ss=0, fa=.4, fb=1.): x = load(f'{P}/assets/mus/{f}.mp3', ss, b - a); put(mu, fade(x, fa, fb) * (g / lufs(x)), a)
A = lambda i: V[i][0]
mus('Strength_of_the_Titans', 0, A('m1') + .3, .034, 0, .02, .9); mus('Long_Road_Ahead', A('m1') - .3, A('g1') + .2, .026, 0, .8, .9); mus('Village_Consort', A('g1') - .2, A('k2') + .1, .021, 2, .5, .9); mus('The_Pyre', A('k2') - .1, A('q1') + .2, .028, 0, .8, .9); mus('Long_Road_Ahead', A('q1') - .3, D, .032, 60, .7, 1.4)
exec(s_[s_.index('e = np.abs(vo).max(1)'):])
