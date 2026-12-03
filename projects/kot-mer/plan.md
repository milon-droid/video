# CAT MAYOR — план (2026-12-02)
Пользователь: «Можно материться, унижать, с озвучкой сразу, хук посильнее надо даже».
Голос: ElevenLabs v3, проба: Chris (cG5aywCwo02La1qAJKNJ, сухой сарказм) / Ed (3IwIPyXc0WRkgKBE8KXP) / Callum (N2lVS1w4EtoT3dr4eOWO) — ждёт выбора.
Стиль: 2.5D — CSS-3D сцена (Stage/Layer, DOF), кресло реально разворачивается (backface), кот с объёмной светотенью.

## Текст озвучки (черновик)
1. A cat had a better career than you. And he licked his own ass at work. — кресло-разворот, кот лижет лапу
2. Twenty fucking years in office. — удар лапой, счётчик 1997→2017
3. Meanwhile you've been "starting Monday" since 2019. — диван, телефон 9h 41m
4. Talkeetna, Alaska. Nine hundred people, one moose, zero good candidates. (Pop ~900 — подтвердить; «moose» — шутка)
5. Legend says the town hated everyone running... so they voted for a kitten. — бюллетени, лапа
6. His office? A general store. His job? Sit there and look cute. Tourists flew in from all over the world. You can't get your own mom to visit.
7. Twenty thirteen: a dog attacked him. He survived and went back to work. You called in sick over a paper cut.
8. Plot twist: Talkeetna doesn't even have a mayor. The job doesn't exist. He kept a fake job for twenty years — you can't keep a real one for six months.
9. When he died, they didn't hold an election. They just got another cat.
10. So get off your ass. Or don't. A cat's got it covered. — CTA: Would you vote for a cat?

## Статус
- v6 (2026-12-02): озвучка ElevenLabs v3 Obsidian «[sarcastic, mocking]» (vo/eleven-v8.py → e8), FOLLOW в плашке, финал BEHIND A CAT + штамп LOSER. `cat-mayor-v6-720.mp4`, 77 с; 4K — `cat-mayor-v6-4k.mp4`.
- v5 (2026-12-02): клон голоса h1 (vo/q4, f0 105), m1 «Final score? Four to zero» + K.O., сцена 2017 (Memorial2), paper cut с рукой по референсу (PaperCut.tsx), призыв-табло 4:3 (Cta.tsx). `cat-mayor-v5-720.mp4`, 73,5 с, −14 LUFS. Ждёт отзыва.
- v4 (2026-12-02): голос Qwen (vo/q3, assemble.py), без шторок, собака 2 тявка. `cat-mayor-v4-720.mp4`, 65,6 с. Ждёт отзыва.
- v3 (2026-12-02): вставка-файтинг после «six months», шторки кот/ты (SW в Full.tsx), карта world-atlas, бульдог, 9 жизней, акценты голоса `vo/accent.py`, звук `cues3.py` (из cues-v2.json). Ролик `cat-mayor-v3-720.mp4`, 67.7 с, −14.7 LUFS. Ждёт отзыва.
- 2026-12-02: «Продолжай, но голос нарратора пониже и подерзче» → голос Obsidian (≈85 Гц, хриплый), темп ×1.12, паузы ≤0.28 с.
- Весь ролик: `remotion/src/Full.tsx` (композиция Full, тайминги из `timeline.json` = слова голоса), сцены `Scenes.tsx`.
- Голос: `vo/lines.json` → `vo/fin/*.wav` → `vo/vo-full.wav`; звук `cues.json` → `render/sfx.wav` (голос внутри, громче фона на 11 дБ).
- Подпись: A cat held a job that doesn't exist for 20 years. What's your excuse? 🐱 #weirdfacts #alaska #catsoftiktok
  Sounds: Oculus Audio Pack by Meta (CC BY 4.0). Music: "Funked Up" (CC0, OpenGameArt). Voice: ElevenLabs.
- Хук-превью (0–10 с) с голосом Chris: `hook-preview.mp4`. Код: `remotion/src/` Stage, Office, Couch, Cat, Video (Hook).
