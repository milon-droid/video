# Сводка по 43 инструментам: что в сериях, дубли, что ещё умеют. python3 stranica.py <куда>
import re,os,sys,html; from PIL import Image
O=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); os.makedirs(O,exist_ok=True)
s=open(H+'/../lib7/index.html').read(); head=s[:s.index('<body>')]; js=s[s.index('<script>{'):]; tail=s[s.rindex('<section',0,s.index('id="note"')):s.index('<script>{')]
head=head.replace('Блэкаут: что умеют библиотеки','Блэкаут: что берём из 43').replace(re.search(r'content="(Пробы[^"]*)"',head)[1],'Сводка по 43 инструментам сериала «Блэкаут»: что уже работает в двух сериях, кто повторяет друг друга и кто лучше, что ещё умеет каждый. Автор отмечает подходящее и копирует ответ.')
head=head.replace('</style>','''table{width:100%;border-collapse:collapse;margin-top:18px}th,td{text-align:left;vertical-align:top;padding:12px 16px 12px 0;border-top:1px solid #ffffff24;line-height:1.45}th{font-weight:600}thead th{border:0;color:#9fb0cc;font-size:14px}td b{color:#ffaa5e}td.no{color:#8d9bb3}
.fl{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 6px}.in{display:grid;grid-template-columns:104px minmax(0,1fr) auto;gap:20px;padding:20px 0;border-top:1px solid #ffffff24;align-items:start}.in[hidden]{display:none}.in>img{width:104px;height:140px;object-fit:cover;border-radius:4px;display:block}.in h3{margin:0 0 4px}.in p{margin:0 0 6px;max-width:68ch}.in .st{font-size:14px;font-weight:600;color:#9fb0cc}.st.r{color:#8fd6a0}.st.b{color:#ffaa5e}.st.u{color:#f09a8c}.in .row{margin:0;white-space:nowrap}.in p span{color:#9fb0cc}ol.go{padding-left:1.3em}ol.go li{margin:10px 0;max-width:68ch;line-height:1.5}
table.tb{max-width:none;table-layout:auto}table.tb td,table.tb th{width:auto!important;max-width:none;white-space:normal}table.tb td{color:inherit!important;font-weight:400!important}table.tb td b{font-weight:600}table.tb td.no{color:#9fb0cc!important}@media(max-width:760px){.in{grid-template-columns:76px minmax(0,1fr);gap:14px}.in>img{width:76px;height:102px}.in .row{grid-column:2}thead{display:none}tr{display:block;padding:14px 0;border-top:1px solid #ffffff24}th,td{display:block;border:0;padding:2px 0}td[data-l]::before{content:attr(data-l)": ";color:#9fb0cc}}</style>''')
js=js.replace("'blackout-lib7'","'blackout-svod'").replace('<script>{',"<script>{const fb=document.querySelectorAll('[data-f]'),ro=document.querySelectorAll('.in');fb.forEach(b=>b.onclick=()=>{fb.forEach(x=>x.setAttribute('aria-pressed',x===b));let c=0;ro.forEach(r=>{r.hidden=b.dataset.f!=='all'&&!r.dataset.s.split(' ').includes(b.dataset.f);c+=!r.hidden});document.getElementById('cnt').textContent='Показано: '+c});",1)
t10=open(H+'/../lib10/stranica.py').read(); ns={'C':1}; exec(t10[t10.index('\nG=[')+1:t10.index("\no='<body>")],ns); G=ns['G']
# имя: (метка, что ещё умеет, замечание)
D={'Remotion':('r','субтитры по словам, прозрачное видео, много версий ролика из одного шаблона',''),
'Blender':('b','волосы, одежда, рисование кистью прямо в 3D, привязка рисунка к движению настоящей камеры','В серии не вошёл: на нём раскадровки и 3D-отрывок.'),
'Three.js':('r','настоящие тени от фар, отражения в лужах, толпа из тысяч фигур','В серии 2 рисует водителей в машинах.'),
'FFmpeg':('r','стабилизация съёмки, удаление зелёного фона, цветовые фильтры как в кино, чистка шума',''),
'Qwen3-TTS':('r','новый голос по описанию, копия голоса по образцу, эмоции по указанию','Озвучка серии 2.'),
'Rhubarb':('b','больше ничего, только губы','Сейчас рот открывается по громкости. Рты для героев уже нарисованы.'),
'MediaPipe':('b','пальцы, мимика, несколько человек сразу, вырезание человека из фона','Снимать в полный рост.'),
'perfect-freehand':('s','подпись, граффити, следы, дым одной линией',''),
'Depth Anything':('b','резкость на нужном герое, снег между героем и фоном, объём из фото',''),
'rembg':('s','вырезает и людей, обрабатывает много фото подряд',''),
'Pixi Filters':('b','обводка, старая плёнка, комикс, замена цвета, жар над огнём',''),
'postprocessing':('s','лучи солнца, сглаживание, цветокоррекция','Только для 3D, рисованный контур мылит.'),
'Theatre.js':('u','ведёт по шкале не только камеру, но и свет, и предметы','Remotion уже ведёт камеру сам.'),
'gl-transitions':('s','можно написать свой переход, например «свет гаснет по кварталам»',''),
'Blender Freestyle':('u','разная линия для героя и фона, пунктир, дрожащая линия','Около 2 минут на кадр, «кисть» быстрее.'),
'Culori':('s','проверка, видно ли героя на фоне, палитра на всю серию',''),
'Flubber':('s','одна фигура распадается на много и собирается обратно',''),
'Mantaflow':('b','потоп, дождь по стеклу, дым вокруг героя',''),
'Rapier 2D':('s','верёвки, цепи, двери на петлях, машины с подвеской',''),
'Matter.js':('u','маятники, пружины, качающиеся вывески','Нужен только ради ткани, остальное делает Rapier.'),
'Rapier 3D':('s','цепи и двери на петлях, машины с подвеской, падение тела',''),
'Taichi':('s','вода, грязь, желе, лавина',''),
'three.quarks':('s','следы за предметом, дым, салют, дождь',''),
'D3 Delaunay':('s','мозаика, сухая земля, зоны влияния банд на карте',''),
'Visibility Polygon':('s','тени от фар и свечи, взгляд охранника',''),
'Yuka':('s','погоня, засада, поиск пути, обход препятствий',''),
'Simplex Noise':('s','дрожь камеры, мерцание огня, волны, облака',''),
'OpenType':('s','буквы рассыпаются, пишутся, превращаются в предметы',''),
'Rough.js':('s','графики, карты, комиксные рамки',''),
'p5.brush':('s','уголь, мел, фломастер, штриховка по фигуре',''),
'Zdog':('u','значки и заставки','Слишком простой, предметы лучше из Blender.'),
'EZ-Tree':('s','сосны, кусты, лианы, листья на ветру',''),
'Manim':('s','графики, карты, формулы',''),
'Overpass':('s','аптеки, заправки, больницы, рельсы, реки в любом городе','Дома и дороги с карты OpenStreetMap в серии 2 уже есть.'),
'Terrain Tiles':('s','горы и степь в любой точке пути',''),
'Wave Function Collapse':('s','планы квартир, подвалы, лабиринты','Только для выдуманных мест.'),
'NASA':('s','настоящие записи звуков, снимки пожаров и пыльных бурь',''),
'OSRM':('s','объезд закрытых улиц, время в дороге',''),
'satellite.js':('s','пролёт любого спутника над героями',''),
'astronomy-engine':('s','затмения, рассвет и закат, тени по часам','В сериях луна полная, по расчёту она была половинкой.'),
'Tone.js':('s','музыка ускоряется вместе с погоней, гул, сердцебиение',''),
'Pedalboard':('b','эхо гор, голос по телефону, контузия, голос ниже или выше','Можно поставить в серию 2, не меняя кадры.'),
'Demucs':('s','отдельно барабаны и бас, чтобы музыка стихала под репликой','')}
ST={'r':'Уже в сериях','b':'Советую взять','s':'Под отдельную сцену','u':'Можно убрать'}
W10=H+'/../lib10/k/'; rows=''; n=0; cnt=dict.fromkeys(ST,0)
def pic(M,n):
    for q in sorted(M,key=lambda q:-len(q)):
        f=(q[3].replace('/','')+'-' if len(q)>3 else '')+q[0]
        for e in ('-p.jpg','.jpg'):
            if os.path.exists(W10+f+e):
                a=Image.open(W10+f+e).convert('RGB'); w,h=a.size
                if w>h: a=a.crop((w//2-h*3//8,0,w//2+h*3//8,h))
                else: c=int(w*4/3); y=int((h-c)*.55); a=a.crop((0,y,w,y+c))
                a.resize((240,320)).save(f'{O}/i{n}.jpg',quality=84); return f'<img src="i{n}.jpg" alt="" loading="lazy" width="240" height="320">'
    return '<img src="zvuk.jpg" alt="" width="240" height="320">'
for t,_,L in G:
    for nm,p,M in L:
        n+=1; k,m,z=D[nm]; cnt[k]+=1; rows+=f'<div class="in" data-s="{k}">{pic(M,n)}<div><h3>{n}. {nm}</h3><p class="st {k}">{ST[k]}</p><p>{p}</p><p><span>Ещё умеет:</span> {m}.</p>'+(f'<p>{z}</p>' if z else '')+f'</div><div class="row"><button type="button" data-n="{n}" data-v="да" aria-pressed="false">Берём</button><button type="button" data-n="{n}" data-v="нет" aria-pressed="false">Нет</button></div></div>'
Z=Image.new('RGB',(240,320),'#17324b'); from PIL import ImageDraw; d=ImageDraw.Draw(Z); [d.rounded_rectangle((36+i*24,160-h,48+i*24,160+h),6,fill='#ffaa5e') for i,h in enumerate((22,60,38,92,54,74,28))]; Z.save(O+'/zvuk.jpg',quality=88)
A=[('Кадры, герои, титры','Remotion и наш код','то же'),('Монтаж и громкость','FFmpeg','FFmpeg'),('Голоса','ElevenLabs','Qwen3-TTS, затем ElevenLabs. Нурс на Qwen'),('3D','нет','Three.js: водители в машинах'),('Движения','наши вручную','часть прохожих с готовых записей'),('Улицы','нарисованы нами','дома и дороги с карты OpenStreetMap'),('Губы','по громкости голоса','по громкости голоса'),('Звуки и музыка','готовые записи и треки','то же')]
B=[('Губы','Rhubarb','по громкости, MediaPipe','Ставит рот под каждый звук. MediaPipe нужен, если ты сам сыграешь лицом.'),('Движения тела','Готовые записи и MediaPipe','вручную','Записи для ходьбы и бега, MediaPipe для игры.'),('3D-фон','Blender','Three.js','Blender красивее. Three.js оставить для быстрых пролётов.'),('Контур на 3D','Наша «кисть»','Freestyle, Three.js','Freestyle медленный. В движении контур делает Three.js.'),('Физика на плоскости','Rapier 2D','Matter.js','Matter только для ткани и верёвок.'),('Физика в объёме','Rapier 3D','Blender','Считает быстрее.'),('Огонь и искры','Mantaflow','three.quarks','Mantaflow для огня и дыма, quarks для искр.'),('Снег','Simplex Noise','quarks, Taichi','Simplex для падающего, Taichi для сугробов.'),('Эффекты на кадр','Pixi Filters','postprocessing, FFmpeg','postprocessing только для 3D.'),('Туман и глубина','Depth Anything','postprocessing','Работает с любой готовой картинкой.'),('Движение камеры','Remotion','Theatre.js','Theatre почти ничего не добавляет.'),('Рисунок от руки','Каждому своё','Rough, p5.brush, freehand','Rough для планов, p5.brush для рисунков девочки, freehand для надписей.'),('Мелкие предметы','Blender','Zdog','Zdog слишком простой.'),('Районы','Карта Overpass','Wave Function Collapse','Wave Function для выдуманных мест.'),('Обработка голоса','Pedalboard','FFmpeg','Рация, туннель, дверь звучат живее.'),('Озвучка','Выбор за тобой','ElevenLabs, Qwen3-TTS','ElevenLabs держит голоса серии 1, но платный. Qwen бесплатный и точнее в ударениях.')]
o=f'<body><header><h1>Что берём из 43</h1><p>В двух сериях работают четыре инструмента из 43. Остальные ждут твоего выбора. Живые пробы каждого: <a href="https://claude.ai/artifact/CchYUVQvwMfYQSiYZ9e9aR">страница с роликами</a>.</p><nav><a href="#start">С чего начать</a><a href="#ser">Уже в сериях</a><a href="#dub">Кто лучше</a><a href="#all">Все 43</a></nav></header>'
o+='<section id="start" class="alt"><h2>С чего начать</h2><ol class="go"><li><b>Rhubarb.</b> Губы попадают в звуки.</li><li><b>Pedalboard.</b> Рация, туннель и дверь звучат по-настоящему.</li><li><b>«Кисть» с Blender.</b> Новые фоны для новой арки.</li><li><b>Mantaflow.</b> Огонь и дым вместо рисованных.</li></ol><p>Первые два можно поставить и в серию 2, не меняя кадры.</p></section>'
o+='<section id="ser"><h2>Уже в сериях</h2><table class="tb"><thead><tr><th>Что</th><th>Серия 1</th><th>Серия 2</th></tr></thead><tbody>'+''.join(f'<tr><th scope="row">{a}</th><td data-l="Серия 1">{b}</td><td data-l="Серия 2">{c}</td></tr>' for a,b,c in A)+'</tbody></table></section>'
o+='<section id="dub" class="alt"><h2>Кто делает одно и то же</h2><table class="tb"><thead><tr><th>Задача</th><th>Лучше</th><th>Ещё могут</th><th>Почему</th></tr></thead><tbody>'+''.join(f'<tr><th scope="row">{a}</th><td data-l="Лучше"><b>{b}</b></td><td class="no" data-l="Ещё могут">{c}</td><td>{d}</td></tr>' for a,b,c,d in B)+'</tbody></table></section>'
o+='<section id="all"><h2>Все 43 и что они ещё умеют</h2><p>«Ещё умеет» на нашем материале пока не проверено.</p><div class="fl"><button type="button" data-f="all" aria-pressed="true">Все 43</button>'+''.join(f'<button type="button" data-f="{k}" aria-pressed="false">{v}: {cnt[k]}</button>' for k,v in ST.items())+f'</div><p id="cnt" role="status">Показано: 43</p>{rows}</section>'
open(O+'/index.html','w').write(head+o+tail+js); print(n,cnt,len(os.listdir(O)))
# всё в один файл
import base64; h=open(O+'/index.html').read()
for f in os.listdir(O):
    if f.endswith('.jpg'): h=h.replace(f'src="{f}"',f'src="data:image/jpeg;base64,{base64.b64encode(open(O+"/"+f,"rb").read()).decode()}"'); os.remove(O+'/'+f)
open(O+'/index.html','w').write(h)
