# Карта Алматы для с.2: главные улицы, реки, парки (OSM через Overpass) → src/s2/world/citymap.json в метрах от Абая×Байтурсынова.
# Маршрут героев: дом (Байтурсынова, ~330 м южнее Абая) → Абая → на восток до Назарбаева → на север до Гоголя → Арбат.
# python3 -I scripts/citymap.py ../osm/citymap-overpass.json src/s2/world/citymap.json
import json, math, sys, heapq
d = json.load(open(sys.argv[1])); O = (43.24104, 76.92737)
ll = lambda lat, lon: ((lon - O[1]) * 111320 * math.cos(math.radians(O[0])), (lat - O[0]) * 110540)
def rdp(p, e=4):
    if len(p) < 3: return p
    a, b = p[0], p[-1]; L = math.dist(a, b) or 1e-9
    dm, im = max(((abs((b[0]-a[0])*(a[1]-q[1]) - (a[0]-q[0])*(b[1]-a[1])) / L, i) for i, q in enumerate(p[1:-1], 1)))
    return rdp(p[:im+1], e)[:-1] + rdp(p[im:], e) if dm > e else [a, b]
R = lambda p: [[round(x), round(z)] for x, z in p]
roads, rivers, parks = [], [], []; G, P = {}, {}
for e in d['elements']:
    t = e['tags']; pts = [ll(g['lat'], g['lon']) for g in e['geometry']]
    if 'highway' in t:
        roads.append({'n': t.get('name:ru') or t.get('name', ''), 'k': t['highway'], 'p': R(rdp(pts))})
        for a, b, pa, pb in zip(e['nodes'], e['nodes'][1:], pts, pts[1:]):
            P[a], P[b] = pa, pb; L = math.dist(pa, pb); G.setdefault(a, []).append((b, L)); G.setdefault(b, []).append((a, L))
    elif t.get('waterway') == 'river': rivers.append({'n': t.get('name', ''), 'p': R(rdp(pts))})
    elif t.get('leisure') == 'park' and len(pts) > 3: parks.append({'n': t.get('name', ''), 'p': R(rdp(pts, 6))})
names = {}
for e in d['elements']:
    if 'highway' in e['tags']:
        for n in e['nodes']: names.setdefault(n, set()).add(e['tags'].get('name', ''))
def near(x, z, sub): return min((n for n in P if any(sub in s for s in names.get(n, ()))), key=lambda n: math.dist(P[n], (x, z)))
def sp(s, g, allow):
    D = {s: 0}; prev = {}; q = [(0, s)]
    while q:
        dd, u = heapq.heappop(q)
        if u == g: break
        if dd > D[u]: continue
        for v, L in G[u]:
            if not any(any(a in nm for a in allow) for nm in names.get(v, ())): continue
            if dd + L < D.get(v, 1e18): D[v] = dd + L; prev[v] = u; heapq.heappush(q, (dd + L, v))
    path = [g]
    while path[-1] != s: path.append(prev[path[-1]])
    return D[g], [P[n] for n in path[::-1]]
A = ll(43.262, 76.944)  # Арбат (Жибек Жолы)
home = near(40, -330, 'Байтұрсын'); ab = near(0, 0, 'Байтұрсын'); an = near(1500, 0, 'Назарбаев'); ng = near(A[0] + 167, A[1] - 215, 'Назарбаев')
legs = [sp(home, ab, ['Байтұрсын']), sp(ab, an, ['Абай', 'Назарбаев', 'Байтұрсын']), sp(an, ng, ['Назарбаев'])]
route = []; [route.extend(p if not route else p[1:]) for _, p in legs]
cafe = (A[0] + 60, A[1] + 5); route.append(cafe)
L = [round(l) for l, _ in legs]; print('легs м', L, 'всего', sum(L) + round(math.dist(P[ng], cafe)))
json.dump({'roads': roads, 'rivers': rivers, 'parks': parks, 'route': R(rdp(route, 2)), 'legs': L, 'home': R([P[home]])[0], 'abay': R([P[ab]])[0], 'nazAbay': R([P[an]])[0], 'gogol': R([P[ng]])[0], 'cafe': R([cafe])[0],
           'arbat': R([A])[0]}, open(sys.argv[2], 'w'), ensure_ascii=False, separators=(',', ':'))
