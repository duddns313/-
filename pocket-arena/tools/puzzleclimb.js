// 퍼즐 다듬기(언덕 오르기): 풀리는 퍼즐에서 출발해 조금씩 바꿔 보고, 더 어려워지면서 답이 하나인 쪽만 남긴다.
const L=require('./puzzlelab.js'),fs=require('fs');
const R=a=>a[Math.floor(Math.random()*a.length)];
const C=x=>JSON.parse(JSON.stringify(x));
function mutate(spec,th){const s=C(spec),r=Math.random(),CARDS=L.PA.CARDS;
  const foes=s.ai.board;
  if(r<.25&&foes.length){const u=R(foes),c=CARDS[u.id];if(Math.random()<.5)u.atk=Math.max(0,(u.atk??c.atk)+(Math.random()<.5?1:-1));else u.hp=Math.max(1,(u.hp??c.hp)+(Math.random()<.5?1:-1));}
  else if(r<.35&&foes.length<(th.maxFoes||5))foes.push({id:R(th.foes)});
  else if(r<.42&&foes.length>2)foes.splice(Math.floor(Math.random()*foes.length),1);
  else if(r<.55&&th.foes.length>1&&foes.length){foes[Math.floor(Math.random()*foes.length)]={id:R(th.foes)};}
  else if(r<.65)s.me.hand.push(R(th.hand));
  else if(r<.72&&s.me.hand.length>2)s.me.hand.splice(Math.floor(Math.random()*s.me.hand.length),1);
  else if(r<.80)s.me.hand[Math.floor(Math.random()*s.me.hand.length)]=R(th.hand);
  else if(r<.86){s.me.deck=s.me.deck||[];if(Math.random()<.5||!s.me.deck.length)s.me.deck.unshift(R(th.deck||th.hand));else s.me.deck.shift();}
  else if(r<.93)s.me.mana=Math.max(1,Math.min(th.maxMana||7,s.me.mana+(Math.random()<.5?1:-1)));
  else if(th.foeHp)s.ai.hp=Math.max(1,(s.ai.hp||30)+(Math.random()<.5?1:-1)*(1+Math.floor(Math.random()*2)));
  else if(th.mine&&s.me.board.length){const u=R(s.me.board),c=CARDS[u.id];if(Math.random()<.5)u.atk=Math.max(0,(u.atk??c.atk)+(Math.random()<.5?1:-1));else u.hp=Math.max(1,(u.hp??c.hp)+(Math.random()<.5?1:-1));}
  if(th.fix)th.fix(s);return s;}
function quick(spec){const r=L.solve(spec,{maxNodes:25000,maxSols:300});if(!r.strategies.length)return {ok:false,v:-50};
  const best=r.strategies.map(s=>s.path).sort((a,b)=>a.length-b.length)[0],steps=best.filter(x=>x!=='[턴 종료]').length;
  const h=L.humanRates(spec,24),hm=Math.max(...Object.values(h));
  const v=-(r.strategies.length-1)*4+Math.min(steps,8)*0.7+(1-hm)*8-(hm>0.1?4:0);
  return {ok:true,v,strat:r.strategies.length,steps,hm,path:best};}
function climb(seed,th,iters=200,log=()=>{}){let cur=C(seed),cv=quick(cur);let best={spec:cur,q:cv};
  for(let i=0;i<iters;i++){const cand=mutate(cur,th),q=quick(cand);
    const T=Math.max(0.05,1.5*(1-i/iters));
    if(q.ok&&(q.v>cv.v||Math.random()<Math.exp((q.v-cv.v)/T))){cur=cand;cv=q;if(q.v>best.q.v&&q.strat===1){best={spec:cand,q};log(`  ${i}: 점수 ${q.v.toFixed(2)} 단계 ${q.steps} 사람최대 ${(q.hm*100)|0}% 전략 ${q.strat}`);}}}
  return best;}
module.exports={climb,mutate,quick};
if(require.main===module){const th=require(process.argv[2])[process.argv[3]],seed=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));
  const runs=[];for(let k=0;k<(+process.argv[6]||3);k++){const b=climb(seed,th,+process.argv[5]||200,m=>console.log(m));runs.push(b);console.log('--- 시도',k+1,'최고',b.q.v.toFixed(2));}
  runs.sort((a,b)=>b.q.v-a.q.v);fs.writeFileSync(process.argv[7]||'/tmp/climb.json',JSON.stringify(runs.map(r=>({spec:r.spec,q:r.q})),null,1));
  const top=runs[0];console.log('최종',JSON.stringify(top.spec));console.log('정답',top.q.path.join(' · '));}
