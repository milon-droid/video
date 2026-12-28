"""Тайминг: единственное место, где он задан (сцена, звук, титры берут отсюда)."""
FPS = 24
SHOTS = [('face', 1.35), ('paws', 1.75), ('cold', 2.15), ('tail', 3.25), ('end', 2.5)]
TOTAL = sum(d for _, d in SHOTS)
START = {}
_t = 0
for _k, _d in SHOTS:
    START[_k] = round(_t, 3); _t += _d
def shot_at(t):
    a = 0
    for k, d in SHOTS:
        if t < a + d - 1e-6 or k == SHOTS[-1][0]:
            return k, min((t - a) / d, 1), t - a
        a += d
