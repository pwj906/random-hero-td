# 판 길이 봇: 전 계열 소환(실제 확률), 합성·업글 최적, 확률 상점도 씀. 시드마다 도달 웨이브와 5배속 실제 시간(분).
# usage: py tools/game_len.py <빌드 폴더 or URL> <시드 수> [json 덮어쓰기 JS]
import sys,json,statistics
from pathlib import Path
from playwright.sync_api import sync_playwright
site,NS=sys.argv[1],int(sys.argv[2]);PRE=sys.argv[3] if len(sys.argv)>3 else ""
JS=r"""
window.GLEN=function(seed,cap){
  let rs=seed;Math.random=()=>{rs=(rs*16807)%2147483647;return (rs-1)/2147483646};
  const PRI={int:9,weak:8,fam:7,hero:6,gold:6,kill:5,scost:5,sumlv:4,sp:4,dia:4,pos:3,get:3,rnd:3,life:2,ins:2,ish:1,shop:2,rec:1,forge:1,cas:0,sell:0};const best=ch=>ch.slice().sort((a,b)=>(b.tier*3+(PRI[b.cat]||0))-(a.tier*3+(PRI[a.cat]||0)))[0];window.AUG_AUTO=ch=>best(ch);
  start("normal");running=true;S.shops={};if(window.GIVE){for(const id of window.GIVE){S.aug.push(id);augEffect(id)}}window.SPENT=0;if(!window._smw){window._smw=1;const _sm=summon;summon=function(){const o=S.ore;_sm();if(S.ore<o)window.SPENT+=o-S.ore}}
  const pickCard=()=>{let r=Math.random()*100,g=0;while(g<6&&r>=RECRUIT_W[g]){r-=RECRUIT_W[g];g++}const p=byGrade(g);return p[Math.floor(Math.random()*p.length)]};
  const shops=()=>{const sh=S.shops||{};
    if(sh.recruit){const cs=[pickCard(),pickCard(),pickCard()].sort((a,b)=>b.grade-a.grade);const sl=bestSlot(cs[0]);if(sl){addTower(sl,cs[0].i,false);sh.recruit=Math.random()<.05}}
    if(sh.effect){const ch=typeof augDeal==="function"?augDeal(3):augRoll(3,[],0);if(ch.length)augTake(best(ch).id);sh.effect=Math.random()<.05}
    if(sh.forge){const tw=[...S.towers].filter(t=>TOWERS[t.type].grade<GOD&&FORGE_P[TOWERS[t.type].grade]>=.4).sort((a,b)=>TOWERS[b.type].grade-TOWERS[a.type].grade)[0];if(tw){const t=TOWERS[tw.type];if(Math.random()<FORGE_P[t.grade]){const p=byGrade(t.grade+1);const sl=tw.slot;removeTower(tw);addTower(sl,p[Math.floor(Math.random()*p.length)].i,false)}else removeTower(tw)}sh.forge=Math.random()<.05}
    for(const id of["goldcasino","diacasino"])if(sh[id]){const gem=id==="diacasino";if((gem?S.gas:S.ore)>=100){if(gem)S.gas-=100;else S.ore-=100;let r=Math.random()*100,k=0;while(k<CASINO.length-1&&r>=CASINO[k][0]){r-=CASINO[k][0];k++}if(gem)S.gas+=CASINO[k][1];else S.ore+=CASINO[k][1]}sh[id]=Math.random()<.03}};
  const act=()=>{
    if(rewardOpen||S.tok.boss>0){if(S.bPot==null)S.bPot=BOSS_GOLD*Math.max(1,Math.floor((S.wi)/10));S.ore+=S.bPot;S.bPot=null;S.tok.boss=0;rewardOpen=false;$("rewardOv").hidden=true}
    if(S.augPending&&S.augOffer){augTake(S.augOffer.ch[0].id)}
    shops();
    let rsv=0;if(window.HUMAN===2){ /* 12-09 사용자 방식: 직전 웨이브 빠듯(몹 길 절반↑ 또는 목숨 잃음)→다 소환, 여유→모음, 이자 한도 넘는 돈만 소환 */
      const tight=(S.lastD||0)>(window.TIGHT||.5)||S.life<(S.lifeMark??S.life);rsv=tight?0:Math.min(intMax()/intRate(),S.ore)}
    else if(window.HUMAN)rsv=S.life>=(S.lifeMark??S.life)?Math.min(intMax()/intRate(),Math.max(0,S.wi-8)*300):0;
    S.lifeMark=S.life;let guard=0;while(S.ore-rsv>=sumCost()&&S.ore>=sumCost()&&SLOTS.some(s=>!s.tower)&&guard++<60)summon();
    for(let k=0;k<4;k++){if(!mergeablePairs())break;mergeAll()}
    for(const tw of [...S.towers])settle(tw); // a player drags heroes that cannot reach the road
    let g2=0;while(g2++<40){let best=null,bc=1e18;for(const k of["Melee","Shot","Sniper","Single","Area"]){const c=upgCostOf(k);if(c<bc){bc=c;best=k}}if(S.gas<bc)break;buyUpg(best)}
  };
  let n=0,prep=0,lastPrep=-1;
  while(!S.over&&S.wi<cap&&n<4e6){
    if(S.phase==="prep"){if(lastPrep!==S.wi){prep+=S.cd;lastPrep=S.wi;S.lastD=S.curD||0;act();S.curD=0}else act();S.cd=1}
    else if(S.phase==="wave"){let d=S.curD||0;for(const m of S.mons)if(!m.dead&&m.kind!=="mission"&&m.d/PATHLEN>d)d=m.d/PATHLEN;S.curD=d}
    tick();n++}
  return {spent:window.SPENT,wave:S.wi+1,ticks:n,prep,life:S.life,top:Math.max(...S.towers.map(t=>TOWERS[t.type].grade+1))};
};0
"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={"width":390,"height":844});e=[];pg.on("pageerror",lambda x:e.append(str(x)))
    url=site if site.startswith("http") else Path(site,"index.html").as_uri()
    pg.goto(url);pg.wait_for_timeout(4000)
    pg.evaluate("window.renderPanels=()=>{};window.log=()=>{};window.banner=()=>{};window.sfx=()=>{};window.renderBubble=()=>{};window.heroIn=()=>{};window.shopRender=()=>{};window.shopRoll=(()=>{const R=window.shopRoll;return()=>{S.shops=S.shops||{};for(const s of SHOPS)if(!S.shops[s.id])S.shops[s.id]=Math.random()<s.p}})();0")
    if PRE:pg.evaluate(PRE)
    pg.evaluate(JS);rows=[]
    for sd in range(1,NS+1):
        r=pg.evaluate("([s])=>GLEN(s,250)",[sd*7919+int(__import__("os").environ.get("SEED0","0"))]);m=r["ticks"]/24/5/60;mp=(r["ticks"]+r["prep"])/24/5/60
        rows.append((r["wave"],m,mp));print(f"spent {r['spent']} seed{sd:2d} wave {r['wave']:3d}  fight {m:5.1f}m  +prep {mp:5.1f}m  topLV {r['top']}",flush=True)
    ws=sorted(x[0] for x in rows);ms=sorted(x[1] for x in rows);mps=sorted(x[2] for x in rows)
    q=lambda a,f:a[min(len(a)-1,int(len(a)*f))]
    print(f"WAVE p10 {q(ws,.1)} med {statistics.median(ws)} p90 {q(ws,.9)} | FIGHT min p10 {q(ms,.1):.1f} med {statistics.median(ms):.1f} p90 {q(ms,.9):.1f} | +PREP p10 {q(mps,.1):.1f} med {statistics.median(mps):.1f} p90 {q(mps,.9):.1f}")
    print('err',e[:3]);b.close()
