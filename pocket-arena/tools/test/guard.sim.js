/* 포켓몬 지킴이 시뮬: 욕심쟁이 AI가 원정을 끝까지 해 본다.
   사용: node tools/test/guard.sim.js [판 수] [대]   SQUAD=push|wind|frost  VERBOSE=1 */
require('../../engine.js');require('../../guard.js');const G=globalThis.GD;
const N=+process.argv[2]||40,SQ=process.argv[3]||process.env.SQUAD||'push',V=process.env.VERBOSE;
/* 상태 점수: 마을 에너지 > 내 포켓몬 > 예고된 피해 > 적 */
function value(C){let v=C.energy*100;
  for(const t of G.threats(C)){const tl=G.tile(C,t.x,t.y),u=G.unitAt(C,t.x,t.y);
    if(u&&u.side==='me'){v-=u.down?12:u.st.shield||u.st.ice?1:6*Math.min(t.dmg||1,u.hp);}
    else if(u&&u.side==='foe')v+=3;
    else if(G.isBld(tl)&&!tl.ice&&!tl.shield)v-=t.dmg>0?85:0;}
  for(const u of C.units){if(u.side==='me'){if(u.lost)v-=300;else if(u.down)v-=40;else v+=u.hp*4;}else if(G.alive(u))v-=6+u.hp*2;}
  for(const s of C.spawns)if(G.unitAt(C,s.x,s.y)&&G.unitAt(C,s.x,s.y).side==='me')v+=4;else v-=3;
  return v;}
function bestFor(C,u){let best={v:value(C),C,a:null};
  for(const[x,y]of G.reach(C,u)){const D=G.lite(C),du=D.units.find(o=>o.id===u.id);if(x!==u.x||y!==u.y){if(!G.move(D,du,x,y))continue;}
    const v0=value(D);if(v0>best.v)best={v:v0,C:D,a:{x,y}};
    if(!G.canUse(D,du))continue;
    for(const t of G.targets(D,du)){const E=G.lite(D),eu=E.units.find(o=>o.id===u.id);if(!G.act(E,eu,t))continue;const v=value(E);if(v>best.v)best={v,C:E,a:{x,y,t}};}}
  return best;}
const CHS={g:'.',forest:'T',sand:'s',rock:'M',water:'~',chasm:'#',lava:'L',house:'H',center:'C',ruin:'x'};
function show(B){const th=G.threats(B);let s='';for(let y=0;y<8;y++){let l='';for(let x=0;x<8;x++){const u=G.unitAt(B,x,y),t=G.tile(B,x,y);let c=CHS[t.k];if(t.fire)c='f';if(t.smoke)c='%';if(t.ice)c='I';
 if(u)c=u.side==='me'?(u.down?'z':'ABC'[u.mi]):(u.intent?String(u.intent.ord):'e');const tt=th.find(a=>a.x===x&&a.y===y);l+=c+(tt?'*':B.spawns.some(p=>p.x===x&&p.y===y)?'^':' ');}s+=l+'\n';}return s;}
const PERMS=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
function playTurn(B){let top=null;
  for(const p of PERMS){let C=G.lite(B);const plan=[];
    for(const i of p){const mons=C.units.filter(u=>u.side==='me'&&G.alive(u)&&!u.down);const u=mons[i];if(!u)continue;const b=bestFor(C,u);C=b.C;plan.push({id:u.id,a:b.a});}
    const v=value(C);if(!top||v>top.v)top={v,plan};}
  for(const s of top.plan){if(!s.a)continue;const u=B.units.find(o=>o.id===s.id);if(!u)continue;if(s.a.x!==u.x||s.a.y!==u.y)G.move(B,u,s.a.x,s.a.y);if(s.a.t)G.act(B,u,s.a.t);}
  if(process.env.TRACE){console.log(show(B));}const L0=B.log.length;G.endTurn(B);if(process.env.TRACE)console.log(B.log.slice(L0-12).join('\n'));}
function playRun(seed){const run=G.newRun(SQ,seed);const per=[];
  while(run.phase!=='over'){
    if(run.phase==='region'){const ch=G.regionChoices(run);G.pickRegion(run,ch[seed%ch.length]);continue;}
    if(run.phase==='shop'){while(G.shopBuy(run,'energy'));for(let i=0;i<3;i++)G.shopBuy(run,'upgrade',i);G.leaveShop(run);continue;}
    if(run.phase==='pick'){const off=run.offers[0];const B=G.newBattle(run,off);G.startBattle(B);let g=0;while(B.phase!=='over'&&g++<12)playTurn(B);
      const e0=run.energy;const res=G.finishBattle(run,B);per.push({act:B.act,boss:B.boss,town:B.st.town,kills:B.st.kills,stars:res.stars+(res.pick||0),lost:res.lost.length,e:run.energy});while(run.pendBonus)G.bonusPick(run,'star');/* (F8) AI는 늘 별 */;
      while(run.pendingLv.length){const mi=run.pendingLv[0];G.applyPerk(run,mi,G.lvChoices(run,mi)[0]);}
      if(V)console.log(`  막${B.act+1}${B.boss?' 대장':''} 마을피해 ${B.st.town} 쫓음 ${B.st.kills} 별 ${res.stars} 잃음 ${res.lost.length} → 에너지 ${run.energy}`);}
  }
  return{win:run.result==='win',battles:run.stats.battles,energy:run.energy,lost:run.stats.lost,per};}
let w=0,bt=0,town=0,lost=0,act=[0,0,0],errs=0;const t0=Date.now();
for(let i=0;i<N;i++){try{const r=playRun(1000+i*7919);if(r.win)w++;bt+=r.battles;lost+=r.lost;r.per.forEach(p=>{town+=p.town;});const reached=Math.max(...r.per.map(p=>p.act));act[reached]++;if(V)console.log(`판 ${i+1}: ${r.win?'완주':'실패'} · ${r.battles}전 · 에너지 ${r.energy} · 잃은 포켓몬 ${r.lost}`);}catch(e){errs++;console.log('오류',e.stack);}}
console.log(`[${SQ}] ${N}판 완주 ${(w/N*100).toFixed(0)}% · 평균 ${(bt/N).toFixed(1)}전 · 전투당 마을 피해 ${(town/bt).toFixed(2)} · 판당 잃은 포켓몬 ${(lost/N).toFixed(2)} · 도달 막 ${act.join('/')} · 오류 ${errs} · ${((Date.now()-t0)/N/1000).toFixed(1)}초/판`);
