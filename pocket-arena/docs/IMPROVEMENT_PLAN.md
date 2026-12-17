# 포켓 아레나 개선 계획

상태: [대기] [진행] [완료] [보류] [멈춤]
끊기면 이 파일을 다시 읽고 [진행] 또는 첫 [대기] 항목부터 이어간다.

## 지키는 것 (지시보다 먼저)
- **포켓몬 컨셉은 절대 바꾸지 않는다** (사용자 지시). 포켓몬 이름·타입·기술 이름·관장/트레이너 이름은 그대로 둔다.
  - 지시의 "인물은 이름 대신 역할명으로만"은 **새로 만드는 화면 글**에만 적용한다. 기존 관장·트레이너 이름은 바꾸지 않는다.
- 챔피언 로드는 바꾸지 않는다 (CLAUDE.md).
- 카드 글은 카드가 하는 일만, 용어 설명은 규칙만 (CLAUDE.md).
- 모든 모드: 📜 기록 + `statLog` (CLAUDE.md).

## 시험 방식
- 항목마다: 빌드(`node tools/build/build.js`) + 빠른 시험(engine·rogue·arena·guard·bg·poker·bg-drag·poker-ui test) + A3 이후 회귀 비교.
- `tools/test/run.js` 전체(퍼즐 e2e 포함, 약 20분)는 **단계가 끝날 때** 복사본에서 돌린다.
- 화면: Playwright 390×844 스크린샷 + 콘솔 오류 0.

---

## 1단계. 안전장치
- [완료] A1 저장 안전장치
- [완료] A2 오류가 나도 홈으로
- [완료] A3 회귀 검사 틀
- [완료] A4 모드 화면 열기·닫기 (전장·로드)
- [완료] A5 공통 부품 추출

## 2단계. 공통 UI
- [완료] B1 공통 위쪽 바
- [대기] B2 알림 띠
- [대기] B3 홈 모드 허브
- [대기] B4 화면 전환
- [대기] B5 전투 속도 하나
- [대기] B6 색과 아이콘

## 3단계. 모드별 화면
- [대기] C1 전장 전투 읽기
- [대기] C2 전장 상점
- [대기] C3 전장 상대와 결과
- [대기] C4 지킴이 조작
- [대기] C5 지킴이 읽기
- [대기] C6 로드 전투 읽기
- [대기] C7 로드 조작
- [대기] C8 나머지 모드

## 4단계. 재미 연출
- [대기] G1 축하 순간
- [대기] G2 판 끝 되짚기
- [대기] G3 게임이 알아봐 주기
- [대기] G4 판 시작에 계획할 거리
- [대기] G5 포커 모드 점수 세기

## 5단계. 경제와 기록
- [대기] D1 기록판과 결과 연출
- [대기] D2 빠진 모드 일일 미션 (⏸)
- [대기] D3 로드 보상과 해금 막대 (⏸)

## 6단계. 측정과 정리
- [대기] E1 측정 보고서 (⏸)
- [대기] E2 숫자 한곳에

## 7단계. 재미 규칙 후보 (⏸, 고른 것만)
- [대기] F1~F10

---

## 항목별 계획

### A1 저장 안전장치
- 읽은 파일: `src/ui/js/01-save.js`(load/save), `02-cloud.js`(cloudPush/cloudWrite/cloudMark/adoptSave/cloudInit, migrate, statLog).
- 지금: `save()`가 localStorage 실패를 `catch(e){}`로 삼킴. 변환은 `load()` 안 몇 줄 + `migrate()`(basicV 기준). 버전 필드 없음.
- 바꿀 것: `SAVE.sv`(저장 버전, 없으면 0)와 `MIGRATIONS=[0→1]` 목록. 0→1 안에 load()의 clears/pack 보정 + migrate() 앞부분을 그대로 옮김. 기존 `migrate()` 이름은 남겨 둠(adoptSave가 부름).
- 더 높은 버전 저장은 읽기 전용(`SAVE_RO`) + ⚠, save()가 localStorage/클라우드에 쓰지 않음.
- 저장 모으기: `save()`는 0.3초 모아 `saveNow()`. `visibilitychange`(hidden)·`pagehide`에서 즉시. 보상 직후용 `saveNow()`.
- ⚠ 표시: 기존 `#cCloud` 자리 재사용(`UI.saveWarn`). 같은 실패 한 번만, 다음 성공 때 사라짐.
- 깨진 판: `UI.checkRuns()` — 로드(SAVE.run? → rogue run), 전장, 포커, 드래프트, 지킴이의 번호를 데이터와 대조. 없으면 `SAVE.broken`(최대 3)로 옮기고 그 판을 지움.
- 상한: `LIMITS={statQ:500, ...}` 한 곳 + `trimLogs()`.
- 깨질 수 있는 곳: save() 호출 직후 localStorage를 바로 읽는 시험(e2e). → 시험이 쓰는 경로는 `saveNow` 사용/확인.
- 결과: 새 파일 `src/ui/js/01a-savekit.js`(SAVE_VER, LIMITS, MIGRATIONS, upgradeSave, checkRuns, trimLogs). `tools/test/save.test.js` 67개 통과(샘플 3종, 두 번 변환 같음, 높은 버전 읽기 전용, 깨진 판 5종). 브라우저: 쓰기 실패 흉내 → ⚠, 성공 → 사라짐. 소리·화면 시트에 "저장 66KB".
- 지시와 다른 점: 기존 migrate()는 켤 때마다 돌았지만 조건이 모두 "한 번만" 성격이라 0→1 안에 넣어도 결과 같음. 빠른 시험용 `tools/test/quick.js` 추가.

### A2 오류가 나도 홈으로
- 읽은 것: `showHome`(14-home), `openLayer/closeLayer/toast`(10-layer), `statLog`(02-cloud).
- 새 파일 `src/ui/js/09a-ui.js`: 이름공간 `UI` 시작. `UI.fatal`(error·unhandledrejection) → saveNow → closeLayer → showHome → `UI.band` 한 줄. 3초 안에 또 나면 한 번만, 홈 복귀가 실패하면 더 시도 안 함.
- 오류 요약은 statLog `{m:'err',msg,st,mode}` (주소는 지움, 판당 최대 5줄).
- 빈 catch 7곳에 console.warn (sprites/items/trainers fetch, 전투 기록·설문·모험 기록 업로드, AudioContext). 애니메이션 `.finished.catch`·오디오 `play().catch`는 정상 취소라 그대로 둠.
- 결과: 로드 전투 중 `__arena.devCrash()` → 홈, 코인 같음, err 2줄(동기·비동기) 기록.

### A3 회귀 검사 틀
- `tools/test/regress.js` (`save` = 기준 저장, 인자 없음 = 비교, `--only bg,rg`). 기준: `tools/test/regress.base.json`.
- 규칙 파일만 vm으로 읽고, **Math.random도 판마다 씨앗 고정**(엔진이 평소 쓰는 난수까지 같게).
- 판 수: 메인 대전 AI끼리 500 · 드래프트 120 · 전장 200 · 로드 204(시작 동료 6 × 34, 3막 고정 전투 묶음) · 포커 60 · 지킴이 18(대 3 × 6). 합계 약 2분.
- 자동 플레이어는 규칙 쪽에 새로 만들지 않고 기존 시뮬(`rogue.sim.js` autoTurn, `guard.sim.js` playRun)에서 그대로 떼어 씀 → 규칙 파일 변경 없음.
- 기준 저장 후 비교 두 번: 둘 다 "전부 같음". 흔들림 없음.
- 이후 "회귀 비교" = `node tools/test/regress.js`.

### A4 모드 화면 열기·닫기
- `09a-ui.js`: `UI.openMode(이름, 닫을 때 할 일)` / `UI.closeMode()` / `UI.later·every·raf·on·wait` / `UI.timerCount()`(개발용).
- 로드(`rogueHome`)·전장(`bgHome`)만 옮김: 두 파일의 setTimeout 17곳 → `UI.later`, `rgWait`/`bgWait` → `UI.wait`. `showHome` 첫 줄에서 `UI.closeMode()`.
- 닫을 때 남은 기다림은 풀지 않고 버림(풀면 사라진 화면을 건드려 오류 → A2가 홈으로 보내는 문제). 닫을 때 RGbusy/BGbusy 풀기.
- 결과: 전장 전투 재생 도중(타이머 1개) 홈 → 0개 → 로드 열기 0개. 회귀 비교 전부 같음.

### A5 공통 부품 추출
- 새 파일 `src/ui/js/09b-ui-parts.js`(빌드 목록에서 모드 화면보다 앞): `UI.shake`, `UI.float`, `UI.logSheet`, `UI.resultSheet`, `UI.calm`(동작 줄이기 확인 한 곳).
- 껍데기로 바꾼 것: `shake`(카드 대전), `rgShake`, `shakeEl`(팩) / `floatText`, `pkFloat`, `gdFloat`의 글자 / `rgLogSheet`, `bgLogSheet`, `pkLogSheet`, `arLogSheet`, `gdLogSheet` / 결과 창 `arResult`, `gdAfter`. 모드별 차이(탭 이름, 빈 글, 맨 아래로 내리기 등)는 인자로.
- 결과: 7가지 기록 창(빈 기록 포함) 전후 HTML 완전히 같음, 스크린샷은 창 영역 같음(차이는 뒤 홈 배경 애니메이션뿐). 회귀 비교 전부 같음.
- 나머지 결과 창(전장·포커·로드·카드 대전)은 C8에서 옮김.

### B1 공통 위쪽 바
- `UI.top({chips,title,head,menu,back,lose})` + `UI.bindTop(R,back)`: ←(44×44) · 가운데 숫자 칩 2~3개 또는 제목 · ⚙(메뉴 시트). 칩 숫자가 바뀌면 오르면 초록·내리면 빨강으로 잠깐 커짐(동작 줄이기면 없음). 잃는 동작은 두 번 눌러 확정(빨간 테두리, 2초).
- 옮긴 것:

| 모드 | 칩 | ⚙ 메뉴로 옮긴 것 |
|---|---|---|
| 로드 | ❤️체력 · 🪙코인 · 🗺️막/층 | 📜 전투 기록, 🃏 덱, 📖 도감, 소리 (덱·유물 줄은 바 아래 그대로) |
| 전장 | ❤️체력(+🛡️) · 🪙골드 · 라운드 | 📜 전투 기록, ❓ 규칙, 소리 (도전 🔥은 메뉴 머리말) |
| 포커몬 | 🏅배지/8 · 💰돈 | 🎒 판 정보, 📜 기록, 🃏 족보, 소리 |
| 드래프트 | 제목 | 📜 전투 기록, 소리 |
| 지킴이 | 전투: ⚡에너지 · 🕐턴 · ⭐별 / 그 밖: 제목 | 📜 전투 기록, ❓ 규칙, 소리 |
| 모험·연구소 | 단계 이름(+🕐턴) | ↺ 다시(두 번 눌러), 💡 힌트, 📜 규칙, 소리. ←는 두 번 눌러 나가기 |

- 모드 첫 화면·하위 화면(가방 고르기, 도감, 챌린지, 트레이너 고르기)은 제목형. 결과 화면·전장 전투 재생 바(배속·넘기기)는 그대로.
- 결과: 빠른 시험 통과(포커 화면 시험은 새 바 버튼으로 바꿈), 회귀 비교 전부 같음.

---

## 다음 후보
(작업 중 보인 다른 개선거리 — 이번엔 고치지 않음)
- 전장: 전투 재생 도중 나가면 그 라운드 전투 기록(flogs)이 남지 않음 (원래부터).
- 21-bg-drag.js 의 끌기 중 window 이벤트·requestAnimationFrame 은 아직 UI.on/UI.raf 로 안 옮김(끌기가 끝나면 스스로 정리됨).
- 44pt보다 작은 누름 칸(B1 때 본 것): 로드 덱 칩·유물 줄, 전장 로비 트레이너 칸, 모험 규칙 칩, 포커 동료/도구 칸 일부.
- 로드 전투의 📜 버튼이 `onclick=rgLogSheet`라 이벤트가 인자로 들어가 "기록 없음"이 뜰 수 있음 (원래부터).
