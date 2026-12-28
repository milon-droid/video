from PIL import Image;import glob,sys
I=[Image.open(f) for f in sorted(glob.glob(sys.argv[2]+'/*.jpg'))];W=max(i.width for i in I);c=Image.new('RGB',(W,sum(i.height+4 for i in I)),'red');y=0
for i in I:c.paste(i,(0,y));y+=i.height+4
c.save(sys.argv[1],quality=80)
