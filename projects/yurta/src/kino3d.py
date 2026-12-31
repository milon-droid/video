"""Киношный вид (KINO=1): подключается из film.py. Свет, дымка, глубина, грязь, несколько камер на план; цвет плёнки — cvet_kino() на готовый кадр."""
_ks, _kn, _kc = sky, sun, cam
VID = dict(s=0, tint=None)
def sky(name, k=.62, rot=75, clamp=6, tint=(1, 1, 1)):                              # синее открыточное небо → тяжёлые облака
    if 'kloof' in name: name, k, tint, VID['day'] = 'overcast_soil_puresky' + name[name.index('puresky') + 7:], k * .85, (.86, .94, 1.06), True
    return _ks(name, k, rot, clamp, tint)
def sun(az, el, e, col=(1, .76, .5), ang=.012):                                     # днём солнце низкое, тёплое, сбоку
    if VID.get('day') and el > 16 and e > 2: el, e, col, ang = 13 + (el - 16) * .25, e * 1.15, (1, .72, .44), .02
    return _kn(az, el, e, col, ang)
# план@камера@от@до — тот же план другой камерой и только кусок действия: s2@b@.4@.7
RAK = dict(b=(.50, 36, -.35, (0, 0, -.1), 1.2), c=(1.10, -28, 1.3, (0, 0, 0), 1.), d=(.72, -40, -1.1, (0, 0, .35), .85), e=(.36, 8, .1, (0, 0, 0), 1.35))   # крупно сбоку, сверху с другой стороны, снизу, деталь
def rakurs(n): q = n.split('@'); NOW[1] = [(9, *RAK[q[1]])] if len(q) > 1 and q[1] in RAK else None; NOW[2:] = [float(x) for x in (q[2:4] if len(q) > 3 else (0, 1))]; return q[0]
def cam(p, t, lens=30, f=None, dist=None, roll=0):
    P, T = Vector(p), Vector(t); d = (P - T).length
    if NOW[1]:
        i, (_, k, a, dz, sh, lk) = next((i, r) for i, r in enumerate(NOW[1]) if NOW[0] < r[0]); v = (P - T) * k; a = math.radians(a); v = Vector((v.x * math.cos(a) - v.y * math.sin(a), v.x * math.sin(a) + v.y * math.cos(a), v.z)); T = T + Vector(sh); P = T + v + Vector((0, 0, dz)); P.z = max(P.z, (Vector(p).z - 1.2) if Vector(p).z > 1.4 else .35); lens *= lk; d = (P - T).length
    q = NOW[0] * 7; P = P + Vector((math.sin(q * 1.3) + .5 * math.sin(q * 3.1), math.cos(q * 1.1), .7 * math.sin(q * 1.7))) * min(d, 40) * .0016                     # живая рука
    return _kc(P, T, lens, f or max(.55, min(1.8, 11 / max(d, 1))) , dist or d, roll)
NOW = [0., None, 0., 1.]
def kino_mat(hz=None):                                                             # всем материалам: грязь, неровный блеск, дымка вдали
    hz = hz or globals().get('HZ') or (.42, .46, .50)
    for m in {s.material for o in sc.objects if o.type in ('MESH', 'CURVE') for s in o.material_slots if s.material}:
        if not m.node_tree or m.get('kino'): continue
        m['kino'] = 1; T = m.node_tree; N, L = T.nodes, T.links; b = next((n for n in N if n.type == 'BSDF_PRINCIPLED'), None)
        if not b: continue
        tc = N.new('ShaderNodeNewGeometry'); g = N.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 1.1; g.inputs['Detail'].default_value = 9; g.inputs['Roughness'].default_value = .68; oc = N.new('ShaderNodeTexCoord'); L.new(oc.outputs['Object'], g.inputs['Vector'])
        r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .36; r.inputs[2].default_value = .60; r.inputs[3].default_value = .46; r.inputs[4].default_value = 1.; L.new(g.outputs[0], r.inputs[0])
        i = b.inputs['Base Color']; hs = N.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = .78
        if i.links: L.new(i.links[0].from_socket, hs.inputs['Color'])
        else: hs.inputs['Color'].default_value = i.default_value
        v = N.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY'; L.new(hs.outputs[0], v.inputs[0]); L.new(r.outputs[0], v.inputs[1]); L.new(v.outputs[0], i)
        q = b.inputs['Roughness']; a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.use_clamp = True; a.inputs[1].default_value = -.30; L.new(r.outputs[0], a.inputs[0])
        if q.links: ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; ad.inputs[1].default_value = .26; L.new(q.links[0].from_socket, ad.inputs[0]); L.new(ad.outputs[0], a.inputs[2])
        else: a.inputs[2].default_value = q.default_value + .26
        L.new(a.outputs[0], q)
        if not any(n.type == 'CAMERA' for n in N) and VID.get('day'): hazy(m, hz, 25, 900, .7)
def cvet_kino(f, i):                                                               # плёнка: тени в синеву, света в тепло, свечение, виньетка, зерно
    from PIL import Image, ImageFilter
    im = Image.open(f).convert('RGB'); a = np.asarray(im, np.float32) / 255; h, w = a.shape[:2]; l = a.mean(2, keepdims=True)
    br = Image.fromarray((np.clip((a - .72) / .28, 0, 1) * 255).astype('uint8')); g = sum(np.asarray(br.filter(ImageFilter.GaussianBlur(w * s)), np.float32) / 255 for s in (.012, .05)) / 2; a = 1 - (1 - a) * (1 - g * np.array([.50, .38, .26]))
    l = a @ np.array([.3, .59, .11], np.float32); l = l[..., None]; sv = bool(os.environ.get('SVET')); a = l + (a - l) * (1.04 if sv else .84); a = a + (1 - l) ** 3 * np.array([-.012, .004, .022]) + l ** 2 * np.array([.030, .006, -.034])
    a = np.clip(a, 0, 1); a = a * (1 - .30) + .30 * (a * a * (3 - 2 * a)); y, x = np.mgrid[0:h, 0:w]; r = ((x / w - .5) ** 2 * 1.1 + (y / h - .5) ** 2 * .9); a = a * (1 - (.34 if sv else .62) * np.clip(r - .08, 0, 1))[..., None]
    n = np.random.default_rng(i).normal(0, 1, (h, w)).astype(np.float32); a = a + (n * .013)[..., None] * (1 - a * .6); Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).save(f, compress_level=3)
