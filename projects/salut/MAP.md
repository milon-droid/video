# Карта «Салюта» (всё в src/, из корня проекта)
1. `bash get-mus.sh`; большие модели — `BIG` (Poly Haven: список в `s3d.py`: небо kloppenheim_07/belfast_sunset/qwantani_moonrise/cobblestone_street_night 4K, tree_small_02, island_tree_02, grass_medium_01/02, shrub_01/03, boulder_01, street_lamp_01, weed_plant_02, dry_branches_medium_01; машина `car/new.glb` — find3d.py get cfaabdec…).
2. Голос: `lines.py` (текст и ударения) → `golos.sh [id,…]` → `golos2.sh` (темп, паузы, слова).
3. `timeline.py` — монтажный лист (кусок = реплика + слово + источник) → `timeline.json`, `plany.json` (длина и метки 3D-планов), `ui/timeline.js`.
4. 3D: `s3d.py` (планы), `vse3d.sh <папка>` — вся съёмка; проба `snyat.sh <папка> план:fps:моменты`. Один Blender за раз.
5. `rife3.sh` — до 30 к/с. Съёмка авторов: `syomka.sh <ролики> <папка>`.
6. `kadry.py` — 3D + огонь (`ogni.py`: вспышки, факелы, искры, волна звука, молния) + съёмка → кадры; `ui/kino.js` — слова и стеклянные окна; `list.js` — лист/фильм; `audio.py <ролики>` — звук; `sborka.sh` — всё вместе.
7. Версии: `versiya.sh a|b <3D> <ролики> <рабочая> <выход>`; 3D не переснимается — время плана тянется по меткам (`staroe()` в `kadry.py`).
