# «Экспресс» v1 — где мы (01.01.2027)
- Сценарий v3 `src/lines.py` (структура «Титанов», отзывы №47–48), ~5 мин. Монтаж `src/timeline.py` (сам пишет `syomka.txt`, `nuzhno.json`), титры `ui/kino.js`, звук `src/audio.py` (паровоз и гудок синтезом), купе и дементор `src/kupe.py`.
- Порядок: `$S/golos1.sh ekspress v3` → `src/golos.sh` → `tools/chetche.py` на картинки → `BIG=$S/big J=2 PCT=90 bash src/sem.sh $S/ek1/film $(cat src/syomka.txt)` → `src/rife.sh $S/ek1` → `src/it.py $S/ek1` (нужен `$S/ek1/mk` → `$S/pob3/mk`) → `OUT=ekspress-v1-720p.mp4 bash src/sborka.sh $S/ek1 film zvuk` → precheck.
