/* ============================================================
   포켓몬 로드 (로그라이크) 화면 — 시작 포켓몬 고르기 · 지도 · 전투 · 보상 · 쉼터 · 보물 · 보스 진화
   규칙은 rogue.js(RG). 한 판은 SAVE.rogue.run 에 노드마다 저장(전투 중에 나가면 그 전투를 처음부터)
   ============================================================ */
const RGS=()=>SAVE.rogue||(SAVE.rogue={run:null,stats:{runs:0,clears:0,best:0}});
const RG_ST={doze:['잠기운','😪'],nightmare:['악몽','🌙'],curse:['저주받음','💀'],deepSleep:['깊은 잠','💤'],dreamland:['꿈나라','☁️'],badDreams:['나쁜 꿈','😈'],nmGrow:['악몽의 주인','👁️'],sleepGuard:['밤의 장막','🌑'],curseDoll:['저주 인형','🪆'],mimicPlus:['흉내 달인','🎭'],mimicFlow:['손에 익음','🌀'],gooey:['끈적끈적','🫠'],keepHalf:['탄성','🟣'],tfJoy:['변장 놀이','🎉'],mirrorBody:['거울 몸','🪞'],gallery:['화랑','🖼️'],copyBuff:['복제 세포','🧬'],reflectAll:['거울 반사','🪞'],furyGuard:['단단한 비늘','🐟'],brink:['벼랑 끝','🩸'],longFury:['끓어오르는 분노','♨️'],surgePower:['용의 기세','🐲'],karpPride:['잉어킹의 자존심','🎣'],legendKarp:['전설의 잉어킹','🌟'],moxie:['자기과신','😤'],intimidate:['위협','😱'],bide:['참기','🫸'],chill:['냉기','❄️'],rageBlock:['분노','😤'],guardAtk:['역습 태세','🐚'],corruption:['꽃가루 폭주','🌼'],leafArmor:['낙엽 갑옷','🍂'],frail:['손상','🩹'],tempAtk:['이번 턴 공격↑','💪'],combo:['불꽃 연무','🌫️'],heatKeep:['화롯불','🏺'],magmaArmor:['마그마 갑옷','🪨'],counter:['카운터','↩️'],keepBlock:['거북이 요새','🏯'],rainDish:['젖은접시','🍽️'],ripple:['물결','〰️'],powderHell:['가루 지옥','😵'],chloro:['엽록소','🍃'],solarPower:['솔라파워','🔆'],multiHit:['덩굴 뻗기','🌿'],rain:['비(턴)','🌧️'],switchEnergy:['파도의 기세','⚡'],ingrain:['뿌리박기','🌾'],autoSeed:['그래스필드','🌿'],switchBlock:['자세 바꿀 때 막기','🔄'],switchDmg:['자세 바꿀 때 피해','💥'],atk:['공격↑','⚔️'],def:['방어↑','🛡️'],weak:['약화','🔻'],vuln:['취약','💔'],poison:['독','☠️'],burn:['화상','🔥'],seed:['씨뿌리기','🌱'],sleep:['잠듦','💤'],regen:['아쿠아링','💧'],sun:['햇빛(턴)','☀️'],blaze:['맹화','🔆']};
let RGmapSel=null;
const RG_NODE_INFO={weak:'야생 포켓몬과 싸워요. 이기면 코인과 새 기술을 골라요.',strong:'더 강한 야생 포켓몬 무리와 싸워요. 그만큼 보상도 좋아요.',elite:'아주 강한 포켓몬과 싸워요. 이기면 지닌 물건도 하나 얻어요.',event:'무슨 일이 생길지 몰라요. 대부분 이벤트지만 가끔 전투·상점·보물이 나와요.',shop:'코인으로 기술과 지닌 물건을 사거나, 필요 없는 기술을 지울 수 있어요.',rest:'푹 쉬어서 체력을 회복하거나, 기술 하나를 강화해요.',treasure:'지닌 물건 하나를 얻어요.',boss:'이 지역의 마지막 상대예요.'};
const RG_NODE={weak:['🐾','야생'],strong:['⚔️','강한 야생'],elite:['😈','강적'],event:['❓','이벤트'],shop:['🛒','상점'],rest:['🏥','포켓몬센터'],treasure:['🎁','보물'],boss:['👑','보스']};
let RGsel=null,RGbusy=false,RGU=null; // RGU: 방금 낸 카드 되돌리기 사진 (적 차례 전까지 한 턴에 1번)
/* ---------- 용어 사전: 글 속 용어를 누르면 설명 팝업, 팝업 안에서도 타고 들어감(← 뒤로) ---------- */
let RGgl=[],RGterms=null;
function rgTerms(){if(RGterms)return RGterms;const list=[];for(const [k,g] of Object.entries(RG.GLOSSARY)){list.push([g.name,k]);for(const a of g.aka||[])list.push([a,k]);}
  list.sort((a,b)=>b[0].length-a[0].length);RGterms={list,re:new RegExp(list.map(([t])=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g'),map:Object.fromEntries(list)};return RGterms;}
// HTML 태그 밖 글자에서만 용어를 찾아 밑줄 링크로
function rgLink(html){if(!html)return html;const T=rgTerms();return String(html).split(/(<[^>]+>)/).map(part=>part.startsWith('<')?part:part.replace(T.re,m=>`<u class="kw" data-kw="${T.map[m]}">${m}</u>`)).join('');}
function rgGlossary(k,push=true){const g=RG.GLOSSARY[k];if(!g)return;if(push)RGgl.push(k);
  const body=g.text.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,(m,t,l)=>{const kk=rgTerms().map[t];return kk?`<u class="kw" data-kw="${kk}">${l||t}</u>`:(l||t);});
  openLayer(`<div class="sheet rgsheet rggloss"><h3>${g.icon} ${g.name} <small>${g.cat}</small></h3><p class="rgglt">${body}</p>
    <div class="btns">${RGgl.length>1?'<button type="button" class="btn" id="glBack">← 뒤로</button>':''}<button type="button" class="btn" id="glAll">📖 사전</button><button type="button" class="btn go" id="glClose">닫기</button></div></div>`);
  const L=$('#layer');const b=L.querySelector('#glBack');if(b)b.onclick=()=>{RGgl.pop();rgGlossary(RGgl[RGgl.length-1],false);};
  L.querySelector('#glAll').onclick=()=>rgEncyclopedia();L.querySelector('#glClose').onclick=()=>{RGgl=[];closeLayer();};}
function rgEncyclopedia(){RGgl=[];const order=['기본','상태','파이리','꼬부기','이상해씨','잉어킹','팬텀','메타몽','적 특성','방해·저주'],cats=Object.fromEntries(order.map(c=>[c,[]]));for(const [k,g] of Object.entries(RG.GLOSSARY))(cats[g.cat]=cats[g.cat]||[]).push([k,g]);
  openLayer(`<div class="sheet rgsheet rggloss"><h3>📖 포켓몬 로드 사전</h3>${Object.entries(cats).filter(([c,l])=>l.length).map(([c,list])=>`<h4>${c}</h4><div class="rgglist">${list.map(([k,g])=>`<button type="button" class="kwbtn" data-kw="${k}">${g.icon} ${g.name}</button>`).join('')}</div>`).join('')}
    <div class="btns"><button type="button" class="btn go" data-close>닫기</button></div></div>`);}
// 로그라이크 화면과 겹창 어디서든 용어를 누르면(카드 버튼보다 먼저) 사전
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-kw]');if(!t||!(t.closest('#rogue')||t.closest('#layer')))return;e.preventDefault();e.stopPropagation();
  if(t.classList.contains('kwbtn'))RGgl=[];else if(!t.closest('.rggloss'))RGgl=[];rgGlossary(t.dataset.kw);},true);
function rgShow(html){SND.music(html.includes('class="rgcombat"')?'battle':'route');const R=$('#rogue');$('#home').hidden=true;$('#game').hidden=true;$('#editor').hidden=true;R.hidden=false;R.classList.toggle('fit',html.includes('class="rgcombat"'));R.innerHTML=html;R.scrollTop=0;return R;}
function rgExit(){const R=$('#rogue');R.hidden=true;R.innerHTML='';showHome('battle');}
/* 카드 글자 */
/* 카드 글자: live면 지금 상태(공격↑·약화·손상·지닌 물건·방어↑)가 반영된 숫자를 굵게, 기본보다 크면 초록·작으면 빨강 */
const RG_DUMMY={type:'',st:{vuln:0},fly:0};
function rgNum(v,base){return `<em class="${v>base?'up':v<base?'down':''}">${v}</em>`;}
function rgFxText(c,live){if(c.text)return c.text;const out=[],C=live&&RG.C,h=C&&C.hero;for(const e of c.fx){switch(e.k){
  case 'dmg':{const mh=e.hits>1?(C?h.st.multiHit||0:0):0,v=C?RG.dmgToFoe(c,e.n+mh,RG_DUMMY):e.n,v2=C&&e.hits>1?RG.dmgToFoe(c,e.n+mh,RG_DUMMY,1):v;
    out.push(`${c.target==='all'?'모두 ':''}피해 ${e.hits>1&&v2!==v?`${rgNum(v,e.n)}+${rgNum(v2,e.n)}×${e.hits-1}`:`${rgNum(v,e.n)}${e.hits>1?`×${e.hits}`:''}`}`);break;}
  case 'block':{const v=C?Math.floor((e.n+h.st.def)*(h.st.frail>0?0.75:1)):e.n;out.push(`막기 ${rgNum(v,e.n)}`);break;}case 'draw':out.push(`${e.n}장 뽑기`);break;
  case 'heal':out.push(`체력 ${e.n} 회복`);break;case 'blockToDmg':out.push(C?`피해 ${rgNum(h.block,h.block)} · 막기만큼`:'막기만큼 피해');break;case 'poisonX':out.push(`상대 독 ×${e.n}`);break;case 'lifesteal':out.push('준 피해의 ⅓ 회복');break;
  case 'heat':out.push(`🔥 열기 +${e.n}`);break;
  case 'heatBlast':out.push(C?`피해 ${rgNum(RG.dmgToFoe(c,e.n+h.heat*e.per,RG_DUMMY),e.n)} · 열기 소모`:`피해 ${e.n}+열기×${e.per} · 열기 소모`);break;
  case 'dmgBurn':{const v=C?RG.dmgToFoe(c,e.n,RG_DUMMY):e.n;out.push(`피해 ${rgNum(v,e.n)} · 화상이면 +${e.bonus}`);break;}
  case 'burnX':out.push(`모든 적의 화상 ×${e.n}`);break;
  case 'stance':out.push(e.s==='shell'?'🐢 껍질 자세':e.s==='surge'?'🌊 물살 자세':'자세 풀기');break;
  case 'dmgStance':{const v=C?RG.dmgToFoe(c,e.n,RG_DUMMY):e.n;out.push(`피해 ${rgNum(v,e.n)} · 🌊2회 · 🐢막기 ${e.shellBlock}`);break;}
  case 'plant':out.push(`${RG.SEED[e.s].icon} ${RG.SEED[e.s].name} 심기`);break;
  case 'bloom':out.push('🌸 모든 씨앗 개화');break;case 'slots':out.push(`화분 +${e.n}칸`);break;
  case 'dmgPerSeed':out.push(C?`피해 ${rgNum(RG.dmgToFoe(c,e.n*h.seeds.length,RG_DUMMY),e.n)} · 씨앗×${e.n}`:`피해 씨앗×${e.n}`);break;
  case 'blazeUp':out.push('맹화 문턱 ⅓ → ½');break;
  case 'endure':out.push('이번 턴 쓰러지지 않음');break;
  case 'heatEnergy':out.push(`열기 ${e.min} 이상이면 기력 +${e.n}`);break;
  case 'blockPerHeat':out.push(C?`막기 ${rgNum(h.heat*e.n+h.st.def,0)} · 열기×${e.n}`:`막기 열기×${e.n}`);break;
  case 'dmgHp':{const base=e.n+(C?Math.floor(e.max*h.hp/h.maxHp):e.max);const v=C?RG.dmgToFoe(c,base,RG_DUMMY):base;out.push(`모두 피해 ${rgNum(v,e.n+e.max)} · 체력이 많을수록 셈`);break;}
  case 'stanceSwap':out.push('🐢↔🌊 자세 바꾸기');break;
  case 'dmgLow':{const v=C?RG.dmgToFoe(c,e.n,RG_DUMMY):e.n;out.push(`피해 ${rgNum(v,e.n)} · 체력 절반 이하 적에게 ×2`);break;}
  case 'hitsPerSeed':{const v=C?RG.dmgToFoe(c,e.n+(h.st.multiHit||0),RG_DUMMY):e.n,p=1+(e.plus||0);out.push(`피해 ${rgNum(v,e.n)}×${C?h.seeds.length+p:`(씨앗+${p})`}`);break;}
  case 'hitsSlots':{const v=C?RG.dmgToFoe(c,e.n+(h.st.multiHit||0),RG_DUMMY):e.n;out.push(`피해 ${rgNum(v,e.n)}×${C?h.slots:'화분 칸 수'}`);break;}
  case 'dmgPerPlayed':{const b=e.n+(C?e.per*(C.played||0):0),v=C?RG.dmgToFoe(c,b,RG_DUMMY):b;out.push(`${c.target==='all'?'모두 ':''}피해 ${rgNum(v,e.n)} · 이번 턴 쓴 기술마다 +${e.per}`);break;}
  case 'dmgPerAtk':{const b=e.n+(C?e.per*((C.kinds||{}).atk||0):0),v=C?RG.dmgToFoe(c,b,RG_DUMMY):b;out.push(`피해 ${rgNum(v,e.n)} · 이번 턴 쓴 공격마다 +${e.per}`);break;}
  case 'dmgIfDef':{const v=C?RG.dmgToFoe(c,e.n,RG_DUMMY):e.n;out.push(`피해 ${rgNum(v,e.n)} · 이번 턴 방어를 썼으면 ×2`);break;}
  case 'hitsSkillHand':{const v=C?RG.dmgToFoe(c,e.n+(h.st.multiHit||0),RG_DUMMY):e.n,k=C?C.hand.filter(x=>RG.cardOf(x).kind==='skill').length:null;out.push(`피해 ${rgNum(v,e.n)}×${k!=null?k:'손의 변화 기술 수'}`);break;}
  case 'comboBonus':out.push(`앞서 ${e.min}장 썼으면 기력 +${e.energy} · ${e.draw}장 뽑기`);break;
  case 'dmgHeat':{const b=e.n+(C?h.heat*e.per:0),v=C?RG.dmgToFoe(c,b,RG_DUMMY):b;out.push(`모두 피해 ${rgNum(v,e.n)} · 열기마다 +${e.per}`);break;}
  case 'pierce':{const v=C?RG.dmgToFoe(c,e.n,RG_DUMMY):e.n;out.push(`${c.target==='all'?'모두 ':''}막기 무시 피해 ${rgNum(v,e.n)}`);break;}
  case 'dmgIfAtk':{const v=C?RG.dmgToFoe(c,e.n,RG_DUMMY):e.n;out.push(`피해 ${rgNum(v,e.n)} · 공격↑이 있으면 2번`);break;}
  case 'rampage':{const b=e.n+(C&&C.rampage?(C.rampage[c.id]||0)*e.inc:0),v=C?RG.dmgToFoe(c,b,RG_DUMMY):b;out.push(`피해 ${rgNum(v,e.n)} · 이번 전투에서 쓸 때마다 +${e.inc}`);break;}
  case 'blockIfShell':out.push(`🐢껍질이면 막기 +${e.n}`);break;
  case 'blockToDmgAll':out.push(C?`모두 피해 ${h.block} · 내 막기만큼, 막기 0`:'모두에게 내 막기만큼 피해 · 막기 0');break;
  case 'dmgBlocked':{const b=e.n+(C?C.blockedLast||0:0);out.push(`피해 ${C?rgNum(b,e.n):e.n} + 지난 적 턴에 막아 낸 피해`);break;}
  case 'blockRain':out.push(C?`막기 +${(h.st.rain||0)*e.per} (남은 비만큼)`:'남은 비 턴만큼 막기');break;
  case 'dmgRain':{const b=e.n+(C?(h.st.rain||0)*e.per:0),v=C?RG.dmgToFoe(c,b,RG_DUMMY):b;out.push(`모두 피해 ${rgNum(v,e.n)} · 남은 비 1턴마다 +${e.per}`);break;}
  case 'rainX':out.push(`남은 비 ×${e.n}`);break;
  case 'discardRand':out.push(`손에서 무작위 ${e.n}장 버리기`);break;
  case 'dmgPerDiscard':{const b=e.n+(C?(C.discarded||0)*e.per:0),v=C?RG.dmgToFoe(c,b,RG_DUMMY):b;out.push(`피해 ${rgNum(v,e.n)} · 버린 카드마다 +${e.per}`);break;}
  case 'dmgStorm':{const b=e.n+(C?(h.st.rain||0):0),v=C?RG.dmgToFoe(c,b,RG_DUMMY):b;out.push(`모두 피해 ${rgNum(v,e.n)} · +비`);break;}
  case 'dmgPerStatus':{const v=C?RG.dmgToFoe(c,e.n,RG_DUMMY):e.n;out.push(`피해 ${rgNum(v,e.n)} · 적의 나쁜 상태마다 +${e.per}`);break;}
  case 'dmgIfPoison':{const v=C?RG.dmgToFoe(c,e.n,RG_DUMMY):e.n;out.push(`피해 ${rgNum(v,e.n)} · 독 걸린 적에게 ×2`);break;}
  case 'growth':out.push(`공격↑ ${e.atk} · 방어↑ ${e.def} (☀️햇빛이면 두 배)`);break;
  case 'healSun':out.push(`체력 ${e.n} 회복 (☀️햇빛이면 두 배)`);break;
  case 'metronome':out.push('무작위 고급·희귀 기술을 공짜로 사용');break;
  case 'fury':out.push(`💢 격분 +${e.n}`);break;
  case 'dmgLost':{const b=e.n+(C?Math.floor((h.maxHp-h.hp)/e.per):0),v=C?RG.dmgToFoe(c,b,RG_DUMMY):b;out.push(`피해 ${rgNum(v,e.n)} · 잃은 체력 ${e.per}마다 +1`);break;}
  case 'dmgLostHalf':{const b=e.n+(C?Math.floor((h.maxHp-h.hp)/3):0),v=C?RG.dmgToFoe(c,b,RG_DUMMY):b;out.push(`피해 ${rgNum(v,e.n)} · 잃은 체력의 ⅓만큼 +`);break;}
  case 'dmgHalfHp':{const v=C?RG.dmgToFoe(c,h.hp<=h.maxHp/2?e.low:e.n,RG_DUMMY):e.n;out.push(`피해 ${rgNum(v,e.n)} · 체력이 절반 이하면 ${e.low}`);break;}
  case 'dmgIfHit':{const v=C?RG.dmgToFoe(c,C.hitLast>0?e.n*2:e.n,RG_DUMMY):e.n;out.push(`피해 ${rgNum(v,e.n)} · 지난 적 턴에 맞았으면 ×2`);break;}
  case 'dmgHitCount':{const b=e.n+(C?e.per*(C.hitTotal||0):0),v=C?RG.dmgToFoe(c,b,RG_DUMMY):b;out.push(`모두 피해 ${rgNum(v,e.n)} · 이번 전투에서 맞은 횟수마다 +${e.per}`);break;}
  case 'dmgFuryPer':{const b=e.n+(C?Math.floor((h.fury||0)/e.per):0),v=C?RG.dmgToFoe(c,b,RG_DUMMY):b;out.push(`피해 ${rgNum(v,e.n)} · 격분 ${e.per}마다 +1`);break;}
  case 'furyBlast':out.push(C?`피해 ${rgNum(RG.dmgToFoe(c,e.per*(h.fury||0),RG_DUMMY),0)} · 격분을 모두 씀`:`격분 1마다 피해 ${e.per} · 격분을 모두 씀`);break;
  case 'hpLoss':out.push(`체력 ${e.n} 잃음`);break;
  case 'transformNow':out.push('바로 격노 (격노 중이면 격분 가득)');break;
  case 'killEnergy':out.push(`쓰러뜨리면 기력 +${e.n}`);break;case 'killFury':out.push(`쓰러뜨리면 💢 격분 +${e.n}`);break;
  case 'killBlock':out.push(`쓰러뜨린 적마다 막기 ${e.n}`);break;case 'killMaxHp':out.push(`쓰러뜨리면 최대 체력 +${e.n}`);break;
  case 'dmgSplash':{const b=e.n+(C?e.per*(C.splashes||0):0),v=C?RG.dmgToFoe(c,b,RG_DUMMY):b;out.push(`피해 ${rgNum(v,e.n)} · 이번 전투에서 쓴 튀어오르기마다 +${e.per}`);break;}
  case 'hitsSplashDeck':{const v=C?RG.dmgToFoe(c,e.n,RG_DUMMY):e.n,k=C?C.run.deck.filter(x=>RG.CARD[x.id]&&RG.CARD[x.id].splash).length:null;out.push(`모두 피해 ${rgNum(v,e.n)}×${k!=null?k:'덱의 튀어오르기 수'}`);break;}
  case 'fetchSplash':out.push('버린 카드에서 튀어오르기 1장을 손으로');break;
  case 'dmgIfWeak':{const v=C?RG.dmgToFoe(c,e.n,RG_DUMMY):e.n;out.push(`피해 ${rgNum(v,e.n)} · 약화 걸린 적에게 ×2`);break;}
  case 'dmgPerWeak':{const v=C?RG.dmgToFoe(c,e.n,RG_DUMMY):e.n;out.push(`피해 ${rgNum(v,e.n)} · 적의 약화 1마다 +${e.per}`);break;}
  case 'furyPerWeak':out.push(`약화 걸린 적마다 💢 격분 +${e.n}`);break;
  case 'taunt':out.push('적의 다음 행동을 가장 센 공격으로');break;
  case 'dmgSleep':{const v=C?RG.dmgToFoe(c,e.n,RG_DUMMY):e.n;out.push(`${c.target==='all'?'모두 ':''}피해 ${rgNum(v,e.n)} · 잠든 적에게 ×${e.mul||2}`);break;}
  case 'nightmareX':out.push(`악몽 ×${e.n}`);break;
  case 'blockIfSleep':out.push(`잠든 적이 있으면 막기 +${e.n}`);break;
  case 'dmgIfFoeAtk':{const v=C?RG.dmgToFoe(c,e.n,RG_DUMMY):e.n,v2=C?RG.dmgToFoe(c,e.hi,RG_DUMMY):e.hi;out.push(`피해 ${rgNum(v,e.n)} · 적이 공격하려 하면 ${rgNum(v2,e.hi)}`);break;}
  case 'ghost':out.push('이번 적 차례에 받는 공격 피해 0');break;
  case 'sleepNow':out.push('바로 잠듦');break;
  case 'mimic':out.push('이 적을 흉내');break;
  case 'drawMimic':out.push(`흉내 카드 ${e.n}장을 손으로`);break;
  case 'copyIntent':out.push('이 적의 다음 행동을 지금 내가 씀');break;
  case 'repeatMimic':out.push('마지막으로 쓴 흉내 기술을 한 번 더'+(c.repName?` (지금: ${c.repName})`:''));break;
  case 'cloneMimic':out.push('손의 흉내 카드 1장 복사 (이번 턴만)');break;
  case 'addMimic':out.push(`흉내내기 ${e.n}장을 손에 (이번 턴만)`);break;
  case 'dmgTf':{const b=e.n+(C?e.per*(C.tfCount||0):0),v=C?RG.dmgToFoe(c,b,RG_DUMMY):b;out.push(`${c.target==='all'?'모두 ':''}피해 ${rgNum(v,e.n)} · 이번 전투에서 흉내 낸 횟수마다 +${e.per}`);break;}
  case 'blockIfTf':out.push(`막기 ${e.n} · 이번 전투에 흉내 냈으면 +${e.bonus}`);break;
  case 'coins':out.push(`코인 +${e.n}`);break;
  case 'copyAtk':out.push(`이 적의 공격↑만큼 내 공격↑ (최소 ${e.min||0})`);break;
  case 'stealBlock':out.push('이 적의 막기를 빼앗아 내 막기로');break;
  case 'stealAtk':out.push(`${c.target==='all'?'모든 적의':'이 적의'} 공격↑를 빼앗음`);break;
  case 'dmgIntent':out.push(`이 적이 하려는 공격만큼 피해 (공격이 아니면 ${e.n})`);break;
  case 'reflectAll':out.push('이번 적 차례에 받는 공격 피해를 그 적에게 돌려줌');break;
  case 'sketch':out.push('이 적의 다음 행동을 스케치');break;
  case 'dmgPerSketch':{const k=C?C.run.deck.filter(x=>/^sk_/.test(x.id)).length:0,b=e.n+e.per*k,v=C?RG.dmgToFoe(c,b,RG_DUMMY):b;out.push(`피해 ${rgNum(v,e.n)} · 덱의 스케치한 기술마다 +${e.per}`);break;}
  case 'blockPerSketch':out.push(`막기 ${e.n} · 덱의 스케치한 기술마다 +${e.per}`);break;
  case 'fetchSketch':out.push('스케치한 기술 1장을 손으로');break;
  case 'drawPerSketch':out.push(`덱의 스케치한 기술 수만큼 뽑기 (최대 ${e.max||4})`);break;
  case 'dmgToBlock':{const v=C?RG.dmgToFoe(c,e.n,RG_DUMMY):e.n;out.push(`피해 ${rgNum(v,e.n)} · 준 피해만큼 막기 · 🐢껍질이면 ×2`);break;}
  case 'recoil':out.push(`나도 ${e.n} 피해`);break;case 'tired':out.push('다음 턴 기력 -2');break;case 'energyNext':out.push(`다음 턴 기력 +${e.n}`);break;case 'cleanse':out.push('내 나쁜 상태 지움');break;
  case 'foe':case 'self':for(const [k,v] of Object.entries(e))if(e.k==='self'&&RG_SELFTXT[k])out.push(RG_SELFTXT[k](v));else if(k==='rain')out.push(`물 기술 피해 +${v}`);else if(k==='switchEnergy')out.push(`자세를 바꾸면 기력 +${v} (턴마다 한 번)`);else if(k==='ingrain')out.push(`매 턴 시작에 막기 ${v}`);else if(k!=='k'&&RG_ST[k])out.push(e.k==='self'?`${RG_ST[k][0]} ${v}`:`${c.target==='all'?'모두 ':''}${RG_ST[k][0]} ${v}`);break;}}
  if(c.sunFree)out.push('☀️햇빛이면 기력 0');if(c.kind!=='power'&&c.exhaust)out.push('<small>소멸</small>');const o2=[];for(const l of out){const t=o2[o2.length-1];if(t&&t.l===l)t.n++;else o2.push({l,n:1});}
  const txt=o2.map(x=>x.n>1?`${x.l} ×${x.n}`:x.l).join('<br>');
  if(c.mimOn)return `<span class="rgtf on">${c.sketch?'🖌️':'🎭'} ${c.mimOn}</span>${txt}`;
  if(c.mimic&&!c.mv)return txt+`<span class="rgtf">흉내 중: 그 적의 기술${(c.mimX||[]).length?' + '+rgFxText({...c,fx:c.mimX,mimic:false,exhaust:false,text:null},false):''}</span>`;
  if(c.innate)return '<small>처음부터 손에</small><br>'+txt;
  if(c.tf&&!c.tfOn)return txt+`<span class="rgtf">격노 중: ${rgFxText({...c,...c.tf,tf:null,exhaust:false,text:null},false)}</span>`;return c.tfOn?`<span class="rgtf on">격노 중</span>${txt}`:txt;}
const RG_SELFTXT={deepSleep:v=>`적이 잠들 때 잠듦 +${v}`,dreamland:v=>`턴을 시작할 때 모든 적 잠기운 +${v}`,badDreams:v=>`적이 잠들 때마다 그 적에게 악몽 ${v}`,nmGrow:v=>`턴 끝에 잠든 적마다 악몽 +${v}`,sleepGuard:v=>`턴을 시작할 때 잠든 적마다 막기 ${v}`,curseDoll:v=>`체력을 잃을 때마다 무작위 적 저주받음 +${v}`,mimicPlus:v=>`흉내 낸 기술의 피해·막기 +${v}`,mimicFlow:v=>`흉내 낸 기술을 쓸 때마다 카드 ${v}장 뽑기 (턴마다 2번)`,gooey:v=>`나를 공격한 적에게 약화 ${v}`,keepHalf:()=>'턴이 바뀌어도 막기의 절반이 남음',tfJoy:v=>`흉내 낼 때마다 막기 ${v} · 카드 1장 뽑기`,mirrorBody:v=>`공격을 막아 낼 때마다 그 적에게 피해 ${v}`,gallery:v=>`스케치한 기술의 피해·막기 +${v}`,copyBuff:()=>'흉내 낼 때 그 적의 공격↑만큼(최소 1) 내 공격↑',bide:()=>'이번 적 턴에 받는 피해를 때린 적에게 돌려줌',furyGuard:()=>'턴을 시작할 때 격분의 절반만큼 막기',brink:v=>`체력을 잃을 때마다 격분 +${v}`,longFury:v=>`변신 중 격분이 턴마다 ${Math.max(1,4-v)}씩 줄어요`,surgePower:v=>`변신 중이면 턴을 시작할 때 기력 +${v}`,karpPride:v=>`튀어오르기를 쓸 때마다 무작위 적 피해 ${v}`,legendKarp:()=>'튀어오르기의 막기·격분 두 배',moxie:v=>`적을 쓰러뜨릴 때마다 공격↑ ${v}`,intimidate:v=>`턴을 시작할 때 모든 적 약화 ${v}`,autoSeed:v=>`매 턴 무작위 씨앗 ${v}개 심기`,rageBlock:v=>`이번 턴 공격할 때마다 막기 ${v}`,guardAtk:v=>`방어할 때마다 그 턴 공격↑ ${v}`,corruption:()=>'변화 기술 기력 0 · 대신 쓰면 소멸',leafArmor:v=>`카드가 소멸할 때마다 막기 ${v}`,tempAtk:v=>`이번 턴 공격↑ ${v}`,rain:v=>`🌧️ 비 ${v}턴`,combo:v=>`턴의 3번째 기술부터 불꽃 피해 +${v}`,heatKeep:()=>'열기가 식지 않음',magmaArmor:v=>`열기 8 이상이면 받는 피해 -${v}`,counter:v=>`나를 때린 적에게 피해 ${v}`,keepBlock:()=>'막기가 다음 턴까지 남음',rainDish:()=>'비가 오면 턴 끝마다 체력 2 회복',ripple:v=>`카드를 버릴 때마다 막기 ${v}`,powderHell:()=>'나쁜 상태 걸린 적에게 씨앗 효과 ×2',chloro:v=>`☀️햇빛이면 매 턴 ${v}장 더 뽑기`,solarPower:v=>`☀️햇빛이면 공격 피해 +${v}`,multiHit:v=>`여러 번 때리면 한 번마다 피해 +${v}`,sun:v=>`☀️ 햇빛 ${v}턴`};
const RG_KIND={atk:['⚔️','공격'],def:['🛡️','방어'],skill:['✨','변화'],power:['🌟','특성'],status:['🚫','방해']};
function rgCardHTML(raw,i,opts={}){const c=RG.cardOf(raw),col=TYPE_COLOR[c.type]||'#888',k=RG_KIND[c.kind]||['',''];
  const txt=rgFxText(c,opts.hand),live=!opts.hand||RGsel===i;const rar={C:'일반',U:'고급',R:'희귀'}[c.r];
  const ax=rgAxInfo(c.id,opts.sid);const run0=opts.axn&&RGS().run;
  return `<button type="button" class="rgcard k-${c.kind} r-${c.r}${opts.dim?' dim':''}${RGsel===i&&opts.hand?' sel':''}${c.up?' upg':''}${ax?' hasax':''}" ${i!=null?`data-ci="${i}"`:''} style="--tc:${col}${ax?`;--ax:${ax.col}`:''}">${ax&&run0?`<span class="rgc-axn">내 덱에 이 방향 ${rgAxCount(run0,ax.k)}장</span>`:''}
    <span class="rgc-head"><span class="rgc-cost">${c.unplayable?'—':c.cost}</span><b class="rgc-name">${c.name}</b><i class="rgc-k" title="${c.type} · ${k[1]}">${k[0]}</i>${rar?`<i class="gem g-${c.r}" title="${rar}">◆</i>`:''}</span>
    <span class="rgc-text">${live?rgLink(txt):txt}</span>${rgAxChip(c.id,opts.sid)}</button>`;}
/* [C7] 덱 방향(축) 색: 포켓몬마다 6개 방향 순서대로 */
const RG_AXCOL=['#e5483a','#f0a020','#c9a800','#3a8ad8','#2fb24a','#a04ad8'];
function rgAxInfo(id,sid){sid=sid||(RGS().run&&RGS().run.starter);const a=sid&&RG.axOf(id,sid),A=sid&&RG.AXES[sid];if(!a||!A||!A[a])return null;return {k:a,d:A[a],col:RG_AXCOL[Object.keys(A).indexOf(a)]||'#888'};}
function rgAxCount(run,k){return run.deck.filter(c=>{const x=rgAxInfo(c.id,run.starter);return x&&x.k===k;}).length;}
function rgAxSummary(run){const A=RG.AXES[run.starter];if(!A)return '';const L=Object.keys(A).map(k=>[k,rgAxCount(run,k)]).filter(x=>x[1]>0);if(!L.length)return '';
  return `<div class="rgaxsum">${L.map(([k,n])=>`<span style="--ax:${RG_AXCOL[Object.keys(A).indexOf(k)]}">${A[k][0]} ${A[k][1]} <b>${n}</b></span>`).join('')}</div>`;}
function rgAxChip(id,sid){sid=sid||(RGS().run&&RGS().run.starter);const a=sid&&RG.axOf(id,sid),d=a&&RG.AXES[sid][a];return d?`<span class="rgc-ax">${d[0]} ${d[1]}</span>`:'';}
/* 고른 카드가 각 상대에게 줄 피해 미리 보기 (취약·비행·여러 번 반영) */
function rgPreview(f){const C=RG.C;if(RGsel==null||!C.hand[RGsel]||f.hp<=0||f.fled)return '';const c=RG.cardOf(C.hand[RGsel]);let tot=0,any=false;
  for(const e of c.fx)if(e.k==='dmg'){any=true;const mh=(e.hits||1)>1?C.hero.st.multiHit||0:0;let fly=f.fly;for(let k=0;k<(e.hits||1);k++){const per=RG.dmgToFoe(c,e.n+mh,f,k);tot+=fly>0?Math.floor(per/2):per;if(fly>0)fly--;}}else if(e.k==='blockToDmg'){any=true;tot+=RG.dmgToFoe(c,C.hero.block,f);}
  if(!any||(c.target!=='foe'&&c.target!=='all'))return '';const eff=1;
  return `<div class="rgpred">예상 -${tot}${eff>1?' <b>효과 굉장!</b>':eff<1?' <i>효과 별로</i>':''}</div>`;}
const RG_TRAIT={fly:['🪶','비행','받는 피해 절반. 맞을 때마다 1씩 줄고, 0이 되면 떨어져서 한 턴 쉬어요. 여러 번 때리는 기술이 좋아요.'],curl:['🐚','웅크리기','처음 맞으면 막기를 얻어요. 약한 공격으로 먼저 벗겨 내요.'],
  rage:['😡','분노','맞을 때마다 공격↑.'],poisonSkin:['🌵','독가시','때릴 때마다 나도 독 1.'],thorns:['🌵','가시','때릴 때마다 나도 피해.'],phase:['🔥','2단계','체력이 절반이 되면 패턴이 바뀌어요.']};
function rgIntentKind(f){const m=f.intent||{};if(f.st&&f.st.sleep>0)return 'idle';if(m.intent==='stun'||m.intent==='charge')return 'idle';if(m.dmg)return 'atk';if(m.st||m.addCards||m.steal)return 'debuff';if(m.block||m.allyBlock)return 'def';if(m.selfst||m.summon)return 'buff';return 'idle';}
function rgFoeInfo(f){const d=RG.FOES[f.id],t=d.traits||{};
  openLayer(`<div class="sheet rgsheet"><h3>${f.name} <small style="color:${TYPE_COLOR[f.type]}">${f.type}</small></h3><p>${rgLink('다음 행동')}: <b>${RG.intentText(f)||'-'}</b> ${f.intent?f.intent.name:''}</p>
    ${Object.keys(t).length?`<h4>특성</h4>${Object.keys(t).filter(k=>RG_TRAIT[k]).map(k=>`<p>${RG_TRAIT[k][0]} <b>${rgLink(RG_TRAIT[k][1])}</b> — ${rgLink(RG_TRAIT[k][2])}</p>`).join('')}`:''}
    <h4>쓰는 기술</h4><p class="muted">${Object.values(d.moves).map(m=>m.name).join(' · ')}</p>${f.stolen?`<p>💰 훔친 코인 ${f.stolen}개 — 쓰러뜨리면 되찾아요!</p>`:''}
    <div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);}
function rgGimmick(h){
  if(h.gimmick==='heat'){const blaze=h.hp<=h.maxHp*h.blazeAt;return `<div class="rggim heat"><span data-kw="heat">🔥 열기</span><span class="rgheat">${Array.from({length:10},(_,i)=>`<i class="${i<h.heat?(i>=4?'hot':'on'):''}"></i>`).join('')}</span><b>${h.heat}</b>${h.heat>=5?'<em>+3</em>':''}${blaze?'<em class="blaze" data-kw="blaze">맹화!</em>':''}</div>`;}
  if(h.gimmick==='stance')return `<div class="rggim"><span>자세</span><b class="stance s-${h.stance}" data-kw="${h.stance==='surge'?'surge':h.stance==='shell'?'shell':'switch'}">${h.stance==='shell'?'🐢 껍질':h.stance==='surge'?'🌊 물살':'기본'}</b></div>`;
  if(h.gimmick==='garden'){const full=h.seeds.length>=h.slots,tick=sd=>{const v=RG.seedVal(sd,false);return sd==='poison'?`☠${v.n}`:sd==='life'?`🛡${v.block}${v.hp?` ❤${v.hp}`:''}`:`💥${v.n}`;},
      bloom=sd=>{const v=RG.seedVal(sd,true);return sd==='poison'?`모든 적 독 ${v.n}`:sd==='life'?`❤${v.hp} · 🛡${v.block}`:`피해 ${v.n}`;},
      sum={};for(const sd of h.seeds){const v=RG.seedVal(sd,false);if(sd==='poison')sum.p=(sum.p||0)+v.n;else if(sd==='life'){sum.b=(sum.b||0)+v.block;if(v.hp)sum.h=(sum.h||0)+v.hp;}else sum.t=(sum.t||0)+v.n;}
    const line=[sum.p?`독 ${sum.p}`:'',sum.t?`피해 ${sum.t}`:'',sum.b?`막기 ${sum.b}`:'',sum.h?`회복 ${sum.h}`:''].filter(Boolean).join(' · ');
    return `<div class="rgpot" data-kw="garden" role="button" tabindex="0" aria-label="화분 설명"><div class="rgpots">${Array.from({length:h.slots},(_,i)=>{const sd=h.seeds[i];return `<div class="pot2${sd?' s-'+sd:''}${full&&i===0?' p-next':''}">${full&&i===0?'<em>🌸다음</em>':''}<span>${sd?RG.SEED[sd].icon:''}</span><small>${sd?tick(sd):'빈 칸'}</small></div>`;}).join('')}</div>
      <p class="rgpot-sum">${line?`턴 끝: <b>${line}</b>`:'씨앗을 심으면 턴 끝마다 효과'}${full?` <i>· 다음에 심으면 🌸${RG.SEED[h.seeds[0]].name} 개화(${bloom(h.seeds[0])})</i>`:''}</p></div>`;}
  if(h.gimmick==='dream'){const C=RG.C,zz=C?C.foes.filter(f=>f.hp>0&&!f.fled&&f.st.sleep>0).length:0;return `<div class="rggim dream"><span data-kw="doze">😪 잠기운</span><b>${zz?`💤 잠든 적 ${zz}`:'잠든 적 없음'}</b>${(C.run.evo||0)>=2?'<em data-kw="shadowsleep">👻 한 번 버팀</em>':(C.run.evo||0)>=1?'<em data-kw="shadowsleep">기준 -1</em>':''}</div>`;}
  if(h.gimmick==='mimic')return `<div class="rggim mimic"><span data-kw="mimic">🎭 흉내</span><b>${h.mim?h.mimName||'':'아직 안 함'}</b></div>`;
  if(h.gimmick==='fury'){const mx=h.furyMax||10;return `<div class="rggim fury${h.tf?' tf':''}"><span data-kw="fury">💢 격분</span><span class="rgfury">${Array.from({length:mx},(_,i)=>`<i class="${i<h.fury?'on':''}"></i>`).join('')}</span><b>${h.fury}</b>${h.tf?`<em data-kw="transform">💢 격노 ×1.5</em>`:!h.evoForm?'<em class="karp" data-kw="transform">×0.75</em>':''}</div>`;}
  return '';}
const RG_STKW={doze:'doze',nightmare:'nightmare',curse:'gcurse',deepSleep:'deepsleep',dreamland:'dreamland',badDreams:'baddreams',nmGrow:'nmlord',sleepGuard:'sleepguard',curseDoll:'cursedoll',mimicPlus:'mimicplus',mimicFlow:'mimicflow',gooey:'gooey',keepHalf:'keephalf',tfJoy:'tfjoy',mirrorBody:'mirrorbody',gallery:'gallery',copyBuff:'copybuff',reflectAll:'reflectall',furyGuard:'furyguard',brink:'brink',longFury:'longfury',surgePower:'surgepower',karpPride:'karppride',legendKarp:'legendkarp',moxie:'moxie',intimidate:'intimidate',bide:'bide',chill:'gim_chill',rageBlock:'rage',guardAtk:'guardatk',corruption:'corruption',leafArmor:'leafarmor',frail:'frail',tempAtk:'tempatk',combo:'combo',heatKeep:'heatkeep',magmaArmor:'magmaarmor',counter:'counter',keepBlock:'keepblock',rainDish:'raindish',ripple:'discard',powderHell:'powderhell',chloro:'chloro',solarPower:'solarpower',multiHit:'multihit',rain:'rain',switchEnergy:'switch',ingrain:'ingrain',atk:'atk',def:'def',weak:'weak',vuln:'vuln',poison:'poison',burn:'burn',seed:'leech',sleep:'sleep',regen:'regen',sun:'sun',switchBlock:'switch',switchDmg:'switch',autoSeed:'garden'};
/* [C7] 상태 아이콘: 대상마다 최대 4개(+n). 남은 턴 숫자 크게, 해로운 건 빨강·이로운 건 초록·특성은 파랑 테두리. 누르면 목록 시트 */
const RG_NEG=new Set(['doze','nightmare','curse','gooey','chill','frail','weak','vuln','poison','burn','seed','sleep']);
function rgStItems(t){const C=RG.C,o=[],isF=t!==C.hero;
  if(isF){const r=t.tr||{};if(t.fly>0)o.push({ic:'🪶',n:t.fly,kw:'fly',c:'tr'});if(r.curl&&!t.curlUsed)o.push({ic:'🐚',n:r.curl,kw:'curl',c:'tr'});if(r.rage)o.push({ic:'😡',kw:'rage',c:'tr'});if(r.poisonSkin)o.push({ic:'🌵',kw:'pskin',c:'tr'});
    if(r.phase)o.push({ic:'🔥',n:t.phase2?'2단계':'½',kw:'phase',c:'tr'});if(t.stolen)o.push({ic:'💰',n:t.stolen,c:'neg',name:'훔친 코인'});}
  const dz=isF&&C.hero.gimmick==='dream'&&t.hp>0&&!(t.st.sleep>0);if(dz)o.push({ic:'😪',n:`${t.st.doze||0}/${RG.dozeMax(t)}`,kw:'doze',c:'neg',name:'잠기운'});
  for(const [k,v] of Object.entries(t.st)){if(!v||!RG_ST[k]||(k==='doze'&&dz))continue;o.push({ic:RG_ST[k][1],n:v,kw:RG_STKW[k],c:RG_NEG.has(k)||(k==='atk'||k==='def')&&v<0?'neg':'pos',name:RG_ST[k][0]});}
  for(const x of o)if(!x.name){const g=x.kw&&RG.GLOSSARY[x.kw];x.name=g?g.name:x.ic;}return o;}
function rgStIcons(t){const L=rgStItems(t);if(!L.length)return '';const one=x=>`<i class="rgst ${x.c}">${x.ic}${x.n!=null?`<b>${x.n}</b>`:''}</i>`;
  return L.slice(0,4).map(one).join('')+(L.length>4?`<i class="rgst more">+${L.length-4}</i>`:'');}
function rgStSheet(t){const L=rgStItems(t);if(!L.length)return;openLayer(`<div class="sheet rgsheet rgstlist"><h3>${t.name||RG.C.hero.name} · 상태 ${L.length}개</h3>${L.map(x=>`<button type="button" class="rgstrow ${x.c}" ${x.kw?`data-kw="${x.kw}"`:''}><i>${x.ic}</i><span>${x.name}</span><b>${x.n!=null?x.n:''}</b></button>`).join('')}<div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);}
let RGhp={}; // 체력바 잔상용: 마지막으로 그린 체력
function rgBar(hp,max,block,key,o){const pct=v=>Math.max(0,Math.min(100,v/max*100)),prev=key&&RGhp[key]!=null?RGhp[key]:hp;if(key)RGhp[key]=hp;
  // [C6] 빨간 칸 = 들어올 피해, 파란 칸 = 막기, 회색 선 = 고른 카드를 쓴 뒤 남을 체력
  const ov=o?`${o.blk>0?`<u class="ovb" style="left:${pct(hp)}%;width:${pct(hp+o.blk)-pct(hp)}%"></u>`:''}${o.loss>0?`<u class="ovr" style="left:${pct(hp-o.loss)}%;width:${pct(hp)-pct(hp-o.loss)}%"></u>`:''}${o.loss2!=null&&o.loss2!==o.loss?`<u class="ovg" style="left:${pct(hp-o.loss2)}%"></u>`:''}`:'';
  return `<div class="rgbar${block?' blk':''}">${prev>hp?`<b class="gh" style="width:${pct(prev)}%" data-to="${pct(hp)}%"></b>`:''}<i style="width:${pct(hp)}%"></i>${ov}<span>${Math.max(0,hp)}/${max}</span>${block?`<em class="rgblk">🛡️${block}</em>`:''}</div>`;}
function rgGhosts(R){const g=R.querySelectorAll('.rgbar .gh');if(g.length)UI.later(()=>g.forEach(x=>x.style.width=x.dataset.to),420);}
function rgTop(run,combat){const head=`${run.name}${run.asc?` · 🔥${run.asc}`:''}${run.easyFights>0?` · 🛡️${run.easyFights}`:''}`;
  return UI.top({chips:[{k:'rg-hp',ic:'hp',v:`${run.hp}/${run.maxHp}`,n:run.hp},{k:'rg-coin',ic:'coin',v:run.coins,n:run.coins},{k:'rg-fl',ic:'floor',v:`${run.act}막 ${run.floor}층`}],head,
    back:()=>{save();rgExit();},menu:[{ic:'📜',t:'전투 기록',fn:()=>rgLogSheet()},{ic:'🃏',t:`덱 ${run.deck.length}장`,fn:()=>rgDeckView(RGS().run)},{ic:'📖',t:'도감',fn:rgEncyclopedia},UI.sndItem()]})
  +`<div class="rgrelbar" role="button" tabindex="0" aria-label="지닌 물건 보기"><div class="rgrel-scroll">${rgMonImg(run)}<button type="button" class="rgdeck">🃏 ${run.deck.length}</button>${run.relics.length?`<small>지닌 물건</small>${run.relics.map(r=>`<i class="r-${RG.RELICS[r].r}">${rgIc(r)}</i>`).join('')}`:''}</div></div>`;}
/* 지닌 물건 그림: 원작 도트 아이템 (이모지는 그림이 없을 때만). 저장되는 글줄에는 ⟦id⟧ 표시만 넣고 보여 줄 때 그림으로 바꿈 */
const rgIc=id=>`<img class="rlc" src="${itm('relic-'+id)}" alt="${(RG.RELICS[id]||{}).name||''}">`;
const rgIcTok=h=>String(h).replace(/⟦([a-z0-9]+)⟧/g,(m,id)=>RG.RELICS[id]?rgIc(id):'');
function rgRelicHTML(r,bare){const x=RG.RELICS[r],rar={C:'일반',U:'고급',R:'희귀'}[x.r]||'';const inner=`<b>${rgIc(r)} ${x.name} <i class="gem g-${x.r}">◆${rar}</i></b><small>${rgLink(x.text)}</small>`;return bare?inner:`<div class="rgrel r-${x.r}">${inner}</div>`;}
function rgBindTop(R){UI.bindTop(R);const d=R.querySelector('.rgdeck');if(d)d.onclick=e=>{e.stopPropagation();rgDeckView(RGS().run);};const rb=R.querySelector('.rgrelbar');if(rb)rb.onclick=rgRelicSheet;}
/* 전투 기록: 이번 전투 + 지난 전투 3개 (run.logs, 저장됨) */
function rgLogSheet(ext){const run=ext||RGS().run,C=ext?null:RG.C,tabs=[];if(C&&!C.over&&C.run===run)tabs.push({t:'이번 전투',l:C.log});(run.logs||[]).slice().reverse().forEach(x=>tabs.push(x));
  if(!tabs.length)tabs.push({t:'기록 없음',l:[]});
  const line=t=>/^— /.test(t)?`<div class="lg-turn">${esc(t.replace(/—/g,'').trim())}</div>`:/^ +· /.test(t)?`<div class="lg-sub">${esc(t.replace(/^ +· /,''))}</div>`:`<div class="lg-act${t.startsWith(run.name+'의 ')||t.startsWith((C&&C.hero&&C.hero.name||run.name)+'의 ')?' me':''}">${esc(t)}</div>`;
  return UI.logSheet({h:'📜 전투 기록',cls:'rgsheet rglog',tabs,line,fillEmpty:true,label:(x,i)=>i===0&&tabs[0].t==='이번 전투'?'이번 전투':`지난 ${i+(tabs[0].t==='이번 전투'?0:1)}`,title:x=>x.t==='이번 전투'?'':x.t});}
function rgRelicSheet(){const run=RGS().run;openLayer(`<div class="sheet rgsheet"><h3>${rgLink('지닌 물건')} (${run.relics.length}개)</h3><div class="rgrelics">${run.relics.map(r=>rgRelicHTML(r)).join('')}</div><div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);}
function rgDeckView(run,pickUp){const sorted=run.deck.map((c,i)=>[c,i]).sort((a,b)=>RG.CARD[a[0].id].cost-RG.CARD[b[0].id].cost);
  const L=openLayer(`<div class="sheet rgsheet"><h3>${pickUp?'강화할 기술 고르기':'내 기술 덱'} (${run.deck.length}장)</h3>${rgAxSummary(run)}<div class="rggrid">${sorted.map(([c,i])=>rgCardHTML(c,i,{dim:pickUp&&(c.up||!RG.CARD[c.id].up)})).join('')}</div>
    ${run.relics.length?`<h4>${rgLink('지닌 물건')}</h4><div class="rgrelics">${run.relics.map(r=>rgRelicHTML(r)).join('')}</div>`:''}
    <div class="btns"><button type="button" class="btn" data-close>${pickUp?'취소':'닫기'}</button></div></div>`);
  if(pickUp)L.querySelectorAll('[data-ci]').forEach(b=>b.onclick=()=>{const c=run.deck[+b.dataset.ci];if(c.up||!RG.CARD[c.id].up)return;
    // 강화 전 → 후를 나란히 보여 주고 확인
    const L2=openLayer(`<div class="sheet rgsheet"><h3>✨ 기술 강화</h3><div class="rgupcmp">${rgCardHTML({id:c.id,up:false},null)}<span class="rgarrow">➜</span>${rgCardHTML({id:c.id,up:true},null)}</div>
      <div class="btns"><button type="button" class="btn" id="upBack">다른 카드</button><button type="button" class="btn go" id="upOk">강화!</button></div></div>`);
    L2.querySelector('#upBack').onclick=()=>rgDeckView(run,pickUp);
    L2.querySelector('#upOk').onclick=()=>{const card=L2.querySelectorAll('.rgcard')[1];const {x,y}=rgCenter(card);card.classList.add('upglow');
      for(let k=0;k<3;k++)particles(x,y,['#ffe066','#fff6a8','#ffffff'][k],14,110);ring(x,y,'#ffd84d',220);SND.sparkle&&SND.sparkle();UI.later(()=>{closeLayer();pickUp(c);},650);};});}
/* ---------- 입구 ---------- */
function rogueHome(){UI.openMode('rg',()=>{RGbusy=false;});const r=RGS();
  if(r.run){const run=r.run;const L=openLayer(`<div class="sheet"><h3>🐾 포켓몬 로드</h3><p>${run.name}와(과) ${run.floor}층까지 왔어요. ❤️ ${run.hp}/${run.maxHp}</p>
    <div class="btns"><button type="button" class="btn" id="rgNew">포기하고 새로</button><button type="button" class="btn go" id="rgCont">이어 하기</button></div></div>`);
    L.querySelector('#rgCont').onclick=()=>{closeLayer();rgResume();};L.querySelector('#rgNew').onclick=()=>{closeLayer();rgEnd(false,true);rgStarterPick();};return;}
  rgStarterPick();}
/* ---------- 해금 게이지 ---------- */
const RGXP=()=>{const r=RGS();if(!r.xp){r.xp=Object.fromEntries(RG.STARTERS.map(x=>[x.id,r.stats.runs>0?RG.UNLOCK_XP[0]:0]));r.xpv=2;} // 이미 도전해 본 사람은 Lv1부터
  if(r.xpv!==2){for(const k of Object.keys(r.xp))r.xp[k]=rgXpMigrate(r.xp[k]);r.xpv=2;}return r.xp;};
/* 해금 점수표가 바뀌어도 이미 연 Lv과 게이지 비율은 그대로 */
function rgXpMigrate(x){const O=RG.UNLOCK_XP_V1,N=RG.UNLOCK_XP;let lv=O.filter(t=>x>=t).length;if(lv>=O.length)return N[N.length-1]+(x-O[O.length-1]);const o0=lv?O[lv-1]:0,n0=lv?N[lv-1]:0;return Math.round(n0+(x-o0)/(O[lv]-o0)*(N[lv]-n0));}
function rgSyncLocks(){RG.setProgress(RGXP());}
function rgGauge(sid,xp){if(xp==null)xp=RGXP()[sid]||0;const T=RG.UNLOCK_XP,lv=RG.lvOf(xp),prev=lv?T[lv-1]:0,next=T[lv];return {xp,lv,max:T.length,next,pct:next?Math.round((xp-prev)/(next-prev)*100):100};}
function rgUnlockLabel(u){return [...(u.cards||[]).map(id=>'🃏 '+RG.CARD[id].name),...(u.relics||[]).map(id=>rgIc(id)+' '+RG.RELICS[id].name),...(u.shiny?['✨ 이로치']:[]),...(u.bless?['🎁 시작 축복']:[])].join(' · ');}
function rgGaugeHTML(sid,xp,startPct){const g=rgGauge(sid,xp),u=RG.UNLOCKS[sid][g.lv];return `<div class="rggauge"><div class="rgg-top"><b>🔓 해금 Lv ${g.lv}/${g.max}</b><span>${g.next?`${g.xp} / ${g.next}점`:'모두 열었어요!'}</span></div><div class="rgg-bar"><i style="width:${startPct??g.pct}%" data-to="${g.pct}"></i></div>${u?`<small>다음 해금: ${rgUnlockLabel(u)}</small>`:''}</div>`;}
function rgUnlockItems(u,locked,sid){const st=RG.STARTERS.find(x=>x.id===sid),b=u.bless&&RG.BLESS.find(x=>x.id===u.bless);
  return `${u.cards?`<div class="rggrid">${u.cards.map(id=>rgCardHTML({id,up:false},null,{dim:locked,sid})).join('')}</div>`:''}${(u.relics||[]).map(id=>rgRelicHTML(id)).join('')}
  ${u.shiny?`<div class="rgshinyrow"><img class="shiny s-${sid}" src="${spr(st.dex)}" alt=""><div><b>✨ 이로치 ${st.name}</b><small>색이 다른 모습으로 함께 오를 수 있어요</small>${!locked?`<button type="button" class="btn" data-shiny="${sid}">${rgShinyOn(sid)?'이로치 끄기':'이로치로 하기'}</button>`:''}</div></div>`:''}
  ${b?`<div class="rgrel r-R"><b>🎁 시작 축복 「${b.label}」</b><small>${b.desc} — 뮤의 축복에 하나 더 나와요</small></div>`:''}`;}
const rgShinyOn=sid=>{const r=RGS();return RG.lvOf(RGXP()[sid]||0)>=RG.UNLOCK_XP.length&&!(r.shinyOff||{})[sid];};
const rgMonImg=(run,cls='',back)=>`<img class="${cls}${back?' back':''}${run.shiny?` shiny s-${run.starter}`:''} d${run.dex}" src="${back?sprB(run.dex):spr(run.dex)}" alt="">`;
function rgSharedHTML(){const tot=RG.sharedLvOf(RGXP()),nx=RG.SHARED_UNLOCKS.find(u=>tot<u.at);
  return `<div class="rggauge"><div class="rgg-top"><b>🌐 공용 해금 · 해금 레벨 합 ${tot}/60</b><span>${nx?`다음: 합 ${nx.at}`:'모두 열었어요!'}</span></div><div class="rgg-bar"><i style="width:${nx?Math.round(tot/nx.at*100):100}%"></i></div><small>여섯 포켓몬 해금 레벨의 합으로 열려요</small></div>
  ${RG.SHARED_UNLOCKS.map(u=>`<div class="rgulv${tot>=u.at?' open':''}"><b>${tot>=u.at?'✅':'🔒'} 합 ${u.at}</b>${rgUnlockItems(u,tot<u.at,RG.STARTERS[0].id)}</div>`).join('')}`;}
function rgUnlockSheet(sid){rgSyncLocks();const S=RG.STARTERS,cur=sid||S[0].id;if(cur==='shared'){const L=openLayer(`<div class="sheet rgsheet"><h3>🔓 해금 목록</h3><div class="rgutabs">${S.map(s=>`<button type="button" data-u="${s.id}"><img src="${spr(s.dex)}" alt="">${s.name} <small>Lv${rgGauge(s.id).lv}</small></button>`).join('')}<button type="button" class="on" data-u="shared"><b class="rgu-globe">🌐</b>공용 <small>${RG.sharedLvOf(RGXP())}</small></button></div>${rgSharedHTML()}<div class="btns"><button type="button" class="btn" id="rgUback">돌아가기</button></div></div>`);
    fixImgs(L);L.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>rgUnlockSheet(b.dataset.u));L.querySelector('#rgUback').onclick=rgStarterPick;return;}
  const g=rgGauge(cur),T=RG.UNLOCK_XP;
  const L=openLayer(`<div class="sheet rgsheet"><h3>🔓 해금 목록</h3><div class="rgutabs">${S.map(s=>`<button type="button" class="${s.id===cur?'on':''}" data-u="${s.id}"><img src="${spr(s.dex)}" alt="">${s.name} <small>Lv${rgGauge(s.id).lv}</small></button>`).join('')}<button type="button" data-u="shared"><b class="rgu-globe">🌐</b>공용 <small>${RG.sharedLvOf(RGXP())}</small></button></div>
    ${rgGaugeHTML(cur)}
    <p class="rgfam">⭐ 숙련 Lv${g.lv}: 레벨이 오를수록 보상 카드가 강화된 채로 더 자주 나와요</p>
    <div class="rgaxlist">${Object.values(RG.AXES[cur]).map((a,i)=>`<span class="${i>=3?'new':''}">${a[0]} ${a[1]}</span>`).join('')}</div>
    ${RG.UNLOCKS[cur].map((u,i)=>`<div class="rgulv${i<g.lv?' open':''}"><b>${i<g.lv?'✅':'🔒'} Lv ${i+1} <small>${T[i]}점</small></b>${rgUnlockItems(u,i>=g.lv,cur)}</div>`).join('')}
    <div class="btns"><button type="button" class="btn" id="rgUback">돌아가기</button></div></div>`);
  fixImgs(L);L.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>rgUnlockSheet(b.dataset.u));L.querySelectorAll('[data-shiny]').forEach(b=>b.onclick=()=>{const r=RGS(),o=r.shinyOff||(r.shinyOff={});o[b.dataset.shiny]=!o[b.dataset.shiny];save();rgUnlockSheet(cur);});L.querySelector('#rgUback').onclick=rgStarterPick;}
function rgStarterPick(){rgSyncLocks();
  const card=s=>{const g=rgGauge(s.id),ax=Object.values(RG.AXES[s.id]);
    return `<button type="button" class="rgst2" data-s="${s.id}" style="--tc:${TYPE_COLOR[s.type]}">
      <div class="rgs-head"><img${rgShinyOn(s.id)?` class="shiny s-${s.id}"`:''} src="${spr(s.dex)}" alt=""><div class="rgs-id"><b>${s.name}</b><span><i class="rgs-tp">${s.type}</i>❤️ ${s.hp}</span></div>
        <div class="rgs-lv"><small>해금</small><b>Lv ${g.lv}</b><small>${g.next?`${g.xp}/${g.next}`:'완료'}</small></div>${rgAscMax(s.id)?`<div class="rgs-lv rgs-asc"><small>도전</small><b>🔥${rgAscMax(s.id)}</b><small>단계</small></div>`:`<div class="rgs-lv rgs-asc lock"><small>도전</small><b>🔒</b><small>완주 시</small></div>`}</div>
      <div class="rgs-bar"><i style="width:${g.pct}%"></i></div>
      <p class="rgs-gim">${rgLink(s.gimShort.replace(/\[\[|\]\]/g,''))}</p>
      <div class="rgs-axes">${ax.map((a,i)=>`<span class="${i>=3?'new':''}">${a[0]} ${a[1]}</span>`).join('')}</div></button>`;};
  const L=openLayer(`<div class="sheet rgsheet"><h3>함께 오를 포켓몬</h3><p class="muted">3막 · 막마다 지역을 골라요 · 보스를 이기면 진화</p>
  <div class="rgstarters">${RG.STARTERS.map(card).join('')}</div>
  <div class="btns"><button type="button" class="btn" data-close>닫기</button><button type="button" class="btn" id="rgUnl">🔓 해금 목록</button>${(RGS().history||[]).length?'<button type="button" class="btn" id="rgHist">📜 기록</button>':''}<button type="button" class="btn" id="rgRb" aria-label="기록판">📊</button><button type="button" class="btn" id="rgDay" aria-label="오늘의 씨앗">📅</button></div></div>`);
  L.querySelector('#rgUnl').onclick=()=>rgUnlockSheet();L.querySelector('#rgRb').onclick=()=>rgRecBoard();L.querySelector('#rgDay').onclick=()=>rgDaySheet();const hb=L.querySelector('#rgHist');if(hb)hb.onclick=()=>rgHistory();
  L.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{closeLayer();const sid=b.dataset.s;if(rgAscMax(sid)>0)rgAscPick(sid);else rgStartRun(sid,0);});}
/* (F9) 오늘의 씨앗: 날짜로 동료·지도가 정해진 한 판(도전 0단계) */
function rgDaySheet(){const S=RG.STARTERS,st=S[UI.daySeed('rg')%S.length];
  UI.daySheet({m:'rg',title:'포켓몬 로드',how:`오늘의 동료 <b>${st.name}</b> · 도전 0단계 · 오늘은 누구나 같은 지도예요.`,start:(seed,day)=>{closeLayer();rgStartRun(S[seed%S.length].id,0,seed,day);}});}
/* (D1) 기록판: 시작 동료 × 도전 단계 */
function rgRecBoard(){const r=RGS();UI.recBoard({m:'rg',title:'로드 기록판',sub:'시작 동료 × 도전 단계 · 칸을 누르면 최고 기록',
  rows:RG.STARTERS.map(s=>({id:s.id,name:s.name,img:spr(s.dex)})),cols:RG.ASC.map((_,i)=>({id:i,t:i?'🔥'+i:'기본'})),
  fill:F=>{(r.history||[]).forEach(h=>F.put(h.s,h.asc||0,{win:h.win,v:h.score,t:h.score!=null?`점수 ${h.score}`:null}));
    for(const[sid,a]of Object.entries(r.ascMax||{}))for(let i=0;i<a;i++)F.min(sid,i);}});}
/* 지난 판 기록: 최근 15판 — 누르면 덱·물건·전투 기록 */
const rgWhen=t=>{const d=new Date(t);return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;};
const rgFoeNames=ids=>(ids||[]).map(id=>(RG.FOES[id]||{}).name||id).join(' · ');
function rgHistory(){const H=(RGS().history||[]).slice().reverse(),st=id=>RG.STARTERS.find(x=>x.id===id)||RG.STARTERS[0];
  const L=openLayer(`<div class="sheet rgsheet"><h3>📜 지난 기록</h3><p class="muted">최근 ${H.length}판 · 누르면 자세히</p><div class="rghist">${H.map((h,i)=>{const s=st(h.s),m=RG.MAPS[h.map];
    return `<button type="button" class="rgh-row${h.win?' win':''}" data-h="${i}"><img src="${spr(s.dex)}" alt=""><div class="rgh-mid"><b>${h.win?'🏆 챔피언':`💀 ${h.act||1}막 ${m?m.name:''} ${h.floor}층`}</b><small>${rgWhen(h.t)}${h.asc?` · 🔥${h.asc}`:''} · 기술 ${h.deck.length} · 물건 ${h.relics.length}</small></div><span class="rgh-sc">${h.score!=null?`+${h.score}`:''}</span></button>`;}).join('')}</div>
    <div class="btns"><button type="button" class="btn" id="rgHback">돌아가기</button></div></div>`);
  fixImgs(L);L.querySelector('#rgHback').onclick=rgStarterPick;L.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>rgHistoryOne(H[+b.dataset.h]));}
function rgHistoryOne(h){const s=RG.STARTERS.find(x=>x.id===h.s)||RG.STARTERS[0],m=RG.MAPS[h.map],cnt={};
  for(const k of h.deck){cnt[k]=(cnt[k]||0)+1;}
  const deck=Object.entries(cnt).map(([k,n])=>{const up=k.endsWith('+'),id=up?k.slice(0,-1):k,c=RG.CARD[id];return c?`<span class="rgh-card r-${c.r}${up?' up':''}">${c.name}${up?'+':''}${n>1?` ×${n}`:''}</span>`:'';}).join('');
  const kinds={weak:'🐾',strong:'⚔️',elite:'😈',boss:'👑',event:'❓'};
  const L=openLayer(`<div class="sheet rgsheet"><h3>${h.win?'🏆':'💀'} ${s.name} · ${rgWhen(h.t)}</h3>
    <p class="muted">${h.win?'세 막 돌파!':`${h.act||1}막 ${m?m.name:''} ${h.floor}층에서 쓰러짐${h.killer?` — ${rgFoeNames(h.killer)}`:''}`}${h.asc?` · 🔥 도전 ${h.asc}단계`:''}${h.score!=null?` · 점수 +${h.score}`:''}</p>
    <h4 class="rgh-h">🃏 기술 ${h.deck.length}장</h4><div class="rgh-deck">${deck}</div>
    <h4 class="rgh-h">🎒 지닌 물건 ${h.relics.length}개</h4><div class="rgh-rel">${h.relics.map(r=>RG.RELICS[r]?`<span>${rgIc(r)} ${RG.RELICS[r].name}</span>`:'').join('')||'<span class="muted">없음</span>'}</div>
    ${h.fights&&h.fights.length?`<h4 class="rgh-h">⚔️ 전투 ${h.fights.length}번</h4><ol class="rgh-fights">${h.fights.map(f=>`<li><span>${f.f}층</span><i>${kinds[f.k]||'⚔️'}</i><em>${rgFoeNames(f.foes)}</em><b>❤️${Math.max(0,f.hp)}</b><small>${f.t}턴</small></li>`).join('')}</ol>`:''}
    <div class="btns">${h.logs&&h.logs.length?'<button type="button" class="btn" id="rgH1log">📜 전투 기록</button>':''}<button type="button" class="btn" id="rgH1back">돌아가기</button></div></div>`);
  L.querySelector('#rgH1back').onclick=rgHistory;const lb=L.querySelector('#rgH1log');if(lb)lb.onclick=()=>rgLogSheet({name:s.name,logs:h.logs});}
/* 도전 단계: 3막을 깰 때마다 그 포켓몬의 다음 단계가 열린다 */
const rgAscMax=sid=>(RGS().ascMax||{})[sid]||0;
function rgStartRun(sid,asc,seed,day){const r=RGS();r.run=RG.newRun(sid,seed||Date.now()%1e9,asc);if(day)r.run.day=day;r.run.shiny=rgShinyOn(sid);r.stats.runs++;r.ascLast=Object.assign(r.ascLast||{},{[sid]:asc});save();SND.cry(r.run.dex);rgBlessing();}
function rgAscPick(sid){const st=RG.STARTERS.find(x=>x.id===sid),max=rgAscMax(sid);let cur=Math.min(max,(RGS().ascLast||{})[sid]??max);
  const draw=()=>{const L=openLayer(`<div class="sheet rgsheet"><h3>🔥 도전 단계 — ${st.name}</h3><p class="muted">단계가 높을수록 어렵고, 탐험 점수가 단계마다 +10% 늘어요.</p>
    <div class="rgasc-sel"><button type="button" class="btn" id="rgAm" ${cur<=0?'disabled':''}>−</button><b>${cur?`${cur}단계`:'기본'}</b><button type="button" class="btn" id="rgAp" ${cur>=max?'disabled':''}>+</button></div>
    <ol class="rgasc-list">${RG.ASC.slice(1).map((a,i)=>`<li class="${i+1<=cur?'on':''}${i+1>max?' lock':''}"><span>${i+1}</span><i>${a.icon}</i><em>${i+1>max?'🔒 아직 잠김':a.t}</em></li>`).join('')}</ol>
    <div class="btns"><button type="button" class="btn" id="rgAback">돌아가기</button><button type="button" class="btn go" id="rgAgo">출발</button></div></div>`);
    L.querySelector('#rgAm').onclick=()=>{cur--;closeLayer();draw();};L.querySelector('#rgAp').onclick=()=>{cur++;closeLayer();draw();};
    L.querySelector('#rgAback').onclick=()=>{closeLayer();rgStarterPick();};L.querySelector('#rgAgo').onclick=()=>{closeLayer();rgStartRun(sid,cur);};};draw();}
function rgResume(){rgSyncLocks();const run=RGS().run;RG.seedRG((run.seed||1)+run.visited.length*7919);if(!run.blessed)return rgBlessing();if(run.pend)return rgPend();if(run.ev&&run.ev.node===run.pos)return rgEvent();if(run.inCombat!=null){const n=run.map.nodes[run.inCombat];rgFight(n);}else rgMap();}
/* 보스 기믹 표시: 지금 상태(남은 장막·달·집게 들기 목표 등)를 늘 보여 줘요. 누르면 설명 */
/* [C6] 기믹 배지: 이름표 아래 최대 2개(+n). 누르면 한 줄. 고른 카드가 바꾸면 주황 테두리 */
function rgGimBadges(f,i,after){const L=RG.gimBadges(f);if(!L.length)return '';const now=L.map(x=>x.t).join('|'),hot=after!=null&&after!==now;
  return `<div class="rggb${hot?' hot':''}">${L.slice(0,2).map(x=>`<button type="button" class="rggbi" data-gim="${x.gim}">${x.ic} ${x.t}</button>`).join('')}${L.length>2?`<i>+${L.length-2}</i>`:''}</div>`;}
function rgGimLine(k){const G=RG.GIM[k];if(!G)return;UI.band(`${G.icon} ${G.name} · ${String(G.text).split(/(?<=[.!])\s/)[0]}`,'info');}
/* ---------- 지역 고르기: 막마다 4곳 중 2곳이 나오고 하나를 골라요 ---------- */
function rgRegionPick(){const run=RGS().run;if(!run.regionOpts||run.regionOpts.act!==run.act){run.regionOpts={act:run.act,ids:RG.mapChoices(run)};save();}
  const opts=run.regionOpts.ids;
  const R=rgShow(`${rgTop(run)}<div class="rgreward rgregion"><h2>${run.act}막 · 어느 길로 갈까?</h2><p class="muted">${run.act===1?'숲을 지나 니비시티로 가는 길':run.act===2?'관동의 도시를 지나 전설의 포켓몬에게':'챔피언로드 너머, 마지막 시험'}</p>
    <div class="rgregions">${opts.map(id=>{const M=RG.MAPS[id],B=RG.FOES[M.boss[0]];return `<button type="button" class="rgregionbtn" data-r="${id}" style="--bg:url(bg/${M.bg}.png)"><b>${M.name}</b><small>${M.desc}</small><span class="rgrboss"><img src="${spr(B.dex)}" alt=""><i>보스 · ${B.name}</i>${B.gim?`<i class="g">${RG.GIM[B.gim].icon} ${RG.GIM[B.gim].name}</i>`:''}</span></button>`;}).join('')}</div></div>`);
  rgBindTop(R);fixImgs(R);R.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{run.mapId=b.dataset.r;run.regionOpts=null;save();SND.click&&SND.click();rgMap();});}
/* ---------- 지도 ---------- */
function rgMap(){if(!RGS().run.mapId)return rgRegionPick();const run=RGS().run,m=run.map,reach=new Set(RG.reachable(run)),vis=new Set(run.visited);
  const X=c=>12+c*19,Y=f=>(15-f)*64+40,H=Y(-1)+10;
  const lines=m.edges.map(([a,b])=>{const A=m.nodes[a],B=m.nodes[b];const on=vis.has(a)&&(vis.has(b)||reach.has(b)&&run.pos===a);return `<line x1="${X(A.c)}%" y1="${Y(A.f)}" x2="${X(B.c)}%" y2="${Y(B.f)}" class="${on?'on':''}"/>`;}).join('');
  const MAP=RG.mapOf(run),BOSS=RG.FOES[MAP.boss[0]],bossDex=BOSS.dex;
  const nodes=m.nodes.map(n=>{const st=`left:${X(n.c)}%;top:${Y(n.f)}px`,cls=`rgnode t-${n.type}${reach.has(n.id)?' can':''}${vis.has(n.id)?' done':''}${run.pos===n.id?' here':''}${RGmapSel===n.id?' pick':''}`;
    return n.type==='boss'?`<button type="button" class="${cls}" data-n="${n.id}" style="${st}"><img src="${spr(bossDex)}" alt=""><small>${BOSS.name}${BOSS.gim&&RG.GIM[BOSS.gim]?` ${RG.GIM[BOSS.gim].icon}`:''}</small></button>`:`<button type="button" class="${cls}" data-n="${n.id}" style="${st}" aria-label="${RG_NODE[n.type][1]}">${RG_NODE[n.type][0]}</button>`;}).join('');
  const P=run.pos!=null&&m.nodes[run.pos]?m.nodes[run.pos]:null,me=`<img class="rgme${run.shiny?` shiny s-${run.starter}`:''}" src="${spr(run.dex)}" alt="" style="left:${P?X(P.c):50}%;top:${P?Y(P.f)-30:Y(0)+50}px">`;
  const R=rgShow(`${rgTop(run)}<div class="rgactbar" style="--bg:url(bg/${MAP.bg}.png)"><b>${run.act}막 · ${MAP.name}</b><small>${MAP.desc}</small></div><div class="rgmap" style="height:${H+(P?0:40)}px;--bg:url(bg/${MAP.bg}.png)"><svg width="100%" height="${H+(P?0:40)}">${lines}</svg>${nodes}${me}</div><div class="rgmapinfo" hidden></div>`);
  rgBindTop(R);const here=R.querySelector(RGmapSel!=null?'.rgnode.pick':'.rgnode.can');if(here)UI.later(()=>here.scrollIntoView({block:'center'}),50);
  const info=R.querySelector('.rgmapinfo');
  const pick=id=>{RGmapSel=id;R.querySelectorAll('.rgnode.pick').forEach(b=>b.classList.remove('pick'));const b=R.querySelector(`.rgnode[data-n="${id}"]`);if(b)b.classList.add('pick');
    const n=m.nodes[id],can=reach.has(id),[ic,nm]=RG_NODE[n.type];const boss=n.type==='boss'?BOSS:null;
    const state=can?`<button type="button" class="btn rgmapgo">들어가기 ▶</button>`:`<span class="rgmapst">${run.pos===id?'📍 지금 있는 곳':vis.has(id)?'✓ 지나온 곳':'아직 갈 수 없어요'}</span>`;
    info.innerHTML=`<div class="rgmi-ic t-${n.type}">${boss?`<img src="${spr(boss.dex)}" alt="">`:ic}</div><div class="rgmi-tx"><b>${boss?`${nm} · ${boss.name}`:nm} <small>${n.type==='boss'?'마지막':`${n.f+1}층`}</small></b><p>${rgLink(RG_NODE_INFO[n.type])}</p>${can?'<small class="rgmi-tip">한 번 더 누르면 들어가요</small>':''}</div>${state}`;
    info.hidden=false;fixImgs(info);const go=info.querySelector('.rgmapgo');if(go)go.onclick=()=>{RGmapSel=null;rgEnter(n);};};
  R.querySelectorAll('.rgnode').forEach(b=>b.onclick=()=>{const id=+b.dataset.n;if(RGmapSel===id&&reach.has(id)){RGmapSel=null;rgEnter(m.nodes[id]);return;}SND.click&&SND.click();pick(id);});
  if(RGmapSel!=null&&m.nodes[RGmapSel])pick(RGmapSel);}
function rgEnter(n){RGmapSel=null;const run=RGS().run;run.pos=n.id;run.visited.push(n.id);run.floor=n.f+1;RGS().stats.best=Math.max(RGS().stats.best,((run.act||1)-1)*16+run.floor);save();
  if(n.type==='rest')return rgRest();if(n.type==='treasure')return rgTreasure();if(n.type==='shop')return rgShop();if(n.type==='event'){const q=RG.resolveUnknown(run);save();if(q.type==='shop')return rgShop();if(q.type==='treasure')return rgTreasure();if(q.type==='fight')return rgFight({...n,type:n.f<5?'weak':'strong'});return rgEvent(q.ev);}rgFight(n);}
/* ---------- 전투 ---------- */
function rgFight(n,forced){const run=RGS().run;run.inCombat=n.id;if(!run.curEnc||run.curEnc.node!==n.id)run.curEnc={node:n.id,foes:forced||RG.encounterFor(run,n.type),kind:forced?(forced.some(id=>RG.FOES[id].elite)?'elite':'strong'):n.type,after:run.pendingAfter||null};run.pendingAfter=null;save();
  RG.startCombat(run,run.curEnc.foes,run.curEnc.kind);RGsel=null;RGbusy=false;RGU=null;rgCombat(true);if(RG.C.easy)UI.later(()=>rgHint(`🛡️ 적 체력 -40%! (${RG.C.foes.map(f=>`${f.name} ${f.easyFrom}→${f.maxHp}`).join(' · ')})${run.easyFights?` · 앞으로 ${run.easyFights}번 더`:''}`),400);if(n.type==='boss'){SND.bgm('gym');}}
function rgCombat(first){const C=RG.C,run=C.run,h=C.hero;
  const tgtCard=RGsel!=null&&RG.cardOf(C.hand[RGsel]).target==='foe',inc=RG.incoming(),bg=RG.mapOf(run).bg||'route';
  // [C6] 들어올 피해: 규칙 쪽 예측(약화·취약·화상·기믹까지 다 반영한 실제 값). 카드를 고르면 그 카드를 쓴 뒤 값도
  const fc=RG.forecast(),fi0=C.foes.findIndex(f=>f.hp>0&&!f.fled),fc2=RGsel!=null&&C.hand[RGsel]&&RG.canPlay(RGsel)?RG.forecast(()=>RG.playCard(RGsel,fi0<0?0:fi0)):null;
  if(first)RGhp={};
  const foes=C.foes.map((f,i)=>{const on=f.hp>0&&!f.fled;return `<div class="rgfoe${on?'':' dead'}${on&&f.st.sleep>0?' asleep':''}${tgtCard&&on?' tgt':''}${f.boss?' is-boss':f.elite?' is-elite':''}" data-fi="${i}">
    <div class="rgintent i-${on?rgIntentKind(f):'idle'}">${on?`<b>${RG.intentText(f)}</b><small>${f.intent?f.intent.name:''}</small>`:''}</div>
    <div class="rgstand"><img src="${spr(f.dex)}" alt="" class="${f.elite?'elite':''}${f.boss?' boss':''}"></div>
    <div class="rgfi">${f.boss?'<i class="rgcrown">👑 보스</i>':''}<b>${f.name}</b>${f.fled?'<p class="muted">도망쳤다</p>':rgBar(f.hp,f.maxHp,f.block,'f'+i)}</div>${f.gim&&f.hp>0?rgGimBadges(f,i,fc2&&fc2.badges[i]):''}<div class="rgsts" data-st="f${i}">${rgStIcons(f)}</div>${rgPreview(f)}<span class="rgpop" data-pop="f${i}"></span></div>`;}).join('');
  const ls=fc?fc.loss:0,ls2=fc2?fc2.loss:null,blkNow=inc?inc.blk:h.block;
  const incTag=fc&&(ls>0||inc&&inc.atk>0)?`<span class="rginc${ls>0?'':' safe'}" title="이번 적 차례에 받을 피해">${ls>0?`⚔️ 받을 피해 <b>${ls}</b>`:'🛡️ 모두 막아요'}${ls2!=null&&ls2!==ls?`<s class="rgaft">→ ${ls2}</s>`:''}</span>`:(ls2>0?`<span class="rginc"><s class="rgaft">→ ${ls2}</s></span>`:'');
  const R=rgShow(`<div class="rgcombat">${rgTop(run,true)}<div class="rgfield" style="--fieldbg:url(bg/${bg}.png)"><div class="rgfoes">${foes}</div>
    <div class="rghero"><div class="rgstand me${h.tf&&h.gimmick==='fury'?' rage':''}">${rgMonImg({...run,dex:h.dex},'',true)}</div><div class="rgh-info"><div class="rgh-name"><b>${h.name}</b>${incTag}</div>${rgBar(h.hp,h.maxHp,h.block,'h',{loss:ls,blk:blkNow,loss2:ls2})}${rgGimmick(h)}<div class="rgsts" data-st="h">${rgStIcons(h)}</div></div><span class="rgpop" data-pop="hero"></span></div></div>
    <div class="rgdock">${RGU&&!RGbusy&&RG.undoOk(RGU.s)?'<button type="button" class="rgundo" aria-label="되돌리기">↶ 되돌리기</button>':''}<div class="rgctl"><div class="rgenergy">⚡<b>${C.energy}</b><small>/${C.maxEnergy}</small></div><button type="button" class="rgpile" data-pile="draw">🂠 <b>${C.draw.length}</b></button><button type="button" class="rgpile" data-pile="discard">🗑️ <b>${C.discard.length}</b></button><button type="button" class="rglogbtn" aria-label="전투 기록">📜</button>${UI.speedBtn().replace('class="uispd"','class="uispd inl"')}<button type="button" class="btn go rgend${!RGbusy&&!C.hand.some((c,i)=>RG.canPlay(i))?' ready':''}" ${RGbusy?'disabled':''}>턴 끝</button></div>
    <p class="rghint">${rgSelHint()}</p>
    <div class="rghand">${C.hand.map((c,i)=>rgCardHTML(c,i,{hand:true,dim:!RG.canPlay(i)})).join('')||'<p class="muted">손패가 비었어요</p>'}</div></div></div>`);
  rgBindTop(R);UI.bindSpeed(R);rgGhosts(R);const lb=R.querySelector('.rglogbtn');if(lb)lb.onclick=e=>{e.stopPropagation();rgLogSheet();};
  // [C7] 꾹 누르면 크게 (0.45초) + 위로 드래그해서 바로 사용
  R.querySelectorAll('.rghand [data-ci]').forEach(b=>{let t=null,st=null;const stop=()=>{clearTimeout(t);t=null;};
    const endDrag=()=>{if(!st)return;if(st.ghost)st.ghost.remove();b.classList.remove('dragging');R.querySelectorAll('.drop-hi').forEach(x=>x.classList.remove('drop-hi'));st=null;};
    b.addEventListener('pointerdown',e=>{stop();const i=+b.dataset.ci;
      t=setTimeout(()=>{t=null;b.dataset.lp='1';rgCardZoom(C.hand[i]);},450);
      if(!RGbusy&&RG.canPlay(i)){st={i,x0:e.clientX,y0:e.clientY,on:false,ghost:null,pid:e.pointerId};b.setPointerCapture&&b.setPointerCapture(e.pointerId);}});
    b.addEventListener('pointermove',e=>{if(!st||e.pointerId!==st.pid)return;const dx=e.clientX-st.x0,dy=e.clientY-st.y0;
      if(Math.hypot(dx,dy)>10)stop();
      if(!st.on&&dy<-12&&Math.abs(dy)>Math.abs(dx)){st.on=true;const g=b.cloneNode(true);g.classList.add('drag-ghost');g.style.width=(b.offsetWidth||90)+'px';document.body.appendChild(g);st.ghost=g;b.classList.add('dragging');
        if(RG.needsTarget(st.i))R.querySelectorAll('.rgfoe:not(.dead)').forEach(f=>f.classList.add('drop-hi'));
        else{const fld=R.querySelector('.rgfield');if(fld)fld.classList.add('drop-hi');}}
      if(st.on&&st.ghost){st.ghost.style.left=e.clientX+'px';st.ghost.style.top=e.clientY+'px';}});
    b.addEventListener('pointerup',e=>{stop();if(!st||e.pointerId!==st.pid)return;const cur=st;endDrag();
      if(!cur.on)return;b.dataset.lp='1';const hand=R.querySelector('.rghand'),hr=hand?hand.getBoundingClientRect():{top:innerHeight-120};
      const el=document.elementFromPoint(e.clientX,e.clientY),foeEl=el&&el.closest('.rgfoe:not(.dead)');
      if(RG.needsTarget(cur.i)){if(foeEl){RGsel=null;rgPlay(cur.i,+foeEl.dataset.fi);return;}
        if(e.clientY<hr.top-16){const alive=C.foes.map((f,fi)=>f.hp>0&&!f.fled?fi:-1).filter(x=>x>=0);
          if(alive.length===1){RGsel=null;rgPlay(cur.i,alive[0]);return;}RGsel=cur.i;rgCombat();return;}}
      else if(e.clientY<hr.top-16){RGsel=null;rgPlay(cur.i,0);return;}});
    ['pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>{stop();endDrag();}));b.addEventListener('contextmenu',e=>e.preventDefault());});
  R.querySelectorAll('.rghand [data-ci]').forEach(b=>b.onclick=()=>{if(b.dataset.lp){delete b.dataset.lp;return;}if(RGbusy)return;const i=+b.dataset.ci;if(!RG.canPlay(i)){rgHint(RG.cardOf(C.hand[i]).noRep?'아직 쓴 흉내 기술이 없어요':'기력이 모자라요');return;}
    // 한 번 누르면 선택(숫자·대상 미리 보기), 한 번 더 누르면 사용. 대상이 필요한 카드는 상대를 눌러 사용
    if(RGsel===i){if(RG.needsTarget(i)){RGsel=null;rgCombat();return;}RGsel=null;rgPlay(i,0);return;}RGsel=i;rgCombat();});
  R.querySelectorAll('[data-pile]').forEach(b=>b.onclick=()=>{const list=b.dataset.pile==='draw'?[...C.draw].sort((x,y)=>RG.CARD[x.id].cost-RG.CARD[y.id].cost):C.discard;
    openLayer(`<div class="sheet rgsheet"><h3>${b.dataset.pile==='draw'?'뽑을 카드 (순서는 비밀)':'버린 카드'} ${list.length}장</h3><div class="rggrid">${list.map(c=>rgCardHTML(c,null)).join('')||'<p class="muted">없어요</p>'}</div><div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);});
  R.querySelectorAll('.rgsts[data-st]').forEach(b=>b.onclick=e=>{if(!b.children.length)return;e.stopPropagation();const k=b.dataset.st;rgStSheet(k==='h'?C.hero:C.foes[+k.slice(1)]);});
  R.querySelectorAll('.rggbi').forEach(b=>b.onclick=e=>{e.stopPropagation();rgGimLine(b.dataset.gim);});
  R.querySelectorAll('.rgfoe').forEach(b=>b.onclick=()=>{if(RGsel==null){const f=C.foes[+b.dataset.fi];if(f.hp>0&&!f.fled)rgFoeInfo(f);return;}if(RGbusy)return;const fi=+b.dataset.fi;if(C.foes[fi].hp<=0)return;const i=RGsel;RGsel=null;rgPlay(i,fi);});
  const ub=R.querySelector('.rgundo');if(ub)ub.onclick=()=>{if(RGbusy||!RGU||!RG.undoOk(RGU.s))return;const run=C.run,t=C.turn;RG.C=Object.assign(JSON.parse(RGU.s.j),{run,fx:[]});RGU={used:t};RGsel=null;rgCombat();UI.band('↶ 되돌렸어요','ok');};
  // 기력이 남고 쓸 카드가 있으면 두 번 눌러 턴 끝 (소리·화면 설정에서 끌 수 있음)
  const eb=R.querySelector('.rgend');eb.onclick=()=>{if(RGbusy||C.over)return;const left=C.energy>0&&C.hand.some((c,j)=>RG.canPlay(j));
    if(left&&!SAVE.rgNoArm&&!eb.classList.contains('arm')){eb.dataset.t=eb.textContent;eb.textContent='한 번 더';UI.later(()=>{if(eb.isConnected&&eb.dataset.t)eb.textContent=eb.dataset.t;},2000);}
    if(left&&!SAVE.rgNoArm)return UI.armTap(eb,rgEndTurn);rgEndTurn();};
  function rgEndTurn(){if(RGbusy||C.over)return;RGbusy=true;RGU=null;RGsel=null;rgCombat();banner('야생 포켓몬의 차례');
    UI.later(async()=>{RG.endTurn();const q=C.fx.splice(0);rgCombat();await rgRunFx(q,true);RGbusy=false;C.run.liveLog=C.log.slice(-300);save();if(C.over)return UI.later(rgAfter,300);rgCombat();UI.later(()=>banner(`${C.turn}턴`),150);},500);}
  if(first)banner(C.foes.some(f=>f.boss)?`👑 ${C.foes[0].name}!`:C.foes.some(f=>f.elite)?`😈 ${C.foes[0].name}!`:'야생 포켓몬이 나타났다!');}
function rgSelHint(){const C=RG.C;if(RGsel==null||!C.hand[RGsel])return '';const c=RG.cardOf(C.hand[RGsel]);
  return RG.needsTarget(RGsel)?`<b>${c.name}</b> → 상대`:`<b>${c.name}</b>`;}
function rgHint(t){const p=$('#rogue .rghint');if(p){p.textContent=t;p.classList.add('warn');}}
async function rgPlay(i,fi){const C=RG.C;const c=RG.cardOf(C.hand[i]);if(!RG.canPlay(i))return;RGbusy=true;
  const cardEl=document.querySelectorAll('.rghand [data-ci]')[i];const tgtEl=c.target==='foe'?document.querySelector(`.rgfoe[data-fi="${fi}"] img`):c.target==='all'?document.querySelector('.rgfoes'):document.querySelector('.rghero img');
  await rgFly(cardEl,tgtEl,TYPE_COLOR[c.type]);
  const us=C.turn!==(RGU&&RGU.used)?RG.undoSnap():null;RG.playCard(i,fi);RGU=us&&RG.undoOk(us)?{s:us,used:RGU&&RGU.used}:(RGU&&RGU.used===C.turn?RGU:null);const q=C.fx.splice(0);rgCombat();await rgRunFx(q,false);RGbusy=false;
  if(C.over)return UI.later(rgAfter,500);rgCombat();}
/* ---------- 연출 ---------- */
const rgWait=ms=>UI.wait(REDUCED?0:UI.t(ms));
const rgCenter=el=>{if(!el)return {x:innerWidth/2,y:innerHeight/2};const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};};
// 카드가 손에서 대상 쪽으로 날아감
function rgFly(cardEl,tgtEl,col){if(REDUCED||!cardEl)return Promise.resolve();const r=cardEl.getBoundingClientRect(),t=rgCenter(tgtEl);const g=cardEl.cloneNode(true);g.classList.add('rgghost');
  Object.assign(g.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});$('#fx').append(g);cardEl.style.visibility='hidden';
  const dx=t.x-(r.left+r.width/2),dy=t.y-(r.top+r.height/2);
  return g.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${dx*0.55}px,${dy*0.55}px) scale(0.8) rotate(-4deg)`,opacity:1,offset:.6},{transform:`translate(${dx}px,${dy}px) scale(0.35)`,opacity:0}],{duration:300,easing:'cubic-bezier(.3,.6,.4,1)'}).finished.then(()=>{g.remove();ring(t.x,t.y,col,90);});}
const rgEl=t=>t==='hero'?document.querySelector('#rogue .rghero img'):document.querySelector(`#rogue .rgfoe[data-fi="${t.slice(1)}"] img`);
function rgAnim(el,cls){if(!el||REDUCED)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);}
// 연출 큐를 차례로: 적 턴은 적마다(lunge) 끊어서 보여 준다
/* (G1) 축하 순간: 기믹 게이지 가득(격노·변신) 1 · 그 판에서 덱 방향이 처음 터짐(개화·오버히트·자세 전환) 2. run.cel = 이미 축하한 것(새 필드) */
function rgCelFx(e,el){if(e.target!=='hero')return;const run=RGS().run;if(!run)return;
  if(e.kind==='rage'||e.kind==='transform')return void UI.celebrate(1,{el,num:e.kind==='rage'?'💢 격노!':'🎭 변신!'});
  const first={bloom:'🌸 첫 개화!',blast:'🔥 첫 오버히트!',stance:'🌊 첫 자세 전환!'}[e.kind];if(!first)return;const seen=run.cel||(run.cel={});if(seen[e.kind])return;seen[e.kind]=1;UI.celebrate(2,{el,num:first});}
async function rgRunFx(q,seq){for(const e of q){const el=rgEl(e.target),{x,y}=rgCenter(el);rgCelFx(e,el);
    switch(e.kind){
      case 'lunge':if(seq)await rgWait(260);rgAnim(el,e.atk?'lunge':'pulse');if(e.text)floatText(x,y-46,e.text,'info',0);await rgWait(e.atk?180:120);break;
      case 'hit':if(e.blockedAll){floatText(x,y,'막음','info',0);ring(x,y,'#6fb8ff',70);break;}
        typeBurst(x,y,e.type,e.n);rgAnim(el,'hitflash');floatText(x,y-10,'-'+e.n,e.n>=15?'huge':e.n>=9?'big':'',0,e.n>=15?40:e.n>=9?32:26);
        if(e.eff>1)floatText(x,y+28,'효과 굉장!','info se',80);else if(e.eff<1)floatText(x,y+28,'효과 별로…','info',80);
        if(e.n>=15)rgShake(8);SND.hit(e.n,e.eff>1);await rgWait(70);break;
      case 'faint':await rgWait(120);SND.cry(e.dex);rgAnim(el,'fainting');particles(x,y,'#ffffff',16,90);particles(x,y,'#fbf5e6',10,60);floatText(x,y-30,'쓰러졌다!','info',150);await rgWait(250);break;
      case 'hurt':rgAnim(el,'hitflash');floatText(x,y-10,'-'+e.n,e.n>=12?'big se':'se',0);rgShake(Math.min(10,3+e.n/2));SND.hit(e.n);await rgWait(90);break;
      case 'blocked':ring(x,y,'#6fb8ff',100);floatText(x,y-10,'막음!','info',0);await rgWait(60);break;
      case 'block':ring(x,y,'#6fb8ff',80);floatText(x+30,y-20,e.text+'🛡️','info',0);break;
      case 'heal':particles(x,y,'#8ff0a6',10,50);floatText(x,y-10,e.text,'heal',0);SND.heal&&SND.heal();break;
      case 'stance':rgAnim(el,'stance');if(e.s==='surge')typeBurst(x,y,'물',8);else ring(x,y,'#8fd3ff',130);floatText(x,y-40,e.text,'info',0);break;
      case 'plant':{const pot=document.querySelectorAll('#rogue .rggim .pot')[e.slot];if(pot){rgAnim(pot,'pop');const c=rgCenter(pot);particles(c.x,c.y,'#7bd36b',8,30);}break;}
      case 'bloom':{const c=rgCenter(document.querySelector('#rogue .rggim .pot')||el);for(let k=0;k<3;k++)particles(c.x,c.y,['#ff9bd2','#ffd1ea','#fff'][k],12,90);ring(c.x,c.y,'#ff9bd2',160);floatText(x,y-40,e.text,'heal',0);SND.sparkle&&SND.sparkle();await rgWait(120);break;}
      case 'heat':rgAnim(document.querySelector('#rogue .rgheat'),'flare');break;
      case 'fury':rgAnim(document.querySelector('#rogue .rgfury'),'flare');floatText(x+34,y-30,e.text,'info',0);break;
      case 'rage':case 'calm':{const st=el&&el.closest('.rgstand'),on=e.kind==='rage';if(st)st.classList.toggle('rage',on);
        if(on){flash('se');SND.cry(RG.C?RG.C.hero.dex:129);for(const c of ['#ff3b2f','#ff9a4a','#fff'])particles(x,y,c,16,120);ring(x,y,'#ff4a3a',190);rgShake(10);}
        rgAnim(el,'stance');floatText(x,y-50,e.text,on?'huge':'info',0,on?38:24);await rgWait(on?520:200);break;}
      case 'transform':case 'revert':{const img=el,to=sprB(e.dex),tf=e.kind==='transform';if(img&&tf&&e.from){img.src=sprB(e.from);}
        if(tf){flash('se');SND.cry(e.dex>1000?130:e.dex);const mc=RG.C&&RG.C.hero.gimmick==='mimic'?['#b98be8','#e9d6ff','#fff']:['#4a8ce0','#bfe6ff','#ff6a4a'];for(let k=0;k<3;k++)particles(x,y,mc[k],16,120);ring(x,y,'#8fd3ff',190);rgShake(10);}
        await rgWait(tf?260:80);if(img)img.src=to;rgAnim(img,'stance');floatText(x,y-50,e.text,tf?'huge':'info',0,tf?38:24);await rgWait(tf?420:160);break;}
      case 'blast':{flash('se');const c=rgCenter(document.querySelector('#rogue .rgheat'));particles(c.x,c.y,'#ff7a2a',22,110);break;}
      case 'fblock':ring(x,y,'#6fb8ff',80);floatText(x,y-20,e.text,'info',0);break;
      case 'debuff':floatText(x,y-30,'🔻 '+e.text,'info se',0);break;
      case 'fbuff':floatText(x,y-30,e.text,'info',0);break;
      default:if(e.text&&e.cls==='info')floatText(x,y-30,e.text,'info',0);}}}
function rgShake(p){UI.shake($('#rogue'),p,{k3:.5,dur:260});}
function rgAfter(){const C=RG.C,run=C.run,node=run.map.nodes[run.inCombat],enc=run.curEnc||{},res=RG.endCombat();delete run.liveLog;
  (run.flog||(run.flog=[])).push({f:run.floor,k:enc.kind||node.type,foes:enc.foes,hp:run.hp,t:C.turn}); /* 테스트용 기록: 층·종류·적·남은 체력·턴 수 */
  run.inCombat=null;run.curEnc=null;
  if(res!=='win'){rgEnd(false);return;}
  missionEvent('rgwin',1);if((enc.kind||node.type)==='elite')missionEvent('rgelite',1);if(node.type==='boss')missionEvent('rgboss',1);
  if((enc.kind||node.type)==='elite')run.elites=(run.elites||0)+1;
  if(node.type==='boss')return rgBossWin();
  if(node.type==='event'){const a=enc.after||{};const lines=rgApply(a);const ch=a.card?RG.cardChoices(run,a.card==='R'?'boss':a.card==='U'?'elite':'normal'):RG.cardChoices(run,'normal');run.pend={title:'❓ 이겼다!',lines,choices:ch,...rgPicks(a)};save();return rgPend();}
  const coins=Math.round(({weak:12,strong:18,elite:30}[node.type]+Math.floor(RG.rnd()*8))*(1+0.3*((run.act||1)-1)));run.coins+=coins;
  const relic=node.type==='elite'?RG.relicChoice(run):null;if(relic)run.relics.push(relic);
  run.pend={title:`${{weak:'🐾',strong:'⚔️',elite:'😈'}[node.type]} 승리!`,lines:[`🪙 +${coins}`,relic?`⟦${relic}⟧ ${RG.RELICS[relic].name} — ${RG.RELICS[relic].text}`:''].filter(Boolean),choices:RG.cardChoices(run,node.type==='elite'?'elite':'normal')};save();rgPend();}
function rgReward(title,lines,choices,done0){const run=RGS().run;let fired=false;const done=()=>{if(fired)return;fired=true;done0();}; // 두 번 눌러도 한 번만
  const R=rgShow(`${rgTop(run)}<div class="rgreward"><h2>${title}</h2>${lines.map(l=>`<p class="rgrw">${rgIcTok(rgLink(l))}</p>`).join('')}
    ${choices&&choices.length?`<h3>기술 하나를 배워요</h3><div class="rggrid">${choices.map((id,i)=>rgCardHTML({id:id.replace(/\+$/,''),up:id.endsWith('+')},i,{axn:1})).join('')}</div>`:''}
    <div class="btns"><button type="button" class="btn" id="rgSkip">${choices&&choices.length?'배우지 않기':'계속'}</button></div></div>`);rgBindTop(R);
  R.querySelectorAll('.rgreward [data-ci]').forEach(b=>b.onclick=()=>{if(b.dataset.taken)return;const raw=choices[+b.dataset.ci],id=raw.replace(/\+$/,''),up=raw.endsWith('+');
    rgConfirmCard({id,up},'이 기술을 배울까요?','배우기',()=>{b.dataset.taken=1;run.deck.push({id,up});if(run.pend&&run.pend.choices===choices){run.pend.choices=null;run.pend.lines=[];}save();const {x,y}=rgCenter(b);b.classList.add('upglow');particles(x,y,'#ffe066',16,100);ring(x,y,'#ffd84d',160);SND.card&&SND.card();UI.later(done,450);});});
  {const b=R.querySelector('#rgSkip');b.onclick=()=>choices&&choices.length?rgArm(b,()=>{save();done();}):(save(),done());}}
/* ---------- 상점 ---------- */
function rgShop(){const run=RGS().run;if(!run.shop||run.shop.node!==run.pos){run.shop={node:run.pos,...RG.shopOffers(run)};save();}const S=run.shop;
  const R=rgShow(`${rgTop(run)}<div class="rgreward rgshop"><h2>🛒 프렌들리숍</h2>
    <h3>기술머신</h3><div class="rggrid">${S.cards.map((o,i)=>`<div class="rgoffer${o.sold?' sold':''}">${rgCardHTML({id:o.id,up:false},null)}<button type="button" class="rgbuy" data-buy="c${i}" ${o.sold||run.coins<o.price?'disabled':''}>${o.sold?'팔림':`🪙 ${o.price}`}</button></div>`).join('')}</div>
    <h3>지닌 물건</h3><div class="rgrelicshop">${S.relics.map((o,i)=>`<div class="rgoffer rl r-${RG.RELICS[o.id].r}${o.sold?' sold':''}"><div class="rgo-tx">${rgRelicHTML(o.id,true)}</div><button type="button" class="rgbuy" data-buy="r${i}" ${o.sold||run.coins<o.price?'disabled':''}>${o.sold?'팔림':`🪙 ${o.price}`}</button></div>`).join('')||'<p class="muted">없음</p>'}</div>
    <div class="rgoffer rl"><div class="rgo-tx"><b>🗑️ 기술 잊기</b><small>덱에서 기술 1장 지우기</small></div><button type="button" class="rgbuy" data-buy="x" ${S.removeUsed||run.coins<S.removePrice?'disabled':''}>${S.removeUsed?'끝':`🪙 ${S.removePrice}`}</button></div>
    <div class="btns"><button type="button" class="btn" id="rgLeave">나가기</button></div></div>`);rgBindTop(R);
  R.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const k=b.dataset.buy;
    if(k==='x'){if(S.removeUsed||run.coins<S.removePrice)return;rgRemovePick(run,()=>{run.coins-=S.removePrice;run.removed=(run.removed||0)+1;S.removeUsed=true;save();rgShop();});return;}
    const o=k[0]==='c'?S.cards[+k.slice(1)]:S.relics[+k.slice(1)];if(o.sold||run.coins<o.price)return;run.coins-=o.price;o.sold=true;
    if(k[0]==='c')run.deck.push({id:o.id,up:false});else run.relics.push(o.id);save();toast(k[0]==='c'?`${RG.CARD[o.id].name}을(를) 배웠어요`:`${RG.RELICS[o.id].name}을(를) 얻었어요`,'gain');rgShop();});
  {const b=R.querySelector('#rgLeave');b.onclick=()=>rgArm(b,()=>{run.shop=null;save();rgMap();});}}
function rgRemovePick(run,done){const L=openLayer(`<div class="sheet rgsheet"><h3>잊을 기술 고르기</h3><div class="rggrid">${run.deck.map((c,i)=>rgCardHTML(c,i)).join('')}</div><div class="btns"><button type="button" class="btn" data-close>취소</button></div></div>`);
  L.querySelectorAll('[data-ci]').forEach(b=>b.onclick=()=>{const i=+b.dataset.ci;rgConfirmCard(run.deck[i],'이 기술을 잊을까요?','잊기',()=>{const c=run.deck.splice(i,1)[0];toast(`${RG.cardOf(c).name}을(를) 잊었어요`);done();},()=>rgRemovePick(run,done));});}
function rgCardZoom(raw){if(!raw)return;const L=openLayer(`<div class="rgzoom">${rgCardHTML(raw,null)}</div>`);L.onclick=()=>closeLayer();}
/* [C7] 잃는 선택(보상 건너뛰기·상점 나가기·물건 안 고르기)은 두 번 눌러 확정 */
function rgArm(b,fn){if(!b.classList.contains('arm')){b.dataset.t=b.textContent;b.textContent='한 번 더 눌러요';UI.later(()=>{if(b.isConnected&&b.dataset.t)b.textContent=b.dataset.t;},2000);}UI.armTap(b,fn);}
/* ---------- ? 이벤트 ---------- */
function rgEvImg(s){return s.startsWith('item:')?itm(s.slice(5)):advImg(s);}
function rgCondOk(run,c){if(!c)return true;if(c.coins&&run.coins<c.coins)return false;if(c.gimmick&&(RG.STARTERS.find(x=>x.id===run.starter)||{}).gimmick!==c.gimmick)return false;if(c.relics&&run.relics.length<c.relics)return false;if(c.hp&&run.hp<=c.hp)return false;if(c.curse&&!run.deck.some(d=>RG.CARD[d.id].kind==='curse'))return false;if(c.upgraded&&!run.deck.some(d=>d.up))return false;return true;}
function rgEvent(ev){const run=RGS().run;if(ev)run.ev={node:run.pos,id:ev.id,stage:'start',st:{}};
  if(!run.ev||run.ev.node!==run.pos)return rgMap();ev=RG.EVENTS.find(e=>e.id===run.ev.id);const stg=RG.evStage(ev,run.ev.stage),est=run.ev.st||(run.ev.st={});save();
  const desc=ch=>{if(ch.esc){const k=est.tries||0,p=Math.min(0.95,ch.esc.base+ch.esc.step*k),hp=ch.esc.hp+ch.esc.hpStep*k;return `체력 -${hp} · ${Math.round(p*100)}%로 지닌 물건`;}
    if(ch.search){const k=est.found||0;if(k>=ch.search.rewards.length)return '더 뒤질 것이 없다';return `${Math.round(ch.search.chance[k]*100)}%로 강적이 깨어남`;}return ch.desc||'';};
  const label=ch=>ch.search&&est.found?'더 뒤진다':ch.esc&&est.tries?'다시 손을 넣는다':(ch.trade?'🔁 ':'')+ch.label;
  const R=rgShow(`${rgTop(run)}<div class="rgreward rgevent"><h2${ev.bad?' class="rgbad"':''}>${ev.bad?'⚠️':'❓'} ${ev.title}</h2><img class="rgevimg" src="${rgEvImg(ev.img)}" alt=""><p class="rgevtext">${est.msg?`<b>${est.msg}</b><br>`:''}${stg.text}</p>
    <div class="rgchoices">${stg.choices.filter(ch=>!ch.cond||!ch.cond.gimmick||rgCondOk(run,{gimmick:ch.cond.gimmick})).map((ch,i)=>{const dis=!rgCondOk(run,ch.cond)||(ch.search&&(est.found||0)>=ch.search.rewards.length);
      return `<button type="button" class="rgchoice" data-ch="${stg.choices.indexOf(ch)}" ${dis?'disabled':''}>${label(ch)}<small>${rgTags(rgLink(desc(ch)))}</small></button>`;}).join('')}</div></div>`);rgBindTop(R);
  R.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{const ch=stg.choices[+b.dataset.ch];
    if(ch.esc){const k=est.tries||0,p=Math.min(0.95,ch.esc.base+ch.esc.step*k),hp=ch.esc.hp+ch.esc.hpStep*k;run.hp=Math.max(1,run.hp-hp);
      if(RG.rnd()<p){run.ev=null;return rgDoEvent(ch.esc.win,'손끝에 무언가 잡혔다!');}est.tries=k+1;est.msg=`따끔! 체력 -${hp}… 아직 아무것도 없다.`;save();return rgEvent();}
    if(ch.search){const k=est.found||0;if(RG.rnd()<ch.search.chance[k]){const rest=ch.search.rewards.slice(k).reduce((o,r)=>{for(const [x,v] of Object.entries(r))o[x]=(o[x]||0)+(typeof v==='number'?v:0)||v;return o;},{});run.ev=null;
        toast('독침붕이 깨어났다!','warn');return rgDoEvent({fight:ch.search.fight,after:rest});}
      const rw=ch.search.rewards[k];est.found=k+1;const lines=rgApply(rw);est.msg=`찾았다! ${lines.join(' · ')}`;save();if(rw.card){run.pend={title:'❓ 찾았다!',lines,choices:RG.cardChoices(run,rw.card==='U'?'elite':rw.card==='R'?'boss':'normal'),then:'event'};save();return rgPend();}return rgEvent();}
    if(ch.next){const lines=rgApply(ch.fx||{});run.ev.stage=ch.next;est.msg=lines.join(' · ');save();return rgEvent();}
    const back=run.ev;run.ev=null;rgDoEvent(ch.fx||{},undefined,back);});}
function rgDoEvent(fx,title,back){const run=RGS().run;
  if(fx.chance){const [p,a,b]=fx.chance;const base={...fx};delete base.chance;const pre=rgApply(base),nx=RG.rnd()<p?a:b;if(nx.go&&back){const lines=[...pre,...rgApply(nx)];run.ev=back;back.stage=nx.go;back.st.msg=lines.join(' · ');save();return rgEvent();}return rgDoEvent(nx,title,back);}
  if(fx.go&&back){const lines=rgApply(fx);run.ev=back;back.stage=fx.go;back.st.msg=lines.join(' · ');save();return rgEvent();}
  if(fx.fight){run.pendingAfter=fx.after||null;const n=run.map.nodes[run.pos];save();return rgFight(n,Array.isArray(fx.fight)?fx.fight:RG.encounterFor(run,fx.fight));}
  const lines=rgApply(fx),pk=rgPicks(fx);
  run.pend={title:title||'❓ 결과',lines:lines.length||fx.card||fx.normal||Object.keys(pk).length?lines:['아무 일도 일어나지 않았다.'],choices:fx.card?RG.cardChoices(run,fx.card==='R'?'boss':fx.card==='U'?'elite':'normal'):fx.normal?RG.normalChoices(run):null,...pk};
  save();rgPend();}
/* 아직 안 끝난 보상(기술 배우기 · 잊기 · 복제 · 변신 · 강화 고르기)은 run.pend에 저장해 둔다 — 중간에 나갔다 와도 이어서 고른다 */
function rgPicks(fx){const o={};for(const k of ['remove','duplicate','transformPick','upgradePick'])if(fx[k])o[k]=1;return o;}
function rgPend(){const run=RGS().run,P=run.pend;if(!P)return rgMap();
  const fin=()=>{const t=P.then;run.pend=null;save();if(t==='event')rgEvent();else rgMap();};
  const step=['remove','duplicate','transformPick','upgradePick'].find(k=>P[k]);
  if(P.choices&&P.choices.length)return rgReward(P.title,P.lines||[],P.choices,()=>{P.choices=null;P.lines=[];save();if(step)rgPend();else fin();});
  if(!step){if(P.lines&&P.lines.length)return rgReward(P.title,P.lines,null,fin);return fin();}
  const lbl={remove:'🗑️ 잊을 기술 고르기',duplicate:'📄 복제할 기술 고르기',transformPick:'🔀 변신시킬 기술 고르기',upgradePick:'✨ 강화할 기술 고르기'}[step];
  const R=rgShow(`${rgTop(run)}<div class="rgreward"><h2>${P.title}</h2>${(P.lines||[]).map(l=>`<p class="rgrw">${rgIcTok(rgLink(l))}</p>`).join('')}
    <div class="btns"><button type="button" class="btn" id="pdSkip">고르지 않기</button><button type="button" class="btn go" id="pdGo">${lbl}</button></div></div>`);rgBindTop(R);
  const done=()=>{P[step]=0;P.lines=[];save();rgPend();};
  const open=()=>{if(step==='remove')return rgRemovePick(run,done);
    if(step==='duplicate')return rgPickCard(run,'복제할 기술',c=>{run.deck.push({...c});toast(`${RG.cardOf(c).name} 복제!`);done();});
    if(step==='transformPick')return rgPickCard(run,'변신시킬 기술',(c,i)=>{const n=RG.transformCard(run,i);toast(`${RG.CARD[n].name}(으)로 변신!`);done();});
    rgDeckView(run,c=>{c.up=true;toast(`${RG.cardOf(c).name}(으)로 강화`);done();});};
  R.querySelector('#pdGo').onclick=open;R.querySelector('#pdSkip').onclick=()=>{P[step]=0;save();rgPend();};
  open();}
/* 카드 고르기 확인: 한 번 누르면 크게 보여 주고(용어도 누를 수 있음) 확인 버튼으로 결정 */
function rgConfirmCard(raw,title,okLabel,onOk,onCancel){const c=RG.cardOf(raw);
  const L=openLayer(`<div class="sheet rgsheet rgconfirm"><h3>${title}</h3><div class="rgbigcard">${rgCardHTML(raw,null)}</div>
    ${c.up===false&&RG.CARD[c.id].up&&!['status','curse'].includes(c.kind)?(u=>`<p class="muted rgupnote">강화하면 → ${u.cost!==c.cost?`기력 ${c.cost} → ${u.cost}<br>`:''}${rgLink(rgFxText(u))}</p>`)(RG.cardOf({id:c.id,up:true})):''}
    <div class="btns"><button type="button" class="btn" id="cfNo">다른 카드</button><button type="button" class="btn go" id="cfOk">${okLabel}</button></div></div>`);
  L.querySelector('#cfNo').onclick=()=>{closeLayer();onCancel&&onCancel();};L.querySelector('#cfOk').onclick=()=>{closeLayer();onOk();};}
function rgPickCard(run,title,done){const L=openLayer(`<div class="sheet rgsheet"><h3>${title}</h3><div class="rggrid">${run.deck.map((c,i)=>rgCardHTML(c,i)).join('')}</div><div class="btns"><button type="button" class="btn" data-close>취소</button></div></div>`);
  L.querySelectorAll('[data-ci]').forEach(b=>b.onclick=()=>{const i=+b.dataset.ci;rgConfirmCard(run.deck[i],title,'이걸로',()=>done(run.deck[i],i),()=>rgPickCard(run,title,done));});}
function rgApply(fx){const run=RGS().run,out=[];
  if(fx.hp){run.hp=Math.max(1,Math.min(run.maxHp,run.hp+fx.hp));out.push(fx.hp>0?`❤️ +${fx.hp}`:`💔 ${fx.hp}`);}
  if(fx.hpPct){const n=Math.round(run.maxHp*fx.hpPct);run.hp=Math.min(run.maxHp,run.hp+n);out.push(`❤️ +${n}`);}
  if(fx.maxHp){run.maxHp+=fx.maxHp;run.hp=Math.min(run.maxHp,run.hp+Math.max(0,fx.maxHp));out.push(`💗 최대 체력 ${fx.maxHp>0?'+':''}${fx.maxHp}`);}
  if(fx.coins){const before=run.coins;run.coins=Math.max(0,run.coins+fx.coins);out.push(`🪙 ${run.coins-before>=0?'+':''}${run.coins-before}`);}
  if(fx.coinsMul){const before=run.coins;run.coins=Math.round(run.coins*fx.coinsMul);out.push(`🪙 ${before} → ${run.coins}`);}
  if(fx.relic){for(let k=0;k<fx.relic;k++){const r=RG.relicChoice(run);if(r){run.relics.push(r);out.push(`⟦${r}⟧ ${RG.RELICS[r].name} — ${RG.RELICS[r].text}`);}else{run.coins+=40;out.push('🪙 +40');}}}
  if(fx.relicId&&RG.isLocked(fx.relicId,run.starter)){out.push(...rgApply({relic:1}));}else if(fx.relicId){if(!run.relics.includes(fx.relicId)){run.relics.push(fx.relicId);out.push(`⟦${fx.relicId}⟧ ${RG.RELICS[fx.relicId].name} — ${RG.RELICS[fx.relicId].text}`);}else{run.coins+=40;out.push('🪙 +40');}}
  if(fx.cardId){run.deck.push({id:fx.cardId,up:false});out.push(`🃏 ${RG.CARD[fx.cardId].name}`);}
  if(fx.curse){run.deck.push({id:fx.curse,up:false});out.push(`💀 저주 「${RG.CARD[fx.curse].name}」`);}
  if(fx.upgrade){const can=run.deck.filter(c=>!c.up&&RG.CARD[c.id].up);for(let k=0;k<fx.upgrade&&can.length;k++){const c=can.splice(Math.floor(RG.rnd()*can.length),1)[0];c.up=true;out.push(`✨ ${RG.cardOf(c).name}`);}}
  if(fx.transform){for(let k=0;k<fx.transform;k++){const idx=run.deck.map((c,i)=>i).filter(i=>RG.CARD[run.deck[i].id].kind!=='curse');if(!idx.length)break;const i=idx[Math.floor(RG.rnd()*idx.length)],old=RG.CARD[run.deck[i].id].name,n=RG.transformCard(run,i);out.push(`🔄 ${old} → ${RG.CARD[n].name}`);}}
  if(fx.swapRelic&&run.relics.length){const i=Math.floor(RG.rnd()*run.relics.length),old=run.relics.splice(i,1)[0];out.push(`➖ ⟦${old}⟧ ${RG.RELICS[old].name}`);const r=RG.relicChoice(run,fx.swapRelic==='R'?'R':'U');if(r){run.relics.push(r);out.push(`⟦${r}⟧ ${RG.RELICS[r].name} — ${RG.RELICS[r].text}`);}else{run.coins+=60;out.push('🪙 +60');}}
  if(fx.loseRelic&&run.relics.length){const old=run.relics.splice(Math.floor(RG.rnd()*run.relics.length),1)[0];out.push(`➖ ⟦${old}⟧ ${RG.RELICS[old].name}`);}
  if(fx.unupgrade){const ups=run.deck.filter(d=>d.up);for(let k=0;k<fx.unupgrade&&ups.length;k++){const c=ups.splice(Math.floor(RG.rnd()*ups.length),1)[0];c.up=false;out.push(`🔻 ${RG.CARD[c.id].name} 강화 풀림`);}}
  if(fx.cleanse){const n=run.deck.length;run.deck=run.deck.filter(d=>RG.CARD[d.id].kind!=='curse');out.push(n>run.deck.length?`🧼 저주 ${n-run.deck.length}장 지움`:'🧼 지울 저주가 없다');}
  if(fx.easyFights){run.easyFights=(run.easyFights||0)+fx.easyFights;out.push(`🛡️ 다음 ${fx.easyFights}번의 전투에서 적 체력 -40%`);}
  if(fx.wheel){const r=Math.floor(RG.rnd()*5);const opts=[{coins:80},{hpPct:1},{relic:1},{curse:'curse_dizzy'},{hp:-10}];out.push('🎡 룰렛이 멈췄다!',...rgApply(opts[r]));}
  return out;}
/* 판 시작: 뮤의 축복 */
function rgBlessing(){const run=RGS().run,opts=RG.blessings(run);
  const R=rgShow(`${rgTop(run)}<div class="rgreward rgevent"><h2>✨ 뮤가 나타났다</h2><img class="rgevimg" src="${spr(151)}" alt=""><p class="rgevtext">작고 분홍빛인 포켓몬이 ${run.name} 주위를 맴돈다. 무언가를 건네주려는 것 같다.</p>
    <div class="rgchoices">${opts.map((o,i)=>`<button type="button" class="rgchoice" data-b="${i}">${o.label}<small>${o.desc}</small></button>`).join('')}</div></div>`);rgBindTop(R);SND.cry(151);
  R.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{run.blessed=true;run.bless=opts[+b.dataset.b].id;save();rgDoEvent(opts[+b.dataset.b].fx,'✨ 뮤의 축복');});}
/* 선택지 설명을 " · " 조각마다 얻음(초록)/잃음(빨강)/보통으로 칠함 — 무엇을 내주고 무엇을 받는지 한눈에 */
function rgTags(html){return String(html).split(' · ').map(p=>{const t=p.replace(/<[^>]+>/g,'');
  const k=/저주.*지우/.test(t)?'gain':/[-−]\d|잃|저주|빼앗|원래대로|줄어|감소|버려|피해를 받|약해/.test(t)?'lose':/\+\d|얻|회복|강화|지닌 물건|배워|배움|코인|늘어|진화/.test(t)?'gain':'';return k?`<i class="tg ${k}">${p}</i>`:`<i class="tg">${p}</i>`;}).join('');}
function rgRest(){const run=RGS().run,heal=RG.restHeal(run);
  const R=rgShow(`${rgTop(run)}<div class="rgreward"><h2>🏥 포켓몬센터</h2>
    <div class="rgchoices"><button type="button" class="rgchoice" id="rgHeal">❤️ 쉬기<small>${run.hp>=run.maxHp?'체력이 이미 가득해요':`체력 ${run.hp} → <b>${Math.min(run.maxHp,run.hp+heal)}</b> / ${run.maxHp}`}</small>${run.hp<run.maxHp?`<span class="rghealbar"><i style="width:${run.hp/run.maxHp*100}%"></i><em style="left:${run.hp/run.maxHp*100}%;width:${(Math.min(run.maxHp,run.hp+heal)-run.hp)/run.maxHp*100}%"></em></span>`:''}</button>
    <button type="button" class="rgchoice" id="rgUp">✨ 기술 연습<small>기술 하나 강화</small></button></div></div>`);rgBindTop(R);
  R.querySelector('#rgHeal').onclick=()=>{run.hp=Math.min(run.maxHp,run.hp+heal);save();rgMap();};
  R.querySelector('#rgUp').onclick=()=>rgDeckView(run,c=>{c.up=true;save();toast(`${RG.cardOf(c).name}(으)로 강화했어요`);rgMap();});}
function rgTreasure(){const run=RGS().run,relic=RG.relicChoice(run);if(relic)run.relics.push(relic);else run.coins+=40;save();
  rgReward('🎁 보물 상자',[relic?`⟦${relic}⟧ ${RG.RELICS[relic].name} — ${RG.RELICS[relic].text}`:'🪙 +40'],null,rgMap);}
function rgBossWin(){const run=RGS().run;UI.celebrate(3,{num:'👑 보스 처치!'}); // (G1)
  run.bosses=(run.bosses||0)+1;const last=(run.act||1)>=3;const ev=last?null:RG.evolve(run);save();
  const lines=!ev?[]:run.starter==='ditto'?[{who:'메타몽',img:'mon:132',text:`몸이 더 말랑해졌다! 최대 체력 +${ev.hp}`}]:run.starter==='magikarp'&&ev.from===ev.to?[{who:ev.name,img:'mon:130',text:`분노가 더 깊어졌다! 이제 격분 8이면 격노해요. 최대 체력 +${ev.hp}`}]
    :[{evolve:[ev.from,ev.to],text:`${RG.STARTERS.find(s=>s.id===run.starter).name}의 모습이…!`},{who:ev.name,img:'mon:'+ev.to,text:`${ev.name}(으)로 진화했다! 최대 체력 +${ev.hp}${run.starter==='magikarp'?' · 이제 평소에도 공격 피해 ×1':''}`}];
  const after=()=>{if(last)return rgEnd(true);rgBossReward();};
  if(lines.length)playScene(lines,{bg:RG.mapOf(run).bg},after);else after();}
/* 보스 보상: 희귀 물건 3개 중 1개 → 희귀 기술 → 다음 막 */
function rgBossReward(){const run=RGS().run,opts=[];for(let t=0;t<20&&opts.length<3;t++){const r=RG.relicChoice(run,'R');if(r&&!opts.includes(r))opts.push(r);}
  const R=rgShow(`${rgTop(run)}<div class="rgreward"><h2>👑 ${run.act}막 돌파!</h2><p class="rgrw">보스의 보물 — 지닌 물건 하나를 골라요</p><div class="rgbossrel">${opts.map((r,i)=>`<button type="button" class="rgrelbtn" data-x="${i}">${rgRelicHTML(r)}</button>`).join('')}</div>
    <div class="btns"><button type="button" class="btn" id="rgSkipRel">고르지 않기</button></div></div>`);rgBindTop(R);
  const next=()=>{const ch=RG.cardChoices(run,'boss');rgReward('✨ 희귀 기술',[],ch,()=>{RG.nextAct(run);save();rgActIntro();});};
  R.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{run.relics.push(opts[+b.dataset.x]);save();SND.sparkle&&SND.sparkle();next();});{const b=R.querySelector('#rgSkipRel');b.onclick=()=>rgArm(b,next);}}
function rgActIntro(){const run=RGS().run;const R=rgShow(`${rgTop(run)}<div class="rgreward"><h2>🌄 ${run.act}막 시작</h2>${rgMonImg(run,'rgbig')}<p>${run.name}의 체력이 ${run.hp>=run.maxHp?'모두 ':''}회복됐어요. ❤️ ${run.hp}/${run.maxHp}</p>
  <p class="muted">${run.act===3?'마지막 막이에요. 여기서 이기면 챔피언!':'적이 더 강해져요. 덱을 다듬어 가요.'}</p><div class="btns"><button type="button" class="btn go" id="rgGo">계속</button></div></div>`);rgBindTop(R);R.querySelector('#rgGo').onclick=rgMap;}
/* (G2) 판 끝 되짚기: 지나온 길(지난 막은 칸 하나, 이번 막은 방 아이콘), 주력 덱 방향 색 띠와 장수. 가장 큰 한 방은 남는 기록이 없어 뺌 */
function rgRecap(run){const m=run.map,vis=(run.visited||[]).map(id=>m&&m.nodes[id]).filter(Boolean);const acts=(run.act||1)-1;
  const path=`${Array.from({length:acts},(_,i)=>`<i class="act">${i+1}막 ✓</i>`).join('')}${vis.map(n=>`<i>${(RG_NODE[n.type]||[n.type==='boss'?'👑':'•'])[0]}</i>`).join('')}`;
  const A=RG.AXES[run.starter]||{},cnt=Object.keys(A).map(k=>[k,rgAxCount(run,k)]).sort((a,b)=>b[1]-a[1])[0];
  const ax=cnt&&cnt[1]>0?`<div class="rgrc-ax" style="--ax:${RG_AXCOL[Object.keys(A).indexOf(cnt[0])]}">${A[cnt[0]][0]} ${A[cnt[0]][1]} <b>${cnt[1]}</b></div>`:'';
  return path||ax?`<div class="rgrecap">${path?`<div class="rgrc-path">${path}</div>`:''}${ax}</div>`:'';}
function rgEnd(win,silent){const r=RGS(),run=r.run;if(!run)return;if(run.day)UI.dayRec('rg',run.day,rgFloors(run)+(win?100:0),`${run.name} · ${rgFloors(run)}층${win?' · 완주':''}`);if(win)r.stats.clears++;r.run=null;
  /* 판 기록(최근 15판): 밸런스 점검 때 실제 플레이와 시뮬레이터를 비교하려고 남긴다 */
  (r.history||(r.history=[])).push({t:Date.now(),s:run.starter,win:!!win,act:run.act||1,map:run.mapId,floor:run.floor,hp:run.hp,max:run.maxHp,deck:run.deck.map(c=>c.id+(c.up?'+':'')),relics:run.relics,bless:run.bless||null,coins:run.coins,asc:run.asc||0,score:RG.runScore(run,win).total,killer:!win&&(run.flog||[]).length?run.flog[run.flog.length-1].foes:null,fights:run.flog||[],logs:run.logs||[]});{const h=r.history[r.history.length-1];UI.recAdd('rg',h.s,h.asc,{win:h.win,v:h.score,t:`점수 ${h.score}`});}r.history.slice(0,-3).forEach(x=>delete x.logs);if(r.history.length>15)r.history.shift();
  statLog({m:'rg',s:run.starter,w:win?1:0,ab:silent?1:0,act:run.act||1,map:run.mapId,fl:run.floor,asc:run.asc||0,lv:RG.lvOf(RGXP()[run.starter]||0),hp:run.hp,dk:run.deck.length,up:run.deck.filter(c=>c.up).length,rl:run.relics.length,sc:RG.runScore(run,win).total,k:!win&&(run.flog||[]).length?run.flog[run.flog.length-1].foes:null,bl:run.bless||null});
  let ascNew=0;if(win){const am=r.ascMax||(r.ascMax={}),a=run.asc||0;if(a>=(am[run.starter]||0)&&a<RG.ASC.length-1){am[run.starter]=a+1;ascNew=a+1;}}
  const sc0=RG.runScore(run,win),pb=r.bestScore||0;if(sc0.total>pb)r.bestScore=sc0.total; /* (G3) 새 필드 */
  const sc=sc0,X=RGXP(),before=X[run.starter]||0,tot0=RG.sharedLvOf(X),after=before+sc.total;X[run.starter]=after;const coin=rgRunCoin(run);SAVE.coins+=coin;const tot1=RG.sharedLvOf(X),snews=RG.SHARED_UNLOCKS.filter(u=>tot0<u.at&&tot1>=u.at);save();rgSyncLocks();if(silent)return;
  const lv0=RG.lvOf(before),lv1=RG.lvOf(after),news=RG.UNLOCKS[run.starter].slice(lv0,lv1),g0=rgGauge(run.starter,before);
  const killerIds=!win&&(run.flog||[]).length?run.flog[run.flog.length-1].foes:null;
  const upCnt=run.deck.filter(c=>c.up).length;
  const R=rgShow(`<div class="rgreward rgend"><h2>${win?'🏆 챔피언!':'쓰러졌다…'}</h2>${rgMonImg(run,'rgbig')}${UI.recBadges([pb&&sc.total>pb?{k:'best',t:`점수 ${sc.total}`}:null,ascNew?{k:'first',t:ascNew>1?`🔥${ascNew-1} 클리어`:'챔피언'}:null])}${rgRecap(run)}<p>${run.name} · ${run.act||1}막 ${RG.mapOf(run).name} ${run.floor}층 · 기술 ${run.deck.length}장 (강화 ${upCnt}장) · 지닌 물건 ${run.relics.length}개</p>${killerIds&&killerIds.length?`<p class="rgkiller">💥 쓰러진 상대: <b>${esc(rgFoeNames(killerIds))}</b></p>`:''}<div class="reward rgcoin"><span>🪙 +${coin}</span><small>${rgFloors(run)}층 × ${RG_FLOOR_COIN}</small></div>
    <div class="rgscore"><h3>탐험 점수 <b>+${sc.total}</b></h3>${sc.parts.filter(([,n])=>n).map(([k,n])=>`<p><span>${k}</span><b>+${n}</b></p>`).join('')}<div class="rggwrap">${rgGaugeHTML(run.starter,before,g0.pct)}</div></div>
    ${ascNew?`<div class="rgrel r-R"><b>🔥 도전 ${ascNew}단계가 열렸어요!</b><small>${RG.ASC[ascNew].icon} ${RG.ASC[ascNew].t} — 포켓몬을 고를 때 단계를 정해요</small></div>`:''}
    <div class="rgunlocked" hidden>${news.map(u=>`<h3>🔓 새로 열렸어요!</h3><p class="muted">${rgUnlockLabel(u)} — 이제 보상과 상점에 나와요</p>${rgUnlockItems(u,false,run.starter)}`).join('')}${snews.map(u=>`<h3>🌐 공용 해금 (합 ${u.at})</h3><p class="muted">${rgUnlockLabel(u)} — 이제 모든 포켓몬의 보상·상점에 나와요</p>${rgUnlockItems(u,false,run.starter)}`).join('')}</div>
    <p class="muted">${win?'세 막을 모두 돌파했어요! 관동 최강의 포켓몬이에요.':'적의 다음 행동을 잘 읽고, 막을 땐 막고 몰아칠 땐 몰아쳐요.'}</p>
    <div class="btns"><button type="button" class="btn" id="rgEndLog">📜 기록</button><button type="button" class="btn" id="rgOut">나가기</button><button type="button" class="btn go" id="rgAgain">다시 도전</button></div></div>`);
  if(win)confetti(40);R.querySelector('#rgOut').onclick=rgExit;R.querySelector('#rgEndLog').onclick=()=>rgLogSheet({name:run.name,logs:run.logs||[]});R.querySelector('#rgAgain').onclick=()=>{rgExit();rgStarterPick();};
  const W=R.querySelector('.rggwrap'),bar=()=>W.querySelector('.rgg-bar i');
  UI.later(()=>{if(lv1>lv0){bar().style.width='100%';UI.later(()=>{W.innerHTML=rgGaugeHTML(run.starter,after,0);void W.offsetWidth;UI.later(()=>{bar().style.width=bar().dataset.to+'%';},30);
      SND.sparkle&&SND.sparkle();W.classList.add('lvup');const U=R.querySelector('.rgunlocked');U.hidden=false;fixImgs(U);},800);}
    else{W.innerHTML=rgGaugeHTML(run.starter,after,g0.pct);void W.offsetWidth;UI.later(()=>{bar().style.width=bar().dataset.to+'%';},30);}},500);}
