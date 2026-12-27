# места, сложенные из слоёв: python3 scripts/sloi9.py out.jpg "zal_0 zal_1" "pole_0 pole_1 …" …
import sys; from PIL import Image
o,*G=sys.argv[1:]; W,H=430,764; S=Image.new('RGB',(len(G)*(W+6),H))
for i,g in enumerate(G):
    B=Image.new('RGBA',(1400,2080))
    for n in g.split(): B.alpha_composite(Image.open(f'public/al/{n}.webp').convert('RGBA'))
    S.paste(B.crop((160,80,1240,2000)).convert('RGB').resize((W,H)),(i*(W+6),0))
S.save(o,quality=88)
