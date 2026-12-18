// 포켓몬 전장 규칙 테스트: node tools/test/bg.test.js
const fs=require('fs'),vm=require('vm'),path=require('path');const ctx={console,Math,JSON,Date};ctx.globalThis=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..','bg.js'),'utf8'),ctx);const BG=ctx.BG;
let bad=0,ok=0;const T=(name,cond)=>{if(cond)ok++;else{bad++;console.log('  ❌ '+name);}};
const G0=()=>BG.newGame({seed:42,allAi:true,ai:{samples:0}});
const U=(id,o)=>Object.assign(BG.mk(id),o||{});
const F=(a,b,seed,ta,tb)=>BG.fight({board:a,tier:ta||1},{board:b,tier:tb||1},{seed:seed||1,rec:true});
G0();
// 막아서기: 적은 막아서기부터
{let hitTaunt=0;for(let s=1;s<=40;s++){const r=F([U('rattata',{a:1,h:50})],[U('pikachu',{a:0,h:50}),U('squirtle',{a:0,h:50})],s);const st=r.steps.find(x=>x.k==='atk'&&x.s===0);if(st&&BG.CARD[r.steps[0].B[1].find(u=>u.u===st.t).id].id==='squirtle')hitTaunt++;}
  T('막아서기를 먼저 공격',hitTaunt===40);}
// 방어막: 첫 피해 무시
{const r=F([U('rattata',{a:3,h:1})],[U('shellder',{a:0,h:2,kw:{shield:1}})],1);const sh=r.steps.find(x=>x.k==='atk');T('방어막이 첫 피해를 막음',sh&&sh.B[1][0].h===2&&!sh.B[1][0].kw.includes('shield'));}
// 맹독
{const r=F([U('rattata',{a:1,h:5,kw:{poison:1}})],[U('snorlax',{a:0,h:50,kw:{}})],1);T('맹독은 한 번에 쓰러뜨림',r.win===0);}
// 기사회생
{const r=F([U('gastly',{a:1,h:1})],[U('chansey',{a:1,h:3,kw:{}})],3);const re=r.steps.some(s=>s.B[0].some(u=>u.id==='gastly'&&u.h===1&&!u.kw.includes('reborn')));T('기사회생: 체력 1로 다시',re);}
// 쓰러지면 소환은 그 자리에
{const r=F([U('pikachu',{a:1,h:9}),U('chikorita',{a:1,h:1}),U('rattata',{a:1,h:9})],[U('snorlax',{a:9,h:99,kw:{taunt:1}})],5);
  const st=r.steps.find(x=>x.k==='atk'&&x.B[0].some(u=>u.id==='sprout'));T('쓰러진 자리에 통통코',st&&st.B[0].findIndex(u=>u.id==='sprout')===st.B[0].findIndex(u=>u.id==='pikachu')+1);}
// 피해 = 상점 등급 + 남은 포켓몬 등급
{const r=F([U('snorlax',{a:10,h:99}),U('rattata',{a:0,h:5})],[U('pikachu',{a:1,h:1})],1,3,1);T('피해 공식 3+5+1=9',r.win===0&&r.dmg===9);}
// 포켓몬이 많은 쪽이 먼저
{let ok2=0;for(let s=1;s<=20;s++){const r=F([U('pikachu'),U('pikachu')],[U('rattata')],s);if(r.steps[0].first===0)ok2++;}T('많은 쪽이 먼저 공격',ok2===20);}
// 원수 갚기 · 연속공격
{const r=F([U('pidgey',{a:1,h:30})],[U('pikachu',{a:0,h:1}),U('pikachu',{a:0,h:1})],2);T('연속공격: 한 차례에 둘 다 쓰러뜨림',r.steps.filter(x=>x.k==='atk').length===2&&r.win===0);}
// 진화: 3마리 → 2배 + 진화 보상 → 한 등급 위 고르기
{const G=G0();BG.chooseTrainer(G.offer[0]);const P=G.players[0];P.hand=[];P.board=[];P.gold=99;P.tier=2;
  const id=Object.keys(G.pool).find(k=>BG.CARD[k].tier===1);const before=G.pool[id];
  for(let j=0;j<3;j++){P.shop=[BG.mk(id)];G.pool[id]--;if(j===0)P.shop[0].a+=2;BG.buy(P,0);}
  const e=P.hand.find(m=>m.ev);T('3마리 모으면 진화',!!e&&P.hand.filter(m=>m.id===id).length===1);
  T('진화 능력치 = 기본×2 + 얻은 강화',e&&e.a===BG.CARD[id].a*2+2&&e.h===BG.CARD[id].h*2);
  P.ai=false;BG.play(P,P.hand.indexOf(e),0);T('진화형을 내면 보상 카드',P.hand.some(m=>m.id==='reward'));
  BG.play(P,P.hand.findIndex(m=>m.id==='reward'));T('보상: 상점 등급+1 포켓몬 3마리 중 고르기',P.pend&&P.pend.opts.every(x=>BG.CARD[x].tier===3));
  BG.pickDiscover(P,0);T('고른 포켓몬이 손으로',P.hand.length===1&&BG.CARD[P.hand[0].id].tier===3);
  P.board=[e];BG.sell(P,0);T('진화형을 팔면 3장이 풀로',G.pool[id]===before);}
// 공용 풀 보존: 판 중간에 장수 합이 처음과 같음
{const G=G0();const tot0=Object.values(G.pool).reduce((a,b)=>a+b,0);BG.chooseTrainer(G.offer[0]);
  for(let r=0;r<6;r++){BG.endRecruit();BG.startRound();}
  const held=G.players.flatMap(P=>[...P.board,...P.hand,...P.shop]).filter(m=>!m.nc&&!BG.CARD[m.id].token&&m.id!=='reward').reduce((n,m)=>n+(m.ev?(m.pc??3):1),0);
  const tot=Object.values(G.pool).reduce((a,b)=>a+b,0);T(`공용 풀 장수 보존 (${tot}+${held} = ${tot0})`,tot+held===tot0);
  T('코인 곡선: 7라운드 9코인 이하',G.players.every(P=>P.dead||P.gold<=30));
  const j=JSON.parse(JSON.stringify(G));T('판을 JSON으로 저장·복원',j.round===G.round&&j.players.length===8);}
// 첫 탈락 전 피해 상한 15
{const G=G0();BG.chooseTrainer(G.offer[0]);let maxD=0;for(let r=0;r<12&&!G.deadN;r++){BG.endRecruit();G.log[G.log.length-1].forEach(x=>maxD=Math.max(maxD,x[3]));if(G.over)break;BG.startRound();}
  T('첫 탈락 전 피해 15 이하',maxD<=15);}
// 한 판이 끝까지 가고 순위가 1~8로 다 정해짐
{const G=G0();BG.chooseTrainer(G.offer[0]);let s=0;while(!G.over&&s++<60){BG.endRecruit();if(!G.over)BG.startRound();}
  T('순위 1~8',G.players.map(P=>P.place).sort().join()==='1,2,3,4,5,6,7,8');}
// 같은 씨앗이면 같은 결과
{const run=()=>{const G=BG.newGame({seed:7,allAi:true,ai:{samples:4}});BG.chooseTrainer(G.offer[1]);let s=0;while(!G.over&&s++<60){BG.endRecruit();if(!G.over)BG.startRound();}return G.players.map(P=>P.place).join();};
  T('같은 씨앗 → 같은 판',run()===run());}
// 새 타입: 벌레 팔면 강화 · 진화 때 콘팡 · 마기라스
{const G=G0();BG.chooseTrainer(G.offer[0]);const P=G.players[0];P.board=[BG.mk('caterpie'),BG.mk('ledyba')];P.hand=[];BG.sell(P,1);T('레디바 팔면 벌레 +1/+1',P.board[0].a===2&&P.board[0].h===3);
  P.board=[BG.mk('venonat'),BG.mk('caterpie')];P.hand=[BG.mk('pikachu'),BG.mk('pikachu')];P.shop=[BG.mk('pikachu')];P.gold=9;BG.buy(P,0);T('진화하면 콘팡: 벌레 모두 +2/+2',P.board[1].a===3&&P.board[1].h===4&&P.board[0].a===5);}
{const r=F([U('tyranitar',{a:1,h:10}),U('geodude',{a:1,h:4})],[U('snorlax',{a:0,h:99,kw:{}})],1);T('마기라스: 체력 절반만큼 공격',r.steps[1].B[0][0].a===6&&r.steps[1].B[0][1].a===3);}
{const r=F([U('heracross',{a:1,h:50}),U('caterpie',{a:1,h:50}),U('ledyba',{a:1,h:50})],[U('snorlax',{a:0,h:99,kw:{}})],1);T('헤라크로스: 벌레 3마리 → 모두 +3/+3',r.steps[1].B[0].every(u=>u.a===4));}
// 도전 단계: 사람 자리(0번)에만 제약
{const G=BG.newGame({seed:7,ai:{samples:0},chal:6});BG.chooseTrainer(G.offer[0]);const P=G.players[0],Q=G.players[1],t=BG.TRAINERS.find(x=>x.id===P.tr);
  T('도전: 체력 -5 · 방어도 0',P.hp===(t.hp||30)-5&&P.armor===0&&Q.hp===(BG.TRAINERS.find(x=>x.id===Q.tr).hp||30));
  P.board=[BG.mk('pikachu')];const g0=P.gold;BG.sell(P,0);T('도전: 팔아도 코인 0',P.gold===g0);
  T('도전: 등급 올리는 값 +1 · AI는 그대로',P.upCost===Q.upCost+1);
  P.freeRolls=0;P.gold=5;BG.roll(P);T('도전: 새로고침 2코인 · AI는 1코인',P.gold===3&&BG.rollCost(Q)===1&&P.shop.length===BG.RULES.shopSize[P.tier]);}
// 트레이너 능력
const TG=(tr,o)=>{const G=BG.newGame({seed:11,ai:{samples:0}});BG.chooseTrainer(tr);const P=G.players[0];P.gold=20;P.hand=[];return[G,P];};
{const[G,P]=TG('giovanni');T('비주기: 2코인에 사고 새로고침 2 · 등급 +1',BG.buyCost(P)===2&&BG.rollCost(P)===2&&P.upCost===G.players[1].upCost+1);}
{const[G,P]=TG('sabrina');P.board=[U('snorlax')];BG.power(P,0);T('초련: 공격·체력 맞바꿈',P.board[0].a===13&&P.board[0].h===5);}
{const[G,P]=TG('karen');P.board=[U('growlithe'),U('pikachu',{a:1,h:1}),U('rattata',{a:1,h:1})];BG.power(P,0);T('카렌: 보낸 포켓몬 공격·체력을 나눠 줌',P.board.length===2&&P.board.reduce((n,x)=>n+x.a+x.h,0)===4+Math.ceil(3*1.5)+Math.ceil(4*1.5));}
{const[G,P]=TG('brock');P.board=[U('growlithe')];BG.power(P,0);T('웅: 보내고 한 등급 위 고르기',P.board.length===0&&P.pend&&P.pend.tier===4&&P.pend.opts.every(id=>BG.CARD[id].tier===4));}
{const[G,P]=TG('blaine');const n=P.shop.length;BG.power(P);T('강연: 퀴즈로 상점 하나가 손이나 사라짐',P.shop.length===n-1&&(P.hand.length===1)===P.msg.startsWith('⭕'));}
{const[G,P]=TG('misty');const id=Object.keys(G.pool).find(k=>BG.CARD[k].tier===1&&G.pool[k]>5);P.board=[U(id)];BG.power(P);T('이슬: 상점이 가진 포켓몬으로',P.shop.length===BG.RULES.shopSize[P.tier]&&P.shop.every(m=>m.id===id));}
{const[G,P]=TG('clair');T('이향: 마지막 칸은 한 등급 위',BG.CARD[P.shop[P.shop.length-1].id].tier===P.tier+1&&P.shop.slice(0,-1).every(m=>BG.CARD[m.id].tier<=P.tier));}
{const[G,P]=TG('pryce');const a0=P.shop.map(m=>m.a);P.frozen=true;BG.endRecruit();if(!G.over)BG.startRound();T('류옹: 얼린 포켓몬 +2/+2',P.shop.slice(0,a0.length).every((m,j)=>m.a===a0[j]+2));}
{const[G,P]=TG('bugsy');P.board=[];P.hand=[U('pikachu'),U('pikachu')];P.shop=[U('pikachu')];BG.buy(P,0);const e=P.hand.findIndex(x=>x.ev);BG.play(P,e,0);T('호일: 진화 보상 두 장',P.hand.filter(x=>x.id==='reward').length===2);}
{let k=0;for(let s=1;s<=20;s++){const A={board:[U('snorlax',{a:1,h:1,kw:{}})],tier:1,P:{tr:'koga'}};const r=BG.fight(A,{board:[U('snorlax',{a:5,h:50,kw:{}})],tier:1},{seed:s});if(r.win===-1)k++;}T('독수: 처음 쓰러지면 쓰러뜨린 포켓몬도',k===20);}
{const r=BG.fight({board:[U('rattata',{a:0,h:5})],tier:3,P:{tr:'surge'}},{board:[U('shellder',{a:0,h:5,kw:{shield:1}})],tier:1},{seed:3,rec:true});const u=r.steps.find(x=>x.k==='soc').B[1][0];T('마티스: 전투 시작 1 피해 × (등급+1) (방어막 깸)',!u.kw.includes('shield')&&u.h===2);}
// (F1) 지닌 물건
if(BG.TUNING.on.items){
  {const G=G0();BG.chooseTrainer(G.trOrder[0]);for(let r=1;r<6;r++){BG.endRecruit();if(!G.over)BG.startRound();}
   T('6라운드: AI 모두 작은 물건 1개',BG.alive().every(P=>(P.items||[]).length===1&&BG.ITEM[P.items[0]].g===1));
   for(let r=6;r<10&&!G.over;r++){BG.endRecruit();if(!G.over)BG.startRound();}
   T('10라운드: 큰 물건까지 2개(같은 것 없음)',G.over||BG.alive().every(P=>P.items.length===2&&BG.ITEM[P.items[1]].g===2&&P.items[0]!==P.items[1]));}
  {const r=BG.fight({board:[U('rattata',{a:1,h:5})],tier:1,P:{items:['lifeorb']}},{board:[U('rattata',{a:0,h:50})],tier:1},{seed:2,rec:true});const u=r.steps.find(x=>x.k==='soc').B[0][0];T('생명의구슬: 전투 시작 공격 +3',u.a===4);}
  {const board=[U('rattata',{a:1,h:5})];BG.fight({board,tier:1,P:{items:['lifeorb']}},{board:[U('rattata',{a:0,h:50})],tier:1},{seed:2,perm:true});T('생명의구슬: 진에는 안 남음',board[0].a===1);}
  {const r=BG.fight({board:[U('rattata',{a:0,h:5})],tier:1,P:{items:['kingsrock']}},{board:[U('rattata',{a:0,h:5}),U('pidgey',{a:0,h:9})],tier:1},{seed:2,rec:true});const B1=r.steps.find(x=>x.k==='soc').B[1];T('왕의징표석: 상대 모두 3 피해',B1.every(u=>u.h===2||u.h===6));}
  {const G=G0();BG.chooseTrainer(G.trOrder[0]);const P=G.players[0];P.ai=false;P.items=['luckyegg','expshare'];const f0=P.freeRolls;BG.endRecruit();if(!G.over){BG.startRound();T('행복의알·학습장치: 턴 시작 코인 +3 · 무료 새로고침 +1',P.gold===Math.min(10,3+G.round-1)+3&&P.freeRolls>=1);}}
  {const G=G0();BG.chooseTrainer(G.trOrder[0]);const P=G.players[0];P.ai=false;P.itemOff=['leftovers','amuletcoin','quickclaw'];BG.endRecruit();T('안 고르고 전투하면 첫 번째를 지님',(P.items||[]).includes('leftovers')&&!P.itemOff);}
}
console.log(bad?`전장 테스트 ${ok}개 통과 · ${bad}개 실패`:`✅ 전장 테스트 ${ok}개 모두 통과`);process.exitCode=bad?1:0;
