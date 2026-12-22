# страница-галерея: python3 build.py <папка с чистовиками K1A.jpg…>
import sys,os,html
from PIL import Image
here=os.path.dirname(os.path.abspath(__file__)); src=sys.argv[1]
M=[("Стук в дверь","Открывать или нет",[("Глаз в глазке","Очень крупно: в зрачке Диаса отражается тот, кто стучит."),("С пола","Лица не видно. Только полоса света под дверью и тень двух ног."),("Разрез стены","Видим обе стороны сразу: ребята замерли, Нурсултан стучит.")]),
("Нурсултан вошёл","Кто он такой",[("Огромная тень","Сам маленький, а тень на всю стену. Страшно, хотя он ничего не делает."),("Из сумки","Камера лежит внутри сумки, все четверо заглядывают сверху."),("Коридор","Ровная симметрия, силуэт в дверях, тень тянется к нам.")]),
("Метро","Торможение, свет гаснет",[("Окна снаружи","Поезд проносится мимо. В одном окне ещё свет, в соседнем уже темно."),("Все на петлях","Кадр завален набок, людей бросает вперёд."),("Вагон гаснет","Темнота идёт на нас, свет остался только в конце вагона.")]),
("Тоннель","Пешком по рельсам",[("Свет в конце","Чёрные силуэты, круг света, длинные тени по шпалам."),("У рельса","Камера лежит на земле, ноги проходят мимо, фонари расплылись."),("Один обернулся","Все смотрят в телефоны, а Нурсултан прямо на нас.")]),
("Кухня, он врёт","Рассказ не сходится",[("В стекле часов","Он отражается в циферблате. Время его и выдаёт."),("Стол сверху","Лиц нет, говорят только руки над картой."),("Два лица в одном","Половина Алихана, половина Нурсултана: верю и не верю.")]),
("Лестница","Спуск с фонарями",[("Колодец сверху","Пролёты закручиваются вниз, четыре огонька на перилах."),("Только тени","Самих ребят нет в кадре, по стене идут четыре тени."),("Сквозь прутья","Смотрим снизу через перила, как через решётку.")]),
("Улица Абая","Всё встало",[("Из машины","Ребята в свете фар, мы на месте водителя."),("С высоты","Пробка, зебра и четыре маленькие фигурки с длинными тенями."),("Лес телефонов","Все подняли телефоны, и на каждом одно и то же.")]),
("Автобус","«Нет связи!»",[("Окно в дождь","Красный салон снаружи, в стекле отражаются ребята."),("Глазами валидатора","Мы внутри аппарата. Надпись видна задом наперёд."),("Зеркало водителя","Вверху ругань в салоне, внизу за стеклом ждут ребята.")]),
("Другие города","Астана и Шымкент",[("Астана: ботинки над городом","Смотрим вниз с люльки, внизу кварталами гаснет свет."),("Астана: луна в стекле","Огромный фасад и две крошечные фигурки."),("Шымкент: со сцены","Певец спиной, зал светит ему телефонами.")]),
("Девочка","Одна на перекрёстке",[("Между взрослыми","Камера на её высоте, взрослые видны только до пояса."),("В луже","Лицо видим только в отражении."),("Пустой перекрёсток","Она крошечная, вокруг темнота и один луч.")]),
("КамАЗ","Свет в лицо",[("Фары в глазу","Грузовика рядом нет, он только в зрачке."),("Тени на зебре","Пять теней тянутся к нам от света фар."),("Девочка и фары","Она спиной, грузовик вдали, между ними пустая дорога.")])]
best={"1B","2B","3C","4A","5A","6A","7A","8B","9A","10A","11B"}
sec=''; sizes=[]
for i,(h,q,v) in enumerate(M,1):
    c=''
    for l,L,(n,d) in zip("ABC","АБВ",v):
        f=f'k{i}{l.lower()}'; im=Image.open(f'{src}/K{i}{l}.jpg').convert('RGB'); im.save(f'{here}/k/{f}.jpg',quality=90,optimize=True); im.resize((720,1280),Image.LANCZOS).save(f'{here}/k/{f}_s.jpg',quality=84,optimize=True)
        c+=f'<article><button class="pic" type="button" data-f="{f}" aria-label="Открыть крупно: {i}{L}, {n}"><img src="k/{f}_s.jpg" width="720" height="1280" alt="{html.escape(h)}: {html.escape(n)}" loading="{"eager" if i==1 else "lazy"}"></button><h3>{i}{L}. {n}</h3><p>{d}</p>{"<p class=st>мой выбор</p>" if f"{i}{l}" in best else ""}<button class="take" type="button" data-n="{i}{L}" aria-pressed="false">Беру {i}{L}</button></article>'
    sec+=f'<section id="m{i}"><h2>{i}. {h}</h2><p class="q">{q}</p><div class="tri">{c}</div></section>\n'
open(f'{here}/index.html','w').write('''<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Блэкаут: кадры как в кино</title>
<meta name="claude:search" content="Раскадровка второй серии мультсериала «Блэкаут»: 33 рисунка, 11 моментов, по три варианта кадра на выбор. Галерея с крупным просмотром и списком выбранного.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;600;700&family=Unbounded:wght@700;800&display=swap"><style>
:root{color-scheme:dark}*{box-sizing:border-box;min-width:0}body{margin:0;background:#0b1622;color:#f3ece2;font:17px/1.5 "Golos Text",system-ui,sans-serif;padding-bottom:110px;overflow-x:clip}
header,section{max-width:1240px;margin:0 auto;padding:48px 20px 0}h1{font:800 clamp(28px,5vw,48px)/1.1 Unbounded,sans-serif;margin:0 0 16px;text-wrap:balance}h2{font:700 clamp(21px,3vw,30px)/1.2 Unbounded,sans-serif;margin:0 0 6px}h3{font-size:18px;line-height:1.3;margin:14px 0 4px}p{margin:0 0 8px;max-width:62ch}.q{color:#ffaa5e;font-weight:600;margin-bottom:18px}.st{color:#a9c2cf;font-size:15px}
.tri{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}img{display:block;width:100%;height:auto;border-radius:4px;background:#15324a}
button{font:600 16px "Golos Text",sans-serif;color:inherit;cursor:pointer}.pic{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}.take,dialog button,.bar button{min-height:44px;padding:0 18px;border:1.5px solid #6d8fa8;border-radius:6px;background:#0b1622}.take[aria-pressed=true]{background:#ffaa5e;border-color:#ffaa5e;color:#0b1622}:focus-visible{outline:3px solid #ffd4a3;outline-offset:2px}
.bar{position:fixed;inset:auto 0 0;background:#15324a;padding:12px 20px calc(12px + env(safe-area-inset-bottom,0px));display:flex;gap:16px;align-items:center;justify-content:center}.bar output{font-size:15px;overflow-wrap:anywhere}.bar button{flex:none;background:#f3ece2;color:#0b1622;border:0}
dialog{border:0;padding:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#05080d;color:inherit}dialog[open]{display:grid;grid-template-rows:1fr auto}dialog img{width:100%;height:100%;object-fit:contain;background:none;min-height:0}dialog div{display:flex;gap:10px;justify-content:center;align-items:center;padding:10px}
@media(max-width:640px){.tri{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -20px;padding:0 20px 10px}.tri article{flex:0 0 78%;scroll-snap-align:center}}
</style></head><body><header><h1>«Блэкаут»: кадры как в кино</h1><p>Вторая серия, 11 моментов, на каждый по три рисунка. Рисовка прежняя, меняется место камеры и задумка кадра. В серию пока ничего не вставлено.</p><p>Нажмите на рисунок, чтобы открыть крупно. «Беру» собирает список внизу, его можно скопировать и прислать мне.</p></header>
'''+sec+'''<div class="bar"><output id="out">Пока ничего не выбрано</output><button id="copy" type="button">Скопировать</button></div>
<dialog id="big" aria-label="Крупный просмотр"><img id="im" alt=""><div><button id="prev" type="button">Назад</button><b id="nm"></b><button id="next" type="button">Дальше</button><button id="close" type="button">Закрыть</button></div></dialog>
<script>{const $=i=>document.getElementById(i),P=[...document.querySelectorAll('.pic')],T=[...document.querySelectorAll('.take')];let c=0,s=new Set();try{s=new Set(JSON.parse(localStorage.getItem('kino49')||'[]'))}catch(e){}
const text=()=>T.filter(b=>s.has(b.dataset.n)).map(b=>b.dataset.n).join(', ');
const draw=()=>{T.forEach(b=>b.setAttribute('aria-pressed',s.has(b.dataset.n)));$('out').textContent=text()?'Беру: '+text():'Пока ничего не выбрано'};
T.forEach(b=>b.onclick=()=>{const n=b.dataset.n;s.has(n)?s.delete(n):s.add(n);try{localStorage.setItem('kino49',JSON.stringify([...s]))}catch(e){}draw()});
const show=i=>{c=(i+P.length)%P.length;const a=P[c].closest('article');$('im').src='k/'+P[c].dataset.f+'.jpg';$('im').alt=P[c].querySelector('img').alt;$('nm').textContent=a.querySelector('.take').dataset.n;if(!$('big').open)$('big').showModal()};
P.forEach((b,i)=>b.onclick=()=>show(i));$('prev').onclick=()=>show(c-1);$('next').onclick=()=>show(c+1);$('close').onclick=()=>$('big').close();$('big').onkeydown=e=>{if(e.key==='ArrowLeft')show(c-1);if(e.key==='ArrowRight')show(c+1)};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(text());$('copy').textContent='Скопировано'}catch(e){$('copy').textContent='Не вышло'}setTimeout(()=>$('copy').textContent='Скопировать',1600)};draw()}</script></body></html>''')
