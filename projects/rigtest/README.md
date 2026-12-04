# Тест библиотек 2D-скелета (Диас из «Blackout»)
Сцена: стол → руки на стол → садится → откидывается, ноги на стол → встаёт → идёт к дивану → садится → ложится. 15,5 с.

## 1. DragonBones (`dragonbones/`), 2026-12-04
- Библиотека: `pixi-dragonbones-runtime` 8 (MIT) + Pixi 8. Данные скелета (формат DragonBones 5.5) собираются кодом: `src/build.js`
  (атлас из SVG-частей `src/parts.js`, кости, меши с весами для рукавов/брюк/корпуса).
- Позы: `src/pose.js` (FK + IK на 2 звена, выбор стороны сустава по `pole`), постановка — `src/timeline.js` (треки ключей, монотонный сплайн).
- Сборка: `npx esbuild src/main.js --bundle --format=iife --outfile=bundle.js`; превью `node ../sheet.mjs scene.html out.png 0 2.5 5`;
  рендер `node ../../../tools/render.mjs scene.html -o render/test-720.mp4 --scale 0.6667` (≈15 с).
- Итог: колени/локти гнутся плавно (меш), руки на столе держатся точно. Слабо: «руки за голову» в профиль закрывают лицо,
  ближний локоть лёжа уходит в диван, поворот — сплющиванием, рисовка профиля новая (не из сериала).

## Тест №2 — CMU mocap (записи движений реальных людей) + профиль Диаса в стиле Blackout
- Данные: CMU Graphics Lab Motion Capture (бесплатно, в т.ч. для коммерции). BVH → вид сбоку: `mocap/mocap.py`.
- Сборка сцены: `python3 mocap/build.py` → `pose.json` (копия в `blackout/remotion/src/rigtest/pose.json`), с проверкой суставов и касаний.
- Из записей: сесть на стул (14_31), встать, ходьба (07_01), сесть на диван. Вручную по ключам + автопроверки: ноги на стол, лечь на диван.
- Рисовка: `blackout/remotion/src/rigtest/ProfileDias.tsx` (Cel, rimLit, Hand из arm.tsx), сцена `MocapTest.tsx`, композиции MocapTest / MocapTest-720.
- Эмоции анфас: `blackout/remotion/src/s1/EmoTest.tsx` (параметры лица `bs` в rig.tsx).

## Тест №3 — те же движения на Диасе из сериала (Person, rig.tsx)
- `RIG=bo python3 mocap/build.py mocap/pose-bo.json` — позы в пропорциях Person; `MODE=keys` — без записей, всё по ключам.
- `python3 mocap/front.py mocap/pose-bo.json …/src/rigtest/front.json` — ракурс сериала (¾/анфас), мебель.
- Композиции: FrontTest (записи, ракурс сериала), KeysTest (ключи, «как в сериале, но лучше»), SideBoTest (сбоку: тело в профиль + голова Person).

