# Карта
- `scripts.py` сценарии → `scripts.json`, `voice/<id>.json`; `voice/hooks.json` — тексты хуков.
- Голос: `ELEVEN_USER_ASKED=1 python3 ../../tools/vo-eleven-kz.py voice/f2.json remotion/public/vo` (mp3 + `words.json` с таймингом слов; Adi, eleven_v4).
- Сцены: `remotion/src/F1…F6*.tsx`, общее `kit.tsx` (Stage, Fit, Caps, at(id, n) — время слова), `goals.json` — координаты StatsBomb.
- Сборка: `python3 build-sfx.py` (из корня) → `bash build-hooks.sh [f1 …]` → `render/`. Лист: `node scripts/sheet.mjs out.jpg f1:0,3`.
- Сайт: `python3 build-site.py` → `site/`. Ролики для сайта: `render/f*.mp4` → `site/v/`.
- Фото: Commons, вырезка rembg (isnet-general-use). Авторы — в подвале сайта; CC BY-SA → автор в подписи к посту.
