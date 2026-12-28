# страница предложений к «Суткам» (28.12): python3 scripts/str15.py → render/art15/index.html
import os; H=os.path.dirname(os.path.abspath(__file__))+'/../render/art15/'
K=[('Глаза в глаза','Бабушка смотрит вниз, Алихан снизу вверх. Полосы как у Нурса с Алиханом. Место: в конце, на «рядом всегда копает бабушка».'),
('Из ямы','Камера лежит на кабеле и смотрит вверх. Лопата летит прямо в неё. Место: «она искала медь».'),
('Страна в лопате','В стали отражается целый город с живой сетью. Место: «сейчас она оставит без интернета целую страну».'),
('Зрачок','Сеть отражается в глазу Алихана и гаснет. Место: «а если сеть пропадёт у всех?»'),
('Город гаснет','Алихан спиной на краю крыши, связь рвётся слева направо. Место: «осталась без сети».'),
('Из банкомата','Видим людей глазами банкомата, надпись на стекле зеркальная. Деньги внутри есть, а выдать их нельзя. Место: «банкоматы тоже».'),
('Тонга','Над водой вулкан, под водой порванный кабель. Место: новая история.'),
('Со стола','Телефон лежит на столе и видит, как над ним склонилась вся семья. Место: ужин, «придётся разговаривать».'),
('Планета','Волна темноты идёт по стране, узлы гаснут один за другим. Место: «если пропадёт у всех».'),
('Из юрты','Апа ждёт в темноте, в дверях скачет всадник с новостями. Место: «длинное ухо».')]
A=lambda u,t:f'<a href="{u}" target="_blank" rel="noopener">{t}</a>'
kad=''.join(f'<figure><video controls playsinline loop muted preload="metadata" poster="k{i}.jpg" src="k{i}.mp4"></video><figcaption><b>{i}. {a}</b><span>{b}</span></figcaption></figure>' for i,(a,b) in enumerate(K,1))
P=[('Армения, 2011','Почти вся страна (3,2 млн человек) была без сети до 12 часов. По этому кабелю шло 90% трафика. Важно: сама бабушка потом вину отрицала, поэтому в ролик надо добавить «по словам полиции».',A('https://spectrum.ieee.org/georgian-woman-accidentally-brings-down-armenias-internet','IEEE Spectrum')),
('Канада, 2022','12 млн человек. Не проходили карты, банки жаловались на банкоматы. Дежурных врачей попросили приехать в больницы заранее, потому что их нельзя было вызвать. Часть людей не дозвонилась в 911. Кафе и библиотеки забились людьми ради чужого вайфая. Ущерб: 142 млн канадских долларов, оценка аналитика.',A('https://www.aljazeera.com/amp/news/2022/7/8/rogers-network-outage-hits-homes-banks-businesses-across-canada','Al Jazeera')+', '+A('https://crtc.gc.ca/eng/publications/reports/xonarp2023.htm','CRTC')+', '+A('https://www.bnnbloomberg.ca/rogers-outage-could-cost-canada-s-economy-142m-analyst-1.1790982','BNN')),
('Тонга, 2022','38 дней без нормального интернета. Деньги из-за границы получают четыре семьи из пяти, это около 40% экономики. Переводы встали. За едой и водой стояли очереди, вода дорожала.',A('https://www.sbs.com.au/news/article/tonga-back-online-after-38-days-of-no-internet-due-to-volcanic-eruption/abx9r4rre','SBS')+', '+A('https://www.rnz.co.nz/news/world/461052/tonga-how-an-internet-blackout-left-many-desperate-for-money','RNZ')),
('Казахстан, 2022','Больше пяти дней с короткими перерывами, около 16 млн пользователей. Встали терминалы и банкоматы, родные не могли связаться. За весь 2022 год потери от отключений оценили в 410 млн долларов, в основном это январь.',A('https://www.cfr.org/blog/consequences-internet-shutdowns-kazakhstan','CFR')+', '+A('https://forbes.kz/articles/kazahstan_poteryal_410_mln_iz-za_otklyucheniy_interneta','Forbes.kz'))]
tab=''.join(f'<li><b>{a}</b><p>{b}</p><small>{c}</small></li>' for a,b,c in P)
U='https://commons.wikimedia.org/wiki/File:'
html=f'''<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8"><title>24 часа без интернета: кадры и новая история</title>
<meta name="claude:search" content="Предложения к ролику «24 часа без интернета»: десять киношных кадров с движением, новая история про Тонгу, последствия каждого случая, сценарий на весь мир и чем заменить сеть, архивные фото. По ней выбирают, что вставить в ролик.">
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;800&display=swap"><style>
:root{{color-scheme:dark}}*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:#2c2360;color:#fff;font:400 17px/1.55 Rubik,system-ui,sans-serif;overflow-x:clip}}
main{{padding:40px max(16px,calc((100vw - 1320px)/2)) 72px}}h1{{font-weight:800;font-size:clamp(32px,5vw,52px);line-height:1.05;margin:0 0 28px;text-wrap:balance}}h2{{font-weight:800;font-size:clamp(25px,3vw,34px);line-height:1.15;margin:64px 0 18px;text-wrap:balance}}
p{{margin:0 0 12px;max-width:68ch}}a{{color:#ffd86a;text-underline-offset:3px}}:is(video,a):focus-visible{{outline:3px solid #fff;outline-offset:3px}}
.k{{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:32px 20px}}figure{{margin:0}}video{{width:100%;aspect-ratio:9/16;border-radius:12px;background:#000;display:block}}figcaption b{{display:block;font-size:18px;margin:12px 0 2px}}figcaption span{{display:block;font-size:15px;line-height:1.45}}
ol,ul{{margin:0;padding:0;list-style:none;max-width:78ch}}li{{padding:16px 0;border-top:1px solid #ffffff3d}}li b{{font-weight:800}}li p{{margin:2px 0 4px}}small{{font-size:14px}}
.r{{font-size:clamp(20px,2.2vw,26px);line-height:1.4;font-weight:500;max-width:36ch}}.f{{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:20px;align-items:start;max-width:980px}}.f img{{width:100%;border-radius:12px;display:block}}
@media(max-width:1000px){{.k{{grid-template-columns:repeat(3,minmax(0,1fr))}}}}@media(max-width:640px){{main{{padding-block:24px 48px}}.k{{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px 12px}}.f{{grid-template-columns:minmax(0,1fr)}}}}
</style></head><body><main><h1>24 часа без интернета: кадры и новая история</h1>
<div class="k">{kad}</div>
<h2>Новая история: Тонга</h2><p class="r">«Тонга. Взорвался подводный вулкан. И порвал главный кабель страны. Тридцать восемь дней без нормального интернета. Четыре семьи из пяти получают переводы от родных из-за границы. И переводы встали».</p>
<p>Встаёт между Канадой и Казахстаном. Дальше переход: «А теперь Казахстан. Тот же самый месяц». Оба случая были в январе 2022 года, поэтому истории сцепляются сами.</p>
<h2>Какие были последствия</h2><ul>{tab}</ul>
<h2>Если сеть пропадёт сейчас у всего мира</h2><ul>
<li><b>Сутки стоят около 40 млрд долларов</b><p>Оценка 2021 года, сейчас может быть больше.</p><small>{A('https://www.comparitech.com/blog/vpn-privacy/internet-shutdowns','Comparitech по данным NetBlocks')}</small></li>
<li><b>Самолёты всё равно полетят</b><p>Поезда и автобусы тоже поедут. А доставка начнёт сбоить, если сети нет дольше суток.</p><small>{A('https://alghad.com/what-if-the-internet-stopped-working-for-a-day/','BBC Future, перепечатка')}</small></li>
<li><b>Экономика за первые дни почти не рухнет</b><p>Изучали прошлые сбои: до четырёх дней люди просто делали ту же работу позже. Сильнее всех страдает малый бизнес и те, кто работает руками.</p><small>{A('https://alghad.com/what-if-the-internet-stopped-working-for-a-day/','BBC Future')}</small></li>
<li><b>Через неделю может погаснуть свет</b><p>Это мысленный эксперимент журнала, а не прогноз: без связи энергосети теряют баланс.</p><small>{A('https://www.sciencefocus.com/science/the-thought-experiment-what-would-happen-if-the-internet-suddenly-stopped-working','BBC Science Focus')}</small></li></ul>
<p style="margin-top:16px">Источники тут спорят: 40 миллиардов и «почти не рухнет». Из этого спора и получается интрига.</p>
<h2>Чем заменить интернет</h2><ul>
<li><b>СМС через спутник</b><p>С 28 сентября 2026 года есть у Beeline: СМС и простой интернет без антенны. Пока только на части Android и там, где нет обычной связи.</p><small>{A('https://www.zakon.kz/tekhno/6533023-pryamoe-soedinenie-so-starlink-mobile-zapustil-beeline.html','Zakon.kz')}</small></li>
<li><b>Чат по блютузу</b><p>Сообщение прыгает от телефона к телефону, как узын құлақ от аула к аулу. Дальность между соседями около 100 метров, автор программы заявляет до 300. Защита у таких чатов пока слабая.</p><small>{A('https://bisi.org.uk/reports/bitchat-bluetooth-mesh-networks-and-internet-shutdowns','BISI, январь 2026')}</small></li>
<li><b>Наличные, номера на бумаге, место встречи</b><p>Это уже есть в ролике.</p></li></ul>
<h2>Архивные фото</h2><div class="f"><figure><img src="f-tonga.jpg" alt="Облако пепла над Тихим океаном, вид с орбиты"><figcaption><b>Тонга, 16 января 2022</b><span>Облако пепла с МКС. NASA, свободно.</span></figcaption></figure><figure><img src="f-rogers.jpg" alt="Высотное здание компании Rogers в Торонто"><figcaption><b>Канада, здание Rogers в Торонто</b><span>Снято в 2007 году. SimonP, CC BY-SA 3.0.</span></figcaption></figure></div>
<p style="margin-top:20px">Ещё подходят по лицензии, вставлю после вашего выбора:</p><ul>
<li><b>Казахстан, Актобе, 8 января 2022</b><p>Проспект перекрыт полицией, людей почти нет.</p><small>{A(U+'Blocked_central_street_of_Aqtobe,_January_8,_2022.jpg','Esetok, CC BY-SA 4.0')}</small></li>
<li><b>Казахстан, Алматы, 10 января 2022</b><p>Здание акимата после пожара. Сильный кадр, но тяжёлый.</p><small>{A(U+'Здание_акимата_Алматы.jpg','Kalabaha1969, CC BY-SA 4.0')}</small></li>
<li><b>Тонга, 17 января 2022</b><p>Острова под серым пеплом с самолёта.</p><small>{A(U+'NZDF_over_Tonga_January_2022.jpg','NZ Defence Force, CC BY 4.0')}</small></li></ul>
<h2>Как я бы собрал</h2><p>Всё это не влезет в полторы минуты. Поэтому два выпуска.</p><ul>
<li><b>Выпуск 1. «24 часа без интернета»</b><p>Нынешний ролик, плюс Тонга, фото и последствия каждого случая. Ужин и ТикТок станут короче.</p></li>
<li><b>Выпуск 2. «Интернет пропал во всём мире»</b><p>Первый час, вечер, неделя. Спор про 40 миллиардов. В конце чем заменить сеть.</p></li></ul>
</main></body></html>'''
open(H+'index.html','w').write(html)
