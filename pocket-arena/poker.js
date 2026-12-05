/* ============================================================
   포커몬 (포켓몬 + 포커 족보 로그라이크) — 데이터
   docs/POKERMON.md 참고. 숫자 뼈대는 발라트로를 따르고 포켓몬으로 바꿨다.
   카드: {u, r:2~14(11=J 12=Q 13=K 14=A), s:'f'|'w'|'g'|'e'(타입=무늬)}
   ============================================================ */
const PK_SUITS={f:{name:'불꽃',icon:'🔥',color:'#e8553e',bg:'#fde3dc'},w:{name:'물',icon:'💧',color:'#3b82d6',bg:'#dcebfb'},
  g:{name:'풀',icon:'🌿',color:'#3fa34d',bg:'#dff2df'},e:{name:'전기',icon:'⚡',color:'#d29b00',bg:'#fff3c4'}};
const PK_SUIT_KEYS=['f','w','g','e'];
const PK_RANK_LABEL={11:'J',12:'Q',13:'K',14:'A'};
const pkRankLabel=r=>PK_RANK_LABEL[r]||String(r);
const pkRankChips=r=>r>=14?11:r>=11?10:r;
/* 카드 그림: 타입마다 13마리. J·Q·K 는 진화형, A 는 그 타입 대표 */
const PK_ART={
  f:{2:218,3:155,4:58,5:240,6:228,7:77,8:37,9:126,10:136,11:5,12:38,13:59,14:6},
  w:{2:116,3:158,4:60,5:90,6:120,7:98,8:86,9:72,10:134,11:8,12:131,13:130,14:9},
  g:{2:191,3:152,4:187,5:69,6:114,7:102,8:43,9:44,10:153,11:2,12:45,13:154,14:3},
  e:{2:172,3:179,4:100,5:239,6:170,7:81,8:125,9:180,10:135,11:82,12:181,13:26,14:145}};

/* 족보: 기본 칩·배수, 레벨업 때 늘어나는 칩·배수 (발라트로와 같음). secret = 같은 카드를 복제해야 나옴 */
const PK_HANDS=[
  {id:'ffive',name:'플러시 파이브',chips:160,mult:16,lc:50,lm:3,secret:1,help:'같은 숫자·같은 타입 5장'},
  {id:'fhouse',name:'플러시 하우스',chips:140,mult:14,lc:40,lm:4,secret:1,help:'같은 타입으로 된 풀하우스'},
  {id:'five',name:'파이브 카드',chips:120,mult:12,lc:35,lm:3,secret:1,help:'같은 숫자 5장'},
  {id:'sflush',name:'스트레이트 플러시',chips:100,mult:8,lc:40,lm:4,help:'같은 타입으로 숫자 5개 연속'},
  {id:'four',name:'포카드',chips:60,mult:7,lc:30,lm:3,help:'같은 숫자 4장'},
  {id:'full',name:'풀하우스',chips:40,mult:4,lc:25,lm:2,help:'같은 숫자 3장 + 같은 숫자 2장'},
  {id:'flush',name:'플러시',chips:35,mult:4,lc:15,lm:2,help:'같은 타입 5장'},
  {id:'straight',name:'스트레이트',chips:30,mult:4,lc:30,lm:3,help:'숫자 5개 연속 (A는 맨 위나 맨 아래)'},
  {id:'three',name:'트리플',chips:30,mult:3,lc:20,lm:2,help:'같은 숫자 3장'},
  {id:'two',name:'투페어',chips:20,mult:2,lc:20,lm:1,help:'같은 숫자 2장이 두 쌍'},
  {id:'pair',name:'원페어',chips:10,mult:2,lc:15,lm:1,help:'같은 숫자 2장'},
  {id:'hc',name:'하이카드',chips:5,mult:1,lc:10,lm:1,help:'족보 없음 — 가장 높은 카드 1장만 점수'}];
const PK_HAND=Object.fromEntries(PK_HANDS.map(h=>[h.id,h]));

/* 규칙 숫자 */
const PK_RULES={hands:4,discards:3,handSize:8,maxPlay:5,jokerSlots:5,consSlots:2,startMoney:4,
  interestPer:5,interestMax:5,reward:[3,4,5],reroll:5,packCost:4,
  base:[300,800,1800,4000,8000,14000,24000,36000],blindMult:[1,1.5,2],
  endless:a=>Math.round(36000*Math.pow(1.6,a-8)/100)*100};

/* 블라인드 상대: 작은·큰 = 일반 트레이너, 보스 = 관장 (보스마다 한 가지를 막는다) */
const PK_SMALL={name:'벌레잡이 소년',img:'bugcatcher'},PK_BIG={name:'엘리트 트레이너',img:'samurai'};
const PK_BOSSES=[
  {id:'brock',name:'웅',img:'brock',min:2,mult:4,text:'바위 벽 — 목표 점수가 2배로 높아요'},
  {id:'misty',name:'이슬',img:'misty',debuff:{s:'w'},text:'💧 물 카드는 점수를 내지 못해요'},
  {id:'surge',name:'마티스',img:'ltsurge',debuff:{s:'e'},text:'⚡ 전기 카드는 점수를 내지 못해요'},
  {id:'erika',name:'민화',img:'erika',debuff:{s:'g'},text:'🌿 풀 카드는 점수를 내지 못해요'},
  {id:'blaine',name:'강연',img:'blaine',debuff:{s:'f'},text:'🔥 불꽃 카드는 점수를 내지 못해요'},
  {id:'koga',name:'독수',img:'koga',text:'카드를 낼 때마다 손에서 무작위 2장이 버려져요',hook:1},
  {id:'sabrina',name:'초련',img:'sabrina',text:'반드시 5장을 내야 해요',must5:1},
  {id:'giovanni',name:'비주기',img:'giovanni',min:2,text:'낸 족보의 레벨이 1 내려가요',arm:1},
  {id:'blue',name:'그린',img:'blue',text:'이번 라운드에 낸 족보는 다시 낼 수 없어요',eye:1},
  {id:'rocket',name:'로켓단',img:'teamrocket',debuff:{face:1},text:'진화 카드(J·Q·K)는 점수를 내지 못해요'},
  {id:'lorelei',name:'칸나',img:'lorelei',min:2,text:'버리기를 쓸 수 없어요',nodisc:1},
  {id:'bruno',name:'시바',img:'bruno',min:2,text:'손패가 1장 줄어요',manacle:1},
  {id:'agatha',name:'국화',img:'agatha',text:'카드 7장 중 1장꼴로 뒤집혀서 들어와요',flip:1}];
const PK_FINALS=[{id:'lance',name:'목호',img:'lance',final:1,text:'카드를 낼 때마다 동료 1마리가 잠들어 효과가 없어요',sleep:1}];

/* ---------- 동료 포켓몬 (발라트로의 조커) ----------
   r: C 일반 · U 고급 · R 희귀 · cost 가격
   훅 (모두 선택):
     card(c,x)  점수 나는 카드 하나마다 → {chips,mult,x}
     held(c,x)  손에 남은 카드 하나마다
     main(x)    카드 점수 다음, 동료 차례에
     retrig(c,x) 점수 나는 카드를 몇 번 더 발동할지
     before(x,J) 점수 내기 직전 (성장)
     discard(x,J,cards) 버릴 때 · end(run,J) 라운드를 깼을 때 → 돈 · 성장 · 진화
   x = {type, has:Set(포함 족보), played, scoring, held, run, handsLeft, discLeft, last}
   J = 그 동료 (J.v = 쌓인 값) */
const pkS=(s,n)=>({card:c=>c.s===s?{mult:n}:null});
const pkHas=(t,o)=>({main:x=>x.has.has(t)?o:null});
const PK_JOKERS=[
  // 일반
  {id:'rattata',dex:19,name:'꼬렛',r:'C',cost:2,text:'+4 배수',main:()=>({mult:4})},
  {id:'charmander',dex:4,name:'파이리',r:'C',cost:5,text:'🔥 카드가 점수를 낼 때마다 +3 배수',...pkS('f',3)},
  {id:'squirtle',dex:7,name:'꼬부기',r:'C',cost:5,text:'💧 카드가 점수를 낼 때마다 +3 배수',...pkS('w',3)},
  {id:'bulbasaur',dex:1,name:'이상해씨',r:'C',cost:5,text:'🌿 카드가 점수를 낼 때마다 +3 배수',...pkS('g',3)},
  {id:'pikachu',dex:25,name:'피카츄',r:'C',cost:5,text:'⚡ 카드가 점수를 낼 때마다 +3 배수',...pkS('e',3)},
  {id:'pidgey',dex:16,name:'구구',r:'C',cost:3,text:'원페어가 들어 있으면 +8 배수',...pkHas('pair',{mult:8})},
  {id:'caterpie',dex:10,name:'캐터피',r:'C',cost:4,text:'투페어가 들어 있으면 +10 배수',...pkHas('two',{mult:10})},
  {id:'diglett',dex:50,name:'디그다',r:'C',cost:4,text:'트리플이 들어 있으면 +12 배수',...pkHas('three',{mult:12})},
  {id:'ponyta',dex:77,name:'포니타',r:'C',cost:4,text:'스트레이트가 들어 있으면 +12 배수',...pkHas('straight',{mult:12})},
  {id:'goldeen',dex:118,name:'콘치',r:'C',cost:4,text:'플러시가 들어 있으면 +10 배수',...pkHas('flush',{mult:10})},
  {id:'geodude',dex:74,name:'꼬마돌',r:'C',cost:3,text:'원페어가 들어 있으면 +50 칩',...pkHas('pair',{chips:50})},
  {id:'onix',dex:95,name:'롱스톤',r:'C',cost:4,text:'스트레이트가 들어 있으면 +100 칩',...pkHas('straight',{chips:100})},
  {id:'paras',dex:46,name:'파라스',r:'C',cost:4,text:'플러시가 들어 있으면 +80 칩',...pkHas('flush',{chips:80})},
  {id:'snorlax',dex:143,name:'잠만보',r:'C',cost:5,text:'남은 버리기 1번마다 +30 칩',main:x=>x.discLeft?{chips:30*x.discLeft}:null},
  {id:'psyduck',dex:54,name:'고라파덕',r:'C',cost:5,text:'버리기가 0번 남았으면 +15 배수',main:x=>x.discLeft===0?{mult:15}:null},
  {id:'meowth',dex:52,name:'나옹',r:'C',cost:6,text:'라운드를 깰 때마다 💰4',end:()=>({money:4})},
  {id:'eevee',dex:133,name:'이브이',r:'C',cost:5,text:'3장 이하로 내면 +20 배수',main:x=>x.played.length<=3?{mult:20}:null},
  {id:'magnemite',dex:81,name:'코일',r:'C',cost:4,text:'진화 카드(J·Q·K)가 점수를 낼 때마다 +30 칩',card:c=>c.r>=11&&c.r<=13?{chips:30}:null},
  {id:'oddish',dex:43,name:'뚜벅쵸',r:'C',cost:4,text:'짝수 카드(10·8·6·4·2)가 점수를 낼 때마다 +4 배수',card:c=>c.r<=10&&c.r%2===0?{mult:4}:null},
  {id:'weedle',dex:13,name:'뿔충이',r:'C',cost:4,text:'홀수 카드(A·9·7·5·3)가 점수를 낼 때마다 +31 칩',card:c=>c.r===14||(c.r<=9&&c.r%2===1)?{chips:31}:null},
  {id:'zubat',dex:41,name:'주뱃',r:'C',cost:4,text:'A가 점수를 낼 때마다 +20 칩 · +4 배수',card:c=>c.r===14?{chips:20,mult:4}:null},
  {id:'magikarp',dex:129,name:'잉어킹',r:'C',cost:4,text:'아무것도 안 해요… 라운드를 6번 깨면 <b>갸라도스로 진화</b>',grow:'라운드',goal:6,end:(run,J)=>{J.v=(J.v||0)+1;return J.v>=6?{evolve:'gyarados'}:null;}},
  {id:'gyarados',dex:130,name:'갸라도스',r:'R',cost:10,text:'×3 배수 (잉어킹이 진화)',evoOnly:1,main:()=>({x:3})},
  // 고급
  {id:'vulpix',dex:37,name:'식스테일',r:'U',cost:6,text:'카드를 낼 때마다 +1 배수가 쌓여요. 버리면 1 줄어요',grow:'배수',before:(x,J)=>{J.v=(J.v||0)+1;},discard:(x,J)=>{J.v=Math.max(0,(J.v||0)-1);},main:(x,J)=>J.v?{mult:J.v}:null},
  {id:'rapidash',dex:78,name:'날쌩마',r:'U',cost:6,text:'스트레이트를 낼 때마다 +15 칩이 쌓여요',grow:'칩',before:(x,J)=>{if(x.has.has('straight'))J.v=(J.v||0)+15;},main:(x,J)=>J.v?{chips:J.v}:null},
  {id:'machop',dex:66,name:'알통몬',r:'U',cost:6,text:'원페어가 들어 있으면 +2 배수가 쌓여요',grow:'배수',before:(x,J)=>{if(x.has.has('pair'))J.v=(J.v||0)+2;},main:(x,J)=>J.v?{mult:J.v}:null},
  {id:'slowpoke',dex:79,name:'야돈',r:'U',cost:6,text:'덱에 남은 카드 1장마다 +2 칩',main:x=>({chips:2*x.deckLeft})},
  {id:'omanyte',dex:138,name:'암나이트',r:'U',cost:7,text:'A·2·3·5·8 카드가 점수를 낼 때마다 +8 배수 (소용돌이 껍질!)',card:c=>[14,2,3,5,8].includes(c.r)?{mult:8}:null},
  {id:'abra',dex:63,name:'캐이시',r:'U',cost:6,text:'2·3·4·5 카드를 한 번 더 발동',retrig:c=>c.r>=2&&c.r<=5?1:0},
  {id:'hoothoot',dex:163,name:'부우부',r:'U',cost:6,text:'라운드 마지막 손패의 카드를 한 번 더 발동',retrig:(c,x)=>x.last?1:0},
  {id:'jigglypuff',dex:39,name:'푸린',r:'U',cost:7,text:'진화 카드(J·Q·K)를 한 번 더 발동',retrig:c=>c.r>=11&&c.r<=13?1:0},
  {id:'tauros',dex:128,name:'켄타로스',r:'U',cost:6,text:'가진 돈 💰1마다 +2 칩',main:x=>x.run.money>0?{chips:2*x.run.money}:null},
  {id:'kangaskhan',dex:115,name:'캥카',r:'U',cost:6,text:'낸 카드에 4타입이 모두 있으면 ×3 배수',main:x=>new Set(x.scoring.map(c=>c.s)).size>=4?{x:3}:null},
  {id:'mrmime',dex:122,name:'마임맨',r:'U',cost:6,text:'이번 라운드에 이미 낸 족보를 또 내면 ×3 배수',main:x=>x.repeat?{x:3}:null},
  {id:'gengar',dex:94,name:'팬텀',r:'U',cost:6,text:'라운드 마지막 손패면 ×3 배수',main:x=>x.last?{x:3}:null},
  {id:'exeggcute',dex:102,name:'아라리',r:'U',cost:4,text:'라운드를 깰 때마다 파는 값이 💰3 올라요',end:(run,J)=>{J.sell=(J.sell||2)+3;return null;}},
  {id:'clefairy',dex:35,name:'삐삐',r:'U',cost:6,text:'열매를 쓸 때마다 ×0.1 배수가 쌓여요 (×1부터)',grow:'×배수',main:(x,J)=>J.v?{x:1+J.v/10}:null},
  {id:'lapras',dex:131,name:'라프라스',r:'U',cost:6,text:'처음 점수를 내는 진화 카드가 ×2 배수',card:(c,x)=>c.r>=11&&c.r<=13&&x.firstFace===c.u?{x:2}:null},
  // 희귀
  {id:'machamp',dex:68,name:'괴력몬',r:'R',cost:8,text:'원페어가 들어 있으면 ×2 배수',...pkHas('pair',{x:2})},
  {id:'dugtrio',dex:51,name:'닥트리오',r:'R',cost:8,text:'트리플이 들어 있으면 ×3 배수',...pkHas('three',{x:3})},
  {id:'exeggutor',dex:103,name:'나시',r:'R',cost:8,text:'포카드가 들어 있으면 ×4 배수',...pkHas('four',{x:4})},
  {id:'arcanine',dex:59,name:'윈디',r:'R',cost:8,text:'스트레이트가 들어 있으면 ×3 배수',...pkHas('straight',{x:3})},
  {id:'starmie',dex:121,name:'아쿠스타',r:'R',cost:8,text:'플러시가 들어 있으면 ×2 배수',...pkHas('flush',{x:2})},
  {id:'alakazam',dex:65,name:'후딘',r:'R',cost:8,text:'손에 남은 K 1장마다 ×1.5 배수',held:c=>c.r===13?{x:1.5}:null},
  {id:'ditto',dex:132,name:'메타몽',r:'R',cost:10,text:'오른쪽 동료의 능력을 따라 해요',copy:1}];
const PK_JOKER=Object.fromEntries(PK_JOKERS.map(j=>[j.id,j]));

/* ---------- 열매 (발라트로의 행성): 족보 하나를 레벨업 ---------- */
const PK_BERRIES=[
  {id:'b_hc',hand:'hc',name:'오랭열매',dex:0},{id:'b_pair',hand:'pair',name:'자뭉열매'},{id:'b_two',hand:'two',name:'복슝열매'},
  {id:'b_three',hand:'three',name:'유루열매'},{id:'b_straight',hand:'straight',name:'시몬열매'},{id:'b_flush',hand:'flush',name:'배리열매'},
  {id:'b_full',hand:'full',name:'리샘열매'},{id:'b_four',hand:'four',name:'과사열매'},{id:'b_sflush',hand:'sflush',name:'루베열매'},
  {id:'b_five',hand:'five',name:'파비열매',secret:1},{id:'b_fhouse',hand:'fhouse',name:'고스티열매',secret:1},{id:'b_ffive',hand:'ffive',name:'슈캐열매',secret:1}];
/* ---------- 기술머신 (발라트로의 타로): 손에서 고른 카드를 바꾼다 ----------
   need: 골라야 하는 카드 수 [최소,최대] */
const PK_TMS=[
  {id:'tm_fire',name:'화염방사',text:'고른 카드 최대 3장을 🔥 불꽃 타입으로',need:[1,3],suit:'f'},
  {id:'tm_water',name:'파도타기',text:'고른 카드 최대 3장을 💧 물 타입으로',need:[1,3],suit:'w'},
  {id:'tm_grass',name:'솔라빔',text:'고른 카드 최대 3장을 🌿 풀 타입으로',need:[1,3],suit:'g'},
  {id:'tm_elec',name:'10만볼트',text:'고른 카드 최대 3장을 ⚡ 전기 타입으로',need:[1,3],suit:'e'},
  {id:'tm_up',name:'성장',text:'고른 카드 최대 2장의 숫자 +1',need:[1,2],up:1},
  {id:'tm_copy',name:'분신',text:'고른 카드 2장 중 왼쪽 카드를 오른쪽 카드와 똑같이 바꿔요',need:[2,2],copy:1},
  {id:'tm_boom',name:'대폭발',text:'고른 카드 최대 2장을 덱에서 없애요',need:[1,2],destroy:1},
  {id:'tm_payday',name:'고양이돈받기',text:'가진 돈을 2배로 (최대 💰20 더)',need:[0,0],money:1},
  {id:'tm_nature',name:'자연의힘',text:'무작위 열매 2개를 바로 써요',need:[0,0],berries:2},
  {id:'tm_transform',name:'변신',text:'무작위 일반 동료 1마리를 데려와요 (칸이 있으면)',need:[0,0],joker:1}];
const PK_ITEM=Object.fromEntries([...PK_BERRIES.map(b=>[b.id,Object.assign({kind:'berry'},b)]),...PK_TMS.map(t=>[t.id,Object.assign({kind:'tm'},t)])]);
/* ============================================================
   포커몬 엔진 — window.PK (화면 없음 · Node 시뮬레이터에서도 씀)
   한 판(run)은 JSON 으로 저장할 수 있게 순수 데이터만 담는다. 카드는 run.deck 에 있고, 손패·덱 더미는 카드 번호(u)로 가리킨다.
   점수 순서 (발라트로와 같음): 족보 기본 칩·배수 → 점수 나는 카드 왼쪽부터 (카드 칩 → 동료 '카드마다' 효과, 재발동)
     → 손에 남은 카드 효과 → 동료 왼쪽부터 → 칩 × 배수
   ============================================================ */
(function(root){
'use strict';
const R=PK_RULES,HAND=PK_HAND,JK=PK_JOKER,ITEM=PK_ITEM;
let run=null;
function rnd(){run.rs=run.rs+0x6D2B79F5|0;let t=Math.imul(run.rs^run.rs>>>15,1|run.rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
const pick=a=>a[Math.floor(rnd()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const wpick=pairs=>{let t=pairs.reduce((s,p)=>s+p[1],0),r=rnd()*t;for(const p of pairs){if((r-=p[1])<0)return p[0];}return pairs[pairs.length-1][0];};

/* ---------- 한 판 시작 ---------- */
function newRun(opt){opt=opt||{};
  run={v:1,seed:(opt.seed>>>0)||1,rs:(opt.seed>>>0)||1,uid:0,ante:1,blind:0,money:R.startMoney,deck:[],levels:{},plays:{},jokers:[],cons:[],
    phase:'select',rd:null,shop:null,pack:null,cash:null,boss:null,usedBoss:[],won:false,over:false,
    stats:{hands:0,best:0,bestHand:'',rounds:0,berries:0,tms:0,sold:0,evolved:0,maxMoney:0}};
  for(const s of PK_SUIT_KEYS)for(let r=2;r<=14;r++)run.deck.push({u:++run.uid,r,s});
  PK_HANDS.forEach(h=>{run.levels[h.id]=1;run.plays[h.id]=0;});
  pickBoss();return run;}
function pickBoss(){if(run.ante%8===0){run.boss=pick(PK_FINALS).id;return;}
  let pool=PK_BOSSES.filter(b=>(b.min||1)<=run.ante&&!run.usedBoss.includes(b.id));if(!pool.length){run.usedBoss=[];pool=PK_BOSSES.filter(b=>(b.min||1)<=run.ante);}
  run.boss=pick(pool).id;run.usedBoss.push(run.boss);}
const bossDef=id=>PK_BOSSES.find(b=>b.id===id)||PK_FINALS.find(b=>b.id===id);
const curBoss=()=>run.blind===2?bossDef(run.boss):null;
const baseOf=a=>a<=8?R.base[a-1]:R.endless(a);
function targetOf(blind){const b=baseOf(run.ante);if(blind<2)return Math.round(b*R.blindMult[blind]);const d=bossDef(run.boss);return Math.round(b*(d&&d.mult||2));}
const blindInfo=i=>{const boss=i===2?bossDef(run.boss):null;return{i,name:boss?boss.name:i?PK_BIG.name:PK_SMALL.name,img:boss?boss.img:i?PK_BIG.img:PK_SMALL.img,
  target:targetOf(i),reward:R.reward[i],boss,state:i<run.blind?'done':i===run.blind?'now':'later'};};

/* ---------- 카드 ---------- */
const card=u=>run.deck.find(c=>c.u===u);
const cardsOf=us=>us.map(card).filter(Boolean);
function debuffed(c){const b=curBoss();if(!b||!b.debuff)return false;if(b.debuff.s&&c.s===b.debuff.s)return true;if(b.debuff.face&&c.r>=11&&c.r<=13)return true;return false;}
function draw(){const rd=run.rd;while(rd.hand.length<rd.handSize&&rd.draw.length){const u=rd.draw.shift();rd.hand.push(u);const b=curBoss();if(b&&b.flip&&rnd()<1/7)rd.down.push(u);}}

/* ---------- 족보 판정 ---------- */
function evalHand(cs){const n=cs.length,has=new Set();if(!n)return{id:null,scoring:[],has};
  const byR={};cs.forEach(c=>(byR[c.r]=byR[c.r]||[]).push(c));const groups=Object.values(byR).sort((a,b)=>b.length-a.length||b[0].r-a[0].r);
  const cnt=groups.map(g=>g.length);
  const flush=n===5&&cs.every(c=>c.s===cs[0].s);
  let straight=false;if(n===5&&groups.length===5){const rs=cs.map(c=>c.r).sort((a,b)=>a-b);straight=rs[4]-rs[0]===4||rs.join()==='2,3,4,5,14';}
  if(cnt[0]>=2)has.add('pair');if(cnt[0]>=3)has.add('three');if(cnt[0]>=4)has.add('four');if(cnt[0]>=2&&cnt[1]>=2||cnt[0]>=4)has.add('two');
  if(straight)has.add('straight');if(flush)has.add('flush');
  let id;
  if(cnt[0]===5)id=flush?'ffive':'five';
  else if(cnt[0]===3&&cnt[1]===2)id=flush?'fhouse':'full';
  else if(straight&&flush)id='sflush';
  else if(cnt[0]===4)id='four';
  else if(flush)id='flush';else if(straight)id='straight';
  else if(cnt[0]===3)id='three';else if(cnt[0]===2&&cnt[1]===2)id='two';else if(cnt[0]===2)id='pair';else id='hc';
  if(id==='full'||id==='fhouse')has.add('full');if(id==='sflush'){has.add('straight');has.add('flush');}
  let scoring;
  if(['ffive','five','fhouse','full','sflush','flush','straight'].includes(id))scoring=cs.slice();
  else if(id==='hc'){const top=cs.reduce((a,c)=>c.r>a.r?c:a,cs[0]);scoring=[top];}
  else{const keep=new Set();groups.filter(g=>g.length>=2).slice(0,id==='two'?2:1).forEach(g=>g.forEach(c=>keep.add(c.u)));scoring=cs.filter(c=>keep.has(c.u));}
  has.add(id);return{id,scoring,has};}
const handChips=(id,lv)=>{const h=HAND[id];return{chips:h.chips+(lv-1)*h.lc,mult:h.mult+(lv-1)*h.lm};};

/* ---------- 동료 효과 ---------- */
// i번 칸이 실제로 쓰는 능력 (메타몽은 오른쪽을 따라 함)
function effOf(js,i,depth){depth=depth||0;const J=js[i];if(!J)return null;const d=JK[J.id];if(d.copy){if(depth>5)return null;return effOf(js,i+1,depth+1);}return{d,J};}
function sellOf(J){return J.sell!=null?J.sell:Math.max(1,Math.floor(JK[J.id].cost/2));}

/* 점수 계산. dry=true 이면 아무것도 바꾸지 않는다 (미리보기 · AI) */
function scorePlay(uids,dry){const rd=run.rd,played=cardsOf(uids),held=cardsOf(rd.hand.filter(u=>!uids.includes(u)));
  const ev=evalHand(played);const boss=curBoss();const steps=[];
  let lv=run.levels[ev.id];if(dry&&boss&&boss.arm&&lv>1)lv--; // 비주기: 실제로 낼 땐 play()가 먼저 레벨을 내림
  let {chips,mult}=handChips(ev.id,lv);steps.push({k:'hand',id:ev.id,lv,chips,mult});
  if(boss&&boss.eye&&rd.types.includes(ev.id)){steps.push({k:'block',text:'그린: 이번 라운드에 이미 낸 족보예요'});return{id:ev.id,total:0,chips:0,mult:0,steps,ev,lv,blocked:1};}
  const js=dry?run.jokers.map(J=>Object.assign({},J)):run.jokers;
  const sleep=rd.sleepIdx!=null?rd.sleepIdx:-1;
  const firstFace=(ev.scoring.find(c=>c.r>=11&&c.r<=13&&!debuffed(c))||{}).u;
  const x={type:ev.id,has:ev.has,played,scoring:ev.scoring,held,run,handsLeft:rd.hands,discLeft:rd.disc,last:rd.hands===1,deckLeft:rd.draw.length,repeat:rd.types.includes(ev.id),firstFace};
  js.forEach((J,i)=>{if(i===sleep)return;const d=JK[J.id];if(d.before)d.before(x,J);});
  const effs=js.map((J,i)=>i===sleep?null:effOf(js,i));
  const apply=(r,step)=>{if(!r)return;if(r.chips){chips+=r.chips;step.chips=r.chips;}if(r.mult){mult+=r.mult;step.mult=r.mult;}if(r.x){mult*=r.x;step.x=r.x;}steps.push(step);};
  for(const c of ev.scoring){if(debuffed(c)){steps.push({k:'debuff',u:c.u});continue;}
    let reps=1;effs.forEach(e=>{if(e&&e.d.retrig)reps+=e.d.retrig(c,x)||0;});
    for(let k=0;k<reps;k++){const cc=PK_RANK_CHIPS(c.r);chips+=cc;steps.push({k:'card',u:c.u,chips:cc,re:k>0?1:0});
      effs.forEach((e,j)=>{if(e&&e.d.card)apply(e.d.card(c,x,e.J),{k:'jcard',j,u:c.u});});}}
  for(const c of held){if(debuffed(c))continue;effs.forEach((e,j)=>{if(e&&e.d.held)apply(e.d.held(c,x,e.J),{k:'jheld',j,u:c.u});});}
  effs.forEach((e,j)=>{if(e&&e.d.main)apply(e.d.main(x,e.J),{k:'joker',j});});
  const total=Math.floor(chips*mult);return{id:ev.id,total,chips,mult,steps,ev,lv,sleep};}
const PK_RANK_CHIPS=pkRankChips;

/* 미리보기: 족보 이름과 기본 칩×배수만 (동료 효과는 돌아가는 걸 보게) */
function preview(uids){const ev=evalHand(cardsOf(uids));if(!ev.id)return null;let lv=run.levels[ev.id];const b=curBoss();if(b&&b.arm&&lv>1)lv--;
  const hc=handChips(ev.id,lv);return{id:ev.id,name:HAND[ev.id].name,lv,chips:hc.chips,mult:hc.mult,scoring:ev.scoring.map(c=>c.u),
    blocked:b&&b.eye&&run.rd.types.includes(ev.id)};}

/* ---------- 라운드 ---------- */
function startBlind(){if(run.phase!=='select')return false;const boss=curBoss();
  run.rd={target:targetOf(run.blind),score:0,hands:R.hands,disc:boss&&boss.nodisc?0:R.discards,disc0:boss&&boss.nodisc?0:R.discards,handSize:R.handSize-(boss&&boss.manacle?1:0),
    draw:shuffle(run.deck.map(c=>c.u)),hand:[],down:[],types:[],sleepIdx:null,log:[]};
  run.phase='play';draw();return true;}
function canPlay(uids){const rd=run.rd;if(run.phase!=='play'||!uids.length||uids.length>R.maxPlay)return false;if(!uids.every(u=>rd.hand.includes(u)))return false;
  const b=curBoss();if(b&&b.must5&&uids.length<Math.min(5,rd.hand.length))return false;return true;}
function play(uids){if(!canPlay(uids))return null;const rd=run.rd,b=curBoss();
  rd.sleepIdx=b&&b.sleep&&run.jokers.length?Math.floor(rnd()*run.jokers.length):null;
  if(b&&b.arm&&run.levels[evalHand(cardsOf(uids)).id]>1)run.levels[evalHand(cardsOf(uids)).id]--;
  const res=scorePlay(uids,false);
  rd.score+=res.total;rd.types.push(res.id);(run.hist=run.hist||[]).push({p:cardsOf(uids).map(c=>({r:c.r,s:c.s})),h:cardsOf(rd.hand.filter(u=>!uids.includes(u))).map(c=>({r:c.r,s:c.s})),last:rd.hands===1,d:rd.disc});if(run.hist.length>10)run.hist.shift();run.plays[res.id]=(run.plays[res.id]||0)+1;run.stats.hands++;
  if(res.total>run.stats.best){run.stats.best=res.total;run.stats.bestHand=res.id;}
  rd.hand=rd.hand.filter(u=>!uids.includes(u));rd.down=rd.down.filter(u=>rd.hand.includes(u));rd.hands--;
  res.hooked=[];if(b&&b.hook){for(let k=0;k<2&&rd.hand.length;k++){const u=rd.hand.splice(Math.floor(rnd()*rd.hand.length),1)[0];res.hooked.push(u);}}
  if(rd.score>=rd.target){winRound();res.win=1;}
  else{draw();if(rd.hands<=0){logRound(1);run.phase='over';run.over=true;res.lose=1;}}
  rd.sleepIdx=res.sleep>=0?res.sleep:null;return res;}
function discard(uids){const rd=run.rd;if(run.phase!=='play'||!rd.disc||!uids.length||uids.length>R.maxPlay||!uids.every(u=>rd.hand.includes(u)))return false;
  const cs=cardsOf(uids);run.jokers.forEach(J=>{const d=JK[J.id];if(d.discard)d.discard({},J,cs);});
  rd.hand=rd.hand.filter(u=>!uids.includes(u));rd.down=rd.down.filter(u=>rd.hand.includes(u));rd.disc--;draw();return true;}
function logRound(lose){const rd=run.rd;(run.rlog=run.rlog||[]).push({a:run.ante,b:run.blind,boss:run.blind===2?run.boss:'',t:rd.target,s:rd.score,h:R.hands-rd.hands,d:(rd.disc0!=null?rd.disc0:R.discards)-rd.disc,ty:rd.types.slice(),m:run.money,j:run.jokers.map(J=>J.id),lose:lose?1:0});}
function winRound(){const rd=run.rd;logRound(0);run.stats.rounds++;const lines=[];
  lines.push({t:`${blindInfo(run.blind).name} 이김`,m:R.reward[run.blind]});
  if(rd.hands>0)lines.push({t:`남은 손패 ${rd.hands}번`,m:rd.hands});
  const evo=[];run.jokers.forEach(J=>{const d=JK[J.id];if(!d.end)return;const r=d.end(run,J);if(!r)return;if(r.money)lines.push({t:`${d.name}`,m:r.money,j:J.u});
    if(r.evolve){evo.push({from:J.id,to:r.evolve,u:J.u});J.id=r.evolve;J.v=0;J.sell=null;run.stats.evolved++;}});
  const interest=Math.min(R.interestMax,Math.floor(run.money/R.interestPer));if(interest>0)lines.push({t:`이자 (💰${R.interestPer}마다 1)`,m:interest});
  run.cash={lines,total:lines.reduce((s,l)=>s+l.m,0),evo};run.phase='cash';}
function cashOut(){if(run.phase!=='cash')return false;run.money+=run.cash.total;run.stats.maxMoney=Math.max(run.stats.maxMoney,run.money);
  const wasBoss=run.blind===2,wasFinal=wasBoss&&run.ante===8;run.cash=null;
  if(wasBoss){run.ante++;run.blind=0;pickBoss();}else run.blind++;
  if(wasFinal&&!run.won){run.won=true;}
  run.rd=null;openShop();return true;}

/* ---------- 상점 ---------- */
function randJoker(rarity){const own=new Set(run.jokers.map(J=>J.id));let pool=PK_JOKERS.filter(j=>!j.evoOnly&&!own.has(j.id)&&(!rarity||j.r===rarity));
  if(!pool.length)pool=PK_JOKERS.filter(j=>!j.evoOnly&&(!rarity||j.r===rarity));return pick(pool).id;}
const randRarity=()=>wpick([['C',70],['U',25],['R',5]]);
function randBerry(){const pool=PK_BERRIES.filter(b=>!b.secret||run.plays[b.hand]>0);return pick(pool).id;}
const randTM=()=>pick(PK_TMS).id;
function shopCard(){const k=wpick([['joker',20],['berry',4],['tm',4]]);
  if(k==='joker'){const id=randJoker(randRarity());return{kind:'joker',id,cost:JK[id].cost};}
  if(k==='berry')return{kind:'berry',id:randBerry(),cost:3};return{kind:'tm',id:randTM(),cost:3};}
function shopPack(){const k=wpick([['berry',4],['tm',4],['joker',1.5]]);return{kind:'pack',pk:k,cost:R.packCost};}
function openShop(){run.shop={cards:[shopCard(),shopCard()],packs:[shopPack(),shopPack()],reroll:R.reroll};run.phase='shop';}
function reroll(){const S=run.shop;if(run.phase!=='shop'||run.money<S.reroll)return false;run.money-=S.reroll;S.reroll++;S.cards=[shopCard(),shopCard()];return true;}
function addJoker(id){if(run.jokers.length>=R.jokerSlots)return false;run.jokers.push({u:++run.uid,id,v:0});return true;}
function buy(i){const S=run.shop,it=S&&S.cards[i];if(run.phase!=='shop'||!it||run.money<it.cost)return false;
  if(it.kind==='joker'){if(!addJoker(it.id))return false;}else{if(run.cons.length>=R.consSlots)return false;run.cons.push(it.id);}
  run.money-=it.cost;S.cards[i]=null;return true;}
function buyPack(i){const S=run.shop,p=S&&S.packs[i];if(run.phase!=='shop'||!p||run.money<p.cost)return false;run.money-=p.cost;S.packs[i]=null;
  const n=p.pk==='joker'?2:3,opts=[];for(let k=0;k<n;k++){let id,guard=0;do{id=p.pk==='berry'?randBerry():p.pk==='tm'?randTM():randJoker(randRarity());}while(opts.includes(id)&&guard++<20);opts.push(id);}
  run.pack={pk:p.pk,opts,hand:p.pk==='tm'?shuffle(run.deck.map(c=>c.u)).slice(0,R.handSize):[]};run.phase='pack';return true;}
function pickPack(i,uids){const P=run.pack;if(run.phase!=='pack'||!P)return false;const id=P.opts[i];if(!id)return false;
  if(P.pk==='joker'){if(!addJoker(id))return false;}
  else if(P.pk==='berry'){useItem(id,[]);}
  else{const t=ITEM[id];uids=(uids||[]).filter(u=>P.hand.includes(u));if(uids.length<t.need[0]||uids.length>t.need[1])return false;useItem(id,uids);}
  run.pack=null;run.phase='shop';return true;}
function skipPack(){if(run.phase!=='pack')return false;run.pack=null;run.phase='shop';return true;}
function sellJoker(j){if(!['shop','play','select'].includes(run.phase))return false;const J=run.jokers[j];if(!J)return false;run.money+=sellOf(J);run.jokers.splice(j,1);run.stats.sold++;return true;}
function sellCons(i){if(!run.cons[i])return false;run.money+=1;run.cons.splice(i,1);return true;}
function moveJoker(j,dir){const k=j+dir;if(k<0||k>=run.jokers.length)return false;[run.jokers[j],run.jokers[k]]=[run.jokers[k],run.jokers[j]];return true;}
function nextBlind(){if(run.phase!=='shop')return false;run.shop=null;run.phase='select';return true;}

/* ---------- 열매 · 기술머신 쓰기 ---------- */
function canUse(id,uids){const t=ITEM[id];if(!t)return false;if(t.kind==='berry')return true;const n=(uids||[]).length;return n>=t.need[0]&&n<=t.need[1];}
function useCons(i,uids){const id=run.cons[i];if(!id)return false;uids=uids||[];const t=ITEM[id];
  if(t.kind==='tm'&&t.need[1]>0){if(run.phase!=='play')return false;uids=uids.filter(u=>run.rd.hand.includes(u));}
  if(!canUse(id,uids))return false;run.cons.splice(i,1);return useItem(id,uids)||true;}
function useItem(id,uids){const t=ITEM[id],out={id};
  if(t.kind==='berry'){run.levels[t.hand]++;run.stats.berries++;run.jokers.forEach(J=>{if(J.id==='clefairy')J.v=(J.v||0)+1;});out.level=run.levels[t.hand];return out;}
  run.stats.tms++;const cs=cardsOf(uids);
  if(t.suit)cs.forEach(c=>c.s=t.suit);
  if(t.up)cs.forEach(c=>{c.r=c.r>=14?2:c.r+1;});
  if(t.copy&&cs.length===2){cs[0].r=cs[1].r;cs[0].s=cs[1].s;}
  if(t.destroy){const del=new Set(uids);run.deck=run.deck.filter(c=>!del.has(c.u));if(run.rd){run.rd.hand=run.rd.hand.filter(u=>!del.has(u));run.rd.draw=run.rd.draw.filter(u=>!del.has(u));}
    if(run.pack)run.pack.hand=run.pack.hand.filter(u=>!del.has(u));}
  if(t.money){const g=Math.min(20,Math.max(0,run.money));run.money+=g;out.money=g;}
  if(t.berries){out.berries=[];for(let k=0;k<t.berries;k++){const b=randBerry();useItem(b,[]);out.berries.push(b);}}
  if(t.joker){const id2=randJoker('C');if(addJoker(id2))out.joker=id2;}
  return out;}

/* ---------- 끝 · 무한 ---------- */
function endless(){if(!run.won)return false;run.endless=true;return true;}
const score=()=>({ante:run.ante,won:run.won,best:run.stats.best});

/* ---------- 시뮬레이터용 AI ---------- */
function combos(arr,maxK){const out=[];const rec=(s,cur)=>{if(cur.length)out.push(cur.slice());if(cur.length===maxK)return;for(let i=s;i<arr.length;i++){cur.push(arr[i]);rec(i+1,cur);cur.pop();}};rec(0,[]);return out;}
function bestPlay(){const rd=run.rd,b=curBoss();let best=null;
  for(const c of combos(rd.hand,R.maxPlay)){if(!canPlay(c))continue;const r=scorePlay(c,true);
    if(!best||r.total>best.total||(r.total===best.total&&c.length<best.u.length))best={u:c,total:r.total,id:r.id};}
  return best;}
// 버리기 후보를 몇 가지 만들고, 남은 덱에서 몇 번 뽑아 보아 기대 족보 점수가 가장 좋은 쪽을 고른다 (동료는 빼고 대략)
function cheapBest(cs){let best=0;for(const c of combos(cs,R.maxPlay)){const ev=evalHand(c);const hc=handChips(ev.id,run.levels[ev.id]);
    const v=(hc.chips+ev.scoring.reduce((s,x)=>s+pkRankChips(x.r),0))*hc.mult*(1+0.15*run.jokers.filter(J=>{const d=JK[J.id];return d.main&&d.main.length===1&&ev.has&&/들어 있으면/.test(d.text)&&[...ev.has].some(h=>d.text.startsWith(HAND[h].name));}).length);if(v>best)best=v;}return best;}
function aiDiscard(test){const rd=run.rd,cs=cardsOf(rd.hand);const cands=[];
  const bySuit={};cs.forEach(c=>(bySuit[c.s]=bySuit[c.s]||[]).push(c));Object.values(bySuit).forEach(g=>{if(g.length>=3)cands.push(new Set(g.map(c=>c.u)));});
  const byR={};cs.forEach(c=>(byR[c.r]=byR[c.r]||[]).push(c));const grp=Object.values(byR).filter(g=>g.length>=2).flat();if(grp.length)cands.push(new Set(grp.map(c=>c.u)));
  for(let lo=1;lo<=10;lo++){const win=[];for(let r=lo;r<lo+5;r++){const rr=r===1?14:r;if(byR[rr])win.push(byR[rr][0]);}if(win.length>=3)cands.push(new Set(win.map(c=>c.u)));}
  cands.push(new Set(cs.slice().sort((a,b)=>b.r-a.r).slice(0,2).map(c=>c.u)));
  const pool=cardsOf(rd.draw);let best=null;
  for(const keep of cands){const toss=cs.filter(c=>!keep.has(c.u)).sort((a,b)=>a.r-b.r).slice(0,R.maxPlay);if(!toss.length)continue;
    const kept=cs.filter(c=>!toss.includes(c));let tot=0;const S=6;
    for(let k=0;k<S;k++){const dr=[];const used=new Set();while(dr.length<toss.length&&dr.length<pool.length){const c=pool[Math.floor(rnd()*pool.length)];if(!used.has(c.u)){used.add(c.u);dr.push(c);}}tot+=cheapBest(kept.concat(dr));}
    const ev=tot/S;if(!best||ev>best.ev)best={ev,toss:toss.map(c=>c.u)};}
  if(test)return best;
  if(!best)return discard(cs.slice().sort((a,b)=>a.r-b.r).slice(0,2).map(c=>c.u));return discard(best.toss);}
function aiRound(){let guard=0;while(run.phase==='play'&&guard++<40){const rd=run.rd,b=bestPlay();const need=rd.target-rd.score;
    if(!b)return;if(b.total>=need||rd.disc===0||b.total*rd.hands>=need*1.15){play(b.u);continue;}
    const d=aiDiscard(true);if(d&&d.ev>cheapBest(cardsOf(b.u))*1.1)aiDiscard();else play(b.u);}}
// 동료 묶음의 가치 = 최근에 낸 손패들을 그 동료들로 다시 계산한 점수 합 (+ 성장형은 남은 판만큼 덤)
function valueOf(js){const H=run.hist||[];if(!H.length)return js.length;const sv={deck:run.deck,rd:run.rd,jokers:run.jokers};let tot=0;
  try{for(const h of H){let u=0;const P=h.p.map(c=>({u:--u,r:c.r,s:c.s})),Hd=h.h.map(c=>({u:--u,r:c.r,s:c.s}));run.deck=P.concat(Hd);
      run.rd={hand:run.deck.map(c=>c.u),draw:new Array(20),types:[],hands:h.last?1:2,disc:h.d,sleepIdx:null};run.jokers=js.map(J=>Object.assign({},J));
      tot+=scorePlay(P.map(c=>c.u),true).total;}}
  finally{run.deck=sv.deck;run.rd=sv.rd;run.jokers=sv.jokers;}
  const grow=js.reduce((s,J)=>s+(JK[J.id].grow?0.25:0)+(J.id==='magikarp'?0.5:0),0);return tot*(1+grow*Math.max(0,8-run.ante)/6);}
function aiShop(){let guard=0;const S=run.shop;
  const favs=()=>Object.entries(run.plays).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);
  const reserve=()=>Math.min(25,run.ante*5);
  for(let i=run.cons.length-1;i>=0;i--){const t=ITEM[run.cons[i]];if(t.kind==='berry'||t.need[1]===0)useCons(i,[]);}
  const tryJoker=(id,cost,doBuy)=>{const cur=valueOf(run.jokers);const cand={u:-99,id,v:0};
    if(run.jokers.length<R.jokerSlots){const nv=valueOf(run.jokers.concat([cand]));if(nv>cur*1.02||run.jokers.length<2){doBuy();return true;}return false;}
    let bestJ=-1,bestV=cur*1.08;run.jokers.forEach((J,j)=>{const js=run.jokers.slice();js[j]=cand;const v=valueOf(js);if(v>bestV){bestV=v;bestJ=j;}});
    if(bestJ>=0&&run.money+sellOf(run.jokers[bestJ])>=cost){sellJoker(bestJ);doBuy();return true;}return false;};
  while(guard++<14){let did=false;
    for(let i=0;i<2;i++){const it=S.cards[i];if(!it||run.money<it.cost)continue;
      if(it.kind==='joker'){if(tryJoker(it.id,it.cost,()=>buy(i)))did=true;}
      else if(it.kind==='berry'&&favs().includes(ITEM[it.id].hand)&&run.cons.length<R.consSlots){buy(i);useCons(run.cons.length-1,[]);did=true;}
      else if(it.kind==='tm'&&(ITEM[it.id].money||ITEM[it.id].berries)&&run.cons.length<R.consSlots&&run.money-it.cost>=reserve()/2){buy(i);useCons(run.cons.length-1,[]);did=true;}}
    for(let i=0;i<2;i++){const p=S.packs[i];if(!p||run.money<p.cost+Math.min(reserve(),10))continue;if(p.pk==='tm')continue;if(p.pk==='joker'&&run.jokers.length>=R.jokerSlots)continue;
      buyPack(i);const P=run.pack;let k=-1;if(P.pk==='berry'){const f=favs();k=P.opts.findIndex(id=>ITEM[id].hand===f[0]);if(k<0)k=P.opts.findIndex(id=>ITEM[id].hand===f[1]);if(k<0)k=0;}
      else{let bv=-1;P.opts.forEach((id,j)=>{const v=valueOf(run.jokers.concat([{u:-9,id,v:0}]));if(v>bv){bv=v;k=j;}});}
      if(!pickPack(k,[]))skipPack();did=true;}
    if(!did&&run.money>=S.reroll+reserve()){reroll();did=true;}
    if(!did)break;}}
function aiRun(maxAnte){maxAnte=maxAnte||8;let guard=0;while(!run.over&&guard++<200){
    if(run.phase==='select')startBlind();else if(run.phase==='play')aiRound();else if(run.phase==='cash')cashOut();
    else if(run.phase==='shop'){if(run.won&&run.ante>maxAnte)break;aiShop();nextBlind();}else if(run.phase==='pack')skipPack();}
  return score();}

root.PK={RULES:R,HANDS:PK_HANDS,HAND,JOKERS:PK_JOKERS,JOKER:JK,BERRIES:PK_BERRIES,TMS:PK_TMS,ITEM,SUITS:PK_SUITS,SUIT_KEYS:PK_SUIT_KEYS,ART:PK_ART,BOSSES:PK_BOSSES,FINALS:PK_FINALS,SMALL:PK_SMALL,BIG:PK_BIG,
  rankLabel:pkRankLabel,rankChips:pkRankChips,get run(){return run;},use(r){run=r;return r;},newRun,blindInfo,bossDef,curBoss,targetOf,card,cardsOf,debuffed,evalHand,handChips,
  preview,scorePlay,startBlind,canPlay,play,discard,cashOut,reroll,buy,buyPack,pickPack,skipPack,sellJoker,sellCons,sellOf,moveJoker,nextBlind,canUse,useCons,endless,score,
  bestPlay,aiRound,aiShop,aiRun,effOf};
})(typeof window!=='undefined'?window:globalThis);
