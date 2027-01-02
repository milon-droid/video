"""Один и тот же звук не должен звучать весь ролик (отзыв 31.12: «звук хомяка в качелях, одни и те же звуки»).
python3 tools/zvuk_povtor.py <папка проекта> — читает render/zvuki.json [[имя, секунда]…], который пишет audio.py. Ошибка: звук чаще 14 раз за ролик или запрещённый мультяшный."""
import json, sys, os, collections
f = os.path.join(sys.argv[1], 'render/zvuki.json')
if not os.path.exists(f): print('zvuk_povtor: нет', f, '— пропуск'); sys.exit(0)
Z = json.load(open(f)); D = json.load(open(os.path.join(sys.argv[1], 'src/timeline.json')))['dur'] if os.path.exists(os.path.join(sys.argv[1], 'src/timeline.json')) else max(t for _, t in Z)
C = collections.Counter(n for n, _ in Z); SV = ('impact-', 'pop-', 'mechanical-'); bad = []
for n, c in C.most_common(8): print(f'  {n}: {c}')
for n, c in C.items():
    if 'TOON' in n or 'CreaksCreepy' in n: bad.append(f'мультяшный/скрип: {n}')
    if c > (22 if n.startswith(SV) else 14): bad.append(f'{n} звучит {c} раз')
M = len([1 for n, _ in Z if not n.startswith(('impact-light', 'pop-'))]) / (D / 60); print(f'  разных звуков {len(C)}, заметных в минуту {M:.0f}')
if len(C) < D / 10: bad.append('мало разных звуков')
print('\n'.join('ОШИБКА ' + b for b in bad) or 'zvuk_povtor ok'); sys.exit(bool(bad))
