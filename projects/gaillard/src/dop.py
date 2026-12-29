"""Дополнительные кадры (не в ролике): титан у Шато-Гайара. SHOTS=src/dop.py film.py x1|x2|x3"""
import os; exec(open(os.path.join(os.path.dirname(os.path.abspath(os.environ['SHOTS'])), 'shots3.py')).read())
def big(x, y, z, k, r): T = titan_(('body',))['body']; T.location = (x, y, z); T.scale = (k,) * 3; T.rotation_euler = (0, 0, r); return T
@shot
def x1():                                                                          # титан 60 м стоит в Сене за замком
    day(.8, 8, 36); earth(1500); castle(); big(-58, -20, -4, 3.0, pi / 2 + .25)
    def step(t): cam((128, 26, 34), (-24, -4, 10), 27)
    return step, .5
@shot
def x2():                                                                          # войско и титан над замком
    sky('wasteland_clouds_puresky', .55, 60, 6, (.84, .94, 1.12)); sun(-150, 30, 3.0, (1, .92, .82), .06); earth(900); castle(); A_ = crowd(15, 7, 2.5, -104); lawn((8, -132), pi / 2 + .1, 3200); [(setattr(e, 'location', (x, y, Hz(0, -60) - 2)), setattr(e, 'rotation_euler', (-.1, 0, r))) for e, x, y, r in ((obych_('ulyb', 30), 11, -60, -.1), (obych_('kosm', 27), -13, -56, .1), (obych_('ded', 27), 24, -40, .1))]
    def step(t): A_.step(1); cam((7.2, -130, Hz(7.5, -131) + 2.4), (2, -84, 13), 25)
    return step, .75
@shot
def x3():                                                                          # закат, титаны идут по холму за Сеной
    dusk(); LIT[0] = .6; earth(1300); castle(); T_ = [(obych_(n, 46), x, y, r) for n, x, y, r in (('ulyb', -150, -34, .2), ('puz', -165, 12, .1), ('kosm', -178, -78, .4), ('ded', -205, -20, .2), ('dlin', -200, 40, 0))]; [(setattr(e, 'location', (x, y, -52)), setattr(e, 'rotation_euler', (0, 0, pi / 2 + r))) for e, x, y, r in T_]
    def step(t): cam((118, 60, 50), (-30, -6, 6), 28)
    return step, .55
