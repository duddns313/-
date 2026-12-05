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
  {id:'magikarp',dex:129,name:'잉어킹',r:'C',cost:4,text:'아무것도 안 해요… 하지만 언젠가는!',evo:{to:'gyarados',goal:6,what:'라운드 깨기'},rtick:()=>1},
  {id:'gyarados',dex:130,name:'갸라도스',r:'R',cost:10,text:'×3 배수 (잉어킹이 진화)',evoOnly:1,main:()=>({x:3})},
  // 고급
  {id:'vulpix',dex:37,name:'식스테일',r:'U',cost:6,text:'카드를 낼 때마다 +1 배수가 쌓여요. 버리면 1 줄어요',grow:'배수',before:(x,J)=>{J.v=(J.v||0)+1;},discard:(x,J)=>{J.v=Math.max(0,(J.v||0)-1);},main:(x,J)=>J.v?{mult:J.v}:null},
  {id:'rapidash',dex:78,name:'날쌩마',r:'U',cost:6,text:'스트레이트를 낼 때마다 +15 칩이 쌓여요',grow:'칩',before:(x,J)=>{if(x.has.has('straight'))J.v=(J.v||0)+15;},main:(x,J)=>J.v?{chips:J.v}:null},
  {id:'machop',dex:66,name:'알통몬',r:'U',cost:6,text:'원페어가 들어 있으면 +2 배수가 쌓여요',grow:'배수',before:(x,J)=>{if(x.has.has('pair'))J.v=(J.v||0)+2;},main:(x,J)=>J.v?{mult:J.v}:null},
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
