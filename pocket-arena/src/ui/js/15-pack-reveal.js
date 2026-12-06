/* ---------- 카드 획득 연출: 등급이 높을수록 화려하게 ---------- */
const RCOLOR={C:'#d8d2bf',U:'#58d37a',R:'#4f9bff',E:'#c27bff',L:'#ffcf3a'};
const rankOf=c=>RORDER.indexOf(c.r);
function shakeEl(el,p){if(NOSHAKE()||!el)return;el.animate([{transform:'none'},{transform:`translate(${-p}px,${p/2}px)`},{transform:`translate(${p}px,${-p/2}px)`},{transform:`translate(${-p*.6}px,0)`},{transform:'none'}],{duration:360,easing:'ease-out'});}
function confetti(n){
  if(REDUCED)return;
  const layer=$('#fx'),cols=['#ffcf3a','#ff7a5c','#58d37a','#4f9bff','#c27bff','#fbf5e6'];
  for(let i=0;i<n;i++){
    const p=document.createElement('i');p.className='confetti';p.style.left=(Math.random()*100)+'vw';p.style.top='-20px';p.style.background=cols[i%cols.length];
    layer.append(p);
    const dx=(Math.random()-.5)*160,rot=Math.random()*720-360;
    p.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${dx}px,${innerHeight+60}px) rotate(${rot}deg)`,opacity:.9}],
      {duration:1600+Math.random()*1400,delay:Math.random()*500,easing:'cubic-bezier(.3,.6,.5,1)',fill:'backwards'}).finished.then(()=>p.remove(),()=>p.remove());
  }
}
/* 카드가 앞면으로 드러난 순간의 효과 */
function revealEffect(el,c,isNew){
  SND.reveal(rankOf(c));if(c.kind==='pokemon')setTimeout(()=>SND.cry(c.dex),rankOf(c)>=3?350:120);
  const op=el.closest('.opening'),r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,rk=rankOf(c),col=RCOLOR[c.r];
  const rays=el.querySelector('.rays');
  if(rk===0)particles(x,y,col,6,50);
  if(rk===1){ring(x,y,col,130);particles(x,y,col,10,60);}
  if(rk===2){ring(x,y,col,170);particles(x,y,col,18,80);if(rays){rays.className='rays on brief';}}
  if(rk===3){flash('epic');ring(x,y,col,240);particles(x,y,col,28,110);if(rays)rays.className='rays on';shakeEl(op,6);floatText(x,r.top-6,'영웅!','info rare epic',80,24);}
  if(rk===4){flash('legend');ring(x,y,col,320);ring(x,y,'#fff',220);particles(x,y,col,40,140);particles(x,y,'#fff',16,90);if(rays)rays.className='rays on big';shakeEl(op,12);confetti(90);floatText(x,r.top-10,'★★ 전설! ★★','info rare legend',80,30);}
  if(c.core&&isNew)setTimeout(()=>floatText(x,y+r.height*.2,'⭐ 핵심!','info rare core',0,22),320);
  const tag=el.querySelector('.tag');if(tag){tag.classList.remove('pop');void tag.offsetWidth;tag.classList.add('pop');}
  el.classList.add('revealed','rk'+rk);
}
/* 영웅 이상은 떨면서 힘을 모은 뒤 뒤집힌다 */
async function flipCard(el,c,isNew){
  if(el.classList.contains('open')||el.dataset.busy)return;
  el.dataset.busy=1;
  const rk=rankOf(c);
  if(rk>=3&&!REDUCED){el.classList.add('charge');if(rk===4)el.classList.add('big');await sleep(rk===4?1300:750);el.classList.remove('charge','big');}
  el.classList.add('open');el.classList.remove('glow-C','glow-U','glow-R','glow-E','glow-L');
  await sleep(REDUCED?0:260);
  revealEffect(el,c,isNew);
  delete el.dataset.busy;
}
const packArtHTML=pk=>`<div class="pack big" style="background:${pk.bg};box-shadow:0 8px 0 ${pk.sh},0 14px 30px #0006"><div class="pm">${pk.dex.map(n=>`<img class="spr" src="${spr(n)}" alt="">`).join('')}</div><div class="pt" style="text-shadow:0 2px 0 ${pk.sh}">${pk.name}</div><div class="ps">눌러서 뜯기</div></div>`;
/* 여러 팩 한번에: 희귀 이상 · 포일 · 새 핵심 카드만 한 장씩 뒤집고, 나머지는 앞면으로 모아 보여 준다 */
function revealMany(res,pid,n){
  const L=$('#layer'),pk=packOf(pid||SAVE.pack);
  const best=res.reduce((m,r)=>Math.max(m,rankOf(CARDS[r.id])),0),bc=RCOLOR[RORDER[best]];
  const hot=r=>rankOf(CARDS[r.id])>=2||r.fin||(r.isNew&&CARDS[r.id].core);
  const hi=res.filter(hot).sort((a,b)=>rankOf(CARDS[a.id])-rankOf(CARDS[b.id])||(a.fin?1:0)-(b.fin?1:0));
  const rest=res.filter(r=>!hot(r)).sort((a,b)=>rankOf(CARDS[b.id])-rankOf(CARDS[a.id])||(b.isNew?1:0)-(a.isNew?1:0));
  const tag=(r,c)=>r.fin?`<span class="tag fintag">${finOf(r.fin).i} ${finOf(r.fin).n}${r.isNew?' · NEW':''}</span>`:c.core&&r.isNew?'<span class="tag core">⭐ 핵심 NEW</span>':r.isNew?'<span class="tag">NEW</span>':r.dust?`<span class="tag dust">✨+${r.dust}${r.coin?` 🪙+${r.coin}`:''}</span>`:'';
  L.innerHTML=`<div class="opening many"><div class="sum">${pk.name} ×${n}</div>
    <div class="stage" style="--g:${bc}">${packArtHTML(pk)}<b class="xn">×${n}</b></div>
    <div class="row" hidden>${hi.map((r,i)=>{const c=CARDS[r.id];return `<div class="flip glow-${c.r}" data-i="${i}"><div class="rays" style="--rc:${RCOLOR[c.r]}"></div><div class="in"><div class="bk"></div><div class="fr">${tag(r,c)}${cardFace(c,{w:100,fin:r.fin})}</div></div></div>`;}).join('')}</div>
    <button type="button" class="wide" id="flipAll" hidden>모두 뒤집기</button>
    <div class="restbox" hidden><h4>나머지 ${rest.length}장</h4><div class="mgrid">${rest.map(r=>{const c=CARDS[r.id];return `<div class="mc" data-id="${c.id}">${r.isNew?'<i class="nw">NEW</i>':''}${cardFace(c,{w:62,fin:r.fin})}</div>`;}).join('')}</div></div></div>`;
  const op=L.querySelector('.opening'),stage=L.querySelector('.stage'),pack=stage.querySelector('.pack'),row=L.querySelector('.row'),all=L.querySelector('#flipAll'),sum=L.querySelector('.sum'),restbox=L.querySelector('.restbox');
  const flips=[...L.querySelectorAll('.flip')];let torn=false,done=false;
  L.querySelectorAll('.mc').forEach(el=>holdable(el,()=>peekCard(el.dataset.id),()=>peekCard(el.dataset.id)));
  const finish=()=>{if(done)return;done=true;restbox.hidden=false;
    if(!REDUCED)restbox.querySelectorAll('.mc').forEach((el,k)=>el.animate([{transform:'scale(.4)',opacity:0},{transform:'none',opacity:1}],{duration:260,delay:Math.min(k*25,700),easing:'cubic-bezier(.2,1.4,.4,1)',fill:'backwards'}));
    const news=res.filter(r=>r.isNew).length,dust=res.reduce((s,r)=>s+r.dust,0),dcoin=res.reduce((s,r)=>s+(r.coin||0),0),fins=res.filter(r=>r.fin),cnt={};res.forEach(r=>{const k=CARDS[r.id].r;cnt[k]=(cnt[k]||0)+1;});
    sum.innerHTML=`${n}팩 · ${res.length}장 · 새 카드 <b>${news}</b>장${fins.length?` · ${fins.map(r=>finOf(r.fin).i).join('')} 포일 ${fins.length}장`:''}<br><span class="rc">${[...RORDER].reverse().filter(k=>cnt[k]).map(k=>`<i style="color:${RCOLOR[k]}">${RARITY[k].m}${RARITY[k].n} ${cnt[k]}</i>`).join(' ')}</span>${dust?`<br>중복 카드는 ✨가루 +${dust}${dcoin?` · 🪙 +${dcoin}`:''}`:''}${SAVE.tickets?`<br>🎫 남은 팩 티켓 ${SAVE.tickets}개`:''}`;
    all.hidden=false;all.disabled=false;all.textContent='확인';all.onclick=()=>{closeLayer();showHome('packs');};
    if(SAVE.tickets>=2){const m=document.createElement('button');m.type='button';m.className='wide red';const k=Math.min(MANY_MAX,SAVE.tickets);m.textContent=`🎫 ${k}팩 더 (${packOf(SAVE.pack).name})`;
      m.onclick=()=>{const k=Math.min(MANY_MAX,SAVE.tickets);if(k<2)return;SAVE.tickets-=k;const rr=[];for(let i=0;i<k;i++)rr.push(...openPack(SAVE.pack));revealMany(rr,SAVE.pack,k);};all.after(m);}
  };
  const flip=async el=>{const r=hi[+el.dataset.i];if(el.classList.contains('open'))return;await flipCard(el,CARDS[r.id],r.isNew);if(r.fin)finBurst(el,r.fin);if(L.querySelectorAll('.flip.open').length===hi.length)finish();};
  const tear=async()=>{if(torn)return;torn=true;SND.tear();pack.classList.add('charging','b'+best);
    await sleep(REDUCED?0:900+best*200);
    const r=pack.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    flash(best>=4?'legend':best>=3?'epic':'white');ring(x,y,bc,320);particles(x,y,bc,30+best*10,170);particles(x,y,'#fff',18,130);if(best>=4)confetti(60);
    stage.hidden=true;
    if(!hi.length){finish();return;}
    row.hidden=false;all.hidden=false;sum.innerHTML=`희귀 이상 · 포일 · 새 핵심 카드 <b>${hi.length}</b>장! 눌러서 뒤집으세요<br><span class="hint">나머지 ${rest.length}장은 다 뒤집으면 보여요</span>`;
    flips.forEach((el,k)=>{const b=el.getBoundingClientRect();if(!REDUCED)el.animate([{transform:`translate(${x-b.left-b.width/2}px,${y-b.top-b.height/2}px) scale(.3)`,opacity:0},{opacity:1,offset:.3},{transform:'none',opacity:1}],{duration:520,delay:Math.min(k*70,900),easing:'cubic-bezier(.2,1.3,.4,1)',fill:'backwards'});});
  };
  pack.onclick=tear;
  setTimeout(()=>{if(!torn){const ps=stage.querySelector('.ps');if(ps)ps.textContent='눌러서 뜯기 ↓';}},1200);
  flips.forEach(el=>holdable(el,async()=>{if(!el.classList.contains('open'))await flip(el);peekCard(hi[+el.dataset.i].id);},()=>{if(el.classList.contains('open'))peekCard(hi[+el.dataset.i].id);else flip(el);}));
  all.onclick=async()=>{if(done)return;all.disabled=true;for(const el of flips){if(!el.classList.contains('open')){await flip(el);await sleep(REDUCED?0:140);}}};
}
function revealPack(res,pid){
  const L=$('#layer'),pk=packOf(pid||SAVE.pack);
  const best=res.reduce((m,r)=>Math.max(m,rankOf(CARDS[r.id])),0),bc=RCOLOR[RORDER[best]];
  L.innerHTML=`<div class="opening"><div class="sum">${pk.name}</div>
    <div class="stage" style="--g:${bc}">${packArtHTML(pk)}</div>
    <div class="row" hidden>${res.map((r,i)=>{const c=CARDS[r.id];return `<div class="flip glow-${c.r}" data-i="${i}"><div class="rays" style="--rc:${RCOLOR[c.r]}"></div><div class="in"><div class="bk"></div><div class="fr">${r.fin?`<span class="tag fintag">${finOf(r.fin).i} ${finOf(r.fin).n}${r.isNew?' · NEW':''}</span>`:c.core&&r.isNew?'<span class="tag core">⭐ 핵심 NEW</span>':r.isNew?'<span class="tag">NEW</span>':r.dust?`<span class="tag dust">✨+${r.dust}${r.coin?` 🪙+${r.coin}`:''}</span>`:''}${cardFace(c,{w:100,fin:r.fin})}</div></div></div>`;}).join('')}</div>
    <button type="button" class="wide" id="flipAll" hidden>모두 뒤집기</button></div>`;
  const stage=L.querySelector('.stage'),pack=stage.querySelector('.pack'),row=L.querySelector('.row'),all=L.querySelector('#flipAll'),sum=L.querySelector('.sum');
  const flips=[...L.querySelectorAll('.flip')];
  let opened=0,torn=false;
  const finish=()=>{
    const news=res.filter(r=>r.isNew).length,dust=res.reduce((s,r)=>s+r.dust,0),dcoin=res.reduce((s,r)=>s+(r.coin||0),0),cores=res.filter(r=>r.isNew&&CARDS[r.id].core).length,fins=res.filter(r=>r.fin);
    const top=res.map(r=>CARDS[r.id]).sort((a,b)=>rankOf(b)-rankOf(a))[0];
    sum.innerHTML=`최고: <b style="color:${RCOLOR[top.r]};font-weight:normal">${RARITY[top.r].m} ${top.name}</b><br>새 카드 ${news}장${cores?` (⭐핵심 ${cores}장!)`:''}${fins.length?` · ${fins.map(r=>finOf(r.fin).i).join('')} 포일 ${fins.length}장`:''}${dust?` · 중복 카드는 ✨가루 +${dust}${dcoin?` · 🪙 +${dcoin}`:''}`:''}${SAVE.tickets?`<br>🎫 남은 팩 티켓 ${SAVE.tickets}개`:''}`;
    all.textContent='확인';all.onclick=()=>{closeLayer();showHome('packs');};
    if(SAVE.tickets>0){const m=document.createElement('button');m.type='button';m.className='wide red';m.textContent=`🎫 한 팩 더 (${packOf(SAVE.pack).name}, 티켓 ${SAVE.tickets}개)`;
      m.onclick=()=>{if(SAVE.tickets<=0)return;SAVE.tickets--;revealPack(openPack(SAVE.pack),SAVE.pack);};all.before(m);}
  };
  const flip=async(el)=>{const r=res[+el.dataset.i];if(el.classList.contains('open'))return;await flipCard(el,CARDS[r.id],r.isNew);if(r.fin)finBurst(el,r.fin);opened=L.querySelectorAll('.flip.open').length;if(opened===res.length&&!all.dataset.done){all.dataset.done=1;finish();}};
  const tear=async()=>{
    if(torn)return;torn=true;
    // 좋은 카드가 들었을수록 오래, 세게 흔들리며 그 등급 색으로 빛난다
    SND.tear();pack.classList.add('charging','b'+best);
    await sleep(REDUCED?0:700+best*180);
    const r=pack.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    flash(best>=4?'legend':best>=3?'epic':'white');ring(x,y,bc,300);particles(x,y,bc,24+best*8,160);particles(x,y,'#fff',14,120);
    if(best>=4)confetti(50);
    stage.hidden=true;row.hidden=false;all.hidden=false;sum.innerHTML='카드를 눌러 뒤집으세요<br><span class="hint">뒤집은 카드를 누르거나 꾹 누르면 능력을 볼 수 있어요</span>';
    // 카드가 팩 자리에서 날아와 펼쳐진다
    flips.forEach((el,k)=>{const b=el.getBoundingClientRect();
      if(!REDUCED)el.animate([{transform:`translate(${x-b.left-b.width/2}px,${y-b.top-b.height/2}px) scale(.3) rotate(${(k-2)*14}deg)`,opacity:0},{opacity:1,offset:.3},{transform:'none',opacity:1}],{duration:520,delay:k*90,easing:'cubic-bezier(.2,1.3,.4,1)',fill:'backwards'});});
  };
  pack.onclick=tear;
  setTimeout(()=>{if(!torn)stage.querySelector('.ps').textContent='눌러서 뜯기 ↓';},1200);
  flips.forEach(el=>holdable(el,async()=>{if(!el.classList.contains('open'))await flip(el);peekCard(res[+el.dataset.i].id);},()=>{if(el.classList.contains('open'))peekCard(res[+el.dataset.i].id);else flip(el);}));
  all.onclick=async()=>{all.disabled=true;for(const el of flips){if(!el.classList.contains('open')){await flip(el);await sleep(REDUCED?0:160);}}all.disabled=false;};
}

