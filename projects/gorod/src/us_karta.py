# снимок USGS (общественное достояние): город Игл-Маунтин с подписями; запуск: python3 us_karta.py <папка со снимками> <куда>
import sys
from PIL import Image,ImageDraw,ImageFont,ImageEnhance
I,O=sys.argv[1:]; F=lambda s:ImageFont.truetype('/home/user/video/fonts/Inter-Bold.otf',s)
def pl(d,x,y,t,tx,ty,s=30):
    f=F(s); w=d.textlength(t,font=f); d.line((x,y,tx+w/2,ty+s*.6),fill='white',width=4); d.ellipse((x-9,y-9,x+9,y+9),fill='#c22318',outline='white',width=3); d.rounded_rectangle((tx-14,ty-9,tx+w+14,ty+s*1.3+4),12,fill='#122347'); d.text((tx,ty),t,font=f,fill='white')
def line(d,x,y,w,t): d.line((x,y,x+w,y),fill='white',width=6); d.text((x,y-42),t,font=F(28),fill='white',stroke_width=3,stroke_fill='black')
a=ImageEnhance.Brightness(Image.open(f'{I}/town.jpg').convert('RGB')).enhance(1.25); d=ImageDraw.Draw(a)
pl(d,770,540,'Дома, школа, улицы',500,700); pl(d,1010,290,'Карьер',1010,150); pl(d,560,140,'Бывший завод',300,40); line(d,50,755,433,'1 км'); a.save(f'{O}/us_town.webp',quality=82)
b=ImageEnhance.Brightness(Image.open(f'{I}/all.jpg').convert('RGB')).enhance(1.2); d=ImageDraw.Draw(b); r=46
d.ellipse((590-r,555-r,590+r,555+r),outline='#ffd23f',width=6); pl(d,590,555,'Город из ролика',330,690); pl(d,260,290,'Горы и карьеры',60,120); pl(d,1000,190,'Канал с водой',740,60); line(d,930,755,216,'2 км'); b.save(f'{O}/us_all.webp',quality=82)
