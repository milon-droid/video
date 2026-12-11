# «Магический трэп» 150 BPM (1 доля = 12 кадров при 30 fps): челеста-мотив, 808, хэты с роллами, хор, медь, райзеры.
# python3 trap.py out.wav  — структура по тактам в SECT, совпадает с монтажом (такт = 48 кадров = 1.6 с).
import sys, numpy as np, wave
from scipy.signal import butter, lfilter
SR = 44100; BPM = 150; B = 60 / BPM; BAR = 4 * B; NBAR = 22; DUR = NBAR * BAR + 2.5
N = int(SR * DUR); L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(7)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def T(d): return np.arange(int(SR * d)) / SR
def add(t, s, g=1., pan=0.):
    i = int(t * SR)
    if i >= N: return
    j = min(N, i + len(s)); L[i:j] += s[:j - i] * g * (1 - max(0, pan)); R[i:j] += s[:j - i] * g * (1 + min(0, pan))
def filt(x, f, kind='low', o=2):
    b, a = butter(o, np.clip(np.array(f) / (SR / 2), 1e-4, .999), kind); return lfilter(b, a, x)
def kick(hard=1.):
    t = T(.9); f = 46 + 140 * np.exp(-t * 28); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.tanh(np.sin(ph) * np.exp(-t * (3.2 if hard else 6)) * 2.2) * .9
def sub808(m, d):
    t = T(d); ph = 2 * np.pi * hz(m) * t
    return np.tanh(np.sin(ph) * 1.8) * np.minimum(1, t * 200) * np.exp(-t * .9) * np.minimum(1, (d - t) * 30)
def clap():
    t = T(.35); n = rng.standard_normal(len(t)); env = sum(np.exp(-np.maximum(0, t - k * .011) * 60) * (t >= k * .011) for k in range(3)) + np.exp(-t * 9) * .4
    return filt(n * env, [900, 3500], 'band') * 1.3
def hat(open_=False):
    t = T(.18 if open_ else .04); return filt(rng.standard_normal(len(t)), 7000, 'high') * np.exp(-t * (18 if open_ else 110)) * .5
def celesta(m, d=1.4):
    t = T(d); f = hz(m)
    s = np.sin(2 * np.pi * f * t) + .45 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 10) + .2 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 5)
    return s * np.exp(-t * 3.5) * np.minimum(1, t * 500)
def choir(ms, d):
    t = T(d); env = np.minimum(1, t / .25) * np.minimum(1, (d - t) / .3)
    s = sum(np.sin(2 * np.pi * hz(m) * (1 + dt) * t + .3 * np.sin(2 * np.pi * 5.5 * t)) for m in ms for dt in (-.004, 0, .004))
    return filt(s, 2500) * env / (len(ms) * 2)
def brass(ms, d=.5):
    t = T(d); s = sum(2 * ((hz(m) * t) % 1) - 1 for m in ms)
    return filt(s * np.exp(-t * 5), 1800) * np.minimum(1, t * 200) / len(ms)
def boom():
    t = T(2.2); f = 30 + 60 * np.exp(-t * 6)
    return np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6) * 2.5) + filt(rng.standard_normal(len(t)), 600) * np.exp(-t * 4) * .8
def riser(d):
    t = T(d); n = rng.standard_normal(len(t)); out = np.zeros_like(n); seg = int(SR * .05)
    for k in range(0, len(n), seg):
        c = 400 + 7000 * (k / len(n)) ** 2; out[k:k + seg] = filt(n[max(0, k - 2000):k + seg], [c, c * 1.6], 'band')[-len(n[k:k + seg]):]
    return out * (t / d) ** 2 * .9 + np.sin(2 * np.pi * np.cumsum(200 + 900 * (t / d) ** 2) / SR) * (t / d) ** 3 * .25
def revcym(d=1.2):
    t = T(d); return (filt(rng.standard_normal(len(t)), 5000, 'high') * np.exp(-t * 4))[::-1] * .6

# мотив (ми минор/гармонический): ритм 3+3+2 восьмыми
MOT = [(0, 76), (1.5, 79), (3, 83), (4, 82), (5.5, 79), (7, 78)]
MOT2 = [(0, 76), (1.5, 83), (3, 84), (4, 83), (5.5, 79), (7, 75)]
CH = [[52, 55, 59], [48, 52, 55], [45, 48, 52], [47, 51, 54]]
BASS = [40, 36, 33, 35]
# части по тактам: hook 0 | herm 1-5 | drop 6-15 | break 16-19 | final 20-21
for b in range(NBAR):
    t0 = b * BAR; ci = (b // 2) % 4 if b < 16 else (b % 4); ch = CH[ci]
    sect = 'hook' if b == 0 else 'herm' if b <= 5 else 'drop' if b <= 15 else 'brk' if b <= 19 else 'fin'
    # мотив
    if sect != 'fin' or b == 20:
        mot = MOT if b % 2 == 0 else MOT2
        for k, m in mot:
            up = 12 if sect == 'drop' and b % 4 >= 2 else 0
            add(t0 + k * B / 2, celesta(m + up), .26 if sect != 'brk' else .3, -.25)
            if sect in ('drop', 'brk'): add(t0 + k * B / 2 + B * .75, celesta(m + 12 + up, .6), .06, .4)
    if sect in ('herm', 'drop', 'hook'):
        for s in range(16 if sect != 'herm' or b >= 3 else 8):
            st = 16 if sect != 'herm' or b >= 3 else 8; tt = t0 + s * BAR / st
            add(tt, hat(), .28 if s % 2 == 0 else .16, .3)
        if sect == 'drop' and b % 2 == 1:   # ролл триолями
            for k in range(6): add(t0 + 3 * B + k * B / 6, hat(), .22, .3)
        add(t0 + 2 * B, clap(), .55 if sect != 'herm' else .35)
    if sect in ('hook', 'drop'):
        for kk in ((0, 1.75, 2.5) if b % 2 == 0 else (0, .75, 2.5, 3.25)): add(t0 + kk * B, kick(), .9)
        add(t0, sub808(BASS[ci] + 12, BAR * .9), .55)
        if b % 4 == 2 or sect == 'hook': add(t0, brass([m + 12 for m in ch]), .35)
        add(t0, choir([m + 12 for m in ch], BAR), .18)
    if sect == 'herm':
        if b >= 3: add(t0, kick(0), .55); add(t0 + 2.5 * B, kick(0), .45)
        add(t0, choir([m + 12 for m in ch], BAR), .14)
        add(t0, sub808(BASS[ci] + 12, BAR * .9), .25)
    if sect == 'brk':
        add(t0, choir([m + 12 for m in ch] + [ch[0] + 24], BAR), .22)
        add(t0, sub808(BASS[ci] + 12, BAR), .2)
        if b == 19:
            add(t0 + BAR - 1.2, revcym(1.2), .7)
    if sect == 'fin':
        if b == 20:
            for kk in (0, .75, 1.5, 2.5, 3.25): add(t0 + kk * B, kick(), .9)
            add(t0, sub808(BASS[0] + 12, BAR * .9), .55); add(t0, brass([64, 67, 71]), .45); add(t0, choir([64, 67, 71, 76], BAR), .2)
            for s in range(16): add(t0 + s * BAR / 16, hat(), .25, .3)
            add(t0 + 2 * B, clap(), .55)
        else:
            add(t0, boom(), .9); add(t0, brass([52, 59, 64, 67]), .5); add(t0, celesta(88, 2.5), .25); add(t0, choir([52, 59, 64, 71], 2.4), .25)
# удары и переходы
add(0, boom(), .85); add(0, brass([52, 55, 59, 64]), .4)
add(5 * BAR, riser(BAR), .5); add(6 * BAR - 1.2, revcym(1.2), .6); add(6 * BAR, boom(), .8)
add(15 * BAR, riser(BAR), .45); add(16 * BAR, boom(), .55)
add(20 * BAR, boom(), .7)
# стоп-пауза перед дропом («но в реальной жизни…»): глушим последнюю долю такта 5
i0, i1 = int((6 * BAR - B) * SR), int(6 * BAR * SR)
for buf in (L, R): buf[i0:i1] *= np.linspace(1, .15, i1 - i0)
# реверб-эхо
d = int(SR * B * .75)
for buf in (L, R): buf[d:] += filt(buf[:-d], 3000) * .18
end = int(SR * (NBAR * BAR + 2.2)); L = L[:end]; R = R[:end]
fade = np.ones(end); fade[-int(SR * 1.2):] = np.linspace(1, 0, int(SR * 1.2)); L *= fade; R *= fade
st = np.stack([L, R], 1); st = np.tanh(st / np.abs(st).max() * 1.6) / np.tanh(1.6)
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * .89 * 32767).astype(np.int16).tobytes()); w.close()
print('ok', end / SR)
