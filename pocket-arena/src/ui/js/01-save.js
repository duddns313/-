/* ============================================================
   저장 · 수집 · 뽑기
   ============================================================ */
const SAVE_KEY='pocket-arena-v2',OLD_KEY='pocket-arena-v1';
// 난이도 ★n을 처음 깨면 팩 n개 + 코인 50n, 다시 이기면 코인 20n
/* 보상 곡선 (v23): 도감이 ★1 전부 ≈ 60% · ★2 ≈ 75% · ★3 ≈ 90% · ★4 ≈ 100%(가루 포함)가 되도록.
   높은 별의 첫 클리어·승리 코인을 줄였다. 매일 무료 팩·미션은 그대로 */
const GYM_TIX=lv=>[0,1,1,2,2][lv],GYM_COIN=lv=>30*lv,WIN_COIN=lv=>10+5*lv,LEAGUE_TIX=lv=>lv,LEAGUE_COIN=lv=>60*lv;
const ECON={pack:100,clearCoin:50,win:20,lose:15,start:300,freeEvery:6*3600*1000,freeMax:2,pity:40};
const CRAFT={C:30,U:80,R:200,E:500,L:1000},DUST={C:5,U:15,R:40,E:100,L:250},DUPCOIN={C:2,U:5,R:10,E:25,L:50};
function load(){
  let s=null;try{s=JSON.parse(localStorage.getItem(SAVE_KEY));}catch(e){}
  if(s&&s.collection){if(!s.clears){s.clears={};for(const k in s.badges||{})if(s.badges[k])s.clears[k]=1;}if(!s.pack)s.pack='char';return s;}
  let old={};try{old=JSON.parse(localStorage.getItem(OLD_KEY))||{};}catch(e){}
  return{fresh:true,coins:ECON.start,dust:0,tickets:0,collection:{},decks:[],active:0,badges:old.badges||{},clears:Object.fromEntries(Object.keys(old.badges||{}).map(k=>[k,1])),pack:'char',freeReady:ECON.freeMax,freeClock:Date.now(),pity:0};
}
let SAVE=load();if(SAVE.calm)document.body.classList.add("calm");
/* 이 기기에 마지막으로 저장된 때 — 화면을 그리며 바로 다시 저장하기 전에 기억해 둔다 */
const BOOT_TS=SAVE.ts||0,BOOT_FRESH=!!SAVE.fresh;
function save(){SAVE.ts=Date.now();try{localStorage.setItem(SAVE_KEY,JSON.stringify(SAVE));}catch(e){}cloudPush();}
