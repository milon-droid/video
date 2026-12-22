# страница + films.md: python3 build.py <чистовики> <кадры серии <сек>.jpg>; листы «сейчас + фильм → наш»: … <кадры фильмов> <куда>
import sys,os,html,re
from PIL import Image,ImageDraw,ImageFont
here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here)
from data import FILMS,G
src,now=sys.argv[1:3]; I=[(h,)+x for h,l in G for x in l]; assert len(I)==36; N0=41
url=lambda k:'https://film-grab.com/'+FILMS[k][1]+'/'; tm=lambda s:f'{int(s)//60}:{int(s)%60:02d}'
if len(sys.argv)>4:
    F=here+'/../../remotion/public/fonts/Montserrat-VF.ttf'
    def ft(s,w):
        f=ImageFont.truetype(F,s); f.set_variation_by_axes([w]); return f
    def fit(d,s,w,z,wt):
        while d.textlength(s,font=ft(z,wt))>w: z-=1
        return ft(z,wt)
    for s in range(9):
        im=Image.new('RGB',(4*480+20,1300),(11,22,34)); d=ImageDraw.Draw(im)
        for c in range(4):
            n=s*4+c; h,b,sec,line,q,t,_=I[n]; x=20+c*480
            im.paste(Image.open(f'{now}/{sec:g}.jpg').convert('RGB').resize((162,288),Image.LANCZOS),(x,46)); d.text((x,12),f'сейчас, {tm(sec)}',font=ft(20,600),fill='#8fa6bd')
            if q:
                k,m=q.split(); a=Image.open(f'{sys.argv[3]}/{k}_{m}.jpg').convert('RGB'); r=min(284/a.width,240/a.height); a=a.resize((int(a.width*r),int(a.height*r)),Image.LANCZOS); im.paste(a,(x+176,46)); d.text((x+176,12),'фильм',font=ft(20,600),fill='#ffaa5e'); d.text((x+176,54+a.height),FILMS[k][0],font=fit(d,FILMS[k][0],284,19,600),fill='#ffaa5e')
            else: d.text((x+176,12),'свой кадр',font=ft(20,600),fill='#8fe0b0')
            d.text((x,346),line,font=fit(d,line,456,24,600),fill='#dfe9f3')
            im.paste(Image.open(f'{src}/{b}.jpg').convert('RGB').resize((460,818),Image.LANCZOS),(x,390)); s1=f'{n+N0}. {t}'; d.text((x,1226),s1,font=fit(d,s1,456,30,800),fill='white')
        im.save(f'{sys.argv[4]}/pary{s+1:02d}.jpg',quality=90)
    sys.exit()
n=N0-1; out=''; md='# Серия 1, второй заход: 36 кадров на существующие планы (2026-12-22)\n\nНомера 41–76. Кадры фильмов (FILMGRAB) — только образец, в git и ролик не кладём; номер в галерее с нуля.\n\n'
for i,(h,l) in enumerate(G,1):
    c=''
    for b,sec,line,q,t,d in l:
        n+=1; f=f'{n:02d}'; im=Image.open(f'{src}/{b}.jpg').convert('RGB'); im.save(f'{here}/k/{f}.jpg',quality=88,optimize=True); im.resize((720,1280),Image.LANCZOS).save(f'{here}/k/{f}_s.jpg',quality=82,optimize=True)
        Image.open(f'{now}/{sec:g}.jpg').convert('RGB').resize((270,480),Image.LANCZOS).save(f'{here}/k/{f}_n.jpg',quality=80,optimize=True)
        ref='Свой кадр'
        if q: k,m=q.split(); ref=f'Образец: <a href="{url(k)}" target="_blank" rel="noopener">{FILMS[k][0]}</a>, кадр {int(m)+1}'
        c+=f'<article><button class="pic" type="button" data-f="{f}" aria-label="Открыть крупно: {n}, {html.escape(t)}"><img src="k/{f}_s.jpg" width="720" height="1280" alt="{html.escape(line)}: {html.escape(t)}" loading="{"eager" if i==1 else "lazy"}"></button><h3>{n}. {t}</h3><div class="was"><img src="k/{f}_n.jpg" width="270" height="480" alt="Как сейчас в серии" loading="lazy"><p><b>{line}</b><br>Слева как сейчас, {tm(sec)}</p></div><p>{d}</p><p class="st">{ref}</p><button class="take" type="button" data-n="{n}" aria-pressed="false">Беру {n}</button></article>'
        md+=f'- **{n}. {t}** (`{b}`, {tm(sec)}, {line}) — '+(f'{FILMS[k][0]}, [кадр {m}]({url(k)})' if q else 'без образца')+'\n'
    out+=f'<section id="m{i}"><h2>{h}</h2><div class="tri">{c}</div></section>\n'
p=open(here+'/../kino49/build.py').read(); p=p[p.index("'''<!DOCTYPE")+3:]; a,b=p.split("'''\n+sec+'''") if "'''\n+sec+'''" in p else p.split("'''+sec+'''"); b=b[:b.rindex("'''")]
a=re.sub(r'<title>.*?</title>','<title>Блэкаут, серия 1: варианты на готовые планы</title>',a); a=re.sub(r'content="Раскадровка[^"]*"','content="Раскадровка первой серии «Блэкаута»: 36 новых вариантов на готовые планы, рядом с каждым показано, как этот момент выглядит сейчас."',a)
a=re.sub(r'<header>.*</header>','<header><h1>«Блэкаут», серия 1: 36 вариантов на готовые планы</h1><p>Реплики, квартира и вещи те же, меняются камера и свет. Под рисунком видно, как этот момент выглядит в серии сейчас. Номера 41–64 сняты с кадров фильмов, 65–76 придуманы под сценарий.</p><p>Нажмите на рисунок, чтобы открыть крупно. «Беру» собирает список внизу, его можно скопировать и прислать мне.</p></header>',a,flags=re.S)
a=a.replace('</style>','section{padding-top:56px}h2{margin-bottom:18px}.tri{row-gap:40px}a{color:#ffaa5e;text-underline-offset:3px}.was{display:flex;gap:12px;align-items:center;margin:10px 0}.was img{width:64px;height:auto;border-radius:6px;flex:none}.was p{margin:0}</style>')
open(here+'/index.html','w').write(a+out+b.replace('kino49','films1b')); open(here+'/films.md','w').write(md)
# одна страница-файл для показа: крупные рисунки один раз внутри (и карточка, и просмотр берут их)
import base64
if len(sys.argv)<4: sys.exit()  # третий аргумент — папка для страницы одним файлом
P=open(here+'/index.html').read(); uri=lambda im,q:(im.save('/tmp/_u.jpg',quality=q,optimize=True),'data:image/jpeg;base64,'+base64.b64encode(open('/tmp/_u.jpg','rb').read()).decode())[1]
for j in range(N0,N0+36):
    P=P.replace(f'k/{j}_s.jpg',uri(Image.open(f'{here}/k/{j}.jpg').resize((1080,1920),Image.LANCZOS),82)).replace(f'k/{j}_n.jpg',uri(Image.open(f'{here}/k/{j}_n.jpg'),78))
P,c=re.subn(r"'k/'\s*\+\s*([^;,)]+?)\s*\+\s*'\.jpg'",r"document.querySelector('[data-f=\"'+(\1)+'\"] img').src",P); print('замен в просмотре',c,'МБ',round(len(P)/1e6,1)); os.makedirs(sys.argv[3],exist_ok=True); open(sys.argv[3]+'/index.html','w').write(P)
