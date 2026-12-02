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
# ---- раскладка по монтажу (v2) ----
E = lambda i: AT[i] + D[i]
HIT = E('h3') - .3
put(boom(1.2, 2.2), .02, .6, 0, .4); put(boom(.8, 1.2), .38, .4, 0, .3)                       # логотип SHADOW FIGHT
fight(.45, HIT - .05, .8, 140)
put(boom(1.4, 2.4), HIT, .75, 0, .4)
FZ = AT['an4'] - .05; fight(sh('B') + .05, FZ, 1.0, 156); put(boom(1.3, 2.4), FZ, .7, 0, .4)
put(drone(hz('C2'), end('L') - FZ - 1.2, .8), FZ + 1.2, .35, 0, .3); chord(['C3', 'Eb3', 'Gb3'], FZ + 1.2, end('L') - FZ - 1.2, .12, 0, 1100)
MK = E('l1') + .05; [put(pluck(hz(n), .5, .8), MK + k * .12, .3, .2, .3) for k, n in enumerate(['C5', 'E5', 'G5', 'C6'])]
put(riser(max(.6, sh('L2') - AT['l2']), .6), AT['l2'], .3, 0, .3)
OFF = E('l3') + .05; ON = AT['l4'] + D['l4'] * .6; FL = E('l6') + .25
put(boom(1.6, 3.0), ON, .8, 0, .5); chord(['C3', 'G3', 'C4', 'E4'], ON, FL - ON + .8, .2, 0, 2400); put(swell(1.2, .8), ON - 1.0, .3, 0, .4)
comic(sh('PX') + .1, end('PX'), 124, .9)
for k, n in enumerate(['C5', 'E5', 'G5', 'B5', 'C6', 'E6']): put(celesta(hz(n)), sh('N2') + .8 + k * .12, .22, .2 * (k % 2), .6)
chord(['C3', 'E3', 'G3', 'B3'], sh('N2') + .7, SHD['N2'], .14, 0, 1800)
comic(sh('D') + .2, end('D'), 108, .6)
comic(sh('TL'), end('TL'), 132, 1.0); [put(celesta(hz(n) * 2), sh('TL') + k * (60 / 132), .16, .2, .5) for k, n in enumerate(['C5', 'E5', 'G5', 'E5', 'F5', 'A5', 'C6', 'A5', 'G5', 'E5', 'D5', 'E5', 'C5', 'G4', 'C5', 'E5'])]
FLS = E('s2') + .1; love(sh('S') + .1, FLS, .8)
love(AT['s6'] + D['s6'] * .5, end('KS'), .9); put(swell(1.6, .8), sh('KS'), .35, 0, .5)
k0 = sh('K'); put(drone(hz('A1'), end('K') - k0, 1.), k0, .45, 0, .3); chord(['A2', 'C3', 'Eb3'], k0, end('K') - k0, .14, 0, 900)
for k in range(int(SHD['K'] / .8)): put(heart(1.0), k0 + .3 + k * .8, .35, 0, .1)
put(boom(1.3, 2.4), AT['k1'] - .05, .6, 0, .4)
p0 = sh('POST'); put(boom(1.6, 3.0), p0 + .7, .8, 0, .5); fight(p0 + .75, DUR, .8, 140)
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
