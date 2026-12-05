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
{const run=PK.newRun({seed:3});run.jokers=[{u:1,id:'magikarp',v:0}];for(let k=0;k<6;k++){run.phase='select';PK.startBlind();run.rd.target=1;PK.play([run.rd.hand[0]]);PK.cashOut();}
  T('잉어킹 6라운드 → 갸라도스',run.jokers[0].id==='gyarados');}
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
// 시뮬: 오류 없이 끝까지
{let err=0;for(let s=1;s<=15;s++){try{PK.newRun({seed:s*31});PK.aiRun(8);}catch(e){err++;console.log(e);}}T('AI 15판 오류 없음',err===0);}
console.log(bad?`❌ 포커몬 테스트 ${bad}개 실패 (${ok}개 통과)`:`✅ 포커몬 테스트 ${ok}개 모두 통과`);process.exitCode=bad?1:0;
