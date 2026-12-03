# Вырезка героя из архивного фото (GrabCut по рамке) → PNG с альфой того же размера для параллакса в Photo(cut).
# python3 projects/mike/tools/cut.py ID   (контур героя — POLY ниже, в px фото; полоса ±BAND уточняется GrabCut)
import sys, cv2, numpy as np
R = 'projects/mike/remotion/public'
POLY = {'DQH2vr': [[(35,470),(40,330),(120,250),(260,200),(430,135),(560,115),(650,120),(710,170),(775,250),(795,330),(765,425),(690,505),(610,555),(545,600),(520,660),(495,720),(470,770),
                    (480,880),(520,930),(600,960),(610,985),(430,990),(360,985),(400,955),(420,900),(400,780),(360,720),(330,650),(250,620),(150,590),(80,540)],
                   [(690,905),(760,880),(830,930),(855,985),(780,1000),(700,985)]],
        '6QGMVs': [[(96,78),(278,110),(496,148),(700,190),(860,222),(885,270),(860,330),(790,410),(720,470),(660,520),(740,560),(830,585),(895,620),(880,650),(800,640),(700,610),(620,580),
                    (560,600),(520,680),(560,760),(680,790),(590,830),(420,830),(450,790),(430,700),(370,580),(300,520),(200,440),(130,330),(100,200)]],
        'GQFeO3': [[(580,250),(650,245),(720,300),(760,400),(770,520),(755,650),(720,760),(690,840),(700,900),(780,990),(850,1040),(760,1050),(680,980),(640,900),(620,860),(590,900),
                    (560,980),(470,1050),(350,1045),(440,990),(520,900),(540,840),(500,760),(450,650),(425,520),(440,400),(500,300)]]}
BAND = 22
i = sys.argv[1]; runner = len(sys.argv) > 2 and sys.argv[2] == 'runner'
if runner: POLY[i] = POLY[i][:1]
img = cv2.imread(f'{R}/img/{i}.jpg'); poly = np.zeros(img.shape[:2], np.uint8)
for pg in POLY[i]: cv2.fillPoly(poly, [np.array(pg, np.int32)], 255)
k = np.ones((BAND * 2 + 1, BAND * 2 + 1), np.uint8)
m = np.full(img.shape[:2], cv2.GC_BGD, np.uint8); m[cv2.dilate(poly, k) > 0] = cv2.GC_PR_BGD; m[poly > 0] = cv2.GC_PR_FGD; m[cv2.erode(poly, k) > 0] = cv2.GC_FGD
bg, fg = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
cv2.grabCut(img, m, None, bg, fg, 5, cv2.GC_INIT_WITH_MASK)
a = np.where((m == 1) | (m == 3), 255, 0).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(a)  # оставить крупные куски
keep = np.zeros_like(a)
for q in range(1, n):
  if st[q, cv2.CC_STAT_AREA] > 1500: keep[lab == q] = 255
keep = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
keep = cv2.GaussianBlur(keep, (0, 0), 2.2)
out = np.dstack([img, keep])
if runner:  # только тело, обрезка по рамке — для бегущего Майка
  ys, xs = np.where(keep > 20); out = out[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; cv2.imwrite(f'{R}/cut/runner.png', out); print(out.shape)
else: cv2.imwrite(f'{R}/cut/{i}.png', out)
prev = img.copy(); prev[keep < 128] = (prev[keep < 128] * .25).astype(np.uint8); cv2.imwrite(f'/tmp/claude-0/-home-user-video/df202833-95cc-59c9-b106-fbcd15881f37/scratchpad/cut_{i}.jpg', cv2.resize(prev, None, fx=.4, fy=.4))
print('ok', i)
