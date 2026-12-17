/* ---------- 겹창 ---------- */
function openLayer(html,cls=''){
  const L=$('#layer');L.innerHTML=`<div class="veil ${cls}">${html}</div>`;
  const v=L.querySelector('.veil');v.addEventListener('click',e=>{if(e.target===v&&!cls.includes('lock'))closeLayer();});
  L.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeLayer);return L;
}
function closeLayer(){$('#layer').innerHTML='';}
/* (B2) 그냥 알림 → 위쪽 띠. 꼭 멈춰 봐야 하는 것만 toastBox(확인 창) */
function toast(msg,kind){UI.band(msg,kind||'info',{html:1});}
function toastBox(msg){openLayer(`<div class="sheet"><p>${msg}</p><div class="btns"><button type="button" class="btn" data-close>확인</button></div></div>`);}
function rulesHTML(){
  return `<div class="rules">
    <div>상대 트레이너의 <b>체력 30</b>을 먼저 0으로 만들면 이겨요.</div>
    <div><b>트레이너 기술</b>: 2마나, 한 턴에 1번. 덱의 주력 컨셉 포켓몬이 필드에 있어야 쓸 수 있고, 그 포켓몬을 돕는 기술이에요. 마나가 남을 때 활용하세요.</div>
    <div>매 턴 <b>마나</b>가 1씩 늘어나요(최대 10). 카드 왼쪽 위 숫자만큼 마나를 써요.</div>
    <div>포켓몬은 <b>낸 다음 턴부터</b> 공격할 수 있어요. 공격하면 서로의 공격력만큼 피해를 주고받아요.</div>
    <div><b>진화</b> 카드는 필드의 진화 전 포켓몬 위에 내요. 받은 피해와 공격 가능 여부는 이어져요. 진화 전 포켓몬이 필드에 없으면 <b>교환</b>(마나 1, 턴당 1번)으로 진화 카드를 덱에 되돌리고 덱에서 진화 전 포켓몬을 가져올 수 있어요.</div>
    <div>첫 손패에는 기본 포켓몬이 꼭 1장 이상 들어와요.</div>
    <div><b>타입 상성</b>: 공격하는 쪽의 타입이 효과가 굉장하면 피해 +1. 공격할 대상 위에 표시돼요.</div>
    <div><b>도발</b> 상대는 이 포켓몬부터 공격 · <b>신속</b> 낸 턴에 바로 공격 · <b>튼튼함</b> 첫 피해 무시 · <b>맹독</b> 싸워서 피해를 입힌 포켓몬을 쓰러뜨림 · <b>근성</b> 피해를 받고 살아남으면 공격력 +1 · <b>냉기</b> 싸워서 피해를 입힌 포켓몬을 얼림 · <b>잠복</b> 공격하기 전까지 대상으로 지정되지 않음 · <b>강철몸</b> 받는 피해 -1 · <b>연속공격</b> 한 턴에 2번 공격</div>
    <div><b>❄ 얼음</b> 얼어붙은 포켓몬은 주인의 다음 턴에 공격할 수 없어요 · <b>🛡 방어막</b> 트레이너가 받는 피해를 먼저 막아요 · <b>마나 성장</b> 최대 마나가 늘어나요</div>
    <div><b>등장</b>은 낼 때, <b>기절 시</b>는 쓰러질 때 효과가 나와요. <b>"~할 때마다"</b> 능력은 그 포켓몬이 필드에 있는 동안 계속 발동해요.</div>
    <div><b>화상</b>: 불꽃 포켓몬이 상대 트레이너를 공격하면 피해 +1.</div>
    <div><b>난이도</b>: ★1 쉬움(관장 체력 20) · ★2 보통 · ★3 어려움(관장 덱에 핵심 카드) · ★4 마스터(★3 + 관장 방어막 5, 카드 1장 더).</div>
    <div><b>트레이너 카드</b>: 아이템은 자유롭게, <b>서포터</b>는 한 턴에 1장만, <b>도구</b>는 포켓몬마다 1개. <b>경기장</b>은 양쪽에 모두 적용되고 새 경기장이 나오면 바뀌어요.</div>
    <div>손패는 10장까지. 덱이 비면 뽑을 때마다 피해가 1, 2, 3… 커져요.</div>
    <div>나중에 시작하는 쪽은 카드 1장과 <b>동전</b>(이번 턴 마나 +1)을 더 받아요.</div>
  </div>`;
}
const showRules=()=>openLayer(`<div class="sheet"><h3>규칙</h3>${rulesHTML()}<div class="btns"><button type="button" class="btn" data-close>닫기</button></div></div>`);

/* ============================================================
   화면: 대전
   ============================================================ */
