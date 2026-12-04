// 테스트 퍼즐(플레이 기록 수집용, v96): 점수가 서로 다른 여러 턴 퍼즐을 골고루 모아, 어떤 점수가 사람 느낌과 맞는지 잰다.
// 일부러 쉬운 판(막힘 0)도 받는다. 통제 가능성(robust)은 필수 — 운으로 어려운 판은 이미 기록으로 확인됨.
const MOVES=['quickattack','gust','harden','roar','recall','stringshot','mv_rage','mv_reversal','mv_follow','mv_substitute','helpinghand'];
const T=(id,goal,meBoard,foePool,ev,extra)=>({id,tier:'T3',coreSec:60,rounds:6,roundSec:45,beam:6,wide:Object.assign({
  base:{foe:'연구원',goal:Object.assign({turns:2},goal),seed:7,events:ev,me:{board:meBoard,hand:[],deck:[]},ai:{board:[]}},
  fixedHand:[],handPool:MOVES,handSize:[2,3],deckPool:[[],['gust'],['roar'],['harden'],['quickattack']],foePool,foeSizes:[2,3],mana:[2,3],foeHp:[30],
  minSteps:5,minOdd:0,minCatch:0,minTries:0,maxNodes:25000,budgetSec:120,workers:4,robust:true},extra||{})});
const sm=(id,n,text)=>[{foe:1,side:'ai',text,fx:[{k:'summon',id,n}]}];
module.exports={chapter:'testset',stages:[
 T('X1',{type:'clear',keep:['pikachu']},[{id:'pikachu'},{id:'mankey'}],['zubat','rattata','ekans','spearow',{id:'pidgey',hp:3}],sm('zubat',2,'동굴 안쪽에서 주뱃 떼가 날아왔다!')),
 T('X2',{type:'lethal'},[{id:'machoke'},{id:'eevee'}],['persian','hoothoot','lickitung','ekans'],sm('hoothoot',1,'부우부가 상대 앞을 막아섰다!'),{foeHp:[6,8,10]}),
 T('X3',{type:'survive',keep:['eevee']},[{id:'eevee'},{id:'dunsparce'}],['arbok','persian','fearow','raticate','tauros'],sm('raticate',1,'레트라가 뛰어들었다!')),
 T('X4',{type:'clear'},[{id:'pikachu'},{id:'jigglypuff'}],['persian','raticate','dugtrio','zubat','golbat'],sm('golbat',1,'골뱃이 내려왔다!'))]};
