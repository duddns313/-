// 공장 초안(drafts/<장>.json)을 src/data/lab.js 배틀연구소 칸(LAB_STAGES_BEGIN~END)에 넣고 빌드한다. 이름은 names.json이 있으면 그걸 쓴다.
// 사용: node tools/puzzleinstall.js drafts/lab.json [drafts/lab.names.json]
const fs=require('fs'),L=require('./puzzlelab.js'),PA=L.PA;const LABF=require('path').join(__dirname,'..','src','data','lab.js');
const drafts=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).filter(d=>!d.none);
const names=process.argv[3]&&fs.existsSync(process.argv[3])?JSON.parse(fs.readFileSync(process.argv[3],'utf8')):{};
const KIND={lethal:'일격',clear:'정리',survive:'생존'};
const goalText=sp=>sp.goal.type==='lethal'?'이번 턴에 상대 트레이너를 쓰러뜨려요':sp.goal.type==='clear'?'이번 턴에 상대 포켓몬을 모두 쓰러뜨려요':`상대 턴을 버텨요 · ${[].concat(...sp.goal.keep.map(k=>[].concat(k))).map(id=>PA.CARDS[id].name).join('·')}가 살아남아야 해요`;
const prev=(()=>{const m=fs.readFileSync(LABF,'utf8').match(/\/\*LAB_STAGES_BEGIN\*\/([\s\S]*?)\/\*LAB_STAGES_END\*\//);const v={};if(!m)return v;
  for(const line of m[1].split('\n')){const t=line.trim().replace(/,$/,'');if(!t)continue;try{const o=JSON.parse(t.replace(/^\{id:'(L\d+)',ver:(\d+),/,'{"id":"$1","ver":$2,'));v[o.id]={ver:o.ver,spec:JSON.stringify(o.spec)};}catch(e){}}return v;})();
const out=drafts.map(d=>{const sp=d.spec,first=sp.ai.board[0],nm=names[d.id]||{};const key=d.odd[0]||'';const card=key.split('→')[0];
  const steps=d.catch.line?d.catch.line.split(' · ').slice(0,4).join(' → '):'';
  const hints=nm.hints||d.hints||[`당연하게 두면 ${d.catch.short} 모자라요. 모든 카드를 "늘 쓰던 쪽"에만 쓰고 있지 않나요? 상대에게 쓰거나, 내 포켓몬을 일부러 치는 것도 수예요.`,
    steps?`당연한 수만으로는 대개 이렇게 가요: ${steps} … → ${d.catch.why}. 여기서 무엇이 모자란지 세어 보세요.`:'정답은 모든 카드를 써요.',
    `열쇠: ${d.odd.join(', ')}.`];
  const ver=prev[d.id]&&prev[d.id].spec!==JSON.stringify({...sp,foe:'연구원'})?prev[d.id].ver+1:(prev[d.id]?prev[d.id].ver:1);
  const st={id:d.id,ver,tier:nm.tier||d.tier,kind:'puzzle',icon:{lethal:'⚡',clear:'🧹',survive:'🛡️'}[sp.goal.type],name:nm.name||`${KIND[sp.goal.type]} · ${PA.CARDS[first.id].name}`, /* 이름에 열쇠 카드를 넣지 않는다(힌트가 됨) */
    foe:'연구원',foeImg:'mon:'+PA.CARDS[first.id].dex,lead:PA.CARDS[sp.me.board[0].id].dex,goal:goalText(sp),before:[],after:[],hints,spec:{...sp,foe:'연구원'},reward:{dust:(nm.tier||d.tier)==="T5"?80:(nm.tier||d.tier)==="T3"?40:60}};
  return '  '+JSON.stringify(st).replace(/^\{"id":"(L\d+)","ver":(\d+),/,"{id:'$1',ver:$2,")+',';});
let src=fs.readFileSync(LABF,'utf8');src=src.replace(/\/\*LAB_STAGES_BEGIN\*\/[\s\S]*?\/\*LAB_STAGES_END\*\//,'/*LAB_STAGES_BEGIN*/\n'+out.join('\n')+'\n/*LAB_STAGES_END*/');
fs.writeFileSync(LABF,src);require('child_process').execFileSync(process.execPath,[require('path').join(__dirname,'build','build.js')],{stdio:'inherit'});console.log(`배틀연구소 퍼즐 ${out.length}개 설치`);
