// 빠른 시험 (퍼즐 e2e 빼고): node tools/test/quick.js   — 항목마다 이걸, 단계 끝에 run.js 전체
const {execFileSync}=require('child_process'),path=require('path');let bad=0;
try{execFileSync(process.execPath,[path.join(__dirname,'..','build','build.js'),'--check'],{stdio:'pipe'});}catch(e){bad++;console.log('✗ 빌드 결과가 src와 다름');}
for(const t of ['engine','rogue','arena','guard','save','bg','poker','bg-drag','poker-ui','ui-contract','recboard','economy','dayseed','savecode']){let out='';try{out=execFileSync(process.execPath,[path.join(__dirname,t+'.test.js')],{encoding:'utf8',stdio:['ignore','pipe','pipe']});}catch(e){bad++;out=(e.stdout||'')+(e.stderr||'');console.log(`✗ ${t}\n${out.split('\n').slice(-12).join('\n')}`);continue;}console.log(`· ${t}: ${out.trim().split('\n').pop()}`);}
console.log(bad?`❌ 실패 ${bad}`:'✅ 빠른 시험 통과');process.exitCode=bad?1:0;
