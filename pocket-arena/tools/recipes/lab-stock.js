// 배틀연구소 창고 (v31): 깨달음 ★4 · 깨달음 둘(합치기) ★5 · 숙련 M4 — 단계마다 서로 다른 합격 판을 여러 개(keep) 모은다.
const MOVES=['quickattack','gust','harden','roar','recall','stringshot','mv_counter','mv_dbond','mv_rage','mv_reversal','mv_follow','mv_substitute'];
const TAUGHT=['기사회생','대타출동','분노','카운터','동귀어진','도발 세우기','상대에게 도발 붙이기','상대에게 카운터','상대에게 동귀어진','상대 되돌리기','되돌려 다시 내기','내 포켓몬 치기','튼튼함','얼림'];
const base=(goal,me)=>({foe:'연구원',goal,seed:5,me:{board:me,hand:[],deck:[]},ai:{board:[]}});
const lethalFoes=[{id:'lickitung'},{id:'pupitar'},'golbat','arbok','persian','hoothoot','tauros'];
const clearFoes=['persian','raticate','dugtrio','tauros','ekans','zubat','golbat'];
const W=(o)=>Object.assign({fixedHand:[],handPool:MOVES,handSize:[2,3],deckPool:[[]],foeSizes:[2,3],mana:[2,3,4,5],foeHp:[30],maxNodes:25000,budgetSec:50,workers:4,minTries:0},o);
const S=(o)=>Object.assign({coreSec:60,rounds:8,roundSec:45,beam:6},o);
module.exports={chapter:'lab-stock',stages:[
 S({id:'I4a',tier:'T4',keep:4,wide:W({base:base({type:'lethal'},[{id:'machoke'},{id:'mankey'}]),foePool:lethalFoes,foeHp:[6,8,10,12],minSteps:6,minOdd:1,minCatch:1})}),
 S({id:'I4b',tier:'T4',keep:4,wide:W({base:base({type:'clear'},[{id:'pikachu'},{id:'eevee'}]),foePool:clearFoes,minSteps:6,minOdd:1,minCatch:1})}),
 S({id:'I5a',tier:'T5',keep:3,merge:true,mergeTop:28,mergeSec:150,wide:W({base:base({type:'lethal'},[{id:'nidorino'},{id:'jigglypuff'}]),foePool:lethalFoes,foeHp:[8,10,12,14],minSteps:8,minOdd:1,minCatch:1})}),
 S({id:'I5b',tier:'T5',keep:3,merge:true,mergeTop:28,mergeSec:150,wide:W({base:base({type:'clear'},[{id:'machoke'},{id:'pikachu'}]),foePool:clearFoes,minSteps:8,minOdd:1,minCatch:1})}),
 S({id:'M4a',tier:'M4',keep:4,coreHand:[2,3],coreFoes:[2,3],wide:W({mode:'mastery',useTricks:TAUGHT,minTricks:1,base:base({type:'lethal'},[{id:'machoke'},{id:'eevee'}]),foePool:lethalFoes,foeHp:[8,10,12,14],handSize:[3,4],minSteps:8})}),
 S({id:'M4b',tier:'M4',keep:4,coreHand:[2,3],coreFoes:[2,3],wide:W({mode:'mastery',useTricks:TAUGHT,minTricks:1,base:base({type:'clear'},[{id:'pikachu'},{id:'mankey'}]),foePool:clearFoes,handSize:[3,4],minSteps:8})}),
 S({id:'I4s',tier:'T4',keep:2,wide:W({base:base({type:'survive',keep:['eevee']},[{id:'eevee'},{id:'dunsparce'}]),foePool:['arbok','persian','fearow','golbat','tauros','raticate'],minSteps:4,minOdd:1,minCatch:1})})]};
