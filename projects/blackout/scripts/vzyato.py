"""Что сцена взяла из старого: импорты не из своего файла и картинки. python3 scripts/vzyato.py src/al/KN.tsx (из projects/blackout)"""
import re, sys, os
H = os.path.dirname(os.path.abspath(__file__)) + '/../remotion/'; f = sys.argv[1]; s = open(H + f).read()
print('Детали из других файлов:'); [print('  ', p, '→', ' '.join(n.split())) for n, p in re.findall(r"import \{([^}]*)\} from '(\.[^']*)'", s)]
print('Герои:', ', '.join(sorted(set(re.findall(r"who=\"(\w+)\"", s)) | set(re.findall(r"'(alik|bab|apa|can|put)'", s)))))
print('Картинки:', ', '.join(sorted(set(re.findall(r"""\bn=["']([@\w/]+)["']""", s)) | set(re.findall(r"Sl n=[\"{]+['\"]?([@\w/]+)", s)))))
