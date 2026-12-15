#!/usr/bin/env python3
"""Звук сцены «лифт — 500 дней лета» (с.2, Караганда): python3 scripts/lift500-audio.py <длительность> <out.wav>
Реплики берутся из ../assets/vo/lift500/<id>.wav, время — из SHOTS/VO timeline.mjs (через node).
Музыка из наушников — трек пользователя (assets/music/smiths-light.mp3, не в git), «утечка»: полоса 500–4500 Гц.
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
t = np.arange(len(mix)) / SR
# v3 (2026-12-15): разговор в едущем лифте, потом общий план 9.6 с: свет гаснет в 9.6+1.3, рывок, всё обрывается
OFF = 9.6 + 1.9; STOP = OFF + .22
# 1) лифт едет: мотор и гул — до остановки, потом тишина, тихий гул аварийной лампы
ride = lp(np.random.randn(len(mix)), 180) * 2.2 + .25 * np.sin(2 * np.pi * 96 * t)
ride *= np.clip((STOP + .05 - t) / .08, 0, 1); put(ride, 0, db(-24))
hum = .5 * np.sin(2 * np.pi * 50 * t) + .25 * np.sin(2 * np.pi * 100 * t) + .1 * np.sin(2 * np.pi * 150 * t)
hum *= np.clip((t - STOP - 1.0) / .4, 0, 1) * np.clip((dur - t) / .9, 0, 1); put(hum, 0, db(-40))  # затихает в переход
# 2) мигание, отключение, рывок и стоп
sw = load(LIB / 'sfx-kit/sounds/mechanical/mechanical-switch-light.wav')
for k in (0, .07, .14): put(sw, OFF + k, db(-8))
put(load(LIB / 'sfx-kit/sounds/risers-and-fallers/faller-1s-soft.wav'), OFF + .02, db(-12))
put(load(LIB / 'sfx-kit/sounds/impacts/impact-heavy-soft.wav'), STOP, db(-2))
put(lp(load(LIB / 'sfx-kit/sounds/cinematic-hits/cinematic-metal-big.wav'), 1800), STOP, db(-10))
put(load(LIB / 'sfx-kit/sounds/interface/click-latch-firm.wav'), STOP + .35, db(-14))
put(load(LIB / 'sfx-kit/sounds/mechanical/mechanical-switch-light.wav'), STOP + .9, db(-16))  # щёлкнула аварийная лампа
# 3) песня из наушников (трек пользователя: The Smiths — There Is a Light That Never Goes Out, с «To die by your side» ≈ 71 с)
SONG = R.parent / 'assets/music/smiths-light.mp3'
if SONG.exists():
    song = load(SONG); s0 = int((71.0 - 2.3) * SR); song = song[s0:s0 + len(mix)]
    song = np.pad(song, (0, len(mix) - len(song)))
    leak = np.tanh(bp(song, 500, 4500) * 2.2) / 2.2  # «утечка» из наушников: тонко, без низа
else:
    print('ВНИМАНИЕ: нет', SONG, '— лифт без песни из наушников'); leak = np.zeros(len(mix))
# громкость: общий — еле слышно; крупно Саммер — слышнее; Том снял наушник (4.8–6.0) — громче; затихает со светом
env = np.interp(t, [0, 2.0, 2.2, 4.8, 5.1, 6.0, 6.4, OFF, STOP + .1, dur], [db(-30), db(-30), db(-20), db(-21), db(-13), db(-14), db(-21), db(-22), 0, 0])
put(leak * env, 0, 1.0)
# 4) Том приподнимает наушник
put(load(LIB / 'sfx-kit/sounds/foley/foley-fabric-slide.wav'), 4.85, db(-12))
# 5) голос
for vid, vt in tl['vo']:
    p = R.parent / 'assets/vo/lift500' / f'{vid}.wav'
    if p.exists(): put(load(p), vt - A, db(0))
    else: print('нет голоса', p)
mix *= .9 / max(1e-6, np.abs(mix).max())
sf.write(out, np.stack([mix, mix], 1), SR)
print('ok', out, round(dur, 2))
