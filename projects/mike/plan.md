# MIKE — план (2026-12-02), черновик сценария на согласование
Подача как у CAT MAYOR: дерзкий нарратор (тот же голос/тембр), «петух vs ты», английский, 55–65 с.
Стиль: архивный док + 2.5D. Настоящие фото LIFE с параллаксом (петух вырезан из фона, слои по глубине), зерно плёнки, газетные вырезки,
печатная машинка для дат, штамп «LIFE 1945». Между фото — наши сцены-вставки «ты» (диван, телефон) в стиле кота. Подпись фото в углу.

## Текст (черновик) → кадр
1. A chicken with no head made more money than you. — DQH2vr: петух, голова у ног; наезд, удар
2. September 1945. Colorado. Farmer swings the axe... and misses the important part. — топор (наша сцена), вспышка → 6QGMVs идёт по столу
3. Next morning — the headless chicken is still walking around. Looking for breakfast. — CwHDen/awExV0 среди кур
4. Half a brain stem and one ear. That's all he had. Still more than you use on a Monday. — рентген-схема поверх фото (как в OCTOPUS)
5. They fed him with an eyedropper. Straight down the neck. — BAGxll/qwHJQH, пипетка крупно
6. Scientists checked him in Utah. Verdict: yep, still no head. — 5QGasT лаборатория
7. Then LIFE magazine put him in print. Six weeks after the axe. — обложка/разворот, вспышки камер
8. Sideshow on the Long Beach boardwalk. Twenty-five cents a look. Up to six hundred people a day. — набережная (наша сцена), очередь моряков, касса
9. That's about forty-five hundred a month. Around seventy grand in today's money. For standing. Headless. — счётчик $; «ты» на диване: баланс $3.12
10. He gained weight, toured the country, got fan mail by the bag. You got left on read. — 2,5 → 8 lb на весах; мешки писем vs телефон «Seen»
11. Eighteen months later, in a Phoenix motel, he choked. They'd left the syringe at the last show. — тёмная сцена, мотель, шприц на столе шоу
12. Today his town throws him a festival. Every year. Since 1999. — статуя (CC BY), забег 5K, конкурс куриного танца (наши сцены)
13. No head. No brain. Better career. What's your excuse? — финал-«табло»: MIKE vs YOU (как у кота)

## Вопросы на «ок»
- Фото LIFE охраняются; ставим как архив с подписью «Photo: Bob Landry / LIFE, 1945». Риск жалобы низкий.
- Фото с гастролей и с фестиваля в свободном доступе нет → рисуем сами (или пришлите свои — в Drive «Ассеты»).

## Статус
- v1 (2026-12-02): пользователь «1, фото LIFE ставим, текст ок, собирай» + 4 своих фото фестиваля/музея (`assets/fest/u1–u4`).
  Голос Qwen (клон голоса кота `vo/ref-cat-h1.wav`), 65,6 с; музыка Black Tea Rag; звук `cues.py` (99 звуков, голос +9,6 дБ).
  Ролик `mike-v1-720.mp4` (композиция Full-720). Ждёт отзыва.
- Подпись: A chicken with no head made more money than you 🐔 #weirdfacts #history #headlesschicken
  Photos: Bob Landry / LIFE, 1945. Music: "Black Tea Rag" by decimnet (CC BY 4.0). Sounds: Oculus Audio Pack by Meta (CC BY 4.0).
- 2026-12-02: рисерч, 24 фото LIFE (`assets/life/`), статуя CC BY, ТЗ `brief.md`, черновик текста. Ждёт «ок» на текст и подачу фото.

## Статус v2 (2026-12-02)
- Отзыв на v1: нет CTA; мало динамики; хочется 2.5D как CAT MAYOR (архив — дополнение); CTA на лайки/комменты/подписку; дерзость.
- Сделано: нарисованный Майк (`Mike.tsx`), 2.5D-миры (`World.tsx`), Farm с Майком и летящей головой, монтаж с whip-склейками,
  панчами на словах, бегущий Майк, крупные цифры (`Slam`), фото LIFE — вставками `ArchiveCard`, табло MIKE vs YOU, CTA 4:0→4:3 + вопрос в комменты.
- Голос: 6 реплик переписаны дерзко (мат запикан в субтитрах «f*ck»), темп ×1.1 (`vo/tempo.sh` → `q1t`), длина 70.6 с.
- Ждёт: отзыв на v2-720 → 4K.
