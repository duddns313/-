// 퍼즐 탐색기(거꾸로 짓기 보조): 손패·내 필드는 장면대로 고정하고, 상대 필드·체력·마나 조합을 훑어
// "답 하나 + 모든 카드 사용 + 필수 기술 포함"인 판만 남긴 뒤 검사기 등급으로 줄 세운다.
// 사용: node tools/puzzleexplore.js <설정.js> <저장.json>
const L=require('./puzzlelab.js'),Ck=require('./puzzlecheck.js'),fs=require('fs');const PA=L.PA;
const conf=require(require('path').resolve(process.argv[2]));
function* multisets(pool,k,start=0,cur=[]){if(cur.length===k){yield cur.slice();return;}for(let i=start;i<pool.length;i++){cur.push(pool[i]);yield* multisets(pool,k,i,cur);cur.pop();}}
const out=[];let n=0;const t0=Date.now();
for(const size of conf.foeSizes)for(const foes of multisets(conf.foePool,size))for(const mana of conf.mana)for(const hp of conf.foeHp||[30]){
  const spec=JSON.parse(JSON.stringify(conf.base));spec.me.mana=mana;spec.ai.hp=hp;spec.ai.board=foes.map(f=>typeof f==='string'?{id:f}:{...f});if(conf.fix)conf.fix(spec);n++;
  const r=L.solve(spec,{maxNodes:conf.maxNodes||30000,maxSols:400});if(r.strategies.length!==1)continue;
  const path=r.strategies[0].path,used=path.join(' '),steps=path.filter(x=>x!=='[턴 종료]').length;if(steps<(conf.minSteps||6))continue;
  const cards=[...spec.me.hand,...(spec.me.deck||[])];if(cards.some((id,i)=>(used.split(PA.CARDS[id].name).length-1)<cards.slice(0,i+1).filter(x=>x===id).length))continue;
  const tk=Ck.tricksOf(spec,path);if((conf.mustTricks||[]).some(t=>!tk.includes(t)))continue;
  const d=L.depthToSolve(spec,6,5);out.push({spec,steps,depth:d,tricks:tk,path});process.stderr.write(`후보 ${out.length}: 단계 ${steps} 몇수앞 ${d} 기술 ${tk.join(',')} (${n}번째 판, ${((Date.now()-t0)/1000)|0}초)\n`);}
out.sort((a,b)=>b.depth-a.depth||b.steps-a.steps);fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1));console.log(`훑은 판 ${n} · 후보 ${out.length}`);
for(const o of out.slice(0,5))console.log(`단계 ${o.steps} 몇수앞 ${o.depth} [${o.tricks}] ${JSON.stringify(o.spec.ai)} 마나${o.spec.me.mana}\n   ${o.path.join(' · ')}`);
