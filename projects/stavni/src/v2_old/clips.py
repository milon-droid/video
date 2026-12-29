"""Отрывки фильма → планы F* на весь экран 720×1280 (F6 — верхняя половина 720×480). python3 clips.py [планы]. Исходники в NB (не в git)."""
import json, os, shutil, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); NB = '/tmp/claude-0/s/935394983640/scratchpad/nb'; O = f'{NB}/v2'; os.makedirs(O, exist_ok=True); J = json.load(open(f'{H}/timeline.json')); S, X = J['shot'], J['w']
RF = '/tmp/claude-0/s/935394983640/scratchpad/l2/rife/rife-ncnn-vulkan-20221029-ubuntu'; X_ = lambda *a: subprocess.run([str(q) for q in a], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
SRC = dict(T=('clip/x8yf718.mp4', 138, 804, 1920), E=('clip/expl.mp4', 4, 880, 1700), B=('clip/hd.mp4', 40, 602, 1280), K=('clip/kor.mp4', 58, 268, 848))   # файл, верх, высота, ширина чистой картинки
# (источник, начало, длина в источнике, конец на экране (с), центр по x 0..1, наезд, доп. фильтр)
s1 = lambda k: S[k][1]; NIGHT = ',eq=gamma=1.75:saturation=1.2:contrast=1.08'
L = dict(F1=[('T', 82.1, 1.22, s1('F1'), .42, .07, '')], F2=[('T', 91.95, .75, X['dr'] - .05, .55, .05, ''), ('T', 90.62, .55, s1('F2'), .42, .06, '')],
         F3=[('B', 118.9, 3.3, s1('F3'), .57, .05, ',hue=s=0,curves=preset=increase_contrast')],
         F4=[('E', 185.0, 1.45, X['o_w'] - .1, .64, .04, NIGHT), ('E', 187.25, 2.6, s1('F4'), .765, .10, NIGHT)],
         F5=[('T', 109.75, 1.2, X['smeta'] - .05, .62, .05, ''), ('T', 111.1, .95, s1('F5'), .60, .05, '')],
         F6=[('K', 128.1, 2.8, X['bez'] - .05, .45, .04, ''), ('K', 131.0, 2.6, s1('F6'), .5, .05, '')],
         F7=[('E', 287.62, .42, S['F7'][0] + .75, .35, .02, ''), ('E', 288.25, 1.5, X['upa'] - .55, .56, .05, ''), ('E', 289.85, .30, X['upa'] + .35, .62, .0, ''), ('E', 290.47, .42, X['upa'] + 1.75, .72, .0, ''), ('T', 84.05, .85, s1('F7'), .5, .06, '')],
         F9=[('T', 87.0, .85, S['F9'][0] + 2.1, .56, .04, ''), ('T', 85.25, .9, s1('F9'), .62, .05, '')])
for k in sys.argv[1:] or L:
    h, a0 = (480, S[k][0]) if k == 'F6' else (1280, S[k][0]); N = round((S[k][1] - a0) * 30); done = 0; P = []
    for i, (s, a, d, e, cx, z, gr) in enumerate(L[k]):
        f, top, hh, ww = SRC[s]; n = N - done if i == len(L[k]) - 1 else round((e - a0) * 30) - done; done += n; assert n > 5, (k, i, n)
        ch = min(hh, ww * h / 720); w = ch * 720 / h; x = min(max(cx * ww - w / 2, 0), ww - w); I, Q, o = f'{O}/{k}_{i}i', f'{O}/{k}_{i}q', f'{O}/{k}_{i}.mp4'; P.append(o)
        for q in (I, Q): shutil.rmtree(q, True); os.makedirs(q)
        X_('ffmpeg', '-y', '-ss', a, '-t', d, '-i', f'{NB}/{f}', '-an', '-vf', f'crop={w:.0f}:{ch:.0f}:{x:.0f}:{top + (hh - ch) / 2:.0f}{gr},scale=720:{h}:flags=lanczos,mpdecimate=hi=200:lo=100:frac=.1,setpts=N/24/TB', '-fps_mode', 'passthrough', '-pix_fmt', 'rgb24', f'{I}/%05d.png')
        X_(f'{RF}/rife-ncnn-vulkan', '-g', 0, '-i', I, '-o', Q, '-m', f'{RF}/rife-v4.6', '-n', n, '-j', '1:2:1', '-f', '%05d.png')          # плавное замедление без двоения
        X_('ffmpeg', '-y', '-framerate', 30, '-i', f'{Q}/%05d.png', '-vf', f"scale=1440:{h * 2}:flags=bicubic,zoompan=z='1+{z}*on/{n}':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2':d=1:s=720x{h}:fps=30,unsharp=5:5:0.4,noise=alls=3:allf=t,setsar=1", '-frames:v', n, '-c:v', 'libx264', '-crf', 13, '-pix_fmt', 'yuv420p', o); shutil.rmtree(I); shutil.rmtree(Q)
    open(f'{O}/{k}.txt', 'w').write(''.join(f"file '{p}'\n" for p in P)); X_('ffmpeg', '-y', '-f', 'concat', '-safe', 0, '-i', f'{O}/{k}.txt', '-c', 'copy', f'{O}/{k}.mp4'); print(k, N, flush=True)
    g = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{O}/{k}.mp4', '-vf', 'fps=10,scale=16:16,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout      # пустые кадры (вспышка, чёрный)
    for j in range(len(g) // 256):
        q = g[j * 256:j * 256 + 256]; (max(q) - min(q) < 25) and print('  ПУСТОЙ КАДР', k, j / 10, flush=True)
