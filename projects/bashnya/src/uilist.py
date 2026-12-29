"""Лист: интерфейс поверх кадров. python3 uilist.py out.jpg план[:доля] … — кадр из чистовой съёмки или из проб"""
import json, os, subprocess, sys, tempfile, glob
from PIL import Image
S = json.load(open('timeline.json'))['shot']; B = '/tmp/claude-0/s/935394983640/scratchpad/big'; out, *Q = sys.argv[1:]; Q = [(q.split(':')[0], float((q + ':.85').split(':')[1])) for q in Q]; T = [round(S[k][0] + u * (S[k][1] - S[k][0]), 3) for k, u in Q]; d = tempfile.mkdtemp(); r = subprocess.run(['node', 'ui_list.js', d] + [str(t) for t in T], capture_output=True, text=True); print(r.stdout, r.stderr[-300:]); W = 330; im = Image.new('RGB', ((W + 6) * min(6, len(T)), 592 * ((len(T) + 5) // 6)))
for i, ((k, u), t) in enumerate(zip(Q, T)):
    F = sorted(glob.glob(f'{B}/ba/{k}/*.png')) or glob.glob(f'{B}/bp/{k}/0005.png'); b = Image.open(F[min(len(F) - 1, int(u * len(F)))]).convert('RGBA').resize((W, 587)) if F else Image.new('RGBA', (W, 587), (60, 80, 110, 255))
    b.alpha_composite(Image.open(f'{d}/{str(t if t != int(t) else int(t)).zfill(6)}.png').convert('RGBA').resize((W, 587), 1)); im.paste(b.convert('RGB'), ((W + 6) * (i % 6), 592 * (i // 6)))
im.save(out, quality=88)
