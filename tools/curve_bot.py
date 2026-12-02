# 난이도 곡선 봇: game_len.py와 같은 플레이(전 계열 소환·합성·업글·상점)로 여러 판을 돌려
# 웨이브마다 '압박'(몹이 길을 얼마나 깊이 들어왔나, 0~1, 1=새어 나감)·잃은 목숨·죽은 웨이브를 모은다.
# usage: python3 tools/curve_bot.py <URL> <시드 수> <out.json> [덮어쓰기 JS]
import sys,json
from playwright.sync_api import sync_playwright
url,NS,outp=sys.argv[1],int(sys.argv[2]),sys.argv[3];PRE=sys.argv[4] if len(sys.argv)>4 else ""
JS=open(__file__.replace('curve_bot.py','game_len.py'),encoding='utf8').read().split('JS=r"""')[1].split('"""')[0]
JS=JS.replace("window.GLEN=function(seed,cap){","window.GLEN=function(seed,cap){const W=[];let cur=null;const _lk=leak;leak=function(m){if(cur&&m.kind!=='mission'){cur.leak++;cur.sd+=1.3;cur.nd++}return _lk(m)};const _kl=kill;kill=function(m){if(cur&&!m.dead&&m.kind!=='mission'){cur.sd+=m.d/PATHLEN;cur.nd++}return _kl(m)};")
JS=JS.replace("tick();n++}","if(S.phase==='wave'){if(!cur||cur.w!==S.wi){cur={w:S.wi,leak:0,maxd:0,sd:0,nd:0,life0:S.life,f0:n};W[S.wi]=cur}for(const m of S.mons)if(!m.dead&&m.kind!=='mission'&&m.d/PATHLEN>cur.maxd)cur.maxd=m.d/PATHLEN}else if(cur&&cur.life1==null){cur.life1=S.life;cur.dur=n-cur.f0}\n    tick();n++}if(cur&&cur.life1==null){cur.life1=S.life;cur.dur=n-cur.f0}")
JS=JS.replace("return {wave:S.wi+1,","return {W:W.map(c=>c&&{w:c.w,leak:c.leak,maxd:+c.maxd.toFixed(3),avgd:c.nd?+(c.sd/c.nd).toFixed(3):0,lost:c.life0-c.life1,dur:c.dur}),wave:S.wi+1,")
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={"width":390,"height":844});e=[];pg.on("pageerror",lambda x:e.append(str(x)))
    pg.goto(url);pg.wait_for_timeout(4000)
    pg.evaluate("window.renderPanels=()=>{};window.log=()=>{};window.banner=()=>{};window.sfx=()=>{};window.renderBubble=()=>{};window.heroIn=()=>{};window.shopRender=()=>{};window.shopRoll=(()=>{return()=>{S.shops=S.shops||{};for(const s of SHOPS)if(!S.shops[s.id])S.shops[s.id]=Math.random()<s.p}})();0")
    if PRE:pg.evaluate(PRE)
    pg.evaluate(JS);runs=[]
    for sd in range(1,NS+1):
        r=pg.evaluate("([s])=>GLEN(s,250)",[(sd+int(__import__("os").environ.get("SEED0","0")))*7919]);runs.append(r);print(sd,r["wave"],flush=True)
    print('err',e[:3]);b.close()
json.dump(runs,open(outp,"w"),ensure_ascii=False)
