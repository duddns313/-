// 예측 vs 기록 표: 계정 저장소에서 내려받은 puzzle-NNN 기록과 검사기 예측을 나란히 놓는다.
// 사용: (Claude가 ArtifactData list → out_dir 로 내려받은 뒤) node tools/puzzlereport.js <puzzle-*.json 이 있는 폴더>
// 판정: 실패 0·힌트 0·2분 안 → 너무 쉬움 / 같은 판에서 실패 5+ → 함정이 너무 세거나 힌트 약함 / 힌트 3개 보고도 못 깸 → 불공정 의심
const fs=require('fs'),path=require('path'),L=require('./puzzlelab.js'),R=require('./puzzlerole.js'),PA=L.PA;
const dir=process.argv[2];const recs=fs.readdirSync(dir).filter(f=>/^puzzle-\d+\.json$/.test(f)).map(f=>{const d=JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'));return d.data||d;}).sort((a,b)=>a.ts-b.ts);
const chOf=id=>id==='lab'?PA.LAB:PA.ADVENTURE.find(c=>c.id===id);
const groups={};for(const r of recs){const k=`${r.ch}:${r.stage}:v${r.ver}`;(groups[k]=groups[k]||[]).push(r);}
const surveys=fs.readdirSync(dir).filter(f=>/^survey-\d+\.json$/.test(f)).map(f=>{const d=JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'));return d.data||d;});
const svOf=k=>surveys.filter(v=>`${v.ch}:${v.stage}:v${v.ver}`===k).sort((a,b)=>b.ts-a.ts)[0];
const DIFF={'too-easy':'너무 쉬움',easy:'쉬움',ok:'적당',hard:'어려움','too-hard':'너무 어려움'},AHA={yes:'아하 O',some:'아하 △',no:'아하 X',stuck:'막힘',unfair:'헷갈림',bored:'지루',later:'나중'};
const rows=[['퍼즐','등급','예측(막힘·뜻밖·단계)','시도','실패','힌트','깰 때까지','판정','설문(재미·난이도·아하)','한마디']];
for(const [k,rs] of Object.entries(groups)){const [ch,id,v]=k.split(':');const c=chOf(ch),st=c&&c.stages.find(s=>s.id===id);
  let pred='-';if(st&&`v${st.ver||1}`===v){const sol=L.solve(st.spec);const p=sol.strategies[0]?sol.strategies[0].path:[];const ct=R.catchOf(st.spec);pred=`${ct.short===0?'산수':ct.short}·${R.oddMoves(p,st.spec).length}·${p.filter(x=>x!=='[턴 종료]').length}`;}
  const winI=rs.findIndex(r=>r.result==='win'),upto=winI>=0?rs.slice(0,winI+1):rs;
  const ms=upto.reduce((s,r)=>s+(r.ms||0),0),fails=Math.max(0,...upto.map(r=>r.fails||0)),hints=Math.max(0,...upto.map(r=>r.hints||0));
  const verdict=winI<0?(hints>=3?'불공정 의심':'아직 못 깸'):fails===0&&hints===0&&ms<120000?'너무 쉬움':fails>=5?'함정이 셈/힌트 약함':hints>=2?'어려움(힌트 의존)':'적당';
  const sv=svOf(k);rows.push([`${c?c.name:ch} ${st?st.name:id} ${v}`,st?st.tier||'-':'-',pred,String(upto.length),String(fails),String(hints),winI>=0?`${Math.round(ms/1000)}초`:'-',verdict,sv?`${sv.fun?'★'.repeat(sv.fun):'-'} · ${DIFF[sv.diff]||'-'} · ${AHA[sv.aha]||'-'}`:'-',sv&&sv.note?sv.note.replace(/\|/g,'/'):'']);}
console.log(rows.map(r=>'| '+r.join(' | ')+' |').join('\n').replace(/\n/,'\n|'+rows[0].map(()=>'---').join('|')+'|\n'));
