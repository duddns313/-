// 격자 후보 줄 세우기: drafts/grid-<이름>.jsonl 의 통과 판마다 "사람이 대충 둬서 풀리나"를 재서 어려운 순으로.
// 사용: node tools/gridrank.js <이름> [상위 N=15]  → drafts/rank-<이름>.json
//  humanMax: 습관대로 두는 사람 넷(욕심쟁이·두 수 앞·얼굴만·교환) 중 가장 잘 푼 비율 (낮을수록 좋음)
//  depth: 몇 수 앞까지 따져야 풀리나 (클수록 좋음) · traps: "아깝게 실패"하는 서로 다른 길 수 (많을수록 좋음)
const fs=require('fs'),path=require('path'),L=require('./puzzlelab.js');
const name=process.argv[2],N=+(process.argv[3]||15);
const xs=fs.readFileSync(path.join(__dirname,'..','drafts',`grid-${name}.jsonl`),'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
const out=[];for(const x of xs){let hm=1,dp=0,tr=0;try{hm=L.humanRates(x.spec,40);hm=Math.max(...Object.values(hm));}catch(e){}
  try{dp=L.depthToSolve(x.spec,4,5);}catch(e){}try{tr=L.traps(x.spec,{maxNodes:20000});}catch(e){}
  const score=+((1-hm)*5+dp*1.5+Math.min(tr,8)*0.4+x.steps*0.3-Math.min(4,-Math.log10(Math.max(x.rnd,1e-4)))*-0.5).toFixed(2);
  out.push({score,humanMax:hm,depth:dp,traps:tr,rnd:x.rnd,steps:x.steps,v:x.v,spec:x.spec,path:x.path});}
out.sort((a,b)=>b.score-a.score);fs.writeFileSync(path.join(__dirname,'..','drafts',`rank-${name}.json`),JSON.stringify(out.slice(0,60),null,0));
for(const o of out.slice(0,N))console.log(o.score,'hm',o.humanMax.toFixed(2),'d',o.depth,'tr',o.traps,'rnd',o.rnd.toFixed(3),'st',o.steps,JSON.stringify(o.v));
console.log('total',out.length);
