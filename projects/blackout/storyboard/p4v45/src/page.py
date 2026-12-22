# страница v45: page.py → p4v45/index.html (картинки в k/)
import os
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F=[('F01','Город без света','Светит только луна. Тени теперь в форме людей, дорожка на асфальте мягкая, горы нарисованы заново.'),
('F02','Такси тормозит','Доработано: в салоне видно водителя и пассажирку, из-под колёс дым, ребята вскинули руки, а не просто стоят.'),
('F03','Водитель ругается','Такси увеличено примерно в полтора раза. Водитель больше не великан рядом с машиной. Это отдельный человек: шапка, борода.'),
('F04','«Не она»','Салон, дверь и окно нарисованы заново. Девушка сидит на заднем диване, на коленях пальто и сумка, смотрит на Диаса. Красного света нет, светит только телефон.'),
('F05','Пробка до гор','Слева река фар, справа река стоп-сигналов, между ними узкий проход.'),
('F06','КамАЗ против света','Тени повторяют людей: видно голову, руки и ноги. Ребята прикрывают девочку.'),
('F07','КамАЗ один','Камера лежит на зебре. Отражение фар без прямых краёв.'),
('F08','Игрушка','Перчаток больше нет. Плюшевый барс качается, за ним в свете фар все пятеро.'),
('F09','Из-за спины водителя','Люди прямо по ходу, а стрелки приборов лежат на нуле: электроника умерла.'),
('F10','Глаза в зеркале','Было зло, стало страшно: он сам не понимает, почему машина не слушается.'),
('F11','Тормоз в пол','Новый кадр. Педаль вдавлена до конца, приборы мёртвые. Без слов понятно: он тормозит, но импульс убил электронику.')]
card=''.join(f'<article><img class="big" src="k/{a}.jpg" width="720" height="1280" alt="{t}, новый кадр" loading="lazy"><h3>{i}. {t}</h3><p>{d}</p>'+(f'<div class="old"><img src="k/old_{a}.jpg" width="252" height="418" alt="{t}, как сейчас в серии" loading="lazy"><span>Так этот момент выглядит в серии сейчас</span></div>' if a not in('F10','F11') else '')+f'<button type="button" data-n="{i}" aria-pressed="false">Беру кадр {i}</button></article>' for i,(a,t,d) in enumerate(F,1))
pair=lambda a,b,x,y:f'<div class="two"><figure><img src="k/{a}.jpg" width="720" height="1280" alt="{x}" loading="lazy"><figcaption>{x}</figcaption></figure><figure><img src="k/{b}.jpg" width="720" height="1280" alt="{y}" loading="lazy"><figcaption>{y}</figcaption></figure></div>'
rows=[('SHOT.CAFE, FILMGRAB','Кадры из кино для света и ракурса','Не нужна'),('Flim','То же, поиск по описанию словами','Нужна'),('Blender','3D-кадры и подсказка ракурса','Не нужна'),('Poly Haven','Материалы и небо для 3D','Не нужна'),('Krita','Облака, снег, пар, грязь, пыль','Не нужна'),('Adobe Color','Палитры, на будущее','Смотреть можно без неё, сохранять с аккаунтом'),('Posemaniacs, Sakugabooru','Образцы поз, рук и движения','Не нужна'),('Mixamo','Готовые движения','Нужен бесплатный аккаунт Adobe'),('Paper Shaders, p5.brush, G’MIC, GSAP','Эффекты прямо в нашем коде','Не нужна'),('Cavalry','Заставки и плашки','Нужен бесплатный аккаунт Canva')]
T=''.join(f'<tr><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>' for a,b,c in rows)
open(D+'/index.html','w').write(f'''<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Блэкаут: ваши кадры в нашем стиле</title>
<meta name="claude:search" content="Раскадровка финала второй серии «Блэкаута»: отмеченные автором кадры, перерисованные в стиле сериала, примеры света, Krita и палитр">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;600;700&family=Unbounded:wght@700;800&display=swap"><style>
:root{{color-scheme:dark}}*{{box-sizing:border-box}}body{{margin:0;background:#0b1020;color:#f1ece4;font:17px/1.5 "Golos Text",system-ui,sans-serif;padding-bottom:calc(110px + env(safe-area-inset-bottom,0px))}}
header,section{{max-width:1240px;margin:0 auto;padding:52px 20px 0}}h1{{font:800 clamp(28px,5vw,50px)/1.1 Unbounded,sans-serif;margin:0 0 18px;max-width:18ch;text-wrap:balance}}h2{{font:700 clamp(21px,3vw,30px)/1.2 Unbounded,sans-serif;margin:0 0 10px;text-wrap:balance}}h3{{font-size:19px;margin:14px 0 4px}}p{{margin:0 0 12px;max-width:64ch}}
.grid{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:44px 24px;margin-top:22px}}article{{display:flex;flex-direction:column}}article button{{margin-top:auto;align-self:start}}img{{display:block;width:100%;height:auto;border-radius:4px;background:#18213c}}
.old{{display:flex;gap:14px;align-items:center;margin:2px 0 16px;color:#aebbd6;font-size:15px}}.old img{{width:84px;flex:none}}
.two,.three{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;max-width:820px;margin:18px 0 34px}}.three{{grid-template-columns:repeat(3,minmax(0,1fr));max-width:none}}figure{{margin:0}}figcaption{{padding-top:8px;color:#aebbd6;font-size:15px}}
button{{font:600 16px "Golos Text",sans-serif;min-height:44px;padding:0 18px;border:1.5px solid #7d8db5;border-radius:6px;background:none;color:inherit;cursor:pointer}}button:hover{{background:#18213c}}button[aria-pressed=true]{{background:#ffb65c;border-color:#ffb65c;color:#0b1020}}:focus-visible{{outline:3px solid #ffd9a6;outline-offset:2px}}
.wrap{{overflow-x:auto}}table{{border-collapse:collapse;width:100%;min-width:560px;margin-top:14px}}th,td{{text-align:left;vertical-align:top;padding:11px 16px 11px 0;border-bottom:1px solid #2b3760}}thead th{{color:#aebbd6;font-weight:600;font-size:15px}}
.bar{{position:fixed;inset:auto 0 0;background:#18213c;padding:12px 20px calc(12px + env(safe-area-inset-bottom,0px));display:flex;gap:16px;align-items:center;justify-content:center}}.bar output{{font-size:15px;overflow-wrap:anywhere}}.bar button{{flex:none;background:#f1ece4;color:#0b1020;border:0}}
@media(max-width:900px){{.grid{{grid-template-columns:repeat(2,minmax(0,1fr))}}}}@media(max-width:560px){{.grid{{grid-template-columns:minmax(0,1fr)}}.two{{gap:10px}}.three{{gap:8px}}figcaption{{font-size:14px}}}}
</style></head><body><header><h1>Кадры после ваших правок</h1><p>Финал второй серии «Блэкаута». Тени в форме людей, такси в нормальном размере, новый салон, вместо перчаток игрушка. Добавлен один кадр: тормоз.</p></header>
<section><h2>Одиннадцать кадров</h2><p>Нажмите «Беру» под теми, что нравятся. Внизу соберётся список, его можно скопировать мне в чат.</p><div class="grid">{card}</div></section>
<section><h2>Было и стало</h2><p>Тени раньше рисовались прямоугольником, а деревья затемнялись тёмным квадратом поверх неба. Эти квадраты и были видны возле домов. Теперь темнеет само дерево, а тень берётся с позы человека.</p>{pair('was_F06','F06','Было: тени полосами','Стало: тени в форме людей')}{pair('was_F03','F03','Было: маленькое такси','Стало: такси крупнее')}{pair('was_F04','F04','Было: «Не она»','Стало: новый салон')}</section>
<section><h2>Что свет даёт в 2D</h2><p>Один и тот же рисунок. Слева свет выключен, справа включён.</p>
<h3>Фары</h3><p>Герои темнеют, получают горячий контур и отбрасывают тени от машины. Мокрый асфальт отражает свет.</p>{pair('F06_0','F06','Без света','Свет от фар')}
<h3>Телефон</h3><p>Холодный свет экрана ложится на лица и руку. Красного нет.</p>{pair('F04_0','F04','Без света','Свет от телефона')}
<h3>Луна</h3><p>Длинные тени и дорожка на дороге. Разница самая тихая из трёх, зато понятно, откуда светит.</p>{pair('F01_0','F01','Без света','Свет луны')}</section>
<section><h2>Krita: не только пыль</h2><p>Четыре примера кистями Krita. Рисунок под ними не тронут: каждый эффект лежит отдельным слоем, его можно ослабить или выключить.</p>
<h3>Облака и мокрый асфальт</h3><p>Акварельная кисть для неба, зернистая для дороги, штрихи для луж.</p>{pair('F01','kr_sky','Наш кадр','Плюс Krita')}
<h3>Снег в свете фар</h3><p>На дворе декабрь. Возле фар снежинки ярче, у камеры размыты.</p>{pair('F06','kr_snow','Наш кадр','Плюс Krita')}
<h3>Пар и грязь</h3><p>Пар изо рта, брызги на пороге, потёки на двери. Машина перестаёт быть игрушечной.</p>{pair('F03','kr_breath','Наш кадр','Плюс Krita')}
<h3>Пыль и брызги</h3>{pair('F07','kr_dust','Наш кадр','Плюс Krita')}</section>
<section><h2>На будущее: чужая палитра</h2><p>Сейчас не используем. Пригодится для сна или воспоминания.</p><div class="two"><figure><img src="k/pal1.jpg" width="720" height="1280" alt="Бирюза и оранжевый" loading="lazy"><figcaption>Бирюза и оранжевый</figcaption></figure><figure><img src="k/pal2.jpg" width="720" height="1280" alt="Фиолетовый и закат" loading="lazy"><figcaption>Фиолетовый и закат</figcaption></figure></div></section>
<section><h2>Что оставляем: только бесплатное</h2><div class="wrap"><table><thead><tr><th scope="col">Инструмент</th><th scope="col">Зачем нам</th><th scope="col">Регистрация</th></tr></thead><tbody>{T}</tbody></table></div>
<p style="margin-top:20px"><b>Убраны:</b> Kling, Luma, ShotDeck, Rive, Cascadeur, EbSynth. Они платные, либо бесплатная версия нам не подходит. OpenToonz тоже убран: в нём надо рисовать каждый кадр рукой, примера с ним нет.</p></section>
<div class="bar"><output id="o">Пока ничего не выбрано</output><button type="button" id="c">Скопировать</button></div><script>
const K='blackout-p4v45',o=document.getElementById('o');let s=[];try{{s=JSON.parse(localStorage.getItem(K))||[]}}catch{{}}
const t=()=>s.slice().sort((a,b)=>a-b).join(', ');function d(){{document.querySelectorAll('[data-n]').forEach(b=>b.setAttribute('aria-pressed',s.includes(+b.dataset.n)));o.textContent=s.length?'Беру: '+t():'Пока ничего не выбрано'}}
document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{{const n=+b.dataset.n;s=s.includes(n)?s.filter(x=>x!==n):[...s,n];try{{localStorage.setItem(K,JSON.stringify(s))}}catch{{}}d()}});
document.getElementById('c').onclick=async e=>{{const b=e.currentTarget;if(!s.length)return;try{{await navigator.clipboard.writeText('Кадры в нашем стиле, беру: '+t());b.textContent='Скопировано'}}catch{{const r=document.createRange();r.selectNodeContents(o);getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='Выделено, скопируйте'}}setTimeout(()=>b.textContent='Скопировать',2000)}};d();
</script></body></html>''')
