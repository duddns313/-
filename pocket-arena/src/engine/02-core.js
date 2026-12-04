/* ============================================================
   게임 엔진 (상태 G만 바꾼다)
   ============================================================ */
const MAX_HAND=10,MAX_BOARD=5,MAX_MANA=10,START_HP=30;
let G=null,UID=0;
const foe=s=>s==='me'?'ai':'me';
const typeOf=u=>CARDS[u.id].type;
const STADIUM_ATK={powerplant:'전기',tower:'고스트',dojo:'격투',dragonsden:'드래곤',hideout:'악'};
function stadiumAtk(u){if(!G.stadium)return 0;return STADIUM_ATK[G.stadium]===typeOf(u)?1:0;}
const TOOL_KW={muscleband:'rage',toxicorb:'poison',metalcoat:'tough',blackglasses:'stealth'};
function toolBonus(u){
  if(u.tool==='choiceband')return{a:2,h:0};
  if(u.tool==='muscleband')return{a:1,h:0};
  if(u.tool==='dragonfang')return typeOf(u)==='드래곤'?{a:2,h:2}:{a:1,h:1};
  if(u.tool==='metalcoat')return{a:0,h:2};
  if(u.tool==='blackglasses')return{a:1,h:0};
  return{a:0,h:0};
}
const handAtkOf=u=>{const c=CARDS[u.id];if(!c.handAtk)return 0;const f=findUnit(u.uid);return f&&G[f.side].hand.length>=6?c.handAtk:0;};
const atkOf=u=>Math.max(0,CARDS[u.id].atk+u.atkB+u.tmp+toolBonus(u).a+stadiumAtk(u)+handAtkOf(u));
const maxHpOf=u=>CARDS[u.id].hp+u.hpB+toolBonus(u).h+(G.stadium==='pewter'&&['바위','땅'].includes(typeOf(u))?2:0)+(G.stadium==='lighthouse'&&typeOf(u)==='강철'?2:0)+(G.stadium==='icepath'&&typeOf(u)==='얼음'?2:0)+(G.stadium==='nationalpark'&&typeOf(u)==='벌레'?1:0);
const hpOf=u=>maxHpOf(u)-u.dmg;
const has=(u,k)=>CARDS[u.id].kw.includes(k)||u.kwX.includes(k)||TOOL_KW[u.tool]===k;
const hidden=u=>has(u,'stealth')&&!u.revealed;
const canAttack=u=>u.attacks>0&&!u.sick&&!u.iced&&atkOf(u)>0&&hpOf(u)>0;
const findUnit=uid=>{for(const s of ['me','ai']){const u=G[s].board.find(x=>x.uid===uid);if(u)return{u,side:s};}return null;};
const parseT=t=>{const [k,v]=t.split(':');return k==='face'?{face:v}:{uid:+v};};
const who=s=>s==='me'?'나':G[s].name;
function log(text,w){if(G.quiet)return;G.log.push({text,who:w});if(G.log.length>100)G.log.shift();G.full.push(text);if(G.full.length>900)G.full.shift();}
/* 분석용 기록: 턴마다 양쪽 상태를 한 줄로 남긴다 (화면 기록에는 안 보임) */
function snapLog(){if(G.quiet)return;
  const side=s=>{const p=G[s];return `${s==='me'?'나':'적'} HP${p.hp}${p.armor?'+'+p.armor:''} 마나${p.maxMana} 손${p.hand.length} 덱${p.deck.length} [${p.board.map(u=>`${CARDS[u.id].name}${atkOf(u)}/${hpOf(u)}${u.frozen?'❄':''}`).join(', ')}]`;};
  G.full.push(`#${G.turnNo} ${G.turn==='me'?'내 턴':'적 턴'} | ${side('me')} | ${side('ai')}`);}
function fx(target,text,cls='',data=null){if(!G.quiet)G.fx.push({target,text,cls,data});}

/* ---------- 트리거: "~할 때마다" 능력 ----------
   ev: 일어난 일, subject: 그 일의 대상 포켓몬. 연쇄가 끝없이 이어지지 않도록 깊이를 제한한다. */
const sideOf=u=>{const f=findUnit(u.uid);return f?f.side:null;};
function emit(side,ev,subject){
  if(!G||G.over&&ev!=='turnEnd')return;
  if((G.depth||0)>6)return;
  G.depth=(G.depth||0)+1;
  try{
    for(const u of [...G[side].board]){
      const c=CARDS[u.id];if(!c.tr||hpOf(u)<=0)continue;
      for(const t of c.tr){
        if(t.on!==ev)continue;
        if((ev==='selfDamaged'||ev==='selfAttack')&&subject!==u)continue;
        if((ev==='allySummon'||ev==='allyDeath')&&subject===u)continue;
        if(t.kinds&&!(subject&&t.kinds.includes(subject.kind)))continue;
        if(t.type&&subject&&subject.uid&&typeOf(subject)!==t.type)continue;
        if(t.handMax!=null&&G[side].hand.length>t.handMax)continue;
        if(ev==='healed'){if(u.healT===G.turnNo)continue;u.healT=G.turnNo;}
        fx('u:'+u.uid,c.name.replace(/^.+의 /,'')+'!','info');
        runEffects(t.fx,side,null,u,c.type);
      }
    }
  }finally{G.depth--;}
}
function endTurn(side){emit(side,'turnEnd');
  // 규칙 '로켓단': 내 턴이 끝날 때 공격력이 가장 높은 내 포켓몬(같으면 왼쪽)을 빼앗아 간다
  if(G.rules&&G.rules.includes('rocket')&&side==='me'&&!G.rocketUsed){const b=G.me.board.filter(u=>hpOf(u)>0);
    if(b.length&&G.ai.board.length<MAX_BOARD){const m=Math.max(...b.map(atkOf)),u=b.find(x=>atkOf(x)===m);G.me.board=G.me.board.filter(x=>x!==u);u.sick=true;u.kwX=u.kwX.filter(k=>k!=='cover');G.ai.board.push(u);G.rocketUsed=true;
      fx('face:ai',`${CARDS[u.id].name} 납치!`,'info');log(`로켓단이 ${J.eul(CARDS[u.id].name)} 빼앗아 갔다!`,'ai');}}
  cleanup();}
/* myList: 내 덱, gym: {name,title,list,smart}, o: {meSmart, quiet} */
function newGame(myList,gym,o={}){
  UID=0;
  const mk=(name,list)=>({name,hp:START_HP,armor:0,mana:0,maxMana:0,deck:shuffle([...list]),hand:[],board:[],grave:[],fatigue:0,supporterUsed:false,played:[],stats:{evolve:0,kills:0,faceDmg:0}});
  G={me:mk('나',myList),ai:mk(gym.name,gym.list),gym,smart:{me:o.meSmart??2,ai:gym.smart??1},quiet:!!o.quiet,
    turn:null,turnNo:0,over:null,log:[],full:[],fx:[],sel:null,pending:null,busy:false,stadium:null,rewarded:false};
  G.me.skill=o.meSkill||listConcept(myList);G.ai.skill=gym.concept||listConcept(gym.list);
  const first=o.first||(RNG()<.5?'me':'ai'),second=foe(first);
  G.first=first;
  // 첫 손패에 기본 포켓몬이 최소 1장 들어오도록 (포켓몬 카드게임 규칙)
  for(const [s,n] of [[first,3],[second,4]]){
    const d=G[s].deck,top=d.slice(-n);
    if(!top.some(id=>CARDS[id].kind==='pokemon'&&!CARDS[id].from)){
      const k=d.findIndex(id=>CARDS[id].kind==='pokemon'&&!CARDS[id].from);
      if(k>=0)[d[k],d[d.length-1]]=[d[d.length-1],d[k]];
    }
  }
  for(let i=0;i<3;i++)draw(first,true);
  for(let i=0;i<4;i++)draw(second,true);
  G[second].hand.push({uid:++UID,id:'coin'});
  if(o.aiBonus){G.ai.armor+=o.aiBonus.armor||0;G.ai.hp+=o.aiBonus.hp||0;G.ai.maxMana+=o.aiBonus.mana||0;for(let i=0;i<(o.aiBonus.cards||0);i++)draw('ai',true);}
  log(first==='me'?'내가 먼저 시작해요.':`${gym.name} 관장이 먼저 시작해요. 나는 카드 1장과 동전을 더 받았어요.`,'turn');
  return first;
}
/* 멀리건: 처음 손패에서 고른 카드를 덱에 섞어 넣고 같은 수만큼 다시 뽑는다 (동전은 그대로) */
function mulligan(side,uids){
  const p=G[side],back=p.hand.filter(h=>uids.includes(h.uid)&&h.id!=='coin');
  if(!back.length)return 0;
  p.hand=p.hand.filter(h=>!back.includes(h));
  p.deck.push(...back.map(h=>h.id));p.deck=shuffle(p.deck);
  const coin=p.hand.filter(h=>h.id==='coin');p.hand=p.hand.filter(h=>h.id!=='coin');
  for(let i=0;i<back.length;i++)draw(side,true);
  // 기본 포켓몬이 한 장도 없으면 덱의 기본 포켓몬 하나와 바꿔 준다
  const isBasic=id=>CARDS[id].kind==='pokemon'&&!CARDS[id].from;
  if(!p.hand.some(h=>isBasic(h.id))){const k=p.deck.findIndex(isBasic);if(k>=0){const out=p.hand.pop();const [id]=p.deck.splice(k,1,out.id);p.hand.push({uid:++UID,id});}}
  p.hand.push(...coin);
  log(`${side==='me'?'나는':p.name+' 관장은'} 카드 ${back.length}장을 바꿨다.`,side);
  return back.length;
}
/* AI 멀리건: 비싼 카드(5 이상)와 진화 전이 손에 없는 진화 카드를 바꾼다 */
function aiMulligan(side){
  const p=G[side],ids=p.hand.map(h=>h.id);
  const bad=p.hand.filter(h=>{const c=CARDS[h.id];if(h.id==='coin')return false;if(c.from)return !ids.includes(c.from);return effCost(c)>=5;});
  return mulligan(side,bad.map(h=>h.uid));
}
function draw(side,quiet){
  const p=G[side];
  if(!p.deck.length){if(p.noFatigue)return;p.fatigue++;hurtFace(side,p.fatigue);log(`${side==='me'?'내':p.name} 덱이 비었다! 탈진 피해 ${p.fatigue}`,side);return;}
  const id=p.deck.pop();
  if(p.hand.length>=MAX_HAND){log(`손패가 가득 차서 ${CARDS[id].name} 카드가 버려졌다.`,side);if(side==='me')fx('face:me','손패 가득!','info');return;}
  p.hand.push({uid:++UID,id});
  if(!quiet&&side==='me')log(`${CARDS[id].name} 카드를 뽑았다.`,'me');
  if(!quiet)emit(side,'draw');
}
function startTurn(side){
  const p=G[side];G.turn=side;G.turnNo++;G.sel=null;G.pending=null;
  if(G.puzzle){if(side==='me')G.myTurns=(G.myTurns||1)+1;else G.foeTurns=(G.foeTurns||0)+1;}
  for(const s of ['me','ai'])for(const u of G[s].board)u.tmp=0;
  p.maxMana=Math.min(MAX_MANA,p.maxMana+1);p.mana=p.maxMana;if(p.lock){p.mana=Math.max(0,p.mana-p.lock);p.lock=0;}p.supporterUsed=false;p.exchanged=false;p.skillUsed=false;
  log(side==='me'?'── 내 턴 ──':`── ${p.name} 관장의 턴 ──`,'turn');snapLog();
  for(const u of p.board){
    u.sick=false;u.attacks=has(u,'windfury')?2:1;
    u.iced=u.frozen;u.frozen=false; // 얼어 있으면 이번 턴은 공격 불가, 다음 턴엔 풀림
    if(u.tool==='leftovers')healUnit(u,2);
    if(G.stadium==='garden'&&['풀','벌레'].includes(typeOf(u)))healUnit(u,2);
  }
  emit(side,'turnStart');
  if(G.events)for(const ev of G.events)if(!ev.done&&(ev.turn===G.turnNo||(ev.me&&side==='me'&&ev.me===G.myTurns)||(ev.foe&&side==='ai'&&ev.foe===G.foeTurns))){ev.done=true;G.lastEvent=ev;log(ev.text,'turn');runEffects(ev.fx,ev.side||side,null,null,null);cleanup();}
  draw(side);
  cleanup();
}
function makeUnit(id){const c=CARDS[id];return{uid:++UID,id,atkB:0,hpB:0,tmp:0,dmg:0,kwX:[],tool:null,shield:c.kw.includes('shield'),sick:!c.kw.includes('charge'),attacks:c.kw.includes('windfury')?2:1,frozen:false,iced:false,revealed:false};}
function summon(side,id){const p=G[side];if(p.board.length>=MAX_BOARD)return null;const u=makeUnit(id);p.board.push(u);emit(side,'allySummon',u);return u;}
function freeze(u,by){if(hpOf(u)<=0)return;u.frozen=true;fx('u:'+u.uid,'얼음!','info');if(by&&sideOf(u)!==by)emit(by,'enemyFrozen',u);}

function hurtUnit(u,n,type,src){
  if(n<=0||hpOf(u)<=0)return 0;
  // 회색시티 규칙: 바위·땅 포켓몬에게는 전기가 통하지 않는다 (젖었거나, 때린 쪽이 과충전이면 통함)
  if(type==='전기'&&G.rules&&G.rules.includes('rockwall')&&['바위','땅'].includes(typeOf(u))&&!has(u,'wet')&&!(src&&has(src,'overcharge'))){fx('u:'+u.uid,'안 통해!','info');return 0;}
  if(u.shield){u.shield=false;fx('u:'+u.uid,'튼튼함!','info');return 0;}
  if(has(u,'cover')&&sideOf(u)){const own=sideOf(u);fx('u:'+u.uid,'감싸기!','info');hurtFace(own,n);return 0;}
  const m=(type?typeMod(type,typeOf(u)):0)+(type==='전기'&&has(u,'wet')?1:0);
  let d=Math.max(1,n+m);
  if(has(u,'tough'))d=Math.max(1,d-1);
  if(u.tool==='focussash'&&d>=hpOf(u)&&hpOf(u)>1){d=hpOf(u)-1;u.tool=null;fx('u:'+u.uid,'기합의띠!','info');}
  u.dmg+=d;
  fx('u:'+u.uid,'-'+d,m>0?'se':'',{dmg:d,type:type||null,se:m>0});
  if(m>0)fx('u:'+u.uid,'효과 굉장!','info');
  if(hpOf(u)>0&&has(u,'rage')){u.atkB+=1;fx('u:'+u.uid,'근성 +1','heal');}
  const own=sideOf(u);if(own){emit(own,'allyDamaged',u);if(hpOf(u)>0)emit(own,'selfDamaged',u);}
  return d;
}
function hurtFace(side,n){
  const p=G[side],a=Math.min(p.armor,n);p.armor-=a;p.hp-=n-a;
  fx('face:'+side,a?`-${n} (방어막 ${a})`:'-'+n,'',{dmg:n,face:true,armor:a});
  if(G.turn===foe(side))G[foe(side)].stats.faceDmg+=n;
  if(n-a>0)emit(side,'faceDamaged');
}
/* 회복: 체력이 가득해도 회복 효과를 쓰면 '회복될 때' 능력이 발동한다 (물 컨셉) */
function healFace(side,n){const p=G[side],b=p.hp;p.hp=Math.min(START_HP,p.hp+n);if(p.hp>b)fx('face:'+side,'+'+(p.hp-b),'heal');if(n>0)emit(side,'healed');}
function healUnit(u,n){const b=u.dmg;u.dmg=Math.max(0,u.dmg-n);if(b>u.dmg)fx('u:'+u.uid,'+'+(b-u.dmg),'heal');const own=sideOf(u);if(own&&n>0&&hpOf(u)>0)emit(own,'healed',u);}
function tutor(side,n){
  const p=G[side];
  for(let k=0;k<n;k++){
    const idx=p.deck.map((id,i)=>[id,i]).filter(([id])=>CARDS[id].kind==='pokemon').map(x=>x[1]);
    if(!idx.length){log('덱에 포켓몬 카드가 없다.',side);return;}
    const [id]=p.deck.splice(pick(idx),1);
    if(p.hand.length>=MAX_HAND){log(`손패가 가득 차서 ${CARDS[id].name} 카드가 버려졌다.`,side);continue;}
    p.hand.push({uid:++UID,id});if(side==='me')log(`${CARDS[id].name} 카드를 손으로 가져왔다.`,'me');
  }
}
/* 효과 실행 — side: 쓰는 쪽, target: 'u:3' / 'face:ai', src: 효과를 낸 포켓몬, type: 피해 타입, card: 쓴 카드 */
function runEffects(list,side,target,src,type,card){
  const me=G[side],op=G[foe(side)];
  const tUnit=()=>{const t=target&&parseT(target);return t&&!t.face?(findUnit(t.uid)||{}).u:null;};
  const alive=b=>b.filter(u=>hpOf(u)>0);
  for(const e of list||[]){
    if(e.need&&!me.board.some(u=>u!==src&&hpOf(u)>0&&e.need.includes(typeOf(u))))continue; // 시너지: 그 타입 포켓몬이 내 필드에 있어야 발동
    switch(e.k){
      case 'selfKw':if(src&&src.uid){if(!has(src,e.kw))src.kwX.push(e.kw);if(e.kw==='charge')src.sick=false;fx('u:'+src.uid,KW[e.kw][0],'heal');}break;
      case 'tmpSelf':if(src&&src.uid){src.tmp+=e.n;fx('u:'+src.uid,'+'+e.n,'heal');}break;
      case 'armorCount':{const n=1+me.board.filter(u=>hpOf(u)>0&&e.types.includes(typeOf(u))).length;me.armor+=n;fx('face:'+side,'🛡+'+n,'heal');break;}
      case 'hide':{const u=tUnit();if(u){if(!has(u,'stealth'))u.kwX.push('stealth');u.revealed=false;fx('u:'+u.uid,'잠복!','info');}break;}
      case 'weaken':{const u=tUnit();if(u&&hpOf(u)>0){u.atkB-=e.n;fx('u:'+u.uid,'공격 -'+e.n,'info');}break;}
      case 'recharge':me.lock=(me.lock||0)+e.n;fx('face:'+side,'재충전…','info');break;
      case 'dmg':{const t=parseT(target);if(t.face)hurtFace(t.face,e.n);else{const u=tUnit();if(u)hurtUnit(u,e.n,type);}break;}
      case 'dmgRand':{const pool=alive(op.board);if(pool.length){const u=pick(pool);hurtUnit(u,e.n,type);log(`→ ${CARDS[u.id].name}에게 피해`,side);}break;}
      case 'face':hurtFace(foe(side),e.n);break;
      case 'aoe':for(const u of [...op.board])hurtUnit(u,e.n,type);break;
      case 'reattack':{const u=tUnit();if(u){u.attacks=Math.max(u.attacks,1);u.sick=false;fx('u:'+u.uid,'한 번 더!','heal');}break;}
      case 'lostAoe':{const s0=me.board.find(u=>e.from.includes(u.id)&&u.dmg>0);const n=s0?s0.dmg:0;if(s0)fx('u:'+s0.uid,'번개 '+n+'!','info');for(const u of [...op.board])hurtUnit(u,n,type);break;}
      case 'heal':{const t=parseT(target);if(t.face)healFace(t.face,e.n);else{const u=tUnit();if(u)healUnit(u,e.n);}break;}
      case 'fullheal':{const u=tUnit();if(u)healUnit(u,u.dmg);break;}
      case 'healAll':for(const u of me.board)healUnit(u,e.n);break;
      case 'healFace':healFace(side,e.n);break;
      case 'draw':for(let i=0;i<e.n;i++)draw(side);break;
      case 'bounce':{const t=parseT(target),f=t.uid?findUnit(t.uid):null;if(f&&has(f.u,'noball')){fx('u:'+f.u.uid,'싫어!','info');break;}if(f){const owner=G[f.side];if(owner.hand.length<MAX_HAND){owner.board=owner.board.filter(x=>x!==f.u);owner.hand.push({uid:++UID,id:f.u.id});fx('face:'+f.side,`${CARDS[f.u.id].name} 손으로!`,'info');log(`${CARDS[f.u.id].name}${J.i?'':''} 카드가 손으로 돌아갔다.`,side);}}break;}
      case 'copyUnit':{const u=tUnit();if(u){const k=summon(side,u.id);if(k)fx('u:'+k.uid,'복사!','info');}break;}
      case 'swapStats':{const u=tUnit();if(u){const A=atkOf(u),H=hpOf(u);u.atkB+=H-A;u.dmg=0;u.hpB+=A-maxHpOf(u);fx('u:'+u.uid,`${H}/${A}`,'info');}break;}
      case 'refresh':me.mana=Math.min(MAX_MANA,me.mana+e.n);fx('face:'+side,`마나 +${e.n}`,'heal');break;
      case 'explode':{const u=tUnit();if(u&&hpOf(u)>0){const n=atkOf(u);for(const x of [...op.board])if(hpOf(x)>0)hurtUnit(x,n,typeOf(u));u.dmg=maxHpOf(u);fx('u:'+u.uid,'대폭발!','info');}break;}
      case 'shieldUp':{const u=tUnit();if(u){u.shield=true;fx('u:'+u.uid,'튼튼함','heal');}break;}
      case 'catch':{const u=tUnit();if(!u)break;if(hpOf(u)>e.n){fx('u:'+u.uid,'튕겨 나왔다!','info');log(`${CARDS[u.id].name}이(가) 몬스터볼에서 튕겨 나왔다!`);break;}
        const ow=G[sideOf(u)];ow.board.splice(ow.board.indexOf(u),1);(G.caught=G.caught||[]).push(u.id);fx('face:'+sideOf(u),'잡았다!','heal');log(`${CARDS[u.id].name}을(를) 잡았다!`);break;}
      case 'wetAll':for(const u of [...G.me.board,...G.ai.board])if(!has(u,'wet')){u.kwX.push('wet');fx('u:'+u.uid,'젖음','info');}break;
      case 'giveKw':{const u=tUnit();if(u&&!has(u,e.kw)){u.kwX.push(e.kw);fx('u:'+u.uid,KW[e.kw][0],'heal');}break;}
      case 'atkFromLost':{const u=tUnit();if(u&&u.dmg>0){u.atkB+=u.dmg;fx('u:'+u.uid,'공격 +'+u.dmg,'heal');}break;}
      case 'buff':{const u=tUnit();if(u){u.atkB+=e.a;u.hpB+=e.h;if(e.kw&&!has(u,e.kw))u.kwX.push(e.kw);if(e.kw==='charge')u.sick=false;fx('u:'+u.uid,e.a||e.h?`+${e.a}/+${e.h}`:KW[e.kw][0],'heal');}break;}
      case 'buffAll':for(const u of me.board)if(e.h||!src||u.uid!==src.uid){u.atkB+=e.n;u.hpB+=e.h||0;fx('u:'+u.uid,e.h?`+${e.n}/+${e.h}`:'+'+e.n,'heal');}break;
      case 'buffSelf':if(src&&hpOf(src)>0){src.atkB+=e.a;src.hpB+=e.h;fx('u:'+src.uid,`+${e.a}/+${e.h}`,'heal');}break;
      case 'atkFromArmor':if(src&&me.armor){src.atkB+=me.armor;fx('u:'+src.uid,'+'+me.armor,'heal');}break;
      case 'transformRand':{const pool=alive(op.board);if(src&&pool.length){const t=pick(pool);Object.assign(src,{id:t.id,atkB:t.atkB,hpB:t.hpB,dmg:0,kwX:[...t.kwX],shield:CARDS[t.id].kw.includes('shield')});fx('u:'+src.uid,'변신!','info');log(`메타몽이 ${J.ro(CARDS[t.id].name)} 변신했다!`,side);}break;}
      case 'buffType':for(const u of me.board)if(e.types.includes(typeOf(u))){u.atkB+=e.a;u.hpB+=e.h;if(e.kw&&!has(u,e.kw))u.kwX.push(e.kw);fx('u:'+u.uid,e.kw?KW[e.kw][0]:`+${e.a}/+${e.h}`,'heal');}break;
      case 'tmpAtk':{const u=tUnit();if(u){u.tmp+=e.n;fx('u:'+u.uid,'+'+e.n,'heal');}break;}
      case 'tutor':tutor(side,e.n);break;
      case 'revive':{const ids=me.grave.filter(id=>CARDS[id].kind==='pokemon');if(!ids.length)break;const id=pick(ids);me.grave.splice(me.grave.indexOf(id),1);
        if(me.hand.length<MAX_HAND){me.hand.push({uid:++UID,id});log(`${CARDS[id].name} 카드가 손으로 돌아왔다.`,side);}break;}
      case 'discard':for(let i=0;i<e.n&&op.hand.length;i++){const k=Math.floor(RNG()*op.hand.length);const [h]=op.hand.splice(k,1);log(`${side==='me'?'상대':'내'} 손패의 ${CARDS[h.id].name} 카드가 버려졌다.`,side);fx('face:'+foe(side),'손패 -1','info');}break;
      case 'coin':me.mana+=1;break;
      case 'armor':me.armor+=e.n;fx('face:'+side,`방어막 +${e.n}`,'heal');break;
      case 'ramp':if(me.maxMana<MAX_MANA){me.maxMana=Math.min(MAX_MANA,me.maxMana+e.n);fx('face:'+side,`최대 마나 +${e.n}`,'heal');emit(side,'ramp');}break;
      case 'freeze':{const u=tUnit();if(u)freeze(u,side);break;}
      case 'freezeRand':{const pool=alive(op.board);shuffle(pool).slice(0,e.n).forEach(u=>freeze(u,side));break;}
      case 'freezeAll':alive(op.board).forEach(u=>freeze(u,side));break;
      case 'summon':for(let i=0;i<e.n;i++)summon(side,e.id);break;
      case 'selfDmg':hurtFace(side,e.n);break;
      case 'destroy':{const u=tUnit();if(u&&hpOf(u)>0){u.dmg=maxHpOf(u);fx('u:'+u.uid,'쓰러짐!','info');}break;}
      case 'faceCount':{const n=me.board.filter(u=>typeOf(u)===e.type).length;if(n)hurtFace(foe(side),n);break;}
      case 'grantCharge':for(const u of me.board)if(u!==src&&typeOf(u)===e.type){u.sick=false;u.atkB+=e.n;fx('u:'+u.uid,`신속 +${e.n}`,'heal');}break;
      case 'reviveSelf':if(src&&me.hand.length<MAX_HAND){me.hand.push({uid:++UID,id:src.id});log(`${J.i(CARDS[src.id].name)} 불꽃 속에서 손으로 돌아왔다!`,side);}break;
      case 'shatterFrozen':for(const u of op.board)if(hpOf(u)>0&&(u.frozen||u.iced)){u.dmg=maxHpOf(u);fx('u:'+u.uid,'산산조각!','info');}break;
      case 'fullHealAll':for(const u of me.board)healUnit(u,u.dmg);healFace(side,e.n);break;
      case 'atkFromMana':if(src){const n=Math.floor(me.maxMana/2);src.atkB+=n;if(n)fx('u:'+src.uid,'+'+n,'heal');}break;
      case 'atkFromCount':if(src){const n=me.board.filter(u=>u!==src&&typeOf(u)===e.type).length;src.atkB+=n;if(n)fx('u:'+src.uid,'+'+n,'heal');}break;
      case 'dmgRandCount':{const n=me.board.filter(u=>typeOf(u)===e.type).length;for(let i=0;i<n;i++){const pool=alive(op.board);if(!pool.length)break;hurtUnit(pick(pool),e.n,type);}break;}
      case 'sandstorm':for(const u of [...me.board,...op.board])if(!['바위','땅','강철'].includes(typeOf(u))&&u!==src)hurtUnit(u,e.n,null);break;
      case 'aoeAll':for(const u of [...me.board,...op.board])hurtUnit(u,e.n,type);break;
      case 'debuffRand':{const pool=alive(op.board);if(pool.length){const u=pick(pool);u.atkB-=e.n;fx('u:'+u.uid,'공격 -'+e.n,'info');}break;}
      case 'debuffAll':for(const u of alive(op.board)){u.atkB-=e.n;fx('u:'+u.uid,'공격 -'+e.n,'info');}break;
      case 'steal':for(let i=0;i<e.n;i++){if(!op.deck.length)break;const id=op.deck.pop();if(me.hand.length<MAX_HAND){me.hand.push({uid:++UID,id});log(`${side==='me'?'상대':'내'} 덱에서 ${CARDS[id].name} 카드를 훔쳤다!`,side);fx('face:'+foe(side),'훔침!','info');}}break;
      case 'stealthSelf':if(src&&src.uid&&has(src,'stealth')&&src.revealed){src.revealed=false;fx('u:'+src.uid,'잠복!','info');}break;
      case 'discount':{const pool=me.hand.filter(h=>h.id!=='coin'&&CARDS[h.id].cost-(h.disc||0)>0);if(pool.length){const top=Math.max(...pool.map(h=>CARDS[h.id].cost-(h.disc||0)));const h=e.big?pick(pool.filter(h=>CARDS[h.id].cost-(h.disc||0)===top)):pick(pool);h.disc=(h.disc||0)+e.n;log(`${CARDS[h.id].name} 카드의 비용이 ${e.n} 줄었다.`,side);}break;}
      case 'tutorType':{const idx=me.deck.map((id,i)=>[id,i]).filter(([id])=>CARDS[id].kind==='pokemon'&&CARDS[id].type===e.type).map(x=>x[1]);
        if(idx.length&&me.hand.length<MAX_HAND){const [id]=me.deck.splice(pick(idx),1);me.hand.push({uid:++UID,id,disc:e.disc||0});log(`${CARDS[id].name} 카드를 가져왔다.`,side);}break;}
      case 'dmgByLost':{const n=Math.max(1,Math.floor((START_HP-me.hp)/4));const t=parseT(target);if(t.face)hurtFace(t.face,n);else{const u=tUnit();if(u)hurtUnit(u,n,type);}break;}
      case 'randomCard':{const pool=(e.kind?COLLECTIBLE.filter(c=>c.kind===e.kind):COLLECTIBLE).filter(c=>!c.story);for(let i=0;i<(e.n||1);i++)if(me.hand.length<MAX_HAND){const c=pick(pool);me.hand.push({uid:++UID,id:c.id});log(`${c.name} 카드가 손에 들어왔다!`,side);}break;}
      case 'attach':{const u=tUnit();if(u){u.tool=card.id;fx('u:'+u.uid,card.name,'info');}break;}
      case 'stadium':G.stadium=card.id;fx('face:'+side,card.name,'info');break;
    }
  }
}
/* 기절 처리와 승패 판정 (기절 시 효과가 또 다른 기절을 부를 수 있어 반복) */
function cleanup(){
  for(let guard=0;guard<20;guard++){
    let any=false;
    for(const side of [G.turn||'me',foe(G.turn||'me')]){
      const p=G[side];const dead=p.board.filter(u=>hpOf(u)<=0);
      if(!dead.length)continue;
      any=true;p.board=p.board.filter(u=>hpOf(u)>0);
      for(const u of dead){
        p.grave.push(u.id);G[foe(side)].stats.kills++;
        log(`${side==='me'?'내':'상대'} ${J.eun(CARDS[u.id].name)} 쓰러졌다.`,side);
        if(CARDS[u.id].dr){const nm=CARDS[u.id].name;fx('u:'+u.uid,`${nm} 기절 효과!`,'info');log(`${side==='me'?'내':'상대'} ${nm}의 기절 효과: ${CARDS[u.id].dr.map(e=>effText(e)).join(', ')}`,side);runEffects(CARDS[u.id].dr,side,null,u,typeOf(u));}
        if(u.tool==='spelltag'){hurtFace(foe(side),4);fx('face:'+foe(side),'저주의부적!','info');}
        emit(side,'allyDeath',u);emit(foe(side),'enemyDeath',u);
      }
    }
    if(!any)break;
  }
  if(!G.over){const a=G.me.hp<=0,b=G.ai.hp<=0;if(a&&b)G.over='draw';else if(b)G.over='win';else if(a)G.over='lose';}
}
const costOf=h=>Math.max(0,CARDS[h.id].cost-(h.disc||0));
/* 카드를 낼 수 있는지와, 대상이 필요하면 고를 수 있는 대상 목록 */
function playCheck(side,i){
  const p=G[side],h=p.hand[i];if(!h)return{ok:false,why:'카드가 없어요.'};
  const c=CARDS[h.id],op=G[foe(side)];
  if(G.turn!==side)return{ok:false,why:'내 턴이 아니에요.'};
  if(c.kind==='pokemon'&&c.from){
    const bases=p.board.filter(u=>u.id===c.from);
    if(!bases.length)return{ok:false,why:`필드에 진화시킬 ${J.i(CARDS[c.from].name)} 없어요.`,exchange:true};
    if(costOf(h)>p.mana)return{ok:false,why:`마나가 ${costOf(h)-p.mana} 부족해요.`};
    return{ok:true,targets:bases.map(u=>'u:'+u.uid),evo:true};
  }
  if(costOf(h)>p.mana)return{ok:false,why:`마나가 ${costOf(h)-p.mana} 부족해요.`};
  if(c.kind==='pokemon'){
    if(p.board.length>=MAX_BOARD)return{ok:false,why:`필드에는 포켓몬을 ${MAX_BOARD}마리까지만 둘 수 있어요.`};
    return{ok:true,targets:null};
  }
  if(c.kind==='supporter'&&p.supporterUsed)return{ok:false,why:'서포터는 한 턴에 1장만 쓸 수 있어요.'};
  if(c.kind==='stadium'&&G.stadium===c.id)return{ok:false,why:'이미 같은 경기장이 나와 있어요.'};
  if(c.req&&c.req.hurt&&!p.board.some(u=>c.req.hurt.includes(u.id)&&u.dmg>0&&hpOf(u)>0))return{ok:false,why:`${J.i(CARDS[c.req.hurt[0]].name)} 다쳐야 쓸 수 있어요.`};
  if(c.fx.some(e=>e.k==='revive')&&!p.grave.some(id=>CARDS[id].kind==='pokemon'))return{ok:false,why:'아직 쓰러진 내 포켓몬이 없어요.'};
  if(c.fx.some(e=>e.k==='tutor')&&!p.deck.some(id=>CARDS[id].kind==='pokemon'))return{ok:false,why:'덱에 포켓몬 카드가 없어요.'};
  let targets=null;
  const vis=op.board.filter(u=>!hidden(u));
  if(c.target==='enemy-any')targets=[...vis.map(u=>'u:'+u.uid),'face:'+foe(side)];
  if(c.target==='enemy-unit'){targets=vis.map(u=>'u:'+u.uid);if(!targets.length)return{ok:false,why:'상대 필드에 포켓몬이 없어요.'};}
  if(c.target==='ally-any')targets=[...p.board.map(u=>'u:'+u.uid),'face:'+side];
  if(c.target==='any-unit'){targets=[...p.board.map(u=>'u:'+u.uid),...vis.map(u=>'u:'+u.uid)];if(!targets.length)return{ok:false,why:'대상이 될 포켓몬이 없어요.'};}
  if(c.target==='ally-unit'){
    const pool=p.board.filter(u=>(c.kind!=='tool'||!u.tool)&&!(has(u,'noball')&&c.fx.some(e=>e.k==='bounce'))&&(!c.only||c.only.includes(typeOf(u)))&&(!c.evo||CARDS[u.id].from));
    targets=pool.map(u=>'u:'+u.uid);
    if(!targets.length)return{ok:false,why:c.kind==='tool'?'도구를 붙일 수 있는 내 포켓몬이 없어요. (포켓몬마다 1개)':c.only?`효과를 줄 내 ${c.only.join('·')} 포켓몬이 없어요.`:c.evo?'진화한 내 포켓몬이 없어요.':'효과를 줄 내 포켓몬이 없어요.'};
  }
  const warn=(c.fx.some(e=>['aoe','dmgRand','freezeAll','freezeRand'].includes(e.k))&&!op.board.length)?'상대 필드에 포켓몬이 없어서 그 효과는 헛돌아요.':null;
  return{ok:true,targets,warn};
}
function playCard(side,i,target){
  const chk=playCheck(side,i);if(!chk.ok)return false;
  if(chk.targets&&!chk.targets.includes(target))return false;
  const p=G[side],h=p.hand[i],c=CARDS[h.id];
  p.mana-=costOf(h);p.hand.splice(i,1);p.played.push(c.id);
  if(c.kind==='supporter')p.supporterUsed=true;
  if(c.kind==='pokemon'&&chk.evo){
    const u=findUnit(parseT(target).uid).u,before=CARDS[u.id].name;
    u.id=c.id;u.dmg=Math.min(u.dmg,maxHpOf(u)-1);
    if(c.kw.includes('shield'))u.shield=true;
    if(c.kw.includes('charge'))u.sick=false;
    fx('u:'+u.uid,'진화!','info',{evolve:true});p.stats.evolve++;
    log(`${J.eun(who(side))} ${J.eul(before)} ${J.ro(c.name)} 진화시켰다!`,side);
    runEffects(c.bc,side,null,u,c.type);
  }else if(c.kind==='pokemon'){
    const u=summon(side,c.id);
    log(`${J.eun(who(side))} ${J.eul(c.name)} 냈다.`,side);
    runEffects(c.bc,side,null,u,c.type);
  }else{
    let tn='';if(target){const t=parseT(target);tn=t.face?` → ${t.face===side?'내':'상대'} 트레이너`:` → ${CARDS[findUnit(t.uid).u.id].name}`;}
    log(`${J.eun(who(side))} ${KIND_NAME[c.kind]} ${J.eul(c.name)} 썼다${tn}.`,side);
    runEffects(c.fx,side,target,null,c.type,c);
    emit(side,'playTrainer',{kind:c.kind});
  }
  cleanup();return true;
}
