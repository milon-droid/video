"""Отрывки фильма → планы F* на весь экран 720×1280 (F6 — верхняя половина 720×480). python3 clips.py [планы]. Исходники в NB (не в git)."""
import json, os, shutil, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); NB = '/tmp/claude-0/s/935394983640/scratchpad/nb'; O = f'{NB}/v2'; os.makedirs(O, exist_ok=True); J = json.load(open(f'{H}/timeline.json')); S, X = J['shot'], J['w']
RF = '/tmp/claude-0/s/935394983640/scratchpad/l2/rife/rife-ncnn-vulkan-20221029-ubuntu'; X_ = lambda *a: subprocess.run([str(q) for q in a], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
SRC = dict(T=('clip/x8yf718.mp4', 138, 804, 1920), E=('clip/expl.mp4', 4, 880, 1700), B=('clip/hd.mp4', 40, 602, 1280), K=('clip/kor.mp4', 58, 268, 848))   # файл, верх, высота, ширина чистой картинки
# (источник, начало, длина в источнике, конец на экране (с), центр по x 0..1, наезд, доп. фильтр)
s1 = lambda k: S[k][1]; NIGHT = ',eq=gamma=1.75:saturation=1.2:contrast=1.08'
L = dict(F1=[('T', 82.1, 1.22, s1('F1'), .42, .07, '')], F2=[('T', 91.95, .75, X['dr'] - .05, .55, .05, ''), ('T', 90.62, .55, s1('F2'), .42, .06, '')],
         F3=[('B', 118.9, 3.3, s1('F3'), .57, .05, ',hue=s=0,curves=preset=increase_contrast')],
         F5=[('T', 111.1, .95, s1('F5'), .60, .05, '')],
         F6=[('K', 128.1, 2.8, X['bez'] - .05, .45, .04, ''), ('K', 131.0, 2.6, s1('F6'), .5, .05, '')],
         F7=[('E', 287.62, .42, S['F7'][0] + .75, .35, .02, ''), ('E', 288.25, 1.5, X['upa'] - .55, .56, .05, ''), ('E', 289.85, .30, X['upa'] + .35, .62, .0, ''), ('E', 290.47, .42, X['upa'] + 1.55, .72, .0, ''), ('T', 84.05, .85, s1('F7'), .5, .06, '')],
         F9=[('T', 87.0, .85, S['F9'][0] + 1.95, .56, .04, ''), ('T', 85.25, .9, s1('F9'), .62, .05, '')])
# FS — сцена просьбы: настоящая скорость, губы совпадают со словами (русский звук = картинка + 13,4 с). (начало в scena92, конец, центр от → до)
G_ = ',eq=gamma=1.5:saturation=1.15:contrast=1.06'
def scene():
    k = 'FS'; a0, b0 = S[k]; V = J['vo']; N = round((b0 - a0) * 30); src = f'{H}/../assets/ref/klipy/scena92.mp4'; P = []; done = 0
    sh = lambda t, f, c: t - V[f][0] + c + 13.4                                     # время ролика → время картинки
    c = [(a0, 'fs1', 38.2), (V['fs1'][1] + .05, 'fs2', 48.05), (V['fs3'][0] + .30, 'fs3', 57.85)]; E = []
    cuts = [51.0, 53.5, 58.05, 61.43, 68.85, 71.52, 73.02, 76]; who = [(.53, .53), (.50, .70), (.46, .46), (.635, .635), (.45, .45), (.53, .53), (.45, .45)]
    for i, (t, f, o) in enumerate(c):
        e = c[i + 1][0] if i < 2 else b0; p, q = sh(t, f, o), sh(e, f, o)
        for m in range(7):
            x, y = max(p, cuts[m]), min(q, cuts[m + 1])
            if y - x > .04: E.append((x, y, *who[m]))
    for i, (x, y, u, v) in enumerate(E):
        n = N - done if i == len(E) - 1 else round((sum(z[1] - z[0] for z in E[:i + 1])) * 30) - done; done += n; o = f'{O}/FS_{i}.mp4'; P.append(o); w = 459
        X_('ffmpeg', '-y', '-ss', f'{x + .02:.3f}', '-i', src, '-an', '-vf', f"fps=30,crop={w}:816:'(iw*({u}+({v}-{u})*min(t/{y - x:.3f},1)))-{w}/2':0{G_},scale=720:1280:flags=lanczos,unsharp=5:5:0.5,noise=alls=3:allf=t,setsar=1,tpad=stop_mode=clone:stop_duration=1", '-frames:v', n, '-c:v', 'libx264', '-crf', 13, '-pix_fmt', 'yuv420p', o)
    open(f'{O}/FS.txt', 'w').write(''.join(f"file '{p}'\n" for p in P)); X_('ffmpeg', '-y', '-f', 'concat', '-safe', 0, '-i', f'{O}/FS.txt', '-c', 'copy', f'{O}/FS.mp4'); print('FS', N, [tuple(round(z, 2) for z in e) for e in E], flush=True)
def mem(k, f, a, crop, gr=',setpts=PTS'):
    N = round((S[k][1] - S[k][0]) * 30) + 1; X_('ffmpeg', '-y', '-ss', a, '-i', f'{NB}/mem/{f}', '-an', '-vf', f'crop={crop}{gr},fps=30,scale=720:1280:flags=lanczos,unsharp=5:5:0.6,setsar=1', '-frames:v', N, '-c:v', 'libx264', '-crf', 13, '-pix_fmt', 'yuv420p', f'{O}/{k}.mp4'); print(k, N, flush=True)
A_ = sys.argv[1:]
if not A_ or 'FS' in A_: scene()
if not A_ or 'F8' in A_: mem('F8', 'x2p5ep9.mp4', 2.0, '202:360:205:0')                        # мем «Гослинг не ест хлопья» (Ryan McHenry)
if not A_ or 'FB' in A_: mem('FB', 'x5llr9q.mp4', 93.75, 'ih*.80*9/16:ih*.80:iw*.45-ih*.80*9/32:ih*.10', ',setpts=1.9*PTS,minterpolate=fps=30:mi_mode=blend')
sys.argv[1:] = [a for a in A_ if a in L] if A_ else []
if A_ and not sys.argv[1:]: sys.exit()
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
