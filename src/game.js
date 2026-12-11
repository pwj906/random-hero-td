"use strict";
// ---------- board: 6x9 cells (1 cell = 2x2 tiles = 64 world px). outer ring of cells is the path,
// inner 4x7 cells are character slots. monsters enter at the top-left corner and run clockwise.
// 5x7 board (2026-12-01): paths 1.5 tiles wide on the sides, 1.875 tiles (= the same width on screen after TILT) top and bottom
const PADX=1.5,PADY=1.875,COLS=PADX*2+10, WT=32, CELL=64; let ROWS=PADY*2+14;
const ART=window.ART||{},A=p=>ART[p]||p; // the claude.ai copy carries some images inline (file count limit)
const CRATE_STRIP=0,SHOP_STRIP=92; // SHOP_STRIP: room under the board (phones) for the pause row (~46) and the five chance shops with names (~92) // (the supply crate is a corner button now, no extra room needed)
const GRID=[],RECTS=[],PATH=[],SEG=[],SLOTS=[];let PATHLEN=0,SPEED_K=1;
function buildBoard(){
  GRID.length=0;RECTS.length=0;RECTS.push([PADX,PADY,COLS-PADX*2,ROWS-PADY*2]);
  const ax=PADX/2,ay=PADY/2,rp=[[ax,ay],[COLS-ax,ay],[COLS-ax,ROWS-ay],[ax,ROWS-ay],[ax,-1.75]];/* 12-01: the road ends one step past the start, on the heart goal above it *//* no exit gate: monsters walk back into the entrance cave */PATH.length=0;for(const p of rp)PATH.push([p[0]*WT,p[1]*WT]);
  SEG.length=0;PATHLEN=0;for(let i=0;i<PATH.length-1;i++){const a=PATH[i],b=PATH[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);SEG.push({a,b,l,s:PATHLEN});PATHLEN+=l}
  SPEED_K=0.32; // 12-01: slower monsters (was .43) — longer under fire, more hits land
  SLOTS.length=0;for(const[x,y,w,h]of RECTS)for(let sy=y;sy<y+h;sy+=2)for(let sx=x;sx<x+w;sx+=2)SLOTS.push({x:(sx+1)*WT,y:(sy+1)*WT,tower:null});
}
buildBoard();
function pathAt(d){for(const s of SEG){if(d<=s.s+s.l){const f=(d-s.s)/s.l;return[s.a[0]+(s.b[0]-s.a[0])*f,s.a[1]+(s.b[1]-s.a[1])*f,Math.atan2(s.b[1]-s.a[1],s.b[0]-s.a[0])]}}const e=PATH[PATH.length-1];return[e[0],e[1],Math.PI/2]}

// ---------- rules ----------
const MON_NAMES=["들쥐", "붕대병", "좀비", "뿔소", "사냥개", "장갑차", "일꾼 로봇", "그림자 검객", "새끼 벌레", "거대 풍선벌레", "수송선", "털북숭이", "수호 비행선", "여왕벌", "일벌", "거대 집게벌레", "암살자", "정찰 드론", "자폭벌", "거대 전함", "연구선", "화물선", "들소", "탐사선", "장수풍뎅이", "마녀벌", "산호새", "황금 기사", "에이스 전투기", "거대 굴착기", "지옥 전투기", "지옥 전투기", "지옥 전투기", "지옥 전투기", "지옥 전투기", "지옥 전투기", "지옥 전투기", "지옥 전투기", "지옥 전투기", "지옥 모함"];WAVES.forEach((w,i)=>w.name=MON_NAMES[i]);
const WAVE_SPR=["f1_rat", "f7_mushroom", "f3_hare", "f2_hedgehog", "f5_wolf", "f8_goblin", "f1_rat", "f7_mushroom", "f9_wasp", "fb1_elder_tree", "f3_hare", "f4_boar", "f2_hedgehog", "f9_wasp", "f8_goblin", "f6_loggolem", "f7_mushroom", "f10_bear", "f5_wolf", "fb2_spider_queen", "c2_spider", "c3_slime", "c6_lizard", "c4_goblin", "c10_kobold", "c7_zombie", "c2_spider", "c3_slime", "c1_bat", "cb1_driller", "c6_lizard", "c8_mole", "c4_goblin", "c1_bat", "c7_zombie", "c9_worm", "c3_slime", "c5_golem", "c10_kobold", "cb2_crystal_queen"]; /* 12-04 동굴 GPT 완성본: 21~40웨이브 = c1~c10, 보스 cb1(30)·cb2(40) */
const MON_TITLE={"a1_hopper":"더듬이뜀벌레","a2_sailflea":"은돛모래벼룩","a3_seedscout":"씨앗정찰기","a4_lensdrone":"삼발렌즈","a5_dishesnail":"포물선달팽이","a6_bellspore":"종꽃포자병","a7_surveyspider":"측량거미","a8_crystalarmadillo":"수정등아르마딜로","a9_rollbot":"구형탐사로봇","a10_strider":"비취측량각","ab1_dishcarrier":"보행전파탑","ab2_terraform":"왕관형 행성개조기","o1_comet":"꼬마혜성","o2_starjelly":"별갓해파리","o3_astronaut":"꼬마우주인","o4_prismmoth":"분광나방","o5_starcrawler":"성도소라","o6_corsair":"진공해적","o7_eyesat":"외눈위성","o8_meteorbeast":"운석갑옷짐승","o9_gravshell":"중력집게","o10_voidbeast":"공허발톱짐승","ob1_eclipse":"일식의 낫","ob2_sunsovereign":"항성군주","v1_rooster":"성난수탉","v2_scarecrow":"허수아비","v3_goat":"박치기염소","v4_crow":"들판까마귀","v5_pumpkin":"호박도깨비","v6_beetle":"밭딱정벌레","v7_dog":"농장들개","v8_hog":"갑옷돼지","v9_haygolem":"건초거인","v10_bull":"황소","vb1_scarecrow_king":"허수왕","vb2_harvest_colossus":"수확대왕","u1_raccoon":"쓰레기너굴","u2_pigeon":"깡패비둘기","u3_trashcan":"쓰레기통","u4_rat":"하수쥐","u5_scooter":"배달로봇","u6_signal":"신호등귀신","u7_wrenchbot":"렌치로봇","u8_sweeper":"청소차괴물","u9_scrapgolem":"고철거인","u10_roadbot":"공사로봇","ub1_mega_factory":"기계공장","ub2_demolisher":"철거대왕","s1_crab":"집게병사","s2_jelly":"해파리","s3_puffer":"가시복어","s4_seahorse":"갑옷해마","s5_starfish":"별불가사리","s6_eel":"번개장어","s7_urchin":"바다성게","s8_turtle":"산호거북","s9_lobster":"철갑가재","s10_shark":"상어해적","sb1_kraken":"크라켄","sb2_leviathan":"해룡왕","w1_penguin":"펭귄약탈자","w2_fox":"눈여우","w3_snowman":"눈사람병사","w4_owl":"서리올빼미","w5_seal":"얼음물범","w6_sprite":"눈꽃정령","w7_hare":"설원토끼","w8_walrus":"바다코끼리","w9_mammoth":"꼬마매머드","w10_yeti":"설인","wb1_ice_titan":"얼음거인","wb2_frost_dragon":"서리용왕","d1_scorpion":"검붉은전갈","d2_lizard":"모래도마뱀","d3_mummy":"미라","d4_scarab":"청동풍뎅이","d5_vulture":"사막독수리","d6_cobra":"왕관코브라","d7_cactus":"선인장병사","d8_djinn":"폭풍지니","d9_camel":"철갑낙타","d10_sandworm":"모래벌레","db1_sphinx":"모래스핑크스","db2_anubis":"사막사신왕","l1_imp":"불꽃임프","l2_salamander":"불도마뱀","l3_magma_slime":"마그마젤리","l4_emberbat":"잿불박쥐","l5_ashspider":"화산거미","l6_fireegg":"불씨정령","l7_obsidiancrab":"흑요게","l8_cinderhound":"화염사냥개","l9_furnacebeast":"용광로괴수","l10_lava_golem":"용암골렘","lb1_hell_carrier":"지옥운반선","lb2_caldera_dragon":"화산용왕","r1_raptor":"랩터","r2_pachy":"박치기공룡","r3_ankylo":"갑옷공룡","r4_ptero":"익룡","r5_compsognathus":"꼬마공룡","r6_eggling":"알껍질공룡","r7_dragonfly":"고대잠자리","r8_stego":"등판공룡","r9_spino":"돛공룡","r10_trike":"세뿔공룡","rb1_trex":"티라노왕","rb2_ancient_dragon":"고대용왕","c1_bat":"동굴 박쥐","c2_spider":"동굴 거미","c3_slime":"수정 슬라임","c4_goblin":"고블린 광부","c5_golem":"바위 골렘","c6_lizard":"수정 도마뱀","c7_zombie":"포자 시체","c8_mole":"굴 두더지","c9_worm":"동굴 지렁이","c10_kobold":"횃불 코볼트","cb1_driller":"드릴러","cb2_crystal_queen":"수정 여왕","fb1_elder_tree":"고목 거인","fb2_spider_queen":"숲의 여왕거미","f6_loggolem":"통나무 골렘","f7_mushroom":"버섯 꼬마","f8_goblin":"덩굴 도깨비","f9_wasp":"말벌","f10_bear":"흑곰","f1_rat":"도토리 숲쥐","f2_hedgehog":"가시 고슴도치","f3_hare":"들토끼","f4_boar":"멧돼지","f5_wolf":"회색 늑대","q_steel_knight":"강철 기사","q_dino":"공룡","q_flyer":"거대 비행체"};
const MON_SIZE={"a1_hopper":1,"a2_sailflea":1,"a3_seedscout":1,"a4_lensdrone":1,"a5_dishesnail":1,"a6_bellspore":1,"a7_surveyspider":1,"a8_crystalarmadillo":2,"a9_rollbot":2,"a10_strider":2,"ab1_dishcarrier":3,"ab2_terraform":3,"o1_comet":1,"o2_starjelly":1,"o3_astronaut":1,"o4_prismmoth":1,"o5_starcrawler":1,"o6_corsair":1,"o7_eyesat":1,"o8_meteorbeast":2,"o9_gravshell":2,"o10_voidbeast":2,"ob1_eclipse":3,"ob2_sunsovereign":3,"v1_rooster":1,"v2_scarecrow":1,"v3_goat":1,"v4_crow":1,"v5_pumpkin":1,"v6_beetle":1,"v7_dog":1,"v8_hog":2,"v9_haygolem":2,"v10_bull":2,"vb1_scarecrow_king":3,"vb2_harvest_colossus":3,"u1_raccoon":1,"u2_pigeon":1,"u3_trashcan":1,"u4_rat":1,"u5_scooter":1,"u6_signal":1,"u7_wrenchbot":1,"u8_sweeper":2,"u9_scrapgolem":2,"u10_roadbot":2,"ub1_mega_factory":3,"ub2_demolisher":3,"s1_crab":1,"s2_jelly":1,"s3_puffer":1,"s4_seahorse":1,"s5_starfish":1,"s6_eel":1,"s7_urchin":1,"s8_turtle":2,"s9_lobster":2,"s10_shark":2,"sb1_kraken":3,"sb2_leviathan":3,"w1_penguin":1,"w2_fox":1,"w3_snowman":1,"w4_owl":1,"w5_seal":1,"w6_sprite":1,"w7_hare":1,"w8_walrus":2,"w9_mammoth":2,"w10_yeti":2,"wb1_ice_titan":3,"wb2_frost_dragon":3,"d1_scorpion":1,"d2_lizard":1,"d3_mummy":1,"d4_scarab":1,"d5_vulture":1,"d6_cobra":1,"d7_cactus":1,"d8_djinn":2,"d9_camel":2,"d10_sandworm":2,"db1_sphinx":3,"db2_anubis":3,"l1_imp":1,"l2_salamander":1,"l3_magma_slime":1,"l4_emberbat":1,"l5_ashspider":1,"l6_fireegg":1,"l7_obsidiancrab":1,"l8_cinderhound":2,"l9_furnacebeast":2,"l10_lava_golem":2,"lb1_hell_carrier":3,"lb2_caldera_dragon":3,"r1_raptor":1,"r2_pachy":1,"r3_ankylo":1,"r4_ptero":1,"r5_compsognathus":1,"r6_eggling":1,"r7_dragonfly":1,"r8_stego":2,"r9_spino":2,"r10_trike":2,"rb1_trex":3,"rb2_ancient_dragon":3,"c1_bat":1,"c2_spider":1,"c3_slime":1,"c4_goblin":1,"c5_golem":2,"c6_lizard":1,"c7_zombie":1,"c8_mole":2,"c9_worm":2,"c10_kobold":1,"cb1_driller":3,"cb2_crystal_queen":3,"fb1_elder_tree":3,"fb2_spider_queen":3,"f6_loggolem":2,"f7_mushroom":1,"f8_goblin":1,"f9_wasp":1,"f10_bear":2,"f1_rat":1,"f2_hedgehog":1,"f3_hare":1,"f4_boar":2,"f5_wolf":1,"q_steel_knight":1,"q_dino":1,"q_flyer":3};
WAVES.forEach((w,i)=>{w.spr=WAVE_SPR[i];w.name=MON_TITLE[w.spr];if(!w.boss)w.size=MON_SIZE[w.spr]||w.size});["공룡","강철 기사","거대 비행체"].forEach((n,i)=>MISSIONS[i].name=n);["q_dino","q_steel_knight","q_flyer"].forEach((k,i)=>MISSIONS[i].spr=k);
const GRADE=["LV1","LV2","LV3","LV4","LV5","LV6","LV7","LV8","LV9","LV10"],LEGEND=6,GOD=9; /* 12-07: max LV10 (LV9+LV9→LV10, LV10+LV10 concentrates) */ /* 12-02: max LV9 (LV8+LV8→LV9, LV9+LV9 concentrates). LV10 art reused as LV9; the six needing GPT fixes are off until redone */ // each grade = two of the one below
const GCOL=["#e6e9f2","#8fe27a","#6bb8ff","#ffd34f","#ff9d4a","#ff6d6d","#e58bff","#fff07a","#7ff7ff","#ffffff"]; // LV text colours: white, green, blue, gold, orange, red, violet, bright yellow
const SELL=[50,100,200,400,800,1600,0,0,0,0];
// upgrades: one line per role (사격·저격·범위·근접·마법), five characters each
const UPG_ICON={Single:"one",Shot:"mid",Sniper:"far",Area:"many",Melee:"near",Magic:"magic"};
const UPG_DESC={Shot:"공격력 올리기",Sniper:"공격력 올리기",Area:"공격력 올리기",Melee:"공격력 올리기",Magic:"공격력 + 특수효과(버프·저주·둔화) 5%씩"};
const UPG_COL={Single:"#12A594",Shot:"#3D8BFF",Sniper:"#1FA855",Area:"#FF8A1E",Melee:"#FF5A5F",Magic:"#2BC48A"};
const UPGS=[["Melee","근거리"],["Shot","중거리"],["Sniper","원거리"]];
// second kind of upgrade, by attack type. each covers ~15 of the 30 characters (1.5x a line), so a level is weaker
const UPGS_T=[["Single","지정 공격"],["Area","범위 공격"]];const UPG_LINE_K=.10,UPG_TYPE_K=.07;
const UPG_K=12 /* 12-01: diamonds ×10 (income and prices). 12-02: 15→12, upgrades a fifth cheaper (first 150→120). bot median wave 30.5→~41 (12 seeds) */;const upgCost=lv=>Math.round(UPG_K*(7+lv));
// monster size no longer changes damage (the StarCraft concussive/explosive table was too hard to read)
const MULT={Normal:[1,1,1,1],Ignore_Armor:[1,1,1,1],Concussive:[1,1,1,1],Explosive:[1,1,1,1],Independent:[1,1,1,1]};
const MISSION_CD=7600; // 3800 trigger cycles
const HEAD={"대검타워":"blade","독침 타워":"spike","레이저 타워":"laser","바이클 타워":"grenade","스카웃 타워":"twin","캐논 타워":"cannon","표창 타워":"glaive","피스톨 타워":"rifle","EMP 타워":"orb","대포 타워":"mortar","블레이드 타워":"blade","빔 타워":"prism","쇼크 타워":"shock","스나이퍼 타워":"sniper","포이즌 타워":"venom","폭발 타워":"mortar","고철 타워":"gatling","광폭 타워":"cannon","맹독 타워":"venom","블러드 타워":"orb","빔소드 타워":"laser","촉수 타워":"tentacle","포토캐논 타워":"cannon","광자포 타워":"cannon","플레임 타워":"flame","학살 타워":"blade","저격 타워":"sniper","불릿 타워":"gatling","폭격 타워":"missile","미사일 타워":"missile","니들 타워":"spike","복 주머니":"bag","폭풍 타워":"shock","거인 타워":"hangar","래피드 타워":"gatling","핵 타워":"orb","수리검 타워":"glaive","야마토 타워":"cannon","여왕 타워":"crown","유령 타워":"sniper","지옥불 타워":"flame"};
const RENAME={"55": "그림자 닌자", "2": "쇠공 투척병", "70": "쌍권총잡이", "0": "화승총병", "16": "번개 마법사", "30": "박격포 사수", "61": "광선검 기사", "88": "광선 마법사", "68": "해머 전사", "1": "저격수", "46": "독가스 분사병", "32": "폭파 전문가", "3": "기관총 사수", "71": "공성포 기사", "62": "산성 연금술사", "52": "맹독 마녀", "21": "태엽 기사", "78": "에너지탄 사수", "10": "화염방사 특공대", "54": "쌍검 검성", "44": "대물 저격 명사수", "20": "개틀링 거한", "58": "로켓 포격대장", "76": "미사일 대장", "53": "작살 명사냥꾼", "81": "폭탄 도깨비", "67": "폭풍 현자", "82": "양봉 군주", "19": "미니건 전쟁신", "79": "불마법사", "100": "거포 대장군", "51": "용인 광전사", "99": "망령 저격왕", "103": "용암 창술왕", "39": "대검 병사", "38": "독침 사냥꾼", "8": "활잡이", "66": "나무 대포병", "43": "표창수", "104": "철퇴 기사"};
// ---------- roster v6: 4 roles x 5 grades = 20 characters (the other 15 original towers stay in data, unused) ----------
TOWERS.push(
  {uid:201,name:"견습 마법사",grade:0,weapon:"Aura",dmg:22,bonus:4,cd:18,range:48,splash:[0,0,0],exp:"Normal",dtype:"Normal",factor:1,noRescale:true,aura:{r:1,spd:.15}},
  {uid:202,name:"석궁수",grade:1,weapon:"Crossbow",dmg:62,bonus:9,cd:12,range:160,splash:[0,0,0],exp:"Normal",dtype:"Normal",factor:1,noRescale:true},
  {uid:203,name:"시간의 대마법사",grade:4,weapon:"Aura",dmg:350,bonus:45,cd:18,range:48,splash:[0,0,0],exp:"Normal",dtype:"Normal",factor:1,noRescale:true,aura:{r:99,spd:.1,slowAll:.08}});
// roster v6: 3 upgrade lines (근접·사격·저격); every grade has a single-target and an area character in each line = 6 per grade, 30 total
TOWERS.push(
  {uid:204,name:"권투 소년",grade:0,weapon:"Fists",dmg:40,bonus:7,cd:12,range:48,splash:[0,0,0],exp:"Normal",dtype:"Normal",factor:1,noRescale:true},
  {uid:205,name:"회오리 도끼 전사",grade:3,weapon:"Whirl_Axe",dmg:300,bonus:40,cd:24,range:48,splash:[20,40,60],exp:"Normal",dtype:"Normal",factor:1,noRescale:true});
TOWERS.push( // 신 grade (5): two legends merge into a random god. all six slots filled.
  {uid:301,name:"총신",grade:5,weapon:"God_Guns",dmg:1,bonus:0,cd:8,range:48,splash:[0,0,0],exp:"Normal",dtype:"Normal",factor:1,noRescale:true},
  {uid:302,name:"궁신",grade:5,weapon:"God_Bow",dmg:1,bonus:0,cd:24,range:48,splash:[0,0,0],exp:"Normal",dtype:"Normal",factor:1,noRescale:true},
  {uid:303,name:"태양신",grade:5,weapon:"Sun",dmg:1,bonus:0,cd:24,range:48,splash:[16,32,48],exp:"Normal",dtype:"Normal",factor:1,noRescale:true},
  {uid:304,name:"검신",grade:5,weapon:"God_Sword",dmg:1,bonus:0,cd:18,range:48,splash:[24,44,64],exp:"Normal",dtype:"Normal",factor:1,noRescale:true},
  {uid:305,name:"권신",grade:5,weapon:"God_Fist",dmg:1,bonus:0,cd:12,range:48,splash:[0,0,0],exp:"Normal",dtype:"Normal",factor:1,noRescale:true},
  {uid:306,name:"창신",grade:5,weapon:"God_Spear",dmg:1,bonus:0,cd:30,range:48,splash:[16,32,48],exp:"Normal",dtype:"Normal",factor:1,noRescale:true});
// v8: 8 grades. 견습·초급 = old 견습·숙련, 정예·영웅·전설·신 keep their characters, 중급·고급 are new (old unused art + 3 stand-ins until the redraw)
TOWERS.forEach(t=>t.grade=[0,1,4,5,6,7][t.grade]);
TOWERS.forEach(t=>{if(t.uid===54)t.grade=4;else if(t.uid===104)t.grade=5}); // LV5 폭풍 검객, LV6 태엽 권투사 (서로 바꿈)
TOWERS.push(
  {uid:211,name:"강철 주먹",grade:2,weapon:"Fists",dmg:40,bonus:7,cd:12,range:48,splash:[0,0,0],exp:"Normal",dtype:"Normal",factor:1,noRescale:true},
  {uid:212,name:"청동 망치병",grade:2,weapon:"Hammer",dmg:60,bonus:9,cd:24,range:48,splash:[20,40,60],exp:"Normal",dtype:"Normal",factor:1,noRescale:true},
  {uid:213,name:"푸른 검객",grade:3,weapon:"Blade",dmg:60,bonus:9,cd:15,range:48,splash:[0,0,0],exp:"Normal",dtype:"Normal",factor:1,noRescale:true});
// 근거리·범위 8명 (GPT 그림). 실제 게임 로스터에 포함
const AREA_UIDS=[401,402,403,404,405,406,407,408],AREA_READY=[401,402,403,404,405,406,407,408]; // READY: four poses done (LV8 still idle only)
["허수아비 타자","배치기 씨름꾼","뿔투구 나무꾼","이끼 골렘","얼음 설인","바람 닌자","바위 왕","절관공 베르칸"].forEach((n,g)=>TOWERS.push({uid:401+g,name:n,grade:g,weapon:"Area_"+g,dmg:50,bonus:8,cd:24,range:48,splash:[20,40,60],exp:"Normal",dtype:"Normal",factor:1,noRescale:true}));
// 중거리·범위 8명 (GPT 그림, 2칸 거리에서 쏘거나 던져 떨어진 자리가 터짐)
const MID_UIDS=[411,412,413,414,415,416,417,418];
["새총 꼬마","폭탄 고블린","유탄 괴짜","산탄총 포수","빛의 소녀","화염 강철병","비전 정령","잔화핵 우르젬"].forEach((n,g)=>TOWERS.push({uid:411+g,name:n,grade:g,weapon:"MidArea_"+g,dmg:50,bonus:8,cd:24,range:128,splash:[16,32,48],exp:"Normal",dtype:"Normal",factor:1,noRescale:true}));
// 중거리·지정 8명 (GPT 그림, 2칸 거리에서 몹 한 명을 쏘거나 던져 맞힘)
const MID1_UIDS=[421,422,423,424,425,426,427,428];
// 원거리·지정 8명 (개발자 전달본 ranged-single-dev, 4칸 거리에서 몹 한 명을 곧게 쏨)
const SNIPE_UIDS=[441,442,443,444,445,446,447,448];
["갈대침 정찰꾼","황조롱이 저격수","동륜 명사수","서리송곳 사냥꾼","적정의 의식 사수","메아리 성물 사냥꾼","가시왕의 궁수","천문 무기 군주"].forEach((n,g)=>TOWERS.push({uid:441+g,name:n,grade:g,weapon:"LongOne_"+g,dmg:50,bonus:8,cd:24,range:256,splash:[0,0,0],exp:"Normal",dtype:"Normal",factor:1,noRescale:true}));
// 원거리·범위 8명 (GPT 그림, 4칸 거리: 하늘로 쏘아 올려 몹 무리 위에 떨어져 터짐)
const LONG_UIDS=[431,432,433,434,435,436,437,438];
["폭죽 꼬마","산성 벌레 포수","술통 포수","눈보라 기상학자","로켓 강습병","비전 포격 골렘","망령 리치","별의 용술사"].forEach((n,g)=>TOWERS.push({uid:431+g,name:n,grade:g,weapon:"LongArea_"+g,dmg:50,bonus:8,cd:24,range:256,splash:[16,32,48],exp:"Normal",dtype:"Normal",factor:1,noRescale:true}));
["대롱 정찰꼬마","요요 소년","리볼버 총잡이","쿠나이 무녀","장풍 격투가","영자 궁수","사슬 술사","구슬 수도승"].forEach((n,g)=>TOWERS.push({uid:421+g,name:n,grade:g,weapon:"MidOne_"+g,dmg:50,bonus:8,cd:24,range:128,splash:[0,0,0],exp:"Normal",dtype:"Normal",factor:1,noRescale:true}));
for(const[u,g,w,cd,sp]of[[78,2,"Energy_Gun",14,0],[46,2,"Gas",20,1],[8,2,"Bow",18,0],[2,2,"Iron_Ball",30,1],[38,3,"Blowdart",10,0],[62,3,"Acid",20,1],[53,3,"Harpoon",24,0],[81,3,"Bomb",34,1],[55,3,"Shadow_Spin",22,1]]){
  const t=TOWERS.find(o=>o.uid===u);Object.assign(t,{grade:g,weapon:w,cd,splash:sp?[16,32,48]:[0,0,0],noRescale:true,factor:1,exp:"Normal",dtype:"Normal"});delete t.shots}
const ROLE={441:"Sniper",442:"Sniper",443:"Sniper",444:"Sniper",445:"Sniper",446:"Sniper",447:"Sniper",448:"Sniper",431:"Sniper",432:"Sniper",433:"Sniper",434:"Sniper",435:"Sniper",436:"Sniper",437:"Sniper",438:"Sniper",421:"Shot",422:"Shot",423:"Shot",424:"Shot",425:"Shot",426:"Shot",427:"Shot",428:"Shot",411:"Shot",412:"Shot",413:"Shot",414:"Shot",415:"Shot",416:"Shot",417:"Shot",418:"Shot",401:"Melee",402:"Melee",403:"Melee",404:"Melee",405:"Melee",406:"Melee",407:"Melee",408:"Melee",211:"Melee",212:"Melee",213:"Melee",55:"Melee",78:"Shot",46:"Shot",38:"Shot",62:"Shot",8:"Sniper",2:"Sniper",53:"Sniper",81:"Sniper",305:"Melee",306:"Sniper",301:"Shot",302:"Sniper",303:"Shot",304:"Melee",204:"Melee",39:"Melee",61:"Melee",68:"Melee",104:"Melee",10:"Melee",54:"Melee",205:"Melee",51:"Melee",103:"Melee",
  70:"Shot",43:"Shot",202:"Shot",32:"Shot",3:"Shot",52:"Shot",20:"Shot",58:"Shot",19:"Shot",79:"Shot",
  0:"Sniper",66:"Sniper",1:"Sniper",30:"Sniper",21:"Sniper",71:"Sniper",44:"Sniper",76:"Sniper",99:"Sniper",100:"Sniper"};
const TIER={441:4,442:4,443:4,444:4,445:4,446:4,447:4,448:4,431:4,432:4,433:4,434:4,435:4,436:4,437:4,438:4,401:1,402:1,403:1,404:1,405:1,406:1,407:1,408:1,211:1,212:1,213:1,55:1,8:4,2:4,53:4,81:4,305:1,306:4,301:3,302:4,303:3,304:1,204:1,39:1,61:1,68:1,104:1,10:1,54:1,205:1,51:1,103:1, 70:2,43:2,202:3,32:2,3:3,52:2,20:3,58:3,19:3,79:3,
  0:4,66:4,1:4,30:4,21:4,71:4,44:4,76:4,99:4,100:4};
// roster: only redrawn (GPT) characters are in the game; add the uid here when new art arrives
const ROSTER=new Set([204,61,211,213,104,54,51,305,...AREA_READY,...MID_UIDS,...MID1_UIDS,...LONG_UIDS,...SNIPE_UIDS]);
TOWERS.forEach(t=>{t.off=!ROLE[t.uid]||!ROSTER.has(t.uid);
  if(t.uid===39)t.splash=[16,32,48];   // greatsword sweeps around the target
  if(t.uid===68)t.splash=[20,40,60];   // hammer shockwave
  if(t.uid===66)t.splash=[8,16,28];    // wooden cannon
  if(t.uid===71)t.splash=[10,25,40];   // siege cannon
  if(t.uid===76)t.splash=[10,25,40];   // missiles
  if(t.uid===100)t.splash=[15,35,55]});// giant cannon
const pick=a=>a[Math.floor(Math.random()*a.length)];
const NEW_NAME={ /* 12-01: hero names, not descriptions */
  204:"타오",61:"무진",211:"스콜라",213:"펜리크",104:"코그",54:"볼트렌",51:"바엘",305:"이현", /* 근거리 지정 */
  401:"짚새",402:"두만",403:"하콘",404:"모스록",405:"유키바",406:"카게로",407:"그란트",408:"베르칸", /* 근거리 범위 */
  421:"토토",422:"니코",423:"레드",424:"사요",425:"류온",426:"엘린",427:"카르타",428:"현오", /* 중거리 지정 */
  411:"피피",412:"붐보",413:"지크",414:"버크",415:"루미",416:"이그나",417:"아케",418:"우르젬", /* 중거리 범위 */
  441:"나루",442:"케스트",443:"브론",444:"시린",445:"카엘",446:"에코라",447:"손",448:"메리디안", /* 원거리 지정 */
  431:"포포",432:"비츠",433:"브루노",434:"프로스카",435:"렉스",436:"아르콘",437:"모르비스",438:"세레스"}; /* 원거리 범위 */ // redrawn characters
TOWERS.forEach((t,i)=>{t.i=i;t.head=HEAD[t.name]||"rifle";t.hue=(i*47+20)%360;t.name=NEW_NAME[t.uid]||(t.uid===79?"화염 군주":t.uid===44?"철갑탄 명사수":RENAME[t.uid]||t.name).replace("대검타워","대검 타워");t.short=t.name.replace(" 타워","").replace("타워","")});
// ---------- range in whole cells (square, like the board) ----------
// a character hits monsters inside the (2N+1)x(2N+1) cell square around it.
// tiers follow the weapon: melee 1, short (pistol/throw/flame) 2, rifle/bow 3, sniper/artillery 4.
// attack speed is rescaled so each character's best slots deal the same total as with its original circular range
// (speed, not damage, so armor still works like the original).
// weapon-fit pass: reach follows the weapon in the picture.
// throw/spray = 2, mortar & siege cannon = 4 (long indirect/heavy guns), mages that cast at a spot = 3+
const RANGE_OVERRIDE={2:2,46:2,10:2,32:2,62:2,30:4,71:4,81:3,67:3,79:3};
// missiles explode: give the missile captain a small blast (it was single-target)
const MELEE_UIDS=new Set([401,402,403,404,405,406,407,408,211,212,213,55,204,39,61,68,104,10,54,205,51,103]);
function tierOf(t){if(ROLE[t.uid]==="Shot")return 2; // every 사격 character reaches 2 cells
  if(TIER[t.uid])return TIER[t.uid];if(MELEE_UIDS.has(t.uid))return 1;if(RANGE_OVERRIDE[t.uid])return RANGE_OVERRIDE[t.uid];return t.range<=128?2:t.range<=192?3:4}
function inSquare(N,dx,dy,pad){const h=(N+.5)*CELL+(pad||0);return Math.abs(dx)<=h&&Math.abs(dy)<=h}
(function rescale(){
  const pts=[];for(let d=0;d<PATHLEN;d+=4)pts.push(pathAt(d));
  const top8=f=>{const v=SLOTS.map(sl=>pts.reduce((a,p)=>a+(f(p[0]-sl.x,p[1]-sl.y)?1:0),0)).sort((a,b)=>b-a);return v.slice(0,8).reduce((a,b)=>a+b,0)||1};
  const sq={};for(let N=1;N<=4;N++)sq[N]=top8((dx,dy)=>inSquare(N,dx,dy));
  const circ={};
  TOWERS.forEach(t=>{const N=tierOf(t);if(t.noRescale){t.rt=N;t.range=(N+.5)*CELL-16;t.upg=ROLE[t.uid]||"Shot";return}const r=t.range+24;const c=circ[r]||(circ[r]=top8((dx,dy)=>dx*dx+dy*dy<=r*r));
    const m=c/sq[N];t.rt=N;t.melee=N===1&&MELEE_UIDS.has(t.uid);t.cd=Math.max(4,Math.round(t.cd/m));t.range=(N+.5)*CELL-16;
    t.upg=ROLE[t.uid]||"Shot"});
})();
// tempo fixes (same damage per second, different rhythm): x<1 = faster & lighter hits, x>1 = slower & heavier
// gatling/minigun spin fast, shuriken & bow fire quicker, the spiked flail and the giant cannon hit slow and hard
const TEMPO={20:.5,19:.5,43:.5,8:.6,104:2,100:3,30:.7,71:.6,67:.7}; // mortar/siege/storm got slow from their longer reach
TOWERS.forEach(t=>{const f=TEMPO[t.uid];if(!f)return;t.cd=Math.max(3,Math.round(t.cd*f));t.dmg=Math.round(t.dmg*f);t.bonus=Math.round(t.bonus*f)});
// role balance (tuned with bench2: real waves, base board leaking ~50%, value = leaked HP removed by one more character).
// goal: the five roles of a grade are about equal, and each grade is about twice the one below.
var TUNE={0:2.5,66:1.2,30:4.5,1:1.3,202:.9,61:.85,3:2.6,21:1.7,10:1.7,104:1.17,52:.8,20:1.8,44:1.6,58:.6,82:12.5,99:8,79:1.1,51:.9};
TOWERS.forEach(t=>{const f=TUNE[t.uid];if(!f)return;t.dmg=Math.round(t.dmg*f);t.bonus=Math.round(t.bonus*f)});
// v6 roster pass (bench2, 6 characters per grade)
var TUNE2={39:.75,204:.8,43:1.35,0:1.15,66:2.5, 61:.8,68:.65,32:2.8,1:1.1,30:1.35, 104:.85,10:.5,3:1.15,52:1.7,21:1.1,71:3.5,
  54:.9,205:1.7,58:.9,76:3.5, 51:.92,103:.8,19:2.2,100:1.8};
TOWERS.forEach(t=>{const f=TUNE2[t.uid];if(!f)return;t.dmg=Math.round(t.dmg*f);t.bonus=Math.round(t.bonus*f)});
// ---------- damage rule: DPS (damage x attack speed) is set by grade x role. closer = stronger ----------
// singles: 근접 1.0, 사격 0.8, 저격 0.62 / area: 근접 0.7, 사격 0.55, 저격 0.45 (area hits several, so lower per hit)
// grade base = 근접 지정 DPS at upgrade level 3; each grade ~2.4x the one below, god ~3x legend
const LV_R=4.6,LV_A=1,DPS_BASE=Array.from({length:10},(_,g)=>Math.round(100*Math.pow(4.4,LV_A)*Math.pow(LV_R,g-LV_A))); // xLV_R per level: one merged hero beats FOUR of the level below
const DPS_ROLE={Melee:[1,.84],Shot:[.8,.55],Sniper:[.62,.45]};
const AREA_SPLASH={Melee:[40,72,104],Shot:[32,60,88],Sniper:[32,60,88]};
const AREA_HIT={Melee:2.1,Shot:1.73,Sniper:1.73};
let SPL_K=.07,HIT_K=.05; /* 12-02: area heroes spread wider every level (radius x(1+SPL_K*grade)) and each hit is lighter (x1/(1+HIT_K*grade)) */ // the wider blast hits ~2x more monsters, so each hit is lighter (area total ~10% up) // wide enough that a blast usually catches several monsters
// attack interval (ticks, 24 = 1s) of the redrawn heroes, set so the swing is readable; DPS is fixed by DPS_BASE below
const HERO_CD={441:18,442:22,443:22,444:20,445:22,446:22,447:24,448:24,431:26,432:26,433:30,434:28,435:28,436:28,437:32,438:32,421:14,422:16,423:12,424:14,425:20,426:16,427:18,428:20,411:20,412:24,413:26,414:22,415:20,416:22,417:28,418:30,204:18,61:9,211:14,213:11,104:24,54:10,51:26,305:15,401:24,402:22,403:26,404:31,405:24,406:22,407:36,408:29};for(const t of TOWERS)if(HERO_CD[t.uid])t.cd=HERO_CD[t.uid];
TOWERS.forEach(t=>{if(t.off||!ROLE[t.uid])return;
  const area=t.splash[2]>0||t.weapon.startsWith("Glave")||t.weapon==="Subterranean_Spines";t.area=area;
  if(area&&t.splash[2]>0)t.splash=AREA_SPLASH[ROLE[t.uid]].map(v=>Math.round(v*(1+SPL_K*t.grade)));
  const want=DPS_BASE[t.grade]*DPS_ROLE[ROLE[t.uid]][area?1:0]/(area&&t.splash[2]>0&&t.weapon!=="Subterranean_Spines"?AREA_HIT[ROLE[t.uid]]*(1+HIT_K*t.grade):1);
  const per=(t.factor||1)*(t.shots||1)/(t.cd/24);   // DPS per point of (dmg + 3 bonus)
  const hit=want/per;const share=t.bonus/(t.dmg+3*t.bonus||1)||.12;
  t.bonus=Math.max(0,Math.round(hit*share));t.dmg=Math.max(1,Math.round(hit-3*t.bonus))});
// area attacks hit at most this many enemies (closest to the impact first), so the card can say "N명"
// v7 per-hero pass (bench3: real waves, each hero added to a board that leaks half) - pull outliers to their grade median
// the 8 redrawn 근거리 heroes are exactly on the grade curve (two merged into one is always stronger: x2.2~3 per level)
const HERO_K={44:1.12,202:.76,1:.88,3:.79,52:1.19,58:.8,20:.88,79:.87,303:.81,301:.85};
TOWERS.forEach(t=>{const f=HERO_K[t.uid];if(!f)return;t.dmg=Math.max(1,Math.round(t.dmg*f));t.bonus=Math.round(t.bonus*f)});
const MAX_HIT=[4,5,6,7,8,9,10,12,13,14];
TOWERS.forEach(t=>{t.maxHit=t.area?MAX_HIT[t.grade]:1});{const w=TOWERS.find(t=>t.uid===406);if(w)w.maxHit=3;const sl=TOWERS.find(t=>t.uid===411);if(sl)sl.maxHit=3} // wind mage throws exactly three swords
{const t=TOWERS.find(t=>t.uid===403);if(t){t.dmg=Math.round(t.dmg*.82);t.bonus=Math.round(t.bonus*.82)}} // axeman measured 1.62x its 지정 pair on normal waves (others ~1.3x)
const MID_K=.7;for(const t of TOWERS)if(MID_UIDS.includes(t.uid)||MID1_UIDS.includes(t.uid)){t.dmg=Math.max(1,Math.round(t.dmg*MID_K));t.bonus=Math.round(t.bonus*MID_K)} // 중거리 can stand on many more cells than 근거리 (which must hug the road), so it hits a little lighter
const AREA_MOB_K=1.1,SINGLE_BOSS_K=1.2;let BOSS_HPK=1.6; /* 12-11 사용자: 보스가 주변 웨이브보다 쉬움 → 1~40웨이브 보스 체력 배율 */
let FAM_K={401:.78,402:.78,403:.78,404:.78,405:.78,406:.78,407:.78,408:.78,421:1.35,422:1.2,423:1.2,424:1.2,425:1.2,426:1.2,427:1.2,428:1.2,411:1.4,412:1,413:1,414:1,415:1,416:1,417:1,418:1,441:.68,442:.68,443:.68,444:.68,445:.68,446:.68,447:.68,448:.68,431:.52,432:.52,433:.52,434:.52,435:.52,436:.52,437:.52,438:.52}; // 12-01 family balance from real damage dealt per hero-wave (40 bot games): 원거리 hit 1.4~2.2× 근거리 지정 because 4 cells cover the whole road, so it is cut most; 근거리 지정 = 1
for(const t of TOWERS){const k=FAM_K[t.uid];if(k){t.dmg=Math.max(1,Math.round(t.dmg*k));t.bonus=Math.round(t.bonus*k)}}
/* 12-02 family pass 2 (one-family bot games, enemy HP x2.2 so no wave wall hides the gap): area was ~3-4 waves ahead of single, 원거리 범위 most */
const FAM_K2={Melee_s:1.08,Melee_a:.86,Shot_s:1.08,Shot_a:.94,Sniper_s:1.04,Sniper_a:.74};for(const t of TOWERS){const k=FAM_K2[ROLE[t.uid]+"_"+(t.area?"a":"s")];if(k&&ROSTER.has(t.uid)){t.dmg=Math.max(1,Math.round(t.dmg*k));t.bonus=Math.round(t.bonus*k)}}
const BAL2={401:1.12,402:1.07,403:1.15,404:.865,405:.93,406:1.15,407:.87,411:1.2,415:.88,416:.81,417:.87,418:.93};TOWERS.forEach(t=>{const f=BAL2[t.uid];if(!f)return;t.dmg=Math.max(1,Math.round(t.dmg*f));t.bonus=Math.round(t.bonus*f)}); // 11-30 bot pass: each family (근접 범위 / 중거리 범위) kept at the same ratio to its level's 지정 hero (normal waves ±8%)
/* 12-02: 408 no longer special — every area hero now widens with level */ // sun hammer: wider slam (about 5 monsters instead of 3), each hit 60% so the total stays the same
const liveKey=k=>TOWERS.some(t=>!t.off&&(t.upg===k||typeKey(t)===k)); // a line / attack type that has at least one character
const byGrade=g=>TOWERS.filter(t=>t.grade===g&&!t.off);
const UID=uid=>TOWERS.findIndex(t=>t.uid===uid);

// ---------- state ----------
let S;
function fresh(diff){
  SLOTS.forEach(s=>s.tower=null);
  return {diff,ore:300,gas:0,lotTk:1, /* 12-09 사용자: 돌림판 티켓 1장 들고 시작 */gSlow:0,life:30,kills:0,frame:0,wi:0,phase:"prep",cd:Math.round(50*24*PREP_K),spawnLeft:0,spawnT:0,
    upg:{...Object.fromEntries(UPGS.map(u=>[u[0],3])),Single:0,Area:0},towers:[],mons:[],fx:[],proj:[],picks:[],
    tok:{boss:0,rare:0,unique:0,epic:0},mis:[0,0,0],ach:{},sel:null,over:false,nextId:1,aug:[],augPending:false,augOffer:null,shops:SHOP_TEST?{recruit:true,effect:true,forge:true,goldcasino:true,diacasino:true}:{}};
}
let speed=2,paused=false,running=false;

// ---------- helpers ----------
const $=id=>document.getElementById(id);
let lastToast="",lastToastT=0;function toast(msg,cls){const now=Date.now();if(msg===lastToast&&now-lastToastT<2500)return;const T=$("toast");if([...T.children].some(c=>c.textContent===msg))return; /* 12-02: the same message never stacks twice (A,B,A used to) */lastToast=msg;lastToastT=now;const p=document.createElement("p");p.textContent=msg;if(cls)p.className=cls;T.appendChild(p);while(T.children.length>3)T.firstChild.remove();setTimeout(()=>p.remove(),2500)}
function log(msg,cls){if(cls==="good"||cls==="warn")toast(msg,cls);const p=document.createElement("p");p.textContent=msg;if(cls)p.className=cls;const L=$("log");L.appendChild(p);while(L.children.length>80)L.firstChild.remove();L.scrollTop=L.scrollHeight}
let bannerT=0;function banner(t,col){const b=$("banner");let img="",txt=t;const mg=/^LV8 등장 · (.+)/.exec(t),mw=/WAVE (\d+)/.exec(t),mc=/(\d+)라운드 클리어/.exec(t);
  if(mg){img="god";txt=mg[1]}else if(mw){img=/BOSS/.test(t)?"boss":/HELL/.test(t)?"hell":"wave";txt=(img==="boss"?"BOSS ":img==="hell"?"HELL ":"WAVE ")+mw[1]} /* 12-02: blank ribbons (forest ⑩), the whole label is drawn on the ribbon */else if(mc){img="clear";txt=mc[1]+"라운드 클리어"}
  b.innerHTML=(img?`<img alt="" src="ui/banners/banner_${img}.png">`:"")+`<span></span>`;b.querySelector("span").textContent=txt;b.classList.toggle("img",!!img);b.style.color=col||"var(--fg)";b.classList.add("show");clearTimeout(bannerT);bannerT=setTimeout(()=>b.classList.remove("show"),1800)}
function fmt(n){n=Math.round(n);return n>=1e6?(n/1e6).toFixed(2)+"M":n>=1e4?(n/1e3).toFixed(1)+"k":String(n)}
function lvl(t){return S.upg[t.upg]??0}
// one hit: the base (line level 3) grows +10% per line level and +7% per attack-type level
const typeKey=t=>t.area?"Area":"Single";
function upgMul(t){if(!S)return 1;return (1+UPG_LINE_K*(lvl(t)-3))*(1+UPG_TYPE_K*(S.upg[typeKey(t)]||0))}
function hitDmg(t){return (t.dmg+3*t.bonus)*upgMul(t)}
// HP multiplier curve: [wave index (0-based), multiplier], linear in between
// tuned with 16-seed bot runs to the target play time at x3 speed: usual run ~5 min, lucky/strong run ~15 min.
// the 28-slot board can't grow as strong as the original's, so later waves are scaled down hard.
var HPC=[[0,.6],[10,1.8],[16,1.5],[20,1],[30,.9],[39,1]];
const PREP_K=0.4; // shorter breaks between waves (time only; combat unchanged)
const ease=i=>{for(let k=1;k<HPC.length;k++)if(i<=HPC[k][0]){const[a,x]=HPC[k-1],[b,y]=HPC[k];return x+(y-x)*(i-a)/(b-a)}return HPC[HPC.length-1][1]};
// smooth difficulty: each normal wave's effective HP (HP x speed) follows one curve, so no wave is a sudden wall.
// faster monsters get less HP; armor creeps up from wave 21 instead of jumping at 31
const SMOOTH=[[1,55],[5,620],[9,3200],[14,10500],[19,21000],[24,35000],[29,54000],[34,82000],[39,125000]];
function smoothE(w){for(let k=1;k<SMOOTH.length;k++)if(w<=SMOOTH[k][0]){const[a,x]=SMOOTH[k-1],[b,y]=SMOOTH[k];return x*Math.pow(y/x,(w-a)/(b-a))}return SMOOTH[SMOOTH.length-1][1]}
WAVES.forEach((w,i)=>{if(!w.boss)w.ar=i<20?0:Math.round((i-19)*5.5)});
let HP_A=1.3,HP_G=1.04,HP_EARLY=5,HP_EARLY_W=1.5; /* HPW below already folds these in (it was measured on top of them) */ // 12-01 difficulty: slower, tougher monsters (more hits = more impact), getting steeper wave by wave
let HPW=[0.414,0.765,1.478,1.485,1.683,1.87,2.297,1.896,1.709,9.052,2.1,1.704,1.932,2.088,1.979,1.511,2.304,2.328,2.349,4.301,2.561,2.67,2.779,2.891,3.049,3.215,3.388,3.564,3.748,5.088,4.163,4.382,4.5,4.618,4.736,4.858,4.984,5.112,5.242,2.164,2.514,2.483,2.895,3.094,3.606,4.261,4.265,4.005,4.194,5.104,4.983,5.429,5.919,6.452,7.033,7.666,8.355,9.108,9.928,12.084]; /* 12-09c 사용자: J커브 없이 계속 긴장 — 12~32웨이브에 걸쳐 체력 ×2까지 서서히(사용자식 봇 압박 .2→.3~.5 유지) */ /* 12-09b 사용자: 운 좋으면 쉽고 운 나쁘면 어렵게 — 17~40웨이브 계단(21·31 급등) 펴서 일정 +16%/웨이브, 이후 J커브 */ /* 12-09 (user: 중반 너무 쉬움): waves 21-39 x(1→1.3 ramp), 39+ x1.3 (tail follows wave 39) */ /* 12-08 (user: 초반 너무 어려움): waves 1-22 x(.6→1 ramp), 11-19 extra x.85 — bot p75 1-20 now .03→.43 (was .44~.87 spikes at 7·11-18) */ /* 12-02: re-tuned by tools/curve_bot.py+curve_tune.py so the bot's pressure (p75 of how far monsters get) climbs evenly 0.18→0.62 over waves 1-40 — removes the wall at 21, the spikes at 5/29/32 and the wave-40 boss wall */ /* 12-01: per-wave HP shaping, no J-curve: wave HP × this so (wave HP×speed) ÷ (median best-play board power) rises evenly — normal 75+1.6/wave, boss 4+0.8×wave; then 12-01 2nd pass on 40+20 bot games: waves 1-10 ×1.4~1.6 (were trivial), 11-14 ×1.35, boss 30 ×.7, after 40 +9%/wave, all ×.85 after the family cut; 3rd pass (wave trials): each saved bot board replays the next wave alone and the largest HP with no life lost is found — wave 1 = the weakest three LV1 heroes (3× 원거리 범위) just clear it (×.82), wave 1 ×.74 overall, waves 2-15 = 10th-percentile board ×.74, 16-27 = 25th-percentile ×.7 (tighter made 12% of runs die before wave 10); 4th pass after shop odds 9%/5% and a bot that only forges safe levels (LV1~3): waves 13-20 ×1.2, 21+ ×2.4. measured with the bot board power per wave (16 games) */
/* 12-03 (user: 50~60부터 복리가 너무 커서 못 따라잡음): waves 41+ grow by an absolute step instead of a percentage.
   effective HP (HP x speed) = wave-39 level + sum of steps; each step = END_D of the wave-39 level and itself grows only END_R per wave.
   (old: x1.1 x1.04 x HPW tail = ~19%/wave, while a board only gets ~4%/wave stronger by then) */
let END_D=.08,END_R=1.08, /* 12-09c: END_D=END_R-1 → 41웨이브부터 매 웨이브 +8% 일정(가팔라지지 않음) */END_BOSS=5.5,END_E0=0; /* bot 24 games: deaths 41~95 (8%·3% → half the bots hit 170~250; 15%·6% → 50~80, less spread) */
function endE(i){if(!END_E0)END_E0=waveHP(38,WAVES[38])*WAVES[38].spd/4.5;let e=END_E0;for(let j=39;j<=i;j++)e+=END_E0*END_D*Math.pow(END_R,j-39);return e}
function waveHP(i,def){if(i>=WAVES.length)return Math.round(endE(i)*4.5/def.spd*(def.boss?END_BOSS:1));const k=HP_A*Math.pow(HP_G,i)*(HPW.length?HPW[Math.min(i,HPW.length-1)]:1)*(def.boss?(i<30?.75*BOSS_HPK:1):1)*(1+(HP_EARLY-1)*Math.exp(-i/HP_EARLY_W));/* early bosses a little softer: one bad board should not end at wave 10 */if(!def.boss&&i<WAVES.length)return Math.round(smoothE(i+1)*4.5/def.spd*k);let hp=def.hp;if(i>=30&&i<=38)hp+=(i-30)*4000;return Math.round(hp*ease(i)*k)}
function monR(m){return [0,8,12,16][m.size]||10}

// ---------- waves ----------
// ---------- endless mode: after the 40 original waves, new waves keep coming and grow ~12%/wave ----------
// normal waves reuse the wave 21~29 monsters; every 10th wave is a big boss (gives the boss reward)
const ENDLESS_WAVE=200; // shown as the goal; the wave numbers after it have no end
const ENDLESS_POOL=[20,21,22,23,24,25,26,27,28];
// waves 41~100: six new maps, each with its own monsters and a boss on the 10th wave; after 100 the six maps repeat
/* 12-07 GPT 완성본 7맵(시골~공룡시대, 41~180웨이브): 맵마다 20웨이브 순서(보스 10·20번째). 화성·우주도 12-07 추가 */
const MAP_SEQ={"2": ["v1_rooster", "v2_scarecrow", "v3_goat", "v4_crow", "v5_pumpkin", "v6_beetle", "v1_rooster", "v2_scarecrow", "v7_dog", "vb1_scarecrow_king", "v3_goat", "v8_hog", "v4_crow", "v7_dog", "v5_pumpkin", "v9_haygolem", "v6_beetle", "v10_bull", "v2_scarecrow", "vb2_harvest_colossus"], "3": ["u1_raccoon", "u2_pigeon", "u3_trashcan", "u4_rat", "u5_scooter", "u6_signal", "u1_raccoon", "u2_pigeon", "u7_wrenchbot", "ub1_mega_factory", "u3_trashcan", "u8_sweeper", "u4_rat", "u7_wrenchbot", "u5_scooter", "u9_scrapgolem", "u6_signal", "u10_roadbot", "u2_pigeon", "ub2_demolisher"], "4": ["s1_crab", "s2_jelly", "s3_puffer", "s4_seahorse", "s5_starfish", "s6_eel", "s1_crab", "s2_jelly", "s7_urchin", "sb1_kraken", "s3_puffer", "s8_turtle", "s4_seahorse", "s7_urchin", "s5_starfish", "s9_lobster", "s6_eel", "s10_shark", "s2_jelly", "sb2_leviathan"], "5": ["w1_penguin", "w2_fox", "w3_snowman", "w4_owl", "w5_seal", "w6_sprite", "w1_penguin", "w2_fox", "w7_hare", "wb1_ice_titan", "w3_snowman", "w8_walrus", "w4_owl", "w7_hare", "w5_seal", "w9_mammoth", "w6_sprite", "w10_yeti", "w2_fox", "wb2_frost_dragon"], "6": ["d1_scorpion", "d2_lizard", "d3_mummy", "d4_scarab", "d5_vulture", "d6_cobra", "d1_scorpion", "d2_lizard", "d7_cactus", "db1_sphinx", "d3_mummy", "d8_djinn", "d4_scarab", "d7_cactus", "d5_vulture", "d9_camel", "d6_cobra", "d10_sandworm", "d2_lizard", "db2_anubis"], "7": ["l1_imp", "l2_salamander", "l3_magma_slime", "l4_emberbat", "l5_ashspider", "l6_fireegg", "l1_imp", "l2_salamander", "l7_obsidiancrab", "lb1_hell_carrier", "l3_magma_slime", "l8_cinderhound", "l4_emberbat", "l7_obsidiancrab", "l5_ashspider", "l9_furnacebeast", "l6_fireegg", "l10_lava_golem", "l2_salamander", "lb2_caldera_dragon"], "8": ["r1_raptor", "r2_pachy", "r3_ankylo", "r4_ptero", "r5_compsognathus", "r6_eggling", "r1_raptor", "r2_pachy", "r7_dragonfly", "rb1_trex", "r3_ankylo", "r8_stego", "r4_ptero", "r7_dragonfly", "r5_compsognathus", "r9_spino", "r6_eggling", "r10_trike", "r2_pachy", "rb2_ancient_dragon"], "9": ["a1_hopper", "a2_sailflea", "a3_seedscout", "a4_lensdrone", "a5_dishesnail", "a6_bellspore", "a1_hopper", "a2_sailflea", "a7_surveyspider", "ab1_dishcarrier", "a3_seedscout", "a8_crystalarmadillo", "a4_lensdrone", "a7_surveyspider", "a5_dishesnail", "a9_rollbot", "a6_bellspore", "a10_strider", "a2_sailflea", "ab2_terraform"], "10": ["o1_comet", "o2_starjelly", "o3_astronaut", "o4_prismmoth", "o5_starcrawler", "o6_corsair", "o1_comet", "o2_starjelly", "o7_eyesat", "ob1_eclipse", "o3_astronaut", "o8_meteorbeast", "o4_prismmoth", "o7_eyesat", "o5_starcrawler", "o9_gravshell", "o6_corsair", "o10_voidbeast", "o2_starjelly", "ob2_sunsovereign"]};
const SIZE_SPD=[0,5,4.3,3.4];
function waveDef(i){
  if(i<WAVES.length)return WAVES[i];
  S.gen=S.gen||{};if(S.gen[i])return S.gen[i];
  const n=i-WAVES.length,boss=(i+1)%10===0,m=(Math.floor(i/10)-4)%6,j=i%10,base=WAVES[ENDLESS_POOL[n%ENDLESS_POOL.length]];
  const spr=MAP_SEQ[themeOf(i)][i%20], /* 12-07: 41~220 맵마다 GPT 몹 20웨이브 순서, 221~는 우주 순서 반복 */size=boss?3:MON_SIZE[spr]||2,spd=boss?2:SIZE_SPD[size];
  const d=Object.assign({},base,{idx:i,boss:boss?1:0,name:(boss?"보스 · ":"")+MON_TITLE[spr],
    hp:Math.round(125000*Math.pow(1.1,n+1)*4.5/spd*(boss?12:1)),ar:Math.min(250,110+3*n),sh:0,size,spd,spr});
  return S.gen[i]=d}
function startWave(){
  const def=waveDef(S.wi);S.phase="wave";themeLoad(themeOf(S.wi+5));if(themeOf(S.wi)!==themeI)setTheme(themeOf(S.wi),true);sfx(def.boss?"boss":"wave");if(def.boss&&typeof bossVoice==="function")bossVoice(def.spr||WAVE_SPR[S.wi]);bgmMode(def.boss?"boss":"calm");
  S.spawnLeft=def.boss?1:30;S.spawnT=0;
  S.waveF0=S.frame;S.waveShield=M("leak_wave");if(typeof emgWaveStart==="function")emgWaveStart();S.freeSum=M("sum_free"); /* 12-02 items: per-wave counters */
  banner((def.boss===2?"HELL BOSS · ":def.boss?"BOSS · ":S.wi>=30&&S.wi<40?"HELL MODE · ":"")+"WAVE "+(S.wi+1),def.boss?"var(--life)":"var(--fg)");
  log("Wave "+(S.wi+1)+" · "+def.name+" (HP "+fmt(waveHP(S.wi,def))+(def.ar?", 방어 "+def.ar:"")+")","hi");
}
function spawn(def,hp,kind){monLoad(def&&def.spr);if(kind==="wave"&&typeof emgHpK==="function")hp*=emgHpK();if(kind!=="mission"&&typeof M==="function"){hp*=(1-M("hp_all"))*(def&&def.boss?1-M("hp_boss"):1)} /* 12-02 items */
  const p=pathAt(0);
  S.mons.push({id:S.nextId++,def,kind,hp,maxhp:hp,sh:def.sh,maxsh:def.sh,ar:def.ar,size:def.size,spd:def.spd,d:0,x:p[0],y:p[1],a:p[2],acid:0,acidT:0,hue:kind==="mission"?40:(S.wi*37)%360});{const ss=typeof M==="function"?M("start_slow"):0;if(ss&&S.frame-(S.waveF0||0)<72*ss){const mm=S.mons[S.mons.length-1];mm.slowT=72;mm.slowV=.3}}
}
const INTEREST_R=.05,INTEREST_MAX=200;const intRate=()=>Math.min(.25,INTEREST_R+M("int_rate")),intMax=()=>INTEREST_MAX+M("int_cap");const interestNow=()=>S?Math.min(intMax(),Math.floor(S.ore*intRate())):0;
document.addEventListener("click",e=>{if(e.target&&e.target.id==="sInt")toast(`이자: 웨이브가 끝날 때 가진 골드의 ${Math.round(intRate()*100)}%가 들어와요 (최대 ${intMax()})`)}); // 12-01: tap the interest chip for the rule
function endWave(){
  S.dmgPrev=S.dmgW||{};S.dmgW={};S.dmgPrevW=S.wi+1; /* 12-09 사용자: 업글 딜 = 지난 웨이브 딜 비율 */
  for(const tw of S.towers)tw.rage=0; /* 12-09 광전사: 웨이브마다 초기화 */
  const i=S.wi;let ore=250,cd=35;
  if(i===9){ore=450;cd=70}else if(i>=10&&i<=18)cd=40;else if(i===19){ore=450;cd=80}else if(i>=20&&i<=28)cd=45;else if(i===29)cd=100;else if(i>=30)cd=50;if(i>=40)cd=(i+1)%10===9?60:45;
  ore=Math.round(ore*(1+M("wave_gold_pct")))+M("wave_gold"); /* 12-02 items */
  let extra="";const it=interestNow();if(it>0){S.ore+=it;extra+=` · 이자 +${it}`;S.fx.push({k:"txt",t:`이자 +${it}`,x:COLS*WT/2,y:ROWS*WT*.42+WT*1.1,c:"#7dffa0",sc:"#0b3d1c",big:true,life:34,max:34});const ic=$("sInt");if(ic){ic.classList.remove("pop");void ic.offsetWidth;ic.classList.add("pop")}} /* 12-01 interest: 10% of the gold you hold at wave end, up to 200 */
  {const wd=M("wave_dia");if(wd){S.gas+=wd;extra+=` · 다이아 +${wd}`}}
  const gem=(i+1)%10===0?300:100;S.gas+=gem;extra=` · 보석 +${gem}`+extra;if((i+1)%5===0){S.lotTk=(S.lotTk||0)+1;extra+=" · 돌림판 티켓 +1";S.fx.push({k:"txt",t:"돌림판 티켓 +1",x:COLS*WT/2,y:ROWS*WT*.42+WT*2.2,c:"#ffcf4a",sc:"#5a3a00",big:true,life:40,max:40})} /* 12-09: roulette ticket every 5 waves */
  sfx("clear");bgmMode("calm");S.ore+=ore;S.fx.push({k:"txt",t:`+${ore} 골드`,x:COLS*WT/2,y:ROWS*WT*.42,c:"#ffd34f",sc:"#5a3a00",big:true,life:30,max:30});log("Wave "+(i+1)+" 종료 · 골드 +"+ore+extra+" · 준비 "+cd+"초"); /* 12-01: no toast at wave end (the +gold / +interest float on the board already) */
  if(typeof emgWaveEnd==="function")emgWaveEnd(i);
  S.wi++;S.phase="prep";S.cd=Math.round(cd*24*PREP_K);
  monPreload(S.wi);shopRoll();if(typeof emgPrep==="function")emgPrep();{S.shAcc=(S.shAcc||0)+M("shop_wave");while(S.shAcc>=1-1e-9){S.shAcc-=1;openRandomShop()}} // chance shops replace the fixed augment waves (특수효과 상점 = augments)
}
const LEAK_GOLD=100;
function leak(m){
  m.dead=true;
  let pen=1,msg="목숨이 하나 줄었습니다.";
  if(m.kind==="mission"){pen=10;msg="도전 미션 실패! 목숨 -10"}
  else if(m.def.boss){pen=Math.max(3,10-M("boss_leak"));msg=`보스를 놓쳤어요! 목숨 -${pen}`;if(S.bossTok>0){S.bossTok--;pen=0;msg="보스 방패! 목숨이 안 줄었어요"}} /* 12-02 items */
  else if(S.leakTok>0){S.leakTok--;pen=0;msg="액땜! 목숨이 안 줄었어요"}else if(S.waveShield>0){S.waveShield--;pen=0;msg="수호 결계! 목숨이 안 줄었어요"} // 12-01: every boss that reaches the heart costs 10 lives (was 15, and all lives for the wave-40 boss)
  S.life=Math.max(0,S.life-pen);S.goalFlash=14;log(msg,"warn");sfx("hurt");
  if(S.life<=0&&S.revive>0){S.revive--;S.life=20;banner("부활!","var(--ore)");log("부활! 목숨 20으로 다시 일어났어요","good")}
  if(S.life<=0){finish(false);return}
  if(pen>0&&typeof emgLeak==="function")emgLeak();
  if(m.def.boss&&typeof emgBossLeak==="function")emgBossLeak(m);
  if(pen>0){const g=LEAK_GOLD*pen;S.ore+=g;S.fx.push({k:"txt",t:`+${g}`,x:PADX*WT/2,y:WT*.9,c:"#ffd34f",sc:"#5a3a00",life:30,max:30});log(`하트 보상 +${g} 골드`,"good")} /* 12-02 (user): every heart lost pays 100 gold — a comeback boost after a close wave */
}
function kill(m){
  if(m.dead)return;m.dead=true;S.kills++;sfx("pop");augOnKill(m);
  if(m.def.spr&&MSPR[m.def.spr]&&MSPR[m.def.spr].death)S.fx.push({k:"mdie",spr:m.def.spr,x:m.x,y:m.y,fx:monFace(m),z:monR(m)*1.45*(MQ.matches?1.1:1)*(m.def.boss?1.6:1)*(m.kind==="mission"?1.4:1)*2.9*(m.def.boss?.78:1),life:8,max:8});
  else S.fx.push({k:"pop",x:m.x,y:m.y,r:monR(m)*1.6,c:`hsl(${m.hue} 80% 60%)`,life:12,max:12});
  if(m.gold&&typeof emgGoldKill==="function")emgGoldKill(m);if(m.def.boss&&typeof emgBossKill==="function"){if(emgBossKill(m))return}
  bossTail(m)}
function bossTail(m){ /* 12-11: 보스 증원이면 마지막 보스가 끝날 때 한 번만(kill 또는 emgBossLeak) */
  if(m.kind!=="mission"){const kg=M("kill_gold");if(kg){S.kgAcc=(S.kgAcc||0)+kg;const w=Math.floor(S.kgAcc+1e-9);if(w){S.ore+=w;S.kgAcc-=w}}if(m.def.boss){const bd=M("boss_dia");if(bd)S.gas+=bd;S.ore+=M("boss_gold");for(let k=0;k<M("shop_boss");k++)openRandomShop()}} /* 12-02 items */
  if(m.kind==="mission"){S.ore+=m.def.reward;log("도전 미션 클리어! 골드 +"+m.def.reward,"good");return}
  if(m.def.boss===1){S.tok.boss++;const r=(m.def.idx!=null?m.def.idx:WAVES.indexOf(m.def))+1;S.bossRound=r;if(r===ENDLESS_WAVE)banner("무한 모드 시작!","var(--ore)");if(r===ENDLESS_WAVE)log("200웨이브 클리어! 이제부터 끝없는 웨이브가 몰려와요","good");showReward()}
  if(m.def.boss===2){S.tok.boss++;S.bossRound=40;showReward()} // 12-01: the round-clear banner is now the title of the boss reward window (one UI, not two)
}
function finish(win){
  if(S.over)return;S.over=true;running=false;sfx(win?"victory":"over");S.sel=null;renderBubble();
  showResult();
  $("endTitle").textContent=win?"승리":"패배";$("endOv").style.backgroundImage=`url(ui/screens/bg_${win?"victory":"defeat"}.jpg)`;
  $("endText").textContent=win?`40라운드 클리어. ${S.kills}킬, 남은 목숨 ${S.life}.`:`Wave ${S.wi+1}에서 목숨을 모두 잃었습니다. ${S.kills}킬.`;
  $("endOv").hidden=false;
}

// ---------- combat ----------
function inRange(t,tw,m){return inSquare(rtOf(t)+(tw&&tw.rB||0),m.x-tw.x,m.y-tw.y,-CELL*.25)} // N칸 = N번째 칸의 3/4 지점까지(몹 중심 기준). 예전엔 칸 바깥 끝+몹 몸 반쪽까지라 한 칸 더 멀리 쳤다
const DNUM=["#ffffff","#ffffff","#ffffff","#e8eef7","#7fe3ff","#ffb35c","#ff6a6a","#ffe066"],BOOM=[null,null,null,null,"#8fe8ff","#ffb35c","#ff5a5a","#ffe9a0"];
const SPLASH_NUM="#d9a8ff"; // splash damage on the monsters around the main target
function dmgNum(x,y,d,g,spl){if(typeof DM!=="undefined"&&DM&&DM.nums===false)return;for(const f of S.fx)if(f.k==="txt"&&f.v!=null&&f.max-f.life<10&&Math.hypot(f.ox-x,f.oy-y)<10){f.v+=d;f.t=fmt(f.v);f.lv=Math.max(f.lv,g);return} /* 12-02: one number per monster per moment, not a pile */S.fx.push({k:"txt",t:fmt(d),v:d,ox:x,oy:y,x:x+(Math.random()-.5)*14,y:y-10,vx:(Math.random()-.5)*.4,c:spl?SPLASH_NUM:DNUM[g],sm:spl?1:0,sc:g>=4?"#2a0c00":"#1d1430",lv:g,life:16+g,max:16+g})} // damage number per strike; bigger and warmer at higher levels
const LVFX={a:[],i:[],p:null};function lvfxLoad(){if(LVFX.p)return;const L=s=>{const im=new Image();im.src=s;return im};for(let g=5;g<=9;g++){LVFX.i.push(L(`ui/lvfx/impact_lv${g}.webp`))}LVFX.p=L("ui/lvfx/particles.webp")} /* 12-03 (user: LV5+ only differ by the level label): shared level aura · rising particles · hit overlay, GPT group6 A */
const lvOk=im=>im&&im.complete&&im.naturalWidth;
function hitBoom(x,y,g){if(g>=4){lvfxLoad();S.fx.push({k:"boom",x,y,g,c:BOOM[g]||"#bff",life:9+g,max:9+g})}if(g>=6)S.shk=Math.max(S.shk||0,g===7?7:4)} // LV5+ shock ring, LV7-8 screen shake
/* 12-09 사용자: 디자인에 맞는 몇 명만 특수 효과(둔화·독·화상·저주·기절). 마크는 영웅 오른쪽 위 */
const HFX={417:{k:"poison",v:.25,f:48},416:{k:"burn",v:.3,f:48},407:{k:"burn",v:.25,f:48},405:{k:"slow",v:.2,f:48},447:{k:"slow",v:.15,f:48},437:{k:"curse",v:.1,f:72},54:{k:"stun",f:8,cd:96}};
const HFX_IC={slow:"status_slow",poison:"status_poison",burn:"status_burn",curse:"status_curse",stun:"status_stun"};
function hfxText(e){const s=(e.f/24).toFixed(e.f%24?1:0)+"초",p=v=>Math.round(v*100)+"%";return e.k==="slow"?`둔화: 맞은 적 ${p(e.v)} 느리게 ${s}`:e.k==="poison"?`독: ${s} 동안 피해 ${p(e.v)} 더`:e.k==="burn"?`화상: ${s} 동안 피해 ${p(e.v)} 더`:e.k==="curse"?`저주: 받는 피해 +${p(e.v)} ${s}`:`기절: ${s} 멈춤 (보스 제외)`}
function heroOnHit(m,v){const e=S.src&&HFX[S.src.uid];if(!e||m.dead)return;const boss=m.def.boss||m.kind==="mission";
  if(e.k==="slow"){const sv=boss?e.v*.5:e.v;if(!(m.slowT>0)||m.slowV<=sv){m.slowV=sv}m.slowT=Math.max(m.slowT||0,e.f)}
  else if(e.k==="poison"||e.k==="burn"){const pf=v*e.v/e.f;if(!(m.dotT>0)||pf>=m.dotV){m.dotV=pf;m.dotK=e.k}m.dotT=e.f}
  else if(e.k==="curse"){if(!(m.curseT>0)||(m.curseV||0)<=e.v)m.curseV=e.v;m.curseT=Math.max(m.curseT||0,e.f)}
  else if(e.k==="stun"&&!boss&&!(m.stunCd>S.frame)){m.stunT=e.f;m.stunCd=S.frame+e.cd}}
function damage(m,raw,dt){
  if(m.dead||raw<=0)return;
  let d=raw;
  if(m.sh>0){if(d<=m.sh){m.sh-=d;return}d-=m.sh;m.sh=0}
  const ar=dt==="Ignore_Armor"?0:m.ar-m.acid;
  let v=(d-ar)*(MULT[dt]||MULT.Normal)[m.size];
  if(v<0.5)v=0.5;
  if(m.curseT>0)v*=1+(m.curseV||.15); // venom witch curse (grows with magic upgrades)
  v=augDamage(m,v);
  if(S.src){const bossy=m.def.boss||m.kind==="mission";if(S.src.area){if(!bossy)v*=AREA_MOB_K}else if(bossy)v*=SINGLE_BOSS_K} /* 12-02: 범위 = 일반 몹에 소폭 우위, 지정 = 보스에 소폭 우위 */
  if(Math.random()<CRIT_P+(S.src&&has("snipe_range")&&ROLE[S.src.uid]==="Sniper"?.15:0)){v*=CRIT_X;critFx(m,v);S.crit=1;S.hitC=1}
  sfx(S.hitC?"crit":(m.def.boss||m.kind==="mission")?"bosshit":"hit"); /* 12-02 hit sounds */
  m.hitT=Math.max(m.hitT||0,4);S.hitV=(S.hitV||0)+v;if(S.hitL)S.hitL.push([m,v,S.hitC]);S.hitC=0;if(S.src){const dl=Math.min(v,Math.max(0,m.hp)),db=S.dmgBy||(S.dmgBy={}),r=ROLE[S.src.uid],ty=S.src.area?"Area":"Single";db[r]=(db[r]||0)+dl;db[ty]=(db[ty]||0)+dl;const dw=S.dmgW||(S.dmgW={});dw[r]=(dw[r]||0)+dl;dw[ty]=(dw[ty]||0)+dl} /* 12-02: damage dealt per family / attack type, shown in the upgrade sheet */m.hp-=v;augOnHit(m);heroOnHit(m,v);if(m.hp<=0)kill(m);else augAfterHit(m);
}
function splash(t,cx,cy,raw){
  const rk=(has("area_count")?1.3:1)*(S.splK||1),[si,sm,so]=t.splash.map(v=>v*rk);const hits=[];sfx("boom");
  for(const m of S.mons){if(m.dead||(S.splF&&!S.splF(m)))continue;const dd=Math.hypot(m.x-cx,m.y-cy)-monR(m)*.5;if(dd<=so)hits.push([dd,m])}
  hits.sort((a,b)=>a[0]-b[0]);
  for(const[dd,m]of hits.slice(0,mh(t))){const f=dd<=si?1:dd<=sm?.8:.6;damage(m,raw*f,t.dtype)}
}
function fire(tw,t,m,noFx){
  S.src=t;
  const raw=augFire(tw,t,m,hitDmg(t)*t.factor*(tw.bPow||1)*(S.dmK||1));const col=FXCOL[t.uid]||GCOL[t.grade];
  if(t.weapon==="Subterranean_Spines"){ // lurker line
    const ang=Math.atan2(m.y-tw.y,m.x-tw.x),L=(rtOf(t)+.7)*CELL,ex=tw.x+Math.cos(ang)*L,ey=tw.y+Math.sin(ang)*L;
    const hs=[];for(const o of S.mons){if(o.dead)continue;const dist=segDist(o.x,o.y,tw.x,tw.y,ex,ey);if(dist<=20+monR(o))hs.push(o)}
    hs.sort((a,b)=>Math.hypot(a.x-tw.x,a.y-tw.y)-Math.hypot(b.x-tw.x,b.y-tw.y));for(const o of hs.slice(0,mh(t)))damage(o,raw,t.dtype)
    if(noFx)ANIM.lineFx(tw,t,ex,ey);else S.fx.push({k:"spine",x:tw.x,y:tw.y,x2:ex,y2:ey,c:col,life:10,max:10});return;
  }
  if(t.weapon.startsWith("Glave_Wurm")){ // bounces 1, 1/3, 1/9
    let cur=m,prev=tw,f=1;const hit=new Set();
    for(let b=0;b<mh(t)&&cur;b++){damage(cur,raw*f,t.dtype);hit.add(cur);S.fx.push({k:"bolt",x:prev.x,y:prev.y,x2:cur.x,y2:cur.y,c:col,w:3,life:8,max:8});
      prev=cur;f/=3;let best=null,bd=96*96;for(const o of S.mons){if(o.dead||hit.has(o))continue;const q=(o.x-prev.x)**2+(o.y-prev.y)**2;if(q<bd){bd=q;best=o}}cur=best}
    return;
  }
  const shots=t.shots||1;
  if(t.splash[2]>0){splash(t,m.x,m.y,raw*shots);if(!noFx)S.fx.push({k:"ring",x:m.x,y:m.y,r:t.splash[2]||24,c:col,life:12,max:12})}
  else{for(let k=0;k<shots;k++)damage(m,raw,t.dtype)}
  if(t.exp==="Corrosive_Acid"&&!m.dead){m.acid=Math.min(9,m.acid+1);m.acidT=240}
  if(noFx)return;
  const style=t.head==="blade"||t.head==="crown"||t.head==="tentacle"?"slash":t.head==="hangar"?"swarm":t.weapon==="Yamato_Gun"||t.head==="laser"||t.head==="prism"?"beam":"bolt";
  S.fx.push({k:style,x:tw.x,y:tw.y,x2:m.x,y2:m.y,c:col,w:t.grade>=4?4:2.5,life:style==="beam"?10:7,max:style==="beam"?10:7});
}
function areaVis(t,tw,o,v,cr,g,prim){ // one monster hit by an area attack: pushed away from the hero, squashed, a mark on its body, its number
  const dx=o.x-tw.x,dy=o.y-tw.y,dd=Math.hypot(dx,dy)||1;o.kx=dx/dd;o.ky=dy/dd;o.hitT=7;o.stopT=3;const sp=SPR[t.uid]||{},bi=!prim&&sp.body2||sp.body;
  if(bi)S.fx.push({k:"body",im:bi,x:o.x,y:o.y,r:monR(o)*1.45*(MQ.matches?1.1:1),s:prim?1:.8,life:6,max:6});else S.fx.push({k:"ring",x:o.x,y:o.y,r:monR(o)*1.7,c:"#ffffff",life:9,max:9});
  if(!cr&&v>0)dmgNum(o.x,o.y,v,g,!prim)}
function segDist(px,py,ax,ay,bx,by){const vx=bx-ax,vy=by-ay,l=vx*vx+vy*vy;let f=((px-ax)*vx+(py-ay)*vy)/l;f=Math.max(0,Math.min(1,f));return Math.hypot(px-ax-vx*f,py-ay-vy*f)}

// aura buffs: every magic character's buff adds up (two apprentice mages = +24%), capped at +100% per kind;
// magic upgrades make each buff 5%/level stronger
function applyAuras(){
  S.gSlow=0;for(const tw of S.towers){tw.bSpd=1;tw.bPow=1}
  for(const a of S.towers){const t=TOWERS[a.type];if(!t.aura)continue;const k=1+.05*(lvl(t)-3);
    if(t.aura.slowAll)S.gSlow=Math.min(.5,S.gSlow+t.aura.slowAll*k);
    for(const b of S.towers){if(b===a||TOWERS[b.type].aura)continue;
      if(Math.max(Math.abs(b.x-a.x),Math.abs(b.y-a.y))>t.aura.r*CELL+1)continue;
      if(t.aura.spd)b.bSpd=Math.min(2,b.bSpd+t.aura.spd*k);if(t.aura.pow)b.bPow=Math.min(2,b.bPow+t.aura.pow*k)}}
  augAuras();
}
// 근거리: the enemy right in front (beside it, at the height of the weapon)
function crowdMob(tw,t,m){return leadMob(tw,t)||m;const R=t.splash[1]||24;let best=m,bs=-1;for(const o of S.mons){if(o.dead||!inRange(t,tw,o))continue;let s=0;for(const q of S.mons)if(!q.dead&&Math.hypot(q.x-o.x,q.y-o.y)<=R)s++;if(o===m)s+=.5;if(s>bs){bs=s;best=o}}return best} // area shots land on the monster with the most others around it (the middle of the group)
const REACH={};function reachPath(sl,N){const k=sl.x+","+sl.y+","+N;if(REACH[k]!=null)return REACH[k];let ok=false;for(const g of SEG){for(let d=0;d<=g.l&&!ok;d+=4){const f=d/g.l;if(inSquare(N,g.a[0]+(g.b[0]-g.a[0])*f-sl.x,g.a[1]+(g.b[1]-g.a[1])*f-sl.y,-CELL*.25))ok=true}if(ok)break}return REACH[k]=ok} // can a hero of range N on this slot hit anything on the monster path?
const DG_A=.45;function dgOf(tw,m){if(window.DM&&DM.on&&DM.dir)return DM.dir.dg; /* test page: direction fixed */const a=Math.atan2((m.y-tw.y)*TILT,Math.abs(m.x-tw.x)+1);return a<-DG_A?"up":a>DG_A?"down":null} // 12-01 one rule for every hero: the on-screen angle to the target; more than ~26° above/below the side line → the 45° up/down pose (1 right·1 down = down, 2 right·1 down = side)
function leadMob(tw,t){let m=null,bd=-1;for(const o of S.mons){if(o.dead||!inRange(t,tw,o))continue;if(o.d>bd){bd=o.d;m=o}}return m} // 12-02 targeting for every hero: in range, the monster closest to the goal (furthest along the road)
function nearMob(tw,t){return leadMob(tw,t)}
function frontMob(tw,t){return leadMob(tw,t);let m=null,bd=1e9;for(const o of S.mons){if(o.dead||!inRange(t,tw,o))continue;const q=Math.hypot(o.x-tw.x,o.y-tw.y)+((o.x-tw.x)*(tw.face||1)<-8?CELL*.15:0);if(q<bd){bd=q;m=o}}return m} // melee: hit the monster right next to it first (straight neighbour before the diagonal one)
function tick(){
  S.frame++;
  if(S.phase==="prep"){if(--S.cd<=0)startWave()}
  else if(S.phase==="wave"){
    if(S.spawnLeft>0){if(--S.spawnT<=0){const def=waveDef(S.wi);spawn(def,waveHP(S.wi,def),"wave");S.spawnLeft--;S.spawnT=24;if(S.emg&&typeof emgSpawned==="function")emgSpawned(def)}}
    else if(S.mons.length===0)endWave();
  }
  for(const m of S.mons){if(m.dead)continue;if(m.dotT>0){m.dotT--;m.hp-=m.dotV;if(m.hp<=0){S.src=null;kill(m);continue}}if(m.stunT>0){m.stunT--;continue}if(m.frozen>0){m.frozen--;continue}if(m.stopT>0){m.stopT--;if(m.hitT>0)m.hitT--;continue}m.d+=m.spd*SPEED_K*(m.slowT>0?1-m.slowV:1)*(1-S.gSlow)*(S.aug.includes("time_warp")?.65:1)*(1-M("slow_all"));if(m.slowT>0)m.slowT--;if(m.hitT>0&&--m.hitT===0)m.kx=m.ky=0;if(m.curseT>0)m.curseT--;if(m.acidT>0&&--m.acidT===0)m.acid=0;
    if(!m.ew&&m.d>=PATHLEN*.85){m.ew=1;sfx("exit_warn")} /* 12-03 GPT sound review: warn once when a mob nears the exit */if(m.d>=PATHLEN){leak(m);continue}const p=pathAt(m.d);m.x=p[0];m.y=p[1];m.a=p[2]}
  if(S.emg&&typeof emgTick==="function")emgTick();
  if(S.frame%6===0)applyAuras();
  for(const tw of S.towers){const t=TOWERS[tw.type];
    if(t.aura&&(tw.acool=(tw.acool||1)-1)<=0){tw.acool=72;ANIM.impact(t,tw.x,tw.y,t.aura.r>9?7:(t.aura.r*2+1)*2/1.5)} // buff ring every 3s; magic also attacks
    let m=tw.target;if(t.upg==="Melee"&&tw.cool<=0)tw.target=m=frontMob(tw,t);
    else if(!m||m.dead||!inRange(t,tw,m)||tw.cool<=0){tw.target=m=leadMob(tw,t)} // 12-02: re-pick before every attack: the one closest to the goal
    if(m){const want=Math.atan2(m.y-tw.y,m.x-tw.x);let da=((want-tw.ang+Math.PI*3)%(Math.PI*2))-Math.PI;tw.ang+=Math.max(-.35,Math.min(.35,da))}
    if(tw.atk!=null){tw.atk++;if(!tw.fired&&tw.atk>=tw.relAt){tw.fired=true;ANIM.release(tw,t)}if(tw.atk>=tw.atkDur){tw.atk=null;tw.rec=4}}else if(tw.rec>0)tw.rec--;
    if(tw.cool>0){tw.cool--;continue}
    if(m){sfx("atk_"+(ROLE[t.uid]||"Shot")+(t.area?"A":""),t.grade);if(ANIM.has(t)){tw.cool=t.cd/(tw.bSpd||1)/(1+(tw.rage||0));tw.atkDur=Math.min(POSE[t.uid]?11:7.2,tw.cool);tw.relAt=tw.atkDur*(POSE[t.uid]?.45:3.5/6);tw.atk=0;tw.fired=false;tw.pend=MODE[t.uid]==="lob"&&POSE[t.uid]&&!POSE[t.uid].stones&&t.area?crowdMob(tw,t,m):m;if(POSE[t.uid]&&POSE[t.uid].diag){tw.dg=dgOf(tw,tw.pend);if(tw.dg&&!POSE[t.uid].diag[tw.dg])tw.dg=null}}else{fire(tw,t,m);tw.cool=t.cd/(tw.bSpd||1)/(1+(tw.rage||0));tw.kick=4}}
  }
  ANIM.stepProj();
  if(S.mons.some(m=>m.dead))S.mons=S.mons.filter(m=>!m.dead);
  for(const f of S.fx)f.life--;S.fx=S.fx.filter(f=>f.life>0);
  for(const tw of S.towers)if(tw.kick>0)tw.kick--;
}

// ---------- player actions ----------
function addTower(slot,type,msg){
  if(typeof heroFx==="function")heroFx(TOWERS[type].uid);
  const tw={id:S.nextId++,type,slot,x:slot.x,y:slot.y,ang:-Math.PI/2,cool:0,target:null,kick:0,born:S.frame};
  slot.tower=tw;S.towers.push(tw);const t=TOWERS[type];
  if(msg!==false)log(`[${GRADE[t.grade]}] ${t.name} 건설`,t.grade>=4?"hi":"");
  if(t.grade>=4)heroIn(t,slot);
  S.fx.push({k:"pop",x:slot.x,y:slot.y,r:40,c:GCOL[t.grade],life:14,max:14});
  if(t.grade>=8&&typeof sfxReveal==="function")sfxReveal();else sfx(t.grade>=7?"god":t.grade>=4?"rare":"build"); /* 12-03 GPT sound 2: LV9 gets its own reveal */
  return tw;
}
// the 소환 button: same draw as tapping a cell, the game picks the cell (melee beside the road, the rest inside first)
function summon(){if(modalUp()||emgBlock())return; /* 12-03 검토: 창이 떠 있으면 하단 버튼 무시 */
  if(!S||!running)return;const empty=SLOTS.filter(s=>!s.tower);
  if(!empty.length){log("빈 칸이 없어요. 합성하거나 팔아 주세요","warn");return}
  const cost=sumCost();if(S.ore<cost){sfx("gold_short");log(`골드가 부족해요 (소환 ${cost})`,"warn");return}
  S.ore-=cost;if(!cost)S.freeSum--;const type=drawType();
  const nw=addTower(bestSlot(TOWERS[type]),type);nw.paid=cost;renderPanels()}
const SLOTINFO=new Map();function slotInfo(sl){let o=SLOTINFO.get(sl);if(o)return o;let ring=9,best=1e9;for(const g of SEG)for(let d=0;d<=g.l;d+=4){const f=d/g.l,px=g.a[0]+(g.b[0]-g.a[0])*f,py=g.a[1]+(g.b[1]-g.a[1])*f,c=Math.max(Math.abs(px-sl.x),Math.abs(py-sl.y))/CELL;ring=Math.min(ring,Math.round(c+.1));if(c<=1.3&&g.s+d<best)best=g.s+d}o={ring:Math.max(1,ring),at:best<1e9?best:PATHLEN};SLOTINFO.set(sl,o);return o}
/* 12-02 (user): a new hero goes straight to its best empty slot by the 배치 rule — no damage loss (cover ≥ 97% of the best empty slot), then the
   earliest hit on the road. Ranged heroes leave road-side slots for melee when an off-road slot is just as good. */
function bestSlot(t){const empty=SLOTS.filter(s=>!s.tower);if(!empty.length)return null;const N=rtOf(t),m=ROLE[t.uid]==="Melee",road=sl=>slotInfo(sl).ring===1;
  const top=c=>Math.max(...c.map(sl=>coverOf(sl,N)));let cand=empty;
  if(!m){const off=empty.filter(sl=>!road(sl));if(off.length&&top(off)>=top(empty)*.97)cand=off}
  const best=top(cand),cv=cand.map(sl=>coverOf(sl,N)).sort((x,y)=>x-y),med=cv[Math.floor(cv.length/2)],thr=m?Math.min(best*.97,med*.9):best*.97;
  return cand.filter(sl=>coverOf(sl,N)>=thr).sort((x,y)=>firstHitOf(x,N)-firstHitOf(y,N)||coverOf(y,N)-coverOf(x,N))[0]||empty[0]}
// melee reach is 1 cell, so a melee character in the middle of the board hits nothing:
// new melee characters step out to a slot beside the road (empty first, otherwise swap with a ranged one)
const edgeSlot=sl=>sl.x<=96||sl.y<=96||sl.x>=COLS*WT-96||sl.y>=ROWS*WT-96;
function meleeToEdge(tw){
  const d=sl=>Math.hypot(sl.x-tw.x,sl.y-tw.y),edges=SLOTS.filter(edgeSlot).sort((a,b)=>d(a)-d(b));
  const to=edges.find(sl=>!sl.tower)||edges.find(sl=>sl.tower&&ROLE[TOWERS[sl.tower.type].uid]!=="Melee");
  if(to)moveTower(tw,to)}
function removeTower(tw){tw.slot.tower=null;S.towers=S.towers.filter(o=>o!==tw);if(S.sel===tw)S.sel=null}
/* 12-03 사용자: 소환은 운 좋으면 높은 레벨, 합성은 가끔 두세 단계 위. 아이템(sum_lv2·sum_lv3·sum_lv4·mrg2·mrg3)이 더해짐 */
let MRG_MUT=.15;const SUM_HI=[.03,.004,.0005],MRG_JUMP=[.02,.003]; /* 12-09b 운 폭 키움(대박 소환 LV2 3%·LV3 0.4%·LV4 0.05%, 합성 두 단계 2%·세 단계 0.3%) · 그전 1.5/.15/.015, .5/.05 */ /* 기본: 소환 LV2 1.5%·LV3 0.15%·LV4 0.015%, 합성 두 단계 0.5%·세 단계 0.05%. (0.6% 때 기본만으로 봇 +19%±10) 결과는 LV7까지(첫 측정 3%/0.3%·LV8까지는 기본만으로 봇 +32% → 낮춤) */
function sumOdds(){const p=[0,SUM_HI[0]+M("sum_lv2"),SUM_HI[1]+M("sum_lv3"),SUM_HI[2]+M("sum_lv4")];p[0]=1-p[1]-p[2]-p[3];return p}
function mrgOdds(){return [MRG_JUMP[0]+M("mrg2"),MRG_JUMP[1]+M("mrg3")]}
function sumTokNext(){const q=S.sumTok;if(!Array.isArray(q))return null;while(q.length&&!(q[0].n>0))q.shift();if(!q.length)return null;q[0].n--;return q[0].g} /* 12-03 리뷰: 소환권이 겹치면 덮어쓰지 않고 쌓음(높은 레벨부터) */
function sumTokLabel(){const q=Array.isArray(S.sumTok)?S.sumTok.filter(o=>o.n>0):[];return q.length?` · LV${q[0].g+1}권 ${q[0].n}`:""}
function sumGrade(){const p=sumOdds();let r=Math.random();for(let g=3;g>0;g--){if(r<p[g])return g;r-=p[g]}return 0}
/* 12-10 계열 계약: 고른 계열 비중 ×PACT_W, 한 번 쓸 때마다 1회 줄어듦 */
function pactPick(L){const P=S.pact;if(!P||!(P.n>0)||!L.length)return pick(L);P.n--;const w=L.map(t=>ROLE[t.uid]===P.r?PACT_W:1),T=w.reduce((a,b)=>a+b,0);let r=Math.random()*T;for(let i=0;i<L.length;i++){if(r<w[i])return L[i];r-=w[i]}return L[L.length-1]}
const drawType=()=>{if(S.picks.length)return S.picks.shift();const tk=sumTokNext();if(tk!=null)return pactPick(byGrade(tk)).i;const g=sumGrade();if(g>=2){log(`대박! LV${g+1} 소환`,"good");if(typeof banner==="function")banner(`대박 소환 · LV${g+1}`,GCOL[g])}return pactPick(byGrade(g)).i}; /* 12-03 아이템 소환권: 다음 소환 N번은 LV g+1 */
function build(slot){
  if(!running||slot.tower)return;if(emgBlock())return;
  const cost=sumCost();if(S.ore<cost){sfx("gold_short");log(`골드가 부족해요 (소환 ${cost})`,"warn");return}
  S.ore-=cost;if(!cost)S.freeSum--;
  addTower(slot,drawType()).paid=cost;renderPanels(); // a new character is not auto-selected
}
/* 12-01: a merge result is a random hero of any family; if it lands where it cannot reach the monster road
   (a melee hero in the middle), move it to its best empty slot, or swap with a hero who can reach from here */
function settle(tw){if(!tw||!tw.slot)return;const t=TOWERS[tw.type],N=rtOf(t);if(reachPath(tw.slot,N))return;
  const e=bestSlot(t);if(e&&reachPath(e,N)){moveTower(tw,e);return}
  for(const s of SLOTS){const o=s.tower;if(!o||o===tw)continue;if(reachPath(s,N)&&reachPath(tw.slot,rtOf(TOWERS[o.type]))){moveTower(tw,s);return}}}
function merge(tw,quiet,noSel){if(emgBlock(quiet))return;
  const t=TOWERS[tw.type];
  if(tw.lock){log("고정한 영웅은 합성할 수 없어요","warn");return}
  const partner=S.towers.filter(o=>o!==tw&&o.type===tw.type&&!o.lock).sort((a,b)=>(a.conc||0)-(b.conc||0)||a.born-b.born)[0];
  if(!partner){log("같은 영웅이 하나 더 필요해요","warn");return}
  // gods concentrate instead: the two become one, keeping both powers. ★ shows how many gods are inside (★3 = 3 gods = attack x3)
  if(t.grade>=GOD){tw.conc=(tw.conc||0)+(partner.conc||0)+1;removeTower(partner);sfx("merge");
    S.fx.push({k:"pop",x:tw.x,y:tw.y,r:48,c:GCOL[GOD],life:16,max:16});banner(`농축 ★${tw.conc+1} · ${t.name}`,GCOL[GOD]);applyAuras();S.sel=quiet||noSel?null:tw;renderPanels();return}
  if(t.grade<7)sfx("merge"); /* LV8+LV8: the LV9 reveal has its own charge sound */
  const done=line=>{
    const slot=tw.slot,bs=SELL[t.grade]*2;let pd=(tw.paid!=null?tw.paid:bs);if(!(has("recycle")&&Math.random()<.04)){pd+=partner.paid!=null?partner.paid:bs;removeTower(partner)}else log("재활용! 재료 1명이 남았어요","good");removeTower(tw);
    let g=t.grade+1;if(S.godCall&&t.grade>=3){g=Math.min(GOD,t.grade+2);S.godCall--}else{const [j2,j3]=mrgOdds(),r=Math.random();if(r<j3&&t.grade+3<=LEGEND)g=t.grade+3;else if(r<j3+j2&&t.grade+2<=LEGEND)g=t.grade+2;if(g>t.grade+1){log(`대박! ${g-t.grade}단계 합성 · LV${g+1}`,"good");banner(`${g-t.grade}단계 합성 · LV${g+1}`,GCOL[g])}}
    let pool=byGrade(g),mut=0;if(line&&g<GOD){const f=pool.filter(o=>ROLE[o.uid]===line);if(f.length)pool=f}
    else{const same=pool.filter(o=>ROLE[o.uid]===ROLE[t.uid]&&!!o.area===!!t.area),oth=pool.filter(o=>!same.includes(o)); /* 12-11 사용자: 합성은 계열(거리+지정/범위) 유지, MRG_MUT 확률로 돌연변이(나머지 계열) */
      if(same.length){if(oth.length&&Math.random()<MRG_MUT){pool=oth;mut=1}else pool=same}}
    if(mut){S.mutN=(S.mutN||0)+1;if(g>=4)S.mutHi=(S.mutHi||0)+1;log(`돌연변이! 다른 계열 LV${g+1}로 진화`,"hi");if(typeof banner==="function"&&g>=3&&g<=t.grade+1)banner(`돌연변이 · LV${g+1}`,"#c77dff")}
    const ty=pick(pool).i,nt=addTower(bestSlot(TOWERS[ty])||slot,ty);nt.paid=pd;if(mut)S.fx.push({k:"pop",x:nt.x,y:nt.y,r:56,c:"#c77dff",life:26,max:26},{k:"txt",t:"돌연변이",x:nt.x,y:nt.y-WT*.7,c:"#e3b5ff",sc:"#3a1060",life:36,max:36});settle(nt);S.sel=quiet||noSel?null:nt;renderPanels()}; /* 12-01: the merged hero takes the best free slot for its family (both merged slots are free by now) */
  done(null);
}
function mergeablePairs(){const by={};for(const tw of S.towers){const t=TOWERS[tw.type];if(t.grade<GOD&&!tw.lock)(by[tw.type]=by[tw.type]||[]).push(tw)}
  return Object.values(by).reduce((n,a)=>n+Math.floor(a.length/2),0)}
function mergeAll(){if(emgBlock())return;
  if(!running||modalUp())return;const by={};for(const tw of S.towers){const t=TOWERS[tw.type];if(t.grade<GOD&&!tw.lock)(by[tw.type]=by[tw.type]||[]).push(tw)}
  let n=0;const keep=S.sel;for(const list of Object.values(by)){list.sort((a,b)=>a.born-b.born);for(let i=0;i+1<list.length;i+=2){if(!S.towers.includes(list[i])||!S.towers.includes(list[i+1]))continue;merge(list[i],true);n++}}
  S.sel=null;if(n)log(`합성 ${n}번`,"good");renderPanels()}
const xCost=g=>50<<g; // 고물상: swap price doubles per grade (견습 50 ... 전설 3200)
function exchange(tw){ // 고물상 augment: swap for a different character of the same grade
  const t=TOWERS[tw.type],c=xCost(t.grade);if(t.grade>=GOD||!has("junk"))return;if(S.ore<c){sfx("gold_short");log(`골드가 부족해요 (교환 ${c})`,"warn");return}
  const opts=byGrade(t.grade).filter(o=>o.i!==t.i);if(!opts.length)return;S.ore-=c;const sl=tw.slot;removeTower(tw);S.sel=addTower(sl,pick(opts).i,false);sfx("coin");renderPanels()}
function sell(tw){
  const t=TOWERS[tw.type];if(t.grade>=LEGEND){log("LV7부터는 팔 수 없어요","warn");return}
  const v=t.uid===81?1000:sellVal(tw);removeTower(tw);S.ore+=v;
  log(`${t.name}을(를) 팔고 ${v}원을 얻었습니다.`);sfx("coin");renderPanels();
}
const isType=k=>k==="Single"||k==="Area";
const upgShown=k=>isType(k)?S.upg[k]:S.upg[k]-3;            // levels shown from 0
const upgCostOf=k=>upgPrice(upgShown(k)+3);
const upgStep=k=>isType(k)?UPG_TYPE_K:UPG_LINE_K;
const POW_MAX=()=>SLOTS.length,powCost=()=>Math.round(1000*Math.pow(1.6,(S.powSlots||[]).length)/50)*50;
function buyPow(){const n=(S.powSlots||[]).length,cost=powCost();if(n>=POW_MAX())return;if(S.gas<cost){log("보석이 부족해요","warn");return}
  const cand=SLOTS.map((s,i)=>i).filter(i=>!(S.powSlots||[]).includes(i));if(!cand.length)return;S.gas-=cost;const i=cand[Math.floor(Math.random()*cand.length)],sl=SLOTS[i];(S.powSlots=S.powSlots||[]).push(i);
  sfx("up");S.fx.push({k:"pop",x:sl.x,y:sl.y,r:60,c:"#ffd34f",life:20,max:20});banner("강화 칸 ×2!","#ffd34f");if(typeof toast==="function")toast("강화 칸이 생겼어요! 센 영웅을 올려 보세요");applyAuras();renderPanels()}
function buyUpg(key){
  const lv=S.upg[key],cost=upgCostOf(key);
  if(S.gas<cost){log("보석이 부족해요","warn");return}
  if(lv>=255)return;S.gas-=cost;S.upg[key]++;sfx("up");renderPanels();
}
// ---------- lotto: a slot machine with real misses, prizes of many kinds and rare miracles ----------
// weights per 1000 draws. average payback is about the price (the old table: ~105 gems, never lost),
// but the spread is huge: 48% nothing, 0.6% a legend, 0.2% a miracle that wipes the field.
// tuned with bots that spend ~1/3 of their gold here: same median play time, much wider luck spread.
const LOTTO=[
  {k:"miss",w:783}, // ~60% miss
  {k:"gold",w:130,v:120},
  {k:"gem",w:220},
  {k:"char",w:90},
  {k:"big",w:50},
  {k:"hero",w:14},{k:"elite",w:10},
  {k:"legend",w:6},
  {k:"miracle",w:2}];
const PITY=4; // after 4 misses in a row the next draw always wins something
let lottoBusy=false;
function lottoPool(pity){let pool=pity?LOTTO.filter(o=>o.k!=="miss"):LOTTO;
  return pool.map(o=>["hero","legend","miracle"].includes(o.k)&&has("jackpot")?{...o,w:o.w*3}:o)}
// odds table for the codex: what one ticket can give right now (augments included)
const LOTTO_NAME={miss:"꽝",gold:"골드 +120",gem:"보석 60~160",char:"LV1·LV2 영웅",big:"대박 (골드 400 또는 보석 300)",elite:"LV3 영웅",hero:"LV4 영웅",legend:"LV5 영웅",miracle:"신의 기적 (적 전멸 + LV5 + 보석 500)"};
const ODDS_ORDER=["miss","gold","gem","char","big","elite","hero","legend","miracle"];
function lottoOddsHTML(){const pool=lottoPool(false).sort((a,b)=>ODDS_ORDER.indexOf(a.k)-ODDS_ORDER.indexOf(b.k)),tot=pool.reduce((a,o)=>a+o.w,0);
  const pc=w=>{const v=w/tot*100;return v>=1?v.toFixed(1)+"%":v.toFixed(2)+"%"};
  return `<div class="oddsH">복권 확률 <small>지금 기준${S&&has("jackpot")?" · 마법 적용":""}</small></div><table class="odds">${pool.map(o=>`<tr class="${o.k}"><td>${LOTTO_NAME[o.k]}</td><td>${pc(o.w)}</td></tr>`).join("")}</table>`}
function rollLotto(){
  const pool=lottoPool(false);const tot=pool.reduce((a,o)=>a+o.w,0);
  let r=Math.random()*tot;for(const o of pool){if((r-=o.w)<0)return o}return pool[0]}
/* 12-01 lottery: 50 gold a ticket, worth 50 gold on average but anything from 0 to 1,000 (any whole number).
   5% blank · 91% log-even 5~120 (half the tickets 24 or less) · 4.35% log-even 120~1000 (1 in ~70 is 500+).
   30% of the prizes come as diamonds at the fixed game-average rate GEM_GOLD. */
const LOT_COST=500,LOT_LO=150,LOT_HI=999,GEM_GOLD=1.3,LOT_KIND=[["miss",.2],["gold",.4],["gem",.2],["hero",.2]],LOT_HERO=[[2,.4],[3,.4],[4,.17],[5,.03]]; /* 12-02 lotto 500: 꽝 20 · 골드 40 · 다이아 20 · 영웅 20(LV3 40·LV4 40·LV5 17·LV6 3%). numbers log-even 150~999 (mean ~448). EV ~465 gold (93%), so buying many loses; it is the way to jump to an LV3~6 hero when in danger */
const LOT_MISS=LOT_KIND[0][1];
function lotNum(){return Math.min(LOT_HI,Math.round(Math.exp(Math.log(LOT_LO)+Math.random()*Math.log(LOT_HI/LOT_LO))))}
function lotDraw(){if(Math.random()<LOT_MISS)return 0;return lotNum()}
function lotTop(v){if(v<=LOT_LO)return 100;return 100*Math.log(LOT_HI/v)/Math.log(LOT_HI/LOT_LO)} // chance (%) of this number or more, among number prizes
/* gold per diamond, from what each buys now: 100 gold → a summon that joins the board (its share ≈ 100 / gold sunk into the board),
   1 diamond → the best upgrade's share of team damage per diamond (dearer and smaller as levels go up). measured 12-01: wave 5 ≈4, 10 ≈8, 20 ≈16, 30 ≈21, 40 ≈27 */
function econRate(){if(!S||!S.towers.length)return 2;let D=0,G=0;const A={};for(const tw of S.towers){const t=TOWERS[tw.type],b=DPS_BASE[t.grade]*upgMul(t);D+=b;G+=100*Math.pow(2,t.grade);for(const k of[t.upg,typeKey(t)])A[k]=(A[k]||0)+b}
  let best=0;for(const k of Object.keys(A)){if(!liveKey(k))continue;const st=upgStep(k),lv=isType(k)?S.upg[k]:S.upg[k]-3,g=A[k]/D*(st/(1+st*lv))/upgCostOf(k);if(g>best)best=g}
  return Math.max(2,Math.min(60,best*G))}
/* 12-03 lotto = bet roulette: bet any amount in steps of 100, the wheel shows the multipliers and their real widths.
   (12-03 v7, user: x5 slice must be smaller than x3) 0x 62% · 2x 31% · 3x 4% · 5x 3% → average payback 0.89x of the bet. A free ticket spins a 500 bet at no cost. */
const LOT_STEP=100,LOT_WHEEL=[[0,65],[5,3],[2,28],[3,4]] /* 12-09 사용자: 꽝 +3%p (62→65, x2 31→28) · 기대값 .89→.83 · 12-03 user: one slice per multiplier, not split */,
  LOT_COL={0:"#8B93A8",.5:"#C6DCEA",2:"#7FD67A",3:"#7DB8F2",4:"#C59AF0",5:"#FFB648"} /* pastel like the item wheel */;
const lotMultP=()=>{const o={};for(const[m,w]of LOT_WHEEL)o[m]=(o[m]||0)+w/100;return o};
let lotRot=0;
/* 12-03 v2: the roulette uses the item shop wheel's look (same rim, bulbs, red pin, hub, odds legend) on the same dark overlay; bet controls under it */
function lotto(){
  if(lottoBusy||modalUp()||!S||!running)return;
  if(!S.towers.length){log("영웅을 먼저 소환해요","warn");return} /* 12-03 (user): no roulette with an empty board */
  /* 12-09 사용자: 티켓 1장 = 1번, 5웨이브마다 1장. 티켓·골드가 없어도 창은 열려서 규칙(다음 티켓 웨이브)을 볼 수 있음 */
  let ov=$("rlOv");if(!ov){ov=document.createElement("div");ov.id="rlOv";ov.className="augOv rlOv";document.querySelector(".stage").appendChild(ov)}
  const pt=(a,r)=>[(100+r*Math.sin(a*Math.PI/180)).toFixed(2),(100-r*Math.cos(a*Math.PI/180)).toFixed(2)],RS=82,NB=16;
  let acc=0;const seg=LOT_WHEEL.map(([m,w])=>{const a=acc;acc+=w*3.6;return{m,w,a0:a,a1:acc}});
  const sec=seg.map((s,k)=>{const[x0,y0]=pt(s.a0,RS),[x1,y1]=pt(s.a1,RS);return `<path class="wSec s${k}" d="M100 100L${x0} ${y0}A${RS} ${RS} 0 ${s.a1-s.a0>180?1:0} 1 ${x1} ${y1}Z" fill="${LOT_COL[s.m]}"/>`}).join("");
  const lines=seg.map(s=>{const[x,y]=pt(s.a0,RS);return `<line x1="100" y1="100" x2="${x}" y2="${y}"/>`}).join("");
  const labs=seg.map(s=>{const c=(s.a0+s.a1)/2,thin=s.a1-s.a0<30,[x,y]=pt(c,thin?67:s.a1-s.a0>120?50:56),r0=-(lotRot%360);
    return `<text class="wTx${thin?" thin":""}" x="${x}" y="${y}" data-x="${x}" data-y="${y}" transform="rotate(${r0} ${x} ${y})">${s.m?"x"+s.m:"꽝"}</text>`}).join(""); /* labels stay upright: counter-rotated every frame */
  const bulbs=[...Array(NB)].map((_,k)=>{const[x,y]=pt(k*360/NB,90.5);return `<circle class="wBulb" cx="${x}" cy="${y}" r="3.2"/>`}).join("");
  const svg=`<svg class="wSvg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="98" fill="#14284E"/><circle cx="100" cy="100" r="94" fill="#FFF7E3"/><circle cx="100" cy="100" r="86" fill="#14284E"/><g class="wRot" transform="rotate(${lotRot%360} 100 100)">${sec}<g stroke="#14284E" stroke-width="3" stroke-linecap="round">${lines}</g>${labs}<circle cx="100" cy="100" r="${RS}" fill="none" stroke="#14284E" stroke-width="3"/></g><g class="wBulbs">${bulbs}</g><circle cx="100" cy="100" r="15" fill="#FFF7E3" stroke="#14284E" stroke-width="4"/><circle cx="96" cy="96" r="4" fill="#fff"/></svg>`;
  const P=lotMultP(),mk=m=>"m"+String(m).replace(".","_"),leg=Object.keys(P).map(Number).sort((a,b)=>a-b).map(m=>`<span class="wLg ${mk(m)}"><i style="background:${LOT_COL[m]}"></i>${m?"x"+m:"꽝"} ${Math.round(P[m]*1000)/10}%</span>`).join("");
  ov.innerHTML=`<button type="button" class="sX rlX" aria-label="닫기"></button><div class="augBanner2 rlBan"><span>돌림판</span></div><div class="augSpin wheelMode rlSpin"><div class="wWrap2">${svg}<i class="wNdl"></i></div><p class="wRes"></p><div class="wLeg">${leg}</div></div>
    <div class="lwBet"><button type="button" class="lwB" data-d="-1">−</button><b class="lwAmt"></b><button type="button" class="lwB" data-d="1">+</button></div>
    <div class="lwQ"><button type="button" data-q="min">최소</button><button type="button" data-q="half">절반</button><button type="button" data-q="all">전부</button></div>
    <button type="button" class="sBtn ok lwSpin">돌리기</button><p class="lwTk"></p>`;
  ov.hidden=false;shopOpen=true;if(S.sel){S.sel=null;renderPanels()}
  const tx=[...ov.querySelectorAll(".wTx")],sp=ov.querySelector(".rlSpin"),g=ov.querySelector(".wRot"),nd=ov.querySelector(".wNdl"),res=ov.querySelector(".wRes"),amt=ov.querySelector(".lwAmt"),spinB=ov.querySelector(".lwSpin"),tkP=ov.querySelector(".lwTk"),ctl=[...ov.querySelectorAll(".lwB,.lwQ button")];
  const maxBet=()=>Math.floor(S.ore/LOT_STEP)*LOT_STEP;
  let bet=Math.max(LOT_STEP,Math.min(S.lotBet||500,maxBet())),busy=false;
  const draw=()=>{bet=Math.max(LOT_STEP,Math.min(bet,maxBet()));amt.innerHTML=`<img alt="" src="ui/nav/ic_gold.webp">${bet.toLocaleString()}`;
    ctl.forEach(b=>b.disabled=busy);spinB.disabled=busy||S.ore<LOT_STEP||!(S.lotTk>0);if(!busy)spinB.textContent=!(S.lotTk>0)?"티켓 없음":S.ore<LOT_STEP?"골드 부족":"돌리기";const nx=Math.ceil((S.wi+1)/5)*5;tkP.innerHTML=`<img class="tkI" alt="" src="ui/nav/ic_ticket.webp">남은 티켓 <b>${S.lotTk||0}장</b> · 다음 티켓은 <b>WAVE ${nx}</b> 끝나면<br><small>처음 1장 · 5웨이브마다 1장 · 1장에 1번</small>`};
  ov.querySelector(".rlX").onclick=()=>{if(busy)return;ov.hidden=true;shopOpen=false};
  ov.querySelectorAll(".lwB").forEach(b=>b.onclick=()=>{bet+=LOT_STEP*(+b.dataset.d);draw();sfx("tick")});
  ov.querySelectorAll(".lwQ button").forEach(b=>b.onclick=()=>{const q=b.dataset.q,mx=maxBet();bet=q==="min"?LOT_STEP:q==="all"?mx:Math.max(LOT_STEP,Math.floor(mx/2/LOT_STEP)*LOT_STEP);draw();sfx("tick")});
  spinB.onclick=()=>{if(busy)return;let stake;
    if(S.ore<bet){draw();if(S.ore<LOT_STEP)return}if(bet<LOT_STEP||!(S.lotTk>0))return;S.lotTk--;S.ore-=bet;stake=bet;S.lotBet=bet;
    busy=true;lottoBusy=true;draw();spinB.textContent="두근두근…";sp.className="augSpin wheelMode rlSpin";res.textContent="";ov.querySelectorAll(".wSec.win,.wLg.on").forEach(e=>e.classList.remove("win","on"));renderPanels();
    let r=Math.random()*100,k=0;for(;k<seg.length-1;k++){if((r-=seg[k].w)<0)break}
    const s=seg[k],th=s.a0+(s.a1-s.a0)*(.2+.6*Math.random()),cur=lotRot,R=cur+360*5+(((360-th-cur)%360)+360)%360,OV=Math.min(6,(s.a1-th)*.6),T=3400,D=R-cur;
    const t0=performance.now();let lastPeg=Math.floor(cur/(360/NB)),kick=0,lastTk=0;
    const ang=t=>{if(t<T){const u=t/T;return cur+(D+OV)*(1-Math.pow(1-u,4))}const u=Math.min(1,(t-T)/350);return R+OV-OV*(1-Math.pow(1-u,2))};
    const step=now=>{const t=now-t0,a=ang(t);g.setAttribute("transform",`rotate(${(a%360).toFixed(2)} 100 100)`);for(const e of tx)e.setAttribute("transform",`rotate(${(-(a%360)).toFixed(2)} ${e.dataset.x} ${e.dataset.y})`);
      const peg=Math.floor(a/(360/NB));if(peg!==lastPeg){lastPeg=peg;kick=1;if(now-lastTk>45){sfx("tick");lastTk=now}}
      kick*=.82;nd.style.transform=`rotate(${(-22*kick).toFixed(1)}deg)`;
      if(t<T+350)requestAnimationFrame(step);else{nd.style.transform="";lotRot=R;fin()}};
    requestAnimationFrame(step);
    function fin(){const m=s.m;let pay=Math.round(stake*m),txt;sfx("reel");
      sp.classList.add("done");ov.querySelector(".wSec.s"+k).classList.add("win");const lg=ov.querySelector(".wLg."+mk(m));if(lg)lg.classList.add("on");
      if(m===0){txt="꽝!";sfx("miss")} /* 12-04 사용자: 돌림판 증강(꽝 보험·안전 베팅권) 뺌 */
      else{txt=`x${m}! 골드 +${pay.toLocaleString()}`;sfx(m>=3?"jackpot":"win");if(m>=5)banner(`x${m} 대박!`,LOT_COL[m])}
      res.textContent=txt;res.style.color=m?LOT_COL[m]:"#C9D0E0";
      if(pay)S.ore+=pay;log(`돌림판 ${m?"x"+m:"꽝"} (${stake.toLocaleString()} 걸고 ${pay.toLocaleString()})`,m>=2?"good":"warn");
      busy=false;lottoBusy=false;draw();renderPanels()}};
  draw();
}
function placePrize(type){
  const t=TOWERS[type],empty=SLOTS.filter(s=>!s.tower);
  if(empty.length){addTower(bestSlot(t)||empty[0],type);return} /* 12-01: best slot for its family, not a random one */
  // board full: a big prize replaces the weakest character, a small one waits for the next empty slot
  const weakest=[...S.towers].sort((a,b)=>TOWERS[a.type].grade-TOWERS[b.type].grade||a.born-b.born)[0];
  if(weakest&&TOWERS[weakest.type].grade<t.grade){const sl=weakest.slot;removeTower(weakest);addTower(sl,type);log(`${TOWERS[weakest.type].name} 자리에 ${t.name} 등장!`,"good")}
  else{S.picks.unshift(type);log(`${t.name}: 다음 빈 칸에 나와요`,"good")}
}
function givePrize(pr){
  if(pr.gold)S.ore+=pr.gold;
  if(pr.gem)S.gas+=pr.gem;
  if(pr.k==="miracle"){for(const m of S.mons)if(!m.dead&&m.kind!=="mission"){if(m.def.boss){m.hp*=.5;continue}m.sh=0;m.hp=0;kill(m)}S.gas+=500} // bosses only lose half
  if(pr.type!=null)placePrize(pr.type);
  const t=pr.type!=null?TOWERS[pr.type]:null;
  const msg={miss:"꽝!",gold:`${pr.big?"대박! ":""}골드 +${pr.gold}`,gem:`${pr.big?"대박! ":""}다이아 +${pr.gem}`,big:pr.gold?`대박! 골드 +${pr.gold}`:`대박! 보석 +${pr.gem}`,
    char:t&&`영웅 당첨! ${t.name}`,elite:t&&`초대박! LV3 ${t.name}`,hero:t&&`초대박! LV4 ${t.name}`,legend:t&&`기적! LV5 ${t.name}`,miracle:t&&`신의 기적! 적 전멸 + LV5 ${t.name} + 보석 500`}[pr.k];
  log(msg,pr.k==="miss"?"warn":"good");
  if(["legend","miracle","hero"].includes(pr.k))banner(pr.k==="miracle"?"신의 기적!":pr.k==="legend"?"기적!":"초대박!",pr.k==="hero"?GCOL[3]:GCOL[4]);
  renderPanels();
}
// reel symbols: what each kind of prize looks like on a reel
function symHTML(kind,type){
  if(kind==="miss")return `<span class="sx">꽝</span>`;
  if(kind==="gold")return `<img alt="" src="ui/icons/icon_gold.svg">`;
  if(kind==="gem")return `<img alt="" src="ui/icons/icon_gem.svg">`;
  if(kind==="big")return `<span class="s7">7</span>`;
  if(kind==="miracle")return `<span class="sm">神</span>`;
  const sp=type!=null&&SPR[TOWERS[type].uid];const g=type!=null?TOWERS[type].grade:0;
  return sp&&ICON0[type]?`<span class="sc" style="border-color:${GCOL[g]};background-image:url(${ICON0[type]})"></span>`:`<span class="s7">★</span>`;
}
const REEL_KINDS=["miss","gold","gem","big","char","hero","legend"];
function randSym(){const k=REEL_KINDS[Math.floor(Math.random()*REEL_KINDS.length)];const g={char:0,hero:3,legend:4}[k];return symHTML(k,g!=null?pick(byGrade(g)).i:null)}
// the result shows at once (no spinning); tapping again right away is fine
let lottoHide=0;
function lottoShow(pr){
  let box=$("slotM");if(!box){box=document.createElement("div");box.id="slotM";box.className="slotm";document.body.appendChild(box)}
  const rare=pr.big||["elite","hero","legend","miracle","big"].includes(pr.k),t=pr.type!=null?TOWERS[pr.type]:null;
  const face=pr.k==="miss"?null:symHTML(pr.k==="elite"?"char":pr.k,pr.type);
  const faces=face?[face,face,face]:[symHTML("gem"),symHTML("miss"),symHTML("gold")];
  box.innerHTML=`<div class="res"></div>${faces.map(f=>`<div class="reel hit">${f}</div>`).join("")}`;
  const txt={miss:"꽝",gold:`${pr.big?"대박! ":""}골드 +${pr.gold}`,gem:`${pr.big?"대박! ":""}다이아 +${pr.gem}`,big:pr.gold?`대박! 골드 +${pr.gold}`:`대박! 보석 +${pr.gem}`,char:t&&`${t.name} 당첨!`,elite:t&&`초대박! ${t.name}`,hero:t&&`초대박! ${t.name}`,legend:t&&`기적! ${t.name}`,miracle:t&&`신의 기적! ${t.name}`}[pr.k];
  box.querySelector(".res").textContent=txt+(pr.k!=="miss"&&pr.pct!=null?` · 상위 ${pr.pct>=1?pr.pct.toFixed(1):pr.pct.toFixed(2)}%`:"");box.className="slotm show "+(pr.k==="miss"?"lose":rare?"jackpot":"win");
  sfx(pr.k==="miss"?"miss":rare?"jackpot":"win");
  if(pr.k==="legend"||pr.k==="miracle"){const f=document.createElement("div");f.className="miracleFx";document.body.appendChild(f);setTimeout(()=>f.remove(),1600)}
  if(S)givePrize(pr);
  clearTimeout(lottoHide);lottoHide=setTimeout(()=>{box.className="slotm"},rare?1600:900);
}
function slotSpin(pr){
  lottoBusy=true;let box=$("slotM");if(!box){box=document.createElement("div");box.id="slotM";box.className="slotm";document.body.appendChild(box)}
  box.className="slotm show";box.innerHTML=`<div class="res"></div><div class="reel"></div><div class="reel"></div><div class="reel"></div>`;
  const reels=[...box.querySelectorAll(".reel")];const rare=["elite","hero","legend","miracle","big"].includes(pr.k);
  const kindOf=k=>k==="elite"||k==="hero"||k==="legend"?k:k;
  // final faces: three of a kind for a win; a miss shows a mixed line, often a painful near miss
  let faces;const win=symHTML(kindOf(pr.k)==="elite"?"char":pr.k,pr.type);
  if(pr.k==="miss"){if(Math.random()<.45){const tease=Math.random()<.5?"legend":"big";const ty=tease==="legend"?pick(byGrade(4)).i:null;const s=symHTML(tease,ty);faces=[s,s,symHTML("miss")];box.dataset.tease="1"}
    else{faces=[symHTML("gem"),symHTML("miss"),symHTML("gold")];box.dataset.tease=""}}
  else faces=[win,win,win];
  const stops=pr.k==="miss"&&box.dataset.tease?[420,760,1700]:rare?[420,760,pr.k==="miracle"||pr.k==="legend"?2300:1700]:[380,620,860];
  if(stops[2]>1000)setTimeout(()=>box.classList.add("tension"),stops[1]+40);
  sfx("tick");const iv=setInterval(()=>{sfx("tick");reels.forEach((r,i)=>{if(!r.dataset.stop)r.innerHTML=randSym()})},70);
  stops.forEach((ms,i)=>setTimeout(()=>{reels[i].dataset.stop="1";sfx("reel");reels[i].innerHTML=faces[i];reels[i].classList.add("hit")},ms));
  setTimeout(()=>{clearInterval(iv);box.classList.remove("tension");
    const t=pr.type!=null?TOWERS[pr.type]:null;
    const txt={miss:box.dataset.tease?"아깝다! 꽝":"꽝",gold:`골드 +${pr.gold}`,gem:`보석 +${pr.gem}`,big:pr.gold?`대박! 골드 +${pr.gold}`:`대박! 보석 +${pr.gem}`,char:t&&`${t.name} 당첨!`,elite:t&&`초대박! ${t.name}`,hero:t&&`초대박! ${t.name}`,legend:t&&`기적! ${t.name}`,miracle:"신의 기적! 적 전멸"}[pr.k];
    box.querySelector(".res").textContent=txt+(pr.k!=="miss"&&pr.pct!=null?` · 상위 ${pr.pct>=1?pr.pct.toFixed(1):pr.pct.toFixed(2)}%`:"");box.classList.add(pr.k==="miss"?"lose":rare?"jackpot":"win");sfx(pr.k==="miss"?"miss":rare?"jackpot":"win");
    if(pr.k==="legend"||pr.k==="miracle"){const f=document.createElement("div");f.className="miracleFx";document.body.appendChild(f);setTimeout(()=>f.remove(),1600)}
    if(S)givePrize(pr);
    setTimeout(()=>{box.className="slotm";lottoBusy=false;if(S)hud()},rare?1500:650);
  },stops[2]+80);
}
function gachaFx(kind){const btn=MQ.matches?$("navLotto"):$("lottoBtn");const r=btn.getBoundingClientRect();
  const d=document.createElement("div");d.className="gfx";d.style.backgroundImage=`url(ui/gacha/lotto_${kind}_4.png)`;
  d.style.left=(r.left+r.width/2)+"px";d.style.top=(r.top+r.height/2-(MQ.matches?60:40))+"px";document.body.appendChild(d);setTimeout(()=>d.remove(),400)}
// missions recharge by waves (not seconds), so skipping the break costs nothing
const MIS_WAVES=3,MIS_REC=[4,12,21]; // recommended wave to try each one
const misLeft=i=>Math.max(0,(S.mis[i]||0)-S.wi);
function mission(i){
  if(!running)return;if(misLeft(i)>0){log(`${misLeft(i)}웨이브 뒤에 다시 도전할 수 있어요`,"warn");return}
  S.mis[i]=S.wi+MIS_WAVES;const d=MISSIONS[i];spawn(d,d.hp,"mission");
  log(`${i+1}단계 도전 미션 시작 · ${d.name} HP ${fmt(d.hp)}. 막지 못하면 목숨 -10.`,"hi");renderPanels();
}
// boss reward: 200 gold per boss so far (wave 10: 200, wave 20: 400…), take it or try "x2" again and again. each try is half as likely: 50% → 25% → 12.5%… a miss gives 0
const BOSS_GOLD=200;let bossSpin=false;
const pcTxt=p=>{const v=p*100;return (v>=10?Math.round(v):v>=1?+v.toFixed(1):+v.toFixed(2))+"%"};
function bossGambleHTML(bx,msg,fx){
  bx.classList.add("bossP");const st=Math.min(5,1+(S.bN||0));
  bx.innerHTML=`<h2>${S.bossRound?S.bossRound+"라운드 클리어!":"보스 처치 보상"}</h2><div class="bgPot"><img alt="" src="${A(`ui/boss/gold_${st}.webp`)}"><i class="bgFx${fx?" "+fx:""}"></i></div><b class="bgAmt" id="bgAmt">${S.bPot.toLocaleString()}</b><p class="bgMsg">${msg||"보상을 받거나 2배에 도전하세요.<br>실패하면 받지 못해요"}</p>
  <div class="bgBtns"><button type="button" class="bgTake" id="bgTake">받기<small>골드 +${S.bPot.toLocaleString()}</small></button><button type="button" class="bgDbl" id="bgDbl">2배 뽑기<small>성공 확률 ${pcTxt(S.bP)}</small></button></div>`;
  $("bgTake").onclick=()=>{if(bossSpin)return;S.ore+=S.bPot;log(`보스 보상 골드 +${S.bPot}`,"good");sfx("coin");bossDone()};
  $("bgDbl").onclick=()=>{if(bossSpin)return;bossSpin=true;const win=Math.random()<S.bP,el=$("bgAmt"),a=S.bPot,b=a*2;let n=0;bx.classList.add("rolling");
    const t=setInterval(()=>{el.textContent=(n%2?b:0).toLocaleString();sfx("tick");if(++n<14)return;clearInterval(t);bx.classList.remove("rolling");bossSpin=false;
      if(win){S.bPot=b;S.bP/=2;S.bN=(S.bN||0)+1;sfx("jackpot");bossGambleHTML(bx,`성공! 다음 2배는 ${pcTxt(S.bP)}`,"win")}
      else{sfx("miss");bx.innerHTML=`<h2>${S.bossRound?S.bossRound+"라운드 클리어!":"보스 처치 보상"}</h2><div class="bgPot"><img alt="" src="${A("ui/boss/gold_lost.webp")}"><i class="bgFx lose"></i></div><b class="bgAmt lose">0</b><p class="bgMsg">꽝! ${a.toLocaleString()}골드가 날아갔어요…</p><div class="bgBtns one"><button type="button" class="bgTake" id="bgOk">확인</button></div>`;log(`보스 보상 2배 뽑기 실패 (${a}골드 잃음)`,"warn");$("bgOk").onclick=bossDone}},70)}}
function bossDone(){S.tok.boss=Math.max(0,S.tok.boss-1);S.bPot=null;S.bN=0;$("rewardBox").classList.remove("bossP");renderPanels();showReward()}
function useBoss(kind){
  if(S.tok.boss<1)return;S.tok.boss--;
  if(kind==="ore"){S.ore+=400;log("골드 +400","good")}else if(kind==="gas"){S.gas+=200;log("보석 +200","good")}else{S.tok.rare++}
  renderPanels();showReward();
}
function choose(grade,type){
  const key=["","","rare","unique","epic"][grade];if(S.tok[key]<1)return;S.tok[key]--;S.picks.push(type);
  log(`다음에 지으면 ${TOWERS[type].name}이(가) 나옵니다`,"good");renderPanels();showReward();
}

// ---------- achievements ----------
const NM=u=>TOWERS[UID(u)].short;

function showReward(){
  if(S.sel){S.sel=null;renderBubble()}
  const ov=$("rewardOv"),bx=$("rewardBox"),tk=S.tok;
  if(tk.boss>0){if(S.bPot==null){S.bPot=BOSS_GOLD*Math.max(1,Math.floor((S.wi+1)/10));S.bP=.5}bossGambleHTML(bx)}
  else if(tk.rare>0){bx.innerHTML=`<h2>${GRADE[2]} 고르기</h2><p>다음에 빈 칸을 누르면 이 영웅이 나와요.</p><div class="pick">${byGrade(2).map(t=>`<button type="button" data-t="${t.i}"><img alt="" src="${ICON[t.i]}">${t.short}</button>`).join("")}</div>`;
    bx.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>choose(2,+b.dataset.t))}
  else{ov.hidden=true;rewardOpen=false;return}
  ov.hidden=false;rewardOpen=true;
}
let rewardOpen=false;


// ---------- animated hero & legend sprites ----------
// Each: base (fixed) + idle/attack(6f, 300ms, release on frame 3) rotating around center (facing right = 0),
// impact(4f, 300ms) and projectile(2f loop). Damage values/cycles stay the original game's.
const SPRITE_IDS={211:"steel_fist",212:"bronze_hammer",213:"blue_blade",305:"god_fist",306:"god_spear",204:"boxer_boy",205:"whirl_axe_warrior",301:"god_gunner",302:"god_archer",303:"god_sun",304:"god_sword",201:"apprentice_mage",202:"crossbowman",203:"time_archmage",39:"greatsword_soldier",38:"blowdart_hunter",8:"archer",2:"iron_ball_thrower",70:"dual_pistol_gunner",66:"wooden_cannoneer",43:"shuriken_thrower",0:"matchlock_musketeer",54:"twin_blade_master",44:"antimateriel_marksman",20:"gatling_brute",58:"rocket_captain",76:"missile_captain",53:"harpoon_hunter",81:"bomb_goblin",67:"storm_sage",
  82:"beekeeper_monarch",19:"minigun_war_god",79:"fire_mage",55:"shadow_ninja_king",100:"cannon_general",51:"dragon_berserker",99:"wraith_sniper_king",103:"lava_spear_king",
  16:"lightning_mage",3:"heavy_machinegunner",71:"siege_cannon_knight",62:"acid_alchemist",52:"venom_witch",21:"laser_knight",104:"flail_knight",78:"energy_gunner",10:"flamethrower_trooper",30:"mortar_gunner",61:"lightsaber_knight",88:"light_mage",68:"hammer_warrior",1:"sniper",46:"poison_gas_sprayer",32:"demolition_expert"};
const MODE={441:"lob",442:"lob",443:"lob",444:"lob",445:"lob",446:"lob",447:"lob",448:"lob",431:"lob",432:"lob",433:"lob",434:"lob",435:"lob",436:"lob",437:"lob",438:"lob",421:"lob",422:"lob",423:"lob",424:"lob",425:"lob",426:"lob",427:"lob",428:"lob",411:"lob",412:"lob",413:"lob",414:"lob",415:"lob",416:"lob",417:"lob",418:"lob",401:"melee",402:"melee",403:"melee",404:"melee",405:"melee",406:"melee",407:"melee",408:"melee",21:"ray",211:"melee",212:"self",213:"melee",55:"self",305:"melee",204:"melee",303:"targeted",304:"self",205:"self",201:"aura",203:"aura",88:"aura",104:"melee",10:"flame",46:"spray",62:"spray",39:"melee",54:"melee",51:"melee",61:"melee",68:"self",67:"targeted",16:"targeted",103:"line"}; // others: projectile
const PSPD={306:22,301:26,302:30,202:22,71:14,62:13,52:12,21:28,78:16,30:13,32:12,88:20,1:30,46:12,2:13,66:15,43:14,81:11,79:12,58:14,76:16,82:10,55:15,100:20}; // px per game frame (default 24)
const FXCOL={211:"#ffffff",212:"#b98a5a",213:"#9fe8ff",305:"#fff3c4",306:"#ffd34f",204:"#ffffff",205:"#cfd8e0",301:"#ffd34f",302:"#9fe8ff",303:"#ff9a2a",304:"#fff3c4",202:"#cfd8e0",3:"#ffd27a",71:"#9aa4ae",62:"#9dff5a",52:"#c04cff",21:"#5ab8ff",104:"#cfd8e0",78:"#5ab8ff",10:"#ff5a2a",16:"#ffe45a",30:"#ff9a3c",61:"#fff3c4",88:"#ffffff",68:"#b98a5a",1:"#e6eef5",46:"#b06cff",32:"#ff7a3c",39:"#e6eef5",38:"#b06cff",8:"#cfa36a",2:"#9aa4ae",70:"#ffd27a",66:"#9aa4ae",43:"#d8dce6",0:"#ffd27a",82:"#ffd23f",19:"#ffe08a",79:"#ff8a2a",55:"#d8dce6",100:"#ffb547",51:"#ff5a3c",99:"#4fe0c8",103:"#ff6a1f",54:"#e6eef5",44:"#e6eef5",20:"#ffd27a",58:"#ff9a3c",76:"#ff9a3c",53:"#cfd8e0",81:"#ff9a3c",67:"#ffe45a"};
// new art: standing 3/4 view, one sheet of 4 poses (대기·준비·공격·마무리), 256px frames, feet at (128,232), mirrored toward the target, never rotated.
// k = frame size in R (set per hero so all eight look like one set: 1.2~1.4 R tall), mz = muzzle tip in the fire frame
const POSE={
  441:{dir:"r1_reed",diag:{up:[189.0,56.0],down:[207.5,164.5]},k:1.99,mz:[209.5,111.5],swing:1,shot:1,hit:1,lob:0,fs:1.3,fmin:3},442:{dir:"r2_kestrel",diag:{up:[177.0,53.5],down:[203.0,206.0]},k:2.36,mz:[211.5,125.5],swing:1,shot:1,hit:1,lob:0,fs:1.1,fmin:3},443:{dir:"r3_copper",diag:{up:[185.0,69.0],down:[245.0,213.5]},k:2.35,mz:[226.0,138.5],swing:1,shot:1,hit:1,lob:0,fs:1.1,fmin:3},444:{dir:"r4_rime",diag:{up:[187,113],down:[182,166]},k:2.08,mz:[182,141],swing:1,shot:1,hit:1,lob:0,fs:1.5,fmin:3},445:{dir:"r5_vesper",diag:{up:[230,59],down:[228,175]},k:1.93,mz:[252,119],swing:1,shot:1,hit:1,lob:0,fs:1.3,fmin:3,aura:1,aA:.7},446:{dir:"r6_echo",diag:{up:[210,56],down:[218,172]},k:1.92,mz:[233,128],swing:1,shot:1,hit:1,lob:0,fs:1.3,fmin:3,aura:1,aA:.7},447:{dir:"r7_thorn",diag:{up:[200,106],down:[200,163]},k:2.05,mz:[206,141],swing:1,shot:1,hit:1,lob:0,fs:1.5,fmin:3,aura:1,aA:.7},448:{dir:"r8_meridian",diag:{up:[214,84],down:[217,189]},k:1.89,mz:[222,129],swing:1,shot:1,hit:1,lob:0,fs:1.6,fmin:3,aura:1,aA:.7},
  431:{dir:"lr1_firecracker",diag:{up:[176.0,77.5],down:[202.0,190.5]},k:1.99,mz:[166.5,100.0],swing:1,shot:1,hit:1,blast:1,hy:.72,lob:1.1,fs:2.6,fmin:6},432:{dir:"lr2_acidbug",diag:{up:[180,79],down:[193,177]},k:1.97,mz:[195,110],swing:1,shot:1,hit:1,blast:1,hy:.72,lob:1.1,fs:2.6,fmin:6},433:{dir:"lr3_barrel",diag:{up:[154.5,85.0],down:[188.0,192.0]},k:1.96,mz:[159.0,88.0],swing:1,shot:1,hit:1,blast:1,hy:.72,lob:1.1,fs:2.6,fmin:6},434:{dir:"lr4_blizzard",diag:{up:[189.0,73.0],down:[207.0,156.0]},k:1.94,mz:[171.0,89.5],swing:1,shot:1,hit:1,blast:1,hy:.72,lob:1.1,fs:2.6,fmin:6},435:{dir:"lr5_rocket",diag:{up:[182.5,36.0],down:[195.5,190.5]},k:1.93,mz:[160.5,81.0],swing:1,shot:1,hit:1,blast:1,hy:.72,lob:1.1,fs:2.6,fmin:6,aura:1,aA:.6},436:{dir:"lr6_arcane",diag:{up:[216.0,57.0],down:[190.0,187.0]},k:1.92,mz:[181.5,77.5],swing:1,shot:1,hit:1,blast:1,hy:.72,lob:1.1,fs:2.6,fmin:6,aura:1,aA:.6},437:{dir:"lr7_lich",diag:{up:[196.0,55.5],down:[230.5,210.5]},k:1.91,mz:[190.5,78.0],swing:1,shot:1,hit:1,blast:1,hy:.72,lob:1.1,fs:2.6,fmin:6,aura:1,aA:.6},438:{dir:"lr8_stardragon",diag:{up:[206,78],down:[204,170]},k:1.89,mz:[215,125],swing:1,shot:1,hit:1,blast:1,hy:.72,lob:1.1,fs:2.6,fmin:6,aura:1,aA:.6},
  421:{dir:"md1_blowgun",diag:{up:[173,97],down:[199,163]},k:1.99,mz:[195,115],swing:1,shot:1,hit:1,lob:0,fs:2,fmin:2},422:{dir:"md2_yoyo",diag:{up:[187,105.5],down:[174.5,167]},k:1.97,mz:[211.5,138.5],swing:1,shot:1,hit:1,lob:0,fs:2.5,fmin:2},423:{dir:"md3_revolver",diag:{up:[186,81],down:[201,178]},k:1.96,mz:[212,115],swing:1,shot:1,hit:1,lob:0,fs:1.2,fmin:2},424:{dir:"md4_kunai",diag:{up:[196.5,117.5],down:[189,175]},k:1.94,mz:[203,135.5],swing:1,shot:1,hit:1,lob:0,fs:2,fmin:2},425:{dir:"md5_hadoken",diag:{up:[197,82],down:[187,153]},k:1.93,mz:[201,124],swing:1,shot:1,hit:1,lob:0,fs:2.5,fmin:2,aura:1,aA:.6},426:{dir:"md6_spiritbow",diag:{up:[204.5,70],down:[211,166]},k:1.92,mz:[215.5,122.5],swing:1,shot:1,hit:1,lob:0,fs:1.5,fmin:2,aura:1,aA:.6},427:{dir:"md7_chain",diag:{up:[252,60],down:[251,207]},k:1.91,mz:[252,133],swing:1,shot:1,hit:1,lob:0,fs:2,fmin:2,aura:1,aA:.6},428:{dir:"md8_orbs",diag:{up:[203.5,98],down:[206.5,157.5]},k:1.89,mz:[212,128],swing:1,shot:1,hit:1,lob:0,fs:2.5,fmin:2,aura:1,aA:.6}, // 중거리 지정: 발사점(mz·diag)에서 탄이 곧게 날아가 몹 한 명에 hit
  411:{dir:"mid_slingshot",diag:{up:[217,71],down:[217,170]},k:2.0,mz:[215, 123],swing:1,shot:1,hit:1,body:1,blast:1,lob:0.35,fs:3,fmin:3,stones:3},412:{dir:"mid_bomb",diag:{up:[217,85],down:[217,197]},k:1.99,mz:[224, 139],swing:1,shot:1,hit:1,body:1,blast:1,lob:0.8,fs:4},413:{dir:"mid_grenade",diag:{up:[220,55],down:[220,177]},k:1.97,mz:[207, 122],swing:1,shot:1,hit:1,body:1,blast:1,lob:0.16,fs:2.2,fmin:3,recoil:1,flash:1.1},414:{dir:"mid_shotgun",diag:{up:[182,80],down:[184,178]},k:1.96,mz:[192,133],swing:1,shot:1,hit:1,body:1,blast:1,lob:0,fs:1.6,fmin:2,recoil:1,flash:1.3,twin:1},415:{dir:"mid_light",diag:{up:[220,38],down:[220,208]},doff:{up:[-15,0],down:[19,0]},k:1.95,mz:[252, 114],swing:1,shot:1,hit:1,body:1,blast:1,lob:0,fs:3,aura:1,aA:.85},416:{dir:"mid_fire",diag:{up:[220,54],down:[220,192]},k:1.94,mz:[240, 129],swing:1,shot:1,hit:1,body:1,blast:1,lob:0,fs:3,aura:1,aA:.85},417:{dir:"mid_arcane",diag:{up:[217,64],down:[217,187]},k:1.93,mz:[194, 78],swing:1,shot:1,hit:1,body:1,blast:1,lob:0.45,fs:4,aura:1,aA:.42},418:{dir:"lv8_mid",k:1.712,mz:[224,105],diag:{up:[213,79],down:[230,147]},foff:[[8,0],[0,0],[0,0],[0,0]],swing:1,shot:1,hit:1,body:1,blast:1,lob:0.3,fs:3,aura:1,aA:.85,hy:.65},
  204:{dir:"kendo_kid",diag:{up:[216,82],down:[232,228]},cut:1,k:2.24,mz:[200,162],swing:1,shot:1,hit:1,flat:1},61:{dir:"punch_trainee",diag:{up:[173,94],down:[155,169]},k:2.02,mz:[174,134],shot:1,hit:1,flat:1},211:{dir:"scorpion_soldier",doff:{up:[58,0],down:[14,0]},diag:{up:[186,46],down:[254,212]},k:2.06,mz:[233,148],swing:1,shot:1,hit:1,flat:1},213:{dir:"werewolf",diag:{up:[254,72],down:[220,198]},cut:1,k:2.06,mz:[212,170],swing:1,shot:1,hit:1,flat:1},104:{dir:"clockwork_boxer",diag:{up:[204,96],down:[204,208]},aura:1,gear:302,smoke:1,front:1,k:2.04,mz:[170,134],swing:1,shot:1,hit:1,flat:1},54:{dir:"storm_blade",diag:{up:[252,82],down:[226,214]},aura:1,k:2.32,mz:[240,166],swing:1,shot:1,hit:1,flat:1},51:{dir:"demon_king",diag:{up:[228,59],down:[179,225]},cut:1,aura:1,k:1.9,mz:[227,169],swing:1,shot:1,hit:1,flat:1},401:{reach:.5,dir:"area_scarecrow",diag:{up:[214,154],down:[223,244]},dsz:{up:1.2,down:1.05},gfx:1,gtip:1,side:1,xfer:"debris",hit1:1,ground:1,cut:1,k:2.24,mz:[210,162],swing:1,hit:1,body:1},402:{dir:"area_sumo",diag:{up:[208,125],down:[204,242]},dsz:{up:1.16,down:1.1},dust:1,xfer:"dust",xc:"#c9ab84",ground:1,cut:1,k:2.02,mz:[200,184],swing:1,hit:1,body:1},403:{dir:"area_axeman",reach:.75,lunge:2,diag:{up:[192,82],down:[202,199]},gfx:1,ground:1,cut:1,k:1.92,mz:[210,178],swing:1,hit:1,body:1},404:{reach:.75,dir:"area_golem",diag:{up:[214,100],down:[211,243]},gfx:1,ground:1,cut:1,k:2.06,mz:[186,226],swing:1,hit:1,body:1,body2:1,xfer:"debris"},
  405:{dir:"area_flail",reach:.75,lunge:2,diag:{up:[206,106],down:[206,244]},dsz:{up:1,down:.9},gfx:1,ground:1,cut:1,aura:1,aA:1,k:2.32,mz:[190,228],swing:1,hit:1,body:1,body2:1,xfer:"debris"},406:{dir:"area_whirl",diag:{up:[250,90],down:[185,189]},ground:1,cut:1,aura:1,aA:1,k:2.2,mz:[205,144],swing:1,shot:1,hit:1,body:1,swords:1,fan:1},407:{dir:"area_rockking",diag:{up:[201,212],down:[153,223]},dust:1,xfer:"dust",xc:"#ffb52e",ground:1,hop:1,cut:1,aura:1,aA:1,k:1.9,mz:[150,224],hit:1},408:{reach:.75,dir:"lv8_area",diag:{up:[213,173],down:[167,247]},doff:{up:[12,0],down:[-8,0]},dsz:{up:1.1,down:1},foff:[[-19,0],[-12,0],[0,0],[-19,0]],dust:1,body:1,gfx:1,ground:1,cut:1,aura:1,aA:.6,k:1.73,mz:[167,232],hit:1,swing:1,xfer:"dust",xc:"#ff5040"},
  305:{dir:"lv8_target",cut:1,aura:1,aA:.9,k:1.76,mz:[254,98],diag:{up:[254,65],down:[240,228]},doff:{up:[7,0],down:[13,0]},foff:[[-27,0],[-20,0],[8,0],[0,0]],swing:1,shot:1,hit:1,flat:1}}; // cut: downward cut, its strike may leave anywhere along the swing. mz: where the strike leaves in the fire frame (weapon tip; for downward cuts the front middle of the swing), hit: own single-image hit sprite, flat: it points right
{const F={204:1.1,61:1.12,211:1.042,213:1.0,104:0.94,54:0.967,51:0.915,305:0.907,401:1.105,402:1.005,403:1.05,404:0.993,405:0.98,406:0.993,407:0.925,408:1.011};for(const u in F)if(POSE[u])POSE[u].k=+(POSE[u].k*F[u]).toFixed(3)} // even out body sizes across melee heroes
const KFIX={"51":1.044,"54":1.075,"61":0.942,"104":1.081,"204":0.886,"211":0.905,"213":1.033,"305":1.002,"401":0.895,"402":0.959,"403":0.8,"404":0.995,"405":1.15,"406":1.004,"407":1.032,"408":1.0,"411":1.007,"412":1.003,"413":1.005,"414":0.995,"415":1.004,"416":0.99,"417":0.999,"418":1.002,"421":1.006,"422":1.007,"423":1.003,"424":0.999,"425":1.003,"426":0.994,"427":0.992,"428":0.996,"431":1.019,"432":1.02,"433":1.016,"434":1.024,"435":1.014,"436":1.011,"437":1.003,"438":1.001,"441":0.902,"442":1.043,"443":1.098,"444":0.938,"445":1.12,"446":1.073,"447":1.003,"448":1.035}; // 12-01: every hero stands about the same height on the board (visible idle height × k → 1.22 + 0.02/level), measured from pose.webp
for(const[u,f]of Object.entries(KFIX))if(POSE[u])POSE[u].k*=f;
const POSE_FOOT=.3; // feet below the cell centre, in R
// tags under each character: left = distance (sword 근거리, pistol 중거리, scope 원거리) + LV text, right = 지정 (one person) / 범위 (a group)
const BADGE_COL={Melee:"#ee8488",Shot:"#78acf0",Sniper:"#5cc985",Single:"#5dbcab",Area:"#f2a75c"}; // softer than UPG_COL
const LINE_IMG={};for(const a of["near","mid","far"])for(const b of["one","many"]){const im=new Image();im.src=`ui/icons/line_${a}_${b}.webp`;LINE_IMG[a+"_"+b]=im} // 12-01: one mark = distance (red sword / blue gun / green scope) + single (round) or area (burst)
const lineMark=t=>LINE_IMG[({Melee:"near",Shot:"mid",Sniper:"far"})[t.upg]+"_"+(t.area?"many":"one")];
function mark(c,t,x,y,r){const im=lineMark(t);if(im&&im.naturalWidth){if(t.area){const R=r*1.32;c.beginPath();for(let k=0;k<24;k++){const q=k%2?R*.74:R,a=k*Math.PI/12-Math.PI/2;k?c.lineTo(x+q*Math.cos(a),y+q*Math.sin(a)):c.moveTo(x+q*Math.cos(a),y+q*Math.sin(a))}c.closePath();c.fillStyle="#FFD640";c.fill();c.lineWidth=Math.max(1,r*.12);c.strokeStyle="#14284E";c.stroke()} /* 12-01: area = gold starburst halo behind the mark, readable on a phone */c.drawImage(im,x-r,y-r,r*2,r*2);return true}return false}
function badge(c,key,x,y,r){const im=UPG_IMG[key];c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=BADGE_COL[key];c.fill();c.lineWidth=r*.2;c.strokeStyle="rgba(27,36,80,.75)";c.stroke();if(im&&im.naturalWidth)c.drawImage(im,x-r*.68,y-r*.68,r*1.36,r*1.36)}
function lvText(c,tw){if(tdrag&&tdrag.active&&tdrag.tw===tw)return;const t=TOWERS[tw.type],r=TS*.17,y=tw.y*K+TS*(POSE[t.uid]?.47:.5),f=TS*.24,F=TS*.36,fam='"Pretendard Variable",Pretendard,sans-serif',n=String(t.grade+1);
  // order: LV + level number (big) · distance badge · single/area badge, centred under the hero
  c.font=`900 ${f}px ${fam}`;const w1=c.measureText("LV").width;c.font=`900 ${F}px ${fam}`;const w2=c.measureText(n).width,g=TS*.05,M=r*1.6,W=w1+w2+g*2+M*2.3;let x=tw.x*K-W/2;
  c.textAlign="left";c.textBaseline="alphabetic";c.lineJoin="round";c.strokeStyle="rgba(27,36,80,.9)";c.fillStyle="#fff";const bl=y+F*.36;
  c.font=`900 ${f}px ${fam}`;c.lineWidth=f*.28;c.strokeText("LV",x,bl);c.fillText("LV",x,bl);x+=w1+TS*.01;
  const top=S&&S.towers.length>1&&t.grade>=S.topG;c.font=`900 ${F}px ${fam}`;c.lineWidth=F*.24;c.strokeStyle=top?"#5a0000":"rgba(27,36,80,.9)";c.strokeText(n,x,bl);c.fillStyle=top?"#ff3b3b":"#ffd34f";c.fillText(n,x,bl);c.strokeStyle="rgba(27,36,80,.9)"; /* 12-09 사용자: 판에서 가장 높은 레벨은 빨간 숫자 */x+=w2+g*2+M;
  if(!mark(c,t,x,y,M)){badge(c,t.upg,x-M+r,y,r);badge(c,typeKey(t),x+M-r+g,y,r)}}
// world position of the weapon tip in the fire frame: every hit effect starts here
function tipOf(tw,t){const P=POSE[t.uid],R0=TS*HERO_R/K,dd=tw.dg&&P.diag,u=R0*P.k/256*(dd&&P.dsz?P.dsz[tw.dg]||1:1),mz=dd?(P.doff&&P.doff[tw.dg]?[P.diag[tw.dg][0]+P.doff[tw.dg][0],P.diag[tw.dg][1]+P.doff[tw.dg][1]]:P.diag[tw.dg]):(P.foff?[P.mz[0]+P.foff[2][0],P.mz[1]+P.foff[2][1]]:P.mz);return[tw.x+faceOf(tw,tw.ang)*((mz[0]-128)*u+R0*(P.dx||0)),tw.y+(R0*(POSE_FOOT+(P.dy||0))+(mz[1]-232)*u)/TILT]}
const faceOf=(tw,ang)=>{const x=Math.cos(ang);if(!tw)return x<-.05?-1:1;if(window.DM&&DM.on&&DM.dir){tw.face=DM.dir.f;return DM.dir.f} /* test page: direction fixed */const m=tw.atk!=null&&tw.pend&&!tw.pend.dead?tw.pend:tw.target;if(m&&!m.dead&&Math.abs(m.x-tw.x)>6){tw.face=m.x<tw.x?-1:1;return tw.face}if((!m||m.dead)&&tw.atk==null&&!(tw.rec>0)){tw.face=-1;return -1}if(!tw.face)tw.face=tw.x<=96?-1:tw.x>=COLS*WT-96?1:x<0?-1:1;return tw.face}; // face the monster being hit (not the slowly turning aim), so a swing never lands on the hero next door; with nothing to hit, every hero waits facing left
const SPR={};
function heroSprites(u,P){
  const list=[];
  for(const[u,id]of Object.entries(SPRITE_IDS))if(!(TOWERS[UID(+u)]||{}).off&&!POSE[u])for(const p of["idle","attack","impact","proj"])if(!(p==="proj"&&MODE[u]&&MODE[u]!=="proj"))list.push([u+":"+p,`sprites/${id}/${p}.png`]);
  {list.push([u+":pose",`sprites/${P.dir}/pose.webp`]);if(P.orbit||P.front)for(const n of P.orbit?["aura_rays","aura_front"]:["aura_front"])list.push([u+":"+n,`sprites/${P.dir}/${n}.webp`]);if(P.aura)list.push([u+":aura",`sprites/${P.aura===1?P.dir:P.aura}/aura.webp`]);if(P.swing)list.push([u+":swing",`sprites/${P.dir}/swing.webp`]);if(P.diag)for(const k of Object.keys(P.diag))for(const n of P.dsw===0?["fire_"]:["fire_","swing_"])list.push([u+":"+n+k,`sprites/${P.dir}/${n}${k}.webp`]);if(P.dust)list.push([u+":dust",`sprites/${P.dir}/dust.webp`]);if(P.glow)list.push([u+":glow",`sprites/${P.dir}/glow.webp`]);if(P.halo)list.push([u+":halo",`sprites/${P.dir}/halo.webp`]);if(P.smoke)list.push([u+":smoke",`sprites/${P.dir}/smoke.webp`]);if(P.shot)list.push([u+":shot",`sprites/${P.dir}/shot.webp`]);if(P.hit)list.push([u+":hit",`sprites/${P.dir}/hit.webp`]);if(P.body)list.push([u+":body",`sprites/${P.dir}/impact.webp`]);if(P.wpn)list.push([u+":wpn",`sprites/${P.dir}/weapon.webp`]);if(P.body2)list.push([u+":body2",`sprites/${P.dir}/impact2.webp`]);if(P.xfer&&P.xfer!=="dust")list.push([u+":xfer",`sprites/${P.dir}/${P.xfer}.webp`]);if(P.swords)for(const n of["orbit","orbit_ready","orbit_recover"])list.push([u+":"+n,`sprites/${P.dir}/${n}.webp`]);if(P.imp)list.push([u+":impact",`sprites/${SPRITE_IDS[u]}/impact.png`])}
  return list}
const SPR_ASKED=new Set();
function sprLoad(list,done){let left=list.length;if(!left){done&&done();return}for(const[k,src]of list){if(SPR_ASKED.has(k)){if(--left===0&&done)done();continue}SPR_ASKED.add(k);const im=new Image();im.onload=im.onerror=()=>{if(im.naturalWidth){const[a,b]=k.split(":");(SPR[a]=SPR[a]||{})[b]=im}if(--left===0&&done)done()};im.src=src}}
function heroFx(uid){const P=POSE[uid];if(P)sprLoad(heroSprites(uid,P).filter(([k])=>!/:(pose|aura)$/.test(k)))} // a hero's attack sheets, asked for when it is placed
function loadSprites(done){ // 12-01: only what the board and codex show first; every attack/effect sheet follows a moment later in the background
  const all=Object.entries(POSE).map(([u,P])=>heroSprites(u,P)).flat(),first=all.filter(([k])=>/:(pose|aura)$/.test(k)),rest=all.filter(([k])=>!/:(pose|aura)$/.test(k));
  sprLoad(first,()=>{done&&done();setTimeout(()=>sprLoad(rest),1500)})}
const MSPR={};
const MON_ASKED=new Set();function monLoad(k){if(!k||MON_ASKED.has(k))return;MON_ASKED.add(k);for(const p of["walk","death"]){const im=new Image();im.onload=()=>{(MSPR[k]=MSPR[k]||{})[p]=im};im.src=`sprites/mon/${k}/${p}.webp`}}
function monPreload(w){for(let i=w;i<w+4;i++){try{monLoad(waveDef(i).spr)}catch(e){}}} // 12-01: the next few waves only (was: all 70 monsters at start)
monPreload(0);
function cell(c,im,i,n,dx,dy,w,h){const cw=im.naturalWidth/n;c.drawImage(im,i*cw,0,cw,im.naturalHeight,dx,dy,w,h)}
// visible size of each idle sprite (sqrt of opaque px at 192px), used to even out how big characters look
const SPR_AREA={211:75.4,212:33.7,213:30.5,305:91.9,306:92.1,204:75.4,205:79.7,301:105.4,302:105.0,303:99.7,304:102.5,201:43.5,202:56.3,203:81.4,39:47.3,38:39.8,8:40.1,2:44.2,70:41.0,66:39.4,43:42.5,0:34.7,54:71.7,44:57.6,20:68.0,58:71.6,76:68.3,53:61.0,81:63.6,67:75.7,82:73.6,19:82.8,79:72.9,55:77.3,100:73.5,51:89.3,99:72.7,103:58.4,16:32.0,3:52.4,71:58.0,62:54.4,52:68.8,21:53.1,104:49.8,78:52.2,10:53.9,30:32.8,61:30.5,88:31.1,68:33.7,1:31.9,46:33.6,32:32.2};
const SIZE_GOAL=GRADE.map(()=>56);
const UPRIGHT=new Set([204,301,302,303,304,305,306]);
const IDLE_FLIP=new Set([305]); // 권신's idle art faces left while its attack faces right (until the art is redrawn)
function drawPose(c,t,x,y,R,ang,tw){
  const P=POSE[t.uid],im=(SPR[t.uid]||{}).pose;if(!im)return false;
  const sz=R*P.k,dy=R*(P.dy||0);c.save();c.translate(x+(P.dx?faceOf(tw,ang)*R*P.dx:0),y+R*POSE_FOOT);
  c.fillStyle="rgba(20,20,40,.3)";c.beginPath();c.ellipse(0,0,R*.36,R*.1,0,0,7);c.fill();
  c.scale(faceOf(tw,ang),1);
  const f=tw&&tw.pf!=null?tw.pf:tw&&tw.atk!=null?(tw.fired?2:1):tw&&tw.rec>0?3:0; // 0 idle, 1 ready, 2 strike, 3 recover
  if(f===2&&tw&&tw.pend&&tw.relAt!=null){const q=Math.min(1,Math.max(0,(tw.atk-tw.relAt)/2)),L=R*(.1+.014*(t.grade||0))*(1-Math.abs(q-.4))*(P.hop?2.4:1)*(P.recoil?-1.6:1)*(P.lunge||1),a=Math.atan2((tw.pend.y-tw.y)*TILT,Math.abs(tw.pend.x-tw.x));c.translate(Math.cos(a)*L,Math.sin(a)*L*.6-(P.hop?R*.6*Math.max(0,.5-q):0))} // short lunge toward the target
  else if(f===0&&tw){const b=Math.sin(performance.now()/420+tw.x)*.012;c.scale(1-b*.5,1+b)} // breathing
  c.translate(0,dy); // dy: lowers a floating body
  /* 12-03 사용자: 레벨 공용 오라(ui/lvfx/aura_lv*) 뺌. 입자·임팩트만 남음 */
  const au=tw&&SPR[t.uid].aura;if(au){const k=Math.sin(performance.now()/700+tw.id),A=c.globalAlpha,cellPx=sz/P.k/HERO_R,z=sz*(1.02+.02*k)*auFit(au,cellPx,sz*1.02),T0=performance.now()/1000;
    if(P.orbit){const ry=SPR[t.uid].aura_rays,spin=(im,w,al,zm)=>{if(!im)return;c.save();c.translate(0,-sz*(464-232)/512);c.rotate(w);c.scale(zm,zm);c.globalAlpha=A*al;c.drawImage(im,-sz/2,-sz*232/512,sz,sz);c.restore()};if(P.glow&&SPR[t.uid].glow){const cy=-sz*(464-232)/512,z=sz*1.32;c.save();c.globalAlpha=A*(.85+.15*k);c.drawImage(SPR[t.uid].glow,-z/2,cy-z/2,z,z);c.restore();spin(ry,-T0*.16,.5+.15*k,1.12)}else if(P.glow){const cy=-sz*(464-232)/512,Rg=sz*.66,g=c.createRadialGradient(0,cy,sz*.04,0,cy,Rg);g.addColorStop(0,'rgba(255,250,220,.95)');g.addColorStop(.3,'rgba(255,226,130,.6)');g.addColorStop(.65,'rgba(255,196,70,.2)');g.addColorStop(1,'rgba(255,180,40,0)');c.save();c.globalAlpha=A*(.85+.15*k);c.fillStyle=g;c.beginPath();c.arc(0,cy,Rg,0,7);c.fill();c.restore();spin(ry,-T0*.16,.5+.15*k,1.12)} // LV8: a soft halo of light, no hard disc
    else{spin(ry,-T0*.16,.8+.2*k,1.18);spin(au,T0*.22,.97,.92)}}
    else{const o=P.auo?P.auo[f]:[0,0];if(P.gear){const cy=-sz*.36;for(let e=0;e<6;e++){const q=(T0*.55+e/6+tw.id*.37)%1,ex=Math.sin(e*2.3+tw.id)*sz*.2+Math.sin(T0*2+e)*sz*.03,ey=cy+sz*.12-q*sz*.55;c.globalAlpha=A*(1-q)*.95;c.fillStyle=e%2?'#ffd27a':'#ff8a3d';c.fillRect(ex-sz*.018,ey-sz*.018,sz*.036,sz*.036)}}if(P.gear&&P.smoke){const ox=o[0]/512*sz,oy=o[1]/512*sz,g2=c.createRadialGradient(ox,oy-sz*.32,0,ox,oy-sz*.32,sz*.32);g2.addColorStop(0,'rgba(255,150,60,.28)');g2.addColorStop(1,'rgba(255,120,40,0)');c.globalAlpha=A;c.fillStyle=g2;c.beginPath();c.arc(ox,oy-sz*.32,sz*.32,0,7);c.fill(); // LV6: furnace smoke instead of a gear disc
      for(let i=0;i<16;i++){const ph=(T0*.22+i/16+tw.id*.17)%1,sd=i%2?1:-1,x=ox+sd*sz*(.08+.13*ph)+Math.sin(T0*1.3+i*1.7)*sz*.025,y=oy-sz*(.12+.4*ph),r=sz*(.07+.09*ph),al=Math.min(1,Math.sin(ph*Math.PI)*1.3)*.5;const smi=SPR[t.uid].smoke;if(smi){c.globalAlpha=A*al*1.6;c.drawImage(smi,x-r*1.2,y-r*1.2,r*2.4,r*2.4);continue}const g=c.createRadialGradient(x-r*.25,y-r*.25,0,x,y,r);g.addColorStop(0,`rgba(245,242,238,${al})`);g.addColorStop(.5,`rgba(168,160,158,${al*.9})`);g.addColorStop(.85,`rgba(96,88,88,${al*.45})`);g.addColorStop(1,'rgba(70,64,64,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}}
    else if(P.gear){const gy=-sz*(464-P.gear)/512+o[1]/512*sz;c.save();c.translate(o[0]/512*sz,gy);c.rotate(T0*.35);{const gf=auFit(au,cellPx,sz);c.scale(gf,gf)}c.globalAlpha=A;c.drawImage(au,-sz/2,-sz*P.gear/512,sz,sz);c.restore()}else if(P.halo&&SPR[t.uid].halo){const hx=-sz*.13,cy=-sz*.3,z=sz*1.05;c.save();c.translate(hx,cy);c.rotate(T0*.08);c.globalAlpha=A*(.85+.15*k);c.drawImage(SPR[t.uid].halo,-z/2,-z/2,z,z);c.restore()}else if(P.halo){const hx=-sz*.13,cy=-sz*.3,Rg=sz*.5,g=c.createRadialGradient(hx,cy,sz*.03,hx,cy,Rg);g.addColorStop(0,'rgba(255,245,200,.95)');g.addColorStop(.32,'rgba(255,190,80,.6)');g.addColorStop(.68,'rgba(255,120,40,.2)');g.addColorStop(1,'rgba(255,90,30,0)');c.globalAlpha=A*(.85+.15*k);c.fillStyle=g;c.beginPath();c.arc(hx,cy,Rg,0,7);c.fill();c.save();c.translate(hx,cy);c.rotate(T0*.25);c.globalAlpha=A*.55;c.strokeStyle='rgba(255,210,110,.9)';c.lineCap='round';for(let r=0;r<12;r++){const a=r*Math.PI/6,l=sz*(.38+.08*Math.sin(T0*2+r));c.lineWidth=sz*(r%2?.018:.03);c.beginPath();c.moveTo(Math.cos(a)*sz*.2,Math.sin(a)*sz*.2);c.lineTo(Math.cos(a)*l,Math.sin(a)*l);c.stroke()}c.restore()} // sun god: a warm halo with slow rays, no disc
    else{c.globalAlpha=A*(P.aA||(P.auo?.95:.5+.1*(t.grade-4)+.1*k));c.drawImage(au,-z/2+o[0]/512*sz,-sz*.406-z*.5+o[1]/512*sz,z,z)}}c.globalAlpha=A} // LV5~8 aura behind the body; LV8: a galaxy disc and rays turn against each other
  if(P.swords&&tw){const so=SPR[t.uid][["orbit","orbit_ready",null,"orbit_recover"][f]];if(so)c.drawImage(so,-sz/2,-sz*232/256-(f===0?Math.sin(performance.now()/500+tw.id)*sz*.015:0),sz,sz)} // LV6 wind: three floating swords behind her
  const wpn=P.wpn&&SPR[t.uid].wpn,wq=f===2&&tw&&tw.dg&&P.wpn&&P.wpn.d?P.wpn.d[tw.dg]:P.wpn&&P.wpn.p[f],drawW=()=>{const q=wq,g=P.wpn.g;c.save();c.translate((q[0]/512-.5)*sz,(q[1]-464)/512*sz);c.rotate(q[2]*Math.PI/180);const ws=sz*(q[4]||P.wpn.s||1);c.drawImage(wpn,-g[0]/512*ws,-g[1]/512*ws,ws,ws);c.restore()}; // weapon drawn apart from the body: same hammer in every pose
  if(wpn&&!wq[3])drawW();
  const drawSw=()=>{const swd=f===2&&tw&&tw.dg&&SPR[t.uid]["swing_"+tw.dg],sw=f===2&&(swd||SPR[t.uid].swing),sds=swd&&P.dsz?P.dsz[tw.dg]||1:1,sof=swd?(P.doff&&P.doff[tw.dg]||[0,0]):(P.foff?P.foff[2]:[0,0]);if(sw){const q=tw.relAt!=null&&tw.atk>=tw.relAt?(tw.atk-tw.relAt)/3.2:0;if(q<1){const A=c.globalAlpha;c.globalAlpha=A*(1-q*q);c.drawImage(sw,-sz*sds/2+sof[0]/256*sz,-sz*sds*232/256+sof[1]/256*sz,sz*sds,sz*sds);c.globalAlpha=A}}};if(P.swb)drawSw(); /* 12-02: swb = slash trail behind the hero (LV9·10 single melee: the big old trails covered the face) */
  {const di=f===2&&tw&&tw.dg&&SPR[t.uid]["fire_"+tw.dg],ds=di&&P.dsz?P.dsz[tw.dg]||1:1,dof=di&&P.doff&&P.doff[tw.dg]||[0,0];if(di)c.drawImage(di,-sz*ds/2+dof[0]/256*sz,-sz*ds*232/256+dof[1]/256*sz,sz*ds,sz*ds);else{const fo=P.foff?P.foff[f]:[0,0];cell(c,im,f,4,-sz/2+fo[0]/256*sz,-sz*232/256+fo[1]/256*sz,sz,sz)}} // diagonal strike art for monsters above or below
  if(wpn&&wq[3])drawW();
  if(P.front&&tw&&SPR[t.uid].aura_front){const o=P.auo?P.auo[f]:[0,0],A=c.globalAlpha;c.globalAlpha=A*(.5+.08*Math.sin(performance.now()/600+tw.id));{const z=sz*.72;c.drawImage(SPR[t.uid].aura_front,-z/2+o[0]/512*sz,-sz*.406-z/2+o[1]/512*sz,z,z)}c.globalAlpha=A} // LV6 steam and sparks stay still in front
  if(P.orbit&&tw&&SPR[t.uid].aura&&SPR[t.uid].aura_front)c.drawImage(SPR[t.uid].aura_front,-sz/2,-sz*232/256+Math.sin(performance.now()/520)*sz*.012,sz,sz);
  if(!P.swb)drawSw(); // swing trail, fades within 3 frames
  if(tw&&t.grade>=4&&lvOk(LVFX.p)){const A=c.globalAlpha,T0=performance.now()/1000,n=1+(t.grade-4),ps=sz*(.1+.012*(t.grade-4)),go=c.globalCompositeOperation;c.globalCompositeOperation="lighter";for(let e=0;e<n;e++){const q=(T0*(.32+.04*e)+e/n+tw.id*.31)%1,ex=Math.sin(e*2.7+tw.id*1.3)*sz*.26+Math.sin(T0*1.7+e)*sz*.03,ey=-sz*(.08+.62*q);c.globalAlpha=A*Math.sin(q*Math.PI)*.95;c.drawImage(LVFX.p,(t.grade-4)*64,0,64,64,ex-ps/2,ey-ps/2,ps,ps)}c.globalCompositeOperation=go;c.globalAlpha=A} // rising level particles in front
  c.restore();return true;
}
function drawSprite(c,t,x,y,R,ang,kick,tw){
  if(POSE[t.uid])return drawPose(c,t,x,y,R,ang,tw);
  const sp=SPR[t.uid];if(!sp||!sp.idle)return false;
  const sk=SPR_AREA[t.uid]?Math.max(.55,Math.min(1.6,SIZE_GOAL[t.grade]/SPR_AREA[t.uid])):1,sz=R*3.1*sk;c.save();c.translate(x,y);
  c.fillStyle="rgba(20,20,40,.22)";c.beginPath();c.ellipse(0,R*.12,R*.5,R*.36,0,0,7);c.fill();
  if(UPRIGHT.has(t.uid)){if(Math.cos(ang)<-.05)c.scale(-1,1)} // drawn standing up (face visible): mirror toward the target instead of spinning upside down
  else c.rotate(ang);
  if(tw&&tw.atk!=null&&sp.attack){const f=Math.min(5,Math.floor(tw.atk/tw.atkDur*6));cell(c,sp.attack,f,6,-sz/2,-sz/2,sz,sz)}
  else{if(IDLE_FLIP.has(t.uid))c.scale(-1,1);c.drawImage(sp.idle,-sz/2,-sz/2,sz,sz)}
  c.restore();return true;
}
const ANIM={
  has:t=>!!(SPR[t.uid]&&(SPR[t.uid].attack||SPR[t.uid].pose)),
  impact(t,x,y,scale,ang){const sp=SPR[t.uid];if(sp&&sp.hit&&POSE[t.uid]&&POSE[t.uid].blast){S.fx.push({k:"blast",im:sp.hit,x,y,hy:POSE[t.uid].hy||.66,r:t.splash[1]*.85*(has("area_count")?1.3:1)*(S.splK||1),life:9,max:9});return}if(POSE[t.uid]&&POSE[t.uid].noGround)return;if(sp&&sp.hit&&POSE[t.uid]&&POSE[t.uid].ground&&!POSE[t.uid].hit1){S.fx.push({k:"ground",im:sp.hit,x,y,r:t.splash[0]*1.25*(has("area_count")?1.3:1),life:6,max:6});return}if(sp&&sp.hit&&POSE[t.uid]){S.fx.push({k:"hit1",im:sp.hit,x,y,s:scale||1,ang:(ang||0)-(POSE[t.uid].flat?.26:0),life:6,max:6});return}if(!sp||!sp.impact)return;S.fx.push({k:"imp",im:sp.impact,x,y,s:scale,life:7,max:7})},
  release(tw,t){
    let m=tw.pend;if(!m||m.dead||!inRange(t,tw,m)){m=tw.target;if(m&&(m.dead||!inRange(t,tw,m)))m=null;if(!m)m=nearMob(tw,t);}if(!m||m.dead)return; // 준비 동작 중 사거리 밖으로 나간 몹은 안 쏘고, 사거리 안의 다른 몹을 쏜다
    if(t.aura){fire(tw,t,m);ANIM.impact(t,m.x,m.y,.7);return} // magic bolt
    const mode=MODE[t.uid]||"proj",R=TS*HERO_R;
    if(mode==="lob"&&POSE[t.uid]){if(!POSE[t.uid].stones&&t.area)m=crowdMob(tw,t,m);tw.pend=m;if(Math.abs(m.x-tw.x)>6)tw.face=m.x<tw.x?-1:1;if(POSE[t.uid].diag){tw.dg=dgOf(tw,m);if(tw.dg&&!POSE[t.uid].diag[tw.dg])tw.dg=null} // face where the shot goes before finding the muzzle; turn to the up/down pose only when the monster is more above/below than beside (2 right 2 up = side shot, 1 right 2 up = up shot)
      const P=POSE[t.uid],[x,y]=tipOf(tw,t),shoot=(o,ex)=>{const D=Math.hypot(o.x-x,(o.y-y)*TILT),n=Math.max(P.fmin||4,Math.round(D/CELL*P.fs));S.proj.push({fly:1,tw,t,m:o,x,y,tx:o.x,ty:o.y,n,n0:n,D,arc:P.lob||0,age:0,a:Math.atan2((o.y-y)*TILT,o.x-x),...ex})};
      if(P.stones){const fc=tw.face||1,off=o=>(Math.abs(o.x-tw.x)<CELL*.3||Math.sign(o.x-tw.x)===fc)?0:1e6,ts=S.mons.filter(o=>!o.dead&&inRange(t,tw,o)).sort((a,b)=>off(a)+Math.hypot(a.x-m.x,a.y-m.y)-off(b)-Math.hypot(b.x-m.x,b.y-m.y)).slice(0,P.stones).filter(o=>!off(o));if(!ts.length)ts.push(m);for(const o of ts)shoot(o,{single:1,stone:1});if(P.flash)S.fx.push({k:"mflash",x,y,a:Math.atan2((m.y-y)*TILT,m.x-x),s:P.flash,life:4,max:4});return} // LV1: three pebbles, one per monster, the same damage each
      if(P.flash)S.fx.push({k:"mflash",x,y,a:Math.atan2((m.y-y)*TILT,m.x-x),s:P.flash,life:4,max:4});
      if(P.twin){const o2=S.mons.filter(o=>!o.dead&&o!==m&&inRange(t,tw,o)).sort((a,b)=>Math.hypot(a.x-m.x,a.y-m.y)-Math.hypot(b.x-m.x,b.y-m.y))[0];shoot(m,{pk:.55,sk:.75});shoot(o2||m,{pk:.55,sk:.75,delay:1});return} // LV4: two barrels, two slugs, two smaller blasts
      shoot(m);return} // mid-range: the shot leaves the weapon tip, flies (or lobs) and bursts where it lands (aimed at the middle of the crowd)
    if(mode==="melee"&&POSE[t.uid]&&POSE[t.uid].mz){m=frontMob(tw,t)||m;tw.pend=m;if(Math.abs(m.x-tw.x)>6)tw.face=m.x<tw.x?-1:1;if(POSE[t.uid].diag){tw.dg=dgOf(tw,m);if(tw.dg&&!POSE[t.uid].diag[tw.dg])tw.dg=null} // monster above → strike up-diagonal, below → down-diagonal, beside → the side strike
      const P=POSE[t.uid],[x,y0]=tipOf(tw,t),u=TS*HERO_R/K*P.k/256/TILT,y=tw.dg?y0:Math.max(y0-u*(P.cut?42:16),Math.min(y0+u*(P.cut?62:16),m.y-Math.abs(m.x-x)*.22/TILT));if(P.fan){const R0=t.splash[2],ts=S.mons.filter(o=>!o.dead&&Math.hypot(o.x-m.x,o.y-m.y)<=R0).sort((a,b)=>Math.hypot(a.x-m.x,a.y-m.y)-Math.hypot(b.x-m.x,b.y-m.y)).slice(0,mh(t)); // LV6 wind: one sword per monster, the same damage each
      for(const o of ts)S.proj.push({fly:1,single:1,tw,t,m:o,x,y,tx:o.x,ty:o.y,n:3,age:0,a:Math.atan2((o.y-y)*TILT,o.x-x)});return}
      const fy=tw.y+TS*HERO_R/K*(POSE_FOOT+(P.dy||0))/TILT,G=P.gfx?{gx:x,gy:(P.gtip||tw.dg)?y0:fy,dg:tw.dg}:{};if(P.reach&&G.gx!=null){G.gx+=(m.x-G.gx)*P.reach;G.gy+=(m.y+monR(m)*.6-G.gy)*P.reach} // reach: the blow lands nearer the monster (long weapons, big lunges)
      S.proj.push({fly:1,tw,t,m,x,y,tx:m.x,ty:m.y,n:P.gfx?1:3,age:0,a:Math.atan2((m.y-y)*TILT,m.x-x),...G});return} // the strike leaves the weapon and lands 3 frames later (ground slams: the moment the weapon hits the ground) (gfx: the ground breaks where the weapon hits it, and the shards fly from there)
    if(mode==="melee"){fire(tw,t,m,true);ANIM.impact(t,m.x,m.y,t.area&&t.splash[2]>0?(t.splash[2]*2+40)/96:1,Math.atan2((m.y-tw.y)*TILT,m.x-tw.x));return}
    if(mode==="flame"||mode==="spray"){fire(tw,t,m,true);const a=Math.atan2(m.y-tw.y,m.x-tw.x);
      S.fx.push({k:"flame",pal:mode==="spray"?(t.uid===46?"gas":"acid"):"fire",x:tw.x+Math.cos(a)*22,y:tw.y+Math.sin(a)*22,x2:m.x+Math.cos(a)*14,y2:m.y+Math.sin(a)*14,life:10,max:10});
      ANIM.impact(t,m.x,m.y,(t.splash[2]*2+40)/96);return}
    if(mode==="self"){fire(tw,t,m,true);ANIM.impact(t,tw.x,tw.y,(t.splash[2]*2+40)/96);return}
    if(mode==="targeted"){if(t.slow)for(const o of S.mons)if(!o.dead&&Math.hypot(o.x-m.x,o.y-m.y)<=t.splash[2]+monR(o)){o.slowT=t.slow.dur;o.slowV=Math.min(.7,t.slow.v*(1+.05*(lvl(t)-3)))}fire(tw,t,m,true);ANIM.impact(t,m.x,m.y,(t.splash[2]*2+40)/96);return}
    if(mode==="line"){fire(tw,t,m,true);return}
    if(mode==="ray"){const P=POSE[t.uid],[x,y]=tipOf(tw,t),hit=SPR[t.uid].hit,ang=Math.atan2((m.y-y)*TILT,m.x-x);
      fire(tw,t,m,true);S.fx.push({k:"ray",x,y,x2:m.x,y2:m.y,c:FXCOL[t.uid],life:5,max:5});if(hit)S.fx.push({k:"hit1",im:hit,x:m.x,y:m.y,ang,life:6,max:6});return}
    const n=t.uid===82?(t.shots||8):1,spd=PSPD[t.uid]||24,mx=tw.x+Math.cos(tw.ang)*R*.9/K,my=tw.y+Math.sin(tw.ang)*R*.9/K;
    for(let k=0;k<n;k++)S.proj.push({tw,t,m,x:mx,y:my,tx:m.x,ty:m.y,spd,f:1,bounce:t.weapon.startsWith("Glave")?mh(t)-1:0,hit:new Set(),age:0,wob:n>1?(k-n/2)*.35:0,delay:n>1?k*1.2:0,bee:n>1});
  },
  stepProj(){
    for(const p of S.proj){
      if(p.delay>0){p.delay--;continue}
      if(p.xfer){p.age++;if(!p.o.dead){p.ex=p.o.x;p.ey=p.o.y}else if(p.ex==null){p.ex=p.x;p.ey=p.y}if(p.age>=p.n){p.done=true;areaVis(p.t,p.tw,p.o,p.v,p.cr,p.g,false)}continue} // visual only: damage was already dealt
      if(p.fly&&p.single){if(!p.m.dead){p.tx=p.m.x;p.ty=p.m.y}p.a=Math.atan2((p.ty-p.y)*TILT,p.tx-p.x)||p.a;p.x+=(p.tx-p.x)/p.n;p.y+=(p.ty-p.y)/p.n;p.age++;if(--p.n<=0){p.done=true;const g=p.t.grade||0;if(!p.m.dead){S.src=p.t;S.hitL=[];damage(p.m,hitDmg(p.t)*p.t.factor*(p.tw.bPow||1),p.t.dtype);const L=S.hitL;S.hitL=null;for(const[o,v,cr]of L){if(p.stone){o.hitT=5;S.fx.push({k:"pebble",x:o.x,y:o.y,life:8,max:8});if(!cr&&v>0)dmgNum(o.x,o.y,v,g)}else areaVis(p.t,p.tw,o,v,cr,g,true)}}if(!p.stone)hitBoom(p.tx,p.ty,g)}continue} // one sword (or pebble), one monster, full hit
      if(p.fly){if(!p.m.dead){p.tx=p.m.x;p.ty=p.m.y}p.a=Math.atan2((p.ty-p.y)*TILT,p.tx-p.x)||p.a;p.x+=(p.tx-p.x)/p.n;p.y+=(p.ty-p.y)/p.n;p.age++;if(--p.n<=0){p.done=true;const g=p.t.grade||0;let d=0,L=null;if(!p.m.dead){S.crit=0;S.hitV=0;S.hitC=0;if(p.t.area)S.hitL=L=[];S.dmK=p.pk||1;S.splK=p.sk||1;if(POSE[p.t.uid].side){const fc=p.tw.face||1,tx=p.tw.x,ty=p.tw.y,vx=p.dg?fc*.7:fc,vy=p.dg==="up"?-.7:p.dg==="down"?.7:0;S.splF=o=>o===p.m||(o.x-tx)*vx+(o.y-ty)*TILT*vy>=8}fire(p.tw,p.t,p.m,true);S.dmK=1;S.splF=null;S.hitL=null;d=S.crit?0:S.hitV}const GX=p.gx??p.tx,GY=p.gy??p.ty;S.splK=p.sk||1;ANIM.impact(p.t,GX,GY,1+.04*g,p.a);S.splK=1;hitBoom(GX,GY,g);{const PP=POSE[p.t.uid];if(PP.bigCut){S.fx.push({k:"bigcut",x:p.tx,y:p.ty,a:p.a,life:13,max:13});S.shk=Math.max(S.shk||0,8);if(!p.m.dead){p.m.stopT=5;p.m.hitT=7}}if(PP.slam){S.fx.push({k:"slam",x:GX,y:GY,x2:1,r:p.t.splash[2],life:12,max:12});S.shk=Math.max(S.shk||0,13)}} // LV8: a big golden cut / a ground-shaking sun slam
if(L&&POSE[p.t.uid].sweep&&L.length){const pts=L.map(([o])=>[o.x,o.y-monR(o)*.9]),dx=p.tx-p.tw.x,dy=p.ty-p.tw.y,d=Math.hypot(dx,dy)||1,ux=-dy/d,uy=dx/d;pts.sort((a,b)=>(a[0]*ux+a[1]*uy)-(b[0]*ux+b[1]*uy));S.fx.push({k:"sweep",pts,bx:dx/d,by:dy/d,x2:1,life:9,max:9})} // axe: one thick slash across every monster it hit
      if(L){const XF=POSE[p.t.uid].xfer;for(const[o,v,cr]of L){if(XF&&(o!==p.m||p.gx!=null)){o.hitT=0;S.proj.push({xfer:XF,t:p.t,tw:p.tw,o,v,cr,g,sx:p.gx??p.tx,sy:p.gy??p.ty,x:p.gx??p.tx,y:p.gy??p.ty,n:XF==="dust"?6:4,age:0});continue}areaVis(p.t,p.tw,o,v,cr,g,o===p.m)}}else if(d>0)dmgNum(p.tx,p.ty,d,g)}continue}
      p.age++;if(p.m&&!p.m.dead){p.tx=p.m.x;p.ty=p.m.y}
      const dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy);p.a=Math.atan2(dy,dx);
      if(d<=p.spd||p.age>120){p.x=p.tx;p.y=p.ty;ANIM.arrive(p);p.done=true;continue}
      const w=p.bee?Math.sin(p.age*.5+p.wob*4)*.6:0;p.x+=Math.cos(p.a+w)*p.spd;p.y+=Math.sin(p.a+w)*p.spd;
    }
    S.proj=S.proj.filter(p=>!p.done);
  },
  arrive(p){
    const t=p.t,raw=hitDmg(t)*t.factor*p.f*(p.tw&&p.tw.bPow||1);S.src=t;
    if(t.curse){const cv=t.curse.v*(1+.05*(lvl(t)-3));for(const o of S.mons)if(!o.dead&&Math.hypot(o.x-p.x,o.y-p.y)<=t.splash[2]+monR(o)){o.curseT=t.curse.dur;o.curseV=cv}}
    if(t.splash[2]>0){splash(t,p.x,p.y,raw);ANIM.impact(t,p.x,p.y,(t.splash[2]*2+40)/96)}
    else{if(p.m&&!p.m.dead){damage(p.m,raw,t.dtype);if(t.exp==="Corrosive_Acid"&&!p.m.dead){p.m.acid=Math.min(9,p.m.acid+1);p.m.acidT=240}}
      ANIM.impact(t,p.x,p.y,p.bee?.5:1)}
    if(p.bounce>0&&p.m){p.hit.add(p.m);let best=null,bd=96*96;for(const o of S.mons){if(o.dead||p.hit.has(o))continue;const q=(o.x-p.x)**2+(o.y-p.y)**2;if(q<bd){bd=q;best=o}}
      if(best)S.proj.push({...p,m:best,tx:best.x,ty:best.y,f:p.f/3,bounce:p.bounce-1,age:0,done:false})}
  },
  lineFx(tw,t,ex,ey){const sp=SPR[t.uid];const L=Math.hypot(ex-tw.x,ey-tw.y),n=Math.floor(L/26);
    for(let i=1;i<=n;i++){const f=i/n;S.fx.push({k:"spike",im:sp&&sp.proj,v:i%2,x:tw.x+(ex-tw.x)*f,y:tw.y+(ey-tw.y)*f,life:9+i,max:9+i,del:i})}
    ANIM.impact(t,ex,ey,.8)},
};

// ---------- tower art ----------
/* 12-04 사용자: 오라가 칸을 넘어 퍼짐 → 그림의 보이는 부분이 한 칸(AURA_CELLS) 안에 들어오게 줄임 */
const AURA_CELLS=1.25;const HERO_R=1.22; /* 12-04 사용자: 캐릭터가 칸 밖으로 삐죽 → 1.38→1.22 (판 위 영웅 크기) */function auFit(im,cellPx,zPx){if(im._v==null){try{const w=im.naturalWidth,h=im.naturalHeight,q=document.createElement("canvas");q.width=w;q.height=h;const g=q.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0);const d=g.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=0,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>25){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}im._v=x1>x0?Math.max((x1-x0+1)/w,(y1-y0+1)/h):1}catch(e){im._v=1}}return Math.min(1,AURA_CELLS*cellPx/(zPx*im._v))}
function drawTower(c,t,x,y,R,ang,time,kick,tw){
  if(drawSprite(c,t,x,y,R,ang,kick,tw))return;
  const g=GCOL[t.grade],acc=`hsl(${t.hue} 85% 62%)`;
  c.save();c.translate(x,y);
  // fixed square grade plate; only the weapon rotates
  {c.fillStyle="#18252c";c.fillRect(-R*.9,-R*.9,R*1.8,R*1.8);c.strokeStyle=g;c.lineWidth=R*.08;c.strokeRect(-R*.9,-R*.9,R*1.8,R*1.8)}
  // head
  c.rotate(ang);c.translate(-(kick||0)*R*.03,0);c.scale(R,R);
  const H=HEADS[t.head]||HEADS.rifle;H(c,g,acc,time,t);
  c.restore();
}
function P(c,pts,fill,stroke,lw){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||.05;c.stroke()}}
function rect(c,x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
function disc(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=fill;c.fill()}
const DARK="#22323b",MID="#3a505c",LIGHT="#c9d6dc";
const HEADS={
 blade(c,g,a){P(c,[[-.2,-.15],[.9,-.05],[.95,0],[.9,.05],[-.2,.15]],LIGHT,g,.04);P(c,[[-.1,-.5],[.5,-.3],[.55,-.22],[0,-.2]],a);P(c,[[-.1,.5],[.5,.3],[.55,.22],[0,.2]],a);disc(c,0,0,.28,MID);disc(c,0,0,.14,g)},
 spike(c,g,a){disc(c,-.05,0,.38,MID);for(const s of[-.22,0,.22])P(c,[[.2,s-.07],[.85-Math.abs(s),s],[.2,s+.07]],LIGHT);disc(c,-.05,0,.2,a)},
 laser(c,g,a){rect(c,0,-.08,.95,.16,LIGHT);rect(c,.82,-.13,.1,.26,a);disc(c,0,0,.36,MID);disc(c,0,0,.18,a)},
 grenade(c,g,a){rect(c,0,-.2,.7,.4,MID);rect(c,.55,-.24,.18,.48,LIGHT);disc(c,-.05,0,.38,DARK);disc(c,-.05,0,.25,a)},
 twin(c,g,a){rect(c,0,-.26,.85,.13,LIGHT);rect(c,0,.13,.85,.13,LIGHT);P(c,[[-.4,-.35],[.25,-.3],[.25,.3],[-.4,.35]],MID,g,.04);disc(c,-.05,0,.12,a)},
 cannon(c,g,a,_,t){const w=t.grade>=2?.22:.17;rect(c,.05,-w,.95,w*2,LIGHT);rect(c,.8,-w-.05,.2,w*2+.1,MID);disc(c,0,0,.44,MID);disc(c,0,0,.3,DARK);disc(c,0,0,.16,a)},
 glaive(c,g,a,time){c.rotate(time*.25);for(let k=0;k<3;k++){c.rotate(Math.PI*2/3);P(c,[[0,-.12],[.85,-.05],[.6,.25],[0,.12]],k?LIGHT:a,g,.03)}disc(c,0,0,.18,MID)},
 rifle(c,g,a){rect(c,0,-.08,.85,.16,LIGHT);rect(c,.1,-.25,.35,.1,a);disc(c,-.05,0,.33,MID);disc(c,-.05,0,.15,g)},
 orb(c,g,a,time,t){const p=1+Math.sin(time*.15)*.08;c.save();c.globalAlpha=.25;disc(c,0,0,.75*p,a);c.restore();disc(c,0,0,.48*p,a);disc(c,-.12,-.12,.16,"#fff");c.strokeStyle=g;c.lineWidth=.05;c.beginPath();c.ellipse(0,0,.7,.25,time*.05,0,7);c.stroke()},
 mortar(c,g,a){P(c,[[-.45,-.4],[.3,-.4],[.45,0],[.3,.4],[-.45,.4]],MID,g,.04);disc(c,.15,0,.3,DARK);disc(c,.15,0,.2,LIGHT);disc(c,.15,0,.1,a)},
 prism(c,g,a,time){P(c,[[.75,0],[-.35,-.55],[-.35,.55]],a,g,.05);P(c,[[.45,0],[-.15,-.25],[-.15,.25]],"#ffffffaa")},
 shock(c,g,a,time){for(let k=0;k<3;k++){c.strokeStyle=k%2?a:g;c.lineWidth=.07;c.beginPath();c.arc(0,0,.25+k*.18,time*.1+k,time*.1+k+4.2);c.stroke()}disc(c,0,0,.18,LIGHT)},
 sniper(c,g,a){rect(c,0,-.06,1.1,.12,LIGHT);rect(c,.15,-.24,.45,.12,a);rect(c,1.0,-.1,.1,.2,g);disc(c,-.1,0,.3,MID)},
 venom(c,g,a){disc(c,-.15,0,.45,"#2f5a3a");disc(c,-.15,0,.3,a);rect(c,.2,-.1,.6,.2,MID);disc(c,.82,0,.11,a);disc(c,-.3,-.15,.08,"#ffffff88")},
 gatling(c,g,a,time,t){disc(c,-.05,0,.4,MID);for(let k=0;k<6;k++){const o=Math.sin(time*.6+k)*.16;rect(c,.15,o-.04,.8,.08,k%2?LIGHT:a)}rect(c,.85,-.22,.12,.44,DARK)},
 tentacle(c,g,a,time){c.lineCap="round";for(const s of[-.3,0,.3]){c.strokeStyle=s?a:LIGHT;c.lineWidth=.12;c.beginPath();c.moveTo(0,s*.5);for(let k=1;k<=6;k++)c.lineTo(k*.14,s*.5+Math.sin(time*.2+k+s*5)*.1+s*k*.04);c.stroke()}disc(c,-.05,0,.32,"#3c2a35")},
 flame(c,g,a,time){disc(c,-.2,0,.4,MID);rect(c,0,-.13,.7,.26,LIGHT);const f=.2+Math.random()*.1;P(c,[[.7,-.14],[1+f,0],[.7,.14]],"#ff9a3c");rect(c,-.5,-.38,.3,.76,a)},
 missile(c,g,a){P(c,[[-.4,-.45],[.4,-.45],[.5,0],[.4,.45],[-.4,.45]],MID,g,.04);for(const[x,y]of[[.2,-.22],[.2,.22],[-.15,-.22],[-.15,.22]]){P(c,[[x-.12,y-.08],[x+.15,y],[x-.12,y+.08]],a)}},
 bag(c,g,a){P(c,[[-.5,.1],[-.35,-.45],[.35,-.45],[.5,.1],[.3,.5],[-.3,.5]],"#c99a2e",g,.05);rect(c,-.25,-.55,.5,.12,a);c.fillStyle="#3a2a08";c.font="bold .5px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText("福",0,.05)},
 hangar(c,g,a){P(c,[[.9,0],[.2,-.5],[-.6,-.42],[-.75,0],[-.6,.42],[.2,.5]],MID,g,.05);rect(c,-.4,-.08,.9,.16,a);disc(c,-.3,0,.15,LIGHT)},
 crown(c,g,a){P(c,[[-.45,.35],[-.5,-.4],[-.2,-.1],[0,-.5],[.2,-.1],[.5,-.4],[.45,.35]],a,g,.05);for(const s of[-.25,.25])P(c,[[.3,s-.06],[.95,s*.6],[.3,s+.06]],LIGHT)},
};
const ICON={},ICON0={}; // ICON0: without badges, for tiny lists
function makeIcons(){for(const t of TOWERS){const cv=document.createElement("canvas");cv.width=cv.height=96;const c=cv.getContext("2d");POSE[t.uid]?drawTower(c,t,48,66,38,-Math.PI/4,10,0):drawTower(c,t,48,46,42,-Math.PI/4,10,0);ICON0[t.i]=cv.toDataURL();if(!mark(c,t,16,80,15)){badge(c,t.upg,13,84,10.5);badge(c,typeKey(t),83,84,10.5)}ICON[t.i]=cv.toDataURL()}}

// ---------- rendering ----------
const cv=$("cv"),ctx=cv.getContext("2d");
// the board is drawn lying back: everything on the ground is squashed vertically by TILT, standing things are drawn upright with bb(). 1 = the old flat top view
const TILT=.8,WALL=TILT<1?.8:0; // WALL: front face of the board, in TS
const bb=(c,x,y,f)=>{c.save();c.translate(x,y);c.scale(1,1/TILT);c.translate(-x,-y);f();c.restore()};
let TS=36,K=TS/WT; // canvas px per tile, world→canvas
let mapLayer=null;
const UPG_IMG={};for(const[k,v]of Object.entries(UPG_ICON)){UPG_IMG[k]=new Image();UPG_IMG[k].src=`ui/icons/icon_${v}.svg`}
const STAT_IMG={};for(const k of["status_slow","status_curse","status_poison","status_burn","status_stun","buff_speed","buff_power"]){STAT_IMG[k]=new Image();STAT_IMG[k].src=`ui/status/${k}.png`}
const BADGE=new Image();BADGE.src="ui/badge_merge.png";
// themed boards, one per 20 waves (all drawn from 3D at the game angle, same cells and path): 1~20 forest, cave, country, city, sea, snow, desert, volcano, dino, 181~200 Mars, 201~ space (endless). cy: entrance foot, in TS
const THEMES=[{id:"map_meadow",name:"숲",d3:1,cx:1.0,cy:1.38,goal:1},{id:"map_cave",name:"동굴",d3:1,cy:1.6},{id:"map_country",name:"시골",d3:1,cy:1.66},{id:"map_city",name:"도시",d3:1,cy:1.66},{id:"map_sea",name:"바다",d3:1},{id:"map_snow",name:"설원",d3:1,cy:1.5},{id:"map_desert",name:"사막",d3:1,cy:1.66},{id:"map_volcano",name:"화산",d3:1},{id:"map_dino",name:"공룡시대",d3:1,cy:1.66},{id:"map_mars",name:"화성",d3:1,cy:1.5},{id:"map_space",name:"우주",d3:1,cy:1.66}];
const bgOf=th=>`ui/maps/${th.id}/bg3d.${th.id==="map_meadow"?"jpg":"webp"}`; /* 12-07 숲만 jpg(입자 많아 WebP가 뭉갬), 나머지 10맵 WebP */
function themeLoad(k){const th=THEMES[k];if(!th||th.img)return;th.img=new Image();th.img.onload=()=>{if(MAP_TEXTURE===th.img)mapLayer=null};th.img.src=th.d3?`ui/maps/${th.id}/floor.webp`:`ui/maps/${th.id}/board.jpg`;new Image().src=bgOf(th);
  {th.gim=new Image();th.gim.src=`ui/maps/${th.id}/goal.webp`;if(th.goal){th.gglow=new Image();th.gglow.src=`ui/maps/${th.id}/goal_glow.webp`}}} // d3: drawn from 3D at the game angle (floor with its own height + a standing cave)
document.body.classList.add("d3");themeLoad(0);themeLoad(1); // later maps load a few waves before they are needed
let MAP_TEXTURE=THEMES[0].img,themeI=0,oldLayer=null,fadeT=0;
const themeOf=wi=>Math.min(10,Math.floor(wi/20));
function setTheme(k,announce){
  themeLoad(k);
  if(k===themeI&&!announce&&MAP_TEXTURE===THEMES[k].img)return;
  if(announce&&mapLayer){oldLayer=mapLayer;fadeT=1}
  themeI=k;MAP_TEXTURE=THEMES[k].img;mapLayer=null;document.documentElement.style.setProperty("--themeBg",`url(${bgOf(THEMES[k])})`);document.body.classList.toggle("d3",!!THEMES[k].d3);
  if(announce){let el=$("regionBan");if(!el){el=document.createElement("img");el.id="regionBan";el.className="regionBan";el.alt="";document.querySelector(".stage").appendChild(el)}
    el.src=`ui/maps/${THEMES[k].id}/banner.png`;el.alt=THEMES[k].name;el.classList.remove("show");setTimeout(()=>{void el.offsetWidth;el.classList.add("show");sfx("rare")},1700);log(`새 지역 · ${THEMES[k].name}`,"good")}
}

const MQ=matchMedia("(max-width:700px)");
const TOPM=1.95; // empty band above the board (in TS): heads and HP bars on the top road are not cut off
const TOPPX=()=>Math.round(TOPM*TS);
function sizeCanvas(){TS=MQ.matches?84:48;K=TS/WT;cv.width=COLS*TS;cv.height=Math.round((ROWS*TILT+WALL)*TS)+TOPPX();mapLayer=null}
sizeCanvas();MQ.addEventListener?.("change",()=>{sizeCanvas();closeSheet()});
function buildMap(){
  mapLayer=document.createElement("canvas");mapLayer.width=cv.width;mapLayer.height=ROWS*TS+Math.ceil(WALL*TS/TILT);const c=mapLayer.getContext("2d");
  if(!THEMES[themeI].d3){c.fillStyle="#F3DFAF";c.fillRect(0,0,cv.width,(cv.height-TOPPX()))} // a 3D floor is see-through outside the path, so the lawn behind joins it
  if(MAP_TEXTURE.complete&&MAP_TEXTURE.naturalWidth){if(THEMES[themeI].d3){c.imageSmoothingQuality="high";c.drawImage(MAP_TEXTURE,0,0,cv.width,(ROWS+WALL/TILT)*TS);return}
    c.drawImage(MAP_TEXTURE,0,0,COLS*TS,ROWS*TS);if(TILT<1)raiseMap(c);return}
  // sandy path ring
  c.fillStyle="#FBEBC6";c.beginPath();c.roundRect(TS*.25,TS*.25,cv.width-TS*.5,(cv.height-TOPPX())-TS*.5,TS*.8);c.fill();
  c.strokeStyle="rgba(196,150,80,.35)";c.lineWidth=TS*.08;c.beginPath();c.roundRect(TS*.25,TS*.25,cv.width-TS*.5,(cv.height-TOPPX())-TS*.5,TS*.8);c.stroke();
  // grass field with slot cells
  const gx=TS*2,gy=TS*2,gw=cv.width-TS*4,gh=(cv.height-TOPPX())-TS*4;
  c.fillStyle="rgba(150,110,50,.18)";c.beginPath();c.roundRect(gx-TS*.06,gy+TS*.06,gw+TS*.12,gh+TS*.1,TS*.4);c.fill();
  const g=c.createLinearGradient(0,gy,0,gy+gh);g.addColorStop(0,"#A6DFB2");g.addColorStop(1,"#84CC9B");c.fillStyle=g;c.beginPath();c.roundRect(gx,gy,gw,gh,TS*.4);c.fill();
  c.strokeStyle="#5DAA79";c.lineWidth=TS*.07;c.stroke();
  for(const s of SLOTS){const X=s.x*K,Y=s.y*K,a=TS*.9;c.fillStyle="rgba(255,255,255,.16)";c.beginPath();c.roundRect(X-a,Y-a,a*2,a*2,TS*.28);c.fill();
    c.strokeStyle="rgba(255,255,255,.4)";c.lineWidth=Math.max(1.5,TS*.035);c.setLineDash([TS*.12,TS*.1]);c.stroke();c.setLineDash([])}
}
// solid look: the grass becomes a raised block (front face + shadow on the road) and the whole board gets a front wall
const wallTone=(a,k)=>`rgb(${a.map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join(",")})`;
function avgCol(im,sx,sy,sw,sh){const q=document.createElement("canvas");q.width=q.height=1;const x=q.getContext("2d",{willReadFrequently:true});x.imageSmoothingQuality="high";x.drawImage(im,sx,sy,sw,sh,0,0,1,1);try{return[...x.getImageData(0,0,1,1).data].slice(0,3)}catch(e){return[120,120,90]}}
function raiseMap(c){
  const im=MAP_TEXTURE,u=im.naturalWidth/COLS,W=COLS*TS,H=ROWS*TS,top=avgCol(im,3*u,(ROWS-3.4)*u,(COLS-6)*u,u),road=avgCol(im,3*u,(ROWS-1.4)*u,(COLS-6)*u,u*.8);
  const x0=2*TS,x1=W-2*TS,y0=2*TS,y1=H-2*TS,h=TS*.5/TILT,lip=TS*.11/TILT;
  const lg=(a,b,x,y,x2,y2)=>{const g=c.createLinearGradient(x,y,x2,y2);g.addColorStop(0,a);g.addColorStop(1,b);return g};
  const wall=(x,y,w,hh,col,n)=>{c.fillStyle=lg(wallTone(col,.72),wallTone(col,.42),0,y,0,y+hh);c.fillRect(x,y,w,hh);
    c.strokeStyle="rgba(0,0,0,.22)";c.lineWidth=TS*.035;const rows=hh>TS*.6?2:1,rh=hh/rows;
    for(let r=0;r<rows;r++){if(r){c.beginPath();c.moveTo(x,y+r*rh);c.lineTo(x+w,y+r*rh);c.stroke()}for(let k=0;k<n;k++){const px=x+w/n*(k+(r%2?.5:0));if(px<=x+1)continue;c.beginPath();c.moveTo(px,y+r*rh);c.lineTo(px,y+(r+1)*rh);c.stroke()}}};
  // shadows on the road
  c.fillStyle=lg("rgba(0,0,0,.34)","rgba(0,0,0,0)",0,y1+h,0,y1+h+TS*.5);c.fillRect(x0,y1+h,x1-x0+TS*.2,TS*.5);
  c.fillStyle=lg("rgba(0,0,0,.30)","rgba(0,0,0,0)",x1,0,x1+TS*.42,0);c.fillRect(x1,y0+TS*.15,TS*.42,y1-y0+h-TS*.15);
  c.fillStyle=lg("rgba(0,0,0,0)","rgba(0,0,0,.16)",x0-TS*.16,0,x0,0);c.fillRect(x0-TS*.16,y0,TS*.16,y1-y0+h);
  // front face of the grass block, with an overhanging scalloped lip
  wall(x0,y1,x1-x0,h,[road[0]*.75+top[0]*.1,road[1]*.7+top[1]*.1,road[2]*.65+top[2]*.1],16);
  c.fillStyle="rgba(0,0,0,.25)";c.fillRect(x0,y1,x1-x0,lip*1.7);
  const n=22,sw=(x1-x0)/n;c.fillStyle=wallTone(top,.86);c.beginPath();c.moveTo(x0,y1-1);for(let k=0;k<n;k++){const d=lip*(.75+.5*((k*7)%3)/2);c.quadraticCurveTo(x0+sw*(k+.5),y1+d*2,x0+sw*(k+1),y1)}c.closePath();c.fill();
  c.fillStyle="rgba(255,255,255,.22)";c.fillRect(x0,y0,x1-x0,TS*.05/TILT);c.fillStyle="rgba(255,255,255,.14)";c.fillRect(x0,y0,TS*.05,y1-y0);
  c.fillStyle="rgba(0,0,0,.14)";c.fillRect(x0,y1-TS*.05,x1-x0,TS*.05);
  // each slot: light from the top, darker toward the front
  for(const s of SLOTS){const X=s.x*K-TS,Y=s.y*K-TS;c.fillStyle="rgba(255,255,255,.10)";c.fillRect(X+TS*.06,Y+TS*.06,TS*1.88,TS*.07);c.fillStyle="rgba(0,0,0,.13)";c.fillRect(X+TS*.06,Y+TS*1.86,TS*1.88,TS*.09)}
  // front wall of the board
  const wh=WALL*TS/TILT;wall(0,H,W,wh,road,12);c.fillStyle=wallTone(road,1.12);c.fillRect(0,H-TS*.04,W,TS*.1/TILT);
}
const TOWER_K=TILT<1?.88:1; // old top-view characters, a little smaller in the lower cells
function render(){ctx.save();ctx.clearRect(0,0,cv.width,cv.height);if(S&&S.shk>.2){ctx.translate((Math.random()-.5)*S.shk,(Math.random()-.5)*S.shk);S.shk*=.8}ctx.translate(0,TOPPX());ctx.scale(1,TILT);try{render0()}finally{ctx.restore()}}
function render0(){
  const c=ctx,time=S?S.frame:0;
  if(!mapLayer)buildMap();c.drawImage(mapLayer,0,0);
  if(oldLayer&&fadeT>0){c.globalAlpha=fadeT;c.drawImage(oldLayer,0,0);c.globalAlpha=1;fadeT-=.02;if(fadeT<=0)oldLayer=null}
  // path flow: moving chevrons show the route direction
  c.save();const step=TS*2.4,off=(time*.9)%step;c.fillStyle="rgba(166,128,64,.24)";
  for(const s of SEG){const ang=Math.atan2(s.b[1]-s.a[1],s.b[0]-s.a[0]),len=s.l*K;for(let d=off;d<len;d+=step){const x=s.a[0]*K+Math.cos(ang)*d,y=s.a[1]*K+Math.sin(ang)*d;
    c.save();c.translate(x,y);c.rotate(ang);c.beginPath();c.moveTo(TS*.22,0);c.lineTo(-TS*.14,-TS*.26);c.lineTo(-TS*.02,0);c.lineTo(-TS*.14,TS*.26);c.closePath();c.fill();c.restore()}}
  c.restore();
  const sp=PATH[0],ex=PATH[PATH.length-1];
  if(!MAP_TEXTURE.naturalWidth){const chip=(x,y,txt,bg)=>{c.font=`700 ${TS*.42}px ${getComputedStyle(document.body).getPropertyValue("--body")}`;const w=c.measureText(txt).width+TS*.5,h=TS*.62;
    c.fillStyle=bg;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,h/2);c.fill();c.fillStyle="#fff";c.textAlign="center";c.textBaseline="middle";c.fillText(txt,x,y+1);c.textBaseline="alphabetic"};
   chip(sp[0]*K,sp[1]*K,"IN","#e0435f");chip(ex[0]*K,ex[1]*K,"OUT","#2f7fe0")}

  if(!S)return;
  // hover
  if(hover&&!hover.tower&&running){c.fillStyle=S.ore>=100?"#ffb54722":"#ff6f7d22";c.fillRect(hover.x*K-TS+4,hover.y*K-TS+4,TS*2-8,TS*2-8);c.strokeStyle=S.ore>=100?"#ffb547":"#ff6f7d";c.lineWidth=2;c.strokeRect(hover.x*K-TS+4,hover.y*K-TS+4,TS*2-8,TS*2-8)}
  // selection range
  // range square: shown for the selected character, and while dragging it shows where it would reach from the slot under the finger
  const drawRange=(wx,wy,rt,mg)=>{if(rt>9)rt=9;const h=(rt+.5)*CELL*K,x0=wx*K-h,y0=wy*K-h,x1=wx*K+h,y1=wy*K+h; /* 12-02: clipped to the board + the goal road above it, so the square never stops short on the monster road */
    c.save();c.beginPath();c.rect(0,0,COLS*WT*K,ROWS*WT*K);c.rect(0,-.95*WT*K,PADX*WT*K,.95*WT*K+1);c.clip();
    c.fillStyle=mg?"rgba(43,196,138,.22)":"rgba(40,130,255,.24)";c.fillRect(x0,y0,x1-x0,y1-y0);c.strokeStyle=mg?"rgba(20,140,95,.9)":"rgba(28,58,96,.85)";c.setLineDash([TS*.25,TS*.18]);c.lineWidth=Math.max(2,TS*.08);c.strokeRect(x0+1,y0+1,x1-x0-2,y1-y0-2);c.setLineDash([]);c.restore()};
  if(tdrag&&tdrag.active){const o=tdrag.over||tdrag.tw.slot;{const tt=TOWERS[tdrag.tw.type];drawRange(o.x,o.y,tt.aura?tt.aura.r:rtOf(tt),!!tt.aura)}}
  else if(S.sel){const tt=TOWERS[S.sel.type];drawRange(S.sel.x,S.sel.y,tt.aura?tt.aura.r:rtOf(tt),!!tt.aura)}
  if(S.powSlots&&S.powSlots.length){const pz=.55+.25*Math.sin(time*.12);for(const i of S.powSlots){const sl=SLOTS[i];if(!sl)continue;const x=sl.x*K-TS+3,y=sl.y*K-TS+3,w=TS*2-6;c.save();c.fillStyle=`rgba(255,200,40,${.22*pz+.08})`;c.fillRect(x,y,w,w);c.strokeStyle=`rgba(255,215,60,${pz})`;c.lineWidth=Math.max(2,TS*.09);c.strokeRect(x,y,w,w);c.restore()}} /* 12-09 강화 칸: 이 칸 영웅 공격력 2배 */
  const tc={};for(const tw of S.towers)if(!tw.lock)tc[tw.type]=(tc[tw.type]||0)+1;
  const far=m=>TILT<1&&m.y<WT*2,near=S.mons.filter(m=>!far(m)).sort((a,b)=>a.y-b.y),tws=TILT<1?[...S.towers].sort((a,b)=>a.y-b.y):S.towers;
  if(TILT<1){drawStart(c);for(const m of S.mons)if(far(m)&&m.d<WT*1.6)drawMon(c,m,time);for(const m of S.mons)if(far(m)&&m.d>=WT*1.6)drawMon(c,m,time)}
  for(const tw of tws)bb(c,tw.x*K,tw.y*K,()=>{const dragging=tdrag&&tdrag.active&&tdrag.tw===tw;if(dragging)c.globalAlpha=.35;drawTower(c,TOWERS[tw.type],tw.x*K,tw.y*K,TS*HERO_R*(POSE[TOWERS[tw.type].uid]?1:TOWER_K),tw.ang,time,tw.kick,tw);c.globalAlpha=1});
  if(tdrag&&tdrag.active){const o=tdrag.over;if(o&&o!==tdrag.tw.slot){c.fillStyle=o.tower?"rgba(255,194,58,.28)":"rgba(78,240,176,.28)";c.strokeStyle=o.tower?"#ffc23a":"#4ef0b0";c.lineWidth=3;c.fillRect(o.x*K-TS+3,o.y*K-TS+3,TS*2-6,TS*2-6);c.strokeRect(o.x*K-TS+3,o.y*K-TS+3,TS*2-6,TS*2-6)}
    c.globalAlpha=.9;bb(c,tdrag.cx,tdrag.cy/TILT,()=>drawTower(c,TOWERS[tdrag.tw.type],tdrag.cx,tdrag.cy/TILT-TS*.4,TS*HERO_R,tdrag.tw.ang,time,0,null));c.globalAlpha=1}
  // small upgrade-line badge under each character (sword = 근접, gun = 사격, cannon = 범위)
  for(const tw of S.towers){if(tw.conc)bb(c,tw.x*K,tw.y*K,()=>{const bx=tw.x*K-TS*.7,by=tw.y*K-TS*.72;c.font=`900 ${TS*.38}px "Pretendard Variable",sans-serif`;c.textAlign="center";c.textBaseline="middle";c.lineWidth=TS*.1;c.strokeStyle="#5a2a6e";c.strokeText("★"+(tw.conc+1),bx,by);c.fillStyle="#ffe45a";c.fillText("★"+(tw.conc+1),bx,by);c.textBaseline="alphabetic"})}
  if(S.powSlots&&S.powSlots.length)for(const i of S.powSlots){const sl=SLOTS[i];if(!sl)continue;const f=TS*.42,x=sl.x*K-TS+3,y=sl.y*K-f*.575;c.save();c.font=`900 ${f}px "Pretendard Variable",sans-serif`;const w=c.measureText("×2").width+TS*.18;c.fillStyle="#ffd34f";c.strokeStyle="#5a3a00";c.lineWidth=TS*.06;c.beginPath();c.roundRect?c.roundRect(x,y,w,f*1.15,f*.3):c.rect(x,y,w,f*1.15);c.fill();c.stroke();c.fillStyle="#5a3a00";c.textAlign="center";c.textBaseline="middle";c.fillText("×2",x+w/2,y+f*.62);c.restore()} /* 12-09 사용자: 강화 칸에 ×2 표시(영웅 위로) */
  S.topG=S.towers.reduce((a,o)=>Math.max(a,TOWERS[o.type].grade),0);for(const tw of tws)bb(c,tw.x*K,tw.y*K,()=>lvText(c,tw)); /* 12-03 사용자: LV 라벨은 맨 앞(모든 영웅 위) */
  for(const tw of tws){const t=TOWERS[tw.type];if(t.aura||(tdrag&&tdrag.active&&tdrag.tw===tw)||reachPath(tw.slot,rtOf(t)))continue; // red "!" over a hero whose range never touches the path
    bb(c,tw.x*K,tw.y*K,()=>{const bx=tw.x*K-TS*.72,by=tw.y*K-TS*1.0+Math.sin(time*.2+tw.id)*TS*.04,br=TS*.24;c.beginPath();c.arc(bx,by,br,0,7);c.fillStyle="#ff3b3b";c.fill();c.lineWidth=TS*.06;c.strokeStyle="#5a0d0d";c.stroke();
      c.font=`900 ${TS*.36}px "Pretendard Variable",sans-serif`;c.textAlign="center";c.textBaseline="middle";c.fillStyle="#fff";c.fillText("!",bx,by+TS*.02);c.textBaseline="alphabetic"})}
  for(const tw of S.towers){if(tc[tw.type]>=2)bb(c,tw.x*K,tw.y*K,()=>{const bx=tw.x*K+TS*.78,by=tw.y*K-TS*(POSE[TOWERS[tw.type].uid]?1.02:.78)+Math.sin(time*.15)*TS*.04,br=TS*.24;
    if(BADGE.complete&&BADGE.naturalWidth){c.drawImage(BADGE,bx-br*1.2,by-br*1.2,br*2.4,br*2.4);return}
    c.beginPath();c.arc(bx,by,br,0,7);c.fillStyle="#2bd889";c.fill();c.lineWidth=TS*.05;c.strokeStyle="#0d3b26";c.stroke();
    c.beginPath();c.moveTo(bx,by-br*.55);c.lineTo(bx+br*.5,by+br*.05);c.lineTo(bx+br*.2,by+br*.05);c.lineTo(bx+br*.2,by+br*.55);c.lineTo(bx-br*.2,by+br*.55);c.lineTo(bx-br*.2,by+br*.05);c.lineTo(bx-br*.5,by+br*.05);c.closePath();c.fillStyle="#fff";c.fill()})}
  if(S.sel){c.strokeStyle="#fff";c.lineWidth=2;c.strokeRect(S.sel.x*K-TS+3,S.sel.y*K-TS+3,TS*2-6,TS*2-6)}
  for(const f of S.fx)if(f.k==="blast"||f.k==="ground")bb(c,f.x*K,f.y*K,()=>drawFx(c,f,1)); // area blasts: the full picture goes UNDER the monsters, so the monster that was hit (white flash, squash) stays visible
  for(const m of TILT<1?near:S.mons)drawMon(c,m,time);
  if(S.emg&&typeof emgDraw==="function")emgDraw(c,time);
  drawPropsTop(c,time);
  // status icons: slowed (storm) and cursed monsters, buffed characters
  const si=(k,x,y,z)=>{const im=STAT_IMG[k];if(im&&im.complete&&im.naturalWidth)c.drawImage(im,x-z/2,y-z/2,z,z)};
  for(const m of S.mons){let n=0;if(!(m.slowT>0||m.curseT>0||m.dotT>0||m.stunT>0))continue;bb(c,m.x*K,m.y*K,()=>{const z=TS*.5,y=m.y*K-monR(m)*K-TS*.55;if(m.stunT>0)si("status_stun",m.x*K-z*.55+n++*z*1.1,y,z);if(m.slowT>0)si("status_slow",m.x*K-z*.55+n++*z*1.1,y,z);if(m.dotT>0)si(m.dotK==="burn"?"status_burn":"status_poison",m.x*K-z*.55+n++*z*1.1,y,z);if(m.curseT>0)si("status_curse",m.x*K-z*.55+n++*z*1.1,y,z)})}
  for(const tw of S.towers){const e=HFX[TOWERS[tw.type].uid];if(e)bb(c,tw.x*K,tw.y*K,()=>{const z=TS*.46,x=tw.x*K+TS*.74,y=tw.y*K-TS*.34;c.beginPath();c.arc(x,y,z*.62,0,7);c.fillStyle="rgba(20,30,60,.78)";c.fill();si(HFX_IC[e.k],x,y,z)})} /* 12-09 효과 영웅 마크 */
  for(const tw of S.towers){if(tw.lock)bb(c,tw.x*K,tw.y*K,()=>drawLock(c,tw.x*K+TS*.74,tw.y*K-TS*.86,TS*.3))}
  for(const tw of S.towers)bb(c,tw.x*K,tw.y*K,()=>{let n=0;const z=TS*.42,x=tw.x*K-TS*.72,y=tw.y*K-TS*.7;if(tw.bSpd/(tw.aSpd||1)>1)si("buff_speed",x,y+n++*z*1.05,z);if(tw.bPow/(tw.aPow||1)>1)si("buff_power",x,y+n++*z*1.05,z)});
  for(const p of S.proj){if(p.delay>0)continue;if(p.xfer==="dust"){const P2=POSE[p.t.uid],col=P2.xc||"#fff",ex=p.ex??p.o.x,ey=(p.ey??p.o.y)-TS*.35/K,Q=Math.min(1,p.age/p.n),H=TS*.55/K,pt=q=>[p.sx+(ex-p.sx)*q,p.sy+(ey-p.sy)*q-Math.sin(q*Math.PI)*H];const dim=SPR[p.t.uid]&&SPR[p.t.uid].dust;if(dim){const[hx,hy]=pt(Q),[px,py]=pt(Math.max(0,Q-.08)),z=TS*.95;c.save();c.translate(hx*K,hy*K);c.rotate(Math.atan2((hy-py)*K,(hx-px)*K||1e-6));c.drawImage(dim,-z*.6,-z/2,z,z);c.restore();continue} // flying chunk art (sand / ember / sun spark)

      c.save();c.lineCap="round";for(const[w,cl,al]of[[TS*.22,"rgba(30,20,10,.85)",1],[TS*.13,col,1],[TS*.04,"rgba(255,255,255,.8)",1]]){c.strokeStyle=cl;c.lineWidth=w;c.globalAlpha=al;c.beginPath();for(let k=0;k<=10;k++){const q=Math.max(0,Q-.6)+(Q-Math.max(0,Q-.6))*k/10,[x,y]=pt(q);k?c.lineTo(x*K,y*K):c.moveTo(x*K,y*K)}c.stroke()}
      const[hx,hy]=pt(Q);c.translate(hx*K,hy*K);c.scale(1,1/TILT);c.rotate(Q*6);c.fillStyle=col;c.strokeStyle="#2a1a0a";c.lineWidth=TS*.06;c.beginPath();const r=TS*.2;for(let k=0;k<6;k++){const a=k*Math.PI/3,rr=r*(k%2?.75:1);c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}c.closePath();c.fill();c.stroke();c.restore();continue} // flying chunk of the hero's own ground hit
    if(p.xfer){const im=SPR[p.t.uid]&&SPR[p.t.uid].xfer;if(!im)continue;const ex=p.ex??p.o.x,ey=p.ey??p.o.y,q=Math.min(1,p.age/p.n),by=TS*.45/K;
      if(p.xfer==="debris"){const x=p.sx+(ex-p.sx)*q,y=p.sy+(ey-by-p.sy)*q-Math.sin(q*Math.PI)*TS*.9/K,z=TS*.85;c.save();c.translate(x*K,y*K);c.scale(1,1/TILT);c.rotate(Math.atan2((ey-p.sy)*TILT,ex-p.sx)+q*4);c.drawImage(im,-z/2,-z/2,z,z);c.restore()}
      else{const x0=p.sx*K,y0=(p.sy-by)*K,x1=ex*K,y1=(ey-by)*K,L=Math.hypot(x1-x0,(y1-y0)*TILT),h=TS*.55;c.save();c.translate(x0,y0);c.scale(1,1/TILT);c.rotate(Math.atan2((y1-y0)*TILT,x1-x0));c.globalAlpha=.6+.4*Math.random();c.drawImage(im,0,-h/2,L*Math.min(1,q*1.6),h);c.restore()}continue}
    if(p.fly&&p.stone){const q=p.n0?Math.min(1,p.age/p.n0):0,H=(p.arc||0)*TS*1.4,X=p.x*K,Y=p.y*K-Math.sin(Math.PI*q)*H,r=TS*.13;c.save();c.fillStyle="rgba(0,0,0,.18)";c.beginPath();c.ellipse(p.x*K,p.y*K+TS*.05,r,r*.45,0,0,7);c.fill();c.translate(X,Y);c.rotate(p.age*.9);c.fillStyle="#6b5a48";c.strokeStyle="#2e241b";c.lineWidth=Math.max(1.5,TS*.025);c.beginPath();c.moveTo(-r,-r*.2);c.lineTo(-r*.3,-r);c.lineTo(r*.7,-r*.7);c.lineTo(r,r*.2);c.lineTo(r*.2,r*.9);c.lineTo(-r*.8,r*.6);c.closePath();c.fill();c.stroke();c.fillStyle="#a8957a";c.beginPath();c.arc(-r*.25,-r*.3,r*.3,0,7);c.fill();c.restore();continue} // LV1 pebble
    if(p.fly){const im=SPR[p.t.uid]&&(SPR[p.t.uid].shot||(!POSE[p.t.uid].ground&&SPR[p.t.uid].hit));if(im){const z=TS*(SPR[p.t.uid].shot?1.95:.85+.15*p.age),q=p.n0?Math.min(1,p.age/p.n0):0,H=(p.arc||0)*TS*1.4;c.save();c.translate(p.x*K,p.y*K-Math.sin(Math.PI*q)*H);c.scale(1,1/TILT);c.rotate(H?Math.atan2(Math.sin(p.a)*p.D*K*TILT-Math.PI*Math.cos(Math.PI*q)*H*TILT,Math.cos(p.a)*p.D*K):p.a);c.globalAlpha=.95;c.drawImage(im,SPR[p.t.uid].shot?-z*320/384:-z/2,-z/2,z,z);c.restore()}continue}const im=SPR[p.t.uid]&&SPR[p.t.uid].proj;if(!im)continue;
    const z=TS*(p.bee?.6:p.t.uid===55?1:.7);c.save();c.translate(p.x*K,p.y*K);c.scale(1,1/TILT);c.rotate(p.t.weapon.startsWith("Glave")?p.age*.6:p.a);cell(c,im,Math.floor(p.age/2)%2,2,-z/2,-z/2,z,z);c.restore()}
  for(const f of S.fx)if(f.x2==null&&f.k!=="ring")bb(c,f.x*K,f.y*K,()=>drawFx(c,f));else drawFx(c,f);
  for(const m of S.mons)if(!m.dead&&m._r)bb(c,m.x*K,m.y*K,()=>drawMonBars(c,m,m.x*K,m.y*K,m._r)); /* 12-02: HP bars above every effect and damage number */ // HP bars last: never under a hero or off the top
}
// the standing cave of a 3D map: monsters walk out from behind it
function drawCave(c){} // 12-01: no cave any more (heroes seemed to hit a tree stump): a start mark painted on the floor
function drawStart(c){const t=performance.now()/1000,p=.5+.5*Math.sin(t*3),r=TS*.5;
  {const th=THEMES[themeI],gi=th.gim,x0=0,x1=PADX*WT*K,y0=-.95*WT*K,y1=.35*WT*K,FT=MAP_TEXTURE;if(gi&&gi.naturalWidth){const py=ROWS*WT*K/1500,y0=-(gi.naturalHeight-12)*py,y2=12*py;c.drawImage(gi,x0,y0,x1-x0,y2-y0); /* 12-04: every map: the left road runs one more cell up (goal.webp 150x212 = rows 0~212 of a 1300x1700 picture, floor.webp = rows 200+) */const fl=S&&S.goalFlash>0?S.goalFlash/14:0;if(fl){c.save();c.globalAlpha=fl*.45;c.fillStyle="#ff4860";c.fillRect(x0,y0,x1-x0,y2-y0);c.restore()}} /* 12-02 GPT ⑬: floor and exit painted as one 1300x1580 picture — floor.webp = rows 80+, goal.webp = the top 80 rows + 10 overlap (x 0~150), so they meet without a seam */
  else if(FT&&FT.naturalWidth&&FT.naturalWidth>=1200){ /* 12-01: the goal is just the same road bulging one cell up — cut from the floor's own top corners (left half: top-left corner, right half: top-right corner) */
    const fw=FT.naturalWidth,fh=FT.naturalHeight,rw=fw*PADX/COLS,sy=fh/(ROWS*WT*K),w=x1-x0,hu=-y0,sh=hu*sy;
    c.drawImage(FT,0,0,rw/2,sh,x0,y0,w/2+1,hu); // left half of the bump = the floor's top-left corner (top + left kerb)
    c.save();c.translate(x1,0);c.scale(-1,1);c.drawImage(FT,0,0,rw/2,sh,0,y0,w/2,hu);c.restore(); // right half = the same corner mirrored (top + right kerb)
    const kh=fh*.034;c.drawImage(FT,0,fh*.35,rw*.82,kh,x0,-1,w*.82,kh/sy+2); // open the board's top kerb under the bump: a slice of the straight left road (left kerb + cobbles)
    const fl=S&&S.goalFlash>0?S.goalFlash/14:0;if(fl){c.save();c.globalAlpha=fl*.5;c.fillStyle="#ff4860";c.fillRect(x0,y0,w,y1-y0);c.restore()}}
  else if(gi&&gi.naturalWidth){c.drawImage(gi,x0,y0,x1-x0,y1-y0);const fl=S&&S.goalFlash>0?S.goalFlash/14:0;if(fl&&th.gglow&&th.gglow.naturalWidth){c.save();c.globalAlpha=fl;c.globalCompositeOperation="lighter";c.drawImage(th.gglow,x0,y0,x1-x0,y1-y0);c.restore()}} // painted goal tile (300x208 art = 1.5 x 1.3 tiles, heart at (150,64))
  else{const im=MAP_TEXTURE,u=im&&im.naturalWidth/COLS;if(u){const w=x1-x0; // road stub above the start: cobbles cut from this map's own side road, up to the heart goal
    c.save();c.beginPath();c.roundRect(x0+w*.06,y0,w*.88,y1-y0,[w*.35,w*.35,0,0]);c.clip();c.drawImage(im,u*.35,u*7,u*(PADX-.5),u*1.6,x0,y0,w,y1-y0);c.restore();
    c.save();c.beginPath();c.roundRect(x0+w*.06,y0,w*.88,y1-y0+2,[w*.35,w*.35,0,0]);c.lineWidth=TS*.06;c.strokeStyle="rgba(120,90,50,.55)";c.stroke();c.restore()}}}
  {const x=PATH[0][0]*K,y=PATH[0][1]*K;c.save();c.translate(x,y);c.lineCap="round";c.lineJoin="round"; // start: arrows along the road
    for(let i=0;i<2;i++){const ax=r*(.35+i*.62)+p*r*.18;c.globalAlpha=.9-i*.3;c.beginPath();c.moveTo(ax,-r*.42);c.lineTo(ax+r*.4,0);c.lineTo(ax,r*.42);c.lineWidth=TS*.13;c.strokeStyle="rgba(60,30,10,.45)";c.stroke();c.lineWidth=TS*.08;c.strokeStyle="#fff";c.stroke()}c.restore()}
  {const e=PATH[PATH.length-1],x=e[0]*K,y=e[1]*K,s=1+.06*p;c.save();c.translate(x,y);c.scale(s,s);c.globalAlpha=.95; // goal: a heart pad; a monster that reaches it costs one heart
    const art=false;if(!art){c.beginPath();c.moveTo(0,r*.62);c.bezierCurveTo(-r*1.25,-r*.15,-r*.62,-r*1.05,0,-r*.42);c.bezierCurveTo(r*.62,-r*1.05,r*1.25,-r*.15,0,r*.62);c.closePath();
    c.fillStyle="#ff4860";c.fill();c.lineWidth=TS*.07;c.strokeStyle="#fff";c.stroke()}
    c.font=`900 ${TS*.34}px "Pretendard Variable",sans-serif`;c.textAlign="center";c.textBaseline="middle";c.lineWidth=TS*.08;c.strokeStyle="#7a0f1e";c.strokeText("-1",0,-r*.08);c.fillStyle="#fff";c.fillText("-1",0,-r*.08);c.restore()}if(S&&S.goalFlash>0)S.goalFlash--}
function drawMon(c,m,time){bb(c,m.x*K,m.y*K,()=>drawMon1(c,m,time))}
function drawMon1(c,m,time){
  if(TILT<1){const r=monR(m)*K*1.5*(m.def.boss?1.5:1);c.fillStyle="rgba(20,20,10,.26)";c.beginPath();c.ellipse(m.x*K,m.y*K+r*.35,r*.95,r*.5,0,0,7);c.fill()}
  const fade=Math.min(1,(PATHLEN-m.d)/56,.15+m.d/36);if(fade<1){c.save();c.globalAlpha=Math.max(0,fade);drawMon0(c,m,time);c.restore();return}drawMon0(c,m,time)}
// monsters always stand upright like the heroes: they only face left or right, and keep the last side while walking up or down
function monFace(m){const x=Math.cos(m.a);if(Math.abs(x)>.5)m.fx=x<0?-1:1;return m.fx||1}
function drawMon0(c,m,time){
  const r=monR(m)*K*1.45*(MQ.matches?1.1:1)*(m.def.boss?1.6:1)*(m.kind==="mission"?1.4:1),x=m.x*K,y=m.y*K;
  c.save();c.translate(x,y);
  if(m.def.boss||m.kind==="mission"){c.beginPath();c.arc(0,0,r*(m.def.spr&&MSPR[m.def.spr]?1.05:1.45),0,7);c.strokeStyle=m.kind==="mission"?"#ffb547":"#ff6f7d";c.lineWidth=2;c.globalAlpha=.6+Math.sin(time*.2)*.3;c.stroke();c.globalAlpha=1}
  const ms=m.def.spr&&MSPR[m.def.spr];
  if(ms&&ms.walk){const ht=m.hitT||0;if(ht&&(m.kx||m.ky))c.translate((m.kx||0)*r*.45*ht/7,(m.ky||0)*r*.45*ht/7*TILT);if(ht){const q=ht/7;c.scale(1+.18*q,1-.16*q)}c.scale(monFace(m),1);c.translate(0,-r*.22);const z=r*2.9*(m.def.boss?.78:1),fr=Math.floor((time+m.id*2)/3)%4;cell(c,ms.walk,fr,4,-z/2,-z/2,z,z);if(ht){c.globalCompositeOperation="lighter";c.globalAlpha=Math.min(.9,ht*.18);cell(c,ms.walk,fr,4,-z/2,-z/2,z,z);c.globalCompositeOperation="source-over";c.globalAlpha=1}c.restore();m._r=r;return}
  c.rotate(m.a);const wob=Math.sin(time*.4+m.id)*r*.08;
  c.beginPath();const n=m.def.boss?10:6+(m.def.u%4);
  for(let k=0;k<n*2;k++){const a=k*Math.PI/n,rr=k%2?r*.78:r*(1.08)+(k===0?r*.25:0);c.lineTo(Math.cos(a)*rr+wob*(k%2),Math.sin(a)*rr)}
  c.closePath();c.fillStyle=`hsl(${m.hue} 55% 38%)`;c.fill();c.strokeStyle=`hsl(${m.hue} 70% 62%)`;c.lineWidth=1.5;c.stroke();
  disc(c,r*.35,0,r*.22,"#f4f1e8");disc(c,r*.42,0,r*.1,"#111");
  c.restore();m._r=r;
}
function drawMonBars(c,m,x,y,r){
  if(m.acid){c.fillStyle="#7dff6a";for(let k=0;k<Math.min(m.acid,5);k++)c.fillRect(x-r+k*4,y+r+3,3,3)}
  if(m.hp<m.maxhp||m.sh<m.maxsh){const w=Math.max(20,r*1.9),h=Math.max(4,r*.16),by=Math.max(y*(1-TILT)+2-TOPPX(),y-r*(m.def.spr&&MSPR[m.def.spr]?1.85:1.2)-h),f=Math.max(0,m.hp/m.maxhp); // HP bar above the head
    c.fillStyle="rgba(20,24,48,.85)";c.fillRect(x-w/2-1,by-1,w+2,h+2);c.fillStyle=f>.5?"#5ee6a8":f>.25?"#ffd24d":"#ff5a6a";c.fillRect(x-w/2,by,w*f,h);if(m.maxsh){c.fillStyle="#5aa9ff";c.fillRect(x-w/2,by-h*.8,w*m.sh/m.maxsh,h*.6)}}
}
const FLAME_PAL={fire:["rgba(255,245,170,1)","rgba(255,150,30,.95)","rgba(225,50,15,.6)","rgba(180,30,10,0)"],
  gas:["rgba(240,215,255,.95)","rgba(180,90,240,.8)","rgba(120,40,170,.5)","rgba(90,20,130,0)"],acid:["rgba(240,255,200,.95)","rgba(160,240,60,.85)","rgba(80,170,30,.5)","rgba(50,120,20,0)"]};
function drawFx(c,f,under){
  const a=f.life/f.max;c.save();c.globalAlpha=Math.min(1,a*1.4);c.strokeStyle=f.c;c.fillStyle=f.c;
  if(f.k==="pillar")drawPillar(c,f,a);
  else if(f.k==="mdie"){c.globalAlpha=1;const z=f.z*K;c.translate(f.x*K,f.y*K);c.scale(f.fx,1);cell(c,MSPR[f.spr].death,Math.min(3,Math.floor((1-a)*4)),4,-z/2,-z/2,z,z)}
  else if(f.k==="bolt"||f.k==="beam"){c.lineWidth=(f.w||2)*(f.k==="beam"?1.6:1)*a+.5;c.beginPath();c.moveTo(f.x*K,f.y*K);c.lineTo(f.x2*K,f.y2*K);c.stroke();if(f.k==="beam"){c.globalAlpha*=.3;c.lineWidth*=3;c.stroke()}disc(c,f.x2*K,f.y2*K,3+3*a,f.c)}
  else if(f.k==="slash"){c.lineWidth=3;c.beginPath();c.arc(f.x2*K,f.y2*K,12,a*4,a*4+2.2);c.stroke()}
  else if(f.k==="swarm"){for(let k=0;k<8;k++){const t=1-a,ang=k*.8;const px=f.x+(f.x2-f.x)*t+Math.cos(ang+t*6)*20,py=f.y+(f.y2-f.y)*t+Math.sin(ang+t*6)*20;disc(c,px*K,py*K,2.5,f.c)}}
  else if(f.k==="ring"){c.lineWidth=3*a+1;c.beginPath();c.arc(f.x*K,f.y*K,f.r*K*(1.15-a*.4),0,7);c.stroke();c.globalAlpha*=.15;c.fill()}
  else if(f.k==="flame"){ // flamethrower jet: a widening, flickering stream from the nozzle to the target
    const life=1-a,len=Math.min(1,life*3.5);c.globalAlpha=Math.min(1,a*2.2);const n=18;
    for(let k=0;k<=n*len;k++){const u=k/n,x=(f.x+(f.x2-f.x)*u)*K+(Math.random()-.5)*TS*.12,y=(f.y+(f.y2-f.y)*u)*K+(Math.random()-.5)*TS*.12,r=TS*(.12+.42*u)*(0.8+Math.random()*.4);
      const g=c.createRadialGradient(x,y,0,x,y,r);const P=FLAME_PAL[f.pal||"fire"];g.addColorStop(0,P[0]);g.addColorStop(.35,P[1]);g.addColorStop(.75,P[2]);g.addColorStop(1,P[3]);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}}
  else if(f.k==="spine"){c.lineWidth=6*a+1;c.setLineDash([8,5]);c.beginPath();c.moveTo(f.x*K,f.y*K);c.lineTo(f.x2*K,f.y2*K);c.stroke()}
  else if(f.k==="imp"){const fr=Math.min(3,Math.floor((1-f.life/f.max)*4)),z=TS*1.5*f.s;c.globalAlpha=1;cell(c,f.im,fr,4,f.x*K-z/2,f.y*K-z/2,z,z)}
  else if(f.k==="ray"){ // thin light ray: coloured glow + white core, the tail (muzzle side) fades first
    const x=f.x*K,y=f.y*K,x2=f.x2*K,y2=f.y2*K,g=c.createLinearGradient(x,y,x2,y2),s=1-a;g.addColorStop(0,`rgba(90,205,255,${.9*a*a})`);g.addColorStop(Math.min(.95,.25+s*.6),`rgba(90,205,255,${.95*a})`);g.addColorStop(1,"rgba(210,245,255,1)");
    c.lineCap="round";c.strokeStyle=g;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);const ga=c.globalAlpha;c.globalAlpha=ga*.35;c.lineWidth=TS*.22*a+1;c.stroke();c.globalAlpha=ga;c.lineWidth=TS*.09*a+1;c.stroke();c.strokeStyle=`rgba(255,255,255,${a})`;c.lineWidth=TS*.035;c.stroke()}
  else if(f.k==="bigcut"){ // judge: a huge golden crescent across the target, then light rays
    const u=1-a,R0=TS*1.3,rot=(f.a||0)-1.1,c0=Math.min(1,u*5);c.translate(f.x*K,f.y*K-TS*.35);c.rotate(rot);c.lineCap="round";
    for(const[w,col]of[[TS*.7,"rgba(120,70,0,.4)"],[TS*.5,"#ffd34f"],[TS*.22,"#fffbe8"]]){c.globalAlpha=Math.min(1,a*1.6);c.lineWidth=w*a;c.strokeStyle=col;c.beginPath();c.arc(0,0,R0,-1.9,-1.9+2.6*c0);c.stroke()}
    c.globalAlpha=a*.9;c.strokeStyle="#fff3c0";c.lineWidth=TS*.07;for(let i=0;i<8;i++){const an=i*Math.PI/4+.3,l=TS*(.5+1.1*u);c.beginPath();c.moveTo(Math.cos(an)*TS*.3,Math.sin(an)*TS*.3);c.lineTo(Math.cos(an)*l,Math.sin(an)*l);c.stroke()}
    const g=c.createRadialGradient(0,0,0,0,0,TS*1.2);g.addColorStop(0,`rgba(255,250,220,${.9*a})`);g.addColorStop(1,'rgba(255,220,120,0)');c.fillStyle=g;c.globalAlpha=1;c.beginPath();c.arc(0,0,TS*1.2,0,7);c.fill()}
  else if(f.k==="slam"){ // sun hammer: white flash, two golden shock rings rolling out on the ground, sun rays
    const u=1-a,X=f.x*K,Y=f.y*K,Rm=f.r*K*1.15;c.lineCap="round";
    const g=c.createRadialGradient(X,Y,0,X,Y,Rm*.8);g.addColorStop(0,`rgba(255,255,235,${Math.max(0,1-u*2.2)})`);g.addColorStop(.4,`rgba(255,200,80,${.6*a})`);g.addColorStop(1,'rgba(255,140,40,0)');c.fillStyle=g;c.beginPath();c.ellipse(X,Y,Rm*.8,Rm*.8,0,0,7);c.fill();
    for(const[d,w]of[[0,1],[.22,.7]]){const q=Math.max(0,Math.min(1,(u-d)/(1-d)));if(q<=0)continue;c.globalAlpha=(1-q);c.strokeStyle="#ffe27a";c.lineWidth=TS*.28*(1-q)*w+1;c.beginPath();c.ellipse(X,Y,Rm*q,Rm*q,0,0,7);c.stroke();c.strokeStyle="#fff";c.lineWidth=TS*.08*(1-q)*w+1;c.stroke()}
    c.globalAlpha=a;c.strokeStyle="#ffcf4a";c.lineWidth=TS*.12*a;for(let i=0;i<10;i++){const an=i*Math.PI/5,l1=Rm*.25,l2=Rm*(.45+.45*u);c.beginPath();c.moveTo(X+Math.cos(an)*l1,Y+Math.sin(an)*l1);c.lineTo(X+Math.cos(an)*l2,Y+Math.sin(an)*l2);c.stroke()}}
  else if(f.k==="sweep"){ // thick crescent slash through the hit monsters (drawn on the board)
    const P=f.pts,ext=TS*.55/K,a0=P[0],a1=P[P.length-1],vx=(a1[0]-a0[0])||(-f.by),vy=(a1[1]-a0[1])||(f.bx),vl=Math.hypot(vx,vy)||1,s0=[a0[0]-vx/vl*ext,a0[1]-vy/vl*ext],s1=[a1[0]+vx/vl*ext,a1[1]+vy/vl*ext],mid=[(s0[0]+s1[0])/2+f.bx*ext*.9,(s0[1]+s1[1])/2+f.by*ext*.9],grow=Math.min(1,(1-a)*3);
    c.lineCap="round";const path=()=>{c.beginPath();c.moveTo(s0[0]*K,s0[1]*K);const ex=s0[0]+(s1[0]-s0[0])*grow,ey=s0[1]+(s1[1]-s0[1])*grow;c.quadraticCurveTo(mid[0]*K,mid[1]*K,ex*K,ey*K)};
    c.globalAlpha=Math.min(1,a*1.8);for(const[w,col]of[[TS*.42*a,"rgba(40,46,60,.55)"],[TS*.3*a,"#dfe7ef"],[TS*.12*a,"#ffffff"]]){c.lineWidth=w;c.strokeStyle=col;path();c.stroke()}}
  else if(f.k==="body"){ // small hit mark on the body of every monster an area attack hit
    const z=f.r*K*2.6*f.s*(.75+.45*a);c.globalAlpha=Math.min(1,a*2.5);c.drawImage(f.im,f.x*K-z/2,f.y*K-f.r*K*.3-z/2,z,z)}
  else if(f.k==="pebble"){const u=1-a;c.globalAlpha=a;c.fillStyle="rgba(230,215,180,.55)";c.beginPath();c.ellipse(f.x*K,f.y*K,TS*(.12+.22*u),TS*(.07+.12*u),0,0,7);c.fill();c.fillStyle="#8a7558";for(let i=0;i<5;i++){const an=i*1.26+.4,d=TS*(.08+.3*u);c.fillRect(f.x*K+Math.cos(an)*d-2,f.y*K+Math.sin(an)*d*.6-2-TS*.12*Math.sin(u*Math.PI),4,4)}} // pebble: a puff of dust and flying grit
  else if(f.k==="mflash"){const u=1-a;c.translate(f.x*K,f.y*K);c.scale(1,1/TILT);c.rotate(f.a);c.globalCompositeOperation="lighter";const L=TS*(.5+.5*u)*f.s,g=c.createRadialGradient(L*.25,0,0,L*.25,0,L*.6);g.addColorStop(0,`rgba(255,250,220,${a})`);g.addColorStop(.4,`rgba(255,190,80,${.8*a})`);g.addColorStop(1,'rgba(255,120,30,0)');c.fillStyle=g;c.beginPath();c.ellipse(L*.25,0,L*.6,L*.32,0,0,7);c.fill();c.globalAlpha=a;c.fillStyle="#fff7d6";c.beginPath();c.moveTo(0,-TS*.08*f.s);c.lineTo(L*.95,0);c.lineTo(0,TS*.08*f.s);c.fill()} // gun muzzle flash pointing at the target
  else if(f.k==="blast"){ // 중거리 범위 폭발: 서 있는 그림, 바닥(그림 아래 15%)이 떨어진 자리
    const z=f.r*2*K*1.25*(.9+.15*(1-a));c.globalAlpha=under?Math.min(.8,a*2.2):.22*Math.max(0,(a-.4)/.6)**1.5;if(c.globalAlpha<=0){c.restore();return}c.drawImage(f.im,f.x*K-z/2,(f.y+7)*K-z*f.hy,z,z)} // over the monsters only a faint first flash
  else if(f.k==="ground"){ // 범위 땅 충격: 그림 속 타원(384칸 중 가로 340)이 실제 범위 원과 같은 크기
    const z=f.r*2*K*384/340*(1.06-.06*a);c.globalAlpha=under?Math.min(.8,a*2):.2*Math.max(0,(a-.4)/.6)**1.5;if(c.globalAlpha<=0){c.restore();return}c.translate(f.x*K,f.y*K);c.scale(1,1/TILT);c.drawImage(f.im,-z/2,-z*.65,z,z*1.3)}
  else if(f.k==="hit1"){ // single-image hit spark: the trail in the art points 15deg up, turn it along the shot
    const z=TS*(1.7+(1-a)*.5)*(f.s||1);c.globalAlpha=Math.min(1,a*1.6);c.translate(f.x*K,f.y*K);c.rotate(f.ang+.26);c.drawImage(f.im,-z/2,-z/2,z,z)}
  else if(f.k==="spike"){const el=f.max-f.life;if(el<f.del*.6||!f.im){c.restore();return}c.globalAlpha=Math.min(1,f.life/5);const z=TS*.95;cell(c,f.im,f.v,2,f.x*K-z/2,f.y*K-z*.75,z,z)}
  else if(f.k==="txt"){const u=1-a;c.globalAlpha=a<.3?a/.3:1;const sz=TS*(f.big?.62:f.lv!=null?.3+.03*f.lv:.4)*(f.big?1+Math.max(0,.25-u)*2:1)*(f.sm?.85:1);c.font=`900 ${sz}px ${getComputedStyle(document.body).getPropertyValue("--display")||"sans-serif"}`;c.textAlign="center";c.textBaseline="middle";
    const x=f.x*K+(f.vx||0)*u*TS,y=f.y*K-u*TS*(f.big?.9:.7);c.lineWidth=Math.max(3,sz*.18);c.strokeStyle=f.sc||"#3a1d00";c.strokeText(f.t,x,y);c.fillStyle=f.c;c.fillText(f.t,x,y);c.textBaseline="alphabetic"}
  else if(f.k==="boom"&&lvOk(LVFX.i[Math.min(f.g,8)-4])){const u=1-a,im=LVFX.i[Math.min(f.g,8)-4],fr=Math.min(3,Math.floor(u*4)),z=TS*(1.15+.12*(f.g-4)),go=c.globalCompositeOperation;c.globalAlpha=Math.min(1,a*1.8);c.drawImage(im,fr*192,0,192,192,f.x*K-z/2,f.y*K-z/2,z,z);c.globalCompositeOperation="lighter";c.globalAlpha=Math.min(1,a*1.2)*(.2+.05*(f.g-4));c.drawImage(im,fr*192,0,192,192,f.x*K-z/2,f.y*K-z/2,z,z);c.globalCompositeOperation=go}
  else if(f.k==="boom"){const u=1-a;c.globalAlpha=a*.9;c.lineWidth=TS*.07*a*(1+f.g*.1);c.strokeStyle=f.c;c.beginPath();c.ellipse(f.x*K,f.y*K,TS*(.25+u*(.35+.08*f.g)),TS*(.25+u*(.35+.08*f.g))*.55,0,0,7);c.stroke()}
  else if(f.k==="pop"){c.lineWidth=2;c.beginPath();c.arc(f.x*K,f.y*K,f.r*K*(1.3-a*.6),0,7);c.stroke()}
  c.restore();
}

// ---------- UI panels ----------
let tab="pUpg";
function desc(t){
  const w=t.weapon;let s;
  if(w.startsWith("Glave"))s=`맞은 적 옆으로 튕겨 ${t.maxHit}명까지 공격`;
  else if(w==="Subterranean_Spines")s=`일직선으로 꿰뚫어 ${t.maxHit}명까지 공격`;
  else if(t.exp==="Corrosive_Acid")s="맞은 적의 방어를 녹여요";
  else if(t.shots>1)s="벌떼를 날려 여러 번 공격";
  else{const sp=t.cd<=10?"아주 빠르게 ":t.cd<=17?"빠르게 ":t.cd>=40?"느리지만 세게 ":"";const rg=t.rt<=1?"바로 옆 ":t.rt>=4?"멀리 있는 ":"";
    s=t.splash[2]>0?`${rg}적 ${t.maxHit}명을 ${sp}한 번에 공격`:`${rg}적 1명을 ${sp}공격`}
  if(t.dtype==="Ignore_Armor")s+=" · 방어 무시";return s}
function sameCount(tw){return S.towers.filter(o=>o.type===tw.type&&!o.lock).length}
function drawLock(c,x,y,r){c.save();c.lineWidth=r*.32;c.strokeStyle="#14284E";c.beginPath();c.arc(x,y-r*.35,r*.5,Math.PI,0);c.stroke();c.lineWidth=r*.18;c.strokeStyle="#ffd34f";c.stroke();c.fillStyle="#ffd34f";c.strokeStyle="#14284E";c.lineWidth=r*.16;c.beginPath();c.roundRect?c.roundRect(x-r*.75,y-r*.35,r*1.5,r*1.15,r*.2):c.rect(x-r*.75,y-r*.35,r*1.5,r*1.15);c.fill();c.stroke();c.fillStyle="#14284E";c.beginPath();c.arc(x,y+r*.15,r*.18,0,7);c.fill();c.restore()}
function toggleLock(tw){tw.lock=!tw.lock;sfx("tick");log(tw.lock?"고정했어요. 배치·합성에서 빠져요":"고정을 풀었어요","good");renderPanels();renderBubble()}
// character card: four numbers + at most two short trait tags, then 판매 / 합성
function traitTags(t){const tags=[];if(t.area)tags.push("범위 공격");const a=t.aura,pc=v=>Math.round(v*100)+"%";
  if(a){const w=a.r>9?"판 전체":`주변 ${a.r}칸`;if(a.spd)tags.push(`${w} 아군 공격 속도 +${pc(a.spd)}`);if(a.pow)tags.push(`${w} 아군 공격력 +${pc(a.pow)}`);if(a.slowAll)tags.push(`모든 적 ${pc(a.slowAll)} 느리게`)}
  if(t.curse)tags.push(`저주: 받는 피해 +${pc(t.curse.v)}`);if(t.slow)tags.push(`맞은 적 ${pc(t.slow.v)} 느리게`);
  if(t.weapon.startsWith("Glave"))tags.push("튕김");else if(t.weapon==="Subterranean_Spines")tags.push("일직선 관통");else if(t.shots>1)tags.push(`벌떼 ${t.shots}마리`);
  if(HFX[t.uid])tags.push(`<img class="hfxI" alt="" src="ui/status/${HFX_IC[HFX[t.uid].k]}.png">${hfxText(HFX[t.uid])}`);
  if(t.dtype==="Ignore_Armor")tags.push("방어 무시");if(t.exp==="Corrosive_Acid")tags.push("방어 녹임");
  return tags}
function renderBubble(){
  const bb=$("bubble"),tw=S&&S.sel;if(!tw){bb.hidden=true;bb.dataset.id="";return}
  const t=TOWERS[tw.type],key=[tw.id,tw.lock?1:0,sameCount(tw),lvl(t),tw.bSpd,tw.bPow,tw.conc||0,S.ore>=xCost(t.grade)].join(":");
  if(bb.dataset.id!==key){
    bb.dataset.id=key;const can=!tw.lock&&sameCount(tw)>=2,sv=t.uid===81?1000:sellVal(tw);
    const area=`${mh(t)}명`;
    bb.innerHTML=`<div class="ip"><div class="ipHead"><b class="ipLv" style="color:${GCOL[t.grade]}">LV${t.grade+1}</b><b class="ipName">${t.name}${tw.conc?` <span class="conc">★${tw.conc+1}</span>`:""}</b></div><img class="ipMk" alt="" src="${typeof markSrc==="function"?markSrc(t):""}">
    <div class="ipStats"><div><small>공격력</small><b>${fmt(hitDmg(t)*t.factor*(tw.bPow||1))}</b></div><div><small>공격 속도</small><b>${(t.cd/24/(tw.bSpd||1)).toFixed(1)}초</b></div><div><small>사거리</small><b>${rtOf(t)}칸</b></div><div><small><img alt="" src="ui/icons/type_${t.area?"many":"one"}.webp">${t.area?"범위":"지정"}</small><b>${area}</b></div></div></div>
    ${traitTags(t).map(x=>`<span class="tag">${x}</span>`).join("")}
    <div class="bb"><button type="button" class="btn ipLock${tw.lock?" on":""}" id="bbL">${tw.lock?"고정 해제":"고정"}</button><button type="button" class="btn ipSell" id="bbS" ${sv?"":"disabled"}>판매${sv?" +"+sv:""}</button>${has("junk")&&t.grade<GOD?`<button type="button" class="btn" id="bbX" ${S.ore<xCost(t.grade)?"disabled":""}>교환 -${xCost(t.grade)}</button>`:""}<button type="button" class="btn primary ipMerge" id="bbM" ${can?"":"disabled"}>${t.grade>=GOD?"농축":"합성"}</button></div>`;
    $("bbM").onclick=()=>{merge(tw)};$("bbL").onclick=()=>toggleLock(tw);if($("bbX"))$("bbX").onclick=()=>{exchange(tw)};$("bbS").onclick=()=>{sell(tw)};
  }
  bb.hidden=false;placeBubble();
}
function placeBubble(){
  const bb=$("bubble"),tw=S&&S.sel;if(!tw||bb.hidden)return;
  const st=bb.parentElement.getBoundingClientRect(),r=cv.getBoundingClientRect();
  const x=r.left+tw.x*K*r.width/cv.width-st.left,y=r.top+(TOPPX()+tw.y*K*TILT)*r.height/cv.height-st.top,half=TS*r.width/cv.width;
  const w=bb.offsetWidth,h=bb.offsetHeight;let top=y-half-h-6;if(top<4)top=y+half+6;
  const left=Math.max(4,Math.min(st.width-w-4,x-w/2));bb.style.left=left+"px";bb.style.top=top+"px";
}
function renderSel(){
  const b=$("selBody");const showT=viewType!=null?TOWERS[viewType]:null;
  if(!showT){b.innerHTML=`<p class="hint">빈 칸을 누르면 골드 100으로 영웅을 뽑아요. 영웅을 누르면 합성하거나 팔 수 있어요.${S&&S.picks.length?`<br>다음에 나올 영웅: ${S.picks.map(i=>TOWERS[i].name).join(", ")}`:""}</p>`;return}
  const t=showT,L=S?lvl(t):3,dmg=hitDmg(t),own=S?S.towers.filter(o=>o.type===t.i).length:0;
  b.innerHTML=`<div class="sel"><img alt="" src="${ICON[t.i]}"><div><span class="gchip" style="background:${GCOL[t.grade]}">${GRADE[t.grade]}</span><div class="tname">${t.name}</div></div></div>
  <p class="desc">${desc(t)}</p>
  <dl class="kv"><dt>공격력</dt><dd>${fmt(dmg*t.factor*(t.shots||1))}</dd><dt>공격 간격</dt><dd>${(t.cd/24).toFixed(2)}초</dd><dt>사거리</dt><dd>${t.rt}칸</dd><dt>보유</dt><dd>${own}명</dd></dl>`;
}
let viewType=null;
function renderPanels(){
  if(!S)return;renderSel();
  // upgrades: groups with owned characters first
  const ownCnt={};for(const tw of S.towers){const k=TOWERS[tw.type].upg;ownCnt[k]=(ownCnt[k]||0)+1}
  const ownTypes=new Set(S.towers.map(o=>o.type));
  const order=UPGS.filter(u=>liveKey(u[0])).map((u,i)=>[u,i]).sort((a,b)=>((ownCnt[b[0][0]]?1:0)-(ownCnt[a[0][0]]?1:0))||a[1]-b[1]).map(x=>x[0]);
  $("augBody").innerHTML=augDetail();
  {const el=$("augAll");if(!el.firstChild)el.innerHTML=augAllHTML()}
  const row=([k,n])=>{const lv=upgShown(k),cost=upgCostOf(k),st=Math.round(upgStep(k)*100),cur=Math.round(upgStep(k)*lv*100);
    const mine=TOWERS.filter(t=>(isType(k)?typeKey(t)===k:t.upg===k)&&ownTypes.has(t.i));
    return `<div class="row up ${mine.length?"":"dim"}">${({Melee:1,Shot:1,Sniper:1})[k]?`<img class="gi" alt="" src="ui/icons/line_${({Melee:"near",Shot:"mid",Sniper:"far"})[k]}_one.webp">`:`<img class="gi" alt="" src="ui/icons/type_${k==="Area"?"many":"one"}.webp">`}<div><b class="un" style="color:${UPG_COL[k]}">${n}</b><small class="ud">공격력 +${cur}% → <b class="nx">+${cur+st}%</b></small><small class="udm" data-dk="${k}">${dmgTxt(k)}</small><span class="ui">${mine.length?mine.slice(0,4).map(t=>`${ICON0[t.i]?`<img alt="${t.name}" src="${ICON0[t.i]}">`:`<i class="icPh"></i>`}`).join("")+(mine.length>4?`<small>+${mine.length-4}</small>`:""):`<small>보유 영웅 없음</small>`}</span></div><span class="lv">Lv${lv}</span><button class="btn gem" data-u="${k}" ${S.gas<cost?"disabled":""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12l4 6-10 11L2 10z"/></svg>${cost}</button></div>`};
  $("pUpg").innerHTML=`<p class="upH">계열별 <small>레벨당 공격력 +${Math.round(UPG_LINE_K*100)}%</small></p><div class="rows">${order.map(row).join("")}</div><p class="upH">공격 방식별 <small>레벨당 공격력 +${Math.round(UPG_TYPE_K*100)}%</small></p><div class="rows">${UPGS_T.filter(u=>liveKey(u[0])).map(row).join("")}</div><p class="upH">강화 칸 <small>판의 칸 하나가 무작위로 강화돼요 · 그 칸 영웅 공격력 ×2</small></p><div class="rows"><div class="row up powRow"><img class="powI" alt="" src="ui/icons/pow_slot.webp"><div><b class="un" style="color:#C98A00">강화 칸 뽑기</b><small class="ud">뽑을 때마다 비싸져요 · 어느 칸이 될지는 무작위</small></div><span class="lv">${(S.powSlots||[]).length}칸</span><button class="btn gem" id="powBuy" ${(S.powSlots||[]).length>=POW_MAX()||S.gas<powCost()?"disabled":""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12l4 6-10 11L2 10z"/></svg>${(S.powSlots||[]).length>=POW_MAX()?"완료":powCost()}</button></div></div>`;
  $("pUpg").querySelectorAll("[data-u]").forEach(b=>b.onclick=()=>buyUpg(b.dataset.u));{const pb=$("powBuy");if(pb)pb.onclick=buyPow}
  // missions
  $("pMis").innerHTML=`<div class="rows">${MISSIONS.map((d,i)=>`<div class="row mis"><img class="mi" alt="" src="ui/missions/icon_mission_${i+1}.png"><div>${i+1}단계 · ${d.name}<small>권장 ${MIS_REC[i]}웨이브부터 · 보상 골드 +${d.reward}</small><small>놓치면 목숨 -10</small></div><span class="lv misLv">${misLeft(i)>0?misLeft(i)+"웨이브 뒤":""}</span><button class="btn" data-m="${i}" ${misLeft(i)>0||!running?"disabled":""}>도전</button></div>`).join("")}</div>`;
  $("pMis").querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>mission(+b.dataset.m));
  {const dis=lottoBusy||!S.towers.length,lof=!(S.lotTk>0)||S.ore<LOT_STEP;$("lottoBtn").classList.toggle("off",lof);$("navLotto").classList.toggle("off",lof);$("lottoBtn").disabled=dis;$("navLotto").disabled=dis;const lb=`<img class="tkI" alt="" src="ui/nav/ic_ticket.webp">티켓 ${S.lotTk||0}장`;if(S._lbH!==lb){S._lbH=lb;$("lottoBtn").querySelector("span").innerHTML=lb;$("navLotto").querySelector("small").innerHTML=lb}const sc=sumCost(),sd=S.ore<sc||!running||!SLOTS.some(s=>!s.tower);$("summonBtn").classList.toggle("off",sd);$("navSummon").classList.toggle("off",sd);$("navSummon").querySelector("small").textContent=SLOTS.some(s=>!s.tower)?(sc?`골드 ${sc}`:"무료")+sumTokLabel()+(pactChip(),""):"빈 칸 없음";{const e=$("summonBtn").querySelector("span");if(e)e.textContent=(sc?`골드 ${sc}`:"무료")+sumTokLabel()+(pactChip(),"")}}
  {const n=mergeablePairs();$("mergeAll").disabled=!n||!running;$("mergeAllN").textContent=n;$("navMerge").disabled=!n||!running;$("navMergeN").textContent=n;$("navMergeN").hidden=!n}
  if(rail.dataset.view==="sel"&&!S.sel&&viewType==null)closeSheet();
  {const el=$("lottoOdds");if(el)el.innerHTML=`<p class="cxH">돌림판 확률</p>`+oddsBody("lotto")}
  // codex
  const oc={};for(const o of S.towers)oc[o.type]=(oc[o.type]||0)+1;
  document.querySelectorAll("#codex .ci").forEach(b=>{const n=oc[+b.dataset.t]||0;b.classList.toggle("own",n>0);b.querySelector(".cnt").textContent=n?n:""});
  renderBubble();
}
function hud(){
  if(!S)return;
  if(S.phase==="prep")$("sTimer").textContent=Math.ceil(S.cd/24)+"초";$("skipBtn").hidden=S.phase!=="prep"||!running;
  $("sLife").textContent=S.life;$("sLife").parentNode.classList.toggle("danger",S.life<=5);const kf=n=>n>=10000?(n/1000).toFixed(1).replace(/\.0$/,"")+"k":String(n);$("sOre").textContent=kf(S.ore);{const ic=$("sInt"),v=interestNow();if(ic){ic.textContent=`이자 +${v}`;ic.classList.toggle("max",v>=INTEREST_MAX+M("int_cap"))}}$("sGas").textContent=kf(S.gas);$("sKill").textContent=S.kills;
}

// ---------- input ----------
let hover=null;
function slotAt(ev){const r=cv.getBoundingClientRect();const x=(ev.clientX-r.left)/r.width*cv.width/K,y=((ev.clientY-r.top)/r.height*cv.height-TOPPX())/K/TILT;
  return SLOTS.find(s=>Math.abs(s.x-x)<=WT&&Math.abs(s.y-y)<=WT)||null}
cv.addEventListener("pointermove",e=>{if(e.pointerType!=="touch")hover=slotAt(e)});
cv.addEventListener("pointerleave",()=>hover=null);
// ---------- mobile pan (drag to move the zoomed map) ----------
const vp=$("vp");let panX=0,panY=0,drag=null,panned=false;
function clampPan(){
  const r=cv.getBoundingClientRect(),w=r.width,h=r.height;
  panX=Math.max(0,Math.min(panX,w-vp.clientWidth));panY=Math.max(0,Math.min(panY,h-vp.clientHeight));
  cv.style.transform=`translate(${-panX}px,${-panY}px)`}
function fitVp(){{const sp=document.querySelector(".speed.ctl"),hd=document.querySelector(".hud");if(sp&&!fitVp.home)fitVp.home={p:sp.parentElement,n:sp.nextSibling};if(MQ.matches){if(sp&&hd&&sp.parentElement!==hd)hd.append(sp)}else if(sp&&fitVp.home&&sp.parentElement!==fitVp.home.p){fitVp.home.p.insertBefore(sp,fitVp.home.n);vp.style.marginTop=""}} /* 12-03 검토: 700px을 넘나들면 되돌림 */
  // whole board always fits the screen: no scrolling
  const top=(MQ.matches?document.querySelector(".stage"):vp).getBoundingClientRect().top+window.scrollY,nav=MQ.matches?(document.querySelector(".mnav").offsetHeight||58):16;
  const availH=Math.max(240,window.innerHeight-top-nav-(MQ.matches?4:8)-CRATE_STRIP-(MQ.matches?SHOP_STRIP:0)),availW=document.querySelector(".board").clientWidth-2;
  // fixed 6x9-cell board, uniformly scaled to fit and centered
  const rw=ROWS*TILT+WALL,t=Math.min(availW/COLS,availH/rw);const w=Math.floor(t*COLS),h=Math.floor(t*rw);
  cv.style.width=w+"px";cv.style.height=h+"px";vp.style.width=w+"px";vp.style.height=h+"px";if(MQ.matches)vp.style.marginTop=SHOP_STRIP+"px";if(typeof shopPlace==="function")requestAnimationFrame(shopPlace);panX=panY=0;clampPan()}
// ---------- drag a character to another slot (move, or swap if occupied) ----------
let tdrag=null;
function moveTower(tw,to){
  if(!to||to===tw.slot)return false;const from=tw.slot,other=to.tower;
  if(other){other.slot=from;other.x=from.x;other.y=from.y;from.tower=other}else from.tower=null;
  tw.slot=to;tw.x=to.x;tw.y=to.y;to.tower=tw;return true}
vp.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;panned=false;
  if(!S||!running)return;const s=slotAt(e);if(!s||!s.tower)return;
  tdrag={tw:s.tower,x:e.clientX,y:e.clientY,id:e.pointerId,active:false,cx:0,cy:0,over:null}});
vp.addEventListener("pointermove",e=>{if(!tdrag||e.pointerId!==tdrag.id)return;
  if(!tdrag.active&&Math.hypot(e.clientX-tdrag.x,e.clientY-tdrag.y)>10){tdrag.active=true;panned=true;S.sel=null;renderBubble();try{vp.setPointerCapture(e.pointerId)}catch(_){}}
  if(tdrag.active){const r=cv.getBoundingClientRect();tdrag.cx=(e.clientX-r.left)/r.width*cv.width;tdrag.cy=(e.clientY-r.top)/r.height*cv.height-TOPPX();tdrag.over=slotAt(e)}});
const endTDrag=e=>{if(!tdrag||e.pointerId!==tdrag.id)return;
  if(tdrag.active&&e.type==="pointerup"){const to=slotAt(e);if(moveTower(tdrag.tw,to))renderPanels()}
  tdrag=null};
vp.addEventListener("pointerup",endTDrag);vp.addEventListener("pointercancel",endTDrag);
cv.addEventListener("click",e=>{if(panned){e.stopImmediatePropagation();panned=false}},true);
addEventListener("resize",fitVp);MQ.addEventListener?.("change",fitVp);setTimeout(fitVp,0);addEventListener("load",fitVp);
let lastTap={};
cv.addEventListener("click",e=>{if(!S)return;const s=slotAt(e);viewType=null;
  if(!s){S.sel=null;renderPanels();return}
  if(s.tower){const tw=s.tower,now=performance.now();
    // double tap on a character that has a partner = merge right away
    if(lastTap.tw===tw&&now-lastTap.t<380&&sameCount(tw)>=2){lastTap={};merge(tw,false,true);S.sel=null;if(rail.dataset.view==="sel")closeSheet();renderPanels();return}
    lastTap={tw,t:now};S.sel=S.sel===tw?null:tw}else{if(S.sel){S.sel=null}else build(s)}if(rail.dataset.view==="sel")closeSheet();renderPanels()});
const rail=$("rail");
const SHEET_TITLE={sel:"영웅 정보",pUpg:"업글",pMis:"도전 미션",codex:"도감"};
function selectTab(pid){if(!MQ.matches)return;$("pUpg").hidden=pid!=="pUpg";$("pMis").hidden=pid!=="pMis"}
function openSheet(v){
  if(!MQ.matches)return;
  if(S&&v!=="sel"){S.sel=null;renderBubble()}
  rail.dataset.view=v;if(v.startsWith("p"))selectTab(v);
  $("sheetTitle").textContent=SHEET_TITLE[v]||"";rail.classList.add("open");rail.scrollTop=0;
  document.querySelectorAll(".mnav [data-sheet]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.sheet===v));
}
function closeSheet(){rail.classList.remove("open");rail.dataset.view="none";document.querySelectorAll(".mnav [data-sheet]").forEach(b=>b.setAttribute("aria-pressed","false"))}
document.querySelectorAll(".mnav button[data-sheet]").forEach(b=>b.onclick=()=>{const v=b.dataset.sheet;if(rail.classList.contains("open")&&rail.dataset.view===v)closeSheet();else openSheet(v)});
$("sheetClose").onclick=()=>{closeSheet();if(S&&rail.dataset.view==="none"){}};
document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>selectTab(b.dataset.p));
const SPEEDS=[1,2,3,5],SPL=["x1","x2","x3","x5"];let spI=1;$("spX").onclick=()=>{spI=(spI+1)%SPEEDS.length;speed=SPEEDS[spI];$("spX").textContent=SPL[spI]};
$("spP").onclick=()=>{paused=!paused;$("spP").setAttribute("aria-pressed",paused);$("spP").setAttribute("aria-label",paused?"계속하기":"일시정지")};
document.addEventListener("keydown",e=>{if(!S||!S.sel)return;if(e.key==="q"||e.key==="Q")merge(S.sel);if(e.key==="s"||e.key==="S")sell(S.sel)});
$("dNormal").onclick=()=>start("normal");
$("skipBtn").onclick=()=>{if(S&&running&&S.phase==="prep")S.cd=1};
$("mergeAll").onclick=$("navMerge").onclick=()=>{if(S)mergeAll()};
$("summonBtn").onclick=$("navSummon").onclick=summon;
$("lottoBtn").onclick=$("navLotto").onclick=()=>{if(S&&running)lotto()};
document.querySelectorAll(".seg button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".seg button").forEach(o=>o.setAttribute("aria-selected",o===b));$("pUpg").hidden=b.dataset.p!=="pUpg";$("pMis").hidden=b.dataset.p!=="pMis"});
$("restart").onclick=()=>{$("endOv").hidden=true;$("rewardOv").hidden=true;rewardOpen=false;start("normal")};
$("goHome").onclick=()=>{$("endOv").hidden=true;$("rewardOv").hidden=true;rewardOpen=false;showHome();S=null;render()};

function start(d){
  audioInit();
  S=null;running=false;fitVp();
  closeAug();shopBusy=false;if(typeof bgmMode==="function")bgmMode("calm"); /* 12-03 검토: 보스전 중 죽고 다시 하면 보스 음악이 남던 것 */setTheme(0,false);S=fresh(d);$("startOv").hidden=true;document.body.classList.remove("atHome");$("endOv").hidden=true;$("log").innerHTML="";running=true;
  for(let k=0;k<2;k++){const ty=pick(byGrade(0)).i;addTower(bestSlot(TOWERS[ty])||SLOTS.find(sl=>!sl.tower),ty,false)} /* 12-03 사용자: 처음에 영웅 2명 주고 시작 */
  log("50초 뒤 첫 웨이브가 옵니다. 빈 발판을 눌러 타워를 지으세요.");renderPanels();
}

// ---------- boot ----------
function buildCodex(){makeIcons();$("codex").innerHTML=GRADE.map((_,g)=>`<div class="crow"><span class="glab" style="color:${GCOL[g]}">${GRADE[g]}</span><div class="cgrid">${byGrade(g).map(t=>`<button type="button" class="ci" data-t="${t.i}" title="${t.name}" style="--gc:${GCOL[g]}"><img alt="${t.name}" src="${ICON[t.i]}"><b class="cn">${t.short||t.name}</b><span class="cnt"></span></button>`).join("")}</div></div>`).join("");
document.querySelectorAll("#codex .ci").forEach(im=>im.onclick=()=>codexDetail(+im.dataset.t));if(S)renderPanels()}
// tapping a codex entry: a large card over everything (home screen and in game, phone and desktop)
function codexDetail(i){
  const t=TOWERS[i];let el=$("cxDet");if(!el){el=document.createElement("div");el.id="cxDet";el.className="cxDet";el.onclick=e=>{if(e.target===el||e.target.closest(".cxX"))el.hidden=true};document.body.appendChild(el)}
  const dmg=hitDmg(t),own=S?S.towers.filter(o=>o.type===t.i).length:null,role={Melee:"근거리",Shot:"중거리",Sniper:"원거리"}[ROLE[t.uid]]||"";
  el.innerHTML=`<div class="cxCard" style="--gc:${GCOL[t.grade]}"><button type="button" class="cxX" aria-label="닫기">✕</button>
   <div class="cxTop"><div class="cxImg"><img alt="" src="${ICON[t.i]}"></div><div><span class="gchip" style="background:${GCOL[t.grade]}">${GRADE[t.grade]}</span><h3>${t.name}</h3><p class="cxTags">${role}${role?" · ":""}${t.area?"범위":"지정"}${t.area?` · 최대 ${t.maxHit}명`:""}</p></div></div>
   <p class="cxDesc">${desc(t)}</p>
   <dl class="cxKv"><div><dt>공격력</dt><dd>${fmt(dmg*t.factor*(t.shots||1))}</dd></div><div><dt>공격 간격</dt><dd>${(t.cd/24).toFixed(2)}초</dd></div><div><dt>사거리</dt><dd>${t.rt}칸</dd></div>${own!=null?`<div><dt>보유</dt><dd>${own}명</dd></div>`:""}</dl>
   ${S?`<p class="cxNote">공격력은 지금 업글 레벨 기준이에요.</p>`:""}</div>`;
  el.hidden=false}
buildCodex();loadSprites(buildCodex);
let last=performance.now(),acc=0,uiT=0;
// ---------- LV5~LV8 entrance: a band sweeps across the screen, longer and bigger every level ----------
let introHold=false,introEl=null,introLv=0;
const INTRO_MS=[0,0,0,0,0,1100,1500,2000,3000,3300,3600];
function heroIn(t,slot){
  const lv=t.grade+1,P=POSE[t.uid];S.fx.push({k:"pillar",x:slot.x,y:slot.y,lv,life:20+lv*4,max:20+lv*4});
  if(!P||window.FAST_LOTTO||introEl&&introLv>=lv)return;introEnd();
  const el=document.createElement("div");el.className="heroIn lv"+Math.min(lv,8)+(lv>8?" lvx":""); /* LV9 = LV8 effects (lvx) + its own band/cut (GPT LV10 art) */el.style.setProperty("--n",Math.max(4,t.name.length));
  const n=lv>=10?34:lv===9?28:lv===8?22:lv===7?14:0,sp=n?'<i class="sparks">'+Array.from({length:n},(_,k)=>`<u style="--x:${(k*37+11)%100}%;--d:${(k*.13%1.2).toFixed(2)}s;--s:${5+k%4*3}px;--f:${k%4}"></u>`).join("")+"</i>":"";
  el.innerHTML=`<i class="dim"></i><i class="orb"></i><i class="rays"></i><div class="band"><i class="line a"></i><i class="line b"></i><i class="streak"></i><span class="cut"><img alt="" src="ui/intro/cut_lv${Math.min(lv,9)}.webp"><i class="hero" style="background-image:url(sprites/${P.dir}/pose.webp)"></i></span><div class="tx"><small>LV${lv}</small><b>${t.name}</b></div></div>${sp}`;
  document.body.appendChild(el);introEl=el;introLv=lv;if(typeof voice==="function")voice(t.uid,lv>=9?.57:0);introHold=lv>=7;if(lv>=7)cv.classList.add("quake"+Math.min(lv,8));
  el.onclick=introEnd;introEnd.t=setTimeout(introEnd,INTRO_MS[lv]);introEnd.h=setTimeout(()=>introHold=false,lv>=8?2300:lv===7?1200:0)}
function introEnd(){if(introEl)introEl.remove();introEl=null;introLv=0;introHold=false;cv.classList.remove("quake7","quake8");clearTimeout(introEnd.t);clearTimeout(introEnd.h)}
function drawPillar(c,f,a){const u=1-a,C=["96,200,255","255,176,92","255,70,60","190,130,255","120,250,255","255,250,235"][Math.max(0,Math.min(5,f.lv-5))],w=TS*(.7+.12*(f.lv-5))*(u<.2?u/.2:1-.5*u),h=TS*(5+f.lv),X=f.x*K,Y=f.y*K+TS*.4;
  c.globalAlpha=Math.min(1,a*1.5);const g=c.createLinearGradient(0,Y,0,Y-h);g.addColorStop(0,`rgba(${C},.95)`);g.addColorStop(.5,`rgba(${C},.45)`);g.addColorStop(1,`rgba(${C},0)`);c.fillStyle=g;c.fillRect(X-w,Y-h,w*2,h);
  const g2=c.createLinearGradient(0,Y,0,Y-h*.8);g2.addColorStop(0,"rgba(255,255,255,.85)");g2.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g2;c.fillRect(X-w*.35,Y-h*.8,w*.7,h*.8);
  for(let k=0;k<f.lv-4;k++){const q=Math.min(1,Math.max(0,u*1.5-k*.16));if(q<=0||q>=1)continue;const r=TS*(.6+q*(1.2+.45*(f.lv-4)));c.globalAlpha=1-q;c.lineWidth=TS*.16*(1-q)+1;c.strokeStyle=`rgb(${C})`;c.beginPath();c.ellipse(X,Y,r,r*.42,0,0,7);c.stroke()}}
function loop(now){
  const dt=Math.min(.25,(now-last)/1000);last=now;
  if(S&&S.sel)placeBubble();
  augLoopCheck();shopRender();
  const menuHold=S&&running&&(S.sel||(MQ.matches&&rail.classList.contains("open")));document.body.classList.toggle("menuHold",!!menuHold&&!paused);
  if(S&&running&&!paused&&!rewardOpen&&!augOpen&&!pickOpen&&!shopOpen&&!menuHold&&!introHold&&!lottoBusy&&!(typeof emgHeld==="function"&&emgHeld())){ /* 12-02: the field stops while the lotto spins */acc+=dt*24*speed;let n=0;while(acc>=1&&n<300&&running&&!rewardOpen&&!augOpen&&!pickOpen&&!shopOpen&&!lottoBusy&&!emgHeld()){tick();acc-=1;n++}if(acc>=1)acc=0} /* 12-03 검토: 틱 도중 보상창이 뜨면 남은 틱 멈춤 */
  render();uiT+=dt;if(uiT>.25){uiT=0;hud();if(S&&tab)refreshLive()}
  requestAnimationFrame(loop);
}
let lastSig="";
function refreshLive(){const sig=[S.ore,S.gas,S.mis.join(),S.wi,S.towers.length,S.sel&&S.sel.id,running].join("|");if(sig!==lastSig){lastSig=sig;renderPanels()}}
requestAnimationFrame(loop);

document.addEventListener("click",e=>{if(e.target&&e.target.closest&&e.target.closest("#navOdds")&&typeof showOdds==="function")showOdds()});
/* 12-02 small phones: shrink the top row (resources + pause/speed/sound) to fit instead of pushing buttons off screen */
let hudKey="";function fitHud(){const h=document.querySelector(".hud");if(!h)return;h.style.zoom="";if(!MQ.matches)return;const over=h.scrollWidth-h.clientWidth;if(over>1)h.style.zoom=Math.max(.6,h.clientWidth/h.scrollWidth-.005).toFixed(3)}
setInterval(()=>{const k=["sLife","sOre","sInt","sGas"].map(i=>{const e=$(i);return e?e.textContent:""}).join("|")+innerWidth;if(k!==hudKey){hudKey=k;fitHud()}},400);addEventListener("resize",()=>{hudKey=""});
/* 12-02 always-visible wave line under the board: current wave + waves left until the boss */
setInterval(()=>{const e=$("waveChip");if(!e||typeof S==="undefined"||!S||S.wi==null)return;const w=S.wi+1,toB=Math.ceil(w/10)*10-w,h=`<b>WAVE ${w}</b><span>${toB?`보스까지 ${toB}`:"보스 웨이브!"}</span>`;if(e.innerHTML!==h)e.innerHTML=h;e.classList.toggle("boss",!toB)},300);

/* 12-02 lotto animation: the middle box spins the kind (꽝·골드·다이아·영웅) and stops, then three boxes spin digits (stop 일→십→백) or the middle box spins heroes. ~1.3s */
function lottoRun(pr){
  lottoBusy=true;let box=$("slotM");if(!box){box=document.createElement("div");box.id="slotM";box.className="slotm";document.body.appendChild(box)}
  clearTimeout(lottoHide);box.className="slotm show lk";box.innerHTML=`<div class="res"></div><div class="reel"></div><div class="reel"></div><div class="reel"></div>`;
  const R=[...box.querySelectorAll(".reel")],res=box.querySelector(".res");
  const KI={miss:`<img class="lkI" alt="" src="ui/gacha/lotto_miss_icon.webp">`,gold:`<img class="lkI" alt="" src="ui/nav/ic_gold.webp">`,gem:`<img class="lkI" alt="" src="ui/nav/ic_gem.webp">`,char:`<img class="lkI" alt="" src="ui/nav/ic_summon.webp">`};
  const KN={miss:"꽝",gold:"골드",gem:"다이아",char:"영웅"},ks=Object.keys(KI);
  R[0].innerHTML=R[2].innerHTML=`<span class="lkQ">?</span>`;res.textContent="뭐가 나올까?";
  let i=0;const iv=setInterval(()=>{R[1].innerHTML=KI[ks[i++%4]];sfx("tick")},55);
  const T1=520;
  setTimeout(()=>{clearInterval(iv);R[1].innerHTML=KI[pr.k];R[1].classList.add("hit");sfx("reel");res.textContent=KN[pr.k]+(pr.k==="miss"?"…":"!");
    if(pr.k==="miss"){R[0].innerHTML=R[2].innerHTML="";return end(380)}
    if(pr.k==="char"){const L=byGrade(TOWERS[pr.type].grade);let j=0;R[0].innerHTML=R[2].innerHTML=KI.char;R[1].classList.remove("hit");
      const iv2=setInterval(()=>{R[1].innerHTML=`<span class="lkH">${heroPic(L[j++%L.length],1)}</span>`;sfx("tick")},70);
      setTimeout(()=>{clearInterval(iv2);R[1].innerHTML=`<span class="lkH">${heroPic(TOWERS[pr.type],1)}</span>`;R[1].classList.add("hit");sfx("reel");end(0)},560);return}
    const ds=String(pr.num).padStart(3,"0").split(""),stop=[0,0,0];R.forEach(r=>r.classList.remove("hit"));
    const dg=(d,lead)=>`<b class="lkD${lead?" z":""}">${d}</b>`;
    const iv3=setInterval(()=>{R.forEach((r,k)=>{if(!stop[k])r.innerHTML=dg(Math.floor(Math.random()*10))});sfx("tick")},50);
    [[2,180],[1,330],[0,pr.big?640:480]].forEach(([k,ms])=>setTimeout(()=>{stop[k]=1;const lead=k<3-String(pr.num).length;R[k].innerHTML=dg(ds[k],lead);R[k].classList.add("hit");sfx("reel");if(k===0){clearInterval(iv3);end(0)}},ms));
  },T1);
  function end(ms){setTimeout(()=>{const t=pr.type!=null?TOWERS[pr.type]:null;
    res.textContent=pr.k==="miss"?"꽝! 다음엔 될 거야":pr.k==="char"?`${pr.big?"대박! ":""}LV${t.grade+1} 영웅 당첨! ${t.name}`:`${pr.refund?"꽝 보험! ":pr.big?"대박! ":""}${KN[pr.k]} +${pr[pr.k]}${pr.pct<=30?` · 상위 ${pr.pct>=1?pr.pct.toFixed(1):pr.pct.toFixed(2)}%`:""}`;
    box.classList.add(pr.k==="miss"?"lose":pr.big?"jackpot":"win");sfx(pr.k==="miss"?"miss":pr.big?"jackpot":"win");
    if(S)givePrize(pr);lottoBusy=false;lottoHide=setTimeout(()=>{box.className="slotm"},pr.big?1500:1000)},ms)}
}

/* 12-02 upgrade sheet: damage dealt so far per family (근거리·중거리·원거리) and attack type (지정·범위), share within its group */
function dmgTxt(k){const d=(S&&S.dmgPrev)||{},grp=({Melee:1,Shot:1,Sniper:1})[k]?["Melee","Shot","Sniper"]:["Single","Area"],tot=grp.reduce((a,x)=>a+(d[x]||0),0),v=d[k]||0;return S&&S.dmgPrevW?`지난 웨이브(${S.dmgPrevW}) 딜 ${tot>0?Math.round(v/tot*100):0}%`:"지난 웨이브 딜: 웨이브가 끝나면 보여요"}
setInterval(()=>{const el=$("pUpg");if(!el||!el.offsetParent)return;el.querySelectorAll("[data-dk]").forEach(e=>{const t=dmgTxt(e.dataset.dk);if(e.textContent!==t)e.textContent=t})},500);
/* 12-02 최적 배치 (rule from the user): strongest hero first. Each takes a slot with no damage loss (road time in range ≥ 97% of the best
   it can get), and among those the one that starts hitting earliest on the road (the entrance side, then keeps hitting).
   Ranged heroes do not take a road-side slot while melee heroes still need them. */
const COVER={};function coverOf(sl,N){const k=SLOTS.indexOf(sl)+"/"+N;if(k in COVER)return COVER[k].n;let n=0,f=1e9;for(let d=0;d<=PATHLEN;d+=6){const p=pathAt(d);if(inSquare(N,p[0]-sl.x,p[1]-sl.y,-CELL*.25)){n++;if(d<f)f=d}}COVER[k]={n,f};return n}
function firstHitOf(sl,N){coverOf(sl,N);return COVER[SLOTS.indexOf(sl)+"/"+N].f}
function heroPower(tw){const t=TOWERS[tw.type];return DPS_BASE[Math.min(t.grade,DPS_BASE.length-1)]*(1+(tw.conc||0))*(tw.bPow||1)*(tw.bSpd||1)}
function autoArrange(){if(!S||!running||!S.towers.length||modalUp())return;applyAuras();
  const isM=tw=>ROLE[TOWERS[tw.type].uid]==="Melee",road=sl=>slotInfo(sl).ring===1;
  const T=[...S.towers].filter(tw=>!tw.lock).sort((a,b)=>heroPower(b)-heroPower(a)||(isM(b)-isM(a)));const free=new Set(SLOTS.filter(s=>!(s.tower&&s.tower.lock))),plan=new Map();let meleeLeft=T.filter(isM).length;
  for(const tw of T){const t=TOWERS[tw.type],N=rtOf(t)+(tw.rB||0),m=isM(tw);if(m)meleeLeft--;
    let cand=[...free];if(!m){const spareRoad=cand.filter(road).length-meleeLeft;if(spareRoad<=0){const off=cand.filter(sl=>!road(sl));if(off.length)cand=off}}
    const best=Math.max(...cand.map(sl=>coverOf(sl,N)));const cv=cand.map(sl=>coverOf(sl,N)).sort((a,b)=>a-b),med=cv[Math.floor(cv.length/2)],thr=m?Math.min(best*.97,med*.9):best*.97,ok=cand.filter(sl=>coverOf(sl,N)>=thr); /* melee (user rule 12-02): any road-side cell already hits its 3 cells all wave long, so corners do not outrank the entrance side — fill from the entrance */
    ok.sort((a,b)=>firstHitOf(a,N)-firstHitOf(b,N)||coverOf(b,N)-coverOf(a,N));const sl=ok[0];free.delete(sl);plan.set(tw,sl)}
  {const ps=(S.powSlots||[]).map(i=>SLOTS[i]).filter(s=>s&&!(s.tower&&s.tower.lock)),onP=new Set();for(const p of ps){const cur=[...plan].find(([,s])=>s===p);const rN=tw=>rtOf(TOWERS[tw.type])+(tw.rB||0),h=T.find(tw=>!onP.has(tw)&&reachPath(p,rN(tw))&&(!cur||cur[0]===tw||reachPath(plan.get(tw),rN(cur[0]))));if(!h){if(cur)onP.add(cur[0]);continue}const hs=plan.get(h);plan.set(h,p);if(cur&&cur[0]!==h)plan.set(cur[0],hs);onP.add(h)}} /* 12-09 강화 칸에는 가장 센 영웅 · 밀려난 영웅이 길에 닿는 자리일 때만 맞바꿈(스콜라 안쪽 갇힘) */
  let moved=0;for(const s of SLOTS)if(!(s.tower&&s.tower.lock))s.tower=null;
  for(const[tw,sl]of plan){const mv=tw.slot!==sl;if(mv)moved++;tw.slot=sl;tw.x=sl.x;tw.y=sl.y;sl.tower=tw;if(mv){S.fx.push({k:"pop",x:sl.x,y:sl.y,r:44,c:"#ffd34f",life:30,max:30});S.fx.push({k:"txt",t:"이동",x:sl.x,y:sl.y-WT*.75,c:"#ffd34f",sc:"#14284E",life:40,max:40})}}
  S.sel=null;applyAuras();renderPanels();sfx(moved?"build":"tick");log(moved?`자동 배치 완료 (${moved}명 이동)`:"현재 배치 유지","good");if(typeof toast==="function")toast(moved?`자동 배치 · ${moved}명 이동`:"현재 배치 유지")}
document.addEventListener("click",e=>{if(e.target&&e.target.closest&&e.target.closest("#navArrange"))autoArrange()});

/* 12-02 LV9·LV10 heroes (lv9-10-developer v2, uid 901~912): each copies its family LV8 (effects, mode, range) and scales damage by LV_R per level;
   area heroes widen with level. Contacts = contact.json/2, size kr vs LV8 (capped 1.12). GPT fixes pending for a9/a10 swing, r10 fire_down, r9 aura. */
(()=>{
const add=(uid,from,name,grade,dir,pose)=>{
  const base=TOWERS.find(t=>t.uid===from);if(!base||TOWERS.some(t=>t.uid===uid))return;
  const m=Math.pow(LV_R,grade-base.grade),t={...base,uid,name,grade,i:TOWERS.length,dmg:Math.round(base.dmg*m),bonus:Math.round(base.bonus*m)};
  if(base.area&&base.splash[2]>0){const r=(1+SPL_K*grade)/(1+SPL_K*base.grade),h=(1+HIT_K*grade)/(1+HIT_K*base.grade);t.splash=base.splash.map(v=>Math.round(v*r));t.dmg=Math.max(1,Math.round(t.dmg/h));t.bonus=Math.round(t.bonus/h);t.maxHit=MAX_HIT[grade]||base.maxHit} /* 범위는 레벨마다 넓게, 한 대는 가볍게 */
  TOWERS.push(t);ROLE[uid]=ROLE[from];TIER[uid]=TIER[from];MODE[uid]=MODE[from];HERO_CD[uid]=HERO_CD[from];ROSTER.add(uid);
  POSE[uid]={...POSE[from],dir,...pose,k:POSE[from].k*pose.kr};delete POSE[uid].kr;for(const k in POSE[uid])if(POSE[uid][k]===null)delete POSE[uid][k];
  if(typeof heroSprites==="function"&&typeof sprLoad==="function")sprLoad(heroSprites(uid,POSE[uid]));
};
/* 발사점·대각선 접점은 전달본 v2 contact.json(512칸)을 256칸으로. kr = 같은 계열 LV8 대비 크기(보이는 키 기준, 레벨당 +2%). 효과 설정은 같은 계열 LV8을 본뜸 */
add(901,305,"단휘",8,"s9_dark",{"diag": {"up": [225.5, 58], "down": [234, 219.5]}, "mz": [252, 139], "kr": 1.07, "foff": [[0, 0], [0, 0], [0, 0], [0, 0]], "doff": {"up": [0, 0], "down": [0, 0]}, "dsz": {"up": 1, "down": 1}, "cut": null, "shot": null}); // 12-02 s9_new.zip: new design (thrust; old 월식 검황 dropped)
// off: needs fix · add(902,305,"천벌 무제",9,"s10_asura",{"swb": 1, "diag": {"up": [206.0, 76.5], "down": [206.5, 193.5]}, "mz": [206.0, 139.0], "kr": 1.12, "foff": [[0, 0], [0, 0], [0, 0], [0, 0]], "doff": {"up": [0, 0], "down": [0, 0]}, "dsz": {"up": 1, "down": 1}, "cut": 0});
add(903,408,"이솔",8,"a9_new",{"diag": {"up": [238, 83], "down": [238, 209]}, "mz": [239, 195], "kr": 1.067, "foff": [[0,0],[0,0],[0,0],[0,0]], "doff": {"up": [0,0], "down": [0,0]}, "dsz": {"up": 1, "down": 1}, "reach": 1, "swing": 1, "dust": null, "xfer": null}); // 12-03b heroes-425-903-dev.zip: 초승달 도끼 새 그림 / 이전 a9_new_windup.zip: new design (spiked mace slam; old 빙하 파쇄왕 dropped)
// off: needs fix · add(904,408,"진동 패왕",9,"a10_quake",{"diag": {"up": [193.5, 41.0], "down": [193.0, 238.5]}, "mz": [217.0, 230.5], "kr": 1.12, "foff": [[0, 0], [0, 0], [0, 0], [0, 0]], "doff": {"up": [0, 0], "down": [0, 0]}, "dsz": {"up": 1, "down": 1}, "dust": 0, "xfer": null, "reach": 1, "swing": 1});
// off: kept the LV10 art instead · add(905,428,"흑야 집행관",8,"t9_nighthunt",{"diag": {"up": [202.5, 75.5], "down": [202.5, 172.5]}, "mz": [211.5, 106.0], "kr": 1.06});
add(906,428,"아델",8,"t10_supernova",{"diag": {"up": [181, 82], "down": [191, 185]}, "mz": [219, 131], "kr": 1.06});
// off: kept the LV10 art instead · add(907,418,"허공 대현자",8,"m9_voidsage",{"diag": {"up": [184.0, 79.0], "down": [191.0, 157.0]}, "mz": [199.0, 109.0], "kr": 1.12, "foff": [[0, 0], [0, 0], [0, 0], [0, 0]], "doff": {"up": [0, 0], "down": [0, 0]}, "dsz": {"up": 1, "down": 1}});
add(908,418,"베이라",8,"m10_eclipse",{"diag": {"up": [212, 70], "down": [200, 213]}, "mz": [207, 220], "kr": 1.12, "foff": [[0, 0], [0, 0], [0, 0], [0, 0]], "doff": {"up": [0, 0], "down": [0, 0]}, "dsz": {"up": 1, "down": 1}});
add(909,448,"카르덴",8,"r9_new",{"diag": {"up": [235, 60], "down": [234, 173]}, "mz": [246, 105], "kr": 0.985, "foff": [[0,0],[0,0],[0,0],[0,0]], "doff": {"up": [0,0], "down": [0,0]}, "dsz": {"up": 1, "down": 1}, "swing": null, "dsw": 0}); /* dsw 0 = no swing_up/down sheets */ // 12-03 r9_new.zip 원거리 지정 LV9 (강철 중석궁, 청록 결정탄). 성흔 명사수(r9_stigma) 폐기
// off: needs fix · add(910,448,"운명 관측자",9,"r10_fate",{"diag": {"up": [200.5, 124.0], "down": [187.0, 194.5]}, "mz": [182.0, 149.0], "kr": 1.079});
// off: kept the LV10 art instead · add(911,438,"황혼 함포제독",8,"b9_admiral",{"diag": {"up": [176.0, 73.5], "down": [209.0, 162.0]}, "mz": [195.5, 103.5], "kr": 1.063});
add(912,438,"세르온",8,"b10_starrealm",{"diag": {"up": [199, 74], "down": [204, 171]}, "mz": [217, 100], "kr": 1.063});
})();

/* 12-03 size pass 2: KFIX evened out visible HEIGHT only, so squat/wide heroes (kneeling sniper, wide beasts) looked big and thin ones (kendo kid, Hakon) small. Now each hero is scaled so height^.3 × sqrt(body area)^.7 follows one smooth curve over the levels (+1.8%/LV), clamp .78~1.25. Measured from the idle frame alpha (scratch sz.py). */
const KFIX2={"204":1.153,"61":1.093,"211":0.969,"213":0.917,"104":0.877,"54":0.878,"51":0.946,"305":0.99,"401":1.062,"402":0.961,"403":1.181,"404":0.963,"405":0.841,"406":0.982,"407":0.956,"408":0.934,"411":0.913,"412":0.947,"413":0.941,"414":1.021,"415":0.945,"416":0.91,"417":1.046,"418":1.121,"421":1.037,"422":1.062,"423":1.053,"424":1.048,"425":1.047,"427":1.011,"428":1.044,"431":0.977,"432":1.053,"433":1.028,"434":1.1,"435":0.945,"436":0.969,"437":1.023,"438":0.942,"441":1.017,"442":0.912,"443":0.904,"444":1.09,"445":1.071,"446":0.916,"447":1.037,"448":1.068,"901":1.054,"906":0.986,"908":1.082,"912":1.036};for(const[u,f]of Object.entries(KFIX2))if(POSE[u])POSE[u].k*=f;
/* 12-03 size pass 3 (user: 앉은 브론이 브루노보다, 무진이 두만보다 커 보임): pass 2 counted guns/wings/bulk as body. Hand-tuned by eye on per-level lineups, then on one long line of all heroes comparing heads and legs. Then GPT size review (hero-size-review.zip, judged by head+chest+leg, weapons/wings/tails excluded) multiplied in. */
const KFIX3={"61":0.723,"402":1.002,"412":1.063,"422":0.878,"442":0.823,"403":1.115,"413":0.921,"433":1.103,"443":0.835,"213":0.997,"414":0.88,"444":1.054,"405":1.04,"425":0.903,"415":1.152,"104":1.08,"416":1.271,"436":0.951,"406":0.905,"426":0.938,"51":1.37,"407":1.357,"417":0.959,"428":0.953,"448":0.947,"901":1.063,"906":1.054,"438":1.076,"437":1.022,"447":1.078,"445":0.749,"432":0.985,"204":0.8,"401":0.922,"411":1.0,"421":0.843,"211":1.02,"424":0.902,"434":1.03,"54":0.994,"435":1.242,"446":0.842,"427":0.959,"408":1.251,"418":1.084,"903":1.036,"908":0.941,"909":1.034,"912":0.939,"441":0.921,"423":0.928,"305":1.137,"431":0.904};for(const[u,f]of Object.entries(KFIX3))if(POSE[u])POSE[u].k*=f;
/* 12-07 LV10 6명 (GPT lv10_heroes_01-06.zip, tools/install_lv10.py로 256칸 변환). 같은 계열 LV8을 본뜨고 피해는 LV_R배·범위 확산(LV9 add와 같은 규칙).
   접점 = contact.json/2. 크기 = 머리 끝 기준 화면 키 281×1.02^(LV−2) = 329 ÷ (발 233 − 머리 끝 y). */
(()=>{
const Z={foff:[[0,0],[0,0],[0,0],[0,0]],doff:{up:[0,0],down:[0,0]},dsz:{up:1,down:1},aura:1};
const add=(uid,from,name,dir,top,pose)=>{
  const base=TOWERS.find(t=>t.uid===from);if(!base||TOWERS.some(t=>t.uid===uid))return;const grade=9;
  const m=Math.pow(LV_R,grade-base.grade),t={...base,uid,name,grade,i:TOWERS.length,dmg:Math.round(base.dmg*m),bonus:Math.round(base.bonus*m)};
  if(base.area&&base.splash[2]>0){const r=(1+SPL_K*grade)/(1+SPL_K*base.grade),h=(1+HIT_K*grade)/(1+HIT_K*base.grade);t.splash=base.splash.map(v=>Math.round(v*r));t.dmg=Math.max(1,Math.round(t.dmg/h));t.bonus=Math.round(t.bonus/h);t.maxHit=MAX_HIT[grade]||base.maxHit}
  TOWERS.push(t);ROLE[uid]=ROLE[from];TIER[uid]=TIER[from];MODE[uid]=MODE[from];HERO_CD[uid]=HERO_CD[from];ROSTER.add(uid);
  POSE[uid]={...POSE[from],dir,...Z,...pose,k:+(281*Math.pow(1.02,8)/(233-top)).toFixed(3)};for(const k in POSE[uid])if(POSE[uid][k]===null)delete POSE[uid][k];
  if(typeof heroSprites==="function"&&typeof sprLoad==="function")sprLoad(heroSprites(uid,POSE[uid]));
};
add(1001,305,"태린","lv10_m_single",76,{diag:{up:[252,63],down:[242.5,203]},mz:[250,135.5],cut:null,shot:null,swing:1,hit:1});
add(1002,408,"둔렉","lv10_m_area",76,{diag:{up:[218,62.5],down:[223,222.5]},mz:[251,142],reach:1,swing:1,hit:1,dust:null,xfer:null});
add(1003,428,"로엔","lv10_s_single",74,{diag:{up:[181,81.5],down:[201,182]},mz:[227,128],swing:null,dsw:0,shot:1,hit:1});
add(1004,418,"자련","lv10_s_area",74,{diag:{up:[179,76],down:[207,186]},mz:[215.5,127.5],swing:null,dsw:0,shot:1,hit:1,hy:.65});
add(1005,448,"퀸벨","lv10_r_single",76.5,{diag:{up:[193,56],down:[196.5,172]},mz:[238.5,114],swing:null,dsw:0,shot:1,hit:1});
add(1006,438,"뮤제트","lv10_r_area",75,{diag:{up:[192.5,69.5],down:[184.5,155]},mz:[202,121],swing:null,dsw:0,shot:1,hit:1,hy:.72});
})();
