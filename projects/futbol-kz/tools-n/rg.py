import urllib.request,sys
u='https://archive.org/download/champions-25-26-celtic-v-kairat/TNT%20Sports%20Ultimate%20UHD%20%5B20-08-2025%2015-30-02%5D%20Live%20UEFA%20Champions%20League.ts';N=8483642504
n,s,d=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]);a=int(N*s/5835)
open(f'seg/{n}.ts','wb').write(urllib.request.urlopen(urllib.request.Request(u,headers={'Range':f'bytes={a}-{a+int(N*d/5835)}'}),timeout=100).read())
