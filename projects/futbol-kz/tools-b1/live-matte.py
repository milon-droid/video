"""Вырезка игрока покадрово: запуск из папки, где лежит clip/<клип>/NNN.jpg: python3 live-matte.py <клип> → clip/<клип>_m/NNN.webp (720x1280, альфа, край сглажен по времени)"""
import sys,os,glob,numpy as np
sys.path.insert(0,'/home/user/video/projects/futbol-kz/tools-b1');from matte import matte;from PIL import Image,ImageFilter
for n in sys.argv[1:]:
    F=sorted(glob.glob(f'clip/{n}/*.jpg'));I=[Image.open(f).convert('RGB') for f in F];M=[matte(i) for i in I];o=f'clip/{n}_m';os.makedirs(o,exist_ok=True)
    for k,i in enumerate(I):
        m=(M[max(0,k-1)]+2*M[k]+M[min(len(M)-1,k+1)])/4;m=np.clip((m-60)*255/165,0,255).astype(np.uint8);m=np.asarray(Image.fromarray(m).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)))
        Image.fromarray(np.dstack([np.asarray(i),m]),'RGBA').save(f'{o}/{k+1:03d}.webp',quality=88,method=2)
    print(n,len(F),flush=True)
