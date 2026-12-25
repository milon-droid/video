# Листы для показа из чистовых картинок. python3 listy.py <папка fin> <куда>
import sys,os; from PIL import Image,ImageDraw,ImageFont
F,O=sys.argv[1:3]; os.makedirs(O,exist_ok=True); fn=lambda n,s: ImageFont.truetype(os.path.dirname(os.path.abspath(__file__))+f'/../../../../fonts/Inter-{n}.otf',s); I=lambda n: Image.open(f'{F}/{n}.png').convert('RGB'); BG=(16,18,24)
def lst(name,rows,w,h,g=16,head=54): # rows: [(подпись,[картинки])]
    W=max(len(r[1]) for r in rows)*(w+g)+g; im=Image.new('RGB',(W,len(rows)*(h+head+g)+g),BG); d=ImageDraw.Draw(im)
    for j,(t,L) in enumerate(rows):
        y=g+j*(h+head+g); f=fn('Bold',30); assert d.textlength(t,font=f)<W-2*g,t; d.text((g+4,y+head/2-4),t,font=f,fill=(235,232,225),anchor='lm')
        for i,n in enumerate(L): im.paste(I(n).resize((w,h),Image.LANCZOS),(g+i*(w+g),y+head))
    im.save(f'{O}/{name}.jpg',quality=92); print(name,im.size)
P=('alik','beka','dias','alish','palto','babushka')
lst('1-lyudi-portrety',[('Настоящие',[f'p-{n}-R' for n in P]),('Те же люди в стиле серии',[f'p-{n}-N' for n in P])],384,480)
lst('2-massovka',[('Массовка, настоящие',['ryadR']),('Та же массовка в стиле серии',['ryadN'])],1600,720)
lst('3-kuhnya',[('Кухня: свет есть',[f'k-{v}-1' for v in('obsh','bok','stol')]),('Кухня: блэкаут, свеча и телефон',[f'k-{v}-0' for v in('obsh','bok','stol')])],540,960)
D=('sobor','gost','kok','nurly'); lst('4-almaty',[('Собор · гостиница «Казахстан» · Кок-Тобе · «Нурлы Тау»',[f'd-{v}-1' for v in D]),('Те же места в блэкаут',[f'd-{v}-0' for v in D])],480,853)
lst('5-kadry-serii',[('Новые ракурсы для серии: зебра · сверху · такси',[f's-{v}' for v in('zebra','sverhu','taksi')])],600,1067)
