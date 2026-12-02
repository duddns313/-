// 함정 수 찾기(체스 프라블럼의 "try"): 정답의 열쇠수 하나를 못 떠올렸다고 치고,
// 그 수 없이 갈 수 있는 가장 좋은 결과를 찾는다. 1~2 모자라면 "아까운 함정"(한 가지 이유로 막힘).
//   node tools/puzzletries.js <퍼즐.json | forest:p3>
const L=require('./puzzlelab.js'),PA=L.PA;
function best(spec,ban,maxNodes=400000){PA.setupPuzzle(JSON.parse(JSON.stringify(spec)));const z=spec.goal,seen=new Set();let nodes=0,bestV=-1e9,bestP=null,bestW='';
  const score=()=>{const G=PA.G,al=G.ai.board.filter(u=>PA.hpOf(u)>0);
    if(z.type==='lethal')return [-G.ai.hp,`상대 체력 ${G.ai.hp} 남음`];
    if(z.type==='clear')return [-al.length*100-al.reduce((s,u)=>s+PA.hpOf(u),0),`상대 ${al.length}마리 남음(체력 ${al.map(u=>PA.hpOf(u)).join('·')})`];
    // 버티기: 턴을 넘겨 상대 턴을 돌려 본다. 지킬 포켓몬 체력이 1·2 더 있었으면 버텼나? → 1·2 모자람
    const keep=[].concat(...(z.keep||[]).map(k=>[].concat(k)));
    for(let d=0;d<=2;d++){const s=L.clone();PA.G.me.board.forEach(u=>{if(keep.includes(u.id))u.dmg-=d;});const st=L.foeTurn(spec.seed||1);PA.G=s;
      if(st==='win')return d===0?[1e9,'풀림']:[-d,`지킬 포켓몬이 체력 ${d} 모자라 쓰러짐`];}
    return [-9,'크게 모자람'];};
  const dfs=p=>{if(++nodes>maxNodes)return;const st=PA.puzzleStatus('act');if(st==='fail')return;if(st==='win'){bestV=1e9;bestP=p;bestW='풀림';return;}
    const k=L.key();if(seen.has(k))return;seen.add(k);const [v,w]=score();if(v>=1e9){bestV=v;bestP=[...p,'[턴 종료]'];bestW=w;return;}if(v>bestV){bestV=v;bestP=p;bestW=w;}
    for(const a of L.acts()){const nm=L.label(a);if(ban(nm,a))continue;const s=L.clone();PA.seedRng(spec.seed||1);if(PA.doAction('me',a))dfs([...p,nm]);PA.G=s;if(bestV>=1e9)return;}};
  dfs([]);return {v:bestV,why:bestW,path:bestP};}
function shortBy(spec,r){if(r.why==='풀림')return 0;if(spec.goal.type==='lethal')return -r.v;if(spec.goal.type==='clear')return Math.floor(-r.v/100);return -r.v;}
function triesByKey(spec,path){const out=[],done=new Set();
  for(const step of path){if(step==='[턴 종료]'||done.has(step))continue;done.add(step);const r=best(spec,nm=>nm===step);
    out.push({without:step,short:shortBy(spec,r),why:r.why,line:(r.path||[]).join(' · ')});}
  return out;}
// 아까운 함정 수: 1~2 모자라고, 정답에 없는 수가 하나라도 들어간(=다른 생각) 서로 다른 줄의 수
function nearCount(spec,path){const sol=new Set(path),lines=new Set();for(const t of triesByKey(spec,path)){if(!(t.short>=1&&t.short<=2))continue;const ln=t.line.split(' · ');if(ln.some(x=>!sol.has(x)))lines.add(t.line);}return lines.size;}
module.exports={triesByKey,best,nearCount};
if(require.main===module){let spec;const a=process.argv[2];
  if(a.includes(':')){const [ch,id]=a.split(':');spec=PA.ADVENTURE.find(c=>c.id===ch).stages.find(s=>s.id===id).spec;}else spec=require(require('path').resolve(a));
  const r=L.solve(spec);const path=r.strategies[0].path;console.log('정답:',path.join(' · '));
  for(const t of triesByKey(spec,path))console.log(`${t.short>0&&t.short<=2?'★':' '} [${t.without}] 없이 → ${t.why}${t.short===0?' (다른 풀이!)':''}\n    ${t.line}`);}
