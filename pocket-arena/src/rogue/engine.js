/* ============================================================
   포켓몬 로드 (로그라이크) 전투 엔진 — window.RG
   주인공 포켓몬 1마리 vs 적 1~3마리. 매 턴 기력 3 · 카드 5장. 적은 다음 행동(의도)을 미리 보여 준다.
   화면(DOM)을 쓰지 않는다: 브라우저에서는 window.RG, Node 시뮬레이터에서는 globalThis.RG
   ============================================================ */
(function(root){
'use strict';
const PA=root.PA;
let rnd=Math.random;
function seedRG(s){let a=s>>>0;rnd=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const ri=n=>Math.floor(rnd()*n),pick=a=>a[ri(a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const typeEff=(a,d)=>PA&&PA.typeEff?PA.typeEff(a,d):1;
const ST0=()=>({atk:0,def:0,weak:0,vuln:0,poison:0,burn:0,seed:0,sleep:0,regen:0,sun:0,blaze:0});

/* ---------- 카드 ---------- */
// 덱의 카드 한 장: {id, up}  → 실제 값(강화 반영)
function cardOf(c){const b=RG_CARD[c.id];if(!c.up||!b.up)return {...b,up:!!c.up};return {...b,...b.up,up:true,name:b.name+'+'};}

/* ---------- 도전(런) ---------- */
function newRun(starterId,seed){seedRG(seed||Date.now());const s=RG_STARTERS.find(x=>x.id===starterId);
  const run={v:1,seed:seed||0,starter:s.id,dex:s.dex,name:s.name,type:s.type,hp:s.hp,maxHp:s.hp,evo:0,deck:s.deck.map(id=>({id,up:false})),relics:[],coins:99,act:1,floor:0,log:[],pos:null,visited:[]};
  run.map=genMap();return run;}

/* ---------- 전투 ---------- */
let C=null;
// 만남 종류(약·강·강적·보스)마다 체력·피해 배율(RG_SCALE)로 세기를 맞춘다 — tools/test/rogue.sim.js로 조정
// 같은 종이 여럿이면 패턴을 엇갈려 시작(stagger) — 모두 같은 행동을 하면 "앞에서부터 때리기"만 남는다
function makeFoe(id,kind,same=0){const f=RG_FOES[id],sc=(RG_SCALE[kind]||{hp:1,dmg:1});const hp=Math.round((f.hp[0]+ri(f.hp[1]-f.hp[0]+1))*sc.hp);const tr=f.traits||{};
  return {id,dex:f.dex,name:f.name,type:f.type,hp,maxHp:hp,block:0,st:ST0(),intent:null,last:[],elite:!!f.elite,boss:!!f.boss,pi:same*(f.stagger||1),same,dm:sc.dmg,kind,
    tr,fly:tr.fly||0,curlUsed:false,stolen:0,phase2:false,grounded:false,fled:false};}
function nextIntent(f){const def=RG_FOES[f.id],P=f.phase2&&def.traits&&def.traits.phase?def.traits.phase.pattern:def.pattern;let key;
  if(f.grounded){f.intent={key:'_stun',name:'떨어져서 허둥지둥',intent:'stun'};return;}
  if(P.cycle){key=P.cycle[f.pi%P.cycle.length];f.pi++;}
  else if(!f.last.length&&P.first&&!f.same)key=P.first;
  else{const nr=P.noRepeat||99;let opts=P.pick.filter(([k])=>!(f.last.length>=nr-1&&f.last.slice(-(nr-1)).every(x=>x===k)));if(!opts.length)opts=P.pick;
    const tot=opts.reduce((t,[,w])=>t+w,0);let r=rnd()*tot;for(const [k,w] of opts){r-=w;if(r<0){key=k;break;}}key=key||opts[0][0];}
  f.last.push(key);if(f.last.length>4)f.last.shift();f.intent={key,...def.moves[key]};}
function startCombat(run,foeIds,kind){
  const hero={dex:run.dex,name:run.name,type:run.type,hp:run.hp,maxHp:run.maxHp,block:0,st:ST0()};
  C={run,hero,foes:foeIds.map((id,i)=>makeFoe(id,kind||'weak',foeIds.slice(0,i).filter(x=>x===id).length)),draw:shuffle(run.deck.map(c=>({...c}))),hand:[],discard:[],exhaust:[],energy:0,maxEnergy:3,turn:0,over:null,log:[],fx:[],
     energyNext:0,tired:0,banded:false};
  if(has('brightpowder'))hero.block=6;
  C.foes.forEach(nextIntent);startTurn();return C;}
const has=r=>C&&C.run.relics.includes(r);
const alive=()=>C.foes.filter(f=>f.hp>0&&!f.fled);
const log=t=>{C.log.push(t);if(C.log.length>60)C.log.shift();};
const fx=(target,text,cls)=>C.fx.push({target,text,cls});
function drawN(n){for(let i=0;i<n;i++){if(!C.draw.length){if(!C.discard.length)break;C.draw=shuffle(C.discard);C.discard=[];}if(C.hand.length>=10)break;C.hand.push(C.draw.pop());}}
function startTurn(){C.turn++;const h=C.hero;h.block=C.turn===1&&has('brightpowder')?h.block:0;
  C.energy=Math.max(0,C.maxEnergy+C.energyNext-C.tired);C.energyNext=0;C.tired=0;
  if(h.st.poison>0){hurtHero(h.st.poison,true);h.st.poison--;}
  drawN(5+(C.turn===1&&has('quickclaw')?2:0));checkOver();}
/* 피해 계산 */
function dmgToFoe(card,base,f){const h=C.hero;let n=base+h.st.atk;
  if(card.type==='불꽃'){if(h.st.sun)n+=3;if(has('charcoal'))n+=2;}if(card.type==='물'&&has('mysticwater'))n+=2;if(card.type==='풀'&&has('miracleseed'))n+=2;
  n=n*(card.type===h.type?1.25:1)*typeEff(card.type,f.type);if(h.st.weak>0)n*=0.75;if(f.st.vuln>0)n*=1.5;return Math.max(0,Math.floor(n));}
function dmgToHero(f,base){let n=Math.round(base*(f.dm||1))+f.st.atk;const e=typeEff(f.type,C.hero.type);n*=e>1?1.25:e<1?0.8:1;if(f.st.weak>0)n*=0.75;if(C.hero.st.vuln>0)n*=1.5;return Math.max(0,Math.floor(n));}
function hurtFoe(f,n){const b=Math.min(f.block,n);f.block-=b;n-=b;f.hp-=n;fx('f'+C.foes.indexOf(f),'-'+n,'dmg');
  if(f.hp<=0){f.hp=0;log(`${f.name} 쓰러짐!`);if(f.stolen){C.run.coins+=f.stolen;log(`훔쳐 간 코인 ${f.stolen}개를 되찾았다!`);f.stolen=0;}}
  else{const ph=f.tr.phase;if(ph&&!f.phase2&&f.hp<=f.maxHp*ph.at){f.phase2=true;f.pi=0;f.block+=Math.round((ph.block||0)*(f.dm||1));log(ph.text);fx('f'+C.foes.indexOf(f),'2단계!','info');nextIntent(f);}}
  return n;}
/* 공격 기술 한 번이 적 하나를 칠 때: 비행(피해 절반, 맞을 때마다 1 줄고 0이면 떨어져 한 턴 쉼) · 웅크리기(처음 맞으면 막기) · 분노(맞을 때마다 공격↑) · 독가시(때리면 나도 독) */
function hitFoe(c,base,f){const h=C.hero;let d=dmgToFoe(c,base,f);if(f.fly>0)d=Math.floor(d/2);const dealt=hurtFoe(f,d);
  if(f.hp>0){if(f.tr.curl&&!f.curlUsed){f.curlUsed=true;f.block+=f.tr.curl;fx('f'+C.foes.indexOf(f),'웅크리기','info');log(`${f.name}이(가) 몸을 웅크렸다!`);}
    if(f.tr.rage){f.st.atk+=f.tr.rage;fx('f'+C.foes.indexOf(f),'분노↑','info');}
    if(f.fly>0){f.fly--;if(f.fly===0){f.grounded=true;f.intent={key:'_stun',name:'떨어져서 허둥지둥',intent:'stun'};log(`${f.name}이(가) 떨어졌다!`);fx('f'+C.foes.indexOf(f),'추락!','info');}}}
  if(f.tr.poisonSkin){h.st.poison+=f.tr.poisonSkin;}
  if(f.tr.thorns)hurtHero(f.tr.thorns);
  return dealt;}
function hurtHero(n,pierce){const h=C.hero;if(!pierce){const b=Math.min(h.block,n);h.block-=b;n-=b;}h.hp-=n;fx('hero','-'+n,'dmg');
  if(h.hp<=0&&has('focusband')&&!C.banded){C.banded=true;h.hp=1;log('기합의머리띠로 버텼다!');}return n;}
// 씨뿌리기는 쌓이지 않음(더 큰 값으로 덮어씀) — 쌓이면 회복이 끝없이 커짐(시뮬레이션에서 확인)
function applySt(t,st){for(const [k,v] of Object.entries(st)){if(k==='seed')t.st.seed=Math.max(t.st.seed||0,v);else t.st[k]=Math.max(0,(t.st[k]||0)+v);}}
function checkOver(){if(C.over)return;if(C.hero.hp<=0){C.over='lose';return;}if(!alive().length){C.over='win';}}
/* 카드 내기 */
function canPlay(i){const c=cardOf(C.hand[i]);return !C.over&&!c.unplayable&&c.cost<=C.energy;}
function needsTarget(i){const c=cardOf(C.hand[i]);return c.target==='foe'&&alive().length>1;}
function playCard(i,ti){if(!canPlay(i))return false;const raw=C.hand[i],c=cardOf(raw),h=C.hero;
  const tgt=c.target==='foe'?(C.foes[ti]&&C.foes[ti].hp>0?C.foes[ti]:alive()[0]):null;
  C.energy-=c.cost;C.hand.splice(i,1);log(`${h.name}의 ${c.name}!`);let dealt=0;
  for(const e of c.fx){const targets=c.target==='all'?alive():tgt?[tgt]:[];
    switch(e.k){
      case 'dmg':for(let k=0;k<(e.hits||1);k++)for(const f of targets.filter(x=>x.hp>0)){const d=hitFoe(c,e.n,f);dealt+=d;if(has('shellbell')&&d>0)h.hp=Math.min(h.maxHp,h.hp+1);}
        if(h.st.blaze&&c.type==='불꽃')h.st.atk+=1;break;
      case 'block':h.block+=e.n+h.st.def;break;
      case 'draw':drawN(e.n);break;
      case 'heal':h.hp=Math.min(h.maxHp,h.hp+e.n);fx('hero','+'+e.n,'heal');break;
      case 'foe':for(const f of targets)applySt(f,Object.fromEntries(Object.entries(e).filter(([k])=>k!=='k')));break;
      case 'self':for(const [k,v] of Object.entries(e))if(k!=='k')h.st[k]=(h.st[k]||0)+v;break; // 공격↑·방어↑는 음수도 가능(오버히트·껍질깨기)
      case 'blockToDmg':for(const f of targets)dealt+=hitFoe(c,h.block,f);break;
      case 'poisonX':for(const f of targets)f.st.poison*=e.n;break;
      case 'lifesteal':h.hp=Math.min(h.maxHp,h.hp+dealt);break;
      case 'recoil':hurtHero(e.n,true);break;
      case 'tired':C.tired+=2;break;
      case 'energyNext':C.energyNext+=e.n;break;
      case 'cleanse':h.st.weak=0;h.st.vuln=0;h.st.poison=0;h.st.burn=0;break;
    }}
  if(c.kind==='power'||c.exhaust||c.kind==='status')C.exhaust.push(raw);else C.discard.push(raw);
  checkOver();return true;}
/* 턴 끝: 내 턴 끝 효과 → 적 행동 → 지속 시간 감소 → 새 턴 */
function endTurn(){if(C.over)return;const h=C.hero;
  // 방해 카드: 손에 남은 독침은 턴 끝에 피해, 혼란·졸음(덧없음)은 그대로 사라짐
  for(const raw of C.hand){const c=cardOf(raw);if(c.endDmg)hurtHero(c.endDmg);if(c.ethereal)C.exhaust.push(raw);else C.discard.push(raw);}C.hand=[];
  if(h.st.burn>0){hurtHero(3,true);h.st.burn--;}if(h.st.regen)h.hp=Math.min(h.maxHp,h.hp+h.st.regen);
  for(const f of alive())if(f.st.seed>0){const d=Math.min(f.hp,f.st.seed);f.hp-=d;h.hp=Math.min(h.maxHp,h.hp+d);fx('f'+C.foes.indexOf(f),'씨 -'+d,'dmg');if(f.hp<=0)log(`${f.name} 쓰러짐!`);}
  checkOver();if(C.over)return;
  for(const f of alive()){f.block=0;
    if(f.st.poison>0){hurtFoe(f,f.st.poison);f.st.poison--;if(f.hp<=0)continue;}
    if(f.grounded){f.grounded=false;f.fly=f.tr.fly||0;log(`${f.name}이(가) 다시 날아올랐다.`);}
    else if(f.st.sleep>0){f.st.sleep--;log(`${f.name}은(는) 잠들어 있다.`);}
    else foeAct(f);
    if(f.hp>0&&f.st.burn>0){hurtFoe(f,3);f.st.burn--;}
    checkOver();if(C.over)return;}
  for(const t of [h,...C.foes]){if(t.st.weak>0)t.st.weak--;if(t.st.vuln>0)t.st.vuln--;}
  for(const f of alive())nextIntent(f);
  startTurn();}
function foeAct(f){const m=f.intent,h=C.hero;log(`${f.name}의 ${m.name}!`);
  if(m.dmg)for(let k=0;k<(m.hits||1);k++){const d=hurtHero(dmgToHero(f,m.dmg));if(m.drain&&d>0)f.hp=Math.min(f.maxHp,f.hp+d);if(h.hp<=0)break;}
  if(m.block)f.block+=Math.round(m.block*(f.dm||1));
  if(m.allyBlock){const al=alive().filter(x=>x!==f).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0]||f;al.block+=Math.round(m.allyBlock*(f.dm||1));fx('f'+C.foes.indexOf(al),'🛡️'+Math.round(m.allyBlock*(f.dm||1)),'info');log(`${f.name}이(가) ${al.name}을(를) 감쌌다!`);}
  if(m.steal){const n=Math.min(C.run.coins,m.steal);C.run.coins-=n;f.stolen+=n;if(n)log(`${f.name}이(가) 코인 ${n}개를 훔쳤다!`);}
  if(m.escape){f.fled=true;log(`${f.name}이(가) ${f.stolen?`코인 ${f.stolen}개를 들고 `:''}도망쳤다!`);}
  if(m.summon&&alive().length<3){const n=makeFoe(m.summon,f.kind,C.foes.filter(x=>x.id===m.summon).length);C.foes.push(n);nextIntent(n);log(`${n.name}이(가) 나타났다!`);}
  if(m.addCards){const a=m.addCards;for(let k=0;k<a.n;k++){const card={id:a.id,up:false};if(a.to==='draw')C.draw.splice(ri(C.draw.length+1),0,card);else if(a.to==='hand'&&C.hand.length<10)C.hand.push(card);else C.discard.push(card);}log(`${RG_CARD[a.id].name} 카드 ${a.n}장이 섞여 들어왔다!`);}
  if(m.st)applySt(h,m.st);
  if(m.selfst)applySt(f,m.selfst);}
/* 의도 글자: 화면과 시뮬레이터가 같이 씀 */
const ST_NAME={weak:'공격↓',vuln:'방어↓',poison:'독',burn:'화상',atk:'공격↑',def:'방어↑'};
function intentText(f){const m=f.intent;if(!m)return '';const parts=[];if(m.intent==='stun')return '💫 쉼';if(m.intent==='charge')return '💤 기 모으는 중';
  if(m.dmg)parts.push(`⚔️${dmgToHero(f,m.dmg)}${m.hits>1?'×'+m.hits:''}`);if(m.block)parts.push(`🛡️${Math.round(m.block*(f.dm||1))}`);if(m.allyBlock)parts.push('🛡️동료');
  if(m.selfst)parts.push('⬆️'+Object.entries(m.selfst).map(([k,v])=>ST_NAME[k]+v).join(' '));if(m.st)parts.push('🔻'+Object.entries(m.st).map(([k,v])=>ST_NAME[k]+v).join(' '));
  if(m.steal)parts.push('💰훔치기');if(m.escape)parts.push('🏃도망');if(m.summon)parts.push('📣부르기');if(m.addCards)parts.push(`🃏${RG_CARD[m.addCards.id].name}×${m.addCards.n}`);return parts.join(' ');}

/* ---------- 지도: 15층 갈림길 + 보스. 길 6개를 아래에서 위로 그어(옆 칸으로만 이동) 겹친 칸이 노드가 된다 ---------- */
function genMap(){const F=15,W=5,nodes={},edges=new Set();const key=(f,c)=>f+':'+c;
  for(let p=0;p<6;p++){let c=p<2?(p===0?1:3):ri(W);for(let f=0;f<F;f++){nodes[key(f,c)]=nodes[key(f,c)]||{f,c};if(f<F-1){const nc=Math.max(0,Math.min(W-1,c+ri(3)-1));
      // 길이 서로 엇갈려 지나가지 않게: 이미 반대로 엇갈린 선이 있으면 곧게
      const cross=nc!==c&&edges.has(key(f,nc)+'>'+key(f+1,c));const n2=cross?c:nc;edges.add(key(f,c)+'>'+key(f+1,n2));c=n2;}}}
  const list=Object.values(nodes).sort((a,b)=>a.f-b.f||a.c-b.c);list.forEach((n,i)=>{n.id=i;});const idOf={};list.forEach(n=>idOf[key(n.f,n.c)]=n.id);
  const E=[...edges].map(e=>e.split('>').map(k=>idOf[k]));
  const weights=f=>f<3?[['weak',70],['treasure',0],['strong',0],['elite',0],['rest',0]]:f<5?[['weak',45],['strong',40],['rest',15]]:[['weak',22],['strong',38],['elite',18],['rest',14],['treasure',8]];
  for(const n of list){if(n.f===0){n.type='weak';continue;}if(n.f===F-1){n.type='rest';continue;}if(n.f===7){n.type='treasure';continue;}
    let w=weights(n.f).filter(([t,x])=>x>0&&!(t==='rest'&&n.f===F-2));
    // 같은 줄기에서 강적·쉼터가 연달아 나오지 않게
    const prev=E.filter(([a,b])=>b===n.id).map(([a])=>list[a].type);w=w.filter(([t])=>!((t==='elite'||t==='rest')&&prev.includes(t)))||w;
    const tot=w.reduce((t,[,x])=>t+x,0);let r=rnd()*tot;for(const [t,x] of w){r-=x;if(r<0){n.type=t;break;}}n.type=n.type||'weak';}
  const boss={id:list.length,f:F,c:2,type:'boss'};list.push(boss);for(const n of list)if(n.f===F-1)E.push([n.id,boss.id]);
  return {nodes:list,edges:E};}
function reachable(run){const m=run.map;if(run.pos==null)return m.nodes.filter(n=>n.f===0).map(n=>n.id);return m.edges.filter(([a])=>a===run.pos).map(([,b])=>b);}
function encounterFor(run,type){const A=RG_ACT1,last=run.lastEnc||'';const L=type==='weak'?A.weak:type==='strong'?A.strong:type==='elite'?A.elite:[A.boss];
  let opts=L.filter(e=>e.join()!==last);if(!opts.length)opts=L;const e=pick(opts);run.lastEnc=e.join();return e;}
function evolve(run){const s=RG_STARTERS.find(x=>x.id===run.starter),e=s.evo[run.evo];if(!e)return null;const from=run.dex;run.evo++;run.dex=e.dex;run.name=e.name;run.maxHp+=e.hp;run.hp+=e.hp;return {from,to:e.dex,name:e.name,hp:e.hp};}
/* ---------- 보상 ---------- */
function cardChoices(run,kind){const s=RG_STARTERS.find(x=>x.id===run.starter);const pool=[...new Set([...s.learn,...RG_NORMAL])].map(id=>RG_CARD[id]).filter(c=>c.r!=='S'&&c.kind!=='status');
  const W=kind==='elite'?{C:50,U:40,R:10}:kind==='boss'?{C:0,U:40,R:60}:{C:65,U:30,R:5};const out=[];
  for(let t=0;t<40&&out.length<3;t++){let r=rnd()*100,rar=r<W.C?'C':r<W.C+W.U?'U':'R';const cand=pool.filter(c=>c.r===rar&&!out.includes(c.id));if(cand.length)out.push(pick(cand).id);}
  return out;}
function relicChoice(run){const own=new Set(run.relics);const s=RG_STARTERS.find(x=>x.id===run.starter);
  const typeRelic={불꽃:'charcoal',물:'mysticwater',풀:'miracleseed'};
  const pool=Object.keys(RG_RELICS).filter(k=>!own.has(k)&&(!Object.values(typeRelic).includes(k)||typeRelic[s.type]===k));return pool.length?pick(pool):null;}
function endCombat(){const run=C.run;run.hp=Math.max(0,C.hero.hp);if(C.over==='win'&&run.relics.includes('leftovers'))run.hp=Math.min(run.maxHp,run.hp+6);return C.over;}

root.RG={seedRG,genMap,reachable,encounterFor,evolve,rnd:()=>rnd(),newRun,startCombat,playCard,canPlay,needsTarget,endTurn,endCombat,cardOf,intentText,cardChoices,relicChoice,dmgToFoe,dmgToHero,
  get C(){return C;},set C(v){C=v;},get SCALE(){return RG_SCALE;},CARDS:RG_CARDS,CARD:RG_CARD,STARTERS:RG_STARTERS,FOES:RG_FOES,ACT1:RG_ACT1,RELICS:RG_RELICS,NORMAL:RG_NORMAL};
})(typeof window!=='undefined'?window:globalThis);
