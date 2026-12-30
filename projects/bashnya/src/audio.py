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
def fade(x, a=.01, b=.08): n, m = min(int(a * SR), len(x) // 2), min(int(b * SR), len(x) // 2); x[:n] *= np.sin(np.linspace(0, np.pi / 2, n))[:, None]; x[len(x) - m:] *= np.cos(np.linspace(0, np.pi / 2, m))[:, None]; return x
def sfx(id_, t, lev=.10, d=None, ss=0, sp=1., b=.12, a=.004): x = load(PATH[id_], ss, d, sp); x = fade(x, a, max(b, min(.45, d * .4)) if d else b); put(fx, x * (lev / lufs(x)), t)
def bed(id_, a, b, lev, fa=.4, fb=.5, sp=1.):       # фон с повтором
    a, b = (a - .3 if a > .3 else a), b + .3; fa, fb = max(fa, .6) if a > 0 else fa, max(fb, .6)   # соседние места перетекают, а не обрываются на склейке
    x = load(PATH[id_], 0, None, sp); L = int((b - a) * SR); y = x
    while len(y) < L: k = min(SR // 2, len(x) // 3); r = np.linspace(0, 1, k)[:, None]; y = np.concatenate([y[:-k], y[-k:] * (1 - r) + x[:k] * r, x[k:]])
    y = fade(y[:L].copy(), fa, fb); put(fx, y * (lev / lufs(x)), a)
for k, (a, b) in V.items() if False else [(k, v) for k, v in V.items() if isinstance(v, list)]: x = load(f'{P}/assets/vo/ru/{k}.wav'); put(vo, fade(x, .012, .03) * (.17 / lufs(x)), a)
s0, s1 = (lambda k: S[k][0]), (lambda k: S[k][1]); at = lambda k, q: s0(k) + (s1(k) - s0(k)) * q; w = T['w']; R = np.random.RandomState(4)
v0_ = V['v1'][0]
from scipy.signal import butter, sosfilt
def ham(t, g=.08, sp=1.): sfx('impact-medium-firm', t, g, sp=sp * (1.15 + .12 * R.rand())); sfx('impact-light-firm', t, g * .7, sp=1.3 * sp)
def stamp(t): sfx('impact-heavy-firm', t + .05, .10, sp=.9); sfx('mechanical-shutter-heavy', t + .05, .05)
P1 = lambda t, g=.05: sfx('pop-medium-in', t, g)
WH = lambda t, g=.05: sfx('whoosh-fast-soft', t, g)
def shum(a, b, f0, f1, g, fa=.1, fb=.2):                              # свой шум: песок, ветер, гул
    n = int((b - a) * SR); x = sosfilt(butter(2, (f0, f1), 'band', fs=SR, output='sos'), R.randn(n)); x = x / max(np.percentile(np.abs(x), 90), 1e-6); put(fx, fade((x * g)[:, None].repeat(2, 1).astype('f4'), fa, fb), a)
# места: Париж — птицы и город, степь — ветер и моторы, Алматы — улица, верх — ветер
PAR, ALM, TRK, WND = 'oc-AMBUrbn_CityEuroDaytime_LOOP_01', 'bsb-city-center', 'oc-VEHCar_CarEngineSlow_LOOP_01', 'bsb-wind-strong-outside'
bed(ALM, 0, D, .020, .05, 1.2); shum(0, D, 160, 1100, .0085, .05, 1.2)                      # непрерывный воздух под всем роликом: в паузах нет дыр
bed(PAR, 0, s1('n_vverh'), .016, .02, .1); bed(TRK, s0('n_kol') - .05, s1('n_kol') + .05, .045, .05, .1); bed(ALM, s0('n_almat'), s1('n_almat'), .014, .1, .1); bed(PAR, s0('n_zhel'), s1('n_vzryv'), .012, .1, .1); bed(TRK, s0('n_365'), s1('n_365'), .035, .05, .15); bed(PAR, s0('n_instr'), s1('n_instr'), .014, .1, .3); bed(PAR, s0('s_nomer'), s1('s_kran'), .011); bed(TRK, s0('n_tabun'), s1('n_vozd'), .035, .05, .2); bed(WND, s0('n_tabun'), s1('n_vozd'), .016, .05, .2)
bed(ALM, s0('a_mesto'), s1('p_perekos'), .013, .2, .2); bed(TRK, s0('n_prosp'), s1('n_prosp'), .022, .1, .2); bed(ALM, s0('p_pesok'), s1('g_yarus'), .010); bed(ALM, s0('v_kach'), s1('o_stoit'), .012); bed(WND, s0('i_verh'), s1('n_dve'), .030, .2, .3); bed(ALM, s0('i_plosh'), s1('c_kopia'), .013); bed(TRK, s0('n_stoyat'), s1('n_stoyat'), .018, .1, .2); bed(PAR, s0('n_yurta'), s1('n_yurta'), .016); bed(ALM, s0('o_vecher'), s1('o_vecher'), .012, .2, .8)
# окна и слова: журнал интерфейса. Окно — мягкий щелчок с воздухом, слово — низкий тёплый удар, метка — тик, сообщение — телефон
J = json.load(open(H + '/sobytia.json')); last = -9
for k, t in J:
    if k == 'slovo': sfx('boom-hit-soft', t + .02, .075, .8); WH(t - .06, .035)
    elif k == 'okno': (P1(t + .05, .055), t - last > .35 and WH(t - .03, .03))
    elif k == 'metka': sfx('data-tick', t + .03, .045); P1(t + .06, .028)
    elif k == 'uved': sfx('notification-message-in-clear', t + .04, .055)
    last = t
# хук: заклёпки щёлкают, башня уходит в воздух, фуры мимо, части падают с неба
sfx('mechanical-ratchet-heavy', .28, .06, .8); [sfx('impact-light-firm', at('n_kafe', .30 + .075 * i), .055, sp=1.8 - .08 * i) for i in range(9)]; sfx('cinematic-metal-big', at('n_kafe', .34), .10, 1.4); sfx('whoosh-slow-hard', at('n_kafe', .5), .08); sfx('whoosh-slow-hard', s0('n_vverh'), .07)
sfx('oc-SWSH_Swoosh_OS_02', s0('n_kol') + .12, .08); sfx('oc-SWSH_Swoosh_OS_03', s0('n_kol') + .58, .07); [ham(at('n_almat', .05 + .065 * i), .045, .85 + .05 * i) for i in range(13)]; sfx('cinematic-metal-big', at('n_almat', .92), .08, 1.2)
# архив: затвор старой камеры, лист бумаги, тихий треск плёнки
for k in S:
    if k[:2] == 'f_': sfx('mechanical-shutter-heavy', s0(k) + .02, .085); sfx('props-page-turn', s0(k) + .14, .04); shum(s0(k), s1(k), 900, 5200, .0045, .05, .1)
sfx('mechanical-ratchet-heavy', at('f_rab', .3), .05, .5); [ham(at('f_rab', .25 + .22 * i), .06) for i in range(3)]
# дано
sfx('cinematic-metal-big', w['zhe'], .08, 1.3); sfx('oc-CHAINMvmt_ChainsCreepy_OS_01', s0('n_zhel') + .2, .035, 1.8); [sfx('data-tick', w['zhe'] + .05 * i, .030) for i in range(13)]; [sfx('impact-light-firm', w['det'] + .09 * i, .040, sp=1.5 + .05 * i) for i in range(9)]; sfx('whoosh-slow-soft', s0('n_vzryv'), .06); sfx('oc-SWSH_Swoosh_OS_04', s0('n_365') + .05, .06); sfx('props-page-turn', w['ins'], .07); sfx('bsb-bird-wings-flight' if 'bsb-bird-wings-flight' in PATH else 'swipe-fast-soft', w['fra'] + .5, .03, .8)
# устройство
WH(s0('k_nogi'), .06); [sfx('impact-heavy-firm', w['nog'] + .16 * i, .07) for i in range(4)]; sfx('whoosh-slow-soft', s0('k_poyas'), .05); sfx('cinematic-metal-big', at('k_poyas', .32), .10, 1.2); sfx('mechanical-ratchet-heavy', w['sty'], .06, .8); sfx('whoosh-slow-soft', s0('k_arka'), .05); sfx('oc-TOONBoing_BounceCartoony_OS_01', w['slo'], .05); sfx('notification-error-clear', w['slo'] + .3, .035); sfx('impact-heavy-hard', w['tre'] + .5, .08); sfx('notification-success-clear', w['tre'] + .85, .035)
# разборка и дорога
sfx('oc-CHAINMvmt_ChainsCreepy_OS_01', s0('s_kran') + .1, .05, 2.2); sfx('cinematic-metal-big', s0('s_kran') + .05, .07, 1.5); [ham(at('s_nomer', .06 + .13 * i), .05) for i in range(6)]; sfx('impact-light-firm', w['lis'] + .55, .08, sp=1.3); sfx('notification-error-clear', w['lis'] + .7, .035)
[sfx('impact-light-soft' if 'impact-light-soft' in PATH else 'impact-light-firm', s0('n_tabun') + .02 + .062 * i + .012 * (i % 3), .050, sp=.62 + .05 * (i % 4)) for i in range(18)]; sfx('oc-ANMLHors_HorseNeigh_OS_01', s0('n_tabun') + .1, .045, 1.1); sfx('whoosh-slow-soft', s0('n_vozd'), .06)
# место и сборка
WH(s0('a_mesto'), .06); sfx('whoosh-slow-soft', s0('n_mon'), .04); [sfx('impact-heavy-firm', at('p_nogi', .06 + .115 * i), .06, sp=1. + .04 * i) for i in range(8)]
sfx('oc-CHAINMvmt_ChainsCreepy_OS_02', s0('p_perekos'), .045, 1.8); sfx('cinematic-metal-big', at('p_perekos', .30), .10, 1.4); sfx('notification-error-clear', w['pya'] + .1, .05); shum(at('p_pesok', .06), at('p_pesok', .84), 2200, 9000, .030, .15, .3)
L = at('e_poyas', .26); sfx('cinematic-slam-big', L, .14, 1.6); sfx('cinematic-metal-massive', L, .08, 1.8); sfx('mechanical-latch-heavy', L + .10, .10)
for i in range(2): q = at('z_zak', (i + .30) / 2); sfx('impact-heavy-firm', q, .10, sp=1.25); sfx('oc-BLLTShel_ShellCasingMetal_OS_01', q + .04, .035)
[sfx('mechanical-ratchet-light', at('z_bolt', .04 + .13 * i), .05, .35) for i in range(7)]; stamp(w['pro_'] + .1); [ham(at('g_yarus', .04 + .09 * i), .055, .85 + .04 * i) for i in range(10)]
# толчок: гул, лязг, подпрыгивают машины, сигнализация
Q0, Q1 = s0('n_tryas'), s1('n_tryas2'); sfx('bass-rumble-long', Q0 - .05, .13); sfx('cinematic-metal-massive', Q0 + .3, .07, 2.4); shum(Q0, Q1, 30, 120, .07, .15, .4); [sfx('impact-medium-firm', Q0 + .45 + .145 * i, .055, sp=.7 + .1 * (i % 3)) for i in range(20)]; sfx('bsb-car-door-alarm', Q0 + .8, .030, max(.5, Q1 - Q0 - .8)); [sfx('impact-light-firm', Q0 + .5 + .19 * i, .035, sp=1.6) for i in range(14)]
sfx('oc-METLFric_ScratchCreepy_OS_01', s0('v_kach') + .2, .030, 2.5); sfx('celebration-applause-small', V['o1'][0] + .55, .040, 1.6, b=.5); sfx('notification-success-clear', V['o1'][0] + .5, .06); WH(s0('i_verh')); WH(s0('n_dve')); stamp(w['met'] + .1); sfx('notification-success-clear', w['m371'], .045)
# местный: музыка обрывается
sfx('whoosh-slow-soft', s0('c_kopia') + .2, .05); sfx('phone-vibrate-table', s0('n_yurta') + .1, .030, .5); P1(w['otp']); [WH(s0(k), .035) for k in ('s_nomer', 'p_pesok', 'z_zak', 'z_bolt', 'v_kach', 'c_mest', 'n_yurta', 'o_vecher')]
def mus(f, a, b, lev, ss=0, fa=1., fb=1.): a_ = max(a - fa / 2, 0); x = load(f'{P}/assets/mus/{f}.mp3', ss, b + fb / 2 - a_); x = fade(x, fa if a > 0 else .05, fb); put(mu, x * (lev / lufs(x)), a_)   # соседние темы перекрываются на секунду
PA, WO, DD, LI = 'Parisian', 'Wholesome', 'Drums_of_the_Deep', 'Suonatore_di_Liuto'
# парижская гармонь — главная тема; степь — лютня; толчок — барабаны; юрта в Париже — снова гармонь
mus(PA, 0, s0('k_nogi'), .048, 1); mus(WO, s0('k_nogi'), s0('s_nomer'), .034, 30); mus(PA, s0('s_nomer'), s0('n_tryas'), .040, 34, fb=.7); mus(DD, s0('n_tryas'), s0('o_stoit'), .042, 30, .5, 1.); mus(PA, s0('o_stoit'), D, .048, 1, fb=1.6)
# голос впереди: приглушаем музыку и эффекты под речью
e = np.abs(vo).max(1); w = SR // 50; m = e[:N // w * w].reshape(-1, w).max(1) > .012; g = np.zeros(len(m)); k = 0.
for i, on in enumerate(m): k += ((1. if on else 0.) - k) * (.35 if on else .055); g[i] = k
G = np.interp(np.arange(N), np.arange(len(m)) * w + w / 2, g)[:, None].astype('f4'); bg = mu * (1.25 - .60 * G) + fx * (1 - .45 * G)
# громкие места (буря, удары): фон не ближе 9 дБ к голосу
from scipy.ndimage import uniform_filter1d as uf
q = 100; ln = N // q; en = lambda x, s_: np.sqrt(uf((x[:ln * q] ** 2).mean(1).reshape(-1, q).mean(1), int(s_ * SR / q)) + 1e-12); act = np.interp(np.arange(ln), np.arange(len(m)) * w / q, g) > .25
nd = np.where(act, np.clip(en(vo, .5) * 10 ** (-9 / 20) / en(bg, .25), .18, 1), 1); nd = uf(nd, int(.12 * SR / q)); bg = bg * np.interp(np.arange(N), np.arange(ln) * q, nd)[:, None].astype('f4'); mix = vo + bg; os.makedirs(P + '/render', exist_ok=True)
for n, x in (('mix', mix), ('vo', vo), ('bg', bg)): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', f'{P}/render/{n}.wav'], input=np.clip(x, -1, 1).astype('f4').tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x[G[:, 0] > .9] ** 2).mean()) + 1e-9); print('голос − фон под речью, дБ:', round(db(vo) - db(bg), 1))
