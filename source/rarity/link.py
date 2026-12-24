import json,subprocess,pickle,re,sys
from wd import q
B=json.loads(subprocess.run(['node','-e','process.stdout.write(JSON.stringify(require("/root/w/rare/dump.js")))'],capture_output=True).stdout)
names=set()
for b in B:
    if 'a' in b:
        for g in b['a']:
            for e in g.split(','):
                for i,n in enumerate(e.split('=')):
                    if n and i<4: names.add(n.strip())
names=sorted(names);print(len(names),flush=True)
def var(n): return {n,n.lower(),n[:1].upper()+n[1:],n.title()}
esc=lambda s:s.replace('\\','').replace('"','')
OUT={}
S=120
for a in range(0,len(names),S):
    part=names[a:a+S]; v=' '.join('"%s"@en'%esc(x) for n in part for x in sorted(var(n)))
    r=q('SELECT ?n ?i ?s ?d WHERE { VALUES ?n {%s} ?i rdfs:label|skos:altLabel ?n ; wikibase:sitelinks ?s FILTER(?s>=1) OPTIONAL {?i schema:description ?d FILTER(LANG(?d)="en")} }'%v)
    if r is None: print('miss',a,flush=True); continue
    for x in r: OUT.setdefault(x['n'].lower(),{})[x['i']]=(int(x['s']),x.get('d',''),x['n'])
    if a%1200==0: print(a,len(OUT),flush=True)
pickle.dump(OUT,open('link.pkl','wb'));print('done',len(OUT),flush=True)
