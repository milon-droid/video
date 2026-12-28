# Дом из «Дневника памяти» (ставни): карта кода
- `plan.md` — задание, структура, отрывки, источники. `src/lines.py` — текст; `assets/vo/ru` — голос (не в git).
- `src/timeline.py` — весь монтаж по длине голоса → `src/timeline.json`, `ui/timeline.js`. Планы: `F*` — отрывки, `U1` — схема, остальное — 3D.
- 3D: `src/dom.py` (дом по элементам, `grow(группа, 0..1)`), `src/shots.py` (планы), `src/kart.py` (картина). Проба: `bash src/t.sh "f1 6 13"`; съёмка: `bash src/shoot.sh <папка> [планы]`.
- `src/clips.py [планы]` — отрывки в окно фильма (720×1280); исходники в scratchpad `nb/` (не в git).
- `ui/ui.js` — страницы дневника, шаги, заказ, схемы, титры. Лист поверх клипов: `bash src/lens.sh 1 3 6.5 …`.
- `src/audio.py` → `render/mix.wav`. Музыка (`assets/mus`, не в git): Kevin MacLeod «Porch Swing Days - slower», «Touching Moments One - Pulse», «Drums of the Deep», CC BY 4.0.
## Статус (28.12)
Готово: текст, 2 реплики голоса из 25, интерфейсы, отрывки, звук, 5 из 16 планов проверены пробой. Ждёт: голос (в очереди после съёмки юрты), пробы g1 p2 f1 r1 w1 w2 q1 q2 m1 g2 g3, съёмка, сборка.
