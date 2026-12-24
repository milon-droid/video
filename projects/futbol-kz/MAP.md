# Карта
**Сейчас (v2, 12 роликов ≤ 20 с)** — `remotion2/` (`npm i --legacy-peer-deps`):
- Тексты `scripts2.py` → `voice/v2.json`; голос `cd projects/futbol-kz && ELEVEN_USER_ASKED=1 python3 ../../tools/vo-eleven-kz.py voice/v2.json remotion2/public/vo`; `timeline.py` → `src/timeline.json` (паузы G, ускорение ≤ 1,24, потолок 19,9 с).
- `src/k.tsx` комплект: `at(v, реплика, слово)`, Kin (текст GSAP), Subs, Photo (параллакс по глубине), Gl/Cam, Ball, Stadium, Goal (сетка), Keeper, Cup, Label, Confetti, Fit, Box, spring. Сцены: `V1…V6.tsx` = f1–f6 (3D/фото), `G.tsx` = g1–g6 (пересобранные первые шесть).
- Физика `node bake.mjs` → `public/balls.bin` (не в git). Лист кадров: `node scripts/sheet.mjs out.jpg f1:0,3 g2:5`.
- Звук из корня: `python3 projects/futbol-kz/build-audio.py [f1 …]` → `public/mix/<id>.wav` и `-nomusic.wav`; отрывки музыки и трибун в `music/`.
- Рендер из `remotion2`: `bash ../build-video.sh f1 g2`; только звук поменять — `MUX=1 bash ../build-video.sh f1`. Итог `site/v/` (не в git).
- Сайт `python3 build-site.py` → `site/index.html`; артефакт slug `e5c7ef19-4f56-4f1c-be78-76d2fecbe871`, capability `downloads`.
**Старое (v1, хуки 7–13 с)** — `remotion/`, `scripts.py`, `build-sfx.py`, `build-hooks.sh`.
