# Библиотеки, сайты, инструменты (рисерч 2026-12-23, просьба автора)
**ВЫБОР СДЕЛАН 2026-12-24: действует `knowledge/instrumenty.md`. Этот файл только архив рисерча.**
Только бесплатное. Версии, лицензии и даты npm-пакетов сняты из реестра npm 2026-12-23, сайты проверены: открываются (кроме помеченных).
**Не установлено и не опробовано, если не сказано иное.** Лицензию ассета смотреть на странице самого ассета.
Уже есть и не дублируем: Remotion, three, noise, motion-blur, transitions, GSAP, p5.brush, G'MIC, Blender, Qwen3-TTS, sfx-kit.

## Сначала попробовать (по слабым местам сериала)
| Что болит | Чем лечить | Лицензия | Где применим |
|---|---|---|---|
| Губы открываются только по громкости | **Rhubarb Lip Sync** — формы рта по звуку речи (есть режим без словаря, для русского) | MIT | все реплики |
| Огонь и дым собраны из фигур | **webgl-fluid-enhanced 0.8.0** или Mantaflow внутри Blender → кадры с прозрачностью | MIT / GPL | взрыв и пожар с.3 |
| Осколки, монеты, листья летят по формуле | **@dimforge/rapier2d-compat 0.21.0**, **matter-js 0.20.0** — физика; заранее посчитать и записать | Apache-2.0 / MIT | «золото», витрина, дерево |
| Стыки сцен | **gl-transitions 3.9.0** — открытая коллекция переходов | MIT | склейки между городами |
| Фигуры меняются рывком | **flubber 0.4.2** — плавно превращает одну форму в другую | MIT | кадры-рифмы (луна → циферблат) |
| Контур везде одной толщины | **perfect-freehand 1.2.3** — линия с нажимом | MIT | лица, руки крупно |
| Луна стоит где красиво | **astronomy-engine 2.1.19** — место Луны и звёзд над Алматы по дате | MIT | небо в серии одной ночи |
| Цвета темнеют в грязь | **culori 4.0.2** — ровная темнота без потери цвета | MIT | ночная палитра |

## Рисовка и линия
roughjs 4.6.6 (MIT, эскизная линия) · rough-notation 0.5.1 и @remotion/rough-notation (MIT, обводки и подчёркивания) · paper 0.17.0 (MIT, работа с контурами) · svg-path-commander 2.4.4 (MIT) · svgo 4.1.0 (MIT, облегчить рисунки) · bezier-js 6.1.4 (MIT, рука и ткань по кривой) · zdog 1.1.3 (MIT, плоский рисунок с объёмом — близко к нашему) · polygon-clipping 0.15.7, polybooljs 1.2.2, martinez 0.9.1 (MIT, вырезать тень или свет по форме) · clipper-lib 6.4.2 (BSL, обводка наружу) · opentype.js 2.0.2 (MIT, буквы как рисунок).

## Свет, картинка, эффекты
postprocessing 6.39.6 (Zlib) и @react-three/postprocessing 3.2.2 (MIT) — свечение, глубина резкости в 3D · pixi.js 8.24.0 + pixi-filters 6.1.5 (MIT) — фильтры для рисунков · three-custom-shader-material 6.4.0 (MIT) — рисованный свет на 3D · meshline 3.3.1 (MIT) — толстый контур в 3D · @react-three/drei 10.7.9 (MIT) — готовые части сцен · simplex-noise 4.0.3 (MIT) — туман, дрожь камеры.
С лицензией Remotion (частным лицам бесплатно): @remotion/effects, @remotion/light-leaks, @remotion/starburst, @remotion/lottie. Версия пакета должна совпадать с нашей 4.0.541.

## Частицы и физика
three.quarks 0.18.0 (MIT, 3D-искры и пепел) · @pixi/particle-emitter 5.0.10 (MIT) · tsparticles 4.6.0 (MIT) · proton-engine 7.1.5 (MIT) · planck 1.5.1 (MIT) · @dimforge/rapier3d-compat 0.21.0 (Apache-2.0) · poisson-disk-sampling 2.3.1 (MIT, разбросать деревья и осколки без кучек) · d3-delaunay 6.0.6 (ISC, рисунок разбитого стекла).

## Движение
animejs 5.1.0 (MIT) · motion 15.0.3 (MIT) · popmotion 11.0.5 (MIT, пружины) · @theatre/core 0.7.2 (Apache-2.0, ключи на шкале) · maath 0.10.8 (MIT) · @remotion/paths, @remotion/shapes, @remotion/animation-utils, @remotion/layout-utils (MIT).

## Карта и реальные места
maplibre-gl 6.23.1 (BSD) · @turf/turf 7.5.1 (MIT, расстояния: 3 км до стадиона) · osmtogeojson 3.0.0-beta.5 (MIT) · suncalc 2.1.4 (лицензия в реестре не указана — проверить). Сайты: overpass-turbo.eu (дома и дороги с карты), openstreetmap.org, mapillary.com (фото улиц), osmbuildings.org, opentopography.org (рельеф гор), 2gis.kz (вход, вывески, этажность; только смотреть), stellarium-web.org (небо по месту и часу), timeanddate.com.

## Звук
tone 15.1.22 (MIT) · @remotion/sfx, @remotion/media-utils (MIT). Записи: bigsoundbank.com (CC0; сайт не пускает автоматические запросы), kenney.nl (CC0), opengameart.org (у каждого файла своя), nasa.gov/historical-sounds (переговоры и старты — для Байқоңыр), archive.org (своя у каждого файла), freesound.org (руками: поиск для программ закрыт; нам — с пометкой CC0), sonniss.com GDC (руками: крупные наборы, оплату и указание автора не просят, обучать на них ИИ нельзя), tabletopaudio.com (условия проверить), mixkit.co (своя лицензия).
Музыка: incompetech.com (Kevin MacLeod, CC BY 4.0, уже берём), freemusicarchive.org (своя у трека), scottbuckley.com.au (CC BY — проверить у трека). **BBC Sound Effects не брать:** бесплатно только для личного и учебного.

## Кадры из фильмов (смотреть, не вставлять)
film-grab.com (в работе, `tools/filmgrab.py`) · shot.cafe (открывается, поиск по тегам вида /tag/control-room; кадров оттуда ещё не брали, в ЭМИ не использовался) · evanerichards.com (подборки по операторам) · screenmusings.org · moviestillsdb.com · caps.pictures · animationscreencaps.com (мультфильмы: как решают ночь) · artofthetitle.com (заставки) · sakugabooru.com (движение) · stillslab.com (поиск похожего кадра по своей картинке; бесплатная часть) · flim.ai (аккаунт) · eyecannndy.com (приёмы камеры; только руками) · frameset.app (условия проверить).
Учёба: everyframeapainting.tumblr.com, studiobinder.com/blog, nofilmschool.com. Сценарии: scriptslug.com, imsdb.com.

## Позы и руки
setpose.com и justsketch.me (поставить куклу в позу), line-of-action.com, quickposes.com, posemaniacs.com.

## 3D, материалы, шрифты, цвет
polyhaven.com и ambientcg.com (CC0), quaternius.com (CC0, модели), kenney.nl (CC0), poly.pizza (своя у модели), 3dtextures.me, cgbookcase.com, blenderkit.com (бесплатная часть), sketchfab.com (своя у модели).
fonts.google.com (OFL; проверять Ә Ғ Қ Ң Ө Ұ Ү І), fontshare.com, velvetyne.fr. oklch.com, colorhunt.co, colorpalettes.net. easings.net, cubic-bezier.com.
Шейдеры: thebookofshaders.com, iquilezles.org, godotshaders.com, gl-transitions.com, shadertoy.com (код без пометки — нельзя брать в заработок).

## Программы
Tahoma2D (покадровая и перекладка, есть губы под звук), Synfig (кости), Pencil2D, Grease Pencil в Blender (рисунок в 3D-пространстве — кандидат для пролёта камерой), Rigby2D и Stretchy Studio (кости и сетка из PSD; новые, проверить). OpenToonz автор уже отклонил.

## Не брать
lygia (лицензия Prosperity: заработок ограничен) · soundtouchjs (LGPL, выгоды нет) · старые theatre и turf (заменены на @theatre/core и @turf/turf) · всё из списка отклонённого в `toolbox.md`.

## Проба семи библиотек (2026-12-24, 48 картинок, ждёт выбора автора)
Код и картинки: `projects/blackout/storyboard/lib7/` (страница `index.html`), сцены `remotion/src/lib7/` (свой вход `index.tsx`, в серии не входит).
- **Rhubarb 1.14:** `-r phonetic --extendedShapes GHX -f json`, по-русски работает. Рты готовы: `bs={{ vis: 'A'…'H'|'X' }}` в `rig.tsx`.
- **Mantaflow:** `fx.py`. Огонь снимать на чёрном фоне (Standard, emission ≈14) и красить ступенями в `svod.py`; дым и взрыв — с прозрачностью. 1–2 минуты на кадр.
- **Rapier + Matter:** `fiz.cjs` считает всё за 2 с в JSON, рисуем сами.
- **gl-transitions 3.9:** 501 переход, `perehody.cjs` (WebGL в Chromium), лист из 50.
- **perfect-freehand:** `ink.tsx`, `<Ink>` меняет контуры на линию с нажимом; на лицах эффект слабый, хорош для надписей, трещин, планов.
- **astronomy-engine:** `astro.cjs`. 17.12.2026, 20:43, Алматы: луна освещена на 54 %, азимут 233°, высота 36°, рядом Сатурн; заход 0:25; закат 16:17, восход 7:19. **В серии луна полная — расхождение.**
- **Overpass:** основной сервер из облака закрыт, работает `maps.mail.ru/osm/tools/overpass/api/interpreter` (на 504 повторить). Картинки — `karta.py`. **Mapillary** требует ключ (аккаунт автора) — не пробовали.

## Ещё 18 инструментов (2026-12-24, картинки `projects/blackout/storyboard/lib8/k/`, ждёт выбора автора)
- **pixi-filters** (`lib8/pixi.js`): 21 эффект поверх готового кадра; волна, лучи, сияние, экран, плёнка. Секунды на всё.
- **Blender Freestyle** (`lib8/liniya.py`): 3D с обводкой тушью и ступенчатым светом, ~1:50 на кадр 645×1152. Кандидат, чтобы пролёт камеры выглядел рисунком.
- **visibility-polygon, d3-delaunay, simplex-noise, flubber, culori, roughjs, opentype.js** — прямо в Remotion (`remotion/src/arka/tuly.tsx`).
- **yuka, d3-contour, wavefunctioncollapse, satellite.js, OSRM** — `lib8/raschet.cjs` → `arka/dan.json` (копировать в папку с node_modules и запускать как .mjs). **zdog, ez-tree, p5.brush** — `lib8/brauzer.cjs`.
- **NASA Black Marble** (GIBS WMS, общественное достояние) и **Terrain Tiles** (AWS) — без ключей.
- **Фоны** `lib8/fony.py`: рисованные небеса и земля за 1 с каждый; главный прирост качества.

## Счёт на 2026-12-24: 26 опробовано + 5 рабочих (Remotion, Blender, Three.js, FFmpeg, Qwen3-TTS) = 31  (обновлено ниже: 43)
Автор ждал «около 30» и описание каждой: в отчётах сразу давать общий счёт и что умеет каждая.
**Кандидаты, НЕ опробованы (лицензия пакета проверена):** Depth Anything 3 (Apache), rembg (MIT), MediaPipe (Apache), Rapier 3D (Apache), Taichi (Apache), three.quarks (MIT), postprocessing (Zlib), Theatre.js core (Apache), Manim (MIT), Tone.js (MIT), Pedalboard (GPL, как программа), Demucs (MIT). Лицензию весов моделей проверить перед установкой.
Не брать: lygia (платна для коммерции), essentia.js и hydra (AGPL).

## 12 проверены (2026-12-24, `projects/blackout/storyboard/lib9/`, страница «Блэкаут: 12 новых инструментов»), ждут выбора автора. Опробовано всего 38 + 5 рабочих = 43
- **Рисовка из фото (главное):** `kist.py` превращает фото или рендер в рисованный фон (пятна, ступени света, тушь). Днём и на закате — `kist()`, тёмные помещения — `myag()` в `fony3.py` (mean-shift съедает тени). Фото: NASA Images API (`images-api.nasa.gov`, общественное достояние, много Казахстана), полный размер — `asset/<id>` → `orig`.
- **Декорации:** `sets.py` (Blender: подъезд, магазин, переход, кафе), 720×1280, 44 сэмпла, 4 штуки за 6 мин по две параллельно; проба `K=.5 SM=14` ≈20 с.
- **MediaPipe:** `pose.py видео t0 t1 out.json [x0 x1]` → клип для `char/motion.ts` (`arka/klipy.json`). `.mov` сначала перегнать в mp4 15 к/с. Нужен libgles2.
- **Depth Anything V2 small** (Apache; v3 не ставили): `depth.py`, секунды на кадр; облёт до 3–5 % ширины, дальше рвутся края. **rembg** (isnet), **Taichi** `mpm.py` (≈40 с), **Manim** `emi.py` (нужны libpango/cairo), **Demucs** 20 с звука < 1 мин.
- **Rapier 3D, three.quarks, postprocessing, Theatre.js:** `t3.js` (esbuild → `t3.cjs`, SwiftShader). **Tone.js:** `tone.html` только через http://127.0.0.1 (worklet не грузится с file://). **Pedalboard:** `zvuk.py`.
- Commons и Openverse из облака отвечают 429.

## Общая страница на 43 инструмента (2026-12-24): `projects/blackout/storyboard/lib10/`
`stranica.py` собирает страницу (у каждого инструмента «Проба» и «В сериале»; сама печатает, у кого нет применения). Ролики 540×960:
- `remotion/src/arka/proby.tsx` + `index4.tsx`, рендер из папки remotion: `node ../storyboard/lib10/render.mjs <куда> still|video <имена|все>` (4–14 с на ролик): губы, стекло и ткань, золото, затор, луч, лёд, толпа, морф, план, окна, трава, дорога, луна, фонарь, бочка, рисунок, тушь, занос.
- `t4.js`/`t4.cjs` (esbuild; рядом нужны doma/dem/rayon.json): Three.js, Rapier 3D, Theatre, postprocessing; Алматы из домов OSM и настоящих гор за 15 с.
- `px4.js` (Pixi покадрово через `run4.cjs`): фильтры вешать на stage, картинку сначала привести к размеру холста, иначе обрезает.
- `ogon.py`: огонь Mantaflow 40 кадров за 4 мин, ступени цвета SVG-фильтром. `emi2.py`: Manim-ролик. `mpmkadry.py`: Taichi покадрово.

## Сводка: что в сериях и кто кого дублирует (2026-12-24, страница `projects/blackout/storyboard/lib11/`)
- В готовых сериях работают Remotion, FFmpeg, Three.js (водители, с.2), Qwen3-TTS (с.2); плюс данные OpenStreetMap и записи движений CMU. Губы — по громкости.
- Советую взять: Rhubarb, Pedalboard (можно сразу в с.2), Blender + «кисть», Mantaflow, MediaPipe, Depth Anything, Pixi. Можно убрать: Theatre.js, Zdog, Freestyle, Matter.js. Ждёт выбора автора.

## Примеры и замены (2026-12-24, `projects/blackout/storyboard/lib12/`)
- 28 инструментов × 8 примеров + 11 пар «сейчас / если заменить» на серии 2. Тексты `dan.py`, сборка `stranica.py`, пары `zam.py`, `pix.js`, `pary.py`, `m2.py`. Ждёт выбора автора.
- Губы: `LIP.vis` в `rig.tsx` (по умолчанию пуст, серия не меняется), проба `remotion/src/arka/index6.tsx`. Зубы на «и» широкие, смягчить.
- Уроки: `scaleBrushes` в p5.brush накапливается, звать один раз; эффекты Pixi класть ДО плашек и субтитров; рисованные лица rembg режет с браком; Blender-туннель 720p, 16 проб: 2,5 мин; медиа страницы паковать по JSON на инструмент (в одном вызове публикации до 256 файлов).
- «Байқоңы́р» у оператора уже с эффектом рации, остальные места (туннель, машина, автобус) чистые.
- **Сравнение «наше / новое» (вечер 24.12, `lib12/stranica2.py`, наше в `c1.js`, `c2.js`):** Pixi, postprocessing, quarks, Simplex, Manim, Kokoro не нужны, соберём сами (шум уже есть в `@remotion/noise`). Нужны: Rhubarb, Blender, MediaPipe. Depth Anything только для фото, в наших кадрах слои и так отдельно. Mantaflow выигрывает лишь в дыме и воде. У Rhubarb на «и/ш» рот похож на улыбку, для плача править.
