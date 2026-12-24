# Sets how rare each answer is from what people read about, adds more valid answers, names in other languages, home countries and the witty answers.
# In: base.js (from build.py), pick.pkl (answer -> Wikidata item), grow.pkl, meta.pkl, country.pkl, qrank.pkl, witty.txt. Out: data.js
import json,pickle,re,math,subprocess,sys,unicodedata,collections
from senses import rule
from fame import share,seen,Q,TOT,floor
sys.path.insert(0,'.')
SRC='/home/user/trench/source/'
B=json.loads(subprocess.run(['node','-e','process.stdout.write(JSON.stringify(require("/root/w/rare/dump.js")))','x'],capture_output=True,env={**__import__('os').environ,'BASE':'1'}).stdout)
P=pickle.load(open('pick.pkl','rb'));M=pickle.load(open('meta.pkl','rb'));G,OUT=pickle.load(open('grow.pkl','rb'))
def norm(s):
    s=unicodedata.normalize('NFD',s.lower());s=''.join(c for c in s if not unicodedata.combining(c)).replace('đ','d').replace('ø','o').replace('ł','l').replace('&',' and ')
    return re.sub(r'[^a-z0-9+#]+',' ',re.sub("['’ʻ]",'',s)).strip()
latin=lambda s:all(ord(c)<0x250 or 0x1e00<=ord(c)<0x1f00 or c in "’‘–-ʻ" for c in s)
W={}
for l in open(SRC+'witty.txt'):
    if ' :: ' in l and l[0]!='#': p,b=l.strip().split(' :: ');W[p]=b
SHOW={'Name a country','Name a national','Name a capital'}
LV=lambda x:sum(x>=t for t in (150,900,4000,15000,60000))
def home(i,prompt):
    c=M.get(i,{}).get('c',set())
    if not c: return None
    if len(c)>1: # several: the one that reads about it most, for its size
        c={k for k in c if seen(i,k)} or c
        return max(sorted(c),key=lambda k:share(i,k)[0])
    return next(iter(c))
# for everyday things the home country counts only when the description itself names it
LOOSE={'Name a type of dance','Name a musical instrument','Name a genre of music','Name a breed of dog','Name a type of pasta','Name a type of cheese','Name a type of bread','Name a board game','Name a phobia','Name a martial art or combat sport',"Name a food you'd find at a birthday party",'Name a language spoken natively by at least a million people'}
DEM={'JP':'Japan','PH':'Philippin|Filipin','BR':'Brazil','IT':'Ital','FR':'Fr[ea]nch|France','ES':'Spain|Spanish','DE':'German','GB':'Brit|Engl|Scot|Wales|Welsh|United Kingdom','US':'America|United States','KR':'Korea','IN':'India','MX':'Mexic','AR':'Argentin','ID':'Indonesia|Java|Bali','TR':'Turk','GR':'Greek|Greece','PL':'Pol[ia]','RU':'Russia','CH':'Swiss|Switz','NL':'Dutch|Netherl','PT':'Portug','AT':'Austria','AU':'Australia','CA':'Canad','SE':'Swed','NO':'Norw','FI':'Finn|Finland','DK':'Dan|Denmark','IE':'Irish|Ireland','TH':'Thai','CU':'Cuba','CO':'Colombia','PE':'Peru','HU':'Hungar','UA':'Ukrain','RO':'Romania','BE':'Belgi','ZA':'South Africa','EG':'Egypt'}
def score(i,p):
    ph,_=share(i,'PH');g=Q.get(i,200)/3e1;h=home(i,p);o=g
    if h and h!='PH' and TOT[h]>3e6: o=share(i,h)[0]*.35+g*.4   # everyone reads about home; keep it in proportion
    return .6*math.log10(ph+1)+.4*math.log10(o+1)
CLOSED=lambda b:b['k']=='geography' and ('country' in b['p'] or 'capital' in b['p'] or 'US state' in b['p'])
TOK=re.compile(r'\d{4}|\(|,|/|:$')
used=collections.Counter();NEW=[]
GB={}
for k,(p,ok,no) in G.items(): GB.setdefault(p,[]).append((OUT[k],re.compile(ok,re.I),re.compile(no,re.I) if no else None))
STAT=[];SAMPLE={}
BAD=re.compile(r'variant|board game$|table tennis|(tennis|doubles) (pair|team)|Murray Bartoli|erotic|porn|sex|genocid|Nazi|terror|slur|^(social|folk|modern|contemporary|concert) dance$|Dream11|Trench Crusade|Sean Lennon|QAnon|Trumpism|Sallekhana|cultural bloc|Kebira|Gazoo|Kiswahili|doubles team',re.I)
FIRM=re.compile(r'( (auto|automotive|motor|motors|company|corporation|automobiles|automobile|cars|group|inc|co|ltd|cheese|bread|shi))+$')
CORE=lambda z:FIRM.sub('',z) if FIRM.search(z) else re.sub(r' (cheese|dog|river|language|desert|sea|city|bay|gulf|island|islands|university|religion|dynasty|empire|kingdom|music|dance|terrier|the)$','',re.sub(r'^(the|mount|mt|lake|river|rio|strait of|gulf of|bay of|sea of|university of|kingdom of|city of) ','',z))
# known to nearly everyone in the Philippines, whatever an encyclopedia in English says: name -> group
LOCAL={'Name a fruit':{2:'mango santol lanzones guyabano',3:'dalandan sinigwelas siniguelas duhat atis langka macopa makopa balimbing kaimito aratilis kamias suha chico calamansi soursop,star apple,sugar apple,java plum,rose apple,sapodilla,star fruit'},'Name a vegetable':{2:'malunggay kangkong sitaw,bitter gourd',3:'sigarilyas,banana blossom,upo,patola,winged bean,bottle gourd,moringa,sponge gourd,taro'},
'Name a flower':{2:'sampaguita gumamela',3:'santan ilang-ilang,ylang ylang,waling waling,bougainvillea,plumeria,kalachuchi'},'Name a type of tree':{2:'narra',3:'kamagong acacia mahogany,balete,banyan'},'Name a type of dance':{2:'tinikling',3:'pandanggo,cariñosa,carinosa,sinulog,budots,singkil,itik itik,maglalatik'},
'Name a fish that is not a shark':{2:'tilapia bangus milkfish',3:'galunggong,lapu lapu,tawilis,grouper,round scad'},'Name a type of bread':{2:'pandesal',3:'monay,ensaymada,spanish bread,pan de coco,pan de regla'},'Name a farm animal':{2:'carabao'},'Name a herb or spice':{3:'annatto,achuete,pandan,tanglad'},
'Name a sport or game played with a ball':{3:'sepak takraw,sipa'},'Name a musical instrument':{3:'kubing,kulintang,bandurria,rondalla'},'Name a martial art or combat sport':{2:'arnis',3:'sikaran,yaw yan'},'Name an insect':{3:'cicada,salagubang,june bug'},'Name a hot or cold drink without alcohol':{3:'yakult,buko juice,salabat,calamansi juice,royal,sago t gulaman'}}
LOCAL={p:{norm(x):t for t,v in d.items() for x in (v.split(',') if ',' in v else v.split())} for p,d in LOCAL.items()}
for b in B:
    if 'a' not in b: continue
    p=b['p'];R=rule(p);wt=R[1] if R else 0
    E=[]  # [names, tier, position, item]
    byn={norm(l):i for L,_,_ in GB.get(p,[]) for i,l,_ in L}
    for t,g in enumerate(b['a']):
        L=[x for x in g.split(',') if x]
        for j,e in enumerate(L):
            n=e.split('=');i=P.get(p,{}).get(n[0])
            if p in GB and not CLOSED(b): i=next((byn[norm(x)] for x in n if norm(x) in byn),i)
            E.append([n,t,(j+.5)/len(L),i])
    names={norm(x):e for e in E for x in e[0]}
    items={e[3] for e in E if e[3]}
    # more valid answers from Wikidata: the right kind of thing by its description, and read about enough to be real knowledge
    add=[];cores={CORE(k) for k in names}
    for L,ok,no in GB.get(p,[]):
        for i,l,s in L:
            m=M.get(i)
            if i in items or not m or not latin(l) or TOK.search(l) or len(l)>34 or Q.get(i,0)<5000: continue
            if not ok.search(m['d']) or (no and no.search(m['d'])): continue
            if norm(l) in names or not norm(l): continue
            l=re.sub(r' (PDO|PGI|D\.?O\.?P\.?|DOC)$','',l);z=norm(l)
            if BAD.search(l) or BAD.search(m['d']) or z in names or CORE(z) in cores: continue
            add.append((Q.get(i,0),i,l))
    add.sort(reverse=True)
    for q,i,l in add[:220]:
        al=[a for a in sorted(M[i]['a'],key=len) if latin(a) and 3<len(a)<30 and not TOK.search(a) and norm(a) not in names][:3]
        e=[[l.replace(',','')]+al,7,.5,i];n0=norm(l)
        if n0 in names or CORE(n0) in cores: continue
        cores.add(CORE(n0))
        E.append(e);items.add(i)
        for x in e[0]: names.setdefault(norm(x),e)
    for e in E:
        for x in e[0]:
            t=LOCAL.get(p,{}).get(norm(x))
            if t and e[1]>=3: e[1]=t if t==2 else 3;e[2]=-1 if t==3 else e[2]
    # one more word on an answer everybody gives, such as the fifth game of a famous series, does not make it rare
    tops=[norm(x) for e in E if e[1]<3 for x in e[0] if len(norm(x))>3]
    for e in E:
        if e[1]==7 and any(norm(e[0][0]).startswith(t+' ') for t in tops): e[1]=2
    if not CLOSED(b) and R:
        pool=[e for e in E if e[1]>=3];head=[e for e in E if e[1]<3];n=len(pool)
        big=len(E)>=45
        if big:
            S={id(e):score(e[3],p) for e in pool if e[3]};o=sorted(S.values());pc=lambda v:1-(__import__('bisect').bisect_left(o,v)+.5)/len(o)
            prior={3:(.02,.3),4:(.3,.65),5:(.7,.98),6:(.45,.95),7:(.4,.98)}
            def key(e):
                if e[2]==-1: return -1
                a,z=prior[e[1]];c=a+(z-a)*e[2]
                if id(e) not in S: return max(c,.0 if e[1]<6 else .72)
                w=wt if e[1]<6 else max(wt,.8)
                if e[1]==7: return max(pc(S[id(e)]),0 if seen(e[3],'PH') else .5)
                return w*pc(S[id(e)])+(1-w)*c
            K={id(e):key(e) for e in pool};pool.sort(key=lambda e:K[id(e)])
            rare=max(8,min(24,round(n*.2)));kr=round(n*(.2 if n<90 else .27 if n<200 else .33))
            def deep(e): # what may count as one in a krillion: nobody in the Philippines looks it up in numbers, and few do anywhere
                if e[1]==3 or (e[1]==4 and (e[2]<.5 or wt<.5)): return False
                return not e[3] or (not seen(e[3],'PH') and Q.get(e[3],0)<(900000 if wt<.7 else 450000))
            T3=pool[:rare];rest=pool[rare:];bot=[e for e in rest if deep(e)];bot=bot[-kr:] if kr else [];bs={id(e) for e in bot}
            T4=[e for e in rest if id(e) not in bs];T5=bot
        else:
            T3=[e for e in pool if e[1]==3];T4=[e for e in pool if e[1] in(4,)];T5=[e for e in pool if e[1]>=5]
        groups=[[e for e in head if e[1]==t] for t in range(3)]+[T3,T4,T5]
    else:
        groups=[[e for e in E if e[1]==t] for t in range(5)]+[[e for e in E if e[1]>=5]]
    # names in other languages, best known answer first when two share a word
    taken=set(names)
    flat=[e for g in groups for e in g]
    for e in flat:
        i=e[3];m=M.get(i) if i else None;fx=[]
        if m and R:
            ORD='tl ceb ilo es fr de it pt id ms'.split()
            for g,L in sorted(m['l'].items(),key=lambda z:ORD.index(z[0]) if z[0] in ORD else 20):
                for x in sorted(L,key=len)[:4]:
                    k=norm(x)
                    if not latin(x) or len(k)<3 or len(x)>30 or TOK.search(x) or '=' in x or k in taken: continue
                    taken.add(k);fx.append('*'+k)
        e.append(fx[:18])
    out=[]
    for g in groups:
        o=[]
        for e in g:
            tag='';i=e[3]
            if i and R and not CLOSED(b):
                h=home(i,p)
                if h and wt<.75 or p in LOOSE: h=h if h in DEM and re.search(DEM[h],M[i]['d']) else None
                if h and seen(i,h) and (h=='PH' or TOT[h]>3e6) and (h=='PH' or seen(i,'PH') or LV(share(i,h)[0])>=2):
                    a=LV(share(i,h)[0]);z=LV(share(i,'PH')[0]) if seen(i,'PH') else min(1,LV(share(i,'PH')[0]))
                    tag=f'~{h}{a}{z}'
            o.append('='.join([e[0][0]+tag]+e[0][1:]+e[4]))
        out.append(','.join(o))
    b['a']=out
    if p in W:
        w=[]
        for a in W[p].split(','):
            x=[y for y in a.split('=') if norm(y) not in names]
            if x: w.append('='.join(x))
        b['w']=','.join(w)
    STAT.append((p,[len(g) for g in groups],sum(len(e[4]) for e in flat),len(add[:220])))
    SAMPLE[p]=[[e[0][0] for e in g] for g in groups]
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
s=open('base.js').read();w=s[s.index('];\n// WORDS')+3:]
open('data.js','w').write('// Question bank. a = answers from most expected to rarest; = adds spellings, =* a name in another language, ~JP41 the home country and how much the answer\n// is looked up there and in the Philippines (0 to 5); w = cheeky but true answers; r = word pattern\nwindow.BANK=[\n'+',\n'.join(map(J,B))+'\n];\n'+w)
pickle.dump(SAMPLE,open('sample.pkl','wb'))
print(sum(sum(x[1]) for x in STAT),'answers',sum(x[2] for x in STAT),'foreign names',sum(x[3] for x in STAT),'added')
if len(sys.argv)>1:
    for x in STAT: print(x[0][5:50],x[1],x[2],x[3])
