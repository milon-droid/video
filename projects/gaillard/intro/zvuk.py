"""Звук и сборка вариантов интро: python3 zvuk.py <папка с кадрами a b v g d> <куда> — каждый стук совпадает с падением на экране"""
import json, os, subprocess, sys
import numpy as np
S, O = sys.argv[1:3]; H = os.path.dirname(os.path.abspath(__file__)); RT = H + '/../../..'; s_ = open(H + '/../src/audio.py').read(); SR = 48000; P = H + '/..'
I_ = json.load(open(RT + '/assets/sfx-library/index.json')); I_ = I_ if isinstance(I_, list) else I_.get('sounds', list(I_.values())); PATH = {x['id']: x.get('path') or x.get('file') for x in I_}; exec(s_[s_.index('def load('):s_.index('fx, mu, vo')]); body = s_[s_.index('def put('):s_.index('def bed(')]
HV, MD, DP, LT = 'impact-heavy-firm', 'impact-medium-firm', 'impact-deep-firm', 'impact-light-hard'; POP = 'pop-large-bubble'; TH = 'cinematic-thunder-big'; NX = 'notification-success-chime'
V = {'a': (3.2, [(POP, .06, .06, 1.), (DP, .30, .06, 1.1), (POP, .56, .06, 1.1), (MD, .72, .05, 1.), (POP, 1.06, .06, 1.2), (DP, 1.24, .07, .9), (POP, 1.56, .06, 1.3), (POP, 1.66, .05, 1.5), (POP, 1.76, .05, 1.7), (HV, 2.20, .10, .9), (HV, 2.52, .12, .75), (NX, 2.62, .035, 1.)]),
     'b': (2.8, [(q, a + .11 * i, l, sp) for a, w in ((.35, ((DP, .10, 1.2), (HV, .10, .9), (POP, .07, .8))), (.85, (('cinematic-metal-big', .07, 1.3), ('foley-glass-touch', .07, 1.), (MD, .09, 1.))), (1.35, ((HV, .11, 1.), ('impact-wood-firm' if 'impact-wood-firm' in PATH else MD, .10, .9), (HV, .13, .7)))) for i, (q, l, sp) in enumerate(w)] + [(TH, 1.57, .06, 1.)]),
     'v': (2.6, [(LT, .30 + 1.25 * (i / 26) ** .8, .022 + .001 * i, 1. + .02 * i) for i in range(26)] + [(HV, 1.62, .12, .8), (NX, 1.72, .04, 1.)]),
     'g': (2.9, [('foley-fabric-slide', .02, .05, 1.), ('faller-1s-strong', .30, .035, 1.6), ('foley-glass-touch', .70, .06, .8), (HV, 1.12, .14, .7), (TH, 1.12, .07, 1.), (MD, 1.40, .08, 1.), (HV, 1.80, .12, .85)]),
     'd': (2.8, [('writing-pencil-draw', .0, .06, 1.2), ('writing-scribble', .60, .05, 1.2), ('writing-pencil-tick', .92, .05, 1.), ('writing-scribble', 1.10, .05, 1.3), ('writing-pencil-tick', 1.42, .05, 1.), ('writing-scribble', 1.60, .05, 1.4), (MD, 1.92, .10, 1.), (HV, 2.12, .13, .85)])}
os.makedirs(O, exist_ok=True)
for k, (D, Z) in V.items():
    if len(sys.argv) > 3 and k not in sys.argv[3]: continue
    N = int((D + .5) * SR); g = dict(globals()); g['N'] = N; g['fx'] = np.zeros((N, 2), 'f4'); exec(body, g)
    for i, t, l, sp in Z: g['sfx'](i, t, l, d=min(1.4, D + .4 - t), sp=sp)
    m = load(f'{P}/assets/mus/Strength_of_the_Titans.mp3', 8, D + .5); x = g['fx'] + g['fade'](m, .05, .5) * (.028 / lufs(m)); x = np.tanh(x * 2.6) * .8; x.astype('f4').tofile(f'{O}/{k}.f32')
    n = len([f for f in os.listdir(f'{S}/{k}') if f.endswith('.png')]); r = n / D if n < D * 28 else 30
    subprocess.run(f'ffmpeg -v error -y -framerate {r} -i {S}/{k}/%04d.png -f f32le -ar 48000 -ac 2 -i {O}/{k}.f32 -vf "fps=30,tpad=stop_mode=clone:stop_duration=0.5,scale=540:960,eq=contrast=1.04:saturation=1.05" -c:v libx264 -crf 20 -preset slow -pix_fmt yuv420p -c:a aac -b:a 160k -t {D + .5} -movflags +faststart {O}/{k}.mp4', shell=True, check=True); os.remove(f'{O}/{k}.f32'); print(k, n, 'кадров', round(float(np.abs(x).max()), 2))
