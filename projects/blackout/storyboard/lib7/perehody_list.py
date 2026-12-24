from PIL import Image,ImageDraw,ImageFont
import glob,os
X='/tmp/claude-0/s/539531042971/scratchpad/L/'
P='Shatter ImpactFrames BurnThrough EyeBlink TvTurnOff FlashFade SmokeDissolve FrostWipe SpotlightWipe SketchDissolve StarTrails SpeedLines'.split()
for i,n in enumerate(P):
    o=Image.new('RGB',(1296,768),(11,14,26))
    for k in range(3): o.paste(Image.open(X+f'tro/{n}-{k}.jpg').resize((430,764),3),(k*433,2))
    o.save(X+f'web/t{i+1}.jpg',quality=86)
R=[n for n in sorted({os.path.basename(p)[:-6] for p in glob.glob(X+'tro/*.jpg')}) if n not in P]
RU={'Blueprint':'чертёж','CircleIris':'круг','ClockWipe':'стрелка часов','CodeRain':'дождь кода','ComicPanels':'комикс','Condensation':'капли','DarkAdapt':'глаза привыкают','DominoFall':'домино','FacetedGlass':'гранёное стекло','FallOver':'кадр падает','FilmBurn':'засвет плёнки','FilmLeader':'отсчёт 3-2-1','GlitchMemories':'помеха','HeatHaze':'жар','InkBleed':'чернила','KeyholeWipe':'скважина','LeafWipe':'лист','LensFlare':'блик','LightningFlash':'молния','Nightfall':'ночь падает','OutlineCrumble':'осыпается','PaperTear':'рвём бумагу','PetalGust':'лепестки','PhotoDevelop':'проявка фото','Pupil':'зрачок','RadarSweep':'радар','RainPuddle':'лужа','SandDrift':'песок','ShadowPlay':'тени','ShardPush':'осколки','Shockwave':'ударная волна','SplitDiopter':'два фокуса','TvLostSignal':'потеря сигнала','Umbrella':'зонт','VhsTracking':'кассета','WarpSpeed':'скорость','WhipPan':'рывок камеры','Woodcut':'гравюра'}
F=ImageFont.truetype('/home/user/video/fonts/Inter-Bold.otf',17); c=8; w,h=160,284; rows=-(-len(R)//c)
o=Image.new('RGB',(c*(w+4),rows*(h+32)),(11,14,26)); d=ImageDraw.Draw(o)
for i,n in enumerate(R):
    a,b=Image.open(X+f'tro/{n}-0.jpg'),Image.open(X+f'tro/{n}-1.jpg'); im=b if n not in('CircleIris','FilmLeader') else a
    o.paste(im.resize((w,h),3),(i%c*(w+4),i//c*(h+32))); d.text((i%c*(w+4)+w/2,i//c*(h+32)+h+14),RU.get(n,n),fill='#f4efe4',font=F,anchor='mm')
o.save(X+'web/t13.jpg',quality=86); print(len(R),o.size)
