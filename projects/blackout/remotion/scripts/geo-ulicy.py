# OSM → src/s2/flat/geo.json: дома и дороги вокруг Назарбаева × Толе би … Назарбаева × Гоголя, метры, повёрнуто на 5,6° (улицы идут по осям); начало (0,0) — угол Толе би, X на восток, Z на север
import xml.etree.ElementTree as E, json, glob, os
B = os.path.join(os.path.dirname(__file__), '../../osm/'); LA, LO = 43.25495, 76.94672
N, W, R = {}, {}, []
for f in ['kbtu', 'zenkov', 'arbat']:
    r = E.parse(B + f + '.osm').getroot()
    for n in r.iter('node'):
        a, b = (float(n.get('lon')) - LO) * 81080, (float(n.get('lat')) - LA) * 111130; N[n.get('id')] = (round(a * .99523 + b * .09758, 1), round(b * .99523 - a * .09758, 1))
    for w in r.iter('way'): W[w.get('id')] = ([x.get('ref') for x in w.iter('nd')], {t.get('k'): t.get('v') for t in w.iter('tag')})
    for q in r.iter('relation'):
        t = {x.get('k'): x.get('v') for x in q.iter('tag')}
        if 'building' in t: R.append(([m.get('ref') for m in q.iter('member') if m.get('role') == 'outer'], t))
for ids, t in R:
    for i in ids:
        if i in W: W[i] = (W[i][0], {**t, **W[i][1]})
bl, rd = [], []
for i, (nd, t) in W.items():
    p = [N[x] for x in nd if x in N]
    if len(p) < 2: continue
    xs, ys = [a for a, _ in p], [b for _, b in p]
    if max(xs) < -470 or min(xs) > 640 or max(ys) < -330 or min(ys) > 940: continue
    if 'building' in t and len(p) > 3:
        if p[0] == p[-1]: p = p[:-1]
        a = sum(p[k][0] * p[(k + 1) % len(p)][1] - p[(k + 1) % len(p)][0] * p[k][1] for k in range(len(p))) / 2
        if abs(a) < 60: continue
        if a < 0: p = p[::-1]   # против часовой, если смотреть сверху
        try: lv = float(t.get('building:levels', ''))
        except ValueError: lv = 0
        bl.append({'i': i, 'p': p, 'lv': lv, 's': t.get('addr:street', ''), 'n': t.get('addr:housenumber', ''), 'm': t.get('name', ''), 'a': round(abs(a))})
    elif t.get('highway') in ('primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'pedestrian'):
        rd.append({'p': p, 'h': t['highway'], 'm': t.get('name', ''), 'l': int(t.get('lanes', '2').split(';')[0]), 'o': 1 if t.get('oneway') == 'yes' else 0})
json.dump({'b': bl, 'r': rd}, open(os.path.join(os.path.dirname(__file__), '../src/s2/flat/geo.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(bl), len(rd))
for b in bl:
    if b['m'] or b['n'] in ('99', '78') : 
        xs, ys = [a for a, _ in b['p']], [c for _, c in b['p']]
        if b['a'] > 250: print(b['m'][:34], '|', b['s'][:18], b['n'], 'эт', b['lv'], 'x', min(xs), max(xs), 'z', min(ys), max(ys), len(b['p']))
