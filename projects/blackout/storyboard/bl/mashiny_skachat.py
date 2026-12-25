import json,gzip,urllib.request,os,time
P=json.load(gzip.open('/opt/obj/p.json.gz'))
M=dict(k5='a50e6423aa49488bb1e6936979884748',polo='004bef020bb34445b2b31e97552cd421',sportage='f15205a444fb42f7a2ebf6765a36026a',cruze='19a4d15aa5004a6a8ad19d3c35d65120',b3='fc814e8979fd4c7aa13c1217c362ada2',accord='1e3be91c28104f6489b42248884327fe',isuzu='050e8acd0bbc4da0902a8a874ef10fca',logan='e4f9463f6e004b90bb977d12f6375b9c',sentra='4e261bd2d93a438ebdabf8cc6b41cf58',prado='0790bb931fda440da8404c9d6ec97f9a',lc200='374e85a6e18743429f6d9c0e7bbffb3c',priora='4c67aa9408564f989460878c374dcb0f',w124='54a881bc475f4aa089974a22e018c1d8',w124b='4b468dbe4b6d4ca994bc7066b90781e2',tucson='7674a3bd168a451daf73fc0a33d39589',ix35='e239ad27c5854f4189fe467ffb1ec303',octavia='852ea89f86e647998b11b7eb9cac6f8a',golf2='c9f47e2e291241d2a490adab1d1ca921',vaz07='c408bafeadd94e10bbd984a45d86d5d5',pajero='bec38f586d9349ee9c1f295b6f5569cb',forester='70422acc21174e348174d92ca18ea25d',golf4='8171332b39be45e896a7fdf3c3e66354',vaz07b='91270dab9d1a47c7ba7ffaaf8c8b0beb')
for _ in range(60):
    n=0
    for k,u in M.items():
        p=f'/opt/obj/c_{k}.glb'
        if os.path.exists(p): continue
        n+=1
        try: d=urllib.request.urlopen('https://huggingface.co/datasets/allenai/objaverse/resolve/main/'+P[u],timeout=100).read(); open(p,'wb').write(d); time.sleep(2)
        except Exception as e: print(k,e,flush=True); time.sleep(25)
    if not n: break
print('готово')
