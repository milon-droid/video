# OCTOPUS — раскадровка (≈27 с, 1080×1920, 30 fps)

| # | Время | Кадр / камера | Текст на экране | Звук |
|---|-------|---------------|-----------------|------|
| 1 | 0.0–2.2 | ХУК. Глаз осьминога крупно в синей толще → отъезд, полоса рентгена проходит по телу — внутри загораются 3 сердца, бьются | **This animal has 3 hearts.** | сонар-пинг, скан «вжж», 3 удара сердца |
| 2 | 2.2–5.2 | Наезд в рентген: 2 маленьких у жабр, 1 большое по центру; подписи-выноски | **2 pump blood to the gills.** / **1 pumps it everywhere else.** | щелчки выносок, тук-тук |
| 3 | 5.2–8.6 | По сосудам течёт кровь — она голубая. Врезка-молекула: у нас Fe (красное), у него Cu (голубое) | **And its blood is blue.** / **copper, not iron** | бульк, «дзынь» молекулы |
| 4 | 8.6–12.0 | Риф днём: осьминог идёт по дну на руках, в углу — HUD монитора ЭКГ, ровный бип | **But here's the weird part.** | бип… бип…, пузыри, музыка вступает |
| 5 | 12.0–16.0 | Рывок: руки собираются, струя воды, след пузырей, смаз; ЭКГ → прямая линия, длинный писк | **Every time it jets…** / **its main heart STOPS.** | вжух-струя, флэтлайн-писк, музыка стоп |
| 6 | 16.0–20.0 | Почему: мантия сжата, манометр давления в красном, сердце сплющено; осьминог «запыхался», батарейка тает | **The jet squeezes it shut.** / **Swimming wears it out.** | скрип давления, пуф |
| 7 | 20.0–24.0 | Приземлился на дно, пошёл на руках вразвалку; ЭКГ оживает | **So octopuses would rather… walk.** | бип-бип возвращается, шлёп-шлёп присосок, музыка снова |
| 8 | 24.0–27.0 | Финал из языка ролика: линия ЭКГ голубой кровью пишет «glean.», три пика-сердца; CTA | **3 hearts. Still single?** / like & tell us in the comments | 3 удара + звонкий аккорд |

Петля: конец (три удара сердец) → начало (три сердца загораются).

## Статус (2026-12-02)
- v1: стиль — векторная иллюстрация (вместо 3D), Remotion `remotion/src/` (Octopus.tsx — осьминог+рентген, Ocean.tsx — толща/риф, Ui.tsx — фразы/выноски/ЭКГ, Video.tsx — монтаж, тайминги в `T`).
- Превью: `cd remotion && SCALE=.4 node scripts/still.mjs Octopus <dir> 1.6 3.9 ...`. Звук: `cues.json` → `python3 tools/sfx.py projects/osminog/cues.json -o projects/osminog/render/sfx.wav --duration 27`.
- Музыка: «Underwater» — Cleyton RX, OpenGameArt, CC0. Подводный фон и пузыри — Oculus Audio Pack (CC BY 4.0).

## Подпись к посту
Octopuses have 3 hearts and blue blood — and the main one stops every time they jet away. 🐙💙 #octopus #sciencefacts #weirdfacts #ocean
Sounds: Oculus Audio Pack by Meta (CC BY 4.0). Music: "Underwater" by Cleyton RX (CC0).
