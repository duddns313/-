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
/* 카드 판정 도우미: 바위 카드는 숫자·타입이 없고(r=0), 와일드는 모든 타입. PK_CTX.face = 모든 카드가 진화 카드(뽀뽀라) */
const PK_CTX={face:false};
const pkIsS=(c,s)=>c.r>0&&(c.s===s||c.e==='wild');
const pkFace=c=>c.r>0&&(PK_CTX.face||(c.r>=11&&c.r<=13));
const pkTypes=cs=>{const set=new Set(cs.filter(c=>c.r>0&&c.e!=='wild').map(c=>c.s));return Math.min(4,set.size+cs.filter(c=>c.r>0&&c.e==='wild').length);};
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
const pkS=(s,n)=>({card:c=>pkIsS(c,s)?{mult:n}:null});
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
  {id:'magnemite',dex:81,name:'코일',r:'C',cost:4,text:'진화 카드(J·Q·K)가 점수를 낼 때마다 +30 칩',card:c=>pkFace(c)?{chips:30}:null},
  {id:'oddish',dex:43,name:'뚜벅쵸',r:'C',cost:4,text:'짝수 카드(10·8·6·4·2)가 점수를 낼 때마다 +4 배수',card:c=>c.r>0&&c.r<=10&&c.r%2===0?{mult:4}:null},
  {id:'weedle',dex:13,name:'뿔충이',r:'C',cost:4,text:'홀수 카드(A·9·7·5·3)가 점수를 낼 때마다 +31 칩',card:c=>c.r===14||(c.r<=9&&c.r%2===1)?{chips:31}:null},
  {id:'zubat',dex:41,name:'주뱃',r:'C',cost:4,text:'A가 점수를 낼 때마다 +20 칩 · +4 배수',card:c=>c.r===14?{chips:20,mult:4}:null},
  {id:'magikarp',dex:129,name:'잉어킹',r:'C',cost:4,text:'아무것도 안 해요… 하지만 언젠가는!',evo:{to:'gyarados',goal:8,what:'라운드 깨기'},rtick:()=>1},
  {id:'gyarados',dex:130,name:'갸라도스',r:'R',cost:10,text:'×3 배수 (잉어킹이 진화)',evoOnly:1,main:()=>({x:3})},
  // 고급
  {id:'vulpix',dex:37,name:'식스테일',r:'U',cost:6,text:'카드를 낼 때마다 +1 배수가 쌓여요. 버리면 1 줄어요',grow:'배수',before:(x,J)=>{J.v=(J.v||0)+1;},discard:(x,J)=>{J.v=Math.max(0,(J.v||0)-1);},main:(x,J)=>J.v?{mult:J.v}:null},
  {id:'rapidash',dex:78,name:'날쌩마',r:'U',cost:6,text:'스트레이트를 낼 때마다 +15 칩이 쌓여요',grow:'칩',before:(x,J)=>{if(x.has.has('straight'))J.v=(J.v||0)+15;},main:(x,J)=>J.v?{chips:J.v}:null},
  {id:'machop',dex:66,name:'알통몬',r:'U',cost:6,text:'원페어가 들어 있으면 +1 배수가 쌓여요',grow:'배수',before:(x,J)=>{if(x.has.has('pair'))J.v=(J.v||0)+1;},main:(x,J)=>J.v?{mult:J.v}:null},
  {id:'slowpoke',dex:79,name:'야돈',r:'U',cost:6,text:'덱에 남은 카드 1장마다 +2 칩',main:x=>({chips:2*x.deckLeft})},
  {id:'omanyte',dex:138,name:'암나이트',r:'U',cost:7,text:'A·2·3·5·8 카드가 점수를 낼 때마다 +8 배수 (소용돌이 껍질!)',card:c=>[14,2,3,5,8].includes(c.r)?{mult:8}:null},
  {id:'abra',dex:63,name:'캐이시',r:'U',cost:6,text:'2·3·4·5 카드를 한 번 더 발동',retrig:c=>c.r>=2&&c.r<=5?1:0},
  {id:'hoothoot',dex:163,name:'부우부',r:'U',cost:6,text:'라운드 마지막 손패의 카드를 한 번 더 발동',retrig:(c,x)=>x.last?1:0},
  {id:'jigglypuff',dex:39,name:'푸린',r:'U',cost:7,text:'진화 카드(J·Q·K)를 한 번 더 발동',retrig:c=>pkFace(c)?1:0},
  {id:'tauros',dex:128,name:'켄타로스',r:'U',cost:6,text:'가진 돈 💰1마다 +2 칩',main:x=>x.run.money>0?{chips:2*x.run.money}:null},
  {id:'kangaskhan',dex:115,name:'캥카',r:'U',cost:6,text:'낸 카드에 4타입이 모두 있으면 ×3 배수',main:x=>pkTypes(x.scoring)>=4?{x:3}:null},
  {id:'mrmime',dex:122,name:'마임맨',r:'U',cost:6,text:'이번 라운드에 이미 낸 족보를 또 내면 ×3 배수',main:x=>x.repeat?{x:3}:null},
  {id:'gengar',dex:94,name:'팬텀',r:'U',cost:6,text:'라운드 마지막 손패면 ×3 배수',main:x=>x.last?{x:3}:null},
  {id:'exeggcute',dex:102,name:'아라리',r:'U',cost:4,text:'라운드를 깰 때마다 파는 값이 💰3 올라요',end:(run,J)=>{J.sell=(J.sell||2)+3;return null;}},
  {id:'clefairy',dex:35,name:'삐삐',r:'U',cost:6,text:'열매를 쓸 때마다 ×0.1 배수가 쌓여요 (×1부터)',grow:'×배수',main:(x,J)=>J.v?{x:1+J.v/10}:null},
  {id:'lapras',dex:131,name:'라프라스',r:'U',cost:6,text:'처음 점수를 내는 진화 카드가 ×2 배수',card:(c,x)=>pkFace(c)&&x.firstFace===c.u?{x:2}:null},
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
   포커몬 2·3단계 콘텐츠 — 카드 강화·반짝이·리본, 동료 진화·추가 동료·전설, 기술머신·신비한 돌,
   도구(바우처), 보너스 쿠폰(건너뛰기 태그), 팩, 보스 추가, 출발 가방, 도전 단계, 해금 조건.
   data.js 다음에 붙는다 (PK_JOKERS 등에 더한다).

   동료 훅 (data.js 의 card/held/main/retrig/before/discard/end 에 더해):
     after(x,J)    실제로 낸 뒤 → {money, lvup, gone, dna, hiker, midas}
     tick(x,J)     실제로 낸 뒤 진화 카운트 +n · rtick(run,J) 라운드를 깨면 +n
     evo:{to, goal, what, on}  카운트(J.n, on:'v' 면 J.v)가 goal 이상이면 라운드 끝에 진화 (to 가 함수면 J 로 고름)
     mods(m,J)     규칙 숫자 바꾸기 (손패·내기·버리기·칸·이자…)
     blind(run,J,rnd) 블라인드 시작 → {joker:'C', n, tm:1}
     onSell / onReroll / onSkipPack / onLucky / onGlass / onBerry / onTM / onLeave(run,J) (상점 나갈 때)
     flag: four(4장 플러시·스트레이트) short(스트레이트 1칸 건너뛰기) splash(낸 카드 모두 점수) face(모두 진화 카드) noboss(관장 능력 막기)
     copy: 1 = 오른쪽 · 'left' = 맨 왼쪽
   x 에 더해진 것: dry, rnd(), m(규칙 숫자), times(이번 판 이 족보 낸 횟수), first(라운드 첫 손패)
   ============================================================ */

/* ---------- 카드 강화 (기술머신으로) · 반짝이 · 리본 ---------- */
const PK_ENH={
  bonus:{name:'보너스',icon:'➕',text:'점수를 낼 때 +30 칩'},
  mult:{name:'배수',icon:'✖',text:'점수를 낼 때 +4 배수'},
  glass:{name:'유리',icon:'💎',text:'점수를 낼 때 ×2 배수 · 1/4 확률로 깨져요'},
  steel:{name:'강철',icon:'🛡',text:'손에 남아 있으면 ×1.5 배수'},
  gold:{name:'황금',icon:'🪙',text:'손에 남긴 채 라운드가 끝나면 💰3'},
  lucky:{name:'행운',icon:'🍀',text:'점수를 낼 때 1/5 확률로 +20 배수 · 1/15 확률로 💰20'},
  wild:{name:'와일드',icon:'🌈',text:'모든 타입으로 쳐요'},
  stone:{name:'바위',icon:'🪨',text:'+50 칩 · 숫자와 타입이 없고 항상 점수를 내요'}};
const PK_ED={
  holo:{name:'홀로',text:'+50 칩',cost:2},
  anim:{name:'움직이는',text:'+10 배수',cost:3},
  rainbow:{name:'레인보우',text:'×1.5 배수',cost:5},
  gold:{name:'골드',text:'동료 칸을 차지하지 않아요',cost:5}};
const PK_RIB={
  red:{name:'빨간 리본',color:'#e5484d',text:'이 카드를 한 번 더 발동'},
  gold:{name:'금색 리본',color:'#e0a800',text:'점수를 낼 때 💰3'},
  blue:{name:'파란 리본',color:'#3b82d6',text:'손에 남긴 채 라운드가 끝나면 마지막에 낸 족보의 열매'},
  purple:{name:'보라 리본',color:'#8e4ec6',text:'버리면 기술머신 1개'}};

/* ---------- 동료: 진화와 추가 ---------- */
const pkCnt=s=>x=>x.scoring.filter(c=>pkIsS(c,s)).length;
const pkEvo=(to,goal,what,o)=>Object.assign({evo:Object.assign({to,goal,what},o||{})});
// 기존 동료에 진화 붙이기
[['charmander','charmeleon','f'],['squirtle','wartortle','w'],['bulbasaur','ivysaur','g'],['pikachu','raichu','e']].forEach(([a,b,s])=>{
  Object.assign(PK_JOKER[a],pkEvo(b,s==='e'?25:15,PK_SUITS[s].icon+' 카드 점수'),{tick:pkCnt(s)});});
Object.assign(PK_JOKER.diglett,pkEvo('dugtrio',5,'트리플 내기'),{tick:x=>x.has.has('three')?1:0});
Object.assign(PK_JOKER.ponyta,pkEvo('rapidash',5,'스트레이트 내기'),{tick:x=>x.has.has('straight')?1:0});
Object.assign(PK_JOKER.caterpie,pkEvo('metapod',4,'투페어 내기'),{tick:x=>x.has.has('two')?1:0});
Object.assign(PK_JOKER.geodude,pkEvo('graveler',8,'원페어 내기'),{tick:x=>x.has.has('pair')?1:0});
Object.assign(PK_JOKER.zubat,pkEvo('golbat',8,'A 점수'),{tick:x=>x.scoring.filter(c=>c.r===14).length});
Object.assign(PK_JOKER.oddish,pkEvo('gloom',20,'짝수 카드 점수'),{tick:x=>x.scoring.filter(c=>c.r>0&&c.r<=10&&c.r%2===0).length});
Object.assign(PK_JOKER.weedle,pkEvo('kakuna',20,'홀수 카드 점수'),{tick:x=>x.scoring.filter(c=>c.r===14||(c.r>0&&c.r<=9&&c.r%2===1)).length});
Object.assign(PK_JOKER.vulpix,pkEvo('ninetales',20,'쌓인 배수',{on:'v',keepV:1}));
Object.assign(PK_JOKER.pidgey,pkEvo('pidgeotto',8,'원페어 내기'),{tick:x=>x.has.has('pair')?1:0});
Object.assign(PK_JOKER.psyduck,pkEvo('golduck',6,'버리기 0번일 때 내기'),{tick:x=>x.discLeft===0?1:0});
Object.assign(PK_JOKER.slowpoke,pkEvo('slowbro',6,'라운드 깨기'),{rtick:()=>1});
Object.assign(PK_JOKER.magnemite,pkEvo('magneton',20,'진화 카드 점수'),{tick:x=>x.scoring.filter(pkFace).length});
// 이브이: 라운드 5번을 깨면 가장 많이 점수 낸 타입으로 진화
Object.assign(PK_JOKER.eevee,{evo:{to:J=>{const t=J.t||{};const best=PK_SUIT_KEYS.reduce((a,s)=>(t[s]||0)>(t[a]||0)?s:a,'f');return{f:'flareon',w:'vaporeon',e:'jolteon',g:'espeon'}[best];},goal:5,what:'라운드 깨기 (가장 많이 점수 낸 타입으로)'},
  rtick:()=>1,after:(x,J)=>{J.t=J.t||{};x.scoring.forEach(c=>{if(c.r>0)PK_SUIT_KEYS.forEach(s=>{if(pkIsS(c,s))J.t[s]=(J.t[s]||0)+1;});});}});
const pkEeve=(id,dex,name,s)=>({id,dex,name,r:'R',cost:9,evoOnly:1,text:`3장 이하로 내면 ×2 배수 · ${PK_SUITS[s].icon} 카드가 점수를 낼 때마다 +3 배수`,
  card:c=>pkIsS(c,s)?{mult:3}:null,main:x=>x.played.length<=3?{x:2}:null});
const pkTX=(s,x)=>({card:c=>pkIsS(c,s)?{x}:null});
PK_JOKERS.push(
  // 진화형 (진화로만 얻음)
  {id:'charmeleon',dex:5,name:'리자드',r:'U',cost:7,evoOnly:1,text:'🔥 카드가 점수를 낼 때마다 +6 배수',...pkS('f',6),...pkEvo('charizard',30,'🔥 카드 점수'),tick:pkCnt('f')},
  {id:'charizard',dex:6,name:'리자몽',r:'R',cost:10,evoOnly:1,text:'🔥 카드가 점수를 낼 때마다 ×1.3 배수',...pkTX('f',1.3)},
  {id:'wartortle',dex:8,name:'어니부기',r:'U',cost:7,evoOnly:1,text:'💧 카드가 점수를 낼 때마다 +6 배수',...pkS('w',6),...pkEvo('blastoise',30,'💧 카드 점수'),tick:pkCnt('w')},
  {id:'blastoise',dex:9,name:'거북왕',r:'R',cost:10,evoOnly:1,text:'💧 카드가 점수를 낼 때마다 ×1.3 배수',...pkTX('w',1.3)},
  {id:'ivysaur',dex:2,name:'이상해풀',r:'U',cost:7,evoOnly:1,text:'🌿 카드가 점수를 낼 때마다 +6 배수',...pkS('g',6),...pkEvo('venusaur',30,'🌿 카드 점수'),tick:pkCnt('g')},
  {id:'venusaur',dex:3,name:'이상해꽃',r:'R',cost:10,evoOnly:1,text:'🌿 카드가 점수를 낼 때마다 ×1.3 배수',...pkTX('g',1.3)},
  {id:'raichu',dex:26,name:'라이츄',r:'R',cost:10,evoOnly:1,text:'⚡ 카드가 점수를 낼 때마다 ×1.3 배수',...pkTX('e',1.3)},
  pkEeve('flareon',136,'부스터','f'),pkEeve('vaporeon',134,'샤미드','w'),pkEeve('jolteon',135,'쥬피썬더','e'),pkEeve('espeon',196,'에브이','g'),
  {id:'metapod',dex:11,name:'단데기',r:'U',cost:6,evoOnly:1,text:'단단해지기! 투페어가 들어 있으면 +100 칩',...pkHas('two',{chips:100}),...pkEvo('butterfree',4,'투페어 내기'),tick:x=>x.has.has('two')?1:0},
  {id:'butterfree',dex:12,name:'버터플',r:'R',cost:9,evoOnly:1,text:'투페어가 들어 있으면 ×2.5 배수',...pkHas('two',{x:2.5})},
  {id:'graveler',dex:75,name:'데구리',r:'U',cost:6,evoOnly:1,text:'원페어가 들어 있으면 +100 칩',...pkHas('pair',{chips:100}),...pkEvo('golem',12,'원페어 내기'),tick:x=>x.has.has('pair')?1:0},
  {id:'golem',dex:76,name:'딱구리',r:'R',cost:9,evoOnly:1,text:'원페어가 들어 있으면 +150 칩 · +6 배수',...pkHas('pair',{chips:150,mult:6})},
  {id:'golbat',dex:42,name:'골뱃',r:'U',cost:7,evoOnly:1,text:'A가 점수를 낼 때마다 +30 칩 · +8 배수',card:c=>c.r===14?{chips:30,mult:8}:null,...pkEvo('crobat',12,'A 점수'),tick:x=>x.scoring.filter(c=>c.r===14).length},
  {id:'crobat',dex:169,name:'크로뱃',r:'R',cost:10,evoOnly:1,text:'A를 한 번 더 발동 · A마다 +30 칩 · +8 배수',card:c=>c.r===14?{chips:30,mult:8}:null,retrig:c=>c.r===14?1:0},
  {id:'gloom',dex:44,name:'냄새꼬',r:'U',cost:6,evoOnly:1,text:'짝수 카드가 점수를 낼 때마다 +6 배수',card:c=>c.r>0&&c.r<=10&&c.r%2===0?{mult:6}:null,...pkEvo('vileplume',30,'짝수 카드 점수'),tick:x=>x.scoring.filter(c=>c.r>0&&c.r<=10&&c.r%2===0).length},
  {id:'vileplume',dex:45,name:'라플레시아',r:'R',cost:9,evoOnly:1,text:'짝수 카드가 점수를 낼 때마다 +9 배수',card:c=>c.r>0&&c.r<=10&&c.r%2===0?{mult:9}:null},
  {id:'kakuna',dex:14,name:'딱충이',r:'U',cost:6,evoOnly:1,text:'단단해지기! 홀수 카드가 점수를 낼 때마다 +50 칩',card:c=>c.r===14||(c.r>0&&c.r<=9&&c.r%2===1)?{chips:50}:null,...pkEvo('beedrill',30,'홀수 카드 점수'),tick:x=>x.scoring.filter(c=>c.r===14||(c.r>0&&c.r<=9&&c.r%2===1)).length},
  {id:'beedrill',dex:15,name:'독침붕',r:'R',cost:9,evoOnly:1,text:'홀수 카드가 점수를 낼 때마다 +31 칩 · +6 배수',card:c=>c.r===14||(c.r>0&&c.r<=9&&c.r%2===1)?{chips:31,mult:6}:null},
  {id:'ninetales',dex:38,name:'나인테일',r:'R',cost:9,evoOnly:1,text:'카드를 낼 때마다 +1 배수가 쌓여요. 버려도 안 줄어요',grow:'배수',before:(x,J)=>{J.v=(J.v||0)+1;},main:(x,J)=>J.v?{mult:J.v}:null},
  {id:'pidgeotto',dex:17,name:'피죤',r:'U',cost:6,evoOnly:1,text:'원페어가 들어 있으면 +12 배수',...pkHas('pair',{mult:12}),...pkEvo('pidgeot',12,'원페어 내기'),tick:x=>x.has.has('pair')?1:0},
  {id:'pidgeot',dex:18,name:'피죤투',r:'R',cost:9,evoOnly:1,text:'원페어가 들어 있으면 +18 배수 · ×1.5 배수',...pkHas('pair',{mult:18,x:1.5})},
  {id:'golduck',dex:55,name:'골덕',r:'R',cost:9,evoOnly:1,text:'버리기가 0번 남았으면 ×2 배수',main:x=>x.discLeft===0?{x:2}:null},
  {id:'slowbro',dex:80,name:'야도란',r:'R',cost:8,evoOnly:1,text:'덱에 남은 카드 1장마다 +4 칩',main:x=>({chips:4*x.deckLeft})},
  {id:'magneton',dex:82,name:'레어코일',r:'U',cost:7,evoOnly:1,text:'진화 카드가 점수를 낼 때마다 +50 칩 · +3 배수',card:c=>pkFace(c)?{chips:50,mult:3}:null},
  {id:'gastly',dex:92,name:'고오스',r:'C',cost:4,text:'라운드 마지막 손패면 +12 배수',main:x=>x.last?{mult:12}:null,...pkEvo('haunter',4,'마지막 손패로 내기'),tick:x=>x.last?1:0},
  {id:'haunter',dex:93,name:'고우스트',r:'U',cost:7,evoOnly:1,text:'라운드 마지막 손패면 +25 배수',main:x=>x.last?{mult:25}:null,...pkEvo('gengar',4,'마지막 손패로 내기'),tick:x=>x.last?1:0},
  // 새 동료 — 일반
  {id:'sandshrew',dex:27,name:'모래두지',r:'C',cost:4,text:'트리플이 들어 있으면 +100 칩',...pkHas('three',{chips:100})},
  {id:'nidoranf',dex:29,name:'니드런♀',r:'C',cost:4,text:'투페어가 들어 있으면 +80 칩',...pkHas('two',{chips:80})},
  {id:'porygon',dex:137,name:'폴리곤',r:'C',cost:3,text:'돈이 −💰20까지 내려가도 살 수 있어요',mods:m=>{m.debt=20;}},
  {id:'smeargle',dex:235,name:'루브도',r:'C',cost:4,text:'+0~23 배수 (무작위)',main:x=>({mult:x.dry?11:Math.floor(x.rnd()*24)})},
  {id:'hitmontop',dex:237,name:'카포에라',r:'C',cost:5,text:'손에 남은 가장 낮은 카드 숫자의 2배만큼 + 배수',main:x=>{const h=x.held.filter(c=>c.r>0);if(!h.length)return null;const lo=h.reduce((a,c)=>c.r<a.r?c:a);return{mult:2*pkRankChips(lo.r)};}},
  {id:'aipom',dex:190,name:'에이팜',r:'C',cost:5,text:'상점마다 새로고침 1번이 공짜'},
  {id:'togepi',dex:175,name:'토게피',r:'C',cost:4,text:'동료 1마리마다 +3 배수',main:x=>({mult:3*x.run.jokers.length})},
  {id:'sunkern',dex:191,name:'해너츠',r:'C',cost:4,text:'버리기를 안 쓰고 이기면 남은 버리기 1번마다 💰2',end:run=>run.rd&&run.rd.disc>0&&run.rd.disc===run.rd.disc0?{money:2*run.rd.disc}:null},
  {id:'farfetchd',dex:83,name:'파오리',r:'C',cost:4,text:'+15 배수. 라운드가 끝날 때 1/6 확률로 떠나요',main:()=>({mult:15}),end:(run,J,rnd)=>rnd()<1/6?{gone:1}:null},
  {id:'persian',dex:53,name:'페르시온',r:'C',cost:5,text:'진화 카드가 점수를 낼 때 1/2 확률로 💰2',card:(c,x)=>pkFace(c)&&!x.dry&&x.rnd()<.5?{money:2}:null},
  {id:'staryu',dex:120,name:'별가사리',r:'C',cost:5,text:'낸 족보를 이번 판에 낸 횟수만큼 + 배수',main:x=>({mult:x.times})},
  {id:'doduo',dex:84,name:'두두',r:'C',cost:5,text:'진화 카드 없이 낼 때마다 +1 배수가 쌓여요 (진화 카드를 내면 0)',grow:'배수',before:(x,J)=>{J.v=x.scoring.some(pkFace)?0:(J.v||0)+1;},main:(x,J)=>J.v?{mult:J.v}:null},
  {id:'swinub',dex:220,name:'꾸꾸리',r:'C',cost:5,text:'+100 칩. 낼 때마다 5씩 녹아요',grow:'칩 감소',main:(x,J)=>({chips:Math.max(0,100-(J.v||0))}),after:(x,J)=>{J.v=(J.v||0)+5;return J.v>=100?{gone:1}:null;}},
  {id:'marill',dex:183,name:'마릴',r:'C',cost:4,text:'낸 카드가 모두 점수를 내요',flag:'splash'},
  {id:'delibird',dex:225,name:'딜리버드',r:'C',cost:5,text:'라운드마다 정해진 족보를 내면 💰4',blind:(run,J,rnd)=>{const h=PK_HANDS.filter(h=>!h.secret);J.h=h[Math.floor(rnd()*h.length)].id;},after:(x,J)=>x.type===J.h?{money:4}:null},
  {id:'ledyba',dex:165,name:'레디바',r:'C',cost:5,text:'팩을 안 고르고 넘길 때마다 +3 배수가 쌓여요',grow:'배수',onSkipPack:J=>{J.v=(J.v||0)+3;},main:(x,J)=>J.v?{mult:J.v}:null},
  {id:'wooper',dex:194,name:'우파',r:'C',cost:4,text:'정확히 4장을 내면 +4 칩이 쌓여요',grow:'칩',before:(x,J)=>{if(x.played.length===4)J.v=(J.v||0)+4;},main:(x,J)=>J.v?{chips:J.v}:null},
  {id:'sentret',dex:161,name:'꼬리선',r:'C',cost:5,text:'블라인드를 시작할 때 일반 동료 2마리를 데려와요 (칸이 있으면)',blind:()=>({joker:'C',n:2})},
  {id:'xatu',dex:178,name:'네이티오',r:'C',cost:5,text:'이번 판에 쓴 기술머신 1개마다 +1 배수',main:x=>x.run.stats.tms?{mult:x.run.stats.tms}:null},
  {id:'spinarak',dex:167,name:'페이검',r:'C',cost:4,text:'손패 +1',mods:m=>{m.hand++;}},
  {id:'murkrow',dex:198,name:'니로우',r:'C',cost:4,text:'버리기 +1',mods:m=>{m.disc++;}},
  {id:'growlithe',dex:58,name:'가디',r:'C',cost:5,text:'+20 배수. 라운드마다 4씩 줄어요',grow:'배수 감소',main:(x,J)=>({mult:Math.max(0,20-(J.v||0))}),end:(run,J)=>{J.v=(J.v||0)+4;return J.v>=20?{gone:1}:null;}},
  {id:'voltorb',dex:100,name:'찌리리공',r:'C',cost:4,text:'10이나 4가 점수를 낼 때마다 +10 칩 · +4 배수',card:c=>c.r===10||c.r===4?{chips:10,mult:4}:null},
  {id:'snubbull',dex:209,name:'블루',r:'C',cost:4,text:'진화 카드가 점수를 낼 때마다 +5 배수',card:c=>pkFace(c)?{mult:5}:null},
  {id:'clefable',dex:36,name:'픽시',r:'C',cost:5,text:'손에 남은 Q 1장마다 +13 배수',held:c=>c.r===12?{mult:13}:null},
  // 새 동료 — 고급
  {id:'wobbuffet',dex:202,name:'마자용',r:'U',cost:7,text:'빈 동료 칸 1개마다 ×1 배수 (자기 칸도 빈 칸으로 쳐요)',main:x=>{const e=1+Math.max(0,x.m.js-x.run.jokers.length);return e>1?{x:e}:null;}},
  {id:'hitmonlee',dex:106,name:'시라소몬',r:'U',cost:7,text:'플러시와 스트레이트를 4장으로도 만들 수 있어요',flag:'four'},
  {id:'hoppip',dex:187,name:'통통코',r:'U',cost:6,text:'스트레이트에 1칸씩 빈 숫자가 있어도 돼요 (예: 3·5·7·8·9)',flag:'short'},
  {id:'sudowoodo',dex:185,name:'꼬지모',r:'U',cost:6,text:'블라인드를 시작할 때 덱에 바위 카드 1장을 넣어요',blind:()=>({stoneCard:1})},
  {id:'chansey',dex:113,name:'럭키',r:'U',cost:6,text:'손패를 6번 낼 때마다 ×4 배수',grow:'번째',before:(x,J)=>{J.v=(J.v||0)+1;},main:(x,J)=>J.v&&J.v%6===0?{x:4}:null},
  {id:'steelix',dex:208,name:'강철톤',r:'U',cost:7,text:'덱의 강철 카드 1장마다 ×0.25 배수 (×1부터)',main:x=>{const n=x.run.deck.filter(c=>c.e==='steel').length;return n?{x:1+n/4}:null;}},
  {id:'smoochum',dex:238,name:'뽀뽀라',r:'U',cost:6,text:'모든 카드가 진화 카드(J·Q·K)로 쳐져요',flag:'face'},
  {id:'cleffa',dex:173,name:'삐',r:'U',cost:6,text:'카드를 낼 때 1/4 확률로 그 족보 레벨업',after:x=>x.rnd()<.25?{lvup:x.type}:null},
  {id:'sneasel',dex:215,name:'포푸니',r:'U',cost:6,text:'라운드마다 내기 +3, 대신 버리기 0',blind:run=>{run.rd.hands+=3;run.rd.disc=0;run.rd.disc0=0;}},
  {id:'phanpy',dex:231,name:'코코리',r:'U',cost:6,text:'점수를 낸 카드는 영구히 +5 칩',after:()=>({hiker:5})},
  {id:'natu',dex:177,name:'네이티',r:'U',cost:6,text:'라운드를 깰 때 덱의 9 1장마다 💰1',end:run=>{const n=run.deck.filter(c=>c.r===9&&c.e!=='stone').length;return n?{money:n}:null;}},
  {id:'girafarig',dex:203,name:'키링키',r:'U',cost:7,text:'낸 진화 카드가 황금 카드가 돼요',after:()=>({midas:1})},
  {id:'shuckle',dex:213,name:'단단지',r:'U',cost:6,text:'손패 +5. 라운드마다 1장씩 줄어요',grow:'줄어듦',mods:(m,J)=>{m.hand+=Math.max(0,5-(J.v||0));},end:(run,J)=>{J.v=(J.v||0)+1;return J.v>=5?{gone:1}:null;}},
  {id:'grimer',dex:88,name:'질퍽이',r:'U',cost:6,text:'덱이 52장보다 적은 1장마다 +4 배수',main:x=>{const n=52-x.run.deck.length;return n>0?{mult:4*n}:null;}},
  {id:'miltank',dex:241,name:'밀탱크',r:'U',cost:7,text:'이자를 2배로 받아요',mods:m=>{m.irate*=2;}},
  {id:'larvitar',dex:246,name:'애버라스',r:'U',cost:6,text:'덱의 바위 카드 1장마다 +25 칩',main:x=>{const n=x.run.deck.filter(c=>c.e==='stone').length;return n?{chips:25*n}:null;}},
  {id:'teddiursa',dex:216,name:'깜지곰',r:'U',cost:6,text:'행운 카드가 터질 때마다 ×0.25 배수가 쌓여요',grow:'×배수',onLucky:J=>{J.v=(J.v||0)+1;},main:(x,J)=>J.v?{x:1+J.v/4}:null},
  {id:'electabuzz',dex:125,name:'에레브',r:'U',cost:6,text:'새로고침할 때마다 +2 배수가 쌓여요',grow:'배수',onReroll:J=>{J.v=(J.v||0)+2;},main:(x,J)=>J.v?{mult:J.v}:null},
  {id:'nidorino',dex:33,name:'니드리노',r:'U',cost:6,text:'투페어를 낼 때마다 +2 배수가 쌓여요',grow:'배수',before:(x,J)=>{if(x.has.has('two'))J.v=(J.v||0)+2;},main:(x,J)=>J.v?{mult:J.v}:null},
  {id:'houndour',dex:228,name:'델빌',r:'U',cost:6,text:'무엇이든 팔 때마다 ×0.25 배수가 쌓여요 (관장을 이기면 처음부터)',grow:'×배수',onSell:J=>{J.v=(J.v||0)+1;},end:(run,J)=>{if(run.blind===2)J.v=0;return null;},main:(x,J)=>J.v?{x:1+J.v/4}:null},
  {id:'marowak',dex:105,name:'텅구리',r:'U',cost:6,text:'목표의 25% 이상 냈다면 지지 않아요 (대신 떠나요)'},
  {id:'pichu',dex:172,name:'피츄',r:'U',cost:6,text:'첫 번째 점수 카드를 2번 더 발동',retrig:(c,x)=>x.scoring[0]&&c.u===x.scoring[0].u?2:0},
  {id:'jynx',dex:124,name:'루주라',r:'U',cost:6,text:'유리 카드가 깨질 때마다 ×0.75 배수가 쌓여요',grow:'×배수',onGlass:J=>{J.v=(J.v||0)+1;},main:(x,J)=>J.v?{x:1+0.75*J.v}:null},
  {id:'igglybuff',dex:174,name:'푸푸린',r:'U',cost:5,text:'2가 점수를 낼 때마다 +8 칩이 쌓여요',grow:'칩',card:(c,x,J)=>{if(c.r===2)J.v=(J.v||0)+8;return null;},main:(x,J)=>J.v?{chips:J.v}:null},
  {id:'unown',dex:201,name:'안농',r:'U',cost:6,text:'라운드마다 정해진 카드(숫자+타입)가 점수를 낼 때 ×2 배수',blind:(run,J,rnd)=>{const cs=run.deck.filter(c=>c.r>0);const c=cs[Math.floor(rnd()*cs.length)];J.h=c?{r:c.r,s:c.s}:null;},card:(c,x,J)=>J.h&&c.r===J.h.r&&pkIsS(c,J.h.s)?{x:2}:null},
  {id:'drowzee',dex:96,name:'슬리프',r:'U',cost:6,text:'블라인드를 시작할 때 기술머신 1개 (칸이 있으면)',blind:()=>({tm:1})},
  {id:'sandslash',dex:28,name:'고지',r:'U',cost:6,text:'💰5마다 +2 배수',main:x=>x.run.money>=5?{mult:2*Math.floor(x.run.money/5)}:null},
  // 새 동료 — 희귀
  {id:'porygon2',dex:233,name:'폴리곤2',r:'R',cost:8,text:'라운드 첫 손패가 1장이면 그 카드를 복사해 덱과 손에 넣어요',after:x=>x.first&&x.played.length===1?{dna:x.played[0].u}:null},
  {id:'tyrogue',dex:236,name:'배루키',r:'R',cost:8,text:'고급 동료 1마리마다 ×1.5 배수',main:x=>{const n=x.run.jokers.filter(J=>PK_JOKER[J.id].r==='U').length;return n?{x:Math.round(Math.pow(1.5,n)*100)/100}:null;}},
  {id:'rhydon',dex:112,name:'코뿌리',r:'R',cost:8,text:'+250 칩 · 손패 −2',main:()=>({chips:250}),mods:m=>{m.hand-=2;}},
  {id:'slowking',dex:199,name:'야도킹',r:'R',cost:10,text:'맨 왼쪽 동료의 능력을 따라 해요',copy:'left'},
  {id:'magmar',dex:126,name:'마그마',r:'R',cost:8,text:'라운드 첫 버리기의 족보를 레벨업'},
  // 전설 (무지개깃털로만)
  {id:'hooh',dex:250,name:'칠색조',r:'L',cost:20,legend:1,text:'K·Q가 점수를 낼 때마다 ×2 배수',card:c=>c.r===12||c.r===13?{x:2}:null},
  {id:'lugia',dex:249,name:'루기아',r:'L',cost:20,legend:1,text:'관장의 능력을 모두 막아요',flag:'noboss'},
  {id:'mewtwo',dex:150,name:'뮤츠',r:'L',cost:20,legend:1,text:'버린 카드 20장마다 ×1 배수가 쌓여요 (×1부터)',grow:'×배수',discard:(x,J,cs)=>{J.c=(J.c||0)+cs.length;J.v=Math.floor(J.c/20);},main:(x,J)=>J.v?{x:1+J.v}:null},
  {id:'mew',dex:151,name:'뮤',r:'L',cost:20,legend:1,text:'상점을 나갈 때 가진 아이템 1개를 복사해요 (칸을 넘어도)',onLeave:(run,J,rnd)=>{if(run.cons.length)run.cons.push(run.cons[Math.floor(rnd()*run.cons.length)]);}},
  {id:'celebi',dex:251,name:'세레비',r:'L',cost:20,legend:1,text:'라운드 첫 손패의 카드를 2번 더 발동',retrig:(c,x)=>x.first?2:0});
for(const j of PK_JOKERS)PK_JOKER[j.id]=j;
// 오래된 설명 다듬기 (진화가 있는 동료)
PK_JOKER.vulpix.text='카드를 낼 때마다 +1 배수가 쌓여요. 버리면 1 줄어요';

/* ---------- 기술머신 추가 (카드 강화 등) ---------- */
PK_TMS.push(
  {id:'tm_harden',name:'웅크리기',text:'고른 카드 최대 2장을 <b>보너스 카드</b>로 (+30 칩)',need:[1,2],enh:'bonus'},
  {id:'tm_sword',name:'칼춤',text:'고른 카드 최대 2장을 <b>배수 카드</b>로 (+4 배수)',need:[1,2],enh:'mult'},
  {id:'tm_reflect',name:'리플렉터',text:'고른 카드 1장을 <b>유리 카드</b>로 (×2 배수, 1/4 확률로 깨짐)',need:[1,1],enh:'glass'},
  {id:'tm_iron',name:'철벽',text:'고른 카드 1장을 <b>강철 카드</b>로 (손에 남으면 ×1.5)',need:[1,1],enh:'steel'},
  {id:'tm_flash',name:'플래시',text:'고른 카드 1장을 <b>황금 카드</b>로 (손에 남긴 채 끝나면 💰3)',need:[1,1],enh:'gold'},
  {id:'tm_kiss',name:'천사의키스',text:'고른 카드 최대 2장을 <b>행운 카드</b>로',need:[1,2],enh:'lucky'},
  {id:'tm_conv',name:'변환술',text:'고른 카드 1장을 <b>와일드 카드</b>로 (모든 타입)',need:[1,1],enh:'wild'},
  {id:'tm_rock',name:'스텔스록',text:'고른 카드 1장을 <b>바위 카드</b>로 (+50 칩, 항상 점수)',need:[1,1],enh:'stone'},
  {id:'tm_shine',name:'매지컬샤인',text:'1/4 확률로 무작위 동료 1마리가 반짝이 (홀로·움직이는·레인보우)',need:[0,0],shine:1},
  {id:'tm_mimic',name:'흉내내기',text:'마지막으로 쓴 열매·기술머신을 하나 만들어요',need:[0,0],mimic:1},
  {id:'tm_baton',name:'배턴터치',text:'무작위 기술머신 2개를 만들어요 (칸이 있으면)',need:[0,0],baton:2},
  {id:'tm_present',name:'선물',text:'동료들의 파는 값만큼 💰 (최대 💰50)',need:[0,0],present:1});
/* ---------- 신비한 돌 (발라트로의 스펙트럴): 세지만 대가가 있다 ---------- */
const PK_STONES=[
  {id:'sp_moon',name:'달의돌',text:'고른 카드 1장에 무작위 반짝이 (홀로·움직이는·레인보우)',need:[1,1],aura:1},
  {id:'sp_dusk',name:'어둠의돌',text:'무작위 희귀 동료를 데려와요. 대신 가진 돈이 💰0',need:[0,0],wraith:1},
  {id:'sp_fire',name:'불꽃의돌',text:'손패를 모두 같은 무작위 타입으로 바꿔요',need:[0,0],sigil:1},
  {id:'sp_thunder',name:'천둥의돌',text:'손패를 모두 같은 무작위 숫자로 바꿔요. 손패 −1 (계속)',need:[0,0],ouija:1},
  {id:'sp_shiny',name:'빛의돌',text:'손패에서 무작위 5장을 없애고 💰20',need:[0,0],immolate:1},
  {id:'sp_dawn',name:'각성의돌',text:'무작위 동료 1마리가 골드 반짝이 (칸 안 차지). 손패 −1 (계속)',need:[0,0],ecto:1},
  {id:'sp_water',name:'물의돌',text:'무작위 동료 1마리를 복사하고, 나머지 동료는 모두 떠나요',need:[0,0],ankh:1},
  {id:'sp_king',name:'왕의징표석',text:'무작위 동료 1마리가 레인보우 반짝이. 나머지 동료는 모두 떠나요',need:[0,0],hex:1},
  {id:'sp_leaf',name:'리프의돌',text:'고른 카드 1장에 금색 리본 (점수 낼 때 💰3)',need:[1,1],rib:'gold'},
  {id:'sp_sun',name:'태양의돌',text:'고른 카드 1장에 빨간 리본 (한 번 더 발동)',need:[1,1],rib:'red'},
  {id:'sp_ice',name:'얼음의돌',text:'고른 카드 1장에 파란 리본 (끝날 때 손에 있으면 열매)',need:[1,1],rib:'blue'},
  {id:'sp_oval',name:'둥근돌',text:'고른 카드 1장에 보라 리본 (버리면 기술머신)',need:[1,1],rib:'purple'},
  {id:'sp_ever',name:'변함없는돌',text:'고른 카드 1장을 2장 복사해 덱에 넣어요',need:[1,1],cryptid:2},
  {id:'sp_fossil',name:'화석',text:'손패에서 무작위 1장을 없애고, 강화된 A 2장을 손에 넣어요',need:[0,0],fossil:1},
  {id:'sp_meteor',name:'운석',text:'모든 족보 레벨 +1',need:[0,0],blackhole:1},
  {id:'sp_wing',name:'무지개깃털',text:'<b>전설 동료</b>를 데려와요 (칸이 있으면)',need:[0,0],soul:1,rare:1}];
for(const t of PK_TMS)PK_ITEM[t.id]=Object.assign({kind:'tm'},t);
for(const t of PK_STONES)PK_ITEM[t.id]=Object.assign({kind:'stone'},t);

/* ---------- 도구 (발라트로의 바우처): 그 판 동안 계속 ---------- */
const PK_VOUCHERS=[
  {id:'bike',name:'자전거',icon:'🚲',text:'새로고침 💰2 싸게',mods:m=>{m.reroll-=2;}},
  {id:'bike2',name:'기어 자전거',icon:'🚴',up:'bike',text:'새로고침 💰2 더 싸게',mods:m=>{m.reroll-=2;}},
  {id:'learn',name:'학습장치',icon:'📟',text:'상점 진열 칸 +1',mods:m=>{m.shop++;}},
  {id:'learn2',name:'만능 학습장치',icon:'📡',up:'learn',text:'상점 진열 칸 +1 더',mods:m=>{m.shop++;}},
  {id:'coupon',name:'쿠폰북',icon:'🎟',text:'상점 물건이 25% 싸게',mods:m=>{m.discount=Math.max(m.discount,.25);}},
  {id:'coupon2',name:'VIP 쿠폰북',icon:'💳',up:'coupon',text:'상점 물건이 50% 싸게',mods:m=>{m.discount=Math.max(m.discount,.5);}},
  {id:'rod',name:'낚싯대',icon:'🎣',text:'손패 +1',mods:m=>{m.hand++;}},
  {id:'rod2',name:'좋은낚싯대',icon:'🪝',up:'rod',text:'손패 +1 더',mods:m=>{m.hand++;}},
  {id:'shoes',name:'러닝슈즈',icon:'👟',text:'라운드마다 내기 +1',mods:m=>{m.hands++;}},
  {id:'shoes2',name:'에어 슈즈',icon:'🥾',up:'shoes',text:'라운드마다 내기 +1 더',mods:m=>{m.hands++;}},
  {id:'vac',name:'회수 자석',icon:'🧲',text:'라운드마다 버리기 +1',mods:m=>{m.disc++;}},
  {id:'vac2',name:'강력 자석',icon:'🔩',up:'vac',text:'라운드마다 버리기 +1 더',mods:m=>{m.disc++;}},
  {id:'piggy',name:'돼지저금통',icon:'🐷',text:'이자 최대 💰10',mods:m=>{m.imax+=5;}},
  {id:'piggy2',name:'황금 저금통',icon:'🏦',up:'piggy',text:'이자 최대 💰20',mods:m=>{m.imax+=10;}},
  {id:'pc',name:'컴퓨터 상자',icon:'💻',text:'아이템 칸 +1',mods:m=>{m.cs++;}},
  {id:'pc2',name:'마스터볼 상자',icon:'🟣',up:'pc',text:'동료 칸 +1',mods:m=>{m.js++;}},
  {id:'shiny',name:'빛나는 부적',icon:'✨',text:'반짝이 동료가 2배 자주 나와요',mods:m=>{m.edRate*=2;}},
  {id:'shiny2',name:'빛의 가루',icon:'🌟',up:'shiny',text:'반짝이 동료가 2배 더 자주',mods:m=>{m.edRate*=2;}},
  {id:'scope',name:'망원경',icon:'🔭',text:'열매 팩에 가장 많이 낸 족보의 열매가 꼭 들어 있어요',mods:m=>{m.scope=1;}},
  {id:'scope2',name:'천체관측',icon:'🌌',up:'scope',text:'아이템 칸에 둔 열매의 족보를 내면 ×1.5 배수',mods:m=>{m.obs=1;}},
  {id:'tmcase',name:'기술머신 케이스',icon:'💿',text:'상점에 기술머신이 2배 자주',mods:m=>{m.tmW*=2;}},
  {id:'tmcase2',name:'기술머신 금고',icon:'📀',up:'tmcase',text:'상점에 기술머신이 2배 더 자주',mods:m=>{m.tmW*=2;}},
  {id:'pouch',name:'나무열매 주머니',icon:'👝',text:'상점에 열매가 2배 자주',mods:m=>{m.berryW*=2;}},
  {id:'pouch2',name:'열매 바구니',icon:'🧺',up:'pouch',text:'상점에 열매가 2배 더 자주',mods:m=>{m.berryW*=2;}},
  {id:'rope',name:'동굴탈출로프',icon:'🪢',text:'배지마다 관장을 1번 바꿀 수 있어요 (💰10)',mods:m=>{m.bossRR=1;}},
  {id:'rope2',name:'구멍파기',icon:'🕳',up:'rope',text:'관장을 몇 번이든 바꿀 수 있어요 (💰10)',mods:m=>{m.bossRR=99;}}];
const PK_VOUCHER=Object.fromEntries(PK_VOUCHERS.map(v=>[v.id,v]));

/* ---------- 보너스 쿠폰 (블라인드를 건너뛰면) ---------- */
const PK_TAGS=[
  {id:'t_rare',name:'희귀 쿠폰',icon:'⭐',text:'다음 상점에 희귀 동료 1마리가 공짜로 나와요',shop:'R',min:2},
  {id:'t_unc',name:'고급 쿠폰',icon:'🔷',text:'다음 상점에 고급 동료 1마리가 공짜로 나와요',shop:'U'},
  {id:'t_holo',name:'홀로 쿠폰',icon:'💠',text:'다음 상점에 홀로 반짝이 동료가 공짜로 (+50 칩)',shop:'C',ed:'holo'},
  {id:'t_anim',name:'움직이는 쿠폰',icon:'🎞',text:'다음 상점에 움직이는 반짝이 동료가 공짜로 (+10 배수)',shop:'C',ed:'anim'},
  {id:'t_rain',name:'레인보우 쿠폰',icon:'🌈',text:'다음 상점에 레인보우 반짝이 동료가 공짜로 (×1.5)',shop:'C',ed:'rainbow',min:2},
  {id:'t_gold',name:'골드 쿠폰',icon:'👑',text:'다음 상점에 골드 반짝이 동료가 공짜로 (칸 안 차지)',shop:'C',ed:'gold',min:3},
  {id:'t_money',name:'저금 쿠폰',icon:'🐖',text:'가진 돈을 2배로 (최대 +💰40)',now:'money'},
  {id:'t_speed',name:'스피드 쿠폰',icon:'⏩',text:'지금까지 건너뛴 블라인드 1번마다 💰5',now:'speed'},
  {id:'t_invest',name:'투자 쿠폰',icon:'📈',text:'이번 관장을 이기면 💰25',now:'invest'},
  {id:'t_berry',name:'열매 쿠폰',icon:'🫐',text:'메가 열매 팩을 공짜로 열어요',pack:'berry'},
  {id:'t_tm',name:'기술머신 쿠폰',icon:'💿',text:'메가 기술머신 팩을 공짜로 열어요',pack:'tm'},
  {id:'t_stone',name:'신비 쿠폰',icon:'🔮',text:'신비한 돌 팩을 공짜로 열어요',pack:'stone',min:2},
  {id:'t_card',name:'카드 쿠폰',icon:'🃏',text:'메가 카드 팩을 공짜로 열어요',pack:'card'},
  {id:'t_joker',name:'동료 쿠폰',icon:'🎁',text:'메가 동료 팩을 공짜로 열어요',pack:'joker'},
  {id:'t_d6',name:'새로고침 쿠폰',icon:'🎲',text:'다음 상점 새로고침이 💰0부터 시작해요',fx:'d6'},
  {id:'t_coupon',name:'공짜 쿠폰',icon:'🎫',text:'다음 상점에 처음 놓인 동료·아이템·팩이 모두 공짜',fx:'free'},
  {id:'t_voucher',name:'도구 쿠폰',icon:'🧰',text:'다음 상점에 도구가 하나 더 나와요',fx:'vch'},
  {id:'t_juggle',name:'저글링 쿠폰',icon:'🤹',text:'다음 라운드 손패 +3',round:'juggle'},
  {id:'t_boss',name:'관장 쿠폰',icon:'🔄',text:'이번 배지의 관장을 다른 관장으로 바꿔요',now:'boss'},
  {id:'t_double',name:'더블 쿠폰',icon:'✌',text:'다음에 받는 쿠폰을 2장으로',now:'double'}];
const PK_TAG=Object.fromEntries(PK_TAGS.map(t=>[t.id,t]));

/* ---------- 팩 ---------- */
const PK_PACKS={berry:{icon:'🫐',name:'열매 팩',n:3,text:'열매'},tm:{icon:'💿',name:'기술머신 팩',n:3,text:'기술머신'},joker:{icon:'🎁',name:'동료 팩',n:2,text:'동료'},
  card:{icon:'🃏',name:'카드 팩',n:3,text:'카드'},stone:{icon:'🔮',name:'신비한 돌 팩',n:2,text:'신비한 돌'}};
const PK_PSIZE={n:{name:'',add:0,pick:1,cost:4},j:{name:'점보 ',add:2,pick:1,cost:6},m:{name:'메가 ',add:2,pick:2,cost:8}};

/* ---------- 보스 추가 (성도 관장) · 최종 보스 ---------- */
PK_BOSSES.push(
  {id:'falkner',name:'비상',img:'falkner',text:'카드를 낸 뒤 들어오는 카드는 뒤집혀 있어요',fish:1},
  {id:'bugsy',name:'호일',img:'bugsy',min:2,text:'이번 배지에서 이미 낸 카드는 점수를 내지 못해요',pillar:1},
  {id:'whitney',name:'꼭두',img:'whitney',min:2,text:'족보 기본 칩과 배수가 반으로 줄어요',flint:1},
  {id:'morty',name:'유빈',img:'morty',text:'첫 손패가 모두 뒤집혀서 들어와요',house:1},
  {id:'chuck',name:'사도',img:'chuck',min:2,mult:1,text:'내기가 1번뿐! 대신 목표가 작은 블라인드만큼',needle:1},
  {id:'jasmine',name:'규리',img:'jasmine',text:'진화 카드(J·Q·K)는 뒤집혀서 들어와요',mark:1},
  {id:'pryce',name:'류옹',img:'pryce',min:3,text:'내거나 버린 뒤 항상 3장만 뽑아요',serpent:1},
  {id:'nurse',name:'간호순',img:'nurse',text:'치료비! 낸 카드 1장마다 💰1을 내요',tooth:1},
  {id:'oak',name:'오박사',img:'oak',min:2,text:'이번 판에 가장 많이 낸 족보를 내면 돈이 💰0이 돼요',ox:1});
PK_FINALS.push(
  {id:'karen',name:'카렌',img:'karen',final:1,text:'동료를 1마리 팔기 전까지 모든 카드가 점수를 내지 못해요',verdant:1},
  {id:'will',name:'일목',img:'will',final:1,mult:4,text:'목표 점수가 2배로 높아요',violet:1},
  {id:'clair',name:'이향',img:'clair',final:1,text:'카드를 낼 때마다 동료 순서가 뒤섞여요',amber:1});

/* ---------- 출발 가방 (발라트로의 덱) ---------- */
const PK_BAGS=[
  {id:'red',name:'빨간 가방',color:'#e5484d',text:'기본 가방'},
  {id:'blue',name:'파란 가방',color:'#3b82d6',text:'라운드마다 내기 +1',mods:m=>{m.hands++;}},
  {id:'yellow',name:'노란 가방',color:'#e0a800',text:'💰10 더 들고 시작',start:run=>{run.money+=10;}},
  {id:'green',name:'초록 가방',color:'#3fa34d',text:'이자가 없어요. 대신 라운드 끝에 남은 내기 1번마다 💰2, 버리기 1번마다 💰1',mods:m=>{m.noInt=1;m.green=1;}},
  {id:'black',name:'검은 가방',color:'#3a3a48',text:'동료 칸 +1 · 내기 −1',mods:m=>{m.js++;m.hands--;}},
  {id:'ball',name:'몬스터볼 가방',color:'#ef5350',text:'일반 동료 1마리와 함께 시작',start:(run,api)=>{api.addJoker(api.randJoker('C'));}},
  {id:'magic',name:'마법 가방',color:'#8e4ec6',text:'컴퓨터 상자(아이템 칸 +1)와 흉내내기 2개로 시작',start:run=>{run.vouchers.push('pc');run.cons.push('tm_mimic','tm_mimic');}},
  {id:'nebula',name:'별빛 가방',color:'#4a4ab0',text:'망원경으로 시작 · 아이템 칸 −1',start:run=>{run.vouchers.push('scope');},mods:m=>{m.cs--;}},
  {id:'ghost',name:'고스트 가방',color:'#6b5b95',text:'상점에 신비한 돌이 나와요 · 왕의징표석으로 시작',start:run=>{run.cons.push('sp_king');},mods:m=>{m.stoneW=2;}},
  {id:'abandon',name:'버려진 가방',color:'#8d7b68',text:'진화 카드(J·Q·K) 없이 40장으로 시작',deck:d=>d.filter(c=>c.r<11||c.r>13)},
  {id:'checker',name:'체크 가방',color:'#d1495b',text:'🔥 불꽃 26장 + 💧 물 26장',deck:d=>{d.forEach(c=>{if(c.s==='g')c.s='f';if(c.s==='e')c.s='w';});return d;}},
  {id:'erratic',name:'엉망 가방',color:'#ff8c42',text:'52장의 숫자와 타입이 모두 무작위',deck:(d,rnd)=>{d.forEach(c=>{c.r=2+Math.floor(rnd()*13);c.s=PK_SUIT_KEYS[Math.floor(rnd()*4)];});return d;}},
  {id:'painted',name:'그림 가방',color:'#2bb3a0',text:'손패 +2 · 동료 칸 −1',mods:m=>{m.hand+=2;m.js--;}},
  {id:'plasma',name:'플라즈마 가방',color:'#9b5de5',text:'칩과 배수를 반씩 섞어요 · 목표 점수 2배',mods:m=>{m.plasma=1;m.tmul*=2;}}];
const PK_BAG=Object.fromEntries(PK_BAGS.map(b=>[b.id,b]));

/* ---------- 도전 단계 (누적) ----------
   발라트로처럼 높은 단계일수록 후반 목표가 크게 오른다. 6단계부터는 '고집(📌)' 동료가 섞여 나온다 (팔 수 없음). */
const PK_STAKES=[
  {n:1,name:'1단계',text:'기본'},
  {n:2,name:'2단계',text:'꼬마 트레이너를 이겨도 보상이 없어요'},
  {n:3,name:'3단계',text:'목표 점수가 배지마다 더 빨리 커져요 (배지 8에서 ×1.4)'},
  {n:4,name:'4단계',text:'버리기 −1'},
  {n:5,name:'5단계',text:'목표 점수가 훨씬 빨리 커져요 (배지 8에서 ×2, 3단계 대신)'},
  {n:6,name:'6단계',text:'상점·팩의 동료 셋 중 하나는 📌고집 — 팔 수 없어요'},
  {n:7,name:'7단계',text:'상점 가격 +💰1 · 이자 최대 −💰2'},
  {n:8,name:'8단계',text:'관장 목표 점수 +25%'}];
// 도전 단계에 따른 목표 배수 (배지 1은 그대로)
/* 조정값 한곳(E2): 규칙 숫자는 PK_RULES, 팩은 PK_PSIZE, 도전 단계 숫자는 stake. 값은 옮기기 전과 같아요 */
const PK_TUNING={rules:PK_RULES,psize:PK_PSIZE,
  stake:{growAt:3,grow:0.06,growHiAt:5,growHi:0.15, /* 3단계부터 배지마다 목표 +6%, 5단계부터 +15% */
    boss8:1.25,                                       /* 8단계: 관장 목표 ×1.25 */
    eternalAt:6,eternalP:1/3},                        /* 6단계부터 동료 1/3이 '영원' */
  coin:{badge:10,win:100,endless:20,stake:20,chal:50}}; /* 끝 보상: 배지×10 + 클리어 100 + 9관문부터 ×20 + 클리어 시 (단계-1)×20 · 도전 첫 클리어 50 */
const pkStakeMul=(st,ante)=>{const S=PK_TUNING.stake;return ante<2||st<S.growAt?1:1+(st>=S.growHiAt?S.growHi:S.grow)*(ante-1);};

/* ---------- 챌린지 (정해진 규칙으로 하는 특별 판) ----------
   클리어 횟수(wins)가 need 이상이면 열린다. 가방은 빨간 가방, 도전 1단계. */
const PK_CHALLENGES=[
  {id:'c_glass',icon:'💎',name:'유리 대포',need:3,text:'덱의 모든 카드가 💎 유리 카드예요. 대신 목표 점수가 3배',deck:d=>{d.forEach(c=>{c.e='glass';});return d;},mods:m=>{m.tmul*=3;}},
  {id:'c_shuffle',icon:'🌀',name:'뒤죽박죽',need:4,text:'카드를 낼 때마다 동료 순서가 섞여요. 동료 칸 −1',amber:1,mods:m=>{m.js--;}},
  {id:'c_even',icon:'🌗',name:'짝수의 밤',need:5,text:'덱에 짝수 카드(2·4·6·8·10·Q) 24장만 있어요. 대신 목표 점수가 2배',deck:d=>d.filter(c=>c.r<=10?c.r%2===0:c.r===12),mods:m=>{m.tmul*=2;}},
  {id:'c_karp',icon:'🐟',name:'잉어킹 낚시',need:6,text:'📌잉어킹 5마리와 시작해요. 상점·팩에서 동료를 얻을 수 없어요',noJk:1,start:run=>{for(let i=0;i<5;i++)run.jokers.push({u:++run.uid,id:'magikarp',v:0,n:0,eternal:1});}},
  {id:'c_fire',icon:'🔥',name:'불꽃 축제',need:7,text:'덱이 모두 🔥 불 타입인데, 플러시 계열은 점수가 0이에요',deck:d=>{d.forEach(c=>{c.s='f';});return d;},ban:['flush','sflush','fhouse','ffive']},
  {id:'c_volt',icon:'⚡',name:'전기 쇼크',need:8,text:'⚡ 전기 카드만 점수를 내요. 다른 타입은 무효',debuff:c=>c.s!=='e'&&c.e!=='wild'},
  {id:'c_one',icon:'🎯',name:'한 방 승부',need:9,text:'라운드마다 내기는 1번뿐! 대신 버리기 +3, 손패 +2',mods:m=>{m.hands=1;m.disc+=3;m.hand+=2;}},
  {id:'c_none',icon:'🫥',name:'맨손',need:10,text:'동료 없이 끝까지! 대신 아이템 칸 +2, 손패 +1',noJk:1,mods:m=>{m.cs+=2;m.hand++;}}];
const PK_CHAL=Object.fromEntries(PK_CHALLENGES.map(c=>[c.id,c]));

/* ---------- 해금 조건 ----------
   L = 평생 기록 (SAVE.pk.life). k 는 그 기록 이름, n 은 목표. 한 판 기록은 mx_ 로 시작 (최고값).
   bagwins = 클리어한 가방 종류 수 (화면이 계산). 횟수만 채우면 열리는 것보다, 실력이 드는 조건을 섞었다. */
const PK_UNLOCKS=[
  // 동료
  {id:'farfetchd',kind:'joker',k:'runs',n:3,text:'3판 하기'},
  {id:'gastly',kind:'joker',k:'bosses',n:10,text:'관장 10명 이기기'},
  {id:'hitmonlee',kind:'joker',k:'p_flush',n:25,text:'플러시 25번 내기'},
  {id:'hoppip',kind:'joker',k:'p_straight',n:25,text:'스트레이트 25번 내기'},
  {id:'marill',kind:'joker',k:'p_hc',n:40,text:'하이카드 40번 내기'},
  {id:'igglybuff',kind:'joker',k:'p_pair',n:80,text:'원페어 80번 내기'},
  {id:'clefable',kind:'joker',k:'p_fhouse',n:1,text:'플러시 하우스 내기'},
  {id:'porygon2',kind:'joker',k:'p_five',n:1,text:'파이브 카드 내기'},
  {id:'porygon',kind:'joker',k:'sold',n:12,text:'동료·아이템 12번 팔기'},
  {id:'houndour',kind:'joker',k:'sold',n:30,text:'동료·아이템 30번 팔기'},
  {id:'steelix',kind:'joker',k:'enh_steel',n:6,text:'강철 카드 6장 만들기'},
  {id:'larvitar',kind:'joker',k:'enh_stone',n:6,text:'바위 카드 6장 만들기'},
  {id:'girafarig',kind:'joker',k:'enh_gold',n:6,text:'황금 카드 6장 만들기'},
  {id:'jynx',kind:'joker',k:'glass',n:5,text:'유리 카드 5장 깨뜨리기'},
  {id:'teddiursa',kind:'joker',k:'lucky',n:10,text:'행운 카드 10번 터뜨리기'},
  {id:'chansey',kind:'joker',k:'hands',n:200,text:'손패 200번 내기'},
  {id:'phanpy',kind:'joker',k:'scored',n:800,text:'카드 800장으로 점수 내기'},
  {id:'smoochum',kind:'joker',k:'faces',n:200,text:'진화 카드 200장으로 점수 내기'},
  {id:'magmar',kind:'joker',k:'discCards',n:400,text:'카드 400장 버리기'},
  {id:'electabuzz',kind:'joker',k:'rerolls',n:25,text:'상점 새로고침 25번'},
  {id:'miltank',kind:'joker',k:'mx_money',n:60,text:'한 판에 💰60 모으기'},
  {id:'sandslash',kind:'joker',k:'mx_money',n:35,text:'한 판에 💰35 모으기'},
  {id:'rhydon',kind:'joker',k:'mx_best',n:100000,text:'한 방에 10만 점'},
  {id:'slowking',kind:'joker',k:'mx_best',n:1000000,text:'한 방에 100만 점'},
  {id:'tyrogue',kind:'joker',k:'mx_uncom',n:3,text:'고급 동료 3마리를 함께 데리고 있기'},
  {id:'wobbuffet',kind:'joker',k:'mx_nojk',n:2,text:'한 판에 동료 없이 관장 2명 이기기'},
  {id:'sneasel',kind:'joker',k:'nodiscBoss',n:3,text:'버리기를 안 쓰고 관장 3명 이기기'},
  {id:'marowak',kind:'joker',k:'losses',n:5,text:'5판 지기'},
  {id:'cleffa',kind:'joker',k:'berries',n:30,text:'열매 30개 쓰기'},
  {id:'drowzee',kind:'joker',k:'tms',n:25,text:'기술머신 25개 쓰기'},
  {id:'xatu',kind:'joker',k:'tms',n:60,text:'기술머신 60개 쓰기'},
  {id:'sudowoodo',kind:'joker',k:'stones',n:5,text:'신비한 돌 5개 쓰기'},
  {id:'natu',kind:'joker',k:'pk_card',n:6,text:'카드 팩 6개 열기'},
  {id:'grimer',kind:'joker',k:'destroyed',n:15,text:'카드 15장 없애기'},
  {id:'delibird',kind:'joker',k:'skips',n:5,text:'트레이너 5번 건너뛰기'},
  {id:'shuckle',kind:'joker',k:'vouchers',n:8,text:'도구 8개 사기'},
  {id:'unown',kind:'joker',k:'seen',n:60,text:'동료 60종 만나기'},
  {id:'pichu',kind:'joker',k:'ev_raichu',n:1,text:'피카츄를 라이츄로 진화시키기'},
  // 전설 (실력 조건)
  {id:'hooh',kind:'joker',k:'mx_stake',n:4,text:'도전 4단계 클리어'},
  {id:'celebi',kind:'joker',k:'mx_evoRun',n:5,text:'한 판에 동료 5번 진화시키기'},
  {id:'lugia',kind:'joker',k:'mx_ante',n:13,text:'무한 모드에서 배지 12개 모으기'},
  {id:'mewtwo',kind:'joker',k:'mx_stake',n:6,text:'도전 6단계 클리어'},
  {id:'mew',kind:'joker',k:'bagwins',n:6,text:'가방 6종으로 클리어'},
  // 출발 가방
  {id:'blue',kind:'bag',k:'mx_ante',n:3,text:'배지 2개 모으기'},
  {id:'yellow',kind:'bag',k:'mx_ante',n:4,text:'배지 3개 모으기'},
  {id:'green',kind:'bag',k:'mx_ante',n:5,text:'배지 4개 모으기'},
  {id:'black',kind:'bag',k:'mx_ante',n:6,text:'배지 5개 모으기'},
  {id:'ball',kind:'bag',k:'seen',n:25,text:'동료 25종 만나기'},
  {id:'magic',kind:'bag',k:'tms',n:20,text:'기술머신 20개 쓰기'},
  {id:'nebula',kind:'bag',k:'berries',n:25,text:'열매 25개 쓰기'},
  {id:'ghost',kind:'bag',k:'stones',n:5,text:'신비한 돌 5개 쓰기'},
  {id:'abandon',kind:'bag',k:'wins',n:1,text:'한 번 클리어하기'},
  {id:'checker',kind:'bag',k:'p_flush',n:50,text:'플러시 50번 내기'},
  {id:'erratic',kind:'bag',k:'wins',n:2,text:'2번 클리어하기'},
  {id:'painted',kind:'bag',k:'win3jk',n:1,text:'동료 3마리 이하로 클리어'},
  {id:'plasma',kind:'bag',k:'mx_stake',n:5,text:'도전 5단계 클리어'},
  // 도구 업그레이드
  {id:'bike2',kind:'voucher',k:'rerolls',n:40,text:'새로고침 40번'},
  {id:'learn2',kind:'voucher',k:'buys',n:80,text:'상점에서 80번 사기'},
  {id:'coupon2',kind:'voucher',k:'buysJ',n:30,text:'동료 30마리 사기'},
  {id:'rod2',kind:'voucher',k:'scored',n:1500,text:'카드 1500장으로 점수 내기'},
  {id:'shoes2',kind:'voucher',k:'hands',n:400,text:'손패 400번 내기'},
  {id:'vac2',kind:'voucher',k:'disc',n:200,text:'버리기 200번'},
  {id:'piggy2',kind:'voucher',k:'mx_money',n:75,text:'한 판에 💰75 모으기'},
  {id:'pc2',kind:'voucher',k:'tms',n:40,text:'기술머신 40개 쓰기'},
  {id:'shiny2',kind:'voucher',k:'buysEd',n:4,text:'반짝이 동료 4마리 사기'},
  {id:'scope2',kind:'voucher',k:'berries',n:60,text:'열매 60개 쓰기'},
  {id:'tmcase2',kind:'voucher',k:'pk_tm',n:12,text:'기술머신 팩 12개 열기'},
  {id:'pouch2',kind:'voucher',k:'pk_berry',n:12,text:'열매 팩 12개 열기'},
  {id:'rope2',kind:'voucher',k:'bossRR',n:6,text:'관장 6번 바꾸기'}];

/* 동료 칸에 보여 줄 쌓인 값 (없으면 +v) */
Object.assign(PK_JOKER.clefairy,{show:J=>'×'+(1+(J.v||0)/10).toFixed(1)});
Object.assign(PK_JOKER.teddiursa,{show:J=>'×'+(1+(J.v||0)/4)});
Object.assign(PK_JOKER.houndour,{show:J=>'×'+(1+(J.v||0)/4)});
Object.assign(PK_JOKER.jynx,{show:J=>'×'+(1+0.75*(J.v||0))});
Object.assign(PK_JOKER.mewtwo,{show:J=>'×'+(1+(J.v||0))});
Object.assign(PK_JOKER.chansey,{show:J=>((J.v||0)%6)+'/6'});
Object.assign(PK_JOKER.swinub,{show:J=>'+'+Math.max(0,100-(J.v||0))});
Object.assign(PK_JOKER.growlithe,{show:J=>'+'+Math.max(0,20-(J.v||0))});
Object.assign(PK_JOKER.shuckle,{show:J=>'손+'+Math.max(0,5-(J.v||0))});
/* ============================================================
   포커몬 엔진 — window.PK (화면 없음 · Node 시뮬레이터에서도 씀)
   한 판(run)은 JSON 으로 저장할 수 있게 순수 데이터만 담는다. 카드는 run.deck 에 있고, 손패·덱 더미는 카드 번호(u)로 가리킨다.
   카드: {u, r, s, e(강화), ed(반짝이), rb(리본), bc(영구 추가 칩)} · 동료: {u, id, v(쌓인 값), n(진화 카운트), ed}
   점수 순서 (발라트로와 같음): 족보 기본 칩·배수 → 점수 나는 카드 왼쪽부터 (카드 칩 → 강화·반짝이·리본 → 동료 '카드마다' 효과, 재발동)
     → 손에 남은 카드 효과(강철 등) → 동료 왼쪽부터 (효과 → 동료 반짝이) → 칩 × 배수
   ============================================================ */
(function(root){
'use strict';
const R=PK_RULES,HAND=PK_HAND,JK=PK_JOKER,ITEM=PK_ITEM,VC=PK_VOUCHER,TG=PK_TAG,BAG=PK_BAG;
let run=null;
function rnd(){run.rs=run.rs+0x6D2B79F5|0;let t=Math.imul(run.rs^run.rs>>>15,1|run.rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
const pick=a=>a[Math.floor(rnd()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const wpick=pairs=>{pairs=pairs.filter(p=>p[1]>0);let t=pairs.reduce((s,p)=>s+p[1],0),r=rnd()*t;for(const p of pairs){if((r-=p[1])<0)return p[0];}return pairs[pairs.length-1][0];};
/* 해금 기록: 한 판 동안 run.ctr 에 쌓고, 화면이 평생 기록(SAVE.pk.life)으로 옮긴다. mx_ 는 최고값 */
const ctr=(k,n)=>{const c=run.ctr||(run.ctr={});c[k]=(c[k]||0)+(n==null?1:n);};
const cmax=(k,v)=>{const c=run.ctr||(run.ctr={});if(!(c[k]>=v))c[k]=v;};
const meet=id=>{run.seen=run.seen||[];if(!run.seen.includes(id))run.seen.push(id);};
const hasJ=id=>run.jokers.some(J=>J.id===id);
const chOf=()=>run&&run.ch?PK_CHAL[run.ch]||null:null;
const each=(hook,...a)=>run.jokers.slice().forEach(J=>{const d=JK[J.id];if(d[hook])d[hook](J,...a);});

/* ---------- 한 판 시작 ---------- */
function newRun(opt){opt=opt||{};const seed=(opt.seed>>>0)||1;
  run={v:2,seed,rs:seed,uid:0,ante:1,blind:0,money:R.startMoney,deck:[],levels:{},plays:{},jokers:[],cons:[],
    phase:'select',rd:null,shop:null,pack:null,cash:null,boss:null,usedBoss:[],won:false,over:false,
    ch:PK_CHAL[opt.ch]?opt.ch:null,bag:PK_CHAL[opt.ch]?'red':BAG[opt.bag]?opt.bag:'red',stake:PK_CHAL[opt.ch]?1:Math.max(1,Math.min(8,opt.stake||1)),locked:(opt.locked||[]).slice(),
    vouchers:[],tags:[],skipTags:[],vch:null,skips:0,invest:0,dbl:0,hmod:0,anteUsed:[],bossRR:0,lastItem:null,pq:[],nojk:0,ctr:{},seen:[],
    stats:{hands:0,best:0,bestHand:'',rounds:0,berries:0,tms:0,stones:0,sold:0,evolved:0,maxMoney:0}};
  for(const s of PK_SUIT_KEYS)for(let r=2;r<=14;r++)run.deck.push({u:++run.uid,r,s});
  const B=BAG[run.bag],C=chOf();if(B.deck)run.deck=B.deck(run.deck,rnd);if(C&&C.deck)run.deck=C.deck(run.deck,rnd);
  PK_HANDS.forEach(h=>{run.levels[h.id]=1;run.plays[h.id]=0;});
  if(B.start)B.start(run,{addJoker,randJoker});if(C&&C.start)C.start(run,{addJoker,randJoker});
  newAnte();return run;}
// 예전 저장(1단계)에 없는 칸 채우기
function migrate(r){const d={bag:'red',stake:1,locked:[],vouchers:[],tags:[],skipTags:[],vch:null,skips:0,invest:0,dbl:0,hmod:0,anteUsed:[],bossRR:0,lastItem:null,pq:[],nojk:0,ctr:{},seen:[]};
  for(const k in d)if(r[k]===undefined)r[k]=JSON.parse(JSON.stringify(d[k]));r.stats.stones=r.stats.stones||0;
  r.jokers.forEach(J=>{if(J.id==='magikarp'&&J.v&&!J.n){J.n=J.v;J.v=0;}});
  if(!r.skipTags.length){const sv=run;run=r;r.skipTags=[randTag(),randTag()];if(!r.vch)r.vch=randVoucher();run=sv;}
  r.v=2;return r;}
function newAnte(){pickBoss();run.skipTags=[randTag(),randTag()];run.vch=randVoucher();run.anteUsed=[];run.bossRR=0;}
function pickBoss(excl){if(run.ante%8===0){let p=PK_FINALS.filter(b=>b.id!==excl);run.boss=pick(p.length?p:PK_FINALS).id;return;}
  let pool=PK_BOSSES.filter(b=>(b.min||1)<=run.ante&&!run.usedBoss.includes(b.id)&&b.id!==excl);if(!pool.length){run.usedBoss=[];pool=PK_BOSSES.filter(b=>(b.min||1)<=run.ante&&b.id!==excl);}
  run.boss=pick(pool).id;run.usedBoss.push(run.boss);}
const bossDef=id=>PK_BOSSES.find(b=>b.id===id)||PK_FINALS.find(b=>b.id===id);
const curBoss=()=>run.blind===2?bossDef(run.boss):null;
function flags(){const f={};run.jokers.forEach(J=>{const d=JK[J.id];if(d.flag)f[d.flag]=1;});PK_CTX.face=!!f.face;return f;}
const noBoss=()=>run.jokers.some(J=>JK[J.id].flag==='noboss');
// 지금 실제로 작동하는 관장 능력 (루기아가 있으면 없음)
function bossFx(){const b=curBoss();if(!b||noBoss())return null;return b;}
const baseOf=a=>a<=8?R.base[a-1]:R.endless(a);
function targetOf(blind){const b=baseOf(run.ante),t=mods().tmul*(blind===2&&run.stake>=8?PK_TUNING.stake.boss8:1);if(blind<2)return Math.round(b*R.blindMult[blind]*t);
  const d=bossDef(run.boss);return Math.round(b*(!noBoss()&&d&&d.mult||2)*t);}
const rewardOf=i=>run.stake>=2&&i===0?0:R.reward[i];
const blindInfo=i=>{const boss=i===2?bossDef(run.boss):null;return{i,name:boss?boss.name:i?PK_BIG.name:PK_SMALL.name,img:boss?boss.img:i?PK_BIG.img:PK_SMALL.img,
  target:targetOf(i),reward:rewardOf(i),boss,off:!!(boss&&noBoss()),tag:i<2?run.skipTags[i]:null,state:i<run.blind?'done':i===run.blind?'now':'later'};};

/* ---------- 규칙 숫자 (가방 · 도전 단계 · 도구 · 동료) ---------- */
function mods(){const m={hands:R.hands,disc:R.discards,hand:R.handSize,js:R.jokerSlots,cs:R.consSlots,imax:R.interestMax,irate:1,reroll:R.reroll,shop:2,discount:0,priceAdd:0,
    edRate:1,tmW:4,berryW:4,stoneW:0,debt:0,tmul:1,noInt:0,green:0,plasma:0,scope:0,obs:0,bossRR:0};
  const B=BAG[run.bag];if(B&&B.mods)B.mods(m);
  const st=run.stake||1;m.tmul*=pkStakeMul(st,run.ante);if(st>=4)m.disc--;if(st>=7){m.priceAdd++;m.imax-=2;}
  const C=chOf();if(C&&C.mods)C.mods(m);
  (run.vouchers||[]).forEach(id=>{const v=VC[id];if(v&&v.mods)v.mods(m);});
  run.jokers.forEach(J=>{const d=JK[J.id];if(d.mods)d.mods(m,J);if(J.ed==='gold')m.js++;});
  m.hand-=run.hmod||0;m.hands=Math.max(1,m.hands);m.disc=Math.max(0,m.disc);m.hand=Math.max(1,m.hand);m.reroll=Math.max(0,m.reroll);m.imax=Math.max(0,m.imax);m.cs=Math.max(0,m.cs);
  return m;}
function price(base){if(!base)return 0;const m=mods();return Math.max(1,Math.round((base+m.priceAdd)*(1-m.discount)));}
const canPay=c=>run.money-c>=-mods().debt;

/* ---------- 카드 ---------- */
const card=u=>run.deck.find(c=>c.u===u);
const cardsOf=us=>us.map(card).filter(Boolean);
function debuffed(c){const C=chOf();if(C&&C.debuff&&c.r>0&&c.e!=='stone'&&C.debuff(c))return true;const b=bossFx();if(!b)return false;
  if(b.verdant&&run.rd&&!run.rd.vsold)return true;
  if(b.pillar&&run.anteUsed.includes(c.u))return true;
  if(c.e==='stone'||!b.debuff)return false;flags();
  if(b.debuff.s&&(c.s===b.debuff.s||c.e==='wild'))return true;if(b.debuff.face&&pkFace(c))return true;return false;}
function draw(n){const rd=run.rd,b=bossFx();flags();let k=0;const lim=n==null?99:n;
  while(rd.hand.length<rd.handSize&&rd.draw.length&&k<lim){const u=rd.draw.shift();rd.hand.push(u);k++;const c=card(u);
    if(b&&((b.flip&&rnd()<1/7)||(b.mark&&c&&pkFace(c))||(b.fish&&rd.fishOn)||(b.house&&rd.first)))rd.down.push(u);}}
function destroyCard(u){run.deck=run.deck.filter(c=>c.u!==u);if(run.rd){run.rd.hand=run.rd.hand.filter(x=>x!==u);run.rd.draw=run.rd.draw.filter(x=>x!==u);run.rd.down=run.rd.down.filter(x=>x!==u);}
  if(run.pack&&run.pack.hand)run.pack.hand=run.pack.hand.filter(x=>x!==u);ctr('destroyed');}
function addCard(c,toHand){const n=Object.assign({},c,{u:++run.uid});run.deck.push(n);if(toHand&&run.rd&&run.phase==='play')run.rd.hand.push(n.u);
  else if(toHand&&run.pack&&run.pack.hand)run.pack.hand.push(n.u);return n;}
function handOf(){return run.phase==='play'&&run.rd?run.rd.hand:run.pack&&run.pack.hand?run.pack.hand:[];}

/* ---------- 족보 판정 ----------
   바위 카드는 판정에서 빠지고 항상 점수를 낸다. 와일드는 모든 타입.
   fl.four = 4장으로 플러시·스트레이트 · fl.short = 스트레이트 1칸 건너뛰기 · fl.splash = 낸 카드 모두 점수 */
function evalHand(cs,fl){fl=fl||{};const has=new Set();if(!cs.length)return{id:null,scoring:[],has};
  const nc=cs.filter(c=>c.e!=='stone'),n=nc.length;
  if(!n){has.add('hc');return{id:'hc',scoring:cs.slice(),has};}
  const need=fl.four?4:5;
  const byR={};nc.forEach(c=>(byR[c.r]=byR[c.r]||[]).push(c));const groups=Object.values(byR).sort((a,b)=>b.length-a.length||b[0].r-a[0].r);
  const cnt=groups.map(g=>g.length);
  let fcards=null;if(n>=need)for(const s of PK_SUIT_KEYS){const f=nc.filter(c=>c.s===s||c.e==='wild');if(f.length>=need&&(!fcards||f.length>fcards.length))fcards=f;}
  let scards=null;if(n>=need){const vals=new Set(nc.map(c=>c.r));if(vals.has(14))vals.add(1);const so=[...vals].sort((a,b)=>a-b);let best=null;
    for(let i=0;i<so.length;i++){const ch=[so[i]];for(let j=i+1;j<so.length;j++){const d=so[j]-ch[ch.length-1];if(d===1||(fl.short&&d===2))ch.push(so[j]);else break;}if(ch.length>=need&&(!best||ch.length>best.length))best=ch;}
    if(best){const want=new Set(best.map(v=>v===1?14:v));scards=nc.filter(c=>want.has(c.r));}}
  const straight=!!scards,flush=!!fcards,allSame=n===5&&fcards&&fcards.length===5;
  if(cnt[0]>=2)has.add('pair');if(cnt[0]>=3)has.add('three');if(cnt[0]>=4)has.add('four');if(cnt[0]>=2&&cnt[1]>=2||cnt[0]>=4)has.add('two');
  if(straight)has.add('straight');if(flush)has.add('flush');
  let id;
  if(cnt[0]>=5)id=allSame?'ffive':'five';
  else if(cnt[0]===3&&cnt[1]>=2)id=allSame?'fhouse':'full';
  else if(straight&&flush)id='sflush';
  else if(cnt[0]===4)id='four';
  else if(flush)id='flush';else if(straight)id='straight';
  else if(cnt[0]===3)id='three';else if(cnt[0]===2&&cnt[1]===2)id='two';else if(cnt[0]===2)id='pair';else id='hc';
  if(id==='full'||id==='fhouse')has.add('full');if(id==='sflush'){has.add('straight');has.add('flush');}
  let sc;
  if(['ffive','five','fhouse','full'].includes(id))sc=nc;
  else if(id==='sflush'||id==='flush'||id==='straight')sc=[...(id!=='straight'?fcards:[]),...(id!=='flush'?scards:[])];
  else if(id==='hc')sc=[nc.reduce((a,c)=>c.r>a.r?c:a,nc[0])];
  else sc=groups.filter(g=>g.length>=2).slice(0,id==='two'?2:1).flat();
  const keep=new Set(sc.map(c=>c.u));
  has.add(id);return{id,scoring:cs.filter(c=>fl.splash||keep.has(c.u)||c.e==='stone'),has};}
const handChips=(id,lv)=>{const h=HAND[id];return{chips:h.chips+(lv-1)*h.lc,mult:h.mult+(lv-1)*h.lm};};

/* ---------- 동료 효과 ---------- */
// i번 칸이 실제로 쓰는 능력 (메타몽은 오른쪽, 야도킹은 맨 왼쪽을 따라 함)
function effOf(js,i,depth){depth=depth||0;const J=js[i];if(!J)return null;const d=JK[J.id];
  if(d.copy){if(depth>5)return null;if(d.copy==='left')return i===0?null:effOf(js,0,depth+1);return effOf(js,i+1,depth+1);}return{d,J};}
function sellOf(J){if(J.sell!=null)return J.sell;const d=JK[J.id];return Math.max(1,Math.floor((d.cost+(J.ed?PK_ED[J.ed].cost:0))/2));}
const viewOf=c=>c.e==='stone'?Object.assign({},c,{r:0,s:''}):c;

/* 점수 계산. dry=true 이면 아무것도 바꾸지 않는다 (미리보기 · AI). 무작위 효과(행운 등)는 dry 에선 안 터진다 */
function scorePlay(uids,dry){const rd=run.rd,fl=flags(),m=mods(),played=cardsOf(uids),held=cardsOf(rd.hand.filter(u=>!uids.includes(u)));
  const ev=evalHand(played,fl);const boss=bossFx();const steps=[];
  let lv=run.levels[ev.id];if(dry&&boss&&boss.arm&&lv>1)lv--; // 비주기: 실제로 낼 땐 play()가 먼저 레벨을 내림
  let {chips,mult}=handChips(ev.id,lv);if(boss&&boss.flint){chips=Math.ceil(chips/2);mult=Math.max(1,Math.ceil(mult/2));}
  steps.push({k:'hand',id:ev.id,lv,chips,mult});
  if(boss&&boss.eye&&rd.types.includes(ev.id)){steps.push({k:'block',text:'그린: 이번 라운드에 이미 낸 족보예요'});return{id:ev.id,total:0,chips:0,mult:0,steps,ev,lv,blocked:1,money:0,lucky:[],x:null,sleep:-1};}
  {const C=chOf();if(C&&C.ban&&C.ban.includes(ev.id)){steps.push({k:'block',text:`${C.name}: ${HAND[ev.id].name}는 점수가 없어요`});return{id:ev.id,total:0,chips:0,mult:0,steps,ev,lv,blocked:1,money:0,lucky:[],x:null,sleep:-1};}}
  const js=dry?run.jokers.map(J=>Object.assign({},J)):run.jokers;
  const sleep=rd.sleepIdx!=null?rd.sleepIdx:-1;
  const scV=ev.scoring.map(viewOf);
  const firstFace=(scV.find(c=>pkFace(c)&&!debuffed(c))||{}).u;
  const x={type:ev.id,has:ev.has,played:played.map(viewOf),scoring:scV,held:held.map(viewOf),run,handsLeft:rd.hands,discLeft:rd.disc,last:rd.hands===1,deckLeft:rd.draw.length,
    repeat:rd.types.includes(ev.id),firstFace,dry:!!dry,rnd:dry?()=>0.99:rnd,m,times:(run.plays[ev.id]||0)+1,first:!rd.played};
  js.forEach((J,i)=>{if(i===sleep)return;const d=JK[J.id];if(d.before)d.before(x,J);});
  const effs=js.map((J,i)=>i===sleep?null:effOf(js,i));
  let money=0;const lucky=[];
  const apply=(r,step)=>{if(!r)return;let any=0;if(r.chips){chips+=r.chips;step.chips=r.chips;any=1;}if(r.mult){mult+=r.mult;step.mult=r.mult;any=1;}
    if(r.x&&r.x!==1){mult*=r.x;step.x=r.x;any=1;}if(r.money&&!dry){money+=r.money;step.money=r.money;any=1;}if(any)steps.push(step);};
  ev.scoring.forEach((c,ci)=>{const v=scV[ci];if(debuffed(c)){steps.push({k:'debuff',u:c.u});return;}
    let reps=1+(c.rb==='red'?1:0);effs.forEach(e=>{if(e&&e.d.retrig)reps+=e.d.retrig(v,x,e.J)||0;});
    for(let k=0;k<reps;k++){const cc=c.e==='stone'?50:pkRankChips(c.r)+(c.e==='bonus'?30:0)+(c.bc||0);chips+=cc;steps.push({k:'card',u:c.u,chips:cc,re:k>0?1:0});
      if(c.e==='mult')apply({mult:4},{k:'cfx',u:c.u});
      if(c.e==='glass')apply({x:2},{k:'cfx',u:c.u});
      if(c.e==='lucky'&&!dry){if(rnd()<1/5){apply({mult:20},{k:'cfx',u:c.u,lucky:1});lucky.push(c.u);}if(rnd()<1/15)apply({money:20},{k:'cfx',u:c.u,lucky:1});}
      if(c.ed==='holo')apply({chips:50},{k:'cfx',u:c.u});if(c.ed==='anim')apply({mult:10},{k:'cfx',u:c.u});if(c.ed==='rainbow')apply({x:1.5},{k:'cfx',u:c.u});
      if(c.rb==='gold')apply({money:3},{k:'cfx',u:c.u});
      effs.forEach((e,j)=>{if(e&&e.d.card)apply(e.d.card(v,x,e.J),{k:'jcard',j,u:c.u});});}});
  held.forEach(c=>{if(debuffed(c))return;const v=viewOf(c),reps=1+(c.rb==='red'?1:0);
    for(let k=0;k<reps;k++){if(c.e==='steel')apply({x:1.5},{k:'hfx',u:c.u});effs.forEach((e,j)=>{if(e&&e.d.held)apply(e.d.held(v,x,e.J),{k:'jheld',j,u:c.u});});}});
  effs.forEach((e,j)=>{if(!e)return;if(e.d.main)apply(e.d.main(x,e.J),{k:'joker',j});const J=js[j];
    if(J.ed==='holo')apply({chips:50},{k:'jed',j});if(J.ed==='anim')apply({mult:10},{k:'jed',j});if(J.ed==='rainbow')apply({x:1.5},{k:'jed',j});});
  if(m.obs)run.cons.forEach(id=>{const t=ITEM[id];if(t&&t.kind==='berry'&&t.hand===ev.id)apply({x:1.5},{k:'obs'});});
  if(m.plasma){const a=(chips+mult)/2;chips=a;mult=a;steps.push({k:'plasma',chips:a,mult:a});}
  const total=Math.floor(chips*mult);return{id:ev.id,total,chips,mult,steps,ev,lv,sleep,money,lucky,x};}

/* 미리보기: 족보 이름과 기본 칩×배수만 (동료 효과는 돌아가는 걸 보게) */
function preview(uids){const ev=evalHand(cardsOf(uids),flags());if(!ev.id)return null;let lv=run.levels[ev.id];const b=bossFx();if(b&&b.arm&&lv>1)lv--;
  const hc=handChips(ev.id,lv);if(b&&b.flint){hc.chips=Math.ceil(hc.chips/2);hc.mult=Math.max(1,Math.ceil(hc.mult/2));}
  return{id:ev.id,name:HAND[ev.id].name,lv,chips:hc.chips,mult:hc.mult,scoring:ev.scoring.map(c=>c.u),blocked:b&&b.eye&&run.rd.types.includes(ev.id)};}

/* ---------- 라운드 ---------- */
function startBlind(){if(run.phase!=='select')return false;const b=bossFx(),m=mods();
  const rd=run.rd={target:targetOf(run.blind),score:0,hands:b&&b.needle?1:m.hands,disc:b&&b.nodisc?0:m.disc,handSize:m.hand-(b&&b.manacle?1:0),
    draw:shuffle(run.deck.map(c=>c.u)),hand:[],down:[],types:[],sleepIdx:null,played:0,discUsed:0,first:1,log:[]};
  run.tags=run.tags.filter(t=>{if(TG[t]&&TG[t].round==='juggle'){rd.handSize+=3;return false;}return true;});
  rd.vsold=!run.jokers.length;
  if(b&&b.ox){let best=null;for(const h of PK_HANDS)if(run.plays[h.id]>0&&(!best||run.plays[h.id]>run.plays[best]))best=h.id;rd.ox=best;}
  run.phase='play';
  run.jokers.slice().forEach(J=>{const d=JK[J.id];if(!d.blind)return;const r=d.blind(run,J,rnd);if(!r)return;
    if(r.joker)for(let k=0;k<(r.n||1);k++)addJoker(randJoker(r.joker));
    if(r.tm&&run.cons.length<mods().cs)run.cons.push(randTM());
    if(r.stoneCard){const c=addCard({r:2+Math.floor(rnd()*13),s:pick(PK_SUIT_KEYS),e:'stone'});rd.draw.splice(Math.floor(rnd()*(rd.draw.length+1)),0,c.u);}});
  rd.hands0=rd.hands;rd.disc0=rd.disc;
  draw();rd.first=0;return true;}
// 기록: 라운드마다 낸 족보·점수·버린 카드 (화면의 📜, 최근 3라운드는 run.plog에 저장)
const cardTxt=c=>(PK_SUITS[c.s]?PK_SUITS[c.s].icon:'')+({11:'J',12:'Q',13:'K',14:'A'}[c.r]||c.r);
function pkLog(t){const rd=run.rd;if(!rd)return;(rd.log=rd.log||[]).push(t);if(rd.log.length>120)rd.log.shift();}
function canPlay(uids){const rd=run.rd;if(run.phase!=='play'||!uids.length||uids.length>R.maxPlay)return false;if(!uids.every(u=>rd.hand.includes(u)))return false;
  const b=bossFx();if(b&&b.must5&&uids.length<Math.min(5,rd.hand.length))return false;return true;}
function play(uids){if(!canPlay(uids))return null;const rd=run.rd,b=bossFx();
  if(((b&&b.amber)||(chOf()&&chOf().amber))&&run.jokers.length>1)shuffle(run.jokers);
  rd.sleepIdx=b&&b.sleep&&run.jokers.length?Math.floor(rnd()*run.jokers.length):null;
  const id0=evalHand(cardsOf(uids),flags()).id;if(b&&b.arm&&run.levels[id0]>1)run.levels[id0]--;
  const res=scorePlay(uids,false);
  rd.score+=res.total;rd.types.push(res.id);
  pkLog(`${HAND[res.id].name} Lv${res.lv||1} · ${cardsOf(uids).map(cardTxt).join(' ')}`);pkLog(res.blocked?'   · 점수 없음':`   · 칩 ${res.chips} × 배수 ${res.mult} = ${res.total}점 (합계 ${rd.score}/${rd.target})`);
  (run.hist=run.hist||[]).push({p:cardsOf(uids).map(c=>({r:c.r,s:c.s,e:c.e,ed:c.ed,rb:c.rb,bc:c.bc})),h:cardsOf(rd.hand.filter(u=>!uids.includes(u))).map(c=>({r:c.r,s:c.s,e:c.e,ed:c.ed,rb:c.rb})),last:rd.hands===1,d:rd.disc});
  if(run.hist.length>10)run.hist.shift();
  run.plays[res.id]=(run.plays[res.id]||0)+1;run.stats.hands++;ctr('hands');ctr('p_'+res.id);
  if(!res.blocked){const sc=res.ev.scoring.filter(c=>!debuffed(c));ctr('scored',sc.length);ctr('faces',sc.filter(c=>pkFace(viewOf(c))).length);}
  if(res.total>run.stats.best){run.stats.best=res.total;run.stats.bestHand=res.id;}cmax('mx_best',res.total);
  if(res.money)run.money+=res.money;
  res.lucky.forEach(()=>{ctr('lucky');each('onLucky');});
  // 낸 뒤: 진화 카운트 · 효과
  res.lv_up=[];res.gone=[];
  if(res.x)run.jokers.slice().forEach((J,i)=>{if(i===res.sleep)return;const d=JK[J.id];
    if(d.tick)J.n=(J.n||0)+(d.tick(res.x,J)||0);
    if(!d.after)return;const r=d.after(res.x,J);if(!r)return;
    if(r.money){run.money+=r.money;res.money=(res.money||0)+r.money;}
    if(r.lvup){run.levels[r.lvup]++;res.lv_up.push(r.lvup);}
    if(r.gone){run.jokers=run.jokers.filter(x=>x!==J);res.gone.push(J.id);}
    if(r.dna){const c=card(r.dna);if(c){const n=addCard(c);rd.hand.push(n.u);res.dna=n.u;}}
    if(r.hiker)res.ev.scoring.forEach(c=>{c.bc=(c.bc||0)+r.hiker;});
    if(r.midas)cardsOf(uids).forEach(c=>{if(pkFace(viewOf(c))){c.e='gold';ctr('enh_gold');}});});
  // 유리 카드 깨짐
  res.broke=[];res.ev.scoring.forEach(c=>{if(c.e==='glass'&&!debuffed(c)&&rnd()<1/4){res.broke.push(c.u);destroyCard(c.u);ctr('glass');each('onGlass');}});
  if(b&&b.tooth){run.money-=uids.length;res.tooth=uids.length;}
  if(b&&b.ox&&rd.ox&&res.id===rd.ox){res.ox=run.money;run.money=Math.min(0,run.money);}
  uids.forEach(u=>{if(!run.anteUsed.includes(u))run.anteUsed.push(u);});
  rd.played++;
  rd.hand=rd.hand.filter(u=>!uids.includes(u));rd.down=rd.down.filter(u=>rd.hand.includes(u));rd.hands--;
  res.hooked=[];if(b&&b.hook){for(let k=0;k<2&&rd.hand.length;k++){const u=rd.hand.splice(Math.floor(rnd()*rd.hand.length),1)[0];res.hooked.push(u);}}
  if(rd.score>=rd.target){winRound();res.win=1;}
  else{rd.fishOn=1;draw(b&&b.serpent?3:null);rd.fishOn=0;
    if(rd.hands<=0){const mw=run.jokers.find(J=>J.id==='marowak');
      if(mw&&rd.score>=rd.target*0.25){run.jokers=run.jokers.filter(J=>J!==mw);res.saved=1;winRound(true);res.win=1;}
      else{logRound(1);run.phase='over';run.over=true;res.lose=1;}}}
  rd.sleepIdx=res.sleep>=0?res.sleep:null;return res;}
function discard(uids){const rd=run.rd;if(run.phase!=='play'||!rd.disc||!uids.length||uids.length>R.maxPlay||!uids.every(u=>rd.hand.includes(u)))return false;
  const cs=cardsOf(uids),first=!rd.discUsed,b=bossFx(),out={ok:1};
  pkLog(`버림 · ${cs.map(cardTxt).join(' ')}`);
  run.jokers.slice().forEach(J=>{const d=JK[J.id];if(d.discard)d.discard({first,run},J,cs);});
  if(first&&hasJ('magmar')){const id=evalHand(cs,flags()).id;if(id){run.levels[id]++;out.lvup=id;}}
  cs.filter(c=>c.rb==='purple').forEach(()=>{if(run.cons.length<mods().cs){run.cons.push(randTM());out.tm=1;}});
  ctr('disc');ctr('discCards',cs.length);rd.discUsed++;
  rd.hand=rd.hand.filter(u=>!uids.includes(u));rd.down=rd.down.filter(u=>rd.hand.includes(u));rd.disc--;draw(b&&b.serpent?3:null);return out;}
function logRound(lose){const rd=run.rd;(run.plog=run.plog||[]).push({t:`배지 ${run.ante} · ${['작은','큰','보스'][run.blind]||''} 라운드 · ${lose?'짐':'이김'}`,l:[...(rd.log||[]),`결과: ${rd.score}/${rd.target}점`]});run.plog=run.plog.slice(-3);(run.rlog=run.rlog||[]).push({a:run.ante,b:run.blind,boss:run.blind===2?run.boss:'',t:rd.target,s:rd.score,h:(rd.hands0||R.hands)-rd.hands,d:(rd.disc0!=null?rd.disc0:R.discards)-rd.disc,ty:rd.types.slice(),m:run.money,j:run.jokers.map(J=>J.id),lose:lose?1:0});}
function winRound(saved){const rd=run.rd,m=mods();logRound(0);run.stats.rounds++;const lines=[];
  if(saved)lines.push({t:'텅구리가 구해 줬어요! (텅구리는 떠났어요)',m:0});
  lines.push({t:`${blindInfo(run.blind).name} 이김`,m:rewardOf(run.blind)});
  if(rd.hands>0)lines.push({t:`남은 내기 ${rd.hands}번`,m:rd.hands*(m.green?2:1)});
  if(m.green&&rd.disc>0)lines.push({t:`남은 버리기 ${rd.disc}번`,m:rd.disc});
  const held=cardsOf(rd.hand);let g=0;held.forEach(c=>{if(c.e==='gold'&&!debuffed(c))g+=3*(c.rb==='red'?2:1);});if(g)lines.push({t:'🪙 황금 카드',m:g});
  const last=rd.types[rd.types.length-1],blue=[];held.filter(c=>c.rb==='blue').forEach(()=>{const bb=PK_BERRIES.find(x=>x.hand===last);if(bb&&run.cons.length<m.cs){run.cons.push(bb.id);blue.push(bb.id);}});
  if(run.blind===2&&run.invest){lines.push({t:'📈 투자 쿠폰',m:25*run.invest});run.invest=0;}
  if(run.blind===2){ctr('bosses');if(!rd.discUsed)ctr('nodiscBoss');if(!run.jokers.length){run.nojk++;cmax('mx_nojk',run.nojk);}}
  cmax('mx_uncom',run.jokers.filter(J=>JK[J.id].r==='U').length);
  const evo=[],gone=[];run.jokers.slice().forEach(J=>{const d=JK[J.id];
    if(d.rtick)J.n=(J.n||0)+(d.rtick(run,J)||0);
    if(d.end){const r=d.end(run,J,rnd);if(r){if(r.money)lines.push({t:d.name,m:r.money,j:J.u});if(r.gone){gone.push(J.id);run.jokers=run.jokers.filter(x=>x!==J);return;}}}
    if(d.evo){const have=d.evo.on==='v'?(J.v||0):(J.n||0);if(have>=d.evo.goal){const to=typeof d.evo.to==='function'?d.evo.to(J):d.evo.to;
      evo.push({from:J.id,to,u:J.u});J.id=to;J.n=0;if(!d.evo.keepV)J.v=0;J.sell=null;delete J.t;run.stats.evolved++;ctr('evo');cmax('mx_evoRun',run.stats.evolved);ctr('ev_'+to);meet(to);}}});
  if(!m.noInt){const it=Math.min(m.imax,Math.floor(Math.max(0,run.money)/R.interestPer))*m.irate;if(it>0)lines.push({t:`이자 (💰${R.interestPer}마다 ${m.irate})`,m:it});}
  run.cash={lines,total:lines.reduce((s,l)=>s+l.m,0),evo,gone,blue};run.phase='cash';}
function cashOut(){if(run.phase!=='cash')return false;run.money+=run.cash.total;run.stats.maxMoney=Math.max(run.stats.maxMoney,run.money);cmax('mx_money',run.money);
  const wasBoss=run.blind===2,wasFinal=wasBoss&&run.ante===8;run.cash=null;
  if(wasBoss){run.ante++;run.blind=0;newAnte();}else run.blind++;
  cmax('mx_ante',run.ante);
  if(wasFinal&&!run.won){run.won=true;if(run.ch){ctr('chwins');ctr('ch_'+run.ch);}else{ctr('wins');cmax('mx_stake',run.stake);if(run.jokers.length<=3)ctr('win3jk');}}
  run.rd=null;openShop();return true;}

/* ---------- 건너뛰기 · 보너스 쿠폰 ---------- */
function randTag(){const pool=PK_TAGS.filter(t=>(t.min||1)<=run.ante);return pick(pool).id;}
function skipBlind(){if(run.phase!=='select'||run.blind>=2)return false;const tag=run.skipTags[run.blind];run.skips++;ctr('skips');run.blind++;return giveTag(tag);}
function giveTag(id){const T=TG[id];const n=id==='t_double'?1:1+(run.dbl||0);if(id!=='t_double')run.dbl=0;const out={tag:id,n,got:[]};ctr('tags',n);
  for(let k=0;k<n;k++){
    if(T.now==='money'){const g=Math.min(40,Math.max(0,run.money));run.money+=g;out.got.push('💰'+g);}
    else if(T.now==='speed'){run.money+=5*run.skips;out.got.push('💰'+5*run.skips);}
    else if(T.now==='invest')run.invest++;
    else if(T.now==='boss'){pickBoss(run.boss);out.boss=run.boss;}
    else if(T.now==='double')run.dbl=(run.dbl||0)+1;
    else if(T.pack)run.pq.push({pk:T.pack==='joker'&&chOf()&&chOf().noJk?'berry':T.pack,sz:T.pack==='stone'?'n':'m'});
    else run.tags.push(id);}
  if(run.pq.length&&run.phase==='select'){const q=run.pq.shift();openPack(q.pk,q.sz,'select');out.pack=1;}
  return out;}
function rerollBoss(){const m=mods();if(run.phase!=='select'&&run.phase!=='shop')return false;
  if((run.bossRR||0)>=m.bossRR||!canPay(10))return false;run.money-=10;run.bossRR++;ctr('bossRR');pickBoss(run.boss);return true;}

/* ---------- 상점 ---------- */
function randJoker(rarity){const own=new Set(run.jokers.map(J=>J.id)),lk=new Set(run.locked||[]);
  const ok=j=>!j.evoOnly&&!j.legend&&!lk.has(j.id)&&(!rarity||j.r===rarity);
  let pool=PK_JOKERS.filter(j=>ok(j)&&!own.has(j.id));if(!pool.length)pool=PK_JOKERS.filter(ok);if(!pool.length)pool=PK_JOKERS.filter(j=>!j.evoOnly&&!j.legend);return pick(pool).id;}
function randLegend(){const lk=new Set(run.locked||[]),L=PK_JOKERS.filter(j=>j.legend&&!lk.has(j.id)),p=L.filter(j=>!hasJ(j.id));if(!L.length)return randJoker('R');return pick(p.length?p:L).id;}
const randRarity=()=>wpick([['C',70],['U',25],['R',5]]);
function randBerry(){const pool=PK_BERRIES.filter(b=>!b.secret||run.plays[b.hand]>0);return pick(pool).id;}
const randTM=()=>pick(PK_TMS).id;
const randStone=()=>rnd()<0.03&&!(chOf()&&chOf().noJk)?'sp_wing':pick(PK_STONES.filter(s=>!s.rare)).id;
function randVoucher(excl){const own=new Set(run.vouchers||[]),lk=new Set(run.locked||[]),ex=new Set(excl||[]);
  const pool=PK_VOUCHERS.filter(v=>!own.has(v.id)&&!lk.has(v.id)&&!ex.has(v.id)&&(!v.up||own.has(v.up)));return pool.length?pick(pool).id:null;}
function rollEd(){const r=rnd(),k=mods().edRate;if(r<0.003*k)return 'gold';if(r<0.006*k)return 'rainbow';if(r<0.02*k)return 'anim';if(r<0.04*k)return 'holo';return null;}
const rollEternal=()=>run.stake>=PK_TUNING.stake.eternalAt&&rnd()<PK_TUNING.stake.eternalP?1:0;
function jokerItem(rar,ed){const id=randJoker(rar);meet(id);const e=ed===undefined?rollEd():ed;const it={kind:'joker',id,ed:e||null,base:JK[id].cost+(e?PK_ED[e].cost:0)};if(rollEternal())it.eternal=1;return it;}
function shopCard(){const m=mods();const k=wpick([['joker',chOf()&&chOf().noJk?0:20],['berry',m.berryW],['tm',m.tmW],['stone',m.stoneW]]);
  if(k==='joker')return jokerItem(randRarity());if(k==='berry')return{kind:'berry',id:randBerry(),base:3};if(k==='tm')return{kind:'tm',id:randTM(),base:3};return{kind:'stone',id:randStone(),base:4};}
function packItem(){const pk=wpick([['berry',4],['tm',4],['joker',chOf()&&chOf().noJk?0:1.2],['card',4],['stone',0.6]]),sz=wpick([['n',6],['j',3],['m',1]]);return{kind:'pack',pk,sz,base:PK_PSIZE[sz].cost};}
function refreshCosts(){const S=run.shop;if(!S)return;S.cards.forEach(c=>{if(c)c.cost=price(c.base);});S.packs.forEach(p=>{if(p)p.cost=price(p.base);});S.vcost=price(10);}
function openShop(){const m=mods();const S=run.shop={cards:[],packs:[packItem(),packItem()],reroll:m.reroll,vch:run.vch?[run.vch]:[],free:run.jokers.filter(J=>J.id==='aipom').length};
  for(let i=0;i<m.shop;i++)S.cards.push(shopCard());
  let freeAll=false;
  run.tags=run.tags.filter(t=>{const T=TG[t];if(!T)return false;
    if(T.shop&&chOf()&&chOf().noJk)return false;
    if(T.shop){S.cards.unshift(Object.assign(jokerItem(T.shop,T.ed||null),{base:0,gift:1}));return false;}
    if(T.fx==='d6'){S.reroll=0;return false;}if(T.fx==='free'){freeAll=true;return false;}
    if(T.fx==='vch'){const v=randVoucher(S.vch);if(v)S.vch.push(v);return false;}return true;});
  if(freeAll){S.cards.forEach(c=>c.base=0);S.packs.forEach(p=>p.base=0);}
  refreshCosts();run.phase='shop';}
function reroll(){const S=run.shop;if(run.phase!=='shop')return false;const free=S.free>0,cost=free?0:S.reroll;if(!canPay(cost))return false;
  if(free)S.free--;else{run.money-=cost;S.reroll++;}
  const m=mods();S.cards=[];for(let i=0;i<m.shop;i++)S.cards.push(shopCard());refreshCosts();ctr('rerolls');each('onReroll');return true;}
function addJoker(id,ed,eternal){const m=mods();if(chOf()&&chOf().noJk)return false;if(run.jokers.length>=m.js+(ed==='gold'?1:0))return false;const J={u:++run.uid,id,v:0,n:0,ed:ed||null};if(eternal)J.eternal=1;run.jokers.push(J);meet(id);return true;}
function buy(i){const S=run.shop,it=S&&S.cards[i];if(run.phase!=='shop'||!it||!canPay(it.cost))return false;
  if(it.kind==='joker'){if(!addJoker(it.id,it.ed,it.eternal))return false;ctr('buysJ');if(it.ed)ctr('buysEd');}else{if(run.cons.length>=mods().cs)return false;run.cons.push(it.id);}
  run.money-=it.cost;S.cards[i]=null;ctr('buys');return true;}
function buyVoucher(i){const S=run.shop,id=S&&S.vch[i];if(run.phase!=='shop'||!id)return false;const c=price(10);if(!canPay(c))return false;
  run.money-=c;run.vouchers.push(id);if(run.vch===id)run.vch=null;S.vch[i]=null;ctr('vouchers');
  if(id==='learn'||id==='learn2')S.cards.push(shopCard());refreshCosts();return true;}
function buyPack(i){const S=run.shop,p=S&&S.packs[i];if(run.phase!=='shop'||!p||!canPay(p.cost))return false;run.money-=p.cost;S.packs[i]=null;ctr('packs');ctr('pk_'+p.pk);openPack(p.pk,p.sz,'shop');return true;}
function randPlayCard(){const c={r:2+Math.floor(rnd()*13),s:pick(PK_SUIT_KEYS)};if(rnd()<0.4)c.e=pick(Object.keys(PK_ENH));
  const r=rnd();if(r<0.012)c.ed='rainbow';else if(r<0.04)c.ed='anim';else if(r<0.08)c.ed='holo';if(rnd()<0.2)c.rb=pick(Object.keys(PK_RIB));return c;}
function favHand(){const e=Object.entries(run.plays).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);return e.length?e[0][0]:null;}
function openPack(pk,sz,ret){const n=PK_PACKS[pk].n+PK_PSIZE[sz].add,opts=[],m=mods();
  for(let k=0;k<n;k++){let o,guard=0;
    do{if(pk==='berry')o=(k===0&&m.scope&&favHand())?PK_BERRIES.find(b=>b.hand===favHand()).id:randBerry();else if(pk==='tm')o=randTM();else if(pk==='stone')o=randStone();
      else if(pk==='joker'){const id=randJoker(randRarity());o={id,ed:rollEd()};if(rollEternal())o.eternal=1;}else o=randPlayCard();}
    while(guard++<20&&(typeof o==='string'?opts.includes(o):pk==='joker'&&opts.some(x=>x.id===o.id)));
    if(pk==='joker')meet(o.id);opts.push(o);}
  const needHand=pk==='tm'||pk==='stone';
  run.pack={pk,sz,opts,left:PK_PSIZE[sz].pick,picked:0,hand:needHand?(run.rd&&run.phase==='play'?run.rd.hand.slice():shuffle(run.deck.map(c=>c.u)).slice(0,mods().hand)):[],ret:ret||'shop'};
  run.phase='pack';}
function pickPack(i,uids){const P=run.pack;if(run.phase!=='pack'||!P)return false;const o=P.opts[i];if(o==null)return false;
  if(P.pk==='joker'){if(!addJoker(o.id,o.ed,o.eternal))return false;}
  else if(P.pk==='card'){addCard(o);ctr('added');}
  else if(P.pk==='berry'){useItem(o,[]);}
  else{const t=ITEM[o];uids=(uids||[]).filter(u=>P.hand.includes(u));if(uids.length<t.need[0]||uids.length>t.need[1])return false;if(!itemReady(t,uids))return false;useItem(o,uids);}
  P.opts[i]=null;P.left--;P.picked++;
  if(P.left<=0||P.opts.every(x=>x==null))closePack(false);return true;}
function closePack(skipped){const P=run.pack,ret=P?P.ret:'shop';if(skipped&&P&&!P.picked){ctr('pkSkip');each('onSkipPack');}run.pack=null;
  if(run.pq&&run.pq.length){const q=run.pq.shift();openPack(q.pk,q.sz,ret);return;}run.phase=ret;}
function skipPack(){if(run.phase!=='pack')return false;closePack(true);return true;}
function sellJoker(j){if(!['shop','play','select'].includes(run.phase))return false;const J=run.jokers[j];if(!J||J.eternal)return false;run.money+=sellOf(J);run.jokers.splice(j,1);run.stats.sold++;ctr('sold');
  if(run.rd)run.rd.vsold=true;each('onSell');return true;}
function sellCons(i){if(!run.cons[i])return false;run.money+=1;run.cons.splice(i,1);ctr('sold');each('onSell');return true;}
function moveJoker(j,dir){const k=j+dir;if(k<0||k>=run.jokers.length)return false;[run.jokers[j],run.jokers[k]]=[run.jokers[k],run.jokers[j]];return true;}
function nextBlind(){if(run.phase!=='shop')return false;run.jokers.slice().forEach(J=>{const d=JK[J.id];if(d.onLeave)d.onLeave(run,J,rnd);});run.shop=null;run.phase='select';return true;}

/* ---------- 열매 · 기술머신 · 신비한 돌 쓰기 ---------- */
function itemReady(t){const m=mods(),free=m.js-run.jokers.length;
  if((t.sigil||t.ouija||t.immolate||t.fossil)&&!handOf().length)return false;
  if((t.wraith||t.soul||t.ankh)&&chOf()&&chOf().noJk)return false;if((t.wraith||t.soul)&&free<1)return false;if(t.ankh&&(!run.jokers.length||free<1))return false;
  if((t.ecto||t.hex)&&!run.jokers.length)return false;if(t.shine&&!run.jokers.some(J=>!J.ed))return false;
  if(t.mimic&&(!run.lastItem||run.lastItem==='tm_mimic'))return false;return true;}
function canUse(id,uids){const t=ITEM[id];if(!t)return false;if(t.kind==='berry')return true;const n=(uids||[]).length;return n>=t.need[0]&&n<=t.need[1]&&itemReady(t);}
function useCons(i,uids){const id=run.cons[i];if(!id)return false;uids=uids||[];const t=ITEM[id];
  if(t.kind!=='berry'&&t.need[1]>0){if(run.phase!=='play')return false;uids=uids.filter(u=>run.rd.hand.includes(u));}
  if(!canUse(id,uids))return false;run.cons.splice(i,1);return useItem(id,uids)||true;}
function useItem(id,uids){const t=ITEM[id],out={id},m=mods();
  if(id!=='tm_mimic')run.lastItem=id;
  if(t.kind==='berry'){run.levels[t.hand]++;run.stats.berries++;ctr('berries');run.jokers.forEach(J=>{if(J.id==='clefairy')J.v=(J.v||0)+1;});each('onBerry');out.level=run.levels[t.hand];return out;}
  const cs=cardsOf(uids);
  if(t.kind==='tm'){run.stats.tms++;ctr('tms');each('onTM');
    if(t.suit)cs.forEach(c=>{c.s=t.suit;if(c.e==='stone')delete c.e;});
    if(t.up)cs.forEach(c=>{c.r=c.r>=14?2:c.r+1;});
    if(t.copy&&cs.length===2){['r','s','e','ed','rb','bc'].forEach(k=>{if(cs[1][k]===undefined)delete cs[0][k];else cs[0][k]=cs[1][k];});}
    if(t.destroy)uids.forEach(destroyCard);
    if(t.enh){cs.forEach(c=>{c.e=t.enh;});ctr('enh_'+t.enh,cs.length);}
    if(t.money){const g=Math.min(20,Math.max(0,run.money));run.money+=g;out.money=g;}
    if(t.berries){out.berries=[];for(let k=0;k<t.berries;k++){const b=randBerry();useItem(b,[]);out.berries.push(b);}}
    if(t.joker){const id2=randJoker('C');if(addJoker(id2))out.joker=id2;}
    if(t.shine){if(rnd()<1/4){const c=run.jokers.filter(J=>!J.ed);if(c.length){const J=pick(c);J.ed=pick(['holo','anim','rainbow']);out.shine=J.u;}}if(!out.shine)out.miss=1;}
    if(t.mimic&&run.lastItem&&run.cons.length<m.cs){run.cons.push(run.lastItem);out.made=[run.lastItem];}
    if(t.baton){out.made=[];for(let k=0;k<t.baton&&run.cons.length<m.cs;k++){const x=randTM();run.cons.push(x);out.made.push(x);}}
    if(t.present){const g=Math.min(50,run.jokers.reduce((s,J)=>s+sellOf(J),0));run.money+=g;out.money=g;}
    return out;}
  // 신비한 돌
  run.stats.stones++;ctr('stones');const H=handOf();
  if(t.aura&&cs[0])cs[0].ed=pick(['holo','anim','rainbow']);
  if(t.rib&&cs[0])cs[0].rb=t.rib;
  if(t.wraith){const j=randJoker('R');addJoker(j);out.joker=j;run.money=Math.min(0,run.money);}
  if(t.soul){const j=randLegend();addJoker(j);out.joker=j;}
  if(t.sigil){const s=pick(PK_SUIT_KEYS);cardsOf(H).forEach(c=>{c.s=s;if(c.e==='stone')delete c.e;});out.suit=s;}
  if(t.ouija){const r=2+Math.floor(rnd()*13);cardsOf(H).forEach(c=>{c.r=r;if(c.e==='stone')delete c.e;});run.hmod=(run.hmod||0)+1;out.rank=r;}
  if(t.immolate){const del=shuffle(H.slice()).slice(0,5);del.forEach(destroyCard);run.money+=20;out.money=20;}
  if(t.ecto){const c=run.jokers.filter(J=>!J.ed);const J=c.length?pick(c):null;if(J)J.ed='gold';run.hmod=(run.hmod||0)+1;}
  if(t.ankh){const J=pick(run.jokers);const cp=Object.assign({},J,{u:++run.uid,ed:J.ed==='gold'?null:J.ed});delete cp.eternal;run.jokers=[J,cp].concat(run.jokers.filter(x=>x!==J&&x.eternal));}
  if(t.hex){const J=pick(run.jokers);J.ed='rainbow';run.jokers=[J].concat(run.jokers.filter(x=>x!==J&&x.eternal));}
  if(t.cryptid&&cs[0]){for(let k=0;k<t.cryptid;k++)addCard(cs[0],true);}
  if(t.fossil){const H2=H.slice();if(H2.length)destroyCard(pick(H2));for(let k=0;k<2;k++)addCard({r:14,s:pick(PK_SUIT_KEYS),e:pick(['bonus','mult','glass','steel','gold','lucky','wild'])},true);}
  if(t.blackhole)PK_HANDS.forEach(h=>run.levels[h.id]++);
  return out;}

/* ---------- 끝 · 무한 ---------- */
function endless(){if(!run.won)return false;run.endless=true;return true;}
const score=()=>({ante:run.ante,won:run.won,best:run.stats.best});

/* ---------- 시뮬레이터용 AI ---------- */
function combos(arr,maxK){const out=[];const rec=(s,cur)=>{if(cur.length)out.push(cur.slice());if(cur.length===maxK)return;for(let i=s;i<arr.length;i++){cur.push(arr[i]);rec(i+1,cur);cur.pop();}};rec(0,[]);return out;}
function bestPlay(){const rd=run.rd;let best=null;
  for(const c of combos(rd.hand,R.maxPlay)){if(!canPlay(c))continue;const r=scorePlay(c,true);
    if(!best||r.total>best.total||(r.total===best.total&&c.length<best.u.length))best={u:c,total:r.total,id:r.id};}
  return best;}
// 버리기 후보를 몇 가지 만들고, 남은 덱에서 몇 번 뽑아 보아 기대 족보 점수가 가장 좋은 쪽을 고른다 (동료는 빼고 대략)
function cheapBest(cs){const fl=flags();let best=0;for(const c of combos(cs,R.maxPlay)){const ev=evalHand(c,fl);const hc=handChips(ev.id,run.levels[ev.id]);
    const v=(hc.chips+ev.scoring.reduce((s,x)=>s+(x.e==='stone'?50:pkRankChips(x.r)),0))*hc.mult*(1+0.15*run.jokers.filter(J=>{const d=JK[J.id];return d.main&&d.main.length===1&&ev.has&&/들어 있으면/.test(d.text)&&[...ev.has].some(h=>d.text.startsWith(HAND[h].name));}).length);if(v>best)best=v;}return best;}
function aiDiscard(test){const rd=run.rd,cs=cardsOf(rd.hand);const cands=[];
  const bySuit={};cs.forEach(c=>(bySuit[c.s]=bySuit[c.s]||[]).push(c));Object.values(bySuit).forEach(g=>{if(g.length>=3)cands.push(new Set(g.map(c=>c.u)));});
  const byR={};cs.forEach(c=>(byR[c.r]=byR[c.r]||[]).push(c));const grp=Object.values(byR).filter(g=>g.length>=2).flat();if(grp.length)cands.push(new Set(grp.map(c=>c.u)));
  for(let lo=1;lo<=10;lo++){const win=[];for(let r=lo;r<lo+5;r++){const rr=r===1?14:r;if(byR[rr])win.push(byR[rr][0]);}if(win.length>=3)cands.push(new Set(win.map(c=>c.u)));}
  cands.push(new Set(cs.slice().sort((a,b)=>b.r-a.r).slice(0,2).map(c=>c.u)));
  const pool=cardsOf(rd.draw);let best=null;
  for(const keep of cands){cs.forEach(c=>{if(c.e==='steel'||c.e==='gold')keep.add(c.u);});const toss=cs.filter(c=>!keep.has(c.u)).sort((a,b)=>a.r-b.r).slice(0,R.maxPlay);if(!toss.length)continue;
    const kept=cs.filter(c=>!toss.includes(c));let tot=0;const S=6;
    for(let k=0;k<S;k++){const dr=[];const used=new Set();while(dr.length<toss.length&&dr.length<pool.length){const c=pool[Math.floor(rnd()*pool.length)];if(!used.has(c.u)){used.add(c.u);dr.push(c);}}tot+=cheapBest(kept.concat(dr));}
    const ev=tot/S;if(!best||ev>best.ev)best={ev,toss:toss.map(c=>c.u)};}
  if(test)return best;
  if(!best)return discard(cs.slice().sort((a,b)=>a.r-b.r).slice(0,2).map(c=>c.u));return discard(best.toss);}
function aiRound(){let guard=0;while(run.phase==='play'&&guard++<40){const rd=run.rd,b=bestPlay();const need=rd.target-rd.score;
    if(!b)return;if(b.total>=need||rd.disc===0||b.total*rd.hands>=need*1.15){play(b.u);continue;}
    const d=aiDiscard(true);if(d&&d.ev>cheapBest(cardsOf(b.u))*1.1)aiDiscard();else play(b.u);}}
// 동료 묶음의 가치 = 최근에 낸 손패들을 그 동료들로 다시 계산한 점수 합 (+ 성장형·진화형은 남은 판만큼 덤)
function valueOf(js){const H=run.hist||[];if(!H.length)return js.length;const sv={deck:run.deck,rd:run.rd,jokers:run.jokers};let tot=0;
  try{for(const h of H){let u=0;const P=h.p.map(c=>Object.assign({},c,{u:--u})),Hd=h.h.map(c=>Object.assign({},c,{u:--u}));run.deck=P.concat(Hd);
      run.rd={hand:run.deck.map(c=>c.u),draw:new Array(20),types:[],hands:h.last?1:2,disc:h.d,sleepIdx:null,played:1};run.jokers=js.map(J=>Object.assign({},J));
      tot+=scorePlay(P.map(c=>c.u),true).total;}}
  finally{run.deck=sv.deck;run.rd=sv.rd;run.jokers=sv.jokers;}
  const grow=js.reduce((s,J)=>{const d=JK[J.id];return s+(d.grow?0.25:0)+(d.evo?0.35:0);},0);return tot*(1+grow*Math.max(0,8-run.ante)/6);}
function aiShop(){let guard=0;const S=run.shop;
  const favs=()=>Object.entries(run.plays).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);
  const reserve=()=>Math.min(25,run.ante*5);
  for(let i=run.cons.length-1;i>=0;i--){const t=ITEM[run.cons[i]];if(t.kind==='berry'||(t.kind==='tm'&&t.need[1]===0))useCons(i,[]);}
  const tryJoker=(id,cost,doBuy)=>{const cur=valueOf(run.jokers);const cand={u:-99,id,v:0};
    if(run.jokers.length<mods().js){const nv=valueOf(run.jokers.concat([cand]));if(nv>cur*1.02||run.jokers.length<2){doBuy();return true;}return false;}
    let bestJ=-1,bestV=cur*1.08;run.jokers.forEach((J,j)=>{if(J.eternal)return;const js=run.jokers.slice();js[j]=cand;const v=valueOf(js);if(v>bestV){bestV=v;bestJ=j;}});
    if(bestJ>=0&&run.money+sellOf(run.jokers[bestJ])>=cost){sellJoker(bestJ);doBuy();return true;}return false;};
  // 도구: 돈이 넉넉하면 산다 (손패·내기·칸 위주)
  const good=['shoes','shoes2','rod','rod2','pc2','vac','learn','bike','coupon','piggy'];
  S.vch.forEach((v,i)=>{if(v&&good.includes(v)&&run.money>=price(10)+reserve()/2)buyVoucher(i);});
  while(guard++<14){let did=false;
    for(let i=0;i<S.cards.length;i++){const it=S.cards[i];if(!it||run.money<it.cost)continue;
      if(it.kind==='joker'){if(tryJoker(it.id,it.cost,()=>buy(i)))did=true;}
      else if(it.kind==='berry'&&favs().includes(ITEM[it.id].hand)&&run.cons.length<mods().cs){buy(i);useCons(run.cons.length-1,[]);did=true;}
      else if(it.kind==='tm'&&(ITEM[it.id].money||ITEM[it.id].berries)&&run.cons.length<mods().cs&&run.money-it.cost>=reserve()/2){buy(i);useCons(run.cons.length-1,[]);did=true;}}
    for(let i=0;i<2;i++){const p=S.packs[i];if(!p||run.money<p.cost+Math.min(reserve(),10))continue;if(p.pk!=='berry'&&p.pk!=='joker')continue;if(p.pk==='joker'&&run.jokers.length>=mods().js)continue;
      buyPack(i);let g2=0;while(run.phase==='pack'&&g2++<4){const P=run.pack;let k=-1;
        if(P.pk==='berry'){const f=favs();k=P.opts.findIndex(id=>id&&ITEM[id].hand===f[0]);if(k<0)k=P.opts.findIndex(id=>id&&ITEM[id].hand===f[1]);if(k<0)k=P.opts.findIndex(id=>id);}
        else{let bv=-1;P.opts.forEach((o,j)=>{if(!o)return;const v=valueOf(run.jokers.concat([{u:-9,id:o.id,v:0}]));if(v>bv){bv=v;k=j;}});}
        if(k<0||!pickPack(k,[]))skipPack();}
      did=true;}
    if(!did&&run.money>=S.reroll+reserve()){reroll();did=true;}
    if(!did)break;}}
function aiRun(maxAnte){maxAnte=maxAnte||8;let guard=0;while(!run.over&&guard++<300){
    if(run.phase==='select')startBlind();else if(run.phase==='play')aiRound();else if(run.phase==='cash')cashOut();
    else if(run.phase==='shop'){if(run.won&&run.ante>maxAnte)break;aiShop();nextBlind();}else if(run.phase==='pack')skipPack();}
  return score();}

root.PK={RULES:R,TUNING:PK_TUNING,HANDS:PK_HANDS,HAND,JOKERS:PK_JOKERS,JOKER:JK,BERRIES:PK_BERRIES,TMS:PK_TMS,STONES:PK_STONES,ITEM,SUITS:PK_SUITS,SUIT_KEYS:PK_SUIT_KEYS,ART:PK_ART,BOSSES:PK_BOSSES,FINALS:PK_FINALS,SMALL:PK_SMALL,BIG:PK_BIG,
  ENH:PK_ENH,ED:PK_ED,RIB:PK_RIB,VOUCHERS:PK_VOUCHERS,VOUCHER:VC,TAGS:PK_TAGS,TAG:TG,PACKS:PK_PACKS,PSIZE:PK_PSIZE,BAGS:PK_BAGS,BAG,STAKES:PK_STAKES,UNLOCKS:PK_UNLOCKS,CHALLENGES:PK_CHALLENGES,CHAL:PK_CHAL,chOf,stakeMul:pkStakeMul,
  rankLabel:pkRankLabel,rankChips:pkRankChips,get run(){return run;},use(r){run=r?migrate(r):r;return run;},newRun,blindInfo,bossDef,curBoss,bossFx,targetOf,mods,price,canPay,card,cardsOf,debuffed,evalHand,handChips,flags,
  preview,scorePlay,startBlind,canPlay,play,discard,cashOut,reroll,buy,buyVoucher,buyPack,pickPack,skipPack,skipBlind,rerollBoss,sellJoker,sellCons,sellOf,moveJoker,nextBlind,canUse,useCons,endless,score,
  bestPlay,aiRound,aiShop,aiRun,effOf};
})(typeof window!=='undefined'?window:globalThis);
