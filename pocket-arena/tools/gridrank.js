// 격자 후보 줄 세우기: drafts/grid-<이름>.jsonl 의 통과 판을 "사람이 몇 번 만에 깨나" 순으로.
// 사용: node tools/gridrank.js <이름> [상위 N=15] [그룹 키=h]  → drafts/rank-<이름>.json
//  tries: 배우는 가상 플레이어(learnerTries, 실제 플레이 기록으로 맞춘 모형)가 깨기까지 시도 수 — 여러 턴도 상대 AI까지 그대로 둔다 (클수록 어려움)
//  humanMax: 한 턴짜리 습관 플레이어 넷 중 가장 잘 푼 비율 (여러 턴 판에선 0으로 붙어 버려 참고만)
//  같은 손패(그룹 키)끼리는 가장 어려운 하나만 남겨 다양하게 보여 준다
const fs=require('fs'),path=require('path'),L=require('./puzzlelab.js');
const name=process.argv[2],N=+(process.argv[3]||15),gk=(process.argv[4]||'h').split(',');
const xs=fs.readFileSync(path.join(__dirname,'..','drafts',`grid-${name}.jsonl`),'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
const out=[];for(const x of xs){let lt={mean:0,median:0},hm=1,tr=0;
  try{lt=L.learnerTries(x.spec,{runs:8,cap:40});}catch(e){}
  if((x.spec.goal.turns||1)===1)try{hm=Math.max(...Object.values(L.humanRates(x.spec,40)));}catch(e){}else hm=0;
  try{tr=L.traps(x.spec,{maxNodes:20000});}catch(e){}
  const score=+(lt.mean+(1-hm)*4+Math.min(tr,10)*0.3+x.steps*0.3).toFixed(2);
  out.push({score,tries:lt.mean,triesMed:lt.median,humanMax:hm,traps:tr,rnd:x.rnd,steps:x.steps,v:x.v,spec:x.spec,path:x.path});}
out.sort((a,b)=>b.score-a.score);
const seen=new Set(),uniq=[];for(const o of out){const k=JSON.stringify(gk.map(g=>o.v[g]));if(seen.has(k))continue;seen.add(k);uniq.push(o);}
fs.writeFileSync(path.join(__dirname,'..','drafts',`rank-${name}.json`),JSON.stringify(uniq.slice(0,60)));
for(const o of uniq.slice(0,N))console.log(o.score,'tries',o.tries,'med',o.triesMed,'hm',o.humanMax.toFixed(2),'tr',o.traps,'rnd',o.rnd.toFixed(3),'st',o.steps,JSON.stringify(o.v));
console.log('total',out.length,'groups',uniq.length);
