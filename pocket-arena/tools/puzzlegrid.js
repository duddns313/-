// 직접 탐색(격자): 정해 둔 범위의 판을 빠짐없이 다 시험해서, 관문을 통과한 판만 남긴다.
// 공장(puzzlemake/puzzleset)은 "작은 핵심 → 키우기"라 핵심이 0개면 아무것도 못 만든다(예: 회색시티 바위 몸).
// 격자는 키우지 않으므로 그런 판에서도 찾는다. 대신 범위를 사람이 정한다.
// 사용: node tools/puzzlegrid.js tools/grids/<이름>.js [일꾼 수=4]  → drafts/grid-<이름>.jsonl (한 줄에 한 판)
// 격자 파일: module.exports={name, axes:{축이름:[값…]…}, make(v)=>spec|null, hand?:(v)=>[…](모두 써야 하는 카드), accept?:(정답 경로)=>bool, maxNodes?, robustNodes?}
// 관문: 풀림 → (여러 턴) 상대가 어떻게 해도 통함 + 첫 턴 정답 묶음 하나 / (한 턴) 정답 하나 → 손패 카드 모두 쓰임 → 군더더기 카드 없음(한 장 빼면 못 풂)
const path=require('path'),fs=require('fs'),cp=require('child_process');
const product=axes=>{const ks=Object.keys(axes);let out=[{}];for(const k of ks){const n=[];for(const o of out)for(const v of axes[k])n.push({...o,[k]:v});out=n;}return out;};
function check(G,v,L){const spec=G.make(v);if(!spec)return null;const turns=spec.goal.turns||1;
  let r;try{r=L.solve(spec,{maxNodes:G.maxNodes||30000,maxSols:200});}catch(e){return {gate:'error'};}if(!r.strategies.length)return {gate:'unsolved'};
  let sol=r.strategies[0];
  if(turns>1){let rb;try{rb=L.robust(spec,{firstSets:true,maxNodes:G.robustNodes||60000});}catch(e){return {gate:'error'};}
    if(rb.ok!==true)return {gate:'not-robust'};if(rb.sets.length!==1)return {gate:'many-first'};sol=r.strategies.find(x=>x.set.split(' | ')[0]===rb.sets[0])||sol;}
  else if(r.strategies.length!==1)return {gate:'many'};
  const cards=G.hand?G.hand(v):spec.me.hand;const used=cards.every(c=>sol.path.some(p=>p.includes(L.PA.CARDS[c].name)));if(!used)return {gate:'unused'};
  if(G.accept&&!G.accept(sol.path))return {gate:'rejected'};
  if(L.fillers(spec).length)return {gate:'filler'};
  let rnd=0;try{rnd=L.randomRate(spec,300);}catch(e){}
  return {gate:'ok',spec,rnd,steps:sol.path.filter(p=>!p.startsWith('[')).length,path:sol.path.join(' → ')};}
if(process.env.GRID_WORKER){const G=require(path.resolve(process.argv[2])),L=require('./puzzlelab.js');const me=+process.env.GRID_WORKER-1,n=+process.env.GRID_N;
  const all=product(G.axes);const st={};let k=0;for(let i=me;i<all.length;i+=n){if(++k%100===0)process.send({prog:100});const res=check(G,all[i],L);const g=res?res.gate:'skip';st[g]=(st[g]||0)+1;if(res&&res.gate==='ok')process.send({hit:{v:all[i],...res}});}
  process.send({done:st});}
else{const file=process.argv[2],N=+(process.argv[3]||4);const G=require(path.resolve(file));const total=product(G.axes).length;
  const out=path.join(__dirname,'..','drafts',`grid-${G.name}.jsonl`);fs.writeFileSync(out,'');const t0=Date.now(),sum={};let left=N,hits=0,done=0,lastP=0;
  console.error(`격자 ${G.name}: ${total}판 · 일꾼 ${N}`);
  for(let w=1;w<=N;w++){const c=cp.fork(__filename,[file],{env:{...process.env,GRID_WORKER:String(w),GRID_N:String(N)}});
    c.on('message',m=>{if(m.prog){done+=m.prog;const now=Date.now();if(now-lastP>60000){lastP=now;const el=(now-t0)/1000;console.log('PROG',`${done}/${total}`,`${(done/total*100).toFixed(1)}%`,`남은 시간 약 ${Math.round(el/done*(total-done)/60)}분`);}}if(m.hit){hits++;fs.appendFileSync(out,JSON.stringify(m.hit)+'\n');console.log('HIT',JSON.stringify({v:m.hit.v,rnd:m.hit.rnd,steps:m.hit.steps}),m.hit.path);}
      if(m.done){for(const k in m.done)sum[k]=(sum[k]||0)+m.done[k];if(--left===0){console.log('STATS',JSON.stringify(sum),`hits ${hits}`,`${((Date.now()-t0)/1000).toFixed(0)}s`);}}});}}
