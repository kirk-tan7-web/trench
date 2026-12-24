import subprocess,json,hashlib,os,time
os.makedirs('/root/w/rare/c',exist_ok=True)
def q(s,tries=4):
    f='/root/w/rare/c/'+hashlib.md5(s.encode()).hexdigest()+'.json'
    if os.path.exists(f): return json.load(open(f))
    for t in range(tries):
        p=subprocess.run(['curl','-s','-m','75','-w','\n%{http_code}','-A','TrenchTrivia/1.0 (generic data client)','-H','Accept: application/sparql-results+json','--data-urlencode','query@-','https://query.wikidata.org/sparql'],input=s.encode(),capture_output=True)
        b,_,c=p.stdout.decode('utf8','replace').rpartition('\n')
        if c=='200':
            try: r=[{k:v['value'].replace('http://www.wikidata.org/entity/','') for k,v in x.items()} for x in json.loads(b)['results']['bindings']]
            except Exception: r=None      # cut off part way: too big
            if r is not None: json.dump(r,open(f,'w')); return r
        if c=='429' or c=='000': time.sleep(12*(t+1)); continue
        if t: break
        time.sleep(3)
    print('FAILED',c,s[:120].replace('\n',' ')); return None
