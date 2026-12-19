/* ---------- 타격감: 숫자 · 파편 · 충격파 · 화면 흔들림 · 번쩍임 · 쓰러짐 · 등장 ---------- */
const BIG_HIT=5,HUGE_HIT=7;
function particles(x,y,color,n,spread=70){
  if(REDUCED)return;
  const layer=$('#fx');
  for(let i=0;i<n;i++){
    const p=document.createElement('i');p.className='spark';p.style.left=x+'px';p.style.top=y+'px';p.style.background=color;
    const sz=4+Math.random()*6;p.style.width=p.style.height=sz+'px';
    layer.append(p);
    const ang=Math.random()*Math.PI*2,dist=spread*(.4+Math.random()*.8);
    p.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(ang)*dist}px),calc(-50% + ${Math.sin(ang)*dist+20}px)) scale(.3) rotate(${Math.random()*360}deg)`,opacity:0}],
      {duration:500+Math.random()*350,easing:'cubic-bezier(.2,.7,.3,1)'}).finished.then(()=>p.remove(),()=>p.remove());
  }
}
/* 타입별 타격 이펙트: 모양 · 색 · 움직임이 타입마다 다르다 */
const TYPE_FX={
  '불꽃':{c:['#ff5a1f','#ffb21f','#ffe066'],s:'blob',m:'rise'},'물':{c:['#3fa9f5','#8fd3ff','#fff'],s:'drop',m:'splash'},'얼음':{c:['#bff0ff','#ffffff','#7fd8ff'],s:'shard',m:'burst'},
  '풀':{c:['#4cc35a','#9be36b','#2e8b3e'],s:'leaf',m:'swirl'},'전기':{c:['#ffe600','#fff7a8'],s:'spark',m:'burst',bolt:1},'에스퍼':{c:['#ff6fae','#ffb3d6'],s:'ringw',m:'wave'},
  '고스트':{c:['#7a5bbf','#3b2a63','#b49cff'],s:'blob',m:'rise'},'악':{c:['#3a2f4a','#6b5a7f'],s:'blob',m:'burst'},'격투':{c:['#ffffff','#ffd0b0','#e0603a'],s:'star',m:'burst'},
  '바위':{c:['#a38b5e','#7a6640','#c8b38a'],s:'square',m:'fall'},'땅':{c:['#c8a060','#8a6a3a'],s:'square',m:'fall'},'독':{c:['#a259d9','#d39cff','#6a2c9a'],s:'bubble',m:'rise'},
  '강철':{c:['#d6dde6','#9aa7b6','#ffffff'],s:'spark',m:'burst'},'드래곤':{c:['#6a5cff','#a99bff','#ff6fd8'],s:'blob',m:'swirl'},'벌레':{c:['#9bc23a','#cfe86b'],s:'dot',m:'burst'},
  '노말':{c:['#ffffff','#e8e0c8'],s:'star',m:'burst'},'비행':{c:['#cfe6ff','#ffffff'],s:'leaf',m:'swirl'},'페어리':{c:['#ffb3e6','#fff0fa'],s:'star',m:'rise'}};
function typeBurst(x,y,type,dmg){
  const T=TYPE_FX[type];if(!T||REDUCED)return;
  const layer=$('#fx'),n=Math.min(26,6+dmg*3);
  if(T.bolt){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class','bolt');s.style.left=(x-30)+'px';s.style.top=(y-160)+'px';
    let px=30,d='M30 0';for(let k=1;k<=6;k++){px=30+(k%2?1:-1)*(8+Math.random()*12);d+=` L${px} ${k*27}`;}d+=' L30 165';
    s.innerHTML=`<path d="${d}" stroke="#fff7a8" stroke-width="7" fill="none" stroke-linejoin="bevel"/><path d="${d}" stroke="#ffe600" stroke-width="3" fill="none"/>`;
    layer.append(s);s.animate([{opacity:1},{opacity:1,offset:.5},{opacity:0}],{duration:380}).finished.then(()=>s.remove());}
  if(T.s==='ringw'){for(let k=0;k<3;k++){const r=document.createElement('i');r.className='psy';r.style.left=x+'px';r.style.top=y+'px';r.style.borderColor=T.c[k%T.c.length];layer.append(r);
    r.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:.9},{transform:'translate(-50%,-50%) scale(2.4)',opacity:0}],{duration:600,delay:k*110,easing:'ease-out',fill:'backwards'}).finished.then(()=>r.remove());}return;}
  for(let i=0;i<n;i++){
    const e=document.createElement('i');e.className='tfx '+T.s;e.style.left=x+'px';e.style.top=y+'px';const col=T.c[i%T.c.length];e.style.setProperty('--col',col);
    const sz=(T.s==='dot'?4:7)+Math.random()*(T.s==='square'?9:7);e.style.width=e.style.height=sz+'px';layer.append(e);
    const a=Math.random()*Math.PI*2,r=40+Math.random()*(50+dmg*6);let kf;
    if(T.m==='rise')kf=[{transform:'translate(-50%,-50%) scale(.6)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r*.5}px),calc(-50% - ${60+Math.random()*70}px)) scale(1.3)`,opacity:0}];
    else if(T.m==='fall')kf=[{transform:`translate(calc(-50% + ${Math.cos(a)*30}px),calc(-50% - ${50+Math.random()*40}px)) rotate(0)`,opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r*.6}px),calc(-50% + ${20+Math.random()*30}px)) rotate(${Math.random()*360}deg)`,opacity:0}];
    else if(T.m==='splash')kf=[{transform:'translate(-50%,-50%)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% - ${Math.abs(Math.sin(a))*r*.8}px))`,opacity:1,offset:.5},{transform:`translate(calc(-50% + ${Math.cos(a)*r*1.3}px),calc(-50% + ${30}px))`,opacity:0}];
    else if(T.m==='swirl')kf=[{transform:'translate(-50%,-50%) rotate(0)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a+1.5)*r}px),calc(-50% + ${Math.sin(a+1.5)*r}px)) rotate(${200+Math.random()*300}deg)`,opacity:0}];
    else kf=[{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r}px)) scale(.4) rotate(${Math.random()*180}deg)`,opacity:0}];
    e.animate(kf,{duration:520+Math.random()*380,easing:'cubic-bezier(.2,.7,.3,1)'}).finished.then(()=>e.remove());
  }
}
function ring(x,y,color,size){
  if(REDUCED)return;
  const r=document.createElement('i');r.className='ring';r.style.left=x+'px';r.style.top=y+'px';r.style.borderColor=color;
  $('#fx').append(r);
  r.animate([{width:'10px',height:'10px',opacity:1},{width:size+'px',height:size+'px',opacity:0}],{duration:420,easing:'ease-out'}).finished.then(()=>r.remove(),()=>r.remove());
}
/* 손패를 화면 폭에 맞춰 겹친다 — 옆으로 밀어야 보이는 카드가 없게 */
function fitBattleHand(){const el=$('#hand'),b=el.querySelectorAll(':scope>button'),n=b.length;el.classList.toggle('fit',n>1);if(n<2)return;
  const cw=b[0].offsetWidth||80,w=el.clientWidth-20,step=Math.min(cw+8,(w-cw)/(n-1));el.style.setProperty('--hov',Math.min(8,step-cw)+'px');}
function shake(power){UI.shake($('#game'),Math.min(14,power),{k3:.6,k3y:.3,k4:.4,dur:320+power*12,easing:'ease-out'});}
function flash(kind){
  if(REDUCED)return;
  const f=$('#flash');f.className=kind;void f.offsetWidth;f.classList.add('go');
}
function shatter(r){
  const x=r.left+r.width/2,y=r.top+r.height/2;
  particles(x,y,'#fbf5e6',14,90);particles(x,y,'#bcb39a',8,60);
  if(!REDUCED){const g=document.createElement('div');g.className='ghost';g.style.left=r.left+'px';g.style.top=r.top+'px';g.style.width=r.width+'px';g.style.height=r.height+'px';
    $('#fx').append(g);g.animate([{opacity:.9,transform:'scale(1)'},{opacity:0,transform:'scale(1.25) rotate(4deg)'}],{duration:450,easing:'ease-out'}).finished.then(()=>g.remove(),()=>g.remove());}
  floatText(x,y,'기절!','info ko',0);
}
function floatText(x,y,text,cls,delay,size){UI.float($('#fx'),text,{cls:'float '+cls,x,y,delay:delay+'ms',size,life:1700+delay});}
function spawnFx(list,rects,dexOf={}){
  const count={};let maxHit=0,faceHit=0,se=false;
  for(const f of list){
    const el=document.querySelector(`#game [data-t="${f.target}"]`);
    const r=el?el.getBoundingClientRect():rects[f.target];if(!r)continue;
    const x=r.left+r.width/2,y=r.top+r.height/2;
    const k=count[f.target]=(count[f.target]||0)+1,delay=(k-1)*120;
    const dmg=f.data&&f.data.dmg||0;
    if(dmg){
      const color=(f.data.type&&TYPE_COLOR[f.data.type])||(f.data.face?'#ff7a5c':'#fff4d6');
      const size=Math.min(64,26+dmg*4);
      floatText(x,y+(k-1)*22,f.text,(f.cls||'')+(dmg>=HUGE_HIT?' huge':dmg>=BIG_HIT?' big':''),delay,size);
      if(dmg>=HUGE_HIT)floatText(x,y-46,'강타!','info strong',delay+60);
      if(f.data.type&&TYPE_FX[f.data.type]){typeBurst(x,y,f.data.type,dmg);particles(x,y,color,Math.min(10,2+dmg),40+dmg*6);}else particles(x,y,color,Math.min(22,4+dmg*2),50+dmg*8);
      ring(x,y,color,60+dmg*14);
      maxHit=Math.max(maxHit,dmg);if(f.data.face)faceHit=Math.max(faceHit,dmg-(f.data.armor||0));if(f.data.se)se=true;
      if(el){el.classList.remove('hit','hitbig');void el.offsetWidth;el.classList.add(dmg>=BIG_HIT?'hitbig':'hit');}
    }else{
      floatText(x,y+(k-1)*22,f.text,f.cls,delay);
      if(f.data&&f.data.evolve){SND.cry(boardDex()[f.target]);ring(x,y,'#ffd86b',150);particles(x,y,'#ffd86b',16,80);if(el){el.classList.remove('evo-glow');void el.offsetWidth;el.classList.add('evo-glow');}}
      else if(f.cls==='heal'){particles(x,y,'#8ff0a6',6,40);}
    }
  }
  if(faceHit>0)SND.face();else if(maxHit>0)SND.hit(maxHit,se);
  if(list.some(f=>f.cls==='heal'&&!(f.data&&f.data.dmg)))SND.heal();
  if(maxHit>=BIG_HIT)shake(maxHit);
  if(faceHit>=BIG_HIT)flash('hurt');else if(maxHit>=HUGE_HIT)flash(se?'se':'white');
  // 쓰러진 포켓몬: 그리기 전에는 있었는데 지금 없는 카드
  for(const t in rects){if(t.startsWith('u:')&&!document.querySelector(`#game [data-t="${t}"]`)){shatter(rects[t]);SND.faint(dexOf[t]);}}
  // 새로 나온 포켓몬: 떨어지듯 등장
  document.querySelectorAll('#game .unit').forEach(el=>{if(!rects[el.dataset.t]){el.classList.add('enter');SND.cry(boardDex()[el.dataset.t]);const r=el.getBoundingClientRect();setTimeout(()=>{ring(r.left+r.width/2,r.top+r.height*.8,'#fbf5e6',110);},REDUCED?0:260);}});
}
/* 상태를 바꾸는 모든 동작은 이 함수를 거친다: 바꾸기 → 다시 그리기 → 효과 */
function act(fn){const g=G,rects=snapshotRects(),dexOf=boardDex();const r=fn();const list=G.fx;G.fx=[];render();spawnFx(list,rects,dexOf);
  if(G.puzzle&&!G.over)puzzleJudge('act');
  if(G.lastEvent){const e=G.lastEvent;G.lastEvent=null;setTimeout(()=>{if(G===g)banner(e.text);},700);}
  if(G.over)setTimeout(()=>{if(G===g)showResult();},900);return r;}
/* 돌진: 공격력이 클수록 뒤로 크게 젖혔다가 세게 부딪친다 */
async function lunge(fromT,toT){
  const a=document.querySelector(`#game [data-t="${fromT}"]`),b=document.querySelector(`#game [data-t="${toT}"]`);
  if(!a||!b||REDUCED)return;
  const f=findUnit(+fromT.slice(2)),power=f?atkOf(f.u):0,strong=power>=BIG_HIT;
  const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();
  const dx=(rb.left+rb.width/2-ra.left-ra.width/2)*.78,dy=(rb.top+rb.height/2-ra.top-ra.height/2)*.78;
  a.style.zIndex=5;
  const frames=strong
    ?[{transform:'none'},{transform:`translate(${-dx*.12}px,${-dy*.12}px) scale(1.12) rotate(${dx>0?-6:6}deg)`,filter:'brightness(1.5)',offset:.35},{transform:`translate(${dx}px,${dy}px) scale(1.15)`,filter:'brightness(1.2)',offset:.6},{transform:'none',filter:'none'}]
    :[{transform:'none'},{transform:`translate(${dx}px,${dy}px) scale(1.08)`,offset:.55},{transform:'none'}];
  await a.animate(frames,{duration:strong?620:380,easing:'ease-in-out'}).finished.catch(()=>{});
  a.style.zIndex='';
}
function banner(text){if(text==='내 턴!')SND.turn();const b=$('#banner');b.textContent=text;b.classList.remove('show');void b.offsetWidth;b.classList.add('show');}
function currentTargets(){if(G.pending)return G.pending.targets;if(G.sel)return attackTargets('me',G.sel);return[];}
function unitHTML(u,side){
  const c=CARDS[u.id],hp=hpOf(u);
  const myTurn=G.turn==='me'&&!G.busy&&!G.over;
  const isT=currentTargets().includes('u:'+u.uid);
  let m=0;
  if(isT&&G.sel)m=previewMod(G.sel,u.uid);
  if(isT&&G.pending&&G.pending.type)m=typeMod(G.pending.type,c.type);
  const eff=m<=-99?'<span class="eff no">안 통함 0</span>':m>0?`<span class="eff se">효과 굉장 +${m}</span>`:'';
  const cls=['unit'];if(side==='me'&&shownFin(c.id))cls.push('ufin-'+shownFin(c.id));
  if(has(u,'taunt'))cls.push('taunt');if(u.shield)cls.push('shield');if(PA.hidden(u))cls.push('stealth');if(u.frozen||u.iced)cls.push('frozen');
  if(side==='me'&&myTurn&&!G.sel&&!G.pending&&canAttack(u))cls.push('ready');
  if(G.sel===u.uid)cls.push('sel');if(isT)cls.push('tgt');
  const kws=[];if(PA.hidden(u))kws.push(['잠복','h']);if(has(u,'tough'))kws.push(['강철','t']);if(has(u,'windfury'))kws.push(['연속','']);if(has(u,'taunt'))kws.push(['도발','']);if(has(u,'charge'))kws.push(['신속','']);if(has(u,'poison'))kws.push(['맹독','p']);if(has(u,'rage'))kws.push(['근성','r']);if(has(u,'chill'))kws.push(['냉기','c']);if(u.shield)kws.push(['튼튼','s']);
  return `<button type="button" class="${cls.join(' ')}" style="--tc:${TYPE_COLOR[c.type]}" data-t="u:${u.uid}" aria-label="${c.name} 공격 ${atkOf(u)} 체력 ${hp}">
    ${eff}<span class="tchip" style="background:${TYPE_COLOR[c.type]}">${c.type}</span>
    ${u.tool?`<span class="tool">${artHTML(CARDS[u.tool]).replace('spr item','')}</span>`:''}
    ${u.sick&&side===G.turn&&!u.tool?'<span class="zz">zZ</span>':''}${u.frozen||u.iced?'<span class="ice">❄</span>':''}
    ${side==='me'&&shownFin(c.id)==='anim'?animImg(c,118):`<img class="spr" src="${spr(c.dex)}" alt="">`}
    <span class="kws">${kws.map(([k,x])=>`<span class="kw ${x}">${k}</span>`).join('')}</span>
    <span class="stat a${atkOf(u)>c.atk?' up':''}">${atkOf(u)}</span><span class="stat h${u.dmg>0?' hurt':''}${maxHpOf(u)>c.hp&&!u.dmg?' up':''}">${hp}</span>
  </button>`;
}
function render(){
  const me=G.me,ai=G.ai;
  $('#hpAi').textContent=Math.max(0,ai.hp);$('#hpMe').textContent=Math.max(0,me.hp);
  for(const [el,p] of [['#armorAi',ai],['#armorMe',me]]){const a=$(el);a.hidden=!p.armor;a.textContent='🛡'+p.armor;}
  const aiSk=PA.SKILLS[ai.skill]||PA.SKILLS.neutral;
  $('#nameAi').innerHTML=G.adv?`${ai.name}<small>📖 ${G.gym.title}${G.puzzle?' · 퍼즐':` · ${aiSk.icon}${aiSk.n}`}</small>`:`${ai.name}<small>${G.gym.title} · ${G.arena?'🎟️ 아레나':`★${G.level||1} ${PA.LEVELS[(G.level||1)-1].n}`} · ${aiSk.icon}${aiSk.n}</small>`;
  $('#nameMe').innerHTML=`나<small>${esc(G.deckName)} · 덱 ${me.deck.length}${me.supporterUsed&&G.turn==='me'?' · <span class="sup">서포터 씀</span>':''}</small>`;
  if(!G.ui){ // 대전마다 한 번: 초상화와 필드 색
    const lead=G.adv&&G.adv.lead?{dex:G.adv.lead}:deckLead(SAVE.decks[SAVE.active]);
    $('#avaAi').innerHTML=leaderImg(G.gym,'tr');
    $('#avaMe').innerHTML=lead?`<img class="spr" src="${spr(lead.dex)}" alt="">`:'';
    $('#avaAi').style.setProperty('--c',conceptColor(G.gym.concept));$('#avaMe').style.setProperty('--c',conceptColor(deckConcept(SAVE.decks[SAVE.active])));
    $('#boardAi').style.setProperty('--tint',conceptColor(G.gym.concept));$('#boardMe').style.setProperty('--tint',conceptColor(deckConcept(SAVE.decks[SAVE.active])));
    G.ui=true;
  }
  const pips=p=>{let h='';for(let i=0;i<Math.max(p.maxMana,p.mana);i++)h+=`<i class="${i<p.mana?'on':''}"></i>`;return h;};
  $('#pipsAi').innerHTML=pips(ai);$('#manaAi').textContent=`${Math.max(0,ai.mana)}/${Math.max(0,ai.maxMana)}`;
  $('#pipsMe').innerHTML=pips(me);$('#manaMe').textContent=me.mana;
  $('#handAi').innerHTML=`${'<i></i>'.repeat(ai.hand.length)}<span>손패 ${ai.hand.length} · 덱 ${ai.deck.length}</span>`;
  const slots=n=>'<span class="slot" aria-hidden="true"></span>'.repeat(Math.max(0,MAX_BOARD-n));
  $('#boardAi').innerHTML=ai.board.map(u=>unitHTML(u,'ai')).join('')+slots(ai.board.length);
  $('#boardMe').innerHTML=me.board.map(u=>unitHTML(u,'me')).join('')+slots(me.board.length);
  $('#hand').innerHTML=me.hand.length?me.hand.map((h,i)=>{
    const c=CARDS[h.id],chk=G.turn==='me'?playCheck('me',i):{ok:false};
    return `<button type="button" data-hand="${i}" aria-label="${c.name}, 마나 ${c.cost}">${cardFace(c,{cost:PA.costOf(h),cls:chk.ok&&!G.busy&&!G.over?'can':PA.costOf(h)>me.mana?'cant':''})}</button>`;
  }).join(''):'<span class="empty">손패가 비었어요</span>';
  $("#hand").classList.toggle("tight",me.hand.length>5);fitBattleHand();
  const tg=currentTargets();
  $('#faceAi').classList.toggle('tgt',tg.includes('face:ai'));$('#faceMe').classList.toggle('tgt',tg.includes('face:me'));
  const sb=$('#btnStadium');sb.hidden=!G.stadium;if(G.stadium)sb.textContent=CARDS[G.stadium].art+' '+CARDS[G.stadium].name;
  const st=$('#status');let msg,hot=false;
  if(G.over)msg='대전 종료';
  else if(G.turn!=='me')msg=`${foeTitle()} 생각 중…`;
  else if(G.pending){msg=G.pending.skill?`${G.pending.skill.icon} ${G.pending.skill.n}: 대상을 고르세요`:`${CARDS[G.pending.cardId].name}: ${G.pending.evo?'진화시킬 포켓몬':'대상'}을 고르세요`;hot=true;}
  else if(G.sel){msg=`${CARDS[findUnit(G.sel).u.id].name}: 공격할 대상을 고르세요 · 꾹 누르면 정보`;hot=true;}
  else{
    const canA=me.board.some(canAttack),canP=me.hand.some((h,i)=>h.id!=='coin'&&playCheck('me',i).ok);
    msg=canA?'초록 테두리 포켓몬을 눌러 공격하세요':canP?'초록 테두리 카드를 눌러 내 보세요':'더 할 수 있는 게 없어요. 턴을 끝내세요';
  }
  st.textContent=msg;st.classList.toggle('hot',hot);st.classList.toggle('ai',G.turn!=='me'&&!G.over);
  $('#btnCancel').hidden=!(G.pending||G.sel);
  {const sk=PA.SKILLS[me.skill]||PA.SKILLS.neutral,b=$('#btnSkill'),ok=G.turn==='me'&&!G.busy&&!G.over&&PA.skillCheck('me').ok;
    b.querySelector('.si').textContent=sk.icon;b.querySelector('.sc').textContent=PA.SKILL_COST;b.classList.toggle('ready',ok);b.classList.toggle('used',!!me.skillUsed);
    b.classList.toggle('aim',!!(G.pending&&G.pending.skill));b.title=`${sk.n}: ${sk.text}`;}
  const end=$('#btnEnd');end.disabled=G.turn!=='me'||G.busy||!!G.over;end.textContent=G.over?'종료':G.turn!=='me'?'상대 턴':'턴 종료';
  const nothing=G.turn==='me'&&!me.board.some(canAttack)&&!me.hand.some((h,i)=>h.id!=='coin'&&playCheck('me',i).ok);
  end.classList.toggle('ready',nothing&&!end.disabled);
}
function battleDetail(c,{unit=null,handIdx=null}={}){
  let action='<div class="btns"><button type="button" class="btn" data-close>닫기</button></div>';
  if(handIdx!=null){
    const chk=playCheck('me',handIdx),busy=G.busy||G.turn!=='me';
    const label=c.kind==='pokemon'?(c.from?'진화시키기':'내기'):'사용하기';
    action=`${!chk.ok?`<div class="why">${chk.why}</div>`:chk.warn?`<div class="why">${chk.warn}</div>`:''}
      <div class="btns"><button type="button" class="btn" data-close>닫기</button><button type="button" class="btn go" id="btnPlay" ${chk.ok&&!busy?'':'disabled'}>${label}</button></div>`;
    if(chk.exchange){
      const x=exchangeCheck('me',handIdx);
      const what=x.ok?(x.base?`덱에서 ${J.eul(CARDS[x.base].name)} 가져와요`:`덱에 ${J.i(CARDS[c.from].name)} 없어서 카드 1장을 뽑아요`):x.why;
      action=`<div class="why">${chk.why}</div><button type="button" class="xbtn" id="btnX" ${x.ok&&!busy?'':'disabled'}>↻ 교환 (마나 ${EXCHANGE_COST}) — 이 카드를 덱에 되돌리고 ${what}</button>
        <div class="btns"><button type="button" class="btn" data-close>닫기</button></div>`;
    }
  }
  const mine=unit&&findUnit(unit.uid)&&findUnit(unit.uid).side==='me';
  const status=unit?(unit.iced?'<p class="muted">❄ 얼어 있어서 이번 턴에 공격할 수 없어요.</p>':unit.frozen?'<p class="muted">❄ 얼어붙었어요. 주인의 다음 턴에 공격할 수 없어요.</p>':mine&&unit.sick?'<p class="muted">이번 턴에 나와서 아직 공격할 수 없어요.</p>':mine&&unit.attacks<=0?'<p class="muted">이번 턴에 이미 공격했어요.</p>':''):'';
  const L=openLayer(`<div class="sheet">${infoBlock(c,unit)}${status}${action}</div>`);
  const pb=L.querySelector('#btnPlay');if(pb)pb.onclick=()=>{closeLayer();beginPlay(handIdx);};
  const xb=L.querySelector('#btnX');if(xb)xb.onclick=()=>{closeLayer();act(()=>exchange('me',handIdx));};
}
function beginPlay(i){
  const chk=playCheck('me',i);if(!chk.ok)return;
  const c=CARDS[G.me.hand[i].id];G.sel=null;
  if(!chk.targets){act(()=>playCard('me',i,null));return;}
  if((chk.evo||c.target==='ally-unit')&&chk.targets.length===1){act(()=>playCard('me',i,chk.targets[0]));return;}
  G.pending={handIdx:i,cardId:c.id,targets:chk.targets,evo:!!chk.evo,type:c.kind!=='pokemon'&&c.fx.some(e=>e.k==='dmg')?c.type:null};
  render();
}
function showLog(){openLayer(`<div class="sheet"><h3>대전 기록</h3><div class="loglist">${G.log.slice().reverse().map(l=>`<div class="${l.who||''}">${esc(l.text)}</div>`).join('')}</div><div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);}
function showMenu(){showRules();}
function confirmQuit(){
  if(!G||G.over)return;
  const L=openLayer(`<div class="sheet"><h3>🏳 포기할까요?</h3><p>이번 대전은 <b style="font-weight:normal;color:var(--hp)">패배</b>로 끝나고 코인은 받지 못해요. 지금까지 진행한 일일 미션 기록은 남아요.</p>
    <div class="btns"><button type="button" class="btn" data-close>계속하기</button><button type="button" class="btn go" id="qYes">포기하기</button></div></div>`);
  L.querySelector('#qYes').onclick=()=>{closeLayer();if(!G.over){G.over='lose';G.surrendered=true;G.busy=false;G.log.push({text:'포기했다.',who:'me'});}showResult();};
}
/* 관장: 도트 그림 · 배지 · 대사 (대사는 이 게임용으로 새로 씀) */
const LEADER={
  brock:['brock','회색배지','내 바위처럼 단단한 방어를 뚫을 수 있을까?','훌륭하다! 회색배지를 받아라.','아직 단단함이 부족하군. 다시 오게.'],
  misty:['misty','블루배지','물 타입의 진짜 힘을 보여 줄게!','윽… 인정할게. 블루배지야!','다음엔 좀 더 시원하게 붙어 보자!'],
  surge:['ltsurge','오렌지배지','짜릿하게 해 주지, 꼬마!','오, 대단한데! 오렌지배지다!','전기가 부족했군, 꼬마!'],
  erika:['erika','무지개배지','꽃처럼 차분하게… 하지만 지지는 않아요.','정말 멋진 승부였어요. 무지개배지예요.','다시 피어날 때를 기다릴게요.'],
  koga:['koga','핑크배지','닌자의 독을 피할 수 있겠나?','졌다… 핑크배지를 가져가라.','독은 천천히 스며드는 법이지.'],
  sabrina:['sabrina','골드배지','네 다음 수는 이미 보여.','예지가 빗나갔네… 골드배지야.','역시 내 예지대로군.'],
  blaine:['blaine','크림슨배지','우오오! 뜨겁게 가 보자고!','다 타 버렸군! 크림슨배지다!','불꽃이 아직 약하구먼!'],
  giovanni:['giovanni','그린배지','로켓단 보스의 힘, 보여 주지.','…훌륭하군. 그린배지를 주겠다.','아직 멀었다.'],
  blue:['blue','챔피언','기다렸다! 내가 관동 최강이야!','말도 안 돼… 네가 진짜 챔피언이야!','흥, 아직 나한텐 안 돼!'],
  league:['blue','챔피언','',''],league2:['lance','챔피언','',''],
  will:['will','사천왕','내 예지 속에 네 패배가 보여.','…예지가 빗나갔군. 앞으로 가.','후후, 보이는 대로군.'],
  koga2:['koga','사천왕','닌자의 길은 이제 사천왕의 길. 각오해라.','훌륭하다… 다음 방으로 가라.','독은 결코 서두르지 않지.'],
  bruno2:['bruno','사천왕','다시 단련한 근육, 받아 봐라! 우하!','강해졌구나… 다음으로!','아직 근성이 모자라!'],
  karen:['karen','사천왕','강한 포켓몬, 약한 포켓몬… 그건 사람이 정한 것일 뿐이야.','좋아하는 포켓몬과 함께 이겼구나. 가 봐.','좋아하는 포켓몬을 더 믿어 봐.'],
  lance2:['lance','챔피언','기다리고 있었다. 성도의 챔피언으로서 상대하마!','…네가 새로운 챔피언이다!','드래곤의 벽은 높다.'],
  lorelei:['lorelei','사천왕','내 얼음 앞에서 얼어붙지 않도록 조심해.','후훗, 제법이네. 다음으로 가.','차갑게 식어 버렸네.'],
  bruno:['bruno','사천왕','단련한 근육으로 상대해 주마! 우하!','크윽… 다음 방으로 가라!','근성이 부족하다!'],
  agatha:['agatha','사천왕','늙었다고 얕보면 큰코다친단다.','호호, 오박사가 아낄 만하구나.','유령에게 홀렸구먼.'],
  lance:['lance','사천왕','드래곤은 전설의 포켓몬이다. 각오해라!','…졌다. 챔피언이 기다리고 있다.','드래곤의 힘을 실감했나?'],
  falkner:['falkner','윙배지','비행 포켓몬의 진짜 강함을 보여 주지!','졌다… 윙배지를 가져가.','더 높이 날아올라 봐!'],
  bugsy:['bugsy','인섹트배지','벌레 포켓몬 연구라면 누구에게도 안 져!','연구할 게 더 생겼네. 인섹트배지야!','벌레의 무리를 얕봤지?'],
  whitney:['whitney','레귤러배지','귀여운 포켓몬이 약하다고 생각했지?','흑흑… 레귤러배지 줄게.','에헤헤, 밀탱크 최고!'],
  morty:['morty','팬텀배지','보이지 않는 것을 보는 힘, 느껴 봐.','네 안의 빛이 보였어. 팬텀배지야.','어둠 속에서 길을 잃었구나.'],
  chuck:['chuck','쇼크배지','우오오! 폭포 수련의 성과를 보여 주마!','크하하, 졌다! 쇼크배지다!','수련이 부족하다!'],
  jasmine:['jasmine','스틸배지','저… 강철 포켓몬은 정말 단단해요.','대단해요… 스틸배지예요.','조금 더 단단해지면 다시 와요.'],
  pryce:['pryce','아이스배지','세월이 쌓인 얼음은 쉽게 녹지 않는다.','허허, 젊음이란… 아이스배지다.','아직 겨울을 모르는구먼.'],
  clair:['clair','라이징배지','나는 세계 최강의 드래곤 조련사야!','…인정할게. 라이징배지야.','드래곤 앞에서 무릎 꿇었네!']};
const advImg=s=>s.startsWith('tr:')?trImg(s.slice(3)):spr(+s.slice(4));
const leaderImg=(g,cls='')=>g.img?`<img class="spr ${cls}${g.img.startsWith('mon:')?' advmon':''}" src="${advImg(g.img)}" alt="${g.name}">`:`<img class="spr ${cls}" src="trainers/${(LEADER[g.id]||[g.id])[0]}.png" alt="${g.name}">`;
function showResult(){
  if(G&&G.adv){if(G.over&&!$('#layer .advres')&&!G.advShown){G.advShown=true;advResult();}return;}
  if(G&&G.arena){if(G.over&&!$('#layer .result'))arResult();return;}
  if(!G||!G.over||$('#layer .result'))return;
  const win=G.over==='win',gym=G.gymRef||G.gym,lv=G.level||1;
  if(!G.rewarded){SND.stopBgm();win?SND.win():SND.lose();
    G.rewarded=true;const rw=[];{const lr=SAVE.lossRow||(SAVE.lossRow={}),gk=(G.gymRef||G.gym).id;if(win)delete lr[gk];else if(G.over==='lose')lr[gk]=(lr[gk]||0)+1;} /* (G3) 연속 패배 수 (새 필드) */
    statLog({m:'cb',g:gym&&gym.id,lv,w:win?1:0,lg:G.run?(G.run.league||'kanto')+(G.run.stage+1):null,sur:G.surrendered?1:0,turn:G.turnNo||null});
    if(G.run){
      const key=G.run.league||'kanto',L5=LG(key),node=LNODE[key],last=G.run.stage===L5.length-1;
      if(win&&!last){const c=WIN_COIN(lv);SAVE.run={league:key,lv,stage:G.run.stage+1};SAVE.coins+=c;rw.push(`🪙 +${c}`,`다음 상대: ${L5[G.run.stage+1].name}`);}
      else if(win&&last){SAVE.run=null;
        if(clOf(node)<lv){if(!clOf(node)){G.newBadge=true;rw.push(key==='johto'?'🏆 성도 챔피언!':'🏆 챔피언!');}SAVE.clears[node.id]=lv;SAVE.tickets+=LEAGUE_TIX(lv);SAVE.coins+=LEAGUE_COIN(lv);rw.push(`★${lv} 첫 제패`,`🎫 카드팩 ${LEAGUE_TIX(lv)}개`,`🪙 +${LEAGUE_COIN(lv)}`);
          if(LEAGUE_FIN[lv]){const lg=G.rewardCard=leagueLegend(lv),F=finOf(lg.fin);rw.push(`🌟 전설 카드 ${CARDS[lg.id].name} · ${F.i}${F.n} 확정`);}}
        else{SAVE.coins+=WIN_COIN(lv)*3;rw.push(`🪙 +${WIN_COIN(lv)*3}`);}}
      else{SAVE.run=null;rw.push(`💔 ${G.run.stage+1}번째 상대에서 탈락 · 처음부터 다시`);
        if(!G.surrendered){SAVE.coins+=ECON.lose;rw.push(`🪙 +${ECON.lose}`);}}
    }else if(win&&(SAVE.clears[gym.id]||0)<lv){
      if(!SAVE.clears[gym.id]){rw.push(`🏅 ${LEADER[gym.id]?LEADER[gym.id][1]:'배지'}`);G.newBadge=true;}
      SAVE.clears[gym.id]=lv;SAVE.badges[gym.id]=true;SAVE.tickets+=GYM_TIX(lv);SAVE.coins+=GYM_COIN(lv);
      rw.push(`★${lv} 첫 클리어`,`🎫 카드팩 ${GYM_TIX(lv)}개`,`🪙 +${GYM_COIN(lv)}`);
    }else if(win){SAVE.coins+=WIN_COIN(lv);rw.push(`🪙 +${WIN_COIN(lv)}`);}
    else if(G.surrendered)rw.push('🏳 포기');
    else{SAVE.coins+=ECON.lose;rw.push(`🪙 +${ECON.lose}`);}
    recordBattle(win);
    const done=missionBattle({win,level:lv,played:G.me.played,stats:G.me.stats});
    done.forEach(t=>rw.push(`📋 미션 완료: ${t}`));
    save();G.rewardText=rw;
  }
  const RL=G.run&&LG(G.run.league),runLast=G.run&&G.run.stage===RL.length-1,title=win?(G.run?(runLast?(G.run.league==='johto'?'성도 리그 제패!':'포켓몬 리그 제패!'):`${G.run.stage+1}승째!`):'승리!'):G.surrendered?'포기':G.over==='draw'?'무승부':'패배…';
  const LD=LEADER[gym.id],line=`${gym.name}: "${LD?(win?LD[3]:LD[4]):(win?'좋은 승부였어!':'다시 도전해 봐!')}"`;
  const newBadge=win&&G.newBadge,badgeHTML=newBadge?`<div class="badgeaward" style="--c:${conceptColor(gym.concept)}"><span class="hex">${G.run?'🏆':CONCEPTS.find(c=>c.id===gym.concept).icon}</span><b>${G.run?(G.run.league==='johto'?'성도 챔피언 등극!':'챔피언 등극!'):(LD?LD[1]:'배지')+' 획득!'}</b></div>`:'';
  const isDefeat=!win&&G.over==='lose'&&!G.run&&!G.surrendered;
  const tipHTML=isDefeat?`<p class="hint" style="margin:4px 0 0">💡 상대 타입에 유리한 덱으로 바꾸거나 낮은 코스트 카드를 늘려 보세요.</p>`:'';
  const L=UI.resultSheet({big:`${title}`,body:`${badgeHTML}<div class="rlead">${leaderImg(gym,'rl')}<img class="spr ra" src="${spr(CARDS[gym.ace].dex)}" alt=""></div><p class="rline">${line}</p>${tipHTML}
    ${G.rewardCard?`<div class="rcard">${cardFace(CARDS[G.rewardCard.id],{fin:G.rewardCard.fin})}${G.rewardCard.isNew?'<i class="nw">NEW</i>':''}</div>`:''}
    <div class="reward">${(G.rewardText||[]).map(r=>`<span>${r}</span>`).join('')}</div>
    `,btnsStyle:'width:100%',btns:`${G.run?`<button type="button" class="btn" id="rHome">홈으로</button>${win&&!runLast?`<button type="button" class="btn go" id="rLeague">다음: ${RL[G.run.stage+1].name} ›</button>`:`<button type="button" class="btn go" id="rLeagueAgain">${win?'리그 다시':'처음부터 다시'}</button>`}`:`<button type="button" class="btn" id="rHome">홈으로</button>${isDefeat?'<button type="button" class="btn" id="rDeck">🗂 덱 바꾸기</button>':''}<button type="button" class="btn${win&&lv<4?'':' go'}" id="rAgain">다시 하기</button>${win&&lv<4?`<button type="button" class="btn go" id="rNext">★${lv+1} 도전</button>`:''}`}`,layer:'result center lock'});
  if(G.rewardCard&&!G.rcShown){G.rcShown=true;setTimeout(()=>finBurst(L.querySelector('.rcard'),G.rewardCard.fin),1300);}
  if(G.newBadge&&!G.badgeShown){G.badgeShown=true;const bz=L.querySelector('.badgeaward');setTimeout(()=>{SND.reveal(4);const r=bz.getBoundingClientRect();ring(r.left+r.width/2,r.top+r.height/2,conceptColor(gym.concept),220);particles(r.left+r.width/2,r.top+r.height/2,'#ffd86b',30,140);confetti(40);},450);}
  L.querySelector('#rHome').onclick=()=>{closeLayer();showHome(win&&SAVE.tickets?'packs':'battle');};
  const rd=L.querySelector('#rDeck');if(rd)rd.onclick=()=>{closeLayer();showHome('decks');};
  const ra=L.querySelector('#rAgain');if(ra)ra.onclick=()=>{closeLayer();startBattle(gym,lv);};
  const rl=L.querySelector('#rLeague');if(rl)rl.onclick=()=>{closeLayer();const s=G.run.stage+1,k=G.run.league;startBattle(LG(k)[s],lv,{league:k,stage:s});};
  const rla=L.querySelector('#rLeagueAgain');if(rla)rla.onclick=()=>{closeLayer();const k=G.run.league||'kanto';SAVE.run={league:k,lv,stage:0};save();startBattle(LG(k)[0],lv,{league:k,stage:0});};
  const nx=L.querySelector('#rNext');if(nx)nx.onclick=()=>{closeLayer();startBattle(gym,lv+1);};
}
/* 입력 */
/* 꾹 누르기(0.45초) = 정보 보기: 공격할 수 있는 내 포켓몬이나, 공격 대상을 고르는 중인 상대 포켓몬도 행동 없이 설명만 본다 */
let holdT=null,holdFired=false,holdXY=[0,0],hdState=null,hdFired=false;
const clearHd=()=>{if(!hdState)return;if(hdState.ghost)hdState.ghost.remove();hdState.el.classList.remove('dragging');
  document.querySelectorAll('#game .drop-hi').forEach(x=>x.classList.remove('drop-hi'));hdState=null;};
$('#game').addEventListener('pointerdown',e=>{
  const hEl=e.target.closest('#hand [data-hand]');
  if(hEl&&G&&G.turn==='me'&&!G.busy&&!G.over){const i=+hEl.dataset.hand,chk=playCheck('me',i);
    if(chk.ok){hdState={el:hEl,i,chk,x0:e.clientX,y0:e.clientY,on:false,ghost:null,pid:e.pointerId};}}
  const el=e.target.closest('[data-t]');holdFired=false;if(!G||!el||!el.dataset.t.startsWith('u:'))return;holdXY=[e.clientX,e.clientY];
  holdT=setTimeout(()=>{holdT=null;const f=findUnit(+el.dataset.t.slice(2));if(!f)return;holdFired=true;if(navigator.vibrate)navigator.vibrate(15);battleDetail(CARDS[f.u.id],{unit:f.u});},450);});
$('#game').addEventListener('pointermove',e=>{
  if(holdT&&Math.hypot(e.clientX-holdXY[0],e.clientY-holdXY[1])>10){clearTimeout(holdT);holdT=null;}
  if(hdState&&e.pointerId===hdState.pid){const dx=e.clientX-hdState.x0,dy=e.clientY-hdState.y0;
    if(!hdState.on&&dy<-12&&Math.abs(dy)>Math.abs(dx)){hdState.on=true;
      const g=hdState.el.cloneNode(true);g.classList.add('drag-ghost');g.style.width=(hdState.el.offsetWidth||72)+'px';
      document.body.appendChild(g);hdState.ghost=g;hdState.el.classList.add('dragging');
      if(hdState.chk.targets)hdState.chk.targets.forEach(t=>{const te=document.querySelector(`#game [data-t="${t}"]`);if(te)te.classList.add('drop-hi');});
      else{const b=$('#boardMe');if(b)b.classList.add('drop-hi');}}
    if(hdState.on&&hdState.ghost){hdState.ghost.style.left=e.clientX+'px';hdState.ghost.style.top=e.clientY+'px';}}});
$('#game').addEventListener('pointerup',e=>{
  if(holdT){clearTimeout(holdT);holdT=null;}
  if(hdState&&e.pointerId===hdState.pid){const st=hdState;clearHd();
    if(st.on){hdFired=true;setTimeout(()=>{hdFired=false;},60);
      const hand=$('#hand'),hr=hand?hand.getBoundingClientRect():{top:innerHeight-120};
      const el=document.elementFromPoint(e.clientX,e.clientY),tEl=el&&el.closest('#game [data-t]'),t=tEl&&tEl.dataset.t;
      if(st.chk.targets){if(t&&st.chk.targets.includes(t)){G.sel=null;G.pending=null;SND.card();act(()=>playCard('me',st.i,t));return;}
        if(e.clientY<hr.top-16){const c=CARDS[G.me.hand[st.i].id];G.sel=null;G.pending={handIdx:st.i,cardId:c.id,targets:st.chk.targets,evo:!!st.chk.evo,type:c.kind!=='pokemon'&&c.fx.some(e=>e.k==='dmg')?c.type:null};render();return;}}
      else if(e.clientY<hr.top-16){G.sel=null;G.pending=null;SND.card();act(()=>playCard('me',st.i,null));return;}}}});
['pointercancel','pointerleave'].forEach(ev=>$('#game').addEventListener(ev,()=>{if(holdT){clearTimeout(holdT);holdT=null;}clearHd();}));
$('#game').addEventListener('contextmenu',e=>{if(e.target.closest('[data-t]'))e.preventDefault();});
$('#game').addEventListener('click',e=>{
  if(!G)return;if(holdFired){holdFired=false;return;}if(hdFired){hdFired=false;return;}
  const handEl=e.target.closest('[data-hand]'),tEl=e.target.closest('[data-t]');
  if(handEl){const i=+handEl.dataset.hand;G.sel=null;G.pending=null;render();battleDetail(CARDS[G.me.hand[i].id],{handIdx:i});return;}
  if(!tEl)return;
  const t=tEl.dataset.t,myTurn=G.turn==='me'&&!G.busy&&!G.over;
  if(myTurn&&G.pending){if(G.pending.targets.includes(t)){const p=G.pending;G.pending=null;if(p.skill){SND.card();act(()=>PA.useSkill('me',t));}else act(()=>playCard('me',p.handIdx,t));}return;}
  if(myTurn&&G.sel){
    if(attackTargets('me',G.sel).includes(t)){const from=G.sel;G.sel=null;G.busy=true;render();lunge('u:'+from,t).then(()=>{G.busy=false;act(()=>attack('me',from,t));});return;}
    const f=t.startsWith('u:')&&findUnit(+t.slice(2));
    if(f&&f.side==='me'&&canAttack(f.u)&&f.u.uid!==G.sel){G.sel=f.u.uid;render();return;}
    if(f&&f.u.uid===G.sel){G.sel=null;render();battleDetail(CARDS[f.u.id],{unit:f.u});return;}
    G.sel=null;render();return;
  }
  if(t.startsWith('u:')){const f=findUnit(+t.slice(2));if(!f)return;if(myTurn&&f.side==='me'&&canAttack(f.u)){G.sel=f.u.uid;render();return;}battleDetail(CARDS[f.u.id],{unit:f.u});}
});
$('#btnCancel').onclick=()=>{G.sel=null;G.pending=null;render();};
/* 트레이너 기술 버튼: 쓸 수 있으면 바로(대상이 필요하면 고르기), 아니면 설명과 못 쓰는 이유 */
function skillInfo(why){const sk=PA.SKILLS[G.me.skill]||PA.SKILLS.neutral,c=CONCEPTS.find(x=>x.id===G.me.skill);
  openLayer(`<div class="sheet"><h3>${sk.icon} 트레이너 기술 · ${sk.n}</h3><p>${sk.text}</p><div class="rules"><div><b>${PA.SKILL_COST}마나 · 한 턴에 1번</b></div><div>${sk.free?'언제든 쓸 수 있어요.':`필드에 내 ${c.icon}${c.name} 포켓몬이 있어야 쓸 수 있어요. 덱의 주력 컨셉에 따라 기술이 정해져요.`}</div></div>${why?`<p class="muted">지금은 못 써요: ${why}</p>`:''}<div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);}
$('#btnSkill').onclick=()=>{
  if(!G||G.over)return;const myTurn=G.turn==='me'&&!G.busy;
  if(G.pending&&G.pending.skill){G.pending=null;render();return;}
  const chk=PA.skillCheck('me');
  if(!myTurn||!chk.ok){skillInfo(myTurn?chk.why:'내 턴에 쓸 수 있어요.');return;}
  G.sel=null;
  if(chk.targets){G.pending={skill:PA.SKILLS[G.me.skill]||PA.SKILLS.neutral,targets:chk.targets};render();return;}
  SND.card();act(()=>PA.useSkill('me'));
};
$('#btnLog').onclick=showLog;
{const sync=()=>{$('#cSnd').textContent=sndIcon();$('#btnSnd').textContent=sndIcon();};$('#cSnd').onclick=()=>soundSheet(sync);$('#btnSnd').onclick=()=>soundSheet(sync);sync();}$('#btnMenu').onclick=showMenu;$('#btnQuit').onclick=confirmQuit;
$('#btnStadium').onclick=()=>{if(G&&G.stadium)battleDetail(CARDS[G.stadium]);};
$('#btnEnd').onclick=()=>{if(G.turn!=='me'||G.busy||G.over)return;G.sel=null;G.pending=null;
  if(G.puzzle&&G.puzzle.type!=='survive'&&(G.myTurns||1)>=(G.puzzle.turns||1)){G.failWhy=(G.puzzle.turns||1)>1?'정해진 턴 안에 끝내야 해요.':'이번 턴 안에 끝내야 해요.';G.over='lose';render();showResult();return;}
  act(()=>PA.endTurn('me'));if(!G.over){if(G.puzzle)PA.seedRng(G.adv.seed);aiTurn();}};
addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#layer').innerHTML)closeLayer();else if(G){G.sel=null;G.pending=null;render();}}});

const PAUSE=REDUCED?150:700;
async function aiTurn(){
  const g=G,dead=()=>!G||G!==g||G.over;
  if(dead())return;
  G.busy=true;
  banner(`${foeTitle()}의 턴`);
  act(()=>startTurn('ai'));
  await sleep(UI.t(PAUSE+200));
  if(dead())return;
  for(let k=0;k<40&&!dead();k++){
    const a=aiNextAction('ai');if(!a)break;
    if(a.type==='play'){const h=G.ai.hand[a.i];if(h&&h.id!=='coin')await showcase(CARDS[h.id],`${foeTitle()}의 카드`,a.t);}
    if(dead())return;
    if(a.type==='skill')await showSkill(PA.SKILLS[G.ai.skill]||PA.SKILLS.neutral,`${foeTitle()}의 트레이너 기술`,a.t);
    if(dead())return;
    if(a.type==='attack')await lunge('u:'+a.uid,a.t);
    if(dead())return;
    if(!act(()=>doAction('ai',a)))break;
    await sleep(UI.t(PAUSE));
    if(dead())return;
  }
  if(dead())return;
  if(!G.over)act(()=>PA.endTurn('ai'));
  if(G.puzzle&&!G.over){puzzleJudge('foe');if(G.over||(G.myTurns||1)>=(G.puzzle.turns||1)){G.busy=false;render();if(G.over)setTimeout(()=>{if(G===g)showResult();},500);return;}}
  if(dead())return;
  await sleep(UI.t(250));
  if(dead())return;
  banner(G.puzzle&&(G.puzzle.turns||1)>1?`내 턴! (${(G.myTurns||1)+1}/${G.puzzle.turns})`:'내 턴!');
  act(()=>startTurn('me'));if(G.puzzle&&typeof advTurnHud==='function')advTurnHud();
  G.busy=false;render();
}
/* 포켓몬 리그는 5연전이라 ★1·★2에서는 상대 체력을 조금 더 깎아 준다 (★3·★4는 그대로) */
/* 리그는 스트레이트 5연전(한 번 지면 처음부터). 처음엔 상대를 약하게(마나 -1 · 체력 -8) 했는데
   실제 플레이 기록에서 ★2 5판을 체력 30 그대로 이겨서, 보정 없이 관장전과 같은 세기로 싸운다 */
const LEAGUE_ADJ={};
/* ★3·★4 첫 제패 보상: 전설 카드 1장 + 확정 포일 */
const LEAGUE_FIN={3:'rainbow',4:'gold'};
function leagueLegend(lv){const Ls=Object.values(CARDS).filter(c=>c.r==='L'&&!c.token);const pool=Ls.filter(c=>!owned(c.id));
  const c=(pool.length?pool:Ls)[Math.floor(Math.random()*(pool.length||Ls.length))];let f=LEAGUE_FIN[lv];if(f==='anim'&&c.kind!=='pokemon')f='holo';
  const isNew=!owned(c.id);if(owned(c.id)<maxCopies(c.id))SAVE.collection[c.id]=owned(c.id)+1;addFin(c.id,f);return{id:c.id,fin:f,isNew};}
const roleName=g=>g&&g.role==='e4'?'사천왕':g&&g.role==='champ'?'챔피언':g&&g.role==='adv'?'':'관장';
const foeTitle=()=>{const r=roleName(G.gym);return r?`${G.ai.name} ${r}`:G.ai.name;};
function leagueBonus(gym,lv){const b=PA.gymBonus(gym,lv),a=LEAGUE_ADJ[lv]||{};b.hp=(b.hp||0)+(a.hp||0);b.mana=(b.mana||0)+(a.mana||0);return b;}
function startBattle(gym,level=1,run=null){
  {const h=$('#advHud');if(h)h.hidden=true;}
  const d=SAVE.decks[SAVE.active];
  if(!d||!deckCheck(d.list).ok){showHome('decks');toast('대전에 쓸 덱이 완성되지 않았어요. 덱 탭에서 30장을 채워 주세요.','warn');return;}
  UI.openMode('cb',()=>{G=null;});
  {const rg=$('#rogue');if(rg){rg.hidden=true;rg.innerHTML='';}}
  closeLayer();$('#home').hidden=true;$('#editor').hidden=true;$('#game').hidden=false;
  const L=PA.LEVELS[level-1];
  const first=newGame(d.list,{...gym,list:PA.gymDeck(gym,level),smart:L.smart},{meSmart:2,aiBonus:run?leagueBonus(gym,level):PA.gymBonus(gym,level)});
  G=PA.G;G.deckName=d.name;G.level=level;G.gymRef=gym;G.myList=[...d.list];G.run=run;
  setField(gym);SND.bgm(gym.role==='champ'?'rival':'gym');
  PA.aiMulligan('ai');render();
  showMulligan(first,()=>{if(first==='me'){banner('내 턴!');act(()=>startTurn('me'));}else{render();aiTurn();}});
}
/* 배틀 필드 배경: 관장마다 다른 장소. [그림, 땅 색, 세로/가로 비율] */
const FIELDS={brock:['earthycave','#af9573',500/753],misty:['beach','#eef1c0',500/700],surge:['thunderplains','#c4b481',500/753],erika:['forest','#6dba79',500/753],
  koga:['dampcave','#7e9aa1',500/753],sabrina:['city','#b1b1a7',500/753],blaine:['volcanocave','#c17a68',500/753],giovanni:['desert','#e3bb7a',500/753],blue:['route','#98cb80',500/753],
  lorelei:['icecave','#a4e3df',500/753],bruno:['mountain','#c3a46b',500/753],agatha:['deepsea','#566870',500/753],lance:['volcanocave','#c17a68',500/753],
  falkner:['mountain','#c3a46b',500/753],bugsy:['forest','#6dba79',500/753],whitney:['city','#b1b1a7',500/753],morty:['dampcave','#7e9aa1',500/753],chuck:['beach','#eef1c0',500/700],
  will:['city','#b1b1a7',500/753],koga2:['dampcave','#7e9aa1',500/753],bruno2:['mountain','#c3a46b',500/753],karen:['deepsea','#566870',500/753],lance2:['volcanocave','#c17a68',500/753],
  jasmine:['river','#baa962',500/753],pryce:['icecave','#a4e3df',500/753],clair:['deepsea','#566870',500/753]};
function setField(gym){
  const [img,gc,ratio]=styField()||FIELDS[gym.id]||['meadow','#9cb780',500/753],g=$('#game');
  g.style.setProperty('--bgimg',`url(bg/${img}.png)`);g.style.setProperty('--gc',gc);
  document.body.style.setProperty('--gc',gc);document.body.classList.add('battle');
  const fit=()=>{g.style.setProperty('--sh',Math.round(g.clientWidth*ratio)+'px');if(G&&!g.hidden)fitBattleHand();};fit();
  window.removeEventListener('resize',setField.fit||(()=>{}));setField.fit=fit;window.addEventListener('resize',fit);
}
