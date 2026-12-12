# Penguin Parking (3D short, 46 s, vertical)

Cars in a frozen courtyard huddle in a spiral overnight, like emperor penguins. All 3D is code (three.js), rendered frame by frame in headless Chromium.

- Output: 720 × 1280, 24 fps, 1104 frames, 46.00 s, H.264, no audio (sound cues: `notes/sound_cues.md`).
- Timing for every shot lives in one file: `config.json`.
- Car controls: `notes/cars.md`. Code map: `MAP.md`. Original brief: `brief-source.md`.

## Commands (run in this folder)

| Step | Command |
| --- | --- |
| Install | `npm install` |
| Build the scene | `npm run build` |
| Check timing and that no cars overlap (rows, roll-in, waves) | `npm test` |
| One still | `node ../../tools/render.mjs index.html --still 21.0 -o previews/still.png` |
| Contact sheet of chosen moments (seconds, `f123` = frame, `s5` = middle of shot 5; `SAFE=1` draws the safe area) | `SCALE=.3 node scripts/sheet.mjs previews/sheet.jpg 1.5 4 8 s5 21 27` |
| Full video, 720 × 1280 | `node ../../tools/render.mjs index.html -o render/penguin_parking_720_silent.mp4 --workers 4` |

A full render takes about 10–15 minutes in the cloud container with 4 workers.
