"""Отзыв №52: зрелище слышно? python3 tools/zrelishche.py <ролик.mp4> <timeline.json>  (в timeline: cuts с zr, vo, dur)
Проверяет: длина ≤ 2:00; зрелище с родным звуком (zr=1) ≥ 15 с и есть кусок ≥ 3 с подряд; диктор в нём молчит; пик взрывов громче голоса на ≥ 3 дБ."""
import sys, json, subprocess, numpy as np
f, tl = sys.argv[1:3]; t = json.load(open(tl)); SR = 16000; bad = 0
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4'); D = len(x) / SR
db = lambda a, b: 20 * np.log10(np.sqrt((x[int(a * SR):max(int(a * SR) + 1, int(b * SR))] ** 2).mean()) + 1e-7)
def ok(c, s):
    global bad; print('✓' if c else '✗', s); bad += not c
Z = []
for q in sorted((q for q in t['cuts'] if q.get('zr') == 1), key=lambda q: q['a']):
    if Z and q['a'] - Z[-1][1] < .05: Z[-1][1] = q['b']
    else: Z.append([q['a'], q['b']])
T = []                                                                                       # чистое время без диктора внутри зрелища
for a, b in Z:
    V = sorted((max(a, p), min(b, r)) for p, r in t['vo'].values() if p < b and r > a); c = a
    for p, r in V + [(b, b)]:
        if p - c > .3: T.append((c, p))
        c = max(c, r)
ok(D <= 120.05, f'длина {D:.1f} с (≤ 120)'); S = sum(b - a for a, b in T); ok(S >= 15, f'зрелище без диктора {S:.1f} с (≥ 15)'); m = max([b - a for a, b in T] or [0]); ok(m >= 3, f'самый длинный кусок {m:.1f} с (≥ 3)')
C = sorted(t.get('caps', []), key=lambda c: c['a']); o = [(c['s'], round(n['a'], 1)) for c, n in zip(C, C[1:]) if c['b'] > n['a'] + .001]; ok(not o, f'субтитры не наезжают друг на друга {o[:4]}')
g = float(np.median([db(a, b) for a, b in t['vo'].values()])); P = sorted((max(db(s, s + .3) for s in np.arange(a, max(a + .01, b - .3), .1)) - g for a, b in T), reverse=True)
ok(len(P) > 1 and P[1] >= 3, f'взрывы громче голоса на {[round(float(p), 1) for p in P]} дБ (два лучших ≥ 3)')
# отзыв №55: «начало слишком быстро, не понял, что за видео»: во вступлении (до первого 3D) каждому чужому ролику ≥ 3 с, кусок ≥ 1,4 с
I = []; [I.append(q) for q in t['cuts'] if not any(p['src'].startswith('3d:') and p['a'] <= q['a'] for p in t['cuts'])]; W = {}
for q in I: k = q['src'].split('@')[0]; W[k] = W.get(k, 0) + q['b'] - q['a']
I and W and ok(min(W.values()) >= 3 and min(q['b'] - q['a'] for q in I) >= 1.4, f"вступление: секунд на каждый ролик {({k: round(v, 1) for k, v in W.items()})}, самый короткий кусок {min(q['b'] - q['a'] for q in I):.1f} с")
sys.exit(bad > 0)
