"""Страница-исследование «Гарри Поттер: настоящие здания» → stranica/index.html. python3 src_page.py"""
W='https://en.wikipedia.org/wiki/'; C='https://commons.wikimedia.org/wiki/File:'
def a(t,u): return f'<a href="{u}">{t}</a>'
def im(f,alt,cls=''): return f'<img src="f/{f}.jpg" alt="{alt}" loading="lazy"{" class="+cls if cls else ""}>'
SER=[
('alnwick-2','Алник: рыцарь Гарри и принц со шрамом','Внешний двор замка Алник, где снимали урок полётов','Двор, где Гарри впервые садится на метлу, 700 лет принадлежит семье Перси. В этой семье вырос настоящий рыцарь Гарри по прозвищу Хотспур. Он поднял мятеж и погиб в бою, а его 16-летний противник, тоже Гарри, получил стрелу в лицо и выжил.','Камень и стены, осады шотландцев, битва 1403 года, фильм',a('Замок',W+'Alnwick_Castle')+', '+a('Хотспур',W+'Henry_Percy_(Hotspur)')),
('kohem-2','Кохем: замок, который взорвали и построили заново','Замок Кохем над виноградниками Мозеля','В мае 1689 года французы подожгли замок, подвели мины и взорвали его. Почти 180 лет стояли руины, пока их не купил берлинский торговец железом Луи Равене и не построил сказочный замок с башнями. Авторы обзора локаций считают его самым похожим на Хогвартс из нового сериала.','Точно под название рубрики: замок уже однажды «построили заново»',a('Сайт замка','https://reichsburg-cochem.de/the-castle/?lang=en')+', '+a('обзор локаций','https://www.atlasofwonders.com/2026/12/where-was-harry-potter-series.filmed.html')),
('darem','Дарем: собор, ставший тюрьмой','Даремский собор на холме над городом','Двор с галереями и класс Макгонагалл, а башни собора вдохновили и сам Хогвартс. По легенде, монахи несли гроб святого Кутберта, и он вдруг стал неподъёмным: здесь и построили церковь. А в 1650 году в соборе заперли до трёх тысяч пленных шотландцев. Около 1700 умерли прямо внутри.','Как поднять каменные своды без кранов и чем кончилась та зима',a('Собор',W+'Durham_Cathedral')+', '+a('съёмки','https://www.durhamcathedral.co.uk/news/durham-cathedral-marks-20-years-as-a-harry-potter-filming-location')+', '+a('архитектура Хогвартса','https://www.hendricksarchitect.com/architecture/hogwarts-castle-architecture')),
('lakok-2','Лакок: «подземелье» Снегга, где жили монахини','Галерея монастыря Лакок','Класс зельеварения снимали в монастыре, который в XIII веке основала графиня Ела. Монахини жили здесь 300 лет, до закрытия монастыря в 1539 году. А в 1835-м хозяин дома Тальбот снял тут окно. Возможно, это старейший сохранившийся негатив в мире.','Богатая вдова, монахини, закрытие при Генрихе VIII, рождение фотографии',a('Лакок',W+'Lacock_Abbey')+', '+a('съёмки','https://www.nationaltrust.org.uk/discover/film-tv/explore-harry-potter-filming-locations')),
('hrustal','Хрустальный дворец: подземный ход к Гринготтсу','Хрустальный дворец в Сиднеме','Красно-белые своды банка в новом сериале очень похожи на подземный переход у Хрустального дворца. Сам дворец был втрое больше собора Святого Павла. Его построили для выставки 1851 года, потом разобрали и собрали на новом месте. В ноябре 1936 года он сгорел за ночь, а переход остался.','Дворец из стекла, переезд, пожар и уцелевшее подземелье',a('Дворец',W+'The_Crystal_Palace')+', '+a('станция и переход',W+'Crystal_Palace_(High_Level)_railway_station')),
]
ZD=[
('gloster','Глостерский собор','Коридоры Хогвартса. Отсюда же Гарри и Рон видят тень тролля.','Здесь самые старые сохранившиеся веерные своды. И здесь лежит король Эдуард II, свергнутый и умерший в замке Беркли в 1327 году.',W+'Gloucester_Cathedral'),
('zal','Зал Крайст-Чёрч, Оксфорд','Образец для Большого зала. Сам зал построили в студии, а в колледже снимали лестницу.','Колледж основал кардинал Уолси в 1525 году. В гражданскую войну тут заседал парламент Карла I. Здесь же преподавал Льюис Кэрролл.',W+'Christ_Church,_Oxford'),
('biblioteka','Библиотека герцога Хамфри, Оксфорд','Библиотека Хогвартса.','Герцог подарил университету больше 280 рукописей. Из них в библиотеке осталось только три.',W+"Duke_Humfrey%27s_Library"),
('lazaret','Школа богословия, Оксфорд','Больничное крыло.','Строили с 1427 по 1483 год. На потолке 455 резных замковых камней.',W+'Divinity_School,_Oxford'),
('most','Виадук Гленфиннан, Шотландия','По нему едет «Хогвартс-экспресс».','21 арка из бетона, 1897–1901 годы. По легенде, в опору упала лошадь с телегой. Их нашли радаром в 2001 году, но в другом виадуке той же дороги.',W+'Glenfinnan_Viaduct'),
('hardvik','Хардвик-холл','Поместье Малфоев.','Дом построила Бесс из Хардвика, одна из самых богатых женщин Англии, пережившая четырёх мужей. Окон так много, что о нём говорили: «больше стекла, чем стен».',W+'Hardwick_Hall'),
('lavenem','Лавенхэм','Годрикова впадина, разрушенный дом Поттеров.','Деревня разбогатела на сукне, потом торговля ушла, и на перестройку не осталось денег. Поэтому кривые дома XV–XVI веков дожили до нас.',W+'Lavenham'),
('flamel','Дом Николя Фламеля, Париж','В фильме его нет, но Фламель из «Философского камня» существовал.','Дом 1407 года, вероятно, самый старый в Париже. Настоящий Фламель был писцом, а алхимиком его сделала легенда.',W+'House_of_Nicolas_Flamel'),
]
NOW=[
('bridzh','Мост Миллениум, Лондон','Его рушат Пожиратели смерти в шестом фильме. Настоящий мост открыли в июне 2000 года и через два дня закрыли: он раскачивался под ногами. Чинили почти два года. А действие книги идёт в 1996-м, когда моста ещё не было.','https://www.slashfilm.com/1823804/harry-potter-filming-locations-explained'),
('sentpankras','Вокзал Сент-Панкрас','В фильме его фасад выдают за Кингс-Кросс. В 1960-х вокзал хотели снести. Его отстояли, и статус памятника он получил за 10 дней до начала сноса.',W+'St_Pancras_railway_station'),
('goatland','Станция Готленд','Это станция Хогсмид из первого фильма. Маленькая железная дорога в Йоркшире, где до сих пор ходят паровозы.',W+'Goathland_railway_station'),
('malham','Скала Малем-Ков','Сюда попадают Гарри и Гермиона в седьмом фильме, её же сняли в новом сериале. Когда-то тут падал ледниковый водопад высотой 80 метров. 6 декабря 2015 года он ненадолго вернулся.',W+'Malham_Cove'),
]
HBO=[
('Ластли, Девон','Годрикова впадина','Деревня с соломенными крышами, меньше 600 жителей.','пресса'),
('Кэджвит, Корнуолл','Рыбацкая деревня, где прячутся Дурсли','Настоящая рыбацкая бухта.','пресса'),
('Маяк Тевеннек, Бретань','Образец для убежища Дурслей на скале','Работает с 1875 года, без смотрителя с 1910-го. О нём ходит слава проклятого маяка.','пресса'),
('Уоррен-Хаус-Инн, Дартмур','Гостиница, куда Дурсли бегут от писем','Трактир 1845 года. По преданию, огонь в камине с тех пор не гас.','обзор локаций'),
('Чаринг-Кросс и Боро-Хай-стрит','Дорога к «Дырявому котлу»','Обычные лондонские улицы, рядом церковь Святого Георгия.','пресса'),
('Малем-Ков, Йоркшир','Волшебники празднуют ночью','Была и в фильмах, и в сериале.','фанаты'),
]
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
olton|Hogwarts_Express_at_York.jpg'''.split('\n')]}
AV={'alnwick-1':'Benjamin Smith, CC BY-SA 4.0','alnwick-2':'Benjamin Smith, CC BY-SA 4.0','kanaletto':'Каналетто','hotspur':'Benjamin Smith, CC BY-SA 4.0','shrusberi':'из книги Томаса Пеннанта','princ':'миниатюра XV века','volshebnik':'портрет графа','darem':'mattbuck, CC BY-SA 2.0','gloster':'Geni, CC BY-SA 4.0','lakok-2':'Diliff, CC BY-SA 3.0','zal':'chensiyuan, CC BY-SA 4.0','biblioteka':'Diliff, CC BY-SA 3.0','lazaret':'Diliff, CC BY-SA 3.0','most':'Matthieu Riegler, CC BY 3.0','hardvik':'Tony Hisgett, CC BY 2.0','lavenem':'SuffolkEditor73, CC BY-SA 4.0','flamel':'Thiebes, CC BY 3.0','kohem-2':'Steffen Schmitz, CC BY-SA 3.0','hrustal':'Филип Деламотт','bridzh':'Touarise, CC BY-SA 4.0','malham':'Tom Corser, CC BY-SA 3.0','goatland':'Subarite, CC BY-SA 2.0','sentpankras':'Colin, CC BY-SA 3.0','klyuatr':'Diliff, CC BY-SA 3.0','uorkvort':'Draco2008, CC BY 2.0','genrih':'портрет Генриха V','kutbert':'Kaihsu Tai','lakok-zal':'Diliff, CC BY-SA 3.0','lestnica':'Jonas Magnus Lystad','kings':'The wub, CC BY-SA 4.0','olton':'Dashwortley'}
SC=[('Хук','Гарри садится на метлу во дворе замка. А если в этом замке правда вырос рыцарь по имени Гарри?'),
('Завязка','Граница с Шотландией, набеги каждый год. Нужна крепость. Около 1096 года её ставят из земли и дерева, к 1157-му она уже каменная.'),
('Стройка','Холм, ров, круглая башня из камня, ворота-ловушка. Внутри зал, кухня и колодец.'),
('Проверка','1174 год: шотландский король Вильгельм Лев осаждает замок, и его самого берут в плен под стенами.'),
('Герой','Гарри Перси. Рыцарь с 12 лет. Шотландцы прозвали его Хотспур, «горячая шпора». Он помогает новому королю взойти на трон, а потом поднимает против него мятеж.'),
('Поворот','21 июля 1403 года, Шрусбери. Против него выходит 16-летний принц Гарри. Стрела попадает принцу в лицо, но он остаётся в бою.'),
('Развязка','Хотспур убит. Принца спасает врач Джон Брэдмор: мёд в рану и специальный винт, чтобы достать наконечник. Мальчик, который выжил, станет королём Генрихом V.'),
('Финал','Замок стоит, Перси владеют им до сих пор. Во дворе учат «летать» на мётлах.')]
OB='https://www.atlasofwonders.com/2026/12/where-was-harry-potter-series.filmed.html'
GL=[
('zal','Большой зал','Зал колледжа Крайст-Чёрч в Оксфорде','В 1525 году кардинал Уолси, второй человек в стране после короля, закрывает монастырь и строит на его месте самый роскошный колледж Англии. Через четыре года король Генрих VIII отнимает у него всё. Уолси падает, а стройка замирает на 140 лет. Зал успели закончить, и в гражданскую войну в нём заседал парламент Карла I.','Взлёт и падение кардинала, балки потолка без единой колонны, король-беглец за столом',a('колледж',W+'Christ_Church,_Oxford')+', '+a('зал в студии','https://www.wbstudiotour.co.uk/the-great-hall/'),'В самом зале не снимали: для фильма построили похожий в студии. А вот лестница перед ним настоящая.'),
('olton','Хогвартс-экспресс','Паровоз «Олтон-холл» номер 5972','Настоящий паровоз построили в 1937 году. В 1963-м его списали и продали на металлолом. На свалке он простоял до 1981 года, потом его выкупили, починили, и в 1998-м он снова поехал. А вскоре стал самым известным паровозом мира.','Паровоз со свалки. Строим его: котёл, огонь, пар, поршень, колёса',a('паровоз',W+'GWR_4900_Class_5972_Olton_Hall')+', '+a('виадук',W+'Glenfinnan_Viaduct'),'Паровозы этой дороги были зелёными, красным его перекрасили для кино.'),
('lavenem','Годрикова впадина','Деревня Лавенхэм','В конце XV века эта деревня была одной из самых богатых в стране: она платила налогов больше, чем города Йорк и Линкольн. Всё благодаря синему сукну. Потом мода прошла, деньги кончились, и перестраивать дома стало не на что. Поэтому они стоят кривые до сих пор.','Деревянный каркас, почему дома кривые, богатство и крах за одну жизнь',a('Лавенхэм',W+'Lavenham')+', '+a('съёмки','https://www.nationaltrust.org.uk/discover/film-tv/explore-harry-potter-filming-locations'),'Дом Поттеров в первом фильме другой, он в деревне Лакок. В сериале тоже другая деревня, Ластли.'),
]
PUT=[('kings','Кингс-Кросс','Настоящий вокзал, 1852 год. Отсюда отходит поезд, перрон снимали здесь.'),('sentpankras','Сент-Панкрас','Соседний вокзал. В фильме его красивый фасад выдают за Кингс-Кросс.'),('most','Виадук Гленфиннан','Дорога в Хогвартс: 21 арка из бетона.'),('goatland','Готленд','Приехали: это станция Хогсмид.')]
ODN=[
('klyuatr','Коридоры Хогвартса','Глостерский собор. Самые старые сохранившиеся веерные своды, 14 век. Здесь похоронен свергнутый король Эдуард II.',W+'Gloucester_Cathedral'),
('lazaret','Больничное крыло','Школа богословия в Оксфорде. Строили 56 лет, с 1427 по 1483 год. На потолке 455 резных камней.',W+'Divinity_School,_Oxford'),
('hardvik','Поместье Малфоев','Хардвик-холл. Его построила Бесс, которая четырежды выходила замуж и стала одной из самых богатых женщин Англии.',W+'Hardwick_Hall'),
('lakok-2','Подземелье Снегга','Монастырь Лакок. Коридор с фото, 300 лет монахинь и один из первых фотоснимков в мире.',W+'Lacock_Abbey'),
('alnwick-2','Двор, где учат летать','Замок Алник. Здесь история двух Гарри: рыцаря и принца со стрелой в лице.',W+'Alnwick_Castle'),
]
HB=[
('s-hogvarts','Хогвартс и замок Кохем','Сверху Хогвартс из сериала, снизу Кохем в Германии. Замок взорвали в 1689 году и построили заново к 1877-му.','Сходство заметил сайт'),
('s-svody','Гринготтс и подземный переход','Переход к Хрустальному дворцу в Лондоне, 1865 год. Дворец сгорел в 1936-м, а переход остался.','Сходство заметил сайт'),
('s-dveri','Двери Гринготтса','Внизу бронзовые двери собора Саграда Фамилия в Барселоне.','Сходство заметил сайт'),
('s-lustleigh','Годрикова впадина: Ластли','Деревня в Девоне, соломенные крыши, меньше 600 жителей.','Пресса'),
('s-mayak','Убежище Дурслей: маяк Тевеннек','Маяк в Бретани, работает с 1875 года. О нём ходит слава проклятого. В сериале его нарисовали по настоящему.','Пресса'),
('s-kadzhvit','Рыбацкая деревня: Кэджвит','Корнуолл. Настоящая бухта с лодками.','Пресса'),
('s-gostinica','Гостиница Дурслей: Уоррен-Хаус-Инн','Трактир 1845 года. По преданию, огонь в камине с тех пор не гас.','Обзор локаций'),
('s-hogsmid','Станция Хогсмид','Декорация в Большом Виндзорском парке, с настоящими рельсами.','Пресса'),
('s-vokzal','Кингс-Кросс','Настоящий вокзал, перрон между путями 4 и 5.','Пресса'),
('s-kotel','Дорога к «Дырявому котлу»','Улица Боро-Хай-стрит, вдали церковь Святого Георгия.','Пресса'),
('s-malem','Ночь праздника: Малем-Ков','Скала в Йоркшире. Была и в седьмом фильме.','Фанаты'),
('s-most-ogni','Мост с огнями','Подвесной мостик в парке города Лутон.','Фанаты'),
('s-zoo','Зоопарк','Лондонский зоопарк. Его же снимали в первом фильме.','Пресса'),
]
SP=[
('s-viaduk','Виадук в сериале','В кадре явно виадук, похожий на Гленфиннан. Один сайт называет его прямо, другой пишет, что съёмок там не было. Возможно, это графика.'),
('uorkvort','Где родился рыцарь Хотспур','Называют Алник и этот замок, Уоркворт. Оба принадлежали семье Перси.'),
('genrih','Шрам принца Гарри','Врач описал, как доставал стрелу из лица. Но на портретах шрама нет, а на самом известном король повёрнут одной стороной.'),
('kutbert','Гроб святого Кутберта','Легенда Дарема: гроб вдруг стал неподъёмным, и на этом месте построили церковь. На фото памятник монахам, которые его несли.'),
('lakok-zal','Где был класс Снегга','Это комнаты монастыря, а не подвал. Источники называют разные залы. На фото один из них, зал капитула: пишут, что тут стояло зеркало Еиналеж.'),
('hrustal','Кто строил подземный переход','Рассказывают, что мастера соборов из Италии. Подтверждения этому нет. На фото сам Хрустальный дворец.'),
]
ES=[('darem','Даремский собор','Башни собора вдохновили создателей Хогвартса. В 1650 году здесь заперли до трёх тысяч пленных, около 1700 умерли.',W+'Durham_Cathedral'),('biblioteka','Библиотека Хогвартса','Библиотека герцога Хамфри в Оксфорде. Он подарил больше 280 рукописей, осталось три.',W+"Duke_Humfrey%27s_Library"),('bridzh','Мост Миллениум','Его рушат в шестом фильме. Настоящий закрыли через два дня после открытия: он раскачивался.',W+'Millennium_Bridge,_London'),('flamel','Дом Николя Фламеля','Париж, 1407 год. Настоящий Фламель был писцом, а алхимиком его сделала легенда.',W+'House_of_Nicolas_Flamel')]
gl=''.join(f'<li>{im(f,al)}<div><h3>{t}</h3><p class="s">{al}</p><p>{x}</p><p class="k">{k}</p><p>{o}</p><p class="s">Источники: {sr}</p></div></li>' for f,t,al,x,k,sr,o in GL)
kar=lambda L:''.join(f'<li>{im(f,t)}<h3>{a(t,u)}</h3><p>{x}</p></li>' for f,t,x,u in L)
put=''.join(f'<li>{im(f,t)}<h3>{t}</h3><p>{x}</p></li>' for n,(f,t,x) in enumerate(PUT,1))
hb=''.join(f'<li>{im(f,t)}<h3>{n}. {t}</h3><p>{x}</p><p class="s">{z}</p></li>' for n,(f,t,x,z) in enumerate(HB,1))
sp=''.join(f'<li>{im(f,t)}<h3>{n}. {t}</h3><p>{x}</p></li>' for n,(f,t,x) in enumerate(SP,len(HB)+1))
sc=''.join(f'<li><b>{n}</b><p>{x}</p></li>' for n,x in SC)
fo=', '.join(a(AV[k],C+v) for k,v in LAB.items() if k not in ('kanaletto','volshebnik','alnwick-1','kohem-2','malham','gloster'))
open(__file__.rsplit('/',1)[0]+'/stranica/index.html' if '/' in __file__ else 'stranica/index.html','w').write(f'''<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Гарри Поттер: настоящие здания</title>
<meta name="claude:search" content="Исследование для рубрики «Строим заново»: настоящие замки, соборы и другие места из фильмов о Гарри Поттере и нового сериала HBO, и что там происходило на самом деле. Три главные серии (Большой зал, Хогвартс-экспресс, Годрикова впадина), ещё пять тем, места из сериала с фото и спорные места по номерам.">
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
.main{{background:var(--deep);color:#fff}}.main a:hover{{color:#fff}}.tri{{display:grid;grid-template-columns:3fr 3fr 4fr;gap:16px;margin:28px 0}}.tri img{{width:100%;height:340px;object-fit:cover;object-position:50% 20%}}figure{{margin:0}}figcaption{{font-size:15px;padding-top:8px;color:#cfe0d8}}
.sc{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 40px}}.sc li{{display:grid;grid-template-columns:104px 1fr;gap:14px;padding:14px 0;border-top:1px solid #ffffff38}}
.zd{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,255px),1fr));gap:36px 24px;margin-top:28px}}.zd li{{display:grid;gap:10px;align-content:start}}.zd img{{width:100%;aspect-ratio:4/3;object-fit:cover}}.zd p{{font-size:16px}}.zd h3{{font-size:22px}}.big{{grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr))}}.big img{{height:auto;aspect-ratio:auto}}.put{{margin-top:56px;font-size:28px}}
.hb{{background:var(--tile)}}table{{border-collapse:collapse;width:100%;margin-top:22px}}th,td{{text-align:left;vertical-align:top;padding:13px 16px 13px 0;border-top:1px solid light-dark(#b9c7c0,#33443d)}}thead th{{border:0;font-size:15px;color:var(--dim);font-weight:400}}
.no li{{padding:12px 0;border-top:1px solid var(--line);max-width:84ch}}.no ul{{margin-top:20px}}.src{{font-size:15px;color:var(--dim)}}.src p{{max-width:90ch;margin-top:12px}}
@media(max-width:760px){{.ser li,.sc{{grid-template-columns:1fr}}.tri{{grid-template-columns:1fr 1fr}}.tri img{{height:220px}}.tri figure:last-child{{grid-column:1/-1}}.sc li{{grid-template-columns:92px 1fr}}thead{{display:none}}tr{{display:grid;padding:14px 0;border-top:1px solid light-dark(#b9c7c0,#33443d)}}th,td{{border:0;padding:3px 0}}td::before{{content:attr(data-l) ": ";color:var(--dim)}}}}
@media(prefers-reduced-motion:reduce){{html{{scroll-behavior:auto}}}}
</style></head><body>
<header>{im('lestnica','Лестница колледжа Крайст-Чёрч').replace(' loading="lazy"','')}<div class="w"><h1>Гарри Поттер: настоящие здания</h1><p>Ваш выбор разложен по местам: три главные серии и ещё пять. Дальше фото из сериала и спорные места, они пронумерованы. Напишите номера, которые берём.</p><nav aria-label="Разделы"><a href="#glavnye">Главные</a><a href="#ostalnye">Ещё пять</a><a href="#serial">Из сериала</a><a href="#spor">Спорные</a><a href="#eshe">Запас</a></nav></div></header>
<main><section class="w" id="glavnye"><h2>Главные серии</h2><p class="lead">Первой я бы ставил Большой зал: его узнают с одного кадра.</p><ol class="ser">{gl}</ol>
<h3 class="put">Вокзал и станция едут в серию про экспресс</h3><p class="lead">Их лучше объединить с поездом: получается одна дорога от Лондона до Хогвартса. Только Готленд не внутренность вокзала. Это отдельная станция в Йоркшире, на неё поезд приезжает.</p><ul class="zd">{put}</ul></section>
<div class="hb"><section class="w" id="ostalnye"><h2>Ещё пять серий</h2><ul class="zd">{kar(ODN)}</ul></section></div>
<section class="w" id="serial"><h2>Места из сериала</h2><p class="lead">Где фото двойное, сверху кадр сериала, снизу настоящее место. HBO официальный список не публиковал, поэтому под каждым указано, откуда известно.</p><ul class="zd big">{hb}</ul><p class="s" style="margin-top:28px">Кадры сериала: HBO. Сравнения и часть фото: {a('Atlas of Wonders',OB)}. Места: {a('список с источниками','https://harrypottertvseries.com/locations/')}.</p></section>
<div class="hb"><section class="w" id="spor"><h2>Спорные места</h2><p class="lead">Их можно брать, но говорить осторожно: «по легенде», «похоже». Номера продолжаются, чтобы не путаться.</p><ul class="zd big">{sp}</ul></section></div>
<section class="w" id="eshe"><h2>В запасе</h2><ul class="zd">{kar(ES)}</ul></section>
<div class="main" id="pervaya"><section class="w"><h2>Заготовка для Алника: два Гарри</h2><p class="lead">Когда дойдём до серии про двор с метлой, история уже собрана. В книге есть мальчик, который выжил, и у него шрам. В 1403 году это почти случилось с принцем Гарри.</p>
<div class="tri"><figure>{im('hotspur','Памятник Гарри Хотспуру в Алнике')}<figcaption>Гарри Хотспур, памятник в Алнике</figcaption></figure><figure>{im('princ','Миниатюра: молодой Генрих Пятый в синем')}<figcaption>Принц Гарри, будущий Генрих V</figcaption></figure><figure>{im('shrusberi','Старинный рисунок битвы при Шрусбери')}<figcaption>Битва при Шрусбери, 21 июля 1403 года</figcaption></figure></div>
<ol class="sc">{sc}</ol></section></div>
<section class="w src"><h2 style="font-size:26px;color:var(--ink)">Источники</h2>
<p>Съёмки: {a('Алник','https://www.alnwickcastle.com/explore/on-screen/harry-potter')}, {a('Глостер','https://www.visitgloucester.co.uk/discover/blog/read/2021/11/20-years-of-movie-magic-harry-potter-and-the-philosophers-stone-scenes-filmed-in-gloucester-b119')}, {a('Большой зал','https://www.wbstudiotour.co.uk/the-great-hall/')}, {a('Лондон и другие места','https://ricksteves.com/watch-read-listen/read/articles/harry-potter-sites')}. История: {a('битва при Шрусбери',W+'Battle_of_Shrewsbury')}, {a('Генрих V',W+'Henry_V_of_England')}, {a('врач Брэдмор',W+'John_Bradmore')}, {a('виадук с лошадью',W+'Loch_nan_Uamh_Viaduct')}, {a('Николя Фламель',W+'Nicolas_Flamel')}. Сериал: {a('список мест','https://harrypottertvseries.com/locations/')}, {a('обзор с кадрами','https://www.atlasofwonders.com/2026/12/where-was-harry-potter-series.filmed.html')}, {a('маяк Тевеннек','https://fr.wikipedia.org/wiki/Phare_de_T%C3%A9vennec')}, {a('трактир',W+'Warren_House_Inn')}.</p>
<p>Фото с Wikimedia Commons, нажмите на имя, чтобы открыть оригинал: {fo}.</p></section></main></body></html>''')
