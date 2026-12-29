# Уже выехал — карта кода
- `src/aktyor.py <поза…>` — запекает позу героя в `$LIB/act/<поза>.blend` (класс `Akt`; глаза за головой переносим сами — риг их оставляет на месте).
- `src/pozy.py` — позы: рыжий `rul brr utka fen dver eho vidit`, друг `drug`; t0–t4 — проверочные.
- `src/room.py` — комната: `komnata(дверь, свет_коридора, od, гирлянда, солнце)`, `ryzhiy(поза)`, `rex(место, поворот)`, `trubka` (телефон в ладони), `odeyalo` (ткань, кэш `$LIB/act/_odeyalo*.npz`), `chasy`, `shtory`, `tapki`.
- `src/kadr.py <кадр> [ширина spp потоки папка]` — кадры k1 k2 k2b k3 k3b k4 k5 k6 k7. 540×960, 40 spp; не больше 2 процессов по 2 потока.
- `src/get_ph.py` — предметы Poly Haven (CC0). Библиотека рендера — `projects/shaurma/src/lib.py`.
- `vo/probe/` — проба голосов (kokoro.json, cosy.json).
- `src/vremya.py` — планы, длительности, реплики. `src/dvizh.py <план…>` — движение → `$LIB/kesh`. `src/semka.py <план> --f a-b[:шаг]` — съёмка ключевых кадров 12 к/с → `$LIB/ka` (готовые пропускает: переснять = убрать старые).
- `src/ochered.sh "план план:кадры …"` — вся съёмка по 2 процесса (444 кадра ≈ 1 ч 45 мин). `src/montaj.py [--sound|--list]` — RIFE, наезды, облачка, звук → `render/vyehal-720.mp4` (≈9 мин).
