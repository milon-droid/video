# zakon-too — план

Формат: 1080×1920, 30 fps, 60 с. Площадка: TikTok / Reels / Shorts. Без голоса: музыка + звук на каждое событие.
Сцена: `src/scene.html` (GSAP, один таймлайн; фоны — инлайн-SVG). Сценарий по сценам — `brief.md`.

## Сборка
```bash
node projects/zakon-too/cues.mjs                                   # window.CUES → cues.json
python3 tools/sfx.py projects/zakon-too/cues.json -o projects/zakon-too/assets/sfx.wav --duration 60
python3 tools/music.py -o projects/zakon-too/assets/music.wav --duration 60 --style trap --bpm 96 --seed 3
# микс: музыка −13 дБ, fade 58–60 с; loudnorm → −14.2 LUFS, пик −1.1 dBFS → assets/mix.wav
node tools/render.mjs projects/zakon-too/src/scene.html --scale 2 --audio projects/zakon-too/assets/mix.wav -o projects/zakon-too/render/zakon-too-4k.mp4
```

## Раскладка (проверено по кадрам)
- Крупное число top 300 (авто-подгон ≤ 920 px), плашка top 610, субтитр top 1250, прогресс-бар 8 сегментов.
- Штампы: s1 «решение отменят» 3,9 с; далее b+2,6…5,2 с. Кнопки CTA 56,3 / 56,5 с, нажатия 57,4 / 58,4 с.

## Подпись к посту и хештеги
Почему решение собрания ТОО могут отменить: 7 правил, которые нарушают чаще всего. Сохраните, чтобы не ошибиться.
Нормы упрощены для ролика — сверяйте с законом «О ТОО и ТДО» на adilet.zan.kz.
#корпоративноеправо #ТОО #юристКазахстан #бизнесКазахстан #право

Звуки: CC0 (sfx-kit), музыка сгенерирована — указывать авторов не нужно.

## Статус
- 2026-12-04: сцена, звук, рендер 4K + 720p-превью — отправлено.
- 2026-12-04, правка: убраны «Сохранить/Подписаться» (ролик для тренажёра, не для канала) → финал «Теперь — практика». Добавлена горизонтальная версия 1920×1080 (`make-land.sh` → `src/scene-land.html`). В тренажёре: телефон — вертикальная, компьютер — горизонтальная (`projects/corp-trainer/media/`).
