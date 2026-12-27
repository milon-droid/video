# Лист минималистичных обложек: python3 brand/v3/list4.py → brand/minimal.png
from PIL import Image
W=Image.new('RGB',(1560,975),'white')
for k,n in enumerate(('dop','snitch')):
    a,b=[Image.open(f'brand/oblozhka/{n}-{f}.jpg') for f in('9x16','3x4')];x=k*770+20
    W.paste(a.resize((520,924),Image.LANCZOS),(x,25));W.paste(b.resize((215,287),Image.LANCZOS),(x+535,25))
W.save('brand/minimal.png')
