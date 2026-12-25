# Рисованные текстуры кухни (ковёр, календарь, этикетка, клеёнка) → $S/tx. python3 tekstury.py
import os,math,numpy as np; from PIL import Image,ImageDraw,ImageFont
HD=os.path.dirname(os.path.abspath(__file__)); S=os.environ['S']; TX=S+'/tx'; os.makedirs(TX,exist_ok=True); FN=os.path.abspath(HD+'/../../../../fonts')
def fnt(n,s): return ImageFont.truetype(f'{FN}/Inter-{n}.otf',s)
def kovyor(): # красный казахский ковёр: кайма, ромбы, «қошқар мүйіз»
    p=TX+'/kovyor.png'
    if os.path.exists(p): return p
    W,H=1200,1700; K=(128,14,18); T=(58,6,12); G=(214,160,70); B=(16,22,52); L=(232,208,164); m=Image.new('RGB',(W,H),T); d=ImageDraw.Draw(m)
    def rog(cx,cy,s,c,up=1): # пара завитков
        t=np.linspace(0,1,60)
        for sg in(-1,1):
            a=t*math.pi*1.75; r=s*(.42-.30*t); x=cx+sg*(s*.46+ -r*np.cos(a)); y=cy-up*(s*.35+r*np.sin(a)); w_=np.maximum(2,(s*.13*(1-.6*t))).astype(int)
            for i in range(60): d.ellipse([x[i]-w_[i],y[i]-w_[i],x[i]+w_[i],y[i]+w_[i]],fill=c)
            d.line([(cx,cy+up*s*.45),(cx+sg*s*.05,cy-up*s*.35)],fill=c,width=int(s*.2))
    def rama(q,c,wd): d.rectangle([q,q,W-q,H-q],outline=c,width=wd)
    rama(0,T,30); rama(30,G,8); rama(44,B,96); rama(146,G,8); rama(158,K,30); rama(192,L,5)
    for x in range(110,W-80,109): [rog(x,y,46,L if (x//109)%2 else G,u) for y,u in((92,1),(H-92,-1))]
    for y in range(200,H-170,109):
        for x in(92,W-92): rog(x,y,46,G if (y//109)%2 else L,1)
    d.rectangle([200,200,W-200,H-200],fill=K)
    for i,cy in enumerate((480,850,1220)):
        for s,c in((330,G),(312,B),(270,L),(260,T),(190,G),(178,K)): d.polygon([(600,cy-s*.62),(600+s,cy),(600,cy+s*.62),(600-s,cy)],fill=c)
        rog(600,cy-14,92,L,1); rog(600,cy+34,92,L,-1)
        for sg in(-1,1): rog(600+sg*222,cy,44,G,1)
    for cy in(300,665,1035,1400):
        for x in(290,910): rog(x,cy,70,G,1); d.polygon([(x,cy+50),(x+22,cy+76),(x,cy+102),(x-22,cy+76)],fill=L)
    a=np.asarray(m).astype(float)*(1+.10*np.random.default_rng(1).normal(0,1,(H,W,1)))*(1-.10*((np.arange(H)%6)<2)[:,None,None]); Image.fromarray(np.clip(a,0,255).astype('uint8')).save(p); return p
def kalendar():
    p=TX+'/kal.png'; m=Image.new('RGB',(600,820),(240,236,226)); d=ImageDraw.Draw(m); d.rectangle([0,0,600,250],fill=(190,26,24)); d.text((300,95),'НОЯБРЬ',font=fnt('Black',104),fill=(250,240,225),anchor='mm'); d.text((300,195),'2026',font=fnt('Bold',60),fill=(250,210,190),anchor='mm')
    for i,q in enumerate('Пн Вт Ср Чт Пт Сб Вс'.split()): d.text((60+i*80,300),q,font=fnt('Bold',32),fill=(190,26,24) if i>4 else (90,90,96),anchor='mm')
    for k in range(1,31): # 1 ноября 2026 — воскресенье
        i=(k+5)%7; j=(k+5)//7; x,y=60+i*80,370+j*74; d.text((x,y),str(k),font=fnt('SemiBold',38),fill=(190,26,24) if i>4 else (40,40,46),anchor='mm'); k<19 and d.line([(x-22,y+18),(x+22,y-18)],fill=(40,60,150),width=5)
    m.save(p); return p
def etiketka():
    p=TX+'/dosh.png'; m=Image.new('RGB',(1600,500),(196,20,22)); d=ImageDraw.Draw(m); d.rectangle([0,0,1600,46],fill=(250,196,40)); d.rectangle([0,440,1600,500],fill=(250,196,40))
    for x in(400,1200): d.text((x,190),'ДОШИРАК',font=fnt('Black',130),fill=(255,250,235),anchor='mm',stroke_width=10,stroke_fill=(110,6,10)); d.text((x,330),'ЛАПША · ГОВЯДИНА',font=fnt('Bold',52),fill=(255,214,90),anchor='mm')
    for x in(0,800,1600): d.ellipse([x-90,130,x+90,310],fill=(250,196,40)); d.ellipse([x-64,156,x+64,284],fill=(120,60,20)); [d.arc([x-60+q*10,160+q*8,x+50,270],0,300,fill=(255,225,140),width=7) for q in range(4)]
    m.save(p); return p
def kleenka():
    p=TX+'/kleenka.png'; m=Image.new('RGB',(1024,1024),(238,230,212)); d=ImageDraw.Draw(m,'RGBA')
    for i in range(0,1024,128): d.rectangle([i,0,i+63,1024],fill=(206,96,40,95)); d.rectangle([0,i,1024,i+63],fill=(206,96,40,95))
    for x in range(96,1024,256):
        for y in range(96,1024,256): [d.ellipse([x+18*math.cos(a)-11,y+18*math.sin(a)-11,x+18*math.cos(a)+11,y+18*math.sin(a)+11],fill=(200,40,30,230)) for a in np.arange(0,6.28,1.257)]; d.ellipse([x-9,y-9,x+9,y+9],fill=(250,200,60,255))
    m.save(p); return p
def ekran():
    p=TX+'/ekran.png'; m=Image.new('RGB',(960,600),(244,247,252)); d=ImageDraw.Draw(m); d.rectangle([0,0,960,54],fill=(34,58,110)); d.text((24,27),'КБТУ · Рубежный контроль №1',font=fnt('Bold',28),fill=(240,244,255),anchor='lm')
    for i,q in enumerate((620,380,700,540,300,660,480)): d.rounded_rectangle([44,96+i*66,44+q,122+i*66],10,fill=(96,116,152) if i%3 else (52,72,112))
    d.rectangle([780,100,910,190],fill=(214,60,50)); d.text((845,145),'23:59',font=fnt('Black',38),fill=(255,255,255),anchor='mm'); m.save(p); return p
def plany():
    p=TX+'/plany.png'; r=np.random.default_rng(2); a=np.clip(np.array([176,124,74])+r.normal(0,13,(620,920,1)),0,255).astype('uint8'); m=Image.fromarray(np.broadcast_to(a,(620,920,3)).copy()); d=ImageDraw.Draw(m)
    for (x,y,c,t) in((60,60,(250,220,90),'СДАТЬ\nФИЗИКУ'),(330,40,(120,200,240),'КУПИТЬ\nБИЛЕТ'),(620,80,(140,225,150),'ПОЗВОНИТЬ\nПАПЕ'),(150,340,(250,170,120),'НЕ\nСПАТЬ'),(460,330,(250,150,190),'ЗАЛ\n3 РАЗА'),(700,370,(250,220,90),'ПЛАН Б')): d.rectangle([x+8,y+8,x+208,y+208],fill=(90,60,34)); d.rectangle([x,y,x+200,y+200],fill=c); d.multiline_text((x+100,y+104),t,font=fnt('ExtraBold',30),fill=(40,36,50),anchor='mm',align='center'); d.ellipse([x+88,y+6,x+112,y+30],fill=(200,40,40))
    m.save(p); return p
def validator():
    p=TX+'/valid.png'; m=Image.new('RGB',(400,640),(14,14,18)); d=ImageDraw.Draw(m); d.rectangle([20,20,380,110],fill=(240,190,30)); d.text((200,65),'384952',font=fnt('Black',56),fill=(20,20,24),anchor='mm'); [d.line(q,fill=(240,40,36),width=34) for q in((90,190,310,410),(310,190,90,410))]; d.rectangle([20,480,380,560],fill=(200,24,24)); d.text((200,520),'НЕТ СВЯЗИ',font=fnt('Black',50),fill=(255,255,255),anchor='mm'); m.save(p); return p
def marshrut():
    p=TX+'/marsh.png'; m=Image.new('RGB',(900,220),(238,238,234)); d=ImageDraw.Draw(m); d.text((40,46),'Маршрут 99',font=fnt('Black',44),fill=(20,110,60),anchor='lm'); d.line([(50,130),(850,130)],fill=(20,140,70),width=12)
    for i,q in enumerate(('Арбат','Абай','Сейфуллин','Толе би','Сайран')): x=70+i*190; d.ellipse([x-16,114,x+16,146],fill=(255,255,255),outline=(20,110,60),width=7); d.text((x,182),q,font=fnt('Bold',27),fill=(40,44,50),anchor='mm')
    m.save(p); return p
for f in(ekran,plany,validator,marshrut,kovyor,kalendar,etiketka,kleenka): print(f())
