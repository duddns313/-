// 한 장(퍼즐 3개)을 사람 손 없이 끝까지: 넓게 훑기 → 자동으로 좁히기(수치 ±1·카드 한 장 바꾸기) → 등급 판정 → 힌트 초안.
// 사용: node tools/puzzleset.js tools/recipes/<장>.js   → drafts/<장>.json, drafts/<장>.md
// 레시피: {chapter, stages:[{id, tier, wide:{…puzzlemake 레시피…}, narrowSec}]}
const M=require('./puzzlemake.js'),C=require('./puzzlecheck.js'),T=require('./puzzletries.js'),fs=require('fs'),path=require('path'),os=require('os');
const PA=require('./puzzlelab.js').PA;const nm=id=>PA.CARDS[id].name;
const log=(...a)=>console.error(new Date().toISOString().slice(11,19),...a);
function neighbors(spec,W){const out=[],cp=()=>JSON.parse(JSON.stringify(spec)),push=s=>out.push(s);
  spec.ai.board.forEach((u,i)=>{const b=PA.CARDS[u.id];for(const k of ['atk','hp'])for(const d of [-1,1]){const s=cp(),v=(s.ai.board[i][k]??b[k])+d;if(v<1)continue;s.ai.board[i][k]=v;push(s);}});
  if(spec.goal.type==='lethal')for(const d of [-2,-1,1,2]){const s=cp();s.ai.hp+=d;if(s.ai.hp>0)push(s);}
  for(const d of [-1,1]){const s=cp();s.me.mana+=d;if(s.me.mana>0)push(s);}
  const pool=W.handPool||[],fixed=new Set(W.fixedHand||[]);
  spec.me.hand.forEach((h,i)=>{if(fixed.has(h))return;{const s=cp();s.me.hand.splice(i,1);push(s);}for(const p of pool)if(p!==h){const s=cp();s.me.hand[i]=p;push(s);}});
  // 카드를 더할 땐 그 카드 값만큼 마나도 같이(안 그러면 늘 '안 쓰인 카드'로 떨어짐)
  for(const p of pool){const s=cp();s.me.hand.push(p);push(s);const s2=cp();s2.me.hand.push(p);s2.me.mana+=PA.CARDS[p].cost;push(s2);}
  // 상대를 하나 더하면서 그걸 처리할 카드도 하나 더(두 군데를 한 번에)
  for(const f of W.foePool)for(const p of pool){const s=cp();s.ai.board.push(typeof f==='string'?{id:f}:{...f});if(s.ai.board.length>5)continue;s.me.hand.push(p);s.me.mana+=PA.CARDS[p].cost;push(s);}
  for(const d of W.deckPool||[[]]){const s=cp();s.me.deck=d.slice();push(s);}
  for(const f of W.foePool){const s=cp();s.ai.board.push(typeof f==='string'?{id:f}:{...f});if(s.ai.board.length<=5)push(s);}
  spec.ai.board.forEach((u,i)=>{const s=cp();s.ai.board.splice(i,1);if(s.ai.board.length)push(s);});
  return out.filter(s=>!W.fix||W.fix(s)!==false);}
async function stage(st,ch){const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'pset-'));const wr=(name,R)=>{const f=path.join(tmp,name+'.js');fs.writeFileSync(f,'module.exports='+serialize(R));return f;};
  // 1) 핵심 찾기: 손패 1~2장·상대 1~3마리의 작은 판에서 "막힘 + 뜻밖의 수"가 있는 판을 모은다(작아서 빠르고 잘 나옴)
  const core={...st.wide,handSize:st.coreHand||[1,2],foeSizes:st.coreFoes||[1,2,3],minSteps:1,minTries:0,budgetSec:st.coreSec||60};
  log(`[${st.id}] 핵심 찾기`);let best=await M.run(wr('core',core),()=>{});log(`[${st.id}] 핵심 ${best.length}개`);
  // 1-2) 합치기(★5용): 깨달음이 있는 핵심 둘을 한 판에 — 손패·상대를 합치고 마나도 더한다. 두 깨달음을 다 찾아야 풀리는 판을 고른다
  if(st.merge&&best.length>1){const top=best.slice(0,st.mergeTop||24),list=[],seen=new Set();
    for(let i=0;i<top.length;i++)for(let j=i+1;j<top.length;j++){const a=top[i].spec,b=top[j].spec;const s=JSON.parse(JSON.stringify(a));
      s.me.hand=[...a.me.hand,...b.me.hand];s.me.deck=[...(a.me.deck||[]),...(b.me.deck||[])];s.me.mana=Math.min(10,a.me.mana+b.me.mana);
      s.ai.board=[...a.ai.board,...b.ai.board];if(s.ai.board.length>6||s.me.hand.length>7)continue;if(s.goal.type==='lethal')s.ai.hp=Math.max(a.ai.hp,b.ai.hp);
      for(const d of [0,-1,-2]){const t=JSON.parse(JSON.stringify(s));t.me.mana+=d;if(t.me.mana<1)continue;const k=JSON.stringify(t);if(!seen.has(k)){seen.add(k);list.push(t);}}}
    const lf=path.join(tmp,'merge.json');fs.writeFileSync(lf,JSON.stringify(list));
    const got=await M.run(wr('merge',{...st.wide,listFile:lf,budgetSec:st.mergeSec||120,minSteps:1,minTries:0,minOdd:2,fix:undefined}),()=>{});
    log(`[${st.id}] 합치기: ${list.length}판 → 깨달음 둘 ${got.length}개`);if(got.length)best=got.sort((a,b)=>b.score-a.score);}
  // 2) 키우기: 핵심에서 카드·상대를 하나씩 더하거나 수치를 ±1 하며, 막힘과 뜻밖의 수를 지킨 채 단계를 늘린다(빔 탐색)
  const target=st.wide.minSteps||6;const expanded=new Set(),tried=new Set();
  for(let round=1;round<=(st.rounds||8);round++){const seeds=[];const keys=new Set();
    // 아직 키워 보지 않은 판 중 점수 높은 것부터(같은 판을 또 키우지 않음)
    for(const o of best){const k=JSON.stringify(o.spec);if(expanded.has(k)||keys.has(k))continue;keys.add(k);expanded.add(k);seeds.push(o);if(seeds.length>=(st.beam||5))break;}
    if(!seeds.length)break;const list=[];const seen=new Set();
    for(const o of seeds)for(const s of neighbors(o.spec,st.wide)){const k=JSON.stringify(s);if(!seen.has(k)&&!tried.has(k)){seen.add(k);tried.add(k);list.push(s);}}
    const lf=path.join(tmp,`list${round}.json`);fs.writeFileSync(lf,JSON.stringify(list));
    const got=await M.run(wr('grow'+round,{...st.wide,listFile:lf,budgetSec:st.roundSec||45,minSteps:1,minTries:0,fix:undefined}),()=>{});
    best=[...best,...got].sort((a,b)=>b.score-a.score);const b=best[0];
    log(`[${st.id}] 키우기 ${round}: 이웃 ${list.length} → 통과 ${got.length} · 최고 단계 ${b.steps} 막힘 ${b.catch.short} 뜻밖 ${b.odd.length} 함정 ${b.near}`);
    if(b.steps>=target+2&&b.near>=2)break;}
  best=best.filter(o=>o.steps>=Math.max(1,target-1));
  // 등급 판정은 상위 몇 개에 대해서만, 통과하는 첫 판을 쓴다
  // 창고 모드(keep>1): 서로 다른 열쇠(뜻밖의 수·기술 조합)를 가진 합격 판을 여러 개 남긴다
  const keep=st.keep||1,outs=[],sig=new Set();
  for(const o of best.slice(0,keep*4)){const k=(o.odd||[]).map(x=>x.split('→')[0]).sort().join('+')+'|'+(o.tricks||[]).sort().join('+')+'|'+o.spec.ai.board.map(u=>u.id).sort().join(',');
    if(sig.has(k))continue;const rep=C.check(o.spec,st.tier);o.rep=rep;if(!rep.ok)continue;sig.add(k);outs.push(draft({...st,id:keep>1?`${st.id}-${outs.length+1}`:st.id},o));if(outs.length>=keep)break;}
  if(outs.length){log(`[${st.id}] ${st.tier} 합격 ${outs.length}개`);return keep>1?outs:outs[0];}
  if(best[0]){log(`[${st.id}] ${st.tier} 미달 — 가장 나은 판을 초안으로`);return draft(st,best[0]);}
  log(`[${st.id}] 후보 없음`);return {id:st.id,tier:st.tier,none:true};}
function draft(st,o){const tr=T.triesByKey(o.spec,o.path.filter(x=>x!=='[턴 종료]')).filter(t=>t.short>=1&&t.short<=2);
  const keyCard=(o.odd[0]||'').split('→')[0],keyTo=(o.odd[0]||'').split('→')[1]||'';
  const hints=[
    `당연하게 두면 ${o.catch.short>2?'한참':o.catch.short+'만큼'} 모자라요. 모든 카드를 "늘 쓰던 쪽"에만 쓰고 있지 않나요? 상대에게 쓰거나, 내 포켓몬을 일부러 치는 것도 수예요.`,
    keyCard?`"${keyCard}"를 다시 보세요. 꼭 ${keyTo.startsWith('적')||keyTo==='상대'?'내 포켓몬에게':'상대에게'} 써야 할까요?${tr[0]?` (흔한 실수: ${tr[0].without}을(를) 빼먹으면 ${tr[0].why})`:''}`:'정답은 모든 카드를 써요.',
    `열쇠: ${o.odd.join(', ')}. 정답 순서: ${o.path.filter(x=>x!=='[턴 종료]').join(' → ')}`];
  if(st.wide&&st.wide.mode==='mastery'){hints[0]=`이미 배운 기술 ${o.tricks.join('·')}을(를) 다 써야 해요. 순서가 핵심이에요.`;hints[1]=tr[0]?`흔한 실수: ${tr[0].without}을(를) 빼먹으면 ${tr[0].why}.`:'모든 카드를 써요.';}
  return {id:st.id,mode:st.wide&&st.wide.mode||'insight',tricks:o.tricks||[],tier:st.tier,ok:!!(o.rep&&o.rep.ok),gates:o.rep&&o.rep.gates,spec:o.spec,path:o.path,odd:o.odd,catch:o.catch,near:o.near,steps:o.steps,tries:tr.map(t=>`${t.without} 없이 → ${t.why}`),hints};}
function serialize(R){return '{'+Object.entries(R).filter(([k,v])=>v!==undefined).map(([k,v])=>JSON.stringify(k)+':'+(typeof v==='function'?v.toString():JSON.stringify(v))).join(',')+'}';}
// 퍼즐 하나가 끝날 때마다 drafts에 바로 저장(중간에 멈춰도 그때까지 결과가 남음). --only L3,L5 로 일부만 다시 만들기(나머지는 이전 초안 유지)
(async()=>{const R=require(path.resolve(process.argv[2])),t0=Date.now();const oi=process.argv.indexOf('--only'),only=oi>0?process.argv[oi+1].split(','):null;
  fs.mkdirSync('drafts',{recursive:true});const jf=`drafts/${R.chapter}.json`;let out=fs.existsSync(jf)&&only?JSON.parse(fs.readFileSync(jf,'utf8')):[];
  const put=d=>{const i=out.findIndex(x=>x.id===d.id);if(i>=0)out[i]=d;else out.push(d);out.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);fs.writeFileSync(jf,JSON.stringify(out,null,1));writeMd();};
  const writeMd=()=>{const md=[`# ${R.chapter} 초안 (${((Date.now()-t0)/60000).toFixed(1)}분)`];
    for(const d of out){if(d.none){md.push(`## ${d.id} — 후보 없음`);continue;}
      md.push(`## ${d.id} ${d.tier} ${d.ok?'✅':'⚠️ 미달'} · 막힘 ${d.catch.short} · 뜻밖 ${d.odd.length} · 함정 ${d.near} · 단계 ${d.steps}`,'```json',JSON.stringify(d.spec),'```',`정답: ${d.path.join(' · ')}`,`당연한 수만으로: ${d.catch.why} — ${d.catch.line}`,...d.tries.map(t=>`- 함정: ${t}`),...d.hints.map((h,i)=>`- 힌트${i+1}: ${h}`));}
    fs.writeFileSync(`drafts/${R.chapter}.md`,md.join('\n'));};
  for(const st of R.stages){if(only&&!only.includes(st.id))continue;const r=await stage(st,R.chapter);for(const d of [].concat(r))put(d);}
  log('끝',((Date.now()-t0)/60000).toFixed(1)+'분');process.exit(0);})();
