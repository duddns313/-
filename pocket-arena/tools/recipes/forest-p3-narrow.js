const T=t=>({id:t,kw:['taunt']});
module.exports={
 base:{foe:'로켓단',goal:{type:'lethal',keep:['pikachu']},seed:94,me:{board:[{id:'forest_butterfree'},{id:'pikachu'}],hand:[],deck:[]},ai:{board:[]}},
 fixedHand:['roar','recall','powertrick','mimic'],handPool:['harden','quickattack','gust','helpinghand','ether'],handSize:[0,1,2],deckPool:[[],['gust'],['quickattack']],
 foePool:[T('arbok'),T('ekans'),'weezing','rocket_meowth','lickitung','koffing'],foeSizes:[4],
 mana:[6,7,8,9],foeHp:[8,9,10,11,12,13],minSteps:10,minOdd:2,minTries:2,maxNodes:30000,budgetSec:300,workers:4,
 fix:s=>{if(!s.ai.board.some(u=>u.id==='lickitung'))return false;}};
