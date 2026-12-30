"""Округление на стыке 3D ↔ архив: недостающий соседний кадр = копия крайнего. python3 styki.py <папка кадров f4>"""
import json, os, shutil, sys
S = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/timeline.json'))['shot']; R = sys.argv[1]
for k, (a, b) in S.items():
    if k[:2] == 'f_': continue
    for q, e in (('f', 'jpg'),):
        for src, dst in ((round(b * 30), round(b * 30) + 1), (round(a * 30) + 1, round(a * 30))):
            s, d = (f'{R}/{q}/{x:05d}.{e}' for x in (src, dst))
            if os.path.exists(s) and not os.path.exists(d) and dst > 0: shutil.copy(s, d); print(k, dst, q)
