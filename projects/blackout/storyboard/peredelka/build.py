# python3 build.py <чистовики> <папка листов> <папка страницы одним файлом>
import sys,os,html,re,base64
from PIL import Image,ImageDraw,ImageFont
here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here)
from data import S1,S2,ASIS
src,out,pg=sys.argv[1:4]; os.makedirs(out,exist_ok=True); os.makedirs(pg,exist_ok=True); F=here+'/../../remotion/public/fonts/Montserrat-VF.ttf'
def ft(s,w): f=ImageFont.truetype(F,s); f.set_variation_by_axes([w]); return f
def wrap(d,s,w,f):
    o=[];c=''
    for q in s.split():
        if d.textlength((c+' '+q).strip(),font=f)>w: o.append(c);c=q
        else: c=(c+' '+q).strip()
    return o+[c]
old=lambda r:Image.open(f'{here}/../{r[0]}/k/{r[1]}.jpg').convert('RGB')
L=[(1,x) for x in S1]+[(2,x) for x in S2]
for s in range(0,len(L),3):
    im=Image.new('RGB',(2060,1290),'#0b1622');d=ImageDraw.Draw(im)
    for c,(ep,(n,j,r,t,line,what,where)) in enumerate(L[s:s+3]):
        x=20+c*685; d.text((x,14),f'{n}. {t}',font=ft(32,800),fill='white'); im.paste(Image.open(f'{src}/{j}.jpg').convert('RGB').resize((450,800),Image.LANCZOS),(x+200,66)); im.paste(old(r).resize((184,327),Image.LANCZOS),(x,96)); d.text((x,66),'было',font=ft(21,700),fill='#aab8c8'); y=880
        f=ft(21,700)
        for q in wrap(d,line,640,ft(24,800)): d.text((x,y),q,font=ft(24,800),fill='#ffd28a'); y+=31
        y+=4
        for q in wrap(d,what,640,ft(22,600)): d.text((x,y),q,font=ft(22,600),fill='#e4ebf3'); y+=29
        y+=8
        for q in wrap(d,f'Серия {ep}, '+where,640,f): d.text((x,y),q,font=f,fill='#8fe0b0'); y+=28
    im.crop((0,0,20+685*len(L[s:s+3]),1200)).save(f'{out}/peredelka{s//3+1:02d}.jpg',quality=90)
md='# Переделка кадров по разбору 2026-12-23\n\n'; sec=''
def put(im,k): im.save(f'{here}/k/{k}.jpg',quality=88,optimize=True); im.resize((720,1280),Image.LANCZOS).save(f'{here}/k/{k}_s.jpg',quality=80,optimize=True)
def pic(k,n,t,i,small=''): return f'<button class="pic{small}" type="button" data-f="{k}" aria-label="Открыть крупно: {n}, {html.escape(t)}"><img src="k/{k}_s.jpg" width="720" height="1280" alt="{html.escape(n+". "+t)}" loading="{"eager" if i<3 else "lazy"}"></button>'
for ep,H,l in((1,'Серия 1: переделано',S1),(2,'Серия 2: переделано',S2)):
    c=''; md+=f'## {H}\n'
    for i,(n,j,r,t,line,what,where) in enumerate(l):
        put(Image.open(f'{src}/{j}.jpg').convert('RGB'),j); o=old(r); b=r[0]+'_'+r[1]; o.resize((360,640),Image.LANCZOS).save(f'{here}/k/{b}_b.jpg',quality=80,optimize=True)
        c+=f'<article>{pic(j,n,t,i if ep==1 else 9)}<h3>{n}. {t}</h3><p class="ln">{line}</p><div class="was"><img src="k/{b}_b.jpg" width="360" height="640" alt="Было: {html.escape(t)}" loading="lazy"><p>{what}</p></div><p class="st">Куда: {where}</p><button class="take" type="button" data-n="{n}" aria-pressed="false">Беру {n}</button></article>'; md+=f'- **{n}. {t}** (`{j}`) — {what} Куда: {where}\n'
    sec+=f'<section id="s{ep}"><h2>{H}</h2><div class="tri">{c}</div></section>\n'
c='';md+='## Ставим как есть\n'
for n,r,w,t in ASIS:
    k='a_'+r[0]+'_'+r[1]; put(old(r),k); c+=f'<article>{pic(k,n,t,9)}<h3>{n}. {w}</h3><p>{t}</p></article>'.replace('class="pic"','class="pic" data-l="'+n+'"'); md+=f'- **{n}** — {w}. {t}\n'
sec+=f'<section id="s3"><h2>Ставим как есть</h2><div class="tri four">{c}</div></section>\n'
p=open(here+'/../kino49/build.py').read();p=p[p.index("'''<!DOCTYPE")+3:];a,b=p.split("'''+sec+'''") if "'''+sec+'''" in p else p.split("'''\n+sec+'''");b=b[:b.rindex("'''")]
a=re.sub(r'<title>.*?</title>','<title>Блэкаут: кадры, переделанные по разбору</title>',a);a=re.sub(r'content="Раскадровка[^"]*"','content="Кадры «Блэкаута», переделанные по разбору автора: было, стало и секунда, куда встаёт."',a)
a=re.sub(r'<header>.*</header>','<header><h1>«Блэкаут»: кадры после разбора</h1><p>Под каждым рисунком: как было, что изменилось и на какую секунду он встаёт. Новый кадр всегда заменяет часть старого, длина серий прежняя. В серии пока ничего не вставлено.</p><p>Нажмите на рисунок, чтобы открыть крупно. «Беру» собирает список внизу, его можно скопировать и прислать мне. Для 119 есть три идеи, нужна одна.</p></header>',a,flags=re.S)
a=a.replace('</style>','section{padding-top:56px}h2{margin-bottom:18px}.tri{row-gap:44px}.ln{color:#ffd28a;font-weight:600}.was{display:grid;grid-template-columns:84px 1fr;gap:12px;align-items:start;margin:6px 0 10px}.was img{border-radius:6px;opacity:.85}.was p{margin:0}.st{color:#8fe0b0}.four{grid-template-columns:repeat(4,minmax(0,1fr))}</style>')
b=b.replace('kino49','peredelka').replace("a.querySelector('.take').dataset.n","(a.querySelector('.take')?.dataset.n||P[c].dataset.l)")
P=a+sec+b; open(here+'/index.html','w').write(P);open(here+'/peredelka.md','w').write(md)
u=lambda f:'data:image/jpeg;base64,'+base64.b64encode(open(f'{here}/{f}','rb').read()).decode()
P=re.sub(r'src="(k/[^"]+)"',lambda m:f'src="{u(m[1])}"',P);P,q=re.subn(r"'k/'\s*\+\s*([^;,)]+?)\s*\+\s*'\.jpg'",r"document.querySelector('[data-f=\"'+(\1)+'\"] img').src",P);open(pg+'/index.html','w').write(P);print('замен',q,'МБ',round(len(P)/1e6,1),len(L),len(ASIS))
