// ---------- augments: every 5 cleared waves, pick 1 of 3 (silver 60% / gold 32% / prism 8%) ----------
// 12-02 item rework: 21 categories x bronze/silver/gold/diamond + kept specials. Items of one category stack (different tiers);
// each effect key is summed over owned items and clamped by ITEM_CAP, so stacking can never print money or grow without bound.
const FAMN={Melee:"근거리",Shot:"중거리",Sniper:"원거리"},FAMIC={Melee:"melee",Shot:"shot",Sniper:"snipe"};
const AUGS=[
  ...["Melee","Shot","Sniper"].flatMap(r=>[
    {id:`f_pow_${r}`,tier:0,cat:"fam",name:`${FAMN[r]} 강타`,desc:`${FAMN[r]} 영웅 공격력 +20%`,fx:{[`atk_${r}`]:.2},need:r,ic:`${FAMIC[r]}_pow`},
    {id:`f_spd_${r}`,tier:1,cat:"fam",name:`${FAMN[r]} 연타`,desc:`${FAMN[r]} 영웅 공속 +25%`,fx:{[`spd_${r}`]:.25},need:r,ic:`${FAMIC[r]}_spd`},
    {id:`f_all_${r}`,tier:3,cat:"fam",name:`${FAMN[r]} 군단`,desc:`${FAMN[r]} 영웅 공격력·공속 +50%`,fx:{[`atk_${r}`]:.5,[`spd_${r}`]:.5},need:r,ic:`${FAMIC[r]}_pow`}]),
  {id:"f_single",tier:2,cat:"fam",name:"일점사",desc:"지정(한 명 공격) 영웅 공격력 +35%",fx:{atk_Single:.35},need:"Single",ic:"single_pow"},
  {id:"f_area",tier:2,cat:"fam",name:"광역 폭격",desc:"범위 영웅 공격력 +25%",fx:{atk_Area:.25},need:"Area",ic:"area_pow"},
  {id:"p_road",tier:0,cat:"pos",name:"길목 수비",desc:"길 옆 칸 영웅 공격력 +15%",fx:{atk_road:.15},ic:"melee_pow"},
  {id:"p_mid",tier:1,cat:"pos",name:"중앙 망루",desc:"가운데 세로줄(길에서 가장 먼 줄) 영웅 사거리 +1칸",fx:{rng_mid:1},ic:"snipe_range"},
  {id:"p_row",tier:2,cat:"pos",name:"일렬 진형",desc:"같은 가로줄에 3명 이상이면 그 줄 공격력 +20%",fx:{atk_row:.2},ic:"trinity"},
  {id:"p_all",tier:3,cat:"pos",name:"천리안",desc:"모든 영웅 사거리 +1칸",fx:{rng_all:1},ic:"snipe_range"},
  {id:"g_now",tier:0,cat:"gold",name:"금화 주머니",desc:"지금 바로 골드 +200",fx:{},now:{gold:200},ic:"cash_now"},
  {id:"g_pct",tier:1,cat:"gold",name:"현상금",desc:"웨이브 보상 골드 +20%",fx:{wave_gold_pct:.2},ic:"hunter"},
  {id:"g_wave",tier:2,cat:"gold",name:"금광",desc:"웨이브 끝마다 골드 +40",fx:{wave_gold:40},ic:"cash_now"},
  {id:"g_rain",tier:3,cat:"gold",name:"황금 비",desc:"웨이브 끝마다 골드 +60",fx:{wave_gold:60},ic:"cash_now"},
  {id:"d_now",tier:0,cat:"dia",name:"다이아 주머니",desc:"지금 바로 다이아 +150",fx:{},now:{gem:150},ic:"gem_mine"},
  {id:"d_wave",tier:1,cat:"dia",name:"다이아 광맥",desc:"웨이브 끝마다 다이아 +50",fx:{wave_dia:50},ic:"gem_mine"},
  {id:"d_cheap",tier:2,cat:"dia",name:"짠돌이",desc:"업그레이드 비용 -20%",fx:{upg_cost:.2},ic:"cheap_upg"},
  {id:"d_cheap2",tier:3,cat:"dia",name:"절약왕",desc:"업그레이드 비용 -30%",fx:{upg_cost:.3},ic:"cheap_upg"},
  {id:"s_sell1",tier:0,cat:"sell",name:"흥정",desc:"영웅 판매가 +20% (판매 아이템 합쳐 최대 +80%)",fx:{sell:.2},ic:"junk"},
  {id:"s_sell2",tier:1,cat:"sell",name:"단골",desc:"영웅 판매가 +40% (판매 아이템 합쳐 최대 +80%)",fx:{sell:.4},ic:"junk"},
  {id:"s_sell3",tier:2,cat:"sell",name:"수완가",desc:"영웅 판매가 +60% (판매 아이템 합쳐 최대 +80%)",fx:{sell:.6},ic:"junk"},
  {id:"s_sell4",tier:3,cat:"sell",name:"거상",desc:"영웅 판매가 +80% (판매 아이템 합쳐 최대 +80%)",fx:{sell:.8},ic:"junk"},
  {id:"summon_bless",tier:0,cat:"sumlv",name:"소환 축복",desc:"소환할 때 LV2가 나올 확률 +5%p",fx:{sum_lv2:.05}},
  {id:"u_lv2b",tier:1,cat:"sumlv",name:"소환 은총",desc:"소환할 때 LV2가 나올 확률 +8%p",fx:{sum_lv2:.08},ic:"summon_bless"},
  {id:"u_lv2c",tier:2,cat:"sumlv",name:"소환 기적",desc:"소환할 때 LV2가 나올 확률 +10%p",fx:{sum_lv2:.1},ic:"summon_bless"},
  {id:"u_lv2d",tier:3,cat:"sumlv",name:"소환 신탁",desc:"소환할 때 LV2가 나올 확률 +20%p",fx:{sum_lv2:.2},ic:"summon_bless"},
  {id:"sum_jack1",tier:1,cat:"sumlv",name:"행운의 손",desc:"소환할 때 LV3이 나올 확률 +2%p",fx:{sum_lv3:.02}},
  {id:"sum_jack2",tier:3,cat:"sumlv",name:"대박 소환",desc:"소환할 때 LV3 확률 +3.5%p, LV4 확률 +0.4%p",fx:{sum_lv3:.035,sum_lv4:.004}},
  ...[["recruit","인력사무소",2],["effect","아이템상점",4],["forge","영웅진급실",4],["goldcasino","골드카지노",2],["diacasino","다이아카지노",4]].map(([k,n,v])=>({id:`o_${k}`,tier:0,cat:"shop",name:`${n} 단골`,desc:`${n} 열림 확률 +${v}%p`,fx:{[`shop_${k}`]:v/100},ic:"lucky_coin"})),
  {id:"o_all",tier:1,cat:"shop",name:"상점가",desc:"모든 상점 열림 확률 +5%p",fx:{shop_all:.05},ic:"lucky_coin"},
  {id:"o_boss",tier:2,cat:"shop",name:"보스 축제",desc:"보스를 잡으면 닫힌 상점 1개가 열림",fx:{shop_boss:1},ic:"lucky_coin"},
  {id:"o_wave",tier:3,cat:"shop",name:"상점 개방",desc:"5웨이브마다 닫힌 상점 하나가 열림",fx:{shop_wave:1/5},ic:"lucky_coin"},
  {id:"r_luck",tier:0,cat:"rec",name:"인재 발굴",desc:"인력사무소 LV3 이상 카드 확률 2배",fx:{rec_luck:1},ic:"supply_call"},
  {id:"r_card",tier:1,cat:"rec",name:"면접 확대",desc:"인력사무소 카드 +1장",fx:{rec_cards:1},ic:"supply_call"},
  {id:"r_one",tier:2,cat:"rec",name:"특급 인재",desc:"인력사무소 카드 1장은 LV3 이상",fx:{rec_hi:1},ic:"supply_vip"},
  {id:"r_all",tier:3,cat:"rec",name:"드림팀",desc:"인력사무소 카드 +1장, 모두 LV3 이상",fx:{rec_hi:9,rec_cards:1},ic:"supply_vip"},
  {id:"k_p1",tier:0,cat:"forge",name:"숙련공",desc:"영웅진급실 성공 확률 +10%p",fx:{forge_p:.1},ic:"god_call"},
  {id:"k_save",tier:1,cat:"forge",name:"보험 증서",desc:"진급에 실패해도 1번은 영웅이 남음",fx:{},now:{forgeTok:1},ic:"god_call"},
  {id:"k_p2",tier:2,cat:"forge",name:"명장",desc:"영웅진급실 성공 확률 +20%p",fx:{forge_p:.2},ic:"god_call"},
  {id:"k_safe",tier:3,cat:"forge",name:"불멸의 망치",desc:"진급에 실패해도 영웅이 사라지지 않음",fx:{forge_safe:1},ic:"god_call"},
  {id:"i_luck1",tier:0,cat:"ish",name:"행운 부적",desc:"아이템상점 실버 이상 확률 +15%p",fx:{ish_luck:.15},ic:"lucky_coin"},
  {id:"i_luck2",tier:1,cat:"ish",name:"황금 부적",desc:"아이템상점 골드 이상 확률 +15%p",fx:{ish_gold:.15},ic:"lucky_coin"},
  {id:"i_roll",tier:2,cat:"ish",name:"한 번 더",desc:"아이템상점 무료 다시 뽑기 +1회",fx:{ish_roll:1},ic:"fate_dice"},
  {id:"i_dia",tier:3,cat:"ish",name:"다이아 예약",desc:"다음 아이템상점 1번은 다이아 등급",fx:{},now:{diaNext:1},ic:"lucky_coin"},
  {id:"c_hr",tier:0,cat:"cas",name:"행운 숫자",desc:"카지노 백의 자리에 큰 숫자가 더 잘 나옴",fx:{cas_hr:.1},ic:"jackpot"},
  {id:"c_dbl",tier:1,cat:"cas",name:"배짱",desc:"카지노 2배 뽑기 성공 확률 +10%p",fx:{cas_dbl:.1},ic:"jackpot"},
  {id:"c_th",tier:2,cat:"cas",name:"천운",desc:"카지노 천의 자리 1 이상 확률 2배",fx:{cas_th:1},ic:"jackpot"},
  {id:"c_sure",tier:3,cat:"cas",name:"승부사",desc:"카지노 2배 뽑기 첫 번은 항상 성공",fx:{cas_sure:1},ic:"jackpot"},
  {id:"free_ticket",tier:0,cat:"lot",name:"꽝 보험",desc:"룰렛이 꽝(0배)이면 건 골드의 30%를 돌려받음",fx:{lot_refund:.3}},
  {id:"l_1",tier:1,cat:"lot",name:"안전 베팅권",desc:"20웨이브마다 안전 베팅권 1장: 룰렛이 꽝이면 건 골드를 최대 1,000까지 돌려받음",fx:{lot_free:.05},ic:"free_ticket"},
  {id:"l_2",tier:2,cat:"lot",name:"안전 베팅권 묶음",desc:"15웨이브마다 안전 베팅권 1장: 룰렛이 꽝이면 건 골드를 최대 1,000까지 돌려받음",fx:{lot_free:1/15},ic:"free_ticket"},
  {id:"l_3",tier:3,cat:"lot",name:"안전 베팅권 금고",desc:"10웨이브마다 안전 베팅권 1장: 룰렛이 꽝이면 건 골드를 최대 1,000까지 돌려받음",fx:{lot_free:.1},ic:"free_ticket"},
  {id:"h_ace",tier:0,cat:"hero",name:"에이스",desc:"가장 높은 레벨 영웅 1명 공격력 +15%",fx:{atk_top:.15},ic:"single_pow"},
  {id:"h_lone",tier:1,cat:"hero",name:"외톨이",desc:"주변 8칸에 다른 영웅이 없는 영웅 공격력 +20%",fx:{atk_lone:.2},ic:"single_spd"},
  {id:"h_legend",tier:2,cat:"hero",name:"전설의 무리",desc:"LV5 이상 영웅 1명마다 모두 공격력 +5% (최대 +40%)",fx:{atk_lv5:.05},ic:"pure"},
  {id:"h_up",tier:3,cat:"hero",name:"전설 소환권",desc:"다음 소환 2번은 LV5 영웅이 나옴",fx:{},now:{sumTok:[4,2]},ic:"god_call"},
  {id:"v_5",tier:0,cat:"life",name:"응급 처치",desc:"목숨 +5",fx:{},now:{life:5},ic:"iron_wall"},
  {id:"iron_wall",tier:1,cat:"life",name:"철벽",desc:"목숨 +10",fx:{},now:{life:10}},
  {id:"v_boss",tier:2,cat:"life",name:"성벽 보강",desc:"목숨 +15, 보스를 놓치면 목숨 -5만",fx:{boss_leak:5},now:{life:15},ic:"iron_wall"},
  {id:"v_30",tier:3,cat:"life",name:"불굴",desc:"목숨 +25",fx:{},now:{life:25},ic:"iron_wall"},
  {id:"n_cap",tier:0,cat:"int",name:"금고 확장",desc:"이자 최대치 +100 (기본 200)",fx:{int_cap:100},ic:"interest"},
  {id:"n_rate",tier:1,cat:"int",name:"복리",desc:"이자율 +5%p (기본: 가진 골드의 5%)",fx:{int_rate:.05},ic:"interest"},
  {id:"n_bank",tier:2,cat:"int",name:"은행가",desc:"이자율 +5%p, 이자 최대치 +200",fx:{int_rate:.05,int_cap:200},ic:"interest"},
  {id:"n_rich",tier:3,cat:"int",name:"재벌",desc:"이자율 +10%p, 이자 최대치 +400",fx:{int_rate:.1,int_cap:400},ic:"interest"},
  ...[[0,"신병",1],[1,"용병",2],[2,"정예병",3],[3,"영웅 초빙",5]].map(([t,n,g])=>({id:`e_lv${g+1}`,tier:t,cat:"get",name:n,desc:`무작위 LV${g+1} 영웅 ${g>=4?1:g===2?3:2}명`,fx:{},now:{hero:g,heroN:g>=4?1:g===2?3:2},ic:"devil_deal"})),
  {id:"x_one",tier:0,cat:"rnd",name:"특훈",desc:"가장 낮은 레벨 영웅 1명이 한 레벨 위로",fx:{},now:{lowUp:1},ic:"junk"},
  {id:"x_dice2",tier:1,cat:"rnd",name:"소환권 묶음",desc:"다음 소환 8번은 LV2 영웅이 나옴",fx:{},now:{sumTok:[1,8]},ic:"fate_dice"},
  {id:"fate_dice",tier:2,cat:"rnd",name:"황금 소환권",desc:"다음 소환 6번은 LV3 영웅이 나옴",fx:{},now:{sumTok:[2,6]}},
  {id:"x_rise",tier:3,cat:"rnd",name:"대승급",desc:"판의 LV1~LV3 영웅이 모두 한 레벨 위로",fx:{},now:{rise:1},ic:"double_up"},
  {id:"m_c1",tier:0,cat:"scost",name:"할인 쿠폰",desc:"소환 비용 -3%",fx:{sum_cost:.03},ic:"cash_now"},
  {id:"m_c2",tier:1,cat:"scost",name:"도매가",desc:"소환 비용 -7%",fx:{sum_cost:.07},ic:"cash_now"},
  {id:"m_c3",tier:2,cat:"scost",name:"원가 소환",desc:"소환 비용 -12%",fx:{sum_cost:.12},ic:"cash_now"},
  {id:"m_free",tier:3,cat:"scost",name:"대량 구매",desc:"소환 비용 -15%",fx:{sum_cost:.15},ic:"summon_bless"},
  {id:"t_k1",tier:0,cat:"kill",name:"전리품",desc:"적 2마리를 잡을 때마다 골드 +1",fx:{kill_gold:1/2},ic:"hunter"},
  {id:"t_k2",tier:1,cat:"kill",name:"약탈",desc:"적 3마리를 잡을 때마다 골드 +2",fx:{kill_gold:2/3},ic:"hunter"},
  {id:"t_boss",tier:2,cat:"kill",name:"보스 현상금",desc:"보스를 잡으면 골드 +400, 다이아 +200",fx:{boss_dia:200,boss_gold:400},ic:"boss_hunter"},
  {id:"t_k3",tier:3,cat:"kill",name:"싹쓸이",desc:"적 1마리를 잡을 때마다 골드 +1",fx:{kill_gold:1},ic:"hunter"},
  {id:"w_start",tier:0,cat:"weak",name:"진흙길",desc:"모든 적 이동 속도 -6%",fx:{slow_all:.06},ic:"trap_frost"},
  {id:"w_boss",tier:1,cat:"weak",name:"보스 약화",desc:"보스 체력 -35%",fx:{hp_boss:.35},ic:"boss_hunter"},
  {id:"w_all",tier:2,cat:"weak",name:"쇠약",desc:"모든 적 체력 -15%",fx:{hp_all:.15},ic:"totem_curse"},
  {id:"time_warp",tier:3,cat:"weak",name:"시간 왜곡",desc:"모든 적이 영구히 35% 느려짐",fx:{}},
  {id:"z_once",tier:0,cat:"ins",name:"액땜",desc:"처음 놓치는 적 1마리는 목숨이 안 줆",fx:{},now:{leakTok:1},ic:"iron_wall"},
  {id:"z_wave",tier:1,cat:"ins",name:"수호 결계",desc:"웨이브마다 처음 놓치는 적 2마리는 목숨이 안 줆 (보스 제외)",fx:{leak_wave:2},ic:"ward_break"},
  {id:"z_boss",tier:2,cat:"ins",name:"보스 방패",desc:"보스를 놓쳐도 목숨이 안 줆 (3번까지)",fx:{},now:{bossTok:3},ic:"iron_wall"},
  {id:"z_rev",tier:3,cat:"ins",name:"부활",desc:"목숨이 0이 되면 1번 목숨 20으로 부활",fx:{},now:{revive:1},ic:"god_call"},
  /* kept specials */
  {id:"area_count",tier:2,cat:"sp",name:"파편 탄",desc:"범위 공격 크기 +50%, 한 번에 때리는 적 +3마리",fx:{},need:"Area"},
  {id:"snipe_range",tier:1,cat:"sp",name:"매의 눈",desc:"원거리 영웅 치명타 확률 +15%p (치명타 = 2.5배 피해)",fx:{},need:"Sniper"},
  {id:"pure",tier:0,cat:"sp",name:"순수 혈통",desc:"근거리·중거리·원거리 중 하나가 판의 70% 이상이면 모든 영웅 공격력·공속 +25%",fx:{}},
  {id:"trinity",tier:2,cat:"sp",name:"삼위일체",desc:"세 계열이 각각 3명 이상이면 공격력·공속 +10%",fx:{}},
  {id:"mrg_luck1",tier:1,cat:"sp",name:"합성 운",desc:"합성할 때 두 레벨 위 영웅이 나올 확률 +1.5%p",fx:{mrg2:.015},ic:"double_up"},
  {id:"double_up",tier:2,cat:"sp",name:"겹경사",desc:"합성할 때 두 레벨 위 영웅이 나올 확률 +3%p",fx:{mrg2:.03}},
  {id:"mrg_luck3",tier:3,cat:"sp",name:"대박 합성",desc:"합성할 때 두 레벨 위 확률 +2.5%p, 세 레벨 위 확률 +0.4%p",fx:{mrg2:.025,mrg3:.004},ic:"double_up"},
  {id:"recycle",tier:2,cat:"sp",name:"재활용",desc:"합성할 때 4% 확률로 재료 영웅 1명이 사라지지 않고 남음",fx:{}},
  {id:"god_call",tier:3,cat:"sp",name:"신의 부름",desc:"다음 번 LV4 이상 영웅 합성 1회는 두 레벨 위 영웅이 나옴",fx:{}},
  {id:"boss_hunter",tier:2,cat:"sp",name:"보스 사냥꾼",desc:"보스에게 주는 피해 +100%, 일반 적에게 +20%",fx:{}},
  {id:"execute",tier:1,cat:"sp",name:"처형",desc:"체력이 15% 이하로 남은 적을 바로 처치 (보스 제외)",fx:{}},
  {id:"last_stand",tier:0,cat:"sp",name:"마지막 저항",desc:"목숨이 5 이하일 때 모든 영웅 공속 +25%",fx:{}},
  {id:"devil_deal",tier:3,cat:"sp",name:"악마의 거래",desc:"목숨 -10, 대신 무작위 LV6 영웅 1명",fx:{}},
];
/* caps on the summed effects (stacking guard) */
const ITEM_CAP={shop_wave:1,atk_Melee:1.5,atk_Shot:1.5,atk_Sniper:1.5,spd_Melee:1,spd_Shot:1,spd_Sniper:1,atk_Single:1,atk_Area:1,atk_road:.5,rng_mid:1,rng_all:1,atk_row:.6,wave_gold_pct:.5,wave_gold:300,wave_dia:150,upg_cost:.6,sell:.8,sum_lv2:.6,sum_lv3:.1,sum_lv4:.02,mrg2:.15,mrg3:.03,shop_all:.2,shop_boss:4,rec_luck:3,rec_cards:2,rec_hi:9,forge_p:.4,ish_luck:.3,ish_gold:.3,ish_roll:3,cas_hr:.2,cas_dbl:.3,cas_th:3,lot_free:.3,lot_refund:.3,atk_top:1,atk_lone:.8,atk_lv5:.05,boss_leak:7,int_rate:.15,int_cap:600,sum_cost:.4,sum_free:2,kill_gold:3,boss_dia:600,boss_gold:1200,start_slow:2,hp_boss:.4,hp_all:.3,leak_wave:2};
const SHOP_P_MAX=.5,FORGE_P_MAX=.95,INT_RATE_MAX=.25;
function M(k){if(typeof S==="undefined"||!S||!S.aug)return 0;let v=0;for(const id of S.aug){const a=AUG[id];if(a&&a.fx&&a.fx[k])v+=a.fx[k]}return ITEM_CAP[k]!=null?Math.min(ITEM_CAP[k],v):v}

// cards for lines / attack types nobody has yet (and swaps that need a second character per level) are not offered
const AUG_NEED={};
const AUG_OFF=new Set(["trap_frost","trap_spike","totem_curse","ward_break","interest","o_all"]) /* 12-03 사용자: 상점가(모든 상점 +5%p) 너무 셈 */; /* interest is now a base rule */ // 12-01: nothing gets planted on the monster road
const augLive=a=>AUG_OFF.has(a.id)?false:a.need?liveKey(a.need):a.id==="trinity"?["Melee","Shot","Sniper"].every(liveKey):a.id==="junk"||a.id==="fate_dice"?GRADE.every((_,g)=>byGrade(g).length>1):true;
const AUG=Object.fromEntries(AUGS.map(a=>[a.id,a]));
const AUG_TIER=["bronze","silver","gold","diamond"],AUG_TNAME=["브론즈","실버","골드","다이아"],AUG_TW=[.55,.33,.12];
const has=id=>!!(S&&S.aug&&S.aug.includes(id));
for(const a of AUGS)if(a.cat&&!["fam","sp"].includes(a.cat))a.ic="cat_"+a.cat; /* 12-02 ⑫: one icon per category, tier shown by the card colour */
const AUG_IMG={};for(const a of AUGS){const im=new Image();im.src=`ui/aug/icons/${a.ic||a.id}.png`;AUG_IMG[a.id]=im}
// props art
const PIMG={};for(const[k,files]of Object.entries({trap_frost:["idle","trigger"],trap_spike:["idle","trigger"],totem_curse:["idle","floor"],ward_break:["floor","floor_corner","status_break"],time_warp:["impact"]})){PIMG[k]={};for(const f of files){const im=new Image();im.src=`sprites/props/${k}/${f}.png`;PIMG[k][f]=im}}
const ok=im=>im&&im.complete&&im.naturalWidth;

// ----- stat helpers used by combat -----
function rtOf(t){return t.rt}
function mh(t){return (t.maxHit||1)+(t.area&&has("area_count")?3:0)}
function upgPrice(lv){return Math.round(upgCost(lv)*(1-M("upg_cost")))}
function augMult(tw){
  const t=TOWERS[tw.type],r=ROLE[t.uid],N=(tw.conc||0)+1;let p=(S.allIn||1),s=1;
  if(N>1){p*=1+.1*N;s*=N} // 농축: N gods -> attack speed xN and damage +N0%
  if(r==="Melee"){if(has("melee_pow"))p*=1.2;if(has("melee_spd"))s*=1.25}
  if(r==="Shot"){if(has("shot_pow"))p*=1.2;if(has("shot_spd"))s*=1.25}
  if(r==="Sniper"){if(has("snipe_pow"))p*=1.2;if(has("snipe_spd"))s*=1.25}
  if(t.area){if(has("area_pow"))p*=1.15;if(has("area_spd"))s*=1.2}else{if(has("single_pow"))p*=1.15;if(has("single_spd"))s*=1.2}
  p*=1+M("atk_"+r);s*=1+M("spd_"+r);p*=1+(t.area?M("atk_Area"):M("atk_Single")); /* 12-02 items */
  if(tw.road)p*=1+M("atk_road");if(tw.rowOn)p*=1+M("atk_row");if(tw===S.topTw)p*=1+M("atk_top");if(tw.lone)p*=1+M("atk_lone");p*=1+Math.min(.4,(S.lv5n||0)*M("atk_lv5"));
  if(S.cBuff>0){p*=1.5;s*=1.5}
  if(S.pureOn){p*=1.25;s*=1.25}if(S.trinOn){p*=1.1;s*=1.1}
  if(has("last_stand")&&S.life<=5)s*=1.25;
  return[p,s]}
function augAuras(){ // called from applyAuras: board-wide conditions, then each character's multipliers
  const roles={};for(const tw of S.towers){const r=ROLE[TOWERS[tw.type].uid];roles[r]=(roles[r]||0)+1}
  S.pureOn=has("pure")&&S.towers.length>=5&&Math.max(...Object.values(roles))>=S.towers.length*.7;
  S.trinOn=has("trinity")&&(roles.Melee||0)>=3&&(roles.Shot||0)>=3&&(roles.Sniper||0)>=3;
  {const cnt={},rows={},cx=COLS*WT/2;let top=null;S.lv5n=0;for(const tw of S.towers){cnt[tw.type]=(cnt[tw.type]||0)+1;const ry=Math.round(tw.slot.y);(rows[ry]=rows[ry]||[]).push(tw);const g=TOWERS[tw.type].grade;if(g>=4)S.lv5n++;if(!top||g>TOWERS[top.type].grade)top=tw}
    S.topTw=top;for(const tw of S.towers){tw.lone=!S.towers.some(o=>o!==tw&&Math.abs(o.slot.x-tw.slot.x)<CELL*1.5&&Math.abs(o.slot.y-tw.slot.y)<CELL*1.5); /* 12-02 (user): "one of a kind" was nearly every hero — now: no hero in the 8 cells around */tw.rowOn=rows[Math.round(tw.slot.y)].length>=3;tw.road=slotInfo(tw.slot).ring===1;tw.rB=Math.min(1,M("rng_all")+(Math.abs(tw.slot.x-cx)<CELL*.4?M("rng_mid"):0))}} /* 12-02 board-shape item flags */
  for(const tw of S.towers){const[p,s]=augMult(tw);tw.aPow=p;tw.aSpd=s;tw.bPow*=p;tw.bSpd*=s}
}
// props deal % of max HP and ignore armor; bosses and mission monsters take a quarter
function pctHit(m,pct){if(m.dead)return;const big=m.def.boss||m.kind==="mission";m.hp-=m.maxhp*pct*(big?.25:1);if(m.hp<=0)kill(m)}
function augDamage(m,v){ // final damage multipliers (after armor)
  if(has("boss_hunter"))v*=m.def.boss||m.kind==="mission"?2:1.2;
  if(m.wardT>0)v*=1.3;
  if(S.props&&S.props.totem&&inSquare(2,m.x-S.props.totem.x,m.y-S.props.totem.y,monR(m)*.5))v*=1.15;
  return v}
function augAfterHit(m){if(!m.dead&&has("execute")&&!m.def.boss&&m.kind!=="mission"&&m.hp<=m.maxhp*.15){m.hp=0;kill(m)}}

// ----- props placed on the ring path (cell index c sits at path distance c*CELL) -----
const PROP_CELLS={trap_frost:[3,9,16],trap_spike:[2,11,20],ward_break:[6,7,8],totem_curse:22,tower_bolt:5};
function cellPos(c){const p=pathAt(c*CELL);return{d:c*CELL,x:p[0],y:p[1],a:p[2]}}
function placeProps(id){
  S.props=S.props||{};
  if(id==="trap_frost"||id==="trap_spike")S.props[id]=PROP_CELLS[id].map((c,i)=>({...cellPos(c),key:id+i,trig:0}));
  if(id==="ward_break"){const cs=PROP_CELLS.ward_break.map(cellPos);S.props.ward={cells:cs,d0:cs[0].d-CELL/2,d1:cs[2].d+CELL/2}}
  if(id==="totem_curse")S.props.totem=cellPos(PROP_CELLS.totem_curse);
  if(id==="tower_bolt")S.props.bolt={...cellPos(PROP_CELLS.tower_bolt),cd:72,atk:0};
}
function augTick(){
  const P=S.props;if(!P)return;
  for(const k of["trap_frost","trap_spike"])for(const tr of P[k]||[]){if(tr.trig>0)tr.trig--;
    for(const m of S.mons){if(m.dead||Math.abs(m.d-tr.d)>CELL*.45)continue;m.tr=m.tr||new Set();if(m.tr.has(tr.key))continue;m.tr.add(tr.key);tr.trig=8;sfx(k==="trap_frost"?"frost":"spike");
      if(k==="trap_frost"){m.slowT=48;m.slowV=Math.max(m.slowV&&m.slowT>0?m.slowV:0,.4)}else pctHit(m,.04)}}
  if(P.ward)for(const m of S.mons){if(m.dead)continue;if(m.d>=P.ward.d0&&m.d<=P.ward.d1)m.wardT=120;else if(m.wardT>0)m.wardT--}
  const b=P.bolt;if(b){if(b.atk>0)b.atk--;if(--b.cd<=0){b.cd=72;const live=S.mons.filter(m=>!m.dead);
    if(live.length){b.atk=8;sfx("zap");for(let i=live.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[live[i],live[j]]=[live[j],live[i]]}
      for(const m of live.slice(0,3)){pctHit(m,.06);if(ok(PIMG.tower_bolt.impact))S.fx.push({k:"imp",im:PIMG.tower_bolt.impact,x:m.x,y:m.y-6,s:1.1,life:8,max:8})}}}}
}
function augSpawn(m){}
function drawPropsFloor(c,time){
  const P=S&&S.props;if(!P)return;const z=CELL*K;
  const at=(x,y,a,f)=>{c.save();c.translate(x*K,y*K);if(a)c.rotate(a);f();c.restore()};
  if(P.totem&&ok(PIMG.totem_curse.floor)){const zz=z*1.7;c.save();c.globalAlpha=.7;c.drawImage(PIMG.totem_curse.floor,P.totem.x*K-zz/2,P.totem.y*K-zz/2,zz,zz);c.restore()}
  if(P.ward&&ok(PIMG.ward_break.floor)){const m=P.ward.cells[1];at(m.x,m.y,m.a,()=>c.drawImage(PIMG.ward_break.floor,-z*1.5,-z/2,z*3,z))}
  for(const k of["trap_frost","trap_spike"])for(const tr of P[k]||[]){const I=PIMG[k];
    at(tr.x,tr.y,tr.a,()=>{if(tr.trig>0&&ok(I.trigger))cell(c,I.trigger,Math.min(3,Math.floor((8-tr.trig)/2)),4,-z/2,-z/2,z,z);else if(ok(I.idle))c.drawImage(I.idle,-z/2,-z/2,z,z)})}
}
function drawPropsTop(c,time){
  const P=S&&S.props,z=CELL*K;
  if(P&&P.totem&&ok(PIMG.totem_curse.idle))bb(c,P.totem.x*K,P.totem.y*K,()=>cell(c,PIMG.totem_curse.idle,Math.floor(time/3)%4,4,P.totem.x*K-z/2,P.totem.y*K-z*.6,z,z));
  if(P&&P.bolt)bb(c,P.bolt.x*K,P.bolt.y*K,()=>{const I=PIMG.tower_bolt;if(P.bolt.atk>0&&ok(I.attack))cell(c,I.attack,Math.min(5,Math.floor((8-P.bolt.atk)*6/8)),6,P.bolt.x*K-z/2,P.bolt.y*K-z*.6,z,z);else if(ok(I.idle))c.drawImage(I.idle,P.bolt.x*K-z/2,P.bolt.y*K-z*.6,z,z)});
  for(const m of S.mons){if(m.dead||!(m.frozen>0||m.wardT>0))continue;bb(c,m.x*K,m.y*K,()=>{
    if(m.frozen>0&&ok(PIMG.time_warp.impact)){const zz=z*1.4,fr=Math.min(3,Math.floor((120-m.frozen)/3));cell(c,PIMG.time_warp.impact,fr,4,m.x*K-zz/2,m.y*K-zz*.9,zz,zz)}
    if(m.wardT>0&&ok(PIMG.ward_break.status_break)){const zz=TS*.5;c.drawImage(PIMG.ward_break.status_break,m.x*K+monR(m)*K*.6,m.y*K-monR(m)*K-zz,zz,zz)}})}
}

// ----- offer / pick -----
let augOpen=false,pickOpen=false;
function augTierRoll(){const r=Math.random();return r<AUG_TW[2]?2:r<AUG_TW[2]+AUG_TW[1]?1:0}
function augRoll(n,excl,tier){
  if(tier==null)tier=augTierRoll();
  const pool=AUGS.filter(a=>augLive(a)&&!S.aug.includes(a.id)&&!excl.includes(a.id));const out=[];
  for(let i=0;i<n&&pool.length;i++){
    let cand=pool.filter(a=>a.tier===tier&&!out.includes(a));for(let k=1;!cand.length&&k<4;k++)cand=pool.filter(a=>a.tier===tier-k&&!out.includes(a)); // tier ran dry: next lower tier
    for(let k=1;!cand.length&&k<4;k++)cand=pool.filter(a=>a.tier===tier+k&&!out.includes(a));
    if(!cand.length)break;out.push(pick(cand))}
  return out}
function augOffer(){
  const tier=augTierRoll(),ch=augRoll(3,[],tier);if(!ch.length)return;
  S.augOffer={ch,tier,rerolled:false,spun:false};
  if(window.AUG_AUTO){augTake(window.AUG_AUTO(ch).id);return}
  S.augPending=true}
function augTake(id){S.aug.push(id);sfx("pick");S.augOffer=null;S.augPending=false;augEffect(id);if(!window.AUG_AUTO){closeAug();renderPanels()}}
function augEffect(id){
  const a=AUG[id];
  {const n=a.now||{};if(n.gold)S.ore+=n.gold;if(n.gem)S.gas+=n.gem;if(n.life)S.life+=n.life;for(const k of["forgeTok","diaNext","leakTok","bossTok","revive"])if(n[k])S[k]=(S[k]||0)+n[k];
    if(n.hero!=null)for(let q=0;q<(n.heroN||1);q++)placePrize(pick(byGrade(n.hero)).i);
    if(n.topUp){const ts=[...S.towers].filter(q=>TOWERS[q.type].grade<GOD-1).sort((x,y)=>TOWERS[y.type].grade-TOWERS[x.type].grade).slice(0,n.topUp);for(const tw of ts)itemUp(tw)}
    if(n.swapOne){const tw=[...S.towers].sort((x,y)=>TOWERS[x.type].grade-TOWERS[y.type].grade)[0];if(tw){const t=TOWERS[tw.type],o=byGrade(t.grade).filter(q=>q.i!==t.i);if(o.length){const sl=tw.slot,pd=tw.paid;removeTower(tw);const nw=addTower(sl,pick(o).i,false);nw.paid=pd}}}
    if(n.dice){for(const tw of[...S.towers]){const t=TOWERS[tw.type],o=byGrade(t.grade).filter(q=>q.i!==t.i);if(o.length){const sl=tw.slot,cc=tw.conc,pd=tw.paid;removeTower(tw);const nw=addTower(sl,pick(o).i,false);if(cc)nw.conc=cc;nw.paid=pd}}
      for(let k=0;k<n.dice;k++){const up=S.towers.filter(tw=>TOWERS[tw.type].grade<LEGEND);if(!up.length)break;itemUp(pick(up))}}
    if(n.rise)for(const tw of[...S.towers])if(TOWERS[tw.type].grade<=2)itemUp(tw);
    if(n.lowUp){const tw=[...S.towers].sort((x,y)=>TOWERS[x.type].grade-TOWERS[y.type].grade)[0];if(tw&&TOWERS[tw.type].grade<LEGEND)itemUp(tw)}
    if(n.sumTok){if(!Array.isArray(S.sumTok))S.sumTok=[];S.sumTok.push({g:n.sumTok[0],n:n.sumTok[1]});S.sumTok.sort((a,b)=>b.g-a.g)}
    if(n.randUp)for(let k=0;k<n.randUp;k++){const up=S.towers.filter(tw=>TOWERS[tw.type].grade<LEGEND);if(!up.length)break;itemUp(pick(up))}}
  if(id==="god_call")S.godCall=1;
  if(id==="airdrop"){S.crateQ=(S.crateQ||0)+2}
  if(id==="supply_call")cratePlace();
  if(id==="devil_deal"){S.life=Math.max(1,S.life-10);placePrize(pick(byGrade(5)).i)}
  if(id==="all_in"){const bet=S.ore;if(Math.random()<.5){S.ore=bet*3;banner("올인 성공!","var(--ore)");log(`올인 성공! 골드 ${bet} → ${bet*3}`,"good");sfx("jackpot")}else{S.ore=0;banner("올인 실패…","var(--life)");log(`올인 실패… 골드 ${bet}을(를) 잃었어요`,"warn");sfx("miss")}}
  if(["trap_frost","trap_spike","ward_break","totem_curse","tower_bolt"].includes(id))placeProps(id);
  log(`아이템 획득 · ${a.name}`,"good");renderPanels();
}
function ensureAugDom(){
  if($("augOv"))return;const ov=document.createElement("div");ov.id="augOv";ov.className="augOv";ov.hidden=true;
  ov.innerHTML=`<div class="augBanner2"><span>아이템상점</span></div><p class="augTier" id="augTier"></p><div class="augSpin" id="augSpin">${AUG_TNAME.map((n,i)=>`<div class="tp t${i}"><img class="pg" alt="" src="${A("ui/aug/plate_glow.webp")}"><img class="pl" alt="" src="${A(i===3?"ui/aug/aug_card_prism.png":`ui/aug/plate_${AUG_TIER[i]}.webp`)}"><i class="fx"></i><b>${n}<small>${[45,27,18,9][i]}%</small></b></div>`).join("")}</div><p class="augDia" id="augDia" hidden>다이아 등급! 골드 아이템을 <b>2개</b> 골라요</p><div class="augCards" id="augCards"></div><button type="button" class="sReroll augAd" id="augReroll"><i></i>광고 보고 다시 뽑기</button><p class="augHint">하나를 골라요</p>`;
  document.querySelector(".stage").appendChild(ov);
  $("augReroll").onclick=()=>{const o=S.augOffer;if(!o)return;if(o.free>0){o.free--;o.ch=augRoll(3,o.ch.map(a=>a.id),o.tier);if(!o.ch.length)o.ch=augRoll(3,[],o.tier);showAug(true);return}if(o.rerolled)return;showRewardAd(()=>{o.rerolled=true;const t=o.tier;o.ch=augRoll(3,o.ch.map(a=>a.id),t);if(!o.ch.length)o.ch=augRoll(3,[],t);showAug(true)})}; // 12-01: one re-roll per visit, by watching an ad
}
// the main number of an augment (+20%, 3배…) shown big in the card's lower box; the full text sits under the card
const AUG_KEY={sum_jack1:"LV3",sum_jack2:"LV3·4",mrg_luck1:"+2단",double_up:"+2단",mrg_luck3:"+3단",devil_deal:"LV6!",god_call:"LV +2",free_ticket:"30%",fate_dice:"LV3 ×6",x_dice2:"LV2 ×8",h_up:"LV5 ×2",junk:"교환",all_in:"×3",time_warp:"-35%",trap_frost:"-40%",pure:"+25%",iron_wall:"❤ +10",gem_mine:"+15",execute:"즉사",trap_spike:"4%"};
function augKey(d,id){if(id&&AUG_KEY[id])return AUG_KEY[id];const m=d.match(/[+\-]\d+(?:\.\d+)?%|\d+(?:\.\d+)?배|\d+(?:\.\d+)?%|[+\-]\d+/);return m?m[0]:"★"}
function cardHTML(a,i){return `<button type="button" class="augCard t${a.tier}" data-a="${a.id}" style="--d:${i*140}ms"><span class="flip"><span class="face back"><img alt="" src="ui/aug/aug_card_back.png"></span><span class="face front">${a.tier>=2?`<img class="glow" alt="" src="${A(a.tier===3?"ui/aug/diamond_glow.webp":"ui/aug/gold_glow.webp")}">`:""}<img class="frame" alt="" src="${A(`ui/aug/card_${AUG_TIER[a.tier]}.webp`)}"><img class="ic" alt="" src="ui/aug/icons/${a.ic||a.id}.png"><i class="ds tn2" style="--n:${Math.max(3,a.name.length+.3)}">${a.name}</i></span></span><small class="dsx">${String(a.desc).replace(/([+\-×x]?\d[\d,.]*%?)/g,"<b>$1</b>")}</small></button>`}
// before the cards: bronze / silver / gold light up in turn, slow down and stop on this offer's tier
function augSpin(o,done){ // 12-02: prize wheel like other games - SVG sectors with equal divider lines, rim bulbs the needle flicks over, ease-out with a small settle, odds in a legend below
  const ov=$("augOv"),sp=$("augSpin");ov.classList.add("spinning");ov.hidden=false;sp.className="augSpin wheelMode";
  const P=itemTierW().map(x=>Math.round(x)),C=["#CC9870","#C6DCEA","#FFDF78","#88E6EE"],ICON=["ui/aug/wbadge0.png","ui/aug/wbadge1.png","ui/aug/wbadge2.png","ui/nav/ic_gem.webp"];
  const pt=(a,r)=>[(100+r*Math.sin(a*Math.PI/180)).toFixed(2),(100-r*Math.cos(a*Math.PI/180)).toFixed(2)];
  let acc=0;const seg=P.map(p=>{const a=acc;acc+=p*3.6;return[a,acc]});const RS=82;
  const sec=seg.map(([a,b],k)=>{const[x0,y0]=pt(a,RS),[x1,y1]=pt(b,RS);return `<path class="wSec s${k}" d="M100 100L${x0} ${y0}A${RS} ${RS} 0 ${b-a>180?1:0} 1 ${x1} ${y1}Z" fill="${C[k]}"/>`}).join("");
  const lines=seg.map(([a])=>{const[x,y]=pt(a,RS);return `<line x1="100" y1="100" x2="${x}" y2="${y}"/>`}).join("");
  const badges=seg.map(([a,b],k)=>{const m=(a+b)/2,[x,y]=pt(m,k===3?60:52),s=k===3?26:Math.min(40,(b-a)*.62+12);return `<image href="${ICON[k]}" x="${x-s/2}" y="${y-s/2}" width="${s}" height="${s}"/>`}).join("");
  const NB=16,bulbs=[...Array(NB)].map((_,k)=>{const[x,y]=pt(k*360/NB,90.5);return `<circle class="wBulb" cx="${x}" cy="${y}" r="3.2"/>`}).join("");
  const svg=`<svg class="wSvg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="98" fill="#14284E"/><circle cx="100" cy="100" r="94" fill="#FFF7E3"/><circle cx="100" cy="100" r="86" fill="#14284E"/><g class="wRot">${sec}<g stroke="#14284E" stroke-width="3" stroke-linecap="round">${lines}</g>${badges}<circle cx="100" cy="100" r="${RS}" fill="none" stroke="#14284E" stroke-width="3"/></g><g class="wBulbs">${bulbs}</g><circle cx="100" cy="100" r="15" fill="#FFF7E3" stroke="#14284E" stroke-width="4"/><circle cx="96" cy="96" r="4" fill="#fff"/></svg>`;
  const leg=P.map((p,k)=>`<span class="wLg t${k}"><i style="background:${C[k]}"></i>${AUG_TNAME[k]} ${p}%</span>`).join("");
  sp.innerHTML=`<div class="wWrap2">${svg}<i class="wNdl"></i></div><p class="wRes"></p><div class="wLeg">${leg}</div>`;
  const g=sp.querySelector(".wRot"),nd=sp.querySelector(".wNdl"),[a0,a1]=seg[o.tier],th=a0+(a1-a0)*(.2+.6*Math.random()),R=360*6+(360-th),T=3600,OV=Math.min(6,(a1-th)*.6);
  const t0=performance.now();let lastPeg=0,kick=0,lastTk=0;
  const ang=t=>{if(t<T){const u=t/T;return (R+OV)*(1-Math.pow(1-u,4))}const u=Math.min(1,(t-T)/350);return R+OV-OV*(1-Math.pow(1-u,2))};
  const step=now=>{const t=now-t0,a=ang(t);g.setAttribute("transform",`rotate(${a.toFixed(2)} 100 100)`);
    const peg=Math.floor(a/(360/NB));if(peg!==lastPeg){lastPeg=peg;kick=1;if(now-lastTk>45){sfx("tick");lastTk=now}}
    kick*=.82;nd.style.transform=`rotate(${(-22*kick).toFixed(1)}deg)`;
    if(t<T+350)requestAnimationFrame(step);else{nd.style.transform="";fin()}};
  requestAnimationFrame(step);
  function fin(){sp.classList.add("done","t"+o.tier);sp.querySelector(".wSec.s"+o.tier).classList.add("win");sp.querySelector(".wLg.t"+o.tier).classList.add("on");
    sp.querySelector(".wRes").textContent=AUG_TNAME[o.tier]+"!";sfx(o.tier>=2?"jackpot":o.tier===1?"win":"pick");
    setTimeout(()=>{ov.classList.remove("spinning");done()},o.tier>=2?1300:1000)}}
function showAug(again){
  ensureAugDom();const o=S.augOffer;if(!o)return;augOpen=true;if(S.sel){S.sel=null;renderBubble()}
  if(!o.spun&&o.tier!=null){o.spun=true;augSpin(o,()=>showAug(true));return}
  $("augCards").innerHTML=o.ch.map(cardHTML).join("");{const t=$("augTier"),tr=o.tier!=null?o.tier:(o.ch[0]&&o.ch[0].tier)||0;t.textContent=AUG_TNAME[tr]+" 아이템";t.className="augTier t"+tr}
  const rr=$("augReroll");rr.disabled=!!o.rerolled&&!(o.free>0);rr.innerHTML=o.free>0?`무료 다시 뽑기 (${o.free})`:o.rerolled?"다시 뽑기 끝":"<i></i>광고 보고 다시 뽑기";$("augDia").hidden=!(o.picks>1);
  sfx("flip");$("augOv").hidden=false;requestAnimationFrame(()=>requestAnimationFrame(()=>$("augCards").classList.add("in")));
  if(again)$("augCards").classList.remove("in"),setTimeout(()=>$("augCards").classList.add("in"),30);
  $("augCards").querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{if(!$("augCards").classList.contains("in")||b.classList.contains("chosen"))return;b.classList.add("chosen");
    if(o.picks>1){o.picks--;const id=b.dataset.a;S.aug.push(id);augEffect(id);sfx("pick");$("augDia").innerHTML="하나 더 골라요!";return} // diamond: first of two picks
    setTimeout(()=>augTake(b.dataset.a),260)});
}
function closeAug(){augOpen=false;if($("augOv")){$("augOv").hidden=true;$("augCards").classList.remove("in")}}
function augLoopCheck(){if(S&&S.augPending&&!augOpen&&!rewardOpen&&!pickOpen&&running)showAug()}
// choose_line: ask which line the merge result should be
function askLine(cb){
  ensureAugDom();pickOpen=true;const ov=document.createElement("div");ov.className="augOv linePick";
  ov.innerHTML=`<div class="box"><h2>어느 계열로 받을까요?</h2><div class="lines">${UPGS.filter(u=>liveKey(u[0])).map(([k,n])=>`<button type="button" data-l="${k}" style="--c:${UPG_COL[k]}"><img alt="" src="ui/icons/icon_${UPG_ICON[k]}.svg">${n}</button>`).join("")}</div></div>`;
  document.querySelector(".stage").appendChild(ov);
  ov.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{ov.remove();pickOpen=false;cb(b.dataset.l)});
}
function augList(){if(!S||!S.aug||!S.aug.length)return"";
  return `<div class="augOwn"><b>내 증강</b><div>${S.aug.map(id=>`<span class="ag t${AUG[id].tier}" title="${AUG[id].name}: ${AUG[id].desc}"><img alt="${AUG[id].name}" src="ui/aug/icons/${AUG[id].ic||id}.png"></span>`).join("")}</div></div>`}

window.__rtd={get S(){return S},start,tick,TOWERS,WAVES,SLOTS,build,merge,addTower,spawn,augTake,augOffer,showAug,AUGS};

// every augment by tier, for the codex
function augAllHTML(){return [3,2,1,0].map(t=>`<p class="augT t${t}">${AUG_TNAME[t]}</p><div class="augDet">${AUGS.filter(a=>a.tier===t&&augLive(a)).map(a=>`<div class="ad t${t}"><img alt="" src="ui/aug/icons/${a.ic||a.id}.png"><div><b>${a.name}</b><small>${a.desc}</small></div></div>`).join("")}</div>`).join("")}
function augDetail(){if(!S||!S.aug.length)return `<p class="hint">아직 고른 아이템이 없어요.</p>`;
  return `<div class="augDet">${S.aug.map(id=>`<div class="ad t${AUG[id].tier}"><img alt="" src="ui/aug/icons/${AUG[id].ic||id}.png"><div><b>${AUG[id].name}</b><small>${AUG[id].desc}</small></div></div>`).join("")}</div>`}

// ---------- supply crate (OFF: not called from the game any more): a small crate waits in a corner of the map. every cleared wave it rattles as if it will open;
// 3% of the time it really opens (glows, lid flies up) and a prize roulette runs ----------
const CRATE_P=.03,CRATE_P_UP=.10;
const CRATE=[ // weights per 100
  {k:"gold",w:30},{k:"gem",w:22},{k:"tix",w:12},{k:"elite",w:12},{k:"hero",w:8},{k:"frenzy",w:8},{k:"upg",w:5},{k:"legend",w:3}];
const CRATE_NAME={gold:"골드 (200 + 웨이브×15)",gem:"보석 (100 + 웨이브×5)",tix:"안전 베팅권 3장",elite:"LV3 영웅",hero:"LV4 영웅",frenzy:"광폭: 20초간 모두 공격력·공속 1.5배",upg:"모든 업글 +1",legend:"LV5 영웅"};
const crateP=()=>has("supply_call")?CRATE_P_UP:CRATE_P;
const CRATE_POS=()=>({x:COLS*WT-WT*.85,y:ROWS*WT-WT*.85}); // bottom-right corner of the map
const C_TEASE=34,C_OPEN=40; // frames: rattle, then (on a win) glow + open
function cratePool(){return CRATE.map(o=>has("supply_vip")&&["hero","legend","frenzy"].includes(o.k)?{...o,w:o.w*3}:o)}
function crateOddsHTML(){const pool=cratePool(),tot=pool.reduce((a,o)=>a+o.w,0);const pc=w=>{const v=w/tot*100;return v>=1?v.toFixed(1)+"%":v.toFixed(2)+"%"};
  return `<div class="oddsH">보급상자 <small>웨이브가 끝날 때마다 ${Math.round(crateP()*100)}% 확률로 열림${has("supply_vip")?" · 증강 적용":""}</small></div><table class="odds">${pool.map(o=>`<tr class="${["hero","legend","frenzy"].includes(o.k)?"hero":""}"><td>${CRATE_NAME[o.k]}</td><td>${pc(o.w)}</td></tr>`).join("")}</table>`}
// called when a wave is cleared (and twice by the airdrop augment)
function crateTry(force){if(S.cA&&S.cA.t<C_TEASE+C_OPEN){S.crateQ=(S.crateQ||0)+(force?1:0);return}
  S.cA={t:0,win:force||Math.random()<crateP()};sfx("reel");crateState("tease")}
function crateTick(){
  if(S.cBuff>0)S.cBuff--;
  const A=S.cA;if(!A){if(S.crateQ>0){S.crateQ--;crateTry(true)}return}
  A.t++;if(A.t%5===0&&A.t<C_TEASE)sfx("tick");
  if(A.t===C_TEASE){if(!A.win){sfx("miss");crateState("","fail");S.cA=null;return}
    sfx("jackpot");crateState("open");setTimeout(()=>{if(S.cA)crateState("opened")},620);log("보급상자가 열렸어요!","good")}
  if(A.win&&A.t===C_TEASE+14)crateOpen();
  if(A.t>=C_TEASE+C_OPEN){S.cA=null;setTimeout(()=>{if(!S.cA)crateState("")},2500)}}
let crateInfoHide=0;
function crateOpen(){
  const pool=cratePool(),tot=pool.reduce((a,o)=>a+o.w,0);let r=Math.random()*tot,o=pool[0];for(const q of pool){if((r-=q.w)<0){o=q;break}}
  if(window.FAST_LOTTO){crateGive(o);return}
  crateWheel(o.k,()=>crateGive(o))}
function crateGive(o){
  const w=S.wi+1,vip=has("supply_vip")?2:1,pr={k:o.k};let txt,rare=false;
  if(o.k==="gold"){pr.v=(200+15*w)*vip;S.ore+=pr.v;txt=`골드 +${pr.v}`}
  else if(o.k==="gem"){pr.v=(100+5*w)*vip;S.gas+=pr.v;txt=`보석 +${pr.v}`}
  else if(o.k==="tix"){S.freeTix=(S.freeTix||0)+3;txt="안전 베팅권 3장"}
  else if(o.k==="frenzy"){S.cBuff=24*20;applyAuras();txt="광폭! 20초간 공격력·공속 1.5배";rare=true}
  else if(o.k==="upg"){for(const k in S.upg)if(S.upg[k]<255)S.upg[k]++;txt="모든 업글 +1";rare=true}
  else{const g={elite:2,hero:3,legend:4}[o.k];pr.type=pick(byGrade(g)).i;placePrize(pr.type);txt=`${GRADE[g]} ${TOWERS[pr.type].name}`;rare=g>=3}
  log(`보급상자: ${txt}`,"good");if(rare)banner(o.k==="legend"?"보급 대박! "+GRADE[4]:"보급 대박!",o.k==="legend"?GCOL[4]:GCOL[3]);
  if(!window.FAST_LOTTO){const el=$("crateInfo");if(el){el.querySelector("h4 span").textContent=txt;el.classList.add(rare?"jp":"won");sfx(rare?"jackpot":"win");
    if(o.k==="legend"){const f=document.createElement("div");f.className="miracleFx";document.body.appendChild(f);setTimeout(()=>f.remove(),1600)}
    clearTimeout(crateInfoHide);crateInfoHide=setTimeout(()=>el.classList.remove("show","jp","won"),rare?2600:1900)}}
  renderPanels()}
// roulette: the 8 prizes sit in a ring, the light runs around, slows down and stops on the prize
const CRATE_ICON=Object.fromEntries(Object.entries({gold:"gold",gem:"gem",tix:"ticket",elite:"elite",hero:"hero",frenzy:"frenzy",upg:"upgrade",legend:"legend"}).map(([k,f])=>[k,`<img alt="" src="${A(`ui/roulette/prize_${f}.webp`)}">`]));
const CRATE_SHORT={gold:"골드",gem:"보석",tix:"안전권 3장",elite:GRADE[2],hero:GRADE[3],frenzy:"광폭",upg:"업글 +1",legend:GRADE[4]};
function crateWheel(k,done){
  let el=$("crateInfo");if(!el){el=document.createElement("div");el.id="crateInfo";el.className="crateInfo";document.body.appendChild(el)}
  el.onclick=null;clearTimeout(crateInfoHide);el.classList.remove("jp","won");
  const pool=cratePool(),tot=pool.reduce((a,o)=>a+o.w,0),RING=[0,1,2,3,7,6,5,4]; // grid 4x2, walk around the edge
  const col={elite:GCOL[2],hero:GCOL[3],legend:GCOL[4]};
  el.innerHTML=`<p class="ctop"><b>${Math.round(crateP()*100)}%</b> 확률로 보급상자가 열렸어요!</p><h4><span>보급상자</span></h4><div class="cw">${pool.map(o=>`<div class="cc ${o.k}"${col[o.k]?` style="--g:${col[o.k]}"`:""}><i>${CRATE_ICON[o.k]}</i><b>${CRATE_SHORT[o.k]}</b><small>${Math.round(o.w/tot*1000)/10}%</small></div>`).join("")}</div>`;
  el.className="crateInfo wheel show spin";const cells=[...el.querySelectorAll(".cc")],target=pool.findIndex(o=>o.k===k),tpos=RING.indexOf(target);
  let N=16+Math.floor(Math.random()*8);while(N%8!==tpos)N++;let i=0;
  const step=()=>{cells.forEach(c=>c.classList.remove("on"));cells[RING[i%8]].classList.add("on");sfx("tick");
    if(i>=N){el.classList.remove("spin");cells[target].classList.add("hit");setTimeout(done,350);return}
    i++;const left=N-i;setTimeout(step,left>10?55:left>5?95:left>2?170:left>0?280:0)};
  setTimeout(step,500)}
function drawCrate(){} // the crate is a page element under the board (outside the road and the hero slots)
function crateEl(){let el=$("crateBox");if(!el){el=document.createElement("div");el.id="crateBox";el.className="crateBox";el.innerHTML=`<i class="cg"></i><i class="cs" role="img" aria-label="보급상자"></i><i class="cfx"></i><i class="cpf"></i><b class="cb"></b><small class="cl"></small>`;document.querySelector(".stage").appendChild(el)}return el}
function cratePlace(){const el=crateEl(),l=el.querySelector(".cl");if(l)l.textContent=`열릴 확률 ${Math.round(crateP()*100)}%`}
function crateState(st,txt){cratePlace();const el=crateEl();el.className="crateBox"+(st?" "+st:"");
  if(txt==="fail"){const pf=el.querySelector(".cpf");pf.classList.remove("go");void pf.offsetWidth;pf.classList.add("go");txt="아깝다!"}
  const b=el.querySelector(".cb");b.textContent=txt||"";if(txt){b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop")}}
// supply crate removed from play (2026-10-28); code kept dormant
// ---------- chance shops under the board (2026-12-01): each wave end, every closed shop may open ("띠링") ----------
const SHOPS=[{id:"recruit",name:"인력사무소",p:.03},{id:"effect",name:"아이템상점",p:.06},{id:"forge",name:"영웅진급실",p:.07},{id:"goldcasino",name:"골드카지노",p:.03},{id:"diacasino",name:"다이아카지노",p:.06}]; /* 12-02: odds inverse to impact (bot, one shop at 6%: 인력 +2.1 waves, 골드카지노 +1.5, 아이템 +0.7, 다이아카지노·진급실 ~0) */
const RECRUIT_W=[25,30,25,13,5,1.5,.5]; // card level odds (%), LV1..LV7 (12-03: was 70/20/7/2.4/.5/.08/.02; rare shop, so the best of 3 cards is LV3+ ~84%, LV4+ ~49%)
const FORGE_P=[.85,.7,.5,.3,.15,.08,.04,.02,.01]; // 진급 success LV1→2 … LV9→10 (12-02: every step has a real chance; high steps are a big gamble)
const CASINO=[[62,50],[22,150],[10,300],[4.5,1000],[1.2,3000],[.3,10000]]; // (chance %, prize) for a stake of 100
let shopOpen=false,shopBusy=false; /* 12-03 검토: shopBusy = 카지노 릴·진급 망치 도는 중엔 닫기 막음 */
function modalUp(){const rl=typeof $==="function"&&$("rlOv");return !!(shopOpen||augOpen||pickOpen||(typeof rewardOpen!=="undefined"&&rewardOpen)||(typeof lottoBusy!=="undefined"&&lottoBusy)||(rl&&!rl.hidden))}
function shopEl(){let r=$("shopRow");if(r)return r;r=document.createElement("div");r.id="shopRow";r.className="shopRow";
  for(const s of SHOPS){const b=document.createElement("button");b.type="button";b.className="shop";b.dataset.id=s.id;b.innerHTML=`<i class="glow"></i><img class="bld" alt=""><i class="burst"></i><s class="pct">${Math.round(shopP(s.id)*100)}%</s><span class="lbl"><b>${s.name}</b><i></i></span>`;b.onclick=()=>shopTap(s.id);r.append(b)}
  $("vp").before(r);shopPlace();for(const s of SHOPS)for(const st of ["open","closed"])new Image().src=`ui/shops/${s.id}_${st}.webp`;return r}
function shopPlace(){const r=$("shopRow"),v=$("vp");if(!r||!v)return;if(MQ.matches&&v.style.marginTop!==SHOP_STRIP+"px")v.style.marginTop=SHOP_STRIP+"px";r.style.width=v.offsetWidth+"px";r.style.left=v.offsetLeft+"px";const c=$("spP"),free=c&&c.offsetParent?c.getBoundingClientRect().top-v.getBoundingClientRect().bottom:0;r.style.top=Math.max(0,v.offsetTop-r.offsetHeight-4)+"px"} // the shops stand in a row above the board (fitVp leaves SHOP_STRIP of room there)
function shopRender(){if(!S)return;const r=shopEl();for(const b of r.children){if(b.dataset.rolling)continue;const id=b.dataset.id,o=!!(S.shops&&S.shops[id]),st=o?"open":"closed";{const pe=b.querySelector(".pct"),pt=Math.round(shopP(id)*100)+"%";if(pe&&pe.textContent!==pt)pe.textContent=pt} /* 12-03: 아이템(상점가 등)으로 확률이 바뀌면 건물 위 숫자도 갱신 */if(b.dataset.st===st)continue;b.dataset.st=st;b.classList.toggle("on",o);b.querySelector(".bld").src=`ui/shops/${id}_${st}.webp`;b.querySelector(".lbl i").textContent=o?"OPEN":"CLOSED";b.setAttribute("aria-label",SHOPS.find(s=>s.id===id).name+(o?" 열림":" 닫힘"))}}
function shopRoll(){S.shops=S.shops||{};const r=shopEl(),todo=[];for(const s of SHOPS){if(S.shops[s.id])continue;const win=Math.random()<shopP(s.id);S.shops[s.id]=win;todo.push([s.id,win])}
  todo.forEach(([id,win],k)=>{const b=r.querySelector(`.shop[data-id="${id}"]`);if(!b)return;b.dataset.rolling="1";b.classList.add("rolling");const tg=b.querySelector(".lbl i"),im=b.querySelector(".bld");let f=0; // roulette: OPEN/CLOSED flicker, then each shop stops in turn, left to right
    const iv=setInterval(()=>{f^=1;tg.textContent=f?"OPEN":"CLOSED";b.classList.toggle("on",!!f);im.src=`ui/shops/${id}_${f?"open":"closed"}.webp`;sfx("tick")},80);
    setTimeout(()=>{clearInterval(iv);delete b.dataset.rolling;b.classList.remove("rolling");b.dataset.st="";shopRender();if(win){shopBurst(id);sfx("ding");log(`${SHOPS.find(s=>s.id===id).name}이(가) 열렸어요!`,"good")}else sfx("reel")},650+k*260)})}
function shopBurst(id){const b=document.querySelector(`#shopRow .shop[data-id="${id}"] .burst`);if(!b)return;b.classList.remove("pop1");void b.offsetWidth;b.classList.add("pop1")}
const SHOP_TEST=false; // true = every shop starts open and stays open (UI check only). Off since 12-02
function shopUsed(id){S.shops[id]=SHOP_TEST||Math.random()<shopP(id);shopRender();if(S.shops[id])shopBurst(id)} // after use the shop rolls again
const SUI="ui/shops/ui/";
function fxPlay(host,img,frames,size,cls){const e=document.createElement("i");e.className="sfx "+(cls||"");e.style.cssText=`width:${size}px;height:${size}px;background-image:url(${SUI}${img}.webp);background-size:${frames*100}% 100%;--st:${frames-1};animation:sfxRun ${frames*.09}s steps(${frames-1}) 1 forwards`;host.append(e);setTimeout(()=>e.remove(),frames*90+120);return e}
function shopModal(id,title,html,opts){opts=opts||{};let ov=$("shopOv");if(!ov){ov=document.createElement("div");ov.id="shopOv";ov.className="shopOv";document.body.append(ov)}
  const btns=opts.ok?`<div class="sBtns"><button type="button" class="sBtn later">나중에</button><button type="button" class="sBtn ok" disabled>${opts.ok}</button></div>`:`<div class="sBtns one"><button type="button" class="sBtn later">나중에</button></div>`;
  ov.innerHTML=`<div class="sPanel ${opts.cls||""}"><div class="sRib" style="background-image:url(${SUI}ribbon_${id}.webp)"><span>${title}</span></div><button type="button" class="sX" aria-label="닫기"></button><div class="sBody">${html}</div>${opts.noBtns?"":btns}</div>`;
  ov.hidden=false;shopOpen=true;shopBusy=false;ov.querySelector(".sX").onclick=shopClose;const l=ov.querySelector(".later");if(l)l.onclick=shopClose;if(S.sel){S.sel=null;renderPanels()}return ov}
function showRewardAd(done){if(window.PLATFORM_AD&&typeof window.PLATFORM_AD.rewarded==="function"){window.PLATFORM_AD.rewarded(ok=>{if(ok)done()});return} // TODO: real rewarded ad SDK
  const d=document.createElement("div");d.className="adStub";d.innerHTML="<b>광고 시청 중…</b><small>(플랫폼 광고가 붙으면 여기서 광고가 나와요)</small>";document.body.append(d);setTimeout(()=>{d.remove();done()},1800)}
function shopClose(){if(shopBusy)return;const ov=$("shopOv");if(ov)ov.hidden=true;shopOpen=false}
function shopDone(ov,txt,cls){const b=ov.querySelector(".sBtns");if(b)b.innerHTML=`<button type="button" class="sBtn ok">닫기</button>`,b.classList.add("one"),b.querySelector(".ok").onclick=shopClose;const x=ov.querySelector(".sRes");if(x){x.textContent=txt;x.className="sRes "+(cls||"")}}
const lineName=t=>({Melee:"근거리",Shot:"중거리",Sniper:"원거리"}[ROLE[t.uid]]||"")+(t.area?" 범위":" 지정");
const HCROP={};function heroCrop(uid){if(uid in HCROP)return HCROP[uid];const im=SPR[uid]&&SPR[uid].pose,P=POSE[uid];if(!im||!im.naturalWidth||!P)return null;
  try{const fw=Math.round(im.naturalWidth/4),fh=im.naturalHeight,c=document.createElement("canvas");c.width=fw;c.height=fh;const g=c.getContext("2d");g.drawImage(im,0,0,fw,fh,0,0,fw,fh);
    const d=g.getImageData(0,0,fw,fh).data;let x0=fw,y0=fh,x1=0,y1=0;for(let y=0;y<fh;y++)for(let x=0;x<fw;x++)if(d[(y*fw+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    if(x1<=x0)return HCROP[uid]=null;
    /* one window size for everybody, scaled by 1/k so heroes keep the sizes they have on the board (KFIX evens those out) */
    const win=Math.round(fw*1.45/P.k),cx=(x0+x1)/2,bot=y1+fw*.03,o=document.createElement("canvas");o.width=o.height=win;
    o.getContext("2d").drawImage(c,cx-win/2,bot-win,win,win,0,0,win,win);return HCROP[uid]=o.toDataURL()}catch(e){return HCROP[uid]=null}} // 12-01: same visual size for every hero in cards
const heroPic=(t,zoom)=>{const u=zoom&&heroCrop(t.uid);return u?`<img class="pic hc" alt="" src="${u}">`:heroPic0(t,zoom)};
const heroPic0=(t,zoom)=>POSE[t.uid]?`<span class="pic${zoom?" zoom":""}" style="background-image:url(sprites/${POSE[t.uid].dir}/pose.webp)"></span>`:""; // zoom: crop the idle frame to the body so it reads big in a small card
function freeSlot(t){return bestSlot(t)}
const markSrc=t=>`ui/icons/line_${({Melee:"near",Shot:"mid",Sniper:"far"})[t.upg]||"near"}_${t.area?"many":"one"}.webp`; // the class mark (distance + single/area)
function shopMsg(m){log(m,"warn")}
function shopTap(id){if(!S||!running)return;if(!(S.shops&&S.shops[id])){const cm=`상점이 열려야 이용 가능해요! 라운드 끝날때마다 ${Math.round(shopP(id)*100)}% 확률로 열려요`;if(id==="effect"){shopModal("effect","내 아이템",`<div class="myItems">${augDetail()}</div><p class="sHint">${cm}</p>`,{noBtns:false}).querySelector(".later").textContent="닫기";return}shopMsg(cm);return} // closed item shop: show the items picked so far (the codex is gone)
  const name=SHOPS.find(s=>s.id===id).name;
  if(id==="recruit"){const RW=RECRUIT_W.map((w,g)=>g>=2?w*Math.pow(2,M("rec_luck")):w),NC=3+M("rec_cards"),NH=Math.min(NC,M("rec_hi"));let dealt=0;const card=()=>{const hi=dealt++<NH,W=RW.map((w,g)=>hi&&g<2?0:w),T=W.reduce((a,b)=>a+b,0);let r=Math.random()*T,g=0;while(g<W.length-1&&r>=W[g]){r-=W[g];g++}const pool=byGrade(g);return pick(pool.length?pool:byGrade(0))};
    const deal=()=>{dealt=0;const out=[];for(let n=0;out.length<NC&&n<80;n++){const c=card();if(!out.includes(c))out.push(c);else if(dealt<=NH)dealt--}while(out.length<NC)out.push(card());return out}; // no two of the same hero
    let cs=deal(),sel=-1,ad=false;
    const ov=shopModal(id,name,`<p class="sHint">한 명을 골라 무료로 영입해요</p><div class="rCards">${cs.map((t,i)=>`<button type="button" class="rCard" data-i="${i}"><i class="back"></i><i class="front">${heroPic(t,1)}<span class="rTag"><img alt="" src="${markSrc(t)}"><b style="color:${GCOL[t.grade]}">LV${t.grade+1}</b></span></i></button>`).join("")}</div><div class="sRes"></div>`,{ok:"영입"});
    const okb=ov.querySelector(".ok"),wrap=ov.querySelector(".rCards"),cardHTML=(t,i)=>`<button type="button" class="rCard${t.grade>=4?" rare":""}" data-i="${i}"><i class="back"></i><i class="front">${heroPic(t,1)}<span class="rTag"><img alt="" src="${markSrc(t)}"><b style="color:${GCOL[t.grade]}">LV${t.grade+1}</b></span></i></button>`;
    const showCards=()=>{wrap.innerHTML=cs.map(cardHTML).join("");sel=-1;okb.disabled=true;const cards=[...wrap.querySelectorAll(".rCard")];
      cards.forEach((b,i)=>{setTimeout(()=>{b.classList.add("flip");sfx("flip");if(cs[i].grade>=4){setTimeout(()=>{fxPlay(b,"fx_recruit_rare_8",8,170,"cen");sfx("rare")},250)}},350+i*280);
        b.onclick=()=>{if(!b.classList.contains("flip"))return;sel=i;cards.forEach(c=>c.classList.toggle("pk1",c===b));okb.disabled=false}})};showCards();
    const rr=document.createElement("button");rr.type="button";rr.className="sReroll";rr.innerHTML="<i></i>광고 보고 다시 뽑기";ov.querySelector(".sBody").append(rr);
    rr.onclick=()=>{if(ad)return;showRewardAd(()=>{ad=true;rr.disabled=true;rr.innerHTML="다시 뽑기 끝";cs=deal();showCards()})}; // one ad re-roll per visit
    okb.onclick=()=>{if(sel<0)return;const t=cs[sel],sl=freeSlot(t);if(!sl){shopMsg("빈 칸이 없어요. 합성하거나 팔아 주세요");return}shopClose();addTower(sl,t.i);shopUsed("recruit");renderPanels()};return}
  if(id==="effect"){const tier=itemTierRoll(); // bronze 45 · silver 27 · gold 18 · diamond 9 (no diamond augments yet → gold)
    const ch=augRoll(3,[],tier);if(!ch.length){shopMsg("고를 아이템이 없어요");return}S.augOffer={ch,tier,rerolled:false,spun:false,picks:1,free:M("ish_roll")};S.augPending=true;shopUsed("effect");return}
  if(id==="forge"){const seen=new Set(),list=[...S.towers].filter(tw=>TOWERS[tw.type].grade<GOD).sort((a,b)=>TOWERS[b.type].grade-TOWERS[a.type].grade).filter(tw=>{if(seen.has(tw.type))return false;seen.add(tw.type);return true});
    if(!list.length){shopMsg("진급할 영웅이 없어요");return}
    let sel=0,busy=false,nF=0;const FMAX=3; /* 12-02: at most 3 forges per visit; a failure ends the visit */const pct=t=>{const p=forgeP(t.grade)*100;return p<1?p.toFixed(1):Math.round(p)};
    const ov=shopModal(id,name,`<div class="fTop"><div class="fStage"><span class="fHero"></span></div><div class="fInfo"><span class="fTag"></span><div class="fRate"><span></span></div></div></div><div class="fList">${list.map((tw,i)=>{const t=TOWERS[tw.type];return `<button type="button" class="fChip" data-i="${i}">${heroPic(t,1)}<img class="fMk" alt="" src="${markSrc(t)}"><b style="color:${GCOL[t.grade]}">LV${t.grade+1}</b></button>`}).join("")}</div><div class="sRes"></div>`,{ok:"진급"});
    const okb=ov.querySelector(".ok"),stage=ov.querySelector(".fStage");okb.disabled=false;okb.textContent=`진급 1/${FMAX}`;
    const show=()=>{if(sel<0){ov.querySelector(".fHero").innerHTML="";ov.querySelector(".fTag").innerHTML="";ov.querySelector(".fRate span").innerHTML="진급할 영웅을 골라요<small class=\"fWarn\">최대 3번 · 실패하면 영웅이 사라지고 끝나요</small>";return} /* 12-02: nothing picked at first */const t=TOWERS[list[sel].type];ov.querySelector(".fHero").innerHTML=heroPic(t,1);ov.querySelector(".fTag").innerHTML=`<img alt="" src="${markSrc(t)}"><b style="color:${GCOL[t.grade]}">LV${t.grade+1}</b><i>→</i><b style="color:${GCOL[t.grade+1]}">LV${t.grade+2}</b>`;ov.querySelector(".fRate span").innerHTML=`성공 확률 ${pct(t)}%<small class="fWarn">실패하면 영웅이 사라져요</small>`;ov.querySelectorAll(".fChip").forEach((c,i)=>c.classList.toggle("pk1",i===sel))};show();
    ov.querySelectorAll(".fChip").forEach(c=>c.onclick=()=>{if(busy)return;sel=+c.dataset.i;okb.disabled=false;show()});
    okb.onclick=()=>{if(sel<0)return;const tw=list[sel];if(!S.towers.includes(tw))return;okb.disabled=true;busy=true;shopBusy=true;ov.querySelectorAll(".fChip").forEach(c=>c.disabled=true);const t=TOWERS[tw.type],ok=Math.random()<forgeP(t.grade);
      let n=0;const hit=()=>{fxPlay(stage,"fx_forge_hit_6",6,150,"hit");sfx("spike");if(++n<3){setTimeout(hit,330);return}
        setTimeout(()=>{shopBusy=false;if(ok){let pool=byGrade(t.grade+1).filter(o=>ROLE[o.uid]===ROLE[t.uid]&&!!o.area===!!t.area);if(!pool.length)pool=byGrade(t.grade+1);const nt=pick(pool),sl=tw.slot;removeTower(tw);const ntw=addTower(sl,nt.i);ntw.paid=tw.paid;list[sel]=ntw;fxPlay(stage,"fx_forge_success_8",8,220,"cen");sfx("forge_ok");log(`진급 성공! ${t.name} → LV${t.grade+2} ${nt.name}`,"good");
            const ch=ov.querySelectorAll(".fChip")[sel];ch.innerHTML=`${heroPic(nt,1)}<img class="fMk" alt="" src="${markSrc(nt)}"><b style="color:${GCOL[nt.grade]}">LV${nt.grade+1}</b>`;
            nF++;if(FORGE_P[nt.grade]==null||nt.grade>=GOD){show();shopDone(ov,`진급 성공! LV${nt.grade+1} 최고 레벨이에요`,"win")}else if(nF>=FMAX){show();shopDone(ov,`진급 성공! LV${nt.grade+1} · 이번엔 ${FMAX}번 모두 썼어요`,"win")}
            else{show();okb.disabled=false;busy=false;okb.textContent=`진급 ${nF+1}/${FMAX}`;ov.querySelectorAll(".fChip").forEach(c=>c.disabled=false);const l=ov.querySelector(".later");if(l)l.textContent="그만";const x=ov.querySelector(".sRes");x.textContent=`성공! LV${nt.grade+1} · 한 번 더? 실패하면 바로 끝나요`;x.className="sRes win"}} /* 12-01: keep forging until you stop or it fails */
          else if(M("forge_safe")||S.forgeTok>0){if(!M("forge_safe"))S.forgeTok--;ov.querySelector(".fRate span").innerHTML="실패! 하지만 영웅은 남았어요";fxPlay(stage,"fx_forge_fail_6",6,200,"cen");sfx("forge_fail");shopDone(ov,"진급 실패… 영웅은 무사해요","lose")} /* 12-02 items: insurance */
          else{removeTower(tw);ov.querySelector(".fHero").innerHTML="";ov.querySelector(".fTag").innerHTML="";ov.querySelector(".fRate span").innerHTML="영웅이 사라졌어요";fxPlay(stage,"fx_forge_fail_6",6,200,"cen");sfx("forge_fail");log(`진급 실패… ${t.name}이(가) 사라졌어요`,"warn");ov.querySelectorAll(".fChip")[sel].style.visibility="hidden";shopDone(ov,"진급 실패… 영웅이 사라졌어요","lose")} /* 12-01: a failed forge destroys the hero */
          shopUsed("forge");renderPanels()},250)};hit()};return}
  /* 12-01 casino = a free 4-digit number draw: each digit 0~9, low digits likely (thousands rarest), you win the number shown */
  const gem=id==="diacasino",unit=gem?"다이아":"골드";
  const ov=shopModal(id,name,`<p class="sHint">네 자리 숫자만큼 ${unit}를 받아요!</p><div class="dReels ${gem?"dia":"gold"}">${[0,1,2,3].map(i=>`<span class="dReel c${i}"><b>0</b></span>`).join("")}<i class="dBig"></i></div><button type="button" class="sBtn ok dSpin">돌리기</button>`,{noBtns:true});
  const spinB=ov.querySelector(".dSpin"),reels=[...ov.querySelectorAll(".dReel b")],body=ov.querySelector(".sBody");
  const spin=()=>{if(spinB.disabled)return;spinB.disabled=true;shopBusy=true;spinB.textContent="두근두근…";
    const dg=[0,1,2,3].map(k=>casinoDigit(k,gem)),v=dg[0]*1000+dg[1]*100+dg[2]*10+dg[3];
    const iv=setInterval(()=>{reels.forEach(e=>{if(!e.parentNode.classList.contains("stop"))e.textContent=Math.floor(Math.random()*10)});sfx("reel")},60);
    const order=[3,2,1,0]; // ones stop first, thousands last (the suspense)
    order.forEach((k,n)=>setTimeout(()=>{reels[k].textContent=dg[k];reels[k].parentNode.classList.add("stop");sfx(k===0&&dg[0]>0?"jackpot":"tick");if(k===0&&dg[0]>0)ov.querySelector(".dBig").classList.add("go");if(n<3)return;clearInterval(iv);shopBusy=false;
      shopUsed(id);spinB.remove();
      let pot=v,nD=0,busy=false;const ppNow=()=>nD===0&&M("cas_sure")?1:Math.min(.9,Math.pow(.5,nD+1)+M("cas_dbl"));const pay=()=>{if(pot==null)return;if(gem)S.gas+=pot;else S.ore+=pot;log(`${name}: ${unit} +${pot.toLocaleString()}`,"good");pot=null;renderPanels()};
      ov.querySelector(".sX").onclick=()=>{if(busy)return;pay();shopClose()}; // closing pays out what is on the table
      const gam=document.createElement("div");gam.className="cGam in";body.append(gam);
      if(!v){gam.innerHTML=`<p class="lost">아쉽다! 0이 나왔어요</p><div><button type="button" class="cTake one">닫기</button></div>`;gam.querySelector(".cTake").onclick=shopClose;sfx("miss");return}
      sfx(v>=1000?"jackpot":"win");
      const offer=(msg)=>{gam.innerHTML=`<b class="cAmt"><img alt="" src="ui/nav/ic_${gem?"gem":"gold"}.webp">${pot.toLocaleString()}</b><p>${msg||"보상을 받거나 2배에 도전하세요.<br>실패하면 받지 못해요"}</p><div><button type="button" class="cTake">받기<small>${unit} +${pot.toLocaleString()}</small></button><button type="button" class="cDbl">2배 뽑기<small>성공 확률 ${pcTxt(ppNow())}</small></button></div>`;
        gam.querySelector(".cTake").onclick=()=>{if(busy)return;const a=pot;pay();sfx("coin");gam.innerHTML=`<p class="won">${unit} +${a.toLocaleString()} 받았어요</p><div><button type="button" class="cTake one">닫기</button></div>`;gam.querySelector(".cTake").onclick=shopClose};
        gam.querySelector(".cDbl").onclick=()=>{if(busy)return;busy=true;const win=Math.random()<ppNow(),a=pot,b=a*2;let n=0;gam.classList.add("rolling");
          const t=setInterval(()=>{{const ca=gam.querySelector(".cAmt");if(ca)ca.lastChild.textContent=(n%2?b:0).toLocaleString()}sfx("tick");if(++n<14)return;clearInterval(t);gam.classList.remove("rolling");busy=false;
            if(win){pot=b;nD++;sfx("jackpot");offer(`성공! 다음 2배는 ${pcTxt(ppNow())}`)}
            else{pot=null;sfx("miss");log(`${name} 2배 뽑기 실패 (${a.toLocaleString()} 잃음)`,"warn");gam.innerHTML=`<p class="lost">꽝! ${unit} ${a.toLocaleString()}이(가) 날아갔어요…</p><div><button type="button" class="cTake one">닫기</button></div>`;gam.querySelector(".cTake").onclick=shopClose}},70)}};
      offer()},900+n*450))};
  spinB.onclick=spin;
}
// digit k (0 = thousands … 3 = ones): P(d) ∝ r^d, r grows to the right; thousands ≥1 about 15%, 9 thousand ~1 in 30 million
/* 12-02 casino digits: the hundreds digit is rarely 0 (prize under 100 under 10%), thousands rare, tens/ones even */
const CASINO_TH={gold:[880,60,25,15,8,5,3,2,1,1],dia:[930,40,15,7,4,2,1,.5,.3,.2]},CASINO_HR={gold:.85,dia:.65}; /* 12-03: average prize gold ~315→~690, dia ~240→~430 (rare shops felt weak) */
function casinoDigit(k,gem){const key=gem?"dia":"gold";let w;
  if(k===0)w=CASINO_TH[key].map((x,d)=>d?x*(1+M("cas_th")):x);else if(k===1)w=[gem?.18:.215,...[1,2,3,4,5,6,7,8,9].map(d=>Math.pow(CASINO_HR[key]+M("cas_hr"),d-1))]; /* hundreds 0 kept rare: under 100 total ~8% (gold) / ~9% (dia) */else w=[1,1,1,1,1,1,1,1,1,1];
  let t=w.reduce((a,b)=>a+b,0),x=Math.random()*t;for(let d=0;d<10;d++){x-=w[d];if(x<=0)return d}return 0}

// 12-02 "확률" window: every random table in the game, read from the live constants
const ODDS_TABS=[["summon","소환"],["merge","합성"],["recruit","인력사무소"],["forge","영웅진급실"],["effect","아이템상점"],["goldcasino","골드카지노"],["diacasino","다이아카지노"],["lotto","룰렛"],["shops","상점 열림"]];
const pctS=v=>{v*=100;return (v>=10?v.toFixed(1):v>=1?v.toFixed(2):v>=.01?v.toFixed(3):v.toPrecision(2)).replace(/\.?0+$/,"")+"%"};
function oddsRows(rows){return `<table class="oTab">${rows.map(r=>`<tr>${r.map((c,i)=>`<${i?"td":"th"}>${c}</${i?"td":"th"}>`).join("")}</tr>`).join("")}</table>`}
function oddsBody(tab){
  const lvB=g=>`<b style="color:${GCOL[g]}">LV${g+1}</b>`;
  if(tab==="summon"){const P=sumOdds();let h=`<p class="oNote">소환하면 대부분 LV1이 나오지만, 운이 좋으면 높은 레벨이 바로 나와요. 같은 레벨 안에서는 영웅마다 같은 확률이에요.</p>`+oddsRows(P.map((p,g)=>[lvB(g),pctS(p)]).filter(r=>r[1]!=="0%"));
    const L1=byGrade(0);return h+`<p class="oSub">LV1 영웅별</p>`+oddsRows(L1.map(t=>[`<img class="oMk" alt="" src="${markSrc(t)}">${t.name}`,pctS(P[0]/L1.length)]))}
  if(tab==="merge"){const [j2,j3]=mrgOdds();return `<p class="oNote">같은 영웅 둘을 합치면 보통 한 레벨 위 영웅이 나와요. 운이 좋으면 두세 레벨을 건너뛰어요. 건너뛴 결과는 LV7까지라서 LV5는 두 레벨까지만, LV6 이상은 건너뛰지 않아요(LV8·LV9는 꼭 합성으로). 아래 확률은 LV4 이하 기준이에요.</p>`+oddsRows([["한 레벨 위",pctS(1-j2-j3)],["두 레벨 위",pctS(j2)],["세 레벨 위",pctS(j3)]])}
  if(tab==="recruit"){const RW=RECRUIT_W.map((w,g)=>g>=2?w*Math.pow(2,M("rec_luck")):w),T=RW.reduce((a,b)=>a+b,0);return `<p class="oNote">카드 ${3+M("rec_cards")}장, 카드마다 이 확률로 레벨이 정해져요.</p>`+oddsRows(RW.map((w,g)=>[lvB(g),pctS(w/T)]))}
  if(tab==="forge")return `<p class="oNote">성공하면 한 레벨 위, 실패하면 영웅이 사라지고 바로 끝나요. 한 번 열릴 때 최대 3번까지 진급할 수 있어요.</p>`+oddsRows(FORGE_P.map((p,g)=>[`${lvB(g)} → ${lvB(g+1)}`,pctS(forgeP(g))]));
  if(tab==="effect")return `<p class="oNote">원판으로 등급을 정하고 그 등급 아이템 3장 중 1장을 골라요.</p>`+(()=>{const w=itemTierW(),T=w.reduce((a,b)=>a+b,0);return oddsRows(["브론즈","실버","골드","다이아"].map((n,k)=>[n,pctS(w[k]/T)]))})();
  if(tab==="goldcasino"||tab==="diacasino"){const key=tab==="diacasino"?"dia":"gold",W=k=>k===0?CASINO_TH[key].map((x,d)=>d?x*(1+M("cas_th")):x):k===1?[key==="dia"?.18:.215,...[1,2,3,4,5,6,7,8,9].map(d=>Math.pow(CASINO_HR[key]+M("cas_hr"),d-1))]:[1,1,1,1,1,1,1,1,1,1];
    const pos=["천의 자리","백의 자리","십의 자리","일의 자리"],P=[0,1,2,3].map(k=>{const w=W(k),t=w.reduce((a,b)=>a+b,0);return w.map(x=>x/t)});let h=`<p class="oNote">네 자리 숫자만큼 ${key==="dia"?"다이아":"골드"}를 받아요. 자리마다 숫자 확률:</p><table class="oTab oDig"><tr><th>숫자</th>${pos.map(x=>`<th>${x}</th>`).join("")}</tr>`;
    for(let d=0;d<10;d++)h+=`<tr><th>${d}</th>${P.map(r=>`<td>${pctS(r[d])}</td>`).join("")}</tr>`;h+=`</table><p class="oSub">받는 금액</p>`;const p0=P[0][0],p00=p0*P[1][0];const sum=[["1,000 이상",1-p0],["100 ~ 999",p0-p00],["100 미만",p00]];h+=oddsRows(sum.map(([n,q])=>[n,pctS(q)]));return h}
  if(tab==="lotto"){const P=lotMultP(),ev=Object.entries(P).reduce((a,[m,p])=>a+m*p,0);
    return `<p class="oNote">골드를 ${LOT_STEP} 단위로 걸고 룰렛을 돌려요. 바늘이 멈춘 칸의 배율만큼 받아요. 칸 넓이가 곧 확률이에요.</p>`
      +oddsRows(Object.keys(P).map(Number).sort((a,b)=>a-b).map(m=>[m?`<b style="color:${LOT_COL[m]}">${m}배</b>`:"꽝 (0배)",pctS(P[m])]))
      +`<p class="oNote">평균으로는 건 골드의 ${Math.round(ev*100)}%가 돌아와요. 안전 베팅권이 있으면 다음 판이 꽝일 때 건 골드를 최대 ${LOT_SAFE_MAX.toLocaleString()}까지 돌려받아요(베팅권은 꽝일 때만 써요. 꽝 보험이 더 크면 보험으로 받고 베팅권은 남아요).</p>`}
  if(tab==="shops")return `<p class="oNote">웨이브가 끝날 때마다 닫힌 상점이 이 확률로 열려요.</p>`+oddsRows(SHOPS.map(o=>[o.name,pctS(shopP(o.id))]));
  if(tab==="boss")return `<p class="oNote">보스 보상·카지노 당첨 뒤 2배 뽑기. 성공할 때마다 다음 확률이 절반이 돼요. 실패하면 받지 못해요.</p>`+oddsRows([1,2,3,4,5].map(n=>[`${n}번째 2배`,pctS(Math.pow(.5,n))]));
  return ""}
function showOdds(tab){if(modalUp())return;tab=tab||"summon";
  const ov=shopModal("recruit","확률",`<div class="oTabs">${ODDS_TABS.map(([k,n])=>`<button type="button" class="oT${k===tab?" on":""}" data-k="${k}">${n}</button>`).join("")}</div><div class="oBody">${oddsBody(tab)}</div>`,{cls:"oddsP"});
  const l=ov.querySelector(".later");if(l)l.textContent="닫기";
  ov.querySelectorAll(".oT").forEach(b=>b.onclick=()=>{ov.querySelectorAll(".oT").forEach(x=>x.classList.toggle("on",x===b));ov.querySelector(".oBody").innerHTML=oddsBody(b.dataset.k)})}

/* 12-02 item helpers */
function itemUp(tw){const t=TOWERS[tw.type],g=t.grade+1;let pool=byGrade(g).filter(o=>ROLE[o.uid]===ROLE[t.uid]&&!!o.area===!!t.area);if(!pool.length)pool=byGrade(g);if(!pool.length)return tw;const sl=tw.slot,pd=tw.paid;removeTower(tw);const nw=addTower(sl,pick(pool).i,false);nw.paid=pd;return nw}
function shopP(id){const s=SHOPS.find(q=>q.id===id);return Math.min(SHOP_P_MAX,s.p+M("shop_"+id)+M("shop_all"))}
function openRandomShop(){const c=SHOPS.filter(s=>!S.shops[s.id]);if(!c.length)return;const s=pick(c);S.shops[s.id]=true;if(typeof shopRender==="function")shopRender();if(typeof shopBurst==="function")shopBurst(s.id)}
function itemTierW(){const w=[45,27,18,9];let L=Math.min(w[0]-5,M("ish_luck")*100);w[0]-=L;w[1]+=L*27/54;w[2]+=L*18/54;w[3]+=L*9/54;
  let Gd=Math.min(w[0]+w[1]-10,M("ish_gold")*100),fb=Math.min(w[0]-5,Gd*w[0]/(w[0]+w[1]));w[0]-=fb;w[1]-=Gd-fb;w[2]+=Gd*2/3;w[3]+=Gd/3;return w}
function itemTierRoll(){if(S.diaNext>0){S.diaNext--;return 3}const w=itemTierW(),T=w.reduce((a,b)=>a+b,0);let r=Math.random()*T;for(let k=0;k<4;k++){if(r<w[k])return k;r-=w[k]}return 0}
const forgeP=g=>Math.min(FORGE_P_MAX,(FORGE_P[g]||0)+M("forge_p"));
function sumCost(){return S&&S.freeSum>0?0:Math.round(100*(1-M("sum_cost")))}
/* sell: never 100% of what you paid. A hero you did not pay for counts as worth twice its base sell price */
function sellVal(tw){const t=TOWERS[tw.type],base=SELL[t.grade]||0,paid=tw.paid!=null?tw.paid:base*2;return Math.max(0,Math.min(Math.round(base*(1+M("sell"))),Math.floor(paid*.9)))}
