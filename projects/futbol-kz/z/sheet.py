"""Контрольный лист: python3 z/sheet.py RN [колонок=9] — по кадру из середины каждого плана + у крупной графики. → $S/<ID>.jpg"""
import sys,json,os,subprocess
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));S=os.environ.get('SCR','/tmp/claude-0/s/593694171505/scratchpad')
for ID in sys.argv[1:]:
    D=json.load(open(f'{P}/remotion2/src/z/{ID}.json'));T=[]
    for s in D['shots']:
        T.append(s['a']+s['d']*.62)
        if s["d"]>9: T+= [s['a']+s['d']*.25,s['a']+s['d']*.93]
    T=sorted(round(t,2) for t in T);r=subprocess.run(['node','scripts/sheet.mjs',f'{S}/{ID}.jpg',f'{ID}:'+','.join(map(str,T))],cwd=P+'/remotion2',capture_output=True,text=True);print(ID,len(T),r.stdout[-300:],r.stderr[-300:] if r.returncode else '')
