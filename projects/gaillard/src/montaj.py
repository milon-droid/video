"""Монтаж: кадры съёмки → RIFE до 30 к/с → <R>/m/base.mp4. python3 montaj.py <съёмка> <папка RIFE> [планы | --skleit]"""
import json, os, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); R, RF = sys.argv[1:3]; ONLY = sys.argv[3:]; S = json.load(open(H + '/timeline.json'))['shot']; V = f'{R}/m'; os.makedirs(V, exist_ok=True)
X = lambda *a: subprocess.run([str(q) for q in a], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); parts = []; pred = 0
LOOK = 'scale=720:1280:flags=lanczos,unsharp=5:5:0.45:5:5:0,eq=contrast=1.05:saturation=1.08,setsar=1'; NIGHT = dict(w5=',eq=gamma=1.25', q1=',eq=gamma=1.12', pv=',eq=gamma=1.15', pk=',eq=gamma=1.22')   # ночь светлее: телефон съедает тени
for k, (a, b) in S.items():
    N = round(b * 30) - pred; pred = round(b * 30); o = f'{V}/{k}.mp4'; parts.append(o)
    if '--skleit' in ONLY or (ONLY and k not in ONLY): continue
    if k == 'm1': X('ffmpeg', '-y', '-f', 'lavfi', '-i', 'color=0x0d1a2c:s=720x1280:r=30', '-frames:v', N, '-c:v', 'libx264', '-crf', 13, '-preset', 'medium', '-pix_fmt', 'yuv420p', o); continue   # карта рисуется интерфейсом
    d = f'{V}/o_{k}'; os.makedirs(d, exist_ok=True)
    if len(os.listdir(d)) != N: [os.remove(f'{d}/{x}') for x in os.listdir(d)]; X(os.path.expanduser('~/.venvs/qwentts/bin/python'), H + '/../../../tools/rife_cpu.py', f'{R}/{k}', d, N, f'{RF}/rife-v4.6')
    X('ffmpeg', '-y', '-framerate', 30, '-start_number', 1, '-i', f'{d}/%05d.png', '-vf', f'{LOOK}{NIGHT.get(k, "")},tpad=stop_mode=clone:stop_duration=1', '-frames:v', N, '-c:v', 'libx264', '-crf', 13, '-preset', 'medium', '-pix_fmt', 'yuv420p', o); print(k, N, flush=True)
if not ONLY or '--skleit' in ONLY:
    open(f'{V}/l.txt', 'w').write(''.join(f"file '{p}'\n" for p in parts)); X('ffmpeg', '-y', '-f', 'concat', '-safe', 0, '-i', f'{V}/l.txt', '-c', 'copy', f'{V}/base.mp4')
    n = int(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f'{V}/base.mp4'], capture_output=True, text=True).stdout.strip(',\n')); print('основа', n, 'из', pred, '' if n == pred else 'НЕ СОШЛОСЬ')
