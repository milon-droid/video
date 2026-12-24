# python3 build-site.py → site/index.html (тексты scripts2.py, время src/timeline.json)
import json
from scripts2 import S
T=json.load(open('remotion2/src/timeline.json'))
KM='Kevin MacLeod (incompetech.com), CC BY 4.0';RB='Robbero (ccmixter.org), CC BY 3.0'
Y='YantsImages (CC BY-SA 4.0)';N='Анна Нэсси (CC BY-SA 3.0)';G='gowestphoto (CC BY 2.0)';E='Sam & Emer (CC BY 2.0)';SB='StatsBomb Open Data'
# id: название, по-русски, подпись, фото/данные, музыка
M=dict(
f1=('Қолынан шығып кеткен','Кубок выскользнул год назад, теперь он в руках','Бір жыл бұрын шығып кеткен кубок енді қолында 🏆 #роналду #футбол #әлнаср #cr7',[Y,N,G],'Hitman — '+KM),
f2=('992 доп','Все голы карьеры сыплются в стеклянную витрину','992 доп. Сегізі жетпейді 👀 #роналду #1000гол #футбол #cr7',[],'The Right Voice — '+RB),
f3=('«Пенальду» ма?','Камера за воротами, 56 настоящих ударов летят в вас','Пенальтиді алып таста: бәрібір 806 гол ⚽ #роналду #пенальду #футбол',[],'Trap Monopoly — '+RB),
f4=('Мұнара','Башни голов: товарищеские матчи вылетают','Пеле, Ромарио, Роналду: ресми есепте кім биік? 🗼 #пеле #ромарио #роналду',[N],'Bilderbergin — '+RB),
f5=('8 доп','Восемь мячей на точке, по одному на гол','993-гол кімнің қақпасына? Комментте жаз 👇 #роналду #әлнаср #1000гол',[Y],'The Power of Will — '+RB),
f6=('Қай жыл?','Угадай год по фото из пикселей','Нешеуін таптың? 👇 #роналду #викторина #футбол',[Y,N,E],'Soundtrack Loops — '+RB),
g1=('72-минут','Матч по минутам, бумажный коллаж','72-минут бәрін өзгертті 🔥 #роналду #әлнаср #футбол',[Y,G],'Big Drumming — '+KM),
g2=('Мың нүкте','Тысяча точек, восемь пустых','1000 нүкте = 1000 гол. Сегізі ғана бос 👀 #роналду #1000гол',[],'Harmony — '+RB),
g3=('Ең алыс гол','Найди самый дальний удар на карте','Үш секундта таба алдың ба? ⏱ #роналду #футбол #реал',[],'Exhilarate — '+KM),
g4=('VAR: тексеру','Три рекорда проходят проверку','Таза мыңға кім жақын? Пікіріңді жаз 👇 #пеле #ромарио #роналду',[N],'Full On — '+KM),
g5=('40-тан кейін 53 гол','Табло считает темп до тысячного','Мыңыншы гол қай айда? 👇 #роналду #1000гол #cr7',[],'Urban Gauntlet — '+KM),
g6=('2 сұрақ','Викторина: два вопроса','Екеуін де таптың ба? 👇 #роналду #викторина #футбол',[Y,N],'Journey to Ascend — '+KM))
D=[]
for i,(n,ru,p,ph,mu) in M.items():
    c=('\nФото: '+', '.join(ph)+' / Wikimedia Commons' if ph else '')+('\nДерек: '+SB if i in('f3','g3') else '')+'\nМузыка: '+mu+('\nSounds: Oculus Audio Pack by Meta (CC BY 4.0)' if i=='g1' else '')
    D.append(dict(id=i,name=n,ru=ru,dur=int(T[i]['dur']),post=(p+c).replace('&','&amp;'),lines=[[*S[i][int(l['id'].split('-')[1])],l['at']] for l in T[i]['lines']]))
# ——— минутные L1–L10: подписи и авторы собираются из монтажного плана ———
from scripts3 import L as SL
T3=json.load(open('remotion2/src/timeline3.json'));AT='AtilaTheHun (CC BY 2.0)'
PH=dict(c3=Y,c4=Y,c7=Y,c11=Y,c16=E,c18=G,c20=AT,c28=N,c29=N);MU=dict(hitman=M['f1'][4],undaunted='Undaunted — '+KM,power=M['f5'][4],drumming=M['g1'][4],full_on=M['g4'][4],right=M['f2'][4],monopoly=M['f3'][4],ice='The Ice Giants — '+KM,ascend=M['g6'][4],urban_gauntlet=M['g5'][4])
PO=dict(L1='Бұл финалды соңынан бастап көр ⏪ #роналду #әлнаср #футбол',L2='Роналду Алматыда гол соққан! Сен сол матчта болдың ба? 🇰🇿 #роналду #алматы #қазақстан #футбол',L3='1000 доп = 220 метр. Екі Бәйтеректен биік! 🗼 #роналду #бәйтерек #1000гол',L4='Қақпадан да биік: 2,56 метр! 🚀 #роналду #футбол #секіру',L5='Месси ме, Роналду ма? Бір есім жаз 👇 #месси #роналду #футбол',L6='100, 500, 600… ал 1000-шысы кімге? 👇 #роналду #1000гол #cr7',L7='Роналду туралы 3 өтірік 🤥 #роналду #пенальду #футбол',L8='Роналдудан ең көп зардап шеккен 5 клуб 😅 #роналду #севилья #ювентус',L9='Жас Роналду ма, тәжірибелісі ме? 👇 #роналду #cr7 #футбол',L10='Мың голдың нағыз иесі кім? Иә / жоқ деп жаз ⚖️ #пеле #ромарио #роналду')
for i,v in T3.items():
    ph=[];sb=0
    for x in v['shots']:
        if x['k']=='photo' and x['p']['n'] in PH: ph.append(PH[x['p']['n']])
        if x['k']=='split': ph+=[AT,N]
        if x['p'].get('rec'): ph+=[Y,E,N,AT]
    for c in v['clips']: ph+=M[c['src']][3];sb|=c['src'] in('f3','g3')
    ph=list(dict.fromkeys(ph));ls=[]
    for l in v['lines']: q=SL[i]['seg'][int(l['id'].split('-')[1])];ls.append([q[0],q[1],l['at']])
    for c in v['clips']:
        for l in T[c['src']]['lines']:
            if l['id'] in c['lines']: ls.append([*S[c['src']][int(l['id'].split('-')[1])][:2],c['at']+l['at']-c['f']])
    ls.sort(key=lambda q:q[2]);oc='"oc-' in open(f'sfx/{i}.json').read()
    p=PO[i]+('\nФото: '+', '.join(ph)+' / Wikimedia Commons' if ph else '')+('\nДерек: '+SB if sb else '')+'\nМузыка: '+MU[SL[i]['mus'][0]]+('\nSounds: Oculus Audio Pack by Meta (CC BY 4.0)' if oc else '')
    D.append(dict(id=i,name=SL[i]['name'],ru=SL[i]['ru'],dur=round(v['dur']),post=p.replace('&','&amp;'),lines=ls))
H='''<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Роналду 992: форматы</title>
<meta name="claude:search" content="Подборка вертикальных роликов: десять минутных и двенадцать до 20 секунд, о футболе на казахском языке: видеопревью с озвучкой, полные сценарии с переводом, раскадровка, проверенные факты, пробы голосов и схема производства. Красно-белая страница, где смотрят ролики, сравнивают форматы и копируют свой выбор. Контент-план, питч, раскадровка для TikTok и Shorts.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fira+Sans+Extra+Condensed:wght@800&family=Fira+Sans:wght@400;600&display=swap">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#170b0c);--ink:light-dark(#15090a,#fbeeee);--soft:light-dark(#5e4b4c,#c9b0b1);--line:light-dark(#e3d5d5,#452a2c);--red:#c8001e;--hot:light-dark(#c8001e,#ff6b7c);--pan:light-dark(#fbf1f1,#241314)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:20px}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Fira Sans",Arial,sans-serif;overflow-x:clip}
h1,h2,h3,.big{font-family:"Fira Sans Extra Condensed","Arial Narrow",Arial,sans-serif;font-weight:800;line-height:1.05;margin:0;text-wrap:balance}
h1{font-size:clamp(38px,6vw,52px)}h2{font-size:clamp(32px,4.5vw,44px);margin-bottom:10px}h3{font-size:26px}p{margin:0 0 12px;max-width:68ch}a{color:inherit}
section,header,footer{padding:clamp(30px,5vw,64px) max(16px,calc((100vw - 1240px)/2))}@media(max-width:1300px){section,header,footer{padding-inline:max(5vw,16px)}}
header{background:var(--red);color:#fff;padding-bottom:36px}header p{font-size:18px;margin:12px 0 22px}
.row{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:14px;scrollbar-color:#fff6 transparent}
.card{flex:0 0 clamp(210px,19vw,240px);scroll-snap-align:start}.card video{width:100%;aspect-ratio:9/16;border-radius:14px;display:block;background:#000;cursor:pointer}
.card h3{margin:12px 0 2px}.card span{font-size:15px}
.grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:34px 20px;margin-top:22px}.grid .card{display:flex;flex-direction:column}.grid .card p{font-size:15px;color:var(--soft);margin:2px 0 10px;flex:1}.dl{display:grid;gap:8px}.dl button{width:100%}.dl .main{background:var(--red);border-color:var(--red);color:#fff}.dl .st{font-size:14px;min-height:20px}@media(max-width:1100px){.grid{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:600px){.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 12px}.dl button{padding:8px 6px;font-size:15px}}
.g5{grid-template-columns:repeat(5,minmax(0,1fr))}@media(max-width:1100px){.g5{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:600px){.g5{grid-template-columns:repeat(2,minmax(0,1fr))}}.fav[aria-pressed=true]{background:#ffd21f;border-color:#ffd21f;color:#15090a}#bar{position:sticky;bottom:12px;z-index:5;margin:0 max(12px,calc((100vw - 900px)/2));background:#15090a;color:#fff;border-radius:14px;padding:12px 16px;display:flex;gap:14px;align-items:center;justify-content:space-between}#bar[hidden]{display:none}#bc{flex:none;padding:8px 12px}
.nav{display:flex;gap:10px;margin-top:8px}button{font:600 16px "Fira Sans",Arial,sans-serif;min-height:44px;padding:8px 18px;border-radius:10px;border:2px solid currentColor;background:none;color:inherit;cursor:pointer}
button:focus-visible,video:focus-visible,a:focus-visible{outline:3px solid #ffd21f;outline-offset:2px}
button[aria-pressed=true]{background:var(--red);border-color:var(--red);color:#fff}
.tabs{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 24px}
.rec{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px;margin-top:24px}.rec .big{font-size:44px;color:var(--hot)}
.head{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr);gap:24px;margin-bottom:22px}.head b{display:block}.head p{margin:0}
.ln{display:grid;grid-template-columns:78px minmax(0,1.25fr) minmax(0,1fr) minmax(0,.9fr);gap:18px;border-top:1px solid var(--line);padding:14px 0}.ln b{font-weight:600;color:var(--hot);font-variant-numeric:tabular-nums}.ln .kz{font-size:18px;line-height:1.45}.ln .ru,.ln .vis{color:var(--soft)}
.black{background:#150a0b;color:#fff}.black .step{border-color:#5a3438}
.steps{list-style:none;margin:26px 0 0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:30px 0}.step{border-top:6px solid var(--red);padding:16px 22px 0 0;position:relative}.step::before{content:"";position:absolute;top:-13px;left:0;width:20px;height:20px;border-radius:50%;background:#fff}.step.you{border-color:#ffd21f}.step.you::before{background:#ffd21f}.step p{color:#e9d6d7;margin:6px 0 8px}.step code{font-size:13px;color:#ffb9c1;overflow-wrap:anywhere}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 48px;margin-top:20px}.it{border-top:1px solid var(--line);padding-top:12px}.it p{color:var(--soft);margin:2px 0 0}
.yr{display:flex;align-items:flex-end;gap:3px;height:210px;margin:26px 0 6px}.yr div{flex:1;background:var(--red);position:relative;border-radius:3px 3px 0 0}.yr div i{position:absolute;top:-22px;left:-6px;right:-6px;text-align:center;font:600 13px "Fira Sans",sans-serif}
.vo{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px;margin:20px 0}.vo audio{width:100%;margin-top:8px}
.pick{background:var(--red);color:#fff}.pick button[aria-pressed=true]{background:#fff;color:#c8001e;border-color:#fff}.pick output{display:block;background:#fff;color:#15090a;border-radius:12px;padding:16px 18px;margin:18px 0;font-size:18px}
footer{font-size:14px;color:var(--soft)}
@media(max-width:900px){.steps{grid-template-columns:repeat(2,minmax(0,1fr))}.ln{grid-template-columns:62px minmax(0,1fr)}.ln .ru,.ln .vis{grid-column:2}.vo{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){.rec,.head,.two,.vo,.steps{grid-template-columns:minmax(0,1fr)}.yr div:nth-child(even) i{display:none}}
</style></head><body>
<header><h1>Роналду, 992-й гол: 22 ролика на казахском</h1><p style="margin-bottom:0">Десять по минуте и двенадцать до 20 секунд. Нажмите на ролик, он включится со звуком. Понравился целиком или куском, жмите «В лучшее»: внизу соберётся список, его можно скопировать и прислать мне.</p></header>
<section><h2>Минутные: десять разных идей</h2><p>В каждом своя история, свои факты и своя среда. Часть кадров взята из коротких роликов, остальное сделано заново.</p><div class="grid g5" id="gl"></div></section>
<section style="background:var(--pan)"><h2>Короткие: 3D и живые фото</h2><p>Настоящий объём, физика мячей, стадион с сеткой, фото с глубиной.</p><div class="grid" id="gf"></div></section>
<section><h2>Короткие: первые шесть, пересобранные</h2><p>Стиль прежний, а хук, текст, сцены, хронометраж и музыка новые.</p><div class="grid" id="gg"></div></section>
<section style="background:var(--pan)"><h2>С чего начать</h2><div class="rec"><div><div class="big">Сегодня</div><p>«Кері айналдыр» или «72-минут». Финал был вчера, новость быстро остывает.</p></div><div><div class="big">Затем</div><p>«Роналду Алматыда» и «220 метр». Казахстанские темы: матч в Алматы и сравнение с Байтереком.</p></div><div><div class="big">Каждую неделю</div><p>«8 доп» и «40-тан кейін 53 гол». После каждого гола меняются только цифра и дата.</p></div></div></section>
<section id="scenarii"><h2>Текст роликов и подпись к посту</h2><p>Казахский текст написал Claude, носитель его ещё не вычитал. Прочитайте перед публикацией.</p><div class="tabs" id="tabs"></div><div id="sc"></div></section>
<section style="background:var(--pan)"><h2>Факты, на которых всё стоит</h2><p>Проверено 24 декабря 2026. Голы по клубам и голы по годам, сложенные отдельно, дают одно и то же число: 992.</p><div class="yr" id="yr" role="img" aria-label="Голы по годам, 2002–2026, пик 69 в 2013"></div><p style="color:var(--soft)">Голы за календарный год, 2002–2026. Источник: <a href="https://www.cr7counter.com/">CR7 Counter</a>.</p><div class="two" id="facts"></div></section>
<section class="black"><h2>Как собирается ролик</h2><p>Жёлтым отмечены два места, где решаете вы.</p><ol class="steps" id="steps"></ol></section>
<footer><p>Фото с Wikimedia Commons: YantsImages (CC BY-SA 4.0) <a href="https://commons.wikimedia.org/wiki/File:Cristiano_Ronaldo_0889.jpg">0889</a>, <a href="https://commons.wikimedia.org/wiki/File:Cristiano_Ronaldo_0896.jpg">0896</a>, <a href="https://commons.wikimedia.org/wiki/File:Cristiano_Ronaldo_2223.jpg">2223</a>, <a href="https://commons.wikimedia.org/wiki/File:Cristiano_Ronaldo_2277.jpg">2277</a>; Анна Нэсси (CC BY-SA 3.0) <a href="https://commons.wikimedia.org/wiki/File:Cristiano_Ronaldo_2018.jpg">1</a>, <a href="https://commons.wikimedia.org/wiki/File:Cristiano_Ronaldo_Portugal.jpg">2</a>; Sam &amp; Emer (CC BY 2.0) <a href="https://commons.wikimedia.org/wiki/File:Cristiano_Ronaldo_and_Andriy_Shevchenko,_2007_(cropped).jpg">2007</a>; AtilaTheHun (CC BY 2.0) <a href="https://commons.wikimedia.org/wiki/File:Cristiano_Ronaldo.jpg">2006</a>; gowestphoto (CC BY 2.0) <a href="https://commons.wikimedia.org/wiki/File:Cristiano_Ronaldo_of_Manchester_United,_November_5,_2008,_B.jpg">2008</a>; The White House (общественное достояние) <a href="https://commons.wikimedia.org/wiki/File:2025_Cristiano_Ronaldo_(cropped).jpg">2025</a>. Фото обрезаны, фон и цвет изменены.</p><p>Музыка: Kevin MacLeod, <a href="https://incompetech.com">incompetech.com</a> (CC BY 4.0): Hitman, Big Drumming, Exhilarate, Full On, Urban Gauntlet, Journey to Ascend, Undaunted, The Ice Giants. Robbero, <a href="https://ccmixter.org/people/Robbero">ccMixter</a> (CC BY 3.0): The Right Voice, Trap Monopoly, Bilderbergin, The Power of Will, Soundtrack Loops, Harmony. Трибуны: SSE Library (CC0). Координаты ударов: <a href="https://github.com/statsbomb/open-data">StatsBomb Open Data</a>. Звук бумаги: Oculus Audio Pack by Meta (CC BY 4.0).</p></footer>
<div id="bar" hidden><span id="bt"></span><button id="bc">Скопировать</button></div>
<script>{
const D=__D__,$=i=>document.getElementById(i),mm=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const pick=new Set();const card=f=>`<div class="card"><video src="v/${f.id}.mp4" poster="i/${f.id}.jpg" preload="none" playsinline tabindex="0" aria-label="${f.name}: включить"></video><h3 lang="kk">${f.name}</h3><p>${f.ru}. ${f.dur}&nbsp;с</p><div class="dl"><button class="fav" data-fav="${f.id}" aria-pressed="false">В лучшее</button><button class="main" data-v="${f.id}">Скачать</button><button data-v="${f.id}-nomusic">Без музыки</button><div class="st" role="status"></div></div></div>`;
$('gl').innerHTML=D.filter(f=>f.id[0]==='L').map(card).join('');$('gf').innerHTML=D.filter(f=>f.id[0]==='f').map(card).join('');$('gg').innerHTML=D.filter(f=>f.id[0]==='g').map(card).join('');
document.querySelectorAll('video').forEach(v=>{const go=()=>{if(v.paused)v.play().then(()=>v.controls=true).catch(()=>{v.controls=true});else v.pause()};v.addEventListener('click',e=>{if(v.controls)return;e.preventDefault();go()});v.addEventListener('keydown',e=>{if(e.key==='Enter'&&!v.controls)go()})});
document.addEventListener('play',e=>document.querySelectorAll('video').forEach(m=>m!==e.target&&m.pause()),true);
const cap=(window.claude&&claude.use)?claude.use('downloads').catch(()=>null):Promise.resolve(null);let busy=false;
document.querySelectorAll('.dl').forEach(d=>d.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.fav){const i=b.dataset.fav;pick.has(i)?pick.delete(i):pick.add(i);const on=pick.has(i);b.setAttribute('aria-pressed',on);b.textContent=on?'В лучшем ✓':'В лучшее';$('bar').hidden=!pick.size;$('bt').textContent='Лучшее: '+D.filter(x=>pick.has(x.id)).map(x=>x.name).join(', ');$('bc').textContent='Скопировать';return}const st=d.querySelector('.st'),say=t=>st.textContent=t;if(busy){say('Дождитесь прошлой загрузки');return}busy=true;say('Готовлю файл…');
const slow=setTimeout(()=>say('Жду ответа приложения…'),6000);try{const id=b.dataset.v.split('-')[0],nm=id!==b.dataset.v;const [r,dl,pt]=await Promise.all([fetch('v/'+id+'.mp4'),cap,nm?fetch('p/'+id+'.bin'):null]);if(!r.ok||(nm&&!pt.ok))throw{code:'fetch'};let file=await r.blob();if(nm){const P=await pt.arrayBuffer(),n=new DataView(P).getUint32(0,true),O=JSON.parse(new TextDecoder().decode(new Uint8Array(P,4,n)));let k=4+n;const src=new Uint8Array(await file.arrayBuffer()),out=new Uint8Array(O.reduce((x,o)=>x+o[0]+o[2],0));let q=0;for(const [l,o,c] of O){out.set(new Uint8Array(P,k,l),q);q+=l;k+=l;out.set(src.subarray(o,o+c),q);q+=c}file=new Blob([out],{type:'video/mp4'})}if(!dl)throw{code:'unavailable'};clearTimeout(slow);say('Подтвердите сохранение');await dl.save({filename:'ronaldo-992-'+b.dataset.v+'.mp4',data:file});say('Сохранено')}
catch(x){const c=x&&x.code;say(c==='declined'?'Отменено':c==='rate_limited'?'Слишком часто, подождите минуту':c==='fetch'?'Файл не загрузился, попробуйте ещё раз':'Здесь скачать нельзя. Откройте страницу в браузере на claude.ai')}finally{clearTimeout(slow);busy=false}}));
let cur='L1';$('bc').onclick=()=>copy($('bc'),$('bt').textContent);const copy=(b,t)=>navigator.clipboard.writeText(t).then(()=>b.textContent='Скопировано').catch(()=>b.textContent='Не вышло, выделите текст вручную');
const show=()=>{const f=D.find(x=>x.id===cur);$('tabs').innerHTML=D.map(x=>`<button id="t-${x.id}" data-id="${x.id}" aria-pressed="${x.id===cur}">${x.name}</button>`).join('');
$('sc').innerHTML=f.lines.map(l=>`<div class="ln"><b>${mm(l[2])}</b><div class="kz" lang="kk">${l[0]}</div><div class="ru">${l[1]}</div></div>`).join('')+`<div class="ln"><b>Пост</b><div class="kz" lang="kk" style="white-space:pre-line">${f.post}</div><div class="ru">Авторов фото и музыки убирать нельзя, этого требует лицензия.</div></div><button id="cp">Скопировать подпись</button>`;$('cp').onclick=e=>copy(e.target,f.post.replaceAll('&amp;','&'))};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){cur=b.dataset.id;show();$('t-'+cur).focus()}};show();
const Y=[5,1,13,15,25,34,35,30,48,60,63,69,61,57,55,53,49,39,44,47,16,54,43,41,35];$('yr').innerHTML=Y.map((n,i)=>`<div style="height:${n/69*85}%" title="${2002+i}: ${n}"><i>${n}</i></div>`).join('');
const it=a=>a.map(([b,p])=>`<div class="it"><b>${b}</b><p>${p}</p></div>`).join('');
$('facts').innerHTML=it([
['Трофей','Суперкубок Саудовской Аравии, 23 декабря 2026, Кувейт. «Аль-Наср» — «Аль-Ахли» 3:1. <a href="https://www.aljazeera.com/sports/2026/12/23/cristiano-ronaldo-goal-helps-al-nassr-beat-al-ahli-to-win-saudi-super-cup">Al Jazeera</a>'],
['992-й гол','72-я минута, пенальти, который он сам заработал. <a href="https://365info.kz/2026/12/ronaldu-992-gol-superkubok-saudovskoy-aravii">365info.kz</a>'],
['Реванш','В августе 2025 «Аль-Наср» проиграл этот же финал «Аль-Ахли»: 2:2, по пенальти 3:5. <a href="https://www.aljazeera.com/sports/2025/8/23/ronaldo-breaks-unique-record-but-al-nassr-lose-saudi-super-cup-to-al-ahli">Al Jazeera</a>'],
['Замена на 76-й','Ушёл с мышечной проблемой, срок не известен. <a href="https://www.goal.com/en/news/third-trophy-cristiano-ronaldo-avenges-past-failures-with-al-nassr/blt0d42b59284bf8695">GOAL</a>'],
['Спорно: сколько всего трофеев','Источники пишут 36 или 38. В сценариях этого числа нет.'],
['Спорно: точный счёт голов','Opta перед финалом давала на гол меньше, чем IFFHS. Берём 992, как ESPN и CR7 Counter. <a href="https://www.espn.com/soccer/story/_/id/50867848/cristiano-ronaldo-992nd-goal-al-nassr-saudi-super-cup">ESPN</a>'],
['Пеле и Ромарио','1279 у Пеле — счёт Гиннесса с товарищескими матчами. Тысяча Ромарио — его личный счёт, с юношескими и товарищескими.'],
['Гол в Алматы','17 октября 2007, отбор Евро-2008, Казахстан — Португалия 1:2: Макукула 84′, Роналду 90+1′, Бяков 90+5′. <a href="https://www.uefa.com/uefaeuro/history/news/0254-0d7bae5bcd28-5345ffb20f5d-1000--portugal-leave-it-late-for-victory/">УЕФА</a>'],
['Прыжок 2,56 м','Матч «Сампдория» — «Ювентус», декабрь 2019. Это высота касания мяча, сам прыжок 71 см. <a href="https://www.juventus.com/en/news/articles/statofthegame-cr7-at-2-56m">«Ювентус»</a>'],
['Любимые жертвы','«Севилья» 27, «Атлетико» 25, «Хетафе» 23, «Барселона» и «Сельта» по 20. По «Барселоне» старые списки дают 18. <a href="https://www.cr7counter.com/stats">CR7 Counter</a>'],
['Месси: 937 голов','На 20 декабря 2026. Официального счёта нет, трекеры расходятся. <a href="https://messixronaldo.com/lionel-messi-total-career-goals/">Источник</a>'],
['Чем забивал','Из-за штрафной 73, прямые штрафные 64, пенальти 186. Другие счётчики дают 65–66 штрафных. <a href="https://www.beinsports.com/en-us/soccer/articles-video/how-has-cristiano-ronaldo-scored-each-of-his-991-goals-breaking-down-cr7-s-road-to-1-000-2026-12-17">beIN</a>'],
['Байтерек','105 метров вместе с шаром. Мяч 22 см, поэтому 1000 мячей дают 220 м.'],
['Прогноз «март 2027»','Наш расчёт: 53 гола за 16 месяцев, это 3,3 в месяц. На восемь голов нужно около двух с половиной.']]);
$('steps').innerHTML=[['Повод','Новость, минимум два источника, спорные цифры отмечены.','facts'],['Текст','Хук и 4–7 реплик на 20 секунд или 10–12 на минуту. Казахский вычитываете вы.','scripts2.py',1],['Голос','ElevenLabs v4 сразу отдаёт время каждого слова.','vo-eleven-kz.py'],['Фото и данные','Wikimedia Commons, StatsBomb. Нейросеть строит карту глубины и вырезает фон.','Depth Anything, rembg'],['Сцена','Мячи, стадион, сетка и кубок в 3D, падение считает физический движок.','Three.js, Rapier, GSAP'],['Звук','Дроп музыки попадает на ключевое слово, под голосом музыка тише.','build-audio.py'],['Проверка','Кадры, казахские буквы, громкость −14 LUFS, длина.','precheck.sh'],['Публикация','Вы смотрите, говорите «ок», забираете файл и подпись.','MP4 9:16',1]].map(([h,p,c,y])=>`<li class="step${y?' you':''}"><h3>${h}</h3><p>${p}</p><code>${c}</code></li>`).join('');
}</script></body></html>'''
open('site/index.html','w').write(H.replace('__D__',json.dumps(D,ensure_ascii=False)))
