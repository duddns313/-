/* ---------- 드래프트 아레나: 카드 3장 중 1장씩 골라 30장 덱 만들기 ----------
   등급 확률은 하스스톤 투기장과 비슷하게: 고를 때마다 등급을 하나 정하고, 3장 모두 그 등급.
   덱이 0·9·19·29장일 때 고르는 차례는 희귀 이상 확정.
   진화 카드를 고르면 덱에 없는 진화 전 카드가 같이 들어온다(칸 차지). 남은 칸이 모자라면 그 진화 카드는 안 나온다. */
(function(root){
'use strict';
const PA=root.PA;
const ODDS={C:55,U:24,R:15,E:5,L:1},GUAR={R:75,E:20,L:5},GUAR_AT=[0,9,19,29],SIZE=30;
const POOL=PA.COLLECTIBLE.filter(c=>!c.token&&c.id!=='coin');
const byR={};for(const c of POOL)(byR[c.r]=byR[c.r]||[]).push(c);
const countOf=list=>{const n={};list.forEach(id=>n[id]=(n[id]||0)+1);return n;};
/* 이 카드를 고르면 덱에 같이 들어오는 진화 전 카드들 (진화 전부터 순서대로) */
function needs(id,cnt){const out=[];let c=PA.CARDS[id];while(c.from){if(!cnt[c.from])out.unshift(c.from);c=PA.CARDS[c.from];}return out;}
function bundle(id,list){return [...needs(id,countOf(list)),id];}
function canTake(c,list,cnt){if((cnt[c.id]||0)>=PA.maxCopies(c.id))return false;return needs(c.id,cnt).length+1<=SIZE-list.length;}
function rollR(guar,rng){const T=guar?GUAR:ODDS;let x=rng()*Object.values(T).reduce((a,b)=>a+b,0);for(const k in T){x-=T[k];if(x<0)return k;}return 'C';}
/* 이번 차례가 희귀 확정인지: 아직 안 쓴 확정 칸 중 가장 앞 칸을 지났으면 */
function guarNow(st){const i=st.gu||0;return i<GUAR_AT.length&&st.list.length>=GUAR_AT[i];}
function weightOf(c,cnt){return c.from?(cnt[c.from]?2.5:.7):1;}
function pickW(arr,cnt,rng){let t=arr.reduce((s,c)=>s+weightOf(c,cnt),0),x=rng()*t;for(let i=0;i<arr.length;i++){x-=weightOf(arr[i],cnt);if(x<0)return i;}return arr.length-1;}
/* 3장 제시. 정한 등급에 고를 카드가 모자라면 가까운 등급에서 채운다 */
function offer(st,rng=Math.random){
  const guar=guarNow(st),r=rollR(guar,rng),cnt=countOf(st.list),ids=[];
  const order=PA.RORDER.split('').sort((a,b)=>Math.abs(PA.RORDER.indexOf(a)-PA.RORDER.indexOf(r))-Math.abs(PA.RORDER.indexOf(b)-PA.RORDER.indexOf(r)));
  for(const k of order){const cand=(byR[k]||[]).filter(c=>canTake(c,st.list,cnt));
    while(ids.length<3&&cand.length){const i=pickW(cand,cnt,rng);ids.push(cand[i].id);cand.splice(i,1);}
    if(ids.length>=3)break;}
  return{r,guar,ids};
}
/* 고르기: 진화 전 카드까지 덱에 넣고 확정 칸을 넘긴다 */
function take(st,id){const add=bundle(id,st.list);if(guarNow(st))st.gu=(st.gu||0)+1;st.list.push(...add);st.picks=(st.picks||0)+1;st.offer=null;return add;}
function newDraft(){return{list:[],picks:0,gu:0,offer:null};}
/* AI 드래프트: 관장 타입 카드, 이미 있는 진화 라인, 낮은 코스트를 좋아한다 */
function aiScore(c,st,concept){const cnt=countOf(st.list),cc=PA.cardConcept(c),cost=PA.effCost(c),n=st.list.length;
  const mons=st.list.filter(id=>PA.CARDS[id].kind==='pokemon').length;
  let s=(cc===concept?30:cc==='neutral'?8:0)+PA.RORDER.indexOf(c.r)*5;
  if(c.from)s+=cnt[c.from]?14:-6*needs(c.id,cnt).length;
  if(c.kind==='pokemon'&&mons<n*.55)s+=8;if(c.kind!=='pokemon'&&mons>n*.7)s+=6;
  if(cost<=3)s+=4;if(cost>=6)s-=st.list.filter(id=>PA.effCost(PA.CARDS[id])>=6).length*4;
  return s;}
function aiDraft(concept,rng=Math.random){const st=newDraft();
  while(st.list.length<SIZE){const o=offer(st,rng);if(!o.ids.length)break;
    const best=o.ids.map(id=>PA.CARDS[id]).sort((a,b)=>aiScore(b,st,concept)-aiScore(a,st,concept))[0];take(st,best.id);}
  return st.list;}
/* 승리 수에 따라 상대가 똑똑해진다 */
const AI_SMART=w=>w<4?2:3;
/* 보상: 승리 수(0~7)마다 코인 · 카드팩 · 덱에서 카드 가져가기 */
const REWARD={coin:[20,35,50,80,110,150,190,250],pack:[0,0,0,1,1,2,2,3],keep:[0,0,0,1,1,1,1,2]};
const FEE=50,MAX_WIN=7,MAX_LOSS=3;
PA.ARENA={ODDS,GUAR,GUAR_AT,SIZE,POOL,needs,bundle,offer,take,newDraft,guarNow,aiDraft,aiScore,AI_SMART,REWARD,FEE,MAX_WIN,MAX_LOSS,countOf};
})(typeof window!=='undefined'?window:globalThis);
