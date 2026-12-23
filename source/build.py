import json,re,unicodedata,gzip,msgpack,math,collections,sys
D='/root/w/data/' if False else __import__('os').path.expanduser('~/w/data/')
def norm(s):
    s=unicodedata.normalize('NFD',s.lower()); s=''.join(c for c in s if not unicodedata.combining(c))
    s=s.replace('&',' and ').replace('ʻ','').replace("'",'').replace('’','')
    s=re.sub(r'[^a-z0-9+#]+',' ',s).strip()
    return s
AC=set('bts nct txt exid tvxq ss501 btob aoa clc iu rm xg jls tlc sb19 akb48 mnl48 bmw byd mg gmc gac baic tvr uaz gaz dkw nsu fso php sql css html vba sas vhdl mma dkny ysl acdc u2 inxs xtc edm opm 702 911 smap lfo b2k a1 a2 mblaq cix wjsn 2ne1 2pm 2am t1 amc dmc jac pubg nba osu ico ebm idm mpb vk qq aim icq xzibit'.split())
PH=set('up ust sm bdo bpi pldt pnb cdo ufc gma lbc dmci rcbc nccc kcc feu ue nu uap ama sti tip tup plm usc ceu tv5 3d blk zus olx kbl'.split())
# more accepted answers: prompt :: rare | deep cut. A name the bank already has only gains spellings
X={}
for line in open('extra.txt'):
    if '::' in line and line[0]!='#':
        p,b=line.strip().split(' :: '); X[p]=[[[x.strip() for x in a.split('=') if x.strip()] for a in g.split(',')] for g in b.split('|')]
def widen(gs,ex):
    E=[[[x.strip() for x in a.split('=') if x.strip()] for a in g.split(',') if a.strip()] for g in gs]
    where={}
    for g in E:
        for e in g: where.setdefault(norm(e[0]),e)
    for g in E:
        for e in g:
            for x in e[1:]: where.setdefault(norm(x),e)
    E.append([])
    for t,g in zip((3,6),ex):
        for e in g:
            if not e or not norm(e[0]): continue
            hit=where.get(norm(e[0])); new=[x for x in (e[1:] if hit else e) if norm(x) and norm(x) not in where]
            if hit: hit+=new
            elif new: E[t].append(new); hit=new
            for x in new: where[norm(x)]=hit
    return [','.join('='.join(e) for e in g) for g in E]
Q=[]
pack=None
for f in ('bank1.txt','bank2.txt','bank3.txt'):
    for line in open(f):
        line=line.strip()
        if line.startswith('#'): pack=line[1:]; continue
        if '::' not in line: continue
        p,b=line.split(' :: ',1) if ' :: ' in line else line.split('::')
        gs=[g for g in b.split('|')]
        if len(gs)==6 and not gs[5].strip(): gs=gs[:5]
        if len(gs)==5: gs=gs[:4]+[gs[4],'']
        if len(gs)!=6: print('GROUPS',len(gs),p)
        if p.strip() in X: gs=widen(gs,X.pop(p.strip()))
        seen=set(); out=[]
        # exact names first so an alias never shadows a real entry
        prim=set(norm(a.split('=')[0]) for g in gs for a in g.split(','))
        for g in gs:
            o=[]
            for a in g.split(','):
                n=[x.strip() for x in a.split('=') if x.strip()]
                if not n: continue
                k=norm(n[0])
                if k in AC or (pack=='philippines' and k in PH): n[0]=n[0].upper()
                if k in seen: continue
                al=[x for x in n[1:] if norm(x) not in seen and (norm(x)==k or norm(x) not in prim)]
                seen.add(k); seen.update(map(norm,al)); o.append('='.join([n[0]]+al))
            out.append(o)
        pool=out[5] or out[4]
        if len(pool)>4 or not out[5]:
            k=min(4,max(1,len(pool)//3)); st=len(pool)/k; top=[pool[int(st*i+st/2)] for i in range(k)]
            rest=[x for x in pool if x not in top]
            out[4]=(out[4]+rest) if out[5] else rest
            out[5]=top
        out=[','.join(o) for o in out]
        Q.append({'k':pack,'p':p.strip(),'a':out})
if X: print('NO SUCH PROMPT',list(X))
# ---- countries
C=json.load(open(D+'x_world-countries-5.1.0/package/countries.json'))
ex={'Palestine','Kosovo','Taiwan','Vatican City'}
C=[c for c in C if (c.get('independent') and c.get('unMember')) or c['name']['common'] in ex]
fame="USA PHL JPN CHN GBR FRA CAN AUS DEU ITA KOR IND RUS BRA MEX ESP SGP THA VNM MDV BTN SAU ARG EGY ZAF IDN MYS CHE GRC TUR NLD SWE UKR ISR IRN IRQ ARE NOR PRT IRL POL NZL PRK QAT CUB COL JAM CHL PER FIN DNK BEL AUT PAK AFG NGA KEN TWN SYR LBN KHM MMR LKA NPL BGD VEN HUN CZE ISL MAR GHA HRV ETH KWT JOR MNG LAO ROU BRN ECU PAN SOM UGA PSE LBY YEM BGR SRB CRI URY PRY BOL HND GTM NIC SLV DOM HTI BHS TTO ZWE TZA CMR SEN DZA TUN SDN COD CIV RWA AGO BHR OMN KAZ MDG MNG FJI PNG GEO ARM AZE UZB ALB SVK SVN EST LVA LTU BLR LUX CYP MLT ZMB MOZ NAM BWA MLI NER TCD MRT VAT MCO UNK BIH MKD MNE MDA PLW TLS MUS SYC GUY SUR BLZ BRB GRD TKM TJK KGZ ERI SSD COG CAF GAB BFA BEN TGO SLE LBR GIN GMB MWI BDI SWZ LSO DJI TON WSM SLB VUT TUV NRU MHL FSM KIR ATG LCA VCT DMA KNA AND SMR LIE CPV GNB GNQ STP COM".split()
trap=set('MDV BTN LIE MCO VAT KAZ LUX SMR MDG ISL KIR NRU TUV AND TCD DJI BRN LSO'.split())
rank={}
for i,c in enumerate(fame): rank.setdefault(c,i)
for c in C:
    if c['cca3'] not in rank: print('no fame',c['cca3'],c['name']['common'])
al={'USA':'usa=america=us=united states of america','GBR':'uk=great britain=britain','KOR':'korea','COD':'dr congo=drc=democratic republic of the congo=democratic republic of congo=congo kinshasa','COG':'congo=republic of congo=congo brazzaville','CIV':'cote divoire','CZE':'czech republic','MMR':'burma','SWZ':'swaziland','TLS':'east timor','CPV':'cabo verde','ARE':'uae','NLD':'holland','VAT':'vatican=holy see','MKD':'macedonia','TUR':'turkiye','PRK':'dprk','BIH':'bosnia','CAF':'car','PNG':'png','STP':'sao tome','KNA':'st kitts and nevis=st kitts=saint kitts','LCA':'st lucia','VCT':'st vincent and the grenadines=st vincent=saint vincent','ATG':'antigua','TTO':'trinidad','FSM':'federated states of micronesia','BHS':'the bahamas','GMB':'the gambia','SAU':'ksa','NZL':'nz','PHL':'pilipinas'}
def nm(c):
    n=c['name']['common'].replace(',','')
    if c['cca3']=='COD': n='Democratic Republic of the Congo'
    if c['cca3']=='COG': n='Republic of the Congo'
    if c['cca3']=='STP': n='Sao Tome and Principe'
    if c['cca3']=='CIV': n='Ivory Coast'
    a=al.get(c['cca3']); return n+('='+a if a else '')
def cuts(n):
    if n<=4: return [1,2,3,4,4][:]
    a=max(1,round(n*.14)); b=max(a+1,round(n*.40)); c=max(b+1,round(n*.70)); k=max(1,min(3,round(n*.06)))
    return [a,b,min(c,n-k-1) if n-k-1>b else b,n-k,n]
def ctiers(L,disp):
    L=sorted(L,key=lambda c:rank.get(c['cca3'],99))
    traps=[c for c in L if c['cca3'] in trap][:3] if len(L)>9 else []
    L=[c for c in L if c not in traps]
    a,b,c_,d,e=cuts(len(L)); j=lambda x:','.join(disp(c) for c in x)
    return [j(L[:a]),j(traps),j(L[a:b]),j(L[b:c_]),j(L[c_:d]),j(L[d:])]
by={c['cca3']:c for c in C}
n0=lambda c:norm(c['name']['common'])
def add(p,L,disp=nm):
    L=list(L)
    if len(L)<6: print('few',p,len(L)); return
    Q.append({'k':'geography','p':p,'a':ctiers(L,disp)})
for l in 'ABCGILMNPST': add(f'Name a country that starts with {l}',[c for c in C if n0(c).startswith(l.lower()) or (c['cca3']=='CIV' and l in 'IC')and l=='I'])
add('Name a country that ends in “-ia”',[c for c in C if n0(c).endswith('ia')])
add('Name a country that ends in “-land” or “-stan”',[c for c in C if re.search('(land|lands|stan)$',n0(c))])
add('Name a landlocked country',[c for c in C if c['landlocked']])
add('Name an island country',[c for c in C if not c['borders'] and not c['landlocked'] or c['cca3'] in('GBR','IRL','IDN','TLS','PNG','HTI','DOM','BRN','LKA')])
reg=lambda r:[c for c in C if c['region']==r]
sub=lambda *r:[c for c in C if c['subregion'] in r]
add('Name a country in Africa',reg('Africa')); add('Name a country in Europe',reg('Europe')); add('Name a country in Asia',reg('Asia'))
add('Name a country in South America',sub('South America')); add('Name a country in the Caribbean',sub('Caribbean')); add('Name a country in Oceania',reg('Oceania'))
for x,t in (('DEU','Germany'),('CHN','China'),('RUS','Russia'),('BRA','Brazil'),('FRA','France')):
    add(f'Name a country that shares a land border with {t}',[by[b] for b in by[x]['borders']+{'FRA':['BRA','SUR'],'BRA':['FRA']}.get(x,[]) if b in by])
for k,t in (('spa','Spanish'),('fra','French'),('ara','Arabic'),('eng','English')):
    add(f'Name a country where {t} is an official or national language',[c for c in C if k in c['languages']])
add('Name a country with a four-letter name',[c for c in C if len(n0(c))==4])
add('Name a country with a five-letter name',[c for c in C if len(n0(c))==5])
add('Name a country with more than one word in its name',[c for c in C if ' ' in n0(c)])
add('Name a country smaller than 1,000 km²',[c for c in C if 0<c['area']<1000])
add('Name a country bigger than 1,000,000 km²',[c for c in C if c['area']>1e6])
add('Name a country crossed by the equator',[by[x] for x in 'ECU COL BRA GAB COG COD UGA KEN SOM IDN STP KIR'.split()])
capal={'Washington D.C.':'washington dc=washington','Kyiv':'kiev','Mexico City':'','Vatican City':'vatican','Ulan Bator':'ulaanbaatar','City of San Marino':'san marino','Nur-Sultan':'astana','Astana':'nur sultan','Naypyidaw':'nay pyi taw','Panama City':'','Saint George\'s':'st georges',"St. George's":'saint georges','Yaoundé':'','Sri Jayawardenepura Kotte':'','Colombo':'sri jayawardenepura kotte','Jerusalem':'tel aviv'}
def cap(c):
    ks=c['capital']; n=ks[0].replace(',','')
    a=[x for x in ks[1:]]+([capal[n]] if capal.get(n) else [])
    return '='.join([n]+a)
cc=[c for c in C if c['capital'] and c['cca3'] not in('ISR','PSE')]
for r in ('Africa','Europe','Asia'): add(f'Name a capital city in {r}',[c for c in cc if c['region']==r],cap)
for l in 'BMPST': add(f'Name a national capital that starts with {l}',[c for c in cc if norm(c['capital'][0]).startswith(l.lower())],lambda c,l=l:'='.join(x for x in cap(c).split('=') if norm(x).startswith(l.lower())))
# ---- words
raw=msgpack.load(gzip.open(D+'wfx/wordfreq/data/large_en.msgpack.gz'),raw=False)
W=set(json.load(open(D+'x_an-array-of-english-words-2.0.0/package/index.json')))
bad=re.compile(r'fuck|shit|cunt|nigg|faggot|^fag|whor(e|ing)|^slut|^rap(e|es|ed|ing|ist|ists)$|bitch|bastard|^cock(s|y|suck.*)?$|^dick|penis|vagin|porn|^nazi|^coons?$|^kike|^twat|wank|^puss(y|ies)|retard|^chink|^dyke|^tits|jizz|^semen|^anal$|^anus|^arse|^ass(es|hole.*)?$|^cum(s|ming)?$|trann|^homos?$|^paki|negro|^gook|wetback|incest|^pedo|molest|^sex|orgas|dildo|^clit|^boob|^horny')
words=[]
for i,b in enumerate(raw[1:]):
    for w in b:
        if w in W and len(w)>2 and not bad.search(w): words.append((w,i))
words=words[:46000]
print('words',len(words),words[-1])
WP=[ # prompt, js regex, js flags kind
('Name a word that starts with Q','^q'),('Name a word that starts with X','^x'),('Name a word that starts with Z','^z'),
('Name a word that ends in “-ology”','ology$'),('Name a word with a double Z','zz'),('Name a word with a double O','oo'),
('Name a word that contains a Q not at the start','.q'),('Name a word that ends in “-tion”','tion$'),('Name a word that starts with “un-”','^un'),
('Name a word that starts and ends with the same letter','^(.).+\\1$'),('Name a word that ends in “-ism”','ism$'),
('Name a word with three vowels in a row','[aeiou]{3}'),('Name a word with no A, E, I, O or U','^[^aeiou]+$'),
('Name a word that starts with “kn-”','^kn'),('Name a word that ends in “-ough” or “-ought”','ought?$'),('Name a word that starts with “ph-”','^ph'),
('Name a word that ends in “-que”','que$'),('Name a five-letter word that ends in Y','^.{4}y$'),('Name a word with a silent B at the end (“-mb”)','mb$'),
('Name a word that starts with “over-”','^over'),('Name a word that starts with J','^j'),('Name a word with exactly twelve letters','^.{12}$'),
('Name a word that contains “ght”','ght'),('Name a word that ends in “-ful”','ful$'),('Name a word that starts with “sn-”','^sn'),
('Name a word that contains both X and Y','^(?=.*x).*y'),('Name a word that starts with “trans-”','^trans'),('Name a word that ends in “-ette”','ette$'),
('Name a word that ends in “-ock”','ock$'),('Name a palindrome (reads the same backwards)','PAL')]
for p,r in WP:
    m=[w for w,_ in words if (w==w[::-1] if r=='PAL' else re.search(r,w))]
    print(len(m),p,m[:4],m[-2:])
    Q.append({'k':'words','p':p,'r':r})
P=[re.compile(r) for _,r in WP if r!='PAL']
fit=lambda w:w==w[::-1] or any(p.search(w) for p in P)
have=set(w for w,_ in words)
rk=[w for w,_ in words if fit(w)]
un=sorted(w for w in W if len(w)>2 and w not in have and fit(w) and not bad.search(w))
print('ranked',len(rk),'unranked',len(un))
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
open('data.js','w').write('// Question bank. a = answer tiers from most common to rarest (= separates accepted spellings); r = word pattern\nwindow.BANK=[\n'+',\n'.join(map(J,Q))+'\n];\n// WORDS: common to rare; WORDS2: valid but too obscure to rank\nwindow.WORDS='+J(' '.join(rk))+';\nwindow.WORDS2='+J(' '.join(un))+';\n')
cnt=collections.Counter(q['k'] for q in Q); print(cnt,sum(cnt.values()), sum(a.count(',')+1 for q in Q if 'a' in q for a in q['a'] if a))
for q in Q:
    if 'a' in q:
        z=[a.count(',')+1 if a else 0 for a in q['a']]
        if not z[5] or not z[0] or z[5]>4 or sum(z)<9: print('CHECK',q['p'],z)
