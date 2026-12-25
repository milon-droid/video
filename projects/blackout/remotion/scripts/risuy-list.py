# лист мест: python3 scripts/risuy-list.py out.jpg step step2 …
import sys,glob; from PIL import Image
N=sys.argv[2:]; o=Image.new('RGB',(len(N)*395,702))
for i,n in enumerate(N):
    im=Image.new('RGBA',(1400,2080))
    for f in sorted(glob.glob(f'public/svet/r2/{n}_*.webp'),key=lambda f:(f.endswith('_f.webp'),f)): im.alpha_composite(Image.open(f).convert('RGBA'))
    o.paste(im.crop((160,80,1240,2000)).convert('RGB').resize((392,697)),(i*395,0))
o.save(sys.argv[1],quality=88)
