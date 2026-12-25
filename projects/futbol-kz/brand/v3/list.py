from PIL import Image
I=['GL','EN','KM','RN','QZ','BD','B1','shablon'];W=Image.new('RGB',(8*290+10,480+400+30),(70,66,60))
for i,n in enumerate(I):
    for y,f,h in((10,'9x16',498),(520,'3x4',373)): W.paste(Image.open(f'brand/shapka/{n}-{f}.png').convert('RGB').resize((280,h),Image.LANCZOS),(10+i*290,y))
W.save('brand/shapka.png')
