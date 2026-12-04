// 프롤로그(태초마을·상록시티) 레시피 — 여러 턴 장면 퍼즐(하스스톤 모험처럼 매 턴 정해진 사건이 일어남)
// 지우의 피카츄: 제멋대로(공격 대상을 못 고름, 공격력 가장 높은 상대를 침) · 몬스터볼 싫어(돌아와! 불가)
const fewTG=s=>s.me.hand.filter(x=>['powertrick','mimic','helpinghand','explosion','ether'].includes(x)).length<=1;
module.exports={chapter:'prologue',stages:[
 // 기: 돌 맞은 깨비참이 동료를 부른다 — 2턴 안에 모두 쫓아내기
 {id:'p1',tier:'T4',coreHand:[1,2],coreFoes:[1,2],coreSec:120,rounds:8,roundSec:60,wide:{
  base:{foe:'깨비참',goal:{type:'clear',turns:2,keep:['ash_pikachu']},seed:1,
   events:[{foe:1,side:'ai',text:'깨비참이 날카롭게 울자, 동료들이 몰려왔다!',fx:[{k:'summon',id:'flock_spearow',n:2}]}],
   me:{hp:30,board:[{id:'ash_pikachu'}],hand:[],deck:[]},ai:{board:[]}},
  fixedHand:[],handPool:['ep_rock','gust','helpinghand','mv_follow','harden','ep_again','quickattack','stringshot','ep_rock'],handSize:[1,2,3],
  deckPool:[['ep_again'],['ep_rock'],['gust'],['mv_follow'],['quickattack']],
  foePool:['spearow',{id:'spearow',atk:3},'pidgey',{id:'spearow',hp:2}],foeSizes:[1,2],mana:[1,2,3],foeHp:[30],
  minSteps:6,minOdd:1,minCatch:1,minTries:1,maxNodes:40000,budgetSec:200,workers:4,robust:true,fix:fewTG}},
 // 승: 깨비참 떼의 습격 — 피카츄가 맞아야(잃은 체력) 다음 턴 번개가 세진다. 감싸기를 쓰면 지우가 대신 맞는다(지우 체력이 적다)
 {id:'p2',tier:'T5',coreHand:[1,2],coreFoes:[2,3],coreSec:120,rounds:8,roundSec:70,wide:{
  base:{foe:'깨비참 떼',goal:{type:'clear',turns:2,keep:['ash_pikachu']},seed:2,
   events:[{foe:1,side:'ai',text:'하늘을 가르는 울음소리 — 성난 깨비드릴조가 나타났다!',fx:[{k:'summon',id:'angry_fearow',n:1}]},
           {me:2,side:'me',text:'먹구름이 몰려오고, 피카츄의 볼이 번쩍였다…!',fx:[]}],
   me:{hp:5,board:[{id:'ash_pikachu'}],hand:[],deck:['ep_thunder']},ai:{board:[]}},
  fixedHand:['ep_cover'],handPool:['ep_rock','harden','helpinghand','mv_follow','stringshot','gust','mv_reversal'],handSize:[1,2,3],deckPool:[['ep_thunder']],
  foePool:['flock_spearow',{id:'flock_spearow',hp:3},{id:'flock_spearow',atk:3},'spearow',{id:'spearow',atk:1,hp:3}],foeSizes:[2,3],mana:[1,2,3],foeHp:[30],
  minSteps:5,minOdd:1,minCatch:1,minTries:1,maxNodes:50000,budgetSec:240,workers:4,robust:true,fix:fewTG}},
 // 전: 포켓몬센터 정전 + 로켓단 습격 — 전기 포켓몬이 공격해야 마나가 생기고, 턴이 끝날 때마다 가장 센 포켓몬을 빼앗긴다. 2턴 버티기
 {id:'p3',tier:'T5',coreHand:[1,2],coreFoes:[1,2],coreSec:120,rounds:8,roundSec:70,wide:{
  base:{foe:'로켓단',rules:['dynamo','rocket'],goal:{type:'survive',turns:2,keep:['ash_pikachu']},seed:3,
   events:[{foe:1,side:'ai',text:'"거기 서라!" — 천장을 뚫고 로켓단이 내려왔다!',fx:[{k:'summon',id:'ekans',n:1}]}],
   me:{hp:8,mana:0,board:[{id:'ash_pikachu',dmg:1},{id:'center_pikachu'},{id:'center_pikachu'}],hand:[],deck:[]},ai:{board:[]}},
  fixedHand:[],handPool:['helpinghand','harden','ep_cover','stringshot','roar','ep_rock','gust','mv_follow','powertrick','ep_again'],handSize:[2,3,4],
  deckPool:[[],['harden'],['stringshot'],['ep_cover'],['roar'],['helpinghand']],
  foePool:['koffing','meowth',{id:'ekans',atk:3},'rattata','ekans'],foeSizes:[1,2],mana:[0,1],foeHp:[30],
  minSteps:5,minOdd:1,minCatch:1,minTries:1,maxNodes:50000,budgetSec:240,workers:4,robust:true,fix:fewTG}}]};
