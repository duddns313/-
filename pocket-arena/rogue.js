/* ============================================================
   포켓몬 로드 (로그라이크) 데이터 — 주인공은 포켓몬 한 마리, 카드는 그 포켓몬의 "기술"
   기술 카드: {id, name, type, cost, kind:'atk'|'def'|'skill'|'power', r:'C'|'U'|'R', target:'foe'|'all'|'self', fx:[...], up:{...강화 시 바뀌는 값}, exhaust}
   효과(fx): dmg n(hits) · block n · draw n · energy n · heal n · foe:{weak,vuln,poison,burn} · self:{atk,def,...}
             blockToDmg(막기만큼 피해) · poisonX(독 배로) · lifesteal(준 피해만큼 회복)
   상태: 공격↑(atk) 피해 +n · 방어↑(def) 막기 +n · 공격↓(weak) 주는 피해 ×0.75 · 방어↓(vuln) 받는 피해 ×1.5
         독(poison) 내 턴 시작에 n 피해 후 1 줄어듦 · 화상(burn) 턴 끝에 2 피해, n턴 · 씨뿌리기(seed) 턴 끝에 n 빨아들임
   ============================================================ */
const RG_CARDS=[
  // ---- 노말 (모두 배울 수 있음)
  {id:'tackle',name:'몸통박치기',type:'노말',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmg',n:6}],up:{fx:[{k:'dmg',n:9}]}},
  {id:'curl',name:'웅크리기',type:'노말',cost:1,kind:'def',r:'S',target:'self',fx:[{k:'block',n:5}],up:{fx:[{k:'block',n:8}]}},
  {id:'quickatk',name:'전광석화',type:'노말',cost:0,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:4},{k:'draw',n:1}],up:{fx:[{k:'dmg',n:6},{k:'draw',n:1}]}},
  {id:'growl',name:'울음소리',type:'노말',cost:1,kind:'skill',r:'C',target:'all',fx:[{k:'foe',weak:2}],up:{fx:[{k:'foe',weak:3}],cost:0}},
  {id:'leer',name:'째려보기',type:'노말',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'foe',vuln:2},{k:'draw',n:1}],up:{fx:[{k:'foe',vuln:3},{k:'draw',n:1}]}},
  {id:'doubleedge',name:'이판사판태클',type:'노말',cost:2,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:16},{k:'recoil',n:3}],up:{fx:[{k:'dmg',n:21},{k:'recoil',n:3}]}},
  {id:'protect',name:'방어',type:'노말',cost:2,kind:'def',r:'U',target:'self',fx:[{k:'block',n:14}],up:{fx:[{k:'block',n:19}]}},
  {id:'swordsdance',name:'칼춤',type:'노말',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',atk:2}],up:{fx:[{k:'self',atk:3}]}},
  {id:'harden',name:'단단해지기',type:'노말',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',def:2}],up:{fx:[{k:'self',def:3}]}},
  {id:'bodyslam',name:'누르기',type:'노말',cost:1,kind:'atk',r:'U',target:'foe',fx:[{k:'blockToDmg'}],up:{cost:0}},
  {id:'recover',name:'HP회복',type:'노말',cost:2,kind:'skill',r:'R',target:'self',exhaust:true,fx:[{k:'heal',n:12}],up:{fx:[{k:'heal',n:18}]}},
  {id:'hyperbeam',name:'파괴광선',type:'노말',cost:3,kind:'atk',r:'R',target:'foe',fx:[{k:'dmg',n:30},{k:'tired'}],up:{fx:[{k:'dmg',n:38},{k:'tired'}]}},
  {id:'focus',name:'기합모으기',type:'노말',cost:1,kind:'skill',r:'U',target:'self',fx:[{k:'energyNext',n:2}],up:{cost:0}},
  {id:'swift',name:'스피드스타',type:'노말',cost:1,kind:'atk',r:'C',target:'all',fx:[{k:'dmg',n:5}],up:{fx:[{k:'dmg',n:8}]}},
  // ---- 불꽃
  {id:'ember',name:'불꽃세례',type:'불꽃',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmg',n:5},{k:'foe',burn:2}],up:{fx:[{k:'dmg',n:7},{k:'foe',burn:3}]}},
  {id:'flamewheel',name:'화염자동차',type:'불꽃',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:7},{k:'block',n:3}],up:{fx:[{k:'dmg',n:9},{k:'block',n:5}]}},
  {id:'firespin',name:'회오리불꽃',type:'불꽃',cost:1,kind:'skill',r:'C',target:'all',fx:[{k:'foe',burn:3}],up:{fx:[{k:'foe',burn:4}]}},
  {id:'smokescreen',name:'연막',type:'노말',cost:0,kind:'skill',r:'C',target:'all',fx:[{k:'foe',weak:1}],up:{fx:[{k:'foe',weak:2}]}},
  {id:'flamethrower',name:'화염방사',type:'불꽃',cost:2,kind:'atk',r:'U',target:'foe',fx:[{k:'dmg',n:13},{k:'foe',burn:2}],up:{fx:[{k:'dmg',n:17},{k:'foe',burn:3}]}},
  {id:'sunnyday',name:'쾌청',type:'불꽃',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',sun:1}],up:{cost:0}},
  {id:'heatwave',name:'열풍',type:'불꽃',cost:2,kind:'atk',r:'U',target:'all',fx:[{k:'dmg',n:9},{k:'foe',burn:1}],up:{fx:[{k:'dmg',n:12},{k:'foe',burn:2}]}},
  {id:'overheat',name:'오버히트',type:'불꽃',cost:2,kind:'atk',r:'R',target:'foe',fx:[{k:'dmg',n:26},{k:'self',atk:-2}],up:{fx:[{k:'dmg',n:32},{k:'self',atk:-2}]}},
  {id:'blazeup',name:'맹화',type:'불꽃',cost:2,kind:'power',r:'R',target:'self',fx:[{k:'self',blaze:1}],up:{cost:1}},
  // ---- 물
  {id:'watergun',name:'물대포',type:'물',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmg',n:7}],up:{fx:[{k:'dmg',n:10}]}},
  {id:'withdraw',name:'껍질에숨기',type:'물',cost:1,kind:'def',r:'S',target:'self',fx:[{k:'block',n:7}],up:{fx:[{k:'block',n:10}]}},
  {id:'bubble',name:'거품',type:'물',cost:1,kind:'atk',r:'C',target:'all',fx:[{k:'dmg',n:4},{k:'foe',weak:1}],up:{fx:[{k:'dmg',n:6},{k:'foe',weak:1}]}},
  {id:'aquaring',name:'아쿠아링',type:'물',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',regen:2}],up:{fx:[{k:'self',regen:3}]}},
  {id:'waterpulse',name:'물의파동',type:'물',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:6},{k:'block',n:4}],up:{fx:[{k:'dmg',n:8},{k:'block',n:6}]}},
  {id:'rapidspin',name:'고속스핀',type:'노말',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:3,hits:2},{k:'cleanse'}],up:{fx:[{k:'dmg',n:4,hits:2},{k:'cleanse'}]}},
  {id:'surf',name:'파도타기',type:'물',cost:2,kind:'atk',r:'U',target:'all',fx:[{k:'dmg',n:10}],up:{fx:[{k:'dmg',n:14}]}},
  {id:'irondefense',name:'철벽',type:'강철',cost:2,kind:'def',r:'U',target:'self',fx:[{k:'block',n:10},{k:'self',def:1}],up:{fx:[{k:'block',n:13},{k:'self',def:1}]}},
  {id:'hydropump',name:'하이드로펌프',type:'물',cost:3,kind:'atk',r:'R',target:'foe',fx:[{k:'dmg',n:28}],up:{fx:[{k:'dmg',n:36}]}},
  {id:'shellsmash',name:'껍질깨기',type:'노말',cost:1,kind:'power',r:'R',target:'self',fx:[{k:'self',atk:3,def:-2}],up:{fx:[{k:'self',atk:4,def:-1}]}},
  // ---- 풀
  {id:'vinewhip',name:'덩굴채찍',type:'풀',cost:1,kind:'atk',r:'S',target:'foe',fx:[{k:'dmg',n:3,hits:2}],up:{fx:[{k:'dmg',n:4,hits:2}]}},
  {id:'leechseed',name:'씨뿌리기',type:'풀',cost:1,kind:'skill',r:'S',target:'foe',fx:[{k:'foe',seed:3}],up:{fx:[{k:'foe',seed:4}]}},
  {id:'razorleaf',name:'잎날가르기',type:'풀',cost:1,kind:'atk',r:'C',target:'all',fx:[{k:'dmg',n:5}],up:{fx:[{k:'dmg',n:8}]}},
  {id:'poisonpowder',name:'독가루',type:'독',cost:1,kind:'skill',r:'C',target:'foe',fx:[{k:'foe',poison:5}],up:{fx:[{k:'foe',poison:7}]}},
  {id:'sleeppowder',name:'수면가루',type:'풀',cost:1,kind:'skill',r:'U',target:'foe',exhaust:true,fx:[{k:'foe',sleep:1}],up:{exhaust:false}},
  {id:'megadrain',name:'메가드레인',type:'풀',cost:1,kind:'atk',r:'C',target:'foe',fx:[{k:'dmg',n:6},{k:'lifesteal'}],up:{fx:[{k:'dmg',n:9},{k:'lifesteal'}]}},
  {id:'growth',name:'성장',type:'노말',cost:1,kind:'power',r:'U',target:'self',fx:[{k:'self',atk:1,def:1}],up:{fx:[{k:'self',atk:2,def:1}]}},
  {id:'toxic',name:'맹독',type:'독',cost:1,kind:'skill',r:'U',target:'foe',fx:[{k:'poisonX',n:2}],up:{cost:0}},
  {id:'solarbeam',name:'솔라빔',type:'풀',cost:2,kind:'atk',r:'R',target:'foe',fx:[{k:'dmg',n:24}],up:{fx:[{k:'dmg',n:32}]}},
  {id:'synthesis',name:'광합성',type:'풀',cost:1,kind:'skill',r:'U',target:'self',exhaust:true,fx:[{k:'heal',n:8},{k:'block',n:6}],up:{fx:[{k:'heal',n:11},{k:'block',n:8}]}},
];
const RG_CARD=Object.fromEntries(RG_CARDS.map(c=>[c.id,c]));
/* 시작 포켓몬: 체력 · 시작 덱 · 배울 수 있는 기술(보상 후보) — 자기 타입 기술 + 노말 기술 */
const RG_STARTERS=[
  {id:'charmander',dex:4,name:'파이리',type:'불꽃',hp:70,deck:['tackle','tackle','tackle','tackle','curl','curl','curl','curl','ember','smokescreen'],
   evo:[{dex:5,name:'리자드',hp:12},{dex:6,name:'리자몽',hp:15}],learn:['flamewheel','firespin','flamethrower','sunnyday','heatwave','overheat','blazeup','smokescreen']},
  {id:'squirtle',dex:7,name:'꼬부기',type:'물',hp:76,deck:['tackle','tackle','tackle','tackle','curl','curl','curl','withdraw','watergun','bubble'],
   evo:[{dex:8,name:'어니부기',hp:12},{dex:9,name:'거북왕',hp:15}],learn:['bubble','aquaring','waterpulse','rapidspin','surf','irondefense','hydropump','shellsmash']},
  {id:'bulbasaur',dex:1,name:'이상해씨',type:'풀',hp:74,deck:['tackle','tackle','tackle','tackle','curl','curl','curl','curl','vinewhip','leechseed'],
   evo:[{dex:2,name:'이상해풀',hp:12},{dex:3,name:'이상해꽃',hp:15}],learn:['razorleaf','poisonpowder','sleeppowder','megadrain','growth','toxic','solarbeam','synthesis']},
];
const RG_NORMAL=['quickatk','growl','leer','doubleedge','protect','swordsdance','harden','bodyslam','recover','hyperbeam','focus','swift'];
/* 적: 행동 패턴. intent: atk(공격) · def(막기) · buff(자기 강화) · debuff(나를 약하게) · atkdebuff
   pattern: cycle(차례대로 반복) | {first, pick:[[행동,가중치]...], noRepeat:n(같은 행동 n번 연속 금지)} */
const RG_FOES={
  rattata:{dex:19,name:'꼬렛',type:'노말',hp:[18,22],moves:{bite:{name:'물기',intent:'atk',dmg:6},tailwhip:{name:'꼬리흔들기',intent:'debuff',st:{vuln:1}},hyperfang:{name:'필살앞니',intent:'atk',dmg:9}},
    pattern:{first:'bite',pick:[['bite',3],['tailwhip',1],['hyperfang',2]],noRepeat:2}},
  pidgey:{dex:16,name:'구구',type:'비행',hp:[15,19],moves:{gust:{name:'바람일으키기',intent:'atk',dmg:5},sand:{name:'모래뿌리기',intent:'debuff',st:{weak:1}},qa:{name:'전광석화',intent:'atk',dmg:3,hits:2}},
    pattern:{cycle:['sand','gust','qa','gust']}},
  caterpie:{dex:10,name:'캐터피',type:'벌레',hp:[14,17],moves:{string:{name:'실뿜기',intent:'debuff',st:{weak:2}},tackle:{name:'몸통박치기',intent:'atk',dmg:5}},pattern:{cycle:['string','tackle','tackle']}},
  weedle:{dex:13,name:'뿔충이',type:'벌레',hp:[14,18],moves:{sting:{name:'독침',intent:'atkdebuff',dmg:3,st:{poison:3}},string:{name:'실뿜기',intent:'debuff',st:{weak:1}}},pattern:{first:'sting',pick:[['sting',3],['string',1]],noRepeat:3}},
  metapod:{dex:11,name:'단데기',type:'벌레',hp:[24,28],moves:{harden:{name:'단단해지기',intent:'def',block:9},tackle:{name:'몸통박치기',intent:'atk',dmg:7}},pattern:{cycle:['harden','tackle']}},
  kakuna:{dex:14,name:'딱충이',type:'벌레',hp:[24,28],moves:{harden:{name:'단단해지기',intent:'def',block:9,selfst:{atk:1}},sting:{name:'독침',intent:'atkdebuff',dmg:4,st:{poison:2}}},pattern:{cycle:['harden','sting']}},
  zubat:{dex:41,name:'주뱃',type:'독',hp:[16,20],moves:{leech:{name:'흡혈',intent:'atk',dmg:5,drain:true},sonic:{name:'초음파',intent:'debuff',st:{weak:1,vuln:1}}},pattern:{first:'leech',pick:[['leech',2],['sonic',1]],noRepeat:2}},
  ekans:{dex:23,name:'아보',type:'독',hp:[20,24],moves:{wrap:{name:'김밥말이',intent:'atkdebuff',dmg:4,st:{weak:1}},sting:{name:'독침',intent:'atkdebuff',dmg:3,st:{poison:4}},glare:{name:'뱀눈초리',intent:'debuff',st:{vuln:2}}},
    pattern:{cycle:['glare','wrap','sting']}},
  // 강적(트레이너의 에이스)
  beedrill:{dex:15,name:'독침붕',type:'벌레',hp:[48,52],elite:true,moves:{twin:{name:'더블니들',intent:'atkdebuff',dmg:4,hits:2,st:{poison:2}},fury:{name:'분노',intent:'buff',selfst:{atk:3}},pin:{name:'바늘미사일',intent:'atk',dmg:3,hits:4}},
    pattern:{cycle:['twin','fury','pin','twin']}},
  pidgeotto:{dex:17,name:'피죤',type:'비행',hp:[52,56],elite:true,moves:{wing:{name:'날개치기',intent:'atk',dmg:11},whirl:{name:'날려버리기',intent:'debuff',st:{weak:2},block:8},qa:{name:'전광석화',intent:'atk',dmg:4,hits:3}},
    pattern:{first:'whirl',pick:[['wing',2],['qa',2],['whirl',1]],noRepeat:2}},
  arbok:{dex:24,name:'로켓단의 아보크',type:'독',hp:[56,60],elite:true,moves:{glare:{name:'뱀눈초리',intent:'debuff',st:{vuln:2,weak:1}},crunch:{name:'깨물어부수기',intent:'atk',dmg:13},acid:{name:'용해액',intent:'atkdebuff',dmg:6,st:{poison:4}}},
    pattern:{cycle:['glare','crunch','acid','crunch']}},
  // 보스
  butterfree:{dex:12,name:'숲의 주인 버터플',type:'벌레',hp:[118,118],boss:true,moves:{sleep:{name:'수면가루',intent:'debuff',st:{weak:2,vuln:1}},poison:{name:'독가루',intent:'debuff',st:{poison:5}},
    gust:{name:'바람일으키기',intent:'atk',dmg:14},silver:{name:'은빛바람',intent:'atk',dmg:6,hits:2,selfst:{atk:1,def:1}},shield:{name:'방어',intent:'def',block:18}},
    pattern:{cycle:['sleep','gust','poison','silver','shield','gust']}},
};
/* 1장 상록숲: 만남(적 묶음) */
const RG_ACT1={name:'상록숲',bg:'forest',
  weak:[['rattata'],['pidgey','caterpie'],['weedle'],['caterpie','caterpie'],['zubat'],['ekans']],
  strong:[['metapod','weedle'],['kakuna','pidgey'],['rattata','zubat'],['ekans','caterpie'],['pidgey','pidgey','caterpie']],
  elite:[['beedrill'],['pidgeotto'],['arbok']],boss:['butterfree']};
/* 만남 종류별 세기 배율 (rogue.sim.js로 맞춤) */
const RG_SCALE={weak:{hp:2.0,dmg:1.4},strong:{hp:1.5,dmg:1.2},elite:{hp:1.35,dmg:1.12},boss:{hp:1.7,dmg:1.2}}; // 1장 클리어 약 20% (자동 플레이어)
/* 지닌 물건(유물): 강적·보스 보상, 상점 */
const RG_RELICS={
  leftovers:{name:'먹다남은음식',icon:'🍎',text:'전투가 끝나면 체력 6 회복'},
  charcoal:{name:'목탄',icon:'⚫',text:'불꽃 기술 피해 +2'},
  mysticwater:{name:'신비의물방울',icon:'💧',text:'물 기술 피해 +2'},
  miracleseed:{name:'기적의씨',icon:'🌱',text:'풀 기술 피해 +2'},
  focusband:{name:'기합의머리띠',icon:'🎗️',text:'전투마다 한 번, 쓰러질 피해를 받아도 체력 1로 버팀'},
  quickclaw:{name:'선제공격손톱',icon:'🦅',text:'전투 첫 턴에 카드 2장 더 뽑음'},
  shellbell:{name:'조개껍질방울',icon:'🐚',text:'공격 기술로 피해를 줄 때마다 체력 1 회복'},
  brightpowder:{name:'반짝가루',icon:'✨',text:'전투 시작 때 막기 6'},
};
/* ============================================================
   포켓몬 로드 (로그라이크) 전투 엔진 — window.RG
   주인공 포켓몬 1마리 vs 적 1~3마리. 매 턴 기력 3 · 카드 5장. 적은 다음 행동(의도)을 미리 보여 준다.
   화면(DOM)을 쓰지 않는다: 브라우저에서는 window.RG, Node 시뮬레이터에서는 globalThis.RG
   ============================================================ */
(function(root){
'use strict';
const PA=root.PA;
let rnd=Math.random;
function seedRG(s){let a=s>>>0;rnd=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const ri=n=>Math.floor(rnd()*n),pick=a=>a[ri(a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const typeEff=(a,d)=>PA&&PA.typeEff?PA.typeEff(a,d):1;
const ST0=()=>({atk:0,def:0,weak:0,vuln:0,poison:0,burn:0,seed:0,sleep:0,regen:0,sun:0,blaze:0});

/* ---------- 카드 ---------- */
// 덱의 카드 한 장: {id, up}  → 실제 값(강화 반영)
function cardOf(c){const b=RG_CARD[c.id];if(!c.up||!b.up)return {...b,up:!!c.up};return {...b,...b.up,up:true,name:b.name+'+'};}

/* ---------- 도전(런) ---------- */
function newRun(starterId,seed){seedRG(seed||Date.now());const s=RG_STARTERS.find(x=>x.id===starterId);
  const run={v:1,seed:seed||0,starter:s.id,dex:s.dex,name:s.name,type:s.type,hp:s.hp,maxHp:s.hp,evo:0,deck:s.deck.map(id=>({id,up:false})),relics:[],coins:99,act:1,floor:0,log:[],pos:null,visited:[]};
  run.map=genMap();return run;}

/* ---------- 전투 ---------- */
let C=null;
// 만남 종류(약·강·강적·보스)마다 체력·피해 배율(RG_SCALE)로 세기를 맞춘다 — tools/test/rogue.sim.js로 조정
function makeFoe(id,kind){const f=RG_FOES[id],sc=(RG_SCALE[kind]||{hp:1,dmg:1});const hp=Math.round((f.hp[0]+ri(f.hp[1]-f.hp[0]+1))*sc.hp);
  return {id,dex:f.dex,name:f.name,type:f.type,hp,maxHp:hp,block:0,st:ST0(),intent:null,last:[],elite:!!f.elite,boss:!!f.boss,pi:0,dm:sc.dmg};}
function nextIntent(f){const def=RG_FOES[f.id],P=def.pattern;let key;
  if(P.cycle){key=P.cycle[f.pi%P.cycle.length];f.pi++;}
  else if(!f.last.length&&P.first)key=P.first;
  else{const nr=P.noRepeat||99;let opts=P.pick.filter(([k])=>!(f.last.length>=nr-1&&f.last.slice(-(nr-1)).every(x=>x===k)));if(!opts.length)opts=P.pick;
    const tot=opts.reduce((t,[,w])=>t+w,0);let r=rnd()*tot;for(const [k,w] of opts){r-=w;if(r<0){key=k;break;}}key=key||opts[0][0];}
  f.last.push(key);if(f.last.length>4)f.last.shift();f.intent={key,...def.moves[key]};}
function startCombat(run,foeIds,kind){
  const hero={dex:run.dex,name:run.name,type:run.type,hp:run.hp,maxHp:run.maxHp,block:0,st:ST0()};
  C={run,hero,foes:foeIds.map(id=>makeFoe(id,kind||'weak')),draw:shuffle(run.deck.map(c=>({...c}))),hand:[],discard:[],exhaust:[],energy:0,maxEnergy:3,turn:0,over:null,log:[],fx:[],
     energyNext:0,tired:0,banded:false};
  if(has('brightpowder'))hero.block=6;
  C.foes.forEach(nextIntent);startTurn();return C;}
const has=r=>C&&C.run.relics.includes(r);
const alive=()=>C.foes.filter(f=>f.hp>0);
const log=t=>{C.log.push(t);if(C.log.length>60)C.log.shift();};
const fx=(target,text,cls)=>C.fx.push({target,text,cls});
function drawN(n){for(let i=0;i<n;i++){if(!C.draw.length){if(!C.discard.length)break;C.draw=shuffle(C.discard);C.discard=[];}if(C.hand.length>=10)break;C.hand.push(C.draw.pop());}}
function startTurn(){C.turn++;const h=C.hero;h.block=C.turn===1&&has('brightpowder')?h.block:0;
  C.energy=Math.max(0,C.maxEnergy+C.energyNext-C.tired);C.energyNext=0;C.tired=0;
  if(h.st.poison>0){hurtHero(h.st.poison,true);h.st.poison--;}
  drawN(5+(C.turn===1&&has('quickclaw')?2:0));checkOver();}
/* 피해 계산 */
function dmgToFoe(card,base,f){const h=C.hero;let n=base+h.st.atk;
  if(card.type==='불꽃'){if(h.st.sun)n+=3;if(has('charcoal'))n+=2;}if(card.type==='물'&&has('mysticwater'))n+=2;if(card.type==='풀'&&has('miracleseed'))n+=2;
  n=n*(card.type===h.type?1.25:1)*typeEff(card.type,f.type);if(h.st.weak>0)n*=0.75;if(f.st.vuln>0)n*=1.5;return Math.max(0,Math.floor(n));}
function dmgToHero(f,base){let n=Math.round(base*(f.dm||1))+f.st.atk;const e=typeEff(f.type,C.hero.type);n*=e>1?1.25:e<1?0.8:1;if(f.st.weak>0)n*=0.75;if(C.hero.st.vuln>0)n*=1.5;return Math.max(0,Math.floor(n));}
function hurtFoe(f,n){const b=Math.min(f.block,n);f.block-=b;n-=b;f.hp-=n;fx('f'+C.foes.indexOf(f),'-'+n,'dmg');if(f.hp<=0){f.hp=0;log(`${f.name} 쓰러짐!`);}return n;}
function hurtHero(n,pierce){const h=C.hero;if(!pierce){const b=Math.min(h.block,n);h.block-=b;n-=b;}h.hp-=n;fx('hero','-'+n,'dmg');
  if(h.hp<=0&&has('focusband')&&!C.banded){C.banded=true;h.hp=1;log('기합의머리띠로 버텼다!');}return n;}
// 씨뿌리기는 쌓이지 않음(더 큰 값으로 덮어씀) — 쌓이면 회복이 끝없이 커짐(시뮬레이션에서 확인)
function applySt(t,st){for(const [k,v] of Object.entries(st)){if(k==='seed')t.st.seed=Math.max(t.st.seed||0,v);else t.st[k]=Math.max(0,(t.st[k]||0)+v);}}
function checkOver(){if(C.over)return;if(C.hero.hp<=0){C.over='lose';return;}if(!alive().length){C.over='win';}}
/* 카드 내기 */
function canPlay(i){const c=cardOf(C.hand[i]);return !C.over&&c.cost<=C.energy;}
function needsTarget(i){const c=cardOf(C.hand[i]);return c.target==='foe'&&alive().length>1;}
function playCard(i,ti){if(!canPlay(i))return false;const raw=C.hand[i],c=cardOf(raw),h=C.hero;
  const tgt=c.target==='foe'?(C.foes[ti]&&C.foes[ti].hp>0?C.foes[ti]:alive()[0]):null;
  C.energy-=c.cost;C.hand.splice(i,1);log(`${h.name}의 ${c.name}!`);let dealt=0;
  for(const e of c.fx){const targets=c.target==='all'?alive():tgt?[tgt]:[];
    switch(e.k){
      case 'dmg':for(let k=0;k<(e.hits||1);k++)for(const f of targets.filter(x=>x.hp>0)){const d=hurtFoe(f,dmgToFoe(c,e.n,f));dealt+=d;if(has('shellbell')&&d>0)h.hp=Math.min(h.maxHp,h.hp+1);}
        if(h.st.blaze&&c.type==='불꽃')h.st.atk+=1;break;
      case 'block':h.block+=e.n+h.st.def;break;
      case 'draw':drawN(e.n);break;
      case 'heal':h.hp=Math.min(h.maxHp,h.hp+e.n);fx('hero','+'+e.n,'heal');break;
      case 'foe':for(const f of targets)applySt(f,Object.fromEntries(Object.entries(e).filter(([k])=>k!=='k')));break;
      case 'self':for(const [k,v] of Object.entries(e))if(k!=='k')h.st[k]=(h.st[k]||0)+v;break; // 공격↑·방어↑는 음수도 가능(오버히트·껍질깨기)
      case 'blockToDmg':for(const f of targets)dealt+=hurtFoe(f,dmgToFoe(c,h.block,f));break;
      case 'poisonX':for(const f of targets)f.st.poison*=e.n;break;
      case 'lifesteal':h.hp=Math.min(h.maxHp,h.hp+dealt);break;
      case 'recoil':hurtHero(e.n,true);break;
      case 'tired':C.tired+=2;break;
      case 'energyNext':C.energyNext+=e.n;break;
      case 'cleanse':h.st.weak=0;h.st.vuln=0;h.st.poison=0;h.st.burn=0;break;
    }}
  if(c.kind==='power'||c.exhaust)C.exhaust.push(raw);else C.discard.push(raw);
  checkOver();return true;}
/* 턴 끝: 내 턴 끝 효과 → 적 행동 → 지속 시간 감소 → 새 턴 */
function endTurn(){if(C.over)return;const h=C.hero;C.discard.push(...C.hand);C.hand=[];
  if(h.st.burn>0){hurtHero(3,true);h.st.burn--;}if(h.st.regen)h.hp=Math.min(h.maxHp,h.hp+h.st.regen);
  for(const f of alive())if(f.st.seed>0){const d=Math.min(f.hp,f.st.seed);f.hp-=d;h.hp=Math.min(h.maxHp,h.hp+d);fx('f'+C.foes.indexOf(f),'씨 -'+d,'dmg');if(f.hp<=0)log(`${f.name} 쓰러짐!`);}
  checkOver();if(C.over)return;
  for(const f of alive()){f.block=0;
    if(f.st.poison>0){hurtFoe(f,f.st.poison);f.st.poison--;if(f.hp<=0)continue;}
    if(f.st.sleep>0){f.st.sleep--;log(`${f.name}은(는) 잠들어 있다.`);}
    else foeAct(f);
    if(f.hp>0&&f.st.burn>0){hurtFoe(f,3);f.st.burn--;}
    checkOver();if(C.over)return;}
  for(const t of [h,...C.foes]){if(t.st.weak>0)t.st.weak--;if(t.st.vuln>0)t.st.vuln--;}
  for(const f of alive())nextIntent(f);
  startTurn();}
function foeAct(f){const m=f.intent,h=C.hero;log(`${f.name}의 ${m.name}!`);
  if(m.dmg)for(let k=0;k<(m.hits||1);k++){const d=hurtHero(dmgToHero(f,m.dmg));if(m.drain&&d>0)f.hp=Math.min(f.maxHp,f.hp+d);if(h.hp<=0)break;}
  if(m.block)f.block+=Math.round(m.block*(f.dm||1));
  if(m.st)applySt(h,m.st);
  if(m.selfst)applySt(f,m.selfst);}
/* 의도 글자: 화면과 시뮬레이터가 같이 씀 */
function intentText(f){const m=f.intent;if(!m)return '';const parts=[];
  if(m.dmg)parts.push(`⚔️${dmgToHero(f,m.dmg)}${m.hits>1?'×'+m.hits:''}`);if(m.block)parts.push(`🛡️${m.block}`);if(m.selfst)parts.push('⬆️');if(m.st)parts.push('⬇️');return parts.join(' ');}

/* ---------- 지도: 15층 갈림길 + 보스. 길 6개를 아래에서 위로 그어(옆 칸으로만 이동) 겹친 칸이 노드가 된다 ---------- */
function genMap(){const F=15,W=5,nodes={},edges=new Set();const key=(f,c)=>f+':'+c;
  for(let p=0;p<6;p++){let c=p<2?(p===0?1:3):ri(W);for(let f=0;f<F;f++){nodes[key(f,c)]=nodes[key(f,c)]||{f,c};if(f<F-1){const nc=Math.max(0,Math.min(W-1,c+ri(3)-1));
      // 길이 서로 엇갈려 지나가지 않게: 이미 반대로 엇갈린 선이 있으면 곧게
      const cross=nc!==c&&edges.has(key(f,nc)+'>'+key(f+1,c));const n2=cross?c:nc;edges.add(key(f,c)+'>'+key(f+1,n2));c=n2;}}}
  const list=Object.values(nodes).sort((a,b)=>a.f-b.f||a.c-b.c);list.forEach((n,i)=>{n.id=i;});const idOf={};list.forEach(n=>idOf[key(n.f,n.c)]=n.id);
  const E=[...edges].map(e=>e.split('>').map(k=>idOf[k]));
  const weights=f=>f<3?[['weak',70],['treasure',0],['strong',0],['elite',0],['rest',0]]:f<5?[['weak',45],['strong',40],['rest',15]]:[['weak',22],['strong',38],['elite',18],['rest',14],['treasure',8]];
  for(const n of list){if(n.f===0){n.type='weak';continue;}if(n.f===F-1){n.type='rest';continue;}if(n.f===7){n.type='treasure';continue;}
    let w=weights(n.f).filter(([t,x])=>x>0&&!(t==='rest'&&n.f===F-2));
    // 같은 줄기에서 강적·쉼터가 연달아 나오지 않게
    const prev=E.filter(([a,b])=>b===n.id).map(([a])=>list[a].type);w=w.filter(([t])=>!((t==='elite'||t==='rest')&&prev.includes(t)))||w;
    const tot=w.reduce((t,[,x])=>t+x,0);let r=rnd()*tot;for(const [t,x] of w){r-=x;if(r<0){n.type=t;break;}}n.type=n.type||'weak';}
  const boss={id:list.length,f:F,c:2,type:'boss'};list.push(boss);for(const n of list)if(n.f===F-1)E.push([n.id,boss.id]);
  return {nodes:list,edges:E};}
function reachable(run){const m=run.map;if(run.pos==null)return m.nodes.filter(n=>n.f===0).map(n=>n.id);return m.edges.filter(([a])=>a===run.pos).map(([,b])=>b);}
function encounterFor(run,type){const A=RG_ACT1,last=run.lastEnc||'';const L=type==='weak'?A.weak:type==='strong'?A.strong:type==='elite'?A.elite:[A.boss];
  let opts=L.filter(e=>e.join()!==last);if(!opts.length)opts=L;const e=pick(opts);run.lastEnc=e.join();return e;}
function evolve(run){const s=RG_STARTERS.find(x=>x.id===run.starter),e=s.evo[run.evo];if(!e)return null;const from=run.dex;run.evo++;run.dex=e.dex;run.name=e.name;run.maxHp+=e.hp;run.hp+=e.hp;return {from,to:e.dex,name:e.name,hp:e.hp};}
/* ---------- 보상 ---------- */
function cardChoices(run,kind){const s=RG_STARTERS.find(x=>x.id===run.starter);const pool=[...new Set([...s.learn,...RG_NORMAL])].map(id=>RG_CARD[id]).filter(c=>c.r!=='S');
  const W=kind==='elite'?{C:50,U:40,R:10}:kind==='boss'?{C:0,U:40,R:60}:{C:65,U:30,R:5};const out=[];
  for(let t=0;t<40&&out.length<3;t++){let r=rnd()*100,rar=r<W.C?'C':r<W.C+W.U?'U':'R';const cand=pool.filter(c=>c.r===rar&&!out.includes(c.id));if(cand.length)out.push(pick(cand).id);}
  return out;}
function relicChoice(run){const own=new Set(run.relics);const s=RG_STARTERS.find(x=>x.id===run.starter);
  const typeRelic={불꽃:'charcoal',물:'mysticwater',풀:'miracleseed'};
  const pool=Object.keys(RG_RELICS).filter(k=>!own.has(k)&&(!Object.values(typeRelic).includes(k)||typeRelic[s.type]===k));return pool.length?pick(pool):null;}
function endCombat(){const run=C.run;run.hp=Math.max(0,C.hero.hp);if(C.over==='win'&&run.relics.includes('leftovers'))run.hp=Math.min(run.maxHp,run.hp+6);return C.over;}

root.RG={seedRG,genMap,reachable,encounterFor,evolve,rnd:()=>rnd(),newRun,startCombat,playCard,canPlay,needsTarget,endTurn,endCombat,cardOf,intentText,cardChoices,relicChoice,dmgToFoe,dmgToHero,
  get C(){return C;},set C(v){C=v;},get SCALE(){return RG_SCALE;},CARDS:RG_CARDS,CARD:RG_CARD,STARTERS:RG_STARTERS,FOES:RG_FOES,ACT1:RG_ACT1,RELICS:RG_RELICS,NORMAL:RG_NORMAL};
})(typeof window!=='undefined'?window:globalThis);
