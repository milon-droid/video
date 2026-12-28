# Инструменты сериала: выбор автора 2026-12-24
Читать только нужную строку: `grep -i "имя" knowledge/instrumenty.md`. Ставить только под сцену, код примера брать частями. Всё бесплатное.
Код примеров: `projects/blackout/storyboard/` (ниже папки оттуда). Рядом всегда Remotion, Three.js, FFmpeg, Qwen3-TTS.

## Берём (15)
| Инструмент | Для чего | Ставить | Пример |
|---|---|---|---|
| Pedalboard | голос в туннеле, автобусе, контузия (рацию, дверь, машину делает FFmpeg) | pip pedalboard 0.9.26 | lib12/zv2.py |
| Blender | место в объёме со светом, 2–3 мин на кадр; картинку потом через `lib9/kist.py` | 5.3.1, уже ставили в /opt/bl | lib9/sets.py |
| Depth Anything | туман, фокус, свет на ФОТО; в наших кадрах слои и так отдельно | pip onnxruntime + depth.onnx (99 МБ) | lib9/depth.py, lib12/dpb.py |
| Pixi Filters | волна, сбой, плёнка, сияние; класть ДО плашек и субтитров | npm pixi.js 8.24.0, pixi-filters 6.1.5 | lib12/pix.js |
| perfect-freehand | надписи от руки, граффити, следы | уже в package.json | lib12/a1.js |
| Rough.js | план и карта от руки | уже в package.json | lib12/a2.js |
| p5.brush | рисунки девочки; `scaleBrushes` звать один раз | npm p5 2.4.0, p5.brush 3.3.2 | lib12/b3.js |
| OpenType | титр по буквам, письмо линией | уже в package.json | lib12/a2.js |
| Visibility Polygon | луч фонаря, который стены останавливают | уже в package.json | lib12/a2.js |
| Rapier 3D | падение и столкновение предметов | npm @dimforge/rapier3d-compat 0.21.0 | lib12/b1.js |
| Yuka | толпа: каждый бежит сам, обходит других | npm yuka 0.7.8 | lib12/a3.js |
| EZ-Tree | деревья любой породы и сезона | npm @dgreenheck/ez-tree 1.1.0 | lib12/b1.js |
| OSRM | настоящий маршрут, часы пути | сайт, ставить не надо | lib12/a4.js |
| astronomy-engine | луна и звёзды на нужную ночь | npm 2.1.19 | lib12/a4.js |
| Manim | схемы (ЭМИ), особенно объёмные | pip manim 0.22.1 | lib12/m2.py |

## Не берём, снова не предлагать
Rhubarb, Mantaflow, Kokoro, Flubber, Culori, Simplex Noise, postprocessing, three.quarks, gl-transitions, Rapier 2D, Taichi, Wave Function Collapse, rembg, Terrain Tiles, NASA, satellite.js, D3 Delaunay; ранее убраны Theatre.js, Zdog, Blender Freestyle, Matter.js.
Взамен: губы по громкости, как сейчас; огонь, дым, искры и вода своими средствами; голоса Qwen; переходы FFmpeg и Remotion; шум `@remotion/noise`.

## Не отмечено автором
MediaPipe (движение с видео): без слова автора не ставить.

## 3D-ролики (Blender): выбор автора 28.12, берём всё (19)
Код примеров: `projects/manul/tools3d/demos.py` (имя функции в скобках).
Geometry Nodes (geonodes), Manifold (manifold), Poly Haven (polyhaven), ambientCG (ambientcg), OpenStreetMap (osm), Human Base Meshes (human), объёмный свет (volume), физика твёрдых тел (rigid), океан (ocean), ткань (cloth), CMU Motion Capture (mocap), MuJoCo (mujoco), разлом Вороного (voronoi), BodyParts3D (bodyparts, CC BY-SA!), Protein Data Bank (pdb), Smithsonian 3D (mammoth), NASA 3D (nasa), Solar System Scope (planets, CC BY), Khronos glTF (fox, CC BY). Мягкие тела (soft) не советовал.
Вторая партия (`demos2.py`), ждёт выбора: Camera Shakify, пролёт по кривой, Вертиго, смаз, COLMAP, PySceneDetect, iNaturalist, GBIF, Rigify, пружинки, стадо, ICT FaceKit, реакция-диффузия, карандаш, небо, Landlab, следы, RIFE, Real-ESRGAN, color-matcher, librosa.
