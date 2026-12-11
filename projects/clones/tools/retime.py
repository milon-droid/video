# v8: тайминг ролика из исходной озвучки. timeline.json + vo/full.wav → timeline7.json + vo/full7.wav
# Правки на оси исходного голоса: паузы с живым звуком клипа (gap), новые реплики ElevenLabs (vo, из vo/add/), вырезы пауз (cut).
import json, subprocess
TL = json.load(open('remotion/src/v4/timeline.json')); LN = {l['id']: l for l in TL['lines']}
def before(i): return LN[i]['t'] - .05
def after_word(i, w): return next(x for x in LN[i]['words'] if x[0].lower().strip('.,?!') == w)[2]
E_ = []  # (позиция, порядок, правка)
def gap(at, gid, d): E_.append((at, len(E_), ('gap', gid, d)))
def vo(at, vid): a = json.load(open(f'assets/vo/add/{vid}.json')); E_.append((at, len(E_), ('vo', vid, round(a['dur'] + .2, 3), a)))
def cut(line, w, keep):  # укоротить паузу после слова w до keep с
    l = LN[line]; ws = l['words']; k = next(j for j, x in enumerate(ws) if x[0].lower().strip('.,?!') == w)
    p0, p1 = ws[k][2], ws[k + 1][1]; d = (p1 - p0) - keep
    if d > 0: E_.append((p0 + keep / 2, len(E_), ('cut', d)))
gap(before('ron'), 'g10', 3.1); vo(before('ron'), 'spoil')
cut('ron', 'like', .22); cut('turner', 'clone', .3); cut('turner', 'nope', .35)
gap(before('series'), 'g01', 2.3); E_.append((before('series'), 99, ('cut', before('real') - before('series')))); DROP = {'series'}  # «Про сериал убери»
gap(before('months'), 'g02', 3.0); gap(before('obama'), 'g03', 2.6); cut('obama', 'films', .3)
gap(before('skinny'), 'g06', 2.5); gap(before('pullup'), 'g12', 5.2)
cut('nap', 'things', .3); gap(before('invent'), 'g22', 2.3)
vo(before('will'), 'idol'); gap(before('will'), 'g23', 2.6); gap(before('will'), 'g20', 3.6); vo(before('will'), 'drum'); gap(before('will'), 'g21', 3.8)
gap(before('cta'), 'g11', 3.0); vo(before('cta'), 'own')  # «После джаст уилл — сцена с Гермионой, затем новое предложение»; cut('cta', 'different', .4)
E_.sort(key=lambda e: (e[0], e[1]))
def sh(x):
    s = 0
    for p, _, e in E_:
        if e[0] == 'cut': s -= min(e[1], max(0, x - p))
        elif p <= x: s += e[2]
    return x + s
out = {'lines': [], 'gaps': []}
for l in TL['lines']:
    if l['id'] in DROP: continue
    out['lines'].append({**l, 't': round(sh(l['t']), 3), 'end': round(sh(l['end']), 3), 'words': [[w[0], round(sh(w[1]), 3), round(sh(w[2]), 3)] for w in l['words']]})
acc = 0
for p, _, e in E_:
    if e[0] == 'cut': acc -= e[1]; continue
    t0 = round(p + acc, 3)
    if e[0] == 'gap': out['gaps'].append({'id': e[1], 't': t0, 'dur': e[2]})
    else: a = e[3]; out['lines'].append({'id': e[1], 'text': a['text'], 't': t0, 'end': round(t0 + a['dur'], 3), 'words': [[w[0], round(t0 + w[1], 3), round(t0 + w[2], 3)] for w in a['words']]})
    acc += e[2]
out['lines'].sort(key=lambda l: l['t']); out['end'] = round(sh(LN['cta']['end']) + .45, 3)  # «Tell me in the comments» — хвост короче на секунду
json.dump(out, open('remotion/src/v4/timeline7.json', 'w'), ensure_ascii=False)
# голос
ins, parts, cur = ['-i', 'assets/vo/full.wav'], [], 0
def seg(f): parts.append(f'[s{len(parts)}]'); return f + f'[s{len(parts) - 1}]'
fc = []
for p, _, e in E_:
    fc.append(seg(f'[0:a]atrim={cur}:{p},asetpts=PTS-STARTPTS'))
    if e[0] == 'cut': cur = p + e[1]; continue
    cur = p
    if e[0] == 'gap': fc.append(seg(f'anullsrc=r=48000:cl=mono,atrim=0:{e[2]}'))
    else: ins += ['-i', f'assets/vo/add/{e[1]}.wav']; fc.append(seg(f'[{len(ins) // 2 - 1}:a]apad=whole_dur={e[2]},atrim=0:{e[2]},aresample=48000'))
fc.append(seg(f'[0:a]atrim={cur},asetpts=PTS-STARTPTS'))
fc = ';'.join(fc) + ';' + ''.join(parts) + f'concat=n={len(parts)}:v=0:a=1[o]'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *ins, '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '1', 'assets/vo/full7.wav'], check=True)
print([(g['id'], g['t']) for g in out['gaps']], out['end'])
