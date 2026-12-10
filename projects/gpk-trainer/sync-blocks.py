"""Копирует общие блоки во все страницы тренажёра.
Шапка (меню сайта) — источник index.html, ставится сразу после <body>.
Ксенон — источник maskot.html, ставится перед </body>.
Запуск: python3 projects/gpk-trainer/sync-blocks.py"""
import re, pathlib
D = pathlib.Path(__file__).parent
PAGES = ['index.html', 'podsudnost.html', 'chek-list-iska.html', 'dokazyvat.html', 'simulyator.html', 'glossariy.html']

def cut(text, start, end):
    a = text.index(start); b = text.index(end) + len(end); return text[a:b]

head = cut((D / 'index.html').read_text('utf-8'), '<!-- ШАПКА: начало', '<!-- ШАПКА: конец -->')
mx = cut((D / 'maskot.html').read_text('utf-8'), '<!-- КСЕНОН: начало', '<!-- КСЕНОН: конец -->')
for name in PAGES:
    p = D / name; s = p.read_text('utf-8')
    if '<!-- ШАПКА: начало' in s:
        s = re.sub(r'<!-- ШАПКА: начало.*?<!-- ШАПКА: конец -->', lambda m: head, s, flags=re.S)
    else:
        s = s.replace('<body>\n', '<body>\n' + head + '\n', 1)
    if '<!-- КСЕНОН: начало' in s:
        s = re.sub(r'<!-- КСЕНОН: начало.*?<!-- КСЕНОН: конец -->', lambda m: mx, s, flags=re.S)
    elif '<!-- КСЕНОН -->' in s:
        s = s.replace('<!-- КСЕНОН -->', mx, 1)
    else:
        i = s.rindex('</body>'); s = s[:i] + mx + '\n' + s[i:]
    p.write_text(s, 'utf-8'); print('ok', name)
