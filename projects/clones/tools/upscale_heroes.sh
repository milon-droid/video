# x2 (через x4-модель) фото и их вырезок-героев: img/<n>.jpg → img/<n>.jpg, depth/f_<n>.png (альфа — увеличенная старая)
M=${M:-/tmp/claude-0/s/326601446390/scratchpad/models/sr4.onnx}; P=projects/clones/remotion/public
for n in "$@"; do
  [ -f $P/img/$n.orig.jpg ] || cp $P/img/$n.jpg $P/img/$n.orig.jpg
  W=$(python3 -c "from PIL import Image;print(Image.open('$P/img/$n.orig.jpg').size[0]*2)")
  python3 projects/clones/tools/upscale.py $M $P/img/$n.orig.jpg $P/img/$n.jpg $W
  python3 -c "
from PIL import Image
rgb=Image.open('$P/img/$n.jpg').convert('RGB'); f=Image.open('$P/depth/f_$n.png').convert('RGBA')
a=f.getchannel('A').resize(rgb.size, Image.LANCZOS); rgb.putalpha(a); rgb.save('$P/depth/f_$n.png'); print('$n', rgb.size)"
done
