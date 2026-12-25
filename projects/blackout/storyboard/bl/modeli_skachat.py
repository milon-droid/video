# Ракета и истребитель (Objaverse/Sketchfab, CC BY). python3 modeli_skachat.py → /opt/obj/<имя>.glb
import json,gzip,urllib.request,os
from concurrent.futures import ThreadPoolExecutor
P=json.load(gzip.open('/opt/obj/p.json.gz')); M=dict(su27='1ad34bf074b041ddb7416d011abc5aed',su27b='1e4d5f1551a94e75b407bb5119fca8c2',soyuz='a1c8470d71ef41808f7cae34fc495da1',soyuzfg='1320bf0fd1b242cd8cfda77d381a147f')
def g(k):
    f=f'/opt/obj/{k}.glb'
    if not os.path.exists(f) or os.path.getsize(f)==0: urllib.request.urlretrieve('https://huggingface.co/datasets/allenai/objaverse/resolve/main/'+P[M[k]],f)
    return k,os.path.getsize(f)
print(list(ThreadPoolExecutor(4).map(g,M)))
