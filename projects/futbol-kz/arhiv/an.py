import subprocess,sys,numpy as np,json
from concurrent.futures import ThreadPoolExecutor as P
V='/home/user/video/projects/futbol-kz/site/v/'
A='L2 L3 L7 L8 L9 L10 GL KM EN QZ BD B1 M2 KMr BDr ENr QZr'.split()
Z='KZ RC A6 CI RN LE NY ST AD TR CK PK KM2 BD2 B12 QZ2'.split()
O='CL VR SC KG LF HR AP TL TC MZ ZT ZB'.split()
G='RB RK RQ KN ZQ KQ LQ ZM NQ HQ MQ PQ BQ SQ EQ AQ YQ JQ BF TQ XQ KB UQ OQ GQ VQ CQ FQ YU BZ CM PN NM CO IS FN IK PP GV LO BL VZ LK AC BJ RG MX MB WF ER GU EC LW LR RF CA ML YM RE BP RU TB NB MV CZ'.split()
def m(k):
    w,h=72,128;r=subprocess.run(['ffmpeg','-nostdin','-v','error','-threads','1','-i',V+k+'.mp4','-vf',f'fps=10,scale={w}:{h}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    a=np.frombuffer(r,'u1').reshape(-1,h,w,3).astype('f4');T=len(a)/10;v=a[:,:80]
    d=np.abs(np.diff(v,axis=0)).mean((1,2,3))
    H=np.stack([np.histogramdd(x.reshape(-1,3),bins=(6,6,6),range=[(0,256)]*3)[0].ravel()/x[...,0].size for x in v]);hd=np.abs(np.diff(H,axis=0)).sum(1)
    cuts=[i for i in range(1,len(hd)-1) if hd[i]>.75 and hd[i]>=hd[i-1] and hd[i]>=hd[i+1]];c=[0]
    for i in cuts:
        if i-c[-1]>3:c.append(i)
    L=np.diff(c+[len(a)])/10
    # статичность: доля времени, когда почти ничего не движется
    st=(d<1.2).mean()
    # похожесть планов: сколько разных планов
    R=[H[min(len(H)-1,i+4)] for i in c];u=[]
    for x in R:
        if all(np.abs(x-y).sum()>.7 for y in u):u.append(x)
    low=a[:,88:].mean((1,2,3)); 
    return k,dict(T=round(T,1),cpm=round(len(c)/T*60,1),mx=round(float(L.max()),1),med=round(float(np.median(L)),2),mot=round(float(d.mean()),1),st=round(float(st),2),uniq=len(u),upm=round(len(u)/T*60,1),black=round(float((a[:,96:].mean((2,3))<22).mean()),2))
R={}
g=sys.argv[1];ks=dict(A=A,Z=Z,O=O,G=G[:33],H=G[33:])[g]
with P(4) as p:
    for k,x in p.map(m,ks):R[k]=x;print(k,x,flush=True)
json.dump(R,open(f'/tmp/claude-0/s/593694171505/scratchpad/cmp/{g}.json','w'))
print(g,{q:round(float(np.median([x[q] for x in R.values()])),2) for q in next(iter(R.values()))})
