#!/usr/bin/env python3
"""Переходы и паузы (отзыв №50: «переходы не нравятся», «потери»). python3 tools/perehody.py <папка проекта>
Стыки: хлысты и вспышки — редкость, мягких не меньше трети, как в «Титанах» (47 % мягких, 0 хлыстов). Музыка: не больше 2,6 темы в минуту. Звук: в паузах речи нет провалов в тишину."""
import collections, json, os, re, sys, wave, numpy as np
P = sys.argv[1]; T = json.load(open(P + '/src/timeline.json')); K = T['cuts']; n = len(K); C = collections.Counter(q.get('tr', 'cut') for q in K); bad = []
m = sum(C[k] for k in ('fade', 'myag', 'par', 'shtor')) / n; r = sum(C[k] for k in ('whip', 'whip-', 'flash', 'zoom')) / n
if m < .33: bad.append(f'мягких стыков мало: {m:.0%}')
if r > .17: bad.append(f'резких стыков много: {r:.0%}')
f = P + '/src/audio.py'
if os.path.exists(f):
    q = re.search(r'MUS = \[(.*?)\]\n', open(f).read(), re.S)
    if q and (k := len(re.findall(r"\('[A-Z]\w+', *'\w+'", q[1]))) / (T['dur'] / 60) > 2.6: bad.append(f'музыка дёргается: {k} тем')
f = P + '/render/mix.wav'
if os.path.exists(f):
    w = wave.open(f); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, w.getnchannels()).astype(float).mean(1) / 32768; h = sr // 20; e = 20 * np.log10(np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)) + 1e-6); g = np.percentile(e, 80); z = e < g - 30; d = [i / 20 for i in range(2, len(z) - 30) if z[i] and z[i - 1] and z[i - 2]]
    if d: bad.append(f'провалы в тишину: {len(d)} — {sorted({round(a) for a in d})[:12]}')
print('✗' if bad else '✓', 'переходы', dict(C), f'мягких {m:.0%}, резких {r:.0%}', *bad, sep=' | '); sys.exit(bool(bad))
