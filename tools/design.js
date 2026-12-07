/* 디자인 확인 모드 — 시험판에만 붙는다(배포 빌드에는 들어가지 않음). 게임 스크립트 끝에 이어 붙여 같은 변수에 접근한다. */
(()=>{
const D={on:false,pose:null,tags:true,aura:true,snd:false,only:null,sel:null,n:26};window.DM=D;
/* 판에 세울 영웅(uid). 처음엔 비어 있고, 아래 목록을 눌러 넣고 뺀다. 이 기기에 기억 */
D.pick=new Map((()=>{try{const v=JSON.parse(localStorage.getItem("dmPick")||"[]");return Array.isArray(v)?v.map(u=>Array.isArray(u)?u:[u,1]):[]}catch(e){return[]}})());
const savePick=()=>{try{localStorage.setItem("dmPick",JSON.stringify([...D.pick]))}catch(e){}},MAXN=6;
const RN={Melee:"근거리",Shot:"중거리",Sniper:"원거리"},PN=["대기","준비","공격","마무리"];
const roster=()=>TOWERS.filter(t=>!t.off).sort((a,b)=>a.grade-b.grade||a.i-b.i);
/* 길 옆 칸을 시계 방향으로, 한 칸씩 띄워서 먼저 쓰고 모자라면 나머지 */
const mid=()=>{let x=0,y=0;for(const q of SLOTS){x+=q.x;y+=q.y}return[x/SLOTS.length,y/SLOTS.length]};
/* 옆으로 치는 모습이 보이게: 왼쪽 줄·오른쪽 줄을 한 줄씩 건너 먼저(4+4), 그다음 나머지 길 옆 */
const ring=()=>{const xs=SLOTS.map(q=>q.x),lo=Math.min(...xs),hi=Math.max(...xs),col=x=>SLOTS.map((q,k)=>[k,q]).filter(([,q])=>q.x===x).sort((a,b)=>a[1].y-b[1].y).map(a=>a[0]),Lc=col(lo),Rc=col(hi),ev=a=>a.filter((_,i)=>i%2===0),od=a=>a.filter((_,i)=>i%2),A=[...ev(Lc),...ev(Rc),...od(Lc),...od(Rc)];return[...A,...SLOTS.map((q,k)=>k).filter(k=>edgeSlot(SLOTS[k])&&!A.includes(k))]};
const inner=()=>{const[cx,cy]=mid();return SLOTS.map((q,k)=>[k,Math.hypot(q.x-cx,q.y-cy)]).filter(([k])=>!edgeSlot(SLOTS[k])).sort((a,b)=>a[1]-b[1]).map(a=>a[0])};
/* ---- 게임 동작 덮어쓰기(모드가 켜졌을 때만) ---- */
const _leak=leak;leak=m=>{if(!D.on)return _leak(m);m.d-=PATHLEN};
/* 디자인 모드의 몹: 체력이 줄어드는 게 보이게 유한 체력, 0이 되면 죽지 않고 다시 꽉 참 */
const DM_HP=4e6;const _damage=damage;damage=function(m,...a){if(D.on&&m.maxhp!==DM_HP){m.hp=m.maxhp=DM_HP}return _damage(m,...a)};
const _kill=kill;kill=m=>{if(D.on){m.hp=m.maxhp;return}return _kill(m)};
if(typeof crateTick==="function"){const _crate=crateTick;crateTick=()=>{if(!D.on)_crate()}} /* 12-04 보급상자 코드가 지워져 없을 수 있음 */
const _lv=lvText;lvText=(c,tw)=>{if(!D.on||D.tags)_lv(c,tw)};
const _sfx=sfx;sfx=(...a)=>{if(!D.on||D.snd)_sfx(...a)};
const _pose0=drawPose,_pose=function(c,t,...r){const s=SPR[t.uid],k=s&&s.aura;if(!D.on||D.aura||!k)return _pose0(c,t,...r);s.aura=null;const v=_pose0(c,t,...r);s.aura=k;return v};drawPose=function(c,t,x,y,R,ang,tw){
  if(D.on&&tw&&D.dir){const P=POSE[t.uid],dg0=tw.dg;tw.dg=D.dir.dg&&P&&P.diag&&P.diag[D.dir.dg]?D.dir.dg:null;const pf=tw.pf;if(D.pose!=null)tw.pf=D.pose;const a=tw.atk;if(D.pose!=null)tw.atk=null;const r=_pose(c,t,x,y,R,ang,tw);tw.atk=a;tw.pf=pf;tw.dg=dg0;return r} /* 방향 고정 */
  if(!D.on||!tw||D.pose==null)return _pose(c,t,x,y,R,ang,tw);
  const a=tw.atk;tw.atk=null;tw.pf=D.pose;const r=_pose(c,t,x,y,R,ang,tw);tw.atk=a;tw.pf=null;return r};
function mobs(){S.mons=[];for(let i=0;i<D.n;i++){const def=waveDef(themeI*20+Math.floor(i/4)%4);spawn(def,1e12,"wave");const m=S.mons[S.mons.length-1];m.d=PATHLEN*i/D.n;m.spd=2.2;const p=pathAt(m.d);m.x=p[0];m.y=p[1];m.a=p[2]}}
const _heroIn=heroIn;heroIn=(t,sl)=>{if(!D.placing)_heroIn(t,sl)};
function grouped(only){ /* 지정은 위쪽, 범위는 아래쪽. 근거리는 길에 닿는 칸(맨 윗줄·맨 아랫줄·양옆 줄)에만 세운다 */
  const ys=[...new Set(SLOTS.map(q=>q.y))].sort((a,b)=>a-b),xs=[...new Set(SLOTS.map(q=>q.x))].sort((a,b)=>a-b),at=(x,y)=>SLOTS.find(q=>q.x===x&&q.y===y);
  const L=xs[0],Rr=xs[xs.length-1],n=ys.length;
  const top=[...xs.map(x=>at(x,ys[0])),at(L,ys[1]),at(L,ys[2]),at(Rr,ys[1]),at(Rr,ys[2])],bot=[...xs.map(x=>at(x,ys[n-1])),at(L,ys[n-2]),at(L,ys[n-3]),at(Rr,ys[n-2]),at(Rr,ys[n-3])];
  let ok=false;const want=t=>!only||only.has(t.uid);for(const[ar,sl]of[[0,top],[1,bot]]){roster().filter(t=>!!t.area===!!ar).forEach((t,i)=>{if(want(t)&&sl[i]&&!sl[i].tower){addTower(sl[i],t.i,false);ok=true}})}
  const rest=roster().filter(t=>want(t)&&!S.towers.some(tw=>tw.type===t.i)),free=SLOTS.filter(q=>!q.tower&&edgeSlot(q)).concat(SLOTS.filter(q=>!q.tower&&!edgeSlot(q)));rest.forEach((t,i)=>free[i]&&addTower(free[i],t.i,false));
  if(only)for(const t of roster()){const n=(only.get(t.uid)||0)-1,first=S.towers.find(tw=>tw.type===t.i);for(let k=0;k<n&&first;k++){const melee=t.upg==="Melee",fs=SLOTS.filter(q=>!q.tower).sort((a,b)=>(melee?(edgeSlot(b)-edgeSlot(a)):0)||Math.hypot(a.x-first.x,a.y-first.y)-Math.hypot(b.x-first.x,b.y-first.y));if(fs[0])addTower(fs[0],t.i,false)}}
  return ok}
function place(){D.placing=true;try{place0()}finally{D.placing=false}}
function place0(){for(const tw of [...S.towers])removeTower(tw);S.sel=null;S.fx=[];S.proj=[];
  const EDGE=ring(),INNER=inner();
  if(D.only!=null){for(const i of [1,2,5,6,11])addTower(SLOTS[EDGE[i]],D.only,false);addTower(SLOTS[INNER[0]],D.only,false)}
  else grouped(D.on?D.pick:null);
  S.fx=[];$("banner").style.display="none"}
function enter(){
  Object.assign(tipSeen,{summon:1,merge:1,aug:1,upg:1,boss:1});D.entering=true;start("normal");D.entering=false;S.phase="design";S.cd=1e9;D.on=true;D.pose=null;D.only=null;speed=1;paused=false;
  document.body.classList.add("design");if(D.sel==null)D.sel=roster()[0].i;place();mobs();ui();setTimeout(fitVp,0);setTimeout(fitVp,400)}
function leave(){D.on=false;running=false;S.mons=[];document.body.classList.remove("design","dmMin");setTimeout(fitVp,0);$("banner").style.display="";$("goHome").click()}
/* 지금 판을 계속 깨끗하게: 배너·알림·도움말 숨기기 */
const css=document.createElement("style");css.textContent=`
body.design .toast,body.design #toast,body.design #banner,body.design .bubble,body.design .mnav,body.design .ctl,body.design .skip,body.design .lotto,body.design .mergeAll,body.design .hud,body.design #mapNext,body.design .mapBanner,body.design .tip{display:none!important}
#dmTop,#dmPan,#dmBig,#dmTap{display:none}
body.design #dmTop{display:flex;position:fixed;z-index:60;left:0;right:0;top:0;gap:6px;padding:8px;align-items:center;background:rgba(27,36,80,.92);color:#fff;font:700 13px sans-serif}
#dmTop b{flex:1;text-align:center;font-size:14px;white-space:nowrap}#dmTop .dmb{white-space:nowrap}
body.design #dmPan{display:block;position:fixed;z-index:60;left:0;right:0;bottom:0;background:#1f2c63;color:#fff;font:700 12px sans-serif;padding:8px 8px calc(8px + env(safe-area-inset-bottom));box-shadow:0 -3px 12px rgba(0,0,0,.35)}
body.design #dmTap{display:none;position:fixed;z-index:50;inset:0;touch-action:manipulation}
.dmb{appearance:none;border:0;border-radius:9px;background:#34478f;color:#fff;font:700 12px sans-serif;padding:6px 10px;min-height:30px;cursor:pointer}
.dmb[aria-pressed=true]{background:#ffd24d;color:#1b2450}
.dmr{display:flex;gap:5px;align-items:center;margin-top:4px}.dmr>span{width:30px;flex:none;color:#b9c6ff}.dmr .dmb{flex:1;padding:8px 2px}
#dmL{display:flex;gap:5px;overflow-x:auto;padding-bottom:2px}
#dmL button{flex:none;width:58px;padding:3px 0 4px;border-radius:10px;border:2px solid transparent;background:#2b3a7c;color:#fff;font:700 10px sans-serif;cursor:pointer}
#dmL button.pk{background:#2f7d5a;position:relative}#dmL button.pk::after{content:attr(data-n);position:absolute;top:2px;right:4px;font-size:11px;color:#b6ffd9}#dmL button[aria-pressed=true]{border-color:#ffd24d}#dmL button[aria-pressed=true]:not(.pk){background:#3d50a3}#dmL .im{display:block;width:44px;height:44px;margin:0 auto;overflow:hidden}#dmL img{width:100%;height:100%;transform:scale(1.5);transform-origin:50% 62%}
body.design.dmMin #dmPan .dmr,body.design.dmMin #dmC{display:none}
#dmC{display:block;width:100%;height:84px;border-radius:10px;margin-top:6px;background:#78aa5a;cursor:zoom-in}
body.design #dmBig.on{display:flex;position:fixed;z-index:70;inset:0;flex-direction:column;background:rgba(15,20,50,.97);color:#fff;font:700 14px sans-serif;padding:12px;gap:8px;box-sizing:border-box}
#dmBig canvas{flex:1;min-height:0;width:100%;border-radius:14px}
@media(min-width:900px){body.design #dmPan{left:auto;top:52px;width:380px}#dmL{flex-wrap:wrap}}
`;document.head.append(css);
const el=(tag,id,html="")=>{const e=document.createElement(tag);e.id=id;e.innerHTML=html;document.body.append(e);return e};
const tap=el("div","dmTap"),top=el("div","dmTop"),pan=el("div","dmPan"),big=el("div","dmBig");
/* 판 위: 끌면 게임과 똑같이 옮겨지고(자리 바꾸기 포함), 누르면 그 캐릭터를 고른다. 소환·합성·정보창은 막는다 */
document.addEventListener("click",ev=>{if(!D.on||!ev.target.closest||ev.target.closest("#dmTop,#dmPan,#dmBig"))return;ev.stopPropagation();ev.preventDefault();
  const r=cv.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width*cv.width,y=((ev.clientY-r.top)/r.height*cv.height-TOPPX())/TILT;let b=null,bd=TS*1.1;for(const tw of S.towers){const d=Math.hypot(tw.x*K-x,tw.y*K-TS*.35-y);if(d<bd){bd=d;b=tw}}S.sel=null;if(b){D.sel=b.type;ui()}},true);
const B=(t,on,fn)=>{const b=document.createElement("button");b.type="button";b.className="dmb";b.textContent=t;b.setAttribute("aria-pressed",!!on);b.onclick=()=>{fn();ui()};return b};
function row(label,...bs){const d=document.createElement("div");d.className="dmr";const s=document.createElement("span");s.textContent=label;d.append(s,...bs);return d}
let cvs=null;
function ui(){
  top.replaceChildren(B("← 나가기",0,leave));const nm=document.createElement("b");nm.textContent=THEMES[themeI].name;
  top.append(B("◀",0,()=>{setTheme((themeI+THEMES.length-1)%THEMES.length,false);mobs()}),nm,B("▶",0,()=>{setTheme((themeI+1)%THEMES.length,false);mobs()}),B("표시",D.tags,()=>D.tags=!D.tags),B("오라",D.aura,()=>D.aura=!D.aura),B("소리",D.snd,()=>D.snd=!D.snd),B(document.body.classList.contains("dmMin")?"펼치기":"접기",0,()=>document.body.classList.toggle("dmMin")));
  const old=document.getElementById("dmL"),sx=old?old.scrollLeft:0,L=document.createElement("div");L.id="dmL";
  for(const t of roster()){const b=document.createElement("button");b.type="button";b.setAttribute("aria-pressed",t.i===D.sel);b.innerHTML=`<span class="im"><img alt="" src="${ICON0[t.i]}"></span>${GRADE[t.grade]}`;if(D.pick.has(t.uid)){b.classList.add("pk");b.dataset.n=D.pick.get(t.uid)>1?"×"+D.pick.get(t.uid):"✓"}b.onclick=()=>{const was=D.sel===t.i;D.sel=t.i;D.only=null;if(!D.pick.has(t.uid))D.pick.set(t.uid,1);else if(was)D.pick.delete(t.uid);else{ui();return}savePick();place();ui()}; /* 처음 누르면 넣기, 판에 있으면 고르기(개수 조절), 고른 채로 한 번 더 누르면 빼기 */L.append(b)}
  cvs=document.createElement("canvas");cvs.id="dmC";cvs.onclick=()=>{big.classList.add("on");bigUi()};
  pan.replaceChildren(L,cvs,
    row("등장",...[5,6,7,8].map(l=>B("LV"+l,0,()=>{const t=roster().find(o=>o.grade===l-1),tw=S.towers.find(o=>o.type===t.i);introEnd();heroIn(t,tw?tw.slot:SLOTS[13]);sfx(l===8?"god":"rare")}))),
    row("개수",...(()=>{const t=TOWERS[D.sel],n=t?D.pick.get(t.uid)||0:0,setN=v=>{v=Math.max(0,Math.min(MAXN,v));v?D.pick.set(t.uid,v):D.pick.delete(t.uid);savePick();D.only=null;place()},lab=document.createElement("b");lab.style.cssText="flex:1.4;text-align:center;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis";lab.textContent=t?`${t.name} ${n}명`:"";
      return[B("－",0,()=>setN(n-1)),lab,B("＋",0,()=>setN(n+1)),...[1,3,6].map(v=>B(v+"명",n===v,()=>setN(v)))]})()),
    row("영웅",B("모두 넣기",0,()=>{roster().forEach(t=>{if(!D.pick.has(t.uid))D.pick.set(t.uid,1)});savePick();D.only=null;place()}),B("모두 빼기",0,()=>{D.pick.clear();savePick();D.only=null;place()})),
    row("속도",...[[.1,"0.1배"],[.25,"0.25배"],[.5,"0.5배"],[1,"1배"]].map(([v,t])=>B(t,speed===v,()=>speed=v))),
    row("자세",B("자동",D.pose==null,()=>D.pose=null),...PN.map((t,k)=>B(t,D.pose===k,()=>D.pose=k))),
    ...(()=>{const db=([n,f,dg])=>B(n,!!D.dir&&D.dir.f===f&&D.dir.dg===dg,()=>D.dir={f,dg});return[row("방향",B("자동",!D.dir,()=>D.dir=null),...[["↗ 우측 위",1,"up"],["→ 우측",1,null],["↘ 우측 아래",1,"down"]].map(db)),row("",...[["↖ 좌측 위",-1,"up"],["← 좌측",-1,null],["↙ 좌측 아래",-1,"down"]].map(db))]})());
  L.scrollLeft=sx;if(!sx){const a=L.querySelector("[aria-pressed=true]");if(a)L.scrollLeft=Math.max(0,a.offsetLeft-160)}}
const BG=["#78aa5a","#dfe6ea","#2a2f57","#b0603f"];let bgI=0,bc=null;
function bigUi(){const t=TOWERS[D.sel];big.replaceChildren();const h=document.createElement("div");h.style.cssText="display:flex;gap:8px;align-items:center";const s=document.createElement("span");s.style.flex="1";s.textContent=`${GRADE[t.grade]} ${t.name} · ${RN[t.upg]} · ${t.area?"범위":"지정"}`;
  const b=(x,f)=>{const q=document.createElement("button");q.type="button";q.className="dmb";q.textContent=x;q.onclick=f;return q};
  const step=d=>{const R=roster(),i=R.findIndex(o=>o.i===D.sel);D.sel=R[(i+d+R.length)%R.length].i;ui();bigUi()};
  h.append(s,b("닫기",()=>{big.classList.remove("on");bc=null}));bc=document.createElement("canvas");const f=document.createElement("div");f.className="dmr";f.append(b("◀ 이전",()=>step(-1)),b("배경 바꾸기",()=>bgI=(bgI+1)%BG.length),b("다음 ▶",()=>step(1)));big.append(h,bc,f)}
/* 한 번의 공격을 반복: 대기 650 → 준비 230 → 공격 160 → 대기 360 (ms, 속도 단추를 따름) */
let clock=0,lastT=0;const phase=()=>{const p=clock%1400;return p<600?0:p<800?1:p<1000?2:p<1140?3:0};
function frame(c,im,k,x,y,z){const au=D.aura&&(SPR[TOWERS[D.sel].uid]||{}).aura;if(au){const A=c.globalAlpha,q0=SPR[TOWERS[D.sel].uid];if(q0.aura_rays){const tm=performance.now()/1000,sp=(m,w)=>{c.save();c.translate(x,y-z*232/512);c.rotate(w);c.drawImage(m,-z/2,-z*232/512,z,z);c.restore()};sp(q0.aura_rays,-tm*.16);sp(au,tm*.22)}else{c.globalAlpha=.5+.1*(TOWERS[D.sel].grade-4);c.drawImage(au,x-z/2,y-z*232/256,z,z);c.globalAlpha=A}}c.drawImage(im,k*im.naturalWidth/4,0,im.naturalWidth/4,im.naturalHeight,x-z/2,y-z*232/256,z,z);const q=SPR[TOWERS[D.sel].uid]||{};if(k===2&&q.swing)c.drawImage(q.swing,x-z/2,y-z*232/256,z,z)}
function draw(cn,bigMode){
  const w=cn.clientWidth,h=cn.clientHeight;if(!w||!h)return;const q=Math.min(3,devicePixelRatio||1);if(cn.width!==Math.round(w*q)||cn.height!==Math.round(h*q)){cn.width=Math.round(w*q);cn.height=Math.round(h*q)}
  const c=cn.getContext("2d"),t=TOWERS[D.sel],im=(SPR[t.uid]||{}).pose,hit=(SPR[t.uid]||{}).hit;c.setTransform(q,0,0,q,0,0);c.fillStyle=BG[bigMode?bgI:0];c.fillRect(0,0,w,h);if(!im)return;
  const dark=bigMode&&bgI!==1,lab=(s,x,y,z)=>{c.font=`700 ${z}px sans-serif`;c.textAlign="center";c.lineWidth=z*.28;c.lineJoin="round";c.strokeStyle="rgba(20,28,66,.85)";c.strokeText(s,x,y);c.fillStyle="#fff";c.fillText(s,x,y)};
  const k=phase();
  if(bigMode){const z=Math.min(w*.86,h*.6);frame(c,im,k,w/2,h*.56,z);const P=POSE[t.uid],sh=SPR[t.uid].shot;if(k===2&&sh&&P.mz){const e=clock%1400-800,u=Math.min(1,e/120),X=w/2+(P.mz[0]/256-.5)*z,Y=h*.56+(P.mz[1]-232)/256*z,g=z*.5,x=X+u*w*.1;if(u<1)c.drawImage(sh,x-g*320/384,Y-g/2,g,g);else if(hit)c.drawImage(hit,Math.min(w-g,x-g/2+g*.3),Y-g/2,g,g)}
    const s=Math.min(w/4,h*.3);for(let i=0;i<4;i++){const x=w*(i+.5)/4;frame(c,im,i,x,h-26,s);lab(PN[i],x,h-8,13)}}
  else{const s=Math.min(h*1.0,w/5);frame(c,im,k,w/10,h-18,s);lab("반복",w/10,h-5,11);for(let i=0;i<4;i++){const x=w*(i+1.5)/5;frame(c,im,i,x,h-18,s);lab(PN[i],x,h-5,11)}}}
(function raf(now){if(D.on&&S){clock+=Math.min(60,now-lastT)*speed;if(!D.tags)S.fx=S.fx.filter(f=>f.k!=="txt");if(cvs)draw(cvs,false);if(bc)draw(bc,true)}lastT=now;requestAnimationFrame(raf)})(0);
/* 시험판은 열자마자 디자인 확인 화면. 일반 게임도 8명을 미리 세워 둔다 */
(function wait(n){n=n||0;const ready=Object.keys(ICON0).length&&roster().every(t=>(SPR[t.uid]||{}).pose);if(!ready&&n<20)return setTimeout(()=>wait(n+1),150);if(!D.on)enter()})(); /* 12-02: wait at most 3s for the pictures, then open design mode anyway (slow PCs started a normal game) */
const _start=start;start=d=>{_start(d);if(S&&!D.on&&!D.entering){place();S.cd=240}};
/* 홈 단추 */
const hb=document.createElement("button");hb.type="button";hb.id="dmOpen";hb.textContent="디자인 확인";hb.style.cssText="display:block;margin:10px auto 0;padding:10px 22px;border-radius:14px;border:2px solid #fff;background:#243D83;color:#fff;font:800 15px sans-serif;cursor:pointer";hb.onclick=enter;document.querySelector("#startOv .homeLow").append(hb);
/* 폰: 위 막대와 아래 패널 사이에 판 전체가 들어가게 줄인다 */
const _fit=fitVp;fitVp=function(){_fit();if(!document.body.classList.contains("design")||innerWidth>=900){vp.style.marginTop="";return}
  vp.style.marginTop="";const th=$("dmTop").offsetHeight,ph=$("dmPan").offsetHeight,availH=Math.max(160,innerHeight-th-ph-8),availW=document.querySelector(".board").clientWidth-2;
  const rw=ROWS*TILT+WALL,t=Math.min(availW/COLS,availH/rw),w=Math.floor(t*COLS),h=Math.floor(t*rw);
  cv.style.width=w+"px";cv.style.height=h+"px";vp.style.width=w+"px";vp.style.height=h+"px";
  for(let k=0;k<3;k++){const d=th+4-vp.getBoundingClientRect().top;if(Math.abs(d)<1)break;vp.style.marginTop=Math.round((parseFloat(vp.style.marginTop)||0)+d)+"px"}panX=panY=0;clampPan()};
addEventListener("resize",()=>fitVp());addEventListener("load",()=>setTimeout(fitVp,50));
if(window.ResizeObserver){const ro=new ResizeObserver(()=>fitVp());ro.observe($("dmTop"));ro.observe($("dmPan"))}
})();
