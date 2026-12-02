#!/usr/bin/env python3
"""Серия 3: длительности реплик (из wav, с учётом ускорения ролей) и тексты → three/src/ep3-durs.json, ep3-text.json"""
import json, os, wave
R = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(R, '..', '..')
cfg = json.load(open(os.path.join(P, 'vo', 'ep3v2-en.json')))
SPEED = {'narrator_en': 1.32}; DEF = 1.1
d, tx = {}, {}
for l in cfg['lines']:
    f = os.path.join(P, 'vo', 'ep3v2', l['id'] + '.wav'); tx[l['id']] = [l['role'], l['text']]
    if os.path.exists(f):
        with wave.open(f) as w: d[l['id']] = round(w.getnframes() / w.getframerate() / SPEED.get(l['role'], DEF) / l.get('tempo', 1), 3)
    else: d[l['id']] = round(.3 + .27 * len(l['text'].split()), 3)
json.dump(d, open(os.path.join(P, 'three', 'src', 'ep3-durs.json'), 'w'), indent=0)
json.dump(tx, open(os.path.join(P, 'three', 'src', 'ep3-text.json'), 'w'), indent=0, ensure_ascii=False)
print(len(d), 'реплик,', sum(os.path.exists(os.path.join(P, 'vo', 'ep3v2', k + '.wav')) for k in d), 'записано')
