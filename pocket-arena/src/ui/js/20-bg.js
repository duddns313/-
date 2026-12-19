/* ============================================================
   포켓몬 전장 화면 — 트레이너 고르기 · 상점(사기·팔기·새로고침·얼리기·등급) · 진 · 손 · 진화 보상 · 전투 보기 · 순위
   규칙은 bg.js(BG). 한 판(G)은 순수 데이터라 SAVE.bg.game 에 그대로 저장한다. 화면 그릇은 #rogue 를 같이 쓴다.
   ============================================================ */
const BGS=()=>SAVE.bg||(SAVE.bg={game:null,stats:{games:0,first:0,top4:0,best:0},hist:[]});
let BGsel=null,BGplace=null,BGbusy=false;
const bgMe=()=>BG.G.players[0];
const bgWait=ms=>UI.wait(ms);
function bgShow(html,music){const R=$('#rogue');$('#home').hidden=true;$('#game').hidden=true;$('#editor').hidden=true;R.hidden=false;R.innerHTML=html;fixImgs();SND.music(music||'route');return R;}
function bgExit(){BGsel=null;BGplace=null;BGbusy=false;const R=$('#rogue');R.hidden=true;R.innerHTML='';showHome('battle');}
const bgTrOf=id=>BG.TRAINERS.find(x=>x.id===id)||BG.TRAINERS[0];
const bgTrImg=id=>`trainers/${bgTrOf(id).img.slice(3)}.png`;
const bgType=t=>BG.TYPES[t]||{name:'노말',icon:'⚪',color:'#a8a878'};
const bgRo=w=>{const k=w.charCodeAt(w.length-1)-0xAC00;return k<0||k>11171||k%28===0||k%28===8?'로':'으로';};
const BG_TRIG={play:['📣','등장'],dr:['💀','쓰러지면'],end:['⏳','턴 끝'],soc:['🔔','전투 시작'],atk:['🗡️','공격할 때'],hurt:['🛡️','맞으면'],kill:['🏆','쓰러뜨리면'],avenge:['😤','원수 갚기'],playType:['➕','같은 타입'],sell:['💰','팔면'],evo:['✨','진화 때'],aura:['🌟','늘'],reborn:['🔁','되살면']};
const bgTrig=m=>{const f=BG.CARD[m.id].fx;return f?Object.keys(f).filter(k=>BG_TRIG[k]).map(k=>BG_TRIG[k]):[];};
const bgKwList=m=>Array.isArray(m.kw)?m.kw:Object.keys(m.kw||{}).filter(k=>m.kw[k]);
/* 포켓몬 한 칸: 그림 · 공격(노랑)/체력(빨강) · 등급 · 키워드 아이콘 */
function bgTok(m,w,i,o){o=o||{};if(m.id==='reward')return `<button type="button" class="bgt reward${o.sel?' sel':''}" data-w="${w}" data-i="${i}"><span class="bgt-img">🎁</span><span class="bgt-nm">진화 보상</span></button>`;
  const c=BG.CARD[m.id],ty=bgType(m.t),kw=bgKwList(m).map(k=>BG.KW[k]?BG.KW[k][1]:'').join(''),tag=o.div?'div':'button';
  return `<${tag}${o.div?'':' type="button"'} class="bgt${m.ev?' ev':''}${o.sel?' sel':''}${o.pair?' pair'+o.pair:''}${o.mag?' magok':''}" style="--tc:${ty.color}" data-w="${w}" data-i="${i}" data-u="${m.u}">
    <span class="bgt-tier${m.hi&&w==='s'?' hi':''}">${c.tier||1}</span>${kw?`<span class="bgt-kw">${kw}</span>`:''}
    <img src="${spr(BG.dexOf(m))}" alt="">${o.name?`<span class="bgt-nm">${BG.nameOf(m)}</span>`:''}${(()=>{const t=bgTrig(m);if(!t.length||o.notrig)return'';return o.name?`<span class="bgt-trig">${t.map(x=>x[0]+' '+x[1]).join(' · ')}</span>`:`<span class="bgt-ti">${t.map(x=>x[0]).join('')}</span>`;})()}
    <b class="bgt-a">${m.a}</b><b class="bgt-h">${m.h}</b>${o.pair===2?'<i class="bgt-pair">2/3</i>':o.pair===1?'<i class="bgt-pair dim">1/3</i>':''}${o.mag?'<i class="bgt-pair">🧲 합체</i>':''}</${tag}>`;}
function bgInfoHTML(m){if(m.id==='reward')return `<b>🎁 진화 보상</b><p>내면 지금 상점 등급보다 <b>한 등급 위</b> 포켓몬 3마리 중 하나를 골라요. 등급을 올린 다음에 쓰면 더 좋은 포켓몬이 나와요.</p>`;
  const c=BG.CARD[m.id],ty=bgType(m.t);const kws=bgKwList(m).filter(k=>BG.KW[k]);
  const extra=[...(m.mg||[]).map(g=>`🧲 ${BG.CARD[g.id].name} 합체${BG.CARD[g.id].text&&!/^합체$/.test(BG.CARD[g.id].text)?' — '+BG.CARD[g.id].text:''}`),...(m.dr||[]).map(d=>`쓰러지면: ${BG.CARD[d].name}(${BG.CARD[d].a}/${BG.CARD[d].h}) 소환`)];
  return `<div class="bgi-h"><b>${BG.nameOf(m)}</b><span>${ty.icon} ${ty.name} · ${c.tier}등급 · ${m.a}/${m.h}</span></div>
    <p>${c.text||'특별한 효과 없음'}${m.ev&&c.fx?' <b class="bgi-ev">(진화: 효과 2배)</b>':''}</p>${extra.length?`<p class="bgi-x">${extra.join('<br>')}</p>`:''}
    ${kws.length?`<p class="bgi-kw">${kws.map(k=>`${BG.KW[k][1]} <b>${BG.KW[k][0]}</b>: ${BG.KW[k][2]}`).join('<br>')}</p>`:''}
    ${!m.ev&&c.evo?`<p class="bgi-x">같은 포켓몬 3마리 → ${c.evo[0]}${bgRo(c.evo[0])} 진화</p>`:!m.ev?`<p class="bgi-x">같은 포켓몬 3마리 → ✨빛나는 ${c.name}</p>`:''}`;}

/* ---------- 첫 화면 ---------- */
function bgHome(){UI.openMode('bg',()=>{BGbusy=false;BGsel=null;BGplace=null;});const S=BGS(),g=S.game,st=S.stats,live=g&&!g.over;
  const hist=(S.hist||[]).slice(0,6).map(h=>`<div class="bgh-row"><img src="${bgTrImg(h.tr)}" alt=""><b class="pl${h.place<=4?' top':''}">${h.place}등</b><span>${bgTrOf(h.tr).name} · ${h.round}라운드</span><span class="bgh-mons">${(h.board||[]).slice(0,7).map(x=>`<img src="${spr(x[1])}" alt="">`).join('')}</span></div>`).join('');
  const R=bgShow(`<div class="bg bghome">${UI.top({title:'🏟️ 포켓몬 전장',back:bgExit,menu:[{ic:'📊',t:'기록판',fn:()=>bgRecBoard()},bgDayItem(),{ic:'❓',t:'규칙',fn:()=>bgRules()},UI.sndItem()]})}
    <div class="bgh-hero"><h2>8명 중 마지막까지!</h2><p>상점에서 포켓몬을 사서 진을 짜면 전투는 저절로 진행돼요.<br>같은 포켓몬 <b>3마리</b>를 모으면 <b>진화</b>해요.</p></div>
    <div class="bgh-btns">${live?`<button type="button" class="bgbig" id="bgCont">이어하기 · ${g.round}라운드</button>`:''}<button type="button" class="bgbig${live?' sub':''}" id="bgNew">${live?'새로 시작':'시작하기'}</button><button type="button" class="bgbig sub" id="bgRules">규칙 보기</button></div>
    <div class="bgh-stats"><span>판 <b>${st.games}</b></span><span>1등 <b>${st.first}</b></span><span>4등 안 <b>${st.top4}</b></span><span>최고 <b>${st.best?st.best+'등':'-'}</b></span></div>
    ${hist?`<h3 class="bgh-t">최근 기록</h3><div class="bgh-list">${hist}</div>`:''}</div>`);
  UI.bindTop(R);{const r=R.querySelector('#bgRules');if(r)r.onclick=bgRules;}
  R.querySelector('#bgNew').onclick=()=>live?bgAsk('지금 판을 그만두고 새로 시작할까요?',bgNew):bgNew();
  const c=R.querySelector('#bgCont');if(c)c.onclick=bgContinue;}
function bgRules(){openLayer(`<div class="sheet bgrules"><h3>🏟️ 포켓몬 전장 규칙</h3><ul>
  <li>나와 AI 트레이너 7명, 모두 8명이 겨뤄요. 체력이 0이 되면 탈락, <b>4등 안</b>이면 잘한 판이에요.</li>
  <li>라운드마다 코인을 받아요(3개부터 하나씩 늘어 최대 10개). 남은 코인은 사라져요.</li>
  ${BG.TUNING.on.items?`<li>🎒 ${BG.TUNING.itemRounds.join('·')}라운드가 시작되면 지닌 물건 ${BG.TUNING.itemOffer}개 중 하나를 골라요. 판이 끝날 때까지 지녀요. AI 트레이너도 똑같이 골라요.</li>`:''}
  <li>🛒 사기 3코인 · 팔기 +1코인 · 🔄 새로고침 1코인 · ❄️ 얼리기는 공짜(다음 라운드에 상점 유지).</li>
  <li>⬆️ 상점 등급을 올리면 더 센 포켓몬이 나와요. 올리는 값은 라운드마다 1씩 싸져요.</li>
  <li>✨ 같은 포켓몬 3마리 → <b>진화</b>(능력치·효과 2배) + 🎁 진화 보상(한 등급 위 포켓몬 하나 고르기).</li>
  <li>⚔️ 전투는 저절로: 포켓몬이 많은 쪽이 먼저, 왼쪽부터 차례로 무작위 적을 공격해요. 전투 중에 얻은 강화는 끝나면 사라져요.</li>
  <li>진 쪽은 <b>이긴 쪽 상점 등급 + 남은 포켓몬 등급 합</b>만큼 체력을 잃어요(첫 탈락자가 나오기 전엔 최대 15).</li>
  <li>판마다 타입 8개 중 5개만 나와요. 한 타입을 모으면 서로 강해져요.</li>
  <li>🎁 끝나면 순위대로 코인을 받아요(1등 🪙100). 도전 단계가 높을수록 더 많이 받아요. 많이 하면 새 트레이너가 열려요.</li>
  <li>🔥 <b>도전 단계</b>: 시작할 때 고르면 나에게만 제약이 붙고 보상이 늘어요. 2등 안에 들면 다음 단계가 열려요.</li></ul>
  <div class="btns"><button type="button" class="btn" data-close>알겠어요</button></div></div>`);}
const bgUnlocked=()=>{const st=BGS().stats;return BG.TRAINERS.filter(t=>!t.unlock||(st.games>=(t.unlock.games||0)&&st.top4>=(t.unlock.top4||0))).map(t=>t.id);};
/* (D3) 다음 해금: 잠긴 트레이너 중 가장 가까운 것. 조건 값은 데이터(t.unlock) 그대로 */
const bgNextUnl=st=>{let best=null;for(const t of BG.TRAINERS){if(!t.unlock)continue;const k=t.unlock.games?'games':'top4',m=t.unlock[k],n=st[k]||0;if(n>=m)continue;const r=n/m;if(!best||r>best.r)best={r,t,k,m,n};}
  return best&&{ic:'',name:best.t.name,n:best.n,m:best.m,k:best.k,how:bgLockText(best.t)};};
const bgLockText=t=>t.unlock.games?`${t.unlock.games}판 하면 열려요`:`4등 안에 ${t.unlock.top4}번 들면 열려요`;
const BG_PRIZE=BG.TUNING.prize;
/* 도전 단계: 2등 안에 들면 다음 단계가 열린다 (이미 1등을 해 봤으면 1단계는 열려 있음) */
const bgChalMax=()=>{const S=BGS();if(S.chalMax==null)S.chalMax=S.stats.first>0?1:0;return S.chalMax;};
const bgChalMul=c=>1+BG.TUNING.chalMul*c;
function bgNew(){const mx=bgChalMax();if(!mx)return bgStart(0);let cur=Math.min(mx,BGS().chalLast??mx);
  const draw=()=>{const rows=BG.CHAL.slice(1).map((x,i)=>`<li class="${i+1<=cur?'on':''}${i+1>mx?' lock':''}">${x.icon} ${x.text}</li>`).join('');
    const L=openLayer(`<div class="sheet bgchal"><h3>🔥 도전 단계</h3><p class="muted">단계를 올리면 <b>나에게만</b> 제약이 붙어요. AI는 그대로예요. 보상은 단계마다 25%씩 늘어요.</p>
      <div class="bgch-pick"><button type="button" class="btn" id="chM" ${cur<=0?'disabled':''}>−</button><b>${cur?`${cur}단계`:'없음'}</b><button type="button" class="btn" id="chP" ${cur>=mx?'disabled':''}>＋</button></div>
      <ul class="bgch-list">${rows}</ul><p class="muted" style="font-size:12px">${mx<BG.CHAL.length-1?`${mx}단계에서 2등 안에 들면 ${mx+1}단계가 열려요.`:'모든 단계가 열렸어요!'} · 보상 ×${bgChalMul(cur).toFixed(2).replace(/\.?0+$/,'')}</p>
      <div class="btns"><button type="button" class="btn" data-close>취소</button><button type="button" class="btn go" id="chGo">시작하기</button></div></div>`);
    L.querySelector('#chM').onclick=()=>{cur--;draw();};L.querySelector('#chP').onclick=()=>{cur++;draw();};
    L.querySelector('#chGo').onclick=()=>{closeLayer();BGS().chalLast=cur;bgStart(cur);};};draw();}
function bgStart(chal,seed,day){const g=BG.newGame({seed:seed||(Date.now()^Math.floor(Math.random()*1e9))>>>0,ai:{samples:8},unlocked:bgUnlocked(),chal});if(day)g.day=day;BGS().game=g;save();bgTrainerPick();}
/* (F9) 오늘의 씨앗: 날짜로 상점·상대가 정해진 한 판(도전 0단계) */
const bgDayItem=()=>UI.dayItem({m:'bg',title:'포켓몬 전장',how:'도전 0단계 · 오늘은 누구나 같은 씨앗(트레이너 후보·상점)이에요.',start:(seed,day)=>{const go=()=>bgStart(0,seed,day);const g=BGS().game;g&&!g.over?bgAsk('지금 판을 그만두고 오늘의 판을 시작할까요?',go):go();}});
function bgContinue(){const g=BG.use(BGS().game);if(g.over)return bgOver();if(g.phase==='pick')return bgTrainerPick();if(g.phase==='combat'){BG.startRound();save();}bgRecruit();}

/* ---------- 트레이너 고르기 ---------- */
function bgTrainerPick(){const g=BG.use(BGS().game);
  const R=bgShow(`<div class="bg bgpick">${UI.top({title:'트레이너를 골라요',back:bgHome})}
    <div class="bgtypes">이번 판 타입 ${g.types.map(t=>`<span style="--tc:${BG.TYPES[t].color}">${BG.TYPES[t].icon} ${BG.TYPES[t].name}</span>`).join('')}<span style="--tc:#a8a878">⚪ 노말</span></div>
    <div class="bgtr-list">${g.offer.map(id=>{const t=bgTrOf(id);return `<button type="button" class="bgtr" data-tr="${id}"><img src="${bgTrImg(id)}" alt=""><div><b>${t.name}</b><p>${t.text}</p><small>❤️ ${t.hp||BG.RULES.hp}${t.armor?` · 🛡️ 방어도 ${t.armor}`:''}</small></div></button>`;}).join('')}</div>
    <p class="bghint">방어도는 체력보다 먼저 깎여요. 능력이 셀수록 방어도가 적어요.</p>
    ${(()=>{const un=bgUnlocked(),L=BG.TRAINERS.filter(t=>!un.includes(t.id));return L.length?`<div class="bglocks">${L.map(t=>`<div><img src="${bgTrImg(t.id)}" alt=""><span><b>🔒 ${t.name}</b> ${bgLockText(t)}</span></div>`).join('')}</div>`:'';})()}</div>`);
  UI.bindTop(R);R.querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>{BG.chooseTrainer(b.dataset.tr);save();SND.card&&SND.card();bgRecruit();bgRoundBanner();});}
function bgRoundBanner(){const g=BG.G;if(typeof banner==='function')banner(`${g.round}라운드`);}

/* ---------- 상점 단계 ---------- */
/* 꾹 누르기(0.45초) → 한 줄 설명. 끌기가 시작되면(움직임) 취소 */
function bgLongPress(el,fn){let t=null,x=0,y=0;const off=()=>{clearTimeout(t);t=null;};
  el.addEventListener('pointerdown',e=>{x=e.clientX;y=e.clientY;off();t=setTimeout(()=>{t=null;el._lp=1;fn();},450);});
  el.addEventListener('pointermove',e=>{if(t&&Math.abs(e.clientX-x)+Math.abs(e.clientY-y)>8)off();});
  ['pointerup','pointercancel','pointerleave'].forEach(k=>el.addEventListener(k,off));
  el.addEventListener('contextmenu',e=>e.preventDefault());}
function bgOneLine(m){if(m.id==='reward')return'🎁 진화 보상: 한 등급 위 포켓몬 하나를 골라요';const c=BG.CARD[m.id],tx=(c.text||'').replace(/<[^>]+>/g,'');
  return `<b>${esc(c.name)}${m.ev?'★':''}</b> ${m.a}/${m.h}${tx?' · '+esc(tx):''}`;}
/* (C3) 상대 줄: 얼굴 · 체력 · 등급 · 주력 타입 · AI 성격 · 지난 라운드 승패 색 · 다음 상대 후보(진한 동그라미) */
const BG_STYLE_IC={standard:'📈',tempo:'⚔️',greedy:'💰',triple:'✨'};
function bgMainType(Q){const c={};Q.board.forEach(m=>{if(m.t)c[m.t]=(c[m.t]||0)+1;});const b=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];return b&&b[1]>=2?b[0]:null;}
/* (F2) 연승·연패(▲초록 연승 · ▼빨강 연패, 2번부터): 기록(g.log)을 뒤에서부터 세요. 비기면 끊겨요 */
function bgStreak(g,i){let n=0;for(let k=(g.log||[]).length-1;k>=0;k--){const r=g.log[k].find(x=>x[0]===i||x[1]===i);if(!r)continue;if(r[2]<0)break;const w=(r[0]===i)===(r[2]===0)?1:-1;if(n&&Math.sign(n)!==w)break;n+=w;}return n;}
const bgStreakHTML=n=>Math.abs(n)<2?'':`<em class="bgsk ${n>0?'w':'l'}">${n>0?'▲':'▼'}${Math.abs(n)}</em>`;
function bgLobbyHTML(g,P){const nx=g.over?[]:BG.nextOpps(P.i),ghostI=nx.includes(-1)&&g.ghost?(g.players.find(Q=>Q.dead&&Q.name===g.ghost.name)||{}).i:null;
  return g.players.slice().sort((a,b)=>(a.dead-b.dead)||(a.dead?a.place-b.place:(b.hp+b.armor)-(a.hp+a.armor))).map(Q=>{const mt=Q.dead?null:bgMainType(Q),res=g.round>1&&!Q.dead?(Q.lastDmg>0?' w':Q.lastDmg<0?' l':' t'):'';
    const nxt=Q.i!==P.i&&(nx.includes(Q.i)||Q.i===ghostI)&&nx.length<BG.alive().length;
    return `<button type="button" class="bgl${Q.i===P.i?' me':''}${Q.dead?' dead':''}${Q.i===P.lastOpp?' last':''}${res}${nxt?' next':''}${Q.i===ghostI?' ghost':''}" data-pl="${Q.i}" aria-label="${esc(Q.name)}"><img src="${bgTrImg(Q.tr)}" alt=""><b>${Q.dead?Q.place+'등':Q.hp}</b>${Q.armor&&!Q.dead?`<i>+${Q.armor}</i>`:''}${Q.dead?'':`<s>${Q.tier}</s>`}
      <u>${Q.dead?'':bgStreakHTML(bgStreak(g,Q.i))}${Q.ai&&!Q.dead?`<em>${BG_STYLE_IC[Q.style]||''}</em>`:''}${mt?`<em>${BG.TYPES[mt].icon}</em>`:''}</u></button>`;}).join('');}
/* 라운드 피해 = 이긴 쪽 상점 등급 + 남은 포켓몬 등급 합 (상한이 있으면 상한) — 기록된 마지막 장면에서 다시 셈 */
function bgDmgParts(g,res){if(res.win<0||!res.steps||!res.steps.length)return null;const last=res.steps[res.steps.length-1].B[res.win];
  const W=res.win===0?g.players[res.a]:res.b>=0?g.players[res.b]:null,tier=W?W.tier:(g.ghost?g.ghost.tier:1);
  const surv=last.filter(u=>u.h>0).reduce((n,u)=>n+BG.tierOf(u),0);return{tier,surv,sum:tier+surv,dmg:res.dmg,cap:tier+surv>res.dmg};}
/* 가장 활약한 포켓몬: 내 전투에서 상대에게 준 피해(공격·효과)를 모음 */
function bgMvpAdd(g,res,flip){const S=res.steps||[];if(!S.length)return;const me=flip?1:0,mv=g.mvp||(g.mvp={});
  for(let k=1;k<S.length;k++){const st=S[k],prev=S[k-1],hp=new Map(prev.B[1-me].map(u=>[u.u,u])),now=new Map(st.B[1-me].map(u=>[u.u,u]));
    const lost=u=>{const o=hp.get(u),n=now.get(u);return o?Math.max(0,o.h-(n?Math.max(0,n.h):0)):0;};
    if(st.k==='atk'&&st.s===me){const a=prev.B[me].find(u=>u.u===st.a);if(a){const d=(st.cl||[st.t]).reduce((n,u)=>n+lost(u),0);const key=a.id+(a.ev?'*':'');mv[key]=(mv[key]||0)+d;}}
    (st.fx||[]).forEach(e=>{if(e.side!==me||e.slot<0)return;const src=prev.B[me].find(u=>u.u===e.u);const d=(e.tg||[]).filter(t=>t.side!==me&&t.dh<0).reduce((n,t)=>n-t.dh,0);if(src&&d){const key=src.id+(src.ev?'*':'');mv[key]=(mv[key]||0)+d;}});}}
function bgCopies(P,id){return[...P.hand,...P.board].filter(x=>x.id===id&&!x.ev).length;}
let bgLobbyX={};
function bgRecruit(msg){const g=BG.G,P=bgMe();BGbusy=false;
  const sel=BGsel,sm=sel?(sel.w==='s'?P.shop:sel.w==='b'?P.board:P.hand)[sel.i]:null;if(sel&&!sm)BGsel=null;
  const tr=bgTrOf(P.tr),pc=BG.powerCost(P),cost=BG.buyCost(P);
  const lobby=bgLobbyHTML(g,P);
  const placing=BGplace!=null,pm=placing?P.hand[BGplace]:null;
  const boardHTML=placing&&pm&&pm.id!=='reward'?(()=>{let s='';const mag=pm.kw&&pm.kw.mag;
      for(let j=0;j<=P.board.length;j++){if(P.board.length<BG.RULES.boardMax)s+=`<button type="button" class="bgslot" data-slot="${j}">＋</button>`;if(j<P.board.length)s+=bgTok(P.board[j],'b',j,{mag:mag&&P.board[j].t==='elec'});}return s;})()
    :P.board.map((m,j)=>bgTok(m,'b',j,{sel:sel&&sel.w==='b'&&sel.i===j})).join('')||'<p class="bgempty">상점에서 포켓몬을 사서 손에서 내요</p>';
  const nxArr=g.over?[]:BG.nextOpps(P.i),nxOne=nxArr.length===1?nxArr[0]:null;
  const nxChip=(()=>{if(nxOne==null)return '';const opp=nxOne>=0?g.players[nxOne]:null;const nm=opp?opp.name:(g.ghost?`유령 ${g.ghost.name}`:'유령');const mt=opp?bgMainType(opp):null;
    return `<button type="button" class="bgnx" data-pl="${opp?opp.i:-1}" ${opp?'':'disabled'}>${opp?`<img src="${bgTrImg(opp.tr)}" alt="">`:'<span class="bgnx-g">👻</span>'}<span><small>다음 상대</small><b>${esc(nm)}${opp?` · ${'⭐'.repeat(opp.tier)}`:''}${mt?` ${BG.TYPES[mt].icon}`:''}</b></span><i>›</i></button>`;})();
  const R=bgShow(`<div class="bg bgrec${g.chal>=3?' nosell':''}">
    ${UI.top({chips:[{k:'bg-hp',ic:'hp',v:`${P.hp}${P.armor?`<i>+${UI.ic('block',14)}${P.armor}</i>`:''}`,n:P.hp+P.armor},{k:'bg-rd',ic:'floor',v:`${g.round}R`}],
      head:`${g.round}라운드${g.chal?` · 🔥${g.chal}`:''}`,back:()=>{BGsel=null;BGplace=null;bgHome();},
      menu:[(g.flogs||[]).length?{ic:'📜',t:'전투 기록',fn:()=>bgLogSheet()}:null,{ic:'❓',t:'규칙',fn:()=>bgRules()},UI.sndItem()]})}
    <div class="bglobby">${lobby}</div>
    ${nxChip}
    <section class="bgsec bgshop${P.frozen?' frozen':''}"><div class="bgsec-h"><b>상점 ${'⭐'.repeat(P.tier)}</b><span class="bgtypes mini">${g.types.map(t=>BG.TYPES[t].icon).join('')}</span></div>
      <div class="bgshopcards">${P.shop.map((m,j)=>{const c=bgCopies(P,m.id);return bgTok(m,'s',j,{name:1,sel:sel&&sel.w==='s'&&sel.i===j,pair:c>=2?2:c===1?1:0});}).join('')||'<p class="bgempty">비었어요 — 새로고침!</p>'}</div>
</section>
    <section class="bgsec bgboard${placing?' placing':''}"><div class="bgsec-h"><b>내 진 ${P.board.length}/7</b><span>${placing?'놓을 자리(＋)를 눌러요':bgItemsHTML(P)}</span></div><div class="bgrow">${boardHTML}</div></section>
    <section class="bgsec bghand"><div class="bgsec-h"><b>손 ${P.hand.length}/10</b></div><div class="bgrow scroll${P.hand.length?'':' none'}">${P.hand.map((m,j)=>bgTok(m,'h',j,{sel:(sel&&sel.w==='h'&&sel.i===j)||BGplace===j})).join('')||'<p class="bgempty">산 포켓몬은 여기로 와요</p>'}</div></section>
    <div class="bgdock"><div class="bginfo" id="bgInfo"></div>
      <div class="bgact"><span class="bgcoin bggold">${UI.ic('coin',16)}<b>${P.gold}</b></span>
        <button type="button" id="bgRoll" aria-label="새로고침">🔄<i>${P.freeRolls?'무료':BG.rollCost(P)}</i></button>
        <button type="button" id="bgUp"${P.tier>=6?' disabled':''} class="${P.tier<6&&P.gold>=P.upCost?'can':''}" aria-label="등급 올리기">${P.tier>=6?'⭐6 최고':`⬆️⭐${P.tier+1}<i>${P.upCost} → ${BG.upCostNext(P)}</i>`}</button>
        <button type="button" id="bgFrz" class="${P.frozen?'on':''}" aria-label="얼리기">❄️</button>
        <button type="button" id="bgPow" class="${pc==null?'passive':P.powerUsed||P.gold<pc?'used':'ready'}" aria-label="능력"><img src="${bgTrImg(P.tr)}" alt="">${pc==null||P.powerUsed?'':`<i>${pc}</i>`}</button>
        <button type="button" id="bgGo">⚔️ 전투</button></div></div></div>`);
  // 정보 칸
  const info=R.querySelector('#bgInfo');
  if(placing)info.innerHTML=`<p class="bgi-tip">${pm.kw&&pm.kw.mag&&P.board.some(x=>x.t==='elec')?'＋ 자리에 놓거나, 🧲 전기 포켓몬을 눌러 합체해요.':'＋ 자리를 눌러 놓아요. 등장 효과는 자리에 따라 달라져요.'}</p><div class="bgi-btns"><button type="button" id="bgCancel">취소</button></div>`;
  else if(BGsel&&sm){const btns=sel.w==='s'?`<button type="button" class="pri" id="bgBuy">사기 🪙${cost}</button>`:sel.w==='b'?`<button type="button" id="bgL"${sel.i===0?' disabled':''}>◀</button><button type="button" id="bgR"${sel.i>=P.board.length-1?' disabled':''}>▶</button><button type="button" id="bgSell">팔기 +🪙${g.chal>=3?0:1}</button>${tr.power.kind==='target'&&!P.powerUsed?`<button type="button" class="pri" id="bgPowT">능력 쓰기</button>`:''}`
      :`<button type="button" class="pri" id="bgPlay">${sm.id==='reward'?'열기':'내기'}</button>`;
    info.innerHTML=`<div class="bgi-body">${bgInfoHTML(sm)}</div><div class="bgi-btns">${btns}</div>`;}
  else if(msg)info.innerHTML=`<p class="bgi-tip">${msg}</p>`;else info.hidden=true;
  // 묶기
  const redo=m=>bgRecruit(m),err=e=>{if(e){bgRecruit('⚠️ '+e);return true;}return false;};
  const act=(fn,kind)=>{const t0=P.triples,g0=P.gold,tier0=P.tier,rects=bgRects(),ids=new Set([...P.hand,...P.board].map(m=>m.id));const e=fn();if(err(e))return;save();
    redo();bgFlip(rects,kind);bgCoinFx(P.gold-g0);if(P.tier>tier0){SND.sparkle&&SND.sparkle();bgPop(`⭐ 상점 ${P.tier}등급!`);if(P.tier>=6)UI.celebrate(2,{num:'⭐6',color:'#ffd86b'});}
    if(P.triples>t0){const ev=P.hand.filter(x=>x.ev&&!x.rewarded).pop();if(ev)bgEvoShow(ev);}
    if(P.msg){bgPop(P.msg);P.msg=null;save();}
    if(P.pend)UI.later(bgDiscover,P.triples>t0?1500:250);};
  UI.bindTop(R);R.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{const it=BG.ITEM[b.dataset.item];redo(`🎒 <b>${it.name}</b>: ${it.text}`);});
  if(P.itemOff&&!P.pend)UI.later(bgItemPick,300);
  {const now={};R.querySelectorAll('.bgl[data-pl]').forEach(b=>{now[b.dataset.pl]=b.getBoundingClientRect().left;const o=bgLobbyX[b.dataset.pl];if(o!=null&&Math.abs(o-now[b.dataset.pl])>2&&!REDUCED)b.animate([{transform:`translateX(${o-now[b.dataset.pl]}px)`},{transform:'none'}],{duration:UI.t(380),easing:'ease-out'});});bgLobbyX=now;}
  R.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>{if(+b.dataset.pl>=0)bgPeek(+b.dataset.pl);});
  /* 누르기: 상점 = 사기 · 손 = 내기 · 진 = 팔기·자세히 · 꾹 = 한 줄 설명 */
  const playHand=i=>{const m=P.hand[i];BGsel=null;if(!m)return;
    if(m.id==='reward'||(!P.board.length&&!(m.kw&&m.kw.mag))||(P.board.length>=BG.RULES.boardMax&&!(m.kw&&m.kw.mag&&P.board.some(x=>x.t==='elec'))))return act(()=>BG.play(P,i,P.board.length));
    BGplace=i;redo();};
  R.querySelectorAll('.bgt[data-w]').forEach(b=>{bgLongPress(b,()=>{const w=b.dataset.w,m=(w==='s'?P.shop:w==='b'?P.board:P.hand)[+b.dataset.i];if(m)UI.band(bgOneLine(m),'info',{html:true});});
    b.onclick=()=>{if(b._lp){b._lp=0;return;}const w=b.dataset.w,i=+b.dataset.i;
    if(placing){if(w==='b'&&pm.kw&&pm.kw.mag&&P.board[i].t==='elec'){const hi=BGplace;BGplace=null;BGsel=null;act(()=>BG.play(P,hi,null,i));}
      else if(w==='h'){BGplace=BGplace===i?null:i;redo();}return;}
    if(w==='s'){BGsel=null;SND.card&&SND.card();return act(()=>BG.buy(P,i));}
    if(w==='h')return playHand(i);
    BGsel=sel&&sel.w===w&&sel.i===i?null:{w,i};SND.card&&SND.card();redo();};});
  R.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{const hi=BGplace;BGplace=null;BGsel=null;act(()=>BG.play(P,hi,+b.dataset.slot));});
  const on=(id,f)=>{const b=R.querySelector(id);if(b)b.onclick=f;};
  on('#bgCancel',()=>{BGplace=null;redo();});
  on('#bgBuy',()=>{BGsel=null;SND.card&&SND.card();act(()=>BG.buy(P,sel.i));});
  on('#bgSell',()=>{BGsel=null;act(()=>BG.sell(P,sel.i),'sell');});
  on('#bgL',()=>{BG.move(P,sel.i,sel.i-1);BGsel={w:'b',i:sel.i-1};save();redo();});
  on('#bgR',()=>{BG.move(P,sel.i,sel.i+1);BGsel={w:'b',i:sel.i+1};save();redo();});
  on('#bgPlay',()=>playHand(sel.i));
  on('#bgUp',()=>act(()=>BG.up(P)));
  on('#bgRoll',()=>{BGsel=null;act(()=>BG.roll(P),'roll');});
  on('#bgFrz',()=>act(()=>BG.freeze(P)));
  on('#bgPow',()=>{if(pc==null)return redo(`<b>${tr.name}</b>: ${tr.text}`);if(tr.power.kind==='target')return redo('내 진의 포켓몬을 먼저 누른 다음 "능력 쓰기"를 눌러요.');act(()=>BG.power(P));});
  on('#bgPowT',()=>{const i=sel.i;BGsel=null;act(()=>BG.power(P,i));});
  on('#bgGo',bgFight);
  if(typeof bgDragBind==='function')bgDragBind(R,{P,act,redo,placing}); /* 드래그 (21-bg-drag.js) */}
/* 움직임: 같은 포켓몬(data-u)이 자리를 옮기면 원래 자리에서 날아온다 */
function bgRects(){const m=new Map();document.querySelectorAll('#rogue .bgt[data-u]').forEach(e=>m.set(e.dataset.u,e.getBoundingClientRect()));return m;}
function bgFlip(before,kind){if(REDUCED)return;let k=0;
  document.querySelectorAll('#rogue .bgt[data-u]').forEach(e=>{const r0=before.get(e.dataset.u),r1=e.getBoundingClientRect();
    if(r0){const dx=r0.left-r1.left,dy=r0.top-r1.top;if(Math.abs(dx)+Math.abs(dy)>4)e.animate([{transform:`translate(${dx}px,${dy}px) scale(${r0.width/r1.width})`},{transform:'none'}],{duration:320,easing:'cubic-bezier(.3,1.3,.5,1)'});}
    else if(e.closest('.bgshopcards'))e.animate([{transform:'rotateY(90deg) scale(.8)',opacity:0},{transform:'none',opacity:1}],{duration:260,delay:70*k++,fill:'backwards',easing:'ease-out'});});
  if(kind==='sell')before.forEach((r,u)=>{if(!document.querySelector(`#rogue .bgt[data-u="${u}"]`)){floatText(r.left+r.width/2,r.top+r.height/2,(BG.G.chal>=3?'+🪙0':'+🪙1'),'info strong',0);particles(r.left+r.width/2,r.top+r.height/2,'#ffd54f',10,50);}});}
function bgCoinFx(d){if(!d)return;const g=document.querySelector('#rogue .bggold');if(!g)return;const r=g.getBoundingClientRect();g.animate([{transform:'scale(1.35)'},{transform:'none'}],{duration:300});
  floatText(r.left+r.width/2,r.top-8,(d>0?'+':'')+d,d>0?'heal':'dmg',0,15);}
/* 진화 연출: 세 마리가 모여 반짝 → 진화한 모습 */
/* (G2) 판 끝 되짚기: 라운드별 체력 선, 가장 크게 준(초록)·받은(빨강) 라운드, 그때의 보드. g.my(이미 남는 기록)만 씀 */
function bgRecap(g){const my=(g.my||[]).filter(r=>r.res&&r.hpAfter!=null);if(my.length<2)return '';
  const W=300,H=64,mx=Math.max(1,...my.map(r=>r.hp+(r.ar||0))),X=i=>8+i*(W-16)/(my.length-1),Y=v=>H-6-(v/mx)*(H-14);
  const val=r=>r.hpAfter+(r.arAfter||0),pts=my.map((r,i)=>`${X(i).toFixed(1)},${Y(val(r)).toFixed(1)}`).join(' ');
  const amt=r=>+r.res.slice(1)||0,dealt=my.reduce((b,r,i)=>r.res[0]==='W'&&amt(r)>(b?amt(my[b.i]):0)?{i}:b,null),took=my.reduce((b,r,i)=>r.res[0]==='L'&&amt(r)>(b?amt(my[b.i]):0)?{i}:b,null);
  const dot=(o,c)=>o?`<circle cx="${X(o.i)}" cy="${Y(val(my[o.i]))}" r="4.5" fill="${c}" stroke="#fff" stroke-width="1.5"/>`:'';
  const sig=r=>(r&&r.board||[]).join('|'),best=dealt&&my[dealt.i].board&&sig(my[dealt.i])!==sig(my[my.length-1])?my[dealt.i].board.map(x=>{const k=x.split(' ')[0];return {id:k.replace('*',''),ev:k.endsWith('*')?1:0};}).filter(m=>BG.CARD[m.id]):[];
  return `<div class="bgrecap"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="라운드별 체력"><polyline points="${pts}" fill="none" stroke="#e5483a" stroke-width="2.5" stroke-linejoin="round"/>${dot(took,'#e5483a')}${dot(dealt,'#2fb24a')}</svg>
    <div class="bgrc-row">${dealt?`<span class="g">⚔️ ${amt(my[dealt.i])} <small>R${my[dealt.i].r}</small></span>`:''}${took?`<span class="r">💥 ${amt(my[took.i])} <small>R${my[took.i].r}</small></span>`:''}</div>
    ${best.length?`<div class="bgrc-best">${best.slice(0,7).map(m=>`<img src="${spr(BG.dexOf(m))}" alt="">`).join('')}</div>`:''}</div>`;}
/* (D1) 기록판: 트레이너 × 도전 단계 (깸 = 1등). 도전 단계가 안 적힌 옛 기록은 도전을 연 적 없을 때만 기본 칸에 */
function bgRecBoard(){const S=BGS();UI.recBoard({m:'bg',title:'전장 기록판',sub:'트레이너 × 도전 단계 · 별 = 1등',
  rows:BG.TRAINERS.map(t=>({id:t.id,name:t.name,img:bgTrImg(t.id)})),cols:BG.CHAL.map((_,i)=>({id:i,t:i?'🔥'+i:'기본'})),
  fill:F=>{(S.hist||[]).forEach(h=>{const c=h.ch!=null?h.ch:(S.chalMax?null:0);if(c!=null)F.put(h.tr,c,{win:h.place===1,v:-h.place,t:`${h.place}등`});});
    for(const k of Object.keys(S.firstWin||{})){const[tr,c]=k.split(':');F.min(tr,+c);}}});}
function bgEvoShow(e){const c=BG.CARD[e.id],from=c.dex,to=BG.dexOf(e);SND.sparkle&&SND.sparkle();
  const d=document.createElement('div');d.className='bgevo';d.innerHTML=`<div class="bgevo-in"><div class="bgevo-three">${[0,1,2].map(i=>`<img class="e${i}" src="${spr(from)}" alt="">`).join('')}</div><img class="bgevo-new" src="${spr(to)}" alt=""><b>✨ 진화! ${c.name} → ${BG.nameOf(e)}</b><small>능력치·효과 2배 · 내면 🎁 진화 보상</small></div>`;
  document.body.appendChild(d);fixImgs();const r=d.querySelector('.bgevo-new').getBoundingClientRect();
  UI.later(()=>UI.celebrate(2,{el:d.querySelector('.bgevo-new'),color:'#ffd54f'}),650); // (G1)
  const close=()=>d.remove();d.onclick=close;UI.later(close,1900);}
function bgPop(text){const d=document.createElement('div');d.className='bgpop';d.textContent=text;document.body.appendChild(d);UI.later(()=>d.remove(),1600);}
/* 진화 보상 · 초련 능력: 3마리 중 하나 고르기 */
/* (F1) 지닌 물건: 진 제목 옆 작은 그림 · 정해진 라운드에 3개 중 1개 고르기 */
const bgItemImg=it=>itm(it.img);
function bgItemsHTML(P){return (P.items||[]).map(id=>{const it=BG.ITEM[id];return `<button type="button" class="bgitem" data-item="${id}" aria-label="${it.name}"><img src="${bgItemImg(it)}" alt=""></button>`;}).join('');}
function bgItemPick(){const P=bgMe();if(!P||!P.itemOff)return;if(document.querySelector('.bgitemsheet'))return;const big=P.itemOff.some(id=>BG.ITEM[id].g===2);
  const L=openLayer(`<div class="sheet bgitemsheet"><h3>🎒 지닌 물건 ${big?'· 큰 물건':''}</h3><p class="muted">하나를 골라 이번 판 끝까지 지녀요.</p><div class="bgitem-list">${P.itemOff.map((id,j)=>{const it=BG.ITEM[id];
    return `<button type="button" class="bgitem-opt" data-io="${j}"><img src="${bgItemImg(it)}" alt=""><span><b>${it.name}</b><small>${it.text}</small></span></button>`;}).join('')}</div></div>`,'lock');
  fixImgs();L.querySelectorAll('[data-io]').forEach(b=>b.onclick=()=>{const id=P.itemOff[+b.dataset.io];BG.pickItem(P,+b.dataset.io);closeLayer();save();SND.sparkle&&SND.sparkle();bgRecruit(`🎒 <b>${BG.ITEM[id].name}</b>을(를) 지녔어요!`);});}
function bgDiscover(){const P=bgMe();if(!P.pend)return bgRecruit();const pd=P.pend;
  const L=openLayer(`<div class="sheet bgdisc"><h3>${pd.why==='evo'?'🎁 진화 보상':'🔮 하나 골라요'} · ${pd.tier}등급</h3><div class="bgdisc-list">${pd.opts.map((id,j)=>{const m=BG.mk(id);return `<button type="button" class="bgdc" data-d="${j}">${bgTok(m,'d',j,{name:1,div:1})}<div class="bgdc-t">${bgInfoHTML(m)}</div></button>`;}).join('')}</div></div>`,'lock');
  fixImgs();L.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const t0=P.triples;BG.pickDiscover(P,+b.dataset.d);closeLayer();save();SND.card&&SND.card();bgRecruit('골랐어요! 손에서 낼 수 있어요.');if(P.triples>t0){const ev=P.hand.filter(x=>x.ev&&!x.rewarded).pop();if(ev)bgEvoShow(ev);}});}
/* 다른 트레이너 진 보기 */
function bgPeek(i){const g=BG.G,Q=g.players[i],t=bgTrOf(Q.tr);
  openLayer(`<div class="sheet bgpeek"><div class="bgpeek-h"><img src="${bgTrImg(Q.tr)}" alt=""><div><b>${Q.name}${i===0?' (나)':''}</b><small>❤️ ${Q.hp}${Q.armor?` 🛡️${Q.armor}`:''} · 상점 ${'⭐'.repeat(Q.tier)}${Q.dead?` · ${Q.place}등 탈락`:''}</small></div></div>
    <p class="bgpeek-p">${t.text}</p>${(Q.items||[]).length?`<p class="bgpeek-p">🎒 ${Q.items.map(id=>BG.ITEM[id].name).join(' · ')}</p>`:''}<div class="bgrow">${Q.board.map((m,j)=>bgTok(m,'p',j)).join('')||'<p class="bgempty">진이 비었어요</p>'}</div>
    ${i!==0&&g.players[0].opp.length?`<p class="bghint">지난 상대: ${g.players[0].lastOpp>=0?g.players[g.players[0].lastOpp].name:'유령'}</p>`:''}
    <div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);fixImgs();}

/* ---------- 효과 발동 (C1): 시점 아이콘 12종 · 기록 줄 "칸 · 시점 · 대상 · +2/+0" ---------- */
const BGFX_IC={item:'🎒',soc:'📣',atk:'⚔️',hurt:'💢',kill:'🎯',dr:'👻',reborn:'♻️',avenge:'🔥',surge:'⚡',poison:'☠️',koga:'🗡️',erika:'🌸',hero:'⭐'};
const bgFxKey=e=>e.key==='hero'?(e.tr||'hero'):(e.hero||e.key);
function bgFxLine(e,flip){const me=s=>(s===0)!==!!flip,who=s=>me(s)?'내':'상대',nm=id=>BG.CARD[id]?BG.CARD[id].name:id,sg=n=>(n>=0?'+':'')+n;
  const tr=e.key==='hero'||e.hero?BG.TRAINERS.find(t=>t.id===(e.tr==='poison'?'':e.tr||e.hero)):null;
  const src=e.slot>=0?`${e.slot+1}번 ${who(e.side)} ${nm(e.id)}`:e.tr==='item'&&BG.ITEM[e.item]?`${who(e.side)} 지닌 물건 ${BG.ITEM[e.item].name}`:`${who(e.side)} 트레이너${tr?' '+tr.name:''}`;
  const kwN=k=>BG.KW[k]?BG.KW[k][0]:k;
  const tg=(e.tg||[]).map(t=>{const p=[];if(t.da||t.dh)p.push(`${sg(t.da)}/${sg(t.dh)}`);
      if(t.kw!=null){const o=(t.kw0||'').split(',').filter(Boolean),n=(t.kw||'').split(',').filter(Boolean);
        n.filter(k=>!o.includes(k)).forEach(k=>p.push('+'+kwN(k)));o.filter(k=>!n.includes(k)).forEach(k=>p.push(k==='shield'?'방어막 깨짐':'-'+kwN(k)));}
      return `${who(t.side)} ${nm(t.id)} ${p.join(' ')}`;})
    .concat((e.sm||[]).map(t=>`${who(t.side)} ${nm(t.id)} 등장`));
  return `${src} · ${BGFX_IC[bgFxKey(e)]||'✨'} · ${tg.join(', ')||'변화 없음'}`;}
/* ---------- 전투 기록: 누가 누구를 쳤는지, 체력 변화, 쓰러짐 (최근 3번 저장) ---------- */
function bgFightLines(S,flip){const L=[],nm=(x,s)=>`${s===0?'내':'상대'} ${BG.CARD[x.id].name}${x.ev?'★':''}`;let prev=null;
  const diff=(A,B)=>{for(const s of [0,1]){for(const x of A[s]){const y=B[s].find(z=>z.u===x.u);if(!y)L.push(`   · ${nm(x,s)} 쓰러짐`);else if(y.h!==x.h||y.a!==x.a)L.push(`   · ${nm(x,s)} ${x.a}/${x.h} → ${y.a}/${y.h}`);}
    for(const y of B[s])if(!A[s].some(z=>z.u===y.u))L.push(`   · ${nm(y,s)} 등장 ${y.a}/${y.h}`);}};
  for(const st of S){const B=flip?[st.B[1],st.B[0]]:st.B;
    if(st.k==='pre'){L.push('— 전투 시작 —');L.push('내 편: '+(B[0].map(x=>`${BG.CARD[x.id].name}${x.ev?'★':''} ${x.a}/${x.h}`).join(', ')||'없음'));L.push('상대: '+(B[1].map(x=>`${BG.CARD[x.id].name}${x.ev?'★':''} ${x.a}/${x.h}`).join(', ')||'없음'));L.push(((st.first===0)!==flip)?'내가 먼저 공격':'상대가 먼저 공격');}
    else if(prev){const find=u=>{for(const s of [0,1]){const x=prev[s].find(y=>y.u===u);if(x)return [x,s];}return [null,-1];};
      if(st.k==='atk'){const [a,as]=find(st.a),[t,ts]=find(st.t);if(a&&t)L.push(`${nm(a,as)} → ${nm(t,ts)}`);}else if(st.k==='soc')L.push('시작 효과');const n0=L.length;
      (st.fx||[]).forEach(e=>L.push('   ✦ '+bgFxLine(e,flip)));diff(prev,B);if(st.k==='soc'&&L.length===n0)L.pop();}
    prev=B;}
  return L;}
function bgLogSheet(){const g=BG.G,tabs=(g&&g.flogs||[]).slice().reverse();
  const line=t=>/^— /.test(t)?`<div class="lg-turn">${esc(t.replace(/—/g,'').trim())}</div>`:/^ +✦ /.test(t)?`<div class="lg-sub fx">${esc(t.replace(/^ +✦ /,''))}</div>`:/^ +· /.test(t)?`<div class="lg-sub">${esc(t.replace(/^ +· /,''))}</div>`:`<div class="lg-act${/^내 /.test(t)?' me':''}">${esc(t)}</div>`;
  return UI.logSheet({h:'📜 전투 기록',cls:'rgsheet rglog',tabs,line,empty:'아직 전투가 없어요',toEnd:false,label:(x,i)=>i===0?'방금':`${i}번 전`,title:x=>x.t});}
/* ---------- 전투 보기 ---------- */
function bgAsk(text,yes){const L=openLayer(`<div class="sheet"><p>${text}</p><div class="btns"><button type="button" class="btn" data-close>아니요</button><button type="button" class="btn go" id="bgYes">네</button></div></div>`);L.querySelector('#bgYes').onclick=()=>{closeLayer();yes();};}
function bgFight(){if(BGbusy)return;const P=bgMe();if(P.pend)return bgDiscover();if(P.itemOff)return bgItemPick();
  if(P.hand.some(m=>m.id!=='reward')&&P.board.length<BG.RULES.boardMax)return bgAsk('손에 낼 수 있는 포켓몬이 있어요. 그래도 전투할까요?',bgFightGo);bgFightGo();}
async function bgFightGo(){if(BGbusy)return;const P=bgMe();BGbusy=true;BGsel=null;BGplace=null;const g=BG.G;
  const pre=g.players.map(Q=>Q.hp+Q.armor);
  const res=BG.endRecruit();save();const mine=res.find(r=>r.a===0||r.b===0);
  const flip=mine.b===0,oi=flip?mine.a:mine.b,opp=oi>=0?g.players[oi]:null;
  const won=mine.win===-1?0:mine.win===(flip?1:0)?1:-1,lost=pre[0]-P.hp-P.armor;
  bgMvpAdd(g,mine,flip);
  (g.flogs||(g.flogs=[])).push({t:`${g.round}라운드 · ${opp?opp.name:'유령'} · ${won>0?'이김':won<0?'짐':'비김'}`,l:[...bgFightLines(mine.steps||[],flip),won>0?`결과: 이김 · 상대에게 ${mine.dmg} 피해`:won<0?`결과: 짐 · 내 체력 -${lost}`:'결과: 비김']});g.flogs=g.flogs.slice(-LIMITS.fightLogs);save();
  await bgPlay(mine,flip,opp,{won,pre,oi});
  {const d=bgDmgParts(g,mine);if(d&&mine.dmg>0)UI.band(`${won>0?'⚔️':'💥'} 등급 ${d.tier} + 남은 포켓몬 ${d.surv} = ${d.sum}${d.cap?` → 최대 ${d.dmg}`:''}`,won>0?'gain':'warn');}
  const box=$('#bgFres');if(!box)return;
  box.innerHTML=`<b class="${won>0?'win':won<0?'lose':''}">${won>0?`이겼어요! ${opp?opp.name:'유령'}에게 ${mine.dmg} 피해`:won<0?`졌어요… 체력 -${lost}`:'비겼어요'}</b>
    ${g.over?'':`<small>남은 트레이너 ${BG.alive().length}명${BG.alive().length<8?` · 탈락: ${g.players.filter(Q=>Q.dead).sort((a,b)=>a.place-b.place).map(Q=>Q.name).join(', ')}`:''}</small>`}<button type="button" class="bgbtn" id="bgFlog">📜 전투 기록</button><button type="button" class="bgbig" id="bgNext">${g.over?'결과 보기':'다음 라운드 ▶'}</button>`;
  box.hidden=false;(won>0?SND.win:won<0?SND.lose:SND.turn)();
  box.querySelector('#bgFlog').onclick=bgLogSheet;
  box.querySelector('#bgNext').onclick=()=>{BGbusy=false;if(g.over)return bgOver();BG.startRound();save();bgRecruit();bgRoundBanner();};}
const bgC=e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,r};};
async function bgPlay(r,flip,opp,o){const g=BG.G,P=bgMe();const S=r.steps||[];
  const oppHp=opp?o.pre[o.oi]:0;
  const R=bgShow(`<div class="bg bgfight"><div class="bgtop"><span class="bgr">${g.round}라운드 전투</span></div>
    <div class="bgf-who foe"><img src="${opp?bgTrImg(opp.tr):'trainers/agatha.png'}" alt=""><b>${opp?opp.name:'유령 '+(r.ghost||'')}</b>${opp?`<span>❤️ <em>${oppHp}</em> · ${'⭐'.repeat(opp.tier)}</span>`:''}</div>
    <div class="bgf-row" id="bgF1"></div><div class="bgf-mid" id="bgFmsg"></div><div class="bgf-row" id="bgF0"></div>
    <div class="bgf-who me"><img src="${bgTrImg(P.tr)}" alt=""><b>나 · ${P.name}</b><span>❤️ <em>${o.pre[0]}</em></span></div>
    <div class="bgvs"><img class="l" src="${bgTrImg(P.tr)}" alt=""><b>VS</b><img class="r" src="${opp?bgTrImg(opp.tr):'trainers/agatha.png'}" alt=""></div>
    <div class="bgf-res" id="bgFres" hidden></div>${UI.speedBtn()}<button type="button" class="bgskip" id="bgSkip">결과로 ⏭</button></div>`,'battle');
  let skip=false;const sk=R.querySelector('#bgSkip');sk.onclick=()=>{skip=true;sk.remove();};
  UI.bindSpeed(R);
  const sides=B=>flip?[B[1],B[0]]:B;const T=ms=>skip?Promise.resolve():bgWait(UI.t(ms));
  const draw=B=>{const [m,f]=sides(B);R.querySelector('#bgF0').innerHTML=m.map((u,j)=>bgTok(u,'f',j)).join('');R.querySelector('#bgF1').innerHTML=f.map((u,j)=>bgTok(u,'f',j)).join('');fixImgs();};
  const el=u=>R.querySelector(`.bgt[data-u="${u}"]`);const msg=t=>{const m=R.querySelector('#bgFmsg');if(m)m.textContent=t;};
  /* 효과 발동 보여주기: 카드 0.1초 커짐 · 시점 아이콘 0.5초 · 대상에게 선. 영웅 능력은 초상이 빛남. 동시 발동은 순서대로 짧게 */
  const who=s=>(s===0)!==flip?'me':'foe';
  const fxLine=(a,b)=>{const p=bgC(a),q=bgC(b),dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);if(d<4)return;const l=document.createElement('i');l.className='bgfx-line';
    l.style.cssText=`left:${p.x}px;top:${p.y}px;width:${d}px;transform:rotate(${Math.atan2(dy,dx)}rad)`;document.body.appendChild(l);setTimeout(()=>l.remove(),UI.t(420)+50);};
  async function playFx(list){if(!list||!list.length)return;const gap=list.length>4?140:260;
    for(const e of list){if(skip||!R.isConnected)return;const hero=e.slot<0||e.hero;
      const src=e.slot>=0?el(e.u):null,por=hero?R.querySelector(`.bgf-who.${who(e.side)} img`):null,at=src||por;if(!at)continue;
      if(por){por.classList.remove('bgfx-glow');void por.offsetWidth;por.classList.add('bgfx-glow');}
      if(src&&!REDUCED)src.animate([{transform:'scale(1)'},{transform:'scale(1.15)',offset:.5},{transform:'scale(1)'}],{duration:UI.t(200)});
      const c=bgC(at),ic=document.createElement('b');ic.className='bgfx-ic';ic.textContent=BGFX_IC[bgFxKey(e)]||'✨';ic.style.cssText=`left:${c.x}px;top:${c.r.top}px`;document.body.appendChild(ic);setTimeout(()=>ic.remove(),UI.t(500)+50);
      if(!REDUCED)(e.tg||[]).forEach(t=>{const b=el(t.u);if(b&&b!==at)fxLine(at,b);});
      await T(gap);}}
  const vs=R.querySelector('.bgvs');if(!S.length){vs.remove();msg('');sk.remove();return;}
  draw(S[0].B);await T(1500);vs.remove();
  const meFirst=(S[0].first===0)!==flip;msg(meFirst?'내 포켓몬이 먼저 공격해요':'상대가 먼저 공격해요');await T(700);
  for(let k=1;k<S.length&&!skip;k++){const st=S[k],prev=S[k-1];if(!R.isConnected)return;
    const before=new Map(prev.B.flat().map(u=>[String(u.u),u])),after=new Map(st.B.flat().map(u=>[String(u.u),u]));
    if(st.k==='soc'&&st.fx&&st.fx.length){msg('🔔 전투 시작 효과!');SND.sparkle&&SND.sparkle();await playFx(st.fx);await T(200);}
    let att=null;
    if(st.k==='atk'){const a=el(st.a),t=el(st.t);att=before.get(String(st.a));
      if(a&&t&&!REDUCED){const ra=a.getBoundingClientRect(),rt=t.getBoundingClientRect();a.style.zIndex=5;
        await a.animate([{transform:'none'},{transform:`translate(${(rt.left-ra.left)*.8}px,${(rt.top-ra.top)*.8}px) scale(1.12)`,offset:.55},{transform:'none'}],{duration:440/UI.speed(),easing:'ease-in'}).finished.catch(()=>{});}
      const hits=(st.cl||[st.t]).map(u=>el(u)).filter(Boolean);
      hits.forEach(h=>{const c=bgC(h);particles(c.x,c.y,att?bgType(att.t).color:'#fff',att&&att.a>=6?16:9,att&&att.a>=6?70:45);h.classList.add('hurt');});
      SND.hit&&SND.hit(Math.min(8,att?att.a:1));msg('');if(st.fx&&st.fx.length)await playFx(st.fx);}
    // 피해 숫자 · 방어막 · 맹독 · 쓰러짐 (지우기 전 자리에서)
    let faint=null;
    before.forEach((u,id)=>{const e=el(id);if(!e)return;const n=after.get(id);const c=bgC(e);
      if(u.kw.includes('shield')&&(!n||!n.kw.includes('shield'))){floatText(c.x,c.y-10,'💠','info',0,22);typeof ring==='function'&&ring(c.x,c.y,'#8fd3ff',90);}
      if(!n){e.classList.add('faint');if(att&&att.kw.includes('poison')&&String(st.t)===id)floatText(c.x,c.y,'☠️','info',0,22);faint=faint||u;}
      else if(n.h<u.h)floatText(c.x,c.r.top+8,'-'+(u.h-n.h),'dmg',0,17);});
    if(faint&&UI.speed()<4&&SND.faint)SND.faint(BG.dexOf(faint));
    await T(220);draw(st.B);
    after.forEach((u,id)=>{const o2=before.get(id),e=el(id);if(!e)return;if(!o2){e.classList.add('born');}else if(u.a>o2.a||u.h>o2.h){e.classList.add('buff');}});
    await T(st.k==='atk'?380:600);}
  draw(S[S.length-1].B);msg('');if(sk.isConnected)sk.remove();
  // 끝: 남은 포켓몬이 진 쪽 트레이너에게 달려가 피해
  if(o.won!==0&&r.dmg>0){const mineWin=o.won>0,row=R.querySelector(mineWin?'#bgF0':'#bgF1'),tgt=R.querySelector(mineWin?'.bgf-who.foe img':'.bgf-who.me img');
    if(tgt&&row){const ct=bgC(tgt);msg(mineWin?'공격!':'아야!');
      for(const e of row.querySelectorAll('.bgt')){if(skip||REDUCED)break;const r0=e.getBoundingClientRect();e.animate([{transform:'none'},{transform:`translate(${ct.x-r0.left-r0.width/2}px,${ct.y-r0.top-r0.height/2}px) scale(.8)`,opacity:.6},{transform:'none'}],{duration:380/UI.speed()});await T(110);}
      await T(250);floatText(ct.x,ct.y,'-'+r.dmg,'huge',0,34);particles(ct.x,ct.y,'#ff6b5a',22,90);SND.face&&SND.face();
      tgt.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:300});
      if(!mineWin&&typeof flash==='function')flash('hurt');
      const em=tgt.parentElement.querySelector('em');if(em)em.textContent=mineWin?(opp?opp.hp:''):P.hp;await T(500);}}
  msg('');}

/* ---------- 결과 · 보상 ---------- */
function bgOver(){const g=BG.use(BGS().game);if(!g.players.every(P=>P.place))BG.finishAi();const P=bgMe(),S=BGS();let prize=g.prize,newTr=[];
  if(!g.recorded){g.recorded=1;const before=bgUnlocked();const st=S.stats;{const u=bgNextUnl(st);g.unlPre=u?{name:u.name,k:u.k,m:u.m,n:u.n,how:u.how}:null;}const b0=st.best,n0=st.games; /* (G3) */
    const fk=`${P.tr}:${g.chal||0}`,fw=S.firstWin||(S.firstWin={});g.recog=[n0>0&&(!b0||P.place<b0)?{k:'best',t:`${P.place}등`}:null,P.place===1&&!fw[fk]?{k:'first',t:`${g.chal?'🔥'+g.chal+' ':''}1등`}:null].filter(Boolean);if(P.place===1)fw[fk]=1;
    st.games++;if(P.place===1)st.first++;if(P.place<=4)st.top4++;st.best=st.best?Math.min(st.best,P.place):P.place;
    UI.recAdd('bg',P.tr,g.chal||0,{win:P.place===1,v:-P.place,t:`${P.place}등`});(S.hist||(S.hist=[])).unshift({place:P.place,tr:P.tr,ch:g.chal||0,round:g.round,ts:Date.now(),board:P.board.map(m=>[m.id,BG.dexOf(m)])});S.hist.length=Math.min(S.hist.length,LIMITS.bgHist);
    /* 분석용 자세한 기록: 마지막 3판만 */
    (S.logs||(S.logs=[])).unshift({ts:Date.now(),place:P.place,tr:P.tr,round:g.round,triples:P.triples,types:g.types,players:g.players.map(Q=>[Q.tr,Q.place,Q.style||'']),final:P.board.map(m=>m.id+(m.ev?'*':'')+' '+m.a+'/'+m.h),rounds:g.my||[]});S.logs.length=Math.min(S.logs.length,3);
    statLog({m:'bg',tr:P.tr,pl:P.place,rd:g.round,ch:g.chal||0,tri:P.triples,tier:P.tier,types:g.types});
    if(g.day)UI.dayRec('bg',g.day,9-P.place,`${P.place}등 · ${bgTrOf(P.tr).name}`);prize=g.prize={coins:Math.round((BG_PRIZE[P.place]||BG.TUNING.prizeMin)*bgChalMul(g.chal||0)),tickets:0};giveReward(prize);
    {const mx=bgChalMax();if(P.place<=2&&(g.chal||0)>=mx&&mx<BG.CHAL.length-1){S.chalMax=mx+1;g.chalUp=mx+1;}}
    if(typeof missionEvent==='function'){missionEvent('bg',1);if(P.place<=4)missionEvent('bgtop4',1);if(P.triples)missionEvent('bgevo',P.triples);
      if(P.place===1)missionEvent('bgfirst',1);if(P.tier>=6||(g.my||[]).some(r=>r.tier>=6||r.acts.includes('u6')))missionEvent('bgtier6',1);
      const my=g.my||[];missionEvent('bgbuy',my.reduce((n,r)=>n+r.acts.filter(a=>a.startsWith('b:')).length,0));
      const lastB=(my.filter(r=>r.board).slice(-1)[0]||{}).board||P.board.map(m=>m.id),tc={};lastB.forEach(x=>{const c=BG.CARD[(typeof x==='string'?x.split(' ')[0]:x).replace('*','')];if(c&&c.t)tc[c.t]=(tc[c.t]||0)+1;});
      if(Object.values(tc).some(n=>n>=5))missionEvent('bgtype',1);}
    newTr=bgUnlocked().filter(id=>!before.includes(id));}
  const rows=g.players.slice().sort((a,b)=>a.place-b.place).map(Q=>`<div class="bgo-row${Q.i===0?' me':''}"><b>${Q.place}</b><img src="${bgTrImg(Q.tr)}" alt=""><span>${Q.name}${Q.i===0?' (나)':''}</span><small>${Q.board.slice(0,7).map(m=>`<img src="${spr(BG.dexOf(m))}" alt="">`).join('')}</small></div>`).join('');
  /* (C3) 순위 화면 위에 결과 시트: 등수 · 마지막 진 · 가장 활약한 포켓몬 · 받은 코인 */
  const R=bgShow(`<div class="bg bgover"><div class="bgtop"><b>🏟️ 최종 순위</b></div>
    <div class="bgo-list">${rows}</div><div class="bgh-btns"><button type="button" class="bgbig" id="bgAgain">한 판 더</button><button type="button" class="bgbig sub" id="bgX">나가기</button></div></div>`);
  const lastB=P.board.length?P.board.map(m=>({id:m.id,ev:m.ev})):((g.my||[]).filter(r=>r.board).slice(-1)[0]||{board:[]}).board.map(x=>{const k=x.split(' ')[0];return{id:k.replace('*',''),ev:k.endsWith('*')?1:0};});
  const mv=Object.entries(g.mvp||{}).sort((a,b)=>b[1]-a[1])[0],mvm=mv?{id:mv[0].replace('*',''),ev:mv[0].endsWith('*')?1:0}:null;
  const L=UI.resultSheet({cls:'bgosheet',big:`<span>${P.place===1?'🏆':P.place<=4?'🎖️':'🥲'}</span><b>${P.place}등</b>`,
    body:`${UI.recBadges(g.recog)}${bgRecap(g)}<div class="bgo-sb">${lastB.slice(0,7).map(m=>`<img src="${spr(BG.dexOf(m))}" alt="">`).join('')||'<small>진이 비었어요</small>'}</div>
      ${mvm&&BG.CARD[mvm.id]?`<div class="bgo-mvp"><img src="${spr(BG.dexOf(mvm))}" alt=""><span><small>가장 활약</small><b>${esc(BG.CARD[mvm.id].name)}${mvm.ev?'★':''}</b><small>준 피해 ${mv[1]}</small></span></div>`:''}
      ${prize?`<div class="bgo-prize">${prize.coins?`<span>${UI.ic('coin',14)} +${prize.coins}</span>`:''}${prize.tickets?`<span>🎫 +${prize.tickets}</span>`:''}${P.triples?`<span>✨ 진화 ${P.triples}</span>`:''}</div>`:''}
      ${g.chal?`<div class="bgo-chal">🔥 도전 ${g.chal}단계</div>`:''}${g.chalUp?`<div class="bgo-chal up">🔓 도전 ${g.chalUp}단계 열림</div>`:''}
      ${g.unlPre?UI.unlBar({name:g.unlPre.name,n:S.stats[g.unlPre.k]||0,m:g.unlPre.m,from:Math.round(g.unlPre.n/g.unlPre.m*100),how:g.unlPre.how}):''}${newTr.map(id=>`<div class="bgo-unlock"><img src="${bgTrImg(id)}" alt=""><span><b>🔓 ${bgTrOf(id).name}</b></span></div>`).join('')}`,
    btns:`<button type="button" class="btn" data-close>순위 보기</button><button type="button" class="btn go" id="bgAgain2">한 판 더</button>`});
  if(P.place===1)UI.later(()=>UI.celebrate(3,{num:'🏆 1등'}),350); // (G1)
  L.querySelector('#bgAgain2').onclick=()=>{closeLayer();bgNew();};
  S.game=null;save();if(P.place<=4)typeof confetti==='function'&&confetti(P.place===1?80:30);(P.place<=4?SND.win:SND.lose)();
  R.querySelector('#bgAgain').onclick=bgNew;R.querySelector('#bgX').onclick=bgHome;}
