/* 전장 기록 읽기: node tools/bglog.js <save.json 또는 클라우드 문서 json> [판 번호 0=최근]
   클라우드 문서({json:"..."})와 SAVE 자체 둘 다 받는다. */
const fs=require('fs');const path=require('path');
require(path.join(__dirname,'../bg.js'));const BG=globalThis.BG;
let d=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));if(d.json)d=JSON.parse(d.json);
const S=d.bg||d;const logs=S.logs||[];const k=+(process.argv[3]||0);const g=logs[k];
if(!g){console.log('자세한 기록이 없어요 (기록 기능 이후 판만 남아요). 요약:',JSON.stringify(S.hist&&S.hist[0]));process.exit(0);}
const nm=id=>{const c=BG.CARD[id.replace('*','')];return c?(id.endsWith('*')&&c.evo?c.evo[0]:c.name)+(id.endsWith('*')?'★':''):id;};
const mon=s=>{const [id,...r]=s.split(' ');return nm(id)+' '+r.join(' ');};
const tr=id=>(BG.TRAINERS.find(t=>t.id===id)||{}).name||id;
const act=a=>{const [h,...r]=a.split(/[:>?]/);const v=a.slice(a.search(/[:>?]/)+1);
  if(a[0]==='b')return'산 '+nm(v);if(a.startsWith('sh:'))return'손에서 판 '+mon(v);if(a[0]==='s')return'판 '+mon(v);if(a[0]==='r')return'새로고침→ '+v.split(',').map(nm).join(',');
  if(a[0]==='u')return'등급업 '+a.slice(1);if(a==='f')return'잠금';if(a==='f0')return'잠금해제';if(a.startsWith('p:reward'))return'진화보상 사용';
  if(a[0]==='p')return'냄 '+nm(v);if(a[0]==='m')return'합체 '+v.split('>').map(nm).join('→');if(a[0]==='t')return'✨진화 '+nm(v);
  if(a.startsWith('d?'))return'발견 후보 '+v.split(',').map(nm).join('/');if(a.startsWith('d:'))return'발견 고름 '+nm(v);if(a[0]==='w')return'능력'+(v&&v!=='w'?' '+nm(v):'');return a;};
console.log(`== ${g.place}등 · ${tr(g.tr)} · ${g.round}라운드 · 진화 ${g.triples}번 · 타입 ${g.types.map(t=>BG.TYPES[t].name).join(',')}`);
console.log('순위:',g.players.slice().sort((a,b)=>a[1]-b[1]).map(p=>p[1]+'.'+tr(p[0])+(p[2]?'('+p[2]+')':'')).join('  '));
for(const r of g.rounds){
  console.log(`\n[${r.r}R] 체력 ${r.hp}${r.ar?'+'+r.ar:''} · 등급 ${r.tier} · 코인 ${r.gold} · 상점 ${r.shop.map(nm).join(',')}`);
  if(r.acts.length)console.log('  행동: '+r.acts.map(act).join(' | '));
  if(r.board)console.log('  내 진: '+r.board.map(mon).join(', '));
  if(r.vs)console.log(`  상대 ${r.vs.tr?tr(r.vs.tr)+' (체력 '+r.vs.hp+', 등급 '+r.vs.tier+')':r.vs.n}: `+r.vs.b.map(mon).join(', '));
  if(r.res)console.log(`  결과 ${r.res[0]==='W'?'승':r.res[0]==='L'?'패':'무'} ${r.res.slice(1)}피해 → 체력 ${r.hpAfter}${r.arAfter?'+'+r.arAfter:''}`);
}
console.log('\n마지막 진: '+g.final.map(mon).join(', '));
