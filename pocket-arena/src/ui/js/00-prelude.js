(()=>{
'use strict';
const $=s=>document.querySelector(s);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
const NOSHAKE=()=>REDUCED||document.body.classList.contains('calm'); // 화면 흔들림 끄기(설정) 또는 기기 설정
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));

/* 규칙 · 카드 · AI는 engine.js (window.PA) 에 있다. 여기는 화면과 저장만 다룬다. */
const PA=window.PA;
const {J,TYPE_COLOR,CHART,typeMod,CONCEPTS,conceptOf,POKEMON,TRAINERS,CARDS,COLLECTIBLE,STORY_CARDS,KIND_NAME,KIND_COLOR,RARITY,RORDER,KW,STATUS_HELP,cardText,maxCopies,STARTERS,GYMS,
  MAX_BOARD,START_HP,typeOf,atkOf,maxHpOf,hpOf,has,canAttack,findUnit,parseT,newGame,startTurn,playCheck,playCard,exchangeCheck,exchange,EXCHANGE_COST,
  attackTargets,attack,previewMod,aiNextAction,doAction}=PA;
let G=null; // 지금 대전 상태 (PA.G 와 같은 객체)
const chip=t=>`<span class="chip" style="background:${TYPE_COLOR[t]||'#888'}">${t}</span>`;

