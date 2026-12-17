// (C8) 모든 모드가 공통 부품을 거치는지 검색으로 확인: 열기·닫기 약속, 위쪽 바, 기록 시트, 결과 시트.
// 결과 창을 openLayer로 직접 그리면(큰 글씨 .big 가진 시트) 실패.
const fs=require('fs'),path=require('path');const D=path.join(__dirname,'..','..','src','ui','js');
const rd=f=>fs.readFileSync(path.join(D,f),'utf8');let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('✗ '+m);}};
const MODES={rg:['19-rogue.js'],bg:['20-bg.js'],pk:['22-poker.js'],ar:['23-arena.js'],gd:['24-guard.js'],adv:['13-adventure-lab.js']};
for(const [m,fs_] of Object.entries(MODES)){const s=fs_.map(rd).join('\n');
  ok(s.includes(`UI.openMode('${m}'`),`${m}: UI.openMode 없음`);ok(/UI\.top\(/.test(s),`${m}: UI.top 없음`);ok(/UI\.bindTop\(/.test(s),`${m}: UI.bindTop 없음`);
  ok(!/setInterval\(/.test(s),`${m}: setInterval 직접 씀 (UI.every로)`);}
for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.js')&&!/^09b-/.test(f))){const s=rd(f);
  ok(!/openLayer\(`<div class="sheet[^"]*"><div class="big">/.test(s),`${f}: 결과 창을 openLayer로 직접 그림 (UI.resultSheet로)`);}
// 기록 시트: 기록 있는 모드는 공통 UI.logSheet
for(const f of ['19-rogue.js','20-bg.js','22-poker.js','23-arena.js','24-guard.js'])ok(rd(f).includes('UI.logSheet('),`${f}: UI.logSheet 안 씀`);
// 화면 글(합친 index.html 안 스크립트)이 문법 오류 없이 읽히는지 — 중복 선언 같은 실수로 첫 화면이 통째로 안 뜨는 것 막기
{const html=fs.readFileSync(path.join(__dirname,'..','..','index.html'),'utf8'),vm=require('vm');const re=/<script>([\s\S]*?)<\/script>/g;let m,n=0;
  while((m=re.exec(html))){n++;try{new vm.Script(m[1]);}catch(e){ok(false,`index.html 스크립트 ${n}: ${e.message}`);}}ok(n>0,'index.html 안 스크립트 없음');}
console.log(bad?`공통 부품 약속 어긋남 ${bad}곳`:'✅ 모든 모드가 공통 부품을 거침');if(bad)process.exitCode=1;
