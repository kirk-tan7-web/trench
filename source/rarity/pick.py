import pickle,json,subprocess,re,math,collections
from senses import rule
L=pickle.load(open('link.pkl','rb'));Q=pickle.load(open('qrank.pkl','rb'));C,TOT,_=pickle.load(open('country.pkl','rb'))
B=json.loads(subprocess.run(['node','-e','process.stdout.write(JSON.stringify(require("/root/w/rare/dump.js")))'],capture_output=True).stdout)
PH={q:c['PH'] for q,c in C.items() if 'PH' in c}
OUT={};stat=[]
for b in B:
    r=rule(b['p']) if 'a' in b else None
    if not r: continue
    rx=re.compile(r[0],re.I) if r[0] else None; hit=0;n=0;res={}
    for t,g in enumerate(b['a']):
        for e in g.split(','):
            if not e: continue
            n+=1;best=None
            for j,a in enumerate(e.split('=')[:4]):
                for i,(s,d,lab) in L.get(a.lower(),{}).items():
                    if re.search('family name|given name|disambiguation|surname|Wikimedia|scientific article|encyclop',d): continue
                    m=bool(rx.search(d)) if rx else False
                    if rx and not m: continue
                    if not rx and re.search(r'film|song|album|single|band|compan|town|village|commune|municipal|city|actor|singer|politic|novel|episode|series|magazine|genus|species of|character|play by|brand|software|video game|musician|footballer|organi[sz]ation|given|painting|book|journal|protein|gene|river|crater|district|station',d): continue
                    v=(Q.get(i,0) or s)*(1 if j==0 else .5)
                    if best is None or v>best[0]: best=(v,i,d)
            if best: hit+=1;res[e.split('=')[0]]=best[1]
    OUT[b['p']]=res;stat.append((hit/n,n,b['p']))
pickle.dump(OUT,open('pick.pkl','wb'));stat.sort()
print(sum(len(v) for v in OUT.values()));print([ (round(a,2),n,p[5:45]) for a,n,p in stat if a<.85 and rule(p)[1]>0])
