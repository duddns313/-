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

