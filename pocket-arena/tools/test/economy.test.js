// (D2·D3) 일일 미션 7일 시험 · 로드 판 끝 코인 50판 = 공식 · 해금되는 판에서 막대 가득
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','..');const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
let pw;try{pw=require('playwright');}catch(e){pw=require('/opt/node22/lib/node_modules/playwright');}
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
  const b=await pw.chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();
  const errs=[];let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('  ✗',m);}else console.log('  ✓',m);};p.on('pageerror',e=>errs.push(e.message));
  await p.clock.install({time:new Date('2027-03-01T09:00:00')});
  await p.goto(URL);await p.waitForFunction(()=>window.__arena,null,{timeout:15000});await p.clock.runFor(800);
  // ---- D2: 7일 — 하루 한 번 바뀌고, 같은 날엔 그대로, 보상은 한 번만
  const days=[];
  for(let d=0;d<7;d++){await p.clock.setSystemTime(new Date(2027,2,1+d,9,0,0));
    const r=await p.evaluate(()=>{const A=window.__arena,S=A.SAVE;A.ensureDaily();const k1=S.daily.list.map(m=>m.k).join(','),date=S.daily.date;A.ensureDaily();const k2=S.daily.list.map(m=>m.k).join(',');
      const m=S.daily.list[0],def=A.MISSIONS[m.k];m.prog=def.goal;const c0=S.coins,t0=S.tickets;const a=A.claimMission(0),b=A.claimMission(0);
      return {date,k1,k2,a:!!a,b:!!b,dc:S.coins-c0,dt:S.tickets-t0,rc:def.reward.coins||0,rt:def.reward.tickets||0};});
    days.push(r);ok(r.k1===r.k2&&r.a&&!r.b&&r.dc===r.rc&&r.dt===r.rt,`${d+1}일째 ${r.date}: 같은 날 그대로, 보상 한 번 (${r.k1})`);}
  ok(new Set(days.map(x=>x.date)).size===7,'7일 모두 날짜가 바뀜');
  // 섞기(B): 새 모드 미션도 뽑힘, 하루 3개 그대로
  const mix=await p.evaluate(()=>{const A=window.__arena,S=A.SAVE,seen={};let n3=true;for(let i=0;i<300;i++){delete S.daily;A.ensureDaily();if(S.daily.list.length!==3)n3=false;S.daily.list.forEach(m=>{const c=A.MISSIONS[m.k].c;seen[c]=(seen[c]||0)+1;});}return {seen,n3};});
  ok(mix.n3&&mix.seen.pk>0&&mix.seen.gd>0&&mix.seen.ar>0,'섞기: 하루 3개, 포커·지킴이·드래프트 미션도 나옴 '+JSON.stringify(mix.seen));
  const ev=await p.evaluate(()=>{const A=window.__arena,S=A.SAVE;S.daily.list=[{k:'pkround',prog:0,claimed:false},{k:'gdkill',prog:0,claimed:false},{k:'ar5',prog:0,claimed:false}];
    A.missionEvent('pkround',2);A.missionEvent('pkround',2);A.missionEvent('gdkill',4);A.missionEvent('ar5',1);return S.daily.list.map(m=>m.prog);});
  ok(JSON.stringify(ev)==='[3,4,1]','판 끝 진행 세기 (목표에서 멈춤) '+JSON.stringify(ev));
  // ---- D3: 로드 50판 지급 총액 = 공식 (층 × 3)
  const pay=await p.evaluate(()=>{const A=window.__arena,S=A.SAVE,R=A.RGS();let want=0,got=0,bad=0;const sts=RG.STARTERS.map(s=>s.id);
    for(let i=0;i<50;i++){const run=RG.newRun(sts[i%sts.length],1000+i,0);run.act=1+i%3;run.floor=1+(i*7)%16;R.run=run;const fl=(run.act-1)*16+run.floor,c0=S.coins;
      A.rgEnd(i%7===0,true);const d=S.coins-c0;want+=3*fl;got+=d;if(d!==3*fl)bad++;A.rgEnd(false,true);if(S.coins-c0!==d)bad++;}return {want,got,bad};});
  ok(pay.bad===0&&pay.got===pay.want,`로드 50판 지급 총액 ${pay.got} = 공식 ${pay.want} (한 판에 한 번)`);
  // ---- D3: 해금되는 판에서 막대 가득
  const bar=await p.evaluate(()=>{const A=window.__arena,UI=A.UI;const pre=A.bgNextUnl({games:0,top4:0,first:0});const k=pre.k,m=pre.m;
    const pre2=A.bgNextUnl(Object.assign({games:0,top4:0},{[k]:m-1}));const htmlB=UI.unlBar({name:pre2.name,n:m,m:pre2.m,from:Math.round(pre2.n/pre2.m*100)});
    const S=A.PKS();const u=PK.UNLOCKS.find(x=>!S.unl.includes(x.id))||PK.UNLOCKS[0];S.fresh=[u.id];const pu=A.pkNextUnl();const htmlP=UI.unlBar(pu);S.fresh=[];
    const mid=UI.unlBar({name:'x',n:1,m:4});return {b:/uiunl done/.test(htmlB)&&/data-to="100"/.test(htmlB),p:pu.n===pu.m&&/uiunl done/.test(htmlP),mid:/data-to="25"/.test(mid)&&!/done/.test(mid)};});
  ok(bar.b,'전장: 해금되는 판에서 막대 가득');ok(bar.p,'포커: 이번 판에 열리면 막대 가득');ok(bar.mid,'덜 찬 막대 1/4 = 25%');
  ok(!errs.length,'페이지 오류 없음 '+errs.join(' / '));
  await b.close();srv.close();console.log(fail?`❌ 경제 시험 ${fail}개 실패`:'✅ 경제 시험 통과');process.exit(fail?1:0);})();
