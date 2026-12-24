# python3 build-site.py → site/index.html (данные из scripts.json)
import json
D=json.load(open('scripts.json'))
H='''<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Роналду 992: форматы</title>
<meta name="claude:search" content="Подборка шести форматов вертикальных роликов о футболе на казахском языке: видеопревью с озвучкой, полные сценарии с переводом, раскадровка, проверенные факты, пробы голосов и схема производства. Красно-белая страница, где смотрят ролики, сравнивают форматы и копируют свой выбор. Контент-план, питч, раскадровка для TikTok и Shorts.">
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
<header><h1>Роналду, 992-й гол: шесть форматов на казахском</h1><p>Нажмите на ролик, он включится со звуком. Это готовые начала, по 7–13 секунд. Полная версия каждого идёт 37–50 секунд, сценарии ниже.</p>
<div class="row" id="row" tabindex="0" aria-label="Превью форматов"></div><div class="nav"><button id="prev">Назад</button><button id="next">Вперёд</button></div></header>
<section><h2>Начать с «Мың нүкте», а «Қалды: 8» вести сериалом</h2><p>Тема держится на вопросе, почему 1000 голов так много. На него сильнее всего отвечает картинка, где эта тысяча видна целиком.</p>
<div class="rec"><div><div class="big">Мың нүкте</div><p>Первый ролик канала. Одна понятная идея, не нужны чужие фото, конец переходит в начало.</p></div><div><div class="big">Қарымта</div><p>Второй ролик, пока трофей свежий. Финал был 23 декабря, новость быстро остывает.</p></div><div><div class="big">Қалды: 8</div><p>Серия до тысячного гола. Новый выпуск после каждого гола, меняются только цифра и дата.</p></div></div></section>
<section id="scenarii" style="background:var(--pan)"><h2>Сценарии и раскадровка</h2><div class="tabs" id="tabs"></div><div id="sc"></div></section>
<section><h2>Факты, на которых всё стоит</h2><p>Проверено 24 декабря 2026. Голы по клубам и голы по годам, сложенные отдельно, дают одно и то же число: 992.</p>
<div class="yr" id="yr" role="img" aria-label="Голы по годам, 2002–2026, пик 69 в 2013"></div><p style="color:var(--soft)">Голы за календарный год, 2002–2026. Источник: <a href="https://www.cr7counter.com/">CR7 Counter</a>.</p>
<div class="two" id="facts"></div></section>
<section class="black"><h2>Как собирается ролик</h2><p>Жёлтым отмечены два места, где решаете вы. Остальное делаю я.</p><ol class="steps" id="steps"></ol></section>
<section><h2>Голос</h2><p>Одна и та же фраза, ElevenLabs. В превью звучит Adi на модели v4: его слова распознавание речи разобрало точнее остальных. Nur, Bauyrzhan и Yersultan уже говорят в «Блэкауте», поэтому каналу лучше взять отдельный голос.</p><div class="vo" id="vo"></div><p>Озвучка одного ролика стоит примерно 400–650 символов. На тарифе осталось около 18 000, это порядка 30 роликов до обновления лимита.</p></section>
<section style="background:var(--pan)"><h2>Библиотеки и фото</h2><div class="two" id="libs"></div></section>
<section class="pick"><h2>Соберите выбор и пришлите мне в чат</h2><p>Можно отметить несколько форматов.</p><div class="tabs" id="pf"></div><div class="tabs" id="pv"></div><output id="msg"></output><button id="copy">Скопировать</button></section>
<footer><p>Фото: YantsImages (CC BY-SA 4.0), <a href="https://commons.wikimedia.org/wiki/File:Cristiano_Ronaldo_0889.jpg">0889</a>, <a href="https://commons.wikimedia.org/wiki/File:Cristiano_Ronaldo_2277.jpg">2277</a>; Анна Нэсси (CC BY-SA 3.0), <a href="https://commons.wikimedia.org/wiki/File:Cristiano_Ronaldo_2018.jpg">2018</a>; gowestphoto (CC BY 2.0), <a href="https://commons.wikimedia.org/wiki/File:Cristiano_Ronaldo_of_Manchester_United,_November_5,_2008,_B.jpg">2008</a>. Фон вырезан, цвет изменён. Координаты ударов: <a href="https://github.com/statsbomb/open-data">StatsBomb Open Data</a>. Звуки рвущейся бумаги: Oculus Audio Pack by Meta (CC BY 4.0).</p></footer>
<script>{
const D=__D__,$=i=>document.getElementById(i),mm=s=>'0:'+String(s).padStart(2,'0');
$('row').innerHTML=D.map(f=>`<div class="card"><video src="v/${f.id}.mp4" poster="i/${f.id}.jpg" preload="none" playsinline tabindex="0" aria-label="${f.name}: включить"></video><h3>${f.name}</h3><span>${f.ru}. Полный: ${f.dur} с</span></div>`).join('');
const media=()=>document.querySelectorAll('video,audio');
document.querySelectorAll('video').forEach(v=>{const go=()=>{if(v.paused)v.play().then(()=>v.controls=true).catch(()=>{v.controls=true});else v.pause()};v.addEventListener('click',e=>{if(v.controls)return;e.preventDefault();go()});v.addEventListener('keydown',e=>{if(e.key==='Enter'&&!v.controls)go()})});
const step=d=>$('row').scrollBy({left:d*256,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
$('row').addEventListener('keydown',e=>{if(e.target!==$('row'))return;if(e.key==='ArrowRight'){e.preventDefault();step(1)}if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});
let cur='f2';
const show=()=>{const f=D.find(x=>x.id===cur);$('tabs').innerHTML=D.map(x=>`<button id="t-${x.id}" data-id="${x.id}" aria-pressed="${x.id===cur}">${x.name}</button>`).join('');
$('sc').innerHTML=`<div class="head"><p><b>Почему сработает</b>${f.why}</p><p><b>Слабое место</b>${f.risk}</p><p><b>Что дальше</b>${f.series}. Стиль: ${f.style.toLowerCase()}.</p></div>`+f.lines.map(l=>`<div class="ln"><b>${mm(l[3][0])}–${mm(l[3][1])}</b><div class="kz" lang="kk">${l[0]}</div><div class="ru">${l[1]}</div><div class="vis">В кадре: ${l[2]}</div></div>`).join('')+`<div class="ln"><b>Пост</b><div class="kz" lang="kk">${f.post}</div></div><button id="cp">Скопировать казахский текст</button>`;
$('cp').onclick=e=>navigator.clipboard.writeText(f.lines.map(l=>l[0]).join('\\n')).then(()=>e.target.textContent='Скопировано').catch(()=>e.target.textContent='Не вышло, выделите текст вручную')};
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
['Прогноз «март 2027»','Наш расчёт: 53 гола за 16 месяцев, это 3,3 в месяц. На восемь голов нужно около двух с половиной.']]);
$('steps').innerHTML=[['Повод','Новость, минимум два источника, спорные цифры отмечены.','facts'],['Формат','Вы выбираете один из шести и читаете казахский текст.','scripts.py',1],['Голос','ElevenLabs v4 сразу отдаёт время каждого слова.','vo-eleven-kz.py'],['Фото и данные','Wikimedia Commons, StatsBomb. Фон вырезается нейросетью, лицензия записывается.','rembg'],['Анимация','Сцены реагируют на слова: слово прозвучало, предмет появился.','Remotion'],['Звук','Своя музыка у формата, эффект на каждое событие, голос громче фона.','build-sfx.py'],['Проверка','Казахские буквы, текст в кадре, первый кадр, громкость −14 LUFS.','precheck.sh'],['Публикация','Вы смотрите 720p, говорите «ок», получаете финал и подпись к посту.','MP4 9:16',1]].map(([h,p,c,y])=>`<li class="step${y?' you':''}"><h3>${h}</h3><p>${p}</p><code>${c}</code></li>`).join('');
$('vo').innerHTML=[['adi-v4','Adi, v4','Стоит в превью'],['nur-v4','Nur, v4','Моложе и быстрее'],['bauyrzhan-v4','Bauyrzhan, v4','Спокойный рассказчик'],['yersultan-v4','Yersultan, v4','Взрослый, ровный'],['adi-v3','Adi, v3','Прошлая модель, медленнее'],['nur-v3','Nur, v3','Прошлая модель, хуже разборчивость']].map(([f,n,p])=>`<div class="it"><b>${n}</b><p>${p}</p><audio controls preload="none" src="a/${f}.mp3"></audio></div>`).join('');
document.addEventListener('play',e=>media().forEach(m=>m!==e.target&&m.pause()),true);
$('libs').innerHTML=it([['Remotion','Основной движок: ролик пишется кодом, правка одной сцены не ломает остальные.'],['@remotion/captions и layout-utils','Новые. Субтитры по словам и текст, который не вылезает за край.'],['@remotion/paths','Новая. Рисует траектории ударов на карте голов.'],['rembg с моделью ISNet','Новая. Вырезает игрока из фото за пару секунд, бесплатно и локально.'],['StatsBomb Open Data','Новый источник. Настоящие координаты ударов. Бесплатно, нужно указывать источник.'],['Шрифты Fira, Rubik, Handjet, Shantell','Проверены на ә ғ қ ң ө ұ ү һ і. Два популярных шрифта отсеялись: казахских букв в них нет.'],['Фото','Только со свободной лицензией, автор в подписи к посту. Кадры самого финала принадлежат Getty и AFP, за них канал может получить жалобу.'],['Видео матчей','Не используем: права у лиги, ролик снимут автоматически.']]);
const P={f:['f2'],v:'Adi'};try{const s=JSON.parse(localStorage.getItem('fkz'));if(s&&s.f&&s.v)Object.assign(P,s)}catch{}
const draw=()=>{$('pf').innerHTML=D.map(f=>`<button id="p-${f.id}" data-f="${f.id}" aria-pressed="${P.f.includes(f.id)}">${f.name}</button>`).join('');$('pv').innerHTML=['Adi','Nur','Bauyrzhan','Yersultan'].map(v=>`<button id="p-${v}" data-v="${v}" aria-pressed="${P.v===v}">${v}</button>`).join('');
$('msg').textContent=P.f.length?`Делай полный ролик: ${D.filter(f=>P.f.includes(f.id)).map(f=>'«'+f.name+'»').join(', ')}. Голос ${P.v}.`:'Выберите хотя бы один формат.';try{localStorage.setItem('fkz',JSON.stringify(P))}catch{}};
document.querySelector('.pick').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.id==='copy')return;const id=b.id;if(b.dataset.f)P.f=P.f.includes(b.dataset.f)?P.f.filter(x=>x!==b.dataset.f):[...P.f,b.dataset.f];else P.v=b.dataset.v;draw();$(id).focus()});
$('copy').onclick=e=>navigator.clipboard.writeText($('msg').textContent).then(()=>e.target.textContent='Скопировано').catch(()=>e.target.textContent='Не вышло, выделите текст вручную');draw();
}</script></body></html>'''
open('site/index.html','w').write(H.replace('__D__',json.dumps(D,ensure_ascii=False)))
