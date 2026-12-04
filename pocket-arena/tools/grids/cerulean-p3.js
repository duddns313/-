// 4장 3막 「로켓단의 물빨이 호스」: 체육관 수영장 물을 빨아들이는 로켓단 · 이슬의 아쿠스타와 함께 · 2턴 안에 모두 치우기 · 내 2턴 시작에 호스가 터져 모두 젖음(젖으면 전기 피해 +1)
const MOVES=['quickattack','gust','harden','roar','stringshot','helpinghand','mv_follow','powertrick','ep_again','recall','ep_thunder','ep_rock'];
const comb=(a,k,s=0,p=[])=>k===0?[p]:a.slice(s).flatMap((x,i)=>comb(a,k-1,s+i+1,[...p,x]));
module.exports={name:'cerulean-p3',
 axes:{h:[...comb(MOVES,2),...comb(MOVES,3)],mana:[2,3],foes:[['ekans','koffing','rocket_meowth'],['ekans','koffing'],['koffing','rocket_meowth'],['ekans','rocket_meowth']],sm:[{},{hp:3}]},
 accept:p=>p.includes('[다음 턴]')&&p.indexOf('[다음 턴]')<p.length-1,
 make:v=>({foe:'로켓단',goal:{type:'clear',turns:2,keep:['story_pikachu','starmie']},seed:43,
  events:[{me:2,side:'me',text:'펑! 물을 빨아들이던 호스가 터져 체육관이 물바다가 됐다. 모두 흠뻑 젖었다!',fx:[{k:'wetAll'}]}],
  me:{hp:30,mana:v.mana,board:[{id:'story_pikachu'},{id:'starmie',...v.sm}],hand:[...v.h],deck:[]},
  ai:{hp:30,board:v.foes.map(id=>({id}))}})};
