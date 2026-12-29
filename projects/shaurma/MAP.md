# Шаурма из пуховиков — 3D-брейнрот (29.12.2026)
ТЗ дословно: «Собери мне брейнрот 3Д ролик. Прям конченный», идея новая для сети; «Давай шаурму из пуховиков»; «Используй наши знания… изучи библиотеки отдельно под этот жанр. Изучи ролики, посмотри, и дай раскадровки, варианты кадров в артефакте».
## Код
- `src/lib.py` материалы, свет, камера, рендер · `src/people.py` `person()` человек, `hat()`, `recolor()` · `src/scena.py` `spit()` вертел, `grill()`, `kiosk()` · `src/shots2.py` планы `shot_*` (нож, срез, ковёр-рулон `roll`, соус `sauce`, `fused`, `eater`, очередь).
- Кадр: `python3 src/go.py knife,core --w 540 --spp 16 --out <папка>` (30–70 с на кадр, 2 потока); лист проб: `src/sheet.sh "knife core" 270 8`.
- Материалы не в git, папка `$LIB`: `m/*.glb` (`projects/manul/tools3d/find3d.py get <uid>`), `ph/` — `src/get_ph.py`, `hbm/` — download.blender.org/demo/asset-bundles/human-base-meshes v1.4.1.
- Страница: `page/index.html` + `page/k/*.jpg`.
- **Лица (29.12):** готовые головы `$LIB/heads/*.blend`. `src/cut_head.py` — Blender Studio, `src/mpfb_people.py` — MPFB/MakeHuman, `src/cut_avatar.py` — 100Avatars (VRM), `src/cut_glb.py` — любая GLB; `src/get_faces.sh` скачивает и режет всё.
- `people.CAST` = список (имя, None), после `spit()` и камеры вызвать `people.heads_on()` (сажает головы без повторов рядом). Планы `src/shots3.py`: `f_*` вертел, `u_*` в упор × anim/zveri/clay/emoji/real; пластилин — `clay_all()`.
- **Мимика (29.12):** `src/face_keys.py <имя> <blend> <доля>` запекает позы родного рига в ключи формы (blink, wide, smile, sad, open, up/down/left/right); бабушке мимику даёт `cut_avatar.py` из аватара. Лист поз — см. `anim.Face`.
- **Статус (29.12.2026):** ролик целиком «Вечная шаурма» 21,5 с, 8 планов, черновик 720p сдан — ждёт отзыва.
- **Движение:** `src/anim.py <план> --f 0-65:2 --w 540 --spp 12 --out <папка>` (24 к/с). Планы hook, nozh — в `anim.py`; core, wrap, sauce, fused, bite, reveal — в `anim2.py`. Конец reveal = первый кадр hook (петля).
- **Съёмка:** `src/ochered.sh "план:0-65+2 ..."` — по два процесса, под замком (два запуска сразу съедали память), готовые кадры пропускает; 45–60 с на кадр.
- **Сборка:** `src/montaj.py` (`--sound` — только звук): RIFE для планов из `HALF` (`anim_time.py`), музыка, звуки `SPEC`, голос `vo/*.wav` (Kokoro: dima, sveta), титры → `render/shaurma-720.mp4`.
## Модели CC BY — в подпись к посту
- jk2 7d95660645834760a0a638775e5fe4a7 Puffer Jacket — oluwaphemi · doner cb7d6cae048c4ba4b3d6bae84ab0f723 Food Döner Kebap — Bob
- hat2 fd831b815fcd4b6894d840adf460fb18 Junior's Winter Hat — 321Blender · hat3 a62a526d8de74359a975a80572510d37 Gophers Winter Hat — djeustice (клубный логотип: в ролике заменить) · hat7 8120ab4c7d214d77ac34220c10397fa8 Hat Winter 2 — Kiril..Pronichev
- Лица: персонажи Blender Studio (studio.blender.org/characters: Phil, Rex, Victoria, Ellie, Jay, Rain, Snow; CC BY 4.0) · Emoji 016, 062, 064 — HQ3DMOD (CC BY) · 100Avatars и MakeHuman — CC0
## Уроки
- **Автор 29.12: «Ты плохо делаешь лица людей»** → лица не лепить, только готовые персонажи из библиотек.
- Волосы Blender Studio в рендере выключены (частицы без скриптов не работают) → брать коллекцию `*.hair.mesh`. У 100Avatars голову резать по весам костей, лицо к +Y.
- Модификаторы на 60 копиях съели память → деформацию запекать один раз в общий меш.
- `primitive_cube` = 2 м, плоскости с box-проекцией запекать поворот, иначе полосы. Рукав-варежка торцом к камере — «пончик», руки заводить сбоку.
- Мультяшная голова смешнее реалистичной: спокойное лицо видно сразу.
- YouTube 29.12 отвечает 403 → рефы с Dailymotion (`api.dailymotion.com/videos?search=`).
- Планка качества — «Sprite Fright» (Blender Studio, те же герои): один тёплый ключ сбоку + холодный край + почти чёрный фон (`anim.light`), лица крупные (`people.SZ` 1.3–1.5), все смотрят на событие, у каждого своё моргание.
- Глаза Blender Studio сплюснуты: крутить по эллипсоиду, иначе вылезают из век.
## Статус
- 29.12: автор: «Бери мультгероев и смотри ролики, бери мои собранные как качество, ибо мы можем очень хорошо». Лица = мультгерои. Раскадровку не назвал → работаем по «Вечной шаурме». Снимаю пробу движения 6 с (лица в упор + нож у носа).
- 29.12: 5 вариантов лиц (10 кадров) на странице вместе с 3 раскадровками; ждём выбор лиц и раскадровки. Старые 13 кадров — со старыми лицами, переснять. Анимации, звука, голоса ещё нет.
