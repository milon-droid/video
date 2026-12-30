v=lambda f:f'<video controls playsinline preload="none" poster="img/{f}.jpg" src="img/{f}.mp4"></video>'
D=[('d_eif','0:15','Эйфель это человек','И каркас статуи Свободы тоже его.'),('d_arka','0:26','Фото настоящей арки','Сначала модель, потом та же арка на фото.'),('d_foto','0:53','Леса, архивное фото','Как ноги держали на самом деле.'),('d_rab','1:05','1888 год и рабочие','Готовый первый этаж и бригада на заклёпках.'),('d_lus','1:14','Аферист Люстиг','Продал башню на металлолом. Дважды.'),('d_kok','1:30','Наша телебашня выше','Кок-Тобе стоит на своём настоящем месте, рост показан схемой.')]
P=[('m','Монумент','Был простой столб в одном плане. Стал настоящий по фото: воин с барсом крупно, потом весь монумент под башней.'),('u','Как башня устроена','Было 17 секунд, стало 13. Ноги, ремень и треугольники остались, фразы короче.'),('n','Шутка про номера','Вместо внуков теперь: «Лишних в конце остаться не должно».'),('z','Заклёпки','Было 5 секунд, стало 3. Кто греет, держит и бьёт, теперь видно на плашке и на рисунке.'),('a','Кто говорит про копию','Апашку и баурсаки убрал. Теперь подходит местный и сразу говорит: «А у нас такая уже есть».'),('s','365 фур','Было «спросить апашку», стало просто «спросить».')]
R=[('v_foto','Фото 1888 года на столе','Начало стало короче: было 18 секунд, стало 15. Архивные фото теперь на стройке.'),('v_vet','Ветер сквозь дырки','Убрал ради места. Вернуть можно, это плюс 3 секунды.'),('v_yar','«Чем выше, тем уже и легче»','На этом месте теперь Люстиг.')]
h='''<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Башня: было и стало</title>
<meta name="claude:search" content="Сравнение двух версий короткого ролика об Эйфелевой башне в Алматы видеофрагментами со звуком. Что добавлено, что поменялось парами было и стало, что вырезано и почему. У новых кусков указано время в ролике.">
<style>
@font-face{font-family:Onest;src:url(img/Onest-cyrillic.woff2);unicode-range:U+0301,U+0400-045F,U+2116;font-weight:100 900}
@font-face{font-family:Onest;src:url(img/Onest-latin.woff2);unicode-range:U+0000-00FF,U+2000-206F,U+2212;font-weight:100 900}
*{box-sizing:border-box;min-width:0}body{margin:0;background:#7d2f1c;color:#fff;color-scheme:light;font:17px/1.5 Onest,system-ui,sans-serif;overflow-x:clip}
.w{max-width:1160px;margin:0 auto;padding:0 20px}h1,h2,h3{margin:0;letter-spacing:-.025em;line-height:1.1;text-wrap:balance}h1{font-size:clamp(34px,5.4vw,52px);font-weight:900}h2{font-size:clamp(28px,4vw,38px);font-weight:850;margin-bottom:22px}h3{font-size:21px;font-weight:750}p{margin:6px 0 0;max-width:60ch}
header{padding:44px 0 34px}header p{font-size:19px;margin-top:14px}section{padding:44px 0}.s{background:#cfe3f5;color:#22140e}
video{display:block;width:100%;aspect-ratio:9/16;border-radius:20px;background:#2a1a13;object-fit:cover}
.g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:34px 26px}.g h3{margin-top:14px}time{font-weight:750;color:#ffd98a;font-variant-numeric:tabular-nums}
.pp{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:44px 40px}.d{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px}figure{margin:0}figcaption{font-weight:750;margin-bottom:6px}
:focus-visible{outline:3px solid #f0c257;outline-offset:3px}
@media(max-width:820px){.pp{grid-template-columns:minmax(0,1fr)}.g{grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 14px}.g h3{font-size:18px}.g p{font-size:15px}}
</style></head><body>
<header><div class="w"><h1>Башня: было и стало</h1><p>Сравнение прошлого ролика с новым. Все куски вырезаны прямо из готовых видео, они со звуком. Прошлый шёл 1:59, новый 1:58.</p></div></header>
'''
h+='<section class="s"><div class="w"><h2>Что поменял</h2><div class="pp">'+''.join(f'<article><h3>{n}</h3><p>{t}</p><div class="d"><figure><figcaption>Было</figcaption>{v(k+"_a")}</figure><figure><figcaption>Стало</figcaption>{v(k+"_b")}</figure></div></article>' for k,n,t in P)+'</div></div></section>'
h+='<section><div class="w"><h2>Что добавил</h2><div class="g">'+''.join(f'<article>{v(f)}<h3>{n}</h3><p><time>{c}</time> {t}</p></article>' for f,c,n,t in D)+'</div></div></section>'
h+='<section class="s"><div class="w"><h2>Что вырезал</h2><div class="g">'+''.join(f'<article>{v(f)}<h3>{n}</h3><p>{t}</p></article>' for f,n,t in R)+'</div></div></section>'
h+='<script>document.addEventListener("play",e=>document.querySelectorAll("video").forEach(v=>v!==e.target&&v.pause()),true)</script></body></html>'
open('index.html','w').write(h)
