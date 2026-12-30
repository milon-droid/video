"""Переснять и вклеить только куски ролика: python3 vkleit.py <рабочая папка> i1 g2 e1:1 … (реплика или реплика:номер куска)"""
import json, os, subprocess as sp, sys
S = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); K = json.load(open(H + '/timeline3.json')); C = K['cuts']; N = round(K['dur'] * 30); R = []
for q in C: q['n'] = [z for z in C if z['i'] == q['i']].index(q)
for w in sys.argv[2:]:
    i, n = (w.split(':') + [None])[:2]; Q = [q for q in C if q['i'] == i and (n is None or q['n'] == int(n))]; R.append((round(Q[0]['a'] * 30), min(N, round(Q[-1]['b'] * 30) + 8)))
R.sort(); print(R); PR = [sp.Popen(['node', H + '/kino3_list.js', ','.join(f'{S}/{v}/m' for v in ('v5', 'v3', 'v2')), S + '/msk', 'film', f'{S}/vk{j}.mp4', str(a), str(b)], stdout=sp.DEVNULL) for j, (a, b) in enumerate(R)]; [p.wait() for p in PR]
f = []; p = 0; L = []
for j, (a, b) in enumerate(R):
    if a > p: f.append(f'[0:v]trim=start_frame={p}:end_frame={a},setpts=PTS-STARTPTS[o{j}]'); L.append(f'[o{j}]')
    f.append(f'[{j + 1}:v]setpts=PTS-STARTPTS[n{j}]'); L.append(f'[n{j}]'); p = b
if p < N: f.append(f'[0:v]trim=start_frame={p},setpts=PTS-STARTPTS[z]'); L.append('[z]')
sp.run(['ffmpeg', '-v', 'error', '-y', '-i', S + '/kv.mp4', *sum((['-i', f'{S}/vk{j}.mp4'] for j in range(len(R))), []), '-filter_complex', ';'.join(f) + ';' + ''.join(L) + f'concat=n={len(L)}:v=1[v]', '-map', '[v]', '-r', '30', '-c:v', 'libx264', '-crf', '14', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', S + '/kv2.mp4'], check=True); os.replace(S + '/kv2.mp4', S + '/kv.mp4')
print('кадров', sp.run(['ffprobe', '-v', 'error', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', S + '/kv.mp4'], capture_output=True, text=True).stdout.strip(), 'надо', N)
