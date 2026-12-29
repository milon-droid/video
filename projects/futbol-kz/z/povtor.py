"""Повторы слов в сценарии: python3 z/povtor.py voice/y5.json — одинаковые корни (первые 5 букв) больше двух раз или в реплике рядом (до 3)"""
import json,re,sys,collections
L=[c for v in json.load(open(sys.argv[1])).values() for c,_ in v];D=collections.defaultdict(list)
for i,c in enumerate(L):
    for w in set(re.findall(r'[^\W\d_]{4,}',c.lower())):D[w[:5]].append(i)
bad=[(k,q) for k,q in D.items() if len(q)>2 or any(b-a<=3 for a,b in zip(q,q[1:]))]
for k,q in bad:print(k,'→',' | '.join(L[i].replace('*','') for i in q))
print('повторов:',len(bad))
