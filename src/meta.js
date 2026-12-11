// ---------- home screen and result screen ----------
function bestWave(){try{return +localStorage.getItem("rhd_best")||0}catch(e){return 0}}
function showHome(){
  $("startOv").hidden=false;document.body.classList.add("atHome");const b=bestWave();
  $("homeBest").textContent=b?`최고 기록 ${b} 웨이브`:"아직 기록이 없어요";homeSndSync();
}
function homeSndSync(){const on=SND.on;$("homeSndImg").src=`ui/home/btn_sound_${on?"on":"off"}.png`;$("homeSnd").setAttribute("aria-label",on?"소리 끄기":"소리 켜기")}
$("homeSnd").onclick=()=>{audioInit();setSound(!SND.on);homeSndSync()};
$("homeHelp").onclick=()=>{$("helpModal").hidden=false};
$("homeCodex").onclick=()=>{for(const k of["augPart","codex"])$("codexSlot").appendChild($(k));$("augAll").innerHTML=augAllHTML();$("augPart").classList.add("home");$("codexModal").hidden=false};
document.querySelectorAll(".homeModal [data-close]").forEach(b=>b.onclick=()=>{const m=b.closest(".homeModal");m.hidden=true;if(m.id==="codexModal"){const C=$("codexCard"),H=C.querySelector("h3"),P=C.querySelector(".cxH");H.after($("augPart"));P.after($("codex"));$("augPart").classList.remove("home")}});
document.querySelectorAll(".homeModal").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)m.querySelector("[data-close]").click()}));
function showResult(){
  const wave=S.wi+(S.phase==="prep"&&S.wi>0?0:1),prev=bestWave(),isNew=wave>prev;if(isNew)try{localStorage.setItem("rhd_best",wave)}catch(e){}
  $("resBanner").src=`ui/result/banner_${isNew?"newrecord":"record"}.png`;$("resBanner").alt=isNew?"신기록!":"기록";$("resBT").textContent=isNew?"신기록!":"결과";
  $("resWave").textContent=wave;$("resBest").textContent=`최고 기록 ${Math.max(prev,wave)} 웨이브`;
  {const L=[...S.aug].sort((a,b)=>AUG[b].tier-AUG[a].tier),im=id=>`<img alt="${AUG[id].name}" title="${AUG[id].name}" src="ui/aug/icons/${AUG[id].ic||id}.png">`;$("resAugs").innerHTML=L.length<=5?L.map(im).join(""):L.slice(0,4).map(im).join("")+`<b class="more">+${L.length-4}</b>`} // 12-03: icon = a.ic (was id → broken), 5 slots: highest tiers first, "+N" for the rest
  const top=[...S.towers].sort((a,b)=>TOWERS[b.type].grade-TOWERS[a.type].grade||(b.conc||0)-(a.conc||0))[0];
  $("resHero").innerHTML=top?`${(typeof heroPic==="function"&&heroPic(TOWERS[top.type],1))||`<img alt="" src="${ICON[top.type]}">`}<small>${TOWERS[top.type].name}${top.conc?" ★"+(top.conc+1):""}</small>`:"";$("resHero").style.visibility=top?"":"hidden"; /* 12-03: no hero left → hide the empty circle */{const hn=$("resHeroName");if(hn)hn.textContent=top?TOWERS[top.type].name+(top.conc?" ★"+(top.conc+1):""):""}
}
showHome();

// ---------- situational tips: each one shows once, the first time its situation comes up ----------
const TIPS={
  summon:{t:"소환을 눌러 보세요!",d:"빈 칸을 눌러도 나와요",at:()=>MQ.matches?$("navSummon"):$("summonBtn"),when:()=>S.towers.length===0&&S.frame>10},
  merge:{t:"같은 영웅 2명! 합성해 보세요",d:"영웅을 두 번 톡톡 눌러도 돼요",at:()=>MQ.matches?$("navMerge"):$("mergeAll"),when:()=>S.towers.some(tw=>TOWERS[tw.type].grade<GOD&&sameCount(tw)>=2)},
  aug:{t:"마법 하나를 골라 보세요!",d:"다이아 등급이 가장 세요",at:null,when:()=>augOpen&&$("augCards")&&$("augCards").classList.contains("in")},
  upg:{t:"업글을 눌러 강화해 보세요!",d:"다이아로 공격력을 올려요",at:()=>MQ.matches?document.querySelector('[data-sheet="pUpg"]'):$("pUpg"),when:()=>S.wi>=6&&S.phase==="prep"},
  boss:{t:"받을까, 2배에 도전할까?",d:"도전에 실패하면 보상은 없어요",at:null,when:()=>rewardOpen&&$("rewardBox").classList.contains("bossP")},
};
let tipSeen={};try{tipSeen=JSON.parse(localStorage.getItem("rhd_tips")||"{}")}catch(e){}
let tipNow=null;
function tipClose(){const el=$("tipBox");if(el)el.hidden=true;document.querySelectorAll(".tipHi").forEach(e=>e.classList.remove("tipHi"));tipNow=null}
function tipShow(id){
  const T=TIPS[id];tipSeen[id]=1;try{localStorage.setItem("rhd_tips",JSON.stringify(tipSeen))}catch(e){}
  let el=$("tipBox");if(!el){el=document.createElement("div");el.id="tipBox";el.className="tipBox";document.body.appendChild(el)}
  el.innerHTML=`<b>${T.t}</b><p>${T.d}</p><button type="button">확인</button><i class="tArw"></i>`;el.querySelector("button").onclick=tipClose;
  el.hidden=false;el.className="tipBox";tipNow=id;
  const tg=T.at&&T.at(),W=innerWidth,H=innerHeight,bw=Math.min(320,W-24);el.style.width=bw+"px";
  if(tg){const isEl=!!tg.getBoundingClientRect;if(isEl)tg.classList.add("tipHi");const r=isEl?tg.getBoundingClientRect():tg,bh=el.offsetHeight,cx=r.left+r.width/2;
    let left=Math.max(12,Math.min(W-bw-12,cx-bw/2)),top;
    if(r.height>H*.4){top=r.top+r.height*.35;el.classList.add("mid")}           // the board: float over its middle
    else if(r.top>bh+24){top=r.top-bh-12;el.classList.add("up")}              // above the button
    else{top=r.bottom+12;el.classList.add("down")}
    el.style.left=left+"px";el.style.top=top+"px";el.style.setProperty("--ax",Math.max(16,Math.min(bw-16,cx-left))+"px")}
  else{el.style.left=(W-bw)/2+"px";el.style.top=Math.max(12,H*.06)+"px";el.classList.add("mid")}
  clearTimeout(el._t);el._t=setTimeout(()=>{if(tipNow===id)tipClose()},14000)}
setInterval(()=>{if(!S||window.AUG_AUTO)return;
  if(tipNow){let still=true;try{still=TIPS[tipNow].when()}catch(e){}if(!still)tipClose();return}if(!running&&!augOpen&&!rewardOpen)return;
  for(const id in TIPS){if(tipSeen[id]||(typeof shopOpen!=="undefined"&&shopOpen)||(typeof augOpen!=="undefined"&&augOpen)||(id!=="boss"&&typeof rewardOpen!=="undefined"&&rewardOpen))continue;let ok=false;try{ok=TIPS[id].when()}catch(e){}if(ok){tipShow(id);break}}},400);
$("tipReset").onclick=()=>{tipSeen={};try{localStorage.removeItem("rhd_tips")}catch(e){}$("tipReset").textContent="다음 판에 다시 보여 줄게요";$("tipReset").disabled=true};

// no page zoom: pinch or double-tap anywhere (e.g. on the bottom tab bar) used to zoom the whole page
// and the map area (touch-action:none) could not pinch it back. iOS ignores user-scalable=no, so block it here too.
(function(){const no=e=>{if(e.cancelable)e.preventDefault()};
  ["gesturestart","gesturechange","gestureend"].forEach(k=>document.addEventListener(k,no,{passive:false}));
  document.addEventListener("touchmove",e=>{if(e.touches.length>1||(e.scale&&e.scale!==1))no(e)},{passive:false});
  document.addEventListener("dblclick",no,{passive:false});
  let lastEnd=0;document.addEventListener("touchend",e=>{const t=Date.now();
    if(t-lastEnd<300&&e.touches.length===0&&!(e.target.closest&&e.target.closest("button,input,textarea,select,a,canvas,.vp"))){no(e)}lastEnd=t},{passive:false});
})();

// stale page guard: phones keep the old index.html cached for a while after a deploy.
// if the server has a newer build, reload once from a fresh URL (skipped inside claude.ai, where there is no version file)
(function(){if(typeof BUILD==="undefined"||!/github\.io$/.test(location.hostname))return;
  fetch("version.txt?t="+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.text():"").then(v=>{v=(v||"").trim();
    if(v&&v!==BUILD&&!location.search.includes("v="+v))location.replace(location.pathname+"?v="+v)}).catch(()=>{})})();

// 12-01: pressing things should never start a drag, a text selection or the long-press menu
for(const ev of["dragstart","selectstart","contextmenu"])document.addEventListener(ev,e=>{if(!/^(INPUT|TEXTAREA)$/.test(e.target.tagName))e.preventDefault()});
