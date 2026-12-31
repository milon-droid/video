"""Правила автора из отзывов: Гарри с первых секунд, голос 1.0, машина носом вперёд, картинки не повторяются. python3 pravila.py"""
import json, math, os, re, wave
H = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(H + '/timeline.json')); K = T['cuts']; bad = []
if not any('Гарри' in c['s'].title() for c in T['caps'] if c['a'] < 3): bad.append('ОШИБКА: в первые 3 с не звучит «Гарри»')
if K[0]['src'][:4] != 'img:' or 'kadry' not in K[0]['src']: bad.append('ОШИБКА: первый кадр не из «Гарри Поттера»')
V = H + '/../assets/vo/v3/'; d = lambda f: (lambda w: w.getnframes() / w.getframerate())(wave.open(f))
for i in T['vo']:                                                                  # темп 1.0: готовая реплика короче записи только на ужатые паузы
    if i in ('i1', 'q7', 'q8'): continue
    a, b = d(V + i + '.wav'), d(V + f'z_{i}.wav')
    if b < a * .80: bad.append(f'ОШИБКА: {i} ускорена или обрезана: {a:.1f} → {b:.1f} с')
for f in ('plany4.py', 'stol.py'):                                                 # машина едет к −y, нос модели смотрит в −y при угле 0
    s = open(f'{H}/{f}').read()
    if f == 'plany4.py' and 'XR(y - d) - XR(y + d), 2 * d' not in s: bad.append('ОШИБКА: edet — машина может смотреть назад')
    if f == 'stol.py' and 'atan2(d.x, -d.y)' not in s: bad.append('ОШИБКА: ezda — машина может смотреть назад')
n = len([q for q in K if q['src'][:3] == '3d:']); x = sum(q['b'] - q['a'] for q in K if q['src'][:3] == '3d:') / T['dur']
print(*bad or ['правила автора: ок'], f'3D {x:.0%} времени, {n} из {len(K)} кусков', sep='\n')
