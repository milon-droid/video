# Фактура для 4K-обложки: python3 brand/v3/faktura.py вход.png выход.png — зерно кожи на светлом мяче + мелкое фотозерно везде, надпись не трогаем
import sys,numpy as np
from PIL import Image,ImageFilter
i=Image.open(sys.argv[1]).convert('RGB');a=np.asarray(i).astype('f4');H,W=a.shape[:2];r=np.random.default_rng(3)
def n(s,b): x=np.asarray(Image.fromarray((r.random((H,W))*255).astype('u1')).filter(ImageFilter.GaussianBlur(b))).astype('f4');x-=x.mean();return x/x.std()*s
sat=(a.max(2)-a.min(2))/np.maximum(a.max(2),1);lum=a.mean(2)
m=np.clip((.62-sat)/.2,0,1)*np.clip((lum-20)/60,0,1);m[:int(H*(.30 if H/W>1.5 else .27))]=0  # мяч: бледные участки ниже надписи
m=np.asarray(Image.fromarray((m*255).astype('u1')).filter(ImageFilter.GaussianBlur(6))).astype('f4')/255
o=a+(m*(n(3.4,2.6)+n(2.2,1.2)))[...,None]+n(2.2,.7)[...,None]
Image.fromarray(np.clip(o,0,255).astype('u1')).save(sys.argv[2])
