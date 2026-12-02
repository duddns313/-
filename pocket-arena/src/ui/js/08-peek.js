/* ---------- 카드 살짝 보기 (팩 연출 위에 띄움) ---------- */
function peekCard(id){
  const c=CARDS[id];document.querySelector('.peek')?.remove();
  const d=document.createElement('div');d.className='peek';
  d.innerHTML=`<div class="sheet">${infoBlock(c)}<p class="muted">가진 수 ${owned(id)}/${maxCopies(id)}장</p><div class="btns"><button type="button" class="btn">닫기</button></div></div>`;
  d.onclick=e=>{if(e.target===d||e.target.closest('.btn'))d.remove();};
  document.body.append(d);
}
/* 꾹 누르기: 0.45초 누르고 있으면 onLong, 짧게 누르면 onTap */
function holdable(el,onLong,onTap){let t=null,sx=0,sy=0;
  el.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;t=setTimeout(()=>{t='long';if(navigator.vibrate)navigator.vibrate(15);onLong();},450);});
  el.addEventListener('pointermove',e=>{if(t&&t!=='long'&&Math.hypot(e.clientX-sx,e.clientY-sy)>10){clearTimeout(t);t=null;}});
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>el.addEventListener(ev,()=>{if(t&&t!=='long'){clearTimeout(t);t=null;}}));
  el.addEventListener('contextmenu',e=>e.preventDefault());
  el.onclick=e=>{if(t==='long'){t=null;return;}onTap&&onTap(e);};
}

