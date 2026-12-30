# Планы v4: подробный монумент (mon.py → ../assets/mon.blend), телебашня Кок-Тобе, «башня, раскатанная в лист»
def monument():                                                       # стела, воин на крылатом барсе, четыре фигуры, ажурные панели
    with bpy.data.libraries.load(HERE + '/../assets/mon.blend') as (a, t): t.meshes = ['MONUMENT']
    o = link(bpy.data.objects.new('MON', t.meshes[0])); o.location = (*CEN, 0); o.rotation_euler = (0, 0, RZ); return o
@shot
def n_voin():                                                         # крупно: воин на барсе, за ним горы и призрак башни
    P = almata((-30, 0), 200, (8, 22)); kontur(); b = Bsh(prizrak(k=.13, e=1.3), ck=False); b.vid(114, net=(2, 3, 'e2'))
    def st(t): a = -1.15 - .45 * t; cam((-13 + 21 * math.cos(a), 41 + 21 * math.sin(a), lin(23.5, 26.5, t)), (-13, 41, 27.2), 42)
    return st, .5
@shot
def n_mon():                                                          # низкий облёт: фигуры и панели вблизи, наверху призрак первого этажа
    P = almata((-30, 0), 300, (8, 22)); kontur(); b = Bsh(prizrak(k=.22, e=1.3), ck=False); b.vid(114, net=(2, 3, 'e2'))
    def st(t): P.at(t * 3); a = -2.02 + .60 * ss(t); r = lin(33, 60, ss(t)); cam((-13 + r * math.cos(a), 41 + r * math.sin(a), lin(1.9, 5, t)), (-13, 41, lin(13, 29, ss(t))), lin(20, 17, t))
    return st, .4
@shot
def x_tv():                                                           # идея: телебашня Кок-Тобе 371,5 м рядом с Эйфелевой 330 м
    almata(); Bsh(zhelezo()); b0 = set(sc.objects); bpy.ops.import_scene.gltf(filepath='/tmp/claude-0/s/935394983640/scratchpad/big/glb/i_tv.glb'); L = [o for o in set(sc.objects) - b0 if o.type == 'MESH']; bpy.context.view_layer.update(); z = [(o.matrix_world @ Vector(v)).z for o in L for v in o.bound_box]; e = empt(set(sc.objects) - b0, 'TV'); k = 371.5 / (max(z) - min(z)); e.scale = (k,) * 3; e.location = (105, 41, -min(z) * k)
    def st(t): cam((30, -560, 60), (42, 41, 172), 23)
    return st, .5
@shot
def x_plita():                                                        # идея: 7300 т железа, раскатанные на 125×125 м, — лист 6 см
    almata((-30, 0), 260, (8, 22)); m = zhelezo(); c, s_ = math.cos(RZ), math.sin(RZ); o = cu((*CEN, .10), (125, 125, .12), m, 0, 0, RZ); M_ = mash()[0]
    for x, y, rz in ((-52, -57, .4), (-45, -54, .2)): o = link(bpy.data.objects.new('car', M_[int(x) % len(M_)])); o.location = (CEN[0] + x * c - y * s_, CEN[1] + x * s_ + y * c, .24); o.rotation_euler = (0, 0, RZ + rz); o.color = (.8, .05, .03, 1)
    def st(t): cam((28 - 8 * t, -98, 88), (-13, 44, 0), 21)
    return st, .5
@shot
def i_plosh():                                                        # площадь: готовая башня, под аркой монумент
    P = almata((-13, 0), 300, (12, 34)); b = Bsh(zhelezo()); x, y, _ = pered(6, -78)
    def st(t): P.at(t * 2); cam((x + lin(-9, -5.6, t), y - 14, 1.5), (x + lin(2.6, 4.4, t), y + 60, lin(27, 33, t)), 18)
    return st, .42
