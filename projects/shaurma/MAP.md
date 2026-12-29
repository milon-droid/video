# Шаурма из пуховиков — 3D-брейнрот (29.12.2026)
ТЗ дословно: «Собери мне брейнрот 3Д ролик. Прям конченный», идея новая для сети; «Давай шаурму из пуховиков»; «Используй наши знания… изучи библиотеки отдельно под этот жанр. Изучи ролики, посмотри, и дай раскадровки, варианты кадров в артефакте».
## Код
- `src/lib.py` материалы, свет, камера, рендер · `src/people.py` `person()` человек, `hat()`, `recolor()` · `src/scena.py` `spit()` вертел, `grill()`, `kiosk()` · `src/shots2.py` планы `shot_*` (нож, срез, ковёр-рулон `roll`, соус `sauce`, `fused`, `eater`, очередь).
- Кадр: `python3 src/go.py knife,core --w 540 --spp 16 --out <папка>` (30–70 с на кадр, 2 потока); лист проб: `src/sheet.sh "knife core" 270 8`.
- Материалы не в git, папка `$LIB`: `m/*.glb` (`projects/manul/tools3d/find3d.py get <uid>`), `ph/` — `src/get_ph.py`, `hbm/` — download.blender.org/demo/asset-bundles/human-base-meshes v1.4.1.
- Страница: `page/index.html` + `page/k/*.jpg`.
## Модели CC BY — в подпись к посту
- jk2 7d95660645834760a0a638775e5fe4a7 Puffer Jacket — oluwaphemi · doner cb7d6cae048c4ba4b3d6bae84ab0f723 Food Döner Kebap — Bob
- hat2 fd831b815fcd4b6894d840adf460fb18 Junior's Winter Hat — 321Blender · hat3 a62a526d8de74359a975a80572510d37 Gophers Winter Hat — djeustice (клубный логотип: в ролике заменить) · hat7 8120ab4c7d214d77ac34220c10397fa8 Hat Winter 2 — Kiril..Pronichev
## Уроки
- `primitive_cube` = 2 м, плоскости с box-проекцией запекать поворот, иначе полосы. Рукав-варежка торцом к камере — «пончик», руки заводить сбоку.
- Мультяшная голова смешнее реалистичной: спокойное лицо видно сразу.
- YouTube 29.12 отвечает 403 → рефы с Dailymotion (`api.dailymotion.com/videos?search=`).
## Статус
- Раскадровки (3) и 13 черновых кадров на странице; ждём выбор автора. Анимации, звука, голоса ещё нет.
