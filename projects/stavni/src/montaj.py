"""Монтаж v2: 3D-кадры + отрывки → <R>/v2/base.mp4. python3 montaj.py <R съёмка> <R2 новые планы> <папка отрывков> [планы | --skleit]"""
import json, os, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); R, R2, NB = sys.argv[1:4]; ONLY = sys.argv[4:]; S = json.load(open(H + '/timeline.json'))['shot']; V = f'{R}/v2'; os.makedirs(V, exist_ok=True)
RF = '/tmp/claude-0/s/935394983640/scratchpad/l2/rife/rife-ncnn-vulkan-20221029-ubuntu'; X = lambda *a: subprocess.run([str(q) for q in a], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
ENC = ('-c:v', 'libx264', '-crf', 13, '-preset', 'medium', '-pix_fmt', 'yuv420p'); LOOK = 'scale=720:1280:flags=lanczos,unsharp=5:5:0.45:5:5:0,eq=contrast=1.04:saturation=1.06,setsar=1'
BLUE = dict(h3=62, w1=62, w2=62, g1='dusk', g2='dusk', g3='dusk', v1='raw'); parts = []; pred = 0
def fr(k, n):                                                    # папка кадров плана и их число; если нужно длиннее снятого — досчитать RIFE
    d = f'{R}/v/out_{k}'; m = len(os.listdir(d)) if os.path.isdir(d) else 0; own = f'{R2}/{k}'
    if os.path.isdir(own) or n > m * 1.12:
        src = own if os.path.isdir(own) else f'{R}/{k}'; i, o = f'{V}/i_{k}', f'{V}/o_{k}'; os.makedirs(i, exist_ok=True); os.makedirs(o, exist_ok=True)
        if len(os.listdir(o)) != n:
            [os.remove(f'{o}/{x}') for x in os.listdir(o)]
            for j, x in enumerate(sorted(x for x in os.listdir(src) if x.endswith('.png'))): X('ffmpeg', '-y', '-i', f'{src}/{x}', '-pix_fmt', 'rgb24', f'{i}/{j:05d}.png')
            X(f'{RF}/rife-ncnn-vulkan', '-g', -1, '-j', '1:4:1', '-i', i, '-o', o, '-m', f'{RF}/rife-v4.6', '-n', n, '-f', '%05d.png')
        return o, n
    return d, m
for k, (a, b) in S.items():
    N = round(b * 30) - pred; pred = round(b * 30); o = f'{V}/{k}.mp4'; parts.append(o)
    if '--skleit' in ONLY or (ONLY and k not in ONLY): continue
    if k == 'F6':                                                # экран пополам: сверху кино, снизу наша крыша
        d, m = fr('r1', N); f0 = int(m * .56)
        X('ffmpeg', '-y', '-i', f'{NB}/F6.mp4', '-framerate', 30 * f0 / N, '-i', f'{d}/%05d.png', '-filter_complex', f'[1:v]{LOOK},fps=30,crop=720:800:0:250[b];[0:v]setsar=1[a];[a][b]vstack,tpad=stop_mode=clone:stop_duration=1[v]', '-map', '[v]', '-frames:v', N, *ENC, o); continue
    if k[0] == 'F': X('ffmpeg', '-y', '-i', f'{NB}/{k}.mp4', '-vf', ('crop=690:1226:15:30,scale=720:1280:flags=lanczos,' if k in ('F1', 'F2', 'F5', 'F9') else '') + 'fps=30,setsar=1,tpad=stop_mode=clone:stop_duration=1', '-an', '-frames:v', N, *ENC, o); continue
    d, m = fr(k, N); st = 1
    if k == 'r1': st = int(m * .5); m -= st
    t = f'{V}/t_{k}.mp4' if k in BLUE else o
    X('ffmpeg', '-y', '-framerate', 30 * m / N, '-start_number', st, '-i', f'{d}/%05d.png', '-vf', f"{LOOK}{',reverse' if k == 'h3' else ''},fps=30,tpad=stop_mode=clone:stop_duration=1", '-frames:v', N, *ENC, t)
    if k in BLUE: subprocess.run(['python3', H + '/recolor.py', t, o, str(BLUE[k])], check=True); os.remove(t)
    print(k, N, m, flush=True)
if not ONLY or '--skleit' in ONLY:
    open(f'{V}/l.txt', 'w').write(''.join(f"file '{p}'\n" for p in parts)); X('ffmpeg', '-y', '-f', 'concat', '-safe', 0, '-i', f'{V}/l.txt', '-c', 'copy', f'{V}/base.mp4')
    n = int(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f'{V}/base.mp4'], capture_output=True, text=True).stdout.strip(',\n')); print('основа', n, 'из', pred, '' if n == pred else 'НЕ СОШЛОСЬ')
