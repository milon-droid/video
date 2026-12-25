import sys,os; from PIL import Image,ImageDraw
S='/tmp/claude-0/s/423230473234/scratchpad/'; N=sys.argv[2].split(','); c=int(sys.argv[3]); w=Image.new('RGB',(660*c,480*((len(N)+c-1)//c))); d=ImageDraw.Draw(w)
for i,n in enumerate(N):
    for s,x in(('l',0),('t',400)):
        p=f'{S}l/{n}-{s}.png'
        if os.path.exists(p): w.paste(Image.open(p).convert('RGB'),(i%c*660+x,i//c*480))
    d.text((i%c*660+6,i//c*480+4),n,fill='white')
w.save(sys.argv[1])
