// 3장 3막 「달의 돌」: 삐삐가 달의 돌로 픽시(도발)로 진화 · 로켓단 포켓몬 2턴 안에 모두 치우기 · 삐삐(픽시)와 피카츄는 살아 있어야 함
const MOVES=['quickattack','gust','harden','roar','stringshot','helpinghand','mv_follow','powertrick','ep_rock','ep_again','recall','ep_thunder','mv_reversal'];
const comb=(a,k,s=0,p=[])=>k===0?[p]:a.slice(s).flatMap((x,i)=>comb(a,k-1,s+i+1,[...p,x]));
module.exports={name:'moon-p3b',
 axes:{h:[...comb(MOVES,1),...comb(MOVES,2)],mana:[2,3,4],ally:[[],['story_pidgeotto'],['brock_onix']],foes:[['ekans','koffing'],['ekans','koffing','koffing'],['ekans','ekans','koffing'],['ekans','koffing','zubat']],cf:[3,2]},
 hand:v=>[...v.h,'moon_clefable'],
 accept:p=>p.includes('[다음 턴]')&&p.indexOf('[다음 턴]')<p.length-1,
 make:v=>({foe:'로켓단',goal:{type:'clear',turns:2,keep:['story_pikachu',['moon_clefairy','moon_clefable']]},seed:33,
  me:{hp:30,mana:v.mana,board:[{id:'story_pikachu'},...v.ally.map(id=>({id})),{id:'moon_clefairy',hp:v.cf}],hand:['moon_clefable',...v.h],deck:[]},
  ai:{hp:30,board:v.foes.map(id=>({id}))}})};
