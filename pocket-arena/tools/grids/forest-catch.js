// 1장 「우두머리 피죤 잡기」를 찾았던 격자(작게 줄인 재현판) — 설치된 판: 대타출동·번개·파워트릭, 마나 4, 피죤 체력 7
module.exports={name:'forest-catch',
 axes:{h:[['ep_thunder','powertrick','mv_substitute'],['harden','ep_rock'],['ep_thunder','mv_reversal']],mana:[3,4],hp:[6,7,8]},
 make:v=>({foe:'야생 피죤',goal:{type:'catch',targets:['wild_pidgeotto'],spare:['wild_pidgeotto'],keep:['metapod']},seed:21,
  me:{mana:v.mana,board:[{id:'story_pikachu'},{id:'metapod',atk:0}],hand:['ep_ball',...v.h],deck:[]},ai:{board:[{id:'wild_pidgeotto',hp:v.hp}]}})};
