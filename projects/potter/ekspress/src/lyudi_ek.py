# Люди XX века: Гарри, горожане в костюмах, рабочие в рубахах и кепках (вместо средневековых из «Гайара»)
_kr = "'peas': .09, 'svyash': 1.45, 'garri': .57, 'delets': .13, 'delets_k': .13, 'luis_k': .55,"
_tors = "    D = np.array(D)\n    if kind in ('garri', 'delets', 'delets_k', 'luis_k'): _t = {'garri': .27, 'luis_k': .275}.get(kind, .228); D[[4, 8]] = np.where((np.abs(P[:, 0]) < _t) & (P[:, 2] < 1.16), 9, D[[4, 8]])\n"   # полы рубахи не тянутся за кистью
exec(_l.replace("    D = np.array(D)\n", _tors, 1).replace("'peas': .09,", _kr).replace("'samred', 'samblk'", "'svyash', 'samred', 'samblk'", 1).replace("or kind not in ('robe', 'muzh')", "or kind not in ('robe', 'muzh') and not any(q in m.name for q in ('lico', 'Skin', 'Eyes', 'kepka'))"))
JT['svyash'] = dict(sh=(.19, 1.44), el=(.42, 1.43), wr=(.62, 1.42), hd=(.70, 1.42)); JT['garri'] = dict(sh=(.17, 1.43), el=(.31, 1.21), wr=(.43, 1.03), hd=(.49, .94)); JT['delets'] = JT['delets_k'] = dict(sh=(.19, 1.43), el=(.225, 1.19), wr=(.255, .92), hd=(.27, .83)); JT['luis_k'] = dict(sh=(.18, 1.42), el=(.30, 1.17), wr=(.41, .98), hd=(.46, .89))
KOST = [(.30, .25, .20), (.13, .13, .15), (.45, .44, .42), (.20, .24, .32), (.36, .27, .18), (.22, .21, .19)]
ODE = [('delets', KOST[1]), ('delets_k', KOST[0]), ('delets', KOST[2]), ('delets_k', KOST[4]), ('garri', (1, 1, 1)), ('delets', KOST[3]), ('luis_k', (.50, .42, .34)), ('delets_k', KOST[5])]
def Ch(i, *a, **k): kd, tn = ODE[i % len(ODE)]; return Man(kd, *a[:4], tn, *a[4:], **k)
RAB = [('luis_k', (.62, .55, .45)), ('delets_k', KOST[0]), ('luis_k', (.42, .46, .55)), ('delets_k', KOST[5]), ('luis_k', (.50, .38, .28))]
def brig(P, seed=1, T0=4.):                                                       # рабочие: kir — кирка, mol — молот, sto — стоит, idi — идёт, beg — бежит
    R = random.Random(seed); E = []
    for i, (d, x, y, z, rz) in enumerate(P): kd, tn = RAB[(i + seed) % len(RAB)]; m = Man(kd, x, y, z, rz, tn); d == 'kir' and m.hold(pick(), 1); d == 'mol' and m.hold(molot(), 1); E.append((m, d, x, y, z, rz, R.random()))
    def go(t):
        for m, d, x, y, z, rz, p in E:
            u = t * T0 * .8 + p
            if d == 'idi': m.pose(**walkp(u, .5)); s = t * T0 * 1.2; m.at(x + math.sin(rz) * s, y - math.cos(rz) * s, z)
            elif d == 'beg': m.pose(**{**walkp(u * 2.1, .95), 'lean': .28}); s = t * T0 * 3.4; m.at(x + math.sin(rz) * s, y - math.cos(rz) * s, z)
            else: m.pose(**(digp(u) if d == 'kir' else karp(u) if d == 'mol' else dict(sh=(.2, .5), el=(.5, 1.0), lean=.03 * math.sin(u * 4))))
    go.E = E; return go
