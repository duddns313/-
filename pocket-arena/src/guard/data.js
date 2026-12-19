/* ============================================================
   포켓몬 지킴이 — 데이터 (설계: docs/GUARD.md)
   인투 더 브리치식 8×8 전투: 적이 칠 곳을 미리 보여 주고, 밀고 당기고 얼려서 마을을 지킨다.
   ============================================================ */
/* 기술. kind:
   melee  옆 칸        proj 직선 첫 번째        lob 직선으로 2칸 이상 떨어진 한 칸(곡사)
   throw  옆 유닛을 내 뒤로 던짐   pull 직선 첫 번째를 1칸 당김
   charge 달려가 처음 닿는 것을 침  line3 앞 3칸   lob2 곡사 + 그 뒤 칸   web 옆 칸에 실 → 다음 차례 강타   beam 한 줄 전부
   push: 'away' 맞은 쪽을 기술 방향으로 / 'out' 맞은 칸 둘레 4칸을 바깥으로 */
const GD_SKILLS={
  brick:{name:'깨트리기',kind:'melee',dmg:2,push:'away',type:'격투',up:{name:'+1 피해',dmg:1}},
  watergun:{name:'물대포',kind:'proj',dmg:1,push:'away',type:'물',up:{name:'+1 피해',dmg:1}},
  rockdrop:{name:'돌떨구기',kind:'lob',dmg:1,push:'out',type:'바위',up:{name:'가운데 +1 피해',dmg:1}},
  seismic:{name:'지구던지기',kind:'throw',dmg:1,type:'격투',up:{name:'+1 피해',dmg:1}},
  gust:{name:'회오리',kind:'pull',dmg:1,type:'비행',up:{name:'+1 피해',dmg:1}},
  bulldoze:{name:'땅고르기',kind:'lob',dmg:2,type:'땅',up:{name:'+1 피해',dmg:1}},
  ember:{name:'불꽃세례',kind:'melee',dmg:1,push:'away',fire:1,type:'불꽃',up:{name:'+1 피해',dmg:1}},
  icebeam:{name:'냉동빔',kind:'proj',dmg:0,freeze:1,type:'얼음',up:{name:'내 옆 칸도 얼림',freeze2:1}},
  sandat:{name:'모래뿌리기',kind:'lob',dmg:1,smoke:1,push:'away',type:'땅',up:{name:'둘레도 밀기',out:1}},
  tbolt:{name:'10만볼트',kind:'proj',dmg:2,type:'전기',up:{name:'+1 피해',dmg:1}},
  tpunch:{name:'번개펀치',kind:'melee',dmg:2,push:'away',type:'전기',up:{name:'+1 피해',dmg:1}},
  magpull:{name:'자력당기기',kind:'pull',dmg:1,type:'전기',up:{name:'+1 피해',dmg:1}},
  psywave:{name:'사이코웨이브',kind:'lob',dmg:1,push:'out',type:'에스퍼',up:{name:'가운데 +1 피해',dmg:1}},
  hypno:{name:'최면술',kind:'proj',dmg:0,freeze:1,type:'에스퍼',up:{name:'내 뒤 칸도 멈춤',freeze2:1}},
  bodyslam:{name:'누르기',kind:'melee',dmg:3,push:'away',type:'노말',up:{name:'+1 피해',dmg:1}},
  /* 적 기술 */
  horn:{name:'돌진',kind:'charge',dmg:1,push:'away',type:'바위'},
  sting:{name:'독침',kind:'proj',dmg:1,type:'독'},
  peck:{name:'쪼기',kind:'melee',dmg:1,type:'비행'},
  seedbomb:{name:'씨폭탄',kind:'lob',dmg:1,type:'풀'},
  stringshot:{name:'실 감기',kind:'web',dmg:3,type:'벌레'},
  dig:{name:'구멍파기',kind:'line3',dmg:1,type:'땅'},
  bubble:{name:'거품광선',kind:'lob2',dmg:1,type:'물'},
  hyper:{name:'파괴광선',kind:'beam',dmg:2,type:'노말'},
};
/* 내 포켓몬 */
const GD_MONS={
  machop:{name:'알통몬',dex:66,type:'격투',hp:3,move:3,sk:'brick',role:'근접'},
  squirtle:{name:'꼬부기',dex:7,type:'물',hp:3,move:3,sk:'watergun',swim:1,role:'직선'},
  geodude:{name:'꼬마돌',dex:74,type:'바위',hp:2,move:3,sk:'rockdrop',role:'곡사'},
  mankey:{name:'망키',dex:56,type:'격투',hp:3,move:4,sk:'seismic',role:'근접'},
  butterfree:{name:'버터플',dex:12,type:'벌레',hp:2,move:4,sk:'gust',flying:1,role:'보조'},
  graveler:{name:'데구리',dex:75,type:'바위',hp:3,move:2,sk:'bulldoze',role:'곡사'},
  charmander:{name:'파이리',dex:4,type:'불꽃',hp:3,move:3,sk:'ember',role:'근접'},
  jynx:{name:'루주라',dex:124,type:'얼음',hp:2,move:3,sk:'icebeam',role:'직선'},
  sandshrew:{name:'모래두지',dex:27,type:'땅',hp:3,move:3,sk:'sandat',role:'곡사'},
  pikachu:{name:'피카츄',dex:25,type:'전기',hp:2,move:4,sk:'tbolt',role:'직선'},
  electabuzz:{name:'에레브',dex:125,type:'전기',hp:3,move:3,sk:'tpunch',role:'근접'},
  magneton:{name:'레어코일',dex:82,type:'전기',hp:3,move:3,sk:'magpull',flying:1,role:'보조'},
  alakazam:{name:'후딘',dex:65,type:'에스퍼',hp:2,move:4,sk:'psywave',role:'곡사'},
  gengar:{name:'팬텀',dex:94,type:'고스트',hp:3,move:3,sk:'hypno',flying:1,role:'보조'},
  snorlax:{name:'잠만보',dex:143,type:'노말',hp:4,move:2,sk:'bodyslam',role:'근접'},
};
const GD_SQUADS=[
  {id:'push',name:'돌격대',mons:['machop','squirtle','geodude'],text:'밀어내기 기본. 적을 밀어 서로 맞게 하거나 물에 빠뜨려요.'},
  {id:'wind',name:'바람대',mons:['mankey','butterfree','graveler'],text:'던지고 당기기. 적을 원하는 칸으로 옮겨요.'},
  {id:'frost',name:'얼음불대',mons:['charmander','jynx','sandshrew'],text:'불·얼음·모래바람으로 공격 자체를 막아요.'},
  {id:'volt',name:'번개대',mons:['pikachu','electabuzz','magneton'],text:'강한 직선·근접 전기와 자력 당기기로 진형을 무너뜨려요.',unlock:{runs:2}},
  {id:'psychic',name:'초능력대',mons:['alakazam','gengar','snorlax'],text:'넓은 곡사 밀기·최면 정지·묵직한 근접 공격으로 지켜요.',unlock:{wins:1}},
];
const GD_CHAL=[
  {n:0,t:'기본 난이도'},
  {n:1,t:'시작 마을 에너지 −1'},
  {n:2,t:'강한 적 등장 확률 +15%'},
  {n:3,t:'2·3막 일반 전투 시작 적 +1'},
  {n:4,t:'기술 강화 비용 ⭐ +1'},
];
/* 폭주한 야생 포켓몬 */
const GD_FOES={
  rhyhorn:{name:'코뿌리',dex:111,type:'바위',hp:4,move:2,sk:'horn'},
  ekans:{name:'아보',dex:23,type:'독',hp:3,move:2,sk:'sting'},
  spearow:{name:'깨비참',dex:21,type:'비행',hp:2,move:4,sk:'peck',flying:1},
  exeggcute:{name:'아라리',dex:102,type:'풀',hp:2,move:3,sk:'seedbomb'},
  spinarak:{name:'페이검',dex:167,type:'벌레',hp:1,move:4,sk:'stringshot'},
  diglett:{name:'디그다',dex:50,type:'땅',hp:3,move:4,sk:'dig',burrow:1,noPush:1},
  krabby:{name:'크랩',dex:98,type:'물',hp:3,move:3,sk:'bubble',swim:1},
  gastly:{name:'고오스',dex:92,type:'고스트',hp:2,move:2,flying:1,aura:'heal'},
  magnemite:{name:'코일',dex:81,type:'전기',hp:2,move:2,flying:1,aura:'guard'},
  /* 지역 대장: 무거움(물·구멍에 안 빠짐) */
  b_rhydon:{name:'거대 코뿌리',dex:111,type:'바위',hp:7,move:2,sk:'horn',dmg:3,massive:1,boss:1},
  b_kingler:{name:'거대 킹크랩',dex:99,type:'물',hp:6,move:3,sk:'bubble',dmg:2,massive:1,boss:1,swim:1},
  b_dugtrio:{name:'거대 닥트리오',dex:51,type:'땅',hp:6,move:4,sk:'dig',dmg:2,massive:1,boss:1,burrow:1,noPush:1},
  b_arbok:{name:'거대 아보크',dex:24,type:'독',hp:6,move:3,sk:'sting',dmg:3,massive:1,boss:1},
  b_gyarados:{name:'거대 갸라도스',dex:130,type:'물',hp:8,move:3,sk:'hyper',massive:1,boss:1,swim:1},
};
const GD_AURA_TEXT={heal:'다른 적이 적 차례마다 1 회복',guard:'다른 적이 받는 피해 −1'};
/* 지도: . 땅  T 숲  s 모래  M 바위  ~ 물  # 구멍  L 용암  H 집  C 포켓몬센터
   적은 위쪽 4줄에서 나오고, 내 포켓몬은 5~7번째 줄의 빈 땅에 놓는다. */
const GD_REGIONS={
  forest:{name:'상록숲',act:1,bg:'forest',boss:'b_rhydon',pool:{rhyhorn:3,ekans:3,spearow:2,exeggcute:2,spinarak:1},maps:[
    ['..T...M.','.T..T...','....T..T','T..H....','..H..TH.','.M...H..','...H...T','T.....H.'],
    ['.M..T...','...T...M','.T...T..','..H.H...','T.....HT','..HT....','.H...H..','....T...'],
    ['T..M...T','..T..T..','M.......','..H.T.H.','.H..H...','...T..HT','T.H.....','...C...T']]},
  sea:{name:'갈색 해안',act:1,bg:'beach',boss:'b_kingler',pool:{krabby:3,ekans:2,spearow:3,rhyhorn:2,gastly:1},maps:[
    ['~~..M...','~...T..~','..~....~','.H..H.~~','..H...H~','~...H...','~~.H..H.','~~~.....'],
    ['...~~...','.M.~~.T.','........','H.H..H.~','......H~','.H..~~..','..H.~~H.','.C......'],
    ['~......~','~.M..M.~','........','..H..H..','.~~..~~.','.H....H.','...HH...','~......~']]},
  desert:{name:'모래 계곡',act:2,bg:'desert',boss:'b_dugtrio',pool:{diglett:3,rhyhorn:2,ekans:2,exeggcute:2,magnemite:1,spinarak:1},maps:[
    ['s..M..s.','..s...M.','.s..s..s','..H..H..','s...H..s','.H.s..H.','...H....','s......s'],
    ['..M..M..','s......s','..s..s..','.H.HH.H.','........','s.H..H.s','...ss...','..C.....'],
    ['M..s...M','..s..s..','s......s','..H.H...','..M..H.s','.H...H..','s..H....','...s..s.']]},
  snow:{name:'얼음 골짜기',act:2,bg:'icecave',boss:'b_arbok',pool:{spearow:2,krabby:2,ekans:2,spinarak:2,exeggcute:2,gastly:1},maps:[
    ['..#..M..','.##.....','......#.','.H..H.##','...H....','#.H..H..','#....H..','..M.....'],
    ['M......M','..#..#..','..#..#..','H..HH..H','........','.H.##.H.','...##...','.C....M.'],
    ['...M....','#......#','##.MM.##','..H..H..','........','.H.H.H..','#......#','##....##']]},
  volcano:{name:'불꽃 산',act:3,bg:'volcanocave',boss:'b_gyarados',pool:{rhyhorn:3,diglett:2,ekans:2,spearow:2,krabby:1,spinarak:1,gastly:1,magnemite:1},maps:[
    ['L..M...L','LL...T.L','........','.H..H.M.','..H...H.','M...H...','.H....HL','....M.LL'],
    ['..LL..M.','..LL....','M......L','.H.H.H.L','........','..H..H..','.H.MM.H.','...C....'],
    ['L.M..M.L','........','..L..L..','.H.HH.H.','........','H.M..M.H','..H..H..','L......L']]},
};
const GD_ACTS=[['forest','sea'],['desert','snow'],['volcano']];
/* 보너스 목표: 하나에 별 1 */
const GD_BONUS={
  kill:{text:n=>`적 ${n}마리 쫓아내기`},
  mydmg:{text:()=>'내 포켓몬이 받은 피해 3 이하'},
  town:{text:()=>'마을 피해 1 이하'},
  block:{text:()=>'등장 3번 막기'},
  center:{text:()=>'포켓몬센터 지키기 (에너지 +1)'},
  alpha:{text:()=>'강한 적 모두 쫓아내기'},
};
/* 레벨: 쫓아낸 적의 최대 체력만큼 경험치 */
const GD_LV=[5,14,28];
const GD_PERKS={hp:{name:'체력 +2',text:'최대 체력 +2'},move:{name:'이동 +1',text:'이동 +1칸'},power:{name:'기술 +1',text:'기술 피해 +1'},shield:{name:'방어막',text:'전투 첫 턴에 방어막'}};
const GD_RULES={turns:4,energy:7,energyMax:7,resist:15,maxFoes:7,spirit:2,
  /* 막마다 [처음 적 수, 적 차례 1·2·3번째에 나오는 수], 강한 적 확률 */
  act:[{start:3,spawn:[1,2,1],alpha:0},{start:3,spawn:[2,2,1],alpha:.25},{start:4,spawn:[2,2,1],alpha:.4}],
  boss:{start:2,spawn:[1,1,1]},
  shop:{energy:1,upgrade:2}};
/* 조정값 한곳(E2): 규칙 숫자는 GD_RULES, 레벨은 GD_LV, 끝 보상 코인은 coin. 값은 옮기기 전과 같아요 */
const GD_TUNING={rules:GD_RULES,lv:GD_LV,
  coin:{battle:10,win:100,star:5}}; /* 끝 보상: 이긴 전투×10 + 완주 100 + 별×5 */
/* (F8) 보너스 목표를 이루면 ⭐ 별 1 대신 📈 모두 경험치 +bonusXp를 고를 수 있음(원정이 끝나는 전투는 그대로 별). GD_TUNING.on.bonusPick */
GD_TUNING.on={bonusPick:true};GD_TUNING.bonusXp=3;
