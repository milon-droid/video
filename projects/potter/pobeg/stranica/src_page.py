"""python3 src_page.py <scratch> → index.html, f/*.jpg, m/*.mp3 (m/ не в git)"""
import sys,os,json,html,subprocess
from concurrent.futures import ThreadPoolExecutor as T
from PIL import Image,ImageDraw,ImageChops,ImageOps
from dannye import *
S=sys.argv[1]; A=S+'/ar'; F=S+'/web/ser/f/'; H=os.path.dirname(os.path.abspath(__file__)); P=H+'/../assets/'
os.makedirs(H+'/f',exist_ok=True); os.makedirs(H+'/m',exist_ok=True)
e=html.escape
hp='Harry-Potter-'
PUT={'s1-01':F+'01-harry-cupboard-under-the-stairs.jpg','s1-02':F+'02-petunia-vernon-dudley-zoo.jpg','s1-04':F+'04-harry-lightning-scar.jpg','s1-05':F+'05-petunia-cutting-harry-hair.jpg','s1-06':F+'06-dudley-birthday-presents.jpg','s1-08':F+'08-hogwarts-letters-privet-drive.jpg','s1-10':F+'10-dumbledore-privet-drive-night.jpg','letter':P+'kadry/tr1-06-hogwarts-letter-cupboard.jpg','tr103':P+'kadry/tr1-03-dudley-dursley-school.jpg',
'hagdat':F+'DAT_101_091125_AM_0069_R.jpg','haggr':F+'hagrid-gringotts-crop.jpg','hagbts':F+'hbo-finding-harry-bts-hagrid-hogsmeade-station-lantern-web-landscape.jpg','owl1':F+'12-great-hall-owl-post-daylight.jpg','hed':F+'hbo-harry-hedwig-hagrids-hut.jpg','owl2':F+'hbo-s1-bts-creatures-owl.jpg','tv03':P+'kadry/tv-03-hogwarts-castle-great-hall-aerial.jpg','tv04':P+'kadry/tv-04-hogwarts-castle-night.jpg','tv05':P+'kadry/tv-05-hogwarts-express-5977-hogsmeade-night.jpg',
'rv1':F+hp+'The-Railview-Hotel-01.webp','rv2':F+hp+'The-Railview-Hotel-02.webp','cc1':F+hp+'Cadgwith-Cove-01.webp','cc2':F+hp+'Cadgwith-Cove-02.webp','lw1':F+hp+'Little-Whinging-01.webp','lw2':F+hp+'Little-Whinging-02.webp',**{f'lh{i}':F+hp+f'Lighthouse-0{i}.webp' for i in(1,2,3)},**{f'pd0{i}':F+hp+f'Privet-Drive-0{i}.webp' for i in range(1,6)},
'arh1':A+'/pg/arh1.jpg','arh2':A+'/pg/arh2.jpg','tam':A+'/pg/tam.jpg','feu':A+'/pg/feu.jpg','hk':A+'/t_hk.jpg','rnli44':A+'/pg/rx-044.jpg','rnli48':A+'/pg/rx-048.jpg','cross_m':A+'/pg/crossing.jpg','char_m':A+'/pg/char.jpg','bray_m':A+'/pg/bray.jpg','braz_m':A+'/pg/braz2.jpg'}
# маркер по строкам: доли x0,y0,x1,y1 страницы
MARK={'cross_m':[(.07,.202,.92,.233),(.07,.333,.92,.358)],'char_m':[(.04,.183,.75,.292)],'bray_m':[(.13,.692,.92,.80)],'braz_m':[(.16,.31,.89,.402)]}
def src(k):
    if k in PUT: return PUT[k]
    for c in (f'{P}arhiv/{k}.jpg',f'{A}/im/{k}',f'{A}/mod2/{k}.jpg',f'{A}/mod/{k}.jpg'):
        if os.path.exists(c): return c
    raise SystemExit('нет картинки '+k)
SZ={}
def kart(k,w=1100):
    o=f'{H}/f/{k}.jpg'
    if not os.path.exists(o):
        m=ImageOps.exif_transpose(Image.open(src(k))).convert('RGB')
        if k in MARK:
            q=Image.new('RGB',m.size,'white'); d=ImageDraw.Draw(q)
            for a,b,c,z in MARK[k]: d.rectangle([a*m.width,b*m.height,c*m.width,z*m.height],fill=(255,214,214))
            m=ImageChops.multiply(m,q)
        m.thumbnail((w,1500)); m.save(o,quality=80,optimize=True,progressive=True)
    SZ[k]=Image.open(o).size
MD={r[0]:r for f in('mod.json','mod2.json') for r in json.load(open(f'{A}/{f}')) if len(r)>4}
def mod(k): return MD[k] if os.path.basename(os.path.dirname(src(k)))!='mod2' else [r for r in json.load(open(A+'/mod2.json')) if r[0]==k][0]
AV={k:mod(k) for _,L in MO for k in L}
ks={k for x in OT for k in x[6]}|{x[6] for x in DO}|{x[0] for _,L in AR+KA for x in L}|set(AV)|{'lh3'}
list(map(kart,sorted(ks)))
def zv(f,o,ss):
    if not os.path.exists(o): subprocess.run(['ffmpeg','-v','error','-y','-ss',str(ss),'-t','60','-i',f,'-af','afade=t=in:d=0.4,afade=t=out:st=57:d=3,loudnorm=I=-16','-ar','44100','-ac','2','-b:a','112k','-map_metadata','-1','-vn',o],check=True)
with T(4) as t:
    list(t.map(lambda a:zv(*a),[(f'{A}/mus/{x[0]}.mp3',f'{H}/m/{x[0]}.mp3',x[4]) for x in MU]+[(f'{P}mus/{x[0]}.mp3',f'{H}/m/{x[0]}.mp3',5) for x in SEI]))
def im(k,alt): w,h=SZ[k]; return f'<button class="i" data-big="f/{k}.jpg" aria-label="Открыть крупно: {e(alt)}"><img src="f/{k}.jpg" width="{w}" height="{h}" alt="{e(alt)}" loading="lazy" decoding="async"></button>'
def beru(n,t): return f'<button class="b" data-n="{n}" data-t="{e(t)}" aria-pressed="false">Беру {n}</button>'
def li(u): return f'<a href="{e(u)}" target="_blank" rel="noopener">Источник</a>' if u else ''
DV=dict(r='Слова Роулинг',k='Книга, официальный мир',d='Документ',l='Легенда',p='Моя параллель')
st=lambda s:'<span class="st">Советую</span>' if s else ''
o1=''.join(f'<article class="o k{"" if im_ else " bez"}" data-v="{v}" data-s="{s}">{"<div class=pics>"+"".join(im(k,t) for k in im_)+"</div>" if im_ else ""}<div><p class="m"><b>{n}</b> <span class="v {v}">{DV[v]}</span> {st(s)}</p><h3>{e(t)}</h3><p>{e(x)}</p><p class="kuda"><b>Куда:</b> {e(ku)}</p><p class="act">{beru(n,t)} {li(u)}</p></div></article>' for n,v,t,x,ku,u,im_,s in OT)
o2=''.join(f'<article class="d k" data-s="{s}">{im(k,t)}<p class="m"><b>{n}</b> {e(v)} {st(s)}</p><h3>{e(t)}</h3><p>{e(x)}</p>{f"<blockquote>{e(c)}</blockquote>" if c else ""}<p class="act">{beru(n,t)} {li(u)}</p></article>' for n,v,t,x,c,u,k,s in DO)
def setka(G,L):
    n=0;r=''
    for g,X in G:
        r+=f'<h3 class="gr">{e(g)}</h3><div class="g">'
        for x in X:
            n+=1; k,t,*z=x; z=[q for q in z if q]; r+=f'<figure class="k" data-s="0">{im(k,t)}<figcaption><b>{L}{n}</b> {e(t)}{"<small>"+e(", ".join(z))+"</small>" if z else ""}</figcaption>{beru(L+str(n),t)}</figure>'
        r+='</div>'
    return r
import base64,io
def imm(k,alt):                                     # модели — маленькие, прямо в странице
    m=Image.open(f'{H}/f/{k}.jpg'); m.thumbnail((520,400)); b=io.BytesIO(); m.save(b,'JPEG',quality=76); u='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
    return f'<button class="i" aria-label="Открыть крупно: {e(alt)}"><img src="{u}" width="{m.width}" height="{m.height}" alt="{e(alt)}"></button>'
o3=setka(AR,'А'); o4=setka(KA,'К')
o5='';n=0
for g,X in MO:
    o5+=f'<h3 class="gr">{e(g)}</h3><div class="g mo">'
    for k in X:
        n+=1;_,uid,nm,au,lc,fc=AV[k];t=RU[k.split('_')[0]]
        o5+=f'<figure class="k" data-s="0">{imm(k,t)}<figcaption><b>М{n}</b> {t}<small>{e(au)}, {"CC0" if "CC0" in lc else "CC BY"} · <a href="https://sketchfab.com/3d-models/{uid}" target="_blank" rel="noopener">покрутить</a></small></figcaption>{beru(f"М{n}",t+", "+nm)}</figure>'
    o5+='</div>'
au=lambda f:f'<audio controls preload="none" src="m/{f}.mp3"></audio>'
o6=''.join(f'<li class="k" data-s="{s}"><div><p class="m"><b>Т{i}</b> {st(s)}</p><h3>{e(t)}</h3><small>{e(a)}, CC BY 4.0</small></div><p>{e(x)}</p>{au(f)}{beru(f"Т{i}",t)}</li>' for i,(f,t,a,x,_,s) in enumerate(MU,1))
o7=''.join(f'<li><div><h3>{e(f.replace("_"," "))}</h3></div><p>{e(x)}</p>{au(f)}</li>' for f,x in SEI)
o8=''.join(f'<li class="k"><div><p class="m"><b>Г{i}</b></p><h3>{e(t)}</h3><small>{e(a)}</small></div><p>{e(x)}</p>{beru(f"Г{i}",t)}</li>' for i,(t,a,x) in enumerate(GP,1))
nA=sum(len(x) for _,x in AR);nK=sum(len(x) for _,x in KA)
T_=open(H+'/shablon.html').read()
for a,b in dict(O1=o1,O2=o2,O3=o3,O4=o4,O5=o5,O6=o6,O7=o7,O8=o8,N1=len(OT),N2=len(DO),N3=nA,N4=nK,N5=n,N6=len(MU)+len(GP)).items(): T_=T_.replace('{{'+a+'}}',str(b))
open(H+'/index.html','w').write(T_); print(len(OT),len(DO),nA,nK,n,len(MU),len(T_)//1024,'КБ')
