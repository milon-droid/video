#!/usr/bin/env python3
"""Надоедливые повторы звука (отзыв 2026-12-27: «звуки есть раздражающие, которые повторяются»).
Один и тот же звук чаще 5 раз в минуту (для роликов до 1,5 мин) — ошибка. python3 tools/sfx-repeat.py sfx.json"""
import sys, json, collections
L = json.load(open(sys.argv[1])); ids = [(q.get("id") or "", q.get("t", q.get("start", 0))) for q in L if q.get("type") == "lib" and not ("_LOOP_" in str(q.get("id")) or "AMB" in str(q.get("id")))]
if not ids: print("нет библиотечных звуков"); sys.exit()
m = max(.75, (max(t for _, t in ids) + 1) / 60); c = collections.Counter(i for i, _ in ids); lim = 5 if m <= 1.6 else 9
bad = [(i, n) for i, n in c.most_common() if n / m > lim]
for i, n in bad: print(f"ОШИБКА: {i} — {n} раз, {n/m:.1f} в минуту (норма до {lim}): взять похожие варианты по очереди")
print("чаще всего:", ", ".join(f"{i}×{n}" for i, n in c.most_common(4))); sys.exit(bool(bad))
