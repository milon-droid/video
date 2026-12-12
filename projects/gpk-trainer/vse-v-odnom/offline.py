"""Копия страницы для работы без интернета: шрифты Google Fonts встраиваются в файл.
python3 offline.py [вход index.html] [выход] — по умолчанию ../render/gpp-trenazher.html и .zip рядом.
Нужен интернет только во время сборки (скачать шрифты)."""
import base64, os, re, sys, urllib.request, zipfile
here = os.path.dirname(os.path.abspath(__file__))
src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, 'index.html')
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(here, '..', 'render', 'gpp-trenazher.html')
UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': UA}), timeout=60).read()
html = open(src, encoding='utf-8').read()
m = re.search(r'<link[^>]+href="(https://fonts\.googleapis\.com/css2[^"]+)"[^>]*>', html)
if not m: sys.exit('ссылка на шрифты не найдена')
css = get(m.group(1).replace('&amp;', '&')).decode()
keep = []
for sub, block in re.findall(r'/\* ([a-z-]+) \*/\s*(@font-face \{[^}]+\})', css):
    if sub not in ('cyrillic', 'cyrillic-ext', 'latin', 'latin-ext'): continue   # русский, казахский, латиница, ₸
    url = re.search(r'url\((https://[^)]+\.woff2)\)', block).group(1)
    b64 = base64.b64encode(get(url)).decode()
    keep.append(block.replace(url, 'data:font/woff2;base64,' + b64))
style = '<style>/* шрифты встроены: страница выглядит так же без интернета */\n' + '\n'.join(keep) + '\n</style>'
html = re.sub(r'<link[^>]+href="https://fonts\.(googleapis|gstatic)\.com[^"]*"[^>]*>\s*', '', html)
html = html.replace('</head>', style + '\n</head>', 1)
assert 'fonts.googleapis' not in html and 'fonts.gstatic' not in html
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
open(out, 'w', encoding='utf-8').write(html)
z = os.path.splitext(out)[0] + '.zip'
with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as f: f.write(out, os.path.basename(out))
print(f'{out}: {os.path.getsize(out)/1e6:.2f} МБ, шрифтов {len(keep)}; {z}: {os.path.getsize(z)/1e6:.2f} МБ')
