// 전투 속도(B5): 같은 씨앗 전장 판을 1×와 4×로 3라운드 돌려 모든 플레이어 상태가 같은지 (속도는 연출 시간만 바꿈)
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','..');const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.gif':'image/gif','.mp3':'audio/mpeg'};
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
let pw;try{pw=require('playwright');}catch(e){pw=require('/opt/node22/lib/node_modules/playwright');}
async function run(URL,speed){const b=await pw.chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL);await p.waitForFunction(()=>window.__arena,null,{timeout:10000});await p.waitForTimeout(500);
  const A=s=>p.evaluate(s=>{const e=document.querySelector(s);if(e){e.click();return true;}return false;},s);
  await p.evaluate(sp=>{document.querySelectorAll('#layer>*').forEach(e=>e.remove());const S=window.__arena.SAVE;S.speed=sp;if(S.bg)S.bg.game=null;
    const B=window.BG,o=B.newGame;B.newGame=x=>o(Object.assign({},x||{},{seed:777}));window.__arena.bgHome();},speed);await p.waitForTimeout(300);
  await A('#bgNew');await p.waitForTimeout(200);await A('#bgYes');await p.waitForTimeout(200);await A('#chGo');await p.waitForTimeout(200);await A('.bgtr');await p.waitForTimeout(300);
  for(let rd=0;rd<3;rd++){await A('#bgGo');await p.waitForFunction(()=>{const r=document.querySelector('#bgFres');return r&&!r.hidden;},null,{timeout:60000});await A('#bgNext');await p.waitForTimeout(200);}
  const st=await p.evaluate(()=>window.__arena.BG.G.players.map(P=>[P.hp,P.armor,P.tier,P.dead?1:0,P.gold,P.board.map(m=>m.id+':'+m.a+'/'+m.h).join(',')]));
  /* C1: 기록 시트의 효과 줄 수 = 실제 발동 수 (보드 쌍 300개) */
  const fxc=await p.evaluate(()=>{const B=window.BG,ids=B.CARDS.filter(c=>!c.token).map(c=>c.id);let ev=0,ln=0,bad=0;
    for(let i=0;i<300;i++){const side=k=>({board:Array.from({length:1+(i*7+k)%7},(_,j)=>B.mk(ids[(i*31+j*17+k*5)%ids.length])),tier:1+i%6,P:{tr:['surge','koga','erika','brock'][i%4],poisonNext:i%5===0?1:0}});
      const r=B.fight(side(1),side(2),{seed:i+1,rec:true});const n=r.steps.reduce((t,s)=>t+(s.fx||[]).length,0);const L=window.__arena.bgFightLines(r.steps,i%2===1).filter(x=>/^ +✦ /.test(x)).length;ev+=n;ln+=L;if(n!==L)bad++;}
    return{ev,ln,bad};});
  await b.close();return {st,errs,fxc};}
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
  const a=await run(URL,1),c=await run(URL,4);srv.close();
  const same=JSON.stringify(a.st)===JSON.stringify(c.st),errs=[...a.errs,...c.errs];
  console.log(same?'  ✓ 1×와 4× 결과 같음':'  ✗ 1×와 4× 결과 다름');if(errs.length)console.log('  ✗ 오류',errs);
  const f=a.fxc;console.log(f.bad?`  ✗ 기록 줄 ${f.ln} ≠ 발동 ${f.ev}`:`  ✓ 기록 줄 수 = 발동 수 (${f.ev})`);
  if(!same||errs.length||f.bad||!f.ev)process.exit(1);console.log('전투 속도 테스트 통과');})();
