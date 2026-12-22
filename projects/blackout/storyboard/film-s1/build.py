# страница + films.md: python3 build.py <папка чистовиков A01.jpg…>; листы «фильм → наш»: python3 build.py <папка> <папка кадров фильмов> <куда>
import sys,os,html,re
from PIL import Image,ImageDraw,ImageFont
here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here)
from data import FILMS,G
src=sys.argv[1]; I=[(h,)+x for h,l in G for x in l]; assert len(I)==36
url=lambda k:'https://film-grab.com/'+FILMS[k][1]+'/'
if len(sys.argv)>3:
    F=here+'/../../remotion/public/fonts/Montserrat-VF.ttf'
    def ft(s,w):
        f=ImageFont.truetype(F,s); f.set_variation_by_axes([w]); return f
    for s in range(9):
        im=Image.new('RGB',(4*480+20,1290),(11,22,34)); d=ImageDraw.Draw(im)
        for c in range(4):
            n=s*4+c; h,q,t,_=I[n]; k,m=q.split(); x=20+c*480
            a=Image.open(f'{sys.argv[2]}/{k}_{m}.jpg').convert('RGB'); r=min(460/a.width,320/a.height); a=a.resize((int(a.width*r),int(a.height*r)),Image.LANCZOS); im.paste(a,(x+(460-a.width)//2,350-a.height))
            z=22
            while d.textlength(FILMS[k][0],font=ft(z,600))>456: z-=1
            d.text((x,362),FILMS[k][0],font=ft(z,600),fill='#ffaa5e')
            im.paste(Image.open(f'{src}/A{n+1:02d}.jpg').convert('RGB').resize((460,818),Image.LANCZOS),(x,404)); d.text((x,1234),f'{n+1}. {t}',font=ft(30,800),fill='white')
        im.save(f'{sys.argv[3]}/pary{s+1:02d}.jpg',quality=90)
    sys.exit()
n=0; sec=''; md='# Серия 1: 36 кадров по настоящим кадрам фильмов (FILMGRAB, 2026-12-22)\n\nОбразцы композиции и света; сами кадры фильмов в git и в ролик не кладём. Номер кадра в галерее — с нуля.\n\n'
for i,(h,l) in enumerate(G,1):
    c=''
    for q,t,d in l:
        n+=1; k,m=q.split(); f=f'{n:02d}'; im=Image.open(f'{src}/A{f}.jpg').convert('RGB'); im.save(f'{here}/k/{f}.jpg',quality=88,optimize=True); im.resize((720,1280),Image.LANCZOS).save(f'{here}/k/{f}_s.jpg',quality=82,optimize=True)
        c+=f'<article><button class="pic" type="button" data-f="{f}" aria-label="Открыть крупно: {n}, {html.escape(t)}"><img src="k/{f}_s.jpg" width="720" height="1280" alt="{html.escape(h)}: {html.escape(t)}" loading="{"eager" if i==1 else "lazy"}"></button><h3>{n}. {t}</h3><p>{d}</p><p class="st">Образец: <a href="{url(k)}" target="_blank" rel="noopener">{FILMS[k][0]}</a>, кадр {int(m)+1}</p><button class="take" type="button" data-n="{n}" aria-pressed="false">Беру {n}</button></article>'
        md+=f'- **{n}. {t}** ({h}) — {FILMS[k][0]}, [кадр {m}]({url(k)})\n'
    sec+=f'<section id="m{i}"><h2>{h}</h2><div class="tri">{c}</div></section>\n'
p=open(here+'/../kino49/build.py').read(); p=p[p.index("'''<!DOCTYPE")+3:]; a,b=p.split("'''\n+sec+'''") if "'''\n+sec+'''" in p else p.split("'''+sec+'''"); b=b[:b.rindex("'''")]
a=re.sub(r'<title>.*?</title>','<title>Блэкаут, серия 1: 36 кадров по фильмам</title>',a); a=re.sub(r'content="Раскадровка[^"]*"','content="Раскадровка первой серии мультсериала «Блэкаут»: 36 рисунков, каждый повторяет расстановку и свет настоящего кадра из фильма. Галерея с крупным просмотром и списком выбранного."',a)
a=re.sub(r'<header>.*</header>','<header><h1>«Блэкаут», серия 1: 36 кадров по настоящим фильмам</h1><p>В каждом рисунке расстановка и свет взяты из реального кинокадра, а герои и рисовка наши. Под рисунком ссылка на фильм. В серию пока ничего не вставлено.</p><p>Нажмите на рисунок, чтобы открыть крупно. «Беру» собирает список внизу, его можно скопировать и прислать мне.</p></header>',a,flags=re.S)
a=a.replace('</style>','section{padding-top:56px}h2{margin-bottom:18px}.tri{row-gap:40px}a{color:#ffaa5e;text-underline-offset:3px}</style>')
open(here+'/index.html','w').write(a+sec+b.replace('kino49','films1')); open(here+'/films.md','w').write(md)
