// 카드 가치 점검: 슬더슬 기준을 숫자로 옮긴 "예산"과 각 카드의 가치를 비교해 너무 세거나 약한 카드를 찾는다.
//   node tools/test/card.audit.js [--all]
// 단위: 피해 1 = 1점. 기준(슬더슬): 타격 6/1기력, 수비 5/1기력, 강타 8+취약2/2기력, 이중 타격 5×2/1기력, 퍼멜 2×4/1기력(소멸)
const fs=require('fs'),vm=require('vm'),path=require('path');const ctx={console,Math,JSON,Date};ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of ['engine.js','rogue.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..',f),'utf8'),ctx);
const RG=ctx.RG;
// 기력 1당 예산: 일반 8 · 고급 9.5 · 희귀 11 (조건부·시너지 카드는 기본 가치가 예산보다 낮아야 정상). 0기력 카드는 기력 0.75로 계산(슬더슬 0기력 일반: 베기 6·분노 6)
const BUDGET={S:7,C:8,U:9.5,R:11,X:8};
const V={ // 효과별 가치 (적 1명 기준, 모두 대상이면 ×1.5)
  dmg:e=>e.n*(e.hits||1)+((e.hits||1)>1?(e.hits-1)*1.5:0), // 여러 번 때리기는 공격↑ 등과 곱해지는 잠재력 +1.5/타
  block:e=>e.n*1.2,draw:e=>e.n*4,heal:e=>e.n*1.5,energyNext:e=>e.n*6,recoil:e=>-e.n*0.8,tired:()=>-10,cleanse:()=>2,
  heat:e=>e.n*1.5,plant:()=>5,bloom:()=>8,slots:()=>8,stance:()=>2,stanceSwap:()=>3,
  foe:e=>{const p=e.poison||0,sd=e.seed||0;return (e.weak||0)*2.5+(e.vuln||0)*3.5+p*(p+1)/2*0.6+(e.burn||0)*4*0.7+(e.sleep||0)*8+sd*(sd+1)/2*1.2+(e.doze||0)*2+(e.nightmare||0)*2.5+(e.curse||0)*2.5;},
  self:e=>(e.atk||0)*10+(e.def||0)*8+(e.tempAtk||0)*2.5+(e.rain||0)*2+(e.sun||0)*1.5-(e.weak||0)*3-(e.frail||0)*2.5+(e.counter||0)*0.7+(e.rageBlock||0)*2,
  pierce:e=>e.n*1.15,dmgBurn:e=>e.n+e.bonus*0.5,heatBlast:e=>e.n+e.per*4,dmgHeat:e=>e.n+e.per*4,dmgPerPlayed:e=>e.n+e.per*1.5,dmgPerAtk:e=>e.n+e.per*1,
  dmgIfAtk:e=>e.n*1.5,dmgIfDef:e=>e.n*1.5,dmgLow:e=>e.n*1.4,dmgIfPoison:e=>e.n*1.4,dmgPerStatus:e=>e.n+e.per*1.2,dmgRain:e=>e.n+e.per*2,
  dmgStorm:e=>e.n+4,dmgPerDiscard:e=>e.n+e.per*2,dmgBlocked:e=>e.n+5,rampage:e=>e.n+e.inc,dmgPerSeed:e=>e.n*2,hitsPerSeed:e=>e.n*(2+(e.plus||0))+2,
  hitsSlots:e=>e.n*3+3,hitsSkillHand:e=>e.n*1.5,blockToDmg:()=>8,blockToDmgAll:()=>10,dmgToBlock:e=>e.n*1.8,blockIfShell:e=>e.n*0.6,blockRain:()=>3,
  blockPerHeat:e=>e.n*4,lifesteal:()=>2,discardRand:()=>-1,rainX:()=>6,healSun:e=>e.n*2,growth:e=>((e.atk||0)*10+(e.def||0)*8)*1.4,
  // 잉어킹: 격분 1 ≈ 1.5점(10이면 3턴 동안 ×1.5) · 조건부 피해는 평균적인 상황으로
  fury:e=>e.n*1.5,hpLoss:e=>-e.n*0.8,dmgLost:e=>e.n+20/e.per,dmgLostHalf:e=>e.n+10,dmgHalfHp:e=>(e.n+e.low)/2,dmgIfHit:e=>e.n*1.6,dmgHitCount:e=>e.n+e.per*4,
  dmgFuryPer:e=>e.n+2,furyBlast:e=>e.per*5-3,dmgSplash:e=>e.n+e.per*2,hitsSplashDeck:e=>e.n*4.5,fetchSplash:()=>3,dmgIfWeak:e=>e.n*1.4,dmgPerWeak:e=>e.n+e.per*1.5,
  furyPerWeak:e=>e.n*2.2,taunt:()=>-1,transformNow:()=>12,killEnergy:e=>e.n*2.5,killFury:e=>e.n*0.7,killBlock:e=>e.n*0.6,killMaxHp:e=>e.n*3,
  comboBonus:()=>4,
  // 팬텀: 잠든 적 조건부 피해는 평균(반쯤 잠들어 있음)으로 · 메타몽: 흉내 카드 1장 ≈ 기력 1짜리 기술(약 6점)
  dmgSleep:e=>e.n*(1+(e.mul||2))/2,nightmareX:e=>e.n*4,blockIfSleep:e=>e.n*0.6,dmgIfFoeAtk:e=>(e.n+e.hi)/2+1,ghost:()=>20,endure:()=>4,metronome:()=>7,
  mimic:()=>6,drawMimic:e=>e.n*4.5,addMimic:e=>e.n*5,copyIntent:()=>8,repeatMimic:()=>13,cloneMimic:()=>6,dmgTf:e=>e.n+e.per*1.5,blockIfTf:e=>(e.n+e.bonus*0.7)*1.2,
  copyAtk:()=>6,stealBlock:()=>5,stealAtk:()=>10,dmgIntent:e=>e.n+4,reflectAll:()=>14,sketch:()=>8,dmgPerSketch:e=>e.n+e.per*1.5,blockPerSketch:e=>(e.n+e.per*1.5)*1.2,
  fetchSketch:e=>e.n*4,drawPerSketch:e=>Math.min(e.max,2)*4,heatEnergy:()=>3,dmgStance:e=>e.n*1.3+3,poisonX:()=>8,burnX:()=>10,dmgPerSeedX:()=>0,lifestealX:()=>0,
};
const rows=[];
for(const c0 of RG.CARDS){if(!c0.r||'SX'.includes(c0.r)&&c0.r!=='S'||c0.kind==='status'||c0.kind==='curse')continue;
  const owners=RG.STARTERS.filter(s=>s.learn.includes(c0.id)||s.deck.includes(c0.id)).map(s=>s.name[0]).join('')||'무';
  if(c0.kind==='power'){rows.push({c:c0,owners,val:null,ratio:null});continue;}
  let val=0,unk=[];for(const e of c0.fx){const f=V[e.k];if(f)val+=f(e)*((c0.target==='all'&&/dmg|pierce|foe|heat|hits/.test(e.k))?1.5:1);else unk.push(e.k);}
  if(c0.exhaust)val*=0.85; // 소멸 카드는 한 번만
  const cost=c0.cost===0?0.75:c0.cost,ratio=val/(cost*BUDGET[c0.r]);rows.push({c:c0,owners,val,ratio,unk});}
rows.sort((a,b)=>(b.ratio??-1)-(a.ratio??-1));
const all=process.argv.includes('--all');
console.log('카드 가치 / 예산 (1.0 = 기준, 1.3↑ 너무 셈, 0.7↓ 너무 약함 — 조건부 카드는 낮은 게 정상)');
for(const r of rows){if(r.ratio==null)continue;if(!all&&r.ratio<1.3&&r.ratio>0.7)continue;console.log(`${r.ratio.toFixed(2)}  ${r.c.name}(${r.owners}) ${r.c.r}${r.c.cost}기력 가치${r.val.toFixed(1)}${r.unk.length?' ?'+r.unk:''}`);}
console.log('\n특성(파워): 수동 점검 — '+rows.filter(r=>r.ratio==null).map(r=>`${r.c.name} ${r.c.r}${r.c.cost}`).join(' · '));
