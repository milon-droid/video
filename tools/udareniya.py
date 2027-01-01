#!/usr/bin/env python3
"""Ударения ДО синтеза (отзыв №50: «да́но»). Словарь голоса ошибается на омографах и редких словах, а проверка по звуку сверяет запись с тем же словарём — поэтому ошибку не видит.
python3 tools/udareniya.py <lines.json>  — читает поле say, прогоняет через словарь vo-qwen.py и сверяет со списком верных ударений; слова-омографы без «+» тоже показывает."""
import json, re, subprocess, sys, os
H = os.path.dirname(os.path.abspath(__file__)); A = '\u0301'
VERNO = 'дано́ о́жил ви́ду ха́грид ге́рмиона- гермио́на гри́нготтсе го́тленд йо́ркшире хо́гсмид хо́гвартс га́рри по́ттер до́бби гриффиндо́ра деме́нтор бомба́рда репа́ро котё́л ржаве́л списа́ли вдре́безги приговори́ли заросли́ фонари́ фона́рь тетиво́й а́рок вы́тесать обма́нка колоколо́в сосе́ди сара́я по́ршень песча́ника'.split()   # одно верное ударение
OMO = 'поезда стоит стоят замок замка стены окна часы дома края стороны острова глаза леса города дуги скалы опоры вода воды руки ноги горы реки земли толпы высоты чулана'.split()                                               # два прочтения: «+» ставит человек
V = {w.replace(A, ''): w for w in VERNO if not w.endswith('-')}
o = subprocess.run([os.path.expanduser('~/.venvs/qwentts/bin/python'), H + '/vo-qwen.py', sys.argv[1], '-o', '/tmp/udar', '--check'], capture_output=True, text=True).stdout
say = {l['id']: l['say'] for l in json.load(open(sys.argv[1]))['lines']}; bad = []; om = []
for s in o.splitlines():
    i, _, t = s.partition(' ')
    if i not in say: continue
    for w in re.findall(r'[А-Яа-яЁё' + A + r']+', t):
        k = w.lower(); g = k.replace(A, '')
        if g in V and V[g] != k: bad.append((i, w, 'надо ' + V[g]))
        if g in OMO and not any('+' in q and q.lower().replace('+', '') == g for q in re.findall(r'[А-Яа-яЁё+]+', say[i])): om.append((i, w))
        if sum(c in 'аеиоуыэюя' for c in g) > 1 and A not in k and 'ё' not in g: bad.append((i, w, 'нет ударения'))
print('✗ ударения' if bad else '✓ ударения', bad); print('омографы без «+» — прочесть глазами:', om); sys.exit(bool(bad))
