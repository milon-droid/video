# Общая страница: 43 инструмента. python3 stranica.py <mp> <w2> <web lib9> <куда>
import re,os,sys,html,shutil,subprocess,json
MP,W2,W9,O=sys.argv[1:5]; H=os.path.dirname(os.path.abspath(__file__)); os.makedirs(O,exist_ok=True); from PIL import Image
s=open(H+'/../lib7/index.html').read(); head=s[:s.index('<body>')]; js=s[s.index('<script>{'):]; tail=s[s.rindex('<section',0,s.index('id="note"')):s.index('<script>{')]
head=head.replace('Блэкаут: что умеют библиотеки','Блэкаут: все 43 инструмента').replace(re.search(r'content="(Пробы[^"]*)"',head)[1],'Все 43 инструмента сериала «Блэкаут»: у каждого проба возможностей и применение в кадре, ролики, картинки и звук. Тёмная страница, автор отмечает подходящее и копирует ответ.')
head=head.replace('</style>','''.tl2{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px;margin-top:18px}.tl2 figure{margin:0}.tl2 .w{grid-column:span 2}.tl2 img,.tl2 video{width:100%;height:auto;display:block;border-radius:4px;background:#05070d}.tl2 figcaption{margin-top:8px;font-size:15px;line-height:1.4}.tl2 b{display:block;font-size:13px;font-weight:600;color:#9fb0cc}.tl2 .s b{color:#ffaa5e}.gr{font-size:clamp(26px,4vw,40px)}section.t{padding-bottom:28px;border-top:1px solid #ffffff1f}section.t>h2{margin-top:0}@media(max-width:900px){.tl2{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}}</style>''')
js=js.replace("'blackout-lib7'","'blackout-43'").replace('<script>{',"<script>{const io=new IntersectionObserver(L=>L.forEach(e=>{const v=e.target;if(e.isIntersecting&&!matchMedia('(prefers-reduced-motion:reduce)').matches)v.play().catch(()=>{});else v.pause()}),{threshold:.35});document.querySelectorAll('video[muted]').forEach(v=>{io.observe(v);v.onclick=()=>v.paused?v.play():v.pause()});",1)
bt=lambda n:f'<div class="row"><button type="button" data-n="{n}" data-v="да" aria-pressed="false">Берём</button><button type="button" data-n="{n}" data-v="нет" aria-pressed="false">Нет</button></div>'
F=set(); miss=[]
def find(f):
    for d in (MP,W2,W9,H+'/../lib7/k',H+'/../lib8/k'):
        for e in ('.mp4','.mp3','.jpg'):
            if '/' not in f and os.path.exists(f'{d}/{f}{e}'): return f'{d}/{f}{e}'
def med(q):
    f,t=q[0],q[1]; ser=len(q)>2; src=q[3] if len(q)>3 else ''; p=(f'{H}/../{src}/k/{f}.jpg' if src else find(f))
    if not p or not os.path.exists(p): miss.append(f); return ''
    e=p[-4:]; n=(src.replace('/','')+'-' if src else '')+f; F.add(n+e); shutil.copy(p,f'{O}/{n}{e}'); tag='В сериале' if ser else 'Проба'
    if e=='.mp3': m=f'<audio controls preload="none" src="{n}.mp3" style="width:100%"></audio>'; wide=0
    elif e=='.mp4':
        a,b=map(int,subprocess.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height','-of','csv=p=0',p],text=True).strip().strip(',').split(',')[:2]); d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p])); subprocess.run(['ffmpeg','-v','error','-y','-ss',str(d*.55),'-i',p,'-frames:v','1','-q:v','4',f'{O}/{n}-p.jpg']); F.add(n+'-p.jpg'); wide=a>b
        m=f'<video src="{n}.mp4" poster="{n}-p.jpg" width="{a}" height="{b}" style="aspect-ratio:{a}/{b}" {"controls" if f=="rot" else "muted"} loop playsinline preload="none"></video>'
    else:
        a,b=Image.open(p).size; wide=a>b; m=f'<img src="{n}.jpg" alt="{html.escape(t)}" loading="lazy" width="{a}" height="{b}">'
    return f'<figure class="{"w" if wide else ""}{" s" if ser else ""}">{m}<figcaption><b>{tag}</b>{t}</figcaption></figure>'
C=1
G=[('Основа','osn',[
('Remotion','Собирает кадры, героев, текст и звук в ролик. На нём сделаны обе серии.',[('rot','Герой, фон, свет, титры и голос в одном кадре. Включи звук.',C),('K6','Нурс и девочка в пустом магазине',C)]),
('Blender','Строит настоящие комнаты и улицы, ставит свет и камеру.',[('bl-kist','Комната в 3D, она же после нашей кисти, она же с героями'),('K5','Подъезд сверху',C)]),
('Three.js','Трёхмерные сцены, которые считаются за секунды, а не минуты.',[('rap','Магазин с тенями и контуром'),('almaty','Настоящие дома и горы Алматы',C)]),
('FFmpeg','Монтаж, склейка, скорость, цвет, громкость.',[('zamedl','Падение полок, потом втрое медленнее: промежуточные кадры он дорисовал'),('iskry','Сложил искры с готовым кадром',C)]),
('Qwen3-TTS','Озвучка с ударениями. Каждому герою свой голос.',[('vo-bek','Бека',C),('vo-derzhi','«Держи его!»',C),('vo-serga','Про серёжки',C)])]),
('Герои','ger',[
('Rhubarb','Слушает реплику и ставит рот под каждый звук.',[('g1','Девять форм рта'),('g3','Крик по звукам',C)]),
('MediaPipe','Снимает движение человека с обычного видео.',[('dvizhenie','Слева актёр, справа Диас и Аружан'),('mp2','Аружан спорит как живая',C)]),
('perfect-freehand','Линия с нажимом: толще, тоньше, как рукой.',[('l1','Обычный контур и живой'),('l3','Палец по пыльному стеклу',C)])]),
('Картинка и камера','kam',[
('Depth Anything','Понимает по плоской картинке, что ближе, а что дальше.',[('glubina','Фото и рисунок ожили'),('depth-nash','Туман и фонарь на нашем кадре',C)]),
('rembg','Сам вырезает предмет с фото.',[('rembg','Верблюд с фото NASA переехал на другую дорогу',C)]),
('Pixi Filters','Готовые эффекты поверх кадра.',[('px-volna','Ударная волна на трассе',C),('px-luchi','Пыль и лучи у кафе',C),('px-ekran','Помехи старого экрана'),('px-ryvok','Рывок к героям',C)]),
('postprocessing','Глубина резкости, свечение, плёнка.',[('post','Одна сцена, три вида'),('focus','Фокус уходит с коробки на полки'),('svechi','Свеча у окна, потом тёмный город',C)]),
('Theatre.js','Ведёт камеру по точкам без рывков.',[('flight','От потолка к полу'),('prolet','Пролёт над тёмным Алматы',C)]),
('gl-transitions','Около пятисот открытых переходов.',[('t13','Часть коллекции'),('perehody','Пять переходов между новыми кадрами',C)]),
('Blender Freestyle','Обводит 3D тушью, картинка остаётся рисунком.',[('liniya','Одна улица, три вида'),('tush','Диас идёт по улице тушью',C)]),
('Culori','Подбирает цвета так, чтобы ночь не превращалась в грязь.',[('W03','Свой цвет у каждой линии сюжета',C)]),
('Flubber','Плавно превращает один предмет в другой.',[('W01','Три превращения'),('morf','Телефон погас, зажглась свеча',C)])]),
('Физика и природа','fiz',[
('Mantaflow','Настоящие огонь, дым и вода.',[('o2','Взрыв по фазам'),('o4','Туман, вода, кофе'),('bochka','Бочка в переходе',C)]),
('Rapier 2D','Вес и столкновения для рисованных предметов.',[('zoloto','Золото из сумки',C),('zator','КамАЗ и затор сверху',C),('f3','Стена')]),
('Matter.js','Ткань, верёвки, листья.',[('f7','Ткань на ветру'),('steklo','Волна у кафе: ткань рвётся, стекло летит',C)]),
('Rapier 3D','Те же падения, но в объёме.',[('rap','Полки падают в магазине',C)]),
('Taichi','Снег и песок из тысяч частиц.',[('tch-snow','Бампер пробивает занос'),('tch-sand','Песок накрывает машину'),('zanos','Алихан и Бека видят, как машина бьёт занос',C)]),
('three.quarks','Искры, пепел, пыль.',[('quarks','Оборванный провод'),('iskry','Искры в переходе',C)]),
('D3 Delaunay','Ломает стекло и лёд на настоящие осколки.',[('W06','Три шага трещины'),('led','Лёд под Алиханом и Бекой',C)]),
('Visibility Polygon','Считает, куда достаёт свет и кого видно.',[('W05','Три положения фонаря'),('luch','Нурс и девочка прячутся за полками',C)]),
('Yuka','Каждый в толпе сам решает, куда бежать.',[('W13','Спокойно, паника, стая'),('tolpa','Люди бегут от огня',C)]),
('Simplex Noise','Ветер: волны по траве, снегу, дыму.',[('W11','Трава, позёмка, сияние'),('trava','Дорога на запад',C)])]),
('Буквы, рисунок, предметы','ris',[
('OpenType','Буквы как предметы: внутри окна, лампы, трещины.',[('W04','Четыре надписи'),('okna','Титр: город гаснет, одно окно горит',C)]),
('Rough.js','Рисует как ручкой в тетради.',[('plan','План Нурса рисуется сам',C)]),
('p5.brush','Акварель, мел, карандаш.',[('akvarel','Кисти'),('risunok','Рисунок девочки',C)]),
('Zdog','Простые предметы, которые крутятся.',[('zdog','Фонарь, приёмник, грузовик'),('les','Фонарь в руке качается',C)]),
('EZ-Tree','Деревья любой породы и возраста.',[('derevya','Осень, зима, ветер'),('K-les','Голые деревья зимой',C)]),
('Manim','Понятные движущиеся схемы.',[('manim','Что было в 1962-м, для объяснения Алихана',C)])]),
('Настоящие места и небо','mir',[
('Overpass','Дома и улицы с настоящей карты.',[('k4','Угол у «Арасана»'),('k1','Путь героев',C)]),
('Terrain Tiles','Настоящие высоты гор.',[('W07','Карта гор'),('gory','Горы над Алматы на рассвете',C)]),
('Wave Function Collapse','Достраивает район по образцу.',[('W12','Два района из одних правил'),('wfc','Чужой город на пути героев',C)]),
('NASA','Ночные снимки Земли и фото Байконура.',[('W09','Тьма идёт по стране',C),('K2','Кадр от фото NASA',C)]),
('OSRM','Настоящие дороги и расстояния.',[('W08','Весь маршрут'),('put','До Кызылорды: километры и дни',C)]),
('satellite.js','Где сейчас спутник или станция.',[('W10','Экипаж МКС видит тёмную страну',C)]),
('astronomy-engine','Луна и звёзды по дате и месту.',[('n2','Созвездия над горами'),('luna','Ночь серии по настоящей луне',C)])]),
('Звук','zvu',[
('Tone.js','Музыка и звуки с нуля.',[('tone-gitara','Гитара для дороги'),('tone-impuls','Момент импульса',C)]),
('Pedalboard','Одна реплика в разных местах.',[('pb-0-chistyi','Чистый голос'),('pb-1-raciya','Рация',C),('pb-2-tunnel','Переход',C),('pb-3-za-dveryu','За дверью',C),('pb-4-lampovoe-radio','Старое радио',C)]),
('Demucs','Отделяет голос от музыки и шума.',[('dm-0-vse','Как было'),('dm-1-golos','Только голос'),('dm-2-bez-golosa','Без голоса'),('dm-s2','Ругань из серии 2, как есть',C),('dm-s2-golos','Она же, только голоса',C)])])]
o='<body><header><h1>Все 43 инструмента</h1><p>Старые и новые вместе. У каждого показано, что он умеет и как выглядит в сериале. Ролики запускаются сами, когда до них долистаешь, нажатие ставит на паузу.</p><nav>'+''.join(f'<a href="#{i}">{t}</a>' for t,i,_ in G)+'</nav></header>'; n=0; bez=[]
for t,i,L in G:
    o+=f'<section id="{i}" class="alt"><h2 class="gr">{t}</h2></section>'
    for nm,p,M in L:
        n+=1; o+=f'<section class="t"><h2>{n}. {nm}</h2><p>{p}</p><div class="tl2">'+''.join(med(q) for q in M)+f'</div>{bt(n)}</section>'
        if not any(len(q)>2 for q in M): bez.append(nm)
o+='<section><p>Фото и ночные снимки: NASA. Карта и дома: © OpenStreetMap contributors. Высоты: Terrain Tiles. Актёры и звук для проб: «Tears of Steel», (CC) Blender Foundation, mango.blender.org, CC BY 3.0.</p></section>'
open(O+'/index.html','w').write(head+o+tail+js); [os.remove(f'{O}/{f}') for f in os.listdir(O) if f not in F|{'index.html'}]
print('инструментов',n,'файлов',len(F),'нет:',miss,'без применения:',bez,round(sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O))/1e6,1),'МБ')
