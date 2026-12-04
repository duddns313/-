/* ============================================================
   트레이너 기술: 2마나, 턴당 1번. 덱 주력 컨셉의 포켓몬이 필드에 있어야 쓸 수 있고, 그 포켓몬과 시너지가 난다
   ============================================================ */
const SKILL_COST=2;
const SKILLS={
  fire:{n:'불꽃 응원',icon:'🔥',target:'ally-unit',mine:true,fx:[{k:'tmpAtk',n:2}],text:'내 속공 포켓몬 하나 이번 턴 공격 +2'},
  water:{n:'물의 파동',icon:'💧',target:'ally-any',fx:[{k:'heal',n:3},{k:'draw',n:1}],text:'내 포켓몬이나 트레이너 하나 체력 3 회복, 카드 1장 뽑기'},
  ice:{n:'냉동 지시',icon:'❄️',target:'enemy-unit',fx:[{k:'freeze'},{k:'dmg',n:1}],text:'상대 포켓몬 하나를 얼리고 피해 1'},
  grass:{n:'광합성',icon:'🌱',target:'ally-unit',mine:true,fx:[{k:'buff',a:1,h:1}],text:'내 성장 포켓몬 하나 +1/+1'},
  elec:{n:'번개 신호',icon:'⚡',fx:[{k:'dmgRandCount',n:1,type:'전기'}],text:'무작위 상대 포켓몬에게 피해 1을 내 전기 포켓몬 수만큼'},
  rock:{n:'바위 쌓기',icon:'🛡️',fx:[{k:'armorCount',types:['바위','땅']},{k:'buffType',types:['바위','땅'],a:0,h:1}],text:'방어막 +1, 내 바위·땅 포켓몬 수만큼 더 · 내 바위·땅 포켓몬 모두 체력 +1'},
  fight:{n:'특훈',icon:'💪',target:'ally-unit',mine:true,fx:[{k:'dmg',n:1},{k:'buff',a:1,h:0}],text:'내 근성 포켓몬 하나에게 피해 1, 공격 +1 (근성이 발동해요)'},
  poison:{n:'독가스',icon:'☠️',target:'enemy-unit',fx:[{k:'dmg',n:1},{k:'weaken',n:1}],text:'상대 포켓몬 하나에게 피해 1, 공격 -1'},
  psychic:{n:'예지',icon:'🔮',fx:[{k:'draw',n:1}],text:'카드 1장 뽑기'},
  ghost:{n:'저주 의식',icon:'👻',target:'ally-unit',mine:true,fx:[{k:'selfDmg',n:2},{k:'buff',a:2,h:0}],text:'내 트레이너 -2, 내 저주 포켓몬 하나 +2/+0'},
  bug:{n:'벌레 부르기',icon:'🐛',fx:[{k:'summon',id:'caterpie',n:1}],text:'캐터피 1마리 불러내기 (벌레 등장 능력 발동)'},
  dark:{n:'그림자 숨기',icon:'🌑',target:'ally-unit',mine:true,fx:[{k:'hide'},{k:'buff',a:1,h:1}],text:'내 기습 포켓몬 하나가 다시 잠복하고 +1/+1'},
  steel:{n:'담금질',icon:'⚙️',target:'ally-unit',mine:true,fx:[{k:'buff',a:1,h:2},{k:'armor',n:1}],text:'내 철벽 포켓몬 하나 +1/+2, 방어막 +1'},
  dragon:{n:'용의 기운',icon:'🐉',free:true,fx:[{k:'discount',n:1,big:true}],text:'손패에서 가장 비싼 카드 비용 -1'},
  neutral:{n:'몸통박치기',icon:'⭐',free:true,target:'enemy-any',fx:[{k:'dmg',n:1}],text:'상대 포켓몬이나 트레이너 하나에게 피해 1'}};
/* 덱의 주력 컨셉: 중립이 아닌 카드 중 가장 많은 컨셉 */
function listConcept(list){const m={};list.forEach(id=>{const k=cardConcept(CARDS[id]);if(k!=='neutral')m[k]=(m[k]||0)+1;});return Object.entries(m).sort((a,b)=>b[1]-a[1])[0]?.[0]||'neutral';}
const skillOf=side=>SKILLS[G[side].skill]||SKILLS.neutral;
const conceptUnits=(side)=>G[side].board.filter(u=>hpOf(u)>0&&cardConcept(CARDS[u.id])===G[side].skill);
function skillCheck(side){
  const p=G[side],sk=skillOf(side),op=G[foe(side)];
  if(G.turn!==side)return{ok:false,why:'내 턴이 아니에요.'};
  if(G.noSkill&&side==='me')return{ok:false,why:'이 장면에서는 트레이너 기술을 쓸 수 없어요.'};
  if(G.noSkill&&side==='ai')return{ok:false,why:''};
  if(p.skillUsed)return{ok:false,why:'트레이너 기술은 한 턴에 1번만 쓸 수 있어요.'};
  if(p.mana<SKILL_COST)return{ok:false,why:`마나가 ${SKILL_COST-p.mana} 부족해요.`};
  const mine=conceptUnits(side);
  if(!sk.free&&!mine.length){const c=CONCEPTS.find(x=>x.id===p.skill);return{ok:false,why:`필드에 ${c.icon}${c.name} 포켓몬이 있어야 쓸 수 있어요.`};}
  let targets=null;
  if(sk.target==='ally-unit')targets=(sk.mine?mine:p.board).map(u=>'u:'+u.uid);
  if(sk.target==='enemy-unit'){targets=op.board.filter(u=>!hidden(u)&&hpOf(u)>0).map(u=>'u:'+u.uid);if(!targets.length)return{ok:false,why:'상대 필드에 노릴 포켓몬이 없어요.'};}
  if(sk.target==='enemy-any')targets=[...op.board.filter(u=>!hidden(u)).map(u=>'u:'+u.uid),'face:'+foe(side)];
  if(sk.target==='ally-any')targets=[...p.board.filter(u=>hpOf(u)>0).map(u=>'u:'+u.uid),'face:'+side];
  return{ok:true,targets};
}
function useSkill(side,target){
  const chk=skillCheck(side);if(!chk.ok)return false;
  if(chk.targets&&!chk.targets.includes(target))return false;
  const p=G[side],sk=skillOf(side);
  p.mana-=SKILL_COST;p.skillUsed=true;p.stats.skill=(p.stats.skill||0)+1;
  fx('face:'+side,`${sk.icon} ${sk.n}`,'info');
  log(`${J.eun(who(side))} 트레이너 기술 「${sk.n}」을 썼다.`,side);
  runEffects(sk.fx,side,target||null,null,null);
  emit(side,'skill');
  cleanup();return true;
}
/* AI가 기술을 쓸지, 어디에 쓸지 */
function aiSkill(side){
  const chk=skillCheck(side);if(!chk.ok)return null;
  const p=G[side],op=G[foe(side)],sk=skillOf(side),id=p.skill;
  const U=t=>findUnit(parseT(t).uid).u;
  const best=(ts,f)=>{let b=null,bs=-Infinity;for(const t of ts){const s=f(t);if(s>bs){bs=s;b=t;}}return bs>-Infinity&&bs>0?b:null;};
  let t=null;
  switch(id){
    case 'fire':t=best(chk.targets,x=>canAttack(U(x))?atkOf(U(x))+1:0);break;
    case 'grass':case 'steel':t=best(chk.targets,x=>atkOf(U(x))+hpOf(U(x)));break;
    case 'fight':t=best(chk.targets,x=>hpOf(U(x))>=2?atkOf(U(x))+(canAttack(U(x))?3:0):0);break;
    case 'ghost':if(p.hp<=10)return null;t=best(chk.targets,x=>canAttack(U(x))?atkOf(U(x))+2:0);break;
    case 'dark':t=best(chk.targets,x=>{const u=U(x);return hidden(u)?0:atkOf(u)+2;});break;
    case 'ice':t=best(chk.targets,x=>{const u=U(x);return u.frozen?0:atkOf(u);});break;
    case 'water':t=best(chk.targets,x=>x.startsWith('face:')?Math.min(3,START_HP-p.hp)+0.5:Math.min(3,U(x).dmg||0)+(U(x).id==='golduck'?1:0));if(!t&&p.hand.length>=7)return null;if(!t)t=chk.targets[0];break;
    case 'poison':t=best(chk.targets,x=>{const u=U(x);return hpOf(u)<=1?10+atkOf(u):atkOf(u);});break;
    case 'neutral':{const k=chk.targets.find(x=>x.startsWith('u:')&&hpOf(U(x))<=1);t=k||'face:'+foe(side);break;}
    case 'elec':if(!op.board.length)return null;break;
    case 'psychic':if(p.hand.length>=8)return null;break;
    case 'bug':if(p.board.length>=MAX_BOARD)return null;break;
    case 'dragon':if(!p.hand.some(h=>costOf(h)>p.mana))return null;break;
  }
  if(chk.targets&&!t)return null;
  return{type:'skill',t};
}
/* 교환: 필드에 진화 전 포켓몬이 없는 진화 카드를 덱에 되돌리고, 덱에서 그 진화 전 포켓몬을 가져온다 (1마나, 턴당 1번) */
const EXCHANGE_COST=1;
function exchangeCheck(side,i){
  const p=G[side],h=p.hand[i];if(!h)return{ok:false};
  const c=CARDS[h.id];
  if(c.kind!=='pokemon'||!c.from||p.board.some(u=>u.id===c.from))return{ok:false};
  if(G.turn!==side)return{ok:false,why:'내 턴이 아니에요.'};
  if(p.exchanged)return{ok:false,why:'교환은 한 턴에 1번만 할 수 있어요.'};
  if(p.mana<EXCHANGE_COST)return{ok:false,why:`교환에는 마나 ${EXCHANGE_COST}이 필요해요.`};
  return{ok:true,base:p.deck.includes(c.from)?c.from:null};
}
function exchange(side,i){
  const chk=exchangeCheck(side,i);if(!chk.ok)return false;
  const p=G[side],[h]=p.hand.splice(i,1);
  p.mana-=EXCHANGE_COST;p.exchanged=true;
  p.deck.splice(Math.floor(RNG()*(p.deck.length+1)),0,h.id);
  if(chk.base){p.deck.splice(p.deck.indexOf(chk.base),1);p.hand.push({uid:++UID,id:chk.base});}
  else draw(side,true);
  log(`${J.eun(who(side))} ${J.eul(CARDS[h.id].name)} 덱에 되돌리고 ${chk.base?J.eul(CARDS[chk.base].name)+' 가져왔다':'카드 1장을 뽑았다'}.`,side);
  fx('face:'+side,'교환','info');
  return true;
}
function attackTargets(side,uid){
  const f=findUnit(uid);if(!f||f.side!==side||!canAttack(f.u))return[];
  const op=G[foe(side)],vis=op.board.filter(u=>!hidden(u)),taunts=vis.filter(u=>has(u,'taunt'));
  // 제멋대로: 고를 수 있는 상대 중 공격력이 가장 높은 하나(같으면 왼쪽)만
  if(has(f.u,'unruly')){const pool=taunts.length?taunts:vis;if(!pool.length)return['face:'+foe(side)];const m=Math.max(...pool.map(atkOf));return['u:'+pool.find(u=>atkOf(u)===m).uid];}
  if(taunts.length)return taunts.map(u=>'u:'+u.uid);
  return[...vis.map(u=>'u:'+u.uid),'face:'+foe(side)];
}
function attack(side,uid,target){
  if(!attackTargets(side,uid).includes(target))return false;
  const a=findUnit(uid).u;a.attacks--;a.revealed=true;
  const t=parseT(target),an=(side==='me'?'내 ':'상대 ')+CARDS[a.id].name;
  if(t.face){const n=atkOf(a)+(typeOf(a)==='불꽃'?1:0);hurtFace(t.face,n);log(`${J.i(an)} 트레이너를 공격! 피해 ${n}`,side);}
  else{
    const d=findUnit(t.uid).u,aAtk=atkOf(a),dAtk=atkOf(d);
    const dealt=hurtUnit(d,aAtk,typeOf(a),a);
    // 카운터: 공격받은 쪽이 받은 피해의 2배를 반격으로
    const backN=has(d,'counter')&&dealt>0&&hpOf(d)>0?dealt*2:dAtk;
    const back=backN>0?hurtUnit(a,backN,null):0;
    if(dealt>0&&has(a,'poison')&&hpOf(d)>0){d.dmg=maxHpOf(d);fx('u:'+d.uid,'맹독!','info');}
    if(back>0&&has(d,'poison')&&hpOf(a)>0){a.dmg=maxHpOf(a);fx('u:'+a.uid,'맹독!','info');}
    if(dealt>0&&has(a,'chill'))freeze(d,side);
    if(back>0&&has(d,'chill'))freeze(a,foe(side));
    // 동귀어진: 싸우다 쓰러지면 상대도
    if(has(d,'dbond')&&hpOf(d)<=0&&hpOf(a)>0){a.dmg=maxHpOf(a);fx('u:'+a.uid,'동귀어진!','info');}
    if(has(a,'dbond')&&hpOf(a)<=0&&hpOf(d)>0){d.dmg=maxHpOf(d);fx('u:'+d.uid,'동귀어진!','info');}
    if(d.tool==='rockyhelmet'&&hpOf(a)>0){hurtUnit(a,2,null);fx('u:'+a.uid,'울퉁불퉁멧!','info');}
    log(`${J.i(an)} ${J.eul(CARDS[d.id].name)} 공격! 피해 ${dealt}${back?`, 반격 ${back}`:''}`,side);
  }
  if(hpOf(a)>0)emit(side,'selfAttack',a);
  // 규칙 '발전기': 내 전기 포켓몬이 공격할 때마다 마나 +1
  if(G.rules&&G.rules.includes('dynamo')&&side==='me'&&typeOf(a)==='전기'){G.me.mana=Math.min(MAX_MANA,G.me.mana+1);fx('face:me','⚡ 마나 +1','heal');}
  cleanup();return true;
}
const previewMod=(aUid,dUid)=>{const a=findUnit(aUid),d=findUnit(dUid);if(!a||!d)return 0;const ty=typeOf(a.u);
  if(ty==='전기'&&G.rules&&G.rules.includes('rockwall')&&['바위','땅'].includes(typeOf(d.u))&&!has(d.u,'wet')&&!has(a.u,'overcharge'))return -99;
  return typeMod(ty,typeOf(d.u))+(ty==='전기'&&has(d.u,'wet')?1:0);};

