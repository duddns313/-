// 2장 3막 「스프링클러와 동생들」: 롱스톤 쓰러뜨리기 · 동생들의 꼬마돌(도발)은 쓰러뜨리면 안 됨 · 내 2턴 시작에 모두 젖음(젖은 바위엔 전기가 통함)
const MOVES=['quickattack','gust','harden','roar','stringshot','helpinghand','mv_follow','mv_substitute','powertrick','mv_reversal','ep_rock','ep_overcharge','recall'];
const comb=(a,k,s=0,p=[])=>k===0?[p]:a.slice(s).flatMap((x,i)=>comb(a,k-1,s+i+1,[...p,x]));
module.exports={name:'pewter-p3',
 axes:{h:[...comb(MOVES,1),...comb(MOVES,2),...comb(MOVES,3)],mana:[2,3,4],ox:[{hp:10},{hp:12},{hp:14}],extra:[[],['geodude'],['sandshrew']],kidNow:[true]},
 // 1차(6552판): 정답 하나가 1턴에 끝나 동생·스프링클러를 안 씀 → 동생은 처음부터, 롱스톤 더 단단히, 정답은 2턴에 걸쳐야
 accept:p=>p.includes('[다음 턴]')&&p.indexOf('[다음 턴]')<p.length-1,
 make:v=>({foe:'웅',rules:['rockwall'],goal:{type:'defeat',targets:['brock_onix'],spare:['kid_geodude'],turns:2,keep:['story_pikachu']},seed:13,
  events:[...(v.kidNow?[]:[{foe:1,side:'ai',text:'"형아를 괴롭히지 마!" — 웅의 동생들이 꼬마돌을 안고 롱스톤 앞을 막아섰다!',fx:[{k:'summon',id:'kid_geodude',n:1}]}]),
          {me:2,side:'me',text:'쏴아아— 천장의 스프링클러가 터졌다! 모두 흠뻑 젖었다.',fx:[{k:'wetAll'}]}],
  me:{hp:30,mana:v.mana,board:[{id:'story_pikachu'},{id:'story_pidgeotto'}],hand:[...v.h],deck:[]},
  ai:{hp:30,board:[{id:'brock_onix',...v.ox},...(v.kidNow?[{id:'kid_geodude'}]:[]),...v.extra.map(id=>({id}))]}})};
