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
  /* C3: 자동 100판 — 표시한 다음 상대 후보에 실제 상대가 있는지, 피해 띠 = 실제 피해 */
  const c3=speed===1?await p.evaluate(()=>{const A=window.__arena,B=window.BG;let miss=0,n=0,dmiss=0,dn=0;
    for(let g=0;g<100;g++){const G=B.newGame({seed:500+g*17,ai:{samples:1}});B.chooseTrainer(G.offer[0]);let k=0;
      while(!B.G.over&&k++<40){B.startRound();const me=B.G.players[0];if(me.dead)break;B.aiTurn(me);const pred=B.nextOpps(0);const res=B.endRecruit();
        const r=res.find(x=>x.a===0||x.b===0);if(!r)continue;n++;const o=r.a===0?r.b:r.a;if(!pred.includes(o))miss++;
        const flip=r.b===0;const d=A.bgDmgParts(B.G,r);if(d){dn++;if(Math.min(d.sum,r.dmg)!==r.dmg||(!d.cap&&d.sum!==r.dmg))dmiss++;}
        if(B.alive().length<=1)break;}}
    return{n,miss,dn,dmiss};}):null;
  await b.close();return {st,errs,fxc,c3};}
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
  const a=await run(URL,1),c=await run(URL,4);srv.close();
  const same=JSON.stringify(a.st)===JSON.stringify(c.st),errs=[...a.errs,...c.errs];
  console.log(same?'  ✓ 1×와 4× 결과 같음':'  ✗ 1×와 4× 결과 다름');if(errs.length)console.log('  ✗ 오류',errs);
  const f=a.fxc;console.log(f.bad?`  ✗ 기록 줄 ${f.ln} ≠ 발동 ${f.ev}`:`  ✓ 기록 줄 수 = 발동 수 (${f.ev})`);
  const q=a.c3;console.log(q.miss?`  ✗ 다음 상대 틀림 ${q.miss}/${q.n}`:`  ✓ 다음 상대 후보 = 실제 (${q.n}라운드)`);console.log(q.dmiss||!q.dn?`  ✗ 피해 띠 틀림 ${q.dmiss}/${q.dn}`:`  ✓ 피해 띠 = 실제 피해 (${q.dn}번)`);
  if(!same||errs.length||f.bad||!f.ev||q.miss||q.dmiss||!q.dn)process.exit(1);console.log('전투 속도 테스트 통과');})();
