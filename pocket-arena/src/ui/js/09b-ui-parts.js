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
UI.resultSheet=o=>openLayer(`<div class="sheet${o.cls?' '+o.cls:''}"><div class="big">${o.big}</div>${o.body||''}
    <div class="btns"${o.btnsStyle?` style="${o.btnsStyle}"`:''}>${o.btns}</div></div>`,o.layer||'center lock');
