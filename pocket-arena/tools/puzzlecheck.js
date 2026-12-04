// 퍼즐 검사기: 퍼즐 하나를 넣으면 "등급(T1~T5) 합격 기준"으로 판정하고, 함정 수(그럴듯한 실패)와 쓰인 기술을 보여 준다.
// 사용: node tools/puzzlecheck.js <퍼즐.json 또는 챕터id:단계id> [등급]
// 체스 프라블럼 작법 → 카드 퍼즐: 정답 첫 수(key)는 뻔하지 않게, 그럴듯한 수(try)는 각각 한 가지 이유로 막히게, 모든 요소는 쓰이게(economy), 다른 풀이(cook)는 없게.
const L=require('./puzzlelab.js'),fs=require('fs');const PA=L.PA;
const TIERS={ // 단계 수 · 몇 수 앞(depth) · 사람 습관 최대 · 함정 수(try) · 기술 수 · 조용한/손해 보는 첫 수
  T1:{catch:0,odd:0,steps:4,depth:2,human:.25,tries:0,tricks:1,quiet:false},
  T2:{catch:0,odd:0,steps:5,depth:3,human:.10,tries:1,tricks:1,quiet:false},
  T3:{catch:1,odd:0,steps:6,depth:4,human:.05,tries:2,tricks:2,quiet:false},
  T4:{catch:1,odd:1,steps:6,depth:5,human:.02,tries:2,tricks:2,quiet:true},
  T5:{catch:1,odd:2,steps:8,depth:6,human:0,tries:3,tricks:3,quiet:true},
  // 숙련(mastery): 새 깨달음 없이, 이미 아는 기술을 여러 개 · 길게 · 정확한 순서로 써야 풀림
  M4:{catch:0,odd:0,steps:8,depth:5,human:.02,tries:2,tricks:2,quiet:false},
  M5:{catch:0,odd:0,steps:10,depth:6,human:0,tries:3,tricks:3,quiet:false}};
// 정답 경로를 다시 두면서 어떤 "기술"이 쓰였는지 분류
function tricksOf(spec,path){PA.setupPuzzle(JSON.parse(JSON.stringify(spec)));const tags=new Set();
  const acts=()=>{const G=PA.G,out=[];G.me.hand.forEach((h,i)=>{const c=PA.playCheck('me',i);if(!c.ok)return;if(c.targets)c.targets.forEach(t=>out.push({type:'play',i,t}));else out.push({type:'play',i,t:null});});G.me.board.forEach(u=>{if(PA.canAttack(u))for(const t of PA.attackTargets('me',u.uid))out.push({type:'attack',uid:u.uid,t});});return out;};
  if(path.includes('[다음 턴]'))tags.add('여러 턴 계획');let heldIds=null;
  for(const lb of path){if(lb==='[턴 종료]')break;if(lb==='[다음 턴]'){ // 아껴 두기: 이번 턴에 낼 수 있었는데 다음 턴으로 미룬 카드
      heldIds=new Set(PA.G.me.hand.filter((h,i)=>PA.playCheck('me',i).ok).map(h=>h.id));PA.doAction('me',{type:'next'});continue;}const A=acts();const a=A.find(x=>L.label?L.label(x)===lb:false)||A.find(x=>lbl(x)===lb);if(!a)break;
    const G=PA.G;if(a.type==='play'){const c=PA.CARDS[G.me.hand[a.i].id];if(heldIds&&heldIds.has(c.id))tags.add('아껴 두기');
      if(c.kind==='pokemon'&&c.from)tags.add('진화 타이밍');
      for(const e of c.fx||[]){if(e.k==='bounce')tags.add(a.t&&PA.findUnit(+a.t.slice(2)).side==='me'?'되돌려 다시 내기':'상대 되돌리기');if(e.k==='copyUnit')tags.add('복사');if(e.k==='swapStats')tags.add('공체 맞바꾸기');if(e.k==='explode')tags.add('희생(대폭발)');if(e.k==='refresh')tags.add('마나 조작');if(e.k==='shieldUp')tags.add('튼튼함');if(e.k==='freeze')tags.add('얼림');if(e.k==='draw')tags.add('뽑기 순서');}
      if(a.t&&a.t.startsWith('u:')){const f=PA.findUnit(+a.t.slice(2));if(f&&f.side==='ai'&&(c.fx||[]).some(e=>e.k==='buff'))tags.add('상대 강화하기');if(f&&f.side==='me'&&(c.fx||[]).some(e=>['dmg'].includes(e.k)))tags.add('내 포켓몬 치기');
        // v29 기술 카드
        const gk=(c.fx||[]).find(e=>e.k==='giveKw');if(gk&&f){const mine=f.side==='me';
          if(gk.kw==='counter')tags.add(mine?'카운터':'상대에게 카운터');if(gk.kw==='dbond')tags.add(mine?'동귀어진':'상대에게 동귀어진');
          if(gk.kw==='rage')tags.add(mine?'분노':'상대 강화하기');if(gk.kw==='taunt')tags.add(mine?'도발 세우기':'상대에게 도발 붙이기');}
        if((c.fx||[]).some(e=>e.k==='atkFromLost'))tags.add(f&&f.side==='me'?'기사회생':'상대 강화하기');
        if(c.id==='mv_substitute')tags.add('대타출동');
        // 프롤로그 기믹 카드
        if(c.id==='ep_rock'&&f&&f.side==='ai'&&PA.hpOf(f.u)>1)tags.add('화나게 해서 표적 만들기');
        if(c.id==='ep_cover')tags.add('감싸기');if(c.id==='ep_again')tags.add('한 번 더');}
      if(c.id==='ep_thunder')tags.add('잃은 체력으로 번개');}
    if(a.type==='attack'){const u=PA.findUnit(a.uid).u;if(PA.has(u,'unruly')&&G.ai.board.length>1)tags.add('제멋대로 피카츄 조종');}
    const before=[...G.ai.board,...G.me.board].filter(u=>PA.CARDS[u.id].dr).map(u=>u.uid);PA.seedRng(spec.seed||1);PA.doAction('me',a);
    const after=new Set([...PA.G.ai.board,...PA.G.me.board].map(u=>u.uid));if(before.some(id=>!after.has(id)))tags.add('쓰러질 때 효과');}
  return [...tags];}
function lbl(a){const G=PA.G,tn=t=>{if(!t)return '';if(t==='face:ai')return '상대';if(t==='face:me')return '나';const f=PA.findUnit(+t.slice(2));return f?(f.side==='me'?'내':'적')+PA.CARDS[f.u.id].name:t;};
  if(a.type==='play')return PA.CARDS[G.me.hand[a.i].id].name+(a.t?'→'+tn(a.t):'');return PA.CARDS[PA.findUnit(a.uid).u.id].name+'⚔'+tn(a.t);}
// 사람 습관대로 둔 결과를 "함정 수"로 모은다: 아깝게 실패한 서로 다른 결말
function tries(spec,n=40){const seen=new Map();const z=spec.goal;
  for(const [name,f] of Object.entries({눈앞최선:s=>L.greedyK(s,1),두수앞:s=>L.greedyK(s,2),세수앞:s=>L.greedyK(s,3)}))for(let i=0;i<n/4;i++){const ok=f(spec);const G=PA.G;if(ok)continue;
    let why='';if(z.type==='lethal')why=`상대 체력 ${G.ai.hp} 남음`;else if(z.type==='clear')why=`상대 ${G.ai.board.filter(u=>PA.hpOf(u)>0).length}마리 남음`;else why='못 버팀';
    const keep=(z.keep||[]).find(id=>![].concat(id).some(x=>G.me.board.some(u=>u.id===x&&PA.hpOf(u)>0)));if(keep)why=`${PA.CARDS[[].concat(keep)[0]].name} 쓰러짐`;
    const k=why;if(!seen.has(k))seen.set(k,name);}
  const near=[...seen.keys()].filter(w=>/체력 [12] 남음|1마리 남음|쓰러짐/.test(w));return {all:[...seen.entries()].map(([w,n])=>`${n}: ${w}`),near:near.length};}
// 생존 퍼즐은 하스스톤 어려운 퍼즐에서도 평균 6.5단계(정리 9단계)라 단계 기준을 2 낮춘다
function check(spec,tier='T3',opt={}){const g={...TIERS[tier]};// 버티기: 사람 습관 플레이어는 매 수마다 상대 턴 전체를 정확히 시뮬레이션해 보는 셈이라(사람은 머릿속으로 해야 함) 단계 −2, 몇 수 앞 −1
  if(spec.goal.type==='survive'){g.steps-=2;g.depth-=1;}const r=L.solve(spec,{maxNodes:120000,maxSols:1500});
  const rep={tier,gates:{},info:{}};if(!r.strategies.length){rep.ok=false;rep.info.error='풀이 없음';return rep;}
  const path=r.strategies.map(s=>s.path).sort((a,b)=>a.length-b.length)[0],steps=path.filter(x=>x!=='[턴 종료]'&&x!=='[다음 턴]').length;
  const intent=spec.intent?spec.intent.slice().sort().join(' + '):null;
  const cooks=r.strategies.filter(s=>!intent||s.set!==intent).length-(intent?0:1);
  const cards=[...spec.me.hand,...(spec.me.deck||[])],used=path.join(' ');const unused=cards.filter((id,i)=>{const nm=PA.CARDS[id].name;return (used.split(nm).length-1)<cards.slice(0,i+1).filter(x=>x===id).length;});
  const depth=opt.full?L.depthToSolve(spec,6,6):'-';const hr=L.humanRates(spec,40),hm=Math.max(...Object.values(hr));const tr=tries(spec,72);tr.keyNear=require('./puzzletries.js').nearCount(spec,path.filter(x=>x!=='[턴 종료]'));tr.near=Math.max(tr.near,tr.keyNear);const tk=tricksOf(spec,spec.intentPath||path);
  // 조용한 첫 수: 정답 첫 수가 "판을 당장 좋게 보이게" 하지 않음(평가값이 오르지 않음)
  PA.setupPuzzle(JSON.parse(JSON.stringify(spec)));const e0=L.evalState?L.evalState(spec):0;
  const odd=r.strategies.map(s=>require('./puzzlerole.js').oddMoves(s.path,spec)).sort((x,y)=>x.length-y.length)[0];
  const ct=require('./puzzlerole.js').catchOf(spec);
  rep.info={catch:ct,odd,steps,depth,human:Math.round(hm*100)+'%',cooks:Math.max(0,cooks),unused,tricks:tk,tries:tr.all,path:path.join(' · '),strategies:r.strategies.length};
  rep.gates={'다른 풀이 없음(cook)':cooks<=0,[`막힘: 당연한 수만으로는 안 풀림`]:ct.short>=g.catch,[`뜻밖의 수 ≥${g.odd}`]:odd.length>=g.odd,'모든 카드 쓰임':unused.length===0,[`단계 ≥${g.steps}`]:steps>=g.steps,[`아까운 함정 ≥${g.tries}`]:tr.near>=g.tries,[`기술 ≥${g.tricks}`]:tk.length>=g.tricks};
  // 여러 턴 퍼즐: 상대가 누구를 치든(멈추든) 이길 수 있어야 함 — 위협이 보이면 계산할 수 있어야 공정하다
  if((spec.goal.turns||1)>1){const rb=L.robust(spec,{firstSets:true,maxNodes:400000});rep.info.robust=rb.ok;rep.info.robustFirst=rb.sets;rep.gates['상대가 어떻게 해도 통함']=rb.ok===true;
    // 여러 턴: 2턴부터는 상대 수를 보고 대응하므로 "다른 풀이"는 첫 턴 행동 묶음 기준으로 센다
    delete rep.gates['다른 풀이 없음(cook)'];rep.gates['첫 턴 정답 하나']=!!rb.sets&&rb.sets.length===1;}
  else if(spec.goal.type==='survive'){const rb=L.robust(spec,{maxNodes:400000});rep.info.robust=rb.ok;rep.gates['상대가 어떻게 해도 통함']=rb.ok===true;}
  rep.ok=Object.values(rep.gates).every(Boolean);return rep;}
module.exports={check,TIERS,tricksOf};
if(require.main===module){let spec;const a=process.argv[2];
  if(a.includes(':')&&!fs.existsSync(a)){const [ch,st]=a.split(':');spec=PA.ADVENTURE.find(c=>c.id===ch).stages.find(s=>s.id===st).spec;}else spec=JSON.parse(fs.readFileSync(a,'utf8'));
  const rep=check(spec,process.argv[3]||'T3',{full:process.argv.includes('--full')});console.log(`등급 ${rep.tier} → ${rep.ok?'✅ 합격':'❌ 불합격'}`);for(const [k,v] of Object.entries(rep.gates))console.log(` ${v?'✓':'✗'} ${k}`);console.log(JSON.stringify(rep.info,null,1));}
