"""Учебный пример «2 проблемы → доработки»: собирает копию тренажёра с двумя
намеренно внесёнными ошибками — так страница выглядела бы по промпту без
доработок 12 и 13. Рабочий index.html не меняется.
python3 demo-problemy.py [куда]   (по умолчанию ../render/do-dorabotok-12-13.html)"""
import sys, os
here = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, '..', 'render', 'do-dorabotok-12-13.html')
s = open(os.path.join(here, 'index.html'), encoding='utf-8').read()
BREAK = [
    # Проблема 1: срок считается с самой даты начала, а не со следующего дня
    ("const begin = add(start, 1);", "const begin = start;"),
    # Проблема 2: «военный» проверяется первым и перебивает спор о правах ребёнка
    ("    if (kind === 'invest') return { rule: 'invest',",
     "    if (military) return { rule: 'military', court: 'Военный суд', art: 'ст. 27 ч. 2', why: 'Одна из сторон — военнослужащий или воинская часть.' };\n    if (kind === 'invest') return { rule: 'invest',"),
]
for a, b in BREAK:
    assert s.count(a) == 1, a
    s = s.replace(a, b)
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
open(out, 'w', encoding='utf-8').write(s)
print('собрано:', os.path.abspath(out))
