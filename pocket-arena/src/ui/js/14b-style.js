/* ============================================================
   꾸미기 — 코인을 쓰는 곳 (실력과는 상관없어요)
   풍경(홈 배경·전투 배경) · 카드 뒷면 · 파트너와 함께 걷는 트레이너
   ============================================================ */
const STY_PRICE={scene:300,back:400,tr:500};
const FIN_COIN={holo:50,anim:100,rainbow:200,gold:400};
const SCENES=[['route','1번 도로','#2b5547'],['meadow','꽃밭','#45683a'],['forest','상록숲','#24452d'],['river','강가','#4a5d3a'],['beach','바닷가','#3d6f87'],['mountain','산길','#5a4a33'],
  ['desert','사막','#7a5a33'],['city','도시','#3d4250'],['thunderplains','번개 들판','#5a5233'],['earthycave','흙 동굴','#4d3d2d'],['dampcave','축축한 동굴','#2d3d42'],
  ['icecave','얼음 동굴','#2f5a66'],['volcanocave','화산 동굴','#5a2a22'],['deepsea','깊은 바다','#1f3340']];
const BACKS=[['classic','몬스터볼'],['great','슈퍼볼'],['ultra','하이퍼볼'],['master','마스터볼'],['premier','프리미어볼'],['night','별밤'],['rocket','로켓단'],['gold','황금']];
const STY_TRS=[['oak','오박사'],['nurse','간호순'],['blue','그린'],['brock','웅'],['misty','이슬'],['ltsurge','마티스'],['erika','민화'],['koga','독수'],['sabrina','초련'],['blaine','강연'],
  ['giovanni','비주기'],['falkner','비상'],['bugsy','호일'],['whitney','꼭두'],['morty','유빈'],['chuck','사도'],['jasmine','규리'],['pryce','류옹'],['clair','이향'],
  ['lorelei','칸나'],['bruno','시바'],['agatha','국화'],['lance','목호'],['will','일목'],['karen','카렌'],['teamrocket','로켓단']];
const PK_FELTS=[['green','클래식 그린',0],['blue','로얄 블루',300],['crimson','크림슨 레드',300],['night','미드나잇 퍼플',400]];
const STY_TITLES=[['','트레이너',0],['researcher','포켓몬 연구가',250],['strategist','전장 전략가',300],['pokermaster','포커 마스터',350],['champion','관동 챔피언',500]];
const RG_FRAMES=[['','기본 테두리',0],['gold','황금 테두리',400],['neon','네온 테두리',400]];
function STY(){if(!SAVE.style)SAVE.style={own:{},home:'route',field:'',back:'classic',tr:''};const s=SAVE.style;
  if(s.own['back:kanto']){delete s.own['back:kanto'];s.own['back:rocket']=1;} if(s.back==='kanto')s.back='rocket'; // 관동 지도 → 로켓단으로 바뀜
  return s;}
const styOwn=k=>k==='scene:route'||k==='back:classic'||k==='pkfelt:green'||k==='title:'||k==='rgframe:'||!!STY().own[k];
const styTitleName=()=>{const t=STY().title||'';const f=STY_TITLES.find(x=>x[0]===t);return f?f[1]:'트레이너';};
function applyStyle(){const s=STY(),sc=SCENES.find(x=>x[0]===s.home)||SCENES[0],b=document.body;
  b.style.setProperty('--homebg',`url(bg/${sc[0]}.png)`);b.style.setProperty('--hometail',sc[2]);b.dataset.back=s.back||'classic';
  b.dataset.pkfelt=s.pkFelt||'green';b.dataset.rgframe=s.rgFrame||'';}
/* 전투 배경을 직접 고른 경우: [그림, 땅 색, 세로/가로 비율] */
function styField(){const f=STY().field;if(!f)return null;const hit=Object.values(FIELDS).find(x=>x[0]===f);return[f,hit?hit[1]:'#9cb780',f==='beach'?500/700:500/753];}
function walkerTr(){const t=STY().tr;return t?`<img class="wtr" src="${trImg(t)}" alt="">`:'';}
function styleShop(tab){tab=tab||'scene';const s=STY();
  const tabs=[['scene','🏞️ 풍경'],['back','🃏 뒷면'],['tr','🧢 파트너'],['fin','✨ 반짝이'],['mode','🎮 테마']];
  const buy=(k,price)=>{const p=price!=null?price:STY_PRICE[k.split(':')[0]];return `<button type="button" class="sty-buy" data-buy="${k}" data-price="${p}" ${SAVE.coins>=p?'':'disabled'}>🪙 ${p}</button>`;};
  let body='';
  if(tab==='scene')body=`<p class="sty-hint">풍경을 열면 <b>홈 배경</b>과 <b>전투 배경</b> 어디에든 쓸 수 있어요.</p>
    <div class="stygrid">${SCENES.map(([id,n])=>{const k='scene:'+id,own=styOwn(k);return `<div class="styit${own?'':' lock'}"><div class="sty-pv scene" style="background-image:url(bg/${id}.png)">${s.home===id?'<i class="sty-on">🏠</i>':''}${s.field===id?'<i class="sty-on f">⚔️</i>':''}</div><b>${n}</b>
      ${own?`<div class="sty-two"><button type="button" data-home="${id}" class="${s.home===id?'on':''}">🏠 홈</button><button type="button" data-field="${id}" class="${s.field===id?'on':''}">⚔️ 전투</button></div>`:buy(k)}</div>`;}).join('')}</div>
    <button type="button" class="sty-wide${s.field?'':' on'}" data-field="">⚔️ 전투 배경은 체육관마다 다르게 (기본)</button>`;
  if(tab==='back')body=`<p class="sty-hint">카드팩을 열 때와 상대 손패에 보이는 카드 뒷면이에요.</p>
    <div class="stygrid">${BACKS.map(([id,n])=>{const k='back:'+id,own=styOwn(k);return `<div class="styit${own?'':' lock'}"><div class="sty-pv bkpv"><div class="cbk cb-${id}"></div>${s.back===id?'<i class="sty-on">✔</i>':''}</div><b>${n}</b>
      ${own?`<button type="button" class="sty-use${s.back===id?' on':''}" data-back="${id}">${s.back===id?'쓰는 중':'쓰기'}</button>`:buy(k)}</div>`;}).join('')}</div>`;
  if(tab==='tr')body=`<p class="sty-hint">홈 화면에서 파트너 포켓몬과 함께 걸어요.</p>
    <div class="stygrid tr">${STY_TRS.map(([id,n])=>{const k='tr:'+id,own=styOwn(k);return `<div class="styit${own?'':' lock'}"><div class="sty-pv trpv"><img src="${trImg(id)}" alt="">${s.tr===id?'<i class="sty-on">✔</i>':''}</div><b>${n}</b>
      ${own?`<button type="button" class="sty-use${s.tr===id?' on':''}" data-tr="${s.tr===id?'':id}">${s.tr===id?'빼기':'함께 걷기'}</button>`:buy(k)}</div>`;}).join('')}</div>`;
  if(tab==='fin')body=`<p class="sty-hint">가진 카드에 반짝이를 입혀요. <b>카드</b> 화면에서 카드를 누르면 코인으로 입힐 수 있어요.</p>
    <div class="sty-fins">${(()=>{const pid=SAVE.partner&&CARDS[SAVE.partner]?SAVE.partner:'pikachu';return FINS.map(F=>`<div><div class="sty-fc">${cardFace(CARDS[pid],{w:64,fin:F.id})}</div><b>${F.i} ${F.n}</b><small>🪙 ${FIN_COIN[F.id]}</small></div>`).join('');})()}</div>
    <button type="button" class="sty-wide on" id="styCards">🃏 카드 보러 가기</button>`;
  if(tab==='mode')body=`<p class="sty-hint">포커몬 테이블 색, 홈 칭호, 포켓몬 로드 카드 테두리를 바꿀 수 있어요.</p>
    <h4 class="sty-sub">🃏 포커몬 테이블 색</h4>
    <div class="stygrid">${PK_FELTS.map(([id,n,p])=>{const k='pkfelt:'+id,own=styOwn(k),on=(s.pkFelt||'green')===id;return `<div class="styit${own?'':' lock'}"><div class="sty-pv feltpv f-${id}">${on?'<i class="sty-on">✔</i>':''}</div><b>${n}</b>${own?`<button type="button" class="sty-use${on?' on':''}" data-pkfelt="${id}">${on?'쓰는 중':'쓰기'}</button>`:buy(k,p)}</div>`;}).join('')}</div>
    <h4 class="sty-sub">🏷️ 트레이너 칭호</h4>
    <div class="stygrid">${STY_TITLES.map(([id,n,p])=>{const k='title:'+id,own=styOwn(k),on=(s.title||'')===id;return `<div class="styit${own?'':' lock'}"><b>${n}</b>${own?`<button type="button" class="sty-use${on?' on':''}" data-title="${id}">${on?'쓰는 중':'쓰기'}</button>`:buy(k,p)}</div>`;}).join('')}</div>
    <h4 class="sty-sub">🗺️ 포켓몬 로드 카드 테두리</h4>
    <div class="stygrid tr">${RG_FRAMES.map(([id,n,p])=>{const k='rgframe:'+id,own=styOwn(k),on=(s.rgFrame||'')===id;return `<div class="styit${own?'':' lock'}"><div class="sty-pv frpv fr-${id||'base'}">${on?'<i class="sty-on">✔</i>':''}</div><b>${n}</b>${own?`<button type="button" class="sty-use${on?' on':''}" data-rgframe="${id}">${on?'쓰는 중':'쓰기'}</button>`:buy(k,p)}</div>`;}).join('')}</div>`;
  const L=openLayer(`<div class="sheet styshop"><div class="sty-head"><h3>🎨 꾸미기</h3><span class="sty-coin">🪙 ${SAVE.coins}</span></div>
    <div class="sty-tabs">${tabs.map(([id,n])=>`<button type="button" data-tab2="${id}" class="${tab===id?'on':''}">${n}</button>`).join('')}</div>${body}
    <div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);
  const re=()=>{const sc=L.querySelector('.sheet').scrollTop;closeLayer();styleShop(tab);const n=document.querySelector('#layer .sheet');if(n)n.scrollTop=sc;applyStyle();if(TAB==='battle')showHome('battle');};
  L.querySelectorAll('[data-tab2]').forEach(b=>b.onclick=()=>{closeLayer();styleShop(b.dataset.tab2);});
  L.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const k=b.dataset.buy,p=+(b.dataset.price||STY_PRICE[k.split(':')[0]]||0);if(SAVE.coins<p||styOwn(k))return;
    SAVE.coins-=p;s.own[k]=1;const [kind,id]=k.split(':');if(kind==='scene')s.home=id;if(kind==='back')s.back=id;if(kind==='tr')s.tr=id;if(kind==='pkfelt')s.pkFelt=id;if(kind==='title')s.title=id;if(kind==='rgframe')s.rgFrame=id;save();SND.sparkle&&SND.sparkle();
    const r=b.getBoundingClientRect();particles(r.left+r.width/2,r.top,'#ffd54f',18,90);re();});
  L.querySelectorAll('[data-home]').forEach(b=>b.onclick=()=>{s.home=b.dataset.home;save();re();});
  L.querySelectorAll('[data-field]').forEach(b=>b.onclick=()=>{s.field=b.dataset.field;save();re();});
  L.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{s.back=b.dataset.back;save();re();});
  L.querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>{s.tr=b.dataset.tr;save();re();});
  L.querySelectorAll('[data-pkfelt]').forEach(b=>b.onclick=()=>{s.pkFelt=b.dataset.pkfelt;save();re();});
  L.querySelectorAll('[data-title]').forEach(b=>b.onclick=()=>{s.title=b.dataset.title;save();re();});
  L.querySelectorAll('[data-rgframe]').forEach(b=>b.onclick=()=>{s.rgFrame=b.dataset.rgframe;save();re();});
  const gc=L.querySelector('#styCards');if(gc)gc.onclick=()=>{closeLayer();showHome('cards');};}
