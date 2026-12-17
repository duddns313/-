// 포켓몬 로드 엔진 검사: node tools/test/rogue.test.js
//  1) 포켓몬마다 배울 수 있는 기술을 무작위로 섞은 덱 + 무작위 지닌 물건으로 수백 번 싸워서 오류·이상한 값이 없는지
//  2) 잉어킹 격분·격노 규칙 (맞으면 +2 · 10이면 격노 · 격노 중 턴마다 -4 · 0이면 가라앉음 · 그림은 그대로)
//  3) 팬텀 잠기운·잠·깨기 규칙 · 메타몽 흉내·스케치 규칙
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');const ctx={console,Math,JSON,Date};ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of ['engine.js','rogue.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..',f),'utf8'),ctx);
const RG=ctx.RG;let fights=0,bad=0;
const r=(()=>{let s=12345;return n=>{s=(s*1103515245+12345)&0x7fffffff;return s%n;};})();
for(const s of RG.STARTERS){const pool=[...new Set([...s.learn,...s.deck])].filter(id=>RG.CARD[id]);const rel=Object.keys(RG.RELICS).filter(k=>!RG.RELICS[k].for||RG.RELICS[k].for===s.gimmick);
  for(let i=0;i<120;i++){const run=RG.newRun(s.id,900+i,i%3?0:5);if(i%4===0)RG.evolve(run);if(i%8===0)RG.evolve(run);
    run.deck=Array.from({length:12+r(8)},()=>({id:pool[r(pool.length)],up:!!r(2)}));run.relics=Array.from({length:r(5)},()=>rel[r(rel.length)]);
    const A=RG.ACTS[1+r(3)],M=RG.MAPS[A[r(A.length)]],kinds=[['weak',M.weak],['strong',M.strong],['elite',M.elite],['boss',[M.boss]]],[kind,L]=kinds[r(4)];
    run.act=1+r(3);const C=RG.startCombat(run,L[r(L.length)],kind);fights++;
    try{for(let t=0;t<30&&!C.over;t++){for(let k=0;k<8&&!C.over;k++){const ok=C.hand.map((c,j)=>j).filter(j=>RG.canPlay(j));if(!ok.length)break;const j=ok[r(ok.length)];const live=C.foes.map((f,fi)=>fi).filter(fi=>C.foes[fi].hp>0);RG.playCard(j,live[r(live.length)]||0);}
        if(!C.over)RG.endTurn();
        const h=C.hero;assert(Number.isFinite(h.hp)&&h.hp<=h.maxHp,'hero hp '+h.hp);assert(C.hand.length<=10,'hand '+C.hand.length);
        for(const f of C.foes)assert(Number.isFinite(f.hp),'foe hp');
        if(h.gimmick==='fury'){assert(h.fury>=0&&h.fury<=h.furyMax,'fury '+h.fury);assert(!h.tf||h.fury>0||C.over,'transformed with 0 fury');assert(h.dex===run.dex,'rage keeps form dex '+h.dex);}
        if(h.gimmick==='dream')for(const f of C.foes){assert(f.st.doze>=0&&f.st.sleep>=0,'doze/sleep >=0');if(f.st.sleep>0&&f.dozeMax)assert(f.st.doze<f.dozeMax,'doze under max while asleep');}
        if(h.gimmick==='mimic'&&h.mim)assert(h.mimMoves&&h.mimMoves.length,'mimic without moves');}
      RG.endCombat();}catch(e){bad++;if(bad<6)console.log(`❌ ${s.name} ${kind} #${i}:`,e.message);}}}
// 잉어킹 규칙
{const run=RG.newRun('magikarp',1,0);run.deck=Array.from({length:10},()=>({id:'curl',up:false}));const C=RG.startCombat(run,['rattata'],'weak');const h=C.hero;
  assert.strictEqual(h.fury,0);assert.strictEqual(h.furyMax,10);assert(!h.tf);
  const f=C.foes[0];f.intent={key:'x',name:'몸통박치기',intent:'atk',dmg:1,hits:5};f.hp=999;h.block=99;RG.endTurn(); // 다섯 번 맞음(다 막음) → 격분 10 → 변신
  assert(h.tf,'5 hits (blocked) should rage');assert.strictEqual(h.dex,129,'rage keeps magikarp sprite');assert.strictEqual(h.fury,10);
  const d1=RG.dmgToFoe(RG.cardOf({id:'tackle'}),6,f);assert.strictEqual(d1,9,'tackle ×1.5 = 9');
  f.intent={key:'y',name:'쉼',intent:'stun'};RG.endTurn();assert.strictEqual(h.fury,6);RG.endTurn();assert.strictEqual(h.fury,2);assert(h.tf);
  RG.endTurn();assert(!h.tf,'reverts at 0');assert.strictEqual(h.dex,129);assert.strictEqual(RG.dmgToFoe(RG.cardOf({id:'tackle'}),6,f),4,'magikarp ×0.75 = 4');
  // 진화: 1막 뒤 기본 갸라도스 ×1, 격노해도 그림은 그대로 · 2막 뒤 격분 8
  const run2=RG.newRun('magikarp',2,0);RG.evolve(run2);let C2=RG.startCombat(run2,['rattata'],'weak');assert.strictEqual(RG.dmgToFoe(RG.cardOf({id:'tackle'}),6,C2.foes[0]),6);
  C2.hand.push({id:'megarage',up:true});C2.energy=9;RG.playCard(C2.hand.length-1,0);assert(C2.hero.tf&&C2.hero.dex===130,'rage keeps gyarados sprite');
  RG.evolve(run2);C2=RG.startCombat(run2,['rattata'],'weak');assert.strictEqual(C2.hero.furyMax,8);
  // 변신 중 카드는 다른 효과: 튀어오르기 → 피해 10
  assert.strictEqual(RG.cardOf({id:'karpsplash'}).kind,'def');C2.hero.tf=true;assert.strictEqual(RG.cardOf({id:'karpsplash'}).fx[0].k,'dmg');}

// 팬텀 규칙: 잠기운이 다 차면 잠듦 · 잠든 적은 행동 안 함 · 기술(공격 아님)은 안 깨움 · 공격하면 깸
{const run=RG.newRun('gastly',3,0);run.deck=Array.from({length:10},()=>({id:'curl',up:false}));const C=RG.startCombat(run,['rattata'],'weak');const f=C.foes[0];
  assert.strictEqual(RG.dozeMax(f),3);C.hand=[{id:'yawn'},{id:'hypnosis'}];C.energy=3;RG.playCard(0,0);assert.strictEqual(f.st.doze,2);assert(!(f.st.sleep>0));
  RG.playCard(0,0);assert.strictEqual(f.st.sleep,2,'asleep 2');assert.strictEqual(f.dozeMax,7,'threshold grows by 4');
  const hp=C.hero.hp;f.intent={key:'bite',name:'물기',dmg:9};RG.endTurn();assert.strictEqual(C.hero.hp,hp,'sleeping foe skips');assert.strictEqual(f.st.sleep,1);
  C.hand=[{id:'curl'},{id:'lick'}];C.energy=3;RG.playCard(0,0);assert.strictEqual(f.st.sleep,1,'skill does not wake');RG.playCard(0,0);assert.strictEqual(f.st.sleep,0,'attack wakes');}
// 메타몽 규칙: 「변신」은 처음부터 손에 · 흉내 카드는 고른 적의 기술이 됨 · 스케치는 덱에 남음
{const run=RG.newRun('ditto',3,0);const C=RG.startCombat(run,['rattata'],'weak');assert(C.hand.some(c=>c.id==='transform'),'transform in opening hand');
  assert.strictEqual(RG.cardOf({id:'mimicmove'}).name,'흉내내기');C.energy=3;RG.playCard(C.hand.findIndex(c=>c.id==='transform'),0);assert.strictEqual(C.hero.mim,'rattata');assert.strictEqual(C.hero.dex,19);
  const m=RG.cardOf({id:'mimicmove',slot:0});assert.notStrictEqual(m.name,'흉내내기','mimic card became a foe move');
  const f=C.foes[0];f.intent=Object.assign({key:RG.mimMoves('rattata')[0]},RG.FOES.rattata.moves[RG.mimMoves('rattata')[0]]);C.hand=[{id:'sketch'}];C.energy=3;const n=run.deck.length;RG.playCard(0,0);
  assert.strictEqual(run.deck.length,n+1,'sketch adds to run deck');assert(run.deck[n].id.startsWith('sk_rattata_'));assert(RG.CARD[run.deck[n].id],'sketch card resolves');}
// [C6] 들어올 피해 예측 = 실제 (자동 500턴 이상), 기믹 배지 = 실제 상태
{let turns=0,miss=0,bmiss=0;const q=(()=>{let s=777;return n=>{s=(s*1103515245+12345)&0x7fffffff;return s%n;};})();
  for(let i=0;turns<600&&i<400;i++){const s=RG.STARTERS[i%RG.STARTERS.length];const run=RG.newRun(s.id,5000+i,i%3?0:5);const A=RG.ACTS[1+q(3)],M=RG.MAPS[A[q(A.length)]];
    const L=[M.weak,M.strong,M.elite,[M.boss]][q(4)];run.act=1+q(3);const C=RG.startCombat(run,L[q(L.length)],'strong');
    for(let t=0;t<20&&!C.over;t++){for(let k=0;k<4&&!C.over;k++){const ok=C.hand.map((c,j)=>j).filter(j=>RG.canPlay(j));if(!ok.length)break;const live=C.foes.map((f,fi)=>fi).filter(fi=>C.foes[fi].hp>0);RG.playCard(ok[q(ok.length)],live[q(live.length)]||0);}
      if(C.over)break;const f=RG.forecast();const b0=C.foes.map(x=>RG.gimBadges(x).map(y=>y.t).join('|'));if(!f){miss++;continue;}
      if(f.badges.join()!==b0.join())bmiss++;const hp0=C.hero.hp;RG.endTurn();turns++;const loss=Math.max(0,hp0-Math.max(0,C.hero.hp));if(loss!==f.loss){miss++;if(miss<4)console.log('  예측',f.loss,'실제',loss,C.foes.map(x=>x.id).join());}}}
  console.log(`  예측 확인 ${turns}턴 · 틀림 ${miss} · 배지 틀림 ${bmiss}`);if(turns<500||miss||bmiss){bad++;console.log('✗ C6 forecast');}}
// [C7] 방금 낸 카드 되돌리기: 되돌린 상태 = 내기 전 상태 (자동 100번 이상), 난수·뽑기를 썼으면 막힘
{let ok=0,blocked=0,badU=0;const q=(()=>{let s=4242;return n=>{s=(s*1103515245+12345)&0x7fffffff;return s%n;};})();
  for(let i=0;ok<150&&i<300;i++){const s=RG.STARTERS[i%RG.STARTERS.length];const run=RG.newRun(s.id,7000+i,0);const M=RG.MAPS[RG.ACTS[1][0]];let C=RG.startCombat(run,M.weak[q(M.weak.length)],'weak');
    for(let t=0;t<6&&!C.over;t++){for(let k=0;k<5&&!C.over;k++){const L=C.hand.map((c,j)=>j).filter(j=>RG.canPlay(j));if(!L.length)break;const j=L[q(L.length)];
        const before=JSON.stringify({...C,run:undefined}),rs=RG.rngGet(),runJ=JSON.stringify(run),us=RG.undoSnap();RG.playCard(j,0);
        if(RG.undoOk(us)){const r=C.run;RG.C=Object.assign(JSON.parse(us.j),{run:r,fx:[]});C=RG.C;const after=JSON.stringify({...C,fx:undefined,run:undefined}),b2=JSON.stringify({...JSON.parse(before),fx:undefined});
          if(after!==b2||RG.rngGet()!==rs||JSON.stringify(run)!==runJ)badU++;ok++;RG.playCard(j,0);}else blocked++;}
      if(!C.over)RG.endTurn();}}
  console.log(`  되돌리기 ${ok}번 · 막힘 ${blocked}번 · 틀림 ${badU}`);if(ok<100||badU){bad++;console.log('✗ C7 undo');}}
// 지닌 물건마다 그림이 있어야 함 (없으면 화면에 ? 로 깨져 보임)
{const items=JSON.parse(fs.readFileSync(path.join(__dirname,'..','..','items/all.json'),'utf8'));const miss=Object.keys(RG.RELICS).filter(k=>!items['relic-'+k]);assert(!miss.length,'relic image missing: '+miss.join(','));}
console.log(`포켓몬 로드 무작위 전투 ${fights}번 · 오류 ${bad}`);if(bad)process.exitCode=1;else console.log('✅ rogue ok');
