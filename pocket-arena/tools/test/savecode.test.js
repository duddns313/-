// 저장 내보내기·가져오기: 코드로 옮긴 진행이 그대로인지, 틀린 코드는 거절하는지, 화면 버튼이 44pt인지
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','..');const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
let pw;try{pw=require('playwright');}catch(e){pw=require('/opt/node22/lib/node_modules/playwright');}
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
  const b=await pw.chromium.launch();let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('  ✗',m);}else console.log('  ✓',m);};const errs=[];
  // 1) 원래 기기: 진행을 만들고 코드 받기
  const c1=await b.newContext({viewport:{width:390,height:844}});const p1=await c1.newPage();p1.on('pageerror',e=>errs.push(e.message));
  await p1.goto(URL);await p1.waitForFunction(()=>window.__arena,null,{timeout:15000});await p1.waitForTimeout(500);
  const code=await p1.evaluate(()=>{const A=window.__arena,S=A.SAVE;S.coins=12345;S.nick='한글이름 ✨';S.collection.pikachu=7;A.saveNow();
    document.querySelectorAll('#layer>*').forEach(e=>e.remove());A.soundSheet();return A.saveCode();});
  const ui=await p1.evaluate(()=>{const r=[...document.querySelectorAll('.sndsheet [data-k="x"],.sndsheet [data-k="i"]')];return{n:r.length,h:r.every(x=>x.getBoundingClientRect().height>=44)};});
  ok(ui.n===2&&ui.h,'소리·화면 창에 내보내기·가져오기 버튼 (44pt 이상)');
  await p1.click('.sndsheet [data-k="x"]');const ta=await p1.inputValue('.savecode textarea');ok(ta===code&&code.startsWith('PA1:'),'내보내기 창에 코드가 보임');
  // 2) 새 기기: 빈 저장에서 가져오기
  const c2=await b.newContext({viewport:{width:390,height:844}});const p2=await c2.newPage();p2.on('pageerror',e=>errs.push(e.message));
  await p2.goto(URL);await p2.waitForFunction(()=>window.__arena,null,{timeout:15000});await p2.waitForTimeout(500);
  await p2.evaluate(()=>{document.querySelectorAll('#layer>*').forEach(e=>e.remove());window.__arena.saveImport();});
  await p2.fill('.savecode textarea','엉터리');await p2.click('.savecode [data-go]');
  ok(/맞지 않아요/.test(await p2.textContent('.savecode .savemsg')),'틀린 코드는 거절');
  await p2.fill('.savecode textarea',' \n'+code.slice(0,40)+'\n'+code.slice(40)+' ');await p2.click('.savecode [data-go]');await p2.waitForTimeout(300);
  const r=await p2.evaluate(()=>{const S=window.__arena.SAVE;let st=null;try{st=JSON.parse(localStorage.getItem('pocket-arena-v2'));}catch(e){}
    return{coins:S.coins,nick:S.nick,pk:S.collection.pikachu,stored:st&&st.coins,toast:document.querySelector('#layer').textContent};});
  ok(r.coins===12345&&r.nick==='한글이름 ✨'&&r.pk===7,'가져온 진행이 그대로 (한글·줄바꿈 섞인 붙여넣기 포함)');
  ok(r.stored===12345,'가져온 진행이 이 기기에 저장됨');ok(/가져왔어요/.test(r.toast),'가져오기 완료 알림');
  ok(!errs.length,'페이지 오류 없음'+(errs.length?': '+errs[0]:''));
  await b.close();srv.close();if(fail){console.log(`❌ 저장 옮기기 시험 실패 ${fail}`);process.exit(1);}console.log('✅ 저장 옮기기 시험 통과');})();
