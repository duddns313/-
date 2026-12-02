/* ============================================================
   화면: 카드 그리기
   ============================================================ */
function artHTML(c,fin){
  if(fin==='anim'&&c.kind==='pokemon')return animImg(c,88);
  if(c.kind==='pokemon')return `<img class="spr" src="${spr(c.dex)}" alt="">`;
  if(c.art.startsWith('tr:'))return `<img class="spr trn" src="trainers/${c.art.slice(3)}.png" alt="">`;
  if(/^[a-z-]+$/.test(c.art))return `<img class="spr item" src="${itm(c.art)}" alt="">`;
  return `<span class="ic">${c.art}</span>`;
}
function cardFace(c,o={}){
  const fin=o.fin!==undefined?o.fin:shownFin(c.id);
  const cls=['cf','k-'+c.kind,'r-'+c.r];if(c.core)cls.push('core');if(o.cls)cls.push(o.cls);if(fin)cls.push('fin-'+fin);
  const band=c.kind==='pokemon'?`<span class="band" style="--tc:${TYPE_COLOR[c.type]}">${c.type}</span>`:`<span class="band" style="--tc:${KIND_COLOR[c.kind]}">${c.kind==='tool'?'도구':KIND_NAME[c.kind]}</span>`;
  return `<div class="${cls.join(' ')}"${o.w?` style="--w:${o.w}px"`:''}>
    <span class="cost${o.cost!=null&&o.cost<c.cost?' disc':''}">${o.cost!=null?o.cost:c.cost}</span>${c.from?'<span class="evo">진화</span>':''}${c.core?'<span class="corebadge">핵심</span>':''}${o.count!=null?`<span class="cnt">×${o.count}</span>`:''}
    <div class="art">${artHTML(c,fin)}</div>${band}
    <div class="nm">${c.name}</div><div class="tx">${c.from?`<span class="fromtag">← ${CARDS[c.from].name}</span> `:''}${PA.cardShort(c)}</div>
    ${c.kind==='pokemon'?`<span class="stat a">${c.atk}</span><span class="stat h">${c.hp}</span>`:`<span class="rar">${RARITY[c.r].m}</span>`}
    ${fin&&fin!=='anim'?'<i class="foil"></i>':''}${fin?`<span class="finb">${finOf(fin).i}</span>`:''}
  </div>`;
}
function infoBlock(c,unit){
  let stats=`<span class="pill c">마나 ${c.cost}</span>`;
  if(c.kind==='pokemon'){
    const a=unit?atkOf(unit):c.atk,h=unit?hpOf(unit):c.hp,mh=unit?maxHpOf(unit):c.hp;
    stats+=`<span class="pill a">공격 ${a}</span><span class="pill h">체력 ${h}${h<mh?' / '+mh:''}</span>${chip(c.type)}`;
  }else{stats+=`<span class="pill" style="background:${KIND_COLOR[c.kind]};color:#fff">${KIND_NAME[c.kind]}</span>`;if(c.type)stats+=chip(c.type);}
  stats+=`<span class="pill" style="color:var(--r-${c.r})">${RARITY[c.r].m} ${RARITY[c.r].n}</span>`;
  const notes=[];
  if(c.kind==='pokemon')for(const k of c.kw)notes.push(`<div><b>${KW[k][0]}</b> — ${KW[k][1]}</div>`);
  if(c.kind==='pokemon'&&c.from)notes.push(`<div><b>진화</b> — 필드의 ${J.eul(CARDS[c.from].name)} 이 카드로 바꿔요. 받은 피해와 공격 가능 여부는 이어져요. 필드에 ${J.i(CARDS[c.from].name)} 없으면 <b>교환</b>(마나 ${EXCHANGE_COST})으로 덱에서 가져올 수 있어요.</div>`);
  const ks=[...(c.fx||[]),...(c.bc||[]),...(c.dr||[])].map(e=>e.k);
  if(ks.includes('armor'))notes.push(`<div><b>${STATUS_HELP.armor[0]}</b> — ${STATUS_HELP.armor[1]}</div>`);
  if(ks.some(k=>k.startsWith('freeze'))||(c.kw||[]).includes('chill'))notes.push(`<div><b>${STATUS_HELP.freeze[0]}</b> — ${STATUS_HELP.freeze[1]}</div>`);
  {const all=[...(c.fx||[]),...(c.bc||[]),...(c.dr||[]),...(c.tr||[]).flatMap(x=>x.fx)];if(all.some(e=>e.need))notes.push(`<div><b>🔗 시너지</b> — 괄호 속 효과는 내 필드에 그 타입 포켓몬이 있을 때만 발동해요${all.some(e=>e.ally)?' (이 포켓몬 자신은 빼고 세요)':''}. 컨셉 덱에 넣을수록 세져요.</div>`);}
  if(ks.includes('ramp'))notes.push(`<div><b>${STATUS_HELP.ramp[0]}</b> — ${STATUS_HELP.ramp[1]}</div>`);
  const cc=c.kind==='pokemon'?conceptOf(c.type):null;
  if(cc&&cc.id!=='neutral')notes.push(`<div><b>${cc.icon} ${c.type} 컨셉: ${cc.name}</b> — ${cc.desc}</div>`);
  if(c.core)notes.push(`<div><b>⭐ 핵심 카드</b> — ${(cc=>cc.icon+' '+cc.name)(CONCEPTS.find(x=>x.id===PA.cardConcept(c)))} 덱의 시너지를 끌어올리는 엔진 카드예요. 카드팩에서만 나와요.</div>`);
  if(c.tr)notes.push('<div><b>"~할 때마다" 능력</b> — 이 포켓몬이 필드에 있는 동안 계속 발동해요.</div>');
  if(c.kind==='supporter')notes.push('<div><b>서포터</b> — 한 턴에 1장만 쓸 수 있어요.</div>');
  if(c.kind==='tool')notes.push('<div><b>포켓몬의 도구</b> — 포켓몬마다 1개만 붙일 수 있어요.</div>');
  if(c.kind==='stadium')notes.push('<div><b>경기장</b> — 양쪽 모두에게 적용돼요. 새 경기장이 나오면 바뀌어요.</div>');
  if(unit){
    if(unit.tool)notes.push(`<div><b>붙인 도구: ${CARDS[unit.tool].name}</b> — ${CARDS[unit.tool].tool}</div>`);
    if(unit.kwX.includes('taunt')&&!c.kw.includes('taunt'))notes.push('<div><b>도발</b> — 카드 효과로 얻었어요.</div>');
    if(unit.tmp)notes.push(`<div><b>이번 턴 공격력 +${unit.tmp}</b></div>`);
  }
  let typeNote='';
  if(c.type&&CHART[c.type]&&CHART[c.type][0].length)typeNote=`<p class="muted">${c.type} 타입으로 공격하면 ${CHART[c.type][0].join('·')} 타입에게 효과가 굉장해요 (피해 +1).</p>`;
  return `<div class="dtop">${cardFace(c,{w:120})}<div class="dinfo"><h3>${c.name}</h3><div class="dstats">${stats}</div><p>${cardText(c)||'특별한 능력 없음'}</p></div></div>
    ${notes.length?`<div class="rules">${notes.join('')}</div>`:''}${typeNote}`;
}

