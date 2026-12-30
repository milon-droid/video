"""Движение v3: python3 dvizh3.py <план…> -> $LIB/kesh3/<план>_<phil|rex>.npz (вершины, точки рук, матрица головы). Позы — функции времени поверх pozy3."""
import sys, os, math, numpy as np; from math import sin, cos, pi, radians as D
import aktyor; from aktyor import *; import pozy3 as Z; from vremya3 import *
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a)))); bell = lambda c, w, x: sm(c - w, c, x) * (1 - sm(c, c + w, x)); mix = lambda a, b, k: a + (b - a) * k; bl = lambda t, *c: max([bell(x, .11, t) for x in c] + [0])
def uh(a, hx, hz, sd='L', hy=5): g = 1 if sd == 'L' else -1; a.turn('FK-Head', x=hx, y=hy * g, z=hz); a.uho(sd, pole=(.75 * g, .30, .75)); a.curl(sd, 9, 18)
def hrap(a, t): b = sin((t - DUR['hrap']) * 2 * pi / 3.0); Z.son(a, open=.40 + .26 * b, puff=.55 * max(0, -b) ** 1.5, brow=-.15 + .22 * max(0, b))      # храп: на вдохе рот раскрывается, на выдохе щёки надуваются
def glaz(a, t): k = sm(1.00, 1.12, t) if DUR['glaz'] > 1.3 else sm(.7, .82, t); Z.son(a, blink=1 - k, wide=1.0 * k, open=mix(.40, .16, k), brow=mix(-.15, .75, k), sad=.12 * (1 - k), gx=0, gz=8 * k + 10 * k * sin((t - 1.1) * 9) * (t > 1.15))
def kom(a, t): o = rot('kom', 'F', t); Z.son(a, blink=bl(t, .05), wide=.9, open=.12 + .55 * o, brow=.7, sad=0, smile=.35 * o, gz=8 - 14 * sm(.2, .4, t))
def pol(a, t):
    o = rot('pol', 'F', t); u = min(1, t / .75); b = (1 - u) ** 2 * cos(t * 17); k = sm(.85, 1.0, t); uh(a, -8 + 5 * b, 6 + 4 * sin(t * 1.3)); a.hand('R', (-.62 + .03 * b, -.18 - .05 * b, 1.05), (-.7, -.5, .3), (0, -1, .1), (-.7, .3, .8)); a.curl('R', 12 + 14 * sm(.5, .9, t), 0); w = .05 * sin(t * 2.6)
    Z.noga(a, 'L', (.20 + .03 * b, -.62 + .10 * b, .42 + .12 * b + w), -95 + 22 * b); Z.noga(a, 'R', (-.24 - .03 * b, -.50 - .10 * b, .66 + .10 * b - w), -120 - 22 * b); a.face(wide=.7, open=.12 + .62 * o, smile=.15 + .35 * k, brow=.4 + .2 * o, gz=-8 + 16 * bell(1.5, .4, t), blink=max(1 - sm(.30, .5, t), bl(t, 1.6, 2.9)))
def shch(a, t): o = rot('shch', 'F', t); w = sin(t * 2 * pi * 2.6) * (1 - .8 * (o > .1)); uh(a, 1.5 * sin(t * 9), 10 + 3 * sin(t * 1.7)); a.hand('R', (-.20 + .030 * w, -.50, 1.05 + .010 * w), (.8, -.1, .45), (.3, .9, .2), (-.8, .0, .7)); a.curl('R', 62, 35); a.face(wide=.55, puff=.75 - .3 * o, open=.16 + .30 * o, brow=.55 + .25 * o, gz=-12 + 22 * bell(r3, .35, t), blink=bl(t, .9, 2.3))
def ruka_x(t):                                                   # ладонь-дворник: x по стеклу; после «А у меня солнце» замирает
    T = .92; s = math.ceil((a5 + .45) / T) * T; u = min(t, s); return -.145 - .135 * cos(2 * pi * u / T)      # замирает слева: лицо открыто
def dush(a, t): o = rot('dush', 'F', t); x = ruka_x(t); z = a5 + d['05r'] * .8; k = sm(z, z + .2, t); uh(a, 2 * o, -6 + 3 * sin(t * 1.5) * (1 - k)); a.hand('R', (x, -.50, 1.20 - .75 * (x + .145) ** 2), (.15 + 1.1 * (x + .145), 0, 1), (0, -1, 0), (-.8, .1, .8)); a.curl('R', 0, 0); a.face(wide=.5 + .5 * k, sad=.25, open=.10 + .60 * o, gz=9 * (1 - k) + 14 * bell(z + .5, .25, t), brow=.3 + .4 * k, blink=bl(t, .6, 2.0, 3.6, z + .75))
def kart(a, t): p = t * 2 * pi * 2.9; g = sin(p); uh(a, 6, 0); a.hand('R', (-.46, -.12 - .34 * g, .98 + .10 * abs(g)), (-.2, -1, .3), (.6, 0, -1), (-.8, .5, .6)); a.curl('R', 45, 15); Z.noga(a, 'L', (.12, -.05 - .36 * g, .10 + .20 * max(0, cos(p))), 24 * g); Z.noga(a, 'R', (-.12, -.05 + .36 * g, .10 + .20 * max(0, -cos(p))), -24 * g); a.face(wide=.7, open=.4)
def got(a, t): o = rot('got', 'F', t); j = sm(DUR['got'] - .28, DUR['got'] - .05, t); uh(a, -4 - 3 * o, -14 + 6 * j, 'R'); a.hand('L', (-.06 - .05 * j, -.60 + .10 * j, .98), (-.05, -1, .1), (-.3, 0, -1), (.8, .2, .5)); a.curl('L', 50, 25); a.face(smile=.8, brow=.55 + .3 * o, lid=.25, open=.10 + .55 * o, gz=-6, blink=bl(t, .1, DUR['got'] - .4))
def shok(a, t, u=0): uh(a, 6 - 2 * sm(.2, .8, u), 0); a.hand('R', (-.50, -.38, .92), (-.4, -1, .1), (.2, 0, -1), (-.8, .4, .6)); a.curl('R', 40, 20); a.face(wide=1, sad=.45 * sm(.1, .9, u) if u else .45, smile=.5 * (1 - sm(.1, .7, u)) if u else 0, open=.22, brow=.5, gx=-7, gz=12 * bell(1.05, .22, u), blink=bl(u, .35, .62, 1.38))
def dver(a, t): shok(a, t)
def lico(a, t): o = rot('lico', 'F', t); uh(a, 6 - 3 * o, 0); a.hand('R', (-.50, -.38, .92), (-.4, -1, .1), (.2, 0, -1), (-.8, .4, .6)); a.curl('R', 40, 20); a.face(wide=.8, sad=.30, open=.10 + .55 * o, brow=.45 + .35 * o, gx=-7, gz=16 * sin(min(1, t / .5) * 2 * pi), blink=bl(t, .28, DUR['lico'] - .3))
def rkomp(a, t): o = rot('rkom', 'R', t); e = REP['rkom'][0][1]; k = sm(e - .45, e - .2, t) * (1 - sm(e + d['09r'] + .05, e + d['09r'] + .35, t)); Z.rson(a, blink=1 - k, lid=.22, wide=.25 * k, open=.05 + .70 * o + .06 * max(0, sin(t * 2.6)) * (1 - k), smile=.25 + .35 * k, brow=.1 + .35 * k, gx=6)
def rexp(a, hx, hz, hy=0, **f): a.turn('FK-Head', x=hx, y=hy, z=hz); a.uho('R', pole=(-.8, .3, .9)); a.curl('R', 9, 18); a.hand('L', (.24, -.40, .98), (-.55, -.85, .05), (0, 0, 1), (.8, .3, .8)); a.curl('L', 6, 0); a.face(**f)
def rex_dver(a, t): o = rot('dver', 'R', t); rexp(a, 9 + 3 * o, 5, lid=.30, gx=11, brow=-.05 + .5 * sm(1.3, 1.6, t), open=.75 * o, blink=bl(t, .95, 1.55))
def rex_zakr(a, t): rexp(a, 9, 5 + 8 * sm(.3, 1.2, t), lid=.36, gx=11, gz=-6 * sm(.3, 1., t), brow=.45, blink=bl(t, .25))
def rex_glazok(a, t): e = DUR['glazok']; k = sm(e - 1.5, e - .7, t); rexp(a, 9 - 5 * k, 5, 9 * sm(.45 + d['08p'] * .55, .45 + d['08p'] * .8, t), lid=.30 - .3 * k, wide=.5 * k, gx=11 - 7 * k, brow=.2 + .5 * k, blink=bl(t, .35, 1.4, e - .55))
KTO = {k: [('phil', globals()[k])] for k in 'hrap glaz kom pol shch dush kart got lico'.split()}; KTO['dver'] = [('phil', dver)]; KTO['rkom'] = [('rex', rkomp)]
def kesh(p, who, fn):
    a = Akt(who); base = {b.name: b.matrix_basis.copy() for b in a.B}; sk = ('hair',) if p == 'dush' else (); V, P, IX = [], [], []; a.UH = {}
    for i in range(N[p]):
        for b in a.B: b.matrix_basis = base[b.name]
        a.K = {}; a.ey = None; fn(a, i / KEY); v, nm, pt = a.snyat(sk)
        if V and np.abs(v - V[-1]).max() < .0010: IX.append(len(V) - 1); continue
        V.append(v); P.append(pt); IX.append(len(V) - 1)
    np.savez(f'{LIB}/kesh3/{p}_{who}.npz', v=np.array(V, 'f'), ix=np.array(IX), nm=np.array([f'{n}|{k}' for n, k in nm]), pt=np.array([repr(x) for x in P])); print('КЕШ', p, who, 'кадров', N[p], 'разных', len(V), flush=True)
if __name__ == '__main__':
    os.makedirs(LIB + '/kesh3', exist_ok=True)
    for q in sys.argv[1:]: p, _, w = q.partition(':'); [kesh(p, x, f) for x, f in KTO[p] if not w or w == x]
