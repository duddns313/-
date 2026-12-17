/* ============================================================
   저장 도구: 버전 · 변환 · 상한 · 깨진 판 검사
   화면을 모르는 순수 함수만 둔다 (tools/test/save.test.js 가 이 파일만 따로 읽어 시험)
   ============================================================ */
const SAVE_VER=1;
/* 기록·로그 개수 상한 (값은 각 모드에 있던 그대로) */
const LIMITS={statQ:500,hist:20,histLogs:3,broken:3,bgHist:20,fightLogs:3};
/* 버전별 변환: MIGRATIONS[n] 은 n → n+1. 더하기만 하고 지우지 않는다.
   X = {grantBasics(s), BASIC_VERSION, STARTERS, CARDS} (시험에서는 흉내 낸 것을 넘긴다) */
const MIGRATIONS=[
  /* 0 → 1: 예전 load() · migrate() 안에 있던 보정을 그대로 옮김 */
  (s,X)=>{
    if(!s.clears){s.clears={};for(const k in s.badges||{})if(s.badges[k])s.clears[k]=1;}
    if(!s.pack)s.pack='char';
    if(s.clears.blue&&!s.clears.league)s.clears.league=s.clears.blue;
    if(s.run&&!s.run.league)s.run.league='kanto';
    if(!s.fresh&&s.basicV===1){X.grantBasics(s);s.notice='2세대 포켓몬이 들어왔어요! 새 기본 카드(치코리타·브케인·리아코·델빌·메리프·마릴)를 2장씩 받았어요. 새 컨셉 🌑 기습(악)과 ⚙️ 철벽(강철)도 생겼어요.';X.dirty=1;}
    if(!s.fresh&&s.basicV!==X.BASIC_VERSION){
      X.grantBasics(s);
      // 모험 카드는 모험 전용: 예전에 덱에 넣어 둔 것은 빼 둔다(모험 보스전에서는 자동으로 함께 싸움)
      for(const d of s.decks||[])if(d.list.some(id=>X.CARDS[id]&&X.CARDS[id].story))d.list=d.list.filter(id=>!(X.CARDS[id]&&X.CARDS[id].story));
      for(const d of Object.values(X.STARTERS)){const nm=`${d.name} (새 기본)`;if(!s.decks.some(x=>x.name===nm)&&s.decks.length<8)s.decks.push({name:nm,list:[...d.list]});}
      s.notice='기본 카드를 더 받았어요! 스타터 덱 3종의 카드와 기본 카드 세트 39종을 2장씩 받았고, 상성 대비 카드가 들어간 새 기본 덱 3개를 덱 목록에 넣었어요. (불꽃 덱에는 이슬을 상대할 전기 카드가 있어요)';
      X.dirty=1;
    }
  },
];
/* 저장을 지금 버전으로. 더 높은 버전이면 건드리지 않고 {ro:true} */
/* 새 필드 기본값 (없을 때만 넣음 — 지우거나 이름 바꾸지 않음) */
const SAVE_DEFAULTS={lastMode:null,speed:1};
function upgradeSave(s,X){
  const v=s.sv|0;if(v>SAVE_VER)return{ro:true,from:v};
  for(let i=v;i<SAVE_VER;i++)MIGRATIONS[i](s,X);
  for(const k in SAVE_DEFAULTS)if(!(k in s))s[k]=SAVE_DEFAULTS[k];
  s.sv=SAVE_VER;return{ro:false,from:v};
}
/* 이어하기 전 판 검사: 판 안의 번호가 지금 데이터에 없으면 깨진 판.
   D = {rg:{card,relic,starters}, bg:{card,trainers}, pk:{joker}, ar:{cards}, gd:{mons,squads}} (없는 모드는 건너뜀) */
const RUN_SLOTS=[
  {m:'rg',name:'포켓몬 로드',get:s=>s.rogue&&s.rogue.run,clear:s=>{s.rogue.run=null;},
    bad:(r,D)=>!D.starters.includes(r.starter)||(r.deck||[]).some(c=>!D.card[c&&c.id])||(r.relics||[]).some(x=>!D.relic[typeof x==='string'?x:x&&x.id])},
  {m:'bg',name:'포켓몬 전장',get:s=>s.bg&&s.bg.game,clear:s=>{s.bg.game=null;},
    bad:(g,D)=>(g.players||[]).some(P=>(P.tr&&!D.trainers.includes(P.tr))||[...(P.board||[]),...(P.hand||[]),...(P.shop||[])].some(m=>!D.card[m&&m.id]))},
  {m:'pk',name:'포커몬',get:s=>s.pk&&s.pk.run,clear:s=>{s.pk.run=null;},
    bad:(r,D)=>(r.jokers||[]).some(j=>!D.joker[j&&j.id])},
  {m:'ar',name:'드래프트 아레나',get:s=>s.arena&&s.arena.run,clear:s=>{s.arena.run=null;},
    bad:(r,D)=>[...((r.draft&&r.draft.list)||[]),...(r.deck||[])].some(id=>!D.cards[id])},
  {m:'gd',name:'포켓몬 지킴이',get:s=>s.gd&&s.gd.run,clear:s=>{s.gd.run=null;},
    bad:(r,D)=>!D.squads.includes(r.squad)||(r.mons||[]).some(m=>!D.mons[m&&m.k])},
];
function checkRuns(s,D){
  const out=[];
  for(const sl of RUN_SLOTS){if(!D[sl.m])continue;let r;try{r=sl.get(s);}catch(e){continue;}if(!r)continue;
    let bad;try{bad=sl.bad(r,D[sl.m]);}catch(e){bad=true;}
    if(!bad)continue;
    const B=s.broken||(s.broken=[]);B.unshift({m:sl.m,t:Date.now(),run:r});if(B.length>LIMITS.broken)B.length=LIMITS.broken;
    sl.clear(s);out.push(sl.name);}
  return out;
}
/* 오래된 기록부터 로그만 뗀다 (기록 줄 자체는 남김) */
function trimLogs(s){
  const cut=(hist,keep)=>{(hist||[]).forEach((h,i)=>{if(i>=keep&&h){delete h.logs;delete h.flogs;}});};
  if(s.arena)cut(s.arena.hist,LIMITS.histLogs);
  if(s.gd)cut(s.gd.hist,LIMITS.histLogs);
  if(s.bg)cut(s.bg.hist,LIMITS.histLogs);
  if(s.statQ&&s.statQ.length>LIMITS.statQ)s.statQ.splice(0,s.statQ.length-LIMITS.statQ);
}
