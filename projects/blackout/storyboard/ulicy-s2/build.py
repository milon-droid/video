# python3 build.py <чистовики> [<фото> <куда листы>] [<папка страницы одним файлом>|-]; чужие фото попадают только в листы для чата, не в git и не на страницу
import sys,os,html,re,json,math,base64
from PIL import Image,ImageDraw,ImageFont
here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here)
from data import G,URL
src=sys.argv[1]; I=[x for _,l in G for x in l]; N0=137; J=json.load(open(here+'/../../remotion/src/s2/flat/geo.json'))
F=here+'/../../remotion/public/fonts/Montserrat-VF.ttf'
def ft(s,w):
    f=ImageFont.truetype(F,s); f.set_variation_by_axes([w]); return f
def fit(d,s,w,z,wt):
    while d.textlength(s,font=ft(z,wt))>w: z-=1
    return ft(z,wt)
def wrap(d,s,w,f):
    o=[]; c=''
    for q in s.split():
        if d.textlength((c+' '+q).strip(),font=f)>w: o.append(c); c=q
        else: c=(c+' '+q).strip()
    return o+[c]
def mini(cam,W,H,k=1.35):  # карта: откуда смотрим; север вверху
    x0,z0,ya=cam; s=3; im=Image.new('RGB',(W*s,H*s),'#1a2230'); d=ImageDraw.Draw(im); a=math.radians(ya); cx,cz=x0+math.sin(a)*45,z0+math.cos(a)*45; P=lambda x,z:((W/2+(x-cx)*k)*s,(H/2-(z-cz)*k)*s)
    for r in J['r']:
        w=20 if 'Төле' in r['m'] else 15 if r['h']=='secondary' else 13 if r['h']=='tertiary' else 8; d.line([P(*p) for p in r['p']],fill='#5a6478',width=int(w*k*s),joint='curve')
    for b in J['b']:
        n=b['s'][:5]+' '+b['n']; hot=n in('Төле  55','Назар 104','Назар 110','Назар 99','Гогол 77','Гогол 75/1','Гогол 50','Назар 97','Назар 117') or 'Арасан' in b['m'] or 'Вознес' in b['m'] or 'Британ' in b['m']; d.polygon([P(*p) for p in b['p']],fill='#d9a441' if hot else '#39465a',outline='#0f1520')
    q=Image.new('RGBA',im.size); e=ImageDraw.Draw(q); L=120; e.polygon([P(x0,z0)]+[P(x0+math.sin(a+t*.09)*L,z0+math.cos(a+t*.09)*L) for t in range(-6,7)],fill=(255,240,190,95)); im=Image.alpha_composite(im.convert('RGBA'),q).convert('RGB'); d=ImageDraw.Draw(im); X,Z=P(x0,z0); r=7*s; d.ellipse([X-r,Z-r,X+r,Z+r],fill='#ff4a38',outline='white',width=2*s)
    S=lambda t,x,z,rot=0:0
    im=im.resize((W,H),Image.LANCZOS); d=ImageDraw.Draw(im); f=ft(14,700); Q=lambda x,z:((W/2+(x-cx)*k),(H/2-(z-cz)*k))
    zs=lambda z:H/2-(z-cz)*k
    def tag(t,x,y):
        w=d.textlength(t,font=f); x=min(max(x,w/2+6),W-w/2-6); y=min(max(y,14),H-14); d.rounded_rectangle([x-w/2-5,y-10,x+w/2+5,y+10],4,fill='#1d50a6'); d.text((x,y),t,font=f,fill='white',anchor='mm')
    xn=Q(0,0)[0]
    if -40<xn<W+40: tag('Назарбаева',xn,H-14)
    for t,z in(('Толе би',2),('Айтеке би',372),('Гоголя',566)):
        if 10<zs(z)<H-10 and x0<400: tag(t,W-60 if xn<W*.6 else 50,zs(z))
    return im
if len(sys.argv)>3:
    ph,out=sys.argv[2:4]; os.makedirs(out,exist_ok=True)
    for s in range(0,len(I),2):
        im=Image.new('RGB',(2060,1330),'#0b1622'); d=ImageDraw.Draw(im)
        for c,it in enumerate(I[s:s+2]):
            b,line,t,where,real,p,dt,cam=it; n=N0+s+c; x=20+c*1030; im.paste(Image.open(f'{src}/{b}.jpg').convert('RGB').resize((560,996),Image.LANCZOS),(x+430,70)); T=f'{n}. {t}'; d.text((x,16),T,font=fit(d,T,990,36,800),fill='white')
            a=Image.open(f'{ph}/{p}').convert('RGB'); w,h=a.size
            if p.endswith('.png'): a=a.crop((0,int(.05*h),int(w*.95),int((.69 if h==800 else .755)*h)))
            r=410/a.width; a=a.resize((410,int(a.height*r)),Image.LANCZOS)
            d.text((x,70),'Настоящее фото',font=ft(22,700),fill='#ffaa5e'); im.paste(a,(x,104)); y=112+a.height; d.text((x,y),dt,font=fit(d,dt,410,19,600),fill='#8fe0b0' if '2026' in dt else '#aab8c8'); y+=42
            d.text((x,y),'Откуда смотрим',font=ft(22,700),fill='#ffaa5e'); im.paste(mini(cam,410,300),(x,y+34)); y+=346; f=ft(21,600)
            for q in wrap(d,where,410,ft(21,700)): d.text((x,y),q,font=ft(21,700),fill='white'); y+=27
            y+=8
            for q in wrap(d,real,410,f): d.text((x,y),q,font=f,fill='#c8d4e2'); y+=27
            d.text((x+430,1084),line,font=fit(d,line,560,30,700),fill='#ffd28a')
        im=im.crop((0,0,2060 if len(I[s:s+2])>1 else 1040,1150)); im.save(f'{out}/ulica{s//2+1:02d}.jpg',quality=90)
n=N0-1; out=''; md='# Серия 2: настоящие улицы (2026-12-22)\n\nНомера 137–156. Места домов, адреса, этажность, число полос: OpenStreetMap. Цвет и детали: фото ниже. Датированных фото 2026 самих двух углов в открытом доступе не нашлось, для них образец — панорамы Яндекса 2024 года.\n\n'
for i,(h,l) in enumerate(G,1):
    c=''
    for b,line,t,where,real,p,dt,cam in l:
        n+=1; f=str(n); im=Image.open(f'{src}/{b}.jpg').convert('RGB'); im.save(f'{here}/k/{f}.jpg',quality=88,optimize=True); im.resize((720,1280),Image.LANCZOS).save(f'{here}/k/{f}_s.jpg',quality=82,optimize=True); mini(cam,420,300).save(f'{here}/k/{f}_n.jpg',quality=88,optimize=True)
        u=URL.get(p); ref=f'<a href="{u}" target="_blank" rel="noopener">Образец: {dt}</a>' if u else f'Образец: {dt}'
        c+=f'<article><button class="pic" type="button" data-f="{f}" aria-label="Открыть крупно: {n}, {html.escape(t)}"><img src="k/{f}_s.jpg" width="720" height="1280" alt="{html.escape(line)}: {html.escape(t)}" loading="{"eager" if i==1 else "lazy"}"></button><h3>{n}. {t}</h3><p>{line}</p><img class="map" src="k/{f}_n.jpg" width="420" height="300" alt="Карта: {html.escape(where)}" loading="lazy"><p><b>{where}</b><br>{real}</p><p class="st">{ref}</p><button class="take" type="button" data-n="{n}" aria-pressed="false">Беру {n}</button></article>'
        md+=f'- **{n}. {t}** (`{b}`, {line}) — {where}. Образец: '+(f'[{dt}]({u})' if u else dt)+'\n'
    out+=f'<section id="m{i}"><h2>{h}</h2><div class="tri">{c}</div></section>\n'
p=open(here+'/../kino49/build.py').read(); p=p[p.index("'''<!DOCTYPE")+3:]; a,b=p.split("'''+sec+'''") if "'''+sec+'''" in p else p.split("'''\n+sec+'''"); b=b[:b.rindex("'''")]
a=re.sub(r'<title>.*?</title>','<title>Блэкаут, серия 2: настоящие улицы Алматы</title>',a); a=re.sub(r'content="Раскадровка[^"]*"','content="Раскадровка второй серии «Блэкаута» на настоящих улицах Алматы: углы Назарбаева с Толе би и Гоголя, у каждого кадра карта."',a)
a=re.sub(r'<header>.*</header>','<header><h1>«Блэкаут», серия 2: настоящие улицы</h1><p>Две точки с карты: Назарбаева × Толе би и Назарбаева × Гоголя. Дома стоят на своих местах и нужной высоты, у дорог настоящее число полос. На карте под рисунком красная точка — где стоим, светлый угол — куда смотрим, жёлтым отмечены дома-ориентиры.</p><p>Нажмите на рисунок, чтобы открыть крупно. «Беру» собирает список внизу, его можно скопировать и прислать мне.</p></header>',a,flags=re.S)
a=a.replace('</style>','section{padding-top:56px}h2{margin-bottom:18px}.tri{row-gap:40px}a{color:#ffaa5e;text-underline-offset:3px}.map{display:block;width:100%;height:auto;border-radius:8px;margin:10px 0}</style>')
P=a+out+b.replace('kino49','ulicy-s2'); open(here+'/index.html','w').write(P); open(here+'/foto.md','w').write(md)
if len(sys.argv)>4:
    uri=lambda f:'data:image/jpeg;base64,'+base64.b64encode(open(f'{here}/k/{f}.jpg','rb').read()).decode()
    for j in range(N0,N0+len(I)): P=P.replace(f'k/{j}_s.jpg',uri(j)).replace(f'k/{j}_n.jpg',uri(f'{j}_n'))
    P,c=re.subn(r"'k/'\s*\+\s*([^;,)]+?)\s*\+\s*'\.jpg'",r"document.querySelector('[data-f=\"'+(\1)+'\"] img').src",P); os.makedirs(sys.argv[4],exist_ok=True); open(sys.argv[4]+'/index.html','w').write(P); print('замен',c,'МБ',round(len(P)/1e6,1))
