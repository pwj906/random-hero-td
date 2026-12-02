/* 시험판 전용: LV9·LV10 영웅(완성된 것만)을 붙인다. 배포 빌드에는 들어가지 않는다. tools/build_test.sh 가 design.js 뒤에 이어 붙인다. */
(()=>{
if(GRADE.length<10){GRADE.push("LV9","LV10");GCOL.push("#7ff7ff","#ffffff");SELL.push(0,0);for(let g=DPS_BASE.length;g<10;g++)DPS_BASE.push(Math.round(DPS_BASE[g-1]*LV_R))}
const add=(uid,from,name,grade,dir,pose)=>{
  const base=TOWERS.find(t=>t.uid===from);if(!base||TOWERS.some(t=>t.uid===uid))return;
  const m=Math.pow(LV_R,grade-base.grade),t={...base,uid,name,grade,i:TOWERS.length,dmg:Math.round(base.dmg*m),bonus:Math.round(base.bonus*m)};
  if(base.area&&base.splash[2]>0){const r=(1+SPL_K*grade)/(1+SPL_K*base.grade),h=(1+HIT_K*grade)/(1+HIT_K*base.grade);t.splash=base.splash.map(v=>Math.round(v*r));t.dmg=Math.max(1,Math.round(t.dmg/h));t.bonus=Math.round(t.bonus/h);t.maxHit=MAX_HIT[grade]||base.maxHit} /* 범위는 레벨마다 넓게, 한 대는 가볍게 */
  TOWERS.push(t);ROLE[uid]=ROLE[from];TIER[uid]=TIER[from];MODE[uid]=MODE[from];HERO_CD[uid]=HERO_CD[from];ROSTER.add(uid);
  POSE[uid]={...POSE[from],dir,...pose,k:POSE[from].k*pose.kr};delete POSE[uid].kr;for(const k in POSE[uid])if(POSE[uid][k]===null)delete POSE[uid][k];
  if(typeof heroSprites==="function"&&typeof sprLoad==="function")sprLoad(heroSprites(uid,POSE[uid]));
};
/* 발사점·대각선 접점은 전달본 v2 contact.json(512칸)을 256칸으로. kr = 같은 계열 LV8 대비 크기(보이는 키 기준, 레벨당 +2%). 효과 설정은 같은 계열 LV8을 본뜸 */
add(901,305,"월식 검황",8,"s9_moonblade",{"diag": {"up": [207.0, 57.5], "down": [212.5, 225.5]}, "mz": [214.0, 193.5], "kr": 1.12, "foff": [[0, 0], [0, 0], [0, 0], [0, 0]], "doff": {"up": [0, 0], "down": [0, 0]}, "dsz": {"up": 1, "down": 1}, "cut": 1});
add(902,305,"천벌 무제",9,"s10_asura",{"diag": {"up": [215.0, 75.5], "down": [217.0, 178.0]}, "mz": [220.5, 124.0], "kr": 1.12, "foff": [[0, 0], [0, 0], [0, 0], [0, 0]], "doff": {"up": [0, 0], "down": [0, 0]}, "dsz": {"up": 1, "down": 1}, "cut": 0});
add(903,408,"빙하 파쇄왕",8,"a9_glacier",{"diag": {"up": [231.15, 31.5], "down": [190.85, 202.1]}, "mz": [176.6, 232.0], "kr": 1.12, "foff": [[0, 0], [0, 0], [0, 0], [0, 0]], "doff": {"up": [0, 0], "down": [0, 0]}, "dsz": {"up": 1, "down": 1}, "dust": 0, "xfer": null, "reach": 1, "swing": 0});
add(904,408,"진동 패왕",9,"a10_quake",{"diag": {"up": [202.9, 41.55], "down": [225.3, 216.9]}, "mz": [209.85, 232.0], "kr": 1.12, "foff": [[0, 0], [0, 0], [0, 0], [0, 0]], "doff": {"up": [0, 0], "down": [0, 0]}, "dsz": {"up": 1, "down": 1}, "dust": 0, "xfer": null, "reach": 1, "swing": 0});
add(905,428,"흑야 집행관",8,"t9_nighthunt",{"diag": {"up": [202.5, 75.5], "down": [202.5, 172.5]}, "mz": [211.5, 106.0], "kr": 1.06});
add(906,428,"초신성 집행자",9,"t10_supernova",{"diag": {"up": [220.5, 82.5], "down": [210.5, 178.5]}, "mz": [212.5, 117.5], "kr": 1.103});
add(907,418,"허공 대현자",8,"m9_voidsage",{"diag": {"up": [184.0, 79.0], "down": [191.0, 157.0]}, "mz": [199.0, 109.0], "kr": 1.12, "foff": [[0, 0], [0, 0], [0, 0], [0, 0]], "doff": {"up": [0, 0], "down": [0, 0]}, "dsz": {"up": 1, "down": 1}});
add(908,418,"일식 여제",9,"m10_eclipse",{"diag": {"up": [191.0, 79.0], "down": [184.5, 150.5]}, "mz": [174.0, 96.0], "kr": 1.12, "foff": [[0, 0], [0, 0], [0, 0], [0, 0]], "doff": {"up": [0, 0], "down": [0, 0]}, "dsz": {"up": 1, "down": 1}});
add(909,448,"성흔 명사수",8,"r9_stigma",{"diag": {"up": [212.0, 70.0], "down": [213.0, 210.0]}, "mz": [220.0, 133.0], "kr": 1.107});
add(910,448,"운명 관측자",9,"r10_fate",{"diag": {"up": [200.5, 124.0], "down": [187.0, 194.5]}, "mz": [182.0, 149.0], "kr": 1.079});
add(911,438,"황혼 함포제독",8,"b9_admiral",{"diag": {"up": [176.0, 73.5], "down": [209.0, 162.0]}, "mz": [195.5, 103.5], "kr": 1.063});
add(912,438,"성계 지배자",9,"b10_starrealm",{"diag": {"up": [193.5, 89.0], "down": [180.0, 166.5]}, "mz": [192.0, 116.0], "kr": 1.12});
/* 시험판은 LV9·LV10만 세운다 */
if(window.DM&&DM.pick){DM.pick.clear();for(const u of[901,902,903,904,905,906,907,908,909,910,911,912])DM.pick.set(u,1)}
})();
