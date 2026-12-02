/* 시험판 전용: LV9·LV10 영웅(완성된 것만)을 붙인다. 배포 빌드에는 들어가지 않는다. tools/build_test.sh 가 design.js 뒤에 이어 붙인다. */
(()=>{
/* LV9·10은 이제 본 게임에 있다(game.js 끝). 시험판은 LV9·LV10만 세운다 */
if(window.DM&&DM.pick){DM.pick.clear();for(const u of[901,902,903,904,905,906,907,908,909,910,911,912])DM.pick.set(u,1)}
})();
