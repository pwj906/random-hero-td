# full-game bot: boards forced to one family, median wave reached
# usage: game_bot.py site out.json seeds configs(json)
import sys,json,statistics
from pathlib import Path
from playwright.sync_api import sync_playwright
site,outp,NS=sys.argv[1],sys.argv[2],int(sys.argv[3]);CF=json.loads(sys.argv[4])
JS=r"""
window.GAME=function(allow,seed,cap){
  let rs=seed;Math.random=()=>{rs=(rs*16807)%2147483647;return (rs-1)/2147483646};
  window.AUG_AUTO=ch=>ch[Math.floor(Math.random()*ch.length)];
  const ok=t=>!t.off&&(!allow||allow.includes(t.uid));
  const pool=g=>TOWERS.filter(t=>t.grade===g&&ok(t));
  start("normal");running=true;
  const role=allow?ROLE[allow[0]]:null;
  const fix=()=>{for(const tw of [...S.towers]){const t=TOWERS[tw.type];if(ok(t))continue;const p=pool(t.grade);if(!p.length)continue;const sl=tw.slot;removeTower(tw);addTower(sl,p[Math.floor(Math.random()*p.length)].i,false)}
    for(const tw of [...S.towers]){if(ROLE[TOWERS[tw.type].uid]==="Melee"&&!edgeSlot(tw.slot))meleeToEdge(tw)}};
  const keys=()=>{const r=allow?[ROLE[allow[0]]]:["Melee","Shot"];return [...r,"Single","Area"]};
  const act=()=>{
    if(rewardOpen||S.tok.boss>0){if(S.bPot==null)S.bPot=BOSS_GOLD*Math.max(1,Math.floor((S.wi)/10));S.ore+=S.bPot;S.bPot=null;S.tok.boss=0;rewardOpen=false;$("rewardOv").hidden=true}
    let guard=0;while(S.ore>=100&&SLOTS.some(s=>!s.tower)&&guard++<60){const p=pool(0);S.picks.push(p[Math.floor(Math.random()*p.length)].i);summon()}
    for(let k=0;k<4;k++){if(!mergeablePairs())break;mergeAll();fix()}
    let g2=0;while(g2++<40){let best=null,bc=1e18;for(const k of keys()){const c=upgCostOf(k);if(c<bc){bc=c;best=k}}if(S.gas<bc)break;buyUpg(best)}
  };
  let n=0;
  while(!S.over&&S.wi<cap&&n<3e6){
    if(S.phase==="prep"){act();S.cd=1}
    tick();n++}
  return {wave:S.wi+1,life:S.life,ticks:n,kills:S.kills,towers:S.towers.map(t=>TOWERS[t.type].grade+1)};
};0
"""
res={}
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={"width":390,"height":844});e=[];pg.on("pageerror",lambda x:e.append(str(x)))
    pg.goto(Path(site,"index.html").as_uri());pg.wait_for_timeout(4000);pg.evaluate("window.renderPanels=()=>{};window.log=()=>{};window.banner=()=>{};window.sfx=()=>{};window.renderBubble=()=>{};0")
    pg.evaluate(JS)
    for name,allow in CF.items():
        ws=[]
        for sd in range(1,NS+1):
            r=pg.evaluate("([a,s])=>GAME(a,s,150)",[allow,sd*7919]);ws.append(r["wave"]);print(r,flush=True) if NS<=2 else None
        res[name]={"median":statistics.median(ws),"waves":ws}
        print(name,res[name]["median"],sorted(ws),flush=True)
    print("err",e[:3]);b.close()
json.dump(res,open(outp,"w",encoding="utf8"),ensure_ascii=False)
