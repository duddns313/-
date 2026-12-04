// 2차: 근육몬+망키 쪽은 1차에서 충분히 모았으니(L2~L4), 피카츄+이브이 쪽만
// 연구소 후보: 2턴 일격(상대 트레이너 쓰러뜨리기) · robust + 첫 턴 정답 하나 · 정답이 두 턴에 걸침 · (spoil은 설치할 때 붙임 — 탐색 중엔 느려서 뺌)
// 플레이 기록: 피해량을 딱 맞추는 계산이 재미 → 상대 체력을 빠듯하게
const MOVES=['quickattack','gust','harden','roar','recall','stringshot','mv_counter','mv_rage','mv_reversal','mv_follow','mv_substitute','helpinghand','powertrick'];
const FOES=['lickitung','golbat','arbok','persian','hoothoot','tauros','raticate'];
const comb=(a,k,s=0,p=[])=>k===0?[p]:a.slice(s).flatMap((x,i)=>comb(a,k-1,s+i+1,[...p,x]));
const multi=(a,k,s=0,p=[])=>k===0?[p]:a.slice(s).flatMap((x,i)=>multi(a,k-1,s+i,[...p,x]));
module.exports={name:'lab-lethal2b',
 axes:{me:[['pikachu','eevee']],h:[...comb(MOVES,2),...comb(MOVES,3)],mana:[2,3],foes:multi(FOES,2),hp:[8,10,12]},
 make:v=>({foe:'연구원',goal:{type:'lethal',turns:2},seed:5,me:{mana:v.mana,board:v.me.map(id=>({id})),hand:[...v.h],deck:[]},ai:{hp:v.hp,board:v.foes.map(id=>({id}))}}),
 accept:p=>p.includes('[다음 턴]')&&p.indexOf('[다음 턴]')<p.length-1};
