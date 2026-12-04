// 3장 2막 「삐삐를 지켜라」: 로켓단의 아보(맹독)·또가스(쓰러지면 모두에게 피해 1)를 2턴 안에 모두 치우기 · 삐삐는 살아 있어야 함
const MOVES=['quickattack','gust','harden','roar','stringshot','helpinghand','mv_follow','mv_substitute','powertrick','ep_rock','ep_again','recall','ep_thunder'];
const comb=(a,k,s=0,p=[])=>k===0?[p]:a.slice(s).flatMap((x,i)=>comb(a,k-1,s+i+1,[...p,x]));
module.exports={name:'moon-p2',
 axes:{h:[...comb(MOVES,2),...comb(MOVES,3)],mana:[2,3],ally:[[],['staryu']],foes:[['ekans','koffing'],['ekans','koffing','zubat'],['koffing','koffing','ekans']],cf:[3,2]},
 accept:p=>p.includes('[다음 턴]')&&p.indexOf('[다음 턴]')<p.length-1,
 make:v=>({foe:'로켓단',goal:{type:'clear',turns:2,keep:['story_pikachu','moon_clefairy']},seed:32,
  me:{hp:30,mana:v.mana,board:[{id:'story_pikachu'},...v.ally.map(id=>({id})),{id:'moon_clefairy',hp:v.cf}],hand:[...v.h],deck:[]},
  ai:{hp:30,board:v.foes.map(id=>({id}))}})};
