/* 시험판 전용: LV9·LV10 영웅을 붙인다. 배포 빌드에는 들어가지 않는다. tools/build_test.sh 가 design.js 뒤에 이어 붙인다. */
(()=>{
/* 12-07 LV10(신규 6명, GPT_LV10 2단계) 시험: 본 게임은 아직 LV9가 최고라 시험판에만 LV10 칸을 연다.
   들어온 순서대로 여기 add10()에 한 줄씩 추가한다. 효과·세기는 같은 계열 LV9를 본뜨고 피해 ×LV_R. 접점 = contact.json/2(512→256칸). */
if(GRADE.length<10)GRADE.push("LV10");
const add10=(uid,from,name,dir,pose)=>{
  const base=TOWERS.find(t=>t.uid===from);if(!base||TOWERS.some(t=>t.uid===uid))return;
  const t={...base,uid,name,grade:9,i:TOWERS.length,dmg:Math.round(base.dmg*LV_R),bonus:Math.round(base.bonus*LV_R)};
  TOWERS.push(t);ROLE[uid]=ROLE[from];TIER[uid]=TIER[from];MODE[uid]=MODE[from];HERO_CD[uid]=HERO_CD[from];ROSTER.add(uid);
  POSE[uid]={...POSE[from],dir,...pose};for(const k in POSE[uid])if(POSE[uid][k]===null)delete POSE[uid][k];
  if(typeof heroSprites==="function"&&typeof sprLoad==="function")sprLoad(heroSprites(uid,POSE[uid]));
};
/* 1 태린: 근거리 지정, 청록 날 금빛 창 찌르기. 단휘(901, 찌르기·cut 없음)를 본뜸. k = LV9 6명 평균 화면 키 ×1.02 / 태린 키(머리 끝 75~발 233) */
add10(913,901,"태린","s10_taerin",{diag:{up:[252,63],down:[242.5,203]},mz:[250,135.5],k:2.13,foff:[[0,0],[0,0],[0,0],[0,0]],doff:{up:[0,0],down:[0,0]},dsz:{up:1,down:1}});
/* LV10 공용 효과: LVFX는 LV5~9까지만 있어 LV10은 LV9 것을 같이 쓴다 */
if(typeof lvfxLoad==="function"){lvfxLoad();if(!LVFX.i[5])LVFX.i[5]=LVFX.i[4]}
/* 시험판은 LV9 6명 + LV10만 세운다 */
if(window.DM&&DM.pick){DM.pick.clear();for(const u of[901,903,906,908,909,912,913])DM.pick.set(u,1)}
})();
