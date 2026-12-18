// (E1) 측정 보고서 — 숫자는 바꾸지 않고 재기만 한다. 규칙 파일만 읽음, 같은 씨앗이면 같은 결과 파일.
//   node tools/report/run.js --mode 전장|로드|지킴이|포커 [--runs 2000] [--seed 1]
//   결과: 콘솔 표 + tools/report/out/<날짜>-<모드>.json (맨 위 summary 5줄)
const fs=require('fs'),vm=require('vm'),path=require('path');
const ROOT=path.join(__dirname,'..','..');const A=process.argv.slice(2),arg=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const MODE={전장:'bg',bg:'bg',로드:'rg',rg:'rg',지킴이:'gd',gd:'gd',포커:'pk',pk:'pk'}[arg('mode','전장')];if(!MODE){console.log('모드: 전장 로드 지킴이 포커');process.exit(1);}
const NAME={bg:'전장',rg:'로드',gd:'지킴이',pk:'포커'}[MODE];const RUNS=+arg('runs',{bg:400,rg:300,gd:30,pk:300}[MODE]),SEED=+arg('seed',1);
/* 씨앗 난수 — 판마다 다시 심는다 (회귀 검사와 같은 방식) */
let _s=1;const rand=()=>{_s|=0;_s=_s+0x6D2B79F5|0;let t=Math.imul(_s^_s>>>15,1|_s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};const reseed=s=>{_s=s>>>0||1;};
function ctxWith(files){const M=Object.create(Math);M.random=()=>rand();const c={console:{log(){},warn(){},error(){}},Math:M,JSON,Date};c.globalThis=c;c.window=c;vm.createContext(c);
  for(const f of files)vm.runInContext(fs.readFileSync(path.join(ROOT,f),'utf8'),c);return c;}
function grab(file,from,to){const s=fs.readFileSync(path.join(ROOT,'tools','test',file),'utf8');const a=s.indexOf(from),b=s.indexOf(to,a);if(a<0||b<0)throw new Error('grab '+file);return s.slice(a,b);}
const r1=x=>Math.round(x*10)/10,pc=x=>Math.round(x*1000)/10;const seedOf=i=>(SEED*1000003+i*7919)>>>0;
const R={mode:NAME,runs:RUNS,seed:SEED,summary:[],tables:{}};

if(MODE==='bg'){const c=ctxWith(['bg.js']),BG=c.BG;const tr={},card={},rounds=[];
  for(let i=0;i<RUNS;i++){const seed=seedOf(i);reseed(seed);const G=BG.newGame({seed,allAi:true,ai:{samples:2}});BG.chooseTrainer(G.offer[0]);let s=0;const last={};const snap=()=>G.players.forEach((P,j)=>{if(!P.dead&&P.board&&P.board.length)last[j]=P.board.map(m=>m.id);});
    while(!G.over&&s++<60){BG.endRecruit();snap();if(G.over)break;BG.startRound();snap();}rounds.push(G.round);
    for(const P of G.players){const t=tr[P.tr]||(tr[P.tr]={n:0,pl:0,first:0});t.n++;t.pl+=P.place;if(P.place===1)t.first++;
      for(const id of new Set(last[G.players.indexOf(P)]||[])){const k=card[id]||(card[id]={n:0,pl:0});k.n++;k.pl+=P.place;}}}
  const np=RUNS*8;
  R.tables.trainer=Object.entries(tr).map(([id,t])=>({id,name:(BG.TRAINERS.find(x=>x.id===id)||{}).name,games:t.n,avgPlace:r1(t.pl/t.n),firstPct:pc(t.first/t.n)})).sort((a,b)=>a.avgPlace-b.avgPlace);
  R.tables.card=Object.entries(card).map(([id,k])=>({id,name:BG.CARD[id].name,tier:BG.CARD[id].tier,onFinalBoardPct:pc(k.n/np),avgPlaceWith:r1(k.pl/k.n)})).sort((a,b)=>b.onFinalBoardPct-a.onFinalBoardPct);
  R.tables.rounds={avg:r1(rounds.reduce((a,b)=>a+b,0)/RUNS),min:Math.min(...rounds),max:Math.max(...rounds)};
  const T=R.tables.trainer,K=R.tables.card.filter(x=>x.onFinalBoardPct>=1),Kb=K.slice().sort((a,b)=>a.avgPlaceWith-b.avgPlaceWith);
  R.note='AI 8명끼리. "고른 비율"은 AI가 산 기록이 남지 않아 떨어지기 직전(또는 끝) 보드에 있던 비율로 잼.';
  R.summary=[`AI 8명 ${RUNS}판, 평균 ${R.tables.rounds.avg}라운드`,`가장 센 트레이너 ${T[0].name} 평균 ${T[0].avgPlace}등 · 1등 ${T[0].firstPct}%`,`가장 약한 트레이너 ${T[T.length-1].name} 평균 ${T[T.length-1].avgPlace}등 · 1등 ${T[T.length-1].firstPct}%`,
    `마지막 보드에 가장 자주 ${K[0].name}(${K[0].onFinalBoardPct}%)`,`있을 때 평균 순위 가장 좋은 카드 ${Kb[0].name} ${Kb[0].avgPlaceWith}등 / 가장 나쁜 ${Kb[Kb.length-1].name} ${Kb[Kb.length-1].avgPlaceWith}등`];}

if(MODE==='rg'){const c=ctxWith(['engine.js','rogue.js']),RG=c.RG;vm.runInContext('var RG=globalThis.RG;'+grab('rogue.sim.js','function autoTurn','function fight')+';globalThis.__auto=smartTurn;',c);
  const st={},offer={},pick={},death={},dmg={},fights=[];const plan=['w','w','ev','w','s','rest','ev','s','shop','e','treasure','s','w','s','rest','e','boss'];
  const fight=(run,foes,kind)=>{RG.startCombat(run,foes,kind);for(let t=0;t<40&&!RG.C.over;t++)c.__auto();return RG.endCombat();};
  const choose=(run,ch)=>{if(!ch||!ch.length)return;const own=RG.STARTERS.find(x=>x.id===run.starter).learn,up=new Set(ch.filter(x=>x.endsWith('+')).map(x=>x.slice(0,-1)));const ids=ch.map(x=>x.replace(/\+$/,''));
    ids.forEach(id=>offer[id]=(offer[id]||0)+1);const sc=id=>({C:1,U:2,R:3}[RG.CARD[id].r]||0)+(RG.CARD[id].kind==='atk'?1:0)+(own.includes(id)?1.5:0);
    const b=ids.slice().sort((a,b)=>sc(b)-sc(a))[0];if(!b||run.deck.length>=22)return;pick[b]=(pick[b]||0)+1;run.deck.push({id:b,up:up.has(b)});};
  const per=Math.ceil(RUNS/RG.STARTERS.length);
  for(const s of RG.STARTERS)for(let i=0;i<per;i++){const seed=seedOf(i);reseed(seed);const run=RG.newRun(s.id,seed,0);let alive=true,nf=0,where='완주';
    for(let act=1;act<=3&&alive;act++){run.mapId=RG.ACTS[act][Math.floor(RG.rnd()*4)];const M=RG.MAPS[run.mapId];
      for(let k=0;k<plan.length&&alive;k++){const step=plan[k],fl=`${act}-${String(k+1).padStart(2,'0')}`;
        if(step==='rest'){if(run.hp<run.maxHp*0.5)run.hp=Math.min(run.maxHp,run.hp+RG.restHeal(run));else{const c=run.deck.find(c=>!c.up&&RG.CARD[c.id].up&&RG.CARD[c.id].r!=='S')||run.deck.find(c=>!c.up&&RG.CARD[c.id].up);if(c)c.up=true;}continue;}
        if(step==='treasure'){const rl=RG.relicChoice(run);if(rl)run.relics.push(rl);continue;}
        if(step==='ev'){const r=RG.rnd();if(r<0.3)run.hp=Math.min(run.maxHp,run.hp+12);else if(r<0.55){const cs=run.deck.filter(c=>!c.up&&RG.CARD[c.id].up);for(let q=0;q<2&&cs.length;q++)cs.splice(Math.floor(RG.rnd()*cs.length),1)[0].up=true;}else if(r>=0.75){const b=run.deck.findIndex(c=>['tackle','scratch','vineswing','lick'].includes(c.id));if(b>=0)run.deck.splice(b,1);}continue;}
        if(step==='shop')continue;
        const foes=step==='w'?M.weak[Math.floor(RG.rnd()*M.weak.length)]:step==='s'?M.strong[Math.floor(RG.rnd()*M.strong.length)]:step==='e'?M.elite[Math.floor(RG.rnd()*M.elite.length)]:[M.boss[0]];
        const hp0=run.hp,r=fight(run,foes,{w:'weak',s:'strong',e:'elite',boss:'boss'}[step]);nf++;const d=dmg[fl]||(dmg[fl]={n:0,t:0});d.n++;d.t+=Math.max(0,hp0-Math.max(0,run.hp));
        if(r!=='win'){alive=false;where=fl;break;}choose(run,RG.cardChoices(run,step==='e'?'elite':step==='boss'?'boss':'normal'));if(step==='e'){const rl=RG.relicChoice(run);if(rl)run.relics.push(rl);}}
      if(alive&&act<3){RG.evolve(run);const rl=RG.relicChoice(run,'R');if(rl)run.relics.push(rl);RG.nextAct(run);}}
    const o=st[s.id]||(st[s.id]={n:0,w:0,f:0});o.n++;if(alive)o.w++;o.f+=nf;fights.push(nf);death[where]=(death[where]||0)+1;}
  const N=per*RG.STARTERS.length;
  R.tables.starter=Object.entries(st).map(([id,o])=>({id,name:RG.STARTERS.find(x=>x.id===id).name,runs:o.n,winPct:pc(o.w/o.n),avgFights:r1(o.f/o.n)})).sort((a,b)=>b.winPct-a.winPct);
  R.tables.deathFloor=Object.keys(death).sort().map(k=>({floor:k,pct:pc(death[k]/N)}));
  R.tables.card=Object.keys(offer).map(id=>({id,name:RG.CARD[id].name,offered:offer[id],pickPct:pc((pick[id]||0)/offer[id])})).sort((a,b)=>b.pickPct-a.pickPct||b.offered-a.offered);
  R.tables.dmgByFloor=Object.keys(dmg).sort().map(k=>({floor:k,fights:dmg[k].n,avgTaken:r1(dmg[k].t/dmg[k].n)}));
  const S=R.tables.starter,top=R.tables.deathFloor.filter(x=>x.floor!=='완주').sort((a,b)=>b.pct-a.pct)[0],D=R.tables.dmgByFloor.slice().sort((a,b)=>b.avgTaken-a.avgTaken)[0],never=R.tables.card.filter(x=>x.offered>=20&&x.pickPct===0).length;
  R.note='시뮬의 똑똑한 플레이어(SMART: 한 턴 앞을 내다보고 둠), 해금 다 열린 상태, 지도는 시뮬과 같은 평균 구성(이벤트는 회복·강화·제거만, 상점 칸은 건너뜀). 층 이름은 "막-칸".';
  R.summary=[`시작 동료 ${RG.STARTERS.length}마리 × ${per}판, 완주 ${pc(S.reduce((a,x)=>a+x.winPct*x.runs/100,0)/N)}%, 평균 전투 ${r1(fights.reduce((a,b)=>a+b,0)/N)}번`,`완주율 가장 높음 ${S[0].name} ${S[0].winPct}% / 가장 낮음 ${S[S.length-1].name} ${S[S.length-1].winPct}%`,
    `가장 많이 쓰러진 칸 ${top?top.floor+' ('+top.pct+'%)':'-'}`,`평균 받은 피해가 가장 큰 칸 ${D.floor} (${D.avgTaken})`,`20번 넘게 나왔는데 한 번도 안 고른 카드 ${never}장`];}

if(MODE==='gd'){const c=ctxWith(['engine.js','guard.js']);c.process={env:{}};const G=c.GD;const sq={},lostBy={};
  vm.runInContext('var G=globalThis.GD,SQ=null,V=0;'+grab('guard.sim.js','/* 상태 점수','let w=0')+';globalThis.__play=playRun;',c);
  for(const s of G.SQUADS){c.SQ=s.id;
    const per=Math.max(1,Math.ceil(RUNS/G.SQUADS.length));for(let i=0;i<per;i++){const seed=seedOf(i);reseed(seed);const r=c.__play(seed);
      const o=sq[s.id]||(sq[s.id]={n:0,w:0,bt:0,lost:0,town:0,act:[0,0,0]});o.n++;if(r.win)o.w++;o.bt+=r.battles;o.lost+=r.lost;r.per.forEach(p=>o.town+=p.town);o.act[Math.max(...r.per.map(p=>p.act))]++;}}
  R.tables.squad=Object.entries(sq).map(([id,o])=>({id,name:G.SQUADS.find(x=>x.id===id).name,runs:o.n,winPct:pc(o.w/o.n),avgBattlesSurvived:r1(o.bt/o.n),avgLostMons:r1(o.lost/o.n),townDmgPerBattle:r1(o.town/Math.max(1,o.bt)),reachedAct:o.act.map(n=>pc(n/o.n))})).sort((a,b)=>b.winPct-a.winPct||b.avgBattlesSurvived-a.avgBattlesSurvived);
  const T=R.tables.squad;R.note='욕심쟁이 AI(시뮬과 같은 플레이어). "생존"은 버틴 전투 수(턴 수는 전투마다 고정이라 전투 수로 잼).';
  R.summary=[`편성 ${T.length}개 × ${T[0].runs}판`,`가장 잘한 편성 ${T[0].name} 평균 ${T[0].avgBattlesSurvived}전 · 완주 ${T[0].winPct}%`,`가장 못한 편성 ${T[T.length-1].name} 평균 ${T[T.length-1].avgBattlesSurvived}전 · 완주 ${T[T.length-1].winPct}%`,
    `판당 잃은 포켓몬 ${T.map(x=>x.name+' '+x.avgLostMons).join(' · ')}`,`전투당 마을 피해 ${T.map(x=>x.name+' '+x.townDmgPerBattle).join(' · ')}`];}

if(MODE==='pk'){const c=ctxWith(['poker.js']),PK=c.PK;const passed=[],hands={};let won=0;
  for(let i=0;i<RUNS;i++){const seed=seedOf(i);reseed(seed);PK.newRun({seed});const r=PK.aiRun(8);if(r.won)won++;passed.push(PK.run.stats.rounds);
    for(const [k,v] of Object.entries(PK.run.ctr||{}))if(k.startsWith('p_'))hands[k.slice(2)]=(hands[k.slice(2)]||0)+v;}
  const mx=Math.max(24,...passed);R.tables.blind=[];for(let b=1;b<=Math.min(mx,24);b++){const tried=passed.filter(p=>p>=b-1).length,ok=passed.filter(p=>p>=b).length;R.tables.blind.push({blind:b,ante:Math.ceil(b/3),kind:['작은','큰','관장'][(b-1)%3],tried,passPct:tried?pc(ok/tried):0});}
  const tot=Object.values(hands).reduce((a,b)=>a+b,0)||1;R.tables.hand=Object.entries(hands).map(([id,n])=>({id,name:(PK.HAND[id]||{}).name||id,usePct:pc(n/tot)})).sort((a,b)=>b.usePct-a.usePct);
  const B=R.tables.blind.filter(x=>x.tried>=10),hard=B.slice().sort((a,b)=>a.passPct-b.passPct)[0],H=R.tables.hand;R.note='AI 플레이어, 기본 가방·도전 1단계, 8번째 관장까지.';
  R.summary=[`AI ${RUNS}판, 클리어 ${pc(won/RUNS)}%`,`가장 어려운 상대 ${hard.ante}번째 ${hard.kind} 통과 ${hard.passPct}%`,`관장(보스) 평균 통과 ${pc(B.filter(x=>x.kind==='관장').reduce((a,x)=>a+x.passPct,0)/Math.max(1,B.filter(x=>x.kind==='관장').length)/100)}%`,
    `가장 많이 낸 족보 ${H[0].name} ${H[0].usePct}%`,`가장 적게 낸 족보 ${H[H.length-1].name} ${H[H.length-1].usePct}%`];}

/* 출력: 콘솔 표 + 파일 (내용에 시각 없음 → 같은 씨앗이면 같은 파일) */
console.log(`== ${NAME} 측정 (판 ${RUNS}, 씨앗 ${SEED})`);R.summary.forEach(s=>console.log(' · '+s));if(R.note)console.log('  ('+R.note+')');
for(const [k,rows] of Object.entries(R.tables)){console.log(`\n-- ${k}`);if(Array.isArray(rows))console.table(rows.slice(0,25));else console.table(rows);}
const d=new Date(),day=`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
const out=arg('out',path.join(__dirname,'out',`${day}-${NAME}.json`));fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(R,null,1));console.log('\n→ '+path.relative(ROOT,out));
