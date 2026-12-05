// 포커몬 밸런스 시뮬: node tools/test/poker.sim.js [판 수]
const fs=require('fs'),vm=require('vm');const ctx={console,Math,JSON};ctx.globalThis=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(require('path').join(__dirname,'..','..','poker.js'),'utf8'),ctx);const PK=ctx.PK;
const N=+process.argv[2]||200;const antes={};let wins=0,t0=Date.now();const best=[];
for(let s=1;s<=N;s++){PK.newRun({seed:s*7919});const r=PK.aiRun(8);const a=r.won?9:r.ante;antes[a]=(antes[a]||0)+1;if(r.won)wins++;best.push(r.best);}
console.log('win',(wins/N*100).toFixed(1)+'%','ante dist',JSON.stringify(antes),'ms/run',((Date.now()-t0)/N).toFixed(0));
best.sort((a,b)=>a-b);console.log('best hand median',best[N>>1],'p90',best[Math.floor(N*.9)]);
