# страница всех выбранных кадров одним файлом + vybor.md: python3 build.py <куда>
import sys,os,re,html,io,base64
from PIL import Image
h=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,h); from data import V,PAIR
R=h+'/../'; tm=lambda s:f'{s//60}:{s%60:02d}'; e=html.escape
MD={}
def name(d,n):
    if d=='kino49':
        return re.search(rf'{n}\. ([^<]+)<',open(R+'kino49/index.html').read()).group(1).strip()
    return re.search(rf'\*\*{n}\. (.*?)\*\*',open(R+d+'/films.md').read()).group(1)
def pic(d,n):
    k=R+d+'/k/'; return k+('k'+n.translate(str.maketrans('АБВ','abc')) if d=='kino49' else n.zfill(2))+'.jpg'
def uri(p):
    b=io.BytesIO(); Image.open(p).convert('RGB').resize((900,1600),Image.LANCZOS).save(b,'JPEG',quality=82,optimize=True); return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
N={s:sum(len(l) for a,_,l in V if a==s) for s in (1,2)}; assert N=={1:16,2:39},N
ids=[(s,n) for s,_,l in V for _,n,_,_ in l]; assert len(set(ids))==55
body='';md='# Всё выбранное автором (2026-12-22): серия 1 — 16, серия 2 — 39\n';prev=0
for s,t,l in V:
    if s!=prev: body+=f'{"</div>" if prev else ""}<div id="s{s}"><h2 class="ser">Серия {s} <span>{N[s]} кадров</span></h2>'; md+=f'\n## Серия {s}\n'; prev=s
    c=''
    for d,n,sec,line in l:
        nm=name(d,n); mm=f', {tm(sec)}' if sec is not None else ''
        same=f'<p class="st">Похож на {PAIR[n]}, оставить один из двух</p>' if s==2 and n in PAIR else ''
        c+=f'<article><button class="pic" type="button" aria-label="Открыть крупно: {n}, {e(nm)}"><img src="{uri(pic(d,n))}" width="900" height="1600" alt="{e(nm)}"></button><h4>{n}. {e(nm)}</h4><p>{e(line)}{mm}</p>{same}<button class="take" type="button" data-s="{s}" data-n="{n}" aria-pressed="false">Ставим {n}</button></article>'
        md+=f'- **{n}. {nm}** — {t}; {line}{mm} (`{d}`)\n'
    body+=f'<section><h3>{t}</h3><div class="grid">{c}</div></section>'
body+='</div>'
css='''@import url("https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;600;700&family=Unbounded:wght@700;800&display=swap");
:root{color-scheme:dark}*{box-sizing:border-box;min-width:0}body{margin:0;background:#0b1622;color:#f3ece2;font:17px/1.5 "Golos Text",system-ui,sans-serif;padding-bottom:110px;overflow-x:clip}
header,#s1,#s2{max-width:1240px;margin:0 auto;padding:48px 20px 0}h1{font:800 clamp(28px,5vw,48px)/1.1 Unbounded,sans-serif;margin:0 0 16px;text-wrap:balance}.ser{font:800 clamp(24px,4vw,38px)/1.2 Unbounded,sans-serif;margin:0;color:#ffaa5e}.ser span{font:600 18px "Golos Text",sans-serif;color:#a9c2cf;margin-left:8px}h3{font:700 21px/1.3 Unbounded,sans-serif;margin:36px 0 14px}h4{font-size:17px;line-height:1.3;margin:12px 0 2px}p{margin:0 0 8px;max-width:62ch}article p{font-size:15px;color:#d5dde2}.st,article .st{color:#ffc48e}
a{color:#ffaa5e;text-underline-offset:3px;margin-right:18px;display:inline-block;padding:10px 0}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:32px 20px}img{display:block;width:100%;height:auto;border-radius:4px;background:#15324a}
button{font:600 16px "Golos Text",sans-serif;color:inherit;cursor:pointer}.pic{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}.take,dialog button,.bar button{min-height:44px;padding:0 16px;border:1.5px solid #6d8fa8;border-radius:6px;background:#0b1622}.take[aria-pressed=true]{background:#ffaa5e;border-color:#ffaa5e;color:#0b1622}:focus-visible{outline:3px solid #ffd4a3;outline-offset:2px}
.bar{position:fixed;inset:auto 0 0;background:#15324a;padding:12px 20px calc(12px + env(safe-area-inset-bottom,0px));display:flex;gap:16px;align-items:center;justify-content:center}.bar output{font-size:15px;overflow-wrap:anywhere}.bar button{flex:none;background:#f3ece2;color:#0b1622;border:0}
dialog{border:0;padding:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#05080d;color:inherit}dialog[open]{display:grid;grid-template-rows:1fr auto}dialog img{width:100%;height:100%;object-fit:contain;background:none;min-height:0}dialog div{display:flex;gap:10px;justify-content:center;align-items:center;padding:10px}
@media(max-width:900px){.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 14px}.take{width:100%;padding:0 6px}}'''
js='''const $=i=>document.getElementById(i),P=[...document.querySelectorAll('.pic')],T=[...document.querySelectorAll('.take')],K='blackout-vybor';let c=0,s=new Set();try{s=new Set(JSON.parse(localStorage.getItem(K)||'[]'))}catch(e){}
const id=b=>b.dataset.s+':'+b.dataset.n,text=()=>['1','2'].map(q=>{const a=T.filter(b=>b.dataset.s===q&&s.has(id(b))).map(b=>b.dataset.n);return a.length?'серия '+q+': '+a.join(', '):''}).filter(Boolean).join('; ');
const draw=()=>{T.forEach(b=>b.setAttribute('aria-pressed',s.has(id(b))));$('out').textContent=text()?'Ставим: '+text():'Пока ничего не отмечено'};
T.forEach(b=>b.onclick=()=>{s.has(id(b))?s.delete(id(b)):s.add(id(b));try{localStorage.setItem(K,JSON.stringify([...s]))}catch(e){}draw()});
const show=i=>{c=(i+P.length)%P.length;const m=P[c].querySelector('img'),a=P[c].closest('article');$('im').src=m.src;$('im').alt=m.alt;$('nm').textContent=a.querySelector('.take').dataset.n;if(!$('big').open)$('big').showModal()};
P.forEach((b,i)=>b.onclick=()=>show(i));$('prev').onclick=()=>show(c-1);$('next').onclick=()=>show(c+1);$('close').onclick=()=>$('big').close();$('big').onkeydown=e=>{if(e.key==='ArrowLeft')show(c-1);if(e.key==='ArrowRight')show(c+1)};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(text());$('copy').textContent='Скопировано'}catch(e){$('copy').textContent='Не вышло'}setTimeout(()=>$('copy').textContent='Скопировать',1600)};draw()'''
P=f'''<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Блэкаут: все выбранные кадры</title><meta name="claude:search" content="Все кадры раскадровки «Блэкаута», которые выбрал автор: серия 1 и серия 2, по сценам."><style>{css}</style></head><body><header><h1>«Блэкаут»: все выбранные кадры</h1><p>Всё, что вы отметили, по ходу серий. Нажмите на рисунок, чтобы открыть крупно. Кнопка «Ставим» собирает список того, что пойдёт в серию, его можно скопировать и прислать мне.</p><nav><a href="#s1">Серия 1, {N[1]} кадров</a><a href="#s2">Серия 2, {N[2]} кадров</a></nav></header>{body}<div class="bar"><output id="out"></output><button id="copy" type="button">Скопировать</button></div><dialog id="big" aria-label="Крупный просмотр"><img id="im" alt=""><div><button id="prev" type="button">Назад</button><b id="nm"></b><button id="next" type="button">Дальше</button><button id="close" type="button">Закрыть</button></div></dialog><script>{{{js}}}</script></body></html>'''
open(sys.argv[1]+'/index.html','w').write(P); open(h+'/vybor.md','w').write(md); print(round(len(P)/1e6,1),'МБ')
