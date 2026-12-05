/* ============================================================
   포커몬 화면 — 블라인드 고르기 · 손패(고르기·내기·버리기) · 점수 계산 연출 · 정산 · 상점 · 팩 · 결과
   규칙은 poker.js(PK). 한 판은 순수 데이터라 SAVE.pk.run 에 그대로 저장한다. 화면 그릇은 #rogue 를 같이 쓴다.
   카드는 "숫자가 주인공": 왼쪽 위에 큰 숫자, 타입은 카드 색 + 아이콘, 포켓몬은 그림.
   ============================================================ */
const PKS=()=>SAVE.pk||(SAVE.pk={run:null,stats:{runs:0,wins:0,bestAnte:0,bestScore:0},hist:[]});
let PKsel=[],PKsort='rank',PKbusy=false;
const pkWait=ms=>new Promise(r=>setTimeout(r,ms));
const pkFmt=n=>Math.floor(n).toLocaleString('ko-KR');
function pkShow(html){const R=$('#rogue');$('#home').hidden=true;$('#game').hidden=true;$('#editor').hidden=true;R.hidden=false;R.innerHTML=html;fixImgs();SND.music('route');return R;}
function pkExit(){PKsel=[];PKbusy=false;const R=$('#rogue');R.hidden=true;R.innerHTML='';showHome('battle');}
const pkRun=()=>PK.run;
function pkSave(){PKS().run=PK.run&&!PK.run.over&&!PK.run.ended?PK.run:null;save();}

/* ---------- 카드 · 동료 · 아이템 그림 ---------- */
function pkCard(c,o){o=o||{};const S=PK.SUITS[c.s],lab=PK.rankLabel(c.r);
  if(o.down)return `<button type="button" class="pkc down${o.sel?' sel':''}" data-u="${c.u}"><span class="pkc-bk">?</span></button>`;
  return `<button type="button" class="pkc${o.sel?' sel':''}${o.dim?' dim':''}${o.deb?' deb':''}${c.r>=11&&c.r<=13?' face':''}" style="--c:${S.color};--bg:${S.bg}" data-u="${c.u}" aria-label="${S.name} ${lab}">
    <span class="pkc-rk"><b>${lab}</b></span><img src="${spr(PK.ART[c.s][c.r])}" alt=""><i class="pkc-ic">${S.icon}</i><span class="pkc-rk2">${lab}</span></button>`;}
const PK_RAR={C:['일반','var(--r-C)'],U:['고급','var(--r-U)'],R:['희귀','var(--r-R)']};
function pkJoker(J,i,o){o=o||{};const d=PK.JOKER[J.id];const v=d.grow&&J.v?(d.id==='clefairy'?'×'+(1+J.v/10).toFixed(1):d.id==='magikarp'?J.v+'/'+d.goal:'+'+J.v):'';
  return `<button type="button" class="pkj${o.sleep?' sleep':''}" style="--rc:${PK_RAR[d.r][1]}" data-j="${i}"><img src="${spr(d.dex)}" alt="">${v?`<i class="pkj-v">${v}</i>`:''}${o.sleep?'<i class="pkj-z">💤</i>':''}</button>`;}
const pkItemIcon=id=>PK.ITEM[id].kind==='berry'?'🫐':'💿';
function pkItemText(id){const t=PK.ITEM[id];if(t.kind==='berry'){const h=PK.HAND[t.hand],r=pkRun(),lv=r?r.levels[t.hand]:1;return `<b>${h.name}</b> 레벨업 (Lv.${lv} → ${lv+1}) · +${h.lc}칩 +${h.lm}배수`;}return t.text;}
function pkJokerRow(o){o=o||{};const r=pkRun(),sl=r.rd&&r.rd.sleepIdx;const js=r.jokers.map((J,i)=>pkJoker(J,i,{sleep:o.showSleep&&sl===i})).join('');
  const empty=Array(Math.max(0,PK.RULES.jokerSlots-r.jokers.length)).fill('<span class="pkj empty"></span>').join('');
  const cons=r.cons.map((id,i)=>`<button type="button" class="pki" data-ci="${i}"><span>${pkItemIcon(id)}</span><small>${PK.ITEM[id].name}</small></button>`).join('')+Array(Math.max(0,PK.RULES.consSlots-r.cons.length)).fill('<span class="pki empty"></span>').join('');
  return `<div class="pkrow"><div class="pkjs">${js}${empty}</div><div class="pkis">${cons}</div></div>`;}
function pkTop(){const r=pkRun();return `<div class="pktop"><button type="button" class="bgbtn" id="pkX">←</button><span class="pkbadge">🏅 배지 <b>${Math.min(r.ante,8)}</b>/8${r.ante>8?` · 무한 ${r.ante-8}`:''}</span><span class="pkmoney">💰<b>${r.money}</b></span><button type="button" class="bgbtn" id="pkHelp">족보</button></div>`;}
function pkBindCommon(R){const x=R.querySelector('#pkX');if(x)x.onclick=()=>{pkSave();pkHome();};const h=R.querySelector('#pkHelp');if(h)h.onclick=pkRules;
  R.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>pkJokerSheet(+b.dataset.j));R.querySelectorAll('[data-ci]').forEach(b=>b.onclick=()=>pkConsSheet(+b.dataset.ci));}
const pkTrImg=img=>trImg(img);

/* ---------- 첫 화면 ---------- */
function pkHome(){PKbusy=false;const S=PKS(),st=S.stats,live=S.run&&!S.run.over;
  const hist=(S.hist||[]).slice(0,6).map(h=>`<div class="pkh-row"><b>${h.won?'🏆':'🏅 '+Math.min(h.ante,8)}</b><span>${h.won?'클리어':`배지 ${h.ante-1}개`} · 최고 한 방 ${pkFmt(h.best)}</span><span class="pkh-mons">${(h.jokers||[]).map(d=>`<img src="${spr(d)}" alt="">`).join('')}</span></div>`).join('');
  const R=pkShow(`<div class="pk pkhome"><div class="pktop"><button type="button" class="bgbtn" id="pkOut">← 나가기</button><b>🃏 포커몬</b></div>
    <div class="pkh-hero"><h2>족보로 관장을 이겨라!</h2><p>포켓몬 카드로 포커 족보를 만들어 <b>목표 점수</b>를 넘기면 이겨요.<br>점수는 <b class="c">칩</b> × <b class="m">배수</b>. <b>동료 포켓몬</b>을 모으면 점수가 폭발해요.</p>
      <div class="pkh-cards">${[[7,'f'],[7,'w'],[7,'g'],[7,'e']].map(([r,s],i)=>pkCard({u:-1-i,r,s})).join('')}</div></div>
    <div class="bgh-btns">${live?`<button type="button" class="bgbig" id="pkCont">이어하기 · 배지 ${Math.min(S.run.ante,8)}/8</button>`:''}<button type="button" class="bgbig${live?' sub':''}" id="pkNew">${live?'새로 시작':'시작하기'}</button><button type="button" class="bgbig sub" id="pkRules">족보와 규칙</button></div>
    <div class="bgh-stats"><span>판 <b>${st.runs}</b></span><span>클리어 <b>${st.wins}</b></span><span>최고 배지 <b>${st.bestAnte?Math.min(st.bestAnte,8):'-'}</b></span><span>최고 한 방 <b>${st.bestScore?pkFmt(st.bestScore):'-'}</b></span></div>
    ${hist?`<h3 class="bgh-t">최근 기록</h3><div class="bgh-list">${hist}</div>`:''}</div>`);
  R.querySelector('#pkOut').onclick=pkExit;R.querySelector('#pkRules').onclick=pkRules;
  R.querySelector('#pkNew').onclick=()=>live?pkAsk('지금 판을 그만두고 새로 시작할까요?',pkNew):pkNew();
  const c=R.querySelector('#pkCont');if(c)c.onclick=()=>{PK.use(S.run);pkRoute();};}
function pkAsk(msg,yes){const L=openLayer(`<div class="sheet"><p>${msg}</p><div class="btns"><button type="button" class="btn" data-close>아니요</button><button type="button" class="btn primary" id="pkYes">네</button></div></div>`);L.querySelector('#pkYes').onclick=()=>{closeLayer();yes();};}
function pkNew(){const S=PKS();if(S.run&&!S.run.over)pkFinish(S.run,true);PK.newRun({seed:(Date.now()^Math.floor(Math.random()*1e9))>>>0});PKsel=[];S.stats.runs++;pkSave();pkRoute();}
function pkRoute(){const r=pkRun();if(!r){pkHome();return;}
  ({select:pkSelect,play:pkPlay,cash:pkCash,shop:pkShop,pack:pkPack,over:pkOver}[r.phase]||pkHome)();}

/* ---------- 족보표 · 규칙 ---------- */
function pkRules(){const r=pkRun();const rows=PK.HANDS.filter(h=>!h.secret||(r&&r.plays[h.id])).map(h=>{const lv=r?r.levels[h.id]:1,hc=PK.handChips(h.id,lv);
    return `<div class="pkr-row"><b>${h.name}</b><small>${h.help}</small><span class="lv">Lv.${lv}</span><span class="c">${hc.chips}</span>×<span class="m">${hc.mult}</span>${r?`<i>${r.plays[h.id]||0}번</i>`:''}</div>`;}).join('');
  openLayer(`<div class="sheet pkrules"><h3>🃏 족보표</h3><div class="pkr-list">${rows}</div>
    <ul><li>손패 8장에서 <b>최대 5장</b>을 골라 내요. 라운드마다 <b>내기 4번 · 버리기 3번</b>.</li>
    <li>점수 = (족보 칩 + 점수 내는 카드 숫자) × 배수. A=11, J·Q·K=10.</li>
    <li>점수 내는 카드만 계산돼요 (원페어면 같은 숫자 2장만).</li>
    <li>배지 하나 = 트레이너 둘 + <b>관장</b>. 관장은 한 가지를 막아요. 배지 8개를 모으면 클리어!</li>
    <li>이기면 💰를 받아요. 💰5마다 이자 1 (최대 5). 상점에서 <b>동료 포켓몬</b>(최대 5마리)·<b>열매</b>(족보 레벨업)·<b>기술머신</b>(카드 바꾸기)을 사요.</li>
    <li>동료는 <b>왼쪽부터</b> 차례로 발동해요. +배수 다음에 ×배수가 오면 점수가 훨씬 커져요. 동료를 눌러 자리를 바꿀 수 있어요.</li></ul>
    <div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);}

/* ---------- 블라인드 고르기 ---------- */
function pkSelect(){const r=pkRun();const bl=[0,1,2].map(i=>PK.blindInfo(i));
  const R=pkShow(`<div class="pk">${pkTop()}${pkJokerRow()}
    <h3 class="pk-t">배지 ${Math.min(r.ante,8)} — 상대를 골라요</h3><div class="pkbl">${bl.map(b=>`<div class="pkbl-it st-${b.state}${b.boss?' boss':''}">
      <img src="${pkTrImg(b.img)}" alt=""><div class="pkbl-tx"><b>${b.boss?'👑 관장 ':''}${b.name}</b>${b.boss?`<small>${b.boss.text}</small>`:''}<span>목표 <b>${pkFmt(b.target)}</b> · 보상 💰${b.reward}</span></div>
      ${b.state==='now'?'<button type="button" class="pkgo" id="pkGo">도전</button>':b.state==='done'?'<i class="pkbl-ok">✔</i>':''}</div>`).join('')}</div>
    <p class="bghint">관장은 미리 알 수 있어요. 대비해서 동료와 열매를 준비하세요.</p></div>`);
  pkBindCommon(R);R.querySelector('#pkGo').onclick=()=>{PK.startBlind();PKsel=[];pkSave();SND.card&&SND.card();pkPlay();};}

/* ---------- 손패 ---------- */
function pkSorted(us){const r=pkRun(),cs=PK.cardsOf(us),so=PK.SUIT_KEYS;
  return cs.sort(PKsort==='rank'?(a,b)=>b.r-a.r||so.indexOf(a.s)-so.indexOf(b.s):(a,b)=>so.indexOf(a.s)-so.indexOf(b.s)||b.r-a.r);}
function pkCalcHTML(){const r=pkRun();const p=PKsel.length?PK.preview(PKsel):null;
  return p?`<div class="pkhn">${p.name} <small>Lv.${p.lv}</small>${p.blocked?' <em>· 이미 낸 족보 (점수 0)</em>':''}</div><div class="pkcm"><span class="c" id="pkC">${p.chips}</span><b>×</b><span class="m" id="pkM">${p.mult}</span></div>`
    :`<div class="pkhn dim">카드를 골라요</div><div class="pkcm"><span class="c" id="pkC">0</span><b>×</b><span class="m" id="pkM">0</span></div>`;}
function pkPlay(){const r=pkRun(),rd=r.rd,b=PK.blindInfo(r.blind),boss=PK.curBoss();PKsel=PKsel.filter(u=>rd.hand.includes(u));
  const pct=Math.min(100,rd.score/rd.target*100);const pv=PKsel.length?PK.preview(PKsel):null;const sc=new Set(pv?pv.scoring:[]);
  const R=pkShow(`<div class="pk pkplay">${pkTop()}
    <div class="pkbar${boss?' boss':''}"><img src="${pkTrImg(b.img)}" alt=""><div class="pkbar-tx"><b>${boss?'👑 ':''}${b.name}</b>${boss?`<small>${boss.text}</small>`:''}
      <div class="pkprog"><i style="width:${pct}%"></i><span><b id="pkScore">${pkFmt(rd.score)}</b> / ${pkFmt(rd.target)}</span></div></div></div>
    ${pkJokerRow({showSleep:1})}
    <div class="pkcalc" id="pkCalc">${pkCalcHTML()}</div>
    <div class="pkplayed" id="pkPlayed"></div>
    <div class="pkhand" id="pkHand">${pkSorted(rd.hand).map(c=>pkCard(c,{sel:PKsel.includes(c.u),down:rd.down.includes(c.u),dim:PKsel.length&&PKsel.includes(c.u)&&!sc.has(c.u),deb:PK.debuffed(c)})).join('')}</div>
    <div class="pkinfo"><span>🃏 덱 ${rd.draw.length}장</span><button type="button" class="pksort" id="pkSort">${PKsort==='rank'?'🔢 숫자순':'🎨 타입순'}</button><span>${PKsel.length}/5장 골랐어요</span></div>
    <div class="pkctl"><button type="button" class="pkbtn disc" id="pkDisc" ${rd.disc&&PKsel.length?'':'disabled'}>버리기<small>${rd.disc}번 남음</small></button>
      <button type="button" class="pkbtn play" id="pkPlayB" ${PK.canPlay(PKsel)?'':'disabled'}>내기<small>${rd.hands}번 남음</small></button></div></div>`);
  pkBindCommon(R);
  R.querySelectorAll('#pkHand .pkc').forEach(el=>el.onclick=()=>{if(PKbusy)return;const u=+el.dataset.u;const i=PKsel.indexOf(u);
    if(i>=0)PKsel.splice(i,1);else{if(PKsel.length>=5){return;}PKsel.push(u);}SND.click&&SND.click();pkPlay();});
  R.querySelector('#pkSort').onclick=()=>{PKsort=PKsort==='rank'?'suit':'rank';pkPlay();};
  R.querySelector('#pkDisc').onclick=()=>{if(PKbusy||!PKsel.length)return;if(PK.discard(PKsel)){SND.tear&&SND.tear();PKsel=[];pkSave();pkPlay();}};
  R.querySelector('#pkPlayB').onclick=pkDoPlay;}
function pkFloat(el,txt,cls){if(!el)return;const f=document.createElement('i');f.className='pkf '+(cls||'');f.textContent=txt;el.appendChild(f);setTimeout(()=>f.remove(),900);}
function pkPop(el,cls){if(!el)return;el.classList.remove(cls||'pop');void el.offsetWidth;el.classList.add(cls||'pop');}
async function pkDoPlay(){if(PKbusy)return;const r=pkRun(),uids=PKsel.slice();if(!PK.canPlay(uids)){toast(PK.curBoss()&&PK.curBoss().must5?'초련: 반드시 5장을 내야 해요.':'낼 수 없어요.');return;}
  PKbusy=true;const played=PK.cardsOf(uids);const R=$('#rogue');
  // 낸 카드를 가운데로
  const P=R.querySelector('#pkPlayed');P.innerHTML=played.map(c=>pkCard(c)).join('');uids.forEach(u=>{const h=R.querySelector(`#pkHand [data-u="${u}"]`);if(h)h.classList.add('gone');});
  R.querySelectorAll('.pkctl button').forEach(b=>b.disabled=true);SND.card&&SND.card();
  const res=PK.play(uids);PKsel=[];
  const C=R.querySelector('#pkC'),M=R.querySelector('#pkM'),HN=R.querySelector('.pkhn');let chips=0,mult=0;
  const set=()=>{C.textContent=pkFmt(chips);M.textContent=Number.isInteger(mult)?pkFmt(mult):mult.toFixed(1);};
  const sc=new Set(res.ev.scoring.map(c=>c.u));P.querySelectorAll('.pkc').forEach(el=>{if(!sc.has(+el.dataset.u))el.classList.add('dim');else el.classList.add('up');});
  await pkWait(260);
  const n=res.steps.length,dt=Math.max(90,300-n*9);const cried=new Set();let pitch=0;
  for(const st of res.steps){
    if(st.k==='hand'){chips=st.chips;mult=st.mult;HN.innerHTML=`${PK.HAND[st.id].name} <small>Lv.${st.lv}</small>`;set();pkPop(R.querySelector('#pkCalc'));await pkWait(dt+120);continue;}
    if(st.k==='block'){HN.innerHTML=`<em>${st.text}</em>`;chips=0;mult=0;set();await pkWait(700);continue;}
    if(st.k==='debuff'){const el=P.querySelector(`[data-u="${st.u}"]`);pkPop(el,'shake');pkFloat(el,'무효','x');await pkWait(dt);continue;}
    const cel=st.u!=null?(P.querySelector(`[data-u="${st.u}"]`)||R.querySelector(`#pkHand [data-u="${st.u}"]`)):null;
    const jel=st.j!=null?R.querySelector(`.pkjs [data-j="${st.j}"]`):null;
    if(st.chips)chips+=st.chips;if(st.mult)mult+=st.mult;if(st.x)mult*=st.x;
    if(st.k==='card'){pkPop(cel);pkFloat(cel,`+${st.chips}`,'c');pkPop(C);SND.card&&SND.card();}
    else{pkPop(jel,'jpop');const t=[st.chips?`+${st.chips}`:'',st.mult?`+${st.mult} 배수`:'',st.x?`×${st.x}`:''].filter(Boolean).join(' ');pkFloat(jel,t,st.x?'x':st.mult?'m':'c');if(cel)pkPop(cel);
      pkPop(st.x||st.mult?M:C);const J=r.jokers[st.j];if(J&&!cried.has(st.j)){cried.add(st.j);SND.cry(PK.JOKER[J.id].dex);}else SND.click&&SND.click();if(st.x)pkPop(R.querySelector('#pkCalc'),'shake');}
    set();pitch++;await pkWait(dt);}
  // 칩 × 배수 = 점수
  const tot=res.total;HN.innerHTML=`<b class="pktot">${pkFmt(tot)}</b>`;pkPop(R.querySelector('#pkCalc'),'boom');SND.hit(Math.min(8,Math.log10(tot+1)*2),tot>=r.rd.target*0.5);
  const scEl=R.querySelector('#pkScore'),from=r.rd.score-tot,to=r.rd.score,bar=R.querySelector('.pkprog i');const steps=14;
  for(let k=1;k<=steps;k++){scEl.textContent=pkFmt(from+(to-from)*k/steps);bar.style.width=Math.min(100,(from+(to-from)*k/steps)/r.rd.target*100)+'%';await pkWait(30);}
  if(to>=r.rd.target)R.querySelector('.pkprog').classList.add('fire');
  if(tot>PKS().stats.bestScore)PKS().stats.bestScore=tot;
  await pkWait(650);
  if(res.hooked&&res.hooked.length){pkFloat(R.querySelector('#pkHand'),`독수: ${res.hooked.length}장 버려짐`,'x');await pkWait(500);}
  PKbusy=false;pkSave();
  if(res.win){SND.win&&SND.win();pkCash();}else if(res.lose){SND.lose&&SND.lose();pkOver();}else pkPlay();}

/* ---------- 정산 ---------- */
function pkCash(){const r=pkRun(),C=r.cash;
  const R=pkShow(`<div class="pk">${pkTop()}${pkJokerRow()}<div class="pkcash"><h3>🎉 이겼어요!</h3>
    ${C.evo.map(e=>`<div class="pkevo"><img src="${spr(PK.JOKER[e.from].dex)}" alt=""><b>→</b><img src="${spr(PK.JOKER[e.to].dex)}" alt=""><span>${PK.JOKER[e.from].name}이(가) <b>${PK.JOKER[e.to].name}</b>(으)로 진화했어요!</span></div>`).join('')}
    ${C.lines.map(l=>`<div class="pkcash-l"><span>${l.t}</span><b>💰${l.m}</b></div>`).join('')}
    <button type="button" class="bgbig" id="pkTake">💰${C.total} 받기</button></div></div>`);
  pkBindCommon(R);if(C.evo.length){SND.sparkle&&SND.sparkle();C.evo.forEach(e=>SND.cry(PK.JOKER[e.to].dex));}
  R.querySelector('#pkTake').onclick=()=>{const won=r.blind===2&&r.ante===8&&!r.won;PK.cashOut();pkSave();SND.sparkle&&SND.sparkle();if(won){pkWon();return;}pkShop();};}

/* ---------- 상점 ---------- */
function pkShopItem(it,i){if(!it)return `<div class="pks-it sold">팔렸어요</div>`;const r=pkRun();
  if(it.kind==='joker'){const d=PK.JOKER[it.id];return `<div class="pks-it jk" style="--rc:${PK_RAR[d.r][1]}"><img src="${spr(d.dex)}" alt=""><div><b>${d.name}</b> <small class="rar">${PK_RAR[d.r][0]}</small><p>${d.text}</p></div><button type="button" class="pkbuy" data-buy="${i}" ${r.money>=it.cost?'':'disabled'}>💰${it.cost}</button></div>`;}
  const t=PK.ITEM[it.id];return `<div class="pks-it it"><span class="ic">${pkItemIcon(it.id)}</span><div><b>${t.name}</b> <small class="rar">${t.kind==='berry'?'열매':'기술머신'}</small><p>${pkItemText(it.id)}</p></div><button type="button" class="pkbuy" data-buy="${i}" ${r.money>=it.cost?'':'disabled'}>💰${it.cost}</button></div>`;}
const PK_PACK={berry:['🫐','열매 팩','열매 3개 중 1개를 골라 바로 써요'],tm:['💿','기술머신 팩','기술머신 3개 중 1개 — 카드 8장을 보고 바로 써요'],joker:['🎁','동료 팩','동료 2마리 중 1마리를 데려와요']};
function pkShop(){const r=pkRun(),S=r.shop;
  const R=pkShow(`<div class="pk pkshop">${pkTop()}${pkJokerRow()}
    <h3 class="pk-t">🛒 상점</h3><div class="pks-list">${S.cards.map(pkShopItem).join('')}</div>
    <div class="pks-packs">${S.packs.map((p,i)=>p?`<button type="button" class="pks-pack" data-pack="${i}" ${r.money>=p.cost?'':'disabled'}><span>${PK_PACK[p.pk][0]}</span><b>${PK_PACK[p.pk][1]}</b><small>${PK_PACK[p.pk][2]}</small><i>💰${p.cost}</i></button>`:'<div class="pks-pack sold">열었어요</div>').join('')}</div>
    <div class="pks-btns"><button type="button" class="bgbig sub" id="pkReroll" ${r.money>=S.reroll?'':'disabled'}>🔄 새로고침 💰${S.reroll}</button><button type="button" class="bgbig" id="pkNext">다음 상대 ›</button></div>
    <p class="bghint">💰${PK.RULES.interestPer}마다 이자 1 (최대 ${PK.RULES.interestMax}) — 아껴 두는 것도 전략이에요. 동료를 누르면 팔거나 자리를 바꿔요.</p></div>`);
  pkBindCommon(R);
  R.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const i=+b.dataset.buy,it=S.cards[i];
    if(it.kind==='joker'&&r.jokers.length>=PK.RULES.jokerSlots){toast('동료 칸이 꽉 찼어요. 동료를 눌러 하나 팔고 사세요.');return;}
    if(it.kind!=='joker'&&r.cons.length>=PK.RULES.consSlots){toast('아이템 칸(2칸)이 꽉 찼어요. 먼저 쓰거나 파세요.');return;}
    if(PK.buy(i)){SND.sparkle&&SND.sparkle();if(it.kind==='joker')SND.cry(PK.JOKER[it.id].dex);pkSave();pkShop();}});
  R.querySelectorAll('[data-pack]').forEach(b=>b.onclick=()=>{if(PK.buyPack(+b.dataset.pack)){SND.tear&&SND.tear();PKsel=[];pkSave();pkPack();}});
  R.querySelector('#pkReroll').onclick=()=>{if(PK.reroll()){SND.card&&SND.card();pkSave();pkShop();}};
  R.querySelector('#pkNext').onclick=()=>{PK.nextBlind();pkSave();pkSelect();};}
function pkPack(){const r=pkRun(),P=r.pack;const tm=P.pk==='tm';PKsel=PKsel.filter(u=>P.hand.includes(u));
  const opt=id=>P.pk==='joker'?(()=>{const d=PK.JOKER[id];return `<div class="pks-it jk" style="--rc:${PK_RAR[d.r][1]}"><img src="${spr(d.dex)}" alt=""><div><b>${d.name}</b> <small class="rar">${PK_RAR[d.r][0]}</small><p>${d.text}</p></div>`;})()
    :`<div class="pks-it it"><span class="ic">${pkItemIcon(id)}</span><div><b>${PK.ITEM[id].name}</b><p>${pkItemText(id)}</p></div>`;
  const R=pkShow(`<div class="pk pkpack">${pkTop()}${pkJokerRow()}<h3 class="pk-t">${PK_PACK[P.pk][0]} ${PK_PACK[P.pk][1]} — 하나 골라요</h3>
    <div class="pks-list">${P.opts.map((id,i)=>`${opt(id)}<button type="button" class="pkbuy" data-pick="${i}">${tm?'쓰기':'고르기'}</button></div>`).join('')}</div>
    ${tm?`<p class="bghint">기술머신이 바꿀 카드를 아래에서 골라요 (${PKsel.length}장 골랐어요)</p><div class="pkhand">${pkSorted(P.hand).map(c=>pkCard(c,{sel:PKsel.includes(c.u)})).join('')}</div>`:''}
    <div class="pks-btns"><button type="button" class="bgbig sub" id="pkSkip">안 고르고 넘기기</button></div></div>`);
  pkBindCommon(R);
  R.querySelectorAll('.pkhand .pkc').forEach(el=>el.onclick=()=>{const u=+el.dataset.u,i=PKsel.indexOf(u);if(i>=0)PKsel.splice(i,1);else if(PKsel.length<3)PKsel.push(u);pkPack();});
  R.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{const i=+b.dataset.pick,id=P.opts[i];
    if(P.pk==='joker'&&r.jokers.length>=PK.RULES.jokerSlots){toast('동료 칸이 꽉 찼어요. 위에서 동료를 눌러 하나 팔고 고르세요.');return;}
    if(tm){const t=PK.ITEM[id];if(PKsel.length<t.need[0]||PKsel.length>t.need[1]){toast(`${t.name}: 카드를 ${t.need[0]===t.need[1]?t.need[0]+'장':`${t.need[0]}~${t.need[1]}장`} 골라 주세요.`);return;}}
    if(PK.pickPack(i,PKsel.slice())){SND.sparkle&&SND.sparkle();if(P.pk==='joker')SND.cry(PK.JOKER[id].dex);if(P.pk==='berry')pkToastLv(PK.ITEM[id].hand);PKsel=[];pkSave();pkShop();}});
  R.querySelector('#pkSkip').onclick=()=>{PK.skipPack();PKsel=[];pkSave();pkShop();};}
function pkToastLv(hand){const r=pkRun();const el=document.createElement('div');el.className='pklvup';el.innerHTML=`🫐 <b>${PK.HAND[hand].name}</b> Lv.${r.levels[hand]}!`;document.body.appendChild(el);setTimeout(()=>el.remove(),1600);}

/* ---------- 동료 · 아이템 자세히 ---------- */
function pkJokerSheet(j){const r=pkRun(),J=r.jokers[j];if(!J||PKbusy)return;const d=PK.JOKER[J.id];
  const grow=d.grow?`<p class="pkjs-v">지금: ${d.id==='clefairy'?'×'+(1+(J.v||0)/10).toFixed(1):d.id==='magikarp'?`라운드 ${J.v||0}/${d.goal}`:`+${J.v||0} ${d.grow}`}</p>`:'';
  const canSell=['shop','play','select'].includes(r.phase);
  const L=openLayer(`<div class="sheet pkjsheet"><div class="pkjs-h"><img src="${spr(d.dex)}" alt=""><div><b>${d.name}</b><small style="color:${PK_RAR[d.r][1]}">${PK_RAR[d.r][0]} 동료 · ${j+1}번째 칸</small></div></div><p>${d.text}</p>${grow}
    <p class="hint">동료는 왼쪽부터 차례로 발동해요.</p>
    <div class="btns"><button type="button" class="btn" id="pkL" ${j>0?'':'disabled'}>◀</button><button type="button" class="btn" id="pkR" ${j<r.jokers.length-1?'':'disabled'}>▶</button>
      ${canSell?`<button type="button" class="btn" id="pkSell">팔기 💰${PK.sellOf(J)}</button>`:''}<button type="button" class="btn primary" data-close>닫기</button></div></div>`);
  const re=()=>{closeLayer();pkSave();pkRoute();};
  L.querySelector('#pkL').onclick=()=>{PK.moveJoker(j,-1);re();pkJokerSheet(j-1);};L.querySelector('#pkR').onclick=()=>{PK.moveJoker(j,1);re();pkJokerSheet(j+1);};
  const s=L.querySelector('#pkSell');if(s)s.onclick=()=>{PK.sellJoker(j);SND.sparkle&&SND.sparkle();re();};}
function pkConsSheet(i){const r=pkRun(),id=r.cons[i];if(!id||PKbusy)return;const t=PK.ITEM[id];
  const needCards=t.kind==='tm'&&t.need[1]>0;const can=needCards?r.phase==='play'&&PK.canUse(id,PKsel):true;
  const L=openLayer(`<div class="sheet"><h3>${pkItemIcon(id)} ${t.name}</h3><p>${pkItemText(id)}</p>
    ${needCards?`<p class="hint">${r.phase==='play'?`손패에서 카드를 ${t.need[0]===t.need[1]?t.need[0]+'장':`${t.need[0]}~${t.need[1]}장`} 고른 다음 쓰세요. (지금 ${PKsel.length}장)`:'라운드 중에 손패에서 카드를 골라 쓸 수 있어요.'}</p>`:''}
    <div class="btns"><button type="button" class="btn" id="pkSellI">팔기 💰1</button><button type="button" class="btn primary" id="pkUse" ${can?'':'disabled'}>쓰기</button><button type="button" class="btn" data-close>닫기</button></div></div>`);
  L.querySelector('#pkSellI').onclick=()=>{PK.sellCons(i);closeLayer();pkSave();pkRoute();};
  L.querySelector('#pkUse').onclick=()=>{const out=PK.useCons(i,PKsel.slice());if(!out)return;closeLayer();SND.sparkle&&SND.sparkle();
    if(t.kind==='berry')pkToastLv(t.hand);else if(out.berries)out.berries.forEach((b,k)=>setTimeout(()=>pkToastLv(PK.ITEM[b].hand),k*500));
    if(needCards)PKsel=[];pkSave();pkRoute();};}

/* ---------- 끝 ---------- */
function pkFinish(run,quit){const S=PKS();if(run.rewarded)return null;run.rewarded=true;
  const badges=Math.min(8,run.ante-1)+(run.won&&run.ante<=8?1:0);let coin=badges*10+(run.won?100:0)+Math.max(0,run.ante-9)*20;
  if(!quit||run.won)SAVE.coins+=coin;else coin=0;S.stats.bestAnte=Math.max(S.stats.bestAnte,run.ante);if(run.won)S.stats.wins++;
  S.hist.unshift({ante:run.ante,won:run.won,best:run.stats.best,bestHand:run.stats.bestHand,jokers:run.jokers.map(J=>PK.JOKER[J.id].dex),jk:run.jokers.map(J=>J.id),
    lv:Object.fromEntries(Object.entries(run.levels).filter(x=>x[1]>1)),plays:Object.fromEntries(Object.entries(run.plays).filter(x=>x[1])),rlog:run.rlog||[],st:run.stats,deck:run.deck.length,quit:!!quit,t:Date.now()});
  S.hist=S.hist.slice(0,20);S.hist.forEach((h,i)=>{if(i>=5){delete h.rlog;}}); // 자세한 라운드 기록은 최근 5판만
  return coin;}
function pkOver(){const r=pkRun();const coin=pkFinish(r)||0;r.ended=true;pkSave();
  const rd=r.rd;const b=PK.blindInfo(r.blind);
  const R=pkShow(`<div class="pk"><div class="pkend lose"><img src="${pkTrImg(b.img)}" alt=""><h2>${b.name}에게 졌어요</h2>
    <p>${rd?`${pkFmt(rd.score)} / ${pkFmt(rd.target)}점`:''}</p>
    <div class="pkend-st"><span>모은 배지<b>${Math.min(8,r.ante-1)+(r.won?1:0)}</b></span><span>최고 한 방<b>${pkFmt(r.stats.best)}</b></span><span>${r.stats.bestHand?PK.HAND[r.stats.bestHand].name:'-'}<b>${r.stats.hands}번 냄</b></span></div>
    <div class="pkend-js">${r.jokers.map(J=>`<img src="${spr(PK.JOKER[J.id].dex)}" alt="">`).join('')}</div>
    <p class="pkend-rw">🎁 보상 🪙 +${coin}</p>
    <div class="bgh-btns"><button type="button" class="bgbig" id="pkAgain">다시 하기</button><button type="button" class="bgbig sub" id="pkHomeB">처음으로</button></div></div></div>`);
  R.querySelector('#pkAgain').onclick=pkNew;R.querySelector('#pkHomeB').onclick=pkHome;}
function pkWon(){const r=pkRun();
  const R=pkShow(`<div class="pk"><div class="pkend win"><div class="pkend-trophy">🏆</div><h2>배지 8개! 클리어!</h2><p>관장들을 모두 이겼어요.</p>
    <div class="pkend-js">${r.jokers.map(J=>`<img src="${spr(PK.JOKER[J.id].dex)}" alt="">`).join('')}</div>
    <div class="pkend-st"><span>최고 한 방<b>${pkFmt(r.stats.best)}</b></span><span>${r.stats.bestHand?PK.HAND[r.stats.bestHand].name:'-'}<b>${r.stats.hands}번 냄</b></span></div>
    <p class="hint">무한 모드로 계속하면 목표가 점점 더 커져요. 어디까지 갈 수 있을까요?</p>
    <div class="bgh-btns"><button type="button" class="bgbig" id="pkEnd">끝내고 보상 받기 (🪙 ${80+100})</button><button type="button" class="bgbig sub" id="pkEndless">무한 모드 계속 ♾️</button></div></div></div>`);
  SND.win&&SND.win();
  R.querySelector('#pkEnd').onclick=()=>{const coin=pkFinish(r);r.ended=true;pkSave();toast(`🏆 클리어 보상 🪙 +${coin}`);pkHome();};
  R.querySelector('#pkEndless').onclick=()=>{PK.endless();pkSave();pkShop();};}
