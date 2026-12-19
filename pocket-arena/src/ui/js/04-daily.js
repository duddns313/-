/* ============================================================
   일일 미션 (하스스톤 퀘스트처럼: 매일 3개, 하루 1번 바꾸기, 3개 다 깨면 보너스)
   ============================================================ */
const MISSIONS={
  /* 대전 */
  win3:{c:'battle',text:()=>'대전에서 3번 이기기',goal:3,reward:{tickets:1},battle:r=>r.win?1:0},
  concept:{c:'battle',text:m=>{const c=CONCEPTS.find(x=>x.id===m.p);return `${c.icon} ${c.name} 카드 12장 내기`;},goal:12,reward:{coins:60},battle:(r,m)=>r.played.filter(id=>PA.cardConcept(CARDS[id])===m.p).length},
  evolve:{c:'battle',text:()=>'포켓몬 6번 진화시키기',goal:6,reward:{coins:50},battle:r=>r.stats.evolve},
  kills:{c:'battle',text:()=>'상대 포켓몬 15마리 쓰러뜨리기',goal:15,reward:{coins:50},battle:r=>r.stats.kills},
  face:{c:'battle',text:()=>'상대 트레이너에게 피해 60 주기',goal:60,reward:{coins:50},battle:r=>r.stats.faceDmg},
  moves:{c:'battle',text:()=>'기술 카드 8장 쓰기',goal:8,reward:{coins:50},battle:r=>r.played.filter(id=>CARDS[id].kind==='move').length},
  support:{c:'battle',text:()=>'서포터 카드 4장 쓰기',goal:4,reward:{coins:40},battle:r=>r.played.filter(id=>CARDS[id].kind==='supporter').length},
  hard:{c:'battle',text:()=>'★2 이상 관장 1번 이기기',goal:1,reward:{tickets:1},battle:r=>r.win&&r.level>=2?1:0},
  legend:{c:'battle',text:()=>'전설 카드 2장 내기',goal:2,reward:{coins:50},battle:r=>r.played.filter(id=>CARDS[id].r==='L').length},
  big:{c:'battle',text:()=>'기력 5 이상 카드 5장 내기',goal:5,reward:{coins:50},battle:r=>r.played.filter(id=>(CARDS[id].cost||0)>=5).length},
  /* 포켓몬 전장 */
  bg:{c:'bg',text:()=>'포켓몬 전장 1판 끝까지 하기',goal:1,reward:{coins:50},event:'bg'},
  bgtop4:{c:'bg',text:()=>'포켓몬 전장에서 4등 안에 들기',goal:1,reward:{tickets:1},event:'bgtop4'},
  bgevo:{c:'bg',text:()=>'포켓몬 전장에서 진화 3번 하기',goal:3,reward:{coins:50},event:'bgevo'},
  bgfirst:{c:'bg',text:()=>'포켓몬 전장에서 1등 하기',goal:1,reward:{tickets:1,coins:30},event:'bgfirst'},
  bgtier:{c:'bg',text:()=>'포켓몬 전장에서 6등급까지 올리기',goal:1,reward:{coins:50},event:'bgtier6'},
  bgbuy:{c:'bg',text:()=>'포켓몬 전장에서 포켓몬 25마리 사기',goal:25,reward:{coins:40},event:'bgbuy'},
  bgtype:{c:'bg',text:()=>'포켓몬 전장에서 같은 타입 5마리로 끝내기',goal:1,reward:{coins:60},event:'bgtype'},
  /* 포켓몬 로드 */
  rgwin:{c:'rogue',text:()=>'포켓몬 로드에서 전투 4번 이기기',goal:4,reward:{coins:50},event:'rgwin'},
  rgelite:{c:'rogue',text:()=>'포켓몬 로드에서 강적 1번 이기기',goal:1,reward:{coins:60},event:'rgelite'},
  rgboss:{c:'rogue',text:()=>'포켓몬 로드에서 보스 1번 이기기',goal:1,reward:{tickets:1},event:'rgboss'},
  /* (D2) 포커몬 · 지킴이 · 드래프트 — 판 끝에서 한 번에 셈 */
  pk:{c:'pk',text:()=>'포커몬 1판 끝까지 하기',goal:1,reward:{coins:50},event:'pk'},
  pkround:{c:'pk',text:()=>'포커몬에서 상대 3명 이기기',goal:3,reward:{coins:50},event:'pkround'},
  pkbadge:{c:'pk',text:()=>'포커몬에서 배지 1개 따기',goal:1,reward:{tickets:1},event:'pkbadge'},
  pkjoker:{c:'pk',text:()=>'포커몬에서 동료 4마리 모으기',goal:1,reward:{coins:40},event:'pkjoker'},
  gd:{c:'gd',text:()=>'포켓몬 지킴이 원정 1번 끝까지 하기',goal:1,reward:{coins:50},event:'gd'},
  gdwin:{c:'gd',text:()=>'포켓몬 지킴이에서 전투 3번 이기기',goal:3,reward:{coins:50},event:'gdwin'},
  gdkill:{c:'gd',text:()=>'포켓몬 지킴이에서 적 10마리 쓰러뜨리기',goal:10,reward:{coins:50},event:'gdkill'},
  ar:{c:'ar',text:()=>'드래프트 아레나 1판 끝까지 하기',goal:1,reward:{coins:50},event:'ar'},
  arwin:{c:'ar',text:()=>'드래프트 아레나에서 3번 이기기',goal:3,reward:{coins:50},event:'arwin'},
  ar5:{c:'ar',text:()=>'드래프트 아레나에서 5승 이상',goal:1,reward:{tickets:1},event:'ar5'},
  /* 모으기 · 퍼즐 */
  packs:{c:'misc',text:()=>'카드팩 2개 열기',goal:2,reward:{coins:40},event:'packs'},
  wonder:{c:'misc',text:()=>'골라 받기 1번 하기',goal:1,reward:{coins:30},event:'wonder'},
  craft:{c:'misc',text:()=>'가루로 카드 1장 만들기',goal:1,reward:{coins:30},event:'craft'},
  puzzle:{c:'misc',text:()=>'모험이나 연구소에서 퍼즐 1개 풀기',goal:1,reward:{coins:40},event:'puzzle'},
};
const DAILY_BONUS={tickets:1,wonder:1};
const today=()=>{const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;};
const rewardText=r=>[r.tickets?`🎫 팩 ${r.tickets}개`:'',r.coins?`🪙 ${r.coins}`:'',r.wonder?`🃏 골라 받기 ${r.wonder}번`:''].filter(Boolean).join(' + ');
function giveReward(r){SAVE.tickets+=r.tickets||0;SAVE.coins+=r.coins||0;if(r.wonder)SAVE.wonder.energy+=r.wonder;}
/* 같은 종류만 나오지 않게: 이미 뽑힌 종류(대전·전장·로그라이크·모으기)는 피해서 고른다 */
function newMission(exclude){
  const used=exclude.map(k=>MISSIONS[k]&&MISSIONS[k].c);
  const bgN=((SAVE.bg&&SAVE.bg.stats&&SAVE.bg.stats.games)||0),arN=((SAVE.arena&&SAVE.arena.stats&&SAVE.arena.stats.runs)||0),hasClear=Object.values(SAVE.clears||{}).some(v=>v>0);
  const skip=new Set();if(!hasClear)skip.add('hard');if(!bgN){skip.add('bgfirst');skip.add('bgtier');}if(!arN)skip.add('ar5');
  let keys=Object.keys(MISSIONS).filter(k=>!exclude.includes(k)&&!skip.has(k));
  if(!keys.length)keys=Object.keys(MISSIONS).filter(k=>!exclude.includes(k));
  const fresh=keys.filter(k=>!used.includes(MISSIONS[k].c));if(fresh.length)keys=fresh;
  const cats=[...new Set(keys.map(k=>MISSIONS[k].c))],cat=pick(cats);const k=pick(keys.filter(x=>MISSIONS[x].c===cat));
  const m={k,prog:0,claimed:false};
  if(k==='concept'){ // 가진 카드가 넉넉한 컨셉 중에서
    const ok=CONCEPTS.filter(c=>c.id!=='neutral'&&COLLECTIBLE.filter(x=>PA.cardConcept(x)===c.id).reduce((s,x)=>s+owned(x.id),0)>=10);
    m.p=(ok.length?pick(ok):CONCEPTS[0]).id;
  }
  return m;
}
function ensureDaily(){
  if(SAVE.daily&&SAVE.daily.date===today())return;
  const list=[];for(let i=0;i<3;i++)list.push(newMission(list.map(m=>m.k)));
  SAVE.daily={date:today(),list,rerolled:false,bonus:false};save();
}
const mDone=m=>m.prog>=MISSIONS[m.k].goal;
/* 대전이 끝나면 진행도를 올리고, 이번에 새로 끝난 미션 이름을 돌려준다 */
function missionBattle(r){
  ensureDaily();const done=[];
  for(const m of SAVE.daily.list){const d=MISSIONS[m.k];if(!d.battle||m.claimed||mDone(m))continue;
    m.prog=Math.min(d.goal,m.prog+d.battle(r,m));if(mDone(m))done.push(d.text(m));}
  save();return done;
}
function missionEvent(ev,n){
  ensureDaily();
  for(const m of SAVE.daily.list){const d=MISSIONS[m.k];if(d.event===ev&&!m.claimed)m.prog=Math.min(d.goal,m.prog+n);}
}
function claimMission(i){
  const m=SAVE.daily.list[i];if(!m||m.claimed||!mDone(m))return null;
  m.claimed=true;giveReward(MISSIONS[m.k].reward);
  let bonus=false;if(!SAVE.daily.bonus&&SAVE.daily.list.every(x=>x.claimed)){SAVE.daily.bonus=true;giveReward(DAILY_BONUS);bonus=true;}
  save();return{r:MISSIONS[m.k].reward,bonus};
}
function rerollMission(i){
  const m=SAVE.daily.list[i];if(!m||m.claimed||SAVE.daily.rerolled)return;
  SAVE.daily.list[i]=newMission(SAVE.daily.list.map(x=>x.k));SAVE.daily.rerolled=true;save();
}
const missionClaimable=()=>{ensureDaily();return SAVE.daily.list.some(m=>!m.claimed&&mDone(m));};

