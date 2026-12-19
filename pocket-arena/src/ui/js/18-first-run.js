/* ---------- 첫 실행: 스타터 덱 고르기 ---------- */
function firstRun(){
  $('#home').hidden=false;$('#tabs').hidden=true;
  UI.gainTo($('#cCoin'),SAVE.coins,'coin');$('#cDust').textContent=SAVE.dust;
  const V=$('#view');
  V.innerHTML=`<div class="welcome"><div class="mons"><img class="spr" src="${spr(4)}" alt=""><img class="spr" src="${spr(7)}" alt=""><img class="spr" src="${spr(1)}" alt=""></div>
      <h1>포켓 아레나</h1><p>포켓몬 카드로 관동의 관장 9명에게 도전해요. 첫 덱을 고른 덱으로 시작하고, 스타터 덱 3종 · 기본 카드 세트 · 🪙${ECON.start} · 무료 카드팩 ${ECON.freeMax}개를 모두 받아요.</p></div>
    <div style="display:flex;flex-direction:column;gap:10px">${Object.entries(STARTERS).map(([k,d])=>{const c=CONCEPTS.find(x=>x.id===d.concept);
      return `<button type="button" class="starter" data-st="${k}" style="--c:${conceptColor(d.concept)}"><img class="spr" src="${spr(CARDS[d.lead].dex)}" alt=""><span class="sti"><b>${d.name}</b><small>${c.icon} ${c.name} — ${c.desc}</small></span><span class="pick">고르기</span></button>`;}).join('')}</div>
    <p class="hint" style="text-align:center">원작처럼 첫 관장 웅(바위)은 불꽃 덱에게 조금 어려워요.</p>`;
  V.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.st,d=STARTERS[k];
    grantBasics();
    SAVE.decks=[k,...Object.keys(STARTERS).filter(x=>x!==k)].map(x=>({name:STARTERS[x].name,list:[...STARTERS[x].list]}));SAVE.active=0;delete SAVE.fresh;save();
    $('#tabs').hidden=false;showHome('packs');
    toastBox(`${J.eul(d.name)} 골랐어요! 다른 스타터 덱 2개와 기본 카드 세트도 함께 받았어요. 막히는 관장이 있으면 덱을 바꿔 도전해 보세요. 먼저 무료 카드팩을 열어 볼까요?`);
  });
}
// 정지 그림 묶음을 받은 뒤 첫 화면을 그린다(깨진 그림이 잠깐 보이지 않게). 늦으면 1.5초 뒤 그냥 시작
Promise.race([SPR_READY,new Promise(r=>setTimeout(r,1500))]).then(()=>{if(SAVE.fresh)firstRun();else{showHome('battle');if(SAVE.notice){toastBox(SAVE.notice);delete SAVE.notice;save();}}});
cloudInit();
UI.bindSpeed($("#game"));document.querySelectorAll("[data-ic]").forEach(e=>{e.innerHTML=UI.ic(e.dataset.ic);});
window.__arena={saveCode,saveCodeShort,saveUncode,saveExport,saveImport,soundSheet,saveNow,rgDaySheet,bgDayItem,gdDayItem,pkNew,rgStartRun,rgEnd,RGS,bgNextUnl,pkNextUnl,gdNextUnl,PKS,missionEvent,ensureDaily,claimMission,rerollMission,MISSIONS,rgRunCoin,rgRecBoard,bgRecBoard,pkRecBoard,gdRecBoard,arRecBoard,rgLogSheet,bgLogSheet,bgFightLines,bgDmgParts,pkLogSheet,arLogSheet,gdLogSheet,arResult,gdAfter,UI,devCrash:UI.devCrash,SND,migrate,saveNow,saveWarn,SAVEQ,get SAVE_RO(){return SAVE_RO;},saveSizeKB,checkRuns,gdHome,gdRoute,GDS,gdBattle,gdTap,gdEndTurn,arHome,arRoute,AR,arResult,MISSIONS,statLog,ensureDaily,pkHome,pkOver,pkWon,pkShop,pkSetup,pkDex,pkPlay,pkRoute,PKS,get SAVE(){return SAVE;},gainCard,bgHome,bgRecruit,bgOver,BGS,get BG(){return window.BG;},get rgBusy(){return RGbusy;},typeBurst,rogueHome,rgEnd,rgBossWin,rgShop,rgRest,rgDeckView,rgEncyclopedia,rgRegionPick,rgUnlockSheet,rgStarterPick,rgEventFn:()=>rgEvent(),rgBlessing,rgMap,rgCombat,rgEnter,RGS,get RG(){return window.RG;},anm,spr,fixImgs,startStage,chOf,get G(){return G;},get SAVE(){return SAVE;},PA,act,aiTurn,openPack,deckCheck,startBattle,showHome,levelSheet,revealPack};
})();
