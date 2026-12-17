// 회귀 검사: 모드별 고정 씨앗 묶음을 돌려 판마다 결과 한 줄 + 전체 해시.
//   node tools/test/regress.js save      기준 저장 (tools/test/regress.base.json)
//   node tools/test/regress.js           비교 (달라진 판을 씨앗과 함께 최대 10개)
//   node tools/test/regress.js --only bg,rg   일부 모드만
// 규칙 파일(engine/rogue/bg/poker/guard.js)만 읽는다. 화면 코드는 쓰지 않는다.
// Math.random 도 판마다 씨앗으로 고정한다(엔진이 평소 쓰는 Math.random 까지 같게).
const fs=require('fs'),vm=require('vm'),path=require('path'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..','..'),BASE=path.join(__dirname,'regress.base.json');
const args=process.argv.slice(2),SAVE=args[0]==='save',onlyI=args.indexOf('--only'),ONLY=onlyI>=0?args[onlyI+1].split(','):null;
/* 씨앗 난수 (mulberry32) — 판 시작마다 reseed */
let _s=1;const rand=()=>{_s|=0;_s=_s+0x6D2B79F5|0;let t=Math.imul(_s^_s>>>15,1|_s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const reseed=s=>{_s=s>>>0||1;};
function ctxWith(files){const M=Object.create(Math);M.random=()=>rand();const c={console:{log(){},warn(){},error(){}},Math:M,JSON,Date};c.globalThis=c;c.window=c;vm.createContext(c);
  for(const f of files)vm.runInContext(fs.readFileSync(path.join(ROOT,f),'utf8'),c);return c;}
/* 시뮬 파일에서 자동 플레이어 함수만 떼어 온다 (한 곳에서 관리) */
function grab(file,from,to){const s=fs.readFileSync(path.join(__dirname,file),'utf8');const a=s.indexOf(from),b=s.indexOf(to,a);if(a<0||b<0)throw new Error('grab '+file);return s.slice(a,b);}
const T0=Date.now();const MODES={};

/* ---- 메인 대전: AI끼리 ---- */
MODES.cb=()=>{const c=ctxWith(['engine.js']),PA=c.PA,out=[];
  const decks=PA.GYMS.filter(g=>g.list).map(g=>[g.id,g.hard||g.list]);
  for(let i=0;i<500;i++){const A=decks[i%decks.length],B=decks[(i*7+3)%decks.length];reseed(1000+i);
    const r=PA.simGame(A[1],B[1],{smartA:2,smartB:2,first:i%2?'me':'ai'});
    out.push({seed:1000+i,k:`${A[0]}-${B[0]}`,v:`${r.winner} t${r.turns??'?'} hp${r.hpA??''}/${r.hpB??''}`});}
  return out;};

/* ---- 드래프트 아레나: AI 드래프트 → AI끼리 ---- */
MODES.ar=()=>{const c=ctxWith(['engine.js']),PA=c.PA,A=PA.ARENA,out=[];const cs=PA.CONCEPTS.map(x=>x.id);
  for(let i=0;i<120;i++){reseed(3000+i);const d1=A.aiDraft(cs[i%cs.length],rand),d2=A.aiDraft(cs[(i+3)%cs.length],rand);
    const r=PA.simGame(d1,d2,{smartA:2,smartB:A.AI_SMART?A.AI_SMART(i%8):2,first:i%2?'me':'ai'});
    out.push({seed:3000+i,k:'draft',v:`${d1.join(',').length}:${d2.slice(0,5).join(',')} ${r.winner} t${r.turns??'?'}`});}
  return out;};

/* ---- 포켓몬 전장: AI 8명 ---- */
MODES.bg=()=>{const c=ctxWith(['bg.js']),BG=c.BG,out=[];
  for(let g=0;g<200;g++){const seed=1000+g*7919;reseed(seed);const G=BG.newGame({seed,allAi:true,ai:{samples:2}});BG.chooseTrainer(G.offer[0]);let s=0;
    while(!G.over&&s++<60){BG.endRecruit();if(G.over)break;BG.startRound();}
    out.push({seed,k:'bg',v:`r${G.round} `+G.players.map(P=>`${P.tr}:${P.place}:${P.hp}`).join(' ')});}
  return out;};

/* ---- 포켓몬 전장 전투만: 고정 씨앗 보드 쌍 2000개 (C1 — 전투 기록을 켜도 결과 같음) ---- */
MODES.bgf=()=>{const c=ctxWith(['bg.js']),BG=c.BG,out=[];const ids=BG.CARDS.map(x=>x.id).filter(id=>!BG.CARD[id].token),trs=BG.TRAINERS.map(t=>t.id);
  let uid=0;const unit=id=>{const d=BG.CARD[id],ev=rand()<.15?1:0,kw={};(d.kw||[]).forEach(k=>kw[k]=1);return{u:++uid,id,a:d.a*(ev?2:1),h:d.h*(ev?2:1),kw,t:d.t||'',ev};};
  const side=()=>{const n=1+Math.floor(rand()*7),b=[];for(let i=0;i<n;i++)b.push(unit(ids[Math.floor(rand()*ids.length)]));const tier=1+Math.floor(rand()*6);
    return{board:b,tier,P:rand()<.5?{tr:trs[Math.floor(rand()*trs.length)],poisonNext:rand()<.1?1:0,tier}:null};};
  const res=r=>{const L=r.steps.length?r.steps[r.steps.length-1].B:null;const sv=L&&r.win>=0?L[r.win].filter(u=>u.h>0).map(u=>u.id+':'+u.a+'/'+u.h).join(','):'';return`${r.win} d${r.dmg} n${r.surv} ${sv}`;};
  for(let i=0;i<2000;i++){const seed=9000+i;reseed(seed);const A=side(),B=side();const fs=seed*31+7;
    const r0=BG.fight(A,B,{seed:fs}),r1=BG.fight(A,B,{seed:fs,rec:true});const v1=res(r1),v0=`${r0.win} d${r0.dmg} n${r0.surv}`;
    out.push({seed,k:'bgf',v:v1+(v1.startsWith(v0+' ')?'':' REC≠'+v0)});}
  return out;};

/* ---- 포켓몬 로드: 시작 동료마다 고정 전투 묶음 ---- */
MODES.rg=()=>{const c=ctxWith(['engine.js','rogue.js']),RG=c.RG,out=[];
  vm.runInContext('var RG=globalThis.RG;'+grab('rogue.sim.js','function autoTurn','function cloneC')+';globalThis.__auto=autoTurn;',c);
  const per=Math.ceil(200/RG.STARTERS.length);
  for(const s of RG.STARTERS)for(let i=0;i<per;i++){const seed=5000+i*13;reseed(seed);const run=RG.newRun(s.id,seed,0);let fl=0,turns=0,res='win';
    for(let act=1;act<=3&&res==='win';act++){run.mapId=RG.ACTS[act][i%RG.ACTS[act].length];const M=RG.MAPS[run.mapId];
      for(const [kind,pool] of [['weak',M.weak],['strong',M.strong],['elite',M.elite],['strong',M.strong],['boss',[[M.boss[0]]]]]){
        RG.startCombat(run,pool[(i+fl)%pool.length],kind);let t=0;for(;t<40&&!RG.C.over;t++)c.__auto();turns+=RG.C.turn||t;res=RG.endCombat();fl++;
        if(res!=='win')break;const ch=RG.cardChoices(run,kind==='elite'?'elite':kind==='boss'?'boss':'normal');if(ch&&ch[0]&&run.deck.length<22)run.deck.push({id:ch[0].replace(/\+$/,''),up:ch[0].endsWith('+')});
        if(kind==='elite'){const rl=RG.relicChoice(run);if(rl)run.relics.push(rl);}}
      if(res==='win'&&act<3){RG.evolve(run);RG.nextAct(run);}}
    out.push({seed,k:s.id,v:`${res} 층${fl} hp${run.hp}/${run.maxHp} 턴${turns} 덱${run.deck.length} 물건${run.relics.length}`});}
  return out;};

/* ---- 포커몬: AI ---- */
MODES.pk=()=>{const c=ctxWith(['poker.js']),PK=c.PK,out=[];
  for(let s=1;s<=60;s++){const seed=s*7919;reseed(seed);PK.newRun({seed});const r=PK.aiRun(8);out.push({seed,k:'pk',v:`${r.won?'win':'lose'} ante${r.ante} best${r.best}`});}
  return out;};

/* ---- 포켓몬 지킴이: 욕심쟁이 AI ---- */
MODES.gd=()=>{const c=ctxWith(['engine.js','guard.js']),out=[];
  vm.runInContext('var process={env:{}},G=globalThis.GD,V=0,SQ="push";'+grab('guard.sim.js','/* 상태 점수','let w=0')+';globalThis.__run=(sq,s)=>{SQ=sq;return playRun(s);};',c);
  for(const sq of c.GD.SQUADS.map(x=>x.id))for(let i=0;i<6;i++){const seed=1000+i*7919;reseed(seed);const r=c.__run(sq,seed);
    out.push({seed,k:sq,v:`${r.win?'win':'lose'} 전${r.battles} e${r.energy} lost${r.lost} `+r.per.map(p=>`${p.town}/${p.kills}/${p.stars}`).join(',')});}
  return out;};

/* ---- 실행 ---- */
const res={},times={};
for(const m of Object.keys(MODES)){if(ONLY&&!ONLY.includes(m))continue;const t=Date.now();res[m]=MODES[m]();times[m]=Date.now()-t;}
const hash=a=>crypto.createHash('sha1').update(a.map(x=>x.k+'|'+x.v).join('\n')).digest('hex').slice(0,12);
const sum=Object.fromEntries(Object.entries(res).map(([m,a])=>[m,{n:a.length,hash:hash(a),ms:times[m]}]));
if(SAVE){const prev=fs.existsSync(BASE)?JSON.parse(fs.readFileSync(BASE,'utf8')):{};for(const m in res)prev[m]={hash:sum[m].hash,rows:res[m]};fs.writeFileSync(BASE,JSON.stringify(prev));
  for(const m in sum)console.log(`  ${m}: ${sum[m].n}판 ${sum[m].hash} (${(sum[m].ms/1000).toFixed(1)}초)`);console.log(`기준 저장 (${((Date.now()-T0)/1000).toFixed(0)}초)`);return;}
if(!fs.existsSync(BASE)){console.log('기준이 없어요: node tools/test/regress.js save');process.exit(1);}
const base=JSON.parse(fs.readFileSync(BASE,'utf8'));let diff=0;const shown=[];
for(const m in res){const b=base[m];if(!b){console.log(`  ${m}: 기준 없음`);diff++;continue;}
  const same=b.hash===sum[m].hash;console.log(`  ${m}: ${sum[m].n}판 ${same?'같음':'다름'} (${(sum[m].ms/1000).toFixed(1)}초)`);
  if(!same){diff++;res[m].forEach((r,i)=>{const o=b.rows[i];if(!o||o.v!==r.v||o.k!==r.k)shown.push(`    [${m}] 씨앗 ${r.seed} ${r.k}: ${o?o.v:'(없음)'}  →  ${r.v}`);});}}
shown.slice(0,10).forEach(x=>console.log(x));if(shown.length>10)console.log(`    … 외 ${shown.length-10}판`);
console.log(diff?`❌ 회귀 비교: 달라짐 (${diff}개 모드)`:`✅ 회귀 비교: 전부 같음 (${((Date.now()-T0)/1000).toFixed(0)}초)`);process.exitCode=diff?1:0;
