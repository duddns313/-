// 상록숲 레시피 (v28). 평범한 쓸모가 강한 카드(돌아와!·전광석화·바람·단단해지기·울부짖기·실뿜기) 위주, 특수 카드는 최대 1장.
const TG=['powertrick','mimic','helpinghand','explosion','ether'];
const oneTelegraph=s=>s.me.hand.filter(x=>['powertrick','mimic','helpinghand','explosion','ether'].includes(x)).length<=1;
module.exports={chapter:'forest',stages:[
 {id:'p1',tier:'T4',coreHand:[0,1,2],coreFoes:[1,2],coreSec:60,wide:{
  base:{foe:'구구 떼',goal:{type:'clear',keep:[['caterpie','metapod']]},seed:1,me:{board:[{id:'pikachu'},{id:'caterpie'}],hand:[],deck:[]},ai:{board:[]}},
  fixedHand:['metapod'],handPool:['recall','quickattack','gust','harden','stringshot','roar','powertrick'],handSize:[2,3],deckPool:[[],['quickattack'],['gust']],
  foePool:['pidgey',{id:'pidgey',hp:3},{id:'pidgey',atk:3},'flock_pidgeotto','spearow'],foeSizes:[3,4],mana:[3,4,5,6],foeHp:[30],
  minSteps:7,minOdd:1,minCatch:1,minTries:1,maxNodes:30000,budgetSec:150,workers:4,fix:s=>s.me.hand.filter(x=>['powertrick','mimic','helpinghand','explosion','ether'].includes(x)).length<=1}},
 {id:'p2',tier:'T4',narrowSec:80,wide:{
  base:{foe:'독침붕 떼',goal:{type:'survive',keep:['metapod']},seed:3,me:{board:[{id:'metapod',atk:0},{id:'pikachu'}],hand:[],deck:[]},ai:{board:[]}},
  fixedHand:[],handPool:['harden','recall','quickattack','stringshot','roar','gust','powertrick'],handSize:[3,4],deckPool:[[],['stringshot'],['quickattack']],
  foePool:['beedrill',{id:'beedrill',atk:7,hp:2},'wild_beedrill',{id:'wild_beedrill',hp:3},'kakuna'],foeSizes:[3,4],mana:[3,4,5],foeHp:[30],
  minSteps:4,minOdd:1,minCatch:1,minTries:1,maxNodes:20000,budgetSec:150,workers:4,fix:s=>s.me.hand.filter(x=>['powertrick','mimic','helpinghand','explosion','ether'].includes(x)).length<=1}},
 {id:'p3',tier:'T5',narrowSec:90,wide:{
  base:{foe:'로켓단',goal:{type:'lethal',keep:['pikachu']},seed:94,me:{board:[{id:'forest_butterfree'},{id:'pikachu'}],hand:[],deck:[]},ai:{board:[]}},
  fixedHand:[],handPool:['roar','harden','recall','quickattack','gust','stringshot','powertrick','mimic'],handSize:[4,5],deckPool:[[],['gust'],['quickattack']],
  foePool:[{id:'ekans',kw:['taunt']},{id:'arbok',kw:['taunt']},'koffing','weezing','rocket_meowth','lickitung'],foeSizes:[3,4],mana:[5,6,7,8],foeHp:[7,9,11,13],
  minSteps:8,minOdd:1,minCatch:1,minTries:1,maxNodes:30000,budgetSec:180,workers:4,fix:s=>s.me.hand.filter(x=>['powertrick','mimic','helpinghand','explosion','ether'].includes(x)).length<=1}}]};
