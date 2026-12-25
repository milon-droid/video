import sys,re,html
s=open(sys.argv[1],errors='ignore').read();s=re.sub(r'(?s)<(script|style|noscript|svg|nav|footer)[^>]*>.*?</\1>',' ',s);s=re.sub(r'(?i)</(p|h\d|li|div|td|tr)>','\n',s);s=html.unescape(re.sub(r'<[^>]+>',' ',s))
print('\n'.join(x for x in(re.sub(r'\s+',' ',l).strip() for l in s.split('\n')) if len(x)>60))
