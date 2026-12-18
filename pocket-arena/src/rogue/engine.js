/* ============================================================
   포켓몬 로드 (로그라이크) 전투 엔진 — window.RG
   주인공 포켓몬 1마리 vs 적 1~3마리. 매 턴 기력 3 · 카드 5장. 적은 다음 행동(의도)을 미리 보여 준다.
   화면(DOM)을 쓰지 않는다: 브라우저에서는 window.RG, Node 시뮬레이터에서는 globalThis.RG
   ============================================================ */
(function(root){
'use strict';
const PA=root.PA;
let rnd=Math.random;
let RS=0;function seedRG(s){RS=s>>>0;rnd=()=>{RS=RS+0x6D2B79F5|0;let t=Math.imul(RS^RS>>>15,1|RS);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const ri=n=>Math.floor(rnd()*n),pick=a=>a[ri(a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const typeEff=()=>1; // v1.9: 포켓몬 로드에는 타입 상성·자속 없음 (타입은 기술 분류·색만)
const ST0=()=>({atk:0,def:0,weak:0,vuln:0,poison:0,burn:0,seed:0,sleep:0,regen:0,sun:0,blaze:0,switchBlock:0,switchDmg:0,rain:0,switchEnergy:0,ingrain:0,frail:0,tempAtk:0,rageBlock:0,guardAtk:0,chill:0,corruption:0,leafArmor:0,combo:0,heatKeep:0,magmaArmor:0,counter:0,keepBlock:0,rainDish:0,ripple:0,powderHell:0,chloro:0,solarPower:0,multiHit:0,doze:0,nightmare:0,curse:0});

/* ---------- 카드 ---------- */
// 덱의 카드 한 장: {id, up}  → 실제 값(강화 반영)
function cardOf(c){const b=RG_CARD[c.id];let o;if(!c.up||!b.up)o={...b,up:!!c.up};else{o={...b,...b.up,up:true,name:b.up.name||b.name+'+'};if(b.up.text===null)delete o.text;}
  if(o.tf&&C&&!C.over&&C.hero&&C.hero.tf){Object.assign(o,o.tf);o.tfOn=true;} // 잉어킹: 격노 중에는 다른 효과
  if(o.mimic){const live=C&&!C.over&&C.hero,mv=c.mv||o.mv||(live&&C.hero.mim?mimSlot(c):null);if(mv){const m=mimCard(mv.foe,mv.key,{...o,mimDisc:(o.sketch&&has('masterbrush')?1:0)},live?(C.hero.mimMul||1)*(C.hero.mimBoss?MIM.boss:1):1,(o.up?3:0)+(live?(C.hero.st.mimicPlus||0)+(o.sketch?C.hero.st.gallery||0:0)+(has('mimicmask')?1:0):0));if(m)o=m;}} // 메타몽: 흉내 중이면 그 적의 기술
  if(o.fx.some(e=>e.k==='repeatMimic')&&C&&!C.over&&C.hero){const L=C.lastMim;if(L){const m=cardOf(L);o.target=m.target;o.repName=m.name;}else o.noRep=true;} // 되풀이: 이번 전투에서 마지막으로 쓴 흉내 기술
  if(o.sunFree&&C&&!C.over&&C.hero&&C.hero.st.sun>0)o.cost=0;
  if(o.kind==='skill'&&C&&!C.over&&C.hero&&C.hero.st.corruption){o.cost=0;o.exhaust=true;}
  return o;}

/* ---------- 도전(런) ---------- */
/* ---------- 막 · 지역 ---------- */
function mapChoices(run){const L=RG_ACTS[run.act||1].slice();return shuffle(L).slice(0,2);}
function nextAct(run){run.act=(run.act||1)+1;run.mapId=null;run.map=genMap(run.asc);run.pos=null;run.visited=[];run.floor=0;run.hp=(run.asc||0)>=8?Math.min(run.maxHp,run.hp+Math.ceil((run.maxHp-run.hp)/2)):run.maxHp;run.q=null;run.events=[];return run;}
function newRun(starterId,seed,asc){asc=Math.max(0,Math.min(10,asc|0));seedRG(seed||Date.now());const s=RG_STARTERS.find(x=>x.id===starterId);
  const run={v:1,seed:seed||0,starter:s.id,dex:s.dex,name:s.name,type:s.type,hp:s.hp,maxHp:s.hp,evo:0,deck:s.deck.map(id=>({id,up:false})),relics:[],coins:99,act:1,mapId:null,bosses:0,floor:0,log:[],pos:null,visited:[],asc};
  if(asc>=6){run.maxHp-=RG_TUNING.ascHpLoss;run.hp-=RG_TUNING.ascHpLoss;}if(asc>=9)run.deck.push({id:'curse_nightmare',up:false});
  run.map=genMap(asc);return run;}

/* ---------- 전투 ---------- */
let C=null;
// 만남 종류(약·강·강적·보스)마다 체력·피해 배율(RG_SCALE)로 세기를 맞춘다 — tools/test/rogue.sim.js로 조정
// 같은 종이 여럿이면 패턴을 엇갈려 시작(stagger) — 모두 같은 행동을 하면 "앞에서부터 때리기"만 남는다
let CUR_ACT=1,CUR_ASC=0;
/* 도전 단계 배율 */
function ascMul(kind,a){let hp=1,dmg=1;const small=kind==='weak'||kind==='strong';if(small&&a>=2)dmg*=1.1;if(small&&a>=7)hp*=1.1;if(kind==='elite'&&a>=3){hp*=1.1;dmg*=1.1;}if(kind==='boss'&&a>=4){hp*=1.1;dmg*=1.1;}if(a>=10){dmg*=1.05;if(kind==='boss')hp*=1.1;}return {hp,dmg};}
function makeFoe(id,kind,same=0){const f=RG_FOES[id],s0=(RG_SCALE[kind]||{hp:1,dmg:1}),am=RG_ACT_MUL[CUR_ACT]||RG_ACT_MUL[1],aa=ascMul(kind,CUR_ASC),sc={hp:s0.hp*am.hp*aa.hp,dmg:s0.dmg*am.dmg*aa.dmg};const hp=Math.round((f.hp[0]+ri(f.hp[1]-f.hp[0]+1))*sc.hp);const tr=f.traits||{};
  return {id,dex:f.dex,name:f.name,type:f.type,hp,maxHp:hp,block:0,st:ST0(),intent:null,last:[],elite:!!f.elite,boss:!!f.boss,pi:same*(f.stagger||1),same,dm:sc.dmg,kind,
    tr,fly:tr.fly||0,curlUsed:false,stolen:0,phase2:false,grounded:false,fled:false,gim:f.gim||null,veil:0,moon:1,turnDmg:0,skipNext:false};}
function nextIntent(f){if(f.skipNext){f.skipNext=false;f.pi++;f.intent={key:'_stun',name:'집게가 빠져 허둥지둥',intent:'stun'};return;}const def=RG_FOES[f.id],P=f.phase2&&def.traits&&def.traits.phase?def.traits.phase.pattern:def.pattern;let key;
  if(f.grounded){f.intent={key:'_stun',name:'떨어져서 허둥지둥',intent:'stun'};return;}
  if(P.cycle){key=P.cycle[f.pi%P.cycle.length];f.pi++;}
  else if(!f.last.length&&P.first&&!f.same)key=P.first;
  else{const nr=P.noRepeat||99;let opts=P.pick.filter(([k])=>!(f.last.length>=nr-1&&f.last.slice(-(nr-1)).every(x=>x===k)));if(!opts.length)opts=P.pick;
    const tot=opts.reduce((t,[,w])=>t+w,0);let r=rnd()*tot;for(const [k,w] of opts){r-=w;if(r<0){key=k;break;}}key=key||opts[0][0];}
  f.last.push(key);if(f.last.length>4)f.last.shift();f.intent={key,...def.moves[key]};}
function startCombat(run,foeIds,kind){CUR_ACT=run.act||1;CUR_ASC=run.asc||0;
  const g=(RG_STARTERS.find(x=>x.id===run.starter)||{}).gimmick;
  const hero={dex:run.dex,name:run.name,type:run.type,hp:run.hp,maxHp:run.maxHp,block:0,st:ST0(),gimmick:g,heat:has2(run,'heatrock')?3:0,stance:'none',seeds:[],slots:3,blazeAt:1/3,fury:0,furyMax:(run.evo||0)>=2?FURY.max2:FURY.max,tf:false,evoForm:(run.evo||0)>=1,mim:null,mimMul:MIM.evo[run.evo||0]||1};
  C={run,hero,foes:foeIds.map((id,i)=>makeFoe(id,kind||'weak',foeIds.slice(0,i).filter(x=>x===id).length)),draw:shuffle(run.deck.map(c=>({...c}))),hand:[],discard:[],exhaust:[],energy:0,maxEnergy:3,turn:0,over:null,log:[],fx:[],
     energyNext:0,tired:0,banded:false};
  if(has('brightpowder'))hero.block=6;if(has('hardshell'))hero.stance='shell';if(has('bigroot'))hero.seeds.push('life');
  if(has('blackbelt'))hero.st.atk+=1;if(has('potset'))hero.slots+=1;if(has('damprock'))hero.st.rain+=4;if(has('sunstone'))hero.st.sun+=4;if(has('dragonscale'))hero.st.atk+=1;if(has('seedpouch'))for(let k=0;k<2;k++)hero.seeds.push(pick(['poison','life','thorn']));if(has('flameorb'))hero.blazeAt=0.5;hero.heatMax=(has('flameorb')?15:10)+(has('magmaheart')?5:0);
  if(run.easyFights>0){run.easyFights--;C.easy=true;C.foes.forEach(f=>{const o=f.maxHp;f.hp=Math.max(1,Math.round(f.hp*0.6));f.maxHp=f.hp;f.easyFrom=o;});log('🛡️ 적 체력 -40%'+(run.easyFights?` (앞으로 ${run.easyFights}번 더)`:''));}
  if(has('poisonflower'))C.foes.forEach(f=>applySt(f,{poison:3,weak:1}));if(has('shedshell'))C.foes.forEach(f=>applySt(f,{weak:1}));if(has('powerherb'))C.energyNext+=1;C.wp=false;C.wpDraw=0;if(has('choicescarf')){hero.hp=Math.max(1,hero.hp-3);log('구애스카프: 체력 -3');}
  if(g==='fury'&&has('karpscale'))hero.fury=3;C.hitTotal=0;C.hitNow=0;C.hitLast=0;C.splashes=0;C.tfCount=0;C.sleeps=0;
  // 처음부터 손에: innate 카드(메타몽 변신)는 뽑을 더미 맨 위로
  {const inn=C.draw.filter(r=>RG_CARD[r.id]&&RG_CARD[r.id].innate);C.draw=C.draw.filter(r=>!inn.includes(r)).concat(inn);}
  if(g==='dream'){if(has('pillow'))C.foes.forEach(f=>addDoze(f,2));}
  if(g==='mimic'&&has('quickpowder'))C.qp=2;
  if(g==='mimic'&&has('perfectcell')){const t=C.foes.slice().sort((a,b)=>b.hp-a.hp)[0];if(t)mimicFoe(t);}
  C.foes.forEach(nextIntent);startTurn();return C;}
const has=r=>C&&C.run.relics.includes(r);
/* 해금: 아직 안 열린 기술·물건은 보상 후보에서 빠짐. 화면이 setProgress로 알려 줌(시뮬레이터는 전부 열린 상태) */
let LOCKED={}; // 포켓몬별 잠긴 기술·물건 (같은 기술이 한 포켓몬에겐 기본, 다른 포켓몬에겐 해금일 수 있음)
const lockedFor=sid=>LOCKED[sid]||(LOCKED[sid]=new Set());
const lvOf=xp=>RG_UNLOCK_XP.filter(t=>xp>=t).length;
let LVS={};const RG_FAM={up:0.04}; // 포켓몬별 해금 레벨 (숙련: 레벨마다 보상 카드가 강화된 채로 나올 확률만 +, 희귀도는 그대로 — 슬더슬처럼 카드 세기는 안 바꿈)
function setProgress(xpMap){LOCKED={};LVS={};for(const [sid,levels] of Object.entries(RG_UNLOCKS)){const lv=lvOf((xpMap||{})[sid]||0),L=lockedFor(sid);LVS[sid]=lv;levels.forEach((u,i)=>{if(i>=lv){[...(u.cards||[]),...(u.relics||[])].forEach(id=>L.add(id));if(u.bless)L.add(u.bless);}});}
  SHARED_LV=Object.values(LVS).reduce((a,b)=>a+b,0);for(const u of RG_SHARED_UNLOCKS)if(SHARED_LV<u.at)for(const id of [...(u.cards||[]),...(u.relics||[])])for(const sid of Object.keys(RG_UNLOCKS))lockedFor(sid).add(id);}
let SHARED_LV=60;const sharedLvOf=xpMap=>Object.keys(RG_UNLOCKS).reduce((t,sid)=>t+lvOf((xpMap||{})[sid]||0),0);
function normalChoices(run){const s=RG_STARTERS.find(x=>x.id===run.starter);return shuffle(RG_NORMAL.filter(id=>!lockedFor(s.id).has(id))).slice(0,3);}
const learnOf=s=>s.learn.filter(id=>!lockedFor(s.id).has(id));
/* 탐험 점수: 오른 층×5 · 강적 ×15 · 보스 50 */
function runScore(run,win){const fl=((run.act||1)-1)*16+(run.floor||0);const S=RG_TUNING.score;const parts=[['오른 층',fl*S.floor],['강적',(run.elites||0)*S.elite],['보스',(run.bosses||0)*S.boss]];const base=parts.reduce((t,[,n])=>t+n,0);if(run.asc)parts.push([`🔥 도전 ${run.asc}단계 (+${run.asc*10}%)`,Math.round(base*run.asc*S.ascPct)]);return {parts,total:parts.reduce((t,[,n])=>t+n,0)};}
const restHeal=run=>{const T=RG_TUNING;return Math.round(run.maxHp*((run.asc||0)>=T.restAsc?T.restPctAsc:T.restPct))+(run.relics.includes('moomoomilk')?T.milk:0);};
const has2=(run,r)=>run.relics.includes(r);
const alive=()=>C.foes.filter(f=>f.hp>0&&!f.fled);
const log=t=>{C.log.push(t);if(C.log.length>400)C.log.shift();};
const fx=(target,text,cls,extra)=>{C.fx.push({target,text,cls,...(extra||{})});fxLog(target,text,cls);};
// 전투 기록: 화면에 뜨는 숫자(피해·막기·회복·상태)를 글로도 남김
function fxLog(target,text,cls){if(!C||!C.log||!text)return;const f=target==='hero'?C.hero:C.foes[+String(target).slice(1)];if(!f)return;const t=String(text).replace(/!$/,'');if(cls==='info'&&(C.log[C.log.length-1]||'').includes(t))return;
  log('   · '+f.name+' '+(cls==='dmg'?(t[0]==='-'?t.slice(1)+' 피해':t):cls==='block'?'막기 '+t:cls==='heal'?'체력 '+t:t)+(C.src&&cls==='dmg'?` (${C.src})`:''));}
const bySrc=(src,fn)=>{C.src=src;try{fn();}finally{C.src=null;}}; // 기록에 피해 원인(독·화상·반동·생명의구슬) 표시 // 화면 연출 큐: kind = hit·faint·hurt·blocked·block·heal·stance·plant·bloom·heat·lunge·debuff·fbuff
function drawN(n){for(let i=0;i<n;i++){if(!C.draw.length){if(!C.discard.length)break;C.draw=shuffle(C.discard);C.discard=[];}if(C.hand.length>=10)break;C.hand.push(C.draw.pop());}}
function startTurn(){C.turn++;log(`— ${C.turn}턴 —`);const h=C.hero;if(!(C.turn===1&&has('brightpowder'))&&!h.st.keepBlock)h.block=(h.stance==='shell'||h.st.keepHalf)?Math.floor(h.block/2):0; // 껍질 자세면 막기가 다음 턴까지 남는다
  C.energy=Math.max(0,C.maxEnergy+C.energyNext-C.tired);C.energyNext=0;C.tired=0;C.swE=false;C.gemUsed=false;for(const f of C.foes){f.turnDmg=0;if(f.hp>0){if(f.gim==='veil')f.veil=1;if(f.gim==='tailwind'&&!f.grounded)f.fly=2;}}C.played=0;C.kinds={};C.hbUsed=false;h.st.rageBlock=0;C.atkUsed=false;h.st.counter=0;C.blockedLast=C.blockedNow||0;C.blockedNow=0;h.ghost=false;h.st.reflectAll=0;
  if(has('waterorb')&&(h.st.rain||0)>0){h.block+=4;}
  if(h.st.ingrain)h.block+=h.st.ingrain;C.fsDraw=has('firestone')&&h.heat>=7?1:0;
  if(h.st.poison>0){bySrc('독',()=>hurtHero(h.st.poison,true));h.st.poison--;}
  drawN(5+(C.turn===1&&has('quickclaw')?2:0)-(has('choiceband')?1:0)+(C.pearl?1:0)+(h.st.chloro&&h.st.sun>0?h.st.chloro:0)+(C.fsDraw||0)+(C.turn===1&&C.qp?C.qp:0)+(has('choicescarf')?1:0)+(C.wpDraw||0));C.pearl=false;C.wpDraw=0;
  if(has('sparkcrown')&&C.hand.length<10)C.hand.push({id:'sparkt',up:false,temp:true});h.endure=false;
  C.hitLast=C.hitNow||0;C.hitNow=0;if(h.gimmick==='fury'){C.trophy=0;h.st.bide=0;if(h.tf){C.tfTurns=(C.tfTurns||0)+1;if(h.st.surgePower){C.energy+=h.st.surgePower;fx('hero','⚡+'+h.st.surgePower,'info');}}
    if(h.st.furyGuard){const b=Math.floor(h.fury*h.st.furyGuard/2);if(b){h.block+=b;fx('hero','+'+b,'block',{kind:'block'});}}
    if(h.st.intimidate)for(const f of alive())applySt(f,{weak:h.st.intimidate});}
  if(h.gimmick==='dream'){C.orb=0;const zz=alive().filter(f=>f.st.sleep>0).length;if(zz&&has('spooklamp'))drawN(1);if(zz&&has('moonlace')){h.block+=4;fx('hero','+4','block',{kind:'block'});}
    if(h.st.sleepGuard&&zz){const b=h.st.sleepGuard*zz;h.block+=b;fx('hero','+'+b,'block',{kind:'block'});}if(h.st.dreamland)for(const f of alive())addDoze(f,h.st.dreamland);}
  if(h.gimmick==='mimic'){C.mimDraw=0;C.mirA=0;if(has('mirrorpendant'))h.st.counter+=2;if(h.mim&&has('metalpowder')){h.block+=3;fx('hero','+3','block',{kind:'block'});}}
  if(h.st.autoSeed){for(let k=0;k<h.st.autoSeed;k++)plant(pick(['poison','life','thorn']));}checkOver();}
/* 피해 계산 */
/* 여러 번 때리는 기술: 공격↑(힘)만 매 타에 붙고, 카드 한 장에 붙는 보너스(비·물방울·구애머리띠·열기 등)는 첫 타에만 (슬더슬 규칙) */
let HIT_K=0;
function dmgToFoe(card,base,f){const h=C.hero;let n=base+h.st.atk+(h.st.tempAtk||0);
  if(!HIT_K){if(card.type==='물'&&has('mysticwater'))n+=2;if(card.type==='물'&&h.st.rain>0)n+=2;if(card.kind==='atk'&&has('splashplate')&&h.st.rain>0&&h.stance==='surge')n+=3;if(card.type==='불꽃'&&h.st.combo&&C.played>=2)n+=h.st.combo;if(card.kind==='atk'&&h.st.solarPower&&h.st.sun>0)n+=h.st.solarPower;if(card.kind==='atk'&&has('dragonscale')&&!C.atkUsed)n+=4;if(f.st&&f.st.burn>0&&has('magmarizer'))n+=2;if(card.kind==='atk'&&has('choiceband'))n+=3;if(card.kind==='atk'&&has('widelens')&&!C.atkUsed)n+=3;if(card.r==='S'&&has('silkscarf'))n+=3;if(card.kind==='atk'&&has('expertbelt')&&f.hp>=f.maxHp)n+=5;
  if(h.gimmick==='heat'&&card.type==='불꽃'){if(h.heat>=5)n+=3;}
  if(f.st&&f.st.weak>0&&has('intimcrest'))n+=3;}
  if(h.gimmick==='heat'&&card.type==='불꽃'&&h.hp<=h.maxHp*h.blazeAt)n*=1.5; // 맹화: 체력이 낮으면 불꽃 기술 ×1.5
  if(C.noStance){}else if(h.stance==='surge')n*=1.3;else if(h.stance==='shell')n*=0.75;
  if(h.gimmick==='fury')n*=h.tf?FURY.tf:h.evoForm?FURY.evo:FURY.karp; // 잉어킹 ×0.75 · 갸라도스(진화) ×1 · 격노 ×1.5
  if(has('lifeorb'))n*=1.3;if(h.st.weak>0)n*=0.75;if(f.st.vuln>0)n*=1.5;return Math.max(0,Math.floor(n));}
function dmgToHero(f,base){let n=Math.round(base*(f.dm||1))+f.st.atk;if(f.st.weak>0)n*=0.75;if(C.hero.st.vuln>0)n*=1.5;
  if(C.hero.stance==='shell')n*=0.7;else if(C.hero.stance==='surge')n*=1.25;n=Math.floor(n);if(C.hero.st.magmaArmor&&C.hero.heat>=8)n-=C.hero.st.magmaArmor;if(has('eviolite')&&C.hero.gimmick==='mimic')n-=2;return Math.max(0,n);}
function hurtFoe(f,n,type,pierce){const b=pierce?0:Math.min(f.block,n);f.block-=b;n-=b;const tgt='f'+C.foes.indexOf(f);f.hp-=n;f.turnDmg=(f.turnDmg||0)+Math.max(0,n);fx(tgt,n>0?'-'+n:'막음','dmg',{kind:'hit',n,type:type||'노말',eff:type?typeEff(type,f.type):1,blockedAll:n===0&&b>0});
  if(f.hp<=0){f.hp=0;fx(tgt,'','faint',{kind:'faint',dex:f.dex});log(`${f.name} 쓰러짐!`);onKO(f);if(f.stolen){C.run.coins+=f.stolen;log(`훔쳐 간 코인 ${f.stolen}개를 되찾았다!`);f.stolen=0;}
    for(const g of C.foes)if(g!==f&&g.hp>0&&g.gim==='grudge'){g.st.atk+=2;g.block+=Math.round(8*(g.dm||1));fx('f'+C.foes.indexOf(g),'💀원한↑','info');log(`${g.name}의 원한이 깊어졌다!`);}}
  else{const ph=f.tr.phase;if(ph&&!f.phase2&&f.hp<=f.maxHp*ph.at){f.phase2=true;f.pi=0;f.block+=Math.round((ph.block||0)*(f.dm||1));log(ph.text);fx('f'+C.foes.indexOf(f),'2단계!','info');nextIntent(f);}}
  return n;}
/* 공격 기술 한 번이 적 하나를 칠 때: 비행(피해 절반, 맞을 때마다 1 줄고 0이면 떨어져 한 턴 쉼) · 웅크리기(처음 맞으면 막기) · 분노(맞을 때마다 공격↑) · 독가시(때리면 나도 독) */
function hitFoe(c,base,f,pierce){const h=C.hero;let d=dmgToFoe(c,base,f)+(pierce&&has('dragonfang')?3:0);if(f.fly>0)d=Math.floor(d/2);
  if(f.gim==='moon')d=Math.floor(d*[1.5,1,0.5][f.moon]);if(f.gim==='armor'&&!pierce)d=Math.max(0,d-6);if(f.gim==='veil'&&f.veil>0&&d>0){d=Math.max(0,d-6);f.veil=0;fx('f'+C.foes.indexOf(f),'🦋장막 -6','info');}
  const zz=f.st.sleep>0&&c.kind==='atk';if(zz&&has('sleepmask'))d=Math.floor(d*1.5);
  const dealt=hurtFoe(f,d,c.type,pierce);
  if(zz&&f.hp>0){if(f.shadow){f.shadow=false;fx('f'+C.foes.indexOf(f),'👻 쿨쿨','info');}else wake(f);} // 잠든 적은 공격 기술에 맞으면 깸 (팬텀: 한 번은 버팀)
  if(f.gim==='chill'&&c.kind==='atk'){h.st.chill=(h.st.chill||0)+1;if(h.st.chill>=5){h.st.chill=0;C.energyNext-=2;fx('hero','❄️얼어붙음','info',{kind:'debuff'});log('얼어붙었다! 다음 턴 기력 -2');}}
  if(f.intent&&f.intent.reflect&&dealt>0&&f.hp>0){hurtHero(Math.floor(dealt/2));fx('f'+C.foes.indexOf(f),'🪞반사','info');}
  if(f.hp>0){if(f.tr.curl&&!f.curlUsed){f.curlUsed=true;f.block+=f.tr.curl;fx('f'+C.foes.indexOf(f),'웅크리기','info');log(`${f.name}이(가) 몸을 웅크렸다!`);}
    if(f.tr.rage){f.st.atk+=f.tr.rage;fx('f'+C.foes.indexOf(f),'분노↑','info');}
    if(f.fly>0){f.fly--;if(f.fly===0){f.grounded=true;f.intent={key:'_stun',name:'떨어져서 허둥지둥',intent:'stun'};log(`${f.name}이(가) 떨어졌다!`);fx('f'+C.foes.indexOf(f),'추락!','info');}}}
  if(f.tr.poisonSkin){h.st.poison+=f.tr.poisonSkin;}
  if(f.tr.thorns)hurtHero(f.tr.thorns);
  return dealt;}
function hurtHero(n,pierce){const h=C.hero;C.lastBlocked=0;if(!pierce){const b=Math.min(h.block,n);h.block-=b;n-=b;C.lastBlocked=b;C.blockedNow=(C.blockedNow||0)+b;}const was=h.hp;const full=n;h.hp-=n;if(h.endure&&h.hp<1)h.hp=1;fx('hero',n>0?'-'+n:'막음!','dmg',{kind:n>0?'hurt':'blocked',n});
  if(n>0&&h.hp>0&&has('weaknesspolicy')&&!C.wp){C.wp=true;C.energyNext+=2;C.wpDraw=2;log('약점보험: 다음 턴 기력 +2 · 카드 2장 더');}
  if(has('oranberry')&&!C.berry&&was>=h.maxHp/2&&h.hp>0&&h.hp<h.maxHp/2){C.berry=true;h.hp=Math.min(h.maxHp,h.hp+10);log('오랭열매를 먹었다! 체력 +10');}
  if(h.hp<=0&&has('focusband')&&!C.banded){C.banded=true;h.hp=1;log('기합의머리띠로 버텼다!');}
  if(n>0&&h.hp>0&&h.st.curseDoll){const f=randFoe();if(f)applySt(f,{curse:h.st.curseDoll});}
  if(h.gimmick==='fury'&&h.hp>0){if(n>0&&h.st.brink)addFury(h.st.brink);if(has('rattled')&&!C.rattled&&was>=h.maxHp/2&&h.hp<h.maxHp/2){C.rattled=true;addFury(5);}}
  return n;}
// 씨뿌리기는 쌓이지 않음(더 큰 값으로 덮어씀) — 쌓이면 회복이 끝없이 커짐(시뮬레이션에서 확인)
function applySt(t,st){for(const [k,v] of Object.entries(st)){if(k==='doze'&&t!==C.hero){addDoze(t,v);continue;}if(k==='nightmare'&&has('nmcharm')&&t!==C.hero){t.st.nightmare+=v+2;continue;}if(k==='curse'&&has('grudgetag')&&t!==C.hero){t.st.curse+=v+1;continue;}if(k==='poison'&&has('venomfang')&&t!==C.hero&&C.hero.gimmick==='dream'){t.st.poison+=v+1;continue;}if(k==='seed')t.st.seed=Math.max(t.st.seed||0,v);else t.st[k]=Math.max(0,(t.st[k]||0)+v);}}
function checkOver(){if(C.over)return;if(C.hero.hp<=0){C.over='lose';return;}if(!alive().length){C.over='win';}}
/* ---------- 캐릭터 기믹 ----------
   열기(파이리): 불꽃 기술을 쓸 때마다 +1(최대 10), 5 이상이면 불꽃 피해 +2, 턴 끝에 1 식음. 오버히트 등이 한꺼번에 소모
   자세(꼬부기): 껍질(받는 피해 ×0.7 · 주는 피해 ×0.75 · 막기 유지) ↔ 물살(주는 피해 ×1.3 · 받는 피해 ×1.25). 바꿀 때마다 전환 보너스
   정원(이상해씨): 화분 3칸에 씨앗을 심음. 내 턴 끝마다 씨앗 효과, 칸이 차 있는데 또 심으면 가장 오래된 씨앗이 개화 */
const SEED={poison:{icon:'☠️',name:'독씨앗',tick:'무작위 적 독 2',bloom:'모든 적 독 5'},life:{icon:'💚',name:'생명씨앗',tick:'막기 1',bloom:'체력 1 회복 · 막기 4'},thorn:{icon:'🌵',name:'가시씨앗',tick:'무작위 적 피해 4',bloom:'무작위 적 피해 10'}};
const randFoe=()=>{const a=alive();return a.length?a[ri(a.length)]:null;};
const hasSt=f=>f&&['weak','vuln','poison','sleep','seed','burn','doze','nightmare','curse'].some(k=>f.st[k]>0);
function seedTick(s,bloom){if(bloom&&has('sunflower')&&C.hero.st.sun>0&&!C.sunTwice){C.sunTwice=true;seedTick(s,true);C.sunTwice=false;}const h=C.hero,mul=bloom?1:1+(has('miracleseed')?1:0)*0;const bonus=(has('miracleseed')?1:0)+(h.st.sun>0&&h.gimmick==='garden'&&s!=='life'?1:0)+(s==='poison'&&has('blacksludge')?2:0);if(bloom&&has('grassyseed'))h.block+=4;
  if(s==='poison'){if(bloom)alive().forEach(f=>f.st.poison+=5+bonus);else{const f=randFoe();if(f)f.st.poison+=(2+bonus)*(h.st.powderHell&&hasSt(f)?2:1);}}
  else if(s==='life'){const n=(bloom?1:0)+bonus;if(n){h.hp=Math.min(h.maxHp,h.hp+n);fx('hero','+'+n,'heal',{kind:'heal'});}h.block+=bloom?4:1;}
  else if(s==='thorn'){const f=randFoe();if(f)hurtFoe(f,((bloom?10:4)+bonus)*(h.st.powderHell&&hasSt(f)?2:1));}}
/* 화면용 미리보기: 씨앗 하나가 매 턴(또는 개화 때) 내는 값, 이번 적 차례에 받을 피해 */
function seedVal(s,bloom){const h=C.hero,bonus=(has('miracleseed')?1:0)+(h.st.sun>0&&h.gimmick==='garden'&&s!=='life'?1:0)+(s==='poison'&&has('blacksludge')?2:0);
  if(s==='poison')return {n:(bloom?5:2)+bonus,all:!!bloom};if(s==='life')return {hp:(bloom?1:0)+bonus,block:bloom?4:1};return {n:(bloom?10:4)+bonus};}
function incoming(){if(!C||C.over)return null;const h=C.hero;let atk=0,hits=0;for(const f of alive()){const m=f.intent;if(m&&m.dmg&&!(f.st.sleep>0)){atk+=dmgToHero(f,m.dmg)*(m.hits||1);hits++;}}
  let blk=h.block;for(const sd of h.seeds)if(sd==='life')blk+=seedVal('life',false).block;const after=Math.max(0,atk-blk)+(h.st.burn>0?4:0);return {atk,after,hits,blk};}
function plant(s){const h=C.hero;if(h.seeds.length>=h.slots){const old=h.seeds.shift();log(`${SEED[old].name}이(가) 개화했다!`);fx('hero','🌸 개화!','heal',{kind:'bloom',s:old});seedTick(old,true);}h.seeds.push(s);fx('hero',SEED[s].icon,'info',{kind:'plant',s,slot:h.seeds.length-1});}
function bloomAll(){const h=C.hero,list=h.seeds.splice(0);if(list.length)fx('hero','🌸 개화!','heal',{kind:'bloom',n:list.length});for(const s of list){seedTick(s,true);}if(list.length)log(`씨앗 ${list.length}개가 한꺼번에 개화했다!`);}
function setStance(st){const h=C.hero;if(h.stance===st)return;if(h.stance==='shell'&&!h.st.keepBlock)h.block=Math.floor(h.block/2);h.stance=st;fx('hero',st==='shell'?'🐢 껍질!':st==='surge'?'🌊 물살!':'','info',{kind:'stance',s:st});log(st==='shell'?'껍질 자세!':st==='surge'?'물살 자세!':'자세를 풀었다');
  if(h.st.switchBlock)h.block+=h.st.switchBlock;if(has('shellarmor'))drawN(1);if(h.st.switchEnergy&&!C.swE){C.swE=true;C.energy+=h.st.switchEnergy;fx('hero','⚡+'+h.st.switchEnergy,'info');}if(h.st.switchDmg){const f=randFoe();if(f)hurtFoe(f,h.st.switchDmg);}if(has('conch')){const f=randFoe();if(f)bySrc('소라나팔',()=>hurtFoe(f,4));}}
/* 격분(잉어킹): 적에게 맞을 때마다 +2(막아도), 가득 차면 이번 전투 동안 격노(그림은 그대로, 붉게 물듦 · 공격 ×1.5).
   격노 중에는 맞아도 안 차고 내 턴 끝마다 4씩 줄어 0이면 가라앉음. 1막 보스 뒤 갸라도스로 진화하면 격노 전 ×1, 2막 보스 뒤 격분 8에 격노 */
const FURY={hit:2,karp:0.75,tf:1.5,evo:1,drain:4,max:10,max2:8}; // 수치 조정: tools/test/rogue.sim.js (FURY='{...}'로 바꿔 보기)
function addFury(n){const h=C.hero;if(h.gimmick!=='fury'||!(n>0))return;h.fury=Math.min(h.furyMax,(h.fury||0)+n);fx('hero','💢+'+n,'info',{kind:'fury'});if(!h.tf&&h.fury>=h.furyMax)transform();}
function transform(){const h=C.hero;h.tf=true;h.fury=h.furyMax;
  if(C.tfTurn==null)C.tfTurn=C.inFoe?C.turn+1:C.turn;if(!C.inFoe)C.tfTurns=(C.tfTurns||0)+1;C.tfN=(C.tfN||0)+1;fx('hero','격노!','info',{kind:'rage'});log(`${h.name}이(가) 격노했다!`);
  if(has('dragonwhisker'))h.block+=12;if(has('swiftswim'))drawN(2);if(has('megaring')){if(C.inFoe)C.energyNext+=1;else C.energy+=1;drawN(1);}
  if(has('lakerage'))for(const f of alive()){hurtFoe(f,12);if(f.hp>0)applySt(f,{weak:1});}}
function revert(){const h=C.hero;h.tf=false;h.fury=0;fx('hero','가라앉았다','info',{kind:'calm'});log(`${h.name}의 격노가 가라앉았다.`);}
/* 졸음·잠(팬텀): 졸음이 기준에 닿으면 잠듦. 잠들 때마다 기준이 오름. 잠든 적은 행동을 건너뛰고, 공격 기술에 맞으면 깸.
   진화: 고우스트는 기준 -1 · 팬텀은 잠든 적이 처음 맞는 공격 한 번은 버팀 */
const DREAM={base:{weak:3,strong:3,elite:5,boss:7},inc:4,incBoss:8,sleep:{weak:2,strong:2,elite:2,boss:2},evo1:1}; // 수치 조정: rogue.sim.js (DREAM='{...}')
function dozeMax(f){if(f.dozeMax==null)f.dozeMax=(DREAM.base[f.kind]||4)-((C.run.evo||0)>=1&&C.hero.gimmick==='dream'?DREAM.evo1:0);return f.dozeMax;}
function addDoze(f,n){if(!f||f.hp<=0||f.fled||!(n>0))return;const mx=dozeMax(f);if(f.st.sleep>0){f.st.doze=Math.min(mx-1,f.st.doze+n);return;}
  f.st.doze+=n;fx('f'+C.foes.indexOf(f),'😪+'+n,'info',{kind:'debuff'});if(f.st.doze>=mx)fallAsleep(f);}
function fallAsleep(f,n){const h=C.hero;const k=n||(DREAM.sleep[f.kind]||2)+(h.st.deepSleep||0);f.st.sleep+=k;f.st.doze=0;f.dozeMax=dozeMax(f)+(f.kind==='boss'&&DREAM.incBoss?DREAM.incBoss:DREAM.inc);C.sleeps=(C.sleeps||0)+1;if(h.st.badDreams)applySt(f,{nightmare:h.st.badDreams});
  f.shadow=h.gimmick==='dream'&&(C.run.evo||0)>=2;fx('f'+C.foes.indexOf(f),'💤 잠들었다','info',{kind:'sleep'});log(`${f.name}이(가) 잠들었다!`);
  if(has('dreamshard'))drawN(1);if(has('darkorb')&&!C.orb){C.orb=1;C.energy+=1;fx('hero','⚡+1','info');}if(has('gengarite'))for(const g of alive()){hurtFoe(g,6);}}
function wake(f){if(!(f.st.sleep>0))return;f.st.sleep=0;f.shadow=false;fx('f'+C.foes.indexOf(f),'깼다!','info',{kind:'wake'});log(`${f.name}이(가) 잠에서 깼다!`);}
/* 흉내(메타몽): 「변신」으로 적 하나를 고르면 모습이 바뀌고, 흉내 카드가 그 적의 기술이 됨(카드마다 차례로 하나씩).
   기술 수치는 적의 기본값 × 막 배율(적의 만남 배율은 빼고). 비용은 세기에 따라 0~3 */
const MIM={evo:[1.1,1.1,1.1],boss:0.85};
function mimMoves(id){const d=RG_FOES[id];return Object.keys(d.moves).filter(k=>!d.moves[k].summon&&mimFx(d.moves[k],1,0).fx.length);}
// 칭호 뺀 이름: '숲의 주인 버터플' → '버터플', '텅구리 무리' → '텅구리'
function monName(d){const w=d.name.split(' ');return w.length<2?d.name:w[w.length-1]==='무리'?w[0]:w[w.length-1];}
function mimSlot(raw){const L=C.hero.mimMoves||[];return L.length?{foe:C.hero.mim,key:L[(raw.slot||0)%L.length]}:null;}
function mimFx(m,mul,plus){const am=(RG_ACT_MUL[CUR_ACT]||RG_ACT_MUL[1]).dmg,r=x=>Math.max(1,Math.round(x*am));const fx=[];let val=0;
  if(m.dmg){const b=r(m.dmg);fx.push({k:'dmg',n:Math.round(b*mul)+plus,hits:m.hits||1});val+=b*(m.hits||1);}
  const bl=m.block||m.allyBlock;if(bl){const b=r(bl);fx.push({k:'block',n:Math.round(b*mul)+plus});val+=b*0.8;}
  if(m.st){const st={};for(const [k,v] of Object.entries(m.st)){if(['weak','vuln','poison','burn'].includes(k))st[k]=(st[k]||0)+v;else if(k==='frail')st.weak=(st.weak||0)+v;}if(Object.keys(st).length){fx.push({k:'foe',...st});val+=(st.weak||0)*2.5+(st.vuln||0)*3+(st.poison||0)*0.8+(st.burn||0)*2.5;}}
  if(m.selfst){const a=Math.min(2,m.selfst.atk||0),d=Math.min(2,m.selfst.def||0);if(a>0||d>0){const s={k:'self'};if(a>0)s.atk=a;if(d>0)s.def=d;fx.push(s);val+=a*6+d*5;}}
  if(m.drain&&m.dmg){fx.push({k:'lifesteal'});val+=2;}
  if(m.intent==='charge'){fx.push({k:'energyNext',n:1});val+=4;}
  if(m.steal){fx.push({k:'coins',n:Math.min(10,m.steal)});val+=2;}
  return {fx,val};}
function mimCard(foeId,key,o,mul,plus){const d=RG_FOES[foeId],m=d&&d.moves[key];if(!m)return null;const {fx,val}=mimFx(m,mul,plus);if(!fx.length)return null;
  const cost=val<=4?0:val<=11?1:val<=20?2:3,self=!m.dmg&&!m.st,kind=m.dmg?'atk':(m.block||m.allyBlock)&&!m.st?'def':'skill';
  return {...o,name:m.name,type:d.type,cost:Math.max(0,cost-(o.mimDisc||0)),kind,target:self?'self':'foe',fx:[...fx,...(o.mimX||[]).map(e=>({...e}))],mimOn:monName(d),mimDex:d.dex,tf:null,text:null};}
// 스케치로 덱에 남긴 기술: 카드 id 'sk_<적>_<기술>' — 처음 찾을 때 만들어 둠
RG_CARD_MAKE.fn=(t,k)=>{const m=/^sk_([a-z0-9]+)_([a-zA-Z0-9]+)$/.exec(k);if(!m||!RG_FOES[m[1]]||!RG_FOES[m[1]].moves[m[2]])return undefined;const mv=RG_FOES[m[1]].moves[m[2]];
  return t[k]={id:k,name:mv.name,type:RG_FOES[m[1]].type,cost:1,kind:'skill',r:'U',target:'foe',fx:[],mimic:true,sketch:true,mv:{foe:m[1],key:m[2]},up:{}};};
function mimicFoe(f){const h=C.hero;if(!f||f.hp<=0)return;if(h.baseDex==null){h.baseDex=h.dex;h.baseName=h.name;}const from=h.dex;h.mim=f.id;h.mimBoss=f.kind==='boss';h.mimMoves=mimMoves(f.id);h.dex=f.dex;h.mimName=monName(RG_FOES[f.id]);C.tfCount=(C.tfCount||0)+1;
  let i=0;for(const pile of [C.hand,C.draw,C.discard,C.exhaust])for(const r of pile)if(RG_CARD[r.id]&&RG_CARD[r.id].mimic&&!r.mv&&!RG_CARD[r.id].mv)r.slot=i++;
  fx('hero','변신!','info',{kind:'transform',dex:f.dex,from});log(`${h.name}이(가) ${h.mimName}(으)로 변신했다!`);
  if(h.st.tfJoy){h.block+=h.st.tfJoy;fx('hero','+'+h.st.tfJoy,'block',{kind:'block'});drawN(1);}if(has('transformgem')&&!C.gemUsed){C.gemUsed=true;C.energy+=1;fx('hero','⚡+1','info');}if(has('copycard'))drawMimic(1);if(has('dittoflag'))applySt(f,{weak:1});if(h.st.copyBuff){const n=Math.max(1,f.st.atk||0);h.st.atk+=n;fx('hero','공격↑'+n,'info');}}
function drawMimic(n){for(let k=0;k<n&&C.hand.length<10;k++){let j=C.draw.findIndex(r=>RG_CARD[r.id]&&RG_CARD[r.id].mimic&&!r.mv);let from=C.draw;if(j<0){j=C.discard.findIndex(r=>RG_CARD[r.id]&&RG_CARD[r.id].mimic&&!r.mv);from=C.discard;}if(j<0)break;C.hand.push(from.splice(j,1)[0]);}}
/* 쓰러뜨릴 때: 자기과신 · 왕의징표석 · 승리의 깃발 */
function onKO(f){const h=C.hero;if(h.mim&&has('imposterring'))drawN(1);if(f.st.curse>0&&has('reapercloth')){h.hp=Math.min(h.maxHp,h.hp+5);fx('hero','+5','heal',{kind:'heal'});}if(h.st.moxie){h.st.atk+=h.st.moxie;fx('hero','😤공격↑','info');}if(has('kingsrock'))drawN(2);if(has('victoryflag')){addFury(5);drawN(1);}}
/* 버리기(파도타기): 손에서 무작위로 버림 · 버린 수는 전투 내내 셈 */
function discardRand(n){for(let k=0;k<n&&C.hand.length;k++){const raw=C.hand.splice(ri(C.hand.length),1)[0];C.discard.push(raw);C.discarded=(C.discarded||0)+1;
  if(C.hero.st.ripple){C.hero.block+=C.hero.st.ripple;fx('hero','+'+C.hero.st.ripple,'block',{kind:'block'});}}}
/* 여러 번 때리기(덩굴): 덩굴 뻗기는 한 번마다 +, 넝쿨 장갑은 한 번 더, 가시덩굴은 때릴 때마다 독 */
function multiHits(c,base,hits,targets){const h=C.hero;let dealt=0;const multi=hits>1;const b=base+(multi?h.st.multiHit||0:0);
  for(let k=0;k<hits;k++){HIT_K=k;for(const f of targets.filter(x=>x.hp>0)){dealt+=hitFoe(c,b,f);}}HIT_K=0;
  if(has('shellbell')&&dealt>0)h.hp=Math.min(h.maxHp,h.hp+1);
  if(multi){if(has('vineglove')){h.block+=2;fx('hero','+2','block',{kind:'block'});}if(has('thornyvine'))for(const f of targets.filter(x=>x.hp>0))f.st.poison+=3;}return dealt;}
/* 소멸: 낙엽 갑옷(막기) · 부엽토(씨앗) */
function exhaustCard(raw){C.exhaust.push(raw);const h=C.hero;if(h.st.leafArmor){h.block+=h.st.leafArmor;fx('hero','+'+h.st.leafArmor,'block',{kind:'block'});}if(has('humus')&&h.gimmick==='garden')plant(pick(['poison','life','thorn']));}
/* 카드 내기 */
function canPlay(i){const c=cardOf(C.hand[i]);return !C.over&&!c.unplayable&&!c.noRep&&c.cost<=C.energy;}
function needsTarget(i){const c=cardOf(C.hand[i]);return c.target==='foe'&&alive().length>1;}
function playCard(i,ti){if(!canPlay(i))return false;const raw=C.hand[i],c=cardOf(raw),h=C.hero;
  const tgt=c.target==='foe'?(C.foes[ti]&&C.foes[ti].hp>0?C.foes[ti]:alive()[0]):null;
  C.energy-=c.cost;C.hand.splice(i,1);log(`${h.name}의 ${c.name}!`);let dealt=0;const alive0=alive(),killed=()=>alive0.filter(f=>f.hp<=0).length;
  const spl=!!RG_CARD[raw.id].splash;if(spl){C.splashes=(C.splashes||0)+1;if(h.st.karpPride){const f=randFoe();if(f)hurtFoe(f,h.st.karpPride);}if(has('splashtrophy')&&(C.trophy||0)<2){C.trophy=(C.trophy||0)+1;drawN(1);}}
  for(const e of c.fx){const targets=c.target==='all'?alive():tgt?[tgt]:[];
    switch(e.k){
      case 'dmg':dealt+=multiHits(c,e.n,e.hits||1,targets);
        if(h.st.blaze&&c.type==='불꽃')h.st.atk+=1;break;
      case 'block':{let b=Math.floor((e.n+h.st.def+(spl&&has('goldscale')?3:0)+(c.r==='S'&&has('silkscarf')?3:0))*(h.st.frail>0?0.75:1)*(spl&&h.st.legendKarp?2:1));if(c.kind==='def'&&has('hardback')&&!C.hbUsed){C.hbUsed=true;b+=4;}h.block+=b;fx('hero','+'+b,'block',{kind:'block'});break;}
      case 'draw':drawN(e.n);break;
      case 'heal':h.hp=Math.min(h.maxHp,h.hp+e.n);fx('hero','+'+e.n,'heal',{kind:'heal'});break;
      case 'foe':for(const f of targets){const st=Object.fromEntries(Object.entries(e).filter(([k])=>k!=='k'));if(st.burn&&has('charcoal'))st.burn+=1;if(st.poison&&has('poisonbarb'))st.poison+=1;applySt(f,st);}if(has('powderpouch')&&targets.length){h.block+=2;}break;
      case 'self':for(const [k,v] of Object.entries(e))if(k!=='k')h.st[k]=(h.st[k]||0)+v;if(h.st.rain>8)h.st.rain=8;if(h.st.sun>8)h.st.sun=8;break; // 공격↑·방어↑는 음수도 가능(오버히트·껍질깨기)
      case 'blockToDmg':C.noStance=true;for(const f of targets)dealt+=hitFoe(c,h.block,f);C.noStance=false;break;
      case 'poisonX':for(const f of targets)f.st.poison*=e.n;break;
      case 'lifesteal':{const n=Math.ceil(dealt/3);h.hp=Math.min(h.maxHp,h.hp+n);break;} // 준 피해의 ⅓ 회복 (회복이 판 전체를 지배하지 않게)
      case 'recoil':bySrc('반동',()=>hurtHero(e.n,true));break;
      case 'tired':C.tired+=2;break;
      case 'energyNext':C.energyNext+=e.n;break;
      case 'cleanse':h.st.weak=0;h.st.vuln=0;h.st.poison=0;h.st.burn=0;break;
      case 'heat':h.heat=Math.min(h.heatMax||10,h.heat+e.n);fx('hero','','info',{kind:'heat'});break;
      case 'heatBlast':fx('hero','🔥 오버히트!','info',{kind:'blast'});for(const f of targets)dealt+=hitFoe(c,e.n+h.heat*e.per,f);h.heat=0;break;
      case 'dmgBurn':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+(f.st.burn>0?e.bonus:0),f);break;
      case 'burnX':for(const f of targets)f.st.burn*=e.n;break;
      case 'stance':setStance(e.s);break;
      case 'dmgStance':for(const f of targets.filter(x=>x.hp>0))for(let k=0;k<(h.stance==='surge'?2:1);k++)dealt+=hitFoe(c,e.n,f);if(h.stance==='shell')h.block+=e.shellBlock+h.st.def;break;
      case 'plant':plant(e.s);break;
      case 'bloom':bloomAll();break;
      case 'slots':h.slots+=e.n;break;
      case 'dmgPerSeed':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n*h.seeds.length,f);break;
      case 'blazeUp':h.blazeAt=0.5;break;
      case 'endure':h.endure=true;break;
      case 'dmgToBlock':for(const f of targets.filter(x=>x.hp>0)){const d=hitFoe(c,e.n,f);dealt+=d;h.block+=d*(h.stance==='shell'?2:1);}break;
      case 'heatEnergy':if(h.heat>=e.min){C.energy+=e.n;fx('hero','⚡+'+e.n,'info');}break;
      case 'blockPerHeat':{const b=h.heat*e.n+h.st.def;h.block+=b;fx('hero','+'+b,'block',{kind:'block'});break;}
      case 'dmgHp':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+Math.floor(e.max*h.hp/h.maxHp),f);break;
      case 'stanceSwap':setStance(h.stance==='surge'?'shell':'surge');break;
      case 'dmgLow':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,f.hp<=f.maxHp/2?e.n*2:e.n,f);break;
      case 'hitsPerSeed':dealt+=multiHits(c,e.n,h.seeds.length+1+(e.plus||0),targets);break;
      case 'hitsSlots':dealt+=multiHits(c,e.n,h.slots,targets);break;
      case 'dmgPerPlayed':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+e.per*C.played,f);break;
      case 'comboBonus':if(C.played>=e.min){C.energy+=e.energy||0;drawN(e.draw||0);fx('hero','⚡','info');}break;
      case 'dmgHeat':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+h.heat*e.per,f);break;
      case 'pierce':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n,f,true);break;
      case 'dmgIfAtk':dealt+=multiHits(c,e.n,h.st.atk>0?2:1,targets);break;
      case 'rampage':{const r=C.rampage||(C.rampage={});for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+(r[c.id]||0)*e.inc,f);r[c.id]=(r[c.id]||0)+1;break;}
      case 'blockIfShell':if(h.stance==='shell'){h.block+=e.n;fx('hero','+'+e.n,'block',{kind:'block'});}break;
      case 'blockToDmgAll':{const b=h.block;C.noStance=true;for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,b,f);C.noStance=false;h.block=0;break;}
      case 'dmgBlocked':C.noStance=true;for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+(C.blockedLast||0),f);C.noStance=false;break;
      case 'blockRain':{const b=(h.st.rain||0)*e.per;if(b){h.block+=b;fx('hero','+'+b,'block',{kind:'block'});}break;}
      case 'dmgRain':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+(h.st.rain||0)*e.per,f);break;
      case 'rainX':h.st.rain=Math.min(8,(h.st.rain||0)*e.n);break;
      case 'discardRand':discardRand(e.n);break;
      case 'dmgPerDiscard':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+(C.discarded||0)*e.per,f);break;
      case 'dmgStorm':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+(h.st.rain||0),f);break;
      case 'dmgPerStatus':for(const f of targets.filter(x=>x.hp>0)){const k=['weak','vuln','poison','sleep','seed','burn','doze','nightmare','curse'].filter(x=>f.st[x]>0).length;dealt+=hitFoe(c,e.n+k*e.per,f);}break;
      case 'dmgIfPoison':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,f.st.poison>0?e.n*2:e.n,f);break;
      case 'growth':{const m=h.st.sun>0?2:1;h.st.atk+=(e.atk||0)*m;h.st.def+=(e.def||0)*m;break;}
      case 'healSun':{const n=e.n*(h.st.sun>0?2:1);h.hp=Math.min(h.maxHp,h.hp+n);fx('hero','+'+n,'heal',{kind:'heal'});break;}
      case 'dmgPerAtk':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+e.per*((C.kinds||{}).atk||0),f);break;
      case 'dmgIfDef':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,(C.kinds||{}).def?e.n*2:e.n,f);break;
      case 'hitsSkillHand':{const k=C.hand.filter(x=>cardOf(x).kind==='skill').length;if(k)dealt+=multiHits(c,e.n,k,targets);break;}
      case 'fury':addFury(e.n*(spl&&h.st.legendKarp?2:1));break;
      case 'dmgLost':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+Math.floor((h.maxHp-h.hp)/e.per),f);break;
      case 'dmgLostHalf':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+Math.floor((h.maxHp-h.hp)/3),f);break;
      case 'dmgHalfHp':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,h.hp<=h.maxHp/2?e.low:e.n,f);break;
      case 'dmgIfHit':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,C.hitLast>0?e.n*2:e.n,f);break;
      case 'dmgHitCount':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+e.per*(C.hitTotal||0),f);break;
      case 'dmgFuryPer':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+Math.floor((h.fury||0)/e.per),f);break;
      case 'furyBlast':{const b=e.per*(h.fury||0);for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,b,f);h.fury=0;break;}
      case 'hpLoss':hurtHero(e.n,true);break;
      case 'transformNow':if(h.gimmick==='fury'){if(h.tf)h.fury=h.furyMax;else addFury(h.furyMax);}break;
      case 'killEnergy':if(killed()){C.energy+=e.n;fx('hero','⚡+'+e.n,'info');}break;
      case 'killFury':if(killed())addFury(e.n);break;
      case 'killBlock':{const k=killed();if(k){h.block+=e.n*k;fx('hero','+'+e.n*k,'block',{kind:'block'});}break;}
      case 'killMaxHp':if(killed()){C.run.maxHp+=e.n;h.maxHp+=e.n;h.hp+=e.n;fx('hero','최대 체력 +'+e.n,'heal',{kind:'heal'});log(`최대 체력 +${e.n}!`);}break;
      case 'dmgSplash':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+e.per*(C.splashes||0),f);break;
      case 'hitsSplashDeck':{const k=C.run.deck.filter(x=>RG_CARD[x.id]&&RG_CARD[x.id].splash).length;if(k)dealt+=multiHits(c,e.n,k,targets);break;}
      case 'fetchSplash':{const j=C.discard.findIndex(x=>RG_CARD[x.id]&&RG_CARD[x.id].splash);if(j>=0&&C.hand.length<10)C.hand.push(C.discard.splice(j,1)[0]);break;}
      case 'dmgIfWeak':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,f.st.weak>0?e.n*2:e.n,f);break;
      case 'dmgPerWeak':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+e.per*(f.st.weak||0),f);break;
      case 'furyPerWeak':addFury(e.n*alive().filter(f=>f.st.weak>0).length);break;
      case 'taunt':for(const f of targets.filter(x=>x.hp>0&&x.intent&&x.intent.intent!=='stun')){const mv=Object.entries(RG_FOES[f.id].moves).filter(([,m])=>m.dmg).sort((a,b)=>b[1].dmg*(b[1].hits||1)-a[1].dmg*(a[1].hits||1))[0];
        if(mv){f.intent={key:mv[0],...mv[1]};fx('f'+C.foes.indexOf(f),'😠도발!','info');}}break;
      // 팬텀
      case 'dmgSleep':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,f.st.sleep>0?Math.floor(e.n*(e.mul||2)):e.n,f);break;
      case 'nightmareX':for(const f of targets)f.st.nightmare*=e.n;break;
      case 'blockIfSleep':if(alive().some(f=>f.st.sleep>0)){h.block+=e.n;fx('hero','+'+e.n,'block',{kind:'block'});}break;
      case 'dmgIfFoeAtk':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,f.intent&&f.intent.dmg&&!(f.st.sleep>0)?e.hi:e.n,f);break;
      case 'ghost':h.ghost=true;fx('hero','👻','info');break;
      case 'sleepNow':for(const f of targets.filter(x=>x.hp>0&&!(x.st.sleep>0)))fallAsleep(f);break;
      // 메타몽
      case 'mimic':if(tgt)mimicFoe(tgt);else if(alive()[0])mimicFoe(alive()[0]);break;
      case 'drawMimic':drawMimic(e.n);break;
      case 'copyIntent':{const f=tgt||alive()[0];const m=f&&f.intent;if(m&&RG_FOES[f.id].moves[m.key]&&mimFx(m,1,0).fx.length&&C.hand.length<10){C.hand.push({id:'mimtemp',mv:{foe:f.id,key:m.key},temp:true});const j=C.hand.length-1,save=C.energy;C.energy=99;playCard(j,C.foes.indexOf(f));C.energy=save;}break;}
      case 'repeatMimic':if(C.lastMim&&C.hand.length<10){const r={...C.lastMim,temp:true};C.hand.push(r);const j=C.hand.length-1,save=C.energy;C.energy=99;playCard(j,ti);C.energy=save;}break;
      case 'cloneMimic':{const L=C.hand.filter(r=>cardOf(r).mimic&&!r.temp);if(L.length&&C.hand.length<10)C.hand.push({...pick(L),temp:true});break;}
      case 'addMimic':for(let k=0;k<e.n&&C.hand.length<10;k++)C.hand.push({id:'mimicmove',up:false,temp:true,slot:ri(8)});break;
      case 'dmgTf':for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+e.per*(C.tfCount||0),f);break;
      case 'blockIfTf':{const b=e.n+(C.tfCount?e.bonus:0)+h.st.def;h.block+=b;fx('hero','+'+b,'block',{kind:'block'});break;}
      case 'coins':C.run.coins+=e.n;fx('hero','🪙+'+e.n,'info');break;
      case 'copyAtk':if(tgt){const n=Math.max(e.min||0,tgt.st.atk||0);h.st.atk+=n;fx('hero','공격↑'+n,'info');}break;
      case 'stealBlock':if(tgt&&tgt.block>0){h.block+=tgt.block;fx('hero','+'+tgt.block,'block',{kind:'block'});tgt.block=0;}break;
      case 'stealAtk':for(const f of targets)if(f.st.atk>0){h.st.atk+=f.st.atk;fx('hero','공격↑'+f.st.atk,'info');f.st.atk=0;}break;
      case 'dmgIntent':for(const f of targets.filter(x=>x.hp>0)){const m=f.intent;const b=m&&m.dmg?dmgToHero(f,m.dmg)*(m.hits||1):e.n;dealt+=hitFoe(c,b,f);}break;
      case 'reflectAll':h.st.reflectAll=1;fx('hero','🪞','info');break;
      case 'sketch':{const f=tgt||alive()[0];const m=f&&f.intent;if(m&&RG_FOES[f.id].moves[m.key]&&mimFx(m,1,0).fx.length){const id='sk_'+f.id+'_'+m.key;C.run.deck.push({id,up:false});C.discard.push({id,up:false});fx('hero','🖌️ '+m.name,'info');log(`${m.name}을(를) 스케치했다!`);if(has('sketchpad'))drawN(2);}break;}
      case 'dmgPerSketch':{const k=C.run.deck.filter(x=>/^sk_/.test(x.id)).length;for(const f of targets.filter(x=>x.hp>0))dealt+=hitFoe(c,e.n+e.per*k,f);break;}
      case 'blockPerSketch':{const k=C.run.deck.filter(x=>/^sk_/.test(x.id)).length,b=e.n+e.per*k+h.st.def;h.block+=b;fx('hero','+'+b,'block',{kind:'block'});break;}
      case 'fetchSketch':for(let k=0;k<(e.n||1)&&C.hand.length<10;k++){let j=C.draw.findIndex(r=>/^sk_/.test(r.id)),from=C.draw;if(j<0){j=C.discard.findIndex(r=>/^sk_/.test(r.id));from=C.discard;}if(j<0)break;C.hand.push(from.splice(j,1)[0]);}break;
      case 'drawPerSketch':drawN(Math.min(e.max||4,C.run.deck.filter(x=>/^sk_/.test(x.id)).length));break;
      case 'metronome':{const s0=RG_STARTERS.find(x=>x.id===C.run.starter);const pool=[...new Set([...learnOf(s0),...RG_NORMAL])].filter(id=>id!=='metronome'&&['U','R'].includes(RG_CARD[id].r));const id=pick(pool);
        if(C.hand.length<10){C.hand.push({id,up:false,free:true});const j=C.hand.length-1;const save=C.energy;C.energy=99;log(`손가락흔들기 → ${RG_CARD[id].name}!`);playCard(j,ti);C.energy=save;}break;}
    }}
  if(c.mimOn){if(raw.id!=='mimtemp')C.lastMim={...raw,temp:false};if(h.st.mimicFlow&&(C.mimDraw||0)<2){C.mimDraw=(C.mimDraw||0)+1;drawN(h.st.mimicFlow);}}
  C.played=(C.played||0)+1;{const K=C.kinds||(C.kinds={});K[c.kind]=(K[c.kind]||0)+1;
    if(c.kind==='atk'&&h.st.rageBlock){h.block+=h.st.rageBlock;fx('hero','+'+h.st.rageBlock,'block',{kind:'block'});}
    if(c.kind==='def'&&h.st.guardAtk)h.st.tempAtk=(h.st.tempAtk||0)+h.st.guardAtk;
    if(c.kind==='power'&&has('flameemblem')){h.heat=Math.min(h.heatMax||10,h.heat+2);fx('hero','','info',{kind:'heat'});}
    if(c.kind==='power'&&has('studynote'))drawN(1);
    for(const f of alive()){if(f.gim==='static'&&C.played===6){C.energyNext-=1;fx('hero','⚡마비','info',{kind:'debuff'});log('정전기! 다음 턴 기력 -1');}if(f.gim==='enrage'&&c.kind!=='atk'){f.st.atk+=1;fx('f'+C.foes.indexOf(f),'😡역린↑','info');}}
    if(c.kind==='atk'&&K.atk===3&&has('triplecharm')){h.block+=4;fx('hero','+4','block',{kind:'block'});}}
  if(c.kind==='atk'){C.atkUsed=true;if(has('razorclaw')){C.run.claw=(C.run.claw||0)+1;if(C.run.claw%10===0){C.energy+=1;fx('hero','⚡+1','info');log('예리한손톱: 기력 +1');}}}if(has('phoenixfeather')&&C.played===5){C.energy+=1;fx('hero','⚡+1','info');}
  if(c.type==='불꽃'&&has('magmaheart')&&h.heat>=(h.heatMax||10)){const f=randFoe();if(f)hurtFoe(f,5);}
  if(c.kind==='atk'&&has('lifeorb'))bySrc('생명의구슬',()=>hurtHero(1,true));if(c.kind==='atk'&&h.stance==='surge'&&has('wavebell'))h.block+=3;
  if(h.gimmick==='heat'&&c.type==='불꽃'&&!c.fx.some(e=>e.k==='heatBlast'))h.heat=Math.min(h.heatMax||10,h.heat+1+(h.st.sun?1:0));fx('hero','','info',{kind:'heat'});
  if(c.kind==='power'||c.exhaust||c.kind==='status'||raw.temp)exhaustCard(raw);else C.discard.push(raw);
  checkOver();return true;}
/* 턴 끝: 내 턴 끝 효과 → 적 행동 → 지속 시간 감소 → 새 턴 */
function endTurn(){if(C.over)return;log('— 상대 차례 —');const h=C.hero;C.pearl=has('pearl')&&h.stance==='shell';
  // 방해 카드: 손에 남은 독침은 턴 끝에 피해, 혼란·졸음(덧없음)은 그대로 사라짐
  {const hw=alive().find(f=>f.gim==='heatwave');if(hw&&C.hand.length){log(`열풍! 손에 남은 카드 ${C.hand.length}장`);hurtHero(3*C.hand.length);}}
  for(const f of alive())if(f.gim==='claw'&&f.intent&&f.intent.key==='charge'&&f.turnDmg>=Math.round(f.maxHp*0.15)){f.skipNext=true;fx('f'+C.foes.indexOf(f),'🦀집게 빠짐!','info');log(`${f.name}의 집게가 빠졌다!`);}
  for(const raw of C.hand){const c=cardOf(raw);if(c.endDmg)hurtHero(c.endDmg);if(c.ethereal||raw.temp)exhaustCard(raw);else C.discard.push(raw);}C.hand=[];
  if(has('assaultvest')&&h.block===0){h.block+=6;fx('hero','+6','block',{kind:'block'});}if(h.st.burn>0){bySrc('화상',()=>hurtHero(4,true));h.st.burn--;}if(h.st.regen)h.hp=Math.min(h.maxHp,h.hp+h.st.regen);
  for(const sd of h.seeds)seedTick(sd,false);if(h.gimmick==='heat'&&h.heat>0&&!h.st.heatKeep)h.heat--;if(h.st.rainDish&&h.st.rain>0){h.hp=Math.min(h.maxHp,h.hp+2);fx('hero','+2','heal',{kind:'heal'});}
  for(const f of alive())if(f.st.seed>0){const d=Math.min(f.hp,f.st.seed);f.hp-=d;f.st.seed--;h.hp=Math.min(h.maxHp,h.hp+Math.floor(d/2));fx('f'+C.foes.indexOf(f),'씨 -'+d,'dmg');if(f.hp<=0)log(`${f.name} 쓰러짐!`);}
  if(h.st.nmGrow)for(const f of alive())if(f.st.sleep>0)f.st.nightmare+=h.st.nmGrow;
  if(h.gimmick==='fury'&&h.tf){h.fury-=Math.max(1,FURY.drain-(h.st.longFury||0));if(h.fury<=0)revert();}
  checkOver();if(C.over)return;C.inFoe=true;
  for(const f of alive()){f.block=0;
    if(f.st.poison>0){bySrc('독',()=>hurtFoe(f,f.st.poison));if(!(f.st.sleep>0&&has('sludgeheart')))f.st.poison--;if(f.hp<=0)continue;}
    if(f.st.curse>0){hurtFoe(f,f.st.curse);fx('f'+C.foes.indexOf(f),'💀','info');if(f.hp<=0)continue;}
    if(f.grounded){f.grounded=false;f.fly=f.tr.fly||0;log(`${f.name}이(가) 다시 날아올랐다.`);}
    else if(f.st.sleep>0){f.st.sleep--;log(`${f.name}은(는) 잠들어 있다.`);const nm=f.st.nightmare||0;if(nm>0){fx('f'+C.foes.indexOf(f),'🌙','info');hurtFoe(f,nm);}if(f.hp>0&&f.st.sleep===0){f.shadow=false;fx('f'+C.foes.indexOf(f),'깼다!','info',{kind:'wake'});}}
    else foeAct(f);
    if(f.hp>0&&f.st.burn>0){bySrc('화상',()=>hurtFoe(f,4));f.st.burn--;}
    checkOver();if(C.over){C.inFoe=false;return;}}
  C.inFoe=false;for(const t of [h,...C.foes]){if(t.st.weak>0)t.st.weak--;if(t.st.vuln>0)t.st.vuln--;if(t.st.frail>0)t.st.frail--;}if(h.st.rain>0)h.st.rain--;if(h.st.sun>0)h.st.sun--;h.st.tempAtk=0;
  for(const f of alive()){if(f.gim==='moon')f.moon=(f.moon+2)%3;nextIntent(f);}
  startTurn();}
function foeAct(f){const m=f.intent,h=C.hero;log(`${f.name}의 ${m.name}!`);const ft='f'+C.foes.indexOf(f);fx(ft,m.name,'info',{kind:'lunge',atk:!!m.dmg});
  if(f.gim==='coinarmor'&&f.stolen>=10){const b=Math.floor(f.stolen/10)*Math.round(4*(f.dm||1));f.block+=b;fx(ft,'💰🛡️+'+b,'block',{kind:'fblock'});}
  let unb=0,raw=0;if(m.dmg)for(let k=0;k<(m.hits||1);k++){let d0=dmgToHero(f,m.dmg);if(h.ghost)d0=0;if(d0>0&&has('shadowcloak')&&!C.cloak){C.cloak=1;d0=0;fx('hero','🧥','info');}if(d0>0&&has('mirrorarmor')&&!C.mirA){C.mirA=1;d0=Math.floor(d0/2);}if(h.st.reflectAll&&d0>0&&f.hp>0){hurtFoe(f,d0);fx(ft,'🪞','info');d0=0;}raw+=d0;const d=hurtHero(d0);unb+=d;
    if(h.st.mirrorBody&&C.lastBlocked>0&&f.hp>0)hurtFoe(f,h.st.mirrorBody);
    C.hitNow=(C.hitNow||0)+1;C.hitTotal=(C.hitTotal||0)+1;if(h.gimmick==='fury'){if(!h.tf&&h.hp>0)addFury(FURY.hit+(has('angerpoint')?1:0)+(has('blackglasses')&&f.st.weak>0?1:0));}if(m.drain&&d>0)f.hp=Math.min(f.maxHp,f.hp+d);if(has('shellmirror')&&C.lastBlocked>1&&f.hp>0)hurtFoe(f,Math.floor(C.lastBlocked/2));if(h.hp<=0)break;}
  if(m.dmg&&h.st.counter&&f.hp>0)hurtFoe(f,h.st.counter);
  if(m.dmg&&h.st.gooey&&f.hp>0)applySt(f,{weak:h.st.gooey});
  if(m.dmg&&h.st.bide&&raw>0&&f.hp>0&&h.hp>0){fx(ft,'🫸참기','info');hurtFoe(f,raw);}
  if(m.block){f.block+=Math.round(m.block*(f.dm||1));fx(ft,'🛡️+'+Math.round(m.block*(f.dm||1)),'block',{kind:'fblock'});}
  if(m.allyBlock){const al=alive().filter(x=>x!==f).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0]||f;al.block+=Math.round(m.allyBlock*(f.dm||1));fx('f'+C.foes.indexOf(al),'🛡️'+Math.round(m.allyBlock*(f.dm||1)),'info');log(`${f.name}이(가) ${al.name}을(를) 감쌌다!`);}
  if(m.steal&&(!m.dmg||unb>0)){const n=Math.min(C.run.coins,m.steal);C.run.coins-=n;f.stolen+=n;if(n)log(`${f.name}이(가) 코인 ${n}개를 훔쳤다!`);}
  if(m.selfKO&&f.hp>0){f.hp=0;fx(ft,'','faint',{kind:'faint',dex:f.dex});log(`${f.name}은(는) 쓰러졌다!`);}
  if(m.escape){f.fled=true;log(`${f.name}이(가) ${f.stolen?`코인 ${f.stolen}개를 들고 `:''}도망쳤다!`);}
  if(m.summon&&alive().length<3){const n=makeFoe(m.summon,f.kind,C.foes.filter(x=>x.id===m.summon).length);C.foes.push(n);nextIntent(n);log(`${n.name}이(가) 나타났다!`);}
  if(m.addCards){const a=m.addCards;for(let k=0;k<a.n;k++){const card={id:a.id,up:false};if(a.to==='draw')C.draw.splice(ri(C.draw.length+1),0,card);else if(a.to==='hand'&&C.hand.length<10)C.hand.push(card);else C.discard.push(card);}log(`${RG_CARD[a.id].name} 카드 ${a.n}장이 섞여 들어왔다!`);}
  if(m.dmg&&f.hp>0){if(has('flamebody'))applySt(f,{burn:2});if(has('rockyhelmet')&&h.stance==='shell')hurtFoe(f,5);}
  if(m.st){applySt(h,m.st);fx('hero',Object.keys(m.st).map(k=>ST_NAME[k]).join(' '),'info',{kind:'debuff'});}
  if(m.selfst){applySt(f,m.selfst);fx(ft,'⬆️ '+Object.keys(m.selfst).map(k=>ST_NAME[k]).join(' '),'info',{kind:'fbuff'});}}
/* ---------- (C6) 화면용 미리 셈: 복사본에서 그대로 돌림 (원래 전투·난수는 안 바뀜) ----------
   forecast(pre): 지금(또는 pre로 카드를 낸 뒤) 턴을 끝내면 다음 내 턴 시작까지 잃는 체력. {loss, hp, after, block, badges:[적마다 기믹 배지]} */
function gimBadges(f){if(!f||!f.gim||f.hp<=0||f.fled)return[];const G=RG_GIM[f.gim];if(!G)return[];const o=[],b=t=>o.push({ic:G.icon,t,gim:f.gim});
  switch(f.gim){case 'veil':if(f.veil>0)b('첫 타 −6');break;case 'tailwind':b('비행 '+(f.fly||0));break;case 'moon':b(['🌑 ×1.5','🌓 ×1','🌕 ×0.5'][f.moon]);break;
    case 'claw':if(f.intent&&f.intent.key==='charge'){b((f.turnDmg||0)+'/'+Math.round(f.maxHp*0.15));}break;case 'static':b((C.played||0)+'/6');break;
    case 'grudge':if(f.st.atk>0)b('공격↑'+f.st.atk);else b('원한');break;case 'coinarmor':b('💰'+(f.stolen||0));break;case 'chill':b((C.hero.st.chill||0)+'/5');break;
    case 'heatwave':b('손 '+C.hand.length+' → −'+C.hand.length*3);break;case 'enrage':b('공격↑'+(f.st.atk||0));break;case 'armor':b('맞을 때 −6');break;
    case 'reflect':if(f.intent&&f.intent.reflect)b('이번 차례 반사');break;}
  return o;}
function forecast(pre){if(!C||C.over)return null;const keep=C,rs=RS,hk=HIT_K;let out=null;
  try{C=JSON.parse(JSON.stringify(keep));if(pre)pre();const badges=C.foes.map(f=>gimBadges(f).map(x=>x.t).join('|'));const h=C.hero,hp=h.hp,block=h.block;
    if(!C.over)endTurn();out={loss:Math.max(0,hp-Math.max(0,C.hero.hp)),hp,after:Math.max(0,C.hero.hp),block,badges,dead:C.over==='lose',win:C.over==='win'};}
  catch(e){out=null;}finally{C=keep;RS=rs;HIT_K=hk;}return out;}
/* [C7] 방금 낸 카드 되돌리기용 (읽기만 함): 내기 전 사진, 되돌려도 되는지 */
function undoSnap(){if(!C||C.over)return null;return {j:JSON.stringify({...C,run:undefined}),rs:RS,run:JSON.stringify(C.run),draw:C.draw.length,disc:C.discard.length,turn:C.turn};}
function undoOk(s){return !!(s&&C&&!C.over&&C.turn===s.turn&&RS===s.rs&&C.draw.length===s.draw&&JSON.stringify(C.run)===s.run);}
/* 의도 글자: 화면과 시뮬레이터가 같이 씀 */
const ST_NAME={weak:'약화',vuln:'취약',frail:'손상',poison:'독',burn:'화상',atk:'공격↑',def:'방어↑'};
function intentText(f){const m=f.intent;if(!m)return '';const parts=[];if(f.st&&f.st.sleep>0)return `💤 잠듦${f.st.sleep>1?' '+f.st.sleep:''}`;if(m.intent==='stun')return '💫 쉼';if(m.intent==='charge')return '💤 기 모으는 중';
  if(m.dmg)parts.push(`⚔️${dmgToHero(f,m.dmg)}${m.hits>1?'×'+m.hits:''}`);if(m.block)parts.push(`🛡️${Math.round(m.block*(f.dm||1))}`);if(m.allyBlock)parts.push('🛡️동료');
  if(m.selfst)parts.push('⬆️'+Object.entries(m.selfst).map(([k,v])=>ST_NAME[k]+v).join(' '));if(m.st)parts.push('🔻'+Object.entries(m.st).map(([k,v])=>ST_NAME[k]+v).join(' '));
  if(m.selfKO)parts.push('💥자폭');if(m.reflect)parts.push('🪞반사');if(m.steal)parts.push('💰훔치기');if(m.escape)parts.push('🏃도망');if(m.summon)parts.push('📣부르기');if(m.addCards)parts.push(`🃏${RG_CARD[m.addCards.id].name}×${m.addCards.n}`);return parts.join(' ');}

/* ---------- 지도: 15층 갈림길 + 보스. 길 6개를 아래에서 위로 그어(옆 칸으로만 이동) 겹친 칸이 노드가 된다 ---------- */
function genMap(asc=0){const F=15,W=5,nodes={},edges=new Set();const key=(f,c)=>f+':'+c;
  for(let p=0;p<6;p++){let c=p<2?(p===0?1:3):ri(W);for(let f=0;f<F;f++){nodes[key(f,c)]=nodes[key(f,c)]||{f,c};if(f<F-1){const nc=Math.max(0,Math.min(W-1,c+ri(3)-1));
      // 길이 서로 엇갈려 지나가지 않게: 이미 반대로 엇갈린 선이 있으면 곧게
      const cross=nc!==c&&edges.has(key(f,nc)+'>'+key(f+1,c));const n2=cross?c:nc;edges.add(key(f,c)+'>'+key(f+1,n2));c=n2;}}}
  const list=Object.values(nodes).sort((a,b)=>a.f-b.f||a.c-b.c);list.forEach((n,i)=>{n.id=i;});const idOf={};list.forEach(n=>idOf[key(n.f,n.c)]=n.id);
  const E=[...edges].map(e=>e.split('>').map(k=>idOf[k]));
  const MW=RG_TUNING.mapW,weights=f=>f<2?MW.start.map(x=>x.slice()):f<5?MW.early.map(x=>x.slice()):MW.late.map(x=>x[0]==='elite'&&!(asc>=1)?['elite',MW.eliteLow]:x.slice());
  for(const n of list){if(n.f===0){n.type='weak';continue;}if(n.f===F-1){n.type='rest';continue;}if(n.f===7){n.type='treasure';continue;}
    let w=weights(n.f).filter(([t,x])=>x>0&&!(t==='rest'&&n.f===F-2));
    // 같은 줄기에서 강적·쉼터가 연달아 나오지 않게
    const prev=E.filter(([a,b])=>b===n.id).map(([a])=>list[a].type);w=w.filter(([t])=>!((t==='elite'||t==='rest')&&prev.includes(t)))||w;
    const tot=w.reduce((t,[,x])=>t+x,0);let r=rnd()*tot;for(const [t,x] of w){r-=x;if(r<0){n.type=t;break;}}n.type=n.type||'weak';}
  // 상점이 하나도 없으면 중간 층 하나를 상점으로
  if(!list.some(n=>n.type==='shop')){const mid=list.filter(n=>n.f>=5&&n.f<=11&&(n.type==='weak'||n.type==='strong'));if(mid.length)pick(mid).type='shop';}
  const boss={id:list.length,f:F,c:2,type:'boss'};list.push(boss);for(const n of list)if(n.f===F-1)E.push([n.id,boss.id]);
  return {nodes:list,edges:E};}
function reachable(run){const m=run.map;if(run.pos==null)return m.nodes.filter(n=>n.f===0).map(n=>n.id);return m.edges.filter(([a])=>a===run.pos).map(([,b])=>b);}
function encounterFor(run,type){const A=RG_MAPS[run.mapId]||RG_MAPS.forest,last=run.lastEnc||'';const L=type==='weak'?A.weak:type==='strong'?A.strong:type==='elite'?A.elite:[A.boss];
  let opts=L.filter(e=>e.join()!==last);if(!opts.length)opts=L;const e=pick(opts);run.lastEnc=e.join();return e;}
function evolve(run){const s=RG_STARTERS.find(x=>x.id===run.starter),e=s.evo[run.evo];if(!e)return null;const from=run.dex;run.evo++;run.dex=e.dex;run.name=e.name;run.maxHp+=e.hp;run.hp+=e.hp;return {from,to:e.dex,name:e.name,hp:e.hp};}
/* ---------- 상점 · 이벤트 ---------- */
const PRICE={C:[45,55],U:[70,82],R:[140,160]};
function shopOffers(run){const s=RG_STARTERS.find(x=>x.id===run.starter);const own=learnOf(s).map(id=>RG_CARD[id]),norm=RG_NORMAL.filter(id=>!lockedFor(s.id).has(id)).map(id=>RG_CARD[id]);const out=[],seen=new Set();
  const take=(pool,n)=>{for(let t=0;t<30&&n>0;t++){const c=pick(pool);if(seen.has(c.id))continue;seen.add(c.id);const p=PRICE[c.r]||PRICE.C;out.push({id:c.id,price:p[0]+ri(p[1]-p[0]+1),sold:false});n--;}};
  take(own,3);take(norm,2);const relics=[];const own2=new Set(run.relics);for(let t=0;t<20&&relics.length<2;t++){const r=relicChoice(run);if(r&&!relics.some(x=>x.id===r)&&!own2.has(r))relics.push({id:r,price:130+ri(51),sold:false});}
  return {cards:out,relics,removePrice:75+25*(run.removed||0),removeUsed:false};}
/* ? 칸: 대부분 이벤트, 가끔 싸움(10%)·상점(3%)·보물(2%). 안 나올수록 그 확률이 처음 값만큼 오르고, 나오면 처음 값으로 */
function resolveUnknown(run){const q=run.q||(run.q={m:0.1,s:0.03,t:0.02});const r=rnd();let type='event';
  if(r<q.m)type='fight';else if(r<q.m+q.s)type='shop';else if(r<q.m+q.s+q.t)type='treasure';
  q.m=type==='fight'?0.1:q.m+0.1;q.s=type==='shop'?0.03:q.s+0.03;q.t=type==='treasure'?0.02:q.t+0.02;
  return type==='event'?{type,ev:pickEvent(run)}:{type};}
function pickEvent(run){const seen=run.events||(run.events=[]);const ok=e=>!seen.includes(e.id);
  const late=(run.act||1)>=2,here=late?RG_EVENTS.filter(e=>e.pool==='map'&&e.map===run.mapId&&ok(e)):[];
  // 2·3막: 그 지역 사건이 먼저(60%), 아니면 사당 · 2·3막 공용 — 1막 숲 사건은 다 떨어졌을 때만
  let pool=here.length&&rnd()<0.6?here:rnd()<0.25?RG_EVENTS.filter(e=>e.pool==='shrine'&&ok(e)):[];
  if(!pool.length)pool=RG_EVENTS.filter(e=>e.pool===(late?'late':'act1')&&ok(e));if(!pool.length&&late)pool=here;if(!pool.length)pool=RG_EVENTS.filter(e=>e.pool==='act1'&&ok(e));if(!pool.length)pool=RG_EVENTS.filter(e=>e.pool==='act1');
  const e=pick(pool);seen.push(e.id);return e;}
function transformCard(run,idx){const s=RG_STARTERS.find(x=>x.id===run.starter);const pool=learnOf(s).filter(id=>RG_CARD[id].r!=='S'&&id!==run.deck[idx].id);const n=pick(pool);run.deck[idx]={id:n,up:false};return n;}
function blessings(run){const base=shuffle(RG_BLESS.filter(b=>!b.starter)).slice(0,3);const own=run&&RG_BLESS.find(b=>b.starter===run.starter&&!lockedFor(run.starter).has(b.id));return own?[...base,own]:base;}

function cardChoices(run,kind){const s=RG_STARTERS.find(x=>x.id===run.starter);const pool=[...new Set(learnOf(s))].map(id=>RG_CARD[id]).filter(c=>c.r!=='S'&&c.r!=='X'&&c.kind!=='status');
  const a=run.act||1,L=LVS[run.starter]||0,W=kind==='elite'?{C:50-5*a,U:40,R:10+5*a}:kind==='boss'?{C:0,U:40,R:60}:{C:70-5*a,U:28+3*a,R:2+2*a};const out=[];
  const nOut=run.relics.includes('shinycharm')?4:3;for(let t=0;t<40&&out.length<nOut;t++){let r=rnd()*100,rar=r<W.C?'C':r<W.C+W.U?'U':'R';const cand=pool.filter(c=>c.r===rar&&!out.includes(c.id));if(cand.length)out.push(pick(cand).id);}
  return out.map(id=>RG_CARD[id].up&&RG_CARD[id].r!=='R'&&rnd()<RG_FAM.up*L?id+'+':id);} // 숙련: 레벨마다 보통·고급 보상 카드가 강화된 채로 나올 확률 +4%
// 지닌 물건 희귀도: 일반 50 · 고급 35 · 희귀 15 (내 기믹 전용 물건은 나에게만)
function relicChoice(run,minR){const own=new Set(run.relics);const g=(RG_STARTERS.find(x=>x.id===run.starter)||{}).gimmick;
  const ok=k=>!own.has(k)&&!lockedFor(run.starter).has(k)&&(!RG_RELICS[k].for||RG_RELICS[k].for===g);const W=minR==='R'?{R:1}:minR==='U'?{U:70,R:30}:{C:50,U:35,R:15};
  for(let t=0;t<6;t++){let r=rnd()*Object.values(W).reduce((a,b)=>a+b,0),rar='C';for(const [k,w] of Object.entries(W)){r-=w;if(r<0){rar=k;break;}}
    const pool=Object.keys(RG_RELICS).filter(k=>ok(k)&&RG_RELICS[k].r===rar);if(pool.length)return pick(pool);}
  const any=Object.keys(RG_RELICS).filter(k=>ok(k)&&RG_RELICS[k].r!=='X');return any.length?pick(any):null;}
function endCombat(){const run=C.run;run.hp=Math.max(0,C.hero.hp);run.logs=[...(run.logs||[]),{t:`${run.act||1}막 ${run.floor}층 · ${C.foes.map(f=>f.name).join('·')} · ${C.over==='win'?'승리':'패배'}`,l:C.log.slice(-300)}].slice(-3);if(C.over==='win'){if(run.relics.includes('leftovers'))run.hp=Math.min(run.maxHp,run.hp+6);if(run.relics.includes('luckyegg'))run.hp=Math.min(run.maxHp,run.hp+4);if(run.relics.includes('expshare'))run.coins+=8;if(run.relics.includes('amuletcoin'))run.coins+=12;}return C.over;}

/* (F3) 사건 단계: 맞바꾸기가 켜져 있으면 나쁜 사건의 선택 하나를 바꿔 보여 줌(원본은 그대로) */
function evStage(ev,stage){const stg=ev.stages[stage||'start'],t=RG_TUNING.on.trade&&(stage||'start')==='start'&&RG_TRADE[ev.id];if(!t)return stg;
  const choices=stg.choices.slice();choices[t.i]={label:t.label,desc:t.desc,cond:t.cond,fx:t.fx,trade:1};return {...stg,choices};}
root.RG={TUNING:Object.assign(RG_TUNING,{fury:FURY,dream:DREAM,mim:MIM,price:PRICE}),TRADE:RG_TRADE,evStage,undoSnap,undoOk,forecast,gimBadges,FURY,DREAM,MIM,FAM:RG_FAM,dozeMax:f=>dozeMax(f),mimMoves,seedVal,incoming,ASC:RG_ASC,restHeal,GIM:RG_GIM,MAPS:RG_MAPS,ACTS:RG_ACTS,ACT_MUL:RG_ACT_MUL,mapChoices,nextAct,mapOf:run=>RG_MAPS[run.mapId]||RG_MAPS.forest,rngGet:()=>RS,rngSet:v=>{RS=v;},GLOSSARY:RG_GLOSSARY,BLESS:RG_BLESS,UNLOCKS:RG_UNLOCKS,SHARED_UNLOCKS:RG_SHARED_UNLOCKS,sharedLvOf,normalChoices,NORMAL:RG_NORMAL,UNLOCK_XP:RG_UNLOCK_XP,UNLOCK_XP_V1:RG_UNLOCK_XP_V1,lvOf,setProgress,runScore,isLocked:(id,sid)=>lockedFor(sid).has(id),AXES:RG_AXES,axOf:(id,sid)=>(RG_CARD_AX[sid]||{})[id]||null,SEED,shopOffers,pickEvent,resolveUnknown,transformCard,blessings,EVENTS:RG_EVENTS,seedRG,genMap,reachable,encounterFor,evolve,rnd:()=>rnd(),newRun,startCombat,playCard,canPlay,needsTarget,endTurn,endCombat,cardOf,intentText,cardChoices,relicChoice,dmgToFoe:(c,b,f,k)=>{HIT_K=k||0;const v=dmgToFoe(c,b,f);HIT_K=0;return v;},dmgToHero,
  get C(){return C;},set C(v){C=v;},get SCALE(){return RG_SCALE;},CARDS:RG_CARDS,CARD:RG_CARD,STARTERS:RG_STARTERS,FOES:RG_FOES,ACT1:RG_ACT1,RELICS:RG_RELICS,NORMAL:RG_NORMAL};
})(typeof window!=='undefined'?window:globalThis);
