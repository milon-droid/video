"""Взять готовые плавные кадры прошлой версии: python3 povtor.py <старый timeline.json> <старые кадры> <новые кадры> → печатает планы, которые надо считать заново"""
import json, glob, os, sys, shutil
B = '/tmp/claude-0/s/935394983640/scratchpad/big'; A = json.load(open(sys.argv[1]))['shot']; N = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/timeline.json'))['shot']; F0, F1 = sys.argv[2:4]; r = lambda x: round(x * 30); need = []
for k, v in N.items():
    if k[:2] == 'f_': continue
    n = r(v[1]) - r(v[0]); d = next(q for q in (f'{B}/b2/{k}', f'{B}/ba/{k}') if os.path.isdir(q)); src = [os.path.getmtime(x) for x in glob.glob(d + '/*.png')]
    if k not in A or not src: need.append(k); continue
    a0 = r(A[k][0]); o = r(A[k][1]) - a0; ok = [f'{F0}/f/{a0 + 1 + j:05d}.jpg' for j in range(o)]
    if not (n <= o <= n * 1.08) or not all(map(os.path.exists, ok)): need.append(k); continue
    for j in range(n):
        shutil.copy(ok[j], f'{F1}/f/{r(v[0]) + 1 + j:05d}.jpg'); m = f'{F0}/m/{a0 + 1 + j:05d}.png'
        if os.path.exists(m): shutil.copy(m, f'{F1}/m/{r(v[0]) + 1 + j:05d}.png')
print(*need)
