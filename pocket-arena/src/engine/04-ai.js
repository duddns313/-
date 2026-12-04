/* ============================================================
   AI (양쪽 어디서나 쓸 수 있다: side = 'me' | 'ai')
   smart 0: 가끔 엉뚱하게 둠 · 1: 보통 · 2: 교환을 잘 따짐
   ============================================================ */
const val=u=>CARDS[u.id].cost+atkOf(u)+hpOf(u)/2;
const dmgTo=(n,type,u)=>u.shield?0:(type==='전기'&&G.rules&&G.rules.includes('rockwall')&&['바위','땅'].includes(typeOf(u))&&!has(u,'wet'))?0:Math.max(1,n+(type?typeMod(type,typeOf(u)):0)+(type==='전기'&&has(u,'wet')?1:0)-(has(u,'tough')?1:0));
const faceHp=p=>p.hp+p.armor;
function aiScore(side,c,chk){
  const p=G[side],op=G[foe(side)],ks=(c.fx||[]).map(e=>e.k),opFace='face:'+foe(side),myFace='face:'+side;
  const uOf=t=>findUnit(parseT(t).uid).u;
  if(c.kind==='pokemon'){
    const self=(c.bc||[]).find(e=>e.k==='selfDmg');
    if(self&&p.hp<=self.n+6)return null;
    if(chk.evo){const base=chk.targets.map(uOf).sort((a,b)=>a.dmg-b.dmg)[0];return{t:'u:'+base.uid,s:(c.cost+c.stage*2)*10+12};}
    let s=c.cost*10+(c.bc?3:0)+(c.kw.includes('charge')?2:0)+(c.tr?4:0);
    if((c.bc||[]).some(e=>e.k==='transformRand')){const best=op.board.reduce((m,u)=>Math.max(m,val(u)),0);if(best<6)return null;s=best*10;}
    if((c.bc||[]).some(e=>e.k==='ramp')&&p.maxMana<8)s+=8;
    return{t:null,s};
  }
  const self=c.fx.find(e=>e.k==='selfDmg');
  if(self&&p.hp<=self.n+6)return null;
  if(ks[0]==='dmg'||ks[0]==='dmgByLost'){
    const n=ks[0]==='dmg'?c.fx[0].n:Math.max(1,Math.floor((START_HP-p.hp)/4));
    if(faceHp(op)<=n)return{t:opFace,s:999};
    let best=null;
    for(const t of chk.targets.filter(t=>t.startsWith('u:'))){const u=uOf(t);if(dmgTo(n,c.type,u)>=hpOf(u)){const s=c.cost*10+val(u)*3;if(!best||s>best.s)best={t,s};}}
    if(best)return best;
    if(ks.includes('freeze')){const u=op.board.filter(x=>atkOf(x)>=3).sort((a,b)=>atkOf(b)-atkOf(a))[0];if(u)return{t:'u:'+u.uid,s:c.cost*8};}
    if(ks.includes('draw')||ks.includes('healFace'))return{t:opFace,s:4};
    if(c.kind==='move'&&c.type==='불꽃'&&G.smart[side]>=1)return{t:opFace,s:5}; // 불꽃은 얼굴을 노린다
    return p.hand.length>=8?{t:opFace,s:3}:null;
  }
  if(ks[0]==='freeze'){const u=chk.targets.map(uOf).filter(x=>atkOf(x)>=3&&!x.frozen).sort((a,b)=>atkOf(b)-atkOf(a))[0];return u?{t:'u:'+u.uid,s:c.cost*8+6}:null;}
  if(ks[0]==='destroy'){const u=chk.targets.map(uOf).sort((a,b)=>val(b)-val(a))[0];return u&&val(u)>=7?{t:'u:'+u.uid,s:c.cost*10+val(u)}:null;}
  if(ks[0]==='aoe'){const kills=op.board.filter(u=>dmgTo(c.fx[0].n,c.type,u)>=hpOf(u)).length;return kills>=2||(kills>=1&&op.board.length>=3)?{t:null,s:c.cost*10+kills*10}:null;}
  if(ks[0]==='dmgRand')return op.board.length?{t:null,s:c.cost*10}:null;
  if(ks[0]==='heal'){const hurt=p.board.filter(u=>u.dmg>=3).sort((a,b)=>val(b)-val(a))[0];if(hurt)return{t:'u:'+hurt.uid,s:12};return START_HP-p.hp>=c.fx[0].n?{t:myFace,s:8}:null;}
  if(ks[0]==='fullheal'){const hurt=p.board.filter(u=>u.dmg>=4).sort((a,b)=>b.dmg-a.dmg)[0];return hurt?{t:'u:'+hurt.uid,s:14}:null;}
  if(ks[0]==='healAll'){const miss=p.board.reduce((s,u)=>s+u.dmg,0)+(START_HP-p.hp);return miss>=5?{t:null,s:12}:null;}
  if(ks.includes('buffType')){const e=c.fx.find(x=>x.k==='buffType');const n=p.board.filter(u=>e.types.includes(typeOf(u))).length;const extra=ks.filter(k=>k!=='buffType').length;return n>=2||(n>=1&&extra)?{t:null,s:c.cost*10+n*4}:(extra&&p.hand.length<=5?{t:null,s:5}:null);}
  if(ks[0]==='buff'){const u=chk.targets.map(uOf).sort((a,b)=>(canAttack(b)-canAttack(a))||val(b)-val(a))[0];return u?{t:'u:'+u.uid,s:c.cost*10+5}:null;}
  if(ks[0]==='tmpAtk'){const u=chk.targets.map(uOf).filter(canAttack).sort((a,b)=>atkOf(b)-atkOf(a))[0];return u?{t:'u:'+u.uid,s:7}:null;}
  if(ks[0]==='attach'){const u=chk.targets.map(uOf).sort((a,b)=>val(b)-val(a))[0];return u?{t:'u:'+u.uid,s:c.cost*8+4}:null;}
  if(ks[0]==='stadium'){const mine=[...p.board.map(u=>typeOf(u)),...p.hand.map(h=>CARDS[h.id].type)].filter(t=>c.types.includes(t)).length;return mine>=1?{t:null,s:9}:null;}
  if(ks[0]==='armor'){return{t:null,s:START_HP-p.hp>=8||p.hand.length<=4?c.cost*9:c.cost*5};}
  if(ks[0]==='ramp'){const t=c.target?(chk.targets.map(uOf).sort((a,b)=>val(b)-val(a))[0]||{}).uid:null;const tt=c.target?(t?'u:'+t:null):null;if(c.target&&!tt)return null;
    return p.maxMana<8?{t:tt,s:c.cost*10+6}:(ks.includes('healAll')&&p.board.some(u=>u.dmg)||c.target?{t:tt,s:8}:null);}
  if(ks[0]==='aoeAll'){const k=op.board.filter(u=>dmgTo(c.fx[0].n,c.type,u)>=hpOf(u)).length,l=p.board.filter(u=>dmgTo(c.fx[0].n,c.type,u)>=hpOf(u)).length;return k-l>=2?{t:null,s:c.cost*10+(k-l)*10}:null;}
  if(ks[0]==='steal')return p.hand.length<=8&&op.deck.length?{t:null,s:8}:null;
  if(ks[0]==='tutorType')return p.hand.length<=7&&p.deck.some(id=>CARDS[id].type===c.fx[0].type&&CARDS[id].kind==='pokemon')?{t:null,s:7}:null;
  if(ks[0]==='discard')return op.hand.length>=2?{t:null,s:9}:null;
  if(ks[0]==='draw')return p.hand.length<=6?{t:null,s:c.cost*8}:null;
  if(ks[0]==='selfDmg')return p.hand.length<=6&&p.hp>14?{t:null,s:c.cost*8+5}:null;
  if(ks[0]==='tutor')return p.hand.length<=7?{t:null,s:6}:null;
  if(ks[0]==='revive')return p.hand.length<=8?{t:null,s:7}:null;
  return null;
}
function aiChoosePlay(side){
  const p=G[side],opts=[];
  p.hand.forEach((h,i)=>{if(h.id==='coin')return;const chk=playCheck(side,i);if(!chk.ok)return;const r=aiScore(side,CARDS[h.id],chk);if(r)opts.push({i,...r});});
  opts.sort((a,b)=>b.s-a.s);
  if(opts.length)return opts[0];
  const ci=p.hand.findIndex(h=>h.id==='coin');
  if(ci>=0&&p.hand.some(h=>{const c=CARDS[h.id];return c.kind==='pokemon'&&!c.from&&c.cost===p.mana+1&&p.board.length<MAX_BOARD;}))return{i:ci,t:null};
  return null;
}
function aiChooseAttack(side,u){
  const targets=attackTargets(side,u.uid);if(!targets.length)return null;
  const smart=G.smart[side],opFace='face:'+foe(side);
  const ready=G[side].board.filter(canAttack).reduce((s,x)=>s+atkOf(x),0);
  if(targets.includes(opFace)&&ready>=faceHp(G[foe(side)]))return opFace;
  if(smart===0&&RNG()<.35)return pick(targets);
  const aggro=G[side].board.some(x=>['불꽃'].includes(typeOf(x)))?.3:0; // 속공 덱은 얼굴을 더 노린다
  let best=null,bs=-Infinity;
  for(const t of targets){
    let s;
    if(t===opFace)s=atkOf(u)*((smart===2?1.1:1.6)+aggro);
    else{
      const d=findUnit(parseT(t).uid).u;
      const kill=(has(u,'poison')&&!d.shield)||dmgTo(atkOf(u),typeOf(u),d)>=hpOf(d);
      const die=(has(d,'poison')&&atkOf(d)>0&&!u.shield)||(atkOf(d)>0&&dmgTo(atkOf(d),null,u)>=hpOf(u));
      s=(kill?val(d)*2.2:atkOf(u)*.4)-(die?val(u)*1.6:0)+(has(d,'taunt')?1:0);
    }
    if(s>bs){bs=s;best=t;}
  }
  return best;
}
/* 한 턴 동안 AI가 둘 수 (UI는 이걸 한 수씩 보여 주고, 시뮬레이터는 한 번에 돌린다) */
/* 계획형 AI (smart 3, v30): 퍼즐 풀이기처럼 이번 턴에 둘 수 있는 수의 순서를 끝까지 따져 보고,
   턴을 마친 뒤의 판이 가장 좋은 줄의 첫 수를 둔다. 매 수마다 다시 계획(무작위 효과 대비).
   - 판 점수: 상대 트레이너를 쓰러뜨리면 최고 / 내 포켓몬 값 − 상대 포켓몬 값 / 상대 체력 깎기 / 다음 턴에 내가 죽을 위험은 크게 감점
   - 가지치기: 한 수 뒤 점수로 줄 세워 앞쪽 몇 개만 깊이 본다(노드 예산). 시뮬레이션은 복사본에서 조용히(quiet). */
function aiEval(side){const op=foe(side),me=G[side],o=G[op];
  if(o.hp<=0)return 1e9;if(me.hp<=0)return -1e9;
  const val=u=>{const a=atkOf(u),h=hpOf(u);if(h<=0)return 0;return a+h*0.7+(has(u,'taunt')?1:0)+(has(u,'poison')?2:0)+(u.shield?1.5:0)+(has(u,'windfury')?a*0.6:0)+(has(u,'stealth')?1:0);};
  const mine=me.board.reduce((t,u)=>t+val(u),0),theirs=o.board.reduce((t,u)=>t+val(u),0);
  const oHp=o.hp+o.armor,mHp=me.hp+me.armor;
  // 다음 턴 위험: 상대가 내 도발을 넘어 얼굴에 넣을 수 있는 대략의 피해
  const oAtk=o.board.filter(u=>hpOf(u)>0&&!u.frozen&&!u.iced).reduce((t,u)=>t+atkOf(u)*(has(u,'windfury')?2:1),0);
  const myTaunt=me.board.filter(u=>hpOf(u)>0&&has(u,'taunt')).reduce((t,u)=>t+hpOf(u)+(u.shield?2:0),0);
  const handV=pp=>pp.hand.reduce((t,h)=>t+0.6+Math.min(6,CARDS[h.id].cost||0)*AI_W.hand,0);
  let v=mine-theirs*1.15-oHp*AI_W.face+mHp*0.18+handV(me)-o.hand.length*0.2;
  if(oAtk-myTaunt>=mHp)v-=400;else if(oAtk>=mHp*0.7)v-=(oAtk-myTaunt)*0.5;
  const myAtk=me.board.filter(u=>hpOf(u)>0&&!u.frozen).reduce((t,u)=>t+atkOf(u),0);if(myAtk>=oHp)v+=30;
  return v;}
function aiActions(side){const p=G[side],out=[];
  p.hand.forEach((h,i)=>{const c=playCheck(side,i);if(!c.ok)return;if(c.targets)c.targets.forEach(t=>out.push({type:'play',i,t}));else out.push({type:'play',i,t:null});});
  const sk=skillCheck(side);if(sk.ok){if(sk.targets)sk.targets.forEach(t=>out.push({type:'skill',t}));else out.push({type:'skill',t:null});}
  p.board.forEach(u=>{if(canAttack(u))for(const t of attackTargets(side,u.uid))out.push({type:'attack',uid:u.uid,t});});
  return out;}
function aiPlanAction(side,budget=AI_BUDGET){
  const root=G,snap=JSON.stringify({...root,log:[],full:[],fx:[],quiet:true});let best=-1e18,bestFirst=null,nodes=0;
  const load=s=>{G=JSON.parse(s);};
  const dfs=(depth,first)=>{nodes++;const v=aiEval(side);if(v>best||(v===best&&!first)){best=v;bestFirst=first;}if(G.over||nodes>budget||depth>10)return;
    const A=aiActions(side);if(!A.length)return;const cur=JSON.stringify(G);
    const scored=[];for(const a of A){load(cur);try{if(!doAction(side,a))continue;}catch(e){continue;}cleanupSafe();scored.push({a,v:aiEval(side),s:JSON.stringify(G)});if(G.over&&G[foe(side)].hp<=0){scored[scored.length-1].v=1e9;}}
    scored.sort((x,y)=>y.v-x.v);const K=depth===0?7:depth<3?4:3;
    for(const x of scored.slice(0,K)){if(nodes>budget)break;load(x.s);dfs(depth+1,first||x.a);}};
  try{load(snap);dfs(0,null);}finally{G=root;}
  return bestFirst;}
let AI_BUDGET=900,AI_W={hand:0,face:0.45}; // ai.bench로 맞춤: 같은 덱 대결에서 기존 AI 상대 76%
function cleanupSafe(){try{cleanup();}catch(e){}}
function aiNextAction(side){
  if(G.over)return null;
  if(side==='ai'&&G.puzzle&&G.puzzle.spoil){const k=puzzleSpoil();if(k)return k;}
  const p=G[side];
  if(G.smart&&G.smart[side]>=3){
    if(!p.exchanged&&p.mana>=EXCHANGE_COST){const i=p.hand.findIndex((h,k)=>{const c=CARDS[h.id];return c.from&&!p.hand.some(x=>x.id===c.from)&&exchangeCheck(side,k).base;});if(i>=0)return{type:'exchange',i};}
    return aiPlanAction(side);}
  if(!p.exchanged&&p.mana>=EXCHANGE_COST){
    const i=p.hand.findIndex((h,k)=>{const c=CARDS[h.id];return c.from&&!p.hand.some(x=>x.id===c.from)&&exchangeCheck(side,k).base;});
    if(i>=0)return{type:'exchange',i};
  }
  const play=aiChoosePlay(side);
  if(play)return{type:'play',i:play.i,t:play.t};
  const sk=aiSkill(side);if(sk)return sk;
  for(let n=0;n<MAX_BOARD+1;n++){
    const u=G[side].board.filter(canAttack).sort((a,b)=>atkOf(b)-atkOf(a))[0];if(!u)return null;
    const t=aiChooseAttack(side,u);if(t)return{type:'attack',uid:u.uid,t};
    u.attacks=0;
  }
  return null;
}
