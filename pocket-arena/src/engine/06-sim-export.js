/* ---------- 시뮬레이션: 두 덱을 AI끼리 한 판 ---------- */
function simGame(listA,listB,o={}){
  newGame(listA,{name:'B',list:listB,smart:o.smartB??2},{meSmart:o.smartA??2,quiet:true,first:o.first,aiBonus:o.bonusB});
  aiMulligan('me');aiMulligan('ai');
  let side=G.first;
  for(let turn=0;turn<80&&!G.over;turn++){
    startTurn(side);
    for(let k=0;k<40&&!G.over;k++){const a=aiNextAction(side);if(!a)break;if(!doAction(side,a))break;}
    if(!G.over)endTurn(side);
    G.fx=[];side=foe(side);
  }
  return{winner:G.over==='win'?'A':G.over==='lose'?'B':'draw',turns:G.turnNo,first:G.first==='me'?'A':'B',playedA:G.me.played,playedB:G.ai.played,hpA:G.me.hp,hpB:G.ai.hp};
}

root.PA={gymBonus,SKILLS,SKILL_COST,skillCheck,useSkill,aiSkill,listConcept,LEAGUE,LEAGUES,mulligan,aiMulligan,genOf,REGIONS,cardShort,effShort,costOf,hidden,BASIC_SET,effCost,cardConcept,buildDeck,CURVES,LEVELS,gymDeck,endTurn,J,TYPE_COLOR,CHART,typeMod,typeEff,CONCEPTS,conceptOf,POKEMON,TRAINERS,CARDS,COLLECTIBLE,STORY_CARDS,KIND_NAME,KIND_COLOR,RARITY,RORDER,KW,STATUS_HELP,effText,cardText,maxCopies,D,STARTERS,GYMS,
  MAX_HAND,MAX_BOARD,MAX_MANA,START_HP,get G(){return G;},set G(v){G=v;},setupPuzzle,puzzleStatus,ADVENTURE,RULE_INFO,LAB,seedRng,unseedRng,makeUnit,startTurn,playCheck,attackTargets,doAction,foe,typeOf,atkOf,maxHpOf,hpOf,has,canAttack,findUnit,parseT,
  newGame,draw,startTurn,playCheck,playCard,exchangeCheck,exchange,EXCHANGE_COST,attackTargets,attack,previewMod,aiChoosePlay,aiChooseAttack,aiNextAction,doAction,simGame};
})(typeof window!=='undefined'?window:globalThis);
