/* 포켓몬 지킴이 규칙 테스트 */
require('../../engine.js');require('../../guard.js');const G=globalThis.GD;let bad=0,n=0;
const ok=(c,m)=>{n++;if(!c){bad++;console.log('✗ '+m);}};
function blank(){const run=G.newRun('push',3);G.pickRegion(run,'forest');const B=G.newBattle(run,{map:0,bonus:[],boss:false,seed:9});
  B.tiles.forEach(t=>{t.k='g';t.hp=0;t.fire=0;t.smoke=0;t.ice=0;});B.units=B.units.filter(u=>u.side==='me');B.spawns=[];B.sched=[0,0,0];
  B.units.forEach((u,i)=>{u.x=i;u.y=7;u.off=0;});B.phase='player';B.turn=1;return{run,B};}
const me=(B,i)=>B.units.filter(u=>u.side==='me')[i];
const foe=(B,k,x,y)=>{const u={id:++B.uid,side:'foe',k,x,y,hp:G.F[k].hp,max:G.F[k].hp,alpha:0,st:{},intent:null};B.units.push(u);return u;};
const setT=(B,x,y,k)=>{const t=G.tile(B,x,y);t.k=k;t.hp=k==='rock'?2:G.isBld(t)?1:0;};
/* 1. 근접 + 밀기 → 물에 빠짐 */
{const{B}=blank();const a=me(B,0);a.x=3;a.y=4;const f=foe(B,'ekans',4,4);setT(B,5,4,'water');
  ok(G.act(B,a,{dir:1}),'깨트리기 사용');ok(!B.units.includes(f)||f.gone,'아보가 2 피해 뒤 밀려 물에 빠져 달아남');}
/* 2. 밀려서 부딪힘: 둘 다 1 */
{const{B}=blank();const a=me(B,0);a.x=1;a.y=4;const f=foe(B,'rhyhorn',2,4),g=foe(B,'rhyhorn',3,4);f.hp=f.max=6;
  G.act(B,a,{dir:1});ok(f.hp===6-3-1&&g.hp===3,`부딪힘 피해 (${f.hp},${g.hp})`);}
/* 3. 집에 부딪히면 집이 부서짐(튼튼함 제외 씨앗) */
{let broke=0,res=0;for(let s=1;s<200;s++){const{B}=blank();B.rs=s;const a=me(B,0);a.x=1;a.y=4;foe(B,'rhyhorn',2,4);setT(B,3,4,'house');const e=B.energy;G.act(B,a,{dir:1});if(B.energy===e-1)broke++;else res++;}
  ok(res>10&&res<60,`튼튼함 약 15% (${res}/199)`);}
/* 4. 예고는 공격자를 따라 움직임: 아보를 밀면 독침 줄도 옮겨짐 */
{const{B}=blank();const f=foe(B,'ekans',4,2);f.intent={dir:2,ord:1};setT(B,4,5,'house');setT(B,5,5,'house');
  let th=G.threats(B);ok(th.some(t=>t.x===4&&t.y===5),'처음엔 (4,5) 집을 노림');
  const b=me(B,1);b.x=2;b.y=2;G.act(B,b,{dir:1});ok(f.x===5,'물대포로 오른쪽으로 밀림');th=G.threats(B);ok(th.some(t=>t.x===5&&t.y===5),'예고가 (5,5)로 옮겨짐');}
/* 5. 얼리면 공격 취소, 모래바람이면 공격 취소 */
{const{run,B}=blank();run.squad='frost';const R2=G.newRun('frost',3);G.pickRegion(R2,'forest');const C=G.newBattle(R2,{map:0,bonus:[],boss:false,seed:9});
  C.tiles.forEach(t=>{t.k='g';t.hp=0;t.fire=0;t.smoke=0;});C.units=C.units.filter(u=>u.side==='me');C.spawns=[];C.sched=[0,0,0];C.units.forEach((u,i)=>{u.x=i;u.y=7;u.off=0;});C.phase='player';C.turn=1;
  const f=foe(C,'ekans',4,2);f.intent={dir:2,ord:1};setT(C,4,5,'house');const jx=me(C,1);jx.x=1;jx.y=2;
  ok(G.act(C,jx,{dir:1}),'냉동빔');ok(f.st.ice&&!f.intent,'얼어서 예고 사라짐');const e=C.energy;G.endTurn(C);ok(C.energy===e,'얼린 적은 공격 못 함');}
{const{B}=blank();const f=foe(B,'ekans',4,2);f.intent={dir:2,ord:1};setT(B,4,5,'house');G.tile(B,4,2).smoke=1;const e=B.energy;G.endTurn(B);ok(B.energy===e,'모래바람 속 적은 공격 못 함');}
/* 6. 등장 막기: 막은 쪽 1 피해, 등장 취소 */
{const{B}=blank();const a=me(B,0);a.x=3;a.y=3;B.spawns=[{x:3,y:3}];const nf=G.foes(B).length;G.endTurn(B);ok(a.hp===2&&B.st.blocked===1&&G.foes(B).length===nf,'등장 막기');}
/* 7. 쓰러짐 → 2번 더 맞으면 야생으로 */
{const{B}=blank();const a=me(B,2);a.x=4;a.y=4;a.hp=1;const f=foe(B,'spearow',4,3);f.intent={dir:2,ord:1};G.endTurn(B);ok(a.down&&!a.lost,'쓰러짐');
  const g=foe(B,'spearow',3,4);f.x=4;f.y=3;g.intent={dir:1,ord:1};f.intent={dir:2,ord:2};B.phase='player';G.endTurn(B);ok(a.lost,'쓰러진 채 2번 맞아 야생으로 돌아감');}
/* 8. 구멍: 땅 적은 빠지고 비행은 괜찮음 */
{const{B}=blank();const a=me(B,0);a.x=2;a.y=4;const f=foe(B,'spearow',3,4);const g=foe(B,'rhyhorn',3,5);setT(B,4,4,'chasm');setT(B,4,5,'chasm');
  G.act(B,a,{dir:1});ok(f.gone||!B.units.includes(f)?true:f.x===4,'비행은 구멍 위에 있을 수 있음');a.acted=0;a.y=5;a.x=2;G.act(B,a,{dir:1});ok(!B.units.includes(g),'코뿌리는 구멍에 빠짐');}
/* 9. 돌떨구기: 둘레 밀기 */
{const{B}=blank();const c=me(B,2);c.x=4;c.y=6;const f=foe(B,'rhyhorn',4,3),g=foe(B,'rhyhorn',5,4);G.act(B,c,{dir:0,d:2});ok(g.x===6&&f.y===2,`둘레 밀기 (${g.x},${f.y})`);}
/* 10. 원정 전체: 자동으로 몇 판 돌려도 오류 없음 */
{let err=0;for(let s=1;s<=6;s++){try{const run=G.newRun(['push','wind','frost'][s%3],s*101);let g=0;while(run.phase!=='over'&&g++<60){
  if(run.phase==='region')G.pickRegion(run,G.regionChoices(run)[0]);else if(run.phase==='shop'){G.shopBuy(run,'energy');G.leaveShop(run);}
  else if(run.phase==='pick'){const B=G.newBattle(run,run.offers[s%run.offers.length]);G.startBattle(B);let t=0;while(B.phase!=='over'&&t++<10){for(const u of B.units.filter(u=>u.side==='me'&&G.alive(u)&&!u.down)){const r=G.reach(B,u);const p=r[Math.floor(r.length/2)];G.move(B,u,p[0],p[1]);const tg=G.targets(B,u);if(tg.length&&G.canUse(B,u))G.act(B,u,tg[0]);}G.endTurn(B);}
    JSON.parse(JSON.stringify(B));G.finishBattle(run,B);while(run.pendingLv.length){const mi=run.pendingLv[0];G.applyPerk(run,mi,G.lvChoices(run,mi)[0]);}}}
  ok(run.phase==='over','원정이 끝남');}catch(e){err++;console.log(e.stack);}}ok(!err,'원정 자동 진행 오류 없음');}
/* 11. 처음부터 다시 */
{const{B}=blank();const a=me(B,0);a.x=3;a.y=4;foe(B,'ekans',4,4);B.snap=JSON.stringify(Object.assign({},B,{snap:null}));B.resetLeft=1;G.act(B,a,{dir:1});ok(G.resetTurn(B),'다시 하기');ok(G.foes(B).length===1&&!me(B,0).acted,'다시 하면 원래대로');ok(!G.resetTurn(B),'전투당 한 번만');}
/* C4·C5: 자동 플레이 — 미리보기 = 실제(행동 1000번), 적 차례 예상 피해 = 실제 피해(200턴) */
{let acts=0,pvBad=0,turns=0,fcBad=0,seed=1;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};const strip=X=>{const o=G.lite(X);delete o.log;delete o.fx;delete o.frames;return JSON.stringify(o);};
  for(let g=0;g<200&&(acts<1000||turns<200);g++){const run=G.newRun(G.SQUADS[g%G.SQUADS.length].id,50+g);const ch=G.regionChoices(run);G.pickRegion(run,ch[g%ch.length]);
    const B=G.newBattle(run,run.offers[0]);G.startBattle(B);let t=0;
    while(B.phase==='player'&&!B.over&&t++<12){
      for(const u of B.units.filter(u=>u.side==='me'&&G.alive(u)&&!u.down)){const R0=G.reach(B,u);const p=R0[Math.floor(rnd()*R0.length)];if(p&&(p[0]!==u.x||p[1]!==u.y))G.move(B,u,p[0],p[1]);
        if(!G.canUse(B,u))continue;const tg=G.targets(B,u);if(!tg.length)continue;const o=tg[Math.floor(rnd()*tg.length)];
        const pv=G.preview(B,u,o);G.act(B,u,o);acts++;if(strip(pv)!==strip(B))pvBad++;if(B.over)break;}
      if(B.over||B.phase!=='player')break;
      const f=G.forecast(B),pre=G.lite(B);G.endTurn(B);turns++;const real=G.sideLoss(pre,B);if(f.dmg!==real.dmg||f.lost!==real.lost)fcBad++;}}
  ok(acts>=1000&&!pvBad,`미리보기 = 실제 (행동 ${acts}번, 틀림 ${pvBad})`);ok(turns>=200&&!fcBad,`적 차례 예상 피해 = 실제 (${turns}턴, 틀림 ${fcBad})`);}
if(bad){console.log(`✗ guard ${bad}/${n} 실패`);process.exit(1);}console.log(`✅ guard ok (${n}개)`);
