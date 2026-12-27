from PIL import Image
import numpy as np
G='/tmp/claude-0/s/593694171505/scratchpad/gen/'
r=np.asarray(Image.open(G+'r2.png').convert('RGB')).astype(int)
red=(r[...,0]-r[...,1]>45);g=r.min(2).copy();g[red]=0;g[:,:100]=0;g[:,420:]=0;g[:165]=0
w=np.asarray(Image.open(G+'w1.png').convert('L')).astype(int)
def span(row): x=np.where(row>110)[0];return x.min(),x.max()
y0=343;a,b=span(g[y0]);w0=318;c,d=span(w[w0]);print('запястья',a,b,c,d)
k=(b-a)/(d-c);A=Image.fromarray(w[w0:512].astype('uint8'));A=A.resize((round(512*k),round((512-w0)*2.2)),Image.LANCZOS);A=np.asarray(A)
C=np.zeros((y0+A.shape[0],512),int);C[:y0]=g[:y0];sx=round(a-c*k)
xs=np.arange(512);src=xs-sx;ok=(src>=0)&(src<A.shape[1]);C[y0:,ok]=A[:,src[ok]]
n=6
for i in range(n): C[y0-n+i]=(C[y0-n+i]*(n-i)+C[y0]*i)//n
H=Image.fromarray(np.clip(C,0,255).astype('uint8'))
j=Image.open(G+'j1.png').convert('RGB').resize((2048,2048),Image.LANCZOS);J=np.asarray(j).copy();J[:,:1048]=0;J=Image.fromarray(J)
sc=4*.76;from PIL import ImageDraw
H=H.resize((H.width*4,H.height*4),Image.LANCZOS);D=ImageDraw.Draw(H);q=[(a-2+(b-a+4)*t/40,y0-1+7*np.sin(np.pi*t/40)) for t in range(41)]
for i,(x,y) in enumerate(q):
    e=2+7*np.sin(np.pi*i/40)**.6;D.ellipse([x*4-e,y*4-e,x*4+e,y*4+e],fill=0)
for (x,y),(u,v) in zip(q,q[1:]): D.line([x*4,y*4,u*4,v*4],fill=0,width=9)
H=H.resize((H.width//4*3,H.height//4*3),Image.LANCZOS);sc/=3
H=H.resize((round(H.width*sc),round(H.height*sc)),Image.LANCZOS)
sc*=3;cx,cy=251*sc,260*sc;T=Image.new('L',(2048,2048),0);T.paste(H,(round(515-cx),round(850-cy)));T=T.rotate(-14,center=(515,850),resample=Image.BICUBIC)
O=np.maximum(np.asarray(J),np.asarray(T)[...,None]*(np.arange(2048)<1075)[None,:,None].astype('uint8'));Image.fromarray(O.astype('uint8')).save('shaka.png');Image.fromarray(O.astype('uint8')).resize((700,700)).save('x.png')
