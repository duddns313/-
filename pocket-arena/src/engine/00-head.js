/* 포켓 아레나 — 게임 규칙 · 카드 · AI
   ⚠ 이 파일(engine.js)은 결과물이다: src/engine · src/data 를 고치고 node tools/build/build.js
   화면(DOM)을 전혀 쓰지 않는다. 브라우저에서는 window.PA, Node 시뮬레이터에서는 globalThis.PA 로 쓴다. */
(function(root){
'use strict';
/* 난수: 평소엔 Math.random, 퍼즐에선 씨앗을 고정해 항상 같은 결과 */
let RNG=Math.random;
function seedRng(s){let a=s>>>0;RNG=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function unseedRng(){RNG=Math.random;}
const pick=a=>a[Math.floor(RNG()*a.length)];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(RNG()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

