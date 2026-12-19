/* ============================================================
   공통 화면 부품 이름공간 UI
   (A2) 오류가 나도 홈으로 · 한 줄 알림 띠
   ============================================================ */
const UI={mode:null,err:{last:0,busy:false,dead:false,logged:0}};
/* 지금 어느 모드인지 (오류 기록용) */
UI.curMode=()=>{if(UI.mode)return UI.mode;try{if(G)return G.arena?'ar':G.puzzle?'adv':'cb';const r=$('#rogue');if(r&&!r.hidden&&r.firstElementChild)return 'rogue:'+String(r.firstElementChild.className).slice(0,24);}catch(e){console.warn(e);}return 'home';};
/* 위에서 내려왔다가 잠시 뒤 올라가는 한 줄 띠 (B2에서 넓힘) */
/* (B2) 종류: info 💬 · gain 🎁 · ok ✅ · warn ⚠  — 한 번에 하나씩 줄 서서, 약 2초 보이고 누르면 바로 닫힘 */
UI.BAND_IC={info:'💬',gain:'🎁',ok:'✅',warn:'⚠'};UI._bq=[];UI._bon=null;
UI.band=(msg,kind,o={})=>{UI._bq.push({msg,kind:kind||'info',html:o.html,tap:o.onTap});if(!UI._bon)UI._bandNext();};
UI._bandNext=()=>{const it=UI._bq.shift();UI._bon=null;if(!it)return;
  let box=document.getElementById('uiBands');if(!box){box=document.createElement('div');box.id='uiBands';document.body.append(box);}
  const b=document.createElement('div');b.className='uiband k-'+it.kind;b.setAttribute('role','status');
  const ic=document.createElement('i');ic.textContent=UI.BAND_IC[it.kind]||'';const t=document.createElement('span');
  if(it.html)t.innerHTML=String(it.msg).replace(/<br\s*\/?>/g,' · ');else t.textContent=it.msg;b.append(ic,t);box.append(b);UI._bon=b;
  let done=false;const close=()=>{if(done)return;done=true;b.classList.add('out');setTimeout(()=>{b.remove();UI._bandNext();},UI.reduced&&UI.reduced()?0:250);};
  b.onclick=()=>{close();if(it.tap)try{it.tap();}catch(e){console.warn(e);}};if(it.tap)b.classList.add('tap');const len=(t.textContent||'').length;setTimeout(close,Math.min(3600,2000+Math.max(0,len-30)*30));return b;};
/* 페이지 전체 오류 · 처리 안 된 비동기 오류 → 즉시 저장 → 창 닫기 → 홈 → 한 줄 */
UI.fatal=ev=>{const E=UI.err;if(E.dead)return;
  const er=ev&&(ev.error||ev.reason)||ev,msg=String((er&&er.message)||(ev&&ev.message)||er||'오류').slice(0,160);
  if(/ResizeObserver loop/.test(msg))return;
  const st=String((er&&er.stack)||'').split('\n').slice(0,4).map(s=>s.trim().replace(/\(?[a-z]+:\/\/[^\s)]*\//g,'')).join(' | ').slice(0,300);
  if(E.logged<5){E.logged++;try{statLog({m:'err',msg,st,mode:UI.curMode()});}catch(x){console.warn('err log',x);}}
  const now=Date.now();if(now-E.last<3000)return;E.last=now;
  if(E.busy){E.dead=true;return;}E.busy=true;
  try{saveNow();}catch(x){console.warn('save on error',x);}
  try{closeLayer();UI.mode=null;if(UI.closeMode)UI.closeMode();showHome('battle');}catch(x){E.dead=true;E.busy=false;console.warn('home after error failed',x);return;}
  E.busy=false;UI.band('문제가 생겨 홈으로 돌아왔어','warn');};
addEventListener('error',UI.fatal);
addEventListener('unhandledrejection',UI.fatal);
/* 개발용: 일부러 오류 내기 (window.__arena.devCrash()) */
UI.devCrash=(async_)=>{if(async_)Promise.reject(new Error('dev crash (async)'));else setTimeout(()=>{throw new Error('dev crash');},0);};

/* ---------- (A4) 모드 열기 · 닫기 ----------
   모드 화면의 타이머·반복·애니메이션 프레임·이벤트를 목록에 올려 두고, 홈이나 다른 모드로 가면 전부 정리한다.
   닫힐 때 남은 기다림(UI.wait)은 풀지 않고 버린다(화면이 없어진 재생을 이어 가지 않게). */
UI.M={name:null,gen:0,timers:new Set(),ivs:new Set(),rafs:new Set(),offs:[],waits:new Set(),onClose:null};
UI.openMode=(name,onClose)=>{if(UI.M.name===name){if(onClose)UI.M.onClose=onClose;return;}UI.closeMode();UI.M.name=name;UI.mode=name;UI.M.onClose=onClose||null;};
UI.closeMode=()=>{const M=UI.M;M.gen++;M.timers.forEach(clearTimeout);M.ivs.forEach(clearInterval);M.rafs.forEach(cancelAnimationFrame);
  M.offs.forEach(f=>{try{f();}catch(e){console.warn('mode off',e);}});M.timers.clear();M.ivs.clear();M.rafs.clear();M.offs=[];
  const cb=M.onClose;M.onClose=null;M.name=null;UI.mode=null;M.waits.clear();
  document.querySelectorAll('.showcase').forEach(e=>e.remove());
  if(cb)try{cb();}catch(e){console.warn('mode close',e);}};
UI.later=(fn,ms)=>{const M=UI.M,g=M.gen;const id=setTimeout(()=>{M.timers.delete(id);if(g===M.gen)fn();},ms);M.timers.add(id);return id;};
UI.every=(fn,ms)=>{const id=setInterval(fn,ms);UI.M.ivs.add(id);return id;};
UI.raf=fn=>{const M=UI.M;const id=requestAnimationFrame(t=>{M.rafs.delete(id);fn(t);});M.rafs.add(id);return id;};
UI.on=(el,ev,fn,opt)=>{el.addEventListener(ev,fn,opt);const off=()=>el.removeEventListener(ev,fn,opt);UI.M.offs.push(off);return off;};
UI.wait=ms=>new Promise(r=>{const M=UI.M;if(!M.name)return r();const done=()=>{M.waits.delete(done);r();};M.waits.add(done);UI.later(done,ms);});
UI.timerCount=()=>UI.M.timers.size+UI.M.ivs.size+UI.M.rafs.size+UI.M.offs.length;
