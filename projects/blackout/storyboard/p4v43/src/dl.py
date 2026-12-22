import json,gzip,urllib.request,os
from concurrent.futures import ThreadPoolExecutor
P=json.load(gzip.open('/opt/obj/p.json.gz'))
M=dict(kam1='1cb6e35f483c49a1906eeb4125d379da',kam2='e86a62f4b8c84e03b2c6e32c51474bc7',kam3='247cf361620c409aacbaef098b2cefbc',kam4='bdc8eb3e2a10409bafdfa85fca906204',kam5='a7793241073a48e08e92280f445a6a67',pack='20f9af9b8a404d5cb022ac6fe87f21f5',civil='8ff2a13f30914932a70c7950cfa58465',nexia='90006f59fd594d2b95f1469f651491f1',vaz='ba563a31b4754a66a5f0e7f893145922',panel='5f98095c4e5e41e490aed66a4166c1f1',khr='4c759da8b8914ec4924f68ee9cc3cbd5',sov='05229ac1d1f94e6c8cacaad91110c602',post='130d02982dd84cf99b938f5a668402d0',glove='b41079124d1e420d8549d088917b1dff',tl='ab3efdd259a54d4aba5f878eacbe3f20',bus='14fe03d792914d51b6c6250b393c44fd')
def g(kv):
    k,u=kv;p=f'/opt/obj/{k}.glb'
    if not os.path.exists(p): open(p,'wb').write(urllib.request.urlopen('https://huggingface.co/datasets/allenai/objaverse/resolve/main/'+P[u],timeout=200).read())
    return k,os.path.getsize(p)//1024
if __name__=='__main__': print(list(ThreadPoolExecutor(6).map(g,M.items())))
