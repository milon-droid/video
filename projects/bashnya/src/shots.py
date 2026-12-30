"""«Перевезти Эйфелеву башню в Алматы за 60 дней». Башня собрана из балок (bash.py), одна сетка на оригинал и на копию 1:16. Метры."""
_P = os.path.dirname(os.environ['SHOTS']) + '/../../postroim/src'
exec(open(_P + '/shots.py').read().split('\nHERE =')[0])
HERE = os.path.dirname(os.environ['SHOTS'])
H = Hz = lambda x, y: 0.
import sys
for _q in list(sys.modules.values()):
    if getattr(_q, "__file__", None) and str(_q.__file__).endswith('yurta/src/lib.py'): _q.H = H
_t = open(_P + '/shary.py').read(); exec(_t[_t.index('def trava'):_t.index('def ploshadka')])
exec(open(HERE + '/bash.py').read()); exec(open(HERE + '/gorod.py').read()); exec(open(HERE + '/pomosh.py').read()); exec(open(HERE + '/almaty.py').read()); exec(open(HERE + '/zhizn.py').read().replace('d.clip_end', 'd.clip_end')); exec(open(HERE + '/plany.py').read()); exec(open(HERE + '/plany2.py').read()); exec(open(HERE + '/plany3.py').read()); exec(open(HERE + '/plany4.py').read())

_c0 = cam
def cam(*a, **k): r = _c0(*a, **k); CAM[0].data.clip_end = 60000; return r
if os.environ.get('IKON'): exec(open(HERE + '/ikon3d.py').read())
