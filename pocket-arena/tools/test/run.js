// 전체 테스트: node tools/test/run.js   (엔진 → 화면 순서, 하나라도 실패하면 종료 코드 1)
const {execFileSync}=require('child_process'),path=require('path');let bad=0;
for(const t of ['engine.test.js','e2e.test.js']){console.log(`\n== ${t}`);try{execFileSync(process.execPath,[path.join(__dirname,t)],{stdio:'inherit'});}catch(e){bad++;}}
console.log(bad?`\n❌ 실패한 테스트 묶음 ${bad}개`:'\n✅ 모든 테스트 통과');process.exitCode=bad?1:0;
