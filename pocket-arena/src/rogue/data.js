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
  // ---- 불꽃
  {id:'ember',name:'불꽃세례',type:'불꽃',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmg',n:5},{k:'foe',burn:2}],up:{fx:[{k:'dmg',n:7},{k:'foe',burn:3}]}},
  {id:'flamewheel',name:'화염자동차',type:'불꽃',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:7},{k:'block',n:3}],up:{fx:[{k:'dmg',n:9},{k:'block',n:5}]}},
  {id:'firespin',name:'회오리불꽃',type:'불꽃',cost:1,kind:'skill',r:'C',target:'all',fx:[{k:'foe',burn:3}],up:{fx:[{k:'foe',burn:4}]}},
  {id:'smokescreen',name:'연막',type:'노말',cost:0,kind:'skill',r:'C',target:'all',fx:[{k:'foe',weak:1}],up:{fx:[{k:'foe',weak:2}]}},
  {id:'flamethrower',name:'화염방사',type:'불꽃',cost:2,kind:'atk',r:'U',target:'foe',fx:[{k:'dmg',n:13},{k:'foe',burn:2}],up:{fx:[{k:'dmg',n:17},{k:'foe',burn:3}]}},
  {id:'sunnyday',name:'쾌청',type:'불꽃',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',sun:1}],up:{cost:0}},
  {id:'heatwave',name:'열풍',type:'불꽃',cost:2,kind:'atk',r:'U',target:'all',fx:[{k:'dmg',n:9},{k:'foe',burn:1}],up:{fx:[{k:'dmg',n:12},{k:'foe',burn:2}]}},
  {id:'overheat',name:'오버히트',type:'불꽃',cost:2,kind:'atk',r:'R',target:'foe',fx:[{k:'dmg',n:26},{k:'self',atk:-2}],up:{fx:[{k:'dmg',n:32},{k:'self',atk:-2}]}},
  {id:'blazeup',name:'맹화',type:'불꽃',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'self',blaze:1}],up:{cost:1}},
  // ---- 물
  {id:'watergun',name:'물대포',type:'물',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmg',n:7}],up:{fx:[{k:'dmg',n:10}]}},
  {id:'withdraw',name:'껍질에숨기',type:'물',cost:1,kind:'def',r:'S',target:'self',fx:[{k:'block',n:7}],up:{fx:[{k:'block',n:10}]}},
  {id:'bubble',name:'거품',type:'물',cost:1,kind:'atk',r:'C',target:'all',fx:[{k:'dmg',n:4},{k:'foe',weak:1}],up:{fx:[{k:'dmg',n:6},{k:'foe',weak:1}]}},
  {id:'aquaring',name:'아쿠아링',type:'물',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',regen:2}],up:{fx:[{k:'self',regen:3}]}},
  {id:'waterpulse',name:'물의파동',type:'물',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:6},{k:'block',n:4}],up:{fx:[{k:'dmg',n:8},{k:'block',n:6}]}},
  {id:'rapidspin',name:'고속스핀',type:'노말',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:3,hits:2},{k:'cleanse'}],up:{fx:[{k:'dmg',n:4,hits:2},{k:'cleanse'}]}},
  {id:'surf',name:'파도타기',type:'물',cost:2,kind:'atk',r:'U',target:'all',fx:[{k:'dmg',n:10}],up:{fx:[{k:'dmg',n:14}]}},
  {id:'irondefense',name:'철벽',type:'강철',cost:2,kind:'def',r:'U',target:'self',fx:[{k:'block',n:10},{k:'self',def:1}],up:{fx:[{k:'block',n:13},{k:'self',def:1}]}},
  {id:'hydropump',name:'하이드로펌프',type:'물',cost:3,kind:'atk',r:'R',target:'foe',fx:[{k:'dmg',n:28}],up:{fx:[{k:'dmg',n:36}]}},
  {id:'shellsmash',name:'껍질깨기',type:'노말',cost:1,kind:'power',r:'R',target:'self',fx:[{k:'self',atk:3,def:-2}],up:{fx:[{k:'self',atk:4,def:-1}]}},
  // ---- 풀
  {id:'vinewhip',name:'덩굴채찍',type:'풀',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmg',n:3,hits:2}],up:{fx:[{k:'dmg',n:4,hits:2}]}},
  {id:'leechseed',name:'씨뿌리기',type:'풀',cost:1,kind:'skill',r:'S',target:'foe',fx:[{k:'foe',seed:3}],up:{fx:[{k:'foe',seed:4}]}},
  {id:'razorleaf',name:'잎날가르기',type:'풀',cost:1,kind:'atk',r:'C',target:'all',fx:[{k:'dmg',n:5}],up:{fx:[{k:'dmg',n:8}]}},
  {id:'poisonpowder',name:'독가루',type:'독',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'foe',poison:5}],up:{fx:[{k:'foe',poison:7}]}},
  {id:'sleeppowder',name:'수면가루',type:'풀',cost:1,kind:'skill',r:'U',target:'foe',exhaust:true,fx:[{k:'foe',sleep:1}],up:{exhaust:false}},
  {id:'megadrain',name:'메가드레인',type:'풀',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:6},{k:'lifesteal'}],up:{fx:[{k:'dmg',n:9},{k:'lifesteal'}]}},
  {id:'growth',name:'성장',type:'노말',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',atk:1,def:1}],up:{fx:[{k:'self',atk:2,def:1}]}},
  {id:'toxic',name:'맹독',type:'독',cost:1,kind:'skill',r:'U',target:'foe',fx:[{k:'poisonX',n:2}],up:{cost:0}},
  {id:'solarbeam',name:'솔라빔',type:'풀',cost:2,kind:'atk',r:'R',target:'foe',fx:[{k:'dmg',n:24}],up:{fx:[{k:'dmg',n:32}]}},
  {id:'synthesis',name:'광합성',type:'풀',cost:1,kind:'skill',r:'U',target:'self',exhaust:true,fx:[{k:'heal',n:8},{k:'block',n:6}],up:{fx:[{k:'heal',n:11},{k:'block',n:8}]}},
];
const RG_CARD=Object.fromEntries(RG_CARDS.map(c=>[c.id,c]));
/* 시작 포켓몬: 체력 · 시작 덱 · 배울 수 있는 기술(보상 후보) — 자기 타입 기술 + 노말 기술 */
const RG_STARTERS=[
  {id:'charmander',dex:4,name:'파이리',type:'불꽃',hp:70,deck:['tackle','tackle','tackle','tackle','curl','curl','curl','curl','ember','smokescreen'],
   evo:[{dex:5,name:'리자드',hp:12},{dex:6,name:'리자몽',hp:15}],learn:['flamewheel','firespin','flamethrower','sunnyday','heatwave','overheat','blazeup','smokescreen']},
  {id:'squirtle',dex:7,name:'꼬부기',type:'물',hp:76,deck:['tackle','tackle','tackle','tackle','curl','curl','curl','withdraw','watergun','bubble'],
   evo:[{dex:8,name:'어니부기',hp:12},{dex:9,name:'거북왕',hp:15}],learn:['bubble','aquaring','waterpulse','rapidspin','surf','irondefense','hydropump','shellsmash']},
  {id:'bulbasaur',dex:1,name:'이상해씨',type:'풀',hp:74,deck:['tackle','tackle','tackle','tackle','curl','curl','curl','curl','vinewhip','leechseed'],
   evo:[{dex:2,name:'이상해풀',hp:12},{dex:3,name:'이상해꽃',hp:15}],learn:['razorleaf','poisonpowder','sleeppowder','megadrain','growth','toxic','solarbeam','synthesis']},
];
const RG_NORMAL=['quickatk','growl','leer','doubleedge','protect','swordsdance','harden','bodyslam','recover','hyperbeam','focus','swift'];
/* 적: 행동 패턴. intent: atk(공격) · def(막기) · buff(자기 강화) · debuff(나를 약하게) · atkdebuff
   pattern: cycle(차례대로 반복) | {first, pick:[[행동,가중치]...], noRepeat:n(같은 행동 n번 연속 금지)} */
const RG_FOES={
  rattata:{dex:19,name:'꼬렛',type:'노말',hp:[18,22],moves:{bite:{name:'물기',intent:'atk',dmg:6},tailwhip:{name:'꼬리흔들기',intent:'debuff',st:{vuln:1}},hyperfang:{name:'필살앞니',intent:'atk',dmg:9}},
    pattern:{first:'bite',pick:[['bite',3],['tailwhip',1],['hyperfang',2]],noRepeat:2}},
  pidgey:{dex:16,name:'구구',type:'비행',hp:[15,19],moves:{gust:{name:'바람일으키기',intent:'atk',dmg:5},sand:{name:'모래뿌리기',intent:'debuff',st:{weak:1}},qa:{name:'전광석화',intent:'atk',dmg:3,hits:2}},
    pattern:{cycle:['sand','gust','qa','gust']}},
  caterpie:{dex:10,name:'캐터피',type:'벌레',hp:[14,17],moves:{string:{name:'실뿜기',intent:'debuff',st:{weak:2}},tackle:{name:'몸통박치기',intent:'atk',dmg:5}},pattern:{cycle:['string','tackle','tackle']}},
  weedle:{dex:13,name:'뿔충이',type:'벌레',hp:[14,18],moves:{sting:{name:'독침',intent:'atkdebuff',dmg:3,st:{poison:3}},string:{name:'실뿜기',intent:'debuff',st:{weak:1}}},pattern:{first:'sting',pick:[['sting',3],['string',1]],noRepeat:3}},
  metapod:{dex:11,name:'단데기',type:'벌레',hp:[24,28],moves:{harden:{name:'단단해지기',intent:'def',block:9},tackle:{name:'몸통박치기',intent:'atk',dmg:7}},pattern:{cycle:['harden','tackle']}},
  kakuna:{dex:14,name:'딱충이',type:'벌레',hp:[24,28],moves:{harden:{name:'단단해지기',intent:'def',block:9,selfst:{atk:1}},sting:{name:'독침',intent:'atkdebuff',dmg:4,st:{poison:2}}},pattern:{cycle:['harden','sting']}},
  zubat:{dex:41,name:'주뱃',type:'독',hp:[16,20],moves:{leech:{name:'흡혈',intent:'atk',dmg:5,drain:true},sonic:{name:'초음파',intent:'debuff',st:{weak:1,vuln:1}}},pattern:{first:'leech',pick:[['leech',2],['sonic',1]],noRepeat:2}},
  ekans:{dex:23,name:'아보',type:'독',hp:[20,24],moves:{wrap:{name:'김밥말이',intent:'atkdebuff',dmg:4,st:{weak:1}},sting:{name:'독침',intent:'atkdebuff',dmg:3,st:{poison:4}},glare:{name:'뱀눈초리',intent:'debuff',st:{vuln:2}}},
    pattern:{cycle:['glare','wrap','sting']}},
  // 강적(트레이너의 에이스)
  beedrill:{dex:15,name:'독침붕',type:'벌레',hp:[48,52],elite:true,moves:{twin:{name:'더블니들',intent:'atkdebuff',dmg:4,hits:2,st:{poison:2}},fury:{name:'분노',intent:'buff',selfst:{atk:3}},pin:{name:'바늘미사일',intent:'atk',dmg:3,hits:4}},
    pattern:{cycle:['twin','fury','pin','twin']}},
  pidgeotto:{dex:17,name:'피죤',type:'비행',hp:[52,56],elite:true,moves:{wing:{name:'날개치기',intent:'atk',dmg:11},whirl:{name:'날려버리기',intent:'debuff',st:{weak:2},block:8},qa:{name:'전광석화',intent:'atk',dmg:4,hits:3}},
    pattern:{first:'whirl',pick:[['wing',2],['qa',2],['whirl',1]],noRepeat:2}},
  arbok:{dex:24,name:'로켓단의 아보크',type:'독',hp:[56,60],elite:true,moves:{glare:{name:'뱀눈초리',intent:'debuff',st:{vuln:2,weak:1}},crunch:{name:'깨물어부수기',intent:'atk',dmg:13},acid:{name:'용해액',intent:'atkdebuff',dmg:6,st:{poison:4}}},
    pattern:{cycle:['glare','crunch','acid','crunch']}},
  // 보스
  butterfree:{dex:12,name:'숲의 주인 버터플',type:'벌레',hp:[118,118],boss:true,moves:{sleep:{name:'수면가루',intent:'debuff',st:{weak:2,vuln:1}},poison:{name:'독가루',intent:'debuff',st:{poison:5}},
    gust:{name:'바람일으키기',intent:'atk',dmg:14},silver:{name:'은빛바람',intent:'atk',dmg:6,hits:2,selfst:{atk:1,def:1}},shield:{name:'방어',intent:'def',block:18}},
    pattern:{cycle:['sleep','gust','poison','silver','shield','gust']}},
};
/* 1장 상록숲: 만남(적 묶음) */
const RG_ACT1={name:'상록숲',bg:'forest',
  weak:[['rattata'],['pidgey','caterpie'],['weedle'],['caterpie','caterpie'],['zubat'],['ekans']],
  strong:[['metapod','weedle'],['kakuna','pidgey'],['rattata','zubat'],['ekans','caterpie'],['pidgey','pidgey','caterpie']],
  elite:[['beedrill'],['pidgeotto'],['arbok']],boss:['butterfree']};
/* 만남 종류별 세기 배율 (rogue.sim.js로 맞춤) */
const RG_SCALE={weak:{hp:2.0,dmg:1.4},strong:{hp:1.5,dmg:1.2},elite:{hp:1.35,dmg:1.12},boss:{hp:1.7,dmg:1.2}}; // 1장 클리어 약 20% (자동 플레이어)
/* 지닌 물건(유물): 강적·보스 보상, 상점 */
const RG_RELICS={
  leftovers:{name:'먹다남은음식',icon:'🍎',text:'전투가 끝나면 체력 6 회복'},
  charcoal:{name:'목탄',icon:'⚫',text:'불꽃 기술 피해 +2'},
  mysticwater:{name:'신비의물방울',icon:'💧',text:'물 기술 피해 +2'},
  miracleseed:{name:'기적의씨',icon:'🌱',text:'풀 기술 피해 +2'},
  focusband:{name:'기합의머리띠',icon:'🎗️',text:'전투마다 한 번, 쓰러질 피해를 받아도 체력 1로 버팀'},
  quickclaw:{name:'선제공격손톱',icon:'🦅',text:'전투 첫 턴에 카드 2장 더 뽑음'},
  shellbell:{name:'조개껍질방울',icon:'🐚',text:'공격 기술로 피해를 줄 때마다 체력 1 회복'},
  brightpowder:{name:'반짝가루',icon:'✨',text:'전투 시작 때 막기 6'},
};
