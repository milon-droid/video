"""Планы «Побега». SHOTS=scen.py; шапка как у «Химэдзи»: люди и небо из Гайара, модели и помощники из mesto.py. Проба: himeji/src/t.sh → свой t.sh"""
_my = os.path.dirname(os.path.abspath(os.environ['SHOTS'])); _pr = _my + '/../../..'; _ga = _pr + '/gaillard/src'; _hi = _pr + '/himeji/src'
os.environ['SHOTS'] = _ga + '/shots3.py'; exec(open(_ga + '/shots3.py').read()); os.environ['SHOTS'] = _my + '/scen.py'
exec(open(_hi + '/tenshu.py').read()); exec(open(_hi + '/mesto.py').read()); exec(open(_hi + '/lyudi2.py').read()); SH.clear()
polar = lambda a, r, z, c=(0, 0): (c[0] + r * math.cos(a), c[1] + r * math.sin(a), z)
exec(open(_my + '/intro.py').read())
exec(open(_my + '/more.py').read()); NEBO = 'overcast_soil_puresky'
exec(open(_my + '/plany.py').read())
exec(open(_my + '/plany2.py').read())
exec(open(_my + '/plany3.py').read())
exec(open(_my + '/pustosh.py').read())
exec(open(_my + '/plany4.py').read())
exec(open(_my + '/stol.py').read())
exec(open(_my + '/plany5.py').read())
exec(open(_my + '/plany6.py').read())
exec(open(_my + '/plany7.py').read())
exec(open(_my + '/../../ekspress/src/lyudi_ek.py').read())
_M0 = Man; SRED = [0]                                                                # каменщики XIX века: рубаха и кепка вместо средневековых плащей; Анку остаётся в капюшоне
def Man(kind='robe', x=0, y=0, z=0, rz=0, tint=0, sc_=1., **p):
    if kind in ('robe', 'muzh', 'peas', 'star') and not SRED[0]: kind, tint = RAB[(tint if isinstance(tint, int) else int(abs(x) * 7)) % len(RAB)]
    return _M0(kind, x, y, z, rz, tint, sc_, **p)
_t5 = SH['t5']
def _t5n():
    SRED[0] = 1
    try: return _t5()
    finally: SRED[0] = 0
SH['t5'] = _t5n
