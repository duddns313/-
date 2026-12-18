/* ============================================================
   포커몬 2·3단계 콘텐츠 — 카드 강화·반짝이·리본, 동료 진화·추가 동료·전설, 기술머신·신비한 돌,
   도구(바우처), 보너스 쿠폰(건너뛰기 태그), 팩, 보스 추가, 출발 가방, 도전 단계, 해금 조건.
   data.js 다음에 붙는다 (PK_JOKERS 등에 더한다).

   동료 훅 (data.js 의 card/held/main/retrig/before/discard/end 에 더해):
     after(x,J)    실제로 낸 뒤 → {money, lvup, gone, dna, hiker, midas}
     tick(x,J)     실제로 낸 뒤 진화 카운트 +n · rtick(run,J) 라운드를 깨면 +n
     evo:{to, goal, what, on}  카운트(J.n, on:'v' 면 J.v)가 goal 이상이면 라운드 끝에 진화 (to 가 함수면 J 로 고름)
     mods(m,J)     규칙 숫자 바꾸기 (손패·내기·버리기·칸·이자…)
     blind(run,J,rnd) 블라인드 시작 → {joker:'C', n, tm:1}
     onSell / onReroll / onSkipPack / onLucky / onGlass / onBerry / onTM / onLeave(run,J) (상점 나갈 때)
     flag: four(4장 플러시·스트레이트) short(스트레이트 1칸 건너뛰기) splash(낸 카드 모두 점수) face(모두 진화 카드) noboss(관장 능력 막기)
     copy: 1 = 오른쪽 · 'left' = 맨 왼쪽
   x 에 더해진 것: dry, rnd(), m(규칙 숫자), times(이번 판 이 족보 낸 횟수), first(라운드 첫 손패)
   ============================================================ */

/* ---------- 카드 강화 (기술머신으로) · 반짝이 · 리본 ---------- */
const PK_ENH={
  bonus:{name:'보너스',icon:'➕',text:'점수를 낼 때 +30 칩'},
  mult:{name:'배수',icon:'✖',text:'점수를 낼 때 +4 배수'},
  glass:{name:'유리',icon:'💎',text:'점수를 낼 때 ×2 배수 · 1/4 확률로 깨져요'},
  steel:{name:'강철',icon:'🛡',text:'손에 남아 있으면 ×1.5 배수'},
  gold:{name:'황금',icon:'🪙',text:'손에 남긴 채 라운드가 끝나면 💰3'},
  lucky:{name:'행운',icon:'🍀',text:'점수를 낼 때 1/5 확률로 +20 배수 · 1/15 확률로 💰20'},
  wild:{name:'와일드',icon:'🌈',text:'모든 타입으로 쳐요'},
  stone:{name:'바위',icon:'🪨',text:'+50 칩 · 숫자와 타입이 없고 항상 점수를 내요'}};
const PK_ED={
  holo:{name:'홀로',text:'+50 칩',cost:2},
  anim:{name:'움직이는',text:'+10 배수',cost:3},
  rainbow:{name:'레인보우',text:'×1.5 배수',cost:5},
  gold:{name:'골드',text:'동료 칸을 차지하지 않아요',cost:5}};
const PK_RIB={
  red:{name:'빨간 리본',color:'#e5484d',text:'이 카드를 한 번 더 발동'},
  gold:{name:'금색 리본',color:'#e0a800',text:'점수를 낼 때 💰3'},
  blue:{name:'파란 리본',color:'#3b82d6',text:'손에 남긴 채 라운드가 끝나면 마지막에 낸 족보의 열매'},
  purple:{name:'보라 리본',color:'#8e4ec6',text:'버리면 기술머신 1개'}};

/* ---------- 동료: 진화와 추가 ---------- */
const pkCnt=s=>x=>x.scoring.filter(c=>pkIsS(c,s)).length;
const pkEvo=(to,goal,what,o)=>Object.assign({evo:Object.assign({to,goal,what},o||{})});
// 기존 동료에 진화 붙이기
[['charmander','charmeleon','f'],['squirtle','wartortle','w'],['bulbasaur','ivysaur','g'],['pikachu','raichu','e']].forEach(([a,b,s])=>{
  Object.assign(PK_JOKER[a],pkEvo(b,s==='e'?25:15,PK_SUITS[s].icon+' 카드 점수'),{tick:pkCnt(s)});});
Object.assign(PK_JOKER.diglett,pkEvo('dugtrio',5,'트리플 내기'),{tick:x=>x.has.has('three')?1:0});
Object.assign(PK_JOKER.ponyta,pkEvo('rapidash',5,'스트레이트 내기'),{tick:x=>x.has.has('straight')?1:0});
Object.assign(PK_JOKER.caterpie,pkEvo('metapod',4,'투페어 내기'),{tick:x=>x.has.has('two')?1:0});
Object.assign(PK_JOKER.geodude,pkEvo('graveler',8,'원페어 내기'),{tick:x=>x.has.has('pair')?1:0});
Object.assign(PK_JOKER.zubat,pkEvo('golbat',8,'A 점수'),{tick:x=>x.scoring.filter(c=>c.r===14).length});
Object.assign(PK_JOKER.oddish,pkEvo('gloom',20,'짝수 카드 점수'),{tick:x=>x.scoring.filter(c=>c.r>0&&c.r<=10&&c.r%2===0).length});
Object.assign(PK_JOKER.weedle,pkEvo('kakuna',20,'홀수 카드 점수'),{tick:x=>x.scoring.filter(c=>c.r===14||(c.r>0&&c.r<=9&&c.r%2===1)).length});
Object.assign(PK_JOKER.vulpix,pkEvo('ninetales',20,'쌓인 배수',{on:'v',keepV:1}));
Object.assign(PK_JOKER.pidgey,pkEvo('pidgeotto',8,'원페어 내기'),{tick:x=>x.has.has('pair')?1:0});
Object.assign(PK_JOKER.psyduck,pkEvo('golduck',6,'버리기 0번일 때 내기'),{tick:x=>x.discLeft===0?1:0});
Object.assign(PK_JOKER.slowpoke,pkEvo('slowbro',6,'라운드 깨기'),{rtick:()=>1});
Object.assign(PK_JOKER.magnemite,pkEvo('magneton',20,'진화 카드 점수'),{tick:x=>x.scoring.filter(pkFace).length});
// 이브이: 라운드 5번을 깨면 가장 많이 점수 낸 타입으로 진화
Object.assign(PK_JOKER.eevee,{evo:{to:J=>{const t=J.t||{};const best=PK_SUIT_KEYS.reduce((a,s)=>(t[s]||0)>(t[a]||0)?s:a,'f');return{f:'flareon',w:'vaporeon',e:'jolteon',g:'espeon'}[best];},goal:5,what:'라운드 깨기 (가장 많이 점수 낸 타입으로)'},
  rtick:()=>1,after:(x,J)=>{J.t=J.t||{};x.scoring.forEach(c=>{if(c.r>0)PK_SUIT_KEYS.forEach(s=>{if(pkIsS(c,s))J.t[s]=(J.t[s]||0)+1;});});}});
const pkEeve=(id,dex,name,s)=>({id,dex,name,r:'R',cost:9,evoOnly:1,text:`3장 이하로 내면 ×2 배수 · ${PK_SUITS[s].icon} 카드가 점수를 낼 때마다 +3 배수`,
  card:c=>pkIsS(c,s)?{mult:3}:null,main:x=>x.played.length<=3?{x:2}:null});
const pkTX=(s,x)=>({card:c=>pkIsS(c,s)?{x}:null});
PK_JOKERS.push(
  // 진화형 (진화로만 얻음)
  {id:'charmeleon',dex:5,name:'리자드',r:'U',cost:7,evoOnly:1,text:'🔥 카드가 점수를 낼 때마다 +6 배수',...pkS('f',6),...pkEvo('charizard',30,'🔥 카드 점수'),tick:pkCnt('f')},
  {id:'charizard',dex:6,name:'리자몽',r:'R',cost:10,evoOnly:1,text:'🔥 카드가 점수를 낼 때마다 ×1.3 배수',...pkTX('f',1.3)},
  {id:'wartortle',dex:8,name:'어니부기',r:'U',cost:7,evoOnly:1,text:'💧 카드가 점수를 낼 때마다 +6 배수',...pkS('w',6),...pkEvo('blastoise',30,'💧 카드 점수'),tick:pkCnt('w')},
  {id:'blastoise',dex:9,name:'거북왕',r:'R',cost:10,evoOnly:1,text:'💧 카드가 점수를 낼 때마다 ×1.3 배수',...pkTX('w',1.3)},
  {id:'ivysaur',dex:2,name:'이상해풀',r:'U',cost:7,evoOnly:1,text:'🌿 카드가 점수를 낼 때마다 +6 배수',...pkS('g',6),...pkEvo('venusaur',30,'🌿 카드 점수'),tick:pkCnt('g')},
  {id:'venusaur',dex:3,name:'이상해꽃',r:'R',cost:10,evoOnly:1,text:'🌿 카드가 점수를 낼 때마다 ×1.3 배수',...pkTX('g',1.3)},
  {id:'raichu',dex:26,name:'라이츄',r:'R',cost:10,evoOnly:1,text:'⚡ 카드가 점수를 낼 때마다 ×1.3 배수',...pkTX('e',1.3)},
  pkEeve('flareon',136,'부스터','f'),pkEeve('vaporeon',134,'샤미드','w'),pkEeve('jolteon',135,'쥬피썬더','e'),pkEeve('espeon',196,'에브이','g'),
  {id:'metapod',dex:11,name:'단데기',r:'U',cost:6,evoOnly:1,text:'단단해지기! 투페어가 들어 있으면 +100 칩',...pkHas('two',{chips:100}),...pkEvo('butterfree',4,'투페어 내기'),tick:x=>x.has.has('two')?1:0},
  {id:'butterfree',dex:12,name:'버터플',r:'R',cost:9,evoOnly:1,text:'투페어가 들어 있으면 ×2.5 배수',...pkHas('two',{x:2.5})},
  {id:'graveler',dex:75,name:'데구리',r:'U',cost:6,evoOnly:1,text:'원페어가 들어 있으면 +100 칩',...pkHas('pair',{chips:100}),...pkEvo('golem',12,'원페어 내기'),tick:x=>x.has.has('pair')?1:0},
  {id:'golem',dex:76,name:'딱구리',r:'R',cost:9,evoOnly:1,text:'원페어가 들어 있으면 +150 칩 · +6 배수',...pkHas('pair',{chips:150,mult:6})},
  {id:'golbat',dex:42,name:'골뱃',r:'U',cost:7,evoOnly:1,text:'A가 점수를 낼 때마다 +30 칩 · +8 배수',card:c=>c.r===14?{chips:30,mult:8}:null,...pkEvo('crobat',12,'A 점수'),tick:x=>x.scoring.filter(c=>c.r===14).length},
  {id:'crobat',dex:169,name:'크로뱃',r:'R',cost:10,evoOnly:1,text:'A를 한 번 더 발동 · A마다 +30 칩 · +8 배수',card:c=>c.r===14?{chips:30,mult:8}:null,retrig:c=>c.r===14?1:0},
  {id:'gloom',dex:44,name:'냄새꼬',r:'U',cost:6,evoOnly:1,text:'짝수 카드가 점수를 낼 때마다 +6 배수',card:c=>c.r>0&&c.r<=10&&c.r%2===0?{mult:6}:null,...pkEvo('vileplume',30,'짝수 카드 점수'),tick:x=>x.scoring.filter(c=>c.r>0&&c.r<=10&&c.r%2===0).length},
  {id:'vileplume',dex:45,name:'라플레시아',r:'R',cost:9,evoOnly:1,text:'짝수 카드가 점수를 낼 때마다 +9 배수',card:c=>c.r>0&&c.r<=10&&c.r%2===0?{mult:9}:null},
  {id:'kakuna',dex:14,name:'딱충이',r:'U',cost:6,evoOnly:1,text:'단단해지기! 홀수 카드가 점수를 낼 때마다 +50 칩',card:c=>c.r===14||(c.r>0&&c.r<=9&&c.r%2===1)?{chips:50}:null,...pkEvo('beedrill',30,'홀수 카드 점수'),tick:x=>x.scoring.filter(c=>c.r===14||(c.r>0&&c.r<=9&&c.r%2===1)).length},
  {id:'beedrill',dex:15,name:'독침붕',r:'R',cost:9,evoOnly:1,text:'홀수 카드가 점수를 낼 때마다 +31 칩 · +6 배수',card:c=>c.r===14||(c.r>0&&c.r<=9&&c.r%2===1)?{chips:31,mult:6}:null},
  {id:'ninetales',dex:38,name:'나인테일',r:'R',cost:9,evoOnly:1,text:'카드를 낼 때마다 +1 배수가 쌓여요. 버려도 안 줄어요',grow:'배수',before:(x,J)=>{J.v=(J.v||0)+1;},main:(x,J)=>J.v?{mult:J.v}:null},
  {id:'pidgeotto',dex:17,name:'피죤',r:'U',cost:6,evoOnly:1,text:'원페어가 들어 있으면 +12 배수',...pkHas('pair',{mult:12}),...pkEvo('pidgeot',12,'원페어 내기'),tick:x=>x.has.has('pair')?1:0},
  {id:'pidgeot',dex:18,name:'피죤투',r:'R',cost:9,evoOnly:1,text:'원페어가 들어 있으면 +18 배수 · ×1.5 배수',...pkHas('pair',{mult:18,x:1.5})},
  {id:'golduck',dex:55,name:'골덕',r:'R',cost:9,evoOnly:1,text:'버리기가 0번 남았으면 ×2 배수',main:x=>x.discLeft===0?{x:2}:null},
  {id:'slowbro',dex:80,name:'야도란',r:'R',cost:8,evoOnly:1,text:'덱에 남은 카드 1장마다 +4 칩',main:x=>({chips:4*x.deckLeft})},
  {id:'magneton',dex:82,name:'레어코일',r:'U',cost:7,evoOnly:1,text:'진화 카드가 점수를 낼 때마다 +50 칩 · +3 배수',card:c=>pkFace(c)?{chips:50,mult:3}:null},
  {id:'gastly',dex:92,name:'고오스',r:'C',cost:4,text:'라운드 마지막 손패면 +12 배수',main:x=>x.last?{mult:12}:null,...pkEvo('haunter',4,'마지막 손패로 내기'),tick:x=>x.last?1:0},
  {id:'haunter',dex:93,name:'고우스트',r:'U',cost:7,evoOnly:1,text:'라운드 마지막 손패면 +25 배수',main:x=>x.last?{mult:25}:null,...pkEvo('gengar',4,'마지막 손패로 내기'),tick:x=>x.last?1:0},
  // 새 동료 — 일반
  {id:'sandshrew',dex:27,name:'모래두지',r:'C',cost:4,text:'트리플이 들어 있으면 +100 칩',...pkHas('three',{chips:100})},
  {id:'nidoranf',dex:29,name:'니드런♀',r:'C',cost:4,text:'투페어가 들어 있으면 +80 칩',...pkHas('two',{chips:80})},
  {id:'porygon',dex:137,name:'폴리곤',r:'C',cost:3,text:'돈이 −💰20까지 내려가도 살 수 있어요',mods:m=>{m.debt=20;}},
  {id:'smeargle',dex:235,name:'루브도',r:'C',cost:4,text:'+0~23 배수 (무작위)',main:x=>({mult:x.dry?11:Math.floor(x.rnd()*24)})},
  {id:'hitmontop',dex:237,name:'카포에라',r:'C',cost:5,text:'손에 남은 가장 낮은 카드 숫자의 2배만큼 + 배수',main:x=>{const h=x.held.filter(c=>c.r>0);if(!h.length)return null;const lo=h.reduce((a,c)=>c.r<a.r?c:a);return{mult:2*pkRankChips(lo.r)};}},
  {id:'aipom',dex:190,name:'에이팜',r:'C',cost:5,text:'상점마다 새로고침 1번이 공짜'},
  {id:'togepi',dex:175,name:'토게피',r:'C',cost:4,text:'동료 1마리마다 +3 배수',main:x=>({mult:3*x.run.jokers.length})},
  {id:'sunkern',dex:191,name:'해너츠',r:'C',cost:4,text:'버리기를 안 쓰고 이기면 남은 버리기 1번마다 💰2',end:run=>run.rd&&run.rd.disc>0&&run.rd.disc===run.rd.disc0?{money:2*run.rd.disc}:null},
  {id:'farfetchd',dex:83,name:'파오리',r:'C',cost:4,text:'+15 배수. 라운드가 끝날 때 1/6 확률로 떠나요',main:()=>({mult:15}),end:(run,J,rnd)=>rnd()<1/6?{gone:1}:null},
  {id:'persian',dex:53,name:'페르시온',r:'C',cost:5,text:'진화 카드가 점수를 낼 때 1/2 확률로 💰2',card:(c,x)=>pkFace(c)&&!x.dry&&x.rnd()<.5?{money:2}:null},
  {id:'staryu',dex:120,name:'별가사리',r:'C',cost:5,text:'낸 족보를 이번 판에 낸 횟수만큼 + 배수',main:x=>({mult:x.times})},
  {id:'doduo',dex:84,name:'두두',r:'C',cost:5,text:'진화 카드 없이 낼 때마다 +1 배수가 쌓여요 (진화 카드를 내면 0)',grow:'배수',before:(x,J)=>{J.v=x.scoring.some(pkFace)?0:(J.v||0)+1;},main:(x,J)=>J.v?{mult:J.v}:null},
  {id:'swinub',dex:220,name:'꾸꾸리',r:'C',cost:5,text:'+100 칩. 낼 때마다 5씩 녹아요',grow:'칩 감소',main:(x,J)=>({chips:Math.max(0,100-(J.v||0))}),after:(x,J)=>{J.v=(J.v||0)+5;return J.v>=100?{gone:1}:null;}},
  {id:'marill',dex:183,name:'마릴',r:'C',cost:4,text:'낸 카드가 모두 점수를 내요',flag:'splash'},
  {id:'delibird',dex:225,name:'딜리버드',r:'C',cost:5,text:'라운드마다 정해진 족보를 내면 💰4',blind:(run,J,rnd)=>{const h=PK_HANDS.filter(h=>!h.secret);J.h=h[Math.floor(rnd()*h.length)].id;},after:(x,J)=>x.type===J.h?{money:4}:null},
  {id:'ledyba',dex:165,name:'레디바',r:'C',cost:5,text:'팩을 안 고르고 넘길 때마다 +3 배수가 쌓여요',grow:'배수',onSkipPack:J=>{J.v=(J.v||0)+3;},main:(x,J)=>J.v?{mult:J.v}:null},
  {id:'wooper',dex:194,name:'우파',r:'C',cost:4,text:'정확히 4장을 내면 +4 칩이 쌓여요',grow:'칩',before:(x,J)=>{if(x.played.length===4)J.v=(J.v||0)+4;},main:(x,J)=>J.v?{chips:J.v}:null},
  {id:'sentret',dex:161,name:'꼬리선',r:'C',cost:5,text:'블라인드를 시작할 때 일반 동료 2마리를 데려와요 (칸이 있으면)',blind:()=>({joker:'C',n:2})},
  {id:'xatu',dex:178,name:'네이티오',r:'C',cost:5,text:'이번 판에 쓴 기술머신 1개마다 +1 배수',main:x=>x.run.stats.tms?{mult:x.run.stats.tms}:null},
  {id:'spinarak',dex:167,name:'페이검',r:'C',cost:4,text:'손패 +1',mods:m=>{m.hand++;}},
  {id:'murkrow',dex:198,name:'니로우',r:'C',cost:4,text:'버리기 +1',mods:m=>{m.disc++;}},
  {id:'growlithe',dex:58,name:'가디',r:'C',cost:5,text:'+20 배수. 라운드마다 4씩 줄어요',grow:'배수 감소',main:(x,J)=>({mult:Math.max(0,20-(J.v||0))}),end:(run,J)=>{J.v=(J.v||0)+4;return J.v>=20?{gone:1}:null;}},
  {id:'voltorb',dex:100,name:'찌리리공',r:'C',cost:4,text:'10이나 4가 점수를 낼 때마다 +10 칩 · +4 배수',card:c=>c.r===10||c.r===4?{chips:10,mult:4}:null},
  {id:'snubbull',dex:209,name:'블루',r:'C',cost:4,text:'진화 카드가 점수를 낼 때마다 +5 배수',card:c=>pkFace(c)?{mult:5}:null},
  {id:'clefable',dex:36,name:'픽시',r:'C',cost:5,text:'손에 남은 Q 1장마다 +13 배수',held:c=>c.r===12?{mult:13}:null},
  // 새 동료 — 고급
  {id:'wobbuffet',dex:202,name:'마자용',r:'U',cost:7,text:'빈 동료 칸 1개마다 ×1 배수 (자기 칸도 빈 칸으로 쳐요)',main:x=>{const e=1+Math.max(0,x.m.js-x.run.jokers.length);return e>1?{x:e}:null;}},
  {id:'hitmonlee',dex:106,name:'시라소몬',r:'U',cost:7,text:'플러시와 스트레이트를 4장으로도 만들 수 있어요',flag:'four'},
  {id:'hoppip',dex:187,name:'통통코',r:'U',cost:6,text:'스트레이트에 1칸씩 빈 숫자가 있어도 돼요 (예: 3·5·7·8·9)',flag:'short'},
  {id:'sudowoodo',dex:185,name:'꼬지모',r:'U',cost:6,text:'블라인드를 시작할 때 덱에 바위 카드 1장을 넣어요',blind:()=>({stoneCard:1})},
  {id:'chansey',dex:113,name:'럭키',r:'U',cost:6,text:'손패를 6번 낼 때마다 ×4 배수',grow:'번째',before:(x,J)=>{J.v=(J.v||0)+1;},main:(x,J)=>J.v&&J.v%6===0?{x:4}:null},
  {id:'steelix',dex:208,name:'강철톤',r:'U',cost:7,text:'덱의 강철 카드 1장마다 ×0.25 배수 (×1부터)',main:x=>{const n=x.run.deck.filter(c=>c.e==='steel').length;return n?{x:1+n/4}:null;}},
  {id:'smoochum',dex:238,name:'뽀뽀라',r:'U',cost:6,text:'모든 카드가 진화 카드(J·Q·K)로 쳐져요',flag:'face'},
  {id:'cleffa',dex:173,name:'삐',r:'U',cost:6,text:'카드를 낼 때 1/4 확률로 그 족보 레벨업',after:x=>x.rnd()<.25?{lvup:x.type}:null},
  {id:'sneasel',dex:215,name:'포푸니',r:'U',cost:6,text:'라운드마다 내기 +3, 대신 버리기 0',blind:run=>{run.rd.hands+=3;run.rd.disc=0;run.rd.disc0=0;}},
  {id:'phanpy',dex:231,name:'코코리',r:'U',cost:6,text:'점수를 낸 카드는 영구히 +5 칩',after:()=>({hiker:5})},
  {id:'natu',dex:177,name:'네이티',r:'U',cost:6,text:'라운드를 깰 때 덱의 9 1장마다 💰1',end:run=>{const n=run.deck.filter(c=>c.r===9&&c.e!=='stone').length;return n?{money:n}:null;}},
  {id:'girafarig',dex:203,name:'키링키',r:'U',cost:7,text:'낸 진화 카드가 황금 카드가 돼요',after:()=>({midas:1})},
  {id:'shuckle',dex:213,name:'단단지',r:'U',cost:6,text:'손패 +5. 라운드마다 1장씩 줄어요',grow:'줄어듦',mods:(m,J)=>{m.hand+=Math.max(0,5-(J.v||0));},end:(run,J)=>{J.v=(J.v||0)+1;return J.v>=5?{gone:1}:null;}},
  {id:'grimer',dex:88,name:'질퍽이',r:'U',cost:6,text:'덱이 52장보다 적은 1장마다 +4 배수',main:x=>{const n=52-x.run.deck.length;return n>0?{mult:4*n}:null;}},
  {id:'miltank',dex:241,name:'밀탱크',r:'U',cost:7,text:'이자를 2배로 받아요',mods:m=>{m.irate*=2;}},
  {id:'larvitar',dex:246,name:'애버라스',r:'U',cost:6,text:'덱의 바위 카드 1장마다 +25 칩',main:x=>{const n=x.run.deck.filter(c=>c.e==='stone').length;return n?{chips:25*n}:null;}},
  {id:'teddiursa',dex:216,name:'깜지곰',r:'U',cost:6,text:'행운 카드가 터질 때마다 ×0.25 배수가 쌓여요',grow:'×배수',onLucky:J=>{J.v=(J.v||0)+1;},main:(x,J)=>J.v?{x:1+J.v/4}:null},
  {id:'electabuzz',dex:125,name:'에레브',r:'U',cost:6,text:'새로고침할 때마다 +2 배수가 쌓여요',grow:'배수',onReroll:J=>{J.v=(J.v||0)+2;},main:(x,J)=>J.v?{mult:J.v}:null},
  {id:'nidorino',dex:33,name:'니드리노',r:'U',cost:6,text:'투페어를 낼 때마다 +2 배수가 쌓여요',grow:'배수',before:(x,J)=>{if(x.has.has('two'))J.v=(J.v||0)+2;},main:(x,J)=>J.v?{mult:J.v}:null},
  {id:'houndour',dex:228,name:'델빌',r:'U',cost:6,text:'무엇이든 팔 때마다 ×0.25 배수가 쌓여요 (관장을 이기면 처음부터)',grow:'×배수',onSell:J=>{J.v=(J.v||0)+1;},end:(run,J)=>{if(run.blind===2)J.v=0;return null;},main:(x,J)=>J.v?{x:1+J.v/4}:null},
  {id:'marowak',dex:105,name:'텅구리',r:'U',cost:6,text:'목표의 25% 이상 냈다면 지지 않아요 (대신 떠나요)'},
  {id:'pichu',dex:172,name:'피츄',r:'U',cost:6,text:'첫 번째 점수 카드를 2번 더 발동',retrig:(c,x)=>x.scoring[0]&&c.u===x.scoring[0].u?2:0},
  {id:'jynx',dex:124,name:'루주라',r:'U',cost:6,text:'유리 카드가 깨질 때마다 ×0.75 배수가 쌓여요',grow:'×배수',onGlass:J=>{J.v=(J.v||0)+1;},main:(x,J)=>J.v?{x:1+0.75*J.v}:null},
  {id:'igglybuff',dex:174,name:'푸푸린',r:'U',cost:5,text:'2가 점수를 낼 때마다 +8 칩이 쌓여요',grow:'칩',card:(c,x,J)=>{if(c.r===2)J.v=(J.v||0)+8;return null;},main:(x,J)=>J.v?{chips:J.v}:null},
  {id:'unown',dex:201,name:'안농',r:'U',cost:6,text:'라운드마다 정해진 카드(숫자+타입)가 점수를 낼 때 ×2 배수',blind:(run,J,rnd)=>{const cs=run.deck.filter(c=>c.r>0);const c=cs[Math.floor(rnd()*cs.length)];J.h=c?{r:c.r,s:c.s}:null;},card:(c,x,J)=>J.h&&c.r===J.h.r&&pkIsS(c,J.h.s)?{x:2}:null},
  {id:'drowzee',dex:96,name:'슬리프',r:'U',cost:6,text:'블라인드를 시작할 때 기술머신 1개 (칸이 있으면)',blind:()=>({tm:1})},
  {id:'sandslash',dex:28,name:'고지',r:'U',cost:6,text:'💰5마다 +2 배수',main:x=>x.run.money>=5?{mult:2*Math.floor(x.run.money/5)}:null},
  // 새 동료 — 희귀
  {id:'porygon2',dex:233,name:'폴리곤2',r:'R',cost:8,text:'라운드 첫 손패가 1장이면 그 카드를 복사해 덱과 손에 넣어요',after:x=>x.first&&x.played.length===1?{dna:x.played[0].u}:null},
  {id:'tyrogue',dex:236,name:'배루키',r:'R',cost:8,text:'고급 동료 1마리마다 ×1.5 배수',main:x=>{const n=x.run.jokers.filter(J=>PK_JOKER[J.id].r==='U').length;return n?{x:Math.round(Math.pow(1.5,n)*100)/100}:null;}},
  {id:'rhydon',dex:112,name:'코뿌리',r:'R',cost:8,text:'+250 칩 · 손패 −2',main:()=>({chips:250}),mods:m=>{m.hand-=2;}},
  {id:'slowking',dex:199,name:'야도킹',r:'R',cost:10,text:'맨 왼쪽 동료의 능력을 따라 해요',copy:'left'},
  {id:'magmar',dex:126,name:'마그마',r:'R',cost:8,text:'라운드 첫 버리기의 족보를 레벨업'},
  // 전설 (무지개깃털로만)
  {id:'hooh',dex:250,name:'칠색조',r:'L',cost:20,legend:1,text:'K·Q가 점수를 낼 때마다 ×2 배수',card:c=>c.r===12||c.r===13?{x:2}:null},
  {id:'lugia',dex:249,name:'루기아',r:'L',cost:20,legend:1,text:'관장의 능력을 모두 막아요',flag:'noboss'},
  {id:'mewtwo',dex:150,name:'뮤츠',r:'L',cost:20,legend:1,text:'버린 카드 20장마다 ×1 배수가 쌓여요 (×1부터)',grow:'×배수',discard:(x,J,cs)=>{J.c=(J.c||0)+cs.length;J.v=Math.floor(J.c/20);},main:(x,J)=>J.v?{x:1+J.v}:null},
  {id:'mew',dex:151,name:'뮤',r:'L',cost:20,legend:1,text:'상점을 나갈 때 가진 아이템 1개를 복사해요 (칸을 넘어도)',onLeave:(run,J,rnd)=>{if(run.cons.length)run.cons.push(run.cons[Math.floor(rnd()*run.cons.length)]);}},
  {id:'celebi',dex:251,name:'세레비',r:'L',cost:20,legend:1,text:'라운드 첫 손패의 카드를 2번 더 발동',retrig:(c,x)=>x.first?2:0});
for(const j of PK_JOKERS)PK_JOKER[j.id]=j;
// 오래된 설명 다듬기 (진화가 있는 동료)
PK_JOKER.vulpix.text='카드를 낼 때마다 +1 배수가 쌓여요. 버리면 1 줄어요';

/* ---------- 기술머신 추가 (카드 강화 등) ---------- */
PK_TMS.push(
  {id:'tm_harden',name:'웅크리기',text:'고른 카드 최대 2장을 <b>보너스 카드</b>로 (+30 칩)',need:[1,2],enh:'bonus'},
  {id:'tm_sword',name:'칼춤',text:'고른 카드 최대 2장을 <b>배수 카드</b>로 (+4 배수)',need:[1,2],enh:'mult'},
  {id:'tm_reflect',name:'리플렉터',text:'고른 카드 1장을 <b>유리 카드</b>로 (×2 배수, 1/4 확률로 깨짐)',need:[1,1],enh:'glass'},
  {id:'tm_iron',name:'철벽',text:'고른 카드 1장을 <b>강철 카드</b>로 (손에 남으면 ×1.5)',need:[1,1],enh:'steel'},
  {id:'tm_flash',name:'플래시',text:'고른 카드 1장을 <b>황금 카드</b>로 (손에 남긴 채 끝나면 💰3)',need:[1,1],enh:'gold'},
  {id:'tm_kiss',name:'천사의키스',text:'고른 카드 최대 2장을 <b>행운 카드</b>로',need:[1,2],enh:'lucky'},
  {id:'tm_conv',name:'변환술',text:'고른 카드 1장을 <b>와일드 카드</b>로 (모든 타입)',need:[1,1],enh:'wild'},
  {id:'tm_rock',name:'스텔스록',text:'고른 카드 1장을 <b>바위 카드</b>로 (+50 칩, 항상 점수)',need:[1,1],enh:'stone'},
  {id:'tm_shine',name:'매지컬샤인',text:'1/4 확률로 무작위 동료 1마리가 반짝이 (홀로·움직이는·레인보우)',need:[0,0],shine:1},
  {id:'tm_mimic',name:'흉내내기',text:'마지막으로 쓴 열매·기술머신을 하나 만들어요',need:[0,0],mimic:1},
  {id:'tm_baton',name:'배턴터치',text:'무작위 기술머신 2개를 만들어요 (칸이 있으면)',need:[0,0],baton:2},
  {id:'tm_present',name:'선물',text:'동료들의 파는 값만큼 💰 (최대 💰50)',need:[0,0],present:1});
/* ---------- 신비한 돌 (발라트로의 스펙트럴): 세지만 대가가 있다 ---------- */
const PK_STONES=[
  {id:'sp_moon',name:'달의돌',text:'고른 카드 1장에 무작위 반짝이 (홀로·움직이는·레인보우)',need:[1,1],aura:1},
  {id:'sp_dusk',name:'어둠의돌',text:'무작위 희귀 동료를 데려와요. 대신 가진 돈이 💰0',need:[0,0],wraith:1},
  {id:'sp_fire',name:'불꽃의돌',text:'손패를 모두 같은 무작위 타입으로 바꿔요',need:[0,0],sigil:1},
  {id:'sp_thunder',name:'천둥의돌',text:'손패를 모두 같은 무작위 숫자로 바꿔요. 손패 −1 (계속)',need:[0,0],ouija:1},
  {id:'sp_shiny',name:'빛의돌',text:'손패에서 무작위 5장을 없애고 💰20',need:[0,0],immolate:1},
  {id:'sp_dawn',name:'각성의돌',text:'무작위 동료 1마리가 골드 반짝이 (칸 안 차지). 손패 −1 (계속)',need:[0,0],ecto:1},
  {id:'sp_water',name:'물의돌',text:'무작위 동료 1마리를 복사하고, 나머지 동료는 모두 떠나요',need:[0,0],ankh:1},
  {id:'sp_king',name:'왕의징표석',text:'무작위 동료 1마리가 레인보우 반짝이. 나머지 동료는 모두 떠나요',need:[0,0],hex:1},
  {id:'sp_leaf',name:'리프의돌',text:'고른 카드 1장에 금색 리본 (점수 낼 때 💰3)',need:[1,1],rib:'gold'},
  {id:'sp_sun',name:'태양의돌',text:'고른 카드 1장에 빨간 리본 (한 번 더 발동)',need:[1,1],rib:'red'},
  {id:'sp_ice',name:'얼음의돌',text:'고른 카드 1장에 파란 리본 (끝날 때 손에 있으면 열매)',need:[1,1],rib:'blue'},
  {id:'sp_oval',name:'둥근돌',text:'고른 카드 1장에 보라 리본 (버리면 기술머신)',need:[1,1],rib:'purple'},
  {id:'sp_ever',name:'변함없는돌',text:'고른 카드 1장을 2장 복사해 덱에 넣어요',need:[1,1],cryptid:2},
  {id:'sp_fossil',name:'화석',text:'손패에서 무작위 1장을 없애고, 강화된 A 2장을 손에 넣어요',need:[0,0],fossil:1},
  {id:'sp_meteor',name:'운석',text:'모든 족보 레벨 +1',need:[0,0],blackhole:1},
  {id:'sp_wing',name:'무지개깃털',text:'<b>전설 동료</b>를 데려와요 (칸이 있으면)',need:[0,0],soul:1,rare:1}];
for(const t of PK_TMS)PK_ITEM[t.id]=Object.assign({kind:'tm'},t);
for(const t of PK_STONES)PK_ITEM[t.id]=Object.assign({kind:'stone'},t);

/* ---------- 도구 (발라트로의 바우처): 그 판 동안 계속 ---------- */
const PK_VOUCHERS=[
  {id:'bike',name:'자전거',icon:'🚲',text:'새로고침 💰2 싸게',mods:m=>{m.reroll-=2;}},
  {id:'bike2',name:'기어 자전거',icon:'🚴',up:'bike',text:'새로고침 💰2 더 싸게',mods:m=>{m.reroll-=2;}},
  {id:'learn',name:'학습장치',icon:'📟',text:'상점 진열 칸 +1',mods:m=>{m.shop++;}},
  {id:'learn2',name:'만능 학습장치',icon:'📡',up:'learn',text:'상점 진열 칸 +1 더',mods:m=>{m.shop++;}},
  {id:'coupon',name:'쿠폰북',icon:'🎟',text:'상점 물건이 25% 싸게',mods:m=>{m.discount=Math.max(m.discount,.25);}},
  {id:'coupon2',name:'VIP 쿠폰북',icon:'💳',up:'coupon',text:'상점 물건이 50% 싸게',mods:m=>{m.discount=Math.max(m.discount,.5);}},
  {id:'rod',name:'낚싯대',icon:'🎣',text:'손패 +1',mods:m=>{m.hand++;}},
  {id:'rod2',name:'좋은낚싯대',icon:'🪝',up:'rod',text:'손패 +1 더',mods:m=>{m.hand++;}},
  {id:'shoes',name:'러닝슈즈',icon:'👟',text:'라운드마다 내기 +1',mods:m=>{m.hands++;}},
  {id:'shoes2',name:'에어 슈즈',icon:'🥾',up:'shoes',text:'라운드마다 내기 +1 더',mods:m=>{m.hands++;}},
  {id:'vac',name:'회수 자석',icon:'🧲',text:'라운드마다 버리기 +1',mods:m=>{m.disc++;}},
  {id:'vac2',name:'강력 자석',icon:'🔩',up:'vac',text:'라운드마다 버리기 +1 더',mods:m=>{m.disc++;}},
  {id:'piggy',name:'돼지저금통',icon:'🐷',text:'이자 최대 💰10',mods:m=>{m.imax+=5;}},
  {id:'piggy2',name:'황금 저금통',icon:'🏦',up:'piggy',text:'이자 최대 💰20',mods:m=>{m.imax+=10;}},
  {id:'pc',name:'컴퓨터 상자',icon:'💻',text:'아이템 칸 +1',mods:m=>{m.cs++;}},
  {id:'pc2',name:'마스터볼 상자',icon:'🟣',up:'pc',text:'동료 칸 +1',mods:m=>{m.js++;}},
  {id:'shiny',name:'빛나는 부적',icon:'✨',text:'반짝이 동료가 2배 자주 나와요',mods:m=>{m.edRate*=2;}},
  {id:'shiny2',name:'빛의 가루',icon:'🌟',up:'shiny',text:'반짝이 동료가 2배 더 자주',mods:m=>{m.edRate*=2;}},
  {id:'scope',name:'망원경',icon:'🔭',text:'열매 팩에 가장 많이 낸 족보의 열매가 꼭 들어 있어요',mods:m=>{m.scope=1;}},
  {id:'scope2',name:'천체관측',icon:'🌌',up:'scope',text:'아이템 칸에 둔 열매의 족보를 내면 ×1.5 배수',mods:m=>{m.obs=1;}},
  {id:'tmcase',name:'기술머신 케이스',icon:'💿',text:'상점에 기술머신이 2배 자주',mods:m=>{m.tmW*=2;}},
  {id:'tmcase2',name:'기술머신 금고',icon:'📀',up:'tmcase',text:'상점에 기술머신이 2배 더 자주',mods:m=>{m.tmW*=2;}},
  {id:'pouch',name:'나무열매 주머니',icon:'👝',text:'상점에 열매가 2배 자주',mods:m=>{m.berryW*=2;}},
  {id:'pouch2',name:'열매 바구니',icon:'🧺',up:'pouch',text:'상점에 열매가 2배 더 자주',mods:m=>{m.berryW*=2;}},
  {id:'rope',name:'동굴탈출로프',icon:'🪢',text:'배지마다 관장을 1번 바꿀 수 있어요 (💰10)',mods:m=>{m.bossRR=1;}},
  {id:'rope2',name:'구멍파기',icon:'🕳',up:'rope',text:'관장을 몇 번이든 바꿀 수 있어요 (💰10)',mods:m=>{m.bossRR=99;}}];
const PK_VOUCHER=Object.fromEntries(PK_VOUCHERS.map(v=>[v.id,v]));

/* ---------- 보너스 쿠폰 (블라인드를 건너뛰면) ---------- */
const PK_TAGS=[
  {id:'t_rare',name:'희귀 쿠폰',icon:'⭐',text:'다음 상점에 희귀 동료 1마리가 공짜로 나와요',shop:'R',min:2},
  {id:'t_unc',name:'고급 쿠폰',icon:'🔷',text:'다음 상점에 고급 동료 1마리가 공짜로 나와요',shop:'U'},
  {id:'t_holo',name:'홀로 쿠폰',icon:'💠',text:'다음 상점에 홀로 반짝이 동료가 공짜로 (+50 칩)',shop:'C',ed:'holo'},
  {id:'t_anim',name:'움직이는 쿠폰',icon:'🎞',text:'다음 상점에 움직이는 반짝이 동료가 공짜로 (+10 배수)',shop:'C',ed:'anim'},
  {id:'t_rain',name:'레인보우 쿠폰',icon:'🌈',text:'다음 상점에 레인보우 반짝이 동료가 공짜로 (×1.5)',shop:'C',ed:'rainbow',min:2},
  {id:'t_gold',name:'골드 쿠폰',icon:'👑',text:'다음 상점에 골드 반짝이 동료가 공짜로 (칸 안 차지)',shop:'C',ed:'gold',min:3},
  {id:'t_money',name:'저금 쿠폰',icon:'🐖',text:'가진 돈을 2배로 (최대 +💰40)',now:'money'},
  {id:'t_speed',name:'스피드 쿠폰',icon:'⏩',text:'지금까지 건너뛴 블라인드 1번마다 💰5',now:'speed'},
  {id:'t_invest',name:'투자 쿠폰',icon:'📈',text:'이번 관장을 이기면 💰25',now:'invest'},
  {id:'t_berry',name:'열매 쿠폰',icon:'🫐',text:'메가 열매 팩을 공짜로 열어요',pack:'berry'},
  {id:'t_tm',name:'기술머신 쿠폰',icon:'💿',text:'메가 기술머신 팩을 공짜로 열어요',pack:'tm'},
  {id:'t_stone',name:'신비 쿠폰',icon:'🔮',text:'신비한 돌 팩을 공짜로 열어요',pack:'stone',min:2},
  {id:'t_card',name:'카드 쿠폰',icon:'🃏',text:'메가 카드 팩을 공짜로 열어요',pack:'card'},
  {id:'t_joker',name:'동료 쿠폰',icon:'🎁',text:'메가 동료 팩을 공짜로 열어요',pack:'joker'},
  {id:'t_d6',name:'새로고침 쿠폰',icon:'🎲',text:'다음 상점 새로고침이 💰0부터 시작해요',fx:'d6'},
  {id:'t_coupon',name:'공짜 쿠폰',icon:'🎫',text:'다음 상점에 처음 놓인 동료·아이템·팩이 모두 공짜',fx:'free'},
  {id:'t_voucher',name:'도구 쿠폰',icon:'🧰',text:'다음 상점에 도구가 하나 더 나와요',fx:'vch'},
  {id:'t_juggle',name:'저글링 쿠폰',icon:'🤹',text:'다음 라운드 손패 +3',round:'juggle'},
  {id:'t_boss',name:'관장 쿠폰',icon:'🔄',text:'이번 배지의 관장을 다른 관장으로 바꿔요',now:'boss'},
  {id:'t_double',name:'더블 쿠폰',icon:'✌',text:'다음에 받는 쿠폰을 2장으로',now:'double'}];
const PK_TAG=Object.fromEntries(PK_TAGS.map(t=>[t.id,t]));

/* ---------- 팩 ---------- */
const PK_PACKS={berry:{icon:'🫐',name:'열매 팩',n:3,text:'열매'},tm:{icon:'💿',name:'기술머신 팩',n:3,text:'기술머신'},joker:{icon:'🎁',name:'동료 팩',n:2,text:'동료'},
  card:{icon:'🃏',name:'카드 팩',n:3,text:'카드'},stone:{icon:'🔮',name:'신비한 돌 팩',n:2,text:'신비한 돌'}};
const PK_PSIZE={n:{name:'',add:0,pick:1,cost:4},j:{name:'점보 ',add:2,pick:1,cost:6},m:{name:'메가 ',add:2,pick:2,cost:8}};

/* ---------- 보스 추가 (성도 관장) · 최종 보스 ---------- */
PK_BOSSES.push(
  {id:'falkner',name:'비상',img:'falkner',text:'카드를 낸 뒤 들어오는 카드는 뒤집혀 있어요',fish:1},
  {id:'bugsy',name:'호일',img:'bugsy',min:2,text:'이번 배지에서 이미 낸 카드는 점수를 내지 못해요',pillar:1},
  {id:'whitney',name:'꼭두',img:'whitney',min:2,text:'족보 기본 칩과 배수가 반으로 줄어요',flint:1},
  {id:'morty',name:'유빈',img:'morty',text:'첫 손패가 모두 뒤집혀서 들어와요',house:1},
  {id:'chuck',name:'사도',img:'chuck',min:2,mult:1,text:'내기가 1번뿐! 대신 목표가 작은 블라인드만큼',needle:1},
  {id:'jasmine',name:'규리',img:'jasmine',text:'진화 카드(J·Q·K)는 뒤집혀서 들어와요',mark:1},
  {id:'pryce',name:'류옹',img:'pryce',min:3,text:'내거나 버린 뒤 항상 3장만 뽑아요',serpent:1},
  {id:'nurse',name:'간호순',img:'nurse',text:'치료비! 낸 카드 1장마다 💰1을 내요',tooth:1},
  {id:'oak',name:'오박사',img:'oak',min:2,text:'이번 판에 가장 많이 낸 족보를 내면 돈이 💰0이 돼요',ox:1});
PK_FINALS.push(
  {id:'karen',name:'카렌',img:'karen',final:1,text:'동료를 1마리 팔기 전까지 모든 카드가 점수를 내지 못해요',verdant:1},
  {id:'will',name:'일목',img:'will',final:1,mult:4,text:'목표 점수가 2배로 높아요',violet:1},
  {id:'clair',name:'이향',img:'clair',final:1,text:'카드를 낼 때마다 동료 순서가 뒤섞여요',amber:1});

/* ---------- 출발 가방 (발라트로의 덱) ---------- */
const PK_BAGS=[
  {id:'red',name:'빨간 가방',color:'#e5484d',text:'기본 가방'},
  {id:'blue',name:'파란 가방',color:'#3b82d6',text:'라운드마다 내기 +1',mods:m=>{m.hands++;}},
  {id:'yellow',name:'노란 가방',color:'#e0a800',text:'💰10 더 들고 시작',start:run=>{run.money+=10;}},
  {id:'green',name:'초록 가방',color:'#3fa34d',text:'이자가 없어요. 대신 라운드 끝에 남은 내기 1번마다 💰2, 버리기 1번마다 💰1',mods:m=>{m.noInt=1;m.green=1;}},
  {id:'black',name:'검은 가방',color:'#3a3a48',text:'동료 칸 +1 · 내기 −1',mods:m=>{m.js++;m.hands--;}},
  {id:'ball',name:'몬스터볼 가방',color:'#ef5350',text:'일반 동료 1마리와 함께 시작',start:(run,api)=>{api.addJoker(api.randJoker('C'));}},
  {id:'magic',name:'마법 가방',color:'#8e4ec6',text:'컴퓨터 상자(아이템 칸 +1)와 흉내내기 2개로 시작',start:run=>{run.vouchers.push('pc');run.cons.push('tm_mimic','tm_mimic');}},
  {id:'nebula',name:'별빛 가방',color:'#4a4ab0',text:'망원경으로 시작 · 아이템 칸 −1',start:run=>{run.vouchers.push('scope');},mods:m=>{m.cs--;}},
  {id:'ghost',name:'고스트 가방',color:'#6b5b95',text:'상점에 신비한 돌이 나와요 · 왕의징표석으로 시작',start:run=>{run.cons.push('sp_king');},mods:m=>{m.stoneW=2;}},
  {id:'abandon',name:'버려진 가방',color:'#8d7b68',text:'진화 카드(J·Q·K) 없이 40장으로 시작',deck:d=>d.filter(c=>c.r<11||c.r>13)},
  {id:'checker',name:'체크 가방',color:'#d1495b',text:'🔥 불꽃 26장 + 💧 물 26장',deck:d=>{d.forEach(c=>{if(c.s==='g')c.s='f';if(c.s==='e')c.s='w';});return d;}},
  {id:'erratic',name:'엉망 가방',color:'#ff8c42',text:'52장의 숫자와 타입이 모두 무작위',deck:(d,rnd)=>{d.forEach(c=>{c.r=2+Math.floor(rnd()*13);c.s=PK_SUIT_KEYS[Math.floor(rnd()*4)];});return d;}},
  {id:'painted',name:'그림 가방',color:'#2bb3a0',text:'손패 +2 · 동료 칸 −1',mods:m=>{m.hand+=2;m.js--;}},
  {id:'plasma',name:'플라즈마 가방',color:'#9b5de5',text:'칩과 배수를 반씩 섞어요 · 목표 점수 2배',mods:m=>{m.plasma=1;m.tmul*=2;}}];
const PK_BAG=Object.fromEntries(PK_BAGS.map(b=>[b.id,b]));

/* ---------- 도전 단계 (누적) ----------
   발라트로처럼 높은 단계일수록 후반 목표가 크게 오른다. 6단계부터는 '고집(📌)' 동료가 섞여 나온다 (팔 수 없음). */
const PK_STAKES=[
  {n:1,name:'1단계',text:'기본'},
  {n:2,name:'2단계',text:'꼬마 트레이너를 이겨도 보상이 없어요'},
  {n:3,name:'3단계',text:'목표 점수가 배지마다 더 빨리 커져요 (배지 8에서 ×1.4)'},
  {n:4,name:'4단계',text:'버리기 −1'},
  {n:5,name:'5단계',text:'목표 점수가 훨씬 빨리 커져요 (배지 8에서 ×2, 3단계 대신)'},
  {n:6,name:'6단계',text:'상점·팩의 동료 셋 중 하나는 📌고집 — 팔 수 없어요'},
  {n:7,name:'7단계',text:'상점 가격 +💰1 · 이자 최대 −💰2'},
  {n:8,name:'8단계',text:'관장 목표 점수 +25%'}];
// 도전 단계에 따른 목표 배수 (배지 1은 그대로)
/* 조정값 한곳(E2): 규칙 숫자는 PK_RULES, 팩은 PK_PSIZE, 도전 단계 숫자는 stake. 값은 옮기기 전과 같아요 */
const PK_TUNING={rules:PK_RULES,psize:PK_PSIZE,
  stake:{growAt:3,grow:0.06,growHiAt:5,growHi:0.15, /* 3단계부터 배지마다 목표 +6%, 5단계부터 +15% */
    boss8:1.25,                                       /* 8단계: 관장 목표 ×1.25 */
    eternalAt:6,eternalP:1/3},                        /* 6단계부터 동료 1/3이 '영원' */
  coin:{badge:10,win:100,endless:20,stake:20,chal:50}}; /* 끝 보상: 배지×10 + 클리어 100 + 9관문부터 ×20 + 클리어 시 (단계-1)×20 · 도전 첫 클리어 50 */
const pkStakeMul=(st,ante)=>{const S=PK_TUNING.stake;return ante<2||st<S.growAt?1:1+(st>=S.growHiAt?S.growHi:S.grow)*(ante-1);};

/* ---------- 챌린지 (정해진 규칙으로 하는 특별 판) ----------
   클리어 횟수(wins)가 need 이상이면 열린다. 가방은 빨간 가방, 도전 1단계. */
const PK_CHALLENGES=[
  {id:'c_glass',icon:'💎',name:'유리 대포',need:3,text:'덱의 모든 카드가 💎 유리 카드예요. 대신 목표 점수가 3배',deck:d=>{d.forEach(c=>{c.e='glass';});return d;},mods:m=>{m.tmul*=3;}},
  {id:'c_shuffle',icon:'🌀',name:'뒤죽박죽',need:4,text:'카드를 낼 때마다 동료 순서가 섞여요. 동료 칸 −1',amber:1,mods:m=>{m.js--;}},
  {id:'c_even',icon:'🌗',name:'짝수의 밤',need:5,text:'덱에 짝수 카드(2·4·6·8·10·Q) 24장만 있어요. 대신 목표 점수가 2배',deck:d=>d.filter(c=>c.r<=10?c.r%2===0:c.r===12),mods:m=>{m.tmul*=2;}},
  {id:'c_karp',icon:'🐟',name:'잉어킹 낚시',need:6,text:'📌잉어킹 5마리와 시작해요. 상점·팩에서 동료를 얻을 수 없어요',noJk:1,start:run=>{for(let i=0;i<5;i++)run.jokers.push({u:++run.uid,id:'magikarp',v:0,n:0,eternal:1});}},
  {id:'c_fire',icon:'🔥',name:'불꽃 축제',need:7,text:'덱이 모두 🔥 불 타입인데, 플러시 계열은 점수가 0이에요',deck:d=>{d.forEach(c=>{c.s='f';});return d;},ban:['flush','sflush','fhouse','ffive']},
  {id:'c_volt',icon:'⚡',name:'전기 쇼크',need:8,text:'⚡ 전기 카드만 점수를 내요. 다른 타입은 무효',debuff:c=>c.s!=='e'&&c.e!=='wild'},
  {id:'c_one',icon:'🎯',name:'한 방 승부',need:9,text:'라운드마다 내기는 1번뿐! 대신 버리기 +3, 손패 +2',mods:m=>{m.hands=1;m.disc+=3;m.hand+=2;}},
  {id:'c_none',icon:'🫥',name:'맨손',need:10,text:'동료 없이 끝까지! 대신 아이템 칸 +2, 손패 +1',noJk:1,mods:m=>{m.cs+=2;m.hand++;}}];
const PK_CHAL=Object.fromEntries(PK_CHALLENGES.map(c=>[c.id,c]));

/* ---------- 해금 조건 ----------
   L = 평생 기록 (SAVE.pk.life). k 는 그 기록 이름, n 은 목표. 한 판 기록은 mx_ 로 시작 (최고값).
   bagwins = 클리어한 가방 종류 수 (화면이 계산). 횟수만 채우면 열리는 것보다, 실력이 드는 조건을 섞었다. */
const PK_UNLOCKS=[
  // 동료
  {id:'farfetchd',kind:'joker',k:'runs',n:3,text:'3판 하기'},
  {id:'gastly',kind:'joker',k:'bosses',n:10,text:'관장 10명 이기기'},
  {id:'hitmonlee',kind:'joker',k:'p_flush',n:25,text:'플러시 25번 내기'},
  {id:'hoppip',kind:'joker',k:'p_straight',n:25,text:'스트레이트 25번 내기'},
  {id:'marill',kind:'joker',k:'p_hc',n:40,text:'하이카드 40번 내기'},
  {id:'igglybuff',kind:'joker',k:'p_pair',n:80,text:'원페어 80번 내기'},
  {id:'clefable',kind:'joker',k:'p_fhouse',n:1,text:'플러시 하우스 내기'},
  {id:'porygon2',kind:'joker',k:'p_five',n:1,text:'파이브 카드 내기'},
  {id:'porygon',kind:'joker',k:'sold',n:12,text:'동료·아이템 12번 팔기'},
  {id:'houndour',kind:'joker',k:'sold',n:30,text:'동료·아이템 30번 팔기'},
  {id:'steelix',kind:'joker',k:'enh_steel',n:6,text:'강철 카드 6장 만들기'},
  {id:'larvitar',kind:'joker',k:'enh_stone',n:6,text:'바위 카드 6장 만들기'},
  {id:'girafarig',kind:'joker',k:'enh_gold',n:6,text:'황금 카드 6장 만들기'},
  {id:'jynx',kind:'joker',k:'glass',n:5,text:'유리 카드 5장 깨뜨리기'},
  {id:'teddiursa',kind:'joker',k:'lucky',n:10,text:'행운 카드 10번 터뜨리기'},
  {id:'chansey',kind:'joker',k:'hands',n:200,text:'손패 200번 내기'},
  {id:'phanpy',kind:'joker',k:'scored',n:800,text:'카드 800장으로 점수 내기'},
  {id:'smoochum',kind:'joker',k:'faces',n:200,text:'진화 카드 200장으로 점수 내기'},
  {id:'magmar',kind:'joker',k:'discCards',n:400,text:'카드 400장 버리기'},
  {id:'electabuzz',kind:'joker',k:'rerolls',n:25,text:'상점 새로고침 25번'},
  {id:'miltank',kind:'joker',k:'mx_money',n:60,text:'한 판에 💰60 모으기'},
  {id:'sandslash',kind:'joker',k:'mx_money',n:35,text:'한 판에 💰35 모으기'},
  {id:'rhydon',kind:'joker',k:'mx_best',n:100000,text:'한 방에 10만 점'},
  {id:'slowking',kind:'joker',k:'mx_best',n:1000000,text:'한 방에 100만 점'},
  {id:'tyrogue',kind:'joker',k:'mx_uncom',n:3,text:'고급 동료 3마리를 함께 데리고 있기'},
  {id:'wobbuffet',kind:'joker',k:'mx_nojk',n:2,text:'한 판에 동료 없이 관장 2명 이기기'},
  {id:'sneasel',kind:'joker',k:'nodiscBoss',n:3,text:'버리기를 안 쓰고 관장 3명 이기기'},
  {id:'marowak',kind:'joker',k:'losses',n:5,text:'5판 지기'},
  {id:'cleffa',kind:'joker',k:'berries',n:30,text:'열매 30개 쓰기'},
  {id:'drowzee',kind:'joker',k:'tms',n:25,text:'기술머신 25개 쓰기'},
  {id:'xatu',kind:'joker',k:'tms',n:60,text:'기술머신 60개 쓰기'},
  {id:'sudowoodo',kind:'joker',k:'stones',n:5,text:'신비한 돌 5개 쓰기'},
  {id:'natu',kind:'joker',k:'pk_card',n:6,text:'카드 팩 6개 열기'},
  {id:'grimer',kind:'joker',k:'destroyed',n:15,text:'카드 15장 없애기'},
  {id:'delibird',kind:'joker',k:'skips',n:5,text:'트레이너 5번 건너뛰기'},
  {id:'shuckle',kind:'joker',k:'vouchers',n:8,text:'도구 8개 사기'},
  {id:'unown',kind:'joker',k:'seen',n:60,text:'동료 60종 만나기'},
  {id:'pichu',kind:'joker',k:'ev_raichu',n:1,text:'피카츄를 라이츄로 진화시키기'},
  // 전설 (실력 조건)
  {id:'hooh',kind:'joker',k:'mx_stake',n:4,text:'도전 4단계 클리어'},
  {id:'celebi',kind:'joker',k:'mx_evoRun',n:5,text:'한 판에 동료 5번 진화시키기'},
  {id:'lugia',kind:'joker',k:'mx_ante',n:13,text:'무한 모드에서 배지 12개 모으기'},
  {id:'mewtwo',kind:'joker',k:'mx_stake',n:6,text:'도전 6단계 클리어'},
  {id:'mew',kind:'joker',k:'bagwins',n:6,text:'가방 6종으로 클리어'},
  // 출발 가방
  {id:'blue',kind:'bag',k:'mx_ante',n:3,text:'배지 2개 모으기'},
  {id:'yellow',kind:'bag',k:'mx_ante',n:4,text:'배지 3개 모으기'},
  {id:'green',kind:'bag',k:'mx_ante',n:5,text:'배지 4개 모으기'},
  {id:'black',kind:'bag',k:'mx_ante',n:6,text:'배지 5개 모으기'},
  {id:'ball',kind:'bag',k:'seen',n:25,text:'동료 25종 만나기'},
  {id:'magic',kind:'bag',k:'tms',n:20,text:'기술머신 20개 쓰기'},
  {id:'nebula',kind:'bag',k:'berries',n:25,text:'열매 25개 쓰기'},
  {id:'ghost',kind:'bag',k:'stones',n:5,text:'신비한 돌 5개 쓰기'},
  {id:'abandon',kind:'bag',k:'wins',n:1,text:'한 번 클리어하기'},
  {id:'checker',kind:'bag',k:'p_flush',n:50,text:'플러시 50번 내기'},
  {id:'erratic',kind:'bag',k:'wins',n:2,text:'2번 클리어하기'},
  {id:'painted',kind:'bag',k:'win3jk',n:1,text:'동료 3마리 이하로 클리어'},
  {id:'plasma',kind:'bag',k:'mx_stake',n:5,text:'도전 5단계 클리어'},
  // 도구 업그레이드
  {id:'bike2',kind:'voucher',k:'rerolls',n:40,text:'새로고침 40번'},
  {id:'learn2',kind:'voucher',k:'buys',n:80,text:'상점에서 80번 사기'},
  {id:'coupon2',kind:'voucher',k:'buysJ',n:30,text:'동료 30마리 사기'},
  {id:'rod2',kind:'voucher',k:'scored',n:1500,text:'카드 1500장으로 점수 내기'},
  {id:'shoes2',kind:'voucher',k:'hands',n:400,text:'손패 400번 내기'},
  {id:'vac2',kind:'voucher',k:'disc',n:200,text:'버리기 200번'},
  {id:'piggy2',kind:'voucher',k:'mx_money',n:75,text:'한 판에 💰75 모으기'},
  {id:'pc2',kind:'voucher',k:'tms',n:40,text:'기술머신 40개 쓰기'},
  {id:'shiny2',kind:'voucher',k:'buysEd',n:4,text:'반짝이 동료 4마리 사기'},
  {id:'scope2',kind:'voucher',k:'berries',n:60,text:'열매 60개 쓰기'},
  {id:'tmcase2',kind:'voucher',k:'pk_tm',n:12,text:'기술머신 팩 12개 열기'},
  {id:'pouch2',kind:'voucher',k:'pk_berry',n:12,text:'열매 팩 12개 열기'},
  {id:'rope2',kind:'voucher',k:'bossRR',n:6,text:'관장 6번 바꾸기'}];

/* 동료 칸에 보여 줄 쌓인 값 (없으면 +v) */
Object.assign(PK_JOKER.clefairy,{show:J=>'×'+(1+(J.v||0)/10).toFixed(1)});
Object.assign(PK_JOKER.teddiursa,{show:J=>'×'+(1+(J.v||0)/4)});
Object.assign(PK_JOKER.houndour,{show:J=>'×'+(1+(J.v||0)/4)});
Object.assign(PK_JOKER.jynx,{show:J=>'×'+(1+0.75*(J.v||0))});
Object.assign(PK_JOKER.mewtwo,{show:J=>'×'+(1+(J.v||0))});
Object.assign(PK_JOKER.chansey,{show:J=>((J.v||0)%6)+'/6'});
Object.assign(PK_JOKER.swinub,{show:J=>'+'+Math.max(0,100-(J.v||0))});
Object.assign(PK_JOKER.growlithe,{show:J=>'+'+Math.max(0,20-(J.v||0))});
Object.assign(PK_JOKER.shuckle,{show:J=>'손+'+Math.max(0,5-(J.v||0))});
