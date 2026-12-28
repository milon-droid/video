# Карта «Блэкаута» (читать вместо кода; актуально на 2026-12-21)
Правила — `pravila.md`, канон — `canon.md`, статус серии 2 — конец `ep2.md`. Код — `remotion/src/`.

| Что | Где |
|---|---|
| Планы, реплики, звуки, часы с.2 | `s2/timeline.mjs` (SPEC → SHOTS, VO, CAPS, CUES) |
| Какой план каким компонентом | `s2/S2.tsx`, объект `MAP` |
| Высота субтитров | `s2/cap-place.json` (реплика#строка → top) |
| Герои: облик, лицо, тело | `s1/rig.tsx` — `LOOKS`, `Face`, `Person`; грусть: `bs={{brow:-4, browR:36}}` |
| Руки | `s1/arm.tsx`; рука вниз — не задавать `arms` или кисть [±118, 505] |
| Перспектива: улица, машины, герои в мире | `s2/kit.tsx` (`P`, `InWorld`), `s2/flat/persp.tsx` (`World2`, `W3`, `Q`, `car`) |
| Свет: контур с нужной стороны, ореол, ночь вокруг пятна, тень от источника | `s2/flat/p4v42.tsx` — `Rim`, `Glow`, `Night`, `Shade`, `Far` |
| Ч.1 дом, сумка, подъезд | `s2/flat/open, kitchen, stairs, stairwell, bag` |
| Ч.2 улица, автобус | `s2/flat/v24.tsx`, `street2.tsx` |
| Ч.3 города (эталон детализации) | `s2/flat/cities3.tsx`, `kzcities.tsx`, `toy3.tsx` |
| Ч.4 карта, переход, такси, пробка | `s2/flat/mapzoom.tsx`, `v24.tsx` (`CrossV2`, `TaxiV2`), `persp.tsx` (`DriverCU`, `Taxi24`) |
| Ч.4 финал на Назарбаева | `s2/flat/p4v42.tsx`; кабина `Shots.tsx` `Cab3`; CTA `case.tsx` `Case02` |

Старт в новом контейнере: `cd remotion && npm ci && bash scripts/sync-engine.sh` (без него нет шрифтов → рендер падает);
`bash tools/get-sfx.sh`, `bash projects/blackout/get-music.sh`.
Лист кадров: `SCALE=.3 node scripts/sheet.mjs S2-mute out.jpg 134.9 136.5` (секунды серии; параллельно — разные `SHEET_DIR`).
Часть с.2: `FROM=<план> TO=<план> NAME=p4 V=42 bash projects/blackout/remotion/scripts/build-s2-cities.sh`.

Вклейка перерисованного плана (кадры A–B ролика, `fz.mp4` — рендер куска через `--frames`; `overlay` не использовать, он молча не срабатывал):
`ffmpeg -i mute.mp4 -i fz.mp4 -i ролик.mp4 -filter_complex "[0:v]split[a][b];[a]trim=end_frame=A,setpts=PTS-STARTPTS,format=yuv420p,setsar=1[x];[1:v]setpts=PTS-STARTPTS,format=yuv420p,setsar=1[y];[b]trim=start_frame=B+1,setpts=PTS-STARTPTS,format=yuv420p,setsar=1[z];[x][y][z]concat=n=3:v=1,fps=30,eq=gamma=1.34:contrast=1.07:saturation=1.05,format=yuv420p[v]" -map "[v]" -map 2:a -c:a copy out.mp4`

## Раскадровка p4v45 (наш стиль)
`s2/flat/p4v45.tsx` (F01–F10, `lit=0` — без света). `cd remotion && SCALE=.4 node scripts/board.mjs <папка> F01 F04:0` (10 кадров ≈30 с; чистовик `SCALE=1.334`), страница `storyboard/p4v45/src/page.py`.

## Объёмная рисовка (раскадровка p4v43, Blender Cycles)
`storyboard/p4v43/src`: `world.py` (улица, машины, герои, свет, камера), `shots.py` (13 кадров), `prep.py` (вырезка → объём), `post.py` + `shaders.mjs` (обработка).
Порядок: 1) `ph.py`, `dl.py` — материалы Poly Haven в `/opt/ph`, модели в `/opt/obj` (список путей `/opt/obj/p.json.gz` — object-paths из набора Objaverse); Blender 5.3 в `/opt/bl`.
2) `node remotion/scripts/cut.mjs <cut>` (список поз `cut-list.json`), `python3 prep.py <cut> <cut3d>` — папка прописана в `world.py`, `CUT`. 3) черновик `bash batch.sh <r> 24 28 4 <кадры>` (весь набор ≈4 мин), чистовик `100 64 2`.
4) `node shaders.mjs <sh>`, `python3 post.py <r> <sh> <куда>`. Модели CC BY 4.0: Brout (Kamaz 5330), sMoKi (Nexia), quizzes (Khrushchevka), Colin.Greenall (дом), maxsbond.work (перчатки) — авторов писать в подписи к посту.

**Пролёт с руганью в этом стиле:** `storyboard/polet3d/src/polet.py` (8 кадров, `-- <1–8> <out.png> 75 40`, ≈6 мин на кадр в 1 поток). Водители — вырезки `drvA/B/W` из `cut-list.json` (`driver2`); `FIG=glad` — гладкие фигуры из `figs3d.mjs` (автор просил НЕ их).

**3D-пролёт видео** (`storyboard/polet3d/src/`, `$W` — рабочая папка вне git): 1) `python3 campath.py` → `cam.json` (путь камеры = `P1` из `rugan.tsx`). 2) водители по кадрам: `node remotion/scripts/cutseq.mjs <куда> [A|B|W]`, `prepseq.py` → `$SEQ`. 3) `blender -b --python polet_video.py -- $W/exr <кадры> 66.667 12` — 2 процесса по 2 потока, чёт/нечет, ≈45 с кадр; готовые пропускает, после обрыва удалить `*.lock`. 4) `post3d.py $W/exr $W/png` — дымка, проявка, зерно. 5) надписи отдельно: `S2-mute` кадры 3871–4159 с `--props '{"audio":false,"rugBg":"#000000"}'` и `#ffffff`. 6) `splav.py` — сплав, 7) `sborka.sh <сплав> <mp4>` — звук и файл.

## Рисованная раскадровка p4v44 (2D тушь / 2.5D живопись)
`storyboard/p4v44/src`: `frames.py` (39 кадров), `passes.py` (слои: свет, краски, нормали, глубина, маски), `look.py` (слои → `ink`/`paint`), `tune.py` (правки кадра), `hatch.mjs` (штриховка p5.brush), `pack.py`, `page.py`.
Порядок: `node hatch.mjs <штрихи>` → `bash run.sh <слои> 54 24 <кадры>` (≈25 мин на 42) → `bash finish.sh <слои> <штрихи> <rays.png> <куда>` (≈8 мин) → `pack.py` → `page.py`. Композицию смотреть заранее: `run.sh <папка> 18 6`, `sheet0.py` (≈1 мин на 9 кадров).
Нужны: gmic (apt), opencv-contrib-python-headless, npm `p5 p5.brush` в `/opt/bl/ink`, бумага ambientCG Paper005 в `/opt/ph/paper`.
- `flat/naz.tsx` — улица Назарбаева 2+2 по фото 2026 (`W3`, `Ridge`, `Head26`, `TLight`); `flat/p4v47.tsx` — v47: stars, taxi (бег поперёк), truck, cab (сплит); `Map2.tsx` `LensMap` — мини-карта-линза.
- `flat/p4v46.tsx` — (cross, freeze) финал ч.4 в движении (планы по таймлайну), кадры берёт из `p4v45.tsx`; `p4v42.tsx` — плач, бег, разговор, гудок, тишина.

- `src/s2/flat/v49.tsx` — ранние планы на уровне финала: `Lit` (герой со своим источником света и объёмной тенью), `Wall` (тень на стене), `Long` (длинная тень на земле), `grade` (свет для городов).

- `flat/kino.tsx` + `cut/kino.tsx` — 33 отдельных рисунка «как в кино» (K1A…K11C), в серию не подключены.
- `remotion/src/s2/flat/kino2.tsx` — 40 рисунков Z01…Z40 по кадрам фильмов (`KINO2A`), снимать через `ENTRY=src/cut/kino.tsx`; список и ссылки — `storyboard/film49/`.
- `remotion/src/s2/flat/kino3.tsx` — 36 рисунков серии 1 (A01…A36, `KINO3`): вороны `Crow`, самолёт `Jet`, люстра `Chand`, часы `Watch`, облака `Clouds`; список — `storyboard/film-s1/`.
- `remotion/src/s2/flat/kino4.tsx` — варианты на планы серии 1 (B01…B24, C01…C12, `KINO4`) с настоящими `Kitchen`/`Hallway`/`ChatScreen`/`WatchFace`; номера 41–76 — в `storyboard/film-s1b/data.py`.
- `remotion/src/s2/flat/kino5.tsx` — свои кадры под реплики серии 2 (D01…D32, `KINO5`; `Lenses` — сцена в очках Беки, `Phone`, `Eyes`, `Glove`, `Dial`, `Sil`); номера 81–112 — в `storyboard/svoi-s2/data.py`.
- `remotion/src/s2/flat/kino6.tsx` — кадры-выдумки серии 2 (E01…E24, `KINO6`); номера 113–136 — `storyboard/svoi-s2b/data.py`.
- `remotion/src/s2/flat/zdania.tsx` — движок зданий в метрах (`mk`, `wall`) и модели: КБТУ, башня Казпотребсоюза, дом Шахворостова, «Арасан», собор.
- `remotion/src/s2/flat/mashiny.tsx` — 12 машин с улиц Алматы (`MODELS`, `avto3`, `<Avto m yaw taxi/>`), в серии ВЫКЛЮЧЕНЫ (`AV.on` в ulica.tsx). Лист: `ENTRY=src/cut/mash.tsx node scripts/board.mjs <папка> c-camry NN`. Вклейка кусков серии 2 — `scripts/patch-s2.sh`.
- `remotion/src/s2/flat/ulica.tsx` — **весь квартал** `<City g={mk(камера)} extra={[…]}/>`: дома и дороги из `geo.json` (`scripts/geo-ulicy.py`, OSM), фасады `ST`, зебры, пробка, таблички, горы, машина `car3`. (0,0) — угол Толе би, (2,567) — угол Гоголя, Z на север.
- `kino8.tsx` (H01…H14) и `kino7.tsx` (G01…G12) — кадры настоящих улиц; номера 137–156 — `storyboard/ulicy-s2/data.py`, источники фото — `foto.md`.
- `storyboard/vybor/` — все выбранные автором кадры обеих серий (список, данные, сборка страницы).

- **Переделка по разбору 23.12**: `remotion/src/s2/flat/kino9.tsx`, `kino9b.tsx` (J48A…J112, `KINO9`), раскладка по секундам — `storyboard/peredelka/data.py` и `peredelka.md`. `FO` вкладывает готовый план серии в рисунок.
- **Второй разбор**: `kino10.tsx` (N46…N103), живая вставка рисунка в серию — `src/cut/plan.tsx` (`Vst`), проба — `scripts/proba.mjs` + `../scripts/proba-clips.sh`; у `S1`/`S2` есть `ins` (слой под часами и субтитрами).
- **v50**: `flat/real.tsx` (`RW loc=naz|tul|tulS` — настоящий угол вместо `W3`), `flat/fin50.tsx` (хук, выход на Тулебаева, переход), `flat/kino11.tsx` (Q01–Q04 «37 минут назад», W1, W2, W3x, W4 концовки, L103 лампа), `case.tsx` → `Hook`, `Case50`.

- `flat/drv3d.tsx` — объёмный водитель (three.js в камере сцены, лицо из `public/d3`, лица — `scripts/face3.mjs`); кузов — невидимая заглушка глубины `Drv.hold` (mashiny.tsx). `Rug58` — план `rug`; `RUG_END` — где полёт переходит в V7B.
- `flat/rugan.tsx` — ругань водителей (RugA–D); `leaner` — водитель высунулся из окна любой машины; `World` — перекрёсток из любой точки с луной на месте; `ulica.tsx` `NAZ_CARS`/`nazCars` — единый список машин перекрёстка

## Серия 3 (черновик v1)
`remotion/src/s3/` — карта файлов и сборка в `ep3.md`, раздел «Статус». Композиции: `Ep3` (1080), `S3-mute` (720), `Ep3X` (16 запасных кадров; кадр n−1 = рисунок n). Имя `S3` занято старым World3D.

## Пробы библиотек
`storyboard/lib7/` + `remotion/src/lib7/` — губы, огонь, физика, переходы, линия, небо, карта. Описание — `knowledge/biblioteki-2026-12.md`, последний раздел.

## Новая арка после серии 2
Суть и факты — `arka-s3.md`. Раскадровка: `remotion/src/arka/` (`kit.tsx` общий набор, `doroga.tsx` R01–R15, `gorod.tsx` G01–G19, `tuly.tsx` показ инструментов), фоны `public/arka` из `storyboard/lib8/fony.py`, страница `storyboard/lib8/stranica.py`.

- **Кадры от фото и кино (К1–К8):** `remotion/src/arka/kadry3.tsx` (вход `index3.tsx`, комп. `K3`), фоны `public/arka/k-*.jpg` из `storyboard/lib9/fony3.py`, позы `<M m={[клип, t, {yaw}]}>`.

- **Пробы инструментов в движении:** `remotion/src/arka/proby.tsx` (вход `index4.tsx`), страница `storyboard/lib10/`.

## Рубрика Алихана «Пока нет света»
`svet/ep1.md` (сценарий, факты, статус), кадры `remotion/src/svet/kadry.tsx` (вход `src/svet/index.tsx`), карта РК `src/svet/geo.json`, скан отчёта `public/svet/sandia.jpg`.
- Видео рубрики, выпуск 1: `remotion/src/svet/v1/` — `kit.tsx` (Fr камера, Al Алихан, Pop, Sheet, Mk, Burst), `A.tsx` S01–S13, `B.tsx` S14–S28, `time.ts` (планы от слов), `Main.tsx` (переходы, субтитры, батарея); голос `scripts/vo-svet.py`, звук `scripts/svet-sound.mjs`, сборка `scripts/build-svet1.sh`.
- Рубрика, выпуск 1, v2: сценарий `svet/ep1-v2.md`; места `remotion/src/svet/v2/sets.py` (Blender) → `post.py` (тушь, свет) → `public/svet/v2/`; кадры K1–K8 `kadry.tsx` (вход `board.tsx`, `scripts/kadr.mjs`); облёты `oblet.py` → `o_*/` (не в git); живой отрывок `Proba.tsx`, звук `svet/proba-zvuk.py`, сборка `scripts/build-proba.sh`; страница `svet/stranica2.py`.
- Рубрика, выпуск 1, v3: `svet/ep1-v3.md`; `remotion/src/svet/v2/Main3.tsx` (планы S.*), `t3.ts` (тайминг), `ui3.tsx` (интерфейсы), рисованные места `src/svet/r2/`; звук `svet/zvuk3.py` + свои шумы `svet/shumy.py`.

- Рубрика, выпуск 1 v4 (всё в 3D): `remotion/src/svet/v2/Main4.tsx`, `t4.ts`, объём — `remotion/src/svet/r3d/` (`chel.ts` люди, `veshi.ts` вещи, `Tri.tsx` слой); подробно `svet/ep1-v3.md`, раздел v4.

**Филлер «Одна галочка» v8** — `remotion/src/fd8/` + `storyboard/fd8/`. Кадры: `ENTRY=src/fd8/entry.tsx SCALE=.4 node scripts/kadr.mjs <папка> FD8:<кадр> x1:30`. Новый фон: функция в `storyboard/fd8/src/shots.py` → `blender -b -t 2 --python rend.py -- <слои> 12 56 <кадр>` (≈1 мин) → `python3 paint.py <слои> <куда> <кадр>` (16 с; яркость — `tune.json`) → webp+json в `public/fd8`, `python3 data.py ../../../remotion/public/fd8`. Сборка `scripts/build-fd8.sh video|sound|join`.

- **Прогрев, рисованные места:** `remotion/src/pg/mesta5–7.js` (слои, камера CM, Q/KM), кадры с героями `raskadr2.tsx`, рисование `scripts/risuy-show.cjs` (`STYLE=ser` — как сериал).
- **Прогрев v2 (ролики целиком):** `remotion/src/pg2/` — `PG2.tsx` (сборка, субтитры `TOPS`, смена крупности `KR`), `k.tsx` (камера `Sc`, слои `L V A H`, герой `Li`, свет `Gl`, титул `Tit`), по файлу на ролик. Лист: `bash scripts/list-pg2.sh <новая папка> <ролик> [доли]` (`ONLY=a1,b2 TILE= SCALE=`).

## Прогрев: два ролика Алихана (декабрь 2026)
- Код `remotion/src/al/`: `ljudi.tsx` (люди США/Китая/арабы/карлуки, `Lu` — герой со светом и объёмной тенью, `Idet` — идущий), `nabor.tsx` (камера, слои, Алихан `mkAl`, сборка `mkMain`), `B.tsx` (блэкаут 2003, 34 плана), `E.tsx` (ЕНТ-1: доска и мел, мышеловка `Lovu`, таймер `Taim`, вопрос `Vop`, машина по дороге `Tach`, всадники `Vsad`, схема боя), `t5.ts` (планы от слов), `al.entry.tsx` (AB, AE, -720).
- «Сутки без интернета»: `SI.tsx` (сцены, `MainS`, обложка `CovS`), тайминг `QS` в `t5.ts`; переносные детали: `Te` телефон, `Wf` нет сети, `Vsad` всадник, `Term` терминал, `Stl/Bl/Chai` стол, `Kart` карточка совета.
- Голос: `svet/vo5.py` → `vo/svet5.json` → `NM=svet5 python3 remotion/scripts/vo-svet.py`. Звук `svet/zvuk5.py AB|AE`. Сборка `scripts/build9.sh sound|video|mux AB|AE`, кусок — `scripts/vkleit9.py`. Кадры листом: `remotion/scripts/list9.sh`. Сценарии — `progrev-alihan.md`.
- **v2 (27.12):** `T.tsx` — «Конец света по расписанию» (`AT`), `kon.tsx` — `Vsadnik` (конь+всадник, масть, оружие, бег `run`), `m5.js` — кладовка, гостиная, Алматы, метро, саванна, ГЭС, Окленд, Индия, шахта, стол; `m6.js` — класс; `Foto` (отпечаток с подписью), `Mart` (обезьяна), `Pont` (машина 70-х), `kart.json` (контуры стран). Музыка `assets/music/hz/`. Звук `svet/zvuk5.py AT|AE`, сборка `scripts/build9.sh`.

## Фоны «Алихан шарит» с объёмом (27.12)
`src/al/m0.js` — переопределяет `form/sky/cloud/ridge` (грани, тени, лепные облака, лучи, звёзды) + `zemlya, pol0, fikus, kartina, ugol`; `src/al/mz.js` — детали поверх каждого места (`dop('имя', fn)`). Перерисовать: `node scripts/risuy9.cjs <имя>`.
`src/al/LH.tsx` — лайфхак: `mkLh(Al, n)` (кадр с лампочкой) и `Plash` (жёлтая плашка с правилом, список `Q.LH`).
**С 28.12 места для Алихана — слоями, а не одним фоном:** `scripts/nebo.cjs` — небо серий (объёмные облака, как `NightSky` в `s2/flat/moon.tsx`) для любого часа: zakat, noch, zima, den, rassvet → `public/al/n_/o_/p_*.webp`; `src/al/r3/mesta.js` + `scripts/risuy3.cjs [начало имени]` — 3–5 слоёв места (g3 Грузия, a3 Ереван, m3 магазин, t3 Торонто, z3 зимний Алматы, u3 аул, k3 комната, r3 разрез земли); `src/al/sut.tsx` — предметы; `nabor.tsx` `Sl` — имя с `@` берёт слой ЭМИ (`public/svet/r2/`). Образец сцен — `src/al/SI.tsx` v3. Небо из `m0.js` автору не нравится — не брать.
Рендер двумя частями: вторую запускать на ~45 с позже первой — одновременная сборка webpack рвёт одну из них («Aborted», 28.12).

**Киношные кадры «Суток», вторая партия (28.12) — образец рисовки на будущее:** `storyboard/kino5/src/priroda.py` — движок природы на Python (объём → свет и тень → палитра ступенями → мазок → тушь): `kluby` (клубы дыма, пепла, облаков), `relief`+`eroz` (горы, дно, барханы), `more`, `load/save`; `mesta.py <имя>` — готовые места → `remotion/public/al/k5/`; `dem.py` — настоящий рельеф (AWS Terrain Tiles) → `dem/*.npy` (Заилийский Алатау, Казбек, Хан-Тенгри); `mesta.luna()` — Луна по карте NASA LRO. `dym_kadry` — 42 рисунка живого столба дыма (`k5d/`, не в git: перерисовать `python3 mesta.py dym_kadry`).
Сцены `src/al/KN.tsx` (вход `kn.entry.tsx`, `N-<имя>[-720]`), предметы `k5obj.js` + `scripts/risuy5.cjs`; переносные детали: `Gonec` (всадник галопом), `Ugli`, `Hlop` (пепел/снег), `Bomba`, `Lava`, `Molnia5`, `Ogon`, `Fo` (архивное фото-карточка). Архив: `public/al/k5a/` (Библиотека Конгресса, NASA). 3D: `storyboard/kino5/src/tri3d.py` (kabel, taksi, terminal; ~17 с на кадр 70%). Первая партия `src/al/KS.tsx` — плоская, автором забракована, не брать. Страница: `scripts/str16.py`. Что взято из старого: `python3 scripts/vzyato.py src/al/KN.tsx`.
