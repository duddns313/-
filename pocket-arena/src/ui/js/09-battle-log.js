/* ---------- 전투 기록: 끝난 대전을 내 계정의 개인 칸에 남긴다 (최근 200판, 분석용) ---------- */
function recordBattle(win){
  if(!CLOUD.db||!CLOUD.uid||!G)return;
  const gym=G.gymRef||G.gym,n=SAVE.logN=(SAVE.logN||0)+1;
  const deck={};(G.myList||[]).forEach(id=>deck[id]=(deck[id]||0)+1);
  const rec={v:1,ts:Date.now(),n,gym:gym.id,level:G.level||1,deckName:G.deckName||'',deckConcept:deckConcept({list:G.myList||[]}),
    result:win?'win':G.surrendered?'surrender':'lose',turns:G.turnNo,first:G.first,
    hp:{me:G.me.hp,ai:G.ai.hp},armor:{me:G.me.armor,ai:G.ai.armor},
    deck,played:{me:G.me.played,ai:G.ai.played},stats:{me:G.me.stats,ai:G.ai.stats},
    log:(G.full||[]).join('\n').slice(-60000)};
  CLOUD.db.doc('data/users/'+CLOUD.uid+'/battle-'+String(n%200).padStart(3,'0')).set(rec).catch(e=>console.warn('battle log',e));
}

