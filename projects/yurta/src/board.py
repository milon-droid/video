"""Раскадровка: python3 board.py <кадр 1..9> <вывод.png> [%] [сэмплы]"""
import sys
from lib import *
k, out = int(sys.argv[1]), sys.argv[2]; pct, spp = [int(x) for x in (sys.argv[3:] + ['50', '28'][len(sys.argv) - 3:])][:2]; DUST = (.42, .27, .16)
def stack():                                   # разобранная юрта: решётки гармошкой, жерди, рулоны, круг
    w, d, g = woods(); f = fabric('felt', 'wool_boucle', (.66, .56, .42), 9, .7, .5)
    for i in range(26): rod((-1.2 + random.uniform(-.1, .1), -.3 + i * .035, .06 + .05 * (i % 4)), (1.5 + random.uniform(-.1, .1), -.25 + i * .035 + random.uniform(-.08, .08), .07 + .05 * (i % 4)), .019, w)
    for j in range(3):
        c = Vector((-1.5 + j * .62, 1.05, .28)); n = 40; V = [(c.x + q * .5, c.y + (.25 - .006 * i) * math.cos(i * .5), c.z + (.25 - .006 * i) * math.sin(i * .5)) for i in range(n) for q in (-1, 1)]; o = mesh('roll', V, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n - 1)], f, uv=[(v[0], i // 2 * .1) for i, v in enumerate(V)]); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .03
    for i in range(14): x = .55 + i * .05; rod((x, 1.0, .05), (x + .30, 2.6, .10 + .03 * (i % 4)), .017, w); rod((x + .30, 1.0, .12), (x, 2.6, .17 + .03 * (i % 4)), .017, w)
    e = link(bpy.data.objects.new('sh', None)); b = set(sc.objects); shanyrak(w); [setattr(o, 'parent', e) for o in set(sc.objects) - b]; e.rotation_euler = (1.15, 0, .35); e.location = Vector((.1, -.75, .60)) - (e.rotation_euler.to_matrix() @ Vector((0, 0, Ht + .08)))
if k == 1:                                     # буря на горизонте, на земле только детали
    sky('scythian_tombs_2', .30, 150, 3, (1, .82, .62)); sun(-120, 13, 3.4, (1, .68, .40)); ground(DUST, .9); storm(42, 40)
    stack(); glb('z_camel', 2.0, 5.2, 2.35, 2.4); cam = (-.6, -5.2, 1.0); grass(9000, cam, (0, 6), 2.0); camera(cam, (.35, 3, 2.35), 26, 4, 5.4)
if k == 2:                                     # кереге раскрывается гармошкой
    sky('scythian_tombs_2', .38, 150, 3, (1, .85, .68)); sun(-150, 16, 4.2, (1, .70, .42)); ground(DUST, .9); storm(42, 26); w, d, g = woods(); tie = mat('tie', .8, (.5, .33, .16))[0]
    x = -2.3
    for j in range(30):                        # шаг растёт слева направо: слева сложена, справа раскрыта
        q = min(j / 23, 1); st = .035 + .24 * q * q; h = 1.72 - .28 * q; sl = st * 5
        for s in (-1, 1): a = (x, .02 * s, 0) if s > 0 else (x + sl, .02 * s, 0); b = (x + sl, .02 * s, h) if s > 0 else (x, .02 * s, h); rod(a, b, .02, w)
        for z in range(1, 5): bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=.027, location=(x + sl * z / 5 if z else x, -.03, h * z / 5)); bpy.context.object.data.materials.append(tie)
        x += st
    cam = (-1.2, -2.4, .85); grass(7000, cam, (0, 6), .6); camera(cam, (.15, 0, .95), 27, 2.8, 2.7)
if k == 3:                                     # шаңырақ поднимают: снизу против неба
    sky('scythian_tombs_2', .55, 170, 3.5, (1, .86, .70)); sun(60, 24, 4, (1, .72, .45)); ground(DUST, .9); storm(42, 36, .8, .2); w, d, g = woods(); tie = mat('tie', .8, (.5, .33, .16))[0]; kerege(w, tie); door(w, d, g); shanyrak(w, -.15); rod((0, 0, 0), (.05, .05, Ht - .1), .035, d); camera((.75, -2.05, .55), (0, .1, 2.85), 22, 5.6)
if k == 4:                                     # уық: взгляд с земли вверх
    sky('kloofendal_48d_partly_cloudy_puresky', .8, 40, 4, (1, .9, .78)); sun(40, 38, 4.5); ground(); w, d, g = woods(); tie = mat('tie', .8, (.5, .33, .16))[0]; kerege(w, tie); shanyrak(w); uyk(w, 64, 50, .6, 6); camera((.25, -.35, .25), (0, 0, 3.2), 15, None, roll=.25)
if k == 5:                                     # войлок ложится, каркас виден наполовину
    sky('scythian_tombs_2', .34, 160, 3, (1, .82, .62)); sun(-140, 12, 3.8, (1, .66, .38)); ground(DUST, .9); storm(42, 40, .75, -.12); w, d, g = woods(); tie = mat('tie', .8, (.5, .33, .16))[0]; kerege(w, tie); door(w, d, g); shanyrak(w); uyk(w); felt(.62); cam = (-2.2, -9.2, 1.3); grass(9000, cam, (0, 0)); camera(cam, (.05, 0, 2.35), 28, 6)
if k == 6:                                     # удар бури
    sky('scythian_tombs_2', .16, 150, 2, (1, .66, .42)); sun(-165, 20, 1.6, (1, .55, .28), .3); ground(DUST, 1); storm(9, 17, .55); w, d, g = woods(); door(w, d, g); shanyrak(w); felt(1); sun(-100, 25, 2.2, (1, .62, .36), .2); cam = (-2.4, -9.6, .9); grass(9000, cam, (0, 0), lean=.9); camera(cam, (0, 0, 2.5), 28, 6, roll=.05)
    storm(-3.6, 1.9, .6, .3, 9, .5)
if k == 7:                                     # внутри: огонь, ковры, тишина
    sky('scythian_tombs_2', .05, 150, 1, (1, .7, .5)); w, d, g = woods(); tie = mat('tie', .8, (.5, .33, .16))[0]; kerege(w, tie, 0, 2 * pi, 52); shanyrak(w); uyk(w); felt(1, False, False); fl = fabric('floor', 'wool_boucle', (.42, .30, .18), 6, .7, .4); mesh('fl', [P3(a, 2.7, .01) for a in np.linspace(0, 2 * pi, 64, False)], [tuple(range(64))], fl, uv=[(math.cos(a), math.sin(a)) for a in np.linspace(0, 2 * pi, 64, False)]); door(w, d, g)
    def rug(x, y, sx, sy, rz, r): o = mesh('rug', [(-sx, -sy, 0), (sx, -sy, 0), (sx, sy, 0), (-sx, sy, 0)], [(0, 1, 2, 3)], ornmat(), False, uv=[(0, 0), (r, 0), (r, 3), (0, 3)]); o.location = (x, y, .03); o.rotation_euler = (0, 0, rz); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .02
    rug(0, 1.45, 1.35, .62, 0, 5); rug(-1.35, .1, .5, 1.0, .1, 2); rug(1.4, .1, .5, 1.0, -.1, 2)
    prop('stone_fire_pit', 0, .1, .22, .3, z=.02); prop('brass_pot_01', .52, -.15, .2, 2, z=.02); prop('metal_jug', -.62, .55, .3, .5, z=.04); prop('wooden_stool_01', 1.05, .75, .34, .9, z=.03); prop('treasure_chest', -1.05, 1.95, .5, -2.65, z=.03); prop('wicker_basket_01', 1.15, 1.95, .34, .4, z=.03)
    for i in range(4): box((.15, 2.12, .62 + 0 * i + .13 * i - .55), (1.5 - .1 * i, .5, .12), fabric(f'q{i}', 'rough_linen', [(.42, .06, .05), (.07, .16, .26), (.55, .34, .08), (.36, .05, .10)][i], 3, .6, .3), 0, .05)
    fm = bpy.data.materials.new('fire'); fm.use_nodes = True; T = fm.node_tree; o = next(n for n in T.nodes if n.type == 'OUTPUT_MATERIAL'); e = T.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (1, .32, .05, 1); e.inputs[1].default_value = 14; T.links.new(e.outputs[0], o.inputs[0])
    for i in range(11): a = i * 2.4; r = .03 * (i % 4); h = random.uniform(.14, .36); V = [(r * math.cos(a) + .035 * (1 - t) * math.sin(pi * (t * .8 + .2)) * c + .03 * math.sin(t * 6 + i) * t, .1 + r * math.sin(a) + .035 * (1 - t) * s, .12 + h * t) for t in np.linspace(0, 1, 9) for c, s in ((1, 0), (-.5, .87), (-.5, -.87))]; mesh('f', V, [(3 * q + j, 3 * q + (j + 1) % 3, 3 * q + 3 + (j + 1) % 3, 3 * q + 3 + j) for q in range(8) for j in range(3)], fm)
    lamp((0, .1, .42), 75, (1, .50, .20), .12); lamp((0, 0, 3.0), 14, (.55, .62, 1), .4); camera((-.35, -2.15, 1.05), (.05, .9, 1.15), 17, None)
if k == 8:                                     # дом уезжает на верблюде
    sky('belfast_sunset_puresky', .75, 128, 12, (1, .9, .82)); sun(-150, 9, 4.2, (1, .60, .32)); ground((.75, .50, .38), .8); w, d, g = woods(); c = glb('z_camel', 0, 6, 2.4, .35); f = fabric('felt', 'wool_boucle', (.66, .56, .42), 9, .7, .5)
    for s in (-1, 1): [rod((-1.15 + .02 * i, 6 + s * (.62 + .03 * (i % 3)), 1.25 + .035 * (i // 3)), (1.0, 6 + s * (.60 + .03 * (i % 3)), 1.45 + .035 * (i // 3)), .02, w) for i in range(12)]
    e = link(bpy.data.objects.new('sh', None)); b = set(sc.objects); shanyrak(w); [setattr(o, 'parent', e) for o in set(sc.objects) - b]; e.rotation_euler = (1.45, 0, 0); e.location = Vector((-.1, 5.35, 1.75)) - (e.rotation_euler.to_matrix() @ Vector((0, 0, Ht + .08))); cam = (-1.3, .9, .75); grass(8000, cam, (0, 8), 0, .7); camera(cam, (.12, 6, 1.75), 32, 4, 5.2)
if k == 9:                                     # финал: шаңырақ и звёзды
    w_ = bpy.data.worlds.new('w'); sc.world = w_; w_.use_nodes = True; N, L = w_.node_tree.nodes, w_.node_tree.links; bg = next(n for n in N if n.type == 'BACKGROUND'); tc = N.new('ShaderNodeTexCoord'); v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 95; L.new(tc.outputs['Generated'], v.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .0; r.color_ramp.elements[0].color = (7, 7.5, 9, 1); r.color_ramp.elements[1].position = .085; r.color_ramp.elements[1].color = (.010, .018, .050, 1); L.new(v.outputs['Distance'], r.inputs[0]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.2; n.inputs['Detail'].default_value = 9; L.new(tc.outputs['Generated'], n.inputs['Vector']); q = N.new('ShaderNodeValToRGB'); q.color_ramp.elements[0].position = .46; q.color_ramp.elements[0].color = (0, 0, 0, 1); q.color_ramp.elements[1].position = .75; q.color_ramp.elements[1].color = (.16, .15, .26, 1); L.new(n.outputs[0], q.inputs[0]); a = N.new('ShaderNodeVectorMath'); a.operation = 'ADD'; L.new(r.outputs[0], a.inputs[0]); L.new(q.outputs[0], a.inputs[1]); L.new(a.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 1
    w, d, g = woods(); shanyrak(w); uyk(w); felt(1, False, False); lamp((0, 0, .6), 60, (1, .50, .20), .15); camera((.12, -.1, .9), (0, 0, 3.2), 26, None, roll=.3)
render(out, pct, spp, {1: .45, 2: .4, 6: .7, 7: .5, 8: .3, 9: .6}.get(k, .35)); print('КАДР', k)
