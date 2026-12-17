/* ---------- 클라우드 저장: 브라우저 저장소는 지워질 수 있어서, 내 계정의 개인 저장 칸에도 둔다 ----------
   data/users/<내 id>/save 는 나만 읽고 쓴다. 더 최근에 저장된 쪽을 쓴다. */
const CLOUD={ref:null,busy:false,again:false,t:0,pending:null};
function cloudPush(){if(!CLOUD.ref)return;clearTimeout(CLOUD.t);CLOUD.t=setTimeout(cloudWrite,1500);}
async function cloudWrite(){
  if(!CLOUD.ref||SAVE.fresh||SAVE_RO)return;
  if(CLOUD.busy){CLOUD.again=true;return;}
  CLOUD.busy=true;
  try{await CLOUD.ref.set({json:JSON.stringify(SAVE),ts:SAVE.ts||Date.now()});cloudMark(true);}catch(e){cloudMark(false);}
  CLOUD.busy=false;if(CLOUD.again){CLOUD.again=false;cloudWrite();}
}
function cloudMark(ok){if(ok)CLOUD.ok=1;saveWarn('cloud',!ok);saveMarkDraw();}
function adoptSave(s){
  SAVE=s;document.body.classList.toggle("calm",!!SAVE.calm);
  migrate();saveNow();closeLayer();$('#tabs').hidden=false;showHome('battle');
  const cards=Object.values(SAVE.collection).reduce((a,b)=>a+b,0),badges=Object.keys(SAVE.clears||{}).length;
  toastBox(`계정에 저장된 진행을 불러왔어요! (카드 ${cards}장 · 클리어 ${badges}곳)`);cloudMark(true);
}
async function cloudInit(){
  if(!window.claude||!window.claude.use)return;
  const within=p=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),10000))]);
  try{
    const [user,db]=await Promise.all([claude.use('user'),claude.use('db')]);
    if(!user||!db)return;
    const uid=await within(user.id());if(!uid)return;
    const ref=db.doc('data/users/'+uid+'/save');
    const snap=await within(ref.get());if(!snap)return;
    CLOUD.ref=ref;CLOUD.db=db;CLOUD.uid=uid;setTimeout(statFlush,3000);
    let cloud=null;if(snap.exists){try{cloud=JSON.parse(snap.data().json);}catch(e){console.warn('cloud parse',e);}}
    if(cloud&&(!cloud.collection||cloud.fresh||(cloud.sv|0)>SAVE_VER))cloud=null;
    /* 진행이 확실히 더 많은 쪽(클리어·카드 수)을 먼저 보고, 비슷하면 더 최근 저장을 쓴다 */
    const score=s=>Object.keys(s.clears||{}).length*1000+Object.values(s.collection||{}).reduce((a,b)=>a+b,0);
    const diff=cloud?score(cloud)-score(SAVE):0;
    const useCloud=cloud&&(BOOT_FRESH||diff>5||(diff>=-5&&(cloud.ts||0)>BOOT_TS));
    /* 밀려나는 저장은 지우지 않고 backup 칸에 남겨 둔다 */
    const backup=s=>{if(s&&!s.fresh)db.doc('data/users/'+uid+'/backup').set({json:JSON.stringify(s),ts:s.ts||0}).catch(e=>console.warn('backup',e));};
    if(useCloud){backup(BOOT_FRESH?null:SAVE);if(G&&!G.over)CLOUD.pending=cloud;else adoptSave(cloud);}
    else{if(cloud&&diff!==0)backup(cloud);if(!SAVE.fresh)cloudWrite();}
  }catch(e){console.warn('cloudInit',e);}
}
const owned=id=>SAVE.collection[id]||0;
/* 기본 카드 지급: 스타터 덱 3종의 카드 + 기본 카드 세트 2장씩 (한 번만) */
const BASIC_VERSION=2;
function grantBasics(){
  const add=(id,n)=>{SAVE.collection[id]=Math.min(maxCopies(id),owned(id)+n);};
  Object.values(STARTERS).forEach(d=>{const cnt={};d.list.forEach(id=>cnt[id]=(cnt[id]||0)+1);for(const id in cnt)SAVE.collection[id]=Math.max(owned(id),Math.min(maxCopies(id),cnt[id]));});
  PA.BASIC_SET.forEach(id=>add(id,2));
  SAVE.basicV=BASIC_VERSION;
}
// 저장 변환: 버전별 목록(01a-savekit.js MIGRATIONS)을 차례로. 더 높은 버전 저장은 읽기만
function migrate(){
  const X={grantBasics:()=>grantBasics(),BASIC_VERSION,STARTERS,CARDS,dirty:0};
  const r=upgradeSave(SAVE,X);SAVE_RO=r.ro;if(r.ro)saveWarn('ro',true);else if(X.dirty)save();
  if(!r.ro){const D={ar:{cards:CARDS}};
    if(window.RG)D.rg={card:RG.CARD,relic:RG.RELICS,starters:RG.STARTERS.map(x=>x.id)};
    if(window.BG)D.bg={card:BG.CARD,trainers:BG.TRAINERS.map(t=>t.id)};
    if(window.PK)D.pk={joker:PK.JOKER};
    if(window.GD)D.gd={mons:GD.M,squads:GD.SQUADS.map(x=>x.id)};
    const broken=checkRuns(SAVE,D);if(broken.length){SAVE.notice=(SAVE.notice?SAVE.notice+' ':'')+`⚠ ${broken.join('·')}: 이어할 수 없는 판이라 끝냈어요.`;save();}}
}
migrate();
/* 카드 1장을 얻는다. 덱에 넣을 수 있는 수(2장, 전설 1장)를 넘으면 가루로 바꾼다 */
function gainCard(id){
  const fin=rollFin(CARDS[id]),finNew=addFin(id,fin);
  if(owned(id)<maxCopies(id)){const isNew=!owned(id);SAVE.collection[id]=owned(id)+1;return{id,isNew,dust:0,coin:0,fin,finNew};}
  /* 중복: 가루 + 코인 조금 */
  const d=DUST[CARDS[id].r],co=DUPCOIN[CARDS[id].r]||0;SAVE.dust+=d;SAVE.coins+=co;return{id,isNew:false,dust:d,coin:co,fin,finNew};
}

/* ---------- 판 결과 누적 기록 (나중에 밸런스 분석용) ----------
   판이 끝날 때마다 짧은 요약 한 줄을 남긴다. 계정 저장소 data/users/<내 id>/stats<N> 에 약 800판씩 묶어 쌓고,
   못 보낸 줄은 기기 저장(SAVE.statQ, 최대 500줄)에 모아 두었다가 다음에 보낸다. 저장 파일(save)은 커지지 않는다. */
function statLog(rec){try{rec.t=Date.now();const q=SAVE.statQ||(SAVE.statQ=[]);q.push(rec);if(q.length>LIMITS.statQ)q.splice(0,q.length-LIMITS.statQ);save();statFlush();}catch(e){console.warn('statLog',e);}}
async function statFlush(){
  if(!CLOUD.db||CLOUD.sBusy||!(SAVE.statQ||[]).length)return;CLOUD.sBusy=true;
  const q=SAVE.statQ.slice(),data={};q.forEach((r,i)=>{data['r'+r.t+'_'+r.m+i]=r;});
  const put=async b=>{const ref=CLOUD.db.doc('data/users/'+CLOUD.uid+'/stats'+b);
    try{await ref.update(data);return b;}catch(e){if(!e||e.code!=='invalid_argument')throw e;}
    const snap=await ref.get();if(snap.exists)return put(b+1); /* 묶음이 꽉 찼으면 다음 묶음으로 (덮어쓰지 않음) */
    await ref.set(data);return b;};
  try{const b=await put(SAVE.statB||0);SAVE.statQ=SAVE.statQ.slice(q.length);SAVE.statC=(b===(SAVE.statB||0)?SAVE.statC||0:0)+q.length;SAVE.statB=b;if(SAVE.statC>=800){SAVE.statB=b+1;SAVE.statC=0;}save();}catch(e){console.warn('statFlush',e);}
  CLOUD.sBusy=false;}
