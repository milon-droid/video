#!/usr/bin/env python3
"""Библиотека движений из записей живых людей (CMU Motion Capture) → компактный JSON для рига Person (Блэкаут, rig.tsx).
Данные CMU: «free for all uses» (можно в коммерческих роликах; продавать сами данные нельзя). Источник файлов —
копия CMU в формате BVH (Poser-friendly, 30 к/с) на archive.org; скачиваются по списку клипов, в git не кладутся.

  python3 tools/mocap-lib.py get                       — скачать BVH из tools/mocap-clips.json в кэш (~/.cache/cmu-bvh)
  python3 tools/mocap-lib.py sheet 13_14 out.png [t0 t1] — лист «человечков» анфас ¾ для выбора куска (раз в 0,5 с)
  python3 tools/mocap-lib.py build [out.json]          — собрать библиотеку (по умолчанию projects/blackout/remotion/src/char/motions.json)

Что хранится на кадр (15 к/с, base64): таз (x, высота, z; int16) в единицах Person и 15 направлений костей (int8, ×127)
(позвоночник, голова и её «вперёд», линия таза, линия плеч, плечо/предплечье Л и П, бедро/голень Л и П, стопа Л и П).
Длины костей — из рисунка Person, поэтому один клип годится любому персонажу. Проекция, ракурс и зеркало — в motion.ts.
Оси: X — вправо в кадре, Y — вверх, Z — к камере; в начале клипа герой смотрит в камеру (вперёд = +Z), левый бок = +X."""
import sys, os, json, math, base64, urllib.request
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = os.path.join(ROOT, 'tools', 'mocap-clips.json')
CACHE = os.path.expanduser('~/.cache/cmu-bvh')
URL = ('https://archive.org/download/cmu-ecstasy-motion-bvh-poser-friendly-2012/'
       'CMU_EcstasyMotion_BVH-Poser-friendly-2012.zip/CMU_EcstasyMotion_BVH%2F{s}%2F{c}.bvh')
# длины Person (s=1): шея 160 → таз 560 → колено 790 → голеностоп 1000; плечо 168, предплечье 150 (ArmRig L1/L2)
LEN = dict(spine=400, thigh=230, shin=210, uarm=168, farm=150, foot=90)

def parse(path):
    lines = open(path).read().split('\n'); i = 0; J = []; st = []; cur = -1
    while not lines[i].strip().startswith('MOTION'):
        tok = lines[i].split()
        if tok and tok[0] in ('ROOT', 'JOINT'): J.append(dict(name=tok[1], parent=st[-1] if st else None, off=None, ch=[])); cur = len(J) - 1
        elif tok and tok[0] == 'End': J.append(dict(name=J[st[-1]]['name'] + '_end', parent=st[-1], off=None, ch=[])); cur = len(J) - 1
        elif tok == ['{']: st.append(cur)
        elif tok == ['}']: st.pop()
        elif tok and tok[0] == 'OFFSET': J[st[-1]]['off'] = np.array(list(map(float, tok[1:4])))
        elif tok and tok[0] == 'CHANNELS': J[st[-1]]['ch'] = tok[2:]
        i += 1
    n = int(lines[i + 1].split()[1]); dt = float(lines[i + 2].split()[2])
    D = np.array([list(map(float, l.split())) for l in lines[i + 3:i + 3 + n] if l.strip()])
    return J, D, dt

def R(axis, deg):
    a = np.radians(deg); c, s = np.cos(a), np.sin(a); n = len(a); M = np.zeros((n, 3, 3))
    if axis == 'X': M[:, 0, 0] = 1; M[:, 1, 1] = c; M[:, 1, 2] = -s; M[:, 2, 1] = s; M[:, 2, 2] = c
    if axis == 'Y': M[:, 1, 1] = 1; M[:, 0, 0] = c; M[:, 0, 2] = s; M[:, 2, 0] = -s; M[:, 2, 2] = c
    if axis == 'Z': M[:, 2, 2] = 1; M[:, 0, 0] = c; M[:, 0, 1] = -s; M[:, 1, 0] = s; M[:, 1, 1] = c
    return M

def fk(J, D):
    """мировые позиции и матрицы всех суставов: {имя: (N,3)}, {имя: (N,3,3)}"""
    N = len(D); pos = {}; rot = {}; col = 0
    for j in J:
        M = np.tile(np.eye(3), (N, 1, 1)); p = None
        for ch in j['ch']:
            v = D[:, col]; col += 1
            if ch.endswith('position'): p = v if p is None else p; j.setdefault('pc', []).append(v)
            else: M = M @ R(ch[0], v)
        if j['parent'] is None:
            P = np.stack(j['pc'], 1) if j.get('pc') else np.zeros((N, 3)); pos[j['name']] = P + j['off']; rot[j['name']] = M
        else:
            pn = J[j['parent']]['name']; rot[j['name']] = rot[pn] @ M
            pos[j['name']] = pos[pn] + np.einsum('nij,j->ni', rot[pn], j['off'])
    return pos, rot

def unit(v): return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)
def smooth(a, sig=1.2):
    if sig <= 0: return a
    k = np.exp(-np.arange(-4, 5) ** 2 / (2 * sig * sig)); k /= k.sum(); pad = np.pad(a, [(4, 4)] + [(0, 0)] * (a.ndim - 1), mode='edge')
    return np.stack([np.tensordot(k, pad[i:i + 9], axes=(0, 0)) for i in range(len(a))])

def load(c):
    p = os.path.join(CACHE, c + '.bvh')
    if not os.path.exists(p): get([c])
    J, D, dt = parse(p); pos, rot = fk(J, D); return J, pos, rot, dt

def get(clips=None):
    os.makedirs(CACHE, exist_ok=True)
    clips = clips or sorted({c['src'] for c in json.load(open(CFG))['clips']})
    for c in clips:
        p = os.path.join(CACHE, c + '.bvh')
        if os.path.exists(p) and os.path.getsize(p) > 1000: continue
        urllib.request.urlretrieve(URL.format(s=c.split('_')[0], c=c), p); print('скачан', c, os.path.getsize(p))

def body(pos, rot, J, i0=0, mirror=False):
    """→ кадры в нашей системе осей: в кадре i0 герой смотрит в камеру (+Z), таз в начале координат по X/Z.
    Кадр 0 файлов Poser-friendly — служебная Т-поза: по нему берём только «вперёд» головы в покое."""
    P = lambda n: pos[n]
    up = np.array([0, 1., 0]); w = slice(i0, i0 + 8)
    def heading(sl):
        lat = (P('lThigh')[sl] - P('rThigh')[sl]).mean(0) + (P('lShldr')[sl] - P('rShldr')[sl]).mean(0); lat[1] = 0; lat = unit(lat)
        return lat, np.cross(lat, up)  # левый бок × верх = вперёд (к камере): X × Y = Z
    lat0, fwd0 = heading(w)
    toe = (P('lFoot_end')[w] - P('lFoot')[w]).mean(0) + (P('rFoot_end')[w] - P('rFoot')[w]).mean(0); toe[1] = 0
    if np.dot(fwd0, toe) < 0: print('  внимание: носки смотрят назад относительно линии таза', file=sys.stderr)
    B = np.stack([lat0, up, fwd0])  # строки: новые оси (X — левый бок, Y — верх, Z — вперёд/к камере) в старых координатах
    pel0 = (P('lThigh')[i0] + P('rThigh')[i0]) / 2
    W = {n: (pos[n] - [pel0[0], 0, pel0[2]]) @ B.T for n in pos}
    latT, fwdT = heading(slice(0, 1)); toeT = (P('lFoot_end')[0] - P('lFoot')[0]); toeT[1] = 0
    rest_fwd = np.linalg.solve(rot['head'][0], fwdT)
    hf = np.einsum('nij,j->ni', rot['head'], rest_fwd) @ B.T
    if mirror:
        for n in W: W[n] = W[n] * [-1, 1, 1]
        hf = hf * [-1, 1, 1]
        sw = lambda n: ('r' + n[1:]) if n[0] == 'l' and n[1:2].isupper() else ('l' + n[1:]) if n[0] == 'r' and n[1:2].isupper() else n
        W = {sw(n): v for n, v in W.items()}
    return W, hf

def retarget(W, hf, sig=1.2):
    """кости → направления; таз → единицы Person с опорой на пол"""
    g = lambda n: smooth(W[n], sig)
    pel = (g('lThigh') + g('rThigh')) / 2; neck = g('neck'); head = g('head'); hd = g('head_end') if 'head_end' in W else head + (head - neck)
    d = dict(spine=unit(neck - pel), head=unit(hd - head), hfwd=unit(smooth(hf, sig)), plat=unit(g('lThigh') - g('rThigh')), slat=unit(g('lShldr') - g('rShldr')))
    for s, S in (('L', 'l'), ('R', 'r')):
        d['uarm' + s] = unit(g(S + 'ForeArm') - g(S + 'Shldr')); d['farm' + s] = unit(g(S + 'Hand') - g(S + 'ForeArm'))
        d['thigh' + s] = unit(g(S + 'Shin') - g(S + 'Thigh')); d['shin' + s] = unit(g(S + 'Foot') - g(S + 'Shin'))
        d['foot' + s] = unit(g(S + 'Foot_end') - g(S + 'Foot'))
    # масштаб: длина ноги записи → нога Person (440)
    legM = np.median(np.linalg.norm(g('lShin') - g('lThigh'), axis=1) + np.linalg.norm(g('lFoot') - g('lShin'), axis=1))
    k = (LEN['thigh'] + LEN['shin']) / legM
    # высота таза: самая низкая стопа записи над полом (пол = 3-й процентиль высот голеностопов) сохраняется
    ankY = np.minimum(g('lFoot')[:, 1], g('rFoot')[:, 1]); floor = np.percentile(ankY, 3)
    lowRel = np.minimum(d['thighL'][:, 1] * LEN['thigh'] + d['shinL'][:, 1] * LEN['shin'],
                        d['thighR'][:, 1] * LEN['thigh'] + d['shinR'][:, 1] * LEN['shin'])  # отрицательное: стопа ниже таза
    pelY = -lowRel + np.maximum(0, ankY - floor) * k
    pelXZ = pel[:, [0, 2]] * k
    return d, np.stack([pelXZ[:, 0], pelY, pelXZ[:, 1]], 1)

KEYS = ['spine', 'head', 'hfwd', 'plat', 'slat', 'uarmL', 'farmL', 'uarmR', 'farmR', 'thighL', 'shinL', 'thighR', 'shinR', 'footL', 'footR']

def build(out):
    cfg = json.load(open(CFG)); lib = dict(fps=15, keys=KEYS, len=LEN, src='CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), free for all uses', clips={})
    for c in cfg['clips']:
        J, pos, rot, dt = load(c['src']); fps0 = 1 / dt; i0 = int(c['t0'] * fps0)
        W, hf = body(pos, rot, J, i0, c.get('mirror', False)); d, pel = retarget(W, hf)
        i1 = min(len(pel), int(c['t1'] * fps0)); step = fps0 / 15
        idx = np.round(np.arange(i0, i1, step)).astype(int); idx = idx[idx < len(pel)]
        p = pel[idx] - [pel[i0][0], 0, pel[i0][2]]; Ry = np.eye(3)
        # упаковка: таз — int16 ×3, направления — int8 (×127) ×3 на кость; base64 (≈50 байт на кадр)
        buf = bytearray()
        for j, i in enumerate(idx):
            buf += np.array(np.round(p[j]), dtype='<i2').tobytes()
            buf += np.array([np.clip(np.round(d[kk][i] * 127), -127, 127) for kk in KEYS], dtype='i1').tobytes()
        lib['clips'][c['name']] = dict(src=c['src'], ru=c['ru'], loop=c.get('loop', False), hands=c.get('hands', {}), expr=c.get('expr'),
                                       n=len(idx), data=base64.b64encode(bytes(buf)).decode())
        print(f"{c['name']:12s} {c['src']:7s} {c['t0']:5.1f}–{c['t1']:5.1f} с  кадров {len(idx)}")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    s = json.dumps(lib, separators=(',', ':'), ensure_ascii=False); open(out, 'w').write(s); print('→', out, len(s) // 1024, 'КБ')

def sheet(c, out, t0=None, t1=None):
    from PIL import Image, ImageDraw
    J, pos, rot, dt = load(c); W, hf = body(pos, rot, J, int(1 / dt)); d, pel = retarget(W, hf); N = len(pel); T = N * dt
    t0 = 0 if t0 is None else t0; t1 = T if t1 is None else t1; ts = np.arange(t0, t1, .5); cols = 10; rows = math.ceil(len(ts) / cols)
    cw, ch = 150, 260; im = Image.new('RGB', (cols * cw, rows * ch), 'white'); dr = ImageDraw.Draw(im)
    ps = math.radians(25); cs, sn = math.cos(ps), math.sin(ps)
    def pr(v): return (v[0] * cs + v[2] * sn, -v[1] + .2 * (-v[0] * sn + v[2] * cs))
    for n, t in enumerate(ts):
        i = min(N - 1, int(t / dt)); ox, oy = (n % cols) * cw + cw / 2, (n // cols) * ch + 20; sc = .19
        P0 = np.array([0, pel[i][1], 0.]); neck = P0 + d['spine'][i] * 400
        pts = dict(pel=P0, neck=neck, head=neck + d['head'][i] * 130)
        for s in 'LR':
            sh = neck - d['spine'][i] * 18 + d['slat'][i] * (58 if s == 'L' else -58); e = sh + d['uarm' + s][i] * 168; w = e + d['farm' + s][i] * 150
            hp = P0 + d['plat'][i] * (49 if s == 'L' else -49); k = hp + d['thigh' + s][i] * 230; a = k + d['shin' + s][i] * 210
            pts.update({'sh' + s: sh, 'e' + s: e, 'w' + s: w, 'h' + s: hp, 'k' + s: k, 'a' + s: a, 't' + s: a + d['foot' + s][i] * 90})
        q = {kk: (ox + pr(v)[0] * sc, oy + (pr(v)[1] + 1000) * sc) for kk, v in pts.items()}
        L = lambda a, b, col, w=3: dr.line([q[a], q[b]], fill=col, width=w)
        L('pel', 'neck', 'black', 4); L('neck', 'head', 'black', 3); dr.ellipse([q['head'][0] - 12, q['head'][1] - 12, q['head'][0] + 12, q['head'][1] + 12], outline='black', width=2)
        for s, col in (('L', (40, 90, 220)), ('R', (220, 60, 40))):
            L('neck', 'sh' + s, col); L('sh' + s, 'e' + s, col); L('e' + s, 'w' + s, col); L('pel', 'h' + s, col); L('h' + s, 'k' + s, col); L('k' + s, 'a' + s, col); L('a' + s, 't' + s, col, 2)
        dr.line([(ox - 60, oy + 1000 * sc), (ox + 60, oy + 1000 * sc)], fill=(180, 180, 180)); dr.text((ox - 70, oy - 16), f'{t:.1f}', fill='black')
    im.save(out); print(c, f'{T:.1f} с', '→', out)

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: print(__doc__); sys.exit()
    if a[0] == 'get': get(a[1:] or None)
    elif a[0] == 'sheet': sheet(a[1], a[2], *(float(x) for x in a[3:5]))
    elif a[0] == 'build': build(a[1] if len(a) > 1 else os.path.join(ROOT, 'projects/blackout/remotion/src/char/motions.json'))
