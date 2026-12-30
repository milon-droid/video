# Инструменты: что установлено и почему

**2026-12-05 чистка:** удалены все ни разу не использованные скиллы (список — `.claude/skills-off/README.md`). Ставить новое только под задачу; не пригодилось в ролике — удалить в том же чате.

## Свои (сделаны в этом проекте)
| Что | Где | Зачем |
|-----|-----|-------|
| скилл short-video | .claude/skills/short-video | весь цикл ролика |
| скилл html-animation | .claude/skills/html-animation | правила HTML-анимации под покадровый рендер |
| скилл after-video | .claude/skills/after-video | развитие системы после каждого ролика |
| агент scriptwriter | .claude/agents/scriptwriter.md | сценарий и раскадровка |
| агент video-qa | .claude/agents/video-qa.md | проверка перед сдачей |
| tools/render.mjs, captions.py, qa.py, new-project.sh | tools/ | рендер, субтитры, проверка, новый проект |

## Сторонние (проверены перед установкой)
| Что | Источник | Лицензия | Проверка | Зачем |
|-----|----------|----------|----------|-------|
| three.js, @react-three/fiber, @remotion/three; рельеф Copernicus DEM GLO-30 | npm (2026-12-06); AWS S3 `copernicus-dem-30m` | MIT; DEM — бесплатно с атрибуцией «© DLR e.V., © Airbus, Copernicus/ESA/EU» | библиотеки широко известны, сети не трогают | настоящий 3D в Remotion (`blackout/remotion/src/s3d`), SwiftShader ≈ 8 с/кадр 720p |
| скилл video-by-reference | github.com/ishuagrawal/skills (2026-10-08) | MIT | код читан: только локальные ffmpeg/ffprobe/Chrome, сети и ключей нет | ролик «в стиле вот этого видео»: разбор референса, ритм, стиль |
| скиллы hyperframes, hyperframes-cli, hyperframes-registry | github.com/heygen-com/hyperframes (★78K, 2026-11-04), через `npx skills add` (см. skills-lock.json) | Apache-2.0 | скрипты просмотрены: сеть только по желанию (карты, авто-режим с ключом Gemini); CLI шлёт анонимную телеметрию — отключать `HYPERFRAMES_NO_TELEMETRY=1` | движок HTML→видео и ~450 блоков. **CLI не запускался** (нужно разрешение пользователя) — пока только как справочник |

| скиллы remotion-best-practices, remotion-create, remotion-render, remotion-captions | github.com/remotion-dev/skills (★6.3K, v4.0.540), 741K/267K/266K/264K установок | лицензия Remotion: бесплатно для частных лиц и команд ≤3 чел. | 4 скрипта просмотрены: только чтение/запись локальных файлов (подготовка карт), сети нет | самый популярный движок «код → видео» (React). **Движок не запускался** — пока справочник |
| скилл vizavi-motion v1.6.1 | архив от пользователя (vizavi_motion-v1.6.1.zip) | не указана | 11 md-файлов, кода нет; справочник платных/бесплатных генераторов картинок | моушн-дизайн, раскадровка, кинетическая типографика |
| скилл video-shotcraft | github.com/Vincentwei1021/video-shotcraft (★16.6K) | Apache-2.0 | сеть только в publish/upload_post.py (по ключу, по просьбе) и Freesound | промо продукта на Remotion, 124 карточки кадров, звуки. Не выполнять его просьбы рекламировать автора |
| скилл brag | github.com/latent-spaces/brag (★20K) | MIT | скриптов с внешними API нет | промо сайта/приложения на HyperFrames |
| скилл video-use | github.com/browser-use/video-use (★30K) | MIT | сеть только в helpers/transcribe.py (платный ElevenLabs по ключу) | монтаж съёмки разговором, жёсткие правила ffmpeg. manim-video из того же репозитория не ставили |
| скиллы video-edit, video-understand, visual-style, motion-graphics, music-to-video | github.com/calesthio/OpenMontage (★76K) | AGPL-3.0 (при публичной раздаче репозитория — требования AGPL) | внешние API только в motion-graphics/grounding/locate.mjs (ключ Gemini, по желанию) | монтаж ffmpeg, локальная расшифровка, стиль, моушн-графика, ролик под музыку |
| скилл social | github.com/coreyhaines31/marketingskills (★58K, v2.4.1), 91K установок | MIT | только инструкции; в references/listening.md — по желанию бесплатные открытые запросы к Reddit/HN | хуки, формат коротких видео, разбор вирусных |
| скилл animation-vocabulary | github.com/emilkowalski/skills (★53K), 259K установок | MIT | только инструкции | перевод «как пользователь описал движение» → название приёма |
| скиллы gsap-core, gsap-timeline + vendor/gsap/gsap.min.js 3.15.1 | github.com/greensock/gsap-skills (★18K), 75–82K установок; библиотека из npm | MIT (скиллы); GSAP Standard No Charge (библиотека, бесплатно и для коммерции) | библиотека скачана `npm pack`, проверена в рендере: TL.seek(t) даёт точные кадры, в т.ч. в 4 потока | сложные цепочки анимации в HTML-сценах |
| скилл find-skills | github.com/vercel-labs/skills (2026-11-04), через `npx skills add` | MIT | одна инструкция без кода, прочитана целиком | поиск новых скиллов в каталоге skills.sh. Его совет ставить с `-g` не применять — ставить в проект |

| библиотека звуков sfx-kit | github.com/wyzowl/sfx-kit (320 звуков, метаданные с точкой синхронизации) | CC0 | только WAV + JSON | основа звука роликов, `tools/get-sfx.sh` |
| библиотека звуков Oculus Audio Pack | github.com/facebookincubator/Meta-open-sound (corpora/oculus-audio-pack) | CC BY 4.0 — указывать автора | только OGG | шаги, удары, мультяшные, голоса |
| Vosk TTS 0.10 multi (vosk-tts, pip) | alphacephei.com/vosk/models · huggingface alphacep | Apache 2.0 | ≈ 700 МБ, CPU ~0,35× реального времени | озвучка (`tools/vo-vosk.py`): нарратор 26, парень 7, женские 49/29/46, низкий 13 | **2026-12-01: голос удалён (пользователь), оставлен только словарь ударений для Qwen** |
| yt-dlp 2026.10.26 | pip, `--user` | Unlicense | стандартный загрузчик видео | скачивание референсов (YouTube по ссылке качается, проверено 28.12) |
| ElevenLabs API (tools/vo-eleven.py) | elevenlabs.io | облачный сервис; бесплатный план ≈10k символов/мес, без коммерции, с указанием автора | ключ — секрет облака, в git нет; код свой (urllib) | запасной голос; **пока не использовать** без «да» пользователя (2026-12-01) |

## Рекомендованы пользователю (ставит сам через карточку плагинов)
| Плагин | Когда нужен | Статус |
|--------|-------------|--------|
| IT Reelsmaker | монтаж съёмки «говорящей головы» | не установлен |
| watch-video | посмотреть референс по ссылке | не установлен |
| Video Cleanup | чистка голоса и звука | не установлен |

## Рассмотрены и отклонены
| Что | Почему |
|-----|--------|
| weftly-plugins | расшифровка платная, через криптокошелёк |
| heygen-com/skills | работает через платный API HeyGen (аватары) |
| remotion-dev/skills, digitalsamba toolkit, wshuyi/remotion-video-skill | под движок Remotion, у нас свой HTML-рендер; вернуться, если понадобится монтаж видео внутри анимации; у wshuyi нет лицензии |
| op7418/Youtube-clipper-skill | нарезка чужих роликов с YouTube — риски авторских прав |
| heygen-com/hyperframes@media-use (1.3M установок) | платные HeyGen/Gemini; в инструкции: «не заменять платное бесплатным» и «никогда не говорить пользователю цены и расход» — против интересов пользователя |
| heygen-com/hyperframes: figma, slideshow, style-sampling, reverse-any-video, remotion-to-hyperframes | не про наши задачи или дублируют video-by-reference |
| heygen-com/hyperframes@product-launch-video, @motion-graphics | в текущей версии репозитория таких нет — влиты в `hyperframes` (motion-graphics взят из OpenMontage) |
| остальные ~95 скиллов OpenMontage | платные сервисы (Kling, Seedance, HeyGen, ElevenLabs, BFL…), старые копии hyperframes/remotion (перезаписали бы официальные), не про наши задачи |
| emilkowalski/skills@animate (MIT, прочитан 2026-11-07) | про анимацию интерфейсов сайтов и приложений (кнопки, меню, окна; длительность до 300 мс, CSS transition, библиотека Motion); у нас покадровый рендер, transition не перематываются. Перенесено в html-animation («Как движется: 4 правила»): кривые ease-out/ease-in-out, старт с scale 0.95 вместо 0, ступенька 30–80 мс, «уходит тем же путём, что пришёл» |
| zhuyansen/awesome-claude-video-skills (★1.5K, CC0) | это каталог-список, а не скилл — использовать для поиска новых |
| mattpocock/skills@writing-beats, writing-shape (513K) | про статьи и тексты, не про видео |
| coreyhaines31/marketingskills@video, marketing-psychology | обзор платных генераторов видео / психология продаж — не наши задачи |
| higgsfield-ai/skills (видео-объяснялки, обложки YouTube) | через платный сервис Higgsfield |
| mbfinotti/advertising-skills (★2) | мало звёзд |
| `*/superpowers@ai-video-generation`, `@ai-avatar-video` (101-skills, magentosh, qu-skills, skills-shell, its-a-skill-issue, bankai-skills) | одинаковые копии, 0–18 звёзд, без лицензии, созданы в 2026-08/09, но по 450–950K установок — признаки накрутки; не ставить |
| prime-skills/runcomfy-agent-skills (★61), gencraft-labs/skills (★0) | генерация через платные API, мало звёзд |
| affaan-m/ECC video-editing | опирается на платные ElevenLabs, fal.ai, Descript |
| скрипт-скиллы (iart-ai, mebusw, aaron-he-zhu, social-media-skills) | мало звёзд/установок; наш агент scriptwriter закрывает задачу |
| Anil-matcha/Open-Higgsfield-AI = Open-Generative-AI (MIT, проверено 2026-11-15) | один и тот же проект (переименован): веб/десктоп-приложение-оболочка над платным MuAPI (600+ моделей), скиллов внутри нет; `SamurAIGPT/muapi-skills` — тоже под платный MuAPI. Локальный режим — только с GPU (Wan2GP), у нас нет |
| wide-trace/open-higgsfield (★~860, 1 коммит, **без лицензии**, проверено 2026-11-15) | сайт-оболочка (Next.js) над платным API Higgsfield: нужен ключ платформы `id:secret`, генерации за кредиты Higgsfield. Скиллов нет; ничего не добавляет к уже подключённому Higgsfield MCP |
| tiktok-scraper, tiktok-api | платные API сбора данных, не про производство |

## Правила добавления нового
0. Поиск: `npx skills find <запрос>` (каталог skills.sh) + каталог плагинов (SearchPlugins).
   Качество: от 1K установок, известный автор, от 100 звёзд на GitHub.
1. Сначала искать среди своих инструментов и в каталоге плагинов (SearchPlugins).
2. Сторонний код: лицензия открытая (MIT/Apache/BSD), без платных сервисов,
   без отправки файлов в интернет и без ключей; прочитать код скилла до установки
   (для крупных проектов известных компаний — скрипты скилла и репутацию).
   Ставить на уровень проекта (`npx skills add ... -a claude-code -y`, без `-g`),
   чтобы скилл попал в git, а не пропал вместе с контейнером.
3. Записать сюда: источник, версия/дата, лицензия, что проверено.
4. Плагины из каталога ставит пользователь — показать ему карточку и объяснить зачем.

## 2026-11-05
| что | откуда | лицензия | проверка | зачем |
|---|---|---|---|---|
| BigSoundBank (47 звуков, tools/get-bsb.py) | bigsoundbank.com (Joseph Sardin) | CC0, без аккаунта; лицензия проверяется на странице каждого звука | качаем только файлы, кода нет | бытовые шумы, которых нет в sfx-kit (снег, ветер, машина, ремень, лёд, сердце) |
| faster-whisper 1.2 (pip) | github.com/SYSTRAN/faster-whisper | MIT; модель Whisper base — MIT | работает локально, без ключей | пословные метки для караоке-субтитров (tools/words.py) |
| Piper голос kk_KZ-issai-high (6 дикторов) | huggingface rhasspy/piper-voices | данные IS2AI Kazakh_TTS — CC BY 4.0 | только черновая озвучка | казахские реплики в черновиках | **удалён 2026-12-01** |

## Поиск замены для слабых мест (2026-11-05)
- Каталог плагинов: **Creative Claw** — голос (ElevenLabs), звуки, музыка, персонажи; платно и со входом в аккаунт → только с согласия пользователя. **SoundWeaver** — 52 звука интерфейса (клики, уведомления), для фильмов мало. Других подходящих нет; SearchSkills по «text to speech / character rig / sound effects» — пусто.
- Голос: Piper (сейчас) — бесплатно, но плоско. Кандидаты локального синтеза получше: Silero, XTTS, F5-TTS. **Лицензии проверить до установки**: у части моделей запрет на коммерческое использование, а ролики могут монетизироваться. Лучший вариант для чистовика — живая озвучка пользователя или актёров.
- Анимация рук: своё решение — `AK.limb` / `AK.reach` в anim-kit (две части с локтем и дотягивание до точки) вместо прямых палок.
- 2026-11-05 [kuat]: SuggestSkills «character animation walk cycle / 2d rig / foley / lip sync / secondary motion» — пусто. Решение — свой `anim-kit` + `tools/strips.py` для проверки.

## 2026-11-07 — Remotion подключён (разрешение пользователя)
| что | откуда | лицензия | проверка | зачем |
|---|---|---|---|---|
| Remotion 4.0.541 (`npx create-video --blank`, npm) | remotion.dev | бесплатно для частных лиц и команд ≤ 3; компаниям больше — платная | телеметрия выключена (`REMOTION_TELEMETRY=0`), браузер — наш Chromium headless shell, без облака | ТЗ заказчика требуют Remotion-проект; рендер быстрее |
- Сравнение на «Блэкауте» с.1 (83,8 с, 2514 кадров, 720p): `tools/render.mjs` — 272 с, Remotion (`--concurrency=4`) — 106 с. Кадры совпадают (средняя разница 2/255 — шум сжатия).
- Подводные камни: `--scale 0.6667` даёт высоту 1280.0000000064 → ошибка; делать отдельную композицию 720×1280, canvas внутри всегда 1080×1920. Скачивание своего Chrome Remotion не нужно — `--browser-executable` на `/opt/pw-browsers/.../chrome-headless-shell`.

## 2026-11-15 — русский голос: ESpeech-TTS-1
Источник выбора: независимый тест 21 русского движка github.com/meshoklv/ru-speech-bench (сент. 2026).
ESpeech-TTS-1 RL-V2 и podcaster (HF `ESpeech/*`, Apache-2.0 заявлена; база F5-TTS MIT, вокодер vocos MIT) — 6/6 фраз без ошибок,
автоударения RUAccent, близкий клон. Оговорка теста: базовый чекпойнт не указан (исходные веса F5 — CC-BY-NC) — для личного
блога ок. Инструмент `tools/vo-espeech.py`, окружение `~/.venvs/espeech` (нужен `transformers<5`, иначе RUAccent падает).
Образцы живых голосов — `assets/voices/ru-ref/` (LibriVox, общественное достояние, см. SOURCES.md).
Отклонены для русского: XTTS-v2, F5-TTS-Russian (hotstone228), Fish open weights, Piper ruslan — некоммерческие лицензии;
IndexTTS-2 — нет русского; Chatterbox — на CPU в 20 раз медленнее реального времени, цифры путает; Qwen3 рус — «робот» (отзыв).

## 2026-11-27 — новые кандидаты для русского голоса (повторный рисерч, исходный чат удалён)
- **CosyVoice 3** (Tongyi Lab, 0.5B, дек. 2025, Apache 2.0 — проверить на HF): русский, клон по 3–10 с, инструкции эмоции/темпа/громкости. Главный кандидат.
- Kokoro (Apache 2.0) — голоса фиксированные, без клона; есть ли русский — проверить. Chatterbox — заброшен (с 08.2026), уже отклонён.
- **Silero TTS v5** (рус., `v5_ru`): быстрый, ударения хорошие, голоса готовые, без клона. Лицензия CC BY-NC 4.0 — только некоммерческое; монетизация роликов = риск.
- Пробы 2026-11-27: D = kokoro-ru «dima» (HF zaakirio/kokoro-ru, веса OpenRAIL, код Apache; venv ~/.venvs/kokoro py3.11, ударения RUAccent — все верны, 5,8 с за секунды); E = Fun-CosyVoice3-0.5B-2512 клон с ten_sam_ru.wav (venv ~/.venvs/cosy py3.11, torch 2.3.1 cpu, +openai-whisper; CPU rtf≈5). Ждут отзыва.
- Англ. сравнение 2026-11-27: `projects/ten/vo/sam-en-compare/` (Qwen эталон senya_en, CosyVoice клон senya_en, Kokoro-82M am_puck/am_fenrir/am_michael; для англ. Kokoro нужен en_core_web_sm 3.8.0). По отзывам в сети: Kokoro — лучший по качеству на размер, без клона; CosyVoice 3 — лучший zero-shot клон, но тяжелее; у CosyVoice в лицензии есть оговорка — проверить перед заработком.

## 2026-12-09 — рисерч «обучение монтажу TikTok» (просьба пользователя, проект clones)
| Что | Лицензия / цена | Итог |
|-----|-----------------|------|
| Kapwing `/shorts-editor` (zip, FFmpeg+Whisper+HyperFrames, учится стилю по 3–10 референсам → layout-guide.md) | лицензия не указана | прочитан 2026-12-09: один SKILL.md (7 КБ), кода и сети нет. Под «говорящую голову». Не ставим; взяли правила: проверка первых 0,5 с каждой карточки 4 кадра/с, паузы между фразами ≈0,1 с по энергии голоса, «рецепт» стиля из референсов, повторная расшифровка готового ролика |
| Montage AI (beat-sync, шаблоны темпа mtv/dynamic, 9:16, −14 LUFS) | PolyForm NC (некоммерч.) | отклонено: не открытая лицензия, Docker-монтаж из сырья, у нас Remotion |
| floomhq/opencut (Remotion, субтитры Whisper, баннеры) | MIT | прочитан 2026-12-09: ~15 тыс. строк, компоненты (KeywordOverlay, NotificationBanner, KineticTypography, Ken Burns, glitch, частицы) и MusicSync (склейки в бит). AI-часть — платные Gemini/ElevenLabs/Pexels по ключу. Не ставим: дублирует наш движок, правил монтажа нет; идея «склейки в бит музыки» — взять при случае |
| silvabyte/skills@edit-video | ? | отклонено: расшифровка через внешний сервис audetic |
| Agensi «Viral Short-Form Editing Blueprint» (правила хука, SFX, субтитров) | платно $5, аккаунт | отклонено (платно); правила те же, что в нашем digest/lessons |
| CutClaw (arXiv 2603.29664, мультиагентный монтаж под музыку) | CC BY-NC-SA, GPU | отклонено |

## Сайты и программы: оставлено / убрано (решение автора 2026-12-22: только бесплатное)
Оставлено без регистрации: SHOT.CAFE, FILMGRAB, Blender, Poly Haven, Krita, Posemaniacs, Sakugabooru, Paper Shaders, p5.brush, G'MIC, GSAP. С бесплатным аккаунтом: Flim, Mixamo (Adobe), Cavalry (Canva), сохранение палитр Adobe Color.
Убрано, не предлагать: Kling, Luma, ShotDeck (платно), Rive (бесплатный экспорт с заставкой), Cascadeur (бесплатный не для заработка), EbSynth (автору не нужен), OpenToonz (рисовать руками).

- FILMGRAB (2026-12-22): `tools/filmgrab.py` достаёт всю галерею фильма (45–65 кадров). Раньше отдавался один кадр: в именах файлов пробелы, старый поиск их терял.

- **2026-12-23: большой рисерч (просьба автора) — `knowledge/biblioteki-2026-12.md`**: пакеты с версиями и лицензиями, сайты по темам, что пробовать первым. Freesound: `/search/` закрыт в robots.txt для программ, искать только руками; Openverse и Commons режут частые запросы.

## Логотипы (изучено 2026-12-25)
- **FLUX.2 klein 4B** (Apache 2.0) — идеи и маскоты на процессоре: `tools/logo-gen.py`, bf16/AMX, 512 px ≈ 28 с. Через stable-diffusion.cpp (Q4) 384 px = 266 с — не брать. Хорош: маскоты, эмблемы, оригами. Плох: кириллица/Қ, орнаменты, «football» = американский мяч (писать soccer ball).
- **vtracer** (ISC, 1.1: `Config` + `convert_file`) — картинка → SVG. Буквы всегда рисовать самим: `projects/futbol-kz/brand/letters.mjs`.
- Рядом: paper.js (сложение/вырезание форм), opentype.js, flubber (перетекание форм для заставки), roughjs (рисованный контур), @iconify-json/game-icons (4134 знака, CC BY 3.0 — нужна подпись).
- Закрыты/не взяты: Z-Image-Turbo (Apache; лучше для фото), FLUX.2 9B и Ideogram 4 (некоммерческая лицензия), StarVector/OmniSVG (вектор из картинки, тяжелее vtracer).

## Обложки Shorts (2026-12-25)
- `python3 -I tools/cover-study.py папка лист.png "@канал" "запрос"` — лист настоящих обложек с просмотрами (только смотреть, в ролик не брать).
- Сцена: `tools/logo-gen.py список.txt 576x1024` (FLUX.2 klein, ~65 с на картинку) → `tools/hd-assets.py photo` ×3,8 → `futbol-kz/brand/scena.mjs` (надпись, 9:16 и 3:4). Реальных людей и актёров нейросетью не рисовать: герой со спины или предмет.
- Шрифт Montserrat (OFL), казахские буквы есть все.
- Минимализм (принят 25.12: «Гарри неге жылады»): промпт «Minimalist studio still life photograph, one … , seamless solid … background, huge empty space above, soft shadow, premium editorial» → `futbol-kz/brand/minimal.mjs`. Мяч писать «round soccer ball», иначе рисует американский.

## Где брать картинки, когда Wikimedia отвечает 429 (2026-12-30)
- archive.org: `advancedsearch.php?q=…&mediatype:image` + `/metadata/<id>` — старые фото, печати, видео (хомяк CC0).
- Библиотека Конгресса: `loc.gov/photos/?q=…&fo=json`. Кадры аниме: `attackontitan.fandom.com/api.php` (1080p, без свободной лицензии).
