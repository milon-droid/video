"""Время планов и звуки пробы (без Blender)."""
FPS = 24; DUR = dict(hook=2.75, nozh=3.25, core=2.75, wrap=2.0, sauce=2.5, fused=2.5, bite=2.25, reveal=3.5)
ORDER = ['hook', 'nozh', 'core', 'wrap', 'sauce', 'fused', 'bite', 'reveal']; HALF = {'hook', 'fused', 'core', 'sauce', 'bite', 'reveal'}      # сняты через кадр -> RIFE
ST = {}; _t = 0
for _k in ORDER: ST[_k] = _t; _t += int(DUR[_k] * FPS) / FPS
END = _t
def SPEC(put):
    C = 'oc-CLOTHMvmt_ClothingMovement_OS_0%d'; Kn = 'oc-WEAPKnif_KnifeScrape_OS_01'; Fl = 'foley-fabric-slide'; N = ST['hook']
    for i in range(7): put(C % (i % 4 + 1), N + i * .40, .20, .80 + .05 * (i % 3), (-.5, .4, 0)[i % 3])                      # болонья трётся
    for i, t in enumerate((.30, 1.35, 2.2)): put('transform-stretch', N + t, .16, .62 + .1 * i, (.4, -.4, .1)[i])
    N = ST['nozh']; put(Kn, N + .10, .50, .92); put(Kn, N + 1.12, .85, .62, fo=.2)
    for t, g, p in ((1.15, .55, .6), (1.55, .5, .7), (1.95, .45, .8)): put(Fl, N + t, g, p)
    put('oc-CLOTHFlp_FlagFlapping_LOOP_01', N + 1.3, .22, 1.1, cut=1.3, fi=.2, fo=.5); put('oc-TOONBoing_BounceCartoony_OS_02', N + 2.68, .30, 1.2)
    N = ST['core']; put('props-zip', N, .7, .7); put(Fl, N + .12, .5, .5); put('pop-large-bubble', N + .72, .25, .8); put('props-zip', N + 2.42, .6, .9)
    N = ST['wrap']; [put(C % i, N + .1 + i * .18, .45, .6) for i in range(1, 5)]; put('impact-medium-soft', N + .44, .8, .7); put('cinematic-metal-big', N + 1.30, .4, 2.2, cut=.7, fo=.4); put('props-tape', N + 1.22, .5, 1.5, cut=.3); put('impact-medium-soft', N + 1.52, .7, .6)
    N = ST['sauce']; put('pop-large-bubble', N + .16, .5, .5); [put('pop-large-bubble', N + .5 + i * .21, .22, .45 + .06 * (i % 4), (-.5, .4, 0)[i % 3]) for i in range(9)]
    N = ST['fused']; [put(Fl, N + .5 + 1.95 * (1 - (1 - i / 11) ** 1.8), .20 + .03 * i, .8 + .08 * i, (-.6, .6)[i % 2]) for i in range(12)]; put('transform-stretch', N + 1.0, .35, .5)
    N = ST['bite']; put(C % 2, N + .15, .3, .8); put('props-tape', N + .82, .8, .55, cut=.35); put('impact-medium-soft', N + .84, .7, .9); put('bsb-snow-footstep', N + .84, .75, .9, cut=.45); [put('bsb-snow-footstep', N + 1.12 + i * .285, .4, 1.25, cut=.2) for i in range(4)]; [put('foley-fabric-touch', N + 1.12 + i * .285, .3, .7 + .05 * (i % 2)) for i in range(4)]
    N = ST['reveal']; put(C % 3, N + .3, .25, .8); put('oc-TOONBoing_BounceCartoony_OS_03', N + 1.15, .35, .9); put(C % 1, N + 1.7, .45, .9); put(C % 4, N + 2.3, .45, 1.1); put('transform-stretch', N + 2.3, .25, .6)
