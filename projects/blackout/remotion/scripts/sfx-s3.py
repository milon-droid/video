#!/usr/bin/env python3
"""Звуки с.3 из своих записей (CC0, assets/sfx/real, s2) и синтеза: взрыв, падающий самолёт, далёкий пожар, банка.
   python3 scripts/sfx-s3.py → assets/sfx/s3/*.wav"""
import subprocess, os, numpy as np
A = os.path.dirname(os.path.abspath(__file__)) + '/../../assets/sfx/'; O = A + 's3/'; os.makedirs(O, exist_ok=True); SR = 48000; R = np.random.default_rng(3)
def load(f, ss=0, d=None, af='anull'):
    c = ['ffmpeg', '-v', 'error', '-ss', str(ss)] + (['-t', str(d)] if d else []) + ['-i', A + f, '-af', af, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    a = np.frombuffer(subprocess.run(c, capture_output=True, check=True).stdout, np.float32).astype(float); return a / (np.abs(a).max() + 1e-9)
def noise(n, lo, hi):
    F = np.fft.rfft(R.normal(size=n)); f = np.fft.rfftfreq(n, 1 / SR); F *= (f > lo) & (f < hi); F /= np.sqrt(np.maximum(f, 20)); x = np.fft.irfft(F, n); return x / np.abs(x).max()
def put(b, x, t, g):
    i = int(t * SR); x = x[:len(b) - i]; b[i:i + len(x)] += x * g
def save(n, x, peak=.8):
    x = x / np.abs(x).max() * peak; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', O + n + '.wav'], input=x.astype(np.float32).tobytes(), check=True)
T = lambda d: np.arange(int(d * SR)) / SR
# взрыв за 3 км: сухой удар волны, низкий гул с долгим хвостом, раскат от домов
t = T(7); e = np.zeros(len(t)); put(e, noise(len(t), 30, 4000) * np.exp(-t * 14), 0, 1); put(e, noise(len(t), 24, 170) * (1 - np.exp(-t * 60)) * np.exp(-t * .75), 0, 1.5)
put(e, np.sin(2 * np.pi * (34 * t + 26 * (1 - np.exp(-t * 7)) / 7)) * np.exp(-t * 2.2), 0, .9); put(e, load('real/low-impact-a48224.mp3'), 0, .8); put(e, load('real/quake1-ca2edf.mp3', 1, 5) * np.minimum(1, T(5)[:len(load('real/quake1-ca2edf.mp3', 1, 5))] * 2), .25, .35)
for d, g in ((.42, .3), (.78, .2), (1.3, .13)): put(e, noise(len(t), 60, 900) * np.exp(-t * 5), d, g)
e = np.tanh(e * 1.3) * np.exp(-t * .45) * np.clip((5.2 - t) / 1.6, 0, 1); save('explosion', e, .95)
# падающий самолёт без моторов: ветер в обшивке, свист нарастает и ползёт вниз, гул
D = 5.4; t = T(D); k = t / D; f = 1500 * (1 - .52 * k ** 1.6) + 16 * np.sin(t * 9); ph = 2 * np.pi * np.cumsum(f) / SR
w = (np.sin(ph) + .4 * np.sin(2.01 * ph) + .5 * np.sin(.5 * ph)) * (.65 + .35 * noise(len(t), .5, 9)); j = load('real/jet-flyby-e97c04.mp3', 0, None, 'atempo=0.8,lowpass=2600'); jj = np.zeros(len(t)); p = int(np.argmax(np.convolve(np.abs(j), np.ones(4800) / 4800, 'same'))); s = max(0, p - len(t)); jj[-min(len(t), p - s):] = j[s:p][-len(t):]
x = (.16 * w + .8 * noise(len(t), 180, 2200) * k ** 1.2 + .9 * jj + .5 * noise(len(t), 30, 160) * k ** 2) * (.05 + .95 * k ** 1.9); x[-600:] *= np.linspace(1, 0, 600); save('jet-fall', x, .9)
# далёкий пожар: гул с дыханием и редкий треск
t = T(9); x = noise(len(t), 35, 420) * (.7 + .3 * np.interp(t, np.linspace(0, 9, 40), R.random(40)))
for a in R.uniform(0, 8.9, 70): n = int(SR * R.uniform(.004, .02)); put(x, noise(max(n, 400), 900, 6000) * np.exp(-np.linspace(0, 6, max(n, 400))), a, R.uniform(.08, .4))
save('fire-far', x, .7)
# банка по асфальту
t = T(1.5); x = np.zeros(len(t))
for a, g in ((0, 1), (.21, .5), (.36, .36), (.47, .25), (.56, .2), (.8, .08)):
    q = T(.18); put(x, sum(np.sin(2 * np.pi * fr * (1 + R.uniform(-.02, .02)) * q) * np.exp(-q * dc) for fr, dc in ((1180, 34), (2310, 45), (3690, 60), (5200, 80))) + .8 * noise(len(q), 800, 7000) * np.exp(-q * 90), a, g)
save('can-kick', x, .6)
# удар кулаком: ткань, тело
t = T(.45); x = noise(len(t), 60, 400) * np.exp(-t * 26) + .6 * np.sin(2 * np.pi * (85 * t - 60 * t * t)) * np.exp(-t * 18) + .45 * noise(len(t), 900, 3800) * np.exp(-t * 70); save('punch', x, .9)
