/* 포켓 아레나 — 게임 규칙 · 카드 · AI
   화면(DOM)을 전혀 쓰지 않는다. 브라우저에서는 window.PA, Node 시뮬레이터에서는 globalThis.PA 로 쓴다. */
(function(root){
'use strict';
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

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

/* ---------- 타입별 컨셉 (하스스톤의 직업처럼) ---------- */
const CONCEPTS=[
  {id:'fire',types:['불꽃'],name:'속공',icon:'🔥',desc:'싸고 빠른 포켓몬과 신속으로 밀어붙여요. 화상: 불꽃 포켓몬이 상대 트레이너를 공격하면 피해 +1. 대신 체력이 낮아요.',like:'흑마법사·사냥꾼의 초반 러시'},
  {id:'water',types:['물','얼음'],name:'빙결·회복',icon:'❄️',desc:'상대 포켓몬을 얼려 공격을 막고, 높은 체력과 회복으로 오래 버텨요.',like:'마법사의 빙결 + 사제의 회복'},
  {id:'grass',types:['풀'],name:'성장',icon:'🌱',desc:'최대 마나를 늘려 남보다 먼저 큰 포켓몬을 내요. 회복도 잘해요.',like:'드루이드의 마나 성장'},
  {id:'elec',types:['전기'],name:'번개 연쇄',icon:'⚡',desc:'무작위 피해와 쓰러질 때 터지는 폭발로 상대 필드를 정리해요. 신속도 많아요.',like:'주술사의 과부하'},
  {id:'rock',types:['바위','땅'],name:'방어막',icon:'🛡️',desc:'트레이너에게 방어막을 쌓고 도발로 버텨요. 방어막은 트레이너가 받는 피해를 먼저 막아 줘요.',like:'전사의 방어도'},
  {id:'fight',types:['격투'],name:'근성',icon:'💪',desc:'피해를 받고 살아남을 때마다 공격력이 올라요. 1:1 싸움에 강해요.',like:'전사의 격노'},
  {id:'poison',types:['독'],name:'맹독',icon:'☠️',desc:'맹독으로 큰 포켓몬도 한 번에 쓰러뜨리고, 쓰러질 때 독가스를 뿌려요.',like:'도적의 암살'},
  {id:'psychic',types:['에스퍼'],name:'예지',icon:'🔮',desc:'카드를 많이 뽑아 손패로 상대를 압도해요.',like:'마법사의 카드 순환'},
  {id:'ghost',types:['고스트'],name:'저주',icon:'👻',desc:'싸고 강하지만 내 트레이너 체력을 대가로 치러요.',like:'흑마법사의 생명력 지불'},
  {id:'bug',types:['벌레'],name:'물량',icon:'🐛',desc:'동료를 불러내 필드를 가득 채워요.',like:'성기사의 하수인 소환'},
  {id:'dragon',types:['드래곤'],name:'대형',icon:'🐉',desc:'비싸지만 가장 강력해요. 후반을 책임져요.',like:'후반 전설 카드'},
  {id:'neutral',types:['노말','비행','페어리'],name:'중립',icon:'⭐',desc:'어느 덱에나 들어가는 기본기. 비행은 신속, 페어리는 회복을 잘해요.',like:'중립 카드'},
];
const conceptOf=t=>CONCEPTS.find(c=>c.types.includes(t))||CONCEPTS[CONCEPTS.length-1];
const CARD_CONCEPT={brock:'rock',misty:'water',surge:'elec',erika:'grass',koga:'poison',sabrina:'psychic',blaine:'fire',giovanni:'fight',
  firestone:'fire',waterstone:'water',leafstone:'grass',thunderstone:'elec',muscleband:'fight',toxicorb:'poison',spelltag:'ghost',dragonfang:'dragon',curse:'ghost',irondefense:'rock',bulkup:'fight'};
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
const P=(id,name,dex,type,cost,atk,hp,o={})=>({id,name,dex,type,cost,atk,hp,kind:'pokemon',r:o.r||null,kw:o.kw||[],from:o.from||null,bc:o.bc||null,dr:o.dr||null,tr:o.tr||null,core:!!o.core});
const POKEMON=[
  // 불꽃 — 속공
  P('charmander','파이리',4,'불꽃',1,2,2),
  P('charmeleon','리자드',5,'불꽃',2,5,4,{from:'charmander',bc:[{k:'face',n:2}]}),
  P('charizard','리자몽',6,'불꽃',3,8,7,{from:'charmeleon',r:'E',kw:['charge'],bc:[{k:'face',n:2}]}),
  P('vulpix','식스테일',37,'불꽃',2,2,3,{bc:[{k:'face',n:1}]}),
  P('ninetales','나인테일',38,'불꽃',2,5,5,{from:'vulpix',bc:[{k:'dmgRand',n:2}]}),
  P('growlithe','가디',58,'불꽃',2,3,3),
  P('arcanine','윈디',59,'불꽃',3,6,5,{from:'growlithe',r:'R',kw:['charge']}),
  P('ponyta','포니타',77,'불꽃',2,3,2,{kw:['charge']}),
  P('rapidash','날쌩마',78,'불꽃',2,6,4,{from:'ponyta',kw:['charge']}),
  P('magmar','마그마',126,'불꽃',5,6,5,{r:'U',bc:[{k:'face',n:3}]}),
  P('flareon','부스터',136,'불꽃',2,7,4,{from:'eevee',r:'R'}),
  P('magmar_b','강연의 마그마',126,'불꽃',5,5,5,{r:'E',core:true,tr:[{on:'playTrainer',kinds:['move'],fx:[{k:'face',n:2}]}]}),
  P('arcanine_b','강연의 윈디',59,'불꽃',3,5,5,{from:'growlithe',r:'E',core:true,kw:['charge'],tr:[{on:'allySummon',type:'불꽃',fx:[{k:'face',n:2}]}]}),
  P('moltres','파이어',146,'불꽃',7,6,6,{r:'L',kw:['charge'],bc:[{k:'aoe',n:1},{k:'face',n:2}]}),
  // 물 · 얼음 — 빙결 · 회복
  P('squirtle','꼬부기',7,'물',1,1,3),
  P('wartortle','어니부기',8,'물',2,4,6,{from:'squirtle',kw:['taunt']}),
  P('blastoise','거북왕',9,'물',3,7,9,{from:'wartortle',r:'E',kw:['taunt'],bc:[{k:'freezeRand',n:2}]}),
  P('golduck','골덕',55,'물',2,3,4,{from:'psyduck',r:'R',core:true,tr:[{on:'healed',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('starmie_b','이슬의 아쿠스타',121,'물',2,4,4,{from:'staryu',r:'E',core:true,kw:['chill'],tr:[{on:'enemyFrozen',fx:[{k:'draw',n:1}]}]}),
  P('psyduck','고라파덕',54,'물',2,1,2,{bc:[{k:'draw',n:1}]}),
  P('magikarp','잉어킹',129,'물',1,0,3),
  P('gyarados','갸라도스',130,'물',3,8,6,{from:'magikarp',r:'R'}),
  P('staryu','별가사리',120,'물',2,2,3),
  P('starmie','아쿠스타',121,'물',2,5,5,{from:'staryu',kw:['chill']}),
  P('seel','쥬쥬',86,'물',2,2,4,{kw:['chill']}),
  P('dewgong','쥬레곤',87,'얼음',3,5,6,{from:'seel',kw:['chill','taunt']}),
  P('shellder','셀러',90,'물',1,1,3),
  P('cloyster','파르셀',91,'얼음',2,3,7,{from:'shellder',kw:['taunt','shield']}),
  P('lapras','라프라스',131,'얼음',5,4,7,{r:'E',kw:['chill'],bc:[{k:'healFace',n:4}]}),
  P('jynx','루주라',124,'얼음',4,3,5,{r:'U',bc:[{k:'freezeRand',n:1}]}),
  P('vaporeon','샤미드',134,'물',3,4,8,{from:'eevee',r:'R',kw:['taunt'],bc:[{k:'healFace',n:4}]}),
  P('articuno','프리져',144,'얼음',7,5,8,{r:'L',kw:['taunt','chill'],bc:[{k:'freezeAll'}]}),
  // 풀 — 성장
  P('bulbasaur','이상해씨',1,'풀',1,1,4),
  P('ivysaur','이상해풀',2,'풀',2,4,6,{from:'bulbasaur'}),
  P('venusaur','이상해꽃',3,'풀',3,7,10,{from:'ivysaur',r:'E',kw:['taunt'],bc:[{k:'healAll',n:3}]}),
  P('oddish','뚜벅쵸',43,'풀',1,1,3,{dr:[{k:'draw',n:1}]}),
  P('gloom','냄새꼬',44,'풀',2,3,4,{from:'oddish',dr:[{k:'draw',n:1}]}),
  P('vileplume_b','민화의 라플레시아',45,'풀',3,5,8,{from:'gloom',r:'E',core:true,kw:['taunt'],tr:[{on:'ramp',fx:[{k:'buffAll',n:1,h:1}]}]}),
  P('bellsprout','모다피',69,'풀',2,3,3),
  P('tangela','덩쿠리',114,'풀',3,2,5,{r:'U',kw:['taunt'],bc:[{k:'ramp',n:1}]}),
  P('exeggutor','나시',103,'풀',6,6,7,{r:'U',bc:[{k:'buffAll',n:1}]}),
  // 벌레 — 물량
  P('caterpie','캐터피',10,'벌레',1,1,2),
  P('metapod','단데기',11,'벌레',1,2,6,{from:'caterpie',kw:['taunt']}),
  P('butterfree','버터플',12,'벌레',2,5,6,{from:'metapod',kw:['shield'],bc:[{k:'summon',id:'caterpie',n:1}]}),
  P('paras','파라스',46,'벌레',1,1,2),
  P('parasect','파라섹트',47,'벌레',2,3,4,{from:'paras',dr:[{k:'summon',id:'paras',n:2}]}),
  P('pinsir','쁘사이저',127,'벌레',4,4,4,{r:'R',core:true,tr:[{on:'allySummon',fx:[{k:'buffSelf',a:1,h:0}]}]}),
  P('scyther','스라크',123,'벌레',4,5,3,{r:'U',kw:['charge']}),
  // 전기 — 번개 연쇄
  P('pikachu','피카츄',25,'전기',2,2,2,{kw:['charge']}),
  P('raichu','라이츄',26,'전기',2,5,4,{from:'pikachu',r:'R',kw:['charge'],bc:[{k:'dmgRand',n:1}]}),
  P('magnemite','코일',81,'전기',2,1,4,{kw:['taunt']}),
  P('magneton_b','마티스의 레어코일',82,'전기',2,3,5,{from:'magnemite',r:'E',core:true,kw:['taunt'],tr:[{on:'enemyDeath',fx:[{k:'dmgRand',n:1}]}]}),
  P('voltorb','찌리리공',100,'전기',2,3,1,{dr:[{k:'aoe',n:1}]}),
  P('electrode','붐볼',101,'전기',2,5,3,{from:'voltorb',dr:[{k:'aoe',n:2}]}),
  P('electabuzz','에레브',125,'전기',4,4,4,{r:'U',bc:[{k:'dmgRand',n:2}]}),
  P('jolteon','쥬피썬더',135,'전기',2,6,4,{from:'eevee',r:'R',kw:['charge']}),
  P('zapdos','썬더',145,'전기',7,6,6,{r:'L',kw:['charge'],bc:[{k:'dmgRand',n:2},{k:'dmgRand',n:2}]}),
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
  P('jigglypuff','푸린',39,'페어리',2,2,2,{kw:['shield']}),
  P('clefairy','삐삐',35,'페어리',2,1,4,{bc:[{k:'healFace',n:3}]}),
  // 독 — 맹독
  P('ekans','아보',23,'독',2,2,2,{kw:['poison']}),
  P('arbok','아보크',24,'독',2,5,5,{from:'ekans',kw:['poison']}),
  P('zubat','주뱃',41,'독',1,1,2,{kw:['poison']}),
  P('golbat','골뱃',42,'독',2,4,4,{from:'zubat',kw:['poison','charge']}),
  P('grimer','질퍽이',88,'독',2,2,3),
  P('muk','질뻐기',89,'독',3,5,8,{from:'grimer',kw:['poison','taunt']}),
  P('koffing','또가스',109,'독',2,1,3,{dr:[{k:'aoe',n:1}]}),
  P('weezing_b','독수의 또도가스',110,'독',3,3,6,{from:'koffing',r:'E',core:true,tr:[{on:'allyDeath',fx:[{k:'aoe',n:1}]}]}),
  P('weezing','또도가스',110,'독',2,4,6,{from:'koffing',dr:[{k:'aoe',n:2}]}),
  P('nidoranm','니드런♂',32,'독',1,2,1),
  P('nidorino','니드리노',33,'독',2,4,5,{from:'nidoranm',kw:['rage']}),
  P('nidoking','니드킹',34,'땅',3,8,8,{from:'nidorino',r:'E',kw:['rage'],bc:[{k:'armor',n:3}]}),
  // 바위 · 땅 — 방어막
  P('geodude','꼬마돌',74,'바위',2,2,3,{bc:[{k:'armor',n:1}]}),
  P('graveler','데구리',75,'바위',2,5,6,{from:'geodude',bc:[{k:'armor',n:2}]}),
  P('golem','딱구리',76,'바위',4,8,10,{from:'graveler',kw:['taunt'],bc:[{k:'armor',n:3}]}),
  P('onix','롱스톤',95,'바위',4,3,7,{r:'U',kw:['taunt'],bc:[{k:'armor',n:2}]}),
  P('onix_b','웅의 롱스톤',95,'바위',4,2,7,{r:'E',core:true,kw:['taunt'],tr:[{on:'allyDamaged',fx:[{k:'armor',n:1}]}]}),
  P('rhydon','코뿌리',112,'땅',3,5,7,{from:'rhyhorn',r:'R',core:true,bc:[{k:'atkFromArmor'}]}),
  P('diglett','디그다',50,'땅',1,1,1,{kw:['charge']}),
  P('dugtrio','닥트리오',51,'땅',1,5,3,{from:'diglett',kw:['charge']}),
  P('rhyhorn','뿔카노',111,'땅',4,4,5,{kw:['rage']}),
  P('cubone','탕구리',104,'땅',2,2,3,{bc:[{k:'armor',n:1}]}),
  P('marowak','텅구리',105,'땅',2,5,5,{from:'cubone',kw:['shield']}),
  P('aerodactyl','프테라',142,'바위',5,5,4,{r:'R',kw:['charge']}),
  // 격투 — 근성
  P('machop','알통몬',66,'격투',2,2,3,{kw:['rage']}),
  P('machoke','근육몬',67,'격투',2,5,6,{from:'machop',kw:['rage']}),
  P('machamp','괴력몬',68,'격투',3,9,9,{from:'machoke',kw:['rage']}),
  P('mankey','망키',56,'격투',1,2,2,{kw:['rage']}),
  P('primeape_b','비주기의 성원숭',57,'격투',2,4,4,{from:'mankey',r:'E',core:true,kw:['rage'],tr:[{on:'selfDamaged',fx:[{k:'dmgRand',n:1}]}]}),
  P('hitmonlee','시라소몬',106,'격투',4,6,3,{r:'U',kw:['charge']}),
  P('hitmonchan','홍수몬',107,'격투',4,4,5,{r:'U',kw:['rage']}),
  // 에스퍼 — 예지
  P('abra','캐이시',63,'에스퍼',1,0,1,{bc:[{k:'draw',n:1}]}),
  P('kadabra','윤겔라',64,'에스퍼',3,4,4,{from:'abra',bc:[{k:'dmgRand',n:2}]}),
  P('alakazam','후딘',65,'에스퍼',3,6,5,{from:'kadabra',r:'E',bc:[{k:'draw',n:1}]}),
  P('alakazam_b','초련의 후딘',65,'에스퍼',4,5,6,{from:'kadabra',r:'E',core:true,tr:[{on:'draw',fx:[{k:'dmgRand',n:1}]}]}),
  P('mrmime','마임맨',122,'에스퍼',3,1,5,{r:'R',core:true,kw:['taunt'],tr:[{on:'turnEnd',handMax:3,fx:[{k:'draw',n:1}]}]}),
  P('mew','뮤',151,'에스퍼',5,5,5,{r:'L',kw:['shield'],bc:[{k:'draw',n:1}]}),
  P('mewtwo','뮤츠',150,'에스퍼',8,8,8,{r:'L',bc:[{k:'aoe',n:2}]}),
  // 고스트 — 저주
  P('gastly','고오스',92,'고스트',1,3,3,{bc:[{k:'selfDmg',n:2}]}),
  P('haunter','고우스트',93,'고스트',2,6,5,{from:'gastly',bc:[{k:'selfDmg',n:2}]}),
  P('gengar','팬텀',94,'고스트',3,9,8,{from:'haunter',r:'E',bc:[{k:'dmgRand',n:3}]}),
  P('gengar_b','국화의 팬텀',94,'고스트',4,6,6,{from:'haunter',r:'E',core:true,tr:[{on:'faceDamaged',fx:[{k:'dmgRand',n:2}]}]}),
  // 드래곤 — 대형
  P('dratini','미뇽',147,'드래곤',2,2,3),
  P('dragonair','신뇽',148,'드래곤',2,5,5,{from:'dratini',kw:['shield']}),
  P('dragonite','망나뇽',149,'드래곤',4,10,10,{from:'dragonair',r:'E',kw:['charge']}),
];
/* 포켓몬 외 카드: kind — move 기술 · item 아이템 · supporter 서포터(한 턴 1장) · tool 포켓몬의 도구 · stadium 경기장
   target — enemy-any(상대 포켓몬·트레이너) · enemy-unit(상대 포켓몬) · ally-any(내 포켓몬·트레이너) · ally-unit(내 포켓몬) */
const T=(kind,id,name,art,cost,r,o)=>Object.assign({id,name,art,cost,r,kind,type:null,target:null,fx:[]},o);
const TRAINERS=[
  // 기술
  T('move','quickattack','전광석화','💨',1,'C',{type:'노말',target:'enemy-any',fx:[{k:'dmg',n:1},{k:'draw',n:1}]}),
  T('move','hyperbeam','파괴광선','💥',7,'E',{type:'노말',target:'enemy-any',fx:[{k:'dmg',n:8}]}),
  T('move','ember','불꽃세례','🔥',1,'C',{type:'불꽃',target:'enemy-any',fx:[{k:'dmg',n:2}]}),
  T('move','flamethrower','화염방사','🔥',3,'U',{type:'불꽃',target:'enemy-any',fx:[{k:'dmg',n:4}]}),
  T('move','fireblast','불대문자','☄️',5,'R',{type:'불꽃',target:'enemy-any',fx:[{k:'dmg',n:6}]}),
  T('move','watergun','물대포','💧',2,'C',{type:'물',target:'enemy-any',fx:[{k:'dmg',n:2},{k:'freeze'}]}),
  T('move','icebeam','냉동빔','🧊',3,'U',{type:'얼음',target:'enemy-any',fx:[{k:'dmg',n:4},{k:'freeze'}]}),
  T('move','surf','파도타기','🏄',4,'R',{type:'물',fx:[{k:'aoe',n:2},{k:'healFace',n:3}]}),
  T('move','blizzard','눈보라','🌨️',6,'E',{type:'얼음',fx:[{k:'aoe',n:2},{k:'freezeAll'}]}),
  T('move','vinewhip','덩굴채찍','🌿',1,'C',{type:'풀',target:'enemy-any',fx:[{k:'dmg',n:2}]}),
  T('move','leechseed','씨뿌리기','🌱',2,'C',{type:'풀',target:'enemy-any',fx:[{k:'dmg',n:3},{k:'healFace',n:2}]}),
  T('move','growth','성장','🌳',2,'U',{fx:[{k:'ramp',n:1},{k:'draw',n:1}]}),
  T('move','solarbeam','솔라빔','☀️',4,'R',{type:'풀',target:'enemy-any',fx:[{k:'dmg',n:5}]}),
  T('move','thundershock','전기쇼크','⚡',2,'C',{type:'전기',target:'enemy-any',fx:[{k:'dmg',n:2}]}),
  T('move','thunderbolt','10만볼트','⚡',3,'U',{type:'전기',target:'enemy-any',fx:[{k:'dmg',n:4}]}),
  T('move','thunder','번개','🌩️',5,'E',{type:'전기',fx:[{k:'dmgRand',n:3},{k:'dmgRand',n:3},{k:'dmgRand',n:3}]}),
  T('move','irondefense','철벽','🛡️',3,'U',{fx:[{k:'armor',n:5},{k:'draw',n:1}]}),
  T('move','earthquake','지진','🌋',5,'E',{type:'땅',fx:[{k:'aoe',n:3}]}),
  T('move','crosschop','크로스촙','👊',2,'C',{type:'격투',target:'enemy-any',fx:[{k:'dmg',n:3}]}),
  T('move','bulkup','벌크업','💪',2,'U',{target:'ally-unit',fx:[{k:'buff',a:2,h:1,kw:'rage'}]}),
  T('move','sludgebomb','오물폭탄','🟣',4,'R',{type:'독',target:'enemy-unit',fx:[{k:'destroy'}]}),
  T('move','psychic','사이코키네시스','🔮',3,'U',{type:'에스퍼',target:'enemy-any',fx:[{k:'dmg',n:4}]}),
  T('move','shadowball','섀도볼','🌑',2,'U',{type:'고스트',target:'enemy-any',fx:[{k:'dmg',n:4},{k:'selfDmg',n:2}]}),
  T('move','curse','저주','🕯️',1,'C',{fx:[{k:'selfDmg',n:2},{k:'draw',n:2}]}),
  // 아이템
  T('item','potion','상처약','potion',1,'C',{target:'ally-any',fx:[{k:'heal',n:4}]}),
  T('item','superpotion','좋은상처약','super-potion',2,'U',{target:'ally-unit',fx:[{k:'fullheal'}]}),
  T('item','pokeball','몬스터볼','poke-ball',1,'C',{fx:[{k:'tutor',n:1}]}),
  T('item','greatball','슈퍼볼','great-ball',3,'U',{fx:[{k:'tutor',n:2}]}),
  T('item','rarecandy','이상한사탕','rare-candy',2,'R',{target:'ally-unit',fx:[{k:'buff',a:2,h:2}]}),
  T('item','revive','기력의조각','revive',2,'U',{fx:[{k:'revive'}]}),
  T('item','xattack','플러스파워','x-attack',1,'C',{target:'ally-unit',fx:[{k:'tmpAtk',n:3}]}),
  // 서포터 (한 턴에 1장)
  T('supporter','research','오박사의 연구','📘',3,'U',{fx:[{k:'draw',n:2}]}),
  T('supporter','nurse','간호순','🏥',3,'U',{fx:[{k:'healAll',n:3},{k:'healFace',n:3}]}),
  T('supporter','rocket','로켓단','🚀',2,'U',{fx:[{k:'discard',n:1},{k:'draw',n:1}]}),
  T('supporter','brock','웅','🪨',2,'R',{target:'ally-unit',fx:[{k:'buff',a:1,h:2,kw:'taunt'},{k:'armor',n:2}]}),
  T('supporter','misty','이슬','💠',3,'R',{fx:[{k:'draw',n:1},{k:'buffType',types:['물','얼음'],a:1,h:1}]}),
  T('supporter','surge','마티스','🎖️',3,'R',{type:'전기',fx:[{k:'dmgRand',n:2},{k:'dmgRand',n:2}]}),
  T('supporter','erika','민화','🌸',2,'R',{fx:[{k:'ramp',n:1},{k:'healAll',n:2}]}),
  T('supporter','koga','독수','🥷',2,'R',{target:'ally-unit',fx:[{k:'buff',a:0,h:0,kw:'poison'},{k:'draw',n:1}]}),
  T('supporter','sabrina','초련','🌀',3,'R',{fx:[{k:'draw',n:1},{k:'buffType',types:['에스퍼'],a:1,h:1}]}),
  T('supporter','blaine','강연','🧪',3,'R',{fx:[{k:'buffType',types:['불꽃'],a:1,h:1},{k:'face',n:2}]}),
  T('supporter','giovanni','비주기','🕴️',3,'R',{fx:[{k:'armor',n:3},{k:'buffAll',n:1}]}),
  // 포켓몬의 도구 (포켓몬마다 1개)
  T('tool','focussash','기합의띠','focus-sash',1,'U',{target:'ally-unit',fx:[{k:'attach'}],tool:'쓰러질 만큼 피해를 받으면 한 번만 체력 1로 버틴다'}),
  T('tool','leftovers','먹다남은음식','leftovers',1,'R',{target:'ally-unit',fx:[{k:'attach'}],tool:'내 턴이 시작될 때마다 체력 2 회복'}),
  T('tool','choiceband','구애머리띠','choice-band',2,'U',{target:'ally-unit',fx:[{k:'attach'}],tool:'공격력 +2'}),
  T('tool','rockyhelmet','울퉁불퉁멧','rocky-helmet',2,'R',{target:'ally-unit',fx:[{k:'attach'}],tool:'이 포켓몬을 공격한 포켓몬에게 피해 2'}),
  // 경기장 (양쪽 모두에게 적용, 새 경기장이 나오면 바뀜)
  T('stadium','powerplant','무인발전소','🏭',2,'R',{fx:[{k:'stadium'}],types:['전기'],stadium:'모든 전기 포켓몬의 공격력 +1'}),
  T('stadium','garden','무지개시티 정원','🌷',2,'R',{fx:[{k:'stadium'}],types:['풀','벌레'],stadium:'턴이 시작될 때 그 턴 플레이어의 풀·벌레 포켓몬 체력 2 회복'}),
  T('stadium','pewter','회색시티 체육관','🏔️',2,'R',{fx:[{k:'stadium'}],types:['바위','땅'],stadium:'모든 바위·땅 포켓몬의 체력 +2'}),
  T('stadium','tower','포켓몬타워','🕯️',2,'R',{fx:[{k:'stadium'}],types:['고스트'],stadium:'모든 고스트 포켓몬의 공격력 +1'}),
  // 핵심 카드 — 아이템 · 도구
  T('item','firestone','불꽃의돌','fire-stone',1,'R',{core:true,target:'ally-unit',only:['불꽃'],fx:[{k:'buff',a:3,h:1,kw:'charge'}]}),
  T('item','waterstone','물의돌','water-stone',1,'R',{core:true,target:'enemy-unit',fx:[{k:'freeze'},{k:'draw',n:1}]}),
  T('item','leafstone','리프의돌','leaf-stone',3,'R',{core:true,target:'ally-unit',only:['풀','벌레'],fx:[{k:'ramp',n:1},{k:'buff',a:1,h:1}]}),
  T('item','thunderstone','천둥의돌','thunder-stone',2,'R',{core:true,type:'전기',fx:[{k:'dmgRand',n:1},{k:'dmgRand',n:1},{k:'dmgRand',n:1}]}),
  T('tool','muscleband','힘의머리띠','muscle-band',1,'R',{core:true,target:'ally-unit',fx:[{k:'attach'}],tool:'공격력 +1, 근성을 얻는다'}),
  T('tool','toxicorb','맹독구슬','toxic-orb',2,'R',{core:true,target:'ally-unit',fx:[{k:'attach'}],tool:'맹독을 얻는다'}),
  T('tool','spelltag','저주의부적','spell-tag',1,'R',{core:true,target:'ally-unit',fx:[{k:'attach'}],tool:'이 포켓몬이 쓰러지면 상대 트레이너에게 피해 4'}),
  T('tool','dragonfang','용의이빨','dragon-fang',2,'R',{core:true,target:'ally-unit',fx:[{k:'attach'}],tool:'드래곤 포켓몬은 +2/+2, 다른 포켓몬은 +1/+1'}),
  // 대전 전용
  T('item','coin','동전','🪙',0,'C',{fx:[{k:'coin'}],token:true}),
];
const CARDS={};[...POKEMON,...TRAINERS].forEach(c=>CARDS[c.id]=c);
const stageOf=c=>c.from?stageOf(CARDS[c.from])+1:0;
POKEMON.forEach(c=>{if(!c.r)c.r=['C','U','R'][stageOf(c)];c.stage=stageOf(c);});
const COLLECTIBLE=[...POKEMON,...TRAINERS].filter(c=>!c.token);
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
};
const STATUS_HELP={
  freeze:['얼음','얼어붙은 포켓몬은 주인의 다음 턴에 공격할 수 없어요.'],
  armor:['방어막','트레이너가 받는 피해를 방어막이 먼저 막아 줘요.'],
  ramp:['마나 성장','최대 마나가 늘어나요. 늘어난 칸은 다음 턴부터 채워져요.'],
};

/* 카드 설명은 데이터에서 만든다 → 설명과 실제 효과가 어긋나지 않음 */
function effText(e,type){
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
    case 'buffType':return `내 ${e.types.join('·')} 포켓몬 모두 +${e.a}/+${e.h}`;
    case 'tmpAtk':return `이번 턴 동안 공격력 +${e.n}`;
    case 'tutor':return `덱에서 포켓몬 카드 ${e.n}장을 손으로`;
    case 'revive':return '이번 대전에서 쓰러진 내 포켓몬 1장을 손으로 되돌림';
    case 'discard':return `상대 손패를 무작위로 ${e.n}장 버림`;
    case 'coin':return '이번 턴에만 마나 +1';
    case 'armor':return `내 트레이너 방어막 +${e.n}`;
    case 'ramp':return `최대 마나 +${e.n}`;
    case 'freeze':return '얼림';
    case 'freezeRand':return `무작위 상대 포켓몬 ${e.n}마리를 얼림`;
    case 'freezeAll':return '상대 포켓몬 모두 얼림';
    case 'summon':return `${CARDS[e.id].name} ${e.n}마리 불러내기`;
    case 'selfDmg':return `내 트레이너에게 피해 ${e.n}`;
    case 'destroy':return '쓰러뜨림';
    case 'buffSelf':return `이 포켓몬 +${e.a}/+${e.h}`;
    case 'atkFromArmor':return '내 방어막 수치만큼 이 포켓몬 공격력 +';
    case 'transformRand':return '무작위 상대 포켓몬으로 변신 (공격·체력·능력 복사)';
  }
  return '';
}
const TR_TEXT={allySummon:t=>`내 ${t.type?t.type+' ':''}포켓몬을 낼 때마다`,playTrainer:()=>'내가 기술 카드를 쓸 때마다',enemyFrozen:()=>'상대 포켓몬이 얼 때마다',
  ramp:()=>'내 최대 마나가 늘어날 때마다',enemyDeath:()=>'상대 포켓몬이 쓰러질 때마다',allyDeath:()=>'내 다른 포켓몬이 쓰러질 때마다',allyDamaged:()=>'내 포켓몬이 피해를 받을 때마다',
  selfDamaged:()=>'피해를 받고 살아남을 때마다',faceDamaged:()=>'내 트레이너가 피해를 받을 때마다',draw:()=>'내가 카드를 뽑을 때마다',healed:()=>'내 쪽이 체력을 회복할 때마다',
  turnEnd:t=>`내 턴이 끝날 때${t.handMax?` 손패가 ${t.handMax}장 이하면`:''}`};
const trText=t=>TR_TEXT[t.on](t)+': '+t.fx.map(e=>effText(e)).join(', ');
const TARGET_TEXT={'enemy-any':'상대 포켓몬이나 트레이너 하나에게','enemy-unit':'상대 포켓몬 하나를','ally-any':'내 포켓몬이나 트레이너 하나의','ally-unit':'내 포켓몬 하나에게'};
function cardText(c){
  if(c.kind==='pokemon'){
    const out=[];
    if(c.from)out.push(`진화: 내 ${CARDS[c.from].name} 위에 낸다`);
    for(const k of c.kw)out.push(KW[k][0]);
    if(c.bc)out.push('등장: '+c.bc.map(e=>effText(e)).join(', '));
    if(c.dr)out.push('기절 시: '+c.dr.map(e=>effText(e)).join(', '));
    if(c.tr)for(const t of c.tr)out.push(trText(t));
    return out.join(' · ');
  }
  if(c.kind==='tool')return '내 포켓몬 하나에게 붙인다: '+c.tool;
  if(c.kind==='stadium')return c.stadium;
  const pre=c.target?(c.only?TARGET_TEXT[c.target].replace('내 포켓몬',`내 ${c.only.join('·')} 포켓몬`):TARGET_TEXT[c.target])+' ':'';
  const typed=e=>['dmg','aoe','dmgRand'].includes(e.k)?c.type:null;
  // 같은 효과가 이어지면 "(2번)"처럼 묶는다
  const parts=[];
  for(const e of c.fx){const s=effText(e,typed(e));const last=parts[parts.length-1];if(last&&last.s===s)last.n++;else parts.push({s,n:1});}
  return pre+parts.map(p=>p.s+(p.n>1?` (${p.n}번)`:'')).join(', ');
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
  water:{name:'물 덱',concept:'water',lead:'squirtle',note:'빙결·회복 — 얼리고 버티기 (전기 대비 땅 카드 포함)',
    list:D('squirtle',2,'wartortle',2,'blastoise',1,'shellder',2,'cloyster',1,'seel',2,'dewgong',1,'psyduck',2,'magikarp',1,'gyarados',1,'cubone',2,'watergun',2,'icebeam',2,'surf',1,'potion',2,'pokeball',2,'research',1,'misty',1,'focussash',1,'superpotion',1)},
  grass:{name:'풀 덱',concept:'grass',lead:'bulbasaur',note:'성장 — 마나를 늘려 크게 밀기 (불꽃 대비 물 카드 포함)',
    list:D('bulbasaur',2,'ivysaur',2,'venusaur',1,'oddish',2,'bellsprout',2,'tangela',2,'exeggutor',1,'squirtle',2,'wartortle',1,'vinewhip',2,'leechseed',2,'growth',2,'solarbeam',1,'watergun',1,'potion',2,'pokeball',2,'research',1,'erika',1,'leftovers',1)},
};
/* 기본 카드 세트: 처음부터 모두 받는 일반 카드 (하스스톤의 기본 카드처럼). 타입별 대비 카드를 고르게 */
const BASIC_SET=['rattata','pidgey','eevee','meowth','clefairy','pikachu','magnemite','voltorb','bulbasaur','oddish','bellsprout','squirtle','shellder','seel',
  'charmander','growlithe','ponyta','vulpix','machop','mankey','geodude','diglett','cubone','ekans','zubat','koffing','gastly','abra','caterpie','dratini',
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
  {id:'blue',name:'그린',title:'라이벌 · 챔피언',type:'드래곤',concept:'dragon',ace:'dragonite',smart:2,
    hard:D('dratini',2,'dragonair',2,'dragonite',1,'gastly',2,'haunter',2,'gengar_b',1,'gengar',1,'abra',2,'kadabra',1,'alakazam_b',1,'pidgey',2,'pidgeotto',1,'pidgeot',1,'mewtwo',1,'snorlax',1,'aerodactyl',1,'ditto',1,'research',1,'dragonfang',2,'rarecandy',1,'focussash',1,'shadowball',1,'hyperbeam',1),
    list:D('dratini',2,'dragonair',2,'dragonite',1,'gastly',2,'haunter',2,'gengar',1,'abra',2,'kadabra',1,'alakazam',1,'pidgey',2,'pidgeotto',1,'pidgeot',1,'mewtwo',1,'snorlax',1,'aerodactyl',1,'research',1,'rocket',1,'rarecandy',2,'focussash',1,'shadowball',1,'hyperbeam',1,'curse',1,'tower',1)},
];

/* ---------- 컨셉별 자동 덱 짜기 ----------
   avail(id): 쓸 수 있는 장수. base: 이미 넣어 둔 카드. 컨셉 카드 + 중립 카드로, 컨셉에 맞는 마나 곡선을 따라 채운다. */
const CURVES={ // 코스트 0~7+ 장수 (합 30)
  fire:[0,6,9,7,5,2,1,0], elec:[0,4,8,7,5,3,2,1], fight:[0,5,8,7,5,3,2,0], poison:[0,4,8,7,5,3,2,1], bug:[0,5,8,7,5,3,1,1], ghost:[0,5,7,7,5,3,2,1],
  water:[0,3,7,6,6,4,2,2], rock:[0,3,7,6,6,4,2,2], psychic:[0,3,7,7,5,4,2,2], grass:[0,3,7,5,5,4,3,3], dragon:[0,2,6,6,6,4,3,3], neutral:[0,4,8,7,5,3,2,1],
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
  const stadiumOk=c=>c.kind!=='stadium'||(cardConcept(c)===concept&&kindCount('stadium')<1);
  const limitOk=c=>stadiumOk(c)&&(c.kind!=='supporter'||kindCount('supporter')<4)&&(c.kind!=='tool'||kindCount('tool')<2)&&(c.id!=='coin');
  const score=c=>(cardConcept(c)===concept?20:cardConcept(c)==='neutral'?5:0)+RORDER.indexOf(c.r)*3+(c.core?10:0)+(c.kind==='pokemon'?2:0)+(c.tr?3:0);
  const curveOk=(c,slack)=>used[Math.min(7,effCost(c))]<curve[Math.min(7,effCost(c))]+slack;
  const pTarget=POKEMON_TARGET[concept]||POKEMON_TARGET.default;
  // 1) 진화 라인째로 포켓몬 채우기
  const lineOf=root=>{const out=[root];let cur=[root];while(cur.length){const nxt=POKEMON.filter(x=>cur.some(c=>x.from===c.id));out.push(...nxt);cur=nxt;}return out;};
  const lineScore=root=>{const l=lineOf(root).filter(c=>avail(c.id)>0);return Math.max(...l.map(score))+l.length;};
  const roots=COLLECTIBLE.filter(c=>c.kind==='pokemon'&&!c.from&&fits(c)&&room(c.id)>0).sort((a,b)=>lineScore(b)-lineScore(a));
  for(const r of roots){
    if(kindCount('pokemon')>=pTarget||list.length>=30)break;
    const line=lineOf(r).filter(c=>fits(c));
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
  for(const slack of [0,1,3])for(const c of rest){while(room(c.id)>0&&list.length<30&&limitOk(c)&&curveOk(c,slack))add(c.id);}
  // 3) 그래도 모자라면 아무 카드나 (진화체는 진화 전이 있을 때만)
  const any=COLLECTIBLE.filter(c=>limitOk(c)&&(!c.from||cnt[c.from])).sort((a,b)=>score(b)-score(a));
  for(const c of any){while(room(c.id)>0&&list.length<30&&limitOk(c))add(c.id);if(list.length>=30)break;}
  return list;
}
/* 난이도: ★1 쉬움 · ★2 보통 · ★3 어려움(관장 덱 강화) · ★4 마스터(강화 + 방어막 5, 카드 1장 더) */
const LEVELS=[
  {n:'쉬움',smart:0,bonus:{hp:-10},desc:'관장이 기본 덱에 체력 20으로 시작하고, 가끔 실수해요.'},
  {n:'보통',smart:1,desc:'관장이 기본 덱으로 제대로 싸워요.'},
  {n:'어려움',smart:2,hard:true,desc:'관장 덱에 핵심 카드가 들어가고, 교환을 잘 따져요.'},
  {n:'마스터',smart:2,hard:true,bonus:{armor:5,cards:1},desc:'어려움 + 관장이 방어막 5와 카드 1장을 더 갖고 시작해요.'},
];
// ★3 이상 관장 덱: 그 관장 컨셉으로 모든 카드를 써서 자동으로 짠다 (그린은 직접 짠 덱)
GYMS.forEach(g=>{if(!g.hard)g.hard=buildDeck(g.concept,id=>CARDS[id].token?0:maxCopies(id));});
function gymDeck(gym,level){return LEVELS[level-1].hard?gym.hard:gym.list;}

/* ============================================================
   게임 엔진 (상태 G만 바꾼다)
   ============================================================ */
const MAX_HAND=10,MAX_BOARD=5,MAX_MANA=10,START_HP=30;
let G=null,UID=0;
const foe=s=>s==='me'?'ai':'me';
const typeOf=u=>CARDS[u.id].type;
function stadiumAtk(u){if(!G.stadium)return 0;const t=typeOf(u);if(G.stadium==='powerplant'&&t==='전기')return 1;if(G.stadium==='tower'&&t==='고스트')return 1;return 0;}
const TOOL_KW={muscleband:'rage',toxicorb:'poison'};
function toolBonus(u){
  if(u.tool==='choiceband')return{a:2,h:0};
  if(u.tool==='muscleband')return{a:1,h:0};
  if(u.tool==='dragonfang')return typeOf(u)==='드래곤'?{a:2,h:2}:{a:1,h:1};
  return{a:0,h:0};
}
const atkOf=u=>Math.max(0,CARDS[u.id].atk+u.atkB+u.tmp+toolBonus(u).a+stadiumAtk(u));
const maxHpOf=u=>CARDS[u.id].hp+u.hpB+toolBonus(u).h+(G.stadium==='pewter'&&['바위','땅'].includes(typeOf(u))?2:0);
const hpOf=u=>maxHpOf(u)-u.dmg;
const has=(u,k)=>CARDS[u.id].kw.includes(k)||u.kwX.includes(k)||TOOL_KW[u.tool]===k;
const canAttack=u=>u.attacks>0&&!u.sick&&!u.iced&&atkOf(u)>0&&hpOf(u)>0;
const findUnit=uid=>{for(const s of ['me','ai']){const u=G[s].board.find(x=>x.uid===uid);if(u)return{u,side:s};}return null;};
const parseT=t=>{const [k,v]=t.split(':');return k==='face'?{face:v}:{uid:+v};};
const who=s=>s==='me'?'나':G[s].name;
function log(text,w){if(G.quiet)return;G.log.push({text,who:w});if(G.log.length>100)G.log.shift();}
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
        if(ev==='selfDamaged'&&subject!==u)continue;
        if((ev==='allySummon'||ev==='allyDeath')&&subject===u)continue;
        if(t.kinds&&!(subject&&t.kinds.includes(subject.kind)))continue;
        if(t.type&&subject&&subject.uid&&typeOf(subject)!==t.type)continue;
        if(t.handMax!=null&&G[side].hand.length>t.handMax)continue;
        fx('u:'+u.uid,c.name.replace(/^.+의 /,'')+'!','info');
        runEffects(t.fx,side,null,u,c.type);
      }
    }
  }finally{G.depth--;}
}
function endTurn(side){emit(side,'turnEnd');cleanup();}
/* myList: 내 덱, gym: {name,title,list,smart}, o: {meSmart, quiet} */
function newGame(myList,gym,o={}){
  UID=0;
  const mk=(name,list)=>({name,hp:START_HP,armor:0,mana:0,maxMana:0,deck:shuffle([...list]),hand:[],board:[],grave:[],fatigue:0,supporterUsed:false,played:[],stats:{evolve:0,kills:0,faceDmg:0}});
  G={me:mk('나',myList),ai:mk(gym.name,gym.list),gym,smart:{me:o.meSmart??2,ai:gym.smart??1},quiet:!!o.quiet,
    turn:null,turnNo:0,over:null,log:[],fx:[],sel:null,pending:null,busy:false,stadium:null,rewarded:false};
  const first=o.first||(Math.random()<.5?'me':'ai'),second=foe(first);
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
  if(o.aiBonus){G.ai.armor+=o.aiBonus.armor||0;G.ai.hp+=o.aiBonus.hp||0;for(let i=0;i<(o.aiBonus.cards||0);i++)draw('ai',true);}
  log(first==='me'?'내가 먼저 시작해요.':`${gym.name} 관장이 먼저 시작해요. 나는 카드 1장과 동전을 더 받았어요.`,'turn');
  return first;
}
function draw(side,quiet){
  const p=G[side];
  if(!p.deck.length){p.fatigue++;hurtFace(side,p.fatigue);log(`${side==='me'?'내':p.name} 덱이 비었다! 탈진 피해 ${p.fatigue}`,side);return;}
  const id=p.deck.pop();
  if(p.hand.length>=MAX_HAND){log(`손패가 가득 차서 ${CARDS[id].name} 카드가 버려졌다.`,side);if(side==='me')fx('face:me','손패 가득!','info');return;}
  p.hand.push({uid:++UID,id});
  if(!quiet&&side==='me')log(`${CARDS[id].name} 카드를 뽑았다.`,'me');
  if(!quiet)emit(side,'draw');
}
function startTurn(side){
  const p=G[side];G.turn=side;G.turnNo++;G.sel=null;G.pending=null;
  for(const s of ['me','ai'])for(const u of G[s].board)u.tmp=0;
  p.maxMana=Math.min(MAX_MANA,p.maxMana+1);p.mana=p.maxMana;p.supporterUsed=false;p.exchanged=false;
  log(side==='me'?'── 내 턴 ──':`── ${p.name} 관장의 턴 ──`,'turn');
  for(const u of p.board){
    u.sick=false;u.attacks=1;
    u.iced=u.frozen;u.frozen=false; // 얼어 있으면 이번 턴은 공격 불가, 다음 턴엔 풀림
    if(u.tool==='leftovers')healUnit(u,2);
    if(G.stadium==='garden'&&['풀','벌레'].includes(typeOf(u)))healUnit(u,2);
  }
  draw(side);
  cleanup();
}
function makeUnit(id){const c=CARDS[id];return{uid:++UID,id,atkB:0,hpB:0,tmp:0,dmg:0,kwX:[],tool:null,shield:c.kw.includes('shield'),sick:!c.kw.includes('charge'),attacks:1,frozen:false,iced:false};}
function summon(side,id){const p=G[side];if(p.board.length>=MAX_BOARD)return null;const u=makeUnit(id);p.board.push(u);emit(side,'allySummon',u);return u;}
function freeze(u,by){if(hpOf(u)<=0)return;u.frozen=true;fx('u:'+u.uid,'얼음!','info');if(by&&sideOf(u)!==by)emit(by,'enemyFrozen',u);}

function hurtUnit(u,n,type){
  if(n<=0||hpOf(u)<=0)return 0;
  if(u.shield){u.shield=false;fx('u:'+u.uid,'튼튼함!','info');return 0;}
  const m=type?typeMod(type,typeOf(u)):0;
  let d=Math.max(1,n+m);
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
function healFace(side,n){const p=G[side],b=p.hp;p.hp=Math.min(START_HP,p.hp+n);if(p.hp>b){fx('face:'+side,'+'+(p.hp-b),'heal');emit(side,'healed');}}
function healUnit(u,n){const b=u.dmg;u.dmg=Math.max(0,u.dmg-n);if(b>u.dmg){fx('u:'+u.uid,'+'+(b-u.dmg),'heal');const own=sideOf(u);if(own)emit(own,'healed',u);}}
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
    switch(e.k){
      case 'dmg':{const t=parseT(target);if(t.face)hurtFace(t.face,e.n);else{const u=tUnit();if(u)hurtUnit(u,e.n,type);}break;}
      case 'dmgRand':{const pool=alive(op.board);if(pool.length){const u=pick(pool);hurtUnit(u,e.n,type);log(`→ ${CARDS[u.id].name}에게 피해`,side);}break;}
      case 'face':hurtFace(foe(side),e.n);break;
      case 'aoe':for(const u of [...op.board])hurtUnit(u,e.n,type);break;
      case 'heal':{const t=parseT(target);if(t.face)healFace(t.face,e.n);else{const u=tUnit();if(u)healUnit(u,e.n);}break;}
      case 'fullheal':{const u=tUnit();if(u)healUnit(u,u.dmg);break;}
      case 'healAll':for(const u of me.board)healUnit(u,e.n);break;
      case 'healFace':healFace(side,e.n);break;
      case 'draw':for(let i=0;i<e.n;i++)draw(side);break;
      case 'buff':{const u=tUnit();if(u){u.atkB+=e.a;u.hpB+=e.h;if(e.kw&&!has(u,e.kw))u.kwX.push(e.kw);if(e.kw==='charge')u.sick=false;fx('u:'+u.uid,e.a||e.h?`+${e.a}/+${e.h}`:KW[e.kw][0],'heal');}break;}
      case 'buffAll':for(const u of me.board)if(e.h||!src||u.uid!==src.uid){u.atkB+=e.n;u.hpB+=e.h||0;fx('u:'+u.uid,e.h?`+${e.n}/+${e.h}`:'+'+e.n,'heal');}break;
      case 'buffSelf':if(src&&hpOf(src)>0){src.atkB+=e.a;src.hpB+=e.h;fx('u:'+src.uid,`+${e.a}/+${e.h}`,'heal');}break;
      case 'atkFromArmor':if(src&&me.armor){src.atkB+=me.armor;fx('u:'+src.uid,'+'+me.armor,'heal');}break;
      case 'transformRand':{const pool=alive(op.board);if(src&&pool.length){const t=pick(pool);Object.assign(src,{id:t.id,atkB:t.atkB,hpB:t.hpB,dmg:0,kwX:[...t.kwX],shield:CARDS[t.id].kw.includes('shield')});fx('u:'+src.uid,'변신!','info');log(`메타몽이 ${J.ro(CARDS[t.id].name)} 변신했다!`,side);}break;}
      case 'buffType':for(const u of me.board)if(e.types.includes(typeOf(u))){u.atkB+=e.a;u.hpB+=e.h;fx('u:'+u.uid,`+${e.a}/+${e.h}`,'heal');}break;
      case 'tmpAtk':{const u=tUnit();if(u){u.tmp+=e.n;fx('u:'+u.uid,'+'+e.n,'heal');}break;}
      case 'tutor':tutor(side,e.n);break;
      case 'revive':{const ids=me.grave.filter(id=>CARDS[id].kind==='pokemon');if(!ids.length)break;const id=pick(ids);me.grave.splice(me.grave.indexOf(id),1);
        if(me.hand.length<MAX_HAND){me.hand.push({uid:++UID,id});log(`${CARDS[id].name} 카드가 손으로 돌아왔다.`,side);}break;}
      case 'discard':for(let i=0;i<e.n&&op.hand.length;i++){const k=Math.floor(Math.random()*op.hand.length);const [h]=op.hand.splice(k,1);log(`${side==='me'?'상대':'내'} 손패의 ${CARDS[h.id].name} 카드가 버려졌다.`,side);fx('face:'+foe(side),'손패 -1','info');}break;
      case 'coin':me.mana+=1;break;
      case 'armor':me.armor+=e.n;fx('face:'+side,`방어막 +${e.n}`,'heal');break;
      case 'ramp':if(me.maxMana<MAX_MANA){me.maxMana=Math.min(MAX_MANA,me.maxMana+e.n);fx('face:'+side,`최대 마나 +${e.n}`,'heal');emit(side,'ramp');}break;
      case 'freeze':{const u=tUnit();if(u)freeze(u,side);break;}
      case 'freezeRand':{const pool=alive(op.board);shuffle(pool).slice(0,e.n).forEach(u=>freeze(u,side));break;}
      case 'freezeAll':alive(op.board).forEach(u=>freeze(u,side));break;
      case 'summon':for(let i=0;i<e.n;i++)summon(side,e.id);break;
      case 'selfDmg':hurtFace(side,e.n);break;
      case 'destroy':{const u=tUnit();if(u&&hpOf(u)>0){u.dmg=maxHpOf(u);fx('u:'+u.uid,'쓰러짐!','info');}break;}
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
        if(CARDS[u.id].dr)runEffects(CARDS[u.id].dr,side,null,u,typeOf(u));
        if(u.tool==='spelltag'){hurtFace(foe(side),4);fx('face:'+foe(side),'저주의부적!','info');}
        emit(side,'allyDeath',u);emit(foe(side),'enemyDeath',u);
      }
    }
    if(!any)break;
  }
  if(!G.over){const a=G.me.hp<=0,b=G.ai.hp<=0;if(a&&b)G.over='draw';else if(b)G.over='win';else if(a)G.over='lose';}
}
/* 카드를 낼 수 있는지와, 대상이 필요하면 고를 수 있는 대상 목록 */
function playCheck(side,i){
  const p=G[side],h=p.hand[i];if(!h)return{ok:false,why:'카드가 없어요.'};
  const c=CARDS[h.id],op=G[foe(side)];
  if(G.turn!==side)return{ok:false,why:'내 턴이 아니에요.'};
  if(c.kind==='pokemon'&&c.from){
    const bases=p.board.filter(u=>u.id===c.from);
    if(!bases.length)return{ok:false,why:`필드에 진화시킬 ${J.i(CARDS[c.from].name)} 없어요.`,exchange:true};
    if(c.cost>p.mana)return{ok:false,why:`마나가 ${c.cost-p.mana} 부족해요.`};
    return{ok:true,targets:bases.map(u=>'u:'+u.uid),evo:true};
  }
  if(c.cost>p.mana)return{ok:false,why:`마나가 ${c.cost-p.mana} 부족해요.`};
  if(c.kind==='pokemon'){
    if(p.board.length>=MAX_BOARD)return{ok:false,why:`필드에는 포켓몬을 ${MAX_BOARD}마리까지만 둘 수 있어요.`};
    return{ok:true,targets:null};
  }
  if(c.kind==='supporter'&&p.supporterUsed)return{ok:false,why:'서포터는 한 턴에 1장만 쓸 수 있어요.'};
  if(c.kind==='stadium'&&G.stadium===c.id)return{ok:false,why:'이미 같은 경기장이 나와 있어요.'};
  if(c.fx.some(e=>e.k==='revive')&&!p.grave.some(id=>CARDS[id].kind==='pokemon'))return{ok:false,why:'아직 쓰러진 내 포켓몬이 없어요.'};
  if(c.fx.some(e=>e.k==='tutor')&&!p.deck.some(id=>CARDS[id].kind==='pokemon'))return{ok:false,why:'덱에 포켓몬 카드가 없어요.'};
  let targets=null;
  if(c.target==='enemy-any')targets=[...op.board.map(u=>'u:'+u.uid),'face:'+foe(side)];
  if(c.target==='enemy-unit'){targets=op.board.map(u=>'u:'+u.uid);if(!targets.length)return{ok:false,why:'상대 필드에 포켓몬이 없어요.'};}
  if(c.target==='ally-any')targets=[...p.board.map(u=>'u:'+u.uid),'face:'+side];
  if(c.target==='ally-unit'){
    const pool=p.board.filter(u=>(c.kind!=='tool'||!u.tool)&&(!c.only||c.only.includes(typeOf(u))));
    targets=pool.map(u=>'u:'+u.uid);
    if(!targets.length)return{ok:false,why:c.kind==='tool'?'도구를 붙일 수 있는 내 포켓몬이 없어요. (포켓몬마다 1개)':c.only?`효과를 줄 내 ${c.only.join('·')} 포켓몬이 없어요.`:'효과를 줄 내 포켓몬이 없어요.'};
  }
  const warn=(c.fx.some(e=>['aoe','dmgRand','freezeAll','freezeRand'].includes(e.k))&&!op.board.length)?'상대 필드에 포켓몬이 없어서 그 효과는 헛돌아요.':null;
  return{ok:true,targets,warn};
}
function playCard(side,i,target){
  const chk=playCheck(side,i);if(!chk.ok)return false;
  if(chk.targets&&!chk.targets.includes(target))return false;
  const p=G[side],h=p.hand[i],c=CARDS[h.id];
  p.mana-=c.cost;p.hand.splice(i,1);p.played.push(c.id);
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
  p.deck.splice(Math.floor(Math.random()*(p.deck.length+1)),0,h.id);
  if(chk.base){p.deck.splice(p.deck.indexOf(chk.base),1);p.hand.push({uid:++UID,id:chk.base});}
  else draw(side,true);
  log(`${J.eun(who(side))} ${J.eul(CARDS[h.id].name)} 덱에 되돌리고 ${chk.base?J.eul(CARDS[chk.base].name)+' 가져왔다':'카드 1장을 뽑았다'}.`,side);
  fx('face:'+side,'교환','info');
  return true;
}
function attackTargets(side,uid){
  const f=findUnit(uid);if(!f||f.side!==side||!canAttack(f.u))return[];
  const op=G[foe(side)],taunts=op.board.filter(u=>has(u,'taunt'));
  if(taunts.length)return taunts.map(u=>'u:'+u.uid);
  return[...op.board.map(u=>'u:'+u.uid),'face:'+foe(side)];
}
function attack(side,uid,target){
  if(!attackTargets(side,uid).includes(target))return false;
  const a=findUnit(uid).u;a.attacks--;
  const t=parseT(target),an=(side==='me'?'내 ':'상대 ')+CARDS[a.id].name;
  if(t.face){const n=atkOf(a)+(typeOf(a)==='불꽃'?1:0);hurtFace(t.face,n);log(`${J.i(an)} 트레이너를 공격! 피해 ${n}`,side);}
  else{
    const d=findUnit(t.uid).u,aAtk=atkOf(a),dAtk=atkOf(d);
    const dealt=hurtUnit(d,aAtk,typeOf(a));
    const back=dAtk>0?hurtUnit(a,dAtk,null):0;
    if(dealt>0&&has(a,'poison')&&hpOf(d)>0){d.dmg=maxHpOf(d);fx('u:'+d.uid,'맹독!','info');}
    if(back>0&&has(d,'poison')&&hpOf(a)>0){a.dmg=maxHpOf(a);fx('u:'+a.uid,'맹독!','info');}
    if(dealt>0&&has(a,'chill'))freeze(d,side);
    if(back>0&&has(d,'chill'))freeze(a,foe(side));
    if(d.tool==='rockyhelmet'&&hpOf(a)>0){hurtUnit(a,2,null);fx('u:'+a.uid,'울퉁불퉁멧!','info');}
    log(`${J.i(an)} ${J.eul(CARDS[d.id].name)} 공격! 피해 ${dealt}${back?`, 반격 ${back}`:''}`,side);
  }
  cleanup();return true;
}
const previewMod=(aUid,dUid)=>{const a=findUnit(aUid),d=findUnit(dUid);return a&&d?typeMod(typeOf(a.u),typeOf(d.u)):0;};

/* ============================================================
   AI (양쪽 어디서나 쓸 수 있다: side = 'me' | 'ai')
   smart 0: 가끔 엉뚱하게 둠 · 1: 보통 · 2: 교환을 잘 따짐
   ============================================================ */
const val=u=>CARDS[u.id].cost+atkOf(u)+hpOf(u)/2;
const dmgTo=(n,type,u)=>u.shield?0:Math.max(1,n+(type?typeMod(type,typeOf(u)):0));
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
  if(ks[0]==='dmg'){
    const n=c.fx[0].n;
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
  if(smart===0&&Math.random()<.35)return pick(targets);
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
function aiNextAction(side){
  if(G.over)return null;
  const p=G[side];
  if(!p.exchanged&&p.mana>=EXCHANGE_COST){
    const i=p.hand.findIndex((h,k)=>{const c=CARDS[h.id];return c.from&&!p.hand.some(x=>x.id===c.from)&&exchangeCheck(side,k).base;});
    if(i>=0)return{type:'exchange',i};
  }
  const play=aiChoosePlay(side);
  if(play)return{type:'play',i:play.i,t:play.t};
  for(let n=0;n<MAX_BOARD+1;n++){
    const u=G[side].board.filter(canAttack).sort((a,b)=>atkOf(b)-atkOf(a))[0];if(!u)return null;
    const t=aiChooseAttack(side,u);if(t)return{type:'attack',uid:u.uid,t};
    u.attacks=0;
  }
  return null;
}
function doAction(side,a){return a.type==='play'?playCard(side,a.i,a.t):a.type==='exchange'?exchange(side,a.i):attack(side,a.uid,a.t);}

/* ---------- 시뮬레이션: 두 덱을 AI끼리 한 판 ---------- */
function simGame(listA,listB,o={}){
  newGame(listA,{name:'B',list:listB,smart:o.smartB??2},{meSmart:o.smartA??2,quiet:true,first:o.first,aiBonus:o.bonusB});
  let side=G.first;
  for(let turn=0;turn<80&&!G.over;turn++){
    startTurn(side);
    for(let k=0;k<40&&!G.over;k++){const a=aiNextAction(side);if(!a)break;if(!doAction(side,a))break;}
    if(!G.over)endTurn(side);
    G.fx=[];side=foe(side);
  }
  return{winner:G.over==='win'?'A':G.over==='lose'?'B':'draw',turns:G.turnNo,first:G.first==='me'?'A':'B',playedA:G.me.played,playedB:G.ai.played,hpA:G.me.hp,hpB:G.ai.hp};
}

root.PA={BASIC_SET,effCost,cardConcept,buildDeck,CURVES,LEVELS,gymDeck,endTurn,J,TYPE_COLOR,CHART,typeMod,CONCEPTS,conceptOf,POKEMON,TRAINERS,CARDS,COLLECTIBLE,KIND_NAME,KIND_COLOR,RARITY,RORDER,KW,STATUS_HELP,effText,cardText,maxCopies,D,STARTERS,GYMS,
  MAX_HAND,MAX_BOARD,MAX_MANA,START_HP,get G(){return G;},foe,typeOf,atkOf,maxHpOf,hpOf,has,canAttack,findUnit,parseT,
  newGame,draw,startTurn,playCheck,playCard,exchangeCheck,exchange,EXCHANGE_COST,attackTargets,attack,previewMod,aiChoosePlay,aiChooseAttack,aiNextAction,doAction,simGame};
})(typeof window!=='undefined'?window:globalThis);
