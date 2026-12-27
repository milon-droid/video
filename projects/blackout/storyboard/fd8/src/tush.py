# «Тушь»: слои rend.py → рисованный кадр в стиле рисованного «Кто выключил страну?» (жирная живая линия, ступени света, мазок, сочная палитра места)
# python3 tush.py <слои npz> <куда> <кадр…>; палитра — PAL (тень, свет) и tush.json {кадр: {pal, ex, sat, ink, glow, w}}
import sys,os,json,numpy as np,cv2
cv2.setNumThreads(1); H0=os.path.dirname(os.path.abspath(__file__)); PS,OUT=sys.argv[1:3]; os.makedirs(OUT,exist_ok=True); W,H=1188,2112; j=lambda p:json.load(open(p)) if os.path.exists(p) else {}
TN=j(H0+'/tune.json'); TU=j(H0+'/tush.json')
# палитры мест: цвет тени, цвет полутона, цвет света (умножаются на предмет) и общий подкрас
hx=lambda h:np.array([int(h[i:i+2],16) for i in(5,3,1)],np.float32)/255
PAL=dict(klass=('#43407a','#d0b4a0','#fff0c8'),stol=('#2e4478','#b8aeb8','#fff2dc'),noch=('#2c2f6c','#7a78d8','#ffc27a'),kom=('#33306a','#a878b8','#ffbe6a'),den=('#5a58a8','#f0c8a8','#fff0c0'),zakat=('#5a2a78','#e8786a','#ffc878'),show=('#4a2a80','#e89aa0','#ffdf9a'),metro=('#2a3a78','#a8b8d8','#f4f6e0'),les=('#24345f','#6a8ad8','#c8e0ff'),ogon=('#3a1450','#d84a3a','#ffb04a'),vest=('#4a1a3a','#d8683a','#ffc45a'),teplo=('#6a3a68','#e8a878','#ffeab0'),stal=('#1c2858','#8a98c8','#fff0d8'))
MEST=dict(en_='klass',na_='noch',dd_='kom',vs_='show',pr_='teplo',ks_='vest',bl_='les')
up=lambda a,near=0: cv2.resize(a.astype(np.float32),(W,H),interpolation=cv2.INTER_NEAREST if near else cv2.INTER_CUBIC)
G=lambda a,s: cv2.GaussianBlur(a,(0,0),s) if s>.2 else a
def tone(C,ex): x=np.maximum(C,0)*ex; return np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)**(1/2.2)
def nz(sx,sy,sd): n=np.random.RandomState(sd).randn(int(H/sy)+2,int(W/sx)+2).astype(np.float32); n=cv2.resize(cv2.GaussianBlur(n,(0,0),.7),(W,H),interpolation=cv2.INTER_CUBIC); return n/(n.std()+1e-6)
Lm=np.array([.114,.587,.299],np.float32); ss=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a),0,1))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); WX,WY=xx+nz(34,34,1)*1.9,yy+nz(34,34,2)*1.9; WX2,WY2=xx+nz(60,60,5)*3.0,yy+nz(60,60,6)*3.0
warp=lambda a,b=0: cv2.remap(a.astype(np.float32),WX2 if b else WX,WY2 if b else WY,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
BV=nz(5,150,11)*.45+nz(15,300,12)*.75; BH=nz(150,5,13)*.45+nz(300,15,14)*.75; BD=cv2.warpAffine(np.hstack([BH,BH]).astype(np.float32),cv2.getRotationMatrix2D((W/2,H/2),38,1.3),(W,H),borderMode=cv2.BORDER_REFLECT)
WN=np.clip(1+nz(46,46,21)*.34,.35,1.9)   # нажим пера
for nm in sys.argv[3:]:
    d=np.load(f'{PS}/{nm}.npz'); J=json.load(open(f'{PS}/{nm}.json')); c={**dict(ex=1.,sat=1.25,ink=1.,w=1.,glow=.7,blur=0,far=8,fg=[],step=.58,warm=0),**{k:v for k,v in TN.get(nm,{}).items() if k in('ex','blur','far','fg')},**TU.get(nm,{})}
    sh,md,li=[hx(q) for q in PAL[c.get('pal') or MEST.get(nm[:3],'noch')]]
    C=np.nan_to_num(np.minimum(d['C'].astype(np.float32),30))[...,::-1]; A=np.clip(up(d['D'].astype(np.float32)[...,::-1]),0,1)**(1/2.2); N=up(d['N']); Zs=np.minimum(d['Z'],3000); Z=up(Zs,1); I0=d['I']; I=cv2.resize(I0,(W,H),interpolation=cv2.INTER_NEAREST)
    T=np.clip(up(tone(C,c['ex'])),0,1); em=np.clip(1-(A@Lm)*14,0,1)*1.  # светящееся и небо: своего цвета нет
    T1=cv2.bilateralFilter((T*255).astype(np.uint8),9,40,9).astype(np.float32)/255; A1=cv2.bilateralFilter((A*255).astype(np.uint8),9,30,7).astype(np.float32)/255
    # свет: сколько его на поверхности (без цвета предмета) → три ступени с рваным краем кисти
    s=np.clip((T1@Lm)/(A1@Lm+.10),0,1.35); s=G(s,2.0); br=np.where(np.abs(N[...,2])>.6,BH,np.where(np.abs(N[...,0])>.6,BV*.5+BD*.5,BV)); s0=np.percentile(s[em<.5],96) if (em<.5).any() else 1; s=s/max(.30,s0); s=np.clip(s,0,1.3)**.82; q=s+br*.035+nz(18,18,8)*.02
    a,b=ss(.17,.29,q),ss(.50,.64,q); st=(a*.5+b*.5); st=st*c['step']+np.clip(s,0,1)*(1-c['step'])
    k1=np.clip(st*2,0,1)[...,None]; k2=np.clip(st*2-1,0,1)[...,None]; lc=((sh*.80+.05)*(1-k1)+md*.96*k1)*(1-k2)+li*1.12*k2
    l=(A1@Lm)[...,None]; Ab=np.clip(l+(A1-l)*c['sat']*1.12,0,1); Ab=np.clip(Ab*1.10+.05,0,1); im=Ab*lc
    # цвет настоящего света поверх (лампы, экраны, гирлянды)
    tl=(T1@Lm)[...,None]; hue=(T1/(tl+.04))/(A1/(l+.04)+.04); hue=np.clip(hue/np.maximum(hue@Lm,1e-3)[...,None],.5,1.32); im=im*(1*(1-.55)+hue*.55); im=im*(1-em[...,None])+T1*em[...,None]
    im=im*(1+br[...,None]*.036*(1-em[...,None]*.6))                        # след щетины
    hl=np.clip(st-.93,0,1)[...,None]*0+(ss(1.02,1.18,s)*(1-em))[...,None]*.16; im=im+hl*li
    # штриховка в глубокой тени
    ht=(np.sin((xx*.8+yy*1.0)/5.2+nz(70,70,31)*1.2)>.55).astype(np.float32); im=im*(1-(G(ht,.8)*(1-ss(.06,.2,s))*(1-em)*.16)[...,None])
    # тушь: силуэты толстые, сгибы средние, рисунок предмета тонкий
    z=np.log(np.clip(Z,.05,3000)); lz=np.abs(cv2.Laplacian(G(z.astype(np.float32),1.),cv2.CV_32F,ksize=3)); n=G(N.astype(np.float32),1.); gn=sum(np.hypot(cv2.Sobel(n[...,i],cv2.CV_32F,1,0),cv2.Sobel(n[...,i],cv2.CV_32F,0,1)) for i in range(3)); a1=G(A,1.); ga=np.sqrt(sum(cv2.Sobel(a1[...,i],cv2.CV_32F,1,0)**2+cv2.Sobel(a1[...,i],cv2.CV_32F,0,1)**2 for i in range(3)))
    fade=np.clip(1.25-np.log1p(Z)/5.0,.0,1); eS=np.clip((lz-.05)*16,0,1); eN=np.clip((gn-1.5)*.7,0,1); eA=np.clip((ga-.62)*2.2,0,1)
    def pen(e,r,o): r=r*c['w']*np.clip(.45+fade*.75,.35,1.15)*WN; f=G(e.astype(np.float32),1.6); d1=cv2.distanceTransform((e<.45).astype(np.uint8),cv2.DIST_L2,3); return np.clip((r-d1)+.5,0,1)*o*(e.max()>0)
    e=np.maximum(np.maximum(pen(eS,3.4,1.),pen(eN,1.6,.95)),pen(eA,.7,.7)); e*=np.clip(fade*1.7,.12,1)*np.clip(1.15+nz(40,40,41)*.2,.4,1); e=np.clip(warp(G(e.astype(np.float32),.7),1)*c['ink'],0,.96)[...,None]
    im=warp(im); im=np.clip(im,0,1.2); INK=np.array([.105,.05,.075],np.float32); im=im*(1-e)+(INK*.75+G(im,3)*.10)*e
    L=[]
    if c['blur']: m=np.clip((Z-c['far'])/c['far'],0,1)[...,None]; im=im*(1-m)+G(im,c['blur'])*m
    for k in range(1,J['n']+1):
        if not (I>=k).any(): L.append(None); continue
        L.append((k,G(warp(np.clip((G(up((I0>=k).astype(np.float32)),1.6)-.36)*2.4+.5,0,1),1),.5)))
    has=[k for k,x in enumerate(L,1) if x is not None]
    hot=np.clip(im-.80,0,1)*2.0+np.clip(warp(T1)-.55,0,1)*warp(em)[...,None]*1.6; bl=np.clip(G(hot,14)*.5+G(hot,60)*.8+G(hot,150)*.5,0,1)*c['glow']
    pap=(nz(3,3,3)*.007+nz(9,9,4)*.006)[...,None]
    def fin(x): l=(x@Lm)[...,None]; x=l+(x-l)*1.08; return np.clip(x*np.array([1-c['warm']*.12,1,1+c['warm']*.08],np.float32)+pap,0,1)
    if has:
        m=(L[has[0]-1][1]>.03).astype(np.uint8); m=cv2.dilate(m,np.ones((7,7),np.uint8)); r=4; f=cv2.inpaint((np.clip(cv2.resize(im,(W//r,H//r),interpolation=cv2.INTER_AREA),0,1)*255).astype(np.uint8),cv2.resize(m,(W//r,H//r),interpolation=cv2.INTER_NEAREST),3,cv2.INPAINT_TELEA); f=G(cv2.resize(f,(W,H)).astype(np.float32)/255,2); mm=G(m.astype(np.float32),1.5)[...,None]; bg=im*(1-mm)+f*mm
    else: bg=im
    NB=(d['Z']>2000).astype(np.float32); sk=c.get('nebo',NB.mean()>.035); o0=(fin(1-(1-np.clip(bg,0,1))*(1-bl))*255).astype(np.uint8)
    if sk: # небо вырезано: под кадром живёт рисованное (public/pg3/n_*)
        al=1-G(warp(np.clip((G(up(NB),1.6)-.5)*2.4+.5,0,1),1),.5); o0=np.dstack([o0,(al*255).astype(np.uint8)])
        rows=np.where(((al<.5).mean(1)>.02))[0]; J['hor']=int(rows.max()) if len(rows) else 0
    cv2.imwrite(f'{OUT}/{nm}_0.webp',o0,[cv2.IMWRITE_WEBP_QUALITY,92])
    for i,k in enumerate(has):
        a=L[k-1][1]; b=c['fg'][min(i,len(c['fg'])-1)] if c['fg'] else 0; x=im
        if b: q=G(im*a[...,None],b); a=G(a,b); x=q/np.maximum(a,.02)[...,None]
        cv2.imwrite(f'{OUT}/{nm}_{k}.webp',np.dstack([(fin(1-(1-np.clip(x,0,1))*(1-bl*.6))*255).astype(np.uint8),(a*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,90])
    J['L']=has; J['D']=[round(float(np.median(Z[I<max(1,has[0] if has else 1)][::50])),2)]+[round(float(np.median(Z[I==k][::20])) if (I==k).any() else 0,2) for k in has]; json.dump(J,open(f'{OUT}/{nm}.json','w')); print(nm,has,flush=True)
