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
