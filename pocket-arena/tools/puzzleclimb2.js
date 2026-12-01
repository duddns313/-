// 다듬기 2판: 연구(GMTK "catch", Game Developer "모든 요소가 쓰여야", Puzzle Lab "가르친 뒤 섞기") 반영
//  - 손패·덱 카드는 모두 정답에 쓰여야 한다 (미끼만 잔뜩 넣는 건 금지)
//  - 몇 수 앞을 봐야 풀리는가(greedyK): 3수 앞으로도 안 풀려야 좋다
//  - 함정: "눈앞 최선"으로 두면 아깝게 실패(상대 체력 1~2, 1마리 남김)로 끝나야 좋다
//  - 반드시 써야 하는 기믹(mustUse): 장면이 가르치려는 카드가 정답에 들어 있어야 한다
const L=require('./puzzlelab.js'),{mutate}=require('./puzzleclimb.js'),fs=require('fs');
const C=x=>JSON.parse(JSON.stringify(x));
const nameOf=id=>L.PA.CARDS[id].name;
function score(spec,th){const r=L.solve(spec,{maxNodes:25000,maxSols:300});if(!r.strategies.length)return {ok:false,v:-50};
  const path=r.strategies.map(s=>s.path).sort((a,b)=>a.length-b.length)[0],steps=path.filter(x=>x!=='[턴 종료]').length;
  const used=path.join(' '),cards=[...spec.me.hand,...(spec.me.deck||[])];
  const unused=cards.filter((id,i)=>{const n=nameOf(id);const need=cards.slice(0,i+1).filter(x=>x===id).length;return (used.split(n).length-1)<need;}).length;
  const must=(th.mustUse||[]).filter(id=>!used.includes(nameOf(id))).length;
  let K=1;for(;K<=4;K++){let w=0;for(let i=0;i<5;i++)if(L.greedyK(spec,K))w++;if(w>=2)break;}
  const v=-(r.strategies.length-1)*5+Math.min(steps,8)*0.6+(K-1)*2.5-unused*3-must*6;
  return {ok:true,v,strat:r.strategies.length,steps,K,unused,must,path};}
function climb(seed,th,iters,log){let cur=C(seed),cv=score(cur,th),best={spec:cur,q:cv};log(`  시작: 점수 ${cv.v} K${cv.K} 단계 ${cv.steps} 미사용 ${cv.unused}`);
  for(let i=0;i<iters;i++){const cand=mutate(cur,th),q=score(cand,th);const T=Math.max(0.05,1.2*(1-i/iters));
    if(q.ok&&(q.v>cv.v||Math.random()<Math.exp((q.v-cv.v)/T))){cur=cand;cv=q;if(q.v>best.q.v&&q.strat===1&&q.unused===0&&q.must===0){best={spec:cand,q};log(`  ${i}: 점수 ${q.v.toFixed(2)} K${q.K} 단계 ${q.steps} | ${q.path.join(' · ')}`);}}}
  return best;}
module.exports={score,climb};
if(require.main===module){const th=require(process.argv[2])[process.argv[3]],seed=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));
  const runs=[];for(let k=0;k<(+process.argv[6]||2);k++){const b=climb(seed,th,+process.argv[5]||120,m=>console.log(m));runs.push(b);console.log('--- 시도',k+1,'최고',b.q.v);}
  runs.sort((a,b)=>b.q.v-a.q.v);fs.writeFileSync(process.argv[7],JSON.stringify(runs,null,1));console.log('최종',JSON.stringify(runs[0].spec));console.log('정답',(runs[0].q.path||[]).join(' · '),'K',runs[0].q.K);}
