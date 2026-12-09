# Звуковая дорожка v4 (комикс) по timeline.json: лоу-фай, голос, вход панелей, удары надписей, мемные звуки.
import json
import os
TL = json.load(open(os.environ.get('TLF', 'projects/clones/remotion/src/v4/timeline.json'))); A = 'projects/clones/assets/audio/'
L = {l['id']: l['t'] for l in TL['lines']}
def at(i, w): return next(x[1] for x in next(l for l in TL['lines'] if l['id'] == i)['words'] if str(x[0]).lower().startswith(w))
END = TL['end'] + .4
c = [{'t': 0, 'type': 'file', 'path': 'projects/clones/assets/music/lofi104.wav', 'dur': END, 'fin': .3, 'fout': 1.5, 'gain': .085},
     {'t': 0, 'type': 'file', 'path': os.environ.get('VOF', 'projects/clones/assets/vo/full.wav'), 'dur': END, 'gain': 1.0}]
def lib(t, i, g=.3): c.append({'t': round(t, 3), 'type': 'lib', 'id': i, 'gain': g})
def f(t, n, g=.4): c.append({'t': round(t, 3), 'type': 'file', 'path': A + n, 'gain': g})
# смена страницы — бумажный шорох
for k in list(L)[1:]: lib(L[k] - .03, 'swipe-medium-soft', .28)
# вход панелей
for t in [0, .26, .48]: lib(t, 'swipe-medium-firm', .26)
lib(at('hook', 'hermione'), 'zip-in-hard', .3); f(.48, 'syn_vineboom.wav', .42); lib(2.94, 'impact-deep-firm', .3)
lib(at('year3', 'year'), 'swipe-medium-soft', .25)
for i in range(3): lib(at('year3', 'every') + i * .15, 'pop-large-in', .22)
for i in range(3): lib(at('year3', 'same') + i * .08, 'tone-ding-high', .12)
f(at('ron', 'how') - .05, 'syn_vineboom.wav', .5)
lib(L['turner'] + .05, 'pop-large-bubble', .25); f(at('turner', 'nope'), 'syn_slide_down.wav', .35); lib(at('turner', 'nope'), 'notification-error-clear', .25)
lib(at('turner', 'time') - .3, 'bsb-cassette-rewind', .3); lib(at('turner', 'time'), 'shimmer-long-sparkle', .28)
lib(L['series'], 'pop-large-in', .25); lib(at('series', 'december'), 'notification-success-ding-ding', .25)
f(L['real'] - .05, 'cc0_scratch.wav', .4); lib(at('real', 'real'), 'impact-deep-firm', .25)
lib(L['china'], 'zip-in-hard', .3); lib(at('china', 'china'), 'mechanical-shutter-light', .2); lib(at('china', 'shanghai'), 'mechanical-shutter-light', .2); lib(at('china', 'mandarin') - .3, 'pop-large-bubble', .3)
for i in range(3): lib(L['months'] + .15 + i * .3, 'swipe-medium-firm', .22)
f(at('months', 'three'), 'syn_airhorn.wav', .3)
lib(L['award'], 'pop-large-in', .25); lib(at('award', 'streamer'), 'celebration-applause-big', .18); lib(at('award', 'indonesian') - .1, 'zip-in-medium', .25); lib(at('award', 'indonesian'), 'pop-large-bubble', .28)
_ow = next(l for l in TL['lines'] if l['id'] == 'obama')['words']; OB2 = _ow[[w[0].lower().strip('.') for w in _ow].index('films') + 1][1] - .2
lib(L['obama'], 'whoosh-fast-medium', .25); lib(at('obama', 'obama'), 'notification-success-ding-ding', .22); lib(at('obama', 'loves'), 'pop-large-bubble', .28); f(OB2, 'syn_vineboom.wav', .4)
lib(L['skinny'], 'swipe-medium-firm', .25); lib(at('skinny', 'polyjuice') - .1, 'props-splash', .3); f(at('skinny', 'polyjuice'), 'syn_slide_up.wav', .3)
f(L['pullup'], 'syn_slide_down.wav', .35); lib(at('pullup', 'pull') - .2, 'swipe-medium-firm', .25); lib(at('pullup', 'now'), 'swipe-medium-firm', .25); lib(at('pullup', 'mr'), 'celebration-applause-big', .15)
for i in range(9): lib(L['count'] + i * .2, 'pop-large-in', .18)
f(at('count', 'one'), 'syn_gong.wav', .35)
for w in ['clone', 'time', 'polyjuice']: lib(at('board', w) - .05, 'swipe-medium-firm', .25)
f(at('board', 'which'), 'syn_vineboom.wav', .45)
lib(L['nap'] + .2, 'foley-paper-slide', .3); lib(L['nap'] + .75, 'tone-ding-high', .15); lib(L['nap'] + .95, 'tone-ding-high', .15); lib(L['nap'] + 1.9, 'notification-failure-deflate', .25)
f(at('nap', 'nap'), 'cc0_snore.wav', .35)
for i, d in enumerate([0, .35, .7, 1.0]): lib(L['invent'] + d, 'pop-large-in', .22)
f(at('invent', 'clones'), 'syn_airhorn1.wav', .25)
lib(L['wants'], 'whoosh-fast-hard', .25); lib(at('wants', 'more'), 'shimmer-long-bright', .25)
lib(L['will'], 'swipe-medium-firm', .25); lib(at('will', 'magic'), 'impact-deep-firm', .25); lib(at('will', 'just'), 'impact-deep-hard', .35)
lib(L['cta'], 'swipe-medium-firm', .25); lib(at('cta', 'built') - .1, 'swipe-medium-firm', .25); f(at('cta', 'or'), 'syn_vineboom.wav', .35)
lib(L['cta'] + 1.8, 'notification-success-fanfare', .2); lib(at('cta', 'tell'), 'pop-large-bubble', .3)
json.dump(c, open('sfx7.json', 'w'), indent=0); print(len(c), END)
# v6 (тикток-монтаж): игровые вставки, скретч, звонок, флеш-монтаж
c = json.load(open('sfx7.json'))
c = [x for x in c if not (x.get('id') in ('celebration-applause-big',) and x['t'] > 30)]
def add(t, **k): c.append({'t': round(t, 3), **k})
m = at('china', 'mandarin') - .4; add(m, type='bloop', gain=.35)
for j in range(10): add(m + .1 + j * .06, type='tick', gain=.12)
w = L['will']; add(w, type='bloop', gain=.35); add(w + .05, type='lib', id='notification-success-fanfare', gain=.28)
add(at('hook', 'relax') - .05, type='file', path=A + 'cc0_scratch.wav', gain=.4)
add(L['obama'], type='lib', id='phone-ring-modern', gain=.22)
per = (at('count', 'one') - L['count']) / 13
for j in range(13): add(L['count'] + j * per, type='lib', id='mechanical-shutter-light', gain=.2)
add(at('board', 'which'), type='lib', id='whoosh-fast-medium', gain=.25)
for j in range(3): add(at('nap', 'need') + j * .12, type='lib', id='foley-paper-touch', gain=.25)
for d in [0, .3, .6, .9]: add(L['invent'] + d, type='lib', id='pop-large-in', gain=.22)
json.dump(c, open('sfx7.json', 'w'), indent=0); print('sfx7', len(c))
