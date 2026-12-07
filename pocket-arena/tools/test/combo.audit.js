// 조합 점검: 단순한 조합이 따로 쓸 때보다 지나치게 큰 이득을 주는지 찾는다 (예: 변신 보석 + 0코스트 변신 + 천변만화).
// node tools/test/combo.audit.js   [STARTER=id] [REPS=3] [TURNS=4] [TOP=10] [JSON=out.json]
//  - 아주 단단한 허수아비 적과 TURNS턴 싸우며 준 피해를 잰다. 플레이어는 욕심쟁이: 낼 수 있는 카드를 하나씩 시험해 보고
//    (피해 + 막기·뽑기·기력 이득)이 가장 큰 카드를 계속 낸다. 한 턴에 60장 넘게 내면 무한(∞)으로 표시.
//  - 조합 크기별 '함께일 때만 생기는 이득'(상호작용)을 계산:
//      카드+물건  = D(a,a,a + r) − D(a,a,a) − D(r) + D(기본)
//      카드+카드  = D(a,a,b,b) − D(a,a) − D(b,b) + D(기본)
//      카드+카드+물건 = 3차 상호작용 (포함·배제)
const fs=require('fs'),vm=require('vm'),path=require('path');const ctx={console,Math,JSON,Date};ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of ['engine.js','rogue.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..',f),'utf8'),ctx);
const RG=ctx.RG;RG.setProgress(Object.fromEntries(RG.STARTERS.map(s=>[s.id,99999])));
const REPS=+process.env.REPS||3,TURNS=+process.env.TURNS||4,CAP=60,FOE=process.env.FOE||'tauros',FOE2=process.env.FOE2||'scyther',TOP=+process.env.TOP||10;
function cloneC(C){const run=C.run;C.run=null;C.fx=[];C.log=[];const c=JSON.parse(JSON.stringify(C));C.run=run;c.run={...run,deck:run.deck.slice(),relics:run.relics.slice()};if(C.powers)c.powers=new Set(C.powers);return c;}
const score=C=>{let d=0;for(const f of C.foes)d+=f.maxHp-Math.max(0,f.hp);return d;};
function turn(C0){let plays=0;for(;plays<CAP&&!C0.over;plays++){const rs=RG.rngGet();let best=-1,bv=0.01;const seen=new Set();
    for(let i=0;i<C0.hand.length;i++){RG.C=C0;if(!RG.canPlay(i))continue;const raw=C0.hand[i],key=raw.id+(raw.up?'+':'')+(raw.slot||'');if(seen.has(key))continue;seen.add(key);
      const c=cloneC(C0);RG.C=c;const d0=score(c),b0=c.hero.block,h0=c.hand.length,e0=c.energy;if(!RG.playCard(i,0)){RG.rngSet(rs);continue;}
      const dh=c.hand.length-h0+1,de=c.energy-e0;const v=(score(c)-d0)+(c.hero.block-b0)*0.3+dh*2+de*3+0.5+(de>=0&&dh>=0?50:0);RG.rngSet(rs);if(v>bv){bv=v;best=i;}}
    RG.C=C0;if(best<0)break;RG.playCard(best,0);}
  RG.C=C0;if(!C0.over)RG.endTurn();return plays;}
function run1(sid,cards,relics,seed){RG.seedRG(seed);const run=RG.newRun(sid,seed,0);run.act=3;run.deck=run.deck.concat(cards.map(id=>({id,up:true})));run.relics=relics.slice();
  RG.startCombat(run,[FOE,FOE2],'elite');const C=RG.C;C.hero.hp=C.hero.maxHp=99999;for(const f of C.foes)f.hp=f.maxHp=99999;
  let inf=false;for(let t=0;t<TURNS&&!C.over;t++){if(turn(C)>=CAP)inf=true;}return {d:score(C),inf};}
const memo=new Map();
function D(sid,cards,relics){const k=sid+'|'+cards.slice().sort().join(',')+'|'+relics.join(',');if(memo.has(k))return memo.get(k);
  let s=0,inf=false;for(let r=0;r<REPS;r++){const o=run1(sid,cards,relics,1000+r*7);s+=o.d;inf=inf||o.inf;}const v={d:s/REPS,inf};memo.set(k,v);return v;}
const nm=id=>(RG.CARD[id]||RG.RELICS[id]).name;
const out=[];
for(const s of RG.STARTERS){if(process.env.STARTER&&s.id!==process.env.STARTER)continue;memo.clear();const g=s.gimmick,sid=s.id;
  const cards=[...new Set([...s.learn,...RG.NORMAL])].filter(id=>RG.CARD[id]&&RG.CARD[id].r!=='X'&&!['curse','status'].includes(RG.CARD[id].kind));
  const relics=Object.keys(RG.RELICS).filter(k=>RG.RELICS[k].r!=='X'&&(!RG.RELICS[k].for||RG.RELICS[k].for===g));
  const B=D(sid,[],[]).d,rows=[];
  const R=r=>D(sid,[],[r]).d,A=(a,n)=>D(sid,Array(n).fill(a),[]).d;
  for(const a of cards)for(const r of relics){const o=D(sid,[a,a,a],[r]);rows.push({k:'카드+물건',ids:[a,r],d:o.d,inf:o.inf,syn:o.d-A(a,3)-R(r)+B});}
  for(let i=0;i<cards.length;i++)for(let j=i+1;j<cards.length;j++){const a=cards[i],b=cards[j];const o=D(sid,[a,a,b,b],[]);rows.push({k:'카드+카드',ids:[a,b],d:o.d,inf:o.inf,syn:o.d-A(a,2)-A(b,2)+B});}
  if(!process.env.NOTRIPLE)for(let i=0;i<cards.length;i++)for(let j=i+1;j<cards.length;j++)for(const r of relics){const a=cards[i],b=cards[j];
    const o=D(sid,[a,a,b,b],[r]);const P=D(sid,[a,a,b,b],[]).d,Ra=D(sid,[a,a],[r]).d,Rb=D(sid,[b,b],[r]).d;
    rows.push({k:'카드+카드+물건',ids:[a,b,r],d:o.d,inf:o.inf,syn:o.d-P-Ra-Rb+A(a,2)+A(b,2)+R(r)-B});}
  console.log(`\n== ${s.name} (기본 덱 ${TURNS}턴 피해 ${B.toFixed(0)})`);
  for(const kind of ['카드+물건','카드+카드','카드+카드+물건']){const L=rows.filter(r=>r.k===kind).sort((x,y)=>y.syn-x.syn).slice(0,TOP);if(!L.length)continue;console.log(`-- ${kind}: 함께일 때만 생기는 이득 큰 순`);
    for(const r of L)console.log(`  ${r.inf?'∞ ':''}${r.ids.map(nm).join(' + ')}: 피해 ${r.d.toFixed(0)} · 상호작용 +${r.syn.toFixed(0)}`);}
  const infs=rows.filter(r=>r.inf);if(infs.length)console.log('무한 의심('+infs.length+'):',[...new Set(infs.map(r=>r.ids.map(nm).join('+')))].slice(0,20).join(', '));
  out.push({s:sid,base:B,rows:rows.sort((x,y)=>y.syn-x.syn).slice(0,60)});}
if(process.env.JSON)fs.writeFileSync(process.env.JSON,JSON.stringify(out));
