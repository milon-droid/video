"""Монтаж: кадры 3D → 30 к/с (RIFE) → цвет → сцены по таймингу → интерфейс → звук. python3 montaj.py ru|kz <папка кадров> [планы]"""
import json, math, os, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/..'; LG, R = sys.argv[1:3]; ONLY = sys.argv[3:]; S = json.load(open(f'{H}/timeline_{LG}.json'))['shot']; S0 = json.load(open(f'{H}/timeline_ru.json'))['shot']
RF = '/tmp/claude-0/s/935394983640/scratchpad/l2/rife/rife-ncnn-vulkan-20221029-ubuntu'; X = lambda *a: subprocess.run([str(q) for q in a], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); os.makedirs(f'{R}/v', exist_ok=True); FULL = ('P1', 'P2', 'W', 'Q', 'G')
RIFE = set('s2 s1 k1 k2 k3 k4 u1 w2 w3 o1'.split())      # тонкие детали в движении — нейросеть, остальное — быстрый поток
parts = []
for k, (a, b) in S.items():
    N = round((b - a) * 30); o = f'{R}/v/{LG}_{k}.mp4'; parts.append(o)
    if ONLY and k not in ONLY: continue
    if k == 'x1': X('ffmpeg', '-y', '-framerate', 30, '-start_number', 26, '-i', f'{R}/v/out_w3/%05d.png', '-vf', 'scale=720:1280:flags=lanczos,unsharp=5:5:0.45:5:5:0,eq=contrast=1.04:saturation=1.08', '-frames:v', N, '-c:v', 'libx264', '-crf', 13, '-pix_fmt', 'yuv420p', o); continue      # холодное начало: кусок порыва
    if k in FULL: X('ffmpeg', '-y', '-f', 'lavfi', '-i', 'color=0x24110a:s=720x1280:r=30', '-frames:v', N, '-c:v', 'libx264', '-crf', 12, '-pix_fmt', 'yuv420p', o); continue
    f = sorted(x for x in os.listdir(f'{R}/{k}') if x.endswith('.png')); st = int(f[1][:-4]) - int(f[0][:-4]); m = (int(f[-1][:-4])) * 3 + 1; d = f'{R}/v/in_{k}'; e = f'{R}/v/out_{k}'
    if not os.path.isdir(e) or len(os.listdir(e)) < m:       # 10 или 5 к/с → 30
        os.makedirs(d, exist_ok=True); os.makedirs(e, exist_ok=True)
        for i, x in enumerate(f): q = f'{d}/{i:05d}.png'; os.path.exists(q) or X('ffmpeg', '-y', '-i', f'{R}/{k}/{x}', '-pix_fmt', 'rgb24', q)   # RIFE падает на прозрачном слое
        X(f'{RF}/rife-ncnn-vulkan', '-g', -1, '-j', '1:4:1', '-i', d, '-o', e, '-m', f'{RF}/rife-v4.6', '-n', len(f) * 3 * st, '-f', '%05d.png') if k in RIFE else X('python3', f'{H}/plavno.py', d, e, 3 * st)
    rate = 30
    if (LG != 'ru' and abs(m - N) > 2) or N > m + 2:                          # другой язык — другая длина: пересчитываем кадры, а не дублируем
        z = f'{R}/v/{LG}_{k}'; subprocess.run(['rm', '-rf', z]); q = f'{R}/v/{LG}_{k}_in'; os.makedirs(q, exist_ok=True); [os.path.exists(f'{q}/{i:05d}.png') or os.symlink(f'{e}/{i:05d}.png', f'{q}/{i:05d}.png') for i in range(1, m + 1)]; X('python3', f'{H}/plavno.py', q, z, f'n={N}'); e = z
    vf = 'scale=720:1280:flags=lanczos,unsharp=5:5:0.45:5:5:0,eq=contrast=1.04:saturation=1.08'
    g = {'e3': 1.30, 'e1': 1.10, 'i1': 1.12, 'i2': 1.08, 'i3': 1.12, 'i5': 1.08}.get(k)            # тёмные планы — светлее для телефона
    if g: vf += f',eq=gamma={g}'
    if k == 'a3': vf += ',reverse,setpts=PTS-STARTPTS'
    X('ffmpeg', '-y', '-framerate', rate, '-i', f'{e}/%05d.png', '-vf', vf + ',fps=30,tpad=stop_mode=clone:stop_duration=2', '-frames:v', N, '-r', 30, '-c:v', 'libx264', '-crf', 13, '-preset', 'medium', '-pix_fmt', 'yuv420p', o)
if not ONLY: open(f'{R}/v/{LG}.txt', 'w').write(''.join(f"file '{p}'\n" for p in parts)); X('ffmpeg', '-y', '-f', 'concat', '-safe', 0, '-i', f'{R}/v/{LG}.txt', '-c', 'copy', f'{R}/v/{LG}_base.mp4'); print('основа готова')
