import sys,json,urllib.request,urllib.parse
for q in sys.argv[1:]:
    u='https://archive.org/advancedsearch.php?'+urllib.parse.urlencode({'q':q,'rows':45,'output':'json'})+'&fl[]=identifier&fl[]=title&fl[]=item_size'
    try:
        for d in json.load(urllib.request.urlopen(u,timeout=40))['response']['docs']: print(d['identifier'][:110],'|',d.get('title','')[:80] if isinstance(d.get('title',''),str) else '','|',int(d.get('item_size',0))//10**6)
    except Exception as e: print(q,e)
    print('---')
