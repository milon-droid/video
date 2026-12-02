#!/usr/bin/env python3
"""Музыка серии 3 «Without Them» — свой синтез (инструменты из ../score.py), привязка к монтажу ep3-lines.js.
Пауза-«лифтовая» музыка под чтение комментов (глухая, как из меню паузы) → бой: тяжёлый бит 140 → тишина и сердце при нокдауне →
подъём BRAD SLAYER → удар K.O. → комичный щипковый на улице → нежная челеста → тема любви на крыше (пиано + челеста + пад).
python3 score3.py music3.wav"""
import sys, os, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
R0 = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, R0)
from timing import load
TM = load(); ST, AT, D = TM['starts'], TM['at'], TM['durs']; DUR = TM['total']
SR = 44100
src = open(os.path.join(R0, '..', 'score.py')).read()
blk = src[src.index('NOTES = '):src.index('# ===== A.')]
blk = blk[:blk.index('def put(')] + blk[blk.index('def env('):]
L = np.zeros(int(SR * (DUR + 4))); R = np.zeros_like(L); VERB = np.zeros_like(L); MUF = np.zeros_like(L)
rng = np.random.default_rng(13)
exec(blk)
def put(sig, t, gain=1., pan=0., verb=.2, muf=False):
    i = int(t * SR)
    if i >= len(L) or i < 0: return
    j = min(len(L), i + len(sig)); s = sig[:j - i] * gain
    if muf: MUF[i:j] += s; return
    L[i:j] += s * np.sqrt((1 - pan) / 2) * 1.41; R[i:j] += s * np.sqrt((1 + pan) / 2) * 1.41; VERB[i:j] += s * verb
sh = lambda k: ST[k]; SHD = dict(TM['shots']); end = lambda k: ST[k] + SHD[k]
def chord(ns, t, d, g=.25, pan=0, cut=1600): put(pad([hz(n) for n in ns], d, .4, .8, cut), t, g, pan, .5)
def busy(t, w=.15): return any(AT[x] - w < t < AT[x] + D[x] for x in AT)
# ---- пауза: лаунж-«лифт» (глухо, как из меню паузы) ----
def elevator(t0, t1, v=1.):
    b = 60 / 96; i = 0; t = t0
    PR = [('F2', ['A3', 'C4', 'E4']), ('D2', ['F3', 'A3', 'C4']), ('G2', ['F3', 'B3', 'D4']), ('C2', ['E3', 'G3', 'Bb3'])]
    MEL = ['C5', 'A4', 'F4', 'G4', 'A4', 'C5', 'D5', 'C5', 'A4', 'G4', 'F4', 'E4', 'F4', 'G4', 'A4', 'G4']
    while t < t1 - .1:
        root, ch = PR[(i // 4) % 4]; beat = i % 4
        put(bass(hz(root) * (1.5 if beat == 2 else 1), b * .9), t, .5 * v, muf=True)
        if beat in (1, 3): [put(piano(hz(n), 1.0, .5), t, .16 * v, muf=True) for n in ch]
        put(brush(.4), t, .2 * v, muf=True); put(celesta(hz(MEL[i % 16])), t, .13 * v, muf=True)
        i += 1; t += b
# ---- бой ----
def fight(t0, t1, v=1., bpm=140):
    b = 60 / bpm; i = 0; t = t0; RIFF = ['E2', 'E2', 'G2', 'E2', 'A2', 'G2', 'D2', 'B1']
    while t < t1 - .05:
        g = v * (.55 if busy(t) else 1)
        put(kick(1.0), t, .55 * g, 0, 0); put(hat(.7), t + b * .5, .16 * g, .3, 0)
        if i % 2: put(snare(1.0), t, .32 * g, 0, .12)
        put(bass(hz(RIFF[i % 8]), b * .85), t, .5 * g, -.1, .03); put(bass(hz(RIFF[i % 8]) * 2, b * .4), t + b * .5, .18 * g, .1, .03)
        if i % 8 == 0: chord(['E3', 'G3', 'B3'], t, b * 8, .1 * v, 0, 1400)
        i += 1; t += b
def comic(t0, t1, bpm=118, v=1.):
    b = 60 / bpm; PROG = [('F2', ['F3', 'A3', 'C4']), ('D2', ['D3', 'F3', 'A3']), ('Bb1', ['Bb2', 'D3', 'F3']), ('C2', ['C3', 'E3', 'G3'])]; i = 0; t = t0
    while t < t1 - .2:
        root, ch = PROG[(i // 4) % 4]; beat = i % 4
        put(bass(hz(root) * (1.5 if beat == 2 else 1), b * .9), t, .5 * v, 0, .05)
        if beat in (1, 3): [put(pluck(hz(n), .25, .7), t + b * .5, .15 * v, .25 - k * .2, .1) for k, n in enumerate(ch)]
        put(brush(.5), t, .22 * v, .3, .05); i += 1; t += b
def love(t0, t1, v=1.):
    b = 60 / 72; PR = [['F2', 'C3', 'A3', 'C4', 'F4'], ['D2', 'A2', 'F3', 'A3', 'D4'], ['Bb1', 'F2', 'D3', 'F3', 'Bb3'], ['C2', 'G2', 'E3', 'G3', 'C4']]
    MEL = [('A4', 2), ('G4', 1), ('F4', 1), ('A4', 2), ('C5', 2), ('D5', 3), ('C5', 1), ('A4', 2), ('G4', 2), ('F4', 4)]
    t = t0; k = 0
    while t < t1 - .2:
        ch = PR[k % 4]; [put(piano(hz(n), b * 4.2, .5), t + j * b * .5, .14 * v, -.3 + j * .15, .45) for j, n in enumerate(ch)]
        chord(ch[2:], t, b * 4, .08 * v, 0, 1500); k += 1; t += b * 4
    t = t0 + b * 4
    for n, d in MEL * 2:
        if t > t1 - .5: break
        put(celesta(hz(n) * 2, 1.8), t, .2 * v, .2, .6); t += b * d * .5
# ---- раскладка по монтажу ----
put(boom(1.0, 2.0), .02, .5, 0, .4)                                # удар стоп-кадра
elevator(sh('O2') + .3, end('CT') - .1, 1.0)
put(boom(.7, 1.2), AT['w2'] + D['w2'] - .5, .35, 0, .2)           # «NINE.»
for k, (o, n) in enumerate([(0, 'C5'), (.18, 'E5'), (.36, 'G5'), (.6, 'C6')]): put(celesta(hz(n)), sh('KT') + .05 + o, .22, .2, .5)   # котик
put(riser(.7, .6), sh('F1') - .7, .3, 0, .2)
fight(sh('F1') + .05, sh('F5') + .55, 1.0)
put(boom(1.3, 2.6), sh('F5') + .55, .7, 0, .4)                    # нокдаун → тишина, сердце
for k in range(int((end('F5') - sh('F5') - .9) / .75) + 3): put(heart(1.0), sh('F5') + 1.0 + k * .75, .5, 0, .1)
ON = AT['f14'] + D['f14']; put(riser(max(.8, ON - sh('F6')), .7), sh('F6') + .2, .3, 0, .3)
chord(['E3', 'G#3', 'B3', 'E4'], ON, AT['f17'] + D['f17'] - ON + .2, .16, 0, 2200); put(drone(hz('E2'), AT['f17'] + D['f17'] - ON, .8), ON, .3, 0, .3)
fight(ON + .1, AT['f17'] - .05, .7, 150)
KO = AT['f17'] + D['f17'] + .15; put(boom(1.6, 3.0), KO, .8, 0, .5); put(swell(1.4, .7), KO + .3, .3, 0, .5)
comic(sh('N1') + .2, end('N1'), 118, .9)
for k, n in enumerate(['C5', 'E5', 'G5', 'B5', 'C6', 'E6']): put(celesta(hz(n)), sh('N2') + .8 + k * .12, .22, .2 * (k % 2), .6)
chord(['C3', 'E3', 'G3', 'B3'], sh('N2') + .7, SHD['N2'], .14, 0, 1800)
love(sh('R1') + .3, DUR, .9)
put(boom(.6, 2.0), AT['r1'] + .1, .25, 0, .3)                    # щелчок-темнота
put(swell(1.6, .8), sh('R2') + .9, .3, 0, .5); put(swell(1.6, .8), sh('R3') + 1.5, .3, 0, .5)
# глухое «из меню паузы»: низкие частоты, без верха
MUF = lp(MUF, 900, 4) * 1.3; L += MUF; R += MUF; VERB += MUF * .1
ir_t = T(2.4); ir = rng.uniform(-1, 1, len(ir_t)) * np.exp(-ir_t * 2.4); ir = lp(ir, 5000); ir /= np.abs(ir).sum() ** .5 * 6
wet = fftconvolve(VERB, ir)[:len(L)]; wetR = fftconvolve(VERB, np.roll(ir, 300))[:len(L)]
out = np.stack([L + wet * .9, R + wetR * .9], 1)[:int(DUR * SR)]
out = out / (np.abs(out).max() + 1e-9) * .89
fade = int(1.5 * SR); out[-fade:] *= np.linspace(1, 0, fade)[:, None]
import wave
with wave.open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(R0, 'music3.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes())
print('ok', round(out.shape[0] / SR, 2))
