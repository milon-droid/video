# Страница «примеры и замены». python3 stranica.py <куда>
import os,sys,re,shutil,subprocess,html; from PIL import Image; from dan import T,Z
O=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); N='/tmp/claude-0/s/539531042971/scratchpad/N/e/'; os.makedirs(O,exist_ok=True); K10=H+'/../lib10/k/'; A=H+'/../../assets/vo/'
s=open(H+'/../lib7/index.html').read(); head=s[:s.index('<body>')]; js=s[s.index('<script>{'):]; tail=s[s.rindex('<section',0,s.index('id="note"')):s.index('<script>{')]
head=head.replace('Блэкаут: что умеют библиотеки','Блэкаут: примеры и замены').replace(re.search(r'content="(Пробы[^"]*)"',head)[1],'Примеры 28 инструментов для сериала «Блэкаут» по восемь на каждый и 11 замен парами «сейчас» и «если заменить». Тёмная страница с картинками, звуками и короткими роликами, автор отмечает «Берём» или «Нет» и копирует ответ.')
head=head.replace('</style>','''.t{padding:34px 0;border-top:1px solid #2b4a62}.t[hidden]{display:none}.t h3{font:700 24px/1.2 Unbounded,sans-serif;margin:0 0 8px}.t h4{font-size:16px;margin:24px 0 8px}.vd{font-weight:600}.vd b{color:#ffaa5e}.vd.n b{color:#a9bccb}
.ex{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px 14px;margin-top:18px}.ex figure,.pr figure{margin:0}.ex figcaption{font-size:15px;line-height:1.35;margin-top:6px}.ex.au{grid-template-columns:repeat(2,minmax(0,1fr))}.ex.au figcaption,.pr.a figcaption{margin:0 0 6px}audio{width:100%;height:44px;display:block}
.pr{display:grid;grid-template-columns:repeat(2,minmax(0,360px));gap:14px;margin-top:18px}.pr figcaption{font-weight:600}.pr video{aspect-ratio:9/16;height:auto}ul.m{columns:3;column-gap:32px;margin:0;padding-left:18px;font-size:16px;color:#dbe4ea}ul.m li{break-inside:avoid;margin-bottom:5px}.t article{margin:0}
.fl{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 6px}.to{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px 24px;margin-top:16px}.to a{padding:9px 0;text-decoration:none;border-bottom:1px solid #2b4a62}.to a:hover{color:#ffaa5e}
@media(max-width:900px){.to{grid-template-columns:repeat(2,minmax(0,1fr))}ul.m{columns:2}.ex{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:560px){ul.m{columns:1}.ex.au{grid-template-columns:minmax(0,1fr)}.pr.a{grid-template-columns:minmax(0,1fr)}}</style>''')
js=js.replace("'blackout-lib7'","'blackout-primery'").replace('m.width>m.height','m.naturalWidth>m.naturalHeight').replace('<script>{',"<script>{const fb=document.querySelectorAll('[data-f]'),ro=document.querySelectorAll('.t');fb.forEach(b=>b.onclick=()=>{fb.forEach(x=>x.setAttribute('aria-pressed',x===b));let c=0;ro.forEach(r=>{r.hidden=b.dataset.f!=='all'&&r.dataset.s!==b.dataset.f;c+=!r.hidden});document.getElementById('cnt').textContent='Показано: '+c});document.addEventListener('play',e=>document.querySelectorAll('audio,video').forEach(m=>m!==e.target&&m.pause()),true);",1)
e=html.escape; I=lambda n: re.sub('[^a-z0-9]','',n.lower()); V={'k':0}
def jpg(src,dst,w,q=82): a=Image.open(src).convert('RGB'); a=a if a.width<=w else a.resize((w,round(a.height*w/a.width)),Image.LANCZOS); a.save(f'{O}/{dst}.jpg',quality=q,optimize=True); return a.size
def mp3(src,dst): subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-af','loudnorm=I=-18:TP=-2','-ar','44100','-b:a','128k',f'{O}/{dst}.mp3'],check=True)
im=lambda f,al,wh: f'<img src="{f}.jpg" alt="{e(al)}" loading="lazy" width="{wh[0]}" height="{wh[1]}">'
Q=lambda n:f'<div class="row"><button type="button" data-n="{e(n)}" data-v="да" aria-pressed="false">Берём</button><button type="button" data-n="{e(n)}" data-v="нет" aria-pressed="false">Нет</button></div>'
UL=lambda s:'<ul class="m">'+''.join(f'<li>{e(x)}</li>' for x in s.split('|'))+'</ul>'
W={'к':'Советую взять','м':'Для одной-двух сцен','н':'Можно обойтись'}; C=dict.fromkeys(W,0); body=''; toc=[]
AU={'tone':['mp3','mp3']+['wav']*6,'demucs':['wav']*8}
for g,L in T:
    for nm,f,v,do,zach,cap,lst in L:
        C[v]+=1; toc.append((nm,I(nm))); cap=cap.split('|')
        if f in AU:
            ex='<div class="ex au">'
            for i,c in enumerate(cap): mp3(f'{N}z/{f}-{i+1}.{AU[f][i]}',f'{f}-{i+1}'); ex+=f'<figure><figcaption>{e(c)}</figcaption><audio controls preload="none" src="{f}-{i+1}.mp3" aria-label="{e(c)}"></audio></figure>'
        else:
            ex='<div class="ex">'
            for i,c in enumerate(cap): z=jpg(f'{N}o/{f}-{i+1}.jpg',f'{f}-{i+1}',480); ex+=f'<figure>{im(f"{f}-{i+1}",c,z)}<figcaption>{e(c)}</figcaption></figure>'
        body+=f'<div class="t" id="{I(nm)}" data-s="{v}"><article><h3>{nm}</h3><p>{e(do)}</p><p class="vd {"n" if v=="н" else ""}"><b>{W[v]}.</b> {e(zach)}</p>{ex}</div><h4>Что умеет</h4>{UL(lst)}{Q(nm)}</article></div>'
P=N+'z2/'; R={'к':'Советую поставить','м':'Можно, но не везде','н':'Оставить как есть'}; zb=''; tz=[]
subprocess.run([sys.executable,'-c',f"from PIL import Image as I;a=I.open('{P}fr57.png').convert('RGB');a.save('{P}pd-a.jpg',quality=90);b=I.open('{P}pk.jpg').convert('RGB');b.save('{P}pd-b.jpg',quality=90)"],check=True)
S={'qw-a':A+'lift500/qwen/sm2.wav','qw-b':A+'lift500/kokoro/sm2.wav','mp-b':K10+'dvizhenie.mp4'}
for nm,kd,now,pr,v,vy,pl,mi,lst in Z:
    tz.append((kd,nm,v)); h=''
    for t,a,b,ca,cb in pr:
        h+=f'<div class="pr {t}">'
        for f,c in ((a,ca),(b,cb)):
            if t=='i': z=jpg(P+f+'.jpg',f,720,84); m=im(f,c,z)
            elif t=='a': mp3(S.get(f,P+f+'.wav'),f); m=f'<audio controls preload="none" src="{f}.mp3" aria-label="{e(c)}"></audio>'
            else:
                src=S.get(f,P+f+'.mp4'); shutil.copy(src,f'{O}/{f}.mp4'); subprocess.run(['ffmpeg','-v','error','-y','-ss','1','-i',src,'-frames:v','1','-q:v','4',f'{O}/{f}-p.jpg'],check=True); z=Image.open(f'{O}/{f}-p.jpg').size; m=f'<video controls playsinline preload="none" poster="{f}-p.jpg" src="{f}.mp4" style="aspect-ratio:{z[0]}/{z[1]}" aria-label="{e(c)}"></video>'
            h+=f'<figure>{"" if t!="a" else f"<figcaption>{e(c)}</figcaption>"}{m}{"" if t=="a" else f"<figcaption>{e(c)}</figcaption>"}</figure>'
        h+='</div>'
    zb+=f'<div class="t0 t1" id="z-{I(nm)}"><article><h3>{kd}: {nm}</h3><p>{e(now)}</p>{h}<p class="vd {"n" if v=="н" else ""}" style="margin-top:16px"><b>{e(vy)}</b></p><p>{e(pl)} {e(mi)}</p><h4>Что умеет {nm}</h4>{UL(lst)}{Q("замена "+nm)}</article></div>'
zb=zb.replace('class="t0 t1"','class="z"'); head=head.replace('.t{padding','.z{padding:34px 0;border-top:1px solid #7fa3bd66}.z h3{font:700 24px/1.2 Unbounded,sans-serif;margin:0 0 8px}.z h4{font-size:16px;margin:24px 0 8px}.z article{margin:0}.t{padding')
o='<body><header><h1>Примеры и замены</h1><p>Сверху 11 инструментов: что стоит в серии 2 сейчас и что будет, если заменить. Ниже 28 инструментов под отдельные сцены, по восемь примеров на каждый. Картинку можно открыть крупно.</p><nav><a href="#zam">11 замен</a><a href="#prim">28 инструментов</a><a href="#slabo">Что слабо</a></nav></header>'
o+='<section id="zam" class="alt"><h2>Сейчас и если заменить</h2><p>Пары сделаны на материале серии 2. Исключения: MediaPipe показан на чужом видео, переход FFmpeg ведёт на фон новой арки. Сама серия не изменена.</p><div class="to">'+''.join(f'<a href="#z-{I(n)}">{k}: {n}</a>' for k,n,_ in tz)+f'</div><div style="margin-top:28px">{zb}</div></section>'
o+='<section id="prim"><h2>28 инструментов под сцены</h2><div class="to">'+''.join(f'<a href="#{i}">{n}</a>' for n,i in toc)+'</div><div class="fl"><button type="button" data-f="all" aria-pressed="true">Все 28</button>'+''.join(f'<button type="button" data-f="{k}" aria-pressed="false">{w}: {C[k]}</button>' for k,w in W.items())+f'</div><p id="cnt" role="status">Показано: 28</p>{body}</section>'
o+='<section id="slabo" class="alt"><h2>Что слабо</h2><p>Списки возможностей составлены по описаниям инструментов. Проверено только то, что видно в примерах и парах.</p><p>rembg испортил волосы на рисованном лице. Брак оставлен на странице, чтобы его было видно.</p><p>Примеры показаны одним кадром. Как это движется, я проверю на тех, что ты выберешь.</p><p>В туннеле и подъезде из Blender нет героев: показан только фон.</p></section>'
o+='<section><p>Карта и дома: © OpenStreetMap contributors. Снимки и фото с Земли и космоса: NASA. Высоты: Terrain Tiles. Маршруты: OSRM. Актриса в пробе движения: «Tears of Steel», (CC) Blender Foundation, mango.blender.org, CC BY 3.0. Музыка в Demucs: Kevin MacLeod, «Hitman», incompetech.com, CC BY.</p></section>'
import base64,json
tail=tail.replace('Например: 2.1 взять, но огонь ниже','Например: Rhubarb взять, но зубы мягче')
MT={'jpg':'image/jpeg','mp3':'audio/mpeg','mp4':'video/mp4'}; page=head+o+tail
def pack(m):  # медиа каждого инструмента в свой файл, грузится при подходе к блоку
    i,b=m[1],m[0]; f=sorted(set(re.findall(r'(?:src|poster)="([a-z0-9-]+[.](?:jpg|mp3|mp4))"',b))); json.dump({x:f"data:{MT[x[-3:]]};base64,"+base64.b64encode(open(O+'/'+x,'rb').read()).decode() for x in f},open(f'{O}/p-{i}.json','w'),indent=0); [os.remove(O+'/'+x) for x in f]
    return re.sub(r' (src|poster)="([a-z0-9-]+[.](?:jpg|mp3|mp4))"',r' data-\1="\2"',b).replace(f'id="{i}"',f'id="{i}" data-p="p-{i}.json"',1)
page=re.sub(r'<div class="[tz]" id="([a-z0-9-]+)".*?</article></div>',pack,page,flags=re.S)
js=js.replace('<script>{',"<script>{const load=async el=>{const u=el.dataset.p;if(!u)return;delete el.dataset.p;try{const d=await(await fetch(u)).json();for(const k of['src','poster'])el.querySelectorAll('[data-'+k+']').forEach(m=>{m[k]=d[m.dataset[k]]})}catch{el.dataset.p=u}};window.load1=load;const eye=new IntersectionObserver(L=>L.forEach(x=>x.isIntersecting&&load(x.target)),{rootMargin:'1200px'});document.querySelectorAll('[data-p]').forEach(x=>eye.observe(x));",1)
open(O+'/index.html','w').write(page+js); print(C,len(os.listdir(O)),sum(os.path.getsize(O+'/'+f) for f in os.listdir(O))//1024,'КБ')
