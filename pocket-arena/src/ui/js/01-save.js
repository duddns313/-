/* ============================================================
   저장 · 수집 · 뽑기
   ============================================================ */
const SAVE_KEY='pocket-arena-v2',OLD_KEY='pocket-arena-v1';
// 난이도 ★n을 처음 깨면 팩 n개 + 코인 50n, 다시 이기면 코인 20n
/* 보상 곡선 (v23): 도감이 ★1 전부 ≈ 60% · ★2 ≈ 75% · ★3 ≈ 90% · ★4 ≈ 100%(가루 포함)가 되도록.
   높은 별의 첫 클리어·승리 코인을 줄였다. 매일 무료 팩·미션은 그대로 */
const GYM_TIX=lv=>[0,1,1,2,2][lv],GYM_COIN=lv=>30*lv,WIN_COIN=lv=>10+5*lv,LEAGUE_TIX=lv=>lv,LEAGUE_COIN=lv=>60*lv;
/* (D3) 로드 판 끝 계정 코인 = 도달 층 × 3 (층 = (막-1)×16 + 그 막 층, 최대 48) */
const RG_FLOOR_COIN=3,rgFloors=run=>((run.act||1)-1)*16+(run.floor||0),rgRunCoin=run=>RG_FLOOR_COIN*rgFloors(run);
const ECON={pack:100,clearCoin:50,win:20,lose:15,start:300,freeEvery:6*3600*1000,freeMax:2,pity:40};
const CRAFT={C:30,U:80,R:200,E:500,L:1000},DUST={C:5,U:15,R:40,E:100,L:250},DUPCOIN={C:2,U:5,R:10,E:25,L:50};
function load(){
  let s=null;try{s=JSON.parse(localStorage.getItem(SAVE_KEY));}catch(e){console.warn('save read',e);}
  if(s&&s.collection)return s;
  let old={};try{old=JSON.parse(localStorage.getItem(OLD_KEY))||{};}catch(e){console.warn('old save read',e);}
  return{fresh:true,coins:ECON.start,dust:0,tickets:0,collection:{},decks:[],active:0,badges:old.badges||{},clears:Object.fromEntries(Object.keys(old.badges||{}).map(k=>[k,1])),pack:'char',freeReady:ECON.freeMax,freeClock:Date.now(),pity:0};
}
let SAVE=load();if(SAVE.calm)document.body.classList.add("calm");
/* 이 기기에 마지막으로 저장된 때 — 화면을 그리며 바로 다시 저장하기 전에 기억해 둔다 */
const BOOT_TS=SAVE.ts||0,BOOT_FRESH=!!SAVE.fresh;
/* 저장: 부르는 곳은 그대로 save(). 안에서 약 0.3초 모았다가 한 번 쓴다.
   화면이 숨겨지거나 페이지를 나갈 때, 보상 직후(saveNow)에는 바로 쓴다. 클라우드는 cloudPush(1.5초 모으기) 그대로 */
const SAVEQ={t:0,warn:{}};
let SAVE_RO=false; /* 더 높은 버전 저장을 열었을 때: 읽기만, 덮어쓰지 않음 */
function save(){SAVE.ts=Date.now();if(SAVEQ.t)return;SAVEQ.t=setTimeout(saveNow,300);}
function saveNow(){clearTimeout(SAVEQ.t);SAVEQ.t=0;if(SAVE_RO){saveWarn('ro',true);return;}
  SAVE.ts=SAVE.ts||Date.now();
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(SAVE));saveWarn('local',false);}catch(e){console.warn('save write',e);saveWarn('local',true);}
  cloudPush();}
/* ⚠ 표시: 같은 실패는 한 번만 켜고, 다음에 성공하면 끈다 (창 없음) */
function saveWarn(kind,on){if(!!SAVEQ.warn[kind]===!!on)return;if(on)SAVEQ.warn[kind]=1;else delete SAVEQ.warn[kind];saveMarkDraw();}
function saveMarkDraw(){const el=document.getElementById('cCloud');if(!el)return;const w=Object.keys(SAVEQ.warn);
  if(w.length){el.hidden=false;el.textContent='⚠️';el.title=w.includes('ro')?'더 새 버전의 저장이라 읽기만 해요':w.includes('local')?'이 기기에 저장 실패':'계정 저장 실패 (이 기기에는 저장됨)';}
  else if(typeof CLOUD!=='undefined'&&CLOUD.ok){el.hidden=false;el.textContent='☁️';el.title='계정에 저장됨';}
  else el.hidden=true;}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&SAVEQ.t)saveNow();});
addEventListener('pagehide',()=>{if(SAVEQ.t)saveNow();});
const saveSizeKB=()=>{try{return Math.round(new Blob([JSON.stringify(SAVE)]).size/1024);}catch(e){return 0;}};
