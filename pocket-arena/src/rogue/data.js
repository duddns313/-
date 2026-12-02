/* ============================================================
   포켓몬 로드 (로그라이크) 데이터 — 주인공은 포켓몬 한 마리, 카드는 그 포켓몬의 "기술"
   기술 카드: {id, name, type, cost, kind:'atk'|'def'|'skill'|'power', r:'C'|'U'|'R', target:'foe'|'all'|'self', fx:[...], up:{...강화 시 바뀌는 값}, exhaust}
   효과(fx): dmg n(hits) · block n · draw n · energy n · heal n · foe:{weak,vuln,poison,burn} · self:{atk,def,...}
             blockToDmg(막기만큼 피해) · poisonX(독 배로) · lifesteal(준 피해만큼 회복)
   상태: 공격↑(atk) 피해 +n · 방어↑(def) 막기 +n · 공격↓(weak) 주는 피해 ×0.75 · 방어↓(vuln) 받는 피해 ×1.5
         독(poison) 내 턴 시작에 n 피해 후 1 줄어듦 · 화상(burn) 턴 끝에 2 피해, n턴 · 씨뿌리기(seed) 턴 끝에 n 빨아들임
   ============================================================ */
const RG_CARDS=[
  // ---- 노말 (모두 배울 수 있음)
  {id:'tackle',name:'몸통박치기',type:'노말',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmg',n:6}],up:{fx:[{k:'dmg',n:9}]}},
  {id:'curl',name:'웅크리기',type:'노말',cost:1,kind:'def',r:'S',target:'self',fx:[{k:'block',n:5}],up:{fx:[{k:'block',n:8}]}},
  {id:'quickatk',name:'전광석화',type:'노말',cost:0,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:4},{k:'draw',n:1}],up:{fx:[{k:'dmg',n:6},{k:'draw',n:1}]}},
  {id:'growl',name:'울음소리',type:'노말',cost:1,kind:'skill',r:'C',target:'all',fx:[{k:'foe',weak:2}],up:{fx:[{k:'foe',weak:3}],cost:0}},
  {id:'leer',name:'째려보기',type:'노말',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'foe',vuln:2},{k:'draw',n:1}],up:{fx:[{k:'foe',vuln:3},{k:'draw',n:1}]}},
  {id:'doubleedge',name:'이판사판태클',type:'노말',cost:2,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:16},{k:'recoil',n:3}],up:{fx:[{k:'dmg',n:21},{k:'recoil',n:3}]}},
  {id:'protect',name:'방어',type:'노말',cost:2,kind:'def',r:'U',target:'self',fx:[{k:'block',n:14}],up:{fx:[{k:'block',n:19}]}},
  {id:'swordsdance',name:'칼춤',type:'노말',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',atk:2}],up:{fx:[{k:'self',atk:3}]}},
  {id:'harden',name:'단단해지기',type:'노말',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',def:2}],up:{fx:[{k:'self',def:3}]}},
  {id:'bodyslam',name:'누르기',type:'노말',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'blockToDmg'}],up:{cost:0}},
  {id:'recover',name:'HP회복',type:'노말',cost:2,kind:'skill',r:'R',target:'self',exhaust:true,fx:[{k:'heal',n:12}],up:{fx:[{k:'heal',n:18}]}},
  {id:'hyperbeam',name:'파괴광선',type:'노말',cost:3,kind:'atk',r:'R',target:'foe',fx:[{k:'dmg',n:30},{k:'tired'}],up:{fx:[{k:'dmg',n:38},{k:'tired'}]}},
  {id:'focus',name:'기합모으기',type:'노말',cost:1,kind:'skill',r:'U',target:'self',fx:[{k:'energyNext',n:2}],up:{cost:0}},
  {id:'swift',name:'스피드스타',type:'노말',cost:1,kind:'atk',r:'C',target:'all',fx:[{k:'dmg',n:5}],up:{fx:[{k:'dmg',n:8}]}},
  // ---- 불꽃 (파이리 · 열기): 화상 퍼뜨리기 / 열기 폭발 / 맹화
  {id:'ember',name:'불꽃세례',type:'불꽃',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmg',n:5},{k:'foe',burn:2}],up:{fx:[{k:'dmg',n:7},{k:'foe',burn:3}]}},
  {id:'flarecharge',name:'불씨 모으기',type:'불꽃',cost:0,kind:'skill',r:'S',target:'self',fx:[{k:'heat',n:2},{k:'block',n:3}],up:{fx:[{k:'heat',n:3},{k:'block',n:4}]}},
  {id:'flamewheel',name:'화염자동차',type:'불꽃',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:7},{k:'block',n:3}],up:{fx:[{k:'dmg',n:9},{k:'block',n:5}]}},
  {id:'willowisp',name:'도깨비불',type:'불꽃',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'foe',burn:4},{k:'foe',weak:1}],up:{fx:[{k:'foe',burn:6},{k:'foe',weak:1}]}},
  {id:'firespin',name:'회오리불꽃',type:'불꽃',cost:1,kind:'skill',r:'C',target:'all',fx:[{k:'foe',burn:3}],up:{fx:[{k:'foe',burn:4}]}},
  {id:'firefang',name:'불꽃엄니',type:'불꽃',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmgBurn',n:6,bonus:5}],up:{fx:[{k:'dmgBurn',n:8,bonus:6}]}},
  {id:'smokescreen',name:'연막',type:'노말',cost:0,kind:'skill',r:'C',target:'all',fx:[{k:'foe',weak:1}],up:{fx:[{k:'foe',weak:2}]}},
  {id:'flamethrower',name:'화염방사',type:'불꽃',cost:2,kind:'atk',r:'U',target:'foe',fx:[{k:'dmg',n:13},{k:'foe',burn:2}],up:{fx:[{k:'dmg',n:17},{k:'foe',burn:3}]}},
  {id:'heatwave',name:'열풍',type:'불꽃',cost:2,kind:'atk',r:'U',target:'all',fx:[{k:'dmg',n:8},{k:'foe',burn:2}],up:{fx:[{k:'dmg',n:11},{k:'foe',burn:2}]}},
  {id:'sunnyday',name:'쾌청',type:'불꽃',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',sun:1}],up:{cost:0}},
  {id:'overheat',name:'오버히트',type:'불꽃',cost:2,kind:'atk',r:'R',target:'foe',fx:[{k:'heatBlast',n:6,per:3}],up:{fx:[{k:'heatBlast',n:8,per:4}]}},
  {id:'inferno',name:'연옥',type:'불꽃',cost:2,kind:'skill',r:'R',target:'all',exhaust:true,fx:[{k:'burnX',n:2}],up:{cost:1}},
  {id:'blazeup',name:'맹화 각성',type:'불꽃',cost:1,kind:'power',r:'R',target:'self',fx:[{k:'blazeUp'},{k:'self',atk:1}],up:{fx:[{k:'blazeUp'},{k:'self',atk:2}]}},
  {id:'flareblitz',name:'플레어드라이브',type:'불꽃',cost:2,kind:'atk',r:'U',target:'foe',fx:[{k:'dmg',n:18},{k:'recoil',n:5}],up:{fx:[{k:'dmg',n:24},{k:'recoil',n:5}]}},
  // ---- 물 (꼬부기 · 자세): 철벽 껍질 / 자세 전환 / 물살 연타
  {id:'watergun',name:'물대포',type:'물',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmg',n:7}],up:{fx:[{k:'dmg',n:10}]}},
  {id:'withdraw',name:'껍질에숨기',type:'물',cost:1,kind:'def',r:'S',target:'self',fx:[{k:'block',n:6},{k:'stance',s:'shell'}],up:{fx:[{k:'block',n:9},{k:'stance',s:'shell'}]}},
  {id:'surgestance',name:'물살 가르기',type:'물',cost:1,kind:'skill',r:'S',target:'self',fx:[{k:'stance',s:'surge'},{k:'draw',n:1}],up:{cost:0}},
  {id:'bubble',name:'거품',type:'물',cost:1,kind:'atk',r:'C',target:'all',fx:[{k:'dmg',n:4},{k:'foe',weak:1}],up:{fx:[{k:'dmg',n:6},{k:'foe',weak:1}]}},
  {id:'aquajet',name:'아쿠아제트',type:'물',cost:0,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:3},{k:'draw',n:1}],up:{fx:[{k:'dmg',n:5},{k:'draw',n:1}]}},
  {id:'watershuriken',name:'물수리검',type:'물',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:2,hits:4}],up:{fx:[{k:'dmg',n:3,hits:4}]}},
  {id:'riptide',name:'소용돌이',type:'물',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmgStance',n:6,shellBlock:6}],up:{fx:[{k:'dmgStance',n:8,shellBlock:8}]}},
  {id:'rapidspin',name:'고속스핀',type:'노말',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:3,hits:2},{k:'cleanse'}],up:{fx:[{k:'dmg',n:4,hits:2},{k:'cleanse'}]}},
  {id:'aquaring',name:'아쿠아링',type:'물',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',regen:2}],up:{fx:[{k:'self',regen:3}]}},
  {id:'shellmaster',name:'껍질 달인',type:'물',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',switchBlock:5}],up:{fx:[{k:'self',switchBlock:7}]}},
  {id:'surf',name:'파도타기',type:'물',cost:2,kind:'atk',r:'U',target:'all',fx:[{k:'dmg',n:10}],up:{fx:[{k:'dmg',n:14}]}},
  {id:'irondefense',name:'철벽',type:'강철',cost:2,kind:'def',r:'U',target:'self',fx:[{k:'block',n:12},{k:'stance',s:'shell'}],up:{fx:[{k:'block',n:16},{k:'stance',s:'shell'}]}},
  {id:'wavecrash',name:'웨이브태클',type:'물',cost:1,kind:'power',r:'R',target:'self',fx:[{k:'self',switchDmg:6}],up:{fx:[{k:'self',switchDmg:9}]}},
  {id:'hydropump',name:'하이드로펌프',type:'물',cost:3,kind:'atk',r:'R',target:'foe',fx:[{k:'dmg',n:26}],up:{fx:[{k:'dmg',n:34}]}},
  {id:'shellsmash',name:'껍질깨기',type:'노말',cost:1,kind:'power',r:'R',target:'self',fx:[{k:'self',atk:3,def:-2},{k:'stance',s:'surge'}],up:{fx:[{k:'self',atk:4,def:-1},{k:'stance',s:'surge'}]}},
  // ---- 풀 (이상해씨 · 씨앗 정원): 독 정원 / 생명 정원 / 가시·개화
  {id:'vinewhip',name:'덩굴채찍',type:'풀',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmg',n:3,hits:2}],up:{fx:[{k:'dmg',n:4,hits:2}]}},
  {id:'plantpoison',name:'독씨앗 심기',type:'독',cost:1,kind:'skill',r:'S',target:'self',fx:[{k:'plant',s:'poison'},{k:'block',n:3}],up:{fx:[{k:'plant',s:'poison'},{k:'block',n:6}]}},
  {id:'plantthorn',name:'가시씨앗 심기',type:'풀',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'plant',s:'thorn'},{k:'dmg',n:4}],up:{fx:[{k:'plant',s:'thorn'},{k:'dmg',n:7}]}},
  {id:'plantlife',name:'생명씨앗 심기',type:'풀',cost:1,kind:'skill',r:'C',target:'self',fx:[{k:'plant',s:'life'},{k:'draw',n:1}],up:{fx:[{k:'plant',s:'life'},{k:'draw',n:2}]}},
  {id:'leechseed',name:'씨뿌리기',type:'풀',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'foe',seed:3}],up:{fx:[{k:'foe',seed:4}]}},
  {id:'razorleaf',name:'잎날가르기',type:'풀',cost:1,kind:'atk',r:'C',target:'all',fx:[{k:'dmg',n:5}],up:{fx:[{k:'dmg',n:8}]}},
  {id:'poisonpowder',name:'독가루',type:'독',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'foe',poison:5}],up:{fx:[{k:'foe',poison:7}]}},
  {id:'megadrain',name:'메가드레인',type:'풀',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:6},{k:'lifesteal'}],up:{fx:[{k:'dmg',n:9},{k:'lifesteal'}]}},
  {id:'bloom',name:'개화',type:'풀',cost:1,kind:'skill',r:'U',target:'self',fx:[{k:'bloom'}],up:{cost:0}},
  {id:'pot',name:'화분 늘리기',type:'풀',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'slots',n:1}],up:{cost:0}},
  {id:'sleeppowder',name:'수면가루',type:'풀',cost:1,kind:'skill',r:'U',target:'foe',exhaust:true,fx:[{k:'foe',sleep:1}],up:{exhaust:false}},
  {id:'toxic',name:'맹독',type:'독',cost:1,kind:'skill',r:'U',target:'foe',fx:[{k:'poisonX',n:2}],up:{cost:0}},
  {id:'synthesis',name:'광합성',type:'풀',cost:1,kind:'skill',r:'U',target:'self',exhaust:true,fx:[{k:'plant',s:'life'},{k:'plant',s:'life'},{k:'heal',n:4}],up:{fx:[{k:'plant',s:'life'},{k:'plant',s:'life'},{k:'heal',n:8}]}},
  {id:'seedbomb',name:'씨폭탄',type:'풀',cost:2,kind:'atk',r:'R',target:'foe',fx:[{k:'dmgPerSeed',n:6}],up:{fx:[{k:'dmgPerSeed',n:8}]}},
  {id:'solarbeam',name:'솔라빔',type:'풀',cost:2,kind:'atk',r:'R',target:'foe',fx:[{k:'dmg',n:22}],up:{fx:[{k:'dmg',n:30}]}},
  {id:'growth',name:'성장',type:'노말',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',atk:1,def:1}],up:{fx:[{k:'self',atk:2,def:1}]}},
];
const RG_CARD=Object.fromEntries(RG_CARDS.map(c=>[c.id,c]));
/* 시작 포켓몬: 체력 · 시작 덱 · 배울 수 있는 기술(보상 후보) — 자기 타입 기술 + 노말 기술 */
const RG_STARTERS=[
  {id:'charmander',dex:4,name:'파이리',type:'불꽃',hp:75,gimmick:'heat',deck:['tackle','tackle','tackle','tackle','curl','curl','curl','curl','ember','flarecharge'],
   gimText:'🔥 열기: 불꽃 기술을 쓸 때마다 +1(최대 10), 5 이상이면 불꽃 피해 +2, 턴이 끝나면 1 식어요. 꼬리불 특성 맹화: 체력이 ⅓ 이하면 불꽃 기술 ×1.5.',
   paths:['화상 퍼뜨리기 — 도깨비불·회오리불꽃·불꽃엄니·연옥','열기 폭발 — 불씨 모으기·쾌청·오버히트','맹화 — 플레어드라이브·맹화 각성(체력을 내주고 강해짐)'],
   evo:[{dex:5,name:'리자드',hp:12},{dex:6,name:'리자몽',hp:15}],learn:['flamewheel','willowisp','firespin','firefang','flamethrower','heatwave','sunnyday','overheat','inferno','blazeup','flareblitz','smokescreen']},
  {id:'squirtle',dex:7,name:'꼬부기',type:'물',hp:76,gimmick:'stance',deck:['tackle','tackle','tackle','tackle','curl','curl','curl','withdraw','watergun','surgestance'],
   gimText:'🐢 껍질 자세: 받는 피해 ×0.5 · 주는 피해 ×0.6 · 막기가 다음 턴까지 남아요. 🌊 물살 자세: 주는 피해 ×1.5 · 받는 피해 ×1.25. 상대의 다음 행동을 보고 바꿔요.',
   paths:['철벽 껍질 — 껍질에숨기·철벽·소용돌이(껍질이면 막기)','자세 전환 — 껍질 달인·웨이브태클(바꿀 때마다 막기/피해)','물살 연타 — 물살 가르기·물수리검·아쿠아제트·껍질깨기'],
   evo:[{dex:8,name:'어니부기',hp:12},{dex:9,name:'거북왕',hp:15}],learn:['bubble','aquajet','watershuriken','riptide','rapidspin','aquaring','shellmaster','surf','irondefense','wavecrash','hydropump','shellsmash']},
  {id:'bulbasaur',dex:1,name:'이상해씨',type:'풀',hp:80,gimmick:'garden',deck:['tackle','tackle','tackle','tackle','curl','curl','curl','vinewhip','plantpoison','plantthorn'],
   gimText:'🌱 씨앗 정원(화분 3칸): 씨앗을 심으면 내 턴이 끝날 때마다 효과. 칸이 다 찼는데 또 심으면 가장 오래된 씨앗이 개화(큰 효과). ☠️독씨앗 · 💚생명씨앗 · 🌵가시씨앗.',
   paths:['독 정원 — 독씨앗·독가루·맹독','생명 정원 — 생명씨앗·광합성·메가드레인','가시·개화 — 가시씨앗·개화·화분 늘리기·씨폭탄'],
   evo:[{dex:2,name:'이상해풀',hp:12},{dex:3,name:'이상해꽃',hp:15}],learn:['plantlife','leechseed','razorleaf','poisonpowder','megadrain','bloom','pot','sleeppowder','toxic','synthesis','seedbomb','solarbeam','growth']},
];
const RG_NORMAL=['quickatk','growl','leer','doubleedge','protect','swordsdance','harden','bodyslam','recover','hyperbeam','focus','swift'];
/* 방해 카드: 적이 내 덱에 섞어 넣는다(전투 동안만). 손에서 쓸 수 없고 자리만 차지한다 */
RG_CARDS.push(
  {id:'confusion',name:'혼란',type:'노말',cost:0,kind:'status',r:'X',target:'self',unplayable:true,ethereal:true,fx:[],text:'쓸 수 없음 · 턴이 끝나면 사라짐'},
  {id:'drowsy',name:'졸음',type:'노말',cost:0,kind:'status',r:'X',target:'self',unplayable:true,ethereal:true,fx:[],text:'쓸 수 없음 · 턴이 끝나면 사라짐'},
  {id:'stingcard',name:'박힌 독침',type:'독',cost:0,kind:'status',r:'X',target:'self',unplayable:true,endDmg:2,fx:[],text:'쓸 수 없음 · 손에 남아 있으면 턴 끝에 피해 2'},
  {id:'sticky',name:'끈적실',type:'벌레',cost:1,kind:'status',r:'X',target:'self',fx:[],text:'기력 1을 써서 떼어 냄(사라짐)'});
for(const c of RG_CARDS.slice(-4))RG_CARD[c.id]=c;
/* 적: 슬레이 더 스파이어처럼 "적마다 다른 질문"을 던진다 (docs/ROGUELIKE.md 3절)
   역할: 공격수 · 약화 담당 · 수비수(동료 감싸기) · 충전형(기 모아 한 방) · 도둑(훔치고 도망) · 소환
   특성(traits): fly 비행(피해 절반, 맞을 때마다 1↓, 0이면 추락해 한 턴 쉼) · curl 웅크리기(처음 맞으면 막기) · rage 분노(맞을 때마다 공격↑) · poisonSkin 독가시(때리면 나도 독) · thorns 가시 · phase 2단계(체력 비율에서 패턴 바뀜)
   intent: atk · def · buff · debuff · atkdebuff · charge(기 모으기) · escape · summon · stun(추락)
   pattern: cycle(차례대로) | {first, pick:[[행동,가중치]], noRepeat}. 같은 종이 여럿이면 stagger만큼 엇갈려 시작 */
const RG_FOES={
  rattata:{dex:19,name:'꼬렛',type:'노말',hp:[18,22],stagger:2,moves:{bite:{name:'물기',intent:'atk',dmg:6},charge:{name:'기 모으기',intent:'charge'},hyperfang:{name:'필살앞니',intent:'atk',dmg:14}},
    pattern:{cycle:['bite','bite','charge','hyperfang']}},
  pidgey:{dex:16,name:'구구',type:'비행',hp:[14,17],traits:{fly:2},moves:{gust:{name:'바람일으키기',intent:'atk',dmg:5},sand:{name:'모래뿌리기',intent:'debuff',st:{weak:1}},qa:{name:'전광석화',intent:'atk',dmg:3,hits:2}},
    pattern:{cycle:['sand','gust','qa']}},
  caterpie:{dex:10,name:'캐터피',type:'벌레',hp:[13,16],moves:{string:{name:'실뿜기',intent:'debuff',st:{weak:1},addCards:{id:'sticky',n:1,to:'discard'}},tackle:{name:'몸통박치기',intent:'atk',dmg:5}},pattern:{cycle:['string','tackle','tackle']}},
  weedle:{dex:13,name:'뿔충이',type:'벌레',hp:[14,18],traits:{poisonSkin:1},moves:{sting:{name:'독침',intent:'atkdebuff',dmg:4,st:{poison:2}},horn:{name:'뿔찌르기',intent:'atk',dmg:7}},pattern:{first:'sting',pick:[['sting',2],['horn',2]],noRepeat:2}},
  metapod:{dex:11,name:'단데기',type:'벌레',hp:[22,26],traits:{curl:6},moves:{shield:{name:'감싸기',intent:'def',allyBlock:9},harden:{name:'단단해지기',intent:'def',block:10},tackle:{name:'몸통박치기',intent:'atk',dmg:6}},
    pattern:{cycle:['shield','tackle','shield','harden']}},
  kakuna:{dex:14,name:'딱충이',type:'벌레',hp:[22,26],traits:{curl:6},moves:{harden:{name:'단단해지기',intent:'buff',block:8,selfst:{atk:2}},sting:{name:'독침',intent:'atkdebuff',dmg:4,st:{poison:2},addCards:{id:'stingcard',n:1,to:'discard'}}},pattern:{cycle:['harden','sting','sting']}},
  zubat:{dex:41,name:'주뱃',type:'독',hp:[15,18],traits:{fly:2},moves:{leech:{name:'흡혈',intent:'atk',dmg:5,drain:true},sonic:{name:'초음파',intent:'debuff',addCards:{id:'confusion',n:2,to:'discard'}}},
    pattern:{first:'sonic',pick:[['leech',2],['sonic',1]],noRepeat:2}},
  ekans:{dex:23,name:'아보',type:'독',hp:[20,24],moves:{wrap:{name:'김밥말이',intent:'atkdebuff',dmg:4,st:{weak:1}},sting:{name:'독침',intent:'atkdebuff',dmg:3,st:{poison:4}},glare:{name:'뱀눈초리',intent:'debuff',st:{vuln:2}}},
    pattern:{cycle:['glare','wrap','sting']}},
  rmeowth:{dex:52,name:'로켓단의 나옹',type:'노말',hp:[18,20],moves:{payday:{name:'고양이돈받기',intent:'atk',dmg:4,steal:12},smoke:{name:'연막',intent:'def',block:8},flee:{name:'도망치기',intent:'escape'}},
    pattern:{cycle:['payday','payday','smoke','flee']}},
  // 강적: 덱의 약점을 찌르는 시험
  beedrill:{dex:15,name:'독침붕',type:'벌레',hp:[48,52],elite:true,traits:{rage:1},moves:{twin:{name:'더블니들',intent:'atkdebuff',dmg:4,hits:2,st:{poison:2}},pin:{name:'바늘미사일',intent:'atk',dmg:3,hits:3},charge:{name:'기 모으기',intent:'charge'},jab:{name:'독찌르기',intent:'atkdebuff',dmg:14,st:{poison:3}}},
    pattern:{cycle:['twin','pin','charge','jab']}},
  pidgeotto:{dex:17,name:'피죤',type:'비행',hp:[50,54],elite:true,traits:{fly:4},moves:{wing:{name:'날개치기',intent:'atk',dmg:11},whirl:{name:'날려버리기',intent:'debuff',block:8,addCards:{id:'confusion',n:2,to:'draw'}},qa:{name:'전광석화',intent:'atk',dmg:4,hits:3}},
    pattern:{cycle:['whirl','wing','qa','wing']}},
  arbok:{dex:24,name:'로켓단의 아보크',type:'독',hp:[44,48],elite:true,moves:{glare:{name:'뱀눈초리',intent:'debuff',st:{vuln:2,weak:1}},crunch:{name:'깨물어부수기',intent:'atk',dmg:12},acid:{name:'용해액',intent:'atkdebuff',dmg:6,st:{poison:4}}},
    pattern:{cycle:['glare','crunch','acid','crunch']}},
  // 보스: 체력 반에서 2단계
  butterfree:{dex:12,name:'숲의 주인 버터플',type:'벌레',hp:[118,118],boss:true,
    traits:{phase:{at:0.5,block:15,text:'버터플이 날개를 크게 펼쳤다! 숲의 가루가 휘몰아친다!',pattern:{cycle:['summon','storm','silver','gale']}}},
    moves:{sleep:{name:'수면가루',intent:'debuff',st:{weak:2},addCards:{id:'drowsy',n:2,to:'draw'}},poison:{name:'독가루',intent:'debuff',st:{poison:5}},
    gust:{name:'바람일으키기',intent:'atk',dmg:14},silver:{name:'은빛바람',intent:'atk',dmg:6,hits:2,selfst:{atk:1}},shield:{name:'방어',intent:'def',block:16},
    summon:{name:'동료 부르기',intent:'summon',summon:'caterpie',block:10},storm:{name:'가루폭풍',intent:'atkdebuff',dmg:5,hits:2,st:{poison:3},addCards:{id:'drowsy',n:1,to:'discard'}},gale:{name:'폭풍',intent:'atk',dmg:20}},
    pattern:{cycle:['sleep','gust','poison','silver','shield','gust']}},
};
// ? 칸 이벤트용 상대
RG_FOES.snorlax={dex:143,name:'잠만보',type:'노말',hp:[70,74],elite:true,traits:{curl:12},moves:{rest:{name:'잠자기',intent:'buff',selfst:{atk:2},block:10},slam:{name:'누르기',intent:'atk',dmg:16},yawn:{name:'하품',intent:'debuff',addCards:{id:'drowsy',n:2,to:'draw'}}},pattern:{cycle:['rest','yawn','slam','rest','slam']}};
/* ? 칸 이벤트: 선택지마다 효과(run 단위). hp·maxHp·coins·card(희귀도)·remove·upgrade(n)·relic·fight(종류)·chance([확률, 성공 효과, 실패 효과]) */
const RG_EVENTS=[
  {id:'berry',title:'나무열매 나무',img:'item:leftovers',text:'길가에 열매가 주렁주렁 달린 나무가 있다. 하나는 낯선 색이다.',choices:[
    {label:'오랭열매를 딴다',desc:'체력 12 회복',fx:{hp:12}},{label:'낯선 열매를 먹는다',desc:'최대 체력 +5, 체력 6 잃음',fx:{maxHp:5,hp:-6}}]},
  {id:'tutor',title:'기술 가르쳐 주는 할아버지',img:'tr:oak',text:'"젊은 포켓몬이구나. 기술을 다듬어 줄까, 아니면 새 기술을 가르쳐 줄까?"',choices:[
    {label:'기술 다듬기',desc:'무작위 기술 2개 강화',fx:{upgrade:2}},{label:'새 기술 배우기',desc:'체력 8을 써서 희귀 기술 3장 중 1장',fx:{hp:-8,card:'R'}}]},
  {id:'ball',title:'버려진 몬스터볼',img:'item:poke-ball',text:'풀숲에 몬스터볼 하나가 굴러다닌다. 안에서 무언가 꿈틀거린다…',choices:[
    {label:'그대로 팔아 버린다',desc:'코인 +40',fx:{coins:40}},{label:'열어 본다',desc:'60%: 지닌 물건 · 40%: 야생 포켓몬과 싸움',fx:{chance:[0.6,{relic:1},{fight:'strong'}]}},{label:'그냥 지나간다',desc:'아무 일도 없음',fx:{}}]},
  {id:'youngster',title:'반바지 꼬마의 도전',img:'tr:bugcatcher',text:'"눈이 마주쳤으니 배틀이다!" 꼬마가 포켓몬을 꺼낸다.',choices:[
    {label:'배틀!',desc:'강한 야생과 싸움 → 이기면 코인 +30과 고급 기술',fx:{fight:'strong',after:{coins:30,card:'U'}}},{label:'사양한다',desc:'아무 일도 없음',fx:{}}]},
  {id:'snorlax',title:'길을 막은 잠만보',img:'mon:143',text:'거대한 잠만보가 길 한가운데서 코를 골고 있다. 깨우면 화를 낼 것 같다.',choices:[
    {label:'깨워서 싸운다',desc:'강적 잠만보 → 이기면 지닌 물건',fx:{fight:'snorlax',after:{relic:1}}},{label:'멀리 돌아간다',desc:'체력 7 잃음',fx:{hp:-7}}]},
  {id:'tmbox',title:'기술머신 상자',img:'item:great-ball',text:'낡은 상자 안에 기술머신 몇 개가 들어 있다.',choices:[
    {label:'기술 하나 지우기',desc:'덱에서 기술 1장 제거',fx:{remove:1}},{label:'기술머신 쓰기',desc:'기술 3장 중 1장',fx:{card:'C'}}]},
  {id:'nurse',title:'떠돌이 간호사',img:'tr:nurse',text:'"다쳤구나! 치료해 줄게. 약값은 조금 받을게."',choices:[
    {label:'치료 받기',desc:'코인 35 → 체력 40% 회복',fx:{coins:-35,hpPct:0.4}},{label:'사양한다',desc:'아무 일도 없음',fx:{}}]},
];
/* 1장 상록숲: 만남은 역할을 섞어 "누구부터 칠까"를 고민하게 짠다 */
const RG_ACT1={name:'상록숲',bg:'forest',
  weak:[['rattata'],['pidgey','pidgey'],['weedle'],['zubat'],['caterpie','caterpie']],
  strong:[['metapod','weedle'],['kakuna','pidgey'],['rattata','rattata'],['ekans','caterpie'],['rmeowth','rattata'],['zubat','zubat'],['metapod','ekans']],
  elite:[['beedrill'],['pidgeotto'],['arbok','rmeowth']],boss:['butterfree']};
/* 만남 종류별 세기 배율 (rogue.sim.js로 맞춤) */
const RG_SCALE={weak:{hp:2.3,dmg:1.6},strong:{hp:1.8,dmg:1.45},elite:{hp:1.6,dmg:1.35},boss:{hp:1.75,dmg:1.3}}; // 1장 클리어 약 20% (자동 플레이어, v1.3 상점·이벤트·기믹 반영)
/* 지닌 물건(유물): 강적·보스 보상, 상점 */
const RG_RELICS={
  leftovers:{name:'먹다남은음식',icon:'🍎',text:'전투가 끝나면 체력 6 회복'},
  focusband:{name:'기합의머리띠',icon:'🎗️',text:'전투마다 한 번, 쓰러질 피해를 받아도 체력 1로 버팀'},
  quickclaw:{name:'선제공격손톱',icon:'🦅',text:'전투 첫 턴에 카드 2장 더 뽑음'},
  shellbell:{name:'조개껍질방울',icon:'🐚',text:'공격 기술로 피해를 줄 때마다 체력 1 회복'},
  brightpowder:{name:'반짝가루',icon:'✨',text:'전투 시작 때 막기 6'},
  poisonbarb:{name:'독바늘',icon:'💉',text:'독을 걸 때마다 독 +1'},
  // 캐릭터 기믹용
  charcoal:{name:'목탄',icon:'⚫',for:'heat',text:'화상을 걸 때마다 화상 +1'},
  heatrock:{name:'뜨거운바위',icon:'🪨',for:'heat',text:'전투를 열기 3으로 시작'},
  mysticwater:{name:'신비의물방울',icon:'💧',for:'stance',text:'물 기술 피해 +2'},
  hardshell:{name:'단단한껍질',icon:'🛡️',for:'stance',text:'전투 시작 때 껍질 자세'},
  miracleseed:{name:'기적의씨',icon:'🌱',for:'garden',text:'씨앗 효과·개화가 모두 +1'},
  bigroot:{name:'큰뿌리',icon:'🌳',for:'garden',text:'전투 시작 때 생명씨앗 1개를 심고 시작'},
};

