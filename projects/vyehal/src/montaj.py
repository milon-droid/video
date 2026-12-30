"""Сборка «Уже выехал»: $LIB/ka (12 к/с) -> RIFE до 24 -> наезды, цвет, облачка реплик, звук -> render/vyehal-720.mp4. python3 montaj.py [--sound] [--list]"""
import os, subprocess, json, glob, sys, shutil, wave, math, numpy as np
from PIL import Image, ImageDraw, ImageFont
from vremya import *
LIB = os.environ.get('LIB', '/tmp/claude-0/s/470318469109/scratchpad'); H = os.path.dirname(os.path.abspath(__file__)); RT = H + '/../../..'; OUT = H + '/../render'; T = LIB + '/mo2'; [os.makedirs(d, exist_ok=True) for d in (OUT, T)]
X = lambda *a: subprocess.run([str(q) for q in a], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); RF = LIB + '/rife/rife-ncnn-vulkan-20221029-ubuntu'; SR = 48000
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a)))); bell = lambda c, w, x: sm(c - w, c, x) * (1 - sm(c, c + w, x))
# --- кадры
K = []
for k in ORDER:
    F = sorted(f for f in glob.glob(f'{LIB}/ka/{k}_*.png') if f[-5].isdigit()); n = int(round(DUR[k] * FPS)); d, e = f'{T}/{k}_a', f'{T}/{k}_b'
    if len(F) < N[k]: print('НЕ ХВАТАЕТ', k, len(F), 'из', N[k])
    if not F: K += [None] * n; continue
    st = str([(f[-8:-4], os.path.getmtime(f)) for f in F]); mk = f'{T}/{k}.txt'
    if '--sound' not in sys.argv and (not os.path.exists(mk) or open(mk).read() != st):
        [shutil.rmtree(q, ignore_errors=True) or os.makedirs(q) for q in (d, e)]; [Image.open(f).convert('RGB').save(f'{d}/{i:05d}.png') for i, f in enumerate(F)]; os.chmod(RF + '/rife-ncnn-vulkan', 0o755); X(RF + '/rife-ncnn-vulkan', '-g', -1, '-i', d, '-o', e, '-m', RF + '/rife-v4.6', '-n', len(F) * 2, '-f', '%05d.png'); open(mk, 'w').write(st); print(k, subprocess.run([sys.executable, RT + '/tools/rifecheck.py', d, e], capture_output=True, text=True).stdout.strip()[-160:], flush=True)
    G = sorted(glob.glob(e + '/*.png')); K += (G + G[-1:] * n)[:n]
# --- облачка реплик
ft = lambda s, n='Inter-Bold.otf': ImageFont.truetype(RT + '/fonts/' + n, s); C = {'F': ((255, 158, 62), (38, 18, 6)), 'R': ((222, 238, 255), (14, 32, 60))}; Q = 3
def oblako(who, txt, tail=0, eho=False):                          # пузырь с хвостиком к рыжему; из трубки — без хвостика; у друга — подпись «Рекс» и трубка
    L = txt.split('\\N'); f = ft(56 * Q); m = ImageDraw.Draw(Image.new('L', (9, 9))); w = max(m.textlength(l, font=f) for l in L) + 76 * Q; hh = 66 * Q; h = hh * len(L) + 44 * Q; cap = 40 * Q if who == 'R' else 24 * Q; W, Hh = int(w + 60 * Q), int(h + cap + 70 * Q); im = Image.new('RGBA', (W, Hh), (0, 0, 0, 0)); d = ImageDraw.Draw(im); x, y = 30 * Q, 14 * Q + cap; bg, fg = C[who]
    def telo(dx, dy, a):
        q = Image.new('RGBA', im.size, (0, 0, 0, 0)); g = ImageDraw.Draw(q); g.rounded_rectangle((x + dx, y + dy, x + w + dx, y + h + dy), 34 * Q, fill=bg + (a,)); c = x + w * .5 + dx; e = 1 if tail == 2 else -1; yb = (y + h - 2 * Q if e > 0 else y + 2 * Q) + dy; tail != 1 and g.polygon([(c - 22 * Q, yb), (c + 22 * Q, yb), (c + (0 if e > 0 else 18 * Q), yb + e * 34 * Q)], fill=bg + (a,)); return q
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((x, y + 8 * Q, x + w, y + h + 8 * Q), 34 * Q, fill=(0, 0, 0, 110)); im = Image.alpha_composite(im, sh)
    if eho: im = Image.alpha_composite(im, telo(16 * Q, -12 * Q, 90))
    im = Image.alpha_composite(im, telo(0, 0, 255)); d = ImageDraw.Draw(im)
    for i, l in enumerate(L): d.text((x + w / 2, y + 22 * Q + hh * (i + .5)), l, font=f, fill=fg, anchor='mm')
    if who == 'R': d.rounded_rectangle((x + 18 * Q, y - 34 * Q, x + 18 * Q + 122 * Q, y + 10 * Q), 20 * Q, fill=(58, 120, 214, 255)); d.text((x + 79 * Q, y - 12 * Q), 'Рекс', font=ft(29 * Q), fill='white', anchor='mm')
    return im
POS = {'edet': (360, 940), 'duma': (360, 930), 'fen': (360, 925), 'utka': (262, 945), 'dver': (360, 925), 'ten': (360, 925), 'drug': (360, 930), 'povorot': (330, 930)}
CAP = []
for k in ORDER:
    for who, a, b, s in REP[k]: da = k == 'drug' and who == 'R'; CAP.append((ST[k] + a, ST[k] + b, oblako(who, s, 2 if da else (0 if who == 'F' else 1), 'эхо' in s), (490, 285) if da else POS[k], k))
ZUM = {'krovat': (0, 2.6, .05, .30, .38), 'chasy': (0, 1.5, .04, .4, .6), 'duma': (0, 2, .06, .5, .4), 'utka': (2.5, 4.3, .12, .80, .52), 'dver': (0, 4.6, .09, .45, .40), 'povorot': (0, 3.6, .08, .68, .45)}      # с, до, сила, центр
def kadr(i):
    t = i / FPS; k = max((q for q in ORDER if ST[q] <= t + 1e-6), key=lambda q: ST[q]); u = t - ST[k]; im = Image.open(K[i]).convert('RGB') if K[i] else Image.new('RGB', (576, 1024), (40, 40, 60)); a, b, z, cx, cy = ZUM.get(k, (0, 1, 0, .5, .5)); z = 1 + z * sm(a, b, u); w, h = im.size
    x0, y0 = (w - w / z) * cx, (h - h / z) * cy; v = np.asarray(im.resize((720, 1280), Image.LANCZOS, box=(x0, y0, x0 + w / z, y0 + h / z)), 'f') / 255
    dk = 1
    if k == 'povorot': dk = 1 - sm(5.05, 5.45, u)
    if k == 'ten': v = v ** .74                                   # вид сверху темноват для телефона
    v = v * VI * dk; v = np.clip((v - .5) * 1.05 + .5 + .005, 0, 1); g = v.mean(2, keepdims=True); v = np.clip(g + (v - g) * 1.07, 0, 1); v = v + RG.normal(0, .010, (1280, 720, 1)); im = Image.fromarray((np.clip(v, 0, 1) * 255).astype('u1'))
    for a, b, p, (x, y), _ in CAP:
        if a <= t < b: q = (t - a) / .20; s = (.6 + .4 * sm(0, .7, q) + .07 * bell(.75, .35, q)) / Q; al = min(1, q * 2.5, (b - t) / .10); r = p.resize((int(p.width * s), int(p.height * s)), Image.LANCZOS); r.putalpha(r.getchannel('A').point(lambda c: int(c * al))) if al < 1 else 0; im.paste(r, (int(x - r.width / 2), int(y - r.height / 2)), r)
    return im
yy, xx = np.mgrid[0:1280, 0:720]; VI = (1 - .30 * np.clip((((xx - 360) / 360) ** 2 + ((yy - 640) / 640) ** 2) / 2, 0, 1) ** 1.4)[..., None].astype('f'); RG = np.random.default_rng(5)
if '--list' in sys.argv:
    n = [int((ST[k] + a) * FPS) for k, a in (('edet', 1.6), ('krovat', 1), ('chasy', 1.2), ('duma', 1), ('fen', 1), ('utka', 1.5), ('utka', 3.6), ('dver', 1.8), ('dver', 3.2), ('ten', 2), ('ten', 3.4), ('drug', 1), ('drug', 4.2), ('povorot', 1.9), ('povorot', 3.4), ('povorot', 5))]; s = Image.new('RGB', (8 * 274, 2 * 484)); [s.paste(kadr(i).resize((270, 480)), ((j % 8) * 274, j // 8 * 484)) for j, i in enumerate(n)]; s.save(T + '/list.jpg'); print(T + '/list.jpg'); sys.exit()
if '--sound' not in sys.argv:
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '720x1280', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', T + '/v.mp4'], stdin=subprocess.PIPE)
    for i in range(len(K)): p.stdin.write(kadr(i).tobytes())
    p.stdin.close(); p.wait()
# --- звук: каждый предмет звучит, музыка — крадущийся щипок до появления друга
D = END; m = int(D * SR); A = np.zeros((m + 2 * SR, 2)); m = len(A); t = np.arange(m) / SR; r = np.random.default_rng(1); f = np.fft.rfft(r.normal(size=m)); fq = np.fft.rfftfreq(m, 1 / SR); band = lambda a, b, s=0: (lambda y: y / np.abs(y).max())(np.fft.irfft(f * ((fq > a) & (fq < b)) / np.maximum(fq, a) ** s, m)); env = lambda *P: np.interp(t, *zip(*P)); S = ST
IX = json.load(open(RT + '/assets/sfx-library/index.json')); IX = IX if isinstance(IX, list) else IX.get('items', IX); IX = IX if isinstance(IX, list) else list(IX.values()); IX = {x['id']: RT + '/assets/sfx-library/' + x['file'] for x in IX}; CUE = []
def rd(f, sp=1.): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', f'aresample={SR},asetrate={int(SR * sp)},aresample={SR}', '-ac', '2', '-f', 'f32le', '-'], capture_output=True).stdout, 'f4').reshape(-1, 2).astype(float)
def put(i, at, g=1., sp=1., pan=0., cut=None, frm=0, fi=.005, fo=.06):
    CUE.append(dict(type='lib', id=i, t=round(at, 3), gain=g)); x = rd(IX[i], sp)[int(frm * SR):]; x = x[:int(cut * SR)] if cut else x; x = x / max(1e-6, np.abs(x).max()) * g; a, b = int(fi * SR), int(min(fo, len(x) / SR / 2) * SR); x[:a] *= np.linspace(0, 1, a)[:, None]; x[-b:] *= np.linspace(1, 0, b)[:, None]; k = int(at * SR); x = x[:max(0, m - k)]; A[k:k + len(x)] += x * [1 - max(0, pan), 1 + min(0, pan)]
def syn(x, at, g, pan=0.): k = int(at * SR); x = x[:max(0, m - k)]; A[k:k + len(x)] += (x * g)[:, None] * [1 - max(0, pan), 1 + min(0, pan)]
A += (.010 * band(90, 900, .8))[:, None]                          # тихая комната
from math import pi
def mot(d, f0):                                                   # мотор: взрывы в цилиндрах + гул
    n = np.arange(int(d * SR)) / SR; fr = f0(n); ph = np.cumsum(fr) / SR * 2 * pi; x = np.tanh(2.2 * (np.sin(ph) + .6 * np.sin(2 * ph + .5) + .45 * np.sin(3.02 * ph) + .3 * np.sin(5 * ph))) * (.75 + .25 * np.sin(ph / 2)); nz = np.convolve(r.normal(size=len(n)), np.ones(24) / 24, 'same'); return x * .5 + nz * .5
def guby(d, rate, seed=0):                                        # «бр-р-р» губами: хлопки 26 Гц через резонанс рта
    n = np.arange(int(d * SR)) / SR; q = np.random.default_rng(seed); ph = np.cumsum(rate(n) * (1 + .06 * np.interp(n, np.arange(0, d + .05, .04), q.normal(size=len(np.arange(0, d + .05, .04)))))) / SR; u = ph % 1; pul = np.exp(-u * 7) * (u < .8); vo = np.sin(2 * pi * np.cumsum(118 * (1 + .05 * np.sin(n * 5.2))) / SR); nz = q.normal(size=len(n)); x = pul * (nz * .45 + np.sign(vo) * .5 + vo * .5); Fq = np.fft.rfftfreq(len(x), 1 / SR); Y = np.fft.rfft(x) * (1 / (1 + ((Fq - 420) / 260) ** 2) + .5 / (1 + ((Fq - 1150) / 300) ** 2) + .15 / (1 + ((Fq - 2600) / 700) ** 2)); y = np.fft.irfft(Y, len(x)); y /= np.abs(y).max(); a = int(.04 * SR); y[:a] *= np.linspace(0, 1, a); y[-a:] *= np.linspace(1, 0, a); return y
e1 = mot(3.5, lambda n: 58 + 34 * (1 - np.exp(-n * 1.3)) + 6 * np.sin(n * 2.4) - 46 * np.clip((n - 2.7) / .6, 0, 1)); e1 *= np.interp(np.arange(len(e1)) / SR, [0, .15, .85, 1.0, 2.6, 2.7, 3.35, 3.5], [0, .8, .9, .55, .55, .8, .25, 0]); syn(e1, 0, .30)
A += (.10 * band(120, 1400, .7) * env((0, 0), (.3, 1), (2.6, 1), (3.3, 0), (END, 0)))[:, None]      # дорога
syn(guby(.75, lambda n: 24 + 0 * n, 3) * np.interp(np.arange(int(.75 * SR)) / SR, [0, .75], [0, 1]), S['krovat'] - .75, .22); syn(guby(1.88, lambda n: 27 + 5 * np.sin(n * 5.2) - 14 * np.clip((n - 1.6) / .28, 0, 1), 1), S['krovat'], .55); syn(guby(1.5, lambda n: 25 + 4 * np.sin(n * 5.2 + 1), 2), S['chasy'], .30, -.3); syn(guby(.42, lambda n: 26 - 30 * n, 4), S['duma'], .5)
for i in range(3): put('foley-fabric-touch', S['krovat'] + .15 + i * .6, .22, .9)
for i in range(3): put('click-toggle-soft', S['chasy'] + .15 + i * .38, .28, 1.3 - .25 * (i % 2))
put('click-toggle-on-medium', S['chasy'] + .92, .9, .55); put('click-toggle-off-medium', S['chasy'] + .97, .7, .7)
n = np.arange(int(2.2 * SR)) / SR; ev = np.interp(n, [0, .16, .5, 2.05, 2.2], [0, .3, 1, 1, 0]); fn = np.cumsum(np.interp(n, [0, .5, 2.2], [120, 415, 420])) / SR * 2 * pi; w = r.normal(size=len(n)); W = np.fft.rfft(w); Fq = np.fft.rfftfreq(len(w), 1 / SR); w = np.fft.irfft(W * ((Fq > 300) & (Fq < 4200)) / np.maximum(Fq, 500) ** .6, len(w)); w /= np.abs(w).max(); syn((w * .8 + .16 * np.sin(fn) + .08 * np.sin(2 * fn)) * ev, S['fen'] + .05, .42); put('click-toggle-on-medium', S['fen'] + .04, .6)
def pisk(d, up): n = np.arange(int(d * SR)) / SR; fr = np.interp(n / d, [0, .25, .7, 1], [620 * up, 1050 * up, 980 * up, 560 * up]); ph = np.cumsum(fr) / SR * 2 * pi; x = np.tanh(3 * np.sin(ph) + 1.4 * np.sin(2 * ph)) * (1 + .5 * np.sin(2 * pi * 62 * n)); return x * np.interp(n / d, [0, .08, .8, 1], [0, 1, .8, 0]) + .1 * r.normal(size=len(n)) * np.interp(n / d, [0, .1, 1], [0, 1, 0])
put('foley-fabric-slide', S['utka'] + .72, .35); syn(pisk(.24, 1.), S['utka'] + 1.34, .34, .15); syn(pisk(.30, .93), S['utka'] + 1.74, .34, .15)
put('bsb-door-creak-open', S['dver'] + .75, .30, .92, .45, cut=1.1, fo=.3); put('bsb-door-creak-open', S['dver'] + 2.95, .26, .82, .45, cut=1.4, fo=.35); put('bsb-door-creak-open', S['ten'] + .02, .42, 1.0, .3, cut=1.3, fo=.3)
for i in range(3): put('oc-FEETHmn_ShoeWoodLand_OS_01', S['ten'] + 1.05 + i * .47, .30, .92 + .05 * (i % 2), .3)
for i in range(11): put('click-toggle-soft', S['drug'] + .2 + i * .5, .10 + (.13 if i > 5 else 0), 1.25 - .22 * (i % 2), -.3)          # часы в тишине
for i in range(6): put('click-toggle-soft', S['povorot'] + .2 + i * .5, .20, 1.25 - .22 * (i % 2), .3)
put('oc-CLOTHMvmt_ClothingMovement_OS_01', S['povorot'] + .4, .28, .95); put('oc-CLOTHMvmt_ClothingMovement_OS_01', S['povorot'] + 3.7, .8, .85); put('foley-fabric-slide', S['povorot'] + 4.35, .8, .8); put('foley-fabric-touch', S['povorot'] + 4.8, .6, .7)
syn(guby(.7, lambda n: 22 + 6 * n, 6) * np.linspace(.4, 1, int(.7 * SR)), S['povorot'] + 5.08, .34)          # под одеялом снова «поехал» -> петля
for a, b, p, _, k in CAP: put('click-toggle-on-soft', a, .20, .8)
M = np.zeros(m); PZ = [(0, 146.8), (.5, 220), (1, 174.6), (1.5, 220), (2, 138.6), (2.5, 220), (3, 164.8), (3.25, 174.6), (3.5, 164.8)]
def piz(fr, d=.5): n = np.arange(int(d * SR)) / SR; return sum(np.sin(2 * pi * fr * j * n) / j ** 1.3 * np.exp(-n * (7 + 5 * j)) for j in range(1, 7)) * np.minimum(1, n / .003)
B = .46; q0 = S['chasy']; j = 0
while True:
    stp = False
    for b, fr in PZ:
        at = q0 + (j * 4 + b) * B
        if at > S['drug'] - .1: stp = True; break
        if S['utka'] + 1.25 < at < S['utka'] + 2.7: continue       # «кря» и неловкая тишина
        x = piz(fr) * (.8 if b % 1 == 0 else .55); k = int(at * SR); M[k:k + len(x)] += x[:max(0, m - k)]
    j += 1
    if stp: break
Z = A + (M * .13)[:, None]; Z = Z[:int(D * SR)]; fl = int(.01 * SR); Z[:fl] *= np.linspace(0, 1, fl)[:, None]; Z[-fl:] *= np.linspace(1, 0, fl)[:, None]; Z /= max(1, np.abs(Z).max() / .95); o = wave.open(T + '/a.wav', 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((Z * 32767).astype('<i2').tobytes()); o.close(); json.dump(CUE, open(T + '/cues.json', 'w'))
X('ffmpeg', '-y', '-i', T + '/v.mp4', '-i', T + '/a.wav', '-c:v', 'copy', '-af', 'acompressor=threshold=-18dB:ratio=3:attack=4:release=120,loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', SR, '-t', D, '-movflags', '+faststart', OUT + '/vyehal-720.mp4') if os.path.exists(T + '/v.mp4') else None; print('готово', len(K), D)
