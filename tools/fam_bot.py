# family-only bot (only one family can appear): same play as tools/game_len.py, the item shop never opens; the tested item is given at wave 5.
# usage: py itembot.py <build dir> <seeds> <id,id,...>   ("none" = baseline). prints "id mean median" per item
import sys,json,statistics
from pathlib import Path
from playwright.sync_api import sync_playwright
site,NS,IDS=sys.argv[1],int(sys.argv[2]),sys.argv[3].split(',');PRE=sys.argv[4] if len(sys.argv)>4 else ""
JS=r"""
window.IBOT=function(seed,fam,cap){const [fr,fa]=fam.split("_");for(const t of TOWERS)t.off=!(ROLE[t.uid]===fr&&(!!t.area)===(fa==="a"))||t._off0;const item="none";
  let rs=seed;Math.random=()=>{rs=(rs*16807)%2147483647;return (rs-1)/2147483646};
  window.AUG_AUTO=ch=>ch[0];window.FAST_LOTTO=1;
  start("normal");running=true;S.shops={};let given=false;
  const shops=()=>{const sh=S.shops||{};
    if(sh.recruit){const RW=RECRUIT_W.map((w,g)=>g>=2?w*Math.pow(2,M("rec_luck")):w),NC=3+M("rec_cards"),NH=Math.min(NC,M("rec_hi"));const cs=[];for(let c=0;c<NC;c++){const W=RW.map((w,g)=>c<NH&&g<2?0:w),T=W.reduce((a,b)=>a+b,0);let r=Math.random()*T,g=0;while(g<W.length-1&&r>=W[g]){r-=W[g];g++}const p=byGrade(g);cs.push(p[Math.floor(Math.random()*p.length)])}
      cs.sort((a,b)=>b.grade-a.grade);const sl=bestSlot(cs[0]);if(sl)addTower(sl,cs[0].i,false);sh.recruit=Math.random()<shopP("recruit")}
    sh.effect=false;
    if(sh.forge){const safe=M("forge_safe")||S.forgeTok>0;const tw=[...S.towers].filter(t=>TOWERS[t.type].grade<LEGEND&&(safe||forgeP(TOWERS[t.type].grade)>=.4)).sort((a,b)=>TOWERS[b.type].grade-TOWERS[a.type].grade)[0];
      if(tw){const t=TOWERS[tw.type];if(Math.random()<forgeP(t.grade))itemUp(tw);else if(M("forge_safe")){}else if(S.forgeTok>0)S.forgeTok--;else removeTower(tw)}sh.forge=Math.random()<shopP("forge")}
    for(const id of["goldcasino","diacasino"])if(sh[id]){const gem=id==="diacasino";let v=casinoDigit(0,gem)*1000+casinoDigit(1,gem)*100+casinoDigit(2,gem)*10+casinoDigit(3,gem);
      if(M("cas_sure"))v*=2;if(gem)S.gas+=v;else S.ore+=v;sh[id]=Math.random()<shopP(id)}};
  const act=()=>{
    if(!given&&S.wi>=4){given=true;if(item!=="none"){S.aug.push(item);augEffect(item);applyAuras()}}
    if(rewardOpen||S.tok.boss>0){if(S.bPot==null)S.bPot=BOSS_GOLD*Math.max(1,Math.floor((S.wi)/10));S.ore+=S.bPot;S.bPot=null;S.tok.boss=0;rewardOpen=false;$("rewardOv").hidden=true}
    S.augPending=false;S.augOffer=null;
    shops();
    while(S.freeTix>0&&SLOTS.some(s=>!s.tower))lotto();
    let guard=0;while(S.ore>=sumCost()&&SLOTS.some(s=>!s.tower)&&guard++<60)summon();
    for(let k=0;k<4;k++){if(!mergeablePairs())break;mergeAll()}
    for(const tw of [...S.towers])settle(tw);
    let g2=0;while(g2++<40){let best=null,bc=1e18;for(const k of["Melee","Shot","Sniper","Single","Area"]){if(!liveKey(k))continue;const c=upgCostOf(k);if(c<bc){bc=c;best=k}}if(!best||S.gas<bc)break;buyUpg(best)}
  };
  let n=0;
  while(!S.over&&S.wi<cap&&n<4e6){if(S.phase==="prep"){act();S.cd=1}tick();n++}
  return S.wi+1;
};0
"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={"width":390,"height":844});e=[];pg.on("pageerror",lambda x:e.append(str(x)))
    pg.goto(Path(site,"index.html").as_uri());pg.wait_for_timeout(4000)
    pg.evaluate("window.renderPanels=()=>{};window.log=()=>{};window.banner=()=>{};window.sfx=()=>{};window.renderBubble=()=>{};window.heroIn=()=>{};window.shopRender=()=>{};window.shopBurst=()=>{};window.lottoShow=()=>{};window.toast=()=>{};window.shopRoll=()=>{S.shops=S.shops||{};for(const s of SHOPS)if(!S.shops[s.id])S.shops[s.id]=Math.random()<shopP(s.id)};0")
    pg.evaluate("for(const t of TOWERS)t._off0=!!t.off;0");
    if PRE:pg.evaluate(PRE)
    pg.evaluate(JS)
    for it in IDS:
        ws=[pg.evaluate("([s,i])=>IBOT(s,i,150)",[sd*7919,it]) for sd in range(1,NS+1)]
        print(json.dumps({"id":it,"mean":round(sum(ws)/len(ws),2),"med":statistics.median(ws),"w":ws}),flush=True)
    if e:print('err',e[:3])
    b.close()
