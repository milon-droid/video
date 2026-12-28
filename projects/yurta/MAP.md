# Юрта: карта кода
- `src/lines.py`, `lines_kz.py` — текст (рус/каз). `src/words.py ru` — время слов. `src/timeline.py ru` — весь монтаж по длине голоса → `timeline_ru.json`, `ui/timeline.js`.
- 3D: `src/lib.py` (детали юрты, трава, земля), `src/film.py` (движок съёмки), `src/shots3d.py` (планы), `src/burya.py` (буря), `src/s3d.sh <папка>` — снять всё, готовые кадры пропускает.
- Интерфейс и вставки: `ui/ui.js` (`full` — на весь экран, `over` — поверх 3D, `caps` — титры), `ui/veter.js` — расчёт ветра (`src/veter.py`). Проверка: `node src/ui_list.js <папка> 1.2 9 …`.
- Звук: `src/audio.py ru`. Сборка: `src/montaj.py ru <папка кадров>`, потом интерфейс поверх и `tools/master.py`.
- Голос: образец `assets/vo/ref/n.wav` (не общий `assets/voices/qwen-ref`).
- Музыка (`assets/mus`, не в git): incompetech.com, «Suonatore di Liuto» и «Drums of the Deep», Kevin MacLeod, CC BY 4.0 — в подпись.
- ЖДЁТ ПРАВКИ АВТОРА: начальные интерфейсы (план a1) слабее 3D; до его правок не трогать (28.12).
- `src/chast.py` — показать готовые планы подряд с интерфейсом и звуком, не дожидаясь остальных.
