/* ---------- 포켓몬 지킴이 (설계: docs/GUARD.md) ----------
   규칙은 guard.js(GD). 원정(run)과 전투(run.battle)는 순수 데이터라 SAVE.gd.run 에 그대로 저장한다. 화면 그릇은 #rogue */
const GDS=()=>{const S=SAVE.gd||(SAVE.gd={});S.stats=S.stats||{runs:0,wins:0,best:0};S.hist=S.hist||[];return S;};
let GDU={sel:null,mode:null,prev:null,anim:false};
const gdDex=u=>GD.defOf(u).dex;
function gdShow(html){const R=$('#rogue');$('#home').hidden=true;$('#game').hidden=true;$('#editor').hidden=true;R.hidden=false;R.innerHTML=html;fixImgs();return R;}
function gdExit(){GDU={sel:null,mode:null,prev:null,anim:false};save();const R=$('#rogue');R.hidden=true;R.innerHTML='';showHome('battle');}
const gdTop=(t,o={})=>UI.top({title:o.chips?null:t,chips:o.chips,head:o.chips?t:null,menu:[{ic:'📊',t:'기록판',fn:()=>gdRecBoard()},...(o.day?[gdDayItem()]:[]),{ic:'📜',t:'전투 기록',fn:()=>gdLogSheet()},{ic:'❓',t:'규칙',fn:()=>gdRules()},UI.sndItem()]});
function gdBind(R,back){UI.bindTop(R,back||gdExit);}
const gdEnergy=(e,mx=GD.R.energyMax)=>`<span class="gden" title="마을 에너지">${Array.from({length:Math.max(mx,e)},(_,i)=>`<i class="${i<e?'on':''}"></i>`).join('')}</span>`;
function gdSkText(sk){if(!sk)return '공격하지 않아요';const d=sk.dmg||0,dm=d?`${d} 피해`:'';const j=a=>a.filter(Boolean).join(' + ');
  switch(sk.kind){
    case 'melee':return `옆 칸에 ${j([dm,sk.fire&&'불',sk.push&&'밀기'])}`;
    case 'proj':return `직선으로 처음 닿는 것에 ${j([dm,sk.freeze&&'얼림',sk.push&&'밀기'])}${sk.freeze2?' · 내 뒤 칸도 얼림':''}`;
    case 'lob':return `직선으로 2칸 이상 떨어진 칸에 ${j([dm,sk.smoke&&'모래바람',sk.push==='away'&&'밀기'])}${sk.push==='out'||sk.out?' · 둘레 4칸을 바깥으로 밀기':''}`;
    case 'throw':return `옆 유닛을 내 뒤 칸으로 던지고 ${dm}`;
    case 'pull':return `직선으로 처음 닿는 것을 1칸 당김${d?` + ${dm}`:''}`;
    case 'charge':return `한 방향으로 달려가 처음 닿는 것에 ${dm} + 밀기`;
    case 'line3':return `앞 3칸에 ${d}씩`;case 'lob2':return `직선으로 2칸 이상 떨어진 칸과 그 뒤 칸에 ${d}씩`;
    case 'web':return `옆 칸을 실로 묶고, 다음 적 차례에 그 칸에 ${dm}`;case 'beam':return `한 줄 전부 ${d}씩`;}return '';}
const GD_TNAME={g:'땅',forest:'숲 (맞거나 불이 닿으면 불타요)',sand:'모래 (맞으면 모래바람)',rock:'바위 (막아요 · 2번 맞으면 무너져요)',water:'물 (땅 적은 빠지면 달아나요 · 물 타입 말고는 물 위에서 기술 못 써요)',chasm:'구멍 (날지 못하면 빠져요)',lava:'용암 (땅 적은 빠지면 달아나요 · 들어가면 불이 붙어요)',house:'집 (부서지면 마을 에너지 −1)',center:'포켓몬센터 (지키면 에너지 +1)',ruin:'무너진 집 (막아요)'};

/* ---------- 홈 ---------- */
function gdHome(){UI.openMode('gd',()=>{GDU={sel:null,mode:null,prev:null,anim:false};});const S=GDS(),r=S.run,st=S.stats;GDU={sel:null,mode:null,prev:null,anim:false};
  const hist=S.hist.slice(0,6).map(h=>`<div class="bgh-row gd-hrow"><b class="${h.win?'top':''}">${h.win?'🏆':`${h.act}막`}</b><span>${GD.SQUADS.find(s=>s.id===h.squad).name} · ${h.battles}전 · 에너지 ${h.energy}${h.lost?` · 떠난 포켓몬 ${h.lost}`:''}</span><span class="bgh-mons">${(h.mons||[]).map(k=>`<img src="${spr(GD.M[k].dex)}" alt="">`).join('')}</span></div>`).join('');
  const R=gdShow(`<div class="bg gd">${gdTop('🛡️ 포켓몬 지킴이',{day:1})}
    <div class="bgh-hero gd-hero"><h2>폭주한 야생 포켓몬에게서 마을을 지켜라!</h2><p>적은 <b>다음에 칠 곳을 미리 보여 줘요</b>. 밀고, 당기고, 얼려서 공격을 빗나가게 하세요.<br>집이 부서지면 <b>마을 에너지</b>가 줄고, 0이 되면 원정 실패.</p></div>
    <div class="bgh-btns">${r?`<button type="button" class="bgbig" id="gdCont">이어하기 · ${r.act+1}막${r.region?' '+GD.REGIONS[r.region].name:''}</button>`:''}<button type="button" class="bgbig${r?' sub':''}" id="gdNew">${r?'새로 시작':'출발하기'}</button><button type="button" class="bgbig sub" id="gdRules">규칙</button></div>
    <div class="bgh-stats"><span>원정 <b>${st.runs}</b></span><span>완주 <b>${st.wins}</b></span><span>최고 <b>${st.best?st.best+'전':'-'}</b></span><span>떠난 포켓몬 <b>${st.lost||0}</b></span></div>
    ${hist?`<h3 class="bgh-t">최근 원정</h3><div class="bgh-list">${hist}</div>`:''}</div>`);
  gdBind(R);R.querySelector('#gdRules').onclick=gdRules;
  R.querySelector('#gdNew').onclick=()=>r?gdAsk('지금 원정을 그만두고 새로 시작할까요?',gdSquad):gdSquad();
  const c=R.querySelector('#gdCont');if(c)c.onclick=gdRoute;}
function gdAsk(msg,yes){const L=openLayer(`<div class="sheet"><p>${msg}</p><div class="btns"><button type="button" class="btn" data-close>아니요</button><button type="button" class="btn go" id="gdYes">네</button></div></div>`);L.querySelector('#gdYes').onclick=()=>{closeLayer();yes();};}
function gdRules(){openLayer(`<div class="sheet bgrules"><h3>🛡️ 포켓몬 지킴이 규칙</h3><ul>
  <li>원정: 1막 → 2막 → 3막. 막마다 지역을 고르고, 전투 2번 + 대장 전투 1번.</li>
  <li>전투는 4턴. 내 포켓몬 3마리가 차례마다 <b>이동 1번 + 기술 1번</b>(기술을 쓰기 전엔 이동을 되돌릴 수 있어요). 전투마다 "처음부터 다시" 1번.</li>
  <li>적 차례 순서: 불 → 적 공격(번호 순) → 새 적 등장 → 적 이동과 다음 공격 예고.</li>
  <li>예고된 공격은 적 위치를 기준으로 해요. 적을 밀면 공격하는 곳도 같이 옮겨져요. 직선 공격은 쏘는 순간 처음 닿는 것을 맞혀요.</li>
  <li>밀린 쪽이 막히면 부딪혀서 1 피해(둘 다). 집에 부딪히면 집이 부서져요.</li>
  <li>땅에서 나오려는 칸(⚠️) 위에 서 있으면 등장을 막고 1 피해를 받아요.</li>
  <li>집은 공격을 15% 확률로 버텨요. 마을 에너지는 원정 내내 이어져요.</li>
  <li>얼음: 못 움직이고 공격도 취소, 맞으면 피해 대신 녹아요. 모래바람 칸: 그 안에선 공격 못 해요. 불: 적 차례마다 1 피해. 실: 못 움직여요. 방어막: 한 번 막아요.</li>
  <li>효과가 굉장한 타입이면 피해 +1.</li>
  <li>체력이 0이 되면 쓰러져요. 쓰러진 채로 2번 더 맞으면 <b>야생으로 돌아가요</b>(원정에서 빠져요). 전투가 끝나면 쓰러진 포켓몬은 일어나요.</li>
  <li>보너스 목표를 해내면 ⭐. 막이 끝나면 ⭐으로 에너지나 기술 강화를 사요.</li></ul><div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);}
function gdRoute(){const r=GDS().run;if(!r)return gdHome();
  if(r.battle){gdBattle();if(r.battle.over)gdAfter();return;}if(r.pendBonus)return gdBonus();if(r.pendingLv&&r.pendingLv.length)return gdLevel();
  if(r.phase==='region')return gdRegion();if(r.phase==='pick')return gdPick();if(r.phase==='shop')return gdShop();return gdEnd();}

/* ---------- 대 고르기 · 해금 · 도전 단계 · 키우미집 명예 파트너 ---------- */
function gdUnlocked(sq){const st=GDS().stats||{};if(!sq.unlock)return true;if(sq.unlock.runs)return (st.runs||0)>=sq.unlock.runs;if(sq.unlock.wins)return (st.wins||0)>=sq.unlock.wins;return true;}
function gdNextUnl(st){st=st||GDS().stats||{};const locked=GD.SQUADS.filter(s=>s.unlock&&((s.unlock.runs&&(st.runs||0)<s.unlock.runs)||(s.unlock.wins&&(st.wins||0)<s.unlock.wins)));if(!locked.length)return null;
  const s=locked[0];if(s.unlock.runs)return{ic:'🛡️ ',name:s.name,n:st.runs||0,m:s.unlock.runs,how:`원정 ${s.unlock.runs}번`};return{ic:'🛡️ ',name:s.name,n:st.wins||0,m:s.unlock.wins,how:`원정 ${s.unlock.wins}번 완주`};}
function gdChalMax(){const S=GDS();return Math.min((GD.CHAL||[]).length-1,(S.stats&&S.stats.wins>0?Math.max(1,(S.bestChal||0)+1):0));}
/* (F9) 오늘의 씨앗: 날짜로 대와 지도가 정해진 원정 한 번 */
function gdDayItem(){const pool=GD.SQUADS.filter(gdUnlocked);const sq=pool[UI.daySeed('gd')%pool.length]||GD.SQUADS[0];
  return UI.dayItem({m:'gd',title:'포켓몬 지킴이',how:`오늘의 대 <b>${sq.name}</b> · 오늘은 누구나 같은 지도와 적이에요.`,start:(seed,day)=>{const go=()=>{const S=GDS();const u=GD.SQUADS.filter(gdUnlocked);S.run=GD.newRun((u[seed%u.length]||GD.SQUADS[0]).id,seed);S.run.day=day;save();gdRegion();};GDS().run?gdAsk('지금 원정을 그만두고 오늘의 원정을 시작할까요?',go):go();}});}
function gdSquad(){const S=GDS(),st=S.stats||{},hall=S.hall||[];let pick=GD.SQUADS[0].id,chal=0,mentorIdx=-1;const draw=()=>{
  const mxC=gdChalMax(),curSq=GD.SQUADS.find(s=>s.id===pick)||GD.SQUADS[0];
  const sqBtns=GD.SQUADS.map(s=>{const ok=gdUnlocked(s);const prog=s.unlock?(s.unlock.runs?`원정 ${st.runs||0}/${s.unlock.runs}`:`완주 ${st.wins||0}/${s.unlock.wins}`):'';
    return `<button type="button" class="gd-sq${s.id===pick?' on':''}${ok?'':' lock'}" data-sq="${s.id}" ${ok?'':'disabled'}><b>${ok?'':'🔒 '}${s.name}</b><span class="gd-sqm">${s.mons.map(k=>`<img src="${spr(GD.M[k].dex)}" alt="">`).join('')}</span><small>${ok?s.text:prog}</small></button>`;}).join('');
  const chalUI=`<div class="gd-chal"><b>🔥 도전 단계</b><div class="gd-chrow">${GD.CHAL.map(c=>`<button type="button" class="gd-chb${c.n===chal?' on':''}" data-ch="${c.n}" ${c.n>mxC?'disabled':''}>${c.n>mxC?'🔒':c.n}</button>`).join('')}</div><small>${GD.CHAL[chal].t}${chal>0?` · 코인 ×${(1+0.25*chal).toFixed(2).replace(/\.00$/,'')}`:''}</small></div>`;
  const hallUI=hall.length?`<div class="gd-hall"><b>🏠 키우미집 명예 파트너 <small>(대장에게 특성 전수)</small></b><div class="gd-hlist"><button type="button" class="gd-hb${mentorIdx<0?' on':''}" data-hi="-1">없음</button>${hall.map((h,i)=>`<button type="button" class="gd-hb${mentorIdx===i?' on':''}" data-hi="${i}"><img src="${spr(GD.M[h.k].dex)}" alt=""><span>${GD.M[h.k].name}<small>${GD.PERKS[h.perk]?GD.PERKS[h.perk].name:''}</small></span></button>`).join('')}</div></div>`:'';
  const R=gdShow(`<div class="bg gd">${gdTop('대 고르기')}
    <div class="gd-squads">${sqBtns}</div>
    <div class="gd-sqd">${curSq.mons.map(k=>{const m=GD.M[k],sk=GD.S[m.sk];return `<div class="gd-mrow"><img src="${spr(m.dex)}" alt=""><div><b>${m.name}</b> <small>${m.type} · 체력 ${m.hp} · 이동 ${m.move}${m.flying?' · 비행':''}</small><p><b>${sk.name}</b> — ${gdSkText(sk)}</p></div></div>`;}).join('')}</div>
    ${chalUI}${hallUI}
    <div class="bgh-btns"><button type="button" class="bgbig" id="gdGo">이 대로 출발</button></div></div>`);
  gdBind(R,gdHome);R.querySelectorAll('[data-sq]').forEach(b=>b.onclick=()=>{if(b.disabled)return;pick=b.dataset.sq;draw();});
  R.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{if(b.disabled)return;chal=+b.dataset.ch;draw();});
  R.querySelectorAll('[data-hi]').forEach(b=>b.onclick=()=>{mentorIdx=+b.dataset.hi;draw();});
  R.querySelector('#gdGo').onclick=()=>{const mt=mentorIdx>=0?hall[mentorIdx]:null;S.run=GD.newRun(pick,(Date.now()^Math.floor(Math.random()*1e9))>>>0,chal,mt);save();gdRegion();};};draw();}

/* ---------- 지역 · 전투 고르기 ---------- */
function gdStatus(r){return `<div class="gd-stat">${gdEnergy(r.energy)}<span>⭐ ${r.stars}</span><span class="gd-team">${r.mons.map(m=>`<img class="${m.lost?'lost':''}" src="${spr(GD.M[m.k].dex)}" alt="">`).join('')}</span></div>`;}
function gdRegion(){const r=GDS().run;const ch=GD.regionChoices(r);
  const R=gdShow(`<div class="bg gd">${gdTop(`${r.act+1}막 · 지역 고르기`)}${gdStatus(r)}
    <div class="gd-regs">${ch.map(id=>{const g=GD.REGIONS[id];const pool=Object.keys(g.pool).filter(k=>!GD.F[k].aura);return `<button type="button" class="gd-reg" data-rg="${id}" style="--bg:url(bg/${g.bg}.png)"><b>${g.name}</b><span>${pool.map(k=>`<img src="${spr(GD.F[k].dex)}" alt="">`).join('')}</span><small>대장: ${GD.F[g.boss].name}</small></button>`;}).join('')}</div></div>`);
  gdBind(R);R.querySelectorAll('[data-rg]').forEach(b=>b.onclick=()=>{GD.pickRegion(r,b.dataset.rg);save();gdPick();});}
function gdMini(map){return `<div class="gd-mini">${map.join('').split('').map(c=>`<i class="m${'.TsM~#LHC'.indexOf(c)}"></i>`).join('')}</div>`;}
function gdPick(){const r=GDS().run,g=GD.REGIONS[r.region];
  const R=gdShow(`<div class="bg gd">${gdTop(`${r.act+1}막 ${g.name} · ${r.bi+1}/3`)}${gdStatus(r)}
    <p class="gd-hint">${r.bi>=2?'지역 대장이 나타났어요!':'어느 마을을 지킬까요?'}</p>
    <div class="gd-offs">${r.offers.map((o,i)=>`<button type="button" class="gd-off${o.boss?' boss':''}" data-off="${i}">${gdMini(g.maps[o.map])}<div>${o.boss?`<b>👑 ${GD.F[g.boss].name}</b>`:''}<ul>${o.bonus.map(b=>`<li>⭐ ${GD.BONUS[b.k].text(b.n)}</li>`).join('')}</ul></div></button>`).join('')}</div></div>`);
  gdBind(R);R.querySelectorAll('[data-off]').forEach(b=>b.onclick=()=>{const B=GD.newBattle(r,r.offers[+b.dataset.off]);r.battle=B;save();GDU={sel:null,mode:null,prev:null,anim:false};gdBattle();});}

/* ---------- 전투 ---------- */
function gdCells(S,o={}){const thAll=GD.threats(S),th=o.focus?thAll.filter(t=>t.id===o.focus):thAll,thm={},ordm={};th.forEach(t=>{const k=t.y*8+t.x;thm[k]=(thm[k]||0)+(t.dmg||0)+(t.dmg?0:.01);(ordm[k]||(ordm[k]=[])).push(t.ord);});
  /* (C5) 예상 피해: 적 차례를 복사본에서 미리 돌린 결과 (같은 칸이면 합친 숫자) */
  const fc=o.fc||null,risk=new Set(fc?fc.risk:[]);
  const set=a=>new Set((a||[]).map(([x,y])=>y*8+x));const rs=set(o.reach),ts=set(o.tg),ds=set(o.deploy),hl=set(o.hl),sp=set((S.spawns||[]).map(s=>[s.x,s.y]));
  let h='';for(let y=0;y<8;y++)for(let x=0;x<8;x++){const k=y*8+x,t=S.tiles[k],u=GD.unitAt(S,x,y);
    const cls=['gdc','t-'+t.k];if(t.fire)cls.push('fire');if(t.smoke)cls.push('smoke');if(t.ice)cls.push('iced');if(t.k==='rock'&&t.hp===1)cls.push('cracked');
    if(o.focus&&thAll.some(t=>t.x===x&&t.y===y)&&thm[k]==null)cls.push('dimth');
    if(rs.has(k))cls.push('reach');if(ts.has(k))cls.push('tg');if(ds.has(k))cls.push('dep');if(hl.has(k))cls.push('hl');if(thm[k]!=null)cls.push('th');
    let inner=(t.k==='house'?'<span class="gdi">🏠</span>':t.k==='center'?'<span class="gdi">🏥</span>':t.k==='ruin'?'<span class="gdi">🧱</span>':t.k==='forest'?'<span class="gdi">🌲</span>':t.k==='rock'?'<span class="gdi">🪨</span>':'');
    if(t.ice&&GD.isBld(t))inner+='<span class="gdst">❄️</span>';
    if(sp.has(k)&&!u)inner+='<span class="gdsp">⚠️</span>';
    if(u){const me=u.side==='me',d=GD.defOf(u);const st=[u.st.fire&&'🔥',u.st.ice&&'❄️',u.st.web&&'🕸️',u.st.shield&&'🛡️',u.st.burrow&&'🕳️'].filter(Boolean).join('');
      const pips=u.down?`<i class="gdz">${'♥'.repeat(Math.max(0,u.spirit))}</i>`:`<i class="gdhp">${Array.from({length:u.max},(_,i)=>`<b class="${i<u.hp?'on':''}"></b>`).join('')}</i>`;
      const it=!me&&u.intent&&!u.st.ice&&!t.smoke?`<em class="gdord">${u.intent.ord}${'↑→↓←'[u.intent.dir]}</em>`:'';
      inner+=`<div class="gdu ${me?'me':'foe'}${me&&(risk.has(u.id)||(u.down&&u.spirit<=1))?' risk':''}${!me&&o.focus&&o.focus!==u.id?' dimu':''}${u.down?' down':''}${u.alpha?' alpha':''}${d.boss?' boss':''}${o.sel===u.id?' sel':''}${me&&(u.acted||u.down)?' done':''}"><img src="${spr(d.dex)}" alt="">${pips}${st?`<span class="gdst">${st}</span>`:''}${it}${d.aura?'<span class="gdaura">✦</span>':''}</div>`;}
    if(fc){const d=fc.cells[x+','+y];if(d&&(!o.focus||thm[k]!=null))inner+=`<span class="gddmg">${d}</span>`;}else if(thm[k]!=null&&thm[k]>=1)inner+=`<span class="gddmg">${Math.floor(thm[k])}</span>`;
    if(ordm[k])inner+=`<span class="gdthord">${[...new Set(ordm[k])].sort((a,b)=>a-b).join('')}</span>`;
    if(o.pv){const p=o.pv[x+','+y];if(p)inner+=p;}
    h+=`<button type="button" class="${cls.join(' ')}" data-c="${x},${y}">${inner}</button>`;}
  return h;}
/* (C4) 미리보기 표시: 대상별 피해 숫자 · 밀린 방향 화살표 · 이번 적 공격 중 막히는 칸 방패 */
function gdPvMarks(B,P,fcP){const m={},add=(x,y,h)=>{const k=x+','+y;m[k]=(m[k]||'')+h;},AR='↑→↓←';
  B.units.forEach(u=>{if(u.gone)return;const v=P.units.find(q=>q.id===u.id);if(!v){add(u.x,u.y,'<span class="gdpv d">💨</span>');return;}
    const d=(u.hp||0)-(v.hp||0);if(v.x!==u.x||v.y!==u.y){const dx=Math.sign(v.x-u.x),dy=Math.sign(v.y-u.y);const dir=dy<0?0:dx>0?1:dy>0?2:3;add(v.x,v.y,`<span class="gdpv a">${AR[dir]}</span>`);}
    if(d>0)add(v.x,v.y,`<span class="gdpv d">−${d}</span>`);if(v.gone)add(v.x,v.y,'<span class="gdpv d">💨</span>');});
  B.tiles.forEach((t,i)=>{const d=(t.hp||0)-(P.tiles[i].hp||0);if(d>0&&GD.isBld(t))add(i%8,Math.floor(i/8),`<span class="gdpv d">−${d}</span>`);});
  const fcB=GD.forecast(B);Object.entries(fcB.cells).forEach(([k,d])=>{if((fcP.cells[k]||0)<d){const[x,y]=k.split(',').map(Number);add(x,y,'<span class="gdpv s">🛡️</span>');}});
  return m;}
/* (C4) 이동 되돌리기: 이동 직전 상태를 통째로 기억(난수가 쓰였으면 불가) · 턴마다 1번 */
function gdUndoOk(B){const U=GDU.undo;return!!(U&&U.turn===B.turn&&!U.used&&U.rs===B.rs&&B.phase==='player');}
function gdBattle(){UI.openMode('gd');const r=GDS().run,B=r.battle;if(!B)return gdRoute();B.anim=1;
  const S=GDU.prev?GDU.prevState:B,sel=GDU.sel&&B.units.find(u=>u.id===GDU.sel);
  const o={sel:GDU.sel,focus:GDU.focus||null};
  if(B.phase==='player'&&!GDU.anim){o.fc=GD.forecast(S);if(GDU.prev)o.pv=gdPvMarks(B,S,o.fc);}
  if(B.phase==='deploy')o.deploy=GD.deployTiles(B);
  else if(sel&&!GDU.prev&&B.phase==='player'){if(GDU.mode==='move'&&!sel.moved&&!sel.acted&&!sel.down)o.reach=GD.reach(B,sel).filter(([x,y])=>x!==sel.x||y!==sel.y);
    if(GDU.mode==='tg'&&GD.canUse(B,sel))o.tg=GD.targets(B,sel).map(t=>[t.x,t.y]);}
  if(GDU.prev)o.tg=[[GDU.prev.x,GDU.prev.y]];
  const g=GD.REGIONS[B.region],tl=B.phase==='deploy'?'배치':`${B.turn}/${GD.R.turns}턴`;
  const mons=B.units.filter(u=>u.side==='me');
  const cards=mons.map(u=>{const d=GD.defOf(u),sk=GD.skillOf(B,u);return `<button type="button" class="gd-card${GDU.sel===u.id?' on':''}${u.gone?' lost':u.down?' down':''}${u.acted?' done':''}" data-mc="${u.id}"><img src="${spr(d.dex)}" alt=""><b>${d.name}</b><small>${u.gone?'야생으로':u.down?'쓰러짐':`♥${u.hp}/${u.max}`}</small><i>${u.off&&B.phase==='deploy'?'배치 전':u.acted?'완료':u.moved?'기술 남음':''}</i></button>`;}).join('');
  let info='',btns='';
  if(B.phase==='deploy'){const left=mons.filter(u=>u.off&&!u.gone);info=left.length?`<b>${GD.defOf(left[0]).name}</b>을(를) 놓을 칸(초록)을 누르세요.`:'모두 놓았어요. 놓은 포켓몬을 누르면 다시 놓을 수 있어요.';
    btns=`<button type="button" class="btn" id="gdAuto">자동 배치</button><button type="button" class="btn go" id="gdStart" ${left.length?'disabled':''}>전투 시작</button>`;}
  else if(GDU.prev){info=`<b>미리보기</b> — 이대로 쓸까요?`;btns=`<button type="button" class="btn" id="gdPvNo">취소</button><button type="button" class="btn go" id="gdPvOk">기술 쓰기</button>`;}
  else if(sel){const d=GD.defOf(sel),sk=GD.skillOf(B,sel);
    info=`<b>${d.name}</b> ♥${sel.hp}/${sel.max} · 이동 ${sel.move}${d.flying?' · 비행':''}<br><b>${sk.name}</b> — ${gdSkText(sk)}${sel.down?'<br>쓰러져 있어요.':!GD.canUse(B,sel)&&!sel.acted?'<br><small>지금 칸에서는 기술을 쓸 수 없어요</small>':''}`;
    btns=`${gdUndoOk(B)&&GDU.undo.id===sel.id&&!sel.acted?'<button type="button" class="btn gdundo" id="gdUndo" aria-label="이동 되돌리기">↶</button>':''}${!sel.acted&&!sel.down?`<button type="button" class="btn${GDU.mode==='tg'?' on':''}" id="gdMode">${GDU.mode==='tg'?'🦶 이동':'✨ '+sk.name}</button>`:''}<button type="button" class="btn go" id="gdEnd">턴 끝</button>`;}
  else{info=B.phase==='player'?'내 포켓몬을 눌러 움직이고 기술을 쓰세요. 적이나 칸을 누르면 설명이 나와요.':'';btns=`<button type="button" class="btn" id="gdReset" ${B.resetLeft?'':'disabled'}>↺ 처음부터 다시 (${B.resetLeft})</button><button type="button" class="btn go" id="gdEnd">턴 끝</button>`;}
  const R=gdShow(`<div class="bg gd gdb">${gdTop(`${g.name}${B.boss?' 👑':''}`,{chips:[{k:'gd-en',ic:'⚡',v:`${S.energy}/${GD.R.energyMax}`,n:S.energy},{k:'gd-turn',ic:'turn',v:tl},{k:'gd-st',ic:'star',v:r.stars,n:r.stars}]})}
    <div class="gd-subbar"><div class="gd-bonus">${B.bonus.map(b=>`<span>⭐ ${GD.BONUS[b.k].text(b.n)}</span>`).join('')}</div>${UI.speedBtn().replace('class="uispd"','class="uispd inl"')}</div>
    <div class="gdboard${GDU.prev?' pv':''}" style="--bgimg:url(bg/${g.bg}.png)">${gdCells(S,o)}</div>
    <div class="gd-cards">${cards}</div>
    <div class="gd-info">${info}</div><div class="gd-btns">${btns}</div></div>`);
  gdBind(R);
  R.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const[x,y]=b.dataset.c.split(',').map(Number);gdTap(x,y);});
  R.querySelectorAll('[data-mc]').forEach(b=>b.onclick=()=>{const u=B.units.find(x=>x.id===+b.dataset.mc);if(!u||u.gone)return;if(B.phase==='deploy'){GDU.sel=u.id;gdBattle();return;}gdSelect(u);});
  const $b=id=>R.querySelector(id);
  if($b('#gdAuto'))$b('#gdAuto').onclick=()=>{GD.autoDeploy(B);save();gdBattle();};
  if($b('#gdStart'))$b('#gdStart').onclick=()=>{GD.startBattle(B);GDU.sel=null;save();SND.turn&&SND.turn();gdBattle();};
  if($b('#gdPvNo'))$b('#gdPvNo').onclick=()=>{GDU.prev=null;gdBattle();};
  if($b('#gdPvOk'))$b('#gdPvOk').onclick=gdDoAct;
  if($b('#gdUndo'))$b('#gdUndo').onclick=()=>{if(!gdUndoOk(B))return gdBattle();const U=GDU.undo,snap=B.snap,st=JSON.parse(U.s);Object.keys(B).forEach(k=>delete B[k]);Object.assign(B,st);B.snap=snap;U.used=1;GDU.sel=U.id;GDU.mode='move';GDU.prev=null;save();gdBattle();};
  if($b('#gdMode'))$b('#gdMode').onclick=()=>{GDU.mode=GDU.mode==='tg'?'move':'tg';gdBattle();};
  if($b('#gdReset'))$b('#gdReset').onclick=()=>gdAsk('이번 턴을 처음부터 다시 할까요? (전투마다 한 번)',()=>{GD.resetTurn(B);GDU.sel=null;save();gdBattle();});
  if($b('#gdEnd'))$b('#gdEnd').onclick=()=>{const left=mons.filter(u=>GD.alive(u)&&!u.down&&!u.acted&&!u.moved);const e=$b('#gdEnd');
    if(left.length){if(!e.classList.contains('arm')){e.dataset.t=e.textContent;e.textContent=`${left.length}마리 남음 · 한 번 더`;UI.later(()=>{if(e.isConnected&&e.dataset.t)e.textContent=e.dataset.t;},2000);}UI.armTap(e,gdEndTurn);}else gdEndTurn();};
  gdFloat(R,B);}
function gdSelect(u){const B=GDS().run.battle;GDU.focus=null;if(GDU.sel===u.id){GDU.mode=GDU.mode==='move'?'tg':'move';}else{GDU.sel=u.id;GDU.mode=u.moved||u.acted?'tg':'move';}GDU.prev=null;gdBattle();}
function gdTap(x,y){if(GDU.anim)return;const r=GDS().run,B=r.battle;const u=GD.unitAt(B,x,y),t=GD.tile(B,x,y);
  if(B.phase==='deploy'){if(u&&u.side==='me'){GDU.sel=u.id;gdBattle();return;}
    if(GD.deployTiles(B).some(([a,b])=>a===x&&b===y)){const mons=B.units.filter(m=>m.side==='me'&&!m.gone);const m=(GDU.sel&&mons.find(m=>m.id===GDU.sel))||mons.find(m=>m.off);if(m){GD.deploy(B,m,x,y);GDU.sel=(mons.find(q=>q.off)||{}).id||null;save();gdBattle();}}return;}
  if(B.phase!=='player')return;
  if(GDU.prev){if(GDU.prev.x===x&&GDU.prev.y===y)return gdDoAct();GDU.prev=null;}
  const sel=GDU.sel&&B.units.find(q=>q.id===GDU.sel);
  if(sel&&GDU.mode==='tg'&&GD.canUse(B,sel)){const tg=GD.targets(B,sel).filter(o=>o.x===x&&o.y===y);
    if(tg.length){GDU.prev=tg[0];GDU.prevState=GD.preview(B,sel,tg[0]);gdBattle();return;}}
  if(sel&&GDU.mode==='move'&&!sel.moved&&!sel.acted&&GD.reach(B,sel).some(([a,b])=>a===x&&b===y)&&(x!==sel.x||y!==sel.y)){const pre=JSON.stringify(Object.assign({},B,{snap:null})),rs0=B.rs,used=GDU.undo&&GDU.undo.turn===B.turn&&GDU.undo.used;
    GD.move(B,sel,x,y);GDU.undo=B.rs===rs0&&!used?{s:pre,rs:B.rs,turn:B.turn,id:sel.id}:(used?GDU.undo:null);GDU.mode='tg';SND.card&&SND.card();save();gdBattle();return;}
  if(u&&u.side==='me'){gdSelect(u);return;}
  if(u){if(GDU.focus===u.id){GDU.focus=null;gdBattle();gdFoeInfo(B,u);return;}GDU.focus=u.id;gdBattle();const I=$('#rogue .gd-info');if(I){const sk=GD.skillOf(B,u);I.innerHTML=`<b>${GD.nameOf(u)}</b> ♥${u.hp}/${u.max}${u.intent&&!u.st.ice?` · 🎯 ${u.intent.ord}번째 ${GD.DIRN[u.intent.dir]}`:''}${sk?` · ${sk.name}`:''} <small>(한 번 더 누르면 자세히)</small>`;}return;}
  GDU.sel=null;GDU.prev=null;GDU.focus=null;gdBattle();
  const sp=B.spawns.some(s=>s.x===x&&s.y===y),th=GD.threats(B).filter(q=>q.x===x&&q.y===y);
  const msg=[GD_TNAME[t.k]||'',t.fire?'불타는 칸 (들어서면 불이 붙어요)':'',t.smoke?'모래바람 (안에서는 공격 못 해요)':'',sp?'⚠️ 다음 적 차례에 적이 나와요. 위에 서 있으면 막아요(1 피해).':'',th.length?`🎯 ${th.map(q=>q.ord+'번').join(', ')} 공격이 와요`:''].filter(Boolean).join('<br>');
  const I=$('#rogue .gd-info');if(I)I.innerHTML=msg;}
function gdFoeInfo(B,u){const d=GD.defOf(u),sk=GD.skillOf(B,u);
  openLayer(`<div class="sheet gdfoe"><div class="gdfh"><img src="${spr(d.dex)}" alt=""><div><h3>${GD.nameOf(u)}</h3><small>${d.type} · ♥${u.hp}/${u.max} · 이동 ${d.move}${d.flying?' · 비행':''}${d.massive?' · 무거움(물·구멍에 안 빠져요)':''}${d.noPush?' · 밀리지 않아요':''}</small></div></div>
    <p>${sk?`<b>${sk.name}</b> — ${gdSkText(sk)}`:`<b>오라</b> — ${GD.AURA[d.aura]}`}</p>${d.burrow?'<p>맞고 살아남으면 땅속으로 숨어요(그 차례 공격 취소, 다음 예고 전까지 맞지 않아요).</p>':''}
    ${u.intent&&!u.st.ice?`<p>🎯 ${u.intent.ord}번째로 ${GD.DIRN[u.intent.dir]} 방향 공격 예정</p>`:''}<div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);}
function gdDoAct(){const r=GDS().run,B=r.battle,u=B.units.find(q=>q.id===GDU.sel);const o=GDU.prev;GDU.prev=null;if(!u||!o)return gdBattle();
  if(GD.act(B,u,o)){if(GDU.undo&&!GDU.undo.used)GDU.undo=null;const hits=B.fx.filter(f=>f.t==='hit');if(hits.length)SND.hit(Math.max(...hits.map(h=>h.n)));if(B.fx.some(f=>f.t==='calm'))SND.cry&&SND.cry(gdDex(u));GDU.mode=null;GDU.sel=null;}
  save();gdBattle();if(B.over)gdAfter();}
/* 맞은 숫자 띄우기 */
function gdFloat(R,B){const bd=R.querySelector('.gdboard');if(!bd||!B.fx||!B.fx.length)return;
  B.fx.forEach((f,i)=>{if(!('x' in f))return;const c=bd.querySelector(`[data-c="${f.x},${f.y}"]`);if(!c)return;const txt=f.t==='hit'?(f.n?`−${f.n}`:''):f.t==='calm'?'💨':f.t==='bld'?'💥':f.t==='resist'?'버팀!':f.t==='block'?'막음!':f.t==='shield'?'🛡️':f.t==='thaw'?'❄️':f.t==='ice'?'❄️':f.t==='lost'?'🍃':f.t==='down'?'💫':'';
    if(!txt)return;UI.float(c,txt,{tag:'span',cls:'gdfloat',delay:(i*0.06)+'s'});});
  B.fx=[];}
/* 적 차례: 한 단계씩 보여 주기 */
function gdEndTurn(){const r=GDS().run,B=r.battle;GDU.sel=null;GDU.prev=null;GDU.focus=null;GDU.undo=null;const pre=GD.lite(B);GD.endTurn(B);const sum=GD.sideLoss(pre,B),blk=(B.fx||[]).filter(f=>f.t==='block'||f.t==='shield');const frames=B.frames||[];B.frames=[];save();
  GDU.anim=true;let i=0;const g=GD.REGIONS[B.region];
  const step=()=>{if(i>=frames.length||!$('#rogue .gdb')){GDU.anim=false;gdBattle();
      /* (C5) 요약 띠 + 막은 칸 반짝임 */
      const bd=$('#rogue .gdboard');if(bd&&blk.length){blk.forEach(f=>{const c=bd.querySelector(`[data-c="${f.x},${f.y}"]`);if(c){c.classList.add('gdblk');UI.later(()=>c.classList.remove('gdblk'),700);}});UI.shake&&UI.shake(bd,3,{dur:220});}
      if($('#rogue .gdb'))UI.band(`🛡️ 막음 ${blk.length} · 💥 피해 ${sum.dmg} · 🍃 잃음 ${sum.lost}`,sum.lost?'warn':sum.dmg?'info':'ok',{onTap:gdLogSheet});
      if(!B.over&&blk.length&&!sum.dmg&&!sum.lost)UI.celebrate(2,{el:bd,num:'🛡️ 피해 0!',color:'#6fb8ff'}); // (G1)
      if(B.over)gdAfter();else SND.turn&&SND.turn();return;}
    const f=frames[i++],S=JSON.parse(f.s);const bd=$('#rogue .gdboard');if(bd){bd.innerHTML=gdCells(S,{hl:f.hl});}
    const I=$('#rogue .gd-info');if(I)I.innerHTML=`<b>${esc(f.cap)}</b>`;const top=$('#rogue .gden');if(top)top.outerHTML=gdEnergy(S.energy);
    if(f.hl&&f.hl.length&&i%2===0)SND.hit(2);
    UI.later(step,UI.t(f.hl&&f.hl.length?520:380));};
  const bt=$('#rogue .gd-btns');if(bt)bt.innerHTML='';step();}
/* 전투 끝 */
function gdAfter(){const S=GDS(),r=S.run,B=r.battle;if(!B||!B.over)return;
  const logs={t:`${r.act+1}막 ${GD.REGIONS[B.region].name}${B.boss?' 대장':''} · ${B.over==='win'?'지킴':'실패'}`,l:B.log.slice(-400)};
  r.logs=(r.logs||[]).concat([logs]).slice(-3);
  const res=GD.finishBattle(r,B);save();
  const rows=res.bonus.map(b=>`<li class="${b.ok?'ok':'no'}">${b.ok?'⭐':'✗'} ${GD.BONUS[b.k].text(b.n)}</li>`).join('');
  const lost=res.lost.map(k=>`<span>🍃 ${GD.M[k].name}이(가) 야생으로 돌아갔어요</span>`).join('');
  if(res.win)SND.win();else SND.lose();
  const L=UI.resultSheet({cls:'gdres',big:res.win?(r.result==='lose'?'원정 실패…':'마을을 지켰다!'):'원정 실패…',
    body:`${gdRecap(r,B)}<p>쫓아낸 적 ${B.st.kills} · 마을 피해 ${B.st.town} · 남은 에너지 ${r.energy}</p>${rows?`<ul class="gd-bl">${rows}</ul>`:''}
    <div class="reward">${res.stars?`<span>⭐ +${res.stars}</span>`:''}${res.pick?`<span>🎁 보상 고르기 ${res.pick}</span>`:''}${res.energy?`<span>⚡ 에너지 +${res.energy}</span>`:''}${res.lv.map(mi=>`<span>⬆️ ${GD.M[r.mons[mi].k].name} 레벨 업</span>`).join('')}${lost}</div>`,
    btns:`<button type="button" class="btn" id="gdRl">📜 기록</button><button type="button" class="btn go" id="gdRn">계속 ›</button>`});
  if(res.win)UI.later(()=>B.st.town===0?UI.celebrate(3,{num:'🏠 마을 무사!'}):res.stars?UI.celebrate(2,{num:`⭐ +${res.stars}`,color:'#ffd86b'}):0,300); // (G1)
  L.querySelector('#gdRl').onclick=gdLogSheet;L.querySelector('#gdRn').onclick=()=>{closeLayer();if(r.phase==='over')return gdEnd();gdRoute();};}
/* (F8) 보너스 보상: 2개 중 하나 */
function gdBonus(){const r=GDS().run,live=r.mons.filter(m=>!m.lost);
  const R=gdShow(`<div class="bg gd">${gdTop('보너스 보상')}<div class="gd-lv"><h2>🎁 보너스 목표 달성!</h2><p>하나를 고르세요${r.pendBonus>1?` · 남은 ${r.pendBonus}`:''}</p></div>
    <div class="bgh-btns"><button type="button" class="bgbig sub" data-bp="star"><b>⭐ 별 +1</b><small> 지금 ⭐ ${r.stars}</small></button>
    <button type="button" class="bgbig sub" data-bp="xp"><b>📈 경험치 +${GD.TUNING.bonusXp}</b><small> ${live.map(m=>GD.M[m.k].name).join(' · ')}</small></button></div></div>`);
  gdBind(R);R.querySelectorAll('[data-bp]').forEach(b=>b.onclick=()=>{GD.bonusPick(r,b.dataset.bp);save();gdRoute();});}
/* 레벨 업: 3개 중 하나 */
function gdLevel(){const r=GDS().run,mi=r.pendingLv[0],m=r.mons[mi],ch=GD.lvChoices(r,mi);
  const R=gdShow(`<div class="bg gd">${gdTop('레벨 업!')}<div class="gd-lv"><img src="${spr(GD.M[m.k].dex)}" alt=""><h2>${GD.M[m.k].name} Lv${m.lv}</h2><p>하나를 고르세요</p></div>
    <div class="bgh-btns">${ch.map(k=>`<button type="button" class="bgbig sub" data-pk="${k}"><b>${GD.PERKS[k].name}</b><small> ${GD.PERKS[k].text}</small></button>`).join('')}</div></div>`);
  gdBind(R);R.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{GD.applyPerk(r,mi,b.dataset.pk);save();gdRoute();});}
/* 막 사이 상점 */
function gdShop(){const r=GDS().run,c=GD.R.shop,upC=c.upgrade+((r.chal||0)>=4?1:0);
  const R=gdShow(`<div class="bg gd">${gdTop(`${r.act}막 끝 · 보급`)}${gdStatus(r)}
    <div class="gd-shop"><button type="button" class="gd-buy" id="gdBuyE" ${r.stars>=c.energy&&r.energy<GD.R.energyMax?'':'disabled'}><b>⚡ 마을 에너지 +1</b><small>⭐${c.energy}</small></button>
    ${r.mons.map((m,i)=>{const sk=GD.S[GD.M[m.k].sk];return `<button type="button" class="gd-buy" data-up="${i}" ${!m.lost&&!m.up&&r.stars>=upC&&sk.up?'':'disabled'}><img src="${spr(GD.M[m.k].dex)}" alt=""><b>${sk.name} 강화</b><small>${m.lost?'떠났어요':m.up?'강화함':`${sk.up?sk.up.name:''} · ⭐${upC}`}</small></button>`;}).join('')}</div>
    <div class="bgh-btns"><button type="button" class="bgbig" id="gdNext">다음 막으로</button></div></div>`);
  gdBind(R);R.querySelector('#gdBuyE').onclick=()=>{if(GD.shopBuy(r,'energy')){save();gdShop();}};
  R.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{if(GD.shopBuy(r,'upgrade',+b.dataset.up)){save();gdShop();}});
  R.querySelector('#gdNext').onclick=()=>{GD.leaveShop(r);save();gdRegion();};}
/* 원정 끝 */
/* (G2) 전투 끝 되짚기: 막은 공격 수, 지킨 집 수(남은 집/전체), 잃은 포켓몬은 회색 얼굴 */
function gdRecap(r,B){const bl=B.tiles.filter(t=>t.k==='house'||t.k==='center').length,ru=B.tiles.filter(t=>t.k==='ruin').length;
  return `<div class="gdrecap"><span class="b">🛡️ <b>${B.st.blocked||0}</b></span><span>🏠 <b>${bl}</b>/${bl+ru}</span><span class="gdrc-team">${r.mons.map(m=>`<img class="${m.lost?'lost':''}" src="${spr(GD.M[m.k].dex)}" alt="">`).join('')}</span></div>`;}
function gdEnd(){const S=GDS(),r=S.run;if(!r)return gdHome();const win=r.result==='win',sq=GD.SQUADS.find(s=>s.id===r.squad)||GD.SQUADS[0],chal=r.chal||0;
  if(!r.paid){r.paid=1;if(r.day)UI.dayRec('gd',r.day,r.stats.battles+(win?100:0),`${sq.name} · ${r.stats.battles}전${win?' · 완주':''}`);const C=GD.TUNING.coin,base=r.stats.battles*C.battle+(win?C.win:0)+r.stars*C.star,coin=Math.round(base*(1+0.25*chal));r.coin=coin;SAVE.coins+=coin;if(typeof missionEvent==='function'){missionEvent('gd',1);missionEvent('gdwin',r.stats.battles||0);missionEvent('gdkill',r.stats.kills||0);}
    const st=S.stats;const sw=S.sqWin||(S.sqWin={});r.recog=[st.runs>0&&r.stats.battles>st.best?{k:'best',t:`${r.stats.battles}전`}:null,win&&!sw[r.squad]?{k:'first',t:'이 편성 완주'}:null].filter(Boolean);if(win){sw[r.squad]=1;S.bestChal=Math.max(S.bestChal||0,chal);} /* (G3) */
    st.runs++;if(win)st.wins++;st.best=Math.max(st.best,r.stats.battles);st.lost=(st.lost||0)+r.stats.lost;
    statLog({m:'gd',sq:r.squad,ch:chal,w:win?1:0,act:r.act+(win?0:1),bt:r.stats.battles,e:r.energy,lost:r.stats.lost,k:r.stats.kills,town:r.stats.town});save();}
  const survivors=win?r.mons.filter(m=>!m.lost&&Object.keys(m.perks||{}).length>0):[];
  const retireHTML=survivors.length&&!r.retired?`<div class="gd-retire"><b>🏠 키우미집 명예 파트너 등록 <small>(1마리 선택, 특성 전수)</small></b><div class="gd-hlist">${survivors.map((m,i)=>{const pk=Object.keys(m.perks)[0];return `<button type="button" class="gd-hb" data-ret="${i}"><img src="${spr(GD.M[m.k].dex)}" alt=""><span>${GD.M[m.k].name}<small>${GD.PERKS[pk]?GD.PERKS[pk].name:pk}</small></span></button>`;}).join('')}</div></div>`:r.retired?`<p class="gd-hint">🏠 ${GD.M[r.retired].name}이(가) 키우미집 명예 파트너로 등록됐어요!</p>`:'';
  const unl=typeof gdNextUnl==='function'&&UI.unlBar?UI.unlBar(gdNextUnl(S.stats)):'';
  const R=gdShow(`<div class="bg gd">${gdTop(win?'🏆 원정 완주!':'원정 끝')}
    <div class="gd-endh">${UI.recBadges(r.recog)}<div class="big">${win?'마을을 모두 지켰어요!':`${Math.min(r.act+1,3)}막에서 멈췄어요`}</div><p>${sq.name}${chal?` · 🔥도전 ${chal}`:''} · ${r.stats.battles}전 · 쫓아낸 적 ${r.stats.kills} · 마을 피해 ${r.stats.town}</p>
      <div class="gd-team big">${r.mons.map(m=>`<span class="${m.lost?'lost':''}"><img src="${spr(GD.M[m.k].dex)}" alt=""><small>${GD.M[m.k].name} Lv${m.lv}${m.lost?' · 야생으로':''}</small></span>`).join('')}</div></div>
    ${unl}${retireHTML}
    <div class="reward ar-reward"><span>🪙 +${r.coin}${chal?` (×${(1+0.25*chal).toFixed(2).replace(/\.00$/,'')})`:''}</span></div>
    <div class="bgh-btns"><button type="button" class="bgbig" id="gdFin">끝내기</button></div></div>`);
  gdBind(R);
  R.querySelectorAll('[data-ret]').forEach(b=>b.onclick=()=>{const m=survivors[+b.dataset.ret];if(!m)return;const pk=Object.keys(m.perks)[0];S.hall=(S.hall||[]).filter(h=>!(h.k===m.k&&h.perk===pk));S.hall.unshift({k:m.k,perk:pk,lv:m.lv});S.hall=S.hall.slice(0,6);r.retired=m.k;save();gdEnd();});
  R.querySelector('#gdFin').onclick=()=>{gdRecPut(UI.recAdd,r.squad,Math.min(r.act+1,3),win,r.stats.battles);S.hist.unshift({win:win?1:0,squad:r.squad,chal,act:Math.min(r.act+1,3),battles:r.stats.battles,energy:r.energy,lost:r.stats.lost,mons:r.mons.filter(m=>!m.lost).map(m=>m.k),t:Date.now(),logs:r.logs||[]});
    S.hist.length=Math.min(S.hist.length,LIMITS.hist);trimLogs(SAVE);S.run=null;save();gdHome();};}
/* (D1) 기록판: 편성 × 막 (깸 = 그 막을 넘김) */
function gdRecPut(add,sq,act,win,bt){for(let c=1;c<=act;c++){const ok=c<act||!!win;if(add===UI.recAdd)add('gd',sq,c,{win:ok,v:bt,t:`${bt}전`});else add(sq,c,{win:ok,v:bt,t:`${bt}전`});}}
function gdRecBoard(){const S=GDS();UI.recBoard({m:'gd',title:'지킴이 기록판',sub:'편성 × 막 · 별 = 그 막을 지킴',
  rows:GD.SQUADS.map(s=>({id:s.id,name:s.name,img:spr(GD.M[s.mons[0]].dex)})),cols:[1,2,3].map(i=>({id:i,t:i+'막'})),
  fill:F=>S.hist.forEach(h=>gdRecPut(F.put,h.squad,h.act,h.win,h.battles))});}
/* 📜 기록: 지금 전투 + 최근 3전투 (원정이 끝났으면 지난 원정) */
function gdLogSheet(){const S=GDS(),r=S.run,tabs=[];if(r&&r.battle)tabs.push({t:'이번 전투',l:r.battle.log});((r&&r.logs)||(S.hist[0]&&S.hist[0].logs)||[]).slice().reverse().forEach(x=>tabs.push(x));
  return UI.logSheet({h:'📜 전투 기록',cls:'arlog',bodyCls:'loglist',tabs,line:t=>/^— /.test(t)?`<div class="lg-turn">${esc(t)}</div>`:`<div>${esc(t)}</div>`,label:(x,i)=>x.t==='이번 전투'?'이번 전투':`지난 ${i+(tabs[0]&&tabs[0].t==='이번 전투'?0:1)}`,title:x=>x.t!=='이번 전투'?x.t:''});}
