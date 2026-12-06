// 로그라이크 밸런스 시뮬레이터: node tools/test/rogue.sim.js [판수]
//  1) 시작 덱으로 각 만남(적 묶음)과 싸웠을 때 승률·잃는 체력
//  2) 1장 전체(일반 6 · 강한 만남 4 · 강적 2 · 쉼터 2 · 보스)를 보상 고르기까지 자동으로 — 보스까지 깨는 비율
const fs=require('fs'),vm=require('vm'),path=require('path');const ctx={console,Math,JSON,Date};ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of ['engine.js','rogue.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..',f),'utf8'),ctx);
const SMART=!!process.env.SMART;const RG=ctx.RG,N=+process.argv[2]||40;if(process.env.LOCKED)RG.setProgress(process.env.LOCKED.startsWith("{")?JSON.parse(process.env.LOCKED):{});/* LOCKED=1: 해금 전 상태로 */ if(process.argv[3])Object.assign(RG.SCALE,JSON.parse(process.argv[3]));if(process.env.FURY)Object.assign(RG.FURY,JSON.parse(process.env.FURY));/* FURY='{"karp":0.8}': 잉어킹 수치 실험 */
if(process.env.MOD){const M=JSON.parse(process.env.MOD);/* MOD='{"card":{"lick":{...}},"relic":{"id":{"r":"X"}},"starter":{"gastly":{"hp":76}},"dream":{...},"mim":{...}}': 수치 실험 */for(const [id,o] of Object.entries(M.card||{}))Object.assign(RG.CARD[id],o);for(const [id,o] of Object.entries(M.relic||{}))Object.assign(RG.RELICS[id],o);for(const [id,o] of Object.entries(M.starter||{}))Object.assign(RG.STARTERS.find(x=>x.id===id),o);if(M.dream)for(const [k,v] of Object.entries(M.dream))RG.DREAM[k]=typeof v==='object'?Object.assign(RG.DREAM[k],v):v;if(M.mim)Object.assign(RG.MIM,M.mim);if(M.fam)Object.assign(RG.FAM,M.fam);}
// 사람 대신 두는 간단한 플레이어: 들어올 피해만큼 막고, 남는 기력으로 가장 아픈 곳을 친다
function autoTurn(){const C=RG.C;for(let g=0;g<12&&!C.over;g++){
  const inc=C.foes.filter(f=>f.hp>0&&f.intent&&f.intent.dmg).reduce((t,f)=>t+RG.dmgToHero(f,f.intent.dmg)*(f.intent.hits||1),0);
  const need=Math.max(0,inc-C.hero.block);let best=null,bv=0.5;
  // 누구부터 칠까: 들어올 피해 · 도둑(훔친 코인·도망 직전) · 충전 중 · 감싸기 담당 · 쓰러뜨릴 수 있으면 우선
  const live=C.foes.filter(f=>f.hp>0&&!f.fled);const prio=f=>{const m=f.intent||{};return (m.dmg?RG.dmgToHero(f,m.dmg)*(m.hits||1):0)+(f.stolen?8+f.stolen*0.4:0)+(m.escape?20:0)+(m.intent==='charge'?10:0)+(m.allyBlock?5:0)-(f.hp+f.block)*0.15;};
  const tgtBest=live.sort((a,b)=>prio(b)-prio(a))[0];
  C.hand.forEach((raw,i)=>{if(!RG.canPlay(i))return;const c=RG.cardOf(raw);let v=0;const tgt=tgtBest;
    for(const e of c.fx){if(e.k==='dmg'){const fs=c.target==='all'?live:[tgt];for(const f of fs){if(!f)continue;let per=RG.dmgToFoe(c,e.n,f);if(f.fly>0)per=Math.floor(per/2);const d=Math.min(f.hp+f.block,per*(e.hits||1));v+=d;if(d>=f.hp+f.block)v+=6+prio(f)*0.5;if(f.tr&&f.tr.rage)v-=(e.hits||1)*1.5;if(f.fly>0)v+=Math.min(f.fly,e.hits||1)*2;}}
      if(e.k==='block')v+=Math.min(need,e.n+C.hero.st.def)*1.2+0.5;if(e.k==='draw')v+=e.n*1.5;if(e.k==='heal')v+=Math.min(e.n,C.hero.maxHp-C.hero.hp)*0.8;
      if(e.k==='foe'){const k=c.target==='all'?C.foes.filter(f=>f.hp>0).length:1;v+=((e.weak||0)*2+(e.vuln||0)*2.5+(e.poison||0)*1.2+(e.burn||0)*2.5+(e.seed||0)*2+(e.sleep||0)*6)*k;}
      if(e.k==='self')v+=C.turn<=3?((e.atk||0)*5+(e.def||0)*4+(e.regen||0)*4+(e.sun||0)*6+(e.blaze||0)*6):((e.atk||0)*2+(e.def||0)*1.5);
      if(e.k==='blockToDmg')v+=C.hero.block;
      // 기믹: 열기 · 자세 · 정원
      const H=C.hero,atkInHand=C.hand.filter(x=>RG.cardOf(x).kind==='atk').length;
      if(e.k==='heat')v+=e.n*1.5;if(e.k==='fury')v+=e.n*1.5;if(e.k==='transformNow')v+=12;if(['dmgLost','dmgLostHalf','dmgHalfHp','dmgIfHit','dmgHitCount','dmgFuryPer','dmgSplash','dmgIfWeak','dmgPerWeak'].includes(e.k)&&tgt)v+=Math.min(tgt.hp+tgt.block,RG.dmgToFoe(c,e.n||8,tgt));if(e.k==='furyBlast'&&tgt)v+=Math.min(tgt.hp+tgt.block,RG.dmgToFoe(c,e.per*(C.hero.fury||0),tgt))-(C.hero.tf?8:4);if(e.k==='heatBlast'&&tgt)v+=Math.min(tgt.hp+tgt.block,RG.dmgToFoe(c,e.n+H.heat*e.per,tgt));
      if(e.k==='dmgBurn'&&tgt)v+=RG.dmgToFoe(c,e.n+(tgt.st.burn>0?e.bonus:0),tgt);if(e.k==='burnX')v+=live.reduce((t,f)=>t+f.st.burn,0)*2;
      if(e.k==='stance'){if(e.s==='shell'&&H.stance!=='shell')v+=inc*0.5+(H.st.switchBlock||0)*1.1+(H.st.switchDmg||0);if(e.s==='surge'&&H.stance!=='surge')v+=atkInHand*3-inc*0.3+(H.st.switchBlock||0)*0.5+(H.st.switchDmg||0);}
      if(e.k==='dmgStance'&&tgt)v+=RG.dmgToFoe(c,e.n,tgt)*(H.stance==='surge'?2:1)+(H.stance==='shell'?Math.min(need,e.shellBlock):0);
      if(e.k==='plant')v+=5+(H.seeds.length>=H.slots?4:0);if(e.k==='bloom')v+=H.seeds.length*6;if(e.k==='slots')v+=C.turn<=3?6:2;if(e.k==='dmgPerSeed'&&tgt)v+=RG.dmgToFoe(c,e.n*H.seeds.length,tgt);if(e.k==='blazeUp')v+=4;if(c.kind==='status')v+=3;if(e.k==='poisonX')v+=(tgt?tgt.st.poison:0)*1.2;if(e.k==='energyNext')v+=3;if(e.k==='lifesteal')v+=2;if(e.k==='recoil')v-=e.n;if(e.k==='tired')v-=4;if(e.k==='cleanse')v+=C.hero.st.weak+C.hero.st.vuln+C.hero.st.poison;
      // v1.8 해금 기술
      if(e.k==='dmgLow'&&tgt)v+=Math.min(tgt.hp+tgt.block,RG.dmgToFoe(c,tgt.hp<=tgt.maxHp/2?e.n*2:e.n,tgt));
      if(e.k==='hitsPerSeed'&&tgt)v+=Math.min(tgt.hp+tgt.block,RG.dmgToFoe(c,e.n,tgt)*(H.seeds.length+1));
      if(e.k==='dmgHp')for(const f of live)v+=Math.min(f.hp+f.block,RG.dmgToFoe(c,e.n+Math.floor(e.max*H.hp/H.maxHp),f));
      if(e.k==='blockPerHeat')v+=Math.min(need,H.heat*e.n+H.st.def)*1.2+0.5;if(e.k==='heatEnergy'&&H.heat>=e.min-1)v+=4;
      if(e.k==='stanceSwap'){const to=H.stance==='surge'?'shell':'surge';v+=to==='shell'?inc*0.5:atkInHand*3-inc*0.3;v+=(H.st.switchBlock||0)+(H.st.switchDmg||0)+(H.st.switchEnergy?5:0);}
      if(e.k==='self')v+=C.turn<=3?((e.rain||0)*4+(e.switchEnergy||0)*6+(e.ingrain||0)*4):((e.rain||0)+(e.ingrain||0));
      // v2.0 축
      const T1=tgt?[tgt]:[],TS=c.target==='all'?live:T1,hit=(b,fs=TS,n=1)=>fs.reduce((t,f)=>t+Math.min(f.hp+f.block,RG.dmgToFoe(c,b,f)*n),0);
      if(e.k==='dmgPerPlayed')v+=hit(e.n+e.per*(C.played||0));if(e.k==='dmgPerAtk')v+=hit(e.n+e.per*((C.kinds||{}).atk||0));if(e.k==='dmgIfDef')v+=hit((C.kinds||{}).def?e.n*2:e.n);if(e.k==='hitsSkillHand')v+=hit(e.n,TS,C.hand.filter(x=>RG.cardOf(x).kind==='skill').length);if(e.k==='comboBonus'&&(C.played||0)>=e.min)v+=6;
      if(e.k==='dmgHeat')v+=hit(e.n+H.heat*e.per);if(e.k==='pierce')v+=hit(e.n)+3;if(e.k==='dmgIfAtk')v+=hit(e.n,TS,H.st.atk>0?2:1);
      if(e.k==='rampage')v+=hit(e.n+((C.rampage||{})[c.id]||0)*e.inc);if(e.k==='blockIfShell'&&H.stance==='shell')v+=Math.min(need,e.n)*1.2;
      if(e.k==='blockToDmgAll')v+=hit(H.block)-Math.min(need,H.block)*1.2;if(e.k==='dmgBlocked')v+=hit(e.n+(C.blockedLast||0));
      if(e.k==='blockRain')v+=Math.min(need,(H.st.rain||0)*e.per)*1.2;if(e.k==='dmgRain')v+=hit(e.n+(H.st.rain||0)*e.per);if(e.k==='rainX')v+=(H.st.rain||0)*3;
      if(e.k==='discardRand')v+=1;if(e.k==='dmgPerDiscard')v+=hit(e.n+(C.discarded||0)*e.per);if(e.k==='dmgStorm')v+=hit(e.n+(H.st.rain||0)+(C.discarded||0));
      if(e.k==='dmgPerStatus'&&tgt)v+=hit(e.n+['weak','vuln','poison','sleep','seed','burn'].filter(x=>tgt.st[x]>0).length*e.per);
      if(e.k==='dmgIfPoison'&&tgt)v+=hit(tgt.st.poison>0?e.n*2:e.n);if(e.k==='hitsSlots')v+=hit(e.n,TS,H.slots);
      if(e.k==='growth')v+=(C.turn<=3?5:2)*((e.atk||0)+(e.def||0))*(H.st.sun>0?2:1);if(e.k==='healSun')v+=Math.min(e.n*(H.st.sun>0?2:1),H.maxHp-H.hp)*0.8;
      if(e.k==='self'){const early=C.turn<=3;v+=(early?1:0.3)*((e.combo||0)*3+(e.heatKeep||0)*8+(e.magmaArmor||0)*3+(e.keepBlock||0)*10+(e.rainDish||0)*8+(e.ripple||0)*2+(e.powderHell||0)*10+(e.chloro||0)*7+(e.solarPower||0)*3+(e.multiHit||0)*5)+(e.rageBlock||0)*Math.max(0,atkInHand-1)*0.8+(early?1:0.3)*((e.guardAtk||0)*5+(e.corruption||0)*12+(e.leafArmor||0)*3)+(e.counter||0)*(inc>0?1:0)+(e.sun&&!(H.st.sun>0)?5:0)-(e.weak||0)*3-(e.frail||0)*2+(e.tempAtk||0)*Math.max(0,atkInHand-1)*1.5;}}
    v=v/(c.cost||0.6);if(v>bv){bv=v;best=[i,C.foes.indexOf(tgt)];}});
  if(!best)break;RG.playCard(best[0],best[1]);}
  if(!C.over)RG.endTurn();}
/* SMART=1: 사람처럼 한 턴을 미리 짜 보는 플레이어 — 낼 수 있는 카드 순서를 탐색(복제한 전투에서 실제로 내 보고 적 턴까지 돌려 봄)해
   "적 체력을 깎은 양 · 쓰러뜨림 · 내가 잃은 체력 · 남는 이득(독·화상·공격↑·열기 등)"으로 가장 좋은 순서를 고른다 */
function cloneC(C){const run=C.run;C.run=null;C.fx=[];C.log=[];const c=JSON.parse(JSON.stringify(C));C.run=run;c.run={relics:run.relics,starter:run.starter,coins:run.coins,deck:run.deck};
  if(C.powers)c.powers=new Set(C.powers);return c;}
function stateValue(C,base){const h=C.hero;if(h.hp<=0)return -1e4;let v=0;
  const foes=C.foes;for(const f of foes){const b=base.foes[f.uid];const lost=(b?b:f.maxHp)-Math.max(0,f.hp);v+=lost;if(f.hp<=0||f.fled)v+=12+(f.maxHp*0.15);
    else{v+=(f.st.poison||0)*((f.st.poison||0)+1)/2*0.6+(f.st.burn||0)*2.5+(f.st.seed||0)*1.5+(f.st.weak||0)*1.5+(f.st.vuln||0)*2+(f.st.sleep||0)*4+(f.st.doze||0)*(h.gimmick==='dream'?1.6:0)+(f.st.nightmare||0)*(f.st.sleep>0?2:0.8)+(f.st.curse||0)*1.5+(f.shadow?3:0)-(f.st.atk||0)*3-f.block*0.3;}}
  if(C.over==='win')v+=200;
  const hpLoss=base.hp-h.hp;v-=hpLoss*(h.hp<h.maxHp*0.35?3.2:2.2);
  v+=(h.st.atk||0)*6+(h.st.def||0)*4+(h.st.regen||0)*3+(h.heat||0)*0.6+(h.st.rain||0)*1+(h.st.sun||0)*1+(h.seeds?h.seeds.length*2:0)+(h.slots||3)*1.5;
  if(h.gimmick==='mimic'&&h.mim)v+=10;if(h.gimmick==='fury')v+=h.tf?10+(h.fury||0)*0.8:(h.fury||0)*1.3;
  for(const k of ['furyGuard','brink','longFury','surgePower','karpPride','legendKarp','moxie','intimidate','combo','heatKeep','magmaArmor','keepBlock','rainDish','ripple','powderHell','chloro','solarPower','multiHit','guardAtk','corruption','leafArmor','switchBlock','switchDmg','switchEnergy','ingrain','autoSeed','blaze','deepSleep','dreamland','badDreams','nmGrow','sleepGuard','curseDoll','mimicPlus','mimicFlow','gooey','keepHalf','tfJoy','mirrorBody','gallery','copyBuff','nightVeil','mimicMaster','elastic'])if(h.st[k])v+=4;
  v+=Math.min(h.block,20)*0.2-(h.st.weak||0)*1-(h.st.vuln||0)*1.5-(h.st.poison||0)*1.5;return v;}
function smartTurn(){const C0=RG.C;C0.foes.forEach((f,i)=>{if(f.uid==null)f.uid=i;});
  const base={hp:C0.hero.hp,foes:Object.fromEntries(C0.foes.map(f=>[f.uid,Math.max(0,f.hp)]))};
  const rs=RG.rngGet();let best=null,bestV=-Infinity,leaves=0;
  function leaf(C,seq){leaves++;const c=cloneC(C);RG.C=c;RG.endTurn();const v=stateValue(c,base)-seq.length*0.01;if(v>bestV){bestV=v;best=seq;}RG.rngSet(rs);}
  function dfs(C,seq,depth){if(leaves>90||depth>7||C.over){if(C.over){const v=stateValue(C,base);if(v>bestV){bestV=v;best=seq;}}else leaf(C,seq);return;}
    RG.C=C;const opts=[],seen=new Set();C.hand.forEach((raw,i)=>{RG.C=C;if(!RG.canPlay(i))return;const c=RG.cardOf(raw);const key=raw.id+(raw.up?'+':'')+(raw.mv?':'+raw.mv.key:raw.slot!=null&&C.hero.mim?':'+raw.slot%Math.max(1,(C.hero.mimMoves||[]).length):'');if(seen.has(key))return;seen.add(key);
      const tg=c.target==='foe'&&C.foes.filter(f=>f.hp>0&&!f.fled).length>1?C.foes.map((f,fi)=>f.hp>0&&!f.fled?fi:-1).filter(x=>x>=0):[C.foes.findIndex(f=>f.hp>0&&!f.fled)];
      for(const fi of tg)opts.push([i,fi,key]);});
    leaf(C,seq);if(!opts.length)return;
    for(const [i,fi,key] of opts.slice(0,6)){const c=cloneC(C);RG.C=c;const ok=RG.playCard(i,fi);RG.rngSet(rs);if(!ok)continue;dfs(c,seq.concat([[key,fi]]),depth+1);if(leaves>90)break;}}
  dfs(cloneC(C0),[],0);RG.C=C0;RG.rngSet(rs);
  for(const [key,fi] of best||[]){if(C0.over)break;const i=C0.hand.findIndex(r=>r.id+(r.up?'+':'')+(r.mv?':'+r.mv.key:r.slot!=null&&C0.hero.mim?':'+r.slot%Math.max(1,(C0.hero.mimMoves||[]).length):'')===key);if(i<0||!RG.canPlay(i))break;RG.playCard(i,fi);}
  if(!C0.over)RG.endTurn();}
const TF={n:0,tf:0,first:0,turns:0,len:0,byAct:{}};
function fight(run,foes,kind){RG.startCombat(run,foes,kind);for(let t=0;t<40&&!RG.C.over;t++){if(SMART)smartTurn();else autoTurn();}const C=RG.C;if(C.hero.gimmick==='fury'){const a=TF.byAct[(run.act||1)+'막 '+kind]||(TF.byAct[(run.act||1)+'막 '+kind]={n:0,tf:0,first:0,turns:0,len:0});for(const o of [TF,a]){o.n++;o.len+=C.turn;if(C.tfTurn!=null){o.tf++;o.first+=C.tfTurn;o.turns+=(C.tfTurns||0);}}}const r=RG.endCombat();return r;}
// 1) 만남별
console.log('== 시작 덱으로 만남별 (승률 · 평균 잃는 체력)');
for(const s of RG.STARTERS){if(process.env.STARTER&&!process.env.STARTER.split(',').includes(s.id))continue;const row=[];for(const [kind,list] of [['약',RG.ACT1.weak],['강',RG.ACT1.strong],['강적',RG.ACT1.elite.map(x=>x)],['보스',[RG.ACT1.boss]]]){let w=0,lost=0,n=0;
  for(const foes of list)for(let i=0;i<Math.ceil(N/list.length);i++){const run=RG.newRun(s.id,1000+i*7+n);const hp0=run.hp;const r=fight(run,foes,{약:'weak',강:'strong',강적:'elite',보스:'boss'}[kind]);n++;if(r==='win'){w++;lost+=hp0-run.hp;}}
  row.push(`${kind} ${Math.round(w/n*100)}%·-${w?Math.round(lost/w):'-'}`);}console.log(`${s.name}: ${row.join(' | ')}`);}
// 2) 1장 전체
console.log('== 1장 전체 (지도 평균 구성: 야생4·강한4·강적2·쉼터2·이벤트2·상점1·보물1·보스, 보상 자동)');
// AXES=1: 축마다 그 축 카드를 우선하는 플레이어(맞지 않으면 건너뜀)로 따로 잰다
let AXIS=null;
const smartPick=(run,ch)=>{const UP=new Set(ch.filter(x=>x.endsWith('+')).map(x=>x.slice(0,-1)));ch=ch.map(x=>x.replace(/\+$/,''));const own=RG.STARTERS.find(x=>x.id===run.starter).learn;const ax=id=>RG.axOf(id,run.starter);const cnt={};for(const c of run.deck){const a=ax(c.id);if(a)cnt[a]=(cnt[a]||0)+1;}
  const score=id=>{const c=RG.CARD[id];return {C:1,U:2.2,R:3.5}[c.r]+(c.kind==='atk'&&run.deck.filter(x=>RG.CARD[x.id].kind==='atk'&&RG.CARD[x.id].r!=='S').length<4?1.5:0)+(ax(id)?Math.min(3,(cnt[ax(id)]||0)*0.8):0)+(c.kind==='power'&&run.deck.some(x=>x.id===id)?-4:0)+(AXIS&&ax(id)===AXIS?4:0);};
  const b=ch.slice().sort((a,b)=>score(b)-score(a))[0];if(!b)return;if(run.deck.length>=14&&score(b)<2.5)return;if(run.deck.length<24)run.deck.push({id:b,up:UP.has(b)});};
const pickCard=(run,ch)=>{if(SMART)return smartPick(run,ch);const UP=new Set(ch.filter(x=>x.endsWith('+')).map(x=>x.slice(0,-1)));ch=ch.map(x=>x.replace(/\+$/,''));const own=RG.STARTERS.find(x=>x.id===run.starter).learn;const ax=id=>RG.axOf(id,run.starter);
  const score=id=>{const c=RG.CARD[id];return {C:1,U:2,R:3}[c.r]+(c.kind==='atk'?1:0)+(own.includes(id)?1.5:0)+(AXIS&&ax(id)===AXIS?5:0);};
  const b=ch.sort((a,b)=>score(b)-score(a))[0];if(!b||run.deck.length>=22)return;run.deck.push({id:b,up:UP.has(b)});};
const byCard={}; // CARDS=1: 기술별로 덱에 있을 때의 클리어율
const CONF=[];for(const s of RG.STARTERS){if(process.env.STARTER&&!process.env.STARTER.split(',').includes(s.id))continue;CONF.push([s,null]);if(process.env.AXES)for(const a of Object.keys(RG.AXES[s.id]))CONF.push([s,a]);}
const NACT=+process.env.ACTS||3; // ACTS=1이면 1막만
// START=2(또는 3): 그 앞 막은 거의 무조건 통과하게 약하게 해서(덱·물건은 그대로 자람) 그 막만 따로 잰다 → '그 막에 도착했을 때 깰 확률'
const START=+process.env.START||1;const MUL0=JSON.parse(JSON.stringify(RG.ACT_MUL));
for(const [s,axis] of CONF){AXIS=axis;let clear=0,reach=0,hpAtBoss=0;const actClear=[0,0,0,0],actReach=[0,0,0,0];const byMap={};
  for(let i=0;i<N;i++){const run=RG.newRun(s.id,5000+i,+process.env.ASC||0);let alive=true;
    // 뮤의 축복(3개 중 하나): 평균적으로 최대 체력 +8 정도의 가치로 본다
    {const b=RG.blessings()[0].fx;if(b.maxHp){run.maxHp+=b.maxHp;run.hp+=b.maxHp;}else if(b.remove){const k=run.deck.findIndex(c=>['tackle','scratch','vineswing','lick'].includes(c.id));if(k>=0)run.deck.splice(k,1);}else if(b.relic){for(let r=0;r<b.relic;r++){const rl=RG.relicChoice(run);if(rl)run.relics.push(rl);}}else if(b.coins)run.coins+=b.coins;else if(b.easyFights)run.easyFights=3;else if(b.upgrade){const c=run.deck.filter(c=>!c.up&&RG.CARD[c.id].up);for(let k=0;k<2&&c.length;k++)c.splice(0,1)[0].up=true;}else if(b.card){pickCard(run,RG.cardChoices(run,'boss'));}if(b.curse)run.deck.push({id:b.curse,up:false});}
    // 실제 지도의 평균 구성: 야생 4 · 강한 4 · 강적 2 · 쉼터 2 · 이벤트 2 · 상점 1 · 보물 1 · 보스
    const plan=['w','w','ev','w','s','rest','ev','s','shop','e','treasure','s','w','s','rest','e','boss'];if((+process.env.ASC||0)>=1)plan[11]='e'; // 도전 1+: 강적이 더 자주
    for(let act=1;act<=NACT&&alive;act++){for(const k of [1,2,3])RG.ACT_MUL[k]=k<START?{hp:0.25,dmg:0.2}:MUL0[k];run.mapId=RG.ACTS[act][Math.floor(RG.rnd()*4)];{const fm=(process.env.FORCE||'').split(',').find(id=>RG.MAPS[id]&&RG.MAPS[id].act===act);if(fm)run.mapId=fm;}const M=RG.MAPS[run.mapId];
    for(const step of plan){if(step==='rest'){if(run.hp<run.maxHp*0.5)run.hp=Math.min(run.maxHp,run.hp+RG.restHeal(run));else{const c=run.deck.find(c=>!c.up&&RG.CARD[c.id].up&&RG.CARD[c.id].r!=='S')||run.deck.find(c=>!c.up&&RG.CARD[c.id].up);if(c)c.up=true;}continue;}
      if(step==='treasure'){const rl=RG.relicChoice(run);if(rl)run.relics.push(rl);continue;}
      if(step==='ev'&&RG.rnd()<0.12){const r=fight(run,M.weak[Math.floor(RG.rnd()*M.weak.length)],'weak');if(r!=='win'){alive=false;break;}pickCard(run,RG.cardChoices(run,'normal'));continue;}
      if(step==='ev'){const r=RG.rnd();if(r<0.1)run.deck.push({id:'curse_dizzy',up:false});if(r<0.3)run.hp=Math.min(run.maxHp,run.hp+12);else if(r<0.55){const c=run.deck.filter(c=>!c.up&&RG.CARD[c.id].up);for(let k=0;k<2&&c.length;k++)c.splice(Math.floor(RG.rnd()*c.length),1)[0].up=true;}else if(r<0.75)run.coins+=40;else{const b=run.deck.findIndex(c=>['tackle','scratch','vineswing','lick'].includes(c.id)||c.id==='curl');if(b>=0)run.deck.splice(b,1);}continue;}
      if(step==='shop'){const sh=RG.shopOffers(run);if(run.coins>=sh.removePrice){const b=run.deck.findIndex(c=>['tackle','scratch','vineswing','lick'].includes(c.id));if(b>=0){run.deck.splice(b,1);run.coins-=sh.removePrice;}}
        const own=RG.STARTERS.find(x=>x.id===run.starter).learn;const buy=sh.cards.filter(o=>o.price<=run.coins).sort((a,b)=>({C:1,U:2,R:3}[RG.CARD[b.id].r]+(own.includes(b.id)?1:0))-({C:1,U:2,R:3}[RG.CARD[a.id].r]+(own.includes(a.id)?1:0)))[0];if(buy){run.deck.push({id:buy.id,up:false});run.coins-=buy.price;}continue;}
      if(step==='boss'){actReach[act]++;if(act===1){reach++;hpAtBoss+=run.hp;}}
      const foes=step==='w'?M.weak[Math.floor(RG.rnd()*M.weak.length)]:step==='s'?M.strong[Math.floor(RG.rnd()*M.strong.length)]:step==='e'?M.elite[Math.floor(RG.rnd()*M.elite.length)]:[M.boss[0]];
      const r=fight(run,foes,{w:'weak',s:'strong',e:'elite',boss:'boss'}[step]);if(r!=='win'){alive=false;break;}
      run.coins+=Math.round({w:15,s:21,e:33,boss:0}[step]*(1+0.3*(act-1)));
      pickCard(run,RG.cardChoices(run,step==='e'?'elite':step==='boss'?'boss':'normal'));if(step==='e'){const rl=RG.relicChoice(run);if(rl)run.relics.push(rl);}}
    {const bm=byMap[run.mapId]||(byMap[run.mapId]={n:0,w:0});bm.n++;if(alive)bm.w++;}if(alive){actClear[act]++;if(act<NACT){RG.evolve(run);const rl=RG.relicChoice(run,'R');if(rl)run.relics.push(rl);RG.nextAct(run);}}}
    if(alive)clear++;
    for(const id of new Set(run.deck.map(c=>c.id).concat(run.relics))){const b=byCard[id]||(byCard[id]={n:0,w:0,s:s.name});b.n++;if(alive)b.w++;}}
  if(START>1){const rc=actReach.slice(START).length?actClear[START-1]:0;console.log(`${s.name}: ${START}막 도착 ${actClear[START-1]} → 보스까지 ${Math.round(actReach[START]/Math.max(1,actClear[START-1])*100)}% → ${START}막 돌파 ${Math.round(actClear[START]/Math.max(1,actClear[START-1])*100)}%`);continue;}
  console.log(`${s.name}${axis?' '+RG.AXES[s.id][axis].join(''):''}: 보스까지 ${Math.round(reach/N*100)}% (도착 체력 ${reach?Math.round(hpAtBoss/reach):'-'}) · 1장 클리어 ${Math.round(actClear[1]/N*100)}%`+(NACT>1?` · 2막 ${Math.round(actClear[2]/N*100)}% · 3막(완주) ${Math.round(actClear[3]/N*100)}%`:''));if(process.env.MAPS)console.log('   지역별 돌파율: '+Object.entries(byMap).map(([k,v])=>`${RG.MAPS[k].name} ${Math.round(v.w/v.n*100)}%(${v.n})`).join(' · '));}
if(TF.n)for(const [k,o] of [['전체',TF],...Object.entries(TF.byAct).sort().map(([a,o])=>[a,o])])console.log(`  잉어킹 격노 ${k}: 전투 ${o.n} · 격노한 전투 ${Math.round(o.tf/o.n*100)}% · 첫 격노 평균 ${(o.first/Math.max(1,o.tf)).toFixed(1)}턴째 · 격노 유지 ${(o.turns/Math.max(1,o.tf)).toFixed(1)}턴 · 전투 길이 ${(o.len/o.n).toFixed(1)}턴`);
if(process.env.CARDS)console.log(Object.entries(byCard).filter(([,b])=>b.n>=15).sort((a,b)=>a[1].w/a[1].n-b[1].w/b[1].n).map(([id,b])=>`${b.s} ${(RG.CARD[id]||RG.RELICS[id]).name} ${Math.round(b.w/b.n*100)}% (${b.n})`).join('\n'));
