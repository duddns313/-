// 배틀연구소 레시피 (v29): 출연 제한 없음. 원작 기술 카드(카운터·동귀어진·분노·기사회생·주목 끌기·대타출동)로 함정을 만든다.
const MOVES=['quickattack','gust','harden','roar','recall','stringshot','mv_counter','mv_dbond','mv_rage','mv_reversal','mv_follow','mv_substitute'];
const T=(id,tier,goal,meBoard,foePool,extra)=>({id,tier,coreSec:60,rounds:10,roundSec:45,beam:6,wide:Object.assign({
  base:{foe:'연구원',goal,seed:5,me:{board:meBoard,hand:[],deck:[]},ai:{board:[]}},
  fixedHand:[],handPool:MOVES,handSize:[2,3],deckPool:[[]],foePool,foeSizes:[2,3],mana:[2,3,4,5],foeHp:[30],
  minSteps:tier==='T5'?9:7,minOdd:1,minCatch:1,minTries:0,maxNodes:25000,budgetSec:50,workers:4},extra||{})});
const lethalFoes=[{id:'lickitung'},{id:'pupitar'},'golbat','arbok','persian','hoothoot'];
const clearFoes=['persian','raticate','dugtrio','tauros','ekans','zubat','golbat'];
const surviveFoes=['arbok','persian','fearow','golbat','tauros','raticate'];
module.exports={chapter:'lab',stages:[
 T('L1','T4',{type:'lethal'},[{id:'machoke'},{id:'mankey'}],lethalFoes,{foeHp:[6,8,10,12]}),
 T('L2','T4',{type:'clear'},[{id:'pikachu'},{id:'eevee'}],clearFoes),
 T('L3','T4',{type:'survive',keep:['eevee']},[{id:'eevee'},{id:'dunsparce'}],surviveFoes),
 T('L4','T5',{type:'lethal'},[{id:'nidorino'},{id:'jigglypuff'}],lethalFoes,{foeHp:[8,10,12,14]}),
 T('L5','T5',{type:'clear'},[{id:'machoke'},{id:'pikachu'}],clearFoes),
 T('L6','T5',{type:'survive',keep:['jigglypuff']},[{id:'jigglypuff'},{id:'eevee'}],surviveFoes)]};
