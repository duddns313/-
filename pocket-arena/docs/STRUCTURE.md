# 폴더 구조와 고치는 법 (v31)

```
pocket-arena/
  index.html, engine.js   ← 결과물(빌드가 만듦). 직접 고치지 않는다. 아티팩트에 올라가는 건 이 둘 + 아래 그림·소리 묶음
  src/
    engine/   00-head · 01-basics(조사·상성·컨셉) · 02-core(규칙) · 03-skills(트레이너 기술) · 04-ai(AI·계획형 AI) · 05-puzzle · 06-sim-export
    data/     cards(카드 374장+퍼즐 카드) · decks-gyms(스타터·관장·리그·난이도) · adventure(모험 장) · lab(배틀연구소 퍼즐, 설치 도구가 씀)
    ui/       shell.html(뼈대) · css/*.css(화면별 모양) · js/*.js(화면별 코드: 저장·클라우드·포일·미션·골라받기·카드·검색·대전·소리·모험/연구소·홈·팩·도감·덱 편집·첫 실행)
  assets-src/ 포켓몬 그림 원본(정지·움직이는) — 올리지 않음
  sprites/all.json, anim/pack-*.json  ← 그림 묶음(tools/build/assets.js)
  bg/ bgm/ cries/ items/ trainers/    ← 배경·음악·울음소리·아이템·인물
  tools/
    build/    build.js(src → 결과물, --check) · assets.js(그림 묶기) · manifest.json(이어 붙이는 순서)
    test/     run.js(전체) · engine.test.js · e2e.test.js · ai.bench.js(AI 세기 비교)
    recipes/  퍼즐 공장 레시피
    puzzle*.js 퍼즐 공장·검사기 · sim.js 밸런스 시뮬레이터
  drafts/     공장이 만든 퍼즐 초안
  docs/       BALANCE(변경 기록) · PUZZLE_METHOD(퍼즐 제작법) · PUZZLES(연구 노트) · STRUCTURE(이 문서)
```

## 고치는 순서
1. `src/` 에서 고친다 (화면이면 `src/ui/js|css`, 규칙이면 `src/engine`, 카드·관장이면 `src/data`).
2. `node tools/build/build.js` — engine.js · index.html 을 다시 만든다.
3. `node tools/test/run.js` — 빌드 확인(--check) → 엔진 테스트 → 화면 테스트(모든 퍼즐을 정답대로 풀어 봄).
4. 아티팩트에 올린다(engine.js · index.html, 바뀐 묶음 파일).

새 화면·새 파일을 더하면 `tools/build/manifest.json` 순서에 넣는다(이어 붙이는 순서 = 실행 순서).
모든 조각은 한 파일로 이어 붙여지므로, 앞 조각의 변수·함수를 뒤 조각에서 그대로 쓸 수 있다(모듈 문법 없음).
