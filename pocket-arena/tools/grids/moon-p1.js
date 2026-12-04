// 3장 1막 「어둠 속 주뱃 떼」: 동굴의 주뱃(맹독)을 이번 턴에 모두 치우기 · 지우의 피카츄는 살아 있어야 함
// 맹독: 주뱃과 맞붙으면(때리든 맞든) 피해를 받은 쪽이 바로 쓰러짐 — 보호막(단단해지기)이면 막힘
const MOVES=['quickattack','gust','harden','ep_rock','powertrick','ep_thunder','helpinghand','ep_again','mv_reversal','mv_substitute','recall','ep_overcharge'];
const comb=(a,k,s=0,p=[])=>k===0?[p]:a.slice(s).flatMap((x,i)=>comb(a,k-1,s+i+1,[...p,x]));
module.exports={name:'moon-p1',
 axes:{h:[...comb(MOVES,2),...comb(MOVES,3)],mana:[2,3,4],ally:['story_pidgeotto','brock_onix','staryu'],z:[[2,2,2],[2,2,2,2],[1,2,2,2],[2,2,3]]},
 make:v=>({foe:'주뱃 떼',goal:{type:'clear',keep:['story_pikachu']},seed:31,
  me:{hp:30,mana:v.mana,board:[{id:'story_pikachu'},{id:v.ally}],hand:[...v.h],deck:[]},
  ai:{hp:30,board:v.z.map(hp=>({id:'zubat',hp}))}})};
