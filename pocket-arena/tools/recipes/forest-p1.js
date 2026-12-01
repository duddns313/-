module.exports={
 base:{foe:'구구 떼',goal:{type:'clear',keep:[['caterpie','metapod']]},seed:1,me:{board:[{id:'pikachu'},{id:'caterpie'}],hand:[],deck:[]},ai:{board:[]}},
 fixedHand:['metapod'],handPool:['recall','quickattack','powertrick','helpinghand','harden','gust','stringshot'],handSize:[2,3],deckPool:[[],['quickattack']],
 foePool:['pidgey',{id:'pidgey',hp:3},'flock_pidgeotto','spearow',{id:'pidgey',atk:3}],foeSizes:[3,4],
 mana:[4,5,6],foeHp:[30],minSteps:8,minOdd:1,minTries:2,maxNodes:30000,budgetSec:360,workers:4};
