"""Варианты «Стройкино» для выбора: голос + тот же фон + звуки съёмочной площадки → mp3. python3 mk.py <папка>"""
import sys, os, json, subprocess; import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); RT = H + '/../../..'; SR = 48000; OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
X = json.load(open(RT + '/assets/sfx-library/index.json')); X = X if isinstance(X, list) else X.get('sounds', list(X.values())); PATH = {x['id']: x.get('path') or x.get('file') for x in X}
def load(f, ss=0, d=None, sp=1.):
    f = next(q for q in (f, RT + '/' + f, RT + '/assets/sfx-library/' + f) if os.path.exists(q))
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(ss)] + (['-t', str(d)] if d else []) + ['-i', f, '-af', f'aresample=48000,asetrate={int(48000 * sp)},aresample=48000', '-ac', '2', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').reshape(-1, 2).copy()
def lv(x): e = np.sqrt((x ** 2).mean(1)); w = min(2400, len(e)); return max(np.percentile(e[:len(e) // w * w].reshape(-1, w).max(1), 90), 1e-5)
def var(n, G, F=(), dl=3.2, fon=.034, f0=0., mu=True):
    y = np.zeros((int(dl * SR), 2), 'f4')
    def put(x, t, g): i = int(t * SR); m = min(len(x), len(y) - i); y[i:i + m] += x[:m] * g / lv(x)
    if mu: q = load(f'{H}/../pobeg/assets/mus/Folk_Round.mp3', 40, dl - f0); k = np.ones(len(q)); m = SR // 2; k[-m:] = np.linspace(1, 0, m); k[:2400] = np.linspace(0, 1, 2400); put(q * k[:, None], f0, fon * 1.5)
    for f, t, g, *a in G: put(load(f'{H}/vo/z{f}.wav', *(a or ())), t, .17 * g)
    for f, t, g, *a in F: put(load(PATH[f], *(a or ())), t, g)
    open('/dev/null'); p = f'{OUT}/{n}.mp3'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-15:TP=-1.5,aresample=48000', '-b:a', '160k', p], input=y.tobytes(), check=True); print(n, dl)
hl = lambda t, g=.26: [('click-clap-firm', t, g, 0, None, .8), ('impact-light-hard', t, g * .8, 0, None, .7)]          # хлопушка
if __name__ == '__main__':
    var('1', [('1', .15, 1)], hl(2.62), 3.6)
    var('2', [('2', .35, 1.05)], [('cinematic-drum-massive', .15, .09), ('reverse-whoosh-medium-strong', 0, .03)], 3.4, .02)
    var('3', [('3b', .30, .8), ('3', .30, .75), ('3c', .42, .7), ('3b', .34, .45, 0, None, 1.08), ('3', .36, .4, 0, None, .93)], hl(.1) + [('celebration-applause-big', 1.3, .035, 0, 2.2)], 3.8)
    var('4', [('4', .5, 1)], [('mechanical-shutter-light', .04 + .055 * i, .012) for i in range(44)] + [('sting-minimal-short', 1.9, .03)], 3.2, .02)
    var('5', [('5', .35, 1)], [('sting-minimal-long', 0, .05)], 3.0, .024)
    var('6', [('6', .1, 1)], hl(2.75), 3.8, .034, 1.5)
    var('7', [('7', .1, 1)], hl(3.85), 4.7)
    var('8', [('3b', 1.95, 1)], [('time-countdown', 0, .05, 0, 1.9)] + hl(1.9, .10), 4.2, .034, 1.85)
