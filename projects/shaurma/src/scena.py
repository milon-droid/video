"""Декорации: вертел spit(), гриль grill(), ларёк kiosk(), нож, рука, перья."""
from lib import *
from people import *
import people
import lib as L, numpy as np, bmesh
def spit(p=None, tiers=(6, 8, 9, 10), gap=.79, spin=0, seed=0, skip=(), look=None, r0=.080):
    R = empty(p, rot=(0, 0, spin)); rnd = random.Random(seed); i = seed; z = 0; st = mm('steel', (.55, .55, .56), .22, 1)
    for t, n in enumerate(tiers):
        r = n * r0 + .02
        for a in range(n):
            i += 1; th = 2 * pi * (a + .5 * (t % 2)) / n + rnd.uniform(-.06, .06)
            if (t, a) in skip: continue
            e = empty(R, (r * sin(th), -r * cos(th), z + rnd.uniform(-.03, .03)), (0, 0, th)); q = people.person(e, i, 'toon', look=look or (rnd.uniform(-.5, .5), rnd.uniform(-.25, .1)), turn=rnd.uniform(-.25, .25), tilt=rnd.uniform(-.02, .12)); q.rotation_euler = (.15 + rnd.uniform(-.04, .08), rnd.uniform(-.2, .2), 0)
            next(c for c in q.children if c.name[:6] != "jacket").location.y -= .10
        for k in range(3):                                   # сжатые куртки между ярусами
            c = CO[(i + k * 5) % len(CO)]; m = mm(f'puff{c}', c, .36, coat=.25); m.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = .25; bump(m, 14, .35, .03) if not m.get('b') else 0; m['b'] = 1
            o = me('torus', m, R, (rnd.uniform(-.03, .03), rnd.uniform(-.03, .03), z + gap * .80 + k * .085), (rnd.uniform(-.06, .06), rnd.uniform(-.06, .06), 0), major_radius=r + .03 + k * .01, minor_radius=.088, major_segments=96, minor_segments=20)
            d = o.modifiers.new('d', 'DISPLACE'); x = bpy.data.textures.new('c', 'CLOUDS'); x.noise_scale = .16; d.texture = x; d.strength = .07; d.mid_level = .5
        z += gap
    me('cylinder', mm('core', (.03, .03, .035), .6), R, (0, 0, z / 2), s=(.30, .30, z / 2)); me('cylinder', st, R, (0, 0, z / 2), s=(.045, .045, z / 2 + 1.0)); me('cylinder', st, R, (0, 0, -.06), s=(.85, .85, .025), vertices=64); me('cylinder', st, R, (0, 0, z + .12), s=(.30, .30, .02), vertices=48)
    return R, z
def grill(H=4.6, zz=-.85, w=1.32, d=1.35, glow=1.):                                    # готовый гриль без мяса + живые горелки
    M = glb(f'{LIB}/m/doner.glb').copy(); b = bmesh.new(); b.from_mesh(M); kill = [v for v in b.verts if math.hypot(v.co.x, v.co.y) < .185 and .10 < v.co.z < .965 and v.co.y < .12] + [v for v in b.verts if v.co.z < .10 and v.co.y < -.02]; bmesh.ops.delete(b, geom=kill, context='VERTS'); b.to_mesh(M); b.free(); G = empty(); o = obj(M, G, (0, .35, zz), (0, 0, 0), (H * w, H * d, H))
    m = mm('heat', (1, .16, .02), .5, emit=9 * (glow or 1)); fr = mm('dsteel', (.12, .11, .10), .4, 1)
    for s in (-1, 1):
        for k in range(4):
            e = empty(G, (s * .62, 1.28, .35 + k * .78), (0, 0, 0)); me('cube', fr, e, (0, .05, 0), s=(1.12, .1, .70), bev=.02)
            for j in range(9): me('cube', m, e, (0, -.012, -.28 + j * .07), s=(1.0, .02, .034))
    if glow:
        for k in range(4): area((0, 1.15, .4 + k * .8), (0, 0, .4 + k * .8), 95 * glow, 1.9, (1, .30, .07), .5)
    return G
def kiosk(night=True):                                       # кафель, стол из стали, мелочи
    t = tex('blue_floor_tiles_01', .9, (1, .95, .85)); st = tex('metal_plate_02', .8, (.8, .82, .85), .3); me('plane', t, None, (0, 1.7, 1.5), (pi / 2, 0, 0), (6, 6, 1)); me('plane', tex('brown_floor_tiles', .6), None, (0, 0, -.95), s=(6, 6, 1))
    me('plane', tex('metal_plate_02', .5, (.7, .68, .62), .5), None, (0, 0, 4.75), (pi, 0, 0), (6, 6, 1))
    me('cube', st, None, (0, -.05, -.5), s=(5.5, 2.3, .82), bev=.03)
    ph('korean_fire_extinguisher_01', .8, (2.05, 1.0, -.08), .5); ph('pot_enamel_01', .42, (-1.75, -.55, -.08), .4); ph('yellow_onion', .16, (-1.5, -.95, -.08)); ph('yellow_onion', .14, (-1.32, -.85, -.08), 1); ph('russian_food_cans_01', .28, (1.65, -.7, -.08), .3); ph('multi_cleaner_5_litre', .5, (1.95, -.2, -.08), -.3); ph('mounted_fluorescent_lights', .22, (0, 1.5, 4.1))
    area((0, -1.5, 4.6), (0, .3, 1.5), 210, 2.6, (.80, .92, 1), .4); area((-3.4, -3.2, 2.8), (0, 0, 1.6), 330, 1.4, (.80, .90, 1)); area((3.2, -3.6, .6), (0, 0, 1.4), 90, 1.2, (1, .62, .35))
def shot_hook_wide(): L.reset(bg=(.05, .06, .08)); kiosk(); grill(); spit(); L.camera((0, -7.4, 1.35), (0, 0, 1.55), 45, 5)
def shot_hook_close(): L.reset(bg=(.05, .06, .08)); kiosk(); grill(); spit(spin=.12); L.camera((.35, -2.9, 1.75), (0, 0, 1.98), 48, 4, 2.0)
def shot_hook_low(): L.reset(bg=(.05, .06, .08)); kiosk(); grill(); spit(spin=.3); L.camera((-.7, -2.3, .12), (0, 0, 2.05), 24, 6, 1.7)
SH = {k[5:]: v for k, v in list(globals().items()) if k.startswith('shot_')}
