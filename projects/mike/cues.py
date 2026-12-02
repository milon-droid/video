# MIKE — звук по таймингу голоса (remotion/src/timeline.json) → cues.json; сведение: python3 tools/sfx.py projects/mike/cues.json -o projects/mike/render/sfx.wav --duration <end>
# Музыка: «Black Tea Rag» (decimnet, CC BY 4.0, OpenGameArt) — хонки-тонк регтайм; в мотеле музыка уходит, на фестивале возвращается.
import json, os
D = os.path.dirname(os.path.abspath(__file__)); R = 'projects/mike'
TL = json.load(open(f'{D}/remotion/src/timeline.json')); L = {l['id']: l for l in TL['lines']}
nw = lambda w: ''.join(c for c in str(w).lower() if c.isalnum() or c == "'")
def at(i, w, e=1, n=0):
  ws = [x for x in L[i]['words'] if nw(x[0]) == w] or [x for x in L[i]['words'] if nw(x[0]).startswith(w)]
  return ws[min(n, len(ws) - 1)][e]
T = lambda i: L[i]['t']; END = TL['end']
C = []
def lib(t, i, g=.4, **k): C.append({'t': round(t, 3), 'type': 'lib', 'id': i, 'gain': g, **k})
def mus(t, frm, dur, g, fin=.05, fout=.4): C.append({'t': round(t, 3), 'type': 'file', 'path': f'{R}/assets/music/black_tea_rag.mp3', 'from': frm, 'dur': round(dur, 3), 'fin': fin, 'fout': fout, 'gain': g})

C.append({'t': 0, 'type': 'file', 'path': f'{R}/vo/vo-full.wav', 'gain': 1.0, 'voice': True})
# музыка: до мотеля — регтайм; пауза в мотеле; фестиваль+финал — снова
mus(0, 0, T('s10') + .3, .2)
mus(T('s11') - .1, 30, END - T('s11') + .1, .22, fin=.3, fout=1.0)

# ХУК
lib(0, 'impact-deep-firm', .5); lib(.02, 'mechanical-shutter-heavy', .45)
lib(at('h1', 'no', 1) - .1, 'writing-eraser', .3)
lib(at('h1', 'no', 1) + .3, 'writing-eraser', .25, rate=1.2)
lib(at('h1', 'money', 1), 'money-register', .5); lib(at('h1', 'money', 1) + .05, 'money-coin-drop', .3)
# 1945 / топор
lib(T('s1') - .05, 'whoosh-medium-hard', .4)
for k in range(8): lib(T('s1') + .05 + k * .06, 'keyboard-letter-firm', .25, rate=.8)
lib(at('s1', 'colorado', 1), 'keyboard-return-firm', .3)
lib(at('s1', 'swings', 1) - .05, 'whoosh-fast-hard', .5)
lib(at('s1', 'misses', 1) - .02, 'oc-WEAPAxe_WoodCutAxe_OS_01', .6)
lib(at('s1', 'misses', 1) + .25, 'oc-BIRDFowl_Chicken_OS_01', .45)
lib(at('s1', 'misses', 1) + .2, 'impact-heavy-firm', .4)
# утро
lib(T('s2'), 'mechanical-shutter-light', .35)
for k in range(10): lib(T('s2') + .05 + k * .05, 'keyboard-letter-medium', .2, rate=.8)
lib(T('s2') + .9, 'oc-BIRDFowl_Chicken_OS_01', .25, rate=1.1)
lib(at('s2', 'looking', 1) + .15, 'pop-small-bubble', .35, rate=.8)
# рентген
lib(T('s3') - .05, 'digital-decrypt', .35)
lib(at('s3', 'brain', 1), 'money-card-tap', .3); lib(at('s3', 'ear', 1), 'money-card-tap', .3, rate=1.2); lib(at('s3', "that's", 1), 'money-card-tap', .3, rate=.85)
lib(at('s3', 'still', 1), 'digital-denied', .4)
# пипетка
lib(T('s4'), 'mechanical-shutter-light', .3)
for k in range(3): lib(at('s4', 'straight', 1) + .2 + k * .45, 'props-drip', .35)
# Юта
lib(T('s5'), 'mechanical-shutter-light', .3)
lib(at('s5', 'verdict', 1) - .05, 'foley-paper-slide', .45)
lib(at('s5', 'yep', 1) + .02, 'impact-heavy-firm', .5)
# LIFE: вспышки
for f in (.35, .7, 1.05, 1.5): lib(T('s6') + f, 'mechanical-shutter-heavy', .35)
lib(T('s6'), 'foley-paper-slide', .35)
# набережная
lib(T('s7'), 'celebration-applause-small', .18)
lib(at('s7', 'twenty', 1), 'appear-flip-slow', .45); lib(at('s7', 'twenty', 1) + .9, 'money-coin-drop', .4)
up, day = at('s7', 'up', 1), at('s7', 'day', 2)
for k in range(10): lib(up + k * (day - up) / 10, 'click-button-firm', .25)
lib(day, 'money-register', .45)
# бухгалтерия
lib(T('s8'), 'writing-eraser', .3, rate=.9); lib(at('s8', 'forty', 1), 'writing-eraser', .3, rate=1.1)
lib(at('s8', 'seventy', 1), 'money-register', .5); lib(at('s8', 'seventy', 1) + .1, 'celebration-confetti', .25)
lib(at('s8', 'for', 1), 'whoosh-fast-medium', .35); lib(at('s8', 'for', 1) + .25, 'foley-paper-slide', .35)
# весы, тур, письма, телефон
lib(T('s9') + .1, 'move-spring', .35, rate=.8)
for k in range(3): lib(at('s9', 'toured', 1) + k * .3, 'impact-light-firm', .4)
for k in range(3): lib(at('s9', 'fan', 1) + .3 + k * .25, 'impact-deep-soft', .4)
lib(at('s9', 'you', 1) + .1, 'notification-message-out-clear', .4)
lib(at('s9', 'read', 1) + .2, 'notification-failure-fall', .3)
# мотель
lib(T('s10') - .1, 'faller-2s-soft', .35)
lib(T('s10') + .1, 'bsb-ecg-60bpm', .3, dur=at('s10', 'choked', 1) - T('s10'))
lib(at('s10', 'choked', 1) + .1, 'bsb-ecg-flatline', .3, dur=1.4)
lib(at('s10', "they'd", 1), 'impact-deep-soft', .3)
# фестиваль
lib(T('s11'), 'celebration-confetti', .4); lib(T('s11') + .1, 'celebration-applause-big', .3)
for k, d in enumerate((0, .5)): lib(T('s11') + d, 'foley-paper-slide', .3)
for d in (0, .45): lib(at('s11', 'every', 1) + d, 'foley-paper-slide', .3)
lib(at('s11', 'seventeen', 1), 'money-register', .4)
# финал
lib(T('c1') - .05, 'impact-deep-firm', .45)
for k in range(4): lib(T('c1') + .3 + k * .28, 'click-button-firm', .35)
lib(at('c1', "what's", 1), 'cinematic-drum-big', .45)

C.sort(key=lambda c: c['t'])
json.dump(C, open(f'{D}/cues.json', 'w'), indent=0); print(len(C), 'cues, end', END)
