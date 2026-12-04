import sys,re
from html.parser import HTMLParser
class P(HTMLParser):
    def __init__(s): super().__init__(); s.o=[]; s.skip=0
    def handle_starttag(s,t,a):
        if t in('script','style','noscript'): s.skip+=1
        if t in('p','br','h1','h2','h3','li','div'): s.o.append('\n')
        if t=='img':
            d=dict(a); src=d.get('src') or d.get('data-src')
            if src and not src.endswith('.svg'): s.o.append(f"\n[IMG {src} | {d.get('alt','')}]\n")
    def handle_endtag(s,t):
        if t in('script','style','noscript'): s.skip-=1
    def handle_data(s,d):
        if not s.skip: s.o.append(d)
p=P(); p.feed(open(sys.argv[1],encoding='utf-8',errors='ignore').read())
t=re.sub(r'\n\s*\n+','\n',''.join(p.o)); t=re.sub(r'[ \t]+',' ',t)
open(sys.argv[2],'w').write(t)
