# v7b: паузы в озвучке под живой звук клипов. timeline.json + vo/full.wav → timeline7.json + vo/full7.wav
import json, subprocess
G = [('ron', 'g10', 5.15), ('ron', 'g04', 1.9), ('series', 'g01', 2.3), ('months', 'g02', 3.0), ('obama', 'g03', 2.6), ('skinny', 'g06', 2.5), ('pullup', 'g12', 5.2), ('will', 'g08', 1.4), ('cta', 'g11', 3.0)]
TL = json.load(open('remotion/src/v4/timeline.json')); P = {l['id']: l['t'] - .05 for l in TL['lines']}
cuts = sorted(((P[a], n, d) for a, n, d in G), key=lambda c: c[0])  # порядок в G сохраняется при одной точке
def sh(x): return x + sum(d for p, n, d in cuts if p <= x)
out = {'lines': [], 'gaps': []}; acc = 0
for p, n, d in cuts: out['gaps'].append({'id': n, 't': round(p + acc, 3), 'dur': d}); acc += d
for l in TL['lines']: out['lines'].append({**l, 't': round(sh(l['t']), 3), 'end': round(sh(l['end']), 3), 'words': [[w[0], round(sh(w[1]), 3), round(sh(w[2]), 3)] for w in l['words']]})
out['end'] = round(sh(TL['end']), 3); json.dump(out, open('remotion/src/v4/timeline7.json', 'w'), ensure_ascii=False)
# голос: куски + тишина
parts, a = [], 0
for p, n, d in cuts: parts += [f"[0:a]atrim={a}:{p},asetpts=PTS-STARTPTS[a{len(parts)}]", f"anullsrc=r=48000:cl=mono,atrim=0:{d}[a{len(parts)+1}]"]; a = p
parts.append(f"[0:a]atrim={a},asetpts=PTS-STARTPTS[a{len(parts)}]")
fc = ';'.join(parts) + ';' + ''.join(f'[a{i}]' for i in range(len(parts))) + f'concat=n={len(parts)}:v=0:a=1[o]'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', 'assets/vo/full.wav', '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '1', 'assets/vo/full7.wav'], check=True)
print(out['gaps'], out['end'])
