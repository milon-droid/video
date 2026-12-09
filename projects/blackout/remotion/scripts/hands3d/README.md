# Проба 3D-рук (25th-procedural-hands, MIT)
Код решателя не в git: `git clone https://github.com/iam25th1/25th-procedural-hands ../ext/25th-procedural-hands` рядом с папкой пробы,
`npm i three@0.186.0 esbuild`. Импорты в page.js/search.mjs — `../25th-procedural-hands/hands/src/…` (поправить путь).
- `search.mjs <phone|mug>` — перебор поворотов кисти: кружка вертикально, большой палец выше указательного (собрать esbuild --platform=node).
- `page.js` → esbuild `--alias:three=./node_modules/three` → bundle.js; `node shot.cjs "c=<json [[предмет, fd, pd]]>&a=<[азимуты]>" out.png`.
Мультяшная заливка: MeshToonMaterial (2 тона) + контур «вывернутой оболочкой» #0c0a14.
