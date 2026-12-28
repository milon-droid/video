import sys, glob, os; from PIL import Image
D='/home/user/video/projects/blackout/remotion/public/al/k5/'; N=sys.argv[2:]; h=int(sys.argv[1]); ims=[]
for n in N:
    b=None
    for f in sorted(glob.glob(D+n+'_*.webp')):
        i=Image.open(f).convert('RGBA'); b=i if b is None else Image.alpha_composite(b,i)
    ims.append(b.convert('RGB').crop((160,80,1240,2000)).resize((h*9//16,h), Image.LANCZOS))
o=Image.new('RGB',(sum(i.width+4 for i in ims),h)); x=0
for i in ims: o.paste(i,(x,0)); x+=i.width+4
o.save('/tmp/claude-0/s/539531042971/scratchpad/k5/l.jpg',quality=88)
