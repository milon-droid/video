"""Позы v3 (утверждённый сценарий). Герой лицом к -Y; положить/поставить — дело kadr3.py. Проба: python3 aktyor.py <поза>"""
from pozy import *
def ukho(a, hy=0, hz=0, sd='L'): g = 1 if sd == 'L' else -1; a.turn('FK-Head', x=hy, y=5 * g, z=hz); a.uho(sd, pole=(.75 * g, .30, .75)); a.curl(sd, 9, 18)       # телефон лежит на ухе и щеке (aktyor.uho)
def noga(a, sd, p, r=0): b = a.B['IK-MSTR-Foot.' + sd]; a.move('IK-MSTR-Foot.' + sd, Vector(p) - b.matrix.translation); r and a.turn('IK-MSTR-Foot.' + sd, x=r)
def son(a, **f): a.turn('FK-Head', x=6, y=8); a.hand('R', (-.62, -.34, .74), (-.75, -.25, -.2), (.2, -.5, -.6), (-.6, .2, .6)); a.curl('R', 22, 8); a.hand('L', (.20, -.36, .74), (-.6, -.3, .3), (-.2, .6, -.8), (.8, .0, .6)); a.curl('L', 22, 5); a.face(**(dict(blink=1, open=.34, brow=-.1) | f))
def pol(a): ukho(a, -8, 6); a.hand('R', (-.62, -.18, 1.05), (-.7, -.5, .3), (0, -1, .1), (-.7, .3, .8)); a.curl('R', 12, 0); noga(a, 'L', (.20, -.62, .42), -95); noga(a, 'R', (-.24, -.50, .66), -120); a.face(wide=.7, open=.45, smile=.45, brow=.4, gz=-8)
def shchetka(a): ukho(a, 0, 10); a.hand('R', (-.20, -.50, 1.05), (.8, -.1, .45), (.3, .9, .2), (-.8, .0, .7)); a.curl('R', 62, 35); a.face(wide=.55, puff=.75, open=.16, brow=.55, gz=-12)
def dush(a): ukho(a, 0, -6); a.hand('R', (-.23, -.50, 1.16), (.15, 0, 1), (0, -1, 0), (-.8, .1, .8)); a.curl('R', 0, 0); a.face(wide=.6, sad=.35, open=.12, gz=9, brow=.3)
def beg(a): ukho(a, 6, 0); a.hand('R', (-.52, -.44, .98), (-.3, -1, .2), (.3, 0, -1), (-.8, .5, .6)); a.curl('R', 45, 15); noga(a, 'L', (.12, -.34, .20), 20); noga(a, 'R', (-.12, .36, .22), 40); a.face(wide=.7, open=.4)
def gotov(a): ukho(a, -4, -14, 'R'); a.hand('L', (-.06, -.60, .98), (-.05, -1, .1), (-.3, 0, -1), (.8, .2, .5)); a.curl('L', 50, 25); a.face(smile=.8, brow=.55, lid=.25, open=.3, gz=-6)
def shok(a): ukho(a, 6, 0); a.hand('R', (-.50, -.38, .92), (-.4, -1, .1), (.2, 0, -1), (-.8, .4, .6)); a.curl('R', 40, 20); a.face(wide=1, sad=.45, open=.22, brow=.5, gx=-7)
def kofe(a): a.turn('FK-Head', x=9, z=5); a.uho('R', pole=(-.8, .3, .9)); a.curl('R', 9, 18); a.hand('L', (.24, -.40, .98), (-.55, -.85, .05), (0, 0, 1), (.8, .3, .8)); a.curl('L', 6, 0); a.face(lid=.30, gx=11, brow=-.05)
POZY.update(son=('phil', son, ()), glaz=('phil', lambda a: son(a, blink=0, wide=1, open=.2, brow=.7, gz=8), ()), pol=('phil', pol, ()), shchetka=('phil', shchetka, ()), dush=('phil', dush, ('hair',)), beg=('phil', beg, ()), gotov=('phil', gotov, ()), shok=('phil', shok, ()), kofe=('rex', kofe, ()))
