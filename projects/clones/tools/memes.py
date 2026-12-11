# Мемные звуки синтезом (свои, без лицензий): vine-boom, air-horn, slide-whistle вниз/вверх, гонг; + нарезка CC0-записей.
import numpy as np, wave, subprocess, os
from scipy.signal import butter, lfilter
SR = 44100; OUT = 'assets/audio'; rng = np.random.default_rng(3)
def T(d): return np.arange(int(SR * d)) / SR
def save(n, x):
    x = x / (np.abs(x).max() + 1e-9) * .9; w = wave.open(f'{OUT}/{n}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
def lp(x, f): b, a = butter(2, f / (SR / 2)); return lfilter(b, a, x)
# vine boom: удар + низкий тон с падением, длинный хвост с «комнатой»
t = T(2.2); f = 55 + 160 * np.exp(-t * 18); boom = np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.7) * 3)
boom += lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 14) * .6
for d, g in ((.09, .35), (.17, .22), (.29, .14)): k = int(d * SR); boom[k:] += boom[:-k] * g
save('syn_vineboom', boom)
# air horn: три коротких + длинный, пила аккордом с вибрато
def horn(d):
    t = T(d); v = 1 + .01 * np.sin(2 * np.pi * 7 * t); s = sum((2 * ((fr * v * t) % 1) - 1) for fr in (466, 587, 698))
    return np.tanh(lp(s, 3500) * 1.8) * np.minimum(1, t * 80) * np.minimum(1, (d - t) * 40)
h = np.concatenate([horn(.16), np.zeros(int(.05 * SR)), horn(.16), np.zeros(int(.05 * SR)), horn(.7)]); save('syn_airhorn', h); save('syn_airhorn1', horn(.45))
# слайд-свисток
for n, a, b in (('syn_slide_down', 1800, 400), ('syn_slide_up', 400, 1900)):
    t = T(.7); fr = a + (b - a) * (t / .7) ** 1.3; s = np.sin(2 * np.pi * np.cumsum(fr) / SR) + .08 * rng.standard_normal(len(t))
    save(n, s * np.minimum(1, t * 30) * np.minimum(1, (.7 - t) * 12))
# гонг
t = T(3); g = sum(np.sin(2 * np.pi * fr * t) * np.exp(-t * dk) * am for fr, dk, am in ((110, .9, 1), (163, 1.3, .6), (227, 1.8, .45), (311, 2.4, .3), (419, 3, .2)))
save('syn_gong', g * np.minimum(1, t * 200) * (1 + .3 * np.sin(2 * np.pi * 4 * t)))
# нарезка записей: самый громкий кусок нужной длины
def cut(src, n, dur, skip=0):
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    w = int(dur * SR); hop = SR // 20; e = [np.sqrt(np.mean(a[i:i + w] ** 2)) for i in range(int(skip * SR), len(a) - w, hop)]
    i = int(skip * SR) + int(np.argmax(e)) * hop; x = a[i:i + w].copy(); fade = int(.03 * SR); x[:fade] *= np.linspace(0, 1, fade); x[-fade:] *= np.linspace(1, 0, fade); save(n, x)
fs = {f.split('-')[0]: f'{OUT}/{f}' for f in os.listdir(OUT) if f.endswith('.mp3')}
cut(fs['record'], 'cc0_scratch', .6); cut(fs['snoring'], 'cc0_snore', 2.6); cut(fs['crickets'], 'cc0_crickets', 2.2)
print('ok')
