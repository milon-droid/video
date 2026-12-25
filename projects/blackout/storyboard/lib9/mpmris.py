# рисунок симуляций в нашей палитре: 3 момента рядом
import numpy as np; from PIL import Image,ImageDraw,ImageFilter,ImageFont
def fld(x,W,H,r): 
    a,_,_=np.histogram2d(1-x[:,1],x[:,0],bins=(H,W),range=((0,1),(0,1))); return np.asarray(Image.fromarray((a*40).clip(0,255).astype('u1')).filter(ImageFilter.GaussianBlur(r)),float)
for m,ts,cap in (('snow',(6,14,24),('','','')),('sand',(3,10,29),('','',''))):
    z=np.load(f'out/mpm-{m}.npz'); W=864; H=864; o=Image.new('RGB',(1296,768))
    for k,t in enumerate(ts):
        x=z['x'][t].astype(float); im=np.zeros((H,W,3)); y=np.linspace(0,1,H)[:,None,None]
        im[:]=(np.array([16,24,48])*(1-y)+np.array([52,72,108])*y) if m=='snow' else (np.array([84,44,52])*(1-y)+np.array([226,140,74])*y)
        P=Image.fromarray(im.astype('u1')); d=ImageDraw.Draw(P); S=lambda a,b:(a*W,(1-b)*H)
        if m=='snow':
            cx=z['cx'][t]; d.polygon([S(cx-.36,.10),S(cx-.36,.36),S(cx-.20,.36),S(cx-.13,.25),S(cx-.015,.215),S(cx,.17),S(cx,.075),S(cx-.36,.075)],fill=(122,34,34),outline=(8,9,14),width=6); d.polygon([S(cx-.335,.25),S(cx-.335,.335),S(cx-.215,.335),S(cx-.155,.25)],fill=(150,180,210),outline=(8,9,14),width=5); d.rectangle([*S(cx-.035,.185),*S(cx-.004,.15)],fill=(255,232,170))
            d.ellipse([*S(cx-.12,.12),*S(cx-.04,.04)],fill=(14,14,18)); d.ellipse([*S(cx-.10,.10),*S(cx-.06,.06)],fill=(110,114,122))
            g=Image.new('RGB',(W,H)); gd=ImageDraw.Draw(g); gd.polygon([S(cx,.17),S(cx+.6,.40),S(cx+.6,-.02)],fill=(120,96,50)); P=Image.fromarray((np.asarray(P,float)+np.asarray(g.filter(ImageFilter.GaussianBlur(24)),float)).clip(0,255).astype('u1'))
        else:
            d.polygon([S(.345,.03),S(.345,.165),S(.42,.175),S(.455,.262),S(.585,.262),S(.625,.175),S(.655,.165),S(.655,.03)],fill=(70,86,104),outline=(8,9,14),width=6); d.polygon([S(.437,.18),S(.465,.245),S(.518,.245),S(.518,.18)],fill=(20,28,40)); d.polygon([S(.53,.18),S(.53,.245),S(.578,.245),S(.606,.18)],fill=(20,28,40)); [d.ellipse([*S(c-.034,.088),*S(c+.034,.02)],fill=(14,14,18)) for c in (.40,.60)]
        a=fld(x,W,H,5.5); b=fld(x,W,H,1.6); body=np.clip((a-(3.2 if m=='sand' else 2.6))/1.6,0,1)[...,None]; up=np.roll(a,14,0); lit=np.clip((a-up)/6,0,1)[...,None]; gr=(b-a)[...,None]*1.5
        c0,c1=(np.array([128,150,192]),np.array([246,250,255])) if m=='snow' else (np.array([158,92,48]),np.array([255,206,132])); col=c0+(c1-c0)*lit+gr
        im=np.asarray(P,float); edge=np.clip((a-1.5)/1.5,0,1)[...,None]*(1-body); im=im*(1-edge*.5)+c0*.35*edge*.5; im=im*(1-body)+col*body; sp=np.clip((b-3)/5,0,1)[...,None]*(1-body); im=im*(1-sp)+c1*.93*sp
        P=Image.fromarray(im.clip(0,255).astype('u1')); c=P.crop((108,96,756,864)) if m=='sand' else P.crop((int(np.clip(z['cx'][t]-.42,0,.25)*W),96,int(np.clip(z['cx'][t]-.42,0,.25)*W)+648,864)); o.paste(c.resize((648,768)).crop((108,0,540,768)) if m=='sand' else c.crop((0,0,648,768)).resize((432,512)).copy() if 0 else c.crop((108,0,540,768)),(k*432,0)) 
    ImageDraw.Draw(o).line([(432,0),(432,768)],fill=(8,9,14),width=4); ImageDraw.Draw(o).line([(864,0),(864,768)],fill=(8,9,14),width=4); o.save(f'web/taichi-{m}.jpg',quality=90)
