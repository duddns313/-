/* 포켓 아레나 — 게임 규칙 · 카드 · AI
   ⚠ 이 파일(engine.js)은 결과물이다: src/engine · src/data 를 고치고 node tools/build/build.js
   화면(DOM)을 전혀 쓰지 않는다. 브라우저에서는 window.PA, Node 시뮬레이터에서는 globalThis.PA 로 쓴다. */
(function(root){
'use strict';
/* 난수: 평소엔 Math.random, 퍼즐에선 씨앗을 고정해 항상 같은 결과 */
let RNG=Math.random;
function seedRng(s){let a=s>>>0;RNG=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function unseedRng(){RNG=Math.random;}
const pick=a=>a[Math.floor(RNG()*a.length)];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(RNG()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

/* ---------- 한국어 조사 ---------- */
function batchim(w){const c=w.charCodeAt(w.length-1);if(c>=0xAC00&&c<=0xD7A3)return (c-0xAC00)%28!==0;return /[0136780]$/.test(w);}
const J={i:w=>w+(batchim(w)?'이':'가'),eul:w=>w+(batchim(w)?'을':'를'),eun:w=>w+(batchim(w)?'은':'는'),
  ro:w=>{const c=w.charCodeAt(w.length-1);const b=c>=0xAC00&&c<=0xD7A3?(c-0xAC00)%28:0;return w+(b===0||b===8?'로':'으로');}};

/* ---------- 타입 상성 ---------- */
const TYPE_COLOR={노말:'#9a9a7a',불꽃:'#e8693a',물:'#4a8ce0',풀:'#4fab4a',전기:'#d9a90f',얼음:'#5cbfc4',격투:'#bd3b30',독:'#9a46a0',땅:'#c49a4a',비행:'#8a90e0',에스퍼:'#e85584',벌레:'#93a81f',바위:'#a88f3a',고스트:'#6a529a',드래곤:'#6a3ee8',악:'#6a5446',강철:'#8f9bb0',페어리:'#e48ac0'};
const CHART={ // 공격 타입: [효과 굉장, 효과 별로/없음]
  노말:[[],['바위','강철','고스트']],
  불꽃:[['풀','얼음','벌레','강철'],['불꽃','물','바위','드래곤']],
  물:[['불꽃','땅','바위'],['물','풀','드래곤']],
  풀:[['물','땅','바위'],['불꽃','풀','독','비행','벌레','드래곤','강철']],
  전기:[['물','비행'],['전기','풀','드래곤','땅']],
  얼음:[['풀','땅','비행','드래곤'],['불꽃','물','얼음','강철']],
  격투:[['노말','얼음','바위','악','강철'],['독','비행','에스퍼','벌레','페어리','고스트']],
  독:[['풀','페어리'],['독','땅','바위','고스트','강철']],
  땅:[['불꽃','전기','독','바위','강철'],['풀','벌레','비행']],
  비행:[['풀','격투','벌레'],['전기','바위','강철']],
  에스퍼:[['격투','독'],['에스퍼','강철','악']],
  벌레:[['풀','에스퍼','악'],['불꽃','격투','독','비행','고스트','강철','페어리']],
  바위:[['불꽃','얼음','비행','벌레'],['격투','땅','강철']],
  고스트:[['에스퍼','고스트'],['악','노말']],
  드래곤:[['드래곤'],['강철','페어리']],
  악:[['에스퍼','고스트'],['격투','악','페어리']],
  강철:[['얼음','바위','페어리'],['불꽃','물','전기','강철']],
  페어리:[['격투','드래곤','악'],['불꽃','독','강철']],
};
// 공격하는 쪽의 타입이 효과가 굉장하면 피해 +1 (반격과 '효과 별로'는 계산하지 않아 단순하게)
function typeMod(a,d){const c=CHART[a];return c&&c[0].includes(d)?1:0;}
// 로그라이크용 배율: 효과 굉장 ×1.5 · 효과 별로 ×0.5 · 그 외 ×1
function typeEff(a,d){const c=CHART[a];if(!c)return 1;return c[0].includes(d)?1.5:c[1].includes(d)?0.5:1;}

/* ---------- 타입별 컨셉 (하스스톤의 직업처럼) ---------- */
const CONCEPTS=[
  {id:'fire',types:['불꽃'],name:'속공',icon:'🔥',desc:'싸고 빠른 포켓몬과 신속으로 밀어붙여요. 화상: 불꽃 포켓몬이 상대 트레이너를 공격하면 피해 +1. 대신 체력이 낮아요.',like:'흑마법사·사냥꾼의 초반 러시'},
  {id:'water',types:['물'],name:'회복',icon:'💧',desc:'트레이너나 포켓몬이 회복될 때마다 물 포켓몬의 능력이 발동해요(공격 +1, 드로우, 무작위 피해 등). 오래 버티며 이득을 쌓아요.',like:'사제의 회복'},
  {id:'ice',types:['얼음'],name:'빙결',icon:'❄️',desc:'상대 포켓몬을 얼려 공격을 막고, 얼어붙은 적을 노려 부숴요.',like:'마법사의 빙결'},
  {id:'grass',types:['풀'],name:'성장',icon:'🌱',desc:'최대 마나를 늘려 남보다 먼저 큰 포켓몬을 내요. 회복도 잘해요.',like:'드루이드의 마나 성장'},
  {id:'elec',types:['전기'],name:'번개 연쇄',icon:'⚡',desc:'무작위 피해와 쓰러질 때 터지는 폭발로 상대 필드를 정리해요. 신속도 많아요.',like:'주술사의 과부하'},
  {id:'rock',types:['바위','땅'],name:'방어막',icon:'🛡️',desc:'트레이너에게 방어막을 쌓고 도발로 버텨요. 방어막은 트레이너가 받는 피해를 먼저 막아 줘요.',like:'전사의 방어도'},
  {id:'fight',types:['격투'],name:'근성',icon:'💪',desc:'피해를 받고 살아남을 때마다 공격력이 올라요. 1:1 싸움에 강해요.',like:'전사의 격노'},
  {id:'poison',types:['독'],name:'맹독',icon:'☠️',desc:'맹독으로 큰 포켓몬도 한 번에 쓰러뜨리고, 쓰러질 때 독가스를 뿌려요.',like:'도적의 암살'},
  {id:'psychic',types:['에스퍼'],name:'예지',icon:'🔮',desc:'카드를 많이 뽑아 손패로 상대를 압도해요.',like:'마법사의 카드 순환'},
  {id:'ghost',types:['고스트'],name:'저주',icon:'👻',desc:'싸고 강하지만 내 트레이너 체력을 대가로 치러요.',like:'흑마법사의 생명력 지불'},
  {id:'bug',types:['벌레'],name:'물량',icon:'🐛',desc:'동료를 불러내 필드를 가득 채워요.',like:'성기사의 하수인 소환'},
  {id:'dark',types:['악'],name:'기습',icon:'🌑',desc:'잠복한 포켓몬은 공격하기 전까지 공격·기술의 대상이 되지 않아요. 상대 손패를 버리고 덱을 훔쳐요.',like:'도적의 은신'},
  {id:'steel',types:['강철'],name:'철벽',icon:'⚙️',desc:'강철몸: 받는 피해가 1 줄어요. 단단하게 버티며 상대 공격력을 깎아요.',like:'전사의 방패 + 사제의 약화'},
  {id:'dragon',types:['드래곤'],name:'대형',icon:'🐉',desc:'비싸지만 가장 강력해요. 후반을 책임져요.',like:'후반 전설 카드'},
  {id:'neutral',types:['노말','비행','페어리'],name:'중립',icon:'⭐',desc:'어느 덱에나 들어가는 기본기. 비행은 신속, 페어리는 회복을 잘해요.',like:'중립 카드'},
];
const conceptOf=t=>CONCEPTS.find(c=>c.types.includes(t))||CONCEPTS[CONCEPTS.length-1];
const CARD_CONCEPT={rocket_meowth:'dark',powdersnow:'ice',aurorabeam:'ice',pryce:'ice',lorelei:'ice',nevermeltice:'ice',
  // v20 컨셉 비율 조정: 원작 두 번째 타입·설정을 따라 옮김
  horsea:'dragon',seadra:'dragon', // 킹드라 계열
  cubone:'ghost',marowak:'ghost', // 포켓몬타워의 텅구리 엄마 유령
  seel:'ice',shellder:'ice', // 쥬레곤·파르셀의 진화 전
  larvitar:'dark',pupitar:'dark',tyranitar:'dark', // 마기라스 바위·악
  heracross:'fight', // 벌레·격투
  magnemite:'steel', // 전기·강철
  marill:'neutral',azumarill:'neutral', // 물·페어리
  confuseray:'ghost',spite:'ghost',mrfuji:'ghost',lick:'ghost',destinybond:'ghost',channeler:'ghost',cleansetag:'ghost',
  bite:'dark',pursuit:'dark',
  karatechop:'fight',dynamicpunch:'fight',chuck:'fight',
  pinmissile:'bug',bugsy:'bug',
  spikes:'steel',gyroball:'steel',magnet:'steel',lance:'dragon',
metalpowder:'steel',dragonscale:'dragon',lance_gyarados:'dragon',lance_aerodactyl:'dragon',jasmine_magneton:'steel',rocket_persian:'dark',growth:'grass',gligar:'dark',teddiursa:'fight',ursaring:'fight',slowpoke:'psychic',brock:'rock',misty:'water',surge:'elec',erika:'grass',koga:'poison',sabrina:'psychic',blaine:'fire',giovanni:'fight',
  firestone:'fire',jasmine:'steel',karen:'dark',morty:'ghost',clair:'dragon',metalcoat:'steel',blackglasses:'dark',waterstone:'water',leafstone:'grass',thunderstone:'elec',muscleband:'fight',toxicorb:'poison',spelltag:'ghost',dragonfang:'dragon',curse:'ghost',irondefense:'steel',bulkup:'fight'};
function cardConcept(c){
  if(CARD_CONCEPT[c.id])return CARD_CONCEPT[c.id];
  if(c.kind==='stadium')return conceptOf(c.types[0]).id;
  if(c.type)return conceptOf(c.type).id;
  return 'neutral';
}

/* ============================================================
   카드 데이터
   포켓몬: P(id, 이름, 도감번호, 타입, 코스트, 공격, 체력, {r 희귀도, kw 능력, from 진화 전, bc 등장, dr 기절 시})
   희귀도를 안 적으면 기본 C, 1진화 U, 2진화 R
   ============================================================ */
const P=(id,name,dex,type,cost,atk,hp,o={})=>({id,name,dex,type,cost,atk,hp,kind:'pokemon',r:o.r||null,kw:o.kw||[],from:o.from||null,bc:o.bc||null,dr:o.dr||null,tr:o.tr||null,core:!!o.core,handAtk:o.handAtk||0,token:!!o.token,story:!!o.story});
const POKEMON=[
  // 불꽃 — 속공
  P('charmander','파이리',4,'불꽃',1,2,2),
  P('charmeleon','리자드',5,'불꽃',2,5,4,{from:'charmander',bc:[{k:'face',n:2}]}),
  P('charizard','리자몽',6,'불꽃',3,7,7,{from:'charmeleon',r:'E',kw:['charge'],bc:[{k:'face',n:2}]}),
  P('vulpix','식스테일',37,'불꽃',2,2,3,{bc:[{k:'face',n:1}]}),
  P('ninetales','나인테일',38,'불꽃',2,5,5,{from:'vulpix',bc:[{k:'dmgRand',n:2}]}),
  P('growlithe','가디',58,'불꽃',2,3,3,{tr:[{on:'skill',fx:[{k:'tmpSelf',n:1}]}]}),
  P('arcanine','윈디',59,'불꽃',3,6,5,{from:'growlithe',r:'R',kw:['charge']}),
  P('ponyta','포니타',77,'불꽃',2,3,2,{kw:['charge']}),
  P('rapidash','날쌩마',78,'불꽃',2,6,4,{from:'ponyta',kw:['charge']}),
  P('magmar','마그마',126,'불꽃',5,5,4,{r:'U',bc:[{k:'face',n:3,need:['불꽃'],ally:true},{k:'buffSelf',a:1,h:1,need:['불꽃'],ally:true}]}),
  P('flareon','부스터',136,'불꽃',2,7,4,{from:'eevee',r:'R'}),
  P('magmar_b','강연의 마그마',126,'불꽃',5,5,5,{r:'E',core:true,tr:[{on:'playTrainer',kinds:['move'],fx:[{k:'face',n:2}]}]}),
  P('arcanine_b','강연의 윈디',59,'불꽃',3,5,5,{from:'growlithe',r:'E',core:true,kw:['charge'],tr:[{on:'allySummon',type:'불꽃',fx:[{k:'face',n:2}]}]}),
  P('cyndaquil','브케인',155,'불꽃',1,2,2,{tr:[{on:'skill',fx:[{k:'face',n:1}]}]}),
  P('quilava','마그케인',156,'불꽃',2,4,4,{from:'cyndaquil',tr:[{on:'selfAttack',fx:[{k:'face',n:1}]}]}),
  P('typhlosion','블레이범',157,'불꽃',3,7,6,{from:'quilava',r:'E',bc:[{k:'faceCount',type:'불꽃'}]}),
  P('entei','앤테이',244,'불꽃',6,6,5,{r:'L',kw:['charge'],bc:[{k:'grantCharge',type:'불꽃',n:1}]}),
  P('hooh','칠색조',250,'불꽃',7,7,7,{r:'L',core:true,dr:[{k:'reviveSelf'}],tr:[{on:'allyDeath',type:'불꽃',fx:[{k:'face',n:2}]}]}),
  P('moltres','파이어',146,'불꽃',7,6,6,{r:'L',kw:['charge'],bc:[{k:'aoe',n:1},{k:'face',n:2}]}),
  P('magby','마그비',240,'불꽃',1,1,1,{dr:[{k:'face',n:2}]}),
  P('slugma','마그마그',218,'불꽃',1,1,3,{kw:['taunt']}),
  P('magcargo','마그카르고',219,'불꽃',2,3,6,{from:'slugma',kw:['taunt'],tr:[{on:'selfDamaged',fx:[{k:'face',n:1}]}]}),
  // 물 · 얼음 — 빙결 · 회복
  P('squirtle','꼬부기',7,'물',1,1,3,{tr:[{on:'healed',fx:[{k:'buffSelf',a:0,h:1}]}]}),
  P('wartortle','어니부기',8,'물',2,4,7,{from:'squirtle',kw:['taunt'],tr:[{on:'turnEnd',fx:[{k:'healFace',n:1}]}]}),
  P('blastoise','거북왕',9,'물',3,7,9,{from:'wartortle',r:'E',kw:['taunt'],bc:[{k:'healAll',n:2}],tr:[{on:'healed',fx:[{k:'debuffRand',n:1}]}]}),
  P('golduck','골덕',55,'물',2,2,4,{from:'psyduck',r:'R',core:true,tr:[{on:'healed',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('starmie_b','이슬의 아쿠스타',121,'물',2,3,4,{from:'staryu',r:'E',core:true,tr:[{on:'healed',fx:[{k:'draw',n:1}]}]}),
  P('psyduck','고라파덕',54,'물',2,1,2,{bc:[{k:'draw',n:1}]}),
  P('magikarp','잉어킹',129,'물',1,0,3),
  P('gyarados','갸라도스',130,'물',3,8,6,{from:'magikarp',r:'R'}),
  P('staryu','별가사리',120,'물',2,2,4,{tr:[{on:'turnEnd',fx:[{k:'healFace',n:1}]}]}),
  P('starmie','아쿠스타',121,'물',2,5,5,{from:'staryu',kw:['chill']}),
  P('seel','쥬쥬',86,'물',2,2,4,{kw:['chill'],tr:[{on:'enemyFrozen',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('dewgong','쥬레곤',87,'얼음',3,4,6,{from:'seel',kw:['chill','taunt']}),
  P('shellder','셀러',90,'물',1,1,3),
  P('cloyster','파르셀',91,'얼음',2,2,6,{from:'shellder',kw:['taunt','shield']}),
  P('lapras','라프라스',131,'얼음',5,3,6,{r:'E',kw:['chill'],bc:[{k:'healFace',n:4,need:['물','얼음'],ally:true}]}),
  P('jynx','루주라',124,'얼음',3,2,4,{r:'U',bc:[{k:'freezeRand',n:1}]}),
  P('vaporeon','샤미드',134,'물',3,4,8,{from:'eevee',r:'R',kw:['taunt'],bc:[{k:'healFace',n:4}],tr:[{on:'healed',fx:[{k:'dmgRand',n:2}]}]}),
  P('totodile','리아코',158,'물',1,2,2),
  P('croconaw','엘리게이',159,'물',2,5,4,{from:'totodile'}),
  P('feraligatr','장크로다일',160,'물',3,7,6,{from:'croconaw',r:'E',tr:[{on:'healed',fx:[{k:'face',n:2}]}]}),
  P('marill','마릴',183,'물',1,1,3),
  P('azumarill','마릴리',184,'물',2,3,7,{from:'marill',kw:['taunt'],dr:[{k:'healFace',n:4}]}),
  P('swinub','꾸꾸리',220,'얼음',1,1,2),
  P('piloswine','메꾸리',221,'얼음',2,3,5,{from:'swinub',kw:['chill','taunt']}),
  P('horsea','쏘드라',116,'물',1,1,3,{tr:[{on:'skill',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('seadra','시드라',117,'물',2,3,5,{from:'horsea',bc:[{k:'discount',n:1,big:true}]}),
  P('suicune','스이쿤',245,'물',7,5,8,{r:'L',core:true,bc:[{k:'fullHealAll',n:3}],tr:[{on:'turnEnd',fx:[{k:'freezeRand',n:1}]}]}),
  P('articuno','프리져',144,'얼음',7,5,8,{r:'L',kw:['taunt','chill'],bc:[{k:'freezeAll'}]}),
  P('poliwag','발챙이',60,'물',1,1,2),
  P('poliwhirl','슈륙챙이',61,'물',2,3,5,{from:'poliwag'}),
  P('politoed','왕구리',186,'물',3,6,7,{from:'poliwhirl',r:'E',bc:[{k:'healAll',n:3},{k:'healFace',n:3}]}),
  P('remoraid','총어',223,'물',2,2,2,{bc:[{k:'dmgRand',n:1}]}),
  P('octillery','대포무노',224,'물',2,5,5,{from:'remoraid',r:'R',tr:[{on:'selfAttack',fx:[{k:'freezeRand',n:1}]}]}),
  P('delibird','딜리버드',225,'얼음',2,2,2,{bc:[{k:'randomCard',kind:'item'}]}),
  P('mantine','만타인',226,'물',4,3,6,{r:'U',kw:['chill'],bc:[{k:'selfKw',kw:'charge',need:['물','얼음'],ally:true}]}),
  P('smoochum','뽀뽀라',238,'얼음',2,1,3,{bc:[{k:'freezeRand',n:1}]}),
  // 풀 — 성장
  P('bulbasaur','이상해씨',1,'풀',1,1,4,{tr:[{on:'skill',fx:[{k:'buffSelf',a:0,h:1}]}]}),
  P('ivysaur','이상해풀',2,'풀',2,5,7,{from:'bulbasaur'}),
  P('venusaur','이상해꽃',3,'풀',3,7,10,{from:'ivysaur',r:'E',kw:['taunt'],bc:[{k:'healAll',n:3}]}),
  P('chikorita','치코리타',152,'풀',1,2,3,{tr:[{on:'skill',fx:[{k:'healAll',n:1}]}]}),
  P('bayleef','베이리프',153,'풀',2,4,6,{from:'chikorita',bc:[{k:'ramp',n:1}]}),
  P('meganium','메가니움',154,'풀',3,6,8,{from:'bayleef',r:'E',tr:[{on:'turnStart',fx:[{k:'healAll',n:2}]}]}),
  P('sunkern','해너츠',191,'풀',1,0,2),
  P('sunflora','해루미',192,'풀',2,2,4,{from:'sunkern',bc:[{k:'atkFromMana'}]}),
  P('celebi','세레비',251,'풀',5,4,6,{r:'L',core:true,bc:[{k:'ramp',n:1},{k:'draw',n:1}],tr:[{on:'turnStart',fx:[{k:'ramp',n:1}]}]}),
  P('oddish','뚜벅쵸',43,'풀',1,1,3,{dr:[{k:'draw',n:1}]}),
  P('gloom','냄새꼬',44,'풀',2,4,5,{from:'oddish',dr:[{k:'draw',n:1}]}),
  P('vileplume_b','민화의 라플레시아',45,'풀',3,5,8,{from:'gloom',r:'E',core:true,kw:['taunt'],tr:[{on:'ramp',fx:[{k:'buffAll',n:1,h:1}]}]}),
  P('bellsprout','모다피',69,'풀',2,3,3),
  P('tangela','덩쿠리',114,'풀',3,2,5,{r:'U',kw:['taunt'],bc:[{k:'ramp',n:1}]}),
  P('exeggutor','나시',103,'풀',6,5,6,{r:'U',bc:[{k:'buffType',types:['풀'],a:1,h:1}]}),
  P('bellossom','아르코',182,'풀',3,5,7,{from:'gloom',r:'E',core:true,tr:[{on:'ramp',fx:[{k:'draw',n:1}]}]}),
  P('hoppip','통통코',187,'풀',1,1,1,{bc:[{k:'coin'}]}),
  P('skiploom','두코',188,'풀',2,3,4,{from:'hoppip'}),
  P('jumpluff','솜솜코',189,'풀',3,5,6,{from:'skiploom',r:'R',kw:['charge','shield']}),
  // 벌레 — 물량
  P('caterpie','캐터피',10,'벌레',1,1,2),
  P('metapod','단데기',11,'벌레',1,2,6,{from:'caterpie',kw:['taunt']}),
  P('butterfree','버터플',12,'벌레',2,5,6,{from:'metapod',r:'E',core:true,kw:['shield'],tr:[{on:'turnEnd',fx:[{k:'summon',id:'caterpie',n:1}]}]}),
  P('paras','파라스',46,'벌레',1,1,2),
  P('parasect','파라섹트',47,'벌레',2,3,4,{from:'paras',dr:[{k:'summon',id:'paras',n:2}]}),
  P('pinsir','쁘사이저',127,'벌레',4,4,5,{r:'R',core:true,tr:[{on:'allySummon',type:'벌레',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('ledyba','레디바',165,'벌레',1,1,2,{tr:[{on:'allySummon',type:'벌레',fx:[{k:'buffSelf',a:0,h:1}]}]}),
  P('ledian','레디안',166,'벌레',2,3,4,{from:'ledyba',r:'R',core:true,tr:[{on:'allySummon',type:'벌레',fx:[{k:'buffType',types:['벌레'],a:1,h:0}]}]}),
  P('spinarak','페이검',167,'벌레',1,2,2,{tr:[{on:'allySummon',type:'벌레',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('ariados','아리아도스',168,'벌레',2,3,4,{from:'spinarak',kw:['poison'],tr:[{on:'turnEnd',fx:[{k:'debuffRand',n:1}]}]}),
  P('pineco','피콘',204,'벌레',1,1,3),
  P('heracross','헤라크로스',214,'벌레',5,5,5,{r:'R',bc:[{k:'atkFromCount',type:'벌레'}]}),
  P('scyther','스라크',123,'벌레',4,4,3,{r:'U',kw:['charge']}),
  P('yanma','왕자리',193,'벌레',3,2,4,{r:'U',tr:[{on:'turnStart',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  // 전기 — 번개 연쇄
  P('pikachu','피카츄',25,'전기',2,2,2,{kw:['charge']}),
  P('raichu','라이츄',26,'전기',2,5,4,{from:'pikachu',r:'R',kw:['charge'],bc:[{k:'dmgRand',n:1}]}),
  P('magnemite','코일',81,'전기',2,1,4,{kw:['taunt']}),
  P('magneton_b','마티스의 레어코일',82,'전기',2,3,5,{from:'magnemite',r:'E',core:true,kw:['taunt'],tr:[{on:'enemyDeath',fx:[{k:'dmgRand',n:1}]}]}),
  P('mareep','메리프',179,'전기',1,1,2),
  P('flaaffy','보송송',180,'전기',2,3,4,{from:'mareep',tr:[{on:'skill',fx:[{k:'tmpSelf',n:2}]}]}),
  P('ampharos','전룡',181,'전기',3,6,6,{from:'flaaffy',r:'E',bc:[{k:'dmgRandCount',n:1,type:'전기'}]}),
  P('raikou','라이코',243,'전기',7,5,6,{r:'L',kw:['charge','windfury']}),
  P('voltorb','찌리리공',100,'전기',2,3,1,{dr:[{k:'aoe',n:1}]}),
  P('electrode','붐볼',101,'전기',2,5,3,{from:'voltorb',dr:[{k:'aoe',n:2}]}),
  P('electabuzz','에레브',125,'전기',4,3,4,{r:'E',core:true,tr:[{on:'playTrainer',kinds:['move'],fx:[{k:'dmgRand',n:1}]}]}),
  P('jolteon','쥬피썬더',135,'전기',2,6,4,{from:'eevee',r:'R',kw:['charge']}),
  P('zapdos','썬더',145,'전기',7,6,6,{r:'L',core:true,kw:['charge'],bc:[{k:'dmgRand',n:2}],tr:[{on:'allySummon',type:'전기',fx:[{k:'dmgRand',n:2}]}]}),
  P('pichu','피츄',172,'전기',1,2,2,{kw:['charge'],bc:[{k:'selfDmg',n:1}]}),
  P('elekid','에레키드',239,'전기',2,2,3,{tr:[{on:'playTrainer',kinds:['move'],fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('chinchou','초라기',170,'전기',2,1,3,{dr:[{k:'dmgRand',n:1}]}),
  P('lanturn','랜턴',171,'전기',2,3,6,{from:'chinchou',kw:['taunt'],tr:[{on:'turnEnd',fx:[{k:'dmgRand',n:1}]}]}),
  // 노말 · 비행 · 페어리 — 중립
  P('rattata','꼬렛',19,'노말',1,2,1),
  P('raticate','레트라',20,'노말',2,5,5,{from:'rattata'}),
  P('pidgey','구구',16,'비행',1,1,2),
  P('pidgeotto','피죤',17,'비행',2,4,4,{from:'pidgey',kw:['charge']}),
  P('pidgeot','피죤투',18,'비행',3,8,7,{from:'pidgeotto',kw:['charge']}),
  P('eevee','이브이',133,'노말',2,2,3),
  P('meowth','나옹',52,'노말',2,2,1,{dr:[{k:'draw',n:1}]}),
  P('persian','페르시온',53,'노말',2,5,5,{from:'meowth'}),
  P('tauros','켄타로스',128,'노말',3,4,2,{kw:['charge']}),
  P('kangaskhan','캥카',115,'노말',5,5,6,{r:'U',kw:['taunt']}),
  P('chansey','럭키',113,'노말',3,1,5,{r:'U',bc:[{k:'healFace',n:4}]}),
  P('snorlax','잠만보',143,'노말',6,4,9,{r:'E',kw:['taunt']}),
  P('ditto','메타몽',132,'노말',2,1,1,{r:'R',core:true,bc:[{k:'transformRand'}]}),
  P('togepi','토게피',175,'페어리',1,0,3,{bc:[{k:'randomCard'}]}),
  P('togetic','토게틱',176,'페어리',2,3,5,{from:'togepi',bc:[{k:'buffAll',n:0,h:2}]}),
  P('snubbull','블루',209,'페어리',2,3,2),
  P('granbull','그랑블루',210,'페어리',2,6,4,{from:'snubbull'}),
  P('blissey','해피너스',242,'노말',3,2,10,{from:'chansey',r:'R',tr:[{on:'turnEnd',fx:[{k:'healFace',n:3}]}]}),
  P('jigglypuff','푸린',39,'페어리',2,2,2,{kw:['shield']}),
  P('clefairy','삐삐',35,'페어리',2,1,4,{bc:[{k:'healFace',n:3}]}),
  P('sentret','꼬리선',161,'노말',1,2,2),
  P('furret','다꼬리',162,'노말',2,3,5,{from:'sentret',bc:[{k:'draw',n:1}]}),
  P('hoothoot','부우부',163,'비행',2,1,4,{kw:['taunt']}),
  P('noctowl','야부엉',164,'비행',2,4,6,{from:'hoothoot',kw:['taunt'],bc:[{k:'debuffRand',n:2}]}),
  P('cleffa','삐',173,'페어리',1,1,2,{bc:[{k:'healFace',n:2}]}),
  P('igglybuff','푸푸린',174,'페어리',1,1,1,{kw:['shield']}),
  P('aipom','에이팜',190,'노말',2,1,3,{kw:['windfury']}),
  P('dunsparce','노고치',206,'노말',2,2,4),
  P('porygon','폴리곤',137,'노말',2,1,3,{bc:[{k:'discount',n:1}]}),
  P('porygon2','폴리곤2',233,'노말',2,4,5,{from:'porygon',r:'R',bc:[{k:'randomCard',n:2}]}),
  P('stantler','노라키',234,'노말',4,3,4,{r:'U',bc:[{k:'debuffAll',n:1}]}),
  P('smeargle','루브도',235,'노말',2,1,2,{bc:[{k:'randomCard',kind:'move'}]}),
  P('miltank','밀탱크',241,'노말',4,2,6,{r:'R',kw:['taunt'],tr:[{on:'selfAttack',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  // 독 — 맹독
  P('ekans','아보',23,'독',2,2,2,{kw:['poison']}),
  P('arbok','아보크',24,'독',2,5,5,{from:'ekans',kw:['poison']}),
  P('zubat','주뱃',41,'독',1,1,2,{kw:['poison']}),
  P('golbat','골뱃',42,'독',2,4,4,{from:'zubat',kw:['poison','charge']}),
  P('grimer','질퍽이',88,'독',2,2,3,{tr:[{on:'skill',fx:[{k:'debuffRand',n:1}]}]}),
  P('muk','질뻐기',89,'독',3,5,8,{from:'grimer',r:'E',core:true,kw:['poison','taunt'],tr:[{on:'allySummon',type:'독',fx:[{k:'dmgRand',n:1}]}]}),
  P('koffing','또가스',109,'독',2,1,3,{dr:[{k:'aoe',n:1}]}),
  P('weezing_b','독수의 또도가스',110,'독',3,3,6,{from:'koffing',r:'E',core:true,tr:[{on:'allyDeath',fx:[{k:'aoe',n:1}]}]}),
  P('weezing','또도가스',110,'독',2,4,6,{from:'koffing',dr:[{k:'aoe',n:2}]}),
  P('crobat','크로뱃',169,'독',2,4,4,{from:'golbat',r:'R',kw:['poison','windfury']}),
  P('nidoranm','니드런♂',32,'독',1,2,1,{tr:[{on:'enemyDeath',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('nidorino','니드리노',33,'독',2,4,5,{from:'nidoranm',kw:['rage']}),
  P('nidoking','니드킹',34,'땅',3,8,8,{from:'nidorino',r:'E',kw:['rage'],bc:[{k:'armor',n:3}]}),
  P('qwilfish','침바루',211,'독',2,1,2,{bc:[{k:'selfKw',kw:'poison',need:['독'],ally:true}],dr:[{k:'dmgRand',n:1}]}),
  // 바위 · 땅 — 방어막
  P('geodude','꼬마돌',74,'바위',2,2,4,{bc:[{k:'armor',n:1}]}),
  P('graveler','데구리',75,'바위',2,5,7,{from:'geodude',bc:[{k:'armor',n:2}]}),
  P('golem','딱구리',76,'바위',4,8,10,{from:'graveler',kw:['taunt'],bc:[{k:'armor',n:3}]}),
  P('onix','롱스톤',95,'바위',4,4,7,{r:'U',kw:['taunt'],bc:[{k:'armor',n:1}]}),
  P('onix_b','웅의 롱스톤',95,'바위',4,2,7,{r:'E',core:true,kw:['taunt'],tr:[{on:'allyDamaged',fx:[{k:'armor',n:1}]}]}),
  P('rhydon','코뿌리',112,'땅',3,5,7,{from:'rhyhorn',r:'R',core:true,bc:[{k:'atkFromArmor'}]}),
  P('larvitar','애버라스',246,'바위',1,1,4,{tr:[{on:'skill',fx:[{k:'armor',n:1}]}]}),
  P('pupitar','데기라스',247,'바위',2,2,6,{from:'larvitar',kw:['taunt']}),
  P('tyranitar','마기라스',248,'바위',4,8,8,{from:'pupitar',r:'E',bc:[{k:'sandstorm',n:2}]}),
  P('phanpy','코코리',231,'땅',1,2,2,{tr:[{on:'skill',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('donphan','코리갑',232,'땅',2,4,5,{from:'phanpy',tr:[{on:'selfAttack',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('shuckle','단단지',213,'바위',2,1,8,{kw:['taunt'],bc:[{k:'armor',n:1}]}),
  P('sudowoodo','꼬지모',185,'바위',3,4,5,{r:'U',kw:['stealth'],bc:[{k:'armor',n:2}]}),
  P('corsola','코산호',222,'바위',2,2,4,{bc:[{k:'armor',n:1},{k:'healFace',n:3}]}),
  P('wooper','우파',194,'땅',1,1,4),
  P('quagsire','누오',195,'땅',2,4,7,{from:'wooper',r:'R',core:true,kw:['taunt'],tr:[{on:'turnEnd',fx:[{k:'armor',n:1}]}]}),
  // 강철 — 철벽
  P('steelix','강철톤',208,'강철',3,4,8,{from:'onix',r:'R',kw:['taunt','tough'],tr:[{on:'skill',fx:[{k:'buffSelf',a:0,h:1}]}]}),
  P('scizor','핫삼',212,'강철',2,5,4,{from:'scyther',r:'E',core:true,kw:['tough'],tr:[{on:'selfAttack',fx:[{k:'armor',n:2}]}]}),
  P('forretress','쏘콘',205,'강철',2,3,7,{from:'pineco',kw:['tough'],bc:[{k:'armor',n:2}],tr:[{on:'skill',fx:[{k:'armor',n:1}]}]}),
  P('skarmory','무장조',227,'강철',4,3,5,{r:'E',core:true,kw:['tough'],tr:[{on:'allyDamaged',type:'강철',fx:[{k:'debuffRand',n:1,need:['강철'],ally:true}]}]}),
  // 악 — 기습
  P('houndour','델빌',228,'악',2,3,3,{kw:['stealth'],tr:[{on:'skill',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('houndoom','헬가',229,'악',2,5,4,{from:'houndour',r:'E',core:true,kw:['stealth'],tr:[{on:'selfAttack',fx:[{k:'discard',n:1}]}]}),
  P('sneasel','포푸니',215,'악',2,3,3,{r:'R',core:true,kw:['stealth','chill'],tr:[{on:'enemyDeath',fx:[{k:'stealthSelf'}]}]}),
  P('murkrow','니로우',198,'악',2,3,3,{kw:['stealth'],bc:[{k:'steal',n:1,need:['악'],ally:true}]}),
  P('umbreon','블래키',197,'악',3,3,7,{from:'eevee',r:'R',kw:['stealth'],bc:[{k:'debuffAll',n:1}]}),
  P('karen_umbreon','카렌의 블래키',197,'악',3,3,6,{from:'eevee',r:'E',core:true,kw:['stealth'],tr:[{on:'skill',fx:[{k:'discard',n:1}]}]}),
  // 로켓단: 잠복해서 훔치는 기습 (노말 타입이지만 기습 컨셉)
  P('rocket_meowth','로켓단의 나옹',52,'노말',2,2,3,{r:'U',kw:['stealth'],bc:[{k:'steal',n:1,need:['악','노말'],ally:true}]}),
  P('rocket_persian','로켓단의 페르시온',53,'노말',2,5,4,{from:'rocket_meowth',r:'R',kw:['stealth'],tr:[{on:'selfAttack',fx:[{k:'steal',n:1}]}]}),
  P('gligar','글라이거',207,'땅',3,3,4,{r:'U',kw:['stealth'],bc:[{k:'selfKw',kw:'poison',need:['악'],ally:true}]}),
  P('diglett','디그다',50,'땅',1,1,1,{kw:['charge']}),
  P('dugtrio','닥트리오',51,'땅',1,5,3,{from:'diglett',kw:['charge']}),
  P('rhyhorn','뿔카노',111,'땅',4,4,5,{kw:['rage']}),
  P('cubone','탕구리',104,'땅',1,1,3,{dr:[{k:'dmgRand',n:2}]}),
  P('marowak','텅구리',105,'땅',2,4,5,{from:'cubone',kw:['shield'],tr:[{on:'allyDeath',fx:[{k:'buffSelf',a:2,h:0}]}]}),
  P('aerodactyl','프테라',142,'바위',5,5,4,{r:'R',bc:[{k:'selfKw',kw:'charge',need:['바위','땅'],ally:true},{k:'armor',n:2,need:['바위','땅'],ally:true}]}),
  // 격투 — 근성
  P('machop','알통몬',66,'격투',2,2,3,{kw:['rage'],tr:[{on:'selfDamaged',fx:[{k:'armor',n:1}]}]}),
  P('machoke','근육몬',67,'격투',2,5,6,{from:'machop',kw:['rage']}),
  P('machamp','괴력몬',68,'격투',3,9,9,{from:'machoke',kw:['rage']}),
  P('mankey','망키',56,'격투',1,2,2,{kw:['rage']}),
  P('primeape_b','비주기의 성원숭',57,'격투',2,4,4,{from:'mankey',r:'E',core:true,kw:['rage'],tr:[{on:'selfDamaged',fx:[{k:'dmgRand',n:1}]}]}),
  P('hitmonlee','시라소몬',106,'격투',4,3,3,{r:'U',kw:['charge'],bc:[{k:'buffSelf',a:3,h:0,need:['격투'],ally:true}]}),
  P('hitmontop','카포에라',237,'격투',4,3,5,{r:'U',kw:['rage'],tr:[{on:'selfAttack',fx:[{k:'dmgRand',n:2,need:['격투'],ally:true}]}]}),
  P('hitmonchan','홍수몬',107,'격투',4,3,4,{r:'U',kw:['rage'],bc:[{k:'buffSelf',a:1,h:2,need:['격투'],ally:true}]}),
  P('tyrogue','배루키',236,'격투',2,1,2,{kw:['rage'],bc:[{k:'tutorType',type:'격투',disc:0}]}),
  P('teddiursa','깜지곰',216,'노말',1,1,3,{kw:['rage'],tr:[{on:'selfDamaged',fx:[{k:'buffSelf',a:0,h:1}]}]}),
  P('ursaring','링곰',217,'노말',2,5,6,{from:'teddiursa',r:'E',core:true,kw:['rage'],tr:[{on:'enemyDeath',fx:[{k:'buffSelf',a:1,h:1}]}]}),
  // 에스퍼 — 예지
  P('abra','캐이시',63,'에스퍼',1,0,2,{bc:[{k:'draw',n:1}]}),
  P('kadabra','윤겔라',64,'에스퍼',2,4,4,{from:'abra',bc:[{k:'dmgRand',n:2}]}),
  P('alakazam','후딘',65,'에스퍼',3,6,5,{from:'kadabra',r:'E',bc:[{k:'draw',n:1}]}),
  P('alakazam_b','초련의 후딘',65,'에스퍼',4,5,6,{from:'kadabra',r:'E',core:true,tr:[{on:'draw',fx:[{k:'dmgRand',n:1}]}]}),
  P('mrmime','마임맨',122,'에스퍼',3,2,6,{r:'R',core:true,kw:['taunt'],tr:[{on:'turnEnd',handMax:3,fx:[{k:'draw',n:1,need:['에스퍼'],ally:true}]}]}),
  P('natu','네이티',177,'에스퍼',1,1,3,{tr:[{on:'skill',fx:[{k:'discount',n:1}]}]}),
  P('xatu','네이티오',178,'에스퍼',2,3,4,{from:'natu',bc:[{k:'discount',n:2}]}),
  P('espeon','에브이',196,'에스퍼',2,4,4,{from:'eevee',r:'R',handAtk:3}),
  P('lugia','루기아',249,'에스퍼',8,6,9,{r:'L',core:true,kw:['shield'],bc:[{k:'debuffAll',n:1}],tr:[{on:'turnEnd',fx:[{k:'draw',n:1}]}]}),
  P('mew','뮤',151,'에스퍼',5,5,5,{r:'L',kw:['shield'],bc:[{k:'draw',n:1}]}),
  P('mewtwo','뮤츠',150,'에스퍼',8,8,8,{r:'L',bc:[{k:'aoe',n:2}]}),
  P('slowpoke','야돈',79,'물',2,2,5,{tr:[{on:'skill',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('slowking','야도킹',199,'에스퍼',2,4,6,{from:'slowpoke',r:'E',core:true,bc:[{k:'draw',n:1}],tr:[{on:'turnEnd',fx:[{k:'discount',n:1}]}]}),
  P('unown','안농',201,'에스퍼',1,1,1,{dr:[{k:'draw',n:1}]}),
  P('wobbuffet','마자용',202,'에스퍼',3,0,6,{r:'R',kw:['taunt'],tr:[{on:'selfDamaged',fx:[{k:'dmgRand',n:1}]}]}),
  P('girafarig','키링키',203,'에스퍼',4,3,5,{r:'U',kw:['windfury']}),
  // 고스트 — 저주
  P('gastly','고오스',92,'고스트',1,3,3,{bc:[{k:'selfDmg',n:1}]}),
  P('haunter','고우스트',93,'고스트',2,6,6,{from:'gastly',bc:[{k:'selfDmg',n:2}],tr:[{on:'faceDamaged',fx:[{k:'dmgRand',n:1}]}]}),
  P('gengar','팬텀',94,'고스트',3,9,8,{from:'haunter',r:'E',bc:[{k:'dmgRand',n:3}]}),
  P('misdreavus','무우마',200,'고스트',2,3,5,{r:'R',core:true,tr:[{on:'allyDeath',type:'고스트',fx:[{k:'face',n:3}]}]}),
  P('gengar_b','국화의 팬텀',94,'고스트',4,6,6,{from:'haunter',r:'E',core:true,tr:[{on:'faceDamaged',fx:[{k:'dmgRand',n:2}]}]}),
  // 드래곤 — 대형
  P('dratini','미뇽',147,'드래곤',2,2,3,{tr:[{on:'skill',fx:[{k:'buffSelf',a:0,h:1}]}]}),
  P('dragonair','신뇽',148,'드래곤',2,5,5,{from:'dratini',r:'E',core:true,kw:['shield'],tr:[{on:'turnEnd',fx:[{k:'discount',n:1,big:true}]}]}),
  P('kingdra','킹드라',230,'드래곤',3,7,7,{from:'seadra',r:'E',core:true,tr:[{on:'turnEnd',fx:[{k:'dmgRand',n:2}]}]}),
  P('dragonite','망나뇽',149,'드래곤',4,10,10,{from:'dragonair',r:'E',kw:['charge']}),
  // 대형 보강: 목호·이향 포켓몬과 용 기술 (1·2세대 드래곤 포켓몬은 이미 다 있음)
  P('lance_gyarados','목호의 갸라도스',130,'물',6,8,8,{r:'R',kw:['taunt'],bc:[{k:'aoe',n:2,need:['드래곤'],ally:true}]}),
  P('lance_aerodactyl','목호의 프테라',142,'바위',4,5,4,{r:'U',kw:['charge'],tr:[{on:'skill',fx:[{k:'buffSelf',a:1,h:1}]}]}),
  // 철벽 보강: 규리의 포켓몬
  P('jasmine_steelix','규리의 강철톤',208,'강철',4,4,8,{from:'onix',r:'E',core:true,kw:['taunt','tough'],tr:[{on:'turnEnd',fx:[{k:'armor',n:1}]}]}),
  P('jasmine_magneton','규리의 레어코일',82,'전기',3,2,5,{r:'R',kw:['tough'],bc:[{k:'buffType',types:['강철'],a:1,h:1}]}),
  // 비어 있던 1세대 35종 (타입 컨셉에 맞춰)
  // 물량(벌레)
  P('weedle','뿔충이',13,'벌레',1,1,2,{kw:['poison'],tr:[{on:'allySummon',type:'벌레',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('kakuna','딱충이',14,'벌레',1,0,5,{from:'weedle',kw:['taunt'],bc:[{k:'summon',id:'weedle',n:1}]}),
  P('beedrill','독침붕',15,'벌레',2,5,5,{from:'kakuna',r:'R',kw:['windfury'],tr:[{on:'allySummon',type:'벌레',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('venonat','콘팡',48,'벌레',1,1,3,{tr:[{on:'allySummon',type:'벌레',fx:[{k:'buffSelf',a:0,h:1}]}]}),
  P('venomoth','도나리',49,'벌레',2,3,4,{from:'venonat',r:'U',kw:['poison']}),
  // 맹독(독)
  P('nidoranf','니드런♀',29,'독',1,1,2,{tr:[{on:'allySummon',type:'독',fx:[{k:'buffSelf',a:0,h:1}]}]}),
  P('nidorina','니드리나',30,'독',2,3,6,{from:'nidoranf',kw:['taunt']}),
  P('nidoqueen','니드퀸',31,'독',3,6,9,{from:'nidorina',r:'E',kw:['taunt'],bc:[{k:'buffType',types:['독'],a:1,h:1}]}),
  P('tentacool','왕눈해',72,'독',2,1,4,{kw:['poison']}),
  P('tentacruel','독파리',73,'독',2,4,6,{from:'tentacool',r:'R',kw:['poison'],tr:[{on:'turnEnd',fx:[{k:'debuffRand',n:1}]}]}),
  // 성장(풀)
  P('weepinbell','우츠동',70,'풀',2,4,4,{from:'bellsprout'}),
  P('victreebel','우츠보트',71,'풀',3,7,6,{from:'weepinbell',r:'R',bc:[{k:'dmgRand',n:2}]}),
  P('exeggcute','아라리',102,'풀',1,1,3,{tr:[{on:'skill',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  // 방어막(바위·땅)
  P('sandshrew','모래두지',27,'땅',1,1,3,{bc:[{k:'armor',n:1}]}),
  P('sandslash','고지',28,'땅',2,4,6,{from:'sandshrew',bc:[{k:'armor',n:2}]}),
  P('omanyte','암나이트',138,'바위',1,1,4),
  P('omastar','암스타',139,'바위',3,4,7,{from:'omanyte',r:'R',kw:['taunt'],bc:[{k:'armor',n:2}]}),
  P('kabuto','투구',140,'바위',2,2,4,{bc:[{k:'armor',n:1}]}),
  P('kabutops','투구푸스',141,'바위',3,5,4,{from:'kabuto',r:'R',kw:['charge'],tr:[{on:'selfAttack',fx:[{k:'armor',n:1}]}]}),
  // 근성(격투)
  P('poliwrath','강챙이',62,'격투',3,8,8,{from:'poliwhirl',r:'R',kw:['rage'],bc:[{k:'buffType',types:['격투'],a:1,h:0}]}),
  // 예지(에스퍼)
  P('slowbro','야도란',80,'에스퍼',2,4,7,{from:'slowpoke',r:'R',kw:['taunt'],bc:[{k:'draw',n:1}]}),
  P('drowzee','슬리프',96,'에스퍼',2,1,4,{bc:[{k:'freezeRand',n:1}]}),
  P('hypno','슬리퍼',97,'에스퍼',2,4,5,{from:'drowzee',r:'R',tr:[{on:'skill',fx:[{k:'freezeRand',n:1}]}]}),
  // 회복(물)
  P('krabby','크랩',98,'물',1,2,2),
  P('kingler','킹크랩',99,'물',2,6,4,{from:'krabby',r:'U'}),
  P('goldeen','콘치',118,'물',1,2,1),
  P('seaking','왕콘치',119,'물',2,4,5,{from:'goldeen'}),
  // 중립(노말·비행·페어리)
  P('spearow','깨비참',21,'비행',1,2,1),
  P('fearow','깨비드릴조',22,'비행',2,5,3,{from:'spearow',kw:['charge']}),
  P('doduo','두두',84,'비행',2,2,2,{kw:['charge']}),
  P('dodrio','두트리오',85,'비행',2,3,4,{from:'doduo',r:'U',kw:['windfury']}),
  P('farfetchd','파오리',83,'비행',2,3,3,{r:'U',kw:['charge']}),
  P('clefable','픽시',36,'페어리',3,4,7,{from:'clefairy',r:'R',kw:['taunt'],bc:[{k:'healFace',n:4}]}),
  P('wigglytuff','푸크린',40,'페어리',2,4,6,{from:'jigglypuff',r:'U',kw:['shield','taunt']}),
  P('lickitung','내루미',108,'노말',3,2,7,{r:'U',kw:['taunt']}),
];
/* 포켓몬 외 카드: kind — move 기술 · item 아이템 · supporter 서포터(한 턴 1장) · tool 포켓몬의 도구 · stadium 경기장
   target — enemy-any(상대 포켓몬·트레이너) · enemy-unit(상대 포켓몬) · ally-any(내 포켓몬·트레이너) · ally-unit(내 포켓몬) */
const T=(kind,id,name,art,cost,r,o)=>Object.assign({id,name,art,cost,r,kind,type:null,target:null,fx:[]},o);
const TRAINERS=[
  // 기술
  T('move','quickattack','전광석화','💨',1,'C',{type:'노말',target:'enemy-any',fx:[{k:'dmg',n:1},{k:'draw',n:1}]}),
  T('move','hyperbeam','파괴광선','💥',7,'E',{type:'노말',target:'enemy-any',fx:[{k:'dmg',n:8},{k:'recharge',n:2}]}),
  T('move','ember','불꽃세례','🔥',1,'C',{type:'불꽃',target:'enemy-any',fx:[{k:'dmg',n:2},{k:'face',n:1,need:['불꽃']}]}),
  T('move','flamethrower','화염방사','🔥',3,'U',{type:'불꽃',target:'enemy-any',fx:[{k:'dmg',n:4},{k:'face',n:1,need:['불꽃']}]}),
  T('move','fireblast','불대문자','☄️',5,'R',{type:'불꽃',target:'enemy-any',fx:[{k:'dmg',n:6},{k:'face',n:2,need:['불꽃']}]}),
  T('move','watergun','물대포','💧',2,'C',{type:'물',target:'enemy-any',fx:[{k:'dmg',n:2},{k:'freeze'},{k:'healFace',n:2,need:['물','얼음']}]}),
  T('move','icebeam','냉동빔','🧊',3,'U',{type:'얼음',target:'enemy-any',fx:[{k:'dmg',n:3},{k:'freeze'},{k:'draw',n:1,need:['물','얼음']}]}),
  T('move','raindance','비바라기','🌧️',2,'U',{type:'물',fx:[{k:'healAll',n:2},{k:'healFace',n:2},{k:'draw',n:1,need:['물']}]}),
  T('move','surf','파도타기','🏄',4,'R',{type:'물',fx:[{k:'aoe',n:2},{k:'healFace',n:3}]}),
  T('move','powdersnow','눈싸라기','❄️',1,'C',{type:'얼음',fx:[{k:'freezeRand',n:1},{k:'draw',n:1,need:['얼음']}]}),
  T('move','aurorabeam','오로라빔','🌈',2,'U',{type:'얼음',target:'enemy-unit',fx:[{k:'dmg',n:2},{k:'weaken',n:2,need:['얼음']}]}),
  T('move','blizzard','눈보라','🌨️',6,'E',{type:'얼음',fx:[{k:'aoe',n:2},{k:'freezeAll'}]}),
  T('move','vinewhip','덩굴채찍','🌿',1,'C',{type:'풀',target:'enemy-any',fx:[{k:'dmg',n:2},{k:'healFace',n:2,need:['풀']}]}),
  T('move','leechseed','씨뿌리기','🌱',2,'C',{type:'풀',target:'enemy-any',fx:[{k:'dmg',n:3},{k:'healFace',n:2}]}),
  T('move','growth','성장','🌳',2,'U',{fx:[{k:'ramp',n:1},{k:'draw',n:1,need:['풀']}]}),
  T('move','solarbeam','솔라빔','☀️',4,'R',{type:'풀',target:'enemy-any',fx:[{k:'dmg',n:5},{k:'healFace',n:3,need:['풀']}]}),
  T('move','thundershock','전기쇼크','⚡',2,'C',{type:'전기',target:'enemy-any',fx:[{k:'dmg',n:2},{k:'dmgRand',n:1,need:['전기']}]}),
  T('move','thunderbolt','10만볼트','⚡',3,'U',{type:'전기',target:'enemy-any',fx:[{k:'dmg',n:4},{k:'dmgRand',n:1,need:['전기']}]}),
  T('move','thunder','번개','🌩️',5,'E',{type:'전기',fx:[{k:'dmgRand',n:2},{k:'dmgRand',n:2},{k:'dmgRand',n:2},{k:'dmgRand',n:3,need:['전기']}]}),
  T('move','irondefense','철벽','🛡️',3,'U',{fx:[{k:'armor',n:5},{k:'draw',n:1}]}),
  T('move','earthquake','지진','🌋',5,'E',{type:'땅',fx:[{k:'aoe',n:2},{k:'armor',n:3,need:['바위','땅']}]}),
  T('move','crosschop','크로스촙','👊',2,'C',{type:'격투',target:'enemy-any',fx:[{k:'dmg',n:3},{k:'armor',n:2,need:['격투']}]}),
  T('move','bulkup','벌크업','💪',2,'U',{target:'ally-unit',fx:[{k:'buff',a:2,h:1,kw:'rage'}]}),
  T('move','sludgebomb','오물폭탄','🟣',4,'R',{type:'독',target:'enemy-unit',text:'상대 포켓몬 하나에게 독 타입 피해 3, 내 독 포켓몬이 있으면 쓰러뜨림',fx:[{k:'dmg',n:3},{k:'destroy',need:['독']}]}),
  T('move','psychic','사이코키네시스','🔮',3,'U',{type:'에스퍼',target:'enemy-any',fx:[{k:'dmg',n:4},{k:'draw',n:1,need:['에스퍼']}]}),
  T('move','shadowball','섀도볼','🌑',2,'U',{type:'고스트',target:'enemy-any',fx:[{k:'dmg',n:4},{k:'selfDmg',n:2},{k:'draw',n:1,need:['고스트']}]}),
  T('move','curse','저주','🕯️',1,'C',{fx:[{k:'selfDmg',n:2},{k:'draw',n:2}]}),
  T('move','thief','도둑질','🦹',1,'U',{type:'악',fx:[{k:'steal',n:1},{k:'discard',n:1,need:['악']}]}),
  T('move','feintattack','속여때리기','🌘',1,'C',{type:'악',target:'enemy-any',fx:[{k:'dmg',n:2}]}),
  T('move','crunch','깨물어부수기','🦷',3,'U',{type:'악',target:'enemy-unit',text:'상대 포켓몬 하나에게 악 타입 피해 3, 내 악 포켓몬이 있으면 공격 -2',fx:[{k:'dmg',n:3},{k:'weaken',n:2,need:['악']}]}),
  T('move','metalclaw','메탈크로우','🔩',1,'C',{type:'강철',target:'ally-unit',fx:[{k:'buff',a:2,h:0,kw:'tough'},{k:'armor',n:2,need:['강철']}]}),
  T('move','nightshade','나이트헤드','🌘',2,'U',{type:'고스트',target:'enemy-any',fx:[{k:'dmgByLost'}]}),
  T('move','outrage','역린','🐲',4,'R',{type:'드래곤',fx:[{k:'aoeAll',n:3}]}),
  // v20 작은 컨셉 보강
  T('move','confuseray','이상한빛','🌀',1,'C',{type:'고스트',target:'enemy-unit',fx:[{k:'weaken',n:2},{k:'draw',n:1,need:['고스트']}]}),
  T('move','lick','핥기','👅',1,'C',{type:'고스트',target:'enemy-unit',fx:[{k:'dmg',n:2},{k:'freeze',need:['고스트']}]}),
  T('move','destinybond','길동무','🔗',4,'R',{type:'고스트',target:'enemy-unit',fx:[{k:'dmg',n:3},{k:'destroy',need:['고스트']}]}),
  T('move','spite','원한','😤',1,'U',{type:'고스트',fx:[{k:'discard',n:1},{k:'selfDmg',n:1}]}),
  T('move','acid','용해액','🧪',1,'C',{type:'독',target:'enemy-unit',fx:[{k:'dmg',n:2},{k:'weaken',n:1,need:['독']}]}),
  T('move','bite','물기','🦷',1,'C',{type:'악',target:'enemy-unit',fx:[{k:'dmg',n:2},{k:'discard',n:1,need:['악']}]}),
  T('move','pursuit','따라가때리기','🏃',2,'U',{type:'악',target:'enemy-any',fx:[{k:'dmg',n:3},{k:'steal',n:1,need:['악']}]}),
  T('move','karatechop','태권당수','🥋',1,'C',{type:'격투',target:'enemy-unit',fx:[{k:'dmg',n:2},{k:'armor',n:1,need:['격투']}]}),
  T('move','dynamicpunch','폭발펀치','💥',4,'R',{type:'격투',target:'enemy-unit',fx:[{k:'dmg',n:5},{k:'freeze',need:['격투']}]}),
  T('move','pinmissile','바늘미사일','📍',2,'U',{type:'벌레',fx:[{k:'dmgRand',n:1},{k:'dmgRand',n:1,need:['벌레']}]}),
  T('move','gyroball','자이로볼','⚙️',3,'U',{type:'강철',target:'enemy-unit',fx:[{k:'dmg',n:3},{k:'armor',n:3,need:['강철']}]}),
  T('move','spikes','압정뿌리기','📌',2,'U',{type:'강철',fx:[{k:'aoe',n:1},{k:'armor',n:2,need:['강철']}]}),
  T('move','dragonbreath','용의숨결','🐉',2,'C',{type:'드래곤',target:'enemy-unit',fx:[{k:'dmg',n:2},{k:'freeze',need:['드래곤']}]}),
  T('move','twister','회오리','🌪️',3,'U',{type:'드래곤',fx:[{k:'aoe',n:1},{k:'draw',n:1,need:['드래곤']}]}),
  T('move','dragondance','용의춤','💫',1,'U',{type:'드래곤',target:'ally-unit',fx:[{k:'buff',a:2,h:0},{k:'discount',n:1,big:true,need:['드래곤']}]}),
  T('move','steelwing','강철날개','🪽',1,'C',{type:'강철',target:'ally-unit',fx:[{k:'buff',a:0,h:3,kw:'tough'}]}),
  T('move','irontail','아이언테일','🔨',3,'U',{type:'강철',target:'enemy-unit',fx:[{k:'dmg',n:3},{k:'weaken',n:2,need:['강철']}]}),
  // 아이템
  T('item','potion','상처약','potion',1,'C',{target:'ally-any',fx:[{k:'heal',n:4}]}),
  T('item','nevermeltice','녹지않는얼음','never-melt-ice',1,'U',{target:'ally-unit',fx:[{k:'buff',a:1,h:1,kw:'chill'}]}),
  T('item','magnet','자석','magnet',1,'U',{target:'ally-unit',fx:[{k:'buff',a:1,h:1,kw:'tough'}]}),
  T('item','cleansetag','순결의부적','cleanse-tag',1,'U',{fx:[{k:'healFace',n:4},{k:'draw',n:1,need:['고스트']}]}),
  T('item','metalpowder','메탈파우더','metal-powder',1,'U',{fx:[{k:'armor',n:2},{k:'draw',n:1,need:['강철']}]}),
  T('item','dragonscale','용의비늘','dragon-scale',2,'U',{target:'ally-unit',fx:[{k:'buff',a:1,h:2},{k:'discount',n:1,big:true,need:['드래곤']}]}),
  T('item','superpotion','좋은상처약','super-potion',2,'U',{target:'ally-unit',fx:[{k:'fullheal'}]}),
  T('item','pokeball','몬스터볼','poke-ball',1,'C',{fx:[{k:'tutor',n:1}]}),
  T('item','greatball','슈퍼볼','great-ball',3,'U',{fx:[{k:'tutor',n:2}]}),
  T('item','rarecandy','이상한사탕','rare-candy',2,'R',{target:'ally-unit',evo:true,fx:[{k:'buff',a:2,h:2}]}),
  T('item','revive','기력의조각','revive',2,'U',{fx:[{k:'revive'}]}),
  T('item','xattack','플러스파워','x-attack',1,'C',{target:'ally-unit',fx:[{k:'tmpAtk',n:3}]}),
  // 서포터 (한 턴에 1장)
  T('supporter','research','오박사의 연구','tr:oak',3,'U',{fx:[{k:'draw',n:2}]}),
  T('supporter','nurse','간호순','tr:nurse',3,'U',{fx:[{k:'healAll',n:3},{k:'healFace',n:3}]}),
  T('supporter','rocket','로켓단','tr:teamrocket',2,'U',{fx:[{k:'discard',n:1},{k:'draw',n:1}]}),
  T('supporter','brock','웅','tr:brock',2,'R',{target:'ally-unit',fx:[{k:'buff',a:1,h:2,kw:'taunt'},{k:'armor',n:2}]}),
  T('supporter','pryce','류옹','tr:pryce',3,'R',{fx:[{k:'buffType',types:['얼음'],a:1,h:2},{k:'freezeRand',n:1}]}),
  T('supporter','lorelei','칸나','tr:lorelei',3,'R',{fx:[{k:'tutorType',type:'얼음',disc:1},{k:'draw',n:1}]}),
  T('supporter','misty','이슬','tr:misty',3,'R',{fx:[{k:'draw',n:1},{k:'buffType',types:['물','얼음'],a:1,h:1}]}),
  T('supporter','surge','마티스','tr:ltsurge',3,'R',{type:'전기',fx:[{k:'dmgRand',n:2},{k:'dmgRand',n:2}]}),
  T('supporter','erika','민화','tr:erika',2,'R',{fx:[{k:'ramp',n:1},{k:'healAll',n:2}]}),
  T('supporter','koga','독수','tr:koga',2,'R',{fx:[{k:'buffType',types:['독'],a:1,h:0,kw:'poison'},{k:'draw',n:1}]}),
  T('supporter','sabrina','초련','tr:sabrina',3,'R',{fx:[{k:'draw',n:1},{k:'buffType',types:['에스퍼'],a:1,h:1}]}),
  T('supporter','blaine','강연','tr:blaine',3,'R',{fx:[{k:'buffType',types:['불꽃'],a:1,h:1},{k:'face',n:2}]}),
  T('supporter','giovanni','비주기','tr:giovanni',3,'R',{fx:[{k:'armor',n:3},{k:'buffAll',n:1}]}),
  T('supporter','jasmine','규리','tr:jasmine',3,'R',{fx:[{k:'buffType',types:['강철'],a:1,h:2},{k:'armor',n:1}]}),
  T('supporter','karen','카렌','tr:karen',3,'R',{fx:[{k:'buffType',types:['악'],a:2,h:0},{k:'discard',n:1}]}),
  T('supporter','morty','유빈','tr:morty',2,'R',{fx:[{k:'buffType',types:['고스트'],a:2,h:0},{k:'selfDmg',n:2}]}),
  T('supporter','clair','이향','tr:clair',2,'R',{fx:[{k:'tutorType',type:'드래곤',disc:2}]}),
  T('supporter','lance','목호','tr:lance',3,'R',{fx:[{k:'buffType',types:['드래곤'],a:1,h:1},{k:'discount',n:1,big:true}]}),
  T('supporter','chuck','사도','tr:chuck',2,'R',{fx:[{k:'buffType',types:['격투'],a:1,h:1},{k:'draw',n:1}]}),
  T('supporter','bugsy','호일','tr:bugsy',3,'R',{fx:[{k:'summon',id:'caterpie',n:1},{k:'draw',n:1}]}),
  T('supporter','mrfuji','후지노인','👴',3,'R',{fx:[{k:'healFace',n:5},{k:'buffType',types:['고스트'],a:1,h:1}]}),
  T('supporter','channeler','기도사','🙏',2,'U',{fx:[{k:'selfDmg',n:2},{k:'tutorType',type:'고스트',disc:1}]}),
  // 포켓몬의 도구 (포켓몬마다 1개)
  T('tool','focussash','기합의띠','focus-sash',1,'U',{target:'ally-unit',fx:[{k:'attach'}],tool:'쓰러질 만큼 피해를 받으면 한 번만 체력 1로 버틴다',short:'1번 버티기'}),
  T('tool','leftovers','먹다남은음식','leftovers',1,'R',{target:'ally-unit',fx:[{k:'attach'}],tool:'내 턴이 시작될 때마다 체력 2 회복',short:'턴 시작 회복 2'}),
  T('tool','choiceband','구애머리띠','choice-band',2,'U',{target:'ally-unit',fx:[{k:'attach'}],tool:'공격력 +2',short:'공격 +2'}),
  T('tool','rockyhelmet','울퉁불퉁멧','rocky-helmet',2,'R',{target:'ally-unit',fx:[{k:'attach'}],tool:'이 포켓몬을 공격한 포켓몬에게 피해 2',short:'반사 피해 2'}),
  // 경기장 (양쪽 모두에게 적용, 새 경기장이 나오면 바뀜)
  T('stadium','powerplant','무인발전소','🏭',2,'R',{fx:[{k:'stadium'}],types:['전기'],stadium:'모든 전기 포켓몬의 공격력 +1',short:'전기 공격 +1'}),
  T('stadium','garden','무지개시티 정원','🌷',2,'R',{fx:[{k:'stadium'}],types:['풀','벌레'],stadium:'턴이 시작될 때 그 턴 플레이어의 풀·벌레 포켓몬 체력 2 회복',short:'풀·벌레 턴마다 회복 2'}),
  T('stadium','pewter','회색시티 체육관','🏔️',2,'R',{fx:[{k:'stadium'}],types:['바위','땅'],stadium:'모든 바위·땅 포켓몬의 체력 +2',short:'바위·땅 체력 +2'}),
  T('stadium','tower','포켓몬타워','🕯️',1,'R',{fx:[{k:'stadium'}],types:['고스트'],stadium:'모든 고스트 포켓몬의 공격력 +1',short:'고스트 공격 +1'}),
  T('stadium','icepath','얼음샛길','🧊',2,'R',{fx:[{k:'stadium'}],types:['얼음'],stadium:'모든 얼음 포켓몬의 체력 +2',short:'얼음 체력 +2'}),
  T('stadium','dojo','격투도장','🥋',2,'R',{fx:[{k:'stadium'}],types:['격투'],stadium:'모든 격투 포켓몬의 공격력 +1',short:'격투 공격 +1'}),
  T('stadium','dragonsden','용의 굴','🐉',2,'R',{fx:[{k:'stadium'}],types:['드래곤'],stadium:'모든 드래곤 포켓몬의 공격력 +1',short:'드래곤 공격 +1'}),
  T('stadium','lighthouse','담청시티 등대','🗼',2,'R',{fx:[{k:'stadium'}],types:['강철'],stadium:'모든 강철 포켓몬의 체력 +2',short:'강철 체력 +2'}),
  T('stadium','hideout','로켓단 아지트','🏴',2,'R',{fx:[{k:'stadium'}],types:['악'],stadium:'모든 악 포켓몬의 공격력 +1',short:'악 공격 +1'}),
  T('stadium','nationalpark','자연공원','🌳',2,'R',{fx:[{k:'stadium'}],types:['벌레'],stadium:'모든 벌레 포켓몬의 체력 +1',short:'벌레 체력 +1'}),
  // 핵심 카드 — 아이템 · 도구
  T('item','firestone','불꽃의돌','fire-stone',1,'R',{core:true,target:'ally-unit',only:['불꽃'],fx:[{k:'buff',a:3,h:1,kw:'charge'}]}),
  T('item','waterstone','물의돌','water-stone',1,'R',{core:true,target:'enemy-unit',fx:[{k:'freeze'},{k:'draw',n:1}]}),
  T('item','leafstone','리프의돌','leaf-stone',3,'R',{core:true,target:'ally-unit',only:['풀','벌레'],fx:[{k:'ramp',n:1},{k:'buff',a:1,h:1}]}),
  T('item','thunderstone','천둥의돌','thunder-stone',2,'R',{core:true,type:'전기',fx:[{k:'dmgRand',n:1},{k:'dmgRand',n:1},{k:'dmgRand',n:1}]}),
  T('tool','muscleband','힘의머리띠','muscle-band',1,'R',{core:true,target:'ally-unit',fx:[{k:'attach'}],tool:'공격력 +1, 근성을 얻는다',short:'공격 +1·근성'}),
  T('tool','toxicorb','맹독구슬','toxic-orb',2,'R',{core:true,target:'ally-unit',fx:[{k:'attach'}],tool:'맹독을 얻는다',short:'맹독'}),
  T('tool','spelltag','저주의부적','spell-tag',1,'R',{core:true,target:'ally-unit',fx:[{k:'attach'}],tool:'이 포켓몬이 쓰러지면 상대 트레이너에게 피해 4',short:'기절 시 트레이너 -4'}),
  T('tool','dragonfang','용의이빨','dragon-fang',2,'R',{core:true,target:'ally-unit',fx:[{k:'attach'}],tool:'드래곤 포켓몬은 +2/+2, 다른 포켓몬은 +1/+1',short:'드래곤 +2/+2'}),
  T('tool','metalcoat','금속코트','metal-coat',1,'R',{core:true,target:'ally-unit',fx:[{k:'attach'}],tool:'강철몸을 얻고 체력 +2',short:'강철몸·체력 +2'}),
  T('tool','blackglasses','검은안경','black-glasses',1,'R',{core:true,target:'ally-unit',fx:[{k:'attach'}],tool:'잠복을 얻고 공격력 +1',short:'잠복·공격 +1'}),
  // 대전 전용
  T('item','coin','동전','🪙',0,'C',{fx:[{k:'coin'}],token:true}),
];
const CARDS={};[...POKEMON,...TRAINERS].forEach(c=>CARDS[c.id]=c);
const stageOf=c=>c.from?stageOf(CARDS[c.from])+1:0;
POKEMON.forEach(c=>{if(!c.r)c.r=['C','U','R'][stageOf(c)];c.stage=stageOf(c);});
/* 모험(스토리) 전용: 팩·골라 받기·가루 만들기로는 안 나오고 모험 보상으로만 */
const ADV_CARDS=[
  P('story_pikachu','지우의 피카츄',25,'전기',2,2,3,{r:'E',story:true,kw:['charge','rage']}),
  P('story_pidgeotto','지우의 피죤',17,'비행',3,3,4,{r:'E',story:true,kw:['charge'],bc:[{k:'dmgRand',n:1}]}),
  P('forest_butterfree','숲의 버터플',12,'벌레',2,4,6,{from:'metapod',r:'E',story:true,kw:['shield'],bc:[{k:'freezeRand',n:1}]}),
  // 퍼즐용 (도감에 없음)
  P('wild_beedrill','야생 독침붕',15,'벌레',2,3,2,{token:true,kw:['poison']}),
  P('flock_pidgeotto','우두머리 피죤',17,'비행',2,4,3,{token:true}),
  T('move','harden','단단해지기','🛡️',1,'C',{token:true,type:'노말',target:'ally-unit',fx:[{k:'buff',a:0,h:2},{k:'shieldUp'}]}),
  T('move','stringshot','실뿜기','🕸️',1,'C',{token:true,type:'벌레',target:'enemy-unit',fx:[{k:'freeze'}]}),
  T('move','sleeppowder','수면가루','💤',1,'C',{token:true,type:'풀',target:'enemy-unit',fx:[{k:'freeze'}]}),
  T('item','recall','돌아와!','poke-ball',0,'C',{token:true,target:'ally-unit',text:'내 포켓몬 하나를 내 손으로 되돌려요. 다시 내면 등장 효과도 다시 일어나요.',fx:[{k:'bounce'}]}),
  T('move','roar','울부짖기','📢',1,'C',{token:true,type:'노말',target:'enemy-unit',text:'상대 포켓몬 하나를 상대 손으로 되돌려요.',fx:[{k:'bounce'}]}),
  T('move','mimic','흉내내기','🪞',2,'U',{token:true,type:'노말',target:'any-unit',text:'아무 포켓몬 하나를 골라, 같은 포켓몬 1마리를 내 필드에 내요. (등장 효과는 없어요)',fx:[{k:'copyUnit'}]}),
  T('move','powertrick','파워트릭','🔄',1,'U',{token:true,type:'에스퍼',target:'any-unit',text:'아무 포켓몬 하나의 지금 공격력과 체력을 맞바꿔요. (체력이 0이 되면 쓰러져요)',fx:[{k:'swapStats'}]}),
  T('move','helpinghand','도우미','🤝',1,'C',{token:true,type:'노말',target:'any-unit',text:'아무 포켓몬 하나에게 공격력 +2. 상대 포켓몬에게도 쓸 수 있어요.',fx:[{k:'buff',a:2,h:0}]}),
  T('item','ether','PP에이드','🧃',0,'U',{token:true,fx:[{k:'refresh',n:2}]}),
  T('move','explosion','대폭발','💥',2,'U',{token:true,type:'노말',target:'ally-unit',text:'내 포켓몬 하나를 쓰러뜨리고, 그 공격력만큼 상대 포켓몬 모두에게 피해를 줘요.',fx:[{k:'explode'}]}),
  T('move','gust','바람일으키기','🌬️',2,'C',{token:true,type:'비행',target:'enemy-any',fx:[{k:'dmg',n:3}]}),
  // 배틀연구소용 기술 (v29): 평범하게 쓰면 손해가 되는 상황을 만드는 원작 기술들
  // 프롤로그(지우의 여행 시작) 퍼즐용
  P('ash_pikachu','지우의 피카츄',25,'전기',2,2,5,{token:true,kw:['charge','unruly','noball']}),
  P('flock_spearow','깨비참 떼',21,'비행',1,2,2,{token:true}),
  P('angry_fearow','성난 깨비드릴조',22,'비행',3,5,4,{token:true}),
  P('center_pikachu','센터의 피카츄',25,'전기',1,1,2,{token:true,kw:['charge']}),
  T('item','ep_rock','돌 던지기','🪨',0,'C',{token:true,target:'enemy-unit',text:'상대 포켓몬 하나에게 피해 1. 대신 화가 나서 공격력 +2.',fx:[{k:'dmg',n:1},{k:'buff',a:2,h:0}]}),
  T('supporter','ep_again','한 번 더!','✊',1,'C',{token:true,target:'ally-unit',text:'이미 공격한 내 포켓몬 하나가 이번 턴에 한 번 더 공격할 수 있어요.',fx:[{k:'reattack'}]}),
  T('move','ep_thunder','번개','⚡',1,'U',{token:true,type:'전기',req:{hurt:['ash_pikachu','story_pikachu']},text:'내 피카츄가 다쳤을 때만 쓸 수 있어요. 상대 포켓몬 모두에게 피카츄가 잃은 체력만큼 피해를 줘요.',fx:[{k:'lostAoe',from:['ash_pikachu','story_pikachu']}]}),
  T('item','ep_ball','몬스터볼','🔴',1,'C',{token:true,target:'enemy-unit',text:'상대 포켓몬 하나를 잡아요. 단, 체력이 2 이하일 때만 — 아니면 튕겨 나와요.',fx:[{k:'catch',n:2}]}),
  P('wild_pidgeotto','야생 피죤',17,'비행',3,3,6,{token:true,kw:['rage']}),
  T('item','ep_overcharge','과충전','🔌',1,'U',{token:true,target:'ally-unit',text:'내 포켓몬 하나에게 공격력 +2와 과충전(바위·땅에게도 공격이 통함). 대신 그 포켓몬이 피해 1.',fx:[{k:'buff',a:2,h:0,kw:'overcharge'},{k:'dmg',n:1}]}),
  T('item','ep_sprinkler','스프링클러','💦',1,'U',{token:true,text:'모든 포켓몬이 젖어요(전기 공격에 피해 +1, 바위·땅도 전기에 맞음). 내 포켓몬도 젖어요.',fx:[{k:'wetAll'}]}),
  P('kid_geodude','동생들의 꼬마돌',74,'바위',1,1,3,{token:true,kw:['taunt']}),
  P('brock_onix','웅의 롱스톤',95,'바위',4,3,8,{token:true}),
  T('supporter','ep_cover','감싸기','🧢',0,'C',{token:true,target:'ally-unit',text:'내 포켓몬 하나에게 감싸기: 그 포켓몬이 받는 피해를 내가(트레이너) 대신 받아요.',fx:[{k:'giveKw',kw:'cover'}]}),
  P('subdoll','대타 인형',137,'노말',0,0,2,{token:true,kw:['taunt']}),
  T('move','mv_counter','카운터','🥊',1,'U',{token:true,type:'격투',target:'any-unit',text:'아무 포켓몬 하나에게 카운터: 공격받아 피해를 입으면, 반격 대신 받은 피해의 2배를 돌려줘요.',fx:[{k:'giveKw',kw:'counter'}]}),
  T('move','mv_dbond','동귀어진','🔗',1,'U',{token:true,type:'고스트',target:'any-unit',text:'아무 포켓몬 하나에게 동귀어진: 싸우다 쓰러지면, 싸운 상대 포켓몬도 함께 쓰러져요.',fx:[{k:'giveKw',kw:'dbond'}]}),
  T('move','mv_rage','분노','😤',1,'C',{token:true,type:'노말',target:'any-unit',text:'아무 포켓몬 하나에게 근성: 피해를 받고 살아남을 때마다 공격력 +1.',fx:[{k:'giveKw',kw:'rage'}]}),
  T('move','mv_reversal','기사회생','🔥',1,'U',{token:true,type:'격투',target:'any-unit',text:'아무 포켓몬 하나의 공격력이 지금 잃은 체력만큼 올라요.',fx:[{k:'atkFromLost'}]}),
  T('move','mv_follow','주목 끌기','👋',1,'C',{token:true,type:'노말',target:'any-unit',text:'아무 포켓몬 하나에게 도발을 붙여요. 상대 포켓몬에게도 쓸 수 있어요.',fx:[{k:'giveKw',kw:'taunt'}]}),
  T('move','mv_substitute','대타출동','🧸',1,'U',{token:true,type:'노말',target:'ally-unit',text:'내 포켓몬 하나가 피해 2를 입고, 도발이 있는 대타 인형(0/2)을 내 필드에 내요.',fx:[{k:'dmg',n:2},{k:'summon',id:'subdoll',n:1}]}),
  // 3장 달맞이산
  P('moon_clefairy','달맞이산 삐삐',35,'페어리',1,1,3,{token:true}),
  P('moon_clefable','픽시',36,'페어리',2,3,6,{token:true,from:'moon_clefairy',kw:['taunt']}),
];
for(const c of ADV_CARDS){(c.kind==='pokemon'?POKEMON:TRAINERS).push(c);CARDS[c.id]=c;}
/* 모험 카드(story)는 모험 전용: 일반 도감·팩·덱·관장 덱에 나오지 않고, 모험 도감에서만 보이며 모험 보스전에서 내 덱에 자동으로 더해진다 */
const COLLECTIBLE=[...POKEMON,...TRAINERS].filter(c=>!c.token&&!c.story);
const STORY_CARDS=[...POKEMON,...TRAINERS].filter(c=>c.story);
/* 세대: 1 관동 · 2 성도 (포켓몬은 도감 번호로, 트레이너 카드는 2세대에 추가된 것만 표시) */
const GEN2_TRAINERS=['raindance','powdersnow','pryce','nevermeltice','icepath','magnet','destinybond','pursuit','dynamicpunch','spikes','lance','chuck','bugsy','dragonsden','lighthouse','nationalpark','cleansetag','dragonbreath','twister','dragondance','steelwing','irontail','metalpowder','dragonscale','thief','metalclaw','nightshade','outrage','jasmine','karen','morty','clair','metalcoat','blackglasses'];
const genOf=c=>c.kind==='pokemon'?(c.dex>151?2:1):(GEN2_TRAINERS.includes(c.id)?2:1);
const REGIONS={1:'관동',2:'성도'};
const KIND_NAME={pokemon:'포켓몬',move:'기술',item:'아이템',supporter:'서포터',tool:'포켓몬의 도구',stadium:'경기장'};
const KIND_COLOR={move:'#5f7fa8',item:'#3f8f5c',supporter:'#d9822b',tool:'#8a5fb8',stadium:'#1f8a84'};
const RARITY={C:{n:'일반',m:'◆'},U:{n:'고급',m:'◆◆'},R:{n:'희귀',m:'◆◆◆'},E:{n:'영웅',m:'★'},L:{n:'전설',m:'★★'}};
const RORDER='CUREL';
const KW={
  taunt:['도발','상대는 이 포켓몬부터 공격해야 해요.'],
  charge:['신속','낸 턴에 바로 공격할 수 있어요.'],
  shield:['튼튼함','처음 받는 피해 한 번을 무시해요.'],
  poison:['맹독','이 포켓몬과 싸워서 피해를 입은 포켓몬은 쓰러져요.'],
  rage:['근성','피해를 받고 살아남을 때마다 공격력 +1.'],
  chill:['냉기','이 포켓몬과 싸워서 피해를 입은 포켓몬은 얼어붙어요.'],
  stealth:['잠복','공격하기 전까지 상대의 공격·기술 대상이 되지 않아요. (무작위·전체 효과는 맞아요)'],
  tough:['강철몸','받는 피해가 1 줄어요. (최소 1)'],
  windfury:['연속공격','한 턴에 2번 공격할 수 있어요.'],
  counter:['카운터','공격받아 피해를 입으면, 반격 대신 받은 피해의 2배를 돌려줘요.'],
  dbond:['동귀어진','싸우다 쓰러지면, 싸운 상대 포켓몬도 함께 쓰러져요.'],
  wet:['젖음','물에 흠뻑 젖었어요. 전기 공격에 피해 +1, 바위·땅 포켓몬도 전기에 맞아요.'],
  overcharge:['과충전','전기가 넘쳐흘러요. 바위·땅 포켓몬에게도 이 포켓몬의 공격이 통해요.'],
  unruly:['제멋대로','공격할 대상을 고를 수 없어요. 늘 공격력이 가장 높은 상대 포켓몬을 공격해요. (같으면 왼쪽, 상대 포켓몬이 없으면 트레이너)'],
  noball:['몬스터볼 싫어','손으로 되돌릴 수 없어요.'],
  cover:['감싸기','이 포켓몬이 받는 피해를 트레이너가 대신 받아요.'],
};
const STATUS_HELP={
  freeze:['얼음','얼어붙은 포켓몬은 주인의 다음 턴에 공격할 수 없어요.'],
  armor:['방어막','트레이너가 받는 피해를 방어막이 먼저 막아 줘요.'],
  ramp:['마나 성장','최대 마나가 늘어나요. 늘어난 칸은 다음 턴부터 채워져요.'],
};

/* 카드 설명은 데이터에서 만든다 → 설명과 실제 효과가 어긋나지 않음 */
function effText(e,type){
  if(e.need)return `(내 ${e.ally?'다른 ':''}${e.need.join('·')} 포켓몬이 있으면) `+effText(Object.assign({},e,{need:null}),type);
  const t=type?`${type} 타입 `:'';
  switch(e.k){
    case 'dmg':return `${t}피해 ${e.n}`;
    case 'dmgRand':return `무작위 상대 포켓몬에게 ${t}피해 ${e.n}`;
    case 'face':return `상대 트레이너에게 피해 ${e.n}`;
    case 'aoe':return `상대 포켓몬 모두에게 ${t}피해 ${e.n}`;
    case 'heal':return `체력 ${e.n} 회복`;
    case 'fullheal':return '체력을 모두 회복';
    case 'healAll':return `내 포켓몬 모두 체력 ${e.n} 회복`;
    case 'healFace':return `내 트레이너 체력 ${e.n} 회복`;
    case 'draw':return `카드 ${e.n}장 뽑기`;
    case 'buff':return (e.a||e.h?`+${e.a}/+${e.h}`:'')+(e.kw?`${e.a||e.h?', ':''}${J.eul(KW[e.kw][0])} 얻음`:'');
    case 'buffAll':return e.h?`내 포켓몬 모두 +${e.n}/+${e.h}`:`내 다른 포켓몬 모두 공격력 +${e.n}`;
    case 'buffType':return `내 ${e.types.join('·')} 포켓몬 모두 `+(e.a||e.h?`+${e.a}/+${e.h}`:'')+(e.kw?`${e.a||e.h?', ':''}${J.eul(KW[e.kw][0])} 얻음`:'');
    case 'selfKw':return `이 포켓몬이 ${J.eul(KW[e.kw][0])} 얻음`;
    case 'tmpAtk':return `이번 턴 동안 공격력 +${e.n}`;
    case 'tutor':return `덱에서 포켓몬 카드 ${e.n}장을 손으로`;
    case 'revive':return '이번 대전에서 쓰러진 내 포켓몬 1장을 손으로 되돌림';
    case 'discard':return `상대 손패를 무작위로 ${e.n}장 버림`;
    case 'coin':return '이번 턴에만 마나 +1';
    case 'armor':return `내 트레이너 방어막 +${e.n}`;
    case 'ramp':return `최대 마나 +${e.n}`;
    case 'freeze':return '얼림';
    case 'shieldUp':return '튼튼함(처음 받는 피해 무시) 얻음';
    case 'giveKw':return `${J.eul(KW[e.kw][0])} 얻음`;case 'atkFromLost':return '잃은 체력만큼 공격력 +';
    case 'bounce':return '포켓몬 하나를 주인의 손으로 되돌림 (다시 내면 등장 효과도 다시)';case 'copyUnit':return '그 포켓몬과 같은 포켓몬 1마리를 내 필드에 냄';
    case 'reattack':return '이미 공격한 포켓몬이 한 번 더 공격';case 'wetAll':return '모든 포켓몬이 젖음';case 'catch':return `체력 ${e.n} 이하인 상대 포켓몬 잡기`;case 'lostAoe':return '상대 포켓몬 모두에게 피카츄가 잃은 체력만큼 피해';
    case 'swapStats':return '공격력과 체력을 맞바꿈';case 'refresh':return `이번 턴 마나 +${e.n}`;case 'explode':return '내 포켓몬 하나를 쓰러뜨리고, 그 공격력만큼 상대 포켓몬 모두에게 피해';
    case 'freezeRand':return `무작위 상대 포켓몬 ${e.n}마리를 얼림`;
    case 'freezeAll':return '상대 포켓몬 모두 얼림';
    case 'summon':return `${CARDS[e.id].name} ${e.n}마리 불러내기`;
    case 'selfDmg':return `내 트레이너에게 피해 ${e.n}`;
    case 'destroy':return '쓰러뜨림';
    case 'buffSelf':return `이 포켓몬 +${e.a}/+${e.h}`;
    case 'atkFromArmor':return '내 방어막 수치만큼 이 포켓몬 공격력 +';
    case 'transformRand':return '무작위 상대 포켓몬으로 변신 (공격·체력·능력 복사)';
    case 'faceCount':return `상대 트레이너에게 피해 (내 ${e.type} 포켓몬 수만큼)`;
    case 'grantCharge':return `내 다른 ${e.type} 포켓몬 모두 신속을 얻고 공격력 +${e.n}`;
    case 'reviveSelf':return '이 카드를 내 손으로 되돌림';
    case 'shatterFrozen':return '얼어 있는 상대 포켓몬 모두 쓰러뜨림';
    case 'fullHealAll':return `내 포켓몬 모두 체력을 모두 회복, 내 트레이너 체력 ${e.n} 회복`;
    case 'atkFromMana':return '내 최대 마나의 절반만큼 이 포켓몬 공격력 +';
    case 'atkFromCount':return `내 다른 ${e.type} 포켓몬 수만큼 이 포켓몬 공격력 +`;
    case 'dmgRandCount':return `무작위 상대 포켓몬에게 피해 ${e.n}을 내 ${e.type} 포켓몬 수만큼`;
    case 'sandstorm':return `바위·땅·강철이 아닌 다른 모든 포켓몬에게 피해 ${e.n} (내 포켓몬 포함)`;
    case 'aoeAll':return `모든 포켓몬에게 ${t}피해 ${e.n} (내 포켓몬 포함)`;
    case 'debuffRand':return `무작위 상대 포켓몬 공격력 -${e.n}`;
    case 'debuffAll':return `상대 포켓몬 모두 공격력 -${e.n}`;
    case 'steal':return `상대 덱 맨 위 카드 ${e.n}장을 내 손으로 훔침`;
    case 'discount':return e.big?`내 손패에서 가장 비싼 카드 비용 -${e.n}`:`내 손패 무작위 카드 1장 비용 -${e.n}`;
    case 'stealthSelf':return '이 포켓몬이 다시 잠복';
    case 'tutorType':return `덱에서 ${e.type} 포켓몬 1장을 손으로`+(e.disc?`, 그 카드 비용 -${e.disc}`:'');
    case 'dmgByLost':return `${t}피해 (내 트레이너가 잃은 체력 ÷ 4)`;
    case 'recharge':return `다음 내 턴 마나 -${e.n} (재충전)`;
    case 'tmpSelf':return `이 포켓몬 이번 턴 공격 +${e.n}`;
    case 'randomCard':return `무작위 ${e.kind?KIND_NAME[e.kind]+' ':''}카드 ${e.n||1}장을 손으로`;
  }
  return '';
}
const TR_TEXT={allySummon:t=>`내 ${t.type?t.type+' ':''}포켓몬을 낼 때마다`,playTrainer:()=>'내가 기술 카드를 쓸 때마다',enemyFrozen:()=>'상대 포켓몬이 얼 때마다',
  ramp:()=>'내 최대 마나가 늘어날 때마다',enemyDeath:()=>'상대 포켓몬이 쓰러질 때마다',allyDeath:t=>`내 다른 ${t.type?t.type+' ':''}포켓몬이 쓰러질 때마다`,allyDamaged:t=>`내 ${t.type?t.type+' ':''}포켓몬이 피해를 받을 때마다`,skill:()=>'내가 트레이너 기술을 쓸 때마다',
  selfDamaged:()=>'피해를 받고 살아남을 때마다',faceDamaged:()=>'내 트레이너가 피해를 받을 때마다',draw:()=>'내가 카드를 뽑을 때마다',healed:()=>'내 트레이너나 포켓몬이 회복 효과를 받을 때 (턴마다 1번, 체력이 가득해도)',
  turnEnd:t=>`내 턴이 끝날 때${t.handMax?` 손패가 ${t.handMax}장 이하면`:''}`,turnStart:()=>'내 턴이 시작될 때',selfAttack:()=>'공격할 때마다'};
/* 효과 목록 글: 같은 시너지 조건이 이어지면 조건을 한 번만 쓴다 */
const needKey=e=>e.need?(e.ally?'+':'')+e.need.join('·'):'';
function listText(list){
  const out=[];let prev=null;
  for(const e of list){const k=needKey(e);const body=effText(e.need?Object.assign({},e,{need:null}):e);
    if(k&&k===prev)out[out.length-1]+=', '+body;else out.push(k?effText(e):body);prev=k||null;}
  return out.join(', ');
}
const trText=t=>TR_TEXT[t.on](t)+': '+listText(t.fx);
const TARGET_TEXT={'enemy-any':'상대 포켓몬이나 트레이너 하나에게','enemy-unit':'상대 포켓몬 하나를','ally-any':'내 포켓몬이나 트레이너 하나의','ally-unit':'내 포켓몬 하나에게'};
function cardText(c){
  if(c.kind==='pokemon'){
    const out=[];
    if(c.from)out.push(`진화: 내 ${CARDS[c.from].name} 위에 낸다`);
    for(const k of c.kw)out.push(KW[k][0]);
    if(c.bc)out.push('등장: '+listText(c.bc));
    if(c.dr)out.push('기절 시: '+listText(c.dr));
    if(c.tr)for(const t of c.tr)out.push(trText(t));
    if(c.handAtk)out.push(`손패가 6장 이상이면 공격력 +${c.handAtk}`);
    return out.join(' · ');
  }
  if(c.text)return c.text;
  if(c.kind==='tool')return '내 포켓몬 하나에게 붙인다: '+c.tool;
  if(c.kind==='stadium')return c.stadium;
  const pre=c.target?(c.only?TARGET_TEXT[c.target].replace('내 포켓몬',`내 ${c.only.join('·')} 포켓몬`):c.evo?TARGET_TEXT[c.target].replace('내 포켓몬','진화한 내 포켓몬'):TARGET_TEXT[c.target])+' ':'';
  const typed=e=>['dmg','aoe','dmgRand','aoeAll','dmgByLost'].includes(e.k)?c.type:null;
  // 같은 효과가 이어지면 "(2번)"처럼 묶는다
  const parts=[];
  for(const e of c.fx){const s=effText(e,typed(e));const last=parts[parts.length-1];if(last&&last.s===s)last.n++;else parts.push({s,n:1});}
  return pre+parts.map(p=>p.s+(p.n>1?` (${p.n}번)`:'')).join(', ');
}
/* 카드 앞면에 들어갈 짧은 설명: 핵심만 */
function effShort(e){
  if(e.need)return `[${e.need[0]}] `+effShort(Object.assign({},e,{need:null}));
  switch(e.k){
    case 'recharge':return `다음 턴 마나 -${e.n}`;
    case 'tmpSelf':return `이번 턴 공격+${e.n}`;
    case 'dmg':return `피해 ${e.n}`;case 'dmgRand':return `랜덤 -${e.n}`;case 'face':return `적 트레이너 -${e.n}`;case 'aoe':return `적 전체 -${e.n}`;
    case 'heal':return `회복 ${e.n}`;case 'fullheal':return '완전 회복';case 'healAll':return `아군 회복 ${e.n}`;case 'healFace':return `트레이너 +${e.n}`;
    case 'draw':return `드로우 ${e.n}`;case 'buff':return (e.a||e.h?`+${e.a}/+${e.h}`:'')+(e.kw?(e.a||e.h?'·':'')+KW[e.kw][0]:'');
    case 'buffAll':return e.h?`아군 +${e.n}/+${e.h}`:`아군 공격+${e.n}`;case 'buffType':return `${e.types.join('·')} `+(e.a||e.h?`+${e.a}/+${e.h}`:'')+(e.kw?(e.a||e.h?'·':'')+KW[e.kw][0]:'');case 'selfKw':return KW[e.kw][0];case 'tmpAtk':return `이번 턴 공격 +${e.n}`;
    case 'tutor':return `포켓몬 서치 ${e.n}`;case 'revive':return '기절한 포켓몬 회수';case 'discard':return `상대 손패 -${e.n}`;case 'coin':return '마나 +1';
    case 'wetAll':return '모두 젖음';case 'catch':return '잡기';case 'armor':return `방어막 +${e.n}`;case 'ramp':return `최대 마나 +${e.n}`;case 'bounce':return '손으로';case 'copyUnit':return '복사';case 'swapStats':return '공↔체';case 'reattack':return '한 번 더';case 'lostAoe':return '적 전체 -잃은 체력';case 'refresh':return `마나+${e.n}`;case 'explode':return '대폭발';case 'shieldUp':return '튼튼함';case 'giveKw':return KW[e.kw][0];case 'atkFromLost':return '기사회생';case 'freeze':return '얼림';case 'freezeRand':return `랜덤 ${e.n}마리 얼림`;case 'freezeAll':return '적 전체 얼림';
    case 'summon':return `${CARDS[e.id].name} ${e.n} 소환`;case 'selfDmg':return `내 트레이너 -${e.n}`;case 'destroy':return '처치';case 'buffSelf':return `자신 +${e.a}/+${e.h}`;
    case 'atkFromArmor':return '방어막만큼 공격+';case 'transformRand':return '랜덤 변신';case 'attach':return '';case 'stadium':return '';
    case 'faceCount':return `트레이너 -${e.type} 수`;case 'grantCharge':return `${e.type} 신속·+${e.n}`;case 'reviveSelf':return '손으로 부활';case 'shatterFrozen':return '언 적 처치';
    case 'fullHealAll':return `전체 완전 회복·+${e.n}`;case 'atkFromMana':return '공격+마나÷2';case 'atkFromCount':return `공격+${e.type} 수`;case 'dmgRandCount':return `랜덤 ${e.n}×${e.type} 수`;
    case 'sandstorm':return `모래바람 ${e.n}`;case 'aoeAll':return `양쪽 전체 -${e.n}`;case 'debuffRand':return `랜덤 적 공격 -${e.n}`;case 'debuffAll':return `적 공격 -${e.n}`;
    case 'steal':return `덱 훔치기 ${e.n}`;case 'discount':return e.big?`가장 비싼 손패 -${e.n}`:`손패 비용 -${e.n}`;case 'stealthSelf':return '다시 잠복';case 'tutorType':return `${e.type} 서치`+(e.disc?`·-${e.disc}`:'');case 'dmgByLost':return '잃은 체력÷4 피해';case 'randomCard':return `랜덤 ${e.kind?KIND_NAME[e.kind]+' ':'카드 '}+${e.n||1}`;
  }
  return '';
}
const TR_SHORT={allySummon:t=>`${t.type||'아군'} 등장 시`,playTrainer:()=>'기술 쓸 때',enemyFrozen:()=>'적이 얼면',ramp:()=>'마나 성장 시',enemyDeath:()=>'적 기절 시',allyDeath:t=>`${t.type||'아군'} 기절 시`,
  allyDamaged:t=>`${t.type||'아군'} 피격 시`,skill:()=>'기술 쓸 때',selfDamaged:()=>'맞고 버티면',faceDamaged:()=>'내 트레이너 피격 시',draw:()=>'드로우 시',healed:()=>'회복 시',turnEnd:t=>t.handMax?`턴 끝 손패${t.handMax}↓`:'턴 끝',turnStart:()=>'턴 시작',selfAttack:()=>'공격 시'};
const shortList=list=>{const parts=[];let prev=null;for(const e of list){const k=needKey(e);let s=effShort(k?Object.assign({},e,{need:null}):e);if(!s)continue;if(k&&k===prev){parts[parts.length-1].s+='·'+s;continue;}if(k)s=`[${e.need[0]}] `+s;prev=k||null;const last=parts[parts.length-1];if(last&&last.s===s)last.n++;else parts.push({s,n:1});}return parts.map(p=>p.s+(p.n>1?`×${p.n}`:'')).join(', ');};
function cardShort(c){
  if(c.kind==='pokemon'){
    const out=[];
    if(c.kw.length)out.push(c.kw.map(k=>KW[k][0]).join('·'));
    if(c.bc)out.push('등장 '+shortList(c.bc));
    if(c.dr)out.push('기절 '+shortList(c.dr));
    if(c.tr)for(const t of c.tr)out.push(`${TR_SHORT[t.on](t)} ${shortList(t.fx)}`);
    if(c.handAtk)out.push(`손패6↑ 공격+${c.handAtk}`);
    return out.join(' · ');
  }
  if(c.kind==='tool'||c.kind==='stadium')return c.short||'';
  return (c.evo?'진화 포켓몬 ':'')+shortList(c.fx);
}
const maxCopies=id=>CARDS[id].r==='L'?1:2;
// 마나 곡선용 비용: 진화 카드는 진화 전 포켓몬 비용을 더한다 (실제로 필드에 나오는 시점)
const effCost=c=>c.from?effCost(CARDS[c.from])+c.cost:c.cost;

/* ---------- 덱 ---------- */
function D(...pairs){
  const out=[];
  for(let i=0;i<pairs.length;i+=2){
    const id=pairs[i],n=pairs[i+1];
    if(!CARDS[id])throw new Error('없는 카드: '+id);
    if(n>maxCopies(id))throw new Error('장수 초과: '+id);
    for(let k=0;k<n;k++)out.push(id);
  }
  if(out.length!==30)throw new Error(`덱이 30장이 아님 (${out.length}장): ${pairs[0]}`);
  return out;
}
const STARTERS={
  fire:{name:'불꽃 덱',concept:'fire',lead:'charmander',note:'속공 — 빠르게 몰아치기 (물 대비 전기 카드 포함)',
    list:D('charmander',2,'charmeleon',2,'charizard',1,'vulpix',2,'ninetales',1,'growlithe',2,'arcanine',1,'ponyta',2,'rapidash',1,'tauros',2,'pikachu',2,'raichu',1,'ember',2,'flamethrower',2,'thundershock',2,'xattack',2,'pokeball',1,'research',1,'blaine',1)},
  water:{name:'물 덱',concept:'water',lead:'squirtle',note:'회복 — 버티고 회복하기 (전기 대비 땅 카드 포함)',
    list:D('squirtle',2,'wartortle',2,'blastoise',1,'shellder',2,'cloyster',1,'seel',2,'dewgong',1,'psyduck',2,'magikarp',1,'gyarados',1,'cubone',2,'watergun',2,'icebeam',2,'surf',1,'potion',2,'pokeball',2,'research',1,'misty',1,'focussash',1,'superpotion',1)},
  grass:{name:'풀 덱',concept:'grass',lead:'bulbasaur',note:'성장 — 마나를 늘려 크게 밀기 (불꽃 대비 물 카드 포함)',
    list:D('bulbasaur',2,'ivysaur',2,'venusaur',1,'oddish',2,'bellsprout',2,'tangela',2,'exeggutor',1,'squirtle',2,'wartortle',1,'vinewhip',2,'leechseed',2,'growth',2,'solarbeam',1,'watergun',1,'potion',2,'pokeball',2,'research',1,'erika',1,'leftovers',1)},
};
/* 기본 카드 세트: 처음부터 모두 받는 일반 카드 (하스스톤의 기본 카드처럼). 타입별 대비 카드를 고르게 */
const BASIC_SET=['rattata','pidgey','eevee','meowth','clefairy','pikachu','magnemite','voltorb','bulbasaur','oddish','bellsprout','squirtle','shellder','seel',
  'charmander','growlithe','ponyta','vulpix','machop','mankey','geodude','diglett','cubone','ekans','zubat','koffing','gastly','abra','caterpie','dratini',
  'chikorita','cyndaquil','totodile','houndour','mareep','marill',
  'quickattack','ember','watergun','vinewhip','thundershock','crosschop','potion','pokeball','xattack'];
const GYMS=[
  {id:'brock',name:'웅',title:'회색시티 관장',type:'바위',concept:'rock',ace:'onix',smart:0,
    list:D('geodude',2,'graveler',1,'onix',1,'cubone',2,'marowak',1,'rhyhorn',1,'diglett',2,'dugtrio',1,'machop',2,'rattata',2,'pidgey',2,'eevee',2,'caterpie',2,'xattack',1,'potion',2,'pokeball',2,'crosschop',2,'quickattack',2)},
  {id:'misty',name:'이슬',title:'블루시티 관장',type:'물',concept:'water',ace:'starmie',smart:0,
    list:D('squirtle',2,'wartortle',2,'blastoise',1,'staryu',2,'starmie',1,'seel',2,'dewgong',1,'shellder',2,'cloyster',1,'psyduck',2,'magikarp',2,'gyarados',1,'misty',1,'watergun',2,'icebeam',1,'potion',2,'pokeball',2,'quickattack',2,'research',1)},
  {id:'surge',name:'마티스',title:'갈색시티 관장',type:'전기',concept:'elec',ace:'raichu',smart:1,
    list:D('pikachu',2,'raichu',2,'magnemite',2,'voltorb',2,'electrode',1,'electabuzz',2,'eevee',2,'jolteon',1,'pidgey',2,'pidgeotto',1,'rattata',2,'surge',1,'powerplant',1,'thundershock',2,'thunderbolt',1,'xattack',2,'pokeball',2,'research',1,'choiceband',1)},
  {id:'erika',name:'민화',title:'무지개시티 관장',type:'풀',concept:'grass',ace:'venusaur',smart:1,
    list:D('bulbasaur',2,'ivysaur',2,'venusaur',1,'oddish',2,'bellsprout',2,'tangela',2,'exeggutor',2,'caterpie',2,'metapod',1,'butterfree',1,'erika',2,'garden',1,'growth',2,'leechseed',2,'solarbeam',2,'potion',1,'leftovers',1,'pokeball',2)},
  {id:'koga',name:'독수',title:'연분홍시티 관장',type:'독',concept:'poison',ace:'weezing',smart:1,
    list:D('ekans',2,'arbok',2,'zubat',2,'golbat',2,'grimer',2,'muk',1,'koffing',2,'weezing',2,'nidoranm',2,'nidorino',1,'koga',2,'sludgebomb',1,'rocket',1,'potion',2,'pokeball',2,'focussash',1,'research',1,'quickattack',2)},
  {id:'sabrina',name:'초련',title:'노랑시티 관장',type:'에스퍼',concept:'psychic',ace:'alakazam',smart:2,
    list:D('abra',2,'kadabra',2,'alakazam',1,'mew',1,'jynx',2,'psyduck',2,'meowth',2,'persian',1,'clefairy',2,'eevee',2,'sabrina',2,'psychic',2,'research',1,'pokeball',2,'potion',2,'rarecandy',1,'icebeam',1,'quickattack',2)},
  {id:'blaine',name:'강연',title:'홍련마을 관장',type:'불꽃',concept:'fire',ace:'arcanine',smart:2,
    list:D('growlithe',2,'arcanine',2,'ponyta',2,'rapidash',2,'vulpix',2,'ninetales',1,'magmar',2,'flareon',1,'eevee',1,'charmander',2,'charmeleon',1,'moltres',1,'blaine',2,'ember',2,'flamethrower',2,'fireblast',1,'xattack',2,'choiceband',1,'research',1)},
  {id:'giovanni',name:'비주기',title:'상록시티 관장',type:'땅',concept:'fight',ace:'nidoking',smart:2,
    list:D('nidoranm',2,'nidorino',2,'nidoking',1,'machop',2,'machoke',2,'machamp',1,'hitmonlee',1,'hitmonchan',1,'rhyhorn',2,'cubone',2,'marowak',1,'diglett',2,'dugtrio',1,'giovanni',2,'bulkup',2,'crosschop',2,'earthquake',1,'irondefense',1,'rarecandy',1,'xattack',1)},
  // 포켓몬 리그 (석영고원): 사천왕 4연전 → 챔피언 그린
  {id:'lorelei',name:'칸나',title:'사천왕',region:'kanto',role:'e4',type:'얼음',concept:'ice',ace:'lapras',smart:2,
    list:D('seel',2,'dewgong',2,'shellder',2,'cloyster',2,'jynx',2,'lapras',1,'slowpoke',2,'psyduck',1,'smoochum',2,'swinub',2,'piloswine',1,'icebeam',2,'blizzard',1,'watergun',2,'potion',2,'pokeball',2,'superpotion',1,'research',1)},
  {id:'bruno',name:'시바',title:'사천왕',region:'kanto',role:'e4',type:'격투',concept:'fight',ace:'machamp',smart:2,
    list:D('onix',2,'machop',2,'machoke',2,'machamp',1,'hitmonlee',1,'hitmonchan',1,'hitmontop',1,'mankey',2,'tyrogue',2,'geodude',2,'graveler',1,'rhyhorn',2,'crosschop',2,'bulkup',2,'xattack',2,'potion',2,'pokeball',2,'muscleband',1)},
  {id:'agatha',name:'국화',title:'사천왕',region:'kanto',role:'e4',type:'고스트',concept:'ghost',ace:'gengar',smart:2,
    list:D('gastly',2,'haunter',2,'gengar',1,'gengar_b',1,'misdreavus',2,'zubat',2,'golbat',2,'crobat',1,'ekans',2,'arbok',1,'koffing',2,'shadowball',2,'curse',2,'nightshade',2,'spelltag',1,'potion',2,'pokeball',2,'tower',1)},
  {id:'lance',name:'목호',title:'사천왕',region:'kanto',role:'e4',type:'드래곤',concept:'dragon',ace:'dragonite',smart:2,
    list:D('dratini',2,'dragonair',2,'dragonite',2,'horsea',2,'seadra',2,'kingdra',1,'magikarp',2,'gyarados',2,'aerodactyl',1,'charmander',2,'charmeleon',1,'charizard',1,'outrage',2,'hyperbeam',1,'dragonfang',1,'clair',1,'pokeball',2,'potion',2,'research',1)},
  {id:'blue',name:'그린',title:'챔피언',region:'kanto',role:'champ',type:'드래곤',concept:'dragon',ace:'dragonite',smart:2,
    hard:D('dratini',2,'dragonair',2,'dragonite',1,'gastly',2,'haunter',2,'gengar_b',1,'gengar',1,'abra',2,'kadabra',1,'alakazam_b',1,'pidgey',2,'pidgeotto',1,'pidgeot',1,'mewtwo',1,'snorlax',1,'aerodactyl',1,'ditto',1,'research',1,'dragonfang',2,'rarecandy',1,'focussash',1,'shadowball',1,'hyperbeam',1),
    list:D('dratini',2,'dragonair',2,'dragonite',1,'gastly',2,'haunter',2,'gengar',1,'abra',2,'kadabra',1,'alakazam',1,'pidgey',2,'pidgeotto',1,'pidgeot',1,'mewtwo',1,'snorlax',1,'aerodactyl',1,'research',1,'rocket',1,'rarecandy',2,'focussash',1,'shadowball',1,'hyperbeam',1,'curse',1,'tower',1)},
  // 성도 지방 체육관 (포켓몬 리그를 제패하면 열림)
  {id:'falkner',name:'비상',title:'도라지시티 관장',region:'johto',role:'gym',type:'비행',concept:'neutral',ace:'pidgeot',smart:1,
    list:D('pidgey',2,'pidgeotto',2,'pidgeot',1,'hoothoot',2,'noctowl',2,'natu',2,'xatu',1,'murkrow',1,'aerodactyl',1,'zubat',2,'golbat',1,'quickattack',2,'pokeball',2,'potion',2,'xattack',2,'research',1,'choiceband',1,'rattata',2,'raticate',1)},
  {id:'bugsy',name:'호일',title:'고동마을 관장',region:'johto',role:'gym',type:'벌레',concept:'bug',ace:'scizor',smart:1,
    list:D('caterpie',2,'metapod',2,'butterfree',1,'ledyba',2,'ledian',1,'spinarak',2,'ariados',1,'pineco',2,'forretress',1,'scyther',2,'scizor',1,'yanma',1,'paras',2,'parasect',1,'heracross',1,'pokeball',2,'potion',2,'xattack',2,'quickattack',2)},
  {id:'whitney',name:'꼭두',title:'금빛시티 관장',region:'johto',role:'gym',type:'노말',concept:'neutral',ace:'miltank',smart:1,
    list:D('miltank',2,'clefairy',2,'jigglypuff',2,'snubbull',2,'granbull',1,'teddiursa',2,'ursaring',1,'sentret',2,'furret',1,'aipom',2,'dunsparce',2,'girafarig',1,'stantler',1,'quickattack',2,'pokeball',2,'potion',2,'superpotion',1,'research',1,'rarecandy',1)},
  {id:'morty',name:'유빈',title:'인주시티 관장',region:'johto',role:'gym',type:'고스트',concept:'ghost',ace:'gengar',smart:2,
    list:D('gastly',2,'haunter',2,'gengar',1,'misdreavus',2,'unown',2,'murkrow',2,'houndour',2,'sneasel',2,'eevee',1,'umbreon',1,'shadowball',2,'nightshade',2,'curse',1,'morty',2,'tower',1,'spelltag',1,'potion',2,'pokeball',2)},
  {id:'chuck',name:'사도',title:'진청시티 관장',region:'johto',role:'gym',type:'격투',concept:'fight',ace:'machamp',smart:2,
    list:D('machop',2,'machoke',2,'machamp',1,'mankey',2,'primeape_b',1,'poliwag',2,'poliwhirl',2,'tyrogue',2,'hitmontop',1,'hitmonlee',1,'hitmonchan',1,'teddiursa',2,'ursaring',1,'crosschop',2,'bulkup',2,'potion',2,'pokeball',2,'xattack',2)},
  {id:'jasmine',name:'규리',title:'담청시티 관장',region:'johto',role:'gym',type:'강철',concept:'steel',ace:'steelix',smart:2,
    list:D('magnemite',2,'magneton_b',1,'onix',2,'steelix',2,'pineco',2,'forretress',2,'scyther',1,'scizor',1,'skarmory',2,'geodude',2,'graveler',1,'metalclaw',2,'irondefense',2,'jasmine',1,'metalcoat',1,'potion',2,'pokeball',2,'superpotion',1,'research',1)},
  {id:'pryce',name:'류옹',title:'황토마을 관장',region:'johto',role:'gym',type:'얼음',concept:'ice',ace:'piloswine',smart:2,
    list:D('swinub',2,'piloswine',2,'seel',2,'dewgong',2,'shellder',2,'cloyster',1,'smoochum',2,'jynx',1,'delibird',2,'lapras',1,'sneasel',2,'icebeam',2,'blizzard',1,'watergun',2,'potion',2,'pokeball',2,'superpotion',1,'research',1)},
  {id:'clair',name:'이향',title:'검은먹시티 관장',region:'johto',role:'gym',type:'드래곤',concept:'dragon',ace:'kingdra',smart:2,
    list:D('dratini',2,'dragonair',2,'dragonite',1,'horsea',2,'seadra',2,'kingdra',1,'magikarp',2,'gyarados',1,'charmander',2,'charmeleon',1,'ponyta',2,'rapidash',1,'outrage',2,'clair',2,'dragonfang',1,'potion',2,'pokeball',2,'research',2)},
  // 성도 포켓몬 리그: 사천왕 일목 → 독수 → 시바 → 카렌 → 챔피언 목호 (성도 관장 8명을 이기면 열림)
  {id:'will',name:'일목',title:'사천왕',region:'johto',role:'e4',type:'에스퍼',concept:'psychic',ace:'xatu',smart:2,
    list:D('natu',2,'xatu',2,'slowpoke',2,'slowking',1,'abra',2,'kadabra',2,'alakazam',1,'girafarig',2,'jynx',1,'wobbuffet',1,'eevee',2,'espeon',1,'unown',2,'psychic',2,'sabrina',2,'research',1,'pokeball',2,'potion',2)},
  {id:'koga2',name:'독수',title:'사천왕',region:'johto',role:'e4',type:'독',concept:'poison',ace:'crobat',smart:2,
    list:D('spinarak',2,'ariados',1,'zubat',2,'golbat',2,'crobat',1,'koffing',2,'weezing',1,'grimer',2,'muk',1,'qwilfish',2,'ekans',2,'arbok',1,'gligar',2,'sludgebomb',1,'koga',2,'toxicorb',1,'pokeball',2,'potion',2,'xattack',1)},
  {id:'bruno2',name:'시바',title:'사천왕',region:'johto',role:'e4',type:'격투',concept:'fight',ace:'hitmontop',smart:2,
    list:D('onix',2,'steelix',1,'machop',2,'machoke',2,'machamp',1,'hitmontop',1,'hitmonlee',1,'hitmonchan',1,'tyrogue',2,'teddiursa',2,'ursaring',1,'mankey',2,'primeape_b',1,'crosschop',2,'bulkup',2,'muscleband',1,'potion',2,'pokeball',2,'xattack',2)},
  {id:'karen',name:'카렌',title:'사천왕',region:'johto',role:'e4',type:'악',concept:'dark',ace:'umbreon',smart:2,
    list:D('houndour',2,'houndoom',1,'sneasel',2,'murkrow',2,'eevee',2,'umbreon',1,'karen_umbreon',1,'rocket_meowth',2,'rocket_persian',1,'gligar',2,'thief',2,'feintattack',2,'crunch',2,'karen',1,'blackglasses',1,'pokeball',2,'potion',2,'research',1,'zubat',1)},
  {id:'lance2',name:'목호',title:'챔피언',region:'johto',role:'champ',type:'드래곤',concept:'dragon',ace:'dragonite',smart:2,
    list:D('dratini',2,'dragonair',2,'dragonite',2,'horsea',2,'seadra',2,'kingdra',1,'magikarp',2,'gyarados',2,'aerodactyl',1,'charmander',2,'charmeleon',1,'charizard',1,'dragonfang',1,'outrage',2,'hyperbeam',1,'clair',1,'pokeball',2,'research',1,'potion',2)},
];

/* ---------- 컨셉별 자동 덱 짜기 ----------
   avail(id): 쓸 수 있는 장수. base: 이미 넣어 둔 카드. 컨셉 카드 + 중립 카드로, 컨셉에 맞는 마나 곡선을 따라 채운다. */
const CURVES={ // 코스트 0~7+ 장수 (합 30)
  fire:[0,6,9,7,5,2,1,0], elec:[0,4,8,7,5,3,2,1], fight:[0,5,8,7,5,3,2,0], poison:[0,4,8,7,5,3,2,1], bug:[0,5,8,7,5,3,1,1], ghost:[0,5,7,7,5,3,2,1],
  water:[0,3,7,6,6,4,2,2], ice:[0,4,7,6,6,4,2,1], dark:[0,4,8,7,5,3,2,1], steel:[0,3,7,6,6,4,2,2], rock:[0,3,7,6,6,4,2,2], psychic:[0,3,7,7,5,4,2,2], grass:[0,3,7,5,5,4,3,3], dragon:[0,2,6,6,6,4,3,3], neutral:[0,4,8,7,5,3,2,1],
};
const POKEMON_TARGET={fire:17,grass:16,water:16,rock:16,psychic:15,ghost:16,default:17};
function buildDeck(concept,avail,base=[]){
  const list=[...base],cnt={};list.forEach(id=>cnt[id]=(cnt[id]||0)+1);
  const room=id=>Math.min(avail(id),maxCopies(id))-(cnt[id]||0);
  const curve=CURVES[concept]||CURVES.neutral,used=[0,0,0,0,0,0,0,0];
  list.forEach(id=>used[Math.min(7,effCost(CARDS[id]))]++);
  const kindCount=k=>list.filter(id=>CARDS[id].kind===k).length;
  const add=id=>{list.push(id);cnt[id]=(cnt[id]||0)+1;used[Math.min(7,effCost(CARDS[id]))]++;};
  const fits=c=>cardConcept(c)===concept||cardConcept(c)==='neutral';
  const leads=c=>cardConcept(c)===concept||POKEMON.some(x=>x.from===c.id&&avail(x.id)>0&&leads(x));
  const stadiumOk=c=>c.kind!=='stadium'||(cardConcept(c)===concept&&kindCount('stadium')<1);
  const limitOk=c=>stadiumOk(c)&&(c.kind!=='supporter'||kindCount('supporter')<4)&&(c.kind!=='tool'||kindCount('tool')<2)&&(c.id!=='coin');
  // 컨셉 카드를 먼저 채우고, 중립 카드는 빈자리를 메울 때만 (희귀도보다 컨셉이 우선)
  const score=c=>(cardConcept(c)===concept?40:cardConcept(c)==='neutral'?5:0)+RORDER.indexOf(c.r)*3+(c.core?10:0)+(c.kind==='pokemon'?2:0)+(c.tr?3:0);
  const curveOk=(c,slack)=>used[Math.min(7,effCost(c))]<curve[Math.min(7,effCost(c))]+slack;
  const pTarget=POKEMON_TARGET[concept]||POKEMON_TARGET.default;
  // 1) 진화 라인째로 포켓몬 채우기
  const lineOf=root=>{const out=[root];let cur=[root];while(cur.length){const nxt=POKEMON.filter(x=>cur.some(c=>x.from===c.id));out.push(...nxt);cur=nxt;}return out;};
  const lineScore=root=>{const l=lineOf(root).filter(c=>avail(c.id)>0&&(c===root||fits(c)||leads(c)));const off=l.filter(c=>!fits(c)).length;return Math.max(...l.map(score))+l.length-off*3;};
  const lineFits=r=>lineOf(r).some(c=>c!==r&&cardConcept(c)===concept&&avail(c.id)>0);
  const roots=COLLECTIBLE.filter(c=>c.kind==='pokemon'&&!c.from&&(fits(c)||lineFits(c))&&room(c.id)>0).sort((a,b)=>lineScore(b)-lineScore(a));
  for(const r of roots){
    if(kindCount('pokemon')>=pTarget||list.length>=30)break;
    const line=lineOf(r).filter(c=>c===r||fits(c)||leads(c));
    const hasEvo=line.some(c=>c.from&&avail(c.id)>0);
    if(!curveOk(r,hasEvo?2:0)&&!hasEvo)continue;
    while(room(r.id)>0&&list.length<30&&(cnt[r.id]||0)<2)add(r.id);
    // 진화체: 1진화부터, 같은 진화 전 포켓몬에서 나오는 진화체를 모두 합쳐 진화 전 장수까지만
    for(const st of [1,2])for(const c of line.filter(x=>x.stage===st).sort((a,b)=>score(b)-score(a))){
      const sib=POKEMON.filter(x=>x.from===c.from).reduce((n,x)=>n+(cnt[x.id]||0),0);
      while(room(c.id)>0&&(cnt[c.from]||0)-sib>0&&list.length<30&&kindCount('pokemon')<pTarget+3){add(c.id);break;}
      const sib2=POKEMON.filter(x=>x.from===c.from).reduce((n,x)=>n+(cnt[x.id]||0),0);
      if(room(c.id)>0&&(cnt[c.from]||0)-sib2>0&&list.length<30&&kindCount('pokemon')<pTarget+3)add(c.id);
    }
  }
  // 2) 트레이너·기술
  const rest=COLLECTIBLE.filter(c=>c.kind!=='pokemon'&&fits(c)&&limitOk(c)).sort((a,b)=>score(b)-score(a));
  // 컨셉 카드로 곡선을 조금 넘겨서라도 먼저 채우고, 남은 자리만 중립 카드로
  const own=rest.filter(c=>cardConcept(c)===concept),gen=rest.filter(c=>cardConcept(c)!==concept);
  for(const grp of [own,gen])for(const slack of [0,1,3])for(const c of grp){while(room(c.id)>0&&list.length<30&&limitOk(c)&&curveOk(c,slack))add(c.id);}
  // 3) 그래도 모자라면 아무 카드나 (진화체는 진화 전이 있을 때만)
  const any=COLLECTIBLE.filter(c=>limitOk(c)&&(!c.from||cnt[c.from])).sort((a,b)=>score(b)-score(a));
  for(const c of any){while(room(c.id)>0&&list.length<30&&limitOk(c))add(c.id);if(list.length>=30)break;}
  return list;
}
/* 난이도: ★1 쉬움 · ★2 보통 · ★3 어려움(관장 덱 강화) · ★4 마스터(강화 + 방어막 5, 카드 1장 더) */
const LEVELS=[
  {n:'쉬움',smart:0,bonus:{hp:-10},desc:'관장이 기본 덱에 체력 20으로 시작하고, 가끔 실수해요.'},
  {n:'보통',smart:2,desc:'관장이 기본 덱으로 제대로 싸워요.'},
  {n:'어려움',smart:3,hard:true,desc:'관장이 이번 턴의 수 순서를 끝까지 계산해서 둬요. 관장이 핵심 카드로 짠 덱으로 제대로 싸우고, 관장마다 체력이나 마나를 더 받아요. 카드를 꽤 모아야 해볼 만해요.'},
  {n:'마스터',smart:3,hard:true,bonus:{armor:5,cards:1},desc:'어려움 + 방어막 5, 카드 1장, 관장마다 체력·마나 보정. 잘 짠 덱으로도 5번에 1번 이기는 정도예요.'},
];
// ★3 이상 관장 덱: 그 관장 컨셉으로 모든 카드를 써서 자동으로 짠다 (그린은 직접 짠 덱)
GYMS.forEach(g=>{g.region=g.region||'kanto';g.role=g.role||'gym';});
/* 포켓몬 리그 연전 순서 */
const LEAGUES={kanto:['lorelei','bruno','agatha','lance','blue'],johto:['will','koga2','bruno2','karen','lance2']};
for(const k in LEAGUES)LEAGUES[k]=LEAGUES[k].map(id=>GYMS.find(g=>g.id===id));
const LEAGUE=LEAGUES.kanto;
GYMS.forEach(g=>{if(!g.hard)g.hard=buildDeck(g.concept,id=>CARDS[id].token?0:maxCopies(id));});
function gymDeck(gym,level){return LEVELS[level-1].hard?gym.hard:gym.list;}
/* 관장별 보정 (시뮬레이션으로 맞춘 값). ★1·★2는 물 타입 관장(이슬·칸나·류옹)만 스타터 덱 기준으로 낮춤.
   ★3·★4: 카드를 꽤 모은 덱(전설 제외)으로 ★3 약 40%, ★4 약 20% 이기도록.
   포켓몬 리그는 5연전이라 판마다 ★3 약 55%, ★4 약 45%. hp: 상대 체력 더하기, mana: 시작 최대 마나 더하기 */
const DIFF={"brock":{"3":{"hp":12,"mana":2},"4":{"hp":0,"mana":3}},"misty":{"3":{"hp":-6,"mana":1},"4":{"hp":-4,"mana":2},"1":{"hp":-8,"mana":0},"2":{"hp":-12,"mana":0}},"surge":{"3":{"hp":12,"mana":1},"4":{"hp":12,"mana":1}},"erika":{"3":{"hp":12,"mana":1},"4":{"hp":8,"mana":2}},"koga":{"3":{"hp":12,"mana":1},"4":{"hp":8,"mana":2}},"sabrina":{"3":{"hp":12,"mana":1},"4":{"hp":8,"mana":2}},"blaine":{"3":{"hp":12,"mana":1},"4":{"hp":4,"mana":2}},"giovanni":{"3":{"hp":4,"mana":2},"4":{"hp":8,"mana":2}},"lorelei":{"3":{"hp":-12,"mana":0},"4":{"hp":-9,"mana":0}},"bruno":{"3":{"hp":12,"mana":0},"4":{"hp":-9,"mana":0}},"agatha":{"3":{"hp":0,"mana":0},"4":{"hp":-9,"mana":0}},"lance":{"3":{"hp":-12,"mana":0},"4":{"hp":-9,"mana":0}},"blue":{"3":{"hp":-12,"mana":0},"4":{"hp":-6,"mana":0}},"falkner":{"3":{"hp":0,"mana":3},"4":{"hp":0,"mana":3}},"bugsy":{"3":{"hp":12,"mana":1},"4":{"hp":0,"mana":2}},"whitney":{"3":{"hp":0,"mana":3},"4":{"hp":0,"mana":3}},"morty":{"3":{"hp":12,"mana":1},"4":{"hp":12,"mana":2}},"chuck":{"3":{"hp":0,"mana":2},"4":{"hp":4,"mana":2}},"jasmine":{"3":{"hp":12,"mana":1},"4":{"hp":8,"mana":2}},"pryce":{"3":{"hp":-6,"mana":1},"4":{"hp":8,"mana":2},"1":{"hp":-8,"mana":0},"2":{"hp":-10,"mana":0}},"clair":{"3":{"hp":12,"mana":1},"4":{"hp":4,"mana":2}},"will":{"3":{"hp":-6,"mana":0},"4":{"hp":-6,"mana":0}},"koga2":{"3":{"hp":-6,"mana":0},"4":{"hp":12,"mana":0}},"bruno2":{"3":{"hp":0,"mana":0},"4":{"hp":12,"mana":0}},"karen":{"3":{"hp":-12,"mana":0},"4":{"hp":-9,"mana":0}},"lance2":{"3":{"hp":0,"mana":0},"4":{"hp":0,"mana":0}}};
function gymBonus(gym,level){const b=Object.assign({},LEVELS[level-1].bonus||{}),x=(DIFF[gym.id]||{})[level];if(x){b.hp=(b.hp||0)+(x.hp||0);b.mana=(b.mana||0)+(x.mana||0);}return b;}

/* ============================================================
   게임 엔진 (상태 G만 바꾼다)
   ============================================================ */
const MAX_HAND=10,MAX_BOARD=5,MAX_MANA=10,START_HP=30;
let G=null,UID=0;
const foe=s=>s==='me'?'ai':'me';
const typeOf=u=>CARDS[u.id].type;
const STADIUM_ATK={powerplant:'전기',tower:'고스트',dojo:'격투',dragonsden:'드래곤',hideout:'악'};
function stadiumAtk(u){if(!G.stadium)return 0;return STADIUM_ATK[G.stadium]===typeOf(u)?1:0;}
const TOOL_KW={muscleband:'rage',toxicorb:'poison',metalcoat:'tough',blackglasses:'stealth'};
function toolBonus(u){
  if(u.tool==='choiceband')return{a:2,h:0};
  if(u.tool==='muscleband')return{a:1,h:0};
  if(u.tool==='dragonfang')return typeOf(u)==='드래곤'?{a:2,h:2}:{a:1,h:1};
  if(u.tool==='metalcoat')return{a:0,h:2};
  if(u.tool==='blackglasses')return{a:1,h:0};
  return{a:0,h:0};
}
const handAtkOf=u=>{const c=CARDS[u.id];if(!c.handAtk)return 0;const f=findUnit(u.uid);return f&&G[f.side].hand.length>=6?c.handAtk:0;};
const atkOf=u=>Math.max(0,CARDS[u.id].atk+u.atkB+u.tmp+toolBonus(u).a+stadiumAtk(u)+handAtkOf(u));
const maxHpOf=u=>CARDS[u.id].hp+u.hpB+toolBonus(u).h+(G.stadium==='pewter'&&['바위','땅'].includes(typeOf(u))?2:0)+(G.stadium==='lighthouse'&&typeOf(u)==='강철'?2:0)+(G.stadium==='icepath'&&typeOf(u)==='얼음'?2:0)+(G.stadium==='nationalpark'&&typeOf(u)==='벌레'?1:0);
const hpOf=u=>maxHpOf(u)-u.dmg;
const has=(u,k)=>CARDS[u.id].kw.includes(k)||u.kwX.includes(k)||TOOL_KW[u.tool]===k;
const hidden=u=>has(u,'stealth')&&!u.revealed;
const canAttack=u=>u.attacks>0&&!u.sick&&!u.iced&&atkOf(u)>0&&hpOf(u)>0;
const findUnit=uid=>{for(const s of ['me','ai']){const u=G[s].board.find(x=>x.uid===uid);if(u)return{u,side:s};}return null;};
const parseT=t=>{const [k,v]=t.split(':');return k==='face'?{face:v}:{uid:+v};};
const who=s=>s==='me'?'나':G[s].name;
function log(text,w){if(G.quiet)return;G.log.push({text,who:w});if(G.log.length>100)G.log.shift();G.full.push(text);if(G.full.length>900)G.full.shift();}
/* 분석용 기록: 턴마다 양쪽 상태를 한 줄로 남긴다 (화면 기록에는 안 보임) */
function snapLog(){if(G.quiet)return;
  const side=s=>{const p=G[s];return `${s==='me'?'나':'적'} HP${p.hp}${p.armor?'+'+p.armor:''} 마나${p.maxMana} 손${p.hand.length} 덱${p.deck.length} [${p.board.map(u=>`${CARDS[u.id].name}${atkOf(u)}/${hpOf(u)}${u.frozen?'❄':''}`).join(', ')}]`;};
  G.full.push(`#${G.turnNo} ${G.turn==='me'?'내 턴':'적 턴'} | ${side('me')} | ${side('ai')}`);}
function fx(target,text,cls='',data=null){if(!G.quiet)G.fx.push({target,text,cls,data});}

/* ---------- 트리거: "~할 때마다" 능력 ----------
   ev: 일어난 일, subject: 그 일의 대상 포켓몬. 연쇄가 끝없이 이어지지 않도록 깊이를 제한한다. */
const sideOf=u=>{const f=findUnit(u.uid);return f?f.side:null;};
function emit(side,ev,subject){
  if(!G||G.over&&ev!=='turnEnd')return;
  if((G.depth||0)>6)return;
  G.depth=(G.depth||0)+1;
  try{
    for(const u of [...G[side].board]){
      const c=CARDS[u.id];if(!c.tr||hpOf(u)<=0)continue;
      for(const t of c.tr){
        if(t.on!==ev)continue;
        if((ev==='selfDamaged'||ev==='selfAttack')&&subject!==u)continue;
        if((ev==='allySummon'||ev==='allyDeath')&&subject===u)continue;
        if(t.kinds&&!(subject&&t.kinds.includes(subject.kind)))continue;
        if(t.type&&subject&&subject.uid&&typeOf(subject)!==t.type)continue;
        if(t.handMax!=null&&G[side].hand.length>t.handMax)continue;
        if(ev==='healed'){if(u.healT===G.turnNo)continue;u.healT=G.turnNo;}
        fx('u:'+u.uid,c.name.replace(/^.+의 /,'')+'!','info');
        runEffects(t.fx,side,null,u,c.type);
      }
    }
  }finally{G.depth--;}
}
function endTurn(side){emit(side,'turnEnd');
  // 규칙 '로켓단': 내 턴이 끝날 때 공격력이 가장 높은 내 포켓몬(같으면 왼쪽)을 빼앗아 간다
  if(G.rules&&G.rules.includes('rocket')&&side==='me'&&!G.rocketUsed){const b=G.me.board.filter(u=>hpOf(u)>0);
    if(b.length&&G.ai.board.length<MAX_BOARD){const m=Math.max(...b.map(atkOf)),u=b.find(x=>atkOf(x)===m);G.me.board=G.me.board.filter(x=>x!==u);u.sick=true;u.kwX=u.kwX.filter(k=>k!=='cover');G.ai.board.push(u);G.rocketUsed=true;
      fx('face:ai',`${CARDS[u.id].name} 납치!`,'info');log(`로켓단이 ${J.eul(CARDS[u.id].name)} 빼앗아 갔다!`,'ai');}}
  cleanup();}
/* myList: 내 덱, gym: {name,title,list,smart}, o: {meSmart, quiet} */
function newGame(myList,gym,o={}){
  UID=0;
  const mk=(name,list)=>({name,hp:START_HP,armor:0,mana:0,maxMana:0,deck:shuffle([...list]),hand:[],board:[],grave:[],fatigue:0,supporterUsed:false,played:[],stats:{evolve:0,kills:0,faceDmg:0}});
  G={me:mk('나',myList),ai:mk(gym.name,gym.list),gym,smart:{me:o.meSmart??2,ai:gym.smart??1},quiet:!!o.quiet,
    turn:null,turnNo:0,over:null,log:[],full:[],fx:[],sel:null,pending:null,busy:false,stadium:null,rewarded:false};
  G.me.skill=o.meSkill||listConcept(myList);G.ai.skill=gym.concept||listConcept(gym.list);
  const first=o.first||(RNG()<.5?'me':'ai'),second=foe(first);
  G.first=first;
  // 첫 손패에 기본 포켓몬이 최소 1장 들어오도록 (포켓몬 카드게임 규칙)
  for(const [s,n] of [[first,3],[second,4]]){
    const d=G[s].deck,top=d.slice(-n);
    if(!top.some(id=>CARDS[id].kind==='pokemon'&&!CARDS[id].from)){
      const k=d.findIndex(id=>CARDS[id].kind==='pokemon'&&!CARDS[id].from);
      if(k>=0)[d[k],d[d.length-1]]=[d[d.length-1],d[k]];
    }
  }
  for(let i=0;i<3;i++)draw(first,true);
  for(let i=0;i<4;i++)draw(second,true);
  G[second].hand.push({uid:++UID,id:'coin'});
  if(o.aiBonus){G.ai.armor+=o.aiBonus.armor||0;G.ai.hp+=o.aiBonus.hp||0;G.ai.maxMana+=o.aiBonus.mana||0;for(let i=0;i<(o.aiBonus.cards||0);i++)draw('ai',true);}
  log(first==='me'?'내가 먼저 시작해요.':`${gym.name} 관장이 먼저 시작해요. 나는 카드 1장과 동전을 더 받았어요.`,'turn');
  return first;
}
/* 멀리건: 처음 손패에서 고른 카드를 덱에 섞어 넣고 같은 수만큼 다시 뽑는다 (동전은 그대로) */
function mulligan(side,uids){
  const p=G[side],back=p.hand.filter(h=>uids.includes(h.uid)&&h.id!=='coin');
  if(!back.length)return 0;
  p.hand=p.hand.filter(h=>!back.includes(h));
  p.deck.push(...back.map(h=>h.id));p.deck=shuffle(p.deck);
  const coin=p.hand.filter(h=>h.id==='coin');p.hand=p.hand.filter(h=>h.id!=='coin');
  for(let i=0;i<back.length;i++)draw(side,true);
  // 기본 포켓몬이 한 장도 없으면 덱의 기본 포켓몬 하나와 바꿔 준다
  const isBasic=id=>CARDS[id].kind==='pokemon'&&!CARDS[id].from;
  if(!p.hand.some(h=>isBasic(h.id))){const k=p.deck.findIndex(isBasic);if(k>=0){const out=p.hand.pop();const [id]=p.deck.splice(k,1,out.id);p.hand.push({uid:++UID,id});}}
  p.hand.push(...coin);
  log(`${side==='me'?'나는':p.name+' 관장은'} 카드 ${back.length}장을 바꿨다.`,side);
  return back.length;
}
/* AI 멀리건: 비싼 카드(5 이상)와 진화 전이 손에 없는 진화 카드를 바꾼다 */
function aiMulligan(side){
  const p=G[side],ids=p.hand.map(h=>h.id);
  const bad=p.hand.filter(h=>{const c=CARDS[h.id];if(h.id==='coin')return false;if(c.from)return !ids.includes(c.from);return effCost(c)>=5;});
  return mulligan(side,bad.map(h=>h.uid));
}
function draw(side,quiet){
  const p=G[side];
  if(!p.deck.length){if(p.noFatigue)return;p.fatigue++;hurtFace(side,p.fatigue);log(`${side==='me'?'내':p.name} 덱이 비었다! 탈진 피해 ${p.fatigue}`,side);return;}
  const id=p.deck.pop();
  if(p.hand.length>=MAX_HAND){log(`손패가 가득 차서 ${CARDS[id].name} 카드가 버려졌다.`,side);if(side==='me')fx('face:me','손패 가득!','info');return;}
  p.hand.push({uid:++UID,id});
  if(!quiet&&side==='me')log(`${CARDS[id].name} 카드를 뽑았다.`,'me');
  if(!quiet)emit(side,'draw');
}
function startTurn(side){
  const p=G[side];G.turn=side;G.turnNo++;G.sel=null;G.pending=null;
  if(G.puzzle){if(side==='me')G.myTurns=(G.myTurns||1)+1;else G.foeTurns=(G.foeTurns||0)+1;}
  for(const s of ['me','ai'])for(const u of G[s].board)u.tmp=0;
  p.maxMana=Math.min(MAX_MANA,p.maxMana+1);p.mana=p.maxMana;if(p.lock){p.mana=Math.max(0,p.mana-p.lock);p.lock=0;}p.supporterUsed=false;p.exchanged=false;p.skillUsed=false;
  log(side==='me'?'── 내 턴 ──':`── ${p.name} 관장의 턴 ──`,'turn');snapLog();
  for(const u of p.board){
    u.sick=false;u.attacks=has(u,'windfury')?2:1;
    u.iced=u.frozen;u.frozen=false; // 얼어 있으면 이번 턴은 공격 불가, 다음 턴엔 풀림
    if(u.tool==='leftovers')healUnit(u,2);
    if(G.stadium==='garden'&&['풀','벌레'].includes(typeOf(u)))healUnit(u,2);
  }
  emit(side,'turnStart');
  if(G.events)for(const ev of G.events)if(!ev.done&&(ev.turn===G.turnNo||(ev.me&&side==='me'&&ev.me===G.myTurns)||(ev.foe&&side==='ai'&&ev.foe===G.foeTurns))){ev.done=true;G.lastEvent=ev;log(ev.text,'turn');runEffects(ev.fx,ev.side||side,null,null,null);cleanup();}
  draw(side);
  cleanup();
}
function makeUnit(id){const c=CARDS[id];return{uid:++UID,id,atkB:0,hpB:0,tmp:0,dmg:0,kwX:[],tool:null,shield:c.kw.includes('shield'),sick:!c.kw.includes('charge'),attacks:c.kw.includes('windfury')?2:1,frozen:false,iced:false,revealed:false};}
function summon(side,id){const p=G[side];if(p.board.length>=MAX_BOARD)return null;const u=makeUnit(id);p.board.push(u);emit(side,'allySummon',u);return u;}
function freeze(u,by){if(hpOf(u)<=0)return;u.frozen=true;fx('u:'+u.uid,'얼음!','info');if(by&&sideOf(u)!==by)emit(by,'enemyFrozen',u);}

function hurtUnit(u,n,type,src){
  if(n<=0||hpOf(u)<=0)return 0;
  // 회색시티 규칙: 바위·땅 포켓몬에게는 전기가 통하지 않는다 (젖었거나, 때린 쪽이 과충전이면 통함)
  if(type==='전기'&&G.rules&&G.rules.includes('rockwall')&&['바위','땅'].includes(typeOf(u))&&!has(u,'wet')&&!(src&&has(src,'overcharge'))){fx('u:'+u.uid,'안 통해!','info');return 0;}
  if(u.shield){u.shield=false;fx('u:'+u.uid,'튼튼함!','info');return 0;}
  if(has(u,'cover')&&sideOf(u)){const own=sideOf(u);fx('u:'+u.uid,'감싸기!','info');hurtFace(own,n);return 0;}
  const m=(type?typeMod(type,typeOf(u)):0)+(type==='전기'&&has(u,'wet')?1:0);
  let d=Math.max(1,n+m);
  if(has(u,'tough'))d=Math.max(1,d-1);
  if(u.tool==='focussash'&&d>=hpOf(u)&&hpOf(u)>1){d=hpOf(u)-1;u.tool=null;fx('u:'+u.uid,'기합의띠!','info');}
  u.dmg+=d;
  fx('u:'+u.uid,'-'+d,m>0?'se':'',{dmg:d,type:type||null,se:m>0});
  if(m>0)fx('u:'+u.uid,'효과 굉장!','info');
  if(hpOf(u)>0&&has(u,'rage')){u.atkB+=1;fx('u:'+u.uid,'근성 +1','heal');}
  const own=sideOf(u);if(own){emit(own,'allyDamaged',u);if(hpOf(u)>0)emit(own,'selfDamaged',u);}
  return d;
}
function hurtFace(side,n){
  const p=G[side],a=Math.min(p.armor,n);p.armor-=a;p.hp-=n-a;
  fx('face:'+side,a?`-${n} (방어막 ${a})`:'-'+n,'',{dmg:n,face:true,armor:a});
  if(G.turn===foe(side))G[foe(side)].stats.faceDmg+=n;
  if(n-a>0)emit(side,'faceDamaged');
}
/* 회복: 체력이 가득해도 회복 효과를 쓰면 '회복될 때' 능력이 발동한다 (물 컨셉) */
function healFace(side,n){const p=G[side],b=p.hp;p.hp=Math.min(START_HP,p.hp+n);if(p.hp>b)fx('face:'+side,'+'+(p.hp-b),'heal');if(n>0)emit(side,'healed');}
function healUnit(u,n){const b=u.dmg;u.dmg=Math.max(0,u.dmg-n);if(b>u.dmg)fx('u:'+u.uid,'+'+(b-u.dmg),'heal');const own=sideOf(u);if(own&&n>0&&hpOf(u)>0)emit(own,'healed',u);}
function tutor(side,n){
  const p=G[side];
  for(let k=0;k<n;k++){
    const idx=p.deck.map((id,i)=>[id,i]).filter(([id])=>CARDS[id].kind==='pokemon').map(x=>x[1]);
    if(!idx.length){log('덱에 포켓몬 카드가 없다.',side);return;}
    const [id]=p.deck.splice(pick(idx),1);
    if(p.hand.length>=MAX_HAND){log(`손패가 가득 차서 ${CARDS[id].name} 카드가 버려졌다.`,side);continue;}
    p.hand.push({uid:++UID,id});if(side==='me')log(`${CARDS[id].name} 카드를 손으로 가져왔다.`,'me');
  }
}
/* 효과 실행 — side: 쓰는 쪽, target: 'u:3' / 'face:ai', src: 효과를 낸 포켓몬, type: 피해 타입, card: 쓴 카드 */
function runEffects(list,side,target,src,type,card){
  const me=G[side],op=G[foe(side)];
  const tUnit=()=>{const t=target&&parseT(target);return t&&!t.face?(findUnit(t.uid)||{}).u:null;};
  const alive=b=>b.filter(u=>hpOf(u)>0);
  for(const e of list||[]){
    if(e.need&&!me.board.some(u=>u!==src&&hpOf(u)>0&&e.need.includes(typeOf(u))))continue; // 시너지: 그 타입 포켓몬이 내 필드에 있어야 발동
    switch(e.k){
      case 'selfKw':if(src&&src.uid){if(!has(src,e.kw))src.kwX.push(e.kw);if(e.kw==='charge')src.sick=false;fx('u:'+src.uid,KW[e.kw][0],'heal');}break;
      case 'tmpSelf':if(src&&src.uid){src.tmp+=e.n;fx('u:'+src.uid,'+'+e.n,'heal');}break;
      case 'armorCount':{const n=1+me.board.filter(u=>hpOf(u)>0&&e.types.includes(typeOf(u))).length;me.armor+=n;fx('face:'+side,'🛡+'+n,'heal');break;}
      case 'hide':{const u=tUnit();if(u){if(!has(u,'stealth'))u.kwX.push('stealth');u.revealed=false;fx('u:'+u.uid,'잠복!','info');}break;}
      case 'weaken':{const u=tUnit();if(u&&hpOf(u)>0){u.atkB-=e.n;fx('u:'+u.uid,'공격 -'+e.n,'info');}break;}
      case 'recharge':me.lock=(me.lock||0)+e.n;fx('face:'+side,'재충전…','info');break;
      case 'dmg':{const t=parseT(target);if(t.face)hurtFace(t.face,e.n);else{const u=tUnit();if(u)hurtUnit(u,e.n,type);}break;}
      case 'dmgRand':{const pool=alive(op.board);if(pool.length){const u=pick(pool);hurtUnit(u,e.n,type);log(`→ ${CARDS[u.id].name}에게 피해`,side);}break;}
      case 'face':hurtFace(foe(side),e.n);break;
      case 'aoe':for(const u of [...op.board])hurtUnit(u,e.n,type);break;
      case 'reattack':{const u=tUnit();if(u){u.attacks=Math.max(u.attacks,1);u.sick=false;fx('u:'+u.uid,'한 번 더!','heal');}break;}
      case 'lostAoe':{const s0=me.board.find(u=>e.from.includes(u.id)&&u.dmg>0);const n=s0?s0.dmg:0;if(s0)fx('u:'+s0.uid,'번개 '+n+'!','info');for(const u of [...op.board])hurtUnit(u,n,type);break;}
      case 'heal':{const t=parseT(target);if(t.face)healFace(t.face,e.n);else{const u=tUnit();if(u)healUnit(u,e.n);}break;}
      case 'fullheal':{const u=tUnit();if(u)healUnit(u,u.dmg);break;}
      case 'healAll':for(const u of me.board)healUnit(u,e.n);break;
      case 'healFace':healFace(side,e.n);break;
      case 'draw':for(let i=0;i<e.n;i++)draw(side);break;
      case 'bounce':{const t=parseT(target),f=t.uid?findUnit(t.uid):null;if(f&&has(f.u,'noball')){fx('u:'+f.u.uid,'싫어!','info');break;}if(f){const owner=G[f.side];if(owner.hand.length<MAX_HAND){owner.board=owner.board.filter(x=>x!==f.u);owner.hand.push({uid:++UID,id:f.u.id});fx('face:'+f.side,`${CARDS[f.u.id].name} 손으로!`,'info');log(`${CARDS[f.u.id].name}${J.i?'':''} 카드가 손으로 돌아갔다.`,side);}}break;}
      case 'copyUnit':{const u=tUnit();if(u){const k=summon(side,u.id);if(k)fx('u:'+k.uid,'복사!','info');}break;}
      case 'swapStats':{const u=tUnit();if(u){const A=atkOf(u),H=hpOf(u);u.atkB+=H-A;u.dmg=0;u.hpB+=A-maxHpOf(u);fx('u:'+u.uid,`${H}/${A}`,'info');}break;}
      case 'refresh':me.mana=Math.min(MAX_MANA,me.mana+e.n);fx('face:'+side,`마나 +${e.n}`,'heal');break;
      case 'explode':{const u=tUnit();if(u&&hpOf(u)>0){const n=atkOf(u);for(const x of [...op.board])if(hpOf(x)>0)hurtUnit(x,n,typeOf(u));u.dmg=maxHpOf(u);fx('u:'+u.uid,'대폭발!','info');}break;}
      case 'shieldUp':{const u=tUnit();if(u){u.shield=true;fx('u:'+u.uid,'튼튼함','heal');}break;}
      case 'catch':{const u=tUnit();if(!u)break;if(hpOf(u)>e.n){fx('u:'+u.uid,'튕겨 나왔다!','info');log(`${CARDS[u.id].name}이(가) 몬스터볼에서 튕겨 나왔다!`);break;}
        const ow=G[sideOf(u)];ow.board.splice(ow.board.indexOf(u),1);(G.caught=G.caught||[]).push(u.id);fx('face:'+sideOf(u),'잡았다!','heal');log(`${CARDS[u.id].name}을(를) 잡았다!`);break;}
      case 'wetAll':for(const u of [...G.me.board,...G.ai.board])if(!has(u,'wet')){u.kwX.push('wet');fx('u:'+u.uid,'젖음','info');}break;
      case 'giveKw':{const u=tUnit();if(u&&!has(u,e.kw)){u.kwX.push(e.kw);fx('u:'+u.uid,KW[e.kw][0],'heal');}break;}
      case 'atkFromLost':{const u=tUnit();if(u&&u.dmg>0){u.atkB+=u.dmg;fx('u:'+u.uid,'공격 +'+u.dmg,'heal');}break;}
      case 'buff':{const u=tUnit();if(u){u.atkB+=e.a;u.hpB+=e.h;if(e.kw&&!has(u,e.kw))u.kwX.push(e.kw);if(e.kw==='charge')u.sick=false;fx('u:'+u.uid,e.a||e.h?`+${e.a}/+${e.h}`:KW[e.kw][0],'heal');}break;}
      case 'buffAll':for(const u of me.board)if(e.h||!src||u.uid!==src.uid){u.atkB+=e.n;u.hpB+=e.h||0;fx('u:'+u.uid,e.h?`+${e.n}/+${e.h}`:'+'+e.n,'heal');}break;
      case 'buffSelf':if(src&&hpOf(src)>0){src.atkB+=e.a;src.hpB+=e.h;fx('u:'+src.uid,`+${e.a}/+${e.h}`,'heal');}break;
      case 'atkFromArmor':if(src&&me.armor){src.atkB+=me.armor;fx('u:'+src.uid,'+'+me.armor,'heal');}break;
      case 'transformRand':{const pool=alive(op.board);if(src&&pool.length){const t=pick(pool);Object.assign(src,{id:t.id,atkB:t.atkB,hpB:t.hpB,dmg:0,kwX:[...t.kwX],shield:CARDS[t.id].kw.includes('shield')});fx('u:'+src.uid,'변신!','info');log(`메타몽이 ${J.ro(CARDS[t.id].name)} 변신했다!`,side);}break;}
      case 'buffType':for(const u of me.board)if(e.types.includes(typeOf(u))){u.atkB+=e.a;u.hpB+=e.h;if(e.kw&&!has(u,e.kw))u.kwX.push(e.kw);fx('u:'+u.uid,e.kw?KW[e.kw][0]:`+${e.a}/+${e.h}`,'heal');}break;
      case 'tmpAtk':{const u=tUnit();if(u){u.tmp+=e.n;fx('u:'+u.uid,'+'+e.n,'heal');}break;}
      case 'tutor':tutor(side,e.n);break;
      case 'revive':{const ids=me.grave.filter(id=>CARDS[id].kind==='pokemon');if(!ids.length)break;const id=pick(ids);me.grave.splice(me.grave.indexOf(id),1);
        if(me.hand.length<MAX_HAND){me.hand.push({uid:++UID,id});log(`${CARDS[id].name} 카드가 손으로 돌아왔다.`,side);}break;}
      case 'discard':for(let i=0;i<e.n&&op.hand.length;i++){const k=Math.floor(RNG()*op.hand.length);const [h]=op.hand.splice(k,1);log(`${side==='me'?'상대':'내'} 손패의 ${CARDS[h.id].name} 카드가 버려졌다.`,side);fx('face:'+foe(side),'손패 -1','info');}break;
      case 'coin':me.mana+=1;break;
      case 'armor':me.armor+=e.n;fx('face:'+side,`방어막 +${e.n}`,'heal');break;
      case 'ramp':if(me.maxMana<MAX_MANA){me.maxMana=Math.min(MAX_MANA,me.maxMana+e.n);fx('face:'+side,`최대 마나 +${e.n}`,'heal');emit(side,'ramp');}break;
      case 'freeze':{const u=tUnit();if(u)freeze(u,side);break;}
      case 'freezeRand':{const pool=alive(op.board);shuffle(pool).slice(0,e.n).forEach(u=>freeze(u,side));break;}
      case 'freezeAll':alive(op.board).forEach(u=>freeze(u,side));break;
      case 'summon':for(let i=0;i<e.n;i++)summon(side,e.id);break;
      case 'selfDmg':hurtFace(side,e.n);break;
      case 'destroy':{const u=tUnit();if(u&&hpOf(u)>0){u.dmg=maxHpOf(u);fx('u:'+u.uid,'쓰러짐!','info');}break;}
      case 'faceCount':{const n=me.board.filter(u=>typeOf(u)===e.type).length;if(n)hurtFace(foe(side),n);break;}
      case 'grantCharge':for(const u of me.board)if(u!==src&&typeOf(u)===e.type){u.sick=false;u.atkB+=e.n;fx('u:'+u.uid,`신속 +${e.n}`,'heal');}break;
      case 'reviveSelf':if(src&&me.hand.length<MAX_HAND){me.hand.push({uid:++UID,id:src.id});log(`${J.i(CARDS[src.id].name)} 불꽃 속에서 손으로 돌아왔다!`,side);}break;
      case 'shatterFrozen':for(const u of op.board)if(hpOf(u)>0&&(u.frozen||u.iced)){u.dmg=maxHpOf(u);fx('u:'+u.uid,'산산조각!','info');}break;
      case 'fullHealAll':for(const u of me.board)healUnit(u,u.dmg);healFace(side,e.n);break;
      case 'atkFromMana':if(src){const n=Math.floor(me.maxMana/2);src.atkB+=n;if(n)fx('u:'+src.uid,'+'+n,'heal');}break;
      case 'atkFromCount':if(src){const n=me.board.filter(u=>u!==src&&typeOf(u)===e.type).length;src.atkB+=n;if(n)fx('u:'+src.uid,'+'+n,'heal');}break;
      case 'dmgRandCount':{const n=me.board.filter(u=>typeOf(u)===e.type).length;for(let i=0;i<n;i++){const pool=alive(op.board);if(!pool.length)break;hurtUnit(pick(pool),e.n,type);}break;}
      case 'sandstorm':for(const u of [...me.board,...op.board])if(!['바위','땅','강철'].includes(typeOf(u))&&u!==src)hurtUnit(u,e.n,null);break;
      case 'aoeAll':for(const u of [...me.board,...op.board])hurtUnit(u,e.n,type);break;
      case 'debuffRand':{const pool=alive(op.board);if(pool.length){const u=pick(pool);u.atkB-=e.n;fx('u:'+u.uid,'공격 -'+e.n,'info');}break;}
      case 'debuffAll':for(const u of alive(op.board)){u.atkB-=e.n;fx('u:'+u.uid,'공격 -'+e.n,'info');}break;
      case 'steal':for(let i=0;i<e.n;i++){if(!op.deck.length)break;const id=op.deck.pop();if(me.hand.length<MAX_HAND){me.hand.push({uid:++UID,id});log(`${side==='me'?'상대':'내'} 덱에서 ${CARDS[id].name} 카드를 훔쳤다!`,side);fx('face:'+foe(side),'훔침!','info');}}break;
      case 'stealthSelf':if(src&&src.uid&&has(src,'stealth')&&src.revealed){src.revealed=false;fx('u:'+src.uid,'잠복!','info');}break;
      case 'discount':{const pool=me.hand.filter(h=>h.id!=='coin'&&CARDS[h.id].cost-(h.disc||0)>0);if(pool.length){const top=Math.max(...pool.map(h=>CARDS[h.id].cost-(h.disc||0)));const h=e.big?pick(pool.filter(h=>CARDS[h.id].cost-(h.disc||0)===top)):pick(pool);h.disc=(h.disc||0)+e.n;log(`${CARDS[h.id].name} 카드의 비용이 ${e.n} 줄었다.`,side);}break;}
      case 'tutorType':{const idx=me.deck.map((id,i)=>[id,i]).filter(([id])=>CARDS[id].kind==='pokemon'&&CARDS[id].type===e.type).map(x=>x[1]);
        if(idx.length&&me.hand.length<MAX_HAND){const [id]=me.deck.splice(pick(idx),1);me.hand.push({uid:++UID,id,disc:e.disc||0});log(`${CARDS[id].name} 카드를 가져왔다.`,side);}break;}
      case 'dmgByLost':{const n=Math.max(1,Math.floor((START_HP-me.hp)/4));const t=parseT(target);if(t.face)hurtFace(t.face,n);else{const u=tUnit();if(u)hurtUnit(u,n,type);}break;}
      case 'randomCard':{const pool=(e.kind?COLLECTIBLE.filter(c=>c.kind===e.kind):COLLECTIBLE).filter(c=>!c.story);for(let i=0;i<(e.n||1);i++)if(me.hand.length<MAX_HAND){const c=pick(pool);me.hand.push({uid:++UID,id:c.id});log(`${c.name} 카드가 손에 들어왔다!`,side);}break;}
      case 'attach':{const u=tUnit();if(u){u.tool=card.id;fx('u:'+u.uid,card.name,'info');}break;}
      case 'stadium':G.stadium=card.id;fx('face:'+side,card.name,'info');break;
    }
  }
}
/* 기절 처리와 승패 판정 (기절 시 효과가 또 다른 기절을 부를 수 있어 반복) */
function cleanup(){
  for(let guard=0;guard<20;guard++){
    let any=false;
    for(const side of [G.turn||'me',foe(G.turn||'me')]){
      const p=G[side];const dead=p.board.filter(u=>hpOf(u)<=0);
      if(!dead.length)continue;
      any=true;p.board=p.board.filter(u=>hpOf(u)>0);
      for(const u of dead){
        p.grave.push(u.id);G[foe(side)].stats.kills++;
        log(`${side==='me'?'내':'상대'} ${J.eun(CARDS[u.id].name)} 쓰러졌다.`,side);
        if(CARDS[u.id].dr){const nm=CARDS[u.id].name;fx('u:'+u.uid,`${nm} 기절 효과!`,'info');log(`${side==='me'?'내':'상대'} ${nm}의 기절 효과: ${CARDS[u.id].dr.map(e=>effText(e)).join(', ')}`,side);runEffects(CARDS[u.id].dr,side,null,u,typeOf(u));}
        if(u.tool==='spelltag'){hurtFace(foe(side),4);fx('face:'+foe(side),'저주의부적!','info');}
        emit(side,'allyDeath',u);emit(foe(side),'enemyDeath',u);
      }
    }
    if(!any)break;
  }
  if(!G.over){const a=G.me.hp<=0,b=G.ai.hp<=0;if(a&&b)G.over='draw';else if(b)G.over='win';else if(a)G.over='lose';}
}
const costOf=h=>Math.max(0,CARDS[h.id].cost-(h.disc||0));
/* 카드를 낼 수 있는지와, 대상이 필요하면 고를 수 있는 대상 목록 */
function playCheck(side,i){
  const p=G[side],h=p.hand[i];if(!h)return{ok:false,why:'카드가 없어요.'};
  const c=CARDS[h.id],op=G[foe(side)];
  if(G.turn!==side)return{ok:false,why:'내 턴이 아니에요.'};
  if(c.kind==='pokemon'&&c.from){
    const bases=p.board.filter(u=>u.id===c.from);
    if(!bases.length)return{ok:false,why:`필드에 진화시킬 ${J.i(CARDS[c.from].name)} 없어요.`,exchange:true};
    if(costOf(h)>p.mana)return{ok:false,why:`마나가 ${costOf(h)-p.mana} 부족해요.`};
    return{ok:true,targets:bases.map(u=>'u:'+u.uid),evo:true};
  }
  if(costOf(h)>p.mana)return{ok:false,why:`마나가 ${costOf(h)-p.mana} 부족해요.`};
  if(c.kind==='pokemon'){
    if(p.board.length>=MAX_BOARD)return{ok:false,why:`필드에는 포켓몬을 ${MAX_BOARD}마리까지만 둘 수 있어요.`};
    return{ok:true,targets:null};
  }
  if(c.kind==='supporter'&&p.supporterUsed)return{ok:false,why:'서포터는 한 턴에 1장만 쓸 수 있어요.'};
  if(c.kind==='stadium'&&G.stadium===c.id)return{ok:false,why:'이미 같은 경기장이 나와 있어요.'};
  if(c.req&&c.req.hurt&&!p.board.some(u=>c.req.hurt.includes(u.id)&&u.dmg>0&&hpOf(u)>0))return{ok:false,why:`${J.i(CARDS[c.req.hurt[0]].name)} 다쳐야 쓸 수 있어요.`};
  if(c.fx.some(e=>e.k==='revive')&&!p.grave.some(id=>CARDS[id].kind==='pokemon'))return{ok:false,why:'아직 쓰러진 내 포켓몬이 없어요.'};
  if(c.fx.some(e=>e.k==='tutor')&&!p.deck.some(id=>CARDS[id].kind==='pokemon'))return{ok:false,why:'덱에 포켓몬 카드가 없어요.'};
  let targets=null;
  const vis=op.board.filter(u=>!hidden(u));
  if(c.target==='enemy-any')targets=[...vis.map(u=>'u:'+u.uid),'face:'+foe(side)];
  if(c.target==='enemy-unit'){targets=vis.map(u=>'u:'+u.uid);if(!targets.length)return{ok:false,why:'상대 필드에 포켓몬이 없어요.'};}
  if(c.target==='ally-any')targets=[...p.board.map(u=>'u:'+u.uid),'face:'+side];
  if(c.target==='any-unit'){targets=[...p.board.map(u=>'u:'+u.uid),...vis.map(u=>'u:'+u.uid)];if(!targets.length)return{ok:false,why:'대상이 될 포켓몬이 없어요.'};}
  if(c.target==='ally-unit'){
    const pool=p.board.filter(u=>(c.kind!=='tool'||!u.tool)&&!(has(u,'noball')&&c.fx.some(e=>e.k==='bounce'))&&(!c.only||c.only.includes(typeOf(u)))&&(!c.evo||CARDS[u.id].from));
    targets=pool.map(u=>'u:'+u.uid);
    if(!targets.length)return{ok:false,why:c.kind==='tool'?'도구를 붙일 수 있는 내 포켓몬이 없어요. (포켓몬마다 1개)':c.only?`효과를 줄 내 ${c.only.join('·')} 포켓몬이 없어요.`:c.evo?'진화한 내 포켓몬이 없어요.':'효과를 줄 내 포켓몬이 없어요.'};
  }
  const warn=(c.fx.some(e=>['aoe','dmgRand','freezeAll','freezeRand'].includes(e.k))&&!op.board.length)?'상대 필드에 포켓몬이 없어서 그 효과는 헛돌아요.':null;
  return{ok:true,targets,warn};
}
function playCard(side,i,target){
  const chk=playCheck(side,i);if(!chk.ok)return false;
  if(chk.targets&&!chk.targets.includes(target))return false;
  const p=G[side],h=p.hand[i],c=CARDS[h.id];
  p.mana-=costOf(h);p.hand.splice(i,1);p.played.push(c.id);
  if(c.kind==='supporter')p.supporterUsed=true;
  if(c.kind==='pokemon'&&chk.evo){
    const u=findUnit(parseT(target).uid).u,before=CARDS[u.id].name;
    u.id=c.id;u.dmg=Math.min(u.dmg,maxHpOf(u)-1);
    if(c.kw.includes('shield'))u.shield=true;
    if(c.kw.includes('charge'))u.sick=false;
    fx('u:'+u.uid,'진화!','info',{evolve:true});p.stats.evolve++;
    log(`${J.eun(who(side))} ${J.eul(before)} ${J.ro(c.name)} 진화시켰다!`,side);
    runEffects(c.bc,side,null,u,c.type);
  }else if(c.kind==='pokemon'){
    const u=summon(side,c.id);
    log(`${J.eun(who(side))} ${J.eul(c.name)} 냈다.`,side);
    runEffects(c.bc,side,null,u,c.type);
  }else{
    let tn='';if(target){const t=parseT(target);tn=t.face?` → ${t.face===side?'내':'상대'} 트레이너`:` → ${CARDS[findUnit(t.uid).u.id].name}`;}
    log(`${J.eun(who(side))} ${KIND_NAME[c.kind]} ${J.eul(c.name)} 썼다${tn}.`,side);
    runEffects(c.fx,side,target,null,c.type,c);
    emit(side,'playTrainer',{kind:c.kind});
  }
  cleanup();return true;
}
/* ============================================================
   트레이너 기술: 2마나, 턴당 1번. 덱 주력 컨셉의 포켓몬이 필드에 있어야 쓸 수 있고, 그 포켓몬과 시너지가 난다
   ============================================================ */
const SKILL_COST=2;
const SKILLS={
  fire:{n:'불꽃 응원',icon:'🔥',target:'ally-unit',mine:true,fx:[{k:'tmpAtk',n:2}],text:'내 속공 포켓몬 하나 이번 턴 공격 +2'},
  water:{n:'물의 파동',icon:'💧',target:'ally-any',fx:[{k:'heal',n:3},{k:'draw',n:1}],text:'내 포켓몬이나 트레이너 하나 체력 3 회복, 카드 1장 뽑기'},
  ice:{n:'냉동 지시',icon:'❄️',target:'enemy-unit',fx:[{k:'freeze'},{k:'dmg',n:1}],text:'상대 포켓몬 하나를 얼리고 피해 1'},
  grass:{n:'광합성',icon:'🌱',target:'ally-unit',mine:true,fx:[{k:'buff',a:1,h:1}],text:'내 성장 포켓몬 하나 +1/+1'},
  elec:{n:'번개 신호',icon:'⚡',fx:[{k:'dmgRandCount',n:1,type:'전기'}],text:'무작위 상대 포켓몬에게 피해 1을 내 전기 포켓몬 수만큼'},
  rock:{n:'바위 쌓기',icon:'🛡️',fx:[{k:'armorCount',types:['바위','땅']},{k:'buffType',types:['바위','땅'],a:0,h:1}],text:'방어막 +1, 내 바위·땅 포켓몬 수만큼 더 · 내 바위·땅 포켓몬 모두 체력 +1'},
  fight:{n:'특훈',icon:'💪',target:'ally-unit',mine:true,fx:[{k:'dmg',n:1},{k:'buff',a:1,h:0}],text:'내 근성 포켓몬 하나에게 피해 1, 공격 +1 (근성이 발동해요)'},
  poison:{n:'독가스',icon:'☠️',target:'enemy-unit',fx:[{k:'dmg',n:1},{k:'weaken',n:1}],text:'상대 포켓몬 하나에게 피해 1, 공격 -1'},
  psychic:{n:'예지',icon:'🔮',fx:[{k:'draw',n:1}],text:'카드 1장 뽑기'},
  ghost:{n:'저주 의식',icon:'👻',target:'ally-unit',mine:true,fx:[{k:'selfDmg',n:2},{k:'buff',a:2,h:0}],text:'내 트레이너 -2, 내 저주 포켓몬 하나 +2/+0'},
  bug:{n:'벌레 부르기',icon:'🐛',fx:[{k:'summon',id:'caterpie',n:1}],text:'캐터피 1마리 불러내기 (벌레 등장 능력 발동)'},
  dark:{n:'그림자 숨기',icon:'🌑',target:'ally-unit',mine:true,fx:[{k:'hide'},{k:'buff',a:1,h:1}],text:'내 기습 포켓몬 하나가 다시 잠복하고 +1/+1'},
  steel:{n:'담금질',icon:'⚙️',target:'ally-unit',mine:true,fx:[{k:'buff',a:1,h:2},{k:'armor',n:1}],text:'내 철벽 포켓몬 하나 +1/+2, 방어막 +1'},
  dragon:{n:'용의 기운',icon:'🐉',free:true,fx:[{k:'discount',n:1,big:true}],text:'손패에서 가장 비싼 카드 비용 -1'},
  neutral:{n:'몸통박치기',icon:'⭐',free:true,target:'enemy-any',fx:[{k:'dmg',n:1}],text:'상대 포켓몬이나 트레이너 하나에게 피해 1'}};
/* 덱의 주력 컨셉: 중립이 아닌 카드 중 가장 많은 컨셉 */
function listConcept(list){const m={};list.forEach(id=>{const k=cardConcept(CARDS[id]);if(k!=='neutral')m[k]=(m[k]||0)+1;});return Object.entries(m).sort((a,b)=>b[1]-a[1])[0]?.[0]||'neutral';}
const skillOf=side=>SKILLS[G[side].skill]||SKILLS.neutral;
const conceptUnits=(side)=>G[side].board.filter(u=>hpOf(u)>0&&cardConcept(CARDS[u.id])===G[side].skill);
function skillCheck(side){
  const p=G[side],sk=skillOf(side),op=G[foe(side)];
  if(G.turn!==side)return{ok:false,why:'내 턴이 아니에요.'};
  if(G.noSkill&&side==='me')return{ok:false,why:'이 장면에서는 트레이너 기술을 쓸 수 없어요.'};
  if(G.noSkill&&side==='ai')return{ok:false,why:''};
  if(p.skillUsed)return{ok:false,why:'트레이너 기술은 한 턴에 1번만 쓸 수 있어요.'};
  if(p.mana<SKILL_COST)return{ok:false,why:`마나가 ${SKILL_COST-p.mana} 부족해요.`};
  const mine=conceptUnits(side);
  if(!sk.free&&!mine.length){const c=CONCEPTS.find(x=>x.id===p.skill);return{ok:false,why:`필드에 ${c.icon}${c.name} 포켓몬이 있어야 쓸 수 있어요.`};}
  let targets=null;
  if(sk.target==='ally-unit')targets=(sk.mine?mine:p.board).map(u=>'u:'+u.uid);
  if(sk.target==='enemy-unit'){targets=op.board.filter(u=>!hidden(u)&&hpOf(u)>0).map(u=>'u:'+u.uid);if(!targets.length)return{ok:false,why:'상대 필드에 노릴 포켓몬이 없어요.'};}
  if(sk.target==='enemy-any')targets=[...op.board.filter(u=>!hidden(u)).map(u=>'u:'+u.uid),'face:'+foe(side)];
  if(sk.target==='ally-any')targets=[...p.board.filter(u=>hpOf(u)>0).map(u=>'u:'+u.uid),'face:'+side];
  return{ok:true,targets};
}
function useSkill(side,target){
  const chk=skillCheck(side);if(!chk.ok)return false;
  if(chk.targets&&!chk.targets.includes(target))return false;
  const p=G[side],sk=skillOf(side);
  p.mana-=SKILL_COST;p.skillUsed=true;p.stats.skill=(p.stats.skill||0)+1;
  fx('face:'+side,`${sk.icon} ${sk.n}`,'info');
  log(`${J.eun(who(side))} 트레이너 기술 「${sk.n}」을 썼다.`,side);
  runEffects(sk.fx,side,target||null,null,null);
  emit(side,'skill');
  cleanup();return true;
}
/* AI가 기술을 쓸지, 어디에 쓸지 */
function aiSkill(side){
  const chk=skillCheck(side);if(!chk.ok)return null;
  const p=G[side],op=G[foe(side)],sk=skillOf(side),id=p.skill;
  const U=t=>findUnit(parseT(t).uid).u;
  const best=(ts,f)=>{let b=null,bs=-Infinity;for(const t of ts){const s=f(t);if(s>bs){bs=s;b=t;}}return bs>-Infinity&&bs>0?b:null;};
  let t=null;
  switch(id){
    case 'fire':t=best(chk.targets,x=>canAttack(U(x))?atkOf(U(x))+1:0);break;
    case 'grass':case 'steel':t=best(chk.targets,x=>atkOf(U(x))+hpOf(U(x)));break;
    case 'fight':t=best(chk.targets,x=>hpOf(U(x))>=2?atkOf(U(x))+(canAttack(U(x))?3:0):0);break;
    case 'ghost':if(p.hp<=10)return null;t=best(chk.targets,x=>canAttack(U(x))?atkOf(U(x))+2:0);break;
    case 'dark':t=best(chk.targets,x=>{const u=U(x);return hidden(u)?0:atkOf(u)+2;});break;
    case 'ice':t=best(chk.targets,x=>{const u=U(x);return u.frozen?0:atkOf(u);});break;
    case 'water':t=best(chk.targets,x=>x.startsWith('face:')?Math.min(3,START_HP-p.hp)+0.5:Math.min(3,U(x).dmg||0)+(U(x).id==='golduck'?1:0));if(!t&&p.hand.length>=7)return null;if(!t)t=chk.targets[0];break;
    case 'poison':t=best(chk.targets,x=>{const u=U(x);return hpOf(u)<=1?10+atkOf(u):atkOf(u);});break;
    case 'neutral':{const k=chk.targets.find(x=>x.startsWith('u:')&&hpOf(U(x))<=1);t=k||'face:'+foe(side);break;}
    case 'elec':if(!op.board.length)return null;break;
    case 'psychic':if(p.hand.length>=8)return null;break;
    case 'bug':if(p.board.length>=MAX_BOARD)return null;break;
    case 'dragon':if(!p.hand.some(h=>costOf(h)>p.mana))return null;break;
  }
  if(chk.targets&&!t)return null;
  return{type:'skill',t};
}
/* 교환: 필드에 진화 전 포켓몬이 없는 진화 카드를 덱에 되돌리고, 덱에서 그 진화 전 포켓몬을 가져온다 (1마나, 턴당 1번) */
const EXCHANGE_COST=1;
function exchangeCheck(side,i){
  const p=G[side],h=p.hand[i];if(!h)return{ok:false};
  const c=CARDS[h.id];
  if(c.kind!=='pokemon'||!c.from||p.board.some(u=>u.id===c.from))return{ok:false};
  if(G.turn!==side)return{ok:false,why:'내 턴이 아니에요.'};
  if(p.exchanged)return{ok:false,why:'교환은 한 턴에 1번만 할 수 있어요.'};
  if(p.mana<EXCHANGE_COST)return{ok:false,why:`교환에는 마나 ${EXCHANGE_COST}이 필요해요.`};
  return{ok:true,base:p.deck.includes(c.from)?c.from:null};
}
function exchange(side,i){
  const chk=exchangeCheck(side,i);if(!chk.ok)return false;
  const p=G[side],[h]=p.hand.splice(i,1);
  p.mana-=EXCHANGE_COST;p.exchanged=true;
  p.deck.splice(Math.floor(RNG()*(p.deck.length+1)),0,h.id);
  if(chk.base){p.deck.splice(p.deck.indexOf(chk.base),1);p.hand.push({uid:++UID,id:chk.base});}
  else draw(side,true);
  log(`${J.eun(who(side))} ${J.eul(CARDS[h.id].name)} 덱에 되돌리고 ${chk.base?J.eul(CARDS[chk.base].name)+' 가져왔다':'카드 1장을 뽑았다'}.`,side);
  fx('face:'+side,'교환','info');
  return true;
}
function attackTargets(side,uid){
  const f=findUnit(uid);if(!f||f.side!==side||!canAttack(f.u))return[];
  const op=G[foe(side)],vis=op.board.filter(u=>!hidden(u)),taunts=vis.filter(u=>has(u,'taunt'));
  // 제멋대로: 고를 수 있는 상대 중 공격력이 가장 높은 하나(같으면 왼쪽)만
  if(has(f.u,'unruly')){const pool=taunts.length?taunts:vis;if(!pool.length)return['face:'+foe(side)];const m=Math.max(...pool.map(atkOf));return['u:'+pool.find(u=>atkOf(u)===m).uid];}
  if(taunts.length)return taunts.map(u=>'u:'+u.uid);
  return[...vis.map(u=>'u:'+u.uid),'face:'+foe(side)];
}
function attack(side,uid,target){
  if(!attackTargets(side,uid).includes(target))return false;
  const a=findUnit(uid).u;a.attacks--;a.revealed=true;
  const t=parseT(target),an=(side==='me'?'내 ':'상대 ')+CARDS[a.id].name;
  if(t.face){const n=atkOf(a)+(typeOf(a)==='불꽃'?1:0);hurtFace(t.face,n);log(`${J.i(an)} 트레이너를 공격! 피해 ${n}`,side);}
  else{
    const d=findUnit(t.uid).u,aAtk=atkOf(a),dAtk=atkOf(d);
    const dealt=hurtUnit(d,aAtk,typeOf(a),a);
    // 카운터: 공격받은 쪽이 받은 피해의 2배를 반격으로
    const backN=has(d,'counter')&&dealt>0&&hpOf(d)>0?dealt*2:dAtk;
    const back=backN>0?hurtUnit(a,backN,null):0;
    if(dealt>0&&has(a,'poison')&&hpOf(d)>0){d.dmg=maxHpOf(d);fx('u:'+d.uid,'맹독!','info');}
    if(back>0&&has(d,'poison')&&hpOf(a)>0){a.dmg=maxHpOf(a);fx('u:'+a.uid,'맹독!','info');}
    if(dealt>0&&has(a,'chill'))freeze(d,side);
    if(back>0&&has(d,'chill'))freeze(a,foe(side));
    // 동귀어진: 싸우다 쓰러지면 상대도
    if(has(d,'dbond')&&hpOf(d)<=0&&hpOf(a)>0){a.dmg=maxHpOf(a);fx('u:'+a.uid,'동귀어진!','info');}
    if(has(a,'dbond')&&hpOf(a)<=0&&hpOf(d)>0){d.dmg=maxHpOf(d);fx('u:'+d.uid,'동귀어진!','info');}
    if(d.tool==='rockyhelmet'&&hpOf(a)>0){hurtUnit(a,2,null);fx('u:'+a.uid,'울퉁불퉁멧!','info');}
    log(`${J.i(an)} ${J.eul(CARDS[d.id].name)} 공격! 피해 ${dealt}${back?`, 반격 ${back}`:''}`,side);
  }
  if(hpOf(a)>0)emit(side,'selfAttack',a);
  // 규칙 '발전기': 내 전기 포켓몬이 공격할 때마다 마나 +1
  if(G.rules&&G.rules.includes('dynamo')&&side==='me'&&typeOf(a)==='전기'){G.me.mana=Math.min(MAX_MANA,G.me.mana+1);fx('face:me','⚡ 마나 +1','heal');}
  cleanup();return true;
}
const previewMod=(aUid,dUid)=>{const a=findUnit(aUid),d=findUnit(dUid);if(!a||!d)return 0;const ty=typeOf(a.u);
  if(ty==='전기'&&G.rules&&G.rules.includes('rockwall')&&['바위','땅'].includes(typeOf(d.u))&&!has(d.u,'wet')&&!has(a.u,'overcharge'))return -99;
  return typeMod(ty,typeOf(d.u))+(ty==='전기'&&has(d.u,'wet')?1:0);};

/* ============================================================
   AI (양쪽 어디서나 쓸 수 있다: side = 'me' | 'ai')
   smart 0: 가끔 엉뚱하게 둠 · 1: 보통 · 2: 교환을 잘 따짐
   ============================================================ */
const val=u=>CARDS[u.id].cost+atkOf(u)+hpOf(u)/2;
const dmgTo=(n,type,u)=>u.shield?0:(type==='전기'&&G.rules&&G.rules.includes('rockwall')&&['바위','땅'].includes(typeOf(u))&&!has(u,'wet'))?0:Math.max(1,n+(type?typeMod(type,typeOf(u)):0)+(type==='전기'&&has(u,'wet')?1:0)-(has(u,'tough')?1:0));
const faceHp=p=>p.hp+p.armor;
function aiScore(side,c,chk){
  const p=G[side],op=G[foe(side)],ks=(c.fx||[]).map(e=>e.k),opFace='face:'+foe(side),myFace='face:'+side;
  const uOf=t=>findUnit(parseT(t).uid).u;
  if(c.kind==='pokemon'){
    const self=(c.bc||[]).find(e=>e.k==='selfDmg');
    if(self&&p.hp<=self.n+6)return null;
    if(chk.evo){const base=chk.targets.map(uOf).sort((a,b)=>a.dmg-b.dmg)[0];return{t:'u:'+base.uid,s:(c.cost+c.stage*2)*10+12};}
    let s=c.cost*10+(c.bc?3:0)+(c.kw.includes('charge')?2:0)+(c.tr?4:0);
    if((c.bc||[]).some(e=>e.k==='transformRand')){const best=op.board.reduce((m,u)=>Math.max(m,val(u)),0);if(best<6)return null;s=best*10;}
    if((c.bc||[]).some(e=>e.k==='ramp')&&p.maxMana<8)s+=8;
    return{t:null,s};
  }
  const self=c.fx.find(e=>e.k==='selfDmg');
  if(self&&p.hp<=self.n+6)return null;
  if(ks[0]==='dmg'||ks[0]==='dmgByLost'){
    const n=ks[0]==='dmg'?c.fx[0].n:Math.max(1,Math.floor((START_HP-p.hp)/4));
    if(faceHp(op)<=n)return{t:opFace,s:999};
    let best=null;
    for(const t of chk.targets.filter(t=>t.startsWith('u:'))){const u=uOf(t);if(dmgTo(n,c.type,u)>=hpOf(u)){const s=c.cost*10+val(u)*3;if(!best||s>best.s)best={t,s};}}
    if(best)return best;
    if(ks.includes('freeze')){const u=op.board.filter(x=>atkOf(x)>=3).sort((a,b)=>atkOf(b)-atkOf(a))[0];if(u)return{t:'u:'+u.uid,s:c.cost*8};}
    if(ks.includes('draw')||ks.includes('healFace'))return{t:opFace,s:4};
    if(c.kind==='move'&&c.type==='불꽃'&&G.smart[side]>=1)return{t:opFace,s:5}; // 불꽃은 얼굴을 노린다
    return p.hand.length>=8?{t:opFace,s:3}:null;
  }
  if(ks[0]==='freeze'){const u=chk.targets.map(uOf).filter(x=>atkOf(x)>=3&&!x.frozen).sort((a,b)=>atkOf(b)-atkOf(a))[0];return u?{t:'u:'+u.uid,s:c.cost*8+6}:null;}
  if(ks[0]==='destroy'){const u=chk.targets.map(uOf).sort((a,b)=>val(b)-val(a))[0];return u&&val(u)>=7?{t:'u:'+u.uid,s:c.cost*10+val(u)}:null;}
  if(ks[0]==='aoe'){const kills=op.board.filter(u=>dmgTo(c.fx[0].n,c.type,u)>=hpOf(u)).length;return kills>=2||(kills>=1&&op.board.length>=3)?{t:null,s:c.cost*10+kills*10}:null;}
  if(ks[0]==='dmgRand')return op.board.length?{t:null,s:c.cost*10}:null;
  if(ks[0]==='heal'){const hurt=p.board.filter(u=>u.dmg>=3).sort((a,b)=>val(b)-val(a))[0];if(hurt)return{t:'u:'+hurt.uid,s:12};return START_HP-p.hp>=c.fx[0].n?{t:myFace,s:8}:null;}
  if(ks[0]==='fullheal'){const hurt=p.board.filter(u=>u.dmg>=4).sort((a,b)=>b.dmg-a.dmg)[0];return hurt?{t:'u:'+hurt.uid,s:14}:null;}
  if(ks[0]==='healAll'){const miss=p.board.reduce((s,u)=>s+u.dmg,0)+(START_HP-p.hp);return miss>=5?{t:null,s:12}:null;}
  if(ks.includes('buffType')){const e=c.fx.find(x=>x.k==='buffType');const n=p.board.filter(u=>e.types.includes(typeOf(u))).length;const extra=ks.filter(k=>k!=='buffType').length;return n>=2||(n>=1&&extra)?{t:null,s:c.cost*10+n*4}:(extra&&p.hand.length<=5?{t:null,s:5}:null);}
  if(ks[0]==='buff'){const u=chk.targets.map(uOf).sort((a,b)=>(canAttack(b)-canAttack(a))||val(b)-val(a))[0];return u?{t:'u:'+u.uid,s:c.cost*10+5}:null;}
  if(ks[0]==='tmpAtk'){const u=chk.targets.map(uOf).filter(canAttack).sort((a,b)=>atkOf(b)-atkOf(a))[0];return u?{t:'u:'+u.uid,s:7}:null;}
  if(ks[0]==='attach'){const u=chk.targets.map(uOf).sort((a,b)=>val(b)-val(a))[0];return u?{t:'u:'+u.uid,s:c.cost*8+4}:null;}
  if(ks[0]==='stadium'){const mine=[...p.board.map(u=>typeOf(u)),...p.hand.map(h=>CARDS[h.id].type)].filter(t=>c.types.includes(t)).length;return mine>=1?{t:null,s:9}:null;}
  if(ks[0]==='armor'){return{t:null,s:START_HP-p.hp>=8||p.hand.length<=4?c.cost*9:c.cost*5};}
  if(ks[0]==='ramp'){const t=c.target?(chk.targets.map(uOf).sort((a,b)=>val(b)-val(a))[0]||{}).uid:null;const tt=c.target?(t?'u:'+t:null):null;if(c.target&&!tt)return null;
    return p.maxMana<8?{t:tt,s:c.cost*10+6}:(ks.includes('healAll')&&p.board.some(u=>u.dmg)||c.target?{t:tt,s:8}:null);}
  if(ks[0]==='aoeAll'){const k=op.board.filter(u=>dmgTo(c.fx[0].n,c.type,u)>=hpOf(u)).length,l=p.board.filter(u=>dmgTo(c.fx[0].n,c.type,u)>=hpOf(u)).length;return k-l>=2?{t:null,s:c.cost*10+(k-l)*10}:null;}
  if(ks[0]==='steal')return p.hand.length<=8&&op.deck.length?{t:null,s:8}:null;
  if(ks[0]==='tutorType')return p.hand.length<=7&&p.deck.some(id=>CARDS[id].type===c.fx[0].type&&CARDS[id].kind==='pokemon')?{t:null,s:7}:null;
  if(ks[0]==='discard')return op.hand.length>=2?{t:null,s:9}:null;
  if(ks[0]==='draw')return p.hand.length<=6?{t:null,s:c.cost*8}:null;
  if(ks[0]==='selfDmg')return p.hand.length<=6&&p.hp>14?{t:null,s:c.cost*8+5}:null;
  if(ks[0]==='tutor')return p.hand.length<=7?{t:null,s:6}:null;
  if(ks[0]==='revive')return p.hand.length<=8?{t:null,s:7}:null;
  return null;
}
function aiChoosePlay(side){
  const p=G[side],opts=[];
  p.hand.forEach((h,i)=>{if(h.id==='coin')return;const chk=playCheck(side,i);if(!chk.ok)return;const r=aiScore(side,CARDS[h.id],chk);if(r)opts.push({i,...r});});
  opts.sort((a,b)=>b.s-a.s);
  if(opts.length)return opts[0];
  const ci=p.hand.findIndex(h=>h.id==='coin');
  if(ci>=0&&p.hand.some(h=>{const c=CARDS[h.id];return c.kind==='pokemon'&&!c.from&&c.cost===p.mana+1&&p.board.length<MAX_BOARD;}))return{i:ci,t:null};
  return null;
}
function aiChooseAttack(side,u){
  const targets=attackTargets(side,u.uid);if(!targets.length)return null;
  const smart=G.smart[side],opFace='face:'+foe(side);
  const ready=G[side].board.filter(canAttack).reduce((s,x)=>s+atkOf(x),0);
  if(targets.includes(opFace)&&ready>=faceHp(G[foe(side)]))return opFace;
  if(smart===0&&RNG()<.35)return pick(targets);
  const aggro=G[side].board.some(x=>['불꽃'].includes(typeOf(x)))?.3:0; // 속공 덱은 얼굴을 더 노린다
  let best=null,bs=-Infinity;
  for(const t of targets){
    let s;
    if(t===opFace)s=atkOf(u)*((smart===2?1.1:1.6)+aggro);
    else{
      const d=findUnit(parseT(t).uid).u;
      const kill=(has(u,'poison')&&!d.shield)||dmgTo(atkOf(u),typeOf(u),d)>=hpOf(d);
      const die=(has(d,'poison')&&atkOf(d)>0&&!u.shield)||(atkOf(d)>0&&dmgTo(atkOf(d),null,u)>=hpOf(u));
      s=(kill?val(d)*2.2:atkOf(u)*.4)-(die?val(u)*1.6:0)+(has(d,'taunt')?1:0);
    }
    if(s>bs){bs=s;best=t;}
  }
  return best;
}
/* 한 턴 동안 AI가 둘 수 (UI는 이걸 한 수씩 보여 주고, 시뮬레이터는 한 번에 돌린다) */
/* 계획형 AI (smart 3, v30): 퍼즐 풀이기처럼 이번 턴에 둘 수 있는 수의 순서를 끝까지 따져 보고,
   턴을 마친 뒤의 판이 가장 좋은 줄의 첫 수를 둔다. 매 수마다 다시 계획(무작위 효과 대비).
   - 판 점수: 상대 트레이너를 쓰러뜨리면 최고 / 내 포켓몬 값 − 상대 포켓몬 값 / 상대 체력 깎기 / 다음 턴에 내가 죽을 위험은 크게 감점
   - 가지치기: 한 수 뒤 점수로 줄 세워 앞쪽 몇 개만 깊이 본다(노드 예산). 시뮬레이션은 복사본에서 조용히(quiet). */
function aiEval(side){const op=foe(side),me=G[side],o=G[op];
  if(o.hp<=0)return 1e9;if(me.hp<=0)return -1e9;
  const val=u=>{const a=atkOf(u),h=hpOf(u);if(h<=0)return 0;return a+h*0.7+(has(u,'taunt')?1:0)+(has(u,'poison')?2:0)+(u.shield?1.5:0)+(has(u,'windfury')?a*0.6:0)+(has(u,'stealth')?1:0);};
  const mine=me.board.reduce((t,u)=>t+val(u),0),theirs=o.board.reduce((t,u)=>t+val(u),0);
  const oHp=o.hp+o.armor,mHp=me.hp+me.armor;
  // 다음 턴 위험: 상대가 내 도발을 넘어 얼굴에 넣을 수 있는 대략의 피해
  const oAtk=o.board.filter(u=>hpOf(u)>0&&!u.frozen&&!u.iced).reduce((t,u)=>t+atkOf(u)*(has(u,'windfury')?2:1),0);
  const myTaunt=me.board.filter(u=>hpOf(u)>0&&has(u,'taunt')).reduce((t,u)=>t+hpOf(u)+(u.shield?2:0),0);
  const handV=pp=>pp.hand.reduce((t,h)=>t+0.6+Math.min(6,CARDS[h.id].cost||0)*AI_W.hand,0);
  let v=mine-theirs*1.15-oHp*AI_W.face+mHp*0.18+handV(me)-o.hand.length*0.2;
  if(oAtk-myTaunt>=mHp)v-=400;else if(oAtk>=mHp*0.7)v-=(oAtk-myTaunt)*0.5;
  const myAtk=me.board.filter(u=>hpOf(u)>0&&!u.frozen).reduce((t,u)=>t+atkOf(u),0);if(myAtk>=oHp)v+=30;
  return v;}
function aiActions(side){const p=G[side],out=[];
  p.hand.forEach((h,i)=>{const c=playCheck(side,i);if(!c.ok)return;if(c.targets)c.targets.forEach(t=>out.push({type:'play',i,t}));else out.push({type:'play',i,t:null});});
  const sk=skillCheck(side);if(sk.ok){if(sk.targets)sk.targets.forEach(t=>out.push({type:'skill',t}));else out.push({type:'skill',t:null});}
  p.board.forEach(u=>{if(canAttack(u))for(const t of attackTargets(side,u.uid))out.push({type:'attack',uid:u.uid,t});});
  return out;}
function aiPlanAction(side,budget=AI_BUDGET){
  const root=G,snap=JSON.stringify({...root,log:[],full:[],fx:[],quiet:true});let best=-1e18,bestFirst=null,nodes=0;
  const load=s=>{G=JSON.parse(s);};
  const dfs=(depth,first)=>{nodes++;const v=aiEval(side);if(v>best||(v===best&&!first)){best=v;bestFirst=first;}if(G.over||nodes>budget||depth>10)return;
    const A=aiActions(side);if(!A.length)return;const cur=JSON.stringify(G);
    const scored=[];for(const a of A){load(cur);try{if(!doAction(side,a))continue;}catch(e){continue;}cleanupSafe();scored.push({a,v:aiEval(side),s:JSON.stringify(G)});if(G.over&&G[foe(side)].hp<=0){scored[scored.length-1].v=1e9;}}
    scored.sort((x,y)=>y.v-x.v);const K=depth===0?7:depth<3?4:3;
    for(const x of scored.slice(0,K)){if(nodes>budget)break;load(x.s);dfs(depth+1,first||x.a);}};
  try{load(snap);dfs(0,null);}finally{G=root;}
  return bestFirst;}
let AI_BUDGET=900,AI_W={hand:0,face:0.45}; // ai.bench로 맞춤: 같은 덱 대결에서 기존 AI 상대 76%
function cleanupSafe(){try{cleanup();}catch(e){}}
function aiNextAction(side){
  if(G.over)return null;
  if(side==='ai'&&G.puzzle&&G.puzzle.spoil){const k=puzzleSpoil();if(k)return k;}
  const p=G[side];
  if(G.smart&&G.smart[side]>=3){
    if(!p.exchanged&&p.mana>=EXCHANGE_COST){const i=p.hand.findIndex((h,k)=>{const c=CARDS[h.id];return c.from&&!p.hand.some(x=>x.id===c.from)&&exchangeCheck(side,k).base;});if(i>=0)return{type:'exchange',i};}
    return aiPlanAction(side);}
  if(!p.exchanged&&p.mana>=EXCHANGE_COST){
    const i=p.hand.findIndex((h,k)=>{const c=CARDS[h.id];return c.from&&!p.hand.some(x=>x.id===c.from)&&exchangeCheck(side,k).base;});
    if(i>=0)return{type:'exchange',i};
  }
  const play=aiChoosePlay(side);
  if(play)return{type:'play',i:play.i,t:play.t};
  const sk=aiSkill(side);if(sk)return sk;
  for(let n=0;n<MAX_BOARD+1;n++){
    const u=G[side].board.filter(canAttack).sort((a,b)=>atkOf(b)-atkOf(a))[0];if(!u)return null;
    const t=aiChooseAttack(side,u);if(t)return{type:'attack',uid:u.uid,t};
    u.attacks=0;
  }
  return null;
}
/* ---------- 모험(스토리) 데이터 ----------
   장면 줄: {who:이름, img:'tr:파일'|'mon:도감번호', text} · {evolve:[전,후], text} (특별 장면)
   단계: puzzle(정해진 퍼즐, 풀이기로 답이 하나인지 확인함) · battle(내 덱으로 싸우는 보스전, 기믹 events) */
/* 퍼즐 규칙(기믹): spec.rules에 넣으면 엔진이 처리하고, 판을 시작할 때 '이번 판 규칙'으로 보여 준다 */
const RULE_INFO={
 dynamo:['⚡','발전기','정전이에요! 내 전기 포켓몬이 공격할 때마다 마나 +1.'],
 rockwall:['⛰️','바위 몸','바위·땅 포켓몬에게는 전기 공격이 통하지 않아요(피해 0). 단, 젖었거나 과충전된 포켓몬이 때리면 통해요.'],
 rocket:['🚀','로켓단의 그물','내 첫 턴이 끝나면, 공격력이 가장 높은 내 포켓몬(같으면 왼쪽)을 로켓단이 그물로 빼앗아 가요. 빼앗긴 포켓몬은 바로 상대 편에서 싸워요.'],
};
const ADVENTURE=[
 {id:'pallet',num:0,name:'태초마을',icon:'⚡',bg:'route',field:['route','#98cb80',500/753],
  blurb:'늦잠을 잔 출발의 아침, 남은 포켓몬은 말 안 듣는 피카츄 한 마리. 1번 도로의 깨비참 떼와 상록시티 포켓몬센터의 로켓단까지 — 둘의 여행은 여기서 시작된다.',
  intro:[
   {text:'열 살이 된 다음 날 아침. 알람 시계는 바닥에서 뒹굴고 있었고, 지우는 잠옷 바람으로 오박사 연구소까지 달렸다.'},
   {who:'오박사',img:'tr:oak',text:'저런, 한발 늦었구나. 오늘 아침에 온 아이들이 셋 다 데려갔단다.'},
   {who:'지우',text:'그럼… 저는 포켓몬 없이 출발해야 해요?'},
   {who:'오박사',img:'tr:oak',text:'남은 녀석이 하나 있긴 한데… 성격이 보통이 아니야.'},
   {text:'번개 무늬가 그려진 볼이 열리자, 노란 포켓몬이 튀어나와 지우를 빤히 올려다봤다.'},
   {who:'피카츄',img:'mon:25',text:'피카?'},
   {who:'지우',text:'우와… 잘 부탁해, 피카츄!'},
   {text:'지우가 두 팔을 벌린 순간 — 파지직! 정신을 차렸을 땐 머리카락이 사방으로 뻗쳐 있었다.'},
   {who:'오박사',img:'tr:oak',text:'볼 안에 들어가는 것도 싫어하고, 시키는 대로 하지도 않는단다. 그래도 같이 걷다 보면 서로 알게 될 게다.'}],
  stages:[
   {id:'p1',ver:1,tier:'T4',kind:'puzzle',icon:'🪨',name:'말 안 듣는 피카츄',foe:'깨비참',foeImg:'mon:21',lead:25,
    goal:'2턴 안에 새 포켓몬을 모두 쫓아내요 · 피카츄는 살아 있어야 해요',
    spec:{"foe": "깨비참", "goal": {"type": "clear", "turns": 2, "keep": ["ash_pikachu"]}, "seed": 1, "events": [{"foe": 1, "side": "ai", "text": "깨비참이 날카롭게 울자, 깨비참 떼가 몰려왔다!", "fx": [{"k": "summon", "id": "flock_spearow", "n": 2}]}], "me": {"hp": 30, "board": [{"id": "ash_pikachu"}], "hand": ["gust", "mv_follow", "ep_again"], "deck": ["ep_rock"], "mana": 2}, "ai": {"board": [{"id": "spearow"}, {"id": "pidgey", "hp": 3}, {"id": "pidgey", "hp": 3}], "hp": 30}},
    before:[
     {text:'1번 도로. 피카츄는 볼에 들어가기는커녕 지우와 열 걸음쯤 떨어져서 따라온다.'},
     {who:'지우',text:'좋아, 그럼 나 혼자 잡아 보지 뭐. 저기 풀 쪼는 녀석… 에잇!'},
     {text:'지우가 던진 돌멩이가 깨비참의 머리에 딱 맞았다. 깨비참의 눈빛이 순식간에 바뀌었다.'},
     {who:'깨비참',img:'mon:21',text:'깨비이익—!!'},
     {text:'놀란 구구 두 마리까지 풀숲에서 푸드덕 날아올라 길을 막았다. 깨비참은 하늘을 향해 길게 울었다 — 동료를 부르는 소리다.'},
     {who:'피카츄',img:'mon:25',text:'피카… (한숨)'},
     {text:'피카츄는 지우가 가리키는 쪽이 아니라, 늘 가장 사나운 상대에게 제멋대로 달려든다.'},
     {text:'그렇다면 방법은 하나 — 피카츄가 노릴 상대를 내가 "만들어" 주는 것.'}],
    after:[
     {text:'마지막 깨비참이 깃털을 흩뿌리며 달아났다. 지우는 무릎을 짚고 숨을 몰아쉬었다.'},
     {who:'지우',text:'봤지? 우리, 생각보다 손발이 잘 맞는데?'},
     {who:'피카츄',img:'mon:25',text:'…츄.'},
     {text:'피카츄는 고개를 홱 돌렸다. 그런데 멀리 하늘 저편에서, 훨씬 큰 날갯소리가 몰려오고 있었다.'}],
    hints:['피카츄는 공격할 상대를 고르지 못해요. 그런데 "도발"이 있으면, 제멋대로인 피카츄도 도발한 상대만 칠 수 있어요.','지금 가장 사나운 깨비참(체력 1)은 다음 턴 돌멩이 하나로 충분해요. 이번 턴 피카츄의 한 방은 질긴 구구에게 써 두세요. 주목 끌기를 꼭 내 포켓몬에게 써야 할까요?','열쇠: 주목 끌기→구구 · 피카츄⚔구구 → [다음 턴] → 바람일으키기→깨비참 떼 · 돌 던지기→깨비참 · 피카츄⚔깨비참 떼 · 한 번 더! · 피카츄⚔구구'],
    reward:{dust:30}},
   {id:'p2',ver:1,tier:'T4',kind:'puzzle',icon:'⛈️',name:'깨비참 떼의 습격',foe:'깨비참 떼',foeImg:'mon:22',lead:25,
    goal:'2턴 안에 새 포켓몬을 모두 쓰러뜨려요 · 피카츄는 살아 있어야 해요',
    spec:{"foe": "깨비참 떼", "goal": {"type": "clear", "turns": 2, "keep": ["ash_pikachu"]}, "seed": 2, "events": [{"foe": 1, "side": "ai", "text": "하늘을 가르는 울음소리 — 성난 깨비드릴조가 나타났다!", "fx": [{"k": "summon", "id": "angry_fearow", "n": 1}]}, {"me": 2, "side": "me", "text": "먹구름 사이로 천둥이 울린다… 피카츄의 볼이 번쩍였다!", "fx": []}], "me": {"hp": 5, "mana": 1, "board": [{"id": "ash_pikachu"}], "hand": ["ep_cover", "ep_rock", "ep_rock", "ep_rock"], "deck": ["ep_thunder"]}, "ai": {"hp": 30, "board": [{"id": "flock_spearow", "atk": 3}, {"id": "flock_spearow", "atk": 4, "hp": 3}, {"id": "flock_spearow", "atk": 4, "hp": 3}, {"id": "flock_spearow", "atk": 1, "hp": 3}]}},
    before:[
     {text:'하늘이 새카맣게 덮였다. 수십 마리의 깨비참, 그리고 맨 앞에서 부리를 번뜩이는 깨비드릴조.'},
     {who:'지우',text:'피카츄, 넌 도망쳐! 여긴 내가 막을게!'},
     {text:'쏟아지는 부리 사이로 지우가 피카츄 앞을 막아섰다. 먹구름 속에서 천둥이 낮게 울렸다.'},
     {who:'지우',text:'덤빌 거면 나한테 와! 내 포켓몬한텐 손대지 마!'},
     {who:'피카츄',img:'mon:25',text:'…피카.'},
     {text:'피카츄의 볼에서 불꽃이 튄다. 많이 다칠수록 번개는 세진다 — 하지만 너무 맞으면 쓰러진다.'},
     {text:'지우의 체력은 겨우 5. 감싸기로 대신 맞아 줄 수 있는 것도 몇 번뿐이다.'}],
    after:[
     {text:'피카츄가 지우의 어깨를 딛고 하늘로 뛰어올랐다. 다음 순간, 세상이 하얗게 번쩍였다.'},
     {text:'번개가 새 떼를 한꺼번에 흩어 버렸다. 비가 그치자 구름 사이로 무지갯빛 날개를 가진 새가 멀리 지나갔다.'},
     {who:'지우',text:'방금 그거… 너도 봤어?'},
     {who:'피카츄',img:'mon:25',text:'피카… 츄.'},
     {text:'피카츄가 처음으로, 지우가 내민 손을 피하지 않았다.'}],
    hints:['번개는 피카츄가 잃은 체력만큼 모두에게 피해를 줘요. 다음 턴에 나타날 깨비드릴조(체력 4)까지 쓸어버리려면, 피카츄는 이번 턴에 딱 4만큼 다쳐야 해요. 물론 살아 있어야 하고요.','피카츄는 공격력이 가장 높은 깨비참 떼에게 달려들어요. 공격력 4짜리가 둘이면 한 번에 다 감당할 수 없죠. 돌 던지기는 상대를 화나게 하지만, 세 번 맞으면 어떻게 될까요?','열쇠: 공격력 4인 깨비참 떼 하나에 돌 던지기 3번(쓰러뜨림) → 피카츄⚔남은 공격력 4 깨비참 떼(피카츄 체력 1 남음) → 감싸기→피카츄 → [다음 턴] → 번개'],
    reward:{dust:40}},
   {id:'p3',ver:1,tier:'T5',kind:'puzzle',icon:'🚀',name:'포켓몬센터의 정전',foe:'로켓단',foeImg:'tr:teamrocket',lead:25,
    goal:'상대 턴을 2번 버텨요 · 지우의 피카츄는 살아남아야 하고, 빼앗기면 안 돼요',
    spec:{"foe": "로켓단", "rules": ["dynamo", "rocket"], "goal": {"type": "survive", "turns": 2, "keep": ["ash_pikachu"]}, "seed": 3, "events": [{"foe": 1, "side": "ai", "text": "\"거기 서라!\" — 로켓단이 아보를 풀어 놓았다!", "fx": [{"k": "summon", "id": "ekans", "n": 1}]}], "me": {"hp": 8, "mana": 0, "board": [{"id": "ash_pikachu", "dmg": 1}, {"id": "center_pikachu"}, {"id": "center_pikachu"}], "hand": ["helpinghand", "stringshot", "ep_rock", "ep_rock", "ep_rock"], "deck": ["roar"]}, "ai": {"board": [{"id": "ekans", "atk": 3}, {"id": "ekans"}, {"id": "rattata"}, {"id": "rattata"}, {"id": "rattata"}], "hp": 30}},
    before:[
     {text:'상록시티 포켓몬센터. 지칠 대로 지친 피카츄가 치료를 받고 있을 때, 갑자기 모든 불이 꺼졌다.'},
     {who:'조이',img:'tr:nurse',text:'정전이에요! 센터의 피카츄들이 발전기를 돌려야 불이 들어와요!'},
     {text:'쨍그랑 — 천장 유리를 깨고 그림자 셋이 줄을 타고 내려왔다. 졸개들이 풀어 놓은 꼬렛 셋이 센터 안을 휘젓는다.'},
     {who:'로켓단',img:'tr:teamrocket',text:'센터에 모인 포켓몬은 전부 우리가 접수한다! 특히 거기, 말 안 듣는 피카츄!'},
     {text:'로켓단의 그물은 가장 센 포켓몬을 노린다. 빼앗긴 포켓몬은 그대로 우리를 향해 덤벼들 것이다.'},
     {text:'센터는 정전 — 센터 피카츄들이 싸워야 발전기가 돌고, 그때마다 마나가 생긴다.'}],
    after:[
     {text:'피카츄의 전기가 그물을 태워, 붙잡혀 있던 센터 피카츄가 풀려났다. 그 순간 발전기가 윙 하고 돌기 시작하고, 센터의 불이 한꺼번에 켜졌다.'},
     {who:'조이',img:'tr:nurse',text:'전기가 돌아왔어요! 이제 피카츄도 마음껏 힘을 쓸 수 있어요.'},
     {who:'로켓단',img:'tr:teamrocket',text:'흥, 이걸로 끝난 줄 알면 오산이다! 이번엔 우리 진짜 실력을 보여 주지!'}],
    hints:['정전이라 마나가 0이에요. 센터의 피카츄가 공격할 때마다 발전기가 돌아 마나 +1. 꼭 상대 포켓몬을 쳐야 할까요? 로켓단(트레이너)을 치면 반격도 없어요.','로켓단의 그물은 공격력이 가장 높은 포켓몬을 노려요. 지우의 피카츄(공격력 2)보다 센 포켓몬을 일부러 만들어 두면…? 단, 빼앗긴 포켓몬은 바로 우리에게 덤벼들어요. 실뿜기로 꼭 가장 센 아보를 얼려야 할까요?','열쇠: 돌 던지기로 꼬렛 셋 정리 → 센터 피카츄⚔로켓단(마나+1) → 도우미→그 센터 피카츄 → 다른 센터 피카츄⚔로켓단(마나+1) → 실뿜기→공격력 2인 아보 → [다음 턴] → 울부짖기→다친 아보 → 지우의 피카츄⚔빼앗긴 센터 피카츄'],
    reward:{dust:40}},
   {id:'boss',kind:'battle',icon:'⚔️',name:'로켓단, 하늘 저편으로',
    goal:'내 덱으로 로켓단을 이겨요 · 5번째 라운드: 발전기 가동(내 전기 포켓몬 +1/+1) · 9번째 라운드: 과부하(상대 포켓몬 모두 피해 2)',
    foe:{id:'rocket_pc',name:'로켓단',title:'상록시티 포켓몬센터',img:'tr:teamrocket',role:'adv',type:'독',concept:'neutral',ace:'arbok',smart:1,
     list:D('ekans',2,'arbok',2,'koffing',2,'weezing',2,'meowth',2,'rocket_meowth',2,'rattata',2,'raticate',2,'zubat',2,'golbat',1,'grimer',2,'muk',2,'potion',2,'pokeball',2,'research',2,'superpotion',1)},
    bonus:{hp:-4},
    events:[{turn:9,side:'me',text:'⚡ 센터의 피카츄들이 발전기를 돌린다! 내 전기 포켓몬 모두 +1/+1',fx:[{k:'buffType',types:['전기'],a:1,h:1}]},
            {turn:17,side:'me',text:'⚡ 발전기 과부하! 상대 포켓몬 모두 피해 2',fx:[{k:'aoe',n:2}]}],
    before:[
     {text:'불이 켜진 센터 한가운데, 로켓단이 몬스터볼을 줄줄이 꺼내 들었다.'},
     {who:'로켓단',img:'tr:teamrocket',text:'정전 따위는 핑계였을 뿐! 정정당당하게 빼앗아 주마!'},
     {who:'지우',text:'정정당당하게 빼앗는 게 어디 있어!'},
     {text:'센터 뒤편 발전기에서 피카츄들이 힘을 모으고 있다. 시간을 버티면, 그 힘이 우리 편이 된다.'}],
    after:[
     {text:'피카츄의 번개가 발전기의 전기까지 끌어모아 터져 나왔다. 로켓단은 폭발과 함께 하늘 저편으로 날아갔다.'},
     {who:'로켓단',img:'tr:teamrocket',text:'두고 보자아아—!'},
     {who:'조이',img:'tr:nurse',text:'피카츄가 지우 군을 지키려고 그렇게까지… 둘은 이제 진짜 짝꿍이네요.'},
     {text:'다음 날 아침. 지우의 어깨 위에는 피카츄가 앉아 있었다. 둘은 상록숲을 향해 걸음을 옮겼다.'}],
    reward:{tickets:2,card:'story_pikachu'}}],
 },
 {id:'forest',num:1,name:'상록숲',icon:'🌲',bg:'forest',field:['forest','#6dba79',500/753],
  blurb:'햇빛도 잘 들지 않는 깊은 숲. 캐터피를 만나고, 우두머리 피죤을 잡고, 독침붕 떼와 로켓단을 지나, 숲의 끝에서 기다리는 소년과 겨룬다.',
  intro:[
   {text:'태초마을을 떠난 지 사흘째. 상록숲은 한낮에도 어둑하고, 나뭇잎 사이로 벌레 소리가 끊이지 않는다.'},
   {who:'피카츄',img:'mon:25',text:'피카?'},
   {text:'어깨 위의 피카츄가 귀를 쫑긋 세웠다. 수풀이 바스락거리더니, 포충망을 든 소년이 튀어나왔다.'},
   {who:'곤충채집 소년',img:'tr:bugcatcher',text:'어, 너도 숲을 지나가는 거야? 조심해. 요즘 독침붕들이 엄청 예민하거든.'},
   {who:'곤충채집 소년',img:'tr:bugcatcher',text:'그리고 숲 끝에는 무서운 형이 있어. 벌레 포켓몬만 쓰는데 엄청 세. 다들 "사무라이"라고 불러.'},
   {text:'그때, 풀숲 너머에서 날카로운 새 울음소리가 들려왔다.'}],
  stages:[
   {id:'p1',ver:4,tier:'T4',kind:'puzzle',icon:'🧹',name:'캐터피를 지켜라',foe:'구구 떼',foeImg:'mon:17',lead:25,
    goal:'이번 턴에 상대 포켓몬을 모두 쓰러뜨려요 · 캐터피(진화해도)는 살아 있어야 해요',
    before:[
     {text:'작은 캐터피 한 마리가 새 떼에게 둘러싸여 있다. 맨 앞에는 덩치 큰 우두머리 피죤, 그 곁에 눈매가 사나운 구구 둘.'},
     {who:'캐터피',img:'mon:10',text:'삐이… 삐이이…!'},
     {who:'피카츄',img:'mon:25',text:'피카!'},
     {text:'셋을 한꺼번에 상대해야 한다. 그때, 캐터피의 몸이 희미하게 빛나기 시작했다.'}],
    hints:['공격할 수 있는 건 피카츄와, 진화하면 바로 싸울 수 있는 단데기. 돌아와!로 피카츄를 다시 내려면, 피카츄가 먼저 살아남아야 해요.','사나운 구구는 공격력 3이라, 체력 2인 피카츄가 치면 반격에 쓰러져요. 반격을 줄이는 방법이 손패에 있어요. 꼭 내 포켓몬에게만 쓰는 카드일까요?','전광석화로 구구를 3·1로 만든 뒤 그 구구에게 파워트릭 → 1·3. 반격이 1뿐이라 피카츄(전기→비행 +1)가 잡고 살아남아요. 그다음 돌아와!로 되돌려 다시 내요.'],
    spec:{foe:'구구 떼',goal:{type:'clear',keep:[['caterpie','metapod']]},seed:1,
     me:{mana:5,board:[{id:'pikachu'},{id:'caterpie'}],hand:['metapod','recall','quickattack','powertrick'],deck:[]},
     ai:{board:[{id:'flock_pidgeotto'},{id:'pidgey',atk:3},{id:'pidgey',atk:3}]}},
    after:[
     {text:'마지막 새가 깃털을 흩뿌리며 하늘로 달아났다.'},
     {who:'피카츄',img:'mon:25',text:'피카… 츄우.'},
     {text:'몬스터볼에서 튀어나온 피카츄가 볼을 노려본다. 역시 볼 안은 싫은가 보다.'},
     {who:'단데기',img:'mon:11',text:'…….'},
     {who:'곤충채집 소년',img:'tr:bugcatcher',text:'싸우는 도중에 진화하다니! 그 단데기, 분명 너를 따라가고 싶은 거야.'},
     {text:'단데기가 동료가 되었다!'}],
    reward:{dust:40}},
   {id:'pb',ver:1,tier:'T4',kind:'puzzle',icon:'🔴',name:'우두머리 피죤 잡기',foe:'야생 피죤',foeImg:'mon:17',lead:25,
    goal:'이번 턴에 야생 피죤을 잡아요 · 피죤을 쓰러뜨리면 실패 · 몬스터볼은 체력 2 이하일 때만 통해요 · 단데기는 살아 있어야 해요',
    before:[
     {text:'단데기와 함께 맞은 다음 날 아침. 높은 나뭇가지 위에서 커다란 그림자가 이쪽을 내려다보고 있었다.'},
     {text:'어제 캐터피를 노리던 우두머리 피죤이다. 오늘은 혼자다.'},
     {who:'지우',text:'어제 그 녀석이야…! 근데 저 날개 좀 봐. 진짜 멋있다. 피카츄, 저 피죤 우리 동료로 만들자!'},
     {who:'곤충채집 소년',img:'tr:bugcatcher',text:'잡으려면 너무 세게 치면 안 돼. 기절해 버리면 볼도 소용없거든. 딱 지쳤을 때 던지는 거야.'},
     {text:'게다가 저 피죤은 맞을수록 더 사나워진다. 기회는 이번 한 번 — 피해를 딱 맞춰야 한다.'}],
    after:[
     {text:'피죤의 마지막 반격에 피카츄가 털썩 주저앉았다. 그 순간, 지우가 힘껏 몬스터볼을 던졌다.'},
     {text:'몬스터볼이 한 번, 두 번, 세 번 흔들리더니 — 딸깍 소리를 내며 멈췄다.'},
     {who:'지우',text:'피죤… 잡았다!'},
     {who:'피카츄',img:'mon:25',text:'피카… 피카피!'},
     {who:'지우',text:'피카츄, 괜찮아? …고마워. 네 덕분이야.'},
     {text:'볼에서 나온 피죤이 지우의 팔에 내려앉아 날개를 접었다. 어제의 사나운 눈빛은 어디에도 없었다.'},
     {who:'곤충채집 소년',img:'tr:bugcatcher',text:'우와, 우두머리를 잡다니! 이제 하늘도 네 편이네.'},
     {text:'피죤이 동료가 되었다!'}],
    hints:["피죤의 체력 7을 딱 1~2만 남겨야 해요. 번개는 피카츄가 잃은 체력만큼 피해를 줘요 — 그럼 피카츄를 먼저 다치게 할 방법이 있을까요? (전기는 비행 포켓몬에게 피해 +1)", "대타출동을 피카츄에게 쓰면 피카츄가 피해 2를 입어요. 근성 덕분에 공격력도 올라요. 하지만 번개 뒤에 그대로 치면 너무 세요 — 파워트릭으로 공격력과 체력을 맞바꿔 보세요.", "정답: 대타출동→피카츄 → 번개 → 파워트릭→피카츄 → 피카츄⚔야생 피죤 → 몬스터볼→야생 피죤"],
    spec:{"foe": "야생 피죤", "goal": {"type": "catch", "targets": ["wild_pidgeotto"], "spare": ["wild_pidgeotto"], "keep": ["metapod"]}, "seed": 21, "me": {"mana": 4, "board": [{"id": "story_pikachu"}, {"id": "metapod", "atk": 0}], "hand": ["ep_ball", "ep_thunder", "powertrick", "mv_substitute"], "deck": []}, "ai": {"board": [{"id": "wild_pidgeotto", "hp": 7}]}},
    reward:{dust:40,card:'story_pidgeotto'}},
   {id:'p2',ver:3,tier:'T4',kind:'puzzle',icon:'🛡️',name:'독침붕 떼를 버텨라',foe:'독침붕 떼',foeImg:'mon:15',lead:11,
    goal:'상대 턴을 버텨요 · 단데기가 살아남아야 해요',
    before:[
     {text:'단데기가 된 지 이틀째. 아직 단데기가 할 줄 아는 건 단단해지기뿐이다.'},
     {text:'숲 깊은 곳을 지나던 그때, 머리 위에서 웅웅거리는 날갯소리가 쏟아졌다.'},
     {who:'피카츄',img:'mon:25',text:'피카피카!!'},
     {text:'독침붕 떼다! 덩치 큰 독침붕 셋 — 그중 하나는 몸이 가늘고 독침이 유난히 길다. 그 뒤로 독이 번뜩이는 야생 독침붕 둘.'},
     {text:'다섯을 다 쓰러뜨릴 순 없다. 움직이지 못하는 단데기를 지켜, 이번 턴만 버티면 된다.'}],
    hints:['다섯 마리를 다 쓰러뜨릴 수는 없어요. 쓰러뜨리지 않고도 공격을 막는 방법이 손패에 몇 가지인지 세어 보세요. 전광석화로 뽑힐 카드까지요.','단단해지기의 튼튼함은 첫 피해 한 번만 막아요. 맹독 야생 독침붕 둘이 모두 단데기를 찌르면 끝이에요. 체력 2짜리 독침붕을 피카츄로 잡으면, 야생 독침붕은 누가 맡죠?','파워트릭은 상대에게도 쓸 수 있어요. 공격력 7·체력 2인 독침붕이 2·7이 되면, 두 번 찔러도 4뿐이에요.'],
    spec:{foe:'독침붕 떼',goal:{type:'survive',keep:['metapod']},seed:3,
     me:{mana:5,board:[{id:'metapod',atk:0},{id:'pikachu'}],hand:['harden','powertrick','roar','quickattack'],deck:['stringshot']},
     ai:{board:[{id:'beedrill'},{id:'beedrill'},{id:'beedrill',atk:7,hp:2},{id:'wild_beedrill',hp:3},{id:'wild_beedrill',hp:3}]}},
    after:[
     {text:'마지막 독침붕의 침이 단데기의 껍질에 부딪혀 튕겨 나갔다.'},
     {text:'그 순간, 단데기의 등에 가느다란 금이 갔다.'},
     {evolve:[11,12],text:'단데기가… 빛나고 있다!'},
     {who:'버터플',img:'mon:12',text:'프리이—!'},
     {text:'버터플이 날갯짓하자 반짝이는 가루가 흩날렸고, 독침붕 떼는 숲 저편으로 물러났다.'},
     {text:'단데기는 버터플로 진화했다!'}],
    reward:{dust:40}},
   {id:'p3',ver:4,tier:'T5',kind:'puzzle',icon:'🗡️',name:'로켓단을 날려 보내라',foe:'로켓단',foeImg:'tr:teamrocket',lead:12,
    goal:'이번 턴에 로켓단을 쓰러뜨려요 · 피카츄(한 마리라도)는 살아 있어야 해요',
    before:[
     {text:'숲 출구가 보일 무렵, 길 한가운데에 그림자 셋이 버티고 섰다.'},
     {who:'로켓단',img:'tr:teamrocket',text:'거기 서라! 그 피카츄, 우리가 접수하겠다!'},
     {who:'로켓단',img:'tr:teamrocket',text:'아보크, 내루미! 길을 막아! 또도가스, 또가스, 뒤에서 버텨!'},
     {text:'독니의 아보크와 커다란 혀의 내루미가 겹겹이 길을 막았다. 지난번에 통했던 수는 이미 읽혔을 것이다.'},
     {who:'피카츄',img:'mon:25',text:'피카… 피카피!'},
     {text:'이번 턴에 끝내야 한다!'}],
    hints:['"체력 높은 도발은 울부짖기로 돌려보낸다" — 지난번엔 통했지만, 이번엔 그러면 2가 모자라요. 손패의 카드를 꼭 당연한 쪽에만 써야 할까요?','내루미는 공격력 2·체력 7이에요. 파워트릭은 상대에게도 쓸 수 있어요. 7·2가 된 내루미는 피카츄 한 방에 쓰러지지만, 반격 7에 피카츄도 쓰러져요. 그럼 트레이너는 누가 치죠?','흉내내기로 내 피카츄를 하나 더 내요(신속이라 바로 공격). 한 마리는 내루미와 맞바꾸고, 남은 피카츄로 공격 → 돌아와! → 다시 내서 또 공격. 아보크는 울부짖기로.'],
    spec:{foe:'로켓단',goal:{type:'lethal',keep:['pikachu']},seed:94,
     me:{mana:7,board:[{id:'forest_butterfree'},{id:'pikachu'}],hand:['roar','recall','powertrick','mimic','quickattack'],deck:[]},
     ai:{hp:9,board:[{id:'arbok',kw:['taunt']},{id:'weezing'},{id:'lickitung'},{id:'koffing'}]}},
    after:[
     {text:'버터플의 날갯바람에 휘말린 로켓단이 하늘 높이 떠올랐다.'},
     {who:'로켓단',img:'tr:teamrocket',text:'이번에도 이렇게 되는 거냐아아~!'},
     {text:'반짝. 하늘 저편에서 작은 별 하나가 빛났다.'},
     {who:'피카츄',img:'mon:25',text:'피카츄!'}],
    reward:{dust:40}},
   {id:'boss',kind:'battle',icon:'⚔️',name:'숲의 사무라이',
    goal:'내 덱으로 사무라이 소년을 이겨요 · 4번째·7번째 라운드에 독침붕 떼가 날아들어 양쪽 포켓몬 모두 피해 1',
    foe:{id:'samurai',name:'사무라이 소년',title:'상록숲',img:'tr:samurai',role:'adv',type:'벌레',concept:'bug',ace:'pinsir',smart:1,
     list:D('caterpie',2,'metapod',2,'butterfree',1,'weedle',2,'kakuna',2,'beedrill',1,'pinsir',2,'scyther',2,'paras',2,'parasect',1,'venonat',2,'venomoth',1,'pinmissile',2,'potion',2,'pokeball',2,'research',2,'nationalpark',1,'superpotion',1)},
    bonus:{hp:-4},
    events:[{turn:7,text:'🐝 독침붕 떼가 날아들었다! 양쪽 포켓몬 모두 피해 1',fx:[{k:'aoeAll',n:1}]},{turn:13,text:'🐝 독침붕 떼가 또 날아들었다! 양쪽 포켓몬 모두 피해 1',fx:[{k:'aoeAll',n:1}]}],
    before:[
     {text:'숲의 끝. 나무 그루터기 위에 머리띠를 질끈 동여맨 소년이 팔짱을 끼고 서 있다.'},
     {who:'사무라이 소년',img:'tr:samurai',text:'기다리고 있었다. 태초마을에서 온 트레이너, 너지?'},
     {who:'사무라이 소년',img:'tr:samurai',text:'이 숲의 벌레 포켓몬이 얼마나 강한지 보여 주마. 승부다!'},
     {text:'근처 나무에서 독침붕들이 웅웅거린다. 언제 끼어들지 모른다.'}],
    after:[
     {who:'사무라이 소년',img:'tr:samurai',text:'…훌륭하다. 포켓몬을 아끼는 마음이 싸움에 그대로 보였어.'},
     {who:'사무라이 소년',img:'tr:samurai',text:'회색시티의 웅은 바위처럼 단단하다. 방심하지 마라.'},
     {text:'숲을 빠져나오자, 멀리 회색시티의 지붕들이 보이기 시작했다.'}],
    reward:{tickets:2,card:'forest_butterfree'}}],
 },
 {id:'pewter',num:2,name:'회색시티',icon:'🪨',bg:'mountain',field:['mountain','#b9a98a',500/753],
  blurb:'돌로 지은 회색 마을. 바위 포켓몬만 쓰는 관장 웅에게 피카츄의 전기는 통하지 않는다. 발전소와 스프링클러, 그리고 관장을 지키려는 작은 동생들까지 — 첫 배지를 향한 도전.',
  intro:[
   {text:'상록숲을 빠져나오자, 잿빛 돌담이 늘어선 마을이 나타났다. 회색시티 — 첫 번째 체육관이 있는 곳이다.'},
   {who:'지우',text:'드디어 체육관이다! 피카츄, 우리 첫 배지를 따러 가자!'},
   {who:'피카츄',img:'mon:25',text:'피카!'},
   {text:'체육관 앞에서 마주친 수련생이 피식 웃었다.'},
   {who:'수련생',text:'전기 쥐로 웅 관장님께 덤비겠다고? 여기 포켓몬은 전부 바위야. 번개 따위는 간지럼도 안 탄다고.'},
   {who:'지우',text:'해 보기 전엔 모르는 거잖아!'}],
  stages:[
   {id:'p1',ver:1,tier:'T4',kind:'puzzle',icon:'⛰️',name:'돌담 앞의 수련생',foe:'체육관 수련생',foeImg:'mon:74',lead:25,
    goal:'이번 턴에 수련생의 포켓몬을 모두 판에서 치워요 · 피카츄는 살아 있어야 해요 · ⛰️ 바위 몸: 바위·땅에게 전기 피해 0',
    before:[
     {text:'체육관 마당. 수련생이 관장에게 빌렸다는 롱스톤 두 마리를 내보냈다. 바위로 된 거대한 몸이 앞을 가로막는다.'},
     {who:'수련생',text:'자, 마음껏 번개를 쏴 봐. 우리 애들은 꿈쩍도 안 할 테니까.'},
     {text:'바위와 땅 포켓몬에게는 피카츄의 전기가 전혀 통하지 않는다.'},
     {who:'지우',text:'피카츄의 전기가 안 통하면… 피죤, 네가 해 줘! 꼭 쓰러뜨려야만 이기는 건 아니잖아.'}],
    after:[
     {text:'롱스톤들이 물러나자 체육관 마당이 텅 비었다.'},
     {who:'수련생',text:'이, 이럴 수가… 전기도 안 통하는데 어떻게…'},
     {who:'지우',text:'통하는 방법을 찾으면 되잖아. 웅 관장님은 어디 계셔?'}],
    hints:["피카츄의 전기는 롱스톤에게 0이에요. 피해를 줄 수 있는 건 피죤과 기술 카드뿐인데, 롱스톤은 체력이 7이나 돼요. 목표는 '판에서 치우기' — 꼭 쓰러뜨려야만 할까요?", "울부짖기로 하나는 판에서 치울 수 있어요. 남은 하나는 체력 7 — 파워트릭은 상대 포켓몬에게도 쓸 수 있어요.", "정답: 울부짖기→롱스톤 → 파워트릭→남은 롱스톤 → 전광석화→롱스톤 → 피죤⚔롱스톤"],
    spec:{"foe": "체육관 수련생", "rules": ["rockwall"], "goal": {"type": "clear", "keep": ["story_pikachu"]}, "seed": 11, "me": {"mana": 3, "board": [{"id": "story_pikachu"}, {"id": "story_pidgeotto"}], "hand": ["quickattack", "roar", "powertrick"], "deck": []}, "ai": {"board": [{"id": "onix"}, {"id": "onix"}]}},
    reward:{dust:40}},
   {id:'p2',ver:1,tier:'T4',kind:'puzzle',icon:'🔌',name:'수력발전소의 아저씨',foe:'웅',foeImg:'tr:brock',lead:25,
    goal:'2턴 안에 웅의 롱스톤을 쓰러뜨려요 · 피카츄는 살아 있어야 해요 · ⛰️ 바위 몸 (과충전이면 전기가 통해요)',
    before:[
     {text:'첫 대결은 완패였다. 롱스톤의 몸에 피카츄의 전기는 미끄러지듯 흩어졌다.'},
     {text:'풀이 죽은 지우에게, 길에서 돌을 팔던 수상한 아저씨가 말을 걸었다.'},
     {who:'수상한 아저씨',text:'전기가 약해서 안 통하는 거라면, 훨씬 센 전기를 넣어 주면 되지 않겠나? 마을 뒤 발전소라면 가능할 걸세.'},
     {text:'발전소의 전기를 받은 피카츄의 털이 바짝 곤두섰다. 다만 너무 많이 받으면 몸이 버티지 못한다.'},
     {who:'웅',img:'tr:brock',text:'다시 왔군. 몇 번을 와도 결과는 같다. 롱스톤, 버텨라!'}],
    after:[
     {text:'과충전된 피카츄의 번개가 롱스톤의 돌 껍질 틈으로 파고들었다. 롱스톤이 크게 휘청였다.'},
     {who:'웅',img:'tr:brock',text:'…바위 틈을 노렸나. 제법이군. 하지만 진짜 승부는 지금부터다!'}],
    hints:["롱스톤은 체력 10. 과충전된 피카츄라면 바위에도 통하지만, 과충전은 피카츄에게도 피해 1이에요. 그리고 웅의 다른 포켓몬들이 상대 턴에 피카츄를 노려요 — 피카츄가 살아남아야 해요.", "첫 턴엔 롱스톤을 서두르지 마세요. 상대 턴에 피카츄를 칠 포켓몬을 먼저 치우고, 피카츄를 단단하게. 롱스톤은 다음 턴에 한꺼번에.", "정답: 과충전→피카츄 · 단단해지기→피카츄 · 피카츄⚔꼬마돌 · 피죤⚔모래두지 → [다음 턴] → 바람일으키기→롱스톤 · 피카츄⚔롱스톤 (상대가 어떻게 두느냐에 따라 2턴 순서는 달라질 수 있어요)"],
    spec:{"foe": "웅", "rules": ["rockwall"], "goal": {"type": "defeat", "targets": ["brock_onix"], "turns": 2, "keep": ["story_pikachu"], "spoil": true}, "seed": 12, "events": [{"foe": 1, "side": "ai", "text": "롱스톤이 땅을 울리며 몸을 단단히 굳혔다!", "fx": []}], "me": {"mana": 2, "board": [{"id": "story_pikachu"}, {"id": "story_pidgeotto"}], "hand": ["ep_overcharge", "gust", "harden"], "deck": []}, "ai": {"board": [{"id": "brock_onix", "hp": 10}, {"id": "geodude"}, {"id": "sandshrew"}]}},
    reward:{dust:40}},
   {id:'p3',ver:1,tier:'T5',kind:'puzzle',icon:'💦',name:'스프링클러와 동생들',foe:'웅',foeImg:'tr:brock',lead:25,
    goal:'2턴 안에 롱스톤을 쓰러뜨려요 · 동생들의 꼬마돌은 쓰러뜨리면 안 돼요 · 피카츄는 살아 있어야 해요 · 내 2번째 턴 시작에 모두 젖어요(젖은 바위엔 전기가 통해요)',
    before:[
     {text:'불꽃이 튄 순간, 체육관 천장의 스프링클러가 터질 듯 덜컹거렸다. 곧 물이 쏟아질 것이다.'},
     {text:'젖은 바위에는 전기가 통한다. 하지만 젖는 건 피카츄와 피죤도 마찬가지다.'},
     {text:'그때, 작은 아이들이 우르르 달려 나와 롱스톤 앞에 섰다. 꼬마돌을 꼭 끌어안은 채로.'},
     {who:'웅의 동생들',text:'형아를 괴롭히지 마! 형아는 우리 대장이란 말이야!'},
     {who:'지우',text:'…저 애들은 절대 다치게 하면 안 돼. 롱스톤만, 롱스톤만 쓰러뜨리는 거야.'}],
    after:[
     {text:'롱스톤이 천천히 무너져 내렸다. 동생들의 꼬마돌은 물방울 하나 다치지 않았다.'},
     {who:'웅',img:'tr:brock',text:'동생들을 끝까지 피해서 싸웠군. …그게 네 방식인가.'},
     {who:'지우',text:'이건 발전소 덕분이었어요. 제 실력으로 이긴 게 아니에요. 다음엔 제대로 다시 붙어 주세요!'}],
    hints:["동생들의 꼬마돌은 절대 쓰러뜨리면 안 돼요. 그런데 피카츄의 전기는 바위에 0 — 때려도 꼬마돌은 안 다쳐요. 맞으면 세지는(근성) 피카츄에게는 오히려 기회예요.", "꼬마돌을 잠시 판에서 비키게 할 수 있어요(손으로 돌아가면 무사). 다음 턴엔 젖어서 전기가 통하지만, 꼬마돌이 다시 나와 앞을 막으면? 롱스톤에게도 도발을 붙이면 피카츄가 롱스톤을 노릴 수 있어요.", "정답: 피카츄⚔꼬마돌 · 단단해지기→피카츄 · 울부짖기→꼬마돌 · 피죤⚔롱스톤 → [다음 턴] → 주목 끌기→롱스톤 · 피카츄⚔롱스톤"],
    spec:{"foe": "웅", "rules": ["rockwall"], "goal": {"type": "defeat", "targets": ["brock_onix"], "spare": ["kid_geodude"], "turns": 2, "keep": ["story_pikachu"], "spoil": true}, "seed": 13, "events": [{"me": 2, "side": "me", "text": "쏴아아— 천장의 스프링클러가 터졌다! 모두 흠뻑 젖었다.", "fx": [{"k": "wetAll"}]}], "me": {"mana": 2, "board": [{"id": "story_pikachu"}, {"id": "story_pidgeotto"}], "hand": ["harden", "roar", "mv_follow"], "deck": []}, "ai": {"board": [{"id": "brock_onix", "hp": 10}, {"id": "kid_geodude"}]}},
    reward:{dust:50}},
   {id:'boss',kind:'battle',icon:'⚔️',name:'회색배지를 걸고',
    goal:'내 덱으로 웅을 이겨요 · 5번째 라운드: 스프링클러(모든 포켓몬이 젖음 — 젖은 바위에 전기가 통해요) · 7번째 라운드: 웅의 롱스톤 등장',
    rules:['rockwall'],
    foe:{id:'brock_adv',name:'웅',title:'회색시티 체육관',img:'tr:brock',role:'adv',type:'바위',concept:'rock',ace:'onix',smart:1,
     list:D('geodude',2,'graveler',2,'onix',2,'sandshrew',2,'sandslash',1,'cubone',2,'marowak',1,'rhyhorn',2,'diglett',2,'dugtrio',1,'machop',2,'xattack',1,'potion',2,'pokeball',2,'crosschop',2,'quickattack',2,'harden',2)},
    bonus:{hp:-2},
    events:[{turn:9,side:'me',text:'💦 쏴아아— 스프링클러가 다시 터졌다! 모든 포켓몬이 젖었다.',fx:[{k:'wetAll'}]},
            {turn:13,side:'ai',text:'🪨 "롱스톤, 마지막이다!" — 웅의 롱스톤이 다시 일어섰다!',fx:[{k:'summon',id:'brock_onix',n:1}]}],
    before:[
     {text:'며칠 뒤. 지우는 발전소의 도움 없이 다시 체육관 문을 열었다.'},
     {who:'웅',img:'tr:brock',text:'이번엔 네 덱 전부로 와라. 바위는 쉽게 깨지지 않는다.'},
     {who:'지우',text:'좋아요. 이번엔 진짜 제 힘으로 이길 거예요!'}],
    after:[
     {who:'웅',img:'tr:brock',text:'훌륭했다. 이건 네가 정당하게 얻은 거다 — 회색배지.'},
     {text:'지우의 손바닥 위에서 작은 회색 배지가 반짝였다. 첫 번째 배지였다.'},
     {who:'웅',img:'tr:brock',text:'그리고… 부탁이 있다. 나도 너희 여행에 끼워 주지 않겠나? 세계 최고의 브리더가 되는 게 내 꿈이거든.'},
     {who:'지우',text:'정말요? 좋아요! 같이 가요!'},
     {text:'동생들의 배웅을 받으며, 셋은 달맞이산을 향해 걸음을 옮겼다.'}],
    reward:{tickets:2}}],
 },
 {id:'moon',num:3,name:'달맞이산',icon:'🌙',bg:'mountain',field:['dampcave','#7e9aa1',500/753],
  blurb:'회색시티 너머의 어두운 산굴. 불이 꺼진 동굴엔 성난 주뱃 떼, 달의 돌을 노리는 로켓단, 그리고 하늘에서 왔다는 수수께끼의 포켓몬 삐삐가 있다.',
  intro:[
   {text:'회색시티를 떠나 하루를 걸었다. 앞에는 달맞이산의 검은 입구가 입을 벌리고 있다.'},
   {who:'웅',img:'tr:brock',text:'이 산을 넘어야 블루시티다. 동굴 길이 꽤 길 테니 단단히 준비해 둬.'},
   {who:'이슬',img:'tr:misty',text:'잠깐, 나 빼고 얘기하지 마. 난 아직 자전거 값 받을 때까지 졸졸 따라다닐 거니까.'},
   {who:'지우',text:'또 그 얘기야? 그때 피카츄가 번개 쏜 건 일부러 그런 게 아니라니까…'},
   {who:'이슬',img:'tr:misty',text:'일부러든 아니든 새까맣게 탔다고! 별가사리, 너도 기억하지?'},
   {who:'별가사리',img:'mon:120',text:'(가운데 보석이 반짝, 하고 빛났다.)'},
   {text:'그때, 동굴 안쪽에서 누군가의 비명이 울렸다.'}],
  stages:[
   {id:'p1',ver:1,tier:'T4',kind:'puzzle',icon:'🦇',name:'어둠 속 주뱃 떼',foe:'주뱃 떼',foeImg:'mon:41',lead:25,
    goal:'이번 턴에 주뱃을 모두 쓰러뜨려요 · 피카츄는 살아 있어야 해요 · ☠️ 맹독: 주뱃과 맞붙어 피해를 받으면 바로 쓰러져요',
    before:[
     {text:'동굴 안. 누군가 벽의 전등을 몽땅 떼어 가 버려서, 주위가 칠흑같이 어둡다.'},
     {text:'잠을 설친 주뱃들이 날카로운 소리를 내며, 바닥에 주저앉은 하얀 가운의 아저씨를 둘러쌌다.'},
     {who:'과학자',text:'으앗, 살려 줘! 이 녀석들, 불빛을 뺏겨서 잔뜩 화가 났어!'},
     {who:'웅',img:'tr:brock',text:'조심해, 지우. 주뱃의 이빨엔 맹독이 있다. 맞붙는 순간 버티지 못해.'},
     {who:'지우',text:'그래도 저 아저씨를 그냥 둘 순 없잖아. 피카츄, 가자!'}],
    after:[
     {text:'마지막 주뱃이 어둠 속으로 날아가 버렸다. 과학자는 안경을 고쳐 쓰며 일어섰다.'},
     {who:'과학자',text:'고, 고맙네! 나는 이 산에서 삐삐를 연구하고 있지. 누가 전등을 훔쳐 간 뒤로 동굴 포켓몬들이 다 예민해졌다네.'},
     {who:'이슬',img:'tr:misty',text:'전등을 훔쳐 가요? 누가 그런 짓을…'},
     {text:'멀리서, 어디선가 들어 본 웃음소리가 메아리쳤다.'}],
    hints:["주뱃은 셋인데 공격할 포켓몬은 둘. 게다가 맹독이라, 맞붙어 피해를 받은 쪽은 바로 쓰러져요. 피카츄는 살아남아야 해요.", "단단해지기의 보호막은 맹독도 막아 줘요. 이번 턴만 끝내면 되니 돌 던지기의 부작용(공격력 +2)은 걱정하지 않아도 돼요. 파워트릭은 상대 포켓몬에게도 쓸 수 있어요.", "정답: 단단해지기→피카츄 → 파워트릭→주뱃 → 돌 던지기→주뱃 → 피카츄⚔주뱃 → 피죤⚔주뱃"],
    spec:{"foe": "주뱃 떼", "goal": {"type": "clear", "keep": ["story_pikachu"]}, "seed": 31, "me": {"hp": 30, "mana": 2, "board": [{"id": "story_pikachu"}, {"id": "story_pidgeotto"}], "hand": ["harden", "ep_rock", "powertrick"], "deck": []}, "ai": {"hp": 30, "board": [{"id": "zubat", "hp": 2}, {"id": "zubat", "hp": 2}, {"id": "zubat", "hp": 3}]}},
    reward:{dust:40}},
   {id:'p2',ver:1,tier:'T4',kind:'puzzle',icon:'🧚',name:'삐삐를 지켜라',foe:'로켓단',foeImg:'tr:teamrocket',lead:25,
    goal:'2턴 안에 로켓단의 포켓몬을 모두 쓰러뜨려요 · 피카츄와 삐삐는 살아 있어야 해요 · 💨 또가스는 쓰러질 때 내 포켓몬 모두에게 피해 1 · 상대는 실수를 놓치지 않아요',
    before:[
     {text:'동굴 깊은 곳. 분홍색 작은 포켓몬이 바위 틈에서 조심조심 고개를 내밀었다.'},
     {who:'과학자',text:'삐삐다…! 삐삐는 아주 먼 옛날 달에서 내려왔다는 설이 있다네. 나는 그걸 증명하고 싶어.'},
     {who:'로켓단',img:'tr:teamrocket',text:'그 분홍 녀석, 우리가 먼저 찜했다! 아보, 또가스, 가랏!'},
     {who:'웅',img:'tr:brock',text:'또가스는 쓰러지면서 독가스를 터뜨린다. 주위 포켓몬 모두가 휘말려.'},
     {who:'지우',text:'삐삐까지 휘말리면 안 돼… 순서를 잘 생각해야겠어.'}],
    after:[
     {text:'아보와 또가스가 나가떨어지자, 로켓단은 연기를 피우며 동굴 안쪽으로 달아났다.'},
     {who:'로켓단',img:'tr:teamrocket',text:'흥, 이걸로 끝이 아니다! 이 산의 진짜 보물은 따로 있으니까!'},
     {text:'삐삐는 잠시 지우를 바라보더니, 따라오라는 듯 동굴 안쪽으로 총총 걸어갔다.'}],
    hints:["또가스가 쓰러질 때 터지는 독가스는 내 포켓몬 모두에게 피해 1. 삐삐는 약하고, 상대 턴엔 남은 포켓몬이 삐삐를 노려요.", "판 위에 없으면 독가스도 공격도 닿지 않아요. 그리고 피카츄는 다칠수록 번개가 세져요 — 또가스의 독가스도 피카츄에겐 힘이 돼요.", "정답: 삐삐⚔또가스 → 돌아와!→삐삐 → 피카츄⚔그 또가스 → 단단해지기→피카츄 → 번개 → [다음 턴] → 삐삐 다시 내기 · 피카츄⚔남은 또가스 (다음 턴은 상대 수를 보고 조정)"],
    spec:{"foe": "로켓단", "goal": {"spoil": true, "type": "clear", "turns": 2, "keep": ["story_pikachu", "moon_clefairy"]}, "seed": 32, "me": {"hp": 30, "mana": 2, "board": [{"id": "story_pikachu"}, {"id": "moon_clefairy", "hp": 3}], "hand": ["harden", "recall", "ep_thunder"], "deck": []}, "ai": {"hp": 30, "board": [{"id": "koffing"}, {"id": "koffing"}, {"id": "ekans"}]}},
    reward:{dust:40}},
   {id:'p3',ver:1,tier:'T5',kind:'puzzle',icon:'🌙',name:'달의 돌',foe:'로켓단',foeImg:'tr:teamrocket',lead:25,
    goal:'2턴 안에 로켓단의 포켓몬을 모두 쓰러뜨려요 · 피카츄와 삐삐(픽시)는 살아 있어야 해요 · 🌙 손의 픽시 카드로 삐삐를 진화시킬 수 있어요 · 💨 또가스는 쓰러질 때 내 포켓몬 모두에게 피해 1 · 상대는 실수를 놓치지 않아요',
    before:[
     {text:'삐삐를 따라간 끝에, 천장이 뚫린 넓은 동굴이 나왔다. 그 한가운데, 은은하게 빛나는 커다란 바위가 서 있다.'},
     {who:'과학자',text:'저게… 달의 돌이야! 삐삐들이 저 돌 주위에 모여 춤을 춘다는 이야기가 사실이었어!'},
     {who:'로켓단',img:'tr:teamrocket',text:'찾았다, 달의 돌! 팔면 한밑천 단단히 잡겠군. 방해하면 그 분홍 녀석부터 처리한다!'},
     {text:'겁에 질린 삐삐가 달의 돌에 손을 뻗었다. 손끝이 닿는 순간, 돌의 빛이 삐삐를 감쌌다.'},
     {who:'이슬',img:'tr:misty',text:'봐, 삐삐가… 진화하려나 봐!'}],
    after:[
     {text:'픽시가 된 삐삐가 커다란 몸으로 달의 돌 앞을 막아섰다. 로켓단의 포켓몬들은 더는 다가오지 못했다.'},
     {who:'과학자',text:'달의 돌이 삐삐에게 힘을 준 거야… 이 돌은 이 아이들이 지켜야 할 것이로군.'},
     {who:'로켓단',img:'tr:teamrocket',text:'이렇게 된 이상 정면 승부다! 우리 덱 전부로 상대해 주지!'}],
    hints:["또가스가 둘 — 하나가 쓰러질 때마다 내 포켓몬 모두에게 피해 1. 아보의 맹독은 닿기만 해도 쓰러뜨려요. 삐삐(픽시)와 피카츄 둘 다 지켜야 해요.", "픽시는 도발이라 상대 턴에 공격을 대신 받아 줘요. 하지만 독가스는 도발로 못 막아요. 이번 턴에 전부 쓰러뜨리지 않아도 돼요 — 무엇을 쓰러뜨리고, 무엇을 묶어 둘까요?", "정답: 픽시로 진화 → 단단해지기→피카츄 → 실뿜기→또가스 하나 → 피카츄⚔아보 → 픽시⚔다른 또가스 → [다음 턴] → 피카츄⚔남은 또가스 (다음 턴은 상대 수를 보고 조정)"],
    spec:{"foe": "로켓단", "goal": {"spoil": true, "type": "clear", "turns": 2, "keep": ["story_pikachu", ["moon_clefairy", "moon_clefable"]]}, "seed": 33, "me": {"hp": 30, "mana": 4, "board": [{"id": "story_pikachu"}, {"id": "moon_clefairy", "hp": 3}], "hand": ["moon_clefable", "harden", "stringshot"], "deck": []}, "ai": {"hp": 30, "board": [{"id": "ekans"}, {"id": "koffing"}, {"id": "koffing"}]}},
    reward:{dust:50}},
   {id:'boss',kind:'battle',icon:'⚔️',name:'달맞이산의 로켓단',
    goal:'내 덱으로 로켓단을 이겨요 · 5번째 라운드: 또가스의 연막(내 포켓몬 둘이 얼어요) · 7번째 라운드: 삐삐들의 응원(내 필드에 달맞이산 삐삐 2마리)',
    foe:{id:'rocket_moon',name:'로켓단',title:'달맞이산',img:'tr:teamrocket',role:'adv',type:'독',concept:'neutral',ace:'arbok',smart:1,
     list:D('ekans',2,'arbok',2,'koffing',2,'weezing',2,'zubat',2,'golbat',2,'rocket_meowth',2,'meowth',2,'paras',2,'parasect',1,'grimer',2,'muk',2,'potion',2,'pokeball',2,'research',2,'superpotion',1)},
    bonus:{hp:-4},
    events:[{turn:9,side:'ai',text:'💨 "또가스, 연막!" — 매캐한 연기에 내 포켓몬 둘이 움직이지 못한다!',fx:[{k:'freezeRand',n:2}]},
            {turn:13,side:'me',text:'🌙 달의 돌 쪽에서 삐삐들이 몰려왔다! 지우를 응원한다!',fx:[{k:'summon',id:'moon_clefairy',n:2}]}],
    before:[
     {text:'달의 돌 앞. 로켓단이 몬스터볼을 줄줄이 꺼내 들었다.'},
     {who:'로켓단',img:'tr:teamrocket',text:'달의 돌도, 삐삐도, 네 피카츄도 전부 우리 거다!'},
     {who:'웅',img:'tr:brock',text:'지우, 뒤는 우리가 지킨다. 마음껏 싸워!'},
     {who:'지우',text:'고마워, 웅! 피카츄, 이번엔 끝까지 간다!'}],
    after:[
     {text:'피카츄의 번개가 동굴 천장의 구멍으로 치솟았다. 로켓단은 그 빛과 함께 하늘 저편으로 날아갔다.'},
     {who:'로켓단',img:'tr:teamrocket',text:'또 이렇게 되냐아아—!'},
     {text:'그날 밤, 둥근 달 아래에서 삐삐들이 달의 돌을 둘러싸고 춤을 췄다. 과학자는 산에 남아 삐삐를 지키기로 했다.'},
     {who:'이슬',img:'tr:misty',text:'…다음은 블루시티구나. 하필이면.'},
     {who:'지우',text:'응? 블루시티에 뭐 있어?'},
     {who:'이슬',img:'tr:misty',text:'아, 아무것도 아니야! 빨리 가기나 하자!'}],
    reward:{tickets:2}}],
 },
 {id:'cerulean',num:4,name:'블루시티',icon:'💧',bg:'city',field:['beach','#eef1c0',500/700],
  blurb:'물의 도시 블루시티. 체육관에서는 화려한 수중 쇼가 한창이고, 이슬은 어쩐지 이 마을에 오기 싫어한다. 그 이유는 곧 밝혀진다.',
  intro:[
   {text:'달맞이산을 넘자, 강과 다리가 얽힌 푸른 마을이 내려다보였다. 블루시티다.'},
   {who:'지우',text:'여기도 체육관이 있지? 두 번째 배지다!'},
   {who:'이슬',img:'tr:misty',text:'…난 체육관 근처엔 안 갈래. 너희끼리 가.'},
   {who:'웅',img:'tr:brock',text:'이슬, 여기 출신 아니었어? 아까부터 표정이 영 안 좋은데.'},
   {who:'이슬',img:'tr:misty',text:'아, 아니거든! 그냥… 물 냄새가 싫을 뿐이야.'},
   {text:'체육관 문을 열자, 커다란 수영장 위에서 세 자매가 화려한 수중 쇼를 펼치고 있었다.'},
   {who:'세 자매',text:'어머, 도전자? 미안하지만 요즘 너무 바빠서. 배지는 그냥 줄게, 가져가.'},
   {who:'지우',text:'그냥 받는 배지는 필요 없어요! 제대로 싸워서 받을 거예요.'},
   {who:'이슬',img:'tr:misty',text:'…그럼 내가 상대해 줄게. 이 체육관의 진짜 관장은 나니까.'}],
  stages:[
   {id:'p1',ver:1,tier:'T4',kind:'puzzle',icon:'🦋',name:'버터플 대 별가사리',foe:'이슬',foeImg:'tr:misty',lead:12,
    goal:'이번 턴에 이슬의 포켓몬을 모두 쓰러뜨려요 · 버터플은 살아 있어야 해요 · 피카츄는 이번엔 쉬어요',
    before:[
     {text:'수영장 위에 떠 있는 작은 발판들. 그 위에서 지우와 이슬이 마주 섰다.'},
     {who:'지우',text:'피카츄, 가자! …피카츄?'},
     {who:'피카츄',img:'mon:25',text:'(이슬 쪽을 힐끔 보더니, 지우 다리 뒤로 쏙 숨었다.)'},
     {who:'웅',img:'tr:brock',text:'같이 여행한 동료랑은 싸우기 싫은가 보군.'},
     {who:'지우',text:'…알았어. 그럼 버터플, 피죤, 너희가 부탁해!'},
     {who:'이슬',img:'tr:misty',text:'별가사리, 쏘드라, 가! 언니, 별가사리 하나만 빌려줘. 물속에서 우리를 이기긴 쉽지 않을걸.'}],
    after:[
     {text:'버터플의 날갯짓에 별가사리들의 보석이 깜빡이다 꺼졌다.'},
     {who:'이슬',img:'tr:misty',text:'제법이네… 하지만 진짜는 지금부터야. 나와, 아쿠스타!'}],
    hints:["별가사리 둘(체력 4)과 쏘드라(1/3). 버터플과 피죤의 공격은 두 번뿐인데 상대는 셋이에요. 공격 말고도 쓰러뜨릴 방법이 있어야 해요.", "전광석화의 피해는 겨우 1 — 그 1로 끝낼 수 있는 상대를 만들 방법이 손에 있어요. 그러면 공격력이 모자란 쪽은 누구에게 맡길까요?", "정답: 도우미→피죤 → 파워트릭→쏘드라 → 전광석화→쏘드라 → 버터플⚔별가사리 → 피죤⚔다른 별가사리"],
    spec:{"foe": "이슬", "goal": {"type": "clear", "keep": ["forest_butterfree"]}, "seed": 41, "me": {"hp": 30, "mana": 4, "board": [{"id": "forest_butterfree"}, {"id": "story_pidgeotto"}], "hand": ["quickattack", "helpinghand", "powertrick"], "deck": []}, "ai": {"hp": 30, "board": [{"id": "staryu"}, {"id": "staryu"}, {"id": "horsea"}]}},
    reward:{dust:40}},
   {id:'p2',ver:1,tier:'T4',kind:'puzzle',icon:'⭐',name:'피죤 대 아쿠스타',foe:'이슬',foeImg:'tr:misty',lead:17,
    goal:'2턴 안에 이슬의 아쿠스타를 쓰러뜨려요 · 피죤은 살아 있어야 해요 · ❄️ 냉기: 아쿠스타와 피해를 주고받으면 얼어요 · 상대는 실수를 놓치지 않아요',
    before:[
     {text:'보랏빛 몸에 붉은 보석. 아쿠스타가 물보라를 일으키며 발판 위로 뛰어올랐다.'},
     {text:'언니들의 별가사리가 다시 기운을 차리고 아쿠스타 곁에 섰다.'},
     {who:'이슬',img:'tr:misty',text:'아쿠스타의 몸에 닿으면 차가운 물이 얼어붙어. 함부로 덤비면 날개가 굳어 버릴걸?'},
     {who:'지우',text:'피죤, 서두르지 마. 한 번에 안 되면 두 번에 나눠서 가자!'}],
    after:[
     {text:'피죤의 일격에 아쿠스타가 휘청였다. 그 순간—'},
     {text:'쾅! 체육관 벽이 무너지고, 거대한 호스를 단 기계가 밀고 들어왔다.'},
     {who:'로켓단',img:'tr:teamrocket',text:'수영장 물째로 포켓몬을 전부 빨아들여 주마!'}],
    hints:["아쿠스타는 냉기 — 피해를 주고받은 상대를 얼려요. 체력 8을 두 턴에 나눠 깎아야 하는데, 얼어 버리면 다음 턴에 칠 수 없어요. 피죤은 꼭 살아남아야 해요.", "피해를 받지 않으면 얼지도 않아요 — 버터플에겐 보호막이 있죠. 그리고 상대 턴에 아쿠스타가 누구를 노릴지는 도발로 정해 줄 수 있어요.", "정답: 도우미→피죤 → 피죤⚔별가사리 → 버터플⚔아쿠스타 → 대타출동→버터플 → [다음 턴] → 버터플⚔아쿠스타 (다음 턴은 상대 수를 보고 조정)"],
    spec:{"foe": "이슬", "goal": {"spoil": true, "type": "defeat", "targets": ["starmie"], "turns": 2, "keep": ["story_pidgeotto"]}, "seed": 42, "me": {"hp": 30, "mana": 3, "board": [{"id": "story_pidgeotto"}, {"id": "forest_butterfree"}], "hand": ["helpinghand", "mv_substitute"], "deck": []}, "ai": {"hp": 30, "board": [{"id": "starmie", "hp": 8, "atk": 4}, {"id": "staryu"}]}},
    reward:{dust:40}},
   {id:'p3',ver:1,tier:'T5',kind:'puzzle',icon:'🌀',name:'로켓단의 물빨이 호스',foe:'로켓단',foeImg:'tr:teamrocket',lead:25,
    goal:'2턴 안에 로켓단의 포켓몬을 모두 쓰러뜨려요 · 피카츄와 이슬의 별가사리는 살아 있어야 해요 · 💨 또가스는 쓰러질 때 내 포켓몬 모두에게 피해 1 · 💦 내 2번째 턴 시작에 모두 젖어요(젖으면 전기 피해 +1) · 상대는 실수를 놓치지 않아요',
    before:[
     {text:'수영장 물이 무서운 기세로 호스 속으로 빨려 들어간다. 세 자매의 포켓몬들까지 휩쓸릴 판이다.'},
     {who:'이슬',img:'tr:misty',text:'승부는 나중이야! 아쿠스타는 지쳤으니까… 별가사리, 아직 힘들겠지만 지우를 도와!'},
     {who:'피카츄',img:'mon:25',text:'피카피카!'},
     {who:'지우',text:'피카츄, 이번엔 나설 거지? 좋아, 같이 가자!'},
     {who:'웅',img:'tr:brock',text:'저 호스, 무리하게 돌리고 있어. 곧 터질 거야 — 그러면 다 같이 물벼락이다!'}],
    after:[
     {text:'물에 흠뻑 젖은 로켓단의 기계에 피카츄의 번개가 꽂혔다. 기계는 불꽃을 튀기며 폭발했다.'},
     {who:'로켓단',img:'tr:teamrocket',text:'젖은 데다 전기라니, 최악의 조합이었다아아—!'},
     {text:'로켓단은 하늘 저편으로 날아갔다. 체육관 안에는 빨려 들어갔던 물이 비처럼 쏟아졌다.'}],
    hints:["또가스 둘 — 하나 쓰러질 때마다 내 포켓몬 모두에게 독가스 피해 1. 지친 별가사리(체력 2)는 독가스 두 번이면 끝이에요. 아보의 맹독도 조심.", "단단해지기의 보호막은 맹독을 막아요. 다음 턴엔 호스가 터져 모두 젖어요 — 젖은 상대에게 피카츄의 전기는 피해 +1. 이번 턴에 다 끝내려 하지 말고, 피카츄를 다음 턴까지 살려 둘 방법을 생각해 보세요.", "정답: 전광석화→또가스 → 단단해지기→별가사리 → 별가사리⚔아보 → 피카츄⚔다친 또가스 → 파워트릭→피카츄 → [다음 턴] → 피카츄⚔남은 또가스 · 별가사리⚔또가스 (상대 수를 보고 조정)"],
    spec:{"foe": "로켓단", "goal": {"spoil": true, "type": "clear", "turns": 2, "keep": ["story_pikachu", "staryu"]}, "seed": 43, "events": [{"me": 2, "side": "me", "text": "펑! 물을 빨아들이던 호스가 터져 체육관이 물바다가 됐다. 모두 흠뻑 젖었다!", "fx": [{"k": "wetAll"}]}], "me": {"hp": 30, "mana": 3, "board": [{"id": "story_pikachu"}, {"id": "staryu", "hp": 2}], "hand": ["quickattack", "harden", "powertrick"], "deck": []}, "ai": {"hp": 30, "board": [{"id": "ekans"}, {"id": "koffing"}, {"id": "koffing"}]}},
    reward:{dust:50}},
   {id:'boss',kind:'battle',icon:'⚔️',name:'블루배지를 걸고',
    goal:'내 덱으로 이슬을 이겨요 · 5번째 라운드: 수영장 물보라(모든 포켓몬이 젖음 — 젖으면 전기 피해 +1) · 7번째 라운드: 세 자매의 응원(이슬의 포켓몬 모두 +1/+1)',
    foe:{id:'misty_adv',name:'이슬',title:'블루시티 체육관',img:'tr:misty',role:'adv',type:'물',concept:'water',ace:'starmie',smart:1,
     list:D('staryu',2,'starmie',2,'goldeen',2,'seaking',1,'horsea',2,'seadra',1,'shellder',2,'cloyster',1,'psyduck',2,'golduck',1,'seel',2,'poliwag',2,'potion',2,'pokeball',2,'research',2,'superpotion',2,'quickattack',2)},
    bonus:{hp:0},
    events:[{turn:9,side:'me',text:'💦 첨벙! 발판이 흔들리며 물보라가 일었다. 모든 포켓몬이 젖었다.',fx:[{k:'wetAll'}]},
            {turn:13,side:'ai',text:'📣 "이슬, 힘내!" — 세 자매의 응원에 이슬의 포켓몬들이 힘을 낸다!',fx:[{k:'buffAll',n:1,h:1}]}],
    before:[
     {text:'로켓단이 사라진 뒤, 물이 다시 차오른 수영장. 이슬이 발판 위에 다시 섰다.'},
     {who:'이슬',img:'tr:misty',text:'아까는 중간에 끊겼잖아. 이번엔 끝까지 하자. 내 진짜 실력, 보여 줄게.'},
     {who:'세 자매',text:'꼬맹이 이슬이 저렇게 진지한 건 처음 보네.'},
     {who:'지우',text:'좋아, 이번엔 다 같이 간다!'}],
    after:[
     {who:'이슬',img:'tr:misty',text:'…졌다. 인정할게. 자, 블루배지야.'},
     {text:'지우의 배지 케이스에 두 번째 배지가 끼워졌다.'},
     {who:'세 자매',text:'이슬, 너 이제 체육관에 남을 거지?'},
     {who:'이슬',img:'tr:misty',text:'아니! 아직 자전거 값 못 받았거든. 그리고… 난 세계 최고의 물 포켓몬 트레이너가 될 거야. 여행하면서.'},
     {who:'지우',text:'헤헤, 그럼 계속 같이 가는 거네!'},
     {text:'세 사람과 피카츄는 다시 길을 나섰다. 다음 목적지는 아직 아무도 모른다.'}],
    reward:{tickets:2}}],
 }];
/* 배틀연구소 (v29): 이야기 없이 머리만 쓰는 퍼즐 모음. 출연 제한이 없고 원작 기술 카드로 함정을 만든다.
   일격(이번 턴에 트레이너를 쓰러뜨림) · 정리(상대 포켓몬을 모두 쓰러뜨림) · 생존(상대 턴을 버팀) */
const LAB={id:'lab',lab:true,name:'배틀연구소',icon:'🔬',bg:'city',field:['city','#9aa7b8',500/753],
 blurb:'이야기 없이 머리만 쓰는 퍼즐. 카드를 "늘 쓰던 방식"으로만 쓰면 꼭 1~2가 모자라요.',intro:[],stages:[
/*LAB_STAGES_BEGIN*/
  {id:'L1',ver:2,"tier":"T4","kind":"puzzle","icon":"⚡","name":"도발의 벽","foe":"연구원","foeImg":"mon:53","lead":67,"goal":"이번 턴에 상대 트레이너를 쓰러뜨려요","before":[],"after":[],"hints":["트레이너 체력은 6. 도발 넷을 다 치우고 남는 공격으로는 꼭 1이 모자라요. 근육몬의 \"근성\"을 다시 읽어 보세요.","근성: 피해를 받고 살아남을 때마다 공격력 +1. 대타출동은 \"내 포켓몬\"이 피해 2를 입어요. 누가 맞아야 할까요?","정답: 바람일으키기→적부우부 → 대타출동→내근육몬 → 울부짖기→적내루미 → 울부짖기→적부우부 → 울부짖기→적데기라스 → 망키⚔적부우부 → 근육몬⚔상대"],"spec":{"foe":"연구원","goal":{"type":"lethal"},"seed":5,"me":{"board":[{"id":"machoke"},{"id":"mankey"}],"hand":["gust","mv_substitute","roar","roar","roar"],"deck":[],"mana":6},"ai":{"board":[{"id":"persian"},{"id":"hoothoot"},{"id":"lickitung"},{"id":"hoothoot"},{"id":"pupitar","hp":7}],"hp":6}},"reward":{"dust":60}},
  {id:'L2',ver:3,"tier": "T4", "kind": "puzzle", "icon": "🧊", "name": "내루미의 벽", "foe": "연구원", "foeImg": "mon:108", "lead": 67, "goal": "2턴 안에 상대 트레이너(체력 12)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요", "before": [], "after": [], "hints": ["상대 체력 12. 근육몬(5)+망키(2)가 두 번 치면 14 — 여유는 2뿐이에요. 내루미(도발)가 길을 막고, 페르시온은 상대 턴에 누군가를 노려요.", "근성: 근육몬과 망키는 맞고 살아남으면 공격력 +1. 내루미를 쳐서 반격을 받는 게 손해만은 아니에요. 바람일으키기는 상대 트레이너에게도 쓸 수 있어요 — 언제 쓰느냐가 중요해요.", "정답 예: 전광석화→내루미 · 실뿜기→페르시온 · 근육몬⚔내루미 · 망키⚔상대 → [다음 턴] → 바람일으키기→상대 · 근육몬⚔상대 · 망키⚔상대 (다음 턴은 상대 수를 보고 조정)"], "spec": {"foe": "연구원", "goal": {"spoil": true, "type": "lethal", "turns": 2}, "seed": 5, "me": {"mana": 3, "board": [{"id": "machoke"}, {"id": "mankey"}], "hand": ["quickattack", "gust", "stringshot"], "deck": []}, "ai": {"hp": 12, "board": [{"id": "lickitung"}, {"id": "persian"}]}}, "reward": {"dust": 40}},
  {id:'L3',ver:2,"tier": "T4", "kind": "puzzle", "icon": "🦇", "name": "골뱃 두 마리", "foe": "연구원", "foeImg": "mon:42", "lead": 67, "goal": "2턴 안에 상대 트레이너(체력 12)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요", "before": [], "after": [], "hints": ["골뱃은 맹독에 돌진 — 상대 턴에 내 포켓몬을 한 방에 쓰러뜨려요. 그 전에 상대 트레이너 체력 12를 깎아야 해요.", "기사회생은 '지금 잃은 체력만큼' 공격력을 올려요. 근육몬을 먼저 다치게 할 방법이 손에 있어요. 대타 인형은 도발이라 골뱃의 공격을 대신 받아요.", "정답 예: 대타출동→근육몬 · 기사회생→근육몬 · 근육몬⚔상대 · 망키⚔상대 → [다음 턴] → 살아남은 포켓몬으로 상대를 마무리 (상대 수를 보고 조정)"], "spec": {"foe": "연구원", "goal": {"spoil": true, "type": "lethal", "turns": 2}, "seed": 5, "me": {"mana": 2, "board": [{"id": "machoke"}, {"id": "mankey"}], "hand": ["mv_reversal", "mv_substitute"], "deck": []}, "ai": {"hp": 12, "board": [{"id": "golbat"}, {"id": "golbat"}]}}, "reward": {"dust": 40}},
  {id:'L4',ver:2,"tier": "T4", "kind": "puzzle", "icon": "☠️", "name": "아보크의 맹독", "foe": "연구원", "foeImg": "mon:24", "lead": 67, "goal": "2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요", "before": [], "after": [], "hints": ["아보크는 맹독 — 닿기만 해도 쓰러져요. 내루미(도발)가 막고 있어서 상대 트레이너에게 바로 갈 수 없어요.", "단단해지기의 보호막은 맹독도 막아 줘요. 그런데 언제 씌워야 할까요? 공격하기 전에 씌우면 내루미의 반격에 벗겨져요.", "정답 예: 도우미→근육몬 · 근육몬⚔내루미 · 단단해지기→근육몬 · 망키⚔상대 → [다음 턴] → 근육몬⚔상대 (상대 수를 보고 조정)"], "spec": {"foe": "연구원", "goal": {"spoil": true, "type": "lethal", "turns": 2}, "seed": 5, "me": {"mana": 2, "board": [{"id": "machoke"}, {"id": "mankey"}], "hand": ["harden", "helpinghand"], "deck": []}, "ai": {"hp": 10, "board": [{"id": "lickitung"}, {"id": "arbok"}]}}, "reward": {"dust": 40}},
  {id:'L5',ver:1,"tier":"T3","kind":"puzzle","icon":"🧪","name":"켄타로스·켄타로스 (체력 8)","foe":"연구원","foeImg":"mon:128","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만, 상대 턴에 내 포켓몬이 살아남아야 해요. 상대: 켄타로스(4/2): 돌진","첫 턴에 쓸 카드: 단단해지기, 주목 끌기. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 단단해지기→이브이 → 주목 끌기→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["harden","mv_follow"],"deck":[]},"ai":{"hp":8,"board":[{"id":"tauros"},{"id":"tauros"}]}},"reward":{"dust":30}},
  {id:'L6',ver:1,"tier":"T3","kind":"puzzle","icon":"🧪","name":"켄타로스·켄타로스 (체력 10)","foe":"연구원","foeImg":"mon:128","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 켄타로스(4/2): 돌진","첫 턴에 쓸 카드: 바람일으키기, 단단해지기. 다음 턴까지 아껴 둘 카드: 주목 끌기. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 바람일으키기→상대 → 단단해지기→피카츄 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 주목 끌기→피카츄 → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["gust","harden","mv_follow"],"deck":[]},"ai":{"hp":10,"board":[{"id":"tauros"},{"id":"tauros"}]}},"reward":{"dust":30}},
  {id:'L7',ver:1,"tier":"T3","kind":"puzzle","icon":"🧪","name":"레트라·레트라 (체력 8)","foe":"연구원","foeImg":"mon:20","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만, 상대 턴에 내 포켓몬이 살아남아야 해요. 상대: 레트라(5/5)","첫 턴에 쓸 카드: 울부짖기. 다음 턴까지 아껴 둘 카드: 바람일으키기. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 울부짖기→레트라 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 바람일으키기→상대 → 피카츄⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":2,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["gust","roar"],"deck":[]},"ai":{"hp":8,"board":[{"id":"raticate"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L8',ver:1,"tier":"T3","kind":"puzzle","icon":"🧪","name":"페르시온·페르시온 (체력 8)","foe":"연구원","foeImg":"mon:53","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만, 상대 턴에 내 포켓몬이 살아남아야 해요. 상대: 페르시온(5/5)","첫 턴에 쓸 카드: 실뿜기, 대타출동. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 실뿜기→페르시온 → 대타출동→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["stringshot","mv_substitute"],"deck":[]},"ai":{"hp":8,"board":[{"id":"persian"},{"id":"persian"}]}},"reward":{"dust":30}},
  {id:'L9',ver:1,"tier":"T3","kind":"puzzle","icon":"🧪","name":"내루미·켄타로스 (체력 8)","foe":"연구원","foeImg":"mon:108","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만 도발이 길을 막아요. 상대: 내루미(2/7): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요 · 켄타로스(4/2): 돌진","첫 턴에 쓸 카드: 울부짖기, 대타출동. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 울부짖기→내루미 → 대타출동→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":2,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["roar","mv_substitute"],"deck":[]},"ai":{"hp":8,"board":[{"id":"lickitung"},{"id":"tauros"}]}},"reward":{"dust":30}},
  {id:'L10',ver:1,"tier":"T3","kind":"puzzle","icon":"🧪","name":"부우부·켄타로스 (체력 8)","foe":"연구원","foeImg":"mon:163","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만 도발이 길을 막아요. 상대: 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요 · 켄타로스(4/2): 돌진","첫 턴에 쓸 카드: 주목 끌기, 도우미, 파워트릭. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 주목 끌기→이브이 → 도우미→피카츄 → 파워트릭→켄타로스 → 피카츄⚔부우부 → 이브이⚔상대 → [다음 턴] → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["mv_follow","helpinghand","powertrick"],"deck":[]},"ai":{"hp":8,"board":[{"id":"hoothoot"},{"id":"tauros"}]}},"reward":{"dust":30}},
  {id:'L11',ver:1,"tier":"T3","kind":"puzzle","icon":"🧪","name":"페르시온·페르시온 (체력 8)","foe":"연구원","foeImg":"mon:53","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만, 상대 턴에 내 포켓몬이 살아남아야 해요. 상대: 페르시온(5/5)","첫 턴에 쓸 카드: 실뿜기. 다음 턴까지 아껴 둘 카드: 바람일으키기. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 실뿜기→페르시온 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 바람일으키기→상대 → 피카츄⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":2,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["gust","stringshot"],"deck":[]},"ai":{"hp":8,"board":[{"id":"persian"},{"id":"persian"}]}},"reward":{"dust":30}},
  {id:'L12',ver:1,"tier":"T3","kind":"puzzle","icon":"🧪","name":"페르시온·페르시온 (체력 10)","foe":"연구원","foeImg":"mon:53","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 페르시온(5/5)","첫 턴에 쓸 카드: 단단해지기, 대타출동. 다음 턴까지 아껴 둘 카드: 도우미. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 대타출동→이브이 → 단단해지기→대타 인형 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 도우미→피카츄 → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":2,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["harden","mv_substitute","helpinghand"],"deck":[]},"ai":{"hp":10,"board":[{"id":"persian"},{"id":"persian"}]}},"reward":{"dust":30}},
  {id:'L13',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"부우부·레트라 (체력 8)","foe":"연구원","foeImg":"mon:163","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만 도발이 길을 막아요. 상대: 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요 · 레트라(5/5)","첫 턴에 쓸 카드: 전광석화, 단단해지기, 도우미. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 전광석화→부우부 → 단단해지기→이브이 → 도우미→이브이 → 피카츄⚔부우부 → 이브이⚔상대 → [다음 턴] → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["quickattack","harden","helpinghand"],"deck":[]},"ai":{"hp":8,"board":[{"id":"hoothoot"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L14',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"아보크·페르시온 (체력 8)","foe":"연구원","foeImg":"mon:24","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만, 상대 턴에 내 포켓몬이 살아남아야 해요. 상대: 아보크(5/5): 맹독 — 닿기만 해도 쓰러뜨려요 · 페르시온(5/5)","첫 턴에 쓸 카드: 대타출동. 다음 턴까지 아껴 둘 카드: 바람일으키기. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 대타출동→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 바람일으키기→상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":2,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["gust","mv_substitute"],"deck":[]},"ai":{"hp":8,"board":[{"id":"arbok"},{"id":"persian"}]}},"reward":{"dust":30}},
  {id:'L15',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"아보크·부우부 (체력 8)","foe":"연구원","foeImg":"mon:24","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만 도발이 길을 막아요. 상대: 아보크(5/5): 맹독 — 닿기만 해도 쓰러뜨려요 · 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요","첫 턴에 쓸 카드: 바람일으키기. 다음 턴까지 아껴 둘 카드: 기사회생, 도우미. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 바람일으키기→상대 → 피카츄⚔부우부 → 이브이⚔부우부 → [다음 턴] → 기사회생→피카츄 → 도우미→피카츄 → 피카츄⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":2,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["gust","mv_reversal","helpinghand"],"deck":[]},"ai":{"hp":8,"board":[{"id":"arbok"},{"id":"hoothoot"}]}},"reward":{"dust":30}},
  {id:'L16',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"내루미·레트라 (체력 8)","foe":"연구원","foeImg":"mon:108","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만 도발이 길을 막아요. 상대: 내루미(2/7): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요 · 레트라(5/5)","첫 턴에 쓸 카드: 울부짖기, 주목 끌기, 파워트릭. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 울부짖기→내루미 → 주목 끌기→피카츄 → 파워트릭→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["roar","mv_follow","powertrick"],"deck":[]},"ai":{"hp":8,"board":[{"id":"lickitung"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L17',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"페르시온·페르시온 (체력 10)","foe":"연구원","foeImg":"mon:53","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 페르시온(5/5)","첫 턴에 쓸 카드: 울부짖기, 실뿜기, 파워트릭. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 울부짖기→페르시온 → 실뿜기→페르시온 → 파워트릭→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["roar","stringshot","powertrick"],"deck":[]},"ai":{"hp":10,"board":[{"id":"persian"},{"id":"persian"}]}},"reward":{"dust":30}},
  {id:'L18',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"켄타로스·레트라 (체력 10)","foe":"연구원","foeImg":"mon:128","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 켄타로스(4/2): 돌진 · 레트라(5/5)","첫 턴에 쓸 카드: 분노, 기사회생, 대타출동. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 분노→이브이 → 대타출동→이브이 → 기사회생→이브이 → 피카츄⚔켄타로스 → 이브이⚔상대 → [다음 턴] → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["mv_rage","mv_reversal","mv_substitute"],"deck":[]},"ai":{"hp":10,"board":[{"id":"tauros"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L19',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"페르시온·레트라 (체력 8)","foe":"연구원","foeImg":"mon:53","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만, 상대 턴에 내 포켓몬이 살아남아야 해요. 상대: 페르시온(5/5) · 레트라(5/5)","첫 턴에 쓸 카드: 파워트릭. 다음 턴까지 아껴 둘 카드: 바람일으키기. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 파워트릭→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 바람일으키기→상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":2,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["gust","powertrick"],"deck":[]},"ai":{"hp":8,"board":[{"id":"persian"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L20',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"부우부·레트라 (체력 8)","foe":"연구원","foeImg":"mon:163","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만 도발이 길을 막아요. 상대: 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요 · 레트라(5/5)","첫 턴에 쓸 카드: 대타출동, 도우미. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 대타출동→이브이 → 도우미→피카츄 → 피카츄⚔부우부 → 이브이⚔상대 → [다음 턴] → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["mv_substitute","helpinghand"],"deck":[]},"ai":{"hp":8,"board":[{"id":"hoothoot"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L21',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"내루미·부우부 (체력 10)","foe":"연구원","foeImg":"mon:108","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 내루미(2/7): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요 · 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요","첫 턴에 쓸 카드: 울부짖기, 도우미, 파워트릭. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 울부짖기→내루미 → 도우미→피카츄 → 파워트릭→이브이 → 피카츄⚔부우부 → 이브이⚔상대 → [다음 턴] → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["roar","helpinghand","powertrick"],"deck":[]},"ai":{"hp":10,"board":[{"id":"lickitung"},{"id":"hoothoot"}]}},"reward":{"dust":30}},
  {id:'L22',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"부우부·레트라 (체력 10)","foe":"연구원","foeImg":"mon:163","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요 · 레트라(5/5)","첫 턴에 쓸 카드: 실뿜기, 도우미, 파워트릭. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 실뿜기→레트라 → 도우미→피카츄 → 파워트릭→이브이 → 피카츄⚔부우부 → 이브이⚔상대 → [다음 턴] → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["stringshot","helpinghand","powertrick"],"deck":[]},"ai":{"hp":10,"board":[{"id":"hoothoot"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L23',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"아보크·아보크 (체력 10)","foe":"연구원","foeImg":"mon:24","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 아보크(5/5): 맹독 — 닿기만 해도 쓰러뜨려요","첫 턴에 쓸 카드: 울부짖기, 실뿜기. 다음 턴까지 아껴 둘 카드: 도우미. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 울부짖기→아보크 → 실뿜기→아보크 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 도우미→피카츄 → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":2,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["roar","stringshot","helpinghand"],"deck":[]},"ai":{"hp":10,"board":[{"id":"arbok"},{"id":"arbok"}]}},"reward":{"dust":30}},
  {id:'L24',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"레트라·레트라 (체력 8)","foe":"연구원","foeImg":"mon:20","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만, 상대 턴에 내 포켓몬이 살아남아야 해요. 상대: 레트라(5/5)","첫 턴에 쓸 카드: 실뿜기, 주목 끌기, 파워트릭. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 실뿜기→레트라 → 주목 끌기→피카츄 → 파워트릭→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["stringshot","mv_follow","powertrick"],"deck":[]},"ai":{"hp":8,"board":[{"id":"raticate"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L25',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"골뱃·켄타로스 (체력 10)","foe":"연구원","foeImg":"mon:42","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 골뱃(4/4): 맹독 — 닿기만 해도 쓰러뜨려요, 돌진 · 켄타로스(4/2): 돌진","첫 턴에 쓸 카드: 단단해지기, 파워트릭. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 단단해지기→이브이 → 파워트릭→이브이 → 피카츄⚔켄타로스 → 이브이⚔상대 → [다음 턴] → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["harden","powertrick"],"deck":[]},"ai":{"hp":10,"board":[{"id":"golbat"},{"id":"tauros"}]}},"reward":{"dust":30}},
  {id:'L26',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"레트라·레트라 (체력 10)","foe":"연구원","foeImg":"mon:20","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 레트라(5/5)","첫 턴에 쓸 카드: 실뿜기, 대타출동. 다음 턴까지 아껴 둘 카드: 도우미. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 실뿜기→레트라 → 대타출동→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 도우미→피카츄 → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":2,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["stringshot","mv_substitute","helpinghand"],"deck":[]},"ai":{"hp":10,"board":[{"id":"raticate"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L27',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"내루미·레트라 (체력 10)","foe":"연구원","foeImg":"mon:108","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 내루미(2/7): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요 · 레트라(5/5)","첫 턴에 쓸 카드: 울부짖기, 대타출동. 다음 턴까지 아껴 둘 카드: 도우미. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 울부짖기→내루미 → 대타출동→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 도우미→피카츄 → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":2,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["roar","mv_substitute","helpinghand"],"deck":[]},"ai":{"hp":10,"board":[{"id":"lickitung"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L28',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"내루미·부우부 (체력 10)","foe":"연구원","foeImg":"mon:108","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 내루미(2/7): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요 · 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요","첫 턴에 쓸 카드: 전광석화, 울부짖기, 도우미. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 전광석화→부우부 → 울부짖기→내루미 → 도우미→이브이 → 피카츄⚔부우부 → 이브이⚔상대 → [다음 턴] → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["quickattack","roar","helpinghand"],"deck":[]},"ai":{"hp":10,"board":[{"id":"lickitung"},{"id":"hoothoot"}]}},"reward":{"dust":30}},
  {id:'L29',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"레트라·레트라 (체력 8)","foe":"연구원","foeImg":"mon:20","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만, 상대 턴에 내 포켓몬이 살아남아야 해요. 상대: 레트라(5/5)","첫 턴에 쓸 카드: 울부짖기, 파워트릭. 다음 턴까지 아껴 둘 카드: 전광석화. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 울부짖기→레트라 → 파워트릭→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 전광석화→상대 → 피카츄⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":2,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["quickattack","roar","powertrick"],"deck":[]},"ai":{"hp":8,"board":[{"id":"raticate"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L30',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"골뱃·골뱃 (체력 12)","foe":"연구원","foeImg":"mon:42","lead":25,"goal":"2턴 안에 상대 트레이너(체력 12)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 12. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 4 모자라요. 상대: 골뱃(4/4): 맹독 — 닿기만 해도 쓰러뜨려요, 돌진","첫 턴에 쓸 카드: 단단해지기, 울부짖기, 파워트릭. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 단단해지기→이브이 → 울부짖기→골뱃 → 파워트릭→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["harden","roar","powertrick"],"deck":[]},"ai":{"hp":12,"board":[{"id":"golbat"},{"id":"golbat"}]}},"reward":{"dust":30}},
  {id:'L31',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"레트라·레트라 (체력 10)","foe":"연구원","foeImg":"mon:20","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 레트라(5/5)","첫 턴에 쓸 카드: 실뿜기, 분노, 대타출동. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 실뿜기→레트라 → 분노→이브이 → 대타출동→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["stringshot","mv_rage","mv_substitute"],"deck":[]},"ai":{"hp":10,"board":[{"id":"raticate"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L32',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"부우부·레트라 (체력 10)","foe":"연구원","foeImg":"mon:163","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요 · 레트라(5/5)","첫 턴에 쓸 카드: 전광석화, 대타출동, 도우미. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 전광석화→부우부 → 대타출동→이브이 → 도우미→이브이 → 피카츄⚔부우부 → 이브이⚔상대 → [다음 턴] → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["quickattack","mv_substitute","helpinghand"],"deck":[]},"ai":{"hp":10,"board":[{"id":"hoothoot"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L33',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"골뱃·부우부 (체력 8)","foe":"연구원","foeImg":"mon:42","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만 도발이 길을 막아요. 상대: 골뱃(4/4): 맹독 — 닿기만 해도 쓰러뜨려요, 돌진 · 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요","첫 턴에 쓸 카드: 전광석화, 대타출동, 파워트릭. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 대타출동→이브이 → 파워트릭→부우부 → 전광석화→부우부 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["quickattack","mv_substitute","powertrick"],"deck":[]},"ai":{"hp":8,"board":[{"id":"golbat"},{"id":"hoothoot"}]}},"reward":{"dust":30}},
  {id:'L34',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"레트라·레트라 (체력 12)","foe":"연구원","foeImg":"mon:20","lead":25,"goal":"2턴 안에 상대 트레이너(체력 12)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 12. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 4 모자라요. 상대: 레트라(5/5)","첫 턴에 쓸 카드: 단단해지기, 실뿜기, 파워트릭. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 단단해지기→이브이 → 실뿜기→레트라 → 파워트릭→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["harden","stringshot","powertrick"],"deck":[]},"ai":{"hp":12,"board":[{"id":"raticate"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L35',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"부우부·레트라 (체력 8)","foe":"연구원","foeImg":"mon:163","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만 도발이 길을 막아요. 상대: 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요 · 레트라(5/5)","첫 턴에 쓸 카드: 전광석화, 주목 끌기, 도우미. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 전광석화→부우부 → 주목 끌기→피카츄 → 도우미→이브이 → 피카츄⚔부우부 → 이브이⚔상대 → [다음 턴] → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["quickattack","mv_follow","helpinghand"],"deck":[]},"ai":{"hp":8,"board":[{"id":"hoothoot"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L36',ver:1,"tier":"T4","kind":"puzzle","icon":"🧪","name":"내루미·레트라 (체력 10)","foe":"연구원","foeImg":"mon:108","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 내루미(2/7): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요 · 레트라(5/5)","첫 턴에 쓸 카드: 울부짖기, 분노, 대타출동. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 울부짖기→내루미 → 분노→이브이 → 대타출동→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["roar","mv_rage","mv_substitute"],"deck":[]},"ai":{"hp":10,"board":[{"id":"lickitung"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L37',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"페르시온·페르시온 (체력 8)","foe":"연구원","foeImg":"mon:53","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만, 상대 턴에 내 포켓몬이 살아남아야 해요. 상대: 페르시온(5/5)","첫 턴에 쓸 카드: 기사회생, 대타출동. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 대타출동→이브이 → 기사회생→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 피카츄⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["mv_reversal","mv_substitute"],"deck":[]},"ai":{"hp":8,"board":[{"id":"persian"},{"id":"persian"}]}},"reward":{"dust":30}},
  {id:'L38',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"골뱃·부우부 (체력 10)","foe":"연구원","foeImg":"mon:42","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 골뱃(4/4): 맹독 — 닿기만 해도 쓰러뜨려요, 돌진 · 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요","첫 턴에 쓸 카드: 전광석화, 실뿜기, 도우미. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 전광석화→부우부 → 실뿜기→골뱃 → 도우미→이브이 → 피카츄⚔부우부 → 이브이⚔상대 → [다음 턴] → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["quickattack","stringshot","helpinghand"],"deck":[]},"ai":{"hp":10,"board":[{"id":"golbat"},{"id":"hoothoot"}]}},"reward":{"dust":30}},
  {id:'L39',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"페르시온·페르시온 (체력 10)","foe":"연구원","foeImg":"mon:53","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 페르시온(5/5)","첫 턴에 쓸 카드: 분노, 대타출동, 도우미. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 분노→이브이 → 대타출동→이브이 → 도우미→피카츄 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["mv_rage","mv_substitute","helpinghand"],"deck":[]},"ai":{"hp":10,"board":[{"id":"persian"},{"id":"persian"}]}},"reward":{"dust":30}},
  {id:'L40',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"페르시온·페르시온 (체력 8)","foe":"연구원","foeImg":"mon:53","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만, 상대 턴에 내 포켓몬이 살아남아야 해요. 상대: 페르시온(5/5)","첫 턴에 쓸 카드: 단단해지기, 대타출동. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 대타출동→이브이 → 단단해지기→대타 인형 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["harden","mv_substitute"],"deck":[]},"ai":{"hp":8,"board":[{"id":"persian"},{"id":"persian"}]}},"reward":{"dust":30}},
  {id:'L41',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"골뱃·골뱃 (체력 10)","foe":"연구원","foeImg":"mon:42","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 골뱃(4/4): 맹독 — 닿기만 해도 쓰러뜨려요, 돌진","첫 턴에 쓸 카드: 울부짖기, 실뿜기. 다음 턴까지 아껴 둘 카드: 바람일으키기. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 울부짖기→골뱃 → 실뿜기→골뱃 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 바람일으키기→상대 → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["gust","roar","stringshot"],"deck":[]},"ai":{"hp":10,"board":[{"id":"golbat"},{"id":"golbat"}]}},"reward":{"dust":30}},
  {id:'L42',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"골뱃·부우부 (체력 10)","foe":"연구원","foeImg":"mon:42","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 골뱃(4/4): 맹독 — 닿기만 해도 쓰러뜨려요, 돌진 · 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요","첫 턴에 쓸 카드: 대타출동, 도우미. 다음 턴까지 아껴 둘 카드: 바람일으키기. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 대타출동→이브이 → 도우미→피카츄 → 피카츄⚔부우부 → 이브이⚔상대 → [다음 턴] → 바람일으키기→상대 → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["gust","mv_substitute","helpinghand"],"deck":[]},"ai":{"hp":10,"board":[{"id":"golbat"},{"id":"hoothoot"}]}},"reward":{"dust":30}},
  {id:'L43',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"아보크·레트라 (체력 12)","foe":"연구원","foeImg":"mon:24","lead":25,"goal":"2턴 안에 상대 트레이너(체력 12)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 12. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 4 모자라요. 상대: 아보크(5/5): 맹독 — 닿기만 해도 쓰러뜨려요 · 레트라(5/5)","첫 턴에 쓸 카드: 단단해지기, 대타출동, 파워트릭. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 단단해지기→이브이 → 파워트릭→이브이 → 피카츄⚔상대 → 대타출동→피카츄 → 이브이⚔상대 → [다음 턴] → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["harden","mv_substitute","powertrick"],"deck":[]},"ai":{"hp":12,"board":[{"id":"arbok"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L44',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"페르시온·페르시온 (체력 8)","foe":"연구원","foeImg":"mon:53","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만, 상대 턴에 내 포켓몬이 살아남아야 해요. 상대: 페르시온(5/5)","첫 턴에 쓸 카드: 실뿜기, 파워트릭. 다음 턴까지 아껴 둘 카드: 전광석화. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 실뿜기→페르시온 → 파워트릭→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 전광석화→상대 → 피카츄⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":2,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["quickattack","stringshot","powertrick"],"deck":[]},"ai":{"hp":8,"board":[{"id":"persian"},{"id":"persian"}]}},"reward":{"dust":30}},
  {id:'L45',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"골뱃·부우부 (체력 8)","foe":"연구원","foeImg":"mon:42","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만 도발이 길을 막아요. 상대: 골뱃(4/4): 맹독 — 닿기만 해도 쓰러뜨려요, 돌진 · 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요","첫 턴에 쓸 카드: 전광석화, 대타출동. 다음 턴까지 아껴 둘 카드: 바람일으키기. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 전광석화→부우부 → 대타출동→이브이 → 피카츄⚔부우부 → 이브이⚔상대 → [다음 턴] → 바람일으키기→상대 → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["quickattack","gust","mv_substitute"],"deck":[]},"ai":{"hp":8,"board":[{"id":"golbat"},{"id":"hoothoot"}]}},"reward":{"dust":30}},
  {id:'L46',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"아보크·부우부 (체력 10)","foe":"연구원","foeImg":"mon:24","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 아보크(5/5): 맹독 — 닿기만 해도 쓰러뜨려요 · 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요","첫 턴에 쓸 카드: 전광석화, 단단해지기, 파워트릭. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 전광석화→부우부 → 단단해지기→이브이 → 파워트릭→이브이 → 피카츄⚔부우부 → 이브이⚔상대 → [다음 턴] → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["quickattack","harden","powertrick"],"deck":[]},"ai":{"hp":10,"board":[{"id":"arbok"},{"id":"hoothoot"}]}},"reward":{"dust":30}},
  {id:'L47',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"골뱃·페르시온 (체력 8)","foe":"연구원","foeImg":"mon:42","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만, 상대 턴에 내 포켓몬이 살아남아야 해요. 상대: 골뱃(4/4): 맹독 — 닿기만 해도 쓰러뜨려요, 돌진 · 페르시온(5/5)","첫 턴에 쓸 카드: 분노, 대타출동. 다음 턴까지 아껴 둘 카드: 전광석화. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 분노→이브이 → 대타출동→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 전광석화→상대 → 피카츄⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":2,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["quickattack","mv_rage","mv_substitute"],"deck":[]},"ai":{"hp":8,"board":[{"id":"golbat"},{"id":"persian"}]}},"reward":{"dust":30}},
  {id:'L48',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"골뱃·부우부 (체력 8)","foe":"연구원","foeImg":"mon:42","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만 도발이 길을 막아요. 상대: 골뱃(4/4): 맹독 — 닿기만 해도 쓰러뜨려요, 돌진 · 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요","첫 턴에 쓸 카드: 전광석화, 대타출동. 다음 턴까지 아껴 둘 카드: 기사회생. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 전광석화→부우부 → 대타출동→이브이 → 피카츄⚔부우부 → 이브이⚔상대 → [다음 턴] → 기사회생→이브이 → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":2,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["quickattack","mv_reversal","mv_substitute"],"deck":[]},"ai":{"hp":8,"board":[{"id":"golbat"},{"id":"hoothoot"}]}},"reward":{"dust":30}},
  {id:'L49',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"아보크·부우부 (체력 8)","foe":"연구원","foeImg":"mon:24","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만 도발이 길을 막아요. 상대: 아보크(5/5): 맹독 — 닿기만 해도 쓰러뜨려요 · 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요","첫 턴에 쓸 카드: 전광석화, 파워트릭. 다음 턴까지 아껴 둘 카드: 도우미. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 파워트릭→부우부 → 전광석화→부우부 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 도우미→피카츄 → 피카츄⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":2,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["quickattack","helpinghand","powertrick"],"deck":[]},"ai":{"hp":8,"board":[{"id":"arbok"},{"id":"hoothoot"}]}},"reward":{"dust":30}},
  {id:'L50',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"아보크·페르시온 (체력 10)","foe":"연구원","foeImg":"mon:24","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 아보크(5/5): 맹독 — 닿기만 해도 쓰러뜨려요 · 페르시온(5/5)","첫 턴에 쓸 카드: 단단해지기, 대타출동. 다음 턴까지 아껴 둘 카드: 바람일으키기. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 대타출동→이브이 → 단단해지기→대타 인형 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 바람일으키기→상대 → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["gust","harden","mv_substitute"],"deck":[]},"ai":{"hp":10,"board":[{"id":"arbok"},{"id":"persian"}]}},"reward":{"dust":30}},
  {id:'L51',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"부우부·부우부 (체력 8)","foe":"연구원","foeImg":"mon:163","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만 도발이 길을 막아요. 상대: 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요","첫 턴에 쓸 카드: 단단해지기, 파워트릭. 다음 턴까지 아껴 둘 카드: 바람일으키기. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 단단해지기→이브이 → 파워트릭→이브이 → 피카츄⚔부우부 → 이브이⚔부우부 → [다음 턴] → 바람일으키기→상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["gust","harden","powertrick"],"deck":[]},"ai":{"hp":8,"board":[{"id":"hoothoot"},{"id":"hoothoot"}]}},"reward":{"dust":30}},
  {id:'L52',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"페르시온·페르시온 (체력 10)","foe":"연구원","foeImg":"mon:53","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 페르시온(5/5)","첫 턴에 쓸 카드: 울부짖기, 대타출동. 다음 턴까지 아껴 둘 카드: 바람일으키기. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 울부짖기→페르시온 → 대타출동→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 바람일으키기→상대 → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["gust","roar","mv_substitute"],"deck":[]},"ai":{"hp":10,"board":[{"id":"persian"},{"id":"persian"}]}},"reward":{"dust":30}},
  {id:'L53',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"레트라·레트라 (체력 10)","foe":"연구원","foeImg":"mon:20","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 레트라(5/5)","첫 턴에 쓸 카드: 울부짖기, 파워트릭. 다음 턴까지 아껴 둘 카드: 바람일으키기. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 울부짖기→레트라 → 파워트릭→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 바람일으키기→상대 → 피카츄⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["gust","roar","powertrick"],"deck":[]},"ai":{"hp":10,"board":[{"id":"raticate"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L54',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"아보크·아보크 (체력 10)","foe":"연구원","foeImg":"mon:24","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 아보크(5/5): 맹독 — 닿기만 해도 쓰러뜨려요","첫 턴에 쓸 카드: 실뿜기, 대타출동. 다음 턴까지 아껴 둘 카드: 바람일으키기. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 실뿜기→아보크 → 대타출동→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 바람일으키기→상대 → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["gust","stringshot","mv_substitute"],"deck":[]},"ai":{"hp":10,"board":[{"id":"arbok"},{"id":"arbok"}]}},"reward":{"dust":30}},
  {id:'L55',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"부우부·레트라 (체력 8)","foe":"연구원","foeImg":"mon:163","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만 도발이 길을 막아요. 상대: 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요 · 레트라(5/5)","첫 턴에 쓸 카드: 실뿜기, 파워트릭. 다음 턴까지 아껴 둘 카드: 바람일으키기. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 실뿜기→레트라 → 파워트릭→이브이 → 피카츄⚔부우부 → 이브이⚔부우부 → [다음 턴] → 바람일으키기→상대 → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["gust","stringshot","powertrick"],"deck":[]},"ai":{"hp":8,"board":[{"id":"hoothoot"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L56',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"골뱃·골뱃 (체력 10)","foe":"연구원","foeImg":"mon:42","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 골뱃(4/4): 맹독 — 닿기만 해도 쓰러뜨려요, 돌진","첫 턴에 쓸 카드: 분노, 대타출동. 다음 턴까지 아껴 둘 카드: 바람일으키기. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 분노→이브이 → 대타출동→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 바람일으키기→상대 → 피카츄⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["gust","mv_rage","mv_substitute"],"deck":[]},"ai":{"hp":10,"board":[{"id":"golbat"},{"id":"golbat"}]}},"reward":{"dust":30}},
  {id:'L57',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"아보크·레트라 (체력 10)","foe":"연구원","foeImg":"mon:24","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 아보크(5/5): 맹독 — 닿기만 해도 쓰러뜨려요 · 레트라(5/5)","첫 턴에 쓸 카드: 기사회생, 대타출동. 다음 턴까지 아껴 둘 카드: 바람일으키기. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 대타출동→이브이 → 기사회생→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 바람일으키기→상대 → 피카츄⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":2,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["gust","mv_reversal","mv_substitute"],"deck":[]},"ai":{"hp":10,"board":[{"id":"arbok"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L58',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"부우부·부우부 (체력 8)","foe":"연구원","foeImg":"mon:163","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만 도발이 길을 막아요. 상대: 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요","첫 턴에 쓸 카드: 분노, 도우미. 다음 턴까지 아껴 둘 카드: 바람일으키기. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 분노→이브이 → 도우미→이브이 → 피카츄⚔부우부 → 이브이⚔부우부 → [다음 턴] → 바람일으키기→상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["gust","mv_rage","helpinghand"],"deck":[]},"ai":{"hp":8,"board":[{"id":"hoothoot"},{"id":"hoothoot"}]}},"reward":{"dust":30}},
  {id:'L59',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"내루미·아보크 (체력 8)","foe":"연구원","foeImg":"mon:108","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만 도발이 길을 막아요. 상대: 내루미(2/7): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요 · 아보크(5/5): 맹독 — 닿기만 해도 쓰러뜨려요","첫 턴에 쓸 카드: 바람일으키기, 파워트릭. 다음 턴까지 아껴 둘 카드: 도우미. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 파워트릭→내루미 → 바람일으키기→내루미 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 도우미→피카츄 → 피카츄⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["gust","helpinghand","powertrick"],"deck":[]},"ai":{"hp":8,"board":[{"id":"lickitung"},{"id":"arbok"}]}},"reward":{"dust":30}},
  {id:'L60',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"페르시온·페르시온 (체력 10)","foe":"연구원","foeImg":"mon:53","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 페르시온(5/5)","첫 턴에 쓸 카드: 단단해지기, 분노, 대타출동. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 분노→이브이 → 대타출동→이브이 → 단단해지기→대타 인형 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["harden","mv_rage","mv_substitute"],"deck":[]},"ai":{"hp":10,"board":[{"id":"persian"},{"id":"persian"}]}},"reward":{"dust":30}},
  {id:'L61',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"아보크·페르시온 (체력 10)","foe":"연구원","foeImg":"mon:24","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 아보크(5/5): 맹독 — 닿기만 해도 쓰러뜨려요 · 페르시온(5/5)","첫 턴에 쓸 카드: 단단해지기, 대타출동. 다음 턴까지 아껴 둘 카드: 기사회생. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 대타출동→이브이 → 단단해지기→대타 인형 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 기사회생→이브이 → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":2,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["harden","mv_reversal","mv_substitute"],"deck":[]},"ai":{"hp":10,"board":[{"id":"arbok"},{"id":"persian"}]}},"reward":{"dust":30}},
  {id:'L62',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"아보크·레트라 (체력 12)","foe":"연구원","foeImg":"mon:24","lead":25,"goal":"2턴 안에 상대 트레이너(체력 12)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 12. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 4 모자라요. 상대: 아보크(5/5): 맹독 — 닿기만 해도 쓰러뜨려요 · 레트라(5/5)","첫 턴에 쓸 카드: 단단해지기, 주목 끌기, 파워트릭. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 단단해지기→이브이 → 주목 끌기→피카츄 → 파워트릭→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["harden","mv_follow","powertrick"],"deck":[]},"ai":{"hp":12,"board":[{"id":"arbok"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L63',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"페르시온·부우부 (체력 10)","foe":"연구원","foeImg":"mon:53","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 페르시온(5/5) · 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요","첫 턴에 쓸 카드: 단단해지기, 도우미, 파워트릭. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 단단해지기→이브이 → 도우미→피카츄 → 파워트릭→이브이 → 피카츄⚔부우부 → 이브이⚔상대 → [다음 턴] → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["harden","helpinghand","powertrick"],"deck":[]},"ai":{"hp":10,"board":[{"id":"persian"},{"id":"hoothoot"}]}},"reward":{"dust":30}},
  {id:'L64',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"내루미·켄타로스 (체력 10)","foe":"연구원","foeImg":"mon:108","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 내루미(2/7): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요 · 켄타로스(4/2): 돌진","첫 턴에 쓸 카드: 울부짖기, 대타출동. 다음 턴까지 아껴 둘 카드: 기사회생. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 울부짖기→내루미 → 대타출동→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 기사회생→이브이 → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":2,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["roar","mv_reversal","mv_substitute"],"deck":[]},"ai":{"hp":10,"board":[{"id":"lickitung"},{"id":"tauros"}]}},"reward":{"dust":30}},
  {id:'L65',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"아보크·아보크 (체력 10)","foe":"연구원","foeImg":"mon:24","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 아보크(5/5): 맹독 — 닿기만 해도 쓰러뜨려요","첫 턴에 쓸 카드: 실뿜기, 대타출동. 다음 턴까지 아껴 둘 카드: 기사회생. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 실뿜기→아보크 → 대타출동→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 기사회생→이브이 → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":2,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["stringshot","mv_reversal","mv_substitute"],"deck":[]},"ai":{"hp":10,"board":[{"id":"arbok"},{"id":"arbok"}]}},"reward":{"dust":30}},
  {id:'L66',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"골뱃·레트라 (체력 8)","foe":"연구원","foeImg":"mon:42","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만, 상대 턴에 내 포켓몬이 살아남아야 해요. 상대: 골뱃(4/4): 맹독 — 닿기만 해도 쓰러뜨려요, 돌진 · 레트라(5/5)","첫 턴에 쓸 카드: 분노, 주목 끌기, 대타출동. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 분노→이브이 → 주목 끌기→피카츄 → 대타출동→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["mv_rage","mv_follow","mv_substitute"],"deck":[]},"ai":{"hp":8,"board":[{"id":"golbat"},{"id":"raticate"}]}},"reward":{"dust":30}},
  {id:'L67',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"페르시온·페르시온 (체력 10)","foe":"연구원","foeImg":"mon:53","lead":25,"goal":"2턴 안에 상대 트레이너(체력 10)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 10. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 2 모자라요. 상대: 페르시온(5/5)","첫 턴에 쓸 카드: 기사회생, 주목 끌기, 대타출동. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 주목 끌기→피카츄 → 대타출동→이브이 → 기사회생→이브이 → 피카츄⚔상대 → 이브이⚔상대 → [다음 턴] → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["mv_reversal","mv_follow","mv_substitute"],"deck":[]},"ai":{"hp":10,"board":[{"id":"persian"},{"id":"persian"}]}},"reward":{"dust":30}},
  {id:'L68',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"페르시온·부우부 (체력 12)","foe":"연구원","foeImg":"mon:53","lead":25,"goal":"2턴 안에 상대 트레이너(체력 12)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 12. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 4 모자라요. 상대: 페르시온(5/5) · 부우부(1/4): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요","첫 턴에 쓸 카드: 기사회생, 대타출동, 도우미. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 대타출동→이브이 → 기사회생→이브이 → 도우미→피카츄 → 피카츄⚔부우부 → 이브이⚔상대 → [다음 턴] → 피카츄⚔상대 → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["mv_reversal","mv_substitute","helpinghand"],"deck":[]},"ai":{"hp":12,"board":[{"id":"persian"},{"id":"hoothoot"}]}},"reward":{"dust":30}},
  {id:'L69',ver:1,"tier":"T5","kind":"puzzle","icon":"🧪","name":"내루미·골뱃 (체력 8)","foe":"연구원","foeImg":"mon:108","lead":25,"goal":"2턴 안에 상대 트레이너(체력 8)를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요","before":[],"after":[],"hints":["상대 체력 8. 피카츄(2)와 이브이(2)가 두 턴 동안 그대로 치면 8 — 숫자는 되지만 도발이 길을 막아요. 상대: 내루미(2/7): 도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요 · 골뱃(4/4): 맹독 — 닿기만 해도 쓰러뜨려요, 돌진","첫 턴에 쓸 카드: 기사회생, 대타출동, 파워트릭. 다음 턴까지 아껴 둘 카드: 없음. 누구에게, 어떤 순서로 쓸지가 핵심이에요.","정답 예: 대타출동→이브이 → 기사회생→이브이 → 파워트릭→내루미 → 피카츄⚔내루미 → 이브이⚔상대 → [다음 턴] → 이브이⚔상대 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"type":"lethal","turns":2},"seed":5,"me":{"mana":3,"board":[{"id":"pikachu"},{"id":"eevee"}],"hand":["mv_reversal","mv_substitute","powertrick"],"deck":[]},"ai":{"hp":8,"board":[{"id":"lickitung"},{"id":"golbat"}]}},"reward":{"dust":30}},
  {"id":"X1","ver":1,"tier":"TEST","kind":"puzzle","icon":"🧪","name":"테스트 1","foe":"연구원","foeImg":"mon:41","lead":25,"goal":"2턴 안에 상대 포켓몬을 모두 쓰러뜨려요 · 피카츄는 살아 있어야 해요","before":[],"after":[],"hints":["상대 턴이 지나면 주뱃 둘이 더 나타나요. 이번 턴에 할 일과 다음 턴에 남겨 둘 일을 나눠 보세요.","다음 턴엔 쓰러뜨릴 상대가 늘어나요. 공격만으로는 손이 모자라요 — 울부짖기는 \"쓰러뜨린 것\"과 같아요.","정답 예: 단단해지기→피카츄 · 피카츄⚔구구 · 망키⚔구구 → [다음 턴] → 울부짖기 둘로 주뱃 둘 · 피카츄⚔남은 구구 (다음 턴은 상대 수를 보고 조정)"],"spec":{"foe":"연구원","goal":{"spoil":true,"turns":2,"type":"clear","keep":["pikachu"]},"seed":7,"events":[{"foe":1,"side":"ai","text":"동굴 안쪽에서 주뱃 떼가 날아왔다!","fx":[{"k":"summon","id":"zubat","n":2}]}],"me":{"board":[{"id":"pikachu"},{"id":"mankey"}],"hand":["harden","roar"],"deck":["roar"],"mana":3},"ai":{"board":[{"id":"pidgey","hp":3},{"id":"pidgey","hp":3,"atk":2},{"id":"pidgey","hp":3}],"hp":30}},"reward":{"dust":30}},
  {"id":"X2","ver":1,"tier":"TEST","kind":"puzzle","icon":"🧪","name":"테스트 2","foe":"연구원","foeImg":"mon:163","lead":67,"goal":"2턴 안에 상대 트레이너를 쓰러뜨려요","before":[],"after":[],"hints":["상대 트레이너 체력은 8. 부우부 둘이 도발로 막고 있고, 상대 턴에 하나 더 와요.","대타출동은 \"내 포켓몬\"이 피해 2를 입는 카드예요. 맞으면 세지는 포켓몬이 있다면?","정답 예: 대타출동→근육몬 · 바람일으키기→아보 · 근육몬⚔부우부 · 이브이⚔부우부 → [다음 턴] → 울부짖기→부우부 · 전광석화→상대 · 이브이⚔부우부 · 근육몬⚔상대"],"spec":{"foe":"연구원","goal":{"spoil":true,"turns":2,"type":"lethal"},"seed":7,"events":[{"foe":1,"side":"ai","text":"부우부가 상대 앞을 막아섰다!","fx":[{"k":"summon","id":"hoothoot","n":1}]}],"me":{"board":[{"id":"machoke"},{"id":"eevee"}],"hand":["mv_substitute","roar","gust"],"deck":["quickattack"],"mana":4},"ai":{"board":[{"id":"hoothoot"},{"id":"hoothoot"},{"id":"ekans"},{"id":"persian"}],"hp":8}},"reward":{"dust":30}},
  {"id":"X3","ver":2,"tier":"TEST","kind":"puzzle","icon":"🧪","name":"테스트 3","foe":"연구원","foeImg":"mon:22","lead":133,"goal":"상대 턴을 2번 버텨요 · 이브이는 살아 있어야 해요","before":[],"after":[],"hints":["상대는 공격력이 높은 포켓몬이 많아요. 모두 막을 수는 없으니, 상대 수를 줄이는 게 먼저예요.","울부짖기로 되돌린 포켓몬은 다음 턴에 다시 나오지만, 낸 턴엔 공격하지 못해요.","정답 예: 단단해지기→이브이 · 울부짖기→깨비드릴조 · 울부짖기→레트라 · 이브이⚔깨비드릴조 · 노고치⚔깨비드릴조 → [다음 턴] → 기사회생→이브이 · 주목 끌기→이브이 · 울부짖기→레트라"],"spec":{"foe":"연구원","goal":{"spoil":true,"turns":2,"type":"survive","keep":["eevee"]},"seed":7,"events":[{"foe":1,"side":"ai","text":"레트라가 뛰어들었다!","fx":[{"k":"summon","id":"raticate","n":1}]}],"me":{"board":[{"id":"eevee"},{"id":"dunsparce"}],"hand":["harden","roar","roar","mv_reversal","mv_follow"],"deck":["roar"],"mana":3},"ai":{"board":[{"id":"fearow"},{"id":"raticate","atk":6},{"id":"tauros"},{"id":"fearow"}],"hp":30}},"reward":{"dust":30}},
/*LAB_STAGES_END*/
]};
/* ---------- 모험 퍼즐: 손패·필드·덱 순서·마나를 정해 두고, 목표를 판정 ---------- */
function setupPuzzle(s){
  newGame([],{name:s.foe||'상대',list:[],smart:2,concept:s.foeConcept||'neutral'},{first:'me',quiet:true});
  const side=(k,o)=>{const p=G[k];p.hp=o.hp??START_HP;p.armor=o.armor||0;p.maxMana=o.maxMana??o.mana??0;p.mana=o.mana??0;
    p.deck=[...(o.deck||[])].reverse();p.hand=(o.hand||[]).map(id=>({uid:++UID,id}));p.fatigue=o.fatigue??0;
    p.board=(o.board||[]).map(b=>{const u=makeUnit(b.id),c=CARDS[b.id];u.sick=!!b.sick;if(b.atk!=null)u.atkB=b.atk-c.atk;if(b.hp!=null)u.hpB=b.hp-c.hp;u.dmg=b.dmg||0;
      if(b.kw)u.kwX=[...b.kw];if(b.frozen)u.frozen=true;if(b.shield!=null)u.shield=b.shield;if(b.tool)u.tool=b.tool;return u;});
    p.skill=o.skill||'neutral';p.skillUsed=false;p.supporterUsed=false;};
  side('me',s.me);side('ai',s.ai);
  G.ai.name=s.foe||'상대';G.turn='me';G.turnNo=1;G.noSkill=!s.skill;G.puzzle=s.goal;G.rules=[...(s.rules||[])];G.myTurns=1;G.pseed=s.seed??1;G.foeTurns=0;G.pwin=false;G.spareMax={};G.caught=[];G.ai.noFatigue=!s.ai.fatigue;G.events=JSON.parse(JSON.stringify(s.events||[]));G.quiet=false;G.over=null;G.log=[];
  if(s.seed!=null)seedRng(s.seed);
  if(G.puzzle&&G.puzzle.spare)puzzleStatus('act');
}
/* phase: 'act'(내 행동 뒤) · 'end'(내가 턴을 끝냄) · 'foe'(상대 턴이 끝남) → 'win' | 'fail' | null
   여러 턴 퍼즐: goal.turns(기본 1) — 일격·정리는 그 턴 수 안에, 버티기는 그 턴 수만큼 상대 턴을 버티면 성공 */
function puzzleStatus(phase){
  const z=G.puzzle;if(!z)return null;
  // 지켜야 할 포켓몬: 필드에 살아 있거나, 손으로 돌아가 있으면(돌아와!) 무사
  const alive=id=>G.me.board.some(u=>u.id===id&&hpOf(u)>0)||G.me.hand.some(h=>h.id===id);
  if(G.me.hp<=0||G.over==='lose')return 'fail';
  if(z.keep&&z.keep.some(id=>![].concat(id).some(alive)))return 'fail';
  if(z.spare){const cnt=id=>G.ai.board.filter(u=>u.id===id&&hpOf(u)>0).length+G.ai.hand.filter(h=>h.id===id).length+(G.caught||[]).filter(x=>x===id).length;G.spareMax=G.spareMax||{};
    for(const id of z.spare){const c=cnt(id);if(c<(G.spareMax[id]||0))return 'fail';G.spareMax[id]=Math.max(G.spareMax[id]||0,c);}}
  if(G.pwin)return 'win';const last=(G.myTurns||1)>=(z.turns||1);
  if(z.type==='catch'&&z.targets.every(id=>(G.caught||[]).includes(id)))return 'win';
  if(phase==='end'&&last&&z.type==='catch')return 'fail';
  if(z.type==='defeat'&&!G.ai.board.some(u=>z.targets.includes(u.id)&&hpOf(u)>0)&&!G.ai.hand.some(h=>z.targets.includes(h.id)))return 'win';
  if(phase==='end'&&last&&z.type==='defeat')return 'fail';
  if(z.type==='lethal'&&(G.ai.hp<=0||G.over==='win'))return 'win';
  if(z.type==='clear'&&!G.ai.board.some(u=>hpOf(u)>0))return 'win';
  if(phase==='end'&&last&&(z.type==='lethal'||z.type==='clear'))return 'fail';
  if(phase==='foe'&&last&&z.type==='survive')return 'win';
  return null;
}
function doAction(side,a){return a.type==='skill'?useSkill(side,a.t):a.type==='play'?playCard(side,a.i,a.t):a.type==='exchange'?exchange(side,a.i):attack(side,a.uid,a.t);}

/* 퍼즐 상대(goal.spoil): 실수를 놓치지 않는 상대. 이번 턴에 둘 수 있는 줄 중, 그 뒤로 내가 아무리 잘 둬도 퍼즐을 못 깨는 줄이
   있으면 그 줄을 둔다(통제 가능 검사 robust와 같은 계산: 내 차례는 "이기는 수가 하나라도", 상대 차례는 "지게 만드는 수가 하나라도").
   없거나 계산이 너무 길어지면 보통 AI처럼 둔다. 통제 가능 검사를 통과한 퍼즐에만 켠다 — 바른 수를 두면 그런 줄은 없다. */
function puzzleSpoil(){const root=G,seed=G.pseed??1,LIM=40000;let nodes=0;const mm=new Map(),fm=new Map();
  const keepIds=new Set([].concat(...(G.puzzle.keep||[]).map(x=>[].concat(x))));
  const cl=()=>JSON.stringify(G),ld=s=>{G=JSON.parse(s);};
  const fk=()=>{const u=x=>[x.id,atkOf(x),hpOf(x),x.attacks,x.sick?1:0,x.frozen?1:0,x.iced?1:0,x.shield?1:0,(x.kwX||[]).join('')].join(',');
    return JSON.stringify([G.turn,G.myTurns,G.foeTurns,G.pwin?1:0,G.me.hp,G.me.armor,G.me.mana,G.me.hand.map(h=>h.id).sort(),G.me.board.map(u),G.me.deck,G.ai.hp,G.ai.armor,G.ai.mana,G.ai.hand.map(h=>h.id).sort(),G.ai.board.map(u),G.rocketUsed?1:0,G.caught]);};
  const acts=side=>{const A=aiActions(side).filter(a=>a.type!=='skill');if(side!=='ai')return A;
    const sc=a=>{if(a.type!=='attack')return 0;const f0=findUnit(a.uid);let v=f0?atkOf(f0.u):0;if(a.t==='face:me')v+=G.me.hp<=12?20:5;else{const f=findUnit(+String(a.t).slice(2));if(f&&keepIds.has(f.u.id))v+=40;}return v;};
    return A.map(a=>[sc(a),a]).sort((x,y)=>y[0]-x[0]).map(x=>x[1]);};
  const tick=()=>{if(++nodes>LIM)throw new Error('pz-budget');};
  const st=()=>{try{return puzzleStatus('act');}catch(e){return null;}};
  function endMine(){const s=cl();let r=false;try{seedRng(seed);endTurn('me');if(st()!=='fail'&&!G.over){startTurn('ai');r=foeOk();}else r=st()==='win';}catch(e){if(e.message==='pz-budget')throw e;r=false;}ld(s);return r;}
  function mine(){const k=fk();if(mm.has(k))return mm.get(k);tick();const z=st();let ok=false;
    if(z==='win')ok=true;else if(z!=='fail'&&G.over!=='lose'){const last=(G.myTurns||1)>=(G.puzzle.turns||1);if(!(last&&G.puzzle.type!=='survive'))ok=endMine();
      if(!ok){const cur=cl();for(const a of acts('me')){ld(cur);seedRng(seed);let r=false;try{if(doAction('me',a)){cleanupSafe();r=mine();}}catch(e){if(e.message==='pz-budget')throw e;}if(r){ok=true;break;}}ld(cur);}}
    mm.set(k,ok);return ok;}
  // 상대 차례에서 "내가 이길 수 있나"(true) — first면 나를 지게 만드는 첫 수를 돌려준다
  function foeOk(first){const k=fk();if(!first&&fm.has(k))return fm.get(k);tick();let ok=true,pick=null;
    const z0=st();if(z0==='fail'||G.over==='lose')ok=false;else if(z0==='win'||G.over==='win')ok=true;else{const cur=cl();
      for(const a of acts('ai')){ld(cur);seedRng(seed);let r=true;try{if(doAction('ai',a)){cleanupSafe();r=foeOk();}}catch(e){if(e.message==='pz-budget')throw e;}if(!r){ok=false;pick=a;break;}}
      ld(cur);if(ok&&!first){try{endTurn('ai');const z=puzzleStatus('foe');if(z==='fail'||G.over==='lose')ok=false;else if(z!=='win'){startTurn('me');ok=mine();}}catch(e){if(e.message==='pz-budget')throw e;ok=false;}ld(cur);}}
    if(first)return pick;fm.set(k,ok);return ok;}
  try{G=JSON.parse(JSON.stringify({...root,log:[],full:[],fx:[],quiet:true}));return foeOk(true);}catch(e){return null;}finally{G=root;}}
/* ---------- 시뮬레이션: 두 덱을 AI끼리 한 판 ---------- */
function simGame(listA,listB,o={}){
  newGame(listA,{name:'B',list:listB,smart:o.smartB??2},{meSmart:o.smartA??2,quiet:true,first:o.first,aiBonus:o.bonusB});
  aiMulligan('me');aiMulligan('ai');
  let side=G.first;
  for(let turn=0;turn<80&&!G.over;turn++){
    startTurn(side);
    for(let k=0;k<40&&!G.over;k++){const a=aiNextAction(side);if(!a)break;if(!doAction(side,a))break;}
    if(!G.over)endTurn(side);
    G.fx=[];side=foe(side);
  }
  return{winner:G.over==='win'?'A':G.over==='lose'?'B':'draw',turns:G.turnNo,first:G.first==='me'?'A':'B',playedA:G.me.played,playedB:G.ai.played,hpA:G.me.hp,hpB:G.ai.hp};
}

root.PA={gymBonus,SKILLS,SKILL_COST,skillCheck,useSkill,aiSkill,listConcept,LEAGUE,LEAGUES,mulligan,aiMulligan,genOf,REGIONS,cardShort,effShort,costOf,hidden,BASIC_SET,effCost,cardConcept,buildDeck,CURVES,LEVELS,gymDeck,endTurn,J,TYPE_COLOR,CHART,typeMod,typeEff,CONCEPTS,conceptOf,POKEMON,TRAINERS,CARDS,COLLECTIBLE,STORY_CARDS,KIND_NAME,KIND_COLOR,RARITY,RORDER,KW,STATUS_HELP,effText,cardText,maxCopies,D,STARTERS,GYMS,
  MAX_HAND,MAX_BOARD,MAX_MANA,START_HP,get G(){return G;},set G(v){G=v;},setupPuzzle,puzzleStatus,ADVENTURE,RULE_INFO,LAB,seedRng,unseedRng,makeUnit,startTurn,playCheck,attackTargets,doAction,foe,typeOf,atkOf,maxHpOf,hpOf,has,canAttack,findUnit,parseT,
  newGame,draw,startTurn,playCheck,playCard,exchangeCheck,exchange,EXCHANGE_COST,attackTargets,attack,previewMod,aiChoosePlay,aiChooseAttack,aiNextAction,doAction,simGame};
})(typeof window!=='undefined'?window:globalThis);
/* ---------- 드래프트 아레나: 카드 3장 중 1장씩 골라 30장 덱 만들기 ----------
   등급 확률은 하스스톤 투기장과 비슷하게: 고를 때마다 등급을 하나 정하고, 3장 모두 그 등급.
   덱이 0·9·19·29장일 때 고르는 차례는 희귀 이상 확정.
   진화 카드를 고르면 덱에 없는 진화 전 카드가 같이 들어온다(칸 차지). 남은 칸이 모자라면 그 진화 카드는 안 나온다. */
(function(root){
'use strict';
const PA=root.PA;
const ODDS={C:55,U:24,R:15,E:5,L:1},GUAR={R:75,E:20,L:5},GUAR_AT=[0,9,19,29],SIZE=30;
const POOL=PA.COLLECTIBLE.filter(c=>!c.token&&c.id!=='coin');
const byR={};for(const c of POOL)(byR[c.r]=byR[c.r]||[]).push(c);
const countOf=list=>{const n={};list.forEach(id=>n[id]=(n[id]||0)+1);return n;};
/* 이 카드를 고르면 덱에 같이 들어오는 진화 전 카드들 (진화 전부터 순서대로) */
function needs(id,cnt){const out=[];let c=PA.CARDS[id];while(c.from){if(!cnt[c.from])out.unshift(c.from);c=PA.CARDS[c.from];}return out;}
function bundle(id,list){return [...needs(id,countOf(list)),id];}
function canTake(c,list,cnt){if((cnt[c.id]||0)>=PA.maxCopies(c.id))return false;return needs(c.id,cnt).length+1<=SIZE-list.length;}
function rollR(guar,rng){const T=guar?GUAR:ODDS;let x=rng()*Object.values(T).reduce((a,b)=>a+b,0);for(const k in T){x-=T[k];if(x<0)return k;}return 'C';}
/* 이번 차례가 희귀 확정인지: 아직 안 쓴 확정 칸 중 가장 앞 칸을 지났으면 */
function guarNow(st){const i=st.gu||0;return i<GUAR_AT.length&&st.list.length>=GUAR_AT[i];}
function weightOf(c,cnt){return c.from?(cnt[c.from]?2.5:.7):1;}
function pickW(arr,cnt,rng){let t=arr.reduce((s,c)=>s+weightOf(c,cnt),0),x=rng()*t;for(let i=0;i<arr.length;i++){x-=weightOf(arr[i],cnt);if(x<0)return i;}return arr.length-1;}
/* 3장 제시. 정한 등급에 고를 카드가 모자라면 가까운 등급에서 채운다 */
function offer(st,rng=Math.random){
  const guar=guarNow(st),r=rollR(guar,rng),cnt=countOf(st.list),ids=[];
  const order=PA.RORDER.split('').sort((a,b)=>Math.abs(PA.RORDER.indexOf(a)-PA.RORDER.indexOf(r))-Math.abs(PA.RORDER.indexOf(b)-PA.RORDER.indexOf(r)));
  for(const k of order){const cand=(byR[k]||[]).filter(c=>canTake(c,st.list,cnt));
    while(ids.length<3&&cand.length){const i=pickW(cand,cnt,rng);ids.push(cand[i].id);cand.splice(i,1);}
    if(ids.length>=3)break;}
  return{r,guar,ids};
}
/* 고르기: 진화 전 카드까지 덱에 넣고 확정 칸을 넘긴다 */
function take(st,id){const add=bundle(id,st.list);if(guarNow(st))st.gu=(st.gu||0)+1;st.list.push(...add);st.picks=(st.picks||0)+1;st.offer=null;return add;}
function newDraft(){return{list:[],picks:0,gu:0,offer:null};}
/* AI 드래프트: 관장 타입 카드, 이미 있는 진화 라인, 낮은 코스트를 좋아한다 */
function aiScore(c,st,concept){const cnt=countOf(st.list),cc=PA.cardConcept(c),cost=PA.effCost(c),n=st.list.length;
  const mons=st.list.filter(id=>PA.CARDS[id].kind==='pokemon').length;
  let s=(cc===concept?30:cc==='neutral'?8:0)+PA.RORDER.indexOf(c.r)*5;
  if(c.from)s+=cnt[c.from]?14:-6*needs(c.id,cnt).length;
  if(c.kind==='pokemon'&&mons<n*.55)s+=8;if(c.kind!=='pokemon'&&mons>n*.7)s+=6;
  if(cost<=3)s+=4;if(cost>=6)s-=st.list.filter(id=>PA.effCost(PA.CARDS[id])>=6).length*4;
  return s;}
function aiDraft(concept,rng=Math.random){const st=newDraft();
  while(st.list.length<SIZE){const o=offer(st,rng);if(!o.ids.length)break;
    const best=o.ids.map(id=>PA.CARDS[id]).sort((a,b)=>aiScore(b,st,concept)-aiScore(a,st,concept))[0];take(st,best.id);}
  return st.list;}
/* 승리 수에 따라 상대가 똑똑해진다 */
const AI_SMART=w=>w<4?2:3;
/* 보상: 승리 수(0~7)마다 코인 · 카드팩 · 덱에서 카드 가져가기 */
const REWARD={coin:[20,35,50,80,110,150,190,250],pack:[0,0,0,1,1,2,2,3],keep:[0,0,0,1,1,1,1,2]};
const FEE=50,MAX_WIN=7,MAX_LOSS=3;
PA.ARENA={ODDS,GUAR,GUAR_AT,SIZE,POOL,needs,bundle,offer,take,newDraft,guarNow,aiDraft,aiScore,AI_SMART,REWARD,FEE,MAX_WIN,MAX_LOSS,countOf};
})(typeof window!=='undefined'?window:globalThis);
