"""Кадры 3D → плавные планы (RIFE) → <R>/m/base.mp4. python3 montaj.py <R> [планы | --skleit]"""
import json, os, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); R = sys.argv[1]; ONLY = sys.argv[2:]; S = json.load(open(H + '/timeline.json'))['shot']; V = f'{R}/m'; os.makedirs(V, exist_ok=True)
RF = '/tmp/claude-0/s/935394983640/scratchpad/l2/rife/rife-ncnn-vulkan-20221029-ubuntu'; X = lambda *a: subprocess.run([str(q) for q in a], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
ENC = ('-c:v', 'libx264', '-crf', 13, '-preset', 'medium', '-pix_fmt', 'yuv420p'); LOOK = 'scale=720:1280:flags=lanczos,unsharp=5:5:0.45:5:5:0,eq=contrast=1.05:saturation=1.10,setsar=1'; parts = []; pred = 0
for k, (a, b) in S.items():
    N = round(b * 30) - pred; pred = round(b * 30); o = f'{V}/{k}.mp4'; parts.append(o)
    if '--skleit' in ONLY or (ONLY and k not in ONLY): continue
    if k[0] == 'U': X('ffmpeg', '-y', '-f', 'lavfi', '-i', f'color=c=0x16202f:s=720x1280:r=30', '-frames:v', N, *ENC, o); continue
    i, u = f'{V}/i_{k}', f'{V}/o_{k}'; [os.makedirs(q, exist_ok=True) for q in (i, u)]; [os.remove(f'{q}/{x}') for q in (i, u) for x in os.listdir(q)]; F = sorted(x for x in os.listdir(f'{R}/{k}') if x.endswith('.png'))
    for j, x in enumerate(F): X('ffmpeg', '-y', '-i', f'{R}/{k}/{x}', '-pix_fmt', 'rgb24', f'{i}/{j:05d}.png')
    X(f'{RF}/rife-ncnn-vulkan', '-g', -1, '-j', '1:4:1', '-i', i, '-o', u, '-m', f'{RF}/rife-v4.6', '-n', N, '-f', '%05d.png'); X('ffmpeg', '-y', '-framerate', 30, '-start_number', 1, '-i', f'{u}/%05d.png', '-vf', LOOK + ',tpad=stop_mode=clone:stop_duration=1', '-frames:v', N, *ENC, o); [os.remove(f'{q}/{x}') for q in (i, u) for x in os.listdir(q)]; print(k, len(F), '→', N, flush=True)
if not ONLY or '--skleit' in ONLY:
    open(f'{V}/l.txt', 'w').write(''.join(f"file '{p}'\n" for p in parts)); X('ffmpeg', '-y', '-f', 'concat', '-safe', 0, '-i', f'{V}/l.txt', '-c', 'copy', f'{V}/base.mp4')
    n = int(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f'{V}/base.mp4'], capture_output=True, text=True).stdout.strip(',\n')); print('основа', n, 'из', pred, '' if n == pred else 'НЕ СОШЛОСЬ')
