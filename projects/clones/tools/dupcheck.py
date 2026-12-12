# Крупное 3D-слово фона (B3/Hero word) — приём стиля «Глубина+», его не считаем; проверяем всплывашки Slam/HandT.
# Автопроверка (2026-12-09, отзыв «Same time дублируется», «Ноуп дублируется»): крупный текст сцены (B3/Slam/Hero word)
# не должен повторять слова реплики, которая звучит в этой сцене (их и так показывают субтитры).
import json, re, sys
src = open(sys.argv[1] if len(sys.argv) > 1 else 'remotion/src/v4/Depth.tsx').read()
TL = json.load(open(sys.argv[2] if len(sys.argv) > 2 else 'remotion/src/v4/timeline7.json'))
LW = {l['id']: {re.sub(r'[^a-z0-9]', '', w[0].lower()) for w in l['words']} for l in TL['lines']}
T = dict(re.findall(r"(\w+): at\('(\w+)'", src))
STOP = {'the', 'and', 'you', 'one', 'a', 'in', 'he', 'she', 'it', 'is'}
bad = 0
for blk in re.split(r'\n  \{ from: ', src)[1:]:
    blk = blk.split('\n  // ')[0]
    ids = set(re.findall(r"(?:L|at)\('(\w+)'", blk)) | {T[k] for k in re.findall(r'T\.(\w+)', blk) if k in T}
    vo = set().union(*[LW.get(i, set()) for i in ids]) if ids else set()
    for m in re.finditer(r"""(?:<Slam[^>]*?text|<HandT[^>]*?text)=\{?['"`]([^'"`]+)['"`]""", blk):
        ws = {re.sub(r'[^a-z0-9]', '', w.lower()) for w in re.split(r'[\s\\n]+', m.group(1).replace('\\n', ' '))} - STOP - {''}
        hit = ws & vo
        if hit: bad += 1; print(f'[!] дубль с субтитрами: «{m.group(1)}» ↔ реплика {sorted(ids)}: {sorted(hit)}')
print('дублей:', bad)
