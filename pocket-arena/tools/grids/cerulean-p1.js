// 4장 1막 「버터플 대 별가사리」: 이슬의 물 포켓몬을 이번 턴에 모두 치우기 · 피카츄는 이슬과 싸우기 싫어 나서지 않음(내 필드: 버터플·피죤)
const MOVES=['quickattack','gust','harden','roar','stringshot','helpinghand','mv_follow','powertrick','ep_again','recall','mv_reversal','mv_substitute'];
const comb=(a,k,s=0,p=[])=>k===0?[p]:a.slice(s).flatMap((x,i)=>comb(a,k-1,s+i+1,[...p,x]));
const multi=(a,k,s=0,p=[])=>k===0?[p]:a.slice(s).flatMap((x,i)=>multi(a,k-1,s+i,[...p,x]));
const POOL=['staryu','goldeen','horsea','shellder','seel'];
module.exports={name:'cerulean-p1',
 axes:{h:[...comb(MOVES,2),...comb(MOVES,3)],mana:[2,3,4],foes:[...multi(POOL,2),...multi(POOL,3)].filter(f=>f.includes('staryu'))},
 make:v=>({foe:'이슬',goal:{type:'clear',keep:['forest_butterfree']},seed:41,
  me:{hp:30,mana:v.mana,board:[{id:'forest_butterfree'},{id:'story_pidgeotto'}],hand:[...v.h],deck:[]},
  ai:{hp:30,board:v.foes.map(id=>({id}))}})};
