import pickle,json,subprocess,re
from wd import q
L=pickle.load(open('link.pkl','rb'));P=pickle.load(open('pick.pkl','rb'))
B=json.loads(subprocess.run(['node','-e','process.stdout.write(JSON.stringify(require("/root/w/rare/dump.js")))'],capture_output=True).stdout)
SM=set('of the and in a an to for on at by with de la le del di da von van der el no'.split())
def var(n):
    w=n.split();a=' '.join(x if i and x in SM else x[:1].upper()+x[1:] for i,x in enumerate(w))
    out={a,a.replace(' Vs ',' vs. '),a.replace('Dont','Don\'t').replace('Cant','Can\'t').replace('Whats','What\'s').replace('Its','It\'s')}
    if len(w)>1: out|={'The '+a,re.sub(r'^The ','',a),a.replace(' ','-'),w[0].capitalize()+'-'+' '.join(w[1:]),re.sub(r'([A-Za-z]+)s ',r"\1's ",a,count=1),re.sub(r'\bMc([a-z])',lambda m:'Mc'+m[1].upper(),a)}
    if len(w)==2: out|={w[0].capitalize()+'-'+w[1].capitalize(),' '.join([w[0][:2].capitalize()+w[0][2:].capitalize(),w[1].capitalize()]),w[0].upper()+' '+w[1].capitalize()}
    return out|{n.upper()} if len(n)<6 else out
names={}
for b in B:
    if b['p'] in P:
        for g in b['a']:
            for e in g.split(','):
                n=e.split('=')[0]
                if n and n not in P[b['p']]: names[n]=e.split('=')[1:3]
N=sorted(names);print(len(N),flush=True);S=60
def do(a):
    M={v:n for n in N[a:a+S] for v in var(n)}
    return M,q('SELECT ?n ?i ?s ?d WHERE { VALUES ?n {%s} ?i rdfs:label|skos:altLabel ?n ; wikibase:sitelinks ?s FILTER(?s>=1) OPTIONAL {?i schema:description ?d FILTER(LANG(?d)="en")} }'%' '.join('"%s"@en'%x.replace('"','') for x in M)) or []
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(3) as x:
    for M,r in x.map(do,range(0,len(N),S)):
        for z in r: L.setdefault(M.get(z['n'],z['n'].lower()),{})[z['i']]=(int(z['s']),z.get('d',''),z['n'])
        print('.',end='',flush=True)
pickle.dump(L,open('link.pkl','wb'));print('done')
