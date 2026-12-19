/* ---------- 드래프트 아레나 ----------
   카드 3장 중 1장씩 골라 30장 덱(가진 카드와 상관없음) → 7승 또는 3패까지 관장과 대전 → 승리 수만큼 보상.
   규칙(등급 확률·진화 묶음·AI 드래프트·보상 표)은 engine.js 의 PA.ARENA. 저장: SAVE.arena */
const ARA=PA.ARENA;
const AR=()=>{const S=SAVE.arena||(SAVE.arena={});S.stats=S.stats||{runs:0,best:0,perfect:0,wins:0};S.hist=S.hist||[];return S;};
let arSel=null;
function arShow(html){UI.openMode('ar');const R=$('#rogue');$('#home').hidden=true;$('#game').hidden=true;$('#editor').hidden=true;R.hidden=false;R.innerHTML=html;R.scrollTop=0;fixImgs();SND.music('route');return R;}
function arExit(){arSel=null;const R=$('#rogue');R.hidden=true;R.innerHTML='';showHome('battle');}
const arTop=(t,o={})=>UI.top({title:t,chips:o.chips,head:o.head,menu:[{ic:'📊',t:'기록판',fn:()=>arRecBoard()},{ic:'📜',t:'전투 기록',fn:()=>arLogSheet()},UI.sndItem()]});
const arGym=id=>PA.GYMS.find(g=>g.id===id)||PA.GYMS[0];
const arByR=list=>[...new Set(list)].sort((a,b)=>PA.RORDER.indexOf(CARDS[b].r)-PA.RORDER.indexOf(CARDS[a].r)||CARDS[a].cost-CARDS[b].cost);
const arLead=list=>arByR(list).filter(id=>CARDS[id].kind==='pokemon').slice(0,3);
function arBind(R,back){UI.bindTop(R,back||arExit);}
function arRoute(){const r=AR().run;if(!r)return arHome();if(r.phase==='draft')return arDraft();if(r.phase==='play')return arLobby();return arEnd();}

/* ---------- 홈 ---------- */
function arHome(){const S=AR(),r=S.run,st=S.stats;
  const hist=S.hist.slice(0,6).map(h=>`<div class="bgh-row ar-hrow"><b class="ar-w${h.w>=7?' top':''}">${h.w}승</b><span>${h.w}승 ${h.l}패${h.kept&&h.kept.length?` · 가져감 ${h.kept.map(id=>CARDS[id].name).join(', ')}`:''}</span><span class="bgh-mons">${arLead(h.deck||[]).map(id=>`<img src="${spr(CARDS[id].dex)}" alt="">`).join('')}</span></div>`).join('');
  const sub=r?(r.phase==='draft'?`덱 만들기 ${r.draft.list.length}/30`:r.phase==='play'?`${r.wins}승 ${r.losses}패`:'보상 받기'):'';
  const R=arShow(`<div class="bg ar">${arTop('🎟️ 드래프트 아레나')}
    <div class="bgh-hero ar-hero"><h2>뽑은 카드로 7승!</h2><p>카드 3장 중 1장씩 골라 <b>30장 덱</b>을 만들어요. 가진 카드가 없어도 돼요.<br><b>7번 이기거나 3번 지면</b> 끝. 많이 이길수록 보상이 커요.</p></div>
    <div class="bgh-btns">${r?`<button type="button" class="bgbig" id="arCont">이어하기 · ${sub}</button>`:`<button type="button" class="bgbig" id="arNew">시작하기 · 🪙${ARA.FEE}</button>`}
      <div class="ar-two three"><button type="button" class="bgbig sub" id="arRew">🎁 보상 표</button><button type="button" class="bgbig sub" id="arRec">📊 기록판</button><button type="button" class="bgbig sub" id="arRules">규칙</button></div></div>
    <div class="bgh-stats"><span>판 <b>${st.runs}</b></span><span>최고 <b>${st.runs?st.best+'승':'-'}</b></span><span>7승 <b>${st.perfect}</b></span><span>총 승 <b>${st.wins}</b></span></div>
    ${hist?`<h3 class="bgh-t">최근 기록</h3><div class="bgh-list">${hist}</div>`:''}</div>`);
  arBind(R);R.querySelector('#arRew').onclick=arRewardSheet;R.querySelector('#arRec').onclick=arRecBoard;R.querySelector('#arRules').onclick=arRules;
  const c=R.querySelector('#arCont');if(c)c.onclick=arRoute;
  const n=R.querySelector('#arNew');if(n)n.onclick=arStart;}
function arStart(){const S=AR();if(SAVE.coins<ARA.FEE){toast(`코인이 모자라요 (🪙${ARA.FEE} 필요)`,'warn');return;}
  SAVE.coins-=ARA.FEE;S.run={phase:'draft',draft:ARA.newDraft(),wins:0,losses:0,res:[],foes:[],blogs:[],t:Date.now()};arSel=null;save();arDraft();}
function arRules(){openLayer(`<div class="sheet bgrules"><h3>🎟️ 드래프트 아레나 규칙</h3><ul>
  <li>참가비 🪙${ARA.FEE}. 모든 카드 중에서 3장이 나오면 1장을 골라 덱에 넣어요. 30장이 될 때까지 반복해요.</li>
  <li>한 번에 나오는 3장은 등급이 같아요. 등급 확률: 일반 ${ARA.ODDS.C}% · 고급 ${ARA.ODDS.U}% · 희귀 ${ARA.ODDS.R}% · 영웅 ${ARA.ODDS.E}% · 전설 ${ARA.ODDS.L}%.</li>
  <li>1번째, 10번째, 20번째, 30번째 칸은 희귀 이상이 나와요.</li>
  <li>같은 카드는 2장까지(전설은 1장).</li>
  <li>진화 카드를 고르면 덱에 없는 진화 전 카드가 같이 들어와요. 들어올 자리가 모자란 진화 카드는 나오지 않아요.</li>
  <li>덱이 완성되면 관장과 대전해요. 관장도 같은 방법으로 덱을 뽑아요. 이길수록 상대가 강해져요.</li>
  <li>7번 이기거나 3번 지면 끝. 3승부터 덱의 카드를 1장 가져갈 수 있어요(7승은 2장).</li>
  <li>중간에 그만두면 그때까지 이긴 만큼 보상을 받아요.</li></ul><div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);}
function arRewardSheet(){const R=ARA.REWARD,cur=AR().run&&AR().run.phase!=='draft'?AR().run.wins:-1;
  openLayer(`<div class="sheet"><h3>🎁 보상 표</h3><div class="ar-rtab">${R.coin.map((c,w)=>`<div class="${w===cur?'on':''}"><b>${w}승</b><span>🪙${c}</span><span>${R.pack[w]?`🎫×${R.pack[w]}`:''}</span><span>${R.keep[w]?`🃏×${R.keep[w]}`:''}</span></div>`).join('')}</div>
    <p class="hint">🎫 카드팩 · 🃏 이번 덱에서 카드 가져가기</p><div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);}

/* ---------- 드래프트 ---------- */
function arDraft(){const r=AR().run,d=r.draft;
  if(d.list.length>=ARA.SIZE)return arFinishDraft();
  if(!d.offer){d.offer=ARA.offer(d);save();}
  const o=d.offer,cnt=ARA.countOf(d.list);if(arSel&&!o.ids.includes(arSel))arSel=null;
  const opts=o.ids.map(id=>{const nd=ARA.needs(id,cnt);return `<button type="button" class="ar-opt${arSel===id?' on':''}" data-pick="${id}">${cardFace(CARDS[id],{fin:null})}${nd.length?`<span class="ar-with">+ ${nd.map(x=>CARDS[x].name).join(' + ')} 같이</span>`:''}${cnt[id]?`<span class="ar-have">덱에 ${cnt[id]}장</span>`:''}</button>`;}).join('');
  const s=arSel&&CARDS[arSel],nd=s?ARA.needs(arSel,cnt):[];
  const R=arShow(`<div class="bg ar">${arTop('덱 만들기')}
    <div class="ar-prog"><div class="ar-bar"><i style="width:${d.list.length/ARA.SIZE*100}%"></i></div><span><b>${d.list.length}</b>/30장</span></div>
    <div class="ar-rar" style="--rc:var(--r-${o.r})">${o.guar?'⭐ 희귀 이상 · ':''}${RARITY[o.r].m} ${RARITY[o.r].n}</div>
    <div class="ar-opts">${opts}</div>
    <div class="ar-desc">${s?`<b>${s.name}</b><p>${cardText(s)||(s.kind==='pokemon'?`공격 ${s.atk} · 체력 ${s.hp}`:'')}</p>${nd.length?`<small>고르면 ${[...nd,arSel].map(x=>CARDS[x].name).join(' + ')} · ${nd.length+1}장이 들어가요</small>`:''}`:'<p class="muted">카드를 눌러 고르세요</p>'}</div>
    <div class="bgh-btns"><button type="button" class="bgbig" id="arTake" ${s?'':'disabled'}>이 카드 고르기</button></div>
    ${arCurve(d.list)}
    <div class="bgh-btns"><button type="button" class="bgbig sub" id="arDeck">지금 덱 보기 (${d.list.length}장)</button></div></div>`);
  arBind(R);
  R.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{arSel=b.dataset.pick;SND.card&&SND.card();arDraft();});
  R.querySelector('#arTake').onclick=()=>{if(!arSel)return;ARA.take(d,arSel);arSel=null;save();arDraft();};
  R.querySelector('#arDeck').onclick=()=>arDeckSheet(d.list);}
/* 마나 곡선 + 종류 수 */
function arCurve(list){const n=[0,0,0,0,0,0,0,0];list.forEach(id=>n[Math.min(7,CARDS[id].cost)]++);const mx=Math.max(4,...n);
  const mons=list.filter(id=>CARDS[id].kind==='pokemon').length;
  return `<div class="ar-curve"><div class="ar-cols">${n.map((v,i)=>`<div><i style="height:${v/mx*100}%"></i><em>${v||''}</em><small>${i===7?'7+':i}</small></div>`).join('')}</div><p>포켓몬 ${mons} · 그 밖 ${list.length-mons}</p></div>`;}
function arDeckSheet(list,title='지금 덱'){const cnt=ARA.countOf(list),ids=Object.keys(cnt).sort((a,b)=>CARDS[a].cost-CARDS[b].cost||CARDS[a].name.localeCompare(CARDS[b].name));
  const L=openLayer(`<div class="sheet"><h3>${title} · ${list.length}장</h3>${list.length?`<div class="ar-deck">${ids.map(id=>`<button type="button" data-cd="${id}">${cardFace(CARDS[id],{w:76,fin:null,count:cnt[id]>1?cnt[id]:null})}</button>`).join('')}</div>`:'<p class="muted">아직 비어 있어요</p>'}
    <div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);
  L.querySelectorAll('[data-cd]').forEach(b=>b.onclick=()=>{const c=CARDS[b.dataset.cd];toastBox(`<b>${c.name}</b><br>${cardText(c)||(c.kind==='pokemon'?`공격 ${c.atk} · 체력 ${c.hp}`:'')}`);});}
function arFinishDraft(){const r=AR().run;r.deck=[...r.draft.list];r.phase='play';arNextFoe(r);save();arLobby();}
function arNextFoe(r){const used=new Set(r.foes),pool=PA.GYMS.filter(g=>!used.has(g.id));const g=(pool.length?pool:PA.GYMS)[Math.floor(Math.random()*(pool.length||PA.GYMS.length))];
  r.next={g:g.id,list:ARA.aiDraft(g.concept),smart:ARA.AI_SMART(r.wins)};}

/* ---------- 대전 대기실 ---------- */
function arLobby(){const r=AR().run,g=arGym(r.next.g),cc=PA.CONCEPTS.find(c=>c.id===g.concept)||{icon:'',name:''};
  const dots=Array.from({length:ARA.MAX_WIN},(_,i)=>`<i class="${i<r.wins?'on':''}"></i>`).join(''),hearts=Array.from({length:ARA.MAX_LOSS},(_,i)=>i<ARA.MAX_LOSS-r.losses?'❤️':'🖤').join('');
  const res=r.res.map(x=>`<span class="${x.w?'w':'l'}">${arGym(x.g).name} ${x.w?'승':'패'}</span>`).join('');
  const RW=ARA.REWARD,w=r.wins;
  const R=arShow(`<div class="bg ar">${arTop('🎟️ 드래프트 아레나')}
    <div class="ar-rec"><div class="ar-dots">${dots}</div><div class="ar-hearts">${hearts}</div><b>${r.wins}승 ${r.losses}패</b></div>
    <div class="ar-foe" style="--c:${conceptColor(g.concept)}"><small>${r.res.length+1}번째 상대</small>${leaderImg(g,'ar-lead')}<h2>${g.name}</h2><p>${g.title||roleName(g)} · ${cc.icon} ${cc.name}</p></div>
    <div class="bgh-btns"><button type="button" class="bgbig" id="arGo">대전 시작</button>
      <div class="ar-two"><button type="button" class="bgbig sub" id="arDeck">내 덱 보기</button><button type="button" class="bgbig sub" id="arRew">🎁 보상 표</button></div></div>
    ${res?`<div class="ar-res">${res}</div>`:''}
    <p class="ar-now">지금 그만두면: 🪙${RW.coin[w]}${RW.pack[w]?` · 🎫×${RW.pack[w]}`:''}${RW.keep[w]?` · 🃏×${RW.keep[w]}`:''}</p>
    <div class="bgh-btns"><button type="button" class="bgbtn ar-quit" id="arQuit">그만두고 보상 받기</button></div></div>`);
  arBind(R);R.querySelector('#arGo').onclick=arBattle;R.querySelector('#arDeck').onclick=()=>arDeckSheet(r.deck,'내 덱');R.querySelector('#arRew').onclick=arRewardSheet;
  R.querySelector('#arQuit').onclick=()=>{const L=openLayer(`<div class="sheet"><p>여기서 끝내고 ${r.wins}승 보상을 받을까요?</p><div class="btns"><button type="button" class="btn" data-close>아니요</button><button type="button" class="btn go" id="arQy">끝내기</button></div></div>`);
    L.querySelector('#arQy').onclick=()=>{closeLayer();r.phase='end';save();arEnd();};};}
function arBattle(){const r=AR().run,g=arGym(r.next.g);
  {const h=$('#advHud');if(h)h.hidden=true;}
  const R=$('#rogue');R.hidden=true;R.innerHTML='';closeLayer();$('#home').hidden=true;$('#editor').hidden=true;$('#game').hidden=false;
  const first=newGame(r.deck,{...g,list:r.next.list,smart:r.next.smart},{meSmart:2,aiBonus:{}});
  G=PA.G;G.deckName='아레나 덱';G.level=2;G.gymRef=g;G.myList=[...r.deck];G.arena=true;
  setField(g);SND.bgm(g.role==='champ'?'rival':'gym');PA.aiMulligan('ai');render();
  showMulligan(first,()=>{if(first==='me'){banner('내 턴!');act(()=>startTurn('me'));}else{render();aiTurn();}});}
/* showResult 가 G.arena 일 때 부른다 */
function arResult(){const S=AR(),r=S.run,win=G.over==='win',g=G.gymRef;
  if(!G.rewarded){G.rewarded=true;SND.stopBgm();win?SND.win():SND.lose();
    if(r&&r.phase==='play'){win?r.wins++:r.losses++;r.res.push({g:g.id,w:win?1:0,turn:G.turnNo||0,sur:G.surrendered?1:0});r.foes.push(g.id);
      r.blogs.push({t:`${r.res.length}번째 · ${g.name} · ${win?'승리':'패배'}`,l:G.log.slice(-300).map(x=>({text:x.text,who:x.who||''}))});if(r.blogs.length>3)r.blogs.shift();
      if(r.wins>=ARA.MAX_WIN||r.losses>=ARA.MAX_LOSS)r.phase='end';else arNextFoe(r);}
    recordBattle(win);G.arDone=missionBattle({win,level:2,played:G.me.played,stats:G.me.stats});save();}
  const LD=LEADER[g.id],line=`${g.name}: "${LD?(win?LD[3]:LD[4]):(win?'좋은 승부였어!':'다시 도전해 봐!')}"`,end=r&&r.phase==='end';
  const L=UI.resultSheet({big:win?'승리!':G.surrendered?'포기':'패배…',layer:'result center lock',btnsStyle:'width:100%',
    body:`<div class="rlead">${leaderImg(g,'rl')}</div><p class="rline">${line}</p>
    <div class="reward"><span>${r?`${r.wins}승 ${r.losses}패`:''}</span>${(G.arDone||[]).map(t=>`<span>📋 미션 완료: ${t}</span>`).join('')}</div>`,
    btns:`<button type="button" class="btn" id="arRl">📜 기록</button><button type="button" class="btn go" id="arRn">${end?'결과 보기 ›':'다음 ›'}</button>`});
  L.querySelector('#arRl').onclick=()=>arLogSheet();
  L.querySelector('#arRn').onclick=()=>{closeLayer();arRoute();};}

/* ---------- 끝: 보상 ---------- */
function arEnd(){const S=AR(),r=S.run;if(!r)return arHome();const w=r.wins,RW=ARA.REWARD;
  if(!r.paid){r.paid=1;SAVE.coins+=RW.coin[w];SAVE.tickets+=RW.pack[w];r.keepLeft=RW.keep[w];r.kept=[];r.got=[];if(typeof missionEvent==='function'){missionEvent('ar',1);missionEvent('arwin',w);if(w>=5)missionEvent('ar5',1);}
    const st=S.stats;r.recog=[st.runs>0&&w>st.best?{k:'best',t:`${w}승`}:null,w>=ARA.MAX_WIN&&!st.perfect?{k:'first',t:`${w}승`}:null].filter(Boolean); /* (G3) */
    st.runs++;st.best=Math.max(st.best,w);st.wins+=w;if(w>=ARA.MAX_WIN)st.perfect++;
    arRecPut(UI.recAdd,deckConcept({list:r.deck||[]}),w);
    const rc={};(r.deck||[]).forEach(id=>{const k=CARDS[id].r;rc[k]=(rc[k]||0)+1;});
    statLog({m:'ar',w,l:r.losses,res:r.res.map(x=>x.g+(x.w?'+':'-')).join(','),picks:r.draft.picks,rar:Object.entries(rc).map(([k,v])=>k+v).join('')});save();}
  const deck=r.deck||[],ids=arByR(deck);
  const keep=r.keepLeft>0?`<h3 class="bgh-t">🃏 덱에서 ${r.keepLeft}장 가져가기</h3><div class="ar-deck ar-keep">${ids.map(id=>`<button type="button" data-keep="${id}" class="${r.kept.includes(id)?'got':''}">${cardFace(CARDS[id],{w:76,fin:null})}</button>`).join('')}</div>`:'';
  const got=(r.got||[]).map(x=>`<span>🃏 ${CARDS[x.id].name}${x.isNew?' NEW':''}${x.dust?` (이미 다 있어서 가루 +${x.dust})`:''}</span>`).join('');
  const R=arShow(`<div class="bg ar">${arTop('🎟️ 결과')}${UI.recBadges(r.recog)}
    <div class="ar-endh"><div class="big">${w}승 ${r.losses}패</div><div class="ar-dots">${Array.from({length:ARA.MAX_WIN},(_,i)=>`<i class="${i<w?'on':''}"></i>`).join('')}</div></div>
    <div class="reward ar-reward"><span>🪙 +${RW.coin[w]}</span>${RW.pack[w]?`<span>🎫 카드팩 ${RW.pack[w]}개</span>`:''}${got}</div>
    ${keep}
    <div class="bgh-btns"><button type="button" class="bgbig" id="arDone">${r.keepLeft>0?'안 가져가고 끝내기':'끝내기'}</button><button type="button" class="bgbig sub" id="arDeck">이번 덱 보기</button></div></div>`);
  arBind(R);
  R.querySelector('#arDeck').onclick=()=>arDeckSheet(deck,'이번 덱');
  R.querySelectorAll('[data-keep]').forEach(b=>b.onclick=()=>{const id=b.dataset.keep,c=CARDS[id];
    const L=openLayer(`<div class="sheet"><div class="ar-kc">${cardFace(c,{w:120})}</div><p>${c.name}을(를) 가져갈까요?${owned(id)>=maxCopies(id)?'<br><small class="muted">이미 다 있어서 가루로 바뀌어요</small>':''}</p><div class="btns"><button type="button" class="btn" data-close>아니요</button><button type="button" class="btn go" id="arKy">가져가기</button></div></div>`);
    L.querySelector('#arKy').onclick=()=>{closeLayer();if(r.keepLeft<=0)return;const g=gainCard(id);r.kept.push(id);r.got.push(g);r.keepLeft--;save();SND.reveal&&SND.reveal(2);arEnd();};});
  R.querySelector('#arDone').onclick=()=>{const go=()=>{arFinish();arHome();};
    if(r.keepLeft>0){const L=openLayer(`<div class="sheet"><p>카드를 가져가지 않고 끝낼까요?</p><div class="btns"><button type="button" class="btn" data-close>아니요</button><button type="button" class="btn go" id="arDy">끝내기</button></div></div>`);L.querySelector('#arDy').onclick=()=>{closeLayer();go();};}else go();};}
function arFinish(){const S=AR(),r=S.run;if(!r)return;
  S.hist.unshift({w:r.wins,l:r.losses,deck:r.deck||[],res:r.res,kept:r.kept||[],t:Date.now(),logs:r.blogs||[]});
  S.hist.length=Math.min(S.hist.length,LIMITS.hist);trimLogs(SAVE);S.run=null;save();}
/* 기록판: 속성(덱 컨셉) × 승수(3/5/7승) */
function arRecPut(fn,concept,w){if(!concept||concept==='neutral')return;[3,5,7].forEach(c=>{if(w>=c){if(fn===UI.recAdd)fn('ar',concept,c,{win:true,v:w,t:`${w}승`});else fn(concept,c,{win:true,v:w,t:`${w}승`});}});}
function arRecBoard(){const S=AR();const rows=PA.CONCEPTS.filter(c=>c.id!=='neutral').map(c=>{const g=PA.GYMS.find(x=>x.concept===c.id);const dex=g&&CARDS[g.ace]?CARDS[g.ace].dex:null;return{id:c.id,name:c.name,img:dex?spr(dex):''};});
  UI.recBoard({m:'ar',title:'아레나 기록판',sub:'주 속성 × 목표 승수 · 별 = 달성',rows,cols:[3,5,7].map(c=>({id:c,t:c+'승'})),
    fill:F=>S.hist.forEach(h=>arRecPut(F.put,deckConcept({list:h.deck||[]}),h.w||0))});}

/* ---------- 📜 기록: 지금 판 최근 3전투, 없으면 지난 판 ---------- */
function arLogSheet(){const S=AR(),src=S.run&&S.run.blogs&&S.run.blogs.length?S.run.blogs:(S.hist[0]&&S.hist[0].logs)||[];
  const tabs=src.slice().reverse();
  return UI.logSheet({h:'📜 대전 기록',cls:'arlog',bodyCls:'loglist',tabs,line:x=>`<div class="${x.who||''}">${esc(x.text)}</div>`,label:(x,i)=>i?`${i+1}전 전`:'최근',title:x=>x.t});}
