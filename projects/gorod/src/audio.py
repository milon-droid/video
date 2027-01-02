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
ZV = []
RAZ = {'impact-light-firm': 'impact-light-firm impact-light-soft impact-light-hard', 'impact-medium-firm': 'impact-medium-firm impact-medium-soft impact-medium-hard', 'impact-heavy-firm': 'impact-heavy-firm impact-deep-soft impact-heavy-soft impact-deep-firm', 'boom-hit-soft': 'boom-hit-soft boom-drop-soft impact-deep-soft boom-drop-medium', 'pop-medium-in': 'pop-medium-in pop-small-in pop-large-in pop-medium-bubble pop-small-bubble', 'mechanical-shutter-heavy': 'mechanical-shutter-heavy mechanical-latch-heavy'}; SCH = {}   # одинаковые события звучат по кругу разными образцами (отзыв 31.12 «одни и те же звуки»)
def sfx(id_, t, lev=.10, d=None, ss=0, sp=1., b=.12, a=.004):
    if id_ in RAZ: q = RAZ[id_].split(); SCH[id_] = SCH.get(id_, -1) + 1; id_ = q[SCH[id_] % len(q)]; sp *= (1, 1.05, .96, 1.02, .93)[SCH.get('v', 0) % 5]; SCH['v'] = SCH.get('v', 0) + 1
    ZV.append([id_, round(float(t), 2)]); x = load(PATH[id_], ss, d, sp); x = fade(x, a, max(b, min(.45, d * .4)) if d else b); put(fx, x * (lev / lufs(x)), t)
def bed(id_, a, b, lev, fa=.4, fb=.5, sp=1.):       # фон с повтором
    a, b = (a - .3 if a > .3 else a), b + .3; fa, fb = max(fa, .6) if a > 0 else fa, max(fb, .6)   # соседние места перетекают, а не обрываются на склейке
    x = load(PATH[id_], 0, None, sp); L = int((b - a) * SR); y = x
    while len(y) < L: k = min(SR // 2, len(x) // 3); r = np.linspace(0, 1, k)[:, None]; y = np.concatenate([y[:-k], y[-k:] * (1 - r) + x[:k] * r, x[k:]])
    y = fade(y[:L].copy(), fa, fb); put(fx, y * (lev / lufs(x)), a)
for k, (a, b) in V.items() if False else [(k, v) for k, v in V.items() if isinstance(v, list)]: x = load(f'{P}/assets/vo/ru/{k}.wav'); put(vo, fade(x, .012, .03) * (.17 / lufs(x)), a)
s0, s1 = (lambda k: S[k][0]), (lambda k: S[k][1]); at = lambda k, q: s0(k) + (s1(k) - s0(k)) * q; w = dict(T['w']); R = np.random.RandomState(4)
def sl(i, k): return next(a for p in T['caps'] for x, a in p['w'] if V[i][0] - .02 <= a <= V[i][1] and x.lower().startswith(k.lower()))
from scipy.signal import butter, sosfilt
def ham(t, g=.08, sp=1.): sfx('impact-medium-firm', t, g, sp=sp * (1.15 + .12 * R.rand())); sfx('impact-light-firm', t, g * .7, sp=1.3 * sp)
def stamp(t): sfx('impact-heavy-firm', t + .05, .10, sp=.9); sfx('mechanical-shutter-heavy', t + .05, .05)
P1 = lambda t, g=.05: sfx('pop-medium-in', t, g)
WH = lambda t, g=.05: sfx('whoosh-fast-soft', t, g)
def shum(a, b, f0, f1, g, fa=.1, fb=.2):                              # свой шум: песок, ветер, гул
    n = int((b - a) * SR); x = sosfilt(butter(2, (f0, f1), 'band', fs=SR, output='sos'), R.randn(n)); x = x / max(np.percentile(np.abs(x), 90), 1e-6); put(fx, fade((x * g)[:, None].repeat(2, 1).astype('f4'), fa, fb), a)
PAR, ALM, TRK, WND, STA, FLG = 'oc-AMBUrbn_CityEuroDaytime_LOOP_01', 'bsb-city-center', 'oc-VEHCar_CarEngineSlow_LOOP_01', 'bsb-wind-strong-outside', 'bsb-tv-zapping', 'oc-CLOTHFlp_FlagFlapping_LOOP_01'
# пик вместо мата: голос под ним вырезан
i0, i1 = int((w['pik0'] - .02) * SR), int((w['pik1'] - .01) * SR); n_ = i1 - i0; e_ = np.ones(n_ + 1440); e_[:720] = np.linspace(1, 0, 720); e_[720:-720] = 0; e_[-720:] = np.linspace(0, 1, 720); vo[i0 - 720:i0 - 720 + len(e_)] *= e_[:, None].astype('f4')
pk = (np.sin(2 * np.pi * 1000 * np.arange(n_) / SR) * .11).astype('f4')[:, None].repeat(2, 1); pk = fade(pk, .006, .006)
j0, j1 = int((w['pb0'] - .02) * SR), int((w['pb1'] - .01) * SR); n2_ = j1 - j0; e2_ = np.ones(n2_ + 1440); e2_[:720] = np.linspace(1, 0, 720); e2_[720:-720] = 0; e2_[-720:] = np.linspace(0, 1, 720); vo[j0 - 720:j0 - 720 + len(e2_)] *= e2_[:, None].astype('f4'); pk2 = fade((np.sin(2 * np.pi * 1000 * np.arange(n2_) / SR) * .11).astype('f4')[:, None].repeat(2, 1), .006, .006)
shum(0, D, 160, 1100, .0085, .05, 1.2)                                         # непрерывный воздух: в паузах нет дыр
bed(STA, 0, s1('h_arh'), .030, .02, .1); bed(WND, s0('h_pik'), s1('m_vadi'), .016, .1, .3); bed(WND, s0('m_karta'), s1('m_nemoe'), .009); bed(WND, s0('m_lager'), s1('m_lager'), .022, .1, .3); bed('oc-WATRFlow_River_LOOP_01', s0('u_dunay'), s1('u_dunay'), .022, .2, .3); bed('oc-WINDVege_LightWindTreesBirds_LOOP_01', s0('u_flag'), s1('u_snos'), .020, .2, .2); bed(WND, s0('i_sverhu'), s1('i_znak'), .018, .3, .3); bed(WND, s0('i_kredit'), s1('g_pasport'), .012); [bed('bsb-vhs-playback', s0(k), s1(k), .016, .03, .08) for k in S if k[:2] == 'x_']
bed(TRK, s0('g_bur'), s1('g_bur'), .045, .05, .2, .8); bed('oc-AMBUndwtr_Underwater_LOOP_01', s0('w_nasos'), s1('w_nasos'), .030, .1, .2); bed('oc-WATRFlow_River_LOOP_01', s0('w_bak') + .8, s1('w_bak'), .020, .5, .2); bed(TRK, s0('ro_srez'), s1('ro_asf'), .038, .05, .2, .7); bed('oc-WINDVege_LightWindTreesBirds_LOOP_01', s0('y_gazon'), s1('g_oblet'), .016, .2, .3); bed(TRK, s0('d_postavka'), s1('d_postavka'), .038, .05, .2); bed(TRK, s0('st_kotlovan'), s1('st_panel'), .030, .05, .2, .8); bed(ALM, s0('i_remont'), s1('i_remont'), .013); bed(ALM, s0('g_zhk'), s1('g_plosh'), .013); bed(PAR, s0('n_kafe'), s1('n_vverh'), .016, .05, .1); bed(ALM, s0('a_dvor'), s1('a_dvor'), .012); bed(PAR, s0('n_zhel'), s1('n_vzryv'), .012, .1, .1); bed(TRK, s0('n_365'), s1('n_365'), .035, .05, .15); bed(PAR, s0('n_instr'), s1('n_instr'), .014, .1, .3); bed(PAR, s0('s_nomer'), s1('s_kran'), .011); bed(TRK, s0('n_tabun'), s1('n_tabun'), .035, .05, .2); shum(s0('o_port'), s1('o_kanal'), 120, 900, .030, .3, .4); shum(s0('o_port'), s1('o_kanal'), 900, 5200, .008, .3, .4); bed(TRK, s0('d_pust'), s1('d_pust'), .035, .05, .2)
bed(ALM, s0('a_mesto'), s1('p_perekos'), .012, .2, .2); bed(ALM, s0('p_pesok'), s1('g_yarus'), .010); bed(WND, s0('v_idet'), s1('v_skvoz'), .060, .6, .5); shum(s0('v_idet'), s1('v_skvoz'), 300, 2600, .022, 1.2, .5); bed(ALM, s0('o_stoit'), s1('o_stoit'), .012); bed(WND, s0('o_verh'), s1('i_lin'), .024, .2, .3); bed(ALM, s0('c_zhitel'), s1('c_vopros'), .012); bed(TRK, s0('c_fury'), s1('c_fury'), .030, .1, .2); bed(ALM, s0('c_kacheli'), s1('c_kacheli'), .012); bed(PAR, s0('st_parizh'), s1('st_parizh'), .016); bed(ALM, s0('o_gorod'), s1('o_vecher'), .012, .2, .8)
# окна и слова: журнал интерфейса; ближе 0,45 с друг к другу не звучат
J = json.load(open(H + '/sobytia.json')); last = -9
for k, t in J:
    if t - last < .45 and k != 'slovo': continue
    if k == 'slovo': sfx('boom-hit-soft', t + .02, .070, .8)
    elif k == 'okno': P1(t + .05, .050)
    elif k == 'metka': sfx('data-tick', t + .03, .042)
    elif k == 'uved': sfx('notification-message-in-clear', t + .04, .050)
    last = t
# хук: каждая новость — щелчок канала, пик, экраны гаснут, дверь
[sfx('digital-static', s0(k), .070, .35) for k in ('h_tv1', 'h_tv2', 'h_tv3', 'h_arh', 'i_tv')]; sfx('cinematic-slam-big', s0('h_arh') + .02, .06, 1.0); sfx('digital-corrupt', s0('h_mat') + .02, .05); put(fx, pk, w['pik0'] - .02, 1.9); put(fx, pk2, w['pb0'] - .02, 1.9); sfx('oc-DOORWood_FrontDoorOpen_OS_01', w['otk'] - .28, .10)
# место: линии на карте, кусок вынимают, флаг в камни
[sfx('impact-medium-firm', x, .07) for x in (sl('m4', 'Египет') + .3, sl('m4', 'Судан') + .3)]; sfx('impact-heavy-firm', s0('m_lager') + .05, .06); sfx('impact-heavy-firm', s0('i_sverhu') + .05, .06); sfx('oc-DOORWood_FrontDoorOpen_OS_01', s0('i_ulica') + .2, .035); sfx('oc-PAPRRip_PaperTear_OS_01', sl('q5', 'не'), .06, 1.0); stamp(w['ruk'] - .02); sfx('props-page-turn', s0('i_kredit') + .05, .06); stamp(at('i_kredit', .74)); sfx('money-coin-drop', sl('q8', 'Лайк'), .06); sfx('money-coins-pour', sl('q8', 'комментарий'), .06); sfx('money-coin-drop', sl('e0', 'Лайк'), .06); sfx('money-coins-pour', sl('e0', 'комментарий'), .06)
# город: печать, бур, вода, дома растут
stamp(sl('b1', 'гражданин') - .05) if 0 else stamp(at('g_pasport', .86)); sfx('bass-rumble-long', s0('g_bur'), .07, s1('g_bur') - s0('g_bur')); sfx('bsb-heavy-chain', s0('g_bur') + .2, .035, 1.4); sfx('props-splash', s1('w_nasos') - .7, .09, sp=.75); [sfx('impact-heavy-firm', at('g_zhk', .08 + .17 * i), .065, sp=.85 + .05 * i) for i in range(5)]; [P1(at('g_park', .15 + .25 * i), .035) for i in range(3)]; [sfx('impact-medium-firm', at('i_remont', .12 + .16 * i), .05, sp=.9 + .05 * i) for i in range(5)]; sfx('cinematic-metal-big', at('st_panel', .6), .07, 1.0); [sfx('mechanical-latch-heavy', at('st_stavni', .12 + .2 * i), .05, sp=1 + .05 * i) for i in range(4)]; sfx('impact-heavy-firm', at('st_derevo', .85), .07, sp=.8)
[sfx('impact-light-firm', w[k] + .05, .06, sp=1.2) for k in ('gor', 'kac')]; sfx('notification-error-clear', w['sto'], .05); sfx('cinematic-slam-big', w['sto'] + .02, .08, 1.0)
# v3: новые планы — у каждого свой звук
sfx('bsb-crt-off', s0('h_pik') + .05, .060); [sfx('click-rocker-firm', at('h_pik', .12 + .11 * i), .045, sp=1.1 - .05 * i) for i in range(5)]
for k in S:
    if k[:2] == 'x_': sfx('mechanical-shutter-heavy', s0(k) + .02, .060); sfx('bsb-cassette-rewind', at(k, .5) - .16, .045, .40)
bed('bsb-steam-hiss', s0('x_parovoz'), s1('x_parovoz'), .030, .05, .2); [sfx('impact-medium-firm', at('x_parovoz', .08 + .11 * i), .040, sp=.6) for i in range(8)]
[sfx('mechanical-slider-heavy', sl('u1', k) + .05, .060) for k in ('Хорватия', 'Сербия')]; sfx('oc-CLOTHFlp_FlagFlapping_LOOP_01', s0('u_flag') + .3, .040, 2.2); sfx('impact-deep-firm', at('u_flag', .16), .09); sfx('oc-PAPRRip_PaperTear_OS_01', at('u_snos', .45), .03, .6); sfx('cinematic-slam-big', at('u_snos', .5), .09, 1.2)
[ham(w['dol'] + .07 + .17 * i, .065) for i in range(3)]; sfx('cinematic-slam-big', w['dol'] + .05, .07, .9)
sfx('transform-fill', s0('w_bak') + .2, .050, sp=.7); [sfx('mechanical-latch-heavy', at('e_paneli', .12 + .17 * i), .042, sp=1. + .06 * i) for i in range(5)]; [sfx('mechanical-switch-heavy', at('e_svet', .54 + .06 * i), .06, sp=1. + .05 * i) for i in range(5)]; sfx('shimmer-medium-soft', at('e_svet', .56), .035)
shum(s0('ro_srez'), s1('ro_srez'), 700, 4200, .020, .1, .2); sfx('bsb-steam-hiss', s0('ro_asf') + .1, .040, 2.2); sfx('bass-rumble-long', sl('b2d', 'катком') - .1, .07, 1.4)
shum(sl('b0', 'Поливаем'), sl('b0', 'снимаем'), 2400, 9500, .026, .15, .3); sfx('mechanical-ratchet-light', sl('b0', 'снимаем'), .05, .4); sfx('foley-plastic-slide', sl('b0', 'пакуем'), .06); sfx('props-zip', sl('b0', 'мешки') + .1, .05)
[ham(at('re_krysha', .08 + .13 * i), .050, 1. + .05 * i) for i in range(5)]
[sfx('impact-deep-firm', at('st_kotlovan', .10 + .28 * i), .08, sp=.9) for i in range(3)]; [shum(at('st_svar', a), at('st_svar', b), 3000, 11000, .030, .02, .05) for a, b in ((.06, .40), (.46, .70), (.74, .97))]; [sfx('impact-heavy-firm', at('st_etazh', .04 + .12 * i), .055, sp=.85 + .06 * i) for i in range(8)]
sfx('foley-fabric-slide', at('y_gazon', .55), .05); shum(at('y_gazon', .30), at('y_gazon', .55), 3000, 9000, .018, .2, .2)
for kk, t in J:
    if kk == 'kassa': sfx('money-register', t + .02, .055)
# кража
sfx('mechanical-ratchet-heavy', s0('n_kafe') + .05, .06, .6); [sfx('impact-light-firm', at('n_kafe', .30 + .09 * i), .050, sp=1.8 - .1 * i) for i in range(6)]; sfx('cinematic-metal-big', at('n_kafe', .34), .10, 1.4)
for k in S:
    if k[:2] == 'f_': sfx('mechanical-shutter-heavy', s0(k) + .02, .080); shum(s0(k), s1(k), 900, 5200, .0045, .05, .1)
[ham(at('f_rab', .25 + .22 * i), .06) for i in range(3)]; sfx('cinematic-metal-big', sl('d1', 'Железа'), .08, 1.3); [sfx('impact-light-firm', sl('d1', 'Деталей') + .12 * i, .040, sp=1.5 + .05 * i) for i in range(6)]; sfx('props-page-turn', sl('d1', 'Инструкция'), .07)
# устройство
[sfx('impact-heavy-firm', sl('k1', 'Ноги') + .16 * i, .07) for i in range(4)]; sfx('cinematic-metal-big', at('k_poyas', .32), .10, 1.2); sfx('mechanical-ratchet-heavy', sl('k2', 'стягивает'), .06, .8); Q = sl('k4', 'сложится'); Z = sl('k4', 'Треугольник'); sfx('mechanical-slider-heavy', Q, .07); sfx('notification-error-clear', Q + .3, .035); sfx('impact-heavy-hard', Z + .5, .08); sfx('notification-success-clear', Z + .85, .035); shum(s0('k_veter'), s1('k_veter'), 250, 1800, .020, .4, .4)
# разборка и дорога
[ham(at('s_nomer', .06 + .2 * i), .05) for i in range(4)]; sfx('cinematic-metal-big', s0('s_kran') + .05, .07, 1.5); sfx('impact-light-firm', sl('s1', 'Лишних') + .55, .08, sp=1.3)
# место и сборка
sfx('transform-grow', w['ras'] - .3, .07, sp=.7); [sfx('impact-heavy-firm', at('p_nogi', .06 + .2 * i), .06, sp=1. + .04 * i) for i in range(4)]; sfx('cinematic-metal-big', at('p_perekos', .30), .10, 1.4); sfx('notification-error-clear', sl('p2', '5') + .1, .05); shum(at('p_pesok', .06), at('p_pesok', .9), 2200, 9000, .030, .15, .3)
L = at('e_poyas', .26); sfx('cinematic-slam-big', L, .12, 1.6); sfx('mechanical-latch-heavy', L + .10, .10)
for i in range(2): q = at('z_zak', (i + .30) / 2); sfx('impact-heavy-firm', q, .10, sp=1.25); sfx('oc-BLLTShel_ShellCasingMetal_OS_01', q + .04, .035)
[sfx('mechanical-ratchet-light', at('z_bolt', .04 + .2 * i), .05, .35) for i in range(5)]; [ham(at('g_yarus', .05 + .2 * i), .055, .85 + .06 * i) for i in range(5)]
# буря, финал
sfx('cinematic-metal-big', at('o_port', .4), .07, 1.2); sfx('cinematic-slam-big', at('o_kanal', .46), .12, 1.4); sfx('cinematic-metal-big', at('o_kanal', .47), .09, 1.2); sfx('notification-error-clear', at('o_globus', .34), .05); sfx('bass-rumble-long', s0('v_idet') + .3, .09); [sfx('impact-medium-firm', s0('v_okna') + .15 + .13 * i, .055, sp=1. + .12 * (i % 3)) for i in range(8)]; sfx('oc-METLFric_ScratchCreepy_OS_01', s0('v_skvoz') + .3, .025, 2.)
sfx('notification-success-clear', V['o1'][0] + .5, .055); sfx('transform-grow', sl('i1', 'растёт'), .05, sp=.8); [sfx('impact-light-firm', at('c_zhitel', .15 + .2 * i), .030, sp=1.) for i in range(4)]; sfx('mechanical-latch-heavy', sl('c5', 'Повесили'), .08); shum(s0('st_parizh'), s0('st_parizh') + 1.2, 1800, 8000, .018, .1, .6)
def mus(f, a, b, lev, ss=0, fa=1., fb=1.): a_ = max(a - fa / 2, 0); x = load(f'{P}/assets/mus/{f}.mp3', ss, b + fb / 2 - a_); x = fade(x, fa if a > 0 else .05, fb); put(mu, x * (lev / lufs(x)), a_)   # соседние темы перекрываются на секунду
PA, WO, DD, LI = 'Parisian', 'Wholesome', 'Drums_of_the_Deep', 'Suonatore_di_Liuto'
# новости — барабаны; после «свалю» — лютня пустыни; город — тёплая; «стоп» — тишина; кража — гармонь; устройство — тёплая; буря — барабаны; финал — гармонь. Вопрос мальчика — без музыки
WH, FC, HU = 'Whiskey_on_the_Mississippi', 'Five_Card_Shuffle', 'Hustle'
ST = w['sto']; mus(DD, 0, s1('h_pik') - .1, .050, 30, fb=.5); mus(FC, s0('h_dver') + .1, s0('i_sverhu'), .038, 8, fa=.5, fb=.5); mus(WH, s0('i_sverhu'), s0('g_pasport'), .040, 0, fa=.3, fb=.6); mus(HU, s0('g_pasport'), ST, .036, 4, fb=.25); mus(PA, s0('n_kafe'), s0('k_nogi'), .046, 1, fa=.1); mus(WO, s0('k_nogi'), s0('s_nomer'), .034, 60); mus(PA, s0('s_nomer'), s0('o_port'), .038, 34, fb=.5); mus(FC, s0('o_port'), s0('a_mesto'), .040, 40, fa=.4); mus(HU, s0('a_mesto'), s0('v_idet'), .034, 50, fb=.7); mus(DD, s0('v_idet'), s0('o_stoit'), .046, 30, .5, 1.); mus(PA, s0('o_stoit'), sl('c2', 'где') - .15, .044, 1, fb=.3); mus(WO, s0('c_fury') + .1, s0('st_parizh'), .034, 30, .3); mus(PA, s0('st_parizh'), D, .046, 1, fb=1.6)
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

json.dump(ZV, open(f'{P}/render/zvuki.json', 'w'))
