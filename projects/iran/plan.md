# Иран — статус
**Большой фильм — `film.md`.** Ниже — про 34-секундную пробу.
- Проба 34 с собрана (`src/scene.html`), ждёт отзыва. План фильма, сценарий, 3D-идеи — `page/index.html` (артефакт https://claude.ai/artifact/LQ8iaU87nATYpo3PbDWXQ1, slug 9d187f36-74d0-4174-917e-37335d10b076).
- Сборка: `src/timeline.py` (голос → дорожка, слова, планы) → `src/audio.py <папка с DVIDS mp4>` → `tools/render.mjs src/scene.html --scale 0.6667 --workers 4 --audio render/mix.wav` (~3 мин, в фоне) → `tools/master.py`. Лист кадров: `node src/stills.cjs out.jpg t1 t2 …`.
- `src/map3d.js` — 3D-рельеф (высоты Terrarium, спутник NASA, плита Ирана): `M3.render({lon,lat,dist,tilt,yaw,lift,paper,dim})`, `M3.pr(lon,lat,h,onTop)`.
- Не в git: `assets/fr` (нарезка), голос, музыка (incompetech).
## Источники кадров
DVIDS 1034785–1034789 (армия США, 1.01.2027, public domain; «взрывы» — их съёмка). Avash Media, Тегеран, март 2026, CC BY 4.0. LOC — портрет Мосаддыка. TVOntario 1984, «Iran: Between Two Worlds» 1954, фото ворот посольства и заложников (NSArchive) — **права не подтверждены, до публикации проверить или заменить**.
Заголовки NYT: 20.08.1953, 5.11.1979 (дословно, оформление своё). Позиции сторон: Reuters 2.01.2027, заявление Трампа 1.01.2027.
## Не хватает
Кадр ответного удара по Израилю (Commons «Rocket trails in the sky over Tel Aviv 2026.jpg», CC0 — был лимит скачивания): положить `assets/img/tlv1.jpg`, план `tlv` включится сам.
## Подпись
Footage: DVIDS / U.S. Central Command (appearance does not imply endorsement). Photo: Avash Media, CC BY 4.0. Music: “Impact Prelude”, “Echoes of Time v2” Kevin MacLeod (incompetech.com), CC BY 4.0. Maps: NASA, Natural Earth, Terrain Tiles.
## Нарезка (`assets/fr/<имя>`, 30 к/с, восстановить ffmpeg-ом)
blast 1034787 c 22.0 · hit2 1034788 c 20.9 crop 478:850:721:230 · sea 1034789 c 8.05 · man/man2 1034789 c 9.9 (разрезан по склейке) · launch 1034785 · moab 1034786 c 15.6 crop 405:640:400:75 · old/street «Iran: Between Two Worlds» 55.3 / 318 · rev1, shah, mosB — TVOntario 1984 (~1251, 840–944, 920 с).
