"""Показать готовые планы подряд с интерфейсом и звуком: python3 chast.py ru <папка R> <ui.mov> выход.mp4 план1 план2 …"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor as TP
H = os.path.dirname(os.path.abspath(__file__)); LG, R, UI, OUT = sys.argv[1:5]; T = json.load(open(f'{H}/timeline_{LG}.json'))['shot']; D = OUT + '_d'; os.makedirs(D, exist_ok=True); J, F = [], []
for k in sys.argv[5:]:
    a, b = T[k]; N = round((b - a) * 30); o = f'{D}/{k}.mkv'; F.append(o)
    J.append(['ffmpeg', '-v', 'error', '-y', '-i', f'{R}/v/{LG}_{k}.mp4', '-ss', f'{max(a - .012, 0):.4f}', '-t', f'{b - a + .1:.4f}', '-i', UI, '-ss', f'{a:.4f}', '-t', f'{b - a:.4f}', '-i', f'{H}/../render/mix_{LG}.wav', '-filter_complex', '[1:v]setpts=N/30/TB[u];[0:v][u]overlay=format=auto,fps=30[v]', '-map', '[v]', '-map', '2:a', '-frames:v', str(N), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', o])
list(TP(2).map(lambda c: subprocess.run(c, check=True), J)); open(D + '/l.txt', 'w').write(''.join(f"file '{f}'\n" for f in F))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', D + '/l.txt', '-af', 'loudnorm=I=-14:TP=-1.5', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', OUT], check=True)
