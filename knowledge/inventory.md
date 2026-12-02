# Что есть и когда последний раз использовали (сверка 2026-12-01, новый аккаунт)

Дата «последний раз» — последний коммит проекта, где инструмент упомянут в коде/плане.
Установка в новом облаке: лёгкое — само (скрипт окружения «Videocontent»), голоса — `bash tools/setup-voice.sh qwen|kokoro|cosy` по требованию.

## Голос
| Что | Последний раз | Где | Статус |
|---|---|---|---|
| Qwen3-TTS (рус. с ударениями, англ.) | 2026-12-01 | pesok | стоит, проверен |
| Kokoro (рус. dima/sveta/masha, англ.) | 2026-11-29 | korovy (англ. проба) | стоит, проверен; «получше Квена» |
| CosyVoice 3 (копия голоса) | 2026-11-27 | пробы голоса Сэма (ten) | стоит, проверен (починен setuptools<81) |
| Словарь ударений Vosk | всегда с Qwen | — | стоит |
| Vosk TTS (голос), Piper | 2026-11-18 | popal | **удалены 2026-12-01** по просьбе |
| ESpeech | 2026-11-18 | popal (проба) | удалён 2026-11-27 |
| ElevenLabs | ПОПАЛ, с 2026-12-02 | Starter (подписка пользователя) | библиотечные голоса — да; дизайн голоса — нет права у ключа |

## Звук и музыка
| Что | Последний раз | Где | Статус |
|---|---|---|---|
| Freesound (через free-audio / Openverse) | 2026-12-01 | pesok | доступ открыт |
| sfx-kit (CC0), Oculus Audio Pack (CC BY), BigSoundBank (CC0) | 2026-11-30 | blink, holod | 875 звуков, ставятся сами |
| `tools/master.py` (сведение) | 2026-11-30 | blink | в git |
| `tools/music.py`, `tools/sfx.py` (синтез) | 2026-11-29 | korovy | в git; music.py — старые стили не брать |
| Jamendo (CC-музыка) | 2026-11-28 | ten ep2 | 8 треков докачаны |
| OpenGameArt (CC0-музыка) | 2026-11-27 | odinochka | 18 треков докачаны (`get-music.sh`) |
| Wikimedia | 2026-11-15 | blackout | доступ открыт |
| Mixkit | никогда | — | доступ открыт, запас |
| `vo-balance.py` / `sfx-phone.py` | 2026-11-16 / 11-15 | ne-ochen / blackout | в git, обязательны перед сдачей |
| Аудио не из git по CREDITS.md | — | — | `python3 tools/get-credits-audio.py <папка>` |

## Картинка и рендер
| Что | Последний раз | Где | Статус |
|---|---|---|---|
| three.js (3D-движки) | 2026-11-30 | blink | npm в проекте (`npm ci`) |
| HTML-рендер `tools/render.mjs` | 2026-11-30 | blink | проверен |
| Скан головы Lee Perry-Smith (CC BY 3.0) | 2026-11-30 | blink | в git |
| Quaternius 3D-модели (CC0: корова, лошадь, свинья, овца) | 2026-11-29 | korovy | в git |
| GSAP | 2026-11-29 | korovy | в git (vendor) |
| Remotion | 2026-11-27 | odinochka | проверен (popal) |
| anim-kit (риг персонажей 2D) | 2026-11-18 | popal | `templates/components/` |
| субтитры `words.py` (faster-whisper) | 2026-11-18 | popal | стоит, модель скачана |
| `patch.py` (правка куска) | 2026-11-07 | kuat | в git |
| HyperFrames | никогда | — | скилл отключён, нужно «да» |
| yt-dlp (референсы) | — | — | стоит |

## Стили / движки (все в git, папка проекта)
pesok (12-01) · DON'T BLINK хоррор про сонный паралич, three.js + инфографика (11-30) · ленивец proba3 джунгли, ленивец кодом без моделей (11-29) · ХОЛОД тепловизор (11-30) · skvoz скетчбук (11-30) ·
КОРОВЫ 3D-камера (11-29) · ТЕНЬ пластилин-3D (11-28) · снеговик пластилин (11-27) · globus снежный шар (11-27) ·
dekabr 3D-городок (11-27) · ОДИНОЧКА аниме Remotion (11-27) · PIECES витраж (11-26) · CROOKED пряник (11-26) ·
RED масло (11-26) · STITCHED (11-26) · 20 WINTERS гравюра (11-24) · 12 SHOTS вспышка (11-23) · SMILE плёнка 1932 (11-23) ·
КЛЯКСА тушь (11-23) · glubina пиксель-дизеринг (11-23) · lava, korobka, mayak, samolet (11-23) · ПОПАЛ flat 2D (11-18).

## Скиллы, агенты, плагины
- Активные (в репозитории): short-video, html-animation, voiceover, after-video, reference-research, real-sound, free-audio,
  remotion-best-practices/-render/-captions, social, video-by-reference; агенты scriptwriter, video-qa.
- Отключены (`.claude/skills-off/`, не использовались): hyperframes×3, brag, music-to-video, motion-graphics, video-shotcraft,
  gsap-core/-timeline, remotion-create, visual-style, vizavi-motion и др.
- Аккаунт: Google Drive/Docs/Sheets/Slides, Gmail, GitHub, Canva, Higgsfield (платный — не запускать), Superpowers.
