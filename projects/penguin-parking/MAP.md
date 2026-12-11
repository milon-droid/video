# Code map: penguin-parking

- `config.json`: size, fps, 11 shots (frames, light), on-screen texts.
- `src/main.js`: renderer, `window.renderFrame(t)`; `carState(id,t,shot)` = acting per shot; `cameraFor(t,shot)` = camera per shot; owner timing (`ownerPose`, `setOwner`); captions (`TEXT_Y`, `setText`); snow, haze, exhaust per shot.
- `src/layout.js`: `CAST` (16 cars, rows), `ROWS`, spiral `SP`, `spiralAt`, `slotsFor`; `buildMotion(cfg)` = roll-in scheduler with collision check, time warp for shot 5 (`RATE`), huddle waves for shot 7; returns `pose(id,t)` and `info`.
- `src/cars.js`: `makeCar(type,color,{battery})` and `car.set(...)` (controls in `notes/cars.md`). `src/dims.js`: sizes and `footprint`.
- `src/set.js`: courtyard, four blocks, windows, door + porch (`setDoor`), streetlamp, thermometer (`setThermo`, `thermoPos`), lights `setLight('night'|'dawn')`, ground tyre tracks (`drawGround`).
- `src/owner.js`: the owner (coat, ushanka, key fob), `set({x,z,walking,armUp,led,headYaw,...})`.
- `src/fx.js`: snow, warm haze, exhaust (shader particles).
- `scripts/check-config.mjs`, `scripts/test-layout.mjs` (`npm test`), `scripts/sheet.mjs` (preview sheets).
