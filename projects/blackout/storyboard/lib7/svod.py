# Наложить симуляции Blender на рисованные фоны: «как есть» и «в нашей манере» (ступени цвета + контур)
import sys,numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageFont
X=sys.argv[1]+'/'; F=ImageFont.truetype('/home/user/video/fonts/Inter-Bold.otf',24); W,H=720,1280
bg=lambda n:Image.open(X+f'out/Lib7a-{n}.jpg').convert('RGB').resize((W,H)); fx=lambda n:Image.open(X+f'bl/{n}.png').convert('RGBA')
def place(b,im,x,y,s,fl=False):
    w,h=int(im.width*s),int(im.height*s); im=im.resize((w,h),3); im=im.transpose(0) if fl else im; b=b.copy(); b.paste(im,(int(x-w/2),int(y-h)),im); return b
def fire(n,toon):
    a=np.asarray(Image.open(X+f'bl/{n}.png').convert('RGB').resize((1080,1920),3).filter(ImageFilter.GaussianBlur(2.2 if toon else .3))).astype(float); L=a@[.45,.45,.1]/255
    if toon:
        P=[(.10,(150,30,20)),(.24,(226,74,24)),(.46,(255,140,36)),(.74,(255,214,104))]; o=np.zeros((*L.shape,4),np.uint8)
        for t,c in P: o[L>t]=(*c,255)
        i=Image.fromarray(o); e=i.getchannel('A').filter(ImageFilter.MaxFilter(7)); k=Image.new('RGBA',i.size,(24,10,14,0)); k.putalpha(e); k.alpha_composite(i); i=k.resize((1080,1920),3)
    else: m=np.clip(L*2.2,0,1); i=Image.fromarray(np.dstack([a/np.maximum(L[...,None]*0+np.clip(L*2.2,.15,1)[...,None],.15),m*255]).clip(0,255).astype(np.uint8))
    return i.crop(i.getchannel('A').point(lambda v:255*(v>60)).getbbox())
def toon(im,n=5,bl=3,cut=.35,line=True,k=1.15):
    im=im.resize((im.width*2,im.height*2),3); a=np.asarray(im).astype(float); A=a[...,3:]/255; rgb=np.asarray(Image.fromarray((a[...,:3]*A).astype(np.uint8)).filter(ImageFilter.GaussianBlur(bl))).astype(float); al=np.asarray(im.getchannel('A').filter(ImageFilter.GaussianBlur(bl))).astype(float)/255
    c=rgb/np.maximum(al,.05)[...,None]; L=c@[.3,.59,.11]; on=al>cut; lo,hi=np.percentile(L[on],[3,97]); q=(np.floor(np.clip((L-lo)/(hi-lo),0,.999)*n)+.5)/n*(hi-lo)+lo; c=np.clip(c*(q/np.maximum(L,3))[...,None]*k,0,255)
    o=Image.fromarray(np.dstack([c,on*255.]).astype(np.uint8))
    if line: k_=Image.new('RGBA',o.size,(7,8,13,0)); k_.putalpha(o.getchannel('A').filter(ImageFilter.MaxFilter(7))); k_.alpha_composite(o); o=k_
    o=o.resize((o.width//2,o.height//2),3); return o
crop=lambda i:i.crop(i.getbbox())
def soft(im,x,y,r,c,o):
    g=Image.new('L',im.size,0); ImageDraw.Draw(g).ellipse((x-r,y-r*.7,x+r,y+r*.7),fill=int(255*o)); g=g.filter(ImageFilter.GaussianBlur(r*.33)); a=np.asarray(im).astype(float); m=np.asarray(g)[...,None]/255.; return Image.fromarray((255-(255-a)*(255-np.array(c)*m)/255).clip(0,255).astype(np.uint8))
def strip(out,ps):
    n=len(ps); w=(1296-(n-1)*4)//n; o=Image.new('RGB',(1296,768),(11,14,26)); d=ImageDraw.Draw(o)
    for i,(p,t) in enumerate(ps):
        s=max(w/p.width,768/p.height); q=p.resize((int(p.width*s),int(p.height*s)),3); l=(q.width-w)//2; tp=int((q.height-768)*(.5)); q=q.crop((l,tp,l+w,tp+768)); x=i*(w+4); o.paste(q,(x,0)); b=Image.new('RGBA',(w,50),(11,14,26,220)); o.paste(b,(x,718),b); d.text((x+w/2,743),t,font=F,fill='#f4efe4',anchor='mm')
    o.save(X+f'web/{out}.jpg',quality=88)
b1,b2,b3=bg(6),bg(7),bg(8); f36=Image.open(X+'tr/f36.jpg').convert('RGB'); G=(350,900)
gl=soft(soft(b1,360,900,420,(255,120,40),.55),360,980,330,(255,150,60),.5)
strip('o1',[(f36,'сейчас в серии'),(place(gl,fire('ogon2',0),360,1000,.8),'Mantaflow как есть'),(place(gl,fire('ogon2',1),360,1000,.8),'в нашей манере')])
P=[('vzryva','вспышка',1.0),('vzryv','огненный шар',.75),('vzryvc','копоть',.3)]
strip('o2',[(place(soft(b2,360,980,620,(255,130,50),.75*k),toon(crop(fx(n)),5,4),360,1150,1.75),t) for n,t,k in P])
st=place(soft(b2,340,1080,360,(255,110,40),.7),toon(crop(fx('stolb')),5,5),390,1140,2.1); st=place(st,fire('ogon1',1),330,1150,.42)
strip('o3',[(st,'столб дыма над пожаром'),(place(b2,toon(crop(Image.open(X+'bl/v1/sled.png').convert('RGBA')),6,3),400,980,1.75),'след падающего самолёта'),(place(place(b1,toon(crop(fx('pyl')),5,4,k=1.7),360,1110,2.0),Image.new('RGBA',(1,1)),0,0,1),'пыль от удара о землю')])
def over(b,im,s=1.0,dy=0): im=im.resize((int(im.width*s),int(im.height*s)),3); b=b.copy(); b.paste(im,((W-im.width)//2,dy),im); return b
sky=b2.copy().transform((W,H),Image.AFFINE,(1,0,0,0,1,560)); sky.paste(b2.crop((0,0,W,680)),(0,0)); up=Image.new('RGB',(W,H)); up.paste(b2.crop((0,300,W,H)),(0,-380)); 
sk=b2.crop((0,0,W,900)).resize((W,900)); base=Image.new('RGB',(W,H),(14,18,36)); base.paste(sk,(0,0))
strip('o4',[(over(base,fx('tuman'),1.34,-10),'туман обтекает людей'),(over(base,fx('vodaa'),1.34,0),'всплеск в луже'),(over(Image.new('RGB',(W,H),(30,22,26)),fx('kofe'),1.34,0),'кофе разлился вокруг телефона')])
def fade(im,k,blur=0):
    im=im.filter(ImageFilter.GaussianBlur(blur)); a=np.asarray(im).astype(float); h,w=a.shape[:2]; g=np.clip(1.25-np.linspace(0,1,w),0,1)*np.clip(np.linspace(0,8,w),0,1); a[...,3]*=k*g; a[...,:3]=np.clip(a[...,:3]*1.5+40,0,255); return Image.fromarray(a.astype(np.uint8))
pr=crop(fx('par')); strip('o5',[(place(b3,fade(pr,.75,1.5),425,738,1.0),'пар изо рта как есть'),(place(b3,fade(toon(pr,3,6,line=False,k=1.2),.62),425,738,1.0),'в нашей манере')])
