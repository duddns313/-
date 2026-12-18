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
