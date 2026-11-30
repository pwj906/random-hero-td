import sys,json
R=json.load(open(sys.argv[1],encoding='utf8'))
SG=[204,61,211,213,54,104,51,305];AR=[401,402,403,404,405,406,407,408];MD=[411,412,413,414,415,416,417,418]
def ratio(c,r,boss):
    for lo,hi in((.08,.95),(.02,.995)):
        xs=[(R[str(c)]['out'][w][0],R[str(r)]['out'][w][0]) for w in R[str(r)]['out'] if R[str(r)]['out'][w][1]==boss and lo<R[str(r)]['out'][w][0]<hi]
        if xs:return round(sum(a for a,_ in xs)/max(1e-9,sum(b for _,b in xs)),2)
    return None
def last(u,th=.5):  # last wave where kill share >= th (rough "how far it carries")
    o=R[str(u)]['out'];ws=[int(w) for w in o if o[w][0]>=th and not o[w][1]];return max(ws) if ws else 0
print("LV | 지정 | 근접범위/지정 (일반,보스) | 중거리범위/지정 (일반,보스) | 중거리/근접범위 (일반,보스) | 50%처리 마지막웨이브 지정/근범/중범")
for L in range(8):
    s,a,m=SG[L],AR[L],MD[L]
    print(L+1,R[str(s)]['name'],R[str(a)]['name'],R[str(m)]['name'],'|',(ratio(a,s,False),ratio(a,s,True)),'|',(ratio(m,s,False),ratio(m,s,True)),'|',(ratio(m,a,False),ratio(m,a,True)),'|',last(s),last(a),last(m))
