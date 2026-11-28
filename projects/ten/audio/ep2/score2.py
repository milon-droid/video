#!/usr/bin/env python3
"""Музыка серии 2 «The Date» — свой синтез (инструменты из ../score.py), привязка к монтажу ep2-lines.js.
Романтическая комедия: щипковые-«крадущиеся» (хук), джазовый лаунж в кафе (щётки, контрабас, пиано),
тема любви (пиано + челеста + струнный пад) на закате, тишина при погасшем фонаре, мьюзик-бокс в конце.
python3 score2.py music2.wav"""
import sys, os, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
R0 = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, R0)
from timing import load
PART = os.environ.get('EP2_PART', 'main'); TM = load(); ST, AT, D = TM['starts'], TM['at'], TM['durs']; DUR = TM['total']
SR = 44100
src = open(os.path.join(R0, '..', 'score.py')).read()
blk = src[src.index('NOTES = '):src.index('# ===== A.')]
blk = blk[:blk.index('def put(')] + blk[blk.index('def env('):]
L = np.zeros(int(SR * (DUR + 4))); R = np.zeros_like(L); VERB = np.zeros_like(L)
rng = np.random.default_rng(11)
exec(blk)
def put(sig, t, gain=1., pan=0., verb=.2):
    i = int(t * SR)
    if i >= len(L) or i < 0: return
    j = min(len(L), i + len(sig)); s = sig[:j - i] * gain
    L[i:j] += s * np.sqrt((1 - pan) / 2) * 1.41; R[i:j] += s * np.sqrt((1 + pan) / 2) * 1.41; VERB[i:j] += s * verb
sh = lambda k: ST[k]
end = lambda k: ST[k] + dict(TM['shots'])[k]
SH_ = lambda k: dict(TM['shots'])[k]
def chord(ns, t, d, g=.25, pan=0, cut=1600): put(pad([hz(n) for n in ns], d, .4, .8, cut), t, g, pan, .5)

def lounge(t0, t1, v=1., bright=0):
    b = 60 / 92; i = 0; t = t0
    LOUNGE = [('F2', ['A3', 'C4', 'E4', 'F4']), ('E2', ['G3', 'B3', 'D4', 'E4']), ('D2', ['F3', 'A3', 'C4', 'E4']), ('G2', ['F3', 'B3', 'D4', 'G4'])]
    WALK = {'F2': ['F2', 'A2', 'C3', 'E3'], 'E2': ['E2', 'G2', 'B2', 'D3'], 'D2': ['D2', 'F2', 'A2', 'C3'], 'G2': ['G2', 'B2', 'D3', 'F3']}
    while t < t1 - .1:
        root, ch = LOUNGE[(i // 4) % 4]; beat = i % 4
        put(bass(hz(WALK[root][beat]), b * .95), t, .5 * v, -.1, .05)
        put(brush(.55, .22), t, .22 * v, .35, .05); put(brush(.35, .1), t + b * .66, .14 * v, .35, .05)
        if beat == 0: [put(piano(hz(n), 2.2, .55), t + .02 * k, .2 * v, .1 * k - .1, .35) for k, n in enumerate(ch)]
        if beat == 2 and bright: put(celesta(hz(ch[-1]) * 2), t, .12 * v * bright, .3, .5)
        i += 1; t += b
def comic(t0, t1, bpm=112, v=1.):
    b = 60 / bpm; PROG = [('F2', ['F3', 'A3', 'C4']), ('D2', ['D3', 'F3', 'A3']), ('Bb1', ['Bb2', 'D3', 'F3']), ('C2', ['C3', 'E3', 'G3'])]; i = 0; t = t0
    while t < t1 - .2:
        root, ch = PROG[(i // 4) % 4]; beat = i % 4
        put(bass(hz(root) * (1.5 if beat == 2 else 1), b * .9), t, .5 * v, 0, .05)
        if beat in (1, 3): [put(pluck(hz(n), .25, .7), t + b * .5, .15 * v, .25 - k * .2, .1) for k, n in enumerate(ch)]
        put(brush(.5), t, .22 * v, .3, .05); i += 1; t += b
def sneak(t0, t1, v=1.):
    b = 60 / 120; seq = ['D3', 'F3', 'A3', 'F3', 'D3', 'F3', 'Bb3', 'A3']; i = 0; t = t0
    while t < t1 - .1: put(pluck(hz(seq[i % 8]), .35, .3), t, .45 * v, -.2 + (i % 2) * .4, .1); i += 1; t += b * .5
def sax(f, d, v=1.):
    n = int(SR * d); tt = np.arange(n) / SR; vib = 1 + .007 * np.sin(2 * np.pi * 5.3 * tt) * np.minimum(1, tt / .35)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR; saw = 2 * ((ph / (2 * np.pi)) % 1) - 1; tone = saw * .7 + np.sign(np.sin(ph)) * .25 + rng.standard_normal(n) * .07
    tone = sosfilt(butter(2, [350, 2800], 'band', fs=SR, output='sos'), tone) * (1 + .08 * np.sin(2 * np.pi * 31 * tt))
    env = np.minimum(1, tt / .09) ** 1.5 * np.minimum(1, (d - tt) / .12).clip(0) * (1 + .15 * np.minimum(1, tt / .5))
    return tone * env * v * 1.6
def rhodes(fs, d):
    n = int(SR * d); tt = np.arange(n) / SR; out = np.zeros(n)
    for f in fs: out += (np.sin(2 * np.pi * f * tt + .6 * np.sin(2 * np.pi * f * 2 * tt) * np.exp(-tt * 3))) * np.exp(-tt * 1.4)
    return out / len(fs) * .8
def ballad(t0, t1):   # медленная сакс-баллада 80-х (своя мелодия): Dm9 – Bbmaj7 – Gm7 – A7, гулкий малый, сакс
    b = 60 / 66; ch = [['D3', 'F3', 'A3', 'C4', 'E4'], ['Bb2', 'D3', 'F3', 'A3'], ['G2', 'Bb2', 'D3', 'F3'], ['A2', 'C#3', 'E3', 'G3']]
    k = 0
    while t0 + k * 2 * b < t1:
        tt = t0 + k * 2 * b; c = ch[k % 4]; d = min(2 * b, t1 - tt); put(rhodes([hz(x) for x in c[1:]], d + .3), tt, .35, -.15, .5); put(pad([hz(x) for x in c], d + .2, .3, .8, 1800), tt, .14, .1, .6)
        put(bass(hz(c[0].replace('3', '1').replace('2', '1')), .8), tt, .35, 0, .1); k += 1
    k = 0
    while t0 + k * b < t1:
        tt = t0 + k * b; put(kick(.8), tt, .3, 0, .2) if k % 2 == 0 else put(snare(1.0), tt, .32, 0, .9)
        put(hat(.4), tt + b / 2, .06, .3, .2); k += 1
    mel = [('A4', .55), ('G4', .18), ('F4', .18), ('E4', .18), ('F4', .5), ('D4', .9), ('C5', .45), ('A4', .5), ('Bb4', .25), ('A4', 1.0)]
    tt = t0 + .25
    for n_, d in mel:
        if tt + .1 > t1: break
        put(sax(hz(n_), min(d, t1 - tt) + .05), tt, .42, .15, .55); tt += d
def wahchick(f, d=.22):   # «чика»: глухой щипок гитары через вау-фильтр
    n = int(SR * d); tt = np.arange(n) / SR; x = np.zeros(n)
    for k in (1, 1.5, 2, 3): x += np.sign(np.sin(2 * np.pi * f * k * tt)) / k
    x += rng.standard_normal(n) * .3; x *= np.exp(-tt * 18)
    out = np.zeros(n); fc = 500 + 1600 * np.minimum(1, tt / .12)
    for i0 in range(0, n, 256):
        seg = x[i0:i0 + 256]; c = fc[min(i0, n - 1)]; out[i0:i0 + len(seg)] = sosfilt(butter(2, [c * .7, c * 1.4], 'band', fs=SR, output='sos'), seg)
    return out * 1.4
def sleaze(t0, t1):   # пошлая сакс-тема (своя): вау-гитара «чика-вау», ленивый бас, щелчок-римшот, наглый сакс
    b = 60 / 84; k = 0
    while t0 + k * b / 2 < t1:
        tt = t0 + k * b / 2; put(wahchick(hz('E3') if k % 4 < 2 else hz('A3')), tt + (b / 4 if k % 2 else 0), .28, .25, .15)
        if k % 2 == 0: put(bass(hz(['E1', 'E1', 'G1', 'A1'][(k // 2) % 4]), .5), tt, .4, 0, .05)
        if k % 4 == 2: put(snare(.5), tt, .16, 0, .3)
        k += 1
    mel = [('E4', .25), ('G4', .25), ('A4', .5), ('B4', .35), ('A4', .15), ('G4', .3), ('E4', .7)]; tt = t0 + .15
    for n_, d in mel:
        if tt + .1 > t1: break
        put(sax(hz(n_), min(d, t1 - tt) + .06, 1.1), tt, .45, -.1, .5); tt += d
def cctrack(name, start, d):   # трек CC (cc/*.mp3) → моно-массив
    import subprocess
    f = os.path.join(R0, 'cc', name); raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(start), '-t', str(d), '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.float32).astype(np.float64); n = len(a); fade = np.minimum(1, np.arange(n) / (SR * .3)) * np.minimum(1, (n - np.arange(n)) / (SR * .4)); return a * fade
def kissfx():   # настоящие чмоки (Freesound, CC0) — kiss/*.mp3
    import subprocess, glob
    out = []
    for f in sorted(glob.glob(os.path.join(R0, 'kiss', '*.mp3'))):
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-af', 'silenceremove=start_periods=1:start_threshold=-40dB', '-f', 'f32le', '-'], capture_output=True).stdout
        a = np.frombuffer(raw, np.float32).astype(np.float64)
        if len(a): out.append(a[:int(SR * 1.2)] / (np.abs(a).max() + 1e-9))
    return out
def cricket(d):
    n = int(SR * d); tt = np.arange(n) / SR; car = np.sin(2 * np.pi * 4300 * tt); gate = ((tt * 18) % 1 < .45) * ((tt * 1.6) % 1 < .55)
    return car * gate * .3
def whist(notes, dur=.32):
    out = []
    for f in notes:
        n = int(SR * dur); tt = np.arange(n) / SR; fr = f * (1 + .03 * np.sin(2 * np.pi * 5.5 * tt)); ph = 2 * np.pi * np.cumsum(fr) / SR
        out.append(np.sin(ph) * np.minimum(1, tt / .03) * np.minimum(1, (dur - tt) / .06))
    return np.concatenate(out) * .4
def main_music():
    MOT = ['A5', 'G5', 'F5', 'G5', 'A5', 'C6', 'A5']
    # H: холодное начало — томный пэд и лаунж, хлоп-«перемотка»
    KS = kissfx(); tt = .15; k = 0
    while tt < end('H') - .7:
        put(KS[k % len(KS)], tt, .24 if not (AT['h1'] - .05 < tt < AT['h1'] + D['h1']) else .16, (-.2, .15, -.05)[k % 3], .15); tt += .38 + .17 * ((k * 7) % 3) / 2; k += 1
    K5 = next(x for x, f in zip(KS, sorted(__import__('glob').glob(os.path.join(R0, 'kiss', '*.mp3')))) if 'kiss-sound-effect' in f).copy(); K5 *= np.interp(np.arange(len(K5)) / SR, [0, .08, .14, .55, .62, 9], [1, 1, 2.4, 2.4, .7, .7]); tt = 0.0  # женский стон 0.1–0.6 с в K5 — громче, чмок тише, чтобы стон был слышен
    while tt < end('H') - .8: put(K5, tt, .34 if not (AT['h1'] - .05 < tt < AT['h1'] + D['h1']) else .2, .1, .15); tt += .85
    LC = cctrack('caribbean-dreams-leon-ard-49743d.mp3', 43, SH_('H') + .5); n_ = len(LC); f_ = int(SR * 1.1); LC[n_ - f_:] *= np.linspace(1, 0, f_) ** 1.2; put(LC, 0, .45, 0, .05)  # затухает на перемотке и переходит в музыку флэшбека  # «Caribbean Dreams» (Mazelo Nostra, CC BY-SA 3.0), тихо
    # FB: ночь, челеста-мотив тени → паника (быстрые щипки вниз)
    chord(['D3', 'F3', 'A3'], sh('FB') - .5, SH_('FB') + .5, .16, 0, 1200)
    for k, n in enumerate(MOT[:4]): put(celesta(hz(n)), sh('FB') + .3 + k * .3, .2, -.2, .5)
    RUN = AT['fb2'] - .2
    for k, n in enumerate(['C6', 'A5', 'F5', 'D5', 'C5', 'A4', 'F4', 'D4']): put(pluck(hz(n), .2, .8), RUN + k * .07, .3, .3 - k * .08, .1)
    # S2–S2B: комедийный щипковый бас; на «crush» — дразнящая челеста; на «Please» — тёплый аккорд
    comic(sh('S2'), AT['b15'] - .1)
    for k, n in enumerate(['C6', 'A5', 'C6', 'A5']): put(celesta(hz(n)), AT['b12'] + .1 + k * .18, .2, .3, .5)
    chord(['F3', 'A3', 'C4', 'E4'], AT['b15'], end('S2B') - AT['b15'] + .3, .24, 0, 1800); put(piano(hz('A4'), 2.5, .6), AT['b15'] + .3, .25, 0, .5); put(piano(hz('C5'), 2.5, .6), AT['b15'] + .9, .25, 0, .5)
    # CAT: крадущиеся щипки → прыжок → крах цилиндра
    sneak(sh('CAT') + .6, sh('CAT') + 1.45, .8); put(riser(.4, .5), sh('CAT') + 1.05, .3, 0, .2); put(boom(.5, .8), sh('CAT') + 1.75, .35, 0, .1)
    for k, n in enumerate(['G4', 'F#4', 'F4', 'E4']): put(pluck(hz(n), .5, .5), sh('CAT') + 2.2 + k * .2, .3, 0, .2)
    # S4 правило
    pass  # правило убрано: put(drone(hz('D2'), SH_('S4') + .5, .8),
    pass  # правило убрано: for k in range(int(SH_('S4') / .5)): put
    pass  # правило убрано: put(boom(.6, 1.6), AT['d4'], .4, 0, .3)
    # SS поиск: крадущийся шаг; «THERE» — блёстки
    sneak(sh('S1'), AT['s4'], 1.0)
    for k, n in enumerate(['C6', 'E6', 'G6', 'C7']): put(celesta(hz(n)), AT['s4'] + k * .08, .25, .3, .6)
    # S1 дверь: рывок, толчок, тёплый аккорд за дверью
    s1 = sh('S1'); PUSH = AT['p2'] + .3
    put(swell(.5, .7), AT['p4'] + .55, .5, 0, .2); put(pluck(hz('C#3'), .3, .2), AT['p4'] + 1.0, .7, 0, .1)
    put(riser(.8, .6), PUSH - .8, .35, 0, .3); put(boom(.5, 1.0), PUSH, .5, 0, .2)
    chord(['F3', 'A3', 'C4', 'E4'], PUSH + .3, end('S1') - PUSH + .5, .22)
    for k, n in enumerate(['C5', 'F5', 'A5', 'C6']): put(celesta(hz(n)), PUSH + .45 + k * .12, .25, .3, .5)
    AWK = AT['s6'] + D['s6'] + .1; SS0 = sh('SS'); SCR = AT['s9'] + D['s9'] + .35   # отъезд камеры → «зажёванная плёнка»
    global L, R, VERB
    L0, R0b, V0 = L, R, VERB; L = np.zeros_like(L0); R = np.zeros_like(L0); VERB = np.zeros_like(L0)
    JC = SS0 - 1.6; trk = cctrack('love-you-cf8e9e.mp3', 104.4, SCR + 1.2 - JC); trk[:int(SR * 1.4)] *= np.linspace(0, 1, int(SR * 1.4)) ** 1.5; put(trk, JC, .32, 0, .05)  # «Love You» (C.-F. von Steegen, CC BY-SA 2.0), тихо
    bl, br, bv = L, R, VERB; L, R, VERB = L0, R0b, V0
    i0 = int(SCR * SR); TS = .75; n = int(TS * SR); sp = (1 - np.arange(n) / n) ** 1.6; pos = i0 + np.cumsum(sp)
    for src, dst, g in ((bl, L, 1.), (br, R, 1.), (bv, VERB, 1.)):
        dst[:i0] += src[:i0] * g
        warped = np.interp(pos, np.arange(len(src)), src) * np.linspace(1, 0, n) ** .5
        dst[i0:i0 + n] += warped * g
    put(cricket(1.9), AWK, .35, .4, .3); put(whist([hz("G5"), hz("E5"), hz("G5"), hz("C6")]), AWK + .65, .3, -.2, .3)
    # S5–S10 кафе
    KNOCK = AT['g3'] - .45
    AWKC = AT['g8'] + D['g8'] + .2
    LK2 = AT['i3'] + D['i3'] + .2; put(whist([hz('E5'), hz('G5'), hz('E5'), hz('D5'), hz('C5')], .28), LK2 + .35, .28, .3, .3); put(whist([hz('C5'), hz('E5'), hz('C5'), hz('B4')], .3), LK2 + .5, .2, -.3, .3)  # тени «невинно» насвистывают
    lounge(sh('S5') + .2, AWKC, .9)
    for k in range(int((KNOCK - AWKC) / .5)): put(tick(.5, 1500), AWKC + .2 + k * .5, .14, .2, .1)  # неловкая тишина: только часы
    S7 = sh('S7'); put(pad([hz('C4'), hz('E4'), hz('G4')], KNOCK - S7, 1.5, .1, 2200), S7, .18, 0, .4)
    for k, n in enumerate(['E3', 'D3', 'E3', 'G3']): put(pluck(hz(n), .25, .5), KNOCK - 1.1 + k * .25, .3, -.2, .1)  # крадущиеся щипки
    TOUCH = AT['g3'] - .85
    for k in range(8): put(pluck(hz(['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'][k]), .3, .6), TOUCH - .7 + k * .09, .25, 0, .2)
    for k, n in enumerate(['C6', 'E6', 'G6', 'C7', 'E7']): put(celesta(hz(n)), TOUCH + k * .07, .22, .4 - k * .15, .6)
    chord(['F3', 'A3', 'C4', 'E4', 'G4'], TOUCH, 2.0, .3, 0, 2400)
    for k, n in enumerate(['E4', 'G4', 'B4']): put(pluck(hz(n), .5, .6), AT['i2'] + D['i2'] + .1 + k * .18, .25, 0, .3)
    def whistle(f, d):
        t = T(d); fm = f * (1 + .012 * np.sin(2 * np.pi * 6 * t)); s = np.sin(2 * np.pi * np.cumsum(fm) / SR) + .04 * rng.uniform(-1, 1, len(t))
        return s * env(len(t), .03, .06) * .5
    LOOK2 = AT['i3'] + D['i3'] + .2; WH = [('G6', .25), ('E6', .25), ('G6', .25), ('C7', .45), ('B6', .2), ('G6', .5)]
    for k, (n, d) in enumerate(WH): put(whistle(hz(n), d), LOOK2 + .45 + sum(x[1] for x in WH[:k]) * 1.05, .22, .2, .3)
    HUG = sh('S10B') + 4.3
    lounge(sh('S10') + .3, HUG, 1.0, 1)
    for k in range(6): put(swell(.2, .5), sh('S10B') + k * .6 - .1, .2, 0, .1); put(kick(.8), sh('S10B') + k * .6, .3, 0, 0); put(clap(.7), sh('S10B') + k * .6 + .3, .25, .2, .1)
    chord(['F3', 'C4', 'F4', 'A4', 'C5'], HUG, end('S10B') - HUG + .8, .32, 0, 3000)
    for k, n in enumerate(['A5', 'C6', 'F6', 'A6']): put(celesta(hz(n)), HUG + .1 + k * .1, .22, .3, .6)
    # S11 тема любви, ритм на танце
    t0, t1 = sh('S11'), end('S11')
    LOVE = [('F2', ['F3', 'A3', 'C4', 'E4']), ('A1', ['E3', 'A3', 'C4', 'E4']), ('Bb1', ['F3', 'Bb3', 'D4', 'F4']), ('C2', ['E3', 'G3', 'C4', 'E4'])]
    o = 0; i = 0
    while t0 + o < t1:
        bn, ch = LOVE[i % 4]; put(bass(hz(bn), 1.8, .8), t0 + o, .45, 0, .2); [put(piano(hz(n), 2.6, .5), t0 + o + k * .05, .2, k * .1 - .15, .45) for k, n in enumerate(ch)]; chord(ch, t0 + o, 2.2, .14, 0, 2000); o += 1.75; i += 1
    for k in range(int((t1 - t0 - 2.8) / .25)): put(kick(.7), t0 + 2.8 + k * .5, .25, 0, 0); put(clap(.6), t0 + 3.05 + k * .5, .2, .2, .1)
    MEL = [(.2, 'C5'), (.6, 'A5'), (1.1, 'G5'), (1.5, 'F5'), (2.0, 'E5'), (2.4, 'C5'), (3.0, 'D5'), (3.8, 'D5'), (4.2, 'F5'), (4.7, 'Bb5'), (5.2, 'A5'), (5.6, 'G5'), (6.2, 'C6'), (6.8, 'A5')]
    for rep in (0, 7.0):
        for o, n in MEL:
            if t0 + rep + o < t1 + .3: put(piano(hz(n), 2.0, .7), t0 + rep + o, .26, .1, .6); put(celesta(hz(n)), t0 + rep + o, .1, -.2, .6)
    # S12 ночь: пэд + сердце → тишина
    t0 = sh('S12'); OFF = AT['l2'] - .45
    chord(['D3', 'F3', 'A3', 'C4'], t0, OFF - t0 + .1, .2, 0, 1400)
    for k in range(int((OFF - (t0 + 1.2)) / .6)): put(heart(.8), t0 + 1.2 + k * max(.42, .65 - k * .04), .45, 0, .1)
    put(boom(.7, 1.4), OFF, .45, 0, .2)
    # финал: свет снова зажёгся — короткий «упс»-аккорд и щипки
    ON = AT['l2'] + D['l2'] + .2
    if PART in ('Q', 'R', 'QE', 'RE'): return
    put(pluck(hz('E4'), .4, .8), ON, .35, 0, .2); put(pluck(hz('C4'), .5, .8), ON + .25, .3, 0, .2); chord(['F3', 'Ab3', 'C4'], ON, DUR - ON + .5, .2, 0, 1500)

def variants():
    if PART in ('QE', 'RE'):
        t0 = sh('S12'); OFF = AT['l2'] - .45
        chord(['D3', 'F3', 'A3', 'C4'], t0, OFF - t0 + .1, .2, 0, 1400)
        for k in range(int((OFF - (t0 + 1.2)) / .6)): put(heart(.8), t0 + 1.2 + k * max(.42, .65 - k * .04), .45, 0, .1)
        put(boom(.7, 1.4), OFF, .45, 0, .2)
    if PART == 'A':  # «Папа»: удар, низкие струны, бег-щипки
        t0 = sh('XA'); put(boom(.9, 2.0), t0 + .4, .55, 0, .3); put(drone(hz('C2'), SH_('XA'), 1.), t0 + .4, .5, 0, .3); chord(['C3', 'Eb3', 'Gb3', 'A3'], t0 + .4, SH_('XA') - .4, .2, 0, 1300)
        for k in range(8): put(heart(.9), AT['x1'] + D['x1'] + .1 + k * .45, .5, 0, .1)
        R_ = AT['x3'] + D['x3'] + .1; sneak(R_, end('XA'), 1.2); put(boom(.6, 1.0), end('XA') - .2, .45, 0, .2)
    if PART == 'B':  # «Малыш»: нежная колыбельная → стоп-удар → музыкальная шкатулка
        t0 = sh('XB'); comic(t0, AT['y2'] - .2, 100, .7); put(boom(.8, 1.4), AT['y2'] - .15, .5, 0, .2)
        for k, n in enumerate(['C6', 'E6', 'G6', 'E6', 'C6']): put(musicbox(hz(n)), AT['y3'] + .1 + k * .3, .32, .2, .6)
    if PART == 'C':  # «Обмен»: игривый щипковый бас + звонок + кокетливая челеста
        t0 = sh('XC'); comic(t0, end('XC'), 116, .8)
        for k, n in enumerate(['A5', 'C6', 'E6', 'A6']): put(celesta(hz(n)), AT['z3'] + k * .1, .25, .3, .6)
    if PART == 'D':  # мьюзик-бокс → две тени поворачиваются → обрыв в тишину
        t0 = sh('XD'); [put(musicbox(hz(n)), t0 + .4 + k * .45, .3, .2, .6) for k, n in enumerate(['A5', 'F5', 'C5', 'F5', 'A5', 'G5'])]; chord(['F3', 'A3', 'C4', 'E4'], t0, end('XD') - t0, .2, 0, 1600)
        put(riser(.5, .6), AT['wf1'] - .5, .3, 0, .2)
    if PART == 'E':
        t0 = sh('XE'); comic(t0 + .5, end('XE'), 120, .8); put(boom(.6, 1.0), AT['nn1'] - .1, .4, 0, .2)
    if PART == 'F':
        t0 = sh('XF'); chord(['F3', 'A3', 'C4', 'E4'], t0, 3.5, .22, 0, 1800); [put(celesta(hz(n)), t0 + .4 + k * .3, .2, .2, .6) for k, n in enumerate(['C6', 'A5', 'F5', 'A5', 'C6'])]
        comic(t0 + AT['lp2'] - t0 + D['lp2'] + .5, end('XF'), 126, .8)
    if PART == 'G':
        t0 = sh('XG'); put(boom(.9, 2.0), AT['dd1'] - .05, .55, 0, .3); put(drone(hz('C2'), SH_('XG'), 1.), t0 + .8, .5, 0, .3); chord(['C3', 'Eb3', 'Gb3', 'A3'], AT['dd1'], end('XG') - AT['dd1'], .2, 0, 1300)
        for k in range(6): put(heart(.9), AT['dd1'] + D['dd1'] + .3 + k * .45, .5, 0, .1)
    if PART == 'N':  # тёплый мьюзик-бокс → тени переглядываются: зловещий низ → заставка: челеста-мотив тени в миноре, удар на «NO SHADOWS»
        t0 = sh('XN'); [put(musicbox(hz(n)), t0 + .4 + k * .42, .3, .2, .6) for k, n in enumerate(['A5', 'F5', 'C5', 'F5', 'A5', 'G5', 'F5'])]; chord(['F3', 'A3', 'C4', 'E4'], t0, end('XN') - t0 - 1.0, .2, 0, 1600)
        put(drone(hz('D2'), 3.0, 1.), end('XN') - 1.8, .5, 0, .3); put(riser(1.0, .5), end('XN') - 1.0, .3, 0, .3)
        k0 = sh('KN'); [put(celesta(hz(n)), k0 + .3 + k * .28, .25, -.2, .6) for k, n in enumerate(['A5', 'G5', 'F5', 'E5', 'D5'])]; chord(['D3', 'F3', 'A3'], k0, DUR - k0, .2, 0, 1200)
        put(boom(.8, 1.6), AT['cw2'] + 1.2, .5, 0, .3); put(boom(.6, 1.0), AT['cw2'] + 2.0, .4, 0, .2)
    if PART == 'O':
        t0 = sh('XO'); put(bass(hz('E1'), 1.5), t0 + .6, .6, 0, .1); [put(kick(.9), t0 + .6 + k * .5, .35, 0, 0) for k in range(int((end('XO') - t0 - .6) / .5))]
        put(boom(.7, 1.2), AT['ex1'] - .05, .5, 0, .2); put(riser(1.0, .6), AT['sh1'] - .2, .3, 0, .3)
        k0 = sh('KO'); put(boom(1.0, 1.8), k0 + .1, .6, 0, .3); [put(snare(.9), k0 + .1 + k * .25, .3, 0, .1) for k in range(8)]
    if PART == 'P':
        t0 = sh('XP'); comic(t0, AT['mp1'] - .2, 104, .6); put(boom(.8, 1.6), AT['sp1'] - .05, .5, 0, .2); put(drone(hz('D2'), end('XP') - AT['sp1'] + 3, 1.), AT['sp1'], .5, 0, .3)
        for k in range(int((DUR - AT['sp1']) / .5)): put(tick(.6, 1700), AT['sp1'] + .6 + k * .5, .25, 0, .1)
    if PART in ('Q', 'R', 'QE', 'RE'):  # бас машины → тишина на двери → удар стоп-кадра → тяжёлый бит → тишина «Hold my hat» → бой (тайко-бит) → удар-стоп
        t0 = sh('XQ'); DO = AT['ms2'] + D['ms2'] + .25; BS = DO + .45; FZ0 = BS + 1.1; FZ1 = FZ0 + 1.3; SH = AT['lg1']; S2 = AT['sh3']
        put(drone(hz('D2'), DO - t0, 1.), t0, .35, 0, .3)
        k = 0
        while t0 + .4 + k * .48 < DO - .1:
            tt = t0 + .4 + k * .48; g = min(1, .35 + k * .12) * (.45 if any(AT[x] - .1 < tt < AT[x] + D[x] for x in ('mb1', 'sb1', 'ms2')) else 1); put(kick(1.0), tt, .5 * g, 0, 0); put(bass(hz('E1'), .4), tt, .45 * g, 0, .05); put(hat(.6), tt + .24, .14 * g, .3, 0); k += 1
        put(boom(.6, 1.0), AT['mb1'] - .05, .35, 0, .2)
        put(boom(.9, 1.6), BS, .45, 0, .3); put(riser(1.0, .6), BS + .1, .3, 0, .2)
        put(boom(1.3, 2.4), FZ0, .75, 0, .4); put(swell(1.2, .8), FZ0 + .1, .3, 0, .4)
        put(drone(hz('C2'), SH - FZ1, 1.), FZ1, .45, 0, .3); chord(['C3', 'Eb3', 'Gb3'], FZ1, SH - FZ1, .18, 0, 1100)
        k = 0
        while FZ1 + k * .6 < SH - .3:
            tt = FZ1 + k * .6; put(kick(1.0), tt, .45, 0, 0); put(hat(.7), tt + .3, .16, .3, 0)
            if k % 2: put(snare(.9), tt, .25, 0, .15)
            k += 1
        put(boom(.7, 1.2), AT['ex1'] - .05, .45, 0, .2); put(boom(.8, 1.4), AT['ex2'] - .05, .5, 0, .2); put(riser(1.4, .5), AT['ex2'] + .6, .25, 0, .2)
        put(riser(max(.6, S2 - SH - .3), .7), SH + .2, .3, 0, .3); put(boom(.8, 1.4), AT['ex4'] - .05, .45, 0, .2); put(boom(1.0, 2.0), S2 + .3, .6, 0, .3)
        k0 = sh('KQ'); A2 = AT['an2']; FZ = A2 + .1 + .5; M0 = AT['sh3'] + .25
        nw = cctrack('night-warrior.mp3', 0, DUR - M0 + .2); n = len(nw); fo = int(SR * 2.8); nw[n - fo:] *= np.linspace(1, 0, fo) ** 1.4; nw[:int(SR * .15)] *= np.linspace(0, 1, int(SR * .15))
        put(nw, M0, .5, 0, .05)   # «Night Warrior» — загружено пользователем (музыка игры)
        put(boom(1.2, 2.0), k0 + .05, .35, 0, .3); put(boom(1.6, 3.0), FZ, .55, 0, .5)
        return
    if PART in 'NOP': return
    c = ('K' if PART in 'DEFG' else 'C') + PART; t0 = sh(c)
    if PART == 'D': t0 += .6
    for k, (o, n) in enumerate([(0, 'A4'), (.5, 'C5'), (1.0, 'E5'), (1.5, 'D5'), (2.0, 'C5'), (2.6, 'B4'), (3.1, 'A4')]): put(musicbox(hz(n)), t0 + .2 + o, .3, .2, .6)
    chord(['A2', 'C3', 'E3'], t0, DUR - t0 + 1, .16, 0, 1200)

if PART in ('main', 'Q', 'R'): main_music()
if PART != 'main': variants()

# реверб и запись
ir_t = T(2.4); ir = rng.uniform(-1, 1, len(ir_t)) * np.exp(-ir_t * 2.4); ir = lp(ir, 5000); ir /= np.abs(ir).sum() ** .5 * 6
wet = fftconvolve(VERB, ir)[:len(L)]; wetR = fftconvolve(VERB, np.roll(ir, 300))[:len(L)]
out = np.stack([L + wet * .9, R + wetR * .9], 1)[:int(DUR * SR)]
out = out / (np.abs(out).max() + 1e-9) * .89
fade = int(.8 * SR); out[-fade:] *= np.linspace(1, 0, fade)[:, None]
import wave
with wave.open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(R0, 'music2.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes())
print('ok', round(out.shape[0] / SR, 2))
