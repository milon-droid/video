"""Сценарий: нить и повтор формы. python3 tools/scenarij.py <lines.py со списком L> --nit "корень,корень" (схема knowledge/shema.md)"""
import re, runpy, sys
L = [x[:2] for x in runpy.run_path(sys.argv[1])['L']]; NIT = [w.strip().lower() for w in sys.argv[sys.argv.index('--nit') + 1].split(',')]; bad = 0
F = [i for i, s in L if re.search(r'\bА (тут|здесь|в жизни|отсюда|в сериале)\b', s)]
if len(F) > 5: bad = 1; print(f'✗ форма «у них так, а тут так» {len(F)} раз ({", ".join(F)}) — это список, не история')
else: print(f'✓ форма «а тут» {len(F)} раз: {", ".join(F)}')
c = 0; run = []; W = []                                               # сколько знаков подряд без нити (15 знаков ≈ 1 с)
for i, s in L + [('', NIT[0])]:
    if any(w in s.lower() for w in NIT):
        if c > 375: W.append((c, run))
        c = 0; run = []
    else: c += len(s); run.append(i)
for c, r in W: bad = 1; print(f'✗ нить пропала на ≈{c / 15:.0f} с: {r[0]}–{r[-1]}')
if not W: print('✓ нить не пропадает дольше 25 с')
D = [i for i, s in L if len(s) > 125]
print(('внимание: длинные реплики: ' + ', '.join(D)) if D else '✓ реплики короткие'); sys.exit(bad)
