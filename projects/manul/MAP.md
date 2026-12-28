# Манул — проба 11 с (28.12). Blender 5.3 как модуль Python (`pip install bpy scikit-image scipy opencv-python-headless`), Cycles CPU
- `src/timing.py` — планы и длительности · `src/cues.py` — голос и титры · `src/pose.py` — поза и камера по планам
- `src/cat.py` — форма (SDF → сетка) и шерсть (кривые numpy, цвет по зонам) · `src/scene.py` — степь, свет, рендер кадров
- `src/grade.py` — цвет под референс · `src/final.py` — титры + MP4 · `src/audio.py <музыка> <сек>` — звук
- Проба кадра: `python3 src/scene.py --frames 32,90 --scale .5 --spp 8 --hair .6 --out /tmp/x` (~9 с на кадр)
- Чистовой 720×1280: два процесса `--frames 0-263 --step 2` / `1-263 --step 2`, `--spp 8`; готовые кадры пропускает.
- Быстрая шерсть: диффузный шейдер с нормалью кожи (`nrm`) вместо Principled Hair — 12–19 с против 125.
- Факт: садится лапами на хвост от холода — National Zoo (Smithsonian), Panthera, Live Science.
- Музыка: «Scheming Weasel (slower)» Kevin MacLeod (incompetech.com), CC BY 4.0; шаги — Oculus Audio Pack by Meta (CC BY 4.0). Указать в подписи.
- `tools3d/demos.py <имя|all> [--test кадр]` — 20 живых примеров 3D-инструментов; `page.py <вывод>` + `page.html` — страница «3D: идеи и инструменты» (ролик, идеи, выбор автора).
- `src/calm.py` — после рендера, до `final.py`: убирает рябь шерсти (соседние кадры сдвигаются по движению и усредняются), ~2,5 мин.
## Статус 28.12
- Проба готова и отправлена: `render/manul-proba-720.mp4` (11 с). Страница: https://claude.ai/artifact/KQjfkpcoMCMiSfYE2eAjKR. Ждём отзыв о качестве, выбор идеи и инструментов.
- Порядок: `scene.py` (2 процесса чёт/нечёт, ~2 ч на 264 кадра) → `audio.py` → `calm.py` → `final.py`.
- Слабее примера: мир беднее (мало растений и мелочей), шерсть на груди слишком прямая.
- Канал-пример @3dstep2step: 15 роликов за 13–28.12 = 30,4 млн просмотров; лучший «Как построить дом на колёсах» 6,6 млн.
- Подпись к посту: Music: «Scheming Weasel (slower)» Kevin MacLeod, CC BY 4.0. Sounds: Oculus Audio Pack by Meta (CC BY 4.0).
- 28.12 вечер: качество пробы принято («пойдёт», но коротко). Тема: звери степей Казахстана; герои и факты с оговорками в `tools3d/page2.py` (список A), советую начать с черепахи «Зонд-5». Ждём выбор героя и инструментов второй партии.
