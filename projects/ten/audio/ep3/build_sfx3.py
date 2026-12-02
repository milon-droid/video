#!/usr/bin/env python3
"""Звуки серии 3 по монтажу (времена событий — как в three/src/ep3.js) → sfx3.json для tools/sfx.py."""
import json, os, sys
R0 = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, R0)
from timing import load
TM = load(); ST, AT, D = TM['starts'], TM['at'], TM['durs']; SH = dict(TM['shots']); end = lambda k: ST[k] + SH[k]
C = []
def lib(t, id, g=.7, **k): C.append({"t": round(t, 3), "type": "lib", "id": id, "gain": g, **k})
def syn(t, ty, g=.6, **k): C.append({"t": round(t, 3), "type": ty, "gain": g, **k})
def amb(k0, k1, id, g): lib(ST[k0], id, g, dur=round(end(k1) - ST[k0], 2), align="start")
def ping(t, g=.45): lib(t, "notification-message-in-clear", g, align="start")
E = lambda i: AT[i] + D[i]
# O1–CT: пауза; ветер арены глухо
lib(0, "impact-deep-hard", .7); lib(0, "zip-in-hard", .5, align="start"); syn(0, "wind", .12, dur=round(end('CT'), 2))
lib(AT['w1'] - .1, "whoosh-fast-soft", .4, align="start")
o2 = ST['O2']; lib(o2 + .25, "pop-large-in", .5); [ping(o2 + x, .35) for x in (.8, 1.15, 1.45)]; lib(o2 + 1.8, "digital-power-up", .4, align="start")
syn(E('w2') - .5, "wah", .45, dur=1.0)
A = [AT[i] for i in ('c1a', 'c2a', 'c3a', 'c4a')]; B = [AT[i] for i in ('c1b', 'c2b', 'c3b', 'c4b', 'c4c')]; S4 = E('c4c') + .15
for a in A: ping(a - .25); lib(a - .3, "swipe-fast-soft", .35, align="start")
lib(B[0] + .2, "impact-heavy-firm", .6); lib(B[0] + .2, "click-clap-firm", .4)
lib(B[1] + .7, "digital-power-up", .3, align="start")
ping(B[4] + .1); lib(E('c4c') - .3, "pop-large-bubble", .5); ping(S4); lib(S4 + .5, "pop-large-bubble", .5); lib(S4 + .5, "shimmer-medium-bright", .3, align="start")
kt = ST['KT']; C.append({"t": round(kt + .5, 3), "type": "file", "path": "projects/ten/audio/ep3/meow.wav", "gain": .6}); lib(kt + .05, "shimmer-medium-bright", .4, align="start")
lib(ST['KT'] - .4, "whoosh-slow-soft", .6, align="start")
# бой
amb('F1', 'F6', "oc-AMBForst_Night_LOOP_01", .12)
lib(ST['F1'], "whoosh-fast-hard", .5, align="start"); lib(ST['F1'] + .1, "foley-fabric-touch", .6)
PAN = E('f4') - .2; BK = PAN + .55; ping(AT['f3'] - .25)
lib(PAN, "appear-burst", .5, align="start"); lib(BK - .25, "whoosh-fast-medium", .5, align="start"); lib(BK, "cinematic-metal-big", .8, align="start"); lib(BK, "oc-FGHTImpt_PunchHarder_OS_01", .8, align="start"); lib(BK + .45, "impact-medium-soft", .6)
lib(AT['f6'] + .3, "click-clap-firm", .4); lib(AT['f6'] + .3, "shimmer-medium-bright", .3, align="start")
for i, x in enumerate(('f7', 'f8', 'f9')): lib(AT[x] + .05, "oc-FGHTImpt_PunchRegular_OS_0%d" % (i + 1), .85, align="start"); lib(AT[x] + .05, "impact-deep-hard", .5)
KK = E('f11') - .25; lib(KK - .3, "whoosh-medium-hard", .5, align="start"); lib(KK, "oc-FGHTImpt_Kick_OS_01", .9, align="start"); lib(KK, "cinematic-slam-big", .6, align="start"); lib(KK + .05, "click-clap-firm", .4)
f5 = ST['F5']; lib(f5 + .2, "whoosh-medium-hard", .5, align="start"); lib(f5 + .55, "oc-FGHTImpt_PunchHardest_OS_01", 1.0, align="start"); lib(f5 + .55, "cinematic-slam-big", .8, align="start"); lib(f5 + 1.0, "impact-heavy-firm", .7)
ON = E('f14'); ping(AT['f14'] - .25); lib(ON, "oc-UIMisc_Powerup_OS_01", .6, align="start"); lib(ON + .1, "digital-power-up", .5, align="start")
KO = E('f17') + .15; lib(KO - .3, "whoosh-fast-hard", .6, align="start"); lib(KO, "oc-FGHTImpt_PunchHardest_OS_01", 1.0, align="start"); lib(KO, "cinematic-slam-big", .9, align="start"); lib(KO, "impact-deep-hard", .7); lib(KO + .3, "click-clap-firm", .5)
# улица
amb('N1', 'N2', "oc-AMBForst_Night_LOOP_01", .25)
n1 = ST['N1']; lib(n1 + .4, "bsb-car-start-depart", .6, align="start"); lib(n1 - .4, "whoosh-slow-soft", .6, align="start")
for k in range(9): lib(n1 + 1.2 + k * .42, "foley-plastic-slide", .35 - k * .03, align="start")
n2 = ST['N2']; lib(n2 + .8, "appear-burst", .5, align="start"); lib(n2 + .8, "shimmer-medium-bright", .5, align="start"); lib(E('n3') - .1, "foley-fabric-touch", .6)
# крыша
amb('R1', 'END', "oc-AMBForst_Night_LOOP_01", .2); lib(ST['R1'] - .4, "whoosh-slow-soft", .6, align="start")
lib(AT['r1'] + .1, "click-rocker-firm", .8)
r2 = ST['R2']; lib(r2 + .9, "whoosh-medium-hard", .55, align="start"); lib(r2 + 1.0, "shimmer-long-soft", .4, align="start"); syn(AT['r5'] - .2, "crackle", .35, dur=round(D['r5'] + 1.0, 2))
r3 = ST['R3']; lib(r3 + 1.5, "whoosh-medium-hard", .45, align="start"); lib(r3 + 1.6, "shimmer-long-soft", .4, align="start")
e = ST['END']; syn(e + .2, "brush", .4, dur=1.2, strokes=4); lib(e + 1.3, "pop-large-in", .4); [lib(e + 1.7 + i * .12, "click-latch-soft", .25) for i in range(8)]
json.dump(sorted(C, key=lambda c: c["t"]), open(os.path.join(R0, 'sfx3.json'), 'w'), indent=0)
print(len(C), 'звуков')
