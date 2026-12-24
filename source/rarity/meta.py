# everything about the chosen items: description, home country, other English names, names in other languages
import pickle
from wd import q
from concurrent.futures import ThreadPoolExecutor
LG='tl ceb ilo es fr de it pt id ms nl pl tr vi sv ca ro'.split()
P=pickle.load(open('pick.pkl','rb'));G,OUT=pickle.load(open('grow.pkl','rb'));Q=pickle.load(open('qrank.pkl','rb'))
main=sorted({i for v in P.values() for i in v.values()});grow=sorted({i for v in OUT.values() for i,_,_ in v if Q.get(i,0)>2000}-set(main))
import os
M=pickle.load(open('meta.pkl','rb')) if os.path.exists('meta.pkl') else {}
def a(part):
    v=' '.join('wd:'+i for i in part);r1=q('SELECT ?i ?d ?c WHERE { VALUES ?i {%s} OPTIONAL {?i schema:description ?d FILTER(LANG(?d)="en")} OPTIONAL {?i wdt:P495|wdt:P17|wdt:P27|wdt:P1532 ?k . ?k wdt:P297 ?c} }'%v)
    r2=q('SELECT ?i ?a WHERE { VALUES ?i {%s} ?i skos:altLabel ?a FILTER(LANG(?a)="en") }'%v)
    return r1 or [],r2 or []
def b(part):
    return q('SELECT ?i ?l (LANG(?l) AS ?g) WHERE { VALUES ?i {%s} {?i rdfs:label ?l} UNION {?i skos:altLabel ?l FILTER(LANG(?l) IN ("tl","ceb","ilo","es"))} FILTER(LANG(?l) IN (%s)) }'%(' '.join('wd:'+i for i in part),','.join('"%s"'%x for x in LG))) or []
N=lambda i:M.setdefault(i,{'d':'','c':set(),'a':set(),'l':{}})
print(len(main),len(grow),flush=True)
for kind,L in (('m',main),('g',grow)):
    L=[i for i in L if i not in M];ch=[L[x:x+250] for x in range(0,len(L),250)]
    with ThreadPoolExecutor(3) as x:
        for r1,r2 in x.map(a,ch):
            for z in r1:
                e=N(z['i']);e['d']=z.get('d',e['d'])
                if 'c' in z: e['c'].add(z['c'])
            for z in r2: N(z['i'])['a'].add(z['a'])
        print(kind,'meta',len(M),flush=True)
        if kind=='m':
            for r in x.map(b,ch):
                for z in r: N(z['i'])['l'].setdefault(z['g'],[]).append(z['l'])
            print('langs',flush=True)
    pickle.dump(M,open('meta.pkl','wb'))
print('done')
