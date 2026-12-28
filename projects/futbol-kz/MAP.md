# Карта
## СЕЙЧАС: все ролики в формате «Гарри Поттер» (указание 26.12.2026)
- Движок `remotion2/src/gp.tsx` (Beat[] → `make()`), ролики `g1…g11.tsx`: RB Реал–Барса, RK красная карточка + лого, RQ Роналду, KN Пеле и Сталлоне, ZQ Зидан,
  KQ Казахстан, LQ Лестер, ZM Замбия, YQ Месси–Ямаль, HQ причёска Роналдо, MQ Марадона, NQ итоги 2026, PQ Пиклз, CQ Кайзер, BQ месяц рождения,
  AQ 149:0, SQ 53 секунды, EQ салфетка, JQ Роналдиньо и поросёнок, BF Бартрам, TQ чёрно-белый мяч, XQ Месси–Роналду, KB Кайрат, UQ Узбекистан.
- Из `remotion2`: звук `bash ../gpcue.sh g11 KB The_Builder` → `bash ../norm.sh KB` (−14,5 LUFS) → лист `node scripts/sheet.mjs` → `bash ../build-video.sh KB`.
- Новый ролик зарегистрировать в `src/Root.tsx` в двух местах (`Object.assign` и `DUR` — в конце, после `...ZD`: иначе старый одноимённый тайминг перебивает).

**Сейчас (v2, 12 роликов ≤ 20 с)** — `remotion2/` (`npm i --legacy-peer-deps`):
- Тексты `scripts2.py` → `voice/v2.json`; голос `cd projects/futbol-kz && ELEVEN_USER_ASKED=1 python3 ../../tools/vo-eleven-kz.py voice/v2.json remotion2/public/vo`; `timeline.py` → `src/timeline.json` (паузы G, ускорение ≤ 1,24, потолок 19,9 с).
- `src/k.tsx` комплект: `at(v, реплика, слово)`, Kin (текст GSAP), Subs, Photo (параллакс по глубине), Gl/Cam, Ball, Stadium, Goal (сетка), Keeper, Cup, Label, Confetti, Fit, Box, spring. Сцены: `V1…V6.tsx` = f1–f6 (3D/фото), `G.tsx` = g1–g6 (пересобранные первые шесть).
- Физика `node bake.mjs` → `public/balls.bin` (не в git). Лист кадров: `node scripts/sheet.mjs out.jpg f1:0,3 g2:5`.
- Звук из корня: `python3 projects/futbol-kz/build-audio.py [f1 …]` → `public/mix/<id>.wav` и `-nomusic.wav`; отрывки музыки и трибун в `music/`.
- Рендер из `remotion2`: `bash ../build-video.sh f1 g2`; только звук поменять — `MUX=1 bash ../build-video.sh f1`. Итог `site/v/` (не в git).
- Сайт `python3 build-site.py` → `site/index.html`; артефакт slug `e5c7ef19-4f56-4f1c-be78-76d2fecbe871`, capability `downloads`.
**Минутные L1–L10 (53–60 с)**
- План `scripts3.py` (реплики каз/рус, виды кадров по словам, `('x', ролик, с, по)` — отрывок готового короткого) → `voice/v3.json`; `timeline3.py` → `src/timeline3.json` (lines, clips, shots; темп подбирается сам).
- `src/L.tsx`: темы TH, 2D-кадры (rew, photo, num, score, pile, six, parts, vs, lie, rank, bars, split), переходы Cut; `src/L3d.tsx`: Stad, Tower (мячи, Байтерек), Jump (манекен), Road, Court.
- Отрывки: `public/clips/<id>.mp4` (жёсткие ссылки на `render/<id>.mp4`, не в git; сначала отрендерить короткие).
- Звук `python3 projects/futbol-kz/build-audio3.py [L1 …]` (эффекты по виду кадра, на перемотке музыка задом наперёд). Рендер тем же `build-video.sh`.
- Сайт: версии без музыки собираются в браузере из `v/<id>.mp4` + `p/<id>.bin` (`python3 build-patch.py` после рендера) — потолок артефакта 256 МБ. Порядок: build-video → build-patch → build-site → publish_files партиями ≤ 64 МБ.
**Новые темы M1–M7 (≈ 60 с, каждая — свой мир)** — факты и источники `topics.md`
- `scripts4.py` → `voice/v4.json` → голос → `timeline4.py` → `src/timeline4.json` (SKIP — снятые реплики, PAUSE — паузы).
- `src/m.tsx`: `W(v, реплика, 'начало слова')` — время слова, `keys` (камера по точкам), `On`, `Tx`, `Bar`. Сцены: `M1` стадион 3D, `M2` кардиограмма, `M3` газета + физика 66 мячей, `M4` туман (`Man` — складной человек, экспортируется), `M5` коробки 3D, `M6` пиксельная игра (canvas 180×320), `M7` дом с лифтом (SVG).
- Звук из корня `python3 projects/futbol-kz/build-audio4.py [M1 …]` (эффекты по словам, `hush` — тишина в музыке). Рендер тем же `build-video.sh`, потом `build-patch.py`.
- Сайт отдельный (у первого потолок 256 МБ): `python3 build-site2.py` → `site2/` (не в git).
**Старое (v1, хуки 7–13 с)** — `remotion/`, `scripts.py`, `build-sfx.py`, `build-hooks.sh`.

## Партия 5: короткие N1a–N7c + живые врезки (24.12.2026)
- `scripts5.py` тексты → `timeline5.py` → `remotion2/src/timeline5.json`; сцены `N1.tsx` (темы 1–4), `N2.tsx` (5–7); звук `build-audio5.py`.
- `n.tsx`: `Clip` (видео Mixkit `public/rv/*.mp4`, не в git; список и обрезка — `clips.txt`: id имя старт длина x; URL `https://assets.mixkit.co/videos/<id>/<id>-720.mp4`), `Still` (фото; `band` — горизонтальное фото окном), `Cut` (вырезка `img/*-cut.png`), `Src` (подпись источника).
- `Live.tsx` + `live4.json` — живые врезки поверх M1–M7; `patch-live.sh M1` вклеивает только их, без полного рендера.
- Страница: `build-patch.py` → `build-site2.py` → `site2/` (артефакт 2: 7 минутных + 21 короткий).

## Партия 6 (24.12.2026)
- Тексты `scripts6.py` → `timeline6.py` → сцены `remotion2/src/R1.tsx` (Q), `R2` (K1, S1), `R3` (C1), `R4` (B1), `R5` (D1), общее `r.tsx`. Картинки `prep6.py`, лист кадров `remotion2/scripts/sheet.mjs`.
- **B1 переделан (v2): `R6.tsx`** — расследование на кадрах фильмов и газете 1937 года (`Vd` видео/окно, `News` наезд на заметку с маркером, `Stamp`, `Card`, `Fog`); нарезка `cut-b1.py`; старая рисованная версия — `R4.tsx`.
- Звук `build-audio6.py` (подложка −19 дБ к голосу, вырезки в `music/*-bed.m4a`), видео `build-video.sh`, страница `build-site3.py` → `site3/`.

## B1 «Кевин мен Сэм» v4 (24.12)
- `remotion2/src/R8.tsx` — сам ролик (Shot, Cut, Huge, Say, Sub, Mini, Chat, Heads); `R7.tsx` — отклонённая v3; `R6.tsx` — News, Fog; `R4.tsx` — старая рисованная.
- `gaps-b1.py` — паузы в озвучке под реплики фильма; `sfx/film-*.wav` (не в git), расстановка — `FILM` в `build-audio6.py`.
- `tools-b1/`: `up.py` + `upall*.py` — улучшение кадров (Real-ESRGAN, для фильма 1939 г. обязательно `bwdif`), `phup.py` — фото, `matte.py` — вырезка героя покадрово → `public/mt/`. Источник трейлера — `Home Alone.mp4` (245 МБ), не `.ia.mp4`.

## Партия 7 — квиз `QZ` (68 с), заменил Q1–Q3 на странице
- `scripts7.py` → `voice/v7.json` → `timeline7.py` → `remotion2/src/QZ.tsx` (V — кадр, Count — отсчёт по размытому ответу, Name — ответ, Bars/Clue — прогресс) → `build-audio6.py QZ`. Нарезка кадров `tools-qz/cut.py` → `public/rv/q-*.mp4` (не в git).
- Новый выпуск квиза: поменять тексты, список PH и кадры V.

## Партия 8 — `QZ` v2 (76 с) и `BD` (56 с), заменили QZ v1 и D1
- `scripts8.py` → `voice/v8.json` (id вида `QZv-3`) → `timeline8.py` (темп и паузы `P`) → `remotion2/src/QZ.tsx`, `BD.tsx` → `build-audio6.py QZ BD` → `build-video.sh`.
- `K8.tsx` — общий набор: V (кадр), Coin (3D-жетон, `ph` = полуобороты), Flap (перекидное табло), Card (архивная карточка), Say/chunks (подписи; проверяют, что слова совпали с озвучкой), Logo, Huge.
- `tools-qz/cut8.py` нарезка клипов, `ups.py` улучшение архива, `mt.py` вырезка героев. Вставки со звуком: `film-elsie` (BBC), `film-sky`.
- Сборка Remotion: `symlinkPublicDir` + удаление временной папки (копии `public/` по 1,5 ГБ забили диск).

## Партия 9 — `QZ` v3 (76 с) и `BD` v3 (84 с), стиль «плакат + архив»
- `scripts9.py` → `voice/v9.json` (id `QZw-3`) → `timeline9.py` → `remotion2/src/QZ.tsx`, `BD.tsx` → `build-audio6.py` → `build-video.sh`.
- `K9.tsx` — набор: Reel (план за планом, вход l/r/u/d/zoom/in с размытием движения), Vd (видео + рывки `hit`), Ph (ход камеры по фото), Cut (вырезка с газетным растром), X/Stk (крупные строки FiraX 900 во всю ширину), Print (снимок с полем), Cap (подписи; hide/dark/low), Grit (зерно).
- `tools-n/`: `cut9.py` нарезка, `prep*.py` улучшение + вырезка + растр, `box.*` — 3D-коробка (three → png), мозаика `n-mz_*` = ffmpeg scale=7/11/18 area → neighbor.

## Партия 10: DS, KM
- `scripts10.py` → `voice/v10.json` (id `DSw-0`, `KMw-0`) → `timeline10.py` → `remotion2/src/DS.tsx`, `KM.tsx` (на `K9.tsx`) → `build-audio6.py DS KM` → `build-video.sh DS KM` → `build-site3.py`.
- Партия 11 (EN v2: `ENx-` новые + `ENw-` старые реплики, карта OLDE): `scripts11.py` → `voice/v11.json` (`ENw-`, `KMx-` + старые `KMw-`) → `timeline11.py` (пишет `timeline10.json`) → `remotion2/src/EN.tsx`, `KM.tsx` → `build-audio6.py EN KM` → `build-video.sh` → `build-patch.py` → `build-site3.py`. `DS.tsx` удалён (есть в истории git). Запреты: `banned.txt` + `oldcheck.sh`.
- DS: `Chat` (семейный чат), `Top` (список с «???»), звонок, дневник. KM: `Till` (касса), `Rec` (чек, строки печатаются), `Tv` (телевизор с видео внутри), `Min` (29 матчей и одна минута), `Goal` (счёт голов, шаг 0,5 с).
- `tools-n/`: `gcut.py` — вертикальная нарезка матча с ведением, `rg.py`/`prep.py`/`gi.py` — кадры и фото. Качать с archive.org — curl кусками по 32 МБ в 4 потока: одно соединение ползёт, urllib зависает.

## GP «Гарри Поттер және футбол» (v2, 25.12.2026)
- `scripts13.py` → `voice/v13.json` (`GPx-`) → `timeline13.py` → `remotion2/src/GP.tsx` → `build-audio6.py GP` → `OCRF=21 MR=4500k BS=9000k bash ../build-video.sh GP` (720p для просмотра; финал 1080×1920 по просьбе — добавить `SCALE=1.5`) → `build-patch.py` → `build-site3.py`.
- Клипы `rv/p-*.mp4`: `tools-n/cut13.sh` (исходники — официальные ролики HBO/WB, матчи с archive.org; не в git). Вырезка героя по кадрам: `tools-n/matte13.py`.
- В `GP.tsx`: `V` (HD-план, `mt` — герой поверх слова), `P` (фото с камерой по ключам), `C` (вырезка), `Ring`, `Say` (фразы по таблице `PH`), `Sub` (перевод реплики), `Club`, `Poster` (плакат оживает), `Two` (выбор клуба), `Cuts`.
- **GL v10 (69 с, без Трезеге; одна версия; голос прежний v6 + новые `GPu-*` в scripts15.py; `GPt-*` отменены; GP = старая минутная, не собирается):** новые `Versus`, `Alive`, `Final`, `Page` (фраза + маркер + перевод). Основа v5: `scripts15.py` (куски реплик: ключ, исходник, слова с–по) → `timeline15.py` (режет `vo/`, проверяет начало фраз) → `GP.tsx` `Bx v` (сцены по ключам `at(ключ,слово)`; чего в версии нет — NaN и выпадает) → звук в `build-audio6.py` тоже по ключам. Новое в `GPu.tsx`: `Slam`, `Bars`, `Tear` (глаз и слеза), `Shoot` (серия пенальти), `Who` (силуэт «?»), `Tunnel` (туннель эмблем).
- GP v3: `scripts14.py` (id реплик явные, старые mp3 переиспользуются) → `timeline14.py`; интерфейсы в `GPu.tsx`: `Marauder` (карта-поле), `Duo` (2007/2026, экран делится), `Table` (АПЛ на 21.12.2026), `Board` (табло), `Slot` (рулетка клубов), `Page` (страница книги с маркером), `Portraits` (стена живых портретов), `Inside` (взгляд изнутри плаката), `Rule` (шкала золотого гола), `Bus` (все в обороне).
- Звук: подложка «Hedwig's Theme», молчит в реплике Месси и на «ойын бітті»; живой звук `film-vam`, `film-tak`.
- v1 (плашки, снитч-полёт) отвергнут — в истории git.

## Ролики с собственной конструкцией (25–26.12.2026) — эталон вместо движка Z
| ID | файл | идея | палитра / шрифт | музыка |
|---|---|---|---|---|
| CL | CL.tsx | чат Реала и Барсы, 1902–2026 | обои по эпохам / Rubik | Tango de Manzana |
| VR | VR.tsx | гол Марадоны на пульте VAR | чёрный+голубой / RobotoC | Covert Affair |
| SC | SC.tsx | ролик = 53 с владения мячом | оранжевый+крем / Onest, RubikMono | Notanico Merengue |
| KG | KG.tsx | Кайзер как 8-битная игра (звук `z/chip.py`) | пиксели / Press | своя |
| LF | LF.tsx | Лестер в лифте, этажи — лиги (звук `z/mixlf.py`) | зелёный+латунь / Yeseva, Handjet | Bossa Antigua |
| HR | HR.tsx | машинка состригает экран | жёлтый, мята, розовый / Nunito, Climate | Hustle |
| AP | AP.tsx | аэропорт: табло, талоны, багаж | жёлтый+чёрный / FiraX, Oswald | Funkorama |

Звук без голоса: `z/mixcl.py ID музыка старт дБ длина < cues.json`. Рендер: `cd remotion2; bash ../build-video.sh ID`.
Правка готового: нож `rez/rez.py`; запрет стоков `stockcheck.sh`. Новый ролик = новая конструкция, занятые выше не повторять.

## Формат GP (26.12.2026) — основной
- Движок `remotion2/src/gp.tsx` (`make(beats)`, `Board`, `v()`, `col/two`, `Tunnel`, `slot`), серии `g19.tsx`…`g26.tsx`. Последние: g24 LR RF ML CA, g25 YM RE BP, g26 RU, g27 TB NB, g28 MV CZ.
- Сборка: `gN.tsx` → `Root.tsx` (компонент + `DUR`) → `gpcue.sh gN ID музыка` → `norm.sh ID` → `scripts/sheet.mjs` → `build-video.sh ID` → лента готового mp4.
- Чёткие кадры: полные матчи 1080p на archive.org. `export S=<папка>`; `tools-n/arc-search.py 'title:(…)'` → адрес в `u3.txt` (образец `tools-n/matchi-1080.txt`) → `fr.sh K 1500 5400` (кадры, понять сдвиг часов) → `seg.sh K имя старт длит` (кусок до 100 с + лист) → `c1080.sh имя клип старт длит центр0 центр1`.

## T17 «17-тур» (28.12.2026) — обзор всех 10 матчей, 4:31
- `remotion2/src/g29.tsx` (сценарий, `CUE`), `t17ui.tsx` (карточка матча `Mt`, итог `Fin`, таблица `Tb` со сдвигом строк, расписание `Fx`, шкала `Dots`). Для следующего тура: скопировать g29, заменить `TBL`/`OLD`, расписание, клипы.
- Звук: `t17cue.sh <папка wav>` → `z/mixt17.py` (музыка частями по полю `mus`, живой звук голов по полю `live`) → `norm.sh T17` и `norm.sh T17-nomusic`.
- Клипы `public/z/t-*.mp4` не в git; рецепт — `t17tools/cuts*.txt` + `cut.py` (доля ширины по секундам), лист для ведения мяча — `w2.sh`, `pack2.py`.
- Раскадровка 16 стилей: `styles17/T17-stil-1.jpg`, `-2.jpg` (исходник `gen.py`).
- `remotion2/src/g30.tsx` — R01…R16, образцы рубрик обзора тура (тактика, прогноз, барометр, правило минуты, 1963, правда/выдумка, Дастан, «Не қарайық?», Иган, ожидание/реальность, шкала минут, глаза, «Гол ма?», цепочка, канат, счётчик ударов); детали в `t17ui.tsx`; звук `z/mixr17.py`; страница — `ideas17/index2.html`.
