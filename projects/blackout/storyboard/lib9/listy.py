# листы инструментов 1296×768
import sys,glob; sys.path.insert(0,'/home/user/video/projects/blackout/storyboard/lib8'); from polosa import strip; from PIL import Image,ImageDraw
O=lambda f:Image.open(f).convert('RGB'); t=lambda n:O(f'out/t3-{n}.jpg')
def cr(a,x0): h=a.height; w=int(h*432/768); x=int(x0*a.width); return a.crop((x,0,x+w,h))
strip('web/depth-foto.jpg',[(cr(O(f'out/d-zhez-{k}.jpg'),.36),c) for k,c in (('0','фото'),('fog','туман по глубине'),('night','ночь и фары'))])
strip('web/depth-nash.jpg',[(O(f'out/d-r05-{k}.jpg'),c) for k,c in (('map','что он понял'),('fog','туман'),('night','свет фонаря'))])
strip('web/rapier3d.jpg',[(t(f'rap-{i}'),c) for i,c in enumerate(('толчок','домино','легли'))]); strip('web/quarks.jpg',[(t(f'q-{i}'),c) for i,c in enumerate(('провод оборван','искры и пыль','долетели до пола'))]); strip('web/post.jpg',[(t(f'pp-{i}'),c) for i,c in enumerate(('как есть','резкость на пол','плёнка и свет'))]); strip('web/theatre.jpg',[(t(f'th-{i}'),c) for i,c in ((3,'путь камеры'),(0,'начало'),(2,'конец'))])
strip('web/manim.jpg',[(O(f'out/man/images/emi/{k}_ManimCE_v0.22.1.png'),c) for k,c in (('A','шаг 1'),('B','шаг 2'),('C','шаг 3'))])
# rembg
f=O('src/NHQ202607110058.jpg'); c=Image.open('out/cut-NHQ202607110058.png'); bx=c.getchannel('A').point(lambda v:255*(v>60)).getbbox(); sh=Image.new('RGB',(720,1280),'#cfd4de'); d=ImageDraw.Draw(sh); [d.rectangle((x*60,y*60,x*60+59,y*60+59),fill='#b4bac8') for x in range(12) for y in range(22) if (x+y)%2]
k=c.crop(bx); q=k.resize((660,int(660*k.height/k.width)),1); sh.paste(q,(30,420),q); n=O('/home/user/video/projects/blackout/remotion/public/arka/k-fonari.jpg').resize((720,1280)); m=k.resize((300,int(300*k.height/k.width)),1); g=Image.eval(m.convert('RGB'),lambda v:int(v*.55)); n.paste(g,(395,740),m.getchannel('A')); strip('web/rembg.jpg',[(cr(f,.29),'фото'),(sh,'вырезано само'),(n,'другое место')])
