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
/* ============================================================
   포켓몬 지킴이 엔진 — window.GD (화면 없음 · Node 시뮬레이터에서도 씀)
   전투(B)와 원정(run)은 JSON으로 저장할 수 있는 순수 데이터. 난수는 B.rs / run.rs 씨앗으로만.
   차례 순서(인투 더 브리치): 불 → 회복 오라 → 적 공격(번호 순) → 새 적 등장 → 적 이동·예고 → 내 차례
   ============================================================ */
(function(root){
'use strict';
const S=GD_SKILLS,M=GD_MONS,F=GD_FOES,R=GD_RULES,W=8,H=8;
const DIRS=[[0,-1],[1,0],[0,1],[-1,0]],DIRN=['위','오른쪽','아래','왼쪽'];
const inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
function rng(o){o.rs=o.rs+0x6D2B79F5|0;let t=Math.imul(o.rs^o.rs>>>15,1|o.rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
const pick=(o,a)=>a[Math.floor(rng(o)*a.length)];
const wpick=(o,obj)=>{const e=Object.entries(obj),t=e.reduce((s,[,w])=>s+w,0);let x=rng(o)*t;for(const[k,w]of e){x-=w;if(x<0)return k;}return e[0][0];};
const CH=()=>root.PA&&root.PA.CHART;
const superEff=(a,d)=>{const c=CH()&&CH()[a];return !!(c&&c[0].includes(d));};
const defOf=u=>u.side==='me'?M[u.k]:F[u.k];
const nameOf=u=>(u.alpha?'강한 ':'')+defOf(u).name;
const josa=(w,a,b)=>{const c=w.charCodeAt(w.length-1)-0xAC00;return c<0||c>11171||c%28===0?b:a;};

/* ---------- 판 · 칸 ---------- */
const TK={'.':'g','T':'forest','s':'sand','M':'rock','~':'water','#':'chasm','L':'lava','H':'house','C':'center'};
const tile=(B,x,y)=>B.tiles[y*W+x];
const isBld=t=>t.k==='house'||t.k==='center';
const blocks=t=>t.k==='rock'||t.k==='ruin'||isBld(t);
const liquid=t=>t.k==='water'||t.k==='lava'||t.k==='chasm';
const alive=u=>!u.gone&&!u.off;
const unitAt=(B,x,y)=>B.units.find(u=>alive(u)&&u.x===x&&u.y===y);
const foes=B=>B.units.filter(u=>u.side==='foe'&&alive(u));
const mine=B=>B.units.filter(u=>u.side==='me'&&!u.gone);
function log(B,t){B.log.push(t);}
function fx(B,e){B.fx.push(e);}

/* ---------- 유닛 만들기 ---------- */
function mkFoe(B,k,x,y,alpha){const d=F[k];const u={id:++B.uid,side:'foe',k,x,y,hp:d.hp+(alpha?2:0),max:d.hp+(alpha?2:0),alpha:alpha?1:0,st:{},intent:null};B.units.push(u);return u;}
function mkMe(B,m,i){const d=M[m.k];const u={id:++B.uid,side:'me',k:m.k,mi:i,x:-1,y:-1,hp:Math.max(1,m.hp),max:m.max,move:d.move+(m.perks.move||0),st:{},off:1};
  if(m.perks.shield)u.st.shield=1;B.units.push(u);return u;}
const moveOf=u=>u.side==='me'?u.move:F[u.k].move;
const flying=u=>!!defOf(u).flying&&!u.st.ice;
const swims=u=>!!defOf(u).swim;
const massive=u=>!!defOf(u).massive;
function skillOf(B,u){const d=defOf(u);if(!d.sk)return null;const s=Object.assign({},S[d.sk]);
  if(u.side==='foe'){if(d.dmg)s.dmg=d.dmg;if(u.alpha)s.dmg=(s.dmg||0)+2;}
  else{const m=B.mons&&B.mons[u.mi];if(m){if(m.up&&s.up){if(s.up.dmg)s.dmg=(s.dmg||0)+s.up.dmg;if(s.up.freeze2)s.freeze2=1;if(s.up.out)s.out=1;}if(m.perks.power&&(s.dmg>0||s.kind!=='pull'))s.dmg=(s.dmg||0)+m.perks.power;}}
  return s;}

/* ---------- 피해 ---------- */
function auraGuard(B,u){return u.side==='foe'&&!F[u.k].aura&&foes(B).some(f=>f!==u&&F[f.k].aura==='guard');}
function calm(B,u,why,src){u.gone=1;u.intent=null;B.st.kills++;if(u.alpha)B.st.alphaKills++;
  log(B,`${nameOf(u)}${josa(nameOf(u),'이','가')} ${why||'진정해서 달아났다'}.`);fx(B,{t:'calm',x:u.x,y:u.y,id:u.id});
  if(src&&src.side==='me'){B.xp[src.mi]=(B.xp[src.mi]||0)+u.max;}}
function down(B,u){u.down=1;u.hp=0;u.spirit=R.spirit;u.st={};log(B,`${nameOf(u)}${josa(nameOf(u),'이','가')} 쓰러졌다! (2번 더 맞으면 야생으로 돌아가요)`);fx(B,{t:'down',x:u.x,y:u.y,id:u.id});}
function lose(B,u){u.gone=1;u.lost=1;log(B,`${nameOf(u)}${josa(nameOf(u),'이','가')} 야생으로 돌아갔다…`);fx(B,{t:'lost',x:u.x,y:u.y,id:u.id});}
/* 유닛 하나에 피해. o: {src,type,bump} → 실제로 깎인 체력 */
function hurt(B,u,dmg,o={}){
  if(!alive(u))return 0;
  if(u.down){if(dmg>0){u.spirit--;fx(B,{t:'hit',x:u.x,y:u.y,n:0});if(u.spirit<=0)lose(B,u);}return 0;}
  if(u.st.burrow){log(B,`${nameOf(u)}${josa(nameOf(u),'은','는')} 땅속이라 맞지 않았다.`);return 0;}
  if(u.st.ice&&dmg>0){u.st.ice=0;log(B,`${nameOf(u)}의 얼음이 깨졌다.`);fx(B,{t:'thaw',x:u.x,y:u.y});return 0;}
  if(u.st.shield&&dmg>0){u.st.shield=0;log(B,`${nameOf(u)}의 방어막이 막았다.`);fx(B,{t:'shield',x:u.x,y:u.y});return 0;}
  let d=dmg;if(d>0&&o.type&&superEff(o.type,defOf(u).type))d++;if(d>0&&auraGuard(B,u))d--;
  if(d<=0)return 0;
  u.hp-=d;fx(B,{t:'hit',x:u.x,y:u.y,n:d});if(u.side==='me')B.st.myDmg+=d;
  if(u.hp<=0){if(u.side==='foe')calm(B,u,null,o.src);else down(B,u);}
  else if(defOf(u).burrow&&u.side==='foe'){u.st.burrow=1;u.intent=null;log(B,`${nameOf(u)}${josa(nameOf(u),'이','가')} 땅속으로 숨었다.`);}
  return d;}
/* 건물 한 칸에 공격 */
function hitBld(B,x,y,why){const t=tile(B,x,y);
  if(t.ice){t.ice=0;log(B,'얼음이 집을 지켜 줬다.');fx(B,{t:'thaw',x,y});return;}
  if(t.shield){t.shield=0;log(B,'방어막이 집을 지켜 줬다.');fx(B,{t:'shield',x,y});return;}
  if(rng(B)*100<R.resist){log(B,'집이 튼튼해서 버텨 냈다!');fx(B,{t:'resist',x,y});return;}
  const c=t.k==='center';t.k='ruin';t.hp=0;B.energy=Math.max(0,B.energy-1);B.st.town++;if(c)B.st.centerLost=1;
  log(B,`${c?'포켓몬센터가':'집이'} 부서졌다! 마을 에너지 −1 (${B.energy})`);fx(B,{t:'bld',x,y});
  if(B.energy<=0){B.over='lose';log(B,'마을 에너지가 바닥났다…');}}
/* 칸 하나에 공격: 유닛·건물·지형. o:{src,type,dmg,fire,freeze,smoke,push(방향),pull(방향)} */
function hitTile(B,x,y,o){if(!inb(x,y))return;const t=tile(B,x,y),u=unitAt(B,x,y),dmg=o.dmg||0;
  if(u){const sh=u.st.shield&&!u.down;hurt(B,u,dmg,o);
    if(alive(u)&&!u.down){
      if(sh&&dmg<=0&&(o.fire||o.freeze)){u.st.shield=0;log(B,`${nameOf(u)}의 방어막이 막았다.`);}
      else if(!sh){
        if(o.fire&&defOf(u).type!=='불꽃'){u.st.fire=1;u.st.ice=0;log(B,`${nameOf(u)}에게 불이 붙었다.`);}
        if(o.freeze&&defOf(u).type!=='얼음'){u.st.ice=1;u.st.fire=0;u.intent=null;log(B,`${nameOf(u)}${josa(nameOf(u),'이','가')} 얼었다.`);fx(B,{t:'ice',x,y});}}}
    if(alive(u)&&o.push!=null)push(B,u,o.push,o);
    if(alive(u)&&o.pull!=null)push(B,u,o.pull,o);
  }else if(isBld(t)){if(o.freeze){t.ice=1;log(B,'집이 얼음에 덮였다.');}else if(dmg>0)hitBld(B,x,y);}
  else if(t.k==='rock'){if(dmg>0){t.hp--;fx(B,{t:'rock',x,y});if(t.hp<=0){t.k='g';log(B,'바위가 무너졌다.');}}}
  if(t.k==='forest'&&(dmg>0||o.fire)){t.k='g';t.fire=1;log(B,'숲에 불이 붙었다.');}
  else if(t.k==='sand'&&dmg>0){t.k='g';t.smoke=1;log(B,'모래바람이 일었다.');}
  if(o.fire&&t.k==='g'){t.fire=1;t.smoke=0;}
  if(o.smoke&&!isBld(t)){t.smoke=1;t.fire=0;fx(B,{t:'smoke',x,y});}
  if(o.freeze&&t.fire){t.fire=0;}}
/* 밀기 1칸 */
function push(B,u,dir,o={}){if(!alive(u)||defOf(u).noPush||u.st.burrow)return;
  const[dx,dy]=DIRS[dir],nx=u.x+dx,ny=u.y+dy;
  if(u.down){/* 쓰러진 포켓몬도 밀린다 */}
  if(!inb(nx,ny)){hurt(B,u,1,{bump:1});fx(B,{t:'bump',x:u.x,y:u.y});return;}
  const b=unitAt(B,nx,ny),t=tile(B,nx,ny);
  if(b){log(B,`${nameOf(u)}${josa(nameOf(u),'과','와')} ${nameOf(b)}${josa(nameOf(b),'이','가')} 부딪혔다.`);hurt(B,u,1,{bump:1});hurt(B,b,1,{bump:1});fx(B,{t:'bump',x:u.x,y:u.y});return;}
  if(blocks(t)){log(B,`${nameOf(u)}${josa(nameOf(u),'이','가')} ${t.k==='rock'?'바위':t.k==='ruin'?'무너진 집':'집'}에 부딪혔다.`);hurt(B,u,1,{bump:1});if(isBld(t))hitBld(B,nx,ny);else if(t.k==='rock'){t.hp--;if(t.hp<=0)t.k='g';}fx(B,{t:'bump',x:u.x,y:u.y});return;}
  fx(B,{t:'push',id:u.id,from:[u.x,u.y],to:[nx,ny]});u.x=nx;u.y=ny;if(u.st.ice){u.st.ice=0;}if(u.st.web){u.st.web=0;}
  enter(B,u);}
/* 칸에 들어섰을 때 */
function enter(B,u){if(!alive(u))return;const t=tile(B,u.x,u.y);
  if(liquid(t)&&!flying(u)&&!massive(u)){
    if(t.k==='chasm'){if(u.side==='foe'){calm(B,u,'구멍에 빠져 달아났다');return;}
      if(!u.down)down(B,u);u.off=1;log(B,`${nameOf(u)}${josa(nameOf(u),'은','는')} 구멍에 빠져 이번 전투에서 빠졌다.`);return;}
    if(u.side==='foe'&&!swims(u)){calm(B,u,t.k==='lava'?'용암을 피해 달아났다':'물에 빠져 달아났다');return;}
  }
  if((t.k==='water')&&u.st.fire)u.st.fire=0;
  if((t.k==='lava'||t.fire)&&!flying(u)&&defOf(u).type!=='불꽃'&&!u.down&&!u.st.fire){u.st.fire=1;log(B,`${nameOf(u)}에게 불이 붙었다.`);}}

/* ---------- 기술: 맞는 칸 계산 ---------- */
function firstHit(B,x,y,dir,self){const[dx,dy]=DIRS[dir];let cx=x+dx,cy=y+dy;
  while(inb(cx,cy)){const u=unitAt(B,cx,cy);if((u&&u!==self)||blocks(tile(B,cx,cy)))return[cx,cy];cx+=dx;cy+=dy;}return null;}
/* 기술 하나가 닿는 칸들 (예고 표시 · AI 평가용). opt={dir,d} */
function tilesOf(B,u,sk,opt,at){const x=at?at[0]:u.x,y=at?at[1]:u.y,[dx,dy]=DIRS[opt.dir],out=[];
  switch(sk.kind){
    case 'melee':case 'web':case 'throw':out.push([x+dx,y+dy]);break;
    case 'proj':case 'pull':{const h=firstHit(B,x,y,opt.dir,u);if(h)out.push(h);break;}
    case 'lob':out.push([x+dx*opt.d,y+dy*opt.d]);if(sk.push==='out'||sk.out)for(const[ex,ey]of DIRS)out.push([x+dx*opt.d+ex,y+dy*opt.d+ey]);break;
    case 'lob2':out.push([x+dx*opt.d,y+dy*opt.d],[x+dx*(opt.d+1),y+dy*(opt.d+1)]);break;
    case 'line3':for(let k=1;k<=3;k++)out.push([x+dx*k,y+dy*k]);break;
    case 'beam':for(let k=1;k<8;k++)out.push([x+dx*k,y+dy*k]);break;
    case 'charge':{let cx=x,cy=y;while(true){const nx=cx+dx,ny=cy+dy;if(!inb(nx,ny))break;const b=unitAt(B,nx,ny);if((b&&b!==u)||blocks(tile(B,nx,ny))){out.push([nx,ny]);break;}if(liquid(tile(B,nx,ny))&&!massive(u))break;cx=nx;cy=ny;}break;}
  }
  return out.filter(([a,b])=>inb(a,b));}
/* 기술 쓰기 (내 포켓몬·적 공통). 효과 결과는 B에 바로 반영 */
function useSkill(B,u,sk,opt){const[dx,dy]=DIRS[opt.dir],o={src:u,type:sk.type,dmg:sk.dmg||0,fire:sk.fire,freeze:sk.freeze,smoke:sk.smoke};
  const name=nameOf(u);log(B,`${name}의 ${sk.name}!`);fx(B,{t:'skill',id:u.id,sk:sk.name,dir:opt.dir});
  switch(sk.kind){
    case 'melee':case 'proj':{const tg=tilesOf(B,u,sk,opt)[0];if(!tg)break;hitTile(B,tg[0],tg[1],{...o,push:sk.push==='away'?opt.dir:null});
      if(sk.freeze2){const bx=u.x-dx,by=u.y-dy;if(inb(bx,by))hitTile(B,bx,by,{freeze:1});}break;}
    case 'pull':{const tg=tilesOf(B,u,sk,opt)[0];if(!tg)break;const t=unitAt(B,tg[0],tg[1]);
      hitTile(B,tg[0],tg[1],{...o,pull:(t&&Math.abs(tg[0]-u.x)+Math.abs(tg[1]-u.y)>1)?(opt.dir+2)%4:null});break;}
    case 'throw':{const tx=u.x+dx,ty=u.y+dy,t=unitAt(B,tx,ty);if(!t){hitTile(B,tx,ty,o);break;}
      const bx=u.x-dx,by=u.y-dy;
      if(!defOf(t).noPush&&!t.st.burrow&&inb(bx,by)&&!unitAt(B,bx,by)&&!blocks(tile(B,bx,by))){fx(B,{t:'push',id:t.id,from:[tx,ty],to:[bx,by]});t.x=bx;t.y=by;t.st.web=0;t.st.ice=0;log(B,`${nameOf(t)}${josa(nameOf(t),'을','를')} 뒤로 던졌다.`);hurt(B,t,o.dmg,o);enter(B,t);}
      else hitTile(B,tx,ty,o);break;}
    case 'lob':{const cx=u.x+dx*opt.d,cy=u.y+dy*opt.d;hitTile(B,cx,cy,{...o,push:sk.push==='away'?opt.dir:null});
      if(sk.push==='out'||sk.out)DIRS.forEach(([ex,ey],k)=>{const ax=cx+ex,ay=cy+ey;if(!inb(ax,ay))return;const a=unitAt(B,ax,ay);if(a)push(B,a,k);});break;}
    case 'lob2':case 'line3':case 'beam':for(const[a,b]of tilesOf(B,u,sk,opt))hitTile(B,a,b,o);break;
    case 'web':{const tx=u.x+dx,ty=u.y+dy;hitTile(B,tx,ty,o);break;}
    case 'charge':{let cx=u.x,cy=u.y;while(true){const nx=cx+dx,ny=cy+dy;if(!inb(nx,ny))break;const b=unitAt(B,nx,ny);if((b&&b!==u)||blocks(tile(B,nx,ny)))break;if(liquid(tile(B,nx,ny))&&!massive(u))break;cx=nx;cy=ny;}
      if(cx!==u.x||cy!==u.y){fx(B,{t:'push',id:u.id,from:[u.x,u.y],to:[cx,cy]});u.x=cx;u.y=cy;enter(B,u);}
      const nx=cx+dx,ny=cy+dy;if(alive(u)&&inb(nx,ny))hitTile(B,nx,ny,{...o,push:opt.dir});break;}
  }}

/* ---------- 이동 ---------- */
function canStand(B,u,x,y){const t=tile(B,x,y);if(blocks(t))return false;if(unitAt(B,x,y))return false;
  if(t.k==='chasm')return flying(u);
  if(t.k==='water'||t.k==='lava')return flying(u)||u.side==='me'||swims(u)||massive(u);return true;}
function canPass(B,u,x,y){const t=tile(B,x,y);if(blocks(t))return false;const o=unitAt(B,x,y);if(o&&o.side!==u.side)return false;
  if(liquid(t)&&!flying(u)){if(t.k==='chasm')return false;if(u.side==='foe'&&!swims(u)&&!massive(u))return false;}return true;}
/* 갈 수 있는 칸 (지금 칸 포함) */
function reach(B,u,mv){const out=[[u.x,u.y]];if(u.st.ice||u.st.web||u.down)return out;const n=mv==null?moveOf(u):mv,seen=new Set([u.y*W+u.x]);let fr=[[u.x,u.y]];
  for(let s=0;s<n;s++){const nf=[];for(const[x,y]of fr)for(const[dx,dy]of DIRS){const nx=x+dx,ny=y+dy,k=ny*W+nx;if(!inb(nx,ny)||seen.has(k))continue;seen.add(k);if(!canPass(B,u,nx,ny))continue;nf.push([nx,ny]);if(canStand(B,u,nx,ny))out.push([nx,ny]);}fr=nf;}
  return out;}

/* ---------- 내 포켓몬: 기술 대상 ---------- */
function canUse(B,u){if(!alive(u)||u.down||u.st.ice||u.acted)return false;const t=tile(B,u.x,u.y);if(t.smoke)return false;if((t.k==='water'||t.k==='lava')&&!flying(u)&&!swims(u))return false;return true;}
/* 고를 수 있는 대상: [{dir,d,x,y}] — x,y는 화면에서 누를 칸 */
function targets(B,u){const sk=skillOf(B,u);if(!sk)return[];const out=[];
  for(let dir=0;dir<4;dir++){const[dx,dy]=DIRS[dir];
    if(sk.kind==='lob'){for(let d=2;d<8;d++){const x=u.x+dx*d,y=u.y+dy*d;if(!inb(x,y))break;out.push({dir,d,x,y});}}
    else{const x=u.x+dx,y=u.y+dy;if(!inb(x,y))continue;
      if(sk.kind==='proj'||sk.kind==='pull'){const h=firstHit(B,u.x,u.y,dir,u);if(!h)continue;out.push({dir,x:h[0],y:h[1]});}
      else out.push({dir,x,y});}}
  return out;}

/* ---------- 원정 ---------- */
function newRun(squad,seed,chal=0,mentor=null){const sq=GD_SQUADS.find(s=>s.id===squad)||GD_SQUADS[0];
  const ch=Math.max(0,Math.min((GD_CHAL.length-1),+chal||0));
  const mons=sq.mons.map(k=>({k,hp:M[k].hp,max:M[k].hp,lv:0,xp:0,perks:{},up:0,lost:0}));
  if(mentor&&mentor.perk&&GD_PERKS[mentor.perk]&&mons[0]){mons[0].perks[mentor.perk]=(mons[0].perks[mentor.perk]||0)+1;if(mentor.perk==='hp'){mons[0].max+=2;mons[0].hp=mons[0].max;}}
  const run={v:1,squad:sq.id,rs:(seed>>>0)||1,act:0,region:null,bi:0,chal:ch,mentor:mentor||null,energy:Math.max(1,R.energy-(ch>=1?1:0)),stars:0,stats:{battles:0,kills:0,town:0,lost:0},
    mons,phase:'region',battle:null,offers:null,pendingLv:[],logs:[]};
  return run;}
const regionChoices=run=>GD_ACTS[run.act]||[];
function pickRegion(run,id){run.region=id;run.bi=0;run.phase='pick';run.offers=battleOffers(run);}
/* 전투 고르기: 일반 전투는 2개 중 1개, 대장 전투는 1개 */
function battleOffers(run){const rg=GD_REGIONS[run.region],boss=run.bi>=2,n=boss?1:2,out=[];const used=new Set();
  for(let i=0;i<n;i++){let mi;do{mi=Math.floor(rng(run)*rg.maps.length);}while(used.has(mi)&&used.size<rg.maps.length);used.add(mi);
    const map=rg.maps[mi],hasC=map.join('').includes('C');
    const pool=['kill','mydmg','town','block','alpha'].filter(k=>k!=='alpha'||run.act>0);const bonus=[],want=hasC?2:(rng(run)<.5?2:1);
    if(hasC)bonus.push({k:'center'});
    while(bonus.length<want){const k=pick(run,pool);if(!bonus.some(b=>b.k===k))bonus.push({k,n:k==='kill'?(run.act>=1?7:5):0});}
    out.push({map:mi,bonus,boss,seed:Math.floor(rng(run)*4294967296)});}
  return out;}
function newBattle(run,off){const rg=GD_REGIONS[run.region],map=rg.maps[off.map],A=R.act[run.act]||R.act[0],cfg=off.boss?R.boss:A,ch=run.chal||0;
  const B={rs:off.seed>>>0||7,uid:0,turn:0,phase:'deploy',tiles:[],units:[],spawns:[],energy:run.energy,log:[],fx:[],xp:{},
    st:{kills:0,alphaKills:0,alphas:0,myDmg:0,town:0,blocked:0,centerLost:0},bonus:off.bonus,boss:off.boss,region:run.region,act:run.act,
    sched:cfg.spawn.slice(),alphaP:Math.min(1,A.alpha+(ch>=2?0.15:0)),resetLeft:1,snap:null,over:null,mons:run.mons.map(m=>({k:m.k,max:m.max,perks:m.perks,up:m.up}))};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=TK[map[y][x]]||'g';B.tiles.push({k,hp:k==='rock'?2:isBld({k})?1:0,fire:0,smoke:0,ice:0});}
  run.mons.forEach((m,i)=>{if(!m.lost)mkMe(B,m,i);});
  const n=cfg.start+(ch>=3&&run.act>=1&&!off.boss?1:0);if(off.boss){const p=freeSpawn(B,0,2);if(p)mkFoe(B,rg.boss,p[0],p[1],0);}
  for(let i=0;i<n;i++){const p=freeSpawn(B,0,3);if(p)addFoe(B,p);}
  log(B,`${rg.name}${off.boss?' · 대장 전투':''} — 포켓몬을 놓을 칸을 고르세요.`);
  return B;}
function addFoe(B,p,k){const rg=GD_REGIONS[B.region];k=k||wpick(B,rg.pool);const a=!F[k].aura&&rng(B)<B.alphaP;const u=mkFoe(B,k,p[0],p[1],a);if(a)B.st.alphas++;return u;}
function freeSpawn(B,y0,y1){const c=[];for(let y=y0;y<=y1;y++)for(let x=0;x<W;x++){const t=tile(B,x,y);if((t.k==='g'||t.k==='forest'||t.k==='sand')&&!t.fire&&!unitAt(B,x,y)&&!B.spawns.some(s=>s.x===x&&s.y===y))c.push([x,y]);}return c.length?pick(B,c):null;}
/* 놓을 수 있는 칸: 5~7번째 줄의 빈 땅 */
function deployTiles(B){const out=[];for(let y=4;y<=6;y++)for(let x=0;x<W;x++){const t=tile(B,x,y);if(!blocks(t)&&!liquid(t)&&!t.fire&&!unitAt(B,x,y))out.push([x,y]);}return out;}
function deploy(B,u,x,y){if(B.phase!=='deploy'||!deployTiles(B).some(([a,b])=>a===x&&b===y))return false;u.x=x;u.y=y;u.off=0;return true;}
function autoDeploy(B){const left=B.units.filter(u=>u.side==='me'&&u.off&&!u.gone);const t=deployTiles(B);
  const sc=([x,y])=>-Math.abs(x-3.5)-Math.abs(y-5)*.5;t.sort((a,b)=>sc(b)-sc(a));
  for(const u of left){const p=t.find(([x,y])=>!unitAt(B,x,y)&&!B.units.some(o=>o!==u&&alive(o)&&Math.abs(o.x-x)+Math.abs(o.y-y)<2));const q=p||t.find(([x,y])=>!unitAt(B,x,y));if(q)deploy(B,u,q[0],q[1]);}}
function startBattle(B){if(B.phase!=='deploy')return;autoDeploy(B);B.phase='player';B.turn=1;B.fx=[];foePlan(B);placeSpawns(B,0);beginTurn(B);}
function beginTurn(B){B.units.forEach(u=>{if(u.side==='me'){u.moved=0;u.acted=0;u.from=null;}});
  if(B.turn===1)B.units.forEach(u=>{if(u.side==='me'&&!u.gone&&B.mons[u.mi]&&B.mons[u.mi].perks.shield)u.st.shield=1;});
  const s=Object.assign({},B);delete s.snap;B.snap=JSON.stringify(s);log(B,`— ${B.turn}턴 (남은 턴 ${R.turns-B.turn+1})`);}

/* ---------- 내 차례 행동 ---------- */
function move(B,u,x,y){if(B.phase!=='player'||u.moved||u.acted||!alive(u)||u.down)return false;if(!reach(B,u).some(([a,b])=>a===x&&b===y))return false;
  u.from=[u.x,u.y];u.x=x;u.y=y;u.moved=1;B.fx=[];enter(B,u);return true;}
function undoMove(B,u){if(!u.from||u.acted)return false;u.x=u.from[0];u.y=u.from[1];u.from=null;u.moved=0;return true;}
function act(B,u,opt){if(B.phase!=='player'||!canUse(B,u))return false;const sk=skillOf(B,u);if(!sk)return false;
  if(!targets(B,u).some(t=>t.dir===opt.dir&&(t.d||0)===(opt.d||0)))return false;
  B.fx=[];useSkill(B,u,sk,opt);u.acted=1;u.moved=1;u.from=null;clean(B);return true;}
/* 미리보기: 기술을 쓴 뒤 상태 (원래 상태는 그대로) */
function preview(B,u,opt){const C=JSON.parse(JSON.stringify(Object.assign({},B,{snap:null})));const cu=C.units.find(x=>x.id===u.id);act(C,cu,opt);return C;}
function lite(B){const s=Object.assign({},B,{snap:null,log:[],fx:[]});return JSON.parse(JSON.stringify(s));}
function resetTurn(B){if(!B.resetLeft||!B.snap)return false;const s=JSON.parse(B.snap);const left=B.resetLeft-1;Object.keys(B).forEach(k=>delete B[k]);Object.assign(B,s);B.resetLeft=left;B.snap=JSON.stringify(s);log(B,'이번 턴을 처음부터 다시.');return true;}
function clean(B){B.units=B.units.filter(u=>!(u.gone&&u.side==='foe'));
  B.units.forEach(u=>{if(u.st.web){const by=B.units.find(f=>f.id===u.st.web);if(!by||!alive(by)||!by.intent)u.st.web=0;}});}

/* ---------- 적 차례 ---------- */
/* 화면에서 적 차례를 한 단계씩 보여 주기 위한 그림(저장하지 않음) */
function frame(B,cap,hl){if(!B.anim)return;B.frames.push({cap,hl:hl||[],s:JSON.stringify({tiles:B.tiles,units:B.units,spawns:B.spawns,energy:B.energy,mons:B.mons,turn:B.turn})});}
function endTurn(B){if(B.phase!=='player'||B.over)return;B.phase='enemy';B.fx=[];B.frames=[];B.units.forEach(u=>{u.from=null;});frame(B,'적 차례');
  log(B,'— 적 차례');
  /* 1. 불 */
  for(const u of B.units.filter(alive)){const t=tile(B,u.x,u.y);if(t.fire&&!flying(u)&&defOf(u).type!=='불꽃'&&!u.down)u.st.fire=1;
    if(u.st.fire&&!u.down){log(B,`${nameOf(u)}${josa(nameOf(u),'이','가')} 불에 탄다.`);hurt(B,u,1,{});B.burned=1;}}
  clean(B);if(B.burned){frame(B,'불에 탔다');B.burned=0;}if(B.over)return finishPhase(B);
  /* 2. 회복 오라 */
  if(foes(B).some(f=>F[f.k].aura==='heal'))for(const f of foes(B))if(!F[f.k].aura&&f.hp<f.max){f.hp++;fx(B,{t:'heal',x:f.x,y:f.y});}
  /* 3. 적 공격 (번호 순) */
  for(const f of foes(B).filter(f=>f.intent).sort((a,b)=>a.intent.ord-b.intent.ord)){
    if(!alive(f)||!f.intent)continue;const t=tile(B,f.x,f.y);
    if(f.st.ice||f.st.burrow){f.intent=null;continue;}
    if(t.smoke){log(B,`${nameOf(f)}${josa(nameOf(f),'은','는')} 모래바람 때문에 공격하지 못했다.`);f.intent=null;continue;}
    const sk=skillOf(B,f),hl=tilesOf(B,f,sk,f.intent),nm=nameOf(f);frame(B,`${nm}의 ${sk.name}`,hl);
    useSkill(B,f,sk,f.intent);f.intent=null;clean(B);frame(B,`${nm}의 ${sk.name}`,hl);if(B.over)return finishPhase(B);}
  B.units.forEach(u=>{u.st.web=0;});
  /* 4. 마지막 턴이면 끝 */
  if(B.turn>=R.turns){B.over='win';log(B,'남은 적들이 달아났다! 마을을 지켰다.');return finishPhase(B);}
  /* 5. 새 적 등장 */
  for(const s of B.spawns){const o=unitAt(B,s.x,s.y);
    if(o){B.st.blocked++;log(B,`${nameOf(o)}${josa(nameOf(o),'이','가')} 땅에서 나오려는 적을 막았다.`);hurt(B,o,1,{bump:1});fx(B,{t:'block',x:s.x,y:s.y});}
    else if(foes(B).length<R.maxFoes){const u=addFoe(B,[s.x,s.y]);log(B,`${nameOf(u)}${josa(nameOf(u),'이','가')} 나타났다!`);fx(B,{t:'spawn',x:s.x,y:s.y,id:u.id});}}
  if(B.spawns.length)frame(B,'땅에서 적이 나왔다',B.spawns.map(p=>[p.x,p.y]));
  B.spawns=[];clean(B);
  /* 6. 이동·예고 */
  foePlan(B);placeSpawns(B,B.turn);
  B.turn++;B.phase='player';beginTurn(B);}
function finishPhase(B){B.phase='over';if(!B.over)B.over='win';B.snap=null;}
function placeSpawns(B,i){const n=B.sched[i]||0;for(let k=0;k<n;k++){const p=freeSpawn(B,0,3);if(p)B.spawns.push({x:p[0],y:p[1]});}}

/* ---------- 적 AI: 움직일 칸과 칠 곳 ---------- */
function optsOf(B,u,sk,at){const o=[];for(let dir=0;dir<4;dir++){if(sk.kind==='lob'||sk.kind==='lob2'){for(let d=2;d<8;d++){const[dx,dy]=DIRS[dir];if(!inb(at[0]+dx*d,at[1]+dy*d))break;o.push({dir,d});}}else o.push({dir});}return o;}
function scoreAt(B,u,sk,opt,at){let s=0;
  if(sk.kind==='charge'){/* 돌진: 맞는 칸만 */}
  for(const[x,y]of tilesOf(B,u,sk,opt,at)){const t=tile(B,x,y),o=(x===u.x&&y===u.y)?null:unitAt(B,x,y);
    if(o){if(o.side==='me')s+=o.down?.3:(o.st.shield||o.st.ice?.5:2);else if(o!==u)s-=2;}
    else if(isBld(t))s+=t.ice||t.shield?.5:t.k==='center'?4:3;}
  return s;}
function foePlan(B){let ord=0;const list=foes(B);for(let i=list.length-1;i>0;i--){const j=Math.floor(rng(B)*(i+1));[list[i],list[j]]=[list[j],list[i]];}
  for(const u of list){if(!alive(u))continue;u.intent=null;if(u.st.burrow)u.st.burrow=0;if(u.st.ice)continue;
    const d=F[u.k],sk=skillOf(B,u);
    const pos=reach(B,u);
    if(!sk){/* 오라: 내 포켓몬에게서 멀리 */const me=mine(B).filter(alive);const far=p=>Math.min(9,...me.map(m=>Math.abs(m.x-p[0])+Math.abs(m.y-p[1])));pos.sort((a,b)=>far(b)-far(a));const p=pos[0];moveTo(B,u,p);continue;}
    const cand=[];for(const p of pos){const t=tile(B,p[0],p[1]);let pen=0;if(t.smoke)pen-=3;if(t.fire&&d.type!=='불꽃'&&!d.flying)pen-=1;if(B.spawns.some(s=>s.x===p[0]&&s.y===p[1]))pen-=.5;
      for(const opt of optsOf(B,u,sk,p)){const sc=scoreAt(B,u,sk,opt,p)+pen;if(sc>0)cand.push({p,opt,sc});}}
    if(!cand.length){/* 칠 게 없으면 가장 가까운 집 쪽으로 */const hs=[];B.tiles.forEach((t,i)=>{if(isBld(t))hs.push([i%W,Math.floor(i/W)]);});
      const dist=p=>Math.min(99,...hs.map(h=>Math.abs(h[0]-p[0])+Math.abs(h[1]-p[1])));pos.sort((a,b)=>dist(a)-dist(b));moveTo(B,u,pos[0]);if(alive(u)){const o=optsOf(B,u,sk,[u.x,u.y]);if(o.length){u.intent=Object.assign({},o[0],{ord:++ord});}}continue;}
    cand.sort((a,b)=>b.sc-a.sc);const top=cand.filter(c=>c.sc>=cand[0].sc-.6).slice(0,3);const c=pick(B,top);
    moveTo(B,u,c.p);if(!alive(u))continue;u.intent=Object.assign({},c.opt,{ord:++ord});
    if(sk.kind==='web'){const[dx,dy]=DIRS[c.opt.dir],t=unitAt(B,u.x+dx,u.y+dy);if(t&&t.side==='me'&&!t.down){t.st.web=u.id;log(B,`${nameOf(t)}${josa(nameOf(t),'이','가')} 실에 묶였다.`);}}}
  clean(B);}
function moveTo(B,u,p){if(p[0]===u.x&&p[1]===u.y)return;fx(B,{t:'move',id:u.id,from:[u.x,u.y],to:p});u.x=p[0];u.y=p[1];enter(B,u);}
/* 예고 칸 (화면용): [{x,y,ord,id}] */
function threats(B){const out=[];for(const f of foes(B))if(f.intent&&!f.st.ice&&!f.st.burrow&&!tile(B,f.x,f.y).smoke){const sk=skillOf(B,f);for(const[x,y]of tilesOf(B,f,sk,f.intent))out.push({x,y,ord:f.intent.ord,id:f.id,dmg:sk.dmg||0});}return out;}

/* 적 차례 미리 셈 (화면용 순수 함수): 복사본에서 endTurn을 그대로 돌려 내 쪽이 잃는 것을 셈 — 원래 상태는 안 바뀜.
   {cells:{"x,y":피해}, dmg:합, block:막은 수, lost:잃을 포켓몬 수, risk:[잃을 수 있는 포켓몬 id]} */
function sideLoss(A,C){const out={cells:{},dmg:0,lost:0,risk:[]};
  A.units.filter(u=>u.side==='me'&&!u.gone).forEach(u=>{const v=C.units.find(x=>x.id===u.id);if(!v)return;
    const d=u.down?Math.max(0,u.spirit-(v.gone?0:v.spirit)):Math.max(0,u.hp-(v.down||v.gone?0:v.hp));
    if(d){out.cells[u.x+','+u.y]=(out.cells[u.x+','+u.y]||0)+d;out.dmg+=d;}if(v.gone&&v.lost){out.lost++;out.risk.push(u.id);}});
  A.tiles.forEach((t,i)=>{if(!isBld(t))return;const d=Math.max(0,(t.hp||0)-(C.tiles[i].hp||0));if(d){const k=(i%W)+','+Math.floor(i/W);out.cells[k]=(out.cells[k]||0)+d;out.dmg+=d;}});
  return out;}
function forecast(B){if(B.phase!=='player'||B.over)return{cells:{},dmg:0,block:0,lost:0,risk:[]};const C=lite(B);C.anim=0;endTurn(C);
  const o=sideLoss(B,C);o.block=(C.fx||[]).filter(f=>f.t==='block'||f.t==='shield').length;return o;}
/* ---------- 전투 끝 → 원정에 반영 ---------- */
function bonusOk(B,b){const s=B.st;switch(b.k){case 'kill':return s.kills>=b.n;case 'mydmg':return s.myDmg<4;case 'town':return s.town<2;case 'block':return s.blocked>=3;case 'center':return !s.centerLost;case 'alpha':return s.alphas>0?s.alphaKills>=s.alphas:true;}return false;}
function finishBattle(run,B){const res={win:B.over==='win',stars:0,bonus:[],lv:[],lost:[],energy:0};
  run.energy=B.energy;run.stats.battles++;run.stats.kills+=B.st.kills;run.stats.town+=B.st.town;
  if(res.win)for(const b of B.bonus){const ok=bonusOk(B,b);res.bonus.push({k:b.k,n:b.n,ok});if(ok){res.stars++;if(b.k==='center'){run.energy=Math.min(R.energyMax+3,run.energy+1);res.energy++;}}}
  run.stars+=res.stars;
  for(const u of B.units.filter(u=>u.side==='me')){const m=run.mons[u.mi];if(!m)continue;
    if(u.lost){m.lost=1;run.stats.lost++;res.lost.push(m.k);continue;}
    m.hp=u.down?1:Math.max(1,u.hp);m.hp=m.max;/* 전투가 끝나면 모두 회복(원작처럼) */
    const g=B.xp[u.mi]||0;m.xp+=g;while(m.lv<GD_LV.length&&m.xp>=GD_LV[m.lv]){m.lv++;run.pendingLv.push(u.mi);res.lv.push(u.mi);}}
  const left=run.mons.filter(m=>!m.lost).length;
  if(!res.win||run.energy<=0||!left){run.phase='over';run.result='lose';}
  else{run.bi++;if(run.bi>=3){run.act++;if(run.act>=GD_ACTS.length){run.phase='over';run.result='win';}else run.phase='shop';}else{run.phase='pick';run.offers=battleOffers(run);}}
  if(GD_TUNING.on.bonusPick&&run.phase!=='over'){const n=res.bonus.filter(b=>b.ok&&b.k!=='center').length;if(n){run.stars-=n;res.stars-=n;run.pendBonus=(run.pendBonus||0)+n;res.pick=n;}}
  run.battle=null;return res;}
/* (F8) 보너스 보상 고르기: 'star' 별 1 · 'xp' 남은 포켓몬 모두 경험치 */
function bonusPick(run,k){if(!run.pendBonus)return false;run.pendBonus--;
  if(k==='xp'){run.mons.forEach((m,mi)=>{if(m.lost)return;m.xp+=GD_TUNING.bonusXp;while(m.lv<GD_LV.length&&m.xp>=GD_LV[m.lv]){m.lv++;run.pendingLv.push(mi);}});}else run.stars++;return true;}
function lvChoices(run,mi){const m=run.mons[mi],all=['hp','move','power','shield'].filter(k=>k!=='shield'||!m.perks.shield);const o=[];const r={rs:run.rs+mi*977+m.lv*31};while(o.length<3&&o.length<all.length){const k=pick(r,all);if(!o.includes(k))o.push(k);}return o;}
function applyPerk(run,mi,k){const m=run.mons[mi];m.perks[k]=(m.perks[k]||0)+1;if(k==='hp'){m.max+=2;m.hp=m.max;}run.pendingLv=run.pendingLv.filter((x,i)=>i!==run.pendingLv.indexOf(mi));}
function shopBuy(run,what,mi){const c=R.shop,upC=c.upgrade+((run.chal||0)>=4?1:0);
  if(what==='energy'){if(run.stars<c.energy||run.energy>=R.energyMax)return false;run.stars-=c.energy;run.energy++;return true;}
  if(what==='upgrade'){const m=run.mons[mi];if(!m||m.lost||m.up||run.stars<upC)return false;run.stars-=upC;m.up=1;return true;}
  return false;}
function leaveShop(run){if(run.phase==='shop'){run.phase='region';run.region=null;}}

root.GD={TUNING:GD_TUNING,W,H,DIRS,DIRN,S,M,F,R,SQUADS:GD_SQUADS,CHAL:GD_CHAL,REGIONS:GD_REGIONS,ACTS:GD_ACTS,BONUS:GD_BONUS,LV:GD_LV,PERKS:GD_PERKS,AURA:GD_AURA_TEXT,
  tile,unitAt,foes,mine,alive,defOf,nameOf,skillOf,reach,targets,tilesOf,threats,canUse,isBld,blocks,liquid,flying,
  newRun,regionChoices,pickRegion,battleOffers,newBattle,deployTiles,deploy,autoDeploy,startBattle,move,undoMove,act,preview,resetTurn,endTurn,lite,
  forecast,sideLoss,finishBattle,bonusPick,bonusOk,lvChoices,applyPerk,shopBuy,leaveShop,rng};
})(typeof window!=='undefined'?window:globalThis);
