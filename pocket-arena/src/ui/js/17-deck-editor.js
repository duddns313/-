/* ---------- 덱 편집 ---------- */
let ED=null;
/* ============================================================
   덱 편집: 위 요약(장수 · 마나 곡선 vs 컨셉 추천 · 컨셉 비율) + [카드 추가 | 덱 목록] 두 탭
   ============================================================ */
function openEditor(i){
  ED={i,name:SAVE.decks[i].name,list:[...SAVE.decks[i].list],tab:'add',kind:'all',concept:null,q:'',cost:null};
  $('#home').hidden=true;$('#editor').hidden=false;renderEditor();
}
function deckIssues(list){
  const cnt={},out=[];list.forEach(id=>cnt[id]=(cnt[id]||0)+1);
  for(const id in cnt){const c=CARDS[id];
    if(c.from&&!cnt[c.from])out.push(`${c.name}: 진화 전 ${J.i(CARDS[c.from].name)} 덱에 없어요`);
    if(cnt[id]>owned(id))out.push(`${c.name}: 가진 카드보다 많이 넣었어요`);}
  const pk=list.filter(id=>CARDS[id].kind==='pokemon'&&!CARDS[id].from).length;
  if(list.length>=20&&pk<8)out.push(`기본 포켓몬이 ${pk}장뿐이에요. 10장 이상을 추천해요`);
  if(list.filter(id=>CARDS[id].kind==='supporter').length>5)out.push('서포터가 많아요. 한 턴에 1장만 쓸 수 있어요');
  return out;
}
function edPoolHTML(){
  const list=ED.list,cnt={};list.forEach(id=>cnt[id]=(cnt[id]||0)+1);
  const pool=COLLECTIBLE.filter(c=>owned(c.id)&&!c.story).filter(c=>(ED.kind==='all'||(ED.kind==='core'?c.core:ED.kind==='trainer'?c.kind!=='pokemon':c.kind===ED.kind))&&(!ED.concept||PA.cardConcept(c)===ED.concept)&&costOk(c,ED.cost)&&(!ED.q||textHas(c.name,ED.q)))
    .sort((a,b)=>PA.effCost(a)-PA.effCost(b)||a.name.localeCompare(b.name));
  return pool.map(c=>{const used=cnt[c.id]||0,left=Math.min(owned(c.id),maxCopies(c.id))-used;
    return `<button type="button" class="dexitem" data-add="${c.id}" aria-label="${c.name} 추가">${cardFace(c,{count:left,cls:left>0&&list.length<30?'':'cant'})}<span class="dexno">${used?`덱에 ${used}장`:'&nbsp;'}</span></button>`;}).join('')||'<p class="hint">조건에 맞는 카드가 없어요.</p>';
}
function renderEditor(){
  const E=$('#editor'),list=ED.list,cnt={};list.forEach(id=>cnt[id]=(cnt[id]||0)+1);
  const dc=deckConcept({list}),cc=CONCEPTS.find(c=>c.id===dc),color=conceptColor(dc);
  const curve=[0,0,0,0,0,0,0,0];list.forEach(id=>curve[Math.min(7,PA.effCost(CARDS[id]))]++);
  const rec=PA.CURVES[dc]||PA.CURVES.neutral,mx=Math.max(1,...curve,...rec);
  const byC={};list.forEach(id=>{const k=PA.cardConcept(CARDS[id]);byC[k]=(byC[k]||0)+1;});
  const issues=deckIssues(list);
  const scrollTop=E.querySelector('.eb')?E.querySelector('.eb').scrollTop:0;
  const pct=Math.min(100,list.length/30*100);
  // 카드 추가 탭
  const addTab=`<div class="echips">${[['all','전체'],...CONCEPTS.map(c=>[c.id,c.icon+' '+c.name])].map(([k,n])=>`<button type="button" class="chipbtn${(ED.concept||'all')===k?' on':''}" data-ec="${k}">${n}</button>`).join('')}</div>
    <div class="dexbar"><input id="eQ" type="search" placeholder="이름 찾기" value="${esc(ED.q)}" aria-label="카드 찾기" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"><div class="seg mini">${[['all','전체'],['pokemon','포켓몬'],['trainer','그 외'],['core','⭐']].map(([k,n])=>`<button type="button" data-ek="${k}" class="${ED.kind===k?'on':''}">${n}</button>`).join('')}</div></div>
    ${costChips(ED.cost||null,'data-ecost')}
    <p class="hint" style="text-align:center;margin:2px 0 6px">카드를 <b>한 번 누르면 1장 추가</b> · 꾹 누르면 자세히</p>
    <div class="cgrid" id="ePool">${edPoolHTML()}</div>`;
  // 덱 목록 탭 (하스스톤처럼 한 줄씩)
  const ids=Object.keys(cnt).sort((a,b)=>PA.effCost(CARDS[a])-PA.effCost(CARDS[b])||CARDS[a].name.localeCompare(CARDS[b].name));
  const rowsOf=f=>ids.filter(id=>f(CARDS[id])).map(id=>{const c=CARDS[id],bad=(c.from&&!cnt[c.from])||cnt[id]>owned(id);
    return `<button type="button" class="drow${bad?' bad':''}" data-rm="${id}" style="--rc:var(--r-${c.r});--tc:${c.kind==='pokemon'?TYPE_COLOR[c.type]:KIND_COLOR[c.kind]}">
      <span class="dcost">${c.cost}</span><span class="dname">${c.core?'⭐ ':''}${c.name}${c.from?`<small>← ${CARDS[c.from].name}</small>`:''}</span>
      <span class="dart">${c.kind==='pokemon'?`<img class="spr" src="${spr(c.dex)}" alt="">`:c.art.startsWith('tr:')?`<img class="spr" src="trainers/${c.art.slice(3)}.png" alt="" style="width:40px;height:40px">`:/^[a-z-]+$/.test(c.art)?`<img class="spr" src="${itm(c.art)}" alt="" style="width:26px;height:26px;margin:7px">`:`<span>${c.art}</span>`}</span>
      <span class="dn">${cnt[id]>1?'×'+cnt[id]:''}</span></button>`;}).join('');
  const pkN=list.filter(id=>CARDS[id].kind==='pokemon').length;
  const listTab=list.length?`${issues.length?`<div class="issues">${issues.map(t=>`<div>⚠️ ${t}</div>`).join('')}</div>`:''}
    <h4 class="dgroup">포켓몬 ${pkN}장</h4><div class="dlist">${rowsOf(c=>c.kind==='pokemon')}</div>
    <h4 class="dgroup">트레이너 · 기술 ${list.length-pkN}장</h4><div class="dlist">${rowsOf(c=>c.kind!=='pokemon')}</div>
    <p class="hint" style="text-align:center">줄을 누르면 1장 빼요 · 꾹 누르면 자세히</p>`
    :`<div class="empty-deck"><p>아직 빈 덱이에요.</p><p class="hint">"카드 추가" 탭에서 카드를 누르거나, 아래 <b>자동 채우기</b>로 컨셉에 맞게 짜 보세요.</p></div>`;
  E.innerHTML=`<div class="eh">
      <div class="er"><button type="button" class="iconbtn" id="eBack" aria-label="저장하고 나가기">←</button><input id="eName" maxlength="14" value="${esc(ED.name)}" aria-label="덱 이름"><button type="button" class="iconbtn" id="eMore" aria-label="더 보기">⋯</button></div>
      <div class="esum" style="--c:${color}">
        <div class="ecount"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="#0f2620" stroke-width="5"/><circle cx="20" cy="20" r="16" fill="none" stroke="${list.length===30?'#58d37a':color}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${pct*1.005} 200" transform="rotate(-90 20 20)"/></svg><b>${list.length}</b><small>/30</small></div>
        <div class="ecurve" aria-label="마나 곡선">${curve.map((n,k)=>`<div><span class="cn">${n||''}</span><span class="bar"><i class="rec" style="height:${rec[k]/mx*100}%"></i><i class="val${n>rec[k]+1?' over':''}" style="height:${n/mx*100}%"></i></span><span class="ck">${k===7?'7+':k}</span></div>`).join('')}</div>
      </div>
      <div class="emeta"><span>${cc.icon} ${cc.name} 덱</span><span class="cbarw">${Object.entries(byC).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<i style="flex:${n};background:${conceptColor(k)}" title="${CONCEPTS.find(x=>x.id===k).name} ${n}"></i>`).join('')}</span><span class="hint">흐린 막대 = 추천 곡선</span></div>
      <div class="seg"><button type="button" data-tab="add" class="${ED.tab==='add'?'on':''}">＋ 카드 추가</button><button type="button" data-tab="list" class="${ED.tab==='list'?'on':''}">🗂 덱 목록 ${list.length}${issues.length?` <span class="warn">⚠${issues.length}</span>`:''}</button></div>
      <div class="hint" id="eHint" aria-live="polite"></div>
    </div>
    <div class="eb">${ED.tab==='add'?addTab:listTab}</div>
    <div class="ef"><button type="button" class="wide red" id="eAuto">✨ 컨셉 골라 자동 채우기</button></div>`;
  E.querySelector('.eb').scrollTop=scrollTop;
  E.querySelector('#eName').oninput=e=>{ED.name=e.target.value;};
  E.querySelector('#eBack').onclick=closeEditor;
  E.querySelectorAll('.seg [data-tab]').forEach(b=>b.onclick=()=>{ED.tab=b.dataset.tab;E.querySelector('.eb').scrollTop=0;renderEditor();});
  E.querySelectorAll('[data-ec]').forEach(b=>b.onclick=()=>{ED.concept=b.dataset.ec==='all'?null:b.dataset.ec;E.querySelector('.eb').scrollTop=0;renderEditor();});
  E.querySelectorAll('[data-ek]').forEach(b=>b.onclick=()=>{ED.kind=b.dataset.ek;renderEditor();});
  const q=E.querySelector('#eQ');if(q)q.oninput=e=>{ED.q=e.target.value;E.querySelector('#ePool').innerHTML=edPoolHTML();bindPool();};
  E.querySelectorAll('[data-ecost]').forEach(b=>b.onclick=()=>{const v=b.dataset.ecost||null;ED.cost=ED.cost===v?null:v;renderEditor();});
  const longPress=(b,id,onTap)=>{let t=null;
    b.onpointerdown=()=>{t=setTimeout(()=>{t='long';collectionDetail(id,renderEditor);},500);};
    b.onpointerup=b.onpointerleave=b.onpointercancel=()=>{if(t&&t!=='long'){clearTimeout(t);t=null;}};
    b.oncontextmenu=e=>e.preventDefault();
    b.onclick=()=>{if(t==='long'){t=null;return;}onTap();};};
  const bindPool=()=>E.querySelectorAll('[data-add]').forEach(b=>{const id=b.dataset.add;longPress(b,id,()=>{
    const used=ED.list.filter(x=>x===id).length;
    if(ED.list.length>=30)return flashHint('덱이 이미 30장이에요. "덱 목록"에서 빼고 넣어 주세요.');
    if(used>=maxCopies(id))return flashHint(CARDS[id].r==='L'?'전설 카드는 1장만 넣을 수 있어요.':'같은 카드는 2장까지예요.');
    if(used>=owned(id))return flashHint('가진 카드를 모두 넣었어요.');
    ED.list.push(id);
    flyToCount(b,CARDS[id]);renderEditor();flashHint(`＋ ${CARDS[id].name}`,true);});});
  bindPool();
  E.querySelectorAll('[data-rm]').forEach(b=>{const id=b.dataset.rm;longPress(b,id,()=>{const k=ED.list.indexOf(id);if(k>=0)ED.list.splice(k,1);renderEditor();flashHint(`－ ${CARDS[id].name}`,true);});});
  E.querySelector('#eAuto').onclick=()=>{
    const cnt=id=>Math.min(owned(id),maxCopies(id));
    const rows=CONCEPTS.map(c=>{const n=COLLECTIBLE.filter(x=>PA.cardConcept(x)===c.id).reduce((s,x)=>s+cnt(x.id),0);const core=COLLECTIBLE.filter(x=>x.core&&PA.cardConcept(x)===c.id&&owned(x.id)).length;
      return {c,n,core};}).filter(r=>r.c.id!=='neutral').sort((a,b)=>b.n-a.n);
    const L=openLayer(`<div class="sheet"><h3>어떤 컨셉으로 짤까요?</h3><p class="muted">고른 컨셉의 카드와 중립 카드로, 컨셉에 맞는 마나 곡선을 따라 30장을 새로 짜요. 가진 카드가 많은 컨셉일수록 잘 짜여요.</p>
      <div class="concepts">${rows.map(r=>`<button type="button" class="cbtn" data-ac="${r.c.id}" style="background:#efe6cd;border-color:#d9cfb4;color:var(--ink);--c:${conceptColor(r.c.id)}"><span class="ci">${r.c.icon}</span>${r.c.name}<small style="color:var(--muted)">카드 ${r.n}장${r.core?` · ⭐${r.core}`:''}</small></button>`).join('')}</div>
      <div class="btns"><button type="button" class="btn" data-close>취소</button></div></div>`);
    L.querySelectorAll('[data-ac]').forEach(b=>b.onclick=()=>{const c=CONCEPTS.find(x=>x.id===b.dataset.ac);ED.list=PA.buildDeck(c.id,id=>CARDS[id].story?0:owned(id));if(/^새 덱/.test(ED.name))ED.name=`${c.icon} ${c.name} 덱`;ED.tab='list';closeLayer();renderEditor();flashHint(`${c.icon} ${c.name} 덱을 짰어요`,true);});
  };
  E.querySelector('#eMore').onclick=()=>{
    const L=openLayer(`<div class="sheet"><h3>${esc(ED.name)}</h3><div class="btns" style="flex-direction:column">
      <button type="button" class="btn" id="mClear">덱 비우기</button><button type="button" class="btn" id="mDel">덱 삭제</button><button type="button" class="btn" data-close>닫기</button></div></div>`);
    L.querySelector('#mClear').onclick=()=>{ED.list=[];closeLayer();renderEditor();};
    L.querySelector('#mDel').onclick=()=>{
      if(SAVE.decks.length<=1){closeLayer();return flashHint('덱은 하나 이상 있어야 해요.');}
      const L2=openLayer(`<div class="sheet"><p>"${esc(ED.name)}" 덱을 지울까요? 카드는 사라지지 않아요.</p><div class="btns"><button type="button" class="btn" data-close>취소</button><button type="button" class="btn go" id="yes">지우기</button></div></div>`);
      L2.querySelector('#yes').onclick=()=>{SAVE.decks.splice(ED.i,1);SAVE.active=Math.max(0,Math.min(SAVE.active,SAVE.decks.length-1));save();ED=null;closeLayer();showHome('decks');};
    };
  };
}
/* 카드를 넣으면 작은 카드가 장수 표시로 날아간다 */
function flyToCount(from,c){
  if(REDUCED)return;
  const a=from.getBoundingClientRect(),t=document.querySelector('#editor .ecount');if(!t)return;const b=t.getBoundingClientRect();
  const g=document.createElement('div');g.className='flycard';g.style.left=a.left+'px';g.style.top=a.top+'px';g.innerHTML=cardFace(c,{w:60});
  $('#fx').append(g);
  g.animate([{transform:'scale(1)',opacity:1},{transform:`translate(${b.left-a.left}px,${b.top-a.top}px) scale(.25)`,opacity:.3}],{duration:380,easing:'cubic-bezier(.5,0,.6,1)'}).finished.then(()=>g.remove(),()=>g.remove());
}
function flashHint(m,ok){const h=$('#eHint');if(!h)return;h.textContent=m;h.style.color=ok?'#8ff0a6':'#ffb4a8';clearTimeout(flashHint.t);flashHint.t=setTimeout(()=>{if(h.isConnected)h.textContent='';},2200);}
function closeEditor(){if(!ED)return;SAVE.decks[ED.i]={name:ED.name.trim()||`덱 ${ED.i+1}`,list:ED.list};save();ED=null;showHome('decks');}

