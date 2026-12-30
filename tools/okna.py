"""Окна-подсказки ушли слишком быстро? python3 tools/okna.py <okna.json: [[начало, конец, название], …]> [минимум, с = 1.5]. Код 1 — есть слишком короткие.
Урок (Шато-Гайар v6): «То самое место» висело 1,3 с, следующее окно 1,1 с — автор не успел прочитать. Норма: ≥ 1,5 с; два окна подряд — ≥ 1,8 с каждое."""
import json, sys
L = sorted(json.load(open(sys.argv[1]))); m = float(sys.argv[2]) if len(sys.argv) > 2 else 1.5; bad = [(a, b, s) for a, b, s in L if b - a < m]
print('окон', len(L), 'самые короткие:', ', '.join(f'{s} {b - a:.2f} с ({a:.1f})' for a, b, s in sorted(L, key=lambda q: q[1] - q[0])[:6]))
[print(f'✗ МАЛО {a:.1f}–{b:.1f} с: «{s}» {b - a:.2f} с') for a, b, s in bad]; sys.exit(bool(bad))
