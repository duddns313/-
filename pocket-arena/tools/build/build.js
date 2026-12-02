// 빌드: src/의 조각들을 이어 붙여 올릴 파일(engine.js · index.html)을 만든다. (외부 도구 없음)
//   engine.js  ← src/engine/*.js + src/data/*.js (manifest 순서대로)
//   rogue.js   ← src/rogue/*.js (로그라이크)
//   index.html ← src/ui/shell.html 의 /*@CSS*/ /*@JS*/ 자리에 src/ui/css/*.css, src/ui/js/*.js
// 사용: node tools/build/build.js          (만들기)
//       node tools/build/build.js --check  (src와 결과가 어긋나 있으면 실패 — 누가 결과 파일을 직접 고쳤는지 확인)
// ⚠ engine.js · index.html 은 결과물이다. 고칠 땐 src/ 를 고치고 빌드한다.
const fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'..','..');
const M=JSON.parse(fs.readFileSync(path.join(__dirname,'manifest.json'),'utf8'));
const rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const lines=f=>{const t=rd(f);return (t.endsWith('\n')?t.slice(0,-1):t).split('\n');};
const buildParts=e=>[].concat(...e.parts.map(lines)).join('\n')+(e.endNewline?'\n':'');
function buildIndex(){const out=[];for(const l of lines(M.index.shell)){const slot=M.index.slots[l];if(slot)out.push(...[].concat(...slot.map(lines)));else out.push(l);}return out.join('\n')+(M.index.endNewline?'\n':'');}
const res={[M.index.out]:buildIndex()};for(const [k,e] of Object.entries(M))if(e.parts)res[e.out]=buildParts(e);
if(process.argv.includes('--check')){let bad=0;for(const [f,t] of Object.entries(res)){if(rd(f)!==t){bad++;console.log(`✗ ${f} 가 src와 다름 (직접 고쳤거나 빌드를 안 함)`);}}
  if(!bad)console.log('✓ 빌드 결과가 src와 같음');process.exitCode=bad?1:0;}
else{for(const [f,t] of Object.entries(res))fs.writeFileSync(path.join(ROOT,f),t);console.log('빌드:',Object.keys(res).map(f=>`${f} ${(res[f].length/1024)|0}KB`).join(' · '));}
