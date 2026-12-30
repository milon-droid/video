"""Лист кусков: python3 list.py <S> <реплики через запятую|все> [доли]"""
import json,sys,subprocess,glob,os
from PIL import Image
S=sys.argv[1]; K=json.load(open('timeline3.json'))['cuts']; R=sys.argv[2].split(','); D=[float(x) for x in (sys.argv[3] if len(sys.argv)>3 else '.6').split(',')]
T=sorted({round(q['a']+d*(q['b']-q['a']),2) for q in K if R==['все'] or q['i'] in R for d in D}); os.system(f'rm -rf {S}/k3; mkdir {S}/k3')
n=3; P=[subprocess.Popen(['node','kino3_list.js',f'{S}/v5/m,{S}/v5,{S}/v3/m,{S}/v3,{S}/v2/m',f'{S}/msk',f'{S}/k3',*map(str,T[i::n])]) for i in range(n) if T[i::n]]; [p.wait() for p in P]
L=sorted(glob.glob(f'{S}/k3/*.jpg')); c=min(12,len(L)); s=Image.new('RGB',(c*200,(len(L)+c-1)//c*356))
for i,f in enumerate(L): s.paste(Image.open(f).resize((198,352)),(i%c*200,i//c*356))
s.save(f'{S}/l6.jpg'); print(len(L),T)
