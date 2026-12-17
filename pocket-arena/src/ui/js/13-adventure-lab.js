/* ============================================================
   모험: 챕터 = 이야기 장면 + 퍼즐 3개 + 보스전. 퍼즐은 손패·덱 순서·난수가 고정돼 답이 있다
   ============================================================ */
const ADV=PA.ADVENTURE,LAB=PA.LAB;[...ADV,LAB].forEach(c=>FIELDS['adv_'+c.id]=c.field);
const chOf=id=>id==='lab'?LAB:ADV.find(c=>c.id===id);
/* 지금 할 장: 아직 다 깨지 않은 첫 장(다 깼으면 마지막 장) */
const curCh=()=>ADV.find(c=>c.stages.some(s=>!stDone(c,s)))||ADV[ADV.length-1];
const advSave=()=>SAVE.adv||(SAVE.adv={});
const stDone=(ch,s)=>!!(advSave()[ch.id]||{})[s.id];
/* 퍼즐을 고치면 ver를 올린다: 예전 판만 깬 사람에겐 🆕 표시, 새 판을 처음 깨면 보상을 다시 준다 */
const stVer=(ch,s)=>{const v=(advSave()[ch.id]||{})[s.id];return !v?0:typeof v==='object'?v.v||1:1;};
const stNew=(ch,s)=>stDone(ch,s)&&stVer(ch,s)<(s.ver||1);
const stOpen=(ch,i)=>ch.lab||i===0||stDone(ch,ch.stages[i-1]);
const advRw=r=>[r.dust?`✨가루 ${r.dust} + 🪙 ${Math.round(r.dust/2)}`:'',r.tickets?`🎫 팩 ${r.tickets}개`:'',r.card?`🌟 ${CARDS[r.card].name}`:''].filter(Boolean).join(' + ');
function advEntryHTML(){const ch=curCh(),n=ch.stages.filter(s=>stDone(ch,s)).length;
  return `<section class="advent" data-adv="${ch.id}" role="button" tabindex="0" style="--advbg:url(bg/${ch.bg}.png)"><div class="ae-in"><div class="ae-eb">📖 모험 · ${ch.num}장</div><h2>${ch.icon} ${ch.name}</h2><p>${ch.blurb}</p>
    <div class="ae-prog">${ch.stages.map(s=>`<i class="${stDone(ch,s)?'on':''}">${s.icon}</i>`).join('')}<span>${n}/${ch.stages.length}</span></div></div></section>`;}
const LAB_KIND={lethal:['⚡','일격'],clear:['🧹','정리'],survive:['🛡️','생존']};
function labEntryHTML(){if(!LAB.stages.length)return '';const ch=LAB,n=ch.stages.filter(s=>stDone(ch,s)&&!stNew(ch,s)).length;
  return `<section class="advent lab" data-adv="lab" role="button" tabindex="0" style="--advbg:url(bg/${ch.bg}.png)"><div class="ae-in"><div class="ae-eb">🔬 배틀연구소 · 고난도 퍼즐</div><h2>${ch.icon} ${ch.name}</h2><p>${ch.blurb}</p>
    <div class="ae-prog">${ch.stages.map(s=>`<i class="${stDone(ch,s)&&!stNew(ch,s)?'on':''}">${LAB_KIND[s.spec.goal.type][0]}</i>`).join('')}<span>${n}/${ch.stages.length}</span></div></div></section>`;}
function labSheet(){const ch=LAB;
  const rows=ch.stages.map((s,i)=>{const done=stDone(ch,s)&&!stNew(ch,s),k=LAB_KIND[s.spec.goal.type],st=pStat(ch,s);
    return `<button type="button" class="advst${done?' done':''}" data-st="${i}"><span class="ai">${k[0]}</span><span class="at"><b>${/^L\d+$/.test(s.id)?s.id.slice(1)+'. ':''}${s.name}</b><small>${k[1]} · ${'★'.repeat(s.tier==='T5'?5:s.tier==='T3'?3:4)} · ${done?`✓ 클리어${st.fails?` (실패 ${st.fails})`:''}`:advRw(s.reward||{})}</small></span>${done?'<span class="ok">✓</span>':''}</button>`;}).join('');
  const L=openLayer(`<div class="sheet advsheet"><div class="advhead" style="--advbg:url(bg/${ch.bg}.png)"><small>🔬 고난도 퍼즐 · 순서 상관없이 도전 · ${ch.stages.filter(s=>stDone(ch,s)&&!stNew(ch,s)).length}/${ch.stages.length} 클리어</small><h3>${ch.icon} ${ch.name}</h3></div>
    <p class="muted" style="line-height:1.5">${ch.blurb}</p><div class="advlist">${rows}</div>
    <div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);
  L.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>startStage(ch,+b.dataset.st));}
const svTodo=ch=>PUZZLE_SURVEY?ch.stages.filter(s=>s.kind==='puzzle'&&stDone(ch,s)&&!stNew(ch,s)&&!((SAVE.survey||{})[ch.id+':'+s.id+':v'+(s.ver||1)]||{}).win):[];
function advSheet(id){const ch=chOf(id);if(ch.lab)return labSheet();
  const rows=ch.stages.map((s,i)=>{const done=stDone(ch,s),open=stOpen(ch,i);
    return `<button type="button" class="advst${done?' done':''}" data-st="${i}" ${open?'':'disabled'}><span class="ai">${open?s.icon:'🔒'}</span><span class="at"><b>${i+1}. ${s.name}${stNew(ch,s)?' <i class="newp">🆕 새 퍼즐</i>':''}</b><small>${s.kind==='puzzle'?'퍼즐':'보스전 · 내 덱으로'} · ${stNew(ch,s)?`새 퍼즐 보상 ${advRw(s.reward||{})}`:done?'✓ 클리어':advRw(s.reward||{})}</small></span>${done&&!stNew(ch,s)?'<span class="ok">✓</span>':''}</button>`;}).join('');
  const k=ADV.indexOf(ch),pv=ADV[k-1],nx=ADV[k+1];
  const tabs=ADV.length>1?`<div class="advnav"><button type="button" class="advnb" ${pv?`data-ch="${pv.id}"`:'disabled'}>◀ ${pv?pv.num+'장':''}</button><button type="button" class="advnb all" id="advAll">📚 장 고르기 <small>${k+1}/${ADV.length}</small></button><button type="button" class="advnb" ${nx?`data-ch="${nx.id}"`:'disabled'}>${nx?nx.num+'장':''} ▶</button></div>`:'';
  const L=openLayer(`<div class="sheet advsheet">${tabs}<div class="advhead" style="--advbg:url(bg/${ch.bg}.png)"><small>📖 모험 · ${ch.num}장</small><h3>${ch.icon} ${ch.name}</h3></div>
    <p class="muted" style="line-height:1.5">${ch.blurb}</p><div class="advlist">${rows}</div>
    ${svTodo(ch).length?`<button type="button" class="btn sv-todo" id="advSv">📝 설문 ${svTodo(ch).length}개 남음 — 퍼즐 고치는 데 써요</button>`:''}
    <div class="btns"><button type="button" class="btn" id="advIntro">📜 처음 이야기</button><button type="button" class="btn" id="advDex">📖 모험 도감</button><button type="button" class="btn" data-close>닫기</button></div></div>`);
  L.querySelector('#advIntro').onclick=()=>playScene(ch.intro,ch,()=>advSheet(id));
  const sv=L.querySelector('#advSv');if(sv)sv.onclick=()=>{const s0=svTodo(ch)[0];closeLayer();puzzleSurvey(ch,s0,'win',()=>advSheet(id));};
  L.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>advSheet(b.dataset.ch));
  const all=L.querySelector('#advAll');if(all)all.onclick=()=>advChapters(id);
  L.querySelector('#advDex').onclick=()=>storyDex(()=>advSheet(id));
  L.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{if(b.disabled)return;const i=+b.dataset.st,s=ch.stages[i];
    const go=()=>playScene(s.before,ch,()=>startStage(ch,i));
    const seen=SAVE.advSeen||(SAVE.advSeen={});
    if(i===0&&!seen[ch.id]){seen[ch.id]=1;save();playScene(ch.intro,ch,go);}else go();});
}
/* 장 고르기: 모든 장을 카드로 */
function advChapters(from){const cur=curCh();
  const cards=ADV.map(c=>{const n=c.stages.filter(s=>stDone(c,s)).length,all=n===c.stages.length,nw=c.stages.some(s=>stNew(c,s));
    return `<button type="button" class="advcc${c===cur?' cur':''}${all?' done':''}" data-ch="${c.id}" style="--advbg:url(bg/${c.bg}.png)">
      ${c===cur?'<em>▶ 지금 여기</em>':all?'<em class="ok">✓ 완료</em>':''}<small>${c.num}장</small><b>${c.icon} ${c.name}</b>
      <span class="advbar"><i style="width:${Math.round(n/c.stages.length*100)}%"></i></span><span class="advcn">${n}/${c.stages.length}${nw?' · 🆕':''}</span></button>`;}).join('');
  const L=openLayer(`<div class="sheet advsheet"><h3 style="margin:2px 0 4px">📚 장 고르기</h3><p class="muted" style="margin:0 0 10px">이미 연 장은 언제든 다시 할 수 있어요.</p>
    <div class="advgrid">${cards}<div class="advcc soon"><small>${ADV.length}장</small><b>🔒 다음 장</b><span class="advcn">준비 중이에요</span></div></div>
    <div class="btns"><button type="button" class="btn" id="advBack">돌아가기</button></div></div>`);
  L.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>advSheet(b.dataset.ch));
  L.querySelector('#advBack').onclick=()=>advSheet(from||cur.id);}
/* 이야기 장면: 배경 · 인물 · 대사(타자 효과). 화면을 누르면 다음, 건너뛰기 가능 */
function playScene(lines,ch,done){
  if(!lines||!lines.length){done();return;}
  let i=0,typing=null,busy=false;
  const L=$('#layer');L.innerHTML=`<div class="scene" style="--advbg:url(bg/${ch.bg}.png)"><div class="sc-stage"></div><div class="sc-box"><b class="sc-who"></b><p class="sc-text"></p><span class="sc-next">▼</span></div><button type="button" class="sc-skip">건너뛰기 ›</button></div>`;
  const S=L.querySelector('.scene'),stage=S.querySelector('.sc-stage'),who=S.querySelector('.sc-who'),txt=S.querySelector('.sc-text');
  const finish=()=>{clearInterval(typing);typing=null;closeLayer();done();};
  const show=()=>{const l=lines[i];if(!l){finish();return;}
    if(l.evolve){busy=true;evolveScene(stage,l.evolve,()=>{busy=false;});}
    else if(l.img){const same=stage.dataset.img===l.img;stage.dataset.img=l.img;if(!same)stage.innerHTML=`<img class="sc-por ${l.img.startsWith('mon:')?'mon':'tr'}" src="${advImg(l.img)}" alt="">`;if(l.img.startsWith('mon:')&&!same)SND.cry(+l.img.slice(4));}
    else{stage.dataset.img='';stage.innerHTML='';}
    who.textContent=l.who||'';who.hidden=!l.who;S.classList.toggle('narr',!l.who);
    clearInterval(typing);let k=0;const full=l.text||'';txt.textContent='';
    typing=setInterval(()=>{k+=2;txt.textContent=full.slice(0,k);if(k>=full.length){clearInterval(typing);typing=null;}},REDUCED?1:30);
  };
  S.onclick=e=>{if(e.target.closest('.sc-skip'))return;if(busy)return;if(typing){clearInterval(typing);typing=null;txt.textContent=lines[i].text||'';return;}i++;show();};
  S.querySelector('.sc-skip').onclick=finish;
  show();
}
/* 특별 장면: 진화. 하얗게 빛나며 둘이 번갈아 깜빡이다 점점 빨라지고, 섬광과 함께 진화체가 드러난다 */
function evolveScene(stage,[a,b],cb){
  stage.dataset.img='';stage.innerHTML=`<div class="evoscene"><img class="sc-por mon evo-a" src="${spr(a)}" alt=""><img class="sc-por mon evo-b" src="${spr(b)}" alt=""></div>`;
  const A=stage.querySelector('.evo-a'),B=stage.querySelector('.evo-b');
  if(REDUCED){A.style.opacity=0;B.style.opacity=1;SND.cry(b);cb();return;}
  SND.cry(a);let t=900,on=false;
  setTimeout(()=>{A.classList.add('glow');B.classList.add('glow');},500);
  [520,460,400,340,280,230,180,140,110,90,70,60].forEach(d=>{t+=d;setTimeout(()=>{on=!on;A.style.opacity=on?0:1;B.style.opacity=on?1:0;},t);});
  setTimeout(()=>{flash('white');A.style.opacity=0;B.style.opacity=1;B.classList.remove('glow');const r=B.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    ring(x,y,'#ffe066',280);particles(x,y,'#fff6a8',44,170);confetti(36);SND.cry(b);setTimeout(cb,600);},t+450);
}
/* 모험 도감: 모험에서 함께하게 된 동료 카드(일반 도감에는 나오지 않음). 아직 못 만난 동료는 실루엣 */
function storyDex(back){const from=c=>{for(const ch of ADV)for(const s of ch.stages)if(s.reward&&s.reward.card===c.id)return `${ch.num}장 ${ch.name} · ${s.name}`;return '';};
  const L=openLayer(`<div class="sheet"><h3>📖 모험 도감</h3><p class="muted" style="line-height:1.5">모험에서 함께하게 된 동료예요. 일반 덱에는 넣을 수 없고, 모험 보스전에서 내 덱에 자동으로 더해져 함께 싸워요. 다음 이야기의 퍼즐에도 등장해요.</p>
    <div class="sdex">${STORY_CARDS.map(c=>owned(c.id)?`<button type="button" class="sdx on" data-sd="${c.id}">${cardFace(c)}<small>${from(c)}</small></button>`:`<div class="sdx"><div class="sdq">?</div><small>${from(c)||'???'}</small></div>`).join('')}</div>
    <div class="btns"><button type="button" class="btn" id="sdBack">돌아가기</button></div></div>`);
  L.querySelectorAll('[data-sd]').forEach(b=>b.onclick=()=>collectionDetail(b.dataset.sd,()=>storyDex(back)));L.querySelector('#sdBack').onclick=back;}
function startStage(ch,i){const s=ch.stages[i];if(s.kind==='puzzle')startPuzzle(ch,i);else startAdvBattle(ch,i);}
function advFoe(ch,s){return s.kind==='battle'?{...s.foe}:{id:'adv_'+s.id,name:s.foe,title:ch.name,img:s.foeImg,role:'adv',concept:'neutral',ace:'pidgey'};}
function enterAdv(ch){closeLayer();$('#home').hidden=true;$('#editor').hidden=true;$('#game').hidden=false;setField({id:'adv_'+ch.id});SND.bgm('gym');}
/* 퍼즐 기록: 시도·실패·힌트·걸린 시간·둔 수를 남겨 난이도를 실제 플레이로 맞춘다 (계정 저장소 puzzle-NNN) */
const pStat=(ch,s)=>{const a=SAVE.advStat||(SAVE.advStat={}),k=ch.id+':'+s.id+':v'+(s.ver||1);return a[k]||(a[k]={tries:0,fails:0,hints:0,first:Date.now(),clearMs:0});};
function recordPuzzle(result){if(!G||!G.adv||!G.puzzle)return;const ch=chOf(G.adv.ch),s=ch.stages[G.adv.i],st=pStat(ch,s);
  if(result==='win')missionEvent('puzzle',1);if(result==='fail')st.fails++;if(result==='win'&&!st.clearMs)st.clearMs=Date.now()-st.first;save();
  if(!CLOUD.db||!CLOUD.uid)return;const n=SAVE.plogN=(SAVE.plogN||0)+1;
  CLOUD.db.doc('data/users/'+CLOUD.uid+'/puzzle-'+String(n%100).padStart(3,'0')).set({v:1,ts:Date.now(),n,ch:ch.id,stage:s.id,ver:s.ver||1,result,ms:Date.now()-(G.adv.t0||Date.now()),hints:G.adv.hint||0,
    tries:st.tries,fails:st.fails,why:result==='fail'?(G.puzzle?failReason():''):'',played:G.me.played,log:(G.full||[]).join('\n').slice(-20000)}).catch(e=>console.warn('adv log',e));}
function startPuzzle(ch,i){const s=ch.stages[i];enterAdv(ch);pStat(ch,s).tries++;
  PA.setupPuzzle(JSON.parse(JSON.stringify(s.spec)));G=PA.G;G.gym=advFoe(ch,s);G.gymRef=G.gym;
  G.adv={ch:ch.id,i,lead:s.lead,hint:0,seed:s.spec.seed||1,t0:Date.now()};G.deckName=s.name;G.level=1;G.myList=[];
  advHud(ch,s);render();banner(`${s.icon} ${s.name}`);if(puzzleRules(s.spec).length&&!RULES_SEEN.has(ch.id+s.id)){RULES_SEEN.add(ch.id+s.id);setTimeout(()=>showPuzzleRules(s.spec),700);}}
const RULES_SEEN=new Set();
/* 이번 판 규칙: 판 전체 규칙(spec.rules) + 판 위 포켓몬의 특별한 성질(제멋대로 등) */
const RULE_KW=['unruly','noball','cover'];
function puzzleRules(spec){const out=(spec.rules||[]).map(r=>{const [i,n,t]=PA.RULE_INFO[r];return{i,n,t};});const seen=new Set();
  for(const u of [...spec.me.board,...spec.ai.board])for(const k of [...(PA.CARDS[u.id].kw||[]),...(u.kw||[])])if(RULE_KW.includes(k)&&!seen.has(k)){seen.add(k);out.push({i:'🎭',n:`${PA.CARDS[u.id].name} · ${PA.KW[k][0]}`,t:PA.KW[k][1]});}
  return out;}
function showPuzzleRules(spec){const R=puzzleRules(spec);if(!R.length)return;
  openLayer(`<div class="sheet"><h3>📜 이번 판 규칙</h3>${R.map(r=>`<div class="rulerow"><span class="ri">${r.i}</span><div><b>${r.n}</b><p>${r.t}</p></div></div>`).join('')}<div class="btns"><button type="button" class="btn" data-close>알겠어요</button></div></div>`);}
function startAdvBattle(ch,i){const s=ch.stages[i],d=SAVE.decks[SAVE.active];
  if(!d||!deckCheck(d.list).ok){showHome('decks');toast('보스전은 내 덱으로 싸워요. 덱 탭에서 30장을 채워 주세요.');return;}
  enterAdv(ch);const foe=advFoe(ch,s);
  // 모험 전용 카드(모험 보상): 보스전에서는 가진 만큼 내 덱에 자동으로 더해져 함께 싸운다
  const pals=STORY_CARDS.filter(c=>owned(c.id)).map(c=>c.id);
  const first=newGame([...d.list,...pals],foe,{meSmart:2,aiBonus:s.bonus||{}});
  G=PA.G;G.gym=foe;G.gymRef=foe;G.deckName=d.name;G.level=1;G.myList=[...d.list,...pals];G.adv={ch:ch.id,i};G.events=JSON.parse(JSON.stringify(s.events||[]));G.rules=[...(s.rules||[])];
  PA.aiMulligan('ai');advHud(ch,s);render();
  showMulligan(first,()=>{if(first==='me'){banner('내 턴!');act(()=>startTurn('me'));}else{render();aiTurn();}});}
function advHud(ch,s){let h=$('#advHud');if(!h){h=document.createElement('div');h.id='advHud';$('#game').prepend(h);}
  const rules=s.kind==='puzzle'?puzzleRules(s.spec):[],mates=s.kind==='battle'?STORY_CARDS.filter(c=>owned(c.id)):[],deck=s.kind==='puzzle'&&s.spec.me.deck&&s.spec.me.deck.length?s.spec.me.deck:null;
  // 1줄: ← 나가기 · 단계 이름 · 다시/힌트  /  2줄: 목표(가장 크게)  /  3줄: 규칙·덱 같은 덧붙임(작게, 있을 때만)
  h.hidden=false;h.innerHTML=`<div class="ah-row"><button type="button" id="ahQuit" class="ah-x" aria-label="나가기">←</button><b class="ah-name">${s.icon} ${s.name}${s.kind==='puzzle'&&(s.spec.goal.turns||1)>1?` <i class="ah-turn" id="ahTurn"></i>`:''}</b><div class="ah-btns">${s.kind==='puzzle'?'<button type="button" id="ahRetry">↺ 다시</button><button type="button" id="ahHint">💡 힌트</button>':''}</div></div>
    <div class="ah-goal">🎯 ${s.goal}</div>${rules.length||mates.length||deck?`<div class="ah-chips">${rules.length?`<button type="button" class="ah-rules" id="ahRules">📜 규칙 ${rules.map(r=>r.i).join('')}</button>`:''}${deck?`<span class="ah-deck">🂠 덱: ${deck.map(id=>PA.CARDS[id].name).join(' → ')}</span>`:''}${mates.length?`<span class="ah-deck">📖 모험 동료: ${mates.map(c=>c.name).join('·')} (덱에 자동 추가)</span>`:''}</div>`:''}`;
  const r=h.querySelector('#ahRetry');if(r)r.onclick=()=>{if(G&&G.busy)return;if(G&&G.puzzle&&!G.over)recordPuzzle('retry');closeLayer();startPuzzle(ch,chOf(ch.id).stages.indexOf(s));};
  const hb=h.querySelector('#ahHint');if(hb)hb.onclick=showHint;
  advTurnHud();
  const rb=h.querySelector('#ahRules');if(rb)rb.onclick=()=>showPuzzleRules(s.spec);
  h.querySelector('#ahQuit').onclick=()=>{if(G&&G.busy)return;advExit(ch.id);};}
function advTurnHud(){const t=document.getElementById('ahTurn');if(t&&G&&G.puzzle)t.textContent=`🕐 ${G.myTurns||1}/${G.puzzle.turns||1}턴`;}
function showHint(){if(!G||!G.adv)return;const ch0=chOf(G.adv.ch),s=ch0.stages[G.adv.i],k=Math.min(G.adv.hint,s.hints.length-1);if(G.adv.hint<=k)pStat(ch0,s).hints++;G.adv.hint=k+1;
  openLayer(`<div class="sheet"><h3>💡 힌트 ${k+1}/${s.hints.length}</h3><p style="line-height:1.6">${s.hints[k]}</p><div class="btns"><button type="button" class="btn" data-close>알겠어요</button></div></div>`);}
/* 테스트 기간 설문: 퍼즐을 깨면(또는 여러 번 실패하고 나가면) 재미·난이도·깨달음을 묻는다 → 계정 저장소 survey-NNN
   공장이 "재밌는 판"을 고르는 기준을 맞추는 데 쓴다. 테스트가 끝나면 PUZZLE_SURVEY=false */
const PUZZLE_SURVEY=true;
function puzzleSurvey(ch,s,result,done){
  const k=ch.id+':'+s.id+':v'+(s.ver||1),all=SAVE.survey||(SAVE.survey={});
  if(!PUZZLE_SURVEY||all[k]&&all[k][result]){done();return;}
  const st=pStat(ch,s),A={fun:0,diff:'',aha:'',note:''};
  const opt=(name,vals)=>`<div class="sv-row" data-q="${name}">${vals.map(([v,t])=>`<button type="button" class="sv-opt" data-v="${v}">${t}</button>`).join('')}</div>`;
  const L=openLayer(`<div class="sheet survey"><h3>📝 ${result==='win'?'퍼즐 어땠어요?':'어디서 막혔어요?'}</h3><p class="muted">${s.icon} ${s.name} · 시도 ${st.tries}번 · 힌트 ${G&&G.adv?G.adv.hint||0:0}개 — 테스트 기간 설문이에요. 퍼즐을 고치는 데 써요.</p>
    ${result==='win'?`<b>재미</b><div class="sv-row sv-stars" data-q="fun">${[1,2,3,4,5].map(n=>`<button type="button" class="sv-star" data-v="${n}">★</button>`).join('')}</div>`:''}
    <b>난이도</b>${opt('diff',[['too-easy','너무 쉬움'],['easy','쉬움'],['ok','적당'],['hard','어려움'],['too-hard','너무 어려움']])}
    ${result==='win'?`<b>"아하!" 하는 순간이 있었나요?</b>${opt('aha',[['yes','있었다'],['some','조금'],['no','없었다']])}`:`<b>왜 나가요?</b>${opt('aha',[['stuck','방법을 모르겠음'],['unfair','규칙이 헷갈림'],['bored','지루함'],['later','나중에']])}`}
    <b>한마디 (선택)</b><textarea class="sv-note" rows="2" placeholder="어디가 좋았는지, 어디서 막혔는지"></textarea>
    <div class="btns"><button type="button" class="btn" id="svSkip">건너뛰기</button><button type="button" class="btn go" id="svSend">보내기</button></div></div>`);
  L.querySelectorAll('.sv-star').forEach(b=>b.onclick=()=>{A.fun=+b.dataset.v;L.querySelectorAll('.sv-star').forEach(x=>x.classList.toggle('on',+x.dataset.v<=A.fun));});
  L.querySelectorAll('.sv-row:not(.sv-stars)').forEach(r=>r.querySelectorAll('.sv-opt').forEach(b=>b.onclick=()=>{A[r.dataset.q]=b.dataset.v;r.querySelectorAll('.sv-opt').forEach(x=>x.classList.toggle('on',x===b));}));
  const t0=Date.now();const empty=()=>!A.fun&&!A.diff&&!A.aha&&!L.querySelector('.sv-note').value.trim();
  const finish=send=>{if(Date.now()-t0<700)return;if(send&&empty()){toast('하나라도 골라 주세요 (안 하려면 건너뛰기)');return;}if(send){A.note=L.querySelector('.sv-note').value.trim().slice(0,500);(all[k]=all[k]||{})[result]={...A,ts:Date.now()};save();
      if(CLOUD.db&&CLOUD.uid){const n=SAVE.svN=(SAVE.svN||0)+1;save();CLOUD.db.doc('data/users/'+CLOUD.uid+'/survey-'+String(n%100).padStart(3,'0')).set({v:1,ts:Date.now(),n,ch:ch.id,stage:s.id,ver:s.ver||1,result,tries:st.tries,fails:st.fails,hints:st.hints,...A}).catch(e=>console.warn('survey',e));}
      toast('고마워요! 퍼즐 고치는 데 쓸게요.');}
    closeLayer();done();};
  L.querySelector('#svSend').onclick=()=>finish(true);L.querySelector('#svSkip').onclick=()=>finish(false);}
function advExit(id){if(G&&G.puzzle&&!G.over){recordPuzzle('quit');const ch=chOf(G.adv.ch),s=ch.stages[G.adv.i];if(pStat(ch,s).fails>=2||pStat(ch,s).tries>=3){const h=$('#advHud');if(h)h.hidden=true;PA.unseedRng();closeLayer();showHome('battle');puzzleSurvey(ch,s,'quit',()=>advSheet(id));return;}}const h=$('#advHud');if(h)h.hidden=true;PA.unseedRng();closeLayer();showHome('battle');advSheet(id);}
function puzzleJudge(phase){const st=PA.puzzleStatus(phase);if(st==='win')G.over='win';else if(st==='fail')G.over='lose';}
function failReason(){const z=G.puzzle;if(!z)return '';
  if(G.me.hp<=0)return '내 트레이너가 쓰러졌어요.';
  const lost=(z.keep||[]).find(id=>!G.me.board.some(u=>u.id===id&&hpOf(u)>0));if(lost)return `${J.i(CARDS[lost].name)} 쓰러지고 말았어요…`;
  return G.failWhy||'다시 해 봐요.';}
function advResult(){const ch=chOf(G.adv.ch),i=G.adv.i,s=ch.stages[i],win=G.over==='win';
  SND.stopBgm();win?SND.win():SND.lose();PA.unseedRng();
  if(G.puzzle)recordPuzzle(win?'win':'fail');
  statLog({m:'adv',ch:G.adv.ch,st:i,w:win?1:0,pz:G.puzzle?1:0,turn:G.turnNo||null});
  if(!win){const why=G.puzzle?failReason():'사무라이 소년의 벌레 포켓몬이 한 수 위였어요.';
    const L=openLayer(`<div class="sheet advres"><div class="big">${G.puzzle?'실패…':'패배…'}</div><p class="muted" style="text-align:center">${why}</p>
      <div class="btns"><button type="button" class="btn" id="arQuit">나가기</button>${G.puzzle?'<button type="button" class="btn" id="arHint">💡 힌트</button>':''}<button type="button" class="btn go" id="arRetry">↺ 다시 하기</button></div></div>`);
    L.querySelector('#arRetry').onclick=()=>{closeLayer();startStage(ch,i);};
    L.querySelector('#arQuit').onclick=()=>advExit(ch.id);
    const hb=L.querySelector('#arHint');if(hb)hb.onclick=()=>{closeLayer();startStage(ch,i);setTimeout(showHint,350);};return;}
  const first=!stDone(ch,s)||stNew(ch,s),rw=[],r=s.reward||{};let card=null;
  if(first){(advSave()[ch.id]=advSave()[ch.id]||{})[s.id]={v:s.ver||1,t:Date.now()};
    if(r.dust){const co=Math.round(r.dust/2);SAVE.dust+=r.dust;SAVE.coins+=co;rw.push(`✨가루 +${r.dust}`,`🪙 +${co}`);}
    if(r.tickets){SAVE.tickets+=r.tickets;rw.push(`🎫 카드팩 ${r.tickets}개`);}
    if(r.card&&owned(r.card)<1){card=r.card;if(owned(card)<maxCopies(card))SAVE.collection[card]=owned(card)+1;rw.push(`🌟 ${CARDS[card].name} (모험 전용 카드)`);}
    save();}
  const last=i===ch.stages.length-1,all=ch.stages.every(x=>stDone(ch,x));
  const nextCh=ch.lab?null:ADV[ADV.indexOf(ch)+1]||null;
  const h=$('#advHud');if(h)h.hidden=true;
  banner(s.kind==='puzzle'?'성공!':'승리!');
  setTimeout(()=>playScene(s.after,ch,()=>{showHome('battle');
    const L=openLayer(`<div class="sheet advres"><div class="big">${last&&all&&!ch.lab?`${ch.icon} ${ch.num}장 완료!`:`${s.icon} ${first?'클리어!':'다시 클리어!'}`}</div><p class="muted" style="text-align:center">${s.name}</p>
      ${card?`<div class="rcard">${cardFace(CARDS[card])}</div>`:''}${rw.length?`<div class="reward">${rw.map(x=>`<span>${x}</span>`).join('')}</div>`:''}
      ${last&&all&&!ch.lab?`<p style="text-align:center;line-height:1.6">${nextCh?`다음 이야기: <b>${nextCh.icon} ${nextCh.num}장 · ${nextCh.name}</b>`:`${ch.name} 이야기는 여기까지! 다음 장은 곧 이어져요.`}</p>`:''}
      <div class="btns"><button type="button" class="btn go" id="arNext">${ch.lab?'연구소로':last?(all&&nextCh?`${nextCh.num}장으로 ›`:'확인'):'다음 이야기 ›'}</button></div></div>`);
    if(card)setTimeout(()=>{const el=L.querySelector('.rcard');if(el){const q=el.getBoundingClientRect();particles(q.left+q.width/2,q.top+q.height/2,'#ffd86b',30,140);}},300);
    let svDone=false;const next=()=>{if(ch.lab){advSheet('lab');return;}if(!last){const n=i+1;playScene(ch.stages[n].before,ch,()=>startStage(ch,n));}else if(all&&nextCh){const seen=SAVE.advSeen||(SAVE.advSeen={});if(!seen[nextCh.id]){seen[nextCh.id]=1;save();playScene(nextCh.intro,nextCh,()=>advSheet(nextCh.id));}else advSheet(nextCh.id);}else advSheet(ch.id);};
    L.querySelector('#arNext').onclick=()=>{closeLayer();if(s.kind==='puzzle'&&!svDone){svDone=true;puzzleSurvey(ch,s,'win',next);return;}next();};
  }),900);
}
/* 멀리건: 처음 손패에서 바꿀 카드를 고른다 */
function showMulligan(first,done){
  G.busy=true;const pick=new Set();
  const hand=()=>G.me.hand.filter(h=>h.id!=='coin');
  const g=G.gymRef||G.gym,LD=LEADER[g.id];
  const L=openLayer(`<div class="mull">${LD?`<div class="mlead">${leaderImg(g,'ml')}<div class="say"><b>${g.title} ${g.name}</b>${LD[2]}</div></div>`:''}<h3>처음 손패</h3>${(()=>{const sk=PA.SKILLS[G.me.skill]||PA.SKILLS.neutral;return `<p class="mskill">${sk.icon} 내 트레이너 기술 <b>${sk.n}</b> — ${sk.text} (2마나)</p>`;})()}<p class="hint">${first==='me'?'내가 <b>먼저</b> 시작해요.':'상대가 먼저 시작해요. 나는 카드 1장과 동전을 더 받아요.'}<br>바꾸고 싶은 카드를 눌러 고르세요 · 꾹 누르면 자세히</p>
    <div class="mrow"></div><button type="button" class="wide red" id="mOk">이대로 시작</button></div>`,'lock');
  const row=L.querySelector('.mrow'),ok=L.querySelector('#mOk');
  const draw=()=>{row.innerHTML=hand().map(h=>`<button type="button" class="mcard${pick.has(h.uid)?' out':''}" data-u="${h.uid}">${cardFace(CARDS[h.id],{w:76})}<span class="mx">바꾸기</span></button>`).join('');
    row.querySelectorAll('[data-u]').forEach(b=>{const u=+b.dataset.u;holdable(b,()=>peekCard(G.me.hand.find(h=>h.uid===u).id),()=>{pick.has(u)?pick.delete(u):pick.add(u);draw();});});
    ok.textContent=pick.size?`${pick.size}장 바꾸고 시작`:'이대로 시작';};
  draw();
  ok.onclick=async()=>{ok.disabled=true;
    if(pick.size){const before=new Set(G.me.hand.map(h=>h.uid));PA.mulligan('me',[...pick]);pick.clear();draw();
      row.querySelectorAll('[data-u]').forEach(b=>{if(!before.has(+b.dataset.u)){b.classList.add('fresh');}});ok.textContent='시작!';await sleep(REDUCED?200:1100);}
    closeLayer();G.busy=false;render();done();};
}
async function showSkill(sk,who,target){
  SND.card();const d=document.createElement('div');d.className='showcase';
  d.innerHTML=`<div class="sc-who">${esc(who)}</div><div class="skbig">${sk.icon}<b>${sk.n}</b></div><div class="sc-tx">${esc(sk.text)}</div>`;
  document.body.append(d);const tEl=target&&document.querySelector(`#game [data-t="${target}"]`);if(tEl)tEl.classList.add('aimed');
  await sleep(REDUCED?500:1200);d.classList.add('out');setTimeout(()=>d.remove(),260);if(tEl)tEl.classList.remove('aimed');await sleep(120);
}
/* 상대가 낸 카드를 화면 가운데 크게 보여 준다 (무슨 효과인지 읽을 수 있게) */
async function showcase(c,who,target){
  SND.card();const d=document.createElement('div');d.className='showcase';
  d.innerHTML=`<div class="sc-who">${esc(who)}</div>${cardFace(c,{w:120,fin:null})}<div class="sc-tx">${esc(cardText(c)||(c.kind==='pokemon'?`공격 ${c.atk} · 체력 ${c.hp}`:c.name))}</div>`;
  document.body.append(d);
  const tEl=target&&document.querySelector(`#game [data-t="${target}"]`);if(tEl)tEl.classList.add('aimed');
  await sleep(REDUCED?500:1400);
  d.classList.add('out');setTimeout(()=>d.remove(),260);if(tEl)tEl.classList.remove('aimed');
  await sleep(120);
}

