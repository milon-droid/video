#!/usr/bin/env python3
"""Сцена «стул → ноги на стол → встаёт → идёт → диван → ложится» из записей CMU + ручных ключей.
Выход: pose.json (кадры 30 к/с: таз, углы костей, позы кистей) + положение мебели. Проверки суставов и контактов — в конце.
  python3 build.py [out.json]
Мир — кадр 1080×1920, y вниз. Персонаж в своей системе смотрит вправо (face=-1 — зеркало)."""
import sys, json, math
import numpy as np
sys.path.insert(0, __import__('os').path.dirname(__file__))
from mocap import frames, side_axes, proj

FPS = 30; FL = 1350
import os
RIG = os.environ.get('RIG', 'profile')
# пропорции: profile — тест №2 (свой профиль); bo — Диас из сериала (Person в rig.tsx, единицы Person / K)
L = dict(th=130, sh=130, up=118, fo=110, pel=60, ch=125, nk=12, toe=48, ska=50, skb=46)
if RIG == 'bo': L = dict(th=136, sh=124, up=99, fo=89, pel=77, ch=160, nk=95, toe=44, ska=0, skb=58)
D = lambda a: (math.cos(math.radians(a)), math.sin(math.radians(a)))
def ang(a, b): return math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
def nrm(a): return (a + 180) % 360 - 180
def add(p, a, l): d = D(a); return (p[0] + d[0] * l, p[1] + d[1] * l)

# ── прямая кинематика (система персонажа: таз 0,0) ──
def fk(P):
    o = {}; o['hip'] = (0.0, 0.0); o['W'] = add(o['hip'], P['pel'], L['pel']); o['N'] = add(o['W'], P['ch'], L['ch'])
    o['H'] = add(o['N'], P['nk'], L['nk']); o['S'] = add(o['N'], P['ch'] + 180, 16); o['J'] = add(o['hip'], P['pel'] + 180, 4)
    for s in 'FB':
        o['knee' + s] = add(o['J'], P['th' + s], L['th']); o['ank' + s] = add(o['knee' + s], P['sh' + s], L['sh'])
        o['toe' + s] = add(o['ank' + s], P['ft' + s], L['toe']); o['heel' + s] = add(o['ank' + s], P['ft' + s] + 180, 16)
        o['elb' + s] = add(o['S'], P['up' + s], L['up']); o['wri' + s] = add(o['elb' + s], P['fo' + s], L['fo'])
    # точки «низа» тела: седалище, поясница, лопатки (сзади = угол таза/груди − 90)
    o['butt'] = add(add(o['hip'], P['pel'] + 180, 40), P['pel'] - 90, 10)
    o['lowback'] = add(o['W'], P['ch'] - 90, 30); o['blade'] = add(add(o['W'], P['ch'], 80), P['ch'] - 90, 32)
    o['skull'] = add(add(o['H'], P['nk'], L['ska']), P['nk'] - 90, L['skb'])
    return o
def world(P, q): return (P['x'] + P['face'] * q[0], P['y'] + q[1])
def local(P, w): return ((w[0] - P['x']) * P['face'], w[1] - P['y'])

# ── IK по знаку сгиба: колено +1 (0..165°), локоть −1 ──
def ik2(s, t, L1, L2, bend):
    dx, dy = t[0] - s[0], t[1] - s[1]; d = math.hypot(dx, dy); dm = (L1 + L2) * .995
    if d > dm: dx *= dm / d; dy *= dm / d; d = dm
    d = max(d, abs(L1 - L2) + 1); base = math.degrees(math.atan2(dy, dx))
    A = math.degrees(math.acos(max(-1, min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))))
    best = None
    for side in (1, -1):
        a1 = base + side * A; j = add(s, a1, L1); a2 = math.degrees(math.atan2(s[1] + dy - j[1], s[0] + dx - j[0])); rel = nrm(a2 - a1)
        if best is None or (rel * bend > 0): best = (a1, a2)
        if rel * bend > 0: break
    return best
def set_leg(P, s, target_w, foot=None):
    o = fk(P); a1, a2 = ik2(o['J'], local(P, target_w), L['th'], L['sh'], +1); P['th' + s] = a1; P['sh' + s] = a2
    if foot is not None: P['ft' + s] = foot
def set_arm(P, s, target_w, hand=None):
    o = fk(P); a1, a2 = ik2(o['S'], local(P, target_w), L['up'], L['fo'], -1); P['up' + s] = a1; P['fo' + s] = a2
    P['ha' + s] = hand if hand is not None else a2

# ── запись CMU → позы ──
def clip(path, t0, t1):
    fr = frames(path, t0, t1); fwd, _ = side_axes(fr); out = []
    f0 = [proj(v, fwd) for v in [fr[0]['RightUpLeg'], fr[0]['RightLeg'], fr[0]['RightFoot']]]
    sc = (L['th'] + L['sh']) / (math.dist(f0[0], f0[1]) + math.dist(f0[1], f0[2]))
    for f in fr:
        p = {k: proj(v, fwd) for k, v in f.items()}
        P = dict(hx=p['Hips'][0] * sc, hy=p['Hips'][1] * sc, pel=ang(p['Hips'], p['Spine']), ch=ang(p['Spine'], p['Neck1']), nk=ang(p['Neck1'], p['Head']))
        for s, side in (('F', 'Right'), ('B', 'Left')):
            P['th' + s] = ang(p[side + 'UpLeg'], p[side + 'Leg']); P['sh' + s] = ang(p[side + 'Leg'], p[side + 'Foot']); P['ft' + s] = ang(p[side + 'Foot'], p[side + 'ToeBase'])
            P['up' + s] = ang(p[side + 'Arm'], p[side + 'ForeArm']); P['fo' + s] = ang(p[side + 'ForeArm'], p[side + 'Hand']); P['ha' + s] = P['fo' + s]
        out.append(P)
    return out
def place(seq, x0, y0, face, ref=0):
    """мировая позиция таза: смещение записи от кадра ref, по направлению взгляда"""
    hx0, hy0 = seq[ref]['hx'], seq[ref]['hy']; res = []
    for P in seq:
        Q = dict(P); Q['x'] = x0 + face * (P['hx'] - hx0); Q['y'] = y0 + (P['hy'] - hy0); Q['face'] = face; Q.setdefault('hpF', 'relaxed'); Q.setdefault('hpB', 'relaxed'); res.append(Q)
    return res
def floor_y(P):
    o = fk(dict(P, x=0, y=0, face=1)); return FL - max(o['toeF'][1] + 6, o['toeB'][1] + 6, o['heelF'][1] + 14, o['heelB'][1] + 14)

ANG = ['pel', 'ch', 'nk', 'thF', 'shF', 'ftF', 'thB', 'shB', 'ftB', 'upF', 'foF', 'upB', 'foB', 'haF', 'haB']
def lerp_pose(A, B, k):
    C = dict(B if k >= .5 else A)
    for a in ANG: C[a] = A[a] + nrm(B[a] - A[a]) * k
    for a in ('x', 'y'): C[a] = A[a] + (B[a] - A[a]) * k
    C['face'] = B['face'] if k >= .5 else A['face']; return C
ease = lambda u: (lambda c: c * c * (3 - 2 * c))(min(1, max(0, u)))

# ════════════════ сборка ════════════════
CLIP_SIT = '/home/user/video/projects/rigtest/mocap/bvh/14_31.bvh'; CLIP_WALK = '/home/user/video/projects/rigtest/mocap/bvh/07_01.bvh'
OUT = []; EV = []  # кадры и отметки
KEYS = os.environ.get('MODE') == 'keys'  # вариант «как в сериале, но лучше»: все движения — ключевые позы (без записей), приёмы анимации
def keyed(P0, P1, n, mids=(), pin=True):
    """ключи [(u, правка)] между P0 и P1: правка — dict(dch, dpel, dy, dx) от линейной смеси; стопы стоят (IK к смеси голеностопов)"""
    o0, o1 = fk(P0), fk(P1); a0 = [world(P0, o0['ank' + s]) for s in 'FB']; a1 = [world(P1, o1['ank' + s]) for s in 'FB']
    keys = [(0, {})] + list(mids) + [(1, {})]; seq = []
    for i in range(n):
        u = i / (n - 1); j = max(q for q in range(len(keys)) if keys[q][0] <= u) if u < 1 else len(keys) - 2
        (ua, ma), (ub, mb) = keys[j], keys[j + 1]; w = ease((u - ua) / (ub - ua)); base = lerp_pose(P0, P1, ease(u))
        Q = dict(base)
        for kk in ('dch', 'dpel', 'dy', 'dx'):
            v = ma.get(kk, 0) + (mb.get(kk, 0) - ma.get(kk, 0)) * w
            if kk == 'dch': Q['ch'] += v; Q['nk'] += v
            elif kk == 'dpel': Q['pel'] += v
            elif kk == 'dy': Q['y'] += v
            else: Q['x'] += v * Q['face']
        if pin:
            for si, s in enumerate('FB'): set_leg(Q, s, tuple(a0[si][c] + (a1[si][c] - a0[si][c]) * ease(u) for c in (0, 1)))
        seq.append(Q)
    for i in range(len(seq) - 1, 2, -1):  # голова отстаёт от корпуса на 3 кадра (захлёст)
        seq[i]['nk'] = seq[i]['ch'] + (seq[i - 3]['nk'] - seq[i - 3]['ch'])
    return seq
def push(seq, label):
    EV.append((len(OUT) / FPS, label)); OUT.extend(seq)

# A: стоит → наклон → садится (запись 0.0–2.3 с), руки — на стол (IK)
A = clip(CLIP_SIT, 0.9, 2.9); CHAIR_X = 600
A = place(A, 0, 0, 1)
y0 = floor_y(A[0]); A = [dict(P, y=P['y'] + y0) for P in A]
seat_i = len(A) - 6; o = fk(A[seat_i]); dx = CHAIR_X - world(A[seat_i], o['butt'])[0]; A = [dict(P, x=P['x'] + dx) for P in A]
SEAT = world(A[seat_i], fk(A[seat_i])['butt'])[1]
KX = world(A[seat_i], fk(A[seat_i])['kneeF'])[0]
TY = SEAT - 105; TABLE = (KX + 30, KX + 270)
HAND_T = {'F': (TABLE[0] + 92, TY - 9), 'B': (TABLE[0] + 80, TY - 9)}
if KEYS:  # замах (наклон, присед) → посадка с лёгким «доседанием» → покой
    A = keyed(A[0], A[-1], len(A), [(.22, dict(dch=22, dy=10)), (.55, dict(dch=34, dpel=10, dy=0)), (.8, dict(dch=10, dy=6)), (.9, dict(dch=4, dy=-2))])
for i, P in enumerate(A):
    k = ease((i / FPS - .35) / .45)
    if k > 0:
        Q = dict(P); Q['ch'] = P['ch'] + nrm(-84 - P['ch']) * .5; Q['nk'] = P['nk'] + nrm(-70 - P['nk']) * .4  # с опорой на стол наклон меньше
        for s in 'FB': set_arm(Q, s, HAND_T[s], hand=0)
        Q['hpF'] = Q['hpB'] = 'open_palm' if k > .5 else 'relaxed'
        A[i] = lerp_pose(P, Q, k)
push(A, 'A: садится (CMU 14_31)')
PA = dict(OUT[-1])

# B: ключи — сидит, откидывается (дальняя рука на спинку), ноги на стол, ноги вниз, руки на стол
CHAIR_BACK = CHAIR_X - 62
def seat_y(P, top):  # таз так, чтобы седалище легло на сиденье
    o = fk(dict(P, x=0, y=0, face=1)); return top - o['butt'][1]
def keyseq(keys, dur, base, fn):
    """keys: [(t, {параметры})], fn(P, vals) применяет. Плавно (smoothstep) между соседними ключами."""
    seq = []
    for i in range(int(round(dur * FPS))):
        t = i / FPS; vals = {}
        names = set(k for _, kv in keys for k in kv)
        for n in names:
            pts = [(tk, kv[n]) for tk, kv in keys if n in kv]
            if t <= pts[0][0]: vals[n] = pts[0][1]; continue
            if t >= pts[-1][0]: vals[n] = pts[-1][1]; continue
            j = max(q for q in range(len(pts)) if pts[q][0] <= t); (ta, va), (tb, vb) = pts[j], pts[j + 1]; u = ease((t - ta) / (tb - ta))
            if isinstance(va, (int, float)) and isinstance(vb, (int, float)): vals[n] = va + (vb - va) * u
            elif isinstance(va, tuple) and isinstance(vb, tuple): vals[n] = tuple(a + (b - a) * u for a, b in zip(va, vb))
            else: vals[n] = vb if u > .5 else va
        P = dict(base); fn(P, vals, t); seq.append(P)
    return seq
oA = fk(PA); ankF0, ankB0 = world(PA, oA['ankF']), world(PA, oA['ankB'])
FEET_T = {'F': (TABLE[0] + 118, TY - 22), 'B': (TABLE[0] + 100, TY - 24)}
def applyB(P, v, t):
    for a in ('pel', 'ch', 'nk'): P[a] = v[a]
    P['x'] = v['x']; P['y'] = seat_y(P, SEAT)
    set_leg(P, 'F', v['legF'], v['ftF']); set_leg(P, 'B', v['legB'], v['ftB'])
    for s in 'FB':
        tgt = v['arm' + s]
        if tgt == 'thigh': o = fk(P); tgt = world(P, add(add(o['J'], P['thF'], 96), P['thF'] - 90, 22))
        set_arm(P, s, tgt, hand=v.get('ha' + s))
    P['hpF'] = v['hpF']; P['hpB'] = v['hpB']; P['smile'] = v.get('smile', 0)
B0 = dict(pel=PA['pel'], ch=PA['ch'], nk=PA['nk'], x=PA['x'], legF=ankF0, legB=ankB0, ftF=PA['ftF'], ftB=PA['ftB'], armF=HAND_T['F'], armB=HAND_T['B'], haF=0, haB=0, hpF='open_palm', hpB='open_palm', smile=0)
lean = dict(pel=PA['pel'] - 14, ch=-104, nk=-82, x=PA['x'] + 12)
up = dict(legF=FEET_T['F'], legB=FEET_T['B'], ftF=-58, ftB=-54)
keysB = [
  (0.0, B0), (0.5, B0),
  (1.0, dict(armF='thigh', armB=(CHAIR_BACK - 26, SEAT - 58), haF=None, haB=None, hpF='relaxed', hpB='relaxed', **lean)),
  (1.2, dict(legF=(ankF0[0] - 70, FL - 70), legB=(ankB0[0] - 80, FL - 64), ftF=-10, ftB=-10)),
  (1.5, dict(legF=(TABLE[0] - 50, TY - 52), legB=(TABLE[0] - 66, TY - 46), ftF=-34, ftB=-34)),
  (1.9, dict(up, smile=.8)), (3.2, dict(up, ftF=-48, smile=.8)), (3.5, dict(up, ftF=-60)), (3.8, dict(up, smile=.3, armF='thigh', armB=(CHAIR_BACK - 26, SEAT - 58), **lean)),
  (4.1, dict(legF=(TABLE[0] - 50, TY - 52), legB=(TABLE[0] - 66, TY - 46), ftF=-34, ftB=-34, smile=0)),
  (4.45, dict(legF=(ankF0[0] - 70, FL - 70), legB=(ankB0[0] - 80, FL - 64), ftF=-10, ftB=-10)),
  (4.8, dict(B0, legF=ankF0, legB=ankB0)), (5.0, B0),
]
push(keyseq(keysB, 5.0, PA, applyB), 'B: ноги на стол (ключи)')

# C: встаёт (запись 2.3–3.25 с, та же привязка — продолжение A)
C = clip(CLIP_SIT, 6.85, 8.3)
C = place(C, PA['x'], 0, 1); C = [dict(P, y=P['y'] + (PA['y'] - C[0]['y'])) for P in C]
if KEYS:  # подготовка (наклон вперёд, вес на стопы) → подъём → чуть «перелёт» вверх → стойка
    CE = dict(C[-1]); CE['y'] = floor_y(CE); C = keyed(PA, CE, len(C), [(.3, dict(dch=40, dpel=18)), (.5, dict(dch=44, dpel=20, dy=-8)), (.85, dict(dch=-4, dy=-6))])
for i in range(min(9, len(C))): C[i] = lerp_pose(PA, C[i], ease(i / 9))
for i, P in enumerate(C):
    k = 1 - ease((i / FPS - .45) / .35)
    if k > 0:
        Q = dict(P); Q['ch'] = P['ch'] + nrm(-84 - P['ch']) * .5; Q['nk'] = P['nk'] + nrm(-70 - P['nk']) * .4
        for s in 'FB': set_arm(Q, s, HAND_T[s], hand=0)
        Q['hpF'] = Q['hpB'] = 'open_palm' if k > .5 else 'relaxed'; C[i] = lerp_pose(P, Q, k)
# стопы на полу: подтянуть таз так, чтобы нижняя точка стопы = пол (когда встал)
for i, P in enumerate(C):
    k = ease((i / FPS - .7) / .35); C[i] = dict(P, y=P['y'] + (floor_y(P) - P['y']) * k) if k > 0 else P
push(C, 'C: встаёт (CMU 14_31)')
PC = dict(OUT[-1])

# D: разворот налево (сжатие по ширине)
push([dict(PC, face=1 - 2 * ease(i / 6)) for i in range(7)], 'D: разворот')
for i in range(len(OUT) - 7, len(OUT)): OUT[i]['flip'] = OUT[i]['face']; OUT[i]['face'] = 1 if OUT[i]['face'] > 0 else -1

def walk_keys(P0, n, steps=3):
    """ходьба по ключам: бедро ±амплитуда, колено сгибается в переносе, руки против ног, опорная стопа не скользит"""
    seq = []; x = P0['x']; prev = None
    for i in range(n):
        ph = steps * math.pi * i / (n - 1); amp = 27 * ease(i / 8) * ease((n - 1 - i) / 8)
        P = dict(P0, face=-1); P['ch'] = P0['ch'] + 5 * amp / 24; P['pel'] = P0['pel'] + 3 * amp / 24
        for s, off in (('F', 0), ('B', math.pi)):
            q = ph + off; P['th' + s] = 90 - amp * math.sin(q); sw = max(0, math.cos(q)) ** 1.5 * amp / 24
            P['sh' + s] = P['th' + s] + 6 + 52 * sw; P['ft' + s] = 18 * sw
            P['up' + s] = 92 + 16 * math.sin(q) * amp / 24; P['fo' + s] = P['up' + s] - 16; P['ha' + s] = P['fo' + s]
        P['nk'] = P['ch'] + (P0['nk'] - P0['ch'])
        o = fk(dict(P, x=0, y=0, face=1)); st = 'F' if math.cos(ph) <= 0 else 'B'  # опора — нога, бедро которой идёт назад
        if prev is not None: x += o['ank' + st][0] - prev[1]['ank' + st][0]  # face=-1: мир = x − стопа → опорная стопа на месте
        P['x'] = x; P['y'] = floor_y(P); seq.append(P); prev = (st, o)
    return seq
# E: идёт к дивану (запись 07_01, зеркально), останавливается в момент, когда стопы рядом
W_all = clip(CLIP_WALK, 0.0, 1.9)
def gap(P): o = fk(dict(P, x=0, y=0, face=1)); return abs(o['ankF'][0] - o['ankB'][0])
iend = min(range(int(1.0 * FPS), len(W_all)), key=lambda i: gap(W_all[i]))
W = place(W_all[:iend + 1], PC['x'], 0, -1); W = [dict(P, y=floor_y(P)) for P in W]
if KEYS: W = walk_keys(PC, int(3 * .5 * FPS), 3)
# плавный вход из стойки PC
for i in range(min(9, len(W))): W[i] = lerp_pose(dict(PC, face=-1, x=W[i]['x'], y=W[i]['y']), W[i], ease(i / 9))
push(W, 'E: идёт (CMU 07_01)')
PW = dict(OUT[-1])
# стоп: к стойке (первый кадр записи посадки), 0.4 с
ST = place(clip(CLIP_SIT, 9.0, 9.05), PW['x'], 0, -1)[0]; ST['y'] = floor_y(ST)
push([lerp_pose(PW, dict(ST, x=PW['x'] - 6), ease((i + 1) / 12)) for i in range(12)], 'стоп')
PS = dict(OUT[-1])
push([dict(PS, flip=-1 + 2 * ease(i / 6), face=-1 if i < 3 else 1) for i in range(7)], 'F: разворот')
PS = dict(OUT[-1]); PS.pop('flip', None)

# G: садится на диван (запись 3.45–5.35 с), руки на колени
G = clip(CLIP_SIT, 10.0, 12.3); G = place(G, PS['x'], 0, 1); y0 = floor_y(G[0]); G = [dict(P, y=P['y'] + y0) for P in G]
if KEYS: G = keyed(dict(PS, x=G[0]['x'], y=G[0]['y']), G[-1], len(G), [(.25, dict(dch=20, dy=8)), (.6, dict(dch=26, dpel=8)), (.85, dict(dch=6, dy=8)), (.93, dict(dy=-2))])
gi = len(G) - 6; SOFA = world(G[gi], fk(G[gi])['butt'])[1]; SOFA_SIT_X = world(G[gi], fk(G[gi])['butt'])[0]
for i, P in enumerate(G):
    k = ease((i / FPS - .5) / .5)
    if k > 0:
        Q = dict(P); o = fk(Q)
        for s in 'FB': set_arm(Q, s, world(Q, add(add(o['J'], Q['th' + s], 112), Q['th' + s] - 90, 20)))
        G[i] = lerp_pose(P, Q, k)
push(G, 'G: садится на диван (CMU 14_31)')
PG = dict(OUT[-1])

# H: ложится (ключи). Диван — по позе: голова на левый подлокотник, ноги на правый
oG = fk(PG); gF, gB = world(PG, oG['ankF']), world(PG, oG['ankB'])
LIE_X = PG['x'] - 46
SOFA_X0 = LIE_X - 345; SOFA_X1 = max(LIE_X + 235, SOFA_SIT_X + 150); ARM = SOFA - 70
def back_y(P, top):  # спина/таз на сиденье дивана
    o = fk(dict(P, x=0, y=0, face=1)); return top - max(o['butt'][1], o['lowback'][1], o['blade'][1])
def applyH(P, v, t):
    for a in ('pel', 'ch', 'nk'): P[a] = v[a]
    P['x'] = v['x']; P['y'] = back_y(P, SOFA) if v['lie'] > .5 else seat_y(P, SOFA)
    set_leg(P, 'F', v['legF'], v['ftF']); set_leg(P, 'B', v['legB'], v['ftB'])
    for s in 'FB':
        tgt = v['arm' + s]
        if tgt == 'knee': o = fk(P); tgt = world(P, add(add(o['J'], P['th' + s], 112), P['th' + s] - 90, 20))
        if tgt == 'belly': o = fk(P); tgt = world(P, add(add(o['hip'], P['pel'], 36), P['pel'] + 90, 34))
        if tgt == 'side': o = fk(P); tgt = world(P, add(add(o['hip'], P['pel'] + 180, 10), P['pel'] - 90, 4))
        set_arm(P, s, tgt, hand=v.get('ha' + s))
    P['hpF'] = v['hpF']; P['hpB'] = v['hpB']; P['smile'] = v.get('smile', 0)
H0 = dict(pel=PG['pel'], ch=PG['ch'], nk=PG['nk'], x=PG['x'], legF=gF, legB=gB, ftF=PG['ftF'], ftB=PG['ftB'], armF='knee', armB='knee', hpF='relaxed', hpB='relaxed', lie=0)
keysH = [
  (0.0, H0), (0.4, H0),
  (0.9, dict(ch=-118, pel=PG['pel'] - 18, nk=-100, armB=(PG['x'] - 95, SOFA - 4), haB=180, hpB='open_palm', x=PG['x'] - 10)),
  (1.25, dict(legF=(gF[0] + 70, SOFA - 60), legB=(gB[0] + 60, SOFA - 52), ftF=-20, ftB=-20)),
  (1.7, dict(ch=-172, pel=-166, nk=-150, x=LIE_X, lie=1, armF='belly', armB='side', haB=None, hpF='relaxed', hpB='relaxed',
             legF=(SOFA_X1 - 28, ARM - 14), legB=(SOFA_X1 - 44, ARM - 10), ftF=-72, ftB=-66, smile=.4)),
  (3.4, dict(ch=-172, pel=-166, nk=-152, x=LIE_X, lie=1, smile=.5)),
]
push(keyseq(keysH, 3.4, PG, applyH), 'H: ложится (ключи)')

# ── стопы не ниже пола: стоя — поднять таз, сидя — повернуть стопу носком вверх ──
for i, P in enumerate(OUT):
    o = fk(P); low = max(world(P, o[n])[1] + (6 if 'toe' in n else 14) for n in ('toeF', 'toeB', 'heelF', 'heelB'))
    if low > FL + 1:
        seated = any(x0 < world(P, o['butt'])[0] < x1 and world(P, o['butt'])[1] > top - 20 for _, x0, x1, top in [('', CHAIR_X - 64, CHAIR_X + 64, SEAT), ('', SOFA_X0, SOFA_X1, SOFA)])
        if not seated: P['y'] -= low - FL
        else:
            for s in 'FB':
                for _ in range(20):
                    o = fk(P); w = max(world(P, o['toe' + s])[1] + 6, world(P, o['heel' + s])[1] + 14)
                    if w <= FL + 1: break
                    P['ft' + s] -= 3
# ── проверки: суставы и контакты ──
FURN = [('стул', CHAIR_X - 64, CHAIR_X + 64, SEAT), ('диван', SOFA_X0 + 40, SOFA_X1 - 40, SOFA), ('стол', TABLE[0], TABLE[1], TY)]
errs = []
for i, P in enumerate(OUT):
    o = fk(P)
    for s in 'FB':
        k = nrm(P['sh' + s] - P['th' + s]); e = nrm(P['fo' + s] - P['up' + s])
        if k < -3 or k > 168: errs.append((i, f'колено {s} {k:.0f}°'))
        if e > 3 or e < -168: errs.append((i, f'локоть {s} {e:.0f}°'))
    for nm in ('butt', 'lowback', 'blade', 'skull'):
        wx, wy = world(P, o[nm])
        for fn, x0, x1, top in FURN:
            if x0 < wx < x1 and top + 5 < wy < top + 90: errs.append((i, f'{nm} в {fn} на {wy - top:.0f}px'))
    for nm in ('toeF', 'toeB', 'heelF', 'heelB'):
        wx, wy = world(P, o[nm])
        if wy > FL + 6: errs.append((i, f'{nm} под полом на {wy - FL:.0f}px'))
        if TABLE[0] < wx < TABLE[1] and TY + 4 < wy < TY + 40: errs.append((i, f'{nm} в столе'))
seen = set()
for i, e in errs:
    key = (e.split()[0], e.split()[1], i // 15)
    if key not in seen: seen.add(key); print(f'  {i / FPS:5.2f} с  {e}')
print(('✗ нарушений: %d' % len(errs)) if errs else '✓ суставы и контакты в норме')
for t, l in EV: print(f'  {t:5.2f} с  {l}')
scene = dict(FL=FL, SEAT=SEAT, CHAIR_X=CHAIR_X, CHAIR_BACK=CHAIR_BACK, TY=TY, TABLE=TABLE, SOFA=SOFA, SOFA_X0=SOFA_X0, SOFA_X1=SOFA_X1, ARM=ARM, L=L)
keep = ['x', 'y', 'face', 'flip', 'hpF', 'hpB', 'smile'] + ANG
json.dump(dict(fps=FPS, scene=scene, events=EV, frames=[{k: (round(v, 2) if isinstance(v, float) else v) for k, v in P.items() if k in keep} for P in OUT]),
          open(sys.argv[1] if len(sys.argv) > 1 else 'pose.json', 'w'))
print('кадров', len(OUT), 'длительность', round(len(OUT) / FPS, 2), 'с;', {k: round(v) if isinstance(v, float) else v for k, v in scene.items() if k != 'L'})
