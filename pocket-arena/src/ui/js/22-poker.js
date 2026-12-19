/* ============================================================
   포커몬 화면 — 가방·도전 단계 고르기 · 블라인드(건너뛰기 쿠폰) · 손패 · 점수 연출 · 정산 · 상점(도구·팩) · 팩 · 결과 · 도감 · 해금
   규칙은 poker.js(PK). 한 판은 순수 데이터라 SAVE.pk.run 에 그대로 저장한다. 화면 그릇은 #rogue 를 같이 쓴다.
   카드는 "숫자가 주인공": 왼쪽 위에 큰 숫자, 타입은 카드 색 + 아이콘, 포켓몬은 그림. 강화는 오른쪽 위 배지, 리본은 오른쪽 아래.
   해금: 엔진이 run.ctr 에 쌓은 기록을 pkSync 가 SAVE.pk.life 로 옮기고, 조건을 채우면 "새로 열림!"을 띄운다.
   ============================================================ */
function PKS(){const S=SAVE.pk||(SAVE.pk={run:null,stats:{runs:0,wins:0,bestAnte:0,bestScore:0},hist:[]});
  if(!S.life){S.life={runs:S.stats.runs||0,wins:S.stats.wins||0,mx_ante:S.stats.bestAnte||0,mx_best:S.stats.bestScore||0,losses:(S.hist||[]).filter(h=>!h.won&&!h.quit).length};
    (S.hist||[]).forEach(h=>{Object.entries(h.plays||{}).forEach(([k,v])=>{S.life['p_'+k]=(S.life['p_'+k]||0)+v;});(h.jk||[]).forEach(id=>{S.seen=S.seen||[];if(!S.seen.includes(id))S.seen.push(id);});});}
  S.unl=S.unl||[];S.seen=S.seen||[];S.stk=S.stk||{};S.fresh=S.fresh||[];S.chw=S.chw||{};return S;}
let PKsel=[],PKsort='rank',PKbusy=false,PKtip=null;
let PKskip=false; // (G5) 점수 세는 동안 누르면 끝으로
const pkWait=ms=>PKskip?Promise.resolve():UI.wait(UI.t(ms)); // (C8) 나가면 멈춤
const pkFmt=n=>Math.floor(n).toLocaleString('ko-KR');
function pkShow(html){UI.openMode('pk',()=>{PKbusy=false;});const R=$('#rogue');$('#home').hidden=true;$('#game').hidden=true;$('#editor').hidden=true;R.hidden=false;R.innerHTML=html;R.querySelectorAll('.pkhand').forEach(pkFitHand);UI.on(window,'resize',()=>R.querySelectorAll('.pkhand').forEach(pkFitHand));fixImgs();SND.music('route');return R;}
// 손패가 몇 장이든 화면 너비 안에 들어가게 카드 겹침을 정한다 (8장 → 살짝, 10장 이상 → 더 많이)
function pkFitHand(el){const n=el.querySelectorAll('.pkc').length;if(n<2)return;const cw=el.querySelector('.pkc').offsetWidth||58,w=el.clientWidth-16;
  const step=Math.min(cw+4,(w-cw)/(n-1));el.style.setProperty('--ov',Math.min(4,step-cw)+'px');}
function pkExit(){PKsel=[];PKbusy=false;const R=$('#rogue');R.hidden=true;R.innerHTML='';showHome('battle');}
const pkRun=()=>PK.run;
function pkSave(){pkSync();PKS().run=PK.run&&!PK.run.over&&!PK.run.ended?PK.run:null;save();}

/* ---------- 해금 ---------- */
function pkLife(){const S=PKS();return Object.assign({},S.life,{seen:S.seen.length,bagwins:Object.values(S.stk).filter(v=>v>0).length});}
function pkSync(){const S=PKS(),r=PK.run;
  if(r){const c=r.ctr||{},s=r.ctrS||{};for(const k in c){if(k.startsWith('mx_'))S.life[k]=Math.max(S.life[k]||0,c[k]);else S.life[k]=(S.life[k]||0)+c[k]-(s[k]||0);}r.ctrS=Object.assign({},c);
    (r.seen||[]).forEach(id=>{if(!S.seen.includes(id))S.seen.push(id);});}
  const L=pkLife(),fresh=[];
  PK.UNLOCKS.forEach(u=>{if(!S.unl.includes(u.id)&&(L[u.k]||0)>=u.n){S.unl.push(u.id);fresh.push(u);}});
  fresh.forEach(u=>{S.fresh.push(u.id);PKpopQ.push(u);});if(fresh.length)pkPopNext();return fresh;}
// 새로 열림 알림은 하나씩 차례로. 한꺼번에 많이 열리면 3개만 보여 주고 나머지는 한 줄로.
const PKpopQ=[];let PKpopOn=false;
function pkPopNext(){if(PKpopOn)return;const u=PKpopQ.shift();if(!u)return;PKpopOn=true;
  if(PKpopQ.length>=3){const n=PKpopQ.length+1;PKpopQ.length=0;pkUnlockPop({many:n});}else pkUnlockPop(u);
  setTimeout(()=>{PKpopOn=false;pkPopNext();},3300);}
const pkLocked=()=>{const S=PKS();return PK.UNLOCKS.filter(u=>!S.unl.includes(u.id)).map(u=>u.id);};
const pkIsLocked=id=>PK.UNLOCKS.some(u=>u.id===id)&&!PKS().unl.includes(id);
function pkUName(u){return u.kind==='joker'?PK.JOKER[u.id].name:u.kind==='bag'?PK.BAG[u.id].name:PK.VOUCHER[u.id].name;}
function pkUIcon(u){if(u.kind==='joker')return `<img src="${spr(PK.JOKER[u.id].dex)}" alt="">`;if(u.kind==='bag')return `<span class="pkbagi" style="--bc:${PK.BAG[u.id].color}">🎒</span>`;return `<span class="pkvi">${PK.VOUCHER[u.id].icon}</span>`;}
const PK_KIND={joker:'동료',bag:'출발 가방',voucher:'도구'};
function pkUnlockPop(u){const el=document.createElement('div');el.className='pkunl';el.innerHTML=u.many?`<span class="pkvi">🔓</span><div><small>새로 열림!</small><b>${u.many}개가 한꺼번에 열렸어요</b><span>도감에서 확인해 보세요</span></div>`:`${pkUIcon(u)}<div><small>🔓 새로 열림! · ${PK_KIND[u.kind]}</small><b>${pkUName(u)}</b><span>${u.text} 달성</span></div>`;
  document.body.appendChild(el);fixImgs();SND.sparkle&&SND.sparkle();setTimeout(()=>el.remove(),3200);}

/* ---------- 카드 · 동료 · 아이템 그림 ---------- */
function pkCard(c,o){o=o||{};const S=PK.SUITS[c.s]||PK.SUITS.f,lab=PK.rankLabel(c.r);
  if(o.down)return `<button type="button" class="pkc down${o.sel?' sel':''}" data-u="${c.u}"><span class="pkc-bk">?</span></button>`;
  const cls=['pkc'];if(o.sel)cls.push('sel');if(o.dim)cls.push('dim');if(o.deb)cls.push('deb');if(c.r>=11&&c.r<=13)cls.push('face');if(c.e)cls.push('e-'+c.e);if(c.ed)cls.push('ed-'+c.ed);
  const rb=c.rb?`<i class="pkc-rb" style="--rb:${PK.RIB[c.rb].color}"></i>`:'',bc=c.bc?`<i class="pkc-bc">+${c.bc}</i>`:'';
  if(c.e==='stone')return `<button type="button" class="${cls.join(' ')}" data-u="${c.u}" aria-label="바위 카드"><span class="pkc-stone">🪨</span><b class="pkc-st">+50</b>${rb}${bc}</button>`;
  const en=c.e?`<i class="pkc-en">${PK.ENH[c.e].icon}</i>`:'';
  return `<button type="button" class="${cls.join(' ')}" style="--c:${S.color};--bg:${S.bg}" data-u="${c.u}" aria-label="${S.name} ${lab}">
    <span class="pkc-rk"><b>${lab}</b></span><img src="${spr(PK.ART[c.s][c.r])}" alt=""><i class="pkc-ic">${S.icon}</i>${en}<span class="pkc-rk2">${lab}</span>${rb}${bc}</button>`;}
function pkCardInfo(c){const t=[];if(c.e)t.push(`${PK.ENH[c.e].icon} <b>${PK.ENH[c.e].name}</b>: ${PK.ENH[c.e].text}`);if(c.ed)t.push(`✨ <b>${PK.ED[c.ed].name}</b>: ${PK.ED[c.ed].text}`);
  if(c.rb)t.push(`🎀 <b>${PK.RIB[c.rb].name}</b>: ${PK.RIB[c.rb].text}`);if(c.bc)t.push(`⛏ 영구 +${c.bc} 칩`);return t.join('<br>');}
const PK_RAR={C:['일반','var(--r-C)'],U:['고급','var(--r-U)'],R:['희귀','var(--r-R)'],L:['전설','#e05cff']};
function pkJBadge(J){const d=PK.JOKER[J.id];if(d.evo){const have=d.evo.on==='v'?(J.v||0):(J.n||0);return{t:`${Math.min(have,d.evo.goal)}/${d.evo.goal}`,evo:1};}
  if(d.show)return J.v?{t:d.show(J)}:null;return d.grow&&J.v?{t:'+'+J.v}:null;}
function pkJoker(J,i,o){o=o||{};const d=PK.JOKER[J.id];const b=pkJBadge(J);
  return `<button type="button" class="pkj${o.sleep?' sleep':''}${J.ed?' ed-'+J.ed:''}${d.legend?' leg':''}" style="--rc:${PK_RAR[d.r][1]}" data-j="${i}"><img src="${spr(d.dex)}" alt="">${b?`<i class="pkj-v${b.evo?' evo':''}">${b.evo?'⬆':''}${b.t}</i>`:''}${o.sleep?'<i class="pkj-z">💤</i>':''}${J.eternal?'<i class="pkj-pin">📌</i>':''}</button>`;}
const pkItemIcon=id=>({berry:'🫐',tm:'💿',stone:'🔮'})[PK.ITEM[id].kind];
const PK_IKIND={berry:'열매',tm:'기술머신',stone:'신비한 돌'};
function pkItemText(id){const t=PK.ITEM[id];if(t.kind==='berry'){const h=PK.HAND[t.hand],r=pkRun(),lv=r?r.levels[t.hand]:1;return `<b>${h.name}</b> 레벨업 (Lv.${lv} → ${lv+1}) · +${h.lc}칩 +${h.lm}배수`;}return t.text;}
const pkEdTag=ed=>ed?`<small class="pked ed-${ed}">${PK.ED[ed].name}</small>`:'';
function pkJokerRow(o){o=o||{};const r=pkRun(),m=PK.mods(),sl=r.rd&&r.rd.sleepIdx;const js=r.jokers.map((J,i)=>pkJoker(J,i,{sleep:o.showSleep&&sl===i})).join('');
  const empty=Array(Math.max(0,m.js-r.jokers.length)).fill('<span class="pkj empty"></span>').join('');
  const cons=r.cons.map((id,i)=>`<button type="button" class="pki k-${PK.ITEM[id].kind}" data-ci="${i}"><span>${pkItemIcon(id)}</span><small>${PK.ITEM[id].name}</small></button>`).join('')+Array(Math.max(0,m.cs-r.cons.length)).fill('<span class="pki empty"></span>').join('');
  return `<div class="pkrow"><div class="pkjs">${js}${empty}</div><div class="pkis">${cons}</div></div>`;}
function pkTop(){const r=pkRun(),B=PK.BAG[r.bag]||PK.BAG.red;
  return UI.top({chips:[{k:'pk-ante',ic:'floor',v:`${Math.min(r.ante,8)}/8${r.ante>8?` ♾${r.ante-8}`:''}`},{k:'pk-money',ic:'coin',v:r.money,n:r.money}],
    head:`${B.name||'가방'}${r.ch?` · ${PK.CHAL[r.ch].icon} 챌린지`:''}${r.stake>1?` · ${r.stake}단계`:''}`,back:()=>{pkSave();pkHome();},
    menu:[{ic:'🎒',t:'판 정보',fn:()=>pkRunInfo()},{ic:'📜',t:'기록',fn:()=>pkLogSheet()},{ic:'🃏',t:'족보',fn:()=>pkRules()},UI.sndItem()]});}
function pkLogSheet(){const r=pkRun(),tabs=[];if(r.rd&&r.phase==='play')tabs.push({t:'이번 라운드',l:r.rd.log||[]});(r.plog||[]).slice().reverse().forEach(x=>tabs.push(x));
  const line=t=>/^ +· /.test(t)?`<div class="lg-sub">${esc(t.replace(/^ +· /,''))}</div>`:`<div class="lg-act${/^버림/.test(t)?'':' me'}">${esc(t)}</div>`;
  return UI.logSheet({h:'📜 기록',cls:'rgsheet rglog',tabs,line,fillEmpty:true,label:(x,i)=>x.t==='이번 라운드'?'이번':`${i+(tabs[0]&&tabs[0].t==='이번 라운드'?0:1)}번 전`,title:x=>x.t!=='이번 라운드'?x.t:''});}
function pkBindCommon(R){UI.bindTop(R);
  R.querySelectorAll('[data-ci]').forEach(b=>b.onclick=()=>pkConsSheet(+b.dataset.ci));
  const jBtns=Array.from(R.querySelectorAll('.pkjs [data-j]'));
  jBtns.forEach(b=>{let st=null;
    const end=()=>{if(!st)return;if(st.ghost)st.ghost.remove();b.classList.remove('dragging');jBtns.forEach(x=>x.classList.remove('drag-over'));st=null;};
    b.addEventListener('pointerdown',e=>{if(PKbusy)return;const r=pkRun();if(!r||r.jokers.length<2)return;
      st={from:+b.dataset.j,x0:e.clientX,y0:e.clientY,on:false,to:+b.dataset.j,ghost:null,pid:e.pointerId};b.setPointerCapture&&b.setPointerCapture(e.pointerId);});
    b.addEventListener('pointermove',e=>{if(!st||e.pointerId!==st.pid)return;const dx=e.clientX-st.x0;
      if(!st.on&&Math.abs(dx)>10){st.on=true;const g=b.cloneNode(true);g.classList.add('drag-ghost');g.style.width=(b.offsetWidth||50)+'px';document.body.appendChild(g);st.ghost=g;b.classList.add('dragging');}
      if(st.on&&st.ghost){st.ghost.style.left=e.clientX+'px';st.ghost.style.top=e.clientY+'px';
        let best=st.from,bestD=1e9;jBtns.forEach(x=>{const r=x.getBoundingClientRect(),cx=r.left+r.width/2,d=Math.abs(e.clientX-cx);if(d<bestD){bestD=d;best=+x.dataset.j;}x.classList.remove('drag-over');});
        st.to=best;const t=jBtns.find(x=>+x.dataset.j===best);if(t&&best!==st.from)t.classList.add('drag-over');}});
    b.addEventListener('pointerup',e=>{if(!st||e.pointerId!==st.pid)return;const cur=st;end();
      if(cur.on){b.dataset.dragged='1';if(cur.to!==cur.from){let c=cur.from;while(c!==cur.to){const dir=c<cur.to?1:-1;if(!PK.moveJoker(c,dir))break;c+=dir;}SND.card&&SND.card();pkSave();pkRoute();}}});
    ['pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,end));
    b.onclick=()=>{if(b.dataset.dragged){delete b.dataset.dragged;return;}pkJokerSheet(+b.dataset.j);};});}
const pkTrImg=img=>trImg(img);
function pkRunInfo(){const r=pkRun(),B=PK.BAG[r.bag],st=PK.STAKES.filter(s=>s.n<=r.stake&&s.n>1),m=PK.mods();
  const tags=r.tags.map(t=>`<li>${PK.TAG[t].icon} <b>${PK.TAG[t].name}</b> — ${PK.TAG[t].text}</li>`).join('');
  const CH=r.ch?PK.CHAL[r.ch]:null;
  openLayer(`<div class="sheet">${CH?`<h3>${CH.icon} 챌린지: ${CH.name}</h3><p>${CH.text}</p>`:`<h3>🎒 ${B.name} · 도전 ${r.stake}단계</h3><p>${B.text}</p>`}${st.length?`<ul class="pkul">${st.map(s=>`<li>${s.name}: ${s.text}</li>`).join('')}</ul>`:''}
    <h4>🧰 산 도구</h4>${r.vouchers.length?`<ul class="pkul">${r.vouchers.map(v=>`<li>${PK.VOUCHER[v].icon} <b>${PK.VOUCHER[v].name}</b> — ${PK.VOUCHER[v].text}</li>`).join('')}</ul>`:'<p class="hint">아직 없어요. 상점에서 배지마다 하나씩 나와요.</p>'}
    ${tags?`<h4>🎫 가진 쿠폰</h4><ul class="pkul">${tags}</ul>`:''}${r.dbl?`<p>✌ 다음 쿠폰 ×${1+r.dbl}</p>`:''}
    <p class="hint">덱 ${r.deck.length}장 · 손패 ${m.hand}장 · 내기 ${m.hands}번 · 버리기 ${m.disc}번</p>
    <div class="btns"><button type="button" class="btn" id="pkDeckB">덱 보기</button><button type="button" class="btn primary" data-close>닫기</button></div></div>`).querySelector('#pkDeckB').onclick=()=>{closeLayer();pkDeckView();};}
function pkDeckView(){const r=pkRun(),so=PK.SUIT_KEYS;const cs=r.deck.slice().sort((a,b)=>(a.e==='stone')-(b.e==='stone')||so.indexOf(a.s)-so.indexOf(b.s)||b.r-a.r);
  const L=openLayer(`<div class="sheet pkdeck"><h3>🃏 덱 ${cs.length}장</h3><div class="pkdeck-g">${cs.map(c=>pkCard(c)).join('')}</div><p class="hint" id="pkDTip">카드를 누르면 설명이 나와요.</p><div class="btns"><button type="button" class="btn primary" data-close>닫기</button></div></div>`);
  fixImgs();L.querySelectorAll('.pkc').forEach(el=>el.onclick=()=>{const c=PK.card(+el.dataset.u);L.querySelector('#pkDTip').innerHTML=pkCardInfo(c)||`${PK.SUITS[c.s].icon} ${PK.rankLabel(c.r)} — 보통 카드`;});}

/* ---------- 첫 화면 ---------- */
function pkHome(){PKbusy=false;const S=PKS(),st=S.stats,live=S.run&&!S.run.over;pkSync();
  const hist=(S.hist||[]).slice(0,6).map(h=>`<div class="pkh-row"><b>${h.won?'🏆':'🏅 '+Math.min(h.ante,8)}</b><span>${h.won?'클리어':`배지 ${h.ante-1}개`}${h.ch&&PK.CHAL[h.ch]?` · ${PK.CHAL[h.ch].icon} ${PK.CHAL[h.ch].name}`:h.bag&&h.bag!=='red'&&PK.BAG[h.bag]?` · ${PK.BAG[h.bag].name}`:''}${h.stake>1?` · ${h.stake}단계`:''} · 최고 한 방 ${pkFmt(h.best)}</span><span class="pkh-mons">${(h.jokers||[]).map(d=>`<img src="${spr(d)}" alt="">`).join('')}</span></div>`).join('');
  const nU=S.unl.length,tU=PK.UNLOCKS.length,seenN=S.seen.length,tJ=PK.JOKERS.length;
  const R=pkShow(`<div class="pk pkhome">${UI.top({title:'🃏 포커몬',back:pkExit,menu:[{ic:'📊',t:'기록판',fn:()=>pkRecBoard()},UI.dayItem({m:'pk',title:'포커몬',how:'빨간 가방 · 1단계 · 오늘은 누구나 같은 패와 상점이에요.',start:(seed,day)=>pkNew('red',1,null,seed,day)}),{ic:'🃏',t:'족보와 규칙',fn:()=>pkRules()},UI.sndItem()]})}
    <div class="pkh-hero"><h2>족보로 관장을 이겨라!</h2><p>포켓몬 카드로 포커 족보를 만들어 <b>목표 점수</b>를 넘기면 이겨요.<br>점수는 <b class="c">칩</b> × <b class="m">배수</b>. <b>동료 포켓몬</b>을 모으면 점수가 폭발해요.</p>
      <div class="pkh-cards">${[[7,'f'],[7,'w'],[7,'g'],[7,'e']].map(([r,s],i)=>pkCard({u:-1-i,r,s})).join('')}</div></div>
    <div class="bgh-btns">${live?`<button type="button" class="bgbig" id="pkCont">이어하기 · 배지 ${Math.min(S.run.ante,8)}/8</button>`:''}<button type="button" class="bgbig${live?' sub':''}" id="pkNew">${live?'새로 시작':'시작하기'}</button>
      <div class="pkh-two"><button type="button" class="bgbig sub" id="pkDex">📖 도감<small>동료 ${seenN}/${tJ} · 해금 ${nU}/${tU}</small></button><button type="button" class="bgbig sub" id="pkRules">족보와 규칙</button></div></div>
    <div class="bgh-stats"><span>판 <b>${st.runs}</b></span><span>클리어 <b>${st.wins}</b></span><span>최고 배지 <b>${st.bestAnte?Math.min(st.bestAnte,8):'-'}</b></span><span>최고 한 방 <b>${st.bestScore?pkFmt(st.bestScore):'-'}</b></span></div>
    ${pkNextGoals()}
    ${hist?`<h3 class="bgh-t">최근 기록</h3><div class="bgh-list">${hist}</div>`:''}</div>`);
  UI.bindTop(R);R.querySelector('#pkRules').onclick=pkRules;R.querySelector('#pkDex').onclick=()=>pkDex('joker');
  R.querySelector('#pkNew').onclick=()=>live?pkAsk('지금 판을 그만두고 새로 시작할까요?',pkSetup):pkSetup();
  const c=R.querySelector('#pkCont');if(c)c.onclick=()=>{PK.use(S.run);pkRoute();};}
// 거의 다 채운 해금 조건 3개 ("다음 판엔 저거 열어야지")
function pkNextGoals(){const S=PKS(),L=pkLife();const left=PK.UNLOCKS.filter(u=>!S.unl.includes(u.id)).map(u=>({u,p:Math.min(1,(L[u.k]||0)/u.n)})).sort((a,b)=>b.p-a.p).slice(0,3);
  if(!left.length)return '';return `<h3 class="bgh-t">🔓 곧 열려요</h3><div class="pkgoals">${left.map(({u,p})=>`<div class="pkgoal"><span class="pkq">?</span><div><small>${PK_KIND[u.kind]}</small><b>${u.text}</b><i class="pkbar2"><i style="width:${p*100}%"></i></i><em>${pkFmt(Math.min(L[u.k]||0,u.n))} / ${pkFmt(u.n)}</em></div></div>`).join('')}</div>`;}
function pkAsk(msg,yes){const L=openLayer(`<div class="sheet"><p>${msg}</p><div class="btns"><button type="button" class="btn" data-close>아니요</button><button type="button" class="btn primary" id="pkYes">네</button></div></div>`);L.querySelector('#pkYes').onclick=()=>{closeLayer();yes();};}
/* 가방 · 도전 단계 고르기 */
function pkMaxStake(){const S=PKS();return Math.min(8,1+Math.max(0,...Object.values(S.stk)));}
function pkSetup(){const S=PKS();let bag=S.lastBag&&PK.BAG[S.lastBag]&&!pkIsLocked(S.lastBag)?S.lastBag:'red',stake=Math.min(S.lastStake||1,pkMaxStake());
  const draw=()=>{const L=pkLife();const B=PK.BAG[bag],mx=pkMaxStake();
    const R=pkShow(`<div class="pk pksetup">${UI.top({title:'🎒 출발 가방 고르기',back:pkHome})}
      <div class="pkbags">${PK.BAGS.map(b=>{const lk=pkIsLocked(b.id),u=PK.UNLOCKS.find(x=>x.id===b.id);const won=S.stk[b.id]||0;
        return `<button type="button" class="pkbag${b.id===bag?' on':''}${lk?' lock':''}" data-bag="${b.id}" style="--bc:${b.color}"><span class="pkbagi">${lk?'?':'🎒'}</span><b>${lk?'???':b.name}</b>${won?`<i class="pkstk">★${won}</i>`:''}${lk?`<small>${u.text}<br>${pkFmt(Math.min(L[u.k]||0,u.n))}/${pkFmt(u.n)}</small>`:''}</button>`;}).join('')}</div>
      <div class="pkbag-d" style="--bc:${B.color}"><b>🎒 ${B.name}</b><p>${B.text}</p>${S.stk[bag]?`<small>이 가방으로 도전 ${S.stk[bag]}단계까지 클리어 ★</small>`:''}</div>
      <h3 class="pk-t">도전 단계</h3><div class="pkstakes">${PK.STAKES.map(s=>`<button type="button" class="pkst${s.n===stake?' on':''}" data-st="${s.n}" ${s.n>mx?'disabled':''}>${s.n>mx?'🔒':s.n}</button>`).join('')}</div>
      <ul class="pkstake-d">${PK.STAKES.filter(s=>s.n<=stake).map(s=>`<li>${s.n===1?'⭐':'➕'} ${s.text}</li>`).join('')}</ul>
      <p class="bghint">${mx<8?`클리어하면 다음 도전 단계가 열려요 (지금 ${mx}단계까지).`:'모든 도전 단계가 열렸어요!'}</p>
      <div class="pks-btns"><button type="button" class="bgbig" id="pkGoRun">이 가방으로 시작!</button>${pkChalBtn()}</div></div>`);
    UI.bindTop(R);
    R.querySelectorAll('[data-bag]').forEach(b=>b.onclick=()=>{if(b.classList.contains('lock')){pkNote('아직 잠겨 있어요. 조건을 채우면 열려요.');return;}bag=b.dataset.bag;draw();});
    R.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{stake=+b.dataset.st;draw();});
    R.querySelector('#pkGoRun').onclick=()=>{S.lastBag=bag;S.lastStake=stake;pkNew(bag,stake);};
    const cb=R.querySelector('#pkChal');if(cb)cb.onclick=pkChal;};
  draw();}
function pkNew(bag,stake,ch,seed,day){const S=PKS();if(S.run&&!S.run.over){PK.use(S.run);pkFinish(S.run,true);}
  PK.newRun({seed:seed||(Date.now()^Math.floor(Math.random()*1e9))>>>0,bag:bag||'red',stake:stake||1,ch:ch||null,locked:pkLocked()});if(day&&pkRun())pkRun().day=day;PKsel=[];S.stats.runs++;S.life.runs=(S.life.runs||0)+1;S.fresh=[];pkSave();pkRoute();}
function pkRoute(){const r=pkRun();if(!r){pkHome();return;}
  ({select:pkSelect,play:pkPlay,cash:pkCash,shop:pkShop,pack:pkPack,over:pkOver}[r.phase]||pkHome)();}

/* ---------- 족보표 · 규칙 ---------- */
function pkRules(){const r=pkRun();const rows=PK.HANDS.filter(h=>!h.secret||(r&&r.plays[h.id])).map(h=>{const lv=r?r.levels[h.id]:1,hc=PK.handChips(h.id,lv);
    return `<div class="pkr-row"><b>${h.name}</b><small>${h.help}</small><span class="lv">Lv.${lv}</span><span class="c">${hc.chips}</span>×<span class="m">${hc.mult}</span>${r?`<i>${r.plays[h.id]||0}번</i>`:''}</div>`;}).join('');
  const m=r?PK.mods():null;
  openLayer(`<div class="sheet pkrules"><h3>🃏 족보표</h3><div class="pkr-list">${rows}</div>
    <ul><li>손패 ${m?m.hand:8}장에서 <b>최대 5장</b>을 골라 내요. 라운드마다 <b>내기 ${m?m.hands:4}번 · 버리기 ${m?m.disc:3}번</b>.</li>
    <li>점수 = (족보 칩 + 점수 내는 카드 숫자) × 배수. A=11, J·Q·K=10.</li>
    <li>점수 내는 카드만 계산돼요 (원페어면 같은 숫자 2장만).</li>
    <li>배지 하나 = 트레이너 둘 + <b>관장</b>. 관장은 한 가지를 막아요. 배지 8개를 모으면 클리어!</li>
    <li>트레이너는 <b>건너뛸</b> 수 있어요. 돈과 상점을 포기하는 대신 <b>보너스 쿠폰</b>을 받아요.</li>
    <li>💰5마다 이자 1. 상점: <b>동료</b>·<b>열매</b>(족보 레벨업)·<b>기술머신</b>(카드 바꾸기·강화)·<b>팩</b>·<b>도구</b>(그 판 내내 효과).</li>
    <li>동료는 <b>왼쪽부터</b> 차례로 발동해요. +배수 다음에 ×배수가 오면 점수가 훨씬 커져요. ⬆ 표시 동료는 조건을 채우면 진화해요.</li></ul>
    <h4>카드 강화</h4><div class="pkgl">${Object.values(PK.ENH).map(e=>`<span><b>${e.icon} ${e.name}</b> ${e.text}</span>`).join('')}</div>
    <h4>반짝이 (카드·동료)</h4><div class="pkgl">${Object.entries(PK.ED).map(([k,e])=>`<span><b class="pked ed-${k}">${e.name}</b> ${e.text}${k==='gold'?' (동료만)':''}</span>`).join('')}</div>
    <h4>리본</h4><div class="pkgl">${Object.values(PK.RIB).map(e=>`<span><b style="color:${e.color}">🎀 ${e.name}</b> ${e.text}</span>`).join('')}</div>
    <div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);}

/* ---------- 도감 ---------- */
function pkDex(tab){const S=PKS(),L=pkLife();const tabs=[['joker','동료'],['voucher','도구'],['bag','가방'],['item','아이템'],['boss','관장']];
  const lockOf=id=>PK.UNLOCKS.find(u=>u.id===id&&!S.unl.includes(id));
  const qCard=(u,extra)=>`<div class="pkdx q"><span class="pkq">?</span><div><b>${u?u.text:extra}</b>${u?`<i class="pkbar2"><i style="width:${Math.min(1,(L[u.k]||0)/u.n)*100}%"></i></i><em>${pkFmt(Math.min(L[u.k]||0,u.n))} / ${pkFmt(u.n)}</em>`:''}</div></div>`;
  let body='',head='';
  if(tab==='joker'){const evoFrom={};PK.JOKERS.forEach(j=>{if(j.evo&&typeof j.evo.to==='string')evoFrom[j.evo.to]=j;});['flareon','vaporeon','jolteon','espeon'].forEach(id=>evoFrom[id]=PK.JOKER.eevee);
    const seen=new Set(S.seen);head=`동료 ${PK.JOKERS.filter(j=>seen.has(j.id)).length} / ${PK.JOKERS.length}`;
    body=['C','U','R','L'].map(rr=>`<h4 style="color:${PK_RAR[rr][1]}">${PK_RAR[rr][0]}</h4><div class="pkdx-g">`+PK.JOKERS.filter(j=>j.r===rr).map(j=>{const lk=lockOf(j.id);if(lk)return qCard(lk);
      if(!seen.has(j.id))return qCard(null,j.evoOnly&&evoFrom[j.id]?`${seen.has(evoFrom[j.id].id)?evoFrom[j.id].name:'어떤 동료'}이(가) 진화하면 만나요`:j.legend?'무지개깃털로만 만나요':'아직 못 만났어요');
      return `<div class="pkdx" style="--rc:${PK_RAR[j.r][1]}"><img src="${spr(j.dex)}" alt=""><div><b>${j.name}${j.evoOnly?' <small>진화</small>':''}</b><p>${j.text}</p>${j.evo?`<small class="pkevo-t">⬆ ${j.evo.what} ${j.evo.goal} → ${typeof j.evo.to==='string'?(seen.has(j.evo.to)?PK.JOKER[j.evo.to].name:'???'):'타입에 따라 진화'}</small>`:''}</div></div>`;}).join('')+'</div>').join('');}
  else if(tab==='voucher'){head=`도구 ${PK.VOUCHERS.filter(v=>!lockOf(v.id)).length} / ${PK.VOUCHERS.length} 열림`;
    body=`<div class="pkdx-g">${PK.VOUCHERS.map(v=>{const lk=lockOf(v.id);if(lk)return qCard(lk);return `<div class="pkdx"><span class="pkvi">${v.icon}</span><div><b>${v.name}${v.up?' <small>업그레이드</small>':''}</b><p>${v.text}${v.up?` (${PK.VOUCHER[v.up].name}을 먼저 사야 나와요)`:''}</p></div></div>`;}).join('')}</div>`;}
  else if(tab==='bag'){head=`가방 ${PK.BAGS.filter(b=>!lockOf(b.id)).length} / ${PK.BAGS.length} 열림 · 도전 ${pkMaxStake()}단계까지`;
    body=`<div class="pkdx-g">${PK.BAGS.map(b=>{const lk=lockOf(b.id);if(lk)return qCard(lk);const w=S.stk[b.id]||0;
      return `<div class="pkdx"><span class="pkbagi" style="--bc:${b.color}">🎒</span><div><b>${b.name}</b><p>${b.text}</p><small class="pkstars">${[1,2,3,4,5,6,7,8].map(n=>n<=w?'★':'☆').join('')}</small></div></div>`;}).join('')}</div>`;}
  else if(tab==='item'){head='아이템 · 쿠폰';
    body=`<h4>🫐 열매</h4><div class="pkgl">${PK.BERRIES.map(b=>`<span><b>${b.name}</b> ${PK.HAND[b.hand].name} 레벨업</span>`).join('')}</div>
      <h4>💿 기술머신</h4><div class="pkgl">${PK.TMS.map(t=>`<span><b>${t.name}</b> ${t.text}</span>`).join('')}</div>
      <h4>🔮 신비한 돌</h4><div class="pkgl">${PK.STONES.map(t=>`<span><b>${t.name}</b> ${t.text}</span>`).join('')}</div>
      <h4>🎫 보너스 쿠폰</h4><div class="pkgl">${PK.TAGS.map(t=>`<span><b>${t.icon} ${t.name}</b> ${t.text}</span>`).join('')}</div>`;}
  else{head='관장';body=`<div class="pkdx-g">${PK.BOSSES.concat(PK.FINALS).map(b=>`<div class="pkdx"><img src="${pkTrImg(b.img)}" alt=""><div><b>${b.final?'👑 ':''}${b.name}${b.min>1?` <small>배지 ${b.min}부터</small>`:''}${b.final?' <small>배지 8</small>':''}</b><p>${b.text}</p></div></div>`).join('')}</div>`;}
  const R=pkShow(`<div class="pk pkdexs">${UI.top({title:`📖 도감 <small>${head}</small>`,back:pkHome})}
    <div class="pktabs">${tabs.map(([k,n])=>`<button type="button" class="${k===tab?'on':''}" data-tab="${k}">${n}</button>`).join('')}</div><div class="pkdx-body">${body}</div></div>`);
  UI.bindTop(R);R.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>pkDex(b.dataset.tab));}

/* ---------- 블라인드 고르기 ---------- */
function pkSelect(){const r=pkRun();const bl=[0,1,2].map(i=>PK.blindInfo(i)),m=PK.mods();
  const canRR=m.bossRR>(r.bossRR||0);const bossInfo=bl[2];const isFinal=r.ante===8;
  const bossWarn=bossInfo&&bossInfo.state!=='done'&&bossInfo.boss?`<div class="pkbwarn${isFinal?' final':''}"><b>${isFinal?'👑 최종 관장':'⚠️ 이번 관장'} · ${bossInfo.boss.name}</b><span>${bossInfo.off?'🛡 루기아가 능력을 막아요':bossInfo.boss.text}</span></div>`:'';
  const R=pkShow(`<div class="pk">${pkTop()}${pkJokerRow()}${r.tags.length||r.dbl?`<div class="pktags">🎫 ${r.tags.map(t=>`<span>${PK.TAG[t].icon} ${PK.TAG[t].name}</span>`).join('')}${r.dbl?`<span>✌ 다음 쿠폰 ×${1+r.dbl}</span>`:''}</div>`:''}
    <h3 class="pk-t">배지 ${Math.min(r.ante,8)} — 상대를 골라요</h3>${bossWarn}<div class="pkbl">${bl.map(b=>{const T=b.tag?PK.TAG[b.tag]:null;return `<div class="pkbl-it st-${b.state}${b.boss?' boss':''}">
      <img src="${pkTrImg(b.img)}" alt=""><div class="pkbl-tx"><b>${b.boss?'👑 관장 ':''}${b.name}</b>${b.boss?`<small>${b.off?'🛡 루기아가 능력을 막아요':b.boss.text}</small>`:''}<span>목표 <b>${pkFmt(b.target)}</b> · 보상 💰${b.reward}</span>
      ${T&&b.state!=='done'?`<button type="button" class="pktag" data-tag="${b.tag}">${T.icon} <b>건너뛰면</b> ${T.name}</button>`:''}
      ${b.boss&&canRR&&b.state!=='done'?`<button type="button" class="pkrr${PK.canPay(10)?' ready':''}" id="pkRR" ${PK.canPay(10)?'':'disabled'}>🪢 관장 바꾸기 💰10</button>`:''}</div>
      ${b.state==='now'?`<div class="pkbl-act"><button type="button" class="pkgo" id="pkGo">도전</button>${b.i<2?'<button type="button" class="pkskip" id="pkSkip">건너뛰기</button>':''}</div>`:b.state==='done'?'<i class="pkbl-ok">✔</i>':''}</div>`;}).join('')}</div>
    <p class="bghint">관장은 미리 알 수 있어요. 대비해서 동료와 열매를 준비하세요. 쿠폰을 누르면 설명이 나와요.</p></div>`);
  pkBindCommon(R);R.querySelector('#pkGo').onclick=()=>{PK.startBlind();PKsel=[];pkSave();SND.card&&SND.card();pkPlay();};
  R.querySelectorAll('[data-tag]').forEach(b=>b.onclick=()=>{const T=PK.TAG[b.dataset.tag];openLayer(`<div class="sheet"><h3>${T.icon} ${T.name}</h3><p>${T.text}</p><p class="hint">이 트레이너를 건너뛰면 받아요. 대신 그 판의 보상 돈과 상점은 없어요.</p><div class="btns"><button type="button" class="btn primary" data-close>닫기</button></div></div>`);});
  const sk=R.querySelector('#pkSkip');if(sk)sk.onclick=()=>{const out=PK.skipBlind();if(!out)return;const T=PK.TAG[out.tag];SND.sparkle&&SND.sparkle();
    pkNote(`${T.icon} ${T.name}${out.n>1?` ×${out.n}`:''}${out.got.length?' · '+out.got.join(' '):''}${out.boss?` · 관장이 ${PK.bossDef(out.boss).name}(으)로!`:''}`);pkSave();pkRoute();};
  const rr=R.querySelector('#pkRR');if(rr)rr.onclick=()=>{if(PK.rerollBoss()){SND.card&&SND.card();pkSave();pkSelect();}};}

/* ---------- 손패 ---------- */
function pkSorted(us){const cs=PK.cardsOf(us),so=PK.SUIT_KEYS,st=c=>c.e==='stone'?1:0;
  return cs.sort(PKsort==='rank'?(a,b)=>st(a)-st(b)||b.r-a.r||so.indexOf(a.s)-so.indexOf(b.s):(a,b)=>st(a)-st(b)||so.indexOf(a.s)-so.indexOf(b.s)||b.r-a.r);}
function pkCalcHTML(){const p=PKsel.length?PK.preview(PKsel):null;
  return p?`<div class="pkhn">${p.name} <small>Lv.${p.lv}</small>${p.blocked?' <em>· 이미 낸 족보 (점수 0)</em>':''}</div><div class="pkcm"><span class="c" id="pkC">${p.chips}</span><b>×</b><span class="m" id="pkM">${p.mult}</span></div>`
    :`<div class="pkhn dim">카드를 골라요</div><div class="pkcm"><span class="c" id="pkC">0</span><b>×</b><span class="m" id="pkM">0</span></div>`;}
function pkPlay(){const r=pkRun(),rd=r.rd,b=PK.blindInfo(r.blind),boss=PK.curBoss(),fx=PK.bossFx();PKsel=PKsel.filter(u=>rd.hand.includes(u));
  const pct=Math.min(100,rd.score/rd.target*100);const pv=PKsel.length?PK.preview(PKsel):null;const sc=new Set(pv?pv.scoring:[]);
  const tipC=PKtip!=null&&rd.hand.includes(PKtip)&&!rd.down.includes(PKtip)?PK.card(PKtip):null,tip=tipC?pkCardInfo(tipC):'';
  const R=pkShow(`<div class="pk pkplay">${pkTop()}
    <div class="pkbar${boss?' boss':''}"><img src="${pkTrImg(b.img)}" alt=""><div class="pkbar-tx"><b>${boss?'👑 ':''}${b.name}</b>${boss?`<small>${fx?boss.text:'🛡 루기아가 능력을 막아요'}</small>`:''}
      <div class="pkprog"><i style="width:${pct}%"></i><span><b id="pkScore">${pkFmt(rd.score)}</b> / ${pkFmt(rd.target)}</span></div></div></div>
    ${pkJokerRow({showSleep:1})}
    <div class="pkcalc" id="pkCalc">${pkCalcHTML()}</div>
    <div class="pkplayed" id="pkPlayed">${tip?`<div class="pktip">${tip}</div>`:''}</div>
    <div class="pkhand" id="pkHand">${pkSorted(rd.hand).map(c=>pkCard(c,{sel:PKsel.includes(c.u),down:rd.down.includes(c.u),dim:PKsel.length&&PKsel.includes(c.u)&&!sc.has(c.u),deb:PK.debuffed(c)})).join('')}</div>
    <div class="pkinfo"><span>🃏 덱 ${rd.draw.length}장</span><button type="button" class="pksort" id="pkSort">${PKsort==='rank'?'🔢 숫자순':'🎨 타입순'}</button><span>${PKsel.length}/5장</span>${UI.speedBtn().replace('class="uispd"','class="pksort uispd inl"')}</div>
    <div class="pkctl"><button type="button" class="pkbtn disc" id="pkDisc" ${rd.disc&&PKsel.length?'':'disabled'}>버리기<small>${rd.disc}번 남음</small></button>
      <button type="button" class="pkbtn play" id="pkPlayB" ${PK.canPlay(PKsel)?'':'disabled'}>내기<small>${rd.hands}번 남음</small></button></div></div>`);
  pkBindCommon(R);
  R.querySelectorAll('#pkHand .pkc').forEach(el=>el.onclick=()=>{if(PKbusy)return;const u=+el.dataset.u;const i=PKsel.indexOf(u);
    if(i>=0)PKsel.splice(i,1);else{if(PKsel.length>=5){return;}PKsel.push(u);}PKtip=u;SND.click&&SND.click();pkPlay();});
  R.querySelector('#pkSort').onclick=()=>{PKsort=PKsort==='rank'?'suit':'rank';pkPlay();};
  R.querySelector('#pkDisc').onclick=()=>{if(PKbusy||!PKsel.length)return;const out=PK.discard(PKsel);if(out){SND.tear&&SND.tear();PKsel=[];PKtip=null;
    if(out.lvup)pkToastLv(out.lvup,'🔥 마그마');if(out.tm)pkNote('🎀 보라 리본: 기술머신을 받았어요');pkSave();pkPlay();}};
  R.querySelector('#pkPlayB').onclick=pkDoPlay;}
function pkFloat(el,txt,cls){UI.float(el,txt,{tag:'i',cls:'pkf '+(cls||''),life:900});}
function pkPop(el,cls){if(!el)return;el.classList.remove(cls||'pop');void el.offsetWidth;el.classList.add(cls||'pop');}
const pkNum=v=>Number.isInteger(v)||v>=100?pkFmt(v):(+v.toFixed(2)).toString();
async function pkDoPlay(){if(PKbusy)return;const r=pkRun(),uids=PKsel.slice();if(!PK.canPlay(uids)){pkNote(PK.bossFx()&&PK.bossFx().must5?'초련: 반드시 5장을 내야 해요.':'낼 수 없어요.');return;}
  PKbusy=true;PKtip=null;const played=PK.cardsOf(uids).map(c=>Object.assign({},c));const R=$('#rogue');
  const P=R.querySelector('#pkPlayed');P.innerHTML=played.map(c=>pkCard(c)).join('');fixImgs();uids.forEach(u=>{const h=R.querySelector(`#pkHand [data-u="${u}"]`);if(h)h.classList.add('gone');});
  R.querySelectorAll('.pkctl button').forEach(b=>b.disabled=true);SND.card&&SND.card();
  const amber=(PK.bossFx()&&PK.bossFx().amber)||(PK.chOf()&&PK.chOf().amber);
  const jBefore=r.jokers.slice();
  const res=PK.play(uids);PKsel=[];
  if(amber){const row=R.querySelector('.pkrow');if(row){row.outerHTML=pkJokerRow({showSleep:1});fixImgs();pkBindCommon(R);}}
  const jokersAt=amber?r.jokers.slice().concat(res.gone.map(id=>({id}))):jBefore;
  const C=R.querySelector('#pkC'),M=R.querySelector('#pkM'),HN=R.querySelector('.pkhn');let chips=0,mult=0;
  const set=()=>{C.textContent=pkNum(chips);M.textContent=pkNum(mult);};
  const sc=new Set(res.ev.scoring.map(c=>c.u));P.querySelectorAll('.pkc').forEach(el=>{if(!sc.has(+el.dataset.u))el.classList.add('dim');else el.classList.add('up');});
  PKskip=false;const pkSkipH=()=>{PKskip=true;};R.addEventListener('pointerdown',pkSkipH);
  await pkWait(260);
  const n=res.steps.length,dt=Math.max(80,300-n*8);const cried=new Set();
  for(const st of res.steps){
    if(st.k==='hand'){chips=st.chips;mult=st.mult;HN.innerHTML=`${PK.HAND[st.id].name} <small>Lv.${st.lv}</small>`;set();pkPop(R.querySelector('#pkCalc'));await pkWait(dt+120);continue;}
    if(st.k==='block'){HN.innerHTML=`<em>${st.text}</em>`;chips=0;mult=0;set();await pkWait(700);continue;}
    if(st.k==='debuff'){const el=P.querySelector(`[data-u="${st.u}"]`);pkPop(el,'shake');pkFloat(el,'무효','x');await pkWait(dt);continue;}
    if(st.k==='plasma'){chips=st.chips;mult=st.mult;set();pkFloat(R.querySelector('#pkCalc'),'플라즈마! 반씩 섞기','x');pkPop(R.querySelector('#pkCalc'),'boom');await pkWait(dt+200);continue;}
    const cel=st.u!=null?(P.querySelector(`[data-u="${st.u}"]`)||R.querySelector(`#pkHand [data-u="${st.u}"]`)):null;
    const jel=st.j!=null?R.querySelector(`.pkjs [data-j="${st.j}"]`):null;
    if(st.chips)chips+=st.chips;if(st.mult)mult+=st.mult;if(st.x)mult*=st.x;
    const t=[st.chips?`+${st.chips}`:'',st.mult?`+${st.mult} 배수`:'',st.x?`×${st.x}`:'',st.money?`💰+${st.money}`:''].filter(Boolean).join(' ');
    const cls=st.money&&!st.chips&&!st.mult&&!st.x?'g':st.x?'x':st.mult?'m':'c';
    if(st.k==='card'){pkPop(cel);pkFloat(cel,`+${st.chips}`,'c');pkPop(C);SND.card&&SND.card();}
    else if(st.k==='cfx'||st.k==='hfx'){pkPop(cel);pkFloat(cel,(st.lucky?'🍀 ':'')+t,cls);pkPop(st.x||st.mult?M:C);SND.click&&SND.click();}
    else if(st.k==='obs'){pkFloat(R.querySelector('#pkCalc'),'🌌 천체관측 ×1.5','x');pkPop(M);}
    else{pkPop(jel,'jpop');pkFloat(jel,(st.k==='jed'?'✨':'')+t,cls);if(cel)pkPop(cel);
      pkPop(st.x||st.mult?M:C);const J=jokersAt[st.j];if(J&&!cried.has(st.j)&&PK.JOKER[J.id]){cried.add(st.j);SND.cry(PK.JOKER[J.id].dex);}else SND.click&&SND.click();if(st.x)pkPop(R.querySelector('#pkCalc'),'shake');}
    set();await pkWait(dt);}
  // 칩 × 배수 = 점수
  const tot=res.total;HN.innerHTML=`<b class="pktot">${pkFmt(tot)}</b>`;pkPop(R.querySelector('#pkCalc'),'boom');
  const tgt=r.rd.target,scEl=R.querySelector('#pkScore'),to=r.rd.score,from=to-tot,bar=R.querySelector('.pkprog i');const steps=14;
  SND.hit(Math.min(8,Math.log10(tot+1)*2),tot>=tgt*0.5);
  for(let k=1;k<=steps;k++){scEl.textContent=pkFmt(from+(to-from)*k/steps);bar.style.width=Math.min(100,(from+(to-from)*k/steps)/tgt*100)+'%';await pkWait(30);}
  if(to>=tgt)R.querySelector('.pkprog').classList.add('fire');
  if(tot>=tgt*2)UI.celebrate(2,{el:R.querySelector('#pkCalc'),num:`×${Math.floor(tot/tgt)} 한 방!`,color:'#ffd86b'}); // (G1) 목표 2배 이상 한 손
  if(tot>PKS().stats.bestScore)PKS().stats.bestScore=tot;
  await pkWait(550);
  R.removeEventListener('pointerdown',pkSkipH);PKskip=false;
  // 낸 뒤 일어난 일
  const notes=[];
  (res.broke||[]).forEach(u=>{const el=P.querySelector(`[data-u="${u}"]`);if(el){el.classList.add('broke');pkFloat(el,'💎 깨짐!','x');}});if(res.broke&&res.broke.length)notes.push(`💎 유리 카드 ${res.broke.length}장이 깨졌어요`);
  (res.lv_up||[]).forEach(h=>pkToastLv(h,'⭐ 삐'));
  (res.gone||[]).forEach(id=>notes.push(`${PK.JOKER[id].name}이(가) 떠났어요`));
  if(res.dna)notes.push('🧬 폴리곤2: 카드를 복사했어요');if(res.tooth)notes.push(`🏥 치료비 💰${res.tooth}`);if(res.ox!=null)notes.push('🔬 오박사: 돈이 💰0이 됐어요');if(res.saved)notes.push('🦴 텅구리가 구해 줬어요!');
  if(res.hooked&&res.hooked.length)notes.push(`독수: ${res.hooked.length}장 버려짐`);
  if(notes.length){pkNote(notes.join(' · '));await pkWait(500);}
  PKbusy=false;pkSave();
  if(res.win){SND.win&&SND.win();await UI.celebrate(1,{num:'✅ 통과!'});pkCash();}else if(res.lose){SND.lose&&SND.lose();pkOver();}else pkPlay();}

/* ---------- 정산 ---------- */
function pkCash(){const r=pkRun(),C=r.cash;
  const R=pkShow(`<div class="pk">${pkTop()}${pkJokerRow()}<div class="pkcash"><h3>🎉 이겼어요!</h3>
    ${C.evo.map(e=>`<div class="pkevo"><img src="${spr(PK.JOKER[e.from].dex)}" alt=""><b>→</b><img class="pkevo-to" src="${spr(PK.JOKER[e.to].dex)}" alt=""><span>${PK.JOKER[e.from].name}이(가) <b>${PK.JOKER[e.to].name}</b>(으)로 진화했어요!<br><small>${PK.JOKER[e.to].text}</small></span></div>`).join('')}
    ${(C.gone||[]).map(id=>`<div class="pkcash-l gone"><span>👋 ${PK.JOKER[id].name}이(가) 떠났어요</span></div>`).join('')}
    ${(C.blue||[]).map(id=>`<div class="pkcash-l"><span>🎀 파란 리본: ${PK.ITEM[id].name}</span></div>`).join('')}
    ${C.lines.map(l=>`<div class="pkcash-l"><span>${l.t}</span><b>💰${l.m}</b></div>`).join('')}
    <button type="button" class="bgbig" id="pkTake">💰${C.total} 받기</button></div></div>`);
  pkBindCommon(R);if(C.evo.length){SND.sparkle&&SND.sparkle();C.evo.forEach(e=>SND.cry(PK.JOKER[e.to].dex));}
  R.querySelector('#pkTake').onclick=()=>{const won=r.blind===2&&r.ante===8&&!r.won;PK.cashOut();pkSave();SND.sparkle&&SND.sparkle();if(won){pkWon();return;}pkShop();};}

/* ---------- 상점 ---------- */
function pkShopItem(it,i){if(!it)return `<div class="pks-it sold">팔렸어요</div>`;const can=PK.canPay(it.cost);
  const btn=`<button type="button" class="pkbuy" data-buy="${i}" ${can?'':'disabled'}>${it.cost?'💰'+it.cost:'공짜'}</button>`;
  if(it.kind==='joker'){const d=PK.JOKER[it.id];return `<div class="pks-it jk${it.ed?' ed-'+it.ed:''}" style="--rc:${PK_RAR[d.r][1]}"><img src="${spr(d.dex)}" alt=""><div><b>${d.name}</b> <small class="rar">${PK_RAR[d.r][0]}</small>${pkEdTag(it.ed)}${it.eternal?' <small class="pkpin">📌 고집</small>':''}${it.gift?' <small class="rar">🎫 쿠폰</small>':''}<p>${d.text}${it.ed?` · <b>${PK.ED[it.ed].name}</b>: ${PK.ED[it.ed].text}`:''}</p>${d.evo?`<small class="pkevo-t">⬆ ${d.evo.what} ${d.evo.goal}번이면 진화</small>`:''}</div>${btn}</div>`;}
  const t=PK.ITEM[it.id];return `<div class="pks-it it k-${t.kind}"><span class="ic">${pkItemIcon(it.id)}</span><div><b>${t.name}</b> <small class="rar">${PK_IKIND[t.kind]}</small><p>${pkItemText(it.id)}</p></div>${btn}</div>`;}
function pkPackName(p){return `${PK.PSIZE[p.sz].name}${PK.PACKS[p.pk].name}`;}
function pkPackDesc(p){const n=PK.PACKS[p.pk].n+PK.PSIZE[p.sz].add,k=PK.PSIZE[p.sz].pick;return `${PK.PACKS[p.pk].text} ${n}개 중 ${k}개`;}
function pkShop(){const r=pkRun(),S=r.shop,m=PK.mods();
  const vch=S.vch.map((v,i)=>v?`<div class="pks-it vc"><span class="ic">${PK.VOUCHER[v].icon}</span><div><b>${PK.VOUCHER[v].name}</b> <small class="rar">도구</small><p>${PK.VOUCHER[v].text}</p></div><button type="button" class="pkbuy" data-vch="${i}" ${PK.canPay(S.vcost)?'':'disabled'}>💰${S.vcost}</button></div>`:'').join('');
  const rrCost=S.free>0?0:S.reroll;
  const R=pkShow(`<div class="pk pkshop">${pkTop()}${pkJokerRow()}
    <h3 class="pk-t">🛒 상점</h3><div class="pks-list">${S.cards.map(pkShopItem).join('')}</div>
    ${vch?`<h3 class="pk-t">🧰 도구 <small>이번 배지 동안만 · 사면 그 판 내내 효과</small></h3><div class="pks-list">${vch}</div>`:''}
    <div class="pks-packs">${S.packs.map((p,i)=>p?`<button type="button" class="pks-pack pk-${p.pk} sz-${p.sz}" data-pack="${i}" ${PK.canPay(p.cost)?'':'disabled'}><span>${PK.PACKS[p.pk].icon}</span><b>${pkPackName(p)}</b><small>${pkPackDesc(p)}</small><i>${p.cost?'💰'+p.cost:'공짜'}</i></button>`:'<div class="pks-pack sold">열었어요</div>').join('')}</div>
    <div class="pks-btns"><button type="button" class="bgbig sub" id="pkReroll" ${PK.canPay(rrCost)?'':'disabled'}>🔄 새로고침 ${rrCost?'💰'+rrCost:'공짜'}${S.free>1?` (${S.free}번)`:''}</button><button type="button" class="bgbig" id="pkNext">다음 상대 ›</button></div>
    <p class="bghint">${m.noInt?'초록 가방은 이자가 없어요':`💰${PK.RULES.interestPer}마다 이자 ${m.irate} (최대 ${m.imax*m.irate})`}. 동료를 누르면 팔거나 자리를 바꿔요.</p></div>`);
  pkBindCommon(R);
  R.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const i=+b.dataset.buy,it=S.cards[i];
    if(it.kind==='joker'&&r.jokers.length>=PK.mods().js&&it.ed!=='gold'){pkNote('동료 칸이 꽉 찼어요. 동료를 눌러 하나 팔고 사세요.');return;}
    if(it.kind!=='joker'&&r.cons.length>=PK.mods().cs){pkNote(`아이템 칸(${PK.mods().cs}칸)이 꽉 찼어요. 먼저 쓰거나 파세요.`);return;}
    if(PK.buy(i)){SND.sparkle&&SND.sparkle();if(it.kind==='joker')SND.cry(PK.JOKER[it.id].dex);pkSave();pkShop();}});
  R.querySelectorAll('[data-vch]').forEach(b=>b.onclick=()=>{const v=S.vch[+b.dataset.vch];if(PK.buyVoucher(+b.dataset.vch)){SND.sparkle&&SND.sparkle();pkNote(`${PK.VOUCHER[v].icon} ${PK.VOUCHER[v].name}: ${PK.VOUCHER[v].text}`);pkSave();pkShop();}});
  R.querySelectorAll('[data-pack]').forEach(b=>b.onclick=()=>{if(PK.buyPack(+b.dataset.pack)){SND.tear&&SND.tear();PKsel=[];pkSave();pkPack();}});
  R.querySelector('#pkReroll').onclick=()=>{if(PK.reroll()){SND.card&&SND.card();pkSave();pkShop();}};
  R.querySelector('#pkNext').onclick=()=>{const before=r.cons.length;PK.nextBlind();if(r.cons.length>before)pkNote('🌟 뮤가 아이템을 복사했어요!');pkSave();pkSelect();};}
function pkPack(){const r=pkRun(),P=r.pack;const useHand=P.pk==='tm'||P.pk==='stone';PKsel=PKsel.filter(u=>P.hand.includes(u));
  const maxSel=Math.max(1,...P.opts.filter(o=>typeof o==='string'&&PK.ITEM[o].kind!=='berry').map(o=>PK.ITEM[o].need[1]));
  const opt=(o,i)=>{if(o==null)return `<div class="pks-it sold">골랐어요</div>`;
    if(P.pk==='joker'){const d=PK.JOKER[o.id];return `<div class="pks-it jk${o.ed?' ed-'+o.ed:''}" style="--rc:${PK_RAR[d.r][1]}"><img src="${spr(d.dex)}" alt=""><div><b>${d.name}</b> <small class="rar">${PK_RAR[d.r][0]}</small>${pkEdTag(o.ed)}${o.eternal?' <small class="pkpin">📌 고집</small>':''}<p>${d.text}</p></div><button type="button" class="pkbuy" data-pick="${i}">고르기</button></div>`;}
    if(P.pk==='card'){const c=Object.assign({u:-100-i},o);return `<div class="pks-it cd">${pkCard(c)}<div><b>${c.e==='stone'?'🪨 바위':PK.SUITS[c.s].icon+' '+PK.rankLabel(c.r)}</b><p>${pkCardInfo(c)||'보통 카드'}</p></div><button type="button" class="pkbuy" data-pick="${i}">덱에 넣기</button></div>`;}
    const t=PK.ITEM[o];return `<div class="pks-it it k-${t.kind}"><span class="ic">${pkItemIcon(o)}</span><div><b>${t.name}</b><p>${pkItemText(o)}</p></div><button type="button" class="pkbuy" data-pick="${i}">${useHand?'쓰기':'고르기'}</button></div>`;};
  const R=pkShow(`<div class="pk pkpack">${pkTop()}${pkJokerRow()}<h3 class="pk-t">${PK.PACKS[P.pk].icon} ${PK.PSIZE[P.sz].name}${PK.PACKS[P.pk].name} — ${P.left>1?`${P.left}개 골라요`:'하나 골라요'}</h3>
    <div class="pks-list">${P.opts.map(opt).join('')}</div>
    ${useHand?`<p class="bghint">바꿀 카드를 아래에서 골라요 (${PKsel.length}장 골랐어요)</p><div class="pkhand">${pkSorted(P.hand).map(c=>pkCard(c,{sel:PKsel.includes(c.u)})).join('')}</div>`:''}
    <div class="pks-btns"><button type="button" class="bgbig sub" id="pkSkip">${P.picked?'그만 고르고 닫기':'안 고르고 넘기기'}</button></div></div>`);
  pkBindCommon(R);
  R.querySelectorAll('.pkhand .pkc').forEach(el=>el.onclick=()=>{const u=+el.dataset.u,i=PKsel.indexOf(u);if(i>=0)PKsel.splice(i,1);else if(PKsel.length<maxSel)PKsel.push(u);pkPack();});
  R.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{const i=+b.dataset.pick,o=P.opts[i];
    if(P.pk==='joker'&&r.jokers.length>=PK.mods().js&&o.ed!=='gold'){pkNote('동료 칸이 꽉 찼어요. 위에서 동료를 눌러 하나 팔고 고르세요.');return;}
    if(useHand){const t=PK.ITEM[o];if(PKsel.length<t.need[0]||PKsel.length>t.need[1]){pkNote(`${t.name}: 카드를 ${t.need[0]===t.need[1]?t.need[0]+'장':`${t.need[0]}~${t.need[1]}장`} 골라 주세요.`);return;}
      if(!PK.canUse(o,PKsel.slice())){pkNote(`${t.name}: 지금은 쓸 수 없어요 (동료 칸이나 조건을 확인하세요).`);return;}}
    if(PK.pickPack(i,PKsel.slice())){SND.sparkle&&SND.sparkle();if(P.pk==='joker')SND.cry(PK.JOKER[o.id].dex);if(P.pk==='berry')pkToastLv(PK.ITEM[o].hand);else if(o==='sp_meteor')pkNote('☄ 모든 족보 레벨 +1!');
      PKsel=[];pkSave();pkRoute();}});
  R.querySelector('#pkSkip').onclick=()=>{PK.skipPack();PKsel=[];pkSave();pkRoute();};}
function pkToastLv(hand,who){const r=pkRun();const el=document.createElement('div');el.className='pklvup';el.innerHTML=`${who?who+' · ':'🫐 '}<b>${PK.HAND[hand].name}</b> Lv.${r.levels[hand]}!`;document.body.appendChild(el);setTimeout(()=>el.remove(),1600);}

/* ---------- 동료 · 아이템 자세히 ---------- */
function pkJokerSheet(j){const r=pkRun(),J=r.jokers[j];if(!J||PKbusy)return;const d=PK.JOKER[J.id];const b=pkJBadge(J);
  let extra='';if(d.evo){const have=d.evo.on==='v'?(J.v||0):(J.n||0);const to=typeof d.evo.to==='string'?PK.JOKER[d.evo.to].name:'타입에 따라';extra+=`<p class="pkjs-v">⬆ 진화: ${d.evo.what} ${Math.min(have,d.evo.goal)}/${d.evo.goal} → ${to}${have>=d.evo.goal?' (이번 라운드를 깨면 진화!)':''}</p>`;}
  if(d.grow&&J.v)extra+=`<p class="pkjs-v">지금: ${b&&!b.evo?b.t:d.show?d.show(J):'+'+J.v} ${d.grow}</p>`;
  if(J.id==='delibird'&&J.h)extra+=`<p class="pkjs-v">이번 라운드 족보: ${PK.HAND[J.h].name}</p>`;
  if(J.id==='unown'&&J.h)extra+=`<p class="pkjs-v">이번 라운드 카드: ${PK.SUITS[J.h.s].icon} ${PK.rankLabel(J.h.r)}</p>`;
  if(J.ed)extra+=`<p>${pkEdTag(J.ed)} ${PK.ED[J.ed].text}</p>`;if(J.eternal)extra+='<p><small class="pkpin">📌 고집</small> 팔 수 없어요 (자리는 옮길 수 있어요)</p>';
  const canSell=['shop','play','select'].includes(r.phase);
  const L=openLayer(`<div class="sheet pkjsheet"><div class="pkjs-h"><img src="${spr(d.dex)}" alt=""><div><b>${d.name}</b><small style="color:${PK_RAR[d.r][1]}">${PK_RAR[d.r][0]} 동료 · ${j+1}번째 칸</small></div></div><p>${d.text}</p>${extra}
    <p class="hint">동료는 왼쪽부터 차례로 발동해요.</p>
    <div class="btns"><button type="button" class="btn" id="pkL" ${j>0?'':'disabled'}>◀</button><button type="button" class="btn" id="pkR" ${j<r.jokers.length-1?'':'disabled'}>▶</button>
      ${canSell&&!J.eternal?`<button type="button" class="btn" id="pkSell">팔기 💰${PK.sellOf(J)}</button>`:''}<button type="button" class="btn primary" data-close>닫기</button></div></div>`);
  fixImgs();const re=()=>{closeLayer();pkSave();pkRoute();};
  L.querySelector('#pkL').onclick=()=>{PK.moveJoker(j,-1);re();pkJokerSheet(j-1);};L.querySelector('#pkR').onclick=()=>{PK.moveJoker(j,1);re();pkJokerSheet(j+1);};
  const s=L.querySelector('#pkSell');if(s)s.onclick=()=>{PK.sellJoker(j);SND.sparkle&&SND.sparkle();re();};}
function pkConsSheet(i){const r=pkRun(),id=r.cons[i];if(!id||PKbusy)return;const t=PK.ITEM[id];
  const needCards=t.kind!=='berry'&&t.need[1]>0,needHand=!!(t.sigil||t.ouija||t.immolate||t.fossil);const can=(needCards||needHand)?r.phase==='play'&&PK.canUse(id,PKsel):PK.canUse(id,[]);
  const L=openLayer(`<div class="sheet"><h3>${pkItemIcon(id)} ${t.name} <small class="rar">${PK_IKIND[t.kind]}</small></h3><p>${pkItemText(id)}</p>
    ${needCards?`<p class="hint">${r.phase==='play'?`손패에서 카드를 ${t.need[0]===t.need[1]?t.need[0]+'장':`${t.need[0]}~${t.need[1]}장`} 고른 다음 쓰세요. (지금 ${PKsel.length}장)`:'라운드 중에 손패에서 카드를 골라 쓸 수 있어요.'}</p>`:needHand&&r.phase!=='play'?'<p class="hint">라운드 중에 손패에 쓸 수 있어요.</p>':''}
    ${!can&&!needCards&&!needHand?'<p class="hint">지금은 쓸 수 없어요 (동료 칸·동료 수 등을 확인하세요).</p>':''}
    <div class="btns"><button type="button" class="btn" id="pkSellI">팔기 💰1</button><button type="button" class="btn primary" id="pkUse" ${can?'':'disabled'}>쓰기</button><button type="button" class="btn" data-close>닫기</button></div></div>`);
  L.querySelector('#pkSellI').onclick=()=>{PK.sellCons(i);closeLayer();pkSave();pkRoute();};
  L.querySelector('#pkUse').onclick=()=>{const out=PK.useCons(i,PKsel.slice());if(!out)return;closeLayer();SND.sparkle&&SND.sparkle();
    if(t.kind==='berry')pkToastLv(t.hand);else if(out.berries)out.berries.forEach((b,k)=>UI.later(()=>pkToastLv(PK.ITEM[b].hand),k*500));
    if(t.shine)pkNote(out.shine?'✨ 동료가 반짝이가 됐어요!':'아쉽게도 아무 일도 없었어요…');if(out.joker)pkNote(`${PK.JOKER[out.joker].name}이(가) 왔어요!`);if(out.money)pkNote(`💰+${out.money}`);if(t.blackhole)pkNote('☄ 모든 족보 레벨 +1!');
    if(needCards||needHand)PKsel=[];pkSave();pkRoute();};}

/* ---------- 끝 ---------- */
function pkFinish(run,quit){const S=PKS();if(run.rewarded)return null;run.rewarded=true;pkSync();
  const badges=Math.min(8,run.ante-1)+(run.won&&run.ante<=8?1:0);if(run.day)UI.dayRec('pk',run.day,run.won?99:run.ante,run.won?'🏆 클리어':`배지 ${Math.min(8,run.ante-1)}개`);const PC=PK.TUNING.coin;let coin=badges*PC.badge+(run.won?PC.win:0)+Math.max(0,run.ante-9)*PC.endless+(run.won?((run.stake||1)-1)*PC.stake:0);
  if(!quit||run.won)SAVE.coins+=coin;else coin=0;run.recog=[(S.stats.bestAnte||0)>0&&run.ante>S.stats.bestAnte&&!run.won?{k:'best',t:`배지 ${Math.min(8,run.ante-1)}`}:null].filter(Boolean); /* (G3) */S.stats.bestAnte=Math.max(S.stats.bestAnte,run.ante);if(run.won){S.stats.wins++;if(run.ch){S.chw[run.ch]=1;coin+=PC.chal;if(!quit||run.won)SAVE.coins+=PC.chal;}else S.stk[run.bag]=Math.max(S.stk[run.bag]||0,run.stake||1);}
  if(!run.won&&!quit)S.life.losses=(S.life.losses||0)+1;pkSync();
  statLog({m:'pk',w:run.won?1:0,ante:run.ante,bag:run.bag,stk:run.stake||1,ch:run.ch||null,q:quit?1:0,jk:run.jokers.map(J=>J.id),bh:run.stats.bestHand||null,dk:run.deck.length});
  if(typeof missionEvent==='function'){if(!quit||run.won)missionEvent('pk',1);missionEvent('pkround',run.stats.rounds||0);if(badges>0)missionEvent('pkbadge',1);if(run.jokers.length>=4)missionEvent('pkjoker',1);}
  if(!run.ch)UI.recAdd('pk',run.bag,run.stake||1,{win:run.won,v:run.won?99:run.ante,t:run.won?'클리어':`${Math.min(run.ante,8)}번째 관문`});
  S.hist.unshift({ante:run.ante,won:run.won,best:run.stats.best,bestHand:run.stats.bestHand,bag:run.bag,stake:run.stake,ch:run.ch||null,jokers:run.jokers.map(J=>PK.JOKER[J.id].dex),jk:run.jokers.map(J=>J.id),vch:(run.vouchers||[]).slice(),
    lv:Object.fromEntries(Object.entries(run.levels).filter(x=>x[1]>1)),plays:Object.fromEntries(Object.entries(run.plays).filter(x=>x[1])),rlog:run.rlog||[],st:run.stats,deck:run.deck.length,quit:!!quit,t:Date.now()});
  S.hist=S.hist.slice(0,20);S.hist.forEach((h,i)=>{if(i>=5){delete h.rlog;}}); // 자세한 라운드 기록은 최근 5판만
  return coin;}
/* (D1) 기록판: 출발 가방 × 도전 단계 (챌린지 판은 빼고) */
function pkRecBoard(){const S=PKS();UI.recBoard({m:'pk',title:'포커몬 기록판',sub:'출발 가방 × 도전 단계 · 별 = 클리어',
  rows:PK.BAGS.map(b=>({id:b.id,name:b.name})),cols:PK.STAKES.map(s=>({id:s.n,t:String(s.n)})),
  fill:F=>{(S.hist||[]).filter(h=>!h.ch).forEach(h=>F.put(h.bag,h.stake||1,{win:h.won,v:h.won?99:h.ante,t:h.won?'클리어':`${Math.min(h.ante,8)}번째 관문`}));
    for(const[b,n]of Object.entries(S.stk||{}))for(let i=1;i<=n;i++)F.min(b,i);}});}
/* (D3) 다음 해금: 이번 판에 열린 게 있으면 그것(가득), 없으면 가장 가까운 것. 조건 값은 PK.UNLOCKS 그대로 */
function pkNextUnl(noFresh){const S=PKS(),L=pkLife(),f=noFresh?null:S.fresh.map(id=>PK.UNLOCKS.find(u=>u.id===id)).filter(Boolean)[0];
  if(f)return {name:pkUName(f),n:f.n,m:f.n};let best=null;
  for(const u of PK.UNLOCKS){if(S.unl.includes(u.id))continue;const n=L[u.k]||0,r=n/u.n;if(!best||r>best.r)best={r,u,n};}
  return best&&{name:pkUName(best.u),n:best.n,m:best.u.n,how:best.u.text};}
function pkFreshHTML(){const S=PKS();const f=S.fresh.map(id=>PK.UNLOCKS.find(u=>u.id===id)).filter(Boolean);if(!f.length)return '';
  return `<div class="pkfresh"><b>🔓 이번 판에 새로 열렸어요!</b><div>${f.map(u=>`<span>${pkUIcon(u)}<small>${pkUName(u)}</small></span>`).join('')}</div></div>`;}
function pkOver(){const r=pkRun();const coin=pkFinish(r)||0;r.ended=true;pkSave();
  const rd=r.rd;const b=PK.blindInfo(r.blind);
  const R=UI.resultSheet({cls:'pkres lose',big:`<img src="${pkTrImg(b.img)}" alt=""><span>${b.name}에게 졌어요</span>`,body:`${UI.recBadges(r.recog)}<p class="pkres-sc">${rd?`${pkFmt(rd.score)} / ${pkFmt(rd.target)}점`:''}</p>
    <div class="pkend-st"><span>모은 배지<b>${Math.min(8,r.ante-1)+(r.won?1:0)}</b></span><span>최고 한 방<b>${pkFmt(r.stats.best)}</b></span><span>${r.stats.bestHand?PK.HAND[r.stats.bestHand].name:'-'}<b>${r.stats.hands}번 냄</b></span></div>
    <div class="pkend-js">${r.jokers.map(J=>`<img src="${spr(PK.JOKER[J.id].dex)}" alt="">`).join('')}</div>
    <p class="pkend-rw">🎁 보상 🪙 +${coin}</p>${UI.unlBar(pkNextUnl())}${pkFreshHTML()}`,btns:`<button type="button" class="btn" id="pkHomeB">처음으로</button><button type="button" class="btn go" id="pkAgain">다시 하기</button>`});fixImgs();
  R.querySelector('#pkAgain').onclick=()=>{closeLayer();pkSetup();};R.querySelector('#pkHomeB').onclick=()=>{closeLayer();pkHome();};}
function pkWon(){const r=pkRun();const pre=80+100+((r.stake||1)-1)*20+(r.ch?50:0);
  const S=PKS();r.recogW=[r.ch?(!S.chw[r.ch]?{k:'first',t:'챌린지'}:null):((S.stk[r.bag]||0)<(r.stake||1)?{k:'first',t:`도전 ${r.stake||1}`}:null)].filter(Boolean); /* (G3) */if(r.ch)S.chw[r.ch]=1;else S.stk[r.bag]=Math.max(S.stk[r.bag]||0,r.stake||1);pkSave();
  const R=UI.resultSheet({cls:'pkres win',big:`<i class="pkend-trophy">🏆</i><span>배지 8개! 클리어!</span>`,body:`${UI.recBadges(r.recogW)}<p>${r.ch?`${PK.CHAL[r.ch].icon} 챌린지 「${PK.CHAL[r.ch].name}」 성공!`:`${PK.BAG[r.bag].name} · 도전 ${r.stake}단계 — 관장들을 모두 이겼어요.${r.stake<8&&pkMaxStake()>r.stake?`<br><b>도전 ${r.stake+1}단계</b>가 열렸어요!`:''}`}</p>
    <div class="pkend-js">${r.jokers.map(J=>`<img src="${spr(PK.JOKER[J.id].dex)}" alt="">`).join('')}</div>
    <div class="pkend-st two"><span>최고 한 방<b>${pkFmt(r.stats.best)}</b></span><span>${r.stats.bestHand?PK.HAND[r.stats.bestHand].name:'-'}<b>${r.stats.hands}번 냄</b></span></div>
    ${UI.unlBar(pkNextUnl())}${pkFreshHTML()}<p class="hint">무한 모드로 계속하면 목표가 점점 더 커져요. 어디까지 갈 수 있을까요?</p>`,btnsStyle:'flex-direction:column',btns:`<button type="button" class="btn go" id="pkEnd">끝내고 보상 받기 (🪙 ${pre})</button><button type="button" class="btn" id="pkEndless">무한 모드 계속 ♾️</button>`});fixImgs();
  SND.win&&SND.win();
  R.querySelector('#pkEnd').onclick=()=>{closeLayer();const coin=pkFinish(r);r.ended=true;pkSave();pkNote(`🏆 클리어 보상 🪙 +${coin}`);pkHome();};
  R.querySelector('#pkEndless').onclick=()=>{closeLayer();PK.endless();pkSave();pkShop();};}
/* 짧은 알림: 화면을 막지 않는 띠 (여러 개면 아래로 쌓임) */
function pkNote(msg){UI.band(msg,'info',{html:1});} // (C8) 공통 알림 띠로

/* ---------- 챌린지 ---------- */
function pkChalBtn(){const w=PKS().life.wins||0,first=PK.CHALLENGES[0].need;
  return w>=first?`<button type="button" class="bgbig sub" id="pkChal">🏆 챌린지 <small>${Object.keys(PKS().chw).length}/${PK.CHALLENGES.length} 성공</small></button>`:`<p class="bghint">🔒 챌린지는 클리어 ${first}번이면 열려요 (지금 ${w}번)</p>`;}
function pkChal(){const S=PKS(),w=S.life.wins||0;
  const R=pkShow(`<div class="pk pkchal">${UI.top({title:`🏆 챌린지 <small>${Object.keys(S.chw).length}/${PK.CHALLENGES.length} 성공</small>`,back:pkSetup})}
    <p class="bghint">정해진 규칙으로 하는 특별한 판이에요. 빨간 가방·도전 1단계로 시작하고, 성공하면 🪙50을 더 받아요.</p>
    <div class="pkdx-g" style="margin:0 12px">${PK.CHALLENGES.map(c=>{const lk=w<c.need,ok=S.chw[c.id];
      return lk?`<div class="pkdx q"><span class="pkq">?</span><div><b>클리어 ${c.need}번이면 열려요</b><i class="pkbar2"><i style="width:${Math.min(1,w/c.need)*100}%"></i></i><em>${w} / ${c.need}</em></div></div>`
        :`<button type="button" class="pkdx pkch${ok?' ok':''}" data-ch="${c.id}"><span class="pkvi">${c.icon}</span><div><b>${c.name}${ok?' <small>✔ 성공</small>':''}</b><p>${c.text}</p></div></button>`;}).join('')}</div></div>`);
  UI.bindTop(R);
  R.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{const c=PK.CHAL[b.dataset.ch];pkAsk(`${c.icon} <b>${c.name}</b><br>${c.text}<br><br>이 챌린지를 시작할까요?`,()=>pkNew('red',1,c.id));});}
