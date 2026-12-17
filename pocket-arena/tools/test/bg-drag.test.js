// 전장 드래그 테스트 (21-bg-drag.js 와 짝 — 드래그를 빼면 이 파일도 run.js에서 뺀다)
// 아이폰 터치로 끌어서: 사기 · 내기(가운데/왼쪽/오른쪽) · 자리 바꾸기 · 팔기 · 엉뚱한 곳(취소) · 짧게 누르기(선택)
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','..');const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.gif':'image/gif','.mp3':'audio/mpeg'};
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
let pw;try{pw=require('playwright');}catch(e){pw=require('/opt/node22/lib/node_modules/playwright');}
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
  const b=await pw.chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:1});const p=await ctx.newPage();
  const errs=[];let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('  ✗',m);}else console.log('  ✓',m);};p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL);await p.waitForFunction(()=>window.__arena,null,{timeout:10000});await p.waitForTimeout(600);
  const cdp=await ctx.newCDPSession(p);const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  const box=s=>p.locator(s).first().boundingBox();
  // 위로 조금 든 다음 목표로 (손가락이 카드보다 46px 아래에 있으므로 목표 y에 46을 더한다)
  const drag=async(from,tx,ty)=>{const r=await box(from);let x=r.x+r.width/2,y=r.y+r.height/2;await touch('touchStart',x,y);
    const mv=async(a,c)=>{await touch('touchMove',a,c);await p.waitForTimeout(16);};for(let k=1;k<=3;k++)await mv(x,y-8*k);y-=24;for(let k=1;k<=12;k++)await mv(x+(tx-x)*k/12,y+(ty+46-y)*k/12);await touch('touchEnd');await p.waitForTimeout(450);};
  const st=()=>p.evaluate(()=>{const P=window.__arena.BG.G.players[0];return{gold:P.gold,shop:P.shop.map(m=>m.id),hand:P.hand.map(m=>m.id),board:P.board.map(m=>m.id),sel:!!document.querySelector('.bgt.sel')};});
  await p.evaluate(()=>{const A=window.__arena,BG=A.BG;document.querySelectorAll('#layer>*').forEach(e=>e.remove());
    A.BGS().game=BG.newGame({seed:4242});BG.chooseTrainer('erika');const P=BG.G.players[0];P.gold=30;
    P.shop=['pikachu','eevee','geodude'].map(id=>BG.mk(id));A.bgRecruit();});await p.waitForTimeout(300);
  let s0=await st();
  for(let k=0;k<3;k++){const h=await box('.bghand .bgrow');await drag('.bgshopcards .bgt',h.x+h.width/2,h.y+h.height/2);}
  let s=await st();ok(s.hand.length===3&&!s.shop.length&&s.gold===s0.gold-9,`상점→손 끌어서 3마리 사기 (${s.hand})`);
  let bb=await box('.bgboard .bgrow');await drag('.bghand .bgt',bb.x+bb.width/2,bb.y+bb.height/2);
  bb=await box('.bgboard .bgrow');await drag('.bghand .bgt',bb.x+5,bb.y+bb.height/2);
  bb=await box('.bgboard .bgrow');await drag('.bghand .bgt',bb.x+bb.width-5,bb.y+bb.height/2);
  s=await st();ok(s.board.join()==='eevee,pikachu,geodude'&&!s.hand.length,`손→진 끌어서 가운데·왼쪽·오른쪽에 내기 (${s.board})`);
  bb=await box('.bgboard .bgrow');await drag('.bgboard .bgt',bb.x+bb.width-5,bb.y+bb.height/2);
  s=await st();ok(s.board.join()==='pikachu,geodude,eevee',`진 안에서 끌어서 자리 바꾸기 (${s.board})`);
  const g0=s.gold,sb=await box('.bgshop');await drag('.bgboard .bgt',sb.x+sb.width/2,sb.y+sb.height/2);
  s=await st();ok(s.board.join()==='geodude,eevee'&&s.gold===g0+1,`진→상점 끌어서 팔기 (+${s.gold-g0})`);
  await drag('.bgboard .bgt',30,-20);s=await st();ok(s.board.join()==='geodude,eevee'&&!s.sel,'엉뚱한 곳에 놓으면 그대로');
  await p.locator('.bgboard .bgt').first().tap();await p.waitForTimeout(250);s=await st();ok(s.sel,'짧게 누르면 예전처럼 선택');
  /* C2: 누르기 — 상점 누르면 사기, 손 누르면 놓을 자리(＋) 보이기 */
  await p.evaluate(()=>{const A=window.__arena,BG=A.BG,P=BG.G.players[0];P.gold=10;P.shop=['pikachu','eevee'].map(id=>BG.mk(id));A.bgRecruit();});await p.waitForTimeout(200);
  const g1=(await st()).gold,h1=(await st()).hand.length;await p.locator('.bgshopcards .bgt').first().tap();await p.waitForTimeout(350);
  s=await st();ok(s.hand.length===h1+1&&s.gold===g1-3,'상점 누르면 바로 사기');
  await p.locator('.bghand .bgt').first().tap();await p.waitForTimeout(300);
  ok(await p.evaluate(()=>document.querySelectorAll('.bgboard [data-slot]').length>0),'손 누르면 놓을 자리(＋) 보임');
  await p.locator('.bgboard [data-slot]').first().tap();await p.waitForTimeout(350);s=await st();ok(s.board.length===3&&s.hand.length===h1,'＋ 누르면 내기');
  /* C2: 상점 6칸 · 진 7칸 · 손 10장 · 버튼 줄이 스크롤 없이 */
  const fit=await p.evaluate(()=>{const A=window.__arena,BG=A.BG,P=BG.G.players[0],ids=BG.CARDS.filter(c=>!c.token).map(c=>c.id);P.tier=5;
    P.board=ids.slice(10,17).map(id=>BG.mk(id));P.hand=ids.slice(20,30).map(id=>BG.mk(id));P.shop=ids.slice(40,46).map(id=>BG.mk(id));A.bgRecruit();
    const r=document.querySelector('#rogue'),go=document.querySelector('#bgGo').getBoundingClientRect();return{over:r.scrollHeight-r.clientHeight,bottom:go.bottom,h:innerHeight};});
  ok(fit.over<=0&&fit.bottom<=fit.h,`꽉 찬 상점도 스크롤 없이 들어감 (넘침 ${fit.over}px)`);
  ok(!errs.length,`오류 없음${errs.length?': '+errs[0]:''}`);
  await b.close();srv.close();console.log(fail?`드래그 테스트 실패 ${fail}건`:'드래그 테스트 통과');process.exitCode=fail?1:0;})().catch(e=>{console.error(e);process.exit(1);});
