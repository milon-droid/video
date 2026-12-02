# MIKE — карта кода
- `vo/lines.json` → Qwen (`~/.venvs/qwentts/bin/python tools/vo-qwen.py projects/mike/vo/lines.json -o projects/mike/vo/q1 --lang English --cands 2`,
  клон голоса кота `vo/ref-cat-h1.wav`) → `vo/assemble.py` (паузы GAP, слова faster-whisper) → `vo/vo-full.wav` + `remotion/src/timeline.json`.
- `cues.py` → `cues.json` → `tools/sfx.py` → `render/sfx.wav` (голос внутри) → `tools/master.py`.
- `remotion/src/Full.tsx` — весь ролик: сцены по репликам, события по словам (`K`), субтитры `Caps`, финальное табло `Final`.
- `Film.tsx` — архив: `Photo` (фото на всю высоту + размытый фон + вырезка `public/cut/<id>.png` для параллакса), `Print`, `FilmFx` (зерно,
  пыль, царапины), `Credit`, `Circle`, `Type`, `Stamp`, `Flash`. Координаты меток — в px фото через `toScr`.
- `Scenes.tsx` — рисованные сцены: `Farm` (топор), `XrayHud`/`XrayYou`, `Report`, `Spread` (LIFE), `Boardwalk` (балаган, моряки, 25¢),
  `Ledger`, `JobCard`, `Scale`, `Mail`, `SeenPhone`, `Motel` (+шприц), `Pulse`, `Festival` (фото пользователя u1–u4).
- `tools/cut.py ID` — вырезка героя (контур POLY + GrabCut).
- Превью: `cd remotion && SCALE=.3 node scripts/still.mjs Full <dir> <секунды…>`.
