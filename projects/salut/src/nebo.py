"""Живое ночное небо поверх снятого: Млечный Путь (Poly Haven «rogland clear night», CC0, 8K), мерцание звёзд, далёкие новогодние салюты.
Небо привязано к камере плана: каждый пиксель смотрит в свою точку панорамы, поэтому звёзды стоят на месте, когда камера едет."""
import os, math, numpy as np, cv2, ogni
W, H = 720, 1280; F = os.environ.get('NEBO', '/tmp/claude-0/s/844599000050/scratchpad/big/ph/rogland_clear_night.tm.jpg'); _I = None
# план: (где центр кадра на панораме 0..1, приподнять на градусов, сила неба, сила снятого, сколько далёких салютов, край наклона)
N = dict(lunadisk=(.46, 34, 1., .9, 0), stol=(.46, 26, .9, .9, 0), polet=(.46, 30, .8, .6, 0), nebo=(.46, 9, .55, .75, 0), shkola=(.47, 9, .6, .8, 0), bashnya=(.885, 17, .75, .65, 2), signal=(.455, 9, .85, .6, 4), signal2=(.47, 9, .75, .6, 0), signal3=(.44, 9, .85, .6, 4), motor=(.46, 32, .85, .6, 3), palka=(.87, 17, .85, .6, 4), telefon=(.465, 9, .6, .9, 0), vbok=(.46, 32, .85, .6, 2), stup=(.46, 32, .85, .6, 4), duga=(.45, 9, .65, .9, 0), sravn=(.47, 9, .65, .9, 0), fin=(.46, 9, .6, .75, 0))
def pano():
    global _I
    if _I is None: im = cv2.imread(F)[:2300, :, ::-1]; _I = im
    return _I
gx, gy = np.meshgrid(np.arange(0, W + 8, 8), np.arange(0, H + 8, 8))
def luchi(cam): R = cam.m[:3, :3]; d = np.stack([(gx - W / 2) / cam.f, (H / 2 - gy) / cam.f, -np.ones_like(gx, float)], -1); d = d / np.linalg.norm(d, axis=-1, keepdims=True); return d @ R
_A = {}
def az0(k, J):                                                                             # направление, куда план смотрит в середине
    if k not in _A: m = np.array(J['cam'][len(J['cam']) // 2]['m']); v = np.array([0, 0, -1.]) @ m[:3, :3]; _A[k] = math.atan2(v[0], v[1])
    return _A[k]
def nebo(k, im, m, cam, t, D, J):
    u0, up, sn, so, ns = N[k]; I = pano(); d = luchi(cam); a = (np.arctan2(d[..., 0], d[..., 1]) - az0(k, J) + math.pi) % (2 * math.pi) - math.pi; e = np.arcsin(np.clip(d[..., 2], -1, 1)); u = ((u0 + a / (2 * math.pi)) * 8192).astype('f4'); v = ((.5 - (e + math.radians(up)) / math.pi) * 4096).astype('f4')
    U = cv2.resize(u, None, fx=8, fy=8, interpolation=cv2.INTER_LINEAR)[4:H + 4, 4:W + 4]; V = cv2.resize(v, None, fx=8, fy=8, interpolation=cv2.INTER_LINEAR)[4:H + 4, 4:W + 4]
    s = cv2.remap(I, U, np.clip(V, 0, 2298), cv2.INTER_CUBIC, borderMode=cv2.BORDER_WRAP).astype('f4') / 255; low = cv2.GaussianBlur(s, (0, 0), 5); hi = np.clip(s - low, 0, 1)
    ph = np.modf(np.abs(np.sin(np.floor(U / 9) * 12.9898 + np.floor(V / 9) * 78.233) * 43758.5453))[0]; tw = 1 + .55 * np.sin(t * (3 + 5 * ph) + ph * 40); s = low + hi * tw[..., None].astype('f4') * 1.15
    y = s.mean(2, keepdims=True); s = np.clip(y + (s - y) * 1.25, 0, 1) ** 1.95 * np.float32([.80, .93, 1.22]) * 1.55      # насыщеннее и глубже
    niz = np.clip(1 - np.degrees(cv2.resize(e.astype('f4'), None, fx=8, fy=8)[4:H + 4, 4:W + 4]) / 16, 0, 1)[..., None] ** 2; s = s + niz * np.float32([.30, .13, .10]) * .55      # зарево у горизонта
    g = 1 - (1 - np.clip(im * so, 0, 1)) * (1 - np.clip(s * sn, 0, 1)); g = np.clip(g * 1.10 - .065, 0, 1); m = m[..., None]; out = im * m + g * (1 - m)
    if ns:
        S = ogni.Sloy(); r = np.random.RandomState(len(k) * 7 + 3); c0 = ogni.cam_pos(cam); CC = [ogni.KR, ogni.ZE, ogni.ZO, ogni.SI, (1, .3, .8)]; T = 0.
        for j in range(40):
            T += r.uniform(.5, 1.0) * 4 / ns; q = az0(k, J) + math.radians(r.uniform(-17, 17)); h = math.radians(r.uniform(7, 17)); c = c0 + 2600 * np.array([math.sin(q) * math.cos(h), math.cos(q) * math.cos(h), math.sin(h)]); tt = t - T + 1.2
            if 0 < tt < 2.4: ogni.zalp(S, cam, c, r.uniform(90, 150), tt, CC[j % 5], 80, 60 + j, T=1.8, w=1.3, I=.85)
            if T > D + 2: break
        b = ogni.sved(out, S); out = out * m + b * (1 - m)
    return np.clip(out, 0, 1)
