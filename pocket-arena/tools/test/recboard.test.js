// (D1) 기록판 시험: 저장 샘플 3종(빈 저장·몇 판·많이)에서 기록판 칸 = 저장 내용, 판 끝 기록 더하기, 결과 시트 차례 연출(누르면 끝 상태)
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','..');const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
let pw;try{pw=require('playwright');}catch(e){pw=require('/opt/node22/lib/node_modules/playwright');}
// 샘플: 기대 칸은 저장에서 직접 계산 (행:열 → 'w' 깸 / 't' 해 봄)
const SAMPLES=[
  {name:'빈 저장',rogue:{run:null,stats:{runs:0,clears:0,best:0},history:[]},bg:{hist:[]},pk:{stats:{runs:1,wins:0,bestAnte:0,bestScore:0},hist:[],stk:{}},gd:{hist:[],stats:{runs:0,wins:0,best:0}},
   want:{rg:{},bg:{},pk:{},gd:{}}},
  {name:'몇 판',rogue:{run:null,stats:{runs:2,clears:1,best:900},history:[{s:'charmander',asc:0,win:true,score:900},{s:'squirtle',asc:0,win:false,score:200}],ascMax:{charmander:1}},
   bg:{hist:[{place:3,tr:'brock',round:9},{place:1,tr:'misty',round:12}]},pk:{stats:{runs:1,wins:0,bestAnte:0,bestScore:0},hist:[{bag:'red',stake:1,won:false,ante:3}],stk:{}},gd:{hist:[{squad:"@",act:2,win:0,battles:5}],stats:{runs:1,wins:0,best:5}},
   want:{rg:{'charmander:0':'w','squirtle:0':'t'},bg:{'brock:0':'t','misty:0':'w'},pk:{'red:1':'t'},gd:{'@:1':'w','@:2':'t'}}},
  {name:'많이',rogue:{run:null,stats:{runs:3,clears:2,best:1500},history:[{s:'gastly',asc:2,win:true,score:1500},{s:'gastly',asc:3,win:false,score:300},{s:'ditto',asc:0,win:false,score:100}],ascMax:{gastly:3,charmander:1}},
   bg:{chalMax:2,firstWin:{'surge:1':1},hist:[{place:2,tr:'brock',ch:2,round:14},{place:5,tr:'brock',round:8}]},pk:{stats:{runs:1,wins:0,bestAnte:0,bestScore:0},hist:[{bag:'blue',stake:2,won:true,ante:8},{bag:'blue',stake:3,won:false,ante:5},{bag:'red',stake:1,won:true,ante:8,ch:'c1'}],stk:{blue:2}},
   gd:{hist:[{squad:'@',act:3,win:1,battles:12},{squad:'#',act:1,win:0,battles:2}],stats:{runs:2,wins:1,best:12}},
   want:{rg:{'gastly:0':'w','gastly:1':'w','gastly:2':'w','gastly:3':'t','ditto:0':'t','charmander:0':'w'},bg:{'brock:2':'t','surge:1':'w'},pk:{'blue:1':'w','blue:2':'w','blue:3':'t'},gd:{'@:1':'w','@:2':'w','@:3':'w','#:1':'t'}}},
];
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
  const b=await pw.chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},hasTouch:true})).newPage();
  const errs=[];let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('  ✗',m);}else console.log('  ✓',m);};p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL);await p.waitForFunction(()=>window.__arena,null,{timeout:10000});await p.waitForTimeout(500);
  const sq=await p.evaluate(()=>GD.SQUADS.map(s=>s.id));const RP=o=>JSON.parse(JSON.stringify(o).replace(/"@/g,'"'+sq[0]).replace(/"#/g,'"'+sq[1]));
  for(const S0 of SAMPLES){const S=RP(S0);
    for(const [m,fn,key] of [['rg','rgRecBoard','rogue'],['bg','bgRecBoard','bg'],['pk','pkRecBoard','pk'],['gd','gdRecBoard','gd']]){
      const got=await p.evaluate(([m,fn,key,data])=>{const A=window.__arena,SV=A.SAVE;SV[key]=Object.assign(SV[key]||{},data);if(SV.recb)delete SV.recb[m];
        document.querySelectorAll('#layer>*').forEach(e=>e.remove());A[fn]();const o={};document.querySelectorAll('.uirb .rbc').forEach(c=>{if(c.classList.contains('w'))o[c.dataset.r+':'+c.dataset.c]='w';else if(c.classList.contains('t'))o[c.dataset.r+':'+c.dataset.c]='t';});return o;},[m,fn,key,S[key]]);
      const w=S.want[m];ok(JSON.stringify(Object.entries(got).sort())===JSON.stringify(Object.entries(w).sort()),`${S0.name} ${m} 기록판 = 저장 (${JSON.stringify(got)})`);}
  }
  // 판 끝 기록 더하기 (한 번 연 뒤) + 칸 누르면 한 줄
  const add=await p.evaluate(()=>{const A=window.__arena;A.UI.recAdd('rg','ditto',0,{win:true,v:2000,t:'점수 2000'});const c=A.SAVE.recb.rg['ditto:0'];
    A.rgRecBoard();document.querySelector('.rbc[data-r="ditto"][data-c="0"]').click();const band=[...document.querySelectorAll('.uiband,.band')].map(x=>x.textContent).join('|');return {c,band};});
  ok(add.c.n===2&&add.c.w===1&&add.c.t==='점수 2000','판 끝 기록 더하기');ok(/2판/.test(add.band)&&/점수 2000/.test(add.band),'칸 누르면 한 줄: '+add.band.slice(0,60));
  // 칸 크기 ≥ 44
  const sz=await p.evaluate(()=>{const r=document.querySelector('.uirb .rbc').getBoundingClientRect();return [r.width,r.height,document.documentElement.scrollWidth];});
  ok(sz[0]>=44&&sz[1]>=44&&sz[2]<=390,'칸 44 이상, 가로 넘침 없음 '+sz.join(','));
  // 결과 시트 차례 연출: 처음엔 세는 중, 누르면 끝 상태
  const seq=await p.evaluate(async()=>{const A=window.__arena;document.querySelectorAll('#layer>*').forEach(e=>e.remove());
    const L=A.UI.resultSheet({big:'시험',body:'<p>줄 하나</p><div class="reward"><span>🪙 +120</span></div><div class="uigauge"><i data-to="70"></i></div>',btns:'<button type="button" class="btn">닫기</button>'});
    const sp=L.querySelector('.reward span'),g=L.querySelector('.uigauge i');await new Promise(r=>setTimeout(r,60));const mid=sp.textContent;
    L.querySelector('.sheet').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));return {mid,end:sp.textContent,gw:g.style.width,done:L.querySelector('.sheet').classList.contains('uiseq-done'),rows:L.querySelectorAll('.uiseq').length};});
  ok(seq.mid!=='🪙 +120'&&seq.end==='🪙 +120'&&seq.gw==='70%'&&seq.done&&seq.rows>=3,'결과 시트: 세어 오름 → 누르면 끝 상태 '+JSON.stringify(seq));
  ok(!errs.length,'페이지 오류 없음 '+errs.join(' / '));
  await b.close();srv.close();console.log(fail?`❌ 기록판 시험 ${fail}개 실패`:'✅ 기록판 시험 통과');process.exit(fail?1:0);})();
