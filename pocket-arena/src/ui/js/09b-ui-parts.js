/* ============================================================
   (A5) 공통 부품: 흔들기 · 떠오르는 숫자 · 기록 시트 · 결과 시트
   모드별 함수(shake, rgShake, shakeEl, floatText, pkFloat, gdFloat, *LogSheet, 결과 창)는 이름을 남기고 이것을 부른다.
   "동작 줄이기"(기기 설정·흔들림 끄기) 확인은 UI.calm 한 곳에서만.
   ============================================================ */
UI.reduced=()=>REDUCED;
UI.calm=()=>NOSHAKE();
/* 흔들기: k3 = 세 번째 칸 x 비율, k3y = y 비율, k4 = 네 번째 칸(없으면 4칸) */
UI.shake=(el,p,o={})=>{if(UI.calm()||!el)return;const k3=o.k3??.6,k3y=o.k3y??0;
  const fr=[{transform:'none'},{transform:`translate(${-p}px,${p/2}px)`},{transform:`translate(${p}px,${-p/2}px)`},{transform:`translate(${-p*k3}px,${k3y?-p*k3y+'px':0})`}];
  if(o.k4)fr.push({transform:`translate(${p*o.k4}px,${p*o.k4/2}px)`});fr.push({transform:'none'});
  const opt={duration:o.dur||300};if(o.easing)opt.easing=o.easing;el.animate(fr,opt);};
/* 떠오르는 글자/숫자: parent 안에 붙였다가 life ms 뒤 지움(life 없으면 그대로 둠) */
UI.float=(parent,text,o={})=>{if(!parent)return null;const d=document.createElement(o.tag||'div');d.className=o.cls||'float';d.textContent=text;
  if(o.x!=null){d.style.left=o.x+'px';d.style.top=o.y+'px';}if(o.delay!=null)d.style.animationDelay=o.delay;if(o.size)d.style.fontSize=o.size+'px';
  parent.appendChild(d);if(o.life)setTimeout(()=>d.remove(),o.life);return d;};
/* 기록 시트: 아래서 올라오는 줄 목록 + 위쪽 탭(최근 몇 판)
   o = {h, cls, bodyCls, tabs:[{t,l}], label(x,i), title(x), line(t), empty, fillEmpty, toEnd} */
UI.logSheet=o=>{let k=0;const tabs=o.tabs;
  const L=openLayer(`<div class="sheet ${o.cls}"><h3>${o.h}</h3><div class="lg-tabs"></div><small class="lg-title"></small><div class="lg-body${o.bodyCls?' '+o.bodyCls:''}"></div><div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);
  const draw=()=>{L.querySelector('.lg-tabs').innerHTML=tabs.map((x,i)=>`<button type="button" class="chipbtn${i===k?' on':''}" data-k="${i}">${o.label(x,i)}</button>`).join('');
    const t=tabs[k];L.querySelector('.lg-title').textContent=t?o.title(t):'';const b=L.querySelector('.lg-body');
    const html=t?t.l.map(o.line).join(''):'';b.innerHTML=t&&(html||!o.fillEmpty)?html:`<p class="muted">${o.empty||'아직 기록이 없어요'}</p>`;if(o.toEnd!==false)b.scrollTop=b.scrollHeight;
    L.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{k=+x.dataset.k;draw();});};
  draw();return L;};
/* 결과 시트: 큰 글자 + 내용 줄 + 버튼 줄. o = {cls, big, body, btns, btnsStyle, layer} */
UI.resultSheet=o=>{const L=openLayer(`<div class="sheet${o.cls?' '+o.cls:''}"><div class="big">${o.big}</div>${o.body||''}
    <div class="btns"${o.btnsStyle?` style="${o.btnsStyle}"`:''}>${o.btns}</div></div>`,o.layer||'center lock');UI.seqIn(L.querySelector('.sheet'));return L;};

/* ---------- (B1) 공통 위쪽 바: ← · 숫자 칩 2~3개 · ⚙ ----------
   html = UI.top({chips:[{k,ic,v,n}], title, menu:[{ic,t,fn,lose}], head, back, lose})  → 화면을 그린 뒤 UI.bindTop(R)
   칩 숫자(n)가 바뀌면 0.25초 튐 (늘면 초록, 줄면 빨강). 판을 잃는 동작(lose)만 두 번 눌러 확정(2초 안). */
UI._tops={};UI._tn=0;UI._chipPrev={};
UI.top=o=>{const id=++UI._tn;UI._tops[id]=o;if(UI._tn>40)delete UI._tops[UI._tn-40];
  const chips=(o.chips||[]).filter(Boolean).map(c=>`<span class="uit-chip" data-ck="${c.k}"${c.n!=null?` data-cn="${c.n}"`:''}><i>${UI.PX&&UI.PX[c.ic]?UI.ic(c.ic):c.ic}</i><b>${c.v}</b></span>`).join('');
  return `<div class="uitop" data-top="${id}"><button type="button" class="uit-back" aria-label="나가기">←</button><div class="uit-mid">${o.title?`<b class="uit-title">${o.title}</b>`:''}${chips}</div>${o.menu&&o.menu.length?'<button type="button" class="uit-menu" aria-label="메뉴">⚙</button>':'<span class="uit-sp"></span>'}</div>`;};
/* 두 번 눌러 확정: 첫 누름에 빨간 테두리, 2초 안에 다시 누르면 실행 */
UI.armTap=(el,fn)=>{if(el.classList.contains('arm')){el.classList.remove('arm');clearTimeout(el._arm);fn();return;}
  el.classList.add('arm');clearTimeout(el._arm);el._arm=setTimeout(()=>el.classList.remove('arm'),2000);};
UI.bindTop=(R,back)=>{if(UI.bindSpeed)UI.bindSpeed(R);R.querySelectorAll('[data-top]').forEach(bar=>{const o=UI._tops[bar.dataset.top];if(!o)return;const bf=o.back||back;
  const bk=bar.querySelector('.uit-back');bk.onclick=()=>{if(!bf)return;if(o.lose)UI.armTap(bk,bf);else bf();};
  const mn=bar.querySelector('.uit-menu');if(mn)mn.onclick=()=>UI.menuSheet(o.menu,o.head);
  bar.querySelectorAll('[data-cn]').forEach(c=>{const k=c.dataset.ck,n=+c.dataset.cn,p=UI._chipPrev[k];UI._chipPrev[k]=n;
    if(p==null||p===n||UI.reduced())return;c.classList.add('bump',n>p?'up':'down');setTimeout(()=>c.classList.remove('bump','up','down'),600);});});};
UI.menuSheet=(items,head)=>{const L=openLayer(`<div class="sheet uimenu">${head?`<div class="uim-head">${head}</div>`:''}${items.filter(Boolean).map((x,i)=>`<button type="button" class="uim-row${x.lose?' lose':''}" data-i="${i}"><i>${x.ic}</i><span>${x.t}</span></button>`).join('')}<div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);
  const list=items.filter(Boolean);L.querySelectorAll('.uim-row').forEach(b=>{const x=list[+b.dataset.i];b.onclick=()=>{if(x.lose)return UI.armTap(b,()=>{closeLayer();x.fn();});if(!x.keep)closeLayer();x.fn(b);};});return L;};
UI.sndItem=after=>({ic:sndIcon(),t:'소리 · 화면',keep:1,fn:()=>soundSheet(()=>{const c=$('#cSnd');if(c)c.textContent=sndIcon();after&&after();})});

/* ---------- (B2) 받은 코인·티켓이 위쪽 숫자로 날아감 ----------
   UI.gainTo(el, to, ic): el 숫자를 to로. 늘었으면 아이콘 몇 개가 마지막으로 누른 자리(없으면 화면 가운데)에서 el로 0.5초 안에 날아가고 숫자가 오름.
   동작 줄이기면 숫자만. 처음 그릴 때(이전 값 모름)는 바로 씀. */
UI._tap=null;addEventListener('pointerdown',e=>{UI._tap={x:e.clientX,y:e.clientY,t:Date.now()};},true);
UI.gainTo=(el,to,ic)=>{if(!el)return;const from=el.dataset.v!=null?+el.dataset.v:null;el.dataset.v=to;
  if(from==null||to<=from||UI.reduced()||!el.getClientRects().length){el.textContent=to;return;}
  el.textContent=from;const r=el.getBoundingClientRect(),tx=r.left+r.width/2,ty=r.top+r.height/2;
  const tp=UI._tap&&Date.now()-UI._tap.t<4000?UI._tap:{x:innerWidth/2,y:innerHeight*.55};
  const n=Math.min(6,Math.max(2,Math.ceil((to-from)/20)));
  for(let i=0;i<n;i++){const s=document.createElement('span');s.className='uigain';if(UI.PX&&UI.PX[ic])s.innerHTML=UI.ic(ic,20);else s.textContent=ic;document.body.append(s);
    const sx=tp.x+(i-(n-1)/2)*14,sy=tp.y;
    s.animate([{transform:`translate(${sx-10}px,${sy-10}px) scale(1)`,opacity:1},{transform:`translate(${(sx+tx)/2-10}px,${Math.min(sy,ty)-40}px) scale(1.15)`,opacity:1,offset:.45},{transform:`translate(${tx-10}px,${ty-10}px) scale(.6)`,opacity:.3}],
      {duration:380,delay:i*25,easing:'ease-in',fill:'forwards'}).onfinish=()=>s.remove();}
  const t0=performance.now()+300,D=200;const step=t=>{const k=Math.min(1,Math.max(0,(t-t0)/D));el.textContent=Math.round(from+(to-from)*k);if(k<1)requestAnimationFrame(step);else{el.textContent=to;const c=el.closest('.cur')||el;c.classList.add('uigot');setTimeout(()=>c.classList.remove('uigot'),300);}};
  requestAnimationFrame(step);};

/* ---------- (B4) 화면 전환 ----------
   탭별 스크롤 위치 기억(메모리만) · 모드 칸 → 모드 0.25초 커지기, 돌아올 땐 반대 · 전환 중 누름 무시 */
UI.scroll={};UI._trans=false;UI._back=null;
UI._ghost=(el,r)=>{const g=el.cloneNode(true);g.removeAttribute('id');g.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));
  Object.assign(g.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',margin:0,zIndex:9000,pointerEvents:'none',transformOrigin:'0 0'});document.body.append(g);return g;};
UI.zoomIn=(el,key,fn)=>{if(UI._trans)return;if(!el||UI.reduced()||!el.getClientRects().length){UI._back=key;fn();return;}
  UI._trans=true;const r=el.getBoundingClientRect(),g=UI._ghost(el,r),sx=innerWidth/r.width,sy=innerHeight/r.height;
  const a=g.animate([{transform:'none',opacity:1},{transform:`translate(${-r.left*1}px,${-r.top}px) scale(${sx},${sy})`,opacity:.9}],{duration:220,easing:'cubic-bezier(.3,.7,.4,1)',fill:'forwards'});
  const done=()=>{UI._back=key;try{fn();}finally{g.animate([{opacity:.9},{opacity:0}],{duration:80,fill:'forwards'}).onfinish=()=>{g.remove();UI._trans=false;};}};
  a.onfinish=done;setTimeout(()=>{if(UI._trans&&g.isConnected&&a.playState!=='finished'){a.cancel();done();}},400);};
/* 홈을 다시 그린 직후: 들어갔던 칸이 보이면 화면 크기에서 그 칸 크기로 줄어듦 */
UI.zoomBack=V=>{const key=UI._back;UI._back=null;if(!key||UI.reduced())return;const el=V.querySelector(`.mtile[${key}]`)||V.querySelector(`[${key}]`);if(!el)return;
  const r=el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;UI._trans=true;const g=UI._ghost(el,r),sx=innerWidth/r.width,sy=innerHeight/r.height;
  g.animate([{transform:`translate(${-r.left}px,${-r.top}px) scale(${sx},${sy})`,opacity:.6},{transform:'none',opacity:1}],{duration:220,easing:'cubic-bezier(.3,.7,.4,1)'}).onfinish=()=>{g.remove();UI._trans=false;};
  setTimeout(()=>{if(g.isConnected){g.remove();UI._trans=false;}},400);};

/* ---------- (B5) 전투 속도 하나: 1× / 2× / 4× (SAVE.speed, 기본 1) ----------
   연출 시간 = 기본 시간 ÷ 속도 → UI.t(ms). 전투 화면 아래 오른쪽에 ▶ / ▶▶ / ▶▶▶ 버튼 하나(44pt). */
UI.SPD=[1,2,4];UI.SPD_IC={1:'▶',2:'▶▶',4:'▶▶▶'};
UI.speed=()=>{const s=typeof SAVE!=='undefined'&&SAVE&&SAVE.speed;return UI.SPD.includes(s)?s:1;};
UI.t=ms=>ms/UI.speed();
UI.speedBtn=()=>`<button type="button" class="uispd" data-spd aria-label="전투 속도">${UI.SPD_IC[UI.speed()]}</button>`;
UI.syncSpeed=()=>document.querySelectorAll('[data-spd]').forEach(x=>{x.textContent=UI.SPD_IC[UI.speed()];x.classList.toggle('fast',UI.speed()>1);});
UI.bindSpeed=R=>{(R||document).querySelectorAll('[data-spd]').forEach(b=>{if(b._spd)return;b._spd=1;b.onclick=e=>{e.stopPropagation();const s=UI.speed();SAVE.speed=UI.SPD[(UI.SPD.indexOf(s)+1)%UI.SPD.length];save();UI.syncSpeed();};});UI.syncSpeed();};

/* ---------- (B6) 같은 크기 픽셀 아이콘 12개 (10×10) ----------
   UI.ic(name) → <svg class="pxi">. 글자 라벨 없이 쓴다. 몬스터 그림은 건드리지 않음. */
UI.PX={
  hp:{c:{r:'#ff4d3d',d:'#a3221a',w:'#ffd0c8'},m:['..........','.rr...rr..','rwrr.rrrr.','rwrrrrrrd.','rrrrrrrrd.','.rrrrrrd..','..rrrrd...','...rrd....','....d.....','..........']},
  block:{c:{b:'#4aa3ff',d:'#1f5ea8',w:'#cfe6ff'},m:['..........','.bbbbbbbb.','.bwwbbbbd.','.bwbbbbbd.','.bbbbbbbd.','.bbbbbbbd.','..bbbbbd..','...bbbd...','....dd....','..........']},
  atk:{c:{s:'#e8eef5',g:'#8a96a3',h:'#8a5a2b',y:'#ffd24a'},m:['........s.','.......sg.','......sg..','.....sg...','....sg....','.y.sg.....','..yg......','..hy......','.h..y.....','..........']},
  coin:{c:{y:'#ffd24a',d:'#b8860b',w:'#fff4b8'},m:['..........','...yyyy...','..ywwyyy..','.ywyyddyd.','.ywyydyyd.','.yyyydyyd.','.yyyddyyd.','..yyyyyd..','...dddd...','..........']},
  ticket:{c:{y:'#ffd24a',o:'#e09a1a',d:'#8a5a08'},m:['..........','..........','.yyyyyyyy.','.y.yyyyoy.','yyyyyyyyod','yyyyyyyyod','.y.yyyyoy.','.yyyyyyyy.','..dddddddd','..........']},
  card:{c:{w:'#fbf5e6',b:'#3b82d6',d:'#1f4f8f'},m:['..........','..wwwwww..','..wbbbbw..','..wbddbw..','..wbddbw..','..wbbbbw..','..wbbbbw..','..wwwwww..','...dddddd.','..........']},
  star:{c:{y:'#ffd24a',d:'#c89212'},m:['....yy....','....yy....','...yyyy...','yyyyyyyyyy','.yyyyyyyy.','..yyyyyy..','..yyddyy..','.yyd..dyy.','.yd....dy.','..........']},
  turn:{c:{w:'#e8eef5',k:'#2a3550',b:'#4aa3ff'},m:['...kkkk...','..kwwwwk..','.kwwbwwwk.','.kwwbwwwk.','.kwwbbbwk.','.kwwwwwwk.','.kwwwwwwk.','..kwwwwk..','...kkkk...','..........']},
  floor:{c:{g:'#4cd07a',d:'#1f7a3e',p:'#c8ccd2'},m:['.pgggg....','.pggggg...','.pgggggg..','.pggggd...','.pgdd.....','.p........','.p........','.p........','ppp.......','..........']},
  lock:{c:{g:'#aab2bd',d:'#5a6370',k:'#2a3038'},m:['...dddd...','..d....d..','..d....d..','.gggggggg.','.gggkkggd.','.gggkkggd.','.ggggkggd.','.gggggggd.','..dddddd..','..........']},
  new:{c:{o:'#ff8a1f',y:'#ffd24a',w:'#fff'},m:['....o.....','....o.....','...oyo....','oooywyooo.','...oyo....','....o.....','....o..y..','......yyy.','.......y..','..........']},
  warn:{c:{r:'#ff4d3d',w:'#fff',d:'#a3221a'},m:['....rr....','...rrrr...','...rwwr...','..rrwwrr..','..rrwwrr..','.rrrwwrrr.','.rrrrrrrr.','rrrrwwrrrr','dddddddddd','..........']}};
UI.ic=(n,sz=18)=>{const I=UI.PX[n];if(!I)return '';let r='';I.m.forEach((row,y)=>{for(let x=0;x<row.length;x++){const k=row[x];if(k!=='.'&&I.c[k])r+=`<rect x="${x}" y="${y}" width="1" height="1" fill="${I.c[k]}"/>`;}});
  return `<svg class="pxi" viewBox="0 0 10 10" width="${sz}" height="${sz}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;};
/* ---------- (G1) 축하 순간: UI.celebrate(세기 1~3, {el, num, color}) ----------
   번쩍임 + 작은 입자 + 숫자/글 튀기 + 소리. 세기 1 = 0.3초, 2 = 0.55초, 3 = 0.8초(공통 속도를 따름). 누르면 바로 끝.
   동작 줄이기면 숫자만. 끝나면 풀리는 Promise. 규칙에는 아무 영향 없음. */
UI.CEL_MS=[300,550,800];
UI.celebrate=(lv,o={})=>new Promise(res=>{lv=Math.max(1,Math.min(3,lv|0));const ms=UI.t(UI.CEL_MS[lv-1]);
  let x=innerWidth/2,y=innerHeight/2;if(o.el&&o.el.getBoundingClientRect){const r=o.el.getBoundingClientRect();if(r.width){x=r.left+r.width/2;y=r.top+r.height/2;}}
  const col=o.color||(lv>=3?'#ffd86b':lv===2?'#9ff0b0':'#ffffff');const d=document.createElement('div');d.className=`uicel l${lv}${UI.reduced()?' rd':''}`;
  d.style.setProperty('--cx',x+'px');d.style.setProperty('--cy',y+'px');d.style.setProperty('--cc',col);d.style.setProperty('--cms',ms+'ms');
  d.innerHTML=`${UI.reduced()?'':'<i class="uicel-f"></i>'}${o.num!=null?`<b class="uicel-n">${o.num}</b>`:''}`;
  const host=document.getElementById('fx')||document.body;host.appendChild(d);let done=false;
  const end=()=>{if(done)return;done=true;d.remove();res();};d.addEventListener('pointerdown',e=>{e.stopPropagation();end();});setTimeout(end,ms+40);
  if(!UI.reduced()){if(typeof particles==='function')particles(x,y,col,[8,16,28][lv-1],[50,80,120][lv-1]);if(lv>=2&&typeof ring==='function')ring(x,y,col,[0,140,240][lv-1]);}
  try{if(typeof SND!=='undefined'){if(lv>=3&&SND.reveal)SND.reveal(4);else if(SND.sparkle)SND.sparkle();}}catch(e){}});
/* ---------- (G3) 알아봐 주기 배지: UI.recBadges([{k:'best'|'first', t}]) → 작은 배지 줄 ---------- */
UI.recBadges=L=>{L=(L||[]).filter(Boolean);return L.length?`<div class="uirec">${L.map(x=>`<span class="${x.k}">${x.k==='best'?'🏅 최고':'🌟 첫'}<small>${x.t}</small></span>`).join('')}</div>`:'';};
/* ---------- (D1) 결과 시트 차례로 올라오기: UI.seqIn(sheet) ----------
   줄마다 0.15초 간격으로 올라옴(공통 속도를 따름), "+숫자"는 0부터 세어 오름, 끝에 .uigauge i[data-to] 막대가 참.
   누르면 바로 끝 상태. 동작 줄이기면 처음부터 끝 상태. */
UI.seqIn=root=>{if(!root)return;const kids=[...root.children].filter(e=>!e.classList.contains('btns'));
  const cnt=[];root.querySelectorAll('*').forEach(e=>{if(e.children.length)return;const m=/^([\s\S]*?\+\s?)(\d{2,6})([\s\S]*)$/.exec(e.textContent);if(m)cnt.push({e,a:m[1],n:+m[2],b:m[3]});});
  const gs=[...root.querySelectorAll('.uigauge i[data-to]')];let done=false;
  const fin=()=>{if(done)return;done=true;root.classList.add('uiseq-done');cnt.forEach(c=>c.e.textContent=c.a+c.n+c.b);gs.forEach(g=>g.style.width=g.dataset.to+'%');};
  if(UI.reduced()||!kids.length){fin();return;}
  const step=UI.t(150),dur=UI.t(500),t0=performance.now(),cStart=step*Math.max(1,kids.length-1)*.5,gAt=step*kids.length+dur;
  kids.forEach((e,i)=>{e.classList.add('uiseq');e.style.animationDelay=Math.round(i*step)+'ms';});
  cnt.forEach(c=>c.e.textContent=c.a+0+c.b);gs.forEach(g=>{g.style.width=(g.dataset.from||0)+'%';});
  const tick=now=>{if(done||!root.isConnected)return;const t=now-t0,p=Math.max(0,Math.min(1,(t-cStart)/dur));
    cnt.forEach(c=>c.e.textContent=c.a+Math.round(c.n*(1-Math.pow(1-p,3)))+c.b);
    if(t>=gAt){gs.forEach(g=>g.style.width=g.dataset.to+'%');}
    if(t>=gAt+UI.t(700)){fin();return;}requestAnimationFrame(tick);};
  requestAnimationFrame(tick);root.addEventListener('pointerdown',fin,{capture:true,once:true});};
/* ---------- (D1) 기록판: 모드마다 한 장 (세로 = 영웅·시작 동료·편성, 가로 = 도전 단계) ----------
   SAVE.recb[모드]['행:열'] = {n:해본 판, w:깬 판, b:최고 값(클수록 좋음), t:최고 기록 글}. 처음 열 때 기존 기록(hist 등)으로 한 번 채움.
   깬 칸 진하게, 해 보기만 한 칸 테두리, 안 해 본 칸 비움. 누르면 한 줄. */
UI.recAdd=(m,row,col,o={})=>{const R=SAVE.recb||(SAVE.recb={});if(!R[m])return; // 아직 한 번도 안 열었으면 처음 열 때 hist에서 채움
  const k=row+':'+col,c=R[m][k]||(R[m][k]={n:0,w:0});c.n++;if(o.win)c.w++;if(o.v!=null&&(c.b==null||o.v>c.b)){c.b=o.v;c.t=o.t;}};
UI.recFill=(m,fill)=>{const R=SAVE.recb||(SAVE.recb={});if(R[m])return R[m];const S=R[m]={};
  const get=(row,col)=>S[row+':'+col]||(S[row+':'+col]={n:0,w:0});
  fill({put:(row,col,o={})=>{const c=get(row,col);c.n+=o.n==null?1:o.n;if(o.win)c.w++;if(o.v!=null&&(c.b==null||o.v>c.b)){c.b=o.v;c.t=o.t;}},
    min:(row,col)=>{const c=get(row,col);c.n=Math.max(c.n,1);c.w=Math.max(c.w,1);}});
  if(typeof save==='function')save();return S;};
UI.recBoard=o=>{const S=UI.recFill(o.m,o.fill);
  const cell=(r,c)=>{const x=S[r.id+':'+c.id];return `<button type="button" class="rbc${x?x.w?' w':' t':''}" data-r="${r.id}" data-c="${c.id}" aria-label="${r.name} ${c.t}">${x&&x.w?'★':''}</button>`;};
  const L=openLayer(`<div class="sheet uirb"><h3>📊 ${o.title}</h3><p class="muted">${o.sub||''}</p>
    <div class="rbwrap"><table><thead><tr><th></th>${o.cols.map(c=>`<th>${c.t}</th>`).join('')}</tr></thead><tbody>
    ${o.rows.map(r=>`<tr><th>${r.img?`<img src="${r.img}" alt="">`:''}<span>${r.name}</span></th>${o.cols.map(c=>`<td>${cell(r,c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <div class="rbkey"><span><i class="w"></i>깸</span><span><i class="t"></i>해 봄</span><span><i></i>아직</span></div>
    <div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);
  L.querySelectorAll('.rbc').forEach(b=>b.onclick=()=>{const r=o.rows.find(x=>String(x.id)===b.dataset.r),c=o.cols.find(x=>String(x.id)===b.dataset.c),x=S[b.dataset.r+':'+b.dataset.c];
    UI.band(`${r.name} · ${c.t} — ${x?`${x.n}판${x.w?` · 깸 ${x.w}`:''}${x.t?` · 최고 ${x.t}`:''}`:'아직 안 해 봤어요'}`,'info');});
  return L;};
/* ---------- (D3) 다음 해금 막대: UI.unlBar({ic, name, n, m, from}) ----------
   조건 값(n/m)은 각 모드 규칙 쪽에서 계산해 넘김. from(0~100)을 주면 결과 시트에서 그 자리부터 차오름. 가득 차면 "열림!" */
UI.unlBar=o=>{if(!o)return '';const n=Math.min(o.n,o.m),p=Math.round(n/o.m*100),done=n>=o.m;
  return `<div class="uiunl${done?' done':''}"><div class="uiu-top"><span>🔓 ${done?'열림!':'다음 해금'} · ${o.ic||''}${o.name}</span><b>${n}/${o.m}</b></div><div class="uigauge"><i data-to="${p}"${o.from!=null?` data-from="${o.from}"`:''} style="width:${p}%"></i></div>${o.how&&!done?`<small>${o.how}</small>`:''}</div>`;};
/* ---------- (F9) 오늘의 씨앗: 모드마다 날짜로 정해진 씨앗 한 판 + 내 지난 기록 비교 ----------
   UI.daySheet({m,title,how,start}) → 시트. start(seed,day)를 부르면 모드가 그 씨앗으로 새 판을 열고 판에 day를 적어 둠.
   판이 끝나면 UI.dayRec(m,day,v,t): 그날 첫 판만 기록(v 클수록 좋음, t 보여 줄 글). SAVE.day[모드][날짜]={v,t}, 최근 30일만 */
UI.dayKey=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
UI.daySeed=(m,day)=>{let h=2166136261;for(const ch of (day||UI.dayKey())+':'+m){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0)||1;};
UI.dayRec=(m,day,v,t)=>{if(!day)return false;const D=SAVE.day||(SAVE.day={}),M=D[m]||(D[m]={});if(M[day])return false;M[day]={v,t};
  const ks=Object.keys(M).sort();while(ks.length>30)delete M[ks.shift()];if(typeof save==='function')save();return true;};
UI.daySheet=o=>{const M=(SAVE.day||{})[o.m]||{},day=UI.dayKey(),me=M[day],ks=Object.keys(M).filter(k=>k!==day).sort().reverse().slice(0,6);
  const best=Object.values(M).reduce((b,x)=>!b||x.v>b.v?x:b,null);
  const L=openLayer(`<div class="sheet uiday"><h3>📅 오늘의 씨앗 · ${o.title}</h3><p class="muted">${o.how}</p>
    <div class="dayrow now"><b>오늘</b><span>${me?me.t:'아직'}</span></div>
    ${ks.map(k=>`<div class="dayrow"><b>${k.slice(5).replace('-','/')}</b><span>${M[k].t}</span></div>`).join('')}
    ${best?`<div class="dayrow best"><b>최고</b><span>${best.t}</span></div>`:''}
    <div class="btns"><button type="button" class="btn" data-close>닫기</button><button type="button" class="btn go" id="dayGo">${me?'다시 해 보기 (기록은 첫 판만)':'오늘 판 시작'}</button></div></div>`);
  L.querySelector('#dayGo').onclick=()=>{closeLayer();o.start(UI.daySeed(o.m,day),day);};return L;};
UI.dayItem=o=>({ic:'📅',t:'오늘의 씨앗',fn:()=>UI.daySheet(o)});
