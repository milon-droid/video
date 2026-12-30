"""Сборка v4: $LIB/ka3 (12 к/с) -> RIFE до 24 -> цвет, навигатор, субтитры, голос, предметы, музыка -> render/vyehal-v4-720.mp4. python3 montaj4.py [--sound] [--list] [--part plan …]"""
import os, subprocess, json, glob, sys, shutil, wave, math, numpy as np; from math import pi
from PIL import Image, ImageDraw, ImageFont, ImageFilter; from vremya3 import *
LIB = os.environ.get('LIB', '/tmp/claude-0/s/470318469109/scratchpad'); H = os.path.dirname(os.path.abspath(__file__)); RT = H + '/../../..'; OUT = H + '/../render'; T = LIB + '/mo3'; [os.makedirs(x, exist_ok=True) for x in (OUT, T)]; SR = 48000; S = ST; D = END
X = lambda *a: subprocess.run([str(q) for q in a], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); RF = LIB + '/rife/rife-ncnn-vulkan-20221029-ubuntu'
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a)))); bell = lambda c, w, x: sm(c - w, c, x) * (1 - sm(c, c + w, x))
# --- субтитры: крупно, по смысловым кускам; рыжий тёплый, Рекс голубой
TX = {'01r': ['Ты где?'], '01p': ['Уже выехал!'], '02r': ['Что это было?'], '02p': ['Лежачий\\Nполицейский!'], '03r': ['А что жужжит?'], '03p': ['Электромобиль!'], '04r': ['У тебя\\Nтам дождь?'], '04p': ['Ливень!', 'Дворники\\Nне справляются!'], '05r': ['Странно.', 'А у меня солнце.'], '05p': ['Местами.'], '06p': ['Через двести метров\\Nразвернитесь.'], '06r': ['Я на месте.', 'Жду.'], '07p': ['Всё, я уже\\Nпаркуюсь!'], '07r': ['Долго паркуешься.'], '09p': ['А ты где?'], '09r': ['Уже выехал.']}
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
SY = {'kom': 1010, 'shch': 1000, 'dush': 1000, 'kart': 835, 'dver': 1010, 'lico': 1010, 'rkom': 1100, 'glaz': 1000, 'pol': 1010, 'got': 1010}
UI = Image.open(H + '/../assets/ui_karta.png').convert('RGBA'); UI = UI.resize((720, int(720 * UI.height / UI.width)), Image.LANCZOS); UV, UN = UI.crop((0, 0, 720, 640)), UI.crop((0, 640, 720, UI.height))
yy, xx = np.mgrid[0:1280, 0:720]; VI = (1 - .22 * np.clip((((xx - 360) / 360) ** 2 + ((yy - 640) / 640) ** 2) / 2, 0, 1) ** 1.4)[..., None].astype('f'); RG = np.random.default_rng(5); K = []; PT = []
def kadry(only=None):
    for k in ORDER + ['ptica']:
        n = int(round((DUR | dict(ptica=1.5))[k] * FPS)); F = sorted(f for f in glob.glob(f'{LIB}/ka3/{k}_*.png') if f[-5].isdigit()); a, b = f'{T}/{k}_a', f'{T}/{k}_b'
        if len(F) < (N | dict(ptica=18))[k]: print('НЕ ХВАТАЕТ', k, len(F), 'из', N[k])
        if not F or (only and k not in only): k != 'ptica' and K.extend([None] * n); continue
        st = str([(f[-8:-4], os.path.getmtime(f)) for f in F]); mk = f'{T}/{k}.txt'
        if not os.path.exists(mk) or open(mk).read() != st:
            [shutil.rmtree(q, ignore_errors=True) or os.makedirs(q) for q in (a, b)]; [Image.open(f).convert('RGB').save(f'{a}/{i:05d}.png') for i, f in enumerate(F)]; os.chmod(RF + '/rife-ncnn-vulkan', 0o755); X(RF + '/rife-ncnn-vulkan', '-g', -1, '-i', a, '-o', b, '-m', RF + '/rife-v4.6', '-n', len(F) * 2, '-f', '%05d.png'); open(mk, 'w').write(st); print(k, subprocess.run([sys.executable, RT + '/tools/rifecheck.py', a, b], capture_output=True, text=True).stdout.strip()[-160:], flush=True)
        G = sorted(glob.glob(b + '/*.png')); (PT if k == 'ptica' else K).extend((G + G[-1:] * n)[:n])
def kadr(i):
    t = i / FPS; k = max((q for q in ORDER if S[q] <= t + 1e-6), key=lambda q: S[q]); u = t - S[k]; im = Image.open(K[i]).convert('RGB') if K[i] else Image.new('RGB', (576, 1024), (40, 40, 60)); w, h = im.size
    z = 1 + (.05 * math.exp(-u * 14) if k in ('shch', 'dush', 'kart', 'got', 'pol') else 0); z += .035 * bell(KP + .04, .10, u) if k == 'kap' else 0; x0, y0 = (w - w / z) / 2, (h - h / z) / 2       # короткий «удар» камеры в склейку
    if k == 'dush' and u > a5 - .06: z = 1.30 + .06 * sm(a5, DUR[k], u); x0, y0 = (w - w / z) * .52, (h - h / z) * .42              # «Странно…» — врезаемся ближе в лицо
    v = np.asarray(im.resize((720, 1280), Image.LANCZOS, box=(x0, y0, x0 + w / z, y0 + h / z)), 'f') / 255
    if k in ('pol', 'dver', 'got', 'rkom'): v = v ** .84
    if k == 'dush' and SOL[0] <= u < SOL[0] + SOL[1]:              # вставка: жара — марево, засветка от солнца
        j = min(len(PT) - 1, int((u - SOL[0]) * FPS)); im = Image.open(PT[j]).convert('RGB').resize((720, 1280), Image.LANCZOS); v = np.asarray(im, 'f') / 255; dx = (3.2 * np.sin(yy / 17 + t * 9) + 1.8 * np.sin(yy / 7.3 - t * 13)) * np.clip((yy - 250) / 500, .15, 1); q = np.clip((xx + dx).astype(int), 0, 719); v = v[yy, q]
        b = np.asarray(Image.fromarray((np.clip((v - .80) * 5, 0, 1) * 255).astype('u1')).resize((90, 160), Image.BILINEAR).filter(ImageFilter.GaussianBlur(9)).resize((720, 1280), Image.BICUBIC), 'f') / 255; v = 1 - (1 - v * np.array([1.10, .97, .78], 'f').clip(0, 1.1)) * (1 - b * np.array([.95, .72, .38], 'f')); v = np.clip(v, 0, 1) ** .92
    if 1: v = v * VI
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
env = lambda *P: np.interp(tt, *zip(*P)); IX = json.load(open(RT + '/assets/sfx-library/index.json')); IX = IX if isinstance(IX, list) else IX.get('items', IX); IX = IX if isinstance(IX, list) else list(IX.values()); IX = {x['id']: RT + '/assets/sfx-library/' + x['file'] for x in IX}; IX.update({'bsb-' + n: RT + '/assets/sfx-library/bigsoundbank/' + v['file'] for n, v in json.load(open(RT + '/assets/sfx-library/bigsoundbank/sounds.json')).items()}); CUE = []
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
        if i[2] == 'r' and k != 'rkom': x = np.tanh(filt(x, 330, 3600) * 2.2)
        if i == '03p': b = ns(len(x) / SR)[:len(x), None]; x = filt(x, 120, 2100) * (1 + .22 * np.sin(2 * pi * 13 * b))                # рот в пене
        if i == '06p': x = nos(x)
        x = lev(x) * 1.0; j = int((S[k] + a) * SR); VO_[j:j + len(x)] += x[:m - j]
# ---- звуки: только настоящие записи (BigSoundBank CC0, Oculus CC BY); музыка — «Scheming Weasel (faster)», Kevin MacLeod, CC BY 4.0
def kus(i, at, a, b, g, sp=1., fi=.03, fo=.08, pan=0., F=None):    # кусок записи с a по b (секунды исходника), sp < 1 — замедление вместе с тоном
    x = rd(IX[i])[int(a * SR):int(b * SR)]; n = int(len(x) / sp); q = np.linspace(0, len(x) - 1, n); x = np.stack([np.interp(q, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1); x = F(x) if F else x; x = x / max(1e-6, np.abs(x).max()) * g; u, v = int(fi * SR), int(min(fo, n / SR / 2) * SR); x[:u] *= np.linspace(0, 1, u)[:, None]; x[-v:] *= np.linspace(1, 0, v)[:, None]; k = int(at * SR); x = x[:max(0, m - k)]; A[k:k + len(x)] += x * [1 - max(0, pan), 1 + min(0, pan)]; CUE.append(dict(type='lib', id=i if i[4:].isdigit() is False else 'bsb-' + i, t=round(at, 3), gain=g))
kp = S['kap']; ud = kp + KP
kus('bsb-0170', .05, 8.65, 11.0, .62, fo=.2); kus('bsb-1034', 1.55, .28, 1.40, .55); kus('bsb-1034', 1.55 + 1.30, 2.28, 2.55, .5, fo=.02)                    # храп, телефон завибрировал
kus('bsb-1034', kp, 2.45, 3.00, .55, .36, .01, .05); kus('bsb-0170', kp + .05, 4.75, 5.45, .42, .42, .05, .15); put('bass-sub-drop-long', kp, .34, 1.)           # слоу-мо: те же храп и вибрация, растянутые и низкие
kus('bsb-heartbeat-slow', kp + .15, 0, 1.4, .30, 1., .01, .2) if 'bsb-heartbeat-slow' in IX else None
kus('bsb-1384', ud, .08, .55, .80, .92, .001, .1); put('props-splash', ud, .55, 1.12); put('oc-UIClick_CasualPopsConfirm_OS_01', ud + .28, .42)
q = S['glaz']; kus('bsb-0352', q + .02, 3.45, 3.95, .20); put('oc-CLOTHMvmt_ClothingMovement_OS_03', q + 1.02, .38)
q = S['kom']; kus('bsb-1104', q + DUR['kom'] - .55, 6.0, 6.75, .34)
q = S['pol']; kus('bsb-2453', q - .30, 0, 1.2, .95, .95, .001, .2); kus('bsb-2454', q + .22, .05, .8, .42, .9, .001, .15); put('oc-WOODImpt_LargeWoodDrop_OS_01', q, .40); put('oc-METLImpt_CanDrop_OS_01', q + .16, .38, 1.05, .4, cut=1.3, fo=.4)
q, L_ = S['shch'], DUR['shch']                                   # щётка: живая запись моторчика + щетина
for j in range(int(L_ / .62) + 1):
    a = q + j * .62; z = min(.72, q + L_ - a); g = .20 if j * .62 < .25 or a > q + r3 + d['03p'] else .06
    z > .1 and kus('bsb-1034', a, .62, .62 + z * 1.45, g, 1.45, .06, .06); z > .1 and kus('bsb-0718', a, 1 + j * .9, 1 + j * .9 + z, .22, 1., .05, .05)
q, L_ = S['dush'], DUR['dush']; so = q + SOL[0]; se = so + SOL[1]
def voda_(a, b, g): z = b - a; kus('oc-WATRPlmb_FaucetWaterRun_LOOP_01', a, .5, .5 + min(z, 8), g, 1., .02, .02) if z < 7.5 else [kus('oc-WATRPlmb_FaucetWaterRun_LOOP_01', a + i * 4, .5, .5 + min(4.1, z - i * 4), g, 1., .05, .05) for i in range(int(z / 4) + 1) if z - i * 4 > .15]
voda_(q, so, .20); voda_(se, q + L_, .18); kus('bsb-1295', q, 2, 2 + SOL[0], .14)
TW = .92; KW = int(math.ceil((a5 + .45) / TW))
for j in range(KW * 2):                                           # ладонь-дворник: настоящие дворники в такт руке
    a = q + j * TW / 2 + .02; a < so - .1 and kus('bsb-1509', a, 1.95 + (.98 if j % 2 else 0), 2.45 + (.98 if j % 2 else 0), .30 if j % 2 else .24, 1.15, .02, .08, .2 * (-1) ** j)
tvf = lambda x: filt(x, 260, 3800)
def ptichka(a, z, g, F=None, fi=.004): kus('bsb-1781', a, 3, 3 + z, .34 * g, 1., fi, .03, 0, F); kus('bsb-0822', a, 30, 30 + z, .16 * g, 1., .05, .05, .2, F); kus('bsb-breathless-man', a + .02, 1.0, 1.0 + z * 1.7, .26 * g, 1.7, .02, .05, 0, F); [kus('bsb-1384', a + .12 + i * .31, *((.08, .30), (1.55, 1.85), (3.0, 3.25))[i % 3], .30 * g, 1.25, .001, .05, .3 * (-1) ** i, F) for i in range(int((z - .1) / .31))]
ptichka(so, SOL[1], .50)
q, L_ = S['kart'], DUR['kart']; put('oc-UIAlert_Notification_OS_02', q + .02, .34)
for j in range(int(L_ * 5.8)): put(f"oc-FEETHmn_Shoe{('Wood', 'Dirt', 'Concrete')[j // 5 % 3]}Run_OS_0{1 + j % 5}", q + .04 + j / 5.8, .22, 1.1 + .04 * (j % 3), .25 * (-1) ** j)
kus('bsb-1104', q + 1.0, 2.8, 3.6, .22)
q = S['got']; put('oc-CLOTHMvmt_ClothingMovement_OS_02', q + .05, .28); kus('bsb-1320', q + DUR['got'] - .62, 4.0 * 5.5 / 7.2, 4.0 * 5.5 / 7.2 + .6, .5, 1.1)
q = S['dver']; kus('bsb-1702', q - .02, .05, 1.0, .75, 1., .002, .3); kus('bsb-0155' if 'bsb-0155' in IX else 'bsb-wind-whistle-chimney', q + .25, 6, 6 + DUR['dver'] + DUR['lico'] - .3, .20, 1., .4, .05); kus('bsb-1384', q + .95, .08, .5, .22, .8)       # пусто: сквозняк в подъезде, капля
q = S['rkom']; ptichka(q, 1.0, 1.0, None); ptichka(q + .95, DUR['rkom'] - .95, .42, tvf, .05); kus('oc-CLOTHMvmt_ClothingMovement_OS_01', q + 1.55, 0, .6, .22)
# ---- музыка: одна живая запись; под каплю тормозит вместе с картинкой, на пустой двери обрывается, последний удар — после «Уже выехал»
MX = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', LIB + '/mu/Scheming_Weasel_faster.mp3', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, 'f4').reshape(-1, 2).astype(float); MX = MX / np.sqrt((MX ** 2).mean()) * .085; M = np.zeros((m, 2))
def muz(at, frm, z, g=1., fi=.005, fo=.02, sp=None):
    n = int(z * SR); t_ = np.arange(n) / SR; w = np.ones(n) if sp is None else np.interp(t_, *zip(*sp)); q = frm * SR + np.cumsum(w); q = np.clip(q, 0, len(MX) - 1); x = np.stack([np.interp(q, np.arange(len(MX)), MX[:, c]) for c in (0, 1)], 1) * g; u, v = int(fi * SR), int(fo * SR); x[:u] *= np.linspace(0, 1, u)[:, None]; x[-v:] *= np.linspace(1, 0, v)[:, None]; k = int(at * SR); M[k:k + n] += x[:m - k]
muz(.0, .37, kp + KP, .60, .01, .02, [(0, 1), (kp - .06, 1), (kp + .16, .36), (kp + KP, .30)])
muz(S['kom'], 1.44, S['dver'] - .10 - S['kom'], 1.0, .003, .05); M *= np.interp(tt, [0, so - .002, so, se - .002, se, END + 2], [1, 1, .0, .0, 1, 1])[:, None]      # на «солнце» музыка пропадает — слышно только пекло
fin = S['rkom'] + 1.9 + d['09r'] + .30; muz(fin - .45, 84.72 - .45, 1.9, 1.15, .05, .3)
def ogv(x, w=.05): n = int(w * SR); e = np.convolve((x ** 2).mean(1), np.ones(n) / n, 'same') ** .5; return e
e = ogv(VO_, .12); du = 1 / (1 + (e / .030) ** 1.4 * 1.6); n_ = int(.05 * SR); du = np.convolve(du, np.ones(n_) / n_, 'same')[:, None]; Z = VO_ * 1.0 + A * (.15 + .85 * du) * .85 + M * (.03 + .97 * du) * .50
Z = Z[:int(D * SR)]; fl = int(.01 * SR); Z[:fl] *= np.linspace(0, 1, fl)[:, None]; Z[-fl:] *= np.linspace(1, 0, fl)[:, None]; Z = np.tanh(Z * 1.5) / 1.5; Z /= max(1, np.abs(Z).max() / .95)
def wr(f, x): o = wave.open(f, 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); o.close()
wr(T + '/a.wav', Z); wr(T + '/vo.wav', VO_[:len(Z)]); wr(T + '/fon.wav', (Z - VO_[:len(Z)])); json.dump(CUE, open(T + '/cues.json', 'w'))
g = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
for k in ORDER:
    for i, a in REP[k]: j, q = int((S[k] + a) * SR), int(d[i] * SR); fo_ = (A * (.15 + .85 * du) * .85 + M * (.03 + .97 * du) * .50)[j:j + q]; print(i, 'голос громче фона на', round(g(VO_[j:j + q]) - g(fo_), 1), 'дБ')
if os.path.exists(T + '/v.mp4'): X('ffmpeg', '-y', '-i', T + '/v.mp4', '-i', T + '/a.wav', '-c:v', 'copy', '-af', 'acompressor=threshold=-18dB:ratio=2.5:attack=5:release=140,loudnorm=I=-13.6:TP=-2.5:LRA=9,alimiter=limit=0.80:level=false', '-c:a', 'aac', '-b:a', '192k', '-ar', SR, '-t', D, '-movflags', '+faststart', OUT + '/vyehal-v4-720.mp4')
print('готово', len(K), D)
