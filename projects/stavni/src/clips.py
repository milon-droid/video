"""Отрывки и съёмки → планы F* (720×1280, окно фильма y 240..880; F4 — 200..653). python3 clips.py [планы]. Папка NB (не в git)."""
import json, os, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); NB = '/tmp/claude-0/s/935394983640/scratchpad/nb'; O = f'{NB}/v'; os.makedirs(O, exist_ok=True); S = json.load(open(f'{H}/timeline.json'))['shot']
SRC = dict(T=('clip/x8yf718.mp4', 134, 812, 1920), E=('clip/expl.mp4', 0, 890, 1690), B=('clip/hd.mp4', 36, 610, 1280), M=('re/tf-5-1152-carpentry-part-i-1943.mp4', 6, 468, 610), R=('re/xadobwi.mp4', 0, 720, 1280), P=('re/xae1j8i.mp4', 0, 720, 1280), G=('re/xae1hna.mp4', 0, 720, 1280))   # файл, верх, высота, ширина чистой картинки
# план: [(источник, начало, длина в источнике, доля экранного времени, центр по x 0..1, наезд)]
L = dict(F1=[('T', 82.1, 1.3, .52, .42, .06), ('T', 84.0, .95, .48, .45, .10)], F2=[('T', 86.95, .95, .5, .56, .03), ('T', 85.1, 1.2, .5, .63, .05)], F3=[('T', 91.75, .95, .4, .5, .06), ('T', 93.0, 1.3, .6, .48, .05)], F4=[('B', 118.85, 3.35, .5, .62, .05), ('T', 7.2, 1.6, .22, .45, .05), ('T', 110.0, 1.2, .28, .55, .05)],
         F5=[('R', 456.0, 1.6, .34, .5, 0), ('R', 460.2, 2.0, .33, .4, 0), ('R', 699.5, 2.0, .33, .5, 0)], F6=[('T', 88.86, .56, .15, .5, .05), ('T', 115.6, 1.0, .21, .45, .05), ('T', 17.45, .8, .16, .5, .05), ('M', 154.6, 2.2, .22, .5, .04), ('M', 263, 2.4, .26, .5, .04)], F7=[('T', 85.25, 1.2, .36, .63, .10), ('B', 107.3, 3.2, .64, .42, .05)], F8=[('B', 112.3, 2.4, .62, .45, .03), ('B', 116.0, 1.6, .38, .55, .04)],
         F9=[('E', 275.05, 1.3, .20, .52, .05), ('B', 118.9, 2.8, .28, .62, .06), ('E', 273.35, 1.3, .24, .50, .04), ('T', 82.15, 1.35, .28, .52, .08)], F10=[('T', 106.1, 1.2, .26, .5, .04), ('T', 102.5, 1.2, .26, .36, .04), ('T', 75.7, 1.0, .18, .5, .04), ('T', 122.4, 1.3, .30, .55, .06)], F11=[('T', 4.2, 1.5, .5, .5, .08), ('T', 109.8, 1.4, .5, .55, .08)])
for k in sys.argv[1:] or L:
    N = round((S[k][1] - S[k][0]) * 30); y, h = (200, 453) if k == 'F4' else (240, 640); done = 0; P = []
    for i, (s, a, d, q, cx, z) in enumerate(L[k]):
        f, top, hh, ww = SRC[s]; n = N - done if i == len(L[k]) - 1 else round(N * q); done += n; w = min(ww, hh * 720 / h); ch = w * h / 720; x = min(max(cx * ww - w / 2, 0), ww - w); o = f'{O}/{k}_{i}.mp4'; P.append(o); r = n / 30 / d
        gr = {'B': ',hue=s=0,curves=preset=increase_contrast,noise=alls=9:allf=t', 'M': ',hue=s=0,noise=alls=7:allf=t'}.get(s, ',eq=contrast=1.05:saturation=1.12,noise=alls=3:allf=t')
        vf = f"crop={w:.0f}:{ch:.0f}:{x:.0f}:{top + (hh - ch) / 2:.0f},setpts={r:.4f}*(PTS-STARTPTS),minterpolate=fps=30:mi_mode=blend,scale={720 * 2}:{h * 2}:flags=lanczos,zoompan=z='1+{z}*on/{n}':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2':d=1:s=720x{h}:fps=30,unsharp=5:5:0.5{gr}{',gblur=sigma=7' if k == 'F11' else ''},pad=720:1280:0:{y}:0xf7edd8,setsar=1,tpad=stop_mode=clone:stop_duration=1"
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', str(d), '-i', f'{NB}/{f}', '-an', '-vf', vf, '-frames:v', str(n), '-r', '30', '-c:v', 'libx264', '-crf', '13', '-pix_fmt', 'yuv420p', o], check=True)
    open(f'{O}/{k}.txt', 'w').write(''.join(f"file '{p}'\n" for p in P)); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{O}/{k}.txt', '-c', 'copy', f'{O}/{k}.mp4'], check=True); print(k, N, flush=True)
    g = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{O}/{k}.mp4', '-vf', f'crop=720:{h}:0:{y},fps=10,scale=16:16,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout      # пустые кадры (вспышка, чёрный) внутри отрывка
    for j in range(len(g) // 256):
        q = g[j * 256:j * 256 + 256]; (max(q) - min(q) < 25) and print('  ПУСТОЙ КАДР', k, j / 10, flush=True)
