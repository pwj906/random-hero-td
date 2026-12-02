// ---------- sound: every effect and the music are synthesized with Web Audio (no audio files) ----------
const SND={ctx:null,master:null,sfx:null,music:null,on:true,last:{},recent:[],bgm:null,cq:{},pf:1,vk:1,buf:{},mus:{},cur:null,curSrc:null,curG:null};
try{SND.on=localStorage.getItem("rhd_sound")!=="off"}catch(e){}
function audioInit(){
  if(SND.ctx){if(SND.ctx.state==="suspended")SND.ctx.resume();return}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  const c=SND.ctx=new AC();SND.master=c.createGain();SND.master.gain.value=SND.on?1:0;SND.master.connect(c.destination);
  const comp=c.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=6;comp.connect(SND.master);
  SND.sfx=c.createGain();SND.sfx.gain.value=.42;SND.sfx.connect(comp);
  SND.music=c.createGain();SND.music.gain.value=.5;SND.music.connect(comp);
  const n=c.sampleRate*.5,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;SND.noise=b;
  bgmStart();sfxLoad();
}
function setSound(on){SND.on=on;try{localStorage.setItem("rhd_sound",on?"on":"off")}catch(e){}if(SND.master)SND.master.gain.setTargetAtTime(on?1:0,SND.ctx.currentTime,.05);const b=$("sndBtn");if(b){b.setAttribute("aria-pressed",String(!on));b.setAttribute("aria-label",on?"소리 끄기":"소리 켜기")}}
// one synth voice: osc type, start freq -> end freq, length, volume
function tone(type,f0,f1,len,vol,at,dest){if(!dest||dest===SND.sfx){f0*=SND.pf;f1*=SND.pf;vol*=SND.vk}const c=SND.ctx,t=at||c.currentTime,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+len);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.012,len*.2));g.gain.exponentialRampToValueAtTime(0.0001,t+len);o.connect(g);g.connect(dest||SND.sfx);o.start(t);o.stop(t+len+.02)}
function noise(len,vol,fq,q,at,type,dest){if(!dest||dest===SND.sfx){fq*=SND.pf;vol*=SND.vk}const c=SND.ctx,t=at||c.currentTime,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=SND.noise;f.type=type||"bandpass";f.frequency.setValueAtTime(fq,t);f.Q.value=q||1;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+len);s.connect(f);f.connect(g);g.connect(dest||SND.sfx);s.start(t,Math.random()*.3);s.stop(t+len+.02)}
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
/* 12-02 mixer (how busy defense / merge games keep 3~5x speed listenable):
   - counted in REAL seconds (AudioContext time), so 5x speed does not mean 5x more sounds — the density stays the same as 1x
   - each name has a minimum gap; each category (attacks, kills, blasts…) has a cap per short window; above it the sound is skipped
   - at 3x+ the caps tighten by one; strong heroes (LV7+) and bosses get one extra slot so their hits still come through
   - every repeat gets a slightly different pitch (±8%) and the more sounds are already playing, the quieter the next one
   - sound files (ElevenLabs etc.) drop in through SFX_FILES; until a file exists the synthesized sound is used */
const SFX_GAP={atk_Melee:.08,atk_Shot:.07,atk_Sniper:.1,atk_MeleeA:.1,atk_ShotA:.08,atk_SniperA:.12,boom:.12,pop:.06,hit:.09,bosshit:.15,crit:.6,frost:.12,spike:.08,zap:.15,reel:.05,tick:.03,click:.05,coin:.06};
const SFX_CAT={atk_Melee:"atk",atk_Shot:"atk",atk_Sniper:"atk",atk_MeleeA:"atk",atk_ShotA:"atk",atk_SniperA:"atk",pop:"kill",hit:"hit",bosshit:"hit",crit:"hit",boom:"big",frost:"fx",spike:"fx",zap:"fx",reel:"ui",tick:"ui",click:"ui",coin:"ui"};
const CAT_CAP={atk:[3,.25],kill:[3,.2],hit:[3,.2],big:[2,.3],fx:[2,.25],ui:[4,.2]};
const SFX_PICK={"atk_Melee": {"f": "sounds/atk_Melee.mp3", "g": 0.3, "n": 1}, "atk_MeleeA": {"f": "sounds/atk_MeleeA.mp3", "g": 1.64, "n": 2}, "atk_Shot": {"f": "sounds/atk_Shot.mp3", "g": 2.89, "n": 1}, "atk_ShotA": {"f": "sounds/atk_ShotA.mp3", "g": 0.45, "n": 4}, "atk_Sniper": {"f": "sounds/atk_Sniper.mp3", "g": 0.3, "n": 5}, "atk_SniperA": {"f": "sounds/atk_SniperA.mp3", "g": 0.46, "n": 1}, "hit": {"f": "sounds/hit.mp3", "g": 0.32, "n": 3}, "pop": {"f": "sounds/pop.mp3", "g": 0.47, "n": 2}, "boom": {"f": "sounds/boom.mp3", "g": 0.3, "n": 4}, "build": {"f": "sounds/build.mp3", "g": 1.44, "n": 5}, "merge": {"f": "sounds/merge.mp3", "g": 0.95, "n": 4}, "wave": {"f": "sounds/wave.mp3", "g": 0.83, "n": 10}, "clear": {"f": "sounds/clear.mp3", "g": 1.29, "n": 3}, "boss": {"f": "sounds/boss.mp3", "g": 0.44, "n": 1}, "rare": {"f": "sounds/rare.mp3", "g": 1.7, "n": 3}, "god": {"f": "sounds/god.mp3", "g": 0.8, "n": 1}, "reel": {"f": "sounds/reel.mp3", "g": 1.78, "n": 1}, "tick": {"f": "sounds/tick.mp3", "g": 1.7, "n": 1}, "win": {"f": "sounds/win.mp3", "g": 0.95, "n": 3}, "jackpot": {"f": "sounds/jackpot.mp3", "g": 0.77, "n": 2}, "miss": {"f": "sounds/miss.mp3", "g": 0.64, "n": 2}, "forge_ok": {"f": "sounds/forge_ok.mp3", "g": 1.48, "n": 7}, "forge_fail": {"f": "sounds/forge_fail.mp3", "g": 1.38, "n": 2}, "ding": {"f": "sounds/ding.mp3", "g": 1.3, "n": 1}, "hurt": {"f": "sounds/hurt.mp3", "g": 0.4, "n": 4}, "over": {"f": "sounds/over.mp3", "g": 0.57, "n": 2}, "victory": {"f": "sounds/victory.mp3", "g": 0.95, "n": 2}, "crit": {"f": "sounds/crit.mp3", "g": 0.54, "n": 2}, "bosshit": {"f": "sounds/bosshit.mp3", "g": 0.3, "n": 1}, "click": {"f": "sounds/click.mp3", "g": 0.54, "n": 4}, "flip": {"f": "sounds/flip.mp3", "g": 0.3, "n": 1}, "coin": {"f": "sounds/coin.mp3", "g": 1.1, "n": 1}, "pick": {"f": "sounds/pick.mp3", "g": 4, "n": 1}, "bgm_battle": {"f": ["sounds/bgm_battle_1.mp3", "sounds/bgm_battle_2.mp3", "sounds/bgm_battle_3.mp3", "sounds/bgm_battle_4.mp3"], "g": [1.77, 2.46, 1.12, 1.06], "n": [1, 2, 3, 4]}, "bgm_boss": {"f": ["sounds/bgm_boss_1.mp3", "sounds/bgm_boss_2.mp3", "sounds/bgm_boss_3.mp3", "sounds/bgm_boss_4.mp3"], "g": [0.77, 0.72, 0.78, 0.68], "n": [1, 2, 3, 4]}, "bgm_home": {"f": "sounds/bgm_home.mp3", "g": 0.86, "n": 2}}; /* generated by tools/pick_sounds.py: chosen ElevenLabs sound, loudness gain g */
const SFX_FILES={}; /* name → ["sounds/name_1.mp3", …]: a random one plays (with ±8% rate) instead of the synth */
function sfxLoad(){if(!SND.ctx)return;SND.gn=SND.gn||{};for(const[n,P]of Object.entries(SFX_PICK)){if(n.startsWith('bgm_')){const fs=[].concat(P.f),gs=[].concat(P.g);fs.forEach((f,k)=>fetch(f).then(r=>r.arrayBuffer()).then(a=>SND.ctx.decodeAudioData(a)).then(b=>{const d=b.getChannelData(0),sr=b.sampleRate,W=Math.floor(sr*.05),lv=i=>{let q=0;for(let j=i;j<Math.min(d.length,i+W);j++)q+=d[j]*d[j];return Math.sqrt(q/W)};let a=0,e=d.length-W;while(a<e&&lv(a)<.02)a+=W;while(e>a&&lv(e)<.02)e-=W;(SND.mus[n]=SND.mus[n]||[])[k]={b,g:gs[k],ls:a/sr,le:(e+W)/sr}}).catch(()=>{}));continue}SND.gn[n]=P.g;SND.buf[n]=SND.buf[n]||[];fetch(P.f).then(r=>r.arrayBuffer()).then(a=>SND.ctx.decodeAudioData(a)).then(b=>SND.buf[n].push(b)).catch(()=>{})}
  for(const[n,list]of Object.entries(SFX_FILES)){SND.buf[n]=SND.buf[n]||[];for(const u of list)fetch(u).then(r=>r.arrayBuffer()).then(a=>SND.ctx.decodeAudioData(a)).then(b=>SND.buf[n].push(b)).catch(()=>{})}}
function sfxBuf(b,n){const c=SND.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=SND.pf;g.gain.value=SND.vk*((SND.gn||{})[n]||1);s.connect(g);g.connect(SND.sfx);s.start()}
function sfx(name,pri){
  if(!SND.ctx||!SND.on)return;if(!(SFX[name]||SND.buf[name]&&SND.buf[name].length)){const base=name.replace(/A$/,"");if(base===name||!(SFX[base]||SND.buf[base]&&SND.buf[base].length))return;name=base} /* area attack without its own file → the family sound */const now=SND.ctx.currentTime;SND.pf=1;SND.vk=1;
  if(SFX_GAP[name]){if(now-(SND.last[name]||0)<SFX_GAP[name])return;
    const cat=SFX_CAT[name]||"misc",[cap,win]=CAT_CAP[cat]||[4,.25],q=SND.cq[cat]=(SND.cq[cat]||[]).filter(x=>now-x<win),n=cap-(typeof speed!=="undefined"&&speed>=3?1:0)+((pri||0)>=6?1:0);
    if(q.length>=n)return;q.push(now);SND.recent=SND.recent.filter(x=>now-x<.25);if(SND.recent.length>=7&&!((pri||0)>=6))return;SND.recent.push(now);
    SND.pf=1+(Math.random()-.5)*.16;SND.vk=1/(1+.22*q.length+.06*SND.recent.length)}
  SND.last[name]=now;try{const B=SND.buf[name];if(B&&B.length)sfxBuf(B[Math.floor(Math.random()*B.length)],name);else SFX[name]()}catch(e){}SND.pf=1;SND.vk=1;
}
/* LV5+ hero entrance lines (ElevenLabs, sounds/voice/<uid>_<1|2>.mp3): fetched on first use, loudness evened by RMS, one at a time, music dips while it talks */
const VOX={b:{},src:null};
function voice(uid){if(!SND.ctx||!SND.on)return;const k=uid+"_"+(1+Math.floor(Math.random()*2)),go=x=>{if(!x)return;try{if(VOX.src)VOX.src.stop()}catch(e){}const c=SND.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=x.b;g.gain.value=x.g;s.connect(g);g.connect(SND.sfx);s.start();VOX.src=s;
    const m=SND.music.gain,t=c.currentTime;m.cancelScheduledValues(t);m.setTargetAtTime(.22,t,.08);m.setTargetAtTime(.5,t+x.b.duration,.4);s.onended=()=>{if(VOX.src===s)VOX.src=null}};
  if(k in VOX.b){go(VOX.b[k]);return}VOX.b[k]=null;
  fetch("sounds/voice/"+k+".mp3").then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>SND.ctx.decodeAudioData(a)).then(b=>{const d=b.getChannelData(0);let q=0,n=0;for(let i=0;i<d.length;i+=4){if(Math.abs(d[i])>.02){q+=d[i]*d[i];n++}}const r=Math.sqrt(q/Math.max(1,n));VOX.b[k]={b,g:Math.max(.3,Math.min(4,.32/Math.max(r,1e-3)))};go(VOX.b[k])}).catch(()=>{})}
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
  const multi=L.length>1,t=c.currentTime,due=multi&&w===SND.cur&&SND.curEnd&&t>SND.curEnd-1; /* 12-02 (user): battle and boss have several tracks, played one after another */
  if(w===SND.cur&&!due)return;
  if(SND.curSrc){const g=SND.curG,src=SND.curSrc;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.8);setTimeout(()=>{try{src.stop()}catch(e){}},900)}
  SND.cur=w;SND.curSrc=null;SND.curEnd=0;if(!w)return;SND.mi=SND.mi||{};const i=SND.mi[w]=multi?((SND.mi[w]??-1)+1)%L.length:0,M=L[i],src=c.createBufferSource(),g=c.createGain();src.buffer=M.b;
  if(multi)SND.curEnd=t+(M.le-M.ls);else{src.loop=true;src.loopStart=M.ls||0;if(M.le)src.loopEnd=M.le}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(M.g,t+.8);src.connect(g);g.connect(SND.music);src.start(0,M.ls||0);SND.curSrc=src;SND.curG=g},300);
/* every button press: a soft tap (limited like other UI sounds) */
document.addEventListener("pointerdown",e=>{const b=e.target&&e.target.closest&&e.target.closest("button");if(b&&!b.disabled)sfx("click")},true);
