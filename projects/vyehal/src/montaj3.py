"""Сборка v3: $LIB/ka3 (12 к/с) -> RIFE до 24 -> цвет, навигатор, субтитры, голос, предметы, музыка -> render/vyehal-v3-720.mp4. python3 montaj3.py [--sound] [--list] [--part plan …]"""
import os, subprocess, json, glob, sys, shutil, wave, math, numpy as np; from math import pi
from PIL import Image, ImageDraw, ImageFont; from vremya3 import *
LIB = os.environ.get('LIB', '/tmp/claude-0/s/470318469109/scratchpad'); H = os.path.dirname(os.path.abspath(__file__)); RT = H + '/../../..'; OUT = H + '/../render'; T = LIB + '/mo3'; [os.makedirs(x, exist_ok=True) for x in (OUT, T)]; SR = 48000; S = ST; D = END
X = lambda *a: subprocess.run([str(q) for q in a], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); RF = LIB + '/rife/rife-ncnn-vulkan-20221029-ubuntu'
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a)))); bell = lambda c, w, x: sm(c - w, c, x) * (1 - sm(c, c + w, x))
# --- субтитры: крупно, по смысловым кускам; рыжий тёплый, Рекс голубой
TX = {'01r': ['Ты где?'], '01p': ['Уже выехал!'], '02r': ['Что это было?'], '02p': ['Лежачий\\Nполицейский!'], '03r': ['А что жужжит?'], '03p': ['Электромобиль!'], '04r': ['У тебя\\Nтам дождь?'], '04p': ['Ливень!', 'Дворники\\Nне справляются!'], '05r': ['Странно.', 'А у меня солнце.'], '05p': ['Местами.'], '06p': ['Через двести метров\\Nразвернитесь.'], '06r': ['Я на месте.', 'Жду.'], '07p': ['Всё, я уже\\Nпаркуюсь!'], '07r': ['Долго паркуешься.'], '08p': ['Абонент временно\\Nнедоступен.']}
Q = 2; ft = lambda s, n='Inter-Bold.otf': ImageFont.truetype(RT + '/fonts/' + n, s); COL = {'F': (255, 190, 92), 'R': (150, 214, 255)}
def titr(s, who):
    L = s.split('\\N'); f = ft(58 * Q); m = ImageDraw.Draw(Image.new('L', (9, 9))); w = int(max(m.textlength(l, font=f) for l in L)) + 40 * Q; h = 70 * Q * len(L) + 30 * Q; im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for i, l in enumerate(L): y = 15 * Q + 70 * Q * (i + .5); d.text((w / 2, y + 4 * Q), l, font=f, fill=(0, 0, 0, 120), anchor='mm', stroke_width=7 * Q, stroke_fill=(0, 0, 0, 110)); d.text((w / 2, y), l, font=f, fill=COL[who], anchor='mm', stroke_width=5 * Q, stroke_fill=(16, 14, 20))
    return im
def kuski(i):                                                    # начало второго куска — по самой длинной паузе в записи
    e = ogib(i); n = len(TX[i])
    if n == 1: return [0]
    b = e < .30; best = (0, len(e) // 3); j = 0
    while j < len(e):
        if b[j]:
            k = j
            while k < len(e) and b[k]: k += 1
            if j > 2 and k < len(e) - 2 and k - j > best[0]: best = (k - j, k)
            j = k
        j += 1
    return [0, best[1] / KEY]
CAP = []
for k in ORDER:
    for i, a in REP[k]:
        z = kuski(i); who = KOGO[i[2]]
        for j, s in enumerate(TX[i]): b = a + (z[j + 1] if j + 1 < len(z) else d[i] + .22); CAP.append((S[k] + a + z[j], min(S[k] + b, S[k] + DUR[k]), titr(s, who), k, i))
SY = {'kom': 1010, 'shch': 1000, 'dush': 1000, 'kart': 835, 'dver': 1010, 'glazok': 1065, 'glaz': 1000, 'pol': 1010, 'got': 1010}
UI = Image.open(H + '/../assets/ui_karta.png').convert('RGBA'); UI = UI.resize((720, int(720 * UI.height / UI.width)), Image.LANCZOS); UV, UN = UI.crop((0, 0, 720, 640)), UI.crop((0, 640, 720, UI.height))
yy, xx = np.mgrid[0:1280, 0:720]; VI = (1 - .22 * np.clip((((xx - 360) / 360) ** 2 + ((yy - 640) / 640) ** 2) / 2, 0, 1) ** 1.4)[..., None].astype('f'); RG = np.random.default_rng(5); K = []
def kadry(only=None):
    for k in ORDER:
        n = int(round(DUR[k] * FPS)); F = sorted(f for f in glob.glob(f'{LIB}/ka3/{k}_*.png') if f[-5].isdigit()); a, b = f'{T}/{k}_a', f'{T}/{k}_b'
        if len(F) < N[k]: print('НЕ ХВАТАЕТ', k, len(F), 'из', N[k])
        if not F or (only and k not in only): K.extend([None] * n); continue
        st = str([(f[-8:-4], os.path.getmtime(f)) for f in F]); mk = f'{T}/{k}.txt'
        if not os.path.exists(mk) or open(mk).read() != st:
            [shutil.rmtree(q, ignore_errors=True) or os.makedirs(q) for q in (a, b)]; [Image.open(f).convert('RGB').save(f'{a}/{i:05d}.png') for i, f in enumerate(F)]; os.chmod(RF + '/rife-ncnn-vulkan', 0o755); X(RF + '/rife-ncnn-vulkan', '-g', -1, '-i', a, '-o', b, '-m', RF + '/rife-v4.6', '-n', len(F) * 2, '-f', '%05d.png'); open(mk, 'w').write(st); print(k, subprocess.run([sys.executable, RT + '/tools/rifecheck.py', a, b], capture_output=True, text=True).stdout.strip()[-160:], flush=True)
        G = sorted(glob.glob(b + '/*.png')); K.extend((G + G[-1:] * n)[:n])
def kadr(i):
    t = i / FPS; k = max((q for q in ORDER if S[q] <= t + 1e-6), key=lambda q: S[q]); u = t - S[k]; im = Image.open(K[i]).convert('RGB') if K[i] else Image.new('RGB', (576, 1024), (40, 40, 60)); w, h = im.size
    z = 1 + (.05 * math.exp(-u * 14) if k in ('shch', 'dush', 'kart', 'got', 'lico', 'pol') else 0); z += .035 * bell(.30, .12, u) if k == 'shl' else 0; x0, y0 = (w - w / z) / 2, (h - h / z) / 2       # короткий «удар» камеры в склейку
    if k == 'dush' and u > a5 - .06: z = 1.30 + .06 * sm(a5, DUR[k], u); x0, y0 = (w - w / z) * .52, (h - h / z) * .42              # «Странно…» — врезаемся ближе в лицо
    v = np.asarray(im.resize((720, 1280), Image.LANCZOS, box=(x0, y0, x0 + w / z, y0 + h / z)), 'f') / 255
    if k in ('pol', 'dver', 'zakr', 'got'): v = v ** .84
    if k != 'glazok': v = v * VI
    v = np.clip((v - .5) * 1.05 + .505, 0, 1); g = v.mean(2, keepdims=True); v = np.clip(g + (v - g) * 1.08, 0, 1) + RG.normal(0, .008, (1280, 720, 1)); im = Image.fromarray((np.clip(v, 0, 1) * 255).astype('u1'))
    if k == 'kart':
        a = sm(.35, .75, u) - sm(DUR[k] - .30, DUR[k] - .05, u); o = lambda q: 1 + .06 * math.sin(min(1, q) * pi); im.paste(UV, (0, int(-300 * (1 - a)) + 40), UV); im.paste(UN, (0, 640 - 180 + int(420 * (1 - a))), UN) if 0 else im.paste(UN, (0, 640 + int(420 * (1 - a))), UN)
    for a, b, p, c, _ in CAP:
        if a <= t < b: q = (t - a) / .16; s = (.72 + .28 * sm(0, .7, q) + .06 * bell(.75, .35, q)) / Q; al = min(1, q * 2.5, (b - t) / .08); r = p.resize((int(p.width * s), int(p.height * s)), Image.LANCZOS); al < 1 and r.putalpha(r.getchannel('A').point(lambda c: int(c * al))); im.paste(r, (int(360 - r.width / 2), int(SY[c] - r.height / 2)), r)
    return im
if '--list' in sys.argv:
    kadry(); n = [int((S[k] + DUR[k] * f) * FPS) for k in ORDER for f in ((.35, .8) if DUR[k] > 1.9 else (.7,))]; s = Image.new('RGB', (9 * 204, -(-len(n) // 9) * 362)); [s.paste(kadr(i).resize((200, 356)), (j % 9 * 204, j // 9 * 362)) for j, i in enumerate(n)]; s.save(T + '/list.jpg', quality=90); print(T + '/list.jpg'); sys.exit()
if '--sound' not in sys.argv:
    kadry(); p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '720x1280', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', T + '/v.mp4'], stdin=subprocess.PIPE)
    for i in range(len(K)): p.stdin.write(kadr(i).tobytes())
    p.stdin.close(); p.wait()
# ================= звук
m = int((D + 2) * SR); A = np.zeros((m, 2)); VO_ = np.zeros((m, 2)); r = np.random.default_rng(1); fq = np.fft.rfftfreq(m, 1 / SR); W0 = np.fft.rfft(r.normal(size=m)); tt = np.arange(m) / SR
def band(a, b, s=0): y = np.fft.irfft(W0 * ((fq > a) & (fq < b)) / np.maximum(fq, a) ** s, m); return y / np.abs(y).max()
env = lambda *P: np.interp(tt, *zip(*P)); IX = json.load(open(RT + '/assets/sfx-library/index.json')); IX = IX if isinstance(IX, list) else IX.get('items', IX); IX = IX if isinstance(IX, list) else list(IX.values()); IX = {x['id']: RT + '/assets/sfx-library/' + x['file'] for x in IX}; CUE = []
def rd(f, sp=1.): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', f'aresample={SR},asetrate={int(SR * sp)},aresample={SR}', '-ac', '2', '-f', 'f32le', '-'], capture_output=True).stdout, 'f4').reshape(-1, 2).astype(float)
def put(i, at, g=1., sp=1., pan=0., cut=None, frm=0, fi=.004, fo=.06, B=None):
    B = A if B is None else B; CUE.append(dict(type='lib', id=i, t=round(at, 3), gain=g)); x = rd(IX[i], sp)[int(frm * SR):].copy(); x = x[:int(cut * SR)] if cut else x; x = x / max(1e-6, np.abs(x).max()) * g; a, b = int(fi * SR), int(min(fo, len(x) / SR / 2) * SR); x[:a] *= np.linspace(0, 1, a)[:, None]; x[-b:] *= np.linspace(1, 0, b)[:, None]; k = int(at * SR); x = x[:max(0, m - k)]; B[k:k + len(x)] += x * [1 - max(0, pan), 1 + min(0, pan)]
def syn(x, at, g, pan=0., B=None): B = A if B is None else B; k = int(at * SR); x = x[:max(0, m - k)]; B[k:k + len(x)] += (x * g)[:, None] * [1 - max(0, pan), 1 + min(0, pan)]
ns = lambda q: np.arange(int(q * SR)) / SR
# голос: рыжий рядом, Рекс из трубки (полоса телефона), в дверях — живой; за дверью рыжий глухой, гнусавый
def filt(x, a, b, k=1.): X_ = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR)[:, None]; g = 1 / (1 + (a / np.maximum(f, 1)) ** 6) / (1 + (f / b) ** 6); return np.fft.irfft(X_ * (g * k + (1 - k)), len(x), axis=0)
def nos(x): X_ = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR)[:, None]; return np.fft.irfft(X_ * (.35 + 2.2 * np.exp(-((f - 1000) / 330) ** 2) + .9 * np.exp(-((f - 2400) / 500) ** 2)) / (1 + (f / 4200) ** 6), len(x), axis=0)      # «зажал нос»: голос навигатора
def lev(x): e = np.sqrt((x ** 2).mean(1)); return x / np.sqrt((e[e > e.max() * .12] ** 2).mean()) * .135
for k in ORDER:
    for i, a in REP[k]:
        x = rd(VO + i + '.wav'); n = int(.05 * SR); x[-n:] *= np.linspace(1, 0, n)[:, None]
        if i[2] == 'r' and k != 'dver': x = np.tanh(filt(x, 330, 3600) * 2.2)
        if i == '03p': b = ns(len(x) / SR)[:len(x), None]; x = filt(x, 120, 2100) * (1 + .22 * np.sin(2 * pi * 13 * b))                # рот в пене
        if i == '06p': x = nos(x)
        if i == '08p': x = filt(nos(x), 200, 2300); e = np.zeros_like(x); q = int(.021 * SR); e[q:] = x[:-q] * .35; x = x + e
        x = lev(x) * (1.0 if i != '07r' else 1.12); j = int((S[k] + a) * SR); VO_[j:j + len(x)] += x[:m - j]
# комната, дыхание, звонок
A += (.007 * band(90, 900, .8))[:, None]; z0 = S['son']
def hrp(q, vd):                                                  # храп: вдох — рокот нёба (пачка импульсов ~38 Гц через «горло»), выдох — «пф-ф» губами
    n = ns(q); u = n / q; f = 34 + 16 * np.sin(pi * u) * vd; ph = np.cumsum(f * (1 + .10 * np.interp(n, np.arange(0, q + .05, .05), r.normal(size=len(np.arange(0, q + .05, .05)))))) / SR; im = np.exp(-(ph % 1) * (6 if vd else 9)); x = r.normal(size=len(n)) * im; X_ = np.fft.rfft(x); w = np.fft.rfftfreq(len(x), 1 / SR); c = ((230, 90, 1.), (620, 160, .8), (1250, 260, .35)) if vd else ((900, 500, .5), (2600, 1100, .35)); y = np.fft.irfft(X_ * sum(g * np.exp(-((w - a) / b) ** 2) for a, b, g in c), len(x)); y *= np.sin(pi * np.clip(u, 0, 1) ** (.7 if vd else .5)) ** .8; return y / np.abs(y).max()
for a in np.arange(z0 - 6, S['kap'], 3.0):                       # в фазе с ртом и грудью: вдох 1.5 с, выдох 1.5 с
    g = 1 if a < z0 - 1 else .5
    a > -.01 and syn(hrp(1.30, 1), a + .05, .42 * g); a + 1.55 > 0 and a + 2.8 < S['kap'] + .3 and syn(hrp(1.05, 0), a + 1.60, .15 * g)
put('bsb-drops-water', 1.2, .10, .8, cut=.5)
for a in (z0 - 1.01, z0 + .10, z0 + 1.21, z0 + 2.32): put('phone-vibrate-table', a, .42, 1.0)
mel = ((0, 659), (.12, 784), (.24, 988), (.42, 784), (.54, 988))
def din(f, q=.34): n = ns(q); return (np.sin(2 * pi * f * n) + .35 * np.sin(4 * pi * f * n) * np.exp(-n * 9) + .12 * np.sin(6.01 * pi * f * n)) * np.exp(-n * 8) * np.minimum(1, n / .004)
for a in (z0 - 1.01, z0 + .10, z0 + 1.21, z0 + 2.32): [syn(din(f), a + b, .085) for b, f in mel]
k0, k1, k2 = S['kap'], S['pov'], S['shl']                          # слоу-мо: звонок тянется вниз, сердце, хрусталь капли
for b, f in mel: syn(din(f * .5, 1.5) * .8, k0 + .1 + b * 3.2, .075)
def ser(q=.5): n = ns(q); return np.sin(2 * pi * (46 * n + 26 * (1 - np.exp(-n * 24)) / 24 * 3)) * np.exp(-n * 9)
for a in np.arange(k0 + .15, k2 - .1, .62): syn(ser(), a, .50); syn(ser(), a + .17, .32); syn(din(131, .3), a, .06); syn(din(131, .3), a + .17, .04)
for j, (a, f) in enumerate(((.05, 1319), (.72, 1568), (1.38, 1976), (1.95, 2349), (2.5, 2637))): syn(din(f, 1.4), k0 + a, .045, .3 * (-1) ** j)
n = ns(k2 - k0); syn(np.sin(2 * pi * np.cumsum(np.interp(n, [0, n[-1]], [110, 220])) / SR) * np.interp(n, [0, 1.2, n[-1] - .03, n[-1]], [0, .5, 1, 0]) + .5 * np.sin(2 * pi * np.cumsum(np.interp(n, [0, n[-1]], [165, 330])) / SR) * np.interp(n, [0, 2, n[-1] - .03, n[-1]], [0, .3, 1, 0]), k0, .07)
put('props-splash', k2 + .02, .75, .92); put('bsb-drops-water', k2 + .22, .35, cut=.8); put('oc-UIClick_CasualPopsConfirm_OS_01', k2 + .30, .5); put('notification-success-pluck', k2 + .36, .34)
# падение, лежачий полицейский
q = S['kom']; put('oc-CLOTHMvmt_ClothingMovement_OS_03', S['glaz'] + (1.0 if DUR['glaz'] > 1.3 else .75), .35); put('notification-attention-soft', S['glaz'] + 1.02, .30, 1.2); put('oc-CLOTHMvmt_ClothingMovement_OS_01', q + DUR['kom'] - .45, .55)
q = S['pol']; put('impact-heavy-firm', q, .85, .9); put('oc-WOODImpt_LargeWoodDrop_OS_01', q + .01, .55); put('foley-glass-touch', q + .10, .4, .8); put('oc-METLImpt_CanDrop_OS_01', q + .16, .42, 1.05, .4, cut=1.3, fo=.4); put('oc-FEETHmn_ShoeWoodLand_OS_01', q + .34, .4, .8)
# щётка: мотор 180 Гц + щетина, плевок пены
q, L_ = S['shch'], DUR['shch']; n = ns(L_); f0 = 178 + 14 * np.sin(2 * pi * 2.6 * n); ph = 2 * pi * np.cumsum(f0) / SR; bz = (np.sign(np.sin(ph)) * .30 + .6 * np.sin(ph) + .35 * np.sin(2 * ph) + .3 * np.sin(5 * ph)) * .5 + r.normal(size=len(n)) * .16 * (.5 + .5 * np.abs(np.sin(2 * pi * 2.6 * n / 2))); duck = np.interp(n, [0, .04, .22, .32, r3 + d['03p'], r3 + d['03p'] + .1, L_ - .02, L_], [0, 1, 1, .30, .30, 1, 1, 0]); syn(bz * duck, q, .15); put('click-toggle-on-medium', q + .01, .4)
# душ: вода, скрип ладони по стеклу
q, L_ = S['dush'], DUR['dush']; x = rd(IX['oc-WATRPlmb_FaucetWaterRun_LOOP_01']); x = np.tile(x, (int(L_ * SR / len(x)) + 2, 1))[:int(L_ * SR)]; x = x / np.abs(x).max(); e = np.interp(ns(L_)[:len(x)], [0, .05, a5, a5 + .5, L_ - .03, L_], [0, 1, 1, .42, .42, 0]); j = int(q * SR); A[j:j + len(x)] += x * e[:len(x), None] * .24; CUE.append(dict(type='lib', id='oc-WATRPlmb_FaucetWaterRun_LOOP_01', t=round(q, 3), gain=.24))
def skrip(q, up): n = ns(q); f = 620 + 260 * np.sin(pi * n / q) * up; ph = 2 * pi * np.cumsum(f * (1 + .02 * r.normal(size=len(n)).cumsum() / 60)) / SR; return np.tanh(1.8 * np.sin(ph) + .9 * np.sin(2.01 * ph)) * (.55 + .45 * np.sin(2 * pi * 47 * n)) * np.sin(pi * n / q) ** .6
TW = .92; KW = int(math.ceil((a5 + .45) / TW))
for j in range(KW * 2): syn(skrip(.30, 1 if j % 2 else .5), q + j * TW / 2 + .08, .055 if any(S['dush'] + a - .1 < q + j * TW / 2 < S['dush'] + a + d[i] for i, a in REP['dush']) else .10, .2 * (-1) ** j)
# карта: сигнал навигатора, бег
q, L_ = S['kart'], DUR['kart']; put('oc-UIAlert_Notification_OS_02', q + .40, .42); put('oc-UIClick_CasualPopsConfirm_OS_01', q + .62, .28)
for j in range(int(L_ * 4.6) - 1): put(f"oc-FEETHmn_Shoe{('Wood', 'Dirt', 'Concrete')[j // 5 % 3]}Run_OS_0{1 + j % 5}", q + .10 + j / 4.6, .20, 1.1 + .04 * (j % 3), .25 * (-1) ** j)
put('foley-fabric-slide', q + 1.55, .35); put('oc-OBJKey_KeyDrop_OS_01', q + 5.2, .34, cut=.9)
q = S['got']; put('oc-CLOTHMvmt_ClothingMovement_OS_02', q + .05, .30); put('oc-DOORHdwr_FrontDoorKnob_OS_01', q + DUR['got'] - .42, .75, cut=.5)
q = S['dver']; put('oc-DOORWood_FrontDoorOpen_OS_01', q, .85, 1.05); put('oc-DSGNImpt_ImpactCreepyReverb_OS_01', q + .40, .22, 1.1, cut=1.6, fo=.8); A += (.013 * band(100, 1500, .7) * env((0, 0), (q, 0), (q + .3, 1), (END, 1)))[:, None]
for j in range(3): put('oc-CLOCKTick_ClockCreepy_OS_01', q + .62 + j * .5, .26, cut=.4)
put('bsb-door-creak-close', S['zakr'] + .05, .45, .95, cut=1.15, fo=.1); put('oc-DOORWood_FrontDoorClose_OS_01', S['zakr'] + 1.16, .60, cut=.8, fo=.3); put('oc-MECHLock_DoorLockKey_OS_01', S['glazok'] + .05, .40, cut=.5)
[syn(din(480, .22) * 1.0, S['glazok'] + .45 + d['08p'] + .15 + j * .42, .10) for j in range(3)]                   # гудки «занято» — и тишина под наезд
# --- музыка: суетливый щипок + контрабас + щётки; такт начинается с каждой склейки; на «солнце» срыв, на открытой двери — обрыв
M = np.zeros((m, 2)); BP = 148; B_ = 60 / BP
def piz(f, g=1., q=.42): n = ns(q); syn(sum(np.sin(2 * pi * f * j * n * (1 + .0004 * j * j)) / j ** 1.15 * np.exp(-n * (8 + 5 * j)) for j in range(1, 8)) * np.minimum(1, n / .002), piz.t, g * .115, piz.p, M)
def bas(f, at, g=1.): n = ns(.34); syn(sum(np.sin(2 * pi * f * j * n) / j ** 1.0 * np.exp(-n * (6 + 3 * j)) for j in range(1, 7)) * np.minimum(1, n / .004), at, g * .20, 0, M)
def shaker(at, g): n = ns(.06); x = r.normal(size=len(n)); x = np.diff(x, prepend=0); syn(x * np.exp(-n * 70), at, g * .05, .25, M)
def bum(at, g): n = ns(.22); syn(np.sin(2 * pi * (58 * n + 5.5 * (1 - np.exp(-n * 40)))) * np.exp(-n * 16) + .25 * r.normal(size=len(n)) * np.exp(-n * 160), at, g * .34, 0, M)
def hlop(at, g): n = ns(.14); x = r.normal(size=len(n)); x = np.convolve(x, [1, 0, -1], 'same'); syn(x * (np.exp(-n * 34) + .6 * np.exp(-abs(n - .012) * 260)), at, g * .075, -.1, M)
nt = lambda s: 440 * 2 ** ((s - 69) / 12); LAD = [(50, (62, 65, 69, 74)), (50, (62, 65, 69, 74)), (55, (62, 67, 70, 74)), (57, (61, 64, 69, 73))]; RIF = [(0, 0), (.5, 2), (1, 1), (1.5, 3), (1.75, 2), (2, 1), (2.5, 2), (3, 0), (3.25, 1), (3.5, 2)]
def igra(a, b, en, tr=0, st=0):                                    # участок [a,b): en — насыщенность 1..3
    j = 0
    while True:
        t0 = a + j * 4 * B_
        if t0 >= b - .05: break
        rt, ch = LAD[(j + st) % 4]
        for q, c in RIF:
            piz.t = t0 + q * B_; piz.p = .3 * math.sin(q * 2)
            if piz.t < b - .04: piz(nt(ch[c] + tr), .9 if q % 1 == 0 else .62); en > 2 and piz(nt(ch[c] + 12 + tr), .36)
        for q in range(8):
            x = t0 + q * .5 * B_
            if x < b - .04: shaker(x, 1 if q % 2 else .5); en > 1 and q % 4 == 0 and bum(x, 1); en > 1 and q % 4 == 2 and hlop(x, 1); q % 2 == 0 and bas(nt(rt - 12 + (7 if q % 4 == 2 else 0) + tr), x)
        j += 1
    hit(b) if 0 else None
def hit(at, g=1.): bum(at, 1.4 * g); [setattr(piz, 't', at) or setattr(piz, 'p', p) or piz(nt(s), 1.1 * g, .7) for s, p in ((50, 0), (57, -.3), (62, .3), (65, .1), (69, -.1))]
hit(S['kom']); igra(S['kom'] + 0, S['pol'], 1); hit(S['pol'], 1.2); igra(S['pol'] + 2 * B_, S['shch'], 1, 0, 1); hit(S['shch']); igra(S['shch'], S['dush'], 2, 0, 2); hit(S['dush']); z = S['dush'] + a5 + d['05r'] * .52; igra(S['dush'], z, 2, 2); hit(S['kart'], 1.2); igra(S['kart'], S['got'], 3, 3); hit(S['got']); igra(S['got'], S['dver'] - .36, 3, 5)
if 1: piz.p = 0; [setattr(piz, 't', S['dush'] + a5p + d['05p'] + .05 + j * .11) or piz(nt(s), .8) for j, s in enumerate((69, 68, 67, 66))]             # «местами» — сползает
def ogv(x, w=.05): n = int(w * SR); e = np.convolve((x ** 2).mean(1), np.ones(n) / n, 'same') ** .5; return e
e = ogv(VO_, .12); du = 1 / (1 + (e / .030) ** 1.4 * 1.6); n_ = int(.05 * SR); du = np.convolve(du, np.ones(n_) / n_, 'same')[:, None]; Z = VO_ * 1.0 + A * (.15 + .85 * du) * .85 + M * (.03 + .97 * du) * .50
Z = Z[:int(D * SR)]; fl = int(.01 * SR); Z[:fl] *= np.linspace(0, 1, fl)[:, None]; Z[-fl:] *= np.linspace(1, 0, fl)[:, None]; Z = np.tanh(Z * 1.5) / 1.5; Z /= max(1, np.abs(Z).max() / .95)
def wr(f, x): o = wave.open(f, 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); o.close()
wr(T + '/a.wav', Z); wr(T + '/vo.wav', VO_[:len(Z)]); wr(T + '/fon.wav', (Z - VO_[:len(Z)])); json.dump(CUE, open(T + '/cues.json', 'w'))
g = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
for k in ORDER:
    for i, a in REP[k]: j, q = int((S[k] + a) * SR), int(d[i] * SR); fo_ = (A * (.15 + .85 * du) * .85 + M * (.03 + .97 * du) * .50)[j:j + q]; print(i, 'голос громче фона на', round(g(VO_[j:j + q]) - g(fo_), 1), 'дБ')
if os.path.exists(T + '/v.mp4'): X('ffmpeg', '-y', '-i', T + '/v.mp4', '-i', T + '/a.wav', '-c:v', 'copy', '-af', 'acompressor=threshold=-18dB:ratio=2.5:attack=5:release=140,loudnorm=I=-14:TP=-2.2:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', SR, '-t', D, '-movflags', '+faststart', OUT + '/vyehal-v3-720.mp4')
print('готово', len(K), D)
