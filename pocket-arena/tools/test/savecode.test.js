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
  await p1.click('.sndsheet [data-k="x"]');
  const [dl]=await Promise.all([p1.waitForEvent('download'),p1.click('.savecode [data-file]')]);const fpath=await dl.path();
  ok(/^pocket-arena-save-\d{8}\.json$/.test(dl.suggestedFilename()),'📁 파일로 받기: '+dl.suggestedFilename());
  await p1.click('.savecode summary');await p1.waitForFunction(()=>/^PA2:/.test(document.querySelector('.savecode textarea').value));
  const short=await p1.inputValue('.savecode textarea');ok(short.length<code.length,`줄인 코드 PA2 (${short.length}자, 원래 ${code.length}자)`);
  const p2s=[];const fresh=async()=>{const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
    await p.goto(URL);await p.waitForFunction(()=>window.__arena,null,{timeout:15000});await p.waitForTimeout(400);
    await p.evaluate(()=>{document.querySelectorAll('#layer>*').forEach(e=>e.remove());window.__arena.saveImport();});return p;};
  const got=p=>p.evaluate(()=>{const S=window.__arena.SAVE;let st=null;try{st=JSON.parse(localStorage.getItem('pocket-arena-v2'));}catch(e){}
    return{ok:S.coins===12345&&S.nick==='한글이름 ✨'&&S.collection.pikachu===7&&st&&st.coins===12345,toast:document.querySelector('#layer').textContent};});
  // 2) 새 기기: 파일 열기
  let p2=await fresh();await p2.setInputFiles('.savecode input[type=file]',fpath);await p2.waitForTimeout(400);let r=await got(p2);
  ok(r.ok&&/가져왔어요/.test(r.toast),'📁 파일 열기로 진행이 그대로 넘어옴 (이 기기에 저장까지)');
  // 3) 틀린 코드 / 줄인 코드(줄바꿈 섞임) / 옛 코드
  p2=await fresh();await p2.click('.savecode summary');await p2.fill('.savecode textarea','엉터리');await p2.click('.savecode [data-go]');await p2.waitForTimeout(200);
  ok(/맞는 저장이 아니에요/.test(await p2.textContent('.savecode .savemsg')),'틀린 코드는 거절');
  await p2.fill('.savecode textarea',' \n'+short.slice(0,40)+'\n'+short.slice(40)+' ');await p2.click('.savecode [data-go]');await p2.waitForTimeout(400);
  r=await got(p2);ok(r.ok,'줄인 코드(PA2)로 그대로 넘어옴');
  p2=await fresh();await p2.click('.savecode summary');await p2.fill('.savecode textarea',code);await p2.click('.savecode [data-go]');await p2.waitForTimeout(400);
  r=await got(p2);ok(r.ok,'옛 코드(PA1)도 읽음');
  ok(!errs.length,'페이지 오류 없음'+(errs.length?': '+errs[0]:''));
  await b.close();srv.close();if(fail){console.log(`❌ 저장 옮기기 시험 실패 ${fail}`);process.exit(1);}console.log('✅ 저장 옮기기 시험 통과');})();
