# python3 build-site2.py → site2/ (M1–M7: отдельная страница, у первой потолок 256 МБ). Видео берёт из site/v и site/p
import json,os,shutil
from scripts4 import M as S
T=json.load(open('remotion2/src/timeline4.json'));KM=' — Kevin MacLeod (incompetech.com), CC BY 4.0'
MU=dict(reality='Hiding Your Reality',brain='Brain Dance',surf='Surf Shimmy',stay='Stay the Course',jingle='Jingle Bells',quest='Bit Quest',elevator='Local Forecast - Elevator')
def a(n,u): return f'<a href="{u}">{n}</a>'
# id: цвет полосы, текст на ней, подпись, когда выкладывать, факты
P=dict(
M3=('#F2E7CF','#231a12','66 гол бір күнде! Сенің командаң ең көп қанша гол жіберді? 👇 #boxingday #апл #футбол','Выложить до 26 декабря',a('ESPN: 66 голов в 10 матчах','https://www.espn.com/soccer/english-premier-league/23/blog/post/2214921/rewind-to-boxing-day-1963-story-of-66-goals-in-10-matches')+', '+a('The Analyst','https://theanalyst.com/articles/why-we-need-to-move-past-boxing-day-1963')),
M5=('#D3202F','#ffffff','Boxing Day деген не? 6 қорапты аш 🎁 Ньюкасл ме, Сити ме? 👇 #boxingday #апл #футбол','Выложить до 26 декабря: внутри матчи этого дня','Связь названия с коробками для слуг — одна из версий, в ролике так и сказано. '+a('Yahoo Sports','https://sports.yahoo.com/soccer/articles/boxing-day-football-tradition-makes-172500613.html')),
M4=('#C3CACC','#1d2224','Матч бітті, ал қақпашы білмейді 😳 #футбол #тарих #чарльтон','Выложить 25 декабря: в этот день всё и случилось','Знаменитое фото из интернета показывает другого вратаря, это сказано в ролике. '+a('Snopes','https://www.snopes.com/fact-check/goalkeeper-lost-in-fog/')+', '+a('Сэм Бартрам','https://en.wikipedia.org/wiki/Sam_Bartram')),
M1=('#8FD0F0','#0B2545','1-орын, бірақ трибуна бос 😶 Сен болсаң не істер едің? 👇 #лацио #серияа #футбол','До 2 января: потом у Лацио следующий матч и цифры изменятся',a('Goal о лучшем старте и бойкоте','https://www.goal.com/en/originals/lazio-best-ever-start-serie-a-season-supporter-civil-war/blt3ca2dd35f7bd9abf')+', '+a('Sky Italia о Суперкубке','https://sport.sky.it/calcio/serie-a/2026/12/22/inter-lazio-supercoppa-risultato-gol')),
M6=('#2A1F6B','#ffffff','Дастан Сатпаевтың алғашқы ресми голы қай матчта? 🎮 #сатпаев #бернли #қазақстан','До матча с Болтоном 26 декабря: если Дастан забьёт, финал устареет',a('Википедия: Сатпаев','https://en.wikipedia.org/wiki/Dastan_Satpayev')+', '+a('inform.kz','https://www.inform.kz/ru/dastan-satpaev-voshel-v-istoriyu-evropeyskogo-futbola-e9a408')+', '+a('sports.kz','https://www.sports.kz/news/satpaev-vernulsya-vmatche-bernli-sdvoynyim-kambekom-ishestyu-golami')),
M2=('#E3262E','#ffffff','Сәуірде жұмыссыз, желтоқсанда бірінші ❤️‍🔥 #гаттузо #лацио #футбол','В любой день до 2 января',a('France 24 / AFP','https://www.france24.com/en/live-news/20261223-football-is-my-life-how-gattuso-rebuilt-lazio-and-himself')+', '+a('Al Jazeera об уходе из сборной','https://www.aljazeera.com/sports/2026/4/3/gattuso-out-as-italys-coach-after-failure-to-qualify-for-2026-world-cup')),
M7=('#F6D9C6','#1D2B53','Банкроттан Чемпиондар лигасына: 9 жыл! 🛗 Келесі қабатта не бар? 👇 #комо #фабрегас #серияа','В любой день, новость не остывает','Сумма покупки в источниках разная, поэтому в ролике «около миллиона». '+a('beIN','https://www.beinsports.com/en-us/soccer/serie-a/articles/como-1907-from-bankruptcy-in-serie-d-to-the-historic-dream-of-qualifying-for-the-champions-league-in-italy-2026-05-25')+', '+a('Комо: сезон 2026/27','https://en.wikipedia.org/wiki/2026%E2%80%9327_Como_1907_season')))
D=[]
for i,(bg,ink,post,when,fact) in P.items():
    s=S[i];ph='\nФото: Ryllyld / Wikimedia Commons (CC0)' if i=='M6' else '';oc='"oc-' in open(f'sfx/{i}.json').read()
    D.append(dict(id=i,name=s['name'],ru=s['ru'],bg=bg,ink=ink,dur=round(T[i]['dur']),when=when,fact=fact,post=post+ph+'\nМузыка: '+MU[s['mus'][0]]+KM+('\nSounds: Oculus Audio Pack by Meta (CC BY 4.0)' if oc else ''),lines=[[*s['seg'][int(l['id'].split('-')[1])],l['at']] for l in T[i]['lines']]))
from scripts5 import N
import re
T5=json.load(open('remotion2/src/timeline5.json'));KB=' — Kevin MacLeod (incompetech.com), CC BY 4.0';RB=' — Robbero (ccmixter.org), CC BY 3.0'
MU5=dict(hitman='Hitman'+KB,undaunted='Undaunted'+KB,power='The Power of Will'+RB,drumming='Big Drumming'+KB,full_on='Full On'+KB,right='The Right Voice'+RB,monopoly='Trap Monopoly'+RB,ice='The Ice Giants'+KB,ascend='Journey to Ascend'+KB,urban_gauntlet='Urban Gauntlet'+KB,exhilarate='Exhilarate'+KB,harmony='Harmony'+RB,loops='Soundtrack Loops'+RB,bilder='Bilderbergin'+RB,**{k:MU[k]+KB for k in('reality','surf','stay','jingle','quest','elevator')})
# снимки: файл → (автор для подписи, свободная ли лицензия)
PH=dict(gat=('France 24',0),gat2=('Al Jazeera / Reuters',0),como=('beIN Sports',0),ces=('Goal / Getty',0),kane=('theScore / Getty',0),box=('Goal / Getty',0),kel=('Snopes',0),laz=('Goal',0),laz2=('Wanted in Rome',0),comocity=('italia.it',0),bartram=('David Hatch, geograph.org.uk, CC BY-SA 2.0',1),valley=('Steve Daniels, geograph.org.uk, CC BY-SA 2.0',1),chelsea=('Steve Daniels, geograph.org.uk, CC BY-SA 2.0',1),goodison=('J Scott, geograph.org.uk, CC BY-SA 2.0',1),goodison2=('J Scott, geograph.org.uk, CC BY-SA 2.0',1),prenton=('Anthony Parkes, geograph.org.uk, CC BY-SA 2.0',1),portman=('N Chadwick, geograph.org.uk, CC BY-SA 2.0',1),fogpitch=('Stephen Craven, geograph.org.uk, CC BY-SA 2.0',1),craven=('Kenneth Yarham, geograph.org.uk, CC BY-SA 2.0',1),satfull=('Ryllyld / Wikimedia Commons, CC0',1),sat3=('Ryllyld / Wikimedia Commons, CC0',1))
src5=open('remotion2/src/N1.tsx').read()+open('remotion2/src/N2.tsx').read();LV=json.load(open('remotion2/src/live4.json'))
def used(i):
    if i in LV: return {x['s'] for x in LV[i] if 's' in x}
    b=re.search(r'export const '+i+r': React\.FC.*?(?=\n// —|\Z)',src5,re.S).group(0);return ({m for m in re.findall(r'n="(\w+)"',b) if m in PH}|{m for m in re.findall(r'img/(\w+?)(?:-cut)?\.',b) if m in PH}|({'laz2'} if i=='N1b' else set()))
def cred(i): return '\nФото: '+'; '.join(sorted({PH[m][0] for m in used(i)})) if used(i) else ''
def paid(i): return sorted({PH[m][0] for m in used(i) if not PH[m][1]})
def shorts(m,tag):
    r=[]
    for q in 'abc':
        i='N'+m[1]+q;s=N[i];oc='"oc-' in open(f'sfx/{i}.json').read()
        r.append(dict(id=i,name=s['name'],ru=s['ru'],dur=round(T5[i]['dur']),paid=paid(i),post=s['seg'][0][0]+' '+s['seg'][-1][0]+' '+tag+cred(i)+'\nМузыка: '+MU5[s['mus'][0]]+('\nSounds: Oculus Audio Pack by Meta (CC BY 4.0)' if oc else '')))
    return r
for d in D:
    d['post']=d['post'].replace('\nФото: Ryllyld / Wikimedia Commons (CC0)','').replace('\nМузыка',cred(d['id'])+'\nМузыка',1);d['paid']=paid(d['id']);d['k']=shorts(d['id'],' '.join(re.findall(r'#\S+',d['post'].split('\n')[0])))
# партия 6 — новые ролики сверху
from scripts6 import R as S6
T6=json.load(open('remotion2/src/timeline6.json'));BD=dict(Q1='Comfortable Mystery 4',Q2='Dreamy Flashback',Q3='Thinking Music',C1='Clean Soul',K1='Lobby Time',S1='Bittersweet',B1='Frost Waltz',D1='Mining by Moonlight')
W=lambda n,u:a(n,'https://en.wikipedia.org/wiki/'+u)
P6=dict(
Q1=('#6E2743','#FFE6B0','Төрт белгі, бір клуб 🤫 Қайсысы? 👇 #футбол #викторина #серияа','Лучше до 2 января, пока цифры не изменились','Ответ: Лацио. '+a('France 24 / AFP','https://www.france24.com/en/live-news/20261223-football-is-my-life-how-gattuso-rebuilt-lazio-and-himself'),[]),
Q2=('#A8323A','#FFF0D8','Жанкүйерлері клуб үшін қан тапсырған 🩸 Қай клуб? 👇 #футбол #викторина','К Рождеству: внутри рождественские песни на стадионе','Ответ: Унион Берлин. '+W('История клуба','1._FC_Union_Berlin'),[]),
Q3=('#5F4469','#FFE3EA','Әлемге әйгілі форма кездейсоқ пайда болған 👕 Қай клуб? 👇 #футбол #викторина','В любой день','Ответ: Ювентус, форму прислали от Ноттс Каунти. '+W('История формы','Juventus_FC'),[]),
C1=('#F6F0E2','#8E1610','Бір адамның өмірі — бір сызық ❤️‍🔥 Чемпион бола ма? 👇 #гаттузо #лацио #футбол','До 2 января','30 000 € игрокам — со слов самого Гаттузо. '+a('SBS / Reuters','https://www.sbs.com.au/news/article/unpaid-ofi-crete-players-couldnt-buy-food-gattuso/dhbm9nwbh')+', '+W('травмы и карьера','Gennaro_Gattuso'),['France 24 / AFP','Al Jazeera / Reuters']),
K1=('#0D3B39','#F7F4EC','Футбол клубы қанша тұрады? Міне, чегі 🧾 Сен қайсысын алар едің? 👇 #комо #фабрегас #футбол','В любой день','Цену 2019 года источники называют по-разному, взята оценка Goal, поэтому в ролике «примерно». '+a('Goal','https://www.goal.com/en-ae/lists/walking-a-tightrope-between-a-global-brand-and-traditional-football-why-como-1907-s-entertainment-machine-is-sustainable-unlike-rb-leipzig-s/blta8a91df137da90ce')+', '+W('Комо','Como_1907'),['Goal / Getty','italia.it']),
S1=('#F6C519','#131313','Дастан Сатпаевтың 2026 жылы: он баллдан қанша қоясың? 👇 #сатпаев #қайрат #бернли','До матча с Болтоном 26 декабря: после него цифры «7 матчей, 0 голов» устареют',W('Статистика на 19 декабря','Dastan_Satpayev')+', '+W('сезон Кайрата','2026_FC_Kairat_season')+', '+a('24.kz','https://24.kz/ru/news/sport/789600-dastan-satpaev-priznan-luchshim-igrokom-matcha-bjornli-midlsbro'),['Vesti.kz','Bes.media','Tengrinews','Sportarena.kz']),
B1=('#EFE4CF','#1A1A2A','Кевинді үйде, ал Сэмді алаңда ұмытып кеткен 😅 Сені ше? 👇 #футбол #тарих #рождество','Выложить 25 декабря',a('Рассказ Бартрама, Snopes','https://www.snopes.com/fact-check/goalkeeper-lost-in-fog/')+', '+W('Сэм Бартрам','Sam_Bartram')+', '+W('«Один дома»','Home_Alone'),[]),
D1=('#1F2F4F','#F3E6CC','Англия неге 26 желтоқсанда ойнайды? ⚽🎁 Сен қай матчты көресің? 👇 #boxingday #апл #футбол','Выложить 25 или 26 декабря',a('Музей ФИФА','https://www.fifamuseum.com/en/explore/fifamuseumplus/blog/Why-the-Brits-play-f')+', '+a('FourFourTwo','https://www.fourfourtwo.com/features/victorian-tradition-lost-history-football-christmas-day')+', '+W('женский матч 1920 года','Dick,_Kerr_Ladies_F.C.')+', '+a('13:4 и девять голов Белла','https://ryanferguson.co.uk/blogs/blog/bunny-bell-and-the-triple-hat-trick-of-1935')+', '+a('Goal о 1963 годе','https://www.goal.com/en/news/boxing-day-1963-remembering-english-football-s-christmas-goal-fest/blt7bd455c37f64df66'),[]))
NEW=[]
for i,(bg,ink,post,when,fact,paid6) in P6.items():
    oc='"oc-' in open(f'sfx/{i}.json').read();ph=paid6 or (['David Hatch, geograph.org.uk, CC BY-SA 2.0'] if i=='B1' else [])
    NEW.append(dict(id=i,name=S6[i]['name'],ru=S6[i]['ru'],bg=bg,ink=ink,dur=round(T6[i]['dur']),when=when,fact=fact,paid=paid6,k=[],post=post+('\nФото: '+'; '.join(ph) if ph else '')+'\nМузыка: '+BD[i]+KB+('\nSounds: Oculus Audio Pack by Meta (CC BY 4.0)' if oc else ''),lines=[[*S6[i]['seg'][int(l['id'].split('-')[1])],l['at']] for l in T6[i]['lines']]))
D=NEW+D
H='''<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Семь новых тем</title>
<meta name="claude:search" content="Вертикальные ролики о футболе на казахском: восемь новых по отзыву и прошлая партия из двадцати восьми: Лацио, Гаттузо, Boxing Day, вратарь в тумане, Сатпаев, Комо. Ролики смотрят со звуком, скачивают с музыкой и без, читают сценарий с переводом и копируют подпись к посту. Каждая тема занимает свою цветную полосу. Контент-план для Shorts и TikTok.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@800&family=Golos+Text:wght@400;600&display=swap">
<style>
:root{color-scheme:light}*{box-sizing:border-box;min-width:0}
body{margin:0;background:#101418;color:#fff;font:17px/1.55 "Golos Text",Arial,sans-serif;overflow-x:clip}
h1,h2{font-family:Unbounded,"Arial Black",Arial,sans-serif;font-weight:800;line-height:1.08;margin:0;text-wrap:balance}h1{font-size:clamp(32px,5vw,50px)}h2{font-size:clamp(28px,4vw,42px)}p{margin:0 0 12px;max-width:62ch}a{color:inherit}
header,section,footer{padding:clamp(30px,5vw,60px) max(16px,5vw,calc((100vw - 1160px)/2))}
header p{margin:14px 0 24px}.strip{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:8px}.strip img{width:100%;display:block;border-radius:10px}.strip a:focus-visible,button:focus-visible,summary:focus-visible,video:focus-visible{outline:3px solid currentColor;outline-offset:3px}
section{background:var(--c);color:var(--i);display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:clamp(20px,4vw,56px);align-items:start}
.k3{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(16px,3vw,36px);border-top:2px solid;padding-top:24px}.k3>h3{grid-column:1/-1;margin:0;font:600 22px "Golos Text",Arial,sans-serif}.k h4{margin:14px 0 2px;font:600 20px/1.25 "Golos Text",Arial,sans-serif}.k p{font-size:16px;margin:0 0 6px}.k .b{margin:10px 0 4px;gap:8px}.k button{font-size:15px;padding:8px 13px}.paid{font-size:15px}
.k video{max-width:270px}section video{width:100%;aspect-ratio:9/16;border-radius:18px;display:block;background:#000;cursor:pointer}
.ru{font-size:19px;margin:10px 0 16px}.b{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 6px}
button{font:600 16px "Golos Text",Arial,sans-serif;min-height:46px;padding:8px 18px;border-radius:12px;border:2px solid currentColor;background:none;color:inherit;cursor:pointer}.main,button[aria-pressed=true]{background:var(--i);color:var(--c);border-color:var(--i)}
.st{min-height:24px;font-size:15px}.post{white-space:pre-line;overflow-wrap:anywhere;border-top:2px solid;padding-top:14px;margin-top:6px}
summary{font-weight:600;cursor:pointer;min-height:44px;display:flex;align-items:center}summary::before{content:"+";font-size:24px;width:26px}details[open] summary::before{content:"–"}
.ln{display:grid;grid-template-columns:52px minmax(0,1.15fr) minmax(0,1fr);gap:14px;padding:9px 0;border-top:1px solid color-mix(in srgb,currentColor 28%,transparent)}.ln b{font-variant-numeric:tabular-nums}
#bar{position:sticky;bottom:12px;z-index:5;margin:0 max(12px,calc((100vw - 900px)/2));background:#101418;color:#fff;border:2px solid #fff;border-radius:14px;padding:12px 16px;display:flex;gap:14px;align-items:center;justify-content:space-between}#bar[hidden]{display:none}#bc{flex:none}
footer{font-size:15px}
@media(max-width:760px){.k3{grid-template-columns:minmax(0,1fr)}section{grid-template-columns:minmax(0,1fr)}section video{max-width:340px;margin:auto}.strip{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px}.strip a{flex:0 0 27%;scroll-snap-align:start}.ln{grid-template-columns:44px minmax(0,1fr)}.ln .r{grid-column:2}}
</style></head><body>
<header><h1>Восемь новых роликов по вашему отзыву</h1><p>Три загадки без ответа, Гаттузо, чек Комо, год Сатпаева, вратарь в тумане и Boxing Day. Стоковых видео нет, музыка тихая. Прошлая партия осталась ниже. Нажмите на ролик, он включится со звуком.</p><div class="strip">__STRIP__</div></header>
<main id="m"></main>
<footer><p>Казахский текст написал Claude, носитель его не вычитывал. Прочитайте перед публикацией. Цифры проверены 24 декабря 2026.</p><p>Живое видео в прошлой партии: Mixkit, свободная лицензия. Люди на этих кадрах не герои роликов. Снимки стадионов: geograph.org.uk, CC BY-SA 2.0. Фото Гаттузо, Фабрегаса, Кейна, Сатпаева, болельщиков Лацио и архивный кадр 1963 года взяты из новостей, свободной лицензии на них нет: правообладатель может попросить убрать ролик.</p><p>Музыка: Robbero, ccmixter.org, CC BY 3.0, и Kevin MacLeod, <a href="https://incompetech.com">incompetech.com</a>, CC BY 4.0. Трибуны: SSE Library, CC0. Фото Дастана Сатпаева: Ryllyld, <a href="https://commons.wikimedia.org/wiki/File:Satpayev_Lincoln_1.jpg">Wikimedia Commons</a>, CC0; обрезано, местами вырезано из фона. Подписи с авторами убирать нельзя: этого требует лицензия музыки.</p></footer>
<div id="bar" hidden><span id="bt"></span><button id="bc">Скопировать</button></div>
<script>{
const D=__D__,$=i=>document.getElementById(i),mm=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),pick=new Set();
const ALL=D.flatMap(d=>[d,...d.k]),btn=f=>`<div class="b"><button class="main" data-v="${f.id}">Скачать</button><button data-v="${f.id}-nomusic">Без музыки</button><button data-fav="${f.id}" aria-pressed="false">В лучшее</button>`,paid=f=>f.paid.length?`<p class="paid">Есть фото из новостей: ${f.paid.join(', ')}</p>`:'',vid=f=>`<video src="v/${f.id}.mp4" poster="i/${f.id}.jpg" preload="none" playsinline tabindex="0" aria-label="${f.name}: включить"></video>`;
$('m').innerHTML=D.map(f=>`<section id="${f.id}" style="--c:${f.bg};--i:${f.ink}"><video src="v/${f.id}.mp4" poster="i/${f.id}.jpg" preload="none" playsinline tabindex="0" aria-label="${f.name}: включить"></video><div><h2 lang="kk">${f.name}</h2><p class="ru">${f.ru}. ${f.dur} с</p><p><b>${f.when}.</b></p><div class="b"><button class="main" data-v="${f.id}">Скачать</button><button data-v="${f.id}-nomusic">Без музыки</button><button data-fav="${f.id}" aria-pressed="false">В лучшее</button></div><div class="st" role="status"></div><p class="post" lang="kk">${f.post}</p><button data-cp="${f.id}">Скопировать подпись</button><details><summary>Весь текст с переводом</summary>${f.lines.map(l=>`<div class="ln"><b>${mm(l[2])}</b><div lang="kk">${l[0]}</div><div class="r">${l[1]}</div></div>`).join('')}</details><details><summary>Откуда факты</summary><p>${f.fact}</p></details>${paid(f)}</div>${f.k.length?`<div class="k3"><h3>Три коротких варианта на эту тему</h3>`:""}${f.k.map(k=>`<div class="k">${vid(k)}<h4 lang="kk">${k.name}</h4><p>${k.ru}. ${k.dur} с</p>${paid(k)}${btn(k)}<button data-cp="${k.id}">Подпись</button></div><div class="st" role="status"></div></div>`).join('')}${f.k.length?'</div>':''}</section>${f.id==='D1'?'<header id="old"><h2>Прошлая партия</h2><p>28 роликов, из которых вы выбирали.</p></header>':''}`).join('');
document.querySelectorAll('video').forEach(v=>{const go=()=>{if(v.paused)v.play().then(()=>v.controls=true).catch(()=>{v.controls=true});else v.pause()};v.addEventListener('click',e=>{if(v.controls)return;e.preventDefault();go()});v.addEventListener('keydown',e=>{if(e.key==='Enter'&&!v.controls)go()})});
document.addEventListener('play',e=>document.querySelectorAll('video').forEach(m=>m!==e.target&&m.pause()),true);
const copy=(b,t)=>navigator.clipboard.writeText(t).then(()=>b.textContent='Скопировано').catch(()=>b.textContent='Не вышло, выделите текст вручную');$('bc').onclick=()=>copy($('bc'),$('bt').textContent);
const cap=(window.claude&&claude.use)?claude.use('downloads').catch(()=>null):Promise.resolve(null);let busy=false;
$('m').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.cp){copy(b,ALL.find(x=>x.id===b.dataset.cp).post);return}
if(b.dataset.fav){const i=b.dataset.fav;pick.has(i)?pick.delete(i):pick.add(i);const on=pick.has(i);b.setAttribute('aria-pressed',on);b.textContent=on?'В лучшем ✓':'В лучшее';$('bar').hidden=!pick.size;$('bt').textContent='Лучшее: '+ALL.filter(x=>pick.has(x.id)).map(x=>x.name).join(', ');$('bc').textContent='Скопировать';return}
const say=t=>b.closest('.k,section').querySelector('.st').textContent=t;if(busy){say('Дождитесь прошлой загрузки');return}busy=true;say('Готовлю файл…');const slow=setTimeout(()=>say('Жду ответа приложения…'),6000);
try{const id=b.dataset.v.split('-')[0],nm=id!==b.dataset.v;const [r,dl,pt]=await Promise.all([fetch('v/'+id+'.mp4'),cap,nm?fetch('p/'+id+'.bin'):null]);if(!r.ok||(nm&&!pt.ok))throw{code:'fetch'};let file=await r.blob();
if(nm){const P=await pt.arrayBuffer(),n=new DataView(P).getUint32(0,true),O=JSON.parse(new TextDecoder().decode(new Uint8Array(P,4,n)));let k=4+n;const src=new Uint8Array(await file.arrayBuffer()),out=new Uint8Array(O.reduce((x,o)=>x+o[0]+o[2],0));let q=0;for(const [l,o,c] of O){out.set(new Uint8Array(P,k,l),q);q+=l;k+=l;out.set(src.subarray(o,o+c),q);q+=c}file=new Blob([out],{type:'video/mp4'})}
if(!dl)throw{code:'unavailable'};clearTimeout(slow);say('Подтвердите сохранение');await dl.save({filename:'futbol-kz-'+b.dataset.v+'.mp4',data:file});say('Сохранено')}
catch(x){const c=x&&x.code;say(c==='declined'?'Отменено':c==='rate_limited'?'Слишком часто, подождите минуту':c==='fetch'?'Файл не загрузился, попробуйте ещё раз':'Здесь скачать нельзя. Откройте страницу в браузере на claude.ai')}finally{clearTimeout(slow);busy=false}});
}</script></body></html>'''
for d in 'vpi': os.makedirs('site2/'+d,exist_ok=True)
for i in [*P6,*P,*N]:
    for f in(f'v/{i}.mp4',f'p/{i}.bin'):
        if os.path.exists('site/'+f): shutil.copy('site/'+f,'site2/'+f)
strip=''.join(f'<a href="#{d["id"]}"><img src="i/{d["id"]}.jpg" alt="{d["name"]}"></a>' for d in NEW)
open('site2/index.html','w').write(H.replace('__STRIP__',strip).replace('__D__',json.dumps(D,ensure_ascii=False).replace('</','<\\/')))
