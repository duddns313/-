// 1장 상록숲 · 새 막 「피죤 잡기」 — 야생 피죤(근성)을 쓰러뜨리지 말고 체력 2 이하로 만든 뒤 몬스터볼.
// 등장: 지우의 피카츄(0장 보상) + 단데기(1막에서 캐터피가 진화해 합류, 공격 0). 이 막을 깨면 지우의 피죤 → 2장에서 활약.
const MOVES=['quickattack','gust','harden','roar','stringshot','helpinghand','mv_follow','mv_substitute','ep_cover'];
const one=s=>s.ai.board.filter(u=>u.id==='wild_pidgeotto').length===1&&s.me.hand.filter(x=>['helpinghand','mv_substitute'].includes(x)).length<=1;
module.exports={chapter:'forest-catch',stages:[
 {id:'pb',tier:'T4',coreSec:90,rounds:6,roundSec:60,beam:6,wide:{
  base:{foe:'야생 피죤',goal:{type:'catch',targets:['wild_pidgeotto'],spare:['wild_pidgeotto'],turns:2,keep:['metapod']},seed:21,
   me:{hp:30,board:[{id:'story_pikachu'},{id:'metapod',atk:0}],hand:[],deck:[]},ai:{board:[{id:'wild_pidgeotto'}]}},
  fixedHand:['ep_ball'],handPool:MOVES,handSize:[2,3],deckPool:[[],['gust'],['quickattack'],['ep_ball']],
  foePool:['wild_pidgeotto','pidgey',{id:'pidgey',atk:2},'spearow',{id:'wild_pidgeotto',hp:5},{id:'wild_pidgeotto',atk:2}],foeSizes:[1,2],mana:[2,3,4],foeHp:[30],
  minSteps:4,minOdd:0,minCatch:1,minTries:0,maxNodes:30000,budgetSec:240,workers:4,robust:true,fix:one}}]};
