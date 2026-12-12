# Cars and their controls

Four original stylised cars, built in code (`src/cars.js`, sizes in `src/dims.js`). No brands, no real designs.

| Type | Length × width | Role |
| --- | --- | --- |
| `hatch` | 3.7 × 1.74 m | small old hatchback (hero, red `#c9473c`) |
| `suv` | 4.7 × 2.0 m | big SUV (leader, dark blue-grey `#2f3b4c`) |
| `sedan` | 4.5 × 1.8 m | sedan |
| `van` | 4.8 × 1.95 m | van |

Colour variants: any colour is passed to `makeCar(type, color)`. The lot holds 16 cars (list in `src/layout.js`, `CAST`).

## Controls: `car.set({...})`

| Control | Range | What it does |
| --- | --- | --- |
| `x`, `z`, `heading` | metres, radians | position and direction on the ground |
| `eyes` | 0–1 | headlight brightness (the "eyes"), also the beam and the light pool on the snow |
| `eyeL`, `eyeR` | 0–1 | each headlight on its own (multiplied by `eyes`), for a wink |
| `lidL`, `lidR` | 0–1 | eyelid over each headlight (body-coloured lid comes down; 1 = closed) |
| `warm` | 0–1 | headlight colour from cold white to warm orange |
| `hazard` | 0/1 | all four orange indicators on |
| `tail` | 0–1 | rear lights |
| `beams` | 0–1 | light cones in the air (snow catches them) |
| `mirrors` | 0–1 | side mirrors folded in (1 = folded) |
| `wiper` | 0–1 | wiper sweep across the windshield |
| `squash` | about −0.05…0.05 | body squash/stretch (shiver, startle, happy bounce) |
| `shiver` | time in s, 0 = off | small fast body shake driven by time |
| `frost` | 0–1 | frost grows over the glass from the edges |
| `bodyFrost` | 0–1 | frost and snow on the body |
| `roll` | metres | wheel turning (distance travelled) |
| `battery` | `{ level: 0–1, on: bool }` | hatchback only: battery icon on the windshield; `on: false` hides it (blink), `level` fills it (red → yellow → green) |

Example:

```js
const car = makeCar('hatch', '#c9473c', { battery: true });
car.set({ x: 4, z: 0, heading: 0, eyes: .8, eyeR: 0, lidL: .5, hazard: 1, mirrors: 1, frost: .6, battery: { level: .2, on: true } });
```
