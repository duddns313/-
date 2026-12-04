// 4장 2막 「피죤 대 아쿠스타」: 2턴 안에 이슬의 아쿠스타(냉기: 때리거나 맞으면 얼림) 쓰러뜨리기 · 피죤은 살아 있어야 함
const MOVES=['quickattack','gust','harden','roar','stringshot','helpinghand','mv_follow','powertrick','ep_again','recall','mv_reversal','mv_substitute'];
const comb=(a,k,s=0,p=[])=>k===0?[p]:a.slice(s).flatMap((x,i)=>comb(a,k-1,s+i+1,[...p,x]));
module.exports={name:'cerulean-p2',
 axes:{h:[...comb(MOVES,2),...comb(MOVES,3)],mana:[2,3],st:[{hp:6},{hp:8},{hp:8,atk:4}],extra:[[],['staryu'],['shellder'],['goldeen']]},
 accept:p=>p.includes('[다음 턴]')&&p.indexOf('[다음 턴]')<p.length-1,
 make:v=>({foe:'이슬',goal:{type:'defeat',targets:['starmie'],turns:2,keep:['story_pidgeotto']},seed:42,
  me:{hp:30,mana:v.mana,board:[{id:'story_pidgeotto'},{id:'forest_butterfree'}],hand:[...v.h],deck:[]},
  ai:{hp:30,board:[{id:'starmie',...v.st},...v.extra.map(id=>({id}))]}})};
