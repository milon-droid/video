"""Звук пробы: голос, ветер, шаги по снегу, хвост, мурчание, музыка -> render/mix.wav"""
import json, subprocess, sys, numpy as np, os
from scipy.signal import butter, sosfilt
sys.path.insert(0, os.path.dirname(__file__)); from timing import *
R = 48000; ROOT = os.path.abspath(os.path.dirname(__file__) + '/../../..'); P = ROOT + '/projects/manul'
LIB = {e['id']: ROOT + '/assets/sfx-library/' + e['file'] for e in json.load(open(ROOT + '/assets/sfx-library/index.json'))}
def load(f, a=0, b=None, sp=1):
    c = ['ffmpeg', '-v', 'error', '-ss', str(a)] + (['-t', str(b)] if b else []) + ['-i', f, '-af', f'atempo={sp}', '-ac', '1', '-ar', str(R), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(c, capture_output=True, check=True).stdout, 'f4').copy()
N = int(TOTAL * R); vo = np.zeros(N); fx = np.zeros(N); S = START
def rms(x): return np.sqrt((x ** 2).mean() + 1e-12)
def put(bus, x, t, db, fi=.004, fo=.03):
    x = x / (np.abs(x).max() + 1e-9) * 10 ** (db / 20); a, b = int(fi * R), int(fo * R); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b)
    i = int(t * R); x = x[:max(0, N - i)]; bus[i:i + len(x)] += x
def lp(x, f, k='low'): return sosfilt(butter(4, f, k, fs=R, output='sos'), x)
from cues import VO
for f, a, d, t in VO: put(vo, load(f'{P}/vo/{f}.wav', a, d), t, -3)
w = load(LIB['bsb-wind-strong-outside'], 3, TOTAL); w = lp(np.resize(w, N), 1500); put(fx, w, 0, -21, .3, .5)
snow = [load(LIB[f'oc-FEETHmn_ShoeSnowRun_OS_0{i}'], 0, .45) for i in (1, 2, 3, 4)]
for i, (t, db) in enumerate([(S['paws'] + .14, -24), (S['paws'] + .68, -17), (S['paws'] + .90, -24), (S['paws'] + 1.48, -17), (S['tail'] + .26, -25)]): put(fx, lp(snow[i % 4].copy(), 5000), t, db)
fab, tch, sft = (load(LIB[k]) for k in ('foley-fabric-slide', 'foley-fabric-touch', 'impact-light-soft'))
put(fx, load(LIB['foley-fabric-slide'], sp=.6), S['tail'] + .45, -16); put(fx, load(LIB['foley-fabric-slide'], sp=.75), S['tail'] + 1.4, -18)
for t in (S['tail'] + 1.18, S['tail'] + 2.1): put(fx, sft.copy(), t, -13); put(fx, tch.copy(), t, -17)
for t in (S['tail'] + 2.6, S['tail'] + 2.93): put(fx, tch.copy(), t, -21)
# мурчание: 26 Гц импульсы низкого шума, вдох/выдох
t = np.arange(int(3.3 * R)) / R; n = np.random.default_rng(1).normal(size=len(t)); ph = 26 * t + .25 * np.sin(2 * np.pi * .9 * t)
pr = lp(lp(n, 900), 60, 'high') * np.exp(-((ph % 1) * 5)) * (.65 + .35 * np.sin(2 * np.pi * .75 * t)) + .5 * lp(n, 180) * np.exp(-((ph % 1) * 3))
put(fx, pr, S['tail'] + 2.45, -15, .5, .3)
m = load(sys.argv[1], float(sys.argv[2]), TOTAL + .1)[:N]; m = np.pad(m, (0, N - len(m))); m *= 10 ** (-23 / 20) * .2 / .2 / (rms(m) + 1e-9)
e = lp(np.abs(vo), 6); e = np.clip(e / .08, 0, 1); m *= 1 - .45 * e; m[-int(.35 * R):] *= np.linspace(1, 0, int(.35 * R))
v = vo * 10 ** (-13 / 20) / rms(vo[np.abs(vo) > .02])
bg = fx + m; act = e > .5
print('голос-фон дБ', round(20 * np.log10(rms(v[act]) / rms(bg[act])), 1))
x = v + bg; x = np.tanh(x * 1.1) / 1.1
import wave
with wave.open(P + '/render/mix.wav', 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(R); f.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
