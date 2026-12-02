# HPW 자동 조정: curve_bot.py를 반복 실행해 웨이브별 압박(p75)이 목표 곡선 T(w)에 맞도록 HPW를 곱해 나간다.
# usage: python3 tools/curve_tune.py <시작 HPW json> <반복 수> <시드 수> <태그>  (빌드를 http://localhost:8766 에 띄워 둘 것)
import json,subprocess,statistics as st,sys,math
hpw=json.load(open(sys.argv[1]));it=int(sys.argv[2]);NS=int(sys.argv[3]);tag=sys.argv[4]
def T(w):
    if w<=40:return .18+.44*(w-1)/39
    return min(1.1,.65+(w-40)*.04)
def q(a,f):a=sorted(a);return a[min(len(a)-1,int(len(a)*f))]
for k in range(it):
    subprocess.run(["python3","/home/claude/random-hero-td/tools/curve_bot.py","http://localhost:8766/index.html",str(NS),f"{tag}{k}.json","HPW="+json.dumps(hpw)],capture_output=True)
    R=json.load(open(f"{tag}{k}.json"));ws=sorted(r['wave'] for r in R)
    err=[];lf=[0]*len(hpw)
    for w in range(1,min(len(hpw),55)+1):
        rows=[r['W'][w-1] for r in R if len(r['W'])>=w and r['W'][w-1]]
        if len(rows)<max(6,NS*.25):continue
        p=max(.04,q([x['avgd'] for x in rows],.75));err.append(abs(math.log(p/T(w))))
        lf[w-1]=.5*math.log(T(w)/p)
    sm=list(lf)
    for i in range(len(lf)):
        if (i+1)%10==0:continue
        nb=[j for j in (i-1,i+1) if 0<=j<len(lf) and (j+1)%10!=0]
        sm[i]=.6*lf[i]+sum(.2*lf[j] for j in nb)+.2*lf[i]*(2-len(nb))
    hpw=[round(h*math.exp(max(-.15,min(.15,s))),3) for h,s in zip(hpw,sm)]
    json.dump(hpw,open(f"{tag}_hpw{k+1}.json","w"))
    print('iter',k,'death med',st.median(ws),'p10',q(ws,.1),'early',ws[:4],'mean|logerr| %.3f'%(sum(err)/len(err)),flush=True)
