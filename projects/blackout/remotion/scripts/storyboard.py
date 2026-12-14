# Раскадровка в формате листов Блэкаута (как f-dias-v6-list): 8 колонок, над кадром «время с · план», ниже красная пометка (НОВОЕ/ИЗМ.).
# python3 scripts/storyboard.py <папка кадров sheet.mjs> <json [{id,t,note}]> <out.jpg>
import sys, glob, json
from PIL import Image, ImageDraw, ImageFont
d, js, out = sys.argv[1:4]; fs = sorted(glob.glob(d + '/*.jpg')); meta = json.load(open(js))
F = '/home/user/video/fonts/'; fb = ImageFont.truetype(F + 'Inter-Bold.otf', 15); fn = ImageFont.truetype(F + 'Inter-SemiBold.otf', 13)
w, h, cols, top, bot = 252, 448, 8, 22, 22; rows = (len(fs) + cols - 1) // cols
sh = Image.new('RGB', (cols * w, rows * (h + top + bot)), 'white'); dr = ImageDraw.Draw(sh)
for i, (f, m) in enumerate(zip(fs, meta)):
    x, y = (i % cols) * w, (i // cols) * (h + top + bot)
    sh.paste(Image.open(f).convert('RGB').resize((w, h)), (x, y + top))
    dr.text((x + 4, y + 3), f"{m['t']:.1f} c · {m['id']}", fill='black', font=fb)
    if m.get('note'): dr.text((x + 4, y + top + h + 3), m['note'][:34], fill=(200, 30, 30), font=fn)
sh.save(out, quality=85); print(sh.size)
