// 저장 변환 · 깨진 판 검사 시험: node tools/test/save.test.js
// src/ui/js/01a-savekit.js 만 따로 읽어(화면 없이) 저장 샘플 3개를 변환해 본다.
const fs=require('fs'),vm=require('vm'),path=require('path'),R=p=>path.join(__dirname,'..','..',p);
const ctx={console,Math,JSON,Date,window:{}};ctx.globalThis=ctx;ctx.window=ctx;vm.createContext(ctx);
for(const f of ['engine.js','rogue.js','bg.js','poker.js','guard.js'])vm.runInContext(fs.readFileSync(R(f),'utf8'),ctx);
vm.runInContext(fs.readFileSync(R('src/ui/js/01a-savekit.js'),'utf8')+'\n;Object.assign(globalThis,{SAVE_VER,LIMITS,MIGRATIONS,upgradeSave,checkRuns,trimLogs});',ctx);
const {PA,RG,BG,PK,GD}=ctx;let bad=0,n=0;
const ok=(c,m)=>{n++;if(!c){bad++;console.log('  ✗ '+m);}};
const X=()=>({BASIC_VERSION:2,STARTERS:PA.STARTERS,CARDS:PA.CARDS,dirty:0,grantBasics:s=>{s.basicV=2;}});
const D={ar:{cards:PA.CARDS},rg:{card:RG.CARD,relic:RG.RELICS,starters:RG.STARTERS.map(x=>x.id)},bg:{card:BG.CARD,trainers:BG.TRAINERS.map(t=>t.id)},pk:{joker:PK.JOKER},gd:{mons:GD.M,squads:GD.SQUADS.map(x=>x.id)}};
const clone=o=>JSON.parse(JSON.stringify(o));
const cardN=s=>Object.values(s.collection||{}).reduce((a,b)=>a+b,0);
const histN=s=>['arena','gd','bg','pk','rogue'].reduce((a,k)=>a+((s[k]&&s[k].hist)||[]).length,0);

/* 샘플 1: 빈 저장(처음 켬) */
const empty={fresh:true,coins:300,dust:0,tickets:0,collection:{},decks:[],active:0,badges:{},clears:{},pack:'char',freeReady:2,freeClock:1,pity:0};
/* 샘플 2: 많이 한 저장 (예전 버전: sv 없음) */
const ids=Object.keys(PA.CARDS).filter(k=>!PA.CARDS[k].story).slice(0,150);
const heavy={coins:12345,dust:678,tickets:9,collection:Object.fromEntries(ids.map((k,i)=>[k,1+i%2])),decks:[{name:'내 덱',list:ids.slice(0,30)}],active:0,
  badges:{brock:1,misty:1},clears:{brock:2,misty:1,blue:1},basicV:2,
  arena:{stats:{runs:5},hist:Array.from({length:20},(_,i)=>({w:i%8,logs:i<3?[{t:'x',l:['a']}]:undefined}))},
  gd:{stats:{runs:3},hist:[{win:0,squad:'push',act:2,logs:[{t:'a',l:[]}]}]},bg:{stats:{games:9},hist:[{place:1,tr:'brock',round:12,board:[]}]},statQ:[{m:'cb',w:1}]};
/* 샘플 3: 판 진행 중 저장 (모든 모드에 판이 걸려 있음) */
const mid=clone(heavy);mid.sv=0;
mid.rogue={run:RG.newRun('charmander',7,0),stats:{runs:1}};
{const g=BG.newGame({seed:11,ai:{samples:1}});BG.chooseTrainer(g.offer[0]);mid.bg.game=JSON.parse(JSON.stringify(g));}
mid.pk={run:clone(PK.newRun({seed:3})),stats:{runs:0},hist:[]};mid.pk.run.jokers=[{u:1,id:Object.keys(PK.JOKER)[0],v:0,n:0,ed:null}];
mid.arena.run={phase:'play',draft:{list:ids.slice(0,30)},deck:ids.slice(0,30),wins:2,losses:1};
mid.gd.run=clone(GD.newRun('push',5));

for(const [name,s0] of [['빈 저장',empty],['많이 한 저장',heavy],['판 진행 중',mid]]){
  const s=clone(s0),r=upgradeOnce(s);
  ok(!r.ro&&s.sv===ctx.SAVE_VER,`${name}: 버전 ${ctx.SAVE_VER}로`);
  ok(s.coins===s0.coins&&s.dust===s0.dust,`${name}: 코인·가루 그대로`);
  ok(cardN(s)===cardN(s0),`${name}: 카드 수 그대로 (${cardN(s0)})`);
  ok(histN(s)===histN(s0),`${name}: 기록 개수 그대로 (${histN(s0)})`);
  for(const k of Object.keys(s0))ok(k in s,`${name}: 필드 ${k} 남음`);
  const twice=clone(s);upgradeOnce(twice);ok(JSON.stringify(twice)===JSON.stringify(s),`${name}: 두 번 변환해도 같음`);
  const before=JSON.stringify(s);const br=ctx.checkRuns(s,D);ok(!br.length&&JSON.stringify(s)===before,`${name}: 멀쩡한 판은 그대로 (${br.join(',')})`);
}
function upgradeOnce(s){return ctx.upgradeSave(s,X());}
/* 0→1: 예전 보정이 그대로 */
{const s={collection:{a:1},badges:{brock:1},clears:undefined,basicV:2,run:{lv:2,stage:1}};delete s.clears;upgradeOnce(s);
  ok(s.clears.brock===1&&s.pack==='char'&&s.run.league==='kanto','0→1: clears·pack·run.league 보정');}
/* 더 높은 버전은 읽기만 */
{const s=clone(heavy);s.sv=ctx.SAVE_VER+1;const b=JSON.stringify(s);const r=upgradeOnce(s);ok(r.ro&&JSON.stringify(s)===b,'더 높은 버전: 건드리지 않고 읽기 전용');}
/* 깨진 판: 없는 번호가 든 판은 보관함으로 옮기고 끝냄 */
{const s=clone(mid);upgradeOnce(s);s.rogue.run.deck.push({id:'no_such_card',up:false});s.gd.run.mons[0].k='nobody';s.bg.game.players[2].board.push({u:999,id:'missingno'});s.pk.run.jokers.push({id:'zzz'});s.arena.run.deck.push('nope');
  const br=ctx.checkRuns(s,D);ok(br.length===5,`깨진 판 5개 찾음 (${br.join(',')})`);
  ok(!s.rogue.run&&!s.gd.run&&!s.bg.game&&!s.pk.run&&!s.arena.run,'깨진 판은 끝낸 것으로');
  ok(s.broken.length===ctx.LIMITS.broken,`보관함 최대 ${ctx.LIMITS.broken}개`);ok(s.coins===mid.coins,'보상 없음 (코인 그대로)');}
/* 로그 정리: 오래된 기록의 로그만 뗌 */
{const s=clone(heavy);s.arena.hist.forEach(h=>h.logs=[{t:1,l:[]}]);ctx.trimLogs(s);
  ok(s.arena.hist.length===20&&s.arena.hist.filter(h=>h.logs).length===ctx.LIMITS.histLogs,'로그 정리: 기록 20 그대로 · 로그는 최근 3개만');}
console.log(bad?`❌ save ${bad}/${n} 실패`:`✅ save ok (${n}개)`);process.exitCode=bad?1:0;
