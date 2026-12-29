"""Время планов и звуки пробы (без Blender)."""
FPS = 24; DUR = dict(hook=2.75, nozh=3.25, core=2.75, wrap=2.0, sauce=2.5, fused=2.5, bite=2.25, reveal=3.5)
def SPEC(put, N):
    for i in range(7): put('oc-CLOTHMvmt_ClothingMovement_OS_0%d' % (i % 4 + 1), i * .40, .20, .80 + .05 * (i % 3), (-.5, .4, 0)[i % 3])       # болонья трётся
    for i, t in enumerate((.30, 1.35, 2.2)): put('transform-stretch', t, .16, .62 + .1 * i, (.4, -.4, .1)[i])                    # скрип куртки на вертеле
    put('whoosh-medium-hard', N - .12, .45, .8); put('oc-WEAPKnif_KnifeScrape_OS_01', N + .10, .50, .92)                      # нож вошёл в кадр
    put('oc-WEAPKnif_KnifeScrape_OS_01', N + 1.12, .85, .62, fo=.2); put('foley-fabric-slide', N + 1.15, .55, .6); put('foley-fabric-slide', N + 1.55, .5, .7); put('foley-fabric-slide', N + 1.95, .45, .8)      # режет
    put('oc-CLOTHFlp_FlagFlapping_LOOP_01', N + 1.3, .22, 1.1, cut=1.3, fi=.2, fo=.5)                                         # перья и ломти
    put('oc-OBJBag_KnapsackNylonClose_OS_01', N + 1.9, .35, .8); put('oc-TOONBoing_BounceCartoony_OS_02', N + 2.68, .30, 1.2)       # ухмылка
