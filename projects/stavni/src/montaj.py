"""Монтаж ставен: 3D-кадры → 30 к/с, отрывки, схема → <R>/v/base.mp4. python3 montaj.py <папка кадров R> <папка отрывков> [планы | --skleit]"""
import json, os, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); Y = H + '/../../yurta/src'; R, NB = sys.argv[1:3]; ONLY = sys.argv[3:]; S = json.load(open(H + '/timeline.json'))['shot']
RF = '/tmp/claude-0/s/935394983640/scratchpad/l2/rife/rife-ncnn-vulkan-20221029-ubuntu'; X = lambda *a: subprocess.run([str(q) for q in a], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); os.makedirs(f'{R}/v', exist_ok=True)
RIFE = set('h3 w1 w2 r1 f2 p1 f1 g1'.split()); ENC = ('-c:v', 'libx264', '-crf', 13, '-preset', 'medium', '-pix_fmt', 'yuv420p'); parts = []; pred = 0
for k, (a, b) in S.items():
    N = round(b * 30) - pred; pred = round(b * 30); o = f'{R}/v/{k}.mp4'; parts.append(o)      # длина по накопленным кадрам — без сползания
    if '--skleit' in ONLY or (ONLY and k not in ONLY): continue
    if k == 'U1': X('ffmpeg', '-y', '-f', 'lavfi', '-i', 'color=0x10272b:s=720x1280:r=30', '-frames:v', N, *ENC, o); continue
    if k[0] == 'F': X('ffmpeg', '-y', '-i', f'{NB}/{k}.mp4', '-vf', 'scale=720:1280:flags=lanczos,fps=30,setsar=1,tpad=stop_mode=clone:stop_duration=2', '-an', '-frames:v', N, *ENC, o); continue
    f = sorted(x for x in os.listdir(f'{R}/{k}') if x.endswith('.png')); st = int(f[1][:-4]) - int(f[0][:-4]); m = int(f[-1][:-4]) * 3 + 1; d, e = f'{R}/v/in_{k}', f'{R}/v/out_{k}'
    if not os.path.isdir(e) or len(os.listdir(e)) < m:
        os.makedirs(d, exist_ok=True); os.makedirs(e, exist_ok=True)
        for i, x in enumerate(f): q = f'{d}/{i:05d}.png'; os.path.exists(q) or X('ffmpeg', '-y', '-i', f'{R}/{k}/{x}', '-pix_fmt', 'rgb24', q)
        X(f'{RF}/rife-ncnn-vulkan', '-g', 0, '-i', d, '-o', e, '-m', f'{RF}/rife-v4.6', '-n', len(f) * 3 * st, '-f', '%05d.png') if k in RIFE else X('python3', f'{Y}/plavno.py', d, e, 3 * st)
    X('ffmpeg', '-y', '-framerate', 30, '-i', f'{e}/%05d.png', '-vf', 'scale=720:1280:flags=lanczos,unsharp=5:5:0.45:5:5:0,eq=contrast=1.04:saturation=1.06,setsar=1,fps=30,tpad=stop_mode=clone:stop_duration=2', '-frames:v', N, '-r', 30, *ENC, o)
if not ONLY or '--skleit' in ONLY: open(f'{R}/v/l.txt', 'w').write(''.join(f"file '{p}'\n" for p in parts)); X('ffmpeg', '-y', '-f', 'concat', '-safe', 0, '-i', f'{R}/v/l.txt', '-c', 'copy', f'{R}/v/base.mp4'); print('основа готова')
