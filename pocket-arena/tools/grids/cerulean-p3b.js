// 4장 3막 v2: v1(아쿠스타 아군)은 너무 쉬움(배우는 플레이어 1~6번) → 아쿠스타는 지쳐 쉬고, 이슬의 별가사리가 돕는다 · 로켓단을 더 빽빽하게
const MOVES=['quickattack','gust','harden','roar','stringshot','helpinghand','mv_follow','powertrick','ep_again','recall','ep_thunder','ep_rock'];
const comb=(a,k,s=0,p=[])=>k===0?[p]:a.slice(s).flatMap((x,i)=>comb(a,k-1,s+i+1,[...p,x]));
module.exports={name:'cerulean-p3b',
 axes:{h:[...comb(MOVES,2),...comb(MOVES,3)],mana:[1,2,3],foes:[['ekans','koffing','rocket_meowth'],['ekans','ekans','koffing'],['koffing','koffing','rocket_meowth'],['ekans','koffing','koffing']],sy:[{},{hp:2}]},
 accept:p=>p.includes('[다음 턴]')&&p.indexOf('[다음 턴]')<p.length-1,
 make:v=>({foe:'로켓단',goal:{type:'clear',turns:2,keep:['story_pikachu','staryu']},seed:43,
  events:[{me:2,side:'me',text:'펑! 물을 빨아들이던 호스가 터져 체육관이 물바다가 됐다. 모두 흠뻑 젖었다!',fx:[{k:'wetAll'}]}],
  me:{hp:30,mana:v.mana,board:[{id:'story_pikachu'},{id:'staryu',...v.sy}],hand:[...v.h],deck:[]},
  ai:{hp:30,board:v.foes.map(id=>({id}))}})};
