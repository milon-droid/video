import sys,os; from PIL import Image,ImageDraw; S='/tmp/claude-0/s/423230473234/scratchpad/'; n=len(sys.argv)-1; w=Image.new('RGB',(1980,230*((n+2)//3))); d=ImageDraw.Draw(w)
for i,k in enumerate(sys.argv[1:]):
    for j,q in enumerate(('','2')):
        p=f'{S}c-{k}{q}.png'
        if os.path.exists(p): w.paste(Image.open(p).convert('RGB'),((i%3*2+j)*330,i//3*230)); d.text((i%3*660+5,i//3*230+4),k,fill='red')
w.save(S+'c.jpg')
