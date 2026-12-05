/* ---------- 모험 퍼즐: 손패·필드·덱 순서·마나를 정해 두고, 목표를 판정 ---------- */
function setupPuzzle(s){
  newGame([],{name:s.foe||'상대',list:[],smart:2,concept:s.foeConcept||'neutral'},{first:'me',quiet:true});
  const side=(k,o)=>{const p=G[k];p.hp=o.hp??START_HP;p.armor=o.armor||0;p.maxMana=o.maxMana??o.mana??0;p.mana=o.mana??0;
    p.deck=[...(o.deck||[])].reverse();p.hand=(o.hand||[]).map(id=>({uid:++UID,id}));p.fatigue=o.fatigue??0;
    p.board=(o.board||[]).map(b=>{const u=makeUnit(b.id),c=CARDS[b.id];u.sick=!!b.sick;if(b.atk!=null)u.atkB=b.atk-c.atk;if(b.hp!=null)u.hpB=b.hp-c.hp;u.dmg=b.dmg||0;
      if(b.kw)u.kwX=[...b.kw];if(b.frozen)u.frozen=true;if(b.shield!=null)u.shield=b.shield;if(b.tool)u.tool=b.tool;return u;});
    p.skill=o.skill||'neutral';p.skillUsed=false;p.supporterUsed=false;};
  side('me',s.me);side('ai',s.ai);
  G.ai.name=s.foe||'상대';G.turn='me';G.turnNo=1;G.noSkill=!s.skill;G.puzzle=s.goal;G.rules=[...(s.rules||[])];G.myTurns=1;G.pseed=s.seed??1;G.foeTurns=0;G.pwin=false;G.spareMax={};G.caught=[];G.ai.noFatigue=!s.ai.fatigue;G.events=JSON.parse(JSON.stringify(s.events||[]));G.quiet=false;G.over=null;G.log=[];
  if(s.seed!=null)seedRng(s.seed);
  if(G.puzzle&&G.puzzle.spare)puzzleStatus('act');
}
/* phase: 'act'(내 행동 뒤) · 'end'(내가 턴을 끝냄) · 'foe'(상대 턴이 끝남) → 'win' | 'fail' | null
   여러 턴 퍼즐: goal.turns(기본 1) — 일격·정리는 그 턴 수 안에, 버티기는 그 턴 수만큼 상대 턴을 버티면 성공 */
function puzzleStatus(phase){
  const z=G.puzzle;if(!z)return null;
  // 지켜야 할 포켓몬: 필드에 살아 있거나, 손으로 돌아가 있으면(돌아와!) 무사
  const alive=id=>G.me.board.some(u=>u.id===id&&hpOf(u)>0)||G.me.hand.some(h=>h.id===id);
  if(G.me.hp<=0||G.over==='lose')return 'fail';
  if(z.keep&&z.keep.some(id=>![].concat(id).some(alive)))return 'fail';
  if(z.spare){const cnt=id=>G.ai.board.filter(u=>u.id===id&&hpOf(u)>0).length+G.ai.hand.filter(h=>h.id===id).length+(G.caught||[]).filter(x=>x===id).length;G.spareMax=G.spareMax||{};
    for(const id of z.spare){const c=cnt(id);if(c<(G.spareMax[id]||0))return 'fail';G.spareMax[id]=Math.max(G.spareMax[id]||0,c);}}
  if(G.pwin)return 'win';const last=(G.myTurns||1)>=(z.turns||1);
  if(z.type==='catch'&&z.targets.every(id=>(G.caught||[]).includes(id)))return 'win';
  if(phase==='end'&&last&&z.type==='catch')return 'fail';
  if(z.type==='defeat'&&!G.ai.board.some(u=>z.targets.includes(u.id)&&hpOf(u)>0)&&!G.ai.hand.some(h=>z.targets.includes(h.id)))return 'win';
  if(phase==='end'&&last&&z.type==='defeat')return 'fail';
  if(z.type==='lethal'&&(G.ai.hp<=0||G.over==='win'))return 'win';
  if(z.type==='clear'&&!G.ai.board.some(u=>hpOf(u)>0))return 'win';
  if(phase==='end'&&last&&(z.type==='lethal'||z.type==='clear'))return 'fail';
  if(phase==='foe'&&last&&z.type==='survive')return 'win';
  return null;
}
function doAction(side,a){return a.type==='skill'?useSkill(side,a.t):a.type==='play'?playCard(side,a.i,a.t):a.type==='exchange'?exchange(side,a.i):attack(side,a.uid,a.t);}

/* 퍼즐 상대(goal.spoil): 실수를 놓치지 않는 상대. 이번 턴에 둘 수 있는 줄 중, 그 뒤로 내가 아무리 잘 둬도 퍼즐을 못 깨는 줄이
   있으면 그 줄을 둔다(통제 가능 검사 robust와 같은 계산: 내 차례는 "이기는 수가 하나라도", 상대 차례는 "지게 만드는 수가 하나라도").
   없거나 계산이 너무 길어지면 보통 AI처럼 둔다. 통제 가능 검사를 통과한 퍼즐에만 켠다 — 바른 수를 두면 그런 줄은 없다. */
function puzzleSpoil(){const root=G,seed=G.pseed??1,LIM=40000;let nodes=0;const mm=new Map(),fm=new Map();
  const keepIds=new Set([].concat(...(G.puzzle.keep||[]).map(x=>[].concat(x))));
  const cl=()=>JSON.stringify(G),ld=s=>{G=JSON.parse(s);};
  const fk=()=>{const u=x=>[x.id,atkOf(x),hpOf(x),x.attacks,x.sick?1:0,x.frozen?1:0,x.iced?1:0,x.shield?1:0,(x.kwX||[]).join('')].join(',');
    return JSON.stringify([G.turn,G.myTurns,G.foeTurns,G.pwin?1:0,G.me.hp,G.me.armor,G.me.mana,G.me.hand.map(h=>h.id).sort(),G.me.board.map(u),G.me.deck,G.ai.hp,G.ai.armor,G.ai.mana,G.ai.hand.map(h=>h.id).sort(),G.ai.board.map(u),G.rocketUsed?1:0,G.caught]);};
  const acts=side=>{const A=aiActions(side).filter(a=>a.type!=='skill');if(side!=='ai')return A;
    const sc=a=>{if(a.type!=='attack')return 0;const f0=findUnit(a.uid);let v=f0?atkOf(f0.u):0;if(a.t==='face:me')v+=G.me.hp<=12?20:5;else{const f=findUnit(+String(a.t).slice(2));if(f&&keepIds.has(f.u.id))v+=40;}return v;};
    return A.map(a=>[sc(a),a]).sort((x,y)=>y[0]-x[0]).map(x=>x[1]);};
  const tick=()=>{if(++nodes>LIM)throw new Error('pz-budget');};
  const st=()=>{try{return puzzleStatus('act');}catch(e){return null;}};
  function endMine(){const s=cl();let r=false;try{seedRng(seed);endTurn('me');if(st()!=='fail'&&!G.over){startTurn('ai');r=foeOk();}else r=st()==='win';}catch(e){if(e.message==='pz-budget')throw e;r=false;}ld(s);return r;}
  function mine(){const k=fk();if(mm.has(k))return mm.get(k);tick();const z=st();let ok=false;
    if(z==='win')ok=true;else if(z!=='fail'&&G.over!=='lose'){const last=(G.myTurns||1)>=(G.puzzle.turns||1);if(!(last&&G.puzzle.type!=='survive'))ok=endMine();
      if(!ok){const cur=cl();for(const a of acts('me')){ld(cur);seedRng(seed);let r=false;try{if(doAction('me',a)){cleanupSafe();r=mine();}}catch(e){if(e.message==='pz-budget')throw e;}if(r){ok=true;break;}}ld(cur);}}
    mm.set(k,ok);return ok;}
  // 상대 차례에서 "내가 이길 수 있나"(true) — first면 나를 지게 만드는 첫 수를 돌려준다
  function foeOk(first){const k=fk();if(!first&&fm.has(k))return fm.get(k);tick();let ok=true,pick=null;
    const z0=st();if(z0==='fail'||G.over==='lose')ok=false;else if(z0==='win'||G.over==='win')ok=true;else{const cur=cl();
      for(const a of acts('ai')){ld(cur);seedRng(seed);let r=true;try{if(doAction('ai',a)){cleanupSafe();r=foeOk();}}catch(e){if(e.message==='pz-budget')throw e;}if(!r){ok=false;pick=a;break;}}
      ld(cur);if(ok&&!first){try{endTurn('ai');const z=puzzleStatus('foe');if(z==='fail'||G.over==='lose')ok=false;else if(z!=='win'){startTurn('me');ok=mine();}}catch(e){if(e.message==='pz-budget')throw e;ok=false;}ld(cur);}}
    if(first)return pick;fm.set(k,ok);return ok;}
  try{G=JSON.parse(JSON.stringify({...root,log:[],full:[],fx:[],quiet:true}));return foeOk(true);}catch(e){return null;}finally{G=root;}}
