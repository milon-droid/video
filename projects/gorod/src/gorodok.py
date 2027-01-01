# Город: ЖК из пяти домов подковой, двор, пальмы, дорога. Подменяет Алматы во всех сценах башни
_DOM = {}
def dom_me(i=0, et=3):                                                         # секция дома: модель (CC BY) этажами друг на друга, одной сеткой; высота секции 10 м
    k = (i, et)
    if k not in _DOM:
        if 'src' not in _DOM:
            L = _imp('dom'); P = [o for o in L if o.type == 'MESH']; no = ('Grass', 'Paving', 'underground', 'Stone', 'HedgeG', 'ModernL', 'Light'); D = []
            for o in P:
                if o.name.startswith(no): continue
                me = o.data.copy(); me.transform(o.matrix_world); D.append((o.name, me))
            for o in L: bpy.data.objects.remove(o)
            _DOM['src'] = D
        Q = []
        for e in range(et):
            for n, me in _DOM['src']:
                if n.startswith('Railing') and e < et - 1 or n.startswith('Door') and e: continue
                if n.startswith('MainBuiding_White'): me = me.copy(); w = mt(f'sten{i}', ((.80, .74, .64), (.74, .56, .40), (.86, .82, .74), (.66, .44, .30), (.78, .68, .54))[i % 5], .85, 0, 0, .15, 3, .01); me.materials.clear(); me.materials.append(w)
                o = link(bpy.data.objects.new('q', me)); o.location = (0, -5, 10 * e); Q.append(o)
        bpy.context.view_layer.update(); m = slit(Q); [bpy.data.objects.remove(o) for o in Q]; _DOM[k] = m
    return _DOM[k]
DUG = [(a, i) for i, a in enumerate((8, 49, 90, 131, 172))]                    # углы домов вокруг двора
def dom_(i, r, et=3, a=None):                                                  # один дом: две секции в ряд, фасадом во двор
    a = math.radians(DUG[i][0] if a is None else a); e = link(bpy.data.objects.new('DOM', None)); s = 1.12
    for k in (-1, 1): o = link(bpy.data.objects.new('dm', dom_me(i, et + (1 if (i + k) % 3 == 0 else 0)))); o.parent = e; o.location = (k * 10.0, 0, 0)
    e.scale = (s * 1.25, s * 1.25, s); e.rotation_euler = (0, 0, a - pi / 2); e['a'] = a; stav(e, r); return e
def stav(e, r): a = e['a']; e.location = (CEN[0] + r * math.cos(a), CEN[1] + r * math.sin(a) * .92, 0)
def palmy(L, seed=1): R = RND(seed); return [glb1('palma', x, y, h * R.uniform(.85, 1.15), R.uniform(0, 6.3)) for x, y, h in L]
def gazon(x0, y0, x1, y1, z=.06): g = bpy.data.materials.get('gzn') or gmat('gzn', 'leafy_grass', (.045, .085, .018), (.10, .15, .035), .25); return mesh('gaz', [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], g, False)
def krug(x, y, r0, r1, m, z=.07, a0=0, a1=2 * pi, n=96): V = [(x + q * math.cos(a), y + q * math.sin(a), z) for a in np.linspace(a0, a1, n + 1) for q in (r0, r1)]; return mesh('kr', V, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], m, False)
def plitka(): return bpy.data.materials.get('plt') or mt('plt', (.50, .41, .31), .85, 0, 0, .4, 4, .02)
def skam(x, y, rz): br = worn('skb', (.42, .28, .15), rnd=.2); st = mt('sks', (.05, .05, .06), .5, 0, .6); b0 = set(sc.objects); [cu((0, -.2 + i * .14, .46), (1.9, .11, .05), br) for i in range(4)]; [cu((0, .30, .62 + i * .15), (1.9, .05, .11), br) for i in range(3)]; [cu((s * .8, .05, .23), (.07, .6, .46), st) for s in (-1, 1)]; e = empt(set(sc.objects) - b0, 'SK'); e.location = (x, y, .07); e.rotation_euler = (0, 0, rz); return e
def dvor_mal(pl=True):                                                         # маленький двор до башни: газоны, дорожки, пальмы, скамейки, фонтан-колодец
    x, y = CEN; pk = plitka(); krug(x, y + 4, 0.01, 46, pk, .05); g = []; zl = bpy.data.materials.get('gzn') or gmat('gzn', 'leafy_grass', (.045, .085, .018), (.10, .15, .035), .25)
    for k in range(6): a = k * pi / 3; krug(x, y + 4, 17, 42, zl, .09, a + .10, a + pi / 3 - .10, 24)
    L = [(x + r * math.cos(a), y + 4 + r * math.sin(a), h) for k in range(6) for a, r, h in ((k * pi / 3 + .32, 26, 9), (k * pi / 3 + .74, 37, 11), (k * pi / 3 + .52, 32, 8))]
    P = palmy(L) if pl else []; [skam(x + 15 * math.cos(a), y + 4 + 15 * math.sin(a), a + pi / 2 + pi) for a in np.linspace(0, 2 * pi, 7)[:-1] + .5]; return P
def doroga(): a = asf('asp', .9); cu((CEN[0] - 90, CEN[1] - 830, .02), (9, 1500, .06), a); cu((CEN[0] - 10, CEN[1] - 84, .025), (260, 9, .06), a); w = mt('raz', (.8, .8, .75), .7); [cu((CEN[0] - 90, CEN[1] - 90 - i * 10, .062), (.16, 3.6, .012), w) for i in range(140)]
def mir_(el=33, az=-142, dune=.5, **k): svet_pu(el, az, .70, **k); zemlya(dune=dune)
RD = [152.]                                                                    # радиус двора с башней
class Pusto:                                                                   # вместо потока машин
    c = []
    def at(s, T): pass
    def remove(s, q): pass
def kvartal(r=None, palm=True, etazh_=3, dv=True):
    r = r or RD[0]; D = [dom_(i, r, etazh_) for i in range(5)]; doroga(); pk = plitka()
    if dv:                                                                     # большой двор: плитка под башней, газоны и пальмы по краю
        x, y = CEN; c_, s_ = math.cos(RZ), math.sin(RZ); mesh('plo', [(*pered(a * 84, b_ * 84)[:2], .05) for a, b_ in SGN], [(0, 1, 2, 3)], pk, False); zl = bpy.data.materials.get('gzn') or gmat('gzn', 'leafy_grass', (.045, .085, .018), (.10, .15, .035), .25)
        for k in range(9): a = math.radians(-6 + k * 21.3); krug(x, y, 96, 122, zl, .08, a, a + .30, 12)
        palm and palmy([(x + q * math.cos(a), y + q * math.sin(a) * .95, h) for k in range(9) for a, q, h in ((math.radians(-6 + k * 21.3) + .07, 103, 10), (math.radians(-6 + k * 21.3) + .22, 114, 12))] + [(x + sx * (100 + 9 * (i % 2)), y - 20 - i * 15, 10) for sx in (-1, 1) for i in range(4)])
        [skam(*pered(sx * 74, yy)[:2], RZ - sx * pi / 2) for sx in (-1, 1) for yy in (-50, -20, 20, 50)]
    return D
def city(): zemlya(); kvartal()
def svet_al(el=33, az=-142): svet_pu(el, az, .70)
def almata(c=CEN, r=430, gap=(9, 30), v=9., mon=True, el=33, az=-142): svet_pu(el, az, .70); city(); return Pusto()
@shot
def probe3():
    almata(); Bsh(zhelezo())
    def st(t): cam((CEN[0] - 260, CEN[1] - 420, 120), (CEN[0], CEN[1] + 20, 105), 20)
    return st, .4
@shot
def probe4():
    mir_(); kvartal(88, dv=False); dvor_mal()
    def st(t): cam((CEN[0] - 60, CEN[1] - 170, 75), (CEN[0], CEN[1] + 20, 12), 24)
    return st, .4
@shot
def probe5():
    mir_(); kvartal(88, dv=False); dvor_mal()
    def st(t): cam((CEN[0] - 14, CEN[1] - 50, 3), (CEN[0], CEN[1] + 50, 14), 20)
    return st, .4

def bolshoy_kran(x, y, h, rz, gruz=None, top=0):                               # кран из одной сетки: крюк ищем по точкам стрелы
    e = glb('kran', x, y, h, rz, z=0); bpy.context.view_layer.update(); P = np.concatenate([np.array([tuple(o.matrix_world @ v.co) for v in o.data.vertices]) for o in e.children_recursive if o.type == 'MESH']); ax = P[P[:, 2] < h * .3].mean(0); d = np.hypot(P[:, 0] - ax[0], P[:, 1] - ax[1]); Q = P[d > d.max() * .5]; k = Q[Q[:, 2].argmin()]
    if gruz: gruz.location = (k[0], k[1], k[2] - top - h * .012); tros((k[0], k[1], k[2]), (k[0], k[1], k[2] - h * .02), .25)
    return e
