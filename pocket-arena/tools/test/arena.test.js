/* 드래프트 아레나: 드래프트 규칙 + AI 덱 + 대전이 끝까지 도는지 */
require('../../engine.js');const P=globalThis.PA,A=P.ARENA;let bad=0;const fail=m=>{bad++;console.log('✗ '+m);};
const rc={C:0,U:0,R:0,E:0,L:0};let n=0,gu=0;
for(let k=0;k<1500;k++){const st=A.newDraft();
  while(st.list.length<A.SIZE){const o=A.offer(st);if(o.guar){gu++;if('CU'.includes(o.r))fail('확정 칸에 '+o.r);}else{rc[o.r]++;n++;}
    if(o.ids.length!==3)fail('3장이 아님 '+o.ids.length);if(new Set(o.ids).size!==o.ids.length)fail('같은 카드 두 번 제시');
    for(const id of o.ids){if(A.needs(id,A.countOf(st.list)).length+1>A.SIZE-st.list.length)fail('자리 모자란 진화 제시 '+id);}
    A.take(st,o.ids[Math.floor(Math.random()*o.ids.length)]);}
  if(st.list.length!==A.SIZE)fail('30장 아님 '+st.list.length);const c=A.countOf(st.list);
  for(const id in c){if(c[id]>P.maxCopies(id))fail('장수 초과 '+id);const C=P.CARDS[id];if(C.from&&!c[C.from])fail('진화 전 없음 '+id);if(C.token)fail('토큰 '+id);}}
const pct=k=>rc[k]/n*100;
if(Math.abs(pct('C')-A.ODDS.C)>4||Math.abs(pct('E')-A.ODDS.E)>2)fail('등급 확률 어긋남 '+JSON.stringify(Object.keys(rc).map(k=>k+pct(k).toFixed(1))));
if(gu/1500<3)fail('확정 칸이 너무 적음 '+gu/1500);
let w=0;for(let i=0;i<40;i++){const g1=P.GYMS[i%P.GYMS.length],g2=P.GYMS[(i*5+2)%P.GYMS.length];const a=A.aiDraft(g1.concept),b=A.aiDraft(g2.concept);
  if(a.length!==30||b.length!==30)fail('AI 덱 30장 아님');const r=P.simGame(a,b,{smartA:2,smartB:A.AI_SMART(i%7)});if(r.winner==='A')w++;}
console.log(`등급(확정 칸 빼고) ${Object.keys(rc).map(k=>k+' '+pct(k).toFixed(1)+'%').join(' · ')} · 확정 칸/판 ${(gu/1500).toFixed(2)} · AI끼리 40판 A승 ${w}`);
if(bad){console.log('✗ arena 실패 '+bad);process.exit(1);}console.log('✅ arena ok');
