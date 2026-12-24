import sys,json,glob
from PIL import Image,ImageDraw,ImageFont
F=lambda s:ImageFont.truetype('/home/user/video/fonts/Montserrat-VF.ttf',s)
def f_(s):
    f=F(s); f.set_variation_by_axes([750]); return f
def strip(out,ps,H=768,W=1296):
    n=len(ps); w=(W-(n-1)*4)//n; o=Image.new('RGB',(W,H),(11,14,26)); d=ImageDraw.Draw(o)
    for i,(p,t) in enumerate(ps):
        s=max(w/p.width,H/p.height); q=p.resize((round(p.width*s),round(p.height*s)),3); l=(q.width-w)//2; u=(q.height-H)//2; x=i*(w+4); o.paste(q.crop((l,u,l+w,u+H)),(x,0)); b=Image.new('RGBA',(w,48),(11,14,26,225)); o.paste(b,(x,H-48),b); d.text((x+w/2,H-24),t,font=f_(23),fill='#f4efe4',anchor='mm')
    o.save(out,quality=88)
if __name__=='__main__':
    M=sys.argv[1]; c=json.load(open(M+'/out/pixi.json'))
    for k in sorted({n.split('-')[0] for n in c}): strip(f'{M}/web/{k}.jpg',[(Image.open(f'{M}/out/{k}-{i}.jpg'),c[f'{k}-{i}']) for i in range(3) if f'{k}-{i}' in c])
