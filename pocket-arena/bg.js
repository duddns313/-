/* ============================================================
   포켓몬 전장 (하스스톤 전장 방식 오토배틀러) — 데이터
   docs/BATTLEGROUNDS.md 참고. 숫자는 하스스톤 전장과 같게 두고 포켓몬으로 바꿨다.
   카드: {id,name,dex,evo:[이름,dex] 같은 포켓몬 3마리를 모으면 진화하는 모습, t:타입 키(없으면 노말), tier, a,h, kw, fx}
   효과 시점(fx): play 등장 · end 턴 끝 · playType 같은 타입을 낼 때마다 · sell 팔 때
                 soc 전투 시작 · atk 공격할 때 · hurt 맞고 살아남을 때 · kill 적을 쓰러뜨릴 때 · dr 쓰러지면
                 avenge 원수 갚기(N) · reborn 되살아날 때 · aura 늘 켜짐
   진화(=하스스톤 황금)는 능력치 2배, 효과 수치 2배(또는 2번)
   ============================================================ */
const BG_TYPES={
  fire:{name:'불꽃',icon:'🔥',color:'#ee8130',desc:'공격력을 키워요'},
  water:{name:'물',icon:'💧',color:'#6390f0',desc:'체력·막아서기·방어막으로 버텨요'},
  grass:{name:'풀',icon:'🌱',color:'#7ac74c',desc:'쓰러지면 새 포켓몬이 나와요'},
  elec:{name:'전기',icon:'⚡',color:'#e8c21a',desc:'코인을 벌고 합체해요'},
  ghost:{name:'고스트',icon:'👻',color:'#735797',desc:'되살아나고 전투 시작에 방해해요'},
  dragon:{name:'드래곤',icon:'🐉',color:'#6f35fc',desc:'싸울수록 커져요'},
  rock:{name:'바위·땅',icon:'🪨',color:'#b6a136',desc:'맞을수록 단단해져요'},
  bug:{name:'벌레',icon:'🐛',color:'#a6b91a',desc:'떼 지어 강해지고 진화를 좋아해요'}
};
const BG_KW={taunt:['막아서기','🛡️','적은 막아서기 포켓몬부터 공격해야 해요.'],shield:['방어막','💠','처음 받는 피해를 한 번 막아요.'],poison:['맹독','☠️','이 포켓몬에게 피해를 입은 포켓몬은 바로 쓰러져요.'],
  wf:['연속공격','💨','한 차례에 두 번 공격해요.'],cleave:['휩쓸기','🌀','공격할 때 대상의 양옆도 함께 피해를 입어요.'],reborn:['기사회생','✨','처음 쓰러지면 체력 1로 다시 일어나요.'],mag:['합체','🧲','낼 때 내 전기 포켓몬과 합쳐질 수 있어요(능력치·효과를 더함).']};
/* 수치 표기: n 공통 수치, a/h 공격/체력 */
const BG_CARDS=[
  // ---- 🔥 불꽃: 공격력 키우기 ----
  {id:'charmander',name:'파이리',dex:4,evo:['리자드',5],t:'fire',tier:1,a:3,h:1,fx:{end:[{k:'buff',to:'randOther',type:'fire',a:1,h:1}]},text:'턴 끝: 다른 불꽃 포켓몬 하나 +1/+1'},
  {id:'vulpix',name:'식스테일',dex:37,evo:['나인테일',38],t:'fire',tier:1,a:2,h:2,fx:{dr:[{k:'buff',to:'rand',a:2}]},text:'쓰러지면: 내 포켓몬 하나 공격 +2'},
  {id:'cyndaquil',name:'브케인',dex:155,evo:['마그케인',156],t:'fire',tier:2,a:2,h:3,fx:{play:[{k:'buff',to:'right',a:3}]},text:'등장: 오른쪽 포켓몬 공격 +3'},
  {id:'ponyta',name:'포니타',dex:77,evo:['날쌩마',78],t:'fire',tier:2,a:3,h:3,fx:{playType:{type:'fire',fx:[{k:'buff',to:'self',a:1,h:1}]}},text:'다른 불꽃 포켓몬을 낼 때마다 +1/+1'},
  {id:'growlithe',name:'가디',dex:58,evo:['윈디',59],t:'fire',tier:3,a:3,h:4,fx:{play:[{k:'buff',to:'allOther',type:'fire',a:2,h:1}]},text:'등장: 다른 불꽃 포켓몬 모두 +2/+1'},
  {id:'magmar',name:'마그마',dex:126,t:'fire',tier:4,a:5,h:4,fx:{atk:[{k:'buff',to:'allOther',type:'fire',a:2,perm:0}]},text:'공격할 때마다 다른 불꽃 포켓몬 모두 공격 +2 (이번 전투)'},
  {id:'typhlosion',name:'블레이범',dex:157,t:'fire',tier:5,a:6,h:6,fx:{end:[{k:'buff',to:'all',type:'fire',a:2,h:1}]},text:'턴 끝: 내 불꽃 포켓몬 모두 +2/+1'},
  {id:'moltres',name:'파이어',dex:146,t:'fire',tier:6,a:6,h:8,fx:{soc:[{k:'doubleAtk',type:'fire'}]},text:'전투 시작: 내 불꽃 포켓몬 모두 공격 2배'},
  // ---- 💧 물: 체력·막아서기·방어막 ----
  {id:'squirtle',name:'꼬부기',dex:7,evo:['어니부기',8],t:'water',tier:1,a:1,h:4,kw:['taunt'],text:'막아서기'},
  {id:'psyduck',name:'고라파덕',dex:54,evo:['골덕',55],t:'water',tier:1,a:2,h:3,fx:{hurt:[{k:'buff',to:'self',a:1,perm:0}]},text:'맞고 버틸 때마다 공격 +1 (이번 전투)'},
  {id:'shellder',name:'셀러',dex:90,evo:['파르셀',91],t:'water',tier:2,a:2,h:2,kw:['taunt','shield'],text:'막아서기 · 방어막'},
  {id:'seel',name:'쥬쥬',dex:86,evo:['쥬레곤',87],t:'water',tier:2,a:2,h:4,fx:{play:[{k:'kw',to:'randOther',type:'water',kw:'shield'}]},text:'등장: 다른 물 포켓몬 하나에게 방어막'},
  {id:'staryu',name:'별가사리',dex:120,evo:['아쿠스타',121],t:'water',tier:3,a:2,h:5,fx:{end:[{k:'buff',to:'all',type:'water',h:2}]},text:'턴 끝: 내 물 포켓몬 모두 체력 +2'},
  {id:'krabby',name:'크랩',dex:98,evo:['킹크랩',99],t:'water',tier:4,a:4,h:6,fx:{end:[{k:'buff',to:'all',kwHas:'taunt',a:1,h:2}]},text:'턴 끝: 내 막아서기 포켓몬 모두 +1/+2'},
  {id:'lapras',name:'라프라스',dex:131,t:'water',tier:5,a:5,h:8,kw:['taunt'],fx:{soc:[{k:'kw',to:'all',type:'water',kw:'shield'}]},text:'막아서기 · 전투 시작: 내 물 포켓몬 모두 방어막'},
  {id:'suicune',name:'스이쿤',dex:245,t:'water',tier:6,a:6,h:12,fx:{end:[{k:'buff',to:'all',a:1,h:3}]},text:'턴 끝: 내 포켓몬 모두 +1/+3'},
  // ---- 🌱 풀: 쓰러지면 소환 ----
  {id:'chikorita',name:'치코리타',dex:152,evo:['베이리프',153],t:'grass',tier:1,a:2,h:1,fx:{dr:[{k:'summon',id:'sprout',n:1}]},text:'쓰러지면: 통통코(1/1) 소환'},
  {id:'bulbasaur',name:'이상해씨',dex:1,evo:['이상해풀',2],t:'grass',tier:1,a:1,h:3,fx:{dr:[{k:'buff',to:'rand',a:1,h:1,perm:1}]},text:'쓰러지면: 내 포켓몬 하나 +1/+1 (계속)'},
  {id:'paras',name:'파라스',dex:46,evo:['파라섹트',47],t:'grass',tier:2,a:2,h:3,fx:{avenge:{n:1,fx:[{k:'buff',to:'all',type:'grass',a:1,h:1,perm:0}]}},text:'원수 갚기(1): 내 풀 포켓몬 모두 +1/+1 (이번 전투)'},
  {id:'exeggcute',name:'아라리',dex:102,evo:['나시',103],t:'grass',tier:3,a:2,h:2,fx:{dr:[{k:'summon',id:'sprout2',n:2}]},text:'쓰러지면: 통통코(2/2) 2마리 소환'},
  {id:'oddish',name:'뚜벅쵸',dex:43,evo:['냄새꼬',44],t:'grass',tier:3,a:3,h:3,fx:{play:[{k:'giveDr',to:'adj',dr:'sprout'}]},text:'등장: 양옆 포켓몬에게 "쓰러지면: 통통코(1/1) 소환" 붙이기'},
  {id:'vileplume',name:'라플레시아',dex:45,t:'grass',tier:4,a:4,h:5,fx:{dr:[{k:'buff',to:'all',a:3,h:3,perm:0}]},text:'쓰러지면: 내 포켓몬 모두 +3/+3 (이번 전투)'},
  {id:'meganium',name:'메가니움',dex:154,t:'grass',tier:5,a:5,h:7,fx:{aura:[{k:'drTwice'}]},text:'내 "쓰러지면" 효과가 두 번 발동'},
  {id:'celebi',name:'세레비',dex:251,t:'grass',tier:6,a:6,h:6,fx:{dr:[{k:'copyBest'}]},text:'쓰러지면: 내 가장 센 포켓몬과 똑같은 포켓몬 소환'},
  // ---- ⚡ 전기: 코인·합체 ----
  {id:'pikachu',name:'피카츄',dex:25,evo:['라이츄',26],t:'elec',tier:1,a:2,h:2,fx:{play:[{k:'goldNext',n:1}]},text:'등장: 다음 턴 코인 +1'},
  {id:'magnemite',name:'코일',dex:81,evo:['레어코일',82],t:'elec',tier:1,a:1,h:3,kw:['mag'],text:'합체'},
  {id:'voltorb',name:'찌리리공',dex:100,evo:['붐볼',101],t:'elec',tier:2,a:3,h:2,fx:{dr:[{k:'dmgAll',n:1}]},text:'쓰러지면: 적 포켓몬 모두에게 피해 1'},
  {id:'mareep',name:'메리프',dex:179,evo:['보송송',180],t:'elec',tier:2,a:2,h:3,fx:{play:[{k:'shopBuff',type:'elec',a:1,h:1}]},text:'등장: 이번 판 상점의 전기 포켓몬 +1/+1'},
  {id:'elekid',name:'에레키드',dex:239,evo:['에레브',125],t:'elec',tier:3,a:3,h:4,fx:{playType:{type:'elec',fx:[{k:'goldNow',n:1,once:1}]}},text:'다른 전기 포켓몬을 낼 때 코인 +1 (턴마다 한 번)'},
  {id:'jolteon',name:'쥬피썬더',dex:135,t:'elec',tier:4,a:4,h:6,kw:['wf'],fx:{end:[{k:'freeRoll',n:1}]},text:'연속공격 · 턴 끝: 다음 턴 새로고침 1번 무료'},
  {id:'raikou',name:'라이코',dex:243,t:'elec',tier:5,a:5,h:5,fx:{play:[{k:'buff',to:'allOther',type:'elec',a:2,h:2},{k:'shopBuff',type:'elec',a:1,h:1}]},text:'등장: 다른 전기 포켓몬 모두 +2/+2 · 상점의 전기 포켓몬 +1/+1'},
  {id:'zapdos',name:'썬더',dex:145,t:'elec',tier:6,a:7,h:8,kw:['mag','shield','wf'],text:'합체 · 방어막 · 연속공격'},
  // ---- 👻 고스트·에스퍼: 되살아나기·방해 ----
  {id:'gastly',name:'고오스',dex:92,evo:['고우스트',93],t:'ghost',tier:1,a:2,h:2,kw:['reborn'],text:'기사회생'},
  {id:'abra',name:'캐이시',dex:63,evo:['윤겔라',64],t:'ghost',tier:1,a:1,h:3,fx:{soc:[{k:'debuff',to:'randFoe',a:3}]},text:'전투 시작: 적 하나 공격 -3'},
  {id:'drowzee',name:'슬리프',dex:96,evo:['슬리퍼',97],t:'ghost',tier:2,a:3,h:4,fx:{soc:[{k:'debuff',to:'topFoe',a:3}]},text:'전투 시작: 공격이 가장 높은 적 공격 -3'},
  {id:'misdreavus',name:'무우마',dex:200,t:'ghost',tier:3,a:4,h:3,kw:['reborn'],fx:{reborn:[{k:'buff',to:'self',a:3,perm:0}]},text:'기사회생 · 되살아나면 공격 +3'},
  {id:'haunter2',name:'팬텀',dex:94,t:'ghost',tier:4,a:5,h:4,fx:{dr:[{k:'dmgRand',n:6}]},text:'쓰러지면: 적 하나에게 피해 6'},
  {id:'espeon',name:'에브이',dex:196,t:'ghost',tier:5,a:6,h:7,fx:{soc:[{k:'debuff',to:'randFoe',a:4,times:2}]},text:'전투 시작: 적 둘 공격 -4'},
  {id:'mewtwo',name:'뮤츠',dex:150,t:'ghost',tier:6,a:8,h:10,fx:{soc:[{k:'zeroTop'}]},text:'전투 시작: 공격이 가장 높은 적의 공격 0'},
  // ---- 🐉 드래곤: 싸울수록 성장 ----
  {id:'dratini',name:'미뇽',dex:147,evo:['신뇽',148],t:'dragon',tier:1,a:1,h:3,fx:{kill:[{k:'buff',to:'self',a:1,h:1,perm:1}]},text:'적을 쓰러뜨리면 +1/+1 (계속)'},
  {id:'magikarp',name:'잉어킹',dex:129,evo:['갸라도스',130],t:'dragon',tier:1,a:1,h:2,fx:{end:[{k:'buff',to:'self',a:1}]},text:'턴 끝: 공격 +1'},
  {id:'horsea',name:'쏘드라',dex:116,evo:['시드라',117],t:'dragon',tier:2,a:2,h:4,fx:{atk:[{k:'buff',to:'self',a:1,perm:0}]},text:'공격할 때마다 공격 +1 (이번 전투)'},
  {id:'aerodactyl',name:'프테라',dex:142,t:'dragon',tier:3,a:3,h:4,kw:['wf'],fx:{kill:[{k:'buff',to:'self',a:1,perm:1}]},text:'연속공격 · 적을 쓰러뜨리면 공격 +1 (계속)'},
  {id:'gyarados',name:'갸라도스',dex:130,t:'dragon',tier:4,a:5,h:6,fx:{end:[{k:'buff',to:'all',type:'dragon',a:1}]},text:'턴 끝: 내 드래곤 포켓몬 모두 공격 +1'},
  {id:'kingdra',name:'킹드라',dex:230,t:'dragon',tier:5,a:6,h:7,fx:{kill:[{k:'buff',to:'allOther',type:'dragon',a:1,h:1,perm:1}]},text:'적을 쓰러뜨리면 다른 드래곤 포켓몬 모두 +1/+1 (계속)'},
  {id:'dragonite',name:'망나뇽',dex:149,t:'dragon',tier:6,a:7,h:8,kw:['cleave'],fx:{kill:[{k:'buff',to:'self',a:2,h:2,perm:1}]},text:'휩쓸기 · 적을 쓰러뜨리면 +2/+2 (계속)'},
  // ---- 🪨 바위·땅: 맞을수록 단단 ----
  {id:'geodude',name:'꼬마돌',dex:74,evo:['데구리',75],t:'rock',tier:1,a:1,h:2,fx:{hurt:[{k:'buff',to:'self',h:1}]},text:'맞고 버틸 때마다 체력 +1 (계속)'},
  {id:'sandshrew',name:'모래두지',dex:27,evo:['고지',28],t:'rock',tier:1,a:2,h:3,fx:{end:[{k:'buff',to:'randOther',type:'rock',h:2}]},text:'턴 끝: 다른 바위·땅 포켓몬 하나 체력 +2'},
  {id:'diglett',name:'디그다',dex:50,evo:['닥트리오',51],t:'rock',tier:2,a:3,h:2,fx:{soc:[{k:'dmgRand',n:2}]},text:'전투 시작: 적 하나에게 피해 2'},
  {id:'rhyhorn',name:'뿔카노',dex:111,evo:['코뿔리',112],t:'rock',tier:2,a:2,h:4,kw:['taunt'],fx:{play:[{k:'buff',to:'adj',h:2}]},text:'막아서기 · 등장: 양옆 포켓몬 체력 +2'},
  {id:'cubone',name:'탕구리',dex:104,evo:['텅구리',105],t:'rock',tier:3,a:3,h:4,fx:{avenge:{n:1,fx:[{k:'buff',to:'all',type:'rock',a:1,perm:0}]}},text:'원수 갚기(1): 내 바위·땅 포켓몬 모두 공격 +1 (이번 전투)'},
  {id:'onix',name:'롱스톤',dex:95,evo:['강철톤',208],t:'rock',tier:3,a:2,h:7,kw:['taunt'],fx:{end:[{k:'buff',to:'self',h:2}]},text:'막아서기 · 턴 끝: 체력 +2'},
  {id:'golem',name:'딱구리',dex:76,t:'rock',tier:4,a:4,h:6,fx:{dr:[{k:'dmgAll',n:2}]},text:'쓰러지면: 적 모두에게 피해 2'},
  {id:'donphan',name:'코리갑',dex:232,t:'rock',tier:5,a:5,h:6,kw:['cleave'],fx:{hurt:[{k:'buff',to:'self',h:1}]},text:'휩쓸기 · 맞고 버틸 때마다 체력 +1 (계속)'},
  {id:'tyranitar',name:'마기라스',dex:248,t:'rock',tier:6,a:5,h:8,fx:{soc:[{k:'atkFromHp',type:'rock'}]},text:'전투 시작: 내 바위·땅 포켓몬 모두 공격 + (체력의 절반)'},
  // ---- 🐛 벌레: 떼 짓기 · 진화 ----
  {id:'caterpie',name:'캐터피',dex:10,evo:['단데기',11],t:'bug',tier:1,a:1,h:2,fx:{playType:{type:'bug',fx:[{k:'buff',to:'self',a:1,h:1}]}},text:'다른 벌레 포켓몬을 낼 때마다 +1/+1'},
  {id:'ledyba',name:'레디바',dex:165,evo:['레디안',166],t:'bug',tier:1,a:2,h:1,fx:{sell:[{k:'buff',to:'all',type:'bug',a:1,h:1}]},text:'팔면: 내 벌레 포켓몬 모두 +1/+1'},
  {id:'weedle',name:'뿔충이',dex:13,evo:['딱충이',14],t:'bug',tier:2,a:1,h:1,kw:['poison'],text:'맹독'},
  {id:'spinarak',name:'페이검',dex:167,evo:['아리아도스',168],t:'bug',tier:2,a:2,h:3,fx:{dr:[{k:'summon',id:'spinlet',n:1}]},text:'쓰러지면: 아기 페이검(1/1 맹독) 소환'},
  {id:'venonat',name:'콘팡',dex:48,evo:['도나리',49],t:'bug',tier:3,a:3,h:3,fx:{evo:[{k:'buff',to:'all',type:'bug',a:2,h:2}]},text:'내가 진화시킬 때마다 내 벌레 포켓몬 모두 +2/+2'},
  {id:'scyther',name:'스라크',dex:123,evo:['핫삼',212],t:'bug',tier:3,a:3,h:3,fx:{play:[{k:'buffPerType',type:'bug',a:1,h:1}]},text:'등장: 다른 벌레 포켓몬 수만큼 +1/+1'},
  {id:'pinsir',name:'쁘사이저',dex:127,t:'bug',tier:4,a:5,h:5,fx:{atk:[{k:'buff',to:'allOther',type:'bug',a:1,h:1,perm:0}]},text:'공격할 때마다 다른 벌레 포켓몬 모두 +1/+1 (이번 전투)'},
  {id:'forretress',name:'쏘콘',dex:205,t:'bug',tier:5,a:4,h:8,kw:['taunt'],fx:{dr:[{k:'dmgAll',n:3}]},text:'막아서기 · 쓰러지면: 적 모두에게 피해 3'},
  {id:'heracross',name:'헤라크로스',dex:214,t:'bug',tier:6,a:7,h:7,fx:{soc:[{k:'swarm',type:'bug'}]},text:'전투 시작: 내 벌레 포켓몬 수만큼 벌레 모두 +N/+N (이번 전투)'},
  // ---- 노말: 어느 진에나 ----
  {id:'rattata',name:'꼬렛',dex:19,evo:['레트라',20],tier:1,a:2,h:2,fx:{dr:[{k:'summon',id:'rattling',n:1}]},text:'쓰러지면: 아기 꼬렛(1/1) 소환'},
  {id:'eevee',name:'이브이',dex:133,tier:1,a:2,h:3,fx:{play:[{k:'becomeMajor'}]},text:'등장: 내 진에 가장 많은 타입이 돼요'},
  {id:'pidgey',name:'구구',dex:16,evo:['피죤',17],tier:2,a:2,h:3,kw:['wf'],text:'연속공격'},
  {id:'ditto',name:'메타몽',dex:132,tier:2,a:2,h:2,fx:{play:[{k:'copyShop'}]},text:'등장: 상점 포켓몬 하나를 복사해 손으로'},
  {id:'chansey',name:'럭키',dex:113,evo:['해피너스',242],tier:3,a:1,h:8,kw:['taunt'],text:'막아서기'},
  {id:'tauros',name:'켄타로스',dex:128,tier:4,a:5,h:5,kw:['cleave'],text:'휩쓸기'},
  {id:'snorlax',name:'잠만보',dex:143,tier:5,a:4,h:12,kw:['taunt'],fx:{hurt:[{k:'buff',to:'self',a:1,perm:0}]},text:'막아서기 · 맞고 버틸 때마다 공격 +1 (이번 전투)'},
  {id:'hooh',name:'칠색조',dex:250,tier:6,a:7,h:7,kw:['reborn'],fx:{reborn:[{k:'buff',to:'all',a:2,h:2,perm:0}]},text:'기사회생 · 되살아나면 내 포켓몬 모두 +2/+2 (이번 전투)'},
  // ---- 소환되는 작은 포켓몬 (상점에는 안 나옴, 1등급으로 셈) ----
  {id:'sprout',name:'통통코',dex:187,t:'grass',tier:1,a:1,h:1,token:true,text:''},
  {id:'sprout2',name:'통통코',dex:187,t:'grass',tier:1,a:2,h:2,token:true,text:''},
  {id:'rattling',name:'아기 꼬렛',dex:19,tier:1,a:1,h:1,token:true,text:''},
  {id:'spinlet',name:'아기 페이검',dex:167,t:'bug',tier:1,a:1,h:1,kw:['poison'],token:true,text:'맹독'},
  {id:'reward',name:'진화 보상',dex:0,tier:0,a:0,h:0,token:true,spell:true,text:'한 등급 위 포켓몬 3마리 중 하나를 골라요'}
];
const BG_CARD=Object.fromEntries(BG_CARDS.map(c=>[c.id,c]));
/* 하스스톤 전장 숫자 (hearthstone.wiki.gg 기준) */
const BG_RULES={players:8,hp:30,boardMax:7,handMax:10,buy:3,sell:1,roll:1,goldStart:3,goldMax:10,
  upBase:{2:5,3:7,4:8,5:11,6:11},shopSize:{1:3,2:4,3:4,4:5,5:5,6:6},copies:{1:15,2:15,3:13,4:11,5:9,6:7},
  typesPerGame:5,earlyCap:15,noRematch:3,evoReward:'up'};
/* 도전 단계(하데스 '징벌의 서약' 방식): 사람 플레이어에게만 붙는 제약, 단계가 오르면 앞 단계 것도 모두 붙는다. AI는 그대로 */
const BG_CHAL=[null,
  {icon:'💔',text:'시작 체력 -5'},
  {icon:'🛡️',text:'트레이너 방어도가 없어요'},
  {icon:'🪙',text:'포켓몬을 팔아도 코인을 못 받아요'},
  {icon:'🔄',text:'새로고침이 2코인이에요'},
  {icon:'🎁',text:'진화 보상이 한 등급 위가 아니라 지금 상점 등급에서 나와요'},
  {icon:'⬆️',text:'상점 등급 올리는 값 +1'},
];
/* 조정값 한곳(E2): 규칙 숫자는 BG_RULES, 나머지 흩어졌던 숫자는 여기. 값은 옮기기 전과 같아요 */
const BG_TUNING={rules:BG_RULES,
  chalHp:5,chalRoll:1,chalUp:1,       /* 도전 1·4·6단계: 체력 -5, 새로고침 +1, 등급 값 +1 */
  upDecay:1,                          /* 턴마다 등급 올리는 값 -1 */
  lateCap:99,                         /* 누가 탈락한 뒤 피해 상한(사실상 없음) */
  pairTries:40,                       /* 상대 짝 찾기 시도 횟수 */
  prize:[0,100,70,55,45,25,20,15,10], /* 등수별 코인(0은 안 씀) */
  prizeMin:10,chalMul:0.25};          /* 도전 1단계마다 보상 +25% */
/* (F1) 지닌 물건 — 하스스톤 전장 '장신구'처럼 판 중간에 고르는 물건. 모두(AI도) rounds 라운드 시작에 offer개 중 1개.
   on.items가 꺼져 있으면 전혀 안 나옴. 시점: turn(턴 시작: gold 코인, roll 무료 새로고침) · end(턴 끝 효과) · soc(전투 시작 효과, perm:0이면 그 전투만)
   ai: AI가 고를 때 점수(무작위로 고른 시뮬에서 잰 평균 등수 순) + 난수 0~1.5 */
BG_TUNING.on={items:true};BG_TUNING.itemRounds=[6,10];BG_TUNING.itemOffer=3;
const BG_ITEMS=[
  {id:'leftovers',g:1,name:'먹다남은음식',img:'relic-leftovers',end:[{k:'buff',to:'randN',n:3,h:1}],text:'턴이 끝날 때 무작위 내 포켓몬 3마리 체력 +1',ai:4.6},
  {id:'amuletcoin',g:1,name:'부적금화',img:'relic-amuletcoin',gold:1,text:'턴이 시작될 때 코인 +1',ai:4.4},
  {id:'quickclaw',g:1,name:'선제공격손톱',img:'relic-quickclaw',soc:[{k:'buff',to:'randN',n:1,a:4,perm:0}],text:'전투 시작에 무작위 내 포켓몬 1마리 이번 전투 공격 +4',ai:4.4},
  {id:'focussash',g:1,name:'기합의띠',img:'focus-sash',soc:[{k:'kw',to:'randN',n:1,kw:'shield'}],text:'전투 시작에 무작위 내 포켓몬 1마리 방어막',ai:4.5},
  {id:'expshare',g:1,name:'학습장치',img:'relic-expshare',roll:1,text:'턴이 시작될 때 무료 새로고침 1번',ai:4.4},
  {id:'shellbell',g:1,name:'조개껍질방울',img:'relic-shellbell',end:[{k:'buff',to:'randN',n:1,a:1,h:2}],text:'턴이 끝날 때 무작위 내 포켓몬 1마리 공격 +1 체력 +2',ai:4.6},
  {id:'lifeorb',g:2,name:'생명의구슬',img:'relic-lifeorb',soc:[{k:'buff',to:'all',a:3,perm:0}],text:'전투 시작에 내 포켓몬 모두 이번 전투 공격 +3',ai:7.6},
  {id:'assaultvest',g:2,name:'돌격조끼',img:'relic-assaultvest',soc:[{k:'buff',to:'all',h:4,perm:0}],text:'전투 시작에 내 포켓몬 모두 이번 전투 체력 +4',ai:7.5},
  {id:'choiceband',g:2,name:'구애머리띠',img:'relic-choiceband',end:[{k:'buff',to:'all',a:1}],text:'턴이 끝날 때 내 포켓몬 모두 공격 +1',ai:7.3},
  {id:'kingsrock',g:2,name:'왕의징표석',img:'relic-kingsrock',soc:[{k:'dmgAll',n:3}],text:'전투 시작에 상대 포켓몬 모두에게 3 피해',ai:7.3},
  {id:'rockyhelmet',g:2,name:'울퉁불퉁멧',img:'relic-rockyhelmet',soc:[{k:'kw',to:'randN',n:2,kw:'shield'}],text:'전투 시작에 무작위 내 포켓몬 2마리 방어막',ai:7.3},
  {id:'luckyegg',g:2,name:'행복의알',img:'relic-luckyegg',gold:3,text:'턴이 시작될 때 코인 +3',ai:7.1}];
const BG_ITEM=Object.fromEntries(BG_ITEMS.map(x=>[x.id,x]));
/* 트레이너(영웅): 능력 + 방어도(센 능력일수록 적게) — 방어도는 tools/test/bg.sim.js 로 맞춘다 */
const BG_TRAINERS=[
  {id:'brock',name:'웅',img:'tr:brock',armor:6,power:{cost:1,kind:'target',fx:[{k:'fossil'}]},text:'(1코인) 화석 복원: 내 포켓몬 하나를 보내고, 그보다 한 등급 위 포켓몬 3마리 중 하나를 골라 받아요'},
  {id:'misty',name:'이슬',img:'tr:misty',armor:0,power:{cost:2,kind:'now',fx:[{k:'tide'}]},text:'(2코인) 끌어당기는 물살: 상점을 내가 가진 포켓몬과 같은 종류로 다시 채워요'},
  {id:'surge',name:'마티스',img:'tr:ltsurge',armor:10,power:{kind:'passive',fx:[]},text:'(늘) 전기 충격: 전투 시작에 상대 포켓몬에게 1 피해를 (상점 등급+1)번 무작위로 (방어막도 깨요)'},
  {id:'erika',name:'민화',img:'tr:erika',armor:12,power:{kind:'passive',fx:[{k:'firstDrTwice'}]},text:'(늘) 전투마다 처음 발동하는 "쓰러지면"이 두 번'},
  {id:'koga',name:'독수',img:'tr:koga',armor:4,power:{kind:'passive',fx:[]},text:'(늘) 독침 반격: 전투마다 내 포켓몬이 처음 쓰러지면, 쓰러뜨린 포켓몬도 함께 쓰러져요'},
  {id:'sabrina',name:'초련',img:'tr:sabrina',armor:7,power:{cost:0,kind:'target',fx:[{k:'swapAH'}]},text:'(0코인) 뒤바꾸기: 내 포켓몬 하나의 공격과 체력을 서로 맞바꾸고 +1/+1'},
  {id:'blaine',name:'강연',img:'tr:blaine',armor:11,power:{cost:1,kind:'now',fx:[{k:'quiz'}]},text:'(1코인) 불꽃 퀴즈: 상점 포켓몬 하나가 무작위로 걸려요 — 맞히면(3번에 2번) 공짜로 손에, 틀리면 사라져요'},
  {id:'bugsy',name:'호일',img:'tr:bugsy',armor:1,unlock:{games:2},power:{kind:'passive',fx:[]},text:'(늘) 진화한 포켓몬을 내면 진화 보상을 두 장 받아요'},
  {id:'clair',name:'이향',img:'tr:clair',armor:0,unlock:{top4:1},power:{kind:'passive',fx:[]},text:'(늘) 턴이 시작될 때 상점 마지막 칸에는 한 등급 위 포켓몬이 나와요'},
  {id:'giovanni',name:'비주기',img:'tr:giovanni',armor:11,power:{kind:'passive',fx:[]},text:'(늘) 로켓단 자금: 포켓몬을 2코인에 사요 · 대신 새로고침 2코인, 등급 올리는 값 +1'},
  {id:'pryce',name:'류옹',img:'tr:pryce',armor:10,unlock:{games:4},power:{kind:'passive',fx:[]},text:'(늘) 꽁꽁 숙성: 얼려 둔 상점 포켓몬은 다음 턴에 +2/+2 (계속 얼리면 계속 커져요)'},
  {id:'karen',name:'카렌',img:'tr:karen',armor:6,unlock:{top4:3},power:{cost:1,kind:'target',fx:[{k:'sacrifice'}]},text:'(1코인) 떠나보내기: 내 포켓몬 하나를 보내고, 그 공격·체력의 1.5배를 남은 포켓몬들에게 1씩 무작위로 나눠 줘요'}
];
/* AI 성격 — 사람 공략(레벨 곡선·체력을 자원으로)에서 가져온 것 */
const BG_STYLES=[
  {id:'standard',name:'표준 곡선',curve:{2:2,3:5,4:7,5:9,6:11},greed:0.5},
  {id:'tempo',name:'전투 우선',curve:{2:3,3:6,4:8,5:10,6:12},greed:0.25},
  {id:'greedy',name:'빠른 등급',curve:{2:2,3:4,4:6,5:8,6:10},greed:0.8},
  {id:'triple',name:'진화 노림',curve:{2:3,3:5,4:7,5:10,6:12},greed:0.45,pairBonus:1.6}
];
/* ============================================================
   포켓몬 전장 엔진 — window.BG (화면 없음 · Node 시뮬레이터에서도 씀)
   한 판 G 는 JSON 으로 저장할 수 있게 순수 데이터만 담는다.
   AI: 사람 공략의 레벨 곡선 + 체력을 자원으로 + 배치는 전투를 미리 여러 번 돌려 고른다(밥의 친구 방식).
       미리 돌릴 때마다 난수 씨앗을 새로 뽑는다(같은 난수를 이어 쓰면 미래가 새어 나옴 — 논문의 함정).
   ============================================================ */
(function(root){
'use strict';
const R=BG_RULES,T=BG_TUNING,CARD=BG_CARD;
let G=null;
function rnd(){G.rs=G.rs+0x6D2B79F5|0;let t=Math.imul(G.rs^G.rs>>>15,1|G.rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
function rngFrom(seed){let s=seed>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const seed32=()=>Math.floor(rnd()*4294967296);
const pickR=(a,r)=>a[Math.floor(r()*a.length)];
const shuffleR=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};

/* ---------- 포켓몬 한 마리 ---------- */
function mk(id){const c=CARD[id];const kw={};(c.kw||[]).forEach(k=>kw[k]=1);return{u:++G.uid,id,a:c.a,h:c.h,kw,t:c.t||'',ev:0};}
const nameOf=m=>{const c=CARD[m.id];return m.ev?(c.evo?c.evo[0]:'✨'+c.name):c.name;};
const dexOf=m=>{const c=CARD[m.id];return m.ev&&c.evo?c.evo[1]:c.dex;};
const tierOf=m=>CARD[m.id].tier||1;
/* 효과 목록: [효과배열, 배수] — 진화하면 2배, 합체한 포켓몬 효과도 함께 */
function fxOf(m,key){const out=[];const add=(id,ev)=>{const f=CARD[id].fx;if(f&&f[key])out.push([f[key],ev?2:1]);};add(m.id,m.ev);(m.mg||[]).forEach(x=>add(x.id,x.ev));
  if(key==='dr'&&m.dr)m.dr.forEach(t=>out.push([[{k:'summon',id:t,n:1}],1]));return out;}
const hasFx=m=>!!CARD[m.id].fx||!!(m.mg&&m.mg.length)||!!(m.dr&&m.dr.length);

/* ---------- 대상 고르기 ---------- */
function sel(e,ctx){const L=ctx.ally,self=ctx.self,r=ctx.rng;
  const ok=x=>x&&x.h>0&&(!e.type||x.t===e.type)&&(!e.kwHas||x.kw[e.kwHas]);
  const base=L.filter(ok);const i=L.indexOf(self);
  switch(e.to){
    case 'self':return self&&self.h>0?[self]:[];
    case 'right':return ok(L[i+1])?[L[i+1]]:[];
    case 'adj':return[L[i-1],L[i+1]].filter(x=>x&&x.h>0);
    case 'randOther':{const c=base.filter(x=>x!==self);return c.length?[pickR(c,r)]:[];}
    case 'rand':{const c=base.filter(x=>x!==self);return c.length?[pickR(c,r)]:[];}
    case 'allOther':return base.filter(x=>x!==self);
    case 'all':return base;
    case 'randN':return shuffleR(base.slice(),r).slice(0,e.n||1);
    case 'target':return ctx.target&&ok(ctx.target)?[ctx.target]:[];
    case 'randFoe':{const c=(ctx.foe||[]).filter(x=>x.h>0);return c.length?[pickR(c,r)]:[];}
    case 'topFoe':{const c=(ctx.foe||[]).filter(x=>x.h>0);if(!c.length)return[];const m=Math.max(...c.map(x=>x.a));return[pickR(c.filter(x=>x.a===m),r)];}
  }return[];}

/* ---------- 효과 실행 (상점·전투 공통) ---------- */
function addStats(x,a,h,ctx,perm){x.a+=a;x.h+=h;if(ctx.cb&&perm&&x.src&&ctx.cb.perm){const s=ctx.cb.perm[x.side];const m=s&&s.find(y=>y.u===x.src);if(m){m.a+=a;m.h+=h;}}}
function doFx(list,k,ctx){const P=ctx.P;
  for(const e of list){switch(e.k){
    case 'buff':sel(e,ctx).forEach(x=>addStats(x,(e.a||0)*k,(e.h||0)*k,ctx,e.perm!==0));break;
    case 'kw':for(let n=0;n<k;n++)sel(e,ctx).forEach(x=>x.kw[e.kw]=1);break;
    case 'debuff':for(let n=0;n<(e.times||1);n++)sel(e,ctx).forEach(x=>x.a=Math.max(0,x.a-e.a*k));break;
    case 'doubleAtk':ctx.ally.filter(x=>x.h>0&&x.t===e.type).forEach(x=>x.a*=k>1?3:2);break;
    case 'zeroTop':for(let n=0;n<k;n++){const c=(ctx.foe||[]).filter(x=>x.h>0&&x.a>0);if(c.length){const m=Math.max(...c.map(x=>x.a));pickR(c.filter(x=>x.a===m),ctx.rng).a=0;}}break;
    case 'summon':for(let n=0;n<e.n*k;n++)summon(ctx,e.id);break;
    case 'giveDr':for(let n=0;n<k;n++)sel(e,ctx).forEach(x=>(x.dr||(x.dr=[])).push(e.dr));break;
    case 'copyBest':for(let n=0;n<k;n++){const c=ctx.ally.filter(x=>x.h>0&&x.id!=='celebi');if(c.length){const b=c.reduce((p,q)=>q.a+q.h>p.a+p.h?q:p);summon(ctx,null,b);}}break;
    case 'dmgAll':if(ctx.cb)(ctx.foe||[]).filter(x=>x.h>0).forEach(x=>ctx.cb.hit(x,e.n*k,null));break;
    case 'dmgRand':if(ctx.cb){const c=(ctx.foe||[]).filter(x=>x.h>0);if(c.length)ctx.cb.hit(pickR(c,ctx.rng),e.n*k,null);}break;
    case 'goldNext':if(P)P.goldNext+=e.n*k;break;
    case 'goldNow':if(P&&!(e.once&&ctx.self.onceR===G.round)){P.gold+=e.n*k;ctx.self.onceR=G.round;}break;
    case 'freeRoll':if(P)P.freeRolls+=e.n*k;break;
    case 'shopBuff':if(P){const b=P.shopBuff[e.type]||(P.shopBuff[e.type]={a:0,h:0});b.a+=e.a*k;b.h+=e.h*k;P.shop.filter(x=>x.t===e.type).forEach(x=>{x.a+=e.a*k;x.h+=e.h*k;});}break;
    case 'becomeMajor':{const cnt={};ctx.ally.forEach(x=>{if(x!==ctx.self&&x.t)cnt[x.t]=(cnt[x.t]||0)+1;});const best=Object.entries(cnt).sort((p,q)=>q[1]-p[1])[0];if(best)ctx.self.t=best[0];break;}
    case 'copyShop':if(P)for(let n=0;n<k;n++){const c=P.shop.filter(x=>x.id!=='ditto');if(P.hand.length>=R.handMax||!c.length)break;const b=c.reduce((p,q)=>tierOf(q)>tierOf(p)?q:p);const m={...b,kw:{...b.kw},u:++G.uid,nc:1};P.hand.push(m);checkTriple(P);}break;
    case 'rollBuff':if(P){roll(P,true);(e.all?P.shop:P.shop.length?[pickR(P.shop,rnd)]:[]).forEach(x=>{x.a+=e.a;x.h+=e.h;});}break;
    case 'discoverNow':if(P)discover(P,P.tier,'power');break;
    case 'nextPoison':if(P)P.poisonNext=1;break;
    case 'fossil':if(P&&ctx.target){const m=ctx.target,t=Math.min(6,tierOf(m)+1);P.board.splice(P.board.indexOf(m),1);giveBack(m);discover(P,t,'power');}break;
    case 'swapAH':if(ctx.target){const m=ctx.target;[m.a,m.h]=[m.h+1,m.a+1];}break;
    case 'sacrifice':if(P&&ctx.target){const m=ctx.target;P.board.splice(P.board.indexOf(m),1);giveBack(m);const L=P.board;const na=Math.ceil(m.a*1.5),nh=Math.ceil(m.h*1.5);if(L.length)for(let q=0;q<na+nh;q++){const x=L[Math.floor(rnd()*L.length)];if(q<na)x.a++;else x.h++;}}break;
    case 'quiz':if(P&&P.shop.length){const j=Math.floor(rnd()*P.shop.length),m=P.shop[j];P.shop.splice(j,1);
      if(rnd()<2/3&&P.hand.length<R.handMax){P.hand.push(m);P.msg='⭕ 정답! '+nameOf(m)+' 공짜로 손에';checkTriple(P);}else{giveBack(m);P.msg='❌ 땡! '+nameOf(m)+' 사라졌어요';}}break;
    case 'tide':if(P){P.shop.forEach(giveBack);P.shop=[];P.frozen=false;const n=R.shopSize[P.tier];
      const own=[...new Set([...P.hand,...P.board].filter(x=>!x.ev&&!CARD[x.id].token&&x.id!=='reward'&&tierOf(x)<=P.tier).map(x=>x.id))];
      for(let t=0;t<n;t++){const c=own.filter(id=>G.pool[id]>0);if(!c.length)break;const id=pickR(c,rnd);G.pool[id]--;const m=mk(id);const b=P.shopBuff[m.t];if(b){m.a+=b.a;m.h+=b.h;}P.shop.push(m);}
      fillShop(P);}break;
    case 'buffPerType':{const n=ctx.ally.filter(x=>x!==ctx.self&&x.h>0&&x.t===e.type).length;addStats(ctx.self,e.a*n*k,e.h*n*k,ctx,false);break;}
    case 'swarm':{const L=ctx.ally.filter(x=>x.h>0&&x.t===e.type);const n=L.length*k;L.forEach(x=>{x.a+=n;x.h+=n;});break;}
    case 'atkFromHp':ctx.ally.filter(x=>x.h>0&&x.t===e.type).forEach(x=>x.a+=Math.floor(x.h*(k>1?1:.5)));break;
  }}}
function summon(ctx,id,copy){if(ctx.cb)return ctx.cb.summon(ctx,id,copy);const P=ctx.P;if(!P||P.board.length>=R.boardMax)return;
  const m=copy?{...copy,kw:{...copy.kw},u:++G.uid,nc:1}:mk(id);m.nc=1;const i=P.board.indexOf(ctx.self);P.board.splice(i<0?P.board.length:i+1,0,m);}

/* ---------- 자동 전투 ----------
   A,B: {board:[포켓몬], tier, P(없어도 됨)} · opt:{seed, rec(기록), perm(전투 중 "계속" 강화를 진에 남김)}
   결과: {win:0|1|-1(비김), dmg, surv, steps} */
function fight(A,B,opt){opt=opt||{};const rng=rngFrom(opt.seed||1);let nu=0,cur=0,guard=0;
  const sides=[A,B].map((X,s)=>({X,us:X.board.map(m=>({u:m.u,id:m.id,a:m.a,h:m.h,kw:{...m.kw},t:m.t,ev:m.ev,mg:m.mg?m.mg.map(x=>({...x})):null,dr:m.dr?m.dr.slice():null,side:s,src:opt.perm?m.u:0})),ptr:0,erika:X.P&&X.P.tr==='erika',koga:X.P&&X.P.tr==='koga',hurtQ:[]}));
  sides.forEach(S=>S.us.forEach(u=>{const av=CARD[u.id].fx&&CARD[u.id].fx.avenge;if(av)u.avc=av.n;}));
  const steps=[];const snap=()=>sides.map(S=>S.us.map(u=>({u:u.u,id:u.id,a:u.a,h:u.h,kw:Object.keys(u.kw).filter(k=>u.kw[k]),ev:u.ev,t:u.t})));
  const ctxOf=(u,s)=>({self:u,ally:sides[s].us,foe:sides[1-s].us,rng,cb,P:null,side:s});
  const cb={perm:opt.perm?[A.board,B.board]:null,
    hit(x,n,src){if(n<=0||x.h<=0)return;if(x.kw.shield){x.kw.shield=0;return;}x.h-=n;if(src&&src.kw.poison)x.h=Math.min(x.h,0);if(x.h<=0){x.killer=src;}else sides[x.side].hurtQ.push(x);},
    summon(ctx,id,copy){const s=ctx.side,L=sides[s].us;if(L.length>=R.boardMax)return;
      let u;if(copy)u={...copy,kw:{...copy.kw},mg:copy.mg?copy.mg.map(x=>({...x})):null,dr:copy.dr?copy.dr.slice():null,u:'s'+(++nu),side:s,src:0,killer:null};
      else{const c=CARD[id];const kw={};(c.kw||[]).forEach(k=>kw[k]=1);u={u:'s'+(++nu),id,a:c.a,h:c.h,kw,t:c.t||'',ev:0,side:s,src:0};}
      const at=ctx.pos!=null?ctx.pos++:Math.min(L.length,L.indexOf(ctx.self)+1||L.length);L.splice(at,0,u);
      const av=CARD[u.id].fx&&CARD[u.id].fx.avenge;if(av)u.avc=av.n;return u;}};
  /* 발동 기록(opt.rec일 때만): 계산은 그대로, 전후 능력치만 비교해 {칸, 시점, 대상, 변화량}을 남김 — 난수·순서 안 건드림 */
  let pend=[],depth=0;const stOf=()=>{const m=new Map();sides.forEach(S=>S.us.forEach(u=>m.set(u.u,{a:u.a,h:u.h,kw:Object.keys(u.kw).filter(k=>u.kw[k]).join(',')})));return m;};
  const R_=(meta,fn)=>{if(!opt.rec||depth)return fn();depth++;const b=stOf();try{fn();}finally{depth--;}const tg=[],sm=[];
    sides.forEach(S=>S.us.forEach(u=>{const o=b.get(u.u);if(!o){sm.push({u:u.u,id:u.id,side:u.side});return;}const da=u.a-o.a,dh=u.h-o.h;const kw=Object.keys(u.kw).filter(k=>u.kw[k]).join(',');
      if(da||dh||kw!==o.kw)tg.push({u:u.u,id:u.id,side:u.side,da,dh,kw:kw!==o.kw?kw:undefined,kw0:kw!==o.kw?o.kw:undefined});}));
    pend.push(Object.assign(meta,{tg,sm}));};
  const fire=(u,key,s,extra)=>{const fx=fxOf(u,key);if(!fx.length)return;R_({key,u:u.u,id:u.id,side:s,slot:sides[s].us.indexOf(u)},()=>fx.forEach(([L,k])=>doFx(L,k,Object.assign(ctxOf(u,s),extra||{}))));};
  const take=()=>pend.splice(0);
  function cleanup(){for(let loop=0;loop<50;loop++){
      for(const s of [cur,1-cur]){const q=sides[s].hurtQ;sides[s].hurtQ=[];q.forEach(u=>{if(u.h>0)fire(u,'hurt',s);});}
      let any=false;
      for(const s of [cur,1-cur]){const S=sides[s];
        for(let i=0;i<S.us.length;i++){const u=S.us[i];if(u.h>0)continue;any=true;S.us.splice(i,1);
          if(u.killer&&u.killer.h>0)fire(u.killer,'kill',u.killer.side);
          if(S.koga&&u.killer&&u.killer.h>0&&u.killer.side!==s){const kl=u.killer;R_({key:'hero',tr:'koga',side:s,slot:-1},()=>{S.koga=false;kl.h=0;kl.killer=null;});}
          const drs=fxOf(u,'dr');if(drs.length){let times=1+S.us.filter(x=>x.h>0).reduce((n,x)=>n+fxOf(x,'aura').reduce((m,[L,k])=>m+(L.some(e=>e.k==='drTwice')?k:0),0),0);
            let er=0;if(S.erika){times++;S.erika=false;er=1;}const pos={pos:i};for(let t=0;t<times;t++)R_({key:'dr',u:u.u,id:u.id,side:s,slot:i,hero:er&&t===times-1?'erika':undefined},()=>drs.forEach(([L,k])=>doFx(L,k,Object.assign(ctxOf(u,s),pos))));}
          if(u.kw.reborn){const c=CARD[u.id];const kw={};(c.kw||[]).forEach(k=>{if(k!=='reborn')kw[k]=1;});
            let r;R_({key:'reborn',u:u.u,id:u.id,side:s,slot:i},()=>{r=cb.summon({side:s,pos:Math.min(i,S.us.length),self:u},null,{...u,a:c.a*(u.ev?2:1),h:1,kw,mg:null,dr:null});});if(r)fire(r,'reborn',s);}
          S.us.filter(x=>x.h>0&&x.avc).forEach(x=>{if(--x.avc<=0){const av=CARD[x.id].fx.avenge;x.avc=av.n;R_({key:'avenge',u:x.u,id:x.id,side:s,slot:S.us.indexOf(x)},()=>doFx(av.fx,x.ev?2:1,ctxOf(x,s)));}});
          i=-1;}}
      if(!any&&!sides[0].hurtQ.length&&!sides[1].hurtQ.length)return;}}
  // 누가 먼저: 포켓몬이 많은 쪽 (같으면 무작위)
  const n0=sides[0].us.length,n1=sides[1].us.length;cur=n0>n1?0:n1>n0?1:(rng()<.5?0:1);const first=cur;
  if(opt.rec)steps.push({k:'pre',B:snap(),first});
  for(const s of [first,1-first]){const S=sides[s];if(S.X.P&&S.X.P.poisonNext){const c=S.us.filter(u=>!u.kw.poison);if(c.length)R_({key:'hero',tr:'poison',side:s,slot:-1},()=>{pickR(c,rng).kw.poison=1;});}
    if(T.on.items&&S.X.P&&S.X.P.items)S.X.P.items.forEach(id=>{const f=BG_ITEM[id].soc;if(f)R_({key:'hero',tr:'item',item:id,side:s,slot:-1},()=>doFx(f,1,ctxOf(null,s)));});
    if(S.X.P&&S.X.P.tr==='surge')R_({key:'hero',tr:'surge',side:s,slot:-1},()=>{for(let n=0;n<(S.X.tier||1)+1;n++){const c=sides[1-s].us.filter(u=>u.h>0);if(!c.length)break;cb.hit(pickR(c,rng),1,null);}});
    S.us.slice().forEach(u=>{if(u.h>0)fire(u,'soc',s);});}
  cleanup();if(opt.rec)steps.push({k:'soc',B:snap(),fx:take()});
  function nextAtt(S){const L=S.us;if(!L.length)return null;for(let j=0;j<L.length;j++){const u=L[(S.ptr+j)%L.length];if(u.a>0&&u.h>0)return u;}return null;}
  while(sides[0].us.length&&sides[1].us.length&&guard++<400){
    const S=sides[cur],att=nextAtt(S);
    if(!att){if(!nextAtt(sides[1-cur]))break;cur=1-cur;continue;}
    const idx0=S.us.indexOf(att);
    for(let sw=0;sw<(att.kw.wf?2:1);sw++){if(att.h<=0||!sides[1-cur].us.length)break;
      const foe=sides[1-cur].us;const tz=foe.filter(u=>u.kw.taunt);const tgt=pickR(tz.length?tz:foe,rng);
      fire(att,'atk',cur);
      const ti=foe.indexOf(tgt);const hits=[tgt];if(att.kw.cleave){if(foe[ti-1])hits.unshift(foe[ti-1]);if(foe[ti+1])hits.push(foe[ti+1]);}
      const da=att.a,dt=tgt.a;hits.forEach(x=>cb.hit(x,da,att));cb.hit(att,dt,tgt);
      cleanup();if(opt.rec)steps.push({k:'atk',s:cur,a:att.u,t:tgt.u,cl:hits.length>1?hits.map(x=>x.u):null,B:snap(),fx:take()});}
    const ni=S.us.indexOf(att);S.ptr=ni>=0?ni+1:idx0;if(S.ptr>=S.us.length)S.ptr=0;
    cur=1-cur;}
  const L0=sides[0].us.length,L1=sides[1].us.length;const win=L0&&!L1?0:L1&&!L0?1:-1;
  let dmg=0,surv=[];if(win>=0){surv=sides[win].us;dmg=([A,B][win].tier||1)+surv.reduce((n,u)=>n+tierOf(u),0);}
  return{win,dmg,surv:surv.length,steps};}

/* ---------- 한 판 ---------- */
function newGame(opt){opt=opt||{};const seed=(opt.seed||Date.now())>>>0;
  G={v:1,chal:opt.chal|0,seed,rs:seed,round:0,uid:0,phase:'pick',types:[],pool:{},players:[],ghost:null,deadN:0,over:false,log:[],my:[],ai:opt.ai||{samples:12}};
  const tk=Object.keys(BG_TYPES);G.types=shuffleR(tk.slice(),rnd).slice(0,R.typesPerGame);
  BG_CARDS.forEach(c=>{if(!c.token&&(!c.t||G.types.includes(c.t)))G.pool[c.id]=R.copies[c.tier];});
  const ok=BG_TRAINERS.filter(t=>!t.req||G.types.includes(t.req));const trs=shuffleR(ok.map(t=>t.id),rnd);
  const mine=opt.unlocked?trs.filter(id=>{const t=BG_TRAINERS.find(x=>x.id===id);return!t.unlock||opt.unlocked.includes(id);}):trs;G.offer=mine.slice(0,3);G.trOrder=trs;
  const sty=BG_STYLES.map(s=>s.id);
  for(let i=0;i<R.players;i++)G.players.push({i,name:'',tr:'',hp:R.hp,armor:0,tier:1,upCost:R.upBase[2],gold:0,goldNext:0,freeRolls:0,shop:[],frozen:false,board:[],hand:[],
    dead:false,place:0,ai:opt.allAi?true:i>0,style:sty[(i+Math.floor(rnd()*4))%sty.length],opp:[],shopBuff:{},buys:0,powerUsed:false,pend:null,poisonNext:0,triples:0,lastDmg:0,lastOpp:-1});
  return G;}
function chooseTrainer(trId){const left=G.trOrder.filter(t=>t!==trId);const ids=[trId,...left];
  G.players.forEach((P,i)=>{const t=BG_TRAINERS.find(x=>x.id===ids[i]);P.tr=t.id;P.name=t.name;P.armor=t.armor;P.hp=t.hp||R.hp;
    if(ch(P,1))P.hp-=T.chalHp;if(ch(P,6))P.upCost+=T.chalUp;if(P.tr==='giovanni')P.upCost+=1;if(ch(P,2))P.armor=0;});
  const ts=shuffleR(G.types.slice(),rnd);let ti=0;G.players.forEach(P=>{if(P.ai&&ti<ts.length)P.main=ts[ti++];}); // AI마다 주력 타입 (같은 타입끼리는 풀을 나눠 경쟁)
  G.phase='recruit';startRound();return G;}
const alive=()=>G.players.filter(P=>!P.dead);
const ch=(P,n)=>(!P.ai||P.chp)&&(G.chal||0)>=n; // 도전 단계 n 이상인 사람 플레이어
/* 사람 플레이어 기록: 라운드마다 체력·상점·행동·보드·상대·결과 (분석용, 짧게) */
const mStr=m=>m.id+(m.ev?'*':'')+' '+m.a+'/'+m.h+Object.keys(m.kw).filter(k=>m.kw[k]).map(k=>'.'+k).join('');
function L(P,s){if(P.ai||!G.my)return;const r=G.my[G.my.length-1];if(r)r.acts.push(s);}

/* ---------- 상점 ---------- */
function drawOne(tier,exact){const ids=Object.keys(G.pool).filter(id=>G.pool[id]>0&&(exact?CARD[id].tier===tier:CARD[id].tier<=tier));const tot=ids.reduce((n,id)=>n+G.pool[id],0);if(!tot)return null;
  let r=rnd()*tot;for(const id of ids){r-=G.pool[id];if(r<0){G.pool[id]--;return id;}}return null;}
function giveBack(m){if(m.nc||CARD[m.id].token)return;if(G.pool[m.id]!=null)G.pool[m.id]+=m.ev?(m.pc??3):1;} // pc: 진화에 쓴 진짜(풀에서 온) 장수
function fillShop(P){const n=R.shopSize[P.tier];while(P.shop.length<n){const hi=P.tr==='clair'&&P.fresh&&P.tier<6&&P.shop.length===n-1&&!P.shop.some(x=>x.hi);const id=(hi&&drawOne(P.tier+1,true))||drawOne(P.tier);if(!id)break;const m=mk(id);if(hi&&tierOf(m)>P.tier)m.hi=1;const b=P.shopBuff[m.t];if(b){m.a+=b.a;m.h+=b.h;}P.shop.push(m);}}
function startTurn(P){if(G.round>1&&P.tier<6)P.upCost=Math.max(0,P.upCost-T.upDecay);
  P.gold=Math.min(R.goldMax,R.goldStart+G.round-1)+P.goldNext;P.goldNext=0;P.buys=0;P.powerUsed=false;
  if(P.frozen){P.frozen=false;if(P.tr==='pryce')P.shop.forEach(x=>{x.a+=2;x.h+=2;});}else{P.shop.forEach(giveBack);P.shop=[];}P.fresh=1;fillShop(P);P.fresh=0;
  if(T.on.items)itemTurn(P);
  if(!P.ai&&G.my)G.my.push({r:G.round,hp:P.hp,ar:P.armor,tier:P.tier,gold:P.gold,shop:P.shop.map(m=>m.id),acts:[]});}
/* (F1) 지닌 물건: 턴 시작 효과 + 정해진 라운드에 고르기(난수는 켜져 있을 때만 씀) */
function itemTurn(P){(P.items||[]).forEach(id=>{const it=BG_ITEM[id];if(it.gold)P.gold+=it.gold;if(it.roll)P.freeRolls+=it.roll;});
  const gi=T.itemRounds.indexOf(G.round);if(gi<0)return;const have=P.items||[];
  const opts=shuffleR(BG_ITEMS.filter(x=>x.g===gi+1&&!have.includes(x.id)).map(x=>x.id),rnd).slice(0,T.itemOffer);if(!opts.length)return;
  P.itemOff=opts;L(P,'i?'+opts.join(','));if(P.ai)pickItem(P,aiItemOf(P,opts));}
function pickItem(P,j){if(!P.itemOff)return'';const id=P.itemOff[j]||P.itemOff[0];P.itemOff=null;(P.items||(P.items=[])).push(id);L(P,'i:'+id);return'';}
const aiItemOf=(P,opts)=>{let b=0,bv=-1;opts.forEach((id,j)=>{const v=BG_ITEM[id].ai+rnd()*1.5;if(v>bv){bv=v;b=j;}});return b;};
function itemFx(P,key){(P.items||[]).forEach(id=>{const f=BG_ITEM[id][key];if(f)doFx(f,1,{self:null,ally:P.board,P,rng:rnd});});}
function startRound(){G.round++;G.phase='recruit';alive().forEach(startTurn);alive().filter(P=>P.ai).forEach(aiTurn);G.nextPairs=pairUp();}
const buyCost=P=>P.tr==='giovanni'?2:R.buy;
function buy(P,i){const m=P.shop[i];if(!m||P.pend)return'없어요';if(P.gold<buyCost(P))return'코인이 모자라요';if(P.hand.length>=R.handMax)return'손이 가득 찼어요';
  P.gold-=buyCost(P);P.buys++;P.shop.splice(i,1);P.hand.push(m);L(P,'b:'+m.id);checkTriple(P);return'';}
function sell(P,i){const m=P.board[i];if(!m)return'없어요';P.board.splice(i,1);P.gold+=ch(P,3)?0:R.sell;L(P,'s:'+mStr(m));giveBack(m);fxOf(m,'sell').forEach(([L,k])=>doFx(L,k,{self:m,ally:P.board,P,rng:rnd}));return'';}
const rollCost=P=>R.roll+(ch(P,4)?T.chalRoll:0)+(P.tr==='giovanni'?1:0);
function roll(P,free){if(!free){if(P.freeRolls>0)P.freeRolls--;else{const rc=rollCost(P);if(P.gold<rc)return'코인이 모자라요';P.gold-=rc;}}
  P.shop.forEach(giveBack);P.shop=[];P.frozen=false;fillShop(P);if(!free)L(P,'r>'+P.shop.map(m=>m.id).join(','));return'';}
function up(P){if(P.tier>=6)return'최고 등급이에요';if(P.gold<P.upCost)return'코인이 모자라요';P.gold-=P.upCost;P.tier++;L(P,'u'+P.tier);P.upCost=P.tier<6?R.upBase[P.tier+1]+(ch(P,6)?T.chalUp:0)+(P.tr==='giovanni'?1:0):0;
  if(P.shop.length<R.shopSize[P.tier]&&!P.frozen)fillShop(P);return'';}
function freeze(P){P.frozen=!P.frozen;L(P,P.frozen?'f':'f0');return'';}
function move(P,from,to){const m=P.board.splice(from,1)[0];if(!m)return;P.board.splice(Math.max(0,Math.min(to,P.board.length)),0,m);}
/* 내기: pos 진 자리 · merge 합체할 전기 포켓몬 자리 */
function play(P,i,pos,merge){const m=P.hand[i];if(!m||P.pend)return'없어요';
  if(m.id==='reward'){P.hand.splice(i,1);L(P,'p:reward');discover(P,Math.min(6,P.tier+(R.evoReward==='same'||ch(P,5)?0:1)),'evo');return'';}
  if(m.kw.mag&&merge!=null&&P.board[merge]&&P.board[merge].t==='elec'){const t=P.board[merge];P.hand.splice(i,1);L(P,'m:'+m.id+'>'+t.id);
    t.a+=m.a;t.h+=m.h;Object.keys(m.kw).forEach(k=>{if(k!=='mag'&&m.kw[k])t.kw[k]=1;});(t.mg||(t.mg=[])).push({id:m.id,ev:m.ev},...(m.mg||[]));if(m.dr)(t.dr||(t.dr=[])).push(...m.dr);
    afterPlay(P,m,t);return'';}
  if(P.board.length>=R.boardMax)return'진이 가득 찼어요 (7마리)';
  P.hand.splice(i,1);pos=pos==null?P.board.length:Math.max(0,Math.min(pos,P.board.length));P.board.splice(pos,0,m);L(P,'p:'+m.id+(m.ev?'*':''));
  fxOf(m,'play').forEach(([L,k])=>doFx(L,k,{self:m,ally:P.board,P,rng:rnd,target:null}));afterPlay(P,m,m);return'';}
function afterPlay(P,m,on){P.board.filter(x=>x!==on).forEach(x=>{const pt=CARD[x.id].fx&&CARD[x.id].fx.playType;const all=[[pt,x.ev?2:1],...(x.mg||[]).map(g=>[CARD[g.id].fx&&CARD[g.id].fx.playType,g.ev?2:1])];
    all.forEach(([q,k])=>{if(q&&(m.t===q.type))doFx(q.fx,k,{self:x,ally:P.board,P,rng:rnd});});});
  if(m.ev&&!m.rewarded&&R.evoReward!=='none'&&!P.noReward){m.rewarded=1;for(let r=0;r<(P.tr==='bugsy'?2:1);r++)if(P.hand.length<R.handMax)P.hand.push({u:++G.uid,id:'reward',a:0,h:0,kw:{},t:'',ev:0});}}
/* 진화: 같은 포켓몬 3마리(손+진) → 진화형 하나를 손으로. 능력치는 기본×2 + 각자 얻은 강화 */
function checkTriple(P){for(let loop=0;loop<4;loop++){const cnt={};[...P.hand,...P.board].forEach(m=>{if(!m.ev&&!CARD[m.id].token&&m.id!=='reward')cnt[m.id]=(cnt[m.id]||0)+1;});
    const id=Object.keys(cnt).find(k=>cnt[k]>=3);if(!id)return;const c=CARD[id];let got=[];
    for(const L of [P.hand,P.board])for(let j=L.length-1;j>=0&&got.length<3;j--)if(L[j].id===id&&!L[j].ev)got.push(L.splice(j,1)[0]);
    const e=mk(id);e.ev=1;e.a=c.a*2+got.reduce((n,x)=>n+x.a-c.a,0);e.h=c.h*2+got.reduce((n,x)=>n+x.h-c.h,0);
    got.forEach(x=>{Object.keys(x.kw).forEach(k=>{if(x.kw[k])e.kw[k]=1;});if(x.mg)(e.mg||(e.mg=[])).push(...x.mg);if(x.dr)(e.dr||(e.dr=[])).push(...x.dr);if(x.t&&x.t!==c.t)e.t=x.t;});
    if(got.every(x=>x.nc))e.nc=1;else e.pc=got.reduce((n,x)=>n+(x.nc?0:x.ev?(x.pc??3):1),0);P.hand.push(e);P.triples++;L(P,'t:'+id);
    P.board.slice().forEach(x=>fxOf(x,'evo').forEach(([L,k])=>doFx(L,k,{self:x,ally:P.board,P,rng:rnd})));}}
function discover(P,tier,why){const ids=Object.keys(G.pool).filter(id=>G.pool[id]>0&&CARD[id].tier===tier);const opts=shuffleR(ids,rnd).slice(0,3);
  if(!opts.length)return;P.pend={opts,why,tier};L(P,'d?'+opts.join(','));if(P.ai)pickDiscover(P,aiBestOf(P,opts));}
function pickDiscover(P,j){if(!P.pend)return;const id=P.pend.opts[j]||P.pend.opts[0];P.pend=null;L(P,'d:'+id);if(G.pool[id]>0)G.pool[id]--;if(P.hand.length<R.handMax){P.hand.push(mk(id));checkTriple(P);}}
/* 트레이너 능력 */
/* 다음 상대 후보 (화면 표시용 순수 함수 — 난수 안 씀). pairUp은 무작위 순서 40번 중 "다시 만나기 없는" 짝을 고르므로:
   그런 순서가 나올 확률 p를 세어, 40번 다 실패할 수 있으면(>1e-6) 살아 있는 모두, 아니면 그 짝들 안에서 i의 상대 모두. -1 = 유령(홀수) */
function nextOpps(i){if(G.nextPairs&&G.phase==='recruit'){const p=G.nextPairs.find(x=>x[0]===i||x[1]===i);if(p)return[p[0]===i?p[1]:p[0]];}
  const L=alive().map(P=>P.i);if(!L.includes(i))return[];const bad=(x,y)=>G.players[x].opp.slice(-R.noRematch).includes(y);
  const out=new Set();let good=0,all=0;
  const rec=(rest,pairs,w)=>{if(!rest.length){all++;if(w>0){good+=w;const me=pairs.find(p=>p[0]===i||p[1]===i);out.add(me[0]===i?me[1]:me[0]);}return;}
    const [a,...r]=rest;for(let k=0;k<r.length;k++){const o=(bad(a,r[k])?0:1)+(bad(r[k],a)?0:1);rec(r.filter((_,j)=>j!==k),pairs.concat([[a,r[k]]]),w*o/2);}};
  if(L.length%2){for(let k=0;k<L.length;k++)rec(L.filter((_,j)=>j!==k),[[L[k],-1]],1);}else rec(L,[],1);
  const p=all?good/all:0;
  if(Math.pow(1-p,40)>1e-6)return L.filter(x=>x!==i).concat(L.length%2?[-1]:[]);
  return[...out].sort((a,b)=>a-b);}
/* 다음 라운드 등급업 값 (화면 표시용 순수 함수 — startTurn과 같은 계산) */
function upCostNext(P){return P.tier>=6?null:Math.max(0,P.upCost-T.upDecay);}
function powerCost(P){const t=BG_TRAINERS.find(x=>x.id===P.tr);return t&&t.power.kind!=='passive'?t.power.cost:null;}
function power(P,target){const t=BG_TRAINERS.find(x=>x.id===P.tr);if(!t||t.power.kind==='passive')return'늘 켜져 있는 능력이에요';if(P.powerUsed)return'이번 턴에 이미 썼어요';
  if(P.gold<t.power.cost)return'코인이 모자라요';if(t.power.kind==='target'&&!P.board[target])return'포켓몬을 골라 주세요';if((t.id==='brock'||t.id==='blaine')&&P.hand.length>=R.handMax)return'손이 가득 찼어요';if(t.id==='blaine'&&!P.shop.length)return'상점이 비었어요';if(t.id==='sabrina'&&P.board[target]&&P.board[target].a<1)return'공격이 0이면 못 바꿔요';
  P.gold-=t.power.cost;P.powerUsed=true;L(P,'w'+(P.board[target]?':'+P.board[target].id:''));doFx(t.power.fx,1,{self:null,ally:P.board,P,rng:rnd,target:P.board[target]});return'';}
function endTurn(P){if(P.pend)pickDiscover(P,0);if(P.itemOff)pickItem(P,0);if(T.on.items)itemFx(P,'end');P.board.slice().forEach(m=>{if(P.board.includes(m))fxOf(m,'end').forEach(([L,k])=>doFx(L,k,{self:m,ally:P.board,P,rng:rnd}));});}

/* ---------- 상대 정하기 · 전투 · 피해 ---------- */
function pairUp(){const L=shuffleR(alive().map(P=>P.i),rnd);let best=null,bestBad=1e9;
  for(let t=0;t<T.pairTries;t++){const o=t?shuffleR(L.slice(),rnd):L;let bad=0;for(let j=0;j+1<o.length;j+=2){const A=G.players[o[j]];if(A.opp.slice(-R.noRematch).includes(o[j+1]))bad++;}
    if(bad<bestBad){best=o.slice();bestBad=bad;if(!bad)break;}}
  const pairs=[];for(let j=0;j+1<best.length;j+=2)pairs.push([best[j],best[j+1]]);if(best.length%2)pairs.push([best[best.length-1],-1]);return pairs;}
function endRecruit(){alive().forEach(endTurn);G.phase='combat';const pairs=(G.nextPairs&&G.nextPairs.length)?G.nextPairs:pairUp();G.nextPairs=null;const res=[];const cap=G.deadN===0?R.earlyCap:T.lateCap;
  for(const [a,b] of pairs){const A=G.players[a],B=b>=0?G.players[b]:null;
    const SA={board:A.board,tier:A.tier,P:A},SB=B?{board:B.board,tier:B.tier,P:B}:{board:(G.ghost?G.ghost.board:[]),tier:G.ghost?G.ghost.tier:1,P:null};
    const rec=!A.ai||(B&&!B.ai);const me=!A.ai?A:B&&!B.ai?B:null,ml=me&&G.my&&G.my[G.my.length-1];
    if(ml){const O=me===A?B:A;ml.board=me.board.map(mStr);ml.vs=O?{n:O.name,tr:O.tr,hp:O.hp,tier:O.tier,b:O.board.map(mStr)}:{n:'ghost '+(G.ghost?G.ghost.name:''),b:SB.board.map(mStr)};}
    const r=fight(SA,SB,{seed:seed32(),rec,perm:true});
    A.poisonNext=0;if(B)B.poisonNext=0;
    let dmg=Math.min(cap,r.dmg);const loser=r.win===0?B:r.win===1?A:null;
    if(loser){const ab=Math.min(loser.armor,dmg);loser.armor-=ab;loser.hp-=dmg-ab;}
    A.opp.push(b);if(B)B.opp.push(a);A.lastOpp=b;if(B)B.lastOpp=a;A.lastDmg=r.win===1?-dmg:r.win===0?dmg:0;if(B)B.lastDmg=-A.lastDmg;
    if(ml){const w=me===A?r.win===0:r.win===1,l=me===A?r.win===1:r.win===0;ml.res=(w?'W':l?'L':'T')+dmg;ml.hpAfter=me.hp;ml.arAfter=me.armor;}
    res.push({a,b,win:r.win,dmg,steps:rec?r.steps:null,ghost:B?null:(G.ghost?G.ghost.name:'')});}
  const fresh=alive().filter(P=>P.hp<=0).sort((p,q)=>q.hp-p.hp);const left=alive().length-fresh.length;
  fresh.forEach((P,j)=>{P.dead=true;P.place=left+1+j;P.board.forEach(giveBack);P.hand.forEach(giveBack);P.shop.forEach(giveBack);});
  if(fresh.length){const w=fresh[fresh.length-1];G.ghost={board:w.board.map(m=>({...m,kw:{...m.kw}})),tier:w.tier,name:w.name};G.deadN+=fresh.length;}
  fresh.forEach(P=>{P.board=[];P.hand=[];P.shop=[];});
  const al=alive();if(al.length<=1){if(al[0])al[0].place=1;G.over=true;G.phase='over';}
  else if(G.players[0].dead&&!G.players[0].ai){G.phase='over';G.over=true;}
  G.log.push(res.map(r=>[r.a,r.b,r.win,r.dmg]));return res;}
/* 사람이 진 뒤 AI끼리 끝까지 (순위표 완성용) */
function finishAi(){let g=0;while(alive().length>1&&g++<60){startRound();endRecruit();if(alive().length<=1)break;}const al=alive();if(al[0])al[0].place=1;}

/* ---------- AI ----------
   점수 = 공격+체력 + 키워드 값 + 효과 값 · 내 주력 타입이면 더 · 같은 포켓몬이 있으면 진화 가산 */
function kwVal(m){const k=m.kw;return(k.taunt?1:0)+(k.shield?m.a*.8+1:0)+(k.poison?5:0)+(k.wf?m.a*.8:0)+(k.cleave?m.a*.6:0)+(k.reborn?(m.a+1)*.5:0);}
function focusOf(P){const cnt={};P.board.forEach(x=>{if(x.t)cnt[x.t]=(cnt[x.t]||0)+1;});const b=Object.entries(cnt).sort((p,q)=>q[1]-p[1])[0];return b&&b[1]>=2?b[0]:null;}
function copiesOf(P,id){return[...P.hand,...P.board].filter(x=>x.id===id&&!x.ev).length;}
function futT(){return Math.max(1,Math.min(4,(16-G.round)*.5));}
/* 앞으로 더 커질 힘: 턴 끝 강화 · 같은 타입 낼 때 성장 · 전투 효과(대략) */
function engVal(m,P){let v=0;const tf=t=>Math.max(1,t?P.board.filter(x=>x.t===t).length:P.board.length);
  const each=(key,f)=>fxOf(m,key).forEach(([L,k])=>[].concat(L).forEach(e=>v+=f(e,k)));
  each('end',(e,k)=>e.k==='buff'?((e.a||0)+(e.h||0))*k*(e.to==='all'||e.to==='allOther'?tf(e.type):1)*futT():e.k==='goldNext'||e.k==='freeRoll'?2*k*futT():1.5*k);
  each('playType',(e,k)=>((e.fx||[]).reduce((n,x)=>n+(x.a||0)+(x.h||0),0)||1.5)*k*futT());
  each('soc',(e,k)=>e.k==='doubleAtk'?tf(e.type)*3:e.k==='swarm'?tf(e.type)*2*k:0);
  return v;}
const KN0={mb:1.3,eng:0,fx:3,fb:1.2,fp:.05,c1:3,c2:10,pb:2,cs:0,rep:.9,ev:1.15,sty:"standard"}; // bg.sim으로 맞춤: 예전 AI 상대로 평균 3.3등
const kn=P=>P.kn?Object.assign({},KN0,P.kn):KN0;
function score(P,m){const K=kn(P);let s=m.a+m.h+kwVal(m)+(hasFx(m)?tierOf(m)*K.fx:0)+(K.eng?engVal(m,P)*K.eng:0);if(m.ev)s*=K.ev;
  const f=focusOf(P)||(K.mb?P.main:null);if(m.t&&f===m.t)s*=K.fb+K.fp*P.board.filter(x=>x.t===m.t).length;
  if(K.mb&&P.main&&m.t===P.main)s*=K.mb;
  const sty=BG_STYLES.find(x=>x.id===P.style)||{};const pb=(sty.pairBonus||1)*K.pb;const c=m.ev?0:copiesOf(P,m.id);if(c===1)s+=K.c1*pb;if(c>=2)s+=K.c2*pb;return s;}
function aiBestOf(P,ids){let b=0,bs=-1;ids.forEach((id,j)=>{const s=score(P,mk(id));if(s>bs){bs=s;b=j;}});return b;}
function wantLevel(P){if(P.tier>=6)return false;const sty=BG_STYLES.find(x=>x.id===(kn(P).sty||P.style))||BG_STYLES[0];let c=sty.curve[P.tier+1]+kn(P).cs;
  const hp=P.hp+P.armor;if(hp<=12&&P.tier>=3)c+=2;else if(hp<=18&&P.tier>=3)c+=1;
  return G.round>=c||(P.upCost<=1&&P.gold>=P.upCost+R.buy);}
function aiPlayHand(P){let g=0;for(let j=0;j<P.hand.length&&g++<40;j++){const m=P.hand[j];
    if(m.id==='reward'){play(P,j,null);j=-1;continue;}
    if(m.kw.mag){const ei=P.board.map((x,i)=>[x,i]).filter(([x])=>x.t==='elec').sort((p,q)=>(q[0].a+q[0].h)-(p[0].a+p[0].h))[0];if(ei){play(P,j,null,ei[1]);j=-1;continue;}}
    if(P.board.length<R.boardMax){play(P,j,P.board.length);j=-1;continue;}
    const w=P.board.map((x,i)=>[score(P,x),i]).sort((p,q)=>p[0]-q[0])[0];if(w&&score(P,m)>w[0]+1){sell(P,w[1]);play(P,j,P.board.length);j=-1;}}}
function aiTurn(P){const t=BG_TRAINERS.find(x=>x.id===P.tr);let leveled=false;
  if(wantLevel(P)&&P.gold>=P.upCost){up(P);leveled=true;}
  for(let loop=0;loop<40;loop++){if(P.pend)pickDiscover(P,aiBestOf(P,P.pend.opts));aiPlayHand(P);
    const cost=buyCost(P);const sc=P.shop.map((m,i)=>[score(P,m),i]).sort((p,q)=>q[0]-p[0]);const best=sc[0];
    const room=P.board.length+P.hand.filter(x=>x.id!=='reward').length<R.boardMax;
    if(best&&P.gold>=cost&&P.hand.length<R.handMax){
      if(room){buy(P,best[1]);continue;}
      const w=P.board.map((x,i)=>[score(P,x),i]).sort((p,q)=>p[0]-q[0])[0];
      if(w&&best[0]>w[0]*kn(P).rep+1){buy(P,best[1]);continue;}}
    if(t&&t.id==='misty'&&!P.powerUsed&&P.gold>=2+cost&&[...P.hand,...P.board].some(x=>!x.ev&&copiesOf(P,x.id)>=1&&!CARD[x.id].token&&x.id!=='reward')){power(P);continue;}
    if(t&&t.id==='blaine'&&!P.powerUsed&&P.gold>=1&&P.gold<cost+rollCost(P)&&P.shop.length&&P.hand.length<R.handMax){power(P);continue;}
    if(P.freeRolls>0||P.gold>=cost+rollCost(P)){roll(P);continue;}
    break;}
  if(t&&!P.powerUsed&&t.power.kind!=='passive'&&P.gold>=t.power.cost){
    const weak=()=>P.board.map((x,i)=>[score(P,x),i]).sort((p,q)=>p[0]-q[0])[0];
    if(t.id==='brock'&&P.board.length>=3&&P.hand.length<R.handMax){const w=weak();if(tierOf(P.board[w[1]])<=P.tier)power(P,w[1]);}
    else if(t.id==='karen'&&P.board.length>=5){const w=weak();power(P,w[1]);}
    else if(t.id==='sabrina'){const c=P.board.map((x,i)=>[x.h-x.a,i,x]).filter(([d,i,x])=>d>=2&&x.a>=1).sort((p,q)=>q[0]-p[0])[0];if(c)power(P,c[1]);}
    else if(t.id==='blaine'&&P.shop.length&&P.hand.length<R.handMax)power(P);
    if(P.pend)pickDiscover(P,aiBestOf(P,P.pend.opts));aiPlayHand(P);}
  if(!leveled&&wantLevel(P)&&P.gold>=P.upCost)up(P);
  // 진화 짝이 상점에 있는데 코인이 없으면 얼려 둔다
  if(P.shop.some(m=>copiesOf(P,m.id)>=1)&&P.gold<buyCost(P))P.frozen=true;
  if(t&&t.id==='pryce'&&P.shop.length&&(P.shop.some(m=>m.hi||score(P,m)>=Math.min(...P.board.map(x=>score(P,x)),99))))P.frozen=true;
  aiArrange(P);}
/* 배치: 후보 순서 몇 개를 전투로 미리 돌려 보고 가장 좋은 것 (표본마다 씨앗을 새로) */
function aiArrange(P){const B=P.board;if(B.length<2)return;const n=G.ai.samples|0;if(!n)return;
  const opps=shuffleR(alive().filter(Q=>Q!==P&&Q.board.length),rnd).slice(0,2);if(!opps.length)return;
  const by=f=>B.slice().sort(f);const isDr=m=>fxOf(m,'dr').length>0||m.kw.reborn;
  const cands=[B.slice(),by((p,q)=>q.a-p.a),by((p,q)=>(isDr(q)-isDr(p))||q.a-p.a),by((p,q)=>(p.kw.taunt?1:0)-(q.kw.taunt?1:0)||q.a-p.a),shuffleR(B.slice(),rnd)];
  let best=0,bv=-1e9;cands.forEach((c,ci)=>{let v=0;for(let s=0;s<n;s++){const O=opps[s%opps.length];const r=fight({board:c,tier:P.tier,P},{board:O.board,tier:O.tier,P:O},{seed:seed32()});
      v+=r.win===0?1+r.dmg/30:r.win===1?-1-r.dmg/30:0;}if(v>bv+(ci?0.5:0)){bv=v;best=ci;}});
  P.board=cands[best];}

root.BG={CHAL:BG_CHAL,RULES:R,TUNING:T,ITEMS:BG_ITEMS,ITEM:BG_ITEM,pickItem,CARDS:BG_CARDS,CARD,TYPES:BG_TYPES,KW:BG_KW,TRAINERS:BG_TRAINERS,STYLES:BG_STYLES,
  get G(){return G;},use(g){G=g;return g;},newGame,chooseTrainer,startRound,endRecruit,finishAi,buy,sell,play,roll,rollCost,up,freeze,move,power,powerCost,pickDiscover,buyCost,
  fight,upCostNext,nextOpps,nameOf,dexOf,tierOf,fxOf,score,aiTurn,alive,mk:id=>mk(id)};
})(typeof window!=='undefined'?window:globalThis);
