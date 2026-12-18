// (F9) 오늘의 씨앗: 같은 날 같은 씨앗 → 같은 판, 날이 바뀌면 다른 씨앗, 기록은 그날 첫 판만, 시트 줄 44pt
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','..');const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
let pw;try{pw=require('playwright');}catch(e){pw=require('/opt/node22/lib/node_modules/playwright');}
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
  const b=await pw.chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
  const errs=[];let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('  ✗',m);}else console.log('  ✓',m);};p.on('pageerror',e=>errs.push(e.message));
  await p.clock.install({time:new Date('2027-03-01T09:00:00')});
  await p.goto(URL);await p.waitForFunction(()=>window.__arena,null,{timeout:15000});await p.clock.runFor(800);
  const r=await p.evaluate(()=>{const A=window.__arena,UI=A.UI,o={};
    const s1=UI.daySeed('rg'),s2=UI.daySeed('rg'),s3=UI.daySeed('bg');o.same=s1===s2;o.perMode=s1!==s3;o.key=UI.dayKey();
    // 로드: 같은 씨앗 두 번 → 같은 동료·지도
    const sig=()=>{const r=A.RGS().run;return r.starter+'|'+r.day+'|'+Object.values(r.map.nodes).map(n=>n.type).join('');};
    A.rgStartRun('charmander',0,s1,o.key);const a=sig();A.RGS().run=null;A.rgStartRun('charmander',0,s1,o.key);const b2=sig();o.rg=a===b2&&a.includes(o.key);
    document.querySelectorAll('#layer>*').forEach(e=>e.remove());A.RGS().run=null;
    // 포커: 같은 씨앗 → 같은 첫 패
    A.pkNew('red',1,null,77,o.key);const h1=JSON.stringify(A.PKS().run.deck.slice(0,8));const d1=A.PKS().run.day;A.pkNew('red',1,null,77,o.key);const h2=JSON.stringify(A.PKS().run.deck.slice(0,8));o.pk=h1===h2&&d1===o.key;
    // 기록: 그날 첫 판만
    o.rec1=UI.dayRec('rg',o.key,10,'10층');o.rec2=UI.dayRec('rg',o.key,50,'50층');o.kept=A.SAVE.day.rg[o.key].v===10;
    for(let i=1;i<=40;i++)UI.dayRec('bg','2026-01-'+String(i).padStart(2,'0'),i,i+'');o.cap=Object.keys(A.SAVE.day.bg).length===30;
    document.querySelectorAll('#layer>*').forEach(e=>e.remove());A.rgDaySheet();const rows=[...document.querySelectorAll('.uiday .dayrow')];
    o.rows=rows.length;o.h44=rows.every(x=>x.getBoundingClientRect().height>=44);o.today=(document.querySelector('.uiday .dayrow.now')||{}).textContent||'';
    o.btn=!!document.querySelector('#dayGo');o.items=['bg','gd'].map(m=>m==='bg'?A.bgDayItem().t:A.gdDayItem().t);return o;});
  ok(r.same&&r.perMode,'씨앗: 같은 날 같은 값, 모드마다 다름');ok(r.rg,'로드: 같은 씨앗 → 같은 동료·지도, 판에 날짜');ok(r.pk,'포커: 같은 씨앗 → 같은 첫 패, 판에 날짜');
  ok(r.rec1&&!r.rec2&&r.kept,'기록: 그날 첫 판만');ok(r.cap,'기록: 최근 30일만');ok(r.rows>=1&&r.h44&&r.today.includes('10층')&&r.btn,`시트: 오늘 줄·44pt·시작 버튼 (${r.today})`);
  ok(r.items.every(t=>t==='오늘의 씨앗'),'전장·지킴이 메뉴에 📅');
  await p.clock.setSystemTime(new Date('2027-03-02T09:00:00'));const n=await p.evaluate(()=>window.__arena.UI.daySeed('rg'));const o0=await p.evaluate(()=>window.__arena.UI.daySeed('rg','2027-03-01'));
  ok(n!==o0,'날이 바뀌면 다른 씨앗');ok(!errs.length,'페이지 오류 없음 '+errs.join(' | '));
  await b.close();srv.close();if(fail){console.log(`❌ 오늘의 씨앗 시험 ${fail}개 실패`);process.exit(1);}console.log('✅ 오늘의 씨앗 시험 통과');})().catch(e=>{console.error(e);process.exit(1);});
