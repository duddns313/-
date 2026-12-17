// 포커몬 화면 테스트: 첫 화면 → 시작 → 고르기·내기·버리기 → 정산 → 상점(사기·팩) → 다음 상대 → 저장 후 이어하기
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','..');const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.gif':'image/gif','.mp3':'audio/mpeg'};
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
let pw;try{pw=require('playwright');}catch(e){pw=require('/opt/node22/lib/node_modules/playwright');}
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
  const b=await pw.chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:1});const p=await ctx.newPage();
  const errs=[];let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('  ✗',m);}else console.log('  ✓',m);};p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL);await p.waitForFunction(()=>window.__arena,null,{timeout:10000});await p.waitForTimeout(600);
  await p.evaluate(()=>{document.querySelectorAll('#layer>*').forEach(e=>e.remove());const S=window.__arena.SAVE;S.pk=null;window.__arena.showHome('battle');});await p.waitForTimeout(300);
  ok(await p.locator('[data-pkm]').count()===1,'홈에 포커몬 타일');
  await p.click('[data-pkm]');await p.click('#pkNew');ok(await p.locator('.pkbag').count()>=14,'가방 고르기');ok(await p.locator('.pkbag.lock').count()>=1,'잠긴 가방');await p.click('#pkGoRun');ok(await p.locator('#pkGo').count()===1,'상대 고르기 화면');
  await p.click('#pkGo');ok(await p.locator('#pkHand .pkc').count()===8,'손패 8장');
  const hand=await p.$$eval('#pkHand .pkc',a=>a.map(x=>+x.dataset.u));
  await p.click(`#pkHand [data-u="${hand[0]}"]`);await p.click(`#pkHand [data-u="${hand[1]}"]`);
  ok(await p.locator('#pkHand .pkc.sel').count()===2,'카드 2장 고르기');
  await p.click('#pkDisc');await p.waitForTimeout(150);ok(await p.evaluate(()=>PK.run.rd.disc===2&&PK.run.rd.hand.length===8),'버리기 → 다시 8장');
  await p.evaluate(()=>{PK.run.jokers=[{u:901,id:'rattata',v:0},{u:902,id:'machamp',v:0}];PK.run.rd.target=1;});
  const h2=await p.$$eval('#pkHand .pkc',a=>a.map(x=>+x.dataset.u));await p.click(`#pkHand [data-u="${h2[0]}"]`);await p.click('#pkPlayB');
  await p.waitForSelector('#pkTake',{timeout:15000});ok(true,'내기 → 점수 연출 → 정산');
  await p.click('#pkTake');ok(await p.locator('.pks-list').count()>=1,'상점');
  await p.evaluate(()=>{PK.run.money=40;PK.run.shop.cards[0]={kind:'joker',id:'pikachu',cost:5};PK.run.shop.vch=['bike'];PK.run.shop.vcost=10;PK.run.shop.packs[0]={kind:'pack',pk:'berry',sz:'n',cost:4};window.__arena.SAVE.pk.run=PK.run;});
  await p.evaluate(()=>window.__arena.pkShop());await p.click('[data-buy="0"]');ok(await p.evaluate(()=>PK.run.jokers.length===3),'동료 사기');
  await p.click('[data-pack="0"]');await p.click('[data-pick="0"]');ok(await p.evaluate(()=>Object.values(PK.run.levels).some(v=>v>1)),'열매 팩 → 족보 레벨업');
  await p.click('[data-vch="0"]');ok(await p.evaluate(()=>PK.run.vouchers.includes('bike')),'도구 사기');
await p.click('#pkNext');ok(await p.evaluate(()=>PK.run.phase==='select'&&PK.run.blind===1),'다음 상대 (큰 블라인드)');
  await p.click('.uit-back');await p.evaluate(()=>{PK.use(null);});await p.click('#pkCont');ok(await p.evaluate(()=>PK.run&&PK.run.blind===1),'저장 후 이어하기');
  await p.evaluate(()=>{PK.run.skipTags[1]='t_money';});await p.click('#pkSkip');ok(await p.evaluate(()=>PK.run.blind===2),'건너뛰기 → 쿠폰');
  await p.click('.uit-menu');await p.click('.uim-row:has-text("판 정보")');ok(await p.locator('.sheet .pkul').count()>=1,'가방·도구 정보');await p.evaluate(()=>window.__arena.closeLayer?window.__arena.closeLayer():document.querySelectorAll('#layer>*').forEach(e=>e.remove()));
  await p.click('.uit-back');await p.click('#pkDex');for(const t of ['joker','voucher','bag','item','boss']){await p.click(`[data-tab="${t}"]`);ok(await p.locator('.pkdx,.pkgl').count()>0,'도감 '+t);}
  await p.click('[data-tab="joker"]');ok(await p.locator('.pkdx.q').count()>0,'잠긴 동료 ? 표시');
  await p.click('.uit-back');await p.evaluate(()=>{const S=window.__arena.PKS();S.life.wins=3;window.__arena.pkSetup();});await p.click('#pkChal');ok(await p.locator('[data-ch]').count()===1,'챌린지 1개 열림 (클리어 3번)');
  await p.click('[data-ch="c_glass"]');await p.click('#pkYes');ok(await p.evaluate(()=>PK.run.ch==='c_glass'&&PK.run.deck.every(c=>c.e==='glass')),'챌린지 시작');
  await p.evaluate(()=>{PK.run.jokers=[{u:950,id:'rattata',v:0,eternal:1}];window.__arena.pkRoute();});await p.click('[data-j="0"]');ok(await p.locator('#pkSell').count()===0,'고집 동료는 팔기 버튼 없음');await p.evaluate(()=>document.querySelectorAll('#layer>*').forEach(e=>e.remove()));
  ok(!errs.length,'오류 없음'+(errs.length?': '+errs.join(' | '):''));
  await b.close();srv.close();console.log(fail?'포커몬 화면 테스트 실패':'포커몬 화면 테스트 통과');process.exitCode=fail?1:0;})();
