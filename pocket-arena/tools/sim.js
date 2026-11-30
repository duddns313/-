/* 밸런스 시뮬레이터: node pocket-arena/tools/sim.js [판수]
   1) 모든 덱 리그전 (AI끼리, 둘 다 '어려움')
   2) 진행 난이도: 스타터 덱(사람 대신 '보통' AI) vs 각 관장
   3) 카드별 통계: 낸 횟수, 냈을 때 승률 */
const fs=require('fs'),path=require('path'),vm=require('vm');
const ctx={console,Math,JSON};ctx.globalThis=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','engine.js'),'utf8'),ctx);
const PA=ctx.PA,N=+process.argv[2]||200;
const decks=[...Object.entries(PA.STARTERS).map(([k,d])=>({id:k,name:d.name,list:d.list,smart:2})),...PA.GYMS.map(g=>({id:g.id,name:g.name+'('+g.type+')',list:g.list,smart:g.smart}))];
const pct=x=>(x*100).toFixed(0).padStart(3)+'%';
// 1) 리그전
const rec={};decks.forEach(d=>rec[d.id]={w:0,g:0,turns:0});
const card={};const bump=(id,won)=>{const c=card[id]||(card[id]={n:0,w:0});c.n++;if(won)c.w++;};
let firstWins=0,games=0;
const matrix={};
for(const a of decks)for(const b of decks){
  if(a===b)continue;
  let aw=0;
  for(let i=0;i<N/2;i++){
    const r=PA.simGame(a.list,b.list,{smartA:2,smartB:2});
    games++;if(r.winner===r.first)firstWins++;
    rec[a.id].g++;rec[b.id].g++;rec[a.id].turns+=r.turns;rec[b.id].turns+=r.turns;
    if(r.winner==='A'){rec[a.id].w++;aw++;}else if(r.winner==='B')rec[b.id].w++;
    new Set(r.playedA).forEach(id=>bump(id,r.winner==='A'));new Set(r.playedB).forEach(id=>bump(id,r.winner==='B'));
  }
  matrix[a.id+'>'+b.id]=aw/(N/2);
}
console.log(`\n== 1) 덱 리그전 (판당 AI 어려움 vs 어려움, 조합당 ${N}판) ==`);
decks.map(d=>[d,rec[d.id].w/rec[d.id].g]).sort((x,y)=>y[1]-x[1]).forEach(([d,w])=>console.log(pct(w),d.name.padEnd(12),'평균',(rec[d.id].turns/rec[d.id].g/2).toFixed(1),'라운드'));
console.log('선공 승률',pct(firstWins/games));
// 2) 진행 난이도
console.log(`\n== 2) 스타터 덱(보통 AI) vs 관장 — 플레이어 승률 ==`);
const head='관장'.padEnd(12)+Object.values(PA.STARTERS).map(s=>s.name.padStart(7)).join('');console.log(head);
for(const g of PA.GYMS){
  let row=(g.name+'('+g.type+')').padEnd(12);
  for(const s of Object.values(PA.STARTERS)){let w=0;for(let i=0;i<N;i++){const r=PA.simGame(s.list,g.list,{smartA:1,smartB:g.smart});if(r.winner==='A')w++;}row+=pct(w/N).padStart(7);}
  console.log(row);
}
// 3) 카드 통계
console.log(`\n== 3) 냈을 때 승률이 튀는 카드 (300번 이상 쓰인 카드) ==`);
const rows=Object.entries(card).filter(([,c])=>c.n>=300).map(([id,c])=>[id,c.w/c.n,c.n]).sort((a,b)=>b[1]-a[1]);
console.log('높음:',rows.slice(0,10).map(([id,w])=>`${PA.CARDS[id].name} ${pct(w)}`).join(' · '));
console.log('낮음:',rows.slice(-10).map(([id,w])=>`${PA.CARDS[id].name} ${pct(w)}`).join(' · '));
if(process.argv[3]==='json')fs.writeFileSync(path.join(__dirname,'last-sim.json'),JSON.stringify({rec,matrix,card},null,1));
