/* 시험판 전용: LV9·LV10 영웅(완성된 것만)을 붙인다. 배포 빌드에는 들어가지 않는다. tools/build_test.sh 가 design.js 뒤에 이어 붙인다. */
(()=>{
if(GRADE.length<10){GRADE.push("LV9","LV10");GCOL.push("#7ff7ff","#ffffff");SELL.push(0,0);for(let g=DPS_BASE.length;g<10;g++)DPS_BASE.push(Math.round(DPS_BASE[g-1]*LV_R))}
const add=(uid,from,name,grade,dir,pose)=>{
  const base=TOWERS.find(t=>t.uid===from);if(!base||TOWERS.some(t=>t.uid===uid))return;
  const m=Math.pow(LV_R,grade-base.grade),t={...base,uid,name,grade,i:TOWERS.length,dmg:Math.round(base.dmg*m),bonus:Math.round(base.bonus*m)};
  if(base.area&&base.splash[2]>0){const r=(1+SPL_K*grade)/(1+SPL_K*base.grade),h=(1+HIT_K*grade)/(1+HIT_K*base.grade);t.splash=base.splash.map(v=>Math.round(v*r));t.dmg=Math.max(1,Math.round(t.dmg/h));t.bonus=Math.round(t.bonus/h);t.maxHit=MAX_HIT[grade]||base.maxHit} /* 범위는 레벨마다 넓게, 한 대는 가볍게 */
  TOWERS.push(t);ROLE[uid]=ROLE[from];TIER[uid]=TIER[from];MODE[uid]=MODE[from];HERO_CD[uid]=HERO_CD[from];ROSTER.add(uid);
  POSE[uid]={...POSE[from],dir,...pose,k:POSE[from].k*pose.kr};delete POSE[uid].kr;
  if(typeof heroSprites==="function"&&typeof sprLoad==="function")sprLoad(heroSprites(uid,POSE[uid]));
};
/* 발사점·대각선 접점은 전달본 contact.json(512칸)을 256칸으로. kr = 같은 계열 LV8 대비 크기(보이는 키 기준, 레벨당 +2%) */
add(449,448,"성흔 명사수",8,"r9_stigma",{diag:{up:[212,70],down:[213,210]},mz:[220,133],kr:1.107});
add(440,438,"성계 지배자",9,"b10_starrealm",{diag:{up:[193.5,89],down:[180,166.5]},mz:[192,116],kr:1.142});
/* 처음 온 사람에겐 새 영웅과 같은 계열 LV8을 먼저 세워 둔다 */
if(window.DM&&DM.pick&&!DM.pick.size)for(const u of[448,449,438,440])DM.pick.set(u,1);
})();
