// 엔진 테스트 (브라우저 없이, 몇 초): 모든 퍼즐에 답이 딱 하나 · 모든 카드가 쓰임 / AI끼리 대전이 오류 없이 끝남
const L=require('../puzzlelab.js'),PA=L.PA;let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('  ✗',m);}};
const stages=[...PA.ADVENTURE.flatMap(c=>c.stages.filter(s=>s.kind==='puzzle').map(s=>[c.id,s])),...PA.LAB.stages.map(s=>['lab',s])];
for(const [ch,s] of stages){const r=L.solve(s.spec);const n=r.strategies.length;
  // 여러 턴 퍼즐: 2턴부터는 상대 수를 보고 대응하므로 "상대가 어떻게 해도 이기는 첫 턴 묶음"이 하나면 답 하나
  const rb=n!==1&&(s.spec.goal.turns||1)>1?L.robust(s.spec,{firstSets:true}):null;
  ok(n===1||(rb&&rb.ok===true&&rb.sets.length===1),`${ch}:${s.id} 답 ${n}개 (1개여야 함)${rb?` · 통제 가능한 첫 턴 ${rb.sets?rb.sets.length:'?'}개`:''}`);
  if(n){const used=r.strategies[0].path.join(' ');const cards=[...s.spec.me.hand,...(s.spec.me.deck||[])];
    const un=cards.filter((id,i)=>(used.split(PA.CARDS[id].name).length-1)<cards.slice(0,i+1).filter(x=>x===id).length);ok(!un.length,`${ch}:${s.id} 안 쓰인 카드 ${un}`);}}
console.log(`퍼즐 ${stages.length}개 검사`);
let games=0;const decks=[...Object.values(PA.STARTERS).map(d=>d.list),...PA.GYMS.slice(0,6).map(g=>g.list)];
for(let i=0;i<decks.length;i++)for(let j=0;j<decks.length;j++){if(i===j)continue;try{const r=PA.simGame(decks[i],decks[j]);ok(r&&r.winner!==undefined,'대전 결과 없음');games++;}catch(e){ok(false,'대전 중 오류: '+e.message);}}
console.log(`AI 대전 ${games}판`);
console.log(fail?`엔진 테스트 실패 ${fail}건`:'엔진 테스트 통과');process.exitCode=fail?1:0;
