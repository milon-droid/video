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
HIT = E('h3') - .3
lib(0, "cinematic-slam-big", .7, align="start"); lib(.35, "click-clap-firm", .4); syn(0, "wind", .1, dur=round(end('B'), 2))
lib(.6, "digital-power-up", .35, align="start"); lib(AT['h1'] - .1, "digital-interference", .4, align="start")
lib(HIT - .2, "whoosh-medium-hard", .6, align="start"); lib(HIT, "oc-FGHTImpt_PunchHardest_OS_01", 1.0, align="start"); lib(HIT, "impact-deep-hard", .7)
b0 = ST['B']; FZ = AT['an4'] - .05
for o, k in [(0, 1), (.45, 2), (.8, 3), (1.2, 4), (1.5, 5), (1.85, 6)]:
    if b0 + o < FZ: lib(b0 + o, "oc-FGHTImpt_PunchRegular_OS_0%d" % k, .8, align="start")
lib(b0 + 2.3, "cinematic-slam-big", .7, align="start"); lib(b0 + 2.4, "impact-heavy-firm", .6); lib(FZ, "click-clap-firm", .5); lib(FZ, "impact-deep-hard", .5)
amb('L', 'N2', "oc-AMBForst_Night_LOOP_01", .2); lib(ST['L'] - .3, "whoosh-fast-hard", .5, align="start"); lib(ST['L'] + .2, "oc-VEHCar_CarEngineSlow_LOOP_01", .15, dur=round(SH['L'] + 1.2, 2), align="start")
MK = E('l1') + .05; lib(MK, "click-latch-firm", .4); lib(MK + .3, "swipe-fast-soft", .4, align="start")
OFF = E('l3') + .05; ON = AT['l4'] + D['l4'] * .6; FL = E('l6') + .25
lib(OFF - .3, "oc-VEHDoor_CarDoorClose_OS_01", .7, align="start"); lib(OFF, "click-rocker-firm", .8); syn(OFF + .05, "wah", .4, dur=.8)
lib(ON - .1, "click-latch-firm", .6); lib(ON, "shimmer-long-soft", .5, align="start"); lib(ON, "appear-burst", .6, align="start")
lib(FL, "click-clap-firm", .6); syn(FL + .05, "boing", .5, dur=.6); lib(FL + .05, "whoosh-fast-medium", .5, align="start")
px = ST['PX']; lib(px + .9, "whoosh-fast-soft", .5, align="start"); lib(px + 1.35, "foley-fabric-touch", .7); C.append({"t": round(px + 1.45, 3), "type": "file", "path": "projects/ten/audio/ep3/meow.wav", "gain": .55})
lib(px + 1.5, "pop-large-bubble", .4); for_k = [lib(px + 1.9 + k * .22, "click-latch-soft", .2) for k in range(6)]
n2 = ST['N2']; lib(n2 + .8, "appear-burst", .5, align="start"); lib(n2 + .8, "shimmer-medium-bright", .5, align="start"); lib(E('n3') - .1, "foley-fabric-touch", .6)
amb('D', 'D', "oc-AMBHome_RoomTone_LOOP_01", .3); GO = E('d3') + .1; lib(GO + .9, "oc-VEHDoor_CarDoorClose_OS_01", .4, align="start"); lib(GO + 1.0, "swipe-slow-soft", .4, align="start")
for k in range(8): lib(ST['TL'] + k * .82, "click-latch-soft", .35); lib(ST['TL'] + k * .82, "foley-glass-slide", .12, align="start")
amb('S', 'KS', "oc-AMBForst_Night_LOOP_01", .12); FLS = E('s2') + .1; lib(FLS - .02, "click-latch-firm", .9); lib(FLS, "shimmer-medium-bright", .5, align="start"); lib(FLS + .05, "impact-light-soft", .5)
rw = ST['RW']; lib(rw, "bsb-cassette-rewind", .6, dur=3.1, align="start")
for k in range(5): lib(rw + k * .62, "click-latch-firm", .5)
ks = ST['KS']; syn(ks + .6, "pop", .3); syn(ks + 1.4, "pop", .3)
amb('K', 'K', "oc-AMBForst_Night_LOOP_01", .3); lib(ST['K'] + 1.2, "transform-stretch", .5, align="start"); lib(ST['K'] + 1.9, "reverse-whoosh-medium-strong", .5, align="start")
p0 = ST['POST']; lib(p0 + .6, "click-clap-firm", .6); lib(p0 + .7, "cinematic-slam-big", .8, align="start")
json.dump(sorted(C, key=lambda c: c["t"]), open(os.path.join(R0, 'sfx3.json'), 'w'), indent=0)
print(len(C), 'звуков')
