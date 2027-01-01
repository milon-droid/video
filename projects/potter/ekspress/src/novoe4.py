# Четвёртая партия (отзыв №50): часовая башня отдельной стройкой — кладка, колокольня-обманка, гостиная под часами, упавшие часы
@shot
def bash():                                                                        # башня растёт ряд за рядом, камера поднимается вместе с кладкой
    day(1.0, -118, 34); ulitsa(.1); doma_rya(); S0 = pankras(); [vid(q, False) for n, q in S0 if n in ('cb', 'cs', 't0', 't1', 't2', 't3', 'zb')]; x, y, w = 39.5, 3., 11.; S_ = []; F = y - w / 2
    def sl(f): b = MB2(); f(b); S_.append(('q', b.done('bs')))
    Z = [0, 2.6, 5.2, 8., 11., 13.6, 16.4, 19.8, 23.2, 26.6, 30.0, 33.6]
    for i, (z, z1) in enumerate(zip(Z, Z[1:])):
        def f(b, i=i, z=z, h=z1 - z):
            k = .0 if z < 19 else .8; b.box('krp', (x, y, z + h / 2), (w - k, w - k, h)); i % 2 and b.box('kamb', (x, y, z + h - .16), (w - k + .4, w - k + .4, .32)); [b.box('krp', (x + sx * (w / 2 - .5), F - .15, z + h / 2), (1.3, 1.1, h)) for sx in (-1, 1)]
            if h > 2.5: [okno(b, x + s * 1.9, z + .35, 1.5, h - .8, F + k / 2, fr=.2) for s in (-1, 1)]; [okno(b, 0, 0, 1.5, h - .8, ax=lambda u, v, q, s=s: (x - w / 2 + k / 2 - v, y + s * 2 - u, z + .35 + q), fr=.2) for s in (-1, 1)]
        sl(f)
    def ch(b): b.box('krp', (x, y, 38.6), (w - .8, w - .8, 10)); b.box('kamb', (x, y, 43.6), (w - .2, w - .2, .5)); b.box('kamb', (x, y, 33.8), (w - .2, w - .2, .4))
    sl(ch); sl(lambda b: (chasy(b, x, F + .4, 39., 3.3), chasy(b, x - w / 2 + .4, y, 39., 3.3, -pi / 2)))
    def sp(b): shpil(b, x, y, 44., w - 1.6, 19); [(b.box('krp', (x + sx * (w / 2 - .9), y + sy * (w / 2 - .9), 45.4), (1.9, 1.9, 5)), shpil(b, x + sx * (w / 2 - .9), y + sy * (w / 2 - .9), 47.8, 2.1, 6.5)) for sx in (-1, 1) for sy in (-1, 1)]
    sl(sp); ZV = Z[1:] + [43.6, 43.6, 50]; n = len(S_); A, B = .0, .80; go = sloi(S_, A, B); dk = DOSK(); ver = mm('ver', lambda: _mat('ver', .9, (.34, .25, .14))[0])
    L = [[rod((x + sx * 7.2, y + sy * 7.2, z), (x + sx * 7.2, y + sy * 7.2, z + 3.4), .11, dk) for sx in (-1, 1) for sy in (-1, 1)] + [rod((x - 7.4, y + sy * 7.2, z), (x + 7.4, y + sy * 7.2, z), .08, dk) for sy in (-1, 1)] + [rod((x + sx * 7.2, y - 7.4, z), (x + sx * 7.2, y + 7.4, z), .08, dk) for sx in (-1, 1)] + [bxx((x, y - 6.5, z), (14.6, 1.3, .09), dk), bxx((x - 6.5, y, z), (1.3, 14.6, .09), dk)] for z in np.arange(3., 44, 3.4)]
    KR = group(lambda: [rod((0, 0, 0), (0, 0, 9), .20, dk), rod((0, 0, 8.4), (-7.5, -4.5, 10.5), .14, dk), rod((0, 0, 3), (-4.4, -2.6, 9.5), .09, dk), rod((-7.5, -4.5, 10.5), (-7.5, -4.5, 3.0), .035, ver), bxx((-7.5, -4.5, 2.6), (1.5, .9, .8), MT['kamb'])]); M = brig([('mol', 36.6, -3.3, 0, 2.9), ('sto', 41.6, -3.4, 0, -2.6), ('mol', 33.2, .6, 0, 1.7)], 4)
    def step(t):
        go(t); k = (t - A) / (B - A) * n; z = float(np.interp(k, range(n + 1), [0] + ZV)); zl = min(z, 42.); [vid(q, zq < zl + 2.2 and t < .90) for zq, q in zip(np.arange(3., 44, 3.4), L)]; KR.location = (x + 1, y + 1, max(0, z - .5)); [setattr(o, 'hide_render', t > .76) for o in KR.children_recursive]; M(t)
        zp = 3.09 + 3.4 * max(0, math.floor((zl - 1.2 - 3.) / 3.4)) if zl > 4 else .1
        for m, d, mx, my, mz, rz, p in M.E: m.at(mx, my, zp)
        e = ss(t, .0, .95); zc = 2.2 + 41 * e; cam9((x - 23 - 9 * e, -33 - 11 * e, zc), (x - 1.5, y, z * .62 + 5 + 9 * e), 25 - 2 * e)
    return step, .3
@shot
def kolok():                                                                       # зал под часами: сначала пустая «колокольня» с жалюзи, потом гостиная
    globals()['HZ'] = (.05, .05, .06); sky('kloofendal_48d_partly_cloudy_puresky', .35, 60, 6); sun(-38, 24, 12, (1, .80, .55)); MT['krk'] = mm('krk', lambda: img('krk', 'red_brick_03', .42, (.90, .70, .60), .25, bump=.8)); MT['belk'] = mm('belk', lambda: _mat('belk', .85, (.74, .71, .65))[0]); MT['plk_'] = mm('plkk', lambda: img('plkk', 'dark_wooden_planks', .5, (1.3, .95, .68), .2, bump=.4)); dk = DOSK(); b = MB2(); w = 4.6
    b.box('plk_', (0, 0, -.1), (9.6, 9.6, .2)); b.box('krk', (0, w + .3, 5), (9.8, .6, 10)); b.box('krk', (-w - .3, 0, 5), (.6, 9.8, 10)); b.box('plk_', (0, 0, 10.1), (9.8, 9.8, .2)); b.done('kl'); stz = mm('stkl', lambda: emi('stkl', (.72, .84, 1.), 2.4))
    for s in (-1, 1):                                                              # высокие стрельчатые проёмы: свет с улицы
        for ax in (0, 1):
            P = lambda u, z, d: (s * 2.0 + u, w - .02 - d, z) if ax == 0 else (-w + .02 + d, s * 2.0 + u, z); V = [P(u, z, 0) for u, z in ((-.85, 2.6), (.85, 2.6), (.85, 6.6), (.5, 7.5), (0, 8.0), (-.5, 7.5), (-.85, 6.6))]; mesh('pr', V, [tuple(range(7))], stz, False); [rod(P(u, 2.6, .05), P(u, 6.7, .05), .07, MT['belk']) for u in (-.85, .85, 0)]; [rod(P(a, c, .05), P(a1, c1, .05), .07, MT['belk']) for (a, c), (a1, c1) in zip(((-.85, 6.6), (-.5, 7.5), (0, 8.), (.5, 7.5)), ((-.5, 7.5), (0, 8.), (.5, 7.5), (.85, 6.6)))]
    ZH = [bxx((s * 2.0, w - .16, z), (1.75, .05, .34), dk) if ax == 0 else bxx((-w + .16, s * 2.0, z), (.05, 1.75, .34), dk) for ax in (0, 1) for s in (-1, 1) for z in np.arange(2.8, 7.6, .46)]; [setattr(o, 'rotation_euler', (.7, 0, 0) if o.location.y > 4 else (0, -.7, 0)) for o in ZH]
    [rod((-4.6, y, 8.6), (4.6, y, 8.6), .20, dk) for y in (-2.4, 0, 2.4)]; [rod((s * 4.4, 0, 6.2), (s * 1.6, 0, 8.6), .14, dk) for s in (-1, 1)]; KT = [rod((0, 0, 8.6), (0, 0, 7.5), .05, CHER()), rod((-.5, 0, 7.5), (.5, 0, 7.5), .06, CHER())]           # крюк для колокола есть, колокола нет
    def gost_():
        M = MB2(); MT['kov'] = mm('kov', lambda: _mat('kov', .95, (.42, .09, .06))[0]); MT['kov2'] = mm('kov2', lambda: _mat('kov2', .95, (.70, .52, .24))[0]); MT['div'] = mm('div', lambda: _mat('div', .8, (.16, .22, .30))[0]); MT['lak'] = mm('lak', lambda: krm('lak', (.012, .011, .012), .12, .3)); MT['bel_2'] = mm('bl2', lambda: _mat('bl2', .5, (.85, .82, .75))[0])
        M.box('kov2', (-.2, .2, .015), (6.0, 5.0, .03)); M.box('kov', (-.2, .2, .03), (5.5, 4.5, .04)); M.box('div', (2.7, .9, .45), (1.1, 3.0, .5)); M.box('div', (3.2, .9, .85), (.3, 3.0, .9)); [M.box('div', (2.7, .9 + s * 1.5, .62), (1.1, .25, .6)) for s in (-1, 1)]; R = random.Random(3)
        M.box('lak', (-2.3, 1.9, .95), (1.5, 2.1, .32)); M.box('lak', (-2.3, .75, .86), (1.5, .35, .10)); M.box('bel_2', (-2.3, .72, .92), (1.35, .22, .03)); [M.box('lak', (-2.3 + sx * .6, 1.9 + sy * .9, .4), (.1, .1, .8)) for sx in (-1, 1) for sy in (-1, 1)]; M.box('lak', (-2.3, 0, .48), (.7, .4, .08)); [M.box('lak', (-2.3 + s * .3, 0, .22), (.06, .3, .44)) for s in (-1, 1)]
        for k in range(5):                                                         # полки с книгами по задней стене
            M.box('plk_', (0, w - .3, .15 + .46 * k), (8.6, .34, .05)); x = -4.2
            while x < 4.2: d = R.uniform(.05, .12); h = R.uniform(.26, .38); c = R.choice((0, 1, 2, 3)); M.box(('kov', 'div', 'kov2', 'belk')[c], (x, w - .34, .18 + .46 * k + h / 2), (d, .24, h)); x += d + (.01 if R.random() < .9 else .3)
        o = list(M.done('go')); o += [bxx((-2.3, 2.3, 1.55), (1.5, 1.3, .05), MT['lak'])]; o[-1].rotation_euler = (-.55, 0, 0); ab = emi('abk', (1, .62, .28), 5); o += [rod((3.6, 3.2, 0), (3.6, 3.2, 1.6), .03, CHER()), rod((3.6, 3.2, 1.6), (3.6, 3.2, 1.95), .22, ab)]; o += [rod((1.6, -.6, 3.5), (1.6, -.6, 8.6), .015, CHER())] + [(lambda a: rod((1.6 + .8 * math.cos(a), -.6 + .8 * math.sin(a), 3.45), (1.6 + .8 * math.cos(a), -.6 + .8 * math.sin(a), 3.75), .05, ab))(i * pi / 4) for i in range(8)] + [(lambda a: rod((1.6, -.6, 3.7), (1.6 + .8 * math.cos(a), -.6 + .8 * math.sin(a), 3.45), .025, CHER()))(i * pi / 4) for i in range(8)]; return o
    G_ = gost_(); gl_ = lamp((1.6, -.6, 3.3), 0, (1, .70, .40), .5); g2 = lamp((3.2, 2.8, 1.9), 0, (1, .66, .36), .25); lamp((2.5, -5.5, 6.5), 260, (.80, .88, 1), 1.2); ch = [Ch(2, -2.3, -.15, 0, pi, .98), Ch(5, 1.1, .2, 0, 1.9, .96)]; PY = tuman(5, (-4, 4, -3, 4), .05) if False else None
    def step(t):
        k = t >= .5; [vid([o], not k) for o in ZH]; vid(KT, not k); vid(G_, k); gl_.data.energy = 420 * k; g2.data.energy = 90 * k
        for i, m in enumerate(ch): m.pose(sh=(1.0 + .08 * math.sin(t * 30 + i), 1.0 + .08 * math.cos(t * 26)) if i == 0 else (.3, .5), el=(.6, .6), lean=.05)
        for m in ch:
            g = getattr(m, 'g', None) or getattr(m, 'o', None)
            if g is not None: vid([g] + list(g.children_recursive), k)
        if not k: u = t / .5; cam9((3.2 - .8 * u, -6.4 + 1.0 * u, 1.6 + 2.2 * u), (-.9, 1.2, 5.6 + .9 * u), 17)
        else: u = (t - .5) / .5; cam9((3.9 - 1.6 * u, -6.9 + .9 * u, 4.9 - 2.6 * u), (-.6, 1.6, 2.9 - .5 * u), 17)
    return step, .55
@shot
def chasv():                                                                       # большие часы в зале вокзала: опускают на верёвках, верёвка рвётся, вдребезги
    D, P_, sh, N = zal_(6); relsy(lambda s: (4.5, s, 0, pi / 2), -6, 26, .72, False); relsy(lambda s: (-14.5, s, 0, pi / 2), -6, 26, .72, False); MT['krp'], MT['kamb'], MT['stek'] = KRPM(), KAMB(), STEK(); b = MB2(); b.box('krp', (-1, 29, 9), (74, 1.2, 18.6)); [b.box('kamb', (-1, 28.3, z), (74, .3, .35)) for z in (6.6, 12.6, 18.3)]; [okno(b, x, z, 2.6, h, 28.4, fr=.26) for x in range(-34, 36, 5) for z, h in ((1.2, 4.8), (7.4, 4.6), (13.4, 4.2))]; b.done('ten'); [setattr(vagon(1.5)[0], 'location', (4.5, y, .05)) for y in (2, 17)]; [setattr(vagon(1.5)[0], 'location', (-14.5, y, .05)) for y in (17,)]; lyudi_perron(3, 8); R = random.Random(4); Y = 17.; X = -6.; r = 2.9; sl_ = mm('slon', lambda: _mat('slon', .45, (.86, .83, .74))[0]); ch_ = CHER(); zo = ZOLO(); O = []; VR = mm('vrv', lambda: _mat('vrv', .9, (.45, .34, .20))[0])
    def kus(pts, m, d=.10):                                                        # осколок: плоский многоугольник с толщиной
        cx, cz = (sum(p[i] for p in pts) / len(pts) for i in (0, 1)); n = len(pts); V = [(x - cx, -d / 2, z - cz) for x, z in pts] + [(x - cx, d / 2, z - cz) for x, z in pts]; o = mesh('os', V, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)], m, False); O.append((o, cx, cz)); return o
    pol = lambda q, a: (q * math.sin(a), q * math.cos(a)); RR = (.0, .85, 1.62, 2.28, r)
    for j in range(4):
        n = (6, 12, 24, 24)[j]
        for i in range(n): a0, a1 = 2 * pi * i / n, 2 * pi * (i + 1) / n; q = [pol(RR[j + 1], a0 + (a1 - a0) * u) for u in (0, .5, 1)]; kus(([pol(0, 0)] if j == 0 else [pol(RR[j], a1), pol(RR[j], a0)]) + q, sl_ if j != 3 else (sl_ if i % 2 else zo) if False else sl_)
    for i in range(12): a = i * pi / 6; dx, dz = pol(1, a); kus([(dx * 1.55, dz * 1.55), (dx * 2.05 + dz * .26, dz * 2.05 - dx * .26), (dx * 2.6, dz * 2.6), (dx * 2.05 - dz * .26, dz * 2.05 + dx * .26)], ch_, .2)
    for i in range(24): a0, a1 = 2 * pi * i / 24, 2 * pi * (i + 1) / 24; kus([pol(r, a0), pol(r, a1), pol(r + .24, a1), pol(r + .24, a0)], zo, .24)
    for a, l, w in ((.95, 2.4, .19), (4.3, 1.6, .26)): dx, dz = pol(1, a); kus([(-dz * w - dx * .3, dx * w - dz * .3), (dx * l, dz * l), (dz * w - dx * .3, -dx * w - dz * .3)], ch_, .22)
    Q = [(R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(.5, 1), R.uniform(-9, 9), R.uniform(-9, 9), R.uniform(0, 6.3)) for _ in O]; RP = [rod((s * 1.5, 0, 0), (s * 1.5, 0, 22), .05, VR) for s in (-1, 1)]; M = [Ch(0, -9.3, 12.6, .75, 2.3, 1.), Ch(5, -3.0, 12.2, .75, -2.5, .98), Ch(2, -2.6, 20.5, .75, -.9, 1.), Ch(6, -9.4, 20.8, .75, .8, 1.02)]; PU = Par(40, (.80, .76, .70), .55, 1.1, 2.2); TU = .46; TP = .30
    def step(t):
        H0 = 9.2; zc = H0 - 1.6 * ss(t, 0, TP) if t < TP else max(0, H0 - 1.6 - 5.5 * ((t - TP) / (TU - TP)) ** 2); up = t < TU; an = .05 * math.sin(t * 20) * ss(t, 0, .1) + (.30 * ss(t, TP, TU)); g = 1.; c0 = .75 + r + .2; zc = max(zc, c0)
        for (o, cx, cz), (vx, vy, vz, ra, rb, rc) in zip(O, Q):
            px, pz = cx * math.cos(an) + cz * math.sin(an), cz * math.cos(an) - cx * math.sin(an)
            if up: o.location = (X + px, Y, zc + pz); o.rotation_euler = (0, an, 0); continue
            s = (t - TU) * 3.6; h0 = c0 + pz; v0 = .5 + 1.5 * vz * (1.2 - (pz + r) / (2 * r)); z = h0 + v0 * s - 4.9 * s * s; sf = max(0, (v0 + math.sqrt(v0 * v0 + 19.6 * max(0, h0 - .82))) / 9.8); u = min(s, sf); gx = X + px + (px * .9 + vx * 1.6) * u; gy = Y + (vy * 2.3 - .9) * u; o.location = (gx, gy, max(.82, z)); k = min(1, s / max(sf, .01)); o.rotation_euler = (pi / 2 * k * (1 if ra > 0 else -1) + ra * u * (1 - k), an + rc * k, rb * .2 * u)
        for i, q in enumerate(RP): q.location.z = zc + 2.2 if t < TP or i else zc + 2.2 + 9 * (t - TP) * 4; q.hide_render = (not up) and i == 1 and False
        q = ss(t, TP, TU); [m.pose(sh=((2.6, 2.6) if t < TP else (1.6, 2.2)), el=(.5, .5), lean=-.05 - .22 * q, turn=0) for m in M];         tr = .10 * math.exp(-(t - TU) * 22) * math.sin(t * 300) if not up else 0; e = ss(t); cam9((X + 6.2 - 4.5 * e, Y - 15.5 + 3.5 * e, 2.5 + .9 * e + tr), (X + .1, Y, 5.6 - 2.3 * ss(t, TP - .05, TU + .08) + tr), 21); PU.na((t - TU) * 9 if not up else 0, (lambda e: (X + 3.2 * math.sin(e * 9), Y - .3, .9) if -.15 < e < .9 else (X, Y, -30)) if not up else (lambda e: (X, Y, -30)), (.5, .5, .8))
    return step, .45
