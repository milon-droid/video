"""Кадры-превью: python3 kadr.py <кадр> [w spp th папка]"""
import sys; from room import *
def cam(p, t, l, f=2.8, d=None, roll=0): return L.camera(p, t, l, f, (Vector(d) - Vector(p)).length if d is not None else None, roll)
def rl(W, pt):                                                  # «руль» — круглая диванная подушка
    p = W(Vector(pt['handR']) + Vector((.17, -.06, -.10))); e = empty(None, p, (0, -.55, 0)); m = bump(mat('rl', (.80, .16, .03), .9, sheen=.5), 180, .3, .003); me('uv_sphere', m, e, s=(.075, .21, .21)); me('torus', mat('rk', (.95, .55, .10), .8), e, (0, 0, 0), (0, pi / 2, 0), major_radius=.205, minor_radius=.012); me('uv_sphere', mat('rk', (1, 1, 1)), e, (-.07, 0, 0), s=(.012, .03, .03))
def k1():                                                       # «едет»: профиль, огни трассы
    komnata(0, 0, blinds=0); k, W, pt = ryzhiy('rul'); H = W((0, -.05, 1.40)); area(H + Vector((1.1, -.55, .25)), H, 26, .25, (1, .52, .16)); area(H + Vector((-.5, .9, .5)), H, 18, .4, (.25, .55, 1)); area(H + Vector((.4, -1.2, .9)), H, 2.2, .6, (.5, .7, 1)); cam(H + Vector((.62, -1.38, .0)), H + Vector((.10, 0, -.05)), 66, 1.2, H)
def k2():                                                       # «не едет»: кровать целиком
    komnata(0, .0); k, W, pt = ryzhiy('brr'); H = W((0, -.05, 1.35)); area((1.4, -2.2, 2.2), H, 110, 1.2, (.55, .72, 1)); rl(W, pt); chasy((-.90, .88, .56), .25); cam((1.35, -2.45, 1.80), (-.34, .10, .86), 38, 4, H)
def k2b():                                                      # часы вплотную, рыжий за ними
    komnata(0, 0, blinds=0); k, W, pt = ryzhiy('brr'); H = W((0, -.05, 1.35)); me('cylinder', tex('white_planks_clean', .9, (.62, .34, .18), .5), None, (-.30, -.98, .36), radius=.24, depth=.72, bev=.01); chasy((-.30, -1.02, .72), .10); rl(W, pt); area((.5, -1.9, 1.4), (-.3, -1, .8), 9, .4, (1, .7, .4)); area(H + Vector((1.0, -.7, .4)), H, 20, .4, (1, .6, .3)); cam((-.06, -1.62, .82), (-.42, -.6, .99), 33, 2.2, (-.30, -1.07, .78))
def k3():                                                       # утка вместо сигнала
    komnata(0, 0); k, W, pt = ryzhiy('utka'); H = W((0, -.05, 1.35)); h = W(pt['handR']); e = ph('rubber_duck_toy', .17, h + Vector((.02, -.07, .0)), pi / 2 + .5); area(h + Vector((.5, -.9, .6)), h, 20, .4, (1, .75, .5)); cam(h + Vector((.34, -1.15, .22)), h + Vector((-.17, .0, .17)), 42, 2.4, h + Vector((.02, -.07, .08)))
def k3b():                                                      # фен вместо окна
    komnata(0, 0, blinds=0); k, W, pt = ryzhiy('fen'); H = W((0, -.05, 1.35)); h = W(pt['handR']); e = empty(None, h + Vector((.02, 0, .13))); e.rotation_euler = (H + Vector((.05, 0, .06)) - e.location).to_track_quat('Z', 'Y').to_euler(); c = mat('fen', (.85, .16, .30), .3, coat=.5); g = mat('fg', (.05, .05, .06), .5); me('cylinder', c, e, (0, 0, .02), radius=.045, depth=.2, bev=.01); me('cone', g, e, (0, 0, .15), radius1=.040, radius2=.030, depth=.08); me('uv_sphere', c, e, (0, 0, -.08), s=(.062, .062, .06)); tube([tuple(e.location), tuple(h + Vector((.03, 0, -.03)))], .026, c); area(H + Vector((1.1, -.9, .6)), H, 26, .5, (1, .75, .5)); area(H + Vector((-.3, 1.2, .6)), H, 26, .4, (.3, .6, 1)); cam(H + Vector((1.25, -.95, .0)), H + Vector((.0, -.10, -.03)), 44, 2.2, H + Vector((.15, 0, 0)))
def k4():                                                       # глаза бегают, за спиной щель света
    komnata(.42, 1.6); k, W, pt = ryzhiy('dver'); H = W((0, -.05, 1.35)); area(H + Vector((.9, -.9, .3)), H, 22, .4, (1, .62, .32)); area(H + Vector((.4, -1.6, .6)), H, 8, .8, (.5, .7, 1)); cam(H + Vector((.0, -1.60, .06)), H + Vector((.26, 0, -.04)), 44, 1.8, H + Vector((0, -.15, 0)))
def k5():                                                       # сверху: из двери падает свет, по нему к кровати тянется тень друга
    komnata(1.75, 0, on=.8, blinds=0); bpy.context.view_layer.update()
    for o in L.sc.objects:
        if o.type == 'MESH' and (o.location.z > 2.6 or o.location.y > 4): o.hide_render = True
    k, W, pt = ryzhiy('eho'); H = W((0, -.05, 1.35)); rex((.50, 2.95, 0), 0, 1.0); s = bpy.data.lights.new('sp', 'SPOT'); s.energy = 9000; s.spot_size = 1.1; s.shadow_soft_size = .04; s.color = (1, .72, .40); o = link(bpy.data.objects.new('sp', s)); o.location = (.62, 6.0, 2.42); o.rotation_euler = (Vector((.4, 0, .6)) - o.location).to_track_quat('-Z', 'Y').to_euler(); area((-.8, -2.6, 3.2), (-.2, 0, .7), 40, 1.5, (.35, .58, 1)); c = cam((-.02, .28, 5.6), (-.02, .281, 0), 48); c.rotation_euler = (0, 0, 0)
def k6():                                                       # отъезд: друг в дверях
    komnata(1.75, 1.5, blinds=.55); k, W, pt = ryzhiy('eho'); H = W((0, -.05, 1.35)); rex((.48, 2.30, 0), -.10); area((-.4, -3.2, 1.6), H, 90, 1.2, (.5, .68, 1)); area((-.3, 1.2, 2.3), (.48, 2.3, 1.7), 16, .4, (.6, .75, 1)); cam((-.02, -4.3, 1.30), (-.06, .6, 1.10), 41, 4, (.3, 1.4, 1.1))
def k7():                                                       # из-за плеча друга: рыжий всё понял
    komnata(1.9, .5, blinds=.9); k, W, pt = ryzhiy('vidit'); H = W((0, -.05, 1.35)); rex((.93, 2.08, 0), -.45); area(H + Vector((.9, 1.0, .3)), H, 24, .5, (1, .72, .42)); area(H + Vector((.3, -1.3, .9)), H, 40, .6, (.4, .62, 1)); cam((1.02, 3.75, 1.74), (-.20, 1.0, 1.22), 46, 4, H)
if __name__ == '__main__':
    a = sys.argv; w = int(a[2]) if len(a) > 2 else 270; globals()[a[1]](); L.render(f'{a[5] if len(a) > 5 else LIB + "/vy"}/{a[1]}.png', w, w * 16 // 9, int(a[3]) if len(a) > 3 else 12, exp=.35, th=int(a[4]) if len(a) > 4 else 2); print('КАДР', a[1])
