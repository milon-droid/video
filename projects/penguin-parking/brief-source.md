# 3D short: script and ideas

Dec 11, 2026 · @akk

## Penguin Parking for Claude Code: project brief

Start a new Claude Code session in an empty project folder and paste this brief first. Then paste the prompts below one at a time, and check each result before the next. Claude Code writes all the code, builds every scene and renders the video itself, so you never open a 3D app.

```text
PROJECT BRIEF: PENGUIN PARKING
Save this brief as BRIEF.md in the project folder and follow it in every later step.

What we are making
A 46-second vertical 3D animated short for YouTube Shorts and Instagram Reels.
Output: 1080 x 1920 pixels, 24 frames per second, 1104 frames in total.
No dialogue. The cars "talk" only with headlights, hazard lights, wipers and small body movements.

How it gets made
You (Claude Code) build, animate and render everything in code, from the terminal.
I will not open any 3D app or editor. Choose a code-only route you can install and run
yourself: a code-driven 3D library or renderer that draws each frame to an image, plus a
tool that joins the frames into an MP4. Everything must run from scripts on my computer.

Story
On the coldest night of the year (minus 32 C), the cars in a snowy courtyard parking lot
between apartment blocks quietly roll into a tight huddle, like emperor penguins, to keep
their batteries warm. The huddle moves in slow waves so every car gets a turn in the warm
center. A small old hatchback that was freezing at the edge ends the night fully charged.
At dawn an owner comes out, finds every car packed in a spiral, and the hatchback starts
on the first try. The big SUV winks one headlight at the camera.

Shot list (frames at 24 fps)
1  0:00-0:03  frames 1-72      Top-down drone descent at dawn: all cars in one tight spiral, empty spaces around.
2  0:03-0:06  frames 73-144    Street level, night before: cars in neat rows under a streetlamp, balcony thermometer drops.
3  0:06-0:10  frames 145-240   Close-up: frost creeps over the hatchback; headlights flicker like shivering; battery icon blinks.
4  0:10-0:14  frames 241-336   Wide pan: the SUV blinks its hazards twice; car after car blinks back.
5  0:14-0:19  frames 337-456   Top-down: cars roll silently to the center, mirrors fold in, pack into a huddle.
6  0:19-0:24  frames 457-576   Low angle inside the huddle: warm haze rises, frost melts.
7  0:24-0:30  frames 577-720   Top-down time-lapse: huddle ripples in waves; hatchback pushed to the edge, frosts, pulled back in.
8  0:30-0:33  frames 721-792   Close-up: hatchback in the center, battery icon fills, headlights steady and warm.
9  0:33-0:37  frames 793-888   Wide, morning light: apartment door opens; every car freezes in place.
10 0:37-0:42  frames 889-1008  Medium: bundled-up owner stares, turns the hatchback's key, it starts first try, owner looks around.
11 0:42-0:46  frames 1009-1104 Close-up: the SUV's headlight blinks once like a wink.

On-screen text (exact wording)
Shot 1: "-32°C. Nobody parked like this."
Shot 2: "Last night, 2:00 AM"
Shot 6: "To survive the night, they share warmth."
Shot 11: "Emperor penguins do this too."

Look and style
- Stylised and soft, not photoreal. Rounded, simple shapes built from code.
- Cars are generic and original: no real brands, logos or recognisable car designs. Headlights read as eyes.
- Night: cold blue moonlight with one warm orange streetlamp and warm lit windows. Dawn: pale pink and blue.
- Snow on everything, visible frost on glass, a warm haze rising from the huddle.

Cast and set
- Hatchback (small, old, the hero), SUV (big, the leader), sedan, van. Copies in other colors fill the lot to 12-20 cars.
- Owner: bundled in a long coat, scarf and fur hat, face mostly hidden. Only in shot 10.
- Courtyard lot between apartment blocks, parking lines under snow, one streetlamp, a door with a small porch, a balcony thermometer.

Rules for every step
- Build everything from scripts that can be re-run from scratch, so a change never needs manual work.
- Keep one config file with resolution, fps and the shot frame ranges above, and read timing only from it.
- Every step can render a fast low-resolution preview, so I can check work without waiting for full quality.
- Keep key action inside the middle 60% of the frame, clear of the Shorts and Reels buttons.
- Install only well-known libraries and tools, and tell me what you install and why before you do.
- Do not download music, sound effects, models or textures. Ask me first if something is needed.
- After each step, show me how to check the result, and stop.
```

## Penguin Parking for Claude Code: 10 prompts

Paste these in order, one per step. Each says what to build, what to save and how to check it. If a check fails, tell Claude Code what you saw before moving on.

### 1. Code-only setup and a test render

```text
Read BRIEF.md. Check my operating system, graphics card and what is already installed. Then pick the code-only route you will use to build, animate and render the whole short in code, and explain in a short paragraph why it suits this project and my machine, what you need to install, and roughly how long one full-quality frame will take. Wait for my OK before installing anything.
After my OK, install it, create the project folders (scripts, previews, renders, notes) and a config file with resolution, fps and the 11 shot frame ranges from the brief, plus a README that explains how to re-run each step with one command.
Check: render one 1080 x 1920 test frame with a lit cube on snow into previews/test.png, join 48 test frames into previews/test.mp4, and run a script that confirms the shot ranges add up to 1104 frames.
```

### 2. Courtyard set and lighting

```text
Build the courtyard parking lot from BRIEF.md: apartment blocks with some lit windows, parking lines under snow, one streetlamp, a door with a small porch, a balcony thermometer. Make two lighting setups that can be switched by a setting: night (cold blue moon, warm orange streetlamp) and dawn (pale pink and blue). Keep it in one script that rebuilds the set from scratch.
Check: render four low-resolution stills (top-down and street level, night and dawn) into previews/set/ and show me the file paths.
```

### 3. The four car characters

```text
Build four original, stylised cars: a small old hatchback, a big SUV, a sedan and a van. No real brands or recognisable designs. Each car needs controls for: headlight brightness (the eyes), one headlight on its own for a wink, hazard lights, folding mirrors, a wiper, and a small body squash for shivering. The hatchback also needs a dashboard battery icon that can blink and fill. Add color variants so the lot can hold 12 to 20 cars. List every control in notes/cars.md.
Check: render a lineup of the four cars side by side, plus each control switched on, into previews/cars/.
```

### 4. Car layout and huddle paths

```text
Place 12 to 20 cars in the lot in neat rows (the night layout for shots 2-4). Then design the final tight spiral huddle in the middle (used in shots 1 and 5-11) and smooth rolling paths from rows to huddle. The hatchback starts at the end of a row.
Check: write a test that confirms no two cars overlap at the start, the end and every 12th frame of the roll-in, and render top-down stills of the row layout and the spiral into previews/layout/.
```

### 5. Car animation, shot by shot

```text
Animate the cars using only the frame ranges in the config:
shot 3 hatchback shivers, headlights flicker, battery icon blinks;
shot 4 SUV blinks its hazards twice, then the other cars answer one after another;
shot 5 all cars roll to the center along the paths, mirrors fold in;
shot 7 the huddle ripples in slow waves (edge cars move in, center cars drift out), the hatchback is pushed to the edge and pulled back in;
shot 8 the hatchback's battery icon fills and its headlights turn steady;
shot 9 every car stops dead;
shot 10 the hatchback's lights come on as its engine starts;
shot 11 the SUV winks one headlight.
Check: make a fast low-resolution preview video of shots 3 to 11 into previews/anim/ and tell me the frame where each action happens.
```

### 6. The owner

```text
Build the owner: a simple figure bundled in a long coat, scarf and fur hat, face mostly hidden. Animate them in shot 10 only: walk from the porch to the hatchback, turn the key, look around suspiciously.
Check: a low-resolution preview of shot 10 into previews/owner/.
```

### 7. Cameras for all 11 shots

```text
Create one camera per shot matching the camera notes in BRIEF.md: drone descent (1), street-level wide (2), close-ups (3, 8, 11), slow pan (4), top-down (5, 7), low angle inside the huddle (6), wide static (9), medium (10). Switch cameras automatically at each shot's first frame. Keep the action inside the middle 60% of the 1080 x 1920 frame.
Check: render the first and last frame of every shot with a safe-area guide drawn on top into previews/cameras/, and list any shot where the action leaves the safe area.
```

### 8. Snow, frost and warm haze

```text
Add the effects: snow on the ground with tire tracks that appear as cars roll, light falling snow, frost spreading over windshields (one control from clear to fully frosted), the frost melting in shot 6, and a warm haze rising from the huddle in shots 6-8. Keep render time low and tell me which effect costs the most.
Check: low-resolution previews of shots 3, 6 and 7 into previews/effects/.
```

### 9. On-screen text and sound cue sheet

```text
Add the four on-screen text lines from BRIEF.md at their shots, in a clean, readable font, inside the safe area. Do not add any audio. Instead write notes/sound_cues.md: every sound and music cue from the shot list with its start frame and time (for example wind, frost crackle, indicator clicks, tires on snow, documentary-style music, door creak, engine start, final music hit), so I can add royalty-free sounds in my video editor.
Check: show me the cue sheet and a still of each text line on screen.
```

### 10. Full preview, then final render

```text
First render a fast low-resolution preview of all 46 seconds into previews/full_preview.mp4 and wait for my notes.
After I approve, set up the final render: 1080 x 1920, 24 fps, render to an image sequence in renders/ so a crash does not lose work, then join the frames into renders/penguin_parking.mp4. Estimate the render time on my machine before starting.
Check: confirm the final video is exactly 46 seconds long and 1080 x 1920, and tell me its file size.
```

## Winter and New Year ideas

Three winter ideas with no close copy found in web searches. None uses Santa, elves, toys coming alive, snowmen, or a Grinch-style story. Web search cannot see inside the TikTok, Reels or Shorts feeds, so search the key words there for a minute before you start.

| Idea | High concept | Closest existing work found | Verdict |
| --- | --- | --- | --- |
| 1. Penguin Parking | On the coldest night of the year, the cars in a parking lot quietly roll into a penguin huddle to keep their batteries warm. | An Audi stop-motion holiday ad with toy cars playing in snow (a Rudolph remake, no huddle) and science articles on penguin huddles. | No copy found. Works in any country with real winters. |
| 2. Twelve Chimes | The New Year wish on a scrap of paper has only 12 clock chimes to be written, burned and dropped into the champagne before midnight ends, told from the wish's side as a race. | The tradition itself, recorded in a folklore archive. No animated version found. | No copy found. Strongest with viewers from Kazakhstan, Russia and nearby countries who know the ritual. |
| 3. Icicle Ambition | Every icicle on a roof is racing to grow down to the ground and become a real ice pillar before the spring thaw. | Icicle and ice shorts about melting or love stories, none with this goal. | No copy found. Simple to build, quieter joke. |

One more idea was dropped: breath in the cold showing what people almost said. The ad film Love is in the Air already told a love story through a couple's breath.

## Chosen for the next short: Penguin Parking

At minus 32°C, the cars in a courtyard parking lot huddle like emperor penguins overnight, taking turns at the cold edge, and the owners find them in a tight spiral at dawn.

- **Hook:** the first frame is a top-down shot of every car packed in a spiral in the middle of an empty lot. People stop to work out how it happened.
- **Why it is new:** cars with personality are common, but a penguin huddle is a specific, real behavior no one has given them.
- **Real payoff:** emperor penguin huddles really move in waves, so each bird gets time in the warm center and none stays on the edge.
- **Relatable:** anyone who has tried to start a car at minus 30 knows the feeling, which makes it shareable.
- **Build:** use simple generic car shapes, not real brands, so the cars read as characters and avoid copying any car design.

## Penguin Parking: shot-by-shot script

Vertical 9:16, 46 seconds, 11 shots. No dialogue, so it works in any language. The cars "speak" only through headlights, hazard lights and wipers. Keep the action in the middle 60% of the frame.

| # | Time | Camera | Action | Sound and music | On-screen text |
| --- | --- | --- | --- | --- | --- |
| 1 | 0:00–0:03 | Top-down drone shot, slow descent | Dawn over a snowy courtyard between apartment blocks. Every car is packed into one tight spiral in the middle. All the marked spaces are empty. | Wind, a crow, silence | −32°C. Nobody parked like this. |
| 2 | 0:03–0:06 | Street level, wide, static | The night before: cars parked in neat rows under a streetlamp. A balcony thermometer drops fast. | Low hum, crackle of frost | Last night, 2:00 AM |
| 3 | 0:06–0:10 | Close-up on a small old hatchback at the end of a row | Frost creeps over its windshield. Its headlights flicker weakly like shivering. A battery icon blinks on the dashboard. | Tiny electrical whine | None |
| 4 | 0:10–0:14 | Wide, slow pan | A big SUV blinks its hazard lights twice. Across the lot, one car after another blinks back. | Indicator clicks building into a rhythm | None |
| 5 | 0:14–0:19 | Top-down | The cars roll silently toward the center, mirrors folding in, packing nose to tail into a huddle. | Tires crunching snow, then a soft nature-documentary score | None |
| 6 | 0:19–0:24 | Low angle inside the huddle | Warm haze rises between the cars. Frost on their bodies starts to melt. | Score swells gently | To survive the night, they share warmth. |
| 7 | 0:24–0:30 | Top-down time-lapse | The huddle ripples in slow waves. Cars on the cold edge work inward while warm ones drift out. The hatchback gets pushed to the edge, frosts over, then the next wave pulls it back in. | Score continues, soft whoosh with each wave | None |
| 8 | 0:30–0:33 | Close-up on the hatchback, now in the center | Its battery icon fills up. Its headlights glow steady and warm. | Small content chime | None |
| 9 | 0:33–0:37 | Wide, static, morning light | An apartment door opens. Every car freezes in place, with no time to go back. | Door creak, music cuts | None |
| 10 | 0:37–0:42 | Medium shot on the owner | A bundled-up owner stares at the spiral, walks to the hatchback and turns the key. It starts on the first try. The owner looks around, suspicious. | Engine starts cleanly | None |
| 11 | 0:42–0:46 | Close-up on the SUV's headlight | One headlight blinks at the camera like a wink. | Final music hit | Emperor penguins do this too. |

The penguin science holds: emperor penguin huddles move in small waves, and the constant reshuffling gives each bird time in the warm center.

## Penguin Parking: 3D build list

One set, four car models and a few props. The cars barely need rigs: they roll, blink and tilt, so most of the work is lighting, snow and frost.

| Item | Type | Used in shots | Notes |
| --- | --- | --- | --- |
| Hatchback | Character | 3, 7, 8, 10 | Small, old, rounded generic car. Headlights as eyes, slight body squash for shivering, dashboard with a battery icon. |
| SUV | Character | 4, 11 | Big boxy generic car, the leader. Hazard lights and one headlight that can wink. |
| Other cars | Characters | 1, 4–7, 9 | Two or three more generic shapes (sedan, van, pickup) in different colors, copied to fill the lot with 12 to 20 cars. |
| Owner | Character | 10 | Bundled in a long coat, scarf and fur hat, face mostly hidden. A simple walk and a confused head turn. |
| Courtyard lot | Set | 1–11 | Snowy lot between apartment blocks with lit windows, painted space lines under snow, one streetlamp, a door with a small porch. |
| Snow and frost | Effects | 1–7 | Snow on the ground with tire tracks, frost spreading on glass, warm haze rising from the huddle. |
| Props | Props | 2, 10 | Balcony thermometer, car key. |

If time is short, drop shot 6 and shorten the time-lapse in shot 7.

## Science ideas

All three turn a real rule of physics or geology into a comedy rule, and web searches found no story or character version of any of them, only teaching diagrams and research. Web search cannot see inside the TikTok, Reels or Shorts feeds, so a one-minute search there on the key words is still worth doing before you start.

| Idea | High concept | Closest existing work found | Verdict |
| --- | --- | --- | --- |
| 1. Shadow Zone | After an earthquake, two seismic waves race through the Earth, but the liquid outer core runs airport security and shear waves are not allowed through. | Teaching animations from IRIS and USGS: diagrams with no characters or story. | No story version found. Broad appeal: everyone knows earthquakes and airport rules. |
| 2. Methane Hotel | A coal seam is a hotel where methane molecules have clung to the walls for millions of years. A well drills in, the pressure drops, and every guest checks out at once. | Research papers and molecular simulation images only. | Nothing close found. Strong niche identity, smaller audience. |
| 3. Capillary Climbers | Water molecules climb a glass tube as a roped mountaineering team, and the thinner the tube, the higher they get. | Kids' experiment videos and teaching diagrams. | Nothing close found. Easy to model, gentler joke. |

## Science pick: Shadow Zone

The Earth's liquid outer core works like airport security: fast P-waves pass, wobbly S-waves are turned back, and that rule is how scientists know the outer core is liquid.

- **Hook:** the first frame is a security sign deep inside the Earth that reads NO SHEAR WAVES THROUGH LIQUIDS. People stop scrolling to work out the joke.
- **Why it is new:** the science is taught everywhere, but only as diagrams. No one has made the two waves into characters with a story.
- **Real payoff:** the ending is true. S-waves never reach the far side of the Earth, so seismographs there record a gap called the shadow zone.
- **Series potential:** the same two characters can return for refraction, tsunamis or well logging.

## Shadow Zone: shot-by-shot script

Vertical 9:16, 50 seconds, 11 shots. Two characters: Pip, a springy P-wave who moves by squashing and stretching, and Shay, a long ribbon of an S-wave who wiggles side to side. Keep the action in the middle 60% of the frame, clear of the app's buttons and captions.

| # | Time | Camera | Action | Sound and music | On-screen text |
| --- | --- | --- | --- | --- | --- |
| 1 | 0:00–0:03 | Close-up, slow push-in | A glowing airport-style sign in a hot orange cave. | Airport chime with a deep echo, low rumble | Sign: NO SHEAR WAVES THROUGH LIQUIDS. Caption: 2,900 km below you |
| 2 | 0:03–0:07 | Wide shot of a town, then a fast drop straight down | A fault snaps underground. Pip and Shay burst out of the break point like sprinters off the blocks. | Sharp CRACK, starting gun, music kicks in | Earthquake. |
| 3 | 0:07–0:12 | Side-on tracking shot | They race down through the mantle. Pip pulls ahead in quick squash-and-stretch hops. Shay snakes behind. | Fast comic chase music | Labels: P-wave, push-pull, faster · S-wave, side to side, slower |
| 4 | 0:12–0:16 | Medium shot of the checkpoint | A blob of molten iron in a security vest waves Pip through a scanner arch. Green light. Pip's path bends as he enters, like a bendy straw. He shrugs and keeps going. | Ding, rubbery boing | None |
| 5 | 0:16–0:20 | Low angle on Shay at the arch | Shay steps in. The arch flashes red. The officer raises a hand. | Loud buzzer, music stops | None |
| 6 | 0:20–0:24 | Close-up on the officer, deadpan | The officer taps the sign without looking at it. | One spoken line, or text only | "Liquids can't carry shear. Rules." |
| 7 | 0:24–0:30 | Three quick cuts, same framing | Shay tries a fake moustache, tries hopping like Pip (still wiggles), tries crawling under the belt. Each time the buzzer goes off. | Three buzzers, a comic sting after each | None |
| 8 | 0:30–0:35 | Wide, static | Shay sits in a waiting area full of other gloomy S-waves. | Soft sad trombone or muted piano | Sign: SHEAR WAVES WAITING AREA |
| 9 | 0:35–0:41 | Exterior, snowy station at night on the far side of the planet, push-in to a seismograph | The needle draws a spike as Pip arrives, then a long flat line where Shay should appear. | Needle scratch, then silence | None |
| 10 | 0:41–0:46 | Pull back to a cut-away globe | A dark band on the far side of the Earth marks where no S-waves arrive. | Low drone | No S-waves arrive here: the shadow zone. |
| 11 | 0:46–0:50 | Back at the checkpoint, medium shot | The officer stamps Shay's ticket. Shay bounces back up toward the surface, still wiggling, half pleased. | Stamp, bounce, final music hit | That's how we know the outer core is liquid. |

The science holds: P-waves are faster and pass through liquid but bend, S-waves cannot cross the liquid outer core and reflect off it, and a station almost opposite the quake records the P-wave but no S-wave.

## Shadow Zone: 3D build list

Four sets, three main characters and a few props. Build Pip and Shay first, because their motion styles carry the joke.

| Item | Type | Used in shots | Notes |
| --- | --- | --- | --- |
| Pip (P-wave) | Character | 2–4, 9 | Compact, accordion-like body with ridges. Moves only by squash and stretch along its direction of travel. Bright cool color, such as cyan. |
| Shay (S-wave) | Character | 2–3, 5–8, 11 | Long flat ribbon with a face at the front. Moves only by side-to-side ripples. Warm color, such as magenta. Needs a fake moustache prop. |
| Security officer | Character | 4–6, 11 | Glowing molten iron blob with a small security vest and a stamp. Slow, heavy movement, slightly dripping surface. |
| Extra S-waves | Characters | 8 | Copies of Shay in other colors, sitting slumped. No rigging beyond a pose. |
| Town and fault | Set | 2 | Simple town on a ground cross-section, a crack line underground. |
| Mantle tunnel | Set | 3 | Orange rock with a glow, moving fast, so low detail is fine. Motion blur hides the rest. |
| Core checkpoint | Set | 1, 4–8, 11 | Cave at the core boundary: scanner arch with green and red lights, conveyor belt, the sign, waiting-area benches with their own sign. |
| Seismograph station | Set | 9 | Small hut in snow at night, a drum seismograph with a needle and paper. |
| Cut-away globe | Set | 10 | Earth with a quarter removed: crust, mantle, liquid outer core, solid inner core, a darker band on the far side. |
| Props | Props | 4–7, 11 | Scanner arch, stamp and ticket, fake moustache, bendy-path trail for Pip. |

If time is short, cut shot 7 to one attempt and merge shots 9 and 10.

## Ideas dropped as too close to existing work

| Idea | Closest existing work | Why it was dropped |
| --- | --- | --- |
| Snowflake Customs | "Every snowflake is unique" is one of the most repeated winter science facts, and Eoin Duffy already made a comic short called [Snowflake](https://laughingsquid.com/snowflake-a-hilariously-twisted-christmas-animation-about-a-boy-and-a-snowflake). | The inspector angle is new, but the core gag is familiar every December. |
| Night Shift | Objects coming alive while their owner sleeps is the premise of Toy Story, and shadows acting on their own is a common student-film idea. | Too familiar a setup. |
| Core Sample | [An Object at Rest](https://www.shortoftheweek.com/2015/05/04/object-rest/) (Seth Boyden, 2015) follows a stone across millions of years, and the Oscar-nominated Das Rad also shows rocks watching ages pass. | The time-lapse rock journey is already well known. |

A personified night is also taken: [Mr Night Has a Day Off](https://gizmodo.com/silly-short-re-imagines-how-day-turns-into-night-1789119936) has a giant character who runs around switching the world to night, so a "midnight relay around the world" idea was not used.

## Sources

- [IRIS: Seismic shadow zones, S-wave](https://www.iris.edu/hq/inclass/animation/206): S-waves are stopped by the liquid outer core and do not appear beyond about 103 degrees.
- [USGS: P-wave and S-wave paths through the Earth](https://www.usgs.gov/media/images/p-wave-and-s-wave-paths-through-earth): S-waves do not travel through liquid.
- [Short of the Week: An Object at Rest](https://www.shortoftheweek.com/2015/05/04/object-rest/)
- [Laughing Squid: Snowflake by Eoin Duffy](https://laughingsquid.com/snowflake-a-hilariously-twisted-christmas-animation-about-a-boy-and-a-snowflake)
- [Gizmodo: Mr Night Has a Day Off](https://gizmodo.com/silly-short-re-imagines-how-day-turns-into-night-1789119936)
- [National Geographic: Penguins do the wave to keep warm](https://www.nationalgeographic.com/animals/article/110615-antarctica-emperor-penguins-huddle-vin-video): huddles keep reorganizing so each penguin gets time in the warm center.
- [Science News: Penguin huddles move like traffic jams](https://www.sciencenews.org/blog/wild-things/penguin-huddles-move-traffic-jams)
- [Motor1: Audi stop-motion holiday video](https://www.motor1.com/news/782681/audi-stop-motion-holiday-video/)
- [USC Folklore Archives: Russian New Year](https://folklore.usc.edu/?p=88292): the wish is written, burned and drunk with champagne during the midnight chimes.
- [The Drum: Love is in the Air, a film told through a couple's breath](https://www.thedrum.com/news/fallon-creative-team-unveils-love-air-film-using-couple-s-breath)
