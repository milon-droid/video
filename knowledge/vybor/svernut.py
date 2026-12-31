"""Страница с картинками рядом → один html (картинки внутри). python3 svernut.py <папка страницы> <куда.html>. Видео остаются файлами."""
import sys, os, re, base64, json, mimetypes
d, out = sys.argv[1:3]; s = open(d + '/index.html').read(); B = {}
for r, _, fs in os.walk(d):
    for f in fs:
        if f.endswith(('.jpg', '.webp', '.png', '.woff2', '.mp3')): p = os.path.join(r, f); t = 'font/woff2' if f.endswith('woff2') else mimetypes.guess_type(f)[0] or 'image/webp'; B[os.path.relpath(p, d)] = f'data:{t};base64,' + base64.b64encode(open(p, 'rb').read()).decode()
used = set(); D = '_D' ; dyn = 0
def tpl(m):
    global dyn; dyn += 1; return m[1] + '${_D[`' + m[2] + '`]}' + m[3]
s = re.sub(r'((?:src|data-big|poster|href)=["\']?|url\(["\']?)([\w./-]*\$\{[^}`]+\}[\w./-]*\.(?:webp|jpg|png|mp3))(["\')\s>])', tpl, s)
for k, v in sorted(B.items(), key=lambda q: -len(q[0])):
    n = len(re.findall(r'(["\'(=])' + re.escape(k) + r'(?=["\')\s>])', s)); s = re.sub(r'(["\'(=])' + re.escape(k) + r'(?=["\')\s>])', lambda m: m[1] + v, s) if n else s
    if n: used.add(k)
if dyn: s = s.replace('<head>', '<head>', 1); i = s.index('<style') if '<style' in s else s.index('</head>'); s = s[:i] + '<script>var _D=' + json.dumps(B) + '</script>' + s[i:]
open(out, 'w').write(s); print(out, round(len(s) / 1e6, 1), 'МБ, вставлено', len(used), 'динамических', dyn, 'не найдено', [k for k in B if k not in used and not dyn])
