"""голос → монтажный лист. Кусок: (реплика, слово-якорь, источник, z от/до, x от/до, слово на экране, метка). Источник: файл из assets/f или shema:<имя>"""
import json, os, wave
from lines import L
H = os.path.dirname(os.path.abspath(__file__)); V = H + '/../assets/vo/v1/'; WD = json.load(open(V + 'words.json'))
C = [
('h1', 0, 'k-poezd', 1.0, 1.2, .3, .18, 'ЭКСПРЕСС', 'Фильм, 2001'), ('h1', 'А', 'shema:rzhav', 1, 1, 0, 0, 'МЕТАЛЛОЛОМ', ''),
('h2', 0, 'shema:birka', 1, 1, 0, 0, '17 ЛЕТ', ''), ('h2', 'Как', 'k-poezd', 1.35, 1.1, .15, .3, '', ''),
('i1', 0, 'shema:zast', 1, 1, 0, 0, '', ''),
('p1', 0, 's1-07-harry-hogwarts-letter', 1.0, 1.15, .5, .55, '', 'Сериал, 2026'), ('p1', 'Осталось', 'tv-04-hogwarts-castle-night', 1.0, 1.12, .4, .55, '', 'Сериал, 2026'), ('p1', 'Четыре', 'shema:put0', 1, 1, 0, 0, '4 ОСТАНОВКИ', ''),
('v1', 0, 'shema:put1', 1, 1, 0, 0, '', ''), ('v1', 'Вокзал', 'k-vokzal', 1.0, 1.15, .2, .45, 'ВОКЗАЛ', 'Фильм'), ('v1', 'девять', 's-vokzal', 1.0, 1.15, .2, .4, '9 ¾', 'Сериал, 2026'),
('v2', 0, 'k-vokzal', 1.2, 1.05, .75, .55, 'НЕ ТОТ!', ''), ('v2', 'Стены', 'shema:platf', 1, 1, 0, 0, '', ''),
('v3', 0, 'k-poezd', 1.1, 1.25, .85, .92, '', 'Фильм, 2001'), ('v3', 'Взяли', 'shema:nomera', 1, 1, 0, 0, '', ''),
('v4', 0, 'sentpankras', 1.0, 1.2, .5, .55, 'СОСЕД', 'Вокзал Сент-Панкрас'), ('v4', 'Строим!', 'shema:vokzal', 1, 1, 0, 0, 'СТРОИМ!', 'Здесь будет 3D: вокзал'),
('v5', 0, 'shema:koroleva', 1, 1, 0, 0, '', ''), ('v5', 'Гарри,', 's-vokzal', 1.1, 1.6, .3, .36, 'БЕГИ!', 'Сериал, 2026'),
('e1', 0, 'shema:put2', 1, 1, 0, 0, '', ''), ('e1', 'Сам', 'tv-05-hogwarts-express-5977-hogsmeade-night', 1.3, 1.1, .8, .7, 'ПОЕЗД', 'Сериал, 2026'), ('e1', 'Но', 'shema:rzhav', 1, 1, 0, 0, 'РЖАВЧИНА', ''),
('e2', 0, 'shema:birka', 1, 1, 0, 0, '1964', ''), ('e2', 'Спас', 'olton', 1.0, 1.15, .72, .6, '', 'Настоящий паровоз'), ('e2', 'Чинили', 'olton', 1.7, 1.5, .55, .4, '16 ЛЕТ', ''),
('e3', 0, 'shema:parovoz', 1, 1, 0, 0, 'СТРОИМ!', 'Здесь будет 3D: паровоз'), ('e3', 'Поехали!', 'most', 1.5, 1.2, .3, .4, 'ПОЕХАЛИ!', 'В жизни'),
('m1', 0, 'shema:put3', 1, 1, 0, 0, '', ''), ('m1', 'Долина.', 'tr1-19-harry-express-window', 1.15, 1.25, .3, .35, '', 'Сериал, 2026'), ('m1', 'Нужен', 'shema:kamen', 1, 1, 0, 0, '', ''),
('m2', 0, 'shema:most', 1, 1, 0, 0, 'СТРОИМ!', 'Здесь будет 3D: мост'), ('m2', 'И', 'most', 1.0, 1.25, .5, .45, 'ОДИН БЕТОН', 'Мост Гленфиннан'),
('m3', 0, 'shema:loshad', 1, 1, 0, 0, '', ''), ('m3', 'Только', 'most', 2.0, 1.6, .7, .5, 'НЕ ЗДЕСЬ!', ''),
('g1', 0, 'shema:put4', 1, 1, 0, 0, '', ''), ('g1', 'Хогсмид.', 'k-hogsmid', 1.0, 1.15, .3, .5, 'ХОГСМИД', 'Фильм, 2001'), ('g1', 'В', 'goatland', 1.0, 1.15, .4, .55, 'ГОТЛЕНД', 'В жизни'), ('g1', 'И', 'shema:zakryto', 1, 1, 0, 0, '', ''),
('g2', 0, 's-hogsmid', 1.0, 1.12, .3, .5, '8 ЛЕТ', 'Сериал, 2026'), ('g2', 'Но', 'goatland', 1.25, 1.45, .45, .5, '', 'В жизни'), ('g2', 'А', 'k-hogsmid', 1.3, 1.1, .7, .55, '', 'Фильм, 2001'),
('f1', 0, 'sentpankras', 1.2, 1.3, .5, .5, 'ПЕРЕПУТАЛИ', ''), ('f1', 'поезд', 'olton', 1.2, 1.3, .7, .7, 'СПИСАЛИ', ''), ('f1', 'станцию', 'goatland', 1.1, 1.2, .5, .5, 'ЗАКРЫЛИ', ''), ('f1', 'А', 'tv-08-harry-looking-up-awe', 1.0, 1.12, .52, .55, '', 'Сериал, 2026'), ('f1', 'доехал!', 'm-hogvarts', 1.0, 1.15, .5, .6, 'ДОЕХАЛ!', ''),
('q8', 0, 'shema:most', 1, 1, 0, 0, '1 ЛАЙК = 1 КАМЕНЬ', ''), ('q8', 'Соберём', 'shema:vokzal', 1, 1, 0, 0, '', ''), ('q7', 0, 'k-hogsmid', 1.4, 1.0, .5, .3, 'ЧТО СТРОИМ?', '')]
t = .15; VO = {}; W = {}
for i, s in L:
    w = wave.open(f'{V}z_{i}.wav'); d = w.getnframes() / w.getframerate(); VO[i] = [round(t, 3), round(t + d, 3)]
    W[i] = [[x, round(t + a, 3)] for x, a in zip(s.split(), WD.get(i, [d * k / len(s.split()) for k in range(len(s.split()))]))]; t += d + (.34 if i != 'i1' else .2)
D = round(t + .5, 3); K = []
for i, a, src, z0, z1, x0, x1, sl, mt in C:
    at = VO[i][0] - .12 if a == 0 else next(q for x, q in W[i] if x == a) - .05
    K.append(dict(i=i, a=max(0, round(at, 3)), src=src, z=[z0, z1], x=[x0, x1], sl=sl, mt=mt))
for k, n in zip(K, K[1:] + [dict(a=D)]): k['b'] = n['a']
CAP = []                                                     # подпись: до 3 слов, до знака конца фразы
for i, s in L:
    g = []
    for n, (x, a) in enumerate(W[i]):
        g.append([x, a]); e = W[i][n + 1][1] if n + 1 < len(W[i]) else VO[i][1] + .15
        if len(g) == 3 or x[-1] in '.!?,' or sum(len(q[0]) for q in g) > 15: CAP.append(dict(w=g, a=g[0][1], b=e)); g = []
    if g: CAP.append(dict(w=g, a=g[0][1], b=VO[i][1] + .15))
json.dump(dict(dur=D, vo=VO, cuts=K, caps=CAP, W=W), open(H + '/timeline.json', 'w'), ensure_ascii=False)
open(H + '/../ui/timeline.js', 'w').write('const TL=' + json.dumps(dict(dur=D, vo=VO, cuts=K, caps=CAP), ensure_ascii=False))
print(D, 'с,', len(K), 'кусков, самые длинные', sorted(((round(k['b'] - k['a'], 1), k['i'], k['src']) for k in K), reverse=True)[:5])
