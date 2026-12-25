#!/bin/bash
# Надоевшие предметы и приёмы не попадают в сцены (отзыв 25.12.2026 «старинный телевизор пихаешь даже когда не надо»). bash oldcheck.sh [ID …]
cd "$(dirname "$0")/remotion2/src"; bad=0
for f in $(for i in "${@:-GP EN KM QZ B1 BD}"; do echo $i; done); do [ -f $f.tsx ] || continue
 while IFS='|' read -r re why skip; do case " $skip " in *" $f "*) continue;; esac; grep -qE "$re" $f.tsx && { echo "ОШИБКА $f: $why"; bad=1; }; done < ../../banned.txt; done
[ $bad = 0 ] && echo "oldcheck: чисто"; exit $bad
