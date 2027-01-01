#!/bin/bash
# Одна команда перед сдачей (2026-12-05): прогоняет ВСЕ автопроверки, какие есть у проекта, и печатает
# только итог. Причина: правила из checks.md забывались — проверки лежали по разным местам.
#   bash tools/precheck.sh projects/<проект> render/<ролик>.mp4 [композиция Remotion, напр. FD-720]
#   (с композицией — ещё framecheck по кадрам: одинаковые позы, без тени, предмет за середину, бледные титры)
# Код выхода 1 — есть ошибки. Пункты «глазами» — в конце, коротко (полный список — knowledge/checks.md).
P=${1:?проект}; V=$2; C=$3; R=$(cd "$(dirname "$0")/.." && pwd); bad=0
run() { local name=$1; shift; local out; out=$("$@" 2>&1); local rc=$?
  if grep -q "нет реплик" <<<"$out"; then echo "– $name: нет голоса, пропуск"; return; fi
  if [ $rc -ne 0 ] || grep -qiE "ОШИБКА|FAIL|\[!\]|OVERFLOW" <<<"$out"; then echo "✗ $name"; { grep -iE "ОШИБКА|FAIL|\[!\]|OVERFLOW|warn|^внимание" <<<"$out" || tail -3 <<<"$out"; } | head -8; bad=1
  else echo "✓ $name"; grep "^внимание" <<<"$out" | head -5 | sed 's/^/    /'; fi; }
TL="$P/src/timeline.json"; if [ -f "$TL" ] && grep -q '"cuts"' "$TL"; then run "balans (провисание против «Титанов»)" python3 "$R/tools/balans.py" "$TL"; run "kachestvo (мелкие и мыльные вставки)" python3 "$R/tools/kachestvo.py" "$P"; run "svet_vstavok (тёмные вставки)" python3 "$R/tools/svet_vstavok.py" "$P"; run "perehody (стыки, музыка, провалы звука)" python3 "$R/tools/perehody.py" "$P"; [ -f "$P/assets/vo/lines.json" ] && grep -q '"say"' "$P/assets/vo/lines.json" && run "udareniya (верные ударения в тексте голоса)" python3 "$R/tools/udareniya.py" "$P/assets/vo/lines.json"; fi
if [ -n "$V" ] && [ -f "$P/src/timeline.json" ] && grep -q '"zr"' "$P/src/timeline.json"; then run "zrelishche (родной звук без диктора, ≤ 2:00)" python3 "$R/tools/zrelishche.py" "$V" "$P/src/timeline.json"; fi
Q=$(ls "$P"/assets/vo/*/lines_v.json 2>/dev/null || ls "$P/src/lines.py" 2>/dev/null); if [ -n "$Q" ]; then run "formuly (есть формула — рядом объяснение; без сравнений-посредников)" bash -c 'grep -qiE "футбольн" "$@" && exit 1; ! grep -qE "в квадрате|формул" "$@" || grep -qE "По-простому|это значит|Проще" "$@"' _ $Q; fi
[ -f "$P/nit.txt" ] && [ -f "$P/src/lines.py" ] && run "scenarij (нить истории, повтор формы)" python3 "$R/tools/scenarij.py" "$P/src/lines.py" --nit "$(cat "$P/nit.txt")"
if [ -n "$V" ]; then
  run "qa.py (техпараметры, зоны интерфейса)" python3 "$R/tools/qa.py" "$V" --frames 9
  run "cherni.py (чёрные дыры в 3D)" python3 "$R/tools/cherni.py" "$V"
  run "check-visibility (тёмные/мелкие планы)" python3 "$R/tools/check-visibility.py" "$V" --step 2
  run "videocheck (застывший кадр > 2 с, план > 6 с)" python3 "$R/tools/videocheck.py" "$V"
  run "edgecheck (чёрная полоса у края)" python3 "$R/tools/edgecheck.py" "$V"
  run "emptycheck (пустые стены/фон)" python3 "$R/tools/emptycheck.py" "$V" --step 2
  E="$R/knowledge/etalon/$(basename "$P")"   # эталонные кадры пользователя (2026-12-12)
  if ls "$E"/*.jpg "$E"/*.png >/dev/null 2>&1; then run "refcompare (сравнение с эталонами → $P/qa/refcompare.jpg)" python3 "$R/tools/refcompare.py" "$E" "$V" -o "$P/qa/refcompare.jpg"
  else echo "– refcompare: эталонов нет ($E) — попросить у пользователя 5–10 кадров"; fi
  L=$(ffmpeg -nostats -i "$V" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+I:|Peak:" | tail -2 | tr -s ' ' | tr '\n' ' ')
  echo "• громкость: $L (норма I −14 ±1, пик ≤ −1)"
fi
for j in "$P"/sfx*.json "$P"/audio/sfx*.json; do [ -f "$j" ] || continue
  run "sfx-files $(basename "$j") (все файлы звука на диске)" python3 "$R/tools/sfx-files.py" "$j"
  run "vo-balance $(basename "$j")" python3 "$R/tools/vo-balance.py" "$j"
  run "sfx-repeat $(basename "$j") (надоедливые повторы)" python3 "$R/tools/sfx-repeat.py" "$j"
  run "sfx-phone $(basename "$j")" python3 "$R/tools/sfx-phone.py" "$j"; done
for c in "$P"/src/ep*.html; do [ -f "$c" ] && run "scene-audit $(basename "$c")" node "$R/tools/scene-audit.cjs" "$c"; done
if [ -d "$P/remotion/scripts" ]; then ( cd "$P/remotion"
  [ -f scripts/commentcheck.mjs ] && run "commentcheck (код после //)" node scripts/commentcheck.mjs
  [ -f scripts/posecheck.mjs ] && run "posecheck (руки в боки, злая грусть)" node scripts/posecheck.mjs
  [ -f scripts/handcheck.mjs ] && run "handcheck (риг рук)" node scripts/handcheck.mjs
  [ -f scripts/crowdcheck.mjs ] && run "crowdcheck (массовка разная, руки фона)" node scripts/crowdcheck.mjs
  [ -f scripts/lookcheck.mjs ] && run "lookcheck (герои не похожи друг на друга)" node scripts/lookcheck.mjs
  [ -f scripts/propcheck.mjs ] && run "propcheck (героини не крупнее Бобика, без сковороды в МиСайд)" node scripts/propcheck.mjs
  [ -f scripts/westcheck.mjs ] && run "westcheck («запад» = Атырау/Орал/ЗКО, не сторона Алматы)" node scripts/westcheck.mjs
  [ -f scripts/samecheck.sh ] && run "samecheck (одно место — одна картинка)" bash scripts/samecheck.sh
  # 2026-12-13: «текст вылезает за фигуру» и «элементы не по слою впереди» — повторы, теперь автоматом
  [ -f scripts/textcheck.mjs ] && run "textcheck (текст в плашках через FT+mw, надписи сцены через plane)" node scripts/textcheck.mjs
  # 2026-12-15: «в метро ГЗК — он дома стоит, но двигаются губы»: рассказ-воспоминание — губы рассказчика в кадрах прошлого не двигаются
  [ -f src/s2/flat/metro.tsx ] && run "ГЗК: губы Нурса в метро не двигаются" bash -c "! grep -n \"tk('alish'\" src/s2/flat/metro.tsx"
  [ -f scripts/textcheck.mjs ] && [ -d src/s2/flat ] && run "textcheck с.2 (метро, подъезд, кухня, начало)" node scripts/textcheck.mjs src/s2/flat/open.tsx src/s2/flat/metro.tsx src/s2/flat/kitchen.tsx src/s2/flat/stairs.tsx src/s2/flat/stairwell.tsx
  [ -f scripts/hudcheck.mjs ] && [ -f src/s2/timeline.mjs ] && run "hudcheck (часы не назад, города по-русски)" node scripts/hudcheck.mjs
  [ -f scripts/armside.mjs ] && [ -d src/s2 ] && run "armside (руки не крест-накрест через тело)" node scripts/armside.mjs
  [ -f scripts/rigcheck.mjs ] && [ -d src/s2 ] && run "rigcheck (рука-резина, чужой торс поверх кисти)" node scripts/rigcheck.mjs
  [ -f scripts/factcheck.mjs ] && [ -d src/s2 ] && run "factcheck (год рождения, автобус без света и наличных, хук без Нурса)" node scripts/factcheck.mjs
  # 2026-12-15: «Музык твоих новых нихуя нет» — buildCues() очищал CUES после music(); в миксе должна быть музыка
  [ -f src/s2/timeline.mjs ] && run "музыка в cue-листе с.2" bash -c "node scripts/export-s2.mjs >/dev/null && grep -q 'assets/music/' ../sfx-s2.json"
  [ -f scripts/shadowcheck.mjs ] && run "shadowcheck (квадратные тени, таксист ≠ водитель)" node scripts/shadowcheck.mjs
  [ -f scripts/castcheck.mjs ] && run "castcheck (в филлере — только свой состав, без людей из других серий)" node scripts/castcheck.mjs
  [ -f scripts/movecheck.mjs ] && REMOTION_TELEMETRY=0 run "movecheck (вставки двигаются сами, не «прилепленная картинка»)" bash -c "node scripts/movecheck.mjs | tee /dev/stderr | grep -q 'movecheck: ok'"
  [ -f scripts/roadcheck.mjs ] && run "roadcheck (Назарбаева 2+2, мёртвые светофоры, знаки, остановка, бег поперёк)" node scripts/roadcheck.mjs
  # 2026-12-19 правки v2 §4.2: текст/плашки на лицах и фигурах, текст в зоне интерфейса Shorts — по рамкам из браузера (OVL="FROM TO" — id планов с.2)
  [ -n "${OVL:-}" ] && [ -f scripts/overlapcheck.mjs ] && REMOTION_TELEMETRY=0 run "overlapcheck $OVL (текст не на лицах/фигурах, не в зоне Shorts)" node scripts/overlapcheck.mjs $OVL
  # 2026-12-19 правки v2 (1:28 «сел & Дәурсел & Дәур»): CSS drop-shadow на SVG-тексте при наезде Chromium рисует плитками — только SVG-фильтр
  run "нет CSS drop-shadow на <text> (тайлится при наезде)" bash -c "! grep -rnE \"<text[^>]*filter: 'drop-shadow\" src/s2 --include=*.tsx | grep -v cities3.tsx"
  if [ -n "$C" ] && [ -f scripts/layercheck.mjs ]; then REMOTION_TELEMETRY=0 run "layercheck $C (ближний под дальним, TEXT-FIT по кадрам)" node scripts/layercheck.mjs "$C" 1; fi
  if [ -n "$C" ] && [ -f scripts/framecheck.mjs ]; then REMOTION_TELEMETRY=0 run "framecheck $C (позы, тени, хват, титры)" node scripts/framecheck.mjs "$C" 1.5
  elif [ -f scripts/framecheck.mjs ]; then echo "– framecheck: не запущен — укажите композицию третьим аргументом"; fi
  run "tsc" npx tsc --noEmit; exit $bad ) || bad=1; fi
# 2026-12-09: всплывающий текст (Slam/HandT) не повторяет слова реплики — их уже показывают субтитры
if [ -f "$P/tools/dupcheck.py" ]; then pushd "$P" >/dev/null; run "dupcheck (текст = субтитры)" python3 tools/dupcheck.py; popd >/dev/null; fi
# 2026-12-06: mix() из anim.ts понимает только #rrggbb — короткий #000/#fff даёт NaN → чёрная заливка
m=$(grep -rnoE "mix\([^)]*'#[0-9a-fA-F]{3}'" "$P"/remotion/src/s[2-9] --include=*.tsx 2>/dev/null | head -3); [ -n "$m" ] && { echo "✗ mix() с коротким цветом (#rgb → NaN):"; echo "$m"; bad=1; }
for l in "$P"/render/*.log "$P"/remotion/render/*.log; do [ -f "$l" ] && grep -q OVERFLOW "$l" && { echo "✗ OVERFLOW в $l:"; grep OVERFLOW "$l" | sort -u | head -5; bad=1; }; done
# 2026-12-25 futbol-kz: надоевшие предметы (старый телевизор) — список banned.txt, проверяется файл сцены по имени ролика
if [ -f "$P/oldcheck.sh" ]; then n=$(basename "${V:-}" .mp4); run "oldcheck (надоевшие предметы)" bash "$P/oldcheck.sh" ${n%%-*}; fi
if [ -f "$P/stockcheck.sh" ]; then n=$(basename "${V:-}" .mp4); n=${n%%-*}; for f in "$P/remotion2/src/$n.tsx" "$P/z/$n.py"; do [ -f "$f" ] && run "stockcheck (стоковые видео)" bash "$P/stockcheck.sh" "$f"; done; fi
if [ -f "$P/hdcheck.sh" ] && [[ "$(basename "${V:-}" .mp4)" =~ ^G[PL]$ ]]; then run "hdcheck (клипы от 720 px)" bash "$P/hdcheck.sh" GP; fi
if [ -f "$P/ideacheck.sh" ] && [[ "$(basename "${V:-}" .mp4)" =~ ^G[PL]$ ]]; then run "ideacheck (интерфейсы-идеи ≥5)" bash "$P/ideacheck.sh" GP; fi
if [ -f "$P/fitcheck.mjs" ] && [[ "$(basename "${V:-}" .mp4)" =~ ^G[PL]$ ]]; then run "fitcheck (огромные слова в кадре)" node "$P/fitcheck.mjs" GP; fi
if [ -n "${V:-}" ] && [[ "$P" == *futbol-kz* ]]; then run "hangcheck (висячие планы)" python3 "$(dirname "$0")/hangcheck.py" "$V"; fi
[ -f "$P/src/pravila.py" ] && run "pravila (правила автора этого ролика)" python3 "$P/src/pravila.py"
for o in "$P"/src/okna*.json; do [ -f "$o" ] && run "okna (окно-подсказка висит меньше 1,5 с)" python3 "$(dirname "$0")/okna.py" "$o"; done
if [ -n "${V:-}" ]; then run "zavis (кадр почти не движется дольше 2,2 с)" python3 "$(dirname "$0")/zavis.py" "$V"; fi
if [ -n "${V:-}" ]; then run "vspyshka (затемнение под текстом мигает рывком)" python3 "$(dirname "$0")/vspyshka.py" "$V"; fi
[ -f "$P/render/zvuki.json" ] && run "zvuk_povtor (одни и те же звуки, мультяшные)" python3 "$(dirname "$0")/zvuk_povtor.py" "$P"
if [ -f "$P/logocheck.py" ]; then run "logocheck (гербы видны на фоне)" python3 "$P/logocheck.py"; fi
cat <<'EOF'
— Глазами по листу кадров (повторы, которые пользователь называл 3+ раз):
  1 текст внутри плашки с полями, не за краем  2 субтитр не на табличке/лице/глазах  3 руки: один силуэт, предмет в кулаке
  4 один предмет/место одинаковы во всех планах  5 план ≤ 4 с, нет пустой половины кадра  6 музыка — одна тема мира, тише голоса
  7 звук только у видимого действия, без «вжух/дверь»  8 голос: один тембр, ударения  9 финал — из языка ролика, не плашкой
  10 ЛОГИКА: масштаб к росту (вагон ≈1,25 роста), у камеры крупнее и выше, рука на опоре, тот же предмет в общем и крупном
EOF
exit $bad
