// AI 비교: 계획형(smart 3) vs 기존(smart 2), 같은 덱끼리 자리 바꿔 가며. node tools/test/ai.bench.js [판수]
const fs=require('fs'),vm=require('vm'),path=require('path');const ctx={console,Math,JSON};ctx.globalThis=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..','engine.js'),'utf8'),ctx);const PA=ctx.PA,N=+process.argv[2]||20;if(process.argv[3])vm.runInContext(process.argv[3],ctx);
const decks=[...PA.GYMS.filter(g=>['brock','misty','surge','koga','sabrina','blue','lance','morty'].includes(g.id)).map(g=>[g.name,g.hard||g.list])];
let W=0,T=0,ms=0;for(const [nm,d] of decks){let w=0;const t=Date.now();for(let i=0;i<N;i++){const r=PA.simGame(d,d,{smartA:3,smartB:2,first:i%2?'me':'ai'});if(r.winner==='A')w++;}ms+=Date.now()-t;W+=w;T+=N;console.log(`${nm}: 계획형 ${w}/${N}`);}
console.log(`합계 계획형 승률 ${(W/T*100).toFixed(0)}% · 판당 ${(ms/T)|0}ms`);
