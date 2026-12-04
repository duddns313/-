// 2장 1막만 다시: 피카츄 혼자서는 바위·땅에게 피해를 못 줘서 판이 안 나옴(핵심 0개) → 1장에서 합류한 지우의 피죤을 같이 낸다.
// 피카츄(근성)는 맞으면서 버티는 역할, 피죤은 비행 공격으로 실제 피해. 피카츄는 살아 있어야 함.
const base=require('./pewter.js');const st=JSON.parse(JSON.stringify(base.stages[0],(k,v)=>typeof v==='function'?undefined:v));
st.wide.base.me.board=[{id:'story_pikachu'},{id:'story_pidgeotto'}];
st.wide.handPool=['quickattack','gust','harden','roar','stringshot','helpinghand','mv_follow','mv_substitute','ep_cover','powertrick','mv_reversal'];
st.wide.foePool=['geodude','sandshrew','diglett','onix',{id:'geodude',hp:4},{id:'sandshrew',atk:3},{id:'graveler',hp:5}];
st.wide.mana=[1,2,3,4];
st.wide.fix=s=>new Set(s.me.hand).size===s.me.hand.length;
module.exports={chapter:'pewter-p1',stages:[st]};
