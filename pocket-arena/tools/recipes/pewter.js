// 2장 회색시티 레시피 — 여러 턴 장면 퍼즐. 지우의 피카츄(스토리, 신속·근성)와 지우의 피죤(스토리, 1장 「피죤 잡기」에서 합류)이 주인공.
// 규칙 ⛰️바위 몸: 바위·땅에게 전기 피해 0 (젖었거나 과충전이면 통함). 근성 피카츄가 바위를 때리면 피해는 0이지만 반격을 맞아 공격력이 오른다.
const MOVES=['quickattack','gust','harden','roar','stringshot','helpinghand','mv_follow','mv_substitute','ep_cover'];
const few=s=>s.me.hand.filter(x=>['helpinghand','mv_substitute'].includes(x)).length<=1;
module.exports={chapter:'pewter',stages:[
 // 1막: 바위에는 전기가 안 통해 — 웅의 체육관 수련생들
 {id:'p1',tier:'T4',coreSec:90,rounds:6,roundSec:60,beam:6,wide:{
  base:{foe:'체육관 수련생',rules:['rockwall'],goal:{type:'clear',turns:2,keep:['story_pikachu']},seed:11,
   events:[{foe:1,side:'ai',text:'"아직 안 끝났어!" — 수련생이 꼬마돌을 하나 더 내보냈다!',fx:[{k:'summon',id:'geodude',n:1}]}],
   me:{hp:30,board:[{id:'story_pikachu'}],hand:[],deck:[]},ai:{board:[]}},
  fixedHand:[],handPool:MOVES,handSize:[2,3],deckPool:[[],['gust'],['quickattack'],['helpinghand']],
  foePool:['geodude','sandshrew','diglett',{id:'geodude',hp:3},{id:'sandshrew',atk:2}],foeSizes:[2,3],mana:[1,2,3],foeHp:[30],
  minSteps:5,minOdd:0,minCatch:1,minTries:0,maxNodes:30000,budgetSec:240,workers:4,robust:true,fix:few}},
 // 2막: 발전소에서 충전 — 과충전(공격 +2, 바위에도 통함, 대신 피해 1). 롱스톤을 2턴 안에 쓰러뜨려라
 {id:'p2',tier:'T4',coreSec:90,rounds:6,roundSec:60,beam:6,wide:{
  base:{foe:'웅',rules:['rockwall'],goal:{type:'defeat',targets:['brock_onix'],turns:2,keep:['story_pikachu']},seed:12,
   events:[{foe:1,side:'ai',text:'롱스톤이 땅을 울리며 몸을 단단히 굳혔다!',fx:[]}],
   me:{hp:30,board:[{id:'story_pikachu'},{id:'story_pidgeotto'}],hand:[],deck:[]},ai:{board:[]}},
  fixedHand:['ep_overcharge'],handPool:MOVES,handSize:[1,2],deckPool:[[],['gust'],['quickattack'],['ep_overcharge']],
  foePool:['brock_onix','geodude','sandshrew',{id:'geodude',hp:3}],foeSizes:[2,3],mana:[1,2,3],foeHp:[30],
  minSteps:5,minOdd:0,minCatch:1,minTries:0,maxNodes:30000,budgetSec:240,workers:4,robust:true,
  fix:s=>s.me.hand.filter(x=>['helpinghand','mv_substitute'].includes(x)).length<=1&&s.ai.board.filter(u=>u.id==='brock_onix').length===1}},
 // 3막: 스프링클러 — 내 2턴 시작에 물이 쏟아짐(모두 젖음). 동생들의 꼬마돌은 쓰러뜨리면 안 됨(도발로 롱스톤을 막음)
 {id:'p3',tier:'T5',coreSec:90,rounds:6,roundSec:60,beam:6,wide:{
  base:{foe:'웅',rules:['rockwall'],goal:{type:'defeat',targets:['brock_onix'],spare:['kid_geodude'],turns:2,keep:['story_pikachu']},seed:13,
   events:[{foe:1,side:'ai',text:'"형아를 괴롭히지 마!" — 웅의 동생들이 꼬마돌을 안고 롱스톤 앞을 막아섰다!',fx:[{k:'summon',id:'kid_geodude',n:1}]},
           {me:2,side:'me',text:'쏴아아— 천장의 스프링클러가 터졌다! 모두 흠뻑 젖었다.',fx:[{k:'wetAll'}]}],
   me:{hp:30,board:[{id:'story_pikachu'},{id:'story_pidgeotto'}],hand:[],deck:[]},ai:{board:[]}},
  fixedHand:[],handPool:[...MOVES,'ep_overcharge'],handSize:[2,3],deckPool:[[],['gust'],['roar'],['quickattack']],
  foePool:['brock_onix','geodude','sandshrew'],foeSizes:[1,2],mana:[2,3],foeHp:[30],
  minSteps:5,minOdd:0,minCatch:1,minTries:0,maxNodes:30000,budgetSec:240,workers:4,robust:true,
  fix:s=>s.me.hand.filter(x=>['helpinghand','mv_substitute'].includes(x)).length<=1&&s.ai.board.filter(u=>u.id==='brock_onix').length===1}}]};
