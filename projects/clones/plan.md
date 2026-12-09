# CLONES — план (36,4 с, 1080×1920, 30 fps, английский)

Стиль: **«волшебный архив»** — пергамент, чернила, золото; реальные кадры стримов и фильма как «живые фото» из
«Ежедневного пророка» (тонировка, наезд, дыхание, блик); Маховик времени, «Карта Мародёров» мира как план замка со
следами «Darren Watkins Jr.», котёл оборотного зелья; Спид и «мы» нарисованы чернилами. Музыка — своя тема
(`tools/theme.py`, челеста-вальс, ми минор). Код: `remotion/src` (Kit — бумага/фото/подписи, Magic — предметы и
персонажи, Scenes — сцены, Video — монтаж и SCENES).

| # | время | что в кадре | текст на экране | VO (озвучка позже, черновик) |
|---|---|---|---|---|
| 1 | 0:00 | «Ежедневный пророк» влетает с вращением, фото Спида раздваивается на трёх | THERE ARE THREE SPEEDS / …and Hermione had two. | "There are three IShowSpeeds. And Hermione Granger had two." |
| 2 | 0:02.6 | Хогвартс, 3 курс: фото Гермионы, расписание, три галочки на 9:00 | Three classes. Same hour. | "In year three she took classes that ran at the same time." |
| 3 | 0:05.4 | Фото с Гарри, пузырь Рона → часы бегут назад, Маховик времени | Not a clone. A Time-Turner. | "Everyone thought she had a clone. It was a Time-Turner." |
| 4 | 0:08.4 | Новое трио HBO, печать DEC 25 · HBO | New Hogwarts arrives Dec 25. / But the real Hermione today? | "The new series drops on Christmas. But the real-life Hermione right now…" |
| 5 | 0:10.6 | Карта раскрывается, «I solemnly swear…», 4 следа с одним именем | One name. Four places. | "…is Darren Watkins Jr. One name. Four places." |
| 6 | 0:13.0 | Улика 1: Шанхай 7.12, флаг на башне, 大家好，我是甲亢哥 | Opens his China tour in Mandarin. From a skyscraper. / fans: "learned it in ~3 months" | "He opened his China tour with a speech in Mandarin — from a skyscraper." |
| 7 | 0:16.0 | Улика 2: Streamer Awards, звонок Обаме | Streamer of the Year speech — entirely in Indonesian. | "Then gave his Streamer of the Year speech entirely in Indonesian." |
| 8 | 0:19.0 | Улика 3: худой Спид ныряет в котёл → позирует с Бамстедом | Skinny streamer → posing with Mr. Olympia. / his "potion": a pull-up bar | "Skinny kid to posing next to Mr. Olympia. Polyjuice?" |
| 9 | 0:22.0 | Улика 4: карта, следы везде, фото ЧМ/Ханчжоу/Бали/Обама, печать 13 COUNTRIES · 40 DAYS | One guy. Everywhere. At once. | "Thirteen countries. Forty days. One guy?" |
| 10 | 0:24.8 | Доска теорий: CLONE? TIME-TURNER? POLYJUICE? нитки к нарисованному Спиду | …or none of them? | "Clones? Time-Turner? Or none of them?" |
| 11 | 0:27.4 | «Мы» на диване после двух дел → свиток дел Спида с галочками, он бежит | We do two things… and need a nap. / So we invent clones. | "We do two things and need a nap. So we invent clones." |
| 12 | 0:30.9 | Гермиона и Спид в золотых рамках | Easier than admitting: he just wants it more. / No clones. No Time-Turner. Just will. / Hermione had it too. | "Because it's easier than admitting he just wants it more. No magic. Just will." |
| 13 | 0:34.4 | «Mischief managed.», Маховик | Clone — or just built different? / TELL US IN THE COMMENTS | "Clone, or built different? Tell me in the comments." |

## Подпись к посту
Hermione had a Time-Turner. What does Speed have? 🧙‍♀️⏳ #ishowspeed #harrypotter #hermione #timeturner #speedinchina

## Статус (2026-12-09)
- Сделано: рисерч, сценарий, сборка, своя музыка, звуки (sfx.json → assets/sfx.wav), 720p v1 сдан (render/clones-v1-720.mp4). Кадр уменьшен до 0.87 — текст вне зон интерфейса.
- Ждёт: отзыв; озвучка (по просьбе, сначала проба 2–3 реплик); 4K по просьбе.
- Кадры — обложки YouTube (не видео): Claude in Chrome в облачной сессии недоступен.

## v2 (2026-12-09) — отзыв на v1: «Анимация скучная, хочется другого стиля, хочется динаминчее монтажа, много креатива, много кадров, и поинтереснее музыку, можно из гарри поттера»
- Стиль «магический мем-эдит»: ночное небо Хогвартса, вырезанные из кадров люди-стикеры с белой обводкой (RMBG-1.4 onnx,
  `tools/cutout.py`, модель в scratchpad), лучи, молния-шрам, RGB-сдвиг, удар-наезд, Anton. Код: `remotion/src/v2/` (Fx, Edit → SHOTS).
- Монтаж в бит: 150 BPM, доля 12 кадров, такт 48; 37 планов + нарезка 16×6 кадров ≈ 53 склейки, 35,2 с.
- Музыка — своя «магический трэп» (`tools/trap.py`): хук-удар, Гермиона (лёгкий бит), дроп на уликах (такт 6 = 9,6 с),
  проигрыш на выводе (такты 16–19), финальный удар. Тема Гарри Поттера не взята: записи нет, мелодия под авторским правом;
  её можно поставить звуком из библиотеки TikTok при публикации. Звуки — `sfx2.json`.
- Композиции: `Clones2` (1080), `Clones2-720`.
- v2 сдан: `render/clones-v2-720.mp4`. Отзыв: «реальную сцену из ГП и фрагмент из стрима спида дал» — скачивание с YouTube
  в обход проверки запрещено → запрос `assets/requests/clones.md` (#01 Маховик, #02 мандарин на башне, #03 индонезийская речь).
- Ждёт v3: вставить клипы (OffthreadVideo в рамке «LIVE»), осветлить план Бамстеда (18 с) и «US:» (27 с) — check-visibility.
- 2026-12-09 отзыв на v2: «Давай с озвучкой елевенлабс попррбуем, фоновая музыка очень отвлекает.» → ElevenLabs разрешён в этом чате.
  Проба `vo/probe/narrator-{liam,george,charlie}.mp3` (3 фразы, Whisper — слова совпали). Ждёт выбор голоса → весь текст,
  музыка тише голоса на 14–16 дБ, без хэтов/хора под речью.
- v3 сдан (`render/clones-v3-720.mp4`, 51,7 с): голос ElevenLabs Liam одним заходом с таймингом (`tools/vo11.py` → `vo/align.json`,
  паузы ужаты, atempo 1.15 → `assets/vo/full.wav`, `vo/align2.json`), планы растянуты под реплики (GROUPS в Edit.tsx), субтитры по 3 слова.
- Отзыв: «На фон другую музыку, еще мемных звков, эффектов накидай» → лоу-фай `tools/lofi.py` (88 BPM, −10 дБ под голосом),
  мемные звуки: свои `tools/memes.py` (vine boom, air horn, slide whistle, гонг) + CC0 Freesound (скретч, сверчки, храп — `assets/audio/CREDITS.md`).
  Дорожка — `sfx4.json`. Хорошо зашло: ничего пока (ждём отзыв).

## v4 — статус (2026-12-09)
Отзыв: «Хочется другого стиля все же. Можно же наш аниматик стиль … вставки фоток, видео, креативные вставки фишек. И хочется вставок видео с ним и в ГП сцену».
Отзыв на рисованных персонажей: «В этом стиле персонажи ну очень не похожи. Найди баланс, подбери самое лучшее… идея прикольная».
Решение: настоящие лица (вырезки-стикеры из фото) в нарисованном 2.5D-мире (Большой зал, Шанхай, сцена, спортзал) + HUD/табло/полароиды/видеослоты.
Рисованные Speed.tsx/Hermione.tsx не используются. Пробный лист: preview/v4-style.jpg — ждёт одобрения.
Отзыв на вырезки: «Не надо прям точь в точь как в коте делать, нет. Еще стикер там же не клеится, не смотрится».
Новое решение: «анимированный комикс» — фото переводятся в графический роман (tools/comic.py, look paint + CLAHE, чтобы лица не темнели),
раскладка панелей, герой выходит за рамку (tools/breakout.py), жёлтые плашки рассказчика, пузыри, звукоподражания (шрифт Bangers, OFL).
Код: remotion/src/v4/Comic.tsx; пробный лист preview/v4-comic.jpg — ждёт одобрения.
Пользователь: «Попробуй» → собран весь v4 в комикс-стиле: `remotion/src/v4/Full.tsx` (композиции Clones4 / Clones4-720), звук `tools/sfx5.py` → `sfx5.json` → `assets/sfx5.wav`.
Видеослоты: панели turner/china/award берут `public/vid/clones-0{1,2,3}-*.mp4`, если файл есть, иначе комикс-кадр.
Отзыв на v4-комикс (2026-12-09): «Сценарий зачет, но рисовка все таки нет, стиль нет. Дай еще 3 стиля раскадровкой».
→ сценарий v4 (тайминг, сцены, звук sfx5) оставляем; ищем стиль. Отвергнуто: v1 пергамент, v2 фото-монтаж, рисованные персонажи, стикеры в нарисованном мире, комикс.
Пробные стили: preview/v4-styles.jpg (A кино-глубина, B интернет/экран, C бумажный коллаж), код remotion/src/v4/Styles.tsx — ждёт выбора.
Отзыв: «3 стиля слишком похожи… В интересный, но хочу еще вариантов других». Сделаны D ретро-игра, E доска расследования, F экстренные новости: preview/v4-styles2.jpg, код v4/Styles2.tsx (композиция Styles5).
Отзыв: «D интересно, еще варианты, 5 сразу». Сделаны G тетрадь, H синтвейв/VHS, I футбольные карточки, J терминал-детектор, K паспорт: preview/v4-styles3.jpg, код v4/Styles3.tsx (Styles6). Кандидаты: B интернет, D ретро-игра.
Отзыв: «Из Д для пару кадров, из В первый кадр, и так надо собрать что то целостное, но явно не выбрать это как один стиль. Еще потом я тебе скину фрагмент из фильма и фрагменты со стримов спида, ты оставь место… и даже поищи, предлагай варианты».
→ v5 «микс»: `remotion/src/v4/Mix.tsx` (Clones5 / Clones5-720): лента X (хук, теории, опрос), Google, чат; ретро-игра (бой, Mandarin, EXP, эволюция, значки 13 стран, LEVEL UP); 8 окон под видео (#01–#08, список — assets/requests/clones.md). Звук `tools/sfx6.py`.
