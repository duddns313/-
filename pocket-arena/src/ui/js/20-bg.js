/* ============================================================
   포켓몬 전장 화면 — 트레이너 고르기 · 상점(사기·팔기·새로고침·얼리기·등급) · 진 · 손 · 진화 보상 · 전투 보기 · 순위
   규칙은 bg.js(BG). 한 판(G)은 순수 데이터라 SAVE.bg.game 에 그대로 저장한다. 화면 그릇은 #rogue 를 같이 쓴다.
   ============================================================ */
const BGS=()=>SAVE.bg||(SAVE.bg={game:null,stats:{games:0,first:0,top4:0,best:0},hist:[]});
let BGsel=null,BGplace=null,BGbusy=false,BGspeed=2;
const bgMe=()=>BG.G.players[0];
const bgWait=ms=>new Promise(r=>setTimeout(r,ms));
function bgShow(html,music){const R=$('#rogue');$('#home').hidden=true;$('#game').hidden=true;$('#editor').hidden=true;R.hidden=false;R.innerHTML=html;fixImgs();SND.music(music||'route');return R;}
function bgExit(){BGsel=null;BGplace=null;BGbusy=false;const R=$('#rogue');R.hidden=true;R.innerHTML='';showHome('battle');}
const bgTrOf=id=>BG.TRAINERS.find(x=>x.id===id)||BG.TRAINERS[0];
const bgTrImg=id=>`trainers/${bgTrOf(id).img.slice(3)}.png`;
const bgType=t=>BG.TYPES[t]||{name:'노말',icon:'⚪',color:'#a8a878'};
const bgRo=w=>{const k=w.charCodeAt(w.length-1)-0xAC00;return k<0||k>11171||k%28===0||k%28===8?'로':'으로';};
const bgKwList=m=>Array.isArray(m.kw)?m.kw:Object.keys(m.kw||{}).filter(k=>m.kw[k]);
/* 포켓몬 한 칸: 그림 · 공격(노랑)/체력(빨강) · 등급 · 키워드 아이콘 */
function bgTok(m,w,i,o){o=o||{};if(m.id==='reward')return `<button type="button" class="bgt reward${o.sel?' sel':''}" data-w="${w}" data-i="${i}"><span class="bgt-img">🎁</span><span class="bgt-nm">진화 보상</span></button>`;
  const c=BG.CARD[m.id],ty=bgType(m.t),kw=bgKwList(m).map(k=>BG.KW[k]?BG.KW[k][1]:'').join(''),tag=o.div?'div':'button';
  return `<${tag}${o.div?'':' type="button"'} class="bgt${m.ev?' ev':''}${o.sel?' sel':''}${o.pair?' pair'+o.pair:''}${o.mag?' magok':''}" style="--tc:${ty.color}" data-w="${w}" data-i="${i}" data-u="${m.u}">
    <span class="bgt-tier">${c.tier||1}</span>${kw?`<span class="bgt-kw">${kw}</span>`:''}
    <img src="${spr(BG.dexOf(m))}" alt="">${o.name?`<span class="bgt-nm">${BG.nameOf(m)}</span>`:''}
    <b class="bgt-a">${m.a}</b><b class="bgt-h">${m.h}</b>${o.pair===2?'<i class="bgt-pair">진화!</i>':o.pair===1?'<i class="bgt-pair">2/3</i>':''}${o.mag?'<i class="bgt-pair">🧲 합체</i>':''}</${tag}>`;}
function bgInfoHTML(m){if(m.id==='reward')return `<b>🎁 진화 보상</b><p>내면 지금 상점 등급보다 <b>한 등급 위</b> 포켓몬 3마리 중 하나를 골라요. 등급을 올린 다음에 쓰면 더 좋은 포켓몬이 나와요.</p>`;
  const c=BG.CARD[m.id],ty=bgType(m.t);const kws=bgKwList(m).filter(k=>BG.KW[k]);
  const extra=[...(m.mg||[]).map(g=>`🧲 ${BG.CARD[g.id].name} 합체${BG.CARD[g.id].text&&!/^합체$/.test(BG.CARD[g.id].text)?' — '+BG.CARD[g.id].text:''}`),...(m.dr||[]).map(d=>`쓰러지면: ${BG.CARD[d].name}(${BG.CARD[d].a}/${BG.CARD[d].h}) 소환`)];
  return `<div class="bgi-h"><b>${BG.nameOf(m)}</b><span>${ty.icon} ${ty.name} · ${c.tier}등급 · ${m.a}/${m.h}</span></div>
    <p>${c.text||'특별한 효과 없음'}${m.ev&&c.fx?' <b class="bgi-ev">(진화: 효과 2배)</b>':''}</p>${extra.length?`<p class="bgi-x">${extra.join('<br>')}</p>`:''}
    ${kws.length?`<p class="bgi-kw">${kws.map(k=>`${BG.KW[k][1]} <b>${BG.KW[k][0]}</b>: ${BG.KW[k][2]}`).join('<br>')}</p>`:''}
    ${!m.ev&&c.evo?`<p class="bgi-x">같은 포켓몬 3마리 → ${c.evo[0]}${bgRo(c.evo[0])} 진화</p>`:!m.ev?`<p class="bgi-x">같은 포켓몬 3마리 → ✨빛나는 ${c.name}</p>`:''}`;}

/* ---------- 첫 화면 ---------- */
function bgHome(){const S=BGS(),g=S.game,st=S.stats,live=g&&!g.over;
  const hist=(S.hist||[]).slice(0,6).map(h=>`<div class="bgh-row"><img src="${bgTrImg(h.tr)}" alt=""><b class="pl${h.place<=4?' top':''}">${h.place}등</b><span>${bgTrOf(h.tr).name} · ${h.round}라운드</span><span class="bgh-mons">${(h.board||[]).slice(0,7).map(x=>`<img src="${spr(x[1])}" alt="">`).join('')}</span></div>`).join('');
  const R=bgShow(`<div class="bg bghome"><div class="bgtop"><button type="button" class="bgbtn" id="bgX">← 나가기</button><b>🏟️ 포켓몬 전장</b></div>
    <div class="bgh-hero"><h2>8명 중 마지막까지!</h2><p>상점에서 포켓몬을 사서 진을 짜면 전투는 저절로 진행돼요.<br>같은 포켓몬 <b>3마리</b>를 모으면 <b>진화</b>해요.</p></div>
    <div class="bgh-btns">${live?`<button type="button" class="bgbig" id="bgCont">이어하기 · ${g.round}라운드</button>`:''}<button type="button" class="bgbig${live?' sub':''}" id="bgNew">${live?'새로 시작':'시작하기'}</button><button type="button" class="bgbig sub" id="bgRules">규칙 보기</button></div>
    <div class="bgh-stats"><span>판 <b>${st.games}</b></span><span>1등 <b>${st.first}</b></span><span>4등 안 <b>${st.top4}</b></span><span>최고 <b>${st.best?st.best+'등':'-'}</b></span></div>
    ${hist?`<h3 class="bgh-t">최근 기록</h3><div class="bgh-list">${hist}</div>`:''}</div>`);
  R.querySelector('#bgX').onclick=bgExit;R.querySelector('#bgRules').onclick=bgRules;
  R.querySelector('#bgNew').onclick=()=>live?bgAsk('지금 판을 그만두고 새로 시작할까요?',bgNew):bgNew();
  const c=R.querySelector('#bgCont');if(c)c.onclick=bgContinue;}
function bgRules(){openLayer(`<div class="sheet bgrules"><h3>🏟️ 포켓몬 전장 규칙</h3><ul>
  <li>나와 AI 트레이너 7명, 모두 8명이 겨뤄요. 체력이 0이 되면 탈락, <b>4등 안</b>이면 잘한 판이에요.</li>
  <li>라운드마다 코인을 받아요(3개부터 하나씩 늘어 최대 10개). 남은 코인은 사라져요.</li>
  <li>🛒 사기 3코인 · 팔기 +1코인 · 🔄 새로고침 1코인 · ❄️ 얼리기는 공짜(다음 라운드에 상점 유지).</li>
  <li>⬆️ 상점 등급을 올리면 더 센 포켓몬이 나와요. 올리는 값은 라운드마다 1씩 싸져요.</li>
  <li>✨ 같은 포켓몬 3마리 → <b>진화</b>(능력치·효과 2배) + 🎁 진화 보상(한 등급 위 포켓몬 하나 고르기).</li>
  <li>⚔️ 전투는 저절로: 포켓몬이 많은 쪽이 먼저, 왼쪽부터 차례로 무작위 적을 공격해요. 전투 중에 얻은 강화는 끝나면 사라져요.</li>
  <li>진 쪽은 <b>이긴 쪽 상점 등급 + 남은 포켓몬 등급 합</b>만큼 체력을 잃어요(첫 탈락자가 나오기 전엔 최대 15).</li>
  <li>판마다 타입 6개 중 5개만 나와요. 한 타입을 모으면 서로 강해져요.</li></ul>
  <div class="btns"><button type="button" class="btn" data-close>알겠어요</button></div></div>`);}
function bgNew(){const g=BG.newGame({seed:(Date.now()^Math.floor(Math.random()*1e9))>>>0,ai:{samples:8}});BGS().game=g;save();bgTrainerPick();}
function bgContinue(){const g=BG.use(BGS().game);if(g.over)return bgOver();if(g.phase==='pick')return bgTrainerPick();if(g.phase==='combat'){BG.startRound();save();}bgRecruit();}

/* ---------- 트레이너 고르기 ---------- */
function bgTrainerPick(){const g=BG.use(BGS().game);
  const R=bgShow(`<div class="bg bgpick"><div class="bgtop"><button type="button" class="bgbtn" id="bgX">← 나가기</button><b>트레이너를 골라요</b></div>
    <div class="bgtypes">이번 판 타입 ${g.types.map(t=>`<span style="--tc:${BG.TYPES[t].color}">${BG.TYPES[t].icon} ${BG.TYPES[t].name}</span>`).join('')}<span style="--tc:#a8a878">⚪ 노말</span></div>
    <div class="bgtr-list">${g.offer.map(id=>{const t=bgTrOf(id);return `<button type="button" class="bgtr" data-tr="${id}"><img src="${bgTrImg(id)}" alt=""><div><b>${t.name}</b><p>${t.text}</p><small>❤️ ${t.hp||BG.RULES.hp}${t.armor?` · 🛡️ 방어도 ${t.armor}`:''}</small></div></button>`;}).join('')}</div>
    <p class="bghint">방어도는 체력보다 먼저 깎여요. 능력이 셀수록 방어도가 적어요.</p></div>`);
  R.querySelector('#bgX').onclick=bgHome;R.querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>{BG.chooseTrainer(b.dataset.tr);save();SND.card&&SND.card();bgRecruit();});}

/* ---------- 상점 단계 ---------- */
function bgCopies(P,id){return[...P.hand,...P.board].filter(x=>x.id===id&&!x.ev).length;}
function bgRecruit(msg){const g=BG.G,P=bgMe();BGbusy=false;
  const sel=BGsel,sm=sel?(sel.w==='s'?P.shop:sel.w==='b'?P.board:P.hand)[sel.i]:null;if(sel&&!sm)BGsel=null;
  const tr=bgTrOf(P.tr),pc=BG.powerCost(P),cost=BG.buyCost(P);
  const lobby=g.players.slice().sort((a,b)=>(a.dead-b.dead)||(a.dead?a.place-b.place:(b.hp+b.armor)-(a.hp+a.armor))).map(Q=>`<button type="button" class="bgl${Q.i===0?' me':''}${Q.dead?' dead':''}${Q.i===P.lastOpp?' last':''}" data-pl="${Q.i}"><img src="${bgTrImg(Q.tr)}" alt=""><b>${Q.dead?Q.place+'등':Q.hp}</b>${Q.armor&&!Q.dead?`<i>+${Q.armor}</i>`:''}</button>`).join('');
  const placing=BGplace!=null,pm=placing?P.hand[BGplace]:null;
  const boardHTML=placing&&pm&&pm.id!=='reward'?(()=>{let s='';const mag=pm.kw&&pm.kw.mag;
      for(let j=0;j<=P.board.length;j++){if(P.board.length<BG.RULES.boardMax)s+=`<button type="button" class="bgslot" data-slot="${j}">＋</button>`;if(j<P.board.length)s+=bgTok(P.board[j],'b',j,{mag:mag&&P.board[j].t==='elec'});}return s;})()
    :P.board.map((m,j)=>bgTok(m,'b',j,{sel:sel&&sel.w==='b'&&sel.i===j})).join('')||'<p class="bgempty">상점에서 포켓몬을 사서 손에서 내요</p>';
  const R=bgShow(`<div class="bg bgrec">
    <div class="bgtop"><button type="button" class="bgbtn" id="bgX">✕</button><span class="bgr">${g.round}라운드</span>
      <span class="bghp">❤️<b>${P.hp}</b>${P.armor?`<i>🛡️${P.armor}</i>`:''}</span><span class="bggold">🪙<b>${P.gold}</b></span><button type="button" class="bgbtn" id="bgHelp">?</button></div>
    <div class="bglobby">${lobby}</div>
    <section class="bgsec bgshop${P.frozen?' frozen':''}"><div class="bgsec-h"><b>상점 ${'⭐'.repeat(P.tier)}</b><span class="bgtypes mini">${g.types.map(t=>BG.TYPES[t].icon).join('')}</span></div>
      <div class="bgshopcards">${P.shop.map((m,j)=>{const c=bgCopies(P,m.id);return bgTok(m,'s',j,{name:1,sel:sel&&sel.w==='s'&&sel.i===j,pair:c>=2?2:c===1?1:0});}).join('')||'<p class="bgempty">비었어요 — 새로고침!</p>'}</div>
      <div class="bgshopbtn"><button type="button" id="bgUp"${P.tier>=6?' disabled':''}>⬆️ ${P.tier>=6?'최고 등급':`${P.tier+1}등급 <i>🪙${P.upCost}</i>`}</button>
        <button type="button" id="bgRoll">🔄 새로고침 <i>${P.freeRolls?'무료':'🪙1'}</i></button><button type="button" id="bgFrz" class="${P.frozen?'on':''}">❄️ ${P.frozen?'얼림':'얼리기'}</button></div></section>
    <section class="bgsec bgboard${placing?' placing':''}"><div class="bgsec-h"><b>내 진 ${P.board.length}/7</b><span>${placing?'놓을 자리(＋)를 눌러요':'왼쪽부터 공격해요'}</span></div><div class="bgrow">${boardHTML}</div></section>
    <section class="bgsec bghand"><div class="bgsec-h"><b>손 ${P.hand.length}/10</b></div><div class="bgrow scroll">${P.hand.map((m,j)=>bgTok(m,'h',j,{sel:(sel&&sel.w==='h'&&sel.i===j)||BGplace===j})).join('')||'<p class="bgempty">-</p>'}</div></section>
    <div class="bgdock"><div class="bginfo" id="bgInfo"></div>
      <div class="bgact"><button type="button" id="bgPow"${pc==null?' disabled':''}><img src="${bgTrImg(P.tr)}" alt=""><span>${pc==null?'늘 켜짐':P.powerUsed?'사용함':`능력 🪙${pc}`}</span></button><button type="button" id="bgGo">⚔️ 전투!</button></div></div></div>`);
  // 정보 칸
  const info=R.querySelector('#bgInfo');
  if(placing)info.innerHTML=`<p class="bgi-tip">${pm.kw&&pm.kw.mag&&P.board.some(x=>x.t==='elec')?'＋ 자리에 놓거나, 🧲 전기 포켓몬을 눌러 합체해요.':'＋ 자리를 눌러 놓아요. 등장 효과는 자리에 따라 달라져요.'}</p><div class="bgi-btns"><button type="button" id="bgCancel">취소</button></div>`;
  else if(BGsel&&sm){const btns=sel.w==='s'?`<button type="button" class="pri" id="bgBuy">사기 🪙${cost}</button>`:sel.w==='b'?`<button type="button" id="bgL"${sel.i===0?' disabled':''}>◀</button><button type="button" id="bgR"${sel.i>=P.board.length-1?' disabled':''}>▶</button><button type="button" id="bgSell">팔기 +🪙1</button>${tr.power.kind==='target'&&!P.powerUsed?`<button type="button" class="pri" id="bgPowT">능력 쓰기</button>`:''}`
      :`<button type="button" class="pri" id="bgPlay">${sm.id==='reward'?'열기':'내기'}</button>`;
    info.innerHTML=`<div class="bgi-body">${bgInfoHTML(sm)}</div><div class="bgi-btns">${btns}</div>`;}
  else info.innerHTML=`<p class="bgi-tip">${msg||`포켓몬을 누르면 설명이 나와요. <b>${tr.name}</b>: ${tr.text}`}</p>`;
  // 묶기
  const redo=m=>bgRecruit(m),err=e=>{if(e){bgRecruit('⚠️ '+e);return true;}return false;};
  const act=(fn)=>{const t0=P.triples;const e=fn();if(err(e))return;save();if(P.triples>t0){const ev=P.hand.find(x=>x.ev&&!x.rewarded);SND.sparkle&&SND.sparkle();bgPop(`✨ 진화! ${ev?BG.nameOf(ev):''}`);}if(P.pend)return bgDiscover();redo();};
  R.querySelector('#bgX').onclick=()=>{BGsel=null;BGplace=null;bgHome();};R.querySelector('#bgHelp').onclick=bgRules;
  R.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>bgPeek(+b.dataset.pl));
  R.querySelectorAll('.bgt[data-w]').forEach(b=>b.onclick=()=>{const w=b.dataset.w,i=+b.dataset.i;
    if(placing){if(w==='b'&&pm.kw&&pm.kw.mag&&P.board[i].t==='elec'){const hi=BGplace;BGplace=null;BGsel=null;act(()=>BG.play(P,hi,null,i));}return;}
    BGsel=sel&&sel.w===w&&sel.i===i?null:{w,i};SND.card&&SND.card();redo();});
  R.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{const hi=BGplace;BGplace=null;BGsel=null;act(()=>BG.play(P,hi,+b.dataset.slot));});
  const on=(id,f)=>{const b=R.querySelector(id);if(b)b.onclick=f;};
  on('#bgCancel',()=>{BGplace=null;redo();});
  on('#bgBuy',()=>{BGsel=null;act(()=>BG.buy(P,sel.i));});
  on('#bgSell',()=>{BGsel=null;act(()=>BG.sell(P,sel.i));});
  on('#bgL',()=>{BG.move(P,sel.i,sel.i-1);BGsel={w:'b',i:sel.i-1};save();redo();});
  on('#bgR',()=>{BG.move(P,sel.i,sel.i+1);BGsel={w:'b',i:sel.i+1};save();redo();});
  on('#bgPlay',()=>{const m=P.hand[sel.i];BGsel=null;
    if(m.id==='reward'||(!P.board.length&&!(m.kw&&m.kw.mag))||(P.board.length>=BG.RULES.boardMax&&!(m.kw&&m.kw.mag&&P.board.some(x=>x.t==='elec'))))return act(()=>BG.play(P,sel.i,P.board.length));
    BGplace=sel.i;redo();});
  on('#bgUp',()=>act(()=>BG.up(P)));
  on('#bgRoll',()=>{BGsel=null;act(()=>BG.roll(P));});
  on('#bgFrz',()=>act(()=>BG.freeze(P)));
  on('#bgPow',()=>{if(tr.power.kind==='target')return redo('내 진의 포켓몬을 먼저 누른 다음 "능력 쓰기"를 눌러요.');act(()=>BG.power(P));});
  on('#bgPowT',()=>{const i=sel.i;BGsel=null;act(()=>BG.power(P,i));});
  on('#bgGo',bgFight);}
function bgPop(text){const d=document.createElement('div');d.className='bgpop';d.textContent=text;document.body.appendChild(d);setTimeout(()=>d.remove(),1600);}
/* 진화 보상 · 초련 능력: 3마리 중 하나 고르기 */
function bgDiscover(){const P=bgMe();if(!P.pend)return bgRecruit();const pd=P.pend;
  const L=openLayer(`<div class="sheet bgdisc"><h3>${pd.why==='evo'?'🎁 진화 보상':'🔮 하나 골라요'} · ${pd.tier}등급</h3><div class="bgdisc-list">${pd.opts.map((id,j)=>{const m=BG.mk(id);return `<button type="button" class="bgdc" data-d="${j}">${bgTok(m,'d',j,{name:1,div:1})}<div class="bgdc-t">${bgInfoHTML(m)}</div></button>`;}).join('')}</div></div>`,'lock');
  fixImgs();L.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const t0=P.triples;BG.pickDiscover(P,+b.dataset.d);closeLayer();save();SND.sparkle&&SND.sparkle();if(P.triples>t0)bgPop('✨ 진화!');bgRecruit('골랐어요! 손에서 낼 수 있어요.');});}
/* 다른 트레이너 진 보기 */
function bgPeek(i){const g=BG.G,Q=g.players[i],t=bgTrOf(Q.tr);
  openLayer(`<div class="sheet bgpeek"><div class="bgpeek-h"><img src="${bgTrImg(Q.tr)}" alt=""><div><b>${Q.name}${i===0?' (나)':''}</b><small>❤️ ${Q.hp}${Q.armor?` 🛡️${Q.armor}`:''} · 상점 ${'⭐'.repeat(Q.tier)}${Q.dead?` · ${Q.place}등 탈락`:''}</small></div></div>
    <p class="bgpeek-p">${t.text}</p><div class="bgrow">${Q.board.map((m,j)=>bgTok(m,'p',j)).join('')||'<p class="bgempty">진이 비었어요</p>'}</div>
    ${i!==0&&g.players[0].opp.length?`<p class="bghint">지난 상대: ${g.players[0].lastOpp>=0?g.players[g.players[0].lastOpp].name:'유령'}</p>`:''}
    <div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);fixImgs();}

/* ---------- 전투 보기 ---------- */
function bgAsk(text,yes){const L=openLayer(`<div class="sheet"><p>${text}</p><div class="btns"><button type="button" class="btn" data-close>아니요</button><button type="button" class="btn go" id="bgYes">네</button></div></div>`);L.querySelector('#bgYes').onclick=()=>{closeLayer();yes();};}
function bgFight(){if(BGbusy)return;const P=bgMe();if(P.pend)return bgDiscover();
  if(P.hand.some(m=>m.id!=='reward')&&P.board.length<BG.RULES.boardMax)return bgAsk('손에 낼 수 있는 포켓몬이 있어요. 그래도 전투할까요?',bgFightGo);bgFightGo();}
async function bgFightGo(){if(BGbusy)return;const P=bgMe();BGbusy=true;BGsel=null;BGplace=null;const g=BG.G;const hp0=P.hp,ar0=P.armor;
  const res=BG.endRecruit();save();const mine=res.find(r=>r.a===0||r.b===0);
  const flip=mine.b===0,oi=flip?mine.a:mine.b,opp=oi>=0?g.players[oi]:null;
  await bgPlay(mine,flip,opp);
  const won=mine.win===-1?0:mine.win===(flip?1:0)?1:-1,lost=hp0+ar0-P.hp-P.armor;
  const box=$('#bgFres');if(!box)return;
  box.innerHTML=`<b class="${won>0?'win':won<0?'lose':''}">${won>0?`이겼어요! ${opp?opp.name:'유령'}에게 ${mine.dmg} 피해`:won<0?`졌어요… 체력 -${lost}`:'비겼어요'}</b>
    ${g.over?'':`<small>남은 트레이너 ${BG.alive().length}명</small>`}<button type="button" class="bgbig" id="bgNext">${g.over?'결과 보기':'다음 라운드 ▶'}</button>`;
  box.hidden=false;(won>0?SND.win:won<0?SND.lose:SND.turn)();
  box.querySelector('#bgNext').onclick=()=>{BGbusy=false;if(g.over)return bgOver();BG.startRound();save();bgRecruit();};}
async function bgPlay(r,flip,opp){const g=BG.G,P=bgMe();const S=r.steps||[];
  const R=bgShow(`<div class="bg bgfight"><div class="bgtop"><span class="bgr">${g.round}라운드 전투</span><button type="button" class="bgbtn" id="bgSpd">${BGspeed}배속</button><button type="button" class="bgbtn" id="bgSkip">넘기기 ⏭</button></div>
    <div class="bgf-who"><img src="${opp?bgTrImg(opp.tr):'trainers/agatha.png'}" alt=""><b>${opp?opp.name:'유령 '+(r.ghost||'')}</b>${opp?`<span>❤️ ${opp.hp} · ${'⭐'.repeat(opp.tier)}</span>`:''}</div>
    <div class="bgf-row" id="bgF1"></div><div class="bgf-mid" id="bgFmsg"></div><div class="bgf-row" id="bgF0"></div>
    <div class="bgf-who me"><img src="${bgTrImg(P.tr)}" alt=""><b>나 · ${P.name}</b><span>❤️ ${P.hp}</span></div>
    <div class="bgf-res" id="bgFres" hidden></div></div>`,'battle');
  let skip=false;R.querySelector('#bgSkip').onclick=()=>{skip=true;};
  R.querySelector('#bgSpd').onclick=e=>{BGspeed=BGspeed===1?2:BGspeed===2?4:1;e.target.textContent=BGspeed+'배속';};
  const sides=B=>flip?[B[1],B[0]]:B;const T=ms=>bgWait(ms/BGspeed);
  const draw=B=>{const [m,f]=sides(B);R.querySelector('#bgF0').innerHTML=m.map((u,j)=>bgTok(u,'f',j)).join('');R.querySelector('#bgF1').innerHTML=f.map((u,j)=>bgTok(u,'f',j)).join('');fixImgs();};
  const el=u=>R.querySelector(`.bgt[data-u="${u}"]`);const msg=t=>{const m=R.querySelector('#bgFmsg');if(m)m.textContent=t;};
  if(!S.length){msg('');return;}
  draw(S[0].B);const meFirst=(S[0].first===0)!==flip;msg(meFirst?'내 포켓몬이 먼저 공격해요':'상대가 먼저 공격해요');await T(900);
  for(let k=1;k<S.length&&!skip;k++){const st=S[k],prev=S[k-1];if(!R.isConnected)return;
    if(st.k==='soc'){if(JSON.stringify(st.B)!==JSON.stringify(prev.B)){msg('전투 시작 효과!');SND.sparkle&&SND.sparkle();}}
    if(st.k==='atk'){const a=el(st.a),t=el(st.t);if(a&&t&&!REDUCED){const ra=a.getBoundingClientRect(),rt=t.getBoundingClientRect();
        await a.animate([{transform:'none'},{transform:`translate(${(rt.left-ra.left)*.75}px,${(rt.top-ra.top)*.75}px) scale(1.08)`},{transform:'none'}],{duration:420/BGspeed,easing:'ease-in-out'}).finished.catch(()=>{});}
      SND.hit&&SND.hit(Math.min(8,(prev.B.flat().find(u=>u.u===st.a)||{a:1}).a));msg('');}
    // 피해 숫자 · 쓰러짐
    const before=new Map(prev.B.flat().map(u=>[String(u.u),u])),after=new Map(st.B.flat().map(u=>[String(u.u),u]));
    before.forEach((u,id)=>{const e=el(id);if(!e)return;const n=after.get(id);const r2=e.getBoundingClientRect();
      if(!n){e.classList.add('faint');}else if(n.h<u.h)floatText(r2.left+r2.width/2,r2.top+10,'-'+(u.h-n.h),'dmg',0,16);});
    await T(180);draw(st.B);
    after.forEach((u,id)=>{const o=before.get(id),e=el(id);if(!e)return;if(!o)e.classList.add('born');else if(u.a>o.a||u.h>o.h)e.classList.add('buff');else if(u.h<o.h)e.classList.add('hurt');});
    await T(st.k==='atk'?420:700);}
  draw(S[S.length-1].B);msg('');}

/* ---------- 결과 ---------- */
function bgOver(){const g=BG.use(BGS().game);if(!g.players.every(P=>P.place))BG.finishAi();const P=bgMe(),S=BGS();
  if(!g.recorded){g.recorded=1;const st=S.stats;st.games++;if(P.place===1)st.first++;if(P.place<=4)st.top4++;st.best=st.best?Math.min(st.best,P.place):P.place;
    (S.hist||(S.hist=[])).unshift({place:P.place,tr:P.tr,round:g.round,ts:Date.now(),board:P.board.map(m=>[m.id,BG.dexOf(m)])});S.hist.length=Math.min(S.hist.length,20);}
  const rows=g.players.slice().sort((a,b)=>a.place-b.place).map(Q=>`<div class="bgo-row${Q.i===0?' me':''}"><b>${Q.place}</b><img src="${bgTrImg(Q.tr)}" alt=""><span>${Q.name}${Q.i===0?' (나)':''}</span></div>`).join('');
  const R=bgShow(`<div class="bg bgover"><div class="bgtop"><b>🏟️ 결과</b></div>
    <div class="bgo-big ${P.place===1?'gold':P.place<=4?'top':''}"><span>${P.place===1?'🏆':P.place<=4?'🎖️':'🥲'}</span><b>${P.place}등</b><small>${P.place===1?'끝까지 살아남았어요!':P.place<=4?'4등 안에 들었어요!':'다음엔 더 잘할 수 있어요'}</small></div>
    <div class="bgo-list">${rows}</div><div class="bgh-btns"><button type="button" class="bgbig" id="bgAgain">한 판 더</button><button type="button" class="bgbig sub" id="bgX">나가기</button></div></div>`);
  S.game=null;save();if(P.place<=4)typeof confetti==='function'&&confetti(P.place===1?80:30);(P.place<=4?SND.win:SND.lose)();
  R.querySelector('#bgAgain').onclick=bgNew;R.querySelector('#bgX').onclick=bgHome;}
