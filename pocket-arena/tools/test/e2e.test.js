// 화면 테스트 (Playwright, 1~2분): 첫 화면·탭 4개가 오류 없이 뜨는지, 그림 묶음이 오는지,
// 그리고 모든 퍼즐(모험·배틀연구소)을 검사기가 찾은 정답대로 실제 화면에서 풀어 "성공"이 나오는지.
const http=require('http'),fs=require('fs'),path=require('path');const L=require('../puzzlelab.js'),PA=L.PA;
const ROOT=path.join(__dirname,'..','..');const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.gif':'image/gif','.mp3':'audio/mpeg'};
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
let pw;try{pw=require('playwright');}catch(e){pw=require('/opt/node22/lib/node_modules/playwright');}
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
  const b=await pw.chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[],bad=[];let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('  ✗',m);}else console.log('  ✓',m);};
  p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url());});
  await p.goto(URL);await p.waitForFunction(()=>window.__arena,null,{timeout:10000});await p.waitForTimeout(800);
  for(const tab of ['battle','packs','cards','decks']){await p.evaluate(t=>{document.querySelectorAll('#layer>*').forEach(e=>e.remove());window.__arena.showHome(t);},tab);await p.waitForTimeout(400);}
  const broken=await p.$$eval('img',xs=>xs.filter(i=>i.complete&&i.naturalWidth===0&&i.getAttribute('src')).length);
  ok(!errs.length,`탭 4개 오류 없음${errs.length?': '+errs[0]:''}`);ok(!broken,`깨진 그림 없음 (${broken})`);
  const stages=[...PA.ADVENTURE.flatMap(c=>c.stages.map((s,i)=>[c.id,i,s]).filter(x=>x[2].kind==='puzzle')),...PA.LAB.stages.map((s,i)=>['lab',i,s])];
  for(const [ch,i,s] of stages){const sol=L.solutionActions(s.spec);if(!sol){ok(false,`${ch}:${s.id} 정답 없음`);continue;}
    const res=await p.evaluate(async([ch,i,steps])=>{const A=window.__arena,PA=A.PA,G=()=>A.G,sl=ms=>new Promise(r=>setTimeout(r,ms));
      document.querySelectorAll('#layer>*').forEach(e=>e.remove());A.startStage(A.chOf(ch),i);await sl(300);
      const T=t=>!t||typeof t==='string'?t:'u:'+G()[t.side].board[t.idx].uid;
      for(const st of steps){if(st.next){document.querySelector('#btnEnd').click();await sl(300);for(let k=0;k<80&&G()&&(G().busy||G().turn!=='me')&&!G().over;k++)await sl(200);await sl(300);continue;}if(st.end){document.querySelector('#btnEnd').click();for(let k=0;k<60&&!(G()&&G().over);k++)await sl(200);break;}
        const a=st.type==='play'?{type:'play',i:st.i,t:T(st.t)}:{type:'attack',uid:G().me.board[st.from].uid,t:T(st.t)};A.act(()=>PA.doAction('me',a));await sl(120);}
      await sl(300);return G()?G().over:null;},[ch,i,sol.steps]);
    ok(res==="win",`${ch}:${s.id} ${s.name} — 정답대로 풀면 성공 (${res})`);await p.waitForTimeout(1800);}
  // 로그라이크: 시작 포켓몬 → 지도 → 전투(카드 쓰기·턴 끝) → 끝까지 오류 없이
  const rg=await p.evaluate(async()=>{const A=window.__arena,RG=window.RG,sl=ms=>new Promise(r=>setTimeout(r,ms));document.querySelectorAll('#layer>*').forEach(e=>e.remove());
    const st=A.RGS();st.run=RG.newRun('bulbasaur',77);st.run.mapId='forest';A.rgMap();await sl(200);const can=document.querySelector('.rgnode.can');if(!can)return 'no-map';can.click();await sl(150);if(!document.querySelector('.rgmapinfo:not([hidden])'))return 'no-info';if(!document.querySelector('.rgmap'))return 'entered-on-1-tap';document.querySelector('.rgnode.can').click();await sl(400);
    for(let t=0;t<25&&RG.C&&!RG.C.over;t++){for(let k=0;k<6;k++){const i=RG.C.hand.findIndex((c,j)=>RG.canPlay(j));if(i<0||RG.C.over)break;document.querySelectorAll('.rghand [data-ci]')[i].click();await sl(50);const f=document.querySelector('.rgfoe.tgt');if(f){f.click();}else{document.querySelectorAll('.rghand [data-ci]')[i].click();}await sl(80);for(let w=0;w<40&&A.rgBusy;w++)await sl(100);}
      if(RG.C.over)break;{const e=document.querySelector('.rgend');e.click();if(e.classList.contains('arm'))e.click();}await sl(700);for(let w=0;w<60&&A.rgBusy;w++)await sl(100);}
    await sl(1500);const h=document.querySelector('#rogue h2');st.run=null;return h?h.textContent:'none';});
  ok(/승리|쓰러졌다/.test(rg),`로그라이크 첫 전투가 끝까지 진행됨 (${rg})`);
  ok(!errs.length,`퍼즐 중 오류 없음${errs.length?': '+errs.slice(-1)[0]:''}`);ok(!bad.length,`없는 파일 요청 없음${bad.length?': '+bad[0]:''}`);
  await b.close();srv.close();console.log(fail?`화면 테스트 실패 ${fail}건`:'화면 테스트 통과');process.exitCode=fail?1:0;})().catch(e=>{console.error(e);process.exit(1);});
