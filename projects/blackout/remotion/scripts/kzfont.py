#!/usr/bin/env python3
"""Казахские буквы в шрифтах без них (2026-12-17, отзыв: «казахские буквы в тех шрифтах выделяются» — браузер брал их из
другого шрифта). Unbounded и JetBrains Mono: Ә Ө Ү Һ — ссылки на готовые глифы (Ə Ɵ Y h); Қ Ң — К/Н + хвостик (из |),
Ғ Ұ — Г/Y + перекладина (из -). Составные глифы, поэтому толщина идёт за весом шрифта.
Запуск: python3 scripts/kzfont.py public/fonts/Unbounded-VF.ttf public/fonts/JetBrainsMono-VF.ttf"""
import sys
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphComponent
# смещения подобраны по габаритам глифов (font units): (база, [(компонент, dx, dy, sx, sy)])
P = {
 'Unbounded': dict(alias={'Ә': 'uni018F', 'ә': 'uni0259', 'Ө': 'uni019F', 'ө': 'uni0275', 'Ү': 'Y', 'ү': 'y', 'Һ': 'h', 'һ': 'h'},
   comp={'Қ': ('uni041A', [('bar', 632, -134, 1, .205)]), 'Ң': ('uni041D', [('bar', 626, -134, 1, .205)]),
         'қ': ('uni043A', [('bar', 487, -124, 1, .19)]), 'ң': ('uni043D', [('bar', 479, -124, 1, .19)]),
         'Ғ': ('uni0413', [('hyphen', -49, 20, 1.15, 1)]), 'ғ': ('uni0433', [('hyphen', -49, -60, 1, 1)]),
         'Ұ': ('Y', [('hyphen', 207, -40, 1.3, 1)]), 'ұ': ('y', [('hyphen', 210, -360, 1, 1)])}),
 'JetBrains': dict(alias={'Ә': 'uni018F', 'ә': 'uni0259', 'Һ': 'h', 'һ': 'h'},
   comp={'Қ': ('uni041A', [('bar', 215, -121, 1, .17)]), 'Ң': ('uni041D', [('bar', 162, -121, 1, .17)]),
         'қ': ('uni043A', [('bar', 202, -121, 1, .17)]), 'ң': ('uni043D', [('bar', 161, -121, 1, .17)]),
         'Ғ': ('uni0413', [('hyphen', -96, 40, .9, 1)]), 'ғ': ('uni0433', [('hyphen', -76, -60, .9, 1)]),
         'Ұ': ('Y', [('hyphen', 0, -30, 1, 1)]), 'ұ': ('y', [('hyphen', 0, -390, 1, 1)])}),
}
for path in sys.argv[1:]:
    f = TTFont(path); f.ensureDecompiled(); key = 'Unbounded' if 'Unbounded' in path else 'JetBrains'; cfg = P[key]
    cm = f.getBestCmap(); glyf = f['glyf']; hmtx = f['hmtx']; order = f.getGlyphOrder()
    add = {}
    for ch, g in cfg['alias'].items():
        if ord(ch) not in cm: add[ord(ch)] = g
    for ch, (base, parts) in cfg['comp'].items():
        if ord(ch) in cm: continue
        name = 'uni%04X' % ord(ch); gl = Glyph(); gl.numberOfContours = -1; gl.components = []
        for (gname, dx, dy, sx, sy) in [(base, 0, 0, 1, 1)] + parts:
            c = GlyphComponent(); c.glyphName = gname; c.x, c.y = dx, dy; c.flags = 0x4 if gname == base else 0
            if (sx, sy) != (1, 1): c.transform = [[sx, 0], [0, sy]]
            gl.components.append(c)
        glyf[name] = gl
        if name not in order: order.append(name)
        hmtx[name] = hmtx[base]; add[ord(ch)] = name
        if 'gvar' in f: f['gvar'].variations[name] = []
    f.setGlyphOrder(order); f['maxp'].numGlyphs = len(order)
    if 'HVAR' in f: del f['HVAR']  # новые глифы без записей; ширины берутся из gvar
    for t in f['cmap'].tables:
        if t.isUnicode(): t.cmap.update(add)
    f.save(path); print(path, 'добавлено:', ''.join(chr(c) for c in sorted(add)))
