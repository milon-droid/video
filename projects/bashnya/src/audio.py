"""Звук: голос + музыка + эффекты. python3 audio.py → render/mix.wav"""
import json, os, subprocess, sys
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; RT = P + '/../..'; T = json.load(open(f'{H}/timeline.json')); S, V, D = T['shot'], T['vo'], T['dur']; SR = 48000; N = int((D + .1) * SR)
IDX = json.load(open(RT + '/assets/sfx-library/index.json')); IDX = IDX if isinstance(IDX, list) else IDX.get('sounds', list(IDX.values()))
PATH = {x['id']: x.get('path') or x.get('file') for x in IDX}
def load(f, ss=0, d=None, sp=1.):
    f = f if os.path.exists(f) else (RT + '/' + f if os.path.exists(RT + '/' + f) else RT + '/assets/sfx-library/' + f); a = ['ffmpeg', '-v', 'error', '-ss', str(ss)] + (['-t', str(d)] if d else []) + ['-i', f, '-af', f'asetrate=48000*{sp},aresample=48000' if sp != 1 else 'anull', '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-']
    if sp != 1: a[a.index('-af') + 1] = f'aresample=48000,asetrate={int(48000 * sp)},aresample=48000'
    return np.frombuffer(subprocess.run(a, capture_output=True, check=True).stdout, 'f4').reshape(-1, 2).copy()
def lufs(x):
    if len(x) < SR // 10: return max(float(np.abs(x).max()) * .7, 1e-5)
    e = np.sqrt((x ** 2).mean(1)); w = SR // 20; m = e[:len(e) // w * w].reshape(-1, w).max(1); return max(np.percentile(m, 90), 1e-5)
fx, mu, vo = [np.zeros((N, 2), 'f4') for _ in range(3)]
def put(bus, x, t, g=1.):
    i = int(t * SR); j = max(-i, 0); i = max(i, 0); n = min(len(x) - j, N - i)
    if n > 0: bus[i:i + n] += x[j:j + n] * g
def fade(x, a=.01, b=.08): n, m = int(a * SR), min(int(b * SR), len(x) // 2); x[:n] *= np.linspace(0, 1, n)[:, None]; x[-m:] *= np.linspace(1, 0, m)[:, None]; return x
def sfx(id_, t, lev=.10, d=None, ss=0, sp=1., b=.12, a=.004): x = load(PATH[id_], ss, d, sp); x = fade(x, a, b); put(fx, x * (lev / lufs(x)), t)
def bed(id_, a, b, lev, fa=.4, fb=.5, sp=1.):       # фон с повтором
    x = load(PATH[id_], 0, None, sp); L = int((b - a) * SR); y = x
    while len(y) < L: k = min(SR // 2, len(x) // 3); r = np.linspace(0, 1, k)[:, None]; y = np.concatenate([y[:-k], y[-k:] * (1 - r) + x[:k] * r, x[k:]])
    y = fade(y[:L].copy(), fa, fb); put(fx, y * (lev / lufs(x)), a)
for k, (a, b) in V.items() if False else [(k, v) for k, v in V.items() if isinstance(v, list)]: x = load(f'{P}/assets/vo/ru/{k}.wav'); put(vo, x * (.17 / lufs(x)), a)
s0, s1 = (lambda k: S[k][0]), (lambda k: S[k][1]); at = lambda k, q: s0(k) + (s1(k) - s0(k)) * q; w = T['w']; R = np.random.RandomState(4)
v0_ = V['v1'][0]
from scipy.signal import butter, sosfilt
def ham(t, g=.08, sp=1.): sfx('impact-medium-firm', t, g, sp=sp * (1.15 + .12 * R.rand())); sfx('impact-light-firm', t, g * .7, sp=1.3 * sp)
def stamp(t): sfx('impact-heavy-firm', t + .05, .10, sp=.9); sfx('mechanical-shutter-heavy', t + .05, .05)
P1 = lambda t, g=.05: sfx('pop-medium-in', t, g)
WH = lambda t, g=.05: sfx('whoosh-fast-soft', t, g)
def shum(a, b, f0, f1, g, fa=.1, fb=.2):                              # свой шум: песок, ветер, гул
    n = int((b - a) * SR); x = sosfilt(butter(2, (f0, f1), 'band', fs=SR, output='sos'), R.randn(n)); x = x / max(np.percentile(np.abs(x), 90), 1e-6); put(fx, fade((x * g)[:, None].repeat(2, 1).astype('f4'), fa, fb), a)
# места: Париж — птицы и город, Алматы — улица, верх — ветер
PAR, ALM = 'oc-AMBUrbn_CityEuroDaytime_LOOP_01', 'bsb-city-center'
bed(PAR, 0, s1('h_net'), .016, .02, .1); bed('oc-VEHCar_CarEngineSlow_LOOP_01', s0('h_fury'), s1('h_fury'), .030, .05, .1); bed(ALM, s0('h_rost'), s1('h_rost'), .014, .1, .1); bed(PAR, s0('d_sklad'), s1('d_sklad'), .010); bed(PAR, s0('s_kran'), s1('s_nomer'), .012); bed('oc-VEHCar_CarEngineSlow_LOOP_01', s0('s_fury'), s1('s_fury'), .030, .2, .3)
bed(ALM, s0('a_mesto'), s1('p_perekos'), .013, .2, .2); bed(ALM, s0('p_pesok'), s1('g_yarus'), .010); bed(ALM, s0('v_kach'), s1('o_stoit'), .012); bed('bsb-wind-strong-outside', s0('i_verh'), s1('i_verh'), .030, .2, .3); bed(ALM, s0('i_kassa'), s1('c_kopia'), .013); bed(PAR, s0('c_paris'), s1('c_paris'), .014); bed(ALM, s0('o_vecher'), D, .012, .2, 1.)
# хук
for i in range(11): sfx('impact-light-firm', at('h_net', .12 + .075 * i), .055, sp=1.7 - .07 * i)
sfx('whoosh-slow-hard', .10, .06); sfx('impact-deep-firm', at('h_net', .92), .10); stamp(w['net']); WH(s0('h_fury'), .06); sfx('whoosh-slow-hard', s0('h_rost'), .07)
for i in range(12): ham(at('h_rost', .05 + .07 * i), .045, .9 + .05 * i)
P1(w['shd'] - .1); P1(w['eif'], .06); sfx('mechanical-shutter-heavy', s0('U1') + .02, .10); P1(s0('U1') + .25); sfx('writing-pencil-write', w['bez'], .045, .5)
# дано
[(sfx('impact-heavy-firm', w[k], .08), P1(w[k])) for k in ('zhe', 'det', 'fur', 'ins')]; stamp(w['fra'] + .15)
# устройство
WH(s0('k_nogi'), .06); P1(w['nog'], .06); P1(w['shi']); sfx('oc-TOONBoing_BounceCartoony_OS_01', w['opr'], .05); sfx('whoosh-slow-soft', s0('k_poyas'), .05); sfx('cinematic-metal-big', at('k_poyas', .32), .10, 1.2); sfx('mechanical-ratchet-heavy', w['sty'], .06, .8); sfx('whoosh-slow-soft', s0('k_arka'), .05); sfx('impact-medium-firm', at('k_arka', .4), .07); P1(w['kra']); P1(w['kva']); sfx('oc-TOONBoing_BounceCartoony_OS_02', w['slo'], .055); P1(w['tre'], .06); sfx('impact-medium-firm', w['tre'] + .35, .07); shum(s0('k_veter'), s1('k_veter'), 300, 1400, .022, .3, .4)
# разборка и дорога
sfx('oc-CHAINMvmt_ChainsCreepy_OS_01', s0('s_kran') + .1, .05, 2.2); sfx('cinematic-metal-big', s0('s_kran') + .05, .07, 1.5); [ham(at('s_nomer', .06 + .13 * i), .05) for i in range(6)]; P1(w['per']); sfx('time-clock-fast', w['per'] + .1, .05, 1.4); sfx('oc-VEHCar_CarEngineHigh_LOOP_01', s0('s_fury'), .035, 1.5, b=.6); P1(s0('s_fury') + .1); P1(w['kol'])
# место
WH(s0('a_mesto'), .06); P1(w['pl'], .06); sfx('data-tick', at('a_mesto', .3), .04); P1(s0('a_mon') + .15); P1(w['pod'] - .1); P1(w['pro']); P1(w['sta'], .06)
# сборка
for i in range(8): sfx('impact-heavy-firm', at('p_nogi', .06 + .115 * i), .06, sp=1. + .04 * i)
sfx('oc-CHAINMvmt_ChainsCreepy_OS_02', s0('p_perekos'), .045, 1.8); sfx('cinematic-metal-big', at('p_perekos', .37), .11, 1.4); sfx('notification-error-clear', w['odn'] + .1, .05); stamp(w['nel']); shum(at('p_pesok', .06), at('p_pesok', .84), 2200, 9000, .030, .15, .3); P1(w['pes'] - .1); sfx('oc-DOORMetl_HatchOpen_OS_01', at('p_pesok', .03), .06, 1.)
L = at('e_poyas', .26); sfx('cinematic-slam-big', L, .14, 1.6); sfx('cinematic-metal-massive', L, .08, 1.8); sfx('mechanical-latch-heavy', L + .10, .10); stamp(L + .02); P1(w['sam'])
for i in range(3): q = at('z_zak', (i + .30) / 3); sfx('impact-heavy-firm', q, .10, sp=1.25); sfx('oc-BLLTShel_ShellCasingMetal_OS_01', q + .04, .035)
[P1(w[k]) for k in ('g1_', 'g2_', 'g3_')]; [sfx('mechanical-ratchet-light', at('z_bolt', .04 + .13 * i), .05, .35) for i in range(7)]; P1(w['t41']); P1(w['bol']); stamp(w['pro_'] + .1)
for i in range(13): ham(at('g_yarus', .04 + .072 * i), .055, .85 + .04 * i)
# толчок
sfx('bass-rumble-long', s0('v_tryas') - .05, .13); sfx('cinematic-metal-massive', s0('v_tryas') + .3, .07, 2.4); shum(s0('v_tryas'), s1('v_tryas'), 30, 120, .07, .15, .4); sfx('notification-error-clear', v0_ + .55, .05); sfx('oc-METLFric_ScratchCreepy_OS_01', s0('v_kach') + .2, .030, 2.5); P1(w['dom']); P1(w['bas']); [sfx('data-tick', w['pbo'] + i * .15, .04) for i in range(6)]; sfx('notification-success-clear', w['pbo'] + .9, .06)
stamp(V['o1'][0] + .35); sfx('notification-success-clear', V['o1'][0] + .5, .06); WH(s0('i_verh')); P1(w['m276']); P1(w['gor']); sfx('props-shop-bell', s0('i_kassa') + .02, .022, .9); sfx('impact-light-firm', s0('i_baur') + .05, .06); P1(w['kru']); P1(w['bau'], .06)
# копия: музыка обрывается, потом далёкая гармонь
sfx('music-vinyl-stop' if 'music-vinyl-stop' in PATH else 'whoosh-slow-hard', w['uzh'] - .55, .05); P1(w['uzh'], .07); sfx('whoosh-slow-soft', s0('c_kopia') + .2, .05); [P1(w[k], .06) for k in ('m400', 'g09', 'm20')]; stamp(w['c365'] + .1); sfx('oc-VEHCar_CarEngineSlow_LOOP_01', s0('c_fury'), .03, 1.2); sfx('bsb-bird-wings-flight', s0('c_paris') + .1, .05, 1.2)
P1(w['otp']); P1(w['kak']); P1(w['kak'] + .25); [P1(w['sled'] + .15 + i * .14) for i in range(3)]; [WH(s0(k), .035) for k in ('d_sklad', 's_nomer', 'p_pesok', 'z_zak', 'z_bolt', 'v_kach', 'c_mest', 'o_vecher')]
def mus(f, a, b, lev, ss=0, fa=.3, fb=.6): x = load(f'{P}/assets/mus/{f}.mp3', ss, b - a); x = fade(x, fa, fb); put(mu, x * (lev / lufs(x)), a)
PA, WO, DD, LI = 'Parisian', 'Wholesome', 'Drums_of_the_Deep', 'Suonatore_di_Liuto'
mus(PA, 0, s0('h_fury') + .1, .046, 1, .02, .05); mus(WO, s0('h_fury'), s0('U1') + .05, .044, 8, .05, .05); mus(PA, s0('U1'), s0('k_nogi') + .1, .042, 14, .05, .3); mus(WO, s0('k_nogi'), s0('s_kran') + .1, .036, 30, .2, .3); mus(PA, s0('s_kran'), s0('s_fury') + .1, .042, 34, .1, .2); mus(LI, s0('s_fury'), s0('p_nogi') + .1, .046, 6, .2, .2); mus(WO, s0('p_nogi'), at('p_perekos', .36), .044, 60, .1, .04); mus(WO, s0('p_pesok'), s0('v_tryas') + .05, .044, 74, .4, .05); mus(DD, s0('v_tryas'), s1('v_kach'), .055, 88, .05, .3); mus(LI, s0('o_stoit'), w['uzh'] - .5, .050, 40, .1, .04); mus(PA, w['g09'], s0('c_fury') + .05, .036, 52, .5, .04); mus(PA, s0('c_paris'), s0('o_vecher') + .2, .046, 70, .1, .3); mus(LI, s0('o_vecher'), D, .050, 64, .2, 1.4)
# голос впереди: приглушаем музыку и эффекты под речью
e = np.abs(vo).max(1); w = SR // 50; m = e[:N // w * w].reshape(-1, w).max(1) > .012; g = np.zeros(len(m)); k = 0.
for i, on in enumerate(m): k += ((1. if on else 0.) - k) * (.35 if on else .055); g[i] = k
G = np.interp(np.arange(N), np.arange(len(m)) * w + w / 2, g)[:, None].astype('f4'); bg = mu * (1 - .45 * G) + fx * (1 - .50 * G)
# громкие места (буря, удары): фон не ближе 9 дБ к голосу
from scipy.ndimage import uniform_filter1d as uf
q = 100; ln = N // q; en = lambda x, s_: np.sqrt(uf((x[:ln * q] ** 2).mean(1).reshape(-1, q).mean(1), int(s_ * SR / q)) + 1e-12); act = np.interp(np.arange(ln), np.arange(len(m)) * w / q, g) > .25
nd = np.where(act, np.clip(en(vo, .5) * 10 ** (-9 / 20) / en(bg, .25), .18, 1), 1); nd = uf(nd, int(.12 * SR / q)); bg = bg * np.interp(np.arange(N), np.arange(ln) * q, nd)[:, None].astype('f4'); mix = vo + bg; os.makedirs(P + '/render', exist_ok=True)
for n, x in (('mix', mix), ('vo', vo), ('bg', bg)): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', f'{P}/render/{n}.wav'], input=np.clip(x, -1, 1).astype('f4').tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x[G[:, 0] > .9] ** 2).mean()) + 1e-9); print('голос − фон под речью, дБ:', round(db(vo) - db(bg), 1))
