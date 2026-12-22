# pack.py <готовые> <папка k> — комикс-кадр 8C, полные и маленькие картинки для страницы
import sys,glob,os; from PIL import Image
S,K=sys.argv[1:]; os.makedirs(K,exist_ok=True)
o=Image.new('RGB',(1440,2560),(243,236,226)); w,h=690,1260
for i in range(4):
    m=Image.open(f'{S}/f08c{i+1}_ink.jpg'); m=m.crop((0,120,1440,120+int(1440*h/w)) if 120+1440*h/w<=2560 else (28,0,1430,2560)).resize((w,h),Image.LANCZOS); o.paste(m,(20+(i%2)*(w+20),13+(i//2)*(h+14)))
R={'f08c':o}
for f in glob.glob(S+'/*.jpg'):
    n,l=os.path.basename(f)[:-4].split('_')
    if not n.startswith('f08c'): R[n+('p' if n=='f10a' and l=='paint' else '')]=Image.open(f)
for n,m in R.items(): m.save(f'{K}/{n}.jpg',quality=90); m.resize((720,1280),Image.LANCZOS).save(f'{K}/{n}_s.jpg',quality=86)
print(len(R))
