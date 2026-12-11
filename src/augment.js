// ---------- augments: every 5 cleared waves, pick 1 of 3 (silver 60% / gold 32% / prism 8%) ----------
// 12-02 item rework: 21 categories x bronze/silver/gold/diamond + kept specials. Items of one category stack (different tiers);
// each effect key is summed over owned items and clamped by ITEM_CAP, so stacking can never print money or grow without bound.
const FAMN={Melee:"근거리",Shot:"중거리",Sniper:"원거리"},FAMIC={Melee:"melee",Shot:"shot",Sniper:"snipe"};
const AUGS=[
  ...["Melee","Shot","Sniper"].flatMap(r=>[
    {id:`f_pow_${r}`,tier:0,cat:"fam",name:`${FAMN[r]} 강타`,desc:`${FAMN[r]} 영웅 공격력 +25%`,fx:{[`atk_${r}`]:.25},need:r,ic:`${FAMIC[r]}_pow`},
    {id:`f_spd_${r}`,tier:1,cat:"fam",name:`${FAMN[r]} 연타`,desc:`${FAMN[r]} 영웅 공속 +25%`,fx:{[`spd_${r}`]:.25},need:r,ic:`${FAMIC[r]}_spd`},
    {id:`f_all_${r}`,tier:3,cat:"fam",name:`${FAMN[r]} 군단`,desc:`${FAMN[r]} 영웅 공격력·공속 +50%`,fx:{[`atk_${r}`]:.5,[`spd_${r}`]:.5},need:r,ic:`${FAMIC[r]}_pow`}]),
  {id:"f_single",tier:2,cat:"fam",name:"일점사",desc:"{one}지정 공격 영웅 공격력 +50%",fx:{atk_Single:.5},need:"Single",ic:"single_pow"},
  {id:"f_area",tier:2,cat:"fam",name:"광역 폭격",desc:"{many}범위 공격 영웅 공격력 +25%",fx:{atk_Area:.25},need:"Area",ic:"area_pow"},
  {id:"p_road",tier:0,cat:"pos",name:"길목 수비",desc:"길 옆 칸 영웅 공격력 +15%",fx:{atk_road:.15}},
  {id:"p_mid",tier:1,cat:"pos",name:"중앙 망루",desc:"가운데 세로줄(길에서 가장 먼 줄) 영웅 사거리 +1칸",fx:{rng_mid:1}},
  {id:"p_row",tier:2,cat:"pos",name:"일렬 진형",desc:"같은 가로줄에 3명 이상이면 그 줄 공격력 +20%",fx:{atk_row:.2}},
  {id:"p_all",tier:3,cat:"pos",name:"천리안",desc:"모든 영웅 사거리 +1칸, 공격력 +10%",fx:{rng_all:1,atk_all:.1}},
  {id:"g_now",tier:0,cat:"gold",name:"금화 주머니",desc:"지금 바로 골드 +200",fx:{},now:{gold:200}},
  {id:"g_pct",tier:1,cat:"gold",name:"현상금",desc:"웨이브 보상 골드 +20%",fx:{wave_gold_pct:.2}},
  {id:"g_wave",tier:2,cat:"gold",name:"금광",desc:"웨이브 끝마다 골드 +40",fx:{wave_gold:40}},
  {id:"g_rain",tier:3,cat:"gold",name:"황금 비",desc:"웨이브 끝마다 골드 +60",fx:{wave_gold:60}},
  {id:"d_now",tier:0,cat:"dia",name:"다이아 주머니",desc:"지금 바로 다이아 +150",fx:{},now:{gem:150}},
  {id:"d_wave",tier:1,cat:"dia",name:"다이아 광맥",desc:"웨이브 끝마다 다이아 +50",fx:{wave_dia:50}},
  {id:"d_cheap",tier:2,cat:"dia",name:"짠돌이",desc:"업그레이드 비용 -20%",fx:{upg_cost:.2}},
  {id:"d_cheap2",tier:3,cat:"dia",name:"절약왕",desc:"업그레이드 비용 -30%",fx:{upg_cost:.3}},
  {id:"s_sell1",tier:0,cat:"sell",name:"흥정",desc:"영웅 판매가 +20%",fx:{sell:.2}},
  {id:"s_sell2",tier:0,cat:"sell",name:"흥정",desc:"영웅 판매가 +50%",fx:{sell:.5}},
  {id:"s_sell3",tier:2,cat:"sell",name:"수완가",desc:"영웅 판매가 +60%",fx:{sell:.6}},
  {id:"s_sell4",tier:3,cat:"sell",name:"거상",desc:"영웅 판매가 +80%",fx:{sell:.8}},
  {id:"summon_bless",tier:0,cat:"sumlv",name:"소환 축복",desc:"소환할 때 LV2가 나올 확률 +5%p",fx:{sum_lv2:.05}},
  {id:"u_lv2b",tier:1,cat:"sumlv",name:"소환 은총",desc:"소환할 때 LV2가 나올 확률 +8%p",fx:{sum_lv2:.08}},
  {id:"u_lv2c",tier:2,cat:"sumlv",name:"소환 기적",desc:"소환할 때 LV2가 나올 확률 +12%p",fx:{sum_lv2:.12}},
  {id:"u_lv2d",tier:3,cat:"sumlv",name:"소환 신탁",desc:"소환할 때 LV2가 나올 확률 +20%p",fx:{sum_lv2:.2}},
  {id:"sum_jack1",tier:1,cat:"sumlv",name:"행운의 손",desc:"소환할 때 LV3이 나올 확률 +1.5%p",fx:{sum_lv3:.015}},
  {id:"sum_jack2",tier:3,cat:"sumlv",name:"행운 소환",desc:"소환할 때 LV3 확률 +5%p, LV4 확률 +1%p",fx:{sum_lv3:.05,sum_lv4:.01}},
  ...[["recruit","인력사무소",2],["effect","마법 상점",2],["forge","영웅진급실",2],["goldcasino","황금 금고",2],["diacasino","보석 금고",2]] /* 12-04 사용자: 상점 열림 증강은 최대 +2%p */.map(([k,n,v])=>({id:`o_${k}`,tier:0,cat:"shop",name:`${n} 단골`,desc:`${n} 열림 확률 +${v}%p`,fx:{[`shop_${k}`]:v/100},ic:"lucky_coin"})),
  {id:"o_all",tier:0,cat:"shop",name:"상점가",desc:"모든 상점 열림 확률 +2%p",fx:{shop_all:.02}},
  {id:"o_boss",tier:2,cat:"shop",name:"보스 축제",desc:"보스를 잡으면 닫힌 상점 1개가 열림",fx:{shop_boss:1}},
  {id:"o_wave",tier:3,cat:"shop",name:"상점 개방",desc:"5웨이브마다 닫힌 상점 하나가 열림",fx:{shop_wave:1/5}},
  {id:"r_luck",tier:0,cat:"rec",name:"인재 발굴",desc:"인력사무소 LV3 이상 카드 확률 2배 (지금 바로 열림)",fx:{rec_luck:1},now:{openShop:"recruit"}},
  {id:"r_card",tier:1,cat:"rec",name:"면접 확대",desc:"인력사무소 카드 +1장 (지금 바로 열림)",fx:{rec_cards:1},now:{openShop:"recruit"}},
  {id:"r_one",tier:2,cat:"rec",name:"특급 인재",desc:"인력사무소 카드 1장은 LV3 이상 (지금 바로 열림)",fx:{rec_hi:1},now:{openShop:"recruit"}},
  {id:"r_all",tier:3,cat:"rec",name:"드림팀",desc:"인력사무소 카드 +1장, 모두 LV3 이상 (지금 바로 열림)",fx:{rec_hi:9,rec_cards:1},now:{openShop:"recruit"}},
  {id:"k_p1",tier:0,cat:"forge",name:"숙련공",desc:"영웅진급실 성공 확률 +10%p (지금 바로 열림)",fx:{forge_p:.1},now:{openShop:"forge"}},
  {id:"k_save",tier:1,cat:"forge",name:"보험 증서",desc:"진급에 실패해도 1번은 영웅이 남음 (지금 바로 열림)",fx:{},now:{forgeTok:1,openShop:"forge"}},
  {id:"k_p2",tier:1,cat:"forge",name:"명장",desc:"영웅진급실 성공 확률 +20%p (지금 바로 열림)",fx:{forge_p:.2},now:{openShop:"forge"}},
  {id:"k_safe",tier:3,cat:"forge",name:"불멸의 망치",desc:"진급에 실패해도 영웅이 사라지지 않음 (지금 바로 열림)",fx:{forge_safe:1},now:{openShop:"forge"}},
  {id:"i_luck1",tier:0,cat:"ish",name:"행운 부적",desc:"마법 상점 카드가 실버 이상으로 나올 확률 +15%p",fx:{ish_luck:.15}},
  {id:"i_luck2",tier:1,cat:"ish",name:"황금 부적",desc:"아이템상점 골드 이상 확률 +15%p",fx:{ish_gold:.15}},
  {id:"i_roll",tier:2,cat:"ish",name:"한 번 더",desc:"마법 상점 무료 다시 뽑기 +1회",fx:{ish_roll:1}},
  {id:"i_dia",tier:3,cat:"ish",name:"다이아 예약",desc:"다음 마법 상점 카드 1장은 다이아 등급",fx:{},now:{diaNext:1}},
  {id:"c_hr",tier:0,cat:"cas",name:"행운 숫자",desc:"금고 백의 자리에 큰 숫자가 더 잘 나옴",fx:{cas_hr:.1}},
  {id:"c_dbl",tier:1,cat:"cas",name:"배짱",desc:"금고 2배 뽑기 성공 확률 +10%p",fx:{cas_dbl:.1}},
  {id:"c_th",tier:2,cat:"cas",name:"천운",desc:"금고 천의 자리 1 이상 확률 2배",fx:{cas_th:1}},
  {id:"c_sure",tier:3,cat:"cas",name:"승부사",desc:"금고 2배 뽑기 첫 번은 실패해도 원래 금액을 받음",fx:{cas_sure:1}},
  {id:"h_ace",tier:0,cat:"hero",name:"에이스",desc:"가장 높은 레벨 영웅 1명 공격력 +15%",fx:{atk_top:.15}},
  {id:"h_lone",tier:1,cat:"hero",name:"외톨이",desc:"주변 8칸에 다른 영웅이 없는 영웅 공격력 +20%",fx:{atk_lone:.2}},
  {id:"h_legend",tier:2,cat:"hero",name:"전설의 무리",desc:"LV5 이상 영웅 1명마다 모두 공격력 +4% (최대 +30%)",fx:{atk_lv5:.04}},
  {id:"h_up",tier:3,cat:"hero",name:"전설 소환권",desc:"다음 소환 2번은 LV5 영웅이 나옴",fx:{},now:{sumTok:[4,2]}},
  {id:"v_5",tier:0,cat:"life",name:"응급 처치",desc:"목숨 +5",fx:{},now:{life:5}},
  {id:"iron_wall",tier:1,cat:"life",name:"철벽",desc:"목숨 +10",fx:{},now:{life:10}},
  {id:"v_boss",tier:2,cat:"life",name:"성벽 보강",desc:"목숨 +15, 보스를 놓치면 목숨 -5만",fx:{boss_leak:5},now:{life:15}},
  {id:"v_30",tier:3,cat:"life",name:"불굴",desc:"목숨 +25",fx:{},now:{life:25}},
  {id:"n_cap",tier:0,cat:"int",name:"이자 확장",desc:"이자 최대치 +100 (기본 200)",fx:{int_cap:100}},
  {id:"n_rate",tier:1,cat:"int",name:"복리",desc:"이자율 +4%p (기본: 가진 골드의 5%)",fx:{int_rate:.04}},
  {id:"n_bank",tier:2,cat:"int",name:"은행가",desc:"이자율 +3%p, 이자 최대치 +100",fx:{int_rate:.03,int_cap:100}},
  {id:"n_rich",tier:3,cat:"int",name:"재벌",desc:"이자율 +5%p, 이자 최대치 +200",fx:{int_rate:.05,int_cap:200}},
  ...[[0,"신병",1],[1,"용병",2],[2,"정예병",3],[3,"영웅 초빙",5]].map(([t,n,g])=>({id:`e_lv${g+1}`,tier:t,cat:"get",name:n,desc:`무작위 LV${g+1} 영웅 ${g>=4?1:g===2?3:2}명`,fx:{},now:{hero:g,heroN:g>=4?1:g===2?3:2},ic:"devil_deal"})),
  {id:"x_one",tier:0,cat:"rnd",name:"특훈",desc:"가장 낮은 레벨 영웅 1명이 한 레벨 위로",fx:{},now:{lowUp:1}},
  {id:"x_dice2",tier:1,cat:"rnd",name:"소환권 묶음",desc:"다음 소환 8번은 LV2 영웅이 나옴",fx:{},now:{sumTok:[1,8]}},
  {id:"fate_dice",tier:2,cat:"rnd",name:"황금 소환권",desc:"다음 소환 6번은 LV3 영웅이 나옴",fx:{},now:{sumTok:[2,6]}},
  {id:"x_rise",tier:3,cat:"rnd",name:"대승급",desc:"가장 높은 레벨 영웅 3명이 한 레벨 위로 (LV9까지)",fx:{},now:{topUp:3}},
  {id:"m_c1",tier:0,cat:"scost",name:"할인 쿠폰",desc:"소환 비용 -3%",fx:{sum_cost:.03}},
  {id:"m_c2",tier:1,cat:"scost",name:"도매가",desc:"소환 비용 -7%",fx:{sum_cost:.07}},
  {id:"m_c3",tier:2,cat:"scost",name:"원가 소환",desc:"소환 비용 -12%",fx:{sum_cost:.12}},
  {id:"m_free",tier:3,cat:"scost",name:"대량 구매",desc:"소환 비용 -15%",fx:{sum_cost:.15}},
  {id:"t_k1",tier:0,cat:"kill",name:"전리품",desc:"적 2마리를 잡을 때마다 골드 +1",fx:{kill_gold:1/2}},
  {id:"t_k2",tier:1,cat:"kill",name:"약탈",desc:"적 3마리를 잡을 때마다 골드 +2",fx:{kill_gold:2/3}},
  {id:"t_boss",tier:2,cat:"kill",name:"보스 현상금",desc:"보스를 잡으면 골드 +300, 다이아 +150",fx:{boss_dia:150,boss_gold:300}},
  {id:"t_k3",tier:3,cat:"kill",name:"싹쓸이",desc:"적 1마리를 잡을 때마다 골드 +2",fx:{kill_gold:2}},
  {id:"w_start",tier:0,cat:"weak",name:"진흙길",desc:"모든 적 이동 속도 -6%",fx:{slow_all:.06}},
  {id:"w_boss",tier:1,cat:"weak",name:"보스 약화",desc:"보스 체력 -35%",fx:{hp_boss:.35}},
  {id:"w_all",tier:2,cat:"weak",name:"쇠약",desc:"모든 적 체력 -12%",fx:{hp_all:.12}},
  {id:"time_warp",tier:3,cat:"weak",name:"시간 왜곡",desc:"모든 적이 영구히 35% 느려짐",fx:{}},
  {id:"z_once",tier:0,cat:"ins",name:"액땜",desc:"처음 놓치는 적 1마리는 목숨이 안 줆",fx:{},now:{leakTok:1}},
  {id:"z_wave",tier:1,cat:"ins",name:"수호 결계",desc:"웨이브마다 처음 놓치는 적 2마리는 목숨이 안 줆 (보스 제외)",fx:{leak_wave:2}},
  {id:"z_boss",tier:2,cat:"ins",name:"보스 방패",desc:"보스를 놓쳐도 목숨이 안 줆 (3번까지)",fx:{},now:{bossTok:3}},
  {id:"z_rev",tier:3,cat:"ins",name:"부활",desc:"목숨이 0이 되면 1번 목숨 20으로 부활",fx:{},now:{revive:1}},
  /* kept specials */
  {id:"area_count",tier:2,cat:"sp",name:"파편 탄",desc:"{many}범위 공격 영웅의 공격 크기 +30%, 한 번에 때리는 적 +2마리",fx:{},need:"Area"},
  {id:"snipe_range",tier:1,cat:"sp",name:"매의 눈",desc:"원거리 영웅 치명타 확률 +15%p (치명타 = 2.5배 피해)",fx:{},need:"Sniper"},
  {id:"pure",tier:0,cat:"sp",name:"순수 혈통",desc:"근거리·중거리·원거리 중 하나가 판의 60% 이상이면 모든 영웅 공격력·공속 +25%",fx:{}},
  {id:"trinity",tier:2,cat:"sp",name:"삼위일체",desc:"세 계열이 각각 3명 이상이면 공격력·공속 +10%",fx:{}},
  {id:"mrg_luck1",tier:1,cat:"sp",name:"합성 운",desc:"합성할 때 두 레벨 위 영웅이 나올 확률 +1.5%p",fx:{mrg2:.015},ic:"double_up"},
  {id:"double_up",tier:2,cat:"sp",name:"겹경사",desc:"합성할 때 두 레벨 위 영웅이 나올 확률 +3.5%p",fx:{mrg2:.035}},
  {id:"mrg_luck3",tier:3,cat:"sp",name:"행운 합성",desc:"합성할 때 두 레벨 위 확률 +5%p, 세 레벨 위 확률 +1%p",fx:{mrg2:.05,mrg3:.01},ic:"double_up"},
  {id:"recycle",tier:2,cat:"sp",name:"재활용",desc:"합성할 때 4% 확률로 재료 영웅 1명이 사라지지 않고 남음",fx:{}},
  {id:"god_call",tier:3,cat:"sp",name:"신의 부름",desc:"다음 LV4 이상 영웅 합성 2번은 두 레벨 위 영웅이 나옴",fx:{}},
  {id:"boss_hunter",tier:2,cat:"sp",name:"보스 사냥꾼",desc:"보스에게 주는 피해 +100%, 일반 적에게 +20%",fx:{}},
  /* 12-09 핵심 마법(빌드형): 숫자만 올리는 대신 판의 모양을 바꿈. 밸런스는 봇(1웨이브 지급)으로 같은 등급 범위 안에 맞춤 */
  {id:"c_blast",tier:3,cat:"sp",name:"연쇄 폭발",desc:"{many}범위 공격으로 잡은 적이 터져 주변 적 4마리에게 피해",fx:{}},
  {id:"c_mark",tier:2,cat:"sp",name:"약점 표식",desc:"{one}지정 공격에 맞은 적은 3초 동안 받는 피해 +30%",fx:{}},
  {id:"c_pierce",tier:2,cat:"sp",name:"관통 화살",desc:"원거리 영웅 3번째 공격마다 일직선 적을 모두 꿰뚫음",fx:{}},
  {id:"c_rage",tier:2,cat:"sp",name:"광전사",desc:"근거리 영웅이 칠수록 빨라짐 (공속 최대 +60%, 웨이브마다 처음부터)",fx:{}},
  {id:"c_twin",tier:2,cat:"sp",name:"쌍둥이",desc:"같은 영웅 2명이 붙어 있으면 둘 다 공격력·공속 +40%",fx:{}},
{id:"c_pact",tier:1,cat:"sp",name:"계열 계약",desc:"근거리·중거리·원거리 중 하나를 골라요. 다음 소환 3번은 그 계열이 더 자주 나와요(레벨·영웅은 무작위)",fx:{},rep:1},
  {id:"execute",tier:1,cat:"sp",name:"처형",desc:"체력이 15% 이하로 남은 적을 바로 처치 (보스 제외)",fx:{}},
  {id:"last_stand",tier:1,cat:"sp",name:"마지막 저항",desc:"목숨이 5 이하일 때 모든 영웅 공속 +25%",fx:{}},
  {id:"devil_deal",tier:3,cat:"sp",name:"악마의 거래",desc:"목숨 -10, 대신 무작위 LV6 영웅 1명",fx:{}},
];
/* caps on the summed effects (stacking guard) */
/* 12-09 (user: 중반이 너무 쉬움·30분+): 이자 아이템 약 절반, 이자 합산 한도 율 .15→.1·최대치 600→300, 계열 공격력 합산 1.5→1·지정/범위 1→.6 */
const ITEM_CAP={shop_wave:1,atk_Melee:1,atk_Shot:1,atk_Sniper:1,spd_Melee:1,spd_Shot:1,spd_Sniper:1,atk_Single:.8,atk_Area:.6,atk_all:.15,atk_road:.5,rng_mid:1,rng_all:1,atk_row:.6,wave_gold_pct:.5,wave_gold:300,wave_dia:150,upg_cost:.6,sell:.8,sum_lv2:.6,sum_lv3:.1,sum_lv4:.02,mrg2:.15,mrg3:.03,shop_all:.2,shop_boss:4,rec_luck:3,rec_cards:2,rec_hi:9,forge_p:.4,ish_luck:.3,ish_gold:.3,ish_roll:3,cas_hr:.2,cas_dbl:.3,cas_th:3,atk_top:1,atk_lone:.8,atk_lv5:.05,boss_leak:7,int_rate:.1,int_cap:300,sum_cost:.4,sum_free:2,kill_gold:3,boss_dia:600,boss_gold:1200,start_slow:2,hp_boss:.4,hp_all:.3,leak_wave:2};
const SHOP_P_MAX=.5,FORGE_P_MAX=.95,INT_RATE_MAX=.25;
function M(k){if(typeof S==="undefined"||!S||!S.aug)return 0;let v=0;for(const id of S.aug){const a=AUG[id];if(a&&a.fx&&a.fx[k])v+=a.fx[k]}return ITEM_CAP[k]!=null?Math.min(ITEM_CAP[k],v):v}

// cards for lines / attack types nobody has yet (and swaps that need a second character per level) are not offered
const AUG_NEED={};
const AUG_OFF=new Set(["r_all","r_one","r_luck","devil_deal","c_sure","c_th","c_hr","last_stand","recycle","h_lone","o_recruit","o_effect","o_forge","o_goldcasino","o_diacasino",/* 12-09c 사용자: 이상하거나 억지인 마법 정리 — 하위호환(악마의 거래)·금고 전용 난해(승부사·천운·행운 숫자)·거의 안 켜짐(마지막 저항·재활용)·억지 배치(외톨이)·단골 5장→상점가 1장 */"f_all_Melee","f_all_Shot","f_all_Sniper","g_wave","d_cheap","s_sell1","s_sell3","s_sell4","summon_bless","u_lv2b","u_lv2d","sum_jack1","m_c1","m_c2","m_c3","t_k1","t_k2","v_5","v_30","n_bank","n_rich","e_lv2","k_p1","r_card","r_one","i_luck2","mrg_luck1","mrg_luck3","w_start","i_dia","i_roll","i_luck1","h_ace","x_one"] /* 12-09 사용자: 같은 종류 카드는 한 장만 (합산 최대치 설명 없앰) · 12-09 2차: 봇 효과 0 근처·마법 상점 자기 참조(다이아 예약·한 번 더·행운 부적)와 약한 에이스·특훈 뺌 */) /* 12-03 사용자: 상점가(모든 상점 +5%p) 너무 셈 */; /* interest is now a base rule */ // 12-01: nothing gets planted on the monster road
const augLive=a=>AUG_OFF.has(a.id)?false:a.need?liveKey(a.need):a.id==="trinity"?["Melee","Shot","Sniper"].every(liveKey):a.id==="junk"||a.id==="fate_dice"?GRADE.every((_,g)=>byGrade(g).length>1):true;
/* 12-09 사용자: 마법 설명은 간명·직관적으로 — 살아 있는 마법 설명을 여기서 한 번에 덮어씀 */
const AUG_DESC={"c_dbl": "금고 2배 뽑기 성공 확률 +10%p", "p_all": "모든 영웅 사거리 +1칸, 공격력 +10%", "g_rain": "웨이브마다 골드 +60", "d_cheap2": "업그레이드 비용 -30%", "sum_jack2": "소환할 때 LV3 확률 +5%p, LV4 확률 +1%p", "o_wave": "5웨이브마다 닫힌 상점 1곳이 열림", "r_all": "인력사무소 바로 열림. 카드 4장 모두 LV3 이상", "k_safe": "진급실 바로 열림. 진급에 실패해도 영웅이 남음", "h_up": "다음 소환 2번은 LV5 영웅", "e_lv6": "LV6 영웅 1명을 바로 받음", "x_rise": "가장 높은 영웅 3명 레벨 +1 (LV9까지)", "m_free": "소환 비용 -15%", "t_k3": "적을 잡을 때마다 골드 +2", "time_warp": "모든 적 이동 속도 -35%", "z_rev": "목숨이 0이 되면 1번, 목숨 20으로 부활", "god_call": "LV4 이상 합성 2번은 두 레벨 위로", "f_single": "{one}지정 공격 영웅 공격력 +50%", "f_area": "{many}범위 공격 영웅 공격력 +25%", "p_row": "가로줄에 영웅 3명 이상이면 그 줄 공격력 +20%", "u_lv2c": "소환할 때 LV2 확률 +12%p", "o_boss": "보스를 잡으면 닫힌 상점 1곳이 열림", "h_legend": "LV5 이상 1명당 모든 영웅 공격력 +4% (최대 +30%)", "v_boss": "목숨 +15. 보스를 놓쳐도 목숨 -5만", "e_lv4": "LV4 영웅 2명을 바로 받음", "fate_dice": "다음 소환 6번은 LV3 영웅", "t_boss": "보스를 잡으면 골드 +300, 다이아 +150", "w_all": "모든 적 체력 -12%", "z_boss": "보스를 놓쳐도 목숨 유지 (3번까지)", "area_count": "{many}범위 공격 크기 +30%, 맞는 적 +2마리", "trinity": "근·중·원거리 각 3명 이상이면 공격력·공속 +10%", "double_up": "합성할 때 두 레벨 위로 갈 확률 +3.5%p", "boss_hunter": "보스 피해 +100%, 일반 적 피해 +20%", "f_spd_Melee": "근거리 영웅 공속 +25%", "f_spd_Shot": "중거리 영웅 공속 +25%", "f_spd_Sniper": "원거리 영웅 공속 +25%", "p_mid": "가운데 세로줄 영웅 사거리 +1칸", "g_pct": "웨이브 보상 골드 +20%", "d_wave": "웨이브마다 다이아 +50", "k_save": "진급실 바로 열림. 진급 실패 1번은 영웅이 남음", "k_p2": "진급실 바로 열림. 진급 성공 확률 +20%p", "iron_wall": "목숨 +10", "n_rate": "이자율 +4%p (기본 5%)", "e_lv3": "LV3 영웅 3명을 바로 받음", "x_dice2": "다음 소환 8번은 LV2 영웅", "w_boss": "보스 체력 -35%", "z_wave": "웨이브마다 처음 놓친 적 2마리는 목숨 유지 (보스 제외)", "snipe_range": "원거리 영웅 치명타 확률 +15%p (피해 2.5배)", "execute": "체력 15% 이하인 적은 바로 처치 (보스 제외)", "f_pow_Melee": "근거리 영웅 공격력 +25%", "f_pow_Shot": "중거리 영웅 공격력 +25%", "f_pow_Sniper": "원거리 영웅 공격력 +25%", "p_road": "길 바로 옆 칸 영웅 공격력 +15%", "g_now": "골드 +200을 바로 받음", "d_now": "다이아 +150을 바로 받음", "s_sell2": "영웅을 팔 때 받는 골드 +50%", "o_all": "모든 상점이 열릴 확률 +2%p", "r_luck": "인력사무소 바로 열림. LV3 이상 카드 확률 2배", "n_cap": "이자 최대치 +100 (기본 200)", "z_once": "처음 놓친 적 1마리는 목숨 유지", "pure": "같은 거리 영웅이 60% 이상이면 모두 공격력·공속 +25%"};
for(const a of AUGS)if(AUG_DESC[a.id])a.desc=AUG_DESC[a.id];
const AUG=Object.fromEntries(AUGS.map(a=>[a.id,a]));
const AUG_TIER=["bronze","silver","gold","diamond"],AUG_TNAME=["브론즈","실버","골드","다이아"],AUG_TW=[.55,.33,.12];
const has=id=>!!(S&&S.aug&&S.aug.includes(id));
const AUG_OWN_IC=new Set(["p_mid", "p_row", "p_all", "g_pct", "g_rain", "d_wave", "d_cheap2", "sum_jack2", "o_boss", "o_wave", "r_all", "k_save", "k_safe", "h_legend", "v_boss", "n_rate", "e_lv4", "e_lv6", "fate_dice", "x_rise", "t_boss", "w_boss", "time_warp", "z_wave", "z_boss", "z_rev"]); /* 12-09 GPT 개별 아이콘 26장 */
for(const a of AUGS)if(a.cat&&!["fam","sp"].includes(a.cat)&&!AUG_OWN_IC.has(a.id))a.ic="cat_"+a.cat;
for(const a of AUGS)if(AUG_OWN_IC.has(a.id))delete a.ic;
for(const a of AUGS)if(AUG_OFF.has(a.id))a.ic="cat_rnd"; /* 12-09: 이어하기 저장에 뺀 마법이 남아 있어도 아이콘 404 없게 */ /* 12-02 ⑫: one icon per category, tier shown by the card colour */
const AUG_IMG={};for(const a of AUGS){if(AUG_OFF.has(a.id))continue;const im=new Image();im.src=`ui/aug/icons/${a.ic||a.id}.png`;AUG_IMG[a.id]=im}
// props art
const PIMG={};for(const[k,files]of Object.entries({time_warp:["impact"]})){PIMG[k]={};for(const f of files){const im=new Image();im.src=`sprites/props/${k}/${f}.png`;PIMG[k][f]=im}}
const ok=im=>im&&im.complete&&im.naturalWidth;

// ----- stat helpers used by combat -----
function rtOf(t){return t.rt}
function mh(t){return (t.maxHit||1)+(t.area&&has("area_count")?2:0)}
function upgPrice(lv){return Math.round(upgCost(lv)*(1-M("upg_cost")))}
function augMult(tw){
  const t=TOWERS[tw.type],r=ROLE[t.uid],N=(tw.conc||0)+1;let p=1,s=1;
  if(N>1){p*=1+.1*N;s*=N} // 농축: N gods -> attack speed xN and damage +N0%
  p*=1+M("atk_"+r)+M("atk_all");s*=1+M("spd_"+r);p*=1+(t.area?M("atk_Area"):M("atk_Single")); /* 12-02 items */
  if(tw.road)p*=1+M("atk_road");if(tw.rowOn)p*=1+M("atk_row");if(tw===S.topTw)p*=1+M("atk_top");if(tw.lone)p*=1+M("atk_lone");p*=1+Math.min(.3,(S.lv5n||0)*M("atk_lv5"));
  if(S.powSlots&&S.powSlots.length&&S.powSlots.includes(SLOTS.indexOf(tw.slot)))p*=2; /* 12-09 강화 칸 */
  if(S.pureOn){p*=1.25;s*=1.25}if(S.trinOn){p*=1.1;s*=1.1}if(tw.twin){p*=1+CORE.twin;s*=1+CORE.twin}
  if(has("last_stand")&&S.life<=5)s*=1.25;
  return[p,s]}
function augAuras(){ // called from applyAuras: board-wide conditions, then each character's multipliers
  const roles={};for(const tw of S.towers){const r=ROLE[TOWERS[tw.type].uid];roles[r]=(roles[r]||0)+1}
  S.pureOn=has("pure")&&S.towers.length>=5&&Math.max(...Object.values(roles))>=S.towers.length*.6;
  S.trinOn=has("trinity")&&(roles.Melee||0)>=3&&(roles.Shot||0)>=3&&(roles.Sniper||0)>=3;
  {const cnt={},rows={},cx=COLS*WT/2;let top=null;S.lv5n=0;for(const tw of S.towers){cnt[tw.type]=(cnt[tw.type]||0)+1;const ry=Math.round(tw.slot.y);(rows[ry]=rows[ry]||[]).push(tw);const g=TOWERS[tw.type].grade;if(g>=4)S.lv5n++;if(!top||g>TOWERS[top.type].grade)top=tw}
    S.topTw=top;const tw2=has("c_twin");for(const tw of S.towers){tw.twin=tw2&&S.towers.some(o=>o!==tw&&o.type===tw.type&&Math.abs(o.slot.x-tw.slot.x)<CELL*1.5&&Math.abs(o.slot.y-tw.slot.y)<CELL*1.5);tw.lone=!S.towers.some(o=>o!==tw&&Math.abs(o.slot.x-tw.slot.x)<CELL*1.5&&Math.abs(o.slot.y-tw.slot.y)<CELL*1.5); /* 12-02 (user): "one of a kind" was nearly every hero — now: no hero in the 8 cells around */tw.rowOn=rows[Math.round(tw.slot.y)].length>=3;tw.road=slotInfo(tw.slot).ring===1;tw.rB=Math.min(1,M("rng_all")+(Math.abs(tw.slot.x-cx)<CELL*.4?M("rng_mid"):0))}} /* 12-02 board-shape item flags */
  for(const tw of S.towers){const[p,s]=augMult(tw);tw.aPow=p;tw.aSpd=s;tw.bPow*=p;tw.bSpd*=s}
}
function augDamage(m,v){ // final damage multipliers (after armor)
  if(m.markUntil>S.frame)v*=1+CORE.mark;
  if(has("boss_hunter"))v*=m.def.boss||m.kind==="mission"?2:1.2;
  return v}
const CORE={blast:.2,blastN:4,mark:.3,markF:72,pierceN:5,rage:.03,rageMax:.6,twin:.4}; /* 12-09 핵심 마법 수치 (봇으로 맞춘 값) */
function augOnHit(m){if(S.src&&!S.src.area&&has("c_mark"))m.markUntil=S.frame+CORE.markF}
function augOnKill(m){ // 연쇄 폭발: 범위 공격으로 잡은 일반 적이 터짐(이어 터지지 않음)
  if(!has("c_blast")||!S.src||!S.src.area||m.kind==="mission"||m.def.boss||(S.blastD||0)>=1)return;
  const v=m.maxhp*CORE.blast,R=CELL*1.15,near=S.mons.filter(o=>!o.dead&&o!==m&&Math.hypot(o.x-m.x,o.y-m.y)<=R).slice(0,CORE.blastN);
  S.fx.push({k:"ring",x:m.x,y:m.y,r:R*.8,c:"#ffb35c",life:12,max:12});S.blastD=(S.blastD||0)+1;for(const o of near)damage(o,v,"Normal");S.blastD--}
function augFire(tw,t,m,raw){ // 광전사 쌓기 · 관통 화살
  const r=ROLE[t.uid];
  if(r==="Melee"&&has("c_rage"))tw.rage=Math.min(CORE.rageMax,(tw.rage||0)+CORE.rage);
  if(r==="Sniper"&&has("c_pierce")){tw.pN=(tw.pN||0)+1;if(tw.pN%3===0){const ang=Math.atan2(m.y-tw.y,m.x-tw.x),L=(rtOf(t)+(tw.rB||0)+1.5)*CELL,ex=tw.x+Math.cos(ang)*L,ey=tw.y+Math.sin(ang)*L;
    const hs=S.mons.filter(o=>!o.dead&&o!==m&&segDist(o.x,o.y,tw.x,tw.y,ex,ey)<=18+monR(o)).slice(0,CORE.pierceN);for(const o of hs)damage(o,raw,t.dtype);S.fx.push({k:"beam",x:tw.x,y:tw.y,x2:ex,y2:ey,c:"#9fe8ff",w:4,life:10,max:10})}}
  return raw}
function augAfterHit(m){if(!m.dead&&has("execute")&&!m.def.boss&&m.kind!=="mission"&&m.hp<=m.maxhp*.15){m.hp=0;kill(m)}}

function drawPropsTop(c,time){ // time warp: frozen monsters show the ice frames
  const z=CELL*K;for(const m of S.mons){if(m.dead||!(m.frozen>0)||!ok(PIMG.time_warp.impact))continue;bb(c,m.x*K,m.y*K,()=>{const zz=z*1.4,fr=Math.min(3,Math.floor((120-m.frozen)/3));cell(c,PIMG.time_warp.impact,fr,4,m.x*K-zz/2,m.y*K-zz*.9,zz,zz)})}
}

// ----- offer / pick -----
let augOpen=false,pickOpen=false;
function augTierRoll(){const r=Math.random();return r<AUG_TW[2]?2:r<AUG_TW[2]+AUG_TW[1]?1:0}
function augRoll(n,excl,tier){
  if(tier==null)tier=augTierRoll();
  const pool=AUGS.filter(a=>augLive(a)&&(a.rep||!S.aug.includes(a.id))&&!excl.includes(a.id));const out=[];
  for(let i=0;i<n&&pool.length;i++){
    let cand=pool.filter(a=>a.tier===tier&&!out.includes(a));for(let k=1;!cand.length&&k<4;k++)cand=pool.filter(a=>a.tier===tier-k&&!out.includes(a)); // tier ran dry: next lower tier
    for(let k=1;!cand.length&&k<4;k++)cand=pool.filter(a=>a.tier===tier+k&&!out.includes(a));
    if(!cand.length)break;out.push(pick(cand))}
  return out}
function augDeal(n,excl){ /* 12-09 사용자: 원판 없이 카드마다 등급을 따로 뽑음 (브론즈~다이아가 섞여 나옴) */
  excl=excl||[];const out=[];for(let i=0;i<n;i++){const c=augRoll(1,excl.concat(out.map(a=>a.id)),itemTierRoll());if(c.length)out.push(c[0])}
  return out.sort((a,b)=>a.tier-b.tier)}
function augOffer(){
  const tier=augTierRoll(),ch=augRoll(3,[],tier);if(!ch.length)return;
  S.augOffer={ch,tier,rerolled:false,spun:false};
  if(window.AUG_AUTO){augTake(window.AUG_AUTO(ch).id);return}
  S.augPending=true}
function augTake(id){S.aug.push(id);sfx("pick");S.augOffer=null;S.augPending=false;augEffect(id);if(!window.AUG_AUTO){closeAug();renderPanels()}}
function augEffect(id){
  const a=AUG[id];
  if(id==="c_pact"){if(window.AUG_AUTO){pactSet(pick(["Melee","Shot","Sniper"]))}else setTimeout(pactAsk,0);return}
  {const n=a.now||{};if(n.gold)S.ore+=n.gold;if(n.gem)S.gas+=n.gem;if(n.life)S.life+=n.life;for(const k of["forgeTok","diaNext","leakTok","bossTok","revive"])if(n[k])S[k]=(S[k]||0)+n[k];if(n.openShop){S.shops=S.shops||{};S.shops[n.openShop]=true;if(typeof shopRender==="function")shopRender();if(typeof shopBurst==="function")shopBurst(n.openShop)} /* 12-09: shop-bound items open their shop now */
    if(n.hero!=null)for(let q=0;q<(n.heroN||1);q++)placePrize(pick(byGrade(n.hero)).i);
    if(n.topUp){const ts=[...S.towers].filter(q=>TOWERS[q.type].grade<GOD-1).sort((x,y)=>TOWERS[y.type].grade-TOWERS[x.type].grade).slice(0,n.topUp);for(const tw of ts)itemUp(tw)}
    if(n.swapOne){const tw=[...S.towers].sort((x,y)=>TOWERS[x.type].grade-TOWERS[y.type].grade)[0];if(tw){const t=TOWERS[tw.type],o=byGrade(t.grade).filter(q=>q.i!==t.i);if(o.length){const sl=tw.slot,pd=tw.paid;removeTower(tw);const nw=addTower(sl,pick(o).i,false);nw.paid=pd}}}
    if(n.dice){for(const tw of[...S.towers]){const t=TOWERS[tw.type],o=byGrade(t.grade).filter(q=>q.i!==t.i);if(o.length){const sl=tw.slot,cc=tw.conc,pd=tw.paid;removeTower(tw);const nw=addTower(sl,pick(o).i,false);if(cc)nw.conc=cc;nw.paid=pd}}
      for(let k=0;k<n.dice;k++){const up=S.towers.filter(tw=>TOWERS[tw.type].grade<LEGEND);if(!up.length)break;itemUp(pick(up))}}
    if(n.rise)for(const tw of[...S.towers])if(TOWERS[tw.type].grade<=3)itemUp(tw);
    if(n.lowUp){const tw=[...S.towers].sort((x,y)=>TOWERS[x.type].grade-TOWERS[y.type].grade)[0];if(tw&&TOWERS[tw.type].grade<LEGEND)itemUp(tw)}
    if(n.sumTok){if(!Array.isArray(S.sumTok))S.sumTok=[];S.sumTok.push({g:n.sumTok[0],n:n.sumTok[1]});S.sumTok.sort((a,b)=>b.g-a.g)}
    if(n.randUp)for(let k=0;k<n.randUp;k++){const up=S.towers.filter(tw=>TOWERS[tw.type].grade<LEGEND);if(!up.length)break;itemUp(pick(up))}}
  if(id==="god_call")S.godCall=2;
  if(id==="devil_deal"){S.life=Math.max(1,S.life-10);placePrize(pick(byGrade(5)).i)}
  log(`마법 획득 · ${a.name}`,"good");renderPanels();
}
function ensureAugDom(){
  if($("augOv"))return;const ov=document.createElement("div");ov.id="augOv";ov.className="augOv";ov.hidden=true;
  ov.innerHTML=`<div class="augBanner2"><span>마법 상점</span></div><p class="augTier" id="augTier"></p><div class="augSpin" id="augSpin">${AUG_TNAME.map((n,i)=>`<div class="tp t${i}"><img class="pg" alt="" src="${A("ui/aug/plate_glow.webp")}"><img class="pl" alt="" src="${A(i===3?"ui/aug/aug_card_prism.png":`ui/aug/plate_${AUG_TIER[i]}.webp`)}"><i class="fx"></i><b>${n}<small>${[45,27,18,9][i]}%</small></b></div>`).join("")}</div><p class="augDia" id="augDia" hidden>마법을 <b>2개</b> 골라요</p><div class="augCards" id="augCards"></div><button type="button" class="sReroll augAd" id="augReroll"><i></i>광고 보고 다시 뽑기</button><p class="augHint">하나를 골라요</p>`;
  document.querySelector(".stage").appendChild(ov);
  $("augReroll").onclick=()=>{const o=S.augOffer;if(!o)return;if(o.free>0){o.free--;o.ch=o.tier==null?augDeal(3,o.ch.map(a=>a.id)):augRoll(3,o.ch.map(a=>a.id),o.tier);if(!o.ch.length)o.ch=o.tier==null?augDeal(3):augRoll(3,[],o.tier);showAug(true);return}if(o.rerolled)return;showRewardAd(()=>{o.rerolled=true;const t=o.tier;o.ch=t==null?augDeal(3,o.ch.map(a=>a.id)):augRoll(3,o.ch.map(a=>a.id),t);if(!o.ch.length)o.ch=t==null?augDeal(3):augRoll(3,[],t);showAug(true)})}; // 12-01: one re-roll per visit, by watching an ad
}
// the main number of an augment (+20%, 3배…) shown big in the card's lower box; the full text sits under the card
const AUG_KEY={sum_jack1:"LV3",sum_jack2:"LV3·4",mrg_luck1:"+2단",double_up:"+2단",mrg_luck3:"+3단",devil_deal:"LV6!",god_call:"LV +2",free_ticket:"30%",fate_dice:"LV3 ×6",x_dice2:"LV2 ×8",h_up:"LV5 ×2",junk:"교환",all_in:"×3",time_warp:"-35%",trap_frost:"-40%",pure:"+25%",iron_wall:"❤ +10",gem_mine:"+15",execute:"즉사",trap_spike:"4%"};
function augKey(d,id){if(id&&AUG_KEY[id])return AUG_KEY[id];const m=d.match(/[+\-]\d+(?:\.\d+)?%|\d+(?:\.\d+)?배|\d+(?:\.\d+)?%|[+\-]\d+/);return m?m[0]:"★"}
const augDesc=d=>String(d).replace(/\{(one|many)\}/g,(_,k)=>`<img class="mk" alt="" src="ui/icons/type_${k}.webp">`); /* 12-09 사용자: 지정 공격·범위 공격 마크 */
function cardHTML(a,i){return `<button type="button" class="augCard t${a.tier}" data-a="${a.id}" style="--d:${i*140}ms"><span class="flip"><span class="face back"><img alt="" src="ui/aug/aug_card_back.png"></span><span class="face front">${a.tier>=2?`<img class="glow" alt="" src="${A(a.tier===3?"ui/aug/diamond_glow.webp":"ui/aug/gold_glow.webp")}">`:""}<img class="frame" alt="" src="${A(`ui/aug/card_${AUG_TIER[a.tier]}.webp`)}"><img class="ic" alt="" src="ui/aug/icons/${a.ic||a.id}.png"><b class="tTag">${AUG_TNAME[a.tier]}</b><i class="ds tn2" style="--n:${Math.max(3,a.name.length+.3)}">${a.name}</i></span></span><small class="dsx">${augDesc(String(a.desc).replace(/([+\-×x]?\d[\d,.]*%?)/g,"<b>$1</b>"))}</small></button>`}
// before the cards: bronze / silver / gold light up in turn, slow down and stop on this offer's tier
function showAug(again){
  ensureAugDom();const o=S.augOffer;if(!o)return;augOpen=true;if(S.sel){S.sel=null;renderBubble()}
  $("augCards").innerHTML=o.ch.map(cardHTML).join("");{const t=$("augTier");if(o.tier==null){t.innerHTML="마법 하나를 골라요 "+oddsLink("effect");t.className="augTier"}else{t.textContent=AUG_TNAME[o.tier]+" 마법";t.className="augTier t"+o.tier}}
  const rr=$("augReroll");rr.disabled=!!o.rerolled&&!(o.free>0);rr.innerHTML=o.free>0?`무료 다시 뽑기 (${o.free})`:o.rerolled?"다시 뽑기 끝":"<i></i>광고 보고 다시 뽑기";$("augDia").hidden=!(o.picks>1);
  sfx("flip");$("augOv").hidden=false;requestAnimationFrame(()=>requestAnimationFrame(()=>$("augCards").classList.add("in")));
  if(again)$("augCards").classList.remove("in"),setTimeout(()=>$("augCards").classList.add("in"),30);
  $("augCards").querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{if(!$("augCards").classList.contains("in")||b.classList.contains("chosen"))return;b.classList.add("chosen");
    if(o.picks>1){o.picks--;const id=b.dataset.a;S.aug.push(id);augEffect(id);sfx("pick");$("augDia").innerHTML="하나 더 골라요!";return} // diamond: first of two picks
    setTimeout(()=>augTake(b.dataset.a),260)});
}
function closeAug(){augOpen=false;if($("augOv")){$("augOv").hidden=true;$("augCards").classList.remove("in")}}
function augLoopCheck(){if(S&&S.augPending&&!augOpen&&!rewardOpen&&!pickOpen&&running)showAug()}
function augList(){if(!S||!S.aug||!S.aug.length)return"";
  return `<div class="augOwn"><b>내 마법</b><div>${S.aug.map(id=>`<span class="ag t${AUG[id].tier}" title="${AUG[id].name}: ${AUG[id].desc.replace(/\{(one|many)\}/g,"")}"><img alt="${AUG[id].name}" src="ui/aug/icons/${AUG[id].ic||id}.png"></span>`).join("")}</div></div>`}

window.__rtd={get S(){return S},start,tick,TOWERS,WAVES,SLOTS,build,merge,addTower,spawn,augTake,augOffer,showAug,AUGS};

// every augment by tier, for the codex
function augAllHTML(){return [3,2,1,0].map(t=>`<p class="augT t${t}">${AUG_TNAME[t]}</p><div class="augDet">${AUGS.filter(a=>a.tier===t&&augLive(a)).map(a=>`<div class="ad t${t}"><img alt="" src="ui/aug/icons/${a.ic||a.id}.png"><div><b>${a.name}</b><small>${augDesc(a.desc)}</small></div></div>`).join("")}</div>`).join("")}
function augDetail(){if(!S||!S.aug.length)return `<p class="hint">아직 고른 마법이 없어요.</p>`;
  return `<div class="augDet">${S.aug.map(id=>`<div class="ad t${AUG[id].tier}"><img alt="" src="ui/aug/icons/${AUG[id].ic||id}.png"><div><b>${AUG[id].name}</b><small>${augDesc(AUG[id].desc)}</small></div></div>`).join("")}</div>`}

// ---------- chance shops under the board (2026-12-01): each wave end, every closed shop may open ("띠링") ----------
const SHOPS=[{id:"recruit",name:"인력사무소",p:.03},{id:"effect",name:"마법 상점",p:.06},{id:"forge",name:"영웅진급실",p:.07},{id:"goldcasino",name:"황금 금고",p:.03},{id:"diacasino",name:"보석 금고",p:.06}]; /* 12-02: odds inverse to impact (bot, one shop at 6%: 인력 +2.1 waves, 황금 금고 +1.5, 아이템 +0.7, 보석 금고·진급실 ~0) */
const RECRUIT_W=[40,30,18,8,3,.8,.2]; // 12-04 사용자: LV1↑ 전체↓ (3장 중 LV7 0.6%·LV6+ 3%·LV5+ 12%·LV4+ 32%) · 그전 25/30/25/13/5/1.5/.5 · card level odds (%), LV1..LV7 (12-03: was 70/20/7/2.4/.5/.08/.02; rare shop, so the best of 3 cards is LV3+ ~84%, LV4+ ~49%)
const FORGE_P=[.85,.7,.5,.3,.15,.08,.04,.02,.01]; // 진급 success LV1→2 … LV9→10 (12-02: every step has a real chance; high steps are a big gamble)
const CASINO=[[62,50],[22,150],[10,300],[4.5,1000],[1.2,3000],[.3,10000]]; // (chance %, prize) for a stake of 100
let shopOpen=false,shopBusy=false; /* 12-03 검토: shopBusy = 금고 릴·진급 망치 도는 중엔 닫기 막음 */
function modalUp(){const rl=typeof $==="function"&&$("rlOv");return !!(shopOpen||augOpen||pickOpen||(typeof rewardOpen!=="undefined"&&rewardOpen)||(typeof lottoBusy!=="undefined"&&lottoBusy)||(rl&&!rl.hidden))}
function shopEl(){let r=$("shopRow");if(r)return r;r=document.createElement("div");r.id="shopRow";r.className="shopRow";
  for(const s of SHOPS){const b=document.createElement("button");b.type="button";b.className="shop";b.dataset.id=s.id;b.innerHTML=`<i class="glow"></i><img class="bld" alt=""><i class="burst"></i><s class="pct">${Math.round(shopP(s.id)*100)}%</s><span class="lbl"><b>${s.name}</b><i></i></span>`;b.onclick=()=>shopTap(s.id);r.append(b)}
  $("vp").before(r);shopPlace();for(const s of SHOPS)for(const st of ["open","closed"])new Image().src=`ui/shops/${s.id}_${st}.webp`;return r}
function shopPlace(){const r=$("shopRow"),v=$("vp");if(!r||!v)return;if(MQ.matches&&v.style.marginTop!==SHOP_STRIP+"px")v.style.marginTop=SHOP_STRIP+"px";r.style.width=v.offsetWidth+"px";r.style.left=v.offsetLeft+"px";const c=$("spP"),free=c&&c.offsetParent?c.getBoundingClientRect().top-v.getBoundingClientRect().bottom:0;r.style.top=Math.max(0,v.offsetTop-r.offsetHeight-4)+"px"} // the shops stand in a row above the board (fitVp leaves SHOP_STRIP of room there)
function shopRender(){if(!S)return;const r=shopEl();for(const b of r.children){if(b.dataset.rolling)continue;const id=b.dataset.id,o=!!(S.shops&&S.shops[id]),st=o?"open":"closed";{const pe=b.querySelector(".pct"),pt=Math.round(shopP(id)*100)+"%";if(pe&&pe.textContent!==pt)pe.textContent=pt} /* 12-03: 아이템(상점가 등)으로 확률이 바뀌면 건물 위 숫자도 갱신 */if(b.dataset.st===st)continue;b.dataset.st=st;b.classList.toggle("on",o);b.querySelector(".bld").src=`ui/shops/${id}_${st}.webp`;b.querySelector(".lbl i").textContent=o?"OPEN":"CLOSED";b.setAttribute("aria-label",SHOPS.find(s=>s.id===id).name+(o?" 열림":" 닫힘"))}}
function shopRoll(){S.shops=S.shops||{};const r=shopEl(),todo=[];for(const s of SHOPS){if(S.shops[s.id])continue;const win=Math.random()<shopP(s.id);S.shops[s.id]=win;todo.push([s.id,win])}
  /* 12-10 사용자: 3웨이브 끝까지 상점이 한 번도 안 열렸으면 하나를 무작위로 연다(초반 재미) */
  if(!S.shopEver&&S.wi>=3&&!SHOPS.some(s=>S.shops[s.id])&&todo.length){const t=pick(todo);t[1]=true;S.shops[t[0]]=true}
  if(SHOPS.some(s=>S.shops[s.id]))S.shopEver=true;
  todo.forEach(([id,win],k)=>{const b=r.querySelector(`.shop[data-id="${id}"]`);if(!b)return;b.dataset.rolling="1";b.classList.add("rolling");const tg=b.querySelector(".lbl i"),im=b.querySelector(".bld");let f=0; // roulette: OPEN/CLOSED flicker, then each shop stops in turn, left to right
    const iv=setInterval(()=>{f^=1;tg.textContent=f?"OPEN":"CLOSED";b.classList.toggle("on",!!f);im.src=`ui/shops/${id}_${f?"open":"closed"}.webp`;sfx("tick")},80);
    setTimeout(()=>{clearInterval(iv);delete b.dataset.rolling;b.classList.remove("rolling");b.dataset.st="";shopRender();if(win){shopBurst(id);sfx("ding");log(`${SHOPS.find(s=>s.id===id).name}이(가) 열렸어요!`,"good")}else sfx("reel")},650+k*260)})}
function shopBurst(id){const b=document.querySelector(`#shopRow .shop[data-id="${id}"] .burst`);if(!b)return;b.classList.remove("pop1");void b.offsetWidth;b.classList.add("pop1")}
const SHOP_TEST=false; // true = every shop starts open and stays open (UI check only). Off since 12-02
function shopUsed(id){S.shopEver=true;S.shops[id]=SHOP_TEST||Math.random()<shopP(id);shopRender();if(S.shops[id])shopBurst(id)} // after use the shop rolls again
const SUI="ui/shops/ui/";
function fxPlay(host,img,frames,size,cls){const e=document.createElement("i");e.className="sfx "+(cls||"");e.style.cssText=`width:${size}px;height:${size}px;background-image:url(${SUI}${img}.webp);background-size:${frames*100}% 100%;--st:${frames-1};animation:sfxRun ${frames*.09}s steps(${frames-1}) 1 forwards`;host.append(e);setTimeout(()=>e.remove(),frames*90+120);return e}
function shopModal(id,title,html,opts){opts=opts||{};let ov=$("shopOv");if(!ov){ov=document.createElement("div");ov.id="shopOv";ov.className="shopOv";document.body.append(ov)}
  const btns=opts.ok?`<div class="sBtns"><button type="button" class="sBtn later">나중에</button><button type="button" class="sBtn ok" disabled>${opts.ok}</button></div>`:`<div class="sBtns one"><button type="button" class="sBtn later">나중에</button></div>`;
  ov.innerHTML=`<div class="sPanel ${opts.cls||""}"><div class="sRib" style="background-image:url(${SUI}ribbon_${id}.webp)"><span>${title}</span></div><button type="button" class="sX" aria-label="닫기"></button>${opts.cls!=="oddsP"&&ODDS_TABS.some(t=>t[0]===id)?oddsLink(id):""}<div class="sBody">${html}</div>${opts.noBtns?"":btns}</div>`;
  ov.hidden=false;shopOpen=true;shopBusy=false;ov.querySelector(".sX").onclick=shopClose;const l=ov.querySelector(".later");if(l)l.onclick=shopClose;if(S.sel){S.sel=null;renderPanels()}return ov}
function showRewardAd(done){if(window.PLATFORM_AD&&typeof window.PLATFORM_AD.rewarded==="function"){window.PLATFORM_AD.rewarded(ok=>{if(ok)done()});return} // TODO: real rewarded ad SDK
  const d=document.createElement("div");d.className="adStub";d.innerHTML="<b>광고 시청 중…</b><small>(플랫폼 광고가 붙으면 여기서 광고가 나와요)</small>";document.body.append(d);setTimeout(()=>{d.remove();done()},1800)}
function shopClose(){if(shopBusy)return;const ov=$("shopOv");if(ov)ov.hidden=true;shopOpen=false}
function shopDone(ov,txt,cls){const b=ov.querySelector(".sBtns");if(b)b.innerHTML=`<button type="button" class="sBtn ok">닫기</button>`,b.classList.add("one"),b.querySelector(".ok").onclick=shopClose;const x=ov.querySelector(".sRes");if(x){x.textContent=txt;x.className="sRes "+(cls||"")}}
const lineName=t=>({Melee:"근거리",Shot:"중거리",Sniper:"원거리"}[ROLE[t.uid]]||"")+(t.area?" 범위 공격":" 지정 공격");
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
function shopTap(id){if(!S||!running)return;if(!(S.shops&&S.shops[id])){const cm=`상점이 열려야 이용 가능해요! 라운드 끝날때마다 ${Math.round(shopP(id)*100)}% 확률로 열려요`;if(id==="effect"){shopModal("effect","내 마법",`<div class="myItems">${augDetail()}</div><p class="sHint">${cm}</p>`,{noBtns:false}).querySelector(".later").textContent="닫기";return}shopMsg(cm);return} // closed item shop: show the items picked so far (the codex is gone)
  const name=SHOPS.find(s=>s.id===id).name;
  if(id==="recruit"){const RW=RECRUIT_W.map((w,g)=>g>=2?w*Math.pow(2,M("rec_luck")):w),NC=3+M("rec_cards"),NH=Math.min(NC,M("rec_hi"));let dealt=0;const card=()=>{const hi=dealt++<NH,W=RW.map((w,g)=>hi&&g<2?0:w),T=W.reduce((a,b)=>a+b,0);let r=Math.random()*T,g=0;while(g<W.length-1&&r>=W[g]){r-=W[g];g++}const pool=byGrade(g);return pick(pool.length?pool:byGrade(0))};
    const deal=()=>{dealt=0;const out=[];for(let n=0;out.length<NC&&n<80;n++){const c=card();if(!out.includes(c))out.push(c);else if(dealt<=NH)dealt--}while(out.length<NC)out.push(card());return out}; // no two of the same hero
    let cs=deal(),sel=-1,ad=false;
    const ov=shopModal(id,name,`<p class="sHint">한 명을 골라 무료로 영입해요</p><div class="rCards">${cs.map((t,i)=>`<button type="button" class="rCard" data-i="${i}"><i class="back"></i><i class="front">${heroPic(t,1)}<span class="rTag"><img alt="" src="${markSrc(t)}"><b style="color:${GCOL[t.grade]}">LV${t.grade+1}</b></span></i></button>`).join("")}</div>${(()=>{const T=RW.reduce((a,b)=>a+b,0),f=v=>{const p=v/T*100;return p>=10?Math.round(p):p>=1?p.toFixed(1).replace(/\.0$/,""):p.toFixed(2).replace(/0$/,"")};return `<div class="rOdds"><span class="rOt">카드 1장 확률</span>${RW.map((w,g)=>`<span class="rO${g>=4?" hi":""}"><b style="color:${GCOL[g]}">LV${g+1}</b>${f(w)}%</span>`).join("")}</div>`})()}<div class="sRes"></div>`,{ok:"영입"});
    const okb=ov.querySelector(".ok"),wrap=ov.querySelector(".rCards"),cardHTML=(t,i)=>`<button type="button" class="rCard${t.grade>=4?" rare":""}" data-i="${i}"><i class="back"></i><i class="front">${heroPic(t,1)}<span class="rTag"><img alt="" src="${markSrc(t)}"><b style="color:${GCOL[t.grade]}">LV${t.grade+1}</b></span></i></button>`;
    const showCards=()=>{wrap.innerHTML=cs.map(cardHTML).join("");sel=-1;okb.disabled=true;const cards=[...wrap.querySelectorAll(".rCard")];
      cards.forEach((b,i)=>{setTimeout(()=>{b.classList.add("flip");sfx("flip");if(cs[i].grade>=4){setTimeout(()=>{fxPlay(b,"fx_recruit_rare_8",8,170,"cen");sfx("rare")},250)}},350+i*280);
        b.onclick=()=>{if(!b.classList.contains("flip"))return;sel=i;cards.forEach(c=>c.classList.toggle("pk1",c===b));okb.disabled=false}})};showCards();
    const rr=document.createElement("button");rr.type="button";rr.className="sReroll";rr.innerHTML="<i></i>광고 보고 다시 뽑기";ov.querySelector(".sBody").append(rr);
    rr.onclick=()=>{if(ad)return;showRewardAd(()=>{ad=true;rr.disabled=true;rr.innerHTML="다시 뽑기 끝";cs=deal();showCards()})}; // one ad re-roll per visit
    okb.onclick=()=>{if(sel<0)return;const t=cs[sel],sl=freeSlot(t);if(!sl){shopMsg("빈 칸이 없어요. 합성하거나 팔아 주세요");return}shopClose();addTower(sl,t.i);shopUsed("recruit");renderPanels()};return}
  if(id==="effect"){ // 12-09: no wheel - each of the 3 cards rolls its own tier
    const ch=augDeal(3);if(!ch.length){shopMsg("고를 마법이 없어요");return}S.augOffer={ch,tier:null,rerolled:false,spun:true,picks:1,free:M("ish_roll")};S.augPending=true;shopUsed("effect");return}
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
      let pot=v,nD=0,busy=false;const ppNow=()=>Math.min(.9,Math.pow(.5,nD+1)+M("cas_dbl"));const pay=()=>{if(pot==null)return;if(gem)S.gas+=pot;else S.ore+=pot;log(`${name}: ${unit} +${pot.toLocaleString()}`,"good");pot=null;renderPanels()};
      ov.querySelector(".sX").onclick=()=>{if(busy)return;pay();shopClose()}; // closing pays out what is on the table
      const gam=document.createElement("div");gam.className="cGam in";body.append(gam);
      if(!v){gam.innerHTML=`<p class="lost">아쉽다! 0이 나왔어요</p><div><button type="button" class="cTake one">닫기</button></div>`;gam.querySelector(".cTake").onclick=shopClose;sfx("miss");return}
      sfx(v>=1000?"jackpot":"win");
      const offer=(msg)=>{gam.innerHTML=`<b class="cAmt"><img alt="" src="ui/nav/ic_${gem?"gem":"gold"}.webp">${pot.toLocaleString()}</b><p>${msg||"보상을 받거나 2배에 도전하세요.<br>실패하면 받지 못해요"}</p><div><button type="button" class="cTake">받기<small>${unit} +${pot.toLocaleString()}</small></button><button type="button" class="cDbl">2배 뽑기<small>성공 확률 ${pcTxt(ppNow())}</small></button></div>`;
        gam.querySelector(".cTake").onclick=()=>{if(busy)return;const a=pot;pay();sfx("coin");gam.innerHTML=`<p class="won">${unit} +${a.toLocaleString()} 받았어요</p><div><button type="button" class="cTake one">닫기</button></div>`;gam.querySelector(".cTake").onclick=shopClose};
        gam.querySelector(".cDbl").onclick=()=>{if(busy)return;busy=true;const win=Math.random()<ppNow(),a=pot,b=a*2;let n=0;gam.classList.add("rolling");
          const t=setInterval(()=>{{const ca=gam.querySelector(".cAmt");if(ca)ca.lastChild.textContent=(n%2?b:0).toLocaleString()}sfx("tick");if(++n<14)return;clearInterval(t);gam.classList.remove("rolling");busy=false;
            if(win){pot=b;nD++;sfx("jackpot");offer(`성공! 다음 2배는 ${pcTxt(ppNow())}`)}
            else if(nD===0&&M("cas_sure")){sfx("miss");gam.innerHTML=`<p class="won">2배 실패! 승부사 덕분에 ${unit} +${a.toLocaleString()} 받았어요</p><div><button type="button" class="cTake one">닫기</button></div>`;pay();gam.querySelector(".cTake").onclick=shopClose} /* 12-04 사용자: 첫 2배 확정 성공은 돈복사 → 첫 번 실패 보험으로 바꿈 */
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
const ODDS_TABS=[["summon","소환"],["merge","합성"],["recruit","인력사무소"],["forge","영웅진급실"],["effect","마법 상점"],["goldcasino","황금 금고"],["diacasino","보석 금고"],["lotto","돌림판"],["shops","상점 열림"]];
const pctS=v=>{v*=100;return (v>=10?v.toFixed(1):v>=1?v.toFixed(2):v>=.01?v.toFixed(3):v.toPrecision(2)).replace(/\.?0+$/,"")+"%"};
function oddsRows(rows){return `<table class="oTab">${rows.map(r=>`<tr>${r.map((c,i)=>`<${i?"td":"th"}>${c}</${i?"td":"th"}>`).join("")}</tr>`).join("")}</table>`}
function oddsBody(tab){
  const lvB=g=>`<b style="color:${GCOL[g]}">LV${g+1}</b>`;
  if(tab==="summon"){const P=sumOdds();let h=`<p class="oNote">소환하면 대부분 LV1이 나오지만, 운이 좋으면 높은 레벨이 바로 나와요. 같은 레벨 안에서는 영웅마다 같은 확률이에요.</p>`+oddsRows(P.map((p,g)=>[lvB(g),pctS(p)]).filter(r=>r[1]!=="0%"));
    const L1=byGrade(0),Pa=S&&S.pact&&S.pact.n>0?S.pact:null,wv=t=>Pa&&ROLE[t.uid]===Pa.r?PACT_W:1,WT1=L1.reduce((a,t)=>a+wv(t),0);return h+(Pa?`<p class="oNote">계열 계약 적용 중: ${PACT_NAME[Pa.r]} 비중 ×${PACT_W} (남은 소환 ${Pa.n}번) · 아래 확률에 반영됨</p>`:"")+`<p class="oSub">LV1 영웅별</p>`+oddsRows(L1.map(t=>[`<img class="oMk" alt="" src="${markSrc(t)}">${t.name}`,pctS(P[0]*wv(t)/WT1)]))}
  if(tab==="merge"){const [j2,j3]=mrgOdds();return `<p class="oNote">같은 영웅 둘을 합치면 보통 한 레벨 위 영웅이 나와요. 운이 좋으면 두세 레벨을 건너뛰어요. 건너뛴 결과는 LV7까지라서 LV5는 두 레벨까지만, LV6 이상은 건너뛰지 않아요(LV8·LV9는 꼭 합성으로). 아래 확률은 LV4 이하 기준이에요.</p>`+oddsRows([["한 레벨 위",pctS(1-j2-j3)],["두 레벨 위",pctS(j2)],["세 레벨 위",pctS(j3)]])}
  if(tab==="recruit"){const RW=RECRUIT_W.map((w,g)=>g>=2?w*Math.pow(2,M("rec_luck")):w),T=RW.reduce((a,b)=>a+b,0);return `<p class="oNote">카드 ${3+M("rec_cards")}장, 카드마다 이 확률로 레벨이 정해져요.</p>`+oddsRows(RW.map((w,g)=>[lvB(g),pctS(w/T)]))}
  if(tab==="forge")return `<p class="oNote">성공하면 한 레벨 위, 실패하면 영웅이 사라지고 바로 끝나요. 한 번 열릴 때 최대 3번까지 진급할 수 있어요.</p>`+oddsRows(FORGE_P.map((p,g)=>[`${lvB(g)} → ${lvB(g+1)}`,pctS(forgeP(g))]));
  if(tab==="effect")return `<p class="oNote">마법 카드 3장이 나오고, 카드마다 등급이 따로 정해져요. 그중 1장을 골라요.</p>`+(()=>{const w=itemTierW(),T=w.reduce((a,b)=>a+b,0);return oddsRows(["브론즈","실버","골드","다이아"].map((n,k)=>[n,pctS(w[k]/T)]))})();
  if(tab==="goldcasino"||tab==="diacasino"){const key=tab==="diacasino"?"dia":"gold",W=k=>k===0?CASINO_TH[key].map((x,d)=>d?x*(1+M("cas_th")):x):k===1?[key==="dia"?.18:.215,...[1,2,3,4,5,6,7,8,9].map(d=>Math.pow(CASINO_HR[key]+M("cas_hr"),d-1))]:[1,1,1,1,1,1,1,1,1,1];
    const pos=["천의 자리","백의 자리","십의 자리","일의 자리"],P=[0,1,2,3].map(k=>{const w=W(k),t=w.reduce((a,b)=>a+b,0);return w.map(x=>x/t)});let h=`<p class="oNote">네 자리 숫자만큼 ${key==="dia"?"다이아":"골드"}를 받아요. 자리마다 숫자 확률:</p><table class="oTab oDig"><tr><th>숫자</th>${pos.map(x=>`<th>${x}</th>`).join("")}</tr>`;
    for(let d=0;d<10;d++)h+=`<tr><th>${d}</th>${P.map(r=>`<td>${pctS(r[d])}</td>`).join("")}</tr>`;h+=`</table><p class="oSub">받는 금액</p>`;const p0=P[0][0],p00=p0*P[1][0];const sum=[["1,000 이상",1-p0],["100 ~ 999",p0-p00],["100 미만",p00]];h+=oddsRows(sum.map(([n,q])=>[n,pctS(q)]));return h}
  if(tab==="lotto"){const P=lotMultP(),ev=Object.entries(P).reduce((a,[m,p])=>a+m*p,0);
    return `<p class="oNote">돌림판 티켓은 처음에 1장, 그 뒤 5웨이브마다 1장 받아요. 티켓 1장으로 1번, 골드를 ${LOT_STEP} 단위로 걸고 돌려요. 바늘이 멈춘 칸의 배율만큼 받아요. 칸 넓이가 곧 확률이에요.</p>`
      +oddsRows(Object.keys(P).map(Number).sort((a,b)=>a-b).map(m=>[m?`<b style="color:${LOT_COL[m]}">${m}배</b>`:"꽝 (0배)",pctS(P[m])]))
      +`<p class="oNote">평균으로는 건 골드의 ${Math.round(ev*100)}%가 돌아와요.</p>`}
  if(tab==="shops")return `<p class="oNote">웨이브가 끝날 때마다 닫힌 상점이 이 확률로 열려요.</p>`+oddsRows(SHOPS.map(o=>[o.name,pctS(shopP(o.id))]));
  if(tab==="boss")return `<p class="oNote">보스 보상·금고 당첨 뒤 2배 뽑기. 성공할 때마다 다음 확률이 절반이 돼요. 실패하면 받지 못해요.</p>`+oddsRows([1,2,3,4,5].map(n=>[`${n}번째 2배`,pctS(Math.pow(.5,n))]));
  return ""}
function showOdds(tab){if(modalUp())return;tab=tab||"summon";
  const ov=shopModal("recruit","확률",`<div class="oTabs">${ODDS_TABS.map(([k,n])=>`<button type="button" class="oT${k===tab?" on":""}" data-k="${k}">${n}</button>`).join("")}</div><div class="oBody">${oddsBody(tab)}</div>`,{cls:"oddsP"});
  const l=ov.querySelector(".later");if(l)l.textContent="닫기";
  ov.querySelectorAll(".oT").forEach(b=>b.onclick=()=>{ov.querySelectorAll(".oT").forEach(x=>x.classList.toggle("on",x===b));ov.querySelector(".oBody").innerHTML=oddsBody(b.dataset.k)})}

/* 12-02 item helpers */
function itemUp(tw){const t=TOWERS[tw.type],g=t.grade+1;let pool=byGrade(g).filter(o=>ROLE[o.uid]===ROLE[t.uid]&&!!o.area===!!t.area);if(!pool.length)pool=byGrade(g);if(!pool.length)return tw;const sl=tw.slot,pd=tw.paid;removeTower(tw);const nw=addTower(sl,pick(pool).i,false);nw.paid=pd;return nw}
function shopP(id){const s=SHOPS.find(q=>q.id===id);return Math.min(SHOP_P_MAX,s.p+M("shop_"+id)+M("shop_all"))}
function openRandomShop(){const c=SHOPS.filter(s=>!S.shops[s.id]);if(!c.length)return;const s=pick(c);S.shops[s.id]=true;S.shopEver=true;if(typeof shopRender==="function")shopRender();if(typeof shopBurst==="function")shopBurst(s.id)}
function itemTierW(){const w=[45,27,18,9];let L=Math.min(w[0]-5,M("ish_luck")*100);w[0]-=L;w[1]+=L*27/54;w[2]+=L*18/54;w[3]+=L*9/54;
  let Gd=Math.min(w[0]+w[1]-10,M("ish_gold")*100),fb=Math.min(w[0]-5,Gd*w[0]/(w[0]+w[1]));w[0]-=fb;w[1]-=Gd-fb;w[2]+=Gd*2/3;w[3]+=Gd/3;return w}
function itemTierRoll(){if(S.diaNext>0){S.diaNext--;return 3}const w=itemTierW(),T=w.reduce((a,b)=>a+b,0);let r=Math.random()*T;for(let k=0;k<4;k++){if(r<w[k])return k;r-=w[k]}return 0}
const forgeP=g=>Math.min(FORGE_P_MAX,(FORGE_P[g]||0)+M("forge_p"));
function sumCost(){return S&&S.freeSum>0?0:Math.round(100*(1-M("sum_cost")))}
/* sell: never 100% of what you paid. A hero you did not pay for counts as worth twice its base sell price */
function sellVal(tw){const t=TOWERS[tw.type],base=SELL[t.grade]||0,paid=tw.paid!=null?tw.paid:base*2;return Math.max(0,Math.min(Math.round(base*(1+M("sell"))),Math.floor(paid*.9)))}

/* 12-10 계열 계약: 고른 계열이 다음 소환 PACT_N번 동안 PACT_W배 비중으로 나온다(레벨·영웅은 그대로 무작위) */
const PACT_N=3,PACT_W=3,PACT_NAME={Melee:"근거리",Shot:"중거리",Sniper:"원거리"},PACT_IC={Melee:"near",Shot:"mid",Sniper:"far"};
function pactSet(r){S.pact={r,n:PACT_N};renderPanels();if(typeof banner==="function"&&!window.AUG_AUTO)banner(`계열 계약 · ${PACT_NAME[r]}`,"#ffd34f")}
function pactAsk(){const ov=shopModal("effect","계열 계약",`<p class="sHint">어느 계열이 더 자주 나오게 할까요?</p><p class="pactSub">다음 소환 ${PACT_N}번 동안 · 레벨과 영웅은 무작위</p><div class="pactPick">${["Melee","Shot","Sniper"].map(r=>`<button type="button" class="pactB" data-r="${r}"><img alt="" src="ui/icons/line_${PACT_IC[r]}_one.webp"><b>${PACT_NAME[r]}</b></button>`).join("")}</div>`,{noBtns:true,cls:"pactP"});
  const x=ov.querySelector(".sX");if(x)x.style.display="none";
  ov.querySelectorAll(".pactB").forEach(b=>b.onclick=()=>{sfx("pick");shopClose();pactSet(b.dataset.r)})}
const pactLabel=()=>S&&S.pact&&S.pact.n>0?` · ${PACT_NAME[S.pact.r]}↑${S.pact.n}`:"";
function pactChip(){const b=document.getElementById(innerWidth<=700&&document.getElementById("navSummon")?"navSummon":"summonBtn");if(!b)return;let c=document.getElementById("pactChip");if(c&&c.parentElement!==b){c.remove();c=null};const on=S&&S.pact&&S.pact.n>0;
  if(!on){if(c)c.remove();return}if(!c){c=document.createElement("b");c.id="pactChip";b.appendChild(c)}c.textContent=`${PACT_NAME[S.pact.r]}↑${S.pact.n}`}
/* 12-10 긴급 이벤트(사용자+GPT 안) — S.emg={k,st,...}, 한 번에 하나만.
   ① 목숨을 잃은 웨이브의 첫 누수 때 EMG_P 확률(판당 1번, S.emgUsed)로 둘 중 하나가 하늘에서 떨어짐:
     · 봉인 계약(seal): 다음 준비 시간에 '도전 수락' → 그 웨이브 끝까지 소환·합성 봉인, 버티면 +EMG_GOLD.
     · 황금 표적(gold): 다음 일반 웨이브 중간에 금화 주머니 적 1마리(체력 ×EMG_GHP·빠름) — 길 절반 깃발 전에 잡으면 +EMG_TGOLD.
   ② 보스 증원(boss): 보스 웨이브 직전 준비 시간에 EMG_BP 확률. 평소대로/2배/3배(보스 2·3마리, 같은 체력, EMG_BGAP 간격) — 다 잡으면 기본 클리어 골드·보석 × 배수. 보상 창은 첫 보스만. */
const EMG_NP=.08,EMG_BLIND=[1.1,1.25,1.4,1.6,1.8],EMG_SHUF=500;/* 12-11 일반 웨이브 준비 시간(6웨이브부터) 8%: 무손실 계약(blind)·운명 뒤섞기(shuffle), 각각 판당 1번 */
const EMG_P=.1,EMG_GOLD=1000,EMG_TGOLD=500,EMG_GHP=6,EMG_GSPD=1.15,EMG_BP=.2,EMG_BGAP=170;
const emgHeld=()=>!!(S&&S.emg&&S.emg.hold);
const emgOn=()=>!!(S&&S.emg&&S.emg.k==="seal"&&S.emg.st==="on");
const fmtN=n=>n.toLocaleString();
function emgBlock(quiet){if(!emgOn())return false;if(!quiet){sfx("gold_short");log("봉인 중이에요. 이번 웨이브를 버티면 풀려요","warn");if(typeof toast==="function")toast("봉인 중 · 소환·합성은 이번 웨이브 뒤에 풀려요")}return true}
function emgNextNormal(i){let w=i+1;while(waveDef(w).boss)w++;return w}
function emgLeak(){{const E=S&&S.emg;if(E&&E.k==="blind"&&E.st==="on"&&E.w===S.wi&&!E.fail){E.fail=1;sfx("gold_short");log("무손실 계약 실패 — 목숨을 잃었어요","warn");if(typeof toast==="function")toast("무손실 계약 실패");renderPanels()}}if(!S||S.emgUsed||S.emg||S.emgLeakW===S.wi)return;S.emgLeakW=S.wi;if(!window.EMG_FORCE&&Math.random()>=EMG_P)return;
  const k=window.EMG_FORCE==="gold"||(window.EMG_FORCE!=="seal"&&Math.random()<.5)?"gold":"seal";S.emgUsed=true;
  S.emg=k==="gold"?{k,st:"on",w:emgNextNormal(S.wi),hold:1}:{k,st:"offer",hold:1};
  sfx("boss");log(k==="gold"?"긴급 도전! 황금 표적이 예고됐어요":"긴급 도전! 하늘에서 계약서가 떨어졌어요","hi");emgRender(true)}
function emgBossBase(i){const ore=Math.round(((i===9||i===19)?450:250)*(1+M("wave_gold_pct")))+M("wave_gold"),gem=(i+1)%10===0?300:100;return{ore,gem}}
function emgPrep(){if(S&&S.emg&&S.emg.k==="seal"&&S.emg.st==="offer"){S.emg.hold=1;emgRender(true);return}if(!S||S.emg)return;const d=waveDef(S.wi);if(!d.boss){emgPrepNormal();return}if(!window.EMG_FORCE_BOSS&&Math.random()>=EMG_BP)return;
  S.emg={k:"boss",st:"offer",w:S.wi,hold:1};sfx("boss");log("긴급 미션! 보스 증원 계약이 떨어졌어요","hi");emgRender(true)}
function emgWaveStart(){const E=S.emg;if(!E)return;
  if(E.st==="offer"){S.emg=null;log(E.k==="boss"?"보스 증원 없이 평소대로 싸워요":"긴급 도전 계약서가 사라졌어요");emgRender();return}
  if(E.k==="boss"&&E.w===S.wi){S.spawnLeft=E.n;E.sp=0;E.killed=0}
  if(E.k==="gold"&&E.w===S.wi)E.out=0;
  if(E.k==="blind"&&E.w===S.wi){E.rev=1;if(typeof banner==="function")banner(`난이도 ×${E.mult}!`,E.mult>=1.6?"var(--life)":"#ffd34f");log(`무손실 계약: 이번 웨이브 적 체력 ×${E.mult}`,"hi");renderPanels()}}
const emgHpK=()=>{const E=S&&S.emg;return E&&E.k==="blind"&&E.st==="on"&&E.w===S.wi?E.mult:1};
const emgBlindPay=E=>Math.round(500*E.mult/50)*50;
function emgPrepNormal(){if(S.wi<5)return;S.emgDone=S.emgDone||{};const ks=["blind","shuffle"].filter(k=>!S.emgDone[k]&&(k!=="shuffle"||S.towers.filter(t=>!t.lock).length>=4));const f=window.EMG_FORCE_N;if(f&&ks.includes(f)){}else if(!ks.length||Math.random()>=EMG_NP)return;const k=f&&ks.includes(f)?f:pick(ks);S.emgDone[k]=1;
  S.emg={k,st:"offer",w:S.wi,hold:1};sfx("boss");log(k==="blind"?"긴급 미션! 무손실 계약서가 떨어졌어요":"긴급 미션! 운명 뒤섞기 계약서가 떨어졌어요","hi");emgRender(true)}
/* 운명 뒤섞기: 고정 안 한 영웅 모두 같은 레벨의 무작위 영웅으로 (농축 ★ 유지), 그다음 자동 배치 */
function emgShuffle(){let n=0;for(const tw of S.towers){if(tw.lock)continue;const t=TOWERS[tw.type],L=byGrade(t.grade);if(!L.length)continue;const ty=pick(L).i;tw.type=ty;tw.target=null;tw.cool=0;n++;if(typeof heroFx==="function")heroFx(TOWERS[ty].uid);S.fx.push({k:"pop",x:tw.x,y:tw.y,r:44,c:"#c77dff",life:22,max:22})}
  S.ore+=EMG_SHUF;applyAuras();sfx("merge");if(typeof banner==="function")banner(`뒤섞기 +${EMG_SHUF}G`,"#c77dff");log(`운명 뒤섞기! 영웅 ${n}명이 같은 레벨 다른 영웅으로 바뀌었어요 · 골드 +${EMG_SHUF}`,"good");S.emg=null;emgRender(false,true);if(typeof autoArrange==="function")autoArrange();renderPanels()}
function emgSpawned(def){const E=S.emg;if(!E||E.st!=="on"||E.w!==S.wi)return;
  if(E.k==="boss"){const m=S.mons[S.mons.length-1];if(m&&m.def.boss){if(E.sp++>0){m.reinf=1;if(typeof banner==="function")banner(`증원 보스 ${E.sp}/${E.n} 등장!`,"var(--life)");sfx("boss")}S.spawnT=EMG_BGAP}renderPanels()}
  if(E.k==="gold"&&!E.out&&S.spawnLeft===15){spawn(def,waveHP(S.wi,def)*EMG_GHP,"wave");const m=S.mons[S.mons.length-1];m.gold=1;m.spd*=EMG_GSPD;E.out=1;
    if(typeof banner==="function")banner("황금 표적 등장!","#ffd34f");sfx("boss");renderPanels()}}
function emgTick(){const E=S.emg;if(!E||E.k!=="gold"||!E.out)return;for(const m of S.mons)if(m.gold&&!m.dead&&m.d>=PATHLEN/2){m.gold=0;S.emg=null;sfx("gold_short");log("황금 표적이 깃발을 지나갔어요. 이번엔 놓쳤어요","warn");if(typeof toast==="function")toast("황금 표적을 놓쳤어요");emgRender();return}}
function emgGoldKill(m){m.gold=0;if(!S.emg||S.emg.k!=="gold")return;S.emg=null;S.ore+=EMG_TGOLD;sfx("victory");
  for(let q=0;q<10;q++)S.fx.push({k:"pop",x:m.x+(Math.random()-.5)*WT,y:m.y+(Math.random()-.5)*WT,r:WT*.25,c:"#ffd34f",life:14+q,max:14+q});
  S.fx.push({k:"txt",t:`+${EMG_TGOLD}`,x:m.x,y:m.y-WT*.6,c:"#ffd34f",sc:"#5a3a00",big:true,life:40,max:40});
  if(typeof banner==="function")banner(`표적 처치 +${EMG_TGOLD}G`,"#ffd34f");log(`황금 표적 처치! 골드 +${EMG_TGOLD}`,"good");emgRender(false,true)}
/* 보스 증원 중엔 보상 창·보스 아이템을 마지막 보스가 끝날 때 한 번만: 남은 보스가 있으면 true(미룸). 마지막이 새면 그때까지 한 마리라도 잡았으면 보상 */
const emgBossLeft=m=>S.spawnLeft>0||S.mons.some(x=>x!==m&&!x.dead&&x.def.boss);
function emgBossKill(m){const E=S.emg;if(!E||E.k!=="boss"||E.st!=="on"||E.w!==S.wi)return false;E.killed=(E.killed||0)+1;renderPanels();if(E.rw||emgBossLeft(m))return true;E.rw=1;return false}
function emgBossLeak(m){const E=S.emg;if(!E||E.k!=="boss"||E.st!=="on"||E.w!==S.wi||E.rw||S.over)return;if(emgBossLeft(m))return;E.rw=1;if((E.killed||0)>0)bossTail(m)}
function emgWaveEnd(i){const E=S.emg;if(!E||E.st!=="on"||E.w!==i)return;
  if(E.k==="seal"){S.emg=null;S.ore+=EMG_GOLD;sfx("victory");if(typeof banner==="function")banner(`도전 성공 +${fmtN(EMG_GOLD)}G`,"#ffd34f");log(`긴급 도전 성공! 골드 +${EMG_GOLD}, 소환·합성 봉인이 풀렸어요`,"good");emgRender(false,true);return}
  if(E.k==="boss"){S.emg=null;if((E.killed||0)>=E.n){const b=emgBossBase(i),g=b.ore*(E.n-1),d=b.gem*(E.n-1);S.ore+=g;S.gas+=d;sfx("victory");if(typeof banner==="function")banner(`증원 격파 +${fmtN(g)}G`,"#ffd34f");log(`보스 증원 ${E.n}마리 모두 처치! 골드 +${g} · 보석 +${d}`,"good");emgRender(false,true)}else{log(`보스 증원 실패 (${E.killed||0}/${E.n} 처치)`,"warn");emgRender()}return}
  if(E.k==="gold"){S.emg=null;emgRender()}
  if(E.k==="blind"){S.emg=null;if(!E.fail){const g=emgBlindPay(E);S.ore+=g;sfx("victory");if(typeof banner==="function")banner(`무손실 성공 +${fmtN(g)}G`,"#ffd34f");log(`무손실 계약 성공! (체력 ×${E.mult}) 골드 +${g}`,"good");emgRender(false,true)}else emgRender()}}
function emgAccept(n){const E=S&&S.emg;if(!E)return;if(n===-1){E.hold=0;emgRender();return}if(E.st!=="offer"||S.phase!=="prep")return;
  if(E.k==="seal"&&n===0){S.emg=null;log("긴급 도전을 넘겼어요");emgRender();return}
  if((E.k==="blind"||E.k==="shuffle")&&n===0){S.emg=null;log("계약을 넘겼어요");emgRender();return}
  if(E.k==="shuffle"){emgShuffle();return}
  if(E.k==="blind"){S.emg={k:"blind",st:"on",w:S.wi,mult:pick(EMG_BLIND)};sfx("pick");log(`무손실 계약 수락! WAVE ${S.wi+1} 난이도는 시작할 때 공개`,"hi")}
  if(E.k==="seal"){S.emg={k:"seal",st:"on",w:S.wi};sfx("pick");log(`도전 수락! WAVE ${S.wi+1} 끝까지 소환·합성 봉인`,"hi")}
  else if(E.k==="boss"){if(!(n>1)){S.emg=null;log("평소대로 보스 1마리와 싸워요");emgRender();return}S.emg={k:"boss",st:"on",w:S.wi,n};sfx("pick");log(`보스 증원 ${n}배 도전! 보스 ${n}마리가 와요`,"hi")}
  renderPanels()}
function emgDraw(c,time){const E=S.emg;if(!E||E.k!=="gold"||E.st!=="on"||S.wi>E.w)return;
  const p=pathAt(PATHLEN/2),x=p[0]*K,y=p[1]*K;const fi=emgImg("gold_flag");if(fi)bb(c,x,y,()=>{const z=TS*2.1*256/152,sw=1+Math.sin(time*.2)*.03;c.save();c.beginPath();c.ellipse(x,y,TS*.25,TS*.1,0,0,7);c.fillStyle="rgba(90,58,0,.35)";c.fill();c.translate(x,y);c.scale(sw,1);c.drawImage(fi,-z*128/256,-z*232/256,z,z);c.restore()});else bb(c,x,y,()=>{const h=TS*2.1,w=TS*1.05,wv=Math.sin(time*.2)*TS*.06;c.save();c.lineWidth=TS*.09;c.strokeStyle="#5a3a00";c.beginPath();c.moveTo(x,y);c.lineTo(x,y-h);c.stroke();
    c.beginPath();c.moveTo(x,y-h);c.quadraticCurveTo(x+w*.5,y-h+wv,x+w,y-h+TS*.2+wv);c.lineTo(x,y-h+TS*.45);c.closePath();c.fillStyle="#ffcf2e";c.fill();c.lineWidth=TS*.05;c.stroke();
    c.beginPath();c.ellipse(x,y,TS*.25,TS*.1,0,0,7);c.fillStyle="rgba(90,58,0,.35)";c.fill();c.restore()});
  for(const m of S.mons)if(m.gold&&!m.dead)bb(c,m.x*K,m.y*K,()=>{const r=monR(m)*K*1.5,pz=.6+.4*Math.sin(time*.3),ri=emgImg("gold_ring"),bi=emgImg("gold_bag_mark");
    if(ri&&bi){const rw=Math.max(r*3,TS*1.3);c.save();c.globalCompositeOperation="lighter";c.globalAlpha=.35*pz;c.fillStyle="#ffcf2e";c.beginPath();c.arc(m.x*K,m.y*K,r,0,7);c.fill();c.restore();c.save();c.globalAlpha=.8+.2*pz;c.drawImage(ri,m.x*K-rw/2,m.y*K+r*.35-rw/2,rw,rw);c.restore();const bz=TS*.9*(1+.06*pz);c.drawImage(bi,m.x*K-bz/2,m.y*K-r*1.25-bz/2,bz,bz);return}c.save();c.globalCompositeOperation="lighter";c.globalAlpha=.5*pz;c.fillStyle="#ffcf2e";c.beginPath();c.arc(m.x*K,m.y*K,r,0,7);c.fill();c.restore();
    const bx=m.x*K,by=m.y*K-r*1.25,br=TS*.28;c.save();c.beginPath();c.arc(bx,by,br,0,7);c.fillStyle="#ffcf2e";c.fill();c.lineWidth=TS*.06;c.strokeStyle="#5a3a00";c.stroke();c.font=`900 ${TS*.34}px "Pretendard Variable",sans-serif`;c.textAlign="center";c.textBaseline="middle";c.fillStyle="#5a3a00";c.fillText("$",bx,by+TS*.02);c.restore()})}
function emgCardHTML(E){const prep=S.phase==="prep",on=E.st==="on";
  if(E.k==="seal")return on?`<b class="emgT">봉인 계약 · 진행 중</b><span class="emgD">WAVE ${E.w+1} 끝까지 버티면 <em>+${fmtN(EMG_GOLD)}G</em></span>`
    :`<b class="emgT">긴급 도전 · 봉인 계약</b><span class="emgD">소환·합성을 봉인하고<br>다음 웨이브를 버티세요</span><span class="emgR">성공 보상 <em>${fmtN(EMG_GOLD)}골드</em></span>${prep?`<div class="emgBtns"><button type="button" class="emgGo alt" data-n="0">넘기기</button><button type="button" class="emgGo" data-n="1">도전 수락</button></div>`:`<span class="emgW">준비 시간에 수락할 수 있어요</span>${E.hold?`<div class="emgBtns"><button type="button" class="emgGo" data-n="-1">확인</button></div>`:""}`}`;
  if(E.k==="gold")return E.out&&E.w===S.wi?`<b class="emgT">황금 표적 등장!</b><span class="emgD">깃발을 지나기 전에 잡으면 <em>+${EMG_TGOLD}G</em></span>`
    :`<b class="emgT">긴급 도전 · 황금 표적</b><span class="emgD">WAVE ${E.w+1} 중간에 금화 주머니 적이 나와요.<br>길 가운데 깃발 전에 잡으세요</span><span class="emgR">성공 보상 <em>${EMG_TGOLD}골드</em></span>${E.hold?`<div class="emgBtns"><button type="button" class="emgGo" data-n="-1">확인</button></div>`:""}`;
  const two=(y)=>`<div class="emgBtns"><button type="button" class="emgGo alt" data-n="0">넘기기</button><button type="button" class="emgGo" data-n="1">${y}</button></div>`;
  if(E.k==="blind")return on?`<b class="emgT">무손실 계약 · ${E.rev?"체력 ×"+E.mult:"진행 중"}</b><span class="emgD">${E.fail?"목숨을 잃어서 실패했어요":E.rev?`목숨을 하나도 안 잃으면 <em>+${fmtN(emgBlindPay(E))}G</em>`:"난이도는 웨이브가 시작될 때 공개"}</span>`
    :`<b class="emgT">긴급 미션 · 무손실 계약</b><span class="emgD">다음 웨이브 적 체력이 <em>×1.1~1.8</em> 중 무작위(시작할 때 공개).<br>목숨을 하나도 안 잃으면 성공!</span><span class="emgR">성공 보상 <em>${fmtN(emgBlindPay({mult:EMG_BLIND[0]}))}~${fmtN(emgBlindPay({mult:EMG_BLIND[EMG_BLIND.length-1]}))}골드</em></span>${two("계약 수락")}`;
  if(E.k==="shuffle")return `<b class="emgT">긴급 미션 · 운명 뒤섞기</b><span class="emgD">고정 안 한 영웅 모두를<br>같은 레벨의 다른 영웅으로 바꿔요</span><span class="emgR">수락 보상 <em>${fmtN(EMG_SHUF)}골드</em></span>${two("뒤섞기")}`;
  if(on)return `<b class="emgT">보스 증원 · ${E.n}배 도전</b><span class="emgD">보스 등장 <em>${E.sp||0}/${E.n}</em> · 처치 <em>${E.killed||0}/${E.n}</em></span>`;
  const b=emgBossBase(E.w),pen=Math.max(3,10-M("boss_leak")),die=Math.ceil(S.life/pen),row=n=>`<button type="button" class="emgGo${n>1?"":" alt"}" data-n="${n}"><b>${n>1?n+"배 도전":"평소대로"}</b><small>${fmtN(b.ore*n)}G · 보석 ${fmtN(b.gem*n)}</small></button>`;
  return `<b class="emgT">긴급 미션 · 보스 증원</b><span class="emgD">보스를 2·3마리로 늘려요.<br>다 잡으면 클리어 보상도 배로!</span><div class="emgBtns col">${row(1)}${row(2)}${row(3)}</div><span class="emgW">보스 1마리 놓칠 때마다 목숨 −${pen}<br>지금 목숨으로는 ${die}마리 놓치면 패배</span>`}
/* 터지는 효과: 봉인 성공은 도장 깨짐, 나머지는 금화 (카드의 도장 자리) */
function emgFx(c){const sl=c.querySelector(".emgSl"),r=(sl||c).getBoundingClientRect(),f=document.createElement("i");f.className="emgFx"+(c.dataset.k==="seal"?" seal":"");f.style.left=(r.left+r.width/2)+"px";f.style.top=(r.top+r.height/2)+"px";document.body.appendChild(f);setTimeout(()=>f.remove(),700)}
const EMG_IMG={};for(const k of["gold_flag","gold_bag_mark","gold_ring"]){const i=new Image();i.src="ui/emg/"+k+".webp";EMG_IMG[k]=i}
const emgImg=k=>{const i=EMG_IMG[k];return i&&i.complete&&i.naturalWidth?i:null};
function emgRender(drop,burst){let c=document.getElementById("emgCard");const E=S&&S.emg;
  document.body.classList.toggle("emgSeal",emgOn());if(emgOn())for(const id of["navSummon","summonBtn"]){const q=document.getElementById(id),sm=q&&q.querySelector("small");if(sm)sm.textContent="봉인 중"}
  if(!E||!running){document.body.classList.remove("emgHold");if(c){if(burst){emgFx(c);c.classList.add("boom");c.id="";setTimeout(()=>c.remove(),600)}else c.remove()}return}
  if(!c){c=document.createElement("div");c.id="emgCard";c.className="emgCard";document.body.appendChild(c);c.addEventListener("click",e=>{const g=e.target.closest(".emgGo");if(g)emgAccept(+g.dataset.n)})}
  if(drop){c.classList.remove("fall","mini");void c.offsetWidth;c.classList.add("fall");}
  const mini=E.k==="gold"&&!E.hold;document.body.classList.toggle("emgHold",!!E.hold);c.classList.toggle("mini",mini);
  const vp=document.getElementById("vp");if(vp){const r=vp.getBoundingClientRect();c.style.left=(r.left+r.width/2)+"px";c.style.top=(mini?r.top+32:r.bottom-8)+"px"}
  const h=emgCardHTML(E);if(c.dataset.h!==h){c.dataset.h=h;c.innerHTML=`<i class="emgSl ${E.k}" aria-hidden="true"></i>`+h}
  c.classList.toggle("on",E.st==="on");c.dataset.k=E.k}
{const _rp=renderPanels;renderPanels=function(){const r=_rp.apply(this,arguments);try{emgRender()}catch(e){}return r}}
/* 12-11 심의: 뽑기 창마다 '확률 보기' — 창 위에 그 확률표를 띄움 */
function oddsLink(tab){return `<button type="button" class="oLink" data-ot="${tab}">확률 보기</button>`}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".oLink");if(!b)return;e.stopPropagation();let d=$("oPop");if(!d){d=document.createElement("div");d.id="oPop";document.body.append(d)}
  const nm=(ODDS_TABS.find(t=>t[0]===b.dataset.ot)||[0,"확률"])[1];d.innerHTML=`<div class="oPopP"><b class="oPopH">${nm} 확률</b><div class="oBody">${oddsBody(b.dataset.ot)}</div><button type="button" class="sBtn later oPopX">닫기</button></div>`;d.hidden=false;
  d.querySelector(".oPopX").onclick=()=>{d.hidden=true};d.onclick=ev=>{if(ev.target===d)d.hidden=true}},true);
