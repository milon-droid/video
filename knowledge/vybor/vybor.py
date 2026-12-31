# УСТАРЕЛ (31.12): страницу правим прямо в index.html, запуск затрёт вложенные страницы
"""«Наш план»: всё, что автор выбрал из подборок, и ссылки на все страницы. Новый выбор: дописать номера в G и RB, потом python3 vybor.py и обновить ТОТ ЖЕ артефакт (ссылка в knowledge/idei.md)."""
import html,importlib.util,os,shutil
os.chdir(os.path.dirname(os.path.abspath(__file__))); e=html.escape
def load(d,f):
    s=importlib.util.spec_from_file_location(f,f'../{d}/{f}.py'); m=importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
SRC=[('temy2-media',load('temy2-media','temy2'),8,'a'),('temy3-media',load('temy3-media','temy3'),20,'b')]
G=[('p','Постройки и места',[37,44,45,47,54,72,73,74,75]),('u','Устройства, трюки и герои',[36,38,39,41,50,51,52,58,59,65,66,67]),('m','«Ночь в музее»',[60,61,62,63,78]),('k','Кухня',[23,24,25,27])]
RB=[8,13,17,19,20,21,22,23,24]
U='https://claude.ai/artifact/'
LN=[('Сейчас в работе',[('Побег Дурслей: что взять','Что не вошло в ролик: отсылки, архив, кадры, модели. Ждёт вашего выбора','EMJADkPft8SWgDFTUt2jyQ')]),
('Подборки тем',[('Возможно ли это на самом деле?','Третья подборка, темы 55–79. Без еды: стройки, устройства, музей','CYHXan6YEJvqxmA3G4aU15'),('Известное кино: готовим и строим','Вторая подборка, темы 23–54','85r2WTA2a6vNQ2q3unjEnR'),('Темы: медиа, стройка, кухня','Первая подборка, темы 1–22','CjSmRTvdYWbNNgda8YxvgK')]),
('Сценарии и сериалы',[('Четыре дня','Сценарий ролика об операции «Аякс»','Y9GadehGtr9X3EbEiHCgBq'),('Блэкаут, серия 1 «Тень над Алматы»','Сценарий','UZy1jnWGvw21oYvQwsaPJs'),('Тень уволилась','Страница сериала','TdAqg3VHVFza4SeFZYB1b1'),('Ночной тариф','Сериал про таксиста Беку','PLaabdBdQvJXGvasCGRXHS')])]
OLD=[('Гарри Поттер: факты и ссылки','5g55XZfpmdRJRomRohAzNt'),('Шато-Гайар: идеи и концовки','NiTF9wmR49JUbgn2qKU2Nz'),('Шато-Гайар: факты','PFhPnP3pByP3vq1GMstM4D'),('Башня: страница идей','YBeJ6DBTmg8QEnFvr5DNnD'),('Футбол: приёмы, рубрики и стили','E1Ssam77barUHbQCRAuDae'),('Футбол: итоги 2026','U6RQPyyyEKEUJHsJeLVffK'),('Футбол: «Қызыл қағаз»','Bihp3n5BEJGuuq7AENiZMD'),('«Выехал»: кадры','2KyLv823ancfKWGkiGnmM2'),('Блэкаут: четыре ролика Алихана','Wj8ZkxtHQF2J4UtbQTVPx5'),('Манул: проба','KQjfkpcoMCMiSfYE2eAjKR')]
T={}; R={}
for d,m,r0,p in SRC:
    for i,(a,b,c) in enumerate(m.R): R[r0+i]=(b,c.replace('Главная рубрика. ',''),[t[0] for t in m.T if a and t[1]==a]+([27] if r0+i==8 else []))
    for t in m.T: T[t[0]]=(t,d,p,m)
def card(n,g):
    t,d,p,m=T[n]; _,r,im,med,name,hook,show,fact,pop,nv,why,url,s=t; pic=''
    if im: shutil.copy(f'../{d}/f/{im}.jpg',f'f/{p}-{im}.jpg'); pic=f'<button class="i" aria-label="Увеличить: {e(name)}"><img src="f/{p}-{im}.jpg" alt="{e(name)}" loading="lazy"></button>'
    return f'''<article class="o{'' if pic else ' bez'}" id="t{n}" data-r="{g}">{pic}<div><p class="m">{n} · {e(med)}</p><h3>{e(name)}</h3><p class="h">«{e(hook)}»</p><details><summary>Что в кадре и правда</summary><dl><dt>В кадре</dt><dd>{e(show)}</dd><dt>Правда</dt><dd>{e(fact)}</dd><dt>{m.NV[nv]}</dt><dd>{e(why)}</dd></dl><a href="{e(url)}">Источник</a></details><button class="b" data-n="{n}" data-t="{e(name)} ({e(med)})">Делаем {n}</button></div></article>'''
if __name__=='__main__':
    N=[n for g in G for n in g[2]]; assert len(set(N))==len(N)
    tem=''.join(f'<div class="gr" data-g="{g}"><h3 class="gh">{b} <span>{len(l)}</span></h3><div class="os">{"".join(card(n,g) for n in l)}</div></div>' for g,b,l in G)
    fil=''.join(f'<button data-f="{g}" aria-pressed="false">{b}</button>' for g,b,_ in G)
    def rub(i):
        b,c,l=R[i]; l=[n for n in l if n in N]; q=', '.join(f'<a href="#t{n}">{n}</a>' for n in l)
        return f'<li><p class="m">Р{i}</p><h3>{b}</h3><p>{c}</p><small>{"Из сохранённых тем: "+q if q else "Темы ещё подберу"}</small></li>'
    ln=''.join(f'<div class="lg"><h3>{a}</h3><ul>'+''.join(f'<li><a href="{U+u}">{e(b)}</a><small>{e(c)}</small></li>' for b,c,u in l)+'</ul></div>' for a,l in LN)
    old=''.join(f'<li><a href="{U+u}">{e(b)}</a></li>' for b,u in OLD)
    s=open('shablon.html').read()
    for k,v in {'TEM':tem,'FIL':fil,'RUB':''.join(map(rub,RB)),'LN':ln,'OLD':old,'N':str(len(N)),'NR':str(len(RB))}.items(): s=s.replace('{{'+k+'}}',v)
    assert '{{' not in s; open('index.html','w').write(s); print(len(N),len(RB))
