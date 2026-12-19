/* ============================================================
   화면: 홈 (대전 · 뽑기 · 카드 · 덱)
   ============================================================ */
let TAB='battle',timerId=null;
/* 카드가 어떤 타입 컨셉에 속하는지 (트레이너 카드는 관장·타입으로) */
const cardConcept=PA.cardConcept;
/* 실제 시각에 따라 낮 · 저녁 · 밤 */
function timeOfDay(){const h=new Date().getHours();return h>=6&&h<17?'day':h>=17&&h<20?'eve':'night';}
function showHome(tab){UI.closeMode();{const rg=$('#rogue');if(rg){rg.hidden=true;rg.innerHTML='';}}
  G=null;if(tab)TAB=tab;
  if(CLOUD.pending){const s=CLOUD.pending;CLOUD.pending=null;adoptSave(s);return;}
  $('#game').hidden=true;$('#editor').hidden=true;$('#home').hidden=false;document.body.classList.remove('battle');SND.stopBgm();SND.music('town');
  document.body.dataset.tab=TAB;applyStyle();document.body.dataset.tod=timeOfDay();
  refreshFree();refreshWonder();ensureDaily();save();
  UI.gainTo($('#cCoin'),SAVE.coins,'coin');$('#cDust').textContent=SAVE.dust;
  document.querySelectorAll('#tabs button').forEach(b=>{b.classList.toggle('on',b.dataset.tab===TAB);const dot=b.querySelector('.dot');if(dot)dot.remove();});
  const dot=tab=>{const s=document.createElement('span');s.className='dot';document.querySelector(`#tabs [data-tab="${tab}"] .ti`).append(s);};
  if(SAVE.freeReady>0||SAVE.tickets>0||SAVE.wonder.energy>0)dot('packs');
  if(missionClaimable())dot('battle');
  clearInterval(timerId);
  const V0=$('#view');UI._rs=true;({battle:viewBattle,packs:viewPacks,cards:viewCards,decks:viewDecks})[TAB]();
  V0.scrollTop=UI.scroll[TAB]||0;UI._rs=false;UI.zoomBack(V0);
}
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b&&!UI._trans)showHome(b.dataset.tab);});
/* (B4) 탭별 스크롤 위치 기억 (메모리만) */
$('#view').addEventListener('scroll',()=>{if(!UI._rs&&!$('#home').hidden)UI.scroll[TAB]=$('#view').scrollTop;},{passive:true});

const conceptColor=id=>TYPE_COLOR[(CONCEPTS.find(c=>c.id===id)||CONCEPTS[0]).types[0]];
const deckLead=d=>d&&d.list.map(id=>CARDS[id]).filter(c=>c.kind==='pokemon').sort((a,b)=>RORDER.indexOf(b.r)-RORDER.indexOf(a.r)||b.cost-a.cost)[0];
const deckConcept=d=>{const m={};(d?d.list:[]).forEach(id=>{const k=PA.cardConcept(CARDS[id]);if(k!=='neutral')m[k]=(m[k]||0)+1;});return Object.entries(m).sort((x,y)=>y[1]-x[1])[0]?.[0]||'neutral';};
/* 관동 지도: 관장 도시를 원작 지도 위치에 놓고, 도전 순서대로 길을 잇는다 */
/* 파이어레드·리프그린 타운맵(원본 192×144)의 도시 점 위치 (%) */
const CITY={brock:['회색',22.7,35.9],misty:['블루',64.4,30.3],surge:['갈색',64.4,63.7],erika:['무지개',51.9,47],koga:['연분홍',56.1,80.3],sabrina:['노랑',64.4,47],blaine:['홍련섬',22.7,91.4],giovanni:['상록',22.7,58.1],league:['석영고원',14.4,30.1],
/* 하트골드·소울실버 포켓기어 지도(pret/pokeheartgold의 pgmap_gra 10·11번을 그려 성도 부분 232×144만 자름)의 도시 위치 */
  falkner:['도라지',48.3,48.6],bugsy:['고동',41.4,86.1],whitney:['금빛',32.8,65.3],morty:['인주',37.5,32.6],chuck:['진청',16.8,65.3],jasmine:['담청',27.6,48.6],pryce:['황토',53.4,36.1],clair:['검은먹',69,33.3],league2:['석영고원',93.5,43.1]};
/* 도전 순서: 관동 관장 8 → 포켓몬 리그(사천왕 4연전 + 챔피언) → 성도 관장 8 */
const KANTO=GYMS.filter(g=>g.region==='kanto'&&g.role==='gym'),JOHTO=GYMS.filter(g=>g.region==='johto'&&g.role==='gym');
const LG=k=>PA.LEAGUES[k||'kanto'];
const LEAGUE_NODE={id:'league',name:'포켓몬 리그',title:'석영고원 · 사천왕 4연전 → 챔피언',region:'kanto',concept:'dragon',ace:'dragonite',league:'kanto'};
const LEAGUE_NODE_J={id:'league2',name:'성도 포켓몬 리그',title:'석영고원 · 성도 사천왕 4연전 → 챔피언 목호',region:'johto',concept:'dark',ace:'dragonite',league:'johto'};
const LNODE={kanto:LEAGUE_NODE,johto:LEAGUE_NODE_J};
const ROUTE=[...KANTO,LEAGUE_NODE,...JOHTO,LEAGUE_NODE_J];
const clOf=g=>SAVE.clears[g.id]||0;
const openNode=g=>{const i=ROUTE.indexOf(g);return i<=0||clOf(ROUTE[i-1])>0;};
const nodeById=id=>ROUTE.find(g=>g.id===id);
function regionMap(region,next){
  const nodes=region==='kanto'?[...KANTO,LEAGUE_NODE]:[...JOHTO,LEAGUE_NODE_J];
  const towns=region==='kanto'?[['태초마을',22.7,74.8],['보라타운',81.1,47]]:[['연두마을',72,75],['무궁시티',54.7,75]];
  return `<div class="kanto ${region}" role="group" aria-label="${region==='kanto'?'관동':'성도'} 지도">
    ${towns.map(([n,x,y])=>`<span class="town" style="left:${x}%;top:${y}%">${n}</span>`).join('')}
    ${nodes.map(g=>{const [nm,x,y]=CITY[g.id],ok=openNode(g),n=clOf(g),cur=next&&next.g===g;
      const pic=!ok?'🔒':g.league?'<span class="trophy">🏆</span>':`<img class="spr" src="${spr(CARDS[g.ace].dex)}" alt="">`;
      return `<button type="button" class="city${ok?'':' locked'}${cur?' now':''}${n?' clear':''}${g.league?' leaguec':''}" data-node="${g.id}" style="left:${x}%;top:${y}%;--c:${conceptColor(g.concept)}" aria-label="${nm} ${g.name}">
        <span class="cn">${pic}</span><b>${nm}</b><span class="cs">${n?'★'.repeat(n):''}</span></button>`;}).join('')}
  </div>`;
}
/* 파트너 포켓몬: 움직이는 그림 */
const partnerImg=c=>`<img class="spr anim" src="${anm(c.dex)}" alt="" style="width:${Math.round((ANIM_SIZE[c.dex]||[96])[0]/96*92)}px">`;
function partnerSheet(){
  const mons=COLLECTIBLE.filter(c=>c.kind==='pokemon'&&owned(c.id)).sort((a,b)=>a.dex-b.dex);
  const L=openLayer(`<div class="sheet"><h3>파트너 포켓몬</h3><p class="muted">트레이너 카드에 함께 다닐 포켓몬을 골라요. (가진 포켓몬 ${mons.length}종)</p>
    <div class="pgrid"><button type="button" data-pt="" class="${SAVE.partner?'':'on'}"><span style="font-size:22px">🗂</span><small>덱 대표</small></button>${mons.map(c=>`<button type="button" data-pt="${c.id}" class="${SAVE.partner===c.id?'on':''}"><img class="spr" src="${spr(c.dex)}" alt="" loading="lazy"><small>${c.name}</small></button>`).join('')}</div>
    <div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);
  L.querySelectorAll('[data-pt]').forEach(b=>b.onclick=()=>{SAVE.partner=b.dataset.pt||null;save();closeLayer();showHome('battle');});
}
/* 모드 타일 2×2: 모험 · 배틀연구소 · 포켓몬 로드 · 오늘의 미션 (큰 배너를 줄여 메인을 정리, v1.5) */
let PRIM='';/* 뽑기 탭: 지금 쓸 수 있는 첫 번째 열기 버튼만 빨강 */
/* (B3) 맨 위 이어하기 카드: 가장 최근 진행 판 하나 (SAVE.lastMode, 없으면 정해진 순서) */
function continueHTML(){const r=RGS(),bs=SAVE.bg||{},pks=SAVE.pk||{},ars=SAVE.arena||{},gds=SAVE.gd||{};
  const C={
    rg:r.run&&{a:'data-rogue',dex:r.run.dex||1,t:'포켓몬 로드',n:[`${r.run.act||1}막 ${r.run.floor}층`,`${UI.ic('hp',14)}${r.run.hp}`]},
    bg:bs.game&&!bs.game.over&&bs.game.phase!=='pick'&&{a:'data-bgm',dex:68,t:'포켓몬 전장',n:[`${bs.game.round}라운드`,`${UI.ic('hp',14)}${bs.game.players[0].hp}`]},
    pk:pks.run&&!pks.run.over&&{a:'data-pkm',dex:52,t:'포커몬',n:[`🏅${Math.min(pks.run.ante,8)}/8`,`${UI.ic('coin',14)}${pks.run.money}`]},
    ar:ars.run&&{a:'data-arena',dex:65,t:'드래프트 아레나',n:ars.run.phase==='draft'?[`덱 ${ars.run.draft.list.length}/30`]:[`${ars.run.wins}승`,`${ars.run.losses}패`]},
    gd:gds.run&&{a:'data-gd',dex:66,t:'포켓몬 지킴이',n:[`${(gds.run.act||0)+1}막`,`⚡${gds.run.energy}`]}};
  const k=(SAVE.lastMode&&C[SAVE.lastMode])?SAVE.lastMode:['rg','bg','pk','ar','gd'].find(x=>C[x]);if(!k)return '';const c=C[k];
  return `<button type="button" class="hcont" ${c.a}><img class="spr" src="${spr(c.dex)}" alt=""><span class="hc-t"><small>▶ 이어하기</small><b>${c.t}</b></span><span class="hc-n">${c.n.map(x=>`<i>${x}</i>`).join('')}</span></button>`;}
function modesHTML(claimedN,D){const ch=curCh(),an=ch.stages.filter(s=>stDone(ch,s)).length,ln=LAB.stages.filter(s=>stDone(LAB,s)&&!stNew(LAB,s)).length,r=RGS();
  const claimable=D.list.some(m=>mDone(m)&&!m.claimed);
  // 모드 칸: 이모지 대신 그 모드를 대표하는 포켓몬 도트 그림, 모험(이야기)은 넓게, 나머지 넷은 2×2
  const S=d=>`<img class="spr" src="${spr(d)}" alt="">`;
  // 칩 최대 2개: ▶ 진행 중 · • 오늘 미션 남음 · ★ 새로 열림
  const chips=o=>[o.live&&'<i class="mc live">▶</i>',o.mis&&'<i class="mc mis">•</i>',o.isNew&&`<i class="mc new">${UI.ic('new',16)}</i>`].filter(Boolean).slice(0,2).join('');
  const tile=(attr,bg,art,title,sub,o={})=>`<button type="button" class="mtile${o.wide?' wide':''}${o.th?' th th-'+o.th:''}" ${attr}${o.th?'':` style="--bg:url(bg/${bg}.png)"`}><span class="mt-art">${art}</span><span class="mt-chips">${chips(o)}</span><span class="mt-txt"><b>${title}</b><small>${sub}</small>${o.unl?`<span class="mt-unl" aria-label="다음 해금 ${o.unl.n}/${o.unl.m}"><i style="width:${Math.round(Math.min(1,o.unl.n/o.unl.m)*100)}%"></i></span>`:''}</span></button>`;
  const mis=c=>D.list.some(m=>MISSIONS[m.k]&&MISSIONS[m.k].c===c&&!m.claimed&&!mDone(m));
  const bs=(SAVE.bg||{}),bgl=bs.game&&!bs.game.over&&bs.game.phase!=='pick';
  const pks=SAVE.pk||{},pkl=pks.run&&!pks.run.over;
  const ars=SAVE.arena||{},arr=ars.run,gds=SAVE.gd||{},gdr=gds.run;
  const advNew=ch.stages.some(s=>stNew(ch,s));
  return `<section class="modes">
    ${tile(`data-adv="${ch.id}"`,ch.bg,S(25),`모험 ${ch.num}장 · ${ch.name}`,`이야기와 퍼즐 · ${an}/${ch.stages.length} 완료${advNew?' · 🆕 새 이야기':''}`,{isNew:advNew})}
    ${tile('data-bgm','johto',S(68),'포켓몬 전장',bgl?`${bs.game.round}라운드 · ❤️${bs.game.players[0].hp}`:bs.stats&&bs.stats.games?`${bs.stats.games}판 · 최고 ${bs.stats.best}등`:'8명 중 마지막까지',{live:bgl,mis:mis('bg'),unl:bs.stats&&typeof bgNextUnl==='function'?bgNextUnl(bs.stats):null,isNew:!(bs.stats&&bs.stats.games),th:'bg'})}
    ${tile('data-pkm','city',S(52),'포커몬',pkl?`배지 ${Math.min(pks.run.ante,8)}/8 · 💰${pks.run.money}`:pks.stats&&pks.stats.runs?`${pks.stats.runs}판 · 클리어 ${pks.stats.wins}번`:'카드로 포커 족보',{live:pkl,mis:mis('pk'),unl:typeof pkNextUnl==='function'&&SAVE.pk?pkNextUnl(1):null,isNew:!(pks.stats&&pks.stats.runs),th:'pk'})}
    ${tile('data-rogue','forest',S(r.run?r.run.dex:1),'포켓몬 로드',r.run?`${r.run.name} · ${r.run.act||1}막 ${r.run.floor}층`:`최고 ${r.stats.best}층`,{live:!!r.run,mis:mis('rogue'),th:'rg'})}
    ${tile('data-arena','route',S(65),'드래프트 아레나',arr?(arr.phase==='draft'?`덱 만들기 ${arr.draft.list.length}/30`:`${arr.wins}승 ${arr.losses}패`):ars.stats&&ars.stats.runs?`${ars.stats.runs}판 · 최고 ${ars.stats.best}승`:'뽑은 카드로 7승',{live:!!arr,mis:mis('ar'),isNew:!(ars.stats&&ars.stats.runs),th:'ar'})}
    ${tile('data-gd','route',S(66),'포켓몬 지킴이',gdr?`${(gdr.act||0)+1}막 · 에너지 ${gdr.energy}`:gds.stats&&gds.stats.runs?`원정 ${gds.stats.runs}번 · 완주 ${gds.stats.wins}`:'마을을 지켜라',{live:!!gdr,mis:mis('gd'),unl:typeof gdNextUnl==='function'&&gds.stats?gdNextUnl(gds.stats):null,isNew:!(gds.stats&&gds.stats.runs),th:'gd'})}
    ${LAB.stages.length?tile('data-adv="lab"','city',S(137),'배틀연구소',`고난도 퍼즐 · ${ln}/${LAB.stages.length}`,{th:'lab'}):''}</section>
    <button type="button" class="mstrip${claimable?' can':''}" data-missions><b>📋 오늘의 미션</b><span class="ms-bar"><i style="width:${claimedN/3*100}%"></i></span><small>${claimedN}/3${D.bonus?' ✓':''}</small>${claimable?'<em>받기!</em>':'<span class="ms-go">›</span>'}</button>`;}
function goMissionCat(c){closeLayer();if(c==='battle'){const nb=$('#hNext');if(nb)nb.click();else showHome('battle');}
  else if(c==='bg'){SAVE.lastMode='bg';bgHome();}else if(c==='rogue'){SAVE.lastMode='rg';rogueHome();}
  else if(c==='pk'){SAVE.lastMode='pk';pkHome();}else if(c==='gd'){SAVE.lastMode='gd';gdHome();}
  else if(c==='ar'){SAVE.lastMode='ar';arHome();}else showHome('packs');}
function missionsSheet(){ensureDaily();const D=SAVE.daily;
  const rows=D.list.map((m,i)=>{const d=MISSIONS[m.k],done=mDone(m);
    return `<div class="mrow mis${done?' done':''}${m.claimed?' claimed':''}"><div class="mi">${d.text(m)}<small>${m.claimed?'받았어요':`보상 ${rewardText(d.reward)}`} · ${m.prog}/${d.goal}</small><div class="mbar"><i style="width:${m.prog/d.goal*100}%"></i></div></div>
      ${done&&!m.claimed?`<button type="button" class="mbtn" data-claim="${i}">받기</button>`:!m.claimed?`<button type="button" class="mbtn go" data-go="${d.c||'battle'}">이동 ›</button>${!D.rerolled?`<button type="button" class="mbtn ghostb" data-reroll="${i}">↻</button>`:''}`:''}</div>`;}).join('');
  const L=openLayer(`<div class="sheet"><h3>📋 오늘의 미션 ${D.list.filter(m=>m.claimed).length}/3</h3><div style="display:flex;flex-direction:column;gap:6px">${rows}</div>
    <p class="hint" style="margin:8px 0 0">${D.bonus?'✓ 보너스 받음':`3개 모두: ${rewardText(DAILY_BONUS)}`}</p><div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);
  L.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>goMissionCat(b.dataset.go));
  L.querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>{const r=claimMission(+b.dataset.claim);if(!r)return;showHome();missionsSheet();toast(`미션 보상: ${rewardText(r.r)}${r.bonus?`<br>보너스 ${rewardText(DAILY_BONUS)}`:''}`,'gain');});
  L.querySelectorAll('[data-reroll]').forEach(b=>b.onclick=()=>{rerollMission(+b.dataset.reroll);showHome();missionsSheet();});}
function viewBattle(){
  const V=$('#view');
  const cl=clOf;
  const total=ROUTE.reduce((s,g)=>s+cl(g),0),badges=[...KANTO,...JOHTO].filter(g=>cl(g)).length;
  const have=COLLECTIBLE.filter(c=>owned(c.id)).length;
  const deck=SAVE.decks[SAVE.active],lead=deckLead(deck),deckOk=deck&&deckCheck(deck.list).ok;
  const partner=(SAVE.partner&&owned(SAVE.partner)&&CARDS[SAVE.partner])||lead;
  // 다음 도전: 아직 안 깬 관장 중 첫 번째, 다 깼으면 별이 가장 적은 관장의 다음 난이도
  let next=null;
  ROUTE.forEach(g=>{if(!next&&openNode(g)&&cl(g)===0)next={g,lv:1};});
  if(!next){const open=ROUTE.filter(g=>openNode(g)&&cl(g)<4).sort((a,b)=>cl(a)-cl(b));if(open[0])next={g:open[0],lv:cl(open[0])+1};}
  const johtoOpen=clOf(LEAGUE_NODE)>0;
  if(!SAVE.mapRegion)SAVE.mapRegion=next&&next.g.region==='johto'?'johto':'kanto';
  if(SAVE.mapRegion==='johto'&&!johtoOpen)SAVE.mapRegion='kanto';
  ensureDaily();
  const D=SAVE.daily,claimedN=D.list.filter(m=>m.claimed).length;
  const hasBattleMis=D.list.some(m=>MISSIONS[m.k]&&MISSIONS[m.k].c==='battle'&&!m.claimed&&!mDone(m));
  const mrows=D.list.map((m,i)=>{const d=MISSIONS[m.k],done=mDone(m);
    return `<div class="mrow mis${done?' done':''}${m.claimed?' claimed':''}"><div class="mi">${d.text(m)}<small>${m.claimed?'받았어요':`보상 ${rewardText(d.reward)}`} · ${m.prog}/${d.goal}</small><div class="mbar"><i style="width:${m.prog/d.goal*100}%"></i></div></div>
      ${done&&!m.claimed?`<button type="button" class="mbtn" data-claim="${i}">받기</button>`:!m.claimed&&!D.rerolled?`<button type="button" class="mbtn ghostb" data-reroll="${i}" aria-label="다른 미션으로 바꾸기">↻ 바꾸기</button>`:''}</div>`;}).join('');
  const nc=next&&CONCEPTS.find(c=>c.id===next.g.concept);
  const tod=timeOfDay(),hi={day:'좋은 아침이에요',eve:'노을이 예쁜 저녁이에요',night:'별이 빛나는 밤이에요'}[tod];
  V.innerHTML=`${continueHTML()}
    <section class="hero" aria-label="관동의 길">
      <div class="bubble">${hi}, 트레이너!</div>
      ${partner||STY().tr?`<div class="walker">${walkerTr()}${partner?partnerImg(partner):''}</div>`:''}
    </section>
    <section class="tcard" aria-label="트레이너 카드">
      <div class="tc-top"><span>TRAINER CARD</span><button type="button" class="tc-style" id="hStyle">🎨 꾸미기</button></div>
      <div class="tc-main">
        <button type="button" class="tc-ava" id="hPartner" aria-label="파트너 포켓몬 바꾸기" style="--c:${conceptColor(partner?PA.cardConcept(partner):deckConcept(deck))}">${partner?partnerImg(partner):''}<span class="tc-pt">파트너</span></button>
        <div class="tc-info"><span class="nm">${esc(typeof styTitleName==='function'?styTitleName():'트레이너')}</span>
          <button type="button" class="tc-deck" id="hDeck">🗂 ${esc(deck?deck.name:'덱 없음')}${deckOk?'':' (미완성)'} ▾</button>
          <div class="tc-stats"><span><i>배지</i>${badges}/${KANTO.length+JOHTO.length}</span><span><i>별</i>${total}/${ROUTE.length*4}</span><span><i>카드</i>${have}/${COLLECTIBLE.length}</span></div></div>
      </div>
      ${johtoOpen&&next&&next.g.region==='johto'?'':`<div class="badgecase">${KANTO.map(g=>`<span class="bslot${cl(g)?' on':''}" style="--c:${conceptColor(g.concept)}" title="${LEADER[g.id][1]}">${CONCEPTS.find(c=>c.id===g.concept).icon}</span>`).join('')}<span class="bslot champ${cl(LEAGUE_NODE)?' on':''}" title="챔피언">🏆</span></div>`}
      ${johtoOpen&&next&&next.g.region==='johto'?`<div class="badgecase johto">${JOHTO.map(g=>`<span class="bslot${cl(g)?' on':''}" style="--c:${conceptColor(g.concept)}" title="${LEADER[g.id][1]}">${CONCEPTS.find(c=>c.id===g.concept).icon}</span>`).join('')}<span class="bslot champ${cl(LEAGUE_NODE_J)?' on':''}" title="성도 챔피언">🏆</span></div>`:''}
    </section>
    ${next?`<section class="next" style="--c:${conceptColor(next.g.concept)}">
      <div class="eb">다음 도전 · ${next.g.title}${hasBattleMis?' <em class="nx-mis">📋 미션</em>':''}</div><h2>${next.g.name}</h2>
      <div class="meta">★${next.lv} ${PA.LEVELS[next.lv-1].n} · ${next.g.league?'🏆 5연전':`${nc.icon} ${nc.name}`}<br>${cl(next.g)<next.lv?(next.g.league?`처음 제패하면 🎫 팩 ${LEAGUE_TIX(next.lv)}개${next.lv>=3?' + 🌟전설 카드':''}`:`처음 깨면 🎫 팩 ${GYM_TIX(next.lv)}개 + 🪙${GYM_COIN(next.lv)}`):''}</div>
      <button type="button" class="go" id="hNext">도전하기 ›</button>
      <img class="spr ace" src="${spr(CARDS[next.g.ace].dex)}" alt="">${leaderImg(next.g,'nlead')}${(SAVE.lossRow||{})[next.g.id]>=2?'<i class="lossmk" title="두 번 연속 졌어요">🔥 설욕</i>':''}
    </section>`:`<section class="next" style="--c:#c88a00"><div class="eb">관동 리그 정복</div><h2>모든 별 획득!</h2><div class="meta">관장 ${GYMS.length}명을 ★4로 모두 이겼어요. 덱을 바꿔 다시 도전해 보세요.</div></section>`}
    ${modesHTML(claimedN,D)}
    <div><div class="mapsec"><h2 class="sec">${SAVE.mapRegion==='johto'?'성도':'관동'} 지도</h2><div class="seg mini regseg"><button type="button" data-reg="kanto" class="${SAVE.mapRegion==='kanto'?'on':''}">🗾 관동</button><button type="button" data-reg="johto" class="${SAVE.mapRegion==='johto'?'on':''}">${johtoOpen?'🆕':'🔒'} 성도</button></div></div>
      <div class="mapwrap">${regionMap(SAVE.mapRegion,next)}<button type="button" class="mapzoom" id="mapZoom" aria-label="지도 크게 보기">🔍 크게</button></div></div>
    <div class="rowbtns"><button type="button" class="rulesbtn" id="hRules">📖 규칙</button></div>`;
  V.querySelector('#hDeck').onclick=()=>{
    const L=openLayer(`<div class="sheet"><h3>대전에 쓸 덱</h3><div class="dkpick">${SAVE.decks.map((d,i)=>{const ok=deckCheck(d.list).ok,l=deckLead(d);
      return `<button type="button" class="lv" data-pick="${i}" ${ok?'':'disabled'} style="${i===SAVE.active?'box-shadow:inset 0 0 0 2px var(--gold)':''}${ok?'':';opacity:.5'}">${l?`<img class="spr" src="${spr(l.dex)}" alt="">`:''}<span class="li"><strong>${esc(d.name)}</strong><small>${ok?(i===SAVE.active?'지금 쓰는 덱 · 30장':'30장 완성'):'미완성 — 덱 탭에서 채워 주세요'}</small></span>${ok?dkMore(d):''}</button>`;}).join('')}</div>
      <div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);
    L.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{if(b.disabled)return;SAVE.active=+b.dataset.pick;save();closeLayer();showHome();});
  };
  const nb=V.querySelector('#hNext');if(nb)nb.onclick=()=>next.g.league?leagueSheet(next.g.league):startBattle(next.g,next.lv);
  V.querySelectorAll('[data-reg]').forEach(b=>b.onclick=()=>{if(b.dataset.reg==='johto'&&!johtoOpen){toast('🏆 포켓몬 리그(사천왕 4연전 → 챔피언)를 ★1 이상으로 제패하면 성도 지방으로 갈 수 있어요.');return;}SAVE.mapRegion=b.dataset.reg;save();const st=$('#view').scrollTop;showHome();$('#view').scrollTop=st;});
  V.querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>{const r=claimMission(+b.dataset.claim);if(!r)return;showHome();toast(`미션 보상: ${rewardText(r.r)}${r.bonus?`<br>오늘 미션을 모두 끝냈어요! 보너스 ${rewardText(DAILY_BONUS)}`:''}`,'gain');});
  V.querySelectorAll('[data-reroll]').forEach(b=>b.onclick=()=>{rerollMission(+b.dataset.reroll);showHome();});
  V.querySelector('#hPartner').onclick=partnerSheet;V.querySelector('#hStyle').onclick=()=>styleShop();
  V.querySelectorAll('[data-adv]').forEach(b=>b.onclick=()=>advSheet(b.dataset.adv));
  V.querySelectorAll('[data-rogue]').forEach(b=>b.onclick=()=>UI.zoomIn(b,'data-rogue',()=>{SAVE.lastMode='rg';rogueHome();}));
  V.querySelectorAll('[data-bgm]').forEach(b=>b.onclick=()=>UI.zoomIn(b,'data-bgm',()=>{SAVE.lastMode='bg';bgHome();}));
  V.querySelectorAll('[data-pkm]').forEach(b=>b.onclick=()=>UI.zoomIn(b,'data-pkm',()=>{SAVE.lastMode='pk';pkHome();}));
  V.querySelectorAll('[data-arena]').forEach(b=>b.onclick=()=>UI.zoomIn(b,'data-arena',()=>{SAVE.lastMode='ar';arHome();}));
  V.querySelectorAll('[data-gd]').forEach(b=>b.onclick=()=>UI.zoomIn(b,'data-gd',()=>{SAVE.lastMode='gd';gdHome();}));
  V.querySelectorAll('[data-missions]').forEach(b=>b.onclick=missionsSheet);
  const gymClick=b=>b.onclick=()=>{const g=nodeById(b.dataset.node);if(!openNode(g)){const prev=ROUTE[ROUTE.indexOf(g)-1];toast(prev.league?'먼저 🏆포켓몬 리그를 제패해야 해요.':`먼저 ${prev.name} 관장을 ★1 이상으로 이겨야 도전할 수 있어요.`);return;}if(g.league)leagueSheet(g.league);else levelSheet(g);};
  V.querySelectorAll('[data-node]').forEach(gymClick);
  V.querySelector('#mapZoom').onclick=()=>{
    const L=openLayer(`<div class="mapbig"><div class="mbar"><b>${SAVE.mapRegion==='johto'?'성도':'관동'} 지도</b><button type="button" class="btn" data-close>닫기</button></div><div class="mscroll">${regionMap(SAVE.mapRegion,next)}</div></div>`);
    L.querySelectorAll('[data-node]').forEach(gymClick);
    const sc=L.querySelector('.mscroll'),cur=L.querySelector('.city.now')||L.querySelector('.city');
    if(cur)requestAnimationFrame(()=>{sc.scrollLeft=cur.offsetLeft-sc.clientWidth/2;});
  };
  V.querySelector('#hRules').onclick=showRules;
}
/* 포켓몬 리그: 사천왕 4명과 챔피언을 연달아 이겨야 제패. 한 번 지면 처음부터 */
function leagueSheet(key='kanto'){
  const L5=LG(key),node=LNODE[key],cl=clOf(node),run=SAVE.run&&(SAVE.run.league||'kanto')===key?SAVE.run:null;
  const row=L5.map((g,k)=>`<div class="lgm${run&&k<run.stage?' beat':''}${run&&k===run.stage?' cur':''}">${leaderImg(g,'lgi')}<b>${g.name}</b><small>${g.role==='champ'?'챔피언':'사천왕'}</small></div>`).join('<i class="lgar">›</i>');
  const rows=PA.LEVELS.map((L,k)=>{const lv=k+1,lock=lv>cl+1,done=lv<=cl;
    return `<button type="button" class="lv${lock?' lock':''}" data-lv="${lv}" ${lock?'disabled':''}><b>★${lv}</b><span class="li"><strong>${L.n}</strong><br>${done?'<span class="done">✓ 제패했어요</span>':`처음 제패하면 🎫 팩 ${LEAGUE_TIX(lv)}개 + 🪙${LEAGUE_COIN(lv)}${LEAGUE_FIN[lv]?` + 🌟전설 ${finOf(LEAGUE_FIN[lv]).i}`:''}`}</span></button>`;}).join('');
  const champ=L5[L5.length-1];
  const Ly=openLayer(`<div class="sheet"><h3>🏆 ${node.name} · 석영고원</h3><p class="muted">사천왕 4명과 챔피언 ${champ.name}까지 <b>5연승</b>해야 해요. 한 번이라도 지면 처음부터예요. ★3·★4를 처음 제패하면 <b>🌟 전설 카드 + 확정 포일</b>(🌈레인보우 · 🥇골드)을 받아요. 덱은 지금 쓰는 덱으로 싸워요.</p>
    <div class="lgrow">${row}</div>
    ${run?`<button type="button" class="wide red" id="lgCont">이어서 도전: ${L5[run.stage].name} (★${run.lv} · ${run.stage}연승 중)</button>`:''}
    <div style="display:flex;flex-direction:column;gap:8px">${rows}</div><div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);
  const c=Ly.querySelector('#lgCont');if(c)c.onclick=()=>startBattle(L5[run.stage],run.lv,{league:key,stage:run.stage});
  Ly.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{if(b.disabled)return;const lv=+b.dataset.lv;SAVE.run={league:key,lv,stage:0};save();startBattle(L5[0],lv,{league:key,stage:0});});
}
function levelSheet(g){
  const cl=SAVE.clears[g.id]||0,c=CONCEPTS.find(x=>x.id===g.concept);
  const rows=PA.LEVELS.map((L,k)=>{const lv=k+1,lock=lv>cl+1,done=lv<=cl;
    return `<button type="button" class="lv${lock?' lock':''}" data-lv="${lv}" ${lock?'disabled':''}><b>★${lv}</b><span class="li"><strong>${L.n}</strong><br>${L.desc}<br>${done?`<span class="done">✓ 깼어요 · 다시 이기면 🪙${WIN_COIN(lv)}</span>`:lock?`★${lv-1}을 먼저 깨야 해요`:`처음 깨면 🎫카드팩 ${GYM_TIX(lv)}개 + 🪙${GYM_COIN(lv)}`}</span></button>`;}).join('');
  const L=openLayer(`<div class="sheet"><div style="display:flex;gap:12px;align-items:center"><img class="spr" src="${spr(CARDS[g.ace].dex)}" alt="" style="width:72px;height:72px"><div><h3>${g.name}</h3><p class="muted">${g.title} · ${c.icon} ${c.name} — ${c.desc}</p></div></div>
    <div style="display:flex;flex-direction:column;gap:8px">${rows}</div><div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);
  L.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{if(b.disabled)return;startBattle(g,+b.dataset.lv);});
}

let PACKMODE='packs';
const MANY_MAX=50,coinN=()=>Math.min(MANY_MAX,Math.floor(SAVE.coins/ECON.pack)); // 한번에 여는 최대 팩 수
function segHTML(){refreshWonder();return `<div class="seg"><button type="button" data-mode="packs" class="${PACKMODE==='packs'?'on':''}">🎁 카드팩</button><button type="button" data-mode="wonder" class="${PACKMODE==='wonder'?'on':''}">🃏 골라 받기 · ${SAVE.wonder.energy}회</button></div>`;}
function bindSeg(V){V.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{PACKMODE=b.dataset.mode;UI.scroll[TAB]=0;showHome();});}
function viewPacks(){
  if(PACKMODE==='wonder')return viewWonder();
  const V=$('#view');
  const pk=packOf(SAVE.pack);
  const left=()=>{const ms=Math.max(0,ECON.freeEvery-(Date.now()-SAVE.freeClock));const h=Math.floor(ms/3600000),m=Math.ceil(ms%3600000/60000);return `${h}시간 ${m}분`;};
  V.innerHTML=`
    <div class="packgroup"><span>지방 팩</span><div class="packsel two">${PACKS.filter(p=>p.region).map(p=>`<button type="button" data-pk="${p.id}" class="${p.id===pk.id?'on':''}" style="background:${p.bg}">${p.isNew?'<i class="pnew">NEW</i>':''}<span class="pk3">${p.dex.map(d=>`<img class="spr" src="${spr(d)}" alt="">`).join('')}</span><b>${p.name}</b><small>${PA.REGIONS[p.region]} ${p.region}세대 · ${COLLECTIBLE.filter(c=>PA.genOf(c)===p.region).length}종</small></button>`).join('')}</div></div>
    <div class="packgroup"><span>타입 팩 · 1·2세대</span><div class="packsel">${PACKS.filter(p=>!p.region).map(p=>`<button type="button" data-pk="${p.id}" class="${p.id===pk.id?'on':''}" style="background:${p.bg}"><span class="pk3">${p.dex.map(d=>`<img class="spr" src="${spr(d)}" alt="">`).join('')}</span><b>${p.name}</b></button>`).join('')}</div></div>
    <div class="pack" id="packArt" style="background:${pk.bg};box-shadow:0 8px 0 ${pk.sh},0 14px 30px #0006"><div class="pm">${pk.dex.map(n=>`<img class="spr" src="${spr(n)}" alt="">`).join('')}</div><div class="pt" style="text-shadow:0 2px 0 ${pk.sh}">${pk.name}</div><div class="ps">${pk.region?`${PA.REGIONS[pk.region]} 지방 · ${pk.region}세대 카드만`:pk.concepts.map(id=>CONCEPTS.find(x=>x.id===id).icon).join(' ')}</div><div class="ps">카드 5장 · 마지막 장은 희귀 이상</div></div>
    <div class="pk-concepts">${pk.region?`<span>${pk.region===2?'🆕 치코리타·브케인·리아코부터 루기아·칠색조까지, 2세대 카드만 나와요':'🗾 피카츄부터 뮤까지, 1세대 카드만 나와요'} (${COLLECTIBLE.filter(c=>PA.genOf(c)===pk.region).length}종)</span>`:pk.concepts.map(id=>(c=>`<span>${c.icon} ${c.name}</span>`)(CONCEPTS.find(x=>x.id===id))).join('')}</div>
    <p class="timer" id="freeTimer">${SAVE.freeReady>0?`무료 팩 ${SAVE.freeReady}개 준비됨`:`다음 무료 팩까지 ${left()}`}</p>
    <div style="display:flex;flex-direction:column;gap:8px">
      ${(()=>{PRIM=SAVE.freeReady>0?'pFree':SAVE.tickets>0?'pTicket':SAVE.coins>=ECON.pack?'pCoin':'';return '';})()}<button type="button" class="wide${PRIM==='pFree'?' red':''}" id="pFree" ${SAVE.freeReady>0?'':'disabled'}>무료로 열기 (${SAVE.freeReady}/${ECON.freeMax})</button>
      <button type="button" class="wide${PRIM==='pTicket'?' red':''}" id="pTicket" ${SAVE.tickets>0?'':'disabled'}>🎫 팩 티켓으로 열기 (${SAVE.tickets}개)</button>
      <button type="button" class="wide${PRIM==='pCoin'?' red':''}" id="pCoin" ${SAVE.coins>=ECON.pack?'':'disabled'}>🪙 ${ECON.pack}코인으로 열기</button>
      <div class="multi"><button type="button" class="wide" id="pTicket10" ${SAVE.tickets>=2?'':'disabled'}>🎫 티켓 모두 · ${Math.max(2,Math.min(MANY_MAX,SAVE.tickets))}팩</button><button type="button" class="wide" id="pCoin10" ${coinN()>=2?'':'disabled'}>🪙 코인 모두 · ${Math.max(2,coinN())}팩</button></div>
    </div>
    <div class="panel"><h2 class="sec">나올 확률 (1~4번째 장)</h2>
      <div class="rates">${[['C','62%'],['U','33%'],['R','3%'],['E','1.5%'],['L','0.3%']].map(([r,p])=>`<div style="--rc:var(--r-${r})">${RARITY[r].m}<br>${RARITY[r].n}<br>${p}</div>`).join('')}</div>
      <details class="hint packinfo" style="margin:8px 0 0;line-height:1.5"><summary>ℹ️ 팩 정보</summary><b style="color:var(--cream);font-weight:normal">카드팩 5종:</b> 관동 팩은 1세대, 성도 팩은 2세대 카드만 나와요. 리자몽 · 거북왕 · 이상해꽃 팩은 1·2세대 카드 중 맡은 컨셉 카드가 75%, 나머지 25%는 아무 컨셉에서나 나와요. ⭐핵심 카드는 희귀·영웅 등급이에요.<br>1~4번째 장: 일반 62% · 고급 33% · 희귀 3% · 영웅 1.5% · 전설 0.3%. 5번째 장: 희귀 85.5% · 영웅 12% · 전설 2.5%. 전설 없이 ${ECON.pity}팩을 열면 다음 팩에 전설 확정 (지금 ${SAVE.pity}/${ECON.pity}).<br>덱에 넣을 수 있는 수(2장, 전설은 1장)를 넘는 카드는 자동으로 ✨가루로 바뀌어요. 가루로 원하는 카드를 만들 수 있어요.</details></div>`;
  const go=kind=>{
    if(kind==='free'){refreshFree();if(SAVE.freeReady<=0)return;if(SAVE.freeReady===ECON.freeMax)SAVE.freeClock=Date.now();SAVE.freeReady--;}
    else if(kind==='ticket'){if(SAVE.tickets<=0)return;SAVE.tickets--;}
    else{if(SAVE.coins<ECON.pack)return;SAVE.coins-=ECON.pack;}
    V.querySelectorAll('.wide').forEach(b=>b.disabled=true);
    $('#packArt').classList.add('shake');
    setTimeout(()=>revealPack(openPack(pk.id),pk.id),REDUCED?0:450);
  };
  const goMany=kind=>{let n;
    if(kind==='ticket'){n=Math.min(MANY_MAX,SAVE.tickets);if(n<2)return;SAVE.tickets-=n;}
    else{n=coinN();if(n<2)return;SAVE.coins-=ECON.pack*n;}
    V.querySelectorAll('.wide').forEach(b=>b.disabled=true);$('#packArt').classList.add('shake');
    const res=[];for(let i=0;i<n;i++)res.push(...openPack(pk.id));
    setTimeout(()=>revealMany(res,pk.id,n),REDUCED?0:450);
  };
  V.insertAdjacentHTML('afterbegin',segHTML());bindSeg(V);
  V.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{SAVE.pack=b.dataset.pk;save();showHome();});
  V.querySelector('#pTicket10').onclick=()=>goMany('ticket');V.querySelector('#pCoin10').onclick=()=>goMany('coin');V.querySelector('#pFree').onclick=()=>go('free');V.querySelector('#pTicket').onclick=()=>go('ticket');V.querySelector('#pCoin').onclick=()=>go('coin');
  timerId=setInterval(()=>{const el=$('#freeTimer');if(!el)return;const before=SAVE.freeReady;refreshFree();if(SAVE.freeReady!==before){save();showHome();return;}if(SAVE.freeReady===0)el.textContent=`다음 무료 팩까지 ${left()}`;},20000);
}
function viewWonder(){
  const V=$('#view'),w=SAVE.wonder;
  const left=()=>{const ms=Math.max(0,WONDER.every-(Date.now()-w.clock));const h=Math.floor(ms/3600000),m=Math.ceil(ms%3600000/60000);return `${h}시간 ${m}분`;};
  V.innerHTML=segHTML()+`
    <p class="lead">다른 트레이너가 연 카드팩 5장을 보고, 뒤집어 섞은 뒤 <b style="color:var(--gold);font-weight:normal">1장을 골라</b> 받아요. 어떤 카드가 걸릴지는 운이에요!</p>
    <p class="timer" id="wTimer">골라 받기 ${w.energy}/${WONDER.max}회 · ${w.energy>=WONDER.max?'가득 찼어요':`다음 1회까지 ${left()}`} · 일일 미션 보너스로도 받아요</p>
    <p class="timer">🔄 목록이 바뀌기까지 ${(ms=>{const m=Math.ceil(ms/60000);return `${Math.floor(m/60)}시간 ${m%60}분`;})(Math.max(0,WONDER.rotate-(Date.now()-(w.rot||Date.now()))))} (6시간마다 새 목록)</p>
    ${w.offers.map((o,i)=>{const pk=packOf(o.pack),best=[...o.cards].sort((a,b)=>RORDER.indexOf(CARDS[b].r)-RORDER.indexOf(CARDS[a].r))[0];
      return `<div class="offer"><div class="oh"><b>${o.who}의 ${pk.name}</b><span>가장 좋은 카드: ${RARITY[CARDS[best].r].m} ${CARDS[best].name}</span></div>
        <div class="oc">${o.cards.map(id=>cardFace(CARDS[id],{w:58,fin:null,cls:owned(id)?'':'unowned'})).join('')}</div>
        <button type="button" class="wide${w.energy?' red':''}" data-wp="${i}" ${w.energy?'':'disabled'}>🃏 골라 받기 (1회)</button></div>`;}).join('')}
    <p class="hint">회색 카드는 아직 없는 카드예요. 이미 2장(전설 1장) 가진 카드가 걸리면 ✨가루로 바뀌어요.</p>`;
  bindSeg(V);
  V.querySelectorAll('[data-wp]').forEach(b=>b.onclick=()=>wonderPick(+b.dataset.wp));
  timerId=setInterval(()=>{const before=w.energy;refreshWonder();if(w.energy!==before){save();showHome();return;}const el=$('#wTimer');if(el&&w.energy<WONDER.max)el.textContent=`골라 받기 ${w.energy}/${WONDER.max}회 · 다음 1회까지 ${left()}`;},20000);
}
/* 골라 받기: 앞면 보여 주기 → 뒤집기 → 섞기 → 1장 고르기 → 나머지 공개 */
function wonderPick(i){
  const w=SAVE.wonder,o=w.offers[i];if(!o||w.energy<1)return;
  w.energy--;w.offers.splice(i,1);save(); // 고르기 전에 써 버려서, 새로 고침으로 다시 뽑을 수 없게
  const order=shuffle([0,1,2,3,4]);
  const L=$('#layer');
  L.innerHTML=`<div class="opening"><div class="wtitle">${o.who}의 ${packOf(o.pack).name}<br><span class="hint">잘 보세요… 곧 뒤집어 섞어요</span></div>
    <div class="row">${o.cards.map((id,k)=>`<div class="flip open" data-s="${k}" style="--sx:${(2-k)*24}px;--sy:${k%2?-14:14}px;--sr:${(k-2)*6}deg"><div class="in"><div class="bk"></div><div class="fr">${cardFace(CARDS[id],{w:100,fin:null})}</div></div></div>`).join('')}</div>
    <div style="height:48px"></div></div>`;
  const row=L.querySelector('.row'),slots=[...L.querySelectorAll('.flip')],title=L.querySelector('.wtitle');
  const T=REDUCED?0:1;
  setTimeout(()=>{slots.forEach(el=>el.classList.remove('open'));},1600*T+50);
  setTimeout(()=>{
    // 뒷면이 보이는 동안 앞면을 섞은 순서로 바꿔 둔다
    slots.forEach((el,k)=>{el.querySelector('.fr').innerHTML=cardFace(CARDS[o.cards[order[k]]],{w:100,fin:null});});
    row.classList.add('shuffling');
  },2200*T+60);
  setTimeout(()=>{
    row.classList.remove('shuffling');
    title.innerHTML='한 장을 골라 주세요!';
    slots.forEach((el,k)=>el.onclick=()=>{
      if(row.dataset.done)return;row.dataset.done=1;
      const id=o.cards[order[k]],r=gainCard(id);missionEvent('wonder',1);save();
      const c=CARDS[id];
      el.insertAdjacentHTML('afterbegin',`<div class="rays" style="--rc:${RCOLOR[c.r]}"></div>`);
      if(r.fin)el.querySelector('.fr').innerHTML=`<span class="tag fintag">${finOf(r.fin).i} ${finOf(r.fin).n}</span>`+cardFace(c,{w:100,fin:r.fin});
      el.classList.add('picked');flipCard(el,c,r.isNew).then(()=>{if(r.fin)finBurst(el,r.fin);});
      title.innerHTML=`${c.core&&r.isNew?'⭐ 핵심 카드! ':''}<b style="color:var(--gold);font-weight:normal">${c.name}</b>${r.isNew?' — 새 카드!':r.dust?` — 중복이라 ✨가루 +${r.dust}${r.coin?` · 🪙 +${r.coin}`:''}`:J.eul(c.name).slice(c.name.length)+' 받았어요'}`;
      setTimeout(()=>{slots.forEach(x=>{if(x!==el){x.classList.add('open','missed');}});
        slots.forEach((x,j)=>{x.onclick=null;holdable(x,()=>peekCard(o.cards[order[j]]),()=>peekCard(o.cards[order[j]]));});
        title.insertAdjacentHTML('beforeend','<br><span class="hint">카드를 누르면 능력을 볼 수 있어요</span>');
        const b=document.createElement('button');b.type='button';b.className='wide red';b.textContent='확인';b.onclick=()=>{closeLayer();showHome('packs');};
        L.querySelector('.opening').append(b);},900*T+100);
    });
  },3200*T+80);
}
