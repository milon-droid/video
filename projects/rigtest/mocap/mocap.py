#!/usr/bin/env python3
"""CMU mocap (BVH) → 2D вид сбоку.
  python3 mocap.py sheet bvh/75_17.bvh out.png [t0 t1 n]   — лист «человечков» (вид сбоку) для выбора куска
  python3 mocap.py export bvh/75_17.bvh t0 t1 out.json       — суставы 2D (30 к/с) в JSON
Данные CMU: «free for use in research and commercial projects» (READMEFIRST.txt).
"""
import sys, json, math
import numpy as np

def parse(path):
    lines = open(path).read().split('\n'); i = 0; joints = []; stack = []
    while not lines[i].strip().startswith('MOTION'):
        tok = lines[i].split()
        if tok and tok[0] in ('ROOT', 'JOINT'):
            joints.append({'name': tok[1], 'parent': stack[-1] if stack else None, 'off': None, 'ch': []}); cur = len(joints) - 1
        elif tok and tok[0] == 'End':
            joints.append({'name': joints[stack[-1]]['name'] + '_end', 'parent': stack[-1], 'off': None, 'ch': []}); cur = len(joints) - 1
        elif tok and tok[0] == '{': stack.append(cur)
        elif tok and tok[0] == '}': stack.pop()
        elif tok and tok[0] == 'OFFSET': joints[stack[-1]]['off'] = np.array(list(map(float, tok[1:4])))
        elif tok and tok[0] == 'CHANNELS': joints[stack[-1]]['ch'] = tok[2:]
        i += 1
    n = int(lines[i + 1].split()[1]); dt = float(lines[i + 2].split()[2])
    data = np.array([list(map(float, l.split())) for l in lines[i + 3:i + 3 + n] if l.strip()])
    return joints, data, dt

def rot(axis, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    if axis == 'X': return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
    if axis == 'Y': return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])

def fk(joints, row):
    pos = {}; R = {}; k = 0
    for j, J in enumerate(joints):
        loc = J['off'].copy(); M = np.eye(3)
        for ch in J['ch']:
            v = row[k]; k += 1
            if ch.endswith('position'): loc = loc + 0  # корень: позиция ниже
            else: M = M @ rot(ch[0], v)
        if J['parent'] is None:
            p = np.array(row[0:3]); R[j] = M; pos[J['name']] = p
        else:
            P = J['parent']; R[j] = R[P] @ M; pos[J['name']] = pos[joints[P]['name']] + R[P] @ J['off']
    return pos

SEG = [('Hips', 'LeftUpLeg'), ('LeftUpLeg', 'LeftLeg'), ('LeftLeg', 'LeftFoot'), ('LeftFoot', 'LeftToeBase'),
       ('Hips', 'RightUpLeg'), ('RightUpLeg', 'RightLeg'), ('RightLeg', 'RightFoot'), ('RightFoot', 'RightToeBase'),
       ('Hips', 'Spine1'), ('Spine1', 'Neck1'), ('Neck1', 'Head'), ('Neck1', 'LeftArm'), ('LeftArm', 'LeftForeArm'), ('LeftForeArm', 'LeftHand'),
       ('Neck1', 'RightArm'), ('RightArm', 'RightForeArm'), ('RightForeArm', 'RightHand')]

def frames(path, t0, t1, fps=30):
    joints, data, dt = parse(path); out = []
    for t in np.arange(t0, t1, 1 / fps):
        f = min(len(data) - 1, int(round(t / dt))); out.append(fk(joints, data[f]))
    return out

def side_axes(fr):
    """направление «вперёд» по среднему положению бёдер (горизонталь), вид сбоку: вперёд → +x экрана"""
    r = np.mean([f['LeftUpLeg'] - f['RightUpLeg'] for f in fr], axis=0); r[1] = 0; r /= np.linalg.norm(r)
    up = np.array([0, 1, 0]); fwd = np.cross(r, up) if True else None; fwd /= np.linalg.norm(fwd)
    return fwd, r

def proj(p, fwd): return [float(np.dot(p, fwd)), float(-p[1])]

def sheet(path, out, t0=0, t1=None, n=12):
    from PIL import Image, ImageDraw
    joints, data, dt = parse(path); dur = len(data) * dt; t1 = t1 or dur
    ts = np.linspace(t0, t1 - .01, n); fr = [fk(joints, data[min(len(data) - 1, int(t / dt))]) for t in ts]
    fwd, r = side_axes(fr); W, H = 200, 260; im = Image.new('RGB', (W * n, H + 20), 'white'); d = ImageDraw.Draw(im)
    for i, (t, f) in enumerate(zip(ts, fr)):
        P = {k: proj(v, fwd) for k, v in f.items()}; hx = P['Hips'][0]; s = 6
        tr = lambda q: (i * W + W / 2 + (q[0] - hx) * s, H - 10 + q[1] * s)
        near = 'Right'  # ось глубины = fwd×up = −r → правая сторона ближе к камере
        for a, b in SEG:
            col = (40, 60, 160) if a.startswith(near) or b.startswith(near) else (170, 170, 190)
            d.line([tr(P[a]), tr(P[b])], fill=col, width=3)
        hp = tr(P['Head']); d.ellipse([hp[0] - 9, hp[1] - 12, hp[0] + 9, hp[1] + 6], outline=(0, 0, 0), width=2)
        d.line([(i * W, H - 10), (i * W + W, H - 10)], fill=(200, 200, 200)); d.text((i * W + 4, H + 4), f'{t:.1f}s', fill='black')
    im.save(out); print('dur', round(dur, 1), 's; frames', len(data))

if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'sheet': sheet(sys.argv[2], sys.argv[3], *(float(x) for x in sys.argv[4:6]), *(int(x) for x in sys.argv[6:7]))
    elif cmd == 'export':
        path, t0, t1, out = sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
        fr = frames(path, t0, t1); fwd, r = side_axes(fr)
        if len(sys.argv) > 6 and sys.argv[6] == 'flip': fwd = -fwd
        json.dump({'src': path, 't0': t0, 't1': t1, 'fps': 30, 'near_left': False,
                   'frames': [{k: proj(v, fwd) for k, v in f.items()} for f in fr]}, open(out, 'w'))
        print('ok', len(fr), 'frames')
