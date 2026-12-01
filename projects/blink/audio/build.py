#!/usr/bin/env python3
"""Звук «DON'T BLINK»: настоящие записи CC0 (audio/lib, CREDITS.md + sfx-library CC0) + голос take1.
Слои: гул-подложка, звон в ушах (POV), сердце (ускоряется), дыхание существа (панорама), хруст суставов в морганиях,
научная часть — холодный пульс ЭЭГ, скримеры — крик + удар + перегруз, перед скримерами — тишина.
    python3 audio/build.py  →  audio/mix.wav
"""
import json, re, subprocess, numpy as np
from pathlib import Path
P = Path(__file__).resolve().parent.parent; LIB = P / 'audio/lib'; SL = P.parent.parent / 'assets/sfx-library'
SR = 48000
D = json.load(open(P / 'vo/durations.json'))
src = (P / 'src/main.js').read_text()
blk = src[src.index('const SHOTS = ['):src.index('];', src.index('const SHOTS = ['))]
SH, VO, T = {}, [], 0.0
for m in re.finditer(r"\{ id: '(\w+)', lines: \[([^\]]*)\](?:, lead: ([\d.]+))?(?:, gap: ([\d.]+))?(?:, tail: ([\d.]+))?, min: ([\d.]+)", blk):
    i, ls, lead, gap, tail, mn = m.groups(); ls = re.findall(r"'(\w+)'", ls); t = float(lead or 0)
    for k, l in enumerate(ls):
        if k: t += float(gap or .3)
        VO.append((l, T + t)); t += D[l]
    d = max(float(mn), t + float(tail or 0)); SH[i] = (T, d); T += d
TOTAL = T; N = int(TOTAL * SR) + SR
mix = np.zeros((N, 2), np.float32); bed = np.zeros((N, 2), np.float32); vox = np.zeros((N, 2), np.float32)

def load(p, rate=1.0):
    p = str(p); af = f'asetrate={int(SR*rate)},aresample={SR}' if rate != 1 else f'aresample={SR}'
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-af', af, '-ac', '2', '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
_c = {}
def L(name, rate=1.0):
    k = (name, rate)
    if k not in _c:
        f = next(LIB.glob(name + '*')) if not name.startswith('/') and not name.startswith('lib:') else (SL / name[4:] if name.startswith('lib:') else Path(name))
        _c[k] = load(f, rate)
    return _c[k]
def db(x): return 10 ** (x / 20)
def put(dst, b, t, g=0, pan=0., fi=.005, fo=.02, dur=None, start=0.):
    b = b[int(start * SR):]
    if dur: b = b[:int(dur * SR)]
    b = b.copy(); n = len(b)
    if n == 0: return
    a = int(fi * SR); z = int(fo * SR)
    if a: b[:a] *= np.linspace(0, 1, a)[:, None]
    if z: b[-z:] *= np.linspace(1, 0, z)[:, None]
    b *= db(g); b[:, 0] *= min(1, 1 - pan); b[:, 1] *= min(1, 1 + pan)
    i = int(t * SR); j = min(N, i + n)
    if i < N: dst[i:j] += b[:j - i]
def loop(dst, name, t0, t1, g, fi=1., fo=1., rate=1., pan=0., offs=0.):
    b = L(name, rate); n = int((t1 - t0) * SR); k = int(offs * SR) % len(b)
    out = np.concatenate([b] * (n // len(b) + 2))[k:k + n]
    put(dst, out, t0, g, pan, fi, fo)
def sh(i, f=0.): t0, d = SH[i]; return t0 + d * f if f <= 1 else t0 + f
def env(times_vals):  # кусочно-линейная огибающая громкости (дБ) по всему ролику
    t = np.arange(N) / SR; xs, ys = zip(*times_vals); return db(np.interp(t, xs, ys))[:, None].astype(np.float32)

# ---------- подложка ----------
loop(bed, 'tension-drones', 0, TOTAL, -14, fi=.3, fo=2)
loop(bed, 'deep-rumbling-drone', sh('I'), sh('R'), -12, fi=3, fo=.2)
loop(bed, 'deep-bass-drone', sh('R'), TOTAL, -16, fi=2, fo=1)
# научная часть: холодный «пульс» ЭЭГ (синтез: мягкий синус-бип)
t = np.arange(int(.09 * SR)) / SR; beep = (np.sin(2 * np.pi * 1180 * t) * np.exp(-t * 40)).astype(np.float32)[:, None].repeat(2, 1)
x = sh('Q2')
while x < sh('C8', 1): put(bed, beep, x, -30, 0, 0, .02); x += .85
# звон в ушах — в планах взгляда
loop(bed, 'tinnitus', sh('A'), sh('Q2'), -30, fi=.4, fo=.4)
loop(bed, 'high-pitched-ringing', sh('J'), sh('P', .3), -32, fi=2, fo=.1)
loop(bed, 'tinnitus', sh('T', .3), sh('Wq', .4), -30, fi=1, fo=.05)
# сердце: медленно → быстро
loop(bed, 'lib:' + 'bigsoundbank/1929.flac', sh('J'), sh('M'), -16, fi=1, fo=.5)
loop(bed, 'lib:' + 'bigsoundbank/1930.flac', sh('M'), sh('P'), -13, fi=.3, fo=.05)
loop(bed, 'zerillo-alexandre', sh('U'), sh('Wq', .4), -20, fi=1, fo=.05)
# глушение подложки: тишина перед скримерами, «подводная» сцена
G = [(0, 0), (sh('P') + .25, 0), (sh('P') + .45, -40), (sh('Q') - .01, -40), (sh('Q') + .02, 0),
     (sh('Wq', .38), 0), (sh('Wq', .42), -30), (sh('Wq', 1), -30), (sh('Z') + .3, -8), (TOTAL, -8)]
bed *= env(G)

# ---------- события ----------
ev = []
def E(*a, **k): put(mix, *a, **k)
# 0: скример-хук
E(L('jumpscare-63d123'), 0, 2, 0, 0, .3, dur=.6); E(L('lib:sfx-kit/sounds/cinematic-hits/cinematic-drum-massive.wav'), 0, -2, 0, 0, .3, dur=.6)
E(L('lib:sfx-kit/sounds/digital/digital-corrupt.wav'), .46, -8, 0, 0, .05, dur=.2)
# научпоп (инфографика): печать, «вжух» на смене плана, щелчки на появлении элементов
SK = 'lib:sfx-kit/sounds/'
for k in range(26): E(L(SK + 'keyboard/keyboard-letter-soft.wav'), sh('Q1') + .1 + k * .075, -22, (h := ((k * 37) % 7 - 3) / 10), 0, .02)
E(L('wake-up-scared'), sh('Q1') + 1.15, -20, 0, 0, .3, dur=.8)
E(L(SK + 'whooshes/whoosh-slow-soft.wav'), sh('Q2'), -12); E(L(SK + 'impacts/impact-deep-firm.wav'), sh('Q2') + .05, -8, 0, 0, .5)
for i in ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10']: E(L(SK + 'whooshes/whoosh-medium-soft.wav'), sh(i) - .05, -18)
for k in range(5): E(L(SK + 'pops/pop-small-bubble.wav'), sh('C2') + .2 + k * .28, -12, (k - 2) / 4)
E(L(SK + 'interface/click-toggle-on-soft.wav'), sh('C3') + 1.0, -6); E(L(SK + 'impacts/impact-deep-firm.wav'), sh('C3') + 1.2, -10, 0, 0, .5)
loop(mix, SK + 'time/time-clock.wav', sh('C6'), sh('C6', 1), -20, fi=.1, fo=.2)
for k in range(28): E(L(SK + 'pops/pop-small-bubble.wav'), sh('C7') + .3 + k * (.9 / 8 if k < 8 else .9 / 20) + (0 if k < 8 else SH['C7'][1] * .5 - .3 - .9), -24, ((k % 10) - 4.5) / 6)
for k in range(3): E(L(SK + 'pops/pop-small-bubble.wav'), sh('C8') + .3 + k * .7, -10)
for k, pan in enumerate((-.5, .5, 0)):
    E(L('lib:bigsoundbank/3255.flac'), sh('C9') + k * 1.05 + .1, -16, pan, .2, .5, dur=1.6)
    E(L(SK + 'impacts/impact-deep-firm.wav'), sh('C9') + k * 1.05, -14, 0, 0, .5)
t = np.arange(int(SH['C10'][1] * SR)) / SR; thr = (np.sin(2 * np.pi * 55 * t) * (0.5 + .5 * np.sin(2 * np.pi * 2.2 * t)) ** 4).astype(np.float32)[:, None].repeat(2, 1)
E(thr, sh('C10'), -22, 0, .5, .4); E(L('creaturegrowlbreath', .8), sh('C10') + 1.8, -22, .3, .5, .8, start=2, dur=2)
# переход: глитч в конце I, фигура появилась
E(L('lib:sfx-kit/sounds/digital/digital-corrupt.wav'), sh('I', 1) - .95, -8, 0, 0, .05, dur=.25)
# дыхание существа: справа → у изножья → у уха слева
E(L('creaturegrowlbreath', .9), sh('J') + .3, -15, .6, .5, 1, dur=SH['J'][1] - .3)
E(L('creaturegrowlbreath', .85), sh('L'), -11, -.2, .1, .8, start=4, dur=SH['L'][1] + SH['M'][1])
E(L('creaturegrowlbreath', .8), sh('O') + .1, -5, -.8, .05, .4, start=9, dur=SH['O'][1] - .1)
# моргания: хруст суставов
for t0 in (sh('Kb', 1) - .32, sh('L'), sh('O'), sh('P')):
    E(L('016-cracking-joints'), t0 + .05, -6, -.3, 0, .05, start=1.1, dur=.35)
E(L('bones-cracking'), sh('O') + .3, -9, -.6, 0, .1, start=2, dur=.5)
# скрип кровати, когда оно у изножья
E(L('creaking-bed-frame'), sh('L') + .4, -10, .1, .02, .3)
# пустой угол → тишина → СКРИМЕР 2
E(L('jumpscare-4'), sh('Q'), 3, 0, 0, .25, dur=.85); E(L('lib:sfx-kit/sounds/cinematic-hits/cinematic-drum-massive.wav'), sh('Q'), 0, 0, 0, .5, dur=.9)
# проснулся: вдох, кровать, лампа, часы
E(L('wake-up-scared'), sh('R') + .3, -6, 0, 0, .3, dur=1.1)
E(L('bed-creak'), sh('R') + .5, -9, 0, 0, .2)
E(L('lib:sfx-kit/sounds/mechanical/mechanical-switch-heavy.wav'), sh('R') + 1.33, -4, -.3, 0, .02)
loop(mix, 'lib:sfx-kit/sounds/time/time-clock.wav', sh('R') + 1.5, sh('Wq', .4), -27, fi=.3, fo=.05, pan=.4)
# за спиной: тихое дыхание сзади (в обоих каналах, тише)
E(L('creaturegrowlbreath', .75), sh('U') + .5, -17, -.4, 1, .3, start=13, dur=SH['U'][1] + SH['V'][1])
# финал: моргание → щелчок лампы → СКРИМЕР 3 → обрыв
t0, d = SH['Wq']
E(L('lib:sfx-kit/sounds/mechanical/mechanical-switch-heavy.wav'), t0 + 1.17, -6, -.3, 0, .02)
E(L('scream-sound-lovely'), t0 + 1.42, 4, 0, 0, .1, dur=.66); E(L('jumpscare-5be1a2'), t0 + 1.42, 0, 0, 0, .1, dur=.66)
E(L('lib:sfx-kit/sounds/cinematic-hits/cinematic-drum-massive.wav'), t0 + 1.42, 0, 0, 0, .3, dur=.66)
# микросбои картинки — цифровой треск
for tm in re.findall(r"SH\.(\w+)\.t0 \+ ([\d.]+)", src[src.index('const MICRO'):src.index('\n', src.index('const MICRO'))]):
    E(L('lib:sfx-kit/sounds/digital/digital-corrupt.wav'), SH[tm[0]][0] + float(tm[1]), -18, 0, 0, .03, dur=.08)
# финальная карточка: лайк, коммент, лицо в углу
E(L(SK + 'pops/pop-small-bubble.wav'), sh('Z') + 1.75, -6); E(L(SK + 'pops/pop-small-bubble.wav'), sh('Z') + 2.3, -8)
E(L('creaturegrowlbreath', .7), sh('Z', 1) - 1.0, -12, -.4, .3, .6, start=9, dur=1.0); E(L('016-cracking-joints'), sh('Z', 1) - .5, -8, -.4, 0, .1, start=1.1, dur=.35)
loop(mix, 'tinnitus', sh('Z'), TOTAL, -34, fi=.05, fo=1.5)

# ---------- голос + приглушение фона ----------
duck = np.ones(N, np.float32)
for l, t0 in VO:
    v = load(P / 'vo/take2' / f'{l}.wav' if (P / 'vo/take2' / f'{l}.wav').exists() else P / 'vo/take1' / f'{l}.wav'); put(vox, v, t0, 0, 0, .005, .03)
    i, j = int((t0 - .15) * SR), int((t0 + D[l] + .25) * SR); duck[max(0, i):j] = db(-9)
k = int(.12 * SR); duck = np.convolve(duck, np.ones(k) / k, 'same').astype(np.float32)[:, None]
out = bed * duck + mix * duck ** .5 + vox * db(2)
bg = bed * duck + mix * duck ** .5
rs = lambda a: 20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-9)
bal = [rs(vox[int(t0 * SR):int((t0 + D[l]) * SR)] * db(2)) - rs(bg[int(t0 * SR):int((t0 + D[l]) * SR)]) for l, t0 in VO]
print('голос громче фона, дБ: мин', round(min(bal), 1), 'сред', round(float(np.mean(bal)), 1)); print([(l, round(b, 1)) for (l, _), b in zip(VO, bal) if b < 9])
out = np.tanh(out * 1.2) / 1.2
import wave
w = wave.open(str(P / 'audio/mix.wav'), 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print('mix.wav', round(TOTAL, 2), 's, пик', round(float(np.abs(out).max()), 3))
