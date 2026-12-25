# рисованные текстуры для декораций филлера: python3 tex.py <куда>
import sys,json,math,random,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
O=sys.argv[1]; os.makedirs(O,exist_ok=True); F='/home/user/video/projects/blackout/remotion/public/fonts/'; r=random.Random(4)
def fn(n,s):
    f=ImageFont.truetype(n if n[0]=='/' else F+n,s)
    if 'VF' in n: f.set_variation_by_axes([900 if 'Rubik' in n else 700])
    return f
FL=os.listdir(F); pick=lambda *k: next(f for q in k for f in FL if q.lower() in f.lower())
B=pick('Rubik-VF'); H='/tmp/claude-0/s/539531042971/scratchpad/fd/Caveat.ttf'; K=pick('Montserrat'); M=pick('JetBrains','Mono','Inter')
def pap(w,h,c=(240,232,212)):
    i=Image.new('RGB',(w,h),c); n=Image.effect_noise((w//4,h//4),26).resize((w,h)).convert('RGB'); return Image.blend(i,n,.06)
def tc(d,x,y,t,f,c): b=d.textbbox((0,0),t,font=f); d.text((x-(b[0]+b[2])/2,y),t,font=f,fill=c)
KZ=json.load(open('/home/user/video/projects/blackout/remotion/src/svet/geo.json')); rings=KZ.get('kz') or KZ.get('KZ')

# доска: меловая пыль, разводы
def board(name,lines,w=2048,h=1024):
    i=Image.new('RGB',(w,h),(34,74,58)); n=Image.effect_noise((w//16,h//16),60).resize((w,h),3).convert('L'); i=Image.composite(Image.new('RGB',(w,h),(64,106,88)),i,n.point(lambda v:max(0,(v-110))*1.2)); d=ImageDraw.Draw(i,'RGBA')
    for _ in range(46): x,y=r.uniform(0,w),r.uniform(0,h); a=r.uniform(-.4,.4); L=r.uniform(200,700); d.line((x,y,x+L*math.cos(a),y+L*math.sin(a)),fill=(210,226,216,r.randint(4,14)),width=r.randint(20,90))
    i=i.filter(ImageFilter.GaussianBlur(3)); d=ImageDraw.Draw(i,'RGBA')
    for t,x,y,s,c in lines: d.text((x,y),t,font=fn(H,s),fill=c)
    i.save(f'{O}/{name}.jpg',quality=92)
W=(236,240,232,235); Y=(250,224,140,235)
board('board',[('Алгебра',90,60,120,W),('12 ноября',1560,60,100,W)])
board('board2',[('Классная работа',620,60,130,W),('№ 214',90,240,110,W),('5x − 8 = 2x + 7',90,380,120,W),('3x = 15',90,520,120,W),('x = 5',90,660,120,Y)])
# стенды
i=pap(700,900,(236,226,196)); d=ImageDraw.Draw(i); d.rectangle((0,0,700,120),fill=(38,78,132)); tc(d,350,24,'НАШ 7 «Б»',fn(B,66),(255,246,220))
for k in range(12):
    x,y=60+k%4*152,160+k//4*200; d.rectangle((x,y,x+128,y+150),fill=(250,248,240)); c=[(150,186,206),(206,170,130),(170,196,150),(214,190,120)][(k*7)%4]; d.rectangle((x+8,y+8,x+120,y+120),fill=c); s=[(240,205,175),(214,160,120),(232,190,150)][k%3]; hc=[(30,20,16),(70,36,22),(24,18,20)][(k*5)%3]; d.pieslice((x+18,y+82,x+110,y+170),180,360,fill=(36,52,92)); d.ellipse((x+38,y+30,x+90,y+94),fill=s); d.pieslice((x+32,y+20,x+96,y+88),180,360,fill=hc); d.rectangle((x+8,y+120,x+120,y+150),fill=(250,248,240))
d.rectangle((60,780,640,860),fill=(250,214,110)); tc(d,350,786,'Дежурят: Диас, Аружан',fn(H,56),(60,40,30)); i.save(O+'/klass.jpg')
i=pap(640,860,(226,236,240)); d=ImageDraw.Draw(i); tc(d,320,30,'САБАҚ КЕСТЕСІ',fn(B,54),(150,44,40))
for k,(a,b) in enumerate([('Дс','Алгебра · Қазақ тілі'),('Сс','Физика · Тарих'),('Ср','Алгебра · Ағылшын'),('Бс','Биология · Химия'),('Жм','Дене шынықтыру')]): y=140+k*138; d.rectangle((40,y,600,y+118),fill=(255,255,250),outline=(120,140,160),width=3); d.rectangle((40,y,140,y+118),fill=(70,130,160)); tc(d,90,y+28,a,fn(B,46),(255,255,255)); d.text((160,y+30),b,font=fn(K,34),fill=(40,50,70))
i.save(O+'/rasp.jpg')
i=pap(1100,760,(196,216,226)); d=ImageDraw.Draw(i); g=[p for a in rings for p in a]; x0=min(p[0] for p in g);x1=max(p[0] for p in g);y0=min(p[1] for p in g);y1=max(p[1] for p in g); flip=1
pt=lambda p:(70+(p[0]-x0)/(x1-x0)*960,130+(1-(p[1]-y0)/(y1-y0))*560) if y1<90 else (70+(p[0]-x0)/(x1-x0)*960,130+((p[1]-y0)/(y1-y0))*560)
for a in rings: d.polygon([pt(p) for p in a],fill=(222,196,120),outline=(120,70,40))
for _ in range(70): x,y=r.uniform(120,980),r.uniform(200,620); d.ellipse((x-40,y-16,x+40,y+16),fill=None,outline=(206,176,100))
tc(d,550,24,'ҚАЗАҚСТАН',fn(B,72),(120,50,40)); i.save(O+'/karta.jpg')
i=pap(620,860,(248,240,220)); d=ImageDraw.Draw(i); tc(d,310,30,'ФОРМУЛЫ',fn(B,64),(40,70,120))
for k,t in enumerate(['(a + b)² = a² + 2ab + b²','(a − b)² = a² − 2ab + b²','a² − b² = (a − b)(a + b)','S = a · h','c² = a² + b²']): tc(d,310,140+k*92,t,fn(H,60),(50,40,50))
d.polygon([(150,800),(150,640),(400,800)],fill=(240,150,110),outline=(70,40,40)); d.ellipse((430,660,560,790),fill=(130,180,200),outline=(40,60,80),width=4); i.save(O+'/form.jpg')
# плакаты комнаты и вуза
def post(n,bg,big,sub,fg=(255,250,235),deco=0):
    i=pap(600,840,bg); d=ImageDraw.Draw(i)
    if deco==1:
        for k in range(7): d.arc((60+k*34,240+k*34,540-k*34,720-k*34),0,360,fill=fg,width=8)
    if deco==2: d.polygon([(0,840),(180,420),(300,600),(430,360),(600,700),(600,840)],fill=tuple(int(c*.6) for c in bg)); d.ellipse((360,180,470,290),fill=(255,220,140))
    if deco==3:
        for k in range(9): h=60+((k*53)%7)*50; d.rectangle((60+k*54,760-h,100+k*54,760),fill=fg)
    tc(d,300,50,big,fn(B,84 if len(big)<9 else 60),fg); tc(d,300,150,sub,fn(H,56),fg); i.save(f'{O}/{n}.jpg')
post('p1',(196,74,58),'КОСМОС','ночь кино',deco=1); post('p2',(52,96,120),'ГОРЫ','каждые выходные',deco=2); post('p3',(58,120,92),'IT FEST','хакатон · 48 часов',deco=3); post('p4',(40,56,110),'ДЕБАТЫ','каждый четверг',deco=1); post('p5',(214,140,50),'ТЕАТР','набор в студию',deco=2); post('p6',(110,60,110),'МУЗЫКА','открытый микрофон',deco=1)
# вывески
def sign(n,t,w,h,bg,fg,f=B,s=None):
    i=Image.new('RGB',(w,h),bg); d=ImageDraw.Draw(i); s=s or int(h*.62); ff=fn(f,s)
    while d.textlength(t,font=ff)>w*.9: s-=4; ff=fn(f,s)
    b=d.textbbox((0,0),t,font=ff); d.text(((w-b[0]-b[2])/2,(h-b[1]-b[3])/2),t,font=ff,fill=fg); i.save(f'{O}/{n}.png')
sign('s_mektep','МЕКТЕП · ШКОЛА',1600,200,(34,66,120),(250,246,232)); sign('s_kofe','КОФЕЙНЯ',1200,220,(20,10,12),(255,150,110)); sign('s_kitap','КІТАПТАР',900,180,(30,60,50),(250,236,200)); sign('s_gul','ГҮЛДЕР',800,180,(110,36,60),(255,236,226)); sign('s_kbtu','КБТУ',900,260,(232,222,196),(60,50,60)); sign('s_vyp','ВЫПУСКНОЙ',1600,300,(120,24,40),(255,226,160))
# меню кофейни
i=Image.new('RGB',(900,700),(30,34,34)); d=ImageDraw.Draw(i); tc(d,450,30,'МЕНЮ',fn(H,110),(250,240,220))
for k,(a,b) in enumerate([('Американо','900'),('Капучино','1200'),('Латте','1300'),('Раф','1500'),('Какао','1100')]): y=170+k*96; d.text((80,y),a,font=fn(H,76),fill=(240,232,214)); d.text((700,y),b,font=fn(H,76),fill=(250,206,120))
i.save(O+'/menu.jpg')
# книжные корешки, ковёр
i=Image.new('RGB',(2048,512),(30,20,18)); d=ImageDraw.Draw(i); x=0
while x<2048:
    w=r.randint(24,64); h=r.randint(380,500); c=r.choice([(140,50,44),(44,78,110),(60,100,72),(196,150,70),(216,200,170),(90,54,90),(40,44,60),(180,90,50)]); d.rectangle((x,512-h,x+w-3,512),fill=c); d.rectangle((x+4,512-h+40,x+w-8,512-h+56),fill=tuple(min(255,v+70) for v in c)); d.rectangle((x,512-h,x+5,512),fill=tuple(min(255,v+30) for v in c)); d.rectangle((x+6,440,x+w-10,450),fill=tuple(int(v*.6) for v in c)); x+=w
i.save(O+'/books.jpg')
i=Image.new('RGB',(900,1300),(130,34,40)); d=ImageDraw.Draw(i)
for k,c in enumerate([(210,170,100),(60,24,40),(170,60,50),(210,170,100),(110,28,38)]): d.rectangle((k*26,k*26,900-k*26,1300-k*26),fill=c)
for k in range(11): d.rectangle((150,190+k*86,750,214+k*86),fill=[(210,170,100),(60,24,40),(190,80,60)][k%3])
i.save(O+'/kover.jpg')
print(sorted(os.listdir(O)))
