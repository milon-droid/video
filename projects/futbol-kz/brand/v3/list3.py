# Лист обложек-сцен: python3 brand/v3/list3.py (из projects/futbol-kz) → brand/scena.png; снизу — как видно в сетке профиля
from PIL import Image
W=Image.new('RGB',(1590,1560),(24,24,26))
for k,n in enumerate(('maniya','kozildirik','qamal')):
    a,b=[Image.open(f'brand/oblozhka/S-{n}-{f}.png').convert('RGB') for f in('9x16','3x4')];x=k*525+15
    W.paste(a.resize((510,907),Image.LANCZOS),(x,15));W.paste(b.resize((330,440),Image.LANCZOS),(x,937));W.paste(b.resize((165,220),Image.LANCZOS),(x+345,937))
W.crop((0,0,1590,1392)).save('brand/scena.png')
