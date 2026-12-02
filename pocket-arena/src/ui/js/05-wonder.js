/* ============================================================
   골라 받기 (포켓몬 포켓처럼: 다른 트레이너가 연 팩 5장 중 뒤집어 섞은 1장을 고른다)
   ============================================================ */
const WONDER={every:3*3600*1000,max:2,offers:3,rotate:6*3600*1000};
const WONDER_WHO=['반바지 꼬마','짧은치마','등산가','캠프보이','아가씨','낚시꾼','곤충채집 소년','이과계 남자','엘리트 트레이너','사이킥'];
function refreshWonder(){
  if(!SAVE.wonder)SAVE.wonder={energy:WONDER.max,clock:Date.now(),offers:[]};
  const w=SAVE.wonder,now=Date.now();
  if(w.energy>=WONDER.max)w.clock=now;
  else{while(w.energy<WONDER.max&&now-w.clock>=WONDER.every){w.energy++;w.clock+=WONDER.every;}if(w.energy>=WONDER.max)w.clock=now;}
  // 로테이션: 6시간마다 목록이 통째로 바뀐다 (안 고른 것도). 새 목록은 내가 없는 카드가 많은 쪽으로 몇 번 굴려 고른다
  if(!w.rot||now-w.rot>=WONDER.rotate){w.offers=[];w.rot=now-((now-(w.rot||now))%WONDER.rotate);}
  const fresh=()=>{let best=null,bs=-1;for(let k=0;k<6;k++){const pk=pick(PACKS),cards=rollPackCards(pk.id,false),s=cards.filter(id=>!owned(id)).length*10+Math.max(...cards.map(id=>RORDER.indexOf(CARDS[id].r)));if(s>bs){bs=s;best={pack:pk.id,who:pick(WONDER_WHO),cards};}}return best;};
  while(w.offers.length<WONDER.offers)w.offers.push(fresh());
}

