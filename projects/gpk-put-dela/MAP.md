# gpk-put-dela — карта

Моушн-ролик «Путь дела в суде» по ГПК РК, 60 с, 8 сцен × 7,5 с, голос за кадром (ElevenLabs «Ivan» от пользователя, 2026-12-11). Стиль — HTML-инструменты `projects/gpk-trainer/`.

- `src/timeline.js` — ВСЁ содержание: тексты сцен (hud, chip, big, plate, sub), моменты событий `ev`, общие тайминги `T`, звуки `cues()`.
- `src/ep1.js` — код кадра (canvas): `ILL[0..7]` иллюстрации, `card()` карточка, `words()` крупное слово/плашка/субтитр, `hud()` дорожка 7 шагов; раскладка `LY` — вертикаль или горизонталь.
- `src/ep1.html` — вертикаль 9:16 (1080×1920); `src/ep1-wide.html` — горизонталь 16:9 (1920×1080, `window.WIDE`) для монитора на сайте `gpk-trainer/vse-v-odnom`: карточка слева (×1.14), слово, плашка и субтитр — колонкой справа, дорожка шагов сверху. Тексты и тайминги общие, звук тот же.
  Все надписи — через `text-fit.js` (txt/plate/boxFor). Холст в пикселях устройства: `--scale 0.6667` = честные 720p, `--scale 2` = 4K.
- Голос: исходники `assets/voice/s0..s7.mp3` (по реплике на сцену) → `bash src/prep-vo.sh` → `assets/vo/final/` (не в git); старт в сцене на `VO.at` = 0,3 с, слова субтитра — `VO.words` (по голосу). Голос — cue `file` из `cues()`, фон под ним приглушается сам (`tools/sfx.py`); баланс `python3 tools/vo-balance.py projects/gpk-put-dela/sfx.json --duration 60` (≈ +9–10 дБ).
- `src/make-sfx.cjs` → `sfx.json` → `tools/sfx.py` → `assets/sfx.wav`; музыка `assets/music.wav` (synthwave 96 BPM, такт = 2,5 с, сцена = 3 такта).

Сборка:
```
bash projects/gpk-put-dela/src/prep-vo.sh
node projects/gpk-put-dela/src/make-sfx.cjs
python3 tools/music.py -o projects/gpk-put-dela/assets/music.wav --duration 60 --style synthwave --bpm 96
python3 tools/sfx.py projects/gpk-put-dela/sfx.json -o projects/gpk-put-dela/assets/sfx.wav --duration 60
node tools/render.mjs projects/gpk-put-dela/src/ep1.html -o projects/gpk-put-dela/render/raw720.mp4 --scale 0.6667
python3 tools/master.py projects/gpk-put-dela/render/raw720.mp4 projects/gpk-put-dela/render/gpk-put-dela-720p.mp4 --audio projects/gpk-put-dela/assets/sfx.wav
```
Горизонталь (тот же звук):
```
node tools/render.mjs projects/gpk-put-dela/src/ep1-wide.html -o projects/gpk-put-dela/render/raw720w.mp4 --scale 0.6667
python3 tools/master.py projects/gpk-put-dela/render/raw720w.mp4 projects/gpk-put-dela/render/gpk-put-dela-720p-wide.mp4 --audio projects/gpk-put-dela/assets/sfx.wav
```
Правка одной сцены: `render.mjs --from a --to b` + `tools/patch.py`.
