// 퍼즐 연구실: 퍼즐 하나의 "어려움"을 숫자로 잰다.
//  - 풀이(전략) 수: 행동 순서만 다른 것은 같은 전략으로 본다
//  - 무작위 플레이 성공률: 아무렇게나 둘 때 우연히 풀릴 확률 (낮을수록 어려움)
//  - AI 성공 여부: 게임의 어려움 AI가 내 자리에서 두면 풀리는가 (풀리면 "뻔한" 퍼즐)
//  - 의외의 수: 정답의 각 단계에서 AI가 고르는 수와 다른 횟수 (많을수록 직관에 반함)
//  - 순서 민감도: 정답 행동들을 다른 순서로 두면 실패하는 비율
//  - 남는 자원: 정답 후 남는 마나 · 쓰지 않은 카드 (0이면 빠듯함)
const fs=require('fs'),vm=require('vm'),path=require('path');
const ENGINE=path.join(__dirname,'..','engine.js');
function load(){const ctx={console,Math,JSON};ctx.globalThis=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync(ENGINE,'utf8'),ctx);return ctx.PA;}
const PA=load();
const clone=()=>JSON.parse(JSON.stringify(PA.G));
// 여러 턴 퍼즐(goal.turns>1): "[다음 턴]"도 하나의 행동 — 상대 턴을 (같은 씨앗으로) 돌리고 내 다음 턴을 시작한다
const rawDo=PA.doAction;
function nextTurn(){const st=foeTurn(PA.G.pseed??1);if(st==='win'){PA.G.pwin=true;return true;}if(!st&&!PA.G.over)PA.startTurn('me');return true;}
PA.doAction=(side,a)=>a.type==='next'?nextTurn():rawDo(side,a);
const canNext=()=>{const G=PA.G;return !!(G.puzzle&&!G.over&&(G.myTurns||1)<(G.puzzle.turns||1));};
function key(){const G=PA.G,u=x=>[x.id,PA.atkOf(x),PA.hpOf(x),x.attacks,x.sick?1:0,x.frozen?1:0,x.iced?1:0,x.shield?1:0,x.kwX.join('')].join(',');
  return JSON.stringify([G.myTurns||1,G.pwin?1:0,G.me.maxMana,G.ai.hand.map(h=>h.id).sort(),G.me.hp,G.me.mana,G.me.hand.map(h=>h.id).sort(),G.me.board.map(u),G.me.deck,G.ai.hp,G.ai.armor,G.ai.board.map(u)]);}
function acts(){const G=PA.G,out=[];
  G.me.hand.forEach((h,i)=>{const c=PA.playCheck('me',i);if(!c.ok)return;if(c.targets)c.targets.forEach(t=>out.push({type:'play',i,t}));else out.push({type:'play',i,t:null});});
  G.me.board.forEach(u=>{if(PA.canAttack(u))for(const t of PA.attackTargets('me',u.uid))out.push({type:'attack',uid:u.uid,t});});
  if(canNext())out.push({type:'next'});return out;}
function label(a){if(a.type==='next')return '[다음 턴]';const G=PA.G,tn=t=>{if(!t)return '';if(t==='face:ai')return '상대';if(t==='face:me')return '나';const f=PA.findUnit(+t.slice(2));return f?(f.side==='me'?'내':'적')+PA.CARDS[f.u.id].name:t;};
  if(a.type==='play')return PA.CARDS[G.me.hand[a.i].id].name+(a.t?'→'+tn(a.t):'');return PA.CARDS[PA.findUnit(a.uid).u.id].name+'⚔'+tn(a.t);}
function foeTurn(seed){PA.seedRng(seed);PA.endTurn('me');if(!PA.G.over){PA.startTurn('ai');for(let k=0;k<40&&!PA.G.over;k++){const a=PA.aiNextAction('ai');if(!a)break;if(!PA.doAction('ai',a))break;if(PA.puzzleStatus('act')==='win')return 'win';}if(!PA.G.over)PA.endTurn('ai');}
  return PA.puzzleStatus(PA.G.over==='lose'?'act':'foe');}
function endStatus(spec){if(spec.goal.type!=='survive')return 'fail';const s=clone();const st=foeTurn(spec.seed||1);PA.G=s;return st;}
// 모든 풀이 (패배 상태는 기억해서 다시 안 봄)
function solve(spec,{maxSols=3000,maxNodes=300000}={}){
  PA.setupPuzzle(JSON.parse(JSON.stringify(spec)));const dead=new Set(),sols=[];let nodes=0;
  const dfs=(path)=>{nodes++;const st=PA.puzzleStatus('act');if(st==='win'){sols.push(path.slice());return true;}if(st==='fail')return false;
    const k=key();if(dead.has(k))return false;let ok=false;
    if(endStatus(spec)==='win'){sols.push([...path,'[턴 종료]']);ok=true;}
    if(nodes>maxNodes||sols.length>maxSols)return ok;
    for(const a of acts()){const s=clone(),nm=label(a);PA.seedRng(spec.seed||1);if(PA.doAction('me',a)&&dfs([...path,nm]))ok=true;PA.G=s;}
    if(!ok)dead.add(k);return ok;};
  dfs([]);const strat=new Map();for(const p of sols){const s=p.filter(x=>x!=='[턴 종료]').join('\n').split('[다음 턴]').map(seg=>seg.split('\n').filter(Boolean).sort().join(' + ')).join(' | ');if(!strat.has(s))strat.set(s,p);}
  return {nodes,sols,strategies:[...strat.entries()].map(([k,p])=>({set:k,path:p}))};}
// 아무렇게나 두기: 매 순간 가능한 행동 + "턴 끝내기" 중 하나를 무작위로
function randomRate(spec,n=2000){let w=0;for(let r=0;r<n;r++){PA.setupPuzzle(JSON.parse(JSON.stringify(spec)));let st=null;
  for(let k=0;k<20;k++){st=PA.puzzleStatus('act');if(st)break;const A=acts();if(!A.length||Math.random()<1/(A.length+1)){st=spec.goal.type==='survive'?foeTurn(spec.seed||1):'fail';break;}PA.seedRng(spec.seed||1);PA.doAction('me',A[Math.floor(Math.random()*A.length)]);}
  if((st||PA.puzzleStatus('act'))==='win')w++;}return w/n;}
// 게임 AI(어려움)가 내 자리에서 둔다
function aiSolves(spec){PA.setupPuzzle(JSON.parse(JSON.stringify(spec)));PA.G.smart.me=2;for(let k=0;k<30;k++){const st=PA.puzzleStatus('act');if(st)return st==='win';const a=PA.aiNextAction('me');if(!a)break;PA.seedRng(spec.seed||1);if(!PA.doAction('me',a))break;}
  const st=PA.puzzleStatus('act');if(st)return st==='win';return spec.goal.type==='survive'&&foeTurn(spec.seed||1)==='win';}
// 정답 경로에서 AI가 다른 수를 두려는 횟수
function surprise(spec,pathLabels){PA.setupPuzzle(JSON.parse(JSON.stringify(spec)));PA.G.smart.me=2;let n=0;
  for(const lb of pathLabels){if(lb==='[턴 종료]')break;const A=acts(),a=A.find(x=>label(x)===lb);if(!a)break;const ai=PA.aiNextAction('me');if(!ai||label(ai)!==lb)n++;PA.seedRng(spec.seed||1);PA.doAction('me',a);}return n;}
// 정답 행동을 무작위 순서로 다시 두면 성공하는 비율
function orderRate(spec,pathLabels,n=300){const base=pathLabels.filter(x=>x!=='[턴 종료]');let w=0,tried=0;
  for(let r=0;r<n;r++){const perm=base.slice().sort(()=>Math.random()-.5);PA.setupPuzzle(JSON.parse(JSON.stringify(spec)));let ok=true;
    for(const lb of perm){const a=acts().find(x=>label(x)===lb);if(!a){ok=false;break;}PA.seedRng(spec.seed||1);PA.doAction('me',a);}
    tried++;if(ok){let st=PA.puzzleStatus('act');if(!st&&spec.goal.type==='survive')st=foeTurn(spec.seed||1);if(st==='win')w++;}}return w/tried;}
function analyze(spec,opt={}){const r=solve(spec,opt);if(!r.strategies.length)return {ok:false,nodes:r.nodes,strategies:0};
  const best=r.strategies.map(s=>s.path).sort((a,b)=>a.length-b.length)[0];
  const handN=spec.me.hand.length+(spec.me.deck||[]).length;
  const m={ok:true,nodes:r.nodes,strategies:r.strategies.length,steps:best.filter(x=>x!=='[턴 종료]').length,random:randomRate(spec,opt.rn||1500),ai:aiSolves(spec),surprise:surprise(spec,best),order:orderRate(spec,best),path:best,all:r.strategies.map(s=>s.set)};
  // 어려움 점수: 높을수록 어려움
  m.score=+(m.surprise*2+m.steps*0.6+(1-m.order)*3+Math.min(4,-Math.log10(Math.max(m.random,1e-4)))*1.5-(m.ai?4:0)-(m.strategies-1)*1.5).toFixed(2);
  return m;}
module.exports={PA,solve,analyze,randomRate,aiSolves};
if(require.main===module){const spec=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const m=analyze(spec);console.log(JSON.stringify(m,null,1));}
// ---------- 사람처럼 두는 플레이어들 ----------
// 사람은 무작위로 두지 않는다. "보이는 대로" 두는 몇 가지 습관을 흉내 내서, 그 습관으로 풀리면 쉬운 퍼즐이다.
function evalState(spec){const G=PA.G,z=spec.goal,sum=(b,f)=>b.filter(u=>PA.hpOf(u)>0).reduce((s,u)=>s+f(u),0);
  if(PA.puzzleStatus('act')==='win')return 1e6;if(PA.puzzleStatus('act')==='fail')return -1e6;
  let e=0;const keepAlive=(z.keep||[]).every(id=>G.me.board.some(u=>u.id===id&&PA.hpOf(u)>0));if(!keepAlive)return -1e6;
  if(z.type==='lethal')e=-G.ai.hp*3-G.ai.armor*3-sum(G.ai.board,u=>PA.has(u,'taunt')?6:0);
  else if(z.type==='clear')e=-G.ai.board.filter(u=>PA.hpOf(u)>0).length*10-sum(G.ai.board,u=>PA.hpOf(u));
  else e=-sum(G.ai.board,u=>(u.frozen||u.iced)?0:PA.atkOf(u)*3)-G.ai.board.filter(u=>PA.hpOf(u)>0).length*4+sum(G.me.board,u=>(u.shield?4:0)+PA.hpOf(u));
  return e+sum(G.me.board,u=>PA.atkOf(u)+PA.hpOf(u))*0.2+G.me.mana*0.1;}
function playPolicy(spec,pick){PA.setupPuzzle(JSON.parse(JSON.stringify(spec)));
  for(let k=0;k<20;k++){const st=PA.puzzleStatus('act');if(st)return st==='win';const A=acts();if(!A.length)break;const a=pick(A);if(!a)break;PA.seedRng(spec.seed||1);PA.doAction('me',a);}
  const st=PA.puzzleStatus('act');if(st)return st==='win';return spec.goal.type==='survive'&&foeTurn(spec.seed||1)==='win';}
const noise=()=>Math.random()*0.5;
function greedy1(spec){return playPolicy(spec,A=>{const base=evalState(spec);let best=null,bs=base+0.01;for(const a of A){const s=clone();PA.seedRng(spec.seed||1);PA.doAction('me',a);const v=evalState(spec)+noise();PA.G=s;if(v>bs){bs=v;best=a;}}return best;});}
function greedy2(spec){return playPolicy(spec,A=>{const base=evalState(spec);let best=null,bs=base+0.01;for(const a of A){const s=clone();PA.seedRng(spec.seed||1);PA.doAction('me',a);let v=evalState(spec);
    if(v<1e6){for(const b of acts()){const s2=clone();PA.seedRng(spec.seed||1);PA.doAction('me',b);v=Math.max(v,evalState(spec));PA.G=s2;}}v+=noise();PA.G=s;if(v>bs){bs=v;best=a;}}return best;});}
function faceRush(spec){return playPolicy(spec,A=>{const G=PA.G,dmgFace=a=>{const s=clone();const h=G.ai.hp;PA.seedRng(spec.seed||1);PA.doAction('me',a);const d=h-PA.G.ai.hp,ok=evalState(spec)>-1e6;PA.G=s;return ok?d:-1;};
  const face=A.filter(a=>a.t==='face:ai').map(a=>[a,dmgFace(a)+noise()]).sort((x,y)=>y[1]-x[1]);if(face.length&&face[0][1]>0)return face[0][0];
  const taunts=G.ai.board.filter(u=>PA.has(u,'taunt')&&PA.hpOf(u)>0).map(u=>'u:'+u.uid);const ta=A.filter(a=>taunts.includes(a.t));if(ta.length)return ta[Math.floor(Math.random()*ta.length)];
  const any=A.filter(a=>a.t&&a.t.startsWith('u:')&&PA.findUnit(+a.t.slice(2)).side==='ai');return any.length&&Math.random()<.5?any[Math.floor(Math.random()*any.length)]:null;});}
function trader(spec){return playPolicy(spec,A=>{const G=PA.G;const threats=G.ai.board.filter(u=>PA.hpOf(u)>0).sort((a,b)=>PA.atkOf(b)-PA.atkOf(a)+noise()-0.25);
  for(const t of threats){const hits=A.filter(a=>a.t==='u:'+t.uid);if(hits.length)return hits[Math.floor(Math.random()*hits.length)];}
  const own=A.filter(a=>a.type==='play'&&(!a.t||a.t.startsWith('u:')&&PA.findUnit(+a.t.slice(2)).side==='me'));return own.length?own[Math.floor(Math.random()*own.length)]:null;});}
function humanRates(spec,n=150){const r={};for(const [k,f] of Object.entries({greedy1,greedy2,faceRush,trader})){let w=0;for(let i=0;i<n;i++)if(f(spec))w++;r[k]=w/n;}return r;}
const _analyze=analyze;
function analyze2(spec,opt={}){const m=_analyze(spec,opt);if(!m.ok)return m;m.human=humanRates(spec,opt.hn||120);m.humanMax=Math.max(...Object.values(m.human));
  m.score=+(m.score+(1-m.humanMax)*5-(m.humanMax>0.2?4:0)).toFixed(2);return m;}
module.exports.analyze=analyze2;module.exports.humanRates=humanRates;
// 함정 수: 끝까지 둔 결과가 "아깝게 실패"인 서로 다른 전략 수 (상대 체력 1~2 남김, 1마리 남김, 지킬 포켓몬만 쓰러짐 등)
function traps(spec,{maxNodes=60000}={}){PA.setupPuzzle(JSON.parse(JSON.stringify(spec)));const seen=new Set(),near=new Set();let nodes=0;
  const z=spec.goal;
  const nearMiss=()=>{const G=PA.G;if(z.type==='lethal')return G.ai.hp>0&&G.ai.hp<=2;if(z.type==='clear')return G.ai.board.filter(u=>PA.hpOf(u)>0).length===1;return false;};
  const dfs=(path)=>{nodes++;if(nodes>maxNodes)return;const st=PA.puzzleStatus('act');if(st)return;const k=key();if(seen.has(k))return;seen.add(k);
    const A=acts();if(!A.length||true){if(nearMiss())near.add(path.slice().sort().join('+'));}
    for(const a of A){const s=clone(),nm=label(a);PA.seedRng(spec.seed||1);PA.doAction('me',a);dfs([...path,nm]);PA.G=s;}};
  dfs([]);return near.size;}
module.exports.traps=traps;module.exports.evalState=evalState;module.exports.label=label;
// 세 수 앞(greedy3): 사람이 작은 퍼즐을 머릿속으로 끝까지 따져 보는 것을 흉내 낸다.
// 매 순간 "세 수 안에 도달할 수 있는 가장 좋은 판"을 기준으로 첫 수를 고른다. 이걸로 풀리면 "따져 보면 풀리는" 퍼즐.
function look(spec,d){let v=evalState(spec);if(d<=0||v>=1e6||v<=-1e6)return v;for(const b of acts()){const s=clone();PA.seedRng(spec.seed||1);PA.doAction('me',b);v=Math.max(v,look(spec,d-1));PA.G=s;if(v>=1e6)break;}
  if(spec.goal.type==='survive'){const s=clone();const st=foeTurn(spec.seed||1);PA.G=s;if(st==='win')v=1e6;}return v;}
function greedyK(spec,K){return playPolicy(spec,A=>{const base=evalState(spec);let best=null,bs=base+0.01;for(const a of A){const s=clone();PA.seedRng(spec.seed||1);PA.doAction('me',a);const v=look(spec,K-1)+noise();PA.G=s;if(v>bs){bs=v;best=a;}}return best;});}
module.exports.greedyK=greedyK;module.exports.depthToSolve=(spec,maxK=5,n=10)=>{for(let K=1;K<=maxK;K++){let w=0;for(let i=0;i<n;i++)if(greedyK(spec,K))w++;if(w/n>0.3)return K;}return maxK+1;};
module.exports.acts=acts;module.exports.clone=clone;module.exports.key=key;
module.exports.foeTurn=foeTurn;
// 정답을 "다시 둘 수 있는 행동 목록"으로: 손패 번호 + 대상(필드 자리 번호). 브라우저 테스트가 그대로 따라 둔다.
function solutionActions(spec){const r=solve(spec);if(!r.strategies.length)return null;const path=r.strategies[0].path;PA.setupPuzzle(JSON.parse(JSON.stringify(spec)));
  const ref=t=>{if(!t||t.startsWith('face:'))return t;const f=PA.findUnit(+t.slice(2));return {side:f.side,idx:PA.G[f.side].board.indexOf(f.u)};};
  const out=[];const rec=i=>{if(i>=path.length)return PA.puzzleStatus('act')==='win';if(path[i]==='[다음 턴]'){const s=clone();PA.doAction('me',{type:'next'});out.push({next:true});if(rec(i+1))return true;out.pop();PA.G=s;return false;}if(path[i]==='[턴 종료]'){const s=clone();const st=foeTurn(spec.seed||1);PA.G=s;if(st!=='win')return false;out.push({end:true});return true;}
    for(const a of acts()){if(label(a)!==path[i])continue;const s=clone();const step=a.type==='play'?{type:'play',i:a.i,t:ref(a.t)}:{type:'attack',from:PA.G.me.board.findIndex(u=>u.uid===a.uid),t:ref(a.t)};
      PA.seedRng(spec.seed||1);PA.doAction('me',a);out.push(step);if(rec(i+1))return true;out.pop();PA.G=s;}return false;};
  rec(0);return {path,steps:out};}
module.exports.solutionActions=solutionActions;
// 통제 가능성(robust): 상대가 "누구를 치든, 치지 않든"(모든 공격 순서·대상, 손패 카드) 내가 이길 수 있는가.
// 하스스톤 퍼즐처럼 위협이 다 보이면 계산할 수 있어야 한다 — 상대 AI의 성격을 맞혀야 풀리는 퍼즐은 불공평.
// 돌려주는 값: {ok, sets:[이기는 첫 턴 행동 묶음…], nodes}  (sets는 firstSets:true일 때만 모두 셈)
function robust(spec,{firstSets=false,maxNodes=400000}={}){
  const seed=spec.seed||1;const fk=()=>{const G=PA.G,u=x=>[x.id,PA.atkOf(x),PA.hpOf(x),x.attacks,x.sick?1:0,x.frozen?1:0,x.iced?1:0,x.shield?1:0,(x.kwX||[]).join('')].join(',');
    return JSON.stringify([G.myTurns,G.foeTurns,G.pwin?1:0,G.me.hp,G.me.armor,G.me.mana,G.me.maxMana,G.me.hand.map(h=>h.id).sort(),G.me.board.map(u),G.me.deck,G.ai.hp,G.ai.armor,G.ai.mana,G.ai.hand.map(h=>h.id).sort(),G.ai.board.map(u),G.rocketUsed?1:0]);};
  const mm=new Map(),fm=new Map();let nodes=0;
  const myActs=()=>{const G=PA.G,A=[];G.me.hand.forEach((h,i)=>{const c=PA.playCheck('me',i);if(!c.ok)return;if(c.targets)c.targets.forEach(t=>A.push({type:'play',i,t}));else A.push({type:'play',i,t:null});});
    G.me.board.forEach(u=>{if(PA.canAttack(u))for(const t of PA.attackTargets('me',u.uid))A.push({type:'attack',uid:u.uid,t});});return A;};
  const foeActs=()=>{const G=PA.G,A=[];G.ai.hand.forEach((h,i)=>{const c=PA.playCheck('ai',i);if(!c.ok)return;if(c.targets)c.targets.forEach(t=>A.push({type:'play',i,t}));else A.push({type:'play',i,t:null});});
    G.ai.board.forEach(u=>{if(PA.canAttack(u))for(const t of PA.attackTargets('ai',u.uid))A.push({type:'attack',uid:u.uid,t});});
    // 위험한 수부터(지켜야 할 포켓몬 → 트레이너 → 센 공격자 순): 지는 길을 일찍 찾으면 나머지는 안 봐도 된다
    const keep=new Set([].concat(...(G.puzzle.keep||[]).map(x=>[].concat(x))));
    const sc=a=>{if(a.type!=='attack')return 0;const u=PA.findUnit(a.uid).u;let v=PA.atkOf(u);if(a.t==='face:me')v+=G.me.hp<=12?20:5;else{const f=PA.findUnit(+a.t.slice(2));if(f&&keep.has(f.u.id))v+=40;}return v;};
    return A.map(a=>[sc(a),a]).sort((x,y)=>y[0]-x[0]).map(x=>x[1]);};
  const endMine=()=>{const s=clone();let r=false;try{PA.seedRng(seed);PA.endTurn('me');if(PA.puzzleStatus('act')!=='fail'&&!PA.G.over){PA.startTurn('ai');r=foe();}else r=PA.puzzleStatus('act')==='win';}catch(e){r=false;}PA.G=s;return r;};
  function mine(){const k=fk();if(mm.has(k))return mm.get(k);if(++nodes>maxNodes)throw new Error('budget');
    const st=PA.puzzleStatus('act');let ok=false;if(st==='win')ok=true;else if(st!=='fail'){
      const last=(PA.G.myTurns||1)>=(PA.G.puzzle.turns||1);if(!(last&&PA.G.puzzle.type!=='survive'))ok=endMine();
      if(!ok)for(const a of myActs()){const s=clone();PA.seedRng(seed);let r=false;try{if(rawDo('me',a))r=mine();}catch(e){if(e.message==='budget')throw e;}PA.G=s;if(r){ok=true;break;}}}
    mm.set(k,ok);return ok;}
  function foe(){const k=fk();if(fm.has(k))return fm.get(k);if(++nodes>maxNodes)throw new Error('budget');
    let ok=true;const z0=PA.puzzleStatus('act');if(z0==='fail'||PA.G.over==='lose')ok=false;else if(z0==='win')ok=true;else{
      // 위험한 공격부터 보고, 마지막에 "여기서 멈추면"
      for(const a of foeActs()){const s2=clone();PA.seedRng(seed);let r=true;try{if(rawDo('ai',a))r=foe();}catch(e){if(e.message==='budget')throw e;}PA.G=s2;if(!r){ok=false;break;}}
      if(ok){const s=clone();try{PA.endTurn('ai');const st=PA.puzzleStatus('foe');if(st==='fail'||PA.G.over==='lose')ok=false;else if(st!=='win'){PA.startTurn('me');ok=mine();}}catch(e){if(e.message==='budget')throw e;ok=false;}PA.G=s;}}
    fm.set(k,ok);return ok;}
  PA.setupPuzzle(JSON.parse(JSON.stringify(spec)));
  try{if(!firstSets)return {ok:mine(),nodes};
    // 첫 턴에 둘 수 있는 행동 묶음마다: 그걸 하고 턴을 끝내면 상대가 어떻게 해도 이기는가
    const sets=new Set();const seen=new Set();
    const walk=(path)=>{const k=fk();if(seen.has(k))return;seen.add(k);if(PA.puzzleStatus('act')==='win'){sets.add(path.slice().sort().join(' + '));return;}
      if(endMine())sets.add(path.slice().sort().join(' + '));
      for(const a of myActs()){const s=clone(),nm=label(a);PA.seedRng(seed);try{if(rawDo('me',a))walk([...path,nm]);}catch(e){if(e.message==='budget')throw e;}PA.G=s;}};
    walk([]);return {ok:sets.size>0,sets:[...sets],nodes};}
  catch(e){if(e.message==='budget')return {ok:null,nodes,budget:true};throw e;}}
module.exports.robust=robust;
// ---------- 배우는 가상 플레이어 (v2: 실제 플레이 기록으로 맞춤) ----------
// 연구(Jarušek & Pelánek, Sokoban): 사람 난이도는 "최단 풀이 길이"보다 "상태 공간을 헤매는 사람 모형"이 더 잘 맞힌다.
// 그래서: 보이는 대로 좋아 보이는 수를 확률적으로 고르고(softmax), 실패하면 그 길을 기억해서 다음엔 덜 고르는 플레이어가
// 몇 번 만에 깨는지 센다. 상대 턴은 실제 게임과 똑같이 AI가 둔다 → 상대 AI를 맞혀야 하는 판은 시도 수가 크게 늘어난다.
function learnerTries(spec,{runs=12,cap=60,temp=4,novelty=6,depth=0,mem=8}={}){const seed=spec.seed||1;const out=[];
  for(let r=0;r<runs;r++){const bad=new Map();let tries=0,won=false;
    while(tries<cap&&!won){tries++;PA.setupPuzzle(JSON.parse(JSON.stringify(spec)));const path=[];const usedIds=new Set();
      for(let k=0;k<40;k++){const st=PA.puzzleStatus('act');if(st){won=st==='win';break;}
        const A=acts();const opts=A.map(a=>{const nm=label(a);const s=clone();let v;let cardId=a.type==='play'?PA.G.me.hand[a.i].id:null;
          PA.seedRng(seed);try{PA.doAction('me',a);v=depth>0&&a.type!=='next'?look(spec,depth):evalState(spec);}catch(e){v=-1e6;}PA.G=s;
          if(a.type==='next')v=evalState(spec)-1; // 턴 넘기기는 할 게 없을 때
          if(cardId&&!usedIds.has(cardId))v+=novelty; // 사람은 손에 든 새 카드를 일단 써 본다
          const key=[...path,nm].join('>');v-=(bad.get(key)||0)*mem;return {a,nm,v,cardId};});
        // 턴 끝내기(마지막 턴이 아니면 next로 처리됨, 마지막 턴이면 종료)
        const keyEnd=[...path,'END'].join('>');opts.push({end:true,nm:'END',v:evalState(spec)-2-(bad.get(keyEnd)||0)*mem});
        const vs=opts.map(o=>o.v>-1e5?o.v:-1e5),mx=Math.max(...vs);const ws=vs.map(v=>Math.exp((v-mx)/temp));const tot=ws.reduce((a,b)=>a+b,0);
        let x=Math.random()*tot,ch=opts[opts.length-1];for(let i=0;i<opts.length;i++){x-=ws[i];if(x<=0){ch=opts[i];break;}}
        path.push(ch.nm);if(ch.end){const st=PA.puzzleStatus('end');if(st==='win'){won=true;break;}
          if(spec.goal.type==='survive'||canNext()){const f=foeTurn(seed);if(f==='win'){won=true;break;}if(f==='fail'||PA.G.over)break;if(canNext()||(PA.G.myTurns||1)<(spec.goal.turns||1)){PA.startTurn('me');continue;}
            if(spec.goal.type==='survive'){won=PA.puzzleStatus('foe')==='win';break;}}break;}
        if(ch.cardId)usedIds.add(ch.cardId);PA.seedRng(seed);PA.doAction('me',ch.a);}
      if(!won)for(let i=1;i<=path.length;i++){const k=path.slice(0,i).join('>');bad.set(k,(bad.get(k)||0)+1/(path.length-i+1));}}
    out.push(won?tries:cap);}
  out.sort((a,b)=>a-b);return {median:out[out.length>>1],mean:+(out.reduce((a,b)=>a+b,0)/out.length).toFixed(1),all:out};}
module.exports.learnerTries=learnerTries;
// 군더더기 카드: 손패에서 그 카드 한 장을 빼도 여전히 풀리면 "없어도 되는 카드"다 (정답 끝에 그냥 버리듯 쓰는 카드 등).
// 여러 턴이면 '상대가 어떻게 둬도 통하는가'로 본다. 모든 카드가 의미 있어야 한다 → 돌려주는 목록이 비어야 통과. (같은 카드가 여러 장이면 한 장만 빼 본다)
function fillers(spec,{maxNodes=30000}={}){const out=[];const ids=[...new Set(spec.me.hand)];
  for(const id of ids){const s=JSON.parse(JSON.stringify(spec));s.me.hand.splice(s.me.hand.indexOf(id),1);
    let r;try{r=solve(s,{maxNodes,maxSols:1});}catch(e){continue;}if(!r.strategies.length)continue;
    // 여러 턴: 상대가 어떻게 둬도 통해야 '빼도 된다' — 상대의 응수를 막는 데 필요한 카드는 군더더기가 아니다
    if((s.goal.turns||1)>1){let rb;try{rb=robust(s,{maxNodes:maxNodes*2});}catch(e){continue;}if(rb.ok!==true)continue;}
    out.push(id);}
  return out;}
module.exports.fillers=fillers;
