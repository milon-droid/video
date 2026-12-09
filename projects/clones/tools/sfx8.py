# v7 «Глубина+»: звук v6 (sfx7) + удар-вжух на склейках внутри фраз, ответ на звонок, тиканье часов, конфетти.
import json, subprocess, sys
import os
subprocess.run([sys.executable, 'projects/clones/tools/sfx7.py'], check=True, capture_output=True)
TL = json.load(open(os.environ.get('TLF', 'projects/clones/remotion/src/v4/timeline.json')))
L = {l['id']: l['t'] for l in TL['lines']}
def at(i, w): return next(x[1] for x in next(l for l in TL['lines'] if l['id'] == i)['words'] if str(x[0]).lower().startswith(w))
c = json.load(open('sfx7.json'))
def add(t, **k): c.append({'t': round(t, 3), **k})
for t in [at('hook', 'hermione'), at('turner', 'time') - .1, at('china', 'mandarin') - .3, at('award', 'indonesian') - .2, at('pullup', 'now'), at('count', 'one'), at('will', 'just')]:
    add(t - .02, type='lib', id='whoosh-fast-hard', gain=.22)
add(L['obama'] + 1, type='lib', id='pop-large-bubble', gain=.3)
for j in range(8): add(at('turner', 'time') + j * .15, type='tick', gain=.1)
add(at('will', 'just') + .4, type='bloop', gain=.3)
# 13 стран: кусок песни «World Cup» (пользователь: «пусть заглушат»)
add(L['count'] - .1, type='file', path='projects/clones/assets/audio/worldcup_hook.wav', dur=2.45, fin=.08, fout=.35, gain=.32)
# v7b: живой звук клипов в паузах (голос клипа — как голос: глушит музыку)
for g in TL.get('gaps', []):
    add(g['t'], type='file', path=f"projects/clones/assets/audio/clones-{g['id']}.wav", dur=g['dur'], fin=.04, fout=.15, gain=.9, voice=True)
    add(g['t'] - .03, type='lib', id='whoosh-fast-medium', gain=.18)
out = os.environ.get('OUT', 'sfx8.json'); json.dump(c, open(out, 'w'), indent=0); print(out, len(c))
