from PIL import Image
W=Image.new('RGB',(1065,1450),(60,56,50))
for i,k in enumerate('AB'):
    for y,f,h in((10,'9x16',907),(930,'3x4',508)):
        w=510 if f=='9x16' else 381;W.paste(Image.open(f'brand/oblozhka/GL-{k}-{f}.png').convert('RGB').resize((w,h),Image.LANCZOS),(15+i*525+(510-w)//2,y))
W.save('brand/oblozhka.png')
