// "계산형 사람" 검사 (v28): 똑똑한 사람은 목표에서 거꾸로 계산하고, 카드마다 "그 상황에서 당연한 쓰임새"만 떠올린다.
//  - 당연한 수(natural): 공격은 모두 당연(단, 카운터·동귀어진이 붙은 상대를 치는 건 뜻밖), 피해 → 상대/상대 포켓몬, 단단해지기 → 내 포켓몬, 얼림 → 가장 센 상대,
//    울부짖기 → 도발·가장 세거나 튼튼한 상대, 돌아와! → 이미 공격한(또는 신속·등장 효과가 있는) 내 포켓몬, 공격은 모두 당연.
//  - 쓸모가 뻔한 특수 카드(파워트릭·흉내내기·도우미·대폭발·PP에이드)는 손에 든 순간 "이상하게 쓰라"는 신호라
//    어디에 쓰든 당연한 수로 본다(사람이 바로 조각 맞추기를 한다는 플레이 기록, v27).
//  - 막힘(catch): 당연한 수만으로 갈 수 있는 최선이 1~2 모자람. "다 해 봤는데 1 모자라" → 깨달음 지점.
//  - 뜻밖의 수(odd): 정답 중 당연하지 않은 수. 평범한 쓸모가 강한 카드를 다르게 쓰는 수만 센다.
const L=require('./puzzlelab.js'),PA=L.PA,T=require('./puzzletries.js');
const TELEGRAPH=new Set(['powertrick','mimic','helpinghand','explosion','ether']);
const unitOf=t=>{if(!t||!t.startsWith('u:'))return null;const f=PA.findUnit(+t.slice(2));return f||null;};
function natural(a){const G=PA.G;
  // 사람은 카운터·동귀어진이 붙은 상대를 일부러 치지 않는다(그게 정답이면 그게 깨달음)
  if(a.type==='attack'){const f=unitOf(a.t);return !(f&&f.side==='ai'&&(PA.has(f.u,'counter')||PA.has(f.u,'dbond')));}
  if(a.type!=='play')return true;const card=G.me.hand[a.i];if(!card)return true;const id=card.id,c=PA.CARDS[id];
  if(TELEGRAPH.has(id)||!a.t||c.type==='pokemon'||c.atk!=null)return true;
  const f=unitOf(a.t),face=a.t==='face:ai';const fx=(c.fx||c.bc||[]).map(e=>e.k);
  const foes=G.ai.board.filter(u=>PA.hpOf(u)>0&&!u.frozen);const maxA=Math.max(0,...foes.map(PA.atkOf)),maxH=Math.max(0,...foes.map(PA.hpOf));
  // 돌 던지기: 사람은 "막타(체력 1)"로만 떠올린다. 화나게 해서 공격력을 올리는 쓰임은 뜻밖
  if(id==='ep_rock')return !!(f&&f.side==='ai'&&PA.hpOf(f.u)<=1&&!f.u.shield);
  if(fx.includes('dmg'))return face||(f&&f.side==='ai');
  if(fx.includes('freeze'))return f&&f.side==='ai'&&PA.atkOf(f.u)===maxA;
  if(fx.includes('bounce')&&id==='roar')return f&&f.side==='ai'&&((f.u.kwX||[]).includes('taunt')||(PA.CARDS[f.u.id].kw||[]).includes('taunt')||PA.atkOf(f.u)===maxA||PA.hpOf(f.u)===maxH);
  if(id==='recall'){if(!f||f.side!=='me')return false;const u=f.u,kw=PA.CARDS[u.id].kw||[];return u.attacks===0||kw.includes('charge')||!!PA.CARDS[u.id].bc;}
  if(fx.includes('buff')||fx.includes('shieldUp')||fx.includes('giveKw')||fx.includes('atkFromLost'))return f&&f.side==='me';
  return true;}
const isOddLabel=(spec)=>{// 정답 경로의 수를 다시 두며 당연한지 판정
  return path=>{PA.setupPuzzle(JSON.parse(JSON.stringify(spec)));const odd=[];
    const rec=i=>{if(i>=path.length||path[i]==='[턴 종료]')return true;for(const a of L.acts()){if(L.label(a)!==path[i])continue;const nat=natural(a),s=L.clone();PA.seedRng(spec.seed||1);PA.doAction('me',a);
      if(rec(i+1)){if(!nat)odd.unshift(path[i]);return true;}PA.G=s;}return false;};rec(0);return odd;};};
function oddMoves(path,spec){if(!spec)return [];return isOddLabel(spec)(path);}
// 막힘: 당연한 수만으로 갈 수 있는 최선과 모자람
function catchOf(spec){const r=T.best(spec,(nm,a)=>!natural(a),150000);let short;
  if(r.why==='풀림')short=0;else if(spec.goal.type==='lethal')short=-r.v;else if(spec.goal.type==='clear')short=Math.floor(-r.v/100);else short=-r.v;
  return {short,why:r.why,line:(r.path||[]).join(' · ')};}
module.exports={oddMoves,natural,catchOf,TELEGRAPH};
if(require.main===module){let spec;const a=process.argv[2];
  if(a.includes(':')){const [ch,id]=a.split(':');spec=PA.ADVENTURE.find(c=>c.id===ch).stages.find(s=>s.id===id).spec;}else spec=require(require('path').resolve(a));
  const r=L.solve(spec);const best=r.strategies.map(s=>oddMoves(s.path,spec)).sort((x,y)=>x.length-y.length)[0];const c=catchOf(spec);
  console.log('뜻밖의 수',best.length,best);console.log('당연한 수만으로:',c.short===0?'풀림 (산수 퍼즐)':`${c.why} (${c.short} 모자람)`,'\n  ',c.line);}
