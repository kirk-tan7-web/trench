import pickle,math,statistics as st
Q=pickle.load(open('qrank.pkl','rb'));C,TOT,_=pickle.load(open('country.pkl','rb'))
QT=sum(Q.values())
# share of a country's reading, in parts per billion. Views under the reporting limit are missing, so those are guessed from worldwide reading
def seen(q,cc):
    v=C.get(q,{}).get(cc);return v/TOT[cc]*1e9 if v else None
LIM={}
def floor(cc):
    if cc not in LIM:
        L=sorted(c[cc] for c in C.values() if cc in c);LIM[cc]=(L[len(L)//50] if L else 90)/max(1,TOT[cc])*1e9
    return LIM[cc]
def share(q,cc):
    s=seen(q,cc);w=Q.get(q,200)/QT*1e9
    if s: return max(s,w*.15),True
    return min(floor(cc)*.8,w*.5) if TOT[cc]>3e6 else w,False
def lv(x): return sum(x>=t for t in (60,300,1500,7000,30000))
if __name__=='__main__':
    T={'taiko':'Q208190','Lionel Messi':'Q615','Pele':'Q12897','Manny Pacquiao':'Q486359','Kobe':'Q25369','apple':'Q89','durian':'Q41050','Jollibee':'Q37614','Naruto':'Q642','sumo':'Q40561','Doraemon':'Q203705','Queen':'Q15862','Franz Beckenbauer':'Q14340','Mayon':'Q193526','Mount Fuji':'Q39231','salak':'Q833500','carrot':'Q81'}
    for n,i in T.items(): print(n,Q.get(i),{cc:(round(share(i,cc)[0]),share(i,cc)[1]) for cc in ('PH','US','JP','DE')})
    print({c:round(floor(c)) for c in ('PH','US','JP','DE','IT','KR','TH','ID')},{c:TOT[c] for c in ('PH','KR','TH','ID','CN','VN')})
