# usage: bal3.py site_dir out.json uid,uid,...   → per hero: kill share per wave (2 seeds)
import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
site,outp,uids=sys.argv[1],sys.argv[2],[int(u) for u in sys.argv[3].split(',')]
W=[w for w in range(2,100,2)]
JS=r"""
window.SIM1=function(uid,waves,seed){
  let rs=seed||1;Math.random=()=>{rs=(rs*16807)%2147483647;return (rs-1)/2147483646};
  start("normal");running=false;S.life=1e9;S.ore=1e9;
  for(const tw of [...S.towers])removeTower(tw);
  const t=TOWERS.find(t=>t.uid===uid),melee=ROLE[uid]==="Melee",N=rtOf(t);
  const pts=[];for(let d=0;d<PATHLEN;d+=4)pts.push(pathAt(d));
  const cand=SLOTS.map((sl,k)=>[k,sl]).filter(([k,sl])=>edgeSlot(sl)===melee);
  const cov=cand.map(([k,sl])=>[k,pts.filter(p=>inSquare(N,p[0]-sl.x,p[1]-sl.y)).length]).sort((a,b)=>b[1]-a[1]);
  addTower(SLOTS[cov[0][0]],t.i,false);
  let tot=0,lk=0;const _sp=spawn,_lk=leak;
  spawn=function(def,hp,kind){tot+=hp;return _sp(def,hp,kind)};
  leak=function(m){lk+=Math.max(0,m.hp);return _lk(m)};
  const out=[];
  for(const W of waves){S.wi=W;S.mons=[];S.proj=[];S.fx=[];S.phase="prep";S.cd=1;tot=0;lk=0;let n=0;
    tick();while(S.phase==="wave"&&n<9000){tick();n++;S.life=1e9}
    out.push([W,+(1-lk/Math.max(1,tot)).toFixed(3),!!waveDef(W).boss]);}
  spawn=_sp;leak=_lk;return {name:t.name,grade:t.grade,cov:cov[0][1],out};
};0
"""
res={}
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={"width":390,"height":844});e=[];pg.on("pageerror",lambda x:e.append(str(x)))
    pg.goto(Path(site,"index.html").as_uri());pg.wait_for_timeout(4000);pg.evaluate(JS)
    for u in uids:
        r=[pg.evaluate("([u,w,s])=>SIM1(u,w,s)",[u,W,sd]) for sd in (1,7)]
        res[u]={"name":r[0]["name"],"grade":r[0]["grade"],"out":{o[0]:[round((o[1]+r[1]["out"][i][1])/2,3),o[2]] for i,o in enumerate(r[0]["out"])}}
        print(u,r[0]["name"],flush=True)
    print("err",e[:3]);b.close()
json.dump(res,open(outp,"w",encoding="utf8"),ensure_ascii=False)
