// 퍼즐 생성기: 장면에 맞는 카드 범위 안에서 무작위로 판을 만들고, 퍼즐 연구실로 재서 좋은 것만 남긴다.
// 합격 기준: 전략 1개 · 5단계 이상 · 사람 습관(눈앞 최선/두 수 앞/공격 위주/교환 위주)으로 거의 안 풀림(<=4%)
//            · 정답에 AI가 안 두는 "의외의 수" 2개 이상 · 무작위로 거의 안 풀림
const L=require('./puzzlelab.js'),fs=require('fs');
const R=a=>a[Math.floor(Math.random()*a.length)],ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pickN=(pool,a,b)=>{const n=ri(a,b),out=[];for(let i=0;i<n;i++)out.push(R(pool));return out;};
const unit=(id,v)=>{const c=L.PA.CARDS[id],u={id};if(v&&Math.random()<.5){u.atk=Math.max(0,c.atk+ri(-1,1));u.hp=Math.max(1,c.hp+ri(-1,1));}return u;};
function gen(theme){const t=theme;return {foe:t.foe,goal:JSON.parse(JSON.stringify(t.goal)),seed:ri(1,99),
  me:{mana:ri(...t.mana),board:t.meBoard.map(x=>typeof x==='string'?{id:x}:{...x}),hand:pickN(t.hand,...t.handN),deck:pickN(t.deck||t.hand,...(t.deckN||[0,0]))},
  ai:{hp:t.foeHp?ri(...t.foeHp):30,board:pickN(t.foes,...t.foeN).map(id=>unit(id,t.vary))}};}
function search(theme,tries=400,keep=6){const found=[];let n=0;const t0=Date.now();
  for(let k=0;k<tries&&found.length<keep;k++){const spec=gen(theme);n++;
    if(theme.fix)theme.fix(spec);
    const r=L.solve(spec,{maxNodes:40000,maxSols:400});if(r.strategies.length!==1)continue;
    const steps=r.strategies[0].path.filter(x=>x!=='[턴 종료]').length;if(steps<(theme.minSteps||5))continue;
    const h=L.humanRates(spec,30);const hm=Math.max(...Object.values(h));if(hm>0.04)continue;
    const m=L.analyze(spec,{rn:800,hn:80});if(!m.ok||m.strategies!==1||m.humanMax>0.04||m.surprise<2||m.random>0.01)continue;
    found.push({spec,m});process.stderr.write(`  후보 ${found.length}: 점수 ${m.score} 단계 ${m.steps} 의외 ${m.surprise} 무작위 ${(m.random*100).toFixed(2)}% (${k+1}번째, ${((Date.now()-t0)/1000)|0}초)\n`);}
  return found.sort((a,b)=>b.m.score-a.m.score);}
module.exports={search,gen};
if(require.main===module){const th=require(process.argv[2]);const out=search(th[process.argv[3]],+process.argv[4]||300,+process.argv[5]||5);
  fs.writeFileSync(process.argv[6]||'/tmp/gen.json',JSON.stringify(out,null,1));for(const f of out.slice(0,3)){console.log('점수',f.m.score,JSON.stringify(f.spec));console.log('  정답:',f.m.path.join(' · '));console.log('  사람:',JSON.stringify(f.m.human));}}
