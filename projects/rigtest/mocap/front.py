#!/usr/bin/env python3
"""Сагиттальные позы (build.py, RIG=bo) → вид спереди/вполоборота для Диаса из сериала (Person в rig.tsx).
Модель: поза лежит в плоскости «вперёд–вверх» тела; тело повёрнуто на угол ψ (0 — лицом в камеру, +90 — смотрит вправо);
ширина (бёдра, плечи) — из рисунка Person. Камера ортографическая, чуть сверху: экран y = −Y + KZ·Z.
  RIG=bo python3 build.py pose-bo.json && python3 front.py pose-bo.json front.json
Выход — в единицах Person (s=1): суставы, ширина корпуса, мебель полигонами."""
import sys, json, math
import os
os.environ['RIG'] = 'bo'
sys.path.insert(0, os.path.dirname(__file__))
import importlib.util
spec = importlib.util.spec_from_file_location('b', os.path.join(os.path.dirname(__file__), 'build.py'))
src = open(spec.origin).read().split('# ════════════════ сборка')[0]  # только кинематика, без сборки сцены
B = {'__file__': spec.origin}; exec(compile(src, 'build_kin', 'exec'), B)
fk, L = B['fk'], B['L']

K = 1.69; KZ = .3; SW = 116  # масштаб в единицы Person; наклон камеры; ширина плеч Диаса (LOOKS.dias.sw)
LAT = dict(hip=SW * .42, knee=SW * .45, ank=SW * .45, sh=SW * .84, hand=SW * .95)
PSI_CHAIR, PSI_WALK, PSI_SOFA, PSI_LIE = 40, -55, 30, 90

d = json.load(open(sys.argv[1])); F = d['frames']; sc = d['scene']; FL = sc['FL']; N = len(F)
ev = {lab.split(':')[0]: int(round(t * 30)) for t, lab in d['events']}
iD, iE, iF, iG, iH = ev['D'], ev['E'], ev['F'], ev['G'], ev['H']
ease = lambda u: (lambda c: c * c * (3 - 2 * c))(min(1, max(0, u)))

def psi_of(i):
    if i < iD: return PSI_CHAIR
    if i < iE: return PSI_CHAIR + (PSI_WALK - PSI_CHAIR) * ease((i - iD) / (iE - iD))
    if i < iF: return PSI_WALK
    if i < iG: return PSI_WALK + (PSI_SOFA - PSI_WALK) * ease((i - iF) / (iG - iF))
    if i < iH + 18: return PSI_SOFA
    return PSI_SOFA + (PSI_LIE - PSI_SOFA) * ease((i - iH - 18) / 30)
def fwd(p): r = math.radians(p); return (math.sin(r), math.cos(r))          # (X, Z)
def latw(p): r = math.radians(p); return (math.cos(r), -math.sin(r))       # левая сторона тела, (X, Z)
def lat_draw(p):  # рисунок Person — только анфас: ширина не меньше 0.78 (условность 2D)
    c, s = latw(p); m = max(abs(c), .78); return (math.copysign(m, c if abs(c) > 1e-3 else 1), s)

# путь таза в мире: приращение по «вперёд» с учётом поворота
root = []; X = Z = 0.0
for i, P in enumerate(F):
    if i: dx = P['x'] - F[i - 1]['x']; f = fwd(psi_of(i)); X += dx * P['face'] * f[0]; Z += dx * P['face'] * f[1]
    root.append((X, Z))
def to_world(i, x_side):  # точка сцены сбоку (по x) в кадре i → мир (X, Z)
    P = F[i]; f = fwd(psi_of(i)); off = (x_side - P['x']) * P['face']; return (root[i][0] + off * f[0], root[i][1] + off * f[1])
def scr(X, Y, Z): return [round(X * K, 1), round((-Y + KZ * Z) * K, 1)]

out = []
for i, P in enumerate(F):
    o = fk(P); p = psi_of(i); f = fwd(p); lw = lat_draw(p)
    def W(name, lat=0.0):
        q = o[name]; X = root[i][0] + q[0] * f[0] + lat * lw[0]; Z = root[i][1] + q[0] * f[1] + lat * latw(p)[1]
        Y = FL - (P['y'] + q[1]); return X, Y, Z
    def S0(name): return scr(*W(name))
    c_h, c_n = S0('hip'), S0('N'); ux, uy = c_n[0] - c_h[0], c_n[1] - c_h[1]; ul = math.hypot(ux, uy) or 1
    wd = max(abs(math.cos(math.radians(p))), .78); latS = (-uy / ul * wd, ux / ul * wd)  # ширина — поперёк корпуса на экране (рисунок анфас)
    def S(name, lat=0.0): q = S0(name); return [round(q[0] + lat * latS[0], 1), round(q[1] + lat * latS[1], 1)]
    def Zs(name, lat=0.0): return W(name, lat)[2]
    hip, neck = S('hip'), S('N')
    legs = []; sit0 = min(1, max(0, (abs(B['nrm'](P['thF'] - 90)) - 25) / 40))
    for s, side in (('F', -1), ('B', 1)):  # F — правая нога тела (на экране слева, когда лицом в камеру)
        l = side * LAT['knee']; lk = side * (LAT['knee'] + 30 * sit0)  # сидя колени чуть врозь, как в позе sit сериала
        h, k, a, t = S('hip', side * LAT['hip']), S('knee' + s, lk), S('ank' + s, l), S('toe' + s, l)
        vx, vy = t[0] - a[0], t[1] - a[1]; r = min(1, math.hypot(vx, vy) / (L['toe'] * K) * 1.3)
        mir = (vx < 0) if abs(vx) > 4 else (p < 0)  # носок влево — кроссовок зеркально
        am = math.degrees(math.atan2(vy, -vx if mir else vx)); am = (am + 180) % 360 - 180
        legs.append(dict(h=h, k=k, a=a, fr=round(am * r, 1), mir=mir, z=round(Zs('ank' + s, l), 1)))
    arms = []
    for s, side in (('F', -1), ('B', 1)):
        sh, el, wr = S('S', side * LAT['sh']), S('elb' + s, side * LAT['hand']), S('wri' + s, side * LAT['hand'])
        arms.append(dict(s=sh, e=el, w=wr, pose=P.get('hp' + s, 'relaxed'), z=round(Zs('wri' + s, side * LAT['hand']) - Zs('S'), 1)))
    tilt = B['nrm'](P['nk'] - P['ch'])  # кивок головы относительно груди (в плоскости тела)
    sit = round(min(1, max(0, (abs(B['nrm'](P['thF'] - 90)) - 25) / 40)), 2)  # бедро от вертикали к горизонтали → 1
    TYH0 = FL - sc['TY']
    ovl = [i < iD and (FL - (P['y'] + o['ank' + s][1])) > TYH0 - 30 for s in 'FB']
    ova = [i < iD and P.get('hp' + s) == 'open_palm' for s in 'FB']
    out.append(dict(z=round(root[i][1], 1), over=dict(legs=ovl, arms=ova), hip=hip, neck=neck, lat=[round(latS[0], 3), round(latS[1], 3)], psi=round(p, 1), tilt=round(B['nrm'](math.degrees(math.atan2(neck[1] - hip[1], neck[0] - hip[0])) + 90) * .9 + tilt * math.sin(math.radians(p)) * .4, 1),
                    hx=round(max(-.8, min(.8, math.sin(math.radians(p)) * .9)), 2), sit=sit, legs=legs, arms=arms, smile=P.get('smile', 0)))

# ── мебель: коробки в мире → видимые грани (полигоны), порядок — по глубине ──
def box(name, c, yaw, w, dpt, y0, y1, kind):
    """c — центр основания (X, Z); w — ширина (поперёк взгляда сидящего), dpt — глубина (вдоль взгляда); y0..y1 — высота"""
    fx, fz = fwd(yaw); lx, lz = latw(yaw); faces = []
    def P3(a, b, y): return (c[0] + a * lx + b * fx, y, c[1] + a * lz + b * fz)
    corners = lambda y: [P3(-w / 2, -dpt / 2, y), P3(w / 2, -dpt / 2, y), P3(w / 2, dpt / 2, y), P3(-w / 2, dpt / 2, y)]
    bot, top = corners(y0), corners(y1)
    faces.append(dict(face='top', pts=[scr(*q) for q in top], z=sum(q[2] for q in top) / 4 + 0.01))
    for j in range(4):
        a, b = bot[j], bot[(j + 1) % 4]; nx, nz = (b[2] - a[2]), -(b[0] - a[0])  # наружная нормаль (обход против часовой в плоскости X–Z)
        if nz > 1e-6:
            faces.append(dict(face='front' if abs(nz) > abs(nx) else 'side', pts=[scr(*q) for q in (a, b, top[(j + 1) % 4], top[j])], z=(a[2] + b[2]) / 2))
    return dict(name=name, kind=kind, z=sum(q[2] for q in bot) / 4, faces=faces)

FLY = 0.0; furn = []
# стул: сиденье под седалищем в кадре посадки
seat_i = ev['B'] - 1
bx = B['world'](F[seat_i], fk(F[seat_i])['butt'])[0]
SEATH = FL - sc['SEAT']; ch = to_world(seat_i, bx - 6)
furn.append(box('стул: сиденье', ch, PSI_CHAIR, 170, 130, SEATH - 16, SEATH, 'wood'))
for a in (-1, 1):
    for b in (-1, 1):
        fx, fz = fwd(PSI_CHAIR); lx, lz = latw(PSI_CHAIR)
        furn.append(box('стул: ножка', (ch[0] + a * 74 * lx + b * 54 * fx, ch[1] + a * 74 * lz + b * 54 * fz), PSI_CHAIR, 12, 12, 0, SEATH - 16, 'wood'))
bk = to_world(seat_i, sc['CHAIR_BACK'] + 4)
furn.append(box('стул: спинка', bk, PSI_CHAIR, 170, 14, SEATH, SEATH + 190, 'wood'))
# стол: по сцене сбоку (вдоль взгляда сидящего)
TYH = FL - sc['TY']; t0, t1 = sc['TABLE']; tc = to_world(seat_i, (t0 + t1) / 2)
furn.append(box('стол: столешница', tc, PSI_CHAIR, 340, t1 - t0, TYH - 14, TYH, 'table'))
for a in (-1, 1):
    for b in (-1, 1):
        fx, fz = fwd(PSI_CHAIR); lx, lz = latw(PSI_CHAIR); hb = (t1 - t0) / 2 - 14
        furn.append(box('стол: ножка', (tc[0] + a * 154 * lx + b * hb * fx, tc[1] + a * 154 * lz + b * hb * fz), PSI_CHAIR, 10, 10, 0, TYH - 14, 'metal'))
# диван: длинная ось — X (лёжа тело вдоль X); по глубине — охватывает и посадку, и лёжа
SOFAH = FL - sc['SOFA']; ie = N - 1; ig = iH - 1
hx_min = min((o2['neck'][0] + (o2['neck'][0] - o2['hip'][0]) * .4) / K for o2 in out[iH:]) - 120  # голова лёжа — на подлокотнике
X0 = min(to_world(ie, sc['SOFA_X0'])[0], hx_min); X1 = to_world(ie, sc['SOFA_X1'])[0]
bzs = [to_world(ig, B['world'](F[ig], fk(F[ig])['butt'])[0])[1], root[ie][1]]
Zf = max(bzs) + 40; Zb = min(bzs) - 70; DEP = Zf - Zb; cx = (X0 + X1) / 2
furn.append(box('диван: основание', (cx, (Zf + Zb) / 2), 0, X1 - X0, DEP, 20, SOFAH - 24, 'sofa'))
furn.append(box('диван: подушка', (cx, (Zf + Zb) / 2 + 6), 0, X1 - X0 - 70, DEP - 12, SOFAH - 24, SOFAH, 'cushion'))
furn.append(box('диван: спинка', (cx, Zb - 22), 0, X1 - X0, 44, 20, SOFAH + 200, 'sofa'))
ARMH = FL - sc['ARM']
for xa in (X0 + 17, X1 - 17): furn.append(box('диван: подлокотник', (xa, (Zf + Zb) / 2 - 8), 0, 40, DEP + 16, 20, ARMH, 'sofa'))
json.dump(dict(fps=30, K=K, KZ=KZ, floor=scr(0, 0, 0)[1], frames=out, furn=furn,
               layer=dict(table=[i for i in range(N) if i < iD]), events=d['events']), open(sys.argv[2], 'w'))
print('кадров', N, '| диван X', round(X0), round(X1), 'Z', round(Zb), round(Zf), '| стул', [round(v) for v in ch], '| стол', [round(v) for v in tc])
