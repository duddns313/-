// 상록숲 v29 레시피: 기존 장면 카드 + 원작 기술 카드. 핵심 찾기 → 키우기.
const MV=['mv_counter','mv_dbond','mv_rage','mv_reversal','mv_follow','mv_substitute'];
const G=(o)=>Object.assign({coreSec:60,rounds:10,roundSec:45,beam:6},o);
module.exports={chapter:'forest2',stages:[
 G({id:'p1',tier:'T4',wide:{
  base:{foe:'구구 떼',goal:{type:'clear',keep:[['caterpie','metapod']]},seed:1,me:{board:[{id:'pikachu'},{id:'caterpie'}],hand:[],deck:[]},ai:{board:[]}},
  fixedHand:['metapod'],handPool:['recall','quickattack','gust','harden','stringshot',...MV],handSize:[1,2],deckPool:[[]],
  foePool:['pidgey',{id:'pidgey',hp:3},{id:'pidgey',atk:3},'flock_pidgeotto','spearow'],foeSizes:[2,3],mana:[2,3,4,5],foeHp:[30],
  minSteps:6,minOdd:1,minCatch:1,minTries:0,maxNodes:25000,budgetSec:60,workers:4}}),
 G({id:'p2',tier:'T4',wide:{
  base:{foe:'독침붕 떼',goal:{type:'survive',keep:['metapod']},seed:3,me:{board:[{id:'metapod',atk:0},{id:'pikachu'}],hand:[],deck:[]},ai:{board:[]}},
  fixedHand:[],handPool:['harden','recall','quickattack','stringshot','roar',...MV],handSize:[1,2],deckPool:[[]],
  foePool:['beedrill',{id:'beedrill',atk:7,hp:2},'wild_beedrill',{id:'wild_beedrill',hp:3},'kakuna'],foeSizes:[2,3],mana:[2,3,4],foeHp:[30],
  minSteps:4,minOdd:1,minCatch:1,minTries:0,maxNodes:20000,budgetSec:60,workers:4}}),
 G({id:'p3',tier:'T5',wide:{
  base:{foe:'로켓단',goal:{type:'lethal',keep:['pikachu']},seed:94,me:{board:[{id:'forest_butterfree'},{id:'pikachu'}],hand:[],deck:[]},ai:{board:[]}},
  fixedHand:[],handPool:['roar','harden','recall','quickattack','gust','stringshot',...MV],handSize:[2,3],deckPool:[[]],
  foePool:[{id:'ekans',kw:['taunt']},{id:'arbok',kw:['taunt']},'koffing','weezing','rocket_meowth','lickitung'],foeSizes:[2,3],mana:[3,4,5,6],foeHp:[6,8,10],
  minSteps:8,minOdd:1,minCatch:1,minTries:0,maxNodes:25000,budgetSec:60,workers:4}})]};
