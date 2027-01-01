"""Баланс и динамика по монтажу: python3 tools/balans.py <timeline.json> [--vsel регэксп кадров вселенной]
Меряет не «секунды истории» (автор: это не лимит), а провисание: сколько подряд идёт без кадров вселенной,
сколько подряд один и тот же вид источника, средний и самый длинный кусок. Эталон — «Титаны» (projects/gaillard)."""
import json, re, sys
f = sys.argv[1]; C = json.load(open(f))['cuts']; D = C[-1]['b']
V = re.compile(sys.argv[3] if len(sys.argv) > 3 else r'anime/|kadry/|para:|3d:(d2|d3|dor|w6b|w1b|w1f|kn|hz|g3b|g2|mn)$')
def vid(s): return 'вселенная' if V.search(s) else '3D' if s.startswith('3d:') else 'архив' if 'arhiv' in s else 'карта и схемы'
def runs(key):
    R = []; a = 0
    for i in range(1, len(C) + 1):
        if i == len(C) or key(C[i]) != key(C[a]): R.append((C[i - 1]['b'] - C[a]['a'], C[a]['a'], key(C[a]), C[a]['i'])); a = i
    return R
L = [c['b'] - c['a'] for c in C]; dol = {}
for c, l in zip(C, L): dol[vid(c['src'])] = dol.get(vid(c['src']), 0) + l
bez = sorted((r for r in runs(lambda c: vid(c['src']) == 'вселенная') if not r[2]), reverse=True)[:3]; odin = sorted(runs(lambda c: vid(c['src'])), reverse=True)[:3]
print(f'{D:.0f} с, кусков {len(C)}, средний {D / len(C):.2f} с, самый длинный {max(L):.1f} с'); print('доли:', ', '.join(f'{k} {v / D * 100:.0f}%' for k, v in sorted(dol.items(), key=lambda x: -x[1])))
print('дольше всего без вселенной:', ', '.join(f'{r[0]:.1f} с с {r[1]:.0f}-й ({r[3]})' for r in bez)); print('дольше всего один источник:', ', '.join(f'{r[2]} {r[0]:.1f} с с {r[1]:.0f}-й' for r in odin))
# эталон — принятые «Титаны» и «Побег» v4 (192 с; без вселенной до 17 с, один источник до 17 с, вселенная 29 %, кусок 1,7 с). Отзыв №49: красное = ролик не отправлять
P = [s for ok, s in ((bez and bez[0][0] > 18, 'дольше 18 с без кадра вселенной'), (max(L) > 4, 'кусок дольше 4 с'), (D / len(C) > 1.9, 'склейки редкие'), (odin[0][0] > 18, 'долго один и тот же источник'), (dol.get('вселенная', 0) / D < .24, 'кадров вселенной меньше 24 %'), (D > 215, 'ролик длиннее 3:35')) if ok]
print('✗ ' + '; '.join(P) if P else '✓ динамика не хуже «Титанов» и «Побега»'); sys.exit(bool(P))
