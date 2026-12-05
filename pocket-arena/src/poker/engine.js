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
