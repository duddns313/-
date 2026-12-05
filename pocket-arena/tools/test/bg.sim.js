// 포켓몬 전장 밸런스 시뮬레이터: node tools/test/bg.sim.js [판수] [AI 표본 수]
//  AI 8명끼리 끝까지 → 트레이너별 평균 순위 · 진화(3마리) 횟수와 순위 관계 · 판 길이 · 카드별 순위
const fs=require('fs'),vm=require('vm'),path=require('path');const ctx={console,Math,JSON,Date};ctx.globalThis=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..','bg.js'),'utf8'),ctx);
const BG=ctx.BG;if(process.env.EVO)BG.RULES.evoReward=process.env.EVO;const N=+process.argv[2]||100,S=+(process.argv[3]??6);
const P0=[],P0T=[],TY={};const tr={},sty={},tri={},card={},rounds=[],evoPl=[],noEvoPl=[];let t0=Date.now();
const add=(o,k,v)=>{(o[k]||(o[k]=[])).push(v);};
for(let g=0;g<N;g++){const G=BG.newGame({seed:1000+g*7919,allAi:true,ai:{samples:S},chal:+(process.env.CH||0)});G.players[0].chp=1;if(process.env.NOREW0)G.players[0].noReward=1;if(process.env.KN)G.players[0].kn=JSON.parse(process.env.KN);if(process.env.KNALL)G.players.forEach(P=>P.kn=JSON.parse(process.env.KNALL));if(process.env.P0EVO)G.players[0].evoBoost=+process.env.P0EVO;BG.chooseTrainer(G.offer[0]);
  const final={};let safety=0;
  while(!G.over&&safety++<60){G.players.forEach(P=>{if(!P.dead)final[P.i]=P.board.map(m=>m.id);});BG.endRecruit();if(G.over)break;BG.startRound();}
  rounds.push(G.round);P0.push(G.players[0].place);P0T.push(G.players[0].triples);
  G.players.forEach(P=>{add(tr,P.tr,P.place);add(sty,P.style,P.place);add(tri,Math.min(P.triples,4),P.place);(P.triples?evoPl:noEvoPl).push(P.place);
    (final[P.i]||[]).forEach(id=>add(card,id,P.place));{const c={};(final[P.i]||[]).forEach(id=>{const t=BG.CARD[id].t;if(t)c[t]=(c[t]||0)+1;});const b=Object.entries(c).sort((x,y)=>y[1]-x[1])[0];add(TY,b&&b[1]>=3?b[0]:'섞음',P.place);}});}
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,f=x=>x.toFixed(2);
const p0=[];console.log(`판 ${N} · 표본 ${S} · ${((Date.now()-t0)/N).toFixed(0)}ms/판 · 평균 라운드 ${f(avg(rounds))}`);
console.log(`1번 자리 평균 순위 ${f(avg(P0))} (±${f(Math.sqrt(P0.reduce((a,x)=>a+(x-avg(P0))**2,0)/P0.length/P0.length))}) · 진화 ${f(avg(P0T))}회`);console.log('\n트레이너 평균 순위 (4.5가 보통)');Object.entries(tr).sort((a,b)=>avg(a[1])-avg(b[1])).forEach(([k,v])=>console.log(`  ${k.padEnd(9)} ${f(avg(v))}  top4 ${(v.filter(x=>x<=4).length/v.length*100).toFixed(0)}%`));
console.log('\n주력 타입(마지막 진 3마리 이상) 평균 순위');Object.entries(TY).sort((a,b)=>avg(a[1])-avg(b[1])).forEach(([k,v])=>console.log(`  ${(BG.TYPES[k]?BG.TYPES[k].name:k).padEnd(6)} ${f(avg(v))} (${v.length})`));console.log('\nAI 성격 평균 순위');Object.entries(sty).sort((a,b)=>avg(a[1])-avg(b[1])).forEach(([k,v])=>console.log(`  ${k.padEnd(9)} ${f(avg(v))} (${v.length})`));
console.log('\n진화 횟수별 평균 순위');Object.keys(tri).sort().forEach(k=>console.log(`  ${k}${k==4?'+':''}회  ${f(avg(tri[k]))}  (${tri[k].length}명)`));
console.log(`  진화 한 번이라도: ${f(avg(evoPl))} · 못 함: ${f(avg(noEvoPl))}`);
console.log('\n마지막 진에 있던 포켓몬별 평균 순위 (많이 쓰인 30개)');
Object.entries(card).sort((a,b)=>b[1].length-a[1].length).slice(0,30).sort((a,b)=>avg(a[1])-avg(b[1])).forEach(([k,v])=>console.log(`  ${(BG.CARD[k].name+'('+BG.CARD[k].tier+')').padEnd(10)} ${f(avg(v))} ×${v.length}`));
