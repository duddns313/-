// 퍼즐 공장 (v28): 판 목록을 코어 4개로 나눠 검사. 싼 검사 먼저, 비싼 검사는 살아남은 판에만.
//  1) 답 하나 · 단계 · 모든 카드 쓰임 (판마다 ~0.1~1초)
//  2) 뜻밖의 수(평범한 쓸모가 강한 카드를 다르게 씀) ≥ minOdd
//  3) 막힘: 당연한 수만으로는 1~2 모자람 (catch) — 깨달음 지점이 있는가
//  4) 아까운 함정 수 ≥ minTries
// 사용: node tools/puzzlemake.js <레시피.js> <저장.json>   (레시피 형식은 tools/recipes/README.md)
const {fork}=require('child_process'),path=require('path'),fs=require('fs');
function* combos(pool,k,start=0,cur=[]){if(cur.length===k){yield cur.slice();return;}for(let i=start;i<pool.length;i++){cur.push(pool[i]);yield* combos(pool,k,i+1,cur);cur.pop();}}
function* multisets(pool,k,start=0,cur=[]){if(cur.length===k){yield cur.slice();return;}for(let i=start;i<pool.length;i++){cur.push(pool[i]);yield* multisets(pool,k,i,cur);cur.pop();}}
function* specsRaw(R){const fixed=R.fixedHand||[];
  for(const hs of R.handSize||[0])for(const hand of combos(R.handPool||[],hs))for(const deck of R.deckPool||[[]])
  for(const fs of R.foeSizes)for(const foes of multisets(R.foePool,fs))for(const mana of R.mana)for(const hp of R.foeHp||[30]){
    const s=JSON.parse(JSON.stringify(R.base));s.me.hand=[...fixed,...hand];s.me.deck=deck.slice();s.me.mana=mana;s.ai.hp=hp;
    s.ai.board=foes.map(f=>typeof f==='string'?{id:f}:JSON.parse(JSON.stringify(f)));if(R.fix&&R.fix(s)===false)continue;yield s;}}
// 같은 순서로 훑으면 앞쪽만 보게 되므로 정해진 씨앗으로 섞는다
function specs(R){if(R.list)return R.list;const all=[...specsRaw(R)];let a=R.seed||7;const rnd=()=>{a=(a*1103515245+12345)&0x7fffffff;return a/0x7fffffff;};
  for(let i=all.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[all[i],all[j]]=[all[j],all[i]];}return all;}
// 깨달음(insight): 막힘·뜻밖의 수가 점수의 중심 / 숙련(mastery): 이미 아는 기술을 여러 개, 길게, 정확한 순서로
function score(o,R){if(R&&R.mode==='mastery')return o.tricks.length*4+o.near*2+o.steps*1.5+(o.catch.short>0?3:0);
  return (o.catch.short>=1&&o.catch.short<=2?10:o.catch.short>0?4:0)+o.odd.length*5+o.near+o.steps*1.2+(o.save?6:0);} // 아껴 두기: 플레이 기록에서 가장 재밌었던 부분
function evaluate(spec,R,L,Role,T,PA){
  const r=L.solve(spec,{maxNodes:R.maxNodes||40000,maxSols:300});let st0=r.strategies[0];
  if(R.robust){ // 여러 턴: 상대가 어떻게 해도 이기는 "첫 턴 묶음"이 딱 하나여야 함 (2턴부터는 상대 수를 보고 대응)
    const rb=L.robust(spec,{firstSets:true,maxNodes:R.robustNodes||150000});if(rb.ok!==true||rb.sets.length!==1)return null;
    st0=r.strategies.find(x=>x.set.split(' | ')[0]===rb.sets[0]);if(!st0)return null;}
  else if(r.strategies.length!==1)return null;
  const p=st0.path,steps=p.filter(x=>x!=='[턴 종료]'&&x!=='[다음 턴]').length;if(steps<(R.minSteps||6))return null;
  const used=p.join(' '),cards=[...spec.me.hand,...(spec.me.deck||[])];
  if(cards.some((id,k)=>(used.split(PA.CARDS[id].name).length-1)<cards.slice(0,k+1).filter(x=>x===id).length))return null;
  const odd=Role.oddMoves(p,spec);if(odd.length<(R.minOdd||0))return null;
  let tricks=[];if(R.mode==='mastery'){tricks=require('./puzzlecheck.js').tricksOf(spec,p);if(R.useTricks)tricks=tricks.filter(t=>R.useTricks.includes(t));if(tricks.length<(R.minTricks||0))return null;}
  const c=R.mode==='mastery'?{short:0,why:'',line:''}:Role.catchOf(spec);if(R.mode!=='mastery'&&c.short<(R.minCatch??1))return null;
  const near=T.nearCount(spec,p.filter(x=>x!=='[턴 종료]'));if(near<(R.minTries||0))return null;
  const save=(spec.goal.turns||1)>1&&require('./puzzlecheck.js').tricksOf(spec,p).includes('아껴 두기');
  const o={spec,steps,odd,catch:c,near,path:p,tricks,save};o.score=score(o,R);return o;}
if(process.argv[2]==='--worker'){
  const L=require('./puzzlelab.js'),Role=require('./puzzlerole.js'),T=require('./puzzletries.js'),PA=L.PA;
  const R=require(path.resolve(process.argv[3]));if(R.listFile)R.list=JSON.parse(fs.readFileSync(R.listFile,'utf8'));
  const wi=+process.argv[4],wn=+process.argv[5],t0=Date.now();let n=0;const all=specs(R);
  for(let i=wi;i<all.length;i+=wn){if((Date.now()-t0)/1000>(R.budgetSec||300))break;n++;const o=evaluate(all[i],R,L,Role,T,PA);if(o)process.send(o);}
  process.send({done:true,n});process.exit(0);}
// 다른 스크립트에서: run(레시피파일경로) → Promise<후보[]>
function run(recipePath,log=()=>{}){return new Promise(res=>{const R=require(path.resolve(recipePath));if(R.listFile)R.list=JSON.parse(fs.readFileSync(R.listFile,'utf8'));
  const W=R.workers||4,out=[],t0=Date.now();let done=0,seen=0;const total=specs(R).length;log(`판 ${total}개, 코어 ${W}개, 제한 ${R.budgetSec||300}초`);
  for(let w=0;w<W;w++){const c=fork(__filename,['--worker',recipePath,w,W]);
    c.on('message',m=>{if(m.done){seen+=m.n;if(++done===W){out.sort((a,b)=>b.score-a.score);log(`훑은 판 ${seen}/${total} · 후보 ${out.length} · ${((Date.now()-t0)/1000)|0}초`);res(out);}return;}
      out.push(m);log(`후보 ${out.length}: 점수 ${m.score.toFixed(1)} 막힘 ${m.catch.short} 뜻밖 ${m.odd.length} 함정 ${m.near} 단계 ${m.steps}`);});}});}
module.exports={run,specs,score};
if(require.main===module&&process.argv[2]!=='--worker'){run(process.argv[2],m=>console.error(m)).then(out=>{fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1));
  for(const o of out.slice(0,6))console.log(`점수 ${o.score.toFixed(1)} 막힘 ${o.catch.short}(${o.catch.why}) 뜻밖 ${o.odd.length}[${o.odd.join(', ')}] 함정 ${o.near} 단계 ${o.steps}\n  손:${o.spec.me.hand} 덱:${o.spec.me.deck} 마나${o.spec.me.mana} 상대${o.spec.ai.hp} ${JSON.stringify(o.spec.ai.board)}\n  ${o.path.join(' · ')}`);});}
