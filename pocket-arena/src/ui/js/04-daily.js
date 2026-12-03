/* ============================================================
   일일 미션 (하스스톤 퀘스트처럼: 매일 3개, 하루 1번 바꾸기, 3개 다 깨면 보너스)
   ============================================================ */
const MISSIONS={
  win3:{text:()=>'대전에서 3번 이기기',goal:3,reward:{tickets:1},battle:r=>r.win?1:0},
  concept:{text:m=>{const c=CONCEPTS.find(x=>x.id===m.p);return `${c.icon} ${c.name} 카드 12장 내기`;},goal:12,reward:{coins:60},battle:(r,m)=>r.played.filter(id=>PA.cardConcept(CARDS[id])===m.p).length},
  evolve:{text:()=>'포켓몬 6번 진화시키기',goal:6,reward:{coins:50},battle:r=>r.stats.evolve},
  kills:{text:()=>'상대 포켓몬 15마리 쓰러뜨리기',goal:15,reward:{coins:50},battle:r=>r.stats.kills},
  face:{text:()=>'상대 트레이너에게 피해 60 주기',goal:60,reward:{coins:50},battle:r=>r.stats.faceDmg},
  moves:{text:()=>'기술 카드 8장 쓰기',goal:8,reward:{coins:50},battle:r=>r.played.filter(id=>CARDS[id].kind==='move').length},
  support:{text:()=>'서포터 카드 4장 쓰기',goal:4,reward:{coins:40},battle:r=>r.played.filter(id=>CARDS[id].kind==='supporter').length},
  hard:{text:()=>'★2 이상 관장 1번 이기기',goal:1,reward:{tickets:1},battle:r=>r.win&&r.level>=2?1:0},
  packs:{text:()=>'카드팩 2개 열기',goal:2,reward:{coins:40},event:'packs'},
  wonder:{text:()=>'골라 받기 1번 하기',goal:1,reward:{coins:30},event:'wonder'},
  bg:{text:()=>'포켓몬 전장 1판 끝까지 하기',goal:1,reward:{coins:50},event:'bg'},
  bgtop4:{text:()=>'포켓몬 전장에서 4등 안에 들기',goal:1,reward:{tickets:1},event:'bgtop4'},
  bgevo:{text:()=>'포켓몬 전장에서 진화 3번 하기',goal:3,reward:{coins:50},event:'bgevo'},
};
const DAILY_BONUS={tickets:1,wonder:1};
const today=()=>{const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;};
const rewardText=r=>[r.tickets?`🎫 팩 ${r.tickets}개`:'',r.coins?`🪙 ${r.coins}`:'',r.wonder?`🃏 골라 받기 ${r.wonder}번`:''].filter(Boolean).join(' + ');
function giveReward(r){SAVE.tickets+=r.tickets||0;SAVE.coins+=r.coins||0;if(r.wonder)SAVE.wonder.energy+=r.wonder;}
function newMission(exclude){
  const keys=Object.keys(MISSIONS).filter(k=>!exclude.includes(k));const k=pick(keys);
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

