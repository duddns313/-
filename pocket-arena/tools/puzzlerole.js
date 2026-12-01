// "계산형 사람" 검사: 똑똑한 사람은 목표에서 거꾸로 계산한다(필요 피해 = 13, 막는 것 = 도발 둘…).
// 이때 카드마다 "당연한 쓰임새"만 떠올린다. 정답이 당연한 쓰임새만으로 이뤄져 있으면 그 퍼즐은 산수일 뿐이다.
// 뜻밖의 수 = 당연하지 않은 쓰임새(상대를 강화/교체, 내 포켓몬을 침, 얼림을 덜 위험한 쪽에 등).
const L=require('./puzzlelab.js'),PA=L.PA;
// 카드별 당연한 대상: '내' = 내 포켓몬, '적' = 상대 포켓몬, '상대' = 상대 트레이너
const NATURAL={harden:['내'],helpinghand:['내'],powertrick:['내'],shieldUp:['내'],recall:['내'],
  roar:['적'],stringshot:['적'],sleeppowder:['적'],mimic:['적'],
  quickattack:['적','상대'],gust:['적','상대'],explosion:['내']};
function oddMoves(path){const byName={};for(const id in NATURAL)if(PA.CARDS[id])byName[PA.CARDS[id].name]=id;const odd=[];
  for(const st of path){const m=st.match(/^(.+?)→(내|적|상대|나)/);if(!m)continue;const id=byName[m[1]];if(!id)continue;if(!NATURAL[id].includes(m[2]))odd.push(st);}
  return odd;}
module.exports={oddMoves,NATURAL};
if(require.main===module){let spec;const a=process.argv[2];
  if(a.includes(':')){const [ch,id]=a.split(':');spec=PA.ADVENTURE.find(c=>c.id===ch).stages.find(s=>s.id===id).spec;}else spec=require(require('path').resolve(a));
  const r=L.solve(spec);const best=r.strategies.map(s=>oddMoves(s.path)).sort((x,y)=>x.length-y.length)[0];console.log('뜻밖의 수',best.length,best);}
