"""Движение героев: python3 dvizh.py <план…> -> $LIB/kesh/<план>_<phil|rex>.npz (вершины по ключевым кадрам, точки рук). Позы — функции времени."""
import sys, os, numpy as np, re
from math import sin, cos, pi, radians as D
import aktyor; from aktyor import *; from pozy import NOGI, POZY; from vremya import *
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a)))); bell = lambda c, w, x: sm(c - w, c, x) * (1 - sm(c, c + w, x)); mix = lambda a, b, k: a + (b - a) * k
def rot(p, who, t):                                              # рот под реплику: слоги разной величины
    o = 0
    for w, a, b, s in REP[p]:
        if w == who and a <= t <= b: n = sum(c in 'аеёиоуыэюяАЕЁИОУЫЭЮЯ' for c in s); T = min(b - a - .2, n * .24); u = (t - a) / T * n; o = max(o, (.16 + .84 * abs(sin(pi * u)) * (.62 + .38 * sin(int(u) * 2.4 + 1))) if u < n else 0)
    return max(o, 0) * 1.0
bl = lambda t, *c: max([bell(x, .10, t) for x in c] + [0])
def telo(a, hy, hz, op=0, **f):                                  # голова + телефон у уха (как leg в pozy)
    a.turn('FK-Head', x=hy + op * 2, z=hz); q = Matrix.Rotation(D(hz), 3, 'Z'); v = lambda *p: q @ Vector(p); a.hand('L', v(.27, -.06, 1.15), v(-.10, -.10, 1), v(-1, .1, 0), (.6, .35, .8)); a.curl('L', 28, 10); a.face(open=op, **f)
def prav(a, to, f, p, pole=(-.7, .1, .6), c=(25, 0)): a.hand('R', to, f, p, pole); a.curl('R', *c)
POK = ((-.27, -.32, .80), (.5, -.5, .2), (.2, .2, -1), (-.7, .2, .5))
def ruki(a, w=0): prav(a, (-.20 + .02 * w, -.42, 1.00 + .10 * w), (.25, -.6, .7 - .4 * w), (.3, -1, -.2), c=(50, 25))
def edet(a, t): o = rot('edet', 'F', t); k = sm(2.75, 3.2, t); telo(a, 38 + sin(t * 9) * .7, -20 - 5 * bell(1.9, .6, t), o, squint=.6 * (1 - k), brow=-.35 + .5 * bell(1.0, .3, t), gx=4, gz=8 * bell(.45, .3, t) - 4 * bell(2.95, .3, t), blink=bl(t, .7, 2.9), smile=.25 * k); ruki(a, .25 * sin(t * 2.4))
def krovat(a, t): g = 1 - sm(1.75, 1.95, t); w = sin(t * 5.2) * g; telo(a, 38 + g * sin(t * 40) * .8, -20 + 10 * w, .13 * g + .05 * g * sin(t * 44), puff=.75 * g, brow=.4 - .2 * w, gz=10 * w - 14 * bell(2.25, .35, t), gx=0, blink=bl(t, 1.95), smile=.3 * (1 - g)); ruki(a, w)
def chasy(a, t): w = sin((t + 2.6) * 5.2); telo(a, 38, -20 + 8 * w, .1, puff=.6, brow=.4); ruki(a, w)
def duma(a, t): k = sm(.35, .55, t); telo(a, 38 - 3 * k, -20, .10 * (1 - k), puff=.7 * (1 - k), brow=-.1 + .8 * k, wide=.6 * k, gz=k * (12 * sin((t - .5) * 6.2) if t > .55 else 0), blink=bl(t, .30, 1.75)); ruki(a, .15 * (1 - k))
def fen(a, t): i = sm(0, .22, t); o = max(rot('fen', 'F', t), .25 * i); telo(a, 38 + 2 * sin(t * 21) * i, -14 + 5 * sin(t * 5), o, lid=.35 * i, brow=.8 * i, smile=.6 * i, gz=4 * sin(t * 4)); prav(a, (mix(-.36, -.46, i) + .012 * sin(t * 13), -.36, mix(.98, 1.20, i) + .02 * sin(t * 9)), (.2, .2, 1), (1, .3, 0), (-.8, .2, .7), (60, 30))
def utka(a, t):
    u = sm(.75, 1.10, t); kr = bell(1.45, .13, t) + bell(1.85, .13, t); st = sm(2.6, 2.9, t); telo(a, 38 - 4 * u + 3 * kr, mix(-14, -8, u), .0, gx=6 * u, gz=mix(-6 * sin(t * 7) * sm(.1, .3, t), -8, u) * (1 - st) - 26 * 0 * st, brow=.6 * u + .3 * kr, wide=.7 * st, smile=-.1, blink=bl(t, .7, 2.75, 3.5) + .5 * kr); prav(a, (-.10, -.52 + .02 * kr, mix(.62, .98, u) - .02 * kr), (.7, -.1, .6), (.4, -.6, -.3), (-.7, .1, .7), (40 + 25 * kr, 25))
def dver(a, t): g = sm(1.35, 1.6, t) * (1 - sm(2.35, 2.55, t)); n = bell(1.0, .4, t); h = sm(2.45, 2.7, t); o = rot('dver', 'F', t); telo(a, 38 - 2 * g, mix(-22, -50, sm(1.2, 1.7, t) - .55 * h), o, wide=.55 * sm(.9, 1.2, t), gz=11 * g - 8 * n + 9 * bell(4.0, .25, t), sad=.45 * sm(1.0, 1.4, t) * (1 - h), brow=.4 * h, smile=.35 * h, blink=bl(t, .5, 2.42, 3.6)); prav(a, *POK)
def ten(a, t): telo(a, 32, -12 - 6 * sin(t * 1.1), rot('ten', 'F', t), gx=-10, brow=.4, blink=bl(t, .9, 2.4)); prav(a, *POK)
def drug(a, t): f = sm(3.75, 4.05, t); telo(a, 34 - 4 * f, -14 + 6 * bell(1.0, .8, t) + 4 * f, rot('drug', 'F', t), gx=-2, gz=3 * sin(t * 2.0) * (1 - f), brow=.3 + .6 * f, wide=.9 * f, sad=.3 * f, blink=bl(t, .25, 2.0, 3.72)); prav(a, *POK)
def povorot(a, t): k = sm(.35, 1.75, t); telo(a, 34, mix(-12, 80, k), rot('povorot', 'F', t), wide=.9 * (1 - .4 * sm(3.4, 3.9, t)), gz=mix(-8, 6, sm(.1, .6, t)), sad=.5, brow=.2, blink=bl(t, 2.05, 2.25)); u = sm(3.2, 3.6, t) * .0; prav(a, *POK)
def rex_drug(a, t): o = rot('drug', 'R', t); a.turn('FK-Head', x=6 + 3 * o, z=4 + 8 * sm(4.3, 4.7, t)); a.hand('R', (-.20, -.08, 1.38), (.10, -.10, 1), (1, .1, 0), (-.6, .3, .9)); a.curl('R', 28, 10); a.hand('L', (.27, -.06, .98), (-.6, -.5, -.5), (-.5, .7, 0), (.75, .35, 1.1)); a.curl('L', 25, 10); a.face(lid=.16, gx=8, open=o * .8, brow=.5 * sm(4.3, 4.6, t), blink=bl(t, 2.9, 4.2))
KTO = {k: [('phil', globals()[k])] for k in ORDER}; KTO['drug'].append(('rex', rex_drug))
def kesh(p, who, fn, B=[0]):
    a = Akt(who); base = {b.name: b.matrix_basis.copy() for b in a.B}; sk = NOGI if who == 'phil' else (); V, P, IX, last = [], [], [], None; col = {}
    a0 = {}
    for i in range(N[p]):
        for b in a.B: b.matrix_basis = base[b.name]
        a.K = {}; a.ey = None; fn(a, i / KEY); v, nm, pt = a.snyat(sk)
        if last is not None and np.abs(v - V[-1]).max() < .0012: IX.append(len(V) - 1); continue
        last = 1; V.append(v); P.append(pt); IX.append(len(V) - 1)
    np.savez(f'{LIB}/kesh/{p}_{who}.npz', v=np.array(V, 'f'), ix=np.array(IX), nm=np.array([f'{n}|{k}' for n, k in nm]), pt=np.array([repr(x) for x in P])); print('КЕШ', p, who, 'кадров', N[p], 'разных', len(V), flush=True)
if __name__ == '__main__':
    os.makedirs(LIB + '/kesh', exist_ok=True)
    for p in sys.argv[1:]: [kesh(p, w, f) for w, f in KTO[p]]
