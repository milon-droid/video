# CLEOPATRA — раскадровка (≈29 с, 1080×1920, 30 fps), стиль «бумажная диорама»

| # | Время | Кадр / камера | Текст | Звук |
|---|-------|---------------|-------|------|
| 1 | 0.0–2.6 | ХУК: профиль Клеопатры (бумага) крупно; справа выскакивает астронавт на Луне, потом пирамида | Cleopatra lived closer to the *Moon landing* / than to the *pyramids.* | шелест бумаги, «поп», удар |
| 2 | 2.6–4.6 | Диорама: стройка пирамиды (рампа, блок, рабочие), счётчик 2560 BC | Sounds wrong? Let's *measure.* | тук-тук, верёвка, счётчик |
| 3 | 4.6–9.0 | Полёт вправо вдоль ленты времени, пальмы, обелиски; скобка растёт с числом лет; Клеопатра | *2,491* years → Cleopatra is born. | вжух, тикание счётчика, «дзынь» |
| 4 | 9.0–13.4 | Дальше: Колизей, замок, корабль, паровоз; небо темнеет; Луна, модуль, астронавт | *2,037* years → Moon landing. | вжух, гудок паровоза, радио-бип |
| 5 | 13.4–17.0 | Отъезд: вся лента, две скобки рядом — первая длиннее | To her, the pyramids were *ancient* history. | «ух», аккорд |
| 6 | 17.0–21.4 | Сплит: вверху Египет 2560 BC, внизу снег о. Врангеля — мамонт | While they built them… / *mammoths* were still alive. | ветер, топот, трубный рёв |
| 7 | 21.4–25.2 | Две бумажные карточки: Оксфорд 1096 и Теночтитлан 1325 падают на линейку | *Oxford* is older than the *Aztec Empire.* | шлёп-шлёп, колокол |
| 8 | 25.2–29.0 | Финал: картуш (египетская рамка) с «glean.» | Which one broke your brain? / tell us in the comments | шелест, гонг |

Музыка — светлая, любопытная (не тёмная). Цифры лет — из одной функции `gap()`.

## Статус (2026-12-02)
- v1 сдан (29 с, −13.9 LUFS): `remotion/src/` — Paper.tsx (бумажные декорации), Figures.tsx (Клеопатра, мамонт, Оксфорд, ацтеки), Video.tsx (T, gap(), камера cam()).
- node_modules — ссылка на `../../osminog/remotion/node_modules` (в новом контейнере: `cd projects/osminog/remotion && npm ci`).
- Звук: `cues.json` → `python3 tools/sfx.py projects/kleopatra/cues.json -o projects/kleopatra/render/sfx.wav --duration 29`; мастер `tools/master.py ... --audio`.

## Подпись к посту
Cleopatra lived closer to the Moon landing than to the building of the Great Pyramid. 🤯 Which fact broke your brain? #history #weirdfacts #cleopatra #egypt
Music: "Hidden Temple" (CC0, OpenGameArt).

## v2 «TIME IS BROKEN» (2026-12-02) — по отзыву «мало фактов, очевидно, стиль простенький»
- 9 фактов, 56.6 с: T. rex/стегозавр, акулы/деревья, мамонты/пирамиды, пирамида — самое высокое здание 3 800 лет, Оксфорд/ацтеки,
  Гарвард/матанализ, факс/телефон, зажигалка/спичка, гильотина/«Звёздные войны» 1977. Клеопатра убрана (слишком известна).
- Код: `remotion/src/Video2.tsx` (композиция TimeFacts, тайминги F, мозг-метр BRAIN), иллюстрации `Facts.tsx`. Звук `cues2.json` → `render/sfx2.wav`.
- Фишки: 3D-карточки-дуэли, штампы OLDER/CLOSER/FINALLY/SAME YEAR с тряской, шкала «мозг взорван» 0→100 %, переходы-разрыв бумаги,
  счётчик лет, корона перепрыгивает на собор, вспышка гильотины → кинозал, конфетти, финал-перечень 1–9 («напиши номер»).
- Подпись: Time is broken. 🤯 Which fact broke your brain? Drop the number! #weirdfacts #history #dinosaurs
  Sounds: Oculus Audio Pack by Meta (CC BY 4.0). Music: "Hidden Temple" (CC0, OpenGameArt).
