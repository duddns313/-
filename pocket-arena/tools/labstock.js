// 비축한 연구소 후보(drafts/stock-*.json)를 연구소에 넣는다 — 힌트 자동 작성(1: 상대 특징·체력 계산, 2: 첫 턴/다음 턴 카드 나누기, 3: 정답 예)
// 사용: node tools/labstock.js drafts/stock-lab-pe.json <시작 번호> [최소 시도 수=10]  → src/data/lab.js 의 L4 다음에 끼워 넣음
const fs=require('fs'),path=require('path'),L=require('./puzzlelab.js'),C=L.PA.CARDS;
const [file,start,minT]=[process.argv[2],+process.argv[3],+(process.argv[4]||10)];
const xs=JSON.parse(fs.readFileSync(file,'utf8')).filter(o=>o.tries>=minT).sort((a,b)=>a.tries-b.tries);
const clean=s=>s.replace(/→(내|적)/g,'→').replace(/⚔(내|적)/g,'⚔');
const trait=id=>{const c=C[id],k=c.kw||[],t=[];if(k.includes('taunt'))t.push('도발 — 먼저 치워야 상대 트레이너에게 갈 수 있어요');if(k.includes('poison'))t.push('맹독 — 닿기만 해도 쓰러뜨려요');if(k.includes('charge'))t.push('돌진');return `${c.name}(${c.atk}/${c.hp})${t.length?': '+t.join(', '):''}`;};
const lines=[];xs.forEach((o,i)=>{const id='L'+(start+i),v=o.v,me=v.me.map(x=>C[x]),base=me.reduce((s,c)=>s+c.atk,0)*2;
  const foes=[...new Set(v.foes)];const p=o.path.split(' → ');const k=p.indexOf('[다음 턴]');
  const cardsIn=seg=>[...new Set(v.h.filter(h=>seg.some(x=>x.startsWith(C[h].name+'→')||x===C[h].name)).map(h=>C[h].name))];
  const t1=cardsIn(p.slice(0,k)),t2=cardsIn(p.slice(k+1));
  const tries=o.tries,tier=tries>=38?'T5':tries>=25?'T4':'T3';
  const hints=[`상대 체력 ${v.hp}. ${me.map(c=>c.name+'('+c.atk+')').join('와 ')}가 두 턴 동안 그대로 치면 ${base} — ${v.hp>base?`${v.hp-base} 모자라요`:foes.some(f=>(C[f].kw||[]).includes('taunt'))?'숫자는 되지만 도발이 길을 막아요':'숫자는 되지만, 상대 턴에 내 포켓몬이 살아남아야 해요'}. 상대: ${foes.map(trait).join(' · ')}`,
    `첫 턴에 쓸 카드: ${t1.join(', ')||'없음'}. 다음 턴까지 아껴 둘 카드: ${t2.join(', ')||'없음'}. 누구에게, 어떤 순서로 쓸지가 핵심이에요.`,
    `정답 예: ${clean(o.path)} (다음 턴은 상대 수를 보고 조정)`];
  const spec=JSON.parse(JSON.stringify(o.spec));spec.goal={spoil:true,...spec.goal};spec.ai.hp=v.hp;
  const e={tier,kind:'puzzle',icon:'🧪',name:`${v.foes.map(f=>C[f].name).join('·')} (체력 ${v.hp})`,foe:'연구원',foeImg:'mon:'+C[v.foes[0]].dex,lead:25,
    goal:`2턴 안에 상대 트레이너(체력 ${v.hp})를 쓰러뜨려요 · 상대는 실수를 놓치지 않아요`,before:[],after:[],hints,spec,reward:{dust:30}};
  lines.push(`  {id:'${id}',ver:1,`+JSON.stringify(e).slice(1)+',');});
const p2=path.join(__dirname,'..','src','data','lab.js');let s=fs.readFileSync(p2,'utf8');
const m=s.match(/^  \{id:'L4'.*$/m);s=s.slice(0,m.index+m[0].length)+'\n'+lines.join('\n')+s.slice(m.index+m[0].length);fs.writeFileSync(p2,s);
console.log('installed',lines.length,`L${start}~L${start+lines.length-1}`,'tiers',JSON.stringify(xs.reduce((a,o)=>{const t=o.tries>=38?'T5':o.tries>=25?'T4':'T3';a[t]=(a[t]||0)+1;return a;},{})));
