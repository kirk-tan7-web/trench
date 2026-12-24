import subprocess,datetime,collections,pickle,sys,os
from concurrent.futures import ThreadPoolExecutor
B='https://analytics.wikimedia.org/published/datasets/country_project_page/'
d=datetime.date(2024,3,3);D=[]
while d<datetime.date(2026,12,20): D.append(d.isoformat()); d+=datetime.timedelta(20)   # 20-day step walks through the weekdays
def one(d):
    out=f'day/{d}.pkl'
    if os.path.exists(out): return
    p=subprocess.run(['curl','-sfA','TrenchTrivia/1.0 (generic data client)','--retry','2','-m','400',B+d+'.tsv'],capture_output=True)
    if p.returncode: print(d,'fail',p.returncode,flush=True); return
    c=collections.Counter();n=0
    for l in p.stdout.decode('utf8','replace').split('\n'):
        f=l.split('\t')
        if len(f)>=7 and f[5][:1]=='Q': c[(f[1],f[5])]+=int(f[6]);n+=1
    pickle.dump(c,open(out,'wb'));print(d,n,flush=True)
os.makedirs('day',exist_ok=True)
with ThreadPoolExecutor(4) as x: list(x.map(one,D))
print('DONE',len(D))
