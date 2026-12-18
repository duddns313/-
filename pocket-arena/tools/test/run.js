// 전체 테스트: node tools/test/run.js   (엔진 → 화면 순서, 하나라도 실패하면 종료 코드 1)
const {execFileSync}=require('child_process'),path=require('path');let bad=0;
// 먼저 빌드 결과가 src와 같은지(누가 결과 파일을 직접 고쳤으면 여기서 걸림)
try{execFileSync(process.execPath,[path.join(__dirname,'..','build','build.js'),'--check'],{stdio:'inherit'});}catch(e){bad++;}
for(const t of ['engine.test.js','rogue.test.js','arena.test.js','guard.test.js','save.test.js','bg.test.js','poker.test.js','e2e.test.js','bg-drag.test.js','poker-ui.test.js','bg-speed.test.js','ui-contract.test.js','recboard.test.js','economy.test.js','dayseed.test.js','savecode.test.js']){console.log(`\n== ${t}`);try{execFileSync(process.execPath,[path.join(__dirname,t)],{stdio:'inherit'});}catch(e){bad++;}}
console.log(bad?`\n❌ 실패한 테스트 묶음 ${bad}개`:'\n✅ 모든 테스트 통과');process.exitCode=bad?1:0;
