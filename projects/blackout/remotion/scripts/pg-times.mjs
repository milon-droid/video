// времена планов прогрева → progrev/pg-times.json (для музыки)
import { FILMS, build } from '../src/pg/films.mjs'; import fs from 'node:fs'; const R = {};
for (const k in FILMS) { const F = build(k); R[k] = { ...Object.fromEntries(F.SHOTS.map(s => [s.id, +s.a.toFixed(3)])), _d: +F.DUR.toFixed(3) }; if (k === 'show') R.show_dark = +(F.V.v10.t + F.V.v10.d - .06).toFixed(3); }
fs.writeFileSync(new URL('../../progrev/pg-times.json', import.meta.url), JSON.stringify(R)); console.log(Object.keys(R).map(k => k + ' ' + (R[k]._d ?? R[k])).join(' · '));
