# текстуры прогрева (7 роликов): python3 tex2.py <куда> — берёт помощники tex.py
import sys; src=open(__file__.replace('tex2','tex')).read().split('# доска:')[0]; exec(src)
def board(name,lines,w=2048,h=760):
    i=Image.new('RGB',(w,h),(34,74,58)); n=Image.effect_noise((w//16,h//16),60).resize((w,h),3).convert('L'); i=Image.composite(Image.new('RGB',(w,h),(64,106,88)),i,n.point(lambda v:max(0,(v-110))*1.2)); d=ImageDraw.Draw(i,'RGBA')
    for t,x,y,s,c in lines: d.text((x,y),t,font=fn(H,s),fill=c)
    i.save(f'{O}/{name}.jpg',quality=92)
W=(240,244,236,240); Y=(250,224,140,240)
board('board_ent',[('Готовимся к ЕНТ',640,30,150,W),('120 вопросов · 240 минут',700,180,84,Y),('1465',1420,250,90,W),('S = v · t',300,240,110,W),('a² + b² = c²',250,420,100,W),('Жетысу',1440,420,110,W)])
board('board_pusto',[])
def sign(n,t,w,h,bg,fg,s=None):
    i=Image.new('RGB',(w,h),bg); d=ImageDraw.Draw(i); s=s or int(h*.62); ff=fn(B,s)
    while d.textlength(t,font=ff)>w*.9: s-=4; ff=fn(B,s)
    b=d.textbbox((0,0),t,font=ff); d.text(((w-b[0]-b[2])/2,(h-b[1]-b[3])/2),t,font=ff,fill=fg); i.save(f'{O}/{n}.png')
sign('s_abaya','ПР. АБАЯ',900,200,(24,70,150),(255,255,255)); sign('s_dostyk','ПР. ДОСТЫК',900,200,(24,70,150),(255,255,255)); sign('s_arbat','УЛ. ЖИБЕК ЖОЛЫ',1100,200,(24,70,150),(255,255,255)); sign('s_tole','УЛ. ТОЛЕ БИ',900,200,(24,70,150),(255,255,255))
sign('s_ost','АЯЛДАМА · ОСТАНОВКА',1500,170,(30,90,70),(255,255,255)); sign('s_metro','МЕТРО',900,220,(190,40,40),(255,250,240)); sign('s_136','136',500,220,(16,16,18),(255,176,60)); sign('s_shou','ВЕЧЕРНЕЕ ШОУ БЕКИ',1500,220,(60,16,40),(255,214,120)); i=Image.new('RGB',(500,500),(250,206,60)); d=ImageDraw.Draw(i); d.polygon([(250,30),(470,440),(30,440)],outline=(20,20,20),width=22); d.polygon([(270,130),(190,290),(250,290),(220,410),(320,250),(256,250)],fill=(20,20,20)); i.save(O+'/s_volt.png')
i=Image.new('RGB',(1200,920),(16,26,66)); d=ImageDraw.Draw(i)   # карта неба: Орион
for k in range(130): x,y=r.uniform(0,1200),r.uniform(0,920); q=r.uniform(1,3); d.ellipse((x-q,y-q,x+q,y+q),fill=(190,206,250))
OR=[(470,210),(730,250),(560,470),(610,455),(660,440),(520,730),(760,700),(600,120)]
for a,b in((0,1),(0,2),(1,4),(2,3),(3,4),(2,5),(4,6),(5,6),(0,7),(1,7)): d.line((*OR[a],*OR[b]),fill=(110,140,220),width=4)
for x,y in OR: d.ellipse((x-11,y-11,x+11,y+11),fill=(255,240,200))
d.rectangle((10,10,1190,910),outline=(150,170,230),width=6); d.text((60,820),'27 декабря · 23:00',font=fn(H,70),fill=(220,226,250)); i.save(O+'/nebo.jpg')
i=Image.new('RGB',(1400,1050),(26,20,24)); d=ImageDraw.Draw(i); d.rectangle((0,0,1400,190),fill=(196,60,40)); tc(d,700,34,'TV · RADIO',fn(B,120),(255,236,190)); d.rectangle((40,230,1360,1010),fill=(40,52,74))
for k in range(5): x=90+k*250; d.rectangle((x,700,x+190,860),fill=(70,56,44)); d.rectangle((x+16,716,x+130,844),fill=(20,24,30)) if k%2 else None
c=(620,560); P=[(c[0]+math.cos(a)*(170 if k%2 else 390)*(1+.3*math.sin(k*3)),c[1]+math.sin(a)*(130 if k%2 else 300)) for k,a in enumerate([q*.3927 for q in range(16)])]; d.polygon(P,fill=(10,8,12)); [d.line((*p,p[0]+(p[0]-c[0])*.9,p[1]+(p[1]-c[1])*.9),fill=(190,210,230),width=4) for p in P[::2]]; d.line(P+[P[0]],fill=(220,232,244),width=6); i.save(O+'/vitr77.jpg')
sign('s_pod','ПОДЪЕЗД 2',700,160,(40,60,90),(250,246,232))
sign('s_ent','ҰБТ · ЕНТ',2200,400,(140,40,44),(255,240,200))
# картонный город за столом ведущего: нарисован фломастером на коробках
i=Image.new('RGB',(1800,900),(28,34,74)); d=ImageDraw.Draw(i)
for k in range(90): x,y=r.uniform(0,1800),r.uniform(0,420); d.ellipse((x-3,y-3,x+3,y+3),fill=(250,236,190))
d.polygon([(0,520),(220,300),(380,420),(620,200),(820,390),(1050,230),(1280,420),(1500,260),(1800,470),(1800,900),(0,900)],fill=(70,86,140)); 
for a,b in((220,300),(620,200),(1050,230),(1500,260)): d.polygon([(a,b),(a-66,b+66),(a-20,b+52),(a+10,b+80),(a+70,b+70)],fill=(240,244,255))
d.line((1380,330,1380,120),fill=(236,236,240),width=16); d.rectangle((1350,190,1410,226),fill=(220,70,60))
for k in range(16):
    x=k*114-10; h=180+((k*71)%9)*34; c=[(176,132,88),(160,116,74),(188,146,100)][k%3]; d.rectangle((x,900-h,x+106,900),fill=c,outline=(70,44,26),width=6)
    for q in range(int(h//58)):
        for w in range(3): d.rectangle((x+14+w*30,900-h+18+q*56,x+34+w*30,900-h+48+q*56),fill=(255,214,110) if (k*3+q*5+w)%3 else (90,60,40))
i.save(O+'/gorod_kart.jpg',quality=92)
i=Image.new('RGB',(900,900),(226,214,196)); d=ImageDraw.Draw(i)   # обои кухни
for a in range(0,900,150):
    for b in range(0,900,150): d.ellipse((a+50,b+50,a+90,b+90),fill=(206,170,130)); d.ellipse((a+62,b+62,a+78,b+78),fill=(240,220,180)); d.line((a+70,b+92,a+70,b+130),fill=(150,160,110),width=5)
i.save(O+'/oboi.jpg',quality=92)
