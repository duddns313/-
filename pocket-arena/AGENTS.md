# 포켓 아레나 — 이어서 작업하는 AI에게 (인수인계)

이 파일은 이 폴더를 처음 여는 AI 코딩 도우미(제미나이·안티그래비티 등)를 위한 안내다.
작업을 시작하기 전에 끝까지 읽는다.

## 이 게임은
휴대폰(아이폰, 390×844 화면)에서 하는 포켓몬 컨셉 카드·전략 게임 모음. 빌드 결과는 HTML 한 장과 JS 묶음이다.
모드: 카드 대전(`cb`), 모험(`adv`), 포켓몬 로드(로그라이크, `rg`), 포켓몬 전장(하스스톤 전장식, `bg`),
포커몬(발라트로식, `pk`), 드래프트 아레나(`ar`), 포켓몬 지킴이(격자 전술, `gd`).

## 사용자
- 개발자가 아니다. 답은 **한국어로, 쉽고 짧게**. 전문 용어는 풀어서 말한다.
- 아이폰으로 게임을 해 보고 의견을 준다.

## 꼭 지킬 규칙
1. **포켓몬 컨셉은 절대 바꾸지 않는다.**
2. **챔피언 로드는 바꾸지 않는다.**
3. 이야기·대사는 직접 지어낸 것만 쓴다(다른 작품 문장 베끼기 금지).
4. 카드 글은 카드가 하는 일만 쓴다. 용어 설명에는 규칙만 쓴다(조합 팁 X).
5. 포켓몬 전장: 하스스톤 전장과 다른 새 규칙을 넣을 때는 먼저 사용자에게 묻는다.
6. 모든 모드에 📜 기록 보기와 판 끝 `statLog({m:'모드',...})` 한 줄을 넣는다(자세히는 `CLAUDE.md`).
7. 같은 씨앗(seed)이면 같은 결과가 나와야 한다. 옛 저장도 열려야 한다(새 값에는 기본값을 준다).
8. 화면: 누르는 곳은 44pt 이상, "움직임 줄이기" 설정을 따른다.
   색: 빨강=피해, 초록=얻음, 파랑=막기, 노랑=돈.
9. 퍼즐 정답을 대화에 쓰지 않는다.
10. 사용자 이메일 등 개인 정보를 밖으로 보내지 않는다.

더 자세한 규칙은 `CLAUDE.md`, 개선 계획과 진행 상태는 `docs/IMPROVEMENT_PLAN.md`에 있다.

## 고치는 법 (중요)
- `index.html`, `engine.js`, `rogue.js`, `bg.js`, `poker.js`, `guard.js`는 **빌드 결과물이라 직접 고치지 않는다**.
- `src/`에서 고친 뒤 빌드한다.

```
node tools/build/build.js      # src → index.html, *.js 다시 만들기
node tools/test/quick.js       # 빠른 시험 (몇 분)
node tools/test/regress.js     # 같은 씨앗 결과가 그대로인지 비교
node tools/test/run.js         # 전체 시험 (약 45분, 끝내기 전에 한 번)
```

- 필요한 것: Node.js 20 이상. 화면 시험은 Playwright를 쓴다(`npm i -g playwright && npx playwright install chromium`).
- 새 파일은 `tools/build/manifest.json` 순서에 넣는다. 모든 조각이 한 파일로 이어 붙는다(모듈 문법 없음).
- 숫자 조정값은 모드마다 한곳에 모여 있다: `src/bg/data.js` BG_TUNING, `src/rogue/data.js` RG_TUNING,
  `src/poker/content.js` PK_TUNING, `src/guard/data.js` GD_TUNING.
- 폴더 구조 자세히: `docs/STRUCTURE.md`. 모드별 설계: `docs/` 안의 각 문서.

## 실행해 보기
그림·소리 묶음을 `fetch`로 읽어서, 파일을 더블클릭하면 안 되고 간단한 서버가 필요하다.

```
cd pocket-arena
python3 -m http.server 8080     # → 브라우저에서 http://localhost:8080
```

## 휴대폰으로 하기
지금까지는 Claude의 아티팩트 링크로 했다. 여기서 고친 내용은 그 링크에 자동으로 반영되지 않는다.
폰으로 하려면 GitHub 저장소(`hohyun9301-hub/-`) 설정 → Pages → 브랜치 `pocket-arena` 를 고른다. 그러면 주소는
`https://hohyun9301-hub.github.io/-/pocket-arena/` 가 된다.
(클라우드 저장·기록 쌓기는 아티팩트에서만 되고, 여기서는 폰 안에 저장된다.)

진행 옮기기: 🔊(소리·화면) → 📤 저장 내보내기 → 📁 파일로 받기, 새 주소에서 📥 저장 가져오기 → 📁 파일 열기.
(파일이 안 되면 줄인 코드 `PA2:` 복사·붙여넣기. `src/ui/js/11-sound.js` saveExport/saveImport, 아티팩트에서는 downloads 기능). 시험: `tools/test/savecode.test.js`.

## 마지막 상태 (2026-12-18, v149)
- 개선 계획 1~7단계 마침. 7단계 중 F1·F2·F3·F8·F9 완료, 나머지는 보류(이유는 IMPROVEMENT_PLAN.md).
- 마지막 작업: 전장 "지닌 물건"(6·10라운드 3개 중 1개, `BG_TUNING.on.items`).
- v149: 저장 내보내기·가져오기 (파일 + 줄인 코드).
- 전체 시험 통과 상태.
