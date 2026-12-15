#!/usr/bin/env python3
"""Звук сцены «лифт — 500 дней лета» (с.2, Караганда): python3 scripts/lift500-audio.py <длительность> <out.wav>
Реплики берутся из ../assets/vo/lift500/<id>.wav, время — из SHOTS/VO timeline.mjs (через node).
Музыка из наушников — своя (Karplus-Strong, джэнгл-гитара в духе инди 80-х, не песня The Smiths), «утечка»: полоса 700–3500 Гц.
Звуки — sfx-kit (CC0)."""
import sys, json, subprocess, numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, resample_poly
SR = 48000; R = Path(__file__).resolve().parent.parent; LIB = Path('/home/user/video/assets/sfx-library')
dur = float(sys.argv[1]); out = sys.argv[2]
tl = json.loads(subprocess.check_output(['node', '-e', "import('./src/s2/timeline.mjs').then(m=>{const s=m.SHOTS.find(x=>x.id==='kzKar');console.log(JSON.stringify({a:s.a,vo:m.VO.filter(v=>['sm1','tm1','sm2'].includes(v.id)).map(v=>[v.id,v.t])}))})"], cwd=R))
A = tl['a']; mix = np.zeros(int(dur * SR))
def load(p):
    x, sr = sf.read(p, always_2d=True); x = x.mean(1)
    return resample_poly(x, SR, sr) if sr != SR else x
def put(x, t, g=1.0):
    i = int(t * SR); n = min(len(x), len(mix) - i)
    if n > 0: mix[i:i + n] += x[:n] * g
def bp(x, lo, hi): return sosfilt(butter(4, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def lp(x, hi): return sosfilt(butter(4, hi, 'lowpass', fs=SR, output='sos'), x)
db = lambda d: 10 ** (d / 20)
t = np.arange(len(mix)) / SR; OFF = 1.1
# 1) лифт едет: мотор + гул (до отключения), потом тишина кабины с гулом аварийной лампы
ride = lp(np.random.randn(len(mix)), 180) * 2.2 + .25 * np.sin(2 * np.pi * 96 * t)
ride *= np.clip((OFF + .25 - t) / .25, 0, 1); put(ride, 0, db(-24))
hum = .5 * np.sin(2 * np.pi * 50 * t) + .25 * np.sin(2 * np.pi * 100 * t) + .1 * np.sin(2 * np.pi * 150 * t)
hum *= np.clip((t - OFF - .55) / .4, 0, 1); put(hum, 0, db(-38))
# 2) мигание и отключение, рывок и стоп
sw = load(LIB / 'sfx-kit/sounds/mechanical/mechanical-switch-light.wav')
for k in (0, .07, .14): put(sw, OFF + k, db(-8))
put(load(LIB / 'sfx-kit/sounds/risers-and-fallers/faller-1s-soft.wav'), OFF + .05, db(-14))
put(load(LIB / 'sfx-kit/sounds/impacts/impact-heavy-soft.wav'), OFF + .2, db(-3))
put(lp(load(LIB / 'sfx-kit/sounds/cinematic-hits/cinematic-metal-big.wav'), 1800), OFF + .2, db(-12))
put(load(LIB / 'sfx-kit/sounds/interface/click-latch-firm.wav'), OFF + .55, db(-14))
put(load(LIB / 'sfx-kit/sounds/mechanical/mechanical-switch-light.wav'), OFF + .6, db(-16))  # щёлкнула аварийная лампа
# 3) музыка из наушников: своя мелодия — арпеджио Am–F–C–G, 128 bpm, звонкая гитара
def pluck(f, d=1.2):
    n = int(SR * d); N = int(SR / f); buf = np.random.uniform(-1, 1, N); y = np.zeros(n)
    for i in range(n):
        j = i % N; y[i] = buf[j]; buf[j] = .5 * (buf[j] + buf[(j + 1) % N]) * .995
    return y * np.exp(-np.arange(n) / SR * 2.2)
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
CH = [[57, 64, 69, 72, 76], [53, 60, 65, 69, 72], [48, 55, 60, 64, 67], [55, 62, 67, 71, 74]]
beat = 60 / 128 / 2; mus = np.zeros(len(mix)); pat = [0, 2, 3, 4, 3, 2, 1, 3]
cache = {}
for step in range(int(dur / beat) + 1):
    ch = CH[(step // 8) % 4]; m = ch[pat[step % 8]]
    if m not in cache: cache[m] = pluck(NOTE(m), 1.0)
    i = int(step * beat * SR); x = cache[m]; n = min(len(x), len(mus) - i)
    if n > 0: mus[i:i + n] += x[:n]
    if step % 8 == 0:
        mlo = ch[0] - 12
        if mlo not in cache: cache[mlo] = pluck(NOTE(mlo), 1.6)
        x = cache[mlo]; n = min(len(x), len(mus) - i)
        if n > 0: mus[i:i + n] += x[:n] * .8
mus = np.tanh(bp(mus, 700, 3500) * 3) / 3  # «утечка» из наушников: тонко, без низа
# громкость: в общем — еле слышно, на крупных Саммер — слышнее; Том снял наушник (5.0–6.4) — громче, потом тише
env = np.interp(t, [0, 2.3, 2.5, 5.0, 5.3, 6.4, 6.8, dur], [db(-34), db(-34), db(-22), db(-23), db(-16), db(-17), db(-24), db(-24)])
put(mus * env, 0, 1.6)
# 4) Том приподнимает наушник
put(load(LIB / 'sfx-kit/sounds/foley/foley-fabric-slide.wav'), 5.05, db(-12))
# 5) голос
for vid, vt in tl['vo']:
    p = R.parent / 'assets/vo/lift500' / f'{vid}.wav'
    if p.exists(): put(load(p), vt - A, db(0))
    else: print('нет голоса', p)
mix *= .9 / max(1e-6, np.abs(mix).max())
sf.write(out, np.stack([mix, mix], 1), SR)
print('ok', out, round(dur, 2))
