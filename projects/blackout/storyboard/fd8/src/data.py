# собрать json отметок в remotion/src/fd8/data.mjs. python3 data.py <папка слоёв>
import json,glob,sys,os
R={}
for f in sorted(glob.glob(sys.argv[1]+'/*.json')):
    J=json.load(open(f)); J.pop('n0',0); R[os.path.basename(f)[:-5]]=J
open(os.path.dirname(os.path.abspath(__file__))+'/../../../remotion/src/fd8/data.mjs','w').write('// отметки героев и слоёв (storyboard/fd8/src/data.py)\nexport const DATA = '+json.dumps(R,separators=(',',':'))+';\n'); print(len(R))
