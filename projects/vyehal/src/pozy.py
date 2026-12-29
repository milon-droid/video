"""Позы актёров. Герой стоит лицом к -Y, метры, его правая рука — на -X. Наклон лёжа делает комната (room.py)."""
from math import radians as D
from mathutils import Matrix, Vector
NOGI = ('pants', 'flippers', 'fray')
def leg(a, hy=38, hz=-14, **f):                                    # рыжий в кровати: телефон у дальнего (левого) уха, голова поднята от подушки
    a.turn('FK-Head', x=hy, z=hz); q = Matrix.Rotation(D(hz), 3, 'Z'); v = lambda *p: q @ Vector(p); a.hand('L', v(.27, -.06, 1.15), v(-.10, -.10, 1), v(-1, .1, 0), (.6, .35, .8)); a.curl('L', 28, 10); a.face(**f)
def pokoy(a): a.hand('R', (-.27, -.32, .80), (.5, -.5, .2), (.2, .2, -1), (-.7, .2, .5)); a.curl('R', 25)
def rul(a, **f): leg(a, **f); a.hand('R', (-.20, -.42, 1.00), (.25, -.6, .7), (.3, -1, -.2), (-.7, .1, .6)); a.curl('R', 50, 25)
def utka(a): leg(a, hz=-10, gx=6, gz=-8, brow=.6, smile=-.1); a.hand('R', (-.10, -.52, .98), (.7, -.1, .6), (.4, -.6, -.3), (-.7, .1, .7)); a.curl('R', 40, 25)
def fen(a): leg(a, blink=.55, brow=.8, open=.55, smile=.5); a.hand('R', (-.46, -.36, 1.20), (.2, .2, 1), (1, .3, 0), (-.8, .2, .7)); a.curl('R', 60, 30)
def dver(a): leg(a, hz=-52, hy=36, wide=.6, gz=11, sad=.5); pokoy(a)
def eho(a): leg(a, hz=-12, hy=26, gx=-12, sad=.2, brow=.5); pokoy(a)
def vidit(a): leg(a, hz=82, hy=30, wide=1, gz=6); pokoy(a)
def drug(a):
    a.turn('FK-Head', x=6, z=4); a.hand('R', (-.20, -.08, 1.38), (.10, -.10, 1), (1, .1, 0), (-.6, .3, .9)); a.curl('R', 28, 10); a.hand('L', (.27, -.06, .98), (-.6, -.5, -.5), (-.5, .7, 0), (.75, .35, 1.1)); a.curl('L', 25, 10); a.face(lid=.16, gx=8)
POZY = dict(rul=('phil', lambda a: rul(a, hz=-20, squint=.6, brow=-.35, gx=4), NOGI), brr=('phil', lambda a: rul(a, hz=-20, puff=.7, open=.12, brow=.4, gz=10), NOGI), utka=('phil', utka, NOGI), fen=('phil', fen, NOGI), dver=('phil', dver, NOGI), eho=('phil', eho, NOGI), vidit=('phil', vidit, NOGI), drug=('rex', drug, ()))

POZY.update(t0=('phil', lambda a: None, NOGI), t1=('phil', lambda a: a.face(wide=.6), NOGI), t2=('phil', lambda a: a.turn('FK-Head', x=30, z=-30), NOGI), t3=('phil', lambda a: (a.turn('FK-Head', x=30, z=-30), a.face(wide=.6, gz=20)), NOGI), t4=('rex', lambda a: a.face(lid=.16, gx=8), ()))
