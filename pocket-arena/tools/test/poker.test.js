// 포커몬 규칙 테스트: node tools/test/poker.test.js
const fs=require('fs'),vm=require('vm'),path=require('path');const ctx={console,Math,JSON};ctx.globalThis=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..','poker.js'),'utf8'),ctx);const PK=ctx.PK;
let bad=0,ok=0;const T=(name,cond)=>{if(cond)ok++;else{bad++;console.log('  ❌ '+name);}};
const C=(r,s)=>({r,s});
const ev=a=>PK.evalHand(a.map(([r,s],i)=>({u:i+1,r,s})));
// 족보 판정
T('하이카드',ev([[2,'f'],[5,'w'],[9,'g'],[11,'e'],[13,'f']]).id==='hc');
T('하이카드는 가장 높은 1장만',ev([[2,'f'],[5,'w'],[13,'f']]).scoring.length===1&&ev([[2,'f'],[5,'w'],[13,'f']]).scoring[0].r===13);
T('원페어 (점수 카드 2장)',(e=>e.id==='pair'&&e.scoring.length===2)(ev([[7,'f'],[7,'w'],[2,'g']])));
T('투페어',ev([[7,'f'],[7,'w'],[3,'g'],[3,'e'],[9,'f']]).id==='two');
T('트리플',ev([[7,'f'],[7,'w'],[7,'g']]).id==='three');
T('스트레이트',ev([[5,'f'],[6,'w'],[7,'g'],[8,'e'],[9,'f']]).id==='straight');
T('A-2-3-4-5 스트레이트',ev([[14,'f'],[2,'w'],[3,'g'],[4,'e'],[5,'f']]).id==='straight');
T('Q-K-A-2-3은 스트레이트 아님',ev([[12,'f'],[13,'w'],[14,'g'],[2,'e'],[3,'f']]).id==='hc');
T('플러시',ev([[2,'w'],[5,'w'],[9,'w'],[11,'w'],[13,'w']]).id==='flush');
T('풀하우스',ev([[7,'f'],[7,'w'],[7,'g'],[3,'e'],[3,'f']]).id==='full');
T('포카드 (4장만 점수)',(e=>e.id==='four'&&e.scoring.length===4)(ev([[7,'f'],[7,'w'],[7,'g'],[7,'e'],[3,'f']])));
T('스트레이트 플러시',ev([[5,'e'],[6,'e'],[7,'e'],[8,'e'],[9,'e']]).id==='sflush');
T('파이브 카드',ev([[7,'f'],[7,'w'],[7,'g'],[7,'e'],[7,'f']]).id==='five');
T('플러시 하우스',ev([[7,'f'],[7,'f'],[7,'f'],[3,'f'],[3,'f']]).id==='fhouse');
T('풀하우스는 원페어·트리플 포함',(e=>e.has.has('pair')&&e.has.has('three'))(ev([[7,'f'],[7,'w'],[7,'g'],[3,'e'],[3,'f']])));
T('4장 같은 타입은 플러시 아님',ev([[2,'w'],[5,'w'],[9,'w'],[11,'w']]).id==='hc');

// 점수 계산
function setup(hand,jokers,opt){opt=opt||{};const run=PK.newRun({seed:5});run.blind=opt.blind||0;if(opt.boss)run.boss=opt.boss;
  PK.startBlind();const used=[],cs=[];for(const [r,s] of hand){let c=run.deck.find(c=>c.r===r&&c.s===s&&!used.includes(c.u));if(!c){c={u:++run.uid,r,s};run.deck.push(c);}used.push(c.u);cs.push(c);}
  run.rd.draw=run.rd.draw.filter(u=>!used.includes(u));
  run.rd.hand=cs.map(c=>c.u);run.jokers=(jokers||[]).map((id,i)=>({u:900+i,id,v:0}));return {run,u:cs.map(c=>c.u)};}
{const {u}=setup([[13,'f'],[13,'w'],[2,'g']]);const r=PK.scorePlay(u.slice(0,2),true);T('원페어 K: (10+10+10)×2=60',r.total===60);}
{const {u}=setup([[13,'f'],[13,'w']],['rattata']);T('꼬렛 +4배수: 30×6=180',PK.scorePlay(u,true).total===180);}
{const {u}=setup([[13,'f'],[13,'w']],['charmander']);T('파이리: 불꽃 카드 하나만 +3 → 30×5=150',PK.scorePlay(u,true).total===150);}
{const {u}=setup([[13,'f'],[13,'w']],['rattata','machamp']);T('순서: +4 다음 ×2 → 30×12=360',PK.scorePlay(u,true).total===360);}
{const {u}=setup([[13,'f'],[13,'w']],['machamp','rattata']);T('순서: ×2 다음 +4 → 30×8=240',PK.scorePlay(u,true).total===240);}
{const {u}=setup([[12,'f'],[12,'w']],['jigglypuff']);T('푸린: 진화 카드 재발동 → (10+20+20)×2=100',PK.scorePlay(u,true).total===100);}
{const {u}=setup([[13,'f'],[13,'w']],['ditto','rattata']);T('메타몽이 꼬렛을 따라 함 → 30×10=300',PK.scorePlay(u,true).total===300);}
{const {u}=setup([[13,'f'],[13,'w'],[13,'g'],[2,'e']],['alakazam']);T('후딘: 손에 남은 K → ×1.5 → 30×3=90',PK.scorePlay(u.slice(0,2),true).total===90);}
{const {u}=setup([[13,'w'],[13,'f']],[],{blind:2,boss:'misty'});T('이슬: 물 카드 무효 → (10+10)×2=40',PK.scorePlay(u,true).total===40);}
{const {run,u}=setup([[13,'w'],[13,'f'],[2,'g'],[3,'g']],['vulpix']);const r=PK.play(u.slice(0,2));T('식스테일: 내면 바로 +1 배수 → 30×3=90',r.total===90&&run.jokers[0].v===1);}
// 비주기: 레벨 −1 (영구)
{const {run,u}=setup([[13,'w'],[13,'f'],[2,'g'],[3,'g']],[],{blind:2,boss:'giovanni'});run.levels.pair=3;const r=PK.play(u.slice(0,2));T('비주기: 원페어 3→2레벨로 점수',run.levels.pair===2&&r.total===(25+20)*3);}
// 라운드 → 정산 → 상점
{const run=PK.newRun({seed:9});PK.startBlind();run.rd.target=1;const r=PK.play([run.rd.hand[0]]);T('목표 넘으면 정산',r.win&&run.phase==='cash');
  const m0=run.money;PK.cashOut();T('정산: 💰3 + 남은 손패 3',run.money===m0+3+3);T('상점 열림 · 큰 블라인드로',run.phase==='shop'&&run.blind===1);
  run.money=50;run.shop.cards[0]={kind:'joker',id:'rattata',cost:2};T('동료 사기',PK.buy(0)&&run.jokers.length===1&&run.money===48);
  T('팔면 반값(최소 1)',PK.sellJoker(0)&&run.money===49);
  run.shop.cards[1]={kind:'berry',id:'b_pair',cost:3};PK.buy(1);PK.useCons(0,[]);T('열매: 원페어 레벨업',run.levels.pair===2);
  const r0=run.money;PK.reroll();T('새로고침 💰5, 다음은 6',run.money===r0-5&&run.shop.reroll===6);
  T('다음 블라인드',PK.nextBlind()&&run.phase==='select');}
// 잉어킹 진화
{const run=PK.newRun({seed:3});run.jokers=[{u:1,id:'magikarp',v:0}];for(let k=0;k<8;k++){run.phase='select';PK.startBlind();run.rd.target=1;PK.play([run.rd.hand[0]]);PK.cashOut();}
  T('잉어킹 8라운드 → 갸라도스',run.jokers[0].id==='gyarados');}
// 기술머신
{const run=PK.newRun({seed:4});PK.startBlind();run.cons=['tm_fire'];const h=run.rd.hand.slice(0,3);PK.useCons(0,h);T('화염방사: 3장 불꽃으로',PK.cardsOf(h).every(c=>c.s==='f'));
  run.cons=['tm_boom'];const n=run.deck.length;PK.useCons(0,[run.rd.hand[0]]);T('대폭발: 덱에서 1장 없앰',run.deck.length===n-1&&run.rd.hand.length===7);
  run.cons=['tm_copy'];const a=run.rd.hand[0],b=run.rd.hand[1];PK.useCons(0,[a,b]);T('분신: 왼쪽=오른쪽',PK.card(a).r===PK.card(b).r&&PK.card(a).s===PK.card(b).s);}
// 보스
{const run=PK.newRun({seed:6});run.blind=2;run.boss='sabrina';PK.startBlind();T('초련: 5장 미만은 못 냄',!PK.canPlay(run.rd.hand.slice(0,2))&&PK.canPlay(run.rd.hand.slice(0,5)));}
{const run=PK.newRun({seed:6});run.blind=2;run.boss='bruno';PK.startBlind();T('시바: 손패 7장',run.rd.hand.length===7);}
{const run=PK.newRun({seed:6});run.blind=2;run.boss='lorelei';PK.startBlind();T('칸나: 버리기 0',run.rd.disc===0&&!PK.discard([run.rd.hand[0]]));}
{const run=PK.newRun({seed:6});run.blind=2;run.boss='koga';PK.startBlind();run.rd.target=1e9;const r=PK.play([run.rd.hand[0]]);T('독수: 낼 때 2장 버려짐',r.hooked.length===2);}
// 저장 (JSON 왕복)
{const run=PK.newRun({seed:11});PK.aiRun(2);const j=JSON.parse(JSON.stringify(run));PK.use(j);T('JSON 저장 후 이어하기',typeof PK.run.ante==='number'&&(PK.run.phase!=='play'||PK.run.rd.hand.length>0));}

// ===== 2단계: 카드 강화 · 반짝이 · 리본 =====
function setE(hand,jokers,opt){const o=setup(hand.map(h=>[h[0],h[1]]),jokers,opt);hand.forEach((h,i)=>{const c=PK.card(o.u[i]);if(h[2])c.e=h[2];if(h[3])c.ed=h[3];if(h[4])c.rb=h[4];});return o;}
{const {u}=setE([[13,'f','bonus'],[13,'w']]);T('보너스 카드 +30칩: (10+40+10)×2=120',PK.scorePlay(u,true).total===120);}
{const {u}=setE([[13,'f','mult'],[13,'w']]);T('배수 카드 +4: 30×6=180',PK.scorePlay(u,true).total===180);}
{const {u}=setE([[13,'f','glass'],[13,'w']]);T('유리 카드 ×2: 30×4=120',PK.scorePlay(u,true).total===120);}
{const {u}=setE([[13,'f'],[13,'w'],[5,'g','steel']]);T('강철 카드(손에 남음) ×1.5: 30×3=90',PK.scorePlay(u.slice(0,2),true).total===90);}
{const {u}=setE([[13,'f'],[13,'w'],[5,'g','stone']]);T('바위 카드는 항상 점수 +50: (10+10+10+50)×2=160',PK.scorePlay(u,true).total===160);}
{const {u}=setE([[2,'w'],[5,'w'],[9,'w'],[11,'w'],[13,'f','wild']]);T('와일드는 모든 타입 → 플러시',PK.scorePlay(u,true).id==='flush');}
{const {u}=setE([[13,'f',null,'holo'],[13,'w']]);T('홀로 카드 +50칩: 80×2=160',PK.scorePlay(u,true).total===160);}
{const {u}=setE([[13,'f',null,'rainbow'],[13,'w']]);T('레인보우 카드 ×1.5: 30×3=90',PK.scorePlay(u,true).total===90);}
{const {u}=setE([[13,'f',null,null,'red'],[13,'w']]);T('빨간 리본: 한 번 더 → 40×2=80',PK.scorePlay(u,true).total===80);}
{const {run,u}=setE([[13,'f',null,null,'gold'],[13,'w'],[2,'g'],[3,'g']]);const m0=run.money;PK.play(u.slice(0,2));T('금색 리본: 낼 때 💰3',run.money===m0+3);}
// 동료 반짝이 · 특수 규칙
{const {run,u}=setup([[13,'f'],[13,'w']],['rattata']);run.jokers[0].ed='anim';T('움직이는 동료 +10배수: 30×16=480',PK.scorePlay(u,true).total===480);}
{const {u}=setup([[5,'f'],[6,'w'],[7,'g'],[8,'e'],[13,'f']],['hitmonlee']);T('시라소몬: 4장 스트레이트',PK.scorePlay(u,true).id==='straight');}
{const {u}=setup([[3,'f'],[5,'w'],[7,'g'],[8,'e'],[9,'f']],['hoppip']);T('통통코: 1칸 건너뛴 스트레이트',PK.scorePlay(u,true).id==='straight');}
{const {u}=setup([[13,'f'],[13,'w'],[2,'g']],['marill']);T('마릴: 낸 카드 모두 점수 (32×2=64)',PK.scorePlay(u,true).total===64);}
{const {u}=setup([[13,'f'],[13,'w']],['rattata','slowking']);T('야도킹: 맨 왼쪽(꼬렛) 따라 함 → 30×10=300',PK.scorePlay(u,true).total===300);}
{const {u}=setup([[13,'w'],[13,'f']],['lugia'],{blind:2,boss:'misty'});T('루기아: 이슬 능력 무효 → 30×2=60',PK.scorePlay(u,true).total===60);}
{const {u}=setup([[13,'w'],[12,'f']],['hooh']);T('칠색조: K·Q 하나마다 ×2 (하이카드 K) → 15×2=30',PK.scorePlay(u,true).total===30);}
// 진화
{const run=PK.newRun({seed:21});run.jokers=[{u:1,id:'charmander',v:0,n:14}];PK.startBlind();run.rd.target=1;const c=PK.card(run.rd.hand[0]);c.s='f';c.e=undefined;PK.play([c.u]);PK.cashOut();
  T('파이리 → 리자드 진화 (불꽃 점수 15)',run.jokers[0].id==='charmeleon');}
{const run=PK.newRun({seed:22});run.jokers=[{u:1,id:'eevee',v:0,n:4,t:{e:9,f:1}}];PK.startBlind();run.rd.target=1;PK.play([run.rd.hand[0]]);PK.cashOut();
  T('이브이 → 가장 많이 낸 타입(전기)으로 쥬피썬더',run.jokers[0].id==='jolteon');}
// 도구 · 건너뛰기 · 팩 · 신비한 돌
{const run=PK.newRun({seed:23});run.vouchers=['rod','shoes'];PK.startBlind();T('낚싯대·러닝슈즈: 손패 9 · 내기 5',run.rd.hand.length===9&&run.rd.hands===5);}
{const run=PK.newRun({seed:24});run.skipTags=['t_money','t_money'];run.money=10;const r=PK.skipBlind();T('작은 블라인드 건너뛰기 → 저금 쿠폰 💰10→20, 큰 블라인드로',r&&run.money===20&&run.blind===1);}
{const run=PK.newRun({seed:25});run.skipTags=['t_card','t_card'];PK.skipBlind();T('카드 쿠폰: 메가 카드 팩 열림 (5장 중 2장)',run.phase==='pack'&&run.pack.pk==='card'&&run.pack.opts.length===5&&run.pack.left===2);
  const n=run.deck.length;PK.pickPack(0,[]);PK.pickPack(1,[]);T('카드 2장이 덱에 들어가고 블라인드 고르기로',run.deck.length===n+2&&run.phase==='select');}
{const run=PK.newRun({seed:26});run.cons=['sp_meteor'];PK.useCons(0,[]);T('운석: 모든 족보 +1',run.levels.pair===2&&run.levels.flush===2);}
{const run=PK.newRun({seed:27});PK.startBlind();run.cons=['tm_reflect'];const u=run.rd.hand[0];PK.useCons(0,[u]);T('리플렉터: 유리 카드로',PK.card(u).e==='glass');}
{const run=PK.newRun({seed:28});run.money=50;run.shop=null;run.phase='cash';run.cash={lines:[],total:0,evo:[]};PK.cashOut();run.shop.vch=['coupon'];T('도구 사기 💰10',PK.buyVoucher(0)&&run.money===40&&run.vouchers.includes('coupon'));
  run.shop.cards[0]={kind:'joker',id:'rattata',base:4,cost:4};}
// 보스 추가
{const run=PK.newRun({seed:29});run.blind=2;run.boss='chuck';PK.startBlind();T('사도: 내기 1번 · 목표 1배',run.rd.hands===1&&run.rd.target===300);}
{const {run,u}=setup([[13,'w'],[13,'f'],[2,'g'],[3,'g']],[],{blind:2,boss:'nurse'});const m0=run.money;PK.play(u.slice(0,2));T('간호순: 낸 카드 2장 → 💰2 냄',run.money===m0-2);}
{const {u}=setup([[13,'w'],[13,'f']],[],{blind:2,boss:'whitney'});T('꼭두: 기본 칩·배수 반 (5+20)×1=25',PK.scorePlay(u,true).total===25);}
{const run=PK.newRun({seed:30});run.jokers=[{u:1,id:'marowak',v:0}];PK.startBlind();run.rd.target=40;run.rd.hands=1;const r=PK.play([run.rd.hand[0]]);
  T('텅구리: 25% 넘으면 살아남고 떠남',r.win&&r.saved&&!run.jokers.length&&run.phase==='cash');}
// 가방 · 도전 단계
{const run=PK.newRun({seed:31,bag:'abandon'});T('버려진 가방: 40장 · 진화 카드 없음',run.deck.length===40&&!run.deck.some(c=>c.r>=11&&c.r<=13));}
{const run=PK.newRun({seed:32,bag:'blue'});PK.startBlind();T('파란 가방: 내기 5',run.rd.hands===5);}
{const run=PK.newRun({seed:33,bag:'checker'});T('체크 가방: 불꽃·물만',run.deck.every(c=>c.s==='f'||c.s==='w'));}
{const run=PK.newRun({seed:34,stake:2});PK.startBlind();run.rd.target=1;PK.play([run.rd.hand[0]]);T('도전 2단계: 작은 블라인드 보상 0',run.cash.lines[0].m===0);}
{const run=PK.newRun({seed:35,stake:8});PK.startBlind();T('도전 8단계: 내기 4 · 버리기 2 · 배지 1은 목표 그대로 · 관장 +25%',run.rd.hands===4&&run.rd.disc===2&&run.rd.target===300&&PK.targetOf(2)===Math.round(300*2*1.25));}
{const run=PK.newRun({seed:36,locked:['hitmonlee']});let seen=false;for(let k=0;k<400;k++){run.phase='shop';PK.reroll&&0;}
  const ids=new Set();for(let k=0;k<300;k++){run.money=99;run.phase='cash';run.cash={lines:[],total:0,evo:[]};PK.cashOut();run.shop.cards.forEach(c=>c&&c.kind==='joker'&&ids.add(c.id));}
  T('잠긴 동료는 상점에 안 나옴',!ids.has('hitmonlee')&&ids.size>30);}
// 예전 저장 이어하기
{const run=PK.newRun({seed:37});const old=JSON.parse(JSON.stringify(run));['bag','stake','vouchers','tags','skipTags','ctr','seen','locked','anteUsed'].forEach(k=>delete old[k]);PK.use(old);
  T('1단계 저장도 이어하기 (빈 칸 채움)',PK.run.bag==='red'&&PK.run.skipTags.length===2&&Array.isArray(PK.run.vouchers));PK.startBlind();T('이어서 라운드 시작',PK.run.rd.hand.length===8);}
// 해금 기록
{const run=PK.newRun({seed:38});PK.startBlind();run.rd.target=1e9;PK.play(run.rd.hand.slice(0,2));T('기록: 손패 낸 횟수',run.ctr.hands===1);}
// 도전 단계 목표 배수
T('도전 3단계: 배지 8 ×1.42',Math.abs(PK.stakeMul(3,8)-1.42)<1e-9&&PK.stakeMul(3,1)===1&&PK.stakeMul(2,8)===1);
T('도전 5단계: 배지 8 ×2.05',Math.abs(PK.stakeMul(5,8)-2.05)<1e-9);
{PK.newRun({seed:51,stake:5});const r=PK.run;r.ante=8;T('5단계 배지 8 목표가 1단계보다 2.05배',Math.abs(PK.targetOf(0)/ (PK.newRun({seed:51}),PK.run.ante=8,PK.targetOf(0)) -2.05)<0.01);}
// 고집 동료
{const run=PK.newRun({seed:52});run.jokers.push({u:800,id:'rattata',v:0,eternal:1});run.phase='shop';T('📌고집 동료는 팔 수 없음',PK.sellJoker(0)===false&&run.jokers.length===1);}
{let n=0,t=0;for(let s=1;s<=30;s++){PK.newRun({seed:s,stake:6});PK.startBlind();PK.run.rd.target=1;PK.play(PK.run.rd.hand.slice(0,1));PK.cashOut();PK.run.shop.cards.forEach(c=>{if(c&&c.kind==='joker'){t++;if(c.eternal)n++;}});}T('6단계 상점에 고집 동료가 섞여 나옴',n>0&&n<t);}
// 챌린지
{const run=PK.newRun({seed:53,ch:'c_glass',bag:'blue',stake:5});T('챌린지: 빨간 가방·1단계로 고정',run.bag==='red'&&run.stake===1&&run.ch==='c_glass');T('유리 대포: 모든 카드 유리',run.deck.every(c=>c.e==='glass'));}
{const run=PK.newRun({seed:54,ch:'c_karp'});T('잉어킹 낚시: 고집 잉어킹 5마리',run.jokers.length===5&&run.jokers.every(J=>J.id==='magikarp'&&J.eternal));
  let jk=0;for(let i=0;i<30;i++){run.phase='shop';PK.run.shop={cards:[],packs:[],reroll:0,vch:[],free:30};PK.reroll();jk+=PK.run.shop.cards.filter(c=>c.kind==='joker').length;}T('잉어킹 낚시: 상점에 동료 없음',jk===0);}
{const run=PK.newRun({seed:55,ch:'c_even'});T('짝수의 밤: 24장 짝수',run.deck.length===24&&run.deck.every(c=>[2,4,6,8,10,12].includes(c.r)));}
{const run=PK.newRun({seed:56,ch:'c_fire'});PK.startBlind();const cs=run.deck.slice(0,5);cs.forEach((c,i)=>{c.r=[2,5,7,9,12][i];});run.rd.hand=cs.map(c=>c.u);const res=PK.scorePlay(run.rd.hand,true);T('불꽃 축제: 플러시는 0점',res.blocked&&res.total===0);}
{const run=PK.newRun({seed:57,ch:'c_volt'});T('전기 쇼크: 불 카드 무효, 전기 카드는 유효',PK.debuffed({u:1,r:5,s:'f'})&&!PK.debuffed({u:2,r:5,s:'e'}));}
{const run=PK.newRun({seed:58,ch:'c_one'});T('한 방 승부: 내기 1번',PK.mods().hands===1);}
{let err=0;for(const c of PK.CHALLENGES)for(let s=1;s<=2;s++){try{PK.newRun({seed:s*91,ch:c.id});PK.aiRun(8);}catch(e){err++;console.log(c.id,e);}}T('챌린지 8종 AI 오류 없음',err===0);}
{const run=PK.newRun({seed:59,ch:'c_shuffle'});T('챌린지 클리어는 일반 클리어로 안 셈',(()=>{run.ante=8;run.blind=2;run.phase='cash';run.cash={total:0,lines:[],evo:[]};PK.cashOut();return run.won&&run.ctr.chwins===1&&!run.ctr.wins;})());}
// 전설: 잠겨 있으면 무지개깃털이 대신 희귀 동료
{const run=PK.newRun({seed:60,locked:['hooh','lugia','mewtwo','mew','celebi']});run.cons=['sp_wing'];run.phase='shop';const out=PK.useCons(0,[]);T('전설이 모두 잠기면 희귀 동료',out&&!PK.JOKER[run.jokers[0].id].legend&&PK.JOKER[run.jokers[0].id].r==='R');}
// 시뮬: 가방·단계 섞어서 오류 없이
{let err=0;const bags=PK.BAGS.map(b=>b.id);for(let s=1;s<=14;s++){try{PK.newRun({seed:s*77,bag:bags[s%bags.length],stake:1+s%8});PK.aiRun(8);}catch(e){err++;console.log(e);}}T('가방·도전 단계 AI 14판 오류 없음',err===0);}
// 시뮬: 오류 없이 끝까지
{let err=0;for(let s=1;s<=15;s++){try{PK.newRun({seed:s*31});PK.aiRun(8);}catch(e){err++;console.log(e);}}T('AI 15판 오류 없음',err===0);}
console.log(bad?`❌ 포커몬 테스트 ${bad}개 실패 (${ok}개 통과)`:`✅ 포커몬 테스트 ${ok}개 모두 통과`);process.exitCode=bad?1:0;
