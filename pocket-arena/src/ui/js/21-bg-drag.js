/* ============================================================
   포켓몬 전장 · 끌어서 놓기 (드래그)
   - 누르기 방식은 그대로 두고, 그 위에 드래그를 더한다.
   - 되돌리려면: BG_DRAG=false 로 바꾸거나, manifest에서 이 파일과 10-bg-drag.css를 빼면 끝.
     (20-bg.js에는 bgDragBind를 부르는 한 줄만 있고, 함수가 없으면 아무것도 안 한다)
   동작
     상점 → 아래(손·진)로 끌기 : 사기
     손   → 진으로 끌기        : 내기 (놓은 자리에, 🧲는 전기 포켓몬 위에 놓으면 합체)
     진   → 진 안에서 옆으로    : 자리 바꾸기
     진   → 상점으로 끌기       : 팔기
   손 줄은 옆으로 넘겨야 하므로, 손 카드는 위·아래로 움직일 때만 드래그로 본다.
   ============================================================ */
const BG_DRAG=true;
const BGD={on:null};               // 지금 끌고 있는 것
const BGD_START=9;                 // 이만큼(px) 움직여야 드래그 시작 (그 전엔 그냥 누르기)
const BGD_LIFT=46;                 // 손가락에 가리지 않게 카드를 위로 띄우는 높이

function bgDragBind(R,ctx){
  if(!BG_DRAG||ctx.placing)return;
  const box=R.querySelector('.bgrec');if(box)box.classList.add('bgd');
  R.querySelectorAll('.bgrec .bgt[data-w]').forEach(el=>el.addEventListener('pointerdown',e=>bgdDown(e,el,ctx)));
  const tip=R.querySelector('#bgInfo .bgi-tip');if(tip&&!BGsel)tip.insertAdjacentHTML('beforeend','<br><small class="bgd-tip">✋ 끌어서 사기 · 내기 · 자리 바꾸기 · 팔기도 돼요</small>');
}

function bgdDown(e,el,ctx){
  if(BGD.on||e.button>0)return;
  const w=el.dataset.w,i=+el.dataset.i;
  const S={el,w,i,ctx,x0:e.clientX,y0:e.clientY,id:e.pointerId,live:false,ghost:null,mark:null};
  const move=ev=>{if(ev.pointerId!==S.id)return;
    if(!S.live){const dx=ev.clientX-S.x0,dy=ev.clientY-S.y0;if(Math.abs(dx)+Math.abs(dy)<BGD_START)return;
      if(w==='h'&&Math.abs(dy)<Math.abs(dx)*.6)return end(); // 손 줄 옆으로 넘기기 → 스크롤에 양보
      bgdStart(S,ev);}
    ev.preventDefault();bgdMove(S,ev);};
  const end=ev=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',cancel);};
  const up=ev=>{if(ev.pointerId!==S.id)return;end();if(S.live)bgdDrop(S,ev);};
  const cancel=ev=>{if(ev.pointerId!==S.id)return;end();if(S.live)bgdBack(S);};
  addEventListener('pointermove',move,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',cancel);
}

function bgdStart(S,ev){
  S.live=true;BGD.on=S;const r=S.el.getBoundingClientRect();S.r=r;
  const g=S.el.cloneNode(true);g.classList.add('bgd-ghost');g.classList.remove('sel');
  g.style.width=r.width+'px';g.style.height=r.height+'px';document.body.appendChild(g);S.ghost=g;
  S.el.classList.add('bgd-src');
  const zone={s:['.bghand','.bgboard'],h:['.bgboard'],b:['.bgboard','.bgshop']}[S.w];
  zone.forEach(q=>{const z=document.querySelector('#rogue .bgrec '+q);if(z)z.classList.add('bgd-zone');});
  const ru=document.querySelector('#rogue .bgrec');if(ru)ru.classList.add('bgd-live');
  SND.card&&SND.card();
  bgdAuto(S);
}
/* 손가락이 화면 위·아래 끝에 가까우면 저절로 스크롤 (끌면서 가려진 칸까지 닿게) */
const BGD_EDGE=70;
function bgdAuto(S){const box=document.getElementById('rogue');
  const tick=()=>{if(BGD.on!==S)return;const y=S.y;
    if(y!=null&&box){const H=innerHeight;let v=0;if(y<BGD_EDGE)v=-(BGD_EDGE-y)/5;else if(y>H-BGD_EDGE)v=(y-(H-BGD_EDGE))/5;
      if(v){const t0=box.scrollTop;box.scrollTop+=Math.max(-14,Math.min(14,v));if(box.scrollTop!==t0&&S.ev)bgdMove(S,S.ev);}}
    requestAnimationFrame(tick);};
  requestAnimationFrame(tick);}

/* 손가락 위치 → 어디에 놓일지 */
function bgdWhere(S,x,y){
  const g=S.ghost;g.style.display='none';const t=document.elementFromPoint(x,y-BGD_LIFT);g.style.display='';
  if(!t)return null;
  const sec=t.closest('.bgsec');if(!sec)return null;
  if(sec.classList.contains('bgshop'))return{z:'shop'};
  if(sec.classList.contains('bghand'))return{z:'hand'};
  if(sec.classList.contains('bgboard')){
    const toks=[...sec.querySelectorAll('.bgt[data-w="b"]')].filter(e=>e!==S.el);
    const over=t.closest('.bgt[data-w="b"]');
    let pos=0;toks.forEach(e=>{const r=e.getBoundingClientRect();if(x>r.left+r.width/2)pos++;});
    return{z:'board',pos,toks,over:over&&over!==S.el?+over.dataset.i:null};}
  return null;
}

function bgdMove(S,ev){
  const x=ev.clientX,y=ev.clientY,g=S.ghost;S.y=y;S.ev={clientX:x,clientY:y};
  g.style.transform=`translate(${x-S.r.width/2}px,${y-S.r.height/2-BGD_LIFT}px) scale(1.08) rotate(${Math.max(-8,Math.min(8,(x-S.x0)/18))}deg)`;
  const W=bgdWhere(S,x,y);S.W=W;
  document.querySelectorAll('#rogue .bgd-hot').forEach(e=>e.classList.remove('bgd-hot'));
  const ok=W&&bgdOk(S,W);
  if(ok){const q=W.z==='shop'?'.bgshop':W.z==='hand'?'.bghand':'.bgboard';const z=document.querySelector('#rogue .bgrec '+q);if(z)z.classList.add('bgd-hot');}
  g.classList.toggle('bgd-no',!!W&&!ok);
  // 진에 놓을 자리 표시 (세로 막대)
  const mag=bgdMag(S,W);
  if(ok&&W.z==='board'&&!mag)bgdMark(S,W);else bgdUnmark(S);
  document.querySelectorAll('#rogue .bgd-mag').forEach(e=>e.classList.remove('bgd-mag'));
  if(mag){const e=document.querySelector(`#rogue .bgboard .bgt[data-w="b"][data-i="${W.over}"]`);if(e)e.classList.add('bgd-mag');}
}
const bgdMag=(S,W)=>{if(S.w!=='h'||!W||W.z!=='board'||W.over==null)return false;const P=S.ctx.P,m=P.hand[S.i],t=P.board[W.over];return!!(m&&m.kw&&m.kw.mag&&t&&t.t==='elec');};
function bgdOk(S,W){const P=S.ctx.P;
  if(S.w==='s')return W.z==='hand'||W.z==='board';
  if(S.w==='h')return W.z==='board'&&(P.board.length<BG.RULES.boardMax||bgdMag(S,W)||(P.hand[S.i]||{}).id==='reward');
  if(S.w==='b')return W.z==='shop'||W.z==='board';
  return false;}
function bgdMark(S,W){
  let m=S.mark;if(!m){m=S.mark=document.createElement('div');m.className='bgd-mark';document.body.appendChild(m);}
  const sec=document.querySelector('#rogue .bgrec .bgboard .bgrow').getBoundingClientRect();
  let x;if(!W.toks.length)x=sec.left+sec.width/2;
  else if(W.pos===0)x=W.toks[0].getBoundingClientRect().left-3;
  else{const r=W.toks[W.pos-1].getBoundingClientRect();x=r.right+2;}
  m.style.left=x-2+'px';m.style.top=sec.top+4+'px';m.style.height=sec.height-8+'px';}
function bgdUnmark(S){if(S.mark){S.mark.remove();S.mark=null;}}

function bgdClean(S){
  bgdUnmark(S);document.querySelectorAll('#rogue .bgd-zone,#rogue .bgd-hot,#rogue .bgd-mag,#rogue .bgd-src,#rogue .bgd-live').forEach(e=>e.classList.remove('bgd-zone','bgd-hot','bgd-mag','bgd-src','bgd-live'));
  BGD.on=null;
  // 드래그 끝의 "클릭"이 선택으로 이어지지 않게 한 번 막는다
  const stop=ev=>{ev.stopPropagation();ev.preventDefault();};addEventListener("click",stop,true);setTimeout(()=>removeEventListener("click",stop,true),400);
}
function bgdBack(S){const g=S.ghost,r=S.r;bgdClean(S);if(!g)return;
  g.animate([{transform:g.style.transform,opacity:1},{transform:`translate(${r.left}px,${r.top}px)`,opacity:.6}],{duration:200,easing:'ease-out'}).onfinish=()=>g.remove();}

function bgdDrop(S,ev){
  const W=S.W,ctx=S.ctx,P=ctx.P;
  if(!W||!bgdOk(S,W))return bgdBack(S);
  S.ghost.remove();bgdClean(S);BGsel=null;BGplace=null;
  if(S.w==='s')return ctx.act(()=>BG.buy(P,S.i));
  if(S.w==='h'){if(bgdMag(S,W))return ctx.act(()=>BG.play(P,S.i,null,W.over));return ctx.act(()=>BG.play(P,S.i,W.pos));}
  if(S.w==='b'){if(W.z==='shop')return ctx.act(()=>BG.sell(P,S.i),'sell');
    if(W.pos===S.i)return ctx.redo();return ctx.act(()=>{BG.move(P,S.i,W.pos);return'';});}
}
