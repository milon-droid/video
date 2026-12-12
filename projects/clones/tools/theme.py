# Своя «волшебная» тема: челеста + пиццикато + мягкий пэд, вальс 3/4, ми минор. python3 theme.py out.wav 37
import sys, numpy as np, wave
SR = 44100; out, dur = sys.argv[1], float(sys.argv[2])
bpm = 168; beat = 60 / bpm; N = int(SR * (dur + 2)); L = np.zeros(N); R = np.zeros(N)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def add(buf, t, sig, g):
    i = int(t * SR); j = min(N, i + len(sig)); buf[i:j] += sig[:j - i] * g
def celesta(m, d=1.6):
    t = np.arange(int(SR * d)) / SR; f = hz(m)
    s = np.sin(2*np.pi*f*t) + .35*np.sin(2*np.pi*f*4*t)*np.exp(-t*9) + .15*np.sin(2*np.pi*f*2.01*t)
    return s * np.exp(-t*3.2) * np.minimum(1, t*400)
def pizz(m):
    t = np.arange(int(SR*.5)) / SR; f = hz(m)
    return (np.sin(2*np.pi*f*t) + .4*np.sin(2*np.pi*2*f*t)) * np.exp(-t*9) * np.minimum(1, t*300)
def pad(ms, d):
    t = np.arange(int(SR*d)) / SR; env = np.minimum(1, t/.6) * np.minimum(1, (d - t)/.6)
    s = sum(np.sin(2*np.pi*hz(m)*t + np.sin(2*np.pi*5*t)*.2) for m in ms)
    return s * env / len(ms)
# аккорды по тактам (3 доли): Em Am B7 Em | C Am B7 B7
prog = [(40, [52,55,59]), (45, [57,60,64]), (47, [54,57,59,63]), (40, [52,55,59]), (48, [52,55,60]), (45, [57,60,64]), (47, [54,57,59,63]), (47, [54,57,59,63])]
mel = [ [76,79,83], [81,79,76], [78,75,71], [76,None,71], [72,76,79], [81,84,81], [78,75,78], [83,None,None] ]
bar = 3 * beat; nb = int(dur / bar) + 1
for b in range(nb):
    t0 = b * bar; root, ch = prog[b % 8]; sec = b // 8
    add(L, t0, pizz(root), .5); add(R, t0, pizz(root), .5)
    for k in (1, 2):
        for m in ch[:3]: add(L, t0 + k*beat, pizz(m + 12)*.5, .18); add(R, t0 + k*beat + .004, pizz(m + 12)*.5, .18)
    pd = pad([m + 12 for m in ch], bar + .3); add(L, t0, pd, .10 + .05*(sec > 0)); add(R, t0, pd, .10 + .05*(sec > 0))
    if b >= 1:
        for k, m in enumerate(mel[b % 8]):
            if m is None: continue
            m2 = m + (12 if sec >= 2 and b % 2 else 0)
            add(L, t0 + k*beat, celesta(m2), .22); add(R, t0 + k*beat + .012, celesta(m2), .2)
    # искорки-арпеджио с 3-й части
    if sec >= 1:
        for k in range(6): add(R if k % 2 else L, t0 + k*beat/2, celesta(ch[k % len(ch)] + 24, .5), .05)
# эхо
d = int(SR*beat*1.5)
for buf in (L, R): buf[d:] += buf[:-d] * .25
fade = np.ones(N); fe = int(SR*dur); fade[fe - SR*2:fe] = np.linspace(1, 0, SR*2); fade[fe:] = 0
L *= fade; R *= fade
m = max(np.abs(L).max(), np.abs(R).max()); st = (np.stack([L, R], 1)[:int(SR*dur)] / m * .8 * 32767).astype(np.int16)
w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close()
