# Уже выехал — карта кода
- `src/aktyor.py <поза…>` — запекает позу героя в `$LIB/act/<поза>.blend` (класс `Akt`; глаза за головой переносим сами — риг их оставляет на месте).
- `src/pozy.py` — позы: рыжий `rul brr utka fen dver eho vidit`, друг `drug`; t0–t4 — проверочные.
- `src/room.py` — комната: `komnata(дверь, свет_коридора, od, гирлянда, солнце)`, `ryzhiy(поза)`, `rex(место, поворот)`, `trubka` (телефон в ладони), `odeyalo` (ткань, кэш `$LIB/act/_odeyalo*.npz`), `chasy`, `shtory`, `tapki`.
- `src/kadr.py <кадр> [ширина spp потоки папка]` — кадры k1 k2 k2b k3 k3b k4 k5 k6 k7. 540×960, 40 spp; не больше 2 процессов по 2 потока.
- `src/get_ph.py` — предметы Poly Haven (CC0). Библиотека рендера — `projects/shaurma/src/lib.py`.
- `vo/probe/` — проба голосов (kokoro.json, cosy.json).
- `src/vremya.py` — планы, длительности, реплики. `src/dvizh.py <план…>` — движение → `$LIB/kesh`. `src/semka.py <план> --f a-b[:шаг]` — съёмка ключевых кадров 12 к/с → `$LIB/ka` (готовые пропускает: переснять = убрать старые).
- `src/ochered.sh "план план:кадры …"` — вся съёмка по 2 процесса (444 кадра ≈ 1 ч 45 мин). `src/montaj.py [--sound|--list]` — RIFE, наезды, облачка, звук → `render/vyehal-720.mp4` (≈9 мин).
- **v3 (сценарий со слюной):** `src/pozy3.py` — позы стоя/лёжа (`son glaz pol shchetka dush beg gotov shok kofe`); `src/kadr3.py <кадр> [ширина spp потоки папка]` — кадры s1–s7 (спальня), v1 v2 (ванная, душ), k1 (квартира сверху), d1–d4 (прихожая, глазок); там же `tel` (толстый телефон, скруглённый экран), `ruka_tel`, `tkan` (ткань на фигуре, кэш), `kaplya/slyuna/voda`.
- `ui/ui.html` + `shot.cjs` — экраны телефона → `assets/ui_*.png`; `ui/karta.html` + `karta.cjs` — плашки навигатора поверх k1.
- `vo/qwen/lines.json` — проба голосов Qwen (рыжий A/B, Рекс). Словарь путает «уже» → писать «уж+е».

## v3 (30.12)
`vremya3.py` время и реплики → `dvizh3.py <план>` кэш поз `$LIB/kesh3` → `semka3.py <план>` / `ochered3.sh` кадры 12 к/с `$LIB/ka3` → `montaj3.py [--sound|--list]` RIFE 24 к/с, субтитры, звук, музыка → `render/vyehal-v3-720.mp4`. Сцены — `kadr3.py`, предметы — `detali.py`, позы — `pozy3.py`, голос — `vo/v3.json`.

## v4 (30.12)
Новые сцены — `kadr4.py`: `ptica/tv` (птица Sprite Fright, поза и дыхание в `ptica.py`), `s23` (капля одним планом), `d2p` (пустая площадка), `rkom` (спальня Рекса с телевизором, поза `rson`). Монтаж и звук — `montaj4.py`: только настоящие записи, музыка тормозит вместе с каплей. Кадры телевизора — `$LIB/tv`.
Подпись к посту: Characters: Sprite Fright, CC BY Blender Studio · Music: "Scheming Weasel" Kevin MacLeod (incompetech.com) CC BY 4.0 · Sounds: Oculus Audio Pack by Meta (CC BY 4.0).
