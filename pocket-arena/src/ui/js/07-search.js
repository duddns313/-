/* ---------- 검색: 한글 초성(ㅍㅋㅊ → 피카츄)도 찾는다 ---------- */
const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const choOf=ch=>{const k=ch.charCodeAt(0)-0xAC00;return k>=0&&k<11172?CHO[Math.floor(k/588)]:ch;};
const isJamo=ch=>/[ㄱ-ㅎ]/.test(ch);
/* 검색어 한 글자가 대상 한 글자와 맞는지: 자음만 쓰면 초성으로, 마지막 글자가 받침 없이 조합 중이면 앞부분으로 */
function charHit(q,ch,last){
  if(q===ch)return true;
  if(isJamo(q))return choOf(ch)===q;
  if(last){const a=q.charCodeAt(0)-0xAC00,b=ch.charCodeAt(0)-0xAC00;
    if(a>=0&&a<11172&&b>=0&&b<11172&&a%28===0&&Math.floor(a/28)===Math.floor(b/28))return true;}
  return false;
}
function textHas(text,q){
  q=q.replace(/\s+/g,'');if(!q)return true;
  const s=text.replace(/\s+/g,'');
  for(let i=0;i+q.length<=s.length;i++){let ok=true;for(let j=0;j<q.length;j++)if(!charHit(q[j],s[i+j],j===q.length-1)){ok=false;break;}if(ok)return true;}
  return false;
}
/* 이름은 초성까지, 능력 설명은 글자 그대로 찾는다 */
const cardMatch=(c,q)=>!q||textHas(c.name,q)||(!/^[ㄱ-ㅎ\s]+$/.test(q)&&cardText(c).includes(q.trim()));
/* 코스트 필터: '1'은 1 이하, '5'·'7'은 그 이상, 나머지는 딱 그 코스트 */
const COST_OPTS=[[null,'전체'],['1','0~1'],['2','2'],['3','3'],['4','4'],['5','5+'],['7','7+']];
const costOk=(c,v)=>!v||(v==='1'?c.cost<=1:v==='5'||v==='7'?c.cost>=+v:c.cost===+v);
const costChips=(cur,attr)=>`<div class="costrow"><span>코스트</span>${COST_OPTS.map(([v,n])=>`<button type="button" class="ccost${cur===v?' on':''}" ${attr}="${v??''}">${n}</button>`).join('')}</div>`;

