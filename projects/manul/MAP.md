# Манул — проба 11 с (28.12). Blender 5.3 как модуль Python (`pip install bpy scikit-image scipy opencv-python-headless`), Cycles CPU
- `src/timing.py` — планы и длительности · `src/cues.py` — голос и титры · `src/pose.py` — поза и камера по планам
- `src/cat.py` — форма (SDF → сетка) и шерсть (кривые numpy, цвет по зонам) · `src/scene.py` — степь, свет, рендер кадров
- `src/grade.py` — цвет под референс · `src/final.py` — титры + MP4 · `src/audio.py <музыка> <сек>` — звук
- Проба кадра: `python3 src/scene.py --frames 32,90 --scale .5 --spp 8 --hair .6 --out /tmp/x` (~9 с на кадр)
- Чистовой 720×1280: два процесса `--frames 0-263 --step 2` / `1-263 --step 2`, `--spp 8`; готовые кадры пропускает.
- Быстрая шерсть: диффузный шейдер с нормалью кожи (`nrm`) вместо Principled Hair — 12–19 с против 125.
- Факт: садится лапами на хвост от холода — National Zoo (Smithsonian), Panthera, Live Science.
- Музыка: «Scheming Weasel (slower)» Kevin MacLeod (incompetech.com), CC BY 4.0; шаги — Oculus Audio Pack by Meta (CC BY 4.0). Указать в подписи.
