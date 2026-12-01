// 퍼즐 만들기 공장 (v27): 레시피 하나 → 몇 분 안에 등급 후보 목록.
// 원칙: 싼 검사를 먼저, 비싼 검사는 살아남은 몇 개에만. 코어 4개로 나눠 돌린다.
//  1단계(판마다 ~0.1~1초): 답 하나 · 모든 카드 쓰임 · 단계 · 뜻밖의 수(계산형 사람이 못 푸는가)
//  2단계(후보마다 ~5초): 아까운 함정(열쇠수를 빼면 1~2 모자람)
//  "몇 수 앞"(1개에 2분)은 사람 난이도를 잘 못 맞혀서 관문에서 뺐다(보고용: puzzlecheck --full).
// 사용: node tools/puzzlemake.js <레시피.js> <저장.json>
// 레시피: {base, handPool, handSize:[4,5], fixedHand:[], deckPool:[[]], foePool, foeSizes, mana, foeHp,
//          minSteps, minOdd, minTries, maxNodes, budgetSec, fix(spec)}
const {fork}=require('child_process'),path=require('path'),fs=require('fs');
function* combos(pool,k,start=0,cur=[]){if(cur.length===k){yield cur.slice();return;}for(let i=start;i<pool.length;i++){cur.push(pool[i]);yield* combos(pool,k,i+1,cur);cur.pop();}}
function* multisets(pool,k,start=0,cur=[]){if(cur.length===k){yield cur.slice();return;}for(let i=start;i<pool.length;i++){cur.push(pool[i]);yield* multisets(pool,k,i,cur);cur.pop();}}
// 같은 순서로 훑으면 앞쪽 판만 보게 되므로, 정해진 씨앗으로 섞어서 시간 제한 안에 고르게 본다
function specs(R){const all=[...specsRaw(R)];let a=R.seed||7;const rnd=()=>{a=(a*1103515245+12345)&0x7fffffff;return a/0x7fffffff;};
  for(let i=all.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[all[i],all[j]]=[all[j],all[i]];}return all;}
function* specsRaw(R){const fixed=R.fixedHand||[];
  for(const hs of R.handSize||[0])for(const hand of combos(R.handPool||[],hs))for(const deck of R.deckPool||[[]])
  for(const fs of R.foeSizes)for(const foes of multisets(R.foePool,fs))for(const mana of R.mana)for(const hp of R.foeHp||[30]){
    const s=JSON.parse(JSON.stringify(R.base));s.me.hand=[...fixed,...hand];s.me.deck=deck.slice();s.me.mana=mana;s.ai.hp=hp;
    s.ai.board=foes.map(f=>typeof f==='string'?{id:f}:JSON.parse(JSON.stringify(f)));if(R.fix&&R.fix(s)===false)continue;yield s;}}
if(process.argv[2]==='--worker'){
  const L=require('./puzzlelab.js'),Role=require('./puzzlerole.js'),T=require('./puzzletries.js'),PA=L.PA;
  const R=require(path.resolve(process.argv[3])),wi=+process.argv[4],wn=+process.argv[5],t0=Date.now();let i=0,n=0;
  for(const spec of specs(R)){if((i++%wn)!==wi)continue;if((Date.now()-t0)/1000>(R.budgetSec||300))break;n++;
    const r=L.solve(spec,{maxNodes:R.maxNodes||40000,maxSols:300});if(r.strategies.length!==1)continue;
    const p=r.strategies[0].path,steps=p.filter(x=>x!=='[턴 종료]').length;if(steps<(R.minSteps||6))continue;
    const used=p.join(' '),cards=[...spec.me.hand,...spec.me.deck];
    if(cards.some((id,k)=>(used.split(PA.CARDS[id].name).length-1)<cards.slice(0,k+1).filter(x=>x===id).length))continue;
    const odd=Role.oddMoves(p);if(odd.length<(R.minOdd||0))continue;
    const near=T.nearCount(spec,p.filter(x=>x!=='[턴 종료]'));if(near<(R.minTries||0))continue;
    process.send({spec,steps,odd,near,path:p});}
  process.send({done:true,n});process.exit(0);}
else{const R=require(path.resolve(process.argv[2])),W=R.workers||4,out=[],t0=Date.now();let done=0,seen=0;
  const total=specs(R).length;console.error(`판 ${total}개를 코어 ${W}개로 훑음 (제한 ${R.budgetSec||300}초)`);
  for(let w=0;w<W;w++){const c=fork(__filename,['--worker',process.argv[2],w,W]);
    c.on('message',m=>{if(m.done){seen+=m.n;if(++done===W)finish();return;}out.push(m);console.error(`후보 ${out.length}: 뜻밖 ${m.odd.length} 함정 ${m.near} 단계 ${m.steps} (${((Date.now()-t0)/1000)|0}초)`);});}
  function finish(){out.sort((a,b)=>b.odd.length-a.odd.length||b.near-a.near||b.steps-a.steps);fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1));
    console.log(`훑은 판 ${seen}/${total} · 후보 ${out.length} · ${((Date.now()-t0)/1000)|0}초`);
    for(const o of out.slice(0,6))console.log(`뜻밖 ${o.odd.length}[${o.odd.join(', ')}] 함정 ${o.near} 단계 ${o.steps}\n  손:${o.spec.me.hand} 덱:${o.spec.me.deck} 마나${o.spec.me.mana} 상대${o.spec.ai.hp} ${JSON.stringify(o.spec.ai.board)}\n  ${o.path.join(' · ')}`);}}
