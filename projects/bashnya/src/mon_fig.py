# A (вся фигура) + H (голова) + L (морда) → mon_fig.npz: v, f, g (золото 0/1). Лицом к −Y, высота 1
import numpy as np, os, sys
from PIL import Image, ImageFilter
from scipy.spatial import cKDTree
def ld(n): d=np.load(n+'.npz'); return d['v'][:,[0,2,1]]*np.array([1,-1,1]),d['f'][:,::-1]
def nrm(v,f): q=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); return q/np.maximum(np.linalg.norm(q,axis=1,keepdims=True),1e-9)
A,FA=ld('A'); P=[]; T=A[:,2].max(); Hh=T-A[:,2].min()
def place(n,z0,z1,x0,x1,y0=None,y1=None):
    v,f=ld(n); lo,hi=v.min(0),v.max(0); s=(z1-z0)/(hi[2]-lo[2]); v=(v-(lo+hi)/2)*s; v+=[(x0+x1)/2,0,(z0+z1)/2]; return v,f,s
if os.path.exists('H.npz') and '-noh' not in sys.argv:
    z0=T-.279*Hh; h=A[(A[:,2]>z0+.03)&(abs(A[:,0])<.098)]; v,f,s=place('H',z0,T,h[:,0].min(),h[:,0].max()); top=lambda q:q[q[:,2]>T-.05]; a,b=top(A),top(v); v[:,1]+=(a[:,1].min()+a[:,1].max()-b[:,1].min()-b[:,1].max())/2; v[:,0]+=(a[:,0].min()+a[:,0].max()-b[:,0].min()-b[:,0].max())/2
    print('голова',s,v.min(0),v.max(0),'было',h.min(0),h.max(0)); vy=v[:,1].max()+.012
    c=A[FA].mean(1); hat=(c[:,2]>z0-.004+.060*np.clip((c[:,1]-(v[:,1].min()+.09))/.06,0,1))&(abs(c[:,0]-(v[:,0].min()+v[:,0].max())/2)<(v[:,0].max()-v[:,0].min())/2+.012)&(c[:,1]<vy); ch=v[f].mean(1); f=f[~((ch[:,2]<z0+.062)&(ch[:,1]>v[:,1].min()+.088))]; keep=~hat
    w,q=ld('L'); cw=w[q].mean(1); q=q[(cw[:,1]<np.interp(cw[:,2],[-1,-.4,.3,.7,1],[.55,.45,.24,.22,.10]))&~((cw[:,2]>.70)&(cw[:,1]>.02))&(cw[:,2]>-.75)]; w=w*.150+[-.004,-.514+.95*.150,-.324-.99*.150]
    keep&=~((c[:,2]>-.485)&(c[:,2]<-.2)&(c[:,1]<-.40)); P+=[(A,FA[keep]),(v,f),(w,q)]; HB=(v.min(0),v.max(0))
else: P.append((A,FA))
n=0; V=[]; F=[]
for v,f in P: u,i=np.unique(f,return_inverse=True); V.append(v[u]); F.append(i.reshape(-1,3)+n); n+=len(u)
V,F=np.concatenate(V),np.concatenate(F)
def gold(im,t=45):
    q=np.asarray(im.convert('RGBA'),float); r,g,b,a=[q[...,i] for i in range(4)]; m=(r-b>t)&(r>95)&(a>128); return np.asarray(Image.fromarray((m*255).astype('u1')).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(2)),float)/255
nf=nrm(V,F); N=np.zeros_like(V); [np.add.at(N,F[:,k],nf) for k in range(3)]; N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); X,Y,Z=V.T; lo,hi=A.min(0),A.max(0); cnt=[len(np.unique(p[1])) for p in P]; src=np.repeat(np.arange(len(P)),cnt); g=np.zeros(len(V)); st=lambda d:np.clip(.5+d/.010,0,1)      # st: плавный край
if len(P)>1:
    a,b=HB; smp=lambda M,u,w:M[(w*(M.shape[0]-1)).round().astype(int).clip(0,M.shape[0]-1),(u*(M.shape[1]-1)).round().astype(int).clip(0,M.shape[1]-1)]
    u=(b[2]-Z)/(b[2]-a[2]); zone=((u>.2)&(u<.66))|(u>.88); f1=smp(gold(Image.open('H_front.png'),55),(X-a[0])/(b[0]-a[0]),u); f2=smp(gold(Image.open('H_left.png'),75),(Y-a[1])/(b[1]-a[1]),u); w=np.clip((abs(N[:,0])-.55)/.15,0,1)
    g=np.where((src==1)&zone&(N[:,1]<.25),np.where(N[:,1]<-.3,f1,0)*(1-w)+f2*w*((u<.62)&(u>.25)),0); T0=V[(src==1)&(u>.14)&(u<.17)]; ax=T0.mean(0)
    g=np.maximum(g,(src==1)*st(.0125-abs(u-.105)*(b[2]-a[2]))*(np.hypot(X-ax[0],Y-ax[1])<.036))
cx,cz=-.010,.268; g=np.maximum(g,st(.017-abs(Z-.100))*(abs(X)<.125)*(src==0))
g=np.maximum(g,(abs(X)>.165)*st(Y-.02-.25*(Z+.5))*(Z>-.63)*(Z<-.36)*(src==0))
def tor(c,ra,rb,rt,til=0,n=96,m=14):                                  # литой валик-ворот: закрывает стык шлема и плеч
    a=np.linspace(0,2*np.pi,n,endpoint=False); q=np.linspace(0,2*np.pi,m,endpoint=False); A_,Q_=np.meshgrid(a,q,indexing='ij'); v=np.stack([c[0]+(ra+rt*np.cos(Q_))*np.cos(A_),c[1]+(rb+rt*np.cos(Q_))*np.sin(A_),c[2]+1.5*rt*np.sin(Q_)+til*np.sin(A_)],-1).reshape(-1,3); i,j=np.meshgrid(np.arange(n),np.arange(m),indexing='ij'); k=lambda x,y:(x%n)*m+y%m; return v,np.concatenate([np.stack([k(i,j),k(i+1,j),k(i+1,j+1)],-1).reshape(-1,3),np.stack([k(i,j),k(i+1,j+1),k(i,j+1)],-1).reshape(-1,3)])
if len(P)>1:
    hb=V[(src==1)&(u>.90)]; print('ворот',hb.min(0),hb.max(0)); h0=V[(src==1)&(u>.70)&(u<.85)]; print('шлем',h0.min(0),h0.max(0)); a,b=h0.min(0),h0.max(0)
    q,k=tor(((a[0]+b[0])/2,(a[1]+b[1])/2+.004,.446),(b[0]-a[0])/2-.002,(b[1]-a[1])/2-.002,.015,.022); F=np.concatenate([F,k+len(V)]); V=np.concatenate([V,q]); g=np.r_[g,np.zeros(len(q))]
n0=len(V); t=np.linspace(0,2*np.pi,65)[:-1]; y0=-.312; R=[(0,.020),(.012,.020),(.014,.012),(.034,.011),(.036,.016),(.042,.016),(.044,.010),(.056,.010),(.058,.019),(.068,.019),(.072,0)]       # золотой диск на груди с кольцами
D=np.concatenate([np.stack([cx+r*np.cos(t),np.full(64,y0-h-.0*r),cz+r*np.sin(t)],1) for r,h in R]); D[:,1]+=(D[:,2]-cz)*.35; i=np.arange(64); j=(i+1)%64
FD=np.concatenate([np.concatenate([np.stack([k*64+i,k*64+64+i,k*64+j],1),np.stack([k*64+j,k*64+64+i,k*64+64+j],1)]) for k in range(len(R)-1)])
V=np.concatenate([V,D]); F=np.concatenate([F,FD+n0]); g=np.r_[g,np.ones(len(D))]
np.savez_compressed('mon_fig.npz',v=((V-[0,(lo[1]+hi[1])/2,lo[2]])/Hh).astype('f4'),f=F.astype('i4'),g=g.astype('f4')); print('верш',len(V),'золото',g.mean())
