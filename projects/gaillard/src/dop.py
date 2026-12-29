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
    sky('wasteland_clouds_puresky', .55, 60, 6, (.84, .94, 1.12)); sun(-150, 30, 3.0, (1, .92, .82), .06); earth(900); castle(); A_ = crowd(15, 7, 2.5, -104); lawn((8, -132), pi / 2 + .1, 3200); big(15, 40, 2, 3.4, 0)
    def step(t): A_.step(1); cam((7.2, -130, Hz(7.5, -131) + 2.4), (2, -84, 13), 25)
    return step, .75
@shot
def x3():                                                                          # закат, титаны идут по холму за Сеной
    dusk(); LIT[0] = .6; earth(1300); castle(); big(-150, -40, -20, 3.0, pi / 2 + .3); big(-190, 30, -20, 3.0, pi / 2 - .1); big(-215, -95, -20, 3.0, pi / 2 + .5)
    def step(t): cam((118, 60, 50), (-30, -6, 6), 28)
    return step, .55
