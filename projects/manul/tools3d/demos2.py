"""Вторая партия примеров (камера, референсы, анимация, рисовка, мир, сборка). Запуск как demos.py: python3 demos2.py <имя,..|all> [--test кадр]"""
import demos as D; from demos import *
import cv2, subprocess, scipy.sparse as sp; from scipy.interpolate import CubicSpline
from PIL import Image, ImageDraw, ImageFont
L2 = S + '/l2'; P = '/home/user/video/projects/manul'; RAW = {}
def F_(s, b=600):
    f = ImageFont.truetype('/home/user/video/fonts/Oswald-VF.ttf', s); f.set_variation_by_axes([b]); return f
def ground(a=(.30, .22, .10), b=(.46, .35, .16), grass=900, clear=.5, R=14):
    plane(noisy(mat(), a, b, .8), 160); gm = mat((.55, .42, .16), .8)
    v = []; f = []
    for k in range(9): c = np.array([rng.normal(0, .05), rng.normal(0, .05), 0]); d = np.array([rng.normal(0, .10), rng.normal(0, .10), rng.uniform(.14, .34)]); n = len(v); v += [c + (-.007, 0, 0), c + (.007, 0, 0), c + d]; f.append((n, n + 1, n + 2))
    t = me(np.array(v), f, gm); t.location.z = -9; q = np.c_[rng.uniform(-R, R, grass), rng.uniform(-R, R, grass), np.zeros(grass)]; q = q[np.abs(q[:, 0]) > clear]; return instances(q, t, rng.uniform(.5, 1.3, len(q)), np.c_[np.zeros((len(q), 2)), rng.uniform(0, 6, len(q))])
def fox_(clip='Run', h=1.):
    obs = gltf(LIB + '/fox.glb'); arm = [o for o in obs if o.type == 'ARMATURE'][0]; a = [x for x in bpy.data.actions if clip in x.name][0]
    for t in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(t)
    arm.animation_data.action = a; arm.animation_data.action_slot = a.slots[0]; return fit(obs, h), obs, a
STEP = dict(sky=((.93, .78, .60), (.30, .50, .74)), sun=(4.5, (-1, -.6, .55), (1, .82, .58)))
def rocks(n, R, m, s=(.5, 2.2), z=0, seed=2):
    g = np.random.default_rng(seed); src = []
    for k in range(5):
        o = prim('ico_sphere', m, subdivisions=4, radius=1, location=(0, 0, -99)); v = np.array([x.co for x in o.data.vertices]); d = np.array([noise.voronoi(Vector(p * 1.7 + k * 9))[0][0] for p in v]); setv(o, v * (1.25 - .6 * d)[:, None]); src.append(o)
    return src
# ---------- камера
def shakify():
    reset(**STEP); G = ground(); r, obs, a = fox_(); sys.path.insert(0, L2 + '/shakify'); import shake_data as sd; H = sd.SHAKE_LIST['HANDYCAM_RUN'][2]; T0, T1 = a.frame_range
    def ch(k, i): d = np.array(H[k]); return np.interp((i * 1.) % d[-1, 0], d[:, 0], d[:, 1]) - d[:, 1].mean()
    P0 = [tuple(o.location) for o in G]
    def f(i):
        D.sc.frame_set(int(T0 + i % (T1 - T0)))
        for o, p in zip(G, P0): o.location.y = (p[1] + 14 + i * .16) % 28 - 14
        cam((2.3, -2.6, .8), (0, -.05, .48), 42, 2.2); c = D.sc.camera
        if i >= 16: k = 1.6; c.location += Vector([ch(('location', j), i) for j in range(3)]) * .5; c.rotation_euler = [e + k * ch(('rotation_euler', j), i) for j, e in enumerate(c.rotation_euler)]
    f.seq = 1; return f
def drone():
    reset(sky=((.90, .74, .58), (.22, .42, .72)), sun=(5, (-.8, -.35, .7), (1, .82, .6))); m = mat(rough=.9, attr='col'); K = [(0, 0), (1.5, 9), (-2.2, 18), (1.8, 27), (0, 38), (0, 60)]; cx = CubicSpline([k[1] for k in K], [k[0] for k in K]); y = np.linspace(-4, 62, 420); u = np.linspace(0, 1, 150)
    for s in (-1, 1):
        V = []
        for q in u:
            z = q * 7; led = .35 * np.floor(z * 1.6) / 1.6 + .10 * z; n = np.array([noise.noise(Vector((b * .35, z * .5, s * 9))) * 1.1 + .35 * noise.noise(Vector((b * 1.4, z * 2.2, s * 5))) for b in y]); V.append(np.stack([cx(y) + s * (1.5 + led + n * .8), y, np.full_like(y, z)], -1))
        V = np.array(V); h, w_ = V.shape[:2]; I = np.arange(h * w_).reshape(h, w_); f_ = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4); z = V[..., 2].ravel(); band = .5 + .5 * np.sin(z * 5.5 + 2 * np.sin(z * 1.7) + .5 * np.sin(V[..., 1].ravel() * .6)); C = np.array([.50, .22, .11]) * (1 - band[:, None]) + np.array([.74, .46, .27]) * band[:, None]; C *= rng.uniform(.75, 1.2, (len(C), 1)); me(V.reshape(-1, 3), f_ if s < 0 else f_[:, ::-1], m, True, C)
    plane(noisy(mat(), (.42, .26, .15), (.62, .44, .28), 1.5, .8), 200); rm = noisy(mat(rough=.9), (.40, .20, .11), (.66, .42, .26), 2)
    src = rocks(5, 1, rm); yy = rng.uniform(1, 45, 70); instances(np.c_[cx(yy) + rng.uniform(-1.6, 1.6, 70), yy, np.zeros(70)], src[1], rng.uniform(.06, .3, 70), rng.uniform(0, 6, (70, 3)))
    def f(i): t = i / N * 24; y0 = 1 + t; cam((float(cx(y0)) * .9, y0, 1.1 + 1.2 * sm(.3, .9, i / N) + .25 * math.sin(t * .5)), (float(cx(y0 + 3.4)), y0 + 3.4, 1.35 + .9 * sm(.3, .9, i / N)), 24); D.sc.camera.rotation_euler.rotate_axis('Z', float(-cx(y0, 1)) * .55)
    return f
def vertigo():
    reset(**STEP); ground(grass=1500, clear=.0, R=26); r, obs, a = fox_('Survey', 1.); src = rocks(5, 1, noisy(mat(rough=.9), (.34, .24, .16), (.60, .46, .32), 2)); r.rotation_euler = (0, 0, .5)
    for s in (-1, 1): instances([(s * (1.7 + .5 * (k % 2)), 2 + 3 * k, .4) for k in range(9)], src[(s + 1) // 2], [.8] * 9, rng.uniform(0, 6, (9, 3)))
    def f(i): z = sm(.1, .92, i / N); d = 1.9 * (7.5 ** z); D.sc.frame_set(int(a.frame_range[0] + i * .7)); cam((0, -d, .75), (0, 0, .62), 24 * d / 1.9)
    f.seq = 1; return f
def mblur():
    reset(**STEP); ground(grass=1800, clear=.6, R=16); r, obs, a = fox_(); D.sc.render.motion_blur_shutter = .7
    T0, T1 = a.frame_range; arm = [o for o in obs if o.type == 'ARMATURE'][0]
    st = arm.animation_data.nla_tracks.new().strips.new('r', 1, a); arm.animation_data.action = None; st.repeat = 12; st.scale = .8
    base = r.location.copy(); cam((3.7, -1.9, .9), (0, -.05, .48), 40); c = D.sc.camera; cl = c.location.copy()
    for k in (1, 60): dy = -(k - 1) * .30; r.location = base + Vector((0, dy, 0)); c.location = cl + Vector((0, dy, 0)); r.keyframe_insert('location', frame=k); c.keyframe_insert('location', frame=k)
    for o in (r, c):
        for fc in o.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
            for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
    def f(i): D.sc.frame_set(3 + i); D.sc.render.use_motion_blur = i >= N // 2
    f.seq = 1; return f
def colmap():                                   # движение камеры из готового ролика: кадры drone -> точки и путь
    import pycolmap as pc, shutil
    t = L2 + '/cm'; shutil.rmtree(t, ignore_errors=True); os.makedirs(t + '/im'); fs = sorted(glob.glob(OUT + '/drone/*.png'))
    for k, x in enumerate(fs): cv2.imwrite(f'{t}/im/{k:03d}.png', cv2.resize(cv2.imread(x), None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC))
    db = t + '/d.db'; pc.extract_features(db, t + '/im', camera_mode=pc.CameraMode.SINGLE); pc.match_exhaustive(db); R = pc.incremental_mapping(db, t + '/im', t); r_ = max(R.values(), key=lambda x: x.num_reg_images()); print('кадров найдено', r_.num_reg_images(), 'из', len(fs), 'точек', len(r_.points3D), flush=True)
    im = sorted(r_.images.values(), key=lambda x: x.name); C = np.array([i.projection_center() for i in im]); X = np.array([p.xyz for p in r_.points3D.values()]); col = np.array([p.color for p in r_.points3D.values()]) / 255.
    fw = np.array([i.cam_from_world().rotation.matrix()[2] for i in im]); up = -np.array([i.cam_from_world().rotation.matrix()[1] for i in im]).mean(0); up /= np.linalg.norm(up); fy = C[-1] - C[0]; k = 22 / np.linalg.norm(fy); fy -= up * (fy @ up); fy /= np.linalg.norm(fy); B = np.stack([np.cross(fy, up), fy, up]); C, X, fw = (C - C[0]) @ B.T * k, 0, fw @ B.T
    X = (np.array([p.xyz for p in r_.points3D.values()]) - np.array(im[0].projection_center())) @ B.T * k; ok = (np.abs(X[:, 0]) < 9) & (X[:, 1] > -3) & (X[:, 1] < 34) & (np.abs(X[:, 2]) < 9); X, col = X[ok], col[ok] ** 2.2
    reset(sky=((.012, .02, .035), (.012, .02, .035)), sun=None); m = mat(emit=((1, 1, 1), 1)); at = m.node_tree.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'col'; m.node_tree.links.new(at.outputs[0], m.node_tree.nodes['Principled BSDF'].inputs['Emission Color']); m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 2.2
    q = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]) * .06; T = np.array([(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)]); me((X[:, None] + q).reshape(-1, 3), (T[None] + 6 * np.arange(len(X))[:, None, None]).reshape(-1, 3), m, False, np.repeat(col, 6, 0))
    y = mat(emit=((1, .82, .05), 5)); pts = [prim('ico_sphere', y, subdivisions=1, radius=.13, location=tuple(c)) for c in C]; cone = prim('cone', y, vertices=4, radius1=.75, radius2=0, depth=1.1)
    def f(i):
        k = min(int(i / N * 1.25 * len(C)), len(C) - 1)
        for j, o in enumerate(pts): o.hide_render = j > k
        cone.location = C[k] + fw[k] * .55; cone.rotation_euler = Vector(-fw[k]).to_track_quat('Z', 'Y').to_euler(); a = -.75 + i / N * .5; cam((17 * math.sin(a), 11 - 25 * math.cos(a), 15), (0, 11, 0), 40)
    return f
# ---------- референсы (2D)
def raw(fn): fn.raw = 1; return fn
def paper(bg=(14, 30, 48)): im = Image.new('RGB', (768, 960), bg); return im, ImageDraw.Draw(im)
def scenedetect():
    from scenedetect import detect, ContentDetector
    def lens(v): return [b.seconds - a.seconds if hasattr(b, 'seconds') else b.get_seconds() - a.get_seconds() for a, b in detect(v, ContentDetector(threshold=24))]
    A, B = lens(S + '/ref/src.webm'), lens(P + '/render/manul.mp4'); print('пример', len(A), np.mean(A), 'наш', len(B), np.round(B, 2), flush=True)
    def f(i):
        im, d = paper(); t = sm(.02, .8, i / N)
        for y, n, L, c in ((60, 'Ролик-пример', A, (64, 146, 224)), (560, 'Наш манул', B, (226, 220, 60))):
            d.text((50, y), n, font=F_(44), fill='white'); d.text((50, y + 58), f'{len(L)} планов, в среднем {np.mean(L):.1f} с'.replace('.', ','), font=F_(30, 400), fill=(170, 192, 214)); w = 668 / len(L); m = max(A)
            for k, l in enumerate(L):
                if k / len(L) < t: h = l / m * 200 * min(1, (t - k / len(L)) * 6); d.rectangle((50 + k * w, y + 330 - h, 50 + (k + 1) * w - 3, y + 330), fill=c)
        return im
    return raw(f)
def inat():
    import json, urllib.request as U, urllib.parse as Q
    G = []
    for n, r in (('Otocolobus manul', 'Манул'), ('Saiga tatarica', 'Сайгак'), ('Testudo horsfieldii', 'Степная черепаха'), ('Phrynocephalus mystaceus', 'Ушастая круглоголовка'), ('Allactaga major', 'Большой тушканчик'), ('Anthropoides virgo', 'Журавль-красавка')):
        try: j = json.load(U.urlopen(U.Request('https://api.inaturalist.org/v1/observations?' + Q.urlencode(dict(taxon_name=n, photo_license='cc0', quality_grade='research', per_page=6, order_by='votes')), headers={'User-Agent': 'curl/8'}), timeout=25))
        except Exception as e: print(n, e); continue
        ph = [p for o in j['results'] for p in o['photos'] if p['license_code'] == 'cc0'][:2]; print(n, j['total_results'], len(ph), flush=True)
        for p in ph: b = U.urlopen(U.Request(p['url'].replace('square', 'medium'), headers={'User-Agent': 'curl/8'}), timeout=25).read(); G.append((r, j['total_results'], cv2.imdecode(np.frombuffer(b, 'u1'), 1)))
    def f(i):
        k = min(int(i / N * len(G)), len(G) - 1); r, n, a = G[k]; im, d = paper(); h, w = a.shape[:2]; s = max(768 / w, 760 / h) * (1 + .06 * ((i / N * len(G)) % 1)); a = cv2.resize(a, None, fx=s, fy=s, interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC); y, x = (a.shape[0] - 760) // 2, (a.shape[1] - 768) // 2; im.paste(Image.fromarray(a[y:y + 760, x:x + 768, ::-1]), (0, 0)); d.text((40, 785), r, font=F_(52), fill='white'); d.text((40, 862), 'фото без ограничений (CC0): наблюдений ' + str(n), font=F_(28, 400), fill=(170, 192, 214)); return im
    return raw(f)
def gbif():
    import json, urllib.request as U, urllib.parse as Q
    g = lambda u: json.load(U.urlopen(U.Request(u, headers={'User-Agent': 'curl/8'}), timeout=40)); w = g('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson'); k = [f for f in w['features'] if f['properties']['ADM0_A3'] == 'KAZ'][0]['geometry']; R = [p[0] for p in (k['coordinates'] if k['type'] == 'MultiPolygon' else [k['coordinates']])]
    pr = lambda x, y: (24 + (np.asarray(x) - 46.3) / 41.2 * 720, 640 - (np.asarray(y) - 40.4) / 15.2 * 408); K = []
    for n, r, c in (('Otocolobus manul', 'Манул', (226, 220, 60)), ('Saiga tatarica', 'Сайгак', (255, 150, 70)), ('Testudo horsfieldii', 'Черепаха', (120, 214, 120)), ('Anthropoides virgo', 'Журавль-красавка', (130, 190, 255))):
        j = g('https://api.gbif.org/v1/occurrence/search?' + Q.urlencode(dict(scientificName=n, country='KZ', hasCoordinate='true', limit=300))); q = np.array([(o['decimalLongitude'], o['decimalLatitude']) for o in j['results'] if o['decimalLongitude'] > 40]); print(n, j['count'], len(q), flush=True); K.append((r, c, j['count'], q))
    def f(i):
        im, d = paper(); u = i / N * len(K)
        for r in R: r = np.array(r); d.polygon([tuple(map(float, p)) for p in np.stack(pr(r[:, 0], r[:, 1]), -1)], fill=(38, 66, 94), outline=(110, 146, 182))
        d.text((36, 40), 'Где их встречали', font=F_(56), fill='white')
        for j, (r, c, n, q) in enumerate(K):
            t = min(max((u - j) * 1.6, 0), 1)
            if t <= 0: continue
            for x, y in np.stack(pr(q[:, 0], q[:, 1]), -1)[:int(t * len(q))]: d.ellipse((x - 5, y - 5, x + 5, y + 5), fill=c)
            d.ellipse((40, 700 + j * 58, 62, 722 + j * 58), fill=c); d.text((80, 688 + j * 58), f'{r}: {n} записей', font=F_(34, 500), fill='white')
        return im
    return raw(f)
def colormatch():
    from color_matcher import ColorMatcher
    a = cv2.imread(P + '/render/calm/0238.png')[160:1060][:, :, ::-1]; a = cv2.resize(a, (768, 960)); R = [cv2.imread(f'{OUT}/{n}/{k:03d}.png')[:, :, ::-1] for n, k in (('ocean', 20), ('volume', 20), ('pdb', 20))]; O = [a] + [np.clip(ColorMatcher().transfer(src=a, ref=r, method='mkl'), 0, 255).astype('u1') for r in R]
    def f(i):
        u = i / N * 4; k = min(int(u), 3); t = sm(0, .45, u - k); x = int(768 * t); p = O[k - 1 if k else 0].copy(); p[:, :x] = O[k][:, :x]; im = Image.fromarray(p); d = ImageDraw.Draw(im)
        if k and x > 200: r = Image.fromarray(R[k - 1]).resize((184, 230)); d.rectangle((24, 24, 220, 266), fill='white'); im.paste(r, (30, 30))
        if 0 < t < 1 and k: d.rectangle((x - 3, 0, x + 3, 960), fill='white')
        return im
    return raw(f)
# ---------- анимация
def _caps(A, B, R1, R2, n=110, k=.05, pad=.12):           # мягкое тело из капсул вдоль костей
    from skimage.measure import marching_cubes
    lo, hi = np.minimum(A, B).min(0) - pad - max(R1.max(), .1), np.maximum(A, B).max(0) + pad + max(R1.max(), .1); h = (hi - lo).max() / n; g = [np.arange(l, u, h) for l, u in zip(lo, hi)]; X = np.stack(np.meshgrid(*g, indexing='ij'), -1).astype('f4'); s = np.zeros(X.shape[:3], 'f4')
    for a, b, r, q in zip(A, B, R1, R2):
        d = b - a; t = np.clip(((X - a) @ d) / max(d @ d, 1e-9), 0, 1).astype('f4'); s += np.exp(-(np.linalg.norm(X - a - t[..., None] * d, axis=-1) - (r + (q - r) * t)) / k)
    v, f, _, _ = marching_cubes(-k * np.log(s + 1e-12), 0, spacing=(h,) * 3); return v + lo, f[:, ::-1]
def _rig(kind):
    import addon_utils, importlib
    p = bpy.context.preferences.addons
    if 'rigify' not in p: p.new().module = 'rigify'
    try: addon_utils.enable('rigify', default_set=True)
    except Exception as e: print('rigify', e)
    d = bpy.data.armatures.new('a'); o = link(bpy.data.objects.new('a', d)); bpy.context.view_layer.objects.active = o; o.select_set(True); importlib.import_module('rigify.metarigs.Animals.' + kind).create(o); bpy.ops.object.mode_set(mode='OBJECT'); return o
def rigify():
    reset(sky=((.86, .89, .93), (.42, .58, .78)), sun=(4.5, (-1, -.8, .9), (1, .9, .76))); o = _rig('horse'); B = {b.name: b for b in o.pose.bones}; print(len(B), list(B)[:70], flush=True); plane(noisy(mat(), (.44, .36, .22), (.58, .49, .32), .9), 80); skip = ('face', 'eye', 'ear.', 'mane', 'skull.', 'nose', 'lid', 'brow', 'lip', 'teeth', 'tongue', 'cheek', 'nose', 'chin', 'forehead', 'temple', 'breast', 'pelvis', 'heel')
    names = [n for n in B if not any(s in n.lower() for s in skip)]; bm_ = mat((.95, .62, .10), .4); H = {n: prim('cone', bm_, vertices=4, radius1=.035, radius2=.008, depth=1) for n in names}; body = me([(0, 0, 0), (0, 0, .01), (.01, 0, 0)], [(0, 1, 2)], mat((.42, .23, .12), .55, sss=.05), True)
    for b in B.values(): b.rotation_mode = 'XYZ'
    Lg = [(n, 'f' if any(k in n for k in ('front', 'upper_arm', 'forearm', 'f_')) else 'h') for n in names]; Z = {}
    def rad(n):
        n = n.lower()
        for k, a in (('thigh', (.17, .09)), ('upper_arm', (.13, .08)), ('forearm', (.085, .05)), ('shin', (.085, .05)), ('hand', (.045, .04)), ('foot', (.05, .04)), ('toe', (.05, .06)), ('hoof', (.05, .06)), ('spine', (.21, .23)), ('neck', (.13, .10)), ('tail', (.05, .04)), ('shoulder', (.10, .10)), ('head', (.10, .10)), ('skull', (.12, .065)), ('jaw', (.07, .05))):
            if k in n: return a
        return (.05, .05)
    def f(i):
        w_ = i / 20 * 2 * pi
        for n in names:
            m = n.lower(); ph = w_ + (0 if '.L' in n else pi) + (0 if ('arm' in m or 'hand' in m or 'front' in m or 'f_' in m) else pi / 2); b = B[n]
            if 'upper_arm' in m or 'thigh' in m: b.rotation_euler.x = .33 * math.sin(ph)
            elif 'forearm' in m: b.rotation_euler.x = .5 * max(0, math.cos(ph))
            elif 'shin' in m: b.rotation_euler.x = -.35 * max(0, math.cos(ph)) if 0 else .3 * max(0, math.cos(ph))
        bpy.context.view_layer.update(); A, E, r1, r2 = [], [], [], []; M = o.matrix_world
        for n in names: b = B[n]; a, e = M @ b.head, M @ b.tail; H[n].location = (a + e) / 2; H[n].scale.z = max((e - a).length, .01); H[n].rotation_euler = (e - a).to_track_quat('Z', 'Y').to_euler(); A.append(a); E.append(e); q = rad(n); r1.append(q[0]); r2.append(q[1])
        A, E = np.array(A), np.array(E); flesh = i > 15; body.hide_render = not flesh
        for x in H.values(): x.hide_render = flesh
        if flesh: v, t = _caps(A, E, np.array(r1), np.array(r2)); d = bpy.data.meshes.new('b'); d.from_pydata(v.tolist(), [], t.tolist()); d.polygons.foreach_set('use_smooth', np.ones(len(t), bool)); d.materials.append(body.data.materials[0]); body.data = d
        c = (A.min(0) + A.max(0)) / 2; h = A[:, 2].max(); a = -1.15 + i / N * .35; cam((c[0] + 2.75 * h * math.cos(a), c[1] + 2.75 * h * math.sin(a), h * .75), (c[0], c[1], h * .5), 42)
    f.seq = 1; return f
def _obj(p, faces=False):
    v, f = [], []
    for l in open(p):
        if l.startswith('v '): v.append([float(x) for x in l.split()[1:4]])
        elif faces and l.startswith('f '): f.append([int(x.split('/')[0]) - 1 for x in l.split()[1:]])
    return (np.array(v), f) if faces else np.array(v)
def face():
    reset(sky=((.40, .47, .56), (.22, .28, .38)), sun=(2.2, (-1, -1, .7), (1, .86, .72))); X = L2 + '/face/FaceXModel/'; V, F0 = _obj(X + 'generic_neutral_mesh.obj', True); ID = sum((_obj(X + f'identity{k:03d}.obj') - V) * a for k, a in ((0, .7), (2, -.6), (5, .8), (9, .5))); names = 'mouthSmile_L mouthSmile_R jawOpen eyeBlink_L eyeBlink_R browInnerUp_L browInnerUp_R browOuterUp_L browOuterUp_R eyeWide_L eyeWide_R browDown_L browDown_R mouthFrown_L mouthFrown_R cheekSquint_L cheekSquint_R noseSneer_L noseSneer_R mouthPucker'.split(); E_ = {n: _obj(X + n + '.obj') - V for n in names if os.path.exists(X + n + '.obj')}; print(len(V), [n for n in names if n not in E_], flush=True)
    F0 = [f for f in F0 if not (24591 <= f[0] < 25351 + 0)]; n = len(V); C = np.tile([.60, .36, .26], (n, 1)); C[11248:17039] = (.40, .10, .09); C[17039:21451] = (.80, .77, .70); C[21451:24591] = (.80, .78, .75); C[24591:] = (.05, .035, .03)
    for a, b in ((21451, 23021), (23021, 24591)):
        e = V[a:b]; c = (e.max(0) + e.min(0)) / 2; q = e - c; t = np.arctan2(np.hypot(q[:, 0], q[:, 1]), q[:, 2]); C[a:b][t < .50] = (.10, .16, .09); C[a:b][t < .22] = (.004, .004, .004)
    T = lambda v: np.stack([v[:, 0], -v[:, 2], v[:, 1]], -1) / 10; o = me(T(V + ID), F0, mat(rough=.45, sss=.18, attr='col'), True, C); o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Subsurface Scale'].default_value = .4; b = T(V + ID)[:9409]; c = (b.max(0) + b.min(0)) / 2; h = np.ptp(b[:, 2])
    l = bpy.data.lights.new('k', 'AREA'); l.energy = 14 * h * h; l.size = h; q = link(bpy.data.objects.new('k', l)); q.location = c + np.array((1.2, -2, .4)) * h; q.rotation_euler = (Vector(c) - q.location).to_track_quat('-Z', 'Y').to_euler()
    W = {'smile': dict(mouthSmile=1, cheekSquint=.7, jawOpen=.10), 'wow': dict(jawOpen=.65, browInnerUp=1, browOuterUp=1, eyeWide=1), 'angry': dict(browDown=1, noseSneer=.8, mouthFrown=.9)}
    def f(i):
        t = i / N; w_ = dict(smile=sm(.05, .2, t) - sm(.3, .4, t), wow=sm(.32, .44, t) - sm(.62, .70, t), angry=sm(.66, .78, t)); v = V + ID
        for k, a in w_.items():
            for s, z in W[k].items():
                for y in ([s] if s in E_ else [s + '_L', s + '_R']): v = v + E_[y] * a * z
        bl = max(math.exp(-((t - c_) / .02) ** 2) for c_ in (.31, .64)); v = v + (E_['eyeBlink_L'] + E_['eyeBlink_R']) * bl; setv(o, T(v)); cam(c + np.array((.55 - .5 * t, -2.9, .08)) * h, c + np.array((0, 0, .02)) * h, 58)
    return f
def herd():
    reset(**STEP); r, obs, a = fox_(); ms = [o for o in obs if o.type == 'MESH'][0]; T0, T1 = a.frame_range; K = 10; B = []
    for k in range(K):
        D.sc.frame_set(int(T0 + k * (T1 - T0) / K)); g = ms.evaluated_get(bpy.context.evaluated_depsgraph_get()); d = bpy.data.meshes.new_from_object(g); d.transform(ms.matrix_world); B.append(d)
    for o in obs: o.hide_render = True
    G = ground(grass=2600, clear=0, R=40); n = 420; X = np.c_[rng.normal(0, 7, n), rng.uniform(-26, 34, n)]; keep = []
    for p in X:
        if all(np.hypot(*(p - q)) > 1.1 for q in keep): keep.append(p)
    X = np.array(keep); n = len(X); ph = rng.integers(0, K, n); O = [link(bpy.data.objects.new('h', B[0])) for _ in X]; s = rng.uniform(.8, 1.1, n); v = rng.uniform(.9, 1.1, n); print('зверей', n)
    fog = prim('cube', None, size=1, location=(0, 10, 1.2)); fog.scale = (60, 90, 2.4); m = bpy.data.materials.new('d'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); u = nt.nodes.new('ShaderNodeOutputMaterial'); q = nt.nodes.new('ShaderNodeVolumeScatter'); q.inputs['Density'].default_value = .022; q.inputs['Color'].default_value = (.95, .80, .58, 1); nt.links.new(q.outputs[0], u.inputs['Volume']); fog.data.materials.append(m)
    def f(i):
        for k, o in enumerate(O): o.data = B[(ph[k] + i * K // 18) % K]; o.location = (X[k, 0], X[k, 1] - i * .15 * v[k], 0); o.scale = (s[k],) * 3
        t = i / N; cam((9 - 5 * t, -21, 2.0 + 5.5 * sm(0, 1, t)), (0, -4, .4), 38)
    return f
def springs():
    reset(**STEP); ground(grass=1500, clear=.35, R=16); sk = mat((.62, .43, .24), .75, sss=.05); wh = mat((.86, .80, .70), .8); bk = mat((.01, .01, .012), .08, spec=.9); pk = mat((.72, .42, .34), .6, sss=.2); body = prim('uv_sphere', sk, True, segments=40, ring_count=24, radius=1); bel = prim('uv_sphere', wh, True, segments=32, ring_count=20, radius=1); head = prim('uv_sphere', sk, True, segments=40, ring_count=24, radius=1); ey = [prim('uv_sphere', bk, True, radius=.055) for _ in (0, 1)]; no = prim('uv_sphere', pk, True, radius=.03)
    def tube(n, m): return [prim('uv_sphere', m if not callable(m) else m(k), True, segments=16, ring_count=10, radius=1) for k in range(n)]
    ears = [tube(22, pk), tube(22, pk)]; tail = tube(40, lambda k: sk if k < 30 else (bk if k < 35 else wh)); legs = [tube(40, sk), tube(40, sk)]; st = {}
    def chain(key, root, dirs, L, n, soft, i):
        rest = root + np.outer(np.linspace(0, 1, n), dirs) * L
        if key not in st or not soft: st[key] = (rest.copy(), rest.copy()); return rest
        p, q = st[key]
        for _ in range(6):
            k = np.linspace(.42, .055, n)[:, None]; nw = p + (p - q) * .90 + (rest - p) * k * .11 + np.array((0, 0, -.0007)); q = p; p = nw; p[0] = root
            for _ in range(8):
                d = p[1:] - p[:-1]; l = np.linalg.norm(d, axis=1)[:, None]; e = d * (1 - L / (n - 1) / l) * .5; p[1:] -= e; p[1:-1] += e[1:]; p[0] = root
        st[key] = (p, q); return p
    def f(i):
        soft = i >= 14; u = (i % 13) / 13; h = 4 * u * (1 - u) * .62; sq = 1 - .22 * math.exp(-((min(u, 1 - u)) / .09) ** 2); z = .40 + h; c = np.array((0, 0, z)); pit = .35 * math.cos(u * pi)
        body.location = c; body.scale = (.21, .30 / sq ** .5, .22 * sq); body.rotation_euler = (-pit - .3, 0, 0); bel.location = c + (0, -.05, -.045); bel.scale = (.185, .25, .19 * sq); hd = c + np.array((0, -.27, .17 * sq + .03 * pit)); head.location = hd; head.scale = (.150, .185, .145)
        for s, e in zip((-1, 1), ey): e.location = hd + (s * .118, -.075, .035)
        no.location = hd + (0, -.182, -.015)
        for s, E in zip((-1, 1), ears):
            p = chain(s, hd + np.array((s * .07, .05, .10)), np.array((s * .28, .30, 1)) / 1.08, .42, 22, soft, i)
            for k, o in enumerate(E): w_ = math.sin(pi * (k + 1.5) / 24) ** .6 * .062; o.location = p[k]; o.scale = (w_, .018, .045); d = p[min(k + 1, 21)] - p[max(k - 1, 0)]; o.rotation_euler = Vector(d).to_track_quat('Z', 'Y').to_euler()
        p = chain('t', c + (0, .27, -.04), np.array((0, 1, .25)), .85, 40, soft, i)
        for k, o in enumerate(tail): o.location = p[k]; o.scale = (.027 if k < 29 else .027 + .042 * math.sin(pi * (k - 28) / 12.5),) * 3
        for s, G in zip((-1, 1), legs):
            hip = c + np.array((s * .13, .08, -.08)); ft = np.array((s * .13, .02 + .32 * max(h - .05, 0), max(.02, z - .50 - .12 * (h > .1)))); kn = (hip + ft) / 2 + np.array((0, -.14 if h < .2 else -.05, 0)); t = np.linspace(0, 1, 40)[:, None]; q = (1 - t) ** 2 * hip + 2 * t * (1 - t) * kn + t * t * ft; q[30:] = q[30] + (ft - q[30]) * np.clip(np.linspace(0, 2, 10), 0, 1)[:, None] + np.outer(np.clip(np.linspace(-1, 1, 10), 0, 1), (0, -.15, 0))
            for k, o in enumerate(G): o.location = q[k]; o.scale = (.062 - .037 * min(k / 22, 1),) * 3
        cam((1.75, -1.35, .75), (0, .08, .62), 38, 2.8)
    f.seq = 1; return f
# ---------- рисовка
def turing():
    reset(sky=((.86, .88, .90), (.50, .62, .76)), sun=(4.2, (-1, -.9, .9), (1, .88, .72))); J = lambda *p: np.array(p, float)
    A = [J(0, -.55, .62), J(0, 0, .60), J(0, .5, .62), J(0, -.62, .70), J(0, -.92, .98), J(0, .62, .62), J(0, .95, .78)]; E = [J(0, 0, .60), J(0, .5, .62), J(0, .62, .62), J(0, -.92, .98), J(0, -1.22, .93), J(0, .95, .78), J(0, 1.35, .60)]; R1 = [.25, .24, .24, .17, .15, .06, .07]; R2 = [.24, .24, .20, .12, .07, .07, .03]
    for s in (-1, 1):
        for y, r in ((-.52, .105), (.52, .125)): A += [J(s * .13, y, .5), J(s * .15, y + .03, .26), J(s * .15, y + .01, .04)]; E += [J(s * .15, y + .03, .26), J(s * .15, y + .01, .04), J(s * .15, y - .10, .03)]; R1 += [r, .068, .058]; R2 += [.07, .055, .05]
        A.append(J(s * .09, -.93, 1.08)); E.append(J(s * .12, -.92, 1.20)); R1.append(.05); R2.append(.028)
    v, t = _caps(np.array(A), np.array(E), np.array(R1), np.array(R2), 210, .035); o = me(v, t, mat(rough=.6, attr='col', sss=.03), True, np.ones((len(v), 3))); plane(mat((.72, .70, .66), .8), 60); n = len(v); e = np.r_[t[:, :2], t[:, 1:], t[:, ::2]]; M = sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); M = ((M + M.T) > 0).astype('f4'); M = sp.diags(1 / np.asarray(M.sum(1)).ravel()) @ M; bk = mat((.01, .01, .01), .1, spec=.9)
    for s in (-1, 1): prim('uv_sphere', bk, True, radius=.028, location=(s * .105, -1.05, 1.03))
    U, V = np.ones(n, 'f4'), np.zeros(n, 'f4'); V[rng.random(n) < .012] = 1; V = M @ (M @ V) * 3; U -= V * .5; st = [U, np.clip(V, 0, 1)]; print('точек', n); a0, a1 = np.array((.80, .52, .22)), np.array((.05, .032, .025))
    def f(i):
        U, V = st
        for _ in range(0 if i == 0 else 190): uv = U * V * V; U += .90 * (M @ U - U) - uv + .030 * (1 - U); V += .42 * (M @ V - V) + uv - (.030 + .0585) * V
        w_ = np.clip((V - .13) / .10, 0, 1)[:, None]; o.data.attributes['col'].data.foreach_set('color', np.c_[a0 + (a1 - a0) * w_, np.ones(n)].astype('f').ravel()); o.data.update(); a = -.55 - .7 * i / N; cam((3.7 * math.cos(a), 3.7 * math.sin(a), 1.25), (0, .02, .58), 44)
    f.seq = 1; return f
def lineart():                                  # Freestyle/контур по карте нормалей: рисованный вид 3D-сцены
    reset(sky=((.95, .95, .95), (.95, .95, .95)), sun=(3, (-1, -.8, 1), (1, 1, 1))); obs = gltf(LIB + '/mammoth.glb') if 0 else None; z = np.load(LIB + '/mam.npz'); o = me(np.array(z['v']), z['f'], mat(rough=.8), True); r = fit([o], 2.2); plane(mat((.9, .9, .9)), 60); vl = D.sc.view_layers[0]; vl.use_pass_normal = True; vl.use_pass_z = True; vl.use_pass_position = True; g = np.random.default_rng(1); pap = cv2.GaussianBlur(g.normal(0, 1, (480, 384)).astype('f4'), (0, 0), .8); wob = [cv2.GaussianBlur(g.normal(0, 1, (480, 384)).astype('f4'), (0, 0), 9) * 26 for _ in range(4)]; Y, X = np.mgrid[0:480, 0:384].astype('f4')
    def f(i): a = -.6 + i / N * .8; cam((5.9 * math.sin(a), -5.9 * math.cos(a), 1.2), (0, 0, 1.05), 50); D.sc.render.image_settings.media_type = 'MULTI_LAYER_IMAGE'; D.sc.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER'
    def post(fn, i):
        import OpenImageIO as oi
        s = oi.ImageInput.open(fn); ch = {}; q = 0
        while s.seek_subimage(q, 0):
            sp_ = s.spec(); A = s.read_image(q, 0, 0, sp_.nchannels, 'float'); ch.update({f"{sp_.getattribute('name')}.{c}": A[..., k] for k, c in enumerate(sp_.channelnames)}); q += 1
        s.close(); i or print(list(ch), flush=True); k = lambda n: next(v for c, v in ch.items() if n in c); nm = np.stack([k('Normal.X'), k('Normal.Y'), k('Normal.Z')], -1); z = np.minimum(k('Depth'), 60); im = np.stack([k('Combined.R'), k('Combined.G'), k('Combined.B')], -1)
        ed = sum(np.abs(nm - np.roll(nm, 1, a)).sum(-1) for a in (0, 1)) * .55 + sum(np.abs(np.log(z + 1e-3) - np.roll(np.log(z + 1e-3), 1, a)) for a in (0, 1)) * 5; ed = np.clip(ed - .30, 0, 1); ed[:3] = ed[-3:] = 0; ed[:, :3] = ed[:, -3:] = 0; q = (i // 2) % 2 * 2; warp = lambda a, m: cv2.remap(a.astype('f4'), X + wob[q] * m, Y + wob[q + 1] * m, 1, borderMode=cv2.BORDER_REPLICATE); ed = np.maximum(warp(ed, 1), warp(ed, -.8) * .6); Lu = warp(im.mean(-1), 1.); ha = ((np.sin((X + Y) * 1.0 + wob[q]) > .1) & (Lu < .42)) * .55 + ((np.sin((X - Y) * 1.1) > .3) & (Lu < .20)) * .45
        ink = np.clip(ed + ha, 0, 1) * np.clip(1 - .25 * pap, 0, 1); rv = np.clip((X + Y * .3 + 60 - (i / 15) * 620) / -60, 0, 1); k = ink * rv; base = np.array((232, 240, 244)) / 255. + pap[..., None] * .015; col = base * (1 - k[..., None]) + np.array((.20, .14, .12)) * k[..., None]; return (np.clip(col, 0, 1) * 255).astype('u1')
    f.post = post; return f
# ---------- мир
def _yurt(p, s=1.):
    w_, k = noisy(mat(rough=.95), (.72, .67, .58), (.84, .80, .72), 7, .5), mat((.50, .10, .07), .7); O = [prim('cylinder', w_, True, vertices=64, radius=1.5, depth=1.1, location=(0, 0, .55)), prim('cone', w_, True, vertices=64, radius1=1.6, radius2=.32, depth=.85, location=(0, 0, 1.5)), prim('cylinder', k, vertices=64, radius=1.52, depth=.12, location=(0, 0, .98)), prim('cylinder', mat((.30, .20, .13), .7), vertices=32, radius=.34, depth=.10, location=(0, 0, 1.94)), prim('cube', mat((.40, .17, .08), .6), size=1, location=(0, -1.46, .45))]; O[-1].scale = (.62, .14, .9); r = link(bpy.data.objects.new('y', None))
    for o in O: o.parent = r
    r.location = p; r.scale = (s,) * 3; r.rotation_euler = (0, 0, .45); return r
def sky():
    reset(sun=None); nt = D.w.node_tree; s = nt.nodes.new('ShaderNodeTexSky'); s.sky_type = 'MULTIPLE_SCATTERING' if 'MULTIPLE_SCATTERING' in s.bl_rna.properties['sky_type'].enum_items else s.sky_type; s.sun_rotation = 2.65; s.altitude = 400; s.sun_size = .03; nt.links.new(s.outputs[0], nt.nodes['Background'].inputs[0]); ground(grass=2600, clear=0, R=18); _yurt((-.6, 5, 0)); la = bpy.data.lights.new('l', 'POINT'); la.color = (1, .55, .2); la.shadow_soft_size = .1; q = link(bpy.data.objects.new('l', la)); q.location = (.35, 2.9, .7)
    def f(i): t = i / N; e = math.radians(-5 + 62 * math.sin(pi * t) ** 1.1 if t < .5 else -8 + 65 * math.sin(pi * t) ** 1.1); s.sun_elevation = e; s.sun_rotation = 2.55 + 1.2 * t if 0 else pi - .55 + 1.1 * t; d = max(math.sin(e), 0); nt.nodes['Background'].inputs[1].default_value = .06 + .14 * math.exp(-d * 7); la.energy = 160 * sm(.12, -.02, d) if d < .12 else 0; cam((-1.0 + .8 * t, -3.0, 1.05), (-.45, 5, 1.95), 30)
    return f
def erosion():
    from landlab import RasterModelGrid; from landlab.components import FlowAccumulator, FastscapeEroder, LinearDiffuser
    ny, nx = 170, 140; g = RasterModelGrid((ny, nx), xy_spacing=100.); z = g.add_zeros('topographic__elevation', at='node'); X, Y = g.x_of_node / 100, g.y_of_node / 100; z += 260 + np.array([26 * noise.noise(Vector((a * .06, b * .06, 1))) + 6 * noise.noise(Vector((a * .3, b * .3, 5))) for a, b in zip(X, Y)]) + rng.random(len(z)) * 3; g.set_closed_boundaries_at_grid_edges(True, True, True, False); ed = Y == 0; z[ed] = 0; fa = FlowAccumulator(g, flow_director='FlowDirectorD8', depression_finder='DepressionFinderAndRouter'); sp_ = FastscapeEroder(g, K_sp=3.2e-5, m_sp=.5, n_sp=1.); ld = LinearDiffuser(g, linear_diffusivity=.004); Z = [z.copy()]
    for _ in range(N): [(fa.run_one_step(), sp_.run_one_step(260.), ld.run_one_step(260.)) for _ in range(3)]; Z.append(z.copy())
    reset(sky=((.90, .76, .60), (.26, .46, .74)), sun=(5, (-1, .1, .62), (1, .82, .60))); I = np.arange(nx * ny).reshape(ny, nx); F = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4); xy = np.c_[(X - nx / 2) / 10, Y / 10]; o = me(np.c_[xy, Z[0] / 100], F, mat(rough=.92, attr='col'), False, np.ones((nx * ny, 3)))
    def f(i):
        q = Z[i]; h = q / 100 * 1.05; setv(o, np.c_[xy, h]); b = .5 + .5 * np.sin(q * .16 + 1.2 * np.sin(q * .05)); cut = np.clip((Z[0] - q) / 25, 0, 1)[:, None]; c = np.array((.44, .17, .08)) * (1 - b[:, None]) + np.array((.76, .47, .27)) * b[:, None]; c = np.array((.50, .44, .22)) * (1 - cut) + c * cut; o.data.attributes['col'].data.foreach_set('color', np.c_[c, np.ones(len(c))].astype('f').ravel()); a = -.35 + .6 * i / N; cam((9.5 * math.sin(a), -7.5, 8.2), (0, 5.4, .9), 40)
    return f
def _tort():
    sh = mat(rough=.45, attr='col'); v = []; n = 72; m = 34; f = []
    for a in range(m):
        for b in range(n): t = a / (m - 1) * pi / 2; p = b / n * 2 * pi; v.append((math.cos(t) * math.cos(p) * .80, math.cos(t) * math.sin(p), math.sin(t) ** .85 * .62))
    v = np.array(v); f = [(a * n + b, a * n + (b + 1) % n, (a + 1) * n + (b + 1) % n, (a + 1) * n + b) for a in range(m - 1) for b in range(n)]; ce = [(0, 0), (0, .48), (0, -.48)] + [(s * .52, y) for s in (-1, 1) for y in (-.62, -.22, .22, .62)] + [(.86 * math.cos(q), 1.02 * math.sin(q)) for q in np.arange(24) * 2 * pi / 24]; ce = np.array(ce); d = np.linalg.norm(v[:, None, :2] - ce[None], axis=2); d.sort(1); e = d[:, 1] - d[:, 0]; k = np.clip(e / .10, 0, 1)[:, None]; v += v / np.linalg.norm(v, axis=1)[:, None] * (np.clip(e / .12, 0, 1)[:, None] ** .5) * .035; C = np.array((.10, .065, .03)) * (1 - k) + np.array((.52, .36, .14)) * k; C = np.where((d[:, 0] < .13)[:, None], (.16, .10, .05), C); o = me(v, f, sh, True, C); o.location.z = .26
    sk = noisy(mat(rough=.8), (.34, .27, .13), (.50, .41, .22), 14, .7); bk = mat((.01, .01, .01), .1, spec=.9); r = link(bpy.data.objects.new('t', None)); hd = [prim('uv_sphere', sk, True, radius=1) for _ in range(6)]
    for q, h in enumerate(hd): h.location = (0, -.80 - .085 * q, .34 + .032 * q); s = .135 if q < 5 else .175; h.scale = (s, s * 1.25, s * .95)
    ey = [prim('uv_sphere', bk, True, radius=.032, location=(s * .125, -1.33, .56)) for s in (-1, 1)]; legs = [prim('uv_sphere', sk, True, radius=1) for _ in range(4)]; bo = prim('uv_sphere', mat((.40, .30, .13), .6), True, radius=1, location=(0, 0, .27)); bo.scale = (.74, .92, .13)
    for x in [o, bo, *hd, *ey, *legs]: x.parent = r
    def walk(u):
        for k, l in enumerate(legs): s = (-1, 1)[k % 2]; y = (-.62, .66)[k // 2]; p = u + (0, pi, pi, 0)[k]; l.location = (s * .62, y - .16 * math.sin(p), .17 + .10 * max(0, math.cos(p))); l.scale = (.17, .24, .22)
    return r, legs, walk
def tracks():
    reset(sky=((.95, .80, .60), (.32, .52, .76)), sun=(5, (-1, .35, .38), (1, .78, .52))); q = noisy(mat(rough=.95), (.66, .47, .28), (.78, .59, .38), 30, .12); g = prim('grid', q, x_subdivisions=340, y_subdivisions=560, size=1); g.scale = (6, 10, 1); bpy.ops.object.transform_apply(scale=True); v = np.array([x.co for x in g.data.vertices]); v[:, 2] = [.05 * noise.noise(Vector((a * .5, b * .5, 0))) + .010 * math.sin((b * 1.0 + .35 * a + .5 * noise.noise(Vector((a, b, 2)))) * 26) for a, b in v[:, :2]]; plane(q, 200, -.06); r, legs, walk = _tort(); r.scale = (.62,) * 3; g.data.polygons.foreach_set('use_smooth', np.ones(len(g.data.polygons), bool)); H = v[:, 2].copy(); st = [H]
    def f(i):
        for k in range(4):
            u = (i + k / 4); y = 1.7 - u * .062; walk(u * .85); r.location = (0, y, .02)
            for l in legs:
                if l.location.z < .20: a, b = l.location.x * .62, y + l.location.y * .62; d = np.hypot(v[:, 0] - a, v[:, 1] - b); st[0] = np.minimum(st[0], -.055 + .9 * d ** 2 * 6) if 0 else st[0] - np.clip(1 - (d / .13) ** 2, 0, 1) * np.clip(st[0] + .07, 0, .03) + .0016 * np.exp(-((d - .16) / .025) ** 2)
        z = v.copy(); z[:, 2] = st[0]; setv(g, z); cam((1.9, y_ := 1.7 - i * .062 - 1.9, .95 + .5 * i / N), (0, y_ + 1.75 + .3 * i / N, .2), 34, 4)
    f.seq = 1; return f
# ---------- сборка
def rife():
    ex = glob.glob(L2 + '/rife/*/')[0]; t = L2 + '/ri'; os.makedirs(t, exist_ok=True); s0 = 156; F = lambda k: cv2.imread(f'{P}/render/calm/{k:04d}.png')
    for k in range(s0, s0 + N, 4):
        for a, b, c in ((k, k + 4, k + 2), (k, k + 2, k + 1), (k + 2, k + 4, k + 3)):
            p = lambda x: f'{P}/render/calm/{x:04d}.png' if (x - s0) % 4 == 0 else f'{t}/{x}.png'
            if not os.path.exists(f'{t}/{c}.png'): subprocess.run(['./rife-ncnn-vulkan', '-0', p(a), '-1', p(b), '-o', f'{t}/{c}.png', '-g', '0', '-m', 'rife-v4.6'], cwd=ex, capture_output=True)
    def f(i):
        k = s0 + i; b = s0 + i // 4 * 4; A = F(b); B = F(k) if b == k else cv2.imread(f'{t}/{k}.png'); q = lambda a: cv2.resize(a[320:320 + 960, 168:168 + 384], (384, 960)); im = Image.fromarray(np.hstack([q(A), q(B)])[..., ::-1]); d = ImageDraw.Draw(im); d.rectangle((381, 0, 387, 960), fill='white')
        for x, s in ((20, 'каждый 4-й кадр'), (404, 'остальные дорисованы')): d.text((x, 20), s, font=F_(32), fill='white', stroke_width=3, stroke_fill='black')
        return im
    return raw(f)
def esrgan():
    a = cv2.imread(P + '/render/calm/0024.png'); a = cv2.resize(a, (360, 640), interpolation=cv2.INTER_AREA)[176:326, 80:200]; cv2.imwrite(L2 + '/es.png', a)
    if not os.path.exists(L2 + '/es4.png'): subprocess.run(['./realesrgan-ncnn-vulkan', '-i', L2 + '/es.png', '-o', L2 + '/es4.png', '-n', 'realesrgan-x4plus', '-s', '4'], cwd=L2 + '/esr', capture_output=True)
    lo = cv2.resize(a, (768, 960), interpolation=cv2.INTER_LINEAR); hi = cv2.resize(cv2.imread(L2 + '/es4.png'), (768, 960), interpolation=cv2.INTER_CUBIC)
    def f(i):
        x = int(768 * (.5 - .5 * math.cos(2 * pi * i / N))); o = lo.copy(); o[:, :x] = hi[:, :x]; im = Image.fromarray(o[..., ::-1]); d = ImageDraw.Draw(im); d.rectangle((x - 3, 0, x + 3, 960), fill='white')
        if x > 200: d.text((20, 20), 'после', font=F_(40), fill='white', stroke_width=3, stroke_fill='black')
        if x < 560: d.text((670, 20), 'до', font=F_(40), fill='white', stroke_width=3, stroke_fill='black')
        return im
    return raw(f)
def beats():
    import librosa
    y, sr = librosa.load(P + '/render/mix.wav', sr=22050, mono=True) if 0 else librosa.load(glob.glob(S + '/mus/Scheming*')[0], sr=22050, duration=6); t, b = librosa.beat.beat_track(y=y, sr=sr); b = librosa.frames_to_time(b, sr=sr); b = b[b < N / 20]; print('темп', t, b, flush=True); e = np.abs(y[:int(sr * N / 20)]); e = e[:len(e) // 96 * 96].reshape(96, -1).max(1); e /= e.max(); I = [cv2.resize(cv2.imread(f'{OUT}/{n}/020.png'), (768, 960))[120:760] for n in ('ocean', 'manifold', 'osm', 'planets', 'mammoth', 'fox', 'geonodes', 'pdb')]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', glob.glob(S + '/mus/Scheming*')[0], '-t', str(N / 20), OUT + '/beats.wav'])
    def f(i):
        u = i / 20; k = int((b <= u).sum()); im, d = paper(); a = I[k % len(I)]; s = 1 + .08 * math.exp(-(u - (b[k - 1] if k else 0)) * 9); a = cv2.resize(a, None, fx=s, fy=s)[:640, :768]; im.paste(Image.fromarray(a[..., ::-1]), (0, 0))
        for j, h in enumerate(e): d.rectangle((j * 8, 800 - h * 110, j * 8 + 5, 800 + h * 110), fill=(64, 146, 224) if j / 96 * N / 20 > u else 'white')
        for q in b: x = q / (N / 20) * 768; d.rectangle((x - 2, 670, x + 2, 930), fill=(226, 220, 60))
        return im
    return raw(f)
# ---------- смешанный формат: фото -> 3D -> интерфейс
def _frame(reveal=1.):                          # каркас юрты по настоящему порядку: кереге, шанырақ, уық
    wd = noisy(mat(rough=.6), (.30, .10, .05), (.46, .17, .08), 9, .2); R, Hk, Rs, Hs = 1.55, 1.05, .36, 2.05; O = dict(kerege=[], shanyrak=[], uyk=[])
    unit = prim('cylinder', wd, True, vertices=8, radius=1, depth=1, location=(0, 0, -99))
    def rod(k, a, b, r=.014):
        a, b = Vector(a), Vector(b); o = link(bpy.data.objects.new('rod', unit.data)); o.scale = (r, r, (b - a).length); o.location = (a + b) / 2; o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); O[k].append(o); return o
    n = 44; door = lambda a: abs((a + pi / 2 + pi) % (2 * pi) - pi) < .26
    for j in range(n):
        for s in (-1, 1):
            t = [j / n * 2 * pi + s * q * .50 for q in np.linspace(0, 1, 5)]
            if any(door(a) for a in t): continue
            for q in range(4): r = R + s * .012; rod('kerege', (r * math.cos(t[q]), r * math.sin(t[q]), Hk * q / 4), (r * math.cos(t[q + 1]), r * math.sin(t[q + 1]), Hk * (q + 1) / 4))
    for j in range(56): a = j / 56 * 2 * pi; rod('uyk', (R * math.cos(a), R * math.sin(a), Hk if not door(a) else 1.12), (Rs * math.cos(a), Rs * math.sin(a), Hs), .015)
    red = mat((.42, .07, .04), .5); prim('torus', red, True, location=(0, 0, Hs + .02), major_radius=Rs, minor_radius=.045); O['shanyrak'].append(bpy.context.object)
    for k in range(3):
        for ax in (0, 1):
            pt = [((-Rs + 2 * Rs * u) if ax == 0 else (k - 1) * .09, (-Rs + 2 * Rs * u) if ax else (k - 1) * .09, Hs + .02 + .17 * math.sin(pi * u)) for u in np.linspace(0, 1, 9)]
            for a, b in zip(pt[:-1], pt[1:]): rod('shanyrak', a, b, .013)
    dr = prim('cube', red, size=1, location=(0, -R, .56)); dr.scale = (.80, .06, 1.12); O['door'] = [dr]; return O
def mix():
    reset(**STEP); ground(grass=2200, clear=0, R=16); O = _frame(); ph = cv2.imread(L2 + '/arch/2018683808.jpg'); ph = ph[50:-50, 60:-50]; from bpy_extras.object_utils import world_to_camera_view as wc; PH = 30
    felt = prim('cylinder', noisy(mat(rough=.95), (.66, .60, .50), (.80, .75, .66), 7, .5), True, vertices=64, radius=1.60, depth=1.06, location=(0, 0, .53)); fr = prim('cone', felt.data.materials[0], True, vertices=64, radius1=1.68, radius2=.42, depth=.98, location=(0, 0, 1.55)); base = {o.name: o.location.copy() for k in O for o in O[k]}
    IN = dict(door=(0, 5), kerege=(2, 16), shanyrak=(14, 22), uyk=(20, 34)); LB = [('шаңырақ', 'круг в центре купола', (0, 0, 2.2), 20, (470, 84)), ('уық', 'жерди купола', (.75, -.65, 1.60), 32, (40, 196)), ('кереге', 'складные решётки', (1.1, -1.12, .55), 12, (452, 760))]
    def f(i):
        k = max(i - PH, 0)
        for n, L in O.items():
            a, b = IN[n]
            for j, o in enumerate(L): t = sm(0, 1, (k - a - (b - a - 5) * j / max(len(L), 1)) / 5); o.hide_render = t <= 0; o.location = base[o.name] + Vector((0, 0, (1 - t) * 1.2))
        felt.hide_render = fr.hide_render = True; a = -1.15 + k / 50 * .75; cam((5.4 * math.cos(a), 5.4 * math.sin(a), 1.75), (0, 0, 1.12), 40)
    def post(fn, i):
        W, H = 576, 720; F2 = lambda s, b=600: F_(s, b)
        if i < PH:
            z = 1.0 + .16 * i / PH; s = 720 / ph.shape[0] * z; a = cv2.resize(ph, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC); x = int((a.shape[1] - W) * (.42 + .16 * i / PH)); y = (a.shape[0] - H) // 2; A = a[y:y + H, x:x + W]
        if i >= PH - 7: B = cv2.resize(cv2.imread(fn), (W, H), interpolation=cv2.INTER_CUBIC)
        if i < PH - 7: C = A
        elif i >= PH: C = B
        else: r = (i - PH + 8) / 8 * 480; yy, xx = np.mgrid[0:H, 0:W]; m = np.clip((r - np.hypot(xx - 300, yy - 380)) / 5, 0, 1)[..., None]; C = (A * (1 - m) + B * m); e = np.exp(-((np.hypot(xx - 300, yy - 380) - r) / 4) ** 2)[..., None]; C = C * (1 - e) + np.array((60, 220, 226)) * e
        im = Image.fromarray(C.clip(0, 255).astype('u1')[..., ::-1]).convert('RGB').resize((768, 960), Image.LANCZOS); d = ImageDraw.Draw(im, 'RGBA'); Y = (226, 220, 60)
        if i < PH - 7: t = min(i / 6, 1); d.rectangle((36, 806, 36 + 420 * t, 912), fill=(14, 30, 48, 225)); t > .9 and (d.text((58, 812), 'Казахи у юрты', font=F2(40), fill='white'), d.text((58, 864), 'фото Сергея Борисова, 1911', font=F2(24, 400), fill=(190, 208, 226)))
        k = i - PH
        for n, s, P3, t0, (x, y) in LB:
            t = min(max((k - t0) / 5, 0), 1)
            if t <= 0: continue
            q = wc(D.sc, D.sc.camera, Vector(P3)); u, v = q.x * 768, (1 - q.y) * 960; ex, ey = x + 130, y + 88 if y < v else y; d.line((u, v, u + (ex - u) * t, v + (ey - v) * t), fill=Y, width=4); d.ellipse((u - 9, v - 9, u + 9, v + 9), fill=Y)
            if t > .8: d.rectangle((x, y, x + 268, y + 88), fill=(14, 30, 48, 232)); d.rectangle((x, y, x + 6, y + 88), fill=Y); d.text((x + 22, y + 4), n, font=F2(38), fill='white'); d.text((x + 22, y + 52), s, font=F2(23, 400), fill=(190, 208, 226))
        return np.array(im.resize((W, H), Image.LANCZOS))[..., ::-1]
    f.post = post; f.png = 1; f.n = 92; f.skip = PH - 7; return f
def archive():
    I = [(cv2.imread(f'{L2}/arch/{n}.jpg')[50:-50, 60:-60], t, c) for n, t, c in (('2018683807', 'Охотник с беркутом', .45), ('2018683809', 'В казахской юрте', .55), ('2018683810', 'Невеста в свадебном наряде', .30), ('2018683806', 'Казах на верблюде', .58))]
    def f(i):
        u = i / 72 * len(I); k = min(int(u), len(I) - 1); a, t, c = I[k]; z = 1.02 + .12 * (u - k); s = 960 / a.shape[0] * z; a = cv2.resize(a, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC); x = int(np.clip(a.shape[1] * c - 384, 0, a.shape[1] - 768)); y = (a.shape[0] - 960) // 2; im = Image.fromarray(a[y:y + 960, x:x + 768, ::-1]); d = ImageDraw.Draw(im, 'RGBA'); w_ = F_(40).getlength(t) + 50; d.rectangle((36, 806, 36 + w_ * min((u - k) * 6, 1), 912), fill=(14, 30, 48, 225))
        if (u - k) * 6 > .95: d.text((58, 812), t, font=F_(40), fill='white'); d.text((58, 864), '1911 год', font=F_(24, 400), fill=(190, 208, 226))
        return im
    f.n = 72; return raw(f)
ALL = {k: globals()[k] for k in 'shakify drone vertigo mblur colmap scenedetect inat gbif colormatch rigify face herd springs turing lineart sky erosion tracks rife esrgan beats mix archive'.split()}
if __name__ == '__main__':
    names = list(ALL) if sys.argv[1] == 'all' else sys.argv[1].split(','); T = int(sys.argv[sys.argv.index('--test') + 1]) if '--test' in sys.argv else None
    for n in names:
        try:
            t0 = time.time(); D.rng = globals()['rng']; s = ALL[n](); sc = getattr(D, 'sc', None); d = f'{OUT}/{n}'; os.makedirs(d, exist_ok=True); seq = getattr(s, 'seq', 0)
            for i in range(getattr(s, 'n', N) if T is None else T + 1):
                if T is not None and i != T and not seq: continue
                fn = f'{d}/{i:03d}.png' if T is None else f'{OUT}/t_{n}.png'; r = s(i)
                if (T is not None and i != T) or (T is None and os.path.exists(fn)): continue
                if hasattr(s, 'post') and i < getattr(s, 'skip', 0): cv2.imwrite(fn, s.post(None, i)); continue
                if hasattr(s, 'raw'): r.resize((384, 480) if 0 else (576, 720), Image.LANCZOS).save(fn); continue
                D.sc.render.filepath = fn if not hasattr(s, 'post') else f'{L2}/{n}_{i}.' + ('png' if hasattr(s, 'png') else 'exr'); bpy.ops.render.render(write_still=True)
                if hasattr(s, 'post'): cv2.imwrite(fn, s.post(D.sc.render.filepath, i)); os.remove(D.sc.render.filepath)
            print('OK', n, round(time.time() - t0, 1), flush=True)
        except Exception as e:
            import traceback; print('FAIL', n, repr(e)[:260], [l.strip()[:110] for l in traceback.format_exc().strip().split('\n') if 'line' in l][-2:], flush=True)
