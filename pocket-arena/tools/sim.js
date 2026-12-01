/* 밸런스 시뮬레이터: node pocket-arena/tools/sim.js [판수]
   1) 덱 리그전 (AI끼리, 둘 다 '어려움'): 스타터 · 관장 기본 · 관장 ★3 · 컨셉별 자동 채우기
   2) 난이도: 스타터 덱('보통' AI) vs 관장 ★1~★4
   3) 자동 채우기 덱의 모양
   4) 핵심 카드 통계 */
const fs=require('fs'),path=require('path'),vm=require('vm');
const ctx={console,Math,JSON};ctx.globalThis=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','engine.js'),'utf8'),ctx);
const PA=ctx.PA,N=+process.argv[2]||100;
const pct=x=>(x*100).toFixed(0).padStart(3)+'%';
const all=id=>PA.CARDS[id].token?0:PA.maxCopies(id);
const auto=PA.CONCEPTS.filter(c=>c.id!=='neutral').map(c=>({id:'auto-'+c.id,name:'자동 '+c.icon+c.name,list:PA.buildDeck(c.id,all)}));
const decks=[
  ...Object.entries(PA.STARTERS).map(([k,d])=>({id:k,name:d.name,list:d.list})),
  ...PA.GYMS.map(g=>({id:g.id,name:g.name+' ★1-2',list:g.list})),
  ...PA.GYMS.map(g=>({id:g.id+'3',name:g.name+' ★3',list:g.hard})),
  ...auto];
for(const d of decks)if(d.list.length!==30)console.log('!! 30장이 아님',d.name,d.list.length);
// 1) 리그전
const rec={};decks.forEach(d=>rec[d.id]={w:0,g:0});
const card={};const bump=(id,won)=>{const c=card[id]||(card[id]={n:0,w:0});c.n++;if(won)c.w++;};
let firstWins=0,games=0;
for(let i=0;i<decks.length;i++)for(let j=0;j<decks.length;j++){
  if(i===j)continue;const a=decks[i],b=decks[j];
  for(let k=0;k<N/2;k++){
    const r=PA.simGame(a.list,b.list);games++;if(r.winner===r.first)firstWins++;
    rec[a.id].g++;rec[b.id].g++;if(r.winner==='A')rec[a.id].w++;else if(r.winner==='B')rec[b.id].w++;
    new Set(r.playedA).forEach(id=>bump(id,r.winner==='A'));new Set(r.playedB).forEach(id=>bump(id,r.winner==='B'));
  }
}
console.log(`\n== 1) 덱 리그전 (조합당 ${N}판, AI 어려움끼리) ==`);
const line=d=>`${pct(rec[d.id].w/rec[d.id].g)} ${d.name}`;
console.log('스타터 :',decks.slice(0,3).map(line).join(' · '));
console.log('관장 기본:',decks.slice(3,12).map(line).join(' · '));
console.log('관장 ★3:',decks.slice(12,21).map(line).join(' · '));
console.log('자동 덱 :',auto.map(line).join(' · '));
console.log('선공 승률',pct(firstWins/games));
// 2) 난이도
console.log(`\n== 2) 스타터 덱(보통 AI) vs 관장 — 플레이어 승률 (불꽃/물/풀) ==`);
for(const g of PA.GYMS){
  let row=g.name.padEnd(5);
  for(let lv=1;lv<=4;lv++){const L=PA.LEVELS[lv-1];const r=[];
    for(const s of Object.values(PA.STARTERS)){let w=0;for(let i=0;i<N;i++){if(PA.simGame(s.list,PA.gymDeck(g,lv),{smartA:1,smartB:L.smart,bonusB:PA.gymBonus(g,lv)}).winner==='A')w++;}r.push((w/N*100).toFixed(0));}
    row+=`  ★${lv} ${r.join('/').padEnd(9)}`;}
  console.log(row);
}
// 3) 자동 덱 모양
console.log('\n== 3) 컨셉별 자동 채우기 (전체 카드 기준) — 마나 곡선 0~7+ · 포켓몬 수 · 컨셉 비율 · 핵심 카드 ==');
for(const d of auto){const cv=[0,0,0,0,0,0,0,0];d.list.forEach(id=>cv[Math.min(7,PA.effCost(PA.CARDS[id]))]++);
  const c=d.id.slice(5),mine=d.list.filter(id=>PA.cardConcept(PA.CARDS[id])===c).length,core=[...new Set(d.list.filter(id=>PA.CARDS[id].core))].map(id=>PA.CARDS[id].name);
  console.log(d.name.padEnd(9),cv.join(' '),'| 포켓몬',d.list.filter(id=>PA.CARDS[id].kind==='pokemon').length,'| 컨셉',mine,'| 핵심',core.join(','));}
// 3-2) 카드를 다 모은 자동 덱 vs 관장 ★3/★4
console.log('\n== 카드를 다 모은 자동 덱(보통 AI) vs 관장 ★3 / ★4 (그 관장 컨셉과 다른 덱들 평균) ==');
console.log(PA.GYMS.map(g=>{const r=[3,4].map(lv=>{const L=PA.LEVELS[lv-1];let w=0,n=0;for(const d of auto){for(let i=0;i<Math.ceil(N/4);i++){n++;if(PA.simGame(d.list,PA.gymDeck(g,lv),{smartA:1,smartB:L.smart,bonusB:PA.gymBonus(g,lv)}).winner==='A')w++;}}return pct(w/n);});return g.name+' '+r.join('/');}).join(' · '));
// 4) 핵심 카드
console.log('\n== 4) 핵심 카드: 냈을 때 승률 ==');
console.log(PA.COLLECTIBLE.filter(c=>c.core&&card[c.id]).map(c=>`${c.name} ${pct(card[c.id].w/card[c.id].n)}(${card[c.id].n})`).join(' · '));
