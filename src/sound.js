// ---------- sound: every effect and the music are synthesized with Web Audio (no audio files) ----------
const SND={ctx:null,master:null,sfx:null,music:null,on:true,last:{},recent:[],bgm:null,cq:{},pf:1,vk:1,buf:{},mus:{},cur:null,curSrc:null,curG:null};
try{SND.on=localStorage.getItem("rhd_sound")!=="off"}catch(e){}
function audioInit(){
  if(SND.ctx){if(SND.ctx.state==="suspended")SND.ctx.resume();return}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  const c=SND.ctx=new AC();SND.master=c.createGain();SND.master.gain.value=SND.on?1:0;SND.master.connect(c.destination);
  const comp=c.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;comp.connect(SND.master); /* 12-03: 6:1 squeezed everything together, 3:1 now */
  SND.sfx=c.createGain();SND.sfx.gain.value=.42;{const hp=c.createBiquadFilter();hp.type="highpass";hp.frequency.value=90;SND.sfx.connect(hp);hp.connect(comp)} /* 12-03: cut rumble under 90Hz (phones can't play it, it only eats headroom) */
  SND.music=c.createGain();SND.music.gain.value=.5;SND.music.connect(comp);SND.vox=c.createGain();SND.vox.gain.value=.42;SND.vox.connect(comp);
  const n=c.sampleRate*.5,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;SND.noise=b;
  bgmStart();sfxLoad();
}
function setSound(on){SND.on=on;try{localStorage.setItem("rhd_sound",on?"on":"off")}catch(e){}if(SND.master)SND.master.gain.setTargetAtTime(on?1:0,SND.ctx.currentTime,.05);const b=$("sndBtn");if(b){b.setAttribute("aria-pressed",String(!on));b.setAttribute("aria-label",on?"소리 끄기":"소리 켜기")}}
// one synth voice: osc type, start freq -> end freq, length, volume
function tone(type,f0,f1,len,vol,at,dest){const sx=!dest||dest===SND.sfx;if(sx){f0*=SND.pf;f1*=SND.pf;vol*=SND.vk}const c=SND.ctx,t=at||c.currentTime,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+len);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.012,len*.2));g.gain.exponentialRampToValueAtTime(0.0001,t+len);o.connect(g);g.connect(sx?SND.evG||SND.sfx:dest);o.start(t);o.stop(t+len+.02);if(sx&&SND.evS){SND.evS.push(o);SND.evE=Math.max(SND.evE,t+len+.02)}}
function noise(len,vol,fq,q,at,type,dest){const sx=!dest||dest===SND.sfx;if(sx){fq*=SND.pf;vol*=SND.vk}const c=SND.ctx,t=at||c.currentTime,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=SND.noise;f.type=type||"bandpass";f.frequency.setValueAtTime(fq,t);f.Q.value=q||1;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+len);s.connect(f);f.connect(g);g.connect(sx?SND.evG||SND.sfx:dest);s.start(t,Math.random()*.3);s.stop(t+len+.02);if(sx&&SND.evS){SND.evS.push(s);SND.evE=Math.max(SND.evE,t+len+.02)}}
const notes=(base,steps,gap,type,len,vol)=>{const t=SND.ctx.currentTime;steps.forEach((s,i)=>tone(type,base*Math.pow(2,s/12),0,len,vol,t+i*gap))};
const SFX={
  build(){tone("square",520,880,.09,.12);tone("triangle",880,1320,.12,.08,SND.ctx.currentTime+.05)},
  rare(){notes(523,[0,4,7,12],.07,"square",.16,.1)},
  god(){notes(392,[0,4,7,12,16,19,24],.06,"square",.35,.09);noise(.9,.18,6000,.4,0,"highpass")},
  merge(){tone("sine",300,1200,.22,.22);tone("triangle",600,2400,.25,.08,SND.ctx.currentTime+.04)},
  atk_Melee(){noise(.07,.35,900,1.2);tone("triangle",180,90,.07,.18)},
  atk_Shot(){noise(.05,.28,2600,1.5);tone("square",900,300,.05,.05)},
  atk_Sniper(){noise(.12,.35,1800,.8);tone("sawtooth",1400,200,.1,.06)},
  boom(){noise(.28,.4,320,.7,0,"lowpass");tone("sine",110,45,.25,.25)},
  pop(){tone("sine",700+Math.random()*300,180,.07,.1)},
  hurt(){tone("sawtooth",220,110,.25,.18);tone("square",233,117,.25,.08)},
  wave(){noise(.35,.2,800,.5);tone("triangle",196,392,.3,.14)},
  boss(){const t=SND.ctx.currentTime;tone("sawtooth",98,98,.5,.2,t);tone("sawtooth",104,104,.5,.12,t);tone("sawtooth",73,73,.7,.2,t+.45);noise(.6,.25,200,.6,t,"lowpass")},
  clear(){notes(659,[0,4,7],.08,"triangle",.18,.14)},
  coin(){tone("square",988,988,.06,.08);tone("square",1319,1319,.14,.08,SND.ctx.currentTime+.06)},
  up(){notes(440,[0,5,9,12],.05,"square",.1,.08)},
  tick(){tone("square",1500,1500,.02,.04)},
  reel(){tone("triangle",420,260,.06,.12);noise(.04,.12,3000,2)},
  miss(){tone("triangle",392,196,.35,.14);tone("triangle",370,185,.35,.08,SND.ctx.currentTime+.05)},
  win(){notes(784,[0,4,7,12],.06,"square",.12,.08)},
  jackpot(){notes(523,[0,4,7,12,7,12,16,19,24],.07,"square",.2,.09);noise(1.2,.15,7000,.4,0,"highpass")},
  flip(){noise(.12,.18,2500,.8);tone("sine",500,900,.08,.05)},
  ding(){notes(1319,[0,4,7,12,16],.06,"sine",.5,.12);tone("triangle",2637,2637,.4,.05,SND.ctx.currentTime+.3)}, // shop opened: "띠링"
  pick(){notes(660,[0,7,12],.06,"triangle",.22,.14)},
  frost(){notes(1760,[0,5,12],.035,"sine",.18,.06);noise(.2,.08,8000,1)},
  spike(){noise(.08,.3,1500,2);tone("square",300,120,.06,.08)},
  zap(){noise(.25,.35,3500,.4,0,"highpass");tone("sawtooth",1800,90,.22,.12)},
  over(){notes(392,[0,-2,-4,-7],.18,"triangle",.4,.15)},
};
const SFX_PICK={"atk_Melee": {"f": "sounds/atk_Melee.mp3", "g": 0.5, "n": 2}, "atk_MeleeA": {"f": "sounds/atk_MeleeA.mp3", "g": 1.64, "n": 2}, "atk_Shot": {"f": "sounds/atk_Shot.mp3", "g": 2.89, "n": 1}, "atk_ShotA": {"f": "sounds/atk_ShotA.mp3", "g": 0.3, "n": 7}, "atk_Sniper": {"f": "sounds/atk_Sniper.mp3", "g": 4, "n": 3}, "atk_SniperA": {"f": "sounds/atk_SniperA.mp3", "g": 0.46, "n": 1}, "hit": {"f": "sounds/hit.mp3", "g": 0.32, "n": 1}, "pop": {"f": "sounds/pop.mp3", "g": 0.47, "n": 2}, "boom": {"f": "sounds/boom.mp3", "g": 0.5, "n": 54}, "build": {"f": "sounds/build.mp3", "g": 0.33, "n": 9}, "merge": {"f": "sounds/merge.mp3", "g": 3.96, "n": 5}, "wave": {"f": "sounds/wave.mp3", "g": 0.92, "n": 11}, "clear": {"f": "sounds/clear.mp3", "g": 0.77, "n": 6}, "boss": {"f": "sounds/boss.mp3", "g": 1.0, "n": 50}, "rare": {"f": "sounds/rare.mp3", "g": 2.37, "n": 2}, "god": {"f": "sounds/god.mp3", "g": 0.8, "n": 1}, "reel": {"f": "sounds/reel.mp3", "g": 0.35, "n": 6}, "tick": {"f": "sounds/tick.mp3", "g": 1.7, "n": 1}, "win": {"f": "sounds/win.mp3", "g": 1.1, "n": 5}, "jackpot": {"f": "sounds/jackpot.mp3", "g": 0.77, "n": 2}, "miss": {"f": "sounds/miss.mp3", "g": 0.64, "n": 2}, "forge_ok": {"f": "sounds/forge_ok.mp3", "g": 2.16, "n": 5}, "forge_fail": {"f": "sounds/forge_fail.mp3", "g": 0.84, "n": 5}, "ding": {"f": "sounds/ding.mp3", "g": 1.3, "n": 1}, "hurt": {"f": "sounds/hurt.mp3", "g": 0.59, "n": 8}, "over": {"f": "sounds/over.mp3", "g": 0.57, "n": 2}, "victory": {"f": "sounds/victory.mp3", "g": 0.95, "n": 2}, "crit": {"f": "sounds/crit.mp3", "g": 0.54, "n": 2}, "bosshit": {"f": "sounds/bosshit.mp3", "g": 1.0, "n": 50}, "click": {"f": "sounds/click.mp3", "g": 1.6, "n": 5}, "flip": {"f": "sounds/flip.mp3", "g": 0.3, "n": 1}, "coin": {"f": "sounds/coin.mp3", "g": 0.45, "n": 5}, "pick": {"f": "sounds/pick.mp3", "g": 0.33, "n": 2}, "bgm_battle": {"f": ["sounds/bgm_battle_1.mp3", "sounds/bgm_battle_2.mp3", "sounds/bgm_battle_3.mp3"], "g": [1.77, 2.46, 1.12], "n": [1, 2, 3]}, "bgm_boss": {"f": ["sounds/bgm_boss_1.mp3", "sounds/bgm_boss_2.mp3", "sounds/bgm_boss_3.mp3"], "g": [0.77, 0.72, 0.78], "n": [1, 2, 3]}, "bgm_home": {"f": "sounds/bgm_home.mp3", "g": 0.86, "n": 2}, "gold_short": {"f": "sounds/gold_short.mp3", "g": 2.22, "n": 3}, "exit_warn": {"f": "sounds/exit_warn.mp3", "g": 0.91, "n": 2}, "reveal_charge": {"f": "sounds/reveal_charge.mp3", "g": 1.83, "n": 1}, "reveal_lv9": {"f": "sounds/reveal_lv9.mp3", "g": 0.98, "n": 3}}; /* generated by tools/pick_sounds.py: chosen ElevenLabs sound, loudness gain g */
const SFX_FILES={}; /* name → ["sounds/name_1.mp3", …]: a random one plays (with ±8% rate) instead of the synth */
function sfxDecode(n,f){fetch(f).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>SND.ctx.decodeAudioData(a)).then(b=>{const t=sfxTrim(b);if(t)SND.buf[n].push(t)}).catch(()=>{})}
function sfxLoad(){if(!SND.ctx)return;SND.gn=SND.gn||{};for(const[n,P]of Object.entries(SFX_PICK)){if(n.startsWith('bgm_')){const fs=[].concat(P.f),gs=[].concat(P.g);fs.forEach((f,k)=>fetch(f).then(r=>r.arrayBuffer()).then(a=>SND.ctx.decodeAudioData(a)).then(b=>{const d=b.getChannelData(0),sr=b.sampleRate,W=Math.floor(sr*.05),lv=i=>{let q=0;for(let j=i;j<Math.min(d.length,i+W);j++)q+=d[j]*d[j];return Math.sqrt(q/W)};let a=0,e=d.length-W;while(a<e&&lv(a)<.02)a+=W;while(e>a&&lv(e)<.02)e-=W;(SND.mus[n]=SND.mus[n]||[])[k]={b,g:gs[k],ls:a/sr,le:(e+W)/sr}}).catch(()=>{}));continue}SND.gn[n]=P.g;SND.buf[n]=SND.buf[n]||[];sfxDecode(n,P.f)}
  for(const[n,list]of Object.entries(SFX_FILES)){SND.buf[n]=SND.buf[n]||[];for(const u of list)sfxDecode(n,u)}}
function sfxBuf(b,n,rate=1,vk=1){const c=SND.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=vk*((SND.gn||{})[n]??1);s.connect(g);g.connect(SND.sfx);
  const e={ss:[s],g,end:c.currentTime+b.duration/rate};s.onended=()=>{e.end=0;SND.live=SND.live.filter(x=>x!==e);try{s.disconnect();g.disconnect()}catch(err){}};s.start();return e}
/* cut silence at both ends (12-03 v2): loudest of all channels per 5ms frame (last partial frame too), keep from the first to the last frame louder than
   max(.003, 6% of the loudest); 2ms fade in, 8ms fade out; a silent file returns null and is not used */
function sfxTrim(b){try{const sr=b.sampleRate,W=Math.max(1,Math.floor(sr*.005)),nf=Math.ceil(b.length/W),lv=new Float32Array(nf);
  for(let ch=0;ch<b.numberOfChannels;ch++){const x=b.getChannelData(ch);for(let f=0;f<nf;f++){const a=f*W,z=Math.min(x.length,a+W);let q=0;for(let i=a;i<z;i++)q+=x[i]*x[i];lv[f]=Math.max(lv[f],Math.sqrt(q/(z-a)))}}
  let mx=0;for(const v of lv)if(v>mx)mx=v;if(mx<.003)return null;const th=Math.max(.003,mx*.06);let a=0,e=nf-1;while(lv[a]<th)a++;while(lv[e]<th)e--;
  const from=Math.max(0,(a-1)*W),to=Math.min(b.length,(e+3)*W),L=to-from,o=SND.ctx.createBuffer(b.numberOfChannels,L,sr),fi=Math.min(Math.floor(sr*.002),L>>1),fo=Math.min(Math.floor(sr*.008),L>>1);
  for(let ch=0;ch<b.numberOfChannels;ch++){const s=b.getChannelData(ch),d=o.getChannelData(ch);for(let i=0;i<L;i++)d[i]=s[from+i]*Math.min(1,i/Math.max(1,fi),(L-1-i)/Math.max(1,fo))}return o}catch(err){return b}}
/* 12-03 mixer v2 (GPT sound review 1, sound-selection-review.md) + v3 (review 2, review.md):
   - every sound goes through one budget: a minimum gap per name, starts per REAL second per category (fewer at 3x+), and a cap on
     sounds still ringing (per category, battle total 6, whole bus 8). No priority skips the per-second cap (v3); a strong hero
     (pri = grade, LV7+ = 6+) only replaces a weaker sound of its category when the ringing cap is full.
   - alerts (boss > life lost > exit warning > wave) obey the caps too (v3); one that does not fit waits in a queue (latest of each kind,
     up to 1.5s) and plays as soon as there is room, cutting weaker non-alert sounds
   - synth sounds have their own gain and every oscillator is tracked, so a cut really stops them and they hold their slot exactly as long as they ring
   - a cut is a 12ms linear fade
   - nothing new starts while the page is hidden, battle sounds not while paused; hiding or pausing clears what rings, the alert queue and the kill combo
   - plain hit sounds are not played (the attack carries the impact); crits and boss hits still are
   - kills are counted for 130ms and then ONE pop plays, pitched by the streak (1 / 3 / 6+ kills = +0 / +4 / +7 semitones), quiet 0.6s resets
   - LV8~9 attacks get a short 500~900Hz knock layered into the same sound (at most once per 0.7s)
   - attack / hit pitch varies ±3% only; rewards, warnings and voices keep their pitch */
const SFX_GAP={atk_Melee:.08,atk_Shot:.07,atk_Sniper:.1,atk_MeleeA:.1,atk_ShotA:.08,atk_SniperA:.12,boom:.12,pop:.1,bosshit:.15,crit:.6,frost:.12,spike:.08,zap:.15,reel:.05,tick:.03,click:.05,coin:.06,build:.06,merge:.1,hurt:.25,gold_short:.7,exit_warn:4,flip:.05,pick:.08};
const SFX_CAT={atk_Melee:"atk",atk_Shot:"atk",atk_Sniper:"atk",atk_MeleeA:"atk",atk_ShotA:"atk",atk_SniperA:"atk",pop:"hit",hit:"hit",bosshit:"hit",crit:"hit",boom:"big",frost:"big",spike:"big",zap:"big",
  reel:"ui",tick:"ui",click:"ui",coin:"ui",flip:"ui",pick:"ui",ding:"ui",gold_short:"ui",hurt:"alert",boss:"alert",wave:"alert",exit_warn:"alert"};
const CAT_RATE={atk:[8,5],hit:[5,3],big:[3,2],ui:[25,25],alert:[6,6],ev:[6,6]}; /* starts per real second: [1~2x, 3x+] */
const CAT_LIVE={atk:3,hit:2,big:2,ui:3,alert:2,ev:3},BATTLE=new Set(["atk","hit","big"]),ALERT_P={boss:9.4,hurt:9.3,exit_warn:9.2,wave:9.1};
SND.live=[];SND.rq={};SND.bq=[];SND.kc=0;SND.klast=-9;SND.lastAny=0;SND.aq={};SND.popT=0;SND.acc=-9;
function sfxCut(x,now){x.end=0;if(!x.g)return;try{const g=x.g.gain;g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(0,now+.012);for(const s of x.ss||[])s.stop(now+.014)}catch(e){}}
const sfxHid=()=>!SND.ctx||!SND.on||document.hidden,sfxPz=()=>typeof paused!=="undefined"&&paused;
function sfxHas(n){return SFX[n]||SND.buf[n]&&SND.buf[n].length}
function sfx(name,pri){
  if(sfxHid()||name==="hit")return;
  if(!sfxHas(name)){const base=name.replace(/A$/,"");if(base===name||!sfxHas(base))return;name=base} /* area attack without its own file → the family sound */
  const cat=SFX_CAT[name]||"ev";if(sfxPz()&&(BATTLE.has(cat)||cat==="alert"))return;
  if(name==="pop"){const now=SND.ctx.currentTime;if(now-SND.klast>.6)SND.kc=0;SND.kc++;SND.klast=now;
    if(!SND.popT)SND.popT=setTimeout(()=>{SND.popT=0;if(!sfxHid()&&!sfxPz())sfxGo("pop",0,Math.pow(2,(SND.kc>=6?7:SND.kc>=3?4:0)/12))},130);return}
  if(cat==="alert"){if(!sfxGo(name,ALERT_P[name]))SND.aq[name]=performance.now();return}
  sfxGo(name,pri||0)}
/* plays one sound if the budget allows; true = played (or an alert merged into the same alert that just played) */
function sfxGo(name,pri,rate){
  const c=SND.ctx,now=c.currentTime,fast=typeof speed!=="undefined"&&speed>=3,cat=SFX_CAT[name]||"ev",bat=BATTLE.has(cat);
  if(now-(SND.last[name]??-9)<(SFX_GAP[name]??0))return cat==="alert";
  const R=SND.rq[cat]=(SND.rq[cat]||[]).filter(t=>now-t<1);SND.bq=SND.bq.filter(t=>now-t<1);
  if(R.length>=(CAT_RATE[cat]??CAT_RATE.ev)[fast?1:0]||bat&&SND.bq.length>=(fast?9:14))return false;
  SND.live=SND.live.filter(x=>x.end>now);
  const over=()=>{const L=SND.live;return L.filter(x=>x.cat===cat).length>=(CAT_LIVE[cat]??3)||bat&&L.filter(x=>BATTLE.has(x.cat)).length>=6||L.length>=8};
  if(over()){const pool=SND.live.filter(x=>x.pri<pri&&(cat==="alert"?x.cat!=="alert":x.cat===cat||bat&&BATTLE.has(x.cat))).sort((a,b)=>a.pri-b.pri||a.t-b.t);
    while(over()&&pool.length){const v=pool.shift();sfxCut(v,now);SND.live=SND.live.filter(x=>x!==v)}
    if(over())return false}
  rate=rate||(bat?1+(Math.random()-.5)*.06:1);const vk=bat?1/(1+.15*SND.live.filter(x=>x.cat===cat).length):1;let e=null;
  try{const B=SND.buf[name];if(B&&B.length)e=sfxBuf(B[Math.floor(Math.random()*B.length)],name,rate,vk);
    else{const g=c.createGain();g.connect(SND.sfx);SND.evG=g;SND.evS=[];SND.evE=now;SND.pf=rate;SND.vk=vk;SFX[name]();e={ss:SND.evS,g,end:SND.evE}}}catch(err){}
  SND.evG=null;SND.evS=null;SND.pf=1;SND.vk=1;if(!e)return false;
  if(cat==="atk"&&pri>=7&&now-SND.acc>.7){SND.acc=now;try{const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=SND.noise;f.type="bandpass";f.frequency.value=650+Math.random()*200;f.Q.value=1.4;
    g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.3,now+.004);g.gain.exponentialRampToValueAtTime(.0001,now+.075);s.connect(f);f.connect(g);g.connect(e.g);s.start(now,Math.random()*.3);s.stop(now+.09);e.ss.push(s)}catch(err){}} /* 12-03 GPT 2: LV8~9 knock, same event */
  e.cat=cat;e.pri=pri;e.t=now;SND.live.push(e);R.push(now);if(bat)SND.bq.push(now);SND.last[name]=now;if(!bat&&cat!=="alert"&&name!=="click")SND.lastAny=performance.now();return true}
/* hidden: stop everything (voice too); paused: stop battle sounds and alerts. Runs on visibility change and every 100ms; also plays queued alerts */
function sfxCalm(){const c=SND.ctx;if(!c)return;const hid=document.hidden||!SND.on,pz=sfxPz(),now=c.currentTime;
  if(hid||pz){clearTimeout(SND.popT);SND.popT=0;SND.kc=0;SND.aq={};
    for(const x of SND.live)if(hid||BATTLE.has(x.cat)||x.cat==="alert")sfxCut(x,now);SND.live=SND.live.filter(x=>x.end>now);if(hid){VOX.gen++;stopVoice()}return}
  const T=performance.now();for(const n of["boss","hurt","exit_warn","wave"])if(SND.aq[n]){if(T-SND.aq[n]>1500||sfxGo(n,ALERT_P[n]))delete SND.aq[n]}}
setInterval(sfxCalm,100);document.addEventListener("visibilitychange",sfxCalm);
/* LV5+ hero entrance lines (ElevenLabs, sounds/voice/<uid>_<n>.mp3): fetched on first use (shared while loading, retried after a failure),
   loudness evened by RMS, one at a time, music dips while it talks.
   12-03: at least 8s between lines; LV5~7 speak only on their first appearance in a game; a line that finished loading late never plays
   over a newer one, after 3s, in another game, or while hidden / paused / muted. The 8s and first-appearance marks are set only when it really starts.
   VOX_PICK = the take chosen for a hero (else one of the two at random) */
/* 12-03 GPT 2: LV9 reveal = inward charge (0.28s) → short gap with the battle sounds dipped → triad → the voice 0.12s later (game.js passes that delay to voice) */
function sfxReveal(){if(sfxHid())return;sfx("reveal_charge");const c=SND.ctx,g=SND.sfx.gain,t=c.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(.25,t+.2,.04);g.setTargetAtTime(.42,t+.5,.08);setTimeout(()=>sfx("reveal_lv9"),450)}
const VOX_PICK={906:2,909:2,1001:1,1002:1,1003:1,1004:1,1005:1,1006:1}; /* 12-03 GPT review 2 */
const VOX={b:{},src:null,gen:0,at:-99,S:null,seen:new Set()};
function stopVoice(){const s=VOX.src;VOX.src=null;if(s){try{s.onended=null;s.stop()}catch(e){}}if(SND.ctx&&SND.music){const m=SND.music.gain,t=SND.ctx.currentTime;m.cancelScheduledValues(t);m.setTargetAtTime(.5,t,.3)}}
function voiceGet(k){if(!VOX.b[k])VOX.b[k]=fetch("sounds/voice/"+k+".mp3").then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>SND.ctx.decodeAudioData(a)).then(b=>{const t=sfxTrim(b);if(!t)throw 0;const d=t.getChannelData(0);let q=0,n=0;for(let i=0;i<d.length;i+=4){if(Math.abs(d[i])>.02){q+=d[i]*d[i];n++}}const r=Math.sqrt(q/Math.max(1,n));return{b:t,g:Math.max(.3,Math.min(4,.32/Math.max(r,1e-3)))}}).catch(()=>{delete VOX.b[k];return null});return VOX.b[k]}
function voice(uid,dl=0){if(sfxHid()||sfxPz())return;const c=SND.ctx,now=c.currentTime,t=(typeof TOWERS!=="undefined"?TOWERS.find(o=>o.uid===+uid):null),g=t?t.grade:9;
  if(typeof S!=="undefined"&&VOX.S!==S){VOX.S=S;VOX.seen=new Set();VOX.gen++}
  if(now-VOX.at<8||g<=6&&VOX.seen.has(+uid))return;
  const my=++VOX.gen,ses=VOX.S,k=uid+"_"+(VOX_PICK[uid]||1+Math.floor(Math.random()*2));
  voiceGet(k).then(x=>setTimeout(()=>{if(!x||my!==VOX.gen||VOX.S!==ses||sfxHid()||sfxPz()||c.currentTime-now>3+dl||c.currentTime-VOX.at<8)return;
    const s=c.createBufferSource(),gn=c.createGain();s.buffer=x.b;gn.gain.value=x.g;s.connect(gn);gn.connect(SND.vox||SND.sfx);
    try{if(VOX.src){VOX.src.onended=null;VOX.src.stop()}}catch(e){}s.start();VOX.src=s;VOX.seen.add(+uid);VOX.at=c.currentTime;
    const m=SND.music.gain,t0=c.currentTime;m.cancelScheduledValues(t0);m.setTargetAtTime(.25,t0,.06);s.onended=()=>{if(VOX.src===s)stopVoice()}},Math.max(0,dl*1000-(c.currentTime-now)*1000)))}

/* 12-03 boss lines: sounds/voice/boss_<spr>.mp3 (tools/boss_lines.json, make_boss_voice.py), said 0.9s after the boss alert; ignores the 8s hero-line gap */
function bossVoice(spr,dl=.9){if(!spr||!SND.ctx||sfxHid()||sfxPz())return;const c=SND.ctx,now=c.currentTime;if(typeof S!=="undefined"&&VOX.S!==S){VOX.S=S;VOX.seen=new Set();VOX.gen++}
  const my=++VOX.gen,ses=VOX.S;voiceGet("boss_"+spr).then(x=>setTimeout(()=>{if(!x||my!==VOX.gen||VOX.S!==ses||sfxHid()||sfxPz()||c.currentTime-now>3+dl)return;
    const s=c.createBufferSource(),gn=c.createGain();s.buffer=x.b;gn.gain.value=x.g;s.connect(gn);gn.connect(SND.vox||SND.sfx);
    try{if(VOX.src){VOX.src.onended=null;VOX.src.stop()}}catch(e){}s.start();VOX.src=s;VOX.at=c.currentTime;
    const m=SND.music.gain,t0=c.currentTime;m.cancelScheduledValues(t0);m.setTargetAtTime(.25,t0,.06);s.onended=()=>{if(VOX.src===s)stopVoice()}},Math.max(0,dl*1000-(c.currentTime-now)*1000)))}

// ---------- music: a small looping chiptune; calm for normal waves, faster minor key for bosses ----------
const SONGS={
  calm:{bpm:112,chords:[[0,4,7],[-5,-1,2],[-3,0,4],[-7,-3,0]],root:261.63,lead:[12,11,7,4, 9,7,4,2, 4,7,9,12, 11,7,14,12]},
  boss:{bpm:138,chords:[[0,3,7],[-4,0,3],[-2,2,5],[-5,-1,2]],root:220,lead:[12,15,12,10, 8,7,8,10, 12,15,19,17, 15,14,12,11]},
};
function bgmStart(){if(SND.bgm)return;SND.bgm={song:"calm",step:0,next:SND.ctx.currentTime+.1};setInterval(bgmPump,40)}
function bgmMode(m){if(SND.bgm&&SONGS[m])SND.bgm.song=m}
function bgmPump(){
  const B=SND.bgm,c=SND.ctx;if(!B||!c||c.state!=="running")return;if(Object.keys(SND.mus).length){B.next=c.currentTime+.1;return} /* ElevenLabs music replaces the chiptune */
  const quiet=!running||paused||document.hidden;
  while(B.next<c.currentTime+.15){
    const s=SONGS[B.song],q=60/s.bpm/2,st=B.step%64,bar=Math.floor(st/16)%4,ch=s.chords[bar],t=B.next;
    if(!quiet){const fr=k=>s.root*Math.pow(2,k/12);
      if(st%4===0)tone("triangle",fr(ch[0]-12),0,q*3.6,.5,t,SND.music);
      tone("square",fr(ch[st%3]+(st%8>3?12:0)),0,q*.8,.12,t,SND.music);
      if(st%2===0){const ln=s.lead[(st/2)%16];if(ln!=null&&(B.song==="boss"||st%8!==6))tone("square",fr(ln),0,q*1.6,.13,t,SND.music)}
      if(st%8===0)noise(.12,.5,120,.8,t,"lowpass",SND.music);
      if(st%8===4)noise(.1,.35,1800,.7,t,"bandpass",SND.music);
      if(B.song==="boss"&&st%2===1)noise(.03,.18,7000,1,t,"highpass",SND.music)}
    B.step++;B.next+=q}
}
// speaker toggle in the corner of the board
(function(){const b=document.createElement("button");b.type="button";b.id="sndBtn";b.className="sndBtn";
  b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path class="spk" d="M4 9h4l5-4v14l-5-4H4z"/><path class="on" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke-width="2" stroke-linecap="round"/><path class="off" d="M16 9l6 6M22 9l-6 6" fill="none" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  b.onclick=()=>{audioInit();setSound(!SND.on)};(document.querySelector(".speed.ctl")||document.querySelector(".stage")).appendChild(b);setSound(SND.on)})();
// browsers only allow sound after a tap: unlock on the first one
addEventListener("pointerdown",audioInit,{once:false,passive:true});

/* 12-02 music files: home / battle / boss loops, cross-fade 0.6s when the scene changes; silent while paused or hidden */
function musWant(){if(document.hidden||(typeof paused!=="undefined"&&paused))return null;if(document.body.classList.contains("atHome")||typeof running==="undefined"||!running)return "bgm_home";return SND.bgm&&SND.bgm.song==="boss"?"bgm_boss":"bgm_battle"}
setInterval(()=>{const c=SND.ctx;if(!c||c.state!=="running")return;let w=musWant();const L=w&&SND.mus[w]?SND.mus[w].filter(Boolean):[];if(!L.length)w=null;
  const multi=[].concat((SFX_PICK[w]||{}).f||[]).length>1,t=c.currentTime,due=multi&&w===SND.cur&&SND.curEnd&&t>SND.curEnd-1; /* 12-02 (user): battle and boss have several tracks, played one after another */
  if(w===SND.cur&&!due)return;
  if(SND.curSrc){const g=SND.curG,src=SND.curSrc;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.8);setTimeout(()=>{try{src.stop()}catch(e){}},900)}
  SND.cur=w;SND.curSrc=null;SND.curEnd=0;if(!w)return;SND.mi=SND.mi||{};const i=SND.mi[w]=multi?((SND.mi[w]??-1)+1)%L.length:0,M=L[i],src=c.createBufferSource(),g=c.createGain();src.buffer=M.b;
  if(multi)SND.curEnd=t+(M.le-M.ls);else{src.loop=true;src.loopStart=M.ls||0;if(M.le)src.loopEnd=M.le}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(M.g,t+.8);src.connect(g);g.connect(SND.music);src.start(0,M.ls||0);SND.curSrc=src;SND.curG=g},300);
/* every button press: a soft tap (limited like other UI sounds) */
document.addEventListener("pointerdown",e=>{const b=e.target&&e.target.closest&&e.target.closest("button");if(!b||b.disabled)return;const t0=performance.now();setTimeout(()=>{if(SND.lastAny>t0)return;sfx("click")},60)},true); /* 12-03: no tap sound when the button plays its own result sound */
