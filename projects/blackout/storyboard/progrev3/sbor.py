# страница «Прогрев: шесть роликов»: python3 sbor.py → index.html (видео v/*.mp4 и кадры p/*.jpg рядом, не в git)
import json, html
D=json.load(open('../../progrev/pg-times.json')); e=html.escape
W=json.load(open('slabo.json'))
def mm(s): return f'{int(s)//60}:{int(s)%60:02d}'
R=[
('kino','Хороший, плохой и тройник','Быт как кино','#c9683a','#1c0a06','Вестерн на кухне: одна розетка, два телефона, у обоих один процент. Дуэль снята как в старом кино: руки у бедра, глаза, ещё ближе глаза. Потом в дверях появляется Диас.',
 'Розетка снята крупно, как третий участник дуэли, а по полу катится перекати-поле из проводов.',
 ['Дверь открывается, но Диас приносит не тройник, а отвёртку: розетка не работает с утра.','Та же сцена как хоррор: ночь, открытый холодильник, «кто-то доел плов».','Та же сцена как детектив: допрос на кухне, «сосиска была одна».']),
('show','Вечернее шоу Беки','Бека, гости на диване','#8f1b2c','#fff3e6','Настоящие новости декабря. Новость Бека читает серьёзно, шутку говорит после паузы. Есть занавес, стол, окно на город и экран, который опускается на тросах.',
 'Каждая новость уводит в свою декорацию: площадь в Караганде, вагон метро, автобус 136. Бека сам стоит в этом автобусе четвёртый год.',
 ['Студия на крыше общаги, вместо экрана простыня.','Шутки Беки не смешны никому, кроме кота, и кот становится соведущим.','Свет гаснет в самом начале, и весь выпуск идёт при фонарике.']),
('noch','Ночной Алматы','Диас','#1d2c66','#fff3d6','Прогулка и один честный разговор: как понять, что это твой человек. Арбат, старый центр, КБТУ, гостиница «Казахстан», собор, Кок-Тобе. Город взят из сериала, поэтому зритель потом его узнает.',
 'На словах «сдам сессию», «накоплю», «вот тогда» меняется место, а сами слова зачёркиваются. Последнее сообщение приходит Алихану, и он гасит лампу.',
 ['Весь ролик со спины, лицо видно только на слове «Дошёл».','Пишет не Алихан, а мама: теплее и понятнее всем.','Без голоса: только город, музыка и надписи.']),
('diy','Сделал сам: небо из мусорки','Диас, рядом Алихан и Бека','#f0b429','#241203','Консервная банка, вода, мороз, гвоздь. Дырки Диас бьёт по карте неба, и ночью на стенах кухни загорается Орион.',
 'Один план снят изнутри банки: Диас заглядывает сверху и опускает лампочку прямо к зрителю.',
 ['Не говорить, что получится: до щелчка зритель думает, что Диас чинит банку.','Снять всё только руками и звуками, без единого слова до «Офигеть».','В конце показать зрителю шаги крупно, чтобы повторил сам.']),
('ent','Готовимся к ЕНТ','Алихан, мешает Бека','#2a7bc8','#ffffff','Две задачи по математике и один вопрос по истории. Каждый ответ привязан к картинке: пробка на медленной дороге, гора коробок самсы, карлуки в битве при Атлахе.',
 'Сначала звучит ответ, который даёт почти каждый, и он зачёркивается. Только потом объяснение.',
 ['Бека решает вслух и ошибается, Алихан поправляет.','Один вопрос на ролик, 25 секунд вместо 82.','Ответ не говорить, а просить в комментариях, разбор на следующий день.']),
('blk','Когда гас весь мир','Алихан и диван','#33205e','#fdeedd','Обезьяна в Шри-Ланке, дерево в Швейцарии, Мадрид, Индия, Нью-Йорк, Алматы. Что случилось, почему сеть падает целиком и как вели себя люди.',
 'Сеть объясняется диваном: вчетвером легко, один отпустил, и упали все. В конце диван падает на самих героев.',
 ['Одним движением: свет гаснет, и камера летит в следующую страну.','Только обезьяна: 25 секунд на одну историю.','Два Нью-Йорка рядом: 1977 и 2003, грабежи и вода соседям.']),
]
BEZ='<h3>Версия без музыки</h3><p>Под неё в TikTok можно поставить известную песню.</p><video controls playsinline preload="none" poster="p/noch-1.jpg" src="v/noch-bez.mp4"></video>'
o='''<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Прогрев: шесть роликов</title>
<meta name="claude:search" content="Шесть готовых вертикальных мультроликов с видео и звуком: вестерн на кухне, вечернее шоу, ночная прогулка, самоделка, подготовка к экзамену, знаменитые отключения света. Под каждым кадры, фишка и другие варианты. Страницу смотрят, чтобы оценить ролики и выбрать ход.">
<meta name="viewport" content="width=device-width"><link href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;600;900&display=swap" rel="stylesheet"><style>
:root{color-scheme:light}*{box-sizing:border-box;min-width:0}html{scroll-behavior:smooth;scroll-padding-top:56px}body{margin:0;background:#8f1b2c;color:#fff3e6;font:17px/1.5 Rubik,Arial,sans-serif;overflow-x:clip}
header,section,footer{padding:40px max(16px,calc((100vw - 1180px)/2))}h1{font-size:clamp(34px,6vw,52px);line-height:1.05;font-weight:900;margin:0 0 12px;text-wrap:balance}h2{font-size:clamp(28px,4.4vw,44px);line-height:1.05;font-weight:900;margin:0 0 6px;text-wrap:balance}h3{font-size:19px;margin:22px 0 4px}p{margin:0 0 10px;max-width:62ch}a{color:inherit}a:focus-visible,video:focus-visible{outline:3px solid #fff;outline-offset:3px}
.top{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;margin-top:22px}.top a{text-decoration:none;font-weight:600;font-size:15px;line-height:1.25}.top img{display:block;width:100%;height:auto;border-radius:10px;margin-bottom:6px}
.r{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:44px;align-items:start}video{display:block;width:100%;aspect-ratio:9/16;border-radius:16px;background:#000}.who{font-weight:600}.k{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-top:20px}.k img{display:block;width:100%;height:auto;border-radius:8px}ul{margin:6px 0 0;padding-left:20px;max-width:62ch}li{margin:4px 0}footer{background:#fff3e6;color:#2a0c12}footer h2{font-size:32px}
@media(max-width:760px){.r{grid-template-columns:minmax(0,1fr);gap:20px}.top{grid-template-columns:repeat(3,minmax(0,1fr))}video{max-width:400px;margin:0 auto}}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style></head><body><header><h1>Шесть роликов прогрева</h1><p>Полные видео со звуком. Герои, кухня и город те же, что в сериале, настроение у каждого ролика своё.</p><div class="top">'''
o+=''.join(f'<a href="#{r[0]}"><img src="p/{r[0]}-0.jpg" alt="" width="360" height="640">{e(r[1])}</a>' for r in R)+'</div></header>'
for id,n,who,bg,ink,d,f,alt in R:
    o+=f'<section id="{id}" style="background:{bg};color:{ink}"><div class="r"><div><video controls playsinline preload="none" poster="p/{id}-0.jpg" src="v/{id}.mp4"></video>'+(BEZ if id=='noch' else '')+f'</div><div><h2>{e(n)}</h2><p class="who">{e(who)}, {mm(D[id]["_d"])}</p><p>{e(d)}</p><h3>Фишка</h3><p>{e(f)}</p><h3>Можно по-другому</h3><ul>'+''.join(f'<li>{e(a)}</li>' for a in alt)+'</ul>'
    if id=='ent': o+='<h3>Что за рубрика</h3><p>Алихан берёт сложное задание уровня ЕНТ и разбирает его за полминуты: ловушка, картинка, ответ. Выпуск можно делать из одного вопроса, тогда рубрика выходит хоть каждую неделю.</p>'
    o+='<div class="k">'+''.join(f'<img src="p/{id}-{i}.jpg" alt="Кадр {i} из ролика «{e(n)}»" width="360" height="640" loading="lazy">' for i in range(1,6))+'</div></div></div></section>'
o+='<footer><h2>Что слабо и что я с этим сделал</h2><ul>'+''.join(f'<li>{e(x)}</li>' for x in W)+'''</ul><h3>Откуда факты</h3><p>Новости шоу: nur.kz, 19 декабря; kursiv.media, 18 и 24 декабря; tengrinews.kz, 24 декабря; informburo.kz. Шри-Ланка 2025: BBC. Мадрид: экстренные службы города. Нью-Йорк: полиция города. ЕНТ: 120 заданий, 240 минут. Атлах, 751 год; Карлукский каганат, 756 год.</p><h3>Подписи к посту</h3><p>Sounds: Oculus Audio Pack by Meta (CC BY 4.0). Казахский припев в «Ночном Алматы»: голос ISSAI (CC BY 4.0). Музыка своя.</p></footer></body></html>'''
open('index.html','w').write(o)
