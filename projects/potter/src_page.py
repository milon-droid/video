"""Страница-исследование «Гарри Поттер: настоящие здания» → stranica/index.html. python3 src_page.py"""
W='https://en.wikipedia.org/wiki/'; C='https://commons.wikimedia.org/wiki/File:'
def a(t,u): return f'<a href="{u}">{t}</a>'
def im(f,alt,cls=''): return f'<img src="f/{f}.jpg" alt="{alt}" loading="lazy"{" class="+cls if cls else ""}>'
LAB={k:v for k,v in [l.split('|') for l in '''alnwick-1|Alnwick_-_Alnwick_Castle_-_30.jpg
alnwick-2|Alnwick_-_Alnwick_Castle_-_04.jpg
kanaletto|Canaletto_Alnwick.jpg
hotspur|Alnwick_-_Statue_of_Harry_Hotspur.jpg
shrusberi|Battle_of_Shrewsbury_1403_01981.jpg
princ|Henry_V_Miniature.jpg
volshebnik|Henry_Percy-9th_Earl_of_Northumberland.jpg
darem|Durham_MMB_02_Cathedral.jpg
gloster|Gloucester_Cathedral_exterior_2019.JPG
lakok-2|Lacock_Abbey_Cloisters,_Wiltshire,_UK_-_Diliff.jpg
zal|1_christ_church_hall_2012.jpg
biblioteka|Duke_Humfrey%27s_Library_Interior_1,_Bodleian_Library,_Oxford,_UK_-_Diliff.jpg
lazaret|Divinity_School_Interior_1,_Bodleian_Library,_Oxford,_UK_-_Diliff.jpg
most|Glenfinnan_Viaduct_-_2022.jpg
hardvik|Hardwick_Hall_3_(7027835143).jpg
lavenem|Lavenham_Guildhall.jpg
flamel|House_of_Nicolas_Flamel_June_2008.jpg
kohem-2|Cochem,_Reichsburg,_2012-08_CN-01.jpg
hrustal|Crystal_Palace_General_view_from_Water_Temple.jpg
bridzh|Millennium_Bridge,_2018.jpg
malham|Malham_Cove_Yorkshire_Dales.jpg
goatland|Goathland_station.jpg
sentpankras|St_Pancras_Railway_Station_2012-06-23.jpg
klyuatr|Gloucester_Cathedral_Cloister,_Gloucestershire,_UK_-_Diliff.jpg
uorkvort|Warkworth_Castle_interior,_2007.jpg
genrih|King_Henry_V_from_NPG.jpg
kutbert|The_Journey_Cuthbert_of_Lindisfarne.JPG
lakok-zal|Lacock_Abbey_Chapter_House,_Wiltshire,_UK_-_Diliff.jpg
lestnica|Christ_Church,_Oxford,_The_Grand_Staircase.jpg
kings|Kings_Cross_-_London_Kings_Cross_railway_station_-_20240915121948.jpg
olton|Hogwarts_Express_at_York.jpg
lidenholl2|Leadenhall_Market_In_London_-_Feb_2006_rotated.jpg
avstr1|High_Commission_of_Australia,_London.jpg
lakok-ul|Lacock_UK-High_Street.jpeg'''.split('\n')]}
AV={'lidenholl2':'Diliff, CC BY-SA 3.0','avstr1':'WikiPhotoUpdater, CC BY 4.0','lakok-ul':'Ettlz, CC BY-SA 3.0','alnwick-1':'Benjamin Smith, CC BY-SA 4.0','alnwick-2':'Benjamin Smith, CC BY-SA 4.0','kanaletto':'Каналетто','hotspur':'Benjamin Smith, CC BY-SA 4.0','shrusberi':'из книги Томаса Пеннанта','princ':'миниатюра XV века','volshebnik':'портрет графа','darem':'mattbuck, CC BY-SA 2.0','gloster':'Geni, CC BY-SA 4.0','lakok-2':'Diliff, CC BY-SA 3.0','zal':'chensiyuan, CC BY-SA 4.0','biblioteka':'Diliff, CC BY-SA 3.0','lazaret':'Diliff, CC BY-SA 3.0','most':'Matthieu Riegler, CC BY 3.0','hardvik':'Tony Hisgett, CC BY 2.0','lavenem':'SuffolkEditor73, CC BY-SA 4.0','flamel':'Thiebes, CC BY 3.0','kohem-2':'Steffen Schmitz, CC BY-SA 3.0','hrustal':'Филип Деламотт','bridzh':'Touarise, CC BY-SA 4.0','malham':'Tom Corser, CC BY-SA 3.0','goatland':'Subarite, CC BY-SA 2.0','sentpankras':'Colin, CC BY-SA 3.0','klyuatr':'Diliff, CC BY-SA 3.0','uorkvort':'Draco2008, CC BY 2.0','genrih':'портрет Генриха V','kutbert':'Kaihsu Tai','lakok-zal':'Diliff, CC BY-SA 3.0','lestnica':'Jonas Magnus Lystad','kings':'The wub, CC BY-SA 4.0','olton':'Dashwortley'}
OB='https://www.atlasofwonders.com/2026/12/where-was-harry-potter-series.filmed.html'
MW='https://www.movieworldmap.com/movies/harry-potter-series/'
# (id, название, формат, о чём, история, [(фото, метка, подпись)], источники, примечание)
S=[
('express','Хогвартс-экспресс: вся дорога','Длинное видео на YouTube и короткий ролик','Вокзал, поезд, виадук и станция одной поездкой.',
 'Главный герой сам паровоз. Построен в 1937 году, списан в 1963-м, много лет ржавел на свалке. Его выкупили, починили и сделали звездой кино. Мы строим его заново и едем на нём до Хогвартса.',
 [('k-vokzal','Фильм','Кингс-Кросс, перроны'),('sentpankras','Фильм','Сент-Панкрас: его фасад выдали за Кингс-Кросс'),('k-poezd','Фильм','Платформа 9 ¾'),('olton','По-настоящему','Паровоз «Олтон-холл», 1937 год'),('most','По-настоящему','Виадук Гленфиннан, 21 арка из бетона'),('k-hogsmid','Фильм','Станция Хогсмид. Замок дорисован'),('goatland','По-настоящему','Та же станция: Готленд в Йоркшире'),('s-vokzal','Сериал','Снова Кингс-Кросс, другой перрон'),('s-hogsmid','Сериал','Новая станция: декорация в Виндзорском парке')],
 a('паровоз',W+'GWR_4900_Class_5972_Olton_Hall')+', '+a('Кингс-Кросс',W+'London_King%27s_Cross_railway_station')+', '+a('Сент-Панкрас',W+'St_Pancras_railway_station')+', '+a('виадук',W+'Glenfinnan_Viaduct'),''),
('zal-s','Большой зал','Короткий ролик','Зал и лестница Крайст-Чёрч в Оксфорде.',
 'Кардинал Уолси строит самый роскошный колледж страны, а через четыре года король отнимает у него всё. Зал остаётся, и через сто с лишним лет в нём прячется уже другой король, Карл I, со своим парламентом.',
 [('zal','По-настоящему','Зал колледжа, образец для кино'),('lestnica','Фильм','По этой лестнице первокурсники идут на распределение')],
 a('колледж',W+'Christ_Church,_Oxford')+', '+a('зал в студии','https://www.wbstudiotour.co.uk/the-great-hall/'),'В сериале Большой зал построен в студии заново.'),
('godrik','Годрикова впадина: три деревни','Короткий ролик','Фильм снимали в двух деревнях, сериал в третьей.',
 'Лавенхэм разбогател на синем сукне и платил налогов больше, чем Йорк. Потом деньги кончились, и дома больше никто не перестраивал. Бедность их и сохранила. Строим кривой дом и объясняем, почему он не падает.',
 [('lavenem','Фильм','Лавенхэм: разрушенный дом Поттеров, седьмой фильм'),('lakok-ul','Фильм','Лакок: дом Поттеров в первом фильме'),('s-lustleigh','Сериал','Ластли: сверху кадр, снизу деревня')],
 a('Лавенхэм',W+'Lavenham')+', '+a('Лакок',W+'Lacock')+', '+a('Ластли',W+'Lustleigh'),''),
('tis','Тисовая улица: два дома Дурслей','Короткий ролик','В фильме и в сериале это разные улицы.',
 'В фильме дом стоит в Брэкнелле, городе, который начали строить с нуля после войны, в 1949 году. В сериале это пригород Лондона с домами 1930-х, которые притворяются старинными. Строим самый обычный дом и чулан под лестницей.',
 [('k-tisovaya','Фильм','Брэкнелл, Пикет-Пост-Клоуз'),('s-tisovaya','Сериал','Апминстер, Спрингфилд-Гарденс')],
 a('дом из фильма','https://time.com/4499216/harry-potters-4-privet-drive/')+', '+a('Брэкнелл',W+'Bracknell')+', '+a('улица из сериала',OB),'Там снимали недолго. Потом обе улицы построили в студии.'),
('pobeg','Побег Дурслей: проклятый маяк','Короткий ролик','Гостиница, рыбацкая деревня и маяк одним маршрутом.',
 'Маяк Тевеннек настоящий. За 35 лет на нём сменилось 23 смотрителя. По легенде, первый слышал голоса, которые велели ему уходить, и сошёл с ума. В 1893 году сюда привезли священника и поставили на скале крест. С 1910-го маяк работает без людей.',
 [('s-gostinica','Сериал','Трактир 1845 года на болотах Дартмура'),('s-kadzhvit','Сериал','Рыбацкая деревня Кэджвит'),('s-mayak','Сериал','Маяк Тевеннек: сверху кадр, снизу настоящий')],
 a('маяк','https://fr.wikipedia.org/wiki/Phare_de_T%C3%A9vennec')+', '+a('23 смотрителя','https://tete-en-ciel.com/phare-tevennec-23-gardiens-35-ans-raz-de-sein/')+', '+a('трактир',W+'Warren_House_Inn'),'В фильме вместо маяка хижина на скале. Настоящего места для неё я не нашёл.'),
('kosoy','Косой переулок и банк Гринготтс','Короткий ролик, может вырасти в длинный','Вход в «Дырявый котёл», улица и банк.',
 'Хрустальный дворец из стекла и железа был втрое больше собора Святого Павла. В 1936 году он сгорел за одну ночь. Уцелел подземный переход, и на него очень похож банк гоблинов в сериале.',
 [('lidenholl2','Фильм','Рынок Лиденхолл: здесь был вход в «Дырявый котёл»'),('s-kotel','Сериал','Боро-Хай-стрит: новый «Дырявый котёл»'),('avstr1','Фильм','Австралия-хаус: внутри снимали банк'),('s-svody','Сериал','Своды банка и подземный переход, 1865 год'),('s-dveri','Сериал','Двери банка и двери собора в Барселоне')],
 a('дворец',W+'The_Crystal_Palace')+', '+a('рынок',W+'Leadenhall_Market')+', '+a('Австралия-хаус',W+'Australia_House,_London')+', '+a('сходство',OB),'Сходство со сводами и дверями заметил сайт, создатели его не подтверждали.'),
('kor','Коридоры и подземелье Снегга','Короткий ролик','Два старых монастыря, из которых сложили один Хогвартс.',
 'Триста лет в Лакоке жили монахини, пока Генрих VIII не закрыл монастыри. В Глостере лежит свергнутый король. Поворачиваем за угол и каждый раз попадаем в другой город.',
 [('klyuatr','Фильм','Глостер: коридоры Хогвартса'),('lakok-2','Фильм','Лакок: коридор у классов'),('lakok-zal','Фильм','Лакок: зал, где, по одной из версий, стояло зеркало Еиналеж')],
 a('Глостер',W+'Gloucester_Cathedral')+', '+a('Лакок',W+'Lacock_Abbey')+', '+a('съёмки','https://www.nationaltrust.org.uk/discover/film-tv/explore-harry-potter-filming-locations'),''),
('boln','Больничное крыло и библиотека','Короткий ролик','Это одно здание в Оксфорде: библиотека стоит прямо над больничным крылом.',
 'Зал строили 56 лет. Герцог Хамфри подарил университету больше 280 рукописей, и для них сделали второй этаж. Из подаренных книг в библиотеке осталось три.',
 [('lazaret','Фильм','Школа богословия: больничное крыло'),('biblioteka','Фильм','Библиотека герцога Хамфри')],
 a('школа',W+'Divinity_School,_Oxford')+', '+a('библиотека',W+"Duke_Humfrey%27s_Library"),''),
('zamok','Сам замок Хогвартс','Короткий ролик, может вырасти в длинный','Из чего сложили замок в фильме и на что он похож в сериале.',
 'Кохем взорвали в 1689 году, и почти 180 лет он стоял в руинах. Потом берлинский торговец купил развалины и построил сказочный замок. Строить заново здесь можно буквально.',
 [('alnwick-2','Фильм','Алник: двор, где учат летать'),('darem','Фильм','Дарем: собор вдохновил башни Хогвартса'),('s-hogvarts','Сериал','Новый Хогвартс и похожий замок Кохем')],
 a('Кохем','https://reichsburg-cochem.de/the-castle/?lang=en')+', '+a('Алник',W+'Alnwick_Castle')+', '+a('Дарем',W+'Durham_Cathedral'),'У Алника есть своя сильная история, про двух Гарри. Его можно вынести в отдельную серию.'),
('malf','Поместье Малфоев','Короткий ролик','Объединять не с чем: в сериале его пока не показали.',
 'Дом построила Бесс из Хардвика. Она четыре раза выходила замуж, становилась всё богаче и построила дом, где «больше стекла, чем стен».',
 [('hardvik','Фильм','Хардвик-холл')],a('Хардвик-холл',W+'Hardwick_Hall'),''),
]
D_={x[0]:list(x) for x in S}; t_,p_=D_['tis'],D_['pobeg']                         # решение автора 30.12: 5 главных + 2 дополнительных
p_[1]='Дурсли: от Тисовой улицы до проклятого маяка'; p_[3]='Обычный дом, потом побег: гостиница, рыбацкая деревня, маяк.'; p_[4]='Начинаем с самого обычного дома и чулана под лестницей. В фильме это город Брэкнелл, который строили с нуля с 1949 года, в сериале пригород с домами 1930-х. Письма летят, семья бежит, и дорога кончается на маяке. '+p_[4]; p_[5]=t_[5]+p_[5]; p_[6]=t_[6]+', '+p_[6]
D_['zamok'][1]='Сам замок Хогвартс: финал'; D_['zamok'][7]='Ставим последней: зрители уже проехали дорогу, видели зал и улицу и теперь собирают весь замок.'
p_[2]='Два коротких ролика (улица и побег) и одно большое видео. Начинаем с них'
S=[D_[k] for k in ('express','zal-s','godrik','pobeg','zamok','boln','kosoy')]; DOP={'boln','kosoy'}
for k in DOP: D_[k][2]='Дополнительная серия'
GLV=[('Кингс-Кросс','Лондон, 1852 год. Как построили самый большой вокзал страны и откуда легенда о могиле королевы под платформами.'),('Сент-Панкрас','Красивый сосед, которого чуть не снесли в 1960-х.'),('Паровоз','Строим по частям: котёл, огонь, пар, поршень, колёса. Почему он едет.'),('Свалка','1964 год: паровоз продан на металлолом. Кто и как его спас.'),('Виадук','21 бетонная арка и легенда о лошади внутри опоры.'),('Хогсмид','Готленд в фильме и новая станция в сериале.')]
def strip(L): return ''.join(f'<li><img src="f/{f}.jpg" alt="{c}" loading="lazy"><p><b class="{dict(Фильм="fi",Сериал="se").get(m,"na")}">{m}</b> {c}</p></li>' for f,m,c in L)
ser=''.join(f'''<section class="w sr" id="{i}"><h2>{n}. {t}</h2><p class="fmt">{fm}</p><p class="lead">{o}</p><ul class="fo n{min(len(L),3)}">{strip(L)}</ul><p class="lead"><b>История.</b> {x}</p>{f'<p class="lead">{pr}</p>' if pr else ''}{'<h3 class="put">План длинного видео, 8–12 минут</h3><ol class="sc">'+''.join(f'<li><b>{u}</b><p>{v}</p></li>' for u,v in GLV)+'</ol>' if i=='express' else ''}<p class="s">Источники: {sr}</p></section>''' for n,(i,t,fm,o,x,L,sr,pr) in enumerate(S,1))
nav=''.join(f'<li><a href="#{i}">{t}</a></li>' for i,t,*_ in S)
USE={f for x in S for f,_,_ in x[5]}; fo=', '.join(a(AV[k],C+v) for k,v in LAB.items() if k in USE)
open(__file__.rsplit('/',1)[0]+'/stranica/index.html' if '/' in __file__ else 'stranica/index.html','w').write(f'''<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Гарри Поттер: семь серий</title>
<meta name="claude:search" content="План цикла «Строим заново» по Гарри Поттеру: семь серий, где места из фильмов и из сериала HBO объединены парами. Фото, исторический сюжет каждой серии, план длинного видео на YouTube про вокзал и Хогвартс-экспресс, источники.">
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya:wght@700&family=Golos+Text:wght@400;600&display=swap">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#fff,#0f1513);--ink:light-dark(#16201c,#eaf0ed);--dim:light-dark(#55635d,#a2b3ab);--deep:#123a2f;--acc:light-dark(#7a1f3d,#f08fae);--line:light-dark(#d6dedA,#2a3833);--tile:light-dark(#e8efeb,#182420)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}html{{scroll-behavior:smooth}}body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 "Golos Text",system-ui,sans-serif;overflow-x:clip}}
h1,h2,h3{{font-family:Alegreya,Georgia,serif;line-height:1.12;margin:0;text-wrap:balance}}h1{{font-size:clamp(36px,6vw,56px)}}h2{{font-size:clamp(29px,4.2vw,40px)}}h3{{font-size:24px}}p{{margin:0;max-width:66ch}}ul,ol{{list-style:none;margin:0;padding:0}}img{{display:block;max-width:100%}}
a{{color:inherit;text-underline-offset:3px;text-decoration-thickness:1px}}a:hover{{color:var(--acc)}}a:focus-visible{{outline:3px solid var(--acc);outline-offset:2px}}
.w{{max-width:1200px;margin:auto;padding:clamp(36px,5vw,72px) clamp(16px,4vw,40px)}}.lead{{margin-top:12px;font-size:18px}}
header{{background:var(--deep);color:#fff}}header img{{width:100%;height:min(46vh,480px);object-fit:cover;object-position:50% 30%}}header .w{{display:grid;gap:18px;padding-block:28px 40px}}header p{{font-size:19px}}header a:hover{{color:#fff}}
nav{{display:flex;flex-wrap:wrap;gap:4px 22px}}nav a{{display:flex;align-items:center;min-height:44px}}
.ser{{margin-top:32px;display:grid;gap:40px;counter-reset:s}}.ser li{{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:20px 36px;align-items:center}}.ser img{{width:100%;aspect-ratio:3/2;object-fit:cover}}.ser div{{display:grid;gap:12px}}.ser h3{{font-size:clamp(25px,3vw,32px)}}.k{{font-weight:600}}.s{{color:var(--dim);font-size:15px}}
.main{{background:var(--deep);color:#fff}}.main a:hover{{color:#fff}}.sr{{border-bottom:1px solid var(--line)}}.fmt{{color:var(--acc);font-weight:600;margin-top:8px}}.sr .s{{margin-top:18px}}.fo{{display:grid;gap:22px 16px;margin:26px 0 10px;grid-template-columns:repeat(3,minmax(0,1fr))}}.fo.n2{{grid-template-columns:repeat(2,minmax(0,1fr))}}.fo.n1{{grid-template-columns:minmax(0,760px)}}.fo img{{width:100%;aspect-ratio:4/3;object-fit:cover}}.fo p{{font-size:16px;margin-top:8px}}.fo b{{display:inline-block;padding:1px 9px;margin-right:4px;font-size:14px;background:var(--tile)}}.fo .fi{{background:light-dark(#7a1f3d,#8d2a4b);color:#fff}}.fo .se{{background:#123a2f;color:#fff;outline:1px solid light-dark(#123a2f,#3c6a5b)}}nav ol{{display:grid;grid-template-columns:repeat(2,auto);gap:0 32px;justify-content:start;list-style:decimal;padding-left:26px}}nav li{{padding-left:4px}}@media(max-width:700px){{.fo,.fo.n2{{grid-template-columns:1fr 1fr}}.fo.n1,nav ol{{grid-template-columns:1fr}}}}.tri{{display:grid;grid-template-columns:3fr 3fr 4fr;gap:16px;margin:28px 0}}.tri img{{width:100%;height:340px;object-fit:cover;object-position:50% 20%}}figure{{margin:0}}figcaption{{font-size:15px;padding-top:8px;color:#cfe0d8}}
.sc{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 40px}}.sc li{{display:grid;grid-template-columns:104px 1fr;gap:14px;padding:14px 0;border-top:1px solid var(--line)}}
.zd{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,255px),1fr));gap:36px 24px;margin-top:28px}}.zd li{{display:grid;gap:10px;align-content:start}}.zd img{{width:100%;aspect-ratio:4/3;object-fit:cover}}.zd p{{font-size:16px}}.zd h3{{font-size:22px}}.big{{grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr))}}.big img{{height:auto;aspect-ratio:auto}}.put{{margin-top:56px;font-size:28px}}
.hb{{background:var(--tile)}}table{{border-collapse:collapse;width:100%;margin-top:22px}}th,td{{text-align:left;vertical-align:top;padding:13px 16px 13px 0;border-top:1px solid light-dark(#b9c7c0,#33443d)}}thead th{{border:0;font-size:15px;color:var(--dim);font-weight:400}}
.no li{{padding:12px 0;border-top:1px solid var(--line);max-width:84ch}}.no ul{{margin-top:20px}}.src{{font-size:15px;color:var(--dim)}}.src p{{max-width:90ch;margin-top:12px}}
@media(max-width:760px){{.ser li,.sc{{grid-template-columns:1fr}}.sr{{border-bottom:1px solid var(--line)}}.fmt{{color:var(--acc);font-weight:600;margin-top:8px}}.sr .s{{margin-top:18px}}.fo{{display:grid;gap:22px 16px;margin:26px 0 10px;grid-template-columns:repeat(3,minmax(0,1fr))}}.fo.n2{{grid-template-columns:repeat(2,minmax(0,1fr))}}.fo.n1{{grid-template-columns:minmax(0,760px)}}.fo img{{width:100%;aspect-ratio:4/3;object-fit:cover}}.fo p{{font-size:16px;margin-top:8px}}.fo b{{display:inline-block;padding:1px 9px;margin-right:4px;font-size:14px;background:var(--tile)}}.fo .fi{{background:light-dark(#7a1f3d,#8d2a4b);color:#fff}}.fo .se{{background:#123a2f;color:#fff;outline:1px solid light-dark(#123a2f,#3c6a5b)}}nav ol{{display:grid;grid-template-columns:repeat(2,auto);gap:0 32px;justify-content:start;list-style:decimal;padding-left:26px}}nav li{{padding-left:4px}}@media(max-width:700px){{.fo,.fo.n2{{grid-template-columns:1fr 1fr}}.fo.n1,nav ol{{grid-template-columns:1fr}}}}.tri{{grid-template-columns:1fr 1fr}}.tri img{{height:220px}}.tri figure:last-child{{grid-column:1/-1}}.sc li{{grid-template-columns:92px 1fr}}thead{{display:none}}tr{{display:grid;padding:14px 0;border-top:1px solid light-dark(#b9c7c0,#33443d)}}th,td{{border:0;padding:3px 0}}td::before{{content:attr(data-l) ": ";color:var(--dim)}}}}
@media(prefers-reduced-motion:reduce){{html{{scroll-behavior:auto}}}}
</style></head><body>
<header>{im('k-hogsmid','Станция Хогсмид из первого фильма').replace(' loading="lazy"','')}<div class="w"><h1>Гарри Поттер: семь серий</h1><p>Места из фильмов и сериала сложены вместе. Пять главных серий и две дополнительные. Вокзал с поездом ещё и длинное видео для YouTube. Метка под фото показывает, где место появилось: в фильме или в сериале.</p><nav aria-label="Серии"><ol>{nav}</ol></nav></div></header>
<main>{ser}
<div class="hb"><section class="w"><h2>Короткие вставки</h2><p class="lead">На серию не тянут, но подойдут внутрь других: скала Малем-Ков (была и в фильме, и в сериале), мост Миллениум, Лондонский зоопарк, мостик с огнями в Лутоне, дом Николя Фламеля, коридоры Глостера и Лакока, поместье Малфоев.</p></section></div>
<section class="w src"><h2 style="font-size:26px;color:var(--ink)">Источники</h2>
<p>Съёмки: {a('Алник','https://www.alnwickcastle.com/explore/on-screen/harry-potter')}, {a('Глостер','https://www.visitgloucester.co.uk/discover/blog/read/2021/11/20-years-of-movie-magic-harry-potter-and-the-philosophers-stone-scenes-filmed-in-gloucester-b119')}, {a('Большой зал','https://www.wbstudiotour.co.uk/the-great-hall/')}, {a('Лондон и другие места','https://ricksteves.com/watch-read-listen/read/articles/harry-potter-sites')}. История: {a('битва при Шрусбери',W+'Battle_of_Shrewsbury')}, {a('Генрих V',W+'Henry_V_of_England')}, {a('врач Брэдмор',W+'John_Bradmore')}, {a('виадук с лошадью',W+'Loch_nan_Uamh_Viaduct')}, {a('Николя Фламель',W+'Nicolas_Flamel')}. Сериал: {a('список мест','https://harrypottertvseries.com/locations/')}, {a('обзор с кадрами','https://www.atlasofwonders.com/2026/12/where-was-harry-potter-series.filmed.html')}, {a('маяк Тевеннек','https://fr.wikipedia.org/wiki/Phare_de_T%C3%A9vennec')}, {a('трактир',W+'Warren_House_Inn')}.</p>
<p>Кадры фильмов: Warner Bros., {a('Movie World Map',MW)}. Кадры сериала: HBO, {a('Atlas of Wonders',OB)}.</p><p>Фото с Wikimedia Commons, нажмите на имя, чтобы открыть оригинал: {fo}.</p></section></main></body></html>''')
