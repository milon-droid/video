# ТӘУЕЛСІЗДІК — карта
- `research.md` — фактчек и источники (читать перед любой правкой текста/дат).
- `full/` — полная версия, стиль «живая графическая новелла» (37,5 с):
  - `engine.js` — контур `ink()`, `line()`, `glow()`, снег, пар `breath()`, плашки `caption()`, архивный отпечаток `printPhoto()`, пост-шейдер (бумага, кипение 12 к/с, зерно, виньетка).
  - `chars.js` — `head()` (Айгерим/Ерлан: turn, mouth, blink, look, brow, hat knit|fur, smile, tear, rim), `torso()` с шарфом, `ribbon()` шарф с қошқар мүйіз, `mitten()`, `soldier()`, `person()` толпа.
  - `scenes.js` — S1…S12 и таблица `SCENES` (время начала каждой сцены).
  - `archdata.js` — архивные фото в base64 (не в git; пересобрать командой ниже).
- `src/` — первая проба (растр, отклонена: «ничего не видно»).
- `audio/mix_full.py` — звук полной версии; `audio/src/` — записи Freesound CC0 (не в git, ссылки в скрипте/plan).

Сборка archdata.js:
`cd full && python3 -c "import base64;n=['qalam-s2_1','qalam-s2_6','qalam-s2_8','qalam-s3_2','qalam-s3_4','qalam-s4_4','qalam-s4_5','qalam-s1_2','qalam-s1_3','qalam-main'];open('archdata.js','w').write('window.ARCHDATA={'+''.join(f'\"{k}\":\"data:image/jpeg;base64,'+base64.b64encode(open(f'../assets/archive/{k}.jpg','rb').read()).decode()+'\",' for k in n)+'};')"`
Рендер 720: `node ../../tools/render.mjs full/index.html --scale 0.6667 -o render/full720-v.mp4`
Звук: `python3 projects/tauelsizdik/audio/mix_full.py` (из корня), склейка + loudnorm −14.
