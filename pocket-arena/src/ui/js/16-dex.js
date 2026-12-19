/* ============================================================
   도감: 컨셉별로 묶어 보고, 내 덱 · 컨셉 · 타입 · 희귀도 · 종류 · 보유 · 검색으로 거른다
   ============================================================ */
const DEX={deck:null,concept:null,type:null,rarity:null,kind:'all',own:'all',sort:'dex',q:'',gen:null,cost:null,openSecs:null};
const KIND_FILTERS=[['all','전체'],['core','⭐핵심'],['pokemon','포켓몬'],['move','기술'],['item','아이템'],['supporter','서포터'],['tool','도구'],['stadium','경기장']];
const KIND_ORDER=['pokemon','move','item','supporter','tool','stadium'];
const dexNo=c=>c.kind==='pokemon'?'No.'+String(c.dex).padStart(3,'0'):KIND_NAME[c.kind]+(PA.genOf(c)===2?' · 성도':'');
function dexSort(a,b){
  if(DEX.sort==='cost')return a.cost-b.cost||a.name.localeCompare(b.name);
  if(DEX.sort==='rarity')return RORDER.indexOf(b.r)-RORDER.indexOf(a.r)||a.cost-b.cost;
  const ka=KIND_ORDER.indexOf(a.kind),kb=KIND_ORDER.indexOf(b.kind);
  if(ka!==kb)return ka-kb;
  if(a.kind==='pokemon')return a.dex-b.dex||(a.core?1:0)-(b.core?1:0);
  return a.cost-b.cost||a.name.localeCompare(b.name);
}
function dexFiltered(){
  const deck=DEX.deck!=null?SAVE.decks[DEX.deck]:null,inDeck={};
  if(deck)deck.list.forEach(id=>inDeck[id]=(inDeck[id]||0)+1);
  const q=DEX.q.trim();
  return COLLECTIBLE.filter(c=>
    (!deck||inDeck[c.id])&&
    (!DEX.concept||PA.cardConcept(c)===DEX.concept)&&
    (!DEX.type||c.type===DEX.type)&&
    (!DEX.rarity||c.r===DEX.rarity)&&
    (DEX.kind==='all'||(DEX.kind==='core'?c.core:c.kind===DEX.kind))&&
    (DEX.own==='all'||(DEX.own==='fin'?((SAVE.fins||{})[c.id]||[]).length>0:DEX.own==='craft'?(!owned(c.id)&&!c.story&&SAVE.dust>=CRAFT[c.r]):DEX.own==='have'?owned(c.id):!owned(c.id)))&&
    (!DEX.gen||PA.genOf(c)===DEX.gen)&&
    (!DEX.cost||costOk(c,DEX.cost))&&
    cardMatch(c,q)
  ).sort(dexSort).map(c=>({c,deckN:inDeck[c.id]||0}));
}
function dexCard({c,deckN}){
  const n=owned(c.id);
  return `<button type="button" class="dexitem" data-card="${c.id}" aria-label="${c.name}">${cardFace(c,{count:DEX.deck!=null?deckN:(n||null),cls:n?'':'unowned'})}<span class="dexno">${dexNo(c)}${DEX.deck!=null?' · 덱 '+deckN+'장':''}</span></button>`;
}
/* 가루 공방: 쌓인 가루를 쓰는 곳을 눈에 띄게 (기록상 가루 1,265가 안 쓰이고 있었음) */
const DUST_PACK=200;
const craftableNow=()=>COLLECTIBLE.filter(c=>!owned(c.id)&&!c.story&&SAVE.dust>=CRAFT[c.r]);
function craftPicks(){const d=SAVE.decks[SAVE.active],cc=d?deckConcept(d):null;
  // 추천: 내 덱 컨셉의 없는 카드 중 ⭐핵심 → 희귀도 높은 순, 지금 가루로 만들 수 있는 것
  return craftableNow().filter(c=>!cc||PA.cardConcept(c)===cc).sort((a,b)=>(b.core?1:0)-(a.core?1:0)||CRAFT[b.r]-CRAFT[a.r]).slice(0,6);}
function dustShopHTML(){const n=craftableNow().length;if(SAVE.dust<CRAFT.C&&SAVE.dust<DUST_PACK)return '';
  return `<div class="panel dustshop"><div class="ds-top"><b>✨ 가루 공방</b><span>가루 <b>${SAVE.dust}</b></span></div>
    <p class="hint">${n?`없는 카드 중 <b>${n}</b>장을 지금 바로 만들 수 있어요.`:'지금 가루로 만들 수 있는 새 카드는 없어요.'}</p>
    <div class="ds-btns">${n?'<button type="button" class="chipbtn" id="dsCraft">🔨 만들 수 있는 카드 보기</button><button type="button" class="chipbtn" id="dsPick">⭐ 내 덱에 추천</button>':''}<button type="button" class="chipbtn" id="dsPack" ${SAVE.dust<DUST_PACK?'disabled':''}>🎫 가루 ${DUST_PACK} → 카드팩 1개</button></div></div>`;}
function bindDustShop(V){const q=s=>V.querySelector(s);
  if(q('#dsCraft'))q('#dsCraft').onclick=()=>{DEX.own='craft';showHome();};
  if(q('#dsPick'))q('#dsPick').onclick=()=>{const picks=craftPicks(),d=SAVE.decks[SAVE.active];
    const L=openLayer(`<div class="sheet"><h3>⭐ 내 덱에 추천</h3><p class="muted">${d?`${esc(d.name)}의 컨셉에서 `:''}아직 없는 카드 중 지금 만들 수 있는 것 (핵심 카드 먼저)</p>
      ${picks.length?`<div class="dslist">${picks.map(c=>`<button type="button" class="lv" data-cid="${c.id}"><img class="spr" src="${c.dex?spr(c.dex):''}" alt="" style="width:40px;height:40px;${c.dex?'':'display:none'}"><span class="li"><strong>${c.core?'⭐ ':''}${c.name}</strong><small>${RARITY[c.r].n} · 가루 ${CRAFT[c.r]}</small></span></button>`).join('')}</div>`:'<p>추천할 카드가 없어요. "만들 수 있는 카드 보기"에서 골라 보세요.</p>'}
      <div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);
    L.querySelectorAll('[data-cid]').forEach(b=>b.onclick=()=>{closeLayer();collectionDetail(b.dataset.cid,()=>showHome());});};
  if(q('#dsPack'))q('#dsPack').onclick=()=>{if(SAVE.dust<DUST_PACK)return;SAVE.dust-=DUST_PACK;SAVE.tickets=(SAVE.tickets||0)+1;save();toast(`🎫 카드팩 1개를 얻었어요 (가루 -${DUST_PACK})`,'gain');showHome();};}
function viewCards(){
  const V=$('#view');
  const have=COLLECTIBLE.filter(c=>owned(c.id)).length,cores=COLLECTIBLE.filter(c=>c.core),coreHave=cores.filter(c=>owned(c.id)).length;
  const prog=id=>{const all=COLLECTIBLE.filter(c=>PA.cardConcept(c)===id);return [all.filter(c=>owned(c.id)).length,all.length];};
  const active=[];
  if(DEX.deck!=null&&SAVE.decks[DEX.deck])active.push(['deck',`🗂 ${esc(SAVE.decks[DEX.deck].name)}`]);
  if(DEX.concept)active.push(['concept',(c=>`${c.icon} ${c.name}`)(CONCEPTS.find(x=>x.id===DEX.concept))]);
  if(DEX.type)active.push(['type',`${DEX.type} 타입`]);
  if(DEX.rarity)active.push(['rarity',`${RARITY[DEX.rarity].m} ${RARITY[DEX.rarity].n}`]);
  if(DEX.kind!=='all')active.push(['kind',KIND_FILTERS.find(k=>k[0]===DEX.kind)[1]]);
  if(DEX.own!=='all')active.push(['own',DEX.own==='fin'?'✨포일 있는 카드':DEX.own==='craft'?'✨지금 만들 수 있는 카드':DEX.own==='have'?'가진 카드':'없는 카드']);
  if(DEX.gen)active.push(['gen',`${PA.REGIONS[DEX.gen]} ${DEX.gen}세대`]);
  if(DEX.cost)active.push(['cost',`코스트 ${COST_OPTS.find(o=>o[0]===DEX.cost)[1]}`]);
  V.innerHTML=`
    <div class="panel dexhead"><div style="display:flex;justify-content:space-between;align-items:baseline"><h2 class="sec" style="margin:0">카드 도감</h2><span class="hint">⭐핵심 ${coreHave}/${cores.length}${Object.keys(SAVE.fins||{}).length?` · <button type="button" class="finlink" id="dFin">✨포일 ${Object.keys(SAVE.fins).length}종 ›</button>`:''}</span></div>
      <div class="dexbig">${have}<small>/${COLLECTIBLE.length}종</small></div><div class="prog"><i style="width:${have/COLLECTIBLE.length*100}%"></i></div>
      <div class="genrow">${[1,2].map(g=>{const all=COLLECTIBLE.filter(c=>PA.genOf(c)===g),h=all.filter(c=>owned(c.id)).length;return `<button type="button" class="genbtn${DEX.gen===g?' on':''}" data-gen="${g}">${g===1?'🗾':'🆕'} ${PA.REGIONS[g]} ${h}/${all.length}</button>`;}).join('')}</div></div>
    ${dustShopHTML()}
    <div><h2 class="sec">컨셉별 도감</h2><div class="concepts">${CONCEPTS.map(c=>{const [h,t]=prog(c.id);
      return `<button type="button" class="cbtn${DEX.concept===c.id?' on':''}" data-cc="${c.id}" style="--c:${conceptColor(c.id)}"><span class="ci">${c.icon}</span>${c.name}<small>${h}/${t}</small><span class="cbar"><i style="width:${h/t*100}%"></i></span></button>`;}).join('')}</div>
      ${DEX.concept?(c=>`<div class="cdesc" style="margin-top:8px"><b>${c.icon} ${c.types.join('·')} — ${c.name}</b><br>${c.desc}<br><span class="hint">하스스톤으로 치면: ${c.like}</span></div>`)(CONCEPTS.find(c=>c.id===DEX.concept)):''}</div>
    <div class="dexbar"><input id="dexQ" type="search" placeholder="이름·능력 찾기" value="${esc(DEX.q)}" aria-label="카드 검색" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"><button type="button" class="chipbtn${active.length?' on':''}" id="dexF">필터${active.length?' '+active.length:''}</button></div>
    ${costChips(DEX.cost,'data-dcost')}
    <div class="chips">${SAVE.decks.length?`<button type="button" class="chipbtn${DEX.deck!=null?' on':''}" id="dexDeck">🗂 덱별 보기${DEX.deck!=null?': '+esc(SAVE.decks[DEX.deck]?.name||''):''}</button>`:''}${KIND_FILTERS.slice(0,3).map(([k,n])=>`<button type="button" class="chipbtn${DEX.kind===k?' on':''}" data-k="${k}">${n}</button>`).join('')}</div>
    ${active.length?`<div class="chips">${active.map(([k,t])=>`<button type="button" class="achip" data-clear="${k}">${t} ✕</button>`).join('')}<button type="button" class="achip all" data-clear="all">모두 지우기</button></div>`:''}
    <div id="dexList"></div>`;
  renderDexList();bindDustShop(V);
  {const df=V.querySelector('#dFin');if(df)df.onclick=()=>{DEX.own='fin';showHome();};}
  V.querySelector('#dexQ').oninput=e=>{DEX.q=e.target.value;renderDexList();};
  V.querySelector('#dexF').onclick=dexFilterSheet;
  V.querySelectorAll('[data-dcost]').forEach(b=>b.onclick=()=>{const v=b.dataset.dcost||null;DEX.cost=DEX.cost===v?null:v;const st=$('#view').scrollTop;showHome();$('#view').scrollTop=st;});
  V.querySelectorAll('[data-gen]').forEach(b=>b.onclick=()=>{const g=+b.dataset.gen;DEX.gen=DEX.gen===g?null:g;showHome();});
  const dd=V.querySelector('#dexDeck');if(dd)dd.onclick=()=>{
    const L=openLayer(`<div class="sheet"><h3>덱별 보기</h3><p class="muted">고른 덱에 들어 있는 카드만 보여 줘요.</p><div style="display:flex;flex-direction:column;gap:8px">
      ${SAVE.decks.map((d,i)=>{const l=deckLead(d);return `<button type="button" class="lv" data-dk="${i}" style="${DEX.deck===i?'box-shadow:inset 0 0 0 2px var(--gold)':''}">${l?`<img class="spr" src="${spr(l.dex)}" alt="" style="width:44px;height:44px">`:''}<span class="li"><strong>${esc(d.name)}</strong><br>${d.list.length}장</span></button>`;}).join('')}
      <button type="button" class="lv" data-dk="-1"><span class="li"><strong>모든 카드 보기</strong></span></button></div>
      <div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);
    L.querySelectorAll('[data-dk]').forEach(b=>b.onclick=()=>{const i=+b.dataset.dk;DEX.deck=i<0?null:i;closeLayer();showHome();});
  };
  V.querySelectorAll('[data-cc]').forEach(b=>b.onclick=()=>{DEX.concept=DEX.concept===b.dataset.cc?null:b.dataset.cc;const st=$('#view').scrollTop;showHome();$('#view').scrollTop=st;});
  V.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{DEX.kind=b.dataset.k;showHome();});
  V.querySelectorAll('[data-clear]').forEach(b=>b.onclick=()=>{const k=b.dataset.clear;
    if(k==='all'){Object.assign(DEX,{deck:null,concept:null,type:null,rarity:null,kind:'all',own:'all',q:'',gen:null,cost:null});}
    else DEX[k]=k==='kind'||k==='own'?'all':null;showHome();});
}
/* 결과 목록만 다시 그린다 (검색 칸 포커스 유지) */
function renderDexList(){
  const box=$('#dexList');if(!box)return;
  const list=dexFiltered();
  if(!list.length){box.innerHTML='<p class="hint" style="text-align:center;padding:24px 0">조건에 맞는 카드가 없어요.</p>';return;}
  const grouped=DEX.sort==='dex'&&!DEX.concept&&DEX.deck==null&&!DEX.q.trim();
  if(grouped){
    const secs=CONCEPTS.map(c=>({c,items:list.filter(x=>PA.cardConcept(x.c)===c.id)})).filter(s=>s.items.length);
    if(!DEX.openSecs){DEX.openSecs=new Set();const actD=SAVE.decks[SAVE.active];const actC=actD&&deckConcept(actD);if(actC&&secs.some(s=>s.c.id===actC))DEX.openSecs.add(actC);secs.slice(0,2).forEach(s=>DEX.openSecs.add(s.c.id));}
    const allOpen=secs.every(s=>DEX.openSecs.has(s.c.id));
    const ctl=`<div class="dex-ctl"><button type="button" class="chipbtn" id="dexToggleAll">${allOpen?'전체 접기':'전체 펼치기'}</button><div class="dex-jumps">${secs.map(s=>`<button type="button" data-jump="${s.c.id}">${s.c.icon} ${s.c.name}</button>`).join('')}</div></div>`;
    box.innerHTML=ctl+secs.map(({c,items})=>{const h=items.filter(x=>owned(x.c.id)).length,op=DEX.openSecs.has(c.id)?' open':'';
      return `<details class="dexsec" data-sec="${c.id}" style="--c:${conceptColor(c.id)}"${op}><summary><span>${c.icon} ${c.name}</span><small>${c.types.join('·')} · ${h}/${items.length}</small></summary><div class="cgrid">${items.map(dexCard).join('')}</div></details>`;}).join('');
    box.querySelectorAll('details.dexsec').forEach(el=>el.addEventListener('toggle',()=>{if(el.open)DEX.openSecs.add(el.dataset.sec);else DEX.openSecs.delete(el.dataset.sec);const tg=box.querySelector('#dexToggleAll');if(tg)tg.textContent=secs.every(s=>DEX.openSecs.has(s.c.id))?'전체 접기':'전체 펼치기';}));
    const tg=box.querySelector('#dexToggleAll');if(tg)tg.onclick=()=>{if(secs.every(s=>DEX.openSecs.has(s.c.id)))DEX.openSecs.clear();else secs.forEach(s=>DEX.openSecs.add(s.c.id));renderDexList();};
    box.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{const id=b.dataset.jump;DEX.openSecs.add(id);const el=box.querySelector(`details.dexsec[data-sec="${id}"]`);if(el){el.open=true;el.scrollIntoView({behavior:'smooth',block:'start'});}});
  }else box.innerHTML=`<p class="hint" style="margin:0 4px">${list.length}종${DEX.deck!=null?` · ${list.reduce((s,x)=>s+x.deckN,0)}장`:''}</p><div class="cgrid">${list.map(dexCard).join('')}</div>`;
  box.querySelectorAll('[data-card]').forEach(b=>b.onclick=()=>collectionDetail(b.dataset.card,()=>{renderDexList();}));
}
function dexFilterSheet(){
  const types=Object.keys(TYPE_COLOR).filter(t=>COLLECTIBLE.some(c=>c.type===t));
  const row=(key,opts)=>`<div class="chips">${opts.map(([v,t])=>`<button type="button" class="fchip${DEX[key]===v?' on':''}" data-f="${key}" data-v="${v===null?'':v}">${t}</button>`).join('')}</div>`;
  const L=openLayer(`<div class="sheet"><h3>필터</h3>
    <b class="fl">종류</b>${row('kind',KIND_FILTERS)}
    <b class="fl">세대</b>${row('gen',[[null,'전체'],['1','관동 (1세대)'],['2','성도 (2세대)']])}
    <b class="fl">보유</b>${row('own',[['all','전체'],['have','가진 카드'],['miss','없는 카드'],['fin','✨포일 있는 카드']])}
    <b class="fl">코스트</b>${row('cost',COST_OPTS)}
    <b class="fl">희귀도</b>${row('rarity',[[null,'전체'],...RORDER.split('').map(r=>[r,`${RARITY[r].m} ${RARITY[r].n}`])])}
    <b class="fl">타입</b>${row('type',[[null,'전체'],...types.map(t=>[t,t])])}
    <b class="fl">정렬</b>${row('sort',[['dex','도감 번호'],['cost','코스트'],['rarity','희귀도']])}
    <div class="btns"><button type="button" class="btn" id="fReset">초기화</button><button type="button" class="btn go" data-close>보기</button></div></div>`);
  L.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{const k=b.dataset.f,v=b.dataset.v;DEX[k]=v===''?null:(k==='gen'?+v:v);L.querySelectorAll(`[data-f="${k}"]`).forEach(x=>x.classList.toggle('on',x===b));});
  L.querySelector('#fReset').onclick=()=>{Object.assign(DEX,{type:null,rarity:null,kind:'all',own:'all',sort:'dex',gen:null,cost:null});closeLayer();showHome();};
  L.querySelector('[data-close]').onclick=()=>{closeLayer();showHome();};
  L.querySelector('.veil').addEventListener('click',e=>{if(e.target.classList.contains('veil'))showHome();});
}
function finPicker(id){
  const own=(SAVE.fins||{})[id]||[],cur=shownFin(id);
  if(!own.length)return `<p class="hint">포일 없음 — 카드를 얻거나 만들 때 확률로 나와요: ${FINS.map(f=>`${f.i}${f.n} ${f.p}%`).join(' · ')}${CARDS[id].kind!=='pokemon'?' (움직이는 카드는 포켓몬만)':''}</p>`;
  return `<div class="finpick"><span>보이는 모습</span><button type="button" data-fin="" class="${cur?'':'on'}">기본</button>${FINS.filter(f=>own.includes(f.id)).map(f=>`<button type="button" data-fin="${f.id}" class="${cur===f.id?'on':''}">${f.i} ${f.n}</button>`).join('')}</div>`;
}
/* 만들기: 기본(확률로 포일) 또는 포일을 골라서. 포일은 값이 배로 든다. 다 가진 카드는 모습만 입힘(카드 값만큼 싸게) */
const CRAFT_FIN={holo:3,anim:4,rainbow:6,gold:10};
function craftOpts(c,n,mx){if(c.story)return [];const base=CRAFT[c.r],have=(SAVE.fins||{})[c.id]||[];
  const o=[{f:'',i:'🃏',n:'기본',cost:base,note:'포일은 확률(2%)',ok:n<mx&&SAVE.dust>=base}];
  for(const F of FINS){if(F.id==='anim'&&c.kind!=='pokemon')continue;const cost=base*(CRAFT_FIN[F.id]-(n<mx?0:1)),got=have.includes(F.id);
    o.push({f:F.id,i:F.i,n:F.n,cost,note:got?'이미 가짐':'',ok:!got&&SAVE.dust>=cost&&(n>0||n<mx)});}
  return o;}
function collectionDetail(id,after){
  const c=CARDS[id],n=owned(id),mx=maxCopies(id),cost=CRAFT[c.r],gain=DUST[c.r];
  const refresh=()=>{if(after)after();else{const st=$('#view').scrollTop;showHome();$('#view').scrollTop=st;}};
  const L=openLayer(`<div class="sheet">${infoBlock(c)}
    <p class="muted">가진 수 ${n}/${mx}장 · ✨가루 ${SAVE.dust}</p>
    ${finPicker(id)}
    ${c.story?'<p class="muted">📖 모험 전용 카드예요. 모험 이야기를 클리어하면 받고, 일반 덱에는 넣을 수 없어요. 대신 모험 보스전에서 내 덱에 자동으로 함께 들어가 싸워요.</p>':`<b class="fl" style="display:block;margin:10px 0 6px">만들기 <small class="muted">${n<mx?'카드 1장 + 고른 모습':'이미 다 가져서 모습만 입혀요'}</small></b>`}
    <div class="craftpick">${craftOpts(c,n,mx).map(o=>`<button type="button" data-cf="${o.f}" ${o.ok?'':'disabled'}><span>${o.i} ${o.n}</span><b>✨${o.cost}</b>${o.note?`<small>${o.note}</small>`:''}</button>`).join('')}</div>
    ${n>0&&!c.story?`<b class="fl" style="display:block;margin:10px 0 6px">🪙 코인으로 반짝이 입히기 <small class="muted">가진 코인 ${SAVE.coins}</small></b>
    <div class="craftpick">${FINS.filter(F=>!(F.id==='anim'&&c.kind!=='pokemon')).map(F=>{const got=((SAVE.fins||{})[id]||[]).includes(F.id),cost=FIN_COIN[F.id];return `<button type="button" data-cc="${F.id}" ${!got&&SAVE.coins>=cost?'':'disabled'}><span>${F.i} ${F.n}</span><b>🪙${cost}</b>${got?'<small>이미 가짐</small>':''}</button>`;}).join('')}</div>`:''}
    <div class="btns"><button type="button" class="btn" id="cDis" ${n>0?'':'disabled'}>갈기 (✨+${gain})</button></div>
    <div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);
  L.querySelectorAll('[data-cf]').forEach(b=>b.onclick=()=>{const o=craftOpts(c,n,mx).find(x=>x.f===b.dataset.cf);if(!o||!o.ok)return;
    SAVE.dust-=o.cost;if(n<mx)SAVE.collection[id]=n+1;missionEvent('craft',1);const f=o.f?o.f:rollFin(c);if(f){addFin(id,f);if(o.f){SAVE.finShow=SAVE.finShow||{};SAVE.finShow[id]=f;}}save();refresh();collectionDetail(id,after);
    if(f)setTimeout(()=>finBurst(document.querySelector('#layer .dtop .cf'),f),350);
    const cf=document.querySelector('#layer .dtop .cf');if(cf){const r=cf.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;cf.classList.add('crafted');ring(x,y,RCOLOR[c.r],200);particles(x,y,RCOLOR[c.r],18+rankOf(c)*6,100);particles(x,y,'#fff',8,60);floatText(x,r.top,'✨ 만들었어요!','info rare',0,20);if(rankOf(c)>=3)flash(rankOf(c)===4?'legend':'epic');}});
  L.querySelectorAll('[data-cc]').forEach(b=>b.onclick=()=>{const f=b.dataset.cc,cost=FIN_COIN[f];if(SAVE.coins<cost||n<=0||((SAVE.fins||{})[id]||[]).includes(f))return;
    SAVE.coins-=cost;addFin(id,f);SAVE.finShow=SAVE.finShow||{};SAVE.finShow[id]=f;save();refresh();collectionDetail(id,after);setTimeout(()=>finBurst(document.querySelector('#layer .dtop .cf'),f),300);});
  L.querySelectorAll('[data-fin]').forEach(b=>b.onclick=()=>{SAVE.finShow=SAVE.finShow||{};if(b.dataset.fin)SAVE.finShow[id]=b.dataset.fin;else delete SAVE.finShow[id];save();refresh();collectionDetail(id,after);});
  L.querySelector('#cDis').onclick=()=>{if(n<=0)return;SAVE.collection[id]=n-1;SAVE.dust+=gain;save();refresh();collectionDetail(id,after);};
}

/* 덱 줄 아래: 주요 포켓몬 6마리 + 많이 든 타입 3개 (덱을 열지 않아도 어떤 덱인지 보이게) */
function dkMore(d){const mons=d.list.map(id=>CARDS[id]).filter(c=>c&&c.kind==='pokemon');if(!mons.length)return '';const tc={};mons.forEach(c=>tc[c.type]=(tc[c.type]||0)+1);
  const top=[...new Set(mons.slice().sort((a,b)=>RORDER.indexOf(b.r)-RORDER.indexOf(a.r)||b.cost-a.cost).map(c=>c.dex))].slice(0,6);
  return `<div class="dk-more"><span class="dk-mons">${top.map(x=>`<img src="${spr(x)}" alt="">`).join('')}</span><span class="dk-types">${Object.entries(tc).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([t,n])=>`<i style="--tc:${TYPE_COLOR[t]||'#888'}">${t} ${n}</i>`).join('')}</span></div>`;}
function viewDecks(){
  const V=$('#view');
  V.innerHTML=`<p class="lead">덱은 30장, 같은 카드는 2장까지(전설은 1장) 넣을 수 있어요.</p>
    <div class="decklist">${SAVE.decks.map((d,i)=>{const chk=deckCheck(d.list);const lead=d.list.map(id=>CARDS[id]).filter(c=>c.kind==='pokemon').sort((a,b)=>RORDER.indexOf(b.r)-RORDER.indexOf(a.r)||b.cost-a.cost)[0];
      return `<div class="deckrow${i===SAVE.active?' on':''}">${lead?`<img class="spr" src="${spr(lead.dex)}" alt="">`:'<span style="width:52px;text-align:center;font-size:28px">🗂️</span>'}<div class="di"><b>${esc(d.name)}</b><small class="${chk.ok?'ok':'no'}">${chk.ok?'✓ ':''}${esc(chk.msg)}</small>${i===SAVE.active?'<small> · 대전에 사용 중</small>':''}</div>
        ${i!==SAVE.active?`<button type="button" class="smallbtn2" data-use="${i}">사용</button>`:''}<button type="button" class="smallbtn2" data-edit="${i}">편집</button>${dkMore(d)}</div>`;}).join('')}</div>
    ${SAVE.decks.length<6?'<button type="button" class="wide" id="dNew">＋ 새 덱 만들기</button>':''}`;
  V.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>{SAVE.active=+b.dataset.use;save();showHome();});
  V.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openEditor(+b.dataset.edit));
  const nb=V.querySelector('#dNew');if(nb)nb.onclick=()=>{SAVE.decks.push({name:`새 덱 ${SAVE.decks.length+1}`,list:[]});save();openEditor(SAVE.decks.length-1);};
}

