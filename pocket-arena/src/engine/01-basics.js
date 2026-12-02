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

