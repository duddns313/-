const T=t=>({id:t,kw:['taunt']});
module.exports={
 base:{foe:'로켓단',goal:{type:'lethal',keep:['pikachu']},seed:94,me:{board:[{id:'forest_butterfree'},{id:'pikachu'}],hand:[],deck:[]},ai:{board:[]}},
 fixedHand:[],handPool:['roar','harden','recall','quickattack','gust','powertrick','helpinghand','mimic','explosion'],handSize:[4,5],
 foePool:[T('ekans'),T('arbok'),'koffing','weezing','rocket_meowth','lickitung'],foeSizes:[3,4],
 mana:[6,8],foeHp:[8,10,12,14],minSteps:7,minOdd:2,minTries:1,maxNodes:30000,budgetSec:420,workers:4,
 fix:s=>{const h=s.me.hand;if(!h.some(x=>['powertrick','helpinghand','quickattack','gust'].includes(x)))return false;}};
